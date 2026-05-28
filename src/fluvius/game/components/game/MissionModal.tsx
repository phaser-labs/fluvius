import type { GameTheme, ThemeId } from "../../themes";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";

import { ThemeSelector } from "./ThemeSelector";

interface Props {
  open: boolean;
  theme: GameTheme;
  themeId: ThemeId;
  onThemeChange: (id: ThemeId) => void;
  difficulty: "facil" | "dificil";
  onDifficultyChange: (d: "facil" | "dificil") => void;
  onConfirm: () => void;
}

export function MissionModal({ open, theme, themeId, onThemeChange, difficulty, onDifficultyChange, onConfirm }: Props) {
  return (
    <Dialog open={open}>
      <DialogContent
        className="max-w-lg"
        // evitar el cierre — el foco queda atrapado por Radix hasta que el usuario confirma
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        aria-labelledby="mission-title"
        aria-describedby="mission-desc"
      >
        <DialogHeader>
          <DialogTitle id="mission-title" className="text-2xl">
            Misión: {theme.name}
          </DialogTitle>
          <DialogDescription id="mission-desc" className="text-base leading-relaxed">
            {theme.mission}
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-md border bg-muted/40 p-4 text-sm">
          <p>
            <span className="font-semibold">Origen:</span> {theme.sourceLabel}
          </p>
          <p>
            <span className="font-semibold">Destino:</span> {theme.goalLabel}
          </p>
          <p className="mt-2 text-muted-foreground">
            Usa flechas para moverte, Espacio o Enter para rotar la pieza seleccionada. También
            puedes hacer clic.
          </p>
        </div>

        <div className="flex flex-col gap-4 py-2">
          <div>
            <h3 className="mb-2 text-sm font-semibold">Elige tu tema</h3>
            <ThemeSelector value={themeId} onChange={onThemeChange} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold">Nivel de dificultad</h3>
            <div role="radiogroup" aria-label="Dificultad" className="flex gap-2">
              {(["facil", "dificil"] as const).map((d) => {
                const active = d === difficulty;
                return (
                  <button
                    key={d}
                    role="radio"
                    aria-checked={active}
                    onClick={() => onDifficultyChange(d)}
                    className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card hover:bg-accent"
                    }`}
                  >
                    {d === "facil" ? "Fácil" : "Difícil"}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button autoFocus size="lg" onClick={onConfirm} className="w-full sm:w-auto">
            ¡A Jugar!
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
