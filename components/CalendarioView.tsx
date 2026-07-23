'use client';

import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Fixture, Team } from '@/lib/types';

export default function CalendarioView({
  fixtures,
  equipos,
  jornadaInicial,
}: {
  fixtures: Fixture[];
  equipos: Team[];
  jornadaInicial: number;
}) {
  const [jornada, setJornada] = useState(jornadaInicial);
  const [soloMisPartidos, setSoloMisPartidos] = useState(false);

  const equipoPorId = useMemo(() => new Map(equipos.map(t => [t.id, t])), [equipos]);
  const userTeamId = equipos.find(t => t.esUsuario)?.id;

  const jornadas = useMemo(
    () => [...new Set(fixtures.map(f => f.jornada))].sort((a, b) => a - b),
    [fixtures]
  );

  const visibles = useMemo(() => {
    if (soloMisPartidos) {
      return fixtures.filter(f => f.homeTeamId === userTeamId || f.awayTeamId === userTeamId);
    }
    return fixtures.filter(f => f.jornada === jornada);
  }, [fixtures, jornada, soloMisPartidos, userTeamId]);

  const idx = jornadas.indexOf(jornada);

  return (
    <>
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setJornada(jornadas[Math.max(0, idx - 1)])}
            disabled={soloMisPartidos || idx <= 0}
            className="rounded-lg border border-emerald-900 p-2 text-emerald-200/60 hover:text-amber-400 hover:border-emerald-700 disabled:opacity-30 disabled:hover:text-emerald-200/60 disabled:hover:border-emerald-900 transition"
            aria-label="Jornada anterior"
          >
            <ChevronLeft size={15} />
          </button>
          <span className="text-sm text-emerald-50 font-medium tabular-nums w-24 text-center">
            {soloMisPartidos ? 'Todas' : `Jornada ${jornada}`}
          </span>
          <button
            onClick={() => setJornada(jornadas[Math.min(jornadas.length - 1, idx + 1)])}
            disabled={soloMisPartidos || idx >= jornadas.length - 1}
            className="rounded-lg border border-emerald-900 p-2 text-emerald-200/60 hover:text-amber-400 hover:border-emerald-700 disabled:opacity-30 disabled:hover:text-emerald-200/60 disabled:hover:border-emerald-900 transition"
            aria-label="Jornada siguiente"
          >
            <ChevronRight size={15} />
          </button>
        </div>

        <button
          onClick={() => setSoloMisPartidos(v => !v)}
          className={`text-xs rounded-lg border px-3 py-2 transition ${
            soloMisPartidos
              ? 'border-amber-600 text-amber-300 bg-amber-950/30'
              : 'border-emerald-900 text-emerald-200/60 hover:text-amber-400 hover:border-emerald-700'
          }`}
        >
          Solo mis partidos
        </button>
      </div>

      <div className="rounded-lg border border-emerald-900 divide-y divide-emerald-900/60 overflow-hidden">
        {visibles.map(f => {
          const local = equipoPorId.get(f.homeTeamId);
          const visita = equipoPorId.get(f.awayTeamId);
          const mio = f.homeTeamId === userTeamId || f.awayTeamId === userTeamId;
          return (
            <div
              key={f.id}
              className={`flex items-center gap-3 px-4 py-3 text-sm ${mio ? 'bg-amber-950/30' : ''}`}
            >
              {soloMisPartidos && (
                <span className="text-[11px] font-mono text-emerald-200/40 w-8 shrink-0">J{f.jornada}</span>
              )}
              <span className={`flex-1 text-right ${local?.esUsuario ? 'text-amber-300 font-semibold' : 'text-emerald-50'}`}>
                {local?.nombre ?? '—'}
              </span>
              <span className="shrink-0 font-mono text-xs rounded border border-emerald-900 px-2 py-1 text-emerald-200/50 min-w-14 text-center">
                {f.jugado ? `${f.golesLocal}-${f.golesVisita}` : formatFecha(f.fecha)}
              </span>
              <span className={`flex-1 ${visita?.esUsuario ? 'text-amber-300 font-semibold' : 'text-emerald-50'}`}>
                {visita?.nombre ?? '—'}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}

function formatFecha(iso: string) {
  const d = new Date(iso);
  return `${d.getDate()}/${d.getMonth() + 1}`;
}
