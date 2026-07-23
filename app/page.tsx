import Link from 'next/link';
import { Sparkles, Users, ArrowRight, ShieldCheck, Trophy, CalendarDays } from 'lucide-react';
import { getCarreraActual, getEquipos, getCalendario } from '@/lib/db';
import { PERFILES } from '@/lib/playerGenerator';
import MomentoBadge from '@/components/MomentoBadge';

export default async function HomePage() {
  const carrera = await getCarreraActual();

  if (!carrera) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5">
        <div className="max-w-md text-center">
          <div className="flex items-center justify-center gap-2 text-amber-400 mb-3">
            <Sparkles size={18} />
            <span className="text-xs uppercase tracking-widest">Manager de fútbol</span>
          </div>
          <h1 className="text-3xl font-semibold text-emerald-50 mb-3">Arma tu club desde cero</h1>
          <p className="text-sm text-emerald-200/50 mb-8">
            Elige el perfil de tu plantilla y el generador crea cada jugador con su propio ADN, Mentalidad,
            Tendencias y Atributos — junto con el resto de la liga y su calendario.
          </p>
          <Link
            href="/carrera/nueva"
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold rounded-lg px-6 py-3 text-sm transition"
          >
            Nueva carrera <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    );
  }

  const { club, players } = carrera;
  const [equipos, calendario] = await Promise.all([
    getEquipos(club.id),
    getCalendario(club.id),
  ]);

  const userTeam = equipos.find(t => t.esUsuario);
  const posicionLiga = userTeam ? equipos.findIndex(t => t.id === userTeam.id) + 1 : null;
  const nombrePorEquipo = new Map(equipos.map(t => [t.id, t.nombre]));
  const proximoPartido = userTeam
    ? calendario.find(f => !f.jugado && (f.homeTeamId === userTeam.id || f.awayTeamId === userTeam.id))
    : undefined;

  const mediaPlantel = Math.round(players.reduce((s, p) => s + p.atributos.media, 0) / players.length);
  const porLinea = ['Portero', 'Defensa', 'Medio', 'Ataque'].map(linea => ({
    linea,
    count: players.filter(p => p.position.linea === linea).length,
  }));
  const destacado = [...players].sort((a, b) => b.atributos.media - a.atributos.media)[0];

  return (
    <div className="max-w-3xl mx-auto px-5 py-12">
      <div className="flex items-center gap-2 text-amber-400 mb-1">
        <ShieldCheck size={16} />
        <span className="text-xs uppercase tracking-widest">Tu carrera</span>
      </div>
      <h1 className="text-3xl font-semibold text-emerald-50 mb-1">{club.nombre}</h1>
      <p className="text-sm text-emerald-200/50 mb-8">
        Perfil {PERFILES[club.perfilKey].label} · {players.length} jugadores · Media del plantel{' '}
        <span className="font-mono text-amber-400">{mediaPlantel}</span>
        {posicionLiga && (
          <> · <span className="font-mono text-amber-400">{posicionLiga}°</span> de {equipos.length} en la liga</>
        )}
      </p>

      {proximoPartido && (
        <Link
          href="/calendario"
          className="flex items-center justify-between rounded-lg border border-emerald-900 bg-emerald-950/40 p-4 mb-4 hover:border-amber-600 transition"
        >
          <div>
            <div className="text-[10px] uppercase tracking-wide text-emerald-200/50 mb-1">
              Próximo partido — Jornada {proximoPartido.jornada}
            </div>
            <div className="text-sm text-emerald-50">
              {nombrePorEquipo.get(proximoPartido.homeTeamId)} <span className="text-emerald-200/40">vs</span>{' '}
              {nombrePorEquipo.get(proximoPartido.awayTeamId)}
            </div>
          </div>
          <CalendarDays size={18} className="text-amber-400" />
        </Link>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {porLinea.map(({ linea, count }) => (
          <div key={linea} className="rounded-lg border border-emerald-900 bg-emerald-950/40 p-3 text-center">
            <div className="text-2xl font-mono text-amber-300 font-semibold">{count}</div>
            <div className="text-[10px] uppercase tracking-wide text-emerald-200/50 mt-1">{linea}</div>
          </div>
        ))}
      </div>

      {destacado && (
        <Link
          href={`/plantel/${destacado.id}`}
          className="block rounded-lg border border-emerald-900 bg-emerald-950/40 p-4 mb-8 hover:border-amber-600 transition"
        >
          <div className="text-[10px] uppercase tracking-wide text-emerald-200/50 mb-2">Figura del plantel</div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-emerald-50 font-medium">{destacado.nombre}</div>
              <div className="text-xs text-emerald-200/50 mt-0.5">
                {destacado.position.code} — {destacado.position.name} · {destacado.edad} años
              </div>
              <div className="mt-2"><MomentoBadge momento={destacado.momento} /></div>
            </div>
            <div className="text-3xl font-mono font-bold text-amber-400">{destacado.atributos.media}</div>
          </div>
        </Link>
      )}

      <div className="flex flex-wrap gap-3">
        <Link
          href="/plantel"
          className="flex-1 inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold rounded-lg px-5 py-3 text-sm transition"
        >
          <Users size={16} /> Ver plantel
        </Link>
        <Link
          href="/liga"
          className="flex-1 inline-flex items-center justify-center gap-2 border border-emerald-900 text-emerald-200/70 hover:text-amber-400 hover:border-emerald-700 rounded-lg px-5 py-3 text-sm transition"
        >
          <Trophy size={16} /> Liga
        </Link>
        <Link
          href="/calendario"
          className="flex-1 inline-flex items-center justify-center gap-2 border border-emerald-900 text-emerald-200/70 hover:text-amber-400 hover:border-emerald-700 rounded-lg px-5 py-3 text-sm transition"
        >
          <CalendarDays size={16} /> Calendario
        </Link>
        <Link
          href="/carrera/nueva"
          className="inline-flex items-center justify-center border border-emerald-900 text-emerald-200/60 hover:text-amber-400 hover:border-emerald-700 rounded-lg px-5 py-3 text-sm transition"
        >
          Empezar de nuevo
        </Link>
      </div>
    </div>
  );
}
