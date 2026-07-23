import Link from 'next/link';
import { CalendarDays, Sparkles } from 'lucide-react';
import { getCarreraActual, getEquipos, getCalendario } from '@/lib/db';
import CalendarioView from '@/components/CalendarioView';

export default async function CalendarioPage() {
  const carrera = await getCarreraActual();

  if (!carrera) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-16 text-center">
        <Sparkles className="mx-auto text-amber-400 mb-3" size={22} />
        <h1 className="text-xl font-semibold text-emerald-50 mb-2">Todavía no tienes una carrera</h1>
        <p className="text-sm text-emerald-200/50 mb-6">Crea tu club para generar la liga y su calendario.</p>
        <Link href="/carrera/nueva" className="inline-block bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold rounded-lg px-5 py-2.5 text-sm transition">
          Nueva carrera
        </Link>
      </div>
    );
  }

  const [equipos, fixtures] = await Promise.all([
    getEquipos(carrera.club.id),
    getCalendario(carrera.club.id),
  ]);

  const userTeamId = equipos.find(t => t.esUsuario)?.id;
  // Arranca en la jornada del próximo partido del usuario (o la primera sin jugar)
  const proximo =
    fixtures.find(f => !f.jugado && (f.homeTeamId === userTeamId || f.awayTeamId === userTeamId)) ??
    fixtures.find(f => !f.jugado);
  const jornadaInicial = proximo?.jornada ?? fixtures[0]?.jornada ?? 1;

  const totalJornadas = new Set(fixtures.map(f => f.jornada)).size;

  return (
    <div className="max-w-3xl mx-auto px-5 py-8">
      <div className="flex items-center gap-2 text-amber-400 mb-1">
        <CalendarDays size={16} />
        <span className="text-xs uppercase tracking-widest">Calendario</span>
      </div>
      <h1 className="text-2xl font-semibold text-emerald-50 mb-1">{fixtures.length} partidos</h1>
      <p className="text-sm text-emerald-200/50 mb-6">
        {totalJornadas} jornadas, ida y vuelta. Tus partidos están destacados.
      </p>

      <CalendarioView fixtures={fixtures} equipos={equipos} jornadaInicial={jornadaInicial} />
    </div>
  );
}
