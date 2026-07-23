import { ATTR_CATEGORIES, TENDENCIA_ATTR_LINKS, recomputeMedia } from './playerGenerator';
import type { Player, Tendencia } from './types';

const PHYSICAL_CATS = ['Ritmo', 'Fisico'];

function clamp(v: number, min = 1, max = 99) { return Math.max(min, Math.min(max, v)); }
function noise(range: number) { return (Math.random() * 2 - 1) * range; }

// Multiplicador de Momento por categoría: en declive, Físico/Ritmo caen ×1.5 más rápido
// que las categorías más "técnicas/mentales", que caen ×0.5 más lento.
function categoryMomentoFactor(player: Player, cat: string): number {
  let f = player.momento.factor;
  if (player.momento.isDecline) {
    f *= PHYSICAL_CATS.includes(cat) ? 1.5 : 0.5;
  }
  return f;
}

function performanceModifier(rendimiento: number): number {
  return clamp(rendimiento / 6, 0.2, 1.8);
}

export function xpThreshold(currentValue: number): number {
  return 80 + currentValue * 1.5;
}

// XP ganado en un partido para un sub-atributo puntual. `tendenciasDelPartido` son las
// Tendencias vigentes ese partido (por ahora usamos las tendenciasBase del jugador, que
// ya reflejan su ADN/Mentalidad — el "factor segunda mano" dinámico por estado de partido
// queda pendiente para cuando se arme esa parte del simulador).
function computeMatchXp(player: Player, cat: string, attrName: string, rendimiento: number, tendenciasDelPartido: Tendencia[]): number {
  const mentalMod = 0.6 + ((player.mentalidad.Concentracion + player.mentalidad.Resiliencia) / 200) * 0.8;
  const momentoFactor = categoryMomentoFactor(player, cat);
  const perfMod = performanceModifier(rendimiento);

  let tendenciaMod = 1;
  const linked = Object.entries(TENDENCIA_ATTR_LINKS).filter(([, cfg]) => cfg.attrs.includes(attrName));
  if (linked.length) {
    const vals = linked.map(([tName]) => tendenciasDelPartido.find(t => t.name === tName)?.value ?? 50);
    const avgT = vals.reduce((a, b) => a + b, 0) / vals.length;
    tendenciaMod = 0.4 + (avgT / 100) * 1.4;
  }

  const xpBase = 10;
  return xpBase * player.potencial * momentoFactor * mentalMod * perfMod * tendenciaMod + noise(2);
}

// XP ganado en un entrenamiento. El cuerpo técnico todavía no está modelado como
// funcionalidad propia — se deja el modificador en 1 (neutro) a la espera de esa pantalla,
// el resto de la fórmula (Potencial, Momento, Profesionalismo/Ambición) ya aplica.
function computeTrainingXp(player: Player, cat: string): number {
  const mentalMod = 0.6 + ((player.mentalidad.Profesionalismo + player.mentalidad.Ambicion) / 200) * 0.8;
  const momentoFactor = categoryMomentoFactor(player, cat);
  const staffMod = 1; // TODO: reemplazar cuando exista la pantalla de Cuerpo técnico
  const xpBase = 3; // bastante menor que el de partido (10) a propósito
  return xpBase * player.potencial * momentoFactor * mentalMod * staffMod + noise(1);
}

// Aplica XP a un sub-atributo puntual y sube/baja de nivel si cruza el umbral.
// Muta `player.xp` y `player.atributos.categorias[cat].sub[attrName]` in-place.
function applyXp(player: Player, cat: string, attrName: string, xpGain: number): { levels: number; value: number } {
  player.xp[attrName] = (player.xp[attrName] ?? 0) + xpGain;
  let value = player.atributos.categorias[cat].sub[attrName];
  let levels = 0;

  while (player.xp[attrName] >= xpThreshold(value) && value < 99) {
    player.xp[attrName] -= xpThreshold(value);
    value += 1;
    levels += 1;
  }
  while (player.xp[attrName] <= -xpThreshold(value) && value > 1) {
    player.xp[attrName] += xpThreshold(value);
    value -= 1;
    levels -= 1;
  }
  value = clamp(value);
  player.atributos.categorias[cat].sub[attrName] = value;
  return { levels, value };
}

export interface CambioNivel {
  jugadorId: string;
  jugadorNombre: string;
  attrName: string;
  levels: number;
  value: number;
}

// Aplica el entrenamiento semanal a todos los sub-atributos de un jugador.
export function entrenarJugador(player: Player): CambioNivel[] {
  const cambios: CambioNivel[] = [];
  Object.entries(player.atributos.categorias).forEach(([cat]) => {
    Object.keys(ATTR_CATEGORIES[cat] ? player.atributos.categorias[cat].sub : {}).forEach(attrName => {
      const xp = computeTrainingXp(player, cat);
      const res = applyXp(player, cat, attrName, xp);
      if (res.levels !== 0) cambios.push({ jugadorId: player.id, jugadorNombre: player.nombre, attrName, ...res });
    });
  });
  recomputeMedia(player.atributos);
  return cambios;
}

// Aplica el XP de un partido jugado a todos los sub-atributos de un jugador.
// `rendimiento` es una nota 1-10 (por ahora, una aproximación por resultado: ganar/perder/empatar).
export function jugarConJugador(player: Player, rendimiento: number): CambioNivel[] {
  const cambios: CambioNivel[] = [];
  Object.entries(player.atributos.categorias).forEach(([cat, data]) => {
    Object.keys(data.sub).forEach(attrName => {
      const xp = computeMatchXp(player, cat, attrName, rendimiento, player.tendenciasBase);
      const res = applyXp(player, cat, attrName, xp);
      if (res.levels !== 0) cambios.push({ jugadorId: player.id, jugadorNombre: player.nombre, attrName, ...res });
    });
  });
  recomputeMedia(player.atributos);
  return cambios;
}
