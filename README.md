# PennyPath

A personal expense tracker that runs in your browser. Add and categorize expenses, browse monthly activity, review category totals, and remove entries. Your data is stored in this browser's local storage.

## Run it

Open `index.html` in a modern browser. No install or build step is needed. The app uses Google Fonts when online and falls back to system fonts if the font service is unavailable.

## Use it

- Choose **Add expense**, enter a description, amount, date, and category, then save.
- Use the month arrows and category filter to find entries.
- Hover or focus an entry and choose × to delete it.
- The summary cards and category breakdown update from the selected month's expenses.

## Data

Entries are stored under `pennypath-expenses-v1` in browser local storage. They stay on this device and browser profile; clearing site data removes them.
