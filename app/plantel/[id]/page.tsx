import { notFound } from 'next/navigation';
import { getJugador } from '@/lib/db';
import FichaJugador from '@/components/FichaJugador';

export default async function FichaJugadorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const player = await getJugador(id);
  if (!player) notFound();

  return <FichaJugador player={player} />;
}
