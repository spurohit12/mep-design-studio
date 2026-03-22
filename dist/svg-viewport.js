// ═══ SVG VIEWPORT ENGINE — MEP Design Studio V9.30 ═══
// Manages live SVG rendering viewport for engineering-quality output
// Reuses SVG generators from svg-export.js for live rendering
// Canvas kept as transparent overlay for interactive previews
//
// COORDINATE SYSTEM (V9.30 fix + HiDPI DPR support):
// Canvas transform: cx.setTransform(_dpr,...) then translate(panX,panY) + scale(zm,zm)
//   - panX, panY are in CSS/LOGICAL pixels (_cvLogW/_cvLogH units)
//   - A world point (wx, wy) appears at logical pixel (panX + wx*zm, panY + wy*zm)
//   - gP(e) maps CSS client coords directly to world (no sx/sy scaling)
//
// SVG viewBox must use _cvLogW/_cvLogH (logical canvas resolution), NOT
// cv.width/cv.height (physical pixels which include DPR scaling).
// SVG element dimensions must match the canvas CSS display size exactly.
var svgVp = null; // The <svg id="svgVp"> element
var _svgMode = true; // Master toggle: true=SVG rendering, false=canvas fallback
// _svgDirty defined in core.ts
var _svgViewBox = { x: 0, y: 0, w: 1400, h: 750 };
var _svgLayers = ['grid', 'bg', 'arch', 'zones', 'areas', 'plumb', 'fire', 'hvac', 'elec', 'fas', 'gas', 'annot'];
// ═══ INITIALIZATION ═══
function initSvgViewport() {
    var wrap = document.getElementById('cvWrap');
    if (!wrap || !cv)
        return;
    // Create SVG element
    svgVp = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgVp.id = 'svgVp';
    svgVp.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    // V9.30: Prevent SVG from scaling/centering viewBox content — must map 1:1 with canvas
    svgVp.setAttribute('preserveAspectRatio', 'none');
    // V9.30: SVG dimensions must match canvas CSS display size exactly
    // Use canvas bounding rect (CSS pixels) for SVG element dimensions
    var r = cv.getBoundingClientRect();
    var cssW = r.width > 0 ? r.width : _cvLogW;
    var cssH = r.height > 0 ? r.height : _cvLogH;
    svgVp.style.cssText = 'position:absolute;top:0;left:0;z-index:-1;pointer-events:none;' +
        'width:' + cssW + 'px;height:' + cssH + 'px;';
    // Default style for SVG elements
    var style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    style.textContent = 'text{font-family:"JetBrains Mono","Courier New",monospace}' +
        'line,polyline,polygon,path,circle,rect,ellipse{stroke-linecap:round;stroke-linejoin:round}';
    svgVp.appendChild(style);
    // Create layer groups (in draw order)
    _svgLayers.forEach(function (lid) {
        var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.id = 'lyr-' + lid;
        svgVp.appendChild(g);
    });
    // Insert SVG BEFORE canvas in DOM — SVG is behind, canvas stays in normal flow
    wrap.style.position = 'relative';
    wrap.insertBefore(svgVp, cv);
    // SVG is absolutely positioned BEHIND the canvas (z-index:1)
    // Canvas stays in normal document flow — do NOT set position:absolute
    // This preserves correct getBoundingClientRect() for coordinate mapping
    cv.style.position = '';
    cv.style.top = '';
    cv.style.left = '';
    cv.style.zIndex = '';
    // Canvas keeps pointer-events (existing mouse handlers stay)
    // Initial viewBox
    updateSvgViewBox();
    // Mark all layers dirty for first render
    _svgDirty = {};
    _svgLayers.forEach(function (l) { _svgDirty[l] = true; });
    console.log('SVG Viewport initialized — V9.30: Fixed coordinate mapping (cv.width-based viewBox)');
}
// ═══ VIEWBOX UPDATE (called during pan/zoom) ═══
// V9.30 FIX + HiDPI: Uses _cvLogW/_cvLogH (logical resolution) for viewBox
// panX, panY are in logical/CSS pixel units
// Canvas transform: setTransform(_dpr,...) then translate(panX,panY) + scale(zm)
// Visible world area: from (-panX/zm) with width (_cvLogW/zm)
function updateSvgViewBox() {
    if (!svgVp)
        return;
    // Use logical canvas resolution for viewBox (matches panX/panY coordinate space)
    var w = _cvLogW / zm;
    var h = _cvLogH / zm;
    var x = -panX / zm;
    var y = -panY / zm;
    _svgViewBox = { x: x, y: y, w: w, h: h };
    svgVp.setAttribute('viewBox', x.toFixed(2) + ' ' + y.toFixed(2) + ' ' + w.toFixed(2) + ' ' + h.toFixed(2));
    // V9.30: Sync SVG element CSS size with canvas CSS size (handles resize/layout changes)
    var r = cv.getBoundingClientRect();
    var cssW = r.width > 0 ? r.width : _cvLogW;
    var cssH = r.height > 0 ? r.height : _cvLogH;
    svgVp.style.width = cssW + 'px';
    svgVp.style.height = cssH + 'px';
}
// ═══ LAYER REBUILD ═══
function rebuildSvgLayer(layerId, svgContent) {
    var g = document.getElementById('lyr-' + layerId);
    if (!g)
        return;
    g.innerHTML = svgContent || '';
}
// ═══ MARK LAYER DIRTY ═══
function markSvgDirty(layer) {
    if (_svgDirty)
        _svgDirty[layer] = true;
}
// ═══ SELECTIVE REDRAW — only rebuild dirty layers ═══
function svgRedraw() {
    if (!_svgMode)
        return;
    // Auto-init on first call if not yet initialized
    if (!svgVp && cv && document.getElementById('cvWrap')) {
        initSvgViewport();
    }
    if (!svgVp)
        return;
    // Phase 1: Electrical
    if (_svgDirty.elec) {
        if (typeof svgElectricalElements === 'function') {
            rebuildSvgLayer('elec', svgElectricalElements());
        }
        _svgDirty.elec = false;
    }
    // Future Phase 2: Plumbing + Fire
    // if(_svgDirty.plumb){ rebuildSvgLayer('plumb', svgPlumbingContent()); _svgDirty.plumb=false; }
    // Future Phase 3: HVAC
    // if(_svgDirty.hvac){ rebuildSvgLayer('hvac', svgHvacContent()); _svgDirty.hvac=false; }
    // Sync viewBox
    updateSvgViewBox();
}
//# sourceMappingURL=svg-viewport.js.map