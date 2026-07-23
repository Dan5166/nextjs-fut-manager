import initSqlJs, { Database as SqlJsDatabase, SqlValue } from 'sql.js';
import fs from 'fs';
import path from 'path';
import type { Player, Club, Position } from './types';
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

  database.run(`
    CREATE TABLE IF NOT EXISTS clubs (
      id TEXT PRIMARY KEY,
      nombre TEXT NOT NULL,
      perfil_key TEXT NOT NULL,
      cantidad INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS players (
      id TEXT PRIMARY KEY,
      club_id TEXT NOT NULL,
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
      media INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_players_club ON players(club_id);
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
    clubId: row.club_id,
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
  };
}

export function rowToClub(row: any): Club {
  return {
    id: row.id,
    nombre: row.nombre,
    perfilKey: row.perfil_key,
    cantidad: row.cantidad,
    createdAt: row.created_at,
  };
}

export async function getCarreraActual(): Promise<{ club: Club; players: Player[] } | null> {
  const database = await getDb();
  const clubRow = queryOne(database, 'SELECT * FROM clubs ORDER BY created_at DESC LIMIT 1');
  if (!clubRow) return null;
  const club = rowToClub(clubRow);
  const rows = queryAll(database, 'SELECT * FROM players WHERE club_id = :clubId', { ':clubId': club.id });
  return { club, players: rows.map(rowToPlayer) };
}

export async function getJugador(id: string): Promise<Player | null> {
  const database = await getDb();
  const row = queryOne(database, 'SELECT * FROM players WHERE id = :id', { ':id': id });
  return row ? rowToPlayer(row) : null;
}
