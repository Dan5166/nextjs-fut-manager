'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Dumbbell, PlayCircle, Trophy, Frown, Equal, CalendarDays, CheckCircle2 } from 'lucide-react';
import { entrenarSemana, jugarJornada } from '@/lib/weekActions';
import type { CambioNivel } from '@/lib/growth';

interface ResultadoReciente {
  jornada: number;
  rival: string;
  golesPropios: number;
  golesRival: number;
  resultado: 'gano' | 'perdio' | 'empato';
}

const RESULTADO_TONE: Record<ResultadoReciente['resultado'], string> = {
  gano: 'text-emerald-300 bg-emerald-950 border-emerald-800',
  perdio: 'text-rose-300 bg-rose-950 border-rose-800',
  empato: 'text-amber-300 bg-amber-950 border-amber-700',
};
const RESULTADO_LABEL: Record<ResultadoReciente['resultado'], string> = { gano: 'G', perdio: 'P', empato: 'E' };

export default function SemanaPanel({
  jornada,
  tuPartido,
  yaEntrenoEstaSemana,
  resultadosRecientes,
}: {
  jornada: number;
  tuPartido: { esLocal: boolean; rival: string; fecha: string } | null;
  yaEntrenoEstaSemana: boolean;
  resultadosRecientes: ResultadoReciente[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [accionEnCurso, setAccionEnCurso] = useState<'entrenar' | 'jugar' | null>(null);
  const [feedback, setFeedback] = useState<{ mensaje: string; cambios: CambioNivel[]; tipo: 'entreno' | 'partido' } | null>(null);

  function handleEntrenar() {
    setAccionEnCurso('entrenar');
    startTransition(async () => {
      const res = await entrenarSemana();
      setFeedback({ mensaje: res.mensaje, cambios: res.cambios, tipo: 'entreno' });
      router.refresh();
      setAccionEnCurso(null);
    });
  }

  function handleJugar() {
    setAccionEnCurso('jugar');
    startTransition(async () => {
      const res = await jugarJornada();
      setFeedback({ mensaje: res.mensaje, cambios: res.cambios, tipo: 'partido' });
      router.refresh();
      setAccionEnCurso(null);
    });
  }

  return (
    <div className="max-w-2xl mx-auto px-5 py-8">
      <div className="flex items-center gap-2 text-amber-400 mb-1">
        <CalendarDays size={16} />
        <span className="text-xs uppercase tracking-widest">Semana</span>
      </div>
      <h1 className="text-2xl font-semibold text-emerald-50 mb-6">Jornada {jornada}</h1>

      {tuPartido && (
        <div className="rounded-lg border border-emerald-900 bg-emerald-950/40 p-4 mb-6">
          <div className="text-[10px] uppercase tracking-wide text-emerald-200/50 mb-2">Tu partido esta jornada</div>
          <div className="text-lg text-emerald-50">
            {tuPartido.esLocal ? (
              <>Tú <span className="text-emerald-200/40 text-sm">(local)</span> vs {tuPartido.rival}</>
            ) : (
              <>{tuPartido.rival} vs Tú <span className="text-emerald-200/40 text-sm">(visita)</span></>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        <button
          onClick={handleEntrenar}
          disabled={pending || yaEntrenoEstaSemana}
          className={`flex items-center justify-center gap-2 rounded-lg py-3 text-sm font-semibold transition ${
            yaEntrenoEstaSemana
              ? 'border border-emerald-900 text-emerald-200/30 cursor-not-allowed'
              : 'border border-emerald-800 text-emerald-100 hover:border-amber-600 hover:text-amber-300'
          }`}
        >
          {yaEntrenoEstaSemana ? <CheckCircle2 size={16} /> : <Dumbbell size={16} />}
          {accionEnCurso === 'entrenar' ? 'Entrenando…' : yaEntrenoEstaSemana ? 'Ya entrenaste esta semana' : 'Entrenar'}
        </button>

        <button
          onClick={handleJugar}
          disabled={pending}
          className="flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold rounded-lg py-3 text-sm transition disabled:opacity-60"
        >
          <PlayCircle size={16} />
          {accionEnCurso === 'jugar' ? 'Jugando…' : 'Avanzar semana y jugar'}
        </button>
      </div>

      {feedback && (
        <div className="rounded-lg border border-emerald-900 bg-emerald-950/40 p-4 mb-6">
          <div className="text-sm text-amber-300 font-semibold mb-2">{feedback.mensaje}</div>
          {feedback.cambios.length > 0 && (
            <div className="text-xs text-emerald-200/60 space-y-0.5 max-h-32 overflow-y-auto">
              {feedback.cambios.map((c, i) => (
                <div key={i}>
                  {c.jugadorNombre} — {c.attrName} {c.levels > 0 ? `+${c.levels}` : c.levels} (→{c.value})
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <h2 className="text-xs uppercase tracking-wide text-emerald-200/50 mb-2">Resultados recientes</h2>
      {resultadosRecientes.length === 0 ? (
        <p className="text-sm text-emerald-200/40">Todavía no has jugado ningún partido.</p>
      ) : (
        <div className="space-y-2">
          {resultadosRecientes.map(r => (
            <div key={r.jornada} className="flex items-center justify-between rounded-lg border border-emerald-900 bg-emerald-950/30 px-3 py-2 text-sm">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-mono w-5 h-5 flex items-center justify-center rounded-full border ${RESULTADO_TONE[r.resultado]}`}>
                  {RESULTADO_LABEL[r.resultado]}
                </span>
                <span className="text-emerald-100">vs {r.rival}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-emerald-200/60">{r.golesPropios} - {r.golesRival}</span>
                {r.resultado === 'gano' && <Trophy size={13} className="text-emerald-400" />}
                {r.resultado === 'perdio' && <Frown size={13} className="text-rose-400" />}
                {r.resultado === 'empato' && <Equal size={13} className="text-amber-400" />}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
