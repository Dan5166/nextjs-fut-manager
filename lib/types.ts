export interface AdnAxisState {
  label: string;
  effects: Record<string, number>;
}

export interface PositionWeights {
  Ritmo?: string;
  Tiro?: string;
  Pase?: string;
  Regate?: string;
  Defensa?: string;
  Fisico?: string;
  GK?: string;
}

export interface Position {
  code: string;
  name: string;
  linea: 'Portero' | 'Defensa' | 'Medio' | 'Ataque';
  isGK?: boolean;
  weights: PositionWeights;
}

export interface CalidadTier {
  key: string;
  label: string;
  shift: number;
}

export interface PotencialTier {
  key: string;
  label: string;
  range: [number, number];
}

export interface Momento {
  id: string;
  label: string;
  factor: number;
  isDecline: boolean;
}

export interface Tendencia {
  name: string;
  cat: string;
  value: number;
}

export interface AttrCategoryData {
  weight: string;
  mean: number;
  sub: Record<string, number>;
}

export interface Atributos {
  isGK: boolean;
  gkStyle: 'clasico' | 'libero' | 'equilibrado' | null;
  categorias: Record<string, AttrCategoryData>;
  media: number;
}

export interface Perfil {
  label: string;
  desc: string;
  calidad: Record<string, number>;
  potencial: Record<string, number>;
  staff: [number, number];
}

export interface Player {
  id: string;
  teamId: string;
  nombre: string;
  edad: number;
  position: Position;
  calidadTier: CalidadTier;
  potencialTier: PotencialTier;
  potencial: number;
  momento: Momento;
  activeAxes: AdnAxisState[];
  activePoles: string[]; // Set serializado como array para poder guardarlo en SQLite
  mentalidad: Record<string, number>;
  tendenciasBase: Tendencia[];
  atributos: Atributos;
  xp: Record<string, number>; // XP acumulado por sub-atributo desde el inicio de temporada
}

export interface Club {
  id: string;
  nombre: string;
  perfilKey: string;
  cantidad: number;
  createdAt: string;
  ultimaJornadaEntrenada: number; // última jornada para la que ya se usó el entrenamiento semanal
}

export interface Team {
  id: string;
  carreraId: string;
  nombre: string;
  esUsuario: boolean;
  perfilKey: string;
  media: number;
}

export interface Fixture {
  id: string;
  carreraId: string;
  jornada: number;
  fecha: string;
  homeTeamId: string;
  awayTeamId: string;
  jugado: boolean;
  golesLocal: number | null;
  golesVisita: number | null;
}
