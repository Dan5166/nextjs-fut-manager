import initSqlJs, { Database as SqlJsDatabase, SqlValue } from 'sql.js';
import fs from 'fs';
import path from 'path';
import type { Player, Club, Position, Team, Fixture } from './types';
import { POSITIONS, CALIDAD_OPTIONS, POTENCIAL_OPTIONS, MOMENTOS } from './playerGenerator';

/* -------------------------------------------------------------------------
   sql.js en vez de better-sqlite3: mismo SQLite, pero compilado a WASM.
   Cero compilación nativa -> cero dependencia de node-gyp / certificados
   TLS al instalar. La contra es que hay que manejar la persistencia a mano
   (sql.js vive en memoria; lo volcamos a disco después de cada escritura).
   ------------------------------------------------------------------------- */

const dataDir = path.join(process.cwd(), 'data');
const dbPath = path.join(dataDir, 'manager.db');

// En dev, Next.js recarga módulos (Fast Refresh) — cacheamos en globalThis
// para no reabrir/perder la conexión en cada recarga.
declare global {
  // eslint-disable-next-line no-var
  var __sqlJsDb: SqlJsDatabase | undefined;
}

let sqlJsModule: Awaited<ReturnType<typeof initSqlJs>> | null = null;

async function getDb(): Promise<SqlJsDatabase> {
  if (globalThis.__sqlJsDb) return globalThis.__sqlJsDb;

  fs.mkdirSync(dataDir, { recursive: true });

  if (!sqlJsModule) {
    sqlJsModule = await initSqlJs({
      // Lee el binario .wasm directo del paquete instalado — sin red.
      locateFile: (file: string) => path.join(process.cwd(), 'node_modules', 'sql.js', 'dist', file),
    });
  }

  const database = fs.existsSync(dbPath)
    ? new sqlJsModule.Database(fs.readFileSync(dbPath))
    : new sqlJsModule.Database();

  // Migración liviana: si la base ya existía con un esquema anterior (sin las columnas
  // que necesita el ciclo semanal, o con el esquema previo a teams/fixtures), se descarta
  // — es data de desarrollo y "Nueva carrera" la regenera igual.
  const existingPlayerCols = database.exec("PRAGMA table_info(players)");
  const playerColNames = existingPlayerCols.length > 0 ? existingPlayerCols[0].values.map(row => row[1]) : [];
  const existingClubCols = database.exec("PRAGMA table_info(clubs)");
  const clubColNames = existingClubCols.length > 0 ? existingClubCols[0].values.map(row => row[1]) : [];

  const hasOldSchema =
    (playerColNames.length > 0 && (playerColNames.includes('club_id') || !playerColNames.includes('xp'))) ||
    (clubColNames.length > 0 && !clubColNames.includes('ultima_jornada_entrenada'));

  if (hasOldSchema) {
    database.run('DROP TABLE IF EXISTS players; DROP TABLE IF EXISTS clubs; DROP TABLE IF EXISTS teams; DROP TABLE IF EXISTS fixtures;');
  }

  database.run(`
    CREATE TABLE IF NOT EXISTS clubs (
      id TEXT PRIMARY KEY,
      nombre TEXT NOT NULL,
      perfil_key TEXT NOT NULL,
      cantidad INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      ultima_jornada_entrenada INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS teams (
      id TEXT PRIMARY KEY,
      carrera_id TEXT NOT NULL,
      nombre TEXT NOT NULL,
      es_usuario INTEGER NOT NULL,
      perfil_key TEXT NOT NULL,
      media INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS players (
      id TEXT PRIMARY KEY,
      team_id TEXT NOT NULL,
      nombre TEXT NOT NULL,
      edad INTEGER NOT NULL,
      position_code TEXT NOT NULL,
      calidad_key TEXT NOT NULL,
      potencial_tier_key TEXT NOT NULL,
      potencial REAL NOT NULL,
      momento_id TEXT NOT NULL,
      active_axes TEXT NOT NULL,
      active_poles TEXT NOT NULL,
      mentalidad TEXT NOT NULL,
      tendencias_base TEXT NOT NULL,
      atributos TEXT NOT NULL,
      media INTEGER NOT NULL,
      xp TEXT NOT NULL DEFAULT '{}'
    );

    CREATE TABLE IF NOT EXISTS fixtures (
      id TEXT PRIMARY KEY,
      carrera_id TEXT NOT NULL,
      jornada INTEGER NOT NULL,
      fecha TEXT NOT NULL,
      home_team_id TEXT NOT NULL,
      away_team_id TEXT NOT NULL,
      jugado INTEGER NOT NULL DEFAULT 0,
      goles_local INTEGER,
      goles_visita INTEGER
    );

    CREATE INDEX IF NOT EXISTS idx_players_team ON players(team_id);
    CREATE INDEX IF NOT EXISTS idx_teams_carrera ON teams(carrera_id);
    CREATE INDEX IF NOT EXISTS idx_fixtures_carrera ON fixtures(carrera_id);
    CREATE INDEX IF NOT EXISTS idx_fixtures_jornada ON fixtures(carrera_id, jornada);
  `);

  globalThis.__sqlJsDb = database;
  return database;
}

