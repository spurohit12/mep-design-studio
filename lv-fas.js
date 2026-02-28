// ══════════════════════════════════════════════════════════════════════════
// LV-FAS.JS — FAS Coverage Analysis, Smoke Coverage Overlay, LV Auto-Loop
// MAARS TECH ENGINEERS — MEP Design Suite V9.26
// NBC 2016 / NFPA 72 / IS 2189 / EN 54 / BS 5839
// ══════════════════════════════════════════════════════════════════════════

// ═══ STATE VARIABLES ═══
var _showFASCoverage = false;
var _fasSelectedDevices = [];
var _fasSelectionMode = false;
var _smokeAreaVisible = false;
var _showLVLoops = true;
var _lvLoopCounter = typeof _lvLoopCounter !== 'undefined' ? _lvLoopCounter : 1;
if (typeof LV_LOOPS === 'undefined') var LV_LOOPS = [];

// ══════════════════════════════════════════════════════════════
// NBC 2016 Part 4 / NFPA 72 / IS 2189 — Detector Spacing Rules
// ══════════════════════════════════════════════════════════════
var FAS_COVERAGE_RULES = {
  // Smoke detectors — max spacing per NBC 2016 Table 21, IS 2189
  'FAS_SD_PHOTO':  {maxSpacing:9.1, maxArea:83, maxCeilHt:10.7, type:'Smoke', code:'NBC 2016 T21 / NFPA 72 §17.7.3.2.3', note:'Photoelectric — better for smoldering fires', halfSpace:4.55, wallOffset:4.55},
  'FAS_SD_ION':    {maxSpacing:9.1, maxArea:83, maxCeilHt:10.7, type:'Smoke', code:'NBC 2016 T21 / NFPA 72 §17.7.3.2.3', note:'Ionization — better for flaming fires', halfSpace:4.55, wallOffset:4.55},
  'FAS_SD_MULTI':  {maxSpacing:9.1, maxArea:83, maxCeilHt:10.7, type:'Smoke', code:'NBC 2016 T21 / NFPA 72 §17.7.3.2.3', note:'Multi-sensor — best overall detection', halfSpace:4.55, wallOffset:4.55},
  // Heat detectors — smaller spacing per NBC 2016, NFPA 72 §17.6
  'FAS_HD_FT57':   {maxSpacing:6.1, maxArea:37, maxCeilHt:6.1, type:'Heat', code:'NFPA 72 §17.6.3.1.1 / IS 2189', note:'Fixed temp 57°C — ordinary hazard', halfSpace:3.05, wallOffset:3.05},
  'FAS_HD_FT70':   {maxSpacing:6.1, maxArea:37, maxCeilHt:6.1, type:'Heat', code:'NFPA 72 §17.6.3.1.1', note:'Fixed temp 70°C — high temp areas', halfSpace:3.05, wallOffset:3.05},
  'FAS_HD_ROR':    {maxSpacing:6.1, maxArea:37, maxCeilHt:6.1, type:'Heat', code:'NFPA 72 §17.6.3.1.1', note:'Rate-of-Rise — fast-developing fires', halfSpace:3.05, wallOffset:3.05},
  // Beam detectors
  'FAS_BD':        {maxSpacing:18, maxArea:1600, maxCeilHt:30, type:'Beam', code:'NFPA 72 §17.7.5.2', note:'Linear beam — large open areas, atriums', halfSpace:9, wallOffset:9},
  // VESDA / HSSD
  'FAS_VESDA':     {maxSpacing:6, maxArea:200, maxCeilHt:20, type:'Aspirating', code:'NFPA 72 §17.7.5.6 / AS 1670.4', note:'Very early smoke detection — server rooms, clean rooms', halfSpace:3, wallOffset:3},
  'HSSD_VESDA':    {maxSpacing:6, maxArea:200, maxCeilHt:20, type:'Aspirating', code:'NFPA 72 §17.7.5.6', note:'VESDA aspirating detector', halfSpace:3, wallOffset:3},
  'HSSD_UNIT':     {maxSpacing:6, maxArea:200, maxCeilHt:20, type:'Aspirating', code:'NFPA 72 §17.7.5.6', note:'HSSD aspirating unit', halfSpace:3, wallOffset:3},
  // Linear heat
  'FAS_FD_LINEAR': {maxSpacing:6, maxArea:36, maxCeilHt:10, type:'Linear Heat', code:'NFPA 72 §17.6.3.3', note:'Linear heat cable — cable trays, parking', halfSpace:3, wallOffset:3},
  'FAS_LHD':       {maxSpacing:6, maxArea:36, maxCeilHt:10, type:'Linear Heat', code:'NFPA 72 §17.6.3.3', note:'Linear heat cable', halfSpace:3, wallOffset:3},
  // Duct smoke
  'FAS_DUCT_SD':   {maxSpacing:0, maxArea:0, maxCeilHt:0, type:'Duct', code:'NFPA 72 §17.7.5.5', note:'Duct-mounted — AHU supply/return', halfSpace:0, wallOffset:0},
  // Plenum / above ceiling smoke
  'FAS_SD_PLENUM': {maxSpacing:9.1, maxArea:83, maxCeilHt:10.7, type:'Smoke', code:'NFPA 72 §17.7.3.6 / IS 2189', note:'Plenum/above ceiling smoke detector', halfSpace:4.55, wallOffset:4.55}
};

