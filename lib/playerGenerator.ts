import { randomUUID } from 'crypto';
import type {
  AdnAxisState, Position, CalidadTier, PotencialTier, Momento,
  Tendencia, Atributos, Perfil, Player,
} from './types';

/* =========================================================================
   DATOS — ver /diseno-generador-jugadores.md para la explicación completa
   de cada matriz y fórmula.
   ========================================================================= */

export const ADN_AXES = [
  { poloA: 'Agresivo', poloB: 'Calmado',
    effA: { Valentia: 20, Confianza: 10, Compostura: -20, Concentracion: -10 },
    effB: { Compostura: 20, Concentracion: 10, Valentia: -10, Confianza: -10 } },
  { poloA: 'Reflexivo', poloB: 'Instintivo',
    effA: { Concentracion: 20, Adaptabilidad: 10, Valentia: -10 },
    effB: { Valentia: 10, Adaptabilidad: -10, Concentracion: -10 } },
  { poloA: 'Disciplinado', poloB: 'Rebelde',
    effA: { Profesionalismo: 20, Adaptabilidad: 10, Lealtad: 10 },
    effB: { Confianza: 10, Liderazgo: 10, Profesionalismo: -20, Lealtad: -20 } },
  { poloA: 'Ambicioso', poloB: 'Conformista',
    effA: { Ambicion: 20, Confianza: 10, Lealtad: -10 },
    effB: { Lealtad: 10, Resiliencia: 10, Ambicion: -20 } },
  { poloA: 'Extrovertido', poloB: 'Introvertido',
    effA: { Sociabilidad: 20, Liderazgo: 10 },
    effB: { Concentracion: 20, Sociabilidad: -20 } },
  { poloA: 'Egoísta', poloB: 'Generoso',
    effA: { Confianza: 10, Ambicion: 10, Sociabilidad: -10 },
    effB: { Sociabilidad: 20, Lealtad: 10, Ambicion: -10 } },
  { poloA: 'Valiente', poloB: 'Cauteloso',
    effA: { Valentia: 20, Confianza: 10, Resiliencia: 10 },
    effB: { Concentracion: 10, Adaptabilidad: 10, Valentia: -20 } },
  { poloA: 'Pasional', poloB: 'Frío',
    effA: { Confianza: 10, Valentia: 10, Compostura: -20 },
    effB: { Compostura: 20, Concentracion: 10, Confianza: -10 } },
  { poloA: 'Perfeccionista', poloB: 'Relajado',
    effA: { Profesionalismo: 20, Concentracion: 10, Resiliencia: -10 },
    effB: { Resiliencia: 10, Compostura: 10, Profesionalismo: -10 } },
  { poloA: 'Líder', poloB: 'Seguidor',
    effA: { Liderazgo: 20, Confianza: 10, Ambicion: 10 },
    effB: { Sociabilidad: 10, Lealtad: 10, Liderazgo: -20 } },
  { poloA: 'Creativo', poloB: 'Metódico',
    effA: { Adaptabilidad: 20, Concentracion: -10 },
    effB: { Profesionalismo: 10, Concentracion: 10, Adaptabilidad: -10 } },
  { poloA: 'Vanidoso', poloB: 'Humilde',
    effA: { Confianza: 20, Ambicion: 10, Sociabilidad: -10, Lealtad: -10 },
    effB: { Sociabilidad: 10, Lealtad: 10, Resiliencia: 10, Confianza: -10 } },
] as const;

export const MENTALIDADES = ['Ambicion','Liderazgo','Profesionalismo','Compostura','Confianza',
  'Valentia','Resiliencia','Sociabilidad','Adaptabilidad','Concentracion','Lealtad'];

