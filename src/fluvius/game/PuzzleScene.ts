import Phaser from "phaser";

import {
  type Board,
  computeConnected,
  getMask,
  isSolved,
  type Piece,
  rotatePiece,
} from "./puzzle-engine";
import type { GameTheme } from "./themes";

export interface PuzzleSceneCallbacks {
  onSelect: (row: number, col: number, piece: Piece) => void;
  onRotate: (row: number, col: number, piece: Piece) => void;
  onSolved: () => void;
}

export class PuzzleScene extends Phaser.Scene {
  private board!: Board;
  private theme!: GameTheme;
  private cb!: PuzzleSceneCallbacks;
  private graphics!: Phaser.GameObjects.Graphics;
  private selected = { row: 0, col: 0 };
  private cellSize = 64;
  private offsetX = 0;
  private offsetY = 0;
  private hasSolved = false;

  constructor() {
    super({ key: "PuzzleScene" });
  }

  init(data: { board: Board; theme: GameTheme; callbacks: PuzzleSceneCallbacks }) {
    this.board = data.board;
    this.theme = data.theme;
    this.cb = data.callbacks;
    this.selected = { row: data.board.source.row, col: data.board.source.col };
    this.hasSolved = false;
  }

  create() {
    this.cameras.main.setBackgroundColor(this.theme.palette.bg);
    this.graphics = this.add.graphics();
    this.computeLayout();
    this.input.on("pointerdown", (p: Phaser.Input.Pointer) => this.handlePointer(p));
    this.scale.on("resize", () => {
      this.computeLayout();
      this.redraw();
    });
    this.redraw();
    this.emitSelection();
  }

  setBoard(board: Board) {
    this.board = board;
    this.hasSolved = false;
    this.selected = { row: board.source.row, col: board.source.col };
    this.computeLayout();
    this.redraw();
    this.emitSelection();
  }

  setTheme(theme: GameTheme) {
    this.theme = theme;
    this.cameras.main.setBackgroundColor(theme.palette.bg);
    this.redraw();
  }

  moveSelection(dr: number, dc: number) {
    const nr = Phaser.Math.Clamp(this.selected.row + dr, 0, this.board.rows - 1);
    const nc = Phaser.Math.Clamp(this.selected.col + dc, 0, this.board.cols - 1);
    this.selected = { row: nr, col: nc };
    this.redraw();
    this.emitSelection();
  }

  rotateSelected() {
    const { row, col } = this.selected;
    this.board = rotatePiece(this.board, row, col);
    this.redraw();
    this.cb.onRotate(row, col, this.board.cells[row][col]);
    this.checkSolved();
  }

  private emitSelection() {
    const { row, col } = this.selected;
    this.cb.onSelect(row, col, this.board.cells[row][col]);
  }

  private computeLayout() {
    const w = this.scale.width;
    const h = this.scale.height;
    const pad = 24;
    const maxW = (w - pad * 2) / this.board.cols;
    const maxH = (h - pad * 2) / this.board.rows;
    this.cellSize = Math.floor(Math.min(maxW, maxH));
    const boardW = this.cellSize * this.board.cols;
    const boardH = this.cellSize * this.board.rows;
    this.offsetX = Math.floor((w - boardW) / 2);
    this.offsetY = Math.floor((h - boardH) / 2);
  }

  private handlePointer(p: Phaser.Input.Pointer) {
    const col = Math.floor((p.x - this.offsetX) / this.cellSize);
    const row = Math.floor((p.y - this.offsetY) / this.cellSize);
    if (row < 0 || row >= this.board.rows || col < 0 || col >= this.board.cols) return;
    if (this.selected.row === row && this.selected.col === col) {
      this.rotateSelected();
    } else {
      this.selected = { row, col };
      this.redraw();
      this.emitSelection();
    }
  }

  private checkSolved() {
    if (!this.hasSolved && isSolved(this.board)) {
      this.hasSolved = true;
      this.cb.onSolved();
    }
  }

  private redraw() {
    this.graphics.clear();
    const connected = computeConnected(this.board);
    const cs = this.cellSize;

    for (let r = 0; r < this.board.rows; r++) {
      for (let c = 0; c < this.board.cols; c++) {
        const x = this.offsetX + c * cs;
        const y = this.offsetY + r * cs;
        // fondo de la celda
        this.graphics.fillStyle(this.theme.palette.grid, 1);
        this.graphics.fillRoundedRect(x + 2, y + 2, cs - 4, cs - 4, 6);

        // resaltado de selección
        if (this.selected.row === r && this.selected.col === c) {
          this.graphics.lineStyle(3, this.theme.palette.accent, 1);
          this.graphics.strokeRoundedRect(x + 2, y + 2, cs - 4, cs - 4, 6);
        }

        this.drawPiece(x, y, cs, this.board.cells[r][c], connected[r][c]);
      }
    }
  }

  private drawPiece(x: number, y: number, cs: number, piece: Piece, isConnected: boolean) {
    const cx = x + cs / 2;
    const cy = y + cs / 2;
    const mask = getMask(piece);
    const color = isConnected ? this.theme.palette.pipeActive : this.theme.palette.pipe;
    const thickness = Math.max(6, Math.floor(cs * 0.18));

    this.graphics.lineStyle(thickness, color, 1);
    this.graphics.fillStyle(color, 1);

    // Conectores: N(8), E(4), S(2), W(1)
    if (mask & 0b1000) this.graphics.lineBetween(cx, cy, cx, y + 4);
    if (mask & 0b0100) this.graphics.lineBetween(cx, cy, x + cs - 4, cy);
    if (mask & 0b0010) this.graphics.lineBetween(cx, cy, cx, y + cs - 4);
    if (mask & 0b0001) this.graphics.lineBetween(cx, cy, x + 4, cy);

    // Centro / Nodo
    if (mask !== 0) {
      this.graphics.fillCircle(cx, cy, thickness * 0.7);
    }

    // Marcadores de origen / destino
    if (piece.isSource) {
      this.graphics.fillStyle(this.theme.palette.source, 1);
      this.graphics.fillCircle(cx, cy, cs * 0.22);
    }
    if (piece.isGoal) {
      this.graphics.fillStyle(this.theme.palette.goal, 1);
      this.graphics.fillCircle(cx, cy, cs * 0.22);
    }
  }
}
