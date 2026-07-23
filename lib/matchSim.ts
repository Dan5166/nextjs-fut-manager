/**
 * Simulación de partido — v0: literal un coinflip, sin considerar Media, Tendencias,
 * ni nada del equipo. Decide quién gana (o empate) y arma un marcador simple a partir
 * de eso, solo para tener algo que mostrar y guardar. Reemplazar por un motor real
 * más adelante (esto vive aislado en su propio archivo justamente para eso).
 */
export interface ResultadoPartido {
  golesLocal: number;
  golesVisita: number;
  ganador: 'local' | 'visita' | 'empate';
}

export function simularPartido(): ResultadoPartido {
  const r = Math.random();
  // 40% gana local, 40% gana visita, 20% empate — el "coinflip" con algo de espacio a tablas
  if (r < 0.4) {
    const golesLocal = 1 + Math.floor(Math.random() * 3);
    const golesVisita = Math.floor(Math.random() * golesLocal);
    return { golesLocal, golesVisita, ganador: 'local' };
  }
  if (r < 0.8) {
    const golesVisita = 1 + Math.floor(Math.random() * 3);
    const golesLocal = Math.floor(Math.random() * golesVisita);
    return { golesLocal, golesVisita, ganador: 'visita' };
  }
  const empate = Math.floor(Math.random() * 3);
  return { golesLocal: empate, golesVisita: empate, ganador: 'empate' };
}

// Traduce el resultado a una "nota de rendimiento" 1-10 aproximada para el sistema de XP —
// no hay motor de partido real todavía, así que esto es un proxy simple: ganar ayuda más
// a crecer que perder, empatar queda en el medio.
export function rendimientoDesdeResultado(resultado: 'gano' | 'perdio' | 'empato'): number {
  if (resultado === 'gano') return 6 + Math.random() * 3; // 6-9
  if (resultado === 'empato') return 4.5 + Math.random() * 2; // 4.5-6.5
  return 2 + Math.random() * 3; // 2-5
}
