// ══════════════════════════════════════════════════════════════════════════
// LV-FAS.TS — FAS Coverage Analysis, Smoke Coverage Overlay, LV Auto-Loop
// MAARS TECH ENGINEERS — MEP Design Suite V9.26
// NBC 2016 / NFPA 72 / IS 2189 / EN 54 / BS 5839
// ══════════════════════════════════════════════════════════════════════════
// ═══ STATE VARIABLES ═══
var _showFASCoverage = false;
var _fasSelectedDevices = [];
var _fasSelectionMode = false;
var _smokeAreaVisible = false;
var _showLVLoops = true;
var _lvLoopWireStyle = 'arc'; // 'arc' | 'straight' | 'chamfer'
var _lvLoopCounter = typeof _lvLoopCounter !== 'undefined' ? _lvLoopCounter : 1;
var _showLoopCableSpec = true; // Show cable spec labels on loop wires
// ═══ CABLE SPEC DATABASE — Per-system default wiring ═══
var LV_CABLE_DB = {
    // FAS
    'FAS_DET_FLEX': { name: '2C×1.0mm² Flexible Cu FR PVC', short: '2C×1.0 Flex FR', std: 'IS 2189 / EN 54-14' },
    'FAS_DET_SWA': { name: '2C×1.0mm² Armoured Cu FRLS SWA', short: '2C×1.0 Arm FRLS', std: 'IS 2189 / EN 54-14' },
    'FAS_SNDR_FLEX': { name: '2C×1.5mm² Flexible Cu FR PVC', short: '2C×1.5 Flex FR', std: 'IS 2189 / EN 54-3' },
    'FAS_SNDR_SWA': { name: '2C×1.5mm² Armoured Cu FRLS SWA', short: '2C×1.5 Arm FRLS', std: 'IS 2189 / EN 54-3' },
    // PA
    'PA_100V_FLEX': { name: '2C×1.0mm² Twisted Pair Flex Shielded', short: '2C×1.0 TP Shld', std: 'IS 4082 / EN 54-16' },
    'PA_100V_SWA': { name: '2C×1.0mm² Twisted Pair Armoured Shielded', short: '2C×1.0 Arm Shld', std: 'IS 4082 / EN 54-16' },
    'PA_HP_FLEX': { name: '2C×1.5mm² Flexible Cu FR', short: '2C×1.5 Flex FR', std: 'IS 4082' },
    'PA_HP_SWA': { name: '2C×1.5mm² Armoured Cu FRLS SWA', short: '2C×1.5 Arm FRLS', std: 'IS 4082' },
    // CCTV
    'CCTV_CAT6A': { name: 'Cat6A U/FTP 4-Pair 23AWG LSZH', short: 'Cat6A U/FTP', std: 'TIA-568.2-D' },
    'CCTV_CAT6A_SWA': { name: 'Cat6A S/FTP Armoured LSZH', short: 'Cat6A Arm', std: 'TIA-568.2-D' },
    // SCS/WiFi
    'SCS_CAT6A': { name: 'Cat6A U/FTP 4-Pair LSZH', short: 'Cat6A U/FTP', std: 'TIA-568.2-D' },
    'SCS_CAT6': { name: 'Cat6 U/UTP 4-Pair LSZH', short: 'Cat6 U/UTP', std: 'TIA-568.2-D' },
    // ACS
    'ACS_FLEX': { name: '4C×0.75mm² Flex Cu Screened', short: '4C×0.75 Scr', std: 'EN 50133' },
    'ACS_SWA': { name: '4C×0.75mm² Armoured Screened', short: '4C×0.75 Arm', std: 'EN 50133' },
    // BMS
    'BMS_FLEX': { name: '2C×0.75mm² Screened TP RS-485', short: '2C×0.75 STP', std: 'BACnet/MSTP' },
    'BMS_SWA': { name: '2C×0.75mm² Armoured STP FRLS', short: '2C×0.75 Arm STP', std: 'BACnet' }
};
// Default cable + class per system category
var LV_CABLE_DEFAULTS = {
    FAS: { wiringClass: 'A', cableSpec: 'FAS_DET_FLEX' },
    PA: { wiringClass: 'A', cableSpec: 'PA_100V_FLEX' },
    CCTV: { wiringClass: 'B', cableSpec: 'CCTV_CAT6A' },
    SCS: { wiringClass: 'B', cableSpec: 'SCS_CAT6A' },
    ACS: { wiringClass: 'B', cableSpec: 'ACS_FLEX' },
    BMS: { wiringClass: 'B', cableSpec: 'BMS_FLEX' },
    WIFI: { wiringClass: 'B', cableSpec: 'SCS_CAT6A' }
};
if (typeof LV_LOOPS === 'undefined')
    var LV_LOOPS = [];
