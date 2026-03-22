// MEP Design Studio V9.22 — MAARS TECH ENGINEERS
// Developed by MAARS TECH ENGINEERS, 116, Damji Shamji Udhyog Bhavan
// Veera Desai Road, Andheri (W), Mumbai 400053
// M: +91-9820414503, +91-7977849838 | Email: virajbes@gmail.com | Sandeep Purohti
// ═══ HVAC MODULE — Ducts, Terminals, Fans, Calculations, Catalogs ═══
const PIPE_MAT = {
    UPVC: { name: 'uPVC', sys: ['CWS', 'DOM', 'FLS', 'WST', 'SOL', 'VNT', 'RWP', 'DRN'], sizes: [20, 25, 32, 40, 50, 63, 75, 90, 110, 160, 200, 250, 315] },
    CPVC: { name: 'CPVC', sys: ['CWS', 'HWS', 'HWR', 'DOM'], sizes: [15, 20, 25, 32, 40, 50, 63] },
    PPR: { name: 'PPR', sys: ['CWS', 'HWS', 'HWR', 'DOM', 'CHWS', 'CHWR'], sizes: [20, 25, 32, 40, 50, 63, 75, 90, 110] },
    GI: { name: 'GI Pipe', sys: ['CWS', 'HWS', 'DOM', 'FLS'], sizes: [15, 20, 25, 32, 40, 50, 65, 80, 100, 150] },
    CI: { name: 'CI Pipe', sys: ['SOL', 'WST', 'RWP', 'DRN'], sizes: [50, 75, 100, 150, 200, 250, 300] },
    DI: { name: 'DI Pipe', sys: ['CWS', 'DOM', 'FLS'], sizes: [80, 100, 150, 200, 250, 300, 350, 400] },
    Cu: { name: 'Copper', sys: ['HWS', 'HWR', 'CWS', 'CHWS', 'CHWR', 'REF_L', 'REF_S'], sizes: [6.35, 9.52, 12.7, 15.88, 19.05, 22.2, 25.4, 28.58, 31.75, 34.9, 38.1, 41.28, 44.45, 50.8, 54] },
    SS: { name: 'Stainless Steel', sys: ['CWS', 'HWS', 'HWR', 'DOM', 'CHWS', 'CHWR'], sizes: [15, 20, 25, 32, 40, 50, 65, 80, 100] },
    HDPE: { name: 'HDPE', sys: ['CWS', 'DOM', 'RWP', 'DRN', 'WST'], sizes: [20, 25, 32, 40, 50, 63, 75, 90, 110, 160, 200, 250, 315, 400] },
    PVC_D: { name: 'PVC Drain', sys: ['DRN', 'WST', 'RWP', 'REF_D'], sizes: [20, 25, 32, 40, 50, 63, 75] },
    PEX: { name: 'PEX', sys: ['CWS', 'HWS', 'HWR'], sizes: [16, 20, 25, 32] },
    MSPB: { name: 'MS Pipe Black', sys: ['CHWS', 'CHWR'], sizes: [15, 20, 25, 32, 40, 50, 65, 80, 100, 125, 150, 200, 250, 300] },
    // Fire Fighting Materials
    MSRED: { name: 'MS Pipe ERW (Red Oxide)', sys: ['FSM', 'FSB', 'FSD', 'FHM', 'FHB', 'FST', 'FWS'], sizes: [25, 32, 40, 50, 65, 80, 100, 125, 150, 200, 250, 300] },
    MSGALV: { name: 'MS Galvanized (Fire)', sys: ['FSM', 'FSB', 'FSD', 'FHM', 'FHB', 'FWS'], sizes: [25, 32, 40, 50, 65, 80, 100, 125, 150, 200] },
    MSSCH40: { name: 'MS SCH-40 (Fire)', sys: ['FSM', 'FSB', 'FHM', 'FHB', 'FST'], sizes: [25, 32, 40, 50, 65, 80, 100, 125, 150, 200, 250, 300] },
    MSSCH80: { name: 'MS SCH-80 (UG Fire)', sys: ['FSM', 'FHM', 'FST'], sizes: [50, 65, 80, 100, 150, 200, 250, 300] },
    CPVCF: { name: 'CPVC Fire Rated', sys: ['FSM', 'FSB', 'FSD'], sizes: [25, 32, 40, 50, 65, 80] },
    FLEX: { name: 'Flexible Drop/Sprinkler', sys: ['FSD'], sizes: [15, 20, 25] }
};
// Pipe fittings
const PIPE_FIT = {
    elbow90: { name: '90° Elbow', symbol: 'L', types: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'WST', 'SOL', 'VNT', 'RWP', 'CHWS', 'CHWR', 'DRN', 'FSM', 'FSB', 'FHM', 'FHB'] },
    elbow45: { name: '45° Elbow', symbol: '∠', types: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'WST', 'SOL', 'VNT', 'RWP', 'CHWS', 'CHWR', 'DRN', 'FSM', 'FSB', 'FHM', 'FHB'] },
    tee: { name: 'Tee', symbol: 'T', types: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'WST', 'SOL', 'VNT', 'RWP', 'CHWS', 'CHWR', 'DRN', 'FSM', 'FSB', 'FHM', 'FHB', 'REF_L', 'REF_S', 'REF_D'] },
    cross: { name: 'Cross / 4-Way', symbol: '+', types: ['CWS', 'HWS', 'DOM', 'CHWS', 'CHWR'] },
    yJoint: { name: 'Y-Joint', symbol: 'Y', types: ['WST', 'SOL', 'RWP', 'DRN', 'REF_L', 'REF_S', 'REF_D'] },
    doubleY: { name: 'Double Y-Joint', symbol: 'YY', types: ['WST', 'SOL', 'DRN', 'REF_L', 'REF_S', 'REF_D'] },
    reducer: { name: 'Reducer', symbol: '><', types: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'WST', 'SOL', 'VNT', 'RWP', 'CHWS', 'CHWR', 'DRN', 'FSM', 'FSB', 'FHM', 'FHB'] },
    coupling: { name: 'Coupling', symbol: '||', types: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'WST', 'SOL', 'VNT', 'RWP', 'CHWS', 'CHWR', 'DRN', 'FSM', 'FSB', 'FSD', 'FHM', 'FHB'] },
    union: { name: 'Union', symbol: 'U', types: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'CHWS', 'CHWR', 'FSM', 'FSB', 'FHM', 'FHB'] },
    flange: { name: 'Flange', symbol: 'F', types: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'CHWS', 'CHWR', 'DRN', 'FSM', 'FSB', 'FHM', 'FHB', 'FST'] },
    valve_gate: { name: 'Gate Valve', symbol: 'GV', types: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'CHWS', 'CHWR'] },
    valve_ball: { name: 'Ball Valve', symbol: 'BV', types: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'CHWS', 'CHWR'] },
    valve_check: { name: 'Check Valve / NRV', symbol: 'NRV', types: ['CWS', 'HWS', 'HWR', 'DOM', 'CHWS', 'CHWR'] },
    valve_butterfly: { name: 'Butterfly Valve', symbol: 'BFV', types: ['CWS', 'DOM', 'CHWS', 'CHWR'] },
    cleanout: { name: 'Cleanout', symbol: 'CO', types: ['WST', 'SOL', 'DRN'] },
    nhaniTrap: { name: 'Nahni Trap', symbol: 'NT', types: ['WST', 'DRN'] },
    nhaniTrap3: { name: '3-Way Nahni Trap', symbol: 'NT3', types: ['WST', 'DRN'] },
    nhaniTrap4: { name: '4-Way Nahni Trap', symbol: 'NT4', types: ['WST', 'DRN'] },
    multiTrap: { name: 'Multi Trap', symbol: 'MT', types: ['WST', 'DRN'] },
    pTrap: { name: 'P-Trap', symbol: 'PT', types: ['WST'] },
    sTrap: { name: 'S-Trap', symbol: 'ST', types: ['WST', 'SOL'] },
    floorTrap: { name: 'Floor Trap', symbol: 'FT', types: ['WST', 'DRN'] },
    gullyTrap: { name: 'Gully Trap', symbol: 'GT', types: ['WST', 'DRN', 'RWP'] },
    cowl: { name: 'Cowl / Vent Cap', symbol: 'VC', types: ['VNT'] },
    cap: { name: 'End Cap', symbol: 'CAP', types: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'WST', 'SOL', 'VNT', 'RWP', 'CHWS', 'CHWR', 'DRN', 'FSM', 'FSB', 'FSD', 'FHM', 'FHB', 'FST'] },
    // ─── ENHANCED PLUMBING FITTINGS (SWR/PVC) ───
    bend90LR: { name: '90° Long Radius Bend', symbol: '↪LR', types: ['WST', 'SOL', 'RWP', 'DRN'] },
    bend45LR: { name: '45° Long Sweep Bend', symbol: '∠45', types: ['WST', 'SOL', 'RWP', 'DRN'] },
    bend2245: { name: '22.5° Bend', symbol: '∠22', types: ['WST', 'SOL', 'RWP', 'DRN'] },
    bend1130: { name: '11.25° Bend', symbol: '∠11', types: ['WST', 'SOL', 'RWP', 'DRN'] },
    sweepTee: { name: 'Sweep Tee (87.5°)', symbol: 'ST', types: ['WST', 'SOL', 'RWP', 'DRN'] },
    comboYTee: { name: 'Combo Y + 1/8 Bend', symbol: 'CYT', types: ['WST', 'SOL', 'DRN'] },
    reducingY: { name: 'Reducing Y-Junction', symbol: 'RY', types: ['WST', 'SOL', 'DRN'] },
    doubleClean: { name: 'Double Cleanout', symbol: 'DC', types: ['WST', 'SOL', 'DRN'] },
    inspPiece: { name: 'Inspection Piece', symbol: 'IP', types: ['WST', 'SOL', 'DRN'] },
    doorBend: { name: 'Door Bend (90°+Access)', symbol: 'DB', types: ['WST', 'SOL'] },
    ventCowl: { name: 'Vent Cowl / Cap', symbol: 'VC', types: ['VNT'] },
    backInlet: { name: 'Back Inlet Gully', symbol: 'BIG', types: ['WST', 'DRN'] },
    bottleTrap: { name: 'Bottle Trap', symbol: 'BT', types: ['WST'] },
    runTrap: { name: 'Running Trap', symbol: 'RT', types: ['WST', 'DRN'] },
    saddleClamp: { name: 'Saddle Clamp', symbol: 'SC', types: ['WST', 'SOL', 'CWS', 'HWS', 'DRN'] },
    boss: { name: 'Boss Connector', symbol: 'BC', types: ['WST', 'SOL'] },
    solventCem: { name: 'Solvent Cement Joint', symbol: 'SJ', types: ['WST', 'SOL', 'VNT', 'RWP', 'DRN'] },
    adaptorM: { name: 'Male Adaptor', symbol: 'MA', types: ['CWS', 'HWS', 'WST', 'SOL', 'VNT'] },
    adaptorF: { name: 'Female Adaptor', symbol: 'FA', types: ['CWS', 'HWS', 'WST', 'SOL', 'VNT'] },
    sleeveThru: { name: 'Sleeve Through Wall', symbol: 'SL', types: ['CWS', 'HWS', 'WST', 'SOL', 'VNT', 'RWP', 'DRN'] },
    // ─── FIRE PIPE SPECIFIC FITTINGS ───
    socketWeld: { name: 'Socket Weld Joint (≤50mm)', symbol: 'SW', types: ['FSM', 'FSB', 'FSD', 'FHM', 'FHB'], _maxSize: 50, _joinMethod: 'socket_weld', note: 'Socket welded — for pipes ≤50mm DN per IS:15105' },
    buttWeld: { name: 'Butt Weld Joint (>50mm)', symbol: 'BW', types: ['FSM', 'FSB', 'FHM', 'FHB', 'FST'], _minSize: 65, _joinMethod: 'butt_weld', note: 'Butt welded — for pipes >50mm DN per IS:15105/NFPA 13' },
    victaulicCoupling: { name: 'Victaulic/Grooved Coupling', symbol: 'VC', types: ['FSM', 'FSB', 'FHM', 'FHB', 'FST'], _joinMethod: 'grooved', note: 'Grooved mechanical coupling — quick install, no welding' },
    victaulicElbow90: { name: 'Victaulic 90° Elbow', symbol: 'VL', types: ['FSM', 'FSB', 'FHM', 'FHB'], _joinMethod: 'grooved', note: 'Grooved 90° elbow fitting' },
    victaulicElbow45: { name: 'Victaulic 45° Elbow', symbol: 'V45', types: ['FSM', 'FSB', 'FHM', 'FHB'], _joinMethod: 'grooved', note: 'Grooved 45° elbow fitting' },
    victaulicTee: { name: 'Victaulic Tee', symbol: 'VT', types: ['FSM', 'FSB', 'FHM', 'FHB'], _joinMethod: 'grooved', note: 'Grooved tee fitting' },
    victaulicReducer: { name: 'Victaulic Reducer', symbol: 'VR', types: ['FSM', 'FSB', 'FHM', 'FHB'], _joinMethod: 'grooved', note: 'Grooved concentric/eccentric reducer' },
    flangeJoint: { name: 'Flange Joint (Bolted)', symbol: 'FJ', types: ['FSM', 'FSB', 'FHM', 'FHB', 'FST'], _joinMethod: 'flange', note: 'Flanged bolted joint — pumps, valves, equipment connections' },
    threadedJoint: { name: 'Threaded Joint (≤50mm)', symbol: 'TH', types: ['FSM', 'FSB', 'FSD', 'FHM', 'FHB'], _maxSize: 50, _joinMethod: 'threaded', note: 'Threaded/screwed — for small bore pipes ≤50mm' },
    fireReducerConc: { name: 'Concentric Reducer (Fire)', symbol: 'CR', types: ['FSM', 'FSB', 'FHM', 'FHB'], _joinMethod: 'welded', note: 'Concentric reducer for fire mains' },
    fireReducerEcc: { name: 'Eccentric Reducer (Fire)', symbol: 'ER', types: ['FSM', 'FSB', 'FHM', 'FHB'], _joinMethod: 'welded', note: 'Eccentric reducer — maintains pipe soffit/invert' },
    fireCross: { name: 'Cross / 4-Way (Fire)', symbol: 'FX', types: ['FSM', 'FSB', 'FHM', 'FHB'], _joinMethod: 'welded', note: '4-way cross for fire sprinkler grid systems' },
    fireFlexDrop: { name: 'Flexible Drop (Sprinkler)', symbol: 'FD', types: ['FSD'], _joinMethod: 'flex', note: 'Flexible braided drop from branch to sprinkler head' },
    fireRiser: { name: 'Riser Clamp/Support', symbol: 'RC', types: ['FSM', 'FST', 'FHM'], _joinMethod: 'support', note: 'Riser clamp for vertical pipe support' }
};
// ═══════════════════════════════════════════════════════════════════
// VRV/VRF SYSTEM DATABASE — Daikin / Mitsubishi / Toshiba
// ═══════════════════════════════════════════════════════════════════
var VRF_IDU_DB = {
    // ─── 4-WAY CASSETTE ───
    vrf_cass4: { name: '4-Way Cassette', cat: 'Cassette', icon: '▣',
        Daikin: [
            { model: 'FXFQ20', cap: '2.2kW', hp: 0.75, w: 840, d: 840, h: 258, wt: 18, liq: 6.35, suc: 12.7, drn: 25, tag: 'C4' },
            { model: 'FXFQ25', cap: '2.8kW', hp: 1.0, w: 840, d: 840, h: 258, wt: 18, liq: 6.35, suc: 12.7, drn: 25, tag: 'C4' },
            { model: 'FXFQ32', cap: '3.6kW', hp: 1.25, w: 840, d: 840, h: 258, wt: 18, liq: 6.35, suc: 12.7, drn: 25, tag: 'C4' },
            { model: 'FXFQ40', cap: '4.5kW', hp: 1.5, w: 840, d: 840, h: 258, wt: 19, liq: 9.52, suc: 15.88, drn: 25, tag: 'C4' },
            { model: 'FXFQ50', cap: '5.6kW', hp: 2.0, w: 840, d: 840, h: 258, wt: 19, liq: 9.52, suc: 15.88, drn: 25, tag: 'C4' },
            { model: 'FXFQ63', cap: '7.1kW', hp: 2.5, w: 840, d: 840, h: 258, wt: 20, liq: 9.52, suc: 15.88, drn: 25, tag: 'C4' },
            { model: 'FXFQ80', cap: '9.0kW', hp: 3.0, w: 840, d: 840, h: 298, wt: 22, liq: 9.52, suc: 15.88, drn: 25, tag: 'C4' },
            { model: 'FXFQ100', cap: '11.2kW', hp: 4.0, w: 840, d: 840, h: 298, wt: 23, liq: 12.7, suc: 15.88, drn: 25, tag: 'C4' },
            { model: 'FXFQ125', cap: '14.0kW', hp: 5.0, w: 840, d: 840, h: 298, wt: 25, liq: 12.7, suc: 15.88, drn: 25, tag: 'C4' }
        ],
        Mitsubishi: [
            { model: 'PLFY-P20', cap: '2.2kW', hp: 0.75, w: 840, d: 840, h: 256, wt: 17, liq: 6.35, suc: 12.7, drn: 25, tag: 'C4' },
            { model: 'PLFY-P25', cap: '2.8kW', hp: 1.0, w: 840, d: 840, h: 256, wt: 17, liq: 6.35, suc: 12.7, drn: 25, tag: 'C4' },
            { model: 'PLFY-P32', cap: '3.6kW', hp: 1.25, w: 840, d: 840, h: 256, wt: 18, liq: 6.35, suc: 12.7, drn: 25, tag: 'C4' },
            { model: 'PLFY-P40', cap: '4.5kW', hp: 1.5, w: 840, d: 840, h: 256, wt: 18, liq: 9.52, suc: 15.88, drn: 25, tag: 'C4' },
            { model: 'PLFY-P50', cap: '5.6kW', hp: 2.0, w: 840, d: 840, h: 256, wt: 19, liq: 9.52, suc: 15.88, drn: 25, tag: 'C4' },
            { model: 'PLFY-P63', cap: '7.1kW', hp: 2.5, w: 840, d: 840, h: 256, wt: 20, liq: 9.52, suc: 15.88, drn: 25, tag: 'C4' },
            { model: 'PLFY-P80', cap: '9.0kW', hp: 3.0, w: 840, d: 840, h: 296, wt: 22, liq: 9.52, suc: 15.88, drn: 25, tag: 'C4' },
            { model: 'PLFY-P100', cap: '11.2kW', hp: 4.0, w: 840, d: 840, h: 296, wt: 24, liq: 12.7, suc: 15.88, drn: 25, tag: 'C4' },
            { model: 'PLFY-P125', cap: '14.0kW', hp: 5.0, w: 840, d: 840, h: 296, wt: 26, liq: 12.7, suc: 15.88, drn: 25, tag: 'C4' }
        ],
        Toshiba: [
            { model: 'MMU-AP0072', cap: '2.2kW', hp: 0.75, w: 840, d: 840, h: 258, wt: 17, liq: 6.35, suc: 12.7, drn: 25, tag: 'C4' },
            { model: 'MMU-AP0094', cap: '2.8kW', hp: 1.0, w: 840, d: 840, h: 258, wt: 17, liq: 6.35, suc: 12.7, drn: 25, tag: 'C4' },
            { model: 'MMU-AP0124', cap: '3.6kW', hp: 1.25, w: 840, d: 840, h: 258, wt: 18, liq: 6.35, suc: 12.7, drn: 25, tag: 'C4' },
            { model: 'MMU-AP0154', cap: '4.5kW', hp: 1.5, w: 840, d: 840, h: 258, wt: 18, liq: 9.52, suc: 15.88, drn: 25, tag: 'C4' },
            { model: 'MMU-AP0184', cap: '5.6kW', hp: 2.0, w: 840, d: 840, h: 258, wt: 19, liq: 9.52, suc: 15.88, drn: 25, tag: 'C4' },
            { model: 'MMU-AP0244', cap: '7.1kW', hp: 2.5, w: 840, d: 840, h: 258, wt: 20, liq: 9.52, suc: 15.88, drn: 25, tag: 'C4' }
        ]
    },
    // ─── COMPACT CASSETTE ───
    vrf_cass_compact: { name: 'Compact Cassette', cat: 'Cassette', icon: '▢',
        Daikin: [
            { model: 'FXEQ20', cap: '2.2kW', hp: 0.75, w: 575, d: 575, h: 245, wt: 14, liq: 6.35, suc: 12.7, drn: 25, tag: 'CC' },
            { model: 'FXEQ25', cap: '2.8kW', hp: 1.0, w: 575, d: 575, h: 245, wt: 14, liq: 6.35, suc: 12.7, drn: 25, tag: 'CC' },
            { model: 'FXEQ32', cap: '3.6kW', hp: 1.25, w: 575, d: 575, h: 245, wt: 15, liq: 6.35, suc: 12.7, drn: 25, tag: 'CC' },
            { model: 'FXEQ40', cap: '4.5kW', hp: 1.5, w: 575, d: 575, h: 245, wt: 15, liq: 9.52, suc: 15.88, drn: 25, tag: 'CC' },
            { model: 'FXEQ50', cap: '5.6kW', hp: 2.0, w: 575, d: 575, h: 245, wt: 16, liq: 9.52, suc: 15.88, drn: 25, tag: 'CC' }
        ],
        Mitsubishi: [
            { model: 'PLFY-WP20', cap: '2.2kW', hp: 0.75, w: 575, d: 575, h: 248, wt: 14, liq: 6.35, suc: 12.7, drn: 25, tag: 'CC' },
            { model: 'PLFY-WP25', cap: '2.8kW', hp: 1.0, w: 575, d: 575, h: 248, wt: 14, liq: 6.35, suc: 12.7, drn: 25, tag: 'CC' },
            { model: 'PLFY-WP32', cap: '3.6kW', hp: 1.25, w: 575, d: 575, h: 248, wt: 15, liq: 6.35, suc: 12.7, drn: 25, tag: 'CC' },
            { model: 'PLFY-WP40', cap: '4.5kW', hp: 1.5, w: 575, d: 575, h: 248, wt: 15, liq: 9.52, suc: 15.88, drn: 25, tag: 'CC' }
        ],
        Toshiba: [
            { model: 'MMU-AP007S', cap: '2.2kW', hp: 0.75, w: 575, d: 575, h: 250, wt: 14, liq: 6.35, suc: 12.7, drn: 25, tag: 'CC' },
            { model: 'MMU-AP009S', cap: '2.8kW', hp: 1.0, w: 575, d: 575, h: 250, wt: 14, liq: 6.35, suc: 12.7, drn: 25, tag: 'CC' },
            { model: 'MMU-AP012S', cap: '3.6kW', hp: 1.25, w: 575, d: 575, h: 250, wt: 15, liq: 6.35, suc: 12.7, drn: 25, tag: 'CC' }
        ]
    },
    // ─── 2-WAY CASSETTE ───
    vrf_cass2: { name: '2-Way Cassette', cat: 'Cassette', icon: '▥',
        Daikin: [
            { model: 'FXCQ20', cap: '2.2kW', hp: 0.75, w: 960, d: 480, h: 220, wt: 15, liq: 6.35, suc: 12.7, drn: 25, tag: 'C2' },
            { model: 'FXCQ25', cap: '2.8kW', hp: 1.0, w: 960, d: 480, h: 220, wt: 15, liq: 6.35, suc: 12.7, drn: 25, tag: 'C2' },
            { model: 'FXCQ32', cap: '3.6kW', hp: 1.25, w: 960, d: 480, h: 220, wt: 16, liq: 6.35, suc: 12.7, drn: 25, tag: 'C2' },
            { model: 'FXCQ40', cap: '4.5kW', hp: 1.5, w: 960, d: 480, h: 220, wt: 16, liq: 9.52, suc: 15.88, drn: 25, tag: 'C2' },
            { model: 'FXCQ50', cap: '5.6kW', hp: 2.0, w: 960, d: 480, h: 220, wt: 17, liq: 9.52, suc: 15.88, drn: 25, tag: 'C2' },
            { model: 'FXCQ63', cap: '7.1kW', hp: 2.5, w: 960, d: 480, h: 220, wt: 18, liq: 9.52, suc: 15.88, drn: 25, tag: 'C2' }
        ],
        Mitsubishi: [
            { model: 'PLFY-PL20', cap: '2.2kW', hp: 0.75, w: 960, d: 480, h: 218, wt: 15, liq: 6.35, suc: 12.7, drn: 25, tag: 'C2' },
            { model: 'PLFY-PL32', cap: '3.6kW', hp: 1.25, w: 960, d: 480, h: 218, wt: 16, liq: 6.35, suc: 12.7, drn: 25, tag: 'C2' },
            { model: 'PLFY-PL50', cap: '5.6kW', hp: 2.0, w: 960, d: 480, h: 218, wt: 17, liq: 9.52, suc: 15.88, drn: 25, tag: 'C2' }
        ],
        Toshiba: [
            { model: 'MMU-AP007S2', cap: '2.2kW', hp: 0.75, w: 970, d: 480, h: 222, wt: 15, liq: 6.35, suc: 12.7, drn: 25, tag: 'C2' },
            { model: 'MMU-AP012S2', cap: '3.6kW', hp: 1.25, w: 970, d: 480, h: 222, wt: 16, liq: 6.35, suc: 12.7, drn: 25, tag: 'C2' }
        ]
    },
    // ─── 1-WAY CASSETTE ───
    vrf_cass1: { name: '1-Way Cassette', cat: 'Cassette', icon: '▤',
        Daikin: [
            { model: 'FXKQ25', cap: '2.8kW', hp: 1.0, w: 1050, d: 320, h: 215, wt: 12, liq: 6.35, suc: 12.7, drn: 25, tag: 'C1' },
            { model: 'FXKQ32', cap: '3.6kW', hp: 1.25, w: 1050, d: 320, h: 215, wt: 12, liq: 6.35, suc: 12.7, drn: 25, tag: 'C1' },
            { model: 'FXKQ40', cap: '4.5kW', hp: 1.5, w: 1050, d: 320, h: 215, wt: 13, liq: 9.52, suc: 15.88, drn: 25, tag: 'C1' }
        ],
        Mitsubishi: [
            { model: 'MLZ-KP25', cap: '2.8kW', hp: 1.0, w: 1050, d: 320, h: 210, wt: 12, liq: 6.35, suc: 12.7, drn: 25, tag: 'C1' },
            { model: 'MLZ-KP35', cap: '3.6kW', hp: 1.25, w: 1050, d: 320, h: 210, wt: 13, liq: 6.35, suc: 12.7, drn: 25, tag: 'C1' }
        ],
        Toshiba: []
    },
    // ─── HI-WALL ───
    vrf_hiwall: { name: 'Hi-Wall Unit', cat: 'Wall Mount', icon: '▬',
        Daikin: [
            { model: 'FXAQ20', cap: '2.2kW', hp: 0.75, w: 795, d: 238, h: 290, wt: 9, liq: 6.35, suc: 12.7, drn: 20, tag: 'HW' },
            { model: 'FXAQ25', cap: '2.8kW', hp: 1.0, w: 795, d: 238, h: 290, wt: 9, liq: 6.35, suc: 12.7, drn: 20, tag: 'HW' },
            { model: 'FXAQ32', cap: '3.6kW', hp: 1.25, w: 795, d: 238, h: 290, wt: 10, liq: 6.35, suc: 12.7, drn: 20, tag: 'HW' },
            { model: 'FXAQ40', cap: '4.5kW', hp: 1.5, w: 950, d: 238, h: 290, wt: 11, liq: 9.52, suc: 15.88, drn: 20, tag: 'HW' },
            { model: 'FXAQ50', cap: '5.6kW', hp: 2.0, w: 950, d: 238, h: 290, wt: 11, liq: 9.52, suc: 15.88, drn: 20, tag: 'HW' },
            { model: 'FXAQ63', cap: '7.1kW', hp: 2.5, w: 1100, d: 238, h: 320, wt: 13, liq: 9.52, suc: 15.88, drn: 20, tag: 'HW' }
        ],
        Mitsubishi: [
            { model: 'PKFY-P20', cap: '2.2kW', hp: 0.75, w: 798, d: 232, h: 290, wt: 9, liq: 6.35, suc: 12.7, drn: 20, tag: 'HW' },
            { model: 'PKFY-P25', cap: '2.8kW', hp: 1.0, w: 798, d: 232, h: 290, wt: 9, liq: 6.35, suc: 12.7, drn: 20, tag: 'HW' },
            { model: 'PKFY-P32', cap: '3.6kW', hp: 1.25, w: 798, d: 232, h: 290, wt: 10, liq: 6.35, suc: 12.7, drn: 20, tag: 'HW' },
            { model: 'PKFY-P40', cap: '4.5kW', hp: 1.5, w: 950, d: 232, h: 290, wt: 11, liq: 9.52, suc: 15.88, drn: 20, tag: 'HW' },
            { model: 'PKFY-P50', cap: '5.6kW', hp: 2.0, w: 950, d: 232, h: 290, wt: 12, liq: 9.52, suc: 15.88, drn: 20, tag: 'HW' }
        ],
        Toshiba: [
            { model: 'MMK-AP007', cap: '2.2kW', hp: 0.75, w: 790, d: 235, h: 289, wt: 9, liq: 6.35, suc: 12.7, drn: 20, tag: 'HW' },
            { model: 'MMK-AP009', cap: '2.8kW', hp: 1.0, w: 790, d: 235, h: 289, wt: 9, liq: 6.35, suc: 12.7, drn: 20, tag: 'HW' },
            { model: 'MMK-AP012', cap: '3.6kW', hp: 1.25, w: 790, d: 235, h: 289, wt: 10, liq: 6.35, suc: 12.7, drn: 20, tag: 'HW' },
            { model: 'MMK-AP015', cap: '4.5kW', hp: 1.5, w: 940, d: 235, h: 289, wt: 11, liq: 9.52, suc: 15.88, drn: 20, tag: 'HW' }
        ]
    },
    // ─── DUCTABLE LOW STATIC ───
    vrf_duct_ls: { name: 'Ductable Low Static', cat: 'Ductable', icon: '⊞', esp: '30Pa',
        Daikin: [
            { model: 'FXDQ20', cap: '2.2kW', hp: 0.75, w: 700, d: 700, h: 245, wt: 16, liq: 6.35, suc: 12.7, drn: 25, tag: 'DL' },
            { model: 'FXDQ25', cap: '2.8kW', hp: 1.0, w: 700, d: 700, h: 245, wt: 16, liq: 6.35, suc: 12.7, drn: 25, tag: 'DL' },
            { model: 'FXDQ32', cap: '3.6kW', hp: 1.25, w: 700, d: 700, h: 245, wt: 17, liq: 6.35, suc: 12.7, drn: 25, tag: 'DL' },
            { model: 'FXDQ40', cap: '4.5kW', hp: 1.5, w: 700, d: 700, h: 245, wt: 17, liq: 9.52, suc: 15.88, drn: 25, tag: 'DL' },
            { model: 'FXDQ50', cap: '5.6kW', hp: 2.0, w: 1000, d: 700, h: 245, wt: 20, liq: 9.52, suc: 15.88, drn: 25, tag: 'DL' },
            { model: 'FXDQ63', cap: '7.1kW', hp: 2.5, w: 1000, d: 700, h: 245, wt: 21, liq: 9.52, suc: 15.88, drn: 25, tag: 'DL' }
        ],
        Mitsubishi: [
            { model: 'PEFY-P20', cap: '2.2kW', hp: 0.75, w: 700, d: 700, h: 250, wt: 16, liq: 6.35, suc: 12.7, drn: 25, tag: 'DL' },
            { model: 'PEFY-P25', cap: '2.8kW', hp: 1.0, w: 700, d: 700, h: 250, wt: 17, liq: 6.35, suc: 12.7, drn: 25, tag: 'DL' },
            { model: 'PEFY-P32', cap: '3.6kW', hp: 1.25, w: 700, d: 700, h: 250, wt: 17, liq: 6.35, suc: 12.7, drn: 25, tag: 'DL' },
            { model: 'PEFY-P40', cap: '4.5kW', hp: 1.5, w: 700, d: 700, h: 250, wt: 18, liq: 9.52, suc: 15.88, drn: 25, tag: 'DL' },
            { model: 'PEFY-P50', cap: '5.6kW', hp: 2.0, w: 1000, d: 700, h: 250, wt: 21, liq: 9.52, suc: 15.88, drn: 25, tag: 'DL' }
        ],
        Toshiba: [
            { model: 'MMD-AP0076', cap: '2.2kW', hp: 0.75, w: 700, d: 700, h: 248, wt: 16, liq: 6.35, suc: 12.7, drn: 25, tag: 'DL' },
            { model: 'MMD-AP0096', cap: '2.8kW', hp: 1.0, w: 700, d: 700, h: 248, wt: 17, liq: 6.35, suc: 12.7, drn: 25, tag: 'DL' },
            { model: 'MMD-AP0126', cap: '3.6kW', hp: 1.25, w: 700, d: 700, h: 248, wt: 17, liq: 6.35, suc: 12.7, drn: 25, tag: 'DL' }
        ]
    },
    // ─── DUCTABLE MID STATIC ───
    vrf_duct_ms: { name: 'Ductable Mid Static', cat: 'Ductable', icon: '⊞', esp: '100Pa',
        Daikin: [
            { model: 'FXMQ20', cap: '2.2kW', hp: 0.75, w: 700, d: 700, h: 300, wt: 22, liq: 6.35, suc: 12.7, drn: 25, tag: 'DM' },
            { model: 'FXMQ25', cap: '2.8kW', hp: 1.0, w: 700, d: 700, h: 300, wt: 22, liq: 6.35, suc: 12.7, drn: 25, tag: 'DM' },
            { model: 'FXMQ32', cap: '3.6kW', hp: 1.25, w: 700, d: 700, h: 300, wt: 23, liq: 6.35, suc: 12.7, drn: 25, tag: 'DM' },
            { model: 'FXMQ40', cap: '4.5kW', hp: 1.5, w: 700, d: 700, h: 300, wt: 24, liq: 9.52, suc: 15.88, drn: 25, tag: 'DM' },
            { model: 'FXMQ50', cap: '5.6kW', hp: 2.0, w: 1000, d: 700, h: 300, wt: 27, liq: 9.52, suc: 15.88, drn: 25, tag: 'DM' },
            { model: 'FXMQ63', cap: '7.1kW', hp: 2.5, w: 1000, d: 700, h: 300, wt: 28, liq: 9.52, suc: 15.88, drn: 25, tag: 'DM' },
            { model: 'FXMQ80', cap: '9.0kW', hp: 3.0, w: 1200, d: 700, h: 350, wt: 33, liq: 9.52, suc: 15.88, drn: 25, tag: 'DM' },
            { model: 'FXMQ100', cap: '11.2kW', hp: 4.0, w: 1200, d: 700, h: 350, wt: 36, liq: 12.7, suc: 15.88, drn: 25, tag: 'DM' },
            { model: 'FXMQ125', cap: '14.0kW', hp: 5.0, w: 1400, d: 700, h: 350, wt: 40, liq: 12.7, suc: 15.88, drn: 25, tag: 'DM' },
            { model: 'FXMQ200', cap: '22.4kW', hp: 8.0, w: 1400, d: 700, h: 400, wt: 52, liq: 12.7, suc: 28.58, drn: 32, tag: 'DM' },
            { model: 'FXMQ250', cap: '28.0kW', hp: 10.0, w: 1400, d: 700, h: 400, wt: 58, liq: 12.7, suc: 28.58, drn: 32, tag: 'DM' }
        ],
        Mitsubishi: [
            { model: 'PEFY-P25VMS', cap: '2.8kW', hp: 1.0, w: 700, d: 700, h: 298, wt: 22, liq: 6.35, suc: 12.7, drn: 25, tag: 'DM' },
            { model: 'PEFY-P40VMS', cap: '4.5kW', hp: 1.5, w: 700, d: 700, h: 298, wt: 24, liq: 9.52, suc: 15.88, drn: 25, tag: 'DM' },
            { model: 'PEFY-P50VMS', cap: '5.6kW', hp: 2.0, w: 1000, d: 700, h: 298, wt: 28, liq: 9.52, suc: 15.88, drn: 25, tag: 'DM' },
            { model: 'PEFY-P63VMS', cap: '7.1kW', hp: 2.5, w: 1000, d: 700, h: 298, wt: 30, liq: 9.52, suc: 15.88, drn: 25, tag: 'DM' },
            { model: 'PEFY-P80VMS', cap: '9.0kW', hp: 3.0, w: 1200, d: 700, h: 348, wt: 35, liq: 9.52, suc: 15.88, drn: 25, tag: 'DM' },
            { model: 'PEFY-P100VMS', cap: '11.2kW', hp: 4.0, w: 1200, d: 700, h: 348, wt: 38, liq: 12.7, suc: 15.88, drn: 25, tag: 'DM' },
            { model: 'PEFY-P125VMS', cap: '14.0kW', hp: 5.0, w: 1400, d: 700, h: 348, wt: 42, liq: 12.7, suc: 15.88, drn: 25, tag: 'DM' },
            { model: 'PEFY-P200VMS', cap: '22.4kW', hp: 8.0, w: 1400, d: 700, h: 398, wt: 54, liq: 12.7, suc: 28.58, drn: 32, tag: 'DM' }
        ],
        Toshiba: [
            { model: 'MMD-AP0246H', cap: '7.1kW', hp: 2.5, w: 1000, d: 700, h: 300, wt: 28, liq: 9.52, suc: 15.88, drn: 25, tag: 'DM' },
            { model: 'MMD-AP0306H', cap: '9.0kW', hp: 3.0, w: 1200, d: 700, h: 350, wt: 34, liq: 9.52, suc: 15.88, drn: 25, tag: 'DM' },
            { model: 'MMD-AP0366H', cap: '11.2kW', hp: 4.0, w: 1200, d: 700, h: 350, wt: 37, liq: 12.7, suc: 15.88, drn: 25, tag: 'DM' },
            { model: 'MMD-AP0486H', cap: '14.0kW', hp: 5.0, w: 1400, d: 700, h: 350, wt: 41, liq: 12.7, suc: 15.88, drn: 25, tag: 'DM' }
        ]
    },
    // ─── DUCTABLE HIGH STATIC ───
    vrf_duct_hs: { name: 'Ductable High Static', cat: 'Ductable', icon: '⊞', esp: '200Pa',
        Daikin: [
            { model: 'FXSQ80', cap: '9.0kW', hp: 3.0, w: 1200, d: 800, h: 400, wt: 45, liq: 9.52, suc: 15.88, drn: 32, tag: 'DH' },
            { model: 'FXSQ100', cap: '11.2kW', hp: 4.0, w: 1200, d: 800, h: 400, wt: 48, liq: 12.7, suc: 15.88, drn: 32, tag: 'DH' },
            { model: 'FXSQ125', cap: '14.0kW', hp: 5.0, w: 1400, d: 800, h: 420, wt: 55, liq: 12.7, suc: 15.88, drn: 32, tag: 'DH' },
            { model: 'FXSQ200', cap: '22.4kW', hp: 8.0, w: 1400, d: 800, h: 450, wt: 65, liq: 12.7, suc: 28.58, drn: 32, tag: 'DH' },
            { model: 'FXSQ250', cap: '28.0kW', hp: 10.0, w: 1400, d: 800, h: 450, wt: 72, liq: 15.88, suc: 28.58, drn: 32, tag: 'DH' }
        ],
        Mitsubishi: [
            { model: 'PEFY-P80VMH', cap: '9.0kW', hp: 3.0, w: 1200, d: 800, h: 398, wt: 46, liq: 9.52, suc: 15.88, drn: 32, tag: 'DH' },
            { model: 'PEFY-P100VMH', cap: '11.2kW', hp: 4.0, w: 1200, d: 800, h: 398, wt: 50, liq: 12.7, suc: 15.88, drn: 32, tag: 'DH' },
            { model: 'PEFY-P125VMH', cap: '14.0kW', hp: 5.0, w: 1400, d: 800, h: 418, wt: 56, liq: 12.7, suc: 15.88, drn: 32, tag: 'DH' },
            { model: 'PEFY-P200VMH', cap: '22.4kW', hp: 8.0, w: 1400, d: 800, h: 448, wt: 67, liq: 12.7, suc: 28.58, drn: 32, tag: 'DH' }
        ],
        Toshiba: [
            { model: 'MMD-AP030H2', cap: '9.0kW', hp: 3.0, w: 1200, d: 800, h: 400, wt: 46, liq: 9.52, suc: 15.88, drn: 32, tag: 'DH' },
            { model: 'MMD-AP036H2', cap: '11.2kW', hp: 4.0, w: 1200, d: 800, h: 400, wt: 50, liq: 12.7, suc: 15.88, drn: 32, tag: 'DH' },
            { model: 'MMD-AP048H2', cap: '14.0kW', hp: 5.0, w: 1400, d: 800, h: 420, wt: 57, liq: 12.7, suc: 15.88, drn: 32, tag: 'DH' }
        ]
    },
    // ─── FLOOR/CEILING UNIT ───
    vrf_floor_ceil: { name: 'Floor/Ceiling Unit', cat: 'Floor', icon: '▭',
        Daikin: [
            { model: 'FXHQ25', cap: '2.8kW', hp: 1.0, w: 950, d: 220, h: 640, wt: 16, liq: 6.35, suc: 12.7, drn: 25, tag: 'FC' },
            { model: 'FXHQ32', cap: '3.6kW', hp: 1.25, w: 950, d: 220, h: 640, wt: 17, liq: 6.35, suc: 12.7, drn: 25, tag: 'FC' },
            { model: 'FXHQ40', cap: '4.5kW', hp: 1.5, w: 1100, d: 220, h: 640, wt: 18, liq: 9.52, suc: 15.88, drn: 25, tag: 'FC' },
            { model: 'FXHQ50', cap: '5.6kW', hp: 2.0, w: 1100, d: 220, h: 640, wt: 19, liq: 9.52, suc: 15.88, drn: 25, tag: 'FC' }
        ],
        Mitsubishi: [
            { model: 'PKFY-P25VBM', cap: '2.8kW', hp: 1.0, w: 950, d: 218, h: 635, wt: 16, liq: 6.35, suc: 12.7, drn: 25, tag: 'FC' },
            { model: 'PKFY-P40VBM', cap: '4.5kW', hp: 1.5, w: 1100, d: 218, h: 635, wt: 18, liq: 9.52, suc: 15.88, drn: 25, tag: 'FC' }
        ],
        Toshiba: []
    },
    // ─── CEILING SUSPENDED ───
    vrf_ceiling: { name: 'Ceiling Suspended', cat: 'Ceiling', icon: '═',
        Daikin: [
            { model: 'FXUQ71', cap: '8.0kW', hp: 3.0, w: 1200, d: 700, h: 230, wt: 24, liq: 9.52, suc: 15.88, drn: 25, tag: 'CS' },
            { model: 'FXUQ100', cap: '11.2kW', hp: 4.0, w: 1400, d: 700, h: 230, wt: 28, liq: 12.7, suc: 15.88, drn: 25, tag: 'CS' },
            { model: 'FXUQ125', cap: '14.0kW', hp: 5.0, w: 1600, d: 700, h: 230, wt: 32, liq: 12.7, suc: 15.88, drn: 25, tag: 'CS' }
        ],
        Mitsubishi: [
            { model: 'PCFY-P71', cap: '8.0kW', hp: 3.0, w: 1200, d: 700, h: 228, wt: 25, liq: 9.52, suc: 15.88, drn: 25, tag: 'CS' },
            { model: 'PCFY-P100', cap: '11.2kW', hp: 4.0, w: 1400, d: 700, h: 228, wt: 29, liq: 12.7, suc: 15.88, drn: 25, tag: 'CS' }
        ],
        Toshiba: []
    }
};
// ─── VRF ADDITIONAL IDU TYPES (from Daikin VRV Data) ───
// Round Flow Cassette — FXFSQ series (Daikin Page 4)
VRF_IDU_DB.vrf_cass_round = { name: 'Round Flow Cassette', cat: 'Cassette', icon: '◉',
    Daikin: [
        { model: 'FXFSQ20ARV16', cap: '2.2kW', hp: 0.75, btu: 7500, w: 256, d: 840, h: 840, wt: 19, liq: 6.35, suc: 12.7, drn: 25, tag: 'CR', cfm: 459 },
        { model: 'FXFSQ22ARV16', cap: '2.8kW', hp: 1.0, btu: 9600, w: 256, d: 840, h: 840, wt: 19, liq: 6.35, suc: 12.7, drn: 25, tag: 'CR', cfm: 461 },
        { model: 'FXFSQ25ARV16', cap: '3.6kW', hp: 1.25, btu: 12300, w: 256, d: 840, h: 840, wt: 19, liq: 6.35, suc: 12.7, drn: 25, tag: 'CR', cfm: 406 },
        { model: 'FXFSG32ARV16', cap: '4.5kW', hp: 1.5, btu: 15400, w: 256, d: 840, h: 840, wt: 22, liq: 6.35, suc: 12.7, drn: 25, tag: 'CR', cfm: 388 },
        { model: 'FXFSQ40ARV16', cap: '5.6kW', hp: 2.0, btu: 19100, w: 298, d: 840, h: 840, wt: 22, liq: 9.52, suc: 15.88, drn: 25, tag: 'CR', cfm: 471 },
        { model: 'FXFSQ50ARV16', cap: '7.1kW', hp: 2.5, btu: 24200, w: 298, d: 840, h: 840, wt: 22, liq: 9.52, suc: 15.88, drn: 25, tag: 'CR', cfm: 565 },
        { model: 'FXFSQ63ARV16', cap: '9.0kW', hp: 3.0, btu: 30700, w: 298, d: 840, h: 840, wt: 25, liq: 9.52, suc: 15.88, drn: 25, tag: 'CR', cfm: 744 },
        { model: 'FXFSQ80ARV16', cap: '11.2kW', hp: 4.0, btu: 38200, w: 298, d: 840, h: 840, wt: 25, liq: 9.52, suc: 15.88, drn: 25, tag: 'CR', cfm: 776 },
        { model: 'FXFSQ100ARV16', cap: '14.0kW', hp: 5.0, btu: 47800, w: 298, d: 840, h: 840, wt: 25, liq: 9.52, suc: 15.88, drn: 25, tag: 'CR', cfm: 918 },
        { model: 'FXFSQ125ARV16', cap: '16.0kW', hp: 5.5, btu: 54600, w: 298, d: 840, h: 840, wt: 26, liq: 9.52, suc: 15.88, drn: 25, tag: 'CR', cfm: 1074 }
    ], Mitsubishi: [], Toshiba: []
};
// Double Flow (2-Way) Cassette — FXCQ series (Daikin Page_2)
VRF_IDU_DB.vrf_cass_dbl = { name: 'Double Flow Cassette', cat: 'Cassette', icon: '▥',
    Daikin: [
        { model: 'FXCQ25AVM', cap: '2.8kW', hp: 1.0, btu: 9600, w: 200, d: 960, h: 640, wt: 19, liq: 6.35, suc: 12.7, drn: 25, tag: 'C2', cfm: 456 },
        { model: 'FXCQ32AVM', cap: '3.6kW', hp: 1.25, btu: 12300, w: 200, d: 960, h: 640, wt: 22, liq: 6.35, suc: 12.7, drn: 25, tag: 'C2', cfm: 471 },
        { model: 'FXCQ40AVM', cap: '4.5kW', hp: 1.5, btu: 15400, w: 200, d: 960, h: 640, wt: 22, liq: 6.35, suc: 12.7, drn: 25, tag: 'C2', cfm: 480 },
        { model: 'FXCQ50AVM', cap: '5.6kW', hp: 2.0, btu: 18100, w: 200, d: 960, h: 640, wt: 25, liq: 9.52, suc: 15.88, drn: 25, tag: 'C2', cfm: 563 },
        { model: 'FXCQ63AVM', cap: '7.1kW', hp: 2.5, btu: 24300, w: 200, d: 960, h: 640, wt: 25, liq: 9.52, suc: 15.88, drn: 25, tag: 'C2', cfm: 604 },
        { model: 'FXCQ80AVM', cap: '9.0kW', hp: 3.0, btu: 31700, w: 220, d: 1230, h: 700, wt: 33, liq: 9.52, suc: 15.88, drn: 25, tag: 'C2', cfm: 836 },
        { model: 'FXCQ125AVM', cap: '14.0kW', hp: 5.0, btu: 44600, w: 220, d: 1230, h: 700, wt: 38, liq: 12.7, suc: 15.88, drn: 25, tag: 'C2', cfm: 1076 }
    ], Mitsubishi: [], Toshiba: []
};
// Corner Cassette — FREQ series (Daikin Page_2)
VRF_IDU_DB.vrf_cass_corner = { name: 'Corner Cassette', cat: 'Cassette', icon: '◧',
    Daikin: [
        { model: 'FREQ25AV36', cap: '2.8kW', hp: 1.0, btu: 7500, w: 200, d: 640, h: 640, wt: 17, liq: 6.35, suc: 12.7, drn: 25, tag: 'CC', cfm: 424 },
        { model: 'FREQ32AV36', cap: '3.6kW', hp: 1.25, btu: 12300, w: 200, d: 640, h: 640, wt: 17, liq: 6.35, suc: 12.7, drn: 25, tag: 'CC', cfm: 424 },
        { model: 'FREQ40AV36', cap: '4.5kW', hp: 1.5, btu: 15400, w: 200, d: 640, h: 640, wt: 17, liq: 6.35, suc: 12.7, drn: 25, tag: 'CC', cfm: 459 },
        { model: 'FREQ50AV36', cap: '5.6kW', hp: 2.0, btu: 19100, w: 200, d: 640, h: 640, wt: 17, liq: 9.52, suc: 15.88, drn: 25, tag: 'CC', cfm: 459 },
        { model: 'FREQ63AV36', cap: '7.1kW', hp: 2.5, btu: 24300, w: 200, d: 640, h: 640, wt: 17, liq: 9.52, suc: 15.88, drn: 25, tag: 'CC', cfm: 459 }
    ], Mitsubishi: [], Toshiba: []
};
// Slim Ceiling Mounted Duct 700W — FXDQ series (Daikin Page_2)
VRF_IDU_DB.vrf_duct_slim700 = { name: 'Slim Duct 700mm', cat: 'Ductable', icon: '⊞', esp: '30Pa',
    Daikin: [
        { model: 'FXDQ20PV36', cap: '2.2kW', hp: 0.75, btu: 7500, w: 200, d: 700, h: 620, wt: 23, liq: 6.35, suc: 12.7, drn: 25, tag: 'SD7', cfm: 282, esp: '30Pa' },
        { model: 'FXDQ25PV36', cap: '2.8kW', hp: 1.0, btu: 9600, w: 200, d: 700, h: 620, wt: 23, liq: 6.35, suc: 12.7, drn: 25, tag: 'SD7', cfm: 354, esp: '30Pa' },
        { model: 'FXDQ32PV36', cap: '3.6kW', hp: 1.25, btu: 12500, w: 200, d: 700, h: 620, wt: 23, liq: 6.35, suc: 12.7, drn: 25, tag: 'SD7', cfm: 354, esp: '30Pa' }
    ], Mitsubishi: [], Toshiba: []
};
// Slim Ceiling Mounted Duct 900/1100W — FXDQ series (Daikin Page_2)
VRF_IDU_DB.vrf_duct_slim900 = { name: 'Slim Duct 900/1100mm', cat: 'Ductable', icon: '⊞', esp: '40Pa',
    Daikin: [
        { model: 'FXDQ40NV36', cap: '4.5kW', hp: 1.5, btu: 13400, w: 200, d: 900, h: 620, wt: 31, liq: 6.35, suc: 12.7, drn: 25, tag: 'SD9', cfm: 271, esp: '40Pa' },
        { model: 'FXDQ50NV36', cap: '5.6kW', hp: 2.0, btu: 19100, w: 200, d: 900, h: 620, wt: 31, liq: 12.7, suc: 12.7, drn: 25, tag: 'SD9', cfm: 441, esp: '40Pa' },
        { model: 'FXDQ63NV36', cap: '7.1kW', hp: 2.5, btu: 24300, w: 200, d: 1100, h: 620, wt: 31, liq: 12.7, suc: 12.7, drn: 25, tag: 'SD9', cfm: 512, esp: '40Pa' }
    ], Mitsubishi: [], Toshiba: []
};
// Ceiling Mounted Duct — Low Static (FXMQ20-50PVE, Daikin Page_1 right)
VRF_IDU_DB.vrf_duct_low = { name: 'Duct Low Static', cat: 'Ductable', icon: '⊞', esp: '50Pa',
    Daikin: [
        { model: 'FXMQ20PVE', cap: '2.2kW', hp: 0.75, btu: 7500, w: 300, d: 700, h: 550, wt: 25, liq: 6.35, suc: 9.52, drn: 25, tag: 'DL', cfm: 318, esp: '50Pa' },
        { model: 'FXMQ25PVE', cap: '2.8kW', hp: 1.0, btu: 9600, w: 300, d: 700, h: 550, wt: 27, liq: 6.35, suc: 12.7, drn: 25, tag: 'DL', cfm: 335, esp: '50Pa' },
        { model: 'FXMQ32PVE', cap: '3.6kW', hp: 1.25, btu: 10900, w: 300, d: 700, h: 700, wt: 27, liq: 6.35, suc: 12.7, drn: 25, tag: 'DL', cfm: 459, esp: '50Pa' },
        { model: 'FXMQ40PVE', cap: '4.5kW', hp: 1.5, btu: 13300, w: 300, d: 1000, h: 700, wt: 33, liq: 6.35, suc: 12.7, drn: 25, tag: 'DL', cfm: 459, esp: '50Pa' },
        { model: 'FXMQ50PVE', cap: '5.6kW', hp: 2.0, btu: 15400, w: 300, d: 1000, h: 700, wt: 33, liq: 9.52, suc: 15.88, drn: 25, tag: 'DL', cfm: 565, esp: '50Pa' }
    ], Mitsubishi: [], Toshiba: []
};
// Floor Standing Duct Type — FXVQ (Daikin Page_3 bottom)
VRF_IDU_DB.vrf_tfa = { name: 'TFA (Floor Standing Duct)', cat: 'Floor', icon: '▭',
    Daikin: [
        { model: 'FXVQ125NY1', cap: '14.0kW', hp: 5.0, btu: 47800, w: 1670, d: 510, h: 310, wt: 118, liq: 9.52, suc: 19.05, drn: 32, tag: 'TFA', cfm: 1518, esp: '182Pa' },
        { model: 'FXVQ200NY1', cap: '22.4kW', hp: 8.0, btu: 74400, w: 1670, d: 630, h: 310, wt: 144, liq: 9.52, suc: 19.05, drn: 32, tag: 'TFA', cfm: 2436, esp: '217Pa' },
        { model: 'FXVQ250NY1', cap: '28.0kW', hp: 10.0, btu: 95500, w: 1670, d: 1170, h: 510, wt: 166, liq: 12.7, suc: 22.2, drn: 32, tag: 'TFA', cfm: 3036, esp: '281Pa' },
        { model: 'FXVQ400NY1', cap: '45.0kW', hp: 15.6, btu: 154000, w: 1900, d: 1170, h: 720, wt: 226, liq: 15.88, suc: 22.2, drn: 32, tag: 'TFA', cfm: 4730, esp: '420Pa' },
        { model: 'FXVQ500NY16', cap: '56.0kW', hp: 20.0, btu: 191000, w: 1900, d: 1610, h: 720, wt: 326, liq: 15.88, suc: 28.58, drn: 32, tag: 'TFA', cfm: 6072, esp: '290Pa' }
    ], Mitsubishi: [], Toshiba: []
};
// Floor Standing Type / Concealed — FXLQ/FXNQ (Daikin Page_3 left)
VRF_IDU_DB.vrf_floor_stand = { name: 'Floor Standing', cat: 'Floor', icon: '▮',
    Daikin: [
        { model: 'FXNQ32MAVE', cap: '3.6kW', hp: 1.25, btu: 12200, w: 600, d: 140, h: 222, wt: 24, liq: 6.35, suc: 12.7, drn: 25, tag: 'FS', cfm: 282 },
        { model: 'FXNQ50MAVE', cap: '5.6kW', hp: 2.0, btu: 19100, w: 600, d: 1070, h: 222, wt: 30, liq: 9.52, suc: 15.88, drn: 25, tag: 'FS', cfm: 491 },
        { model: 'FXNQ63MAVE', cap: '7.1kW', hp: 2.5, btu: 24200, w: 600, d: 1070, h: 222, wt: 33, liq: 9.52, suc: 15.88, drn: 25, tag: 'FS', cfm: 565 },
        { model: 'FXLQ32MAVE', cap: '3.6kW', hp: 1.25, btu: 12200, w: 600, d: 1400, h: 222, wt: 30, liq: 6.35, suc: 12.7, drn: 25, tag: 'FS', cfm: 282 },
        { model: 'FXLQ50MAVE', cap: '5.6kW', hp: 2.0, btu: 19100, w: 604, d: 1400, h: 222, wt: 36, liq: 9.52, suc: 15.88, drn: 25, tag: 'FS', cfm: 491 },
        { model: 'FXLQ63MAVE', cap: '7.1kW', hp: 2.5, btu: 24200, w: 610, d: 1350, h: 220, wt: 36, liq: 9.52, suc: 15.88, drn: 25, tag: 'FS', cfm: 565 }
    ], Mitsubishi: [], Toshiba: []
};
// Floor Concealed Type — same structure, alias
VRF_IDU_DB.vrf_floor_concealed = VRF_IDU_DB.vrf_floor_stand;
// ─── VRF REFRIGERANT PIPE SIZE REFERENCE TABLE ───
var VRF_REF_PIPE_TABLE = [
    { capacity: '0.63 TR', liq: 6.35, suc: 9.52 },
    { capacity: '0.83 TR', liq: 6.35, suc: 9.52 },
    { capacity: '1.05 TR', liq: 6.35, suc: 12.7 },
    { capacity: '1.28 TR', liq: 6.35, suc: 12.7 },
    { capacity: '1.65 TR', liq: 6.35, suc: 12.7 },
    { capacity: '2.05 TR', liq: 9.52, suc: 15.88 },
    { capacity: '2.59 TR', liq: 9.52, suc: 15.88 },
    { capacity: '3.3 TR', liq: 9.52, suc: 15.88 },
    { capacity: '3.95 TR', liq: 9.52, suc: 15.88 },
    { capacity: '4.2 TR', liq: 9.52, suc: 19.05 },
    { capacity: '6.4 TR', liq: 9.52, suc: 19.05 },
    { capacity: '8.2 TR', liq: 12.7, suc: 22.2 },
    { capacity: '12.8 TR', liq: 12.7, suc: 25.4 },
    { capacity: '15.6 TR', liq: 15.88, suc: 28.58 },
    { capacity: '16 HP', liq: 12.7, suc: 25.4 },
    { capacity: '18 HP', liq: 12.7, suc: 28.58 },
    { capacity: '20 HP', liq: 15.88, suc: 28.58 },
    { capacity: '22 HP', liq: 15.88, suc: 28.58 },
    { capacity: '24 HP', liq: 15.88, suc: 31.75 },
    { capacity: '26 HP', liq: 15.88, suc: 31.75 },
    { capacity: '28 HP', liq: 19.05, suc: 34.9 },
    { capacity: '30 HP', liq: 19.05, suc: 34.9 },
    { capacity: '32 HP', liq: 19.05, suc: 38.1 },
    { capacity: '34 HP', liq: 19.05, suc: 38.1 },
    { capacity: '36 HP', liq: 22.2, suc: 38.1 },
    { capacity: '38 HP', liq: 22.2, suc: 41.28 },
    { capacity: '40 HP', liq: 22.2, suc: 41.28 },
    { capacity: '42 HP', liq: 22.2, suc: 44.45 },
    { capacity: '44 HP', liq: 25.4, suc: 44.45 },
    { capacity: '46 HP', liq: 25.4, suc: 44.45 },
    { capacity: '48 HP', liq: 25.4, suc: 50.8 },
    { capacity: '50 HP', liq: 28.58, suc: 50.8 },
    { capacity: '52 HP', liq: 28.58, suc: 54 },
    { capacity: '54 HP', liq: 28.58, suc: 54 }
];
// ─── VRF DRAIN PIPE SIZES ───
var VRF_DRAIN_SIZES = [
    { type: 'IDU Drain', sizes: [25, 32] },
    { type: 'Drain Manifold', sizes: [32, 40, 50] },
    { type: 'Main Drain', sizes: [40, 50, 65, 75] },
    { type: 'ODU Drain', sizes: [25, 32] }
];
var VRF_ODU_DB = {
    vrf_odu_s: { name: 'ODU Small', cat: 'ODU', icon: '▣',
        Daikin: [
            { model: 'RXYQ5', cap: '14.0kW', hp: 5, w: 940, d: 370, h: 1380, wt: 116, liq: 9.52, suc: 15.88, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ6', cap: '16.8kW', hp: 6, w: 940, d: 370, h: 1380, wt: 118, liq: 9.52, suc: 15.88, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ8', cap: '22.4kW', hp: 8, w: 940, d: 370, h: 1380, wt: 132, liq: 9.52, suc: 22.2, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ10', cap: '28.0kW', hp: 10, w: 1240, d: 740, h: 1650, wt: 195, liq: 12.7, suc: 25.4, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ12', cap: '33.5kW', hp: 12, w: 1240, d: 740, h: 1650, wt: 215, liq: 12.7, suc: 25.4, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ14', cap: '40.0kW', hp: 14, w: 1240, d: 740, h: 1650, wt: 225, liq: 12.7, suc: 28.58, pwr: '3Ph', tag: 'ODU' }
        ],
        Mitsubishi: [
            { model: 'PUHY-P200', cap: '22.4kW', hp: 8, w: 940, d: 370, h: 1380, wt: 130, liq: 9.52, suc: 22.2, pwr: '3Ph', tag: 'ODU' },
            { model: 'PUHY-P250', cap: '28.0kW', hp: 10, w: 1240, d: 740, h: 1650, wt: 190, liq: 12.7, suc: 25.4, pwr: '3Ph', tag: 'ODU' },
            { model: 'PUHY-P300', cap: '33.5kW', hp: 12, w: 1240, d: 740, h: 1650, wt: 210, liq: 12.7, suc: 25.4, pwr: '3Ph', tag: 'ODU' },
            { model: 'PUHY-P350', cap: '40.0kW', hp: 14, w: 1240, d: 740, h: 1650, wt: 220, liq: 12.7, suc: 28.58, pwr: '3Ph', tag: 'ODU' }
        ],
        Toshiba: [
            { model: 'MMY-MAP0806', cap: '22.4kW', hp: 8, w: 940, d: 370, h: 1380, wt: 128, liq: 9.52, suc: 22.2, pwr: '3Ph', tag: 'ODU' },
            { model: 'MMY-MAP1006', cap: '28.0kW', hp: 10, w: 1240, d: 740, h: 1650, wt: 188, liq: 12.7, suc: 25.4, pwr: '3Ph', tag: 'ODU' },
            { model: 'MMY-MAP1206', cap: '33.5kW', hp: 12, w: 1240, d: 740, h: 1650, wt: 208, liq: 12.7, suc: 25.4, pwr: '3Ph', tag: 'ODU' }
        ]
    },
    vrf_odu_m: { name: 'ODU Medium', cat: 'ODU', icon: '▣',
        Daikin: [
            { model: 'RXYQ16', cap: '45.0kW', hp: 16, w: 1650, d: 740, h: 1650, wt: 280, liq: 12.7, suc: 28.58, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ18', cap: '50.0kW', hp: 18, w: 1650, d: 740, h: 1650, wt: 295, liq: 15.88, suc: 28.58, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ20', cap: '56.0kW', hp: 20, w: 1650, d: 740, h: 1650, wt: 310, liq: 15.88, suc: 31.75, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ22', cap: '61.5kW', hp: 22, w: 1650, d: 740, h: 1650, wt: 325, liq: 15.88, suc: 31.75, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ24', cap: '67.0kW', hp: 24, w: 1650, d: 740, h: 1650, wt: 340, liq: 15.88, suc: 34.9, pwr: '3Ph', tag: 'ODU' }
        ],
        Mitsubishi: [
            { model: 'PUHY-P400', cap: '45.0kW', hp: 16, w: 1650, d: 740, h: 1650, wt: 275, liq: 12.7, suc: 28.58, pwr: '3Ph', tag: 'ODU' },
            { model: 'PUHY-P450', cap: '50.0kW', hp: 18, w: 1650, d: 740, h: 1650, wt: 290, liq: 15.88, suc: 28.58, pwr: '3Ph', tag: 'ODU' },
            { model: 'PUHY-P500', cap: '56.0kW', hp: 20, w: 1650, d: 740, h: 1650, wt: 305, liq: 15.88, suc: 31.75, pwr: '3Ph', tag: 'ODU' },
            { model: 'PUHY-P550', cap: '61.5kW', hp: 22, w: 1650, d: 740, h: 1650, wt: 320, liq: 15.88, suc: 31.75, pwr: '3Ph', tag: 'ODU' }
        ],
        Toshiba: [
            { model: 'MMY-MAP1406', cap: '40.0kW', hp: 14, w: 1240, d: 740, h: 1650, wt: 225, liq: 12.7, suc: 28.58, pwr: '3Ph', tag: 'ODU' },
            { model: 'MMY-MAP1606', cap: '45.0kW', hp: 16, w: 1650, d: 740, h: 1650, wt: 270, liq: 12.7, suc: 28.58, pwr: '3Ph', tag: 'ODU' },
            { model: 'MMY-MAP2006', cap: '56.0kW', hp: 20, w: 1650, d: 740, h: 1650, wt: 300, liq: 15.88, suc: 31.75, pwr: '3Ph', tag: 'ODU' }
        ]
    },
    vrf_odu_l: { name: 'ODU Large', cat: 'ODU', icon: '▣',
        Daikin: [
            { model: 'RXYQ26', cap: '73.0kW', hp: 26, w: 1650, d: 930, h: 1700, wt: 395, liq: 15.88, suc: 34.9, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ28', cap: '78.5kW', hp: 28, w: 1650, d: 930, h: 1700, wt: 405, liq: 15.88, suc: 34.9, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ30', cap: '84.0kW', hp: 30, w: 1650, d: 930, h: 1700, wt: 415, liq: 15.88, suc: 38.1, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ34', cap: '95.0kW', hp: 34, w: 1650, d: 930, h: 1700, wt: 430, liq: 19.05, suc: 38.1, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ38', cap: '106.0kW', hp: 38, w: 1650, d: 930, h: 1700, wt: 445, liq: 19.05, suc: 41.28, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ42', cap: '118.0kW', hp: 42, w: 2100, d: 930, h: 1700, wt: 510, liq: 19.05, suc: 44.45, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ46', cap: '129.0kW', hp: 46, w: 2100, d: 930, h: 1700, wt: 530, liq: 22.2, suc: 44.45, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ48', cap: '134.0kW', hp: 48, w: 2100, d: 930, h: 1700, wt: 545, liq: 22.2, suc: 50.8, pwr: '3Ph', tag: 'ODU' }
        ],
        Mitsubishi: [
            { model: 'PUHY-P600', cap: '67.0kW', hp: 24, w: 1650, d: 930, h: 1700, wt: 390, liq: 15.88, suc: 34.9, pwr: '3Ph', tag: 'ODU' },
            { model: 'PUHY-P700', cap: '78.5kW', hp: 28, w: 1650, d: 930, h: 1700, wt: 400, liq: 15.88, suc: 34.9, pwr: '3Ph', tag: 'ODU' },
            { model: 'PUHY-P800', cap: '90.0kW', hp: 32, w: 1650, d: 930, h: 1700, wt: 420, liq: 19.05, suc: 38.1, pwr: '3Ph', tag: 'ODU' },
            { model: 'PUHY-P900', cap: '100.0kW', hp: 36, w: 1650, d: 930, h: 1700, wt: 440, liq: 19.05, suc: 41.28, pwr: '3Ph', tag: 'ODU' },
            { model: 'PUHY-P1000', cap: '112.0kW', hp: 40, w: 2100, d: 930, h: 1700, wt: 505, liq: 19.05, suc: 44.45, pwr: '3Ph', tag: 'ODU' }
        ],
        Toshiba: [
            { model: 'MMY-MAP2406', cap: '67.0kW', hp: 24, w: 1650, d: 930, h: 1700, wt: 385, liq: 15.88, suc: 34.9, pwr: '3Ph', tag: 'ODU' },
            { model: 'MMY-MAP2806', cap: '78.5kW', hp: 28, w: 1650, d: 930, h: 1700, wt: 398, liq: 15.88, suc: 34.9, pwr: '3Ph', tag: 'ODU' },
            { model: 'MMY-MAP3206', cap: '90.0kW', hp: 32, w: 1650, d: 930, h: 1700, wt: 416, liq: 19.05, suc: 38.1, pwr: '3Ph', tag: 'ODU' }
        ]
    },
    vrf_odu_xl: { name: 'ODU Module (50+HP)', cat: 'ODU', icon: '▣',
        Daikin: [
            { model: 'RXYQ52', cap: '146kW', hp: 52, w: 2520, d: 930, h: 1700, wt: 650, liq: 22.2, suc: 50.8, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ56', cap: '157kW', hp: 56, w: 2520, d: 930, h: 1700, wt: 680, liq: 25.4, suc: 50.8, pwr: '3Ph', tag: 'ODU' },
            { model: 'RXYQ60', cap: '168kW', hp: 60, w: 2520, d: 930, h: 1700, wt: 710, liq: 25.4, suc: 54, pwr: '3Ph', tag: 'ODU' }
        ],
        Mitsubishi: [
            { model: 'PUHY-P1100', cap: '123kW', hp: 44, w: 2100, d: 930, h: 1700, wt: 530, liq: 22.2, suc: 44.45, pwr: '3Ph', tag: 'ODU' },
            { model: 'PUHY-P1200', cap: '134kW', hp: 48, w: 2100, d: 930, h: 1700, wt: 550, liq: 22.2, suc: 50.8, pwr: '3Ph', tag: 'ODU' }
        ],
        Toshiba: []
    }
};
// ═══════════════════════════════════════════════════════════════════════
// ═══ HVAC COOLING LOAD CALCULATION SYSTEM ═══
// ═══════════════════════════════════════════════════════════════════════
// ─── PROJECT HVAC DESIGN CONDITIONS ───
if (typeof PROJECT_HVAC_DESIGN === 'undefined')
    var PROJECT_HVAC_DESIGN = {
        outdoorDB: 43, outdoorWB: 27, outdoorRH: 50,
        indoorDB: 24, indoorRH: 50,
        safetyFactor: 1.10, ductLeakage: 1.05,
        cltdRoof: 38, cltdWallHeavy: 12, cltdWallLight: 18, cltdGlass: 5, cltdFloor: 3, cltdFloorUnCond: 8,
        shgfNorth: 80, shgfSouth: 200, shgfEast: 250, shgfWest: 250, shgfDefault: 200,
        supplyDeltaT: 11,
        personSensible: 75, personLatent: 55,
        cityPreset: 'mumbai',
        calcMethod: 'rts',
        wallMaterial: 'aac_150p', glassMaterial: 'dgu_lowe', roofMaterial: 'rcc_xps50',
        floorMaterial: 'adiabatic', ceilingMaterial: 'adiabatic', partitionMaterial: 'adiabatic',
        doorType: 'wood_50', doorArea: 2.1, doorQty: 1
    };
if (typeof HVAC_GROUPS === 'undefined')
    var HVAC_GROUPS = [];
// ─── CITY DESIGN CONDITIONS DATABASE (Summer Peak) ───
var CITY_DESIGN_DB = {
    mumbai: { name: 'Mumbai', db: 38, wb: 27, rh: 70, zone: 'Warm & Humid' },
    delhi: { name: 'New Delhi', db: 43, wb: 25, rh: 30, zone: 'Composite' },
    chennai: { name: 'Chennai', db: 40, wb: 28, rh: 65, zone: 'Warm & Humid' },
    bangalore: { name: 'Bengaluru', db: 36, wb: 21, rh: 45, zone: 'Temperate' },
    kolkata: { name: 'Kolkata', db: 40, wb: 28, rh: 75, zone: 'Warm & Humid' },
    hyderabad: { name: 'Hyderabad', db: 42, wb: 24, rh: 35, zone: 'Composite' },
    pune: { name: 'Pune', db: 40, wb: 24, rh: 40, zone: 'Composite' },
    ahmedabad: { name: 'Ahmedabad', db: 44, wb: 25, rh: 25, zone: 'Hot & Dry' },
    jaipur: { name: 'Jaipur', db: 44, wb: 24, rh: 20, zone: 'Hot & Dry' },
    lucknow: { name: 'Lucknow', db: 43, wb: 26, rh: 35, zone: 'Composite' },
    nagpur: { name: 'Nagpur', db: 45, wb: 25, rh: 25, zone: 'Hot & Dry' },
    chandigarh: { name: 'Chandigarh', db: 42, wb: 24, rh: 30, zone: 'Composite' },
    goa: { name: 'Goa', db: 35, wb: 27, rh: 75, zone: 'Warm & Humid' },
    kochi: { name: 'Kochi', db: 35, wb: 28, rh: 80, zone: 'Warm & Humid' },
    dubai: { name: 'Dubai', db: 46, wb: 29, rh: 50, zone: 'Hot & Humid' },
    riyadh: { name: 'Riyadh', db: 48, wb: 22, rh: 10, zone: 'Hot & Dry' },
    singapore: { name: 'Singapore', db: 34, wb: 27, rh: 80, zone: 'Tropical' },
    london: { name: 'London', db: 30, wb: 20, rh: 55, zone: 'Temperate' },
    custom: { name: 'Custom', db: 43, wb: 27, rh: 50, zone: 'Custom' }
};
// ─── ROOM TYPE PRESETS (suggested values) ───
var ROOM_TYPE_PRESETS = {
    office_open: { name: 'Office - Open Plan', lightWpM2: 12, powerWpM2: 15, occPer100m2: 5, infiltACH: 0.15, hvac: 'vrf', indoorT: 24 },
    office_private: { name: 'Office - Private', lightWpM2: 12, powerWpM2: 15, occPer100m2: 5, infiltACH: 0.15, hvac: 'vrf', indoorT: 24 },
    office_reception: { name: 'Reception / Front Office', lightWpM2: 15, powerWpM2: 5, occPer100m2: 30, infiltACH: 0.25, hvac: 'vrf', indoorT: 24 },
    conference_sm: { name: 'Conference Room (Small)', lightWpM2: 12, powerWpM2: 10, occPer100m2: 50, infiltACH: 0.10, hvac: 'vrf', indoorT: 23 },
    conference_lg: { name: 'Conference Room (Large)', lightWpM2: 15, powerWpM2: 10, occPer100m2: 50, infiltACH: 0.10, hvac: 'ahu', indoorT: 23 },
    lobby: { name: 'Lobby / Waiting Area', lightWpM2: 10, powerWpM2: 3, occPer100m2: 10, infiltACH: 0.30, hvac: 'ahu', indoorT: 24 },
    corridor: { name: 'Corridor / Passage', lightWpM2: 5, powerWpM2: 0, occPer100m2: 0, infiltACH: 0.05, hvac: 'ahu', indoorT: 25 },
    storage: { name: 'Storage / Utility Room', lightWpM2: 5, powerWpM2: 2, occPer100m2: 0, infiltACH: 0.10, hvac: 'split', indoorT: 27 },
    retail: { name: 'Retail Sales Area', lightWpM2: 20, powerWpM2: 5, occPer100m2: 15, infiltACH: 0.20, hvac: 'ahu', indoorT: 24 },
    restaurant: { name: 'Restaurant / Dining', lightWpM2: 15, powerWpM2: 10, occPer100m2: 70, infiltACH: 0.15, hvac: 'ahu', indoorT: 24 },
    kitchen_comm: { name: 'Commercial Kitchen', lightWpM2: 20, powerWpM2: 50, occPer100m2: 20, infiltACH: 0.30, hvac: 'ahu', indoorT: 26 },
    classroom: { name: 'Classroom / Training', lightWpM2: 12, powerWpM2: 10, occPer100m2: 35, infiltACH: 0.15, hvac: 'ahu', indoorT: 24 },
    lecture: { name: 'Lecture Hall / Auditorium', lightWpM2: 15, powerWpM2: 5, occPer100m2: 65, infiltACH: 0.10, hvac: 'ahu', indoorT: 23 },
    gym: { name: 'Gym / Exercise Room', lightWpM2: 12, powerWpM2: 8, occPer100m2: 40, infiltACH: 0.20, hvac: 'ahu', indoorT: 22 },
    hotel_room: { name: 'Hotel Guest Room', lightWpM2: 8, powerWpM2: 10, occPer100m2: 10, infiltACH: 0.15, hvac: 'fcu', indoorT: 24 },
    hotel_lobby: { name: 'Hotel Lobby', lightWpM2: 15, powerWpM2: 5, occPer100m2: 10, infiltACH: 0.25, hvac: 'ahu', indoorT: 24 },
    hospital_patient: { name: 'Hospital Patient Room', lightWpM2: 10, powerWpM2: 8, occPer100m2: 10, infiltACH: 0.10, hvac: 'ahu', indoorT: 24 },
    hospital_or: { name: 'Operating Room', lightWpM2: 30, powerWpM2: 50, occPer100m2: 20, infiltACH: 0.05, hvac: 'ahu', indoorT: 21 },
    lab: { name: 'Laboratory', lightWpM2: 20, powerWpM2: 30, occPer100m2: 25, infiltACH: 0.10, hvac: 'ahu', indoorT: 22 },
    server_room: { name: 'Server / Data Room', lightWpM2: 8, powerWpM2: 500, occPer100m2: 2, infiltACH: 0.05, hvac: 'split', indoorT: 22 },
    toilet: { name: 'Toilet / Washroom', lightWpM2: 8, powerWpM2: 2, occPer100m2: 0, infiltACH: 0.10, hvac: 'none', indoorT: 25 },
    parking: { name: 'Parking Garage', lightWpM2: 3, powerWpM2: 0, occPer100m2: 0, infiltACH: 0.50, hvac: 'none', indoorT: 30 },
    data_center: { name: 'Data Center', lightWpM2: 5, powerWpM2: 1000, occPer100m2: 2, infiltACH: 0.05, hvac: 'ahu', indoorT: 22 },
    bank: { name: 'Bank / Financial Office', lightWpM2: 12, powerWpM2: 15, occPer100m2: 15, infiltACH: 0.15, hvac: 'vrf', indoorT: 24 },
    museum: { name: 'Museum / Gallery', lightWpM2: 15, powerWpM2: 3, occPer100m2: 40, infiltACH: 0.10, hvac: 'ahu', indoorT: 22 },
    library: { name: 'Library / Reading Room', lightWpM2: 12, powerWpM2: 5, occPer100m2: 20, infiltACH: 0.10, hvac: 'ahu', indoorT: 24 },
    cafeteria: { name: 'Cafeteria / Pantry', lightWpM2: 12, powerWpM2: 20, occPer100m2: 50, infiltACH: 0.20, hvac: 'ahu', indoorT: 24 },
    // Hospital subtypes
    hospital_single: { name: 'Hospital - Single Patient', lightWpM2: 10, powerWpM2: 8, occPer100m2: 5, infiltACH: 0.10, hvac: 'ahu', indoorT: 24 },
    hospital_double: { name: 'Hospital - Double Patient', lightWpM2: 10, powerWpM2: 10, occPer100m2: 8, infiltACH: 0.10, hvac: 'ahu', indoorT: 24 },
    hospital_icu: { name: 'Hospital - ICU', lightWpM2: 15, powerWpM2: 30, occPer100m2: 10, infiltACH: 0.05, hvac: 'ahu', indoorT: 22 },
    // Hotel subtypes
    hotel_single: { name: 'Hotel Room - Single', lightWpM2: 8, powerWpM2: 8, occPer100m2: 5, infiltACH: 0.15, hvac: 'fcu', indoorT: 24 },
    hotel_double: { name: 'Hotel Room - Double', lightWpM2: 8, powerWpM2: 10, occPer100m2: 8, infiltACH: 0.15, hvac: 'fcu', indoorT: 24 },
    hotel_suite: { name: 'Hotel Suite', lightWpM2: 10, powerWpM2: 12, occPer100m2: 5, infiltACH: 0.15, hvac: 'fcu', indoorT: 24 },
    // Education subtypes
    classroom_sm: { name: 'Classroom (Small)', lightWpM2: 12, powerWpM2: 10, occPer100m2: 35, infiltACH: 0.15, hvac: 'ahu', indoorT: 24 },
    classroom_lg: { name: 'Classroom (Large)', lightWpM2: 12, powerWpM2: 10, occPer100m2: 40, infiltACH: 0.15, hvac: 'ahu', indoorT: 24 },
    // Retail subtypes
    retail_sm: { name: 'Retail - Small Shop', lightWpM2: 18, powerWpM2: 5, occPer100m2: 15, infiltACH: 0.25, hvac: 'split', indoorT: 24 },
    retail_lg: { name: 'Retail - Department Store', lightWpM2: 20, powerWpM2: 5, occPer100m2: 15, infiltACH: 0.20, hvac: 'ahu', indoorT: 24 },
    // Restaurant subtypes
    restaurant_fine: { name: 'Fine Dining Restaurant', lightWpM2: 15, powerWpM2: 12, occPer100m2: 70, infiltACH: 0.15, hvac: 'ahu', indoorT: 23 },
    restaurant_fast: { name: 'Fast Food / QSR', lightWpM2: 18, powerWpM2: 15, occPer100m2: 100, infiltACH: 0.25, hvac: 'ahu', indoorT: 24 },
    dining_hall: { name: 'Dining Hall / Banquet', lightWpM2: 15, powerWpM2: 10, occPer100m2: 70, infiltACH: 0.20, hvac: 'ahu', indoorT: 24 },
    // Recreation
    game_room: { name: 'Game Room / Arcade', lightWpM2: 15, powerWpM2: 20, occPer100m2: 30, infiltACH: 0.20, hvac: 'ahu', indoorT: 24 },
    gymnasium: { name: 'Gymnasium / Sports Hall', lightWpM2: 12, powerWpM2: 5, occPer100m2: 30, infiltACH: 0.25, hvac: 'ahu', indoorT: 22 },
    spa_wellness: { name: 'Spa / Wellness Center', lightWpM2: 10, powerWpM2: 8, occPer100m2: 15, infiltACH: 0.20, hvac: 'ahu', indoorT: 24 }
};
// ─── ASHRAE 62.1-2022 Table 6.2.2.1 — Minimum Ventilation Rates ───
// Rp = L/s per person, Ra = L/s per m², Dp = default occupants per 100m²
var ASHRAE_62_1 = {
    office_open: { Rp: 2.5, Ra: 0.3, Dp: 5, name: 'Office - Open Plan' },
    office_private: { Rp: 2.5, Ra: 0.3, Dp: 5, name: 'Office - Private' },
    office_reception: { Rp: 2.5, Ra: 0.3, Dp: 30, name: 'Reception Area' },
    conference_sm: { Rp: 2.5, Ra: 0.3, Dp: 50, name: 'Conference Room' },
    conference_lg: { Rp: 2.5, Ra: 0.3, Dp: 50, name: 'Conference Room' },
    lobby: { Rp: 2.5, Ra: 0.3, Dp: 10, name: 'Lobby / Waiting' },
    corridor: { Rp: 0, Ra: 0.3, Dp: 0, name: 'Corridor' },
    storage: { Rp: 0, Ra: 0.6, Dp: 0, name: 'Storage' },
    retail: { Rp: 3.8, Ra: 0.6, Dp: 15, name: 'Retail Sales' },
    restaurant: { Rp: 3.8, Ra: 0.9, Dp: 70, name: 'Restaurant Dining' },
    kitchen_comm: { Rp: 3.8, Ra: 0.9, Dp: 20, name: 'Commercial Kitchen' },
    classroom: { Rp: 5.0, Ra: 0.6, Dp: 35, name: 'Classroom' },
    lecture: { Rp: 3.8, Ra: 0.3, Dp: 65, name: 'Lecture Hall' },
    gym: { Rp: 10, Ra: 0.6, Dp: 40, name: 'Gym / Exercise' },
    hotel_room: { Rp: 2.5, Ra: 0.3, Dp: 10, name: 'Hotel Guest Room' },
    hotel_lobby: { Rp: 3.8, Ra: 0.3, Dp: 10, name: 'Hotel Lobby' },
    hospital_patient: { Rp: 2.5, Ra: 0.3, Dp: 10, name: 'Hospital Patient' },
    hospital_or: { Rp: 7.5, Ra: 0.3, Dp: 20, name: 'Operating Room' },
    lab: { Rp: 5.0, Ra: 0.9, Dp: 25, name: 'Laboratory' },
    server_room: { Rp: 0, Ra: 0, Dp: 0, name: 'Server Room' },
    toilet: { Rp: 0, Ra: 0, Dp: 0, name: 'Toilet', exhaustPerM2: 15 },
    parking: { Rp: 0, Ra: 3.8, Dp: 0, name: 'Parking' },
    data_center: { Rp: 0, Ra: 0, Dp: 2, name: 'Data Center' },
    bank: { Rp: 2.5, Ra: 0.3, Dp: 15, name: 'Bank' },
    museum: { Rp: 3.8, Ra: 0.6, Dp: 40, name: 'Museum' },
    library: { Rp: 2.5, Ra: 0.3, Dp: 20, name: 'Library' },
    cafeteria: { Rp: 3.8, Ra: 0.9, Dp: 50, name: 'Cafeteria' },
    hospital_single: { Rp: 2.5, Ra: 0.3, Dp: 5, name: 'Hospital Single Room' },
    hospital_double: { Rp: 2.5, Ra: 0.3, Dp: 8, name: 'Hospital Double Room' },
    hospital_icu: { Rp: 2.5, Ra: 0.3, Dp: 10, name: 'ICU' },
    hotel_single: { Rp: 2.5, Ra: 0.3, Dp: 5, name: 'Hotel Single' },
    hotel_double: { Rp: 2.5, Ra: 0.3, Dp: 8, name: 'Hotel Double' },
    hotel_suite: { Rp: 2.5, Ra: 0.3, Dp: 5, name: 'Hotel Suite' },
    classroom_sm: { Rp: 5.0, Ra: 0.6, Dp: 35, name: 'Small Classroom' },
    classroom_lg: { Rp: 5.0, Ra: 0.6, Dp: 40, name: 'Large Classroom' },
    retail_sm: { Rp: 3.8, Ra: 0.6, Dp: 15, name: 'Small Retail' },
    retail_lg: { Rp: 3.8, Ra: 0.6, Dp: 15, name: 'Department Store' },
    restaurant_fine: { Rp: 3.8, Ra: 0.9, Dp: 70, name: 'Fine Dining' },
    restaurant_fast: { Rp: 3.8, Ra: 0.9, Dp: 100, name: 'Fast Food' },
    dining_hall: { Rp: 3.8, Ra: 0.9, Dp: 70, name: 'Dining Hall' },
    game_room: { Rp: 3.8, Ra: 0.6, Dp: 30, name: 'Game Room' },
    gymnasium: { Rp: 10, Ra: 0.6, Dp: 30, name: 'Gymnasium' },
    spa_wellness: { Rp: 3.8, Ra: 0.6, Dp: 15, name: 'Spa' }
};
// ═══ BUILDING MATERIALS DATABASE — U-Values (W/m²K) & SHGC ═══
// Sourced from HVAC Advance Cooling Load / ECBC / ASHRAE Fundamentals
var BUILDING_MATERIALS = {
    wall: {
        // AAC / Ciporex Block
        'aac_75': { name: 'AAC Block 75mm', u: 0.72, thk: 75, cat: 'AAC Block' },
        'aac_100': { name: 'AAC Block 100mm', u: 0.58, thk: 100, cat: 'AAC Block' },
        'aac_125': { name: 'AAC Block 125mm', u: 0.48, thk: 125, cat: 'AAC Block' },
        'aac_150': { name: 'AAC Block 150mm', u: 0.44, thk: 150, cat: 'AAC Block' },
        'aac_200': { name: 'AAC Block 200mm', u: 0.36, thk: 200, cat: 'AAC Block' },
        'aac_250': { name: 'AAC Block 250mm', u: 0.29, thk: 250, cat: 'AAC Block' },
        'aac_300': { name: 'AAC Block 300mm', u: 0.24, thk: 300, cat: 'AAC Block' },
        // AAC + Plaster
        'aac_100p': { name: 'AAC 100mm + Plaster', u: 0.65, thk: 124, cat: 'AAC + Plaster' },
        'aac_150p': { name: 'AAC 150mm + Plaster', u: 0.52, thk: 174, cat: 'AAC + Plaster' },
        'aac_200p': { name: 'AAC 200mm + Plaster', u: 0.42, thk: 224, cat: 'AAC + Plaster' },
        'aac_250p': { name: 'AAC 250mm + Plaster', u: 0.34, thk: 274, cat: 'AAC + Plaster' },
        // AAC + Insulation
        'aac_150_xps25': { name: 'AAC 150mm + 25mm XPS', u: 0.32, thk: 175, cat: 'AAC + Insulation' },
        'aac_150_xps50': { name: 'AAC 150mm + 50mm XPS', u: 0.26, thk: 200, cat: 'AAC + Insulation' },
        'aac_200_xps25': { name: 'AAC 200mm + 25mm XPS', u: 0.28, thk: 225, cat: 'AAC + Insulation' },
        'aac_200_xps50': { name: 'AAC 200mm + 50mm XPS', u: 0.22, thk: 250, cat: 'AAC + Insulation' },
        'aac_250_xps50': { name: 'AAC 250mm + 50mm XPS (ECBC Super)', u: 0.20, thk: 300, cat: 'AAC + Insulation' },
        // Brick
        'brick_115': { name: 'Brick 115mm', u: 2.26, thk: 115, cat: 'Brick' },
        'brick_230': { name: 'Brick 230mm', u: 1.78, thk: 230, cat: 'Brick' },
        'brick_345': { name: 'Brick 345mm', u: 1.10, thk: 345, cat: 'Brick' },
        'brick_230p': { name: 'Brick 230mm + Plaster', u: 1.45, thk: 254, cat: 'Brick' },
        // Fly Ash Brick
        'fab_200': { name: 'Fly Ash Brick 200mm', u: 1.95, thk: 200, cat: 'Fly Ash Brick' },
        'fab_230': { name: 'Fly Ash Brick 230mm', u: 1.65, thk: 230, cat: 'Fly Ash Brick' },
        'fab_230p': { name: 'Fly Ash Brick 230mm + Plaster', u: 1.35, thk: 254, cat: 'Fly Ash Brick' },
        // Concrete
        'rcc_150': { name: 'RCC 150mm', u: 3.48, thk: 150, cat: 'Concrete' },
        'rcc_200': { name: 'RCC 200mm', u: 2.56, thk: 200, cat: 'Concrete' },
        'rcc_250': { name: 'RCC 250mm', u: 1.92, thk: 250, cat: 'Concrete' },
        // Insulated Panels
        'puf_40': { name: 'PUF Panel 40mm', u: 0.45, thk: 40, cat: 'Insulated Panel' },
        'puf_50': { name: 'PUF Panel 50mm', u: 0.36, thk: 50, cat: 'Insulated Panel' },
        'puf_60': { name: 'PUF Panel 60mm', u: 0.30, thk: 60, cat: 'Insulated Panel' },
        'puf_80': { name: 'PUF Panel 80mm', u: 0.23, thk: 80, cat: 'Insulated Panel' },
        'puf_100': { name: 'PUF Panel 100mm', u: 0.18, thk: 100, cat: 'Insulated Panel' },
        // Composite
        'cavity_ins': { name: 'Cavity Wall Insulated', u: 0.50, thk: 300, cat: 'Composite' },
        'dbl_wall_ins': { name: 'Double Wall + Insulation', u: 0.35, thk: 350, cat: 'Composite' }
    },
    glass: {
        // Single Glazing
        'sg_clear_6': { name: 'Single Clear 6mm', u: 5.8, shgc: 0.82, cat: 'Single' },
        'sg_tinted_6': { name: 'Single Tinted 6mm', u: 5.7, shgc: 0.70, cat: 'Single' },
        'sg_reflective': { name: 'Single Reflective', u: 5.6, shgc: 0.60, cat: 'Single' },
        'sg_clear_8': { name: 'Single Clear 8mm', u: 5.4, shgc: 0.75, cat: 'Single' },
        'sg_clear_10': { name: 'Single Clear 10mm', u: 5.2, shgc: 0.70, cat: 'Single' },
        'sg_clear_12': { name: 'Single Clear 12mm', u: 5.0, shgc: 0.65, cat: 'Single' },
        // Double Glazing (DGU)
        'dgu_clear': { name: 'DGU Clear 6+12+6', u: 2.8, shgc: 0.70, cat: 'DGU' },
        'dgu_blue': { name: 'DGU Blue Tinted', u: 2.7, shgc: 0.35, cat: 'DGU' },
        'dgu_green': { name: 'DGU Green Tinted', u: 2.6, shgc: 0.40, cat: 'DGU' },
        'dgu_bronze': { name: 'DGU Bronze Tinted', u: 2.5, shgc: 0.30, cat: 'DGU' },
        'dgu_lowe': { name: 'DGU Low-E', u: 1.8, shgc: 0.25, cat: 'DGU' },
        'dgu_lowe_ar': { name: 'DGU Low-E Argon', u: 1.6, shgc: 0.22, cat: 'DGU' },
        // Triple
        'tg_clear': { name: 'Triple Clear', u: 1.4, shgc: 0.50, cat: 'Triple' },
        'tg_lowe': { name: 'Triple Low-E', u: 1.1, shgc: 0.35, cat: 'Triple' },
        'tg_lowe_ar': { name: 'Triple Low-E Argon', u: 0.8, shgc: 0.25, cat: 'Triple' },
        // Polycarbonate
        'pc_6': { name: 'Polycarbonate Clear 6mm', u: 5.5, shgc: 0.85, cat: 'Polycarbonate' },
        'pc_10': { name: 'Polycarbonate Multiwall 10mm', u: 3.5, shgc: 0.55, cat: 'Polycarbonate' },
        'pc_16': { name: 'Polycarbonate Multiwall 16mm', u: 2.8, shgc: 0.45, cat: 'Polycarbonate' },
        'pc_25': { name: 'Polycarbonate Multiwall 25mm', u: 2.3, shgc: 0.35, cat: 'Polycarbonate' }
    },
    roof: {
        'rcc_150_exp': { name: 'RCC 150mm Exposed', u: 3.48, cat: 'Concrete' },
        'rcc_200_exp': { name: 'RCC 200mm Exposed', u: 2.56, cat: 'Concrete' },
        'rcc_bbc': { name: 'RCC + Brick Bat Coba', u: 1.20, cat: 'Concrete' },
        'rcc_wt': { name: 'RCC + Weathering Tile', u: 0.80, cat: 'Concrete' },
        'rcc_xps25': { name: 'RCC + 25mm XPS', u: 0.60, cat: 'Insulated Concrete' },
        'rcc_xps50': { name: 'RCC + 50mm XPS', u: 0.45, cat: 'Insulated Concrete' },
        'rcc_xps75': { name: 'RCC + 75mm XPS', u: 0.35, cat: 'Insulated Concrete' },
        'rcc_xps100': { name: 'RCC + 100mm XPS', u: 0.28, cat: 'Insulated Concrete' },
        'metal_puf40': { name: 'Metal Deck + 40mm PUF', u: 0.45, cat: 'Metal Deck' },
        'metal_puf50': { name: 'Metal Deck + 50mm PUF', u: 0.36, cat: 'Metal Deck' },
        'metal_puf60': { name: 'Metal Deck + 60mm PUF', u: 0.30, cat: 'Metal Deck' },
        'metal_puf80': { name: 'Metal Deck + 80mm PUF', u: 0.23, cat: 'Metal Deck' },
        'green_roof': { name: 'Green Roof', u: 0.50, cat: 'Special' },
        'cool_roof': { name: 'Cool Roof Coating', u: 0.60, cat: 'Special' }
    },
    floor: {
        'adiabatic': { name: 'Conditioned Below (Adiabatic)', u: 0, cat: 'Adiabatic' },
        'sog_unins': { name: 'Slab-on-Grade Uninsulated', u: 0.87, cat: 'Ground Floor' },
        'sog_edge25': { name: 'Slab-on-Grade Edge Insul 25mm', u: 0.70, cat: 'Ground Floor' },
        'sog_edge50': { name: 'Slab-on-Grade Edge Insul 50mm', u: 0.55, cat: 'Ground Floor' },
        'sog_full25': { name: 'Slab-on-Grade Full Insul 25mm', u: 0.45, cat: 'Ground Floor' },
        'sog_full50': { name: 'Slab-on-Grade Full Insul 50mm', u: 0.35, cat: 'Ground Floor' },
        'rcc150_park': { name: 'RCC 150mm over Parking', u: 3.48, cat: 'Over Unconditioned' },
        'rcc200_park': { name: 'RCC 200mm over Parking', u: 2.56, cat: 'Over Unconditioned' },
        'rcc_tile': { name: 'RCC + Vitrified Tiles', u: 1.50, cat: 'Over Unconditioned' },
        'rcc_xps25': { name: 'RCC + 25mm XPS Insulation', u: 0.70, cat: 'Over Unconditioned' },
        'rcc_xps50': { name: 'RCC + 50mm XPS Insulation', u: 0.50, cat: 'Over Unconditioned' },
        'raised_uncond': { name: 'Raised Floor Unconditioned Plenum', u: 1.20, cat: 'Raised Floor' },
        'raised_ins': { name: 'Raised Floor with Insulation', u: 0.80, cat: 'Raised Floor' }
    },
    ceiling: {
        'adiabatic': { name: 'Conditioned Above (Adiabatic)', u: 0, cat: 'Adiabatic' },
        'rcc_100': { name: 'RCC Slab 100mm', u: 3.48, cat: 'RCC Slab' },
        'rcc_150': { name: 'RCC Slab 150mm', u: 2.56, cat: 'RCC Slab' },
        'rcc_200': { name: 'RCC Slab 200mm', u: 1.92, cat: 'RCC Slab' },
        'rcc_150_xps25': { name: 'RCC 150mm + 25mm XPS', u: 0.80, cat: 'Insulated' },
        'rcc_150_xps50': { name: 'RCC 150mm + 50mm XPS', u: 0.55, cat: 'Insulated' },
        'uncond_above': { name: 'Floor to Unconditioned', u: 1.50, cat: 'Unconditioned' },
        'parking_above': { name: 'Floor to Parking Above', u: 2.00, cat: 'Unconditioned' }
    },
    partition: {
        'adiabatic': { name: 'Conditioned Both Sides (Adiabatic)', u: 0, cat: 'Adiabatic' },
        'gyp_12': { name: 'Single Gypsum 12mm', u: 2.50, cat: 'Gypsum' },
        'gyp_24': { name: 'Double Gypsum 12+12mm', u: 1.80, cat: 'Gypsum' },
        'gyp_ins50': { name: 'Gypsum + 50mm Insulation', u: 1.20, cat: 'Gypsum' },
        'gyp_ins75': { name: 'Gypsum + 75mm Insulation', u: 0.80, cat: 'Gypsum' },
        'glass_6': { name: 'Glass Partition 6mm', u: 5.80, cat: 'Glass' },
        'glass_10': { name: 'Glass Partition 10mm', u: 5.40, cat: 'Glass' },
        'glass_dgu': { name: 'Double Glass Partition', u: 2.80, cat: 'Glass' },
        'brick_115': { name: 'Brick 115mm', u: 2.26, cat: 'Masonry' },
        'brick_230': { name: 'Brick 230mm', u: 1.78, cat: 'Masonry' },
        'aac_150': { name: 'AAC Block 150mm', u: 0.58, cat: 'Masonry' },
        'aac_200': { name: 'AAC Block 200mm', u: 0.44, cat: 'Masonry' },
        'wood': { name: 'Wooden Partition', u: 1.50, cat: 'Special' }
    },
    door: {
        'wood_35': { name: 'Solid Wood 35mm', u: 3.5, shgc: 0, infCFM: 15, cat: 'Wooden' },
        'wood_50': { name: 'Solid Wood 50mm', u: 2.8, shgc: 0, infCFM: 15, cat: 'Wooden' },
        'flush_ins': { name: 'Flush Door Insulated', u: 2.2, shgc: 0, infCFM: 15, cat: 'Wooden' },
        'glass_clear': { name: 'Glass Door Clear', u: 5.8, shgc: 0.82, infCFM: 25, cat: 'Glass' },
        'glass_tinted': { name: 'Glass Door Tinted', u: 5.7, shgc: 0.60, infCFM: 25, cat: 'Glass' },
        'glass_dgu': { name: 'DGU Glass Door', u: 2.8, shgc: 0.35, infCFM: 25, cat: 'Glass' },
        'glass_dgu_lowe': { name: 'DGU Low-E Glass Door', u: 1.8, shgc: 0.25, infCFM: 25, cat: 'Glass' },
        'steel_hollow': { name: 'Steel Hollow', u: 5.8, shgc: 0, infCFM: 20, cat: 'Metal' },
        'steel_ins40': { name: 'Steel Insulated 40mm', u: 3.5, shgc: 0, infCFM: 15, cat: 'Metal' },
        'steel_ins50': { name: 'Steel Insulated 50mm', u: 2.5, shgc: 0, infCFM: 15, cat: 'Metal' },
        'rolling': { name: 'Rolling Shutter', u: 5.8, shgc: 0, infCFM: 50, cat: 'Metal' },
        'revolving': { name: 'Revolving Door', u: 4.5, shgc: 0, infCFM: 10, cat: 'Special' },
        'auto_slide_glass': { name: 'Auto Sliding Glass', u: 5.8, shgc: 0.70, infCFM: 25, cat: 'Special' },
        'auto_slide_dgu': { name: 'Auto Sliding DGU', u: 2.8, shgc: 0.30, infCFM: 20, cat: 'Special' }
    }
};
// ═══ CALCULATION METHOD FACTORS ═══
// 4 Methodologies: RTS, Heat Balance, CLTD/SCL/CLF, Transfer Function
var CALC_METHOD_FACTORS = {
    rts: { wall: 1.0, glass: 1.0, roof: 1.0, internal: 1.0, solarMult: 1.0, name: 'ASHRAE RTS (Radiant Time Series)' },
    hb: { wall: 1.05, glass: 1.08, roof: 1.1, internal: 0.95, solarMult: 1.05, name: 'Heat Balance Method' },
    cltd: { wall: 0.92, glass: 0.88, roof: 0.95, internal: 1.0, solarMult: 0.85, name: 'CLTD/SCL/CLF (Traditional)' },
    tfm: { wall: 0.98, glass: 0.95, roof: 1.02, internal: 0.98, solarMult: 0.95, name: 'Transfer Function Method (TFM)' }
};
// ═══ ORIENTATION-BASED SOLAR & CLTD TABLES ═══
// Base solar heat gains by wall orientation (W/m²)
var BASE_SOLAR_GAINS = { N: 100, NE: 325, E: 550, SE: 500, S: 450, SW: 500, W: 550, NW: 325 };
// SCL (Solar Cooling Load) for glass by orientation (W/m²)
var SCL_GLASS = { N: 95, NE: 228, E: 360, SE: 320, S: 280, SW: 318, W: 355, NW: 225 };
// CLTD for walls by orientation (°C)
var CLTD_WALL = { N: 8, NE: 15, E: 22, SE: 20, S: 18, SW: 22, W: 25, NW: 16 };
// CLTD for roof (°C) — fixed peak value
var CLTD_ROOF = 28;
// CLF (Cooling Load Factors) for internal loads
var CLF_FACTORS = { people: 0.85, lighting: 0.75, equipment: 0.90 };
// Sol-air delta for Heat Balance method by orientation (°C addition)
var SOL_AIR_DELTA = { N: 2, NE: 3, E: 5, SE: 4, S: 5, SW: 5, W: 5, NW: 3 };
// Exhaust ACH standards by space type
var EXHAUST_ACH_STD = {
    toilet: { ach: 15, name: 'Toilet/Washroom' }, kitchen: { ach: 20, name: 'Kitchen' },
    pantry: { ach: 10, name: 'Pantry/Break Room' }, server: { ach: 12, name: 'Server/UPS Room' },
    parking: { ach: 6, name: 'Parking/Basement' }, storage: { ach: 4, name: 'Storage/Store Room' },
    lab: { ach: 12, name: 'Laboratory' }, gym: { ach: 8, name: 'Gym/Fitness' },
    laundry: { ach: 15, name: 'Laundry' }, smoking: { ach: 30, name: 'Smoking Area' },
    battery: { ach: 20, name: 'Battery Room' }
};
// ─── MEETING ROOM TEMPLATES (4-20 Pax) ───
var CABIN_TEMPLATES = {
    // ─── Meeting Rooms ───
    cabin_4: { pax: 4, name: 'Meeting Room (4 Pax)', areaM2: 12, lightWpM2: 12, equipWpM2: 10,
        freshAirCFM: 60, occupancy: 4, infiltACH: 0.15, schedule: '9h', roomType: 'conference_sm',
        customLoadW: 0, desc: 'Small meeting / Discussion room', cat: 'Meeting' },
    cabin_6: { pax: 6, name: 'Meeting Room (6 Pax)', areaM2: 18, lightWpM2: 12, equipWpM2: 12,
        freshAirCFM: 90, occupancy: 6, infiltACH: 0.15, schedule: '9h', roomType: 'conference_sm',
        customLoadW: 0, desc: 'Standard meeting room', cat: 'Meeting' },
    cabin_8: { pax: 8, name: 'Meeting Room (8 Pax)', areaM2: 24, lightWpM2: 12, equipWpM2: 12,
        freshAirCFM: 120, occupancy: 8, infiltACH: 0.15, schedule: '9h', roomType: 'conference_sm',
        customLoadW: 0, desc: 'Meeting room / Small conference', cat: 'Meeting' },
    cabin_10: { pax: 10, name: 'Meeting Room (10 Pax)', areaM2: 30, lightWpM2: 14, equipWpM2: 15,
        freshAirCFM: 150, occupancy: 10, infiltACH: 0.2, schedule: '10h', roomType: 'conference_sm',
        customLoadW: 0, desc: 'Standard conference room', cat: 'Meeting' },
    cabin_12: { pax: 12, name: 'Meeting Room (12 Pax)', areaM2: 36, lightWpM2: 14, equipWpM2: 15,
        freshAirCFM: 180, occupancy: 12, infiltACH: 0.2, schedule: '10h', roomType: 'conference_lg',
        customLoadW: 0, desc: 'Large meeting / Board pre-room', cat: 'Meeting' },
    cabin_14: { pax: 14, name: 'Meeting Room (14 Pax)', areaM2: 42, lightWpM2: 14, equipWpM2: 15,
        freshAirCFM: 210, occupancy: 14, infiltACH: 0.2, schedule: '10h', roomType: 'conference_lg',
        customLoadW: 0, desc: 'Large conference room', cat: 'Meeting' },
    cabin_16: { pax: 16, name: 'Meeting Room (16 Pax)', areaM2: 50, lightWpM2: 16, equipWpM2: 18,
        freshAirCFM: 240, occupancy: 16, infiltACH: 0.25, schedule: '10h', roomType: 'lecture',
        customLoadW: 0, desc: 'Training / Presentation room', cat: 'Meeting' },
    cabin_18: { pax: 18, name: 'Meeting Room (18 Pax)', areaM2: 60, lightWpM2: 16, equipWpM2: 18,
        freshAirCFM: 270, occupancy: 18, infiltACH: 0.25, schedule: '10h', roomType: 'conference_lg',
        customLoadW: 0, desc: 'Board room / Large conference', cat: 'Meeting' },
    cabin_20: { pax: 20, name: 'Meeting Room (20 Pax)', areaM2: 70, lightWpM2: 16, equipWpM2: 20,
        freshAirCFM: 300, occupancy: 20, infiltACH: 0.3, schedule: '10h', roomType: 'conference_lg',
        customLoadW: 0, desc: 'Seminar hall / Large training room', cat: 'Meeting' },
    // ─── Education ───
    classroom_20: { pax: 20, name: 'Classroom (20 Students)', areaM2: 40, lightWpM2: 12, equipWpM2: 10,
        freshAirCFM: 150, occupancy: 20, infiltACH: 0.15, schedule: '8h', roomType: 'classroom_sm',
        customLoadW: 0, desc: 'Standard school classroom', cat: 'Education' },
    classroom_30: { pax: 30, name: 'Classroom (30 Students)', areaM2: 60, lightWpM2: 12, equipWpM2: 10,
        freshAirCFM: 220, occupancy: 30, infiltACH: 0.15, schedule: '8h', roomType: 'classroom',
        customLoadW: 0, desc: 'Large classroom / Lab', cat: 'Education' },
    classroom_40: { pax: 40, name: 'Classroom (40 Students)', areaM2: 80, lightWpM2: 12, equipWpM2: 10,
        freshAirCFM: 300, occupancy: 40, infiltACH: 0.15, schedule: '8h', roomType: 'classroom_lg',
        customLoadW: 0, desc: 'Lecture classroom', cat: 'Education' },
    lecture_50: { pax: 50, name: 'Lecture Hall (50 Seats)', areaM2: 80, lightWpM2: 15, equipWpM2: 5,
        freshAirCFM: 300, occupancy: 50, infiltACH: 0.10, schedule: '8h', roomType: 'lecture',
        customLoadW: 0, desc: 'Small lecture hall', cat: 'Education' },
    lecture_100: { pax: 100, name: 'Lecture Hall (100 Seats)', areaM2: 150, lightWpM2: 15, equipWpM2: 5,
        freshAirCFM: 580, occupancy: 100, infiltACH: 0.10, schedule: '8h', roomType: 'lecture',
        customLoadW: 0, desc: 'Large lecture / Auditorium', cat: 'Education' },
    // ─── Hospital ───
    patient_single: { pax: 2, name: 'Patient Room \u2014 Single Bed', areaM2: 15, lightWpM2: 10, equipWpM2: 8,
        freshAirCFM: 30, occupancy: 2, infiltACH: 0.10, schedule: '24h', roomType: 'hospital_single',
        customLoadW: 0, desc: 'Single patient + 1 visitor', cat: 'Hospital' },
    patient_double: { pax: 4, name: 'Patient Room \u2014 Double Bed', areaM2: 25, lightWpM2: 10, equipWpM2: 10,
        freshAirCFM: 50, occupancy: 4, infiltACH: 0.10, schedule: '24h', roomType: 'hospital_double',
        customLoadW: 0, desc: '2 patients + visitors', cat: 'Hospital' },
    patient_icu: { pax: 2, name: 'ICU / Critical Care Bay', areaM2: 20, lightWpM2: 15, equipWpM2: 30,
        freshAirCFM: 60, occupancy: 2, infiltACH: 0.05, schedule: '24h', roomType: 'hospital_icu',
        customLoadW: 200, desc: 'ICU with monitors', cat: 'Hospital' },
    patient_ward_6: { pax: 8, name: 'General Ward (6 Bed)', areaM2: 50, lightWpM2: 10, equipWpM2: 8,
        freshAirCFM: 90, occupancy: 8, infiltACH: 0.10, schedule: '24h', roomType: 'hospital_patient',
        customLoadW: 0, desc: '6-bed general ward', cat: 'Hospital' },
    // ─── Hotel ───
    hotel_single: { pax: 1, name: 'Hotel Room \u2014 Single', areaM2: 18, lightWpM2: 8, equipWpM2: 8,
        freshAirCFM: 25, occupancy: 1, infiltACH: 0.15, schedule: '24h', roomType: 'hotel_single',
        customLoadW: 0, desc: 'Standard single room', cat: 'Hotel' },
    hotel_double: { pax: 2, name: 'Hotel Room \u2014 Double/Twin', areaM2: 25, lightWpM2: 8, equipWpM2: 10,
        freshAirCFM: 35, occupancy: 2, infiltACH: 0.15, schedule: '24h', roomType: 'hotel_double',
        customLoadW: 0, desc: 'Standard double / twin room', cat: 'Hotel' },
    hotel_deluxe: { pax: 2, name: 'Hotel Room \u2014 Deluxe', areaM2: 35, lightWpM2: 10, equipWpM2: 12,
        freshAirCFM: 45, occupancy: 2, infiltACH: 0.15, schedule: '24h', roomType: 'hotel_double',
        customLoadW: 0, desc: 'Deluxe room with sitting area', cat: 'Hotel' },
    hotel_suite: { pax: 3, name: 'Hotel Suite', areaM2: 55, lightWpM2: 10, equipWpM2: 12,
        freshAirCFM: 65, occupancy: 3, infiltACH: 0.15, schedule: '24h', roomType: 'hotel_suite',
        customLoadW: 0, desc: 'Suite with living + bedroom', cat: 'Hotel' },
    hotel_pres_suite: { pax: 4, name: 'Hotel Presidential Suite', areaM2: 90, lightWpM2: 12, equipWpM2: 15,
        freshAirCFM: 100, occupancy: 4, infiltACH: 0.15, schedule: '24h', roomType: 'hotel_suite',
        customLoadW: 0, desc: 'Luxury suite', cat: 'Hotel' },
    // ─── Retail / Commercial ───
    retail_small: { pax: 5, name: 'Small Retail Shop', areaM2: 30, lightWpM2: 18, equipWpM2: 5,
        freshAirCFM: 55, occupancy: 5, infiltACH: 0.25, schedule: '12h', roomType: 'retail_sm',
        customLoadW: 0, desc: 'Boutique / small shop', cat: 'Retail' },
    retail_medium: { pax: 15, name: 'Medium Retail Store', areaM2: 100, lightWpM2: 20, equipWpM2: 5,
        freshAirCFM: 170, occupancy: 15, infiltACH: 0.20, schedule: '12h', roomType: 'retail',
        customLoadW: 0, desc: 'Standard retail floor', cat: 'Retail' },
    retail_large: { pax: 40, name: 'Department Store Floor', areaM2: 300, lightWpM2: 20, equipWpM2: 5,
        freshAirCFM: 480, occupancy: 40, infiltACH: 0.20, schedule: '12h', roomType: 'retail_lg',
        customLoadW: 0, desc: 'Large department store', cat: 'Retail' },
    retail_supermarket: { pax: 50, name: 'Supermarket', areaM2: 400, lightWpM2: 20, equipWpM2: 10,
        freshAirCFM: 650, occupancy: 50, infiltACH: 0.25, schedule: '14h', roomType: 'retail_lg',
        customLoadW: 500, desc: 'Supermarket with refrigeration', cat: 'Retail' },
    // ─── Restaurant / Dining ───
    restaurant_fine_30: { pax: 30, name: 'Fine Dining (30 Covers)', areaM2: 80, lightWpM2: 15, equipWpM2: 12,
        freshAirCFM: 220, occupancy: 30, infiltACH: 0.15, schedule: '10h', roomType: 'restaurant_fine',
        customLoadW: 0, desc: 'Fine dining restaurant', cat: 'Restaurant' },
    restaurant_casual_50: { pax: 50, name: 'Casual Dining (50 Covers)', areaM2: 120, lightWpM2: 15, equipWpM2: 10,
        freshAirCFM: 350, occupancy: 50, infiltACH: 0.15, schedule: '12h', roomType: 'restaurant',
        customLoadW: 0, desc: 'Casual / family restaurant', cat: 'Restaurant' },
    restaurant_fast_40: { pax: 40, name: 'Fast Food / QSR (40 Seats)', areaM2: 80, lightWpM2: 18, equipWpM2: 15,
        freshAirCFM: 300, occupancy: 40, infiltACH: 0.25, schedule: '14h', roomType: 'restaurant_fast',
        customLoadW: 0, desc: 'Quick service restaurant', cat: 'Restaurant' },
    dining_hall_100: { pax: 100, name: 'Dining Hall (100 Covers)', areaM2: 200, lightWpM2: 15, equipWpM2: 10,
        freshAirCFM: 700, occupancy: 100, infiltACH: 0.20, schedule: '10h', roomType: 'dining_hall',
        customLoadW: 0, desc: 'Banquet / dining hall', cat: 'Restaurant' },
    cafeteria_60: { pax: 60, name: 'Cafeteria (60 Seats)', areaM2: 120, lightWpM2: 12, equipWpM2: 20,
        freshAirCFM: 440, occupancy: 60, infiltACH: 0.20, schedule: '10h', roomType: 'cafeteria',
        customLoadW: 0, desc: 'Office / school cafeteria', cat: 'Restaurant' },
    // ─── Recreation / Sports ───
    game_room_sm: { pax: 10, name: 'Game Room (Small)', areaM2: 30, lightWpM2: 15, equipWpM2: 20,
        freshAirCFM: 60, occupancy: 10, infiltACH: 0.20, schedule: '12h', roomType: 'game_room',
        customLoadW: 0, desc: 'Arcade / gaming lounge', cat: 'Recreation' },
    game_room_lg: { pax: 30, name: 'Game Room (Large)', areaM2: 80, lightWpM2: 15, equipWpM2: 25,
        freshAirCFM: 170, occupancy: 30, infiltACH: 0.20, schedule: '12h', roomType: 'game_room',
        customLoadW: 0, desc: 'Large gaming / entertainment center', cat: 'Recreation' },
    gymnasium_sm: { pax: 20, name: 'Gymnasium (Small)', areaM2: 100, lightWpM2: 12, equipWpM2: 5,
        freshAirCFM: 240, occupancy: 20, infiltACH: 0.25, schedule: '14h', roomType: 'gymnasium',
        customLoadW: 0, desc: 'Small gym / fitness center', cat: 'Recreation' },
    gymnasium_lg: { pax: 50, name: 'Gymnasium (Large)', areaM2: 300, lightWpM2: 12, equipWpM2: 8,
        freshAirCFM: 600, occupancy: 50, infiltACH: 0.25, schedule: '14h', roomType: 'gymnasium',
        customLoadW: 0, desc: 'Sports hall / large gym', cat: 'Recreation' },
    spa: { pax: 10, name: 'Spa / Wellness Center', areaM2: 60, lightWpM2: 10, equipWpM2: 8,
        freshAirCFM: 60, occupancy: 10, infiltACH: 0.20, schedule: '12h', roomType: 'spa_wellness',
        customLoadW: 0, desc: 'Spa with treatment rooms', cat: 'Recreation' }
};
// ─── UPS HEAT DISSIPATION DATABASE ───
// Heat(kW) = KVA × PF × (1 - efficiency)
var UPS_HEAT_DB = {
    ups_10: { kva: 10, pf: 0.9, eff: 0.92, heatKW: 0.72, name: '10 KVA UPS' },
    ups_20: { kva: 20, pf: 0.9, eff: 0.93, heatKW: 1.26, name: '20 KVA UPS' },
    ups_30: { kva: 30, pf: 0.9, eff: 0.93, heatKW: 1.89, name: '30 KVA UPS' },
    ups_40: { kva: 40, pf: 0.9, eff: 0.94, heatKW: 2.16, name: '40 KVA UPS' },
    ups_60: { kva: 60, pf: 0.9, eff: 0.94, heatKW: 3.24, name: '60 KVA UPS' },
    ups_80: { kva: 80, pf: 0.9, eff: 0.95, heatKW: 3.60, name: '80 KVA UPS' },
    ups_100: { kva: 100, pf: 0.9, eff: 0.95, heatKW: 4.50, name: '100 KVA UPS' },
    ups_120: { kva: 120, pf: 0.9, eff: 0.95, heatKW: 5.40, name: '120 KVA UPS' },
    ups_150: { kva: 150, pf: 0.9, eff: 0.96, heatKW: 5.40, name: '150 KVA UPS' },
    ups_200: { kva: 200, pf: 0.9, eff: 0.96, heatKW: 7.20, name: '200 KVA UPS' },
    ups_250: { kva: 250, pf: 0.9, eff: 0.96, heatKW: 9.00, name: '250 KVA UPS' },
    ups_300: { kva: 300, pf: 0.9, eff: 0.96, heatKW: 10.80, name: '300 KVA UPS' },
    ups_400: { kva: 400, pf: 0.9, eff: 0.97, heatKW: 10.80, name: '400 KVA UPS' },
    ups_500: { kva: 500, pf: 0.9, eff: 0.97, heatKW: 13.50, name: '500 KVA UPS' }
};
// ─── BATTERY HEAT DATABASE ───
// Per-battery float/boost heat + ventilation requirements
var BATTERY_HEAT_DB = {
    vrla_26: { type: 'VRLA', ah: 26, floatW: 3, boostW: 8, ventACH: 6, name: 'VRLA 26Ah (12V)' },
    vrla_42: { type: 'VRLA', ah: 42, floatW: 5, boostW: 12, ventACH: 6, name: 'VRLA 42Ah (12V)' },
    vrla_65: { type: 'VRLA', ah: 65, floatW: 7, boostW: 18, ventACH: 8, name: 'VRLA 65Ah (12V)' },
    vrla_100: { type: 'VRLA', ah: 100, floatW: 10, boostW: 25, ventACH: 8, name: 'VRLA 100Ah (12V)' },
    vrla_150: { type: 'VRLA', ah: 150, floatW: 15, boostW: 35, ventACH: 10, name: 'VRLA 150Ah (12V)' },
    vrla_200: { type: 'VRLA', ah: 200, floatW: 20, boostW: 45, ventACH: 10, name: 'VRLA 200Ah (12V)' },
    liion_50: { type: 'Li-Ion', ah: 50, floatW: 2, boostW: 6, ventACH: 4, name: 'Li-Ion 50Ah Module' },
    nicd_100: { type: 'Ni-Cd', ah: 100, floatW: 12, boostW: 30, ventACH: 12, name: 'Ni-Cd 100Ah Cell' }
};
// ─── SERVER RACK HEAT DATABASE ───
// kW per rack by density tier
var SERVER_RACK_HEAT_DB = {
    low_05: { kwPerRack: 0.5, name: 'Low Density (0.5 kW/rack)', desc: 'Patch panels, passive' },
    low_1: { kwPerRack: 1.0, name: 'Low Density (1 kW/rack)', desc: 'Network switches' },
    low_2: { kwPerRack: 2.0, name: 'Low (2 kW/rack)', desc: 'Light servers, NAS' },
    med_3: { kwPerRack: 3.0, name: 'Medium (3 kW/rack)', desc: 'Standard 1U servers' },
    med_5: { kwPerRack: 5.0, name: 'Medium (5 kW/rack)', desc: 'Standard server rack' },
    med_7: { kwPerRack: 7.0, name: 'Medium-High (7 kW/rack)', desc: 'Dense 1U/2U servers' },
    high_10: { kwPerRack: 10.0, name: 'High (10 kW/rack)', desc: 'Blade servers' },
    high_15: { kwPerRack: 15.0, name: 'High (15 kW/rack)', desc: 'High-performance compute' },
    high_20: { kwPerRack: 20.0, name: 'Very High (20 kW/rack)', desc: 'GPU/AI workloads' },
    high_25: { kwPerRack: 25.0, name: 'Ultra High (25 kW/rack)', desc: 'Liquid-cooled GPU racks' },
    hub_05: { kwPerRack: 0.5, name: 'HUB Rack (0.5 kW)', desc: 'Hub/Patch panel rack' },
    hub_1: { kwPerRack: 1.0, name: 'HUB Rack (1 kW)', desc: 'Active hub/switch rack' }
};
// ─── DATACOM ROOM TEMPLATES ───
var DATACOM_TEMPLATES = {
    // Server rooms by rack count
    server_2: { type: 'server', name: 'Server Room (2 Racks)', racks: 2, rackTier: 'med_5',
        lightWpM2: 8, infiltACH: 0, exhaustACH: 0, roomType: 'server_room', areaM2: 15,
        customLoadW: 0, desc: 'Small server closet' },
    server_4: { type: 'server', name: 'Server Room (4 Racks)', racks: 4, rackTier: 'med_5',
        lightWpM2: 8, infiltACH: 0, exhaustACH: 0, roomType: 'server_room', areaM2: 25,
        customLoadW: 0, desc: 'Small server room' },
    server_8: { type: 'server', name: 'Server Room (8 Racks)', racks: 8, rackTier: 'med_5',
        lightWpM2: 8, infiltACH: 0, exhaustACH: 0, roomType: 'server_room', areaM2: 45,
        customLoadW: 0, desc: 'Medium server room' },
    server_16: { type: 'server', name: 'Server Room (16 Racks)', racks: 16, rackTier: 'med_5',
        lightWpM2: 6, infiltACH: 0, exhaustACH: 0, roomType: 'server_room', areaM2: 80,
        customLoadW: 0, desc: 'Large server room' },
    server_32: { type: 'server', name: 'Server Room (32 Racks)', racks: 32, rackTier: 'med_5',
        lightWpM2: 6, infiltACH: 0, exhaustACH: 0, roomType: 'server_room', areaM2: 150,
        customLoadW: 0, desc: 'Data center floor' },
    hub_2: { type: 'server', name: 'HUB Room (2 Racks)', racks: 2, rackTier: 'hub_1',
        lightWpM2: 8, infiltACH: 0.1, exhaustACH: 0, roomType: 'server_room', areaM2: 10,
        customLoadW: 0, desc: 'Small hub/patch room' },
    hub_4: { type: 'server', name: 'HUB Room (4 Racks)', racks: 4, rackTier: 'hub_1',
        lightWpM2: 8, infiltACH: 0.1, exhaustACH: 0, roomType: 'server_room', areaM2: 18,
        customLoadW: 0, desc: 'Hub/Network room' },
    // UPS rooms by KVA capacity (single and combination)
    ups_10: { type: 'ups', name: 'UPS Room (10 KVA)', upsKey: 'ups_10', upsQty: 1,
        lightWpM2: 8, infiltACH: 0.1, exhaustACH: 2, roomType: 'server_room', areaM2: 8,
        customLoadW: 0, desc: 'Small UPS closet' },
    ups_20: { type: 'ups', name: 'UPS Room (20 KVA)', upsKey: 'ups_20', upsQty: 1,
        lightWpM2: 8, infiltACH: 0.1, exhaustACH: 2, roomType: 'server_room', areaM2: 10,
        customLoadW: 0, desc: 'Small UPS room' },
    ups_40: { type: 'ups', name: 'UPS Room (40 KVA)', upsKey: 'ups_40', upsQty: 1,
        lightWpM2: 8, infiltACH: 0.1, exhaustACH: 3, roomType: 'server_room', areaM2: 12,
        customLoadW: 0, desc: 'Standard UPS room' },
    ups_60: { type: 'ups', name: 'UPS Room (60 KVA)', upsKey: 'ups_60', upsQty: 1,
        lightWpM2: 8, infiltACH: 0.1, exhaustACH: 3, roomType: 'server_room', areaM2: 15,
        customLoadW: 0, desc: 'Medium UPS room' },
    ups_100: { type: 'ups', name: 'UPS Room (100 KVA)', upsKey: 'ups_100', upsQty: 1,
        lightWpM2: 8, infiltACH: 0.1, exhaustACH: 4, roomType: 'server_room', areaM2: 18,
        customLoadW: 0, desc: 'Large UPS room' },
    ups_2x60: { type: 'ups', name: 'UPS Room (2\u00D760 KVA)', upsKey: 'ups_60', upsQty: 2,
        lightWpM2: 8, infiltACH: 0.1, exhaustACH: 4, roomType: 'server_room', areaM2: 22,
        customLoadW: 0, desc: 'Redundant UPS room (N+1)' },
    ups_150: { type: 'ups', name: 'UPS Room (150 KVA)', upsKey: 'ups_150', upsQty: 1,
        lightWpM2: 8, infiltACH: 0.1, exhaustACH: 5, roomType: 'server_room', areaM2: 22,
        customLoadW: 0, desc: 'Large UPS room' },
    ups_2x100: { type: 'ups', name: 'UPS Room (2\u00D7100 KVA)', upsKey: 'ups_100', upsQty: 2,
        lightWpM2: 6, infiltACH: 0.1, exhaustACH: 6, roomType: 'server_room', areaM2: 30,
        customLoadW: 0, desc: 'Redundant UPS room (N+1)' },
    ups_3x100: { type: 'ups', name: 'UPS Room (3\u00D7100 KVA)', upsKey: 'ups_100', upsQty: 3,
        lightWpM2: 6, infiltACH: 0.1, exhaustACH: 8, roomType: 'server_room', areaM2: 40,
        customLoadW: 0, desc: 'Triple UPS room (2N+1)' },
    ups_2x150: { type: 'ups', name: 'UPS Room (2\u00D7150 KVA)', upsKey: 'ups_150', upsQty: 2,
        lightWpM2: 6, infiltACH: 0.1, exhaustACH: 8, roomType: 'server_room', areaM2: 35,
        customLoadW: 0, desc: 'Redundant 150 KVA (N+1)' },
    ups_300: { type: 'ups', name: 'UPS Room (300 KVA)', upsKey: 'ups_300', upsQty: 1,
        lightWpM2: 6, infiltACH: 0.1, exhaustACH: 8, roomType: 'server_room', areaM2: 35,
        customLoadW: 0, desc: 'Large capacity UPS room' },
    // Battery rooms by UPS KVA backing
    batt_10: { type: 'battery', name: 'Battery Room (10 KVA backup)', battType: 'vrla_26', battQty: 40,
        lightWpM2: 6, infiltACH: 0.1, exhaustACH: 6, roomType: 'storage', areaM2: 8,
        customLoadW: 0, desc: 'Small battery bank (10 KVA / 15 min)' },
    batt_20: { type: 'battery', name: 'Battery Room (20 KVA backup)', battType: 'vrla_42', battQty: 40,
        lightWpM2: 6, infiltACH: 0.1, exhaustACH: 8, roomType: 'storage', areaM2: 12,
        customLoadW: 0, desc: 'Battery bank (20 KVA / 15 min)' },
    batt_40: { type: 'battery', name: 'Battery Room (40 KVA backup)', battType: 'vrla_65', battQty: 40,
        lightWpM2: 6, infiltACH: 0.1, exhaustACH: 8, roomType: 'storage', areaM2: 18,
        customLoadW: 0, desc: 'Battery bank (40 KVA / 15 min)' },
    batt_60: { type: 'battery', name: 'Battery Room (60 KVA backup)', battType: 'vrla_100', battQty: 40,
        lightWpM2: 6, infiltACH: 0.1, exhaustACH: 10, roomType: 'storage', areaM2: 22,
        customLoadW: 0, desc: 'Battery bank (60 KVA / 15 min)' },
    batt_100: { type: 'battery', name: 'Battery Room (100 KVA backup)', battType: 'vrla_100', battQty: 60,
        lightWpM2: 6, infiltACH: 0.1, exhaustACH: 10, roomType: 'storage', areaM2: 30,
        customLoadW: 0, desc: 'Large battery bank (100 KVA / 15 min)' },
    batt_150: { type: 'battery', name: 'Battery Room (150 KVA backup)', battType: 'vrla_150', battQty: 60,
        lightWpM2: 6, infiltACH: 0.1, exhaustACH: 12, roomType: 'storage', areaM2: 40,
        customLoadW: 0, desc: 'Large battery bank (150 KVA / 15 min)' }
};
// ─── Datacom Heat Load Calculator ───
function calcDatacomHeatLoad(tmplKey, overrides) {
    var t = DATACOM_TEMPLATES[tmplKey];
    if (!t)
        return null;
    var o = overrides || {};
    var result = { totalHeatW: 0, equipHeatW: 0, lightHeatW: 0, ventHeatW: 0, desc: '', breakdown: [] };
    var area = o.areaM2 || t.areaM2;
    // Lighting heat
    result.lightHeatW = area * (o.lightWpM2 || t.lightWpM2);
    result.breakdown.push({ item: 'Lighting', watts: result.lightHeatW });
    if (t.type === 'server') {
        var tier = SERVER_RACK_HEAT_DB[o.rackTier || t.rackTier];
        var racks = o.racks || t.racks;
        if (tier) {
            result.equipHeatW = racks * tier.kwPerRack * 1000;
            result.breakdown.push({ item: racks + ' Racks × ' + tier.kwPerRack + ' kW (' + tier.name + ')', watts: result.equipHeatW });
        }
        result.desc = t.name + ' — ' + racks + ' racks @ ' + (tier ? tier.kwPerRack : '?') + ' kW each';
    }
    else if (t.type === 'ups') {
        var upsSpec = UPS_HEAT_DB[o.upsKey || t.upsKey];
        var qty = o.upsQty || t.upsQty;
        if (upsSpec) {
            var heatPerUnit = upsSpec.heatKW * 1000;
            result.equipHeatW = qty * heatPerUnit;
            result.breakdown.push({ item: qty + '× ' + upsSpec.name + ' (η=' + Math.round(upsSpec.eff * 100) + '%)', watts: result.equipHeatW });
        }
        result.desc = t.name;
    }
    else if (t.type === 'battery') {
        var bSpec = BATTERY_HEAT_DB[o.battType || t.battType];
        var bQty = o.battQty || t.battQty;
        if (bSpec) {
            // Use boost watts for sizing (worst case)
            result.equipHeatW = bQty * bSpec.boostW;
            result.breakdown.push({ item: bQty + '× ' + bSpec.name + ' (boost ' + bSpec.boostW + 'W each)', watts: result.equipHeatW });
        }
        result.desc = t.name;
    }
    // Ventilation / exhaust heat contribution
    if (t.exhaustACH > 0) {
        var vol = area * 3.0; // assume 3m ceiling
        var deltaT = (typeof PROJECT_HVAC_DESIGN !== 'undefined') ? (PROJECT_HVAC_DESIGN.outdoorDB - PROJECT_HVAC_DESIGN.indoorDB) : 19;
        result.ventHeatW = 1.2 * (vol * t.exhaustACH / 3.6) * deltaT;
        result.breakdown.push({ item: 'Exhaust ventilation load (' + t.exhaustACH + ' ACH)', watts: Math.round(result.ventHeatW) });
    }
    // Custom additional load
    var custW = o.customLoadW || t.customLoadW || 0;
    if (custW > 0) {
        result.customLoadW = custW;
        result.breakdown.push({ item: 'Custom additional load', watts: custW });
    }
    result.totalHeatW = result.equipHeatW + result.lightHeatW + result.ventHeatW + custW;
    result.totalTR = result.totalHeatW / 3517;
    // Supply CFM
    var supDT = (typeof PROJECT_HVAC_DESIGN !== 'undefined') ? PROJECT_HVAC_DESIGN.supplyDeltaT : 11;
    result.totalCFM = Math.ceil((result.totalHeatW * 0.85) / (1.08 * supDT * 1.8));
    result.breakdown.push({ item: 'TOTAL', watts: Math.round(result.totalHeatW) });
    return result;
}
// ─── Apply Meeting Room Template to Area ───
function applyCabinTemplate(area, tmplKey, customLoadW) {
    var t = CABIN_TEMPLATES[tmplKey];
    if (!t || !area)
        return;
    if (!area.hvac)
        area.hvac = _hvacDefaultObj();
    var h = area.hvac;
    h.roomType = t.roomType;
    h.application = t.name;
    h.occupancy = t.pax;
    h.lightingMode = 'wpm2';
    h.lightingWpM2 = t.lightWpM2;
    h.lightingWatts = 0;
    h.powerMode = 'wpm2';
    h.powerWpM2 = t.equipWpM2;
    h.powerWatts = 0;
    h.freshAirCFM = t.freshAirCFM;
    h.freshAirMethod = 'manual';
    h.infiltrationACH = t.infiltACH;
    h.customLoadW = (typeof customLoadW === 'number' && customLoadW > 0) ? customLoadW : (t.customLoadW || 0);
    h.templateKey = tmplKey;
    h.templateType = 'cabin';
    // Recalculate if function available
    if (typeof calcRoomCoolingLoad === 'function')
        calcRoomCoolingLoad(area);
}
// ─── Apply Datacom Template to Area ───
function applyDatacomTemplate(area, tmplKey, overrides) {
    var t = DATACOM_TEMPLATES[tmplKey];
    if (!t || !area)
        return;
    if (!area.hvac)
        area.hvac = _hvacDefaultObj();
    var h = area.hvac;
    var o = overrides || {};
    h.roomType = t.roomType;
    h.application = t.name;
    h.lightingMode = 'wpm2';
    h.lightingWpM2 = t.lightWpM2;
    h.lightingWatts = 0;
    h.infiltrationACH = t.infiltACH || 0;
    h.customLoadW = o.customLoadW || t.customLoadW || 0;
    h.templateKey = tmplKey;
    h.templateType = 'datacom';
    // Calculate equipment heat from template (pass customLoadW in overrides)
    if (!o.customLoadW && h.customLoadW)
        o.customLoadW = h.customLoadW;
    var hl = calcDatacomHeatLoad(tmplKey, o);
    if (hl) {
        h.powerMode = 'watts';
        h.powerWatts = Math.round(hl.equipHeatW);
        h.powerWpM2 = 0;
        h.dcBreakdown = hl.breakdown;
        h.dcTotalHeatW = hl.totalHeatW;
    }
    h.exhaustACH = t.exhaustACH || 0;
    h.freshAirMethod = 'manual';
    h.freshAirCFM = 0;
    // Recalculate
    if (typeof calcRoomCoolingLoad === 'function')
        calcRoomCoolingLoad(area);
}
// ─── ASHRAE 62.1 Fresh Air Calculation ───
// Returns fresh air in CFM
function calcASHRAE62FreshAir(roomType, occupancy, areaM2, greenStd) {
    var std = ASHRAE_62_1[roomType];
    if (!std)
        return 0;
    var Rp = std.Rp, Ra = std.Ra;
    // Green building multiplier
    var gf = 1.0;
    if (greenStd === 'leed')
        gf = 1.30;
    else if (greenStd === 'griha')
        gf = 1.20;
    // Vbz = Rp × Pz + Ra × Az (ASHRAE 62.1 Eq 6.2.2.1)
    var Vbz_Ls = (Rp * occupancy + Ra * areaM2) * gf;
    // Convert L/s to CFM (1 L/s = 2.11888 CFM)
    return Math.ceil(Vbz_Ls * 2.11888);
}
// ─── Sum lighting fixtures inside an area polygon ───
function _sumFixtureLightingInArea(area) {
    if (typeof EL_SOCKETS === 'undefined' || !EL_SOCKETS.length)
        return 0;
    if (!area || !area.pts || area.pts.length < 3)
        return 0;
    var total = 0;
    EL_SOCKETS.forEach(function (sk) {
        if (!sk.x || !sk.y)
            return;
        if (!ptInPoly(sk.x, sk.y, area.pts))
            return;
        var db = (typeof LIGHT_DB !== 'undefined') ? LIGHT_DB[sk.skType] : null;
        if (db && db.watts)
            total += db.watts;
    });
    return total;
}
// ─── Detect ARCH_WALLS bordering an area ───
function detectWallsForArea(area) {
    if (!area || !area.pts || area.pts.length < 3)
        return { walls: [], glazing: [] };
    if (typeof ARCH_WALLS === 'undefined' || !ARCH_WALLS.length)
        return { walls: [], glazing: [] };
    var walls = [], glazing = [];
    var floorHt = (typeof ARCH_FLOOR_HT !== 'undefined' && ARCH_FLOOR_HT.clearHeight) ? ARCH_FLOOR_HT.clearHeight : 3000;
    ARCH_WALLS.forEach(function (w) {
        if (!w.p1 || !w.p2)
            return;
        var mx = (w.p1.x + w.p2.x) / 2, my = (w.p1.y + w.p2.y) / 2;
        // Check if wall midpoint is near any edge of area polygon
        var near = false;
        for (var i = 0; i < area.pts.length; i++) {
            var j = (i + 1) % area.pts.length;
            var d = dTL(mx, my, area.pts[i].x, area.pts[i].y, area.pts[j].x, area.pts[j].y);
            if (d < (w.props && w.props.thk ? w.props.thk / (typeof ppm !== 'undefined' ? ppm : 50) * 1.5 : 25)) {
                near = true;
                break;
            }
        }
        if (!near)
            return;
        var lenM = w.lenM || 0;
        var areaM2 = lenM * (floorHt / 1000);
        var entry = { wallId: w.id, tag: w.tag || '', cat: (w.props && w.props.cat) || 'Internal',
            uVal: (w.props && w.props.uVal) || 2.5, area_m2: areaM2, thk: (w.props && w.props.thk) || 200,
            mat: (w.props && w.props.name) || 'Unknown' };
        if (w.type === 'glazing') {
            entry.shgc = (w.props && w.props.shgc) || 0.5;
            entry.vlt = (w.props && w.props.vlt) || 0.6;
            glazing.push(entry);
        }
        else {
            walls.push(entry);
        }
    });
    return { walls: walls, glazing: glazing };
}
// ─── CLTD COOLING LOAD CALCULATION ENGINE ───
function calcRoomCoolingLoad(area) {
    if (!area || !area.hvac)
        return null;
    var h = area.hvac, P = PROJECT_HVAC_DESIGN;
    var m2 = area.m2 || 0;
    if (!m2 && area.pts)
        m2 = calcPolyArea(area.pts) / (ppm * ppm);
    var Ti = h.indoorTempC || P.indoorDB;
    var To = h.outdoorTempC || P.outdoorDB;
    var dT = To - Ti;
    // Method factors
    var method = P.calcMethod || 'rts';
    var mf = CALC_METHOD_FACTORS[method] || CALC_METHOD_FACTORS.rts;
    var calc = { envelopeW: 0, solarW: 0, lightingW: 0, powerW: 0, doorW: 0, partitionW: 0, customLoadW: 0,
        peopleW_sensible: 0, peopleW_latent: 0, infiltrationW: 0, freshAirW: 0,
        totalSensibleW: 0, totalLatentW: 0, totalW: 0, totalTR: 0, totalCFM: 0, freshAirCFM: 0, method: mf.name };
    // 1. ENVELOPE — External Walls: orientation-aware
    if (h.walls && h.walls.length) {
        h.walls.forEach(function (w) {
            var uVal = w.uVal || 0.44;
            var A = w.area_m2 || 0;
            var orient = w.orientation || 'N';
            if (w.cat === 'External') {
                if (method === 'cltd') {
                    calc.envelopeW += uVal * A * (CLTD_WALL[orient] || 12) * mf.wall;
                }
                else if (method === 'hb') {
                    calc.envelopeW += uVal * A * (dT + (SOL_AIR_DELTA[orient] || 2)) * mf.wall;
                }
                else if (method === 'tfm') {
                    calc.envelopeW += uVal * A * dT * 0.95 * mf.wall;
                }
                else {
                    calc.envelopeW += uVal * A * dT * mf.wall;
                }
            }
            else if (w.cat === 'Internal') {
                calc.envelopeW += uVal * A * 3 * mf.wall;
            }
            else {
                calc.partitionW += uVal * A * dT * 0.5 * mf.wall;
            }
        });
    }
    // Glazing: conduction + solar (orientation-aware)
    if (h.glazing && h.glazing.length) {
        h.glazing.forEach(function (g) {
            var uVal = g.uVal || 2.8;
            var shgc = g.shgc || 0.27;
            var A = g.area_m2 || 0;
            var orient = g.orientation || 'N';
            calc.envelopeW += uVal * A * dT * mf.glass;
            if (method === 'cltd') {
                calc.solarW += A * (SCL_GLASS[orient] || 280) * shgc * mf.solarMult;
            }
            else {
                calc.solarW += A * (BASE_SOLAR_GAINS[orient] || 200) * shgc * mf.solarMult;
            }
        });
    }
    // Roof
    if (h.roofLoad === 'applicable') {
        var roofU = 0.5;
        var roofMat = h.roofMaterial || P.roofMaterial;
        if (roofMat && BUILDING_MATERIALS.roof[roofMat])
            roofU = BUILDING_MATERIALS.roof[roofMat].u;
        if (method === 'cltd') {
            calc.envelopeW += roofU * m2 * CLTD_ROOF * mf.roof;
        }
        else if (method === 'hb') {
            calc.envelopeW += roofU * m2 * (dT + 12) * mf.roof;
        }
        else {
            calc.envelopeW += roofU * m2 * dT * 1.2 * mf.roof;
        }
    }
    // Floor
    if (h.floorLoad === 'applicable') {
        var floorU = 0;
        var floorMat = h.floorMaterial || P.floorMaterial;
        if (floorMat && BUILDING_MATERIALS.floor[floorMat])
            floorU = BUILDING_MATERIALS.floor[floorMat].u;
        if (floorU > 0) {
            var groundDT = floorU > 1.0 ? dT * 0.5 : 7;
            calc.envelopeW += floorU * m2 * groundDT;
        }
    }
    // Ceiling
    if (h.ceilingLoad === 'applicable') {
        var ceilU = 0;
        var ceilMat = h.ceilingMaterial || P.ceilingMaterial;
        if (ceilMat && BUILDING_MATERIALS.ceiling[ceilMat])
            ceilU = BUILDING_MATERIALS.ceiling[ceilMat].u;
        if (ceilU > 0)
            calc.envelopeW += ceilU * m2 * dT * 0.5;
    }
    // Doors
    var doorDef = h.doorType || P.doorType || 'wood_50';
    var dMat = BUILDING_MATERIALS.door[doorDef];
    if (dMat) {
        var dQty = h.doorQty || P.doorQty || 0;
        var dArea = h.doorArea || P.doorArea || 2.1;
        calc.doorW += dMat.u * dArea * dQty * dT;
        var dInfCFM = (dMat.infCFM || 0) * dQty;
        calc.infiltrationW += dInfCFM * 0.47195 * 1.2 * dT;
        if (dMat.shgc > 0)
            calc.solarW += dArea * dQty * dMat.shgc * (P.shgfDefault || 200) * mf.solarMult;
    }
    // 2. INTERNAL LOADS — Lighting
    if (h.lightingMode === 'wpm2') {
        calc.lightingW = (h.lightingWpM2 || 0) * m2;
    }
    else if (h.lightingMode === 'watts') {
        calc.lightingW = h.lightingWatts || 0;
    }
    else if (h.lightingMode === 'fixtures') {
        calc.lightingW = _sumFixtureLightingInArea(area);
    }
    if (method === 'cltd')
        calc.lightingW *= CLF_FACTORS.lighting;
    else
        calc.lightingW *= mf.internal;
    // Equipment/Power
    if (h.powerMode === 'wpm2') {
        calc.powerW = (h.powerWpM2 || 0) * m2;
    }
    else {
        calc.powerW = h.powerWatts || 0;
    }
    if (method === 'cltd')
        calc.powerW *= CLF_FACTORS.equipment;
    else
        calc.powerW *= mf.internal;
    // 3. PEOPLE
    var occ = h.occupancy || 0;
    calc.peopleW_sensible = occ * (P.personSensible || 75);
    calc.peopleW_latent = occ * (P.personLatent || 55);
    if (method === 'cltd')
        calc.peopleW_sensible *= CLF_FACTORS.people;
    else
        calc.peopleW_sensible *= mf.internal;
    // 4. INFILTRATION — Q = 1.2 × (Vol × ACH / 3.6) × dT
    var floorHt = (typeof ARCH_FLOOR_HT !== 'undefined' && ARCH_FLOOR_HT.clearHeight) ? ARCH_FLOOR_HT.clearHeight / 1000 : 3.0;
    var roomVol = m2 * floorHt;
    var infiltLs = (roomVol * (h.infiltrationACH || 0)) / 3.6;
    calc.infiltrationW += 1.2 * infiltLs * dT;
    // 5. FRESH AIR (ventilation load)
    if (h.freshAirMethod === 'ashrae') {
        calc.freshAirCFM = calcASHRAE62FreshAir(h.roomType, occ, m2, h.greenStd);
    }
    else {
        calc.freshAirCFM = h.freshAirCFM || 0;
    }
    var faLs = calc.freshAirCFM * 0.47195;
    calc.freshAirW = 1.2 * faLs * dT;
    // 6. CUSTOM LOAD (additional watts from template or user)
    calc.customLoadW = h.customLoadW || 0;
    // 7. TOTALS
    calc.totalSensibleW = calc.envelopeW + calc.solarW + calc.lightingW + calc.powerW +
        calc.peopleW_sensible + calc.infiltrationW + calc.doorW + calc.partitionW + calc.customLoadW;
    calc.totalLatentW = calc.peopleW_latent;
    calc.totalW = (calc.totalSensibleW + calc.totalLatentW) * (P.safetyFactor || 1.10);
    calc.totalW += calc.freshAirW * (P.safetyFactor || 1.10);
    calc.totalTR = Math.round(calc.totalW / 3517 * 100) / 100;
    var supDT = P.supplyDeltaT || 11;
    calc.totalCFM = Math.ceil(calc.totalSensibleW * (P.safetyFactor || 1.1) * (P.ductLeakage || 1.05) / (supDT * 0.646));
    if (calc.totalCFM < 0)
        calc.totalCFM = 0;
    h.calc = calc;
    return calc;
}
// ─── IDU AUTO-SELECTION from VRF_IDU_DB ───
function autoSelectIDU(area, preferBrand, preferType) {
    if (!area || !area.hvac || !area.hvac.calc)
        return null;
    var reqKW = area.hvac.calc.totalW / 1000;
    if (reqKW <= 0)
        return null;
    preferBrand = preferBrand || 'Daikin';
    preferType = preferType || 'vrf_cass4';
    var db = VRF_IDU_DB[preferType];
    if (!db)
        return null;
    var models = db[preferBrand] || [];
    if (!models.length) {
        // Try other brands
        var brands = Object.keys(db).filter(function (k) { return k !== 'name' && k !== 'cat' && k !== 'icon' && k !== 'esp'; });
        for (var b = 0; b < brands.length; b++) {
            if (db[brands[b]] && db[brands[b]].length) {
                models = db[brands[b]];
                preferBrand = brands[b];
                break;
            }
        }
    }
    if (!models.length)
        return null;
    // Find smallest IDU >= required kW
    var best = null;
    models.forEach(function (m) {
        var capKW = parseFloat(m.cap);
        if (isNaN(capKW))
            return;
        if (capKW >= reqKW) {
            if (!best || capKW < parseFloat(best.cap)) {
                best = m;
            }
        }
    });
    // If nothing big enough, pick largest
    if (!best)
        best = models[models.length - 1];
    return { brand: preferBrand, type: preferType, typeName: db.name || preferType, model: best.model, capKW: parseFloat(best.cap),
        w: best.w, d: best.d, h: best.h, wt: best.wt, tag: best.tag || 'IDU' };
}
// ─── GROUP TOTAL CALCULATION ───
function calcGroupTotal(groupId) {
    var grp = null;
    HVAC_GROUPS.forEach(function (g) { if (g.id === groupId)
        grp = g; });
    if (!grp)
        return null;
    if (typeof AREAS === 'undefined')
        return null;
    var totalTR = 0, totalCFM = 0, totalW = 0;
    grp.roomIds.forEach(function (rid) {
        AREAS.forEach(function (a) {
            if (a.id === rid && a.hvac && a.hvac.calc) {
                totalTR += a.hvac.calc.totalTR || 0;
                totalCFM += a.hvac.calc.totalCFM || 0;
                totalW += a.hvac.calc.totalW || 0;
            }
        });
    });
    grp.totalTR = Math.round(totalTR * 100) / 100;
    grp.totalCFM = totalCFM;
    grp.totalW = totalW;
    return grp;
}
// ─── ODU AUTO-SELECTION from VRF_ODU_DB ───
function autoSelectODU(groupId, preferBrand) {
    var grp = calcGroupTotal(groupId);
    if (!grp || !grp.totalW)
        return null;
    var reqKW = grp.totalW / 1000;
    preferBrand = preferBrand || 'Daikin';
    // Search ODU types
    var bestODU = null, bestType = '';
    Object.keys(VRF_ODU_DB).forEach(function (tp) {
        var db = VRF_ODU_DB[tp];
        var models = db[preferBrand] || [];
        models.forEach(function (m) {
            var capKW = parseFloat(m.cap);
            if (isNaN(capKW))
                return;
            if (capKW >= reqKW) {
                if (!bestODU || capKW < parseFloat(bestODU.cap)) {
                    bestODU = m;
                    bestType = tp;
                }
            }
        });
    });
    if (!bestODU)
        return null;
    return { brand: preferBrand, type: bestType, model: bestODU.model, capKW: parseFloat(bestODU.cap),
        w: bestODU.w, d: bestODU.d, h: bestODU.h, wt: bestODU.wt };
}
console.log('\u2705 HVAC Cooling Load System: ' + Object.keys(ROOM_TYPE_PRESETS).length + ' room presets, ' + Object.keys(ASHRAE_62_1).length + ' ASHRAE 62.1 entries, ' + Object.keys(CITY_DESIGN_DB).length + ' city profiles');
// ─── VRF FITTINGS DATABASE — Y-Joints, Branch Selectors, Accessories ───
var VRF_FIT_DB = {
    vrf_yjoint: { name: 'Y-Joint (Refnet)', cat: 'Y-Joint', icon: '⑂', w: 120, h: 80,
        sizes: [
            { model: 'KHRP26A22T', main: '9.52/15.88', br1: '6.35/12.7', br2: '6.35/12.7', cap: '≤5HP', brand: 'Daikin', tag: 'YJ' },
            { model: 'KHRP26A33T', main: '12.7/19.05', br1: '9.52/15.88', br2: '9.52/15.88', cap: '≤10HP', brand: 'Daikin', tag: 'YJ' },
            { model: 'KHRP26A72T', main: '15.88/28.58', br1: '12.7/22.2', br2: '12.7/22.2', cap: '≤16HP', brand: 'Daikin', tag: 'YJ' },
            { model: 'KHRP26A75T', main: '19.05/34.9', br1: '15.88/28.58', br2: '15.88/28.58', cap: '≤24HP', brand: 'Daikin', tag: 'YJ' },
            { model: 'KHRP26A78T', main: '22.2/41.28', br1: '19.05/34.9', br2: '19.05/34.9', cap: '≤34HP', brand: 'Daikin', tag: 'YJ' },
            { model: 'CMY-Y102', main: '9.52/15.88', br1: '6.35/12.7', br2: '6.35/12.7', cap: '≤5HP', brand: 'Mitsubishi', tag: 'YJ' },
            { model: 'CMY-Y202', main: '12.7/22.2', br1: '9.52/15.88', br2: '9.52/15.88', cap: '≤12HP', brand: 'Mitsubishi', tag: 'YJ' },
            { model: 'CMY-Y302', main: '15.88/28.58', br1: '12.7/22.2', br2: '12.7/22.2', cap: '≤20HP', brand: 'Mitsubishi', tag: 'YJ' },
            { model: 'RBM-BY53E', main: '9.52/15.88', br1: '6.35/12.7', br2: '6.35/12.7', cap: '≤5HP', brand: 'Toshiba', tag: 'YJ' },
            { model: 'RBM-BY103E', main: '12.7/22.2', br1: '9.52/15.88', br2: '9.52/15.88', cap: '≤10HP', brand: 'Toshiba', tag: 'YJ' },
            { model: 'RBM-BY203E', main: '15.88/28.58', br1: '12.7/22.2', br2: '12.7/22.2', cap: '≤20HP', brand: 'Toshiba', tag: 'YJ' }
        ]
    },
    vrf_bs2: { name: 'Branch Selector BS2', cat: 'Branch Selector', icon: '⊞', w: 200, h: 120,
        sizes: [
            { model: 'BS2Q14', ports: 2, liqIn: 9.52, sucIn: 15.88, liqOut: 6.35, sucOut: 12.7, cap: '≤5HP', brand: 'Daikin', tag: 'BS' },
            { model: 'BS2Q25', ports: 2, liqIn: 9.52, sucIn: 15.88, liqOut: 9.52, sucOut: 15.88, cap: '≤10HP', brand: 'Daikin', tag: 'BS' },
            { model: 'CMB-P102', ports: 2, liqIn: 9.52, sucIn: 15.88, liqOut: 6.35, sucOut: 12.7, cap: '≤5HP', brand: 'Mitsubishi', tag: 'BS' },
            { model: 'CMB-P108', ports: 2, liqIn: 12.7, sucIn: 22.2, liqOut: 9.52, sucOut: 15.88, cap: '≤10HP', brand: 'Mitsubishi', tag: 'BS' },
            { model: 'TCB-BP0241', ports: 2, liqIn: 9.52, sucIn: 15.88, liqOut: 6.35, sucOut: 12.7, cap: '≤5HP', brand: 'Toshiba', tag: 'BS' }
        ]
    },
    vrf_bs4: { name: 'Branch Selector BS4', cat: 'Branch Selector', icon: '⊞', w: 260, h: 150,
        sizes: [
            { model: 'BS4Q14', ports: 4, liqIn: 12.7, sucIn: 22.2, liqOut: 6.35, sucOut: 12.7, cap: '≤10HP', brand: 'Daikin', tag: 'BS' },
            { model: 'BS4Q25', ports: 4, liqIn: 15.88, sucIn: 28.58, liqOut: 9.52, sucOut: 15.88, cap: '≤20HP', brand: 'Daikin', tag: 'BS' },
            { model: 'CMB-P104', ports: 4, liqIn: 12.7, sucIn: 22.2, liqOut: 6.35, sucOut: 12.7, cap: '≤10HP', brand: 'Mitsubishi', tag: 'BS' },
            { model: 'CMB-P1016', ports: 4, liqIn: 15.88, sucIn: 28.58, liqOut: 9.52, sucOut: 15.88, cap: '≤20HP', brand: 'Mitsubishi', tag: 'BS' },
            { model: 'TCB-BP0441', ports: 4, liqIn: 12.7, sucIn: 22.2, liqOut: 6.35, sucOut: 12.7, cap: '≤10HP', brand: 'Toshiba', tag: 'BS' }
        ]
    },
    vrf_bs6: { name: 'Branch Selector BS6', cat: 'Branch Selector', icon: '⊞', w: 320, h: 160,
        sizes: [
            { model: 'BS6Q25', ports: 6, liqIn: 15.88, sucIn: 28.58, liqOut: 9.52, sucOut: 15.88, cap: '≤24HP', brand: 'Daikin', tag: 'BS' },
            { model: 'CMB-P106', ports: 6, liqIn: 15.88, sucIn: 28.58, liqOut: 9.52, sucOut: 15.88, cap: '≤24HP', brand: 'Mitsubishi', tag: 'BS' }
        ]
    },
    vrf_bs8: { name: 'Branch Selector BS8', cat: 'Branch Selector', icon: '⊞', w: 380, h: 170,
        sizes: [
            { model: 'BS8Q25', ports: 8, liqIn: 19.05, sucIn: 34.9, liqOut: 9.52, sucOut: 15.88, cap: '≤30HP', brand: 'Daikin', tag: 'BS' },
            { model: 'CMB-P108', ports: 8, liqIn: 19.05, sucIn: 34.9, liqOut: 9.52, sucOut: 15.88, cap: '≤30HP', brand: 'Mitsubishi', tag: 'BS' }
        ]
    },
    vrf_header3: { name: 'Header 3-Port', cat: 'Header', icon: '▤', w: 180, h: 100,
        sizes: [
            { model: 'KHRQ23M20T', ports: 3, pipe: '15.88/28.58', cap: '≤30HP', brand: 'Daikin', tag: 'HD' },
            { model: 'CMY-R100', ports: 3, pipe: '15.88/28.58', cap: '≤30HP', brand: 'Mitsubishi', tag: 'HD' }
        ]
    },
    vrf_header4: { name: 'Header 4-Port', cat: 'Header', icon: '▤', w: 240, h: 100,
        sizes: [
            { model: 'KHRQ23M29T', ports: 4, pipe: '19.05/34.9', cap: '≤48HP', brand: 'Daikin', tag: 'HD' },
            { model: 'CMY-R160', ports: 4, pipe: '19.05/34.9', cap: '≤48HP', brand: 'Mitsubishi', tag: 'HD' }
        ]
    },
    vrf_drain_pump: { name: 'Drain Pump', cat: 'Accessory', icon: '💧', w: 120, h: 80,
        sizes: [
            { model: 'DP-12', lift: '750mm', flow: '12L/hr', pwr: '3W', brand: 'Daikin', tag: 'DP' },
            { model: 'DP-14', lift: '1000mm', flow: '14L/hr', pwr: '6W', brand: 'Daikin', tag: 'DP' },
            { model: 'UP0158', lift: '800mm', flow: '15L/hr', pwr: '5W', brand: 'Mitsubishi', tag: 'DP' },
            { model: 'DP-20T', lift: '750mm', flow: '12L/hr', pwr: '3W', brand: 'Toshiba', tag: 'DP' }
        ]
    },
    vrf_solenoid: { name: 'Solenoid Valve', cat: 'Accessory', icon: '◈', w: 60, h: 40,
        sizes: [
            { model: 'SV-6', pipe: '6.35mm', brand: 'Generic', tag: 'SV' },
            { model: 'SV-10', pipe: '9.52mm', brand: 'Generic', tag: 'SV' },
            { model: 'SV-12', pipe: '12.7mm', brand: 'Generic', tag: 'SV' },
            { model: 'SV-16', pipe: '15.88mm', brand: 'Generic', tag: 'SV' }
        ]
    },
    vrf_strainer: { name: 'Strainer', cat: 'Accessory', icon: '▥', w: 60, h: 40,
        sizes: [
            { model: 'STR-10', pipe: '9.52mm', brand: 'Generic', tag: 'ST' },
            { model: 'STR-12', pipe: '12.7mm', brand: 'Generic', tag: 'ST' },
            { model: 'STR-16', pipe: '15.88mm', brand: 'Generic', tag: 'ST' },
            { model: 'STR-22', pipe: '22.2mm', brand: 'Generic', tag: 'ST' }
        ]
    }
};
// VRF counters
var vrfIduCounter = 1, vrfOduCounter = 1, vrfFitCounter = 1;
// VRF items stored in main IT array with cat='vrf_idu'|'vrf_odu'|'vrf_fit'
var VRF_ITEMS = [];
// ─── VRF TOOLBAR FUNCTIONS ───
function onVrfIduSelect() {
    var tp = document.getElementById('vrfIduSel').value;
    var brand = document.getElementById('vrfIduBrand').value;
    if (!tp || !VRF_IDU_DB[tp])
        return;
    var models = VRF_IDU_DB[tp][brand] || [];
    document.getElementById('vrfIduSize').innerHTML = '<option value="">— Size —</option>' +
        models.map(function (m, i) { return '<option value="' + i + '">' + m.model + ' | ' + m.cap + ' (' + m.hp + 'HP) ' + m.w + '×' + m.d + 'mm | LQ:ø' + m.liq + ' SC:ø' + m.suc + '</option>'; }).join('');
}
function onVrfOduSelect() {
    var tp = document.getElementById('vrfOduSel').value;
    var brand = document.getElementById('vrfOduBrand').value;
    if (!tp || !VRF_ODU_DB[tp])
        return;
    var models = VRF_ODU_DB[tp][brand] || [];
    document.getElementById('vrfOduSize').innerHTML = '<option value="">— Size —</option>' +
        models.map(function (m, i) { return '<option value="' + i + '">' + m.model + ' | ' + m.cap + ' (' + m.hp + 'HP) ' + m.w + '×' + (m.d || 370) + 'mm | LQ:ø' + m.liq + ' SC:ø' + m.suc + '</option>'; }).join('');
}
function onVrfBrandChange(type) {
    if (type === 'idu')
        onVrfIduSelect();
    else
        onVrfOduSelect();
}
function onVrfFitSelect() {
    var tp = document.getElementById('vrfFitSel').value;
    if (!tp || !VRF_FIT_DB[tp])
        return;
    var sizes = VRF_FIT_DB[tp].sizes || [];
    document.getElementById('vrfFitSize').innerHTML = '<option value="">— Size —</option>' +
        sizes.map(function (s, i) {
            var label = s.model + ' | ' + (s.brand || '') + ' ' + (s.cap || s.pipe || '');
            if (s.main)
                label += (' M:' + s.main + ' B:' + s.br1);
            if (s.ports)
                label += (' ' + s.ports + 'P');
            if (s.lift)
                label += (' Lift:' + s.lift);
            return '<option value="' + i + '">' + label + '</option>';
        }).join('');
}
// Auto-update fitting sizes when fitting type changes
document.addEventListener('DOMContentLoaded', function () {
    var fs = document.getElementById('vrfFitSel');
    if (fs)
        fs.addEventListener('change', onVrfFitSelect);
});
// ─── VRF PIPE SIZE QUICK APPLY ───
function vrfApplyPipeSize() {
    var sz = document.getElementById('vrfPipeSzSel').value;
    if (!sz)
        return;
    // Set pipe bar size if open
    var pbSize = document.getElementById('pbSize');
    if (pbSize) {
        var opts = pbSize.options;
        for (var i = 0; i < opts.length; i++) {
            if (parseFloat(opts[i].value) === parseFloat(sz)) {
                pbSize.selectedIndex = i;
                break;
            }
        }
    }
}
// ─── PLACE VRF IDU ───
function placeVrfIdu() {
    var tp = document.getElementById('vrfIduSel').value;
    var brand = document.getElementById('vrfIduBrand').value;
    var sizeIdx = parseInt(document.getElementById('vrfIduSize').value);
    if (!tp || isNaN(sizeIdx)) {
        alert('Select IDU type, brand and size');
        return;
    }
    var db = VRF_IDU_DB[tp];
    if (!db)
        return;
    var models = db[brand] || [];
    var m = models[sizeIdx];
    if (!m)
        return;
    cancelAllModes();
    tool = { t: 'vrf_place', s: 'idu' };
    window._vrfPendIdu = { type: tp, brand: brand, model: m, dbEntry: db, needDrainPump: m.drn <= 20 };
    document.getElementById('cMode').textContent = '❄ VRF IDU [' + m.model + ' ' + m.cap + '] — Click to place | Space to rotate';
    draw();
}
// ─── PLACE VRF ODU ───
function placeVrfOdu() {
    var tp = document.getElementById('vrfOduSel').value;
    var brand = document.getElementById('vrfOduBrand').value;
    var sizeIdx = parseInt(document.getElementById('vrfOduSize').value);
    if (!tp || isNaN(sizeIdx)) {
        alert('Select ODU type, brand and size');
        return;
    }
    var db = VRF_ODU_DB[tp];
    if (!db)
        return;
    var models = db[brand] || [];
    var m = models[sizeIdx];
    if (!m)
        return;
    cancelAllModes();
    tool = { t: 'vrf_place', s: 'odu' };
    window._vrfPendOdu = { type: tp, brand: brand, model: m, dbEntry: db };
    document.getElementById('cMode').textContent = '🔲 VRF ODU [' + m.model + ' ' + m.cap + ' ' + m.hp + 'HP] — Click to place | Space to rotate';
    draw();
}
// ─── PLACE VRF FITTING ───
function placeVrfFitting() {
    var tp = document.getElementById('vrfFitSel').value;
    var sizeIdx = parseInt(document.getElementById('vrfFitSize').value);
    if (!tp || isNaN(sizeIdx)) {
        alert('Select fitting type and size');
        return;
    }
    var db = VRF_FIT_DB[tp];
    if (!db)
        return;
    var s = db.sizes[sizeIdx];
    if (!s)
        return;
    cancelAllModes();
    tool = { t: 'vrf_place', s: 'fit' };
    window._vrfPendFit = { type: tp, size: s, dbEntry: db };
    document.getElementById('cMode').textContent = '🔧 VRF ' + db.name + ' [' + s.model + '] — Click to place | Space to rotate';
    draw();
}
// ─── HANDLE VRF CLICK (called from main click handler) ───
function handleVrfClick(p) {
    if (tool.t !== 'vrf_place')
        return false;
    svU();
    var angle = window._vrfPlaceAngle || 0;
    if (tool.s === 'idu' && window._vrfPendIdu) {
        var pend = window._vrfPendIdu;
        var m = pend.model;
        var tag = m.tag + '-' + String(vrfIduCounter++).padStart(2, '0');
        // Determine default elevation based on IDU type
        var defElev = 2700; // default false ceiling
        if (pend.type.includes('hiwall'))
            defElev = 2100;
        else if (pend.type.includes('floor'))
            defElev = 0;
        else if (pend.type === 'vrf_ceiling')
            defElev = 2800;
        else if (pend.type.includes('duct'))
            defElev = 2900;
        else if (pend.type.includes('cass'))
            defElev = 2700;
        else if (pend.type === 'vrf_tfa')
            defElev = 0;
        var item = { id: _uid(), x: p.x, y: p.y, tp: pend.type, cat: 'vrf_idu',
            tag: tag, lb: m.model, brand: pend.brand,
            w: m.w, h: m.d, _angle: angle,
            model: m.model, cap: m.cap, hp: m.hp, wt: m.wt,
            liq: m.liq, suc: m.suc, drn: m.drn,
            iduType: pend.dbEntry.name, iduCat: pend.dbEntry.cat,
            esp: pend.dbEntry.esp || '', elev: defElev,
            _needDrainPump: pend.needDrainPump,
            col: '#E91E63' };
        VRF_ITEMS.push(item);
        document.getElementById('cMode').textContent = '❄ Placed ' + tag + ' [' + m.model + ' ' + m.cap + '] | LQ:ø' + m.liq + ' SC:ø' + m.suc + ' DR:ø' + m.drn + (pend.needDrainPump ? ' ⚠DrainPump' : '') + ' — Click for more | ESC stop';
        draw();
        return true;
    }
    if (tool.s === 'odu' && window._vrfPendOdu) {
        var pend2 = window._vrfPendOdu;
        var m2 = pend2.model;
        var tag2 = 'ODU-' + String(vrfOduCounter++).padStart(2, '0');
        var item2 = { id: _uid(), x: p.x, y: p.y, tp: pend2.type, cat: 'vrf_odu',
            tag: tag2, lb: m2.model, brand: pend2.brand,
            w: m2.w, h: m2.d || 370, _angle: angle,
            model: m2.model, cap: m2.cap, hp: m2.hp, wt: m2.wt,
            liq: m2.liq, suc: m2.suc, pwr: m2.pwr, elev: 0,
            col: '#7B1FA2' };
        VRF_ITEMS.push(item2);
        document.getElementById('cMode').textContent = '🔲 Placed ' + tag2 + ' [' + m2.model + ' ' + m2.hp + 'HP] | LQ:ø' + m2.liq + ' SC:ø' + m2.suc + ' — Click for more | ESC stop';
        draw();
        return true;
    }
    if (tool.s === 'fit' && window._vrfPendFit) {
        var pend3 = window._vrfPendFit;
        var s3 = pend3.size;
        var tag3 = (s3.tag || 'VF') + '-' + String(vrfFitCounter++).padStart(2, '0');
        var item3 = { id: _uid(), x: p.x, y: p.y, tp: pend3.type, cat: 'vrf_fit',
            tag: tag3, lb: s3.model, brand: s3.brand || '',
            w: pend3.dbEntry.w || 150, h: pend3.dbEntry.h || 80, _angle: angle,
            model: s3.model, fitName: pend3.dbEntry.name, fitCat: pend3.dbEntry.cat,
            ports: s3.ports, main: s3.main, br1: s3.br1, br2: s3.br2,
            liqIn: s3.liqIn, sucIn: s3.sucIn, liqOut: s3.liqOut, sucOut: s3.sucOut,
            pipe: s3.pipe, cap: s3.cap, lift: s3.lift, flow: s3.flow,
            col: '#FF6F00' };
        VRF_ITEMS.push(item3);
        document.getElementById('cMode').textContent = '🔧 Placed ' + tag3 + ' [' + s3.model + '] — Click for more | ESC stop';
        draw();
        return true;
    }
    return false;
}
// ─── SPACE KEY ROTATION FOR VRF ───
function rotateVrfPending() {
    window._vrfPlaceAngle = (window._vrfPlaceAngle || 0) + Math.PI / 2;
    if (window._vrfPlaceAngle >= Math.PI * 2)
        window._vrfPlaceAngle = 0;
    var deg = Math.round(window._vrfPlaceAngle * 180 / Math.PI);
    document.getElementById('cMode').textContent = document.getElementById('cMode').textContent.replace(/\d+°/, deg + '°').replace(/Space to rotate/, 'Space to rotate (' + deg + '°)');
    draw();
}
// ─── DRAW VRF ITEMS ───
function drawVrfItems() {
    if (typeof VRF_ITEMS === 'undefined' || !VRF_ITEMS || !VRF_ITEMS.length)
        return;
    var mfs = getMepFs('hvac') || { tag: true, size: true };
    var msub = getMepSub('hvac') || { tag: true };
    var mShow = getMepShow('hvac') || { tag: true };
    VRF_ITEMS.forEach(function (it) {
        if (typeof _hiddenSets !== 'undefined' && _hiddenSets.vrfItems && _hiddenSets.vrfItems.has(it.id))
            return;
        var pw = mm2px(it.w) / 2, ph = mm2px(it.h) / 2;
        var isSelected = selIT && selIT.id === it.id;
        var inMulti = multiSel.vrfItems && multiSel.vrfItems.find(function (v) { return v.id === it.id; });
        cx.save();
        if (it._angle) {
            cx.translate(it.x, it.y);
            cx.rotate(it._angle);
            cx.translate(-it.x, -it.y);
        }
        if (isSelected || inMulti) {
            cx.shadowColor = 'rgba(33,150,243,0.5)';
            cx.shadowBlur = 10;
        }
        if (it.cat === 'vrf_idu') {
            var isCass4 = it.tp === 'vrf_cass4';
            var isCassCompact = it.tp === 'vrf_cass_compact';
            var isCassRound = it.tp === 'vrf_cass_round';
            var isCassDbl = it.tp === 'vrf_cass_dbl' || it.tp === 'vrf_cass2';
            var isCassCorner = it.tp === 'vrf_cass_corner';
            var isCass1 = it.tp === 'vrf_cass1';
            var isHiwall = it.tp === 'vrf_hiwall';
            var isDuct = it.tp.includes('duct');
            var isFloor = it.tp.includes('floor');
            var isCeil = it.tp === 'vrf_ceiling';
            var isTFA = it.tp === 'vrf_tfa';
            var lw = 1.2 / zm;
            if (isCass4 || isCassCompact || isCassRound) {
                // ── 4-Way / Compact / Round Cassette — realistic plan ──
                cx.strokeStyle = '#880E4F';
                cx.lineWidth = lw;
                cx.fillStyle = 'rgba(233,30,99,0.05)';
                cx.strokeRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                cx.fillRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                // Panel outline (inner square with margin)
                var mg = pw * 0.08;
                cx.strokeStyle = '#C2185B';
                cx.lineWidth = lwMed();
                cx.strokeRect(it.x - pw + mg, it.y - ph + mg, (pw - mg) * 2, (ph - mg) * 2);
                // Diagonal cross — air pattern
                cx.strokeStyle = '#E91E63';
                cx.lineWidth = lwThin();
                cx.beginPath();
                cx.moveTo(it.x - pw + mg, it.y - ph + mg);
                cx.lineTo(it.x + pw - mg, it.y + ph - mg);
                cx.stroke();
                cx.beginPath();
                cx.moveTo(it.x + pw - mg, it.y - ph + mg);
                cx.lineTo(it.x - pw + mg, it.y + ph - mg);
                cx.stroke();
                // 4 airflow triangles (vanes)
                var vd = pw * 0.25, vi = pw * 0.12;
                cx.fillStyle = 'rgba(233,30,99,0.15)';
                // Top vane
                cx.beginPath();
                cx.moveTo(it.x - vd, it.y - ph + mg);
                cx.lineTo(it.x + vd, it.y - ph + mg);
                cx.lineTo(it.x, it.y - ph + mg + vi);
                cx.closePath();
                cx.fill();
                cx.stroke();
                // Bottom vane
                cx.beginPath();
                cx.moveTo(it.x - vd, it.y + ph - mg);
                cx.lineTo(it.x + vd, it.y + ph - mg);
                cx.lineTo(it.x, it.y + ph - mg - vi);
                cx.closePath();
                cx.fill();
                cx.stroke();
                // Left vane
                cx.beginPath();
                cx.moveTo(it.x - pw + mg, it.y - vd);
                cx.lineTo(it.x - pw + mg, it.y + vd);
                cx.lineTo(it.x - pw + mg + vi, it.y);
                cx.closePath();
                cx.fill();
                cx.stroke();
                // Right vane
                cx.beginPath();
                cx.moveTo(it.x + pw - mg, it.y - vd);
                cx.lineTo(it.x + pw - mg, it.y + vd);
                cx.lineTo(it.x + pw - mg - vi, it.y);
                cx.closePath();
                cx.fill();
                cx.stroke();
                if (isCassRound) {
                    // Round flow — circle inside
                    cx.strokeStyle = '#AD1457';
                    cx.lineWidth = lwMed();
                    cx.beginPath();
                    cx.arc(it.x, it.y, Math.min(pw, ph) * 0.55, 0, Math.PI * 2);
                    cx.stroke();
                }
                if (isCassCompact) {
                    // Compact marker
                    cx.strokeStyle = '#AD1457';
                    cx.setLineDash([1.5 / zm, 1.5 / zm]);
                    cx.beginPath();
                    cx.arc(it.x, it.y, Math.min(pw, ph) * 0.35, 0, Math.PI * 2);
                    cx.stroke();
                    cx.setLineDash([]);
                }
            }
            else if (isCassDbl) {
                // ── 2-Way / Double Flow Cassette ──
                cx.strokeStyle = '#880E4F';
                cx.lineWidth = lw;
                cx.fillStyle = 'rgba(233,30,99,0.05)';
                cx.strokeRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                cx.fillRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                // Center divider line
                cx.strokeStyle = '#C2185B';
                cx.lineWidth = lwMed();
                cx.beginPath();
                cx.moveTo(it.x - pw, it.y);
                cx.lineTo(it.x + pw, it.y);
                cx.stroke();
                // 2 vane triangles (top + bottom)
                var vd2 = pw * 0.3, vi2 = ph * 0.25;
                cx.fillStyle = 'rgba(233,30,99,0.12)';
                cx.strokeStyle = '#E91E63';
                cx.lineWidth = lwThin();
                cx.beginPath();
                cx.moveTo(it.x - vd2, it.y - ph);
                cx.lineTo(it.x + vd2, it.y - ph);
                cx.lineTo(it.x, it.y - ph + vi2);
                cx.closePath();
                cx.fill();
                cx.stroke();
                cx.beginPath();
                cx.moveTo(it.x - vd2, it.y + ph);
                cx.lineTo(it.x + vd2, it.y + ph);
                cx.lineTo(it.x, it.y + ph - vi2);
                cx.closePath();
                cx.fill();
                cx.stroke();
            }
            else if (isCassCorner || isCass1) {
                // ── Corner / 1-Way Cassette ──
                cx.strokeStyle = '#880E4F';
                cx.lineWidth = lw;
                cx.fillStyle = 'rgba(233,30,99,0.05)';
                cx.strokeRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                cx.fillRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                // Single vane (bottom)
                var vd1 = pw * 0.35, vi1 = ph * 0.3;
                cx.fillStyle = 'rgba(233,30,99,0.12)';
                cx.strokeStyle = '#E91E63';
                cx.lineWidth = lwThin();
                cx.beginPath();
                cx.moveTo(it.x - vd1, it.y + ph);
                cx.lineTo(it.x + vd1, it.y + ph);
                cx.lineTo(it.x, it.y + ph - vi1);
                cx.closePath();
                cx.fill();
                cx.stroke();
                // Diagonal
                cx.strokeStyle = '#C2185B';
                cx.lineWidth = 0.4 / zm;
                cx.beginPath();
                cx.moveTo(it.x - pw, it.y - ph);
                cx.lineTo(it.x + pw, it.y + ph);
                cx.stroke();
            }
            else if (isHiwall) {
                // ── Hi-Wall — wall mounted rectangle, narrow ──
                cx.strokeStyle = '#880E4F';
                cx.lineWidth = lw;
                cx.fillStyle = 'rgba(233,30,99,0.06)';
                cx.strokeRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                cx.fillRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                // Wall contact line (top thick)
                cx.strokeStyle = '#4A148C';
                cx.lineWidth = 2 / zm;
                cx.beginPath();
                cx.moveTo(it.x - pw, it.y - ph);
                cx.lineTo(it.x + pw, it.y - ph);
                cx.stroke();
                // Louver lines
                cx.strokeStyle = '#C2185B';
                cx.lineWidth = 0.4 / zm;
                var louverN = 5;
                for (var li = 1; li <= louverN; li++) {
                    var ly = it.y - ph + (ph * 2 / (louverN + 1)) * li;
                    cx.beginPath();
                    cx.moveTo(it.x - pw * 0.8, ly);
                    cx.lineTo(it.x + pw * 0.8, ly);
                    cx.stroke();
                }
                // Airflow arrow down
                cx.fillStyle = 'rgba(233,30,99,0.2)';
                cx.strokeStyle = '#E91E63';
                cx.lineWidth = lwThin();
                cx.beginPath();
                cx.moveTo(it.x - pw * 0.2, it.y + ph);
                cx.lineTo(it.x + pw * 0.2, it.y + ph);
                cx.lineTo(it.x, it.y + ph + ph * 0.3);
                cx.closePath();
                cx.fill();
                cx.stroke();
            }
            else if (isDuct || isTFA) {
                // ── Ductable / TFA — rectangle with SA/RA spigots ──
                cx.strokeStyle = '#880E4F';
                cx.lineWidth = lw;
                cx.fillStyle = 'rgba(233,30,99,0.04)';
                cx.strokeRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                cx.fillRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                // Internal coil lines
                cx.strokeStyle = '#C2185B';
                cx.lineWidth = 0.3 / zm;
                var coilN = Math.max(3, Math.round(pw * 2 * zm / 15));
                for (var ci = 1; ci < coilN; ci++) {
                    var cx_ = it.x - pw + ((pw * 2) / coilN) * ci;
                    cx.beginPath();
                    cx.moveTo(cx_, it.y - ph * 0.6);
                    cx.lineTo(cx_, it.y + ph * 0.6);
                    cx.stroke();
                }
                // SA spigot (right top)
                var spW = Math.max(pw * 0.12, 2 / zm), spL = Math.max(pw * 0.2, 4 / zm);
                cx.strokeStyle = '#1565C0';
                cx.lineWidth = 1 / zm;
                cx.fillStyle = 'rgba(21,101,192,0.1)';
                cx.strokeRect(it.x + pw, it.y - ph * 0.4 - spW, spL, spW * 2);
                cx.fillRect(it.x + pw, it.y - ph * 0.4 - spW, spL, spW * 2);
                // RA spigot (left top or right bottom)
                cx.strokeStyle = '#E65100';
                cx.fillStyle = 'rgba(230,81,0,0.1)';
                cx.strokeRect(it.x + pw, it.y + ph * 0.1, spL, spW * 2);
                cx.fillRect(it.x + pw, it.y + ph * 0.1, spL, spW * 2);
                // SA/RA labels
                cx.font = 'bold ' + Math.max(2.5, spW * 0.5) + 'px sans-serif';
                cx.textAlign = 'center';
                cx.textBaseline = 'middle';
                cx.fillStyle = '#1565C0';
                cx.fillText('SA', it.x + pw + spL / 2, it.y - ph * 0.4);
                cx.fillStyle = '#E65100';
                cx.fillText('RA', it.x + pw + spL / 2, it.y + ph * 0.1 + spW);
                // ESP label inside
                if (it.esp || it.iduType) {
                    cx.fillStyle = 'rgba(0,0,0,0.15)';
                    cx.font = Math.max(2.5, ph * 0.15) + 'px sans-serif';
                    cx.textAlign = 'center';
                    cx.fillText(it.esp || '', it.x, it.y + ph * 0.75);
                }
            }
            else if (isCeil) {
                // ── Ceiling Suspended — rect with hanging brackets ──
                cx.strokeStyle = '#880E4F';
                cx.lineWidth = lw;
                cx.fillStyle = 'rgba(233,30,99,0.04)';
                cx.strokeRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                cx.fillRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                // Suspension rod marks (4 corners)
                cx.strokeStyle = '#4A148C';
                cx.lineWidth = lwMed();
                [[it.x - pw * 0.8, it.y - ph * 0.8], [it.x + pw * 0.8, it.y - ph * 0.8], [it.x - pw * 0.8, it.y + ph * 0.8], [it.x + pw * 0.8, it.y + ph * 0.8]].forEach(function (pt) {
                    cx.beginPath();
                    cx.moveTo(pt[0] - 1.5 / zm, pt[1] - 1.5 / zm);
                    cx.lineTo(pt[0] + 1.5 / zm, pt[1] + 1.5 / zm);
                    cx.stroke();
                    cx.beginPath();
                    cx.moveTo(pt[0] + 1.5 / zm, pt[1] - 1.5 / zm);
                    cx.lineTo(pt[0] - 1.5 / zm, pt[1] + 1.5 / zm);
                    cx.stroke();
                });
                // Louver lines
                cx.strokeStyle = '#C2185B';
                cx.lineWidth = 0.3 / zm;
                for (var sli = 1; sli <= 3; sli++) {
                    var sly = it.y - ph + (ph * 2 / 4) * sli;
                    cx.beginPath();
                    cx.moveTo(it.x - pw * 0.85, sly);
                    cx.lineTo(it.x + pw * 0.85, sly);
                    cx.stroke();
                }
            }
            else if (isFloor) {
                // ── Floor Standing — rect with front grille ──
                cx.strokeStyle = '#880E4F';
                cx.lineWidth = lw;
                cx.fillStyle = 'rgba(233,30,99,0.04)';
                cx.strokeRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                cx.fillRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                // Top discharge grille
                cx.fillStyle = 'rgba(233,30,99,0.08)';
                cx.fillRect(it.x - pw * 0.9, it.y - ph, pw * 1.8, ph * 0.2);
                cx.strokeStyle = '#C2185B';
                cx.lineWidth = 0.4 / zm;
                for (var fgi = 0; fgi < 6; fgi++) {
                    var fgx = it.x - pw * 0.8 + ((pw * 1.6) / 5) * fgi;
                    cx.beginPath();
                    cx.moveTo(fgx, it.y - ph);
                    cx.lineTo(fgx, it.y - ph + ph * 0.2);
                    cx.stroke();
                }
            }
            // ── Pipe connection stubs (all IDU) ──
            cx.strokeStyle = '#E91E63';
            cx.lineWidth = lwMed();
            var stubL = Math.max(pw * 0.15, 3 / zm);
            // Liquid (bottom-left)
            cx.beginPath();
            cx.moveTo(it.x - pw * 0.4, it.y + ph);
            cx.lineTo(it.x - pw * 0.4, it.y + ph + stubL);
            cx.stroke();
            cx.fillStyle = '#E91E63';
            cx.beginPath();
            cx.arc(it.x - pw * 0.4, it.y + ph + stubL, 1.5 / zm, 0, Math.PI * 2);
            cx.fill();
            // Suction (bottom-right)
            cx.strokeStyle = '#9C27B0';
            cx.beginPath();
            cx.moveTo(it.x + pw * 0.4, it.y + ph);
            cx.lineTo(it.x + pw * 0.4, it.y + ph + stubL);
            cx.stroke();
            cx.fillStyle = '#9C27B0';
            cx.beginPath();
            cx.arc(it.x + pw * 0.4, it.y + ph + stubL, 1.5 / zm, 0, Math.PI * 2);
            cx.fill();
            // Drain (bottom-center)
            cx.strokeStyle = '#795548';
            cx.setLineDash([2 / zm, 1 / zm]);
            cx.beginPath();
            cx.moveTo(it.x, it.y + ph);
            cx.lineTo(it.x, it.y + ph + stubL * 1.5);
            cx.stroke();
            cx.setLineDash([]);
            cx.fillStyle = '#795548';
            cx.beginPath();
            cx.arc(it.x, it.y + ph + stubL * 1.5, 1.2 / zm, 0, Math.PI * 2);
            cx.fill();
            // Drain pump indicator
            if (it._needDrainPump) {
                cx.fillStyle = '#FF6F00';
                cx.strokeStyle = '#E65100';
                cx.lineWidth = lwThin();
                var dpx = it.x + pw * 0.15, dpy = it.y + ph + stubL * 2.5, dpr = 2.5 / zm;
                cx.beginPath();
                cx.arc(dpx, dpy, dpr, 0, Math.PI * 2);
                cx.fill();
                cx.stroke();
                cx.fillStyle = '#fff';
                cx.font = 'bold ' + Math.max(1.5, dpr) + 'px sans-serif';
                cx.textAlign = 'center';
                cx.textBaseline = 'middle';
                cx.fillText('P', dpx, dpy);
            }
        }
        else if (it.cat === 'vrf_odu') {
            // ── ODU — realistic plan with fan circles, compressor, panel lines ──
            cx.strokeStyle = '#311B92';
            cx.lineWidth = 1.5 / zm;
            cx.fillStyle = 'rgba(123,31,162,0.04)';
            cx.strokeRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
            cx.fillRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
            // Double border (weather panel)
            cx.strokeStyle = '#4A148C';
            cx.lineWidth = lwThin();
            cx.strokeRect(it.x - pw + 1.5 / zm, it.y - ph + 1.5 / zm, pw * 2 - 3 / zm, ph * 2 - 3 / zm);
            // Fan section (top portion)
            var fanR = Math.min(pw * 0.3, ph * 0.35);
            var fanCount = it.hp >= 30 ? 3 : it.hp >= 16 ? 2 : 1;
            var fanAreaH = ph * 0.7;
            for (var fi = 0; fi < fanCount; fi++) {
                var fxx = it.x + (fi - (fanCount - 1) / 2) * (pw * 1.2 / fanCount);
                var fyy = it.y - ph + fanAreaH;
                cx.strokeStyle = '#7B1FA2';
                cx.lineWidth = lwMed();
                // Fan guard grille (circle with cross)
                cx.beginPath();
                cx.arc(fxx, fyy, fanR, 0, Math.PI * 2);
                cx.stroke();
                cx.beginPath();
                cx.arc(fxx, fyy, fanR * 0.7, 0, Math.PI * 2);
                cx.stroke();
                // Fan blade cross
                cx.lineWidth = lwThin();
                for (var fb = 0; fb < 6; fb++) {
                    var ba = fb * Math.PI / 3;
                    cx.beginPath();
                    cx.moveTo(fxx + Math.cos(ba) * fanR * 0.15, fyy + Math.sin(ba) * fanR * 0.15);
                    cx.lineTo(fxx + Math.cos(ba) * fanR * 0.65, fyy + Math.sin(ba) * fanR * 0.65);
                    cx.stroke();
                }
                // Hub
                cx.fillStyle = 'rgba(123,31,162,0.15)';
                cx.beginPath();
                cx.arc(fxx, fyy, fanR * 0.15, 0, Math.PI * 2);
                cx.fill();
            }
            // Compressor section (bottom)
            var compY = it.y + ph * 0.3, compR = Math.min(pw * 0.18, ph * 0.2);
            cx.strokeStyle = '#4A148C';
            cx.lineWidth = lwMed();
            cx.beginPath();
            cx.arc(it.x, compY, compR, 0, Math.PI * 2);
            cx.stroke();
            cx.fillStyle = 'rgba(74,20,124,0.08)';
            cx.fill();
            // Pipe stubs at bottom
            var oStubL = Math.max(ph * 0.15, 3 / zm);
            cx.strokeStyle = '#E91E63';
            cx.lineWidth = 1 / zm;
            cx.beginPath();
            cx.moveTo(it.x - pw * 0.3, it.y + ph);
            cx.lineTo(it.x - pw * 0.3, it.y + ph + oStubL);
            cx.stroke();
            cx.fillStyle = '#E91E63';
            cx.beginPath();
            cx.arc(it.x - pw * 0.3, it.y + ph + oStubL, 2 / zm, 0, Math.PI * 2);
            cx.fill();
            cx.strokeStyle = '#9C27B0';
            cx.beginPath();
            cx.moveTo(it.x + pw * 0.3, it.y + ph);
            cx.lineTo(it.x + pw * 0.3, it.y + ph + oStubL);
            cx.stroke();
            cx.fillStyle = '#9C27B0';
            cx.beginPath();
            cx.arc(it.x + pw * 0.3, it.y + ph + oStubL, 2 / zm, 0, Math.PI * 2);
            cx.fill();
        }
        else if (it.cat === 'vrf_fit') {
            // Fitting drawing — keep existing logic
            var isYJ = it.tp === 'vrf_yjoint';
            var isBS = it.tp.includes('vrf_bs');
            var isDp = it.tp === 'vrf_drain_pump';
            var isHdr = it.tp.includes('header');
            cx.strokeStyle = '#E65100';
            cx.lineWidth = 1 / zm;
            cx.fillStyle = 'rgba(255,111,0,0.08)';
            if (isYJ) {
                cx.beginPath();
                cx.moveTo(it.x - pw, it.y);
                cx.lineTo(it.x, it.y);
                cx.stroke();
                cx.beginPath();
                cx.moveTo(it.x, it.y);
                cx.lineTo(it.x + pw * 0.7, it.y - ph * 0.7);
                cx.stroke();
                cx.beginPath();
                cx.moveTo(it.x, it.y);
                cx.lineTo(it.x + pw * 0.7, it.y + ph * 0.7);
                cx.stroke();
                cx.fillStyle = '#FF6F00';
                cx.beginPath();
                cx.arc(it.x - pw, it.y, 2 / zm, 0, Math.PI * 2);
                cx.fill();
                cx.beginPath();
                cx.arc(it.x + pw * 0.7, it.y - ph * 0.7, 2 / zm, 0, Math.PI * 2);
                cx.fill();
                cx.beginPath();
                cx.arc(it.x + pw * 0.7, it.y + ph * 0.7, 2 / zm, 0, Math.PI * 2);
                cx.fill();
            }
            else if (isBS) {
                cx.strokeRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                cx.fillRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                var nPorts = it.ports || 2;
                cx.strokeStyle = '#E91E63';
                cx.lineWidth = 1.2 / zm;
                cx.beginPath();
                cx.moveTo(it.x - pw - pw * 0.15, it.y - ph * 0.3);
                cx.lineTo(it.x - pw, it.y - ph * 0.3);
                cx.stroke();
                cx.strokeStyle = '#9C27B0';
                cx.beginPath();
                cx.moveTo(it.x - pw - pw * 0.15, it.y + ph * 0.3);
                cx.lineTo(it.x - pw, it.y + ph * 0.3);
                cx.stroke();
                for (var pi = 0; pi < nPorts; pi++) {
                    var pfy = it.y - ph + (ph * 2 / (nPorts + 1)) * (pi + 1);
                    cx.strokeStyle = '#E91E63';
                    cx.lineWidth = lwMed();
                    cx.beginPath();
                    cx.moveTo(it.x + pw, pfy - ph * 0.06);
                    cx.lineTo(it.x + pw + pw * 0.15, pfy - ph * 0.06);
                    cx.stroke();
                    cx.strokeStyle = '#9C27B0';
                    cx.beginPath();
                    cx.moveTo(it.x + pw, pfy + ph * 0.06);
                    cx.lineTo(it.x + pw + pw * 0.15, pfy + ph * 0.06);
                    cx.stroke();
                }
            }
            else if (isDp) {
                cx.beginPath();
                cx.arc(it.x, it.y, pw * 0.7, 0, Math.PI * 2);
                cx.stroke();
                cx.fill();
                cx.fillStyle = '#795548';
                cx.beginPath();
                cx.moveTo(it.x - pw * 0.3, it.y - ph * 0.3);
                cx.lineTo(it.x + pw * 0.3, it.y);
                cx.lineTo(it.x - pw * 0.3, it.y + ph * 0.3);
                cx.closePath();
                cx.fill();
            }
            else if (isHdr) {
                cx.strokeRect(it.x - pw, it.y - ph * 0.3, pw * 2, ph * 0.6);
                cx.fillRect(it.x - pw, it.y - ph * 0.3, pw * 2, ph * 0.6);
                var np = it.ports || 3;
                for (var hi = 0; hi < np; hi++) {
                    var hx = it.x - pw + (pw * 2 / (np + 1)) * (hi + 1);
                    cx.strokeStyle = '#E65100';
                    cx.lineWidth = lwMed();
                    cx.beginPath();
                    cx.moveTo(hx, it.y + ph * 0.3);
                    cx.lineTo(hx, it.y + ph);
                    cx.stroke();
                    cx.fillStyle = '#FF6F00';
                    cx.beginPath();
                    cx.arc(hx, it.y + ph, 1.5 / zm, 0, Math.PI * 2);
                    cx.fill();
                }
            }
            else {
                cx.strokeRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
                cx.fillRect(it.x - pw, it.y - ph, pw * 2, ph * 2);
            }
        }
        // ── LABELS — placed OUTSIDE equipment body (below + offset) ──
        cx.shadowBlur = 0;
        var fs = Math.max(3.5, Math.min(pw * 0.12, 5));
        // ═══ SMART LABEL: Detect nearest pipe and place label on opposite side ═══
        var _labelSide = 'below'; // default: below equipment
        var _nearPipeDist = 999, _nearPipeDir = null;
        PP.forEach(function (pp) {
            if (!pp || !pp.start || !pp.end)
                return;
            // Check pipe proximity to each side of the equipment
            var mx = (pp.start.x + pp.end.x) / 2, my = (pp.start.y + pp.end.y) / 2;
            // Is pipe mostly below?
            var dBot = Math.abs(my - (it.y + ph));
            var dTop = Math.abs(my - (it.y - ph));
            var dRight = Math.abs(mx - (it.x + pw));
            var dLeft = Math.abs(mx - (it.x - pw));
            // Check endpoints too
            [pp.start, pp.end].forEach(function (ep) {
                var dx = ep.x - it.x, dy = ep.y - it.y;
                var dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < pw * 3 + 20 / zm && dist < _nearPipeDist) {
                    _nearPipeDist = dist;
                    // Determine which side the pipe is on
                    if (Math.abs(dy) > Math.abs(dx)) {
                        _nearPipeDir = dy > 0 ? 'below' : 'above';
                    }
                    else {
                        _nearPipeDir = dx > 0 ? 'right' : 'left';
                    }
                }
            });
        });
        // Place label on opposite side of pipe
        if (_nearPipeDir === 'below')
            _labelSide = 'above';
        else if (_nearPipeDir === 'above')
            _labelSide = 'below';
        else if (_nearPipeDir === 'right')
            _labelSide = 'left';
        else if (_nearPipeDir === 'left')
            _labelSide = 'right';
        var labelY, labelX = it.x, labelAlign = 'center';
        if (_labelSide === 'above') {
            labelY = it.y - ph - Math.max(pw * 0.2, 5 / zm);
            cx.textBaseline = 'bottom';
        }
        else if (_labelSide === 'left') {
            labelX = it.x - pw - Math.max(pw * 0.15, 4 / zm);
            labelY = it.y - ph * 0.3;
            labelAlign = 'right';
            cx.textBaseline = 'top';
        }
        else if (_labelSide === 'right') {
            labelX = it.x + pw + Math.max(pw * 0.15, 4 / zm);
            labelY = it.y - ph * 0.3;
            labelAlign = 'left';
            cx.textBaseline = 'top';
        }
        else {
            // Default: below
            labelY = it.y + ph + Math.max(pw * 0.2, 5 / zm);
            cx.textBaseline = 'top';
        }
        // Tag (bold, colored)
        cx.fillStyle = it.col || '#E91E63';
        cx.font = 'bold ' + fs + 'px "JetBrains Mono"';
        cx.textAlign = labelAlign;
        cx.fillText(it.tag, labelX, labelY);
        labelY += (_labelSide === 'above' ? -fs * 1.2 : fs * 1.2);
        // Model
        cx.font = (fs * 0.8) + 'px "JetBrains Mono"';
        cx.fillStyle = '#333';
        cx.textAlign = labelAlign;
        cx.fillText(it.lb || '', labelX, labelY);
        labelY += (_labelSide === 'above' ? -fs : fs);
        // Capacity
        if (it.cap) {
            cx.font = (fs * 0.7) + 'px "JetBrains Mono"';
            cx.fillStyle = '#666';
            cx.textAlign = labelAlign;
            cx.fillText(it.cap, labelX, labelY);
            labelY += (_labelSide === 'above' ? -fs * 0.9 : fs * 0.9);
        }
        // Elevation
        if (it.elev !== undefined && it.elev !== null) {
            cx.font = 'bold ' + (fs * 0.7) + 'px "JetBrains Mono"';
            cx.fillStyle = '#0D47A1';
            cx.textAlign = labelAlign;
            cx.fillText('EL:' + it.elev + 'mm', labelX, labelY);
            labelY += (_labelSide === 'above' ? -fs * 0.9 : fs * 0.9);
        }
        // Pipe sizes (compact, single line)
        if (it.liq && it.suc) {
            cx.font = (fs * 0.55) + 'px "JetBrains Mono"';
            cx.textAlign = labelAlign;
            cx.fillStyle = '#AD1457';
            var pipeStr = 'L:ø' + it.liq + ' S:ø' + it.suc;
            if (it.drn)
                pipeStr += ' D:ø' + it.drn;
            if (typeof showAllLabels !== 'undefined' && showAllLabels)
                cx.fillText(pipeStr, labelX, labelY);
        }
        // Selection highlight
        if (isSelected || inMulti) {
            cx.strokeStyle = isSelected ? '#2196F3' : '#FF9800';
            cx.lineWidth = 2 / zm;
            cx.setLineDash([4 / zm, 2 / zm]);
            cx.strokeRect(it.x - pw - 3 / zm, it.y - ph - 3 / zm, pw * 2 + 6 / zm, ph * 2 + 6 / zm);
            cx.setLineDash([]);
            // Selection handles (corners)
            if (isSelected) {
                cx.fillStyle = '#2196F3';
                [[it.x - pw, it.y - ph], [it.x + pw, it.y - ph], [it.x - pw, it.y + ph], [it.x + pw, it.y + ph]].forEach(function (c) {
                    cx.fillRect(c[0] - 2 / zm, c[1] - 2 / zm, 4 / zm, 4 / zm);
                });
                // ═══ CONNECTOR PORT DOTS (show when selected) ═══
                var _vConn = _getVrfConnectors(it);
                _vConn.forEach(function (cn) {
                    var ox = 0, oy = 0;
                    switch (cn.pos) {
                        case 'left':
                            ox = -pw - 4 / zm;
                            oy = 0;
                            break;
                        case 'right':
                            ox = pw + 4 / zm;
                            oy = 0;
                            break;
                        case 'top':
                            ox = 0;
                            oy = -ph - 4 / zm;
                            break;
                        case 'bottom':
                            ox = 0;
                            oy = ph + 4 / zm;
                            break;
                        default:
                            ox = pw + 4 / zm;
                            oy = 0;
                    }
                    if (it._angle) {
                        var cca = Math.cos(it._angle), ssa = Math.sin(it._angle);
                        var rrx = ox * cca - oy * ssa, rry = ox * ssa + oy * cca;
                        ox = rrx;
                        oy = rry;
                    }
                    var px2 = it.x + ox, py2 = it.y + oy;
                    var psc = PIPE_SYS[cn.type] || { col: '#E91E63' };
                    cx.fillStyle = psc.col;
                    cx.beginPath();
                    cx.arc(px2, py2, 4 / zm, 0, Math.PI * 2);
                    cx.fill();
                    cx.strokeStyle = '#fff';
                    cx.lineWidth = 1 / zm;
                    cx.stroke();
                    // Mini label
                    cx.font = 'bold ' + fsPx(3) + 'px JetBrains Mono';
                    cx.fillStyle = psc.col;
                    cx.textAlign = 'center';
                    cx.textBaseline = 'bottom';
                    cx.fillText(cn.type.replace('REF_', ''), px2, py2 - 5 / zm);
                });
            }
        }
        cx.restore();
    });
}
// ─── VRF ITEM SELECTION ───
function findVrfItemAt(p) {
    if (typeof VRF_ITEMS === 'undefined' || !VRF_ITEMS || !VRF_ITEMS.length)
        return null;
    for (var i = VRF_ITEMS.length - 1; i >= 0; i--) {
        var it = VRF_ITEMS[i];
        var pw = mm2px(it.w) / 2 + 10 / zm, ph = mm2px(it.h) / 2 + 10 / zm;
        // Transform click point into item's local coords (undo rotation)
        var lx = p.x - it.x, ly = p.y - it.y;
        if (it._angle) {
            var ca = Math.cos(-it._angle), sa = Math.sin(-it._angle);
            var rx = lx * ca - ly * sa, ry = lx * sa + ly * ca;
            lx = rx;
            ly = ry;
        }
        if (lx >= -pw && lx <= pw && ly >= -ph && ly <= ph)
            return it;
    }
    return null;
}
// ═══════════════════════════════════════════════════════
// VRF CONTEXT MENU FUNCTIONS & CONNECTOR PANEL
// ═══════════════════════════════════════════════════════
function ctxEditVrfElev() {
    hideCtx();
    var it = window._ctxVrfItem;
    if (!it)
        return;
    var cur = it.elev || 0;
    var ne = prompt('Edit Elevation (mm) for ' + it.tag + ' [' + it.lb + ']:\nCurrent: ' + cur + 'mm\n\nCommon:\n  IDU Cassette: 2700-2800mm\n  IDU Hi-Wall: 2200-2400mm\n  IDU Duct: 2900-3100mm\n  IDU Floor: 0-100mm\n  IDU Ceiling: 2800mm\n  ODU Ground: 0mm\n  ODU Roof: varies', cur);
    if (ne === null)
        return;
    ne = parseInt(ne);
    if (isNaN(ne))
        return;
    svU();
    it.elev = ne;
    draw();
    document.getElementById('cMode').textContent = '✓ ' + it.tag + ' elevation → ' + ne + 'mm';
}
function ctxVrfProperties() {
    hideCtx();
    var it = window._ctxVrfItem;
    if (!it)
        return;
    var h = '<div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:100001;background:#fff;border:3px solid #E91E63;border-radius:14px;box-shadow:0 8px 40px rgba(0,0,0,0.35);padding:16px;font-family:Outfit,sans-serif;min-width:400px;max-width:90vw;max-height:80vh;overflow-y:auto" id="vrfPropsModal">';
    h += '<div style="font-weight:800;color:#E91E63;font-size:0.95rem;margin-bottom:10px;border-bottom:2px solid #E91E63;padding-bottom:6px">❄ ' + it.tag + ' — Properties</div>';
    h += '<table style="width:100%;font-size:0.72rem;border-collapse:collapse">';
    var rows = [['Tag', it.tag], ['Model', it.lb || it.model], ['Category', it.cat], ['Type', it.iduType || it.tp],
        ['Capacity', it.cap || '-'], ['HP', it.hp || '-'], ['Weight', it.wt ? it.wt + 'kg' : '-'],
        ['Elevation', it.elev + 'mm'], ['Dimensions', it.w + '×' + (it.h || '-') + 'mm'],
        ['Liquid Pipe', 'ø' + (it.liq || '-') + 'mm OD'], ['Suction Pipe', 'ø' + (it.suc || '-') + 'mm OD'],
        ['Drain Pipe', 'ø' + (it.drn || '-') + 'mm OD'], ['Brand', it.brand || '-']];
    if (it.pwr)
        rows.push(['Power', it.pwr]);
    if (it.esp)
        rows.push(['ESP', it.esp]);
    if (it.ports)
        rows.push(['Ports', it.ports]);
    rows.forEach(function (r, i) {
        h += '<tr style="background:' + (i % 2 ? '#FCE4EC' : '#fff') + '"><td style="padding:4px 8px;font-weight:600;color:#880E4F;border:1px solid #eee">' + r[0] + '</td><td style="padding:4px 8px;border:1px solid #eee">' + r[1] + '</td></tr>';
    });
    h += '</table>';
    h += '<div style="margin-top:12px;text-align:right"><button onclick="document.getElementById(\'vrfPropsModal\').remove()" style="padding:6px 16px;background:#E91E63;color:#fff;border:none;border-radius:5px;cursor:pointer;font-weight:600;font-size:0.75rem;font-family:Outfit">Close</button></div></div>';
    document.body.insertAdjacentHTML('beforeend', h);
}
function ctxVrfRotate() {
    hideCtx();
    var it = window._ctxVrfItem;
    if (!it)
        return;
    svU();
    it._angle = (it._angle || 0) + Math.PI / 2;
    if (it._angle >= Math.PI * 2)
        it._angle = 0;
    draw();
    document.getElementById('cMode').textContent = '↻ Rotated ' + it.tag + ' to ' + Math.round((it._angle || 0) * 180 / Math.PI) + '°';
}
function ctxVrfDelete() {
    hideCtx();
    var it = window._ctxVrfItem;
    if (!it)
        return;
    if (!confirm('Delete ' + it.tag + ' [' + it.lb + ']?'))
        return;
    svU();
    VRF_ITEMS = VRF_ITEMS.filter(function (v) { return v.id !== it.id; });
    selIT = null;
    draw();
    document.getElementById('cMode').textContent = 'Deleted ' + it.tag;
}
function ctxVrfDisconnectPipes() {
    hideCtx();
    var it = window._ctxVrfItem;
    if (!it)
        return;
    var connPipes = PP.filter(function (p) {
        return p._fromVrf === it.id || p._toVrf === it.id ||
            (p.sys === 'REF_L' || p.sys === 'REF_S' || p.sys === 'REF_D') &&
                (Math.sqrt((p.start.x - it.x) ** 2 + (p.start.y - it.y) ** 2) < mm2px(Math.max(it.w, it.h)) ||
                    Math.sqrt((p.end.x - it.x) ** 2 + (p.end.y - it.y) ** 2) < mm2px(Math.max(it.w, it.h)));
    });
    if (!connPipes.length) {
        alert('No ref pipes found near ' + it.tag);
        return;
    }
    if (!confirm('Disconnect ' + connPipes.length + ' refrigerant pipe(s) from ' + it.tag + '?'))
        return;
    svU();
    connPipes.forEach(function (cp) { PP = PP.filter(function (p) { return p.id !== cp.id; }); });
    uSch();
    draw();
    document.getElementById('cMode').textContent = 'Disconnected ' + connPipes.length + ' pipe(s) from ' + it.tag;
}
// ═══ VRF CONNECTOR PANEL (like fixture connector panel) ═══
function ctxOpenVrfConnPanel() {
    hideCtx();
    var it = window._ctxVrfItem;
    if (!it)
        return;
    openVrfConnectorPanel(it);
}
function openVrfConnectorPanel(it) {
    var old = document.getElementById('vrfConnPanel');
    if (old)
        old.remove();
    window._activeVrfPanel = it;
    // Build connector list based on unit type
    var connectors = [];
    if (it.cat === 'vrf_idu') {
        if (it.liq)
            connectors.push({ type: 'REF_L', name: 'Liquid Line', size: it.liq, pos: 'right', elev: it.elev || 2800, dir: 'inlet', icon: '🔵' });
        if (it.suc)
            connectors.push({ type: 'REF_S', name: 'Suction Line', size: it.suc, pos: 'right', elev: it.elev || 2800, dir: 'outlet', icon: '🟣' });
        if (it.drn)
            connectors.push({ type: 'REF_D', name: 'Drain Line', size: it.drn, pos: 'bottom', elev: (it.elev || 2800) - 200, dir: 'outlet', icon: '🟤' });
    }
    else if (it.cat === 'vrf_odu') {
        if (it.liq)
            connectors.push({ type: 'REF_L', name: 'Liquid Line', size: it.liq, pos: 'top', elev: it.elev || 0, dir: 'outlet', icon: '🔵' });
        if (it.suc)
            connectors.push({ type: 'REF_S', name: 'Suction Line', size: it.suc, pos: 'top', elev: it.elev || 0, dir: 'inlet', icon: '🟣' });
    }
    else if (it.cat === 'vrf_fit') {
        // Fittings have various ports
        if (it.liqIn)
            connectors.push({ type: 'REF_L', name: 'Liquid IN', size: it.liqIn, pos: 'left', elev: it.elev || 3200, dir: 'inlet', icon: '🔵' });
        if (it.liqOut)
            connectors.push({ type: 'REF_L', name: 'Liquid OUT', size: it.liqOut || it.liqIn, pos: 'right', elev: it.elev || 3200, dir: 'outlet', icon: '🔵' });
        if (it.sucIn)
            connectors.push({ type: 'REF_S', name: 'Suction IN', size: it.sucIn, pos: 'left', elev: it.elev || 3200, dir: 'inlet', icon: '🟣' });
        if (it.sucOut)
            connectors.push({ type: 'REF_S', name: 'Suction OUT', size: it.sucOut || it.sucIn, pos: 'right', elev: it.elev || 3200, dir: 'outlet', icon: '🟣' });
        if (it.br1)
            connectors.push({ type: 'REF_L', name: 'Branch 1', size: it.br1, pos: 'bottom', elev: it.elev || 3200, dir: 'outlet', icon: '🔵' });
        if (it.br2)
            connectors.push({ type: 'REF_S', name: 'Branch 2', size: it.br2, pos: 'bottom', elev: it.elev || 3200, dir: 'outlet', icon: '🟣' });
    }
    var panel = document.createElement('div');
    panel.id = 'vrfConnPanel';
    panel.style.cssText = 'position:fixed;right:0;top:0;width:380px;height:100vh;background:#fff;border-left:3px solid #E91E63;box-shadow:-6px 0 24px rgba(0,0,0,0.25);z-index:100000;overflow-y:auto;font-family:Outfit,sans-serif;display:flex;flex-direction:column;';
    // Header
    var h = '<div style="background:linear-gradient(135deg,#880E4F,#E91E63);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;flex-shrink:0">';
    h += '<div><div style="font-weight:700;font-size:0.95rem">❄ ' + it.tag + ' Connectors</div>';
    h += '<div style="font-size:0.65rem;opacity:0.9">' + (it.lb || it.model) + ' | ' + (it.cap || '') + ' | EL:' + it.elev + 'mm</div></div>';
    h += '<button onclick="closeVrfConnPanel()" style="background:rgba(255,255,255,0.2);border:none;color:#fff;padding:4px 10px;border-radius:4px;cursor:pointer;font-size:0.8rem;font-weight:700">✕</button></div>';
    // Identity section
    h += '<div style="padding:10px 14px;background:#FCE4EC;border-bottom:1px solid #F8BBD0;flex-shrink:0">';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;font-size:0.68rem">';
    h += '<div style="background:#fff;padding:5px 8px;border-radius:4px;border:1px solid #F8BBD0"><span style="color:#888;font-size:0.55rem;display:block">Category</span><strong>' + (it.cat === 'vrf_idu' ? 'Indoor Unit' : it.cat === 'vrf_odu' ? 'Outdoor Unit' : 'Fitting') + '</strong></div>';
    h += '<div style="background:#fff;padding:5px 8px;border-radius:4px;border:1px solid #F8BBD0"><span style="color:#888;font-size:0.55rem;display:block">Elevation</span><strong style="color:#E65100">' + it.elev + 'mm</strong></div>';
    h += '<div style="background:#fff;padding:5px 8px;border-radius:4px;border:1px solid #F8BBD0"><span style="color:#888;font-size:0.55rem;display:block">Brand</span><strong>' + (it.brand || '-') + '</strong></div>';
    h += '</div>';
    // Edit elevation inline
    h += '<div style="margin-top:8px;display:flex;align-items:center;gap:6px">';
    h += '<span style="font-size:0.62rem;font-weight:600;color:#880E4F">Elevation:</span>';
    h += '<input type="number" id="vrfPanelElev" value="' + it.elev + '" style="width:80px;padding:3px 6px;border:1px solid #E91E63;border-radius:3px;font-size:0.68rem;font-family:Outfit" step="100">';
    h += '<span style="font-size:0.6rem;color:#888">mm</span>';
    h += '<button onclick="applyVrfPanelElev()" style="padding:3px 8px;background:#E91E63;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.6rem;font-weight:600;font-family:Outfit">Apply</button>';
    h += '</div></div>';
    // Connectors header
    h += '<div style="padding:8px 14px;background:#FCE4EC;border-bottom:2px solid #E91E63;position:sticky;top:0;z-index:1">';
    h += '<span style="font-weight:700;font-size:0.8rem;color:#880E4F">🔗 Connectors (' + connectors.length + ')</span>';
    h += '<span style="float:right;font-size:0.55rem;color:#666">Click → Draw Ref Pipe</span></div>';
    // Each connector
    connectors.forEach(function (conn, ci) {
        var pipeSys = PIPE_SYS[conn.type] || { col: '#E91E63' };
        // Check if already connected
        var isConn = _checkVrfConnected(it, conn, ci);
        var statusIcon = isConn ? '✅' : '⚠';
        var statusText = isConn ? 'Connected' : 'Not Connected';
        h += '<div id="vrfConn_' + ci + '" style="margin:6px 10px;border:2px solid ' + (pipeSys.col || '#E91E63') + ';border-radius:8px;overflow:hidden;cursor:pointer;transition:all 0.2s" onmouseover="this.style.boxShadow=\'0 2px 12px rgba(0,0,0,0.2)\'" onmouseout="this.style.boxShadow=\'none\'">';
        // Header
        h += '<div style="background:' + (pipeSys.col) + ';color:#fff;padding:6px 10px;display:flex;justify-content:space-between;align-items:center">';
        h += '<div><span style="font-weight:700;font-size:0.78rem">' + conn.icon + ' ' + conn.type + '</span>';
        h += '<span style="font-size:0.6rem;opacity:0.9;margin-left:6px">' + conn.name + '</span></div>';
        h += '<span style="background:rgba(255,255,255,0.25);padding:2px 6px;border-radius:10px;font-size:0.55rem;font-weight:600">' + statusIcon + ' ' + statusText + '</span></div>';
        // Details grid
        h += '<div style="padding:8px 10px;background:#fff">';
        h += '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;font-size:0.62rem;margin-bottom:6px">';
        h += '<div style="background:#f5f5f5;padding:4px 6px;border-radius:3px"><span style="color:#888;font-size:0.5rem;display:block">Size</span><strong style="color:' + (pipeSys.col) + '">ø' + conn.size + 'mm OD</strong></div>';
        h += '<div style="background:#f5f5f5;padding:4px 6px;border-radius:3px"><span style="color:#888;font-size:0.5rem;display:block">Position</span><strong>' + conn.pos + '</strong></div>';
        h += '<div style="background:#f5f5f5;padding:4px 6px;border-radius:3px"><span style="color:#888;font-size:0.5rem;display:block">Elevation</span><strong style="color:#E65100">' + conn.elev + 'mm</strong></div>';
        h += '</div>';
        // Material info
        h += '<div style="display:flex;gap:4px;font-size:0.58rem;margin-bottom:6px">';
        h += '<span style="background:#EDE7F6;padding:2px 6px;border-radius:3px;color:#6A1B9A;font-weight:600">Copper Tube</span>';
        h += '<span style="background:#E3F2FD;padding:2px 6px;border-radius:3px;color:#1565C0">' + conn.dir.toUpperCase() + '</span>';
        if (pipeSys.runH) {
            h += '<span style="background:#E8F5E9;padding:2px 6px;border-radius:3px;color:#2E7D32">Run @' + pipeSys.runH + 'mm</span>';
        }
        h += '</div>';
        // Notes for drain
        if (conn.type === 'REF_D') {
            h += '<div style="background:#FFF3E0;padding:3px 8px;border-radius:3px;border:1px solid #FFCC80;font-size:0.55rem;color:#E65100;margin-bottom:6px">';
            h += 'ℹ Drain line — 1:100 minimum slope required' + (it._needDrainPump ? ' | ⚠ Drain pump needed' : '') + '</div>';
        }
        // Action buttons
        h += '<div style="display:flex;gap:4px;flex-wrap:wrap">';
        h += '<button onclick="event.stopPropagation();startPipeFromVrfConnector(' + ci + ')" style="flex:1;padding:5px 8px;background:' + (pipeSys.col) + ';color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.62rem;font-weight:700;font-family:Outfit">🔗 Draw Pipe</button>';
        h += '<button onclick="event.stopPropagation();editVrfConnSize(' + ci + ')" style="padding:5px 8px;background:#E65100;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.62rem;font-weight:600;font-family:Outfit">✏ Size</button>';
        h += '<button onclick="event.stopPropagation();autoConnVrfToNearest(' + ci + ')" style="padding:5px 8px;background:#2E7D32;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.62rem;font-weight:600;font-family:Outfit">🎯 Auto</button>';
        h += '</div></div></div>';
    });
    // Bottom quick actions
    h += '<div style="padding:10px 14px;background:#F3E5F5;border-top:2px solid #CE93D8;flex-shrink:0;margin-top:auto">';
    h += '<div style="font-size:0.7rem;font-weight:700;color:#6A1B9A;margin-bottom:6px">Quick Actions</div>';
    h += '<div style="display:flex;gap:4px;flex-wrap:wrap">';
    h += '<button onclick="autoConnAllVrfPipes()" style="flex:1;padding:5px 8px;background:#880E4F;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.6rem;font-weight:700;font-family:Outfit">🎯 Auto-Connect All</button>';
    h += '<button onclick="vrfShowSchedule()" style="padding:5px 8px;background:#6A1B9A;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.6rem;font-weight:600;font-family:Outfit">📋 Schedule</button>';
    h += '<button onclick="closeVrfConnPanel()" style="padding:5px 8px;background:#999;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.6rem;font-weight:600;font-family:Outfit">Close</button>';
    h += '</div></div>';
    panel.innerHTML = h;
    document.body.appendChild(panel);
}
function closeVrfConnPanel() {
    var p = document.getElementById('vrfConnPanel');
    if (p)
        p.remove();
    window._activeVrfPanel = null;
}
function applyVrfPanelElev() {
    var it = window._activeVrfPanel;
    if (!it)
        return;
    var ne = parseInt(document.getElementById('vrfPanelElev').value);
    if (isNaN(ne))
        return;
    svU();
    it.elev = ne;
    draw();
    document.getElementById('cMode').textContent = '✓ ' + it.tag + ' elevation → ' + ne + 'mm';
    // Refresh panel
    openVrfConnectorPanel(it);
}
// Check if VRF connector already has pipe connected
function _checkVrfConnected(it, conn, ci) {
    var pw = mm2px(Math.max(it.w, it.h)) + 20 / zm;
    return PP.some(function (p) {
        return (p.sys === conn.type) && (p._fromVrf === it.id && p._fromConnIdx === ci ||
            Math.sqrt((p.start.x - it.x) ** 2 + (p.start.y - it.y) ** 2) < pw ||
            Math.sqrt((p.end.x - it.x) ** 2 + (p.end.y - it.y) ** 2) < pw);
    });
}
// Get VRF connectors list for a given item
function _getVrfConnectors(it) {
    var c = [];
    if (it.cat === 'vrf_idu') {
        if (it.liq)
            c.push({ type: 'REF_L', name: 'Liquid Line', size: it.liq, pos: 'right', elev: it.elev || 2800, dir: 'inlet' });
        if (it.suc)
            c.push({ type: 'REF_S', name: 'Suction Line', size: it.suc, pos: 'right', elev: it.elev || 2800, dir: 'outlet' });
        if (it.drn)
            c.push({ type: 'REF_D', name: 'Drain Line', size: it.drn, pos: 'bottom', elev: (it.elev || 2800) - 200, dir: 'outlet' });
    }
    else if (it.cat === 'vrf_odu') {
        if (it.liq)
            c.push({ type: 'REF_L', name: 'Liquid Line', size: it.liq, pos: 'top', elev: it.elev || 0, dir: 'outlet' });
        if (it.suc)
            c.push({ type: 'REF_S', name: 'Suction Line', size: it.suc, pos: 'top', elev: it.elev || 0, dir: 'inlet' });
    }
    else if (it.cat === 'vrf_fit') {
        if (it.liqIn)
            c.push({ type: 'REF_L', name: 'Liquid IN', size: it.liqIn, pos: 'left', elev: it.elev || 3200, dir: 'inlet' });
        if (it.liqOut)
            c.push({ type: 'REF_L', name: 'Liquid OUT', size: it.liqOut || it.liqIn, pos: 'right', elev: it.elev || 3200, dir: 'outlet' });
        if (it.sucIn)
            c.push({ type: 'REF_S', name: 'Suction IN', size: it.sucIn, pos: 'left', elev: it.elev || 3200, dir: 'inlet' });
        if (it.sucOut)
            c.push({ type: 'REF_S', name: 'Suction OUT', size: it.sucOut || it.sucIn, pos: 'right', elev: it.elev || 3200, dir: 'outlet' });
        if (it.br1)
            c.push({ type: 'REF_L', name: 'Branch 1', size: it.br1, pos: 'bottom', elev: it.elev || 3200, dir: 'outlet' });
        if (it.br2)
            c.push({ type: 'REF_S', name: 'Branch 2', size: it.br2, pos: 'bottom', elev: it.elev || 3200, dir: 'outlet' });
    }
    return c;
}
// ═══ START PIPE FROM VRF CONNECTOR ═══
function startPipeFromVrfConnector(ci) {
    var it = window._activeVrfPanel;
    if (!it)
        return;
    var connectors = _getVrfConnectors(it);
    if (!connectors[ci])
        return;
    var conn = connectors[ci];
    var pipeSys = PIPE_SYS[conn.type];
    if (!pipeSys)
        return;
    closeVrfConnPanel();
    // Calculate connector world position based on rotation
    var pw = mm2px(it.w) / 2;
    var ph = mm2px(it.h) / 2;
    var ox = 0, oy = 0;
    switch (conn.pos) {
        case 'left':
            ox = -pw - 6 / zm;
            oy = 0;
            break;
        case 'right':
            ox = pw + 6 / zm;
            oy = 0;
            break;
        case 'top':
            ox = 0;
            oy = -ph - 6 / zm;
            break;
        case 'bottom':
            ox = 0;
            oy = ph + 6 / zm;
            break;
        default:
            ox = pw + 6 / zm;
            oy = 0;
    }
    // Apply rotation
    if (it._angle) {
        var ca = Math.cos(it._angle), sa = Math.sin(it._angle);
        var rx = ox * ca - oy * sa, ry = ox * sa + oy * ca;
        ox = rx;
        oy = ry;
    }
    var cpx = it.x + ox, cpy = it.y + oy;
    // Start pipe drawing
    activePipeSys = conn.type;
    showPipeBar(conn.type);
    document.getElementById('pbSize').value = conn.size || 9.52;
    document.getElementById('pbElev').value = conn.elev || pipeSys.runH || 3200;
    pendPipe = {
        id: Date.now(), sys: conn.type, tag: gPTag(conn.type),
        start: { x: cpx, y: cpy }, end: { x: cpx, y: cpy },
        size: conn.size || 9.52, material: 'Cu',
        elev: conn.elev || pipeSys.runH || 3200, slope: 0,
        _fromVrf: it.id, _fromConnIdx: ci
    };
    pipeDrawActive = true;
    document.getElementById('cMode').textContent = 'Drawing ' + conn.type + ' ø' + conn.size + ' [' + conn.name + '] from ' + it.tag + ' — Click points, ESC stop';
}
// Edit VRF connector pipe size
function editVrfConnSize(ci) {
    var it = window._activeVrfPanel;
    if (!it)
        return;
    var connectors = _getVrfConnectors(it);
    if (!connectors[ci])
        return;
    var conn = connectors[ci];
    var curSize = conn.size;
    var cuSizes = conn.type === 'REF_D' ? [20, 25, 32, 40] : [6.35, 9.52, 12.7, 15.88, 19.05, 22.2, 25.4, 28.58, 31.75, 34.9, 38.1, 41.28, 44.45, 50.8, 54];
    var ne = prompt(conn.name + ' pipe size (mm OD):\nCurrent: ø' + curSize + '\n\nCommon copper sizes:\n' + cuSizes.join(', '), curSize);
    if (ne === null)
        return;
    ne = parseFloat(ne);
    if (isNaN(ne) || ne <= 0)
        return;
    svU();
    // Update the item's pipe size
    if (conn.type === 'REF_L') {
        if (conn.name.includes('IN'))
            it.liqIn = ne;
        else if (conn.name.includes('OUT'))
            it.liqOut = ne;
        else if (conn.name.includes('Branch'))
            it.br1 = ne;
        else
            it.liq = ne;
    }
    else if (conn.type === 'REF_S') {
        if (conn.name.includes('IN'))
            it.sucIn = ne;
        else if (conn.name.includes('OUT'))
            it.sucOut = ne;
        else if (conn.name.includes('Branch'))
            it.br2 = ne;
        else
            it.suc = ne;
    }
    else if (conn.type === 'REF_D') {
        it.drn = ne;
    }
    draw();
    openVrfConnectorPanel(it);
}
// Auto-connect VRF item to nearest ref pipe of matching system
function autoConnVrfToNearest(ci) {
    var it = window._activeVrfPanel;
    if (!it)
        return;
    var connectors = _getVrfConnectors(it);
    if (!connectors[ci])
        return;
    var conn = connectors[ci];
    // Find nearest existing pipe of same system
    var bestPipe = null, bestDist = 999999;
    PP.forEach(function (p) {
        if (p.sys !== conn.type)
            return;
        var mx = (p.start.x + p.end.x) / 2, my = (p.start.y + p.end.y) / 2;
        var d = Math.sqrt((mx - it.x) ** 2 + (my - it.y) ** 2);
        if (d < bestDist) {
            bestDist = d;
            bestPipe = p;
        }
    });
    if (!bestPipe) {
        alert('No ' + conn.type + ' pipe found on drawing. Draw one first.');
        return;
    }
    closeVrfConnPanel();
    svU();
    // Calculate connector position
    var pw = mm2px(it.w) / 2, ph = mm2px(it.h) / 2;
    var ox = 0, oy = 0;
    switch (conn.pos) {
        case 'left':
            ox = -pw - 6 / zm;
            oy = 0;
            break;
        case 'right':
            ox = pw + 6 / zm;
            oy = 0;
            break;
        case 'top':
            ox = 0;
            oy = -ph - 6 / zm;
            break;
        case 'bottom':
            ox = 0;
            oy = ph + 6 / zm;
            break;
        default:
            ox = pw + 6 / zm;
            oy = 0;
    }
    if (it._angle) {
        var ca = Math.cos(it._angle), sa = Math.sin(it._angle);
        var rx = ox * ca - oy * sa, ry = ox * sa + oy * ca;
        ox = rx;
        oy = ry;
    }
    var cpx = it.x + ox, cpy = it.y + oy;
    // Find closest point on the best pipe
    var dx = bestPipe.end.x - bestPipe.start.x, dy = bestPipe.end.y - bestPipe.start.y;
    var lsq = dx * dx + dy * dy;
    var t = lsq > 0 ? Math.max(0, Math.min(1, ((cpx - bestPipe.start.x) * dx + (cpy - bestPipe.start.y) * dy) / lsq)) : 0;
    var px = bestPipe.start.x + t * dx, py = bestPipe.start.y + t * dy;
    // Create connecting pipe
    var newPipe = {
        id: Date.now(), sys: conn.type, tag: gPTag(conn.type),
        start: { x: cpx, y: cpy }, end: { x: px, y: py },
        size: conn.size, material: 'Cu',
        elev: conn.elev, slope: 0,
        _fromVrf: it.id, _fromConnIdx: ci
    };
    PP.push(newPipe);
    uSch();
    draw();
    document.getElementById('cMode').textContent = '✓ Auto-connected ' + conn.name + ' ø' + conn.size + ' from ' + it.tag + ' to nearest ' + conn.type + ' pipe';
}
// Auto-connect ALL connectors of a VRF item
function autoConnAllVrfPipes() {
    var it = window._activeVrfPanel;
    if (!it)
        return;
    var connectors = _getVrfConnectors(it);
    if (!connectors.length) {
        alert('No connectors on ' + it.tag);
        return;
    }
    closeVrfConnPanel();
    svU();
    var count = 0;
    connectors.forEach(function (conn, ci) {
        // Skip if already connected
        if (_checkVrfConnected(it, conn, ci))
            return;
        var bestPipe = null, bestDist = 999999;
        PP.forEach(function (p) {
            if (p.sys !== conn.type)
                return;
            var mx = (p.start.x + p.end.x) / 2, my = (p.start.y + p.end.y) / 2;
            var d = Math.sqrt((mx - it.x) ** 2 + (my - it.y) ** 2);
            if (d < bestDist) {
                bestDist = d;
                bestPipe = p;
            }
        });
        if (!bestPipe)
            return;
        var pw = mm2px(it.w) / 2, ph = mm2px(it.h) / 2;
        var ox = 0, oy = 0;
        switch (conn.pos) {
            case 'left':
                ox = -pw - 6 / zm;
                oy = 0;
                break;
            case 'right':
                ox = pw + 6 / zm;
                oy = 0;
                break;
            case 'top':
                ox = 0;
                oy = -ph - 6 / zm;
                break;
            case 'bottom':
                ox = 0;
                oy = ph + 6 / zm;
                break;
            default:
                ox = pw + 6 / zm;
                oy = 0;
        }
        if (it._angle) {
            var ca = Math.cos(it._angle), sa = Math.sin(it._angle);
            var rx = ox * ca - oy * sa, ry = ox * sa + oy * ca;
            ox = rx;
            oy = ry;
        }
        var cpx = it.x + ox, cpy = it.y + oy;
        var dx = bestPipe.end.x - bestPipe.start.x, dy = bestPipe.end.y - bestPipe.start.y;
        var lsq = dx * dx + dy * dy;
        var t = lsq > 0 ? Math.max(0, Math.min(1, ((cpx - bestPipe.start.x) * dx + (cpy - bestPipe.start.y) * dy) / lsq)) : 0;
        var px = bestPipe.start.x + t * dx, py = bestPipe.start.y + t * dy;
        PP.push({
            id: Date.now() + ci, sys: conn.type, tag: gPTag(conn.type),
            start: { x: cpx, y: cpy }, end: { x: px, y: py },
            size: conn.size, material: 'Cu',
            elev: conn.elev, slope: 0,
            _fromVrf: it.id, _fromConnIdx: ci
        });
        count++;
    });
    uSch();
    draw();
    document.getElementById('cMode').textContent = '✓ Auto-connected ' + count + ' pipe(s) from ' + it.tag;
}
// ═══ DOUBLE-CLICK ON VRF ITEM → OPEN CONNECTOR PANEL ═══
var _origVrfDbl = null;
cv.addEventListener('dblclick', function (e) {
    if (typeof VRF_ITEMS === 'undefined' || !VRF_ITEMS)
        return;
    var p = gP(e);
    var vrfHit = findVrfItemAt(p);
    if (vrfHit) {
        e.stopPropagation();
        window._ctxVrfItem = vrfHit;
        openVrfConnectorPanel(vrfHit);
    }
});
// ─── VRF SCHEDULE ───
function vrfShowSchedule() {
    if (!VRF_ITEMS.length) {
        alert('No VRF equipment placed on drawing.');
        return;
    }
    var h = '<div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:10001;background:#fff;border:3px solid #880E4F;border-radius:14px;box-shadow:0 8px 40px rgba(0,0,0,0.35);padding:16px;font-family:Outfit,sans-serif;min-width:800px;max-width:95vw;max-height:90vh;overflow-y:auto" id="vrfSchModal">';
    h += '<div style="font-weight:800;color:#880E4F;font-size:0.95rem;margin-bottom:12px;border-bottom:2px solid #E91E63;padding-bottom:8px">❄ VRV/VRF Equipment Schedule</div>';
    // IDU Table
    var idus = VRF_ITEMS.filter(function (it) { return it.cat === 'vrf_idu'; });
    if (idus.length) {
        h += '<div style="font-weight:700;color:#AD1457;margin:8px 0 4px;font-size:0.8rem">Indoor Units (' + idus.length + ')</div>';
        h += '<table style="width:100%;border-collapse:collapse;font-size:0.6rem"><thead style="background:#E91E63;color:#fff"><tr><th style="padding:4px">Tag</th><th>Brand</th><th>Model</th><th>Type</th><th>Capacity</th><th>HP</th><th>W×D (mm)</th><th>Elev(mm)</th><th>Wt(kg)</th><th>Liq ø</th><th>Suc ø</th><th>Drain ø</th><th>Drain Pump</th></tr></thead><tbody>';
        idus.forEach(function (it) {
            h += '<tr style="border-bottom:1px solid #eee"><td style="padding:3px;font-weight:700">' + it.tag + '</td><td>' + it.brand + '</td><td>' + it.model + '</td><td>' + it.iduType + '</td><td>' + it.cap + '</td><td>' + it.hp + '</td><td>' + it.w + '×' + it.h + '</td><td style="color:#0D47A1;font-weight:700">' + (it.elev || 0) + '</td><td>' + (it.wt || '-') + '</td><td style="color:#E91E63;font-weight:700">' + it.liq + '</td><td style="color:#9C27B0;font-weight:700">' + it.suc + '</td><td style="color:#795548">' + it.drn + '</td><td>' + (it._needDrainPump ? '<span style="color:#FF6F00;font-weight:700">Yes</span>' : 'No') + '</td></tr>';
        });
        h += '</tbody></table>';
    }
    // ODU Table
    var odus = VRF_ITEMS.filter(function (it) { return it.cat === 'vrf_odu'; });
    if (odus.length) {
        h += '<div style="font-weight:700;color:#4A148C;margin:12px 0 4px;font-size:0.8rem">Outdoor Units (' + odus.length + ')</div>';
        h += '<table style="width:100%;border-collapse:collapse;font-size:0.6rem"><thead style="background:#7B1FA2;color:#fff"><tr><th style="padding:4px">Tag</th><th>Brand</th><th>Model</th><th>Capacity</th><th>HP</th><th>W×D (mm)</th><th>Wt(kg)</th><th>Liq ø</th><th>Suc ø</th><th>Power</th></tr></thead><tbody>';
        odus.forEach(function (it) {
            h += '<tr style="border-bottom:1px solid #eee"><td style="padding:3px;font-weight:700">' + it.tag + '</td><td>' + it.brand + '</td><td>' + it.model + '</td><td>' + it.cap + '</td><td>' + it.hp + '</td><td>' + it.w + '×' + it.h + '</td><td>' + it.wt + '</td><td style="color:#E91E63;font-weight:700">' + it.liq + '</td><td style="color:#9C27B0;font-weight:700">' + it.suc + '</td><td>' + (it.pwr || '3Ph') + '</td></tr>';
        });
        h += '</tbody></table>';
    }
    // Fittings Table
    var fits = VRF_ITEMS.filter(function (it) { return it.cat === 'vrf_fit'; });
    if (fits.length) {
        h += '<div style="font-weight:700;color:#E65100;margin:12px 0 4px;font-size:0.8rem">Fittings & Accessories (' + fits.length + ')</div>';
        h += '<table style="width:100%;border-collapse:collapse;font-size:0.6rem"><thead style="background:#FF6F00;color:#fff"><tr><th style="padding:4px">Tag</th><th>Brand</th><th>Model</th><th>Type</th><th>Ports</th><th>Details</th></tr></thead><tbody>';
        fits.forEach(function (it) {
            var details = '';
            if (it.main)
                details = 'Main: ' + it.main + ' | Br: ' + (it.br1 || '');
            else if (it.liqIn)
                details = 'In: LQ ø' + it.liqIn + ' SC ø' + it.sucIn + ' | Out: LQ ø' + it.liqOut + ' SC ø' + it.sucOut;
            else if (it.pipe)
                details = 'Pipe: ' + it.pipe;
            else if (it.lift)
                details = 'Lift: ' + it.lift + ' | Flow: ' + it.flow;
            h += '<tr style="border-bottom:1px solid #eee"><td style="padding:3px;font-weight:700">' + it.tag + '</td><td>' + (it.brand || '-') + '</td><td>' + it.model + '</td><td>' + it.fitName + '</td><td>' + (it.ports || '-') + '</td><td>' + details + '</td></tr>';
        });
        h += '</tbody></table>';
    }
    // Summary
    var totalHP = odus.reduce(function (s, o) { return s + (o.hp || 0); }, 0);
    var totalCap = odus.reduce(function (s, o) { return s + parseFloat(o.cap) || 0; }, 0);
    h += '<div style="margin-top:12px;padding:8px;background:#FCE4EC;border-radius:6px;font-size:0.65rem">';
    h += '<strong>Summary:</strong> IDUs: ' + idus.length + ' | ODUs: ' + odus.length + ' (' + totalHP + 'HP / ' + totalCap.toFixed(1) + 'kW) | Fittings: ' + fits.length;
    h += ' | Drain Pumps Required: ' + idus.filter(function (i) { return i._needDrainPump; }).length;
    h += '</div>';
    h += '<div style="text-align:right;margin-top:12px"><button onclick="document.getElementById(\'vrfSchModal\').remove()" style="padding:6px 16px;background:#eee;border:none;border-radius:5px;cursor:pointer;font-weight:600;font-size:0.75rem">Close</button></div></div>';
    var existing = document.getElementById('vrfSchModal');
    if (existing)
        existing.remove();
    document.body.insertAdjacentHTML('beforeend', h);
}
// ─── VRF PIPE REFERENCE TABLE ───
function vrfShowPipeRef() {
    var h = '<div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:10001;background:#fff;border:3px solid #E65100;border-radius:14px;box-shadow:0 8px 40px rgba(0,0,0,0.35);padding:16px;font-family:Outfit,sans-serif;min-width:650px;max-width:95vw;max-height:90vh;overflow-y:auto" id="vrfPipeRefModal">';
    h += '<div style="font-weight:800;color:#E65100;font-size:0.95rem;margin-bottom:12px;border-bottom:2px solid #FF6F00;padding-bottom:8px">📏 VRV/VRF Refrigerant Pipe Size Reference — Copper Tube OD (mm)</div>';
    // Pipe table
    h += '<table style="width:100%;border-collapse:collapse;font-size:0.65rem"><thead style="background:#E65100;color:#fff"><tr><th style="padding:5px">Capacity</th><th>Liquid Pipe ø (mm)</th><th>Suction/Gas Pipe ø (mm)</th><th>Visual</th></tr></thead><tbody>';
    VRF_REF_PIPE_TABLE.forEach(function (r, i) {
        var bg = i % 2 === 0 ? '#fff' : '#FFF3E0';
        var liqW = Math.max(2, r.liq / 3);
        var sucW = Math.max(3, r.suc / 3);
        h += '<tr style="background:' + bg + ';border-bottom:1px solid #eee"><td style="padding:4px;font-weight:600">' + r.capacity + '</td>';
        h += '<td style="color:#E91E63;font-weight:700">ø ' + r.liq + '</td>';
        h += '<td style="color:#9C27B0;font-weight:700">ø ' + r.suc + '</td>';
        h += '<td><span style="display:inline-block;width:' + liqW + 'px;height:6px;background:#E91E63;border-radius:3px;margin-right:4px" title="Liquid"></span>';
        h += '<span style="display:inline-block;width:' + sucW + 'px;height:6px;background:#9C27B0;border-radius:3px" title="Suction"></span></td></tr>';
    });
    h += '</tbody></table>';
    // Drain sizes
    h += '<div style="margin-top:12px;font-weight:700;color:#795548;font-size:0.8rem">Drain Pipe Sizes</div>';
    h += '<table style="width:100%;border-collapse:collapse;font-size:0.65rem;margin-top:4px"><thead style="background:#795548;color:#fff"><tr><th style="padding:4px">Application</th><th>Available Sizes (mm)</th></tr></thead><tbody>';
    VRF_DRAIN_SIZES.forEach(function (d) {
        h += '<tr><td style="padding:3px;font-weight:600">' + d.type + '</td><td>' + d.sizes.map(function (s) { return 'ø' + s; }).join(', ') + '</td></tr>';
    });
    h += '</tbody></table>';
    // Pipe color legend
    h += '<div style="margin-top:10px;padding:8px;background:#ECEFF1;border-radius:6px;font-size:0.6rem;display:flex;gap:15px;flex-wrap:wrap">';
    h += '<span><span style="display:inline-block;width:20px;height:4px;background:#E91E63;border-radius:2px;vertical-align:middle"></span> Liquid (Hot Pink)</span>';
    h += '<span><span style="display:inline-block;width:20px;height:4px;background:#9C27B0;border-radius:2px;vertical-align:middle"></span> Suction/Gas (Purple)</span>';
    h += '<span><span style="display:inline-block;width:20px;height:4px;background:#795548;border-radius:2px;vertical-align:middle;border:1px dashed #795548"></span> Drain (Brown Dashed)</span>';
    h += '</div>';
    h += '<div style="margin-top:8px;font-size:0.55rem;color:#999">Reference: Daikin VRV IV/V series. Verify with manufacturer for specific system configurations. Pipe sizes are OD in mm (copper).</div>';
    h += '<div style="text-align:right;margin-top:12px"><button onclick="document.getElementById(\'vrfPipeRefModal\').remove()" style="padding:6px 16px;background:#eee;border:none;border-radius:5px;cursor:pointer;font-weight:600;font-size:0.75rem">Close</button></div></div>';
    var existing = document.getElementById('vrfPipeRefModal');
    if (existing)
        existing.remove();
    document.body.insertAdjacentHTML('beforeend', h);
}
// ─── VRF SAVE/LOAD ───
function vrfSerialize() { return JSON.stringify({ items: VRF_ITEMS, iduC: vrfIduCounter, oduC: vrfOduCounter, fitC: vrfFitCounter }); }
function vrfDeserialize(d) { if (!d)
    return; try {
    var o = JSON.parse(d);
    VRF_ITEMS = o.items || [];
    vrfIduCounter = o.iduC || 1;
    vrfOduCounter = o.oduC || 1;
    vrfFitCounter = o.fitC || 1;
}
catch (e) {
    console.warn('VRF data could not be loaded:', e.message);
} }
// Plumbing fixtures with plan & elevation symbols and connectors
const PLUMB_FIX = {
    // WATER CLOSETS
    WC: { name: 'Water Closet', cat: 'Sanitary',
        variants: ['EWC Floor Mount', 'EWC Wall Hung', 'Indian/Squatting', 'Concealed Cistern', 'Smart/Bidet WC'],
        fu: 6, flow: 1.6, elev_mm: 400, rough_in: 300,
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 200, valve: 'angle' },
            { type: 'FLS', pos: 'back', size: 15, elev: 200, valve: 'concealed' },
            { type: 'SOL', pos: 'bottom', size: 100, elev: 0, note: 'Soil only (100mm)' }
        ],
        _rules: { outlet: ['SOL'], inlet: ['CWS', 'FLS'], noConnect: ['FWS', 'HWS', 'WST', 'DRN'] }, minPressure: 100,
        plan: { w: 40, h: 55 }, elev: { w: 45, h: 60 }, col: '#E8F5E9', sym: 'WC' },
    // WASH BASINS
    WB: { name: 'Wash Basin', cat: 'Sanitary',
        variants: ['Wall Mount', 'Pedestal', 'Counter Top', 'Under Mount', 'Corner', 'Semi-Pedestal', 'Vanity'],
        fu: 1, flow: 0.15, elev_mm: 750, rough_in: 550,
        connectors: [
            { type: 'CWS', pos: 'left', size: 15, elev: 550, valve: 'angle', flex: true },
            { type: 'HWS', pos: 'right', size: 15, elev: 550, valve: 'angle', flex: true },
            { type: 'WST', pos: 'bottom', size: 32, elev: 450, trap: 'bottle' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS', 'HWS'], noConnect: ['SOL', 'FWS', 'FLS'] }, minPressure: 100,
        plan: { w: 45, h: 35 }, elev: { w: 50, h: 40 }, col: '#E3F2FD', sym: 'WB' },
    // KITCHEN SINKS
    SK: { name: 'Kitchen Sink', cat: 'Sanitary',
        variants: ['Single Bowl', 'Double Bowl', '1.5 Bowl', 'With Drainboard', 'Undermount', 'Farmhouse/Belfast'],
        fu: 3, flow: 0.3, elev_mm: 850, rough_in: 550,
        connectors: [
            { type: 'CWS', pos: 'left', size: 15, elev: 550, valve: 'angle', flex: true },
            { type: 'HWS', pos: 'right', size: 15, elev: 550, valve: 'angle', flex: true },
            { type: 'WST', pos: 'bottom', size: 40, elev: 0, trap: 'bottle' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS', 'HWS'], noConnect: ['SOL', 'FWS', 'FLS'] }, minPressure: 100,
        plan: { w: 60, h: 45 }, elev: { w: 65, h: 35 }, col: '#FFF3E0', sym: 'SK' },
    // SHOWERS
    SH: { name: 'Shower', cat: 'Sanitary',
        variants: ['Wall Mixer', 'Rain Shower 200mm', 'Rain Shower 300mm', 'Hand Shower', 'Thermostatic Mixer', 'Shower Panel', 'Diverter Set', 'Concealed Mixer', 'High Flow Rain 400mm', 'Body Jet System', 'Steam Shower'],
        fu: 2, flow: 0.2, elev_mm: 2100, rough_in: 1000,
        _variantData: {
            'Wall Mixer': { flow: 0.15, pressure: 100, fu: 2, size: 15, note: 'Standard wall mixer' },
            'Rain Shower 200mm': { flow: 0.2, pressure: 150, fu: 2, size: 15, note: 'Standard rain head' },
            'Rain Shower 300mm': { flow: 0.33, pressure: 200, fu: 3, size: 20, note: 'Large rain head - check pressure' },
            'Hand Shower': { flow: 0.12, pressure: 100, fu: 1.5, size: 15, note: 'Low flow hand shower' },
            'Thermostatic Mixer': { flow: 0.2, pressure: 150, fu: 2, size: 15, note: 'TMV with anti-scald' },
            'Shower Panel': { flow: 0.4, pressure: 250, fu: 4, size: 20, note: 'Multi-function panel - booster may be needed' },
            'Diverter Set': { flow: 0.25, pressure: 150, fu: 2.5, size: 15, note: 'Diverter with overhead + hand' },
            'Concealed Mixer': { flow: 0.2, pressure: 150, fu: 2, size: 15, note: 'Concealed in-wall mixer' },
            'High Flow Rain 400mm': { flow: 0.5, pressure: 300, fu: 5, size: 25, note: 'HIGH FLOW - Booster pump required' },
            'Body Jet System': { flow: 0.6, pressure: 350, fu: 6, size: 25, note: 'HIGH FLOW - Booster pump required' },
            'Steam Shower': { flow: 0.15, pressure: 200, fu: 2, size: 15, note: 'With steam generator - electrical req' }
        },
        connectors: [
            { type: 'CWS', pos: 'left', size: 15, elev: 1000, valve: 'concealed' },
            { type: 'HWS', pos: 'right', size: 15, elev: 1000, valve: 'concealed' },
            { type: 'WST', pos: 'bottom', size: 50, elev: 0 }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS', 'HWS'], noConnect: ['SOL', 'FWS', 'FLS'] }, minPressure: 150,
        plan: { w: 90, h: 90 }, elev: { w: 30, h: 120 }, col: '#E8EAF6', sym: 'SH' },
    // BATH TUBS
    BT: { name: 'Bath Tub', cat: 'Sanitary',
        variants: ['Standard', 'Freestanding', 'Corner', 'Whirlpool', 'Jacuzzi', 'Drop-In'],
        fu: 4, flow: 0.3, elev_mm: 550, rough_in: 400,
        connectors: [
            { type: 'CWS', pos: 'end', size: 15, elev: 400, valve: 'mixer', flex: true },
            { type: 'HWS', pos: 'end', size: 15, elev: 400, valve: 'mixer', flex: true },
            { type: 'WST', pos: 'bottom', size: 40, elev: 0, trap: 'p-trap' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS', 'HWS'], noConnect: ['SOL', 'FWS', 'FLS'] }, minPressure: 100,
        plan: { w: 170, h: 70 }, elev: { w: 170, h: 55 }, col: '#FCE4EC', sym: 'BT' },
    // FLOOR TRAPS
    FT: { name: 'Floor Trap', cat: 'Drainage',
        variants: ['Nahni Trap 1-Way Inlet', 'Nahni Trap 2-Way Inlet', 'Nahni Trap 3-Way Inlet', 'Nahni Trap 4-Way Inlet', 'Gully Trap (Deep Seal)'],
        fu: 0, flow: 0, elev_mm: 0, rough_in: 0,
        _rules: { outlet: ['WST'], inlet: ['WST'], noConnect: ['CWS', 'HWS', 'FWS', 'SOL'] },
        connectors: [
            { type: 'WST', pos: 'left', size: 50, elev: 0, note: 'Inlet 1 (50mm waste)' },
            { type: 'WST', pos: 'right', size: 50, elev: 0, note: 'Inlet 2 (2-way+)' },
            { type: 'WST', pos: 'top', size: 50, elev: 0, note: 'Inlet 3 (3-way+)' },
            { type: 'WST', pos: 'back', size: 50, elev: 0, note: 'Inlet 4 (4-way)' },
            { type: 'WST', pos: 'bottom', size: 75, elev: -100, note: 'Outlet to waste stack (75mm)' }
        ],
        plan: { w: 20, h: 20 }, elev: { w: 20, h: 25 }, col: '#EFEBE9', sym: 'FT' },
    // GEYSERS / WATER HEATERS
    GY: { name: 'Geyser/Water Heater', cat: 'Equipment',
        variants: ['Instant Gas', 'Instant Electric', 'Storage 6L', 'Storage 10L', 'Storage 15L', 'Storage 25L', 'Storage 50L', 'Storage 100L', 'Storage 200L', 'Heat Pump', 'Solar+Electric'],
        fu: 0, flow: 0, elev_mm: 1800, rough_in: 1800,
        _rules: { outlet: ['HWS'], inlet: ['CWS'], noConnect: ['SOL', 'FWS', 'WST'] },
        connectors: [
            { type: 'CWS', pos: 'right', size: 15, elev: 1800, valve: 'ball' },
            { type: 'HWS', pos: 'left', size: 15, elev: 1750, valve: 'ball' }
        ],
        plan: { w: 40, h: 40 }, elev: { w: 35, h: 50 }, col: '#FFF9C4', sym: 'GY' },
    // TAPS / FAUCETS
    TAP: { name: 'Tap/Faucet', cat: 'Fixture',
        variants: ['Bib Tap', 'Pillar Tap', 'Mixer Tap', 'Sensor Tap', 'Long Body Bib', 'Short Body', 'Wall Mixer', 'Single Lever', 'Dual Handle'],
        fu: 0.5, flow: 0.1, elev_mm: 1000, rough_in: 750, minPressure: 70,
        _rules: { outlet: [], inlet: ['CWS'], noConnect: ['SOL', 'FWS', 'FLS'] },
        connectors: [
            { type: 'CWS', pos: 'bottom', size: 15, elev: 750, valve: 'angle', flex: true }
        ],
        plan: { w: 15, h: 15 }, elev: { w: 20, h: 25 }, col: '#E0F7FA', sym: 'T' },
    // ABLUTION TAP
    ABL: { name: 'Ablution Tap', cat: 'Fixture',
        variants: ['Wall Mount Bib Tap', 'Wall Mount Mixer', 'Pillar Tap', 'Long Body Bib', 'Push Self-Closing', 'Sensor Auto', 'With Hose'],
        fu: 1, flow: 0.15, elev_mm: 600, rough_in: 600, minPressure: 70,
        _rules: { outlet: [], inlet: ['CWS'], noConnect: ['SOL', 'FWS', 'FLS', 'HWS'] },
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 600, valve: 'angle', flex: true, note: 'CWS @ 600mm AFF' }
        ],
        plan: { w: 20, h: 20 }, elev: { w: 25, h: 30 }, col: '#E8F5E9', sym: 'AB' },
    // ABLUTION AREA MIXER (Hot+Cold)
    ABLM: { name: 'Ablution Mixer Tap', cat: 'Fixture',
        variants: ['Wall Mount Mixer', 'Deck Mount Mixer', 'Thermostatic Mixer', 'With Hand Shower'],
        fu: 1.5, flow: 0.2, elev_mm: 600, rough_in: 600, minPressure: 100,
        _rules: { outlet: [], inlet: ['CWS', 'HWS'], noConnect: ['SOL', 'FWS', 'FLS'] },
        connectors: [
            { type: 'CWS', pos: 'left', size: 15, elev: 600, valve: 'angle', flex: true, note: 'CWS @ 600mm' },
            { type: 'HWS', pos: 'right', size: 15, elev: 600, valve: 'angle', flex: true, note: 'HWS @ 600mm' }
        ],
        plan: { w: 25, h: 20 }, elev: { w: 30, h: 30 }, col: '#C8E6C9', sym: 'AM' },
    // URINALS
    UR: { name: 'Urinal', cat: 'Sanitary',
        variants: ['Wall Hung Standard', 'Wall Hung Flat Back', 'Wall Hung Washout', 'Wall Hung Siphonic', 'Stall/Floor Mount', 'Trough (Multi-User)', 'Waterless/Eco', 'Sensor Flush Auto', 'Manual Flush Button', 'Concealed Trap', 'With Partition'],
        fu: 2, flow: 0.15, elev_mm: 600, rough_in: 600,
        connectors: [
            { type: 'FLS', pos: 'top', size: 15, elev: 1100, valve: 'concealed', note: 'Flush valve @ 1100mm' },
            { type: 'CWS', pos: 'top', size: 15, elev: 1100, valve: 'concealed', note: 'Alt: CWS if no FLS' },
            { type: 'SOL', pos: 'bottom', size: 50, elev: 0, trap: 'p-trap', note: '50mm to Soil stack only' }
        ],
        _rules: { outlet: ['SOL'], inlet: ['FLS', 'CWS'], noConnect: ['FWS', 'HWS', 'WST'] }, minPressure: 100,
        plan: { w: 35, h: 30 }, elev: { w: 35, h: 50 }, col: '#F3E5F5', sym: 'UR' },
    // BIDETS
    BDT: { name: 'Bidet', cat: 'Sanitary',
        variants: ['Floor Mount', 'Wall Hung', 'Bidet Spray', 'Health Faucet'],
        fu: 1, flow: 0.1, elev_mm: 400, rough_in: 300, minPressure: 100,
        _rules: { outlet: ['WST'], inlet: ['CWS', 'HWS'], noConnect: ['SOL', 'FWS', 'FLS'] },
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 300, valve: 'angle', flex: true },
            { type: 'HWS', pos: 'back', size: 15, elev: 300, valve: 'angle', flex: true },
            { type: 'WST', pos: 'bottom', size: 32, elev: 0 }
        ],
        plan: { w: 38, h: 55 }, elev: { w: 40, h: 40 }, col: '#E8F5E9', sym: 'BD' },
    // WASHING MACHINE
    WM: { name: 'Washing Machine', cat: 'Equipment',
        variants: ['Front Load', 'Top Load', 'Washer-Dryer Combo'],
        fu: 3, flow: 0.2, elev_mm: 0, rough_in: 750, minPressure: 100,
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS', 'FLS', 'HWS'] },
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 750, valve: 'ball' },
            { type: 'WST', pos: 'back', size: 32, elev: 0 }
        ],
        plan: { w: 60, h: 60 }, elev: { w: 60, h: 85 }, col: '#E1F5FE', sym: 'WM' },
    // DISHWASHER
    DW: { name: 'Dishwasher', cat: 'Equipment',
        variants: ['Built-In', 'Freestanding', 'Countertop', 'Drawer'],
        fu: 2, flow: 0.15, elev_mm: 0, rough_in: 500, minPressure: 100,
        _rules: { outlet: ['WST'], inlet: ['CWS', 'HWS'], noConnect: ['SOL', 'FWS', 'FLS'] },
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 500, valve: 'ball' },
            { type: 'HWS', pos: 'back', size: 15, elev: 500, valve: 'ball' },
            { type: 'WST', pos: 'back', size: 32, elev: 0 }
        ],
        plan: { w: 60, h: 60 }, elev: { w: 60, h: 85 }, col: '#E0F2F1', sym: 'DW' },
    // CLEANOUT
    CO: { name: 'Cleanout', cat: 'Drainage',
        variants: ['Floor CO', 'Wall CO', 'Deck CO', 'Plug Type', 'Screw Cap'],
        fu: 0, flow: 0, elev_mm: 0, rough_in: 0,
        _rules: { outlet: ['SOL', 'WST'], inlet: ['SOL', 'WST'], noConnect: ['CWS', 'HWS', 'FWS'] },
        connectors: [{ type: 'SOL', pos: 'inline', size: 100, elev: 0 }],
        plan: { w: 15, h: 15 }, elev: { w: 15, h: 15 }, col: '#D7CCC8', sym: 'CO' },
    // DRINKING FOUNTAIN
    DF: { name: 'Drinking Fountain', cat: 'Fixture',
        variants: ['Wall Mount', 'Floor Stand', 'Bottle Filler', 'ADA Compliant'],
        fu: 0.5, flow: 0.1, elev_mm: 900, rough_in: 600, minPressure: 100,
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS', 'FLS', 'HWS'] },
        connectors: [
            { type: 'CWS', pos: 'bottom', size: 15, elev: 600, valve: 'ball' },
            { type: 'WST', pos: 'bottom', size: 32, elev: 0 }
        ],
        plan: { w: 30, h: 25 }, elev: { w: 30, h: 40 }, col: '#B3E5FC', sym: 'DF' },
    // HOSE BIB
    HB: { name: 'Hose Bib/Garden Tap', cat: 'Fixture',
        variants: ['Standard', 'Frost Free', 'Vacuum Breaker', 'Key Operated'],
        fu: 1, flow: 0.2, elev_mm: 600, rough_in: 600, minPressure: 100,
        _rules: { outlet: [], inlet: ['CWS'], noConnect: ['SOL', 'FWS', 'FLS', 'HWS', 'WST'] },
        connectors: [
            { type: 'CWS', pos: 'back', size: 20, elev: 600, valve: 'gate' }
        ],
        plan: { w: 15, h: 15 }, elev: { w: 20, h: 20 }, col: '#C8E6C9', sym: 'HB' },
    // ROOF DRAIN
    RD: { name: 'Roof Drain', cat: 'Drainage',
        variants: ['Flat Roof', 'Dome', 'Scupper', 'Siphonic', 'Overflow'],
        fu: 0, flow: 0, elev_mm: 0, rough_in: 0,
        _rules: { outlet: ['RWP'], inlet: [], noConnect: ['CWS', 'HWS', 'FWS', 'SOL', 'WST'] },
        connectors: [{ type: 'RWP', pos: 'bottom', size: 100, elev: 0 }],
        plan: { w: 20, h: 20 }, elev: { w: 20, h: 20 }, col: '#B2EBF2', sym: 'RD' },
    // INSPECTION CHAMBER
    IC: { name: 'Inspection Chamber', cat: 'Drainage',
        variants: ['300mm', '450mm', '600mm', '900mm', 'Manhole'],
        fu: 0, flow: 0, elev_mm: 0, rough_in: 0,
        _rules: { outlet: ['SOL', 'DRN'], inlet: ['SOL', 'WST', 'DRN'], noConnect: ['CWS', 'HWS', 'FWS'] },
        connectors: [{ type: 'SOL', pos: 'side', size: 100, elev: 0 }, { type: 'DRN', pos: 'bottom', size: 150, elev: -500 }],
        plan: { w: 35, h: 35 }, elev: { w: 35, h: 50 }, col: '#D7CCC8', sym: 'IC' },
    // ============ COMMERCIAL KITCHEN EQUIPMENT ============
    // COMMERCIAL DISHWASHER
    CDW: { name: 'Commercial Dishwasher', cat: 'Kitchen Equipment',
        variants: ['Under Counter', 'Hood Type', 'Conveyor Type', 'Flight Type', 'Glass Washer', 'Pot Washer'],
        fu: 4, flow: 0.4, elev_mm: 0, rough_in: 500,
        connectors: [
            { type: 'CWS', pos: 'back', size: 20, elev: 500, valve: 'ball', note: 'CWS inlet 20mm' },
            { type: 'HWS', pos: 'back', size: 20, elev: 500, valve: 'ball', note: 'HWS inlet 60°C min' },
            { type: 'WST', pos: 'bottom', size: 50, elev: 0, note: '50mm drain with grease trap' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS', 'HWS'], noConnect: ['SOL', 'FWS', 'FLS'] }, minPressure: 200,
        plan: { w: 70, h: 70 }, elev: { w: 70, h: 90 }, col: '#E8EAF6', sym: 'CDW' },
    // COMMERCIAL KITCHEN SINK (3-COMPARTMENT)
    CSK: { name: 'Commercial Kitchen Sink', cat: 'Kitchen Equipment',
        variants: ['Single Compartment', 'Double Compartment', 'Triple Compartment', 'With Pre-Rinse', 'Pot Wash Sink', 'Mop Sink'],
        fu: 4, flow: 0.3, elev_mm: 850, rough_in: 550,
        connectors: [
            { type: 'CWS', pos: 'left', size: 20, elev: 550, valve: 'mixer', flex: true },
            { type: 'HWS', pos: 'right', size: 20, elev: 550, valve: 'mixer', flex: true },
            { type: 'WST', pos: 'bottom', size: 50, elev: 0, trap: 'p-trap', note: '50mm with grease trap' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS', 'HWS'], noConnect: ['SOL', 'FWS', 'FLS'] }, minPressure: 150,
        plan: { w: 120, h: 60 }, elev: { w: 120, h: 40 }, col: '#FFF3E0', sym: 'CSK' },
    // PRE-RINSE SPRAY
    PRS: { name: 'Pre-Rinse Spray Unit', cat: 'Kitchen Equipment',
        variants: ['Deck Mount', 'Wall Mount', 'With Pot Filler', 'High Flow'],
        fu: 3, flow: 0.25, elev_mm: 1100, rough_in: 1000,
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 1000, valve: 'mixer' },
            { type: 'HWS', pos: 'back', size: 15, elev: 1000, valve: 'mixer' }
        ],
        _rules: { outlet: [], inlet: ['CWS', 'HWS'], noConnect: ['SOL', 'FWS'] }, minPressure: 200,
        plan: { w: 25, h: 25 }, elev: { w: 30, h: 50 }, col: '#E0F7FA', sym: 'PRS' },
    // BAIN MARIE / FOOD WARMER
    BM: { name: 'Bain Marie/Food Warmer', cat: 'Kitchen Equipment',
        variants: ['Wet Heat 2-Pan', 'Wet Heat 3-Pan', 'Wet Heat 4-Pan', 'Wet Heat 6-Pan', 'Dry Heat', 'Drop-In Counter', 'Mobile/Rolling', 'Soup Station'],
        fu: 2, flow: 0.15, elev_mm: 850, rough_in: 500,
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 500, valve: 'ball', note: 'Water fill 15mm' },
            { type: 'WST', pos: 'bottom', size: 25, elev: 0, note: '25mm drain for water change' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS'] }, minPressure: 100,
        plan: { w: 120, h: 60 }, elev: { w: 120, h: 35 }, col: '#FFF9C4', sym: 'BM' },
    // STEAM TABLE
    STM: { name: 'Steam Table', cat: 'Kitchen Equipment',
        variants: ['2-Well', '3-Well', '4-Well', '5-Well', '6-Well', 'Hot/Cold Combo'],
        fu: 3, flow: 0.2, elev_mm: 850, rough_in: 500,
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 500, valve: 'ball', note: 'Steam/water fill' },
            { type: 'WST', pos: 'bottom', size: 32, elev: 0, note: 'Condensate drain' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS'] }, minPressure: 100,
        plan: { w: 150, h: 60 }, elev: { w: 150, h: 35 }, col: '#FFECB3', sym: 'STM' },
    // COMBI OVEN / STEAMER
    CMB: { name: 'Combi Oven/Steamer', cat: 'Kitchen Equipment',
        variants: ['6-Tray Electric', '10-Tray Electric', '20-Tray Electric', '6-Tray Gas', '10-Tray Gas', 'Boilerless', 'With Stand'],
        fu: 4, flow: 0.3, elev_mm: 0, rough_in: 500,
        connectors: [
            { type: 'CWS', pos: 'back', size: 20, elev: 500, valve: 'ball', note: 'Water softener recommended' },
            { type: 'WST', pos: 'bottom', size: 50, elev: 0, note: '50mm condensate + wash drain' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS', 'HWS'] }, minPressure: 150,
        plan: { w: 85, h: 75 }, elev: { w: 85, h: 110 }, col: '#FFCCBC', sym: 'CMB' },
    // TILTING BRAISING PAN / TILTING KETTLE
    TBP: { name: 'Tilting Bratt Pan/Kettle', cat: 'Kitchen Equipment',
        variants: ['40L Electric', '60L Electric', '80L Electric', '100L Electric', '150L Gas', '200L Gas', 'Tilting Kettle 60L', 'Tilting Kettle 100L'],
        fu: 3, flow: 0.2, elev_mm: 850, rough_in: 500,
        connectors: [
            { type: 'CWS', pos: 'back', size: 20, elev: 500, valve: 'ball', note: 'Water fill' },
            { type: 'WST', pos: 'bottom', size: 50, elev: 0, note: '50mm tilt drain' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS'] }, minPressure: 150,
        plan: { w: 80, h: 90 }, elev: { w: 80, h: 40 }, col: '#D7CCC8', sym: 'TBP' },
    // ICE MACHINE
    ICE: { name: 'Ice Machine', cat: 'Kitchen Equipment',
        variants: ['Cube 25kg/day', 'Cube 50kg/day', 'Cube 100kg/day', 'Cube 200kg/day', 'Cube 500kg/day', 'Flake', 'Nugget', 'Modular Head Only', 'With Bin', 'Under Counter'],
        fu: 2, flow: 0.15, elev_mm: 0, rough_in: 500,
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 500, valve: 'ball', note: 'Water filter recommended' },
            { type: 'WST', pos: 'bottom', size: 25, elev: 0, note: '25mm condensate + overflow drain' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS', 'HWS'] }, minPressure: 140,
        plan: { w: 60, h: 60 }, elev: { w: 60, h: 85 }, col: '#E1F5FE', sym: 'ICE' },
    // WATER COOLER / DRINKING WATER
    WCL: { name: 'Water Cooler/Dispenser', cat: 'Beverage Equipment',
        variants: ['Floor Stand Hot+Cold', 'Floor Stand Cold Only', 'Counter Top', 'Bottle-Less Filtered', 'With RO Filter', 'Instant Boiling', 'Sparkling Water'],
        fu: 1, flow: 0.1, elev_mm: 0, rough_in: 500,
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 500, valve: 'ball', note: 'Direct plumb or bottle' },
            { type: 'WST', pos: 'bottom', size: 25, elev: 0, note: 'Drip tray drain' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS'] }, minPressure: 100,
        plan: { w: 35, h: 35 }, elev: { w: 35, h: 120 }, col: '#B3E5FC', sym: 'WCL' },
    // VENDING MACHINE
    VND: { name: 'Vending Machine', cat: 'Beverage Equipment',
        variants: ['Hot Beverage (Tea/Coffee)', 'Cold Beverage', 'Combo Hot+Cold', 'Bean-to-Cup Coffee', 'Instant Coffee', 'Snack+Drink Combo'],
        fu: 1.5, flow: 0.1, elev_mm: 0, rough_in: 500,
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 500, valve: 'ball', note: 'Water inlet for beverage' },
            { type: 'WST', pos: 'bottom', size: 25, elev: 0, note: 'Waste water drain' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS', 'HWS'] }, minPressure: 150,
        plan: { w: 65, h: 60 }, elev: { w: 65, h: 170 }, col: '#D1C4E9', sym: 'VND' },
    // COFFEE MACHINE (COMMERCIAL)
    CFM: { name: 'Coffee Machine', cat: 'Beverage Equipment',
        variants: ['Espresso 1-Group', 'Espresso 2-Group', 'Espresso 3-Group', 'Super Automatic', 'Filter/Drip', 'Pour Over', 'Cold Brew System'],
        fu: 2, flow: 0.15, elev_mm: 850, rough_in: 500,
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 500, valve: 'ball', note: 'Filtered water recommended' },
            { type: 'WST', pos: 'bottom', size: 25, elev: 0, note: 'Drip tray + backflush drain' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS', 'HWS'] }, minPressure: 200,
        plan: { w: 70, h: 50 }, elev: { w: 70, h: 50 }, col: '#795548', sym: 'CFM' },
    // VISI COOLER / DISPLAY REFRIGERATOR
    VSC: { name: 'Visi Cooler/Display Fridge', cat: 'Beverage Equipment',
        variants: ['Single Door', 'Double Door', 'Triple Door', 'Under Counter', 'Bottle Cooler', 'Deli Display', 'Open Front'],
        fu: 0, flow: 0, elev_mm: 0, rough_in: 0,
        connectors: [
            { type: 'WST', pos: 'bottom', size: 25, elev: 0, note: 'Condensate drain only' }
        ],
        _rules: { outlet: ['WST'], inlet: [], noConnect: ['SOL', 'FWS', 'CWS'] }, minPressure: 0,
        plan: { w: 60, h: 65 }, elev: { w: 60, h: 180 }, col: '#E8F5E9', sym: 'VSC' },
    // WALK-IN COOLER/FREEZER
    WIC: { name: 'Walk-In Cooler/Freezer', cat: 'Kitchen Equipment',
        variants: ['Walk-In Cooler 2×2m', 'Walk-In Cooler 3×3m', 'Walk-In Cooler 4×3m', 'Walk-In Freezer 2×2m', 'Walk-In Freezer 3×3m', 'Combo Cooler+Freezer'],
        fu: 0, flow: 0, elev_mm: 0, rough_in: 0,
        connectors: [
            { type: 'WST', pos: 'bottom', size: 50, elev: 0, note: 'Floor drain for defrost + wash down' }
        ],
        _rules: { outlet: ['WST'], inlet: [], noConnect: ['SOL', 'FWS'] }, minPressure: 0,
        plan: { w: 200, h: 200 }, elev: { w: 200, h: 250 }, col: '#E0F7FA', sym: 'WIC' },
    // FOOD WASTE DISPOSER
    FWD: { name: 'Food Waste Disposer', cat: 'Kitchen Equipment',
        variants: ['Batch Feed 0.5HP', 'Continuous Feed 0.75HP', 'Continuous Feed 1HP', 'Commercial 2HP', 'Commercial 3HP', 'Commercial 5HP'],
        fu: 3, flow: 0.3, elev_mm: 850, rough_in: 550,
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 550, valve: 'ball', note: 'Flush water for disposer' },
            { type: 'WST', pos: 'bottom', size: 50, elev: 0, note: '50mm to waste with grease trap' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS'] }, minPressure: 100,
        plan: { w: 30, h: 30 }, elev: { w: 30, h: 35 }, col: '#EFEBE9', sym: 'FWD' },
    // HANDWASH STATION (COMMERCIAL)
    HWS_ST: { name: 'Handwash Station', cat: 'Kitchen Equipment',
        variants: ['Wall Mount Knee-Op', 'Wall Mount Sensor', 'Pedestal Foot-Op', 'Counter Top', 'Mobile/Portable'],
        fu: 1, flow: 0.1, elev_mm: 1000, rough_in: 600,
        connectors: [
            { type: 'CWS', pos: 'left', size: 15, elev: 600, valve: 'sensor', note: 'Hands-free operation' },
            { type: 'HWS', pos: 'right', size: 15, elev: 600, valve: 'sensor', note: 'Optional hot water' },
            { type: 'WST', pos: 'bottom', size: 32, elev: 0, trap: 'bottle' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS', 'HWS'], noConnect: ['SOL', 'FWS'] }, minPressure: 100,
        plan: { w: 40, h: 35 }, elev: { w: 40, h: 35 }, col: '#C8E6C9', sym: 'HWS' },
    // WATER SOFTENER
    WSF: { name: 'Water Softener', cat: 'Equipment',
        variants: ['Auto Regen 25L', 'Auto Regen 50L', 'Auto Regen 100L', 'Manual Regen', 'Twin Tank Auto', 'RO System'],
        fu: 0, flow: 0.3, elev_mm: 0, rough_in: 500,
        connectors: [
            { type: 'CWS', pos: 'right', size: 20, elev: 500, valve: 'ball', note: 'Inlet from mains' },
            { type: 'CWS', pos: 'left', size: 20, elev: 500, valve: 'ball', note: 'Treated outlet' },
            { type: 'WST', pos: 'bottom', size: 25, elev: 0, note: 'Regen backwash drain' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS'] }, minPressure: 200,
        plan: { w: 40, h: 60 }, elev: { w: 40, h: 120 }, col: '#E8EAF6', sym: 'WSF' },
    // POTATO PEELER
    PP_EQ: { name: 'Potato Peeler', cat: 'Kitchen Equipment',
        variants: ['5kg Batch', '10kg Batch', '15kg Batch', '25kg Batch', 'Continuous Feed'],
        fu: 2, flow: 0.2, elev_mm: 0, rough_in: 500,
        connectors: [
            { type: 'CWS', pos: 'top', size: 15, elev: 800, valve: 'ball', note: 'Continuous water spray' },
            { type: 'WST', pos: 'bottom', size: 50, elev: 0, note: '50mm waste with starch trap' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS'] }, minPressure: 100,
        plan: { w: 50, h: 50 }, elev: { w: 50, h: 90 }, col: '#FFF9C4', sym: 'PP' },
    // TANDOOR / CLAY OVEN
    TND: { name: 'Tandoor/Clay Oven', cat: 'Kitchen Equipment',
        variants: ['Gas Standard', 'Gas Large', 'Charcoal', 'Electric', 'With Stand'],
        fu: 1, flow: 0.1, elev_mm: 0, rough_in: 500,
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 500, valve: 'ball', note: 'Wash down water' }
        ],
        _rules: { outlet: [], inlet: ['CWS'], noConnect: ['SOL', 'FWS'] }, minPressure: 100,
        plan: { w: 80, h: 80 }, elev: { w: 80, h: 100 }, col: '#FFCCBC', sym: 'TND' },
    // WOK RANGE
    WOK: { name: 'Wok Range/Chinese Range', cat: 'Kitchen Equipment',
        variants: ['Single Wok Gas', 'Double Wok Gas', 'Triple Wok Gas', 'With Water Tap', 'With Drain'],
        fu: 2, flow: 0.2, elev_mm: 850, rough_in: 500,
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 500, valve: 'ball', note: 'Wok rinse water' },
            { type: 'WST', pos: 'bottom', size: 50, elev: 0, note: 'Floor drain below' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS'] }, minPressure: 100,
        plan: { w: 100, h: 80 }, elev: { w: 100, h: 85 }, col: '#FFAB91', sym: 'WOK' },
    // SALAMANDER / OVERHEAD GRILL
    SAL: { name: 'Salamander/Overhead Grill', cat: 'Kitchen Equipment',
        variants: ['Gas', 'Electric', 'Infrared', 'Adjustable Height'],
        fu: 0, flow: 0, elev_mm: 1500, rough_in: 0,
        _rules: { outlet: [], inlet: [], noConnect: ['CWS', 'HWS', 'FWS', 'SOL', 'WST'] },
        connectors: [],
        plan: { w: 60, h: 40 }, elev: { w: 60, h: 30 }, col: '#FFCCBC', sym: 'SAL' },
    // WATER BOILER / HOT WATER URN
    HWU: { name: 'Water Boiler/Urn', cat: 'Beverage Equipment',
        variants: ['Auto Fill 10L', 'Auto Fill 20L', 'Auto Fill 30L', 'Manual Fill 10L', 'Instant Boiling Tap', 'Wall Mount'],
        fu: 2, flow: 0.15, elev_mm: 850, rough_in: 500,
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 500, valve: 'ball', note: 'Auto-fill supply' },
            { type: 'WST', pos: 'bottom', size: 25, elev: 0, note: 'Overflow drain' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS'] }, minPressure: 150,
        plan: { w: 35, h: 35 }, elev: { w: 35, h: 55 }, col: '#FFE0B2', sym: 'HWU' },
    // SODA/CARBONATION MACHINE
    SOD: { name: 'Soda/Carbonation Machine', cat: 'Beverage Equipment',
        variants: ['Under Counter', 'Counter Top', 'With Ice Dispenser', 'With BIB System', 'Post-Mix', 'Pre-Mix'],
        fu: 1, flow: 0.1, elev_mm: 850, rough_in: 500,
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 500, valve: 'ball', note: 'Water inlet + CO2' },
            { type: 'WST', pos: 'bottom', size: 25, elev: 0, note: 'Drip tray drain' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS'] }, minPressure: 200,
        plan: { w: 50, h: 50 }, elev: { w: 50, h: 55 }, col: '#B2EBF2', sym: 'SOD' },
    // JUICE DISPENSER
    JCD: { name: 'Juice/Beverage Dispenser', cat: 'Beverage Equipment',
        variants: ['2-Tank Cold', '3-Tank Cold', '4-Tank Cold', 'Hot+Cold Combo', 'Frozen/Slush'],
        fu: 0, flow: 0, elev_mm: 850, rough_in: 0,
        _rules: { outlet: ['WST'], inlet: [], noConnect: ['CWS', 'HWS', 'FWS', 'SOL'] },
        connectors: [
            { type: 'WST', pos: 'bottom', size: 25, elev: 0, note: 'Drip tray drain only' }
        ],
        plan: { w: 50, h: 40 }, elev: { w: 50, h: 60 }, col: '#C8E6C9', sym: 'JCD' },
    // EYE WASH / EMERGENCY SHOWER
    EWS: { name: 'Eye Wash/Emergency Shower', cat: 'Safety Equipment',
        variants: ['Wall Mount Eye Wash', 'Pedestal Eye Wash', 'Combo Eye+Shower', 'Emergency Drench Shower', 'Portable Eye Wash'],
        fu: 5, flow: 0.5, elev_mm: 1000, rough_in: 800,
        connectors: [
            { type: 'CWS', pos: 'back', size: 25, elev: 800, valve: 'ball', note: 'Tepid water 16-38°C' },
            { type: 'WST', pos: 'bottom', size: 50, elev: 0, note: 'Floor drain below' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS'] }, minPressure: 200,
        plan: { w: 40, h: 40 }, elev: { w: 40, h: 130 }, col: '#FFEB3B', sym: 'EWS' },
    // LABORATORY SINK
    LSK: { name: 'Laboratory Sink', cat: 'Special Fixture',
        variants: ['PP Single Bowl', 'PP Double Bowl', 'SS Single Bowl', 'Cup Sink', 'With Eyewash', 'With Gas Tap'],
        fu: 2, flow: 0.2, elev_mm: 850, rough_in: 550,
        connectors: [
            { type: 'CWS', pos: 'left', size: 15, elev: 550, valve: 'lab_tap' },
            { type: 'HWS', pos: 'right', size: 15, elev: 550, valve: 'lab_tap' },
            { type: 'WST', pos: 'bottom', size: 40, elev: 0, trap: 'bottle', note: 'Acid-resistant trap' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS', 'HWS'], noConnect: ['SOL', 'FWS'] }, minPressure: 100,
        plan: { w: 60, h: 45 }, elev: { w: 60, h: 35 }, col: '#E8EAF6', sym: 'LSK' },
    // POT FILLER
    PTF: { name: 'Pot Filler', cat: 'Kitchen Equipment',
        variants: ['Wall Mount Articulated', 'Deck Mount', 'Swing Arm'],
        fu: 3, flow: 0.3, elev_mm: 1200, rough_in: 1100,
        connectors: [
            { type: 'CWS', pos: 'back', size: 15, elev: 1100, valve: 'ball', note: 'CWS @ 1100mm (above cooktop)' }
        ],
        _rules: { outlet: [], inlet: ['CWS'], noConnect: ['SOL', 'FWS', 'HWS', 'WST'] }, minPressure: 100,
        plan: { w: 20, h: 15 }, elev: { w: 25, h: 20 }, col: '#E8F5E9', sym: 'PF' },
    // PREP SINK
    PSK: { name: 'Prep Sink', cat: 'Kitchen Equipment',
        variants: ['Single Bowl', 'Double Bowl', 'With Drainboard'],
        fu: 2, flow: 0.2, elev_mm: 850, rough_in: 550,
        connectors: [
            { type: 'CWS', pos: 'left', size: 15, elev: 550, valve: 'angle', flex: true },
            { type: 'HWS', pos: 'right', size: 15, elev: 550, valve: 'angle', flex: true },
            { type: 'WST', pos: 'bottom', size: 40, elev: 0, trap: 'bottle' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS', 'HWS'], noConnect: ['SOL', 'FWS', 'FLS'] }, minPressure: 100,
        plan: { w: 50, h: 40 }, elev: { w: 55, h: 35 }, col: '#FFF3E0', sym: 'PS' },
    // MOP SINK / JANITOR SINK
    MSK: { name: 'Mop Sink/Janitor', cat: 'Sanitary',
        variants: ['Floor Mount', 'Wall Mount', 'With Mixer', 'With Hose Bib'],
        fu: 3, flow: 0.3, elev_mm: 300, rough_in: 300,
        connectors: [
            { type: 'CWS', pos: 'left', size: 20, elev: 600, valve: 'ball' },
            { type: 'HWS', pos: 'right', size: 20, elev: 600, valve: 'ball' },
            { type: 'WST', pos: 'bottom', size: 75, elev: 0, trap: 'p-trap', note: '75mm drain for mop water' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS', 'HWS'], noConnect: ['SOL', 'FWS', 'FLS'] }, minPressure: 100,
        plan: { w: 60, h: 60 }, elev: { w: 60, h: 35 }, col: '#EFEBE9', sym: 'MS' },
    // GARBAGE DISPOSAL
    GBD: { name: 'Garbage Disposal', cat: 'Kitchen Equipment',
        variants: ['0.5 HP', '0.75 HP', '1 HP', 'Commercial 2 HP', 'Commercial 3 HP'],
        fu: 3, flow: 0.2, elev_mm: 0, rough_in: 0,
        connectors: [
            { type: 'CWS', pos: 'top', size: 15, elev: 500, valve: 'ball', note: 'CWS for flushing' },
            { type: 'WST', pos: 'bottom', size: 40, elev: 0, note: '40mm outlet to waste' }
        ],
        _rules: { outlet: ['WST'], inlet: ['CWS'], noConnect: ['SOL', 'FWS', 'HWS'] }, minPressure: 100,
        plan: { w: 20, h: 20 }, elev: { w: 20, h: 30 }, col: '#BCAAA4', sym: 'GD' },
    // ═══ FIRE SPRINKLERS ═══
    SPK_SSP: { name: 'Standard Pendent Sprinkler', cat: 'Fire',
        variants: ['K5.6 (Ø15)', 'K8.0 (Ø20)', 'K11.2 (Ø25)'],
        fu: 0, flow: 1.0, elev_mm: 2700, rough_in: 0,
        connectors: [{ type: 'FSD', pos: 'top', size: 25, elev: 3500, valve: 'none', note: 'Branch pipe connection' }],
        _rules: { outlet: [], inlet: ['FSD', 'FSB'], noConnect: ['CWS', 'HWS', 'WST', 'SOL'] }, minPressure: 50,
        plan: { w: 20, h: 20 }, elev: { w: 15, h: 30 }, col: '#FFEBEE', sym: '▼', _isSprinkler: true, _sprinklerType: 'SSP' },
    SPK_SSU: { name: 'Standard Upright Sprinkler', cat: 'Fire',
        variants: ['K5.6 (Ø15)', 'K8.0 (Ø20)'],
        fu: 0, flow: 1.0, elev_mm: 2800, rough_in: 0,
        connectors: [{ type: 'FSB', pos: 'bottom', size: 25, elev: 3500, valve: 'none' }],
        _rules: { outlet: [], inlet: ['FSB'], noConnect: ['CWS', 'HWS'] }, minPressure: 50,
        plan: { w: 20, h: 20 }, elev: { w: 15, h: 30 }, col: '#FFEBEE', sym: '▲', _isSprinkler: true, _sprinklerType: 'SSU' },
    SPK_QRP: { name: 'Quick Response Pendent', cat: 'Fire',
        variants: ['K5.6 QR (Ø15)', 'K8.0 QR (Ø20)'],
        fu: 0, flow: 0.9, elev_mm: 2700, rough_in: 0,
        connectors: [{ type: 'FSD', pos: 'top', size: 25, elev: 3500, valve: 'none' }],
        _rules: { outlet: [], inlet: ['FSD', 'FSB'], noConnect: ['CWS', 'HWS'] }, minPressure: 50,
        plan: { w: 20, h: 20 }, elev: { w: 15, h: 30 }, col: '#FFE0E0', sym: '▼', _isSprinkler: true, _sprinklerType: 'QRP' },
    SPK_SWP: { name: 'Sidewall Sprinkler', cat: 'Fire',
        variants: ['K5.6 SW (Ø15)', 'K8.0 SW (Ø20)'],
        fu: 0, flow: 1.1, elev_mm: 2700, rough_in: 0,
        connectors: [{ type: 'FSB', pos: 'back', size: 25, elev: 2700, valve: 'none' }],
        _rules: { outlet: [], inlet: ['FSB'], noConnect: ['CWS', 'HWS'] }, minPressure: 70,
        plan: { w: 18, h: 18 }, elev: { w: 15, h: 20 }, col: '#FFF3E0', sym: '◀', _isSprinkler: true, _sprinklerType: 'SWP' },
    SPK_DREN: { name: 'Drencher/Open Sprinkler', cat: 'Fire',
        variants: ['K5.6 Open (Ø15)', 'K8.0 Open (Ø20)'],
        fu: 0, flow: 1.2, elev_mm: 2700, rough_in: 0,
        connectors: [{ type: 'FSD', pos: 'top', size: 25, elev: 3500, valve: 'none' }],
        _rules: { outlet: [], inlet: ['FSD', 'FSB'], noConnect: ['CWS', 'HWS'] }, minPressure: 70,
        plan: { w: 22, h: 22 }, elev: { w: 18, h: 30 }, col: '#FFF8E1', sym: '✱', _isSprinkler: true, _sprinklerType: 'DREN' },
    SPK_CP: { name: 'Concealed Pendent', cat: 'Fire',
        variants: ['K5.6 Concealed (Ø15)'],
        fu: 0, flow: 0.85, elev_mm: 2700, rough_in: 0,
        connectors: [{ type: 'FSD', pos: 'top', size: 25, elev: 3500, valve: 'none' }],
        _rules: { outlet: [], inlet: ['FSD', 'FSB'], noConnect: ['CWS', 'HWS'] }, minPressure: 50,
        plan: { w: 18, h: 18 }, elev: { w: 15, h: 25 }, col: '#F3E5F5', sym: '○', _isSprinkler: true, _sprinklerType: 'CP' },
    SPK_ECP: { name: 'Extended Coverage Pendent', cat: 'Fire',
        variants: ['K8.0 EC (Ø20)', 'K11.2 EC (Ø25)'],
        fu: 0, flow: 1.3, elev_mm: 2700, rough_in: 0,
        connectors: [{ type: 'FSD', pos: 'top', size: 25, elev: 3500, valve: 'none' }],
        _rules: { outlet: [], inlet: ['FSD', 'FSB'], noConnect: ['CWS', 'HWS'] }, minPressure: 50,
        plan: { w: 24, h: 24 }, elev: { w: 20, h: 30 }, col: '#EDE7F6', sym: '▼', _isSprinkler: true, _sprinklerType: 'ECP' }
};
// ═══ FIRE FIGHTING SPRINKLER DATABASE (IS:15105 / NFPA 13) ═══
var SPRINKLER_DB = {
    // Standard Pendent (SSP)
    SSP: { name: 'Standard Pendent', abbr: 'SSP', type: 'pendent', response: 'standard',
        kFactor: 80, kFactorUS: 5.6, orifice: 15, frame: 'Standard',
        tempRatings: [57, 68, 79, 93, 121, 141, 163, 182, 204],
        coverage: { light: 21, ordinary_I: 12.1, ordinary_II: 12.1, extra_I: 9.3, extra_II: 9.3 },
        flowMin: 60, flowMax: 160, pressMin: 0.5, pressMax: 12.1,
        sizes: [{ dn: 15, conn: '15mm BSP', wt: 0.12 }],
        col: '#D50000', sym: '▼' },
    // Standard Upright (SSU)
    SSU: { name: 'Standard Upright', abbr: 'SSU', type: 'upright', response: 'standard',
        kFactor: 80, kFactorUS: 5.6, orifice: 15, frame: 'Standard',
        tempRatings: [57, 68, 79, 93, 121, 141],
        coverage: { light: 21, ordinary_I: 12.1, ordinary_II: 12.1, extra_I: 9.3, extra_II: 9.3 },
        flowMin: 60, flowMax: 160, pressMin: 0.5, pressMax: 12.1,
        sizes: [{ dn: 15, conn: '15mm BSP', wt: 0.12 }],
        col: '#D50000', sym: '▲' },
    // Quick Response Pendent (QRP)
    QRP: { name: 'Quick Response Pendent', abbr: 'QRP', type: 'pendent', response: 'quick',
        kFactor: 80, kFactorUS: 5.6, orifice: 15, frame: 'QR', RTI: 50,
        tempRatings: [57, 68, 79, 93],
        coverage: { light: 21, ordinary_I: 12.1, ordinary_II: 12.1, extra_I: 9.3, extra_II: 9.3 },
        flowMin: 50, flowMax: 140, pressMin: 0.5, pressMax: 12.1,
        sizes: [{ dn: 15, conn: '15mm BSP', wt: 0.11 }],
        col: '#FF1744', sym: '▼' },
    // Quick Response Upright (QRU)
    QRU: { name: 'Quick Response Upright', abbr: 'QRU', type: 'upright', response: 'quick',
        kFactor: 80, kFactorUS: 5.6, orifice: 15, frame: 'QR', RTI: 50,
        tempRatings: [57, 68, 79, 93],
        coverage: { light: 21, ordinary_I: 12.1, ordinary_II: 12.1, extra_I: 9.3, extra_II: 9.3 },
        flowMin: 50, flowMax: 140, pressMin: 0.5, pressMax: 12.1,
        sizes: [{ dn: 15, conn: '15mm BSP', wt: 0.11 }],
        col: '#FF1744', sym: '▲' },
    // Sidewall Pendent (SWP)
    SWP: { name: 'Sidewall Pendent', abbr: 'SWP', type: 'sidewall', response: 'standard',
        kFactor: 80, kFactorUS: 5.6, orifice: 15, frame: 'Sidewall',
        tempRatings: [57, 68, 79, 93],
        coverage: { light: 18.6, ordinary_I: 12.1, ordinary_II: 9.3, extra_I: 7.4, extra_II: 7.4 },
        flowMin: 70, flowMax: 180, pressMin: 0.7, pressMax: 12.1,
        sizes: [{ dn: 15, conn: '15mm BSP', wt: 0.14 }],
        col: '#E65100', sym: '◀' },
    // Quick Response Sidewall (QRSW)
    QRSW: { name: 'QR Sidewall', abbr: 'QRSW', type: 'sidewall', response: 'quick',
        kFactor: 80, kFactorUS: 5.6, orifice: 15, frame: 'QR Sidewall', RTI: 50,
        tempRatings: [57, 68, 79],
        coverage: { light: 18.6, ordinary_I: 12.1, ordinary_II: 9.3, extra_I: 7.4, extra_II: 7.4 },
        flowMin: 65, flowMax: 170, pressMin: 0.7, pressMax: 12.1,
        sizes: [{ dn: 15, conn: '15mm BSP', wt: 0.13 }],
        col: '#E65100', sym: '◁' },
    // Extended Coverage Pendent (ECP)
    ECP: { name: 'Extended Coverage Pendent', abbr: 'ECP', type: 'pendent', response: 'quick',
        kFactor: 115, kFactorUS: 8.0, orifice: 20, frame: 'EC', RTI: 50,
        tempRatings: [57, 68, 79],
        coverage: { light: 37.2, ordinary_I: 18.6, ordinary_II: 18.6, extra_I: 12.1, extra_II: 12.1 },
        flowMin: 80, flowMax: 220, pressMin: 0.5, pressMax: 12.1,
        sizes: [{ dn: 20, conn: '20mm BSP', wt: 0.18 }],
        col: '#AA00FF', sym: '▼' },
    // Concealed Pendent (CP)
    CP: { name: 'Concealed Pendent', abbr: 'CP', type: 'concealed', response: 'quick',
        kFactor: 80, kFactorUS: 5.6, orifice: 15, frame: 'Concealed', RTI: 50,
        tempRatings: [57, 68],
        coverage: { light: 21, ordinary_I: 12.1, ordinary_II: 12.1 },
        flowMin: 55, flowMax: 150, pressMin: 0.5, pressMax: 12.1,
        sizes: [{ dn: 15, conn: '15mm BSP', wt: 0.15 }],
        col: '#6A1B9A', sym: '○' },
    // Drencher (DREN)
    DREN: { name: 'Drencher/Open Sprinkler', abbr: 'DREN', type: 'open', response: 'NA',
        kFactor: 80, kFactorUS: 5.6, orifice: 15, frame: 'Open',
        tempRatings: ['NA'],
        coverage: { light: 9.3, ordinary_I: 9.3, ordinary_II: 9.3, extra_I: 9.3, extra_II: 9.3 },
        flowMin: 80, flowMax: 200, pressMin: 0.7, pressMax: 12.1,
        sizes: [{ dn: 15, conn: '15mm BSP', wt: 0.10 }, { dn: 20, conn: '20mm BSP', wt: 0.14 }],
        col: '#FF6D00', sym: '✱' },
    // Large Orifice (LO)
    LO: { name: 'Large Orifice Sprinkler', abbr: 'LO', type: 'pendent', response: 'standard',
        kFactor: 115, kFactorUS: 8.0, orifice: 20, frame: 'Large Orifice',
        tempRatings: [57, 68, 79, 93, 121],
        coverage: { ordinary_I: 12.1, ordinary_II: 12.1, extra_I: 9.3, extra_II: 9.3 },
        flowMin: 115, flowMax: 300, pressMin: 0.7, pressMax: 12.1,
        sizes: [{ dn: 20, conn: '20mm BSP', wt: 0.18 }],
        col: '#D50000', sym: '▼' }
};
// ═══ HAZARD CLASSIFICATION DATABASE (IS:15105 / NFPA 13 / TAC) ═══
var FIRE_HAZARD = {
    light: { name: 'Light Hazard', abbr: 'LH', density: 2.25, area_min: 0, area_max: 139,
        maxArea: 21, maxSpacing: 4.6, minSpacing: 1.8, designArea: 139, designDensity: 2.25,
        hoseStream: 0, duration: 30,
        apps: ['Office', 'Library', 'Museum', 'Church', 'Theatre Seating', 'Hospital Room', 'Hotel Room', 'School Classroom', 'Residential'],
        color: '#4CAF50' },
    ordinary_I: { name: 'Ordinary Hazard Group I', abbr: 'OH-I', density: 4.1, area_min: 0, area_max: 139,
        maxArea: 12.1, maxSpacing: 4.0, minSpacing: 1.8, designArea: 139, designDensity: 4.1,
        hoseStream: 0, duration: 60,
        apps: ['Restaurant', 'Parking Garage', 'Bakery', 'Dairy', 'Electronic Factory', 'Laundry', 'Auto Showroom'],
        color: '#FFC107' },
    ordinary_II: { name: 'Ordinary Hazard Group II', abbr: 'OH-II', density: 6.1, area_min: 0, area_max: 139,
        maxArea: 12.1, maxSpacing: 4.0, minSpacing: 1.8, designArea: 139, designDensity: 6.1,
        hoseStream: 0, duration: 60,
        apps: ['Chemical Plant', 'Confectionery', 'Distillery', 'Horse Stable', 'Machine Shop', 'Metal Working', 'Paper Processing', 'Textile Mill', 'Tobacco Manufacturing', 'Warehouse Mercantile'],
        color: '#FF9800' },
    extra_I: { name: 'Extra Hazard Group I', abbr: 'EH-I', density: 8.1, area_min: 0, area_max: 232,
        maxArea: 9.3, maxSpacing: 3.7, minSpacing: 1.8, designArea: 232, designDensity: 8.1,
        hoseStream: 0, duration: 90,
        apps: ['Aircraft Hangar', 'Die Casting', 'Manufactured Home', 'Plywood Mfg', 'Printing (ink)', 'Rubber Reclaim', 'Sawmill', 'Upholstering'],
        color: '#F44336' },
    extra_II: { name: 'Extra Hazard Group II', abbr: 'EH-II', density: 12.2, area_min: 0, area_max: 232,
        maxArea: 9.3, maxSpacing: 3.7, minSpacing: 1.8, designArea: 232, designDensity: 12.2,
        hoseStream: 0, duration: 90,
        apps: ['Flammable Liquid Spray', 'Open Quenching', 'Solvent Cleaning', 'Varnish Dipping', 'Plastic Processing', 'Paint Shop'],
        color: '#D32F2F' }
};
// ═══ FIRE VALVE DATABASE ═══
var FIRE_VALVE_DB = {
    osny: { name: 'OS&Y Gate Valve', abbr: 'OS&Y', cat: 'Isolation', fireRated: true, ULlisted: true,
        sizes: [50, 65, 80, 100, 125, 150, 200, 250, 300], pressure: 21, col: '#B71C1C', sym: '⊠' },
    butterfly_f: { name: 'Butterfly Valve (Fire)', abbr: 'BFV-F', cat: 'Isolation', fireRated: true, ULlisted: true,
        sizes: [50, 65, 80, 100, 125, 150, 200, 250, 300, 400], pressure: 17.5, col: '#C62828', sym: '⊘' },
    alarm: { name: 'Alarm Check Valve', abbr: 'ACV', cat: 'Check', fireRated: true, ULlisted: true,
        sizes: [50, 65, 80, 100, 125, 150, 200], pressure: 17.5, col: '#D50000', sym: '⊳' },
    deluge: { name: 'Deluge Valve', abbr: 'DLV', cat: 'Control', fireRated: true, ULlisted: true,
        sizes: [65, 80, 100, 125, 150, 200, 250], pressure: 17.5, col: '#FF1744', sym: '⊕',
        note: 'For open sprinkler/drencher systems' },
    preaction: { name: 'Pre-Action Valve', abbr: 'PAV', cat: 'Control', fireRated: true, ULlisted: true,
        sizes: [65, 80, 100, 125, 150, 200], pressure: 17.5, col: '#D50000', sym: '⊖',
        note: 'Single/Double interlock' },
    drypipe: { name: 'Dry Pipe Valve', abbr: 'DPV', cat: 'Control', fireRated: true, ULlisted: true,
        sizes: [65, 80, 100, 125, 150, 200], pressure: 17.5, col: '#E65100', sym: '⊗',
        note: 'For dry pipe systems' },
    test_drain: { name: 'Test & Drain Valve', abbr: 'T&D', cat: 'Test', fireRated: true,
        sizes: [25, 32, 50], pressure: 17.5, col: '#FF6D00', sym: 'T' },
    fdc: { name: 'Fire Department Connection', abbr: 'FDC', cat: 'Connection', fireRated: true,
        sizes: [65, 100, 150], pressure: 17.5, col: '#D50000', sym: '◉',
        note: 'Siamese/2-way inlet' }
};
// ═══ FLEXIDROP DATABASE ═══
var FLEXIDROP_DB = {
    // ═══ FLEXIDROP — SS Braided Flexible Hose (UL/FM Listed) ═══
    FD06: { name: 'Flexidrop 0.6m', length: 600, dn: 25, connTop: '25mm Grooved', connBot: '15mm BSP',
        pressLoss: 0.10, material: 'SS Braided', ULlisted: true, maxH: 600, type: 'flexi', desc: 'Short flex for close branch' },
    FD08: { name: 'Flexidrop 0.8m', length: 800, dn: 25, connTop: '25mm Grooved', connBot: '15mm BSP',
        pressLoss: 0.12, material: 'SS Braided', ULlisted: true, maxH: 800, type: 'flexi', desc: 'Standard short flex' },
    FD10: { name: 'Flexidrop 1.0m', length: 1000, dn: 25, connTop: '25mm Grooved', connBot: '15mm BSP',
        pressLoss: 0.15, material: 'SS Braided', ULlisted: true, maxH: 1000, type: 'flexi', desc: 'Most common flex length' },
    FD12: { name: 'Flexidrop 1.2m', length: 1200, dn: 25, connTop: '25mm Grooved', connBot: '15mm BSP',
        pressLoss: 0.18, material: 'SS Braided', ULlisted: true, maxH: 1200, type: 'flexi', desc: 'Standard for 3.6m FFL to 2.7m sprinkler' },
    FD15: { name: 'Flexidrop 1.5m', length: 1500, dn: 25, connTop: '25mm Grooved', connBot: '15mm BSP',
        pressLoss: 0.22, material: 'SS Braided', ULlisted: true, maxH: 1500, type: 'flexi', desc: 'High ceiling / offset drops' },
    FD18: { name: 'Flexidrop 1.8m', length: 1800, dn: 25, connTop: '25mm Grooved', connBot: '15mm BSP',
        pressLoss: 0.26, material: 'SS Braided', ULlisted: true, maxH: 1800, type: 'flexi', desc: 'Extended flex for high ceilings' },
    FD20: { name: 'Flexidrop 2.0m', length: 2000, dn: 25, connTop: '25mm Grooved', connBot: '15mm BSP',
        pressLoss: 0.28, material: 'SS Braided', ULlisted: true, maxH: 2000, type: 'flexi', desc: 'Max standard flex length' },
    // ═══ HARD DROP — GI/MS Rigid Pipe (Threaded/Grooved) ═══
    RD03: { name: 'Hard Drop 0.3m', length: 300, dn: 25, connTop: '25mm Threaded', connBot: '15mm BSP Elbow',
        pressLoss: 0.04, material: 'GI Pipe Sch.40', ULlisted: true, maxH: 300, type: 'rigid', desc: 'Minimum rigid drop — exposed ceiling' },
    RD05: { name: 'Hard Drop 0.5m', length: 500, dn: 25, connTop: '25mm Threaded', connBot: '15mm BSP Elbow',
        pressLoss: 0.07, material: 'GI Pipe Sch.40', ULlisted: true, maxH: 500, type: 'rigid', desc: 'Short rigid drop' },
    RD06: { name: 'Hard Drop 0.6m', length: 600, dn: 25, connTop: '25mm Threaded', connBot: '15mm BSP Elbow',
        pressLoss: 0.08, material: 'GI Pipe Sch.40', ULlisted: true, maxH: 600, type: 'rigid', desc: 'Standard short rigid' },
    RD08: { name: 'Hard Drop 0.8m', length: 800, dn: 25, connTop: '25mm Threaded', connBot: '15mm BSP Elbow',
        pressLoss: 0.10, material: 'GI Pipe Sch.40', ULlisted: true, maxH: 800, type: 'rigid', desc: 'Standard rigid drop' },
    RD10: { name: 'Hard Drop 1.0m', length: 1000, dn: 25, connTop: '25mm Threaded', connBot: '15mm BSP Elbow',
        pressLoss: 0.12, material: 'GI Pipe Sch.40', ULlisted: true, maxH: 1000, type: 'rigid', desc: 'Common rigid for 3.0m FFL' },
    RD12: { name: 'Hard Drop 1.2m', length: 1200, dn: 25, connTop: '25mm Threaded Reducer', connBot: '15mm BSP Elbow',
        pressLoss: 0.14, material: 'GI Pipe Sch.40', ULlisted: true, maxH: 1200, type: 'rigid', desc: 'Extended rigid drop' },
    RD15: { name: 'Hard Drop 1.5m', length: 1500, dn: 25, connTop: '25mm Threaded Reducer', connBot: '15mm BSP Elbow',
        pressLoss: 0.18, material: 'GI Pipe Sch.40', ULlisted: true, maxH: 1500, type: 'rigid', desc: 'Long rigid for high ceilings' },
    RD20: { name: 'Hard Drop 2.0m', length: 2000, dn: 25, connTop: '25mm Threaded Reducer', connBot: '15mm BSP Elbow',
        pressLoss: 0.22, material: 'GI Pipe Sch.40', ULlisted: true, maxH: 2000, type: 'rigid', desc: 'Max rigid drop, needs bracing' },
    RD25: { name: 'Hard Drop 2.5m', length: 2500, dn: 25, connTop: '25mm Threaded Reducer', connBot: '15mm BSP Elbow',
        pressLoss: 0.28, material: 'GI Pipe Sch.40', ULlisted: true, maxH: 2500, type: 'rigid', desc: 'Very long rigid — double brace required' }
};
// ═══ FIRE HYDRAULIC CALCULATION METHODS ═══
// ═══════════════════════════════════════════════════════════════════════════════
// NBC 2016 / NFPA 13 / IS:15105 — UNIFIED FIRE SPRINKLER PIPE SIZING ENGINE
// Chart: Sprinkler Count → Pipe Diameter (mm) — MANDATORY for ALL fire pipes
// Applies uniformly to FSM, FSB, FSD — no distinction
// ═══════════════════════════════════════════════════════════════════════════════
// NBC 2016 Part-IV Table 5 / IS:15105 / NFPA 13 — Pipe Schedule (Hazard-Specific)
var FIRE_PIPE_SIZING_BY_HAZARD = {
    light: {
        branch: [{ minSpk: 1, maxSpk: 2, dn: 25 }, { minSpk: 3, maxSpk: 3, dn: 32 }, { minSpk: 4, maxSpk: 5, dn: 40 }, { minSpk: 6, maxSpk: 8, dn: 50 }],
        main: [{ minSpk: 1, maxSpk: 12, dn: 65 }, { minSpk: 13, maxSpk: 30, dn: 80 }, { minSpk: 31, maxSpk: 60, dn: 100 }, { minSpk: 61, maxSpk: 100, dn: 125 }, { minSpk: 101, maxSpk: 200, dn: 150 }, { minSpk: 201, maxSpk: 9999, dn: 200 }],
        maxPerBranch: 8
    },
    ordinary_I: {
        branch: [{ minSpk: 1, maxSpk: 2, dn: 25 }, { minSpk: 3, maxSpk: 3, dn: 32 }, { minSpk: 4, maxSpk: 4, dn: 40 }, { minSpk: 5, maxSpk: 6, dn: 50 }],
        main: [{ minSpk: 1, maxSpk: 10, dn: 65 }, { minSpk: 11, maxSpk: 27, dn: 80 }, { minSpk: 28, maxSpk: 55, dn: 100 }, { minSpk: 56, maxSpk: 90, dn: 125 }, { minSpk: 91, maxSpk: 160, dn: 150 }, { minSpk: 161, maxSpk: 9999, dn: 200 }],
        maxPerBranch: 6
    },
    ordinary_II: {
        branch: [{ minSpk: 1, maxSpk: 2, dn: 25 }, { minSpk: 3, maxSpk: 3, dn: 32 }, { minSpk: 4, maxSpk: 4, dn: 40 }, { minSpk: 5, maxSpk: 6, dn: 50 }],
        main: [{ minSpk: 1, maxSpk: 8, dn: 65 }, { minSpk: 9, maxSpk: 22, dn: 80 }, { minSpk: 23, maxSpk: 45, dn: 100 }, { minSpk: 46, maxSpk: 75, dn: 125 }, { minSpk: 76, maxSpk: 140, dn: 150 }, { minSpk: 141, maxSpk: 9999, dn: 200 }],
        maxPerBranch: 6
    },
    extra_I: {
        branch: [{ minSpk: 1, maxSpk: 1, dn: 25 }, { minSpk: 2, maxSpk: 2, dn: 32 }, { minSpk: 3, maxSpk: 3, dn: 40 }, { minSpk: 4, maxSpk: 6, dn: 50 }],
        main: [{ minSpk: 1, maxSpk: 8, dn: 65 }, { minSpk: 9, maxSpk: 18, dn: 80 }, { minSpk: 19, maxSpk: 35, dn: 100 }, { minSpk: 36, maxSpk: 60, dn: 125 }, { minSpk: 61, maxSpk: 120, dn: 150 }, { minSpk: 121, maxSpk: 9999, dn: 200 }],
        maxPerBranch: 6
    },
    extra_II: {
        branch: [{ minSpk: 1, maxSpk: 1, dn: 25 }, { minSpk: 2, maxSpk: 2, dn: 32 }, { minSpk: 3, maxSpk: 3, dn: 40 }, { minSpk: 4, maxSpk: 5, dn: 50 }],
        main: [{ minSpk: 1, maxSpk: 6, dn: 65 }, { minSpk: 7, maxSpk: 15, dn: 80 }, { minSpk: 16, maxSpk: 30, dn: 100 }, { minSpk: 31, maxSpk: 50, dn: 125 }, { minSpk: 51, maxSpk: 100, dn: 150 }, { minSpk: 101, maxSpk: 9999, dn: 200 }],
        maxPerBranch: 5
    }
};
// Generic fallback sizing (used when hazard not specified)
var FIRE_PIPE_SIZING = [
    { minSpk: 1, maxSpk: 2, dn: 25, desc: 'Ø25mm (1")' },
    { minSpk: 3, maxSpk: 3, dn: 32, desc: 'Ø32mm (1¼")' },
    { minSpk: 4, maxSpk: 4, dn: 40, desc: 'Ø40mm (1½")' },
    { minSpk: 5, maxSpk: 10, dn: 50, desc: 'Ø50mm (2")' },
    { minSpk: 11, maxSpk: 20, dn: 65, desc: 'Ø65mm (2½")' },
    { minSpk: 21, maxSpk: 40, dn: 80, desc: 'Ø80mm (3")' },
    { minSpk: 41, maxSpk: 100, dn: 100, desc: 'Ø100mm (4")' },
    { minSpk: 101, maxSpk: 150, dn: 150, desc: 'Ø150mm (6")' },
    { minSpk: 151, maxSpk: 9999, dn: 200, desc: 'Ø200mm (8")' }
];
// Lookup: sprinkler count → pipe DN (hazard-aware)
function firePipeDN(n, isBranch) {
    if (n <= 0)
        return 25;
    // Use hazard-specific table if available
    var hz = typeof currentFireHazard !== 'undefined' ? currentFireHazard : 'ordinary_I';
    var hzTable = FIRE_PIPE_SIZING_BY_HAZARD[hz];
    if (hzTable) {
        var table = isBranch ? hzTable.branch : hzTable.main;
        for (var i = 0; i < table.length; i++) {
            if (n >= table[i].minSpk && n <= table[i].maxSpk)
                return table[i].dn;
        }
        return table[table.length - 1].dn;
    }
    // Fallback to generic sizing
    for (var i = 0; i < FIRE_PIPE_SIZING.length; i++) {
        if (n >= FIRE_PIPE_SIZING[i].minSpk && n <= FIRE_PIPE_SIZING[i].maxSpk)
            return FIRE_PIPE_SIZING[i].dn;
    }
    return 200;
}
// Internal pipe ID from DN for Hazen-Williams (actual bore in mm)
var FIRE_PIPE_ID = { 25: 27.6, 32: 35.1, 40: 40.9, 50: 52.5, 65: 62.7, 80: 77.9, 100: 102.3, 125: 128.2, 150: 154.1, 200: 202.7 };
var _lastAutoSizeCount = 0;
var _fireSizeResults = null; // Last sizing results for panel display
// ═══════════════════════════════════════════════════════════════════════════════
// MASTER FUNCTION: fireAutoSizeAll()
// 1. Find/validate source  2. Build connectivity graph  3. Count downstream sprinklers
// 4. Split pipes at drops  5. Size each segment  6. Place reducers  7. Place caps
// 8. Calculate pressure losses  9. Show results
// ═══════════════════════════════════════════════════════════════════════════════
function fireAutoSizeAll(silent) {
    console.log('═══════════════════════════════════════════════════════');
    console.log('═══ 🔥 FIRE AUTO-SIZE ENGINE — NBC2016/NFPA13 ═══');
    console.log('═══════════════════════════════════════════════════════');
    svU(); // Undo checkpoint
    // ── Step 0: Gather fire pipes and sprinklers ──
    var firePipes = PP.filter(function (p) { return PIPE_SYS[p.sys] && PIPE_SYS[p.sys].isFire; });
    var sprinklers = PX.filter(function (f) { var inf = PLUMB_FIX[f.fxType]; return inf && inf._isSprinkler; });
    var nonDropPipes = firePipes.filter(function (p) { return !p._isFireDrop; });
    var dropPipes = firePipes.filter(function (p) { return p._isFireDrop; });
    console.log('📦 Found: ' + firePipes.length + ' fire pipes (' + nonDropPipes.length + ' mains/branches + ' + dropPipes.length + ' drops), ' + sprinklers.length + ' sprinklers');
    if (firePipes.length === 0) {
        if (!silent)
            document.getElementById('cMode').textContent = '⚠ No fire pipes found. Draw pipes first.';
        return 0;
    }
    if (sprinklers.length === 0) {
        if (!silent)
            document.getElementById('cMode').textContent = '⚠ No sprinklers found. Place sprinklers first.';
        return 0;
    }
    // ── Step 1: Find ALL source pipes (multi-source) ──
    var sourcePipes = _findFireSources(firePipes);
    if (sourcePipes.length === 0) {
        if (!silent) {
            document.getElementById('cMode').textContent = '⚠ No fire source defined! Use 🔥⚙ Size Panel → Set Source, or right-click pipe → Mark as Source';
        }
        return 0;
    }
    var srcTags = sourcePipes.map(function (s) { return s.tag; });
    console.log('🔵 SOURCES (' + sourcePipes.length + '): ' + srcTags.join(', '));
    // ── Step 2: Build undirected connectivity graph ──
    var graph = _buildFireGraph(firePipes);
    // ── Step 3: Multi-root BFS from ALL sources to build directed tree ──
    var tree = _bfsFireTree(graph, srcTags);
    var treeSize = Object.keys(tree).length;
    console.log('🌳 BFS tree: ' + treeSize + ' of ' + firePipes.length + ' pipes reachable from ' + sourcePipes.length + ' source(s)');
    if (treeSize < firePipes.length) {
        console.warn('  ⚠ ' + (firePipes.length - treeSize) + ' pipes NOT reachable from any source — check connectivity!');
        firePipes.forEach(function (p) {
            if (!tree[p.tag] && !p._isFireDrop)
                console.warn('    UNREACHABLE: ' + p.tag + ' (' + p.sys + ')');
        });
    }
    // ── Step 4: Count downstream sprinklers for each pipe ──
    var spkMap = _countDownstreamSprinklers(tree, firePipes, sprinklers);
    // ── Step 5: Split pipes at drop points (progressive sizing) ──
    var splitResult = _splitFirePipesAtDrops(tree, spkMap, firePipes);
    // ── Step 6: Size every fire pipe by downstream sprinkler count ──
    var sizeResult = _sizeAllFirePipes(spkMap);
    // ── Step 7: Place reducers at size transitions ──
    var reducerCount = _placeFireReducers();
    // ── Step 7.5: Place tee/cross fittings at junctions ──
    var junctionCount = _placeFireJunctionFittings();
    // ── Step 8: Place caps at dead-end open pipes ──
    var capCount = _placeFireCaps(firePipes);
    // ── Step 9: Pressure loss calculation ──
    var pressResult = _calcFirePressureLoss(sourcePipes, sprinklers);
    // ── Step 10: Build results summary ──
    _fireSizeResults = {
        source: srcTags.join(', '),
        sourceCount: sourcePipes.length,
        totalSprinklers: sprinklers.length,
        pipesResized: sizeResult.resized,
        pipesSplit: splitResult.split,
        reducers: reducerCount,
        caps: capCount,
        totalPressLoss: pressResult.totalLoss,
        criticalPath: pressResult.criticalPath,
        details: sizeResult.details,
        pressDetails: pressResult.pipeDetails
    };
    _lastAutoSizeCount = sprinklers.length;
    uSch();
    draw();
    var msg = '🔥 Auto-Sized: ' + sizeResult.resized + ' pipes | ' + sprinklers.length + ' sprinklers | ' +
        sourcePipes.length + ' source(s) | ' + reducerCount + ' reducers | ' + junctionCount + ' tee/cross | ' + capCount + ' caps | Loss: ' + pressResult.totalLoss.toFixed(3) + ' bar';
    if (!silent)
        document.getElementById('cMode').textContent = msg;
    console.log('✅ ' + msg);
    return sizeResult.resized;
}
// ═══ FIND ALL FIRE SOURCE PIPES (multi-source) ═══
function _findFireSources(firePipes) {
    var sources = [];
    // Collect all explicitly marked sources
    firePipes.forEach(function (p) {
        if (p._isSource || p._isInlet)
            sources.push(p);
        else if (p._sourceP || p._inletPressure) {
            if (!sources.some(function (s) { return s.id === p.id; }))
                sources.push(p);
        }
    });
    // Check PIPE_SOURCES (wet risers etc.)
    if (sources.length === 0 && typeof PIPE_SOURCES !== 'undefined') {
        PIPE_SOURCES.forEach(function (s) {
            if (s.sys === 'FSM' || s.sys === 'FSB' || s.sys === 'FHM') {
                var best = null, bestD = 9999;
                firePipes.forEach(function (fp) {
                    var d = Math.sqrt((fp.start.x - s.x) ** 2 + (fp.start.y - s.y) ** 2);
                    if (d < bestD) {
                        bestD = d;
                        best = fp;
                    }
                    d = Math.sqrt((fp.end.x - s.x) ** 2 + (fp.end.y - s.y) ** 2);
                    if (d < bestD) {
                        bestD = d;
                        best = fp;
                    }
                });
                if (best && bestD < 100) {
                    if (!sources.some(function (ex) { return ex.id === best.id; })) {
                        sources.push(best);
                        // Set source endpoint to the end closest to PIPE_SOURCE
                        var ds = Math.sqrt((best.start.x - s.x) ** 2 + (best.start.y - s.y) ** 2);
                        var de = Math.sqrt((best.end.x - s.x) ** 2 + (best.end.y - s.y) ** 2);
                        if (ds <= de) {
                            best._sourceEndX = best.start.x;
                            best._sourceEndY = best.start.y;
                        }
                        else {
                            best._sourceEndX = best.end.x;
                            best._sourceEndY = best.end.y;
                        }
                    }
                }
            }
        });
    }
    // No fallback — source MUST be explicitly defined by user
    // Use 🔥⚙ Size Panel → Set Source, or right-click pipe → Mark as Source
    if (sources.length === 0) {
        console.warn('⚠ No fire source defined! User must set source via Size Panel or right-click menu.');
    }
    // Auto-compute source endpoints for any that don't have them
    sources.forEach(function (src) {
        if (src._sourceEndX !== undefined)
            return;
        var startConns = 0, endConns = 0;
        PP.forEach(function (oth) {
            if (oth.id === src.id)
                return;
            if (!PIPE_SYS[oth.sys] || !PIPE_SYS[oth.sys].isFire || oth._isFireDrop)
                return;
            var ds1 = Math.sqrt((src.start.x - oth.start.x) ** 2 + (src.start.y - oth.start.y) ** 2);
            var ds2 = Math.sqrt((src.start.x - oth.end.x) ** 2 + (src.start.y - oth.end.y) ** 2);
            if (Math.min(ds1, ds2) < 35)
                startConns++;
            var de1 = Math.sqrt((src.end.x - oth.start.x) ** 2 + (src.end.y - oth.start.y) ** 2);
            var de2 = Math.sqrt((src.end.x - oth.end.x) ** 2 + (src.end.y - oth.end.y) ** 2);
            if (Math.min(de1, de2) < 35)
                endConns++;
        });
        if (startConns < endConns) {
            src._sourceEndX = src.start.x;
            src._sourceEndY = src.start.y;
        }
        else if (endConns < startConns) {
            src._sourceEndX = src.end.x;
            src._sourceEndY = src.end.y;
        }
        else {
            if (src.start.x <= src.end.x) {
                src._sourceEndX = src.start.x;
                src._sourceEndY = src.start.y;
            }
            else {
                src._sourceEndX = src.end.x;
                src._sourceEndY = src.end.y;
            }
        }
    });
    return sources;
}
// Legacy wrapper
function _findFireSource(firePipes) { var s = _findFireSources(firePipes); return s.length > 0 ? s[0] : null; }
// ═══ BUILD UNDIRECTED CONNECTIVITY GRAPH ═══
function _buildFireGraph(firePipes) {
    var SNAP = 35; // connection tolerance px (increased from 25 for better connectivity)
    var g = {};
    firePipes.forEach(function (p) { g[p.tag] = { pipe: p, adj: [] }; });
    var connCount = 0;
    firePipes.forEach(function (a) {
        firePipes.forEach(function (b) {
            if (a.id === b.id)
                return;
            if (g[a.tag].adj.indexOf(b.tag) >= 0)
                return; // Already connected
            // Endpoint-to-endpoint
            var d1 = Math.sqrt((a.end.x - b.start.x) ** 2 + (a.end.y - b.start.y) ** 2);
            var d2 = Math.sqrt((a.end.x - b.end.x) ** 2 + (a.end.y - b.end.y) ** 2);
            var d3 = Math.sqrt((a.start.x - b.start.x) ** 2 + (a.start.y - b.start.y) ** 2);
            var d4 = Math.sqrt((a.start.x - b.end.x) ** 2 + (a.start.y - b.end.y) ** 2);
            // Body projection (T-branch): a.start onto b body
            var bl = Math.sqrt((b.end.x - b.start.x) ** 2 + (b.end.y - b.start.y) ** 2);
            var d5 = 999;
            if (bl > 5) {
                var tb = Math.max(0, Math.min(1, ((a.start.x - b.start.x) * (b.end.x - b.start.x) + (a.start.y - b.start.y) * (b.end.y - b.start.y)) / (bl * bl)));
                d5 = Math.sqrt((a.start.x - (b.start.x + tb * (b.end.x - b.start.x))) ** 2 + (a.start.y - (b.start.y + tb * (b.end.y - b.start.y))) ** 2);
            }
            // a.end onto b body
            var d6 = 999;
            if (bl > 5) {
                var tb2 = Math.max(0, Math.min(1, ((a.end.x - b.start.x) * (b.end.x - b.start.x) + (a.end.y - b.start.y) * (b.end.y - b.start.y)) / (bl * bl)));
                d6 = Math.sqrt((a.end.x - (b.start.x + tb2 * (b.end.x - b.start.x))) ** 2 + (a.end.y - (b.start.y + tb2 * (b.end.y - b.start.y))) ** 2);
            }
            // Also check b endpoints onto a body
            var al = Math.sqrt((a.end.x - a.start.x) ** 2 + (a.end.y - a.start.y) ** 2);
            var d7 = 999, d8 = 999;
            if (al > 5) {
                var ta1 = Math.max(0, Math.min(1, ((b.start.x - a.start.x) * (a.end.x - a.start.x) + (b.start.y - a.start.y) * (a.end.y - a.start.y)) / (al * al)));
                d7 = Math.sqrt((b.start.x - (a.start.x + ta1 * (a.end.x - a.start.x))) ** 2 + (b.start.y - (a.start.y + ta1 * (a.end.y - a.start.y))) ** 2);
                var ta2 = Math.max(0, Math.min(1, ((b.end.x - a.start.x) * (a.end.x - a.start.x) + (b.end.y - a.start.y) * (a.end.y - a.start.y)) / (al * al)));
                d8 = Math.sqrt((b.end.x - (a.start.x + ta2 * (a.end.x - a.start.x))) ** 2 + (b.end.y - (a.start.y + ta2 * (a.end.y - a.start.y))) ** 2);
            }
            var minD = Math.min(d1, d2, d3, d4, d5, d6, d7, d8);
            if (minD < SNAP) {
                g[a.tag].adj.push(b.tag);
                if (g[b.tag].adj.indexOf(a.tag) < 0)
                    g[b.tag].adj.push(a.tag);
                connCount++;
            }
        });
        // _branchFrom linkage
        if (a._branchFrom && g[a._branchFrom]) {
            if (g[a.tag].adj.indexOf(a._branchFrom) < 0)
                g[a.tag].adj.push(a._branchFrom);
            if (g[a._branchFrom].adj.indexOf(a.tag) < 0)
                g[a._branchFrom].adj.push(a.tag);
        }
    });
    // Log connectivity
    console.log('🔗 Fire graph: ' + firePipes.length + ' pipes, ' + connCount + ' connections');
    var isolated = 0;
    Object.keys(g).forEach(function (t) {
        if (g[t].adj.length === 0) {
            isolated++;
            console.warn('  ⚠ ISOLATED: ' + t);
        }
    });
    if (isolated > 0)
        console.warn('  ⚠ ' + isolated + ' isolated pipes (not connected to anything)');
    return g;
}
// ═══ MULTI-ROOT BFS FROM SOURCES → DIRECTED TREE ═══
function _bfsFireTree(graph, srcTagOrArray) {
    var tree = {}; // tag → {parent,children,depth}
    var queue = [], visited = {};
    // Accept single tag or array of tags
    var srcTags = Array.isArray(srcTagOrArray) ? srcTagOrArray : [srcTagOrArray];
    srcTags.forEach(function (st) {
        if (!st)
            return;
        tree[st] = { parent: null, children: [], depth: 0 };
        queue.push(st);
        visited[st] = true;
    });
    var iter = 0, maxIter = Object.keys(graph).length * 3;
    while (queue.length > 0 && iter < maxIter) {
        iter++;
        var ct = queue.shift();
        if (!graph[ct])
            continue;
        graph[ct].adj.forEach(function (nt) {
            if (visited[nt])
                return;
            visited[nt] = true;
            tree[nt] = { parent: ct, children: [], depth: (tree[ct] ? tree[ct].depth : 0) + 1 };
            if (tree[ct])
                tree[ct].children.push(nt);
            queue.push(nt);
        });
    }
    return tree;
}
// ═══ COUNT DOWNSTREAM SPRINKLERS FOR EACH PIPE ═══
function _countDownstreamSprinklers(tree, firePipes, sprinklers) {
    var spkMap = {}; // tag → downstream sprinkler count
    // Step A: Map each sprinkler to its drop pipe, and each drop pipe to its parent
    var spkToDrop = {}; // sprinkler tag → drop pipe tag
    var dropToParent = {}; // drop pipe tag → parent pipe tag
    PP.forEach(function (p) {
        if (p._isFireDrop && p._connFixture) {
            spkToDrop[p._connFixture] = p.tag;
            dropToParent[p.tag] = p._branchFrom || null;
        }
    });
    console.log('  📌 Sprinkler→Drop map: ' + Object.keys(spkToDrop).length + ' entries');
    console.log('  📌 Drop→Parent map: ' + Object.keys(dropToParent).length + ' entries');
    // Step B: Count sprinklers directly connected to each pipe via drops
    var directSpk = {}; // pipe tag → count of sprinklers whose drop has _branchFrom = this pipe
    firePipes.forEach(function (p) { directSpk[p.tag] = 0; });
    PP.forEach(function (dp) {
        if (dp._isFireDrop && dp._connFixture && dp._branchFrom) {
            if (directSpk[dp._branchFrom] !== undefined) {
                directSpk[dp._branchFrom]++;
            }
            else {
                console.warn('  ⚠ Drop ' + dp.tag + ' _branchFrom=' + dp._branchFrom + ' not found in fire pipes');
            }
            // The drop pipe itself feeds 1 sprinkler
            directSpk[dp.tag] = 1;
        }
    });
    // Step C: Also count sprinklers connected via GEOMETRY (not just _branchFrom)
    // This catches cases where _branchFrom isn't set but the drop physically connects to a pipe
    var SNAP_GEO = 30;
    PP.forEach(function (dp) {
        if (!dp._isFireDrop || !dp._connFixture)
            return;
        if (dp._branchFrom && directSpk[dp._branchFrom] !== undefined)
            return; // Already counted
        // Find which non-drop fire pipe this drop physically connects to
        var bestPipe = null, bestDist = SNAP_GEO;
        firePipes.forEach(function (fp) {
            if (fp._isFireDrop)
                return;
            // Check both endpoints of drop against body of pipe
            [dp.start, dp.end].forEach(function (dpEp) {
                var pdx = fp.end.x - fp.start.x, pdy = fp.end.y - fp.start.y;
                var plsq = pdx * pdx + pdy * pdy;
                if (plsq < 1)
                    return;
                var t = Math.max(0, Math.min(1, ((dpEp.x - fp.start.x) * pdx + (dpEp.y - fp.start.y) * pdy) / plsq));
                var px = fp.start.x + t * pdx, py = fp.start.y + t * pdy;
                var d = Math.sqrt((dpEp.x - px) ** 2 + (dpEp.y - py) ** 2);
                if (d < bestDist) {
                    bestDist = d;
                    bestPipe = fp;
                }
            });
            // Also check endpoint-to-endpoint
            [fp.start, fp.end].forEach(function (fpEp) {
                [dp.start, dp.end].forEach(function (dpEp) {
                    var d = Math.sqrt((dpEp.x - fpEp.x) ** 2 + (dpEp.y - fpEp.y) ** 2);
                    if (d < bestDist) {
                        bestDist = d;
                        bestPipe = fp;
                    }
                });
            });
        });
        if (bestPipe) {
            directSpk[bestPipe.tag] = (directSpk[bestPipe.tag] || 0) + 1;
            dp._branchFrom = bestPipe.tag; // Fix the linkage
            console.log('  🔗 Geo-linked drop ' + dp.tag + ' → ' + bestPipe.tag + ' (dist=' + bestDist.toFixed(1) + 'px)');
        }
    });
    // Debug: show direct sprinkler counts
    firePipes.forEach(function (p) {
        if (!p._isFireDrop && directSpk[p.tag] > 0)
            console.log('  🎯 ' + p.tag + ' has ' + directSpk[p.tag] + ' direct sprinkler(s)');
    });
    // Step D: Recursive downstream count using tree structure
    function countDown(tag) {
        if (spkMap[tag] !== undefined)
            return spkMap[tag];
        if (!tree[tag]) {
            spkMap[tag] = directSpk[tag] || 0;
            return spkMap[tag];
        }
        var count = directSpk[tag] || 0;
        tree[tag].children.forEach(function (ch) {
            count += countDown(ch);
        });
        spkMap[tag] = count;
        return count;
    }
    // Start counting from all tree nodes
    Object.keys(tree).forEach(function (t) { countDown(t); });
    // Also handle pipes not in tree (disconnected)
    firePipes.forEach(function (p) {
        if (spkMap[p.tag] === undefined)
            spkMap[p.tag] = directSpk[p.tag] || 0;
    });
    console.log('📊 Downstream sprinkler counts:');
    firePipes.forEach(function (p) {
        if (!p._isFireDrop)
            console.log('  ' + p.tag + ' → ' + spkMap[p.tag] + ' sprinklers downstream (direct:' +
                (directSpk[p.tag] || 0) + ', depth:' + (tree[p.tag] ? tree[p.tag].depth : 'N/A') + ')');
    });
    return spkMap;
}
// ═══ SPLIT PIPES AT JUNCTION POINTS (drops + branch tees) ═══
function _splitFirePipesAtDrops(tree, spkMap, firePipes) {
    var splitCount = 0;
    var pipesToSplit = [];
    // Find ALL junction points on each pipe: drops AND child branch connections
    firePipes.forEach(function (pipe) {
        if (pipe._isFireDrop)
            return;
        var junctions = []; // {tag,type:'drop'|'branch',t,x,y,spkCarried}
        // A) Find drops that branch from this pipe
        PP.forEach(function (dp) {
            if (dp._isFireDrop && dp._branchFrom === pipe.tag) {
                var dx = pipe.end.x - pipe.start.x, dy = pipe.end.y - pipe.start.y;
                var lsq = dx * dx + dy * dy;
                var t = 0.5;
                if (lsq > 1) {
                    t = Math.max(0.01, Math.min(0.99, ((dp.start.x - pipe.start.x) * dx + (dp.start.y - pipe.start.y) * dy) / lsq));
                }
                junctions.push({ tag: dp.tag, type: 'drop', t: t,
                    x: pipe.start.x + t * dx, y: pipe.start.y + t * dy,
                    spkCarried: 1 }); // Each drop carries 1 sprinkler
            }
        });
        // B) Find child BRANCH pipes (non-drop) that connect to the BODY of this pipe
        // (not at endpoints — endpoint connections are already handled by the tree)
        if (tree[pipe.tag]) {
            tree[pipe.tag].children.forEach(function (childTag) {
                var childPipe = PP.find(function (p) { return p.tag === childTag; });
                if (!childPipe || childPipe._isFireDrop)
                    return;
                // Check if child connects to BODY of parent (T-branch) vs endpoint
                var dx = pipe.end.x - pipe.start.x, dy = pipe.end.y - pipe.start.y;
                var lsq = dx * dx + dy * dy;
                if (lsq < 1)
                    return;
                // Project child's endpoints onto parent pipe
                var bestT = null, bestD = 30;
                [childPipe.start, childPipe.end].forEach(function (cp) {
                    var t = ((cp.x - pipe.start.x) * dx + (cp.y - pipe.start.y) * dy) / lsq;
                    // Only count as body T-branch if not near endpoints (t between 0.05 and 0.95)
                    if (t > 0.05 && t < 0.95) {
                        var px = pipe.start.x + t * dx, py = pipe.start.y + t * dy;
                        var d = Math.sqrt((cp.x - px) ** 2 + (cp.y - py) ** 2);
                        if (d < bestD) {
                            bestD = d;
                            bestT = t;
                        }
                    }
                });
                if (bestT !== null) {
                    var bx = pipe.start.x + bestT * dx, by = pipe.start.y + bestT * dy;
                    var childSpk = spkMap[childTag] || 0;
                    junctions.push({ tag: childTag, type: 'branch', t: bestT,
                        x: bx, y: by, spkCarried: childSpk });
                }
            });
        }
        if (junctions.length < 2)
            return; // Need 2+ junctions to justify splitting
        pipesToSplit.push({ pipe: pipe, junctions: junctions });
    });
    console.log('✂ Found ' + pipesToSplit.length + ' pipes to split');
    // Process each pipe
    pipesToSplit.forEach(function (item) {
        var pipe = item.pipe;
        var juncs = item.junctions;
        // Determine flow direction: which end is closer to source (parent)
        var srcSideIsStart = true;
        if (tree[pipe.tag] && tree[pipe.tag].parent) {
            var parentTag = tree[pipe.tag].parent;
            var parentPipe = PP.find(function (p) { return p.tag === parentTag; });
            if (parentPipe) {
                var dToStart = Math.min(Math.sqrt((pipe.start.x - parentPipe.start.x) ** 2 + (pipe.start.y - parentPipe.start.y) ** 2), Math.sqrt((pipe.start.x - parentPipe.end.x) ** 2 + (pipe.start.y - parentPipe.end.y) ** 2));
                var dToEnd = Math.min(Math.sqrt((pipe.end.x - parentPipe.start.x) ** 2 + (pipe.end.y - parentPipe.start.y) ** 2), Math.sqrt((pipe.end.x - parentPipe.end.x) ** 2 + (pipe.end.y - parentPipe.end.y) ** 2));
                srcSideIsStart = (dToStart <= dToEnd);
            }
        }
        // Sort junctions by position along pipe (from source side)
        if (srcSideIsStart) {
            juncs.sort(function (a, b) { return a.t - b.t; });
        }
        else {
            juncs.sort(function (a, b) { return b.t - a.t; });
        }
        // Merge junctions that are very close together (same T-point)
        var merged = [];
        juncs.forEach(function (j) {
            if (merged.length > 0 && Math.abs(j.t - merged[merged.length - 1].t) < 0.03) {
                // Merge: add sprinkler count to existing junction
                merged[merged.length - 1].spkCarried += j.spkCarried;
                merged[merged.length - 1].tags = (merged[merged.length - 1].tags || [merged[merged.length - 1].tag]);
                merged[merged.length - 1].tags.push(j.tag);
            }
            else {
                merged.push({ tag: j.tag, type: j.type, t: j.t, x: j.x, y: j.y, spkCarried: j.spkCarried });
            }
        });
        juncs = merged;
        var totalSpkDownstream = spkMap[pipe.tag] || 0;
        var dx = pipe.end.x - pipe.start.x, dy = pipe.end.y - pipe.start.y;
        // Remove old pipe
        var ppIdx = PP.indexOf(pipe);
        if (ppIdx < 0)
            return;
        var newPipes = [];
        var prevPt = srcSideIsStart ? { x: pipe.start.x, y: pipe.start.y } : { x: pipe.end.x, y: pipe.end.y };
        var spkRemaining = totalSpkDownstream;
        for (var di = 0; di < juncs.length; di++) {
            var junc = juncs[di];
            // Segment BEFORE this junction carries all remaining sprinklers
            var segDist = Math.sqrt((junc.x - prevPt.x) ** 2 + (junc.y - prevPt.y) ** 2);
            if (segDist > 2) { // Skip zero-length segments
                var segSize = firePipeDN(spkRemaining);
                var segPipe = {
                    id: Date.now() + di * 7 + Math.floor(Math.random() * 1000),
                    sys: pipe.sys, tag: pipe.tag + (di === 0 ? '' : '.' + (di + 1)),
                    start: { x: prevPt.x, y: prevPt.y }, end: { x: junc.x, y: junc.y },
                    size: segSize, material: pipe.material || 'MSGALV',
                    elev: pipe.elev || 3500,
                    _branchFrom: di === 0 ? pipe._branchFrom : (newPipes.length > 0 ? newPipes[newPipes.length - 1].tag : pipe._branchFrom),
                    _autoSized: true, _spkDown: spkRemaining, _splitFrom: pipe.tag
                };
                newPipes.push(segPipe);
            }
            // After this junction, subtract the sprinklers that branch off here
            spkRemaining -= junc.spkCarried;
            if (spkRemaining < 0)
                spkRemaining = 0;
            // Update drop pipe's _branchFrom to point to correct segment
            if (junc.type === 'drop') {
                var dropPipe = PP.find(function (p) { return p.tag === junc.tag; });
                if (dropPipe && newPipes.length > 0)
                    dropPipe._branchFrom = newPipes[newPipes.length - 1].tag;
            }
            prevPt = { x: junc.x, y: junc.y };
        }
        // Final segment (after last junction to pipe endpoint)
        var endPt = srcSideIsStart ? { x: pipe.end.x, y: pipe.end.y } : { x: pipe.start.x, y: pipe.start.y };
        var endDist = Math.sqrt((prevPt.x - endPt.x) ** 2 + (prevPt.y - endPt.y) ** 2);
        if (endDist > 5) {
            var endSize = firePipeDN(Math.max(spkRemaining, 0));
            newPipes.push({
                id: Date.now() + juncs.length * 7 + 99 + Math.floor(Math.random() * 1000),
                sys: pipe.sys, tag: pipe.tag + '.' + (juncs.length + 1),
                start: { x: prevPt.x, y: prevPt.y }, end: { x: endPt.x, y: endPt.y },
                size: endSize, material: pipe.material || 'MSGALV',
                elev: pipe.elev || 3500,
                _branchFrom: newPipes.length > 0 ? newPipes[newPipes.length - 1].tag : pipe._branchFrom,
                _autoSized: true, _spkDown: Math.max(spkRemaining, 0), _splitFrom: pipe.tag,
                _isDeadEnd: spkRemaining <= 0
            });
        }
        // Replace original pipe with segments
        PP.splice(ppIdx, 1);
        newPipes.forEach(function (np) { PP.push(np); });
        // Update spkMap for new segment tags
        newPipes.forEach(function (np) { spkMap[np.tag] = np._spkDown; });
        splitCount++;
        console.log('✂ Split ' + pipe.tag + ' into ' + newPipes.length + ' segs: ' +
            newPipes.map(function (np) { return np.tag + '(' + np._spkDown + 'spk→Ø' + np.size + ')'; }).join(' → '));
    });
    return { split: splitCount };
}
// ═══ SIZE ALL FIRE PIPES BY DOWNSTREAM SPRINKLER COUNT ═══
function _sizeAllFirePipes(spkMap) {
    var resized = 0, details = [];
    console.log('📏 Sizing all fire pipes...');
    PP.forEach(function (p) {
        if (!PIPE_SYS[p.sys] || !PIPE_SYS[p.sys].isFire)
            return;
        var sc = spkMap[p.tag];
        if (sc === undefined) {
            // For drop pipes, size=25
            if (p._isFireDrop) {
                sc = 1;
                spkMap[p.tag] = 1;
            }
            else {
                sc = 0;
                spkMap[p.tag] = 0;
                console.warn('  ⚠ ' + p.tag + ' not in spkMap — defaulting to 0 sprinklers');
            }
        }
        var isBranch = (p.sys === 'FSB' || p.sys === 'FSD');
        var newSize = firePipeDN(sc, isBranch);
        // Drop pipes always 25mm
        if (p._isFireDrop)
            newSize = 25;
        var oldSize = p.size;
        p.size = newSize;
        p._autoSized = true;
        p._spkDown = sc;
        if (oldSize !== newSize) {
            resized++;
            details.push({ tag: p.tag, sys: p.sys, old: oldSize, new_: newSize, spk: sc });
            console.log('  📏 ' + p.tag + ': Ø' + oldSize + ' → Ø' + newSize + ' (' + sc + ' spk downstream)');
        }
        else {
            console.log('  ✓ ' + p.tag + ': Ø' + newSize + ' unchanged (' + sc + ' spk downstream)');
        }
    });
    console.log('📏 Total resized: ' + resized + ' pipes');
    return { resized: resized, details: details };
}
// ═══ PLACE REDUCERS AT SIZE TRANSITIONS (offset 300mm BEFORE junction) ═══
function _placeFireReducers() {
    var count = 0;
    // Remove old auto-placed fire reducers
    PF = PF.filter(function (f) { return !(f._autoReducer && f._fireFitting); });
    var firePipes = PP.filter(function (p) { return PIPE_SYS[p.sys] && PIPE_SYS[p.sys].isFire && !p._isFireDrop; });
    var SNAP = 35;
    // Reducer offset: 300mm from junction, placed on the LARGER pipe side (NOT on the joint)
    var REDUCER_OFFSET_MM = 300;
    var reducerOffsetPx = REDUCER_OFFSET_MM / 1000 * ppm; // Convert mm → pixels
    firePipes.forEach(function (p) {
        // Check each endpoint for connection to different-sized fire pipe
        ['start', 'end'].forEach(function (ep) {
            var px = p[ep].x, py = p[ep].y;
            firePipes.forEach(function (other) {
                if (other.id === p.id)
                    return;
                if (other._isFireDrop)
                    return;
                var d1 = Math.sqrt((px - other.start.x) ** 2 + (py - other.start.y) ** 2);
                var d2 = Math.sqrt((px - other.end.x) ** 2 + (py - other.end.y) ** 2);
                var connDist = Math.min(d1, d2);
                if (connDist > SNAP)
                    return;
                if (parseInt(p.size) === parseInt(other.size))
                    return;
                // Only place reducer once (from larger to smaller side)
                if (parseInt(p.size) < parseInt(other.size))
                    return;
                // Check if reducer already exists here
                var exists = PF.some(function (f) { return f._fireFitting && Math.sqrt((f.x - px) ** 2 + (f.y - py) ** 2) < (reducerOffsetPx + 10); });
                if (exists)
                    return;
                // Direction: from junction point BACK into the larger pipe by 300mm
                var otherEp = p[ep === 'start' ? 'end' : 'start'];
                var ang = Math.atan2(otherEp.y - py, otherEp.x - px);
                // Offset position: 300mm BEFORE junction INTO the larger pipe (not on joint/node)
                var rdX = px + Math.cos(ang) * reducerOffsetPx;
                var rdY = py + Math.sin(ang) * reducerOffsetPx;
                PF.push({
                    id: Date.now() + count * 3, tp: 'reducer', sys: p.sys, x: rdX, y: rdY,
                    _angle: ang, size: Math.max(parseInt(p.size), parseInt(other.size)),
                    _fromSize: parseInt(p.size), _toSize: parseInt(other.size),
                    lb: p.size + '→' + other.size,
                    _autoReducer: true, _fireFitting: true,
                    tag: 'RD-' + String(count + 1).padStart(2, '0')
                });
                // Store reducer info on pipe
                if (ep === 'start') {
                    p._reducerAtStart = true;
                    p._reducerFromS = p.size;
                    p._reducerToS = other.size;
                }
                else {
                    p._reducerAtEnd = true;
                    p._reducerFromE = p.size;
                    p._reducerToE = other.size;
                }
                count++;
                console.log('  🔧 Reducer ' + p.size + '→' + other.size + ' at ' + p.tag + '.' + ep + ' (offset ' + REDUCER_OFFSET_MM + 'mm BEFORE junction)');
            });
        });
    });
    console.log('🔧 Placed ' + count + ' reducers (each ' + REDUCER_OFFSET_MM + 'mm before junction — NOT on joint/node)');
    return count;
}
// ═══ PLACE TEE/CROSS FITTINGS AT FIRE PIPE JUNCTIONS ═══
function _placeFireJunctionFittings() {
    var count = 0;
    // Remove old auto-placed junction fittings
    PF = PF.filter(function (f) { return !(f._autoJunction && f._fireFitting); });
    var firePipes = PP.filter(function (p) { return PIPE_SYS[p.sys] && PIPE_SYS[p.sys].isFire && !p._isFireDrop; });
    var SNAP = 35;
    // Build junction map — group pipe endpoints that meet at the same point
    var jMap = {};
    firePipes.forEach(function (p) {
        ['start', 'end'].forEach(function (ep) {
            var px = Math.round(p[ep].x), py = Math.round(p[ep].y);
            var key = px + '_' + py;
            // Search for existing junction within SNAP
            var found = null;
            for (var k in jMap) {
                if (Math.sqrt((jMap[k].x - p[ep].x) ** 2 + (jMap[k].y - p[ep].y) ** 2) < SNAP) {
                    found = k;
                    break;
                }
            }
            if (found) {
                if (!jMap[found].tags[p.tag]) {
                    jMap[found].pipes.push(p);
                    jMap[found].tags[p.tag] = true;
                }
            }
            else {
                var o = { x: p[ep].x, y: p[ep].y, pipes: [p], tags: {} };
                o.tags[p.tag] = true;
                jMap[key] = o;
            }
        });
    });
    // Also count drop pipes connecting to each junction
    var dropPipes = PP.filter(function (p) { return p._isFireDrop; });
    dropPipes.forEach(function (dp) {
        ['start', 'end'].forEach(function (ep) {
            for (var k in jMap) {
                if (Math.sqrt((jMap[k].x - dp[ep].x) ** 2 + (jMap[k].y - dp[ep].y) ** 2) < SNAP) {
                    if (!jMap[k].tags[dp.tag]) {
                        jMap[k].pipes.push(dp);
                        jMap[k].tags[dp.tag] = true;
                    }
                    break;
                }
            }
        });
    });
    // Place fittings based on pipe count at junction
    for (var k in jMap) {
        var j = jMap[k];
        var pipeCount = j.pipes.length;
        if (pipeCount < 3)
            continue; // Need at least 3 pipes for a tee
        // Check if reducer already exists here
        var hasReducer = PF.some(function (f) { return f._fireFitting && f.tp === 'reducer' && Math.sqrt((f.x - j.x) ** 2 + (f.y - j.y) ** 2) < SNAP; });
        var tp = pipeCount >= 4 ? 'cross' : 'tee';
        // Compute angle from dominant pipe direction
        var mainPipe = j.pipes.reduce(function (best, p) {
            var l = Math.sqrt((p.end.x - p.start.x) ** 2 + (p.end.y - p.start.y) ** 2);
            return l > (best ? best._l : 0) ? { p: p, _l: l } : best;
        }, null);
        var ang = mainPipe ? Math.atan2(mainPipe.p.end.y - mainPipe.p.start.y, mainPipe.p.end.x - mainPipe.p.start.x) : 0;
        var col = PIPE_SYS[j.pipes[0].sys] ? PIPE_SYS[j.pipes[0].sys].col : '#D50000';
        PF.push({
            id: Date.now() + count * 7, tp: tp, sys: j.pipes[0].sys, x: j.x, y: j.y,
            _angle: ang, size: parseInt(j.pipes[0].size) || 25,
            _autoJunction: true, _fireFitting: true,
            tag: (tp === 'cross' ? 'CX' : 'TE') + '-' + String(count + 1).padStart(2, '0')
        });
        count++;
    }
    console.log('🔧 Placed ' + count + ' tee/cross junction fittings');
    return count;
}
// ═══ PLACE CAPS AT DEAD-END OPEN PIPES ═══
function _placeFireCaps(firePipes) {
    var count = 0;
    // Remove old auto-placed caps
    PF = PF.filter(function (f) { return !(f._autoCap && f._fireFitting); });
    var allFire = PP.filter(function (p) { return PIPE_SYS[p.sys] && PIPE_SYS[p.sys].isFire; });
    var SNAP = 35;
    allFire.forEach(function (p) {
        if (p._isFireDrop)
            return;
        ['start', 'end'].forEach(function (ep) {
            var px = p[ep].x, py = p[ep].y;
            var isConnected = false;
            // Source pipe endpoints are always connected
            if (p._isSource || p._isInlet || p._sourceP)
                isConnected = true;
            // Check connection to other pipes (endpoints + body projection)
            allFire.forEach(function (other) {
                if (other.id === p.id)
                    return;
                var d1 = Math.sqrt((px - other.start.x) ** 2 + (py - other.start.y) ** 2);
                var d2 = Math.sqrt((px - other.end.x) ** 2 + (py - other.end.y) ** 2);
                if (Math.min(d1, d2) < SNAP)
                    isConnected = true;
                // Also check body projection (T-branch connections)
                var odx = other.end.x - other.start.x, ody = other.end.y - other.start.y;
                var olsq = odx * odx + ody * ody;
                if (olsq > 25) {
                    var ot = Math.max(0, Math.min(1, ((px - other.start.x) * odx + (py - other.start.y) * ody) / olsq));
                    var opx = other.start.x + ot * odx, opy = other.start.y + ot * ody;
                    if (Math.sqrt((px - opx) ** 2 + (py - opy) ** 2) < SNAP)
                        isConnected = true;
                }
            });
            // Check connection to existing fittings (including auto-placed reducers)
            PF.forEach(function (f) {
                if (Math.sqrt((px - f.x) ** 2 + (py - f.y) ** 2) < (SNAP + 10))
                    isConnected = true;
            });
            // Check connection to source markers
            if (typeof PIPE_SOURCES !== 'undefined') {
                PIPE_SOURCES.forEach(function (s) {
                    if (Math.sqrt((px - s.x) ** 2 + (py - s.y) ** 2) < SNAP)
                        isConnected = true;
                });
            }
            if (!isConnected) {
                // Check not already capped
                var hasCap = PF.some(function (f) { return f.tp === 'cap' && Math.sqrt((f.x - px) ** 2 + (f.y - py) ** 2) < 20; });
                if (!hasCap) {
                    var ang = Math.atan2(p[ep === 'start' ? 'end' : 'start'].y - py, p[ep === 'start' ? 'end' : 'start'].x - px);
                    PF.push({
                        id: Date.now() + count * 3 + 7777, tp: 'cap', sys: p.sys, x: px, y: py,
                        _angle: ang + Math.PI, size: p.size,
                        _autoCap: true, _fireFitting: true,
                        tag: 'CAP-' + String(count + 1).padStart(2, '0')
                    });
                    count++;
                }
            }
        });
    });
    console.log('🔴 Placed ' + count + ' end caps');
    return count;
}
// ═══ PRESSURE LOSS CALCULATION (Hazen-Williams) — Multi-source ═══
function _calcFirePressureLoss(sourcePipesOrSingle, sprinklers) {
    // Accept single pipe or array
    var sourcePipes = Array.isArray(sourcePipesOrSingle) ? sourcePipesOrSingle : [sourcePipesOrSingle];
    var sourcePipe = sourcePipes[0]; // Primary source for material
    var CFactor = 120; // Default MS pipe
    var mat = (sourcePipe.material || 'MSGALV').toUpperCase();
    if (mat.indexOf('CPVC') >= 0)
        CFactor = 150;
    else if (mat.indexOf('SS') >= 0)
        CFactor = 140;
    else if (mat.indexOf('GI') >= 0 || mat.indexOf('GALV') >= 0)
        CFactor = 120;
    // K-factor from first sprinkler
    var kFactor = 80;
    if (sprinklers.length > 0) {
        var si = PLUMB_FIX[sprinklers[0].fxType];
        if (si && si._sprinklerType) {
            var sk = SPRINKLER_DB[si._sprinklerType];
            if (sk)
                kFactor = sk.kFactor || 80;
        }
    }
    var minP_bar = 0.5; // Minimum sprinkler operating pressure (bar)
    var qPerSpk = kFactor * Math.sqrt(minP_bar); // L/min per sprinkler
    // Calculate per-pipe friction
    var pipeDetails = [];
    var firePipes = PP.filter(function (p) { return PIPE_SYS[p.sys] && PIPE_SYS[p.sys].isFire; });
    firePipes.forEach(function (fp) {
        var dx = fp.end.x - fp.start.x, dy = fp.end.y - fp.start.y;
        var lenM = Math.sqrt(dx * dx + dy * dy) / ppm;
        if (lenM < 0.01)
            lenM = 0.01;
        var sc = fp._spkDown || 1;
        if (fp._isFireDrop)
            sc = 1;
        var flowLPM = sc * qPerSpk;
        var dn = parseInt(fp.size) || 25;
        var id_mm = FIRE_PIPE_ID[dn] || dn;
        // Straight pipe loss
        var pipeLoss = hazenWilliams(flowLPM, id_mm, CFactor, lenM);
        // Fitting equivalent length
        var fitEqL = 0;
        // Count fittings near this pipe
        PF.forEach(function (pf) {
            var dS = Math.sqrt((pf.x - fp.start.x) ** 2 + (pf.y - fp.start.y) ** 2);
            var dE = Math.sqrt((pf.x - fp.end.x) ** 2 + (pf.y - fp.end.y) ** 2);
            var dM = Math.sqrt((pf.x - (fp.start.x + fp.end.x) / 2) ** 2 + (pf.y - (fp.start.y + fp.end.y) / 2) ** 2);
            if (Math.min(dS, dE, dM) > 60)
                return;
            var ft = 'tee_flow';
            if (pf.tp === 'elbow90' || pf.tp === 'elbow')
                ft = 'elbow90';
            else if (pf.tp === 'elbow45')
                ft = 'elbow45';
            else if (pf.tp === 'tee')
                ft = 'tee_brn';
            else if (pf.tp === 'reducer')
                ft = 'reducer';
            else if (pf.tp === 'cap')
                return; // Caps have negligible loss
            fitEqL += getEqLen(ft, dn);
        });
        var fitLoss = hazenWilliams(flowLPM, id_mm, CFactor, fitEqL);
        // Velocity
        var vel = pipeVelocity(flowLPM, id_mm);
        var totalLoss = pipeLoss + fitLoss;
        fp._frictionTotal = Math.round(totalLoss * 10000) / 10000;
        fp._frictionPerM = lenM > 0 ? Math.round(pipeLoss / lenM * 10000) / 10000 : 0;
        fp._fireFlow = Math.round(flowLPM * 10) / 10;
        fp._fireVel = Math.round(vel * 100) / 100;
        fp._fireLenM = Math.round(lenM * 100) / 100;
        pipeDetails.push({
            tag: fp.tag, sys: fp.sys, size: dn, lenM: lenM,
            flowLPM: flowLPM, vel: vel,
            pipeLoss: pipeLoss, fitLoss: fitLoss, fitEqL: fitEqL,
            totalLoss: totalLoss, spkDown: sc
        });
    });
    // Find critical path: maximum cumulative loss from ANY source to any sprinkler
    // Multi-root BFS accumulation
    var graph = _buildFireGraph(firePipes);
    var cumLoss = {}, parentMap = {};
    var queue = [], visited = {};
    sourcePipes.forEach(function (sp) {
        cumLoss[sp.tag] = 0;
        parentMap[sp.tag] = null;
        queue.push(sp.tag);
        visited[sp.tag] = true;
    });
    var maxLoss = 0, criticalPath = [];
    var iter = 0;
    while (queue.length > 0 && iter < firePipes.length * 3) {
        iter++;
        var ct = queue.shift();
        if (!graph[ct])
            continue;
        var cpipe = graph[ct].pipe;
        var cLoss = cumLoss[ct] + (cpipe._frictionTotal || 0);
        graph[ct].adj.forEach(function (nt) {
            if (visited[nt])
                return;
            visited[nt] = true;
            cumLoss[nt] = cLoss;
            parentMap[nt] = ct;
            queue.push(nt);
            // Track cumulative pressure on each pipe
            var np = PP.find(function (p) { return p.tag === nt; });
            if (np)
                np._pressureLoss = Math.round(cLoss * 10000) / 10000;
        });
        if (cLoss > maxLoss) {
            maxLoss = cLoss;
            // Build critical path by backtracking
            criticalPath = [];
            var bt = ct;
            while (bt) {
                criticalPath.unshift(bt);
                bt = parentMap[bt];
            }
        }
    }
    // Sprinkler operating pressure at most remote head
    var spkOperating = minP_bar;
    var elevDiff = 0; // TODO: elevation head if available
    var totalSystemLoss = maxLoss + spkOperating + elevDiff * 0.098;
    console.log('📊 Critical path loss: ' + maxLoss.toFixed(4) + ' bar through ' + criticalPath.length + ' pipes');
    console.log('📊 Total system demand: ' + totalSystemLoss.toFixed(3) + ' bar (pipe+spk+elev)');
    return { totalLoss: Math.round(maxLoss * 10000) / 10000, criticalPath: criticalPath,
        pipeDetails: pipeDetails, systemDemand: totalSystemLoss,
        spkPressure: spkOperating, qPerSpk: Math.round(qPerSpk * 10) / 10, kFactor: kFactor };
}
// ═══ TRIGGER REAL-TIME AUTO-SIZING (called after sprinkler placement/connection) ═══
function triggerRealtimeAutoSize() {
    var currentCount = 0;
    PX.forEach(function (fx) { var info = PLUMB_FIX[fx.fxType]; if (info && info._isSprinkler)
        currentCount++; });
    // Auto-size every 6 sprinklers or on first sprinkler
    var diff = currentCount - _lastAutoSizeCount;
    if (diff >= 6 || (_lastAutoSizeCount === 0 && currentCount > 0)) {
        console.log('⚡ REAL-TIME: ' + diff + ' new sprinklers → auto-sizing');
        fireAutoSizeAll(true);
    }
}
// ═══ LEGACY WRAPPERS — keep old function names working ═══
function autoSizeFirePipes(isRealtime) { return fireAutoSizeAll(isRealtime); }
function autoSplitFirePipesAtDrops() { return fireAutoSizeAll(false); }
// ═══════════════════════════════════════════════════════════════════════════════
// FIRE SIZE PANEL — Interactive UI for source setting, sizing, and results
// ═══════════════════════════════════════════════════════════════════════════════
function showFireSizePanel() {
    document.getElementById('fireSizePanelPop')?.remove();
    var firePipes = PP.filter(function (p) { return PIPE_SYS[p.sys] && PIPE_SYS[p.sys].isFire; });
    var sprinklers = PX.filter(function (f) { var inf = PLUMB_FIX[f.fxType]; return inf && inf._isSprinkler; });
    var srcPipes = _findFireSources(firePipes);
    var srcPipe = srcPipes.length > 0 ? srcPipes[0] : null;
    var pop = document.createElement('div');
    pop.id = 'fireSizePanelPop';
    pop.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:100005;background:#fff;border:2px solid #D50000;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);font-family:Outfit,sans-serif;max-width:650px;width:95%;max-height:90vh;overflow-y:auto';
    var h = '<div style="background:linear-gradient(135deg,#D50000,#B71C1C);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
    h += '<span style="font-weight:700;font-size:0.95rem">🔥 Fire Sprinkler Pipe Sizing — NBC 2016 / NFPA 13</span>';
    h += '<button onclick="document.getElementById(\'fireSizePanelPop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:4px 12px;border-radius:4px;cursor:pointer;font-weight:700">✕</button></div>';
    h += '<div style="padding:14px">';
    // ── Stats bar ──
    h += '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:6px;margin-bottom:12px">';
    h += '<div style="background:#FFEBEE;border:1px solid #EF9A9A;border-radius:6px;padding:8px;text-align:center"><div style="font-size:0.6rem;color:#C62828">Fire Pipes</div><div style="font-size:1.1rem;font-weight:700;color:#D50000">' + firePipes.length + '</div></div>';
    h += '<div style="background:#FFF3E0;border:1px solid #FFCC80;border-radius:6px;padding:8px;text-align:center"><div style="font-size:0.6rem;color:#E65100">Sprinklers</div><div style="font-size:1.1rem;font-weight:700;color:#FF6F00">' + sprinklers.length + '</div></div>';
    h += '<div style="background:#E8F5E9;border:1px solid #A5D6A7;border-radius:6px;padding:8px;text-align:center"><div style="font-size:0.6rem;color:#2E7D32">Sources</div><div style="font-size:0.85rem;font-weight:700;color:#2E7D32">' + (srcPipes.length > 0 ? srcPipes.length + ' 💧' : '❌ None') + '</div></div>';
    h += '<div style="background:#E3F2FD;border:1px solid #90CAF9;border-radius:6px;padding:8px;text-align:center"><div style="font-size:0.6rem;color:#1565C0">Drops</div><div style="font-size:1.1rem;font-weight:700;color:#1565C0">' + PP.filter(function (p) { return p._isFireDrop; }).length + '</div></div>';
    h += '</div>';
    // ── Source setting (multi-source) ──
    h += '<div style="background:#FFF8E1;border:1px solid #FFE082;border-radius:6px;padding:10px;margin-bottom:12px">';
    h += '<div style="font-weight:700;font-size:0.75rem;color:#F57F17;margin-bottom:6px">📍 Fire Sources (Water Supply Points) — Multiple Allowed</div>';
    if (srcPipes.length > 0) {
        h += '<div style="font-size:0.7rem;margin-bottom:6px">';
        srcPipes.forEach(function (sp, i) {
            h += '<div style="display:inline-block;background:#FFEBEE;border:1px solid #EF9A9A;border-radius:12px;padding:2px 10px;margin:2px 4px 2px 0;font-weight:600;color:#D50000">💧 ' + sp.tag + ' (' + sp.sys + ') Ø' + sp.size + '</div>';
        });
        h += '</div>';
    }
    else {
        h += '<div style="font-size:0.7rem;color:#F57F17;margin-bottom:6px">⚠ No sources set — click below to mark source pipes (wet risers, standpipes, etc.)</div>';
    }
    h += '<div style="display:flex;gap:6px;flex-wrap:wrap">';
    h += '<button onclick="document.getElementById(\'fireSizePanelPop\').remove();_startFireSourcePick()" style="background:#D50000;color:#fff;border:none;padding:6px 12px;border-radius:4px;font-weight:700;cursor:pointer;font-size:0.7rem">📍 Click Pipes to Add/Remove Sources</button>';
    h += '<button onclick="document.getElementById(\'fireSizePanelPop\').remove();_clearFireSource()" style="background:#78909C;color:#fff;border:none;padding:6px 12px;border-radius:4px;cursor:pointer;font-size:0.7rem">✕ Clear All Sources</button>';
    h += '</div></div>';
    // ── NBC 2016 Schedule ──
    h += '<div style="background:#FAFAFA;border:1px solid #E0E0E0;border-radius:6px;padding:10px;margin-bottom:12px">';
    h += '<div style="font-weight:700;font-size:0.75rem;color:#333;margin-bottom:6px">📋 Pipe Sizing Schedule (NBC 2016 / NFPA 13)</div>';
    h += '<table style="width:100%;border-collapse:collapse;font-size:0.65rem">';
    h += '<tr style="background:#D50000;color:#fff"><th style="padding:4px 6px;border:1px solid #B71C1C">Sprinklers</th><th style="padding:4px 6px;border:1px solid #B71C1C">Pipe Size</th><th style="padding:4px 6px;border:1px solid #B71C1C">Used</th></tr>';
    FIRE_PIPE_SIZING.forEach(function (r) {
        var usedCount = 0;
        PP.forEach(function (p) { if (PIPE_SYS[p.sys] && PIPE_SYS[p.sys].isFire && parseInt(p.size) === r.dn && !p._isFireDrop)
            usedCount++; });
        var rng = r.minSpk === r.maxSpk ? r.minSpk : (r.minSpk + ' – ' + r.maxSpk);
        h += '<tr><td style="padding:3px 6px;border:1px solid #eee;text-align:center">' + rng + '</td>';
        h += '<td style="padding:3px 6px;border:1px solid #eee;font-weight:700;color:#D50000">' + r.desc + '</td>';
        h += '<td style="padding:3px 6px;border:1px solid #eee;text-align:center;' + (usedCount > 0 ? 'color:#2E7D32;font-weight:700' : 'color:#bbb') + '">' + usedCount + '</td></tr>';
    });
    h += '</table></div>';
    // ── Action buttons ──
    h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">';
    h += '<button onclick="document.getElementById(\'fireSizePanelPop\').remove();fireAutoSizeAll(false)" style="background:linear-gradient(135deg,#D50000,#B71C1C);color:#fff;border:none;padding:10px 16px;border-radius:6px;font-weight:700;cursor:pointer;font-size:0.8rem;flex:1">🔥 Auto-Size ALL Pipes</button>';
    h += '<button onclick="document.getElementById(\'fireSizePanelPop\').remove();_fireManualSizeAdjust()" style="background:#FF6F00;color:#fff;border:none;padding:10px 16px;border-radius:6px;font-weight:700;cursor:pointer;font-size:0.8rem;flex:1">✏ Manual Adjust Size</button>';
    h += '</div>';
    h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">';
    h += '<button onclick="document.getElementById(\'fireSizePanelPop\').remove();_fireResetSizes()" style="background:#78909C;color:#fff;border:none;padding:6px 12px;border-radius:4px;cursor:pointer;font-size:0.68rem">↺ Reset All to Ø50</button>';
    h += '<button onclick="document.getElementById(\'fireSizePanelPop\').remove();_fireRemoveAutoFittings()" style="background:#546E7A;color:#fff;border:none;padding:6px 12px;border-radius:4px;cursor:pointer;font-size:0.68rem">🗑 Remove Auto Fittings</button>';
    h += '</div>';
    // ── Last Results ──
    if (_fireSizeResults) {
        var r = _fireSizeResults;
        h += '<div style="background:#E8F5E9;border:1px solid #A5D6A7;border-radius:6px;padding:10px;margin-bottom:8px">';
        h += '<div style="font-weight:700;font-size:0.75rem;color:#2E7D32;margin-bottom:4px">📊 Last Sizing Results</div>';
        h += '<div style="font-size:0.65rem;line-height:1.6">';
        h += 'Source: <strong>' + r.source + '</strong> | Sprinklers: <strong>' + r.totalSprinklers + '</strong><br>';
        h += 'Pipes Resized: <strong>' + r.pipesResized + '</strong> | Split: <strong>' + r.pipesSplit + '</strong><br>';
        h += 'Reducers: <strong>' + r.reducers + '</strong> | End Caps: <strong>' + r.caps + '</strong><br>';
        h += 'Critical Path Loss: <strong style="color:#D50000">' + r.totalPressLoss.toFixed(3) + ' bar</strong>';
        if (r.criticalPath.length > 0)
            h += ' (' + r.criticalPath.length + ' pipes)';
        h += '</div></div>';
        // Pipe detail table
        if (r.details && r.details.length > 0) {
            h += '<div style="max-height:150px;overflow-y:auto;border:1px solid #eee;border-radius:4px;margin-bottom:8px">';
            h += '<table style="width:100%;border-collapse:collapse;font-size:0.6rem">';
            h += '<tr style="background:#FFEBEE;position:sticky;top:0"><th style="padding:3px;border:1px solid #ddd">Pipe</th><th style="padding:3px;border:1px solid #ddd">Old</th><th style="padding:3px;border:1px solid #ddd">New</th><th style="padding:3px;border:1px solid #ddd">Spk↓</th></tr>';
            r.details.forEach(function (d) {
                h += '<tr><td style="padding:2px 4px;border:1px solid #eee">' + d.tag + '</td>';
                h += '<td style="padding:2px 4px;border:1px solid #eee;text-align:center">Ø' + d.old + '</td>';
                h += '<td style="padding:2px 4px;border:1px solid #eee;text-align:center;font-weight:700;color:#D50000">Ø' + d.new_ + '</td>';
                h += '<td style="padding:2px 4px;border:1px solid #eee;text-align:center">' + d.spk + '</td></tr>';
            });
            h += '</table></div>';
        }
    }
    // ── Footer ──
    h += '<div style="text-align:center;font-size:0.55rem;color:#999;padding-top:6px;border-top:1px solid #eee">';
    h += 'Ref: NBC 2016 Part IV | IS:15105 | NFPA 13 §22.5-22.7 | Hazen-Williams C=120 (MS)<br>';
    h += 'Developed by MAARS TECH ENGINEERS</div>';
    h += '</div>';
    pop.innerHTML = h;
    document.body.appendChild(pop);
}
// ═══ SOURCE PICKER — Click on pipe to add/remove as fire source (multi-source) ═══
function _startFireSourcePick() {
    // DON'T clear existing sources — multi-source support
    var existingSrc = PP.filter(function (p) { return p._isSource; }).length;
    tool = { t: 'sel', s: '' };
    window._fireSourcePickMode = true;
    document.getElementById('cMode').textContent = '🔥📍 Click pipe to ADD source (click existing source to REMOVE it) — ' + existingSrc + ' sources active — ESC to cancel';
}
// Handle source pick click (called from mousedown when _fireSourcePickMode)
// Injected into mousedown handler via wrapper
var _origFireSourcePick = null;
function _clearFireSource() {
    PP.forEach(function (p) { delete p._isSource; delete p._isInlet; delete p._sourceP; delete p._sourceEndX; delete p._sourceEndY; });
    document.getElementById('cMode').textContent = '🔥 All fire sources cleared. Right-click pipe → Mark as Source to add new ones.';
    draw();
}
function _fireResetSizes() {
    svU();
    PP.forEach(function (p) {
        if (PIPE_SYS[p.sys] && PIPE_SYS[p.sys].isFire) {
            p.size = 50;
            delete p._autoSized;
            delete p._spkDown;
        }
    });
    document.getElementById('cMode').textContent = '↺ All fire pipes reset to Ø50mm';
    draw();
}
function _fireRemoveAutoFittings() {
    svU();
    var removed = PF.filter(function (f) { return f._fireFitting; }).length;
    PF = PF.filter(function (f) { return !f._fireFitting; });
    document.getElementById('cMode').textContent = '🗑 Removed ' + removed + ' auto-placed fire fittings (reducers+caps)';
    draw();
}
function _fireManualSizeAdjust() {
    tool = { t: 'sel', s: '' };
    window._fireManualSizeMode = true;
    document.getElementById('cMode').textContent = '✏ Click on a fire pipe to manually change its size — ESC to cancel';
}
// ═══ FIRE SOURCE PICK & MANUAL SIZE — Injected into click handler ═══
function _handleFireSpecialClick(p) {
    // Source picking mode
    if (window._fireSourcePickMode) {
        var clickedPipe = null;
        PP.forEach(function (fp) {
            if (!PIPE_SYS[fp.sys] || !PIPE_SYS[fp.sys].isFire)
                return;
            if (fp._isFireDrop)
                return;
            var dx = fp.end.x - fp.start.x, dy = fp.end.y - fp.start.y;
            var lsq = dx * dx + dy * dy;
            if (lsq < 1)
                return;
            var t = Math.max(0, Math.min(1, ((p.x - fp.start.x) * dx + (p.y - fp.start.y) * dy) / lsq));
            var px = fp.start.x + t * dx, py = fp.start.y + t * dy;
            if (Math.sqrt((p.x - px) ** 2 + (p.y - py) ** 2) < 30)
                clickedPipe = fp;
        });
        if (clickedPipe) {
            // TOGGLE: if already source → remove; if not → add
            if (clickedPipe._isSource) {
                delete clickedPipe._isSource;
                delete clickedPipe._sourceEndX;
                delete clickedPipe._sourceEndY;
                var srcCount = PP.filter(function (fp2) { return fp2._isSource; }).length;
                document.getElementById('cMode').textContent = '❌ Source removed from ' + clickedPipe.tag + ' (' + srcCount + ' sources remain) — Click another pipe or ESC to finish';
            }
            else {
                clickedPipe._isSource = true;
                // Store which endpoint user clicked closer to → that's the source/inlet end
                var dStart = Math.sqrt((p.x - clickedPipe.start.x) ** 2 + (p.y - clickedPipe.start.y) ** 2);
                var dEnd = Math.sqrt((p.x - clickedPipe.end.x) ** 2 + (p.y - clickedPipe.end.y) ** 2);
                if (dStart <= dEnd) {
                    clickedPipe._sourceEndX = clickedPipe.start.x;
                    clickedPipe._sourceEndY = clickedPipe.start.y;
                }
                else {
                    clickedPipe._sourceEndX = clickedPipe.end.x;
                    clickedPipe._sourceEndY = clickedPipe.end.y;
                }
                var srcCount = PP.filter(function (fp2) { return fp2._isSource; }).length;
                document.getElementById('cMode').textContent = '✅ Source added: ' + clickedPipe.tag + ' (' + srcCount + ' total) — Click another pipe to add more, ESC to finish';
            }
            // STAY in pick mode — don't set _fireSourcePickMode=false
            draw();
            return true;
        }
        return false;
    }
    // Manual size mode
    if (window._fireManualSizeMode) {
        var clickedPipe = null;
        PP.forEach(function (fp) {
            if (!PIPE_SYS[fp.sys] || !PIPE_SYS[fp.sys].isFire)
                return;
            var dx = fp.end.x - fp.start.x, dy = fp.end.y - fp.start.y;
            var lsq = dx * dx + dy * dy;
            if (lsq < 1)
                return;
            var t = Math.max(0, Math.min(1, ((p.x - fp.start.x) * dx + (p.y - fp.start.y) * dy) / lsq));
            var px = fp.start.x + t * dx, py = fp.start.y + t * dy;
            if (Math.sqrt((p.x - px) ** 2 + (p.y - py) ** 2) < 30)
                clickedPipe = fp;
        });
        if (clickedPipe) {
            var curSize = clickedPipe.size;
            var sizes = ['25', '32', '40', '50', '65', '80', '100', '150', '200'];
            var newSize = prompt('🔥 ' + clickedPipe.tag + ' (' + clickedPipe.sys + ')\nCurrent: Ø' + curSize + 'mm\n\nEnter new size (mm):\n' + sizes.join(', '), curSize);
            if (newSize) {
                svU();
                clickedPipe.size = parseInt(newSize);
                clickedPipe._autoSized = false;
                document.getElementById('cMode').textContent = '✏ ' + clickedPipe.tag + ' → Ø' + newSize + 'mm | Click another or ESC';
                draw();
            }
            return true;
        }
        return false;
    }
    return false;
}
// ═══ CREATE FP TEST PIPES WITH ALL STANDARD SIZES ═══
function createFPTestPipes() {
    var sizes = [15, 20, 25, 32, 40, 50, 65, 80, 100, 125, 150, 200];
    // Use SIMPLE fixed world coordinates (not canvas-dependent)
    var startX = 500; // Fixed world X coordinate
    var startY = 200; // Fixed world Y coordinate  
    var spacing = 100; // Spacing between pipes
    var pipeLength = 500;
    console.log('🧪 Creating FP test pipes with FIXED coordinates');
    console.log('   Start position: (' + startX + ', ' + startY + ')');
    console.log('   zm=' + zm + ', cv=' + (cv ? 'exists' : 'undefined') + ', panX=' + panX);
    // Clear any existing FP pipes first
    PP = PP.filter(function (p) { return p.sys !== 'FP'; });
    sizes.forEach(function (size, idx) {
        var y = startY + (idx * spacing);
        var pipe = {
            id: Date.now() + idx + Math.random(),
            sys: 'FP',
            tag: 'FP-' + (idx + 1),
            size: size,
            start: { x: startX, y: y },
            end: { x: startX + pipeLength, y: y },
            _forceLabel: true // Force label to show
        };
        PP.push(pipe);
        console.log('  ✅ Created: ' + pipe.tag + ' Ø' + size + 'mm');
        console.log('     Coords: start=(' + pipe.start.x + ',' + pipe.start.y + ') end=(' + pipe.end.x + ',' + pipe.end.y + ')');
        console.log('     Types: x=' + typeof pipe.start.x + ', y=' + typeof pipe.start.y);
        console.log('     isNaN: x=' + isNaN(pipe.start.x) + ', y=' + isNaN(pipe.start.y));
    });
    console.log('');
    console.log('✅ PP.length BEFORE uSch(): ' + PP.length);
    console.log('');
    console.log('✅ PP.length BEFORE uSch(): ' + PP.length);
    uSch();
    console.log('✅ PP.length AFTER uSch(): ' + PP.length);
    draw();
    console.log('✅ PP.length AFTER first draw(): ' + PP.length);
    // Pan to show the test pipes
    panX = -startX * zm + _cvLogW / 3;
    panY = -startY * zm + 100;
    draw();
    console.log('✅ PP.length AFTER second draw(): ' + PP.length);
    alert('✅ Created ' + sizes.length + ' FP TEST PIPES!\n\n' +
        'Sizes: 15, 20, 25, 32, 40, 50, 65, 80, 100, 125, 150, 200mm\n\n' +
        'Look at the CENTER of your canvas - you should see ' + sizes.length + ' horizontal ORANGE pipes\n' +
        'with WHITE LABEL BOXES showing: Ø15 FP, Ø20 FP, Ø25 FP, etc.\n\n' +
        'Each label should be CLEARLY VISIBLE with the same size as duct labels!');
}
var FIRE_CALC_METHODS = {
    fourPoint: { name: 'Four Point Method (IS:15105)', abbr: '4-Point',
        desc: 'Hydraulic calculation from 4 most remote sprinklers',
        steps: ['Select 4 most remote sprinklers', 'Calculate flow at each (Q=K√P)', 'Sum flows + pipe friction', 'Add hose allowance', 'Determine total demand'] },
    areaDensity: { name: 'Area/Density Method (NFPA 13)', abbr: 'A/D',
        desc: 'Based on design area and density curves',
        steps: ['Determine hazard class', 'Read density from curve', 'Calculate design area', 'Q = Area × Density', 'Add hose stream + safety factor'] },
    pipe_schedule: { name: 'Pipe Schedule Method', abbr: 'PS',
        desc: 'Simplified sizing from tables (light/ordinary hazard only)',
        steps: ['Count sprinklers per branch', 'Size from schedule table', 'Verify water supply adequacy'] },
    hydraulic_remote: { name: 'Hydraulic Remote Area (Full)', abbr: 'HRA',
        desc: 'Full hydraulic calculation of entire remote area',
        steps: ['Identify remote area', 'Calculate all sprinklers in area', 'Trace path to supply', 'Sum all friction losses', 'Determine pump requirement'] }
};
// Pipe friction data (Hazen-Williams C factors)
var FIRE_PIPE_C = {
    MS_new: 120, MS_aged: 100, GI_new: 120, GI_aged: 100,
    CPVC: 150, SS: 140, CI_new: 130, CI_aged: 100,
    copper: 140, HDPE: 150
};
// Pipe vars moved to global declarations
// ═══════════════════════════════════════════════════════════════════════
// ═══ FIRE PIPE SIZING — NBC 2016 / IS:15105 / NFPA 13 ════════════════
// ═══════════════════════════════════════════════════════════════════════
// Pipe Schedule Method (IS:15105 Table 5 / NFPA 13 Table 8.2.1)
// maxSpk = max sprinklers on line for this pipe size
// ═══════════════════════════════════════════════════════════════════════
// ═══ ELECTRICAL DESIGN MODULE — IS 732 / IEC 60309 / NBC 2016 ════════
// ═══════════════════════════════════════════════════════════════════════
// Global arrays for electrical elements
//# sourceMappingURL=hvac.js.map