export type ThemeId = "aqueduct" | "shoelace" | "cyber" | "roots";

export interface GameTheme {
  id: ThemeId;
  name: string;
  mission: string;
  sourceLabel: string;
  goalLabel: string;
  pieceNoun: string; // para el lector de pantalla: "tubería", "lazo", "cable", "raíz"
  palette: {
    bg: number;
    grid: number;
    pipe: number;
    pipeActive: number;
    source: number;
    goal: number;
    accent: number;
  };
}

export const THEMES: Record<ThemeId, GameTheme> = {
  aqueduct: {
    id: "aqueduct",
    name: "Acueducto romano",
    mission:
      "Conecta la fuente con el potenciador, girando los tramos de acueducto para llevar el agua a su destino.",
    sourceLabel: "Fuente",
    goalLabel: "Depósito",
    pieceNoun: "tramo de acueducto",
    palette: {
      bg: 0x1a2332,
      grid: 0x2a3f5f,
      pipe: 0x8b7355,
      pipeActive: 0x4fc3f7,
      source: 0x2196f3,
      goal: 0x00bcd4,
      accent: 0xffc107,
    },
  },
  shoelace: {
    id: "shoelace",
    name: "Zapatero",
    mission:
      "Enhebra el cordón desde el ojal de salida hasta el de llegada girando cada tramo del lazo.",
    sourceLabel: "Ojal inicial",
    goalLabel: "Ojal final",
    pieceNoun: "tramo de cordón",
    palette: {
      bg: 0x3e2723,
      grid: 0x5d4037,
      pipe: 0xd7ccc8,
      pipeActive: 0xff7043,
      source: 0xff5722,
      goal: 0xffab91,
      accent: 0xffe082,
    },
  },
  cyber: {
    id: "cyber",
    name: "Ciberespacial",
    mission:
      "Encamina la señal desde el nodo emisor hasta el receptor reorientando los cables de datos.",
    sourceLabel: "Nodo emisor",
    goalLabel: "Receptor",
    pieceNoun: "cable de datos",
    palette: {
      bg: 0x0a0e27,
      grid: 0x1a1f3a,
      pipe: 0x37474f,
      pipeActive: 0x00e5ff,
      source: 0xe91e63,
      goal: 0x76ff03,
      accent: 0x00e5ff,
    },
  },
  roots: {
    id: "roots",
    name: "Raíces del bosque",
    mission:
      "Guía la savia desde la semilla hasta el árbol madre girando las raíces hasta unirlas.",
    sourceLabel: "Semilla",
    goalLabel: "Árbol madre",
    pieceNoun: "raíz",
    palette: {
      bg: 0x1b2e1f,
      grid: 0x2d4a32,
      pipe: 0x6d4c41,
      pipeActive: 0x9ccc65,
      source: 0xffb74d,
      goal: 0x8bc34a,
      accent: 0xffeb3b,
    },
  },
};

export const THEME_LIST = Object.values(THEMES);
