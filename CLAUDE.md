# MEP Design Studio V9.38 — MAARS TECH ENGINEERS

## Project Overview
Canvas-based MEP (Mechanical, Electrical, Plumbing) engineering design software for building services. Developed by MAARS TECH ENGINEERS, Mumbai, India. Runs both in-browser and as an Electron desktop app with auto-update support.

## Tech Stack
- **Frontend**: Vanilla HTML, CSS, TypeScript (no frameworks)
- **Canvas**: 2D drawing engine with zoom/pan, plus optional SVG viewport and 3D viewer
- **Language**: TypeScript (strict mode OFF for legacy compatibility), compiled to ES2020
- **Desktop**: Electron 33+ with NSIS installer (Windows) and auto-updater via GitHub Releases
- **Libraries** (bundled in `vendor/`):
  - jsPDF + autoTable + svg2pdf — PDF export
  - SheetJS (xlsx) — Excel export
  - pdf.js — PDF import/background
  - Three.js + OrbitControls — 3D MEP viewer
  - dxf-parser — DXF import
- **Fonts**: Outfit, JetBrains Mono, Roboto, Inter, Oswald

## File Structure
```
Source (TypeScript):
  core.ts             — Canvas engine, drawing, input handlers, annotations (~1.2M)
  ui.ts               — Project manager, export, save/load, BOQ, reports (~1M)
  electrical.ts       — Sockets, circuits, raceways, cable trays, DBs (~1.1M)
  plumbing.ts         — Pipes, fittings, fire protection, valves, sprinklers (~678K)
  hvac.ts             — Ducts, terminals, VRF/VRV, fans, HVAC calcs (~251K)
  hvac-autolayout.ts  — Automatic duct layout/routing (~71K)
  pdf-layout.ts       — PDF wall extraction wizard (~69K)
  svg-export.ts       — SVG generation for all systems (~175K)
  svg-viewport.ts     — Live SVG rendering viewport (~5.6K)
  dxf-export.ts       — DXF export engine (AutoCAD R12 format) (~23K)
  voice.ts            — Voice command module (Web Speech API) (~34K)
  three-view.ts       — 3D MEP viewer (Three.js) (~22K)
  lv-fas.ts           — Fire alarm system, FAS coverage, LV auto-loop (~81K)
  gas-vesda.ts        — Gas suppression piping, VESDA/HSSD conduits (~26K)

Compiled Output:
  dist/               — TypeScript compiled JS (loaded by index.html)

Config & Entry:
  index.html          — Main HTML (~257K) with structure + <link> to style.css
  style.css           — External stylesheet (~37K)
  electron-main.js    — Electron main process (window setup, auto-updater)
  package.json        — npm scripts, Electron config, build settings
  tsconfig.json       — TypeScript compiler options
  globals.d.ts        — TypeScript global type declarations (~19K)

Vendor (Third-party, bundled locally):
  vendor/jspdf.umd.min.js
  vendor/jspdf.plugin.autotable.min.js
  vendor/svg2pdf.umd.min.js
  vendor/xlsx.full.min.js
  vendor/pdf.min.js
  vendor/pdf.worker.min.js
  vendor/three.min.js
  vendor/OrbitControls.js
  vendor/dxf-parser.js
```

## Build & Run

### Browser (development)
```bash
npm run build        # Compile TypeScript → dist/
npm run watch        # Watch mode (recompile on save)
```
Then open `index.html` in Chrome/Edge.

### Electron (desktop)
```bash
npm install          # Install dependencies (first time)
npm run build        # Compile TypeScript
npm start            # Launch Electron app
npm run dist         # Build Windows installer → release/
```

## Script Load Order (Critical)
Scripts must load in this exact order in index.html. Changing this order will break cross-module dependencies:
1. **Vendor libraries**: jsPDF, autoTable, xlsx, pdf.js, svg2pdf, Three.js, OrbitControls, dxf-parser
2. `dist/core.js` — defines canvas, globals, forward declarations
3. `dist/hvac.js` — HVAC module (defines PIPE_MAT, VRF databases)
4. `dist/hvac-autolayout.js` — automatic duct layout
5. `dist/pdf-layout.js` — PDF wall extraction wizard
6. `dist/electrical.js` — electrical module (uses core globals)
7. `dist/plumbing.js` — plumbing module
8. `dist/ui.js` — UI, project manager, export (uses all modules)
9. `dist/lv-fas.js` — FAS coverage analysis
10. `dist/gas-vesda.js` — gas suppression tools
11. `dist/svg-export.js` — SVG generation
12. `dist/svg-viewport.js` — live SVG viewport
13. `dist/dxf-export.js` — DXF export
14. `dist/voice.js` — voice commands
15. `dist/three-view.js` — 3D viewer

**Note**: Scripts use cache-busting version query strings (e.g., `?v=994`). Update these when modifying files.

## Key Global Variables
All cross-module globals are declared in `globals.d.ts`.

### Core Canvas & State
- `cv`, `cx` — Canvas element and 2D context
- `tool` — Current active tool `{t:'sel', s:null}`
- `zm`, `ppm` — Zoom level, pixels per meter
- `draw()` — Main canvas redraw function (call after any state change)

