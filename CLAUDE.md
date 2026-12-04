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
Sources are the **`.ts` files at the repo root** (plain JavaScript with
`// @ts-nocheck` — TypeScript is used only as a bundler/transpiler). They compile
with `tsc` to `dist/*.js`, and `index.html` loads **`dist/*.js`**, not the root
files. The root `*.js` files are legacy pre-TypeScript copies that nothing loads;
`dist/index.html` is a stale copy and is likewise unused.

```
index.html          — Main HTML; loads dist/*.js  (the real entry point)
style.css           — External stylesheet
core.ts             — Canvas engine, drawing, input handlers, annotations
ui.ts               — Project manager, export, save/load, BOQ, reports
electrical.ts       — Sockets, circuits, raceways, cable trays, DBs
plumbing.ts         — Pipes, fittings, fire protection, valves, sprinklers
hvac.ts             — Ducts, terminals, VRF/VRV, fans, HVAC calcs
hvac-autolayout.ts  — Duct auto-routing wizard + in-duct airflow simulation
lv-fas.ts           — Fire alarm system, FAS coverage, LV auto-loop
gas-vesda.ts        — Gas suppression piping, VESDA/HSSD conduits
jetfan-sim.ts       — Car park jet fan (impulse) ventilation simulation
pdf-layout.ts       — PDF-to-layout wizard
svg-export.ts / dxf-export.ts / svg-viewport.ts / three-view.ts / voice.ts
```

## Script Load Order (Critical)
Scripts load in this order in index.html (all from `dist/`):
1. Vendor libraries (jsPDF, xlsx, pdf.js, three.js, dxf-parser) from `vendor/`
2. `core.js` — canvas, globals, `draw()`, event handlers, save/load
3. `hvac.js`, `hvac-autolayout.js`, `pdf-layout.js`
4. `electrical.js`, `plumbing.js`
5. `ui.js` — UI, project manager, export (uses all modules)
6. `lv-fas.js`, `gas-vesda.js`, `jetfan-sim.js`
7. `svg-export.js`, `svg-viewport.js`, `dxf-export.js`, `voice.js`, `three-view.js`

Each module is self-contained and hooks into core via `if(typeof fn==='function')`
guards, so load order between the leaf modules is not critical — but `core.js`
must come first and `ui.js` must come after the discipline modules.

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
- `JF_ZONES[]`, `JF_FANS[]`, `JF_VENTS[]`, `JF_SOURCES[]`, `JF_OBST[]` — Jet fan ventilation
- `JF_GRID`, `JF_RESULT` — Solved airflow field and the metrics/compliance result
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
- **Build step**: edit the `.ts` files, then run `npm run build` (`tsc`) to emit
  `dist/*.js`. `npm run watch` rebuilds on save. The repo has pre-existing type
  errors in `hvac.ts`/`ui.ts` etc.; `noEmitOnError` is false so they do not block
  emit — ignore them, but do not add new ones.
- **Both `dist/` and the sources are committed**, so always commit the rebuilt
  `dist/*.js` alongside a `.ts` change or the app will not pick it up.
- **Dependencies** are vendored under `vendor/`; `node_modules` is only for `tsc`
  and electron-builder.
- **No tests** — manual testing only
- CSS uses heavily abbreviated class names (see CSS Class Reference below)
- Large files — consider splitting further if adding features
- `window.onerror` shows red toast notification + triggers auto-save
- `draw()` is wrapped in try-catch — errors show toast + auto-save instead of freezing canvas
- `buildProjectData()` is the single source of truth for save data fields

## How to Run
Open `index.html` in a modern browser (Chrome/Edge recommended). A project-manager
splash appears first — click **Start Drawing** to reach the canvas.

## Common Tasks
- **Add new socket type**: Add entry to `SOCKET_DB` in `electrical.js`
- **Add pipe system**: Add to `PIPE_SYS` object, update `PIPE_MAT` in `hvac.js`
- **Add VRF model**: Add to `VRF_IDU_DB` in `hvac.js`
- **Add FAS device**: Add coverage rule to `FAS_COVERAGE_RULES` in `lv-fas.ts`
- **Add jet fan model**: Add to `JF_FAN_DB` in `jetfan-sim.ts` (nozzle diameter,
  outlet velocity and kW only — flow, thrust and throw are derived)
