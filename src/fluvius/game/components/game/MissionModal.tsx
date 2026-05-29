import type { GameTheme, ThemeId } from "../../themes";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";

import { ThemeSelector } from "./ThemeSelector";

const toHex = (n: number) => '#' + n.toString(16).padStart(6, '0');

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
        className="max-w-3xl max-h-[90vh] p-0 border-4 border-black overflow-hidden flex flex-col gap-0"
        onEscapeKeyDown={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        style={{ 
          backgroundColor: toHex(theme.palette.bg),
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.2) 1px, transparent 1px)`,
          backgroundSize: '100% 4px',
          boxShadow: `inset 0 0 0 2px rgba(255,255,255,0.1), 0 20px 25px -5px rgba(0,0,0,0.5)`,
        }}
      >
        <div className="absolute top-2 left-2 w-3 h-3 rounded-full border-2 border-black bg-gray-400 shadow-sm z-10 pointer-events-none"></div>
        <div className="absolute top-2 right-2 w-3 h-3 rounded-full border-2 border-black bg-gray-400 shadow-sm z-10 pointer-events-none"></div>
        <div className="absolute bottom-2 left-2 w-3 h-3 rounded-full border-2 border-black bg-gray-400 shadow-sm z-10 pointer-events-none"></div>
        <div className="absolute bottom-2 right-2 w-3 h-3 rounded-full border-2 border-black bg-gray-400 shadow-sm z-10 pointer-events-none"></div>

        <div className="relative p-6 sm:p-8 overflow-y-auto flex-1 arcade-scrollbar flex flex-col">
          <DialogHeader className="mb-4 flex flex-col items-center border-b-0 space-y-4">
            <div 
              className="border-2 border-black px-6 py-0 text-center" 
              style={{ 
                boxShadow: `inset 0 0 0 2px ${toHex(theme.palette.accent)}`,
                backgroundColor: toHex(theme.palette.bg)
              }}
            >
              <DialogTitle className="text-lg font-bold uppercase tracking-wider" style={{ color: toHex(theme.palette.accent) }}>
                ◆ MISIÓN: {theme.name.toUpperCase()} ◆
              </DialogTitle>
            </div>
            <DialogDescription className="text-sm leading-relaxed text-center font-medium font-mono" style={{ color: toHex(theme.palette.pipeActive) }}>
              {theme.mission}
            </DialogDescription>
          </DialogHeader>

          <div className="relative border-2 border-black p-6 mx-4 mb-4" style={{ backgroundColor: toHex(theme.palette.grid), boxShadow: "inset 2px 2px 10px rgba(0,0,0,0.5)" }}>
            <div className="absolute top-1 left-1 w-2 h-2 rounded-full border border-black bg-gray-400"></div>
            <div className="absolute top-1 right-1 w-2 h-2 rounded-full border border-black bg-gray-400"></div>
            <div className="absolute bottom-1 left-1 w-2 h-2 rounded-full border border-black bg-gray-400"></div>
            <div className="absolute bottom-1 right-1 w-2 h-2 rounded-full border border-black bg-gray-400"></div>

            <div className="flex flex-col gap-2 font-mono">
              <p>
                <span className="font-bold text-xs tracking-widest mr-2 uppercase" style={{ color: toHex(theme.palette.accent) }}>ORIGEN</span> 
                <span className="text-white text-sm">{theme.sourceLabel}</span>
              </p>
              <p>
                <span className="font-bold text-xs tracking-widest mr-2 uppercase" style={{ color: toHex(theme.palette.accent) }}>DESTINO</span> 
                <span className="text-white text-sm">{theme.goalLabel}</span>
              </p>
            </div>
            
            <p className=" pt-2 border-t border-dashed border-cyan-700 font-mono text-base" style={{ color: toHex(theme.palette.pipeActive) }}>
              Usa <span className="inline-block bg-black px-2 py-0.5 rounded text-white text-xs">▲▼◀▶</span> para moverte, <span className="inline-block bg-black px-2 py-0.5 rounded text-white text-xs font-sans font-bold tracking-wider">SPACE</span> o <span className="inline-block bg-black px-2 py-0.5 rounded text-white text-xs font-sans font-bold tracking-wider">ENTER</span> para rotar. También puedes hacer clic.
            </p>
          </div>

          <div className="flex flex-col gap-6 py-2 px-4 border-b-2 border-black bg-black/20 pb-2 pt-2 relative" style={{ boxShadow: "inset 0 4px 6px -4px rgba(0,0,0,0.5), inset 0 -4px 6px -4px rgba(0,0,0,0.5)" }}>
            
            <div>
              <h3 className="mb-2 text-xs font-bold tracking-widest uppercase" style={{ color: toHex(theme.palette.accent) }}>» ELIGE TU TEMA</h3>
              <ThemeSelector value={themeId} onChange={onThemeChange} />
            </div>

            <div>
              <h3 className="mb-2 text-xs font-bold tracking-widest uppercase" style={{ color: toHex(theme.palette.accent) }}>» NIVEL DE DIFICULTAD</h3>
              <div role="radiogroup" aria-label="Dificultad" className="flex gap-4">
                {(["facil", "dificil"] as const).map((d) => {
                  const active = d === difficulty;
                  return (
                    <button
                      key={d}
                      role="radio"
                      aria-checked={active}
                      onClick={() => onDifficultyChange(d)}
                      className={`border-2 border-black px-6 py-2 text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white uppercase font-bold ${
                        active ? "text-black" : "text-gray-300 hover:brightness-110"
                      }`}
                      style={{
                        backgroundColor: active ? `#${theme.palette.pipeActive.toString(16).padStart(6, "0")}` : "rgba(0,0,0,0.4)",
                        boxShadow: active 
                          ? "inset 1px 1px 0px rgba(255,255,255,0.4), 2px 2px 0px rgba(0,0,0,0.8)" 
                          : "inset 2px 2px 5px rgba(0,0,0,0.5)",
                      }}
                    >
                      {d === "facil" ? "Fácil" : "Difícil"}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <DialogFooter className="mt-3 flex justify-end">
            <button 
              autoFocus 
              onClick={onConfirm} 
              className="border-2 border-black px-7 py-2 text-black font-bold text-lg uppercase flex items-center hover:brightness-110 active:translate-y-px transition-all"
              style={{ 
                backgroundColor: toHex(theme.palette.accent),
                boxShadow: "inset 1px 1px 0px rgba(255,255,255,0.5), 4px 4px 0px rgba(0,0,0,0.8)"
              }}
            >
            ¡A JUGAR!
            </button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
