'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpDown } from 'lucide-react';
import type { Club, Player } from '@/lib/types';
import { PERFILES } from '@/lib/playerGenerator';
import MomentoBadge from './MomentoBadge';

const LINEAS = ['Todos', 'Portero', 'Defensa', 'Medio', 'Ataque'] as const;
type SortKey = 'nombre' | 'edad' | 'media' | 'potencial';

export default function PlantelTable({ club, players }: { club: Club; players: Player[] }) {
  const [filtro, setFiltro] = useState<typeof LINEAS[number]>('Todos');
  const [sortKey, setSortKey] = useState<SortKey>('media');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const filtrados = useMemo(() => {
    let list = filtro === 'Todos' ? players : players.filter(p => p.position.linea === filtro);
    list = [...list].sort((a, b) => {
      let va: number | string, vb: number | string;
      if (sortKey === 'media') { va = a.atributos.media; vb = b.atributos.media; }
      else if (sortKey === 'edad') { va = a.edad; vb = b.edad; }
      else if (sortKey === 'potencial') { va = a.potencial; vb = b.potencial; }
      else { va = a.nombre; vb = b.nombre; }
      const cmp = va < vb ? -1 : va > vb ? 1 : 0;
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [players, filtro, sortKey, sortDir]);

  const mediaPlantel = Math.round(players.reduce((s, p) => s + p.atributos.media, 0) / players.length);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
  }

  return (
    <div className="max-w-4xl mx-auto px-5 py-8">
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="text-xs uppercase tracking-widest text-amber-400 mb-1">Plantel</div>
          <h1 className="text-2xl font-semibold text-emerald-50">{club.nombre}</h1>
          <p className="text-sm text-emerald-200/50 mt-1">
            {players.length} jugadores · Media del plantel <span className="font-mono text-amber-400">{mediaPlantel}</span> · Perfil {PERFILES[club.perfilKey].label}
          </p>
        </div>
        <Link href="/carrera/nueva" className="text-xs text-emerald-200/60 hover:text-amber-400 border border-emerald-900 rounded-lg px-3 py-2 transition">
          Nueva carrera
        </Link>
      </div>

      <div className="flex gap-2 mb-4">
        {LINEAS.map(l => (
          <button
            key={l}
            onClick={() => setFiltro(l)}
            className={`text-xs px-3 py-1.5 rounded-full border transition ${
              filtro === l ? 'border-amber-500 text-amber-300 bg-amber-950/40' : 'border-emerald-900 text-emerald-200/50 hover:border-emerald-700'
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="rounded-lg border border-emerald-900 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-emerald-950/60 text-emerald-200/50 text-[11px] uppercase tracking-wide">
              <th className="text-left px-4 py-2 font-medium">Jugador</th>
              <th className="text-left px-3 py-2 font-medium">Pos</th>
              <th className="text-right px-3 py-2 font-medium cursor-pointer select-none" onClick={() => toggleSort('edad')}>
                <span className="inline-flex items-center gap-1">Edad <ArrowUpDown size={11} /></span>
              </th>
              <th className="text-right px-3 py-2 font-medium cursor-pointer select-none" onClick={() => toggleSort('media')}>
                <span className="inline-flex items-center gap-1">Media <ArrowUpDown size={11} /></span>
              </th>
              <th className="text-right px-3 py-2 font-medium cursor-pointer select-none" onClick={() => toggleSort('potencial')}>
                <span className="inline-flex items-center gap-1">Potencial <ArrowUpDown size={11} /></span>
              </th>
              <th className="text-left px-4 py-2 font-medium">Momento</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map(p => (
              <tr key={p.id} className="border-t border-emerald-900/60 hover:bg-emerald-950/40 transition">
                <td className="px-0 py-0">
                  <Link href={`/plantel/${p.id}`} className="flex px-4 py-2 text-emerald-50">{p.nombre}</Link>
                </td>
                <td className="px-3 py-2 text-emerald-200/60 font-mono text-xs">{p.position.code}</td>
                <td className="px-3 py-2 text-right font-mono text-emerald-200/70">{p.edad}</td>
                <td className="px-3 py-2 text-right font-mono text-amber-300 font-semibold">{p.atributos.media}</td>
                <td className="px-3 py-2 text-right font-mono text-emerald-200/70">×{p.potencial.toFixed(2)}</td>
                <td className="px-4 py-2"><MomentoBadge momento={p.momento} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
