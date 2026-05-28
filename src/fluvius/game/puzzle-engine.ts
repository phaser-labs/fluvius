// Path & Scramble generator.
// Every board is guaranteed solvable because we first carve a valid path
// from source to goal, then place pieces that fit it, then scramble rotations.

export type PieceKind = "empty" | "straight" | "curve" | "tee" | "endpoint";
export type Dir = 0 | 1 | 2 | 3; // Norte, Este, Sur, Oeste

// Máscara de conectores: 4 bits [N,E,S,W]. Rotación a la derecha por r cuartos de vuelta.
export function rotateMask(mask: number, r: number): number {
  const rot = ((r % 4) + 4) % 4;
  let m = mask & 0b1111;
  for (let i = 0; i < rot; i++) {
    // rotar a la derecha (sentido horario): N->E, E->S, S->W, W->N
    const n = (m >> 3) & 1;
    const e = (m >> 2) & 1;
    const s = (m >> 1) & 1;
    const w = m & 1;
    m = (w << 3) | (n << 2) | (e << 1) | s;
  }
  return m;
}

const BASE_MASK: Record<PieceKind, number> = {
  empty: 0b0000,
  // recto: E+W (ajustado para alinear con el sprite horizontal de 0 grados)
  straight: 0b0101,
  // curva: S+W (ajustado para alinear con el sprite 'L' de 0 grados)
  curve: 0b0011,
  // triple: E+S+W (ajustado para alinear con el sprite 'T' de 0 grados)
  tee: 0b0111,
  // extremo: solo S (ajustado a las bocas de init/finish apuntando hacia abajo a 0 grados)
  endpoint: 0b0010,
};

export interface Piece {
  kind: PieceKind;
  rotation: number; // 0..3
  isPath: boolean; // pertenece a la ruta de solución trazada
  isSource?: boolean;
  isGoal?: boolean;
}

export interface Board {
  rows: number;
  cols: number;
  cells: Piece[][]; // [fila][columna]
  source: { row: number; col: number };
  goal: { row: number; col: number };
  seed: number;
}

// RNG determinista Mulberry32
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DR = [-1, 0, 1, 0];
const DC = [0, 1, 0, -1];
const OPP: Dir[] = [2, 3, 0, 1];

// Traza una ruta aleatoria sin auto-cruces usando DFS (Búsqueda en Profundidad).
function carvePath(
  rows: number,
  cols: number,
  rand: () => number,
): Array<{ row: number; col: number; dir?: Dir }> | null {
  const source = { row: 0, col: 0 };
  const goal = { row: rows - 1, col: cols - 1 };
  const visited: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));
  const path: Array<{ row: number; col: number; dir?: Dir }> = [];

  function dfs(r: number, c: number): boolean {
    visited[r][c] = true;
    path.push({ row: r, col: c });
    if (r === goal.row && c === goal.col) return true;

    const dirs: Dir[] = [0, 1, 2, 3];
    // mezclar aleatoriamente
    for (let i = dirs.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [dirs[i], dirs[j]] = [dirs[j], dirs[i]];
    }

    for (const d of dirs) {
      const nr = r + DR[d];
      const nc = c + DC[d];
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (visited[nr][nc]) continue;
      // sesgo hacia rutas más largas, pero se permiten atajos
      path[path.length - 1].dir = d;
      if (dfs(nr, nc)) return true;
    }

    path.pop();
    visited[r][c] = false;
    return false;
  }

  return dfs(source.row, source.col) ? path : null;
}

function pieceFromConnectors(mask: number): { kind: PieceKind; rotation: number } {
  // Encontrar un tipo base + rotación que produzca esta máscara.
  for (const kind of ["empty", "endpoint", "straight", "curve", "tee"] as PieceKind[]) {
    for (let r = 0; r < 4; r++) {
      if (rotateMask(BASE_MASK[kind], r) === mask) {
        return { kind, rotation: r };
      }
    }
  }
  return { kind: "empty", rotation: 0 };
}

