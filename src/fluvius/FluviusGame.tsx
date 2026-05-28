import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronDown, ChevronUp, RotateCw } from "lucide-react";

import { MissionModal } from "./game/components/game/MissionModal";
import { PhaserGame, type PhaserGameHandle } from "./game/components/game/PhaserGame";
import { Button } from "./game/components/ui/button";
import { describePiece, generateBoard, type Piece } from "./game/puzzle-engine";
import { type ThemeId,THEMES } from "./game/themes";

import './fluvius.css';
import styles from './FluviusGame.module.css';

type Difficulty = "facil" | "dificil";

const DIFFICULTY_SIZE: Record<Difficulty, { rows: number; cols: number }> = {
  facil: { rows: 5, cols: 5 },
  dificil: { rows: 8, cols: 8 },
};

export default function FluviusGame() {
  const [mounted, setMounted] = useState(false);
  const [themeId, setThemeId] = useState<ThemeId>("aqueduct");
  const [difficulty, setDifficulty] = useState<Difficulty>("facil");
  const [seed, setSeed] = useState(1);
  const [missionOpen, setMissionOpen] = useState(true);
  const [announcement, setAnnouncement] = useState("");
  const [showControls, setShowControls] = useState(false);

  useEffect(() => {
    setMounted(true);
    setSeed(Math.floor(Math.random() * 1e9));
  }, []);

  const theme = THEMES[themeId];
  const board = useMemo(
    () => generateBoard(DIFFICULTY_SIZE[difficulty].rows, DIFFICULTY_SIZE[difficulty].cols, seed),
    [difficulty, seed],
  );

  const gameRef = useRef<PhaserGameHandle>(null);

  // Enviar actualizaciones de tablero/tema a la escena activa de Phaser
  useEffect(() => {
    gameRef.current?.setBoard(board);
  }, [board, missionOpen]);

  useEffect(() => {
    gameRef.current?.setTheme(theme);
  }, [theme]);

  const handleSelect = useCallback(
    (row: number, col: number, piece: Piece) => {
      setAnnouncement(`Fila ${row + 1}, columna ${col + 1}. ${describePiece(piece, theme)}.`);
    },
    [theme],
  );

  const handleRotate = useCallback(
    (row: number, col: number, piece: Piece) => {
      setAnnouncement(
        `Rotada. Fila ${row + 1}, columna ${col + 1}. ${describePiece(piece, theme)}.`,
      );
    },
    [theme],
  );

  const handleSolved = useCallback(() => {
    setAnnouncement("¡Completado! Has conectado el origen con el destino.");
  }, []);

  // Controles de teclado (cuando el modal está cerrado)
  useEffect(() => {
    if (missionOpen) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "BUTTON"].includes(target.tagName)) return;
      switch (e.key) {
        case "ArrowUp":
          e.preventDefault();
          gameRef.current?.move(-1, 0);
          break;
        case "ArrowDown":
          e.preventDefault();
          gameRef.current?.move(1, 0);
          break;
        case "ArrowLeft":
          e.preventDefault();
          gameRef.current?.move(0, -1);
          break;
        case "ArrowRight":
          e.preventDefault();
          gameRef.current?.move(0, 1);
          break;
        case " ":
        case "Enter":
          e.preventDefault();
          gameRef.current?.rotate();
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [missionOpen]);

  const startNewGame = () => {
    setSeed(Math.floor(Math.random() * 1e9));
    setMissionOpen(true);
  };

  return (
    <div className={styles.gameContainer_Puzzle}>
      <a
        href="#main-board"
        className={`${styles.srOnly} ${styles.skipLink}`}
      >
        Saltar al tablero
      </a>

      <main className={styles.mainLayout}>
        <header className={styles.header}>
          <div className={styles.headerContainer}>
            <h1 className={styles.title}>Fluvius</h1>
            <p className={styles.subtitle}>
       
            </p>
          </div>
        </header>

        <div className={styles.contentContainer}>
          <aside className={styles.aside}>
            <div className={styles.asideCard}>
              <div>
                <h2 className={styles.sectionTitle}>
                  Instrucciones
                </h2>

                <p className={styles.missionText}>{theme.mission}</p>
              </div>

              <div className="flex flex-col gap-2 w-full mt-4">
                
                <Button variant="default" className={styles.fullWidthButton} onClick={startNewGame}>
                  Nueva partida
                </Button>
              </div>

              <div className="mt-8 flex flex-col items-center gap-2">
                <Button 
                  variant="ghost" 
                  className="flex items-center gap-2 text-sm font-semibold mb-2"
                  onClick={() => setShowControls(!showControls)}
                >
                  Controles
                  {showControls ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
                {showControls && (
                  <div className="grid grid-cols-3 gap-2">
                    <div />
                    <Button variant="secondary" size="icon" onClick={() => gameRef.current?.move(-1, 0)} aria-label="Arriba">
                      <ArrowUp className="h-5 w-5" />
                    </Button>
                    <div />
                    <Button variant="secondary" size="icon" onClick={() => gameRef.current?.move(0, -1)} aria-label="Izquierda">
                      <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <Button variant="default" size="icon" onClick={() => gameRef.current?.rotate()} aria-label="Rotar">
                      <RotateCw className="h-5 w-5" />
                    </Button>
                    <Button variant="secondary" size="icon" onClick={() => gameRef.current?.move(0, 1)} aria-label="Derecha">
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                    <div />
                    <Button variant="secondary" size="icon" onClick={() => gameRef.current?.move(1, 0)} aria-label="Abajo">
                      <ArrowDown className="h-5 w-5" />
                    </Button>
                    <div />
                  </div>
                )}
              </div>
            </div>
          </aside>

          <section
            id="main-board"
            aria-label="Tablero"
            className={styles.boardSection}
            style={{ minHeight: "40vh" }}
          >
            {mounted && (
              <PhaserGame
                ref={gameRef}
                board={board}
                theme={theme}
                onSelect={handleSelect}
                onRotate={handleRotate}
                onSolved={handleSolved}
              />
            )}
          </section>
        </div>

        {/* Live region for screen reader announcements */}
        <div role="status" aria-live="polite" aria-atomic="true" className={styles.srOnly}>
          {announcement}
        </div>


        <MissionModal
          open={missionOpen}
          theme={theme}
          themeId={themeId}
          onThemeChange={setThemeId}
          difficulty={difficulty}
          onDifficultyChange={(d) => {
            setDifficulty(d);
            setSeed(Math.floor(Math.random() * 1e9));
          }}
          onConfirm={() => {
            setMissionOpen(false);
          }}
        />
      </main>
    </div>
  );
}

