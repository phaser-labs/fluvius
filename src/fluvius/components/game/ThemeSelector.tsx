import { THEME_LIST, type ThemeId } from "../../game/themes";
import { cn } from "../../lib/utils";

interface Props {
  value: ThemeId;
  onChange: (id: ThemeId) => void;
}

export function ThemeSelector({ value, onChange }: Props) {
  return (
    <div role="radiogroup" aria-label="Selector de tema" className="flex flex-wrap gap-2">
      {THEME_LIST.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(t.id)}
            className={cn(
              "rounded-md border px-3 py-2 text-sm font-medium transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:bg-accent",
            )}
          >
            <span
              aria-hidden="true"
              className="mr-2 inline-block h-3 w-3 rounded-full align-middle"
              style={{ backgroundColor: `#${t.palette.pipeActive.toString(16).padStart(6, "0")}` }}
            />
            {t.name}
          </button>
        );
      })}
    </div>
  );
}