// Hazard classification affects spacing — NBC 2016 / NFPA 72
var FAS_HAZARD_CLASSES = {
  'Light':      {name:'Light Hazard', spacingMult:1.0, desc:'Office, hotel, hospital, school — low fuel load', examples:'Office, classroom, hospital ward, hotel room'},
  'Ordinary_I': {name:'Ordinary Hazard Gr.I', spacingMult:0.85, desc:'Restaurant, library, laundry — moderate fuel', examples:'Restaurant, library, parking, laundry'},
  'Ordinary_II':{name:'Ordinary Hazard Gr.II', spacingMult:0.75, desc:'Manufacturing, warehouse (low) — higher fuel', examples:'Workshop, warehouse (<3.6m storage), machine shop'},
  'Extra_I':    {name:'Extra Hazard Gr.I', spacingMult:0.65, desc:'Printing, woodworking — significant fuel', examples:'Woodworking, printing, textile factory'},
  'Extra_II':   {name:'Extra Hazard Gr.II', spacingMult:0.55, desc:'Flammable liquid handling — highest risk', examples:'Paint shop, chemical storage, flammable liquid'}
};

// ══════════════════════════════════════════════════════════════
// FAS COVERAGE TOGGLE / SELECT / CLICK
// ══════════════════════════════════════════════════════════════

function toggleFASCoverage() {
  _showFASCoverage = !_showFASCoverage;
  if (!_showFASCoverage) { _fasSelectionMode = false; _fasSelectedDevices = []; }
  draw();
  document.getElementById('cMode').textContent = _showFASCoverage
    ? '🔔 FAS Coverage ON — showing detector spacing per NBC 2016/NFPA 72'
    : '🔔 FAS Coverage OFF';
}

function startFASCoverageSelect() {
  if (typeof cancelAllModes === 'function') cancelAllModes();
  _fasSelectionMode = true; _fasSelectedDevices = [];
  document.getElementById('cMode').textContent = '🔔 FAS SELECT: Click smoke/heat detectors to analyze. Enter=Report, ESC=Cancel';
  draw();
}

function handleFASCoverageClick(wx, wy) {
  if (!_fasSelectionMode) return false;
  var hitR = 18 / zm;
  for (var i = 0; i < (LV_DEVICES || []).length; i++) {
    var dev = LV_DEVICES[i];
    var info = LV_DEVICE_DB[dev.devType];
    if (!info || info.cat !== 'FAS') continue;
    if (!FAS_COVERAGE_RULES[dev.devType]) continue;
    if (Math.sqrt((wx - dev.x) ** 2 + (wy - dev.y) ** 2) < hitR) {
      var exists = _fasSelectedDevices.find(function(d) { return d.id === dev.id; });
      if (exists) { _fasSelectedDevices = _fasSelectedDevices.filter(function(d) { return d.id !== dev.id; }); }
      else { _fasSelectedDevices.push(dev); }
      draw();
      document.getElementById('cMode').textContent = '🔔 FAS: ' + _fasSelectedDevices.length + ' detectors selected. Enter=Analyze, ESC=Cancel';
      return true;
    }
  }
  return false;
}

// ══════════════════════════════════════════════════════════════
// FAS COVERAGE OVERLAY — Draw circles per NBC/NFPA/IS
// ══════════════════════════════════════════════════════════════