// Vuelca la base en memoria al archivo .db en disco. Llamar después de
// cualquier INSERT/UPDATE/DELETE para no perder los datos al reiniciar.
export function persist(database: SqlJsDatabase) {
  fs.writeFileSync(dbPath, Buffer.from(database.export()));
}

export function runStatement(database: SqlJsDatabase, sql: string, params: Record<string, SqlValue> = {}) {
  const stmt = database.prepare(sql);
  stmt.bind(params);
  stmt.step();
  stmt.free();
}

function queryAll(database: SqlJsDatabase, sql: string, params: Record<string, SqlValue> = {}): any[] {
  const stmt = database.prepare(sql);
  stmt.bind(params);
  const rows: any[] = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

function queryOne(database: SqlJsDatabase, sql: string, params: Record<string, SqlValue> = {}): any | null {
  const rows = queryAll(database, sql, params);
  return rows[0] ?? null;
}

export { getDb };

/* -------------------------------------------------------------------------
   NOTA: el juego es de un jugador por ahora (una sola carrera activa a la
   vez), así que "crear carrera" borra cualquier club/plantel anterior en
   vez de manejar múltiples partidas guardadas. Ver lib/actions.ts.
   ------------------------------------------------------------------------- */

export function rowToPlayer(row: any): Player {
  const position = POSITIONS.find(p => p.code === row.position_code) as Position;
  const calidadTier = CALIDAD_OPTIONS.find(c => c.key === row.calidad_key)!;
  const potencialTier = POTENCIAL_OPTIONS.find(c => c.key === row.potencial_tier_key)!;
  const momento = MOMENTOS.find(m => m.id === row.momento_id)!;

  return {
    id: row.id,
    teamId: row.team_id,
    nombre: row.nombre,
    edad: row.edad,
    position,
    calidadTier,
    potencialTier,
    potencial: row.potencial,
    momento,
    activeAxes: JSON.parse(row.active_axes),
    activePoles: JSON.parse(row.active_poles),
    mentalidad: JSON.parse(row.mentalidad),
    tendenciasBase: JSON.parse(row.tendencias_base),
    atributos: JSON.parse(row.atributos),
    xp: JSON.parse(row.xp ?? '{}'),
  };
}

export function rowToClub(row: any): Club {
  return {
    id: row.id,
    nombre: row.nombre,
    perfilKey: row.perfil_key,
    cantidad: row.cantidad,
    createdAt: row.created_at,
    ultimaJornadaEntrenada: row.ultima_jornada_entrenada ?? 0,
  };
}

export function rowToTeam(row: any): Team {
  return {
    id: row.id,
    carreraId: row.carrera_id,
    nombre: row.nombre,
    esUsuario: !!row.es_usuario,
    perfilKey: row.perfil_key,
    media: row.media,
  };
}

export function rowToFixture(row: any): Fixture {
  return {
    id: row.id,
    carreraId: row.carrera_id,
    jornada: row.jornada,
    fecha: row.fecha,
    homeTeamId: row.home_team_id,
    awayTeamId: row.away_team_id,
    jugado: !!row.jugado,
    golesLocal: row.goles_local,
    golesVisita: row.goles_visita,
  };
}

export async function getCarreraActual(): Promise<{ club: Club; players: Player[] } | null> {
  const database = await getDb();
  const clubRow = queryOne(database, 'SELECT * FROM clubs ORDER BY created_at DESC LIMIT 1');
  if (!clubRow) return null;
  const club = rowToClub(clubRow);
  const teamRow = queryOne(database, 'SELECT * FROM teams WHERE carrera_id = :carreraId AND es_usuario = 1', { ':carreraId': club.id });
  if (!teamRow) return { club, players: [] };
  const rows = queryAll(database, 'SELECT * FROM players WHERE team_id = :teamId', { ':teamId': teamRow.id });
  return { club, players: rows.map(rowToPlayer) };
}

export async function getJugador(id: string): Promise<Player | null> {
  const database = await getDb();
  const row = queryOne(database, 'SELECT * FROM players WHERE id = :id', { ':id': id });
  return row ? rowToPlayer(row) : null;
}

export async function getEquipos(carreraId: string): Promise<Team[]> {
  const database = await getDb();
  const rows = queryAll(database, 'SELECT * FROM teams WHERE carrera_id = :carreraId ORDER BY media DESC', { ':carreraId': carreraId });
  return rows.map(rowToTeam);
}

export async function getEquipo(id: string): Promise<Team | null> {
  const database = await getDb();
  const row = queryOne(database, 'SELECT * FROM teams WHERE id = :id', { ':id': id });
  return row ? rowToTeam(row) : null;
}

export async function getEquipoUsuario(carreraId: string): Promise<Team | null> {
  const database = await getDb();
  const row = queryOne(database, 'SELECT * FROM teams WHERE carrera_id = :carreraId AND es_usuario = 1', { ':carreraId': carreraId });
  return row ? rowToTeam(row) : null;
}

export async function getCalendario(carreraId: string): Promise<Fixture[]> {
  const database = await getDb();
  const rows = queryAll(
    database,
    'SELECT * FROM fixtures WHERE carrera_id = :carreraId ORDER BY jornada ASC, fecha ASC',
    { ':carreraId': carreraId }
  );
  return rows.map(rowToFixture);
}

/* -------------------------------------------------------------------------
   CICLO SEMANAL — avanzar semana, entrenar, jugar la jornada
   ------------------------------------------------------------------------- */

// Próxima jornada sin jugar (o null si la temporada ya terminó).
export async function getProximaJornada(carreraId: string): Promise<number | null> {
  const database = await getDb();
  const row = queryOne(
    database,
    'SELECT MIN(jornada) as jornada FROM fixtures WHERE carrera_id = :carreraId AND jugado = 0',
    { ':carreraId': carreraId }
  );
  return row && row.jornada !== null ? row.jornada : null;
}

export async function getFixturesDeJornada(carreraId: string, jornada: number): Promise<Fixture[]> {
  const database = await getDb();
  const rows = queryAll(
    database,
    'SELECT * FROM fixtures WHERE carrera_id = :carreraId AND jornada = :jornada',
    { ':carreraId': carreraId, ':jornada': jornada }
  );
  return rows.map(rowToFixture);
}

// Últimos resultados jugados de un equipo (para mostrar su historial reciente).
export async function getResultadosEquipo(carreraId: string, teamId: string, limite = 5): Promise<Fixture[]> {
  const database = await getDb();
  const rows = queryAll(
    database,
    `SELECT * FROM fixtures
     WHERE carrera_id = :carreraId AND jugado = 1 AND (home_team_id = :teamId OR away_team_id = :teamId)
     ORDER BY jornada DESC LIMIT :limite`,
    { ':carreraId': carreraId, ':teamId': teamId, ':limite': limite }
  );
  return rows.map(rowToFixture);
}

export function guardarResultadoFixture(
  database: SqlJsDatabase,
  fixtureId: string,
  golesLocal: number,
  golesVisita: number
) {
  runStatement(
    database,
    'UPDATE fixtures SET jugado = 1, goles_local = :golesLocal, goles_visita = :golesVisita WHERE id = :id',
    { ':id': fixtureId, ':golesLocal': golesLocal, ':golesVisita': golesVisita }
  );
}

// Vuelca los cambios de un jugador (atributos/media/xp) después de entrenar o jugar.
export function guardarProgresoJugador(database: SqlJsDatabase, player: Player) {
  runStatement(
    database,
    'UPDATE players SET atributos = :atributos, media = :media, xp = :xp WHERE id = :id',
    {
      ':id': player.id,
      ':atributos': JSON.stringify(player.atributos),
      ':media': player.atributos.media,
      ':xp': JSON.stringify(player.xp),
    }
  );
}

export function marcarEntrenamientoSemana(database: SqlJsDatabase, carreraId: string, jornada: number) {
  runStatement(
    database,
    'UPDATE clubs SET ultima_jornada_entrenada = :jornada WHERE id = :id',
    { ':id': carreraId, ':jornada': jornada }
  );
}

export function actualizarMediaEquipo(database: SqlJsDatabase, teamId: string, media: number) {
  runStatement(database, 'UPDATE teams SET media = :media WHERE id = :id', { ':id': teamId, ':media': media });
}
