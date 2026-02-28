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
index.html        — Main HTML (227KB) with structure + <link> to style.css
style.css         — External stylesheet (extracted from inline <style>)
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
- CSS uses heavily abbreviated class names (see CSS Class Reference below)
- Large files — consider splitting further if adding features
- `window.onerror` shows red toast notification + triggers auto-save
- `draw()` is wrapped in try-catch — errors show toast + auto-save instead of freezing canvas
- `buildProjectData()` is the single source of truth for save data fields

## How to Run
Open `index.html` in a modern browser (Chrome/Edge recommended).

## Common Tasks
- **Add new socket type**: Add entry to `SOCKET_DB` in `electrical.js`
- **Add pipe system**: Add to `PIPE_SYS` object, update `PIPE_MAT` in `hvac.js`
- **Add VRF model**: Add to `VRF_IDU_DB` in `hvac.js`
- **Add FAS device**: Add coverage rule to `FAS_COVERAGE_RULES` in `lv-fas.js`
- **Export features**: Modify functions in `ui.js` (PDF/Excel/JSON)
- **Canvas drawing**: Modify `draw()` and related functions in `core.js`
- **Add save field**: Add to `buildProjectData()` in `core.js` (both save & auto-save use it)

## Smoke-Test Checklist
After any code change, verify these in the browser (DevTools console open):
1. Open `index.html` — app loads without console errors
2. Draw a duct segment (click toolbar, click-drag on canvas)
3. Place a socket/fixture from the toolbar
4. Select an element, verify properties panel opens
5. Save project (Ctrl+S or Save button) — `.mep` file downloads
6. Load project back — all elements restored correctly
7. Export PDF — opens/downloads without error
8. Zoom in/out (scroll wheel) and pan (middle-click drag)
9. Press Escape — clears all active modes/tools
10. Check DevTools console — no errors during above steps

## CSS Class Abbreviation Reference
The stylesheet uses short class names. Key mappings:

### Layout & Structure
| Class | Meaning | Purpose |
|-------|---------|---------|
| `.hdr` | Header | Top gradient header bar |
| `.mc` | Main Container | Max-width page wrapper |
| `.cc` | Canvas Container | Canvas wrapper with border |
| `.pnl` | Panel | Sidebar/tool panel card |
| `.ftr` | Footer | Bottom footer bar |
| `.lg` | Layout Grid | Main CSS grid layout |

### Form & Input
| Class | Meaning | Purpose |
|-------|---------|---------|
| `.pg` | Property Group | Form field group wrapper |
| `.pl` | Property Label | Small label above input |
| `.pi` | Property Input | Text/number input field |
| `.sg` | Split Grid | 2-column grid for inputs |
| `.bs` | Button Secondary | Secondary action button |
| `.bp` | Button Primary | Primary green action button |

### Toolbar
| Class | Meaning | Purpose |
|-------|---------|---------|
| `.tb-bar` | Toolbar Bar | Horizontal toolbar strip |
| `.tb` | Toolbar Button | Individual tool button |
| `.tb.act` | Active Toolbar Btn | Currently active tool |
| `.tb-sep` | Toolbar Separator | Vertical divider line |
| `.tl` | Toolbar Label | Small section label |

### Data Display
| Class | Meaning | Purpose |
|-------|---------|---------|
| `.pt` | Panel Title | Bold section heading |
| `.ci` | Canvas Info | Status bar below canvas |
| `.stg` | Stats Grid | 2-column stats display |
| `.sc` | Stat Card | Individual stat box |
| `.sl` | Stat Label | Small stat description |
| `.sv` | Stat Value | Bold stat number |
| `.sch` | Schedule | Table/schedule container |
| `.tw` | Table Wrapper | Scrollable table wrap |

### Tags & Badges
| Class | Meaning | Purpose |
|-------|---------|---------|
| `.tg` | Tag | Inline colored tag |
| `.tg-sa` | Tag Supply Air | Blue supply air tag |
| `.tg-ra` | Tag Return Air | Orange return air tag |
| `.tg-ea` | Tag Exhaust Air | Purple exhaust air tag |
| `.tg-fa` | Tag Fresh Air | Green fresh air tag |
| `.bdg` | Badge | Small rounded badge |
| `.ld` | Loaded Version | Version badge in header |

### Modal & Context Menu
| Class | Meaning | Purpose |
|-------|---------|---------|
| `.mo` | Modal Overlay | Full-screen overlay |
| `.md` | Modal Dialog | Centered dialog box |
| `.mg` | Modal Grid | 2-column form grid inside modal |
| `.ma` | Modal Actions | Button row at modal bottom |
| `.ctx-menu` | Context Menu | Right-click popup menu |
| `.ctx-item` | Context Item | Menu item row |
| `.ctx-sep` | Context Separator | Menu divider line |

### Legend & Summary
| Class | Meaning | Purpose |
|-------|---------|---------|
| `.leg` | Legend | Color legend bar |
| `.li` | Legend Item | Single legend entry |
| `.lc` | Legend Color | Small color swatch |
| `.sr` | Summary Row | Grid of summary items |
| `.si` | Summary Item | Individual summary card |

### State Classes
| Class | Meaning | Purpose |
|-------|---------|---------|
| `.act` | Active | Active/selected state |
| `.vis` | Visible | Show hidden element |

### CSS Custom Properties (Colors)
| Variable | Meaning |
|----------|---------|
| `--pri` | Primary dark (#0a2540) |
| `--acc` | Accent green (#00d4aa) |
| `--sa` | Supply Air blue (#2196F3) |
| `--ra` | Return Air orange (#FF9800) |
| `--ea` | Exhaust Air purple (#9C27B0) |
| `--fa` | Fresh Air green (#4CAF50) |
| `--te` | Toilet Exhaust brown (#795548) |
| `--ke` | Kitchen Exhaust red (#FF5722) |
| `--tf` | Transfer Fan teal (#009688) |
| `--uf` | Utility Fan lime (#8BC34A) |
