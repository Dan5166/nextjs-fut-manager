import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import type { Player } from '@/lib/types';
import { ADN_AXES, MENTALIDADES, ATTR_CATEGORY_LABELS } from '@/lib/playerGenerator';
import MomentoBadge from './MomentoBadge';
import StatBar from './StatBar';

const GK_STYLE_LABEL: Record<string, string> = {
  clasico: 'Portero clásico',
  libero: 'Portero líbero',
  equilibrado: 'Portero equilibrado',
};

export default function FichaJugador({ player }: { player: Player }) {
  const styleLabel = player.atributos.gkStyle ? GK_STYLE_LABEL[player.atributos.gkStyle] : null;
  const activePoleSet = new Set(player.activePoles);

  return (
    <div className="max-w-4xl mx-auto px-5 py-8">
      <Link href="/plantel" className="flex items-center gap-1 text-xs text-emerald-200/50 hover:text-amber-400 mb-6 transition w-fit">
        <ChevronLeft size={14} /> Volver al plantel
      </Link>

      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-emerald-50">{player.nombre}</h1>
          <p className="text-sm text-emerald-200/50 mt-1">
            {player.edad} años · {player.position.code} — {player.position.name} · Calidad: {player.calidadTier.label}
            {styleLabel ? ` · ${styleLabel}` : ''}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <MomentoBadge momento={player.momento} />
            <span className="text-xs text-emerald-200/50">
              Potencial <span className="font-mono text-amber-400">×{player.potencial.toFixed(2)}</span> ({player.potencialTier.label})
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-wide text-emerald-200/50">Media</div>
          <div className="text-4xl font-bold text-amber-400 font-mono">{player.atributos.media}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="rounded-lg border border-emerald-900 bg-emerald-950/40 p-4">
          <h2 className="text-[11px] uppercase tracking-wide text-amber-500/80 mb-3">ADN <span className="text-emerald-200/40">(5 activos)</span></h2>
          <div className="flex flex-wrap gap-1.5">
            {ADN_AXES.flatMap(axis => [axis.poloA, axis.poloB]).map(label => (
              <span
                key={label}
                className={`text-[11px] px-2 py-0.5 rounded-full border ${
                  activePoleSet.has(label)
                    ? 'border-amber-500 text-amber-300 bg-amber-950/40'
                    : 'border-emerald-900 text-emerald-200/40'
                }`}
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-emerald-900 bg-emerald-950/40 p-4">
          <h2 className="text-[11px] uppercase tracking-wide text-amber-500/80 mb-2">Mentalidad</h2>
          {MENTALIDADES.map(m => <StatBar key={m} label={m} value={player.mentalidad[m]} />)}
        </div>
      </div>

      <div className="rounded-lg border border-emerald-900 bg-emerald-950/40 p-4 mb-6">
        <h2 className="text-[11px] uppercase tracking-wide text-amber-500/80 mb-2">Tendencias</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
          {player.tendenciasBase.map(t => <StatBar key={t.name} label={t.name} value={t.value} />)}
        </div>
      </div>

      <div className="rounded-lg border border-emerald-900 bg-emerald-950/40 p-4">
        <h2 className="text-[11px] uppercase tracking-wide text-amber-500/80 mb-3">Atributos</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.entries(player.atributos.categorias).map(([cat, data]) => (
            <div key={cat} className="rounded-lg border border-emerald-900 bg-emerald-950/60 p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-wide text-amber-500/70">
                  {ATTR_CATEGORY_LABELS[cat]} <span className="text-emerald-200/40">({data.weight})</span>
                </span>
                <span className="font-mono text-amber-300 text-sm">{data.mean}</span>
              </div>
              {Object.entries(data.sub).map(([name, val]) => (
                <div key={name} className="flex justify-between text-xs py-0.5">
                  <span className="text-emerald-200/60">{name}</span>
                  <span className="font-mono text-emerald-50">{val}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
