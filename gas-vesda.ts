// ══════════════════════════════════════════════════════════════════════════
// GAS-VESDA.TS — Gas Suppression Piping & HSSD/VESDA PVC Conduit Tools
// MAARS TECH ENGINEERS — MEP Design Suite V9.26
// NFPA 2001 / ISO 14520 / EN 15004 / IS 15493
// ══════════════════════════════════════════════════════════════════════════

interface GasPipeSpec {
  dn: number;
  od: number;
  id: number;
  name: string;
  col: string;
}

interface PvcConduitSpec {
  dn: number;
  od: number;
  id: number;
  name: string;
  col: string;
}

interface GasAgentSpec {
  name: string;
  designConc: string;
  holdTime: string;
  code: string;
  col: string;
}

interface GasPipeSegment {
  id: string;
  start: {x: number; y: number};
  end: {x: number; y: number};
  size: string;
  agent: string;
  dn: number;
  elev: number;
  len: number;
}

interface VesdaConduitSegment {
  id: string;
  start: {x: number; y: number};
  end: {x: number; y: number};
  size: string;
  dn: number;
  elev: number;
  len: number;
}

// ═══ GAS SUPPRESSION PIPE DATABASE ═══
var GAS_PIPE_DB: Record<string, GasPipeSpec> = {
  'GP_20': {dn:20, od:26.7, id:20.9, name:'DN20 (3/4")', col:'#AD1457'},
  'GP_25': {dn:25, od:33.4, id:26.6, name:'DN25 (1")', col:'#AD1457'},
  'GP_32': {dn:32, od:42.2, id:35.1, name:'DN32 (1-1/4")', col:'#AD1457'},
  'GP_40': {dn:40, od:48.3, id:40.9, name:'DN40 (1-1/2")', col:'#AD1457'},
  'GP_50': {dn:50, od:60.3, id:52.5, name:'DN50 (2")', col:'#AD1457'},
  'GP_65': {dn:65, od:73.0, id:62.7, name:'DN65 (2-1/2")', col:'#AD1457'},
  'GP_80': {dn:80, od:88.9, id:77.9, name:'DN80 (3")', col:'#AD1457'},
  'GP_100':{dn:100, od:114.3, id:102.3, name:'DN100 (4")', col:'#AD1457'}
};

// ═══ PVC CONDUIT DATABASE for HSSD/VESDA ═══
var PVC_CONDUIT_DB: Record<string, PvcConduitSpec> = {
  'PVC_20': {dn:20, od:20, id:17, name:'20mm PVC', col:'#C62828'},
  'PVC_25': {dn:25, od:25, id:21, name:'25mm PVC', col:'#C62828'},
  'PVC_32': {dn:32, od:32, id:28, name:'32mm PVC', col:'#C62828'},
  'PVC_40': {dn:40, od:40, id:36, name:'40mm PVC', col:'#C62828'},
  'PVC_50': {dn:50, od:50, id:44, name:'50mm PVC (VESDA Main)', col:'#C62828'}
};

// ═══ GAS AGENT TYPES ═══
var GAS_AGENTS: Record<string, GasAgentSpec> = {
  'FM200':  {name:'FM-200 (HFC-227ea)', designConc:'7.0-8.0%', holdTime:'10 min', code:'NFPA 2001 / ISO 14520-9', col:'#AD1457'},
  'NOVEC':  {name:'Novec 1230', designConc:'4.2-5.9%', holdTime:'10 min', code:'NFPA 2001 / ISO 14520-5', col:'#7B1FA2'},
  'IG541':  {name:'Inergen (IG-541)', designConc:'36.5-43.6%', holdTime:'20 min', code:'NFPA 2001 / ISO 14520-14', col:'#00695C'},
  'CO2':    {name:'Carbon Dioxide', designConc:'34-75%', holdTime:'20 min', code:'NFPA 12', col:'#37474F'},
  'IG55':   {name:'Argonite (IG-55)', designConc:'37.5-43%', holdTime:'20 min', code:'ISO 14520-12', col:'#1565C0'}
};

// ═══ STATE VARIABLES ═══
var _gasDrawMode: boolean = false;
var _gasPipeSize: string = 'GP_40';
var _gasAgent: string = 'FM200';
var _gasPipes: GasPipeSegment[] = typeof GAS_PIPES !== 'undefined' ? GAS_PIPES : [];
if (typeof GAS_PIPES === 'undefined') var GAS_PIPES: GasPipeSegment[] = [];
var _gasPipeCounter: number = 1;