function drawFASCoverageOverlay() {
  if (!_showFASCoverage && !_fasSelectionMode) return;
  var hazardClass = window._fasHazardClass || 'Light';
  var hazard = FAS_HAZARD_CLASSES[hazardClass] || FAS_HAZARD_CLASSES.Light;
  var devsToDraw = _fasSelectionMode && _fasSelectedDevices.length > 0
    ? _fasSelectedDevices
    : (LV_DEVICES || []).filter(function(d) { return FAS_COVERAGE_RULES[d.devType]; });
  if (!devsToDraw.length) return;

  // Draw coverage circles
  devsToDraw.forEach(function(dev) {
    var rule = FAS_COVERAGE_RULES[dev.devType]; if (!rule || rule.maxSpacing <= 0) return;
    var radiusM = rule.halfSpace * hazard.spacingMult;
    var radiusPx = radiusM * ppm;
    if (radiusPx < 3 / zm) return;

    // Coverage fill — green=OK, red=overlap concern
    cx.fillStyle = rule.type === 'Smoke' ? 'rgba(213,0,0,0.06)'
      : rule.type === 'Heat' ? 'rgba(255,111,0,0.06)'
      : rule.type === 'Aspirating' ? 'rgba(156,39,176,0.06)' : 'rgba(69,90,100,0.06)';
    cx.beginPath(); cx.arc(dev.x, dev.y, radiusPx, 0, Math.PI * 2); cx.fill();

    // Dashed border with code-colored stroke
    var col = rule.type === 'Smoke' ? '#D50000'
      : rule.type === 'Heat' ? '#FF6F00'
      : rule.type === 'Aspirating' ? '#9C27B0' : '#455A64';
    cx.strokeStyle = col; cx.lineWidth = 0.8 / zm; cx.setLineDash([4 / zm, 3 / zm]);
    cx.beginPath(); cx.arc(dev.x, dev.y, radiusPx, 0, Math.PI * 2); cx.stroke(); cx.setLineDash([]);

    // Radius label
    var fs = 8 / zm;
    cx.font = fs + 'px "JetBrains Mono"'; cx.textAlign = 'center'; cx.textBaseline = 'top';
    cx.fillStyle = col; cx.globalAlpha = 0.7;
    cx.fillText(radiusM.toFixed(1) + 'm (' + hazardClass + ')', dev.x, dev.y + radiusPx + 2 / zm);
    cx.globalAlpha = 1;

    // Selection highlight
    if (_fasSelectionMode && _fasSelectedDevices.find(function(s) { return s.id === dev.id; })) {
      cx.strokeStyle = '#E91E63'; cx.lineWidth = 2 / zm; cx.setLineDash([2 / zm, 2 / zm]);
      cx.beginPath(); cx.arc(dev.x, dev.y, 12 / zm, 0, Math.PI * 2); cx.stroke(); cx.setLineDash([]);
    }
  });

  // Gap analysis — check for uncovered gaps between detectors
  for (var i = 0; i < devsToDraw.length; i++) {
    for (var j = i + 1; j < devsToDraw.length; j++) {
      var d1 = devsToDraw[i], d2 = devsToDraw[j];
      var r1 = FAS_COVERAGE_RULES[d1.devType], r2 = FAS_COVERAGE_RULES[d2.devType];
      if (!r1 || !r2 || r1.maxSpacing <= 0 || r2.maxSpacing <= 0) continue;
      var dist = Math.sqrt((d1.x - d2.x) ** 2 + (d1.y - d2.y) ** 2);
      var distM = dist / ppm;
      var maxAllowed = Math.min(r1.maxSpacing, r2.maxSpacing) * hazard.spacingMult;
      if (distM > maxAllowed) {
        // Gap warning — red dashed line
        cx.strokeStyle = '#FF1744'; cx.lineWidth = 1.2 / zm; cx.setLineDash([5 / zm, 3 / zm]);
        cx.beginPath(); cx.moveTo(d1.x, d1.y); cx.lineTo(d2.x, d2.y); cx.stroke(); cx.setLineDash([]);
        // Gap label
        var mx = (d1.x + d2.x) / 2, my = (d1.y + d2.y) / 2;
        var gfs = Math.max(2.5, 3 / zm);
        cx.font = 'bold ' + gfs + 'px "JetBrains Mono"'; cx.textAlign = 'center'; cx.textBaseline = 'bottom';
        cx.fillStyle = '#FF1744';
        cx.fillText('\u26A0 ' + distM.toFixed(1) + 'm > ' + maxAllowed.toFixed(1) + 'm MAX', mx, my - 2 / zm);
      } else if (distM < maxAllowed * 0.4) {
        // Heavy overlap — orange line
        cx.strokeStyle = 'rgba(255,111,0,0.3)'; cx.lineWidth = 0.6 / zm; cx.setLineDash([3 / zm, 2 / zm]);
        cx.beginPath(); cx.moveTo(d1.x, d1.y); cx.lineTo(d2.x, d2.y); cx.stroke(); cx.setLineDash([]);
      }
    }
  }
}

// ══════════════════════════════════════════════════════════════
// SMOKE AREA OVERLAY — Simple ON/OFF with area labels
// ══════════════════════════════════════════════════════════════

function toggleSmokeArea() {
  _smokeAreaVisible = !_smokeAreaVisible;
  draw();
  var btn = document.getElementById('btnSmokeArea');
  if (btn) {
    btn.style.background = _smokeAreaVisible ? 'linear-gradient(135deg,#1B5E20,#2E7D32)' : 'linear-gradient(135deg,#D32F2F,#E53935)';
    btn.textContent = _smokeAreaVisible ? '\uD83D\uDCA8 Smoke ON' : '\uD83D\uDCA8 Smoke Area';
  }
  document.getElementById('cMode').textContent = _smokeAreaVisible ? '\uD83D\uDCA8 Smoke coverage overlay ON' : '\uD83D\uDCA8 Smoke coverage OFF';
}

