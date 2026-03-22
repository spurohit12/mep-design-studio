// ═══ MEP Design Studio — Global Type Declarations ═══
// This file declares all cross-module globals so TypeScript files
// can reference variables/functions defined in other scripts.
// Update this file when adding new globals to any module.

// ═══════════════════════════════════════════════════════════════
// CORE.JS — Canvas, Drawing Engine, State
// ═══════════════════════════════════════════════════════════════

// Canvas & Context
declare var cv: HTMLCanvasElement;
declare var cx: CanvasRenderingContext2D;
declare var zm: number;
declare var ppm: number;
declare var panX: number;
declare var panY: number;
declare var _dpr: number;
declare var _cvLogW: number;
declare var _cvLogH: number;

// Element Arrays
declare var D: any[];       // Ducts
declare var IT: any[];      // Items (equipment, terminals)
declare var TX: any[];      // Text labels
declare var US: any[];      // User shapes
declare var RS: any[];      // Riser data
declare var CB: any;        // Clipboard
declare var MEAS: any[];    // Measurements
declare var PP: any[];      // Pipes
declare var PF: any[];      // Pipe fittings
declare var PX: any[];      // Plumbing fixtures
declare var PV: any[];      // Valves
declare var EQ_GT: any[];   // Grease traps
declare var EQ_LS: any[];   // Lift stations
declare var PIPE_SEGMENTS: Record<string, any>;

// Duct Data
declare var ductLineW: number;
declare var DUCT_SYS: Record<string, any>;
declare var DUCT_FIT_TYPES: Record<string, any>;
declare var DF: any[];      // Duct fittings
declare var FLAT_OVAL_SIZES: Array<{w: number; h: number}>;
declare var DUCT_JN_OVERRIDES: Record<string, any>;
declare var PIPE_JN_OVERRIDES: Record<string, any>;
declare var CTRAY_JN_OVERRIDES: Record<string, any>;
declare var COL: Record<string, string>;
declare var VLM: Record<string, number>;
declare var PFX: Record<string, string>;
declare var ctr: Record<string, number>;
declare var matDB: Record<string, any>;
declare var insDB: Record<string, any>;

// Selection & Tool State
declare var tool: any;
declare var isDraw: boolean;
declare var sP: {x: number; y: number} | null;
declare var selEl: any;
declare var selIT: any;
declare var selTx: any;
declare var selJn: any;
declare var selPJn: any;
declare var selCTJn: any;
declare var eraseMode: boolean;
declare var measMode: boolean;
declare var measPts: any[];
declare var moveMode: boolean;
declare var orthoMode: boolean;

// Display Toggles
declare var showMeas: boolean;
declare var measTextScale: number;
declare var showSockTags: boolean;
declare var sockTextScale: number;
declare var showAnnotations: boolean;
declare var showAllLabels: boolean;
declare var showInsulHatchExt: boolean;
declare var showInsulHatchInt: boolean;
declare var showTitleBlock: boolean;
declare var gridOn: boolean;
declare var gridSp: number;

// Measurement Info
declare var _measHiddenByPlacement: boolean;

// Annotations
declare var ANNOTATIONS: any[];
declare var annotCounter: number;
declare var selectedAnnot: any;
declare var annotationMode: boolean;

// Reference Lines
declare var REF_LINES: any[];
declare var refLineMode: boolean;

// Duct Drawing State
declare var ductDrawActive: boolean;
declare var pipeDrawActive: boolean;
declare var pendD: any;
declare var pendEndpoint: any;
declare var pendPipe: any;
declare var contDuct: any;
declare var lastDuctSize: any;
declare var lastDuctType: string;

// Background
declare var bgImgObj: any;
declare var bgAlpha: number;
declare var bgLocked: boolean;
declare var BG_LAYERS: any[];

// Areas & Zones
declare var AREAS: any[];
declare var ZONES: any[];
declare var wallHeight: number;

// Ceiling Grid
declare var _ceilGrid: any;
declare var _ceilGridOccupancy: Record<string, any>;
declare var _ceilGridSnapEnabled: boolean;