export const TENDENCIAS: { cat: string; name: string; ment: Record<string, number>; adn: Record<string, number> }[] = [
  { cat: 'Ofensivas', name: 'Tendencia al regate', ment: { Confianza: 0.6, Valentia: 0.6 }, adn: { 'Egoísta': 20, 'Creativo': 10 } },
  { cat: 'Ofensivas', name: 'Verticalidad', ment: { Concentracion: -0.6 }, adn: { 'Agresivo': 20, 'Instintivo': 10 } },
  { cat: 'Ofensivas', name: 'Disparo lejano', ment: { Confianza: 1.0, Profesionalismo: -0.3 }, adn: { 'Vanidoso': 10 } },
  { cat: 'Ofensivas', name: 'Remate de primera', ment: { Confianza: 0.6 }, adn: { 'Instintivo': 20 } },
  { cat: 'Ofensivas', name: 'Posicionamiento ofensivo', ment: { Ambicion: 1.0 }, adn: { 'Agresivo': 10 } },
  { cat: 'Ofensivas', name: 'Tendencia a centrar', ment: { Sociabilidad: 0.6 }, adn: { 'Generoso': 20 } },
  { cat: 'Ofensivas', name: 'Juego aéreo ofensivo', ment: { Valentia: 0.6 }, adn: { 'Agresivo': 10 } },
  { cat: 'Construcción', name: 'Juego combinativo', ment: { Sociabilidad: 0.6 }, adn: { 'Generoso': 20, 'Metódico': 10 } },
  { cat: 'Construcción', name: 'Riesgo en el pase', ment: { Confianza: 0.6, Concentracion: -0.6 }, adn: { 'Creativo': 20 } },
  { cat: 'Construcción', name: 'Cambio de orientación', ment: { Adaptabilidad: 0.6 }, adn: { 'Creativo': 10 } },
  { cat: 'Construcción', name: 'Salida en velocidad', ment: { Valentia: 0.6 }, adn: { 'Instintivo': 20 } },
  { cat: 'Defensivas', name: 'Presión tras pérdida', ment: { Profesionalismo: 0.6 }, adn: { 'Agresivo': 20 } },
  { cat: 'Defensivas', name: 'Presión alta', ment: { Ambicion: 0.6 }, adn: { 'Agresivo': 20 } },
  { cat: 'Defensivas', name: 'Repliegue defensivo', ment: { Profesionalismo: 1.0, Lealtad: 0.6 }, adn: { 'Disciplinado': 10 } },
  { cat: 'Defensivas', name: 'Anticipación defensiva', ment: { Concentracion: 1.0 }, adn: { 'Reflexivo': 10 } },
  { cat: 'Defensivas', name: 'Agresividad en la entrada', ment: { Valentia: 0.6 }, adn: { 'Agresivo': 20 } },
  { cat: 'Defensivas', name: 'Indisciplina en el duelo', ment: { Compostura: -0.6 }, adn: { 'Rebelde': 20 } },
];

export const TENDENCIA_ATTR_LINKS: Record<string, { attrs: string[]; max: number }> = {
  'Tendencia al regate': { attrs: ['Regate', 'Control de balón'], max: 12 },
  'Verticalidad': { attrs: ['Pase largo'], max: 10 },
  'Disparo lejano': { attrs: ['Disparo lejano', 'Potencia de disparo'], max: 12 },
  'Remate de primera': { attrs: ['Volea', 'Reacciones'], max: 10 },
  'Posicionamiento ofensivo': { attrs: ['Posicionamiento'], max: 10 },
  'Tendencia a centrar': { attrs: ['Centros'], max: 12 },
  'Juego aéreo ofensivo': { attrs: ['Salto', 'Cabeceo defensivo'], max: 10 },
  'Juego combinativo': { attrs: ['Pase corto', 'Visión de juego'], max: 10 },
  'Riesgo en el pase': { attrs: ['Efecto/curva', 'Pase largo'], max: 10 },
  'Cambio de orientación': { attrs: ['Pase largo', 'Visión de juego'], max: 8 },
  'Salida en velocidad': { attrs: ['Aceleración'], max: 12 },
  'Presión tras pérdida': { attrs: ['Resistencia', 'Agresividad'], max: 8 },
  'Presión alta': { attrs: ['Resistencia'], max: 8 },
  'Repliegue defensivo': { attrs: ['Marcaje', 'Resistencia'], max: 8 },
  'Anticipación defensiva': { attrs: ['Intercepciones'], max: 12 },
  'Agresividad en la entrada': { attrs: ['Entrada al piso', 'Entrada deslizante'], max: 12 },
  'Indisciplina en el duelo': { attrs: [], max: 0 },
};