function drawSmokeAreaOverlay() {
  if (!LV_DEVICES || !LV_DEVICES.length) return;
  var hazardClass = window._fasHazardClass || 'Light';
  var hazard = FAS_HAZARD_CLASSES[hazardClass] || FAS_HAZARD_CLASSES.Light;
  // Filter smoke detectors & VESDA
  var smokeDevs = LV_DEVICES.filter(function(d) {
    return d.devType && (d.devType.indexOf('FAS_SD') === 0 || d.devType === 'FAS_VESDA' || d.devType === 'HSSD_VESDA' || d.devType === 'HSSD_UNIT');
  });
  if (!smokeDevs.length) return;

  smokeDevs.forEach(function(dev) {
    var rule = FAS_COVERAGE_RULES[dev.devType]; if (!rule || rule.maxSpacing <= 0) return;
    var radiusM = rule.halfSpace * hazard.spacingMult;
    var radiusPx = radiusM * ppm;
    if (radiusPx < 3 / zm) return;
    var areaM2 = Math.PI * radiusM * radiusM;

    cx.save();
    // Smoky translucent fill
    cx.fillStyle = 'rgba(120,120,120,0.06)';
    cx.beginPath(); cx.arc(dev.x, dev.y, radiusPx, 0, Math.PI * 2); cx.fill();

    // Dashed border — smoke gray
    cx.strokeStyle = 'rgba(80,80,80,0.35)'; cx.lineWidth = 1.2 / zm;
    cx.setLineDash([5 / zm, 3 / zm]);
    cx.beginPath(); cx.arc(dev.x, dev.y, radiusPx, 0, Math.PI * 2); cx.stroke();
    cx.setLineDash([]);

    // Area label
    var fs = Math.max(2.5, 3.5 / zm);
    cx.font = 'bold ' + fs + 'px "JetBrains Mono"'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    cx.fillStyle = 'rgba(60,60,60,0.5)';
    cx.fillText(areaM2.toFixed(0) + 'm\u00B2', dev.x, dev.y + radiusPx * 0.6);

    // Radius label
    cx.font = fs * 0.8 + 'px "JetBrains Mono"';
    cx.fillStyle = 'rgba(100,100,100,0.4)';
    cx.fillText(radiusM.toFixed(1) + 'm', dev.x, dev.y - radiusPx * 0.7);

    // Above ceiling indicator
    if (dev._aboveCeiling || dev._location === 'above_fc') {
      cx.strokeStyle = '#E65100'; cx.lineWidth = 1.5 / zm;
      cx.setLineDash([2 / zm, 2 / zm]);
      cx.beginPath(); cx.arc(dev.x, dev.y, 10 / zm, 0, Math.PI * 2); cx.stroke();
      cx.setLineDash([]);
      cx.font = 'bold ' + Math.max(2, 2.5 / zm) + 'px "JetBrains Mono"';
      cx.fillStyle = '#E65100'; cx.textAlign = 'center'; cx.textBaseline = 'top';
      cx.fillText('AFC', dev.x, dev.y + 11 / zm);
    }

    cx.restore();
  });

  // Summary count at top of canvas
  cx.save();
  var fs2 = Math.max(3, 4 / zm);
  cx.font = 'bold ' + fs2 + 'px Outfit'; cx.textAlign = 'left'; cx.textBaseline = 'top';
  cx.fillStyle = 'rgba(0,0,0,0.5)';
  cx.fillText('\uD83D\uDCA8 Smoke Coverage: ' + smokeDevs.length + ' detectors (' + hazardClass + ')', 10 / zm, 10 / zm);
  cx.restore();
}

// ══════════════════════════════════════════════════════════════
// FAS COVERAGE REPORT — Full compliance analysis
// ══════════════════════════════════════════════════════════════