export function generateBoard(rows: number, cols: number, seed: number): Board {
  const rand = mulberry32(seed);

  let path = carvePath(rows, cols, rand);
  // Reintentar un par de veces si DFS falla por mala suerte (siempre debería funcionar)
  let attempts = 0;
  while (!path && attempts++ < 10) {
    path = carvePath(rows, cols, mulberry32(seed + attempts));
  }
  if (!path) throw new Error("Failed to generate path");

  // Construir la máscara de conectores para cada celda de la ruta hacia los vecinos.
  const cells: Piece[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({
      kind: "empty" as PieceKind,
      rotation: 0,
      isPath: false,
    })),
  );

  const masks: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));

  for (let i = 0; i < path.length; i++) {
    const cur = path[i];
    if (i > 0) {
      const prev = path[i - 1];
      const d = prev.dir!;
      masks[prev.row][prev.col] |= 1 << (3 - d);
      masks[cur.row][cur.col] |= 1 << (3 - OPP[d]);
    }
  }

  for (let i = 0; i < path.length; i++) {
    const { row, col } = path[i];
    const m = masks[row][col];
    const { kind, rotation } = pieceFromConnectors(m);
    cells[row][col] = {
      kind,
      rotation,
      isPath: true,
      isSource: i === 0,
      isGoal: i === path.length - 1,
    };
  }

  // Llenar celdas que no son de la ruta con piezas distractoras aleatorias.
  const distractorKinds: PieceKind[] = ["straight", "curve", "curve", "tee", "empty"];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (cells[r][c].isPath) continue;
      const k = distractorKinds[Math.floor(rand() * distractorKinds.length)];
      cells[r][c] = {
        kind: k,
        rotation: Math.floor(rand() * 4),
        isPath: false,
      };
    }
  }

  // Mezclar las rotaciones de todas las piezas, permitiendo rotar también el origen y destino
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const p = cells[r][c];
      p.rotation = Math.floor(rand() * 4);
    }
  }

  return {
    rows,
    cols,
    cells,
    source: { row: path[0].row, col: path[0].col },
    goal: { row: path[path.length - 1].row, col: path[path.length - 1].col },
    seed,
  };
}

export function getMask(piece: Piece): number {
  return rotateMask(BASE_MASK[piece.kind], piece.rotation);
}

// BFS from source: a cell is "connected" if there's a chain of mutually
// matching connectors starting from source.
export function computeConnected(board: Board): boolean[][] {
  const { rows, cols, cells, source } = board;
  const connected: boolean[][] = Array.from({ length: rows }, () => Array(cols).fill(false));
  const queue: Array<[number, number]> = [[source.row, source.col]];
  connected[source.row][source.col] = true;

  while (queue.length) {
    const [r, c] = queue.shift()!;
    const m = getMask(cells[r][c]);
    for (let d = 0; d < 4; d++) {
      if (!(m & (1 << (3 - d)))) continue;
      const nr = r + DR[d];
      const nc = c + DC[d];
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (connected[nr][nc]) continue;
      const nm = getMask(cells[nr][nc]);
      if (!(nm & (1 << (3 - OPP[d as Dir])))) continue;
      connected[nr][nc] = true;
      queue.push([nr, nc]);
    }
  }
  return connected;
}

export function isSolved(board: Board): boolean {
  const c = computeConnected(board);
  return c[board.goal.row][board.goal.col];
}

export function rotatePiece(board: Board, row: number, col: number): Board {
  const newCells = board.cells.map((rowArr, r) =>
    rowArr.map((p, c) =>
      r === row && c === col ? { ...p, rotation: (p.rotation + 1) % 4 } : p,
    ),
  );
  return { ...board, cells: newCells };
}

export function describePiece(piece: Piece, theme: { pieceNoun: string }): string {
  const kindLabels: Record<PieceKind, string> = {
    empty: "vacío",
    straight: "recto",
    curve: "curva",
    tee: "triple",
    endpoint: "extremo",
  };
  const rotLabels = ["0 grados", "90 grados", "180 grados", "270 grados"];
  if (piece.isSource) return `Origen: ${theme.pieceNoun}`;
  if (piece.isGoal) return `Destino: ${theme.pieceNoun}`;
  return `${theme.pieceNoun} ${kindLabels[piece.kind]} rotado ${rotLabels[piece.rotation]}`;
}
