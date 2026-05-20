import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RotateCw, Shuffle, Trophy } from "lucide-react";

import { MissionModal } from "./components/game/MissionModal";
import { PhaserGame, type PhaserGameHandle } from "./components/game/PhaserGame";
import { ThemeSelector } from "./components/game/ThemeSelector";
import { Button } from "./components/ui/button";
import { describePiece, generateBoard, type Piece } from "./game/puzzle-engine";
import { type ThemeId,THEMES } from "./game/themes";

import './fluvius.css';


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
  const [solved, setSolved] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState<number | null>(null);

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
    setSolved(false);
    setElapsed(null);
    if (!missionOpen) setStartedAt(Date.now());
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
    setSolved(true);
    if (startedAt) setElapsed(Math.round((Date.now() - startedAt) / 1000));
    setAnnouncement("¡Completado! Has conectado el origen con el destino.");
  }, [startedAt]);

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
    <>
      <a
        href="#main-board"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Saltar al tablero
      </a>

      <main className="flex min-h-dvh flex-col bg-background text-foreground">
        <header className="border-b">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
            <h1 className="text-xl font-bold tracking-tight">Flujo</h1>
            <p className="hidden text-sm text-muted-foreground sm:block">
              Puzzle accesible de conexiones
            </p>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <ThemeSelector value={themeId} onChange={setThemeId} />
            </div>
          </div>
        </header>

        <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 px-4 py-4 lg:flex-row">
          <aside className="lg:w-72 lg:shrink-0">
            <div className="space-y-4 rounded-lg border bg-card p-4">
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  Misión
                </h2>
                <p className="mt-1 text-sm leading-relaxed">{theme.mission}</p>
              </div>

              <div>
                <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  Dificultad
                </h2>
                <div role="radiogroup" aria-label="Dificultad" className="flex gap-2">
                  {(["facil", "dificil"] as Difficulty[]).map((d) => (
                    <button
                      key={d}
                      role="radio"
                      aria-checked={difficulty === d}
                      onClick={() => {
                        setDifficulty(d);
                        setSeed(Math.floor(Math.random() * 1e9));
                        setMissionOpen(true);
                      }}
                      className={
                        "flex-1 rounded-md border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring " +
                        (difficulty === d
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background hover:bg-accent")
                      }
                    >
                      {d === "facil" ? "Fácil" : "Difícil"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Button variant="outline" className="w-full" onClick={startNewGame}>
                  <Shuffle className="mr-2 h-4 w-4" aria-hidden="true" />
                  Nueva partida
                </Button>
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => gameRef.current?.rotate()}
                >
                  <RotateCw className="mr-2 h-4 w-4" aria-hidden="true" />
                  Rotar pieza (Espacio)
                </Button>
              </div>

              {solved && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-md border border-primary/30 bg-primary/10 p-3 text-sm"
                >
                  <Trophy className="mt-0.5 h-4 w-4 text-primary" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">¡Completado!</p>
                    {elapsed !== null && (
                      <p className="text-muted-foreground">Tiempo: {elapsed} s (opcional)</p>
                    )}
                  </div>
                </div>
              )}

              <p className="text-xs text-muted-foreground">
                Controles: flechas para mover el foco, Espacio o Enter para rotar. También puedes
                tocar o hacer clic en una pieza.
              </p>
            </div>
          </aside>

          <section
            id="main-board"
            aria-label="Tablero"
            className="relative flex-1 overflow-hidden rounded-lg border bg-card"
            style={{ minHeight: "60vh" }}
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
        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {announcement}
        </div>


        <MissionModal
          open={missionOpen}
          theme={theme}
          difficulty={difficulty}
          onConfirm={() => {
            setMissionOpen(false);
            setStartedAt(Date.now());
          }}
        />
      </main>
    </>
  );
}

