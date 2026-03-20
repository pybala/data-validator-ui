# Data Validator UI

A React-based drag-and-drop UI for building BigQuery validation pipelines. Built with Vite, TypeScript, MUI v6, @dnd-kit, and Zustand.

---

## Getting Started

### Install dependencies
```bash
cd repo/data-validator-ui
npm install
```

### Run the development server
```bash
# ✅ CORRECT — prevents tty suspension (see Debugging Notes below)
node_modules/.bin/vite --port 5173 < /dev/null > /tmp/vite_dev.log 2>&1 &

# OR run in foreground (recommended for active development)
npm run dev
```

### Build for production
```bash
npm run build
```

### Preview the production build
```bash
# Option 1: Vite preview
node_modules/.bin/vite preview --port 4173 < /dev/null > /tmp/vite_preview.log 2>&1 &

# Option 2: Python static server (simple, no dependencies)
cd dist && python3 -m http.server 4173 < /dev/null > /tmp/http.log 2>&1 &
```

---

## Architecture

```
src/
├── App.tsx                        # Root: ThemeProvider + BrowserRouter + Routes
├── main.tsx                       # React DOM entry point
├── pages/
│   ├── ConfigBuilderPage.tsx      # Main page: DnD canvas, toolbar, properties panel
│   └── ResultsPage.tsx            # Validation results display
├── components/
│   ├── canvas/ValidationCanvas.tsx          # Sortable drag-and-drop block canvas
│   ├── properties/ConfigPropertiesPanel.tsx # BigQuery config + block settings
│   ├── results/YamlPreview.tsx              # YAML preview with Monaco editor
│   └── toolbar/ValidationToolbar.tsx        # Left panel with draggable block types
├── store/
│   └── validationStore.ts         # Zustand v5 global state
├── services/
│   └── api.ts                     # API calls to gcp-file-load-tester backend
└── utils/
    └── yamlConverter.ts           # Converts store state → YAML config
```

---

## Validation Blocks

The toolbar contains **17 draggable validation blocks**, each corresponding to a backend validator layer. Drag any block onto the canvas to include it in the pipeline; click the block to open its property panel.

| # | Block | Config key | Property panel |
|---|-------|-----------|----------------|
| 1 | Metadata Validation | `metadata_validation` | None (auto) |
| 2 | Row Count Validation | `row_count_validation` | None (auto) |
| 3 | Primary Key Validation | `primary_key_uniqueness` | Primary Keys (in BigQuery Config) |
| 4 | Aggregate Validation | `aggregate_validation` | Column + functions (sum, min, max, avg, distinct_count) |
| 5 | Hash Validation | `hash_validation` | None (auto) |
| 6 | Random Sampling | `random_sampling` | Sample size |
| 7 | Column Distribution | `column_distribution` | Numeric column list |
| 8 | Partition Validation | `partition_validation` | Column + type (DATE / TIMESTAMP) |
| 9 | Null Validation | `null_validation` | Column list (empty = all columns) |
| 10 | Column Checksum | `column_checksum` | Column list (empty = all columns) |
| 11 | **Data Type Validation** | `datatype_validation` | Column + expected type (integer / float / string / boolean / date / timestamp) |
| 12 | **Enum Validation** | `enum_validation` | Column + allowed values set |
| 13 | **Range Validation** | `range_validation` | Column + min / max bounds |
| 14 | **Regex Validation** | `regex_validation` | Column + Python regex pattern |
| 15 | **Duplicate Row Validation** | `duplicate_row_validation` | None (auto) |
| 16 | **JSON Schema Validation** | `json_schema_validation` | Column + required keys list |
| 17 | **Non-Negative Validation** | `non_negative_validation` | Numeric column list |

> **Blocks 11–17** (bold) were added to support the extended file-side quality checks. They require no BigQuery query and run entirely on the source file.

### Aggregate functions note

The aggregate validator supports: `sum`, `min`, `max`, `avg`, `distinct_count`.  
`count` is **not** supported — use `distinct_count` for cardinality or Layer 2 (Row Count) for total rows.

---

## YAML Config Output

As you build the pipeline, the bottom **YAML Preview** panel updates live. Example output for a pipeline with Data Type, Enum, Range, Regex, JSON Schema, and Non-Negative blocks:

