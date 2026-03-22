// ╔══════════════════════════════════════════════════════════════════════╗
// ║  PDF LAYOUT BUILDER V2 — "Exploded PDF" Vector Selection          ║
// ║  Extract vector lines from PDF, click-select → build ARCH_WALLS   ║
// ║  MEP Design Studio V9.22 — MAARS TECH ENGINEERS                   ║
// ╚══════════════════════════════════════════════════════════════════════╝
// ─── GLOBAL STATE ───
if (typeof PL_MODE === 'undefined')
    var PL_MODE = false;
if (typeof PL_STEP === 'undefined')
    var PL_STEP = 0; // 1=Extract, 2=Select+Classify, 3=Configure, 4=Done
if (typeof PL_VECTORS === 'undefined')
    var PL_VECTORS = []; // Extracted PDF vector line segments
if (typeof PL_WALLS === 'undefined')
    var PL_WALLS = []; // Paired/classified walls for rebuild
if (typeof PL_MARKERS === 'undefined')
    var PL_MARKERS = []; // Split markers
if (typeof PL_OUTLINE === 'undefined')
    var PL_OUTLINE = null; // Boundary polygon
if (typeof PL_EDIT_TOOL === 'undefined')
    var PL_EDIT_TOOL = 'select';
if (typeof PL_BOXSEL === 'undefined')
    var PL_BOXSEL = null; // {p1:{x,y}} during 2-click box select
if (typeof PL_ADD_PT === 'undefined')
    var PL_ADD_PT = null;
if (typeof PL_TYPE_MAP === 'undefined')
    var PL_TYPE_MAP = {};
if (typeof PL_REGION === 'undefined')
    var PL_REGION = null;
if (typeof PL_REGION_PICKING === 'undefined')
    var PL_REGION_PICKING = false;
if (typeof PL_REGION_PT1 === 'undefined')
    var PL_REGION_PT1 = null;
if (typeof PL_HOVER_VEC === 'undefined')
    var PL_HOVER_VEC = null; // hovered vector id
if (typeof PL_MOUSE === 'undefined')
    var PL_MOUSE = null; // current mouse world pos
if (typeof PL_CONFIG === 'undefined')
    var PL_CONFIG = {
        minLenMm: 200, orientFilter: 'all', mergeGap: 3,
        wallThkRange: [50, 400], mode: 'vector'
    };
// V1 pixel fallback config
if (typeof PL_PIX_CONFIG === 'undefined')
    var PL_PIX_CONFIG = {
        threshold: 128, minLineLen: 20, lineGap: 5,
        wallThkRange: [6, 40], resolution: 2, colorFilter: 'dark'
    };
