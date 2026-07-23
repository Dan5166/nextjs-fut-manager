import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { getCarreraActual } from '@/lib/db';
import PlantelTable from '@/components/PlantelTable';

export default async function PlantelPage() {
  const carrera = await getCarreraActual();

  if (!carrera) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-16 text-center">
        <Sparkles className="mx-auto text-amber-400 mb-3" size={22} />
        <h1 className="text-xl font-semibold text-emerald-50 mb-2">Todavía no tienes una carrera</h1>
        <p className="text-sm text-emerald-200/50 mb-6">Crea tu club y generamos el plantel completo.</p>
        <Link href="/carrera/nueva" className="inline-block bg-amber-500 hover:bg-amber-400 text-emerald-950 font-semibold rounded-lg px-5 py-2.5 text-sm transition">
          Nueva carrera
        </Link>
      </div>
    );
  }

  return <PlantelTable club={carrera.club} players={carrera.players} />;
}