```yaml
project: my-gcp-project
dataset: my_dataset
table: my_table
file_path: tests/data.jsonl

validation_layers:
  datatype_validation: true
  enum_validation: true
  range_validation: true
  regex_validation: true
  duplicate_row_validation: true
  json_schema_validation: true
  non_negative_validation: true

datatype_columns:
  - column: id
    expected_type: integer
  - column: amount
    expected_type: float

enum_columns:
  - column: country_code
    allowed_values: [US, GB, IN]

range_columns:
  - column: amount
    min: 0
    max: 10000

regex_columns:
  - column: email
    pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$"

json_schema_columns:
  - column: customer_info
    required_keys: [name, age]

non_negative_columns:
  - amount
  - quantity
```

---

## Debugging Notes

### Issue: Blank White Page (UI not rendering)

**Date discovered:** 2026-03-19  
**Symptom:** Opening `http://localhost:5173` (or any Vite dev port) in the browser shows a completely blank white page with no console errors.

**Root Cause:**

When `npm run dev` is launched as a **background process** (e.g., `npm run dev &`), npm itself tries to read from the terminal (TTY). On macOS/Linux, a background process that attempts to read from the controlling terminal receives `SIGTSTP` — the **stop signal** — causing the entire process group (including the Vite child process) to be **suspended**.

The sequence of events:
1. `npm run dev &` → npm spawns → npm tries to read stdin → receives `SIGTSTP`
2. Terminal prints: `[1] + 12345 suspended (tty input)  npm run dev`
3. Vite **may have logged its ready message** before suspension (since its initialization doesn't need stdin), but the process is now stopped
4. When Puppeteer/browser connects to the port, the OS TCP stack accepts the connection (port is bound), but the process isn't running to respond
5. Alternatively, if Vite sent the initial HTML response before suspension, the HTML arrived but then subsequent JS module requests timed out → React never mounted → **blank page**

**Why no console errors?**  
Puppeteer captures console logs from JavaScript executing in the browser. If the JS bundle never fully loads (due to suspended server not serving module files), no JavaScript runs, so no errors appear in the console. The page renders as empty `<div id="root"></div>`.

**Fix:**

Run Vite directly (not through npm) with stdin redirected from `/dev/null`. This prevents the tty-read and the resulting SIGTSTP:

```bash
# ✅ Works — no tty, no suspension
cd repo/data-validator-ui
node_modules/.bin/vite --port 5173 < /dev/null > /tmp/vite_dev.log 2>&1 &
```

Alternatively, redirect npm's stdin:
```bash
npm run dev < /dev/null > /tmp/vite.log 2>&1 &
```

Or, the simplest solution for development: **run in the foreground** in a dedicated terminal:
```bash
npm run dev
```

**Verification:**  
After applying the fix, the app fully renders with:
- Top toolbar (New, Load, Save, Export, History, Run Validation)
- Left panel with all 17 draggable Validation Blocks
- Center drag-and-drop Canvas
- Right BigQuery Config properties panel
- Bottom YAML Preview bar (updates live as you type)

---

### Issue: `TypeError: Cannot read properties of null (reading 'useContext')`

**Date discovered:** 2026-03-20  
**Symptom:** Browser console shows 10–15 `useContext` null errors on every page load even though the UI renders correctly.

**Root Cause:**

Vite's dependency pre-bundling can produce two separate copies of the `react` package — one as an ES module and one as a CommonJS module — when deep dependencies (e.g. Zustand v5, MUI) and the app itself use different import styles. React's hook system requires a single shared module instance; when hooks run against a different `React` object than the one that mounted the component tree, the internal dispatcher is null.

**Fix (applied to `vite.config.ts`):**

```ts
export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ['react', 'react-dom'],   // ← forces a single React instance
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'zustand'],
  },
})
```

`resolve.dedupe` tells Vite to always resolve `react` and `react-dom` to the same physical file regardless of which package imports them, eliminating the duplicate-instance problem.

---

## Backend Integration

The UI connects to the `gcp-file-load-tester` Python API server.

Start the backend:
```bash
cd repo/gcp-file-load-tester
pip install -r requirements.txt
python api_server.py
```

Configure the backend URL in `repo/data-validator-ui/.env`:
```
VITE_API_BASE_URL=http://localhost:8000
```

---

## Stack Versions

| Package | Version |
|---------|---------|
| React | 18 |
| Vite | 6 |
| TypeScript | ~5 |
| MUI | 6 |
| Zustand | 5 |
| @dnd-kit/core | 6 |
| @dnd-kit/sortable | 8 |
| react-router-dom | 6 |
| @monaco-editor/react | 4 |