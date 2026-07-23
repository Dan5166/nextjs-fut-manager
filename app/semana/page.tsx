import Link from 'next/link';
import { Sparkles, PartyPopper } from 'lucide-react';
import { getCarreraActual, getEquipos, getProximaJornada, getFixturesDeJornada, getResultadosEquipo } from '@/lib/db';
import SemanaPanel from '@/components/SemanaPanel';

export default async function SemanaPage() {
  const carrera = await getCarreraActual();

  if (!carrera) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-16 text-center">
        <Sparkles className="mx-auto text-amber-400 mb-3" size={22} />
        <h1 className="text-xl font-semibold text-emerald-50 mb-2">Todavía no tienes una carrera</h1>
        <p className="text-sm text-emerald-200/50 mb-6">Crea tu club para empezar a jugar la temporada.</p>
        <Link href="/carrera/nueva" className="inline-block bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold rounded-lg px-5 py-2.5 text-sm transition">
          Nueva carrera
        </Link>
      </div>
    );
  }

  const equipos = await getEquipos(carrera.club.id);
  const userTeam = equipos.find(t => t.esUsuario);
  const proximaJornada = await getProximaJornada(carrera.club.id);

  if (proximaJornada === null) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-16 text-center">
        <PartyPopper className="mx-auto text-amber-400 mb-3" size={22} />
        <h1 className="text-xl font-semibold text-emerald-50 mb-2">Temporada terminada</h1>
        <p className="text-sm text-emerald-200/50">Ya se jugaron todas las jornadas del calendario.</p>
      </div>
    );
  }

  const nombrePorEquipo = new Map(equipos.map(t => [t.id, t.nombre]));
  const fixturesJornada = await getFixturesDeJornada(carrera.club.id, proximaJornada);
  const tuPartido = userTeam
    ? fixturesJornada.find(f => f.homeTeamId === userTeam.id || f.awayTeamId === userTeam.id)
    : undefined;

  const resultadosRecientes = userTeam ? await getResultadosEquipo(carrera.club.id, userTeam.id, 5) : [];

  return (
    <SemanaPanel
      jornada={proximaJornada}
      tuPartido={
        tuPartido && userTeam
          ? {
              esLocal: tuPartido.homeTeamId === userTeam.id,
              rival: nombrePorEquipo.get(tuPartido.homeTeamId === userTeam.id ? tuPartido.awayTeamId : tuPartido.homeTeamId) ?? 'Rival',
              fecha: tuPartido.fecha,
            }
          : null
      }
      yaEntrenoEstaSemana={carrera.club.ultimaJornadaEntrenada === proximaJornada}
      resultadosRecientes={resultadosRecientes.map(f => {
        const esLocal = userTeam ? f.homeTeamId === userTeam.id : false;
        const golesPropios = esLocal ? f.golesLocal! : f.golesVisita!;
        const golesRival = esLocal ? f.golesVisita! : f.golesLocal!;
        const rivalId = esLocal ? f.awayTeamId : f.homeTeamId;
        return {
          jornada: f.jornada,
          rival: nombrePorEquipo.get(rivalId) ?? 'Rival',
          golesPropios, golesRival,
          resultado: (golesPropios > golesRival ? 'gano' : golesPropios < golesRival ? 'perdio' : 'empato') as 'gano' | 'perdio' | 'empato',
        };
      })}
    />
  );
}
