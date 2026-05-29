import { THEME_LIST, type ThemeId } from "../../themes";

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
            className={`border-2 border-black px-4 py-2 text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white flex items-center ${
              active ? "text-black font-bold" : "text-gray-300 font-medium hover:brightness-110"
            }`}
            style={{
              backgroundColor: active ? `#${t.palette.pipeActive.toString(16).padStart(6, "0")}` : "rgba(0,0,0,0.4)",
              boxShadow: active 
                ? "inset 1px 1px 0px rgba(255,255,255,0.4), 2px 2px 0px rgba(0,0,0,0.8)" 
                : "inset 2px 2px 5px rgba(0,0,0,0.5)",
            }}
          >
            <span
              aria-hidden="true"
              className="mr-2 inline-block h-3 w-3 border border-black"
              style={{ backgroundColor: `#${t.palette.pipeActive.toString(16).padStart(6, "0")}` }}
            />
            {t.name}
          </button>
        );
      })}
    </div>
  );
}
