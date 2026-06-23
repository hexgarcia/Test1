import { useMemo, useRef, useState } from "react";
import { AccountCombobox } from "./AccountCombobox";
import { accountById } from "./accounts";
import { formatUSD, parseCents } from "./money";

interface Line {
  id: number;
  accountId: string | null;
  description: string;
  debit: string;
  credit: string;
}

let nextId = 1;
const newLine = (): Line => ({
  id: nextId++,
  accountId: null,
  description: "",
  debit: "",
  credit: "",
});

const today = new Date().toISOString().slice(0, 10);

export function App() {
  const [date, setDate] = useState(today);
  const [reference, setReference] = useState("");
  const [memo, setMemo] = useState("");
  const [lines, setLines] = useState<Line[]>([newLine(), newLine()]);
  const [saved, setSaved] = useState<null | string>(null);

  // Refs to account inputs so we can move focus when a row is added.
  const accountRefs = useRef(new Map<number, HTMLInputElement | null>());

  const totalDebit = useMemo(
    () => lines.reduce((s, l) => s + parseCents(l.debit), 0),
    [lines]
  );
  const totalCredit = useMemo(
    () => lines.reduce((s, l) => s + parseCents(l.credit), 0),
    [lines]
  );
  const difference = totalDebit - totalCredit;
  const balanced = difference === 0 && totalDebit > 0;

  const filledLines = lines.filter(
    (l) => l.accountId && (parseCents(l.debit) > 0 || parseCents(l.credit) > 0)
  );
  const canSave = balanced && filledLines.length >= 2;

  function update(id: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  function addLine(focus = true) {
    const line = newLine();
    setLines((prev) => [...prev, line]);
    if (focus) {
      requestAnimationFrame(() =>
        accountRefs.current.get(line.id)?.focus()
      );
    }
  }

  function removeLine(id: number) {
    setLines((prev) =>
      prev.length > 1 ? prev.filter((l) => l.id !== id) : prev
    );
  }

  function setDebit(id: number, value: string) {
    // Entering a debit clears any credit on the same line (and vice versa).
    setLines((prev) =>
      prev.map((l) =>
        l.id === id ? { ...l, debit: value, credit: value ? "" : l.credit } : l
      )
    );
  }

  function save() {
    if (!canSave) return;
    const payload = {
      date,
      reference,
      memo,
      lines: filledLines.map((l) => ({
        account: accountById.get(l.accountId!)?.name,
        accountNumber: accountById.get(l.accountId!)?.number,
        description: l.description,
        debit: parseCents(l.debit) / 100,
        credit: parseCents(l.credit) / 100,
      })),
    };
    setSaved(JSON.stringify(payload, null, 2));
  }

  function reset() {
    nextId = 1;
    setLines([newLine(), newLine()]);
    setReference("");
    setMemo("");
    setSaved(null);
  }

  return (
    <div
      className="min-h-full bg-slate-50 text-slate-900"
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
          e.preventDefault();
          save();
        }
      }}
    >
      <div className="mx-auto max-w-4xl px-4 py-8">
        {/* Header */}
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">
              New Journal Entry
            </h1>
            <p className="mt-0.5 text-sm text-slate-500">
              Tab through cells · Enter to pick an account · ⌘/Ctrl+Enter to save
            </p>
          </div>
          <BalancePill balanced={balanced} difference={difference} />
        </div>

        {/* Entry card */}
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {/* Meta row */}
          <div className="grid grid-cols-1 gap-4 border-b border-slate-100 p-4 sm:grid-cols-3">
            <Field label="Date">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </Field>
            <Field label="Reference #">
              <input
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="JE-0001"
                className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </Field>
            <Field label="Memo">
              <input
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="Description of entry"
                className="w-full rounded-md border border-slate-200 px-2.5 py-1.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </Field>
          </div>

          {/* Lines grid */}
          <div className="grid grid-cols-[1fr_1fr_8rem_8rem_2rem] items-center gap-px bg-slate-100 text-xs font-medium uppercase tracking-wide text-slate-500">
            <div className="bg-slate-50 px-3 py-2">Account</div>
            <div className="bg-slate-50 px-3 py-2">Description</div>
            <div className="bg-slate-50 px-3 py-2 text-right">Debit</div>
            <div className="bg-slate-50 px-3 py-2 text-right">Credit</div>
            <div className="bg-slate-50" />
          </div>

          <div>
            {lines.map((line, idx) => (
              <div
                key={line.id}
                className="group grid grid-cols-[1fr_1fr_8rem_8rem_2rem] items-center border-t border-slate-100 hover:bg-slate-50/60"
              >
                <div className="border-r border-slate-100">
                  <AccountCombobox
                    value={line.accountId}
                    onChange={(id) => update(line.id, { accountId: id })}
                    inputRef={(el) => accountRefs.current.set(line.id, el)}
                  />
                </div>
                <div className="border-r border-slate-100">
                  <input
                    value={line.description}
                    onChange={(e) =>
                      update(line.id, { description: e.target.value })
                    }
                    placeholder="Line memo"
                    className="w-full bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-slate-400"
                  />
                </div>
                <AmountCell
                  value={line.debit}
                  onChange={(v) => setDebit(line.id, v)}
                />
                <AmountCell
                  value={line.credit}
                  onChange={(v) =>
                    update(line.id, {
                      credit: v,
                      debit: v ? "" : line.debit,
                    })
                  }
                  isLast={idx === lines.length - 1}
                  onEnterLast={() => addLine()}
                />
                <button
                  onClick={() => removeLine(line.id)}
                  aria-label="Remove line"
                  className="flex h-full w-full items-center justify-center text-slate-300 opacity-0 transition hover:text-red-500 group-hover:opacity-100"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Totals footer */}
          <div className="grid grid-cols-[1fr_1fr_8rem_8rem_2rem] items-center border-t-2 border-slate-200 bg-slate-50 text-sm font-semibold">
            <button
              onClick={() => addLine()}
              className="px-3 py-2.5 text-left text-sm font-medium text-indigo-600 hover:text-indigo-800"
            >
              + Add line
            </button>
            <div className="px-3 py-2.5 text-right text-xs font-normal text-slate-400">
              Totals
            </div>
            <div className="px-3 py-2.5 text-right font-mono tabular-nums">
              {formatUSD(totalDebit)}
            </div>
            <div className="px-3 py-2.5 text-right font-mono tabular-nums">
              {formatUSD(totalCredit)}
            </div>
            <div />
          </div>
        </div>

        {/* Action bar */}
        <div className="mt-5 flex items-center justify-between">
          <div className="text-sm">
            {balanced ? (
              <span className="text-emerald-600">● In balance</span>
            ) : (
              <span className="text-amber-600">
                ● Out of balance by {formatUSD(Math.abs(difference))}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={reset}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Clear
            </button>
            <button
              onClick={save}
              disabled={!canSave}
              className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              Save entry
            </button>
          </div>
        </div>

        {saved && (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <div className="mb-2 text-sm font-semibold text-emerald-800">
              ✓ Entry saved (prototype — payload below)
            </div>
            <pre className="overflow-auto rounded-lg bg-white/70 p-3 text-xs text-slate-700">
              {saved}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-500">
        {label}
      </span>
      {children}
    </label>
  );
}

function AmountCell({
  value,
  onChange,
  isLast,
  onEnterLast,
}: {
  value: string;
  onChange: (v: string) => void;
  isLast?: boolean;
  onEnterLast?: () => void;
}) {
  const cents = parseCents(value);
  return (
    <div className="border-r border-slate-100">
      <input
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={(e) => e.target.select()}
        onBlur={(e) => {
          const c = parseCents(e.target.value);
          onChange(c ? (c / 100).toFixed(2) : "");
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && isLast) {
            e.preventDefault();
            onEnterLast?.();
          }
        }}
        placeholder="0.00"
        className={`w-full bg-transparent px-2 py-1.5 text-right font-mono text-sm tabular-nums outline-none placeholder:text-slate-300 ${
          cents > 0 ? "text-slate-900" : "text-slate-400"
        }`}
      />
    </div>
  );
}

function BalancePill({
  balanced,
  difference,
}: {
  balanced: boolean;
  difference: number;
}) {
  if (balanced) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
        Balanced
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
      {difference === 0 ? "Enter amounts" : `Off by ${formatUSD(Math.abs(difference))}`}
    </span>
  );
}
