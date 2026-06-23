import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { searchAccounts, accountById, type Account } from "./accounts";

interface Props {
  value: string | null; // account id
  onChange: (id: string | null) => void;
  /** Called when the user commits a choice with Enter (used to advance focus). */
  onCommit?: () => void;
  inputRef?: (el: HTMLInputElement | null) => void;
  placeholder?: string;
}

export function AccountCombobox({
  value,
  onChange,
  onCommit,
  inputRef,
  placeholder = "Account…",
}: Props) {
  const selected = value ? accountById.get(value) ?? null : null;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const listId = useId();
  const localRef = useRef<HTMLInputElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const results = useMemo(() => searchAccounts(query), [query]);

  useLayoutEffect(() => {
    setHighlight(0);
  }, [query]);

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const display = open ? query : selected ? label(selected) : "";

  function choose(acct: Account) {
    onChange(acct.id);
    setQuery("");
    setOpen(false);
    onCommit?.();
  }

  return (
    <div ref={wrapRef} className="relative">
      <input
        ref={(el) => {
          localRef.current = el;
          inputRef?.(el);
        }}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        spellCheck={false}
        className="w-full bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-slate-400"
        value={display}
        placeholder={placeholder}
        onFocus={() => {
          setOpen(true);
          setQuery("");
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setHighlight((h) => Math.min(h + 1, results.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setHighlight((h) => Math.max(h - 1, 0));
          } else if (e.key === "Enter") {
            if (open && results[highlight]) {
              e.preventDefault();
              choose(results[highlight]);
            }
          } else if (e.key === "Escape") {
            if (open) {
              e.stopPropagation();
              setOpen(false);
            }
          } else if (e.key === "Tab") {
            if (open && results[highlight] && query) choose(results[highlight]);
          }
        }}
      />

      {open && results.length > 0 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-72 w-80 overflow-auto rounded-lg border border-slate-200 bg-white py-1 shadow-xl"
        >
          {results.map((acct, i) => (
            <li
              key={acct.id}
              role="option"
              aria-selected={i === highlight}
              onMouseEnter={() => setHighlight(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                choose(acct);
              }}
              className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-1.5 text-sm ${
                i === highlight ? "bg-indigo-50" : ""
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <span className="font-mono text-xs text-slate-400">
                  {acct.number}
                </span>
                <span className="truncate text-slate-800">{acct.name}</span>
              </span>
              <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-500">
                {acct.type}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function label(a: Account): string {
  return `${a.number} · ${a.name}`;
}