function showFASCoverageReport() {
  if (!_fasSelectedDevices.length) {
    var allFAS = (LV_DEVICES || []).filter(function(d) { return FAS_COVERAGE_RULES[d.devType]; });
    if (!allFAS.length) { alert('No FAS detectors found on canvas.'); return; }
    _fasSelectedDevices = allFAS;
  }
  var hazardClass = window._fasHazardClass || 'Light';
  var hazard = FAS_HAZARD_CLASSES[hazardClass];
  var devs = _fasSelectedDevices;
  // Analysis
  var gaps = []; var overlaps = []; var byType = {};
  devs.forEach(function(d) {
    var rule = FAS_COVERAGE_RULES[d.devType]; if (!rule) return;
    if (!byType[d.devType]) byType[d.devType] = { count: 0, rule: rule, info: LV_DEVICE_DB[d.devType] };
    byType[d.devType].count++;
  });
  for (var i = 0; i < devs.length; i++) {
    for (var j = i + 1; j < devs.length; j++) {
      var d1 = devs[i], d2 = devs[j];
      var r1 = FAS_COVERAGE_RULES[d1.devType], r2 = FAS_COVERAGE_RULES[d2.devType];
      if (!r1 || !r2 || r1.maxSpacing <= 0 || r2.maxSpacing <= 0) continue;
      var dist = Math.sqrt((d1.x - d2.x) ** 2 + (d1.y - d2.y) ** 2) / ppm;
      var maxOK = Math.min(r1.maxSpacing, r2.maxSpacing) * hazard.spacingMult;
      if (dist > maxOK) { gaps.push({ d1: d1.tag || 'D' + (i + 1), d2: d2.tag || 'D' + (j + 1), dist: dist.toFixed(1), max: maxOK.toFixed(1) }); }
      else if (dist < maxOK * 0.4) { overlaps.push({ d1: d1.tag, d2: d2.tag, dist: dist.toFixed(1) }); }
    }
  }
  var pop = document.createElement('div'); pop.id = 'fasCovReport';
  pop.style.cssText = 'position:fixed;top:3%;left:5%;right:5%;bottom:3%;z-index:999999;background:#fff;border:2px solid #D50000;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,0.4);font-family:Outfit;overflow-y:auto;';
  var h = '<div style="background:linear-gradient(135deg,#B71C1C,#D32F2F);color:#fff;padding:12px 16px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
  h += '<span style="font-weight:700;font-size:0.9rem">\uD83D\uDD14 FAS Coverage Analysis — NBC 2016 / NFPA 72 / IS 2189</span>';
  h += '<div><select id="_fasHazSel" onchange="window._fasHazardClass=this.value;draw()" style="background:rgba(255,255,255,0.2);color:#fff;border:1px solid rgba(255,255,255,0.4);border-radius:4px;padding:3px 6px;font-size:0.7rem">';
  Object.keys(FAS_HAZARD_CLASSES).forEach(function(k) {
    h += '<option value="' + k + '"' + (k === hazardClass ? ' selected' : '') + '>' + FAS_HAZARD_CLASSES[k].name + '</option>';
  });
  h += '</select> <span onclick="document.getElementById(\'fasCovReport\').remove()" style="cursor:pointer;font-size:1.2rem;margin-left:8px">\u2715</span></div></div>';

  // Title block
  h += '<div style="text-align:center;padding:8px;background:#F5F5F5;border-bottom:1px solid #eee">';
  h += '<div style="font-weight:800;font-size:0.85rem;font-family:Arial;color:#1A237E">MAARS Tech Engineers</div>';
  h += '<div style="font-size:0.55rem;color:#666">FAS Detector Coverage Compliance Report</div></div>';

  // Summary tiles
  var statusCol = gaps.length > 0 ? '#D50000' : '#2E7D32';
  var statusTxt = gaps.length > 0 ? '\u26A0 NON-COMPLIANT' : '\u2705 COMPLIANT';
  h += '<div style="display:flex;gap:8px;padding:12px;background:#FAFAFA;border-bottom:1px solid #eee">';
  h += '<div style="flex:1;background:#FFF3E0;border:2px solid ' + statusCol + ';border-radius:8px;padding:8px;text-align:center"><div style="font-size:0.6rem;color:#666">Status</div><div style="font-size:1rem;font-weight:800;color:' + statusCol + '">' + statusTxt + '</div></div>';
  h += '<div style="flex:1;background:#E3F2FD;border-radius:8px;padding:8px;text-align:center"><div style="font-size:0.6rem;color:#666">Detectors</div><div style="font-size:1rem;font-weight:800;color:#0D47A1">' + devs.length + '</div></div>';
  h += '<div style="flex:1;background:' + (gaps.length > 0 ? '#FFEBEE' : '#E8F5E9') + ';border-radius:8px;padding:8px;text-align:center"><div style="font-size:0.6rem;color:#666">Spacing Gaps</div><div style="font-size:1rem;font-weight:800;color:' + (gaps.length > 0 ? '#D50000' : '#2E7D32') + '">' + gaps.length + '</div></div>';
  h += '<div style="flex:1;background:#E8F5E9;border-radius:8px;padding:8px;text-align:center"><div style="font-size:0.6rem;color:#666">Hazard</div><div style="font-size:0.8rem;font-weight:700;color:#2E7D32">' + hazard.name + '</div></div>';
  h += '</div>';

  // Device summary table
  h += '<div style="padding:10px"><table style="width:100%;border-collapse:collapse;font-size:0.68rem">';
  h += '<thead style="background:#D32F2F;color:#fff"><tr><th style="padding:5px;border:1px solid #eee">Device Type</th><th>Qty</th><th>Max Spacing</th><th>Max Area</th><th>Max Ceil Ht</th><th>Code Ref</th></tr></thead><tbody>';
  Object.keys(byType).forEach(function(k) {
    var b = byType[k]; var sp = b.rule.maxSpacing * hazard.spacingMult;
    h += '<tr><td style="padding:4px;border:1px solid #eee;font-weight:600">' + (b.info ? b.info.name : k) + '</td>';
    h += '<td style="text-align:center;border:1px solid #eee">' + b.count + '</td>';
    h += '<td style="text-align:center;border:1px solid #eee">' + sp.toFixed(1) + 'm</td>';
    h += '<td style="text-align:center;border:1px solid #eee">' + (b.rule.maxArea * hazard.spacingMult * hazard.spacingMult).toFixed(0) + 'm\u00B2</td>';
    h += '<td style="text-align:center;border:1px solid #eee">' + b.rule.maxCeilHt + 'm</td>';
    h += '<td style="border:1px solid #eee;font-size:0.6rem">' + b.rule.code + '</td></tr>';
  });
  h += '</tbody></table></div>';

  // Gaps table
  if (gaps.length > 0) {
    h += '<div style="padding:10px;background:#FFEBEE;margin:0 10px;border-radius:8px"><div style="font-weight:700;color:#D50000;margin-bottom:6px">\u26A0 Spacing Violations (' + gaps.length + ')</div>';
    h += '<table style="width:100%;border-collapse:collapse;font-size:0.65rem"><tr style="background:#FFCDD2"><th style="padding:4px">From</th><th>To</th><th>Distance</th><th>Max Allowed</th><th>Excess</th></tr>';
    gaps.forEach(function(g) {
      h += '<tr><td style="padding:3px;border:1px solid #eee">' + g.d1 + '</td><td style="border:1px solid #eee">' + g.d2 + '</td>';
      h += '<td style="text-align:center;border:1px solid #eee;font-weight:700;color:#D50000">' + g.dist + 'm</td>';
      h += '<td style="text-align:center;border:1px solid #eee">' + g.max + 'm</td>';
      h += '<td style="text-align:center;border:1px solid #eee;font-weight:700;color:#D50000">+' + (parseFloat(g.dist) - parseFloat(g.max)).toFixed(1) + 'm</td></tr>';
    });
    h += '</table></div>';
  }

  // Overlaps
  if (overlaps.length > 0) {
    h += '<div style="padding:10px;background:#FFF8E1;margin:6px 10px;border-radius:8px"><div style="font-weight:600;color:#F57F17;margin-bottom:4px">\u2139 Heavy Overlaps (' + overlaps.length + ') — consider relocating</div>';
    overlaps.slice(0, 10).forEach(function(o) { h += '<span style="display:inline-block;background:#FFF9C4;padding:2px 6px;border-radius:3px;margin:2px;font-size:0.6rem">' + o.d1 + '\u2194' + o.d2 + ': ' + o.dist + 'm</span>'; });
    h += '</div>';
  }

  // NBC reference
  h += '<div style="padding:10px;margin:6px 10px;background:#F3E5F5;border-radius:8px;font-size:0.62rem;color:#4A148C">';
  h += '<strong>References:</strong> NBC 2016 Part 4 Fire & Life Safety Table 21 | NFPA 72-2019 §17.6-17.7 | IS 2189:2008 Fire Alarm Systems | BS 5839-1:2017 | EN 54<br>';
  h += '<strong>Notes:</strong> Smoke detectors max 9.1m spacing (30ft) for Light hazard at \u22643m ceiling height. Heat detectors max 6.1m (20ft). Reduce spacing by 50% in corridors (<4.6m wide). Beam detectors for ceilings >6m. VESDA for sensitive areas.';
  h += '</div>';

  // Footer - MAARS TECH ENGINEERS
  h += '<div style="text-align:center;padding:8px;font-size:0.5rem;color:#999;border-top:1px solid #eee">';
  h += 'Developed by MAARS TECH ENGINEERS, 116, Damji Shamji Udhyog Bhavan, Veera Desai Road, Andheri (W), Mumbai 400053 | M: +91-9820414503, +91-7977849838 | Email: virajbes@gmail.com | Sandeep Purohit</div>';

  pop.innerHTML = h;
  var old = document.getElementById('fasCovReport'); if (old) old.remove();
  document.body.appendChild(pop);
}

