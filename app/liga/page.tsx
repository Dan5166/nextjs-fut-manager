import Link from 'next/link';
import { Trophy, Sparkles } from 'lucide-react';
import { getCarreraActual, getEquipos } from '@/lib/db';
import { PERFILES } from '@/lib/playerGenerator';

export default async function LigaPage() {
  const carrera = await getCarreraActual();

  if (!carrera) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-16 text-center">
        <Sparkles className="mx-auto text-amber-400 mb-3" size={22} />
        <h1 className="text-xl font-semibold text-emerald-50 mb-2">Todavía no tienes una carrera</h1>
        <p className="text-sm text-emerald-200/50 mb-6">Crea tu club para generar la liga completa.</p>
        <Link href="/carrera/nueva" className="inline-block bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold rounded-lg px-5 py-2.5 text-sm transition">
          Nueva carrera
        </Link>
      </div>
    );
  }

  const equipos = await getEquipos(carrera.club.id);

  return (
    <div className="max-w-3xl mx-auto px-5 py-8">
      <div className="flex items-center gap-2 text-amber-400 mb-1">
        <Trophy size={16} />
        <span className="text-xs uppercase tracking-widest">Liga</span>
      </div>
      <h1 className="text-2xl font-semibold text-emerald-50 mb-1">{equipos.length} equipos</h1>
      <p className="text-sm text-emerald-200/50 mb-6">
        Ordenados por media de plantel. Tu club está destacado.
      </p>

      <div className="rounded-lg border border-emerald-900 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-emerald-950/60 text-emerald-200/50 text-[11px] uppercase tracking-wide">
              <th className="text-left px-4 py-2 font-medium w-10">#</th>
              <th className="text-left px-3 py-2 font-medium">Equipo</th>
              <th className="text-left px-3 py-2 font-medium">Perfil</th>
              <th className="text-right px-4 py-2 font-medium">Media</th>
            </tr>
          </thead>
          <tbody>
            {equipos.map((team, i) => (
              <tr
                key={team.id}
                className={`border-t border-emerald-900/60 transition ${
                  team.esUsuario ? 'bg-amber-950/30' : 'hover:bg-emerald-950/40'
                }`}
              >
                <td className="px-4 py-2 text-emerald-200/40 font-mono text-xs">{i + 1}</td>
                <td className="px-3 py-2">
                  <span className={team.esUsuario ? 'text-amber-300 font-semibold' : 'text-emerald-50'}>
                    {team.nombre}
                  </span>
                  {team.esUsuario && (
                    <span className="ml-2 text-[10px] uppercase tracking-wide text-amber-400 border border-amber-700 rounded-full px-1.5 py-0.5">
                      Tú
                    </span>
                  )}
                </td>
                <td className="px-3 py-2 text-emerald-200/50 text-xs">{PERFILES[team.perfilKey]?.label ?? team.perfilKey}</td>
                <td className="px-4 py-2 text-right font-mono text-amber-300 font-semibold">{team.media}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