// Multi-Select & Hidden
declare var multiSel: Record<string, any[]>;
declare var clipboard: any;
declare var _hiddenSets: Record<string, Set<any>>;

// Advanced
declare var VRF_ITEMS: any[];
declare var FLOW_ARROWS: any[];
declare var PIPE_DROPS: any[];
declare var RISERS: any[];
declare var northArrow: any;

// Copy/Section State (defensive forward declarations)
declare var _mCopyMode: boolean;
declare var _grpCopyMode: boolean;
declare var _mcopyActive: boolean;
declare var _sectionState: any;
declare var _secGripDrag: any;
declare var _circuitSelectMode: boolean;
declare var _circuitSelectedSockets: any[];
declare var _loopMaxPwrPts: number;
declare var _conn: any;

// SVG Mode
declare var _svgMode: boolean;
declare var _svgDirty: any;

// MEP Labels
declare var MEP_LABEL: Record<string, any>;

// Counters & Tagging
declare var iCtr: number;
declare var txCtr: number;
declare function gTag(sysType: string): string;
declare function rcD(d: any): void;
declare function calcDuctPressure(): void;
declare function traceDuctPath(terminal: any): any;

// VAV Databases
declare var VAV_RECT: any[];
declare var VAV_OVAL: any[];

// ═══ Core Functions ═══
declare function draw(): void;
declare function showToast(msg: string, color?: string): void;
declare function toast(msg: string, color?: string): void;
declare function _showErrorToast(msg: string): void;
declare function cancelAllModes(): void;
declare function gP(e: MouseEvent | Touch): {x: number; y: number};
declare function mm2px(mm: number): number;
declare function lwThin(): number;
declare function lwMed(): number;
declare function lwHvy(): number;
declare function fsPx(basePx: number, mn?: number, mx?: number): number;
declare function _uid(): number;
declare function _applyDPR(): void;
declare function buildProjectData(): any;
declare function autoSaveProject(): void;
declare function dSzStr(d: any): string;
declare function dSzStr2(shape: string, w: number, h: number, dia: number): string;

// ═══════════════════════════════════════════════════════════════
// ELECTRICAL.JS — Sockets, Circuits, Cable Trays, DBs
// ═══════════════════════════════════════════════════════════════

declare var EL_SOCKETS: any[];
declare var EL_SWITCHES: any[];
declare var EL_DBS: any[];
declare var EL_PANELS: any[];
declare var EL_RACEWAYS: any[];
declare var EL_CTRAYS: any[];
declare var EL_CIRCUITS: any[];
declare var EL_JBOXES: any[];
declare var EL_ANNOTATIONS: any[];
declare var elIdCounter: number;
declare var currentElDB: any;
declare var elecAutoBalance: boolean;
declare var ELEC_SYS: Record<string, any>;
declare var SOCKET_DB: Record<string, any>;
declare var DB_DB: Record<string, any>;

// Electrical Functions
declare function svgElectricalElements(): string;

// ═══════════════════════════════════════════════════════════════
// PLUMBING.JS — Pipes, Fittings, Fire Protection
// ═══════════════════════════════════════════════════════════════

declare var PIPE_SYS: Record<string, any>;
declare var PIPE_SOURCES: any[];
declare var LV_DEVICE_DB: Record<string, any>;
// SPRINKLER_DB is defined in hvac.ts — no declare needed here
declare var pipeCounter: number;
declare var pipeFitCounter: number;
declare var pipeFixCounter: number;
declare var valveCounter: number;

// Plumbing Functions
declare function drawPipe(p: any): void;
declare function drawPipeFitting(f: any): void;

// ═══════════════════════════════════════════════════════════════
// HVAC.JS — Ducts, VRF/VRV, Pipe Materials
// ═══════════════════════════════════════════════════════════════

// PIPE_MAT and PIPE_FIT are defined in hvac.ts as const — no declare needed here
// VRF_IDU_DB and PROJECT_HVAC_DESIGN are defined in hvac.ts — no declare needed here
declare var HVAC_GROUPS: any[];
declare var ITEM_DEFS: Record<string, any>;
// DATACOM_TEMPLATES is defined in hvac.ts — no declare needed here
declare var activePipeSys: any;
declare function showPipeBar(sys: string): void;
declare function gPTag(sys: string): string;