var _vesdaDrawMode: boolean = false;
var _vesdaConduitSize: string = 'PVC_25';
var _vesdaConduits: VesdaConduitSegment[] = typeof VESDA_CONDUITS !== 'undefined' ? VESDA_CONDUITS : [];
if (typeof VESDA_CONDUITS === 'undefined') var VESDA_CONDUITS: VesdaConduitSegment[] = [];
var _vesdaCounter: number = 1;

// Pending draw state
var _gasPendPipe: {start: {x: number; y: number} | null; elev: number} | null = null;
var _vesdaPendConduit: {start: {x: number; y: number} | null; elev: number} | null = null;

// ══════════════════════════════════════════════════════════════
// GAS SUPPRESSION PIPING TOOL
// ══════════════════════════════════════════════════════════════

function showGasPipePopup(): void {
  var pop = document.createElement('div'); pop.id = 'gasPipePop';
  pop.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #AD1457;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;width:380px;';

  var h = '<div style="background:linear-gradient(135deg,#880E4F,#AD1457);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
  h += '<span style="font-weight:700;font-size:0.82rem">\u26FD Gas Suppression Piping</span>';
  h += '<span onclick="document.getElementById(\'gasPipePop\').remove()" style="cursor:pointer;font-size:1.2rem">\u2715</span></div>';

  // Agent selector
  h += '<div style="padding:10px">';
  h += '<div style="font-weight:700;font-size:0.7rem;color:#333;margin-bottom:4px">Gas Agent:</div>';
  h += '<select id="gasAgentSel" style="width:100%;padding:6px;border:1px solid #ccc;border-radius:4px;font-size:0.7rem;margin-bottom:8px">';
  Object.keys(GAS_AGENTS).forEach(function(k: string) {
    h += '<option value="' + k + '"' + (k === _gasAgent ? ' selected' : '') + '>' + GAS_AGENTS[k].name + ' (' + GAS_AGENTS[k].code + ')</option>';
  });
  h += '</select>';

  // Pipe size grid
  h += '<div style="font-weight:700;font-size:0.7rem;color:#333;margin-bottom:4px">Pipe Size:</div>';
  h += '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:8px">';
  Object.keys(GAS_PIPE_DB).forEach(function(k: string) {
    var p = GAS_PIPE_DB[k];
    var sel = k === _gasPipeSize;
    h += '<button onclick="selectGasPipeSize(\'' + k + '\',this)" class="gas-pipe-btn" style="padding:4px;border:' + (sel ? '2px solid #AD1457' : '1px solid #ccc') + ';border-radius:4px;background:' + (sel ? '#FCE4EC' : '#fff') + ';cursor:pointer;font-size:0.6rem;font-weight:600;color:#AD1457">' + p.name + '</button>';
  });
  h += '</div>';

  // Elevation
  h += '<div style="display:flex;gap:8px;align-items:center;margin-bottom:10px">';
  h += '<label style="font-size:0.65rem;font-weight:700;color:#333">Elevation (mm):</label>';
  h += '<input id="gasPipeElev" type="number" value="2700" step="50" style="flex:1;padding:4px;border:1px solid #ccc;border-radius:4px;font-size:0.7rem">';
  h += '</div>';

  // Start button
  h += '<button onclick="startGasPipeDraw()" style="width:100%;padding:10px;background:linear-gradient(135deg,#880E4F,#AD1457);color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:700;font-size:0.8rem">\u26FD Start Gas Piping</button>';
  h += '</div>';

  // Info
  h += '<div style="padding:6px 10px;background:#F3E5F5;border-radius:0 0 12px 12px;font-size:0.55rem;color:#6A1B9A">';
  h += 'Ref: NFPA 2001 / ISO 14520 / IS 15493 | Schedule 40 seamless steel pipe</div>';

  pop.innerHTML = h;
  var old = document.getElementById('gasPipePop'); if (old) old.remove();
  document.body.appendChild(pop);
}

