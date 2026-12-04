// @ts-nocheck
// ═══════════════════════════════════════════════════════════════════════════════
// JET FAN VENTILATION SIMULATION — MEP Design Studio
// Developed by MAARS TECH ENGINEERS, 116, Damji Shamji Udhyog Bhavan
// Veera Desai Road, Andheri (W), Mumbai 400053
// ═══════════════════════════════════════════════════════════════════════════════
// Impulse Ventilation System (IVS) analysis for enclosed/basement car parks.
//
// SOLVER — 2D plan-view, steady state, three stages:
//   1. Jet momentum superposition  — turbulent round free-jet / ceiling wall-jet
//      centreline decay with Gaussian radial profile, potential core, Coanda
//      attachment, and inlet entrainment behind each fan.
//   2. Mass-conservation projection — Jacobi-relaxed pressure projection on the
//      masked zone grid with vent mass sources/sinks and zero-normal-flow walls.
//      This is what produces recirculation and lee-side eddies.
//   3. Scalar transport — explicit upwind advection + turbulent diffusion of CO
//      (or smoke obscuration) to steady state, with vent sources/sinks.
//
// This is an engineering screening tool, NOT a substitute for a 3D CFD study
// where the AHJ requires one (SCDF / DCD / BS 7346-7 performance route).
// Every criterion in JF_STD is editable — confirm against the project DBR.
// ═══════════════════════════════════════════════════════════════════════════════
// ─── GLOBALS ─────────────────────────────────────────────────────────────────
if (typeof JF_ZONES === 'undefined')
    var JF_ZONES = []; // ventilation zones
if (typeof JF_FANS === 'undefined')
    var JF_FANS = []; // jet fans
if (typeof JF_VENTS === 'undefined')
    var JF_VENTS = []; // supply / extract openings
if (typeof JF_SOURCES === 'undefined')
    var JF_SOURCES = []; // CO / fire sources
if (typeof JF_OBST === 'undefined')
    var JF_OBST = []; // columns / ramps / blockages
if (typeof JF_MODE === 'undefined')
    var JF_MODE = false; // panel open
if (typeof JF_TOOL === 'undefined')
    var JF_TOOL = null; // active placement tool
if (typeof JF_SEL_ZONE === 'undefined')
    var JF_SEL_ZONE = null;
if (typeof JF_GRID === 'undefined')
    var JF_GRID = null; // computed field
if (typeof JF_RESULT === 'undefined')
    var JF_RESULT = null; // metrics + compliance
if (typeof JF_SEL === 'undefined')
    var JF_SEL = null; // selected fan/vent/source
var _jfPts = []; // polygon being drawn
var _jfAnimId = null;
var _jfAnimT = 0;
var _jfParticles = [];
var _jfFieldCanvas = null; // offscreen raster of the scalar field
var _jfCtr = { zone: 1, fan: 1, vent: 1, src: 1, obst: 1 };
var _jfSolving = false;
// ─── DISPLAY STATE ───────────────────────────────────────────────────────────
if (typeof JF_VIEW === 'undefined')
    var JF_VIEW = {
        velocity: true, // velocity colour field
        streamlines: true, // animated particle traces
        vectors: false, // static vector arrows
        conc: false, // CO / smoke concentration field
        dead: true, // dead-zone hatching
        coverage: false, // sweep-coverage mask
        legend: true,
        labels: true
    };
// ─── SOLVER CONFIG ───────────────────────────────────────────────────────────
if (typeof JF_CFG === 'undefined')
    var JF_CFG = {
        cell: 0.50, // grid cell size (m)
        maxCells: 90000, // hard cap — auto-coarsens the grid above this
        coanda: true, // ceiling (Coanda) attachment — jet fans are ceiling slung
        projIter: 80, // pressure-projection Jacobi iterations
        scalarSteps: 6000, // max Gauss-Seidel sweeps for the transport solve
        plumeExcl: 5.0, // radius around a fire source excluded from the
        // visibility statistic (m) — tenability is assessed on
        // escape routes, not inside the fire plume
        diffusivity: 0.08, // turbulent diffusivity (m2/s)
        instEff: 0.80, // thrust installation efficiency (ceiling proximity, grilles)
        tAmb: 35, // ambient temperature (degC)
        rho: 1.165, // air density at tAmb (kg/m3) — recomputed on solve
        frictionLambda: 0.030, // Darcy friction factor, bare concrete soffit
        entryLoss: 1.5, // entry + exit loss coefficient (sum zeta)
        deadVel: 0.25, // dead-zone velocity threshold (m/s)
        deadMinArea: 4.0, // ignore dead patches smaller than this (m2)
        visCrit: 10, // escape-route visibility criterion (m) for the smoke scenario
        spacingFactor: 0.35, // jet fan centres as a fraction of the certified throw
        scenario: 'pollution', // 'pollution' | 'smoke'
        fireMW: 4.0, // design fire size (MW) — BS 7346-7: 4 MW sprinklered
        fireGrade: 0, // ramp gradient at the fire (%) for Kennedy Kg
        stds: { nbc: true, ashrae: true, en12101: true, scdf: true }
    };
// ═══════════════════════════════════════════════════════════════════════════════
// JET FAN PRODUCT DATABASE
// Nozzle area, outlet velocity, volume flow and thrust are kept internally
// consistent:  A = pi d^2/4,  Q = A*v0,  T = rho*Q*v0 = rho*A*v0^2.
// Throw is the distance at which the centreline decays to 1.0 m/s.
// Values are indicative of the product classes named — ALWAYS replace with the
// selected manufacturer's certified data before issuing a design.
// ═══════════════════════════════════════════════════════════════════════════════
if (typeof JF_FAN_DB === 'undefined')
    var JF_FAN_DB = {
        JF250_UNI: { lb: 'Jet Fan 250 Unidirectional', mfr: 'Kruger IJC / Systemair AJR class', dia: 250, kW: 0.37, v0: 16.0, rev: false, dB: 62, cls: 'F300 2h', rate: 28000 },
        JF315_UNI: { lb: 'Jet Fan 315 Unidirectional', mfr: 'Kruger IJC-N class', dia: 315, kW: 0.55, v0: 18.0, rev: false, dB: 65, cls: 'F300 2h', rate: 34000 },
        JF315_REV: { lb: 'Jet Fan 315 Reversible', mfr: 'Kruger IJM-N class', dia: 315, kW: 0.75, v0: 18.0, rev: true, dB: 66, cls: 'F300 2h', rate: 42000 },
        JF400_UNI: { lb: 'Jet Fan 400 Unidirectional', mfr: 'Systemair AJ8 / Colt Cyclone class', dia: 400, kW: 1.10, v0: 19.5, rev: false, dB: 69, cls: 'F300 2h', rate: 48000 },
        JF400_REV: { lb: 'Jet Fan 400 Reversible', mfr: 'Flakt Woods JM Aerofoil class', dia: 400, kW: 1.50, v0: 20.0, rev: true, dB: 70, cls: 'F300 2h', rate: 56000 },
        JF400_HI: { lb: 'Jet Fan 400 High Thrust', mfr: 'Kruger IJB class', dia: 400, kW: 2.20, v0: 24.0, rev: false, dB: 74, cls: 'F400 2h', rate: 64000 },
        JF500_UNI: { lb: 'Jet Fan 500 Unidirectional', mfr: 'Nicotra / Flowtech class', dia: 500, kW: 3.00, v0: 22.0, rev: false, dB: 75, cls: 'F300 2h', rate: 78000 },
        JF500_HI: { lb: 'Jet Fan 500 High Thrust', mfr: 'Colt Jetstream class', dia: 500, kW: 4.00, v0: 25.0, rev: true, dB: 78, cls: 'F400 2h', rate: 96000 },
        JF630_TUN: { lb: 'Jet Fan 630 Tunnel Duty', mfr: 'Flakt Woods / Zitron class', dia: 630, kW: 7.50, v0: 28.0, rev: true, dB: 83, cls: 'F400 2h', rate: 148000 },
        NOZ_IND: { lb: 'Induction Nozzle (ducted)', mfr: 'COSMOS jet nozzle class', dia: 200, kW: 0.00, v0: 20.0, rev: false, dB: 55, cls: 'n/a', rate: 9000 }
    };
// Derived fan performance — single source of truth for area, flow and thrust.
function jfFanPerf(model, rho) {
    var m = JF_FAN_DB[model] || JF_FAN_DB.JF400_UNI;
    rho = rho || JF_CFG.rho || 1.165;
    var d = m.dia / 1000;
    var A = Math.PI * d * d / 4;
    var Q = A * m.v0; // m3/s
    var T = rho * A * m.v0 * m.v0; // N  (= rho*Q*v0)
    // Throw to 1.0 m/s on the centreline, from the decay law used by the solver
    var K = JF_CFG.coanda ? 7.0 : 6.2;
    var thr = K * d * m.v0 / 1.0;
    return { def: m, dia: m.dia, d: d, A: A, Q: Q, Qcmh: Q * 3600, v0: m.v0, T: T, kW: m.kW,
        thrw: thr, dB: m.dB, rev: m.rev, cls: m.cls, lb: m.lb, mfr: m.mfr, rate: m.rate };
}
// ═══════════════════════════════════════════════════════════════════════════════
// STANDARDS / ACCEPTANCE CRITERIA
// Editable in the panel. `note` carries the clause reference; VERIFY each value
// against the project DBR and the Authority Having Jurisdiction — Indian and
// Gulf AHJ requirements in particular vary between projects and revisions.
// ═══════════════════════════════════════════════════════════════════════════════
if (typeof JF_STD === 'undefined')
    var JF_STD = {
        nbc: {
            name: 'NBC 2016 (India) + IS codes',
            ref: 'NBC 2016 Part 4 Fire & Life Safety / Part 8 Building Services',
            achNormal: 6, // ACH, normal (pollution) operation
            achSmoke: 12, // ACH, smoke extraction / fire condition
            sweepVel: 0.50, // m/s minimum sweep velocity over occupied area
            coAvg: 50, // ppm, 8-h TWA used by Indian practice (IS 10500 road tunnels)
            visCrit: 10, // m, escape-route visibility under the smoke scenario
            coPeak: 100, // ppm short-term peak
            maxDead: 5, // % of zone area allowed to be stagnant
            note: 'NBC 2016 basement car park mechanical ventilation. Confirm ACH and CO limits against the project DBR and the local fire authority — values differ by occupancy and basement level.'
        },
        ashrae: {
            name: 'ASHRAE 62.1 / ACGIH CO',
            ref: 'ASHRAE 62.1 Table 6-4 (enclosed parking garage); ACGIH TLV; NIOSH',
            rateLs: 0.75, // L/s per m2 of floor area
            achNormal: 0, // derived from rateLs at solve time
            achSmoke: 0,
            sweepVel: 0.50,
            coAvg: 25, // ACGIH TLV-TWA 8 h
            visCrit: 10, // m
            coPeak: 200, // NIOSH ceiling
            maxDead: 5,
            note: 'ASHRAE 62.1 enclosed parking garage 0.75 L/s per m2 (0.15 cfm/sq.ft). CO limits are ACGIH TLV-TWA 25 ppm (8 h) and the NIOSH 200 ppm ceiling.'
        },
        en12101: {
            name: 'EN 12101-3 / BS 7346-7',
            ref: 'BS 7346-7 car park smoke control; EN 12101-3 powered smoke exhaust ventilators',
            achNormal: 6,
            achSmoke: 10, // BS 7346-7 smoke clearance
            sweepVel: 1.00, // m/s mean for smoke clearance / smoke-free access
            coAvg: 30,
            coPeak: 100,
            visCrit: 10, // m, BS 7346-7 smoke-free access route
            maxDead: 2, // smoke control route is far less tolerant of stagnation
            maxFanSpacing: 0, // 0 = derive from fan throw
            note: 'BS 7346-7 smoke clearance 10 ACH; jet fan spacing not to exceed the certified throw; EN 12101-3 fan class F300/F400 required for the fire duty. The performance route normally requires CFD substantiation.'
        },
        scdf: {
            name: 'SCDF / Dubai Civil Defence (IVS)',
            ref: 'SCDF Fire Code car park ventilation; UAE Fire & Life Safety Code',
            achNormal: 6,
            achSmoke: 10,
            sweepVel: 1.00,
            coAvg: 30,
            coPeak: 100,
            visCrit: 10, // m
            maxDead: 2,
            note: 'Impulse ventilation in these jurisdictions is an engineered (performance-based) solution — a full 3D CFD submission signed by a registered professional is normally mandatory. This 2D screening does not discharge that obligation.'
        }
    };
// ─── CO EMISSION SOURCE TYPES ────────────────────────────────────────────────
// CO emission in g/s per source. Cold-start manoeuvring dominates car park CO.
// CO emission in g/s per vehicle; `smoke` is soot mass generation in g/s at the
// nominal 4 MW car fire, scaled linearly with JF_CFG.fireMW by the solver.
// Soot basis: 4 MW / 30 MJ/kg = 0.133 kg/s fuel at a 0.10 kg/kg soot yield.
if (typeof JF_SRC_DB === 'undefined')
    var JF_SRC_DB = {
        CAR_COLD: { lb: 'Car — cold start / manoeuvring', co: 0.0130, smoke: 0, col: '#FB8C00', note: 'Petrol car, cold start, low-speed manoeuvre' },
        CAR_IDLE: { lb: 'Car — idling', co: 0.0060, smoke: 0, col: '#FFB300', note: 'Petrol car at idle' },
        CAR_CRUISE: { lb: 'Car — moving on aisle', co: 0.0035, smoke: 0, col: '#FDD835', note: 'Petrol car, 10 km/h aisle speed' },
        RAMP_QUEUE: { lb: 'Ramp queue (5 cars)', co: 0.0450, smoke: 0, col: '#E65100', note: 'Queue of five cars at a ramp / barrier' },
        BUS_DIESEL: { lb: 'Bus / LCV — diesel', co: 0.0110, smoke: 0.50, col: '#6D4C41', note: 'Diesel LCV, low CO but visible smoke' },
        FIRE_CAR: { lb: 'Design fire — car (smoke scenario)', co: 0.0, smoke: 13.30, col: '#D32F2F', note: '4 MW car fire, 0.10 kg/kg soot yield = 13.3 g/s of soot' }
    };
