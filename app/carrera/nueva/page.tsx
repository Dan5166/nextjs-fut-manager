'use client';

import { useState } from 'react';
import { Sparkles, Users, Shield, Trophy } from 'lucide-react';
import { crearCarrera } from '@/lib/actions';
import { PERFILES } from '@/lib/playerGenerator';

export default function NuevaCarreraPage() {
  const [clubName, setClubName] = useState('Club Deportivo Andes');
  const [cantidad, setCantidad] = useState(23);
  const [perfilKey, setPerfilKey] = useState('profesional');
  const [numEquipos, setNumEquipos] = useState(16);
  const perfil = PERFILES[perfilKey];

  return (
    <div className="max-w-2xl mx-auto px-5 py-10">
      <div className="flex items-center gap-2 text-amber-400 mb-1">
        <Sparkles size={16} />
        <span className="text-xs uppercase tracking-widest">Nueva carrera</span>
      </div>
      <h1 className="text-2xl font-semibold text-emerald-50 mb-1">Arma tu plantel</h1>
      <p className="text-sm text-emerald-200/50 mb-8">
        Definí el club y el generador arma el plantel completo con ADN, Mentalidad, Tendencias y Atributos para cada
        jugador — junto con el resto de la liga y su calendario.
      </p>

      <form action={crearCarrera}>
        <input type="hidden" name="cantidad" value={cantidad} />
        <input type="hidden" name="perfilKey" value={perfilKey} />
        <input type="hidden" name="numEquipos" value={numEquipos} />

        <label className="block text-xs uppercase tracking-wide text-emerald-200/50 mb-2">Nombre del club</label>
        <input
          name="clubName"
          value={clubName}
          onChange={e => setClubName(e.target.value)}
          className="w-full bg-emerald-950 border border-emerald-800 rounded-lg px-3 py-2 text-emerald-50 text-sm mb-6 focus:outline-none focus:ring-2 focus:ring-amber-500"
        />

        <label className="block text-xs uppercase tracking-wide text-emerald-200/50 mb-2">
          Cantidad de jugadores <span className="font-mono text-amber-400">{cantidad}</span>
        </label>
        <input
          type="range" min={16} max={30} value={cantidad}
          onChange={e => setCantidad(Number(e.target.value))}
          className="w-full accent-amber-500 mb-8"
        />

        <label className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-emerald-200/50 mb-2">
          <Trophy size={12} /> Equipos en la liga <span className="font-mono text-amber-400">{numEquipos}</span>
        </label>
        <input
          type="range" min={8} max={20} step={2} value={numEquipos}
          onChange={e => setNumEquipos(Number(e.target.value))}
          className="w-full accent-amber-500 mb-2"
        />
        <p className="text-xs text-emerald-200/40 mb-8">
          Se generan {numEquipos - 1} equipos rivales (con su propio plantel) y el calendario de todos contra todos, ida y vuelta.
        </p>

        <label className="block text-xs uppercase tracking-wide text-emerald-200/50 mb-3">Perfil de plantilla</label>
        <div className="grid grid-cols-2 gap-3 mb-8">
          {Object.entries(PERFILES).map(([key, p]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPerfilKey(key)}
              className={`text-left rounded-lg border px-4 py-3 transition ${
                perfilKey === key ? 'border-amber-500 bg-amber-950/40' : 'border-emerald-900 bg-emerald-950/40 hover:border-emerald-700'
              }`}
            >
              <div className={`text-sm font-semibold ${perfilKey === key ? 'text-amber-300' : 'text-emerald-100'}`}>{p.label}</div>
              <div className="text-xs text-emerald-200/50 mt-0.5">{p.desc}</div>
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-emerald-900 bg-emerald-950/40 px-4 py-3 mb-8 text-xs text-emerald-200/60">
          <div className="flex items-center gap-1.5 text-emerald-200/80 mb-1">
            <Shield size={13} />
            <span className="uppercase tracking-wide">Cuerpo técnico inicial</span>
          </div>
          Nivel de staff entre <span className="font-mono text-amber-400">{perfil.staff[0]}</span> y{' '}
          <span className="font-mono text-amber-400">{perfil.staff[1]}</span> — se ajusta después en la pantalla de Cuerpo técnico.
        </div>

        <button
          type="submit"
          className="w-full bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold rounded-lg py-3 text-sm transition flex items-center justify-center gap-2"
        >
          <Users size={16} />
          Generar plantel
        </button>
      </form>
    </div>
  );
}