### Element Arrays
- `D[]` — Ducts
- `PP[]` — Pipes
- `PF[]` — Pipe fittings
- `PX[]` — Plumbing fixtures
- `PV[]` — Valves
- `EL_SOCKETS[]`, `EL_DBS[]`, `EL_CIRCUITS[]` — Electrical elements
- `LV_DEVICES[]` — Low voltage / FAS devices
- `GAS_PIPES[]`, `VESDA_CONDUITS[]` — Gas/VESDA elements
- `ANNOTATIONS[]`, `EL_ANNOTATIONS[]` — Annotation systems

### Architecture Arrays
- `ARCH_WALLS[]`, `ARCH_DOORS[]`, `ARCH_WINDOWS[]` — Architectural elements
- `ARCH_FLOORS[]`, `ARCH_CEILINGS[]`, `ARCH_ROOFS[]` — Floor/ceiling/roof
- `ARCH_STAIRS[]`, `ARCH_OPENINGS[]`, `ARCH_FALSECEILS[]` — Other architecture
- `ARCH_PAINT_AREAS[]`, `ARCH_SURFACES[]` — Surface/area elements

### SVG Viewport
- `_svgMode` — boolean, master toggle for SVG rendering
- `_svgDirty` — object tracking which layers need redraw
- `_svgLayers` — array of layer IDs (grid, bg, arch, zones, areas, plumb, fire, hvac, elec, fas, gas, annot)

### 3D Viewer
- `_3d_scene`, `_3d_camera`, `_3d_renderer`, `_3d_controls` — Three.js objects
- `open3DView()`, `close3DView()` — Entry points

### PDF Layout Wizard
- `PL_MODE` — boolean, wizard active
- `PL_STEP` — number (1=Extract, 2=Select+Classify, 3=Configure, 4=Done)
- `PL_VECTORS[]`, `PL_WALLS[]` — Extracted/classified wall data

### Voice Commands
- `VOICE` — main voice controller object
- `VOICE_COMMANDS[]` — array of 100+ command definitions with phrases/actions

## Engineering Standards Referenced
- **Electrical**: IS 1293 (Indian sockets), IEC 62680 (USB)
- **Fire Alarm**: NBC 2016 Part 4, NFPA 72, IS 2189, EN 54, BS 5839
- **Fire Suppression**: NFPA 2001, ISO 14520, IS 15493, EN 15004
- **HVAC**: VRF databases (Daikin, Mitsubishi, Toshiba)
- **Plumbing**: Indian plumbing codes, pipe materials (uPVC, CPVC, PPR, GI, CI, etc.)

## Architecture Patterns
- All modules use global scope (TypeScript compiled with `"module": "none"`)
- Cross-module variables use defensive `if(typeof X==='undefined') var X=...` pattern
- Global type declarations centralized in `globals.d.ts`
- Canvas drawing uses immediate-mode rendering (no virtual DOM)
- Right-click context menus for element operations
- Modal popups for property editing
- Tab system for multiple canvas views
- Revit-inspired UI concepts (connectors, section cuts, schedules)

## Development Notes
- **TypeScript** — source files are `.ts`, compiled output goes to `dist/`
- **No frameworks** — vanilla TypeScript/JS with global scope
- **No tests** — manual testing only (see Smoke-Test Checklist below)
- **No CI/CD** — no GitHub Actions or automated pipelines
- **Strict mode OFF** — TypeScript strict checks disabled for legacy compatibility
- CSS uses heavily abbreviated class names (see CSS Class Reference below)
- Large files — consider splitting further if adding features
- `window.onerror` shows red toast notification + triggers auto-save
- `draw()` is wrapped in try-catch — errors show toast + auto-save instead of freezing canvas
- `buildProjectData()` is the single source of truth for save data fields

## Common Tasks
- **Add new socket type**: Add entry to `SOCKET_DB` in `electrical.ts`
- **Add pipe system**: Add to `PIPE_SYS` object, update `PIPE_MAT` in `hvac.ts`
- **Add VRF model**: Add to `VRF_IDU_DB` in `hvac.ts`
- **Add FAS device**: Add coverage rule to `FAS_COVERAGE_RULES` in `lv-fas.ts`
- **Add voice command**: Add to `VOICE_COMMANDS` array in `voice.ts`
- **Export features**: Modify functions in `ui.ts` (PDF/Excel/JSON), `svg-export.ts` (SVG), `dxf-export.ts` (DXF)
- **Canvas drawing**: Modify `draw()` and related functions in `core.ts`
- **Add save field**: Add to `buildProjectData()` in `core.ts` (both save & auto-save use it)
- **Add 3D element**: Modify `_3d_buildScene()` in `three-view.ts`
- **Add SVG layer**: Update `_svgLayers` and rendering in `svg-viewport.ts`
- **Modify PDF wall extraction**: Update `pdf-layout.ts` wizard steps
- **Add auto-layout rule**: Modify `hvac-autolayout.ts`

## Smoke-Test Checklist
After any code change, compile (`npm run build`) then verify in the browser (DevTools console open):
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