export const POSITIONS: Position[] = [
  { code: 'DFC', name: 'Defensa central', linea: 'Defensa', weights: { Ritmo:'Bajo', Tiro:'Bajo', Pase:'Medio', Regate:'Bajo', Defensa:'Alto', Fisico:'Alto' } },
  { code: 'LI', name: 'Lateral izquierdo', linea: 'Defensa', weights: { Ritmo:'Alto', Tiro:'Bajo', Pase:'Medio', Regate:'Medio', Defensa:'Alto', Fisico:'Medio' } },
  { code: 'LD', name: 'Lateral derecho', linea: 'Defensa', weights: { Ritmo:'Alto', Tiro:'Bajo', Pase:'Medio', Regate:'Medio', Defensa:'Alto', Fisico:'Medio' } },
  { code: 'MCD', name: 'Mediocentro defensivo', linea: 'Medio', weights: { Ritmo:'Bajo', Tiro:'Bajo', Pase:'Medio', Regate:'Medio', Defensa:'Alto', Fisico:'Alto' } },
  { code: 'MC', name: 'Mediocentro', linea: 'Medio', weights: { Ritmo:'Medio', Tiro:'Medio', Pase:'Alto', Regate:'Medio', Defensa:'Medio', Fisico:'Medio' } },
  { code: 'MCO', name: 'Mediapunta', linea: 'Medio', weights: { Ritmo:'Medio', Tiro:'Alto', Pase:'Alto', Regate:'Alto', Defensa:'Bajo', Fisico:'Bajo' } },
  { code: 'MI', name: 'Extremo izquierdo', linea: 'Ataque', weights: { Ritmo:'Alto', Tiro:'Medio', Pase:'Medio', Regate:'Alto', Defensa:'Bajo', Fisico:'Medio' } },
  { code: 'MD', name: 'Extremo derecho', linea: 'Ataque', weights: { Ritmo:'Alto', Tiro:'Medio', Pase:'Medio', Regate:'Alto', Defensa:'Bajo', Fisico:'Medio' } },
  { code: 'DC', name: 'Delantero centro', linea: 'Ataque', weights: { Ritmo:'Alto', Tiro:'Alto', Pase:'Bajo', Regate:'Medio', Defensa:'Bajo', Fisico:'Alto' } },
  { code: 'POR', name: 'Portero', linea: 'Portero', isGK: true, weights: { Ritmo:'Bajo', Tiro:'NA', Pase:'Medio', Regate:'Bajo', Defensa:'NA', Fisico:'Alto', GK:'Alto' } },
];

export const WEIGHT_RANGES: Record<string, [number, number]> = { Alto: [60, 85], Medio: [40, 65], Bajo: [20, 45] };

export const CALIDAD_OPTIONS: CalidadTier[] = [
  { key: 'regular', label: 'Regular', shift: 0 },
  { key: 'buena', label: 'Buena', shift: 8 },
  { key: 'muybuena', label: 'Muy buena', shift: 16 },
  { key: 'estrella', label: 'Estrella', shift: 26 },
];

export const POTENCIAL_OPTIONS: PotencialTier[] = [
  { key: 'bajo', label: 'Bajo', range: [0.4, 0.7] },
  { key: 'medio', label: 'Medio', range: [0.8, 1.2] },
  { key: 'alto', label: 'Alto', range: [1.3, 1.8] },
  { key: 'excepcional', label: 'Excepcional', range: [1.9, 2.5] },
];