function selectGasPipeSize(key: string, btn: HTMLElement): void {
  _gasPipeSize = key;
  document.querySelectorAll('.gas-pipe-btn').forEach(function(b) {
    (b as HTMLElement).style.border = '1px solid #ccc'; (b as HTMLElement).style.background = '#fff';
  });
  btn.style.border = '2px solid #AD1457'; btn.style.background = '#FCE4EC';
}

function startGasPipeDraw(): void {
  var agentSel = document.getElementById('gasAgentSel') as HTMLSelectElement | null;
  if (agentSel) _gasAgent = agentSel.value;
  var elevEl = document.getElementById('gasPipeElev') as HTMLInputElement | null;
  var elev = elevEl ? parseFloat(elevEl.value) || 2700 : 2700;
  var pop = document.getElementById('gasPipePop'); if (pop) pop.remove();

  if (typeof cancelAllModes === 'function') cancelAllModes();
  _gasDrawMode = true;
  _gasPendPipe = { start: null, elev: elev };

  var pInfo = GAS_PIPE_DB[_gasPipeSize] || {} as GasPipeSpec;
  var aInfo = GAS_AGENTS[_gasAgent] || {} as GasAgentSpec;
  document.getElementById('cMode')!.textContent = '\u26FD GAS PIPE: ' + (pInfo.name || _gasPipeSize) + ' | ' + (aInfo.name || _gasAgent) + ' | Elev: ' + elev + 'mm — Click start point, then end point | ESC=Cancel';
}

function handleGasPipeClick(wx: number, wy: number): boolean {
  if (!_gasDrawMode) return false;
  if (!_gasPendPipe!.start) {
    _gasPendPipe!.start = { x: wx, y: wy };
    document.getElementById('cMode')!.textContent = '\u26FD GAS PIPE: Click end point | Right-click/ESC = Cancel';
    return true;
  } else {
    var pInfo = GAS_PIPE_DB[_gasPipeSize] || {} as GasPipeSpec;
    var pipe: GasPipeSegment = {
      id: 'GP-' + String(_gasPipeCounter++).padStart(3, '0'),
      start: { x: _gasPendPipe!.start!.x, y: _gasPendPipe!.start!.y },
      end: { x: wx, y: wy },
      size: _gasPipeSize, agent: _gasAgent,
      dn: pInfo.dn || 40, elev: _gasPendPipe!.elev || 2700,
      len: Math.sqrt((wx - _gasPendPipe!.start!.x) ** 2 + (wy - _gasPendPipe!.start!.y) ** 2) / ppm * 1000
    };
    GAS_PIPES.push(pipe);
    _gasPendPipe!.start = { x: wx, y: wy }; // Chain mode
    draw();
    document.getElementById('cMode')!.textContent = '\u26FD ' + pipe.id + ' placed | DN' + pipe.dn + ' ' + (GAS_AGENTS[_gasAgent] || {} as GasAgentSpec).name + ' | Click next point | ESC=Stop';
    return true;
  }
}

function cancelGasPipeDraw(): void {
  _gasDrawMode = false; _gasPendPipe = null;
}

// ═══ DRAW GAS PIPES ON CANVAS ═══
function drawGasPipes(): void {
  if (!GAS_PIPES || !GAS_PIPES.length) return;
  GAS_PIPES.forEach(function(gp: GasPipeSegment) {
    var pInfo = GAS_PIPE_DB[gp.size] || {} as GasPipeSpec;
    var aInfo = GAS_AGENTS[gp.agent] || {} as GasAgentSpec;
    var col = aInfo.col || '#AD1457';

    // Pipe body — thick dashed line
    cx.strokeStyle = col; cx.lineWidth = Math.max(2, (pInfo.dn || 40) * ppm / 1000 * 4);
    cx.setLineDash([6 / zm, 3 / zm]); cx.globalAlpha = 0.7;
    cx.beginPath(); cx.moveTo(gp.start.x, gp.start.y); cx.lineTo(gp.end.x, gp.end.y); cx.stroke();
    cx.setLineDash([]); cx.globalAlpha = 1;

    // Solid inner line
    cx.strokeStyle = col; cx.lineWidth = Math.max(1, (pInfo.dn || 40) * ppm / 1000 * 2);
    cx.globalAlpha = 0.4;
    cx.beginPath(); cx.moveTo(gp.start.x, gp.start.y); cx.lineTo(gp.end.x, gp.end.y); cx.stroke();
    cx.globalAlpha = 1;

    // Label at midpoint
    var mx = (gp.start.x + gp.end.x) / 2, my = (gp.start.y + gp.end.y) / 2;
    var fs = Math.max(3, 4 / zm);
    cx.font = 'bold ' + fs + 'px "JetBrains Mono"'; cx.textAlign = 'center'; cx.textBaseline = 'bottom';
    var label = gp.id + ' DN' + (pInfo.dn || '') + ' ' + (gp.agent || '');
    var tw = cx.measureText(label).width;
    cx.fillStyle = 'rgba(255,255,255,0.85)'; cx.fillRect(mx - tw / 2 - 2 / zm, my - fs - 2 / zm, tw + 4 / zm, fs + 3 / zm);
    cx.fillStyle = col; cx.fillText(label, mx, my - 1 / zm);

    // Length label
    var lenM = (gp.len / 1000).toFixed(2);
    cx.font = (fs * 0.75) + 'px "JetBrains Mono"'; cx.textBaseline = 'top';
    cx.fillStyle = 'rgba(0,0,0,0.4)'; cx.fillText(lenM + 'm | EL:' + gp.elev, mx, my + 1 / zm);
  });
}