// ═══════════════════════════════════════════════════════════════
// LV-FAS.JS — Fire Alarm System, Low Voltage
// ═══════════════════════════════════════════════════════════════

// LV/FAS vars and functions are defined in lv-fas.ts
// Only declare here if lv-fas is still a .js file

// ═══════════════════════════════════════════════════════════════
// GAS-VESDA.JS — Gas Suppression, VESDA/HSSD
// ═══════════════════════════════════════════════════════════════

declare var GAS_PIPES: any[];
declare var VESDA_CONDUITS: any[];
declare var GAS_PIPE_DB: Record<string, {dn: number; od: number; id: number; name: string; col: string}>;
declare var PVC_CONDUIT_DB: Record<string, {dn: number; od: number; id: number; name: string; col: string}>;
declare var GAS_AGENTS: Record<string, {name: string; designConc: string; holdTime: string; code: string; col: string}>;
declare var _gasDrawMode: boolean;
declare var _vesdaDrawMode: boolean;

// VRF Units
declare var VRF_UNITS: any[];

// Duct Junction Map & helpers (core.ts)
declare var _ductJunctionMap: Record<string, any>;
declare var _duct2DTaperAngle: number;
declare var _duct2DWyeBodyLen: number;
declare function _buildDuctJunctionMap(verbose?: boolean): void;
declare function _ductEntryPt(d: any): {x: number; y: number};
declare function _jnKey(jn: any): string;

// Architecture extras (ui.ts)
declare var ARCH_STAIRS: any[];

// LV Devices (plumbing.ts / core.ts)
declare var LV_DEVICES: any[];

// Gas/VESDA Functions
declare function drawGasPipes(): void;
declare function drawVesdaConduits(): void;
declare function drawGasVesdaElements(): void;
declare function handleGasVesdaClick(wx: number, wy: number): boolean;
declare function getGasVesdaForSave(): any;
declare function restoreGasVesda(data: any): void;

// ═══════════════════════════════════════════════════════════════
// SVG-EXPORT.JS — SVG Generation
// ═══════════════════════════════════════════════════════════════

declare function generateSVG(options?: any): string;

// ═══════════════════════════════════════════════════════════════
// SVG-VIEWPORT.JS — Live SVG Rendering
// ═══════════════════════════════════════════════════════════════

declare var svgVp: SVGSVGElement | null;
declare var _svgViewBox: {x: number; y: number; w: number; h: number};
declare var _svgLayers: string[];
declare function initSvgViewport(): void;
declare function updateSvgViewBox(): void;
declare function rebuildSvgLayer(layerId: string, svgContent: string): void;
declare function markSvgDirty(layer: string): void;
declare function svgRedraw(): void;

// ═══════════════════════════════════════════════════════════════
// DXF-EXPORT.JS — DXF Export Engine
// ═══════════════════════════════════════════════════════════════

declare var DXF: {
  getACI(hex: string): number;
  line(x1: number, y1: number, x2: number, y2: number, layer: string, color: string): any[];
  circle(cx: number, cy: number, r: number, layer: string, color: string): any[];
  arc(cx: number, cy: number, r: number, startAngDeg: number, endAngDeg: number, layer: string, color: string): any[];
  lwpolyline(pts: number[][], closed: boolean, layer: string, color: string): any[];
  text(x: number, y: number, height: number, txt: string, layer: string, color: string, rotation?: number): any[];
  point(x: number, y: number, layer: string, color: string): any[];
  buildFile(entities: any[], layerDefs: any[], bb: any): string;
};

declare var SVG2DXF: {
  parseTransform(tStr: string): {tx: number; ty: number; rotDeg: number};
  convertSVGtoDXF(svgDoc: Element): {entities: any[]; layers: any[]};
  svgArcToCenter(x1: number, y1: number, x2: number, y2: number, rx: number, ry: number, largeArcFlag: number, sweepFlag: number): {cx: number; cy: number; r: number; startAng: number; endAng: number};
};

