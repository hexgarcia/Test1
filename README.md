# Journal Entry

A fast, keyboard-driven screen for creating accounting journal entries.

## Stack

- **Vite** + **React** + **TypeScript** — lean, instant dev loop
- **Tailwind CSS v4** — clean, consistent styling
- Money handled as **integer cents** (no float errors)

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
```

## Features

- **Keyboard-first line grid** — Tab between cells, type to filter accounts,
  Enter to pick, Enter on the last row's Credit adds a new line.
- **Live balance validation** — running Debit / Credit totals with an
  "Out of balance by $X" indicator; Save is disabled until debits = credits.
- **Debit/Credit are mutually exclusive** per line; amounts format to 2 decimals on blur.
- **⌘/Ctrl+Enter** to save.
- Sample chart of accounts in `src/accounts.ts`.

## Notes

This is a standalone prototype — saving prints the entry payload (no backend).
Wire `save()` in `src/App.tsx` to your API / QuickBooks to persist entries.
