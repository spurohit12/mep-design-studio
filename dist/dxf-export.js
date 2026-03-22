// ═══ DXF EXPORT ENGINE — MEP Design Studio V9.22 ═══
// SVG→DXF conversion — generates SVG first, then converts to DXF entities
// Uses AC1009 (AutoCAD R12) format for maximum compatibility
// ═══════════════════════════════════════════════════════════════
// SECTION 1: DXF WRITER CORE
// ═══════════════════════════════════════════════════════════════
var DXF = (function () {
    // AutoCAD Color Index (ACI) — map hex colors to closest ACI number
    var ACI_MAP = {
        '#FF0000': 1, '#FFFF00': 2, '#00FF00': 3, '#00FFFF': 4, '#0000FF': 5, '#FF00FF': 6, '#FFFFFF': 7,
        '#808080': 8, '#C0C0C0': 9,
        '#D50000': 1, '#D32F2F': 1, '#F44336': 1, '#FF1744': 1, '#FF5252': 1, '#B71C1C': 1, '#C62828': 1, '#880E4F': 1,
        '#E91E63': 1, '#FF6F00': 30, '#FF9800': 30, '#FFC107': 2, '#FBC02D': 2, '#FDD835': 2,
        '#FF5722': 30, '#E65100': 30, '#FF8A65': 30,
        '#4CAF50': 3, '#2E7D32': 3, '#00C853': 3, '#00E676': 3,
        '#2196F3': 5, '#1565C0': 5, '#1A237E': 5, '#42A5F5': 5,
        '#00BCD4': 4, '#00838F': 4, '#0277BD': 4, '#009688': 4, '#26C6DA': 4,
        '#9C27B0': 6, '#6A1B9A': 6, '#4A148C': 6, '#AB47BC': 6,
        '#795548': 32, '#5D4037': 32, '#6D4C41': 32,
        '#607D8B': 8, '#455A64': 8, '#37474F': 8, '#546E7A': 8, '#78909C': 8,
        '#333333': 250, '#333': 250, '#555': 8, '#666': 8, '#888': 8, '#999': 9,
        '#000000': 7, '#000': 7, '#111': 7, '#111111': 7, '#8BC34A': 3,
        '#1A1A1A': 7, '#1B5E20': 3
    };
    function getACI(hex) {
        if (!hex)
            return 7;
        hex = hex.toUpperCase().replace(/\s/g, '');
        // Handle rgb/rgba
        if (hex.indexOf('RGB') === 0)
            return 7;
        if (ACI_MAP[hex])
            return ACI_MAP[hex];
        // Parse 3-digit hex
        if (hex.length === 4 && hex[0] === '#') {
            hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
        }
        if (ACI_MAP[hex])
            return ACI_MAP[hex];
        var r = parseInt(hex.slice(1, 3), 16) || 0, g = parseInt(hex.slice(3, 5), 16) || 0, b = parseInt(hex.slice(5, 7), 16) || 0;
        if (r > 200 && g < 80 && b < 80)
            return 1;
        if (r > 200 && g > 200 && b < 80)
            return 2;
        if (r < 80 && g > 200 && b < 80)
            return 3;
        if (r < 80 && g > 200 && b > 200)
            return 4;
        if (r < 80 && g < 80 && b > 200)
            return 5;
        if (r > 200 && g < 80 && b > 200)
            return 6;
        if (r > 180 && g > 100 && b < 80)
            return 30;
        if (r > 100 && g > 50 && b < 50)
            return 32;
        if (r === g && g === b) {
            if (r > 200)
                return 7;
            if (r > 150)
                return 9;
            if (r > 100)
                return 8;
            return 250;
        }
        return 7;
    }
    // Build complete DXF file (AC1009 format)
    function buildFile(entities, layerDefs, bb) {
        var L = [];
        function w(code, val) { L.push(String(code)); L.push(String(val)); }
        // ═══ HEADER ═══
        w(0, 'SECTION');
        w(2, 'HEADER');
        w(9, '$ACADVER');
        w(1, 'AC1009');
        w(9, '$INSBASE');
        w(10, '0.0');
        w(20, '0.0');
        w(30, '0.0');
        w(9, '$LTSCALE');
        w(40, '1.0');
        if (bb) {
            w(9, '$EXTMIN');
            w(10, bb.x.toFixed(4));
            w(20, bb.y.toFixed(4));
            w(30, '0.0000');
            w(9, '$EXTMAX');
            w(10, (bb.x + bb.w).toFixed(4));
            w(20, (bb.y + bb.h).toFixed(4));
            w(30, '0.0000');
        }
        w(0, 'ENDSEC');
        // ═══ TABLES ═══
        w(0, 'SECTION');
        w(2, 'TABLES');
        // LTYPE table (7 standard line types)
        w(0, 'TABLE');
        w(2, 'LTYPE');
        w(70, 7);
        w(0, 'LTYPE');
        w(2, 'CONTINUOUS');
        w(70, 0);
        w(3, 'Solid');
        w(72, 65);
        w(73, 0);
        w(40, '0.0');
        w(0, 'LTYPE');
        w(2, 'DASHED');
        w(70, 0);
        w(3, 'Dashed');
        w(72, 65);
        w(73, 2);
        w(40, '10.0');
        w(49, '6.0');
        w(49, '-4.0');
        w(0, 'LTYPE');
        w(2, 'CENTER');
        w(70, 0);
        w(3, 'Center ____ _ ____ _ ____');
        w(72, 65);
        w(73, 4);
        w(40, '50.0');
        w(49, '25.0');
        w(49, '-5.0');
        w(49, '5.0');
        w(49, '-5.0');
        w(0, 'LTYPE');
        w(2, 'DASHDOT');
        w(70, 0);
        w(3, 'Dash dot __ . __ . __');
        w(72, 65);
        w(73, 4);
        w(40, '20.0');
        w(49, '10.0');
        w(49, '-3.0');
        w(49, '2.0');
        w(49, '-3.0');
        w(0, 'LTYPE');
        w(2, 'PHANTOM');
        w(70, 0);
        w(3, 'Phantom _____ _ _ _____');
        w(72, 65);
        w(73, 6);
        w(40, '60.0');
        w(49, '25.0');
        w(49, '-5.0');
        w(49, '5.0');
        w(49, '-5.0');
        w(49, '5.0');
        w(49, '-5.0');
        w(0, 'LTYPE');
        w(2, 'DOT');
        w(70, 0);
        w(3, 'Dot . . . . . .  ');
        w(72, 65);
        w(73, 2);
        w(40, '4.0');
        w(49, '1.0');
        w(49, '-3.0');
        w(0, 'LTYPE');
        w(2, 'HIDDEN');
        w(70, 0);
        w(3, 'Hidden __ __ __ __');
        w(72, 65);
        w(73, 2);
        w(40, '8.0');
        w(49, '4.0');
        w(49, '-4.0');
        w(0, 'ENDTAB');
        // LAYER table
        w(0, 'TABLE');
        w(2, 'LAYER');
        w(70, layerDefs.length);
        layerDefs.forEach(function (lyr) {
            w(0, 'LAYER');
            w(2, lyr.name);
            w(70, 0);
            w(62, lyr.color);
            w(6, lyr.linetype || 'CONTINUOUS');
        });
        w(0, 'ENDTAB');
        // STYLE table (2 text styles)
        w(0, 'TABLE');
        w(2, 'STYLE');
        w(70, 2);
        w(0, 'STYLE');
        w(2, 'ARIAL');
        w(70, 0);
        w(40, '0.0');
        w(41, '1.0');
        w(50, '0.0');
        w(71, 0);
        w(42, '200.0');
        w(3, 'arial.ttf');
        w(4, '');
        w(0, 'STYLE');
        w(2, 'STANDARD');
        w(70, 0);
        w(40, '0.0');
        w(41, '1.0');
        w(50, '0.0');
        w(71, 0);
        w(42, '200.0');
        w(3, 'arial.ttf');
        w(4, '');
        w(0, 'ENDTAB');
        w(0, 'ENDSEC');
        // ═══ BLOCKS ═══
        w(0, 'SECTION');
        w(2, 'BLOCKS');
        w(0, 'ENDSEC');
        // ═══ ENTITIES ═══
        w(0, 'SECTION');
        w(2, 'ENTITIES');
        if (entities && entities.length > 0) {
            entities.forEach(function (line) { L.push(line); });
        }
        w(0, 'ENDSEC');
        // ═══ EOF ═══
        w(0, 'EOF');
        return L.join('\n') + '\n';
    }
    // Entity builders — return flat arrays of [code, value, code, value, ...]
    function line(x1, y1, x2, y2, layer, color) {
        return [0, 'LINE', 8, layer, 62, getACI(color),
            10, x1.toFixed(4), 20, (-y1).toFixed(4), 30, '0.0',
            11, x2.toFixed(4), 21, (-y2).toFixed(4), 31, '0.0'];
    }
    function circle(ccx, ccy, r, layer, color) {
        return [0, 'CIRCLE', 8, layer, 62, getACI(color),
            10, ccx.toFixed(4), 20, (-ccy).toFixed(4), 30, '0.0', 40, r.toFixed(4)];
    }
    function arc(ccx, ccy, r, startAngDeg, endAngDeg, layer, color) {
        return [0, 'ARC', 8, layer, 62, getACI(color),
            10, ccx.toFixed(4), 20, (-ccy).toFixed(4), 30, '0.0', 40, r.toFixed(4),
            50, startAngDeg.toFixed(2), 51, endAngDeg.toFixed(2)];
    }
    function lwpolyline(pts, closed, layer, color) {
        var aci = getACI(color);
        var arr = [0, 'POLYLINE', 8, layer, 62, aci, 66, 1, 70, closed ? 1 : 0];
        pts.forEach(function (p) {
            arr.push(0, 'VERTEX', 8, layer, 62, aci, 10, p[0].toFixed(4), 20, (-p[1]).toFixed(4), 30, '0.0');
        });
        arr.push(0, 'SEQEND', 8, layer);
        return arr;
    }
    function text(x, y, height, txt, layer, color, rotation) {
        rotation = rotation || 0;
        return [0, 'TEXT', 8, layer, 62, getACI(color),
            10, x.toFixed(4), 20, (-y).toFixed(4), 30, '0.0',
            40, Math.abs(height).toFixed(4), 1, txt, 50, rotation.toFixed(2),
            7, 'STANDARD'];
    }
    function point(x, y, layer, color) {
        return [0, 'POINT', 8, layer, 62, getACI(color),
            10, x.toFixed(4), 20, (-y).toFixed(4), 30, '0.0'];
    }
    // SOLID entity — filled triangle (3 pts) or quad (4 pts) in AC1009
    function solid(pts, layer, color) {
        var aci = getACI(color);
        var p0 = pts[0], p1 = pts[1], p2 = pts[2];
        var p3 = pts.length > 3 ? pts[3] : p2;
        return [0, 'SOLID', 8, layer, 62, aci,
            10, p0[0].toFixed(4), 20, (-p0[1]).toFixed(4), 30, '0.0',
            11, p1[0].toFixed(4), 21, (-p1[1]).toFixed(4), 31, '0.0',
            12, p2[0].toFixed(4), 22, (-p2[1]).toFixed(4), 32, '0.0',
            13, p3[0].toFixed(4), 23, (-p3[1]).toFixed(4), 33, '0.0'];
    }
    return {
        getACI: getACI, line: line, circle: circle, arc: arc,
        lwpolyline: lwpolyline, text: text, point: point, solid: solid, buildFile: buildFile
    };
})();
// ═══════════════════════════════════════════════════════════════
// SECTION 2: SVG → DXF CONVERTER
// ═══════════════════════════════════════════════════════════════
var SVG2DXF = (function () {
    // Parse transform="translate(x,y) rotate(deg)" into {tx,ty,rotDeg}
    function parseTransform(tStr) {
        var tx = 0, ty = 0, rotDeg = 0;
        if (!tStr)
            return { tx: tx, ty: ty, rotDeg: rotDeg };
        var tm = tStr.match(/translate\(\s*([\-\d.e]+)[,\s]+([\-\d.e]+)\s*\)/);
        if (tm) {
            tx = parseFloat(tm[1]);
            ty = parseFloat(tm[2]);
        }
        var rm = tStr.match(/rotate\(\s*([\-\d.e]+)(?:[,\s]+([\-\d.e]+)[,\s]+([\-\d.e]+))?\s*\)/);
        if (rm) {
            rotDeg = parseFloat(rm[1]);
        }
        return { tx: tx, ty: ty, rotDeg: rotDeg };
    }
    // Apply translate + rotate to a point
    function applyTransform(x, y, tf) {
        if (tf.rotDeg !== 0) {
            var rad = tf.rotDeg * Math.PI / 180;
            var cs = Math.cos(rad), sn = Math.sin(rad);
            var rx = x * cs - y * sn, ry = x * sn + y * cs;
            x = rx;
            y = ry;
        }
        return { x: x + tf.tx, y: y + tf.ty };
    }
    // Get layer from element or nearest ancestor with data-layer
    function getLayer(el) {
        var cur = el;
        while (cur) {
            var lyr = cur.getAttribute ? cur.getAttribute('data-layer') : null;
            if (lyr)
                return lyr;
            cur = cur.parentElement;
        }
        return '0';
    }
    // Get stroke color from element (inline attr or style)
    function getStroke(el) {
        return el.getAttribute('stroke') || '#000';
    }
    // Get fill color
    function getFill(el) {
        return el.getAttribute('fill') || 'none';
    }
    // Resolve accumulated transform from root SVG down to element
    function getAccumulatedTransform(el) {
        var transforms = [];
        var cur = el;
        while (cur && cur.tagName !== 'svg') {
            var tStr = cur.getAttribute ? cur.getAttribute('transform') : null;
            if (tStr)
                transforms.unshift(parseTransform(tStr));
            cur = cur.parentElement;
        }
        var final = { tx: 0, ty: 0, rotDeg: 0 };
        for (var i = 0; i < transforms.length; i++) {
            var tf = transforms[i];
            if (final.rotDeg !== 0) {
                var rad = final.rotDeg * Math.PI / 180;
                var cs = Math.cos(rad), sn = Math.sin(rad);
                var rtx = tf.tx * cs - tf.ty * sn;
                var rty = tf.tx * sn + tf.ty * cs;
                final.tx += rtx;
                final.ty += rty;
            }
            else {
                final.tx += tf.tx;
                final.ty += tf.ty;
            }
            final.rotDeg += tf.rotDeg;
        }
        return final;
    }
    // Transform a point using accumulated transform
    function transformPt(x, y, tf) {
        if (tf.rotDeg !== 0) {
            var rad = tf.rotDeg * Math.PI / 180;
            var cs = Math.cos(rad), sn = Math.sin(rad);
            var rx = x * cs - y * sn, ry = x * sn + y * cs;
            return { x: rx + tf.tx, y: ry + tf.ty };
        }
        return { x: x + tf.tx, y: y + tf.ty };
    }
    // Scale factor: SVG units (canvas px) → mm for DXF
    function getScale() {
        return typeof ppm !== 'undefined' && ppm > 0 ? 1000 / ppm : 1;
    }
    // Parse SVG path "d" attribute for lines and arcs
    function parsePath(d) {
        var segs = [];
        if (!d)
            return segs;
        var tokens = d.match(/[MLQAZCHVmlqazchv]|[\-+]?\d*\.?\d+(?:[eE][\-+]?\d+)?/g);
        if (!tokens)
            return segs;
        var cmd = '', curX = 0, curY = 0, sx = 0, sy = 0, i = 0;
        function num() { return parseFloat(tokens[i++]); }
        while (i < tokens.length) {
            var t = tokens[i];
            if (/[A-Za-z]/.test(t)) {
                cmd = t;
                i++;
            }
            switch (cmd) {
                case 'M':
                    curX = num();
                    curY = num();
                    sx = curX;
                    sy = curY;
                    segs.push({ type: 'M', x: curX, y: curY });
                    cmd = 'L';
                    break;
                case 'L':
                    var lx = num(), ly = num();
                    segs.push({ type: 'L', x1: curX, y1: curY, x2: lx, y2: ly });
                    curX = lx;
                    curY = ly;
                    break;
                case 'H':
                    var hx = num();
                    segs.push({ type: 'L', x1: curX, y1: curY, x2: hx, y2: curY });
                    curX = hx;
                    break;
                case 'V':
                    var vy = num();
                    segs.push({ type: 'L', x1: curX, y1: curY, x2: curX, y2: vy });
                    curY = vy;
                    break;
                case 'Q':
                    var qcx = num(), qcy = num(), qx = num(), qy = num();
                    var _qN = 20, _qPx = curX, _qPy = curY;
                    for (var _qi = 1; _qi <= _qN; _qi++) {
                        var _qt = _qi / _qN;
                        var _q1t = 1 - _qt;
                        var _qNx = _q1t * _q1t * curX + 2 * _q1t * _qt * qcx + _qt * _qt * qx;
                        var _qNy = _q1t * _q1t * curY + 2 * _q1t * _qt * qcy + _qt * _qt * qy;
                        segs.push({ type: 'L', x1: _qPx, y1: _qPy, x2: _qNx, y2: _qNy });
                        _qPx = _qNx;
                        _qPy = _qNy;
                    }
                    curX = qx;
                    curY = qy;
                    break;
                case 'C':
                    var c1x = num(), c1y = num(), c2x = num(), c2y = num(), ex = num(), ey = num();
                    var _cN = 24, _cPx = curX, _cPy = curY;
                    for (var _ci = 1; _ci <= _cN; _ci++) {
                        var _ct = _ci / _cN;
                        var _c1t = 1 - _ct;
                        var _cNx = _c1t * _c1t * _c1t * curX + 3 * _c1t * _c1t * _ct * c1x + 3 * _c1t * _ct * _ct * c2x + _ct * _ct * _ct * ex;
                        var _cNy = _c1t * _c1t * _c1t * curY + 3 * _c1t * _c1t * _ct * c1y + 3 * _c1t * _ct * _ct * c2y + _ct * _ct * _ct * ey;
                        segs.push({ type: 'L', x1: _cPx, y1: _cPy, x2: _cNx, y2: _cNy });
                        _cPx = _cNx;
                        _cPy = _cNy;
                    }
                    curX = ex;
                    curY = ey;
                    break;
                case 'A':
                    var arx = num(), ary = num(), rot = num(), laf = num(), sf = num(), ax = num(), ay = num();
                    segs.push({ type: 'A', x1: curX, y1: curY, x2: ax, y2: ay, rx: arx, ry: ary, rot: rot, largeArc: laf, sweep: sf });
                    curX = ax;
                    curY = ay;
                    break;
                case 'Z':
                case 'z':
                    if (curX !== sx || curY !== sy) {
                        segs.push({ type: 'L', x1: curX, y1: curY, x2: sx, y2: sy });
                    }
                    curX = sx;
                    curY = sy;
                    break;
                default:
                    i++;
            }
        }
        return segs;
    }
    // Convert SVG arc parameters to DXF center-angle arc
    function svgArcToCenter(x1, y1, x2, y2, rx, ry, largeArcFlag, sweepFlag) {
        var r = Math.max(rx, ry);
        var dx = x2 - x1, dy = y2 - y1;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d > 2 * r)
            r = d / 2;
        var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        var h = Math.sqrt(Math.max(0, r * r - d * d / 4));
        var px = -dy / d, py = dx / d;
        var sign = (largeArcFlag !== sweepFlag) ? 1 : -1;
        var ccx = mx + sign * h * px, ccy = my + sign * h * py;
        var startAng = Math.atan2(y1 - ccy, x1 - ccx) * 180 / Math.PI;
        var endAng = Math.atan2(y2 - ccy, x2 - ccx) * 180 / Math.PI;
        return { cx: ccx, cy: ccy, r: r, startAng: startAng, endAng: endAng };
    }
    // Main converter: walk SVG DOM and emit DXF entities
    function convertSVGtoDXF(svgDoc) {
        var ents = [];
        var layerSet = {};
        var scale = getScale();
        function addLayer(name, color) {
            if (!name)
                name = '0';
            name = name.replace(/[^A-Za-z0-9_\-]/g, '_').substring(0, 31);
            if (!layerSet[name])
                layerSet[name] = { name: name, color: DXF.getACI(color || '#000'), linetype: 'CONTINUOUS' };
            return name;
        }
        addLayer('0', '#FFFFFF');
        function walkElement(el) {
            if (!el || !el.tagName)
                return;
            var tag = el.tagName.toLowerCase();
            if (tag === '#comment' || tag === 'title' || tag === 'desc' || tag === 'style' || tag === 'defs')
                return;
            if (tag === 'g' || tag === 'svg') {
                var children = el.children || el.childNodes;
                for (var i = 0; i < children.length; i++) {
                    walkElement(children[i]);
                }
                return;
            }
            var tf = getAccumulatedTransform(el);
            var layer = addLayer(getLayer(el), getStroke(el));
            var stroke = getStroke(el);
            var fill = getFill(el);
            switch (tag) {
                case 'line': {
                    var x1 = parseFloat(el.getAttribute('x1')) || 0;
                    var y1 = parseFloat(el.getAttribute('y1')) || 0;
                    var x2 = parseFloat(el.getAttribute('x2')) || 0;
                    var y2 = parseFloat(el.getAttribute('y2')) || 0;
                    var p1 = transformPt(x1, y1, tf);
                    var p2 = transformPt(x2, y2, tf);
                    ents.push.apply(ents, DXF.line(p1.x * scale, p1.y * scale, p2.x * scale, p2.y * scale, layer, stroke));
                    break;
                }
                case 'circle': {
                    var ccx = parseFloat(el.getAttribute('cx')) || 0;
                    var ccy = parseFloat(el.getAttribute('cy')) || 0;
                    var cr = parseFloat(el.getAttribute('r')) || 0;
                    if (cr < 0.01)
                        break;
                    var cp = transformPt(ccx, ccy, tf);
                    var circCol = (fill && fill !== 'none' && fill !== '#fff' && fill !== '#ffffff' && fill.indexOf('rgba(255') < 0) ? fill : stroke;
                    if (circCol === 'none')
                        circCol = '#000';
                    ents.push.apply(ents, DXF.circle(cp.x * scale, cp.y * scale, cr * scale, layer, circCol));
                    break;
                }
                case 'ellipse': {
                    var ecx = parseFloat(el.getAttribute('cx')) || 0;
                    var ecy = parseFloat(el.getAttribute('cy')) || 0;
                    var erx = parseFloat(el.getAttribute('rx')) || 0;
                    var ery = parseFloat(el.getAttribute('ry')) || 0;
                    var ep = transformPt(ecx, ecy, tf);
                    var er = Math.max(erx, ery) * scale;
                    ents.push.apply(ents, DXF.circle(ep.x * scale, ep.y * scale, er, layer, stroke));
                    break;
                }
                case 'rect': {
                    var rx2 = parseFloat(el.getAttribute('x')) || 0;
                    var ry2 = parseFloat(el.getAttribute('y')) || 0;
                    var rw = parseFloat(el.getAttribute('width')) || 0;
                    var rh = parseFloat(el.getAttribute('height')) || 0;
                    if (rw < 0.01 || rh < 0.01)
                        break;
                    var p0 = transformPt(rx2, ry2, tf);
                    var p1r = transformPt(rx2 + rw, ry2, tf);
                    var p2r = transformPt(rx2 + rw, ry2 + rh, tf);
                    var p3r = transformPt(rx2, ry2 + rh, tf);
                    var rectCol = (fill && fill !== 'none') ? stroke || fill : stroke;
                    if (rectCol === 'none')
                        rectCol = '#000';
                    ents.push.apply(ents, DXF.lwpolyline([
                        [p0.x * scale, p0.y * scale],
                        [p1r.x * scale, p1r.y * scale],
                        [p2r.x * scale, p2r.y * scale],
                        [p3r.x * scale, p3r.y * scale]
                    ], true, layer, rectCol));
                    break;
                }
                case 'polyline':
                case 'polygon': {
                    var ptsStr = el.getAttribute('points') || '';
                    var nums = ptsStr.match(/[\-+]?\d*\.?\d+/g);
                    if (!nums || nums.length < 4)
                        break;
                    var pts = [];
                    for (var pi = 0; pi < nums.length - 1; pi += 2) {
                        var pp = transformPt(parseFloat(nums[pi]), parseFloat(nums[pi + 1]), tf);
                        pts.push([pp.x * scale, pp.y * scale]);
                    }
                    var closed = (tag === 'polygon');
                    var plCol = (stroke && stroke !== 'none') ? stroke : fill;
                    if (plCol === 'none')
                        plCol = '#000';
                    ents.push.apply(ents, DXF.lwpolyline(pts, closed, layer, plCol));
                    break;
                }
                case 'path': {
                    var d = el.getAttribute('d');
                    if (!d)
                        break;
                    var pathCol = (stroke && stroke !== 'none') ? stroke : fill;
                    if (pathCol === 'none')
                        pathCol = '#000';
                    var segs = parsePath(d);
                    for (var si = 0; si < segs.length; si++) {
                        var seg = segs[si];
                        if (seg.type === 'L') {
                            var sp1 = transformPt(seg.x1, seg.y1, tf);
                            var sp2 = transformPt(seg.x2, seg.y2, tf);
                            ents.push.apply(ents, DXF.line(sp1.x * scale, sp1.y * scale, sp2.x * scale, sp2.y * scale, layer, pathCol));
                        }
                        else if (seg.type === 'A') {
                            var arcResult = svgArcToCenter(seg.x1, seg.y1, seg.x2, seg.y2, seg.rx, seg.ry, seg.largeArc, seg.sweep);
                            var acp = transformPt(arcResult.cx, arcResult.cy, tf);
                            var dxfStart = -arcResult.endAng;
                            var dxfEnd = -arcResult.startAng;
                            while (dxfStart < 0)
                                dxfStart += 360;
                            while (dxfEnd < 0)
                                dxfEnd += 360;
                            while (dxfStart >= 360)
                                dxfStart -= 360;
                            while (dxfEnd >= 360)
                                dxfEnd -= 360;
                            ents.push.apply(ents, DXF.arc(acp.x * scale, acp.y * scale, arcResult.r * scale, dxfStart, dxfEnd, layer, pathCol));
                        }
                    }
                    break;
                }
                case 'text': {
                    var tx2 = parseFloat(el.getAttribute('x')) || 0;
                    var ty2 = parseFloat(el.getAttribute('y')) || 0;
                    var txt = el.textContent || '';
                    if (!txt.trim())
                        break;
                    var fontSize = parseFloat(el.getAttribute('font-size')) || 3;
                    var tp = transformPt(tx2, ty2, tf);
                    var tCol = el.getAttribute('fill') || stroke;
                    if (tCol === 'none')
                        tCol = '#000';
                    var textRot = tf.rotDeg;
                    var dxfTextH = fontSize * scale * 0.35;
                    ents.push.apply(ents, DXF.text(tp.x * scale, tp.y * scale, dxfTextH, txt.trim(), layer, tCol, textRot));
                    break;
                }
            }
        }
        var children = svgDoc.children || svgDoc.childNodes;
        for (var i = 0; i < children.length; i++) {
            walkElement(children[i]);
        }
        var layers = Object.keys(layerSet).map(function (k) { return layerSet[k]; });
        return { entities: ents, layers: layers };
    }
    return {
        parseTransform: parseTransform,
        convertSVGtoDXF: convertSVGtoDXF,
        svgArcToCenter: svgArcToCenter
    };
})();
// ═══════════════════════════════════════════════════════════════
// SECTION 3: MASTER exportToDXF() — SVG→DXF PATH
// ═══════════════════════════════════════════════════════════════
function exportToDXF() {
    // Step 1: Generate SVG string from data model
    var svgStr = generateSVG();
    if (!svgStr) {
        alert('No elements to export — draw elements first');
        return;
    }
    // Step 2: Parse SVG into DOM
    var parser = new DOMParser();
    var svgDoc = parser.parseFromString(svgStr, 'image/svg+xml');
    var svgRoot = svgDoc.documentElement;
    // Check for parse errors
    var parseErr = svgDoc.querySelector('parsererror');
    if (parseErr) {
        alert('SVG parse error: ' + parseErr.textContent.substring(0, 200));
        return;
    }
    // Step 3: Read viewBox to get bounding box
    var vb = svgRoot.getAttribute('viewBox');
    var vbParts = vb ? vb.split(/[\s,]+/).map(Number) : [0, 0, 1000, 1000];
    var scale = typeof ppm !== 'undefined' && ppm > 0 ? 1000 / ppm : 1;
    var dxfBB = {
        x: vbParts[0] * scale,
        y: -(vbParts[1] + vbParts[3]) * scale,
        w: vbParts[2] * scale,
        h: vbParts[3] * scale
    };
    // Step 4: Convert SVG elements to DXF entities
    var result = SVG2DXF.convertSVGtoDXF(svgRoot);
    // Step 5: Convert entity arrays to flat string lines
    var entityLines = [];
    for (var i = 0; i < result.entities.length; i++) {
        entityLines.push(String(result.entities[i]));
    }
    // Step 6: Build complete DXF file
    var dxfStr = DXF.buildFile(entityLines, result.layers, dxfBB);
    // Step 7: Download
    var blob = new Blob([dxfStr], { type: 'application/dxf' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'MEP_Layout_' + new Date().toISOString().slice(0, 10) + '.dxf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
    showToast('DXF exported (SVG→DXF) — Open in AutoCAD/BricsCAD/LibreCAD', 'green');
}
console.log('\u2705 DXF Export Engine loaded (SVG\u2192DXF converter)');
//# sourceMappingURL=dxf-export.js.map