var _plCounter = 1;
// ═══════════════════════════════════════════════════════════════
// WIZARD UI + OPEN/CLOSE/STEP
// ═══════════════════════════════════════════════════════════════
function openPdfLayout() {
    if (!bgImgObj) {
        toast('Import a PDF first (Use Import PDF button)', 'warn');
        return;
    }
    if (ppm <= 1 || ppm === 50) {
        toast('Set scale first — click Scale button, measure a known distance', 'warn');
        return;
    }
    if (typeof cancelAllModes === 'function')
        cancelAllModes();
    PL_MODE = true;
    PL_STEP = 1;
    PL_VECTORS = [];
    PL_WALLS = [];
    PL_MARKERS = [];
    PL_OUTLINE = null;
    PL_EDIT_TOOL = 'select';
    PL_ADD_PT = null;
    PL_BOXSEL = null;
    PL_TYPE_MAP = {};
    PL_REGION = null;
    PL_REGION_PICKING = false;
    PL_REGION_PT1 = null;
    PL_HOVER_VEC = null;
    PL_MOUSE = null;
    _plCounter = 1;
    PL_CONFIG.mode = bgPdfData ? 'vector' : 'pixel';
    var p = document.getElementById('plPanel');
    if (p)
        p.style.display = 'block';
    plRenderStep(1);
    draw();
    toast('PDF Layout Builder — Step 1: ' + (PL_CONFIG.mode === 'vector' ? 'Extract vectors from PDF' : 'Configure pixel detection'), 'ok');
}
function closePdfLayout() {
    PL_MODE = false;
    PL_STEP = 0;
    PL_VECTORS = [];
    PL_WALLS = [];
    PL_MARKERS = [];
    PL_OUTLINE = null;
    PL_ADD_PT = null;
    PL_BOXSEL = null;
    PL_REGION = null;
    PL_REGION_PICKING = false;
    PL_REGION_PT1 = null;
    PL_HOVER_VEC = null;
    PL_MOUSE = null;
    var p = document.getElementById('plPanel');
    if (p)
        p.style.display = 'none';
    draw();
}
function plNextStep() {
    if (PL_STEP === 1) {
        if (PL_CONFIG.mode === 'vector' && PL_VECTORS.length === 0) {
            toast('Extract vectors first', 'warn');
            return;
        }
        if (PL_CONFIG.mode === 'pixel' && PL_WALLS.length === 0) {
            toast('Run detection first', 'warn');
            return;
        }
        PL_STEP = 2;
    }
    else if (PL_STEP === 2) {
        if (PL_WALLS.length === 0) {
            toast('Generate walls first — select lines and click Auto-Pair', 'warn');
            return;
        }
        PL_STEP = 3;
    }
    else if (PL_STEP === 3) {
        plRebuild();
        return;
    }
    else if (PL_STEP === 4) {
        closePdfLayout();
        return;
    }
    plRenderStep(PL_STEP);
}
function plPrevStep() {
    if (PL_STEP > 1)
        PL_STEP--;
    plRenderStep(PL_STEP);
}
function plRenderStep(n) {
    PL_STEP = n;
    var el = document.getElementById('plStepLabel');
    if (el)
        el.textContent = 'Step ' + n + ' of 4';
    var pb = document.getElementById('plBtnPrev');
    if (pb)
        pb.style.display = n > 1 ? 'inline-block' : 'none';
    var nb = document.getElementById('plBtnNext');
    if (nb) {
        if (n === 3)
            nb.textContent = 'Rebuild Layout';
        else if (n === 4)
            nb.textContent = 'Close & Finish';
        else
            nb.textContent = 'Next';
    }
    var c = document.getElementById('plWizardContent');
    if (!c)
        return;
    switch (n) {
        case 1:
            plStep1_Render(c);
            break;
        case 2:
            plStep2_Render(c);
            break;
        case 3:
            plStep3_Render(c);
            break;
        case 4:
            plStep4_Render(c);
            break;
    }
}
// ═══════════════════════════════════════════════════════════════
// STEP 1: EXTRACT & FILTER
// ═══════════════════════════════════════════════════════════════
function plStep1_Render(c) {
    var h = '<div style="font-weight:700;font-size:.82rem;color:#1565C0;margin-bottom:8px;">Extract Layout</div>';
    // Mode toggle
    h += '<div style="display:flex;gap:4px;margin-bottom:8px;">';
    h += '<button onclick="PL_CONFIG.mode=\'vector\';plStep1_Render(document.getElementById(\'plWizardContent\'))" style="flex:1;padding:6px;border:2px solid ' + (PL_CONFIG.mode === 'vector' ? '#1565C0' : '#ccc') + ';background:' + (PL_CONFIG.mode === 'vector' ? '#E3F2FD' : '#fff') + ';border-radius:4px;font-size:.68rem;font-weight:' + (PL_CONFIG.mode === 'vector' ? '700' : '400') + ';cursor:pointer;color:' + (PL_CONFIG.mode === 'vector' ? '#0D47A1' : '#666') + ';">Vector Mode' + (bgPdfData ? '' : ' (N/A)') + '</button>';
    h += '<button onclick="PL_CONFIG.mode=\'pixel\';plStep1_Render(document.getElementById(\'plWizardContent\'))" style="flex:1;padding:6px;border:2px solid ' + (PL_CONFIG.mode === 'pixel' ? '#E65100' : '#ccc') + ';background:' + (PL_CONFIG.mode === 'pixel' ? '#FFF3E0' : '#fff') + ';border-radius:4px;font-size:.68rem;font-weight:' + (PL_CONFIG.mode === 'pixel' ? '700' : '400') + ';cursor:pointer;color:' + (PL_CONFIG.mode === 'pixel' ? '#E65100' : '#666') + ';">Pixel Mode</button>';
    h += '</div>';
    // PDF info
    h += '<div style="background:#E3F2FD;border-radius:6px;padding:8px 10px;margin-bottom:8px;font-size:.68rem;color:#0D47A1;">';
    h += 'PDF: ' + bgOrigW + ' \u00D7 ' + bgOrigH + 'px | Scale: ' + ppm.toFixed(1) + ' px/m';
    if (!bgPdfData)
        h += ' | <span style="color:#C62828;">No PDF data — re-import for vector mode</span>';
    h += '</div>';
    if (PL_CONFIG.mode === 'vector') {
        // Vector mode settings
        h += '<div style="margin-bottom:6px;"><label style="font-size:.68rem;color:#555;">Min Line Length (mm)</label>';
        h += '<input type="number" id="plMinLen" value="' + PL_CONFIG.minLenMm + '" min="10" step="50" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
        h += '<div style="margin-bottom:6px;"><label style="font-size:.68rem;color:#555;">Orientation Filter</label>';
        h += '<select id="plOrient" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.72rem;">';
        h += '<option value="all"' + (PL_CONFIG.orientFilter === 'all' ? ' selected' : '') + '>All Lines</option>';
        h += '<option value="hv"' + (PL_CONFIG.orientFilter === 'hv' ? ' selected' : '') + '>H+V Only (recommended for floor plans)</option></select></div>';
        h += '<div style="margin-bottom:8px;"><label style="font-size:.68rem;color:#555;">Merge Gap (px)</label>';
        h += '<input type="number" id="plMergeGap" value="' + PL_CONFIG.mergeGap + '" min="0" max="20" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
        // Progress
        h += '<div id="plProgress" style="display:none;margin-bottom:8px;">';
        h += '<div style="background:#E0E0E0;border-radius:4px;height:8px;overflow:hidden;"><div id="plProgressBar" style="background:#1565C0;height:100%;width:0%;transition:width 0.2s;"></div></div>';
        h += '<div id="plProgressText" style="font-size:.65rem;color:#666;margin-top:2px;">Extracting...</div></div>';
        // Extract button
        h += '<button onclick="plExtractVectors()" style="width:100%;padding:10px;background:linear-gradient(135deg,#1565C0,#0D47A1);color:#fff;border:none;border-radius:6px;font-weight:700;font-size:.8rem;cursor:pointer;">';
        h += '\uD83D\uDD0D Extract Vectors from PDF</button>';
        if (PL_VECTORS.length > 0) {
            var hCnt = 0, vCnt = 0, dCnt = 0;
            PL_VECTORS.forEach(function (v) { if (v.orient === 'H')
                hCnt++;
            else if (v.orient === 'V')
                vCnt++;
            else
                dCnt++; });
            h += '<div style="margin-top:8px;background:#E8F5E9;border-radius:5px;padding:8px;font-size:.7rem;color:#2E7D32;">';
            h += 'Found <b>' + PL_VECTORS.length + '</b> vector lines: <b>' + hCnt + '</b> H, <b>' + vCnt + '</b> V, <b>' + dCnt + '</b> diagonal</div>';
        }
    }
    else {
        // Pixel mode (V1 fallback)
        _plPixelStep1(h, c);
        return;
    }
    c.innerHTML = h;
}
// ═══════════════════════════════════════════════════════════════
// VECTOR EXTRACTION ENGINE
// ═══════════════════════════════════════════════════════════════
function _plGetFitScale() {
    var cw = _cvLogW, ch = _cvLogH;
    if (bgFit === 'fit')
        return Math.min(cw / bgOrigW, ch / bgOrigH);
    if (bgFit === 'fitW')
        return cw / bgOrigW;
    if (bgFit === 'fitH')
        return ch / bgOrigH;
    if (bgFit === 'stretch')
        return { sx: cw / bgOrigW, sy: ch / bgOrigH };
    return 1;
}
function plExtractVectors() {
    if (!bgPdfData) {
        toast('No PDF data available — re-import the PDF file', 'warn');
        return;
    }
    // Read config
    var mlEl = document.getElementById('plMinLen');
    if (mlEl)
        PL_CONFIG.minLenMm = parseInt(mlEl.value) || 200;
    var orEl = document.getElementById('plOrient');
    if (orEl)
        PL_CONFIG.orientFilter = orEl.value;
    var mgEl = document.getElementById('plMergeGap');
    if (mgEl)
        PL_CONFIG.mergeGap = parseInt(mgEl.value) || 3;
    var prog = document.getElementById('plProgress');
    if (prog)
        prog.style.display = 'block';
    _plSetProgress(0, 'Loading PDF document...');
    var fitS = _plGetFitScale();
    var fitScale = typeof fitS === 'object' ? fitS.sx : fitS; // Use X scale for uniform transform
    pdfjsLib.getDocument(bgPdfData).promise.then(function (pdf) {
        _plSetProgress(10, 'Getting page 1...');
        return pdf.getPage(1);
    }).then(function (page) {
        _plSetProgress(20, 'Getting operator list...');
        var viewport = page.getViewport({ scale: 2 }); // Must match hPdf render scale
        return page.getOperatorList().then(function (opList) {
            return { opList: opList, viewport: viewport };
        });
    }).then(function (data) {
        _plSetProgress(40, 'Extracting vector paths...');
        setTimeout(function () {
            var vectors = _plProcessOperatorList(data.opList, data.viewport, fitScale);
            _plSetProgress(70, 'Filtering & merging...');
            setTimeout(function () {
                // Filter by min length
                var minLenPx = PL_CONFIG.minLenMm / 1000 * ppm;
                vectors = vectors.filter(function (v) { return v.lenPx >= minLenPx; });
                // Classify orientation
                vectors.forEach(function (v) { v.orient = _plGetOrient(v); });
                // Filter by orientation
                if (PL_CONFIG.orientFilter === 'hv') {
                    vectors = vectors.filter(function (v) { return v.orient === 'H' || v.orient === 'V'; });
                }
                // Merge collinear
                vectors = _plMergeCollinear(vectors, PL_CONFIG.mergeGap);
                // Assign IDs and compute lengths
                var id = Date.now();
                vectors.forEach(function (v, i) {
                    v.id = id + i;
                    var dx = v.p2.x - v.p1.x, dy = v.p2.y - v.p1.y;
                    v.lenPx = Math.sqrt(dx * dx + dy * dy);
                    v.lenM = v.lenPx / ppm;
                    v.selected = false;
                    v.classType = null;
                    v.group = null;
                    v.visible = true;
                });
                PL_VECTORS = vectors;
                _plSetProgress(100, 'Done — ' + PL_VECTORS.length + ' vectors extracted');
                draw();
                toast('Extracted ' + PL_VECTORS.length + ' vector lines from PDF', 'ok');
                plStep1_Render(document.getElementById('plWizardContent'));
            }, 20);
        }, 20);
    }).catch(function (err) {
        toast('Vector extraction failed: ' + err.message, 'err');
        _plSetProgress(0, 'Error: ' + err.message);
        console.error('plExtractVectors error:', err);
    });
}
function _plSetProgress(pct, txt) {
    var bar = document.getElementById('plProgressBar');
    if (bar)
        bar.style.width = pct + '%';
    var t = document.getElementById('plProgressText');
    if (t)
        t.textContent = txt;
}
function _plProcessOperatorList(opList, viewport, fitScale) {
    var OPS = pdfjsLib.OPS;
    var vpTransform = viewport.transform; // [a,b,c,d,e,f]
    var ctm = vpTransform.slice();
    var ctmStack = [];
    var lineWidth = 1;
    var currentPath = [];
    var vectors = [];
    for (var i = 0; i < opList.fnArray.length; i++) {
        var fn = opList.fnArray[i];
        var args = opList.argsArray[i];
        if (fn === OPS.save) {
            ctmStack.push(ctm.slice());
        }
        else if (fn === OPS.restore) {
            ctm = ctmStack.length ? ctmStack.pop() : vpTransform.slice();
        }
        else if (fn === OPS.transform) {
            ctm = _plMultiplyMatrix(ctm, [args[0], args[1], args[2], args[3], args[4], args[5]]);
        }
        else if (fn === OPS.setLineWidth) {
            lineWidth = args[0];
        }
        else if (fn === OPS.moveTo) {
            currentPath.push({ op: 'M', x: args[0], y: args[1] });
        }
        else if (fn === OPS.lineTo) {
            currentPath.push({ op: 'L', x: args[0], y: args[1] });
        }
        else if (fn === OPS.rectangle) {
            // Rectangle: x, y, w, h → 4 lines
            var rx = args[0], ry = args[1], rw = args[2], rh = args[3];
            currentPath.push({ op: 'M', x: rx, y: ry });
            currentPath.push({ op: 'L', x: rx + rw, y: ry });
            currentPath.push({ op: 'L', x: rx + rw, y: ry + rh });
            currentPath.push({ op: 'L', x: rx, y: ry + rh });
            currentPath.push({ op: 'Z' });
        }
        else if (fn === OPS.closePath) {
            currentPath.push({ op: 'Z' });
        }
        else if (fn === OPS.constructPath) {
            // Batched path operations: args[0]=sub-op array, args[1]=flat coords, args[2..5]=bounds
            _plUnpackConstructPath(args, currentPath, OPS);
        }
        else if (fn === OPS.stroke || fn === OPS.closeStroke || fn === OPS.fillStroke || fn === OPS.eoFillStroke) {
            _plFlushPath(currentPath, ctm, lineWidth, fitScale, vectors);
            currentPath = [];
        }
        else if (fn === OPS.fill || fn === OPS.eoFill) {
            _plFlushFilledPath(currentPath, ctm, fitScale, vectors);
            currentPath = [];
        }
        else if (fn === OPS.endPath) {
            currentPath = [];
        }
        // Ignore: curveTo, setStrokeColor, text ops, image ops, etc.
    }
    return vectors;
}
function _plUnpackConstructPath(args, path, OPS) {
    var ops = args[0]; // Array of sub-operation IDs
    var coords = args[1]; // Flat array of coordinates
    var ci = 0; // Coordinate index
    for (var i = 0; i < ops.length; i++) {
        var op = ops[i];
        if (op === OPS.moveTo) {
            path.push({ op: 'M', x: coords[ci], y: coords[ci + 1] });
            ci += 2;
        }
        else if (op === OPS.lineTo) {
            path.push({ op: 'L', x: coords[ci], y: coords[ci + 1] });
            ci += 2;
        }
        else if (op === OPS.curveTo) {
            // Skip cubic bezier — 3 control points = 6 coords
            ci += 6;
        }
        else if (op === OPS.curveTo2) {
            ci += 4;
        }
        else if (op === OPS.curveTo3) {
            ci += 4;
        }
        else if (op === OPS.closePath) {
            path.push({ op: 'Z' });
        }
        else if (op === OPS.rectangle) {
            var rx = coords[ci], ry = coords[ci + 1], rw = coords[ci + 2], rh = coords[ci + 3];
            path.push({ op: 'M', x: rx, y: ry });
            path.push({ op: 'L', x: rx + rw, y: ry });
            path.push({ op: 'L', x: rx + rw, y: ry + rh });
            path.push({ op: 'L', x: rx, y: ry + rh });
            path.push({ op: 'Z' });
            ci += 4;
        }
    }
}
function _plFlushPath(path, ctm, strokeW, fitScale, out) {
    if (path.length < 2)
        return;
    var lastM = null;
    var lastPt = null;
    var worldStrokeW = strokeW * Math.abs(ctm[0]) * fitScale;
    for (var i = 0; i < path.length; i++) {
        var cmd = path[i];
        if (cmd.op === 'M') {
            lastM = _plTransformPt(ctm, cmd.x, cmd.y, fitScale);
            lastPt = lastM;
        }
        else if (cmd.op === 'L' && lastPt) {
            var pt = _plTransformPt(ctm, cmd.x, cmd.y, fitScale);
            var dx = pt.x - lastPt.x, dy = pt.y - lastPt.y;
            var len = Math.sqrt(dx * dx + dy * dy);
            if (len > 0.5) { // Skip degenerate segments
                out.push({ p1: { x: lastPt.x, y: lastPt.y }, p2: { x: pt.x, y: pt.y }, lenPx: len, lenM: 0, strokeW: worldStrokeW, orient: 'D', selected: false, classType: null, group: null, visible: true });
            }
            lastPt = pt;
        }
        else if (cmd.op === 'Z' && lastM && lastPt) {
            var dx2 = lastM.x - lastPt.x, dy2 = lastM.y - lastPt.y;
            var len2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
            if (len2 > 0.5) {
                out.push({ p1: { x: lastPt.x, y: lastPt.y }, p2: { x: lastM.x, y: lastM.y }, lenPx: len2, lenM: 0, strokeW: worldStrokeW, orient: 'D', selected: false, classType: null, group: null, visible: true });
            }
            lastPt = lastM;
        }
    }
}
function _plFlushFilledPath(path, ctm, fitScale, out) {
    // Extract filled rectangles as potential solid walls (thick fill = wall)
    if (path.length < 4)
        return;
    var lastM = null;
    var lastPt = null;
    for (var i = 0; i < path.length; i++) {
        var cmd = path[i];
        if (cmd.op === 'M') {
            lastM = _plTransformPt(ctm, cmd.x, cmd.y, fitScale);
            lastPt = lastM;
        }
        else if (cmd.op === 'L' && lastPt) {
            var pt = _plTransformPt(ctm, cmd.x, cmd.y, fitScale);
            var dx = pt.x - lastPt.x, dy = pt.y - lastPt.y;
            var len = Math.sqrt(dx * dx + dy * dy);
            if (len > 0.5) {
                out.push({ p1: { x: lastPt.x, y: lastPt.y }, p2: { x: pt.x, y: pt.y }, lenPx: len, lenM: 0, strokeW: 1, orient: 'D', selected: false, classType: null, group: null, visible: true });
            }
            lastPt = pt;
        }
        else if (cmd.op === 'Z' && lastM && lastPt) {
            var dx2 = lastM.x - lastPt.x, dy2 = lastM.y - lastPt.y;
            var len2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
            if (len2 > 0.5) {
                out.push({ p1: { x: lastPt.x, y: lastPt.y }, p2: { x: lastM.x, y: lastM.y }, lenPx: len2, lenM: 0, strokeW: 1, orient: 'D', selected: false, classType: null, group: null, visible: true });
            }
            lastPt = lastM;
        }
    }
}
function _plTransformPt(ctm, x, y, fitScale) {
    // CTM includes viewport transform, output = viewport pixels
    var vpx = ctm[0] * x + ctm[2] * y + ctm[4];
    var vpy = ctm[1] * x + ctm[3] * y + ctm[5];
    // fitScale converts viewport pixels → world coords
    return { x: vpx * fitScale, y: vpy * fitScale };
}
function _plMultiplyMatrix(a, b) {
    // Multiply two 3x3 matrices in [a,b,c,d,e,f] format
    // [a0 a2 a4]   [b0 b2 b4]
    // [a1 a3 a5] × [b1 b3 b5]
    // [ 0  0  1]   [ 0  0  1]
    return [
        a[0] * b[0] + a[2] * b[1],
        a[1] * b[0] + a[3] * b[1],
        a[0] * b[2] + a[2] * b[3],
        a[1] * b[2] + a[3] * b[3],
        a[0] * b[4] + a[2] * b[5] + a[4],
        a[1] * b[4] + a[3] * b[5] + a[5]
    ];
}
function _plGetOrient(v) {
    var dx = Math.abs(v.p2.x - v.p1.x), dy = Math.abs(v.p2.y - v.p1.y);
    if (dx < 0.001 && dy < 0.001)
        return 'D';
    var angle = Math.atan2(dy, dx) * 180 / Math.PI;
    if (angle < 5)
        return 'H';
    if (angle > 85)
        return 'V';
    return 'D';
}
function _plMergeCollinear(vectors, gap) {
    if (gap <= 0)
        return vectors;
    var gapPx = gap;
    // Separate by orientation
    var hVecs = [], vVecs = [], dVecs = [];
    vectors.forEach(function (v) {
        if (v.orient === 'H')
            hVecs.push(v);
        else if (v.orient === 'V')
            vVecs.push(v);
        else
            dVecs.push(v);
    });
    // Merge H: same Y (within tolerance), overlapping X ranges
    hVecs.sort(function (a, b) {
        var ay = Math.round((a.p1.y + a.p2.y) / 2);
        var by = Math.round((b.p1.y + b.p2.y) / 2);
        return ay - by || Math.min(a.p1.x, a.p2.x) - Math.min(b.p1.x, b.p2.x);
    });
    var mh = [];
    for (var i = 0; i < hVecs.length; i++) {
        var cur = { p1: { x: Math.min(hVecs[i].p1.x, hVecs[i].p2.x), y: (hVecs[i].p1.y + hVecs[i].p2.y) / 2 },
            p2: { x: Math.max(hVecs[i].p1.x, hVecs[i].p2.x), y: (hVecs[i].p1.y + hVecs[i].p2.y) / 2 },
            strokeW: hVecs[i].strokeW, orient: 'H' };
        while (i + 1 < hVecs.length) {
            var ny = (hVecs[i + 1].p1.y + hVecs[i + 1].p2.y) / 2;
            if (Math.abs(ny - cur.p1.y) > gapPx)
                break;
            var nx1 = Math.min(hVecs[i + 1].p1.x, hVecs[i + 1].p2.x);
            if (nx1 > cur.p2.x + gapPx)
                break;
            cur.p2.x = Math.max(cur.p2.x, Math.max(hVecs[i + 1].p1.x, hVecs[i + 1].p2.x));
            cur.strokeW = Math.max(cur.strokeW, hVecs[i + 1].strokeW);
            i++;
        }
        var dx = cur.p2.x - cur.p1.x;
        cur.lenPx = Math.abs(dx);
        cur.lenM = 0;
        mh.push(cur);
    }
    // Merge V: same X, overlapping Y
    vVecs.sort(function (a, b) {
        var ax = Math.round((a.p1.x + a.p2.x) / 2);
        var bx = Math.round((b.p1.x + b.p2.x) / 2);
        return ax - bx || Math.min(a.p1.y, a.p2.y) - Math.min(b.p1.y, b.p2.y);
    });
    var mv = [];
    for (var j = 0; j < vVecs.length; j++) {
        var curV = { p1: { x: (vVecs[j].p1.x + vVecs[j].p2.x) / 2, y: Math.min(vVecs[j].p1.y, vVecs[j].p2.y) },
            p2: { x: (vVecs[j].p1.x + vVecs[j].p2.x) / 2, y: Math.max(vVecs[j].p1.y, vVecs[j].p2.y) },
            strokeW: vVecs[j].strokeW, orient: 'V' };
        while (j + 1 < vVecs.length) {
            var nx2 = (vVecs[j + 1].p1.x + vVecs[j + 1].p2.x) / 2;
            if (Math.abs(nx2 - curV.p1.x) > gapPx)
                break;
            var ny1 = Math.min(vVecs[j + 1].p1.y, vVecs[j + 1].p2.y);
            if (ny1 > curV.p2.y + gapPx)
                break;
            curV.p2.y = Math.max(curV.p2.y, Math.max(vVecs[j + 1].p1.y, vVecs[j + 1].p2.y));
            curV.strokeW = Math.max(curV.strokeW, vVecs[j + 1].strokeW);
            j++;
        }
        curV.lenPx = Math.abs(curV.p2.y - curV.p1.y);
        curV.lenM = 0;
        mv.push(curV);
    }
    return mh.concat(mv).concat(dVecs);
}
// ═══════════════════════════════════════════════════════════════
// PREVIEW RENDERING
// ═══════════════════════════════════════════════════════════════
function drawPdfLayoutPreview() {
    if (!PL_MODE)
        return;
    // Draw region rectangle (Step 1 region picking)
    if (PL_REGION || PL_REGION_PICKING) {
        cx.save();
        if (PL_REGION) {
            cx.strokeStyle = '#F57F17';
            cx.lineWidth = 2 / zm;
            cx.setLineDash([6 / zm, 4 / zm]);
            cx.strokeRect(PL_REGION.x1, PL_REGION.y1, PL_REGION.x2 - PL_REGION.x1, PL_REGION.y2 - PL_REGION.y1);
            cx.setLineDash([]);
        }
        if (PL_REGION_PICKING && PL_REGION_PT1) {
            cx.fillStyle = '#F57F17';
            cx.globalAlpha = 0.8;
            cx.beginPath();
            cx.arc(PL_REGION_PT1.x, PL_REGION_PT1.y, 6 / zm, 0, Math.PI * 2);
            cx.fill();
            cx.strokeStyle = '#fff';
            cx.lineWidth = 2 / zm;
            cx.stroke();
            cx.globalAlpha = 1;
        }
        cx.restore();
    }
    // Draw extracted vectors (Step 1-2)
    if (PL_VECTORS.length > 0 && PL_STEP <= 2) {
        var lw = 1 / zm;
        PL_VECTORS.forEach(function (v) {
            if (!v.visible)
                return;
            cx.save();
            if (v.selected) {
                // Selected — color by classType
                if (v.classType === 'wall') {
                    cx.strokeStyle = '#5D4037';
                    cx.lineWidth = 2.5 / zm;
                }
                else if (v.classType === 'partition') {
                    cx.strokeStyle = '#F57F17';
                    cx.lineWidth = 2 / zm;
                }
                else if (v.classType === 'glazing') {
                    cx.strokeStyle = '#0277BD';
                    cx.lineWidth = 2 / zm;
                    cx.setLineDash([4 / zm, 3 / zm]);
                }
                else {
                    cx.strokeStyle = '#FF6F00';
                    cx.lineWidth = 2 / zm;
                } // selected but unclassified
                cx.globalAlpha = 0.85;
            }
            else if (PL_HOVER_VEC === v.id) {
                // Hovered
                cx.strokeStyle = '#FF9800';
                cx.lineWidth = 2 / zm;
                cx.globalAlpha = 0.7;
            }
            else {
                // Unselected
                cx.strokeStyle = '#546E7A';
                cx.lineWidth = lw;
                cx.globalAlpha = 0.3;
            }
            cx.beginPath();
            cx.moveTo(v.p1.x, v.p1.y);
            cx.lineTo(v.p2.x, v.p2.y);
            cx.stroke();
            cx.setLineDash([]);
            cx.restore();
        });
    }
    // Draw box selection rectangle
    if (PL_BOXSEL && PL_BOXSEL.p1 && PL_MOUSE) {
        cx.save();
        cx.strokeStyle = '#FF6F00';
        cx.lineWidth = 1.5 / zm;
        cx.setLineDash([6 / zm, 3 / zm]);
        cx.globalAlpha = 0.7;
        var bx1 = PL_BOXSEL.p1.x, by1 = PL_BOXSEL.p1.y;
        cx.strokeRect(bx1, by1, PL_MOUSE.x - bx1, PL_MOUSE.y - by1);
        cx.fillStyle = 'rgba(255,111,0,0.05)';
        cx.fillRect(bx1, by1, PL_MOUSE.x - bx1, PL_MOUSE.y - by1);
        cx.setLineDash([]);
        cx.restore();
    }
    // Draw walls (Step 2+ when PL_WALLS generated)
    if (PL_WALLS.length > 0 && PL_STEP >= 2) {
        var wlw = 1.5 / zm;
        PL_WALLS.forEach(function (w) {
            if (!w.visible)
                return;
            var dx = w.p2.x - w.p1.x, dy = w.p2.y - w.p1.y;
            var len = Math.sqrt(dx * dx + dy * dy);
            if (len < 1)
                return;
            var nx = -dy / len, ny = dx / len;
            var half = Math.max((w.thkMm || 100) / 1000 * ppm / 2, 2 / zm);
            cx.save();
            // Color by type
            if (w.classType === 'wall') {
                cx.fillStyle = 'rgba(141,110,99,0.4)';
                cx.strokeStyle = '#5D4037';
            }
            else if (w.classType === 'partition') {
                cx.fillStyle = 'rgba(255,248,225,0.45)';
                cx.strokeStyle = '#795548';
            }
            else if (w.classType === 'glazing') {
                cx.fillStyle = 'rgba(100,181,246,0.35)';
                cx.strokeStyle = '#0277BD';
            }
            else {
                cx.fillStyle = 'rgba(200,200,200,0.2)';
                cx.strokeStyle = '#9E9E9E';
            }
            cx.lineWidth = w.selected ? 2.5 / zm : wlw;
            cx.setLineDash([4 / zm, 3 / zm]);
            cx.beginPath();
            cx.moveTo(w.p1.x + nx * half, w.p1.y + ny * half);
            cx.lineTo(w.p2.x + nx * half, w.p2.y + ny * half);
            cx.lineTo(w.p2.x - nx * half, w.p2.y - ny * half);
            cx.lineTo(w.p1.x - nx * half, w.p1.y - ny * half);
            cx.closePath();
            cx.fill();
            cx.stroke();
            cx.setLineDash([]);
            // Selected highlight
            if (w.selected) {
                cx.strokeStyle = '#FF6F00';
                cx.lineWidth = 3 / zm;
                cx.beginPath();
                cx.moveTo(w.p1.x + nx * half, w.p1.y + ny * half);
                cx.lineTo(w.p2.x + nx * half, w.p2.y + ny * half);
                cx.lineTo(w.p2.x - nx * half, w.p2.y - ny * half);
                cx.lineTo(w.p1.x - nx * half, w.p1.y - ny * half);
                cx.closePath();
                cx.stroke();
            }
            // Tag label
            if (zm > 0.3) {
                var mx = (w.p1.x + w.p2.x) / 2, my = (w.p1.y + w.p2.y) / 2;
                var fs = Math.max(8 / zm, 3);
                cx.font = 'bold ' + fs + 'px "JetBrains Mono",monospace';
                cx.textAlign = 'center';
                cx.textBaseline = 'middle';
                cx.fillStyle = 'rgba(0,0,0,0.7)';
                cx.fillText(w.tag + ' ' + w.thkMm + 'mm', mx, my - half - fs * 0.7);
            }
            cx.restore();
        });
    }
    // Draw boundary outline
    if (PL_OUTLINE && PL_OUTLINE.length > 2) {
        cx.save();
        cx.strokeStyle = '#2E7D32';
        cx.lineWidth = 2 / zm;
        cx.setLineDash([8 / zm, 4 / zm]);
        cx.globalAlpha = 0.5;
        cx.beginPath();
        cx.moveTo(PL_OUTLINE[0].x, PL_OUTLINE[0].y);
        for (var i = 1; i < PL_OUTLINE.length; i++)
            cx.lineTo(PL_OUTLINE[i].x, PL_OUTLINE[i].y);
        cx.closePath();
        cx.stroke();
        cx.setLineDash([]);
        cx.restore();
    }
    // Draw markers
    PL_MARKERS.forEach(function (mk) {
        cx.save();
        cx.fillStyle = '#FF6F00';
        cx.beginPath();
        cx.arc(mk.x, mk.y, 5 / zm, 0, Math.PI * 2);
        cx.fill();
        cx.strokeStyle = '#fff';
        cx.lineWidth = 1.5 / zm;
        cx.stroke();
        if (zm > 0.3) {
            var fs2 = Math.max(7 / zm, 3);
            cx.font = 'bold ' + fs2 + 'px sans-serif';
            cx.textAlign = 'center';
            cx.fillStyle = '#FF6F00';
            cx.fillText(mk.classBefore + ' | ' + mk.classAfter, mk.x, mk.y - 8 / zm);
        }
        cx.restore();
    });
}
// ═══════════════════════════════════════════════════════════════
// SELECTION & INTERACTION
// ═══════════════════════════════════════════════════════════════
function plHandleClick(p) {
    // Region picking (Step 1)
    if (PL_REGION_PICKING) {
        if (!PL_REGION_PT1) {
            PL_REGION_PT1 = { x: p.x, y: p.y };
            document.getElementById('cMode').textContent = '\u2B1C Region: Click second corner';
            draw();
        }
        else {
            var rx1 = Math.min(PL_REGION_PT1.x, p.x), ry1 = Math.min(PL_REGION_PT1.y, p.y);
            var rx2 = Math.max(PL_REGION_PT1.x, p.x), ry2 = Math.max(PL_REGION_PT1.y, p.y);
            PL_REGION = { x1: rx1, y1: ry1, x2: rx2, y2: ry2 };
            PL_REGION_PICKING = false;
            PL_REGION_PT1 = null;
            var rw = (rx2 - rx1) / ppm, rh = (ry2 - ry1) / ppm;
            document.getElementById('cMode').textContent = 'Region set: ' + rw.toFixed(1) + 'm \u00D7 ' + rh.toFixed(1) + 'm';
            plStep1_Render(document.getElementById('plWizardContent'));
            draw();
            toast('Region selected', 'ok');
        }
        return true;
    }
    if (!PL_MODE || PL_STEP < 2)
        return false;
    // Step 2: Vector selection
    if (PL_STEP === 2 && PL_CONFIG.mode === 'vector') {
        if (PL_EDIT_TOOL === 'select') {
            var best = _plFindNearestVec(p);
            if (!p.ctrlKey) {
                PL_VECTORS.forEach(function (v) { v.selected = false; });
            }
            if (best)
                best.selected = !best.selected;
            draw();
            _plRefreshPanel();
            return true;
        }
        if (PL_EDIT_TOOL === 'boxsel') {
            if (!PL_BOXSEL) {
                PL_BOXSEL = { p1: { x: p.x, y: p.y } };
                toast('Click second corner to complete selection', 'info');
                return true;
            }
            else {
                // Finalize box selection
                var bx1 = Math.min(PL_BOXSEL.p1.x, p.x), by1 = Math.min(PL_BOXSEL.p1.y, p.y);
                var bx2 = Math.max(PL_BOXSEL.p1.x, p.x), by2 = Math.max(PL_BOXSEL.p1.y, p.y);
                PL_VECTORS.forEach(function (v) {
                    if (!v.visible)
                        return;
                    // Select if both endpoints inside box
                    var mx = (v.p1.x + v.p2.x) / 2, my = (v.p1.y + v.p2.y) / 2;
                    if (mx >= bx1 && mx <= bx2 && my >= by1 && my <= by2)
                        v.selected = true;
                });
                var cnt = PL_VECTORS.filter(function (v) { return v.selected; }).length;
                PL_BOXSEL = null;
                draw();
                _plRefreshPanel();
                toast('Box selected — ' + cnt + ' vectors selected', 'ok');
                return true;
            }
        }
        if (PL_EDIT_TOOL === 'add') {
            if (!PL_ADD_PT) {
                PL_ADD_PT = { x: p.x, y: p.y };
                toast('Click second point', 'info');
                return true;
            }
            var newId = Date.now();
            var dx = p.x - PL_ADD_PT.x, dy = p.y - PL_ADD_PT.y;
            var len = Math.sqrt(dx * dx + dy * dy);
            PL_VECTORS.push({
                id: newId, p1: { x: PL_ADD_PT.x, y: PL_ADD_PT.y }, p2: { x: p.x, y: p.y },
                lenPx: len, lenM: len / ppm, strokeW: 1,
                orient: _plGetOrient({ p1: PL_ADD_PT, p2: p }),
                selected: true, classType: 'wall', group: null, visible: true
            });
            PL_ADD_PT = null;
            draw();
            _plRefreshPanel();
            toast('Manual vector added', 'ok');
            return true;
        }
        if (PL_EDIT_TOOL === 'delete') {
            var del = _plFindNearestVec(p);
            if (del) {
                var idx = PL_VECTORS.indexOf(del);
                if (idx !== -1) {
                    PL_VECTORS.splice(idx, 1);
                    draw();
                    _plRefreshPanel();
                    toast('Vector removed', 'ok');
                }
            }
            return true;
        }
    }
    // Step 2: Wall editing (when PL_WALLS exist)
    if (PL_STEP === 2 && PL_WALLS.length > 0) {
        // Select/reclassify/delete walls
        var bestW = _plFindNearestWall(p);
        PL_WALLS.forEach(function (w) { w.selected = false; });
        if (bestW)
            bestW.selected = true;
        draw();
        _plRefreshPanel();
        return true;
    }
    return false;
}
function plHandleMouseMove(p) {
    PL_MOUSE = { x: p.x, y: p.y };
    // Box selection live preview
    if (PL_BOXSEL && PL_BOXSEL.p1) {
        draw();
        return;
    }
    // Hover detection
    if (PL_STEP === 2 && PL_CONFIG.mode === 'vector' && PL_VECTORS.length > 0) {
        var best = _plFindNearestVec(p);
        var newHover = best ? best.id : null;
        if (newHover !== PL_HOVER_VEC) {
            PL_HOVER_VEC = newHover;
            draw();
        }
    }
}
function _plFindNearestVec(p) {
    var best = null, bestD = Infinity;
    var thr = Math.max(8 / zm, 3);
    PL_VECTORS.forEach(function (v) {
        if (!v.visible)
            return;
        var d = _plPtToSeg(p.x, p.y, v.p1.x, v.p1.y, v.p2.x, v.p2.y);
        if (d < thr && d < bestD) {
            bestD = d;
            best = v;
        }
    });
    return best;
}
function _plFindNearestWall(p) {
    var best = null, bestD = Infinity;
    PL_WALLS.forEach(function (w) {
        if (!w.visible)
            return;
        var d = _plPtToSeg(p.x, p.y, w.p1.x, w.p1.y, w.p2.x, w.p2.y);
        var thr = Math.max((w.thkMm || 100) / 1000 * ppm, 10 / zm);
        if (d < thr && d < bestD) {
            bestD = d;
            best = w;
        }
    });
    return best;
}
function _plPtToSeg(px, py, x1, y1, x2, y2) {
    var dx = x2 - x1, dy = y2 - y1;
    var lsq = dx * dx + dy * dy;
    if (lsq < 1)
        return Math.sqrt((px - x1) * (px - x1) + (py - y1) * (py - y1));
    var t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lsq));
    var cx2 = x1 + t * dx, cy2 = y1 + t * dy;
    return Math.sqrt((px - cx2) * (px - cx2) + (py - cy2) * (py - cy2));
}
// Quick selection functions
function plSelectAllOrient(orient) {
    PL_VECTORS.forEach(function (v) { if (v.visible && (v.orient === orient || orient === 'HV' && (v.orient === 'H' || v.orient === 'V')))
        v.selected = true; });
    draw();
    _plRefreshPanel();
    toast('Selected all ' + (orient === 'HV' ? 'H+V' : orient) + ' vectors', 'ok');
}
function plInvertSelection() {
    PL_VECTORS.forEach(function (v) { if (v.visible)
        v.selected = !v.selected; });
    draw();
    _plRefreshPanel();
}
function plClearSelection() {
    PL_VECTORS.forEach(function (v) { v.selected = false; v.classType = null; });
    draw();
    _plRefreshPanel();
}
function plClassifySelected(cls) {
    var cnt = 0;
    PL_VECTORS.forEach(function (v) { if (v.selected) {
        v.classType = cls;
        cnt++;
    } });
    draw();
    _plRefreshPanel();
    toast('Classified ' + cnt + ' vectors as ' + cls, 'ok');
}
// ═══════════════════════════════════════════════════════════════
// AUTO-PAIRING & WALL GENERATION
// ═══════════════════════════════════════════════════════════════
function plAutoPairWalls() {
    // Collect classified vectors
    var classified = PL_VECTORS.filter(function (v) { return v.selected && v.classType; });
    if (classified.length === 0) {
        toast('Select vectors and assign types first', 'warn');
        return;
    }
    var walls = [];
    var used = new Set();
    var thkRange = PL_CONFIG.wallThkRange;
    var thkMinPx = thkRange[0] / 1000 * ppm;
    var thkMaxPx = thkRange[1] / 1000 * ppm;
    // Group by classType and orientation
    var groups = {};
    classified.forEach(function (v) {
        var key = v.classType + '_' + v.orient;
        if (!groups[key])
            groups[key] = [];
        groups[key].push(v);
    });
    // Pair parallel lines within each group
    Object.keys(groups).forEach(function (gk) {
        var vecs = groups[gk];
        var parts = gk.split('_');
        var cls = parts[0], orient = parts[1];
        if (orient === 'H') {
            // Sort by Y coordinate
            vecs.sort(function (a, b) { return (a.p1.y + a.p2.y) / 2 - (b.p1.y + b.p2.y) / 2; });
            for (var i = 0; i < vecs.length; i++) {
                if (used.has(vecs[i].id))
                    continue;
                var best = -1, bestDist = Infinity;
                for (var j = i + 1; j < vecs.length; j++) {
                    if (used.has(vecs[j].id))
                        continue;
                    var dy = Math.abs((vecs[j].p1.y + vecs[j].p2.y) / 2 - (vecs[i].p1.y + vecs[i].p2.y) / 2);
                    if (dy > thkMaxPx)
                        break;
                    if (dy < thkMinPx)
                        continue;
                    // Check X overlap
                    var ax1 = Math.min(vecs[i].p1.x, vecs[i].p2.x), ax2 = Math.max(vecs[i].p1.x, vecs[i].p2.x);
                    var bx1 = Math.min(vecs[j].p1.x, vecs[j].p2.x), bx2 = Math.max(vecs[j].p1.x, vecs[j].p2.x);
                    var overlap = Math.min(ax2, bx2) - Math.max(ax1, bx1);
                    var shorter = Math.min(ax2 - ax1, bx2 - bx1);
                    if (shorter > 0 && overlap / shorter > 0.3) {
                        if (dy < bestDist) {
                            bestDist = dy;
                            best = j;
                        }
                    }
                }
                if (best !== -1) {
                    // Paired: compute center line
                    var v1 = vecs[i], v2 = vecs[best];
                    var cy = (v1.p1.y + v1.p2.y + v2.p1.y + v2.p2.y) / 4;
                    var cx1 = Math.max(Math.min(v1.p1.x, v1.p2.x), Math.min(v2.p1.x, v2.p2.x));
                    var cx2 = Math.min(Math.max(v1.p1.x, v1.p2.x), Math.max(v2.p1.x, v2.p2.x));
                    var thkPx = bestDist;
                    var thkMm = Math.round(thkPx / ppm * 1000);
                    walls.push({ p1: { x: cx1, y: cy }, p2: { x: cx2, y: cy }, thkMm: thkMm, classType: cls, sourceVecs: [v1.id, v2.id] });
                    used.add(v1.id);
                    used.add(v2.id);
                    v1.group = walls.length;
                    v2.group = walls.length;
                }
            }
        }
        else if (orient === 'V') {
            // Sort by X coordinate
            vecs.sort(function (a, b) { return (a.p1.x + a.p2.x) / 2 - (b.p1.x + b.p2.x) / 2; });
            for (var k = 0; k < vecs.length; k++) {
                if (used.has(vecs[k].id))
                    continue;
                var bestV = -1, bestDistV = Infinity;
                for (var m = k + 1; m < vecs.length; m++) {
                    if (used.has(vecs[m].id))
                        continue;
                    var dx = Math.abs((vecs[m].p1.x + vecs[m].p2.x) / 2 - (vecs[k].p1.x + vecs[k].p2.x) / 2);
                    if (dx > thkMaxPx)
                        break;
                    if (dx < thkMinPx)
                        continue;
                    var ay1 = Math.min(vecs[k].p1.y, vecs[k].p2.y), ay2 = Math.max(vecs[k].p1.y, vecs[k].p2.y);
                    var by1 = Math.min(vecs[m].p1.y, vecs[m].p2.y), by2 = Math.max(vecs[m].p1.y, vecs[m].p2.y);
                    var overlapV = Math.min(ay2, by2) - Math.max(ay1, by1);
                    var shorterV = Math.min(ay2 - ay1, by2 - by1);
                    if (shorterV > 0 && overlapV / shorterV > 0.3) {
                        if (dx < bestDistV) {
                            bestDistV = dx;
                            bestV = m;
                        }
                    }
                }
                if (bestV !== -1) {
                    var vk = vecs[k], vm = vecs[bestV];
                    var ccx = (vk.p1.x + vk.p2.x + vm.p1.x + vm.p2.x) / 4;
                    var cy1 = Math.max(Math.min(vk.p1.y, vk.p2.y), Math.min(vm.p1.y, vm.p2.y));
                    var cy2 = Math.min(Math.max(vk.p1.y, vk.p2.y), Math.max(vm.p1.y, vm.p2.y));
                    var thkPxV = bestDistV;
                    var thkMmV = Math.round(thkPxV / ppm * 1000);
                    walls.push({ p1: { x: ccx, y: cy1 }, p2: { x: ccx, y: cy2 }, thkMm: thkMmV, classType: cls, sourceVecs: [vk.id, vm.id] });
                    used.add(vk.id);
                    used.add(vm.id);
                    vk.group = walls.length;
                    vm.group = walls.length;
                }
            }
        }
        // Unpaired vectors → single-line walls with default thickness
        vecs.forEach(function (v) {
            if (used.has(v.id))
                return;
            var defThk = v.strokeW > 0 ? Math.round(v.strokeW / ppm * 1000) : 100;
            if (defThk < 50)
                defThk = 100;
            walls.push({ p1: { x: v.p1.x, y: v.p1.y }, p2: { x: v.p2.x, y: v.p2.y }, thkMm: defThk, classType: v.classType, sourceVecs: [v.id] });
            used.add(v.id);
            v.group = walls.length;
        });
    });
    // Assign IDs and tags
    var id = Date.now();
    _plCounter = 1;
    PL_WALLS = walls.map(function (w, i) {
        return {
            id: id + i, tag: 'D-' + String(_plCounter++).padStart(2, '0'),
            p1: w.p1, p2: w.p2, thkMm: w.thkMm, classType: w.classType,
            sourceVecs: w.sourceVecs, visible: true, selected: false, userEdited: false
        };
    });
    // Auto-refine classification by thickness
    PL_WALLS.forEach(function (w) {
        if (w.userEdited)
            return;
        if (w.classType === 'wall') {
            if (w.thkMm < 75)
                w.classType = 'partition';
        }
    });
    plGenerateOutline();
    draw();
    _plRefreshPanel();
    toast('Generated ' + PL_WALLS.length + ' walls from ' + classified.length + ' selected vectors', 'ok');
}
function plGenerateOutline() {
    var pts = [];
    PL_WALLS.forEach(function (w) {
        if (!w.visible)
            return;
        pts.push({ x: w.p1.x, y: w.p1.y });
        pts.push({ x: w.p2.x, y: w.p2.y });
    });
    if (pts.length < 3) {
        PL_OUTLINE = null;
        return;
    }
    // Graham scan convex hull
    pts.sort(function (a, b) { return a.y - b.y || a.x - b.x; });
    var pivot = pts[0];
    var rest = pts.slice(1).sort(function (a, b) {
        var angA = Math.atan2(a.y - pivot.y, a.x - pivot.x);
        var angB = Math.atan2(b.y - pivot.y, b.x - pivot.x);
        return angA - angB;
    });
    var hull = [pivot];
    rest.forEach(function (p) {
        while (hull.length >= 2) {
            var a = hull[hull.length - 2], b = hull[hull.length - 1];
            var cross = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
            if (cross <= 0)
                hull.pop();
            else
                break;
        }
        hull.push(p);
    });
    PL_OUTLINE = hull;
}
// ═══════════════════════════════════════════════════════════════
// STEP 2: SELECT & CLASSIFY
// ═══════════════════════════════════════════════════════════════
function plStep2_Render(c) {
    var selCnt = 0, wCnt = 0, pCnt = 0, gCnt = 0;
    PL_VECTORS.forEach(function (v) {
        if (v.selected)
            selCnt++;
        if (v.classType === 'wall')
            wCnt++;
        else if (v.classType === 'partition')
            pCnt++;
        else if (v.classType === 'glazing')
            gCnt++;
    });
    var h = '<div style="font-weight:700;font-size:.82rem;color:#1565C0;margin-bottom:8px;">Select & Classify</div>';
    // Tools
    h += '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;">';
    var tools = [['select', 'Select', '#546E7A'], ['boxsel', 'Box Select', '#FF6F00'], ['add', 'Add Line', '#2E7D32'], ['delete', 'Delete', '#C62828']];
    tools.forEach(function (t) {
        var act = PL_EDIT_TOOL === t[0];
        h += '<button onclick="plSetTool(\'' + t[0] + '\')" style="padding:4px 8px;background:' + (act ? t[2] : '#ECEFF1') + ';color:' + (act ? '#fff' : '#333') + ';border:' + (act ? '2px solid ' + t[2] : '1px solid #bbb') + ';border-radius:4px;font-size:.62rem;cursor:pointer;font-weight:' + (act ? '700' : '400') + ';">' + t[1] + '</button>';
    });
    h += '</div>';
    // Tool instruction
    var inst = { 'select': 'Click vectors to select (Ctrl+click to add)', 'boxsel': 'Click two corners to box-select vectors', 'add': 'Click two points to add a manual line', 'delete': 'Click a vector to remove it' };
    h += '<div style="background:#FFF3E0;border-radius:4px;padding:5px 8px;font-size:.65rem;color:#E65100;margin-bottom:8px;">\u2139 ' + (inst[PL_EDIT_TOOL] || '') + '</div>';
    // Quick select
    h += '<div style="display:flex;flex-wrap:wrap;gap:3px;margin-bottom:8px;">';
    h += '<button onclick="plSelectAllOrient(\'HV\')" style="padding:3px 6px;background:#E3F2FD;border:1px solid #90CAF9;border-radius:3px;font-size:.58rem;cursor:pointer;">All H+V</button>';
    h += '<button onclick="plSelectAllOrient(\'H\')" style="padding:3px 6px;background:#E3F2FD;border:1px solid #90CAF9;border-radius:3px;font-size:.58rem;cursor:pointer;">All H</button>';
    h += '<button onclick="plSelectAllOrient(\'V\')" style="padding:3px 6px;background:#E3F2FD;border:1px solid #90CAF9;border-radius:3px;font-size:.58rem;cursor:pointer;">All V</button>';
    h += '<button onclick="plInvertSelection()" style="padding:3px 6px;background:#FFF8E1;border:1px solid #FFE082;border-radius:3px;font-size:.58rem;cursor:pointer;">Invert</button>';
    h += '<button onclick="plClearSelection()" style="padding:3px 6px;background:#FFEBEE;border:1px solid #EF9A9A;border-radius:3px;font-size:.58rem;cursor:pointer;">Clear All</button>';
    h += '</div>';
    // Selection stats
    h += '<div style="background:#E8F5E9;border-radius:5px;padding:6px 8px;margin-bottom:8px;font-size:.7rem;">';
    h += 'Selected: <b>' + selCnt + '</b> / ' + PL_VECTORS.length;
    if (wCnt || pCnt || gCnt)
        h += ' | W:<b>' + wCnt + '</b> P:<b>' + pCnt + '</b> G:<b>' + gCnt + '</b>';
    h += '</div>';
    // Classification buttons
    h += '<div style="font-weight:600;font-size:.7rem;color:#333;margin-bottom:4px;">Classify Selected As:</div>';
    h += '<div style="display:flex;gap:4px;margin-bottom:8px;">';
    h += '<button onclick="plClassifySelected(\'wall\')" style="flex:1;padding:6px;background:#5D4037;color:#fff;border:none;border-radius:4px;font-size:.65rem;font-weight:700;cursor:pointer;">Wall</button>';
    h += '<button onclick="plClassifySelected(\'partition\')" style="flex:1;padding:6px;background:#F57F17;color:#fff;border:none;border-radius:4px;font-size:.65rem;font-weight:700;cursor:pointer;">Partition</button>';
    h += '<button onclick="plClassifySelected(\'glazing\')" style="flex:1;padding:6px;background:#0277BD;color:#fff;border:none;border-radius:4px;font-size:.65rem;font-weight:700;cursor:pointer;">Glazing</button>';
    h += '</div>';
    // Auto-pair button
    var classifiedCnt = PL_VECTORS.filter(function (v) { return v.selected && v.classType; }).length;
    h += '<button onclick="plAutoPairWalls()" style="width:100%;padding:8px;background:linear-gradient(135deg,#2E7D32,#1B5E20);color:#fff;border:none;border-radius:6px;font-weight:700;font-size:.75rem;cursor:pointer;' + (classifiedCnt > 0 ? '' : 'opacity:0.5;') + '">';
    h += '\u26A1 Auto-Pair \u2192 Generate Walls' + (classifiedCnt > 0 ? ' (' + classifiedCnt + ' lines)' : ' (classify first)') + '</button>';
    // Generated walls list
    if (PL_WALLS.length > 0) {
        h += '<div style="font-weight:600;font-size:.7rem;color:#333;margin-top:10px;margin-bottom:4px;">Generated Walls (' + PL_WALLS.length + ')</div>';
        h += '<div style="max-height:180px;overflow-y:auto;border:1px solid #e0e0e0;border-radius:4px;">';
        PL_WALLS.forEach(function (w, idx) {
            var col = w.classType === 'wall' ? '#5D4037' : w.classType === 'partition' ? '#F57F17' : w.classType === 'glazing' ? '#0277BD' : '#757575';
            var lenM = Math.sqrt(Math.pow(w.p2.x - w.p1.x, 2) + Math.pow(w.p2.y - w.p1.y, 2)) / ppm;
            h += '<div style="padding:3px 6px;border-bottom:1px solid #f0f0f0;font-size:.65rem;display:flex;align-items:center;gap:3px;' + (w.selected ? 'background:#FFF3E0;' : '') + (w.visible ? '' : 'opacity:0.4;') + '">';
            h += '<button onclick="event.stopPropagation();plToggleWallVis(' + idx + ')" style="background:none;border:none;cursor:pointer;font-size:.68rem;padding:0 1px;color:' + (w.visible ? '#1565C0' : '#bbb') + ';">' + (w.visible ? '\uD83D\uDC41' : '<span style="text-decoration:line-through;">\uD83D\uDC41</span>') + '</button>';
            h += '<span onclick="plSelectWall(' + idx + ')" style="flex:1;cursor:pointer;display:flex;align-items:center;gap:3px;">';
            h += '<span style="background:' + col + ';color:#fff;padding:1px 4px;border-radius:3px;font-size:.55rem;font-weight:700;">' + w.tag + '</span>';
            h += '<span>' + w.classType + ' ' + w.thkMm + 'mm ' + lenM.toFixed(1) + 'm</span></span>';
            h += '<select onchange="plReclassifyWall(' + idx + ',this.value)" style="padding:1px 3px;border:1px solid #ccc;border-radius:3px;font-size:.58rem;">';
            ['wall', 'partition', 'glazing'].forEach(function (t) { h += '<option value="' + t + '"' + (w.classType === t ? ' selected' : '') + '>' + t + '</option>'; });
            h += '</select>';
            h += '<button onclick="event.stopPropagation();plRemoveWall(' + idx + ')" style="background:none;border:none;cursor:pointer;font-size:.62rem;padding:0 1px;color:#C62828;">\u2715</button>';
            h += '</div>';
        });
        h += '</div>';
    }
    c.innerHTML = h;
}
function plSetTool(t) { PL_EDIT_TOOL = t; PL_ADD_PT = null; PL_BOXSEL = null; _plRefreshPanel(); }
function plSelectWall(idx) { PL_WALLS.forEach(function (w) { w.selected = false; }); if (PL_WALLS[idx])
    PL_WALLS[idx].selected = true; draw(); _plRefreshPanel(); }
