'use server';

import {
  getDb, getCarreraActual, getEquipoUsuario, getEquipos, getProximaJornada, getFixturesDeJornada,
  guardarResultadoFixture, guardarProgresoJugador, marcarEntrenamientoSemana, actualizarMediaEquipo, persist,
} from './db';
import { entrenarJugador, jugarConJugador, type CambioNivel } from './growth';
import { simularPartido, rendimientoDesdeResultado } from './matchSim';

export async function entrenarSemana(): Promise<{ ok: boolean; mensaje: string; cambios: CambioNivel[] }> {
  const carrera = await getCarreraActual();
  if (!carrera) return { ok: false, mensaje: 'No hay una carrera activa.', cambios: [] };

  const proximaJornada = await getProximaJornada(carrera.club.id);
  if (proximaJornada === null) return { ok: false, mensaje: 'La temporada ya terminó.', cambios: [] };
  if (carrera.club.ultimaJornadaEntrenada === proximaJornada) {
    return { ok: false, mensaje: 'Ya entrenaste esta semana.', cambios: [] };
  }

  const database = await getDb();
  const cambios: CambioNivel[] = [];
  carrera.players.forEach(player => {
    cambios.push(...entrenarJugador(player));
    guardarProgresoJugador(database, player);
  });

  const equipoUsuario = await getEquipoUsuario(carrera.club.id);
  if (equipoUsuario) {
    const mediaNueva = Math.round(carrera.players.reduce((s, p) => s + p.atributos.media, 0) / carrera.players.length);
    actualizarMediaEquipo(database, equipoUsuario.id, mediaNueva);
  }

  marcarEntrenamientoSemana(database, carrera.club.id, proximaJornada);
  persist(database);

  return {
    ok: true,
    mensaje: cambios.length ? `Entrenamiento completo — ${cambios.length} mejoras de nivel.` : 'Entrenamiento completo — sin subidas de nivel esta semana.',
    cambios,
  };
}

export async function jugarJornada(): Promise<{
  ok: boolean;
  mensaje: string;
  cambios: CambioNivel[];
  resultado?: { rival: string; esLocal: boolean; golesPropios: number; golesRival: number; ganador: 'gano' | 'perdio' | 'empato' };
}> {
  const carrera = await getCarreraActual();
  if (!carrera) return { ok: false, mensaje: 'No hay una carrera activa.', cambios: [] };

  const proximaJornada = await getProximaJornada(carrera.club.id);
  if (proximaJornada === null) return { ok: false, mensaje: 'La temporada ya terminó.', cambios: [] };

  const database = await getDb();
  const fixtures = await getFixturesDeJornada(carrera.club.id, proximaJornada);
  const equipoUsuario = await getEquipoUsuario(carrera.club.id);
  const equiposAll = await getEquipos(carrera.club.id);
  const nombrePorEquipo = new Map(equiposAll.map(t => [t.id, t.nombre]));

  const cambios: CambioNivel[] = [];
  let resultadoUsuarioResumen: { rival: string; esLocal: boolean; golesPropios: number; golesRival: number; ganador: 'gano' | 'perdio' | 'empato' } | undefined;

  for (const fixture of fixtures) {
    const resultado = simularPartido();
    guardarResultadoFixture(database, fixture.id, resultado.golesLocal, resultado.golesVisita);

    const esPartidoDelUsuario = equipoUsuario && (fixture.homeTeamId === equipoUsuario.id || fixture.awayTeamId === equipoUsuario.id);
    if (esPartidoDelUsuario && equipoUsuario) {
      const esLocal = fixture.homeTeamId === equipoUsuario.id;
      const golesPropios = esLocal ? resultado.golesLocal : resultado.golesVisita;
      const golesRival = esLocal ? resultado.golesVisita : resultado.golesLocal;
      const ganador: 'gano' | 'perdio' | 'empato' =
        resultado.ganador === 'empate' ? 'empato' : (golesPropios > golesRival ? 'gano' : 'perdio');
      const rendimiento = rendimientoDesdeResultado(ganador);

      carrera.players.forEach(player => {
        cambios.push(...jugarConJugador(player, rendimiento));
        guardarProgresoJugador(database, player);
      });

      const mediaNueva = Math.round(carrera.players.reduce((s, p) => s + p.atributos.media, 0) / carrera.players.length);
      actualizarMediaEquipo(database, equipoUsuario.id, mediaNueva);

      const rivalId = esLocal ? fixture.awayTeamId : fixture.homeTeamId;
      resultadoUsuarioResumen = {
        rival: nombrePorEquipo.get(rivalId) ?? 'Rival',
        esLocal, golesPropios, golesRival, ganador,
      };
    }
  }

  persist(database);

  const label = resultadoUsuarioResumen
    ? resultadoUsuarioResumen.ganador === 'gano' ? '¡Victoria!' : resultadoUsuarioResumen.ganador === 'perdio' ? 'Derrota' : 'Empate'
    : 'Jornada jugada';

  return { ok: true, mensaje: label, cambios, resultado: resultadoUsuarioResumen };
}