// ═══════════════════════════════════════════════════════════════════════════════
// GEOMETRY HELPERS  (world units = pixels;  1 m = ppm px)
// ═══════════════════════════════════════════════════════════════════════════════
function jfM2px(m) { return m * ppm; }
function jfPx2m(px) { return px / ppm; }
function jfPolyArea(pts) {
    var a = 0;
    for (var i = 0, n = pts.length; i < n; i++) {
        var j = (i + 1) % n;
        a += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
    }
    return a / 2;
}
function jfPolyAreaM2(pts) { return Math.abs(jfPolyArea(pts)) / (ppm * ppm); }
function jfPolyPerimM(pts) {
    var p = 0;
    for (var i = 0, n = pts.length; i < n; i++) {
        var j = (i + 1) % n;
        p += Math.hypot(pts[j].x - pts[i].x, pts[j].y - pts[i].y);
    }
    return p / ppm;
}
function jfPolyBBox(pts) {
    var x0 = 1e18, y0 = 1e18, x1 = -1e18, y1 = -1e18;
    pts.forEach(function (p) { if (p.x < x0)
        x0 = p.x; if (p.y < y0)
        y0 = p.y; if (p.x > x1)
        x1 = p.x; if (p.y > y1)
        y1 = p.y; });
    return { x0: x0, y0: y0, x1: x1, y1: y1, w: x1 - x0, h: y1 - y0 };
}
function jfPtInPoly(x, y, pts) {
    var inside = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        var xi = pts[i].x, yi = pts[i].y, xj = pts[j].x, yj = pts[j].y;
        if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-9) + xi))
            inside = !inside;
    }
    return inside;
}
function jfPolyCentroid(pts) {
    var a = jfPolyArea(pts);
    if (Math.abs(a) < 1e-9) {
        var sx = 0, sy = 0;
        pts.forEach(function (p) { sx += p.x; sy += p.y; });
        return { x: sx / pts.length, y: sy / pts.length };
    }
    var cx2 = 0, cy2 = 0;
    for (var i = 0, n = pts.length; i < n; i++) {
        var j = (i + 1) % n;
        var f = pts[i].x * pts[j].y - pts[j].x * pts[i].y;
        cx2 += (pts[i].x + pts[j].x) * f;
        cy2 += (pts[i].y + pts[j].y) * f;
    }
    return { x: cx2 / (6 * a), y: cy2 / (6 * a) };
}
// Shortest distance from a point to a polygon edge, in world px
function jfDistToPoly(x, y, pts) {
    var best = 1e18;
    for (var i = 0, n = pts.length; i < n; i++) {
        var j = (i + 1) % n, ax = pts[i].x, ay = pts[i].y, bx = pts[j].x, by = pts[j].y;
        var dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
        var t = L2 > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2)) : 0;
        var d = Math.hypot(x - (ax + t * dx), y - (ay + t * dy));
        if (d < best)
            best = d;
    }
    return best;
}
// ═══════════════════════════════════════════════════════════════════════════════
// STAGE 0 — GRID CONSTRUCTION
// ═══════════════════════════════════════════════════════════════════════════════
function jfBuildGrid(z) {
    var bb = jfPolyBBox(z.pts);
    var wM = bb.w / ppm, hM = bb.h / ppm;
    var cell = Math.max(0.1, JF_CFG.cell);
    // Auto-coarsen so the solve stays interactive
    var nx = Math.ceil(wM / cell), ny = Math.ceil(hM / cell);
    var guard = 0;
    while (nx * ny > JF_CFG.maxCells && guard++ < 12) {
        cell *= 1.25;
        nx = Math.ceil(wM / cell);
        ny = Math.ceil(hM / cell);
    }
    nx = Math.max(4, nx);
    ny = Math.max(4, ny);
    var n = nx * ny;
    var g = {
        zoneId: z.id, cell: cell, nx: nx, ny: ny, n: n,
        ox: bb.x0, oy: bb.y0, // grid origin in world px
        H: z.ceilH || 2.4, // clear height (m)
        mask: new Uint8Array(n), // 1 = air cell
        u: new Float32Array(n), v: new Float32Array(n), // velocity (m/s)
        mag: new Float32Array(n),
        forced: new Uint8Array(n), // nozzle cells — velocity re-imposed after projection
        src: new Float32Array(n), // vent mass source (1/s)  -> divergence target
        conc: new Float32Array(n), // scalar (mg/m3 for CO, 0..1 obscuration for smoke)
        dead: new Int32Array(n), // dead-zone component id, 0 = none
        areaCell: cell * cell
    };
    // Mask: cell centre inside the zone polygon and outside every obstacle
    for (var j = 0; j < ny; j++)
        for (var i = 0; i < nx; i++) {
            var wx = bb.x0 + (i + 0.5) * cell * ppm, wy = bb.y0 + (j + 0.5) * cell * ppm;
            var ok = jfPtInPoly(wx, wy, z.pts) ? 1 : 0;
            if (ok)
                for (var k = 0; k < JF_OBST.length; k++) {
                    var o = JF_OBST[k];
                    if (o.zoneId !== z.id)
                        continue;
                    if (o.shape === 'circle') {
                        if (Math.hypot(wx - o.x, wy - o.y) <= jfM2px(o.r || 0.3))
                            ok = 0;
                    }
                    else {
                        var hw = jfM2px((o.w || 0.6) / 2), hh = jfM2px((o.h || 0.6) / 2);
                        if (wx >= o.x - hw && wx <= o.x + hw && wy >= o.y - hh && wy <= o.y + hh)
                            ok = 0;
                    }
                    if (!ok)
                        break;
                }
            g.mask[j * nx + i] = ok;
        }
    g.cellsAir = 0;
    for (var q = 0; q < n; q++)
        if (g.mask[q])
            g.cellsAir++;
    g.areaM2 = g.cellsAir * g.areaCell;
    g.volM3 = g.areaM2 * g.H;
    return g;
}
// Grid index of a world point, or -1
function jfCellAt(g, wx, wy) {
    var i = Math.floor((wx - g.ox) / (g.cell * ppm)), j = Math.floor((wy - g.oy) / (g.cell * ppm));
    if (i < 0 || j < 0 || i >= g.nx || j >= g.ny)
        return -1;
    return j * g.nx + i;
}
// Cell centre in metres, relative to the grid origin
function jfCellXYm(g, idx) {
    var i = idx % g.nx, j = (idx - i) / g.nx;
    return { x: (i + 0.5) * g.cell, y: (j + 0.5) * g.cell };
}
// A world point in grid metres
function jfWorldToM(g, wx, wy) { return { x: (wx - g.ox) / ppm, y: (wy - g.oy) / ppm }; }
// ═══════════════════════════════════════════════════════════════════════════════
// STAGE 1 — JET MOMENTUM SUPERPOSITION
//
// Round turbulent jet, centreline decay (Albertson / Rajaratnam):
//     v_c(s) = v0                      for s <= potential core length  sc = 6.2 d0
//     v_c(s) = v0 * K * d0 / s         for s >  sc
// with K = 6.2 for a free jet and K = 7.0 for a ceiling-attached (Coanda) wall
// jet, which decays more slowly because entrainment is cut off on one side.
//
// Radial profile is Gaussian with half-velocity half-width
//     b(s) = max(0.5 d0, c*s),   c = 0.107 free / 0.080 wall-attached
//
// Behind the fan the inlet acts as a sink in a slab of height H:
//     v_in(r) = Q / (2*pi*r*H)
//
// Superposition is by MOMENTUM, not velocity: two opposed equal jets must
// cancel, and two co-linear jets must add as sqrt(2)*v, not 2*v.
// ═══════════════════════════════════════════════════════════════════════════════
function jfSolveJets(g, z) {
    var n = g.n, nx = g.nx, cell = g.cell, H = g.H;
    var mx = new Float32Array(n), my = new Float32Array(n);
    var fans = JF_FANS.filter(function (f) { return f.zoneId === z.id && f.mode !== 'off'; });
    var K = JF_CFG.coanda ? 7.0 : 6.2;
    var cSpread = JF_CFG.coanda ? 0.080 : 0.107;
    fans.forEach(function (f) {
        var perf = jfFanPerf(f.model, JF_CFG.rho);
        // Smoke scenario honours the per-fan smoke-mode direction (reversibles flip)
        var angDeg = f.ang || 0;
        if (JF_CFG.scenario === 'smoke' && f.smokeRev && perf.rev)
            angDeg += 180;
        var a = angDeg * Math.PI / 180;
        var dx = Math.cos(a), dy = Math.sin(a);
        var fp = jfWorldToM(g, f.x, f.y);
        var d0 = perf.d, v0 = perf.v0, Q = perf.Q;
        var sc = 6.2 * d0;
        var reach = perf.thrw * 1.6; // influence cut-off
        var sideReach = Math.max(3 * d0, cSpread * reach * 3.2);
        f._perf = perf;
        for (var idx = 0; idx < n; idx++) {
            if (!g.mask[idx])
                continue;
            // Cell centre in grid metres, computed inline — jfCellXYm would allocate
            // an object for every cell of every fan.
            var ci = idx % nx, cj = (idx - ci) / nx;
            var rx = (ci + 0.5) * cell - fp.x, ry = (cj + 0.5) * cell - fp.y;
            var s = rx * dx + ry * dy; // axial distance
            var cr = rx * dy - ry * dx; // signed lateral offset
            var r = Math.abs(cr);
            if (s >= 0) {
                if (s > reach || r > sideReach)
                    continue;
                var se = Math.max(s, 0.05);
                var vc = se <= sc ? v0 : v0 * K * d0 / se;
                var b = Math.max(0.5 * d0, cSpread * se);
                var vm = vc * Math.exp(-0.6931 * (r / b) * (r / b));
                if (vm < 0.01)
                    continue;
                if (vm > v0)
                    vm = v0;
                // Mild radial divergence so the jet visibly spreads
                var spread = Math.min(0.35, cSpread * 2.2);
                var lx = dy, ly = -dx; // lateral unit (sign from cr)
                var sgn = cr >= 0 ? 1 : -1;
                var ux = dx + lx * sgn * spread * Math.min(1, r / Math.max(b, 1e-6));
                var uy = dy + ly * sgn * spread * Math.min(1, r / Math.max(b, 1e-6));
                var ul = Math.hypot(ux, uy) || 1;
                ux /= ul;
                uy /= ul;
                mx[idx] += ux * vm * vm;
                my[idx] += uy * vm * vm;
                // Nozzle cells: hold the discharge velocity through the projection
                if (s <= Math.max(cell, 1.5 * d0) && r <= Math.max(cell * 0.75, 0.6 * d0)) {
                    g.forced[idx] = 1;
                    g.u[idx] = dx * v0;
                    g.v[idx] = dy * v0;
                }
            }
            else {
                // Inlet entrainment behind the fan
                var dist = Math.hypot(rx, ry);
                if (dist > reach * 0.45)
                    continue;
                var vin = Q / (2 * Math.PI * Math.max(dist, 0.5 * d0) * H);
                if (vin > 0.7 * v0)
                    vin = 0.7 * v0;
                if (vin < 0.01)
                    continue;
                var tx = -rx / Math.max(dist, 1e-6), ty = -ry / Math.max(dist, 1e-6); // toward the fan
                mx[idx] += tx * vin * vin;
                my[idx] += ty * vin * vin;
            }
        }
    });
    // ─── Vents: radial source/sink in a slab of height H, plus the mass source
    //     term the projection must satisfy.
    var vents = JF_VENTS.filter(function (w) { return w.zoneId === z.id && (w.cmh || 0) > 0; });
    vents.forEach(function (w) {
        var Q = (w.cmh || 0) / 3600; // m3/s
        var sign = w.type === 'extract' ? -1 : 1; // extract pulls in, supply pushes out
        var vp = jfWorldToM(g, w.x, w.y);
        var r0 = Math.max(0.5 * g.cell, (w.size || 1.0) / 2);
        var reach = Math.min(40, Math.sqrt(Q / (2 * Math.PI * H * 0.05))); // out to ~0.05 m/s
        for (var idx = 0; idx < n; idx++) {
            if (!g.mask[idx])
                continue;
            var ci = idx % nx, cj = (idx - ci) / nx;
            var rx = (ci + 0.5) * g.cell - vp.x, ry = (cj + 0.5) * g.cell - vp.y;
            var dist = Math.hypot(rx, ry);
            if (dist > reach)
                continue;
            var vr = Q / (2 * Math.PI * Math.max(dist, r0) * H);
            if (vr > 12)
                vr = 12;
            if (vr < 0.01)
                continue;
            var ux = rx / Math.max(dist, 1e-6), uy = ry / Math.max(dist, 1e-6);
            mx[idx] += sign * ux * vr * vr;
            my[idx] += sign * uy * vr * vr;
        }
        // Mass source placed on the vent cell (1/s of cell volume)
        var vi = jfCellAt(g, w.x, w.y);
        if (vi >= 0 && g.mask[vi]) {
            g.src[vi] += (w.type === 'extract' ? -1 : 1) * Q / (g.areaCell * H);
            w._cell = vi;
        }
        else {
            // Vent sits on a wall or outside — snap it to the nearest air cell
            var best = -1, bd = 1e18;
            for (var q = 0; q < n; q++) {
                if (!g.mask[q])
                    continue;
                var cc = jfCellXYm(g, q);
                var dd = Math.hypot(cc.x - vp.x, cc.y - vp.y);
                if (dd < bd) {
                    bd = dd;
                    best = q;
                }
            }
            if (best >= 0) {
                g.src[best] += (w.type === 'extract' ? -1 : 1) * Q / (g.areaCell * H);
                w._cell = best;
            }
        }
    });
    jfBalanceSources(g, z);
    // ─── Recover velocity from accumulated momentum
    for (var idx2 = 0; idx2 < n; idx2++) {
        if (!g.mask[idx2]) {
            g.u[idx2] = 0;
            g.v[idx2] = 0;
            continue;
        }
        if (g.forced[idx2])
            continue; // already set to the nozzle velocity
        var M = Math.hypot(mx[idx2], my[idx2]);
        if (M < 1e-9) {
            g.u[idx2] = 0;
            g.v[idx2] = 0;
            continue;
        }
        var vmag = Math.sqrt(M);
        g.u[idx2] = mx[idx2] / M * vmag;
        g.v[idx2] = my[idx2] / M * vmag;
    }
}
// ═══════════════════════════════════════════════════════════════════════════════
// SOURCE BALANCE — close the zone mass balance before projecting
//
// With no-flow walls everywhere, the Neumann Poisson problem lap(phi) = div - src
// only has a solution when the source terms sum to zero: whatever is extracted
// has to enter somewhere. A design almost always specifies less mechanical
// make-up than extract (typically 85 %), with the balance infiltrating through
// the ramp, lift lobby and leakage paths. Left unmodelled, that imbalance is
// smeared across the grid as a spurious divergence, which in turn acts as a
// distributed sink in the scalar transport and destroys the contaminant mass
// balance. So the deficit is distributed explicitly: onto the supply openings in
// proportion to their duty where some mechanical supply exists, otherwise evenly
// over the perimeter cells as boundary infiltration.
// ═══════════════════════════════════════════════════════════════════════════════
function jfBalanceSources(g, z) {
    var n = g.n, mask = g.mask, H = g.H;
    var net = 0;
    for (var q = 0; q < n; q++)
        if (mask[q])
            net += g.src[q];
    g.infiltrationCmh = 0;
    if (Math.abs(net) < 1e-12)
        return;
    // net < 0 means more is extracted than supplied: air must come in
    var needed = -net; // per-second per-cell-volume units
    var cells = [];
    if (!g.nL)
        jfBuildNeighbours(g);
    for (var q2 = 0; q2 < n; q2++) {
        if (!mask[q2])
            continue;
        // Perimeter cell: at least one face is a wall
        if (g.nL[q2] < 0 || g.nR[q2] < 0 || g.nD[q2] < 0 || g.nU[q2] < 0)
            cells.push(q2);
    }
    if (!cells.length) {
        for (var q3 = 0; q3 < n; q3++)
            if (mask[q3])
                cells.push(q3);
    }
    var per = needed / cells.length;
    for (var c = 0; c < cells.length; c++)
        g.src[cells[c]] += per;
    // Report it in the same units the user thinks in
    g.infiltrationCmh = needed * (g.areaCell * H) * 3600;
    g.infiltrationSign = needed > 0 ? 'in' : 'out';
}
// ═══════════════════════════════════════════════════════════════════════════════
// STAGE 2 — MASS CONSERVATION (pressure projection)
//   Solve  lap(phi) = div(u) - src   then  u -= grad(phi)
//   Neumann walls (phi mirrored), zero normal velocity on solid faces.
//   Jet fans add momentum but no mass, so their src is zero — the projection is
//   what closes the flow into recirculation loops.
// ═══════════════════════════════════════════════════════════════════════════════
function jfProject(g) {
    var nx = g.nx, ny = g.ny, n = g.n, h = g.cell, mask = g.mask;
    if (!g.nL)
        jfBuildNeighbours(g);
    var nL = g.nL, nR = g.nR, nD = g.nD, nU = g.nU;
    // ── Staggered (MAC) face fluxes, m/s, positive toward +x / +y ───────────────
    // Projecting the FACE field rather than the cell-centred field is what makes
    // the discrete divergence match the vent mass sources exactly. Projecting
    // cell velocities instead leaves a residual divergence that shows up later as
    // a spurious source or sink in the scalar transport, so the contaminant mass
    // balance does not close.
    var fE = new Float32Array(n), fN = new Float32Array(n);
    for (var q = 0; q < n; q++) {
        if (!mask[q]) {
            fE[q] = 0;
            fN[q] = 0;
            continue;
        }
        fE[q] = nR[q] >= 0 ? 0.5 * (g.u[q] + g.u[nR[q]]) : 0; // east face of cell q (0 at a wall)
        fN[q] = nU[q] >= 0 ? 0.5 * (g.v[q] + g.v[nU[q]]) : 0; // north face of cell q
    }
    var div = new Float32Array(n), phi = new Float32Array(n);
    var nbCount = new Uint8Array(n);
    for (var q0 = 0; q0 < n; q0++) {
        if (!mask[q0])
            continue;
        nbCount[q0] = (nL[q0] >= 0 ? 1 : 0) + (nR[q0] >= 0 ? 1 : 0) + (nD[q0] >= 0 ? 1 : 0) + (nU[q0] >= 0 ? 1 : 0);
    }
    function faceDiv(q) {
        // Outflow through the four faces, divided by the cell size
        var e = fE[q]; // +x face
        var w = (nL[q] >= 0) ? fE[nL[q]] : 0; // -x face is the east face of the left cell
        var nn = fN[q]; // +y face
        var sS = (nD[q] >= 0) ? fN[nD[q]] : 0; // -y face
        return ((e - w) + (nn - sS)) / h;
    }
    // Red-black Gauss-Seidel with over-relaxation on lap(phi) = div - src.
    // The discrete Laplacian here is exactly the divergence of the gradient that
    // is then subtracted from the faces, so convergence gives exact conservation.
    var omega = 1.85;
    var iters = Math.max(40, (JF_CFG.projIter | 0) * 8);
    var maxRes = 0;
    for (var k = 0; k < iters; k++) {
        for (var q1 = 0; q1 < n; q1++)
            div[q1] = mask[q1] ? (faceDiv(q1) - g.src[q1]) : 0;
        maxRes = 0;
        for (var q6 = 0; q6 < n; q6++) {
            if (mask[q6]) {
                var a = div[q6];
                if (a < 0)
                    a = -a;
                if (a > maxRes)
                    maxRes = a;
            }
        }
        if (maxRes < 1e-7 && k > 2)
            break;
        // One multi-sweep Poisson solve per outer pass
        for (var sw = 0; sw < 12; sw++) {
            var dphi = 0;
            for (var colour = 0; colour < 2; colour++) {
                for (var j = 0; j < ny; j++) {
                    for (var i = ((j + colour) & 1); i < nx; i += 2) {
                        var q3 = j * nx + i;
                        if (!mask[q3])
                            continue;
                        var cnt = nbCount[q3];
                        if (!cnt)
                            continue;
                        var c0 = phi[q3];
                        var sm = (nL[q3] >= 0 ? phi[nL[q3]] : 0) + (nR[q3] >= 0 ? phi[nR[q3]] : 0) +
                            (nD[q3] >= 0 ? phi[nD[q3]] : 0) + (nU[q3] >= 0 ? phi[nU[q3]] : 0);
                        var nv = c0 + omega * (((sm - h * h * div[q3]) / cnt) - c0);
                        var dd = nv - c0;
                        if (dd < 0)
                            dd = -dd;
                        if (dd > dphi)
                            dphi = dd;
                        phi[q3] = nv;
                    }
                }
            }
            if (sw > 2 && dphi < 1e-9)
                break;
        }
        // Correct the faces (a wall face stays at zero, which is the no-flow BC)
        for (var q4 = 0; q4 < n; q4++) {
            if (!mask[q4])
                continue;
            if (nR[q4] >= 0)
                fE[q4] -= (phi[nR[q4]] - phi[q4]) / h;
            if (nU[q4] >= 0)
                fN[q4] -= (phi[nU[q4]] - phi[q4]) / h;
        }
        phi.fill(0);
    }
    g.fE = fE;
    g.fN = fN;
    g.divResid = maxRes;
    // ── Reconstruct cell-centred velocities from the projected faces, so the
    //    arrows, streamlines and colour field show the same divergence-free field
    //    the transport solver uses. Nozzle cells keep the discharge velocity.
    for (var q5 = 0; q5 < n; q5++) {
        if (!mask[q5]) {
            g.u[q5] = 0;
            g.v[q5] = 0;
            g.mag[q5] = 0;
            continue;
        }
        if (!g.forced[q5]) {
            var e2 = fE[q5], w2 = (nL[q5] >= 0) ? fE[nL[q5]] : 0;
            var n2 = fN[q5], s2 = (nD[q5] >= 0) ? fN[nD[q5]] : 0;
            g.u[q5] = 0.5 * (e2 + w2);
            g.v[q5] = 0.5 * (n2 + s2);
        }
        g.mag[q5] = Math.hypot(g.u[q5], g.v[q5]);
    }
}
// ═══════════════════════════════════════════════════════════════════════════════
// STAGE 3 — SCALAR TRANSPORT (CO in mg/m3, or smoke obscuration 0..1)
//   Explicit upwind advection + turbulent diffusion to steady state.
//   Supply air arrives clean; extract removes at its own volumetric rate.
// ═══════════════════════════════════════════════════════════════════════════════
function jfSolveScalar(g, z) {
    var n = g.n, nx = g.nx, ny = g.ny, h = g.cell, mask = g.mask, H = g.H;
    var C = g.conc;
    C.fill(0);
    var smoke = JF_CFG.scenario === 'smoke';
    var vcell = g.areaCell * H;
    // ── Mass source per cell, mg/s ──────────────────────────────────────────────
    var Smass = new Float32Array(n);
    var srcTotal = 0;
    JF_SOURCES.filter(function (s2) { return s2.zoneId === z.id; }).forEach(function (s2) {
        var def = JF_SRC_DB[s2.type] || JF_SRC_DB.CAR_COLD;
        var q = jfSnapToAir(g, s2.x, s2.y);
        if (q < 0)
            return;
        var cnt = Math.max(1, s2.count || 1);
        var mgs;
        if (smoke) {
            // Soot mass generation, scaled linearly with the design fire size.
            // The database value is g/s of soot at the nominal 4 MW car fire.
            mgs = (def.smoke || 0) * cnt * 1000 * Math.max(0.05, (JF_CFG.fireMW || 4) / 4);
        }
        else {
            mgs = (def.co || 0) * cnt * 1000; // g/s -> mg/s
        }
        Smass[q] += mgs;
        srcTotal += mgs;
        s2._cell = q;
    });
    g.srcTotalMgS = srcTotal;
    // ── Extract volumetric removal per cell, m3/s ───────────────────────────────
    var Qout = new Float32Array(n);
    var qExTotal = 0;
    JF_VENTS.filter(function (w) { return w.zoneId === z.id && (w.cmh || 0) > 0; }).forEach(function (w) {
        var q = (w._cell !== undefined && w._cell >= 0 && mask[w._cell]) ? w._cell : jfSnapToAir(g, w.x, w.y);
        if (q < 0)
            return;
        if (w.type === 'extract') {
            Qout[q] += (w.cmh || 0) / 3600;
            qExTotal += (w.cmh || 0) / 3600;
        }
    });
    g.qExTotal = qExTotal;
    if (srcTotal <= 0) {
        g.isSmoke = smoke;
        g.visibility = null;
        g.scalarResid = 0;
        g.scalarSweeps = 0;
        return;
    }
    // ═══ STEADY-STATE FINITE-VOLUME UPWIND SOLVE ════════════════════════════════
    // Marching the transient explicitly is hopeless here: the CFL limit is set by
    // the 20 m/s nozzle jet (dt of order 10 ms) while the zone takes V/Q — several
    // hundred seconds — to flush, so thousands of steps still leave the field far
    // from steady state. Instead solve the steady equation directly.
    //
    // For cell P with face f to neighbour N, face area A = h*H:
    //   out-flux   = max(u_f,0)*A*C_P       in-flux = max(-u_f,0)*A*C_N
    //   diffusion  = D*A/h*(C_P - C_N)
    // Conservation gives the diagonally dominant system
    //   C_P * [ SUM_f ( max(u_f,0)A + D*A/h ) + Q_extract ]
    //        = SUM_f [ max(-u_f,0)A + D*A/h ] * C_N  +  S_mass
    // solved by red-black Gauss-Seidel. Face velocities come from the projected
    // (near divergence-free) field, so the discrete scheme conserves mass.
    var nL = g.nL, nR = g.nR, nD = g.nD, nU = g.nU;
    if (!nL) {
        jfBuildNeighbours(g);
        nL = g.nL;
        nR = g.nR;
        nD = g.nD;
        nU = g.nU;
    }
    var A = h * H; // face area (m2)
    var D = Math.max(1e-4, JF_CFG.diffusivity);
    var Dc = D * A / h; // diffusive conductance per face
    // Projected (discretely divergence-free) face fluxes from jfProject. Using the
    // cell-centred field here instead would reintroduce a spurious mass source.
    var fE = g.fE, fN = g.fN;
    if (!fE || !fN) {
        fE = new Float32Array(n);
        fN = new Float32Array(n);
        for (var qf = 0; qf < n; qf++) {
            if (!mask[qf])
                continue;
            fE[qf] = nR[qf] >= 0 ? 0.5 * (g.u[qf] + g.u[nR[qf]]) : 0;
            fN[qf] = nU[qf] >= 0 ? 0.5 * (g.v[qf] + g.v[nU[qf]]) : 0;
        }
    }
    var diag = new Float32Array(n);
    for (var q2 = 0; q2 < n; q2++) {
        if (!mask[q2]) {
            diag[q2] = 1;
            continue;
        }
        var d = Qout[q2];
        // East face
        if (nR[q2] >= 0) {
            d += Math.max(fE[q2], 0) * A + Dc;
        }
        // West face (the east face of the left neighbour, sign flipped)
        if (nL[q2] >= 0) {
            d += Math.max(-fE[nL[q2]], 0) * A + Dc;
        }
        // North face
        if (nU[q2] >= 0) {
            d += Math.max(fN[q2], 0) * A + Dc;
        }
        // South face
        if (nD[q2] >= 0) {
            d += Math.max(-fN[nD[q2]], 0) * A + Dc;
        }
        diag[q2] = d > 1e-12 ? d : 1e-12;
    }
    var sweeps = Math.max(60, JF_CFG.scalarSteps | 0);
    var resid = 0, cmaxSeen = 0, it = 0;
    for (it = 0; it < sweeps; it++) {
        resid = 0;
        for (var colour = 0; colour < 2; colour++) {
            for (var j = 0; j < ny; j++) {
                for (var i = ((j + colour) & 1); i < nx; i += 2) {
                    var q3 = j * nx + i;
                    if (!mask[q3])
                        continue;
                    var rhs = Smass[q3];
                    if (nR[q3] >= 0)
                        rhs += (Math.max(-fE[q3], 0) * A + Dc) * C[nR[q3]];
                    if (nL[q3] >= 0)
                        rhs += (Math.max(fE[nL[q3]], 0) * A + Dc) * C[nL[q3]];
                    if (nU[q3] >= 0)
                        rhs += (Math.max(-fN[q3], 0) * A + Dc) * C[nU[q3]];
                    if (nD[q3] >= 0)
                        rhs += (Math.max(fN[nD[q3]], 0) * A + Dc) * C[nD[q3]];
                    var cv = rhs / diag[q3];
                    if (cv < 0)
                        cv = 0;
                    var dc = cv - C[q3];
                    var ad = dc < 0 ? -dc : dc;
                    if (ad > resid)
                        resid = ad;
                    C[q3] = cv;
                }
            }
        }
        // Converge on a RELATIVE tolerance — an absolute one is meaningless when the
        // field runs from fractions of a mg/m3 (CO) to tens of thousands (soot).
        cmaxSeen = 0;
        for (var qc = 0; qc < n; qc++)
            if (mask[qc] && C[qc] > cmaxSeen)
                cmaxSeen = C[qc];
        if (it > 8 && resid < Math.max(1e-9, cmaxSeen * 1e-6))
            break;
    }
    g.scalarResid = resid;
    g.scalarResidRel = cmaxSeen > 0 ? resid / cmaxSeen : 0;
    g.scalarSweeps = it;
    g.isSmoke = smoke;
    // ── Smoke: convert soot mass concentration to visibility ───────────────────
    // Mass-specific extinction coefficient Km = 8700 m2/kg (Mulholland, SFPE
    // Handbook) for flaming combustion of hydrocarbons.
    // Extinction K = Km * mass concentration (kg/m3);  visibility S = 3 / K
    // (light-reflecting signage; light-emitting signs use 8/K).
    if (smoke) {
        g.visibility = new Float32Array(n);
        for (var q4 = 0; q4 < n; q4++) {
            if (!mask[q4]) {
                g.visibility[q4] = 0;
                continue;
            }
            var kgm3 = C[q4] / 1e6;
            var K = 8700 * kgm3;
            g.visibility[q4] = K > 1e-9 ? Math.min(1000, 3 / K) : 1000;
        }
    }
    else {
        g.visibility = null;
    }
}
// Build the neighbour index arrays (-1 = solid or outside the grid)
function jfBuildNeighbours(g) {
    var n = g.n, nx = g.nx, ny = g.ny, mask = g.mask;
    var nL = new Int32Array(n), nR = new Int32Array(n), nD = new Int32Array(n), nU = new Int32Array(n);
    for (var j = 0; j < ny; j++)
        for (var i = 0; i < nx; i++) {
            var q = j * nx + i;
            nL[q] = (i > 0 && mask[q - 1]) ? q - 1 : -1;
            nR[q] = (i < nx - 1 && mask[q + 1]) ? q + 1 : -1;
            nD[q] = (j > 0 && mask[q - nx]) ? q - nx : -1;
            nU[q] = (j < ny - 1 && mask[q + nx]) ? q + nx : -1;
        }
    g.nL = nL;
    g.nR = nR;
    g.nD = nD;
    g.nU = nU;
}
// Nearest air cell to a world point (the point itself when it is already in one)
function jfSnapToAir(g, wx, wy) {
    var q = jfCellAt(g, wx, wy);
    if (q >= 0 && g.mask[q])
        return q;
    var pm = jfWorldToM(g, wx, wy), best = -1, bd = 1e18;
    for (var t = 0; t < g.n; t++) {
        if (!g.mask[t])
            continue;
        var ci = t % g.nx, cj = (t - ci) / g.nx;
        var dd = Math.hypot((ci + 0.5) * g.cell - pm.x, (cj + 0.5) * g.cell - pm.y);
        if (dd < bd) {
            bd = dd;
            best = t;
        }
    }
    return best;
}
// Ambient temperature in degC. A plain `JF_CFG.tAmb||35` would silently turn a
// legitimate 0 degC design ambient into 35 degC.
function jfTamb() { return (JF_CFG.tAmb === undefined || JF_CFG.tAmb === null || isNaN(JF_CFG.tAmb)) ? 35 : JF_CFG.tAmb; }
// mg/m3 of CO -> ppm at the ambient temperature (ideal gas, 1 atm)
function jfCoPpm(mgm3) {
    var T = 273.15 + jfTamb();
    var Vm = 22.414 * T / 273.15; // molar volume, L/mol
    return mgm3 * Vm / 28.010; // CO M = 28.010 g/mol
}
// ═══════════════════════════════════════════════════════════════════════════════
// STAGE 4 — DEAD-ZONE DETECTION (connected components below the threshold)
// ═══════════════════════════════════════════════════════════════════════════════
function jfFindDeadZones(g) {
    var n = g.n, nx = g.nx, ny = g.ny;
    g.dead.fill(0);
    var thr = JF_CFG.deadVel, minA = JF_CFG.deadMinArea;
    var comps = [], id = 0, stack = [];
    for (var s = 0; s < n; s++) {
        if (!g.mask[s] || g.dead[s] || g.mag[s] >= thr)
            continue;
        id++;
        var cells = [], sumx = 0, sumy = 0;
        stack.length = 0;
        stack.push(s);
        g.dead[s] = id;
        while (stack.length) {
            var q = stack.pop();
            cells.push(q);
            var ci = q % nx, cj = (q - ci) / nx;
            sumx += ci;
            sumy += cj;
            var nb = [[ci - 1, cj], [ci + 1, cj], [ci, cj - 1], [ci, cj + 1]];
            for (var m = 0; m < 4; m++) {
                var a = nb[m][0], b = nb[m][1];
                if (a < 0 || b < 0 || a >= nx || b >= ny)
                    continue;
                var t = b * nx + a;
                if (!g.mask[t] || g.dead[t] || g.mag[t] >= thr)
                    continue;
                g.dead[t] = id;
                stack.push(t);
            }
        }
        var areaM2 = cells.length * g.areaCell;
        if (areaM2 < minA) {
            for (var c = 0; c < cells.length; c++)
                g.dead[cells[c]] = 0;
            id--;
            continue;
        }
        comps.push({ id: id, cells: cells.length, area: areaM2,
            cx: g.ox + ((sumx / cells.length) + 0.5) * g.cell * ppm,
            cy: g.oy + ((sumy / cells.length) + 0.5) * g.cell * ppm });
    }
    g.deadComps = comps;
    var deadCells = 0;
    comps.forEach(function (c) { deadCells += c.cells; });
    g.deadArea = deadCells * g.areaCell;
    return comps;
}
// ═══════════════════════════════════════════════════════════════════════════════
// KENNEDY CRITICAL VELOCITY — smoke back-layering control
//   v_cr = K1 * Kg * ( g*H*Q / (rho*cp*A*T_f) )^(1/3)
//   T_f  = Q / (rho*cp*A*v_cr) + T_amb            (iterated)
// K1 = 0.606 at Fr = 4.5 (the conventional design value).
// Kg = 1 + 0.0374 * |grade %| ^ 0.8  for an upgrade.
// ═══════════════════════════════════════════════════════════════════════════════
function jfCriticalVelocity(H, W, Qmw, gradePct, tAmb) {
    var Q = Math.max(0.01, Qmw) * 1e6; // W
    var rho = JF_CFG.rho || 1.165, cp = 1005;
    var A = Math.max(1, H * W); // cross-section normal to the flow (m2)
    var Ta = 273.15 + ((tAmb === undefined || tAmb === null || isNaN(tAmb)) ? 35 : tAmb);
    var K1 = 0.606;
    var Kg = 1 + 0.0374 * Math.pow(Math.abs(gradePct || 0), 0.8);
    var v = 1.0, Tf = Ta;
    for (var i = 0; i < 60; i++) {
        Tf = Q / (rho * cp * A * Math.max(v, 0.1)) + Ta;
        var vn = K1 * Kg * Math.pow(9.81 * H * Q / (rho * cp * A * Tf), 1 / 3);
        if (Math.abs(vn - v) < 1e-5) {
            v = vn;
            break;
        }
        v = 0.5 * v + 0.5 * vn; // damped fixed point
    }
    return { vcr: v, Tf: Tf - 273.15, Kg: Kg, K1: K1, A: A };
}
// ═══════════════════════════════════════════════════════════════════════════════
// THRUST BALANCE
//
// Car park jet fan thrust is NOT sized against the friction of the ventilation
// throughput: at 6 ACH over a 40 m car park the bulk velocity is only
// ACH*L/3600 = 0.07 m/s, and the friction loss is milli-pascals. It is sized
// against the DESIGN AIR VELOCITY the system has to establish across the
// cross-section — the code sweep velocity in normal operation, and the Kennedy
// critical velocity in fire mode:
//
//   dP    = [ lambda*(L/Dh) + sum(zeta) ] * rho * v_des^2 / 2
//   T_req = dP * A_cs  +  rho * (v_des * A_cs) * v_des
//
// the second term being the momentum needed to accelerate the air to v_des.
// ═══════════════════════════════════════════════════════════════════════════════
function jfThrustBalance(g, z, vDesign, extractCmh) {
    var H = g.H;
    var areaM2 = g.areaM2;
    var perim = jfPolyPerimM(z.pts);
    // Flow path length — longest bbox dimension is the conventional screening value
    var bb = jfPolyBBox(z.pts);
    var L = Math.max(bb.w, bb.h) / ppm;
    var W = areaM2 / Math.max(L, 1); // equivalent width
    var Acs = W * H; // cross-section normal to the sweep
    var Dh = 4 * Acs / (2 * (W + H));
    var Qex = (extractCmh || 0) / 3600;
    // Bulk throughput velocity — reported for information only. It is far below
    // the fan-induced local velocities and is not a code criterion.
    var vBulk = Acs > 0 && Qex > 0 ? Qex / Acs : 0;
    var v = Math.max(0.05, vDesign || 0);
    var rho = JF_CFG.rho || 1.165;
    var dP = (JF_CFG.frictionLambda * (L / Math.max(Dh, 0.3)) + JF_CFG.entryLoss) * rho * v * v / 2;
    var Qdes = v * Acs; // flow the design velocity implies
    var Treq = dP * Acs + rho * Qdes * v;
    var Tinst = 0, kW = 0;
    JF_FANS.filter(function (f) { return f.zoneId === z.id && f.mode !== 'off'; }).forEach(function (f) {
        var pf = jfFanPerf(f.model, rho);
        Tinst += pf.T;
        kW += pf.kW;
    });
    var Teff = Tinst * (JF_CFG.instEff || 0.8);
    return { Treq: Treq, Tinst: Tinst, Teff: Teff, ratio: Treq > 0 ? Teff / Treq : Infinity,
        dP: dP, Acs: Acs, Dh: Dh, L: L, W: W, perim: perim, kW: kW,
        vBulk: vBulk, vDesign: v, Qdes: Qdes, Qex: Qex };
}
// ═══════════════════════════════════════════════════════════════════════════════
// STAGE 5 — METRICS + COMPLIANCE
// ═══════════════════════════════════════════════════════════════════════════════
function jfComputeMetrics(g, z) {
    var n = g.n;
    var sum = 0, cnt = 0, vmax = 0, cmax = 0, csum = 0;
    var sweepTarget = jfSweepTarget();
    var cover = 0;
    for (var q = 0; q < n; q++) {
        if (!g.mask[q])
            continue;
        var m = g.mag[q];
        sum += m;
        cnt++;
        if (m > vmax)
            vmax = m;
        if (m >= sweepTarget)
            cover++;
        var c = g.conc[q];
        csum += c;
        if (c > cmax)
            cmax = c;
    }
    var meanVel = cnt ? sum / cnt : 0;
    var meanC = cnt ? csum / cnt : 0;
    jfFindDeadZones(g);
    // Ventilation rates
    var extractCmh = 0, supplyCmh = 0;
    JF_VENTS.filter(function (w) { return w.zoneId === z.id; }).forEach(function (w) {
        if (w.type === 'extract')
            extractCmh += (w.cmh || 0);
        else
            supplyCmh += (w.cmh || 0);
    });
    var achieved = g.volM3 > 0 ? extractCmh / g.volM3 : 0;
    var fans = JF_FANS.filter(function (f) { return f.zoneId === z.id; });
    var fansOn = fans.filter(function (f) { return f.mode !== 'off'; });
    // One pass to get the zone geometry, then size the thrust against the design
    // velocity: the critical velocity in fire mode, the code sweep target otherwise.
    var tb0 = jfThrustBalance(g, z, sweepTarget, extractCmh);
    var crit = jfCriticalVelocity(g.H, tb0.W, JF_CFG.fireMW, JF_CFG.fireGrade, jfTamb());
    var vDesign = (JF_CFG.scenario === 'smoke') ? crit.vcr : sweepTarget;
    var tb = jfThrustBalance(g, z, vDesign, extractCmh);
    // Largest fan-to-fan / fan-to-extract spacing vs the certified throw
    var maxSpacing = 0, minThrow = 1e18;
    fansOn.forEach(function (f) {
        var pf = jfFanPerf(f.model, JF_CFG.rho);
        if (pf.thrw < minThrow)
            minThrow = pf.thrw;
        var best = 1e18;
        fansOn.forEach(function (o) { if (o === f)
            return; best = Math.min(best, Math.hypot(o.x - f.x, o.y - f.y) / ppm); });
        JF_VENTS.filter(function (w) { return w.zoneId === z.id && w.type === 'extract'; }).forEach(function (w) {
            best = Math.min(best, Math.hypot(w.x - f.x, w.y - f.y) / ppm);
        });
        if (best < 1e17 && best > maxSpacing)
            maxSpacing = best;
    });
    if (minThrow > 1e17)
        minThrow = 0;
    // The sweep velocity criterion in BS 7346-7 / SCDF / DCD is an INDUCED LOCAL
    // air velocity in the direction of the smoke-control path, which is what a jet
    // fan system creates. It is not the ventilation throughput: at 6 ACH over a
    // 40 m car park the bulk velocity Q/A is only ACH*L/3600 = 0.07 m/s, two orders
    // of magnitude below the 1 m/s the codes ask for. So the code check uses the
    // local field, and the bulk throughput velocity is reported separately.
    var meanVelCS = tb.vBulk;
    var res = {
        zone: z.name, zoneId: z.id,
        areaM2: g.areaM2, volM3: g.volM3, H: g.H, cell: g.cell, nx: g.nx, ny: g.ny, cells: g.cellsAir,
        meanVel: meanVel, maxVel: vmax, meanVelCS: meanVelCS,
        sweepTarget: sweepTarget, coveragePct: cnt ? cover / cnt * 100 : 0,
        deadArea: g.deadArea, deadPct: g.areaM2 > 0 ? g.deadArea / g.areaM2 * 100 : 0, deadCount: (g.deadComps || []).length,
        extractCmh: extractCmh, supplyCmh: supplyCmh, achAchieved: achieved,
        infiltrationCmh: g.infiltrationCmh || 0,
        fanCount: fans.length, fanOnCount: fansOn.length,
        thrust: tb, crit: crit, scenario: JF_CFG.scenario,
        maxSpacing: maxSpacing, minThrow: minThrow,
        isSmoke: !!g.isSmoke,
        concMax: cmax, concMean: meanC,
        coMaxPpm: g.isSmoke ? 0 : jfCoPpm(cmax),
        coMeanPpm: g.isSmoke ? 0 : jfCoPpm(meanC),
        visMin: 0, visMean: 0, visCrit: JF_CFG.visCrit || 10,
        smokeLoggedPct: 0,
        sootMaxMgM3: g.isSmoke ? cmax : 0,
        srcTotalMgS: g.srcTotalMgS || 0, qExTotal: g.qExTotal || 0,
        mixedConcMgM3: (g.qExTotal > 0) ? (g.srcTotalMgS || 0) / g.qExTotal : 0,
        divResid: g.divResid || 0, scalarResid: g.scalarResid || 0,
        scalarResidRel: g.scalarResidRel || 0, scalarSweeps: g.scalarSweeps || 0,
        parkingBays: Math.floor(g.areaM2 / Math.max(1, (z.m2PerBay || 30))),
        stds: []
    };
    if (g.isSmoke && g.visibility) {
        // Tenability by visibility. Cells inside the fire plume are excluded: nobody
        // escapes through the seat of the fire, and leaving them in would pin the
        // minimum visibility at zero on every run and make the statistic useless.
        var crit = JF_CFG.visCrit || 10;
        var excl = Math.max(0, JF_CFG.plumeExcl || 0);
        var fires = JF_SOURCES.filter(function (s3) {
            return s3.zoneId === z.id && (JF_SRC_DB[s3.type] || {}).smoke > 0;
        });
        var logged = 0, cnt2 = 0, vmin = 1e9, vsum = 0, exclCells = 0;
        for (var q2 = 0; q2 < n; q2++) {
            if (!g.mask[q2])
                continue;
            var ci = q2 % g.nx, cj = (q2 - ci) / g.nx;
            var cxm = (ci + 0.5) * g.cell, cym = (cj + 0.5) * g.cell;
            var inPlume = false;
            for (var f2 = 0; f2 < fires.length; f2++) {
                var fp2 = jfWorldToM(g, fires[f2].x, fires[f2].y);
                if (Math.hypot(cxm - fp2.x, cym - fp2.y) <= excl) {
                    inPlume = true;
                    break;
                }
            }
            if (inPlume) {
                exclCells++;
                continue;
            }
            cnt2++;
            var vz = g.visibility[q2];
            vsum += Math.min(vz, 1000);
            if (vz < vmin)
                vmin = vz;
            if (vz < crit)
                logged++;
        }
        res.smokeLoggedPct = cnt2 ? logged / cnt2 * 100 : 0;
        res.visMin = cnt2 ? vmin : 0;
        res.visMean = cnt2 ? vsum / cnt2 : 0;
        res.plumeExclM2 = exclCells * g.areaCell;
        res.plumeExclR = excl;
    }
    // ── Discrete mass-balance closure ────────────────────────────────────────────
    // The finite-volume scheme is conservative, so at convergence the mass leaving
    // through the extract points must equal the mass emitted by the sources. The
    // ratio is reported so an under-converged run is visible rather than silent.
    var removed = 0;
    JF_VENTS.filter(function (w) { return w.zoneId === z.id && w.type === 'extract' && (w.cmh || 0) > 0; }).forEach(function (w) {
        if (w._cell !== undefined && w._cell >= 0 && g.mask[w._cell])
            removed += ((w.cmh || 0) / 3600) * g.conc[w._cell];
    });
    res.massRemovedMgS = removed;
    res.massClosure = (res.srcTotalMgS > 0) ? removed / res.srcTotalMgS : 1;
    res.dilutionRatio = (res.mixedConcMgM3 > 0) ? (res.concMean / res.mixedConcMgM3) : 0;
    res.stds = jfCheckCompliance(res, z, g);
    return res;
}
// Sweep velocity target for the active scenario, taken as the strictest of the
// selected standards.
function jfSweepTarget() {
    var t = 0, any = false;
    Object.keys(JF_CFG.stds).forEach(function (k) {
        if (!JF_CFG.stds[k] || !JF_STD[k])
            return;
        any = true;
        t = Math.max(t, JF_STD[k].sweepVel || 0);
    });
    if (!any)
        t = 0.5;
    return t || 0.5;
}
function jfCheckCompliance(res, z, g) {
    var out = [];
    var smoke = JF_CFG.scenario === 'smoke';
    Object.keys(JF_CFG.stds).forEach(function (k) {
        if (!JF_CFG.stds[k])
            return;
        var st = JF_STD[k];
        if (!st)
            return;
        var rows = [];
        function row(crit, req, ach, ok, unit, note, info) {
            rows.push({ crit: crit, req: req, ach: ach, ok: ok, unit: unit || '', note: note || '', info: !!info });
        }
        // ── Air change rate
        var achReq;
        if (k === 'ashrae') {
            // 0.75 L/s per m2 converted to ACH for this zone
            var cmhReq = (st.rateLs || 0.75) * res.areaM2 * 3.6;
            achReq = res.volM3 > 0 ? cmhReq / res.volM3 : 0;
            row('Ventilation rate (ASHRAE 62.1)', (st.rateLs || 0.75).toFixed(2) + ' L/s.m2 = ' + Math.round(cmhReq) + ' CMH', Math.round(res.extractCmh) + ' CMH', res.extractCmh >= cmhReq * 0.999, '', 'Table 6-4 enclosed parking garage');
        }
        else {
            achReq = smoke ? (st.achSmoke || 0) : (st.achNormal || 0);
            row(smoke ? 'Smoke extraction rate' : 'Normal ventilation rate', achReq.toFixed(1) + ' ACH', res.achAchieved.toFixed(2) + ' ACH', res.achAchieved >= achReq * 0.999, 'ACH', st.ref);
        }
        // ── Induced sweep velocity (local field) — the code quantity
        row('Mean induced air velocity', (st.sweepVel || 0).toFixed(2) + ' m/s', res.meanVel.toFixed(2) + ' m/s', res.meanVel >= (st.sweepVel || 0) * 0.999, 'm/s', 'Area-mean of the local speed over the floor plate. The jet fans induce this; it is not the ' +
            'ventilation throughput, which is only ' + res.meanVelCS.toFixed(3) + ' m/s (Q/A) for this zone');
        row('Floor area swept at ≥ ' + res.sweepTarget.toFixed(2) + ' m/s', 'for information', res.coveragePct.toFixed(1) + ' %', true, '%', 'None of the selected standards sets a percentage-of-area threshold, so this is ' +
            'reported to help place fans rather than scored. The stagnation check below is the design gate', true);
        // ── Stagnation
        row('Stagnant (dead) area', '≤ ' + (st.maxDead || 5) + ' %', res.deadPct.toFixed(1) + ' %', res.deadPct <= (st.maxDead || 5), '%', 'Connected patches below ' + JF_CFG.deadVel.toFixed(2) + ' m/s, ≥ ' + JF_CFG.deadMinArea + ' m2');
        // ── Contaminant
        if (!smoke) {
            row('CO — peak', '≤ ' + (st.coPeak || 100) + ' ppm', res.coMaxPpm.toFixed(1) + ' ppm', res.coMaxPpm <= (st.coPeak || 100), 'ppm', 'Steady-state peak at the worst cell');
            row('CO — zone average', '≤ ' + (st.coAvg || 25) + ' ppm', res.coMeanPpm.toFixed(1) + ' ppm', res.coMeanPpm <= (st.coAvg || 25), 'ppm', 'Area-weighted mean');
        }
        else {
            row('Critical velocity (back-layering)', '≥ ' + res.crit.vcr.toFixed(2) + ' m/s', res.meanVel.toFixed(2) + ' m/s', res.meanVel >= res.crit.vcr, 'm/s', 'Kennedy, ' + JF_CFG.fireMW + ' MW fire, H=' + g.H.toFixed(2) + ' m, Tf=' + res.crit.Tf.toFixed(0) + ' °C');
            var vc = st.visCrit || JF_CFG.visCrit || 10;
            row('Escape-route visibility (indicative)', '≥ ' + vc.toFixed(0) + ' m over ≥ 90 % of the floor', (100 - res.smokeLoggedPct).toFixed(1) + ' % of area, min ' + res.visMin.toFixed(1) + ' m', res.smokeLoggedPct <= 10, 'm', 'Km = 8700 m²/kg, S = 3/K (light-reflecting signage), plume within ' +
                (res.plumeExclR || 0).toFixed(1) + ' m excluded. INDICATIVE ONLY and excluded from the ' +
                'overall result: this model spreads the smoke over the full clear height instead of a ' +
                'ceiling layer, so it understates visibility at head height. Tenability must be ' +
                'demonstrated by 3D CFD', true);
        }
        // ── Thrust balance
        row('Installed thrust vs required', '≥ 100 %', (res.thrust.ratio * 100).toFixed(0) + ' %', res.thrust.ratio >= 1.0, '%', 'T_eff ' + res.thrust.Teff.toFixed(0) + ' N vs T_req ' + res.thrust.Treq.toFixed(0) +
            ' N to establish ' + res.thrust.vDesign.toFixed(2) + ' m/s across ' + res.thrust.Acs.toFixed(1) + ' m² ' +
            (smoke ? '(critical velocity)' : '(code sweep velocity)') +
            ', installation efficiency ' + Math.round((JF_CFG.instEff || 0.8) * 100) + ' %');
        // ── Fan spacing vs throw
        if (res.fanOnCount > 1 && res.minThrow > 0) {
            row('Fan spacing vs certified throw', '≤ ' + res.minThrow.toFixed(1) + ' m', res.maxSpacing.toFixed(1) + ' m', res.maxSpacing <= res.minThrow, 'm', 'Each fan must reach the next fan or an extract point');
        }
        // ── Fan fire rating, smoke duty only
        if (smoke) {
            var bad = [];
            JF_FANS.filter(function (f) { return f.zoneId === z.id && f.mode !== 'off'; }).forEach(function (f) {
                var pf = jfFanPerf(f.model, JF_CFG.rho);
                if (!/F[34]00/.test(pf.cls || ''))
                    bad.push(f.tag);
            });
            row('Fan fire rating', 'F300 120 min minimum', bad.length ? ('Not rated: ' + bad.join(', ')) : 'All fans rated', bad.length === 0, '', 'EN 12101-3 class for the smoke duty');
        }
        // Informational rows are reported but do not gate the result
        var pass = rows.every(function (r) { return r.info || r.ok; });
        out.push({ key: k, name: st.name, ref: st.ref, note: st.note, rows: rows, pass: pass });
    });
    return out;
}
// ═══════════════════════════════════════════════════════════════════════════════
// SOLVE ORCHESTRATION
// ═══════════════════════════════════════════════════════════════════════════════
function jfSolve() {
    var z = JF_SEL_ZONE;
    if (!z) {
        showToast('Select or draw a ventilation zone first', 'red');
        return;
    }
    if (!z.pts || z.pts.length < 3) {
        showToast('Zone needs at least 3 points', 'red');
        return;
    }
    if (_jfSolving)
        return;
    _jfSolving = true;
    var t0 = performance.now();
    try {
        // Air density at the design temperature
        JF_CFG.rho = 101325 / (287.05 * (273.15 + jfTamb()));
        var g = jfBuildGrid(z);
        if (g.cellsAir < 16) {
            showToast('Zone is too small for the chosen grid size — reduce the cell size', 'red');
            _jfSolving = false;
            return;
        }
        jfSolveJets(g, z);
        jfProject(g);
        jfSolveScalar(g, z);
        JF_GRID = g;
        JF_RESULT = jfComputeMetrics(g, z);
        JF_RESULT.solveMs = Math.round(performance.now() - t0);
        _jfFieldCanvas = null;
        jfSeedParticles();
        jfRenderPanel();
        draw();
        var p = JF_RESULT.stds.filter(function (s) { return s.pass; }).length;
        showToast('Simulation complete — ' + g.nx + '×' + g.ny + ' cells @ ' + g.cell.toFixed(2) + ' m, ' +
            JF_RESULT.solveMs + ' ms | mean ' + JF_RESULT.meanVel.toFixed(2) + ' m/s | ' +
            p + '/' + JF_RESULT.stds.length + ' standards pass', p === JF_RESULT.stds.length ? 'green' : 'orange');
    }
    catch (e) {
        console.error('Jet fan solve error:', e);
        showToast('Jet fan simulation failed: ' + e.message, 'red');
    }
    _jfSolving = false;
}
// ═══════════════════════════════════════════════════════════════════════════════
// COLOUR RAMPS
// ═══════════════════════════════════════════════════════════════════════════════
// Velocity (m/s) — cool stagnant blue through to magenta at jet discharge
var JF_RAMP_VEL = [
    [0.00, 8, 24, 68],
    [0.15, 21, 82, 160],
    [0.30, 33, 150, 243],
    [0.50, 0, 191, 165],
    [0.75, 76, 175, 80],
    [1.00, 205, 220, 57],
    [1.50, 255, 193, 7],
    [2.50, 255, 112, 67],
    [4.00, 229, 57, 53],
    [6.00, 173, 20, 87],
    [10.0, 106, 27, 154]
];
// CO (ppm)
var JF_RAMP_CO = [
    [0, 76, 175, 80],
    [9, 156, 204, 101],
    [25, 255, 235, 59],
    [50, 255, 167, 38],
    [100, 229, 57, 53],
    [200, 136, 14, 79],
    [400, 49, 27, 146]
];
// Visibility through smoke (m) — reversed, because LOW visibility is the hazard
var JF_RAMP_SMOKE = [
    [0, 49, 27, 146],
    [2, 136, 14, 79],
    [5, 229, 57, 53],
    [10, 255, 167, 38],
    [20, 255, 235, 59],
    [40, 156, 204, 101],
    [100, 76, 175, 80]
];
function jfRampColor(ramp, v) {
    if (v <= ramp[0][0])
        return [ramp[0][1], ramp[0][2], ramp[0][3]];
    var last = ramp[ramp.length - 1];
    if (v >= last[0])
        return [last[1], last[2], last[3]];
    for (var i = 0; i < ramp.length - 1; i++) {
        var a = ramp[i], b = ramp[i + 1];
        if (v >= a[0] && v <= b[0]) {
            var t = (v - a[0]) / ((b[0] - a[0]) || 1);
            return [Math.round(a[1] + t * (b[1] - a[1])), Math.round(a[2] + t * (b[2] - a[2])), Math.round(a[3] + t * (b[3] - a[3]))];
        }
    }
    return [last[1], last[2], last[3]];
}
function jfRgb(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a === undefined ? 1 : a) + ')'; }
// ═══════════════════════════════════════════════════════════════════════════════
// FIELD RASTER — built once per solve into an offscreen canvas at grid
// resolution, then stretched with smoothing. Keeps 60 fps with 90k cells.
// ═══════════════════════════════════════════════════════════════════════════════
function jfBuildFieldRaster() {
    var g = JF_GRID;
    if (!g)
        return null;
    var showConc = JF_VIEW.conc;
    var cvs = document.createElement('canvas');
    cvs.width = g.nx;
    cvs.height = g.ny;
    var c2 = cvs.getContext('2d');
    var img = c2.createImageData(g.nx, g.ny);
    var dat = img.data;
    var ramp = showConc ? (g.isSmoke ? JF_RAMP_SMOKE : JF_RAMP_CO) : JF_RAMP_VEL;
    var sweep = JF_RESULT ? JF_RESULT.sweepTarget : jfSweepTarget();
    for (var j = 0; j < g.ny; j++)
        for (var i = 0; i < g.nx; i++) {
            var q = j * g.nx + i;
            // Canvas rows run top-down; the grid origin is the bbox top-left, so rows map directly
            var o = (j * g.nx + i) * 4;
            if (!g.mask[q]) {
                dat[o + 3] = 0;
                continue;
            }
            var col, alpha;
            if (JF_VIEW.coverage && !showConc) {
                var ok = g.mag[q] >= sweep;
                col = ok ? [46, 125, 50] : [198, 40, 40];
                alpha = ok ? 0.30 : 0.55;
            }
            else if (showConc) {
                if (g.isSmoke) {
                    var vis = g.visibility ? g.visibility[q] : 1000;
                    col = jfRampColor(ramp, vis);
                    // Opaque where visibility is poor, transparent where the air is clear
                    alpha = Math.max(0.05, Math.min(0.92, 1.0 - vis / 60));
                }
                else {
                    var val = jfCoPpm(g.conc[q]);
                    col = jfRampColor(ramp, val);
                    alpha = Math.min(0.85, 0.18 + val / 160);
                }
            }
            else {
                col = jfRampColor(ramp, g.mag[q]);
                alpha = 0.62;
            }
            dat[o] = col[0];
            dat[o + 1] = col[1];
            dat[o + 2] = col[2];
            dat[o + 3] = Math.round(alpha * 255);
        }
    c2.putImageData(img, 0, 0);
    _jfFieldCanvas = { cvs: cvs, conc: showConc, coverage: JF_VIEW.coverage };
    return _jfFieldCanvas;
}
// ═══════════════════════════════════════════════════════════════════════════════
// PARTICLES — streamline / smoke-plume animation
// ═══════════════════════════════════════════════════════════════════════════════
function jfSeedParticles() {
    _jfParticles.length = 0;
    var g = JF_GRID;
    if (!g)
        return;
    var target = Math.min(900, Math.max(160, Math.round(g.areaM2 / 2.2)));
    var tries = 0;
    while (_jfParticles.length < target && tries++ < target * 40) {
        var i = Math.floor(Math.random() * g.nx), j = Math.floor(Math.random() * g.ny);
        var q = j * g.nx + i;
        if (!g.mask[q])
            continue;
        _jfParticles.push({ x: (i + Math.random()) * g.cell, y: (j + Math.random()) * g.cell,
            life: Math.random() * 120 + 40, trail: [] });
    }
}
// Bilinear velocity sample at grid metres
function jfSampleVel(g, xm, ym) {
    var fx = xm / g.cell - 0.5, fy = ym / g.cell - 0.5;
    var i0 = Math.floor(fx), j0 = Math.floor(fy);
    var tx = fx - i0, ty = fy - j0;
    var u = 0, v = 0, w = 0;
    for (var a = 0; a < 2; a++)
        for (var b = 0; b < 2; b++) {
            var i = i0 + a, j = j0 + b;
            if (i < 0 || j < 0 || i >= g.nx || j >= g.ny)
                continue;
            var q = j * g.nx + i;
            if (!g.mask[q])
                continue;
            var ww = (a ? tx : 1 - tx) * (b ? ty : 1 - ty);
            u += g.u[q] * ww;
            v += g.v[q] * ww;
            w += ww;
        }
    if (w < 1e-6)
        return null;
    return { u: u / w, v: v / w };
}
function jfStepParticles(dtS) {
    var g = JF_GRID;
    if (!g)
        return;
    for (var k = 0; k < _jfParticles.length; k++) {
        var p = _jfParticles[k];
        var s = jfSampleVel(g, p.x, p.y);
        var ok = !!s;
        if (ok) {
            // Clamp the step so fast jets stay on-grid
            var sp = Math.hypot(s.u, s.v);
            var step = Math.min(dtS, g.cell * 0.6 / Math.max(sp, 0.05));
            p.x += s.u * step;
            p.y += s.v * step;
            p.trail.push(p.x, p.y);
            if (p.trail.length > 24)
                p.trail.splice(0, 2);
            p.life -= 1;
            var q = jfCellAt(g, g.ox + p.x * ppm, g.oy + p.y * ppm);
            if (q < 0 || !g.mask[q] || sp < 0.02)
                ok = false;
        }
        if (!ok || p.life <= 0) {
            // Respawn: biased toward fan inlets so the streamlines read as a circuit
            var tries = 0, placed = false;
            while (tries++ < 40 && !placed) {
                var i = Math.floor(Math.random() * g.nx), j = Math.floor(Math.random() * g.ny);
                var qq = j * g.nx + i;
                if (!g.mask[qq])
                    continue;
                p.x = (i + Math.random()) * g.cell;
                p.y = (j + Math.random()) * g.cell;
                placed = true;
            }
            p.life = Math.random() * 120 + 40;
            p.trail.length = 0;
        }
    }
}
function jfStartAnim() {
    if (_jfAnimId)
        return;
    function tick() {
        _jfAnimT++;
        if (JF_GRID && (JF_VIEW.streamlines))
            jfStepParticles(0.12);
        draw();
        _jfAnimId = requestAnimationFrame(tick);
    }
    _jfAnimId = requestAnimationFrame(tick);
}
function jfStopAnim() { if (_jfAnimId) {
    cancelAnimationFrame(_jfAnimId);
    _jfAnimId = null;
} }
function jfSyncAnim() {
    var want = JF_MODE && JF_GRID && JF_VIEW.streamlines;
    if (want)
        jfStartAnim();
    else
        jfStopAnim();
}
// ═══════════════════════════════════════════════════════════════════════════════
// RENDER — FIELD LAYER (called from draw() before the MEP elements)
// ═══════════════════════════════════════════════════════════════════════════════
function jfDrawField() {
    if (!JF_ZONES.length)
        return;
    try {
        // Zone outlines always visible once a zone exists
        JF_ZONES.forEach(function (z) {
            if (!z.pts || z.pts.length < 2)
                return;
            var sel = (JF_SEL_ZONE && JF_SEL_ZONE.id === z.id);
            cx.save();
            cx.beginPath();
            cx.moveTo(z.pts[0].x, z.pts[0].y);
            for (var i = 1; i < z.pts.length; i++)
                cx.lineTo(z.pts[i].x, z.pts[i].y);
            cx.closePath();
            cx.fillStyle = sel ? 'rgba(0,150,136,0.05)' : 'rgba(120,120,120,0.04)';
            cx.fill();
            cx.strokeStyle = sel ? '#00897B' : '#9E9E9E';
            cx.lineWidth = (sel ? 2.0 : 1.2) / zm;
            cx.setLineDash(sel ? [] : [8 / zm, 5 / zm]);
            cx.stroke();
            cx.setLineDash([]);
            cx.restore();
        });
        var g = JF_GRID;
        if (!g || !JF_SEL_ZONE || g.zoneId !== JF_SEL_ZONE.id)
            return;
        if (!(JF_VIEW.velocity || JF_VIEW.conc || JF_VIEW.coverage))
            return;
        if (!_jfFieldCanvas || _jfFieldCanvas.conc !== JF_VIEW.conc || _jfFieldCanvas.coverage !== JF_VIEW.coverage)
            jfBuildFieldRaster();
        if (!_jfFieldCanvas)
            return;
        var wpx = g.nx * g.cell * ppm, hpx = g.ny * g.cell * ppm;
        cx.save();
        // Clip to the zone so the raster never bleeds past the boundary
        cx.beginPath();
        var z0 = JF_SEL_ZONE;
        cx.moveTo(z0.pts[0].x, z0.pts[0].y);
        for (var i2 = 1; i2 < z0.pts.length; i2++)
            cx.lineTo(z0.pts[i2].x, z0.pts[i2].y);
        cx.closePath();
        cx.clip();
        cx.imageSmoothingEnabled = true;
        cx.imageSmoothingQuality = 'high';
        cx.drawImage(_jfFieldCanvas.cvs, g.ox, g.oy, wpx, hpx);
        cx.restore();
        // Dead-zone hatching
        if (JF_VIEW.dead && g.deadComps && g.deadComps.length) {
            cx.save();
            var cs = g.cell * ppm;
            // Translucent wash plus a single sparse diagonal, so a large stagnant area
            // reads as one region instead of a solid block of crosshatch.
            cx.fillStyle = 'rgba(183,28,28,0.16)';
            for (var qf = 0; qf < g.n; qf++) {
                if (!g.dead[qf])
                    continue;
                var cif = qf % g.nx, cjf = (qf - cif) / g.nx;
                cx.fillRect(g.ox + cif * cs, g.oy + cjf * cs, cs + 0.5, cs + 0.5);
            }
            // One diagonal every Nth cell, chosen so the pitch stays near 1 m
            var every = Math.max(1, Math.round(1.0 / g.cell));
            cx.strokeStyle = 'rgba(183,28,28,0.55)';
            cx.lineWidth = Math.max(0.6, 1.0 / zm);
            cx.beginPath();
            for (var q = 0; q < g.n; q++) {
                if (!g.dead[q])
                    continue;
                var ci = q % g.nx, cj = (q - ci) / g.nx;
                if (((ci + cj) % every) !== 0)
                    continue;
                var x0 = g.ox + ci * cs, y0 = g.oy + cj * cs;
                cx.moveTo(x0, y0 + cs);
                cx.lineTo(x0 + cs, y0);
            }
            cx.stroke();
            cx.restore();
        }
        // Static vector arrows
        if (JF_VIEW.vectors) {
            var skip = Math.max(1, Math.round(1.6 / g.cell));
            cx.save();
            cx.strokeStyle = 'rgba(20,20,20,0.6)';
            cx.lineWidth = 0.8 / zm;
            for (var jj = 0; jj < g.ny; jj += skip)
                for (var ii = 0; ii < g.nx; ii += skip) {
                    var qq = jj * g.nx + ii;
                    if (!g.mask[qq])
                        continue;
                    var m = g.mag[qq];
                    if (m < 0.05)
                        continue;
                    var cs2 = g.cell * ppm;
                    var ax = g.ox + (ii + 0.5) * cs2, ay = g.oy + (jj + 0.5) * cs2;
                    var ln = Math.min(skip * cs2 * 0.85, cs2 * skip * Math.min(1, m / 2.5));
                    var ux = g.u[qq] / m, uy = g.v[qq] / m;
                    var bx = ax + ux * ln, by = ay + uy * ln;
                    cx.beginPath();
                    cx.moveTo(ax, ay);
                    cx.lineTo(bx, by);
                    cx.stroke();
                    var hl = ln * 0.3;
                    cx.beginPath();
                    cx.moveTo(bx, by);
                    cx.lineTo(bx - ux * hl - uy * hl * 0.5, by - uy * hl + ux * hl * 0.5);
                    cx.moveTo(bx, by);
                    cx.lineTo(bx - ux * hl + uy * hl * 0.5, by - uy * hl - ux * hl * 0.5);
                    cx.stroke();
                }
            cx.restore();
        }
    }
    catch (e) {
        console.error('jfDrawField:', e);
    }
}
// ═══════════════════════════════════════════════════════════════════════════════
// RENDER — OVERLAY LAYER (called from draw() after the MEP elements)
// ═══════════════════════════════════════════════════════════════════════════════
function jfDrawOverlay() {
    if (!JF_ZONES.length && !JF_FANS.length && !_jfPts.length)
        return;
    try {
        var g = JF_GRID;
        // ── Streamlines / particle traces
        if (g && JF_VIEW.streamlines && JF_SEL_ZONE && g.zoneId === JF_SEL_ZONE.id) {
            cx.save();
            cx.lineCap = 'round';
            for (var k = 0; k < _jfParticles.length; k++) {
                var p = _jfParticles[k];
                if (p.trail.length < 4)
                    continue;
                var s = jfSampleVel(g, p.x, p.y);
                var sp = s ? Math.hypot(s.u, s.v) : 0;
                var col = (g.isSmoke && JF_VIEW.conc) ? [255, 255, 255] : jfRampColor(JF_RAMP_VEL, sp);
                cx.strokeStyle = jfRgb(col, 0.85);
                cx.lineWidth = Math.max(0.7, Math.min(2.2, 0.6 + sp * 0.35)) / zm;
                cx.beginPath();
                cx.moveTo(g.ox + p.trail[0] * ppm, g.oy + p.trail[1] * ppm);
                for (var t = 2; t < p.trail.length; t += 2)
                    cx.lineTo(g.ox + p.trail[t] * ppm, g.oy + p.trail[t + 1] * ppm);
                cx.stroke();
                // Leading head
                cx.fillStyle = jfRgb(col, 0.95);
                cx.beginPath();
                cx.arc(g.ox + p.x * ppm, g.oy + p.y * ppm, Math.max(0.8, 1.3) / zm, 0, Math.PI * 2);
                cx.fill();
            }
            cx.restore();
        }
        // ── Dead-zone labels
        if (g && JF_VIEW.dead && JF_VIEW.labels && g.deadComps && JF_SEL_ZONE && g.zoneId === JF_SEL_ZONE.id) {
            cx.save();
            cx.font = 'bold ' + fsPx(7.5) + 'px "Outfit"';
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            g.deadComps.forEach(function (c, i) {
                var lb = 'DEAD ' + (i + 1) + ' — ' + c.area.toFixed(1) + ' m²';
                var w = cx.measureText(lb).width + 8 / zm;
                cx.fillStyle = 'rgba(183,28,28,0.92)';
                cx.fillRect(c.cx - w / 2, c.cy - 8 / zm, w, 16 / zm);
                cx.fillStyle = '#fff';
                cx.fillText(lb, c.cx, c.cy);
            });
            cx.restore();
        }
        // ── Pollutant / fire sources
        JF_SOURCES.forEach(function (s) {
            var def = JF_SRC_DB[s.type] || JF_SRC_DB.CAR_COLD;
            var r = Math.max(4, jfM2px(0.9)) / 1;
            cx.save();
            cx.fillStyle = def.col;
            cx.globalAlpha = 0.85;
            cx.beginPath();
            cx.arc(s.x, s.y, r, 0, Math.PI * 2);
            cx.fill();
            cx.globalAlpha = 1;
            cx.strokeStyle = '#212121';
            cx.lineWidth = 1.1 / zm;
            cx.stroke();
            cx.fillStyle = '#fff';
            cx.font = 'bold ' + fsPx(7) + 'px "Outfit"';
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            cx.fillText(s.type === 'FIRE_CAR' ? 'ƒ' : 'CO', s.x, s.y);
            if (JF_VIEW.labels) {
                cx.fillStyle = '#424242';
                cx.font = 'bold ' + fsPx(6.5) + 'px "JetBrains Mono"';
                cx.textBaseline = 'top';
                cx.fillText(s.tag + (s.count > 1 ? ' ×' + s.count : ''), s.x, s.y + r + 2 / zm);
            }
            cx.restore();
        });
        // ── Supply / extract vents
        JF_VENTS.forEach(function (w) {
            var ex = w.type === 'extract';
            var hw = Math.max(5, jfM2px((w.size || 1.0) / 2));
            cx.save();
            cx.translate(w.x, w.y);
            cx.fillStyle = ex ? 'rgba(156,39,176,0.85)' : 'rgba(76,175,80,0.85)';
            cx.strokeStyle = ex ? '#6A1B9A' : '#2E7D32';
            cx.lineWidth = 1.4 / zm;
            cx.beginPath();
            cx.rect(-hw, -hw, hw * 2, hw * 2);
            cx.fill();
            cx.stroke();
            // Flow arrows: extract points inward, supply outward
            cx.strokeStyle = '#fff';
            cx.lineWidth = 1.6 / zm;
            for (var a = 0; a < 4; a++) {
                var an = a * Math.PI / 2 + Math.PI / 4;
                var r1 = ex ? hw * 1.55 : hw * 0.35, r2 = ex ? hw * 0.35 : hw * 1.55;
                var x1 = Math.cos(an) * r1, y1 = Math.sin(an) * r1, x2 = Math.cos(an) * r2, y2 = Math.sin(an) * r2;
                cx.beginPath();
                cx.moveTo(x1, y1);
                cx.lineTo(x2, y2);
                cx.stroke();
                var hx = (x2 - x1), hy = (y2 - y1), hl = Math.hypot(hx, hy) || 1;
                hx /= hl;
                hy /= hl;
                var hs = hw * 0.4;
                cx.beginPath();
                cx.moveTo(x2, y2);
                cx.lineTo(x2 - hx * hs - hy * hs * 0.6, y2 - hy * hs + hx * hs * 0.6);
                cx.moveTo(x2, y2);
                cx.lineTo(x2 - hx * hs + hy * hs * 0.6, y2 - hy * hs - hx * hs * 0.6);
                cx.stroke();
            }
            if (JF_VIEW.labels) {
                cx.fillStyle = ex ? '#6A1B9A' : '#2E7D32';
                cx.font = 'bold ' + fsPx(7) + 'px "JetBrains Mono"';
                cx.textAlign = 'center';
                cx.textBaseline = 'top';
                cx.fillText(w.tag + '  ' + Math.round(w.cmh || 0) + ' CMH', 0, hw + 3 / zm);
            }
            cx.restore();
        });
        // ── Jet fans
        JF_FANS.forEach(function (f) {
            var perf = jfFanPerf(f.model, JF_CFG.rho);
            var sel = (JF_SEL && JF_SEL.kind === 'fan' && JF_SEL.obj === f);
            var angDeg = f.ang || 0;
            if (JF_CFG.scenario === 'smoke' && f.smokeRev && perf.rev)
                angDeg += 180;
            var a = angDeg * Math.PI / 180;
            var L = Math.max(jfM2px(perf.d * 3.4), 14); // casing length on plan
            var W = Math.max(jfM2px(perf.d), 8);
            var off = f.mode === 'off';
            cx.save();
            cx.translate(f.x, f.y);
            cx.rotate(a);
            // Throw envelope — the certified reach, as a tapered translucent wedge,
            // clipped to the zone so it never runs past the car park boundary
            var fz = JF_ZONES.find(function (zz) { return zz.id === f.zoneId; });
            if (!off && JF_VIEW.labels) {
                cx.save();
                if (fz && fz.pts && fz.pts.length > 2) {
                    // The context is translated to the fan and rotated; undo that for the
                    // clip path, which is defined in world coordinates.
                    cx.save();
                    cx.rotate(-a);
                    cx.translate(-f.x, -f.y);
                    cx.beginPath();
                    cx.moveTo(fz.pts[0].x, fz.pts[0].y);
                    for (var zp = 1; zp < fz.pts.length; zp++)
                        cx.lineTo(fz.pts[zp].x, fz.pts[zp].y);
                    cx.closePath();
                    cx.restore();
                    cx.clip();
                }
                var thr = jfM2px(perf.thrw);
                var halfW = jfM2px(Math.max(0.5 * perf.d, (JF_CFG.coanda ? 0.080 : 0.107) * perf.thrw));
                var grd = cx.createLinearGradient(0, 0, thr, 0);
                grd.addColorStop(0, 'rgba(0,229,255,0.30)');
                grd.addColorStop(0.45, 'rgba(0,229,255,0.13)');
                grd.addColorStop(1, 'rgba(0,229,255,0.0)');
                cx.fillStyle = grd;
                cx.beginPath();
                cx.moveTo(L / 2, -W / 2);
                cx.lineTo(thr, -halfW);
                cx.lineTo(thr, halfW);
                cx.lineTo(L / 2, W / 2);
                cx.closePath();
                cx.fill();
                cx.strokeStyle = 'rgba(0,151,167,0.45)';
                cx.lineWidth = 0.8 / zm;
                cx.setLineDash([5 / zm, 4 / zm]);
                cx.beginPath();
                cx.moveTo(L / 2, -W / 2);
                cx.lineTo(thr, -halfW);
                cx.stroke();
                cx.beginPath();
                cx.moveTo(L / 2, W / 2);
                cx.lineTo(thr, halfW);
                cx.stroke();
                cx.setLineDash([]);
                cx.restore();
            }
            // Casing
            cx.fillStyle = off ? '#BDBDBD' : (perf.rev ? '#37474F' : '#263238');
            cx.strokeStyle = sel ? '#00E5FF' : '#0a2540';
            cx.lineWidth = (sel ? 2.4 : 1.3) / zm;
            cx.beginPath();
            if (cx.roundRect)
                cx.roundRect(-L / 2, -W / 2, L, W, Math.min(W / 2, 4 / zm));
            else
                cx.rect(-L / 2, -W / 2, L, W);
            cx.fill();
            cx.stroke();
            // Inlet / outlet nozzles
            cx.fillStyle = off ? '#9E9E9E' : '#00BFA5';
            cx.fillRect(L / 2 - W * 0.18, -W * 0.42, W * 0.18, W * 0.84);
            cx.fillStyle = '#546E7A';
            cx.fillRect(-L / 2, -W * 0.42, W * 0.18, W * 0.84);
            // Discharge arrow
            if (!off) {
                cx.strokeStyle = '#00E5FF';
                cx.lineWidth = 1.8 / zm;
                var ax0 = L / 2 + W * 0.25, ax1 = L / 2 + W * 1.15;
                cx.beginPath();
                cx.moveTo(ax0, 0);
                cx.lineTo(ax1, 0);
                cx.stroke();
                cx.beginPath();
                cx.moveTo(ax1, 0);
                cx.lineTo(ax1 - W * 0.38, -W * 0.28);
                cx.moveTo(ax1, 0);
                cx.lineTo(ax1 - W * 0.38, W * 0.28);
                cx.stroke();
            }
            cx.restore();
            // Tag + duty
            if (JF_VIEW.labels) {
                cx.save();
                cx.font = 'bold ' + fsPx(7.2) + 'px "JetBrains Mono"';
                cx.textAlign = 'center';
                cx.textBaseline = 'bottom';
                var lb = f.tag + '  ⌀' + perf.dia + '  ' + perf.T.toFixed(0) + 'N';
                var lb2 = perf.kW.toFixed(2) + 'kW  ' + Math.round(perf.Qcmh) + 'CMH  ' + perf.thrw.toFixed(0) + 'm throw';
                var tw = Math.max(cx.measureText(lb).width, cx.measureText(lb2).width) + 8 / zm;
                cx.fillStyle = off ? 'rgba(117,117,117,0.92)' : 'rgba(10,37,64,0.90)';
                cx.fillRect(f.x - tw / 2, f.y - W / 2 - 30 / zm, tw, 26 / zm);
                cx.fillStyle = '#fff';
                cx.fillText(lb, f.x, f.y - W / 2 - 18 / zm);
                cx.font = 'bold ' + fsPx(6.2) + 'px "JetBrains Mono"';
                cx.fillStyle = '#B2EBF2';
                cx.fillText(lb2, f.x, f.y - W / 2 - 7 / zm);
                cx.restore();
            }
        });
        // ── Obstacles (columns, ramps, blockages)
        JF_OBST.forEach(function (o) {
            cx.save();
            cx.fillStyle = 'rgba(69,90,100,0.55)';
            cx.strokeStyle = '#37474F';
            cx.lineWidth = 1.1 / zm;
            cx.beginPath();
            if (o.shape === 'circle')
                cx.arc(o.x, o.y, jfM2px(o.r || 0.3), 0, Math.PI * 2);
            else
                cx.rect(o.x - jfM2px((o.w || 0.6) / 2), o.y - jfM2px((o.h || 0.6) / 2), jfM2px(o.w || 0.6), jfM2px(o.h || 0.6));
            cx.fill();
            cx.stroke();
            cx.restore();
        });
        // ── Zone being drawn
        if (JF_TOOL === 'zone' && _jfPts.length) {
            cx.save();
            cx.strokeStyle = '#00897B';
            cx.lineWidth = 1.8 / zm;
            cx.setLineDash([9 / zm, 5 / zm]);
            cx.beginPath();
            cx.moveTo(_jfPts[0].x, _jfPts[0].y);
            for (var i = 1; i < _jfPts.length; i++)
                cx.lineTo(_jfPts[i].x, _jfPts[i].y);
            if (typeof lastMouseP !== 'undefined' && lastMouseP)
                cx.lineTo(lastMouseP.x, lastMouseP.y);
            cx.stroke();
            cx.setLineDash([]);
            cx.fillStyle = '#00E5FF';
            _jfPts.forEach(function (p) { cx.beginPath(); cx.arc(p.x, p.y, 3.2 / zm, 0, Math.PI * 2); cx.fill(); });
            if (_jfPts.length >= 2) {
                var ar = jfPolyAreaM2(_jfPts.concat(typeof lastMouseP !== 'undefined' && lastMouseP ? [lastMouseP] : []));
                cx.font = 'bold ' + fsPx(8) + 'px "Outfit"';
                cx.fillStyle = '#00695C';
                cx.textAlign = 'left';
                cx.fillText(ar.toFixed(1) + ' m² — click to add, double-click or Enter to close', _jfPts[0].x + 8 / zm, _jfPts[0].y - 8 / zm);
            }
            cx.restore();
        }
        // ── Legend + result card, drawn in screen space
        if (JF_VIEW.legend && g && JF_SEL_ZONE && g.zoneId === JF_SEL_ZONE.id)
            jfDrawLegend();
    }
    catch (e) {
        console.error('jfDrawOverlay:', e);
    }
}
// Screen-anchored legend. The draw() transform is translate(panX,panY)+scale(zm),
// so a screen point maps to world as (s - pan)/zm.
function jfDrawLegend() {
    var g = JF_GRID, res = JF_RESULT;
    if (!g)
        return;
    var sW = (typeof _cvLogW !== 'undefined') ? _cvLogW : cv.clientWidth;
    var sH = (typeof _cvLogH !== 'undefined') ? _cvLogH : cv.clientHeight;
    var pad = 12;
    var boxW = 186, boxH = JF_VIEW.conc ? 150 : 172;
    // Keep clear of the docked panel, which overlays the right of the viewport
    var panelW = 0;
    try {
        var pn = document.getElementById('jfPanel');
        if (pn && pn.style.display !== 'none')
            panelW = pn.offsetWidth || 0;
    }
    catch (e) { }
    var rightEdge = Math.max(boxW + pad * 2, sW - panelW);
    var sx = rightEdge - boxW - pad, sy = sH - boxH - pad;
    var wx = (sx - panX) / zm, wy = (sy - panY) / zm;
    var s = 1 / zm; // one screen pixel in world units
    cx.save();
    cx.translate(wx, wy);
    cx.scale(s, s);
    // Card
    cx.fillStyle = 'rgba(255,255,255,0.95)';
    cx.strokeStyle = '#0a2540';
    cx.lineWidth = 1.2;
    if (cx.roundRect) {
        cx.beginPath();
        cx.roundRect(0, 0, boxW, boxH, 8);
        cx.fill();
        cx.stroke();
    }
    else {
        cx.fillRect(0, 0, boxW, boxH);
        cx.strokeRect(0, 0, boxW, boxH);
    }
    var conc = JF_VIEW.conc;
    var title = conc ? (g.isSmoke ? 'Visibility through smoke' : 'CO concentration') : 'Air velocity';
    var unit = conc ? (g.isSmoke ? 'm' : 'ppm') : 'm/s';
    cx.fillStyle = '#0a2540';
    cx.font = 'bold 11px Outfit';
    cx.textAlign = 'left';
    cx.textBaseline = 'top';
    cx.fillText(title + '  (' + unit + ')', 10, 8);
    // Gradient bar
    var ramp = conc ? (g.isSmoke ? JF_RAMP_SMOKE : JF_RAMP_CO) : JF_RAMP_VEL;
    var bx = 10, by = 26, bw = boxW - 20, bh = 14;
    var lo = ramp[0][0], hi = ramp[ramp.length - 1][0];
    for (var i = 0; i < bw; i++) {
        var v = lo + (hi - lo) * (i / bw);
        var c = jfRampColor(ramp, v);
        cx.fillStyle = jfRgb(c, 1);
        cx.fillRect(bx + i, by, 1.5, bh);
    }
    cx.strokeStyle = '#546E7A';
    cx.lineWidth = 0.7;
    cx.strokeRect(bx, by, bw, bh);
    // Tick labels at the ramp stops
    cx.font = 'bold 7px "JetBrains Mono"';
    cx.fillStyle = '#37474F';
    cx.textAlign = 'center';
    var stops = conc ? (g.isSmoke ? [0, 5, 10, 20, 40, 100] : [0, 25, 50, 100, 200, 400]) : [0, 0.5, 1, 2.5, 4, 10];
    var lastX = -1e9;
    stops.forEach(function (v) {
        var fx = Math.max(bx + 7, Math.min(bx + bw - 7, bx + bw * ((v - lo) / (hi - lo || 1))));
        if (fx - lastX < 16)
            return; // skip a tick that would collide with the last
        lastX = fx;
        cx.fillText(String(v), fx, by + bh + 2);
    });
    // Key rows
    var y = by + bh + 16;
    cx.textAlign = 'left';
    cx.font = 'bold 8px Outfit';
    function keyRow(col, lb) {
        cx.fillStyle = col;
        cx.fillRect(10, y + 1, 10, 8);
        cx.strokeStyle = 'rgba(0,0,0,0.3)';
        cx.lineWidth = 0.5;
        cx.strokeRect(10, y + 1, 10, 8);
        cx.fillStyle = '#37474F';
        cx.fillText(lb, 25, y);
        y += 12;
    }
    if (JF_VIEW.dead)
        keyRow('rgba(183,28,28,0.7)', 'Dead zone < ' + JF_CFG.deadVel.toFixed(2) + ' m/s');
    if (JF_VIEW.coverage) {
        keyRow('rgba(46,125,50,0.6)', 'Swept ≥ ' + (res ? res.sweepTarget.toFixed(2) : '0.50') + ' m/s');
        keyRow('rgba(198,40,40,0.7)', 'Below target');
    }
    keyRow('#00BFA5', 'Jet fan discharge');
    keyRow('rgba(156,39,176,0.85)', 'Extract');
    keyRow('rgba(76,175,80,0.85)', 'Supply / make-up');
    // Headline numbers
    if (res) {
        cx.font = 'bold 8px "JetBrains Mono"';
        cx.fillStyle = '#0a2540';
        cx.fillText('Induced ' + res.meanVel.toFixed(2) + '   max ' + res.maxVel.toFixed(1) + ' m/s', 10, y);
        y += 11;
        cx.fillText('ACH ' + res.achAchieved.toFixed(2) + '   Dead ' + res.deadPct.toFixed(1) + ' %', 10, y);
        y += 11;
        if (!g.isSmoke)
            cx.fillText('CO peak ' + res.coMaxPpm.toFixed(0) + ' ppm  avg ' + res.coMeanPpm.toFixed(0), 10, y);
        else
            cx.fillText('v_cr ' + res.crit.vcr.toFixed(2) + ' m/s  vis min ' + res.visMin.toFixed(0) + ' m', 10, y);
    }
    cx.restore();
}
// ═══════════════════════════════════════════════════════════════════════════════
// INTERACTION
// ═══════════════════════════════════════════════════════════════════════════════
function jfUid() { return (typeof uid === 'function') ? uid() : (Date.now() + Math.random() * 100000); }
function jfOpen() {
    if (JF_MODE) {
        jfClose();
        return;
    }
    if (typeof cancelAllModes === 'function')
        cancelAllModes();
    JF_MODE = true;
    JF_TOOL = null;
    var pn = document.getElementById('jfPanel');
    if (pn)
        pn.style.display = 'block';
    var btn = document.getElementById('tbJetFan');
    if (btn)
        btn.classList.add('act');
    if (!JF_SEL_ZONE && JF_ZONES.length)
        JF_SEL_ZONE = JF_ZONES[0];
    jfRenderPanel();
    jfSyncAnim();
    draw();
    if (!JF_ZONES.length)
        showToast('Draw the car park ventilation zone to begin', 'orange');
}
function jfClose() {
    JF_MODE = false;
    JF_TOOL = null;
    _jfPts.length = 0;
    jfStopAnim();
    var pn = document.getElementById('jfPanel');
    if (pn)
        pn.style.display = 'none';
    var btn = document.getElementById('tbJetFan');
    if (btn)
        btn.classList.remove('act');
    var cm = document.getElementById('cMode');
    if (cm)
        cm.textContent = 'Select';
    draw();
}
function jfSetTool(t) {
    JF_TOOL = (JF_TOOL === t) ? null : t;
    _jfPts.length = 0;
    var msg = { zone: 'Click to add zone corners — double-click or Enter to close the polygon',
        fan: 'Click to place a jet fan — it is aimed along the current discharge angle',
        extract: 'Click to place an extract point / shaft',
        supply: 'Click to place a supply (make-up air) point / ramp opening',
        source: 'Click to place a CO or fire source',
        obst: 'Click to place a column / blockage',
        del: 'Click a jet fan, vent, source or column to delete it' }[JF_TOOL] || 'Select';
    var cm = document.getElementById('cMode');
    if (cm)
        cm.textContent = JF_TOOL ? ('JET FAN — ' + msg) : 'Select';
    jfRenderPanel();
    draw();
}
// Pick the nearest jet-fan entity to a world point, within a screen tolerance
function jfPick(p) {
    var tol = 14 / zm, best = null, bd = 1e18;
    function cand(kind, obj, x, y, r) {
        var d = Math.hypot(p.x - x, p.y - y);
        if (d <= Math.max(r, tol) && d < bd) {
            bd = d;
            best = { kind: kind, obj: obj };
        }
    }
    JF_FANS.forEach(function (f) { var pf = jfFanPerf(f.model, JF_CFG.rho); cand('fan', f, f.x, f.y, jfM2px(pf.d * 1.8)); });
    JF_VENTS.forEach(function (w) { cand('vent', w, w.x, w.y, jfM2px((w.size || 1) / 2) * 1.4); });
    JF_SOURCES.forEach(function (s) { cand('source', s, s.x, s.y, jfM2px(1.0)); });
    JF_OBST.forEach(function (o) { cand('obst', o, o.x, o.y, jfM2px(Math.max(o.r || 0, (o.w || 0.6) / 2)) * 1.4); });
    return best;
}
// Called from core.ts mousedown. Returns true when the click is consumed.
function jfHandleClick(p, e) {
    if (!JF_MODE)
        return false;
    // ── Zone polygon drawing
    if (JF_TOOL === 'zone') {
        _jfPts.push({ x: p.x, y: p.y });
        var cm = document.getElementById('cMode');
        if (cm)
            cm.textContent = 'JET FAN — zone: ' + _jfPts.length + ' points, ' +
                (_jfPts.length >= 3 ? jfPolyAreaM2(_jfPts).toFixed(1) + ' m², ' : '') + 'double-click or Enter to close';
        draw();
        return true;
    }
    // ── Delete
    if (JF_TOOL === 'del') {
        var hit = jfPick(p);
        if (!hit) {
            showToast('Nothing to delete here', 'orange');
            return true;
        }
        var arr = { fan: JF_FANS, vent: JF_VENTS, source: JF_SOURCES, obst: JF_OBST }[hit.kind];
        var i = arr.indexOf(hit.obj);
        if (i >= 0)
            arr.splice(i, 1);
        if (JF_SEL && JF_SEL.obj === hit.obj)
            JF_SEL = null;
        JF_GRID = null;
        JF_RESULT = null;
        _jfFieldCanvas = null;
        jfRenderPanel();
        draw();
        showToast('Deleted ' + (hit.obj.tag || hit.kind), 'green');
        return true;
    }
    // ── Placement
    if (JF_TOOL && JF_TOOL !== 'sel') {
        var z = JF_SEL_ZONE;
        if (!z) {
            showToast('Draw or select a ventilation zone first', 'red');
            return true;
        }
        if (!jfPtInPoly(p.x, p.y, z.pts) && JF_TOOL !== 'obst')
            showToast('Placed outside the zone boundary — it will be snapped to the nearest air cell', 'orange');
        if (JF_TOOL === 'fan') {
            var model = jfCfgVal('jfFanModel', 'JF400_UNI');
            var ang = parseFloat(jfCfgVal('jfFanAng', '0')) || 0;
            var f = { id: jfUid(), kind: 'fan', zoneId: z.id, tag: 'JF-' + String(_jfCtr.fan++).padStart(2, '0'),
                x: p.x, y: p.y, ang: ang, model: model, mode: 'normal', smokeRev: false,
                elev: (z.ceilH || 2.4) * 1000 - 350 };
            JF_FANS.push(f);
            JF_SEL = { kind: 'fan', obj: f };
        }
        else if (JF_TOOL === 'extract' || JF_TOOL === 'supply') {
            var cmh = parseFloat(jfCfgVal('jfVentCmh', '20000')) || 20000;
            var size = parseFloat(jfCfgVal('jfVentSize', '1.2')) || 1.2;
            var w = { id: jfUid(), kind: 'vent', zoneId: z.id, type: JF_TOOL,
                tag: (JF_TOOL === 'extract' ? 'EX-' : 'SA-') + String(_jfCtr.vent++).padStart(2, '0'),
                x: p.x, y: p.y, cmh: cmh, size: size };
            JF_VENTS.push(w);
            JF_SEL = { kind: 'vent', obj: w };
        }
        else if (JF_TOOL === 'source') {
            var st = jfCfgVal('jfSrcType', 'CAR_COLD');
            var n = parseInt(jfCfgVal('jfSrcCount', '1')) || 1;
            var s2 = { id: jfUid(), kind: 'source', zoneId: z.id, type: st, count: n,
                tag: 'SRC-' + String(_jfCtr.src++).padStart(2, '0'), x: p.x, y: p.y };
            JF_SOURCES.push(s2);
            JF_SEL = { kind: 'source', obj: s2 };
        }
        else if (JF_TOOL === 'obst') {
            var shape = jfCfgVal('jfObstShape', 'circle');
            var o = { id: jfUid(), kind: 'obst', zoneId: z.id, shape: shape,
                tag: 'C-' + String(_jfCtr.obst++).padStart(2, '0'), x: p.x, y: p.y,
                r: parseFloat(jfCfgVal('jfObstR', '0.35')) || 0.35,
                w: parseFloat(jfCfgVal('jfObstW', '0.6')) || 0.6,
                h: parseFloat(jfCfgVal('jfObstH', '0.6')) || 0.6 };
            JF_OBST.push(o);
            JF_SEL = { kind: 'obst', obj: o };
        }
        JF_GRID = null;
        JF_RESULT = null;
        _jfFieldCanvas = null;
        jfRenderPanel();
        draw();
        return true;
    }
    // ── Selection (no active tool): pick an entity, else pick a zone
    var hit2 = jfPick(p);
    if (hit2) {
        JF_SEL = hit2;
        jfRenderPanel();
        draw();
        return true;
    }
    for (var i2 = 0; i2 < JF_ZONES.length; i2++) {
        if (jfPtInPoly(p.x, p.y, JF_ZONES[i2].pts)) {
            JF_SEL_ZONE = JF_ZONES[i2];
            JF_SEL = null;
            if (JF_GRID && JF_GRID.zoneId !== JF_SEL_ZONE.id) {
                JF_GRID = null;
                JF_RESULT = null;
                _jfFieldCanvas = null;
            }
            jfRenderPanel();
            draw();
            return true;
        }
    }
    return false;
}
function jfCloseZone() {
    if (JF_TOOL !== 'zone' || _jfPts.length < 3) {
        if (JF_TOOL === 'zone')
            showToast('A zone needs at least 3 points', 'red');
        return false;
    }
    var z = { id: jfUid(), name: 'CAR PARK ZONE ' + _jfCtr.zone,
        tag: 'VZ-' + String(_jfCtr.zone++).padStart(2, '0'),
        pts: _jfPts.slice(), ceilH: parseFloat(jfCfgVal('jfZoneH', '2.40')) || 2.40,
        usage: jfCfgVal('jfZoneUse', 'carpark'), m2PerBay: 30 };
    JF_ZONES.push(z);
    JF_SEL_ZONE = z;
    _jfPts.length = 0;
    JF_TOOL = null;
    JF_GRID = null;
    JF_RESULT = null;
    _jfFieldCanvas = null;
    var cm = document.getElementById('cMode');
    if (cm)
        cm.textContent = 'Select';
    jfRenderPanel();
    draw();
    showToast('Zone created: ' + jfPolyAreaM2(z.pts).toFixed(1) + ' m² × ' + z.ceilH.toFixed(2) +
        ' m = ' + (jfPolyAreaM2(z.pts) * z.ceilH).toFixed(0) + ' m³', 'green');
    return true;
}
// Hooked to dblclick and Enter from core.ts
function jfHandleDblClick(p) { return jfCloseZone(); }
function jfHandleKey(e) {
    if (!JF_MODE)
        return false;
    if (e.key === 'Enter' && JF_TOOL === 'zone')
        return jfCloseZone();
    if (e.key === 'Escape') {
        if (JF_TOOL) {
            jfSetTool(null);
            return true;
        }
    }
    // Rotate the selected fan with [ and ]
    if (JF_SEL && JF_SEL.kind === 'fan' && (e.key === '[' || e.key === ']')) {
        JF_SEL.obj.ang = ((JF_SEL.obj.ang || 0) + (e.key === ']' ? 15 : -15) + 360) % 360;
        JF_GRID = null;
        JF_RESULT = null;
        jfRenderPanel();
        draw();
        return true;
    }
    return false;
}
function jfCancel() {
    JF_TOOL = null;
    _jfPts.length = 0;
}
// Read a panel input, falling back to a default when the panel is closed
function jfCfgVal(id, dflt) {
    var el = document.getElementById(id);
    if (!el)
        return dflt;
    var v = el.value;
    return (v === '' || v === null || v === undefined) ? dflt : v;
}
function jfSetView(k, v) {
    JF_VIEW[k] = v;
    if (k === 'conc' || k === 'coverage')
        _jfFieldCanvas = null;
    jfSyncAnim();
    jfRenderPanel();
    draw();
}
function jfSetCfg(k, v, num) {
    JF_CFG[k] = num ? (parseFloat(v) || 0) : v;
    if (k === 'scenario' || k === 'cell' || k === 'coanda') {
        JF_GRID = null;
        JF_RESULT = null;
        _jfFieldCanvas = null;
    }
    jfRenderPanel();
    draw();
}
function jfSetStd(k, v) { JF_CFG.stds[k] = v; if (JF_GRID && JF_SEL_ZONE)
    JF_RESULT = jfComputeMetrics(JF_GRID, JF_SEL_ZONE); jfRenderPanel(); draw(); }