// ══════════════════════════════════════════════════════════════
// AUTO-LOOP LV DEVICES — CCTV, SCS/WiFi, PA, FAS, ACS, BMS
// ══════════════════════════════════════════════════════════════

function autoLoopLVDevices(cat) {
  if (!LV_DEVICES || !LV_DEVICES.length) { alert('No LV devices placed.'); return; }
  var devices = LV_DEVICES.filter(function(d) {
    var info = LV_DEVICE_DB[d.devType];
    return info && info.cat === cat;
  });
  if (!devices.length) { alert('No ' + cat + ' devices found on canvas.'); return; }
  if (typeof svU === 'function') svU();

  // Find panel/controller for this category
  var panel = null;
  if (cat === 'FAS') { panel = LV_DEVICES.find(function(d) { return d.devType.indexOf('FACP') >= 0; }); }
  else if (cat === 'PA') { panel = LV_DEVICES.find(function(d) { return d.devType.indexOf('PA_AMP') >= 0 || d.devType.indexOf('PA_CONTROLLER') >= 0; }); }
  else if (cat === 'CCTV') { panel = LV_DEVICES.find(function(d) { return d.devType.indexOf('CCTV_NVR') >= 0 || d.devType.indexOf('CCTV_POE') >= 0; }); }
  else if (cat === 'SCS') { panel = LV_DEVICES.find(function(d) { return d.devType.indexOf('SCS_SW') >= 0 || d.devType.indexOf('SCS_PATCH') >= 0; }); }
  else if (cat === 'ACS') { panel = LV_DEVICES.find(function(d) { return d.devType.indexOf('ACS_CTRL') >= 0; }); }
  else if (cat === 'BMS') { panel = LV_DEVICES.find(function(d) { return d.devType.indexOf('BMS_CTRL') >= 0 || d.devType.indexOf('BMS_DDC') >= 0; }); }

  // Sort devices by proximity (nearest neighbor chain)
  var sorted = []; var remaining = devices.filter(function(d) { return !panel || d.id !== panel.id; });
  var start = panel || remaining[0];
  var curX = start.x, curY = start.y;
  while (remaining.length > 0) {
    var nearest = null, nearD = Infinity, nearI = -1;
    for (var i = 0; i < remaining.length; i++) {
      var d = Math.sqrt((remaining[i].x - curX) ** 2 + (remaining[i].y - curY) ** 2);
      if (d < nearD) { nearD = d; nearest = remaining[i]; nearI = i; }
    }
    sorted.push(nearest); remaining.splice(nearI, 1);
    curX = nearest.x; curY = nearest.y;
  }

  // Create loop
  var loopColors = { FAS: '#D50000', PA: '#283593', CCTV: '#37474F', SCS: '#0D47A1', ACS: '#6A1B9A', BMS: '#00695C', WIFI: '#0D47A1' };
  var loop = {
    id: Date.now(), cat: cat, tag: cat + '-L' + (_lvLoopCounter++),
    devices: sorted.map(function(d) { return d.id; }),
    panelId: panel ? panel.id : null,
    color: loopColors[cat] || '#455A64'
  };
  LV_LOOPS.push(loop);

  // Mark devices with loop tag
  sorted.forEach(function(d, idx) { d._lvLoop = loop.tag; d._lvAddr = 'A' + (idx + 1); });
  draw();
  document.getElementById('cMode').textContent = '\uD83D\uDD17 ' + cat + ' Loop created: ' + loop.tag + ' (' + sorted.length + ' devices)' + (panel ? ' \u2192 ' + panel.tag : '');
}

