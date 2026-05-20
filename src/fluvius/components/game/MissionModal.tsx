import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";
import type { GameTheme } from "../../game/themes";

interface Props {
  open: boolean;
  theme: GameTheme;
  difficulty: "facil" | "dificil";
  onConfirm: () => void;
}

export function MissionModal({ open, theme, difficulty, onConfirm }: Props) {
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
          <p>
            <span className="font-semibold">Dificultad:</span>{" "}
            {difficulty === "facil" ? "Fácil" : "Difícil"}
          </p>
          <p className="mt-2 text-muted-foreground">
            Usa flechas para moverte, Espacio o Enter para rotar la pieza seleccionada. También
            puedes hacer clic.
          </p>
        </div>

        <DialogFooter>
          <Button autoFocus size="lg" onClick={onConfirm} className="w-full sm:w-auto">
            Empezar partida
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