// ══════════════════════════════════════════════════════════════
// HSSD / VESDA PVC CONDUIT DRAWING TOOL
// ══════════════════════════════════════════════════════════════

function showVesdaConduitPopup(): void {
  var pop = document.createElement('div'); pop.id = 'vesdaPop';
  pop.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #C62828;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;width:360px;';

  var h = '<div style="background:linear-gradient(135deg,#B71C1C,#C62828);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
  h += '<span style="font-weight:700;font-size:0.82rem">\uD83D\uDCA8 HSSD / VESDA PVC Conduit</span>';
  h += '<span onclick="document.getElementById(\'vesdaPop\').remove()" style="cursor:pointer;font-size:1.2rem">\u2715</span></div>';

  h += '<div style="padding:10px">';

  // Conduit size grid
  h += '<div style="font-weight:700;font-size:0.7rem;color:#333;margin-bottom:4px">PVC Conduit Size:</div>';
  h += '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-bottom:8px">';
  Object.keys(PVC_CONDUIT_DB).forEach(function(k: string) {
    var c = PVC_CONDUIT_DB[k];
    var sel = k === _vesdaConduitSize;
    h += '<button onclick="selectVesdaSize(\'' + k + '\',this)" class="vesda-sz-btn" style="padding:5px;border:' + (sel ? '2px solid #C62828' : '1px solid #ccc') + ';border-radius:4px;background:' + (sel ? '#FFEBEE' : '#fff') + ';cursor:pointer;font-size:0.65rem;font-weight:600;color:#C62828">' + c.name + '</button>';
  });
  h += '</div>';

  // Elevation
  h += '<div style="display:flex;gap:8px;align-items:center;margin-bottom:10px">';
  h += '<label style="font-size:0.65rem;font-weight:700;color:#333">Elevation (mm):</label>';
  h += '<input id="vesdaElev" type="number" value="3000" step="50" style="flex:1;padding:4px;border:1px solid #ccc;border-radius:4px;font-size:0.7rem">';
  h += '</div>';

  // Start button
  h += '<button onclick="startVesdaConduitDraw()" style="width:100%;padding:10px;background:linear-gradient(135deg,#B71C1C,#C62828);color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:700;font-size:0.8rem">\uD83D\uDCA8 Start VESDA Conduit</button>';
  h += '</div>';

  h += '<div style="padding:6px 10px;background:#FFEBEE;border-radius:0 0 12px 12px;font-size:0.55rem;color:#C62828">';
  h += 'CPVC/PVC sampling pipes per NFPA 72 §17.7.5.6 / AS 1670.4 | Typical 25mm main, 20mm branches</div>';

  pop.innerHTML = h;
  var old = document.getElementById('vesdaPop'); if (old) old.remove();
  document.body.appendChild(pop);
}

function selectVesdaSize(key: string, btn: HTMLElement): void {
  _vesdaConduitSize = key;
  document.querySelectorAll('.vesda-sz-btn').forEach(function(b) {
    (b as HTMLElement).style.border = '1px solid #ccc'; (b as HTMLElement).style.background = '#fff';
  });
  btn.style.border = '2px solid #C62828'; btn.style.background = '#FFEBEE';
}

