import Phaser from "phaser";

import {
  type Board,
  computeConnected,
  isSolved,
  type Piece,
  rotatePiece,
} from "./puzzle-engine";
import type { GameTheme } from "./themes";

import "../fluvius.css";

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
  private bgTile!: Phaser.GameObjects.TileSprite;
  private cellSprites: Phaser.GameObjects.Sprite[][] = [];
  private selected = { row: 0, col: 0 };
  private cellSize = 64;
  private offsetX = 0;
  private offsetY = 0;
  private hasSolved = false;
  private winEffects: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super({ key: "PuzzleScene" });
  }

  preload() {
    this.load.image("bg-1", "assets/game-fluvius/bg-1.webp");
    this.load.image("tub-init", "assets/game-fluvius/tub-init.png");
    
    this.load.spritesheet("tub-rect", "assets/game-fluvius/tub-rect.png", { frameWidth: 128, frameHeight: 128 });
    this.load.spritesheet("tub-l", "assets/game-fluvius/tub-l.png", { frameWidth: 128, frameHeight: 128 });
    this.load.spritesheet("tub-t", "assets/game-fluvius/tub-t.png", { frameWidth: 128, frameHeight: 128 });
    this.load.spritesheet("tub-finish", "assets/game-fluvius/tub-finish.png", { frameWidth: 128, frameHeight: 128 });
  }

  init(data: { board: Board; theme: GameTheme; callbacks: PuzzleSceneCallbacks }) {
    this.board = data.board;
    this.theme = data.theme;
    this.cb = data.callbacks;
    this.selected = { row: data.board.source.row, col: data.board.source.col };
    this.hasSolved = false;
  }

  create() {
    this.anims.create({
      key: "finish-fill",
      frames: this.anims.generateFrameNumbers("tub-finish", { start: 0, end: 4 }),
      frameRate: 15,
      repeat: 0, 
    });

    this.cameras.main.setBackgroundColor(this.theme.palette.bg);
    this.graphics = this.add.graphics();
    this.graphics.setDepth(10); 
    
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
    this.winEffects.forEach(effect => effect.destroy());
    this.winEffects = [];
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

    // Recrear sprites del tablero si es necesario
    this.cellSprites.forEach(row => row.forEach(spr => spr.destroy()));
    this.cellSprites = [];

    if (!this.bgTile) {
      this.bgTile = this.add.tileSprite(0, 0, w, h, "bg-1");
      this.bgTile.setOrigin(0, 0);
      this.bgTile.setDepth(0);
    } else {
      this.bgTile.setSize(w, h);
      this.bgTile.setPosition(0, 0);
    }

    for (let r = 0; r < this.board.rows; r++) {
      const rowSpr: Phaser.GameObjects.Sprite[] = [];
      for (let c = 0; c < this.board.cols; c++) {
        const spr = this.add.sprite(0, 0, "tub-rect");
        spr.setOrigin(0.5, 0.5);
        spr.setDepth(1);
        rowSpr.push(spr);
      }
      this.cellSprites.push(rowSpr);
    }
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
      this.showWinEffect();
      this.cb.onSolved();
    }
  }

  private showWinEffect() {
    const w = this.scale.width;
    const h = this.scale.height;

    const toHexStr = (n: number) => '#' + n.toString(16).padStart(6, '0');
    const accentHex = toHexStr(this.theme.palette.accent);
    const bgHex = toHexStr(this.theme.palette.bg);
    const pipeHex = toHexStr(this.theme.palette.pipeActive);

    const htmlString = `
      <div class="theme-${this.theme.id}-font" style="
        background-color: ${bgHex}; 
        border: 4px solid #000; 
        padding: 20px 30px; 
        box-shadow: inset 4px 4px 0px rgba(255,255,255,0.4), 8px 8px 0px rgba(0,0,0,0.8); 
        display: flex; 
        flex-direction: column; 
        align-items: center; 
        gap: 12px;
        text-align: center;
        width: max-content;
      ">
        <div style="font-size: 28px; color: ${accentHex}; text-shadow: 2px 2px 0px #000; text-transform: uppercase; letter-spacing: 2px;">
          ◆ ¡COMPLETADO! ◆
        </div>
        <div style="font-size: 14px; color: ${pipeHex}; text-transform: uppercase; letter-spacing: 1px; font-family: monospace; font-weight: bold;">
          Circuito Estabilizado
        </div>
      </div>
    `;

    const text = this.add.dom(w / 2, h / 2).createFromHTML(htmlString).setOrigin(0.5).setDepth(20).setAlpha(0).setScale(0.5);

    this.winEffects.push(text);

    this.tweens.add({
      targets: text,
      alpha: 1,
      scale: 1,
      y: h / 2,
      duration: 800,
      ease: "Back.out"
    });

    const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff];
    
    colors.forEach(color => {
      const emitter = this.add.particles(0, 0, "tub-rect", {
        x: w / 2,
        y: h / 2,
        speed: { min: 200, max: 600 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.1, end: 0 },
        blendMode: 'ADD',
        tint: color,
        lifespan: 2000,
        gravityY: 800
      });
      emitter.setDepth(15);
      emitter.explode(40);
      this.winEffects.push(emitter);
    });
  }

  private redraw() {
    this.graphics.clear();
    const connected = computeConnected(this.board);
    const cs = this.cellSize;
    const isWin = isSolved(this.board);

    for (let r = 0; r < this.board.rows; r++) {
      for (let c = 0; c < this.board.cols; c++) {
        const x = this.offsetX + c * cs;
        const y = this.offsetY + r * cs;
        const cx = x + cs / 2;
        const cy = y + cs / 2;

        const piece = this.board.cells[r][c];
        const isConn = connected[r][c];
        const spr = this.cellSprites[r][c];

        spr.setPosition(cx, cy);
        spr.setDisplaySize(cs, cs);

        // Resaltado de selección encima de todo
        if (this.selected.row === r && this.selected.col === c) {
          this.graphics.lineStyle(4, this.theme.palette.accent, 1);
          this.graphics.strokeRoundedRect(x + 2, y + 2, cs - 4, cs - 4, 6);
        }

        // Actualizar textura y estado del sprite
        if (piece.isSource) {
          spr.setVisible(true);
          spr.setTexture("tub-init");
          spr.setAngle(piece.rotation * 90);
        } else if (piece.isGoal) {
          spr.setVisible(true);
          spr.setTexture("tub-finish");
          spr.setAngle(piece.rotation * 90);
          if (isConn && isWin && spr.anims.currentAnim?.key !== "finish-fill") {
            spr.play("finish-fill");
          } else if (!isConn) {
            spr.stop();
            spr.setFrame(0);
          }
        } else if (piece.kind === "empty") {
          spr.setVisible(false);
        } else {
          spr.setVisible(true);
          let key = "tub-rect";
          switch (piece.kind) {
            case "curve": key = "tub-l"; break;
            case "tee": key = "tub-t"; break;
            case "endpoint": key = "tub-rect"; break;
          }
          spr.setTexture(key);
          spr.setFrame(isConn ? 1 : 0);
          spr.setAngle(piece.rotation * 90);
        }
      }
    }
  }
}