// ══════════════════════════════════════════════════════════════
// NBC 2016 Part 4 / NFPA 72 / IS 2189 — Detector Spacing Rules
// ══════════════════════════════════════════════════════════════
var FAS_COVERAGE_RULES = {
    // Smoke detectors — max spacing per NBC 2016 Table 21, IS 2189
    'FAS_SD_PHOTO': { maxSpacing: 9.1, maxArea: 83, maxCeilHt: 10.7, type: 'Smoke', code: 'NBC 2016 T21 / NFPA 72 §17.7.3.2.3', note: 'Photoelectric — better for smoldering fires', halfSpace: 4.55, wallOffset: 4.55 },
    'FAS_SD_ION': { maxSpacing: 9.1, maxArea: 83, maxCeilHt: 10.7, type: 'Smoke', code: 'NBC 2016 T21 / NFPA 72 §17.7.3.2.3', note: 'Ionization — better for flaming fires', halfSpace: 4.55, wallOffset: 4.55 },
    'FAS_SD_MULTI': { maxSpacing: 9.1, maxArea: 83, maxCeilHt: 10.7, type: 'Smoke', code: 'NBC 2016 T21 / NFPA 72 §17.7.3.2.3', note: 'Multi-sensor — best overall detection', halfSpace: 4.55, wallOffset: 4.55 },
    // Heat detectors — smaller spacing per NBC 2016, NFPA 72 §17.6
    'FAS_HD_FT57': { maxSpacing: 6.1, maxArea: 37, maxCeilHt: 6.1, type: 'Heat', code: 'NFPA 72 §17.6.3.1.1 / IS 2189', note: 'Fixed temp 57°C — ordinary hazard', halfSpace: 3.05, wallOffset: 3.05 },
    'FAS_HD_FT70': { maxSpacing: 6.1, maxArea: 37, maxCeilHt: 6.1, type: 'Heat', code: 'NFPA 72 §17.6.3.1.1', note: 'Fixed temp 70°C — high temp areas', halfSpace: 3.05, wallOffset: 3.05 },
    'FAS_HD_ROR': { maxSpacing: 6.1, maxArea: 37, maxCeilHt: 6.1, type: 'Heat', code: 'NFPA 72 §17.6.3.1.1', note: 'Rate-of-Rise — fast-developing fires', halfSpace: 3.05, wallOffset: 3.05 },
    // Beam detectors
    'FAS_BD': { maxSpacing: 18, maxArea: 1600, maxCeilHt: 30, type: 'Beam', code: 'NFPA 72 §17.7.5.2', note: 'Linear beam — large open areas, atriums', halfSpace: 9, wallOffset: 9 },
    // VESDA / HSSD
    'FAS_VESDA': { maxSpacing: 6, maxArea: 200, maxCeilHt: 20, type: 'Aspirating', code: 'NFPA 72 §17.7.5.6 / AS 1670.4', note: 'Very early smoke detection — server rooms, clean rooms', halfSpace: 3, wallOffset: 3 },
    'HSSD_VESDA': { maxSpacing: 6, maxArea: 200, maxCeilHt: 20, type: 'Aspirating', code: 'NFPA 72 §17.7.5.6', note: 'VESDA aspirating detector', halfSpace: 3, wallOffset: 3 },
    'HSSD_UNIT': { maxSpacing: 6, maxArea: 200, maxCeilHt: 20, type: 'Aspirating', code: 'NFPA 72 §17.7.5.6', note: 'HSSD aspirating unit', halfSpace: 3, wallOffset: 3 },
    // Linear heat
    'FAS_FD_LINEAR': { maxSpacing: 6, maxArea: 36, maxCeilHt: 10, type: 'Linear Heat', code: 'NFPA 72 §17.6.3.3', note: 'Linear heat cable — cable trays, parking', halfSpace: 3, wallOffset: 3 },
    'FAS_LHD': { maxSpacing: 6, maxArea: 36, maxCeilHt: 10, type: 'Linear Heat', code: 'NFPA 72 §17.6.3.3', note: 'Linear heat cable', halfSpace: 3, wallOffset: 3 },
    // Duct smoke
    'FAS_DUCT_SD': { maxSpacing: 0, maxArea: 0, maxCeilHt: 0, type: 'Duct', code: 'NFPA 72 §17.7.5.5', note: 'Duct-mounted — AHU supply/return', halfSpace: 0, wallOffset: 0 },
    // Plenum / above ceiling smoke
    'FAS_SD_PLENUM': { maxSpacing: 9.1, maxArea: 83, maxCeilHt: 10.7, type: 'Smoke', code: 'NFPA 72 §17.7.3.6 / IS 2189', note: 'Plenum/above ceiling smoke detector', halfSpace: 4.55, wallOffset: 4.55 }
};
// Hazard classification affects spacing — NBC 2016 / NFPA 72
var FAS_HAZARD_CLASSES = {
    'Light': { name: 'Light Hazard', spacingMult: 1.0, desc: 'Office, hotel, hospital, school — low fuel load', examples: 'Office, classroom, hospital ward, hotel room' },
    'Ordinary_I': { name: 'Ordinary Hazard Gr.I', spacingMult: 0.85, desc: 'Restaurant, library, laundry — moderate fuel', examples: 'Restaurant, library, parking, laundry' },
    'Ordinary_II': { name: 'Ordinary Hazard Gr.II', spacingMult: 0.75, desc: 'Manufacturing, warehouse (low) — higher fuel', examples: 'Workshop, warehouse (<3.6m storage), machine shop' },
    'Extra_I': { name: 'Extra Hazard Gr.I', spacingMult: 0.65, desc: 'Printing, woodworking — significant fuel', examples: 'Woodworking, printing, textile factory' },
    'Extra_II': { name: 'Extra Hazard Gr.II', spacingMult: 0.55, desc: 'Flammable liquid handling — highest risk', examples: 'Paint shop, chemical storage, flammable liquid' }
};
// ══════════════════════════════════════════════════════════════
// FAS COVERAGE TOGGLE / SELECT / CLICK
// ══════════════════════════════════════════════════════════════
function toggleFASCoverage() {
    _showFASCoverage = !_showFASCoverage;
    if (!_showFASCoverage) {
        _fasSelectionMode = false;
        _fasSelectedDevices = [];
    }
    var btn = document.getElementById('btnFASCovToggle');
    if (btn) {
        btn.style.background = _showFASCoverage ? 'linear-gradient(135deg,#2E7D32,#1B5E20)' : 'linear-gradient(135deg,#E65100,#BF360C)';
        btn.textContent = _showFASCoverage ? '🔔 FAS ON' : '🔔 FAS Cover';
        btn.title = _showFASCoverage ? 'FAS Coverage ON — Click to turn OFF' : 'Show/hide FAS coverage circles';
    }
    draw();
    document.getElementById('cMode').textContent = _showFASCoverage
        ? '🔔 FAS Coverage ON — showing detector spacing per NBC 2016/NFPA 72'
        : '🔔 FAS Coverage OFF';
}
function startFASCoverageSelect() {
    if (typeof cancelAllModes === 'function')
        cancelAllModes();
    _fasSelectionMode = true;
    _fasSelectedDevices = [];
    document.getElementById('cMode').textContent = '🔔 FAS SELECT: Click smoke/heat detectors to analyze. Enter=Report, ESC=Cancel';
    draw();
}
function handleFASCoverageClick(wx, wy) {
    if (!_fasSelectionMode)
        return false;
    var hitR = 18 / zm;
    for (var i = 0; i < (LV_DEVICES || []).length; i++) {
        var dev = LV_DEVICES[i];
        var info = LV_DEVICE_DB[dev.devType];
        if (!info || info.cat !== 'FAS')
            continue;
        if (!FAS_COVERAGE_RULES[dev.devType])
            continue;
        if (Math.sqrt((wx - dev.x) ** 2 + (wy - dev.y) ** 2) < hitR) {
            var exists = _fasSelectedDevices.find(function (d) { return d.id === dev.id; });
            if (exists) {
                _fasSelectedDevices = _fasSelectedDevices.filter(function (d) { return d.id !== dev.id; });
            }
            else {
                _fasSelectedDevices.push(dev);
            }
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
    if (!_showFASCoverage && !_fasSelectionMode)
        return;
    var hazardClass = window._fasHazardClass || 'Light';
    var hazard = FAS_HAZARD_CLASSES[hazardClass] || FAS_HAZARD_CLASSES.Light;
    var devsToDraw = _fasSelectionMode && _fasSelectedDevices.length > 0
        ? _fasSelectedDevices
        : (LV_DEVICES || []).filter(function (d) { return FAS_COVERAGE_RULES[d.devType]; });
    if (!devsToDraw.length)
        return;
    // Draw coverage circles
    devsToDraw.forEach(function (dev) {
        var rule = FAS_COVERAGE_RULES[dev.devType];
        if (!rule || rule.maxSpacing <= 0)
            return;
        var radiusM = rule.halfSpace * hazard.spacingMult;
        var radiusPx = radiusM * ppm;
        if (radiusPx < 3 / zm)
            return;
        // Coverage fill — green=OK, red=overlap concern
        cx.fillStyle = rule.type === 'Smoke' ? 'rgba(213,0,0,0.06)'
            : rule.type === 'Heat' ? 'rgba(255,111,0,0.06)'
                : rule.type === 'Aspirating' ? 'rgba(156,39,176,0.06)' : 'rgba(69,90,100,0.06)';
        cx.beginPath();
        cx.arc(dev.x, dev.y, radiusPx, 0, Math.PI * 2);
        cx.fill();
        // Dashed border with code-colored stroke
        var col = rule.type === 'Smoke' ? '#D50000'
            : rule.type === 'Heat' ? '#FF6F00'
                : rule.type === 'Aspirating' ? '#9C27B0' : '#455A64';
        cx.strokeStyle = col;
        cx.lineWidth = 0.8 / zm;
        cx.setLineDash([4 / zm, 3 / zm]);
        cx.beginPath();
        cx.arc(dev.x, dev.y, radiusPx, 0, Math.PI * 2);
        cx.stroke();
        cx.setLineDash([]);
        // Radius label
        var fs = 8 / zm;
        cx.font = fs + 'px "JetBrains Mono"';
        cx.textAlign = 'center';
        cx.textBaseline = 'top';
        cx.fillStyle = col;
        cx.globalAlpha = 0.7;
        cx.fillText(radiusM.toFixed(1) + 'm (' + hazardClass + ')', dev.x, dev.y + radiusPx + 2 / zm);
        cx.globalAlpha = 1;
        // Selection highlight
        if (_fasSelectionMode && _fasSelectedDevices.find(function (s) { return s.id === dev.id; })) {
            cx.strokeStyle = '#E91E63';
            cx.lineWidth = 2 / zm;
            cx.setLineDash([2 / zm, 2 / zm]);
            cx.beginPath();
            cx.arc(dev.x, dev.y, 12 / zm, 0, Math.PI * 2);
            cx.stroke();
            cx.setLineDash([]);
        }
    });
    // Gap analysis — check for uncovered gaps between detectors
    for (var i = 0; i < devsToDraw.length; i++) {
        for (var j = i + 1; j < devsToDraw.length; j++) {
            var d1 = devsToDraw[i], d2 = devsToDraw[j];
            var r1 = FAS_COVERAGE_RULES[d1.devType], r2 = FAS_COVERAGE_RULES[d2.devType];
            if (!r1 || !r2 || r1.maxSpacing <= 0 || r2.maxSpacing <= 0)
                continue;
            var dist = Math.sqrt((d1.x - d2.x) ** 2 + (d1.y - d2.y) ** 2);
            var distM = dist / ppm;
            var maxAllowed = Math.min(r1.maxSpacing, r2.maxSpacing) * hazard.spacingMult;
            if (distM > maxAllowed) {
                // Gap warning — red dashed line
                cx.strokeStyle = '#FF1744';
                cx.lineWidth = 1.2 / zm;
                cx.setLineDash([5 / zm, 3 / zm]);
                cx.beginPath();
                cx.moveTo(d1.x, d1.y);
                cx.lineTo(d2.x, d2.y);
                cx.stroke();
                cx.setLineDash([]);
                // Gap label
                var mx = (d1.x + d2.x) / 2, my = (d1.y + d2.y) / 2;
                var gfs = Math.max(2.5, 3 / zm);
                cx.font = 'bold ' + gfs + 'px "JetBrains Mono"';
                cx.textAlign = 'center';
                cx.textBaseline = 'bottom';
                cx.fillStyle = '#FF1744';
                cx.fillText('\u26A0 ' + distM.toFixed(1) + 'm > ' + maxAllowed.toFixed(1) + 'm MAX', mx, my - 2 / zm);
            }
            else if (distM < maxAllowed * 0.4) {
                // Heavy overlap — orange line
                cx.strokeStyle = 'rgba(255,111,0,0.3)';
                cx.lineWidth = 0.6 / zm;
                cx.setLineDash([3 / zm, 2 / zm]);
                cx.beginPath();
                cx.moveTo(d1.x, d1.y);
                cx.lineTo(d2.x, d2.y);
                cx.stroke();
                cx.setLineDash([]);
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
    if (!LV_DEVICES || !LV_DEVICES.length)
        return;
    var hazardClass = window._fasHazardClass || 'Light';
    var hazard = FAS_HAZARD_CLASSES[hazardClass] || FAS_HAZARD_CLASSES.Light;
    // Filter smoke detectors & VESDA
    var smokeDevs = LV_DEVICES.filter(function (d) {
        return d.devType && (d.devType.indexOf('FAS_SD') === 0 || d.devType === 'FAS_VESDA' || d.devType === 'HSSD_VESDA' || d.devType === 'HSSD_UNIT');
    });
    if (!smokeDevs.length)
        return;
    smokeDevs.forEach(function (dev) {
        var rule = FAS_COVERAGE_RULES[dev.devType];
        if (!rule || rule.maxSpacing <= 0)
            return;
        var radiusM = rule.halfSpace * hazard.spacingMult;
        var radiusPx = radiusM * ppm;
        if (radiusPx < 3 / zm)
            return;
        var areaM2 = Math.PI * radiusM * radiusM;
        cx.save();
        // Smoky translucent fill
        cx.fillStyle = 'rgba(120,120,120,0.06)';
        cx.beginPath();
        cx.arc(dev.x, dev.y, radiusPx, 0, Math.PI * 2);
        cx.fill();
        // Dashed border — smoke gray
        cx.strokeStyle = 'rgba(80,80,80,0.35)';
        cx.lineWidth = 1.2 / zm;
        cx.setLineDash([5 / zm, 3 / zm]);
        cx.beginPath();
        cx.arc(dev.x, dev.y, radiusPx, 0, Math.PI * 2);
        cx.stroke();
        cx.setLineDash([]);
        // Area label
        var fs = Math.max(2.5, 3.5 / zm);
        cx.font = 'bold ' + fs + 'px "JetBrains Mono"';
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillStyle = 'rgba(60,60,60,0.5)';
        cx.fillText(areaM2.toFixed(0) + 'm\u00B2', dev.x, dev.y + radiusPx * 0.6);
        // Radius label
        cx.font = fs * 0.8 + 'px "JetBrains Mono"';
        cx.fillStyle = 'rgba(100,100,100,0.4)';
        cx.fillText(radiusM.toFixed(1) + 'm', dev.x, dev.y - radiusPx * 0.7);
        // Above ceiling indicator
        if (dev._aboveCeiling || dev._location === 'above_fc') {
            cx.strokeStyle = '#E65100';
            cx.lineWidth = 1.5 / zm;
            cx.setLineDash([2 / zm, 2 / zm]);
            cx.beginPath();
            cx.arc(dev.x, dev.y, 10 / zm, 0, Math.PI * 2);
            cx.stroke();
            cx.setLineDash([]);
            cx.font = 'bold ' + Math.max(2, 2.5 / zm) + 'px "JetBrains Mono"';
            cx.fillStyle = '#E65100';
            cx.textAlign = 'center';
            cx.textBaseline = 'top';
            cx.fillText('AFC', dev.x, dev.y + 11 / zm);
        }
        cx.restore();
    });
    // Summary count at top of canvas
    cx.save();
    var fs2 = Math.max(3, 4 / zm);
    cx.font = 'bold ' + fs2 + 'px Outfit';
    cx.textAlign = 'left';
    cx.textBaseline = 'top';
    cx.fillStyle = 'rgba(0,0,0,0.5)';
    cx.fillText('\uD83D\uDCA8 Smoke Coverage: ' + smokeDevs.length + ' detectors (' + hazardClass + ')', 10 / zm, 10 / zm);
    cx.restore();
}
// ══════════════════════════════════════════════════════════════
// FAS COVERAGE REPORT — Full compliance analysis
// ══════════════════════════════════════════════════════════════
function showFASCoverageReport() {
    if (!_fasSelectedDevices.length) {
        var allFAS = (LV_DEVICES || []).filter(function (d) { return FAS_COVERAGE_RULES[d.devType]; });
        if (!allFAS.length) {
            alert('No FAS detectors found on canvas.');
            return;
        }
        _fasSelectedDevices = allFAS;
    }
    var hazardClass = window._fasHazardClass || 'Light';
    var hazard = FAS_HAZARD_CLASSES[hazardClass];
    var devs = _fasSelectedDevices;
    // Analysis
    var gaps = [];
    var overlaps = [];
    var byType = {};
    devs.forEach(function (d) {
        var rule = FAS_COVERAGE_RULES[d.devType];
        if (!rule)
            return;
        if (!byType[d.devType])
            byType[d.devType] = { count: 0, rule: rule, info: LV_DEVICE_DB[d.devType] };
        byType[d.devType].count++;
    });
    for (var i = 0; i < devs.length; i++) {
        for (var j = i + 1; j < devs.length; j++) {
            var d1 = devs[i], d2 = devs[j];
            var r1 = FAS_COVERAGE_RULES[d1.devType], r2 = FAS_COVERAGE_RULES[d2.devType];
            if (!r1 || !r2 || r1.maxSpacing <= 0 || r2.maxSpacing <= 0)
                continue;
            var dist = Math.sqrt((d1.x - d2.x) ** 2 + (d1.y - d2.y) ** 2) / ppm;
            var maxOK = Math.min(r1.maxSpacing, r2.maxSpacing) * hazard.spacingMult;
            if (dist > maxOK) {
                gaps.push({ d1: d1.tag || 'D' + (i + 1), d2: d2.tag || 'D' + (j + 1), dist: dist.toFixed(1), max: maxOK.toFixed(1) });
            }
            else if (dist < maxOK * 0.4) {
                overlaps.push({ d1: d1.tag, d2: d2.tag, dist: dist.toFixed(1) });
            }
        }
    }
    var pop = document.createElement('div');
    pop.id = 'fasCovReport';
    pop.style.cssText = 'position:fixed;top:3%;left:5%;right:5%;bottom:3%;z-index:999999;background:#fff;border:2px solid #D50000;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,0.4);font-family:Outfit;overflow-y:auto;';
    var h = '<div style="background:linear-gradient(135deg,#B71C1C,#D32F2F);color:#fff;padding:12px 16px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
    h += '<span style="font-weight:700;font-size:0.9rem">\uD83D\uDD14 FAS Coverage Analysis — NBC 2016 / NFPA 72 / IS 2189</span>';
    h += '<div><select id="_fasHazSel" onchange="window._fasHazardClass=this.value;draw()" style="background:rgba(255,255,255,0.2);color:#fff;border:1px solid rgba(255,255,255,0.4);border-radius:4px;padding:3px 6px;font-size:0.7rem">';
    Object.keys(FAS_HAZARD_CLASSES).forEach(function (k) {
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
    Object.keys(byType).forEach(function (k) {
        var b = byType[k];
        var sp = b.rule.maxSpacing * hazard.spacingMult;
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
        gaps.forEach(function (g) {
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
        overlaps.slice(0, 10).forEach(function (o) { h += '<span style="display:inline-block;background:#FFF9C4;padding:2px 6px;border-radius:3px;margin:2px;font-size:0.6rem">' + o.d1 + '\u2194' + o.d2 + ': ' + o.dist + 'm</span>'; });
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
    var old = document.getElementById('fasCovReport');
    if (old)
        old.remove();
    document.body.appendChild(pop);
}
// ══════════════════════════════════════════════════════════════
// AUTO-LOOP LV DEVICES — CCTV, SCS/WiFi, PA, FAS, ACS, BMS
// ══════════════════════════════════════════════════════════════
function autoLoopLVDevices(cat) {
    if (!LV_DEVICES || !LV_DEVICES.length) {
        alert('No LV devices placed.');
        return;
    }
    var devices = LV_DEVICES.filter(function (d) {
        var info = LV_DEVICE_DB[d.devType];
        return info && info.cat === cat;
    });
    if (!devices.length) {
        alert('No ' + cat + ' devices found on canvas.');
        return;
    }
    if (typeof svU === 'function')
        svU();
    // Find panel/controller for this category
    var panel = null;
    if (cat === 'FAS') {
        panel = LV_DEVICES.find(function (d) { return d.devType.indexOf('FACP') >= 0; });
    }
    else if (cat === 'PA') {
        panel = LV_DEVICES.find(function (d) { return d.devType.indexOf('PA_AMP') >= 0 || d.devType.indexOf('PA_CONTROLLER') >= 0; });
    }
    else if (cat === 'CCTV') {
        panel = LV_DEVICES.find(function (d) { return d.devType.indexOf('CCTV_NVR') >= 0 || d.devType.indexOf('CCTV_POE') >= 0; });
    }
    else if (cat === 'SCS') {
        panel = LV_DEVICES.find(function (d) { return d.devType.indexOf('SCS_SW') >= 0 || d.devType.indexOf('SCS_PATCH') >= 0; });
    }
    else if (cat === 'ACS') {
        panel = LV_DEVICES.find(function (d) { return d.devType.indexOf('ACS_CTRL') >= 0; });
    }
    else if (cat === 'BMS') {
        panel = LV_DEVICES.find(function (d) { return d.devType.indexOf('BMS_CTRL') >= 0 || d.devType.indexOf('BMS_DDC') >= 0; });
    }
    // Sort devices by proximity (nearest neighbor chain)
    var sorted = [];
    var remaining = devices.filter(function (d) { return !panel || d.id !== panel.id; });
    var start = panel || remaining[0];
    var curX = start.x, curY = start.y;
    while (remaining.length > 0) {
        var nearest = null, nearD = Infinity, nearI = -1;
        for (var i = 0; i < remaining.length; i++) {
            var d = Math.sqrt((remaining[i].x - curX) ** 2 + (remaining[i].y - curY) ** 2);
            if (d < nearD) {
                nearD = d;
                nearest = remaining[i];
                nearI = i;
            }
        }
        sorted.push(nearest);
        remaining.splice(nearI, 1);
        curX = nearest.x;
        curY = nearest.y;
    }
    // Create loop
    var loopColors = { FAS: '#D50000', PA: '#283593', CCTV: '#37474F', SCS: '#0D47A1', ACS: '#6A1B9A', BMS: '#00695C', WIFI: '#0D47A1' };
    var cblDef = LV_CABLE_DEFAULTS[cat] || { wiringClass: 'B', cableSpec: 'FAS_DET_FLEX' };
    var loop = {
        id: _uid(), cat: cat, tag: cat + '-L' + (_lvLoopCounter++),
        devices: sorted.map(function (d) { return d.id; }),
        panelId: panel ? panel.id : null,
        color: loopColors[cat] || '#455A64',
        wiringClass: cblDef.wiringClass,
        cableSpec: cblDef.cableSpec
    };
    LV_LOOPS.push(loop);
    // Mark devices with loop tag
    sorted.forEach(function (d, idx) { d._lvLoop = loop.tag; d._lvAddr = 'A' + (idx + 1); });
    draw();
    document.getElementById('cMode').textContent = '\uD83D\uDD17 ' + cat + ' Loop created: ' + loop.tag + ' (' + sorted.length + ' devices)' + (panel ? ' \u2192 ' + panel.tag : '');
    // Auto-show FAS compliance panel after FAS loop creation
    if (cat === 'FAS') {
        setTimeout(function () { showFASCompliancePanel(); }, 400);
    }
}
// ══════════════════════════════════════════════════════════════
// DRAW LV LOOP WIRES — Visual loop wiring on canvas
// ══════════════════════════════════════════════════════════════
// Override _drawLVLoopWires with LV loop wire drawing implementation
window._drawLVLoopWires = function () {
    if (!_showLVLoops || !LV_LOOPS || !LV_LOOPS.length)
        return;
    LV_LOOPS.forEach(function (loop) {
        var pts = [];
        var panel = loop.panelId ? LV_DEVICES.find(function (d) { return d.id === loop.panelId; }) : null;
        if (panel)
            pts.push({ x: panel.x, y: panel.y });
        loop.devices.forEach(function (did) {
            var dev = LV_DEVICES.find(function (d) { return d.id === did; });
            if (dev)
                pts.push({ x: dev.x, y: dev.y });
        });
        if (pts.length < 2)
            return;
        var ws = loop._wireStyle || _lvLoopWireStyle || 'arc';
        cx.strokeStyle = loop.color || '#D50000';
        cx.lineWidth = 1.2 / zm;
        cx.setLineDash([3 / zm, 2 / zm]);
        cx.globalAlpha = 0.6;
        if (ws === 'arc') {
            // Arc style — quadratic curves between points
            for (var i = 0; i < pts.length - 1; i++) {
                var p1 = pts[i], p2 = pts[i + 1];
                var ddx = p2.x - p1.x, ddy = p2.y - p1.y;
                var dist = Math.sqrt(ddx * ddx + ddy * ddy);
                var mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
                var arcH = Math.max(dist * 0.25, 6 / zm);
                if (arcH > 25 / zm)
                    arcH = 25 / zm;
                var cpx = mx - ddy / dist * arcH, cpy = my + ddx / dist * arcH;
                cx.beginPath();
                cx.moveTo(p1.x, p1.y);
                cx.quadraticCurveTo(cpx, cpy, p2.x, p2.y);
                cx.stroke();
            }
        }
        else if (ws === 'chamfer') {
            // Chamfer style — horizontal/vertical with 45° chamfer corners
            for (var i = 0; i < pts.length - 1; i++) {
                var p1 = pts[i], p2 = pts[i + 1];
                var ddx = p2.x - p1.x, ddy = p2.y - p1.y;
                var cham = Math.min(Math.abs(ddx), Math.abs(ddy), 1.5 / zm) * 0.4;
                cx.beginPath();
                cx.moveTo(p1.x, p1.y);
                if (Math.abs(ddx) > Math.abs(ddy)) {
                    var midX = p1.x + ddx / 2;
                    cx.lineTo(midX - (ddx > 0 ? cham : -cham), p1.y);
                    cx.lineTo(midX + (ddx > 0 ? cham : -cham), p2.y);
                    cx.lineTo(p2.x, p2.y);
                }
                else {
                    var midY = p1.y + ddy / 2;
                    cx.lineTo(p1.x, midY - (ddy > 0 ? cham : -cham));
                    cx.lineTo(p2.x, midY + (ddy > 0 ? cham : -cham));
                    cx.lineTo(p2.x, p2.y);
                }
                cx.stroke();
            }
        }
        else {
            // Straight style — direct lines
            cx.beginPath();
            cx.moveTo(pts[0].x, pts[0].y);
            for (var i = 1; i < pts.length; i++) {
                cx.lineTo(pts[i].x, pts[i].y);
            }
            cx.stroke();
        }
        cx.setLineDash([]);
        cx.globalAlpha = 1;
        // Loop tag at midpoint
        var mi = Math.floor(pts.length / 2);
        var fs = Math.max(3, 4 / zm);
        cx.font = 'bold ' + fs + 'px "JetBrains Mono"';
        cx.textAlign = 'center';
        cx.textBaseline = 'bottom';
        var tw = cx.measureText(loop.tag).width;
        cx.fillStyle = 'rgba(255,255,255,0.9)';
        cx.fillRect(pts[mi].x - tw / 2 - 2 / zm, pts[mi].y - fs - 3 / zm, tw + 4 / zm, fs + 4 / zm);
        cx.strokeStyle = loop.color;
        cx.lineWidth = 0.6 / zm;
        cx.strokeRect(pts[mi].x - tw / 2 - 2 / zm, pts[mi].y - fs - 3 / zm, tw + 4 / zm, fs + 4 / zm);
        cx.fillStyle = loop.color;
        cx.fillText(loop.tag, pts[mi].x, pts[mi].y - 1 / zm);
        // Cable spec + wiring class label below loop tag
        if (_showLoopCableSpec && (loop.wiringClass || loop.cableSpec)) {
            var cblInfo = LV_CABLE_DB[loop.cableSpec];
            var cblLabel = 'Class ' + (loop.wiringClass || 'B') + ' | ' + (cblInfo ? cblInfo.short : (loop.cableSpec || '').replace(/_/g, ' '));
            var cfs = Math.max(2.2, 3 / zm);
            cx.font = cfs + 'px "JetBrains Mono"';
            cx.textAlign = 'center';
            cx.textBaseline = 'top';
            var ctw = cx.measureText(cblLabel).width;
            var cLabelY = pts[mi].y + 1 / zm;
            cx.fillStyle = 'rgba(255,255,255,0.85)';
            cx.fillRect(pts[mi].x - ctw / 2 - 2 / zm, cLabelY, ctw + 4 / zm, cfs + 3 / zm);
            cx.strokeStyle = loop.color;
            cx.lineWidth = 0.4 / zm;
            cx.strokeRect(pts[mi].x - ctw / 2 - 2 / zm, cLabelY, ctw + 4 / zm, cfs + 3 / zm);
            cx.fillStyle = loop.color;
            cx.globalAlpha = 0.8;
            cx.fillText(cblLabel, pts[mi].x, cLabelY + 1 / zm);
            cx.globalAlpha = 1;
        }
        // Device address markers
        loop.devices.forEach(function (did, idx) {
            var dev = LV_DEVICES.find(function (d) { return d.id === did; });
            if (!dev)
                return;
            var afs = Math.max(2.5, 3 / zm);
            cx.font = afs + 'px "JetBrains Mono"';
            cx.textAlign = 'left';
            cx.textBaseline = 'middle';
            cx.fillStyle = loop.color;
            cx.globalAlpha = 0.7;
            cx.fillText('A' + (idx + 1), dev.x + 8 / zm, dev.y - 6 / zm);
            cx.globalAlpha = 1;
        });
    });
};
// ── Change LV loop wire style globally or per-loop ──
function setLVLoopWireStyle(style) {
    _lvLoopWireStyle = style;
    draw();
    document.getElementById('cMode').textContent = '\uD83D\uDD17 LV Loop wire style: ' + style;
}
function setLoopWireStyle(loopTag, style) {
    var loop = LV_LOOPS.find(function (l) { return l.tag === loopTag; });
    if (loop) {
        loop._wireStyle = style;
        draw();
    }
}
function _setLoopWiringClass(loopTag, cls) {
    var loop = LV_LOOPS.find(function (l) { return l.tag === loopTag; });
    if (loop) {
        loop.wiringClass = cls;
        draw();
    }
}
function _setLoopCableSpec(loopTag, spec) {
    var loop = LV_LOOPS.find(function (l) { return l.tag === loopTag; });
    if (loop) {
        loop.cableSpec = spec;
        draw();
    }
}
// ══════════════════════════════════════════════════════════════
// EDIT LOOP — Add/Remove devices, re-route, delete loop
// ══════════════════════════════════════════════════════════════
function showLoopManager() {
    if (!LV_LOOPS || !LV_LOOPS.length) {
        alert('No LV loops created yet. Use Auto-Loop buttons first.');
        return;
    }
    var pop = document.createElement('div');
    pop.id = 'loopMgrPop';
    pop.style.cssText = 'position:fixed;top:5%;left:10%;right:10%;bottom:5%;z-index:999999;background:#fff;border:2px solid #1565C0;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;overflow-y:auto;';
    var h = '<div style="background:linear-gradient(135deg,#0D47A1,#1565C0);color:#fff;padding:12px 16px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
    h += '<span style="font-weight:700;font-size:0.9rem">\uD83D\uDD17 LV Loop Manager</span>';
    h += '<span onclick="document.getElementById(\'loopMgrPop\').remove()" style="cursor:pointer;font-size:1.2rem">\u2715</span></div>';
    // Global wire style selector
    h += '<div style="padding:8px 12px;background:#E3F2FD;display:flex;align-items:center;gap:8px;border-bottom:1px solid #BBDEFB">';
    h += '<span style="font-weight:700;font-size:0.68rem;color:#0D47A1">Wire Style (All Loops):</span>';
    h += '<button onclick="setLVLoopWireStyle(\'arc\');showLoopManager()" style="padding:3px 10px;border:' + (_lvLoopWireStyle === 'arc' ? '2px solid #0D47A1' : '1px solid #90CAF9') + ';background:' + (_lvLoopWireStyle === 'arc' ? '#BBDEFB' : '#fff') + ';border-radius:4px;cursor:pointer;font-size:0.62rem;font-weight:' + (_lvLoopWireStyle === 'arc' ? '800' : '500') + '">\u2322 Arc</button>';
    h += '<button onclick="setLVLoopWireStyle(\'straight\');showLoopManager()" style="padding:3px 10px;border:' + (_lvLoopWireStyle === 'straight' ? '2px solid #0D47A1' : '1px solid #90CAF9') + ';background:' + (_lvLoopWireStyle === 'straight' ? '#BBDEFB' : '#fff') + ';border-radius:4px;cursor:pointer;font-size:0.62rem;font-weight:' + (_lvLoopWireStyle === 'straight' ? '800' : '500') + '">\u2014 Straight</button>';
    h += '<button onclick="setLVLoopWireStyle(\'chamfer\');showLoopManager()" style="padding:3px 10px;border:' + (_lvLoopWireStyle === 'chamfer' ? '2px solid #0D47A1' : '1px solid #90CAF9') + ';background:' + (_lvLoopWireStyle === 'chamfer' ? '#BBDEFB' : '#fff') + ';border-radius:4px;cursor:pointer;font-size:0.62rem;font-weight:' + (_lvLoopWireStyle === 'chamfer' ? '800' : '500') + '">\u2220 Chamfer</button>';
    h += '</div>';
    h += '<div style="padding:12px">';
    LV_LOOPS.forEach(function (loop, idx) {
        var devCount = loop.devices.length;
        var panel = loop.panelId ? LV_DEVICES.find(function (d) { return d.id === loop.panelId; }) : null;
        var ws = loop._wireStyle || _lvLoopWireStyle || 'arc';
        var wc = loop.wiringClass || 'B';
        var cs = loop.cableSpec || '';
        h += '<div style="background:#F5F5F5;border-radius:8px;padding:10px;margin-bottom:8px;border-left:4px solid ' + (loop.color || '#455A64') + '">';
        // Row 1: Tag, devices, actions
        h += '<div style="display:flex;justify-content:space-between;align-items:center">';
        h += '<div><span style="font-weight:700;font-size:0.8rem;color:' + (loop.color || '#333') + '">' + loop.tag + '</span>';
        h += ' <span style="font-size:0.65rem;color:#666">(' + loop.cat + ' | ' + devCount + ' devices)</span>';
        if (panel)
            h += ' <span style="font-size:0.6rem;color:#2E7D32">\u2192 ' + (panel.tag || panel.devType) + '</span>';
        h += '</div>';
        h += '<div style="display:flex;gap:3px;align-items:center">';
        h += '<select onchange="setLoopWireStyle(\'' + loop.tag + '\',this.value);showLoopManager()" style="font-size:0.58rem;padding:2px 4px;border:1px solid #90CAF9;border-radius:3px">';
        h += '<option value="arc"' + (ws === 'arc' ? ' selected' : '') + '>\u2322 Arc</option>';
        h += '<option value="straight"' + (ws === 'straight' ? ' selected' : '') + '>\u2014 Straight</option>';
        h += '<option value="chamfer"' + (ws === 'chamfer' ? ' selected' : '') + '>\u2220 Chamfer</option></select>';
        h += '<button onclick="reLoopDevices(' + idx + ')" style="background:#FF6F00;color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-size:0.6rem">\uD83D\uDD04 Re-Route</button>';
        h += '<button onclick="deleteLoop(' + idx + ')" style="background:#D50000;color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-size:0.6rem">\uD83D\uDDD1 Delete</button>';
        h += '</div></div>';
        // Row 2: Wiring Class + Cable Spec
        h += '<div style="display:flex;gap:6px;margin-top:6px;align-items:center;flex-wrap:wrap">';
        h += '<span style="font-size:0.6rem;font-weight:700;color:#555">Wiring:</span>';
        // Class A/B selector
        h += '<select onchange="_setLoopWiringClass(\'' + loop.tag + '\',this.value);showLoopManager()" style="font-size:0.6rem;padding:2px 6px;border:1px solid #EF9A9A;border-radius:3px;font-weight:700;color:#C62828">';
        h += '<option value="A"' + (wc === 'A' ? ' selected' : '') + '>Class A (Loop Return)</option>';
        h += '<option value="B"' + (wc === 'B' ? ' selected' : '') + '>Class B (Spur/Radial)</option>';
        h += '</select>';
        // Cable spec selector — filtered by loop category
        var catCables = [];
        for (var ck in LV_CABLE_DB) {
            if (ck.indexOf(loop.cat) === 0 || ck.indexOf(loop.cat.substring(0, 2)) === 0)
                catCables.push(ck);
        }
        // Fallback: show all if no match
        if (catCables.length === 0) {
            for (var ck2 in LV_CABLE_DB)
                catCables.push(ck2);
        }
        h += '<select onchange="_setLoopCableSpec(\'' + loop.tag + '\',this.value);showLoopManager()" style="font-size:0.58rem;padding:2px 6px;border:1px solid #90CAF9;border-radius:3px;flex:1;min-width:180px">';
        catCables.forEach(function (ck) {
            var inf = LV_CABLE_DB[ck];
            h += '<option value="' + ck + '"' + (cs === ck ? ' selected' : '') + '>' + inf.name + '</option>';
        });
        h += '</select>';
        h += '</div>';
        h += '</div>';
    });
    h += '</div>';
    h += '<div style="text-align:center;padding:8px;font-size:0.5rem;color:#999;border-top:1px solid #eee">';
    h += 'Developed by MAARS TECH ENGINEERS, 116, Damji Shamji Udhyog Bhavan, Veera Desai Road, Andheri (W), Mumbai 400053</div>';
    pop.innerHTML = h;
    var old = document.getElementById('loopMgrPop');
    if (old)
        old.remove();
    document.body.appendChild(pop);
}
function deleteLoop(idx) {
    if (!confirm('Delete loop ' + LV_LOOPS[idx].tag + '?'))
        return;
    if (typeof svU === 'function')
        svU();
    // Clear loop markers from devices
    LV_LOOPS[idx].devices.forEach(function (did) {
        var dev = LV_DEVICES.find(function (d) { return d.id === did; });
        if (dev) {
            delete dev._lvLoop;
            delete dev._lvAddr;
        }
    });
    LV_LOOPS.splice(idx, 1);
    draw();
    showLoopManager();
}
function reLoopDevices(idx) {
    var loop = LV_LOOPS[idx];
    if (typeof svU === 'function')
        svU();
    // Clear old loop markers
    loop.devices.forEach(function (did) {
        var dev = LV_DEVICES.find(function (d) { return d.id === did; });
        if (dev) {
            delete dev._lvLoop;
            delete dev._lvAddr;
        }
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
// FAS COMPLIANCE PANEL — Auto-appears after FAS loop creation
// Exhaustive interlock & integration checklist per NBC/IS 2189
// ══════════════════════════════════════════════════════════════
function showFASCompliancePanel() {
    var old = document.getElementById('fasCompliancePanel');
    if (old)
        old.remove();
    // ── Scan canvas for all FAS-related data ──
    var allFAS = (typeof LV_DEVICES !== 'undefined' ? LV_DEVICES : []).filter(function (d) { return d.cat === 'FAS'; });
    var facps = allFAS.filter(function (d) { var inf = LV_DEVICE_DB[d.devType]; return inf && inf.subcat === 'Panel'; });
    var mcpCount = allFAS.filter(function (d) { return d.devType === 'FAS_MCP' || d.devType === 'FAS_MCP_WP'; }).length;
    var monModCount = allFAS.filter(function (d) { return d.devType === 'FAS_MON_MOD'; }).length;
    var ctrlModCount = allFAS.filter(function (d) { return d.devType === 'FAS_CTRL_MOD'; }).length;
    var detectors = allFAS.filter(function (d) { var inf = LV_DEVICE_DB[d.devType]; return inf && inf.subcat === 'Detector'; }).length;
    var notification = allFAS.filter(function (d) { var inf = LV_DEVICE_DB[d.devType]; return inf && (inf.subcat === 'Notification' || inf.subcat === 'Sounder'); }).length;
    var fireDamperCount = (typeof IT !== 'undefined' ? IT : []).filter(function (it) { return it.tp && (it.tp.indexOf('fd') === 0 || it.tp.indexOf('sd') === 0 || it.tp.indexOf('fsd') === 0); }).length;
    var acsDevCount = (typeof LV_DEVICES !== 'undefined' ? LV_DEVICES : []).filter(function (d) { return d.cat === 'ACS'; }).length;
    var paDevCount = (typeof LV_DEVICES !== 'undefined' ? LV_DEVICES : []).filter(function (d) { return d.cat === 'PA'; }).length;
    var bmsDevCount = (typeof LV_DEVICES !== 'undefined' ? LV_DEVICES : []).filter(function (d) { return d.cat === 'BMS'; }).length;
    var gasZones = (typeof GAS_PIPES !== 'undefined' ? GAS_PIPES : []).length;
    var sprinklerCount = (typeof PX !== 'undefined' ? PX : []).filter(function (f) { return f.tp && f.tp.indexOf('spk') >= 0; }).length;
    var fasLoops = (typeof LV_LOOPS !== 'undefined' ? LV_LOOPS : []).filter(function (l) { return l.cat === 'FAS'; });
    // ── Build compliance items ──
    var items = [];
    // 1. FACP Panel
    items.push({
        id: 'facp', label: 'FACP Panel Installed',
        status: facps.length > 0 ? 'ok' : 'fail',
        detail: facps.length > 0 ? facps.length + ' panel(s) on canvas' : 'No FACP found — place FACP first',
        code: 'IS 2189 Cl.5 / EN 54-2',
        placeType: facps.length === 0 ? 'FAS_FACP_2L' : null
    });
    // 2. MCP at Exits
    items.push({
        id: 'mcp', label: 'Manual Call Points (MCP)',
        status: mcpCount >= 2 ? 'ok' : mcpCount > 0 ? 'warn' : 'fail',
        detail: mcpCount + ' MCP(s) placed' + (mcpCount < 2 ? ' — min 2 recommended (exits/stairways)' : ' — at exits/stairways'),
        code: 'IS 2189 Cl.7.2 / BS 5839-1 Cl.14',
        placeType: mcpCount < 2 ? 'FAS_MCP' : null
    });
    // 3. Detector Coverage
    items.push({
        id: 'det', label: 'Detector Coverage',
        status: detectors >= 4 ? 'ok' : detectors > 0 ? 'warn' : 'fail',
        detail: detectors + ' detector(s) on canvas' + (detectors < 4 ? ' — verify coverage gaps' : ''),
        code: 'NBC 2016 Table 21 / NFPA 72 §17.7',
        placeType: detectors < 4 ? 'FAS_SD_PHOTO' : null
    });
    // 4. Notification Appliances
    items.push({
        id: 'notif', label: 'Notification Appliances (Sounder/Strobe)',
        status: notification >= 2 ? 'ok' : notification > 0 ? 'warn' : 'fail',
        detail: notification + ' notification device(s)' + (notification < 2 ? ' — min sounder + strobe per zone' : ''),
        code: 'IS 2189 Cl.8 / NFPA 72 §18.4',
        placeType: notification < 2 ? 'FAS_SOUNDER' : null
    });
    // 5. SLC Loop Integrity
    items.push({
        id: 'loop', label: 'SLC Loop Created (Addressable)',
        status: fasLoops.length > 0 ? 'ok' : 'fail',
        detail: fasLoops.length + ' FAS loop(s)' + (fasLoops.length > 0 ? ' — ' + allFAS.length + ' total devices' : ' — run Auto-Loop'),
        code: 'IS 2189 Cl.6 / EN 54-13'
    });
    // 6. HVAC Fire/Smoke Damper Interlock
    var ctrlNeeded = fireDamperCount;
    var ctrlDeficit = Math.max(0, ctrlNeeded - ctrlModCount);
    items.push({
        id: 'hvac', label: 'HVAC Damper Interlock (Control Modules)',
        status: fireDamperCount === 0 ? 'na' : ctrlDeficit === 0 ? 'ok' : 'fail',
        detail: fireDamperCount === 0 ? 'No fire/smoke dampers on canvas' : fireDamperCount + ' damper(s), ' + ctrlModCount + ' control module(s)' + (ctrlDeficit > 0 ? ' — need ' + ctrlDeficit + ' more' : ''),
        code: 'IS 2189 Cl.9.3 / NFPA 72 §21.7',
        autoAdd: ctrlDeficit > 0 ? { type: 'FAS_CTRL_MOD', count: ctrlDeficit, reason: 'damper interlock' } : null
    });
    // 7. Sprinkler Flow Switch Monitor Module
    var flowMonNeeded = sprinklerCount > 0 ? 1 : 0;
    var flowMonDeficit = flowMonNeeded > 0 && monModCount === 0 ? 1 : 0;
    items.push({
        id: 'spkflow', label: 'Sprinkler Flow Switch Monitoring',
        status: sprinklerCount === 0 ? 'na' : monModCount > 0 ? 'ok' : 'fail',
        detail: sprinklerCount === 0 ? 'No sprinklers on canvas' : sprinklerCount + ' sprinkler(s), ' + monModCount + ' monitor module(s)' + (flowMonDeficit > 0 ? ' — need monitor module for flow switch' : ''),
        code: 'NFPA 72 §17.12 / IS 2189',
        autoAdd: flowMonDeficit > 0 ? { type: 'FAS_MON_MOD', count: 1, reason: 'flow switch supervision' } : null
    });
    // 8. Access Control Interlock
    items.push({
        id: 'acs', label: 'Access Control System (ACS) Interlock',
        status: acsDevCount === 0 ? 'na' : 'warn',
        detail: acsDevCount === 0 ? 'No ACS devices — not required if no access control' : acsDevCount + ' ACS device(s) — verify emergency release linked to FACP',
        code: 'IS 2189 Cl.9.5 / NBC 2016'
    });
    // 9. PA/Voice Evacuation Integration
    items.push({
        id: 'pa', label: 'PA/Voice Evacuation System Integration',
        status: paDevCount === 0 ? 'warn' : 'ok',
        detail: paDevCount === 0 ? 'No PA devices — voice evacuation recommended per NBC' : paDevCount + ' PA device(s) linked for voice evacuation',
        code: 'NBC 2016 Cl.4.4.4 / BS 5839-8'
    });
    // 10. BMS Integration
    items.push({
        id: 'bms', label: 'BMS/Building Management Integration',
        status: bmsDevCount === 0 ? 'warn' : 'ok',
        detail: bmsDevCount === 0 ? 'No BMS devices — FACP-to-BMS relay recommended' : bmsDevCount + ' BMS device(s) for fault/alarm relay',
        code: 'IS 2189 Cl.9.4 / NFPA 72 §26.6'
    });
    // 11. Elevator/Lift Recall Interlock
    items.push({
        id: 'elev', label: 'Elevator/Lift Recall Interlock',
        status: 'warn',
        detail: 'Verify elevator recall relay from FACP — required for buildings with lifts',
        code: 'IS 2189 Cl.9.6 / NBC 2016 Cl.4.6.5'
    });
    // 12. Stairwell Pressurization Interlock
    items.push({
        id: 'press', label: 'Stairwell Pressurization Fan Interlock',
        status: 'warn',
        detail: 'Verify staircase pressurization fan start on fire alarm — control module required',
        code: 'NBC 2016 Cl.4.4.5.3 / IS 2189'
    });
    // 13. Gas Suppression Zone Interlock
    items.push({
        id: 'gas', label: 'Gas Suppression Release Panel Interlock',
        status: gasZones === 0 ? 'na' : 'warn',
        detail: gasZones === 0 ? 'No gas suppression zones on canvas' : gasZones + ' gas pipe segment(s) — verify cross-zone detection + release panel linked to FACP',
        code: 'NFPA 2001 / ISO 14520 / IS 15493'
    });
    // 14. Electromagnetic Door Holder Interlock
    items.push({
        id: 'door', label: 'Electromagnetic Door Holder Control',
        status: 'warn',
        detail: 'Verify EM door holders on fire doors have control modules for release on alarm',
        code: 'IS 2189 Cl.9 / BS 7273-4'
    });
    // 15. Wiring Class
    items.push({
        id: 'wire', label: 'Fire Rated Wiring (Class A/B)',
        status: fasLoops.length > 0 ? 'ok' : 'warn',
        detail: 'EN 54-14: 1.5mm² FRLS cable, Class A (loop) recommended for addressable',
        code: 'EN 54-14 / IS 2189 Cl.6.5'
    });
    // ── Calculate summary ──
    var okCount = items.filter(function (i) { return i.status === 'ok'; }).length;
    var warnCount = items.filter(function (i) { return i.status === 'warn'; }).length;
    var failCount = items.filter(function (i) { return i.status === 'fail'; }).length;
    var naCount = items.filter(function (i) { return i.status === 'na'; }).length;
    var totalChecks = items.length - naCount;
    var score = totalChecks > 0 ? Math.round((okCount / totalChecks) * 100) : 0;
    // ── Build HTML ──
    var pop = document.createElement('div');
    pop.id = 'fasCompliancePanel';
    pop.style.cssText = 'position:fixed;top:3%;right:2%;width:420px;max-height:92vh;z-index:999999;background:#fff;border:2px solid #C62828;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.35);font-family:Outfit;overflow-y:auto;';
    var html = '<div style="background:linear-gradient(135deg,#B71C1C,#D32F2F);color:#fff;padding:12px 16px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
    html += '<div><div style="font-weight:800;font-size:0.9rem">\uD83D\uDD25 FAS Compliance Checklist</div>';
    html += '<div style="font-size:0.58rem;opacity:0.85">NBC 2016 / IS 2189 / NFPA 72 / EN 54</div></div>';
    html += '<button onclick="document.getElementById(\'fasCompliancePanel\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-weight:700;font-size:1rem">\u2715</button></div>';
    // Score bar
    var scoreColor = score >= 80 ? '#2E7D32' : score >= 50 ? '#F57F17' : '#C62828';
    html += '<div style="padding:10px 14px;background:#FAFAFA;border-bottom:1px solid #eee">';
    html += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">';
    html += '<span style="font-weight:700;font-size:0.75rem">Compliance Score</span>';
    html += '<span style="font-weight:800;font-size:1rem;color:' + scoreColor + '">' + score + '%</span></div>';
    html += '<div style="background:#E0E0E0;border-radius:4px;height:6px;overflow:hidden">';
    html += '<div style="background:' + scoreColor + ';height:100%;width:' + score + '%;border-radius:4px;transition:width 0.4s"></div></div>';
    html += '<div style="display:flex;gap:10px;margin-top:6px;font-size:0.58rem">';
    html += '<span style="color:#2E7D32">\u2705 ' + okCount + ' Pass</span>';
    html += '<span style="color:#F57F17">\u26A0\uFE0F ' + warnCount + ' Review</span>';
    html += '<span style="color:#C62828">\u274C ' + failCount + ' Fail</span>';
    html += '<span style="color:#9E9E9E">\u2796 ' + naCount + ' N/A</span>';
    html += '</div></div>';
    // Checklist items with interactive actions
    html += '<div style="padding:8px 12px">';
    if (!window._fasCompChecked)
        window._fasCompChecked = {};
    items.forEach(function (item, idx) {
        var isChecked = window._fasCompChecked[item.id] || false;
        var icon = isChecked ? '\u2705' : item.status === 'ok' ? '\u2705' : item.status === 'warn' ? '\u26A0\uFE0F' : item.status === 'fail' ? '\u274C' : '\u2796';
        var effectiveStatus = isChecked ? 'ok' : item.status;
        var bg = effectiveStatus === 'ok' ? '#E8F5E9' : effectiveStatus === 'warn' ? '#FFF8E1' : effectiveStatus === 'fail' ? '#FFEBEE' : '#F5F5F5';
        var border = effectiveStatus === 'ok' ? '#4CAF50' : effectiveStatus === 'warn' ? '#FFC107' : effectiveStatus === 'fail' ? '#E53935' : '#BDBDBD';
        html += '<div style="background:' + bg + ';border-left:3px solid ' + border + ';border-radius:6px;padding:8px 10px;margin-bottom:5px">';
        html += '<div style="display:flex;justify-content:space-between;align-items:center">';
        html += '<div style="display:flex;align-items:center;gap:5px">';
        html += '<input type="checkbox" ' + (isChecked ? 'checked' : '') + ' onchange="window._fasCompChecked[\'' + item.id + '\']=this.checked;showFASCompliancePanel()" style="cursor:pointer;accent-color:#2E7D32" title="Mark as done">';
        html += '<span style="font-weight:700;font-size:0.7rem' + (isChecked ? ';text-decoration:line-through;opacity:0.6' : '') + '">' + icon + ' ' + item.label + '</span>';
        html += '</div>';
        // Action buttons
        html += '<div style="display:flex;gap:3px">';
        if (item.autoAdd) {
            html += '<button onclick="_fasCompAutoAdd(\'' + item.autoAdd.type + '\',' + item.autoAdd.count + ')" style="background:#C62828;color:#fff;border:none;border-radius:4px;padding:2px 6px;font-size:0.5rem;cursor:pointer;font-weight:700" title="Auto-add missing modules">+Add(' + item.autoAdd.count + ')</button>';
        }
        if (item.placeType) {
            html += '<button onclick="_fasCompPlace(\'' + item.placeType + '\')" style="background:#1565C0;color:#fff;border:none;border-radius:4px;padding:2px 6px;font-size:0.5rem;cursor:pointer;font-weight:700" title="Place this device on canvas">\uD83D\uDCCD Place</button>';
        }
        html += '</div></div>';
        html += '<div style="font-size:0.58rem;color:#555;margin-top:3px">' + item.detail + '</div>';
        html += '<div style="font-size:0.5rem;color:#999;margin-top:2px;font-style:italic">' + item.code + '</div>';
        html += '</div>';
    });
    // Footer actions
    html += '<div style="display:flex;gap:4px;margin-top:8px;flex-wrap:wrap;padding-bottom:4px">';
    html += '<button onclick="_fasCompAutoAddAll()" style="flex:2;background:#C62828;color:#fff;border:none;border-radius:6px;padding:7px;font-size:0.62rem;cursor:pointer;font-weight:700">\uD83D\uDD27 Auto-Add Missing</button>';
    html += '<button onclick="_fasCompPlaceDevice()" style="flex:2;background:#1565C0;color:#fff;border:none;border-radius:6px;padding:7px;font-size:0.62rem;cursor:pointer;font-weight:700">\uD83D\uDCCD Place Device</button>';
    html += '<button onclick="_fasCompReLoop()" style="flex:2;background:#E65100;color:#fff;border:none;border-radius:6px;padding:7px;font-size:0.62rem;cursor:pointer;font-weight:700">\uD83D\uDD04 Re-Loop FAS</button>';
    html += '<button onclick="window._fasCompChecked={};document.getElementById(\'fasCompliancePanel\').remove()" style="flex:1;background:#455A64;color:#fff;border:none;border-radius:6px;padding:7px;font-size:0.62rem;cursor:pointer;font-weight:700">Close</button>';
    html += '</div></div>';
    pop.innerHTML = html;
    document.body.appendChild(pop);
}
// ── Place a specific FAS device on canvas (activates placement tool) ──
function _fasCompPlace(devType) {
    if (typeof placeLVDevice === 'function') {
        placeLVDevice(devType);
    }
    else {
        alert('Place tool not available. Use LV toolbar to place ' + devType);
    }
}
// ── Open FAS device placement picker ──
function _fasCompPlaceDevice() {
    var devTypes = ['FAS_SD_PHOTO', 'FAS_SD_MULTI', 'FAS_HD_FT57', 'FAS_MCP', 'FAS_MCP_WP', 'FAS_MON_MOD', 'FAS_CTRL_MOD', 'FAS_FACP_2L'];
    var html = '<div style="font-weight:700;font-size:0.75rem;margin-bottom:8px">Select FAS Device to Place:</div>';
    devTypes.forEach(function (dt) {
        var info = LV_DEVICE_DB[dt];
        if (!info)
            return;
        html += '<button onclick="_fasCompPlace(\'' + dt + '\');this.closest(\'#fasCompDevPicker\').remove()" style="display:block;width:100%;text-align:left;padding:6px 10px;margin-bottom:3px;background:#FFEBEE;border:1px solid #EF9A9A;border-radius:4px;cursor:pointer;font-size:0.65rem;font-weight:600;font-family:Outfit">' + info.name + ' (' + (info.subcat || info.cat) + ')</button>';
    });
    html += '<button onclick="this.closest(\'#fasCompDevPicker\').remove()" style="display:block;width:100%;padding:6px;margin-top:6px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.62rem">Cancel</button>';
    var picker = document.createElement('div');
    picker.id = 'fasCompDevPicker';
    picker.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1000000;background:#fff;border:2px solid #C62828;border-radius:10px;padding:14px;box-shadow:0 8px 24px rgba(0,0,0,0.4);min-width:280px;font-family:Outfit';
    picker.innerHTML = html;
    var old = document.getElementById('fasCompDevPicker');
    if (old)
        old.remove();
    document.body.appendChild(picker);
}
// ── Re-loop FAS devices (delete existing FAS loops, re-run) ──
function _fasCompReLoop() {
    if (typeof svU === 'function')
        svU();
    LV_LOOPS = LV_LOOPS.filter(function (l) { return l.cat !== 'FAS'; });
    LV_DEVICES.forEach(function (d) { if (d.cat === 'FAS') {
        delete d._lvLoop;
        delete d._lvAddr;
    } });
    autoLoopLVDevices('FAS');
}
// ── Auto-add a specific FAS module type near relevant equipment ──
function _fasCompAutoAdd(devType, count) {
    if (!count || count <= 0)
        return;
    var info = LV_DEVICE_DB[devType];
    if (!info) {
        alert('Unknown device type: ' + devType);
        return;
    }
    if (typeof svU === 'function')
        svU();
    // Find FACP position as reference, or canvas center
    var refX = 0, refY = 0;
    var facp = LV_DEVICES.find(function (d) { return d.devType && d.devType.indexOf('FACP') >= 0; });
    if (facp) {
        refX = facp.x;
        refY = facp.y;
    }
    // If adding control modules for dampers, place near dampers
    var targets = [];
    if (devType === 'FAS_CTRL_MOD') {
        var dampers = (typeof IT !== 'undefined' ? IT : []).filter(function (it) { return it.tp && (it.tp.indexOf('fd') === 0 || it.tp.indexOf('sd') === 0 || it.tp.indexOf('fsd') === 0); });
        // Find dampers without a nearby control module
        dampers.forEach(function (dm) {
            var hasNearby = LV_DEVICES.some(function (d) {
                if (d.devType !== 'FAS_CTRL_MOD')
                    return false;
                var dist = Math.sqrt(Math.pow(d.x - dm.x, 2) + Math.pow(d.y - dm.y, 2));
                return dist < 2; // within 2m
            });
            if (!hasNearby)
                targets.push({ x: dm.x + 0.5, y: dm.y - 0.5 });
        });
    }
    // Place devices
    var placed = 0;
    var lvIdCounter = typeof window._lvGlobalIdCounter !== 'undefined' ? window._lvGlobalIdCounter : (LV_DEVICES.length + 1);
    for (var i = 0; i < count; i++) {
        var px, py;
        if (targets.length > i) {
            px = targets[i].x;
            py = targets[i].y;
        }
        else {
            px = refX + (1 + i) * 1.2;
            py = refY + 0.8;
        }
        var newD = {
            id: _uid(), devType: devType, cat: info.cat || 'FAS',
            x: px, y: py,
            tag: (devType === 'FAS_CTRL_MOD' ? 'CM' : devType === 'FAS_MON_MOD' ? 'MM' : 'FAS') + '-' + String(lvIdCounter++).padStart(3, '0'),
            watts: info.watts || 0, _angle: 0
        };
        LV_DEVICES.push(newD);
        placed++;
    }
    window._lvGlobalIdCounter = lvIdCounter;
    draw();
    document.getElementById('cMode').textContent = '\u2705 Added ' + placed + '\u00D7 ' + info.name + ' for ' + devType;
    // Refresh compliance panel
    showFASCompliancePanel();
}
// ── Auto-add ALL missing modules ──
function _fasCompAutoAddAll() {
    if (typeof svU === 'function')
        svU();
    var fireDamperCount = (typeof IT !== 'undefined' ? IT : []).filter(function (it) { return it.tp && (it.tp.indexOf('fd') === 0 || it.tp.indexOf('sd') === 0 || it.tp.indexOf('fsd') === 0); }).length;
    var ctrlModCount = LV_DEVICES.filter(function (d) { return d.devType === 'FAS_CTRL_MOD'; }).length;
    var monModCount = LV_DEVICES.filter(function (d) { return d.devType === 'FAS_MON_MOD'; }).length;
    var sprinklerCount = (typeof PX !== 'undefined' ? PX : []).filter(function (f) { return f.tp && f.tp.indexOf('spk') >= 0; }).length;
    var ctrlDeficit = Math.max(0, fireDamperCount - ctrlModCount);
    var monDeficit = (sprinklerCount > 0 && monModCount === 0) ? 1 : 0;
    if (ctrlDeficit === 0 && monDeficit === 0) {
        alert('No missing modules to add.');
        return;
    }
    if (ctrlDeficit > 0)
        _fasCompAutoAdd('FAS_CTRL_MOD', ctrlDeficit);
    if (monDeficit > 0)
        _fasCompAutoAdd('FAS_MON_MOD', monDeficit);
}
// ══════════════════════════════════════════════════════════════
// FAS AREA AUTO-LAYOUT — Right-click area → auto-place detectors
// Pattern: Same as sprinkler auto-layout (ctxAutoSprinklerArea)
// ══════════════════════════════════════════════════════════════
var _autoFASArea = null; // temp storage during FAS auto-layout
function ctxAutoFASArea() {
    hideCtx();
    var area = ctxTarget ? ctxTarget.area : null;
    if (!area || !area.pts || area.pts.length < 3) {
        alert('Select a rect/poly area first');
        return;
    }
    var pts = area.pts;
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pts.forEach(function (pt) { if (pt.x < minX)
        minX = pt.x; if (pt.x > maxX)
        maxX = pt.x; if (pt.y < minY)
        minY = pt.y; if (pt.y > maxY)
        maxY = pt.y; });
    var m2 = Math.abs(calcPolyArea ? calcPolyArea(pts) : ((maxX - minX) * (maxY - minY))) / (ppm * ppm);
    _autoFASArea = { area: area, pts: pts, minX: minX, maxX: maxX, minY: minY, maxY: maxY, m2: m2 };
    // Build detector type options from FAS_COVERAGE_RULES (only area-based detectors)
    var detOpts = '';
    Object.keys(FAS_COVERAGE_RULES).forEach(function (k) {
        var r = FAS_COVERAGE_RULES[k];
        if (r.maxSpacing > 0) {
            var label = k.replace('FAS_', '').replace(/_/g, ' ');
            detOpts += '<option value="' + k + '">' + label + ' (' + r.type + ', max ' + r.maxSpacing + 'm)</option>';
        }
    });
    // Build hazard class options
    var hazOpts = '';
    Object.keys(FAS_HAZARD_CLASSES).forEach(function (k) {
        var h = FAS_HAZARD_CLASSES[k];
        hazOpts += '<option value="' + k + '">' + h.name + ' (\u00D7' + h.spacingMult + ')</option>';
    });
    var existing = document.getElementById('_fasAutoPopup');
    if (existing)
        existing.remove();
    var pop = document.createElement('div');
    pop.id = '_fasAutoPopup';
    pop.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:10001;background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.3);width:480px;font-family:Outfit,sans-serif;overflow:hidden';
    pop.innerHTML = '<div style="background:linear-gradient(135deg,#D50000,#B71C1C);color:#fff;padding:14px 18px;font-weight:700;font-size:0.95rem">' +
        '\uD83D\uDD14 Auto-Place FAS Detectors in Area</div>' +
        '<div style="padding:16px 18px">' +
        // Area info cards
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:12px">' +
        '<div style="background:#FBE9E7;padding:6px 8px;border-radius:6px;text-align:center"><div style="font-size:0.6rem;color:#BF360C">Area</div><div style="font-weight:700;color:#D50000;font-size:0.85rem">' + m2.toFixed(1) + ' m\u00B2</div></div>' +
        '<div style="background:#FFF3E0;padding:6px 8px;border-radius:6px;text-align:center"><div style="font-size:0.6rem;color:#E65100">Dimensions</div><div style="font-weight:700;color:#FF6F00;font-size:0.85rem">' + ((maxX - minX) / ppm).toFixed(1) + '\u00D7' + ((maxY - minY) / ppm).toFixed(1) + 'm</div></div>' +
        '<div style="background:#E3F2FD;padding:6px 8px;border-radius:6px;text-align:center"><div style="font-size:0.6rem;color:#1565C0">Points</div><div style="font-weight:700;color:#0D47A1;font-size:0.85rem">' + pts.length + '</div></div>' +
        '</div>' +
        // Config grid
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">' +
        '<div style="grid-column:1/-1"><label style="font-size:0.65rem;color:#78909C">Detector Type</label>' +
        '<select id="_fasAutoType" onchange="updateAutoFASCalc()" style="width:100%;padding:6px;border:1px solid #ccc;border-radius:5px;font-size:0.75rem">' + detOpts + '</select></div>' +
        '<div><label style="font-size:0.65rem;color:#78909C">Hazard Class</label>' +
        '<select id="_fasAutoHazard" onchange="updateAutoFASCalc()" style="width:100%;padding:6px;border:1px solid #ccc;border-radius:5px;font-size:0.75rem">' + hazOpts + '</select></div>' +
        '<div><label style="font-size:0.65rem;color:#78909C">Pattern</label>' +
        '<select id="_fasAutoPattern" onchange="updateAutoFASCalc()" style="width:100%;padding:6px;border:1px solid #ccc;border-radius:5px;font-size:0.75rem">' +
        '<option value="grid">Grid</option><option value="staggered">Staggered</option><option value="diamond">Diamond</option></select></div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:6px;margin-bottom:10px">' +
        '<div><label style="font-size:0.6rem;color:#78909C">X Spacing (m)</label><input type="number" id="_fasAutoSX" value="9.0" min="1" max="20" step="0.1" onchange="updateAutoFASCalc()" style="width:100%;padding:4px;border:1px solid #ccc;border-radius:4px;font-size:0.8rem"></div>' +
        '<div><label style="font-size:0.6rem;color:#78909C">Y Spacing (m)</label><input type="number" id="_fasAutoSY" value="9.0" min="1" max="20" step="0.1" onchange="updateAutoFASCalc()" style="width:100%;padding:4px;border:1px solid #ccc;border-radius:4px;font-size:0.8rem"></div>' +
        '<div><label style="font-size:0.6rem;color:#78909C">Edge Offset (m)</label><input type="number" id="_fasAutoOff" value="4.5" min="0.5" max="10" step="0.1" style="width:100%;padding:4px;border:1px solid #ccc;border-radius:4px;font-size:0.8rem"></div>' +
        '<div><label style="font-size:0.6rem;color:#78909C">Elevation (mm)</label><input type="number" id="_fasAutoElev" value="2700" min="1000" max="12000" step="100" style="width:100%;padding:4px;border:1px solid #ccc;border-radius:4px;font-size:0.8rem"></div>' +
        '</div>' +
        // Real-time calc display
        '<div id="_fasAutoCalc" style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr 1fr;gap:4px;margin-bottom:10px;background:#FBE9E7;border-radius:6px;padding:8px">' +
        '<div style="text-align:center"><div style="font-size:0.55rem;color:#BF360C">Detectors</div><div style="font-weight:700;color:#D50000;font-size:0.85rem" id="_fasCalcCount">-</div></div>' +
        '<div style="text-align:center"><div style="font-size:0.55rem;color:#BF360C">Coverage/Unit</div><div style="font-weight:700;color:#D50000;font-size:0.85rem" id="_fasCalcCov">-</div></div>' +
        '<div style="text-align:center"><div style="font-size:0.55rem;color:#BF360C">Max Allowed</div><div style="font-weight:700;color:#D50000;font-size:0.85rem" id="_fasCalcMax">-</div></div>' +
        '<div style="text-align:center"><div style="font-size:0.55rem;color:#BF360C">Min Required</div><div style="font-weight:700;color:#D50000;font-size:0.85rem" id="_fasCalcMin">-</div></div>' +
        '<div style="text-align:center"><div style="font-size:0.55rem;color:#BF360C">Status</div><div style="font-weight:700;font-size:0.85rem" id="_fasCalcStatus">-</div></div>' +
        '</div>' +
        // Compliance note
        '<div id="_fasAutoNote" style="font-size:0.65rem;color:#455A64;margin-bottom:10px;padding:6px 8px;background:#F5F5F5;border-radius:4px"></div>' +
        // Buttons
        '<div style="display:flex;gap:8px;justify-content:flex-end">' +
        '<button onclick="document.getElementById(\'_fasAutoPopup\').remove();_autoFASArea=null;" style="padding:7px 14px;border:1px solid #ccc;border-radius:6px;background:#fff;cursor:pointer;font-size:0.8rem">Cancel</button>' +
        '<button onclick="previewAutoFASPlacement()" style="padding:7px 14px;border:1px solid #FF6F00;border-radius:6px;background:#FFF3E0;color:#E65100;cursor:pointer;font-size:0.8rem;font-weight:600">Preview</button>' +
        '<button onclick="executeAutoFASPlacement()" style="padding:7px 14px;border:none;border-radius:6px;background:linear-gradient(135deg,#D50000,#B71C1C);color:#fff;cursor:pointer;font-size:0.8rem;font-weight:700">\uD83D\uDD14 Place Detectors</button>' +
        '</div></div>';
    document.body.appendChild(pop);
    // Initial calc
    setTimeout(updateAutoFASCalc, 50);
}
function updateAutoFASCalc() {
    if (!_autoFASArea)
        return;
    var type = document.getElementById('_fasAutoType').value;
    var hazard = document.getElementById('_fasAutoHazard').value;
    var rule = FAS_COVERAGE_RULES[type];
    var haz = FAS_HAZARD_CLASSES[hazard];
    if (!rule || !haz)
        return;
    var maxSp = rule.maxSpacing * haz.spacingMult;
    var maxAr = rule.maxArea * (haz.spacingMult * haz.spacingMult);
    // Set defaults from rule
    document.getElementById('_fasAutoSX').value = Math.min(parseFloat(document.getElementById('_fasAutoSX').value), maxSp).toFixed(1);
    document.getElementById('_fasAutoSY').value = Math.min(parseFloat(document.getElementById('_fasAutoSY').value), maxSp).toFixed(1);
    document.getElementById('_fasAutoOff').value = (maxSp / 2).toFixed(1);
    // Set elevation based on type
    if (rule.type === 'Smoke')
        document.getElementById('_fasAutoElev').value = '2700';
    else if (rule.type === 'Heat')
        document.getElementById('_fasAutoElev').value = '2400';
    var sx = parseFloat(document.getElementById('_fasAutoSX').value) || maxSp;
    var sy = parseFloat(document.getElementById('_fasAutoSY').value) || maxSp;
    var off = parseFloat(document.getElementById('_fasAutoOff').value) || maxSp / 2;
    var pattern = document.getElementById('_fasAutoPattern').value;
    // Generate positions to count
    var positions = [];
    if (typeof generateSpkPositions === 'function') {
        positions = generateSpkPositions(_autoFASArea, sx, sy, off, pattern);
    }
    else {
        // Fallback manual grid
        var sxPx = sx * ppm, syPx = sy * ppm, offPx = off * ppm;
        for (var y = _autoFASArea.minY + offPx; y <= _autoFASArea.maxY - offPx; y += syPx) {
            for (var x = _autoFASArea.minX + offPx; x <= _autoFASArea.maxX - offPx; x += sxPx) {
                if (ptInPoly(x, y, _autoFASArea.pts))
                    positions.push({ x: x, y: y });
            }
        }
    }
    var count = positions.length;
    var actualCov = sx * sy;
    var minNeeded = Math.ceil(_autoFASArea.m2 / maxAr);
    var compliant = actualCov <= maxAr && sx <= maxSp && sy <= maxSp && count >= minNeeded;
    document.getElementById('_fasCalcCount').textContent = String(count);
    document.getElementById('_fasCalcCov').textContent = actualCov.toFixed(1) + ' m\u00B2';
    document.getElementById('_fasCalcMax').textContent = maxAr.toFixed(1) + ' m\u00B2';
    document.getElementById('_fasCalcMin').textContent = String(minNeeded);
    document.getElementById('_fasCalcStatus').textContent = compliant ? '\u2705 OK' : '\u274C Fail';
    document.getElementById('_fasCalcStatus').style.color = compliant ? '#2E7D32' : '#C62828';
    document.getElementById('_fasAutoNote').innerHTML = '<b>' + rule.code + '</b> | ' + rule.note + '<br>Max spacing: ' + rule.maxSpacing + 'm \u00D7 ' + haz.spacingMult + ' = <b>' + maxSp.toFixed(1) + 'm</b> | Max area/det: <b>' + maxAr.toFixed(1) + ' m\u00B2</b>';
}
function previewAutoFASPlacement() {
    if (!_autoFASArea)
        return;
    var sx = parseFloat(document.getElementById('_fasAutoSX').value) || 9;
    var sy = parseFloat(document.getElementById('_fasAutoSY').value) || 9;
    var off = parseFloat(document.getElementById('_fasAutoOff').value) || 4.5;
    var pattern = document.getElementById('_fasAutoPattern').value;
    var type = document.getElementById('_fasAutoType').value;
    var rule = FAS_COVERAGE_RULES[type];
    // Generate positions
    var positions = [];
    if (typeof generateSpkPositions === 'function') {
        positions = generateSpkPositions(_autoFASArea, sx, sy, off, pattern);
    }
    else {
        var sxPx = sx * ppm, syPx = sy * ppm, offPx = off * ppm;
        for (var y = _autoFASArea.minY + offPx; y <= _autoFASArea.maxY - offPx; y += syPx) {
            for (var x = _autoFASArea.minX + offPx; x <= _autoFASArea.maxX - offPx; x += sxPx) {
                if (ptInPoly(x, y, _autoFASArea.pts))
                    positions.push({ x: x, y: y });
            }
        }
    }
    // Fade popup
    var pop = document.getElementById('_fasAutoPopup');
    if (pop) {
        pop.style.opacity = '0.2';
        pop.style.pointerEvents = 'none';
    }
    // Draw preview
    draw();
    cx.save();
    cx.translate(panX, panY);
    cx.scale(zm, zm);
    var detCol = rule ? ({ Smoke: '#D50000', Heat: '#FF6F00', Beam: '#6A1B9A', Aspirating: '#00695C' }[rule.type] || '#D50000') : '#D50000';
    var halfSp = rule ? rule.halfSpace * ppm : sx / 2 * ppm;
    // Coverage circles
    cx.globalAlpha = 0.1;
    cx.fillStyle = detCol;
    positions.forEach(function (pos) { cx.beginPath(); cx.arc(pos.x, pos.y, halfSp, 0, Math.PI * 2); cx.fill(); });
    // Detector dots
    cx.globalAlpha = 0.9;
    cx.fillStyle = detCol;
    var numFsz = Math.max(2.5, 3.5 / zm);
    positions.forEach(function (pos, i) {
        cx.beginPath();
        cx.arc(pos.x, pos.y, Math.max(2, 3 / zm), 0, Math.PI * 2);
        cx.fill();
        cx.fillStyle = '#fff';
        cx.font = 'bold ' + fsPx(numFsz) + 'px Outfit';
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText(String(i + 1), pos.x, pos.y);
        cx.fillStyle = detCol;
    });
    // Summary text
    cx.globalAlpha = 1;
    cx.font = 'bold ' + fsPx(5) + 'px Outfit';
    cx.textAlign = 'center';
    cx.fillStyle = '#fff';
    cx.strokeStyle = detCol;
    cx.lineWidth = 3 / zm;
    var midX = (_autoFASArea.minX + _autoFASArea.maxX) / 2, midY = _autoFASArea.minY - 12 / zm;
    cx.strokeText(positions.length + '\u00D7 ' + (rule ? rule.type : 'FAS') + ' | ' + sx + '\u00D7' + sy + 'm ' + pattern, midX, midY);
    cx.fillStyle = detCol;
    cx.fillText(positions.length + '\u00D7 ' + (rule ? rule.type : 'FAS') + ' | ' + sx + '\u00D7' + sy + 'm ' + pattern, midX, midY);
    cx.restore();
    // Restore popup
    setTimeout(function () { if (pop) {
        pop.style.opacity = '1';
        pop.style.pointerEvents = 'auto';
    } }, 3000);
}
function executeAutoFASPlacement() {
    if (!_autoFASArea)
        return;
    var type = document.getElementById('_fasAutoType').value;
    var hazard = document.getElementById('_fasAutoHazard').value;
    var sx = parseFloat(document.getElementById('_fasAutoSX').value) || 9;
    var sy = parseFloat(document.getElementById('_fasAutoSY').value) || 9;
    var off = parseFloat(document.getElementById('_fasAutoOff').value) || 4.5;
    var pattern = document.getElementById('_fasAutoPattern').value;
    var elev = parseInt(document.getElementById('_fasAutoElev').value) || 2700;
    var rule = FAS_COVERAGE_RULES[type];
    var haz = FAS_HAZARD_CLASSES[hazard];
    // Compliance check
    if (rule && haz) {
        var maxSp = rule.maxSpacing * haz.spacingMult;
        var maxAr = rule.maxArea * (haz.spacingMult * haz.spacingMult);
        if (sx > maxSp || sy > maxSp) {
            if (!confirm('Spacing exceeds maximum (' + maxSp.toFixed(1) + 'm). Proceed anyway?'))
                return;
        }
    }
    // Generate positions
    var positions = [];
    if (typeof generateSpkPositions === 'function') {
        positions = generateSpkPositions(_autoFASArea, sx, sy, off, pattern);
    }
    else {
        var sxPx = sx * ppm, syPx = sy * ppm, offPx = off * ppm;
        for (var y = _autoFASArea.minY + offPx; y <= _autoFASArea.maxY - offPx; y += syPx) {
            for (var x = _autoFASArea.minX + offPx; x <= _autoFASArea.maxX - offPx; x += sxPx) {
                if (ptInPoly(x, y, _autoFASArea.pts))
                    positions.push({ x: x, y: y });
            }
        }
    }
    if (positions.length === 0) {
        alert('No positions found in area. Check spacing/offset.');
        return;
    }
    svU();
    var abbr = type.replace('FAS_', '').replace(/_/g, '');
    var actualCov = sx * sy;
    for (var i = 0; i < positions.length; i++) {
        var px = positions[i].x, py = positions[i].y;
        // Apply ceiling grid snap if active
        if (typeof _ceilGrid !== 'undefined' && _ceilGrid && typeof _ceilGridSnapEnabled !== 'undefined' && _ceilGridSnapEnabled && typeof ceilGridSnap === 'function') {
            var cgs = ceilGridSnap(px, py);
            px = cgs.x;
            py = cgs.y;
        }
        var dev = {
            id: _uid(),
            devType: type, cat: 'FAS', subcat: type,
            tag: abbr + '-' + String((typeof lvIdCounter !== 'undefined' ? lvIdCounter++ : i + 1)).padStart(3, '0'),
            x: px, y: py,
            elev: elev, elev_mm: elev,
            watts: rule ? 5 : 0, _angle: 0,
            _autoPlaced: true,
            _hazardClass: hazard,
            _covPerDet: actualCov.toFixed(1),
            _pattern: pattern,
            _spacingX: sx, _spacingY: sy,
            _areaId: _autoFASArea.area.id || null,
            _coverageCode: 'IS'
        };
        LV_DEVICES.push(dev);
        if (typeof ceilGridRegister === 'function' && typeof _ceilGrid !== 'undefined' && _ceilGrid)
            ceilGridRegister(dev.x, dev.y, dev.id, 'FAS:' + type, dev.tag);
    }
    // Tag the area
    if (_autoFASArea.area) {
        _autoFASArea.area._fasDetCount = positions.length;
        _autoFASArea.area._fasDetType = type;
        _autoFASArea.area._fasHazard = hazard;
    }
    // Clean up popup
    var pop = document.getElementById('_fasAutoPopup');
    if (pop)
        pop.remove();
    draw();
    document.getElementById('cMode').textContent = '\uD83D\uDD14 Placed ' + positions.length + '\u00D7 ' + type.replace('FAS_', '').replace(/_/g, ' ') + ' (' + pattern + ') \u2014 ' + sx + '\u00D7' + sy + 'm spacing, ' + hazard;
    // Auto-trigger compliance check
    _autoFASArea = null;
    if (typeof showFASCompliancePanel === 'function')
        setTimeout(showFASCompliancePanel, 400);
}
// ══════════════════════════════════════════════════════════════
// SAVE/LOAD HELPERS — Serialize LV loops for project save
// ══════════════════════════════════════════════════════════════
function getLVLoopsForSave() { return LV_LOOPS || []; }
function restoreLVLoops(data) { if (data && Array.isArray(data))
    LV_LOOPS = data; }
function getLVCounterForSave() { return _lvLoopCounter; }
function restoreLVCounter(val) { if (val)
    _lvLoopCounter = val; }
// ═══ FAS HAZARD POPUP UPDATE ═══
function _updateFASPopupHazard(hazKey, devType) {
    window._fasHazardClass = hazKey;
    var hc = FAS_HAZARD_CLASSES[hazKey];
    if (!hc)
        return;
    var rule = FAS_COVERAGE_RULES[devType];
    if (!rule)
        return;
    var adjArea = (rule.maxArea * hc.spacingMult).toFixed(1);
    var adjSp = (rule.maxSpacing * hc.spacingMult).toFixed(2);
    var adjR = Math.sqrt(parseFloat(adjArea) / Math.PI).toFixed(2);
    var banner = document.getElementById('fasHazardBanner');
    if (banner) {
        var title = banner.querySelector('span');
        if (title) {
            title.textContent = '\uD83D\uDD14 ' + hc.name;
            title.style.color = '#E65100';
        }
        var e1 = document.getElementById('fasAdjArea');
        if (e1)
            e1.textContent = adjArea;
        var e2 = document.getElementById('fasAdjSp');
        if (e2)
            e2.textContent = adjSp;
        var e3 = document.getElementById('fasAdjR');
        if (e3)
            e3.textContent = adjR;
        var e4 = document.getElementById('fasMult');
        if (e4)
            e4.textContent = hc.spacingMult;
    }
    draw();
}
console.log('\u2705 lv-fas.js loaded — FAS Coverage (NBC 2016/NFPA 72/IS 2189) + LV Auto-Loop + Smoke Overlay');
//# sourceMappingURL=lv-fas.js.map