// ══════════════════════════════════════════════════════════════
// DRAW LV LOOP WIRES — Visual loop wiring on canvas
// ══════════════════════════════════════════════════════════════

function _drawLVLoopWires() {
  if (!_showLVLoops || !LV_LOOPS || !LV_LOOPS.length) return;
  LV_LOOPS.forEach(function(loop) {
    var pts = [];
    var panel = loop.panelId ? LV_DEVICES.find(function(d) { return d.id === loop.panelId; }) : null;
    if (panel) pts.push({ x: panel.x, y: panel.y });
    loop.devices.forEach(function(did) {
      var dev = LV_DEVICES.find(function(d) { return d.id === did; });
      if (dev) pts.push({ x: dev.x, y: dev.y });
    });
    if (pts.length < 2) return;

    // Draw dashed loop wire
    cx.strokeStyle = loop.color || '#D50000'; cx.lineWidth = 1.2 / zm; cx.setLineDash([3 / zm, 2 / zm]); cx.globalAlpha = 0.6;
    cx.beginPath(); cx.moveTo(pts[0].x, pts[0].y);
    for (var i = 1; i < pts.length; i++) { cx.lineTo(pts[i].x, pts[i].y); }
    cx.stroke(); cx.setLineDash([]); cx.globalAlpha = 1;

    // Loop tag at midpoint
    var mi = Math.floor(pts.length / 2);
    var fs = Math.max(3, 4 / zm);
    cx.font = 'bold ' + fs + 'px "JetBrains Mono"'; cx.textAlign = 'center'; cx.textBaseline = 'bottom';
    var tw = cx.measureText(loop.tag).width;
    cx.fillStyle = 'rgba(255,255,255,0.9)'; cx.fillRect(pts[mi].x - tw / 2 - 2 / zm, pts[mi].y - fs - 3 / zm, tw + 4 / zm, fs + 4 / zm);
    cx.strokeStyle = loop.color; cx.lineWidth = 0.6 / zm; cx.strokeRect(pts[mi].x - tw / 2 - 2 / zm, pts[mi].y - fs - 3 / zm, tw + 4 / zm, fs + 4 / zm);
    cx.fillStyle = loop.color; cx.fillText(loop.tag, pts[mi].x, pts[mi].y - 1 / zm);

    // Device address markers
    loop.devices.forEach(function(did, idx) {
      var dev = LV_DEVICES.find(function(d) { return d.id === did; });
      if (!dev) return;
      var afs = Math.max(2.5, 3 / zm);
      cx.font = afs + 'px "JetBrains Mono"'; cx.textAlign = 'left'; cx.textBaseline = 'middle';
      cx.fillStyle = loop.color; cx.globalAlpha = 0.7;
      cx.fillText('A' + (idx + 1), dev.x + 8 / zm, dev.y - 6 / zm); cx.globalAlpha = 1;
    });
  });
}

