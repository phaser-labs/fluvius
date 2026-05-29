import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronDown, ChevronUp, RotateCw } from "lucide-react";

import { MissionModal } from "./game/components/game/MissionModal";
import { PhaserGame, type PhaserGameHandle } from "./game/components/game/PhaserGame";
import { describePiece, generateBoard, type Piece } from "./game/puzzle-engine";
import { type ThemeId,THEMES } from "./game/themes";

import './fluvius.css';
import styles from './FluviusGame.module.css';

type Difficulty = "facil" | "dificil";

const DIFFICULTY_SIZE: Record<Difficulty, { rows: number; cols: number }> = {
  facil: { rows: 5, cols: 5 },
  dificil: { rows: 8, cols: 8 },
};

const toHex = (n: number) => '#' + n.toString(16).padStart(6, '0');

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
        className="fixed bottom-4 right-4 z-50 bg-black/50 hover:bg-black text-white p-2 rounded-full opacity-0 focus:opacity-100 transition-opacity"
        aria-label="Saltar al tablero"
      >
        <ArrowDown className="h-5 w-5" />
      </a>

      <main className={styles.mainLayout}>
        <div 
          className={`${styles.contentContainer} arcade-scrollbar border-4 border-black !rounded-none relative`}
          style={{
            backgroundColor: toHex(theme.palette.bg),
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.2) 1px, transparent 1px)`,
            backgroundSize: '100% 4px',
            boxShadow: `inset 0 0 0 2px rgba(255,255,255,0.1), 0 10px 15px -3px rgba(0,0,0,0.5)`,
          }}
        >
          <div className="absolute top-2 left-2 w-3 h-3 rounded-full border-2 border-black bg-gray-400 shadow-sm z-[60] pointer-events-none sticky-screws"></div>
          <div className="absolute top-2 right-2 w-3 h-3 rounded-full border-2 border-black bg-gray-400 shadow-sm z-[60] pointer-events-none sticky-screws"></div>
          <div className="absolute bottom-2 left-2 w-3 h-3 rounded-full border-2 border-black bg-gray-400 shadow-sm z-[60] pointer-events-none sticky-screws"></div>
          <div className="absolute bottom-2 right-2 w-3 h-3 rounded-full border-2 border-black bg-gray-400 shadow-sm z-[60] pointer-events-none sticky-screws"></div>

          <aside className={styles.aside} style={{ zIndex: 1 }}>
            <div 
              className={styles.asideCard}
              style={{
                backgroundColor: 'transparent',
                borderColor: 'transparent',
                boxShadow: 'none',
                paddingTop: '2rem'
              }}
            >
              <div className="border-2 border-black py-1 px-4 text-center mb-2 mx-auto max-w-[200px]" style={{ backgroundColor: toHex(theme.palette.bg), boxShadow: `inset 0 0 0 2px ${toHex(theme.palette.accent)}` }}>
                <h2 className="text-sm font-bold tracking-widest uppercase" style={{ color: toHex(theme.palette.accent) }}>
                  ◆ INSTRUCCIONES ◆
                </h2>
              </div>

              <div className="relative border-2 border-black p-4 mt-2" style={{ backgroundColor: toHex(theme.palette.grid), boxShadow: "inset 2px 2px 10px rgba(0,0,0,0.5)" }}>
                 <p className="font-mono text-sm leading-relaxed" style={{ color: toHex(theme.palette.pipeActive) }}>{theme.mission}</p>
              </div>

              <div className="flex flex-col gap-2 w-full mt-6">
                <button 
                  onClick={startNewGame} 
                  className="border-2 border-black px-4 py-2 text-black font-bold uppercase hover:brightness-110 active:translate-y-px transition-all"
                  style={{ 
                    backgroundColor: toHex(theme.palette.accent),
                    boxShadow: "inset 1px 1px 0px rgba(255,255,255,0.5), 2px 2px 0px rgba(0,0,0,0.8)"
                  }}
                >
                  NUEVA PARTIDA
                </button>
              </div>

              <div className="mt-8 flex flex-col items-center gap-2 border-t-2 border-black bg-black/20 pt-4 pb-4 -mx-4 px-4 relative" style={{ boxShadow: "inset 0 4px 6px -4px rgba(0,0,0,0.5)"}}>
                <button 
                  className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest hover:brightness-125 transition-all"
                  onClick={() => setShowControls(!showControls)}
                  style={{ color: toHex(theme.palette.accent) }}
                >
                  » CONTROLES
                  {showControls ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
                {showControls && (
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    <div />
                    <button className="border-2 border-black p-2 flex justify-center items-center active:translate-y-px" style={{ backgroundColor: toHex(theme.palette.grid), boxShadow: "inset 1px 1px 0px rgba(255,255,255,0.2)" }} onClick={() => gameRef.current?.move(-1, 0)} aria-label="Arriba">
                      <ArrowUp className="h-5 w-5 text-white" />
                    </button>
                    <div />
                    <button className="border-2 border-black p-2 flex justify-center items-center active:translate-y-px" style={{ backgroundColor: toHex(theme.palette.grid), boxShadow: "inset 1px 1px 0px rgba(255,255,255,0.2)" }} onClick={() => gameRef.current?.move(0, -1)} aria-label="Izquierda">
                      <ArrowLeft className="h-5 w-5 text-white" />
                    </button>
                    <button className="border-2 border-black p-2 flex justify-center items-center active:translate-y-px" style={{ backgroundColor: toHex(theme.palette.pipeActive), boxShadow: "inset 1px 1px 0px rgba(255,255,255,0.5)" }} onClick={() => gameRef.current?.rotate()} aria-label="Rotar">
                      <RotateCw className="h-5 w-5 text-black" />
                    </button>
                    <button className="border-2 border-black p-2 flex justify-center items-center active:translate-y-px" style={{ backgroundColor: toHex(theme.palette.grid), boxShadow: "inset 1px 1px 0px rgba(255,255,255,0.2)" }} onClick={() => gameRef.current?.move(0, 1)} aria-label="Derecha">
                      <ArrowRight className="h-5 w-5 text-white" />
                    </button>
                    <div />
                    <button className="border-2 border-black p-2 flex justify-center items-center active:translate-y-px" style={{ backgroundColor: toHex(theme.palette.grid), boxShadow: "inset 1px 1px 0px rgba(255,255,255,0.2)" }} onClick={() => gameRef.current?.move(1, 0)} aria-label="Abajo">
                      <ArrowDown className="h-5 w-5 text-white" />
                    </button>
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