function jfSetStdVal(k, fld, v) {
    if (!JF_STD[k])
        return;
    JF_STD[k][fld] = parseFloat(v) || 0;
    if (JF_GRID && JF_SEL_ZONE)
        JF_RESULT = jfComputeMetrics(JF_GRID, JF_SEL_ZONE);
    jfRenderPanel();
    draw();
}
// Fit the view to the selected zone, with a margin
function jfZoomZone() {
    var z = JF_SEL_ZONE;
    if (!z || !z.pts || z.pts.length < 3) {
        showToast('No zone selected', 'orange');
        return;
    }
    var bb = jfPolyBBox(z.pts);
    var sW = (typeof _cvLogW !== 'undefined') ? _cvLogW : cv.clientWidth;
    var sH = (typeof _cvLogH !== 'undefined') ? _cvLogH : cv.clientHeight;
    var panelW = 0;
    try {
        var pn = document.getElementById('jfPanel');
        if (pn && pn.style.display !== 'none')
            panelW = pn.offsetWidth || 0;
    }
    catch (e) { }
    var availW = Math.max(120, sW - panelW - 60), availH = Math.max(120, sH - 60);
    var k = Math.min(availW / Math.max(bb.w, 1), availH / Math.max(bb.h, 1));
    zm = Math.max(0.02, Math.min(40, k));
    panX = 30 + (availW - bb.w * zm) / 2 - bb.x0 * zm;
    panY = 30 + (availH - bb.h * zm) / 2 - bb.y0 * zm;
    draw();
}
function jfSelZone(id) {
    var z = JF_ZONES.find(function (x) { return String(x.id) === String(id); });
    if (!z)
        return;
    JF_SEL_ZONE = z;
    JF_SEL = null;
    JF_GRID = null;
    JF_RESULT = null;
    _jfFieldCanvas = null;
    jfRenderPanel();
    draw();
}
function jfZoneField(fld, v) {
    if (!JF_SEL_ZONE)
        return;
    JF_SEL_ZONE[fld] = (fld === 'name' || fld === 'usage') ? v : (parseFloat(v) || 0);
    JF_GRID = null;
    JF_RESULT = null;
    jfRenderPanel();
    draw();
}
function jfDelZone() {
    if (!JF_SEL_ZONE)
        return;
    var id = JF_SEL_ZONE.id;
    if (!confirm('Delete zone "' + JF_SEL_ZONE.name + '" and everything inside it?'))
        return;
    JF_ZONES = JF_ZONES.filter(function (z) { return z.id !== id; });
    JF_FANS = JF_FANS.filter(function (f) { return f.zoneId !== id; });
    JF_VENTS = JF_VENTS.filter(function (w) { return w.zoneId !== id; });
    JF_SOURCES = JF_SOURCES.filter(function (s) { return s.zoneId !== id; });
    JF_OBST = JF_OBST.filter(function (o) { return o.zoneId !== id; });
    JF_SEL_ZONE = JF_ZONES[0] || null;
    JF_SEL = null;
    JF_GRID = null;
    JF_RESULT = null;
    _jfFieldCanvas = null;
    jfRenderPanel();
    draw();
}
function jfSelField(fld, v) {
    if (!JF_SEL)
        return;
    var o = JF_SEL.obj;
    if (fld === 'model' || fld === 'mode' || fld === 'type' || fld === 'shape')
        o[fld] = v;
    else if (fld === 'smokeRev')
        o[fld] = !!v;
    else
        o[fld] = parseFloat(v) || 0;
    JF_GRID = null;
    JF_RESULT = null;
    _jfFieldCanvas = null;
    jfRenderPanel();
    draw();
}
// ── Bulk helpers ─────────────────────────────────────────────────────────────
// Zone geometry straight from the polygon, so the auto-layout can size the fan
// count before any grid exists.
function jfZoneGeom(z) {
    var areaM2 = jfPolyAreaM2(z.pts);
    var H = z.ceilH || 2.4;
    var bb = jfPolyBBox(z.pts);
    var L = Math.max(bb.w, bb.h) / ppm; // flow path length
    var W = areaM2 / Math.max(L, 1); // equivalent width
    var Acs = W * H;
    var Dh = 4 * Acs / (2 * (W + H));
    return { areaM2: areaM2, H: H, L: L, W: W, Acs: Acs, Dh: Dh, bb: bb, horiz: bb.w >= bb.h, vol: areaM2 * H };
}
// Thrust needed to establish v across the zone cross-section
function jfThrustFor(z, v) {
    var gm = jfZoneGeom(z);
    var rho = JF_CFG.rho || 1.165;
    var dP = (JF_CFG.frictionLambda * (gm.L / Math.max(gm.Dh, 0.3)) + JF_CFG.entryLoss) * rho * v * v / 2;
    return dP * gm.Acs + rho * (v * gm.Acs) * v;
}
// Lay out jet fans: enough of them to deliver the thrust the design velocity
// needs, distributed so no point of the floor is further than the fan throw from
// a fan. Spacing and lateral pitch come from the certified throw.
function jfAutoLayout() {
    var z = JF_SEL_ZONE;
    if (!z) {
        showToast('Select a zone first', 'red');
        return;
    }
    var model = jfCfgVal('jfFanModel', 'JF400_UNI');
    JF_CFG.rho = 101325 / (287.05 * (273.15 + jfTamb()));
    var perf = jfFanPerf(model, JF_CFG.rho);
    var gm = jfZoneGeom(z);
    // Design velocity: the critical velocity in fire mode, the code sweep target
    // in normal operation — whichever scenario is selected.
    var vDes = (JF_CFG.scenario === 'smoke')
        ? jfCriticalVelocity(gm.H, gm.W, JF_CFG.fireMW, JF_CFG.fireGrade, jfTamb()).vcr
        : jfSweepTarget();
    var Treq = jfThrustFor(z, vDes);
    var perFan = perf.T * (JF_CFG.instEff || 0.8);
    var nReq = Math.max(1, Math.ceil(Treq / Math.max(perFan, 1e-6)));
    // Existing running fans already contribute
    var existing = JF_FANS.filter(function (f) { return f.zoneId === z.id && f.mode !== 'off'; }).length;
    var nAdd = Math.max(0, nReq - existing);
    if (nAdd === 0) {
        showToast('Already ' + existing + ' fans for ' + Treq.toFixed(0) + ' N required at ' + vDes.toFixed(2) +
            ' m/s — no more needed', 'green');
        return;
    }
    // Aim the sweep at the mean extract position, snapped to the dominant axis
    var ang;
    var exs = JF_VENTS.filter(function (w) { return w.zoneId === z.id && w.type === 'extract'; });
    if (exs.length) {
        var cen = jfPolyCentroid(z.pts);
        var ex = 0, ey = 0;
        exs.forEach(function (w) { ex += w.x; ey += w.y; });
        ex /= exs.length;
        ey /= exs.length;
        ang = Math.round(Math.atan2(ey - cen.y, ex - cen.x) * 180 / Math.PI / 90) * 90;
    }
    else
        ang = gm.horiz ? 0 : 90;
    // Rows across the flow, columns along it. Cap the spacing at the throw so the
    // jets chain, and choose the grid that fits nAdd fans most evenly.
    var sf = Math.max(0.1, Math.min(1, JF_CFG.spacingFactor || 0.35));
    var alongM = (ang % 180 === 0) ? gm.bb.w / ppm : gm.bb.h / ppm;
    var acrossM = (ang % 180 === 0) ? gm.bb.h / ppm : gm.bb.w / ppm;
    var maxAlong = Math.max(1, Math.floor(alongM / Math.max(8, perf.thrw * sf)) + 1);
    var maxAcross = Math.max(1, Math.round(acrossM / Math.max(6, perf.thrw * sf * 0.6)));
    var cols = Math.min(maxAlong, Math.max(1, Math.ceil(nAdd / maxAcross)));
    var rows = Math.max(1, Math.ceil(nAdd / cols));
    if (rows > maxAcross) {
        rows = maxAcross;
        cols = Math.max(1, Math.ceil(nAdd / rows));
    }
    var pitchAlong = alongM / (cols + 1);
    var pitchAcross = acrossM / (rows + 1);
    var added = 0;
    for (var r = 1; r <= rows; r++) {
        for (var c = 1; c <= cols; c++) {
            if (added >= nAdd)
                break;
            var aM = pitchAlong * c, bM = pitchAcross * r;
            var x = (ang % 180 === 0) ? gm.bb.x0 + aM * ppm : gm.bb.x0 + bM * ppm;
            var y = (ang % 180 === 0) ? gm.bb.y0 + bM * ppm : gm.bb.y0 + aM * ppm;
            if (!jfPtInPoly(x, y, z.pts))
                continue;
            if (jfDistToPoly(x, y, z.pts) < jfM2px(0.8))
                continue;
            if (JF_OBST.some(function (o) { return o.zoneId === z.id && Math.hypot(o.x - x, o.y - y) < jfM2px(0.9); }))
                continue;
            if (JF_FANS.some(function (f) { return f.zoneId === z.id && Math.hypot(f.x - x, f.y - y) < jfM2px(2.0); }))
                continue;
            JF_FANS.push({ id: jfUid(), kind: 'fan', zoneId: z.id,
                tag: 'JF-' + String(_jfCtr.fan++).padStart(2, '0'),
                x: x, y: y, ang: (ang + 360) % 360, model: model, mode: 'normal', smokeRev: false,
                elev: (z.ceilH || 2.4) * 1000 - 350 });
            added++;
        }
    }
    JF_GRID = null;
    JF_RESULT = null;
    _jfFieldCanvas = null;
    jfRenderPanel();
    draw();
    if (!added) {
        showToast('No room for an automatic layout — reduce the fan spacing factor or place fans manually', 'orange');
        return;
    }
    var shortfall = (existing + added) < nReq;
    showToast('Placed ' + added + ' × ' + perf.lb + ' in a ' + rows + ' × ' + cols + ' grid at ' +
        pitchAlong.toFixed(1) + ' m × ' + pitchAcross.toFixed(1) + ' m centres, aimed ' + Math.round(ang) + '°. ' +
        nReq + ' fans needed for ' + Treq.toFixed(0) + ' N at ' + vDes.toFixed(2) + ' m/s' +
        (shortfall ? ' — still short, the zone cannot hold enough of this model' : ''), shortfall ? 'orange' : 'green');
}
// Size the extract and make-up air from the governing ACH, then place the vents
// at opposite ends of the zone if none exist yet.
function jfAutoVents() {
    var z = JF_SEL_ZONE;
    if (!z) {
        showToast('Select a zone first', 'red');
        return;
    }
    var areaM2 = jfPolyAreaM2(z.pts), vol = areaM2 * (z.ceilH || 2.4);
    // Governing requirement across the selected standards
    var achReq = 0, gov = '';
    Object.keys(JF_CFG.stds).forEach(function (k) {
        if (!JF_CFG.stds[k] || !JF_STD[k])
            return;
        var st = JF_STD[k], a;
        if (k === 'ashrae')
            a = ((st.rateLs || 0.75) * areaM2 * 3.6) / Math.max(vol, 1);
        else
            a = JF_CFG.scenario === 'smoke' ? (st.achSmoke || 0) : (st.achNormal || 0);
        if (a > achReq) {
            achReq = a;
            gov = st.name;
        }
    });
    if (achReq <= 0) {
        showToast('Enable at least one standard first', 'red');
        return;
    }
    var totalCmh = achReq * vol;
    var exs = JF_VENTS.filter(function (w) { return w.zoneId === z.id && w.type === 'extract'; });
    var sas = JF_VENTS.filter(function (w) { return w.zoneId === z.id && w.type === 'supply'; });
    var bb = jfPolyBBox(z.pts), cen = jfPolyCentroid(z.pts);
    var horiz = bb.w >= bb.h;
    function placeAt(fx, fy, type) {
        // Walk inward until the point lands inside the zone
        for (var t = 0; t <= 0.45; t += 0.02) {
            var x = fx + (cen.x - fx) * t, y = fy + (cen.y - fy) * t;
            if (jfPtInPoly(x, y, z.pts))
                return { x: x, y: y };
        }
        return { x: cen.x, y: cen.y };
    }
    if (!exs.length) {
        var pe = placeAt(horiz ? bb.x1 : cen.x, horiz ? cen.y : bb.y1, 'extract');
        var w1 = { id: jfUid(), kind: 'vent', zoneId: z.id, type: 'extract',
            tag: 'EX-' + String(_jfCtr.vent++).padStart(2, '0'), x: pe.x, y: pe.y, cmh: 0, size: 1.6 };
        JF_VENTS.push(w1);
        exs = [w1];
    }
    if (!sas.length) {
        var ps = placeAt(horiz ? bb.x0 : cen.x, horiz ? cen.y : bb.y0, 'supply');
        var w2 = { id: jfUid(), kind: 'vent', zoneId: z.id, type: 'supply',
            tag: 'SA-' + String(_jfCtr.vent++).padStart(2, '0'), x: ps.x, y: ps.y, cmh: 0, size: 1.6 };
        JF_VENTS.push(w2);
        sas = [w2];
    }
    // 100 % extract, 85 % mechanical make-up (the balance infiltrates via the ramp)
    exs.forEach(function (w) { w.cmh = Math.round(totalCmh / exs.length); });
    sas.forEach(function (w) { w.cmh = Math.round(totalCmh * 0.85 / sas.length); });
    JF_GRID = null;
    JF_RESULT = null;
    _jfFieldCanvas = null;
    jfRenderPanel();
    draw();
    showToast('Sized for ' + achReq.toFixed(1) + ' ACH (' + gov + ') = ' + Math.round(totalCmh) +
        ' CMH extract, ' + Math.round(totalCmh * 0.85) + ' CMH make-up', 'green');
}
// ═══════════════════════════════════════════════════════════════════════════════
// PANEL UI
// ═══════════════════════════════════════════════════════════════════════════════
function jfEsc(s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function jfRenderPanel() {
    var c = document.getElementById('jfContent');
    if (!c)
        return;
    var z = JF_SEL_ZONE, res = JF_RESULT;
    var h = '';
    function sec(title, body, open) {
        return '<details ' + (open ? 'open' : '') + ' style="margin-bottom:8px;border:1px solid #e0e0e0;border-radius:6px;overflow:hidden">' +
            '<summary style="padding:7px 9px;background:#ECEFF1;font-weight:800;font-size:0.68rem;cursor:pointer;color:#0a2540">' + title + '</summary>' +
            '<div style="padding:8px 9px">' + body + '</div></details>';
    }
    function btn(lb, fn, col, wide) {
        return '<button onclick="' + fn + '" style="padding:6px 8px;background:' + col + ';color:#fff;border:none;border-radius:5px;' +
            'font-weight:700;font-size:0.63rem;cursor:pointer;' + (wide ? 'width:100%;' : '') + 'margin:2px 0">' + lb + '</button>';
    }
    function tbtn(lb, tool, col) {
        var on = JF_TOOL === tool;
        return '<button onclick="jfSetTool(\'' + tool + '\')" style="padding:6px 4px;background:' + (on ? col : '#fff') + ';color:' + (on ? '#fff' : '#37474F') +
            ';border:1.5px solid ' + col + ';border-radius:5px;font-weight:700;font-size:0.6rem;cursor:pointer">' + lb + '</button>';
    }
    function chk(lb, k, v) {
        return '<label style="display:flex;align-items:center;gap:5px;font-size:0.63rem;padding:2px 0;cursor:pointer">' +
            '<input type="checkbox" ' + (v ? 'checked' : '') + ' onchange="jfSetView(\'' + k + '\',this.checked)" style="margin:0">' + lb + '</label>';
    }
    function num(lb, id, val, step, oninput, unit) {
        return '<div style="margin-bottom:5px"><div style="font-size:0.57rem;color:#607D8B;font-weight:700;text-transform:uppercase;letter-spacing:0.3px">' + lb +
            (unit ? ' <span style="color:#90A4AE">(' + unit + ')</span>' : '') + '</div>' +
            '<input id="' + id + '" type="number" step="' + step + '" value="' + val + '" ' + (oninput ? 'oninput="' + oninput + '"' : '') +
            ' style="width:100%;padding:4px 6px;border:1px solid #CFD8DC;border-radius:4px;font-size:0.65rem;font-family:\'JetBrains Mono\',monospace"></div>';
    }
    // ── ZONE ───────────────────────────────────────────────────────────────────
    var zb = '';
    zb += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:6px">' +
        tbtn('⬚ Draw Zone', 'zone', '#00897B') +
        btn('⤢ Zoom to Zone', 'jfZoomZone()', '#00838F') +
        btn('✖ Delete Zone', 'jfDelZone()', '#C62828') +
        btn('⟳ Re-run', 'jfSolve()', '#D50000') + '</div>';
    if (JF_ZONES.length) {
        zb += '<div style="font-size:0.57rem;color:#607D8B;font-weight:700;text-transform:uppercase">Active zone</div>';
        zb += '<select onchange="jfSelZone(this.value)" style="width:100%;padding:4px;border:1px solid #CFD8DC;border-radius:4px;font-size:0.65rem;margin-bottom:6px">';
        JF_ZONES.forEach(function (zz) {
            zb += '<option value="' + zz.id + '"' + (z && z.id === zz.id ? ' selected' : '') + '>' + jfEsc(zz.tag + ' — ' + zz.name) +
                ' (' + jfPolyAreaM2(zz.pts).toFixed(0) + ' m²)</option>';
        });
        zb += '</select>';
    }
    if (z) {
        var aM2 = jfPolyAreaM2(z.pts), vol = aM2 * (z.ceilH || 2.4);
        zb += '<div style="margin-bottom:5px"><div style="font-size:0.57rem;color:#607D8B;font-weight:700;text-transform:uppercase">Zone name</div>' +
            '<input value="' + jfEsc(z.name) + '" oninput="jfZoneField(\'name\',this.value)" style="width:100%;padding:4px 6px;border:1px solid #CFD8DC;border-radius:4px;font-size:0.65rem"></div>';
        zb += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
            num('Clear height', 'jfZoneHSel', (z.ceilH || 2.4).toFixed(2), '0.05', 'jfZoneField(\'ceilH\',this.value)', 'm') +
            num('Area per bay', 'jfZoneBay', (z.m2PerBay || 30), '1', 'jfZoneField(\'m2PerBay\',this.value)', 'm²') + '</div>';
        zb += '<div style="background:#E0F2F1;border-radius:5px;padding:6px;font-size:0.63rem;font-family:\'JetBrains Mono\',monospace;line-height:1.55">' +
            '<b>' + aM2.toFixed(1) + ' m²</b> floor &nbsp;×&nbsp; ' + (z.ceilH || 2.4).toFixed(2) + ' m &nbsp;=&nbsp; <b>' + vol.toFixed(0) + ' m³</b><br>' +
            'Perimeter ' + jfPolyPerimM(z.pts).toFixed(1) + ' m &nbsp;|&nbsp; ≈ ' + Math.floor(aM2 / Math.max(1, z.m2PerBay || 30)) + ' bays</div>';
    }
    else {
        zb += '<div style="background:#FFF3E0;border-radius:5px;padding:7px;font-size:0.63rem;color:#E65100">' +
            'No zone yet. Click <b>Draw Zone</b>, click the car park corners on the plan, then double-click (or press Enter) to close the polygon.</div>';
    }
    zb += '<div style="margin-top:6px">' + num('Default clear height for new zones', 'jfZoneH', '2.40', '0.05', '', 'm') + '</div>';
    h += sec('① &nbsp;VENTILATION ZONE', zb, true);
    // ── EQUIPMENT ──────────────────────────────────────────────────────────────
    var eb = '';
    eb += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:7px">' +
        tbtn('➤ Jet Fan', 'fan', '#00838F') +
        tbtn('⬇ Extract', 'extract', '#7B1FA2') +
        tbtn('⬆ Supply', 'supply', '#2E7D32') +
        tbtn('● CO Source', 'source', '#EF6C00') +
        tbtn('■ Column', 'obst', '#455A64') +
        tbtn('✖ Delete', 'del', '#C62828') + '</div>';
    // Fan model picker
    eb += '<div style="font-size:0.57rem;color:#607D8B;font-weight:700;text-transform:uppercase">Jet fan model (for new fans)</div>';
    eb += '<select id="jfFanModel" onchange="jfRenderPanel()" style="width:100%;padding:4px;border:1px solid #CFD8DC;border-radius:4px;font-size:0.62rem;margin-bottom:4px">';
    var curModel = jfCfgVal('jfFanModel', 'JF400_UNI');
    Object.keys(JF_FAN_DB).forEach(function (k) {
        var pf = jfFanPerf(k, JF_CFG.rho);
        eb += '<option value="' + k + '"' + (k === curModel ? ' selected' : '') + '>' + jfEsc(pf.lb) + ' — ' + pf.T.toFixed(0) + ' N, ' + pf.kW.toFixed(2) + ' kW</option>';
    });
    eb += '</select>';
    var cp = jfFanPerf(curModel, JF_CFG.rho);
    eb += '<div style="background:#E0F7FA;border-radius:5px;padding:6px;font-size:0.6rem;font-family:\'JetBrains Mono\',monospace;line-height:1.5;margin-bottom:5px">' +
        jfEsc(cp.mfr) + '<br>⌀ ' + cp.dia + ' mm &nbsp;|&nbsp; ' + cp.v0.toFixed(1) + ' m/s outlet &nbsp;|&nbsp; ' + Math.round(cp.Qcmh) + ' CMH<br>' +
        'Thrust <b>' + cp.T.toFixed(0) + ' N</b> &nbsp;|&nbsp; Throw to 1 m/s <b>' + cp.thrw.toFixed(1) + ' m</b><br>' +
        cp.kW.toFixed(2) + ' kW &nbsp;|&nbsp; ' + cp.dB + ' dB(A) &nbsp;|&nbsp; ' + jfEsc(cp.cls) + (cp.rev ? ' &nbsp;|&nbsp; reversible' : '') + '</div>';
    eb += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
        num('Discharge angle', 'jfFanAng', '0', '15', '', '° CW from +X') +
        num('Vent duty', 'jfVentCmh', '20000', '500', '', 'CMH') + '</div>';
    eb += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
        num('Vent size', 'jfVentSize', '1.2', '0.1', '', 'm') +
        num('Source count', 'jfSrcCount', '1', '1', '', 'cars') + '</div>';
    eb += '<div style="font-size:0.57rem;color:#607D8B;font-weight:700;text-transform:uppercase">CO / fire source type</div>';
    eb += '<select id="jfSrcType" style="width:100%;padding:4px;border:1px solid #CFD8DC;border-radius:4px;font-size:0.62rem;margin-bottom:5px">';
    var curSrc = jfCfgVal('jfSrcType', 'CAR_COLD');
    Object.keys(JF_SRC_DB).forEach(function (k) {
        var d = JF_SRC_DB[k];
        eb += '<option value="' + k + '"' + (k === curSrc ? ' selected' : '') + '>' + jfEsc(d.lb) +
            (d.co ? (' — ' + (d.co * 1000).toFixed(1) + ' mg/s CO') : ' — smoke') + '</option>';
    });
    eb += '</select>';
    eb += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
        '<div><div style="font-size:0.57rem;color:#607D8B;font-weight:700;text-transform:uppercase">Column shape</div>' +
        '<select id="jfObstShape" style="width:100%;padding:4px;border:1px solid #CFD8DC;border-radius:4px;font-size:0.62rem"><option value="circle">Circular</option><option value="rect">Rectangular</option></select></div>' +
        num('Column radius', 'jfObstR', '0.35', '0.05', '', 'm') + '</div>';
    eb += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
        num('Column width', 'jfObstW', '0.60', '0.05', '', 'm') +
        num('Column depth', 'jfObstH', '0.60', '0.05', '', 'm') + '</div>';
    eb += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:6px">' +
        btn('⚡ Auto-Place Fans', 'jfAutoLayout()', '#00838F') +
        btn('⚙ Auto-Size Vents', 'jfAutoVents()', '#7B1FA2') + '</div>';
    if (z) {
        var nf = JF_FANS.filter(function (f) { return f.zoneId === z.id; }).length;
        var nv = JF_VENTS.filter(function (w) { return w.zoneId === z.id; }).length;
        var ns = JF_SOURCES.filter(function (s) { return s.zoneId === z.id; }).length;
        var no = JF_OBST.filter(function (o) { return o.zoneId === z.id; }).length;
        eb += '<div style="margin-top:6px;font-size:0.6rem;font-family:\'JetBrains Mono\',monospace;color:#546E7A">' +
            nf + ' fans &nbsp;|&nbsp; ' + nv + ' vents &nbsp;|&nbsp; ' + ns + ' sources &nbsp;|&nbsp; ' + no + ' columns</div>';
    }
    h += sec('② &nbsp;FANS, VENTS &amp; SOURCES', eb, true);
    // ── SELECTED ENTITY ────────────────────────────────────────────────────────
    if (JF_SEL) {
        var o = JF_SEL.obj, ib = '';
        ib += '<div style="font-size:0.68rem;font-weight:800;color:#0a2540;margin-bottom:5px">' + jfEsc(o.tag || JF_SEL.kind) + '</div>';
        if (JF_SEL.kind === 'fan') {
            var pf = jfFanPerf(o.model, JF_CFG.rho);
            ib += '<div style="font-size:0.57rem;color:#607D8B;font-weight:700;text-transform:uppercase">Model</div>';
            ib += '<select onchange="jfSelField(\'model\',this.value)" style="width:100%;padding:4px;border:1px solid #CFD8DC;border-radius:4px;font-size:0.62rem;margin-bottom:5px">';
            Object.keys(JF_FAN_DB).forEach(function (k) {
                ib += '<option value="' + k + '"' + (k === o.model ? ' selected' : '') + '>' + jfEsc(JF_FAN_DB[k].lb) + '</option>';
            });
            ib += '</select>';
            ib += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
                num('Discharge angle', 'jfSelAng', (o.ang || 0), '15', 'jfSelField(\'ang\',this.value)', '°') +
                num('Mounting elevation', 'jfSelElev', Math.round(o.elev || 0), '50', 'jfSelField(\'elev\',this.value)', 'mm AFFL') + '</div>';
            ib += '<div style="font-size:0.57rem;color:#607D8B;font-weight:700;text-transform:uppercase">Operating mode</div>';
            ib += '<select onchange="jfSelField(\'mode\',this.value)" style="width:100%;padding:4px;border:1px solid #CFD8DC;border-radius:4px;font-size:0.62rem;margin-bottom:5px">' +
                '<option value="normal"' + (o.mode === 'normal' ? ' selected' : '') + '>Running</option>' +
                '<option value="off"' + (o.mode === 'off' ? ' selected' : '') + '>Off / standby (excluded from the solve)</option></select>';
            if (pf.rev)
                ib += '<label style="display:flex;align-items:center;gap:5px;font-size:0.63rem;cursor:pointer;margin-bottom:5px">' +
                    '<input type="checkbox" ' + (o.smokeRev ? 'checked' : '') + ' onchange="jfSelField(\'smokeRev\',this.checked)">Reverse in the smoke scenario</label>';
            ib += '<div style="background:#E0F7FA;border-radius:5px;padding:6px;font-size:0.6rem;font-family:\'JetBrains Mono\',monospace;line-height:1.5">' +
                'Thrust ' + pf.T.toFixed(1) + ' N &nbsp;|&nbsp; ' + Math.round(pf.Qcmh) + ' CMH &nbsp;|&nbsp; throw ' + pf.thrw.toFixed(1) + ' m<br>' +
                pf.kW.toFixed(2) + ' kW &nbsp;|&nbsp; ' + pf.dB + ' dB(A) &nbsp;|&nbsp; ' + jfEsc(pf.cls) + '</div>';
            ib += '<div style="font-size:0.58rem;color:#78909C;margin-top:4px">Press <b>[</b> / <b>]</b> to rotate the selected fan by 15°.</div>';
        }
        else if (JF_SEL.kind === 'vent') {
            ib += '<div style="font-size:0.57rem;color:#607D8B;font-weight:700;text-transform:uppercase">Type</div>' +
                '<select onchange="jfSelField(\'type\',this.value)" style="width:100%;padding:4px;border:1px solid #CFD8DC;border-radius:4px;font-size:0.62rem;margin-bottom:5px">' +
                '<option value="extract"' + (o.type === 'extract' ? ' selected' : '') + '>Extract / smoke shaft</option>' +
                '<option value="supply"' + (o.type === 'supply' ? ' selected' : '') + '>Supply / make-up / ramp opening</option></select>';
            ib += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
                num('Volume flow', 'jfSelCmh', Math.round(o.cmh || 0), '500', 'jfSelField(\'cmh\',this.value)', 'CMH') +
                num('Opening size', 'jfSelSize', (o.size || 1.2), '0.1', 'jfSelField(\'size\',this.value)', 'm') + '</div>';
            var fa = Math.PI * Math.pow((o.size || 1.2) / 2, 2);
            ib += '<div style="background:#F3E5F5;border-radius:5px;padding:6px;font-size:0.6rem;font-family:\'JetBrains Mono\',monospace">' +
                'Face velocity ≈ ' + (((o.cmh || 0) / 3600) / Math.max(fa, 0.01)).toFixed(2) + ' m/s over ' + fa.toFixed(2) + ' m²</div>';
        }
        else if (JF_SEL.kind === 'source') {
            ib += '<div style="font-size:0.57rem;color:#607D8B;font-weight:700;text-transform:uppercase">Source type</div>' +
                '<select onchange="jfSelField(\'type\',this.value)" style="width:100%;padding:4px;border:1px solid #CFD8DC;border-radius:4px;font-size:0.62rem;margin-bottom:5px">';
            Object.keys(JF_SRC_DB).forEach(function (k) {
                ib += '<option value="' + k + '"' + (k === o.type ? ' selected' : '') + '>' + jfEsc(JF_SRC_DB[k].lb) + '</option>';
            });
            ib += '</select>';
            ib += num('Number of vehicles', 'jfSelCount', (o.count || 1), '1', 'jfSelField(\'count\',this.value)', '');
            var sd = JF_SRC_DB[o.type] || JF_SRC_DB.CAR_COLD;
            ib += '<div style="background:#FFF3E0;border-radius:5px;padding:6px;font-size:0.6rem;font-family:\'JetBrains Mono\',monospace">' +
                (sd.co ? ('CO ' + (sd.co * (o.count || 1) * 1000).toFixed(1) + ' mg/s total') : 'Smoke plume source') + '<br>' + jfEsc(sd.note) + '</div>';
        }
        else if (JF_SEL.kind === 'obst') {
            ib += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
                num('Radius', 'jfSelR', (o.r || 0.35), '0.05', 'jfSelField(\'r\',this.value)', 'm') +
                num('Width', 'jfSelW', (o.w || 0.6), '0.05', 'jfSelField(\'w\',this.value)', 'm') + '</div>' +
                num('Depth', 'jfSelH', (o.h || 0.6), '0.05', 'jfSelField(\'h\',this.value)', 'm');
        }
        h += sec('③ &nbsp;SELECTED: ' + jfEsc(o.tag || ''), ib, true);
    }
    // ── SOLVER ─────────────────────────────────────────────────────────────────
    var sb = '';
    sb += '<div style="font-size:0.57rem;color:#607D8B;font-weight:700;text-transform:uppercase">Scenario</div>';
    sb += '<select onchange="jfSetCfg(\'scenario\',this.value)" style="width:100%;padding:4px;border:1px solid #CFD8DC;border-radius:4px;font-size:0.63rem;margin-bottom:6px">' +
        '<option value="pollution"' + (JF_CFG.scenario === 'pollution' ? ' selected' : '') + '>Normal — CO / pollution control</option>' +
        '<option value="smoke"' + (JF_CFG.scenario === 'smoke' ? ' selected' : '') + '>Fire — smoke clearance / containment</option></select>';
    sb += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
        num('Grid cell size', 'jfCell', JF_CFG.cell, '0.05', 'jfSetCfg(\'cell\',this.value,1)', 'm') +
        num('Ambient temperature', 'jfTamb', JF_CFG.tAmb, '1', 'jfSetCfg(\'tAmb\',this.value,1)', '°C') + '</div>';
    sb += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
        num('Projection iterations', 'jfProjIter', JF_CFG.projIter, '10', 'jfSetCfg(\'projIter\',this.value,1)', '') +
        num('Transport sweeps (max)', 'jfScalarSteps', JF_CFG.scalarSteps, '500', 'jfSetCfg(\'scalarSteps\',this.value,1)', '') + '</div>';
    sb += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
        num('Turbulent diffusivity', 'jfDiff', JF_CFG.diffusivity, '0.01', 'jfSetCfg(\'diffusivity\',this.value,1)', 'm²/s') +
        num('Dead-zone threshold', 'jfDeadVel', JF_CFG.deadVel, '0.05', 'jfSetCfg(\'deadVel\',this.value,1)', 'm/s') + '</div>';
    sb += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
        num('Design fire', 'jfFireMW', JF_CFG.fireMW, '0.5', 'jfSetCfg(\'fireMW\',this.value,1)', 'MW') +
        num('Ramp gradient at fire', 'jfFireGrade', JF_CFG.fireGrade, '1', 'jfSetCfg(\'fireGrade\',this.value,1)', '%') + '</div>';
    sb += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
        num('Thrust install. efficiency', 'jfInstEff', JF_CFG.instEff, '0.05', 'jfSetCfg(\'instEff\',this.value,1)', '0–1') +
        num('Friction factor', 'jfLambda', JF_CFG.frictionLambda, '0.005', 'jfSetCfg(\'frictionLambda\',this.value,1)', 'λ') + '</div>';
    sb += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' +
        num('Escape visibility criterion', 'jfVisCrit', JF_CFG.visCrit, '1', 'jfSetCfg(\'visCrit\',this.value,1)', 'm') +
        num('Fan spacing / throw', 'jfSpacingF', JF_CFG.spacingFactor, '0.05', 'jfSetCfg(\'spacingFactor\',this.value,1)', '0–1') + '</div>';
    sb += '<label style="display:flex;align-items:center;gap:5px;font-size:0.63rem;cursor:pointer;margin:4px 0">' +
        '<input type="checkbox" ' + (JF_CFG.coanda ? 'checked' : '') + ' onchange="jfSetCfg(\'coanda\',this.checked)">' +
        'Coandă ceiling attachment (slower decay, K=7.0)</label>';
    sb += btn('▶ &nbsp;RUN SIMULATION', 'jfSolve()', '#D50000', true);
    if (res)
        sb += '<div style="font-size:0.58rem;color:#78909C;margin-top:4px;font-family:\'JetBrains Mono\',monospace">' +
            res.nx + '×' + res.ny + ' cells @ ' + res.cell.toFixed(2) + ' m &nbsp;|&nbsp; ' + res.cells + ' air cells &nbsp;|&nbsp; ' + res.solveMs + ' ms</div>';
    h += sec('④ &nbsp;SOLVER', sb, !res);
    // ── DISPLAY ────────────────────────────────────────────────────────────────
    var db = '';
    db += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px">' +
        chk('Velocity field', 'velocity', JF_VIEW.velocity) +
        chk('Streamlines', 'streamlines', JF_VIEW.streamlines) +
        chk('Vector arrows', 'vectors', JF_VIEW.vectors) +
        chk(JF_CFG.scenario === 'smoke' ? 'Smoke field' : 'CO field', 'conc', JF_VIEW.conc) +
        chk('Dead zones', 'dead', JF_VIEW.dead) +
        chk('Coverage mask', 'coverage', JF_VIEW.coverage) +
        chk('Legend', 'legend', JF_VIEW.legend) +
        chk('Labels', 'labels', JF_VIEW.labels) + '</div>';
    db += '<div style="font-size:0.58rem;color:#78909C;margin-top:5px">The CO / smoke field replaces the velocity colours when both are on. Streamlines animate while the panel is open.</div>';
    h += sec('⑤ &nbsp;DISPLAY', db, true);
    // ── STANDARDS ──────────────────────────────────────────────────────────────
    var tb = '';
    tb += '<div style="background:#FFF8E1;border-left:3px solid #F9A825;padding:7px;font-size:0.6rem;color:#6D4C41;margin-bottom:7px;line-height:1.5">' +
        '<b>Every value below is editable.</b> Air change rates and CO limits for car parks differ by jurisdiction, occupancy and project revision — confirm each against the project DBR and the Authority Having Jurisdiction before issuing a design.</div>';
    Object.keys(JF_STD).forEach(function (k) {
        var st = JF_STD[k], on = !!JF_CFG.stds[k];
        tb += '<div style="border:1px solid ' + (on ? '#00897B' : '#E0E0E0') + ';border-radius:5px;padding:6px;margin-bottom:6px">';
        tb += '<label style="display:flex;align-items:center;gap:6px;font-size:0.65rem;font-weight:800;cursor:pointer;color:#0a2540">' +
            '<input type="checkbox" ' + (on ? 'checked' : '') + ' onchange="jfSetStd(\'' + k + '\',this.checked)">' + jfEsc(st.name) + '</label>';
        tb += '<div style="font-size:0.55rem;color:#78909C;margin:3px 0 5px">' + jfEsc(st.ref) + '</div>';
        if (on) {
            tb += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px">';
            if (k === 'ashrae') {
                tb += num('Rate', 'jfStd_' + k + '_rateLs', st.rateLs, '0.05', 'jfSetStdVal(\'' + k + '\',\'rateLs\',this.value)', 'L/s.m²');
            }
            else {
                tb += num('Normal', 'jfStd_' + k + '_achNormal', st.achNormal, '0.5', 'jfSetStdVal(\'' + k + '\',\'achNormal\',this.value)', 'ACH');
                tb += num('Smoke', 'jfStd_' + k + '_achSmoke', st.achSmoke, '0.5', 'jfSetStdVal(\'' + k + '\',\'achSmoke\',this.value)', 'ACH');
            }
            tb += num('Sweep velocity', 'jfStd_' + k + '_sweepVel', st.sweepVel, '0.05', 'jfSetStdVal(\'' + k + '\',\'sweepVel\',this.value)', 'm/s');
            tb += num('Max dead area', 'jfStd_' + k + '_maxDead', st.maxDead, '0.5', 'jfSetStdVal(\'' + k + '\',\'maxDead\',this.value)', '%');
            tb += num('CO average', 'jfStd_' + k + '_coAvg', st.coAvg, '1', 'jfSetStdVal(\'' + k + '\',\'coAvg\',this.value)', 'ppm');
            tb += num('CO peak', 'jfStd_' + k + '_coPeak', st.coPeak, '5', 'jfSetStdVal(\'' + k + '\',\'coPeak\',this.value)', 'ppm');
            tb += '</div>';
            tb += '<div style="font-size:0.55rem;color:#8D6E63;background:#FFFDE7;padding:5px;border-radius:4px;line-height:1.45">' + jfEsc(st.note) + '</div>';
        }
        tb += '</div>';
    });
    h += sec('⑥ &nbsp;STANDARDS &amp; CRITERIA', tb, false);
    // ── RESULTS ────────────────────────────────────────────────────────────────
    if (res) {
        var rb = jfResultsHtml(res);
        rb += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:8px">' +
            btn('[PDF] Report', 'jfExportPDF()', '#C62828') +
            btn('[XLS] Excel', 'jfExportExcel()', '#2E7D32') +
            btn('∑ Add to BOQ', 'jfAddToBOQ()', '#1565C0') +
            btn('[TXT] Summary', 'jfCopySummary()', '#546E7A') + '</div>';
        h += sec('⑦ &nbsp;RESULTS &amp; COMPLIANCE', rb, true);
    }
    else {
        h += '<div style="background:#ECEFF1;border-radius:6px;padding:9px;font-size:0.63rem;color:#546E7A;line-height:1.55">' +
            'Draw a zone, place at least one jet fan and one extract point, then press <b>Run Simulation</b>.</div>';
    }
    c.innerHTML = h;
}
function jfResultsHtml(res) {
    var h = '';
    function card(lb, val, sub, col) {
        return '<div style="background:#fff;border:1px solid #E0E0E0;border-left:3px solid ' + col + ';border-radius:5px;padding:6px 7px">' +
            '<div style="font-size:0.52rem;color:#78909C;font-weight:700;text-transform:uppercase;letter-spacing:0.3px">' + lb + '</div>' +
            '<div style="font-size:0.85rem;font-weight:800;color:#0a2540;font-family:\'JetBrains Mono\',monospace">' + val + '</div>' +
            (sub ? '<div style="font-size:0.52rem;color:#90A4AE">' + sub + '</div>' : '') + '</div>';
    }
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:8px">';
    h += card('Induced velocity', res.meanVel.toFixed(2) + ' m/s', 'area-mean, target ' + res.sweepTarget.toFixed(2) + ' m/s', res.meanVel >= res.sweepTarget ? '#2E7D32' : '#C62828');
    h += card('Peak velocity', res.maxVel.toFixed(2) + ' m/s', 'at a fan nozzle; throughput ' + res.meanVelCS.toFixed(3) + ' m/s', '#0288D1');
    h += card('Air changes', res.achAchieved.toFixed(2) + ' ACH', Math.round(res.extractCmh) + ' CMH extract', '#7B1FA2');
    h += card('Swept area', res.coveragePct.toFixed(1) + ' %', '≥ ' + res.sweepTarget.toFixed(2) + ' m/s (for information)', '#607D8B');
    h += card('Dead area', res.deadPct.toFixed(1) + ' %', res.deadCount + ' patches, ' + res.deadArea.toFixed(1) + ' m²', res.deadPct <= 5 ? '#2E7D32' : '#C62828');
    if (res.isSmoke) {
        h += card('Critical velocity', res.crit.vcr.toFixed(2) + ' m/s', JF_CFG.fireMW + ' MW, Tf ' + res.crit.Tf.toFixed(0) + ' °C', res.meanVel >= res.crit.vcr ? '#2E7D32' : '#C62828');
        h += card('Visibility (min)', res.visMin.toFixed(1) + ' m', res.smokeLoggedPct.toFixed(1) + ' % of floor below ' + res.visCrit.toFixed(0) + ' m', res.smokeLoggedPct <= 10 ? '#2E7D32' : '#C62828');
    }
    else {
        h += card('CO peak', res.coMaxPpm.toFixed(0) + ' ppm', 'worst cell, steady state', '#EF6C00');
        h += card('CO average', res.coMeanPpm.toFixed(0) + ' ppm', 'area-weighted', '#F9A825');
    }
    h += card('Installed thrust', res.thrust.Teff.toFixed(0) + ' N', 'required ' + res.thrust.Treq.toFixed(0) + ' N', res.thrust.ratio >= 1 ? '#2E7D32' : '#C62828');
    h += card('Fan power', res.thrust.kW.toFixed(2) + ' kW', res.fanOnCount + ' of ' + res.fanCount + ' fans running', '#546E7A');
    h += '</div>';
    // Solver quality — an under-converged run must be visible, not silent
    var closeOk = (res.srcTotalMgS <= 0) || (res.massClosure > 0.97 && res.massClosure < 1.03);
    h += '<div style="background:' + (closeOk ? '#E8F5E9' : '#FFF3E0') + ';border-left:3px solid ' +
        (closeOk ? '#2E7D32' : '#EF6C00') + ';border-radius:5px;padding:6px 7px;margin-bottom:8px;' +
        'font-size:0.57rem;font-family:\'JetBrains Mono\',monospace;line-height:1.55;color:#37474F">';
    h += '<b>Solver quality</b><br>';
    h += 'Mass divergence residual ' + res.divResid.toExponential(2) + ' 1/s<br>';
    h += 'Transport sweeps ' + res.scalarSweeps + ', relative residual ' + res.scalarResidRel.toExponential(2) + '<br>';
    if (res.srcTotalMgS > 0) {
        h += 'Contaminant mass balance ' + (res.massClosure * 100).toFixed(2) + ' % (' +
            res.massRemovedMgS.toFixed(1) + ' of ' + res.srcTotalMgS.toFixed(1) + ' mg/s removed at the extract)';
        if (!closeOk)
            h += '<br><b>Raise the transport sweep limit</b> — the field has not converged, so the concentrations read low.';
    }
    else
        h += 'No contaminant sources placed, so the concentration field is zero.';
    if (res.infiltrationCmh > 0.5)
        h += '<br>Boundary infiltration ' + Math.round(res.infiltrationCmh) + ' CMH assumed (extract exceeds mechanical make-up)';
    h += '</div>';
    // Compliance tables
    res.stds.forEach(function (s) {
        h += '<div style="border:1px solid ' + (s.pass ? '#A5D6A7' : '#EF9A9A') + ';border-radius:5px;margin-bottom:7px;overflow:hidden">';
        h += '<div style="background:' + (s.pass ? '#E8F5E9' : '#FFEBEE') + ';padding:6px 8px;font-size:0.63rem;font-weight:800;color:' + (s.pass ? '#1B5E20' : '#B71C1C') + '">' +
            (s.pass ? '✔ PASS' : '✖ FAIL') + ' &nbsp;—&nbsp; ' + jfEsc(s.name) + '</div>';
        h += '<table style="width:100%;border-collapse:collapse;font-size:0.57rem">';
        s.rows.forEach(function (r) {
            var mark = r.info ? 'ⓘ' : (r.ok ? '✔' : '✖');
            var col = r.info ? '#0277BD' : (r.ok ? '#2E7D32' : '#C62828');
            h += '<tr style="border-top:1px solid #F5F5F5' + (r.info ? ';background:#E1F5FE' : '') + '">' +
                '<td style="padding:4px 6px;color:#37474F">' + jfEsc(r.crit) +
                '<div style="color:#B0BEC5;font-size:0.52rem">' + jfEsc(r.note) + '</div></td>' +
                '<td style="padding:4px 4px;text-align:right;color:#78909C;font-family:\'JetBrains Mono\',monospace;white-space:nowrap">' + jfEsc(r.req) + '</td>' +
                '<td style="padding:4px 6px;text-align:right;font-weight:800;white-space:nowrap;font-family:\'JetBrains Mono\',monospace;color:' +
                col + '">' + jfEsc(r.ach) + ' ' + mark + '</td></tr>';
        });
        h += '</table>';
        h += '<div style="padding:5px 8px;background:#FAFAFA;font-size:0.53rem;color:#8D6E63;line-height:1.45;border-top:1px solid #EEE">' + jfEsc(s.note) + '</div>';
        h += '</div>';
    });
    h += '<div style="background:#FFF3E0;border-left:3px solid #E65100;padding:7px;font-size:0.56rem;color:#5D4037;line-height:1.5">' +
        '<b>Limitations.</b> This is a steady-state 2D plan-view screening model: jet momentum superposition with a pressure-projection ' +
        'mass balance and scalar transport. It does not resolve buoyancy, stratification, the vertical smoke layer, transient growth, ' +
        'beam downstands or soffit obstructions. Where the Authority Having Jurisdiction requires a performance-based submission ' +
        '(BS 7346-7, SCDF, Dubai Civil Defence), a full 3D transient CFD study by a competent person remains mandatory.</div>';
    return h;
}
// ═══════════════════════════════════════════════════════════════════════════════
// SCHEDULES — the single source of truth for every export
// ═══════════════════════════════════════════════════════════════════════════════
function jfFanSchedule(zoneId) {
    var rows = [];
    JF_FANS.filter(function (f) { return zoneId === undefined || f.zoneId === zoneId; }).forEach(function (f) {
        var pf = jfFanPerf(f.model, JF_CFG.rho);
        var z = JF_ZONES.find(function (x) { return x.id === f.zoneId; });
        rows.push({
            tag: f.tag, zone: z ? z.tag : '-', model: pf.lb, mfr: pf.mfr,
            dia: pf.dia, kW: pf.kW, flow: Math.round(pf.Qcmh), vOut: pf.v0.toFixed(1),
            thrust: pf.T.toFixed(1), thrw: pf.thrw.toFixed(1), dB: pf.dB, cls: pf.cls,
            rev: pf.rev ? 'Yes' : 'No', ang: Math.round(f.ang || 0),
            elev: Math.round(f.elev || 0), mode: f.mode === 'off' ? 'Standby' : 'Running', rate: pf.rate
        });
    });
    return rows;
}
function jfVentSchedule(zoneId) {
    var rows = [];
    JF_VENTS.filter(function (w) { return zoneId === undefined || w.zoneId === zoneId; }).forEach(function (w) {
        var z = JF_ZONES.find(function (x) { return x.id === w.zoneId; });
        var fa = Math.PI * Math.pow((w.size || 1.2) / 2, 2);
        rows.push({ tag: w.tag, zone: z ? z.tag : '-',
            type: w.type === 'extract' ? 'Extract / smoke shaft' : 'Supply / make-up',
            cmh: Math.round(w.cmh || 0), size: (w.size || 1.2).toFixed(2),
            area: fa.toFixed(2), face: (((w.cmh || 0) / 3600) / Math.max(fa, 0.01)).toFixed(2) });
    });
    return rows;
}
function jfSourceSchedule(zoneId) {
    var rows = [];
    JF_SOURCES.filter(function (s) { return zoneId === undefined || s.zoneId === zoneId; }).forEach(function (s) {
        var d = JF_SRC_DB[s.type] || JF_SRC_DB.CAR_COLD;
        rows.push({ tag: s.tag, type: d.lb, count: s.count || 1,
            co: ((d.co || 0) * (s.count || 1) * 1000).toFixed(2), note: d.note });
    });
    return rows;
}
function jfSummaryText() {
    var res = JF_RESULT, z = JF_SEL_ZONE;
    if (!res || !z)
        return 'Run the simulation first.';
    var L = [];
    L.push('JET FAN VENTILATION SIMULATION — ' + z.name + ' (' + z.tag + ')');
    L.push('MAARS TECH ENGINEERS  |  ' + new Date().toLocaleString());
    L.push('');
    L.push('SCENARIO            : ' + (res.isSmoke ? ('Fire — smoke clearance, ' + JF_CFG.fireMW + ' MW design fire') : 'Normal — CO / pollution control'));
    L.push('ZONE                : ' + res.areaM2.toFixed(1) + ' m2 x ' + res.H.toFixed(2) + ' m = ' + res.volM3.toFixed(0) + ' m3, ~' + res.parkingBays + ' bays');
    L.push('GRID                : ' + res.nx + ' x ' + res.ny + ' @ ' + res.cell.toFixed(2) + ' m (' + res.cells + ' air cells), solved in ' + res.solveMs + ' ms');
    L.push('');
    L.push('AIRFLOW');
    L.push('  Induced velocity  : ' + res.meanVel.toFixed(2) + ' m/s area-mean   (target ' +
        res.sweepTarget.toFixed(2) + ' m/s)');
    L.push('  Peak velocity     : ' + res.maxVel.toFixed(2) + ' m/s at a fan nozzle');
    L.push('  Throughput vel.   : ' + res.meanVelCS.toFixed(3) + ' m/s (Q/A, for information only)');
    L.push('  Swept area        : ' + res.coveragePct.toFixed(1) + ' % at or above target (for information)');
    L.push('  Stagnant area     : ' + res.deadPct.toFixed(1) + ' % (' + res.deadArea.toFixed(1) + ' m2 in ' + res.deadCount + ' patches)');
    L.push('  Extract           : ' + Math.round(res.extractCmh) + ' CMH = ' + res.achAchieved.toFixed(2) + ' ACH');
    L.push('  Make-up air       : ' + Math.round(res.supplyCmh) + ' CMH mechanical');
    if (res.infiltrationCmh > 0.5)
        L.push('  Infiltration      : ' + Math.round(res.infiltrationCmh) + ' CMH assumed through the zone perimeter (ramp / leakage)');
    L.push('');
    if (res.isSmoke) {
        L.push('SMOKE CONTROL');
        L.push('  Critical velocity : ' + res.crit.vcr.toFixed(2) + ' m/s (Kennedy, Kg=' + res.crit.Kg.toFixed(3) + ', Tf=' + res.crit.Tf.toFixed(0) + ' C)');
        L.push('  Soot peak         : ' + res.sootMaxMgM3.toFixed(2) + ' mg/m3');
        L.push('  Visibility        : minimum ' + res.visMin.toFixed(1) + ' m, zone mean ' + res.visMean.toFixed(1) + ' m');
        L.push('  Below ' + (res.visCrit).toFixed(0) + ' m visibility : ' + res.smokeLoggedPct.toFixed(1) + ' % of floor area');
    }
    else {
        L.push('CARBON MONOXIDE');
        L.push('  Peak              : ' + res.coMaxPpm.toFixed(1) + ' ppm');
        L.push('  Zone average      : ' + res.coMeanPpm.toFixed(1) + ' ppm');
    }
    L.push('');
    L.push('THRUST BALANCE');
    L.push('  Design velocity   : ' + res.thrust.vDesign.toFixed(2) + ' m/s ' +
        (res.isSmoke ? '(Kennedy critical velocity)' : '(code sweep velocity)'));
    L.push('  Required          : ' + res.thrust.Treq.toFixed(0) + ' N  (dP ' + res.thrust.dP.toFixed(2) + ' Pa over ' +
        res.thrust.Acs.toFixed(1) + ' m2, L ' + res.thrust.L.toFixed(1) + ' m, Dh ' + res.thrust.Dh.toFixed(2) + ' m)');
    L.push('  Installed         : ' + res.thrust.Tinst.toFixed(0) + ' N, effective ' + res.thrust.Teff.toFixed(0) + ' N at ' + Math.round(JF_CFG.instEff * 100) + ' % installation efficiency');
    L.push('  Margin            : ' + (res.thrust.ratio * 100).toFixed(0) + ' %');
    L.push('  Fan power         : ' + res.thrust.kW.toFixed(2) + ' kW (' + res.fanOnCount + ' of ' + res.fanCount + ' fans running)');
    L.push('');
    L.push('COMPLIANCE');
    res.stds.forEach(function (s) {
        L.push('  [' + (s.pass ? 'PASS' : 'FAIL') + '] ' + s.name);
        s.rows.forEach(function (r) {
            L.push('      ' + (r.info ? 'info' : (r.ok ? 'ok  ' : 'FAIL')) + '  ' + r.crit + ': required ' + r.req + ', achieved ' + r.ach);
        });
    });
    L.push('');
    L.push('SOLVER QUALITY');
    L.push('  Divergence resid. : ' + res.divResid.toExponential(3) + ' 1/s');
    L.push('  Transport sweeps  : ' + res.scalarSweeps + '  (relative residual ' + res.scalarResidRel.toExponential(2) + ')');
    if (res.srcTotalMgS > 0)
        L.push('  Mass balance      : ' + (res.massClosure * 100).toFixed(2) + ' % of the ' + res.srcTotalMgS.toFixed(1) +
            ' mg/s emitted is removed at the extract');
    L.push('');
    L.push('LIMITATIONS: steady-state 2D plan screening (jet momentum superposition + pressure');
    L.push('projection + scalar transport). No buoyancy, stratification, vertical smoke layer,');
    L.push('transient growth or soffit obstruction. A performance-based submission to the AHJ');
    L.push('still requires a full 3D transient CFD study by a competent person.');
    return L.join('\n');
}
function jfCopySummary() {
    var t = jfSummaryText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(function () { showToast('Summary copied to clipboard', 'green'); }, function () { jfFallbackCopy(t); });
    }
    else
        jfFallbackCopy(t);
}
function jfFallbackCopy(t) {
    try {
        var ta = document.createElement('textarea');
        ta.value = t;
        ta.style.cssText = 'position:fixed;left:-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('Summary copied to clipboard', 'green');
    }
    catch (e) {
        console.log(t);
        showToast('Copy blocked — the summary has been written to the console', 'orange');
    }
}
// ═══════════════════════════════════════════════════════════════════════════════
// PDF REPORT
// ═══════════════════════════════════════════════════════════════════════════════
function jfExportPDF() {
    var res = JF_RESULT, z = JF_SEL_ZONE;
    if (!res || !z) {
        showToast('Run the simulation first', 'red');
        return;
    }
    if (!window.jspdf || !window.jspdf.jsPDF) {
        showToast('jsPDF is not loaded', 'red');
        return;
    }
    try {
        var doc = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        var W = 210, M = 14, y = 0;
        function header(sub) {
            doc.setFillColor(10, 37, 64);
            doc.rect(0, 0, W, 24, 'F');
            doc.setFillColor(0, 212, 170);
            doc.rect(0, 24, W, 1.4, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(13);
            doc.text('JET FAN VENTILATION SIMULATION', M, 11);
            doc.setFontSize(7.5);
            doc.setFont('helvetica', 'normal');
            doc.text('MAARS TECH ENGINEERS  |  Impulse Ventilation System (IVS) analysis', M, 16.5);
            doc.text(sub, M, 20.5);
            doc.setTextColor(0, 0, 0);
            return 32;
        }
        function footer(pg) {
            doc.setFontSize(6.2);
            doc.setTextColor(120, 120, 120);
            doc.text('MAARS TECH ENGINEERS, 116 Damji Shamji Udhyog Bhavan, Veera Desai Road, Andheri (W), Mumbai 400053', M, 288);
            doc.text('Generated ' + new Date().toLocaleString() + '   |   Page ' + pg, M, 291.5);
            doc.setTextColor(0, 0, 0);
        }
        function h2(t) {
            doc.setFillColor(236, 239, 241);
            doc.rect(M, y - 4, W - 2 * M, 6.5, 'F');
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8.5);
            doc.setTextColor(10, 37, 64);
            doc.text(t, M + 2, y + 0.6);
            doc.setTextColor(0, 0, 0);
            y += 8;
        }
        function kv(k, v) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(7.5);
            doc.text(k, M + 2, y);
            doc.setFont('helvetica', 'bold');
            doc.text(String(v), M + 72, y);
            y += 4.4;
        }
        function para(t, size) {
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(size || 6.8);
            doc.setTextColor(90, 90, 90);
            var lines = doc.splitTextToSize(t, W - 2 * M - 4);
            lines.forEach(function (l) { doc.text(l, M + 2, y); y += 3.2; });
            doc.setTextColor(0, 0, 0);
            y += 2;
        }
        function table(head, body, widths) {
            if (doc.autoTable) {
                doc.autoTable({ startY: y, margin: { left: M, right: M }, head: [head], body: body,
                    styles: { fontSize: 6.4, cellPadding: 1.3 },
                    headStyles: { fillColor: [10, 37, 64], textColor: 255, fontSize: 6.4, fontStyle: 'bold' },
                    alternateRowStyles: { fillColor: [247, 249, 250] },
                    columnStyles: widths || {} });
                y = doc.lastAutoTable.finalY + 6;
            }
            else {
                doc.setFontSize(6.4);
                doc.text(head.join(' | '), M + 2, y);
                y += 4;
                body.forEach(function (r) { doc.text(r.join(' | '), M + 2, y); y += 3.4; });
                y += 4;
            }
        }
        // ─── PAGE 1 — summary + compliance
        y = header(z.name + '  (' + z.tag + ')   |   ' + (res.isSmoke ? 'Fire scenario' : 'Normal scenario'));
        h2('1. ZONE AND SCENARIO');
        kv('Zone', z.name + '  (' + z.tag + ')');
        kv('Floor area / clear height', res.areaM2.toFixed(1) + ' m2  x  ' + res.H.toFixed(2) + ' m');
        kv('Zone volume', res.volM3.toFixed(0) + ' m3   (approx. ' + res.parkingBays + ' parking bays)');
        kv('Scenario', res.isSmoke ? ('Fire — smoke clearance, ' + JF_CFG.fireMW + ' MW design fire, ' + JF_CFG.fireGrade + ' % grade')
            : 'Normal — CO / pollution control');
        kv('Ambient / air density', jfTamb() + ' °C  /  ' + JF_CFG.rho.toFixed(3) + ' kg/m3');
        kv('Solver grid', res.nx + ' x ' + res.ny + ' cells @ ' + res.cell.toFixed(2) + ' m  (' + res.cells + ' air cells, ' + res.solveMs + ' ms)');
        kv('Coandă ceiling attachment', JF_CFG.coanda ? 'Enabled  (K = 7.0, spread 0.080)' : 'Disabled  (free jet, K = 6.2, spread 0.107)');
        y += 2;
        h2('2. RESULTS');
        var r2 = [
            ['Mean induced air velocity (area-mean)', res.meanVel.toFixed(2) + ' m/s'],
            ['Peak velocity (at nozzle)', res.maxVel.toFixed(2) + ' m/s'],
            ['Ventilation throughput velocity Q/A (information)', res.meanVelCS.toFixed(3) + ' m/s'],
            ['Floor area swept at ≥ ' + res.sweepTarget.toFixed(2) + ' m/s (information)', res.coveragePct.toFixed(1) + ' %'],
            ['Stagnant area (< ' + JF_CFG.deadVel.toFixed(2) + ' m/s)', res.deadPct.toFixed(1) + ' %  (' + res.deadArea.toFixed(1) + ' m2 in ' + res.deadCount + ' patches)'],
            ['Mechanical extract', Math.round(res.extractCmh) + ' CMH  =  ' + res.achAchieved.toFixed(2) + ' ACH'],
            ['Mechanical make-up air', Math.round(res.supplyCmh) + ' CMH'],
            ['Installed fan thrust', res.thrust.Tinst.toFixed(0) + ' N   (effective ' + res.thrust.Teff.toFixed(0) + ' N)'],
            ['Thrust design velocity', res.thrust.vDesign.toFixed(2) + ' m/s  ' + (res.isSmoke ? '(critical velocity)' : '(code sweep velocity)')],
            ['Required thrust', res.thrust.Treq.toFixed(0) + ' N   (margin ' + (res.thrust.ratio * 100).toFixed(0) + ' %)'],
            ['Connected fan power', res.thrust.kW.toFixed(2) + ' kW  (' + res.fanOnCount + ' of ' + res.fanCount + ' fans running)']
        ];
        if (res.isSmoke) {
            r2.push(['Critical velocity (Kennedy)', res.crit.vcr.toFixed(2) + ' m/s  (Tf ' + res.crit.Tf.toFixed(0) + ' °C, Kg ' + res.crit.Kg.toFixed(3) + ')']);
            r2.push(['Peak soot concentration', res.sootMaxMgM3.toFixed(2) + ' mg/m3']);
            r2.push(['Visibility — minimum / zone mean', res.visMin.toFixed(1) + ' m  /  ' + res.visMean.toFixed(1) + ' m']);
            r2.push(['Floor area below ' + res.visCrit.toFixed(0) + ' m visibility', res.smokeLoggedPct.toFixed(1) + ' %']);
        }
        else {
            r2.push(['CO peak concentration', res.coMaxPpm.toFixed(1) + ' ppm']);
            r2.push(['CO zone average', res.coMeanPpm.toFixed(1) + ' ppm']);
        }
        table(['Quantity', 'Value'], r2, { 0: { cellWidth: 95 } });
        h2('3. SOLVER QUALITY');
        kv('Mass divergence residual', res.divResid.toExponential(3) + ' 1/s');
        kv('Transport sweeps / residual', res.scalarSweeps + '  /  ' + res.scalarResidRel.toExponential(2) + ' (relative)');
        if (res.srcTotalMgS > 0)
            kv('Contaminant mass balance', (res.massClosure * 100).toFixed(2) + ' %  (' + res.massRemovedMgS.toFixed(1) +
                ' of ' + res.srcTotalMgS.toFixed(1) + ' mg/s removed at the extract)');
        if (res.infiltrationCmh > 0.5)
            kv('Boundary infiltration assumed', Math.round(res.infiltrationCmh) + ' CMH  (extract exceeds mechanical make-up)');
        y += 2;
        h2('4. COMPLIANCE ASSESSMENT');
        res.stds.forEach(function (s) {
            if (y > 240) {
                footer(1);
                doc.addPage();
                y = header('Compliance (continued)');
            }
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(7.5);
            doc.setTextColor(s.pass ? 27 : 183, s.pass ? 94 : 28, s.pass ? 32 : 28);
            doc.text((s.pass ? 'PASS' : 'FAIL') + '  —  ' + s.name, M + 2, y);
            doc.setTextColor(0, 0, 0);
            y += 4;
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(6.2);
            doc.setTextColor(110, 110, 110);
            doc.text(s.ref, M + 2, y);
            doc.setTextColor(0, 0, 0);
            y += 3.5;
            table(['Criterion', 'Required', 'Achieved', 'Result'], s.rows.map(function (r) { return [r.crit, r.req, r.ach, r.info ? 'INFO' : (r.ok ? 'PASS' : 'FAIL')]; }), { 0: { cellWidth: 72 }, 3: { cellWidth: 14 } });
            para(s.note, 6.2);
        });
        footer(1);
        // ─── PAGE 2 — schedules
        doc.addPage();
        y = header('Equipment schedules  |  ' + z.name);
        h2('5. JET FAN SCHEDULE');
        var fs = jfFanSchedule(z.id);
        if (fs.length)
            table(['Tag', 'Model', 'Dia', 'kW', 'CMH', 'Outlet', 'Thrust', 'Throw', 'dB(A)', 'Class', 'Rev', 'Angle', 'Elev', 'Status'], fs.map(function (r) { return [r.tag, r.model, r.dia + 'mm', r.kW.toFixed(2), r.flow, r.vOut + ' m/s', r.thrust + ' N', r.thrw + ' m', r.dB, r.cls, r.rev, r.ang + '°', r.elev, r.mode]; }), { 1: { cellWidth: 34 } });
        else
            para('No jet fans placed in this zone.');
        h2('6. SUPPLY / EXTRACT SCHEDULE');
        var vs = jfVentSchedule(z.id);
        if (vs.length)
            table(['Tag', 'Type', 'Duty (CMH)', 'Size (m)', 'Free area (m2)', 'Face velocity (m/s)'], vs.map(function (r) { return [r.tag, r.type, r.cmh, r.size, r.area, r.face]; }));
        else
            para('No supply or extract points placed in this zone.');
        h2('7. CONTAMINANT SOURCES');
        var ss = jfSourceSchedule(z.id);
        if (ss.length)
            table(['Tag', 'Source', 'Vehicles', 'CO (mg/s)', 'Basis'], ss.map(function (r) { return [r.tag, r.type, r.count, r.co, r.note]; }), { 4: { cellWidth: 50 } });
        else
            para('No contaminant sources placed — the concentration field is therefore zero everywhere.');
        h2('8. DEAD ZONES');
        if (JF_GRID && JF_GRID.deadComps && JF_GRID.deadComps.length)
            table(['#', 'Area (m2)', '% of zone', 'Centroid X (m)', 'Centroid Y (m)'], JF_GRID.deadComps.map(function (c, i) {
                return [i + 1, c.area.toFixed(1), (c.area / res.areaM2 * 100).toFixed(2),
                    ((c.cx - JF_GRID.ox) / ppm).toFixed(1), ((c.cy - JF_GRID.oy) / ppm).toFixed(1)];
            }));
        else
            para('No stagnant patches above ' + JF_CFG.deadMinArea + ' m2 were found below ' + JF_CFG.deadVel.toFixed(2) + ' m/s.');
        footer(2);
        // ─── PAGE 3 — method and limitations
        doc.addPage();
        y = header('Method and limitations');
        h2('9. CALCULATION METHOD');
        para('Stage 1 — Jet momentum field. Each running jet fan is modelled as a turbulent round jet. ' +
            'The centreline velocity holds at the nozzle value through a potential core of 6.2 nozzle diameters, ' +
            'then decays as v = v0 * K * d0 / s, with K = 6.2 for a free jet and K = 7.0 for a ceiling-attached ' +
            '(Coanda) wall jet. The radial profile is Gaussian with a half-velocity half-width of 0.107 s (free) ' +
            'or 0.080 s (attached). Behind each fan the inlet is treated as a sink in a slab of the zone clear ' +
            'height. Overlapping fans are superposed by momentum, not velocity, so opposed fans cancel correctly.', 7);
        para('Stage 2 — Mass conservation. A Jacobi-relaxed pressure projection removes the divergence of the ' +
            'superposed field subject to the supply and extract mass sources, with zero normal flow at every wall ' +
            'and obstacle face. Jet fans contribute momentum but no mass, so the projection is what closes the ' +
            'flow into the recirculation pattern seen on the plan.', 7);
        para('Stage 3 — Scalar transport. Carbon monoxide (or smoke obscuration) is advected by the resulting ' +
            'velocity field with first-order upwind differencing plus turbulent diffusion of ' + JF_CFG.diffusivity.toFixed(3) +
            ' m2/s, marched to steady state under a CFL-limited timestep. Extract points remove the scalar at ' +
            'their own volumetric rate; supply air arrives clean. CO mass concentration is converted to ppm at ' +
            'the design ambient temperature using the ideal-gas molar volume and M(CO) = 28.010 g/mol.', 7);
        para('Critical velocity uses the Kennedy correlation v_cr = K1 * Kg * (g H Q / (rho cp A Tf))^(1/3) with ' +
            'K1 = 0.606 (Fr = 4.5) and Kg = 1 + 0.0374 |grade|^0.8, iterated with Tf = Q / (rho cp A v_cr) + T_amb. ' +
            'The thrust balance compares the installed thrust, derated by the installation efficiency, against ' +
            'dP x A_cs + rho Q_makeup v, where dP = [lambda L / Dh + sum zeta] rho v^2 / 2.', 7);
        h2('10. LIMITATIONS AND STATUS OF THIS DOCUMENT');
        para('This is a two-dimensional, steady-state, plan-view screening calculation. It does NOT resolve: ' +
            'thermal buoyancy or smoke stratification; the vertical position and depth of the smoke layer; ' +
            'transient fire growth or the time to untenable conditions; downstand beams, soffit obstructions, ' +
            'ducts and ramps as three-dimensional flow blockages; the discharge jet trajectory in elevation; ' +
            'or tenability criteria for radiant heat and visibility. Fan performance data in this report is ' +
            'indicative of the product class named and must be replaced with the selected manufacturer’s ' +
            'certified test data. Air change rates and CO limits must be confirmed against the project design ' +
            'basis report and the Authority Having Jurisdiction. Where an impulse ventilation system is accepted ' +
            'as an engineered solution (BS 7346-7 performance route, SCDF, Dubai Civil Defence and similar), a ' +
            'full three-dimensional transient CFD study by a competent person remains mandatory, and this ' +
            'document does not discharge that obligation.', 7);
        footer(3);
        var fn = 'Jet-Fan-Simulation_' + (z.tag || 'ZONE') + '_' + (res.isSmoke ? 'FIRE' : 'NORMAL') + '_' +
            new Date().toISOString().slice(0, 10) + '.pdf';
        doc.save(fn);
        showToast('PDF report exported: ' + fn, 'green');
    }
    catch (e) {
        console.error('jfExportPDF:', e);
        showToast('PDF export failed: ' + e.message, 'red');
    }
}
// ═══════════════════════════════════════════════════════════════════════════════
// EXCEL WORKBOOK
// ═══════════════════════════════════════════════════════════════════════════════
function jfExportExcel() {
    var res = JF_RESULT, z = JF_SEL_ZONE;
    if (!res || !z) {
        showToast('Run the simulation first', 'red');
        return;
    }
    if (typeof XLSX === 'undefined') {
        showToast('SheetJS (xlsx) is not loaded', 'red');
        return;
    }
    try {
        var wb = XLSX.utils.book_new();
        // Summary
        var sum = [
            ['JET FAN VENTILATION SIMULATION'], ['MAARS TECH ENGINEERS'],
            ['Generated', new Date().toLocaleString()], [],
            ['Zone', z.name, 'Tag', z.tag],
            ['Scenario', res.isSmoke ? 'Fire — smoke clearance' : 'Normal — CO / pollution control'],
            ['Design fire (MW)', res.isSmoke ? JF_CFG.fireMW : 'n/a', 'Ramp grade (%)', res.isSmoke ? JF_CFG.fireGrade : 'n/a'],
            ['Floor area (m2)', +res.areaM2.toFixed(2), 'Clear height (m)', +res.H.toFixed(2)],
            ['Volume (m3)', +res.volM3.toFixed(1), 'Parking bays (approx.)', res.parkingBays],
            ['Ambient (degC)', jfTamb(), 'Air density (kg/m3)', +JF_CFG.rho.toFixed(4)],
            ['Grid cells', res.nx + ' x ' + res.ny, 'Cell size (m)', +res.cell.toFixed(3)],
            ['Coanda attachment', JF_CFG.coanda ? 'Enabled' : 'Disabled', 'Solve time (ms)', res.solveMs], [],
            ['AIRFLOW RESULTS'],
            ['Mean induced air velocity (m/s)', +res.meanVel.toFixed(3)],
            ['Throughput velocity Q/A (m/s)', +res.meanVelCS.toFixed(4)],
            ['Flow area used (m2)', +res.thrust.Acs.toFixed(2), 'Equivalent width (m)', +res.thrust.W.toFixed(2)],
            ['Thrust design velocity (m/s)', +res.thrust.vDesign.toFixed(3)],
            ['Peak velocity (m/s)', +res.maxVel.toFixed(3)],
            ['Target sweep velocity (m/s)', +res.sweepTarget.toFixed(3)],
            ['Area swept at target (%)', +res.coveragePct.toFixed(2)],
            ['Stagnant area (%)', +res.deadPct.toFixed(2)],
            ['Stagnant area (m2)', +res.deadArea.toFixed(2)],
            ['Stagnant patches', res.deadCount],
            ['Extract (CMH)', Math.round(res.extractCmh)],
            ['Make-up air, mechanical (CMH)', Math.round(res.supplyCmh)],
            ['Infiltration assumed (CMH)', Math.round(res.infiltrationCmh || 0)],
            ['Air changes achieved (ACH)', +res.achAchieved.toFixed(3)], [],
            ['CONTAMINANT'],
            res.isSmoke ? ['Critical velocity (m/s)', +res.crit.vcr.toFixed(3)] : ['CO peak (ppm)', +res.coMaxPpm.toFixed(2)],
            res.isSmoke ? ['Fire gas temperature (degC)', +res.crit.Tf.toFixed(1)] : ['CO average (ppm)', +res.coMeanPpm.toFixed(2)],
            res.isSmoke ? ['Minimum visibility (m)', +res.visMin.toFixed(2)] : ['CO peak (mg/m3)', +res.concMax.toFixed(3)],
            res.isSmoke ? ['Mean visibility (m)', +res.visMean.toFixed(2)] : ['CO mean (mg/m3)', +res.concMean.toFixed(3)],
            res.isSmoke ? ['Floor area below ' + res.visCrit + ' m visibility (%)', +res.smokeLoggedPct.toFixed(2)]
                : ['Perfectly-mixed CO (mg/m3)', +res.mixedConcMgM3.toFixed(2)],
            ['Source strength (mg/s)', +res.srcTotalMgS.toFixed(2), 'Extract (m3/s)', +res.qExTotal.toFixed(3)],
            [], ['SOLVER QUALITY'],
            ['Divergence residual (1/s)', +res.divResid.toExponential(3)],
            ['Transport sweeps', res.scalarSweeps, 'Relative residual', +res.scalarResidRel.toExponential(3)],
            ['Mass balance closure (%)', +(res.massClosure * 100).toFixed(3)],
            ['Mass removed at extract (mg/s)', +res.massRemovedMgS.toFixed(3)],
            ['Boundary infiltration assumed (CMH)', Math.round(res.infiltrationCmh || 0)], [],
            ['THRUST BALANCE'],
            ['Required thrust (N)', +res.thrust.Treq.toFixed(1)],
            ['Installed thrust (N)', +res.thrust.Tinst.toFixed(1)],
            ['Effective thrust (N)', +res.thrust.Teff.toFixed(1)],
            ['Installation efficiency', JF_CFG.instEff],
            ['Margin (%)', +(res.thrust.ratio * 100).toFixed(1)],
            ['Pressure loss (Pa)', +res.thrust.dP.toFixed(2)],
            ['Cross-section (m2)', +res.thrust.Acs.toFixed(2)],
            ['Hydraulic diameter (m)', +res.thrust.Dh.toFixed(3)],
            ['Flow path length (m)', +res.thrust.L.toFixed(2)],
            ['Connected fan power (kW)', +res.thrust.kW.toFixed(3)]
        ];
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sum), 'Summary');
        // Compliance
        var comp = [['Standard', 'Reference', 'Criterion', 'Required', 'Achieved', 'Result']];
        res.stds.forEach(function (s) {
            s.rows.forEach(function (r) { comp.push([s.name, s.ref, r.crit, r.req, r.ach, r.info ? 'INFO' : (r.ok ? 'PASS' : 'FAIL')]); });
            comp.push([s.name, '', 'OVERALL', '', '', s.pass ? 'PASS' : 'FAIL']);
            comp.push([]);
        });
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(comp), 'Compliance');
        // Fan schedule
        var fh = [['Tag', 'Zone', 'Model', 'Manufacturer class', 'Dia (mm)', 'Power (kW)', 'Flow (CMH)',
                'Outlet velocity (m/s)', 'Thrust (N)', 'Throw to 1 m/s (m)', 'Noise dB(A)', 'Fire class',
                'Reversible', 'Discharge angle (deg)', 'Elevation (mm AFFL)', 'Status', 'Indicative rate (INR)']];
        jfFanSchedule(z.id).forEach(function (r) {
            fh.push([r.tag, r.zone, r.model, r.mfr, r.dia, r.kW, r.flow, +r.vOut, +r.thrust, +r.thrw, r.dB, r.cls, r.rev, r.ang, r.elev, r.mode, r.rate]);
        });
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(fh), 'Jet Fan Schedule');
        // Vent schedule
        var vh = [['Tag', 'Zone', 'Type', 'Duty (CMH)', 'Size (m)', 'Free area (m2)', 'Face velocity (m/s)']];
        jfVentSchedule(z.id).forEach(function (r) { vh.push([r.tag, r.zone, r.type, r.cmh, +r.size, +r.area, +r.face]); });
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(vh), 'Supply-Extract');
        // Sources
        var sh = [['Tag', 'Source type', 'Vehicles', 'CO (mg/s)', 'Basis']];
        jfSourceSchedule(z.id).forEach(function (r) { sh.push([r.tag, r.type, r.count, +r.co, r.note]); });
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sh), 'Sources');
        // Dead zones
        var dh = [['#', 'Area (m2)', '% of zone', 'Centroid X (m)', 'Centroid Y (m)']];
        (JF_GRID && JF_GRID.deadComps || []).forEach(function (c, i) {
            dh.push([i + 1, +c.area.toFixed(2), +(c.area / res.areaM2 * 100).toFixed(2),
                +((c.cx - JF_GRID.ox) / ppm).toFixed(2), +((c.cy - JF_GRID.oy) / ppm).toFixed(2)]);
        });
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(dh), 'Dead Zones');
        // Velocity grid — raw field, so the numbers can be checked independently
        var vg = [];
        if (JF_GRID) {
            var g = JF_GRID;
            var hdr = ['Row \\ Col'];
            for (var i = 0; i < g.nx; i++)
                hdr.push(+((i + 0.5) * g.cell).toFixed(2));
            vg.push(hdr);
            for (var j = 0; j < g.ny; j++) {
                var row = [+((j + 0.5) * g.cell).toFixed(2)];
                for (var i2 = 0; i2 < g.nx; i2++) {
                    var q = j * g.nx + i2;
                    row.push(g.mask[q] ? +g.mag[q].toFixed(3) : '');
                }
                vg.push(row);
            }
        }
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(vg), 'Velocity Grid');
        // Concentration grid
        var cg = [];
        if (JF_GRID) {
            var g2 = JF_GRID;
            var hdr2 = ['Row \\ Col'];
            for (var i3 = 0; i3 < g2.nx; i3++)
                hdr2.push(+((i3 + 0.5) * g2.cell).toFixed(2));
            cg.push(hdr2);
            for (var j2 = 0; j2 < g2.ny; j2++) {
                var row2 = [+((j2 + 0.5) * g2.cell).toFixed(2)];
                for (var i4 = 0; i4 < g2.nx; i4++) {
                    var q2 = j2 * g2.nx + i4;
                    row2.push(g2.mask[q2]
                        ? (g2.isSmoke ? (g2.visibility ? +Math.min(999, g2.visibility[q2]).toFixed(2) : '')
                            : +jfCoPpm(g2.conc[q2]).toFixed(2))
                        : '');
                }
                cg.push(row2);
            }
        }
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(cg), JF_GRID && JF_GRID.isSmoke ? 'Visibility Grid (m)' : 'CO Grid (ppm)');
        // Method + limitations, so the workbook is self-documenting
        var mth = jfSummaryText().split('\n').map(function (l) { return [l]; });
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(mth), 'Method-Notes');
        var fn = 'Jet-Fan-Simulation_' + (z.tag || 'ZONE') + '_' + (res.isSmoke ? 'FIRE' : 'NORMAL') + '_' +
            new Date().toISOString().slice(0, 10) + '.xlsx';
        XLSX.writeFile(wb, fn);
        showToast('Excel workbook exported: ' + fn, 'green');
    }
    catch (e) {
        console.error('jfExportExcel:', e);
        showToast('Excel export failed: ' + e.message, 'red');
    }
}
// ═══════════════════════════════════════════════════════════════════════════════
// BOQ — emits rows in the MAARS BOQ shape and hands them to the project BOQ
// when one is available, otherwise falls back to its own CSV.
// ═══════════════════════════════════════════════════════════════════════════════
function jfBoqRows() {
    var z = JF_SEL_ZONE;
    if (!z)
        return [];
    var rows = [];
    // Group identical fans
    var byModel = {};
    JF_FANS.filter(function (f) { return f.zoneId === z.id; }).forEach(function (f) {
        byModel[f.model] = (byModel[f.model] || 0) + 1;
    });
    var sn = 1;
    Object.keys(byModel).forEach(function (k) {
        var pf = jfFanPerf(k, JF_CFG.rho);
        rows.push({ sn: sn++, desc: 'Supply, installation, testing and commissioning of ' + pf.lb +
                ' for car park impulse ventilation — nozzle dia ' + pf.dia + ' mm, ' + Math.round(pf.Qcmh) +
                ' CMH, thrust ' + pf.T.toFixed(0) + ' N, throw ' + pf.thrw.toFixed(0) + ' m, ' + pf.kW.toFixed(2) +
                ' kW, ' + pf.dB + ' dB(A), fire rating ' + pf.cls + (pf.rev ? ', reversible' : '') +
                ', complete with anti-vibration ceiling suspension, safety mesh guards and terminal box.',
            unit: 'Nos', qty: byModel[k], rate: pf.rate,
            amount: byModel[k] * pf.rate, cat: 'HVAC — Car Park Ventilation', ref: pf.mfr });
    });
    // Extract / supply fans sized from the vent duties
    JF_VENTS.filter(function (w) { return w.zoneId === z.id && (w.cmh || 0) > 0; }).forEach(function (w) {
        var isEx = w.type === 'extract';
        // Indicative axial fan rate scaled by duty
        var rate = Math.round(45000 + (w.cmh || 0) * 2.6);
        rows.push({ sn: sn++, desc: 'Supply, installation, testing and commissioning of ' +
                (isEx ? 'car park smoke / fume extract axial fan' : 'make-up air supply axial fan') +
                ' (' + w.tag + ') of ' + Math.round(w.cmh || 0) + ' CMH' +
                (isEx ? ' with F300 120-minute fire rating to EN 12101-3' : '') +
                ', complete with motorised damper, bird screen, flexible connections, AVMs and starter.',
            unit: 'Nos', qty: 1, rate: rate, amount: rate, cat: 'HVAC — Car Park Ventilation', ref: w.tag });
    });
    // Controls / CO monitoring
    var fanCount = JF_FANS.filter(function (f) { return f.zoneId === z.id; }).length;
    if (fanCount) {
        var coQty = Math.max(1, Math.ceil(jfPolyAreaM2(z.pts) / 400));
        rows.push({ sn: sn++, desc: 'Supply and installation of CO / LPG sensing and jet fan staging control panel ' +
                'for ' + z.name + ' — ' + fanCount + ' jet fan outputs with run / fault status, fire-mode override from the ' +
                'fire alarm panel, BMS interface and manual override.',
            unit: 'Set', qty: 1, rate: 185000, amount: 185000, cat: 'HVAC — Car Park Ventilation', ref: z.tag });
        rows.push({ sn: sn++, desc: 'Supply and installation of wall-mounted CO sensor / transmitter with 4–20 mA ' +
                'output, wired back to the car park ventilation control panel (one per 400 m2 of car park area).',
            unit: 'Nos', qty: coQty, rate: 14500, amount: coQty * 14500, cat: 'HVAC — Car Park Ventilation', ref: z.tag });
    }
    return rows;
}
function jfAddToBOQ() {
    var rows = jfBoqRows();
    if (!rows.length) {
        showToast('Nothing to add — place jet fans and vents first', 'orange');
        return;
    }
    // Hand over to the project BOQ if this build exposes one
    var pushed = false;
    try {
        if (typeof BOQ_CUSTOM !== 'undefined' && BOQ_CUSTOM && BOQ_CUSTOM.push) {
            rows.forEach(function (r) { BOQ_CUSTOM.push(r); });
            pushed = true;
        }
        else if (typeof addCustomBOQItem === 'function') {
            rows.forEach(function (r) { addCustomBOQItem(r); });
            pushed = true;
        }
    }
    catch (e) {
        console.warn('jfAddToBOQ handover:', e);
    }
    if (pushed) {
        showToast('Added ' + rows.length + ' items to the project BOQ', 'green');
        if (typeof refreshBOQ === 'function')
            try {
                refreshBOQ();
            }
            catch (e) { }
        return;
    }
    // Fallback — a standalone CSV in the MAARS BOQ column order
    var csv = [['S.No', 'Description', 'Unit', 'Qty', 'Rate (INR)', 'Amount (INR)', 'Category', 'Reference']];
    var tot = 0;
    rows.forEach(function (r) {
        csv.push([r.sn, '"' + String(r.desc).replace(/"/g, '""') + '"', r.unit, r.qty, r.rate, r.amount, r.cat, r.ref]);
        tot += r.amount;
    });
    csv.push(['', 'TOTAL', '', '', '', tot, '', '']);
    var blob = new Blob([csv.map(function (r) { return r.join(','); }).join('\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Jet-Fan-BOQ_' + ((JF_SEL_ZONE && JF_SEL_ZONE.tag) || 'ZONE') + '_' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
    showToast('No project BOQ found — exported ' + rows.length + ' items as CSV (INR ' + tot.toLocaleString('en-IN') +
        '). Rates are indicative and must be replaced with quoted rates.', 'orange');
}
// ═══════════════════════════════════════════════════════════════════════════════
// PERSISTENCE — called from buildProjectData() / loadProject()
// The solved field is intentionally NOT saved; it is cheap to re-solve and would
// bloat the .mep file.
// ═══════════════════════════════════════════════════════════════════════════════
function jfSerialize() {
    return { zones: JF_ZONES, fans: JF_FANS, vents: JF_VENTS, sources: JF_SOURCES,
        obst: JF_OBST, cfg: JF_CFG, view: JF_VIEW, std: JF_STD, ctr: _jfCtr,
        selZoneId: JF_SEL_ZONE ? JF_SEL_ZONE.id : null };
}
function jfDeserialize(d) {
    if (!d)
        return;
    try {
        JF_ZONES = d.zones || [];
        JF_FANS = d.fans || [];
        JF_VENTS = d.vents || [];
        JF_SOURCES = d.sources || [];
        JF_OBST = d.obst || [];
        if (d.cfg)
            Object.keys(d.cfg).forEach(function (k) {
                if (k === 'stds' && d.cfg.stds)
                    Object.keys(d.cfg.stds).forEach(function (s) { JF_CFG.stds[s] = d.cfg.stds[s]; });
                else
                    JF_CFG[k] = d.cfg[k];
            });
        if (d.view)
            Object.keys(d.view).forEach(function (k) { JF_VIEW[k] = d.view[k]; });
        if (d.std)
            Object.keys(d.std).forEach(function (k) {
                if (JF_STD[k])
                    Object.keys(d.std[k]).forEach(function (f) { JF_STD[k][f] = d.std[k][f]; });
            });
        if (d.ctr)
            _jfCtr = d.ctr;
        JF_SEL_ZONE = d.selZoneId ? (JF_ZONES.find(function (z) { return z.id === d.selZoneId; }) || JF_ZONES[0] || null) : (JF_ZONES[0] || null);
        JF_GRID = null;
        JF_RESULT = null;
        _jfFieldCanvas = null;
        JF_SEL = null;
        if (JF_MODE)
            jfRenderPanel();
    }
    catch (e) {
        console.error('jfDeserialize:', e);
    }
}
//# sourceMappingURL=jetfan-sim.js.map