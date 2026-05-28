import { forwardRef,useEffect, useImperativeHandle, useRef } from "react";

import type { Board, Piece } from "../../puzzle-engine";
import type { PuzzleScene as PuzzleSceneType } from "../../PuzzleScene";
import type { GameTheme } from "../../themes";

export interface PhaserGameHandle {
  setBoard: (board: Board) => void;
  setTheme: (theme: GameTheme) => void;
  move: (dr: number, dc: number) => void;
  rotate: () => void;
}

interface Props {
  board: Board;
  theme: GameTheme;
  onSelect: (row: number, col: number, piece: Piece) => void;
  onRotate: (row: number, col: number, piece: Piece) => void;
  onSolved: () => void;
}

export const PhaserGame = forwardRef<PhaserGameHandle, Props>(function PhaserGame(
  { board, theme, onSelect, onRotate, onSolved },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gameRef = useRef<any>(null);
  const sceneRef = useRef<PuzzleSceneType | null>(null);
  const cbRef = useRef({ onSelect, onRotate, onSolved });
  cbRef.current = { onSelect, onRotate, onSolved };

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;
    let cancelled = false;

    (async () => {
      const Phaser = (await import("phaser")).default;
      const { PuzzleScene } = await import("../../PuzzleScene");
      if (cancelled || !containerRef.current) return;

      const scene = new PuzzleScene();
      sceneRef.current = scene;

      const game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: containerRef.current,
        backgroundColor: theme.palette.bg,
        dom: {
          createContainer: true
        },
        scale: {
          mode: Phaser.Scale.RESIZE,
          width: "80%",
          height: "75%",
        },
        scene,
        input: { keyboard: false },
      });

      game.scene.start("PuzzleScene", {
        board,
        theme,
        callbacks: {
          onSelect: (r: number, c: number, p: Piece) => cbRef.current.onSelect(r, c, p),
          onRotate: (r: number, c: number, p: Piece) => cbRef.current.onRotate(r, c, p),
          onSolved: () => cbRef.current.onSolved(),
        },
      });

      gameRef.current = game;
    })();

    return () => {
      cancelled = true;
      gameRef.current?.destroy(true);
      gameRef.current = null;
      sceneRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    setBoard: (b) => sceneRef.current?.setBoard(b),
    setTheme: (t) => sceneRef.current?.setTheme(t),
    move: (dr, dc) => sceneRef.current?.moveSelection(dr, dc),
    rotate: () => sceneRef.current?.rotateSelected(),
  }));

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      role="application"
      aria-label="Tablero de puzzle"
    />
  );
});