function startVesdaConduitDraw(): void {
  var elevEl = document.getElementById('vesdaElev') as HTMLInputElement | null;
  var elev = elevEl ? parseFloat(elevEl.value) || 3000 : 3000;
  var pop = document.getElementById('vesdaPop'); if (pop) pop.remove();

  if (typeof cancelAllModes === 'function') cancelAllModes();
  _vesdaDrawMode = true;
  _vesdaPendConduit = { start: null, elev: elev };

  var cInfo = PVC_CONDUIT_DB[_vesdaConduitSize] || {} as PvcConduitSpec;
  document.getElementById('cMode')!.textContent = '\uD83D\uDCA8 VESDA CONDUIT: ' + (cInfo.name || _vesdaConduitSize) + ' | Elev: ' + elev + 'mm — Click start, then end | ESC=Cancel';
}

function handleVesdaConduitClick(wx: number, wy: number): boolean {
  if (!_vesdaDrawMode) return false;
  if (!_vesdaPendConduit!.start) {
    _vesdaPendConduit!.start = { x: wx, y: wy };
    document.getElementById('cMode')!.textContent = '\uD83D\uDCA8 VESDA CONDUIT: Click end point | Right-click/ESC = Cancel';
    return true;
  } else {
    var cInfo = PVC_CONDUIT_DB[_vesdaConduitSize] || {} as PvcConduitSpec;
    var conduit: VesdaConduitSegment = {
      id: 'VC-' + String(_vesdaCounter++).padStart(3, '0'),
      start: { x: _vesdaPendConduit!.start!.x, y: _vesdaPendConduit!.start!.y },
      end: { x: wx, y: wy },
      size: _vesdaConduitSize, dn: cInfo.dn || 25, elev: _vesdaPendConduit!.elev || 3000,
      len: Math.sqrt((wx - _vesdaPendConduit!.start!.x) ** 2 + (wy - _vesdaPendConduit!.start!.y) ** 2) / ppm * 1000
    };
    VESDA_CONDUITS.push(conduit);
    _vesdaPendConduit!.start = { x: wx, y: wy }; // Chain mode
    draw();
    document.getElementById('cMode')!.textContent = '\uD83D\uDCA8 ' + conduit.id + ' placed | ' + (cInfo.name || '') + ' | Click next | ESC=Stop';
    return true;
  }
}

function cancelVesdaConduitDraw(): void {
  _vesdaDrawMode = false; _vesdaPendConduit = null;
}

// ═══ DRAW VESDA CONDUITS ON CANVAS ═══
function drawVesdaConduits(): void {
  if (!VESDA_CONDUITS || !VESDA_CONDUITS.length) return;
  VESDA_CONDUITS.forEach(function(vc: VesdaConduitSegment) {
    var cInfo = PVC_CONDUIT_DB[vc.size] || {} as PvcConduitSpec;

    // Conduit body — red double-line
    var w = Math.max(2, (cInfo.dn || 25) * ppm / 1000 * 3);
    cx.strokeStyle = '#C62828'; cx.lineWidth = w; cx.globalAlpha = 0.3;
    cx.beginPath(); cx.moveTo(vc.start.x, vc.start.y); cx.lineTo(vc.end.x, vc.end.y); cx.stroke();
    cx.globalAlpha = 1;

    // Center dashed line — sampling pipe
    cx.strokeStyle = '#D50000'; cx.lineWidth = Math.max(0.8, 1.2 / zm);
    cx.setLineDash([4 / zm, 2 / zm]);
    cx.beginPath(); cx.moveTo(vc.start.x, vc.start.y); cx.lineTo(vc.end.x, vc.end.y); cx.stroke();
    cx.setLineDash([]);

    // Edge lines
    var dx = vc.end.x - vc.start.x, dy = vc.end.y - vc.start.y;
    var len = Math.sqrt(dx * dx + dy * dy); if (len < 1) return;
    var nx = -dy / len * w / 2, ny = dx / len * w / 2;
    cx.strokeStyle = '#C62828'; cx.lineWidth = Math.max(0.6, 0.8 / zm);
    cx.beginPath(); cx.moveTo(vc.start.x + nx, vc.start.y + ny); cx.lineTo(vc.end.x + nx, vc.end.y + ny); cx.stroke();
    cx.beginPath(); cx.moveTo(vc.start.x - nx, vc.start.y - ny); cx.lineTo(vc.end.x - nx, vc.end.y - ny); cx.stroke();

    // Label at midpoint
    var mx = (vc.start.x + vc.end.x) / 2, my = (vc.start.y + vc.end.y) / 2;
    var fs = Math.max(2.5, 3.5 / zm);
    cx.font = 'bold ' + fs + 'px "JetBrains Mono"'; cx.textAlign = 'center'; cx.textBaseline = 'bottom';
    var label = vc.id + ' \u00D8' + (cInfo.dn || '') + ' PVC';
    var tw = cx.measureText(label).width;
    cx.fillStyle = 'rgba(255,255,255,0.85)'; cx.fillRect(mx - tw / 2 - 2 / zm, my - fs - 2 / zm, tw + 4 / zm, fs + 3 / zm);
    cx.fillStyle = '#C62828'; cx.fillText(label, mx, my - 1 / zm);

    // Sampling holes (every ~1m along conduit)
    var segLen = len; var holeSpacing = 1.0 * ppm; // 1m spacing
    if (holeSpacing > 0 && segLen > holeSpacing) {
      var nHoles = Math.floor(segLen / holeSpacing);
      for (var i = 1; i <= nHoles; i++) {
        var t = i / (nHoles + 1);
        var hx = vc.start.x + dx * t, hy = vc.start.y + dy * t;
        cx.fillStyle = '#D50000'; cx.beginPath();
        cx.arc(hx, hy, 1.5 / zm, 0, Math.PI * 2); cx.fill();
      }
    }
  });
}