- **Change a ventilation code limit**: Edit `JF_STD` in `jetfan-sim.ts`, or change
  it live in the Jet Fan panel (every criterion is editable in the UI)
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


## Jet Fan Ventilation Simulation (`jetfan-sim.ts`)

Car park impulse ventilation (IVS) analysis. Toolbar button **➤ Jet Fan Sim**
(`tbJetFan`) opens the docked panel `#jfPanel`.

### Workflow
Draw zone → auto-size vents → auto-place fans → add CO/fire sources → Run.

### Solver — three stages, steady state, 2D plan view
1. **Jet momentum superposition** (`jfSolveJets`). Turbulent round jet: potential
   core of 6.2·d₀, then centreline decay `v = v₀·K·d₀/s` with K = 6.2 free or
   7.0 ceiling-attached (Coandă), Gaussian radial profile of half-width 0.107·s
   (free) or 0.080·s (attached), plus an inlet sink behind each fan. Fans are
   superposed **by momentum, not velocity**, so opposed fans cancel and co-linear
   fans add as √2·v.
2. **Mass conservation** (`jfProject`). Red-black SOR projection on the
   **staggered face** fluxes, not the cell-centred field — projecting cell
   velocities leaves a residual divergence that later acts as a spurious source
   in the transport solve. `jfBalanceSources` first distributes any extract/supply
   imbalance as perimeter infiltration, because the Neumann Poisson problem has no
   solution unless the sources sum to zero.
3. **Scalar transport** (`jfSolveScalar`). Steady-state finite-volume upwind
   advection–diffusion by red-black Gauss-Seidel. **Not** an explicit time march:
   the CFL limit is set by the ~20 m/s nozzle jet while the zone takes several
   hundred seconds to flush, so marching cannot reach steady state in a usable
   number of steps. Mass balance closes to ~99.9 %, reported in the UI as a
   self-check.

### Key engineering points (do not "simplify" these away)
- `jfTamb()` exists because `JF_CFG.tAmb||35` silently converts a 0 °C design
  ambient to 35 °C.
- The codes' **sweep velocity** (1 m/s) is a fan-**induced local** velocity, not
  the ventilation throughput Q/A — at 6 ACH over a 40 m car park Q/A is only
  0.07 m/s. The compliance row uses the local field.
- **Thrust** is sized against the *design velocity* (Kennedy critical velocity in
  fire mode, the code sweep velocity otherwise), not against throughput friction,
  which is milli-pascals and would always show a huge false margin.
- Smoke is solved as **soot mass**, then converted to visibility via
  `S = 3/(Km·C)` with Km = 8700 m²/kg. The fire plume is excluded from the
  visibility statistic (`JF_CFG.plumeExcl`) and the row is marked `info:true` so
  it does not gate the pass/fail — a depth-averaged 2D field cannot demonstrate
  tenability.
- Rows flagged `info:true` are reported but excluded from the standard's overall
  pass.

### Core hooks (8, all guarded by `typeof`)
`jfHandleClick` (mousedown), `jfHandleDblClick` (dblclick, closes a zone polygon),
`jfHandleKey` (keydown: Enter closes a zone, `[`/`]` rotate a fan), `jfDrawField`
(in `draw()`, below the MEP elements), `jfDrawOverlay` (in `draw()`, above them),
`jfCancel` (in `cancelAllModes`), `jfSerialize`/`jfDeserialize` (the `JETFAN` key
in `buildProjectData()`/`loadProject()`).

### Standards
`JF_STD` holds NBC 2016 + IS, ASHRAE 62.1 / ACGIH, EN 12101-3 / BS 7346-7 and
SCDF / Dubai Civil Defence. **Every value is editable in the panel** and must be
confirmed against the project DBR and the AHJ — car park ACH and CO limits vary
by jurisdiction and revision. Fan data in `JF_FAN_DB` is indicative of the product
class named and must be replaced with certified manufacturer data.