export const ATTR_CATEGORY_LABELS: Record<string, string> = {
  Ritmo: 'Ritmo', Tiro: 'Tiro', Pase: 'Pase', Regate: 'Regate', Defensa: 'Defensa', Fisico: 'Físico', GK: 'Portero',
};

export const ATTR_CATEGORIES: Record<string, string[]> = {
  Ritmo: ['Aceleración', 'Velocidad de sprint'],
  Tiro: ['Posicionamiento', 'Finalización', 'Potencia de disparo', 'Disparo lejano', 'Volea', 'Penales'],
  Pase: ['Visión de juego', 'Centros', 'Precisión de tiro libre', 'Pase corto', 'Pase largo', 'Efecto/curva'],
  Regate: ['Agilidad', 'Equilibrio', 'Reacciones', 'Control de balón', 'Regate', 'Compostura'],
  Defensa: ['Intercepciones', 'Cabeceo defensivo', 'Marcaje', 'Entrada al piso', 'Entrada deslizante'],
  Fisico: ['Salto', 'Resistencia', 'Fuerza', 'Agresividad'],
  GK: ['Estirada', 'Blocaje', 'Saque', 'Posicionamiento GK', 'Reflejos'],
};

const GK_CLASICO_POLES = ['Disciplinado', 'Cauteloso', 'Reflexivo'];
const GK_LIBERO_POLES = ['Valiente', 'Instintivo', 'Creativo'];

export const MOMENTOS: Momento[] = [
  { id: 'emergente', label: 'Emergente', factor: 0.6, isDecline: false },
  { id: 'crecimiento', label: 'En crecimiento', factor: 1.0, isDecline: false },
  { id: 'explosion', label: 'Explosión', factor: 2.2, isDecline: false },
  { id: 'consolidacion', label: 'Consolidación', factor: 0.4, isDecline: false },
  { id: 'prime', label: 'Prime', factor: 0.0, isDecline: false },
  { id: 'declive_temprano', label: 'Declive temprano', factor: -1.3, isDecline: true },
  { id: 'declive', label: 'Declive', factor: -1.0, isDecline: true },
  { id: 'veterano', label: 'Veterano resistente', factor: -0.4, isDecline: true },
];

const NOMBRES = ['Matías','Joaquín','Benjamín','Vicente','Agustín','Tomás','Cristóbal','Ignacio','Diego','Felipe',
  'Nicolás','Gaspar','Martín','Rodrigo','Sebastián','Maximiliano','Emilio','Bastián','Cristian','Franco'];
const APELLIDOS = ['Rojas','Muñoz','Contreras','Fuentes','Araya','Silva','Bravo','Vargas','Reyes','Soto',
  'Núñez','Carrasco','Espinoza','Tapia','Morales','Pizarro','Cárdenas','Bustos','Toro','Sepúlveda'];

export const PERFILES: Record<string, Perfil> = {
  amateur: { label: 'Amateur', desc: 'Club chico, presupuesto ajustado', calidad: { regular:70, buena:25, muybuena:5, estrella:0 }, potencial: { bajo:60, medio:30, alto:10, excepcional:0 }, staff: [20, 45] },
  semipro: { label: 'Semi-profesional', desc: 'Club en ascenso', calidad: { regular:45, buena:40, muybuena:13, estrella:2 }, potencial: { bajo:35, medio:45, alto:18, excepcional:2 }, staff: [35, 60] },
  profesional: { label: 'Profesional', desc: 'Club consolidado de primera línea', calidad: { regular:20, buena:40, muybuena:30, estrella:10 }, potencial: { bajo:15, medio:40, alto:35, excepcional:10 }, staff: [55, 80] },
  elite: { label: 'Élite', desc: 'Candidato al título, plantel de gala', calidad: { regular:5, buena:20, muybuena:40, estrella:35 }, potencial: { bajo:5, medio:20, alto:40, excepcional:35 }, staff: [75, 95] },
};