// ══════════════════════════════════════════════════════════════
// GAS SUPPRESSION CONNECTOR PANEL — Show system info
// ══════════════════════════════════════════════════════════════

function showGasSystemPanel(): void {
  var gasDev = (LV_DEVICES || []).filter(function(d: any) {
    var info = LV_DEVICE_DB[d.devType];
    return info && info.cat === 'GAS_SUP';
  });
  if (!gasDev.length) { alert('No gas suppression devices on canvas. Place cylinders and nozzles first.'); return; }

  var pop = document.createElement('div'); pop.id = 'gasSysPop';
  pop.style.cssText = 'position:fixed;top:5%;left:10%;right:10%;bottom:5%;z-index:999999;background:#fff;border:2px solid #AD1457;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;overflow-y:auto;';

  var h = '<div style="background:linear-gradient(135deg,#880E4F,#AD1457);color:#fff;padding:12px 16px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
  h += '<span style="font-weight:700;font-size:0.9rem">\u26FD Gas Suppression System Summary</span>';
  h += '<span onclick="document.getElementById(\'gasSysPop\').remove()" style="cursor:pointer;font-size:1.2rem">\u2715</span></div>';

  // Title
  h += '<div style="text-align:center;padding:8px;background:#F5F5F5;border-bottom:1px solid #eee">';
  h += '<div style="font-weight:800;font-size:0.85rem;font-family:Arial;color:#1A237E">MAARS Tech Engineers</div>';
  h += '<div style="font-size:0.55rem;color:#666">Gas Suppression System Report</div></div>';

  // Count by type
  var byType: Record<string, {count: number; info: any}> = {};
  gasDev.forEach(function(d: any) {
    var info = LV_DEVICE_DB[d.devType] || { name: d.devType };
    if (!byType[d.devType]) byType[d.devType] = { count: 0, info: info };
    byType[d.devType].count++;
  });

  h += '<div style="padding:12px"><table style="width:100%;border-collapse:collapse;font-size:0.7rem">';
  h += '<thead style="background:#AD1457;color:#fff"><tr><th style="padding:6px;border:1px solid #eee">Device</th><th>Qty</th><th>Cat</th><th>Description</th></tr></thead><tbody>';
  Object.keys(byType).forEach(function(k: string) {
    var b = byType[k];
    h += '<tr><td style="padding:4px;border:1px solid #eee;font-weight:600">' + b.info.name + '</td>';
    h += '<td style="text-align:center;border:1px solid #eee">' + b.count + '</td>';
    h += '<td style="text-align:center;border:1px solid #eee">' + (b.info.subcat || '') + '</td>';
    h += '<td style="border:1px solid #eee;font-size:0.6rem">' + (b.info.desc || '') + '</td></tr>';
  });
  h += '</tbody></table></div>';

  // Piping summary
  if (GAS_PIPES.length > 0) {
    h += '<div style="padding:10px;margin:0 10px;background:#F3E5F5;border-radius:8px;margin-bottom:8px">';
    h += '<div style="font-weight:700;color:#AD1457;margin-bottom:4px">\u26FD Piping Summary (' + GAS_PIPES.length + ' segments)</div>';
    var totalLen = 0;
    GAS_PIPES.forEach(function(gp: GasPipeSegment) { totalLen += gp.len || 0; });
    h += '<div style="font-size:0.65rem">Total pipe length: ' + (totalLen / 1000).toFixed(1) + 'm | Agent: ' + (_gasAgent || 'FM200') + '</div>';
    h += '</div>';
  }

  // VESDA conduit summary
  if (VESDA_CONDUITS.length > 0) {
    h += '<div style="padding:10px;margin:0 10px;background:#FFEBEE;border-radius:8px;margin-bottom:8px">';
    h += '<div style="font-weight:700;color:#C62828;margin-bottom:4px">\uD83D\uDCA8 VESDA Conduit Summary (' + VESDA_CONDUITS.length + ' segments)</div>';
    var vcLen = 0;
    VESDA_CONDUITS.forEach(function(vc: VesdaConduitSegment) { vcLen += vc.len || 0; });
    h += '<div style="font-size:0.65rem">Total conduit length: ' + (vcLen / 1000).toFixed(1) + 'm</div>';
    h += '</div>';
  }

  // Footer
  h += '<div style="text-align:center;padding:8px;font-size:0.5rem;color:#999;border-top:1px solid #eee">';
  h += 'Developed by MAARS TECH ENGINEERS, 116, Damji Shamji Udhyog Bhavan, Veera Desai Road, Andheri (W), Mumbai 400053 | M: +91-9820414503, +91-7977849838 | Email: virajbes@gmail.com | Sandeep Purohit</div>';

  pop.innerHTML = h;
  var old = document.getElementById('gasSysPop'); if (old) old.remove();
  document.body.appendChild(pop);
}