declare function exportToDXF(): void;

// ═══════════════════════════════════════════════════════════════
// UI.JS — Project Manager, Export, Reports
// ═══════════════════════════════════════════════════════════════

declare var LEGEND_PROJECT: {
  client: string; project: string; location: string;
  date: string; drawnBy: string; checkedBy: string;
  revNo: string; application: string; dwgNo: string;
};

// Architecture Elements
declare var ARCH_WALLS: any[];
declare var ARCH_DOORS: any[];
declare var ARCH_WINDOWS: any[];
declare var ARCH_FLOORS: any[];
declare var ARCH_CEILINGS: any[];
declare var ARCH_ROOFS: any[];
declare var ARCH_FALSECEILS: any[];
declare var ARCH_OPENINGS: any[];
declare var ARCH_PAINT_AREAS: any[];
declare var ARCH_SURFACES: any[];

declare function exportPDF(): void;
declare function exportExcel(): void;
declare function modalUI(title: string, fields: any, callback: Function): void;

// ═══════════════════════════════════════════════════════════════
// CDN LIBRARIES
// ═══════════════════════════════════════════════════════════════

declare var jspdf: any;
declare var XLSX: any;
declare var pdfjsLib: any;

// ═══════════════════════════════════════════════════════════════
// ADDITIONAL GLOBALS (window properties, misc functions)
// ═══════════════════════════════════════════════════════════════

// Core functions used across modules
declare function ptInPoly(px: number, py: number, pts: any[]): boolean;
declare function calcPolyArea(pts: any[]): number;
declare function hideCtx(): void;
declare function ceilGridSnap(wx: number, wy: number): any;
declare function ceilGridRegister(wx: number, wy: number, devId: any, devType: string, devTag: string): void;
declare function ceilGridRegisterMulti(wx: number, wy: number, devW: number, devH: number, devId: any, devType: string, devTag: string): void;
declare function ceilGridSnapMulti(wx: number, wy: number, devW: number, devH: number): any;
declare function placeLVDevice(devType: string): void;
declare function generateSpkPositions(aa: any, spaceX: number, spaceY: number, offset: any, pattern: string): any;
declare function svU(sel?: string): void;

// SVG export helpers
declare function svgIECSymbol(key: string, scale: number, color: string, strokeWidth?: number): string;
declare function _iecKeyFromType(skType: string, info: any): string | null;
declare var IEC_SYMBOLS: Record<string, any>;
declare var LIGHT_DB: Record<string, any>;
declare var RW_SERVICES: Record<string, any>;
declare var TRUNK_SERVICES: Record<string, any>;
// PLUMB_FIX is defined in hvac.ts — no declare needed here

// PDF Layout globals (defined in pdf-layout.ts — only declare for .js files that need them)
// Note: PL_* vars are defined with typed interfaces in pdf-layout.ts

// Window extensions for dynamic properties
interface Window {
  _fasHazardClass: string;
  _fasCompChecked: Record<string, boolean>;
  _lvGlobalIdCounter: number;
  [key: string]: any;
}

// ═══════════════════════════════════════════════════════════════
// VOICE COMMANDS (voice.ts)
// ═══════════════════════════════════════════════════════════════
declare var VOICE_COMMANDS: any[];
declare var VOICE: any;
declare function initVoice(): void;
declare function setVoiceMode(mode: 'push' | 'always' | 'wake'): void;
declare function matchVoiceCommand(transcript: string): any;
declare function showVoiceHelp(): void;
declare function startVoiceListening(): void;
declare function stopVoiceListening(): void;

// ═══════════════════════════════════════════════════════════════
// DOM TYPE OVERRIDES — Migration convenience
// getElementById returns any to avoid HTMLElement cast noise
// Remove these overrides when files are properly typed
// ═══════════════════════════════════════════════════════════════
interface Document {
  getElementById(elementId: string): any;
  querySelector(selectors: string): any;
  querySelectorAll(selectors: string): any;
}