function plToggleWallVis(idx) { if (PL_WALLS[idx])
    PL_WALLS[idx].visible = !PL_WALLS[idx].visible; draw(); _plRefreshPanel(); }
function plRemoveWall(idx) { if (PL_WALLS[idx]) {
    PL_WALLS.splice(idx, 1);
    draw();
    _plRefreshPanel();
    toast('Wall removed', 'ok');
} }
function plReclassifyWall(idx, val) { if (PL_WALLS[idx]) {
    PL_WALLS[idx].classType = val;
    PL_WALLS[idx].userEdited = true;
    draw();
    _plRefreshPanel();
} }
function _plRefreshPanel() {
    var wc = document.getElementById('plWizardContent');
    if (!wc)
        return;
    if (PL_STEP === 2)
        plStep2_Render(wc);
    else if (PL_STEP === 3)
        plStep3_Render(wc);
}
function plStep3_Render(c) {
    // Build thickness groups for mapping
    var groups = {};
    PL_WALLS.forEach(function (w) {
        if (!w.visible)
            return;
        var key = w.classType + '_' + w.thkMm;
        if (!groups[key])
            groups[key] = { classType: w.classType, thkMm: w.thkMm, count: 0, auto: plMatchWallType(w.thkMm, w.classType) };
        groups[key].count++;
    });
    var h = '<div style="font-weight:700;font-size:.82rem;color:#1565C0;margin-bottom:8px;">Configure & Rebuild</div>';
    var totVis = PL_WALLS.filter(function (w) { return w.visible; }).length;
    h += '<div style="background:#E8F5E9;border-radius:5px;padding:8px;margin-bottom:8px;font-size:.72rem;">';
    h += '<b>' + totVis + '</b> walls ready to rebuild</div>';
    // Wall height
    var defHt = (typeof ARCH_FLOOR_HT !== 'undefined' && ARCH_FLOOR_HT.clearHeight) ? ARCH_FLOOR_HT.clearHeight : 3000;
    h += '<div style="margin-bottom:8px;"><label style="font-size:.68rem;color:#555;">Wall Height (mm)</label>';
    h += '<input type="number" id="plWallHt" value="' + defHt + '" min="1000" max="10000" step="100" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
    // Type mapping table
    h += '<div style="font-weight:600;font-size:.7rem;color:#333;margin-bottom:4px;">Wall Type Mapping</div>';
    h += '<div style="max-height:250px;overflow-y:auto;border:1px solid #e0e0e0;border-radius:4px;">';
    Object.keys(groups).forEach(function (gk) {
        var g = groups[gk];
        h += '<div style="padding:6px 8px;border-bottom:1px solid #f0f0f0;">';
        h += '<div style="font-size:.68rem;font-weight:600;color:#333;">' + g.classType.toUpperCase() + ' ' + g.thkMm + 'mm (\u00D7' + g.count + ')</div>';
        h += '<select id="plMap_' + gk + '" style="width:100%;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:.65rem;margin-top:2px;">';
        var db = g.classType === 'wall' ? 'wall' : g.classType === 'glazing' ? 'glazing' : 'partition';
        var dbObj = db === 'wall' ? (typeof ARCH_WALL_DB !== 'undefined' ? ARCH_WALL_DB : {}) :
            db === 'glazing' ? (typeof ARCH_GLAZING_DB !== 'undefined' ? ARCH_GLAZING_DB : {}) :
                (typeof ARCH_PARTITION_DB !== 'undefined' ? ARCH_PARTITION_DB : {});
        var autoKey = g.auto ? g.auto.dbKey : '';
        Object.keys(dbObj).forEach(function (k) {
            var e = dbObj[k];
            h += '<option value="' + db + ':' + k + '"' + (k === autoKey ? ' selected' : '') + '>' + e.name + ' (' + e.thk + 'mm, U=' + e.uVal + ')</option>';
        });
        h += '</select></div>';
        PL_TYPE_MAP[gk] = { db: db, key: autoKey };
    });
    h += '</div>';
    c.innerHTML = h;
    // Wire up change events
    Object.keys(groups).forEach(function (gk) {
        var sel = document.getElementById('plMap_' + gk);
        if (sel)
            sel.addEventListener('change', function () {
                var v = this.value.split(':');
                PL_TYPE_MAP[gk] = { db: v[0], key: v[1] };
            });
    });
}
function plMatchWallType(thkMm, classType) {
    var db, dbObj;
    if (classType === 'wall') {
        db = 'wall';
        dbObj = typeof ARCH_WALL_DB !== 'undefined' ? ARCH_WALL_DB : {};
    }
    else if (classType === 'glazing') {
        db = 'glazing';
        dbObj = typeof ARCH_GLAZING_DB !== 'undefined' ? ARCH_GLAZING_DB : {};
    }
    else {
        db = 'partition';
        dbObj = typeof ARCH_PARTITION_DB !== 'undefined' ? ARCH_PARTITION_DB : {};
    }
    var bestKey = null, bestDiff = Infinity;
    Object.keys(dbObj).forEach(function (k) {
        var diff = Math.abs(dbObj[k].thk - thkMm);
        if (diff < bestDiff) {
            bestDiff = diff;
            bestKey = k;
        }
    });
    if (!bestKey)
        return null;
    return { dbKey: bestKey, dbEntry: dbObj[bestKey], diff: bestDiff };
}
// ═══════════════════════════════════════════════════════════════
// REBUILD + STEP 4 DONE
// ═══════════════════════════════════════════════════════════════
function plSplitAtMarkers() {
    if (PL_MARKERS.length === 0)
        return;
    var newSegs = [];
    PL_MARKERS.forEach(function (mk) {
        var parent = null, pIdx = -1;
        PL_WALLS.forEach(function (w, i) { if (w.id === mk.wallId && w.visible) {
            parent = w;
            pIdx = i;
        } });
        if (!parent)
            return;
        var seg1 = { id: Date.now() + Math.random(), tag: 'D-' + String(_plCounter++).padStart(2, '0'),
            p1: { x: parent.p1.x, y: parent.p1.y }, p2: { x: mk.x, y: mk.y },
            thkMm: parent.thkMm, classType: mk.classBefore, sourceVecs: [],
            visible: true, selected: false, userEdited: true };
        var seg2 = { id: Date.now() + Math.random() + 1, tag: 'D-' + String(_plCounter++).padStart(2, '0'),
            p1: { x: mk.x, y: mk.y }, p2: { x: parent.p2.x, y: parent.p2.y },
            thkMm: parent.thkMm, classType: mk.classAfter, sourceVecs: [],
            visible: true, selected: false, userEdited: true };
        parent.visible = false;
        newSegs.push(seg1);
        newSegs.push(seg2);
    });
    PL_WALLS = PL_WALLS.concat(newSegs);
    PL_MARKERS = [];
}
function plRebuild() {
    if (typeof svU === 'function')
        svU();
    plSplitAtMarkers();
    var htEl = document.getElementById('plWallHt');
    var wallHt = htEl ? parseInt(htEl.value) || 3000 : 3000;
    // Read final type mappings
    var mapEls = document.querySelectorAll('[id^="plMap_"]');
    mapEls.forEach(function (el) {
        var gk = el.id.replace('plMap_', '');
        var v = el.value.split(':');
        PL_TYPE_MAP[gk] = { db: v[0], key: v[1] };
    });
    var created = 0, wc = typeof archWallCounter !== 'undefined' ? archWallCounter : 1;
    var pc = 1, gc = 1;
    if (typeof ARCH_WALLS !== 'undefined') {
        ARCH_WALLS.forEach(function (w) {
            var num = parseInt((w.tag || '').replace(/[^0-9]/g, '')) || 0;
            if (w.type === 'wall' && num >= wc)
                wc = num + 1;
            if (w.type === 'partition' && num >= pc)
                pc = num + 1;
            if (w.type === 'glazing' && num >= gc)
                gc = num + 1;
        });
    }
    PL_WALLS.forEach(function (d) {
        if (!d.visible)
            return;
        var gk = d.classType + '_' + d.thkMm;
        var mapping = PL_TYPE_MAP[gk];
        var dbObj, dbEntry, dbKey;
        if (mapping && mapping.key) {
            if (mapping.db === 'wall')
                dbObj = typeof ARCH_WALL_DB !== 'undefined' ? ARCH_WALL_DB : {};
            else if (mapping.db === 'glazing')
                dbObj = typeof ARCH_GLAZING_DB !== 'undefined' ? ARCH_GLAZING_DB : {};
            else
                dbObj = typeof ARCH_PARTITION_DB !== 'undefined' ? ARCH_PARTITION_DB : {};
            dbKey = mapping.key;
            dbEntry = dbObj[dbKey];
        }
        if (!dbEntry) {
            var auto = plMatchWallType(d.thkMm, d.classType);
            if (auto) {
                dbKey = auto.dbKey;
                dbEntry = auto.dbEntry;
            }
        }
        if (!dbEntry)
            return;
        var type = d.classType === 'wall' ? 'wall' : d.classType === 'glazing' ? 'glazing' : 'partition';
        var pfx = type === 'wall' ? 'W-' : type === 'glazing' ? 'G-' : 'P-';
        var counter = type === 'wall' ? wc++ : type === 'glazing' ? gc++ : pc++;
        var tag = pfx + String(counter).padStart(2, '0');
        var dx = d.p2.x - d.p1.x, dy = d.p2.y - d.p1.y;
        var lenPx = Math.sqrt(dx * dx + dy * dy);
        var cat = dbEntry.cat || 'Internal';
        if (type === 'wall' && dbEntry.thk >= 200)
            cat = 'External';
        ARCH_WALLS.push({
            id: Date.now() + created,
            tag: tag, type: type,
            p1: { x: d.p1.x, y: d.p1.y }, p2: { x: d.p2.x, y: d.p2.y },
            props: {
                type: type, key: dbKey, name: dbEntry.name, thk: dbEntry.thk,
                mat: dbEntry.mat, height: wallHt, color: dbEntry.color,
                uVal: dbEntry.uVal, fire: dbEntry.fire || '', code: dbEntry.code || '',
                hatch: dbEntry.hatch || '', cat: cat
            },
            lenPx: lenPx, lenM: lenPx / ppm
        });
        created++;
    });
    if (typeof archWallCounter !== 'undefined')
        archWallCounter = wc;
    PL_STEP = 4;
    plRenderStep(4);
    draw();
    toast('Layout rebuilt: ' + created + ' walls created', 'ok');
}
function plStep4_Render(c) {
    var wCnt = 0, pCnt = 0, gCnt = 0;
    PL_WALLS.forEach(function (w) {
        if (!w.visible)
            return;
        if (w.classType === 'wall')
            wCnt++;
        else if (w.classType === 'partition')
            pCnt++;
        else if (w.classType === 'glazing')
            gCnt++;
    });
    var h = '<div style="text-align:center;padding:20px 0;">';
    h += '<div style="font-size:2rem;">\u2705</div>';
    h += '<div style="font-weight:800;font-size:1rem;color:#2E7D32;margin:8px 0;">Layout Built Successfully</div>';
    h += '<div style="font-size:.75rem;color:#555;margin-bottom:12px;">';
    h += 'Walls: <b>' + wCnt + '</b> | Partitions: <b>' + pCnt + '</b> | Glazing: <b>' + gCnt + '</b></div>';
    h += '<div style="font-size:.68rem;color:#888;margin-bottom:16px;">Walls are now in ARCH_WALLS and will appear in schedules, HVAC calculations, and exports.</div>';
    h += '<button onclick="closePdfLayout()" style="padding:10px 24px;background:#2E7D32;color:#fff;border:none;border-radius:6px;font-weight:700;font-size:.8rem;cursor:pointer;">Close & Continue</button>';
    h += '<div style="margin-top:8px;"><button onclick="if(typeof doUndo===\'function\')doUndo();PL_STEP=2;plRenderStep(2);" style="padding:6px 16px;background:#FF6F00;color:#fff;border:none;border-radius:4px;font-size:.7rem;cursor:pointer;">Undo & Re-edit</button></div>';
    h += '</div>';
    c.innerHTML = h;
}
// ═══════════════════════════════════════════════════════════════
// PIXEL DETECTION FALLBACK (V1 preserved)
// ═══════════════════════════════════════════════════════════════
function _plPixelStep1(h, c) {
    h += '<div style="margin-bottom:6px;"><label style="font-size:.68rem;color:#555;">Threshold (darker \u2190 \u2192 lighter)</label>';
    h += '<div style="display:flex;align-items:center;gap:6px;"><input type="range" id="plThresh" min="30" max="230" value="' + PL_PIX_CONFIG.threshold + '" style="flex:1;" oninput="document.getElementById(\'plThreshVal\').textContent=this.value">';
    h += '<span id="plThreshVal" style="font-size:.72rem;font-weight:700;min-width:28px;">' + PL_PIX_CONFIG.threshold + '</span></div></div>';
    h += '<div style="margin-bottom:6px;"><label style="font-size:.68rem;color:#555;">Min Line Length (mm)</label>';
    h += '<input type="number" id="plMinLenPx" value="' + Math.round(PL_PIX_CONFIG.minLineLen / ppm * 1000) + '" min="10" step="10" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
    h += '<div style="margin-bottom:6px;"><label style="font-size:.68rem;color:#555;">Resolution</label>';
    h += '<select id="plResPx" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.72rem;">';
    h += '<option value="1"' + (PL_PIX_CONFIG.resolution === 1 ? ' selected' : '') + '>1x (Fast)</option>';
    h += '<option value="2"' + (PL_PIX_CONFIG.resolution === 2 ? ' selected' : '') + '>2x (Recommended)</option>';
    h += '<option value="4"' + (PL_PIX_CONFIG.resolution === 4 ? ' selected' : '') + '>4x (High detail)</option></select></div>';
    h += '<div id="plProgress" style="display:none;margin-bottom:8px;">';
    h += '<div style="background:#E0E0E0;border-radius:4px;height:8px;overflow:hidden;"><div id="plProgressBar" style="background:#E65100;height:100%;width:0%;transition:width 0.2s;"></div></div>';
    h += '<div id="plProgressText" style="font-size:.65rem;color:#666;margin-top:2px;">Detecting...</div></div>';
    h += '<button onclick="plRunPixelDetection()" style="width:100%;padding:10px;background:linear-gradient(135deg,#E65100,#BF360C);color:#fff;border:none;border-radius:6px;font-weight:700;font-size:.8rem;cursor:pointer;">';
    h += '\uD83D\uDD0D Run Pixel Detection</button>';
    if (PL_WALLS.length > 0) {
        h += '<div style="margin-top:8px;font-size:.68rem;color:#2E7D32;">Previous detection: ' + PL_WALLS.length + ' walls found</div>';
    }
    c.innerHTML = h;
}
function plRunPixelDetection() {
    var thEl = document.getElementById('plThresh');
    if (thEl)
        PL_PIX_CONFIG.threshold = parseInt(thEl.value) || 128;
    var mlEl = document.getElementById('plMinLenPx');
    if (mlEl)
        PL_PIX_CONFIG.minLineLen = Math.max(3, Math.round((parseInt(mlEl.value) || 100) / 1000 * ppm));
    var rsEl = document.getElementById('plResPx');
    if (rsEl)
        PL_PIX_CONFIG.resolution = parseInt(rsEl.value) || 2;
    var prog = document.getElementById('plProgress');
    if (prog)
        prog.style.display = 'block';
    _plSetProgress(0, 'Preparing image...');
    var res = PL_PIX_CONFIG.resolution;
    var oc = document.createElement('canvas');
    var fitS = _plGetFitScale();
    var isSep = typeof fitS === 'object';
    var sx = isSep ? fitS.sx : fitS, sy = isSep ? fitS.sy : fitS;
    oc.width = Math.min(Math.round(bgOrigW * sx * res), 8000);
    oc.height = Math.min(Math.round(bgOrigH * sy * res), 8000);
    var ocx = oc.getContext('2d');
    ocx.drawImage(bgImgObj, 0, 0, oc.width, oc.height);
    _plSetProgress(10, 'Image captured (' + oc.width + '\u00D7' + oc.height + 'px)...');
    var imgData = ocx.getImageData(0, 0, oc.width, oc.height);
    setTimeout(function () {
        var binary = _plGrayscaleThreshold(imgData);
        _plSetProgress(30, 'Scanning lines...');
        setTimeout(function () {
            var lines = _plPixDetectLines(binary, oc.width, oc.height);
            _plSetProgress(60, 'Pairing walls...');
            setTimeout(function () {
                var pairs = _plPixPairLines(lines);
                _plSetProgress(80, 'Classifying...');
                setTimeout(function () {
                    var sxF = sx * res, syF = sy * res;
                    PL_WALLS = _plPixTransformAndClassify(pairs, sxF, syF);
                    _plCounter = 1;
                    PL_WALLS.forEach(function (w) { w.tag = 'D-' + String(_plCounter++).padStart(2, '0'); });
                    plGenerateOutline();
                    _plSetProgress(100, 'Done — ' + PL_WALLS.length + ' walls detected');
                    draw();
                    toast('Pixel detection: ' + PL_WALLS.length + ' walls found', 'ok');
                    if (PL_STEP === 1 && PL_WALLS.length > 0) {
                        PL_STEP = 2;
                        plRenderStep(2);
                    }
                }, 20);
            }, 20);
        }, 20);
    }, 20);
}
function _plGrayscaleThreshold(imgData) {
    var d = imgData.data, len = d.length / 4;
    var out = new Uint8Array(len);
    var th = PL_PIX_CONFIG.threshold;
    for (var i = 0; i < len; i++) {
        var r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3];
        if (a < 50) {
            out[i] = 0;
            continue;
        }
        var gray = 0.299 * r + 0.587 * g + 0.114 * b;
        out[i] = gray < th ? 1 : 0;
    }
    return out;
}
function _plPixDetectLines(binary, w, h) {
    var lines = [];
    var minL = PL_PIX_CONFIG.minLineLen;
    var gap = PL_PIX_CONFIG.lineGap || 5;
    for (var y = 0; y < h; y++) {
        var rs = -1, rl = 0, gc = 0;
        for (var x = 0; x <= w; x++) {
            if (x < w && binary[y * w + x] === 1) {
                if (rs === -1)
                    rs = x;
                rl++;
                gc = 0;
            }
            else {
                if (rs !== -1 && gc < gap && x < w) {
                    gc++;
                    rl++;
                    continue;
                }
                if (rl >= minL)
                    lines.push({ x1: rs, y1: y, x2: rs + rl - 1 - gc, y2: y, orient: 'H' });
                rs = -1;
                rl = 0;
                gc = 0;
            }
        }
    }
    for (var x2 = 0; x2 < w; x2++) {
        var rs2 = -1, rl2 = 0, gc2 = 0;
        for (var y2 = 0; y2 <= h; y2++) {
            if (y2 < h && binary[y2 * w + x2] === 1) {
                if (rs2 === -1)
                    rs2 = y2;
                rl2++;
                gc2 = 0;
            }
            else {
                if (rs2 !== -1 && gc2 < gap && y2 < h) {
                    gc2++;
                    rl2++;
                    continue;
                }
                if (rl2 >= minL)
                    lines.push({ x1: x2, y1: rs2, x2: x2, y2: rs2 + rl2 - 1 - gc2, orient: 'V' });
                rs2 = -1;
                rl2 = 0;
                gc2 = 0;
            }
        }
    }
    return lines;
}
function _plPixPairLines(lines) {
    var hLines = [], vLines = [];
    lines.forEach(function (l) { if (l.orient === 'H')
        hLines.push(l);
    else
        vLines.push(l); });
    var pairs = [];
    var usedH = new Set(), usedV = new Set();
    var wRange = PL_PIX_CONFIG.wallThkRange;
    hLines.sort(function (a, b) { return a.y1 - b.y1; });
    for (var i = 0; i < hLines.length; i++) {
        if (usedH.has(i))
            continue;
        var best = -1, bestD = 999;
        for (var j = i + 1; j < hLines.length; j++) {
            if (usedH.has(j))
                continue;
            var dy = hLines[j].y1 - hLines[i].y1;
            if (dy > wRange[1])
                break;
            if (dy < wRange[0])
                continue;
            var ol = Math.min(hLines[i].x2, hLines[j].x2) - Math.max(hLines[i].x1, hLines[j].x1);
            var shorter = Math.min(hLines[i].x2 - hLines[i].x1, hLines[j].x2 - hLines[j].x1);
            if (shorter > 0 && ol / shorter > 0.4) {
                if (dy < bestD) {
                    bestD = dy;
                    best = j;
                }
            }
        }
        if (best !== -1) {
            var l1 = hLines[i], l2 = hLines[best];
            pairs.push({ x1: Math.max(l1.x1, l2.x1), y1: Math.round((l1.y1 + l2.y1) / 2),
                x2: Math.min(l1.x2, l2.x2), y2: Math.round((l1.y1 + l2.y1) / 2), thkPx: bestD, orient: 'H' });
            usedH.add(i);
            usedH.add(best);
        }
    }
    vLines.sort(function (a, b) { return a.x1 - b.x1; });
    for (var k = 0; k < vLines.length; k++) {
        if (usedV.has(k))
            continue;
        var bestV = -1, bestDV = 999;
        for (var m = k + 1; m < vLines.length; m++) {
            if (usedV.has(m))
                continue;
            var dx = vLines[m].x1 - vLines[k].x1;
            if (dx > wRange[1])
                break;
            if (dx < wRange[0])
                continue;
            var ol2 = Math.min(vLines[k].y2, vLines[m].y2) - Math.max(vLines[k].y1, vLines[m].y1);
            var shorter2 = Math.min(vLines[k].y2 - vLines[k].y1, vLines[m].y2 - vLines[m].y1);
            if (shorter2 > 0 && ol2 / shorter2 > 0.4) {
                if (dx < bestDV) {
                    bestDV = dx;
                    bestV = m;
                }
            }
        }
        if (bestV !== -1) {
            var v1 = vLines[k], v2 = vLines[bestV];
            pairs.push({ x1: Math.round((v1.x1 + v2.x1) / 2), y1: Math.max(v1.y1, v2.y1),
                x2: Math.round((v1.x1 + v2.x1) / 2), y2: Math.min(v1.y2, v2.y2), thkPx: bestDV, orient: 'V' });
            usedV.add(k);
            usedV.add(bestV);
        }
    }
    return pairs;
}
function _plPixTransformAndClassify(pairs, sxF, syF) {
    var result = [];
    var id = Date.now();
    pairs.forEach(function (p, idx) {
        var wx1 = p.x1 / sxF, wy1 = p.y1 / syF, wx2 = p.x2 / sxF, wy2 = p.y2 / syF;
        var thkMm = p.thkPx / sxF / ppm * 1000;
        var cls = thkMm >= 150 ? 'wall' : thkMm >= 60 ? 'partition' : 'partition';
        result.push({
            id: id + idx, tag: '', p1: { x: wx1, y: wy1 }, p2: { x: wx2, y: wy2 },
            thkMm: Math.round(thkMm), classType: cls, sourceVecs: [],
            visible: true, selected: false, userEdited: false
        });
    });
    return result;
}
// Region selection functions (shared between modes)
function plStartRegionPick() {
    PL_REGION = null;
    PL_REGION_PICKING = true;
    PL_REGION_PT1 = null;
    document.getElementById('cMode').textContent = '\u2B1C Region: Click first corner on canvas';
    plStep1_Render(document.getElementById('plWizardContent'));
    draw();
}
function plClearRegion() {
    PL_REGION = null;
    PL_REGION_PICKING = false;
    PL_REGION_PT1 = null;
    plStep1_Render(document.getElementById('plWizardContent'));
    draw();
    toast('Region cleared', 'ok');
}
//# sourceMappingURL=pdf-layout.js.map