// ══════════════════════════════════════════════════════════════
// CANCEL ALL — Safe cleanup (called from ESC handler in core.js)
// ══════════════════════════════════════════════════════════════
// Note: ESC handling is done in core.js keydown handler directly
// These functions just reset mode flags

// ══════════════════════════════════════════════════════════════
// CANVAS CLICK INTEGRATION
// ══════════════════════════════════════════════════════════════
// These handlers will be checked from core.js mousedown

function handleGasVesdaClick(wx: number, wy: number): boolean {
  if (_gasDrawMode) return handleGasPipeClick(wx, wy);
  if (_vesdaDrawMode) return handleVesdaConduitClick(wx, wy);
  if (_fasSelectionMode) return handleFASCoverageClick(wx, wy);
  return false;
}

// ══════════════════════════════════════════════════════════════
// DRAW ALL — Called from core.js draw()
// ══════════════════════════════════════════════════════════════
function drawGasVesdaElements(): void {
  drawGasPipes();
  drawVesdaConduits();
}

// ══════════════════════════════════════════════════════════════
// SAVE / LOAD HELPERS
// ══════════════════════════════════════════════════════════════
function getGasVesdaForSave(): {GAS_PIPES: GasPipeSegment[]; VESDA_CONDUITS: VesdaConduitSegment[]; _gasPipeCounter: number; _vesdaCounter: number} {
  return { GAS_PIPES: GAS_PIPES || [], VESDA_CONDUITS: VESDA_CONDUITS || [], _gasPipeCounter: _gasPipeCounter, _vesdaCounter: _vesdaCounter };
}
function restoreGasVesda(data: any): void {
  if (!data) return;
  if (data.GAS_PIPES) GAS_PIPES = data.GAS_PIPES;
  if (data.VESDA_CONDUITS) VESDA_CONDUITS = data.VESDA_CONDUITS;
  if (data._gasPipeCounter) _gasPipeCounter = data._gasPipeCounter;
  if (data._vesdaCounter) _vesdaCounter = data._vesdaCounter;
}

console.log('\u2705 gas-vesda.ts loaded — Gas Suppression Piping (NFPA 2001) + HSSD/VESDA PVC Conduit Tools');
