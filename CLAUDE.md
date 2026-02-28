# MEP Design Studio V9.22 — MAARS TECH ENGINEERS

## Project Overview
Canvas-based MEP (Mechanical, Electrical, Plumbing) engineering design software for building services. Developed by MAARS TECH ENGINEERS, Mumbai, India.

## Tech Stack
- **Frontend**: Vanilla HTML, CSS, JavaScript (no frameworks)
- **Canvas**: 2D drawing engine with zoom/pan
- **Libraries** (loaded via CDN):
  - jsPDF + autoTable — PDF export
  - SheetJS (xlsx) — Excel export
  - pdf.js — PDF import/background
- **Fonts**: Outfit, JetBrains Mono, Roboto, Inter, Oswald

## File Structure
```
index.html        — Main HTML (227KB) with inline styles + structure
style.css         — Stylesheet (31KB) - also embedded in index.html <style> block
core.js           — Canvas engine, drawing, input handlers, annotations (888KB)
ui.js             — Project manager, export, save/load, BOQ, reports (830KB)
electrical.js     — Sockets, circuits, raceways, cable trays, DBs (807KB)
plumbing.js       — Pipes, fittings, fire protection, valves, sprinklers (604KB)
hvac.js           — Ducts, terminals, VRF/VRV, fans, HVAC calcs (196KB)
lv-fas.js         — Fire alarm system, FAS coverage, LV auto-loop (34KB)
gas-vesda.js      — Gas suppression piping, VESDA/HSSD conduits (24KB)
```

## Script Load Order (Critical)
Scripts must load in this order in index.html:
1. CDN libraries (jsPDF, xlsx, pdf.js)
2. `core.js` — defines canvas, globals, forward declarations
3. `electrical.js` — electrical module (uses core globals)
4. `plumbing.js` — plumbing module
5. `hvac.js` — HVAC module (also defines PIPE_MAT, VRF databases)
6. `lv-fas.js` — FAS coverage analysis
7. `gas-vesda.js` — gas suppression tools
8. `ui.js` — UI, project manager, export (uses all modules)

## Key Global Variables
- `cv`, `cx` — Canvas element and 2D context
- `D[]` — Ducts array
- `PP[]` — Pipes array
- `PF[]` — Pipe fittings
- `PX[]` — Plumbing fixtures
- `PV[]` — Valves
- `EL_SOCKETS[]`, `EL_DBS[]`, `EL_CIRCUITS[]` — Electrical elements
- `LV_DEVICES[]` — Low voltage / FAS devices
- `GAS_PIPES[]`, `VESDA_CONDUITS[]` — Gas/VESDA elements
- `ANNOTATIONS[]`, `EL_ANNOTATIONS[]` — Annotation systems
- `tool` — Current active tool `{t:'sel', s:null}`
- `zm`, `ppm` — Zoom level, pixels per meter
- `draw()` — Main canvas redraw function (call after any state change)

## Engineering Standards Referenced
- **Electrical**: IS 1293 (Indian sockets), IEC 62680 (USB)
- **Fire Alarm**: NBC 2016 Part 4, NFPA 72, IS 2189, EN 54, BS 5839
- **Fire Suppression**: NFPA 2001, ISO 14520, IS 15493, EN 15004
- **HVAC**: VRF databases (Daikin, Mitsubishi, Toshiba)
- **Plumbing**: Indian plumbing codes, pipe materials (uPVC, CPVC, PPR, GI, CI, etc.)

## Architecture Patterns
- All modules use global scope with `var` declarations
- Cross-module variables use defensive `if(typeof X==='undefined') var X=...` pattern
- Canvas drawing uses immediate-mode rendering (no virtual DOM)
- Right-click context menus for element operations
- Modal popups for property editing
- Tab system for multiple canvas views
- Revit-inspired UI concepts (connectors, section cuts, schedules)

## Development Notes
- **No build step** — open index.html directly in browser
- **No package manager** — all dependencies via CDN
- **No tests** — manual testing only
- CSS uses heavily abbreviated class names (`.pnl`, `.pt`, `.cc`, `.pi`, etc.)
- Large files — consider splitting further if adding features
- `window.onerror` logs to console only (no on-screen error display)

## How to Run
Open `index.html` in a modern browser (Chrome/Edge recommended).

## Common Tasks
- **Add new socket type**: Add entry to `SOCKET_DB` in `electrical.js`
- **Add pipe system**: Add to `PIPE_SYS` object, update `PIPE_MAT` in `hvac.js`
- **Add VRF model**: Add to `VRF_IDU_DB` in `hvac.js`
- **Add FAS device**: Add coverage rule to `FAS_COVERAGE_RULES` in `lv-fas.js`
- **Export features**: Modify functions in `ui.js` (PDF/Excel/JSON)
- **Canvas drawing**: Modify `draw()` and related functions in `core.js`
