import { randomUUID } from 'crypto';
import type { Fixture } from './types';

const BYE = '__descanso__';

/**
 * Arma un calendario round-robin ida y vuelta ("todos contra todos, dos veces")
 * usando el método del círculo: un equipo queda fijo, los demás rotan una
 * posición en cada jornada. Si la cantidad de equipos es impar, se agrega un
 * "descanso" fantasma — el equipo que le toca esa jornada queda libre.
 */
function roundRobinSingleLeg(teamIds: string[]): { home: string; away: string }[][] {
  const teams = teamIds.length % 2 === 0 ? [...teamIds] : [...teamIds, BYE];
  const n = teams.length;
  const fixed = teams[0];
  let rotating = teams.slice(1);
  const rounds: { home: string; away: string }[][] = [];

  for (let round = 0; round < n - 1; round++) {
    const lineup = [fixed, ...rotating];
    const matches: { home: string; away: string }[] = [];
    for (let i = 0; i < n / 2; i++) {
      const a = lineup[i];
      const b = lineup[n - 1 - i];
      if (a === BYE || b === BYE) continue;
      // Alterna quién queda de local para que el equipo fijo no siempre juegue en casa
      matches.push(round % 2 === 0 ? { home: a, away: b } : { home: b, away: a });
    }
    rounds.push(matches);
    rotating = [rotating[rotating.length - 1], ...rotating.slice(0, -1)]; // rota una posición
  }
  return rounds;
}

/**
 * Genera el calendario completo (ida y vuelta) para una lista de equipos.
 * Una jornada por semana a partir de `startDate`.
 */
export function generateFixtures(carreraId: string, teamIds: string[], startDate: Date): Fixture[] {
  const idaRounds = roundRobinSingleLeg(teamIds);
  // La vuelta repite los mismos emparejamientos con local/visita invertidos
  const vueltaRounds = idaRounds.map(round => round.map(m => ({ home: m.away, away: m.home })));
  const allRounds = [...idaRounds, ...vueltaRounds];

  const fixtures: Fixture[] = [];
  allRounds.forEach((matches, roundIdx) => {
    const jornada = roundIdx + 1;
    const fecha = new Date(startDate);
    fecha.setDate(fecha.getDate() + roundIdx * 7);
    matches.forEach(m => {
      fixtures.push({
        id: randomUUID(),
        carreraId,
        jornada,
        fecha: fecha.toISOString(),
        homeTeamId: m.home,
        awayTeamId: m.away,
        jugado: false,
        golesLocal: null,
        golesVisita: null,
      });
    });
  });
  return fixtures;
}