// ══════════════════════════════════════════════════════════════
// EDIT LOOP — Add/Remove devices, re-route, delete loop
// ══════════════════════════════════════════════════════════════

function showLoopManager() {
  if (!LV_LOOPS || !LV_LOOPS.length) { alert('No LV loops created yet. Use Auto-Loop buttons first.'); return; }
  var pop = document.createElement('div'); pop.id = 'loopMgrPop';
  pop.style.cssText = 'position:fixed;top:5%;left:10%;right:10%;bottom:5%;z-index:999999;background:#fff;border:2px solid #1565C0;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;overflow-y:auto;';

  var h = '<div style="background:linear-gradient(135deg,#0D47A1,#1565C0);color:#fff;padding:12px 16px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
  h += '<span style="font-weight:700;font-size:0.9rem">\uD83D\uDD17 LV Loop Manager</span>';
  h += '<span onclick="document.getElementById(\'loopMgrPop\').remove()" style="cursor:pointer;font-size:1.2rem">\u2715</span></div>';
  h += '<div style="padding:12px">';

  LV_LOOPS.forEach(function(loop, idx) {
    var devCount = loop.devices.length;
    var panel = loop.panelId ? LV_DEVICES.find(function(d) { return d.id === loop.panelId; }) : null;
    h += '<div style="background:#F5F5F5;border-radius:8px;padding:10px;margin-bottom:8px;border-left:4px solid ' + (loop.color || '#455A64') + '">';
    h += '<div style="display:flex;justify-content:space-between;align-items:center">';
    h += '<div><span style="font-weight:700;font-size:0.8rem;color:' + (loop.color || '#333') + '">' + loop.tag + '</span>';
    h += ' <span style="font-size:0.65rem;color:#666">(' + loop.cat + ' | ' + devCount + ' devices)</span>';
    if (panel) h += ' <span style="font-size:0.6rem;color:#2E7D32">\u2192 ' + (panel.tag || panel.devType) + '</span>';
    h += '</div>';
    h += '<div>';
    h += '<button onclick="reLoopDevices(' + idx + ')" style="background:#FF6F00;color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-size:0.6rem;margin-right:4px">\uD83D\uDD04 Re-Route</button>';
    h += '<button onclick="deleteLoop(' + idx + ')" style="background:#D50000;color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-size:0.6rem">\uD83D\uDDD1 Delete</button>';
    h += '</div></div></div>';
  });

  h += '</div>';
  h += '<div style="text-align:center;padding:8px;font-size:0.5rem;color:#999;border-top:1px solid #eee">';
  h += 'Developed by MAARS TECH ENGINEERS, 116, Damji Shamji Udhyog Bhavan, Veera Desai Road, Andheri (W), Mumbai 400053</div>';

  pop.innerHTML = h;
  var old = document.getElementById('loopMgrPop'); if (old) old.remove();
  document.body.appendChild(pop);
}

function deleteLoop(idx) {
  if (!confirm('Delete loop ' + LV_LOOPS[idx].tag + '?')) return;
  if (typeof svU === 'function') svU();
  // Clear loop markers from devices
  LV_LOOPS[idx].devices.forEach(function(did) {
    var dev = LV_DEVICES.find(function(d) { return d.id === did; });
    if (dev) { delete dev._lvLoop; delete dev._lvAddr; }
  });
  LV_LOOPS.splice(idx, 1);
  draw();
  showLoopManager();
}

function reLoopDevices(idx) {
  var loop = LV_LOOPS[idx];
  if (typeof svU === 'function') svU();
  // Clear old loop markers
  loop.devices.forEach(function(did) {
    var dev = LV_DEVICES.find(function(d) { return d.id === did; });
    if (dev) { delete dev._lvLoop; delete dev._lvAddr; }
  });
  // Remove old loop and re-create
  var cat = loop.cat;
  LV_LOOPS.splice(idx, 1);
  autoLoopLVDevices(cat);
  showLoopManager();
}

// ══════════════════════════════════════════════════════════════
// TOGGLE LV LOOP VISIBILITY
// ══════════════════════════════════════════════════════════════
function toggleLVLoops() {
  _showLVLoops = !_showLVLoops;
  draw();
  document.getElementById('cMode').textContent = _showLVLoops ? '\uD83D\uDD17 LV Loops visible' : '\uD83D\uDD17 LV Loops hidden';
}

// ══════════════════════════════════════════════════════════════
// SAVE/LOAD HELPERS — Serialize LV loops for project save
// ══════════════════════════════════════════════════════════════
function getLVLoopsForSave() { return LV_LOOPS || []; }
function restoreLVLoops(data) { if (data && Array.isArray(data)) LV_LOOPS = data; }
function getLVCounterForSave() { return _lvLoopCounter; }
function restoreLVCounter(val) { if (val) _lvLoopCounter = val; }

console.log('\u2705 lv-fas.js loaded — FAS Coverage (NBC 2016/NFPA 72/IS 2189) + LV Auto-Loop + Smoke Overlay');