/* =========================================================================
   HELPERS NUMÉRICOS
   ========================================================================= */

function rand(min: number, max: number){ return Math.random()*(max-min)+min; }
function randInt(min: number, max: number){ return Math.floor(rand(min, max+1)); }
function noise(range: number){ return rand(-range, range); }
function clamp(v: number, min = 1, max = 100){ return Math.max(min, Math.min(max, v)); }
function pick<T>(arr: T[]): T { return arr[randInt(0, arr.length-1)]; }

function shuffledIndices(n: number){
  const idx = [...Array(n).keys()];
  for(let i = idx.length-1; i > 0; i--){
    const j = randInt(0, i);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}

function weightedPick(weights: Record<string, number>): string {
  const entries = Object.entries(weights).filter(([, w]) => w > 0);
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = Math.random() * total;
  for(const [key, w] of entries){
    if(r < w) return key;
    r -= w;
  }
  return entries[entries.length - 1][0];
}

/* =========================================================================
   GENERACIÓN — ADN → Mentalidad → Tendencias → Atributos → Momento → Potencial
   ========================================================================= */

function generateAdnMentalidad(){
  const activeIdx = shuffledIndices(ADN_AXES.length).slice(0, 5);
  const activeAxes: AdnAxisState[] = activeIdx.map(i => {
    const axis = ADN_AXES[i];
    const isA = Math.random() < 0.5;
    return { label: isA ? axis.poloA : axis.poloB, effects: (isA ? axis.effA : axis.effB) as Record<string, number> };
  });
  const activePoleSet = new Set(activeAxes.map(a => a.label));
  const mentalidad: Record<string, number> = {};
  MENTALIDADES.forEach(m => {
    let v = 50;
    activeAxes.forEach(a => { v += (a.effects[m] || 0); });
    v += noise(5);
    mentalidad[m] = clamp(Math.round(v));
  });
  return { activeAxes, activePoleSet, mentalidad };
}

function computeTendenciasBase(mentalidad: Record<string, number>, activePoleSet: Set<string>): Tendencia[] {
  const factor = 0.30; // factor "segunda mano" neutro, sin estado de partido
  return TENDENCIAS.map(t => {
    let indirect = 0;
    Object.entries(t.ment).forEach(([m, w]) => { indirect += w * (mentalidad[m] - 50); });
    indirect *= factor;
    let direct = 0;
    Object.entries(t.adn).forEach(([pole, val]) => { if(activePoleSet.has(pole)) direct += val; });
    const value = clamp(Math.round(50 + indirect + direct + noise(5)));
    return { name: t.name, cat: t.cat, value };
  });
}

function generateAtributos(position: Position, calidadTier: CalidadTier, activePoleSet: Set<string>, tendenciasBase: Tendencia[]): Atributos {
  const isGK = !!position.isGK;
  let gkStyle: Atributos['gkStyle'] = null;
  if(isGK){
    const c = GK_CLASICO_POLES.filter(p => activePoleSet.has(p)).length;
    const l = GK_LIBERO_POLES.filter(p => activePoleSet.has(p)).length;
    gkStyle = c > l ? 'clasico' : (l > c ? 'libero' : 'equilibrado');
  }
  const categorias: Atributos['categorias'] = {};
  Object.keys(ATTR_CATEGORIES).forEach(cat => {
    if(cat === 'GK' && !isGK) return;
    const weightLabel = cat === 'GK' ? 'Alto' : (position.weights as Record<string, string>)[cat];
    if(!weightLabel || weightLabel === 'NA') return;

    let [lo, hi] = WEIGHT_RANGES[weightLabel];
    let shift = calidadTier.shift;
    if(isGK && gkStyle === 'clasico'){ if(cat === 'GK') shift += 5; if(cat === 'Pase' || cat === 'Ritmo') shift -= 6; }
    if(isGK && gkStyle === 'libero'){ if(cat === 'Pase' || cat === 'Ritmo') shift += 8; if(cat === 'GK') shift -= 3; }
    lo = clamp(lo + shift, 1, 99);
    hi = clamp(hi + shift, 1, 99);
    const categoryMean = rand(lo, hi);

    const sub: Record<string, number> = {};
    ATTR_CATEGORIES[cat].forEach(name => {
      let value = categoryMean + noise(6);
      Object.entries(TENDENCIA_ATTR_LINKS).forEach(([tName, cfg]) => {
        if(cfg.attrs.includes(name)){
          const t = tendenciasBase.find(x => x.name === tName);
          if(t) value += ((t.value - 50) / 50) * cfg.max;
        }
      });
      sub[name] = clamp(Math.round(value));
    });
    // `mean` queda en 0 acá a propósito: `categoryMean` es solo la media objetivo con la
    // que se sortean los sub-atributos, no su promedio real. recomputeMedia() la llena.
    categorias[cat] = { weight: weightLabel, mean: 0, sub };
  });

  const media = 0; // se calcula abajo con recomputeMedia, después de armar categorias
  const atributos: Atributos = { isGK, gkStyle, categorias, media };
  recomputeMedia(atributos);
  return atributos;
}

// Recalcula la media de cada categoría (promedio plano de sus sub-atributos) y la media
// global, que sí pondera cada categoría por su relevancia en la posición (Alto=×3,
// Medio=×1.5, Bajo=×0). Reusado tanto al generar como cuando un atributo sube/baja de
// nivel por XP durante la temporada — si no, los números de la ficha quedarían clavados
// en su valor de generación mientras los sub-atributos de abajo se mueven.
export function recomputeMedia(atributos: Atributos): void {
  const CATEGORY_WEIGHT_NUM: Record<string, number> = { Alto: 3, Medio: 1.5, Bajo: 0 };
  let weightedSum = 0, weightUnits = 0;
  Object.values(atributos.categorias).forEach(c => {
    const vals = Object.values(c.sub);
    c.mean = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
    const wNum = CATEGORY_WEIGHT_NUM[c.weight] ?? 1;
    vals.forEach(v => { weightedSum += v * wNum; weightUnits += wNum; });
  });
  atributos.media = weightUnits ? Math.round(weightedSum / weightUnits) : 0;
}

function determineMomento(edad: number, mentalidad: Record<string, number>): Momento {
  if(edad >= 19 && edad <= 24 && mentalidad.Ambicion > 65 && mentalidad.Profesionalismo > 65 && Math.random() < 0.35)
    return MOMENTOS.find(x => x.id === 'explosion')!;
  if(edad >= 27 && mentalidad.Profesionalismo < 40 && mentalidad.Confianza < 40 && Math.random() < 0.4)
    return MOMENTOS.find(x => x.id === 'declive_temprano')!;
  if(edad >= 32 && mentalidad.Profesionalismo > 70 && mentalidad.Concentracion > 60)
    return MOMENTOS.find(x => x.id === 'veterano')!;
  let id: string;
  if(edad <= 19) id = 'emergente';
  else if(edad <= 23) id = 'crecimiento';
  else if(edad <= 26) id = 'consolidacion';
  else if(edad <= 30) id = 'prime';
  else id = 'declive';
  return MOMENTOS.find(x => x.id === id)!;
}

export function generatePlayer(teamId: string, position: Position, perfil: Perfil): Player {
  const { activeAxes, activePoleSet, mentalidad } = generateAdnMentalidad();
  const tendenciasBase = computeTendenciasBase(mentalidad, activePoleSet);
  const calidadKey = weightedPick(perfil.calidad);
  const calidadTier = CALIDAD_OPTIONS.find(c => c.key === calidadKey)!;
  const potencialKey = weightedPick(perfil.potencial);
  const potencialTier = POTENCIAL_OPTIONS.find(c => c.key === potencialKey)!;
  const potencial = Math.round(rand(potencialTier.range[0], potencialTier.range[1]) * 100) / 100;
  const atributos = generateAtributos(position, calidadTier, activePoleSet, tendenciasBase);
  const edad = randInt(17, 34);
  const momento = determineMomento(edad, mentalidad);

  return {
    id: randomUUID(),
    teamId,
    nombre: `${pick(NOMBRES)} ${pick(APELLIDOS)}`,
    edad, position, calidadTier, potencialTier, potencial, momento,
    activeAxes, activePoles: [...activePoleSet], mentalidad, tendenciasBase, atributos,
    xp: {},
  };
}

// Arma la plantilla con una distribución de posiciones razonable
const DEF_POOL = ['DFC','DFC','LI','LD'];
const MID_POOL = ['MCD','MC','MC','MCO'];
const FWD_POOL = ['MI','DC','MD','DC'];

function buildPositionPlan(n: number): string[] {
  const gk = Math.max(2, Math.round(n * 0.11));
  const def = Math.round(n * 0.33);
  const mid = Math.round(n * 0.32);
  const fwd = Math.max(1, n - gk - def - mid);
  const plan: string[] = [];
  for(let i = 0; i < gk; i++) plan.push('POR');
  for(let i = 0; i < def; i++) plan.push(DEF_POOL[i % DEF_POOL.length]);
  for(let i = 0; i < mid; i++) plan.push(MID_POOL[i % MID_POOL.length]);
  for(let i = 0; i < fwd; i++) plan.push(FWD_POOL[i % FWD_POOL.length]);
  return plan;
}

export function generateSquad(teamId: string, cantidad: number, perfilKey: string): Player[] {
  const perfil = PERFILES[perfilKey];
  const plan = buildPositionPlan(cantidad);
  return plan.map(code => {
    const position = POSITIONS.find(p => p.code === code)!;
    return generatePlayer(teamId, position, perfil);
  });
}

/* =========================================================================
   NOMBRES DE EQUIPOS RIVALES — para la liga generada junto con la carrera
   ========================================================================= */

const CIUDADES = [
  'Andes', 'Río Claro', 'Puerto Nuevo', 'Cordillera', 'Valle Verde', 'San Bernardo',
  'Los Álamos', 'Bahía Azul', 'Monte Real', 'Costa Brava', 'Nueva Esperanza',
  'El Progreso', 'Santa Rosa', 'Villa Alegre', 'Cerro Alto', 'Las Palmas',
  'Pueblo Libre', 'San Martín', 'La Frontera', 'Alto Hospicio', 'Punta Norte',
  'Loma Dorada', 'San Cristóbal', 'Los Robles', 'Vista Hermosa',
];
const PREFIJOS_CLUB = ['Club Deportivo', 'Deportes', 'Unión', 'Atlético', 'Real', 'CD', 'Sporting', 'Independiente'];

// Genera `cantidad` nombres de equipo distintos entre sí (ciudad única por equipo).
export function generateTeamNames(cantidad: number): string[] {
  const ciudades = shuffledIndices(CIUDADES.length).slice(0, cantidad).map(i => CIUDADES[i]);
  return ciudades.map(ciudad => `${pick(PREFIJOS_CLUB)} ${ciudad}`);
}

// Perfil aleatorio para un equipo rival: sesgado alrededor del perfil del club del usuario,
// para que la liga tenga variedad pero no quede completamente desbalanceada.
const PERFIL_ORDEN = ['amateur', 'semipro', 'profesional', 'elite'];
export function randomRivalPerfilKey(perfilUsuarioKey: string): string {
  const idx = PERFIL_ORDEN.indexOf(perfilUsuarioKey);
  const pesos: Record<string, number> = {};
  PERFIL_ORDEN.forEach((key, i) => {
    const dist = Math.abs(i - idx);
    pesos[key] = dist === 0 ? 45 : dist === 1 ? 25 : 5;
  });
  return weightedPick(pesos);
}
