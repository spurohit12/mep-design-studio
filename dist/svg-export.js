// ═══ SVG EXPORT ENGINE — MEP Design Studio V9.22 ═══
// Generates SVG from data model for export (DXF, PDF vector, standalone SVG)
// Does NOT replace Canvas rendering — runs in parallel on-demand
// ═══════════════════════════════════════════════════════════════
// SECTION 1: SVG BUILDER UTILITY
// ═══════════════════════════════════════════════════════════════
var SVG = (function () {
    function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function attr(obj) { var r = ''; for (var k in obj) {
        if (obj[k] !== undefined && obj[k] !== null && obj[k] !== '')
            r += ' ' + k + '="' + esc(obj[k]) + '"';
    } return r; }
    function styleAttr(o) {
        var s = '';
        if (o.stroke)
            s += 'stroke:' + o.stroke + ';';
        if (o.strokeWidth !== undefined)
            s += 'stroke-width:' + o.strokeWidth + ';';
        if (o.fill)
            s += 'fill:' + o.fill + ';';
        else if (!o.noDefaultFill)
            s += 'fill:none;';
        if (o.opacity !== undefined)
            s += 'opacity:' + o.opacity + ';';
        if (o.strokeDasharray)
            s += 'stroke-dasharray:' + o.strokeDasharray + ';';
        if (o.strokeLinecap)
            s += 'stroke-linecap:' + o.strokeLinecap + ';';
        if (o.strokeLinejoin)
            s += 'stroke-linejoin:' + o.strokeLinejoin + ';';
        return s;
    }
    return {
        line: function (x1, y1, x2, y2, o) {
            o = o || {};
            return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"' +
                attr({ 'stroke': o.stroke || '#000', 'stroke-width': o.strokeWidth || 1,
                    'stroke-dasharray': o.strokeDasharray || null, 'opacity': o.opacity,
                    'stroke-linecap': o.strokeLinecap || 'round',
                    'data-layer': o.layer, 'data-entity-type': o.entityType, 'data-id': o.id }) + '/>\n';
        },
        rect: function (x, y, w, h, o) {
            o = o || {};
            return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' +
                attr({ 'fill': o.fill || 'none', 'stroke': o.stroke || null, 'stroke-width': o.strokeWidth || null,
                    'rx': o.rx || null, 'ry': o.ry || null, 'opacity': o.opacity,
                    'stroke-dasharray': o.strokeDasharray || null,
                    'data-layer': o.layer, 'data-entity-type': o.entityType, 'data-id': o.id }) + '/>\n';
        },
        circle: function (cx, cy, r, o) {
            o = o || {};
            return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"' +
                attr({ 'fill': o.fill || 'none', 'stroke': o.stroke || null, 'stroke-width': o.strokeWidth || null,
                    'opacity': o.opacity, 'stroke-dasharray': o.strokeDasharray || null,
                    'data-layer': o.layer, 'data-entity-type': o.entityType, 'data-id': o.id }) + '/>\n';
        },
        ellipse: function (cx, cy, rx, ry, o) {
            o = o || {};
            return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"' +
                attr({ 'fill': o.fill || 'none', 'stroke': o.stroke || null, 'stroke-width': o.strokeWidth || null,
                    'opacity': o.opacity,
                    'data-layer': o.layer, 'data-entity-type': o.entityType, 'data-id': o.id }) + '/>\n';
        },
        polyline: function (pts, o) {
            o = o || {};
            var pStr = pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ');
            return '<polyline points="' + pStr + '"' +
                attr({ 'fill': o.fill || 'none', 'stroke': o.stroke || '#000', 'stroke-width': o.strokeWidth || 1,
                    'stroke-dasharray': o.strokeDasharray || null, 'opacity': o.opacity,
                    'stroke-linecap': o.strokeLinecap || 'round', 'stroke-linejoin': o.strokeLinejoin || 'round',
                    'data-layer': o.layer, 'data-entity-type': o.entityType, 'data-id': o.id }) + '/>\n';
        },
        polygon: function (pts, o) {
            o = o || {};
            var pStr = pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ');
            return '<polygon points="' + pStr + '"' +
                attr({ 'fill': o.fill || 'none', 'stroke': o.stroke || '#000', 'stroke-width': o.strokeWidth || 1,
                    'stroke-dasharray': o.strokeDasharray || null, 'opacity': o.opacity,
                    'data-layer': o.layer, 'data-entity-type': o.entityType, 'data-id': o.id }) + '/>\n';
        },
        path: function (d, o) {
            o = o || {};
            return '<path d="' + d + '"' +
                attr({ 'fill': o.fill || 'none', 'stroke': o.stroke || '#000', 'stroke-width': o.strokeWidth || 1,
                    'stroke-dasharray': o.strokeDasharray || null, 'opacity': o.opacity,
                    'stroke-linecap': o.strokeLinecap || 'round', 'stroke-linejoin': o.strokeLinejoin || 'round',
                    'data-layer': o.layer, 'data-entity-type': o.entityType, 'data-id': o.id }) + '/>\n';
        },
        text: function (x, y, txt, o) {
            o = o || {};
            var anchor = o.textAnchor || 'start';
            var dBaseline = o.dominantBaseline || 'auto';
            var tStr = '<text x="' + x + '" y="' + y + '"' +
                attr({ 'fill': o.fill || '#000', 'font-size': o.fontSize || 12,
                    'font-family': o.fontFamily || 'JetBrains Mono, monospace',
                    'font-weight': o.fontWeight || null, 'font-style': o.fontStyle || null,
                    'text-anchor': anchor, 'dominant-baseline': dBaseline,
                    'transform': o.transform || null, 'opacity': o.opacity,
                    'data-layer': o.layer, 'data-entity-type': o.entityType, 'data-id': o.id }) + '>' +
                esc(txt) + '</text>\n';
            return tStr;
        },
        group: function (content, o) {
            o = o || {};
            return '<g' + attr({ 'transform': o.transform || null, 'opacity': o.opacity,
                'data-layer': o.layer, 'data-entity-type': o.entityType, 'data-id': o.id,
                'id': o.gid || null }) + '>\n' + content + '</g>\n';
        },
        defs: function (content) { return '<defs>\n' + content + '</defs>\n'; },
        use: function (href, x, y, o) {
            o = o || {};
            return '<use href="#' + href + '" x="' + x + '" y="' + y + '"' +
                attr({ 'transform': o.transform || null, 'data-layer': o.layer,
                    'data-entity-type': o.entityType, 'data-id': o.id }) + '/>\n';
        },
        comment: function (txt) { return '<!-- ' + txt + ' -->\n'; }
    };
})();
// ═══════════════════════════════════════════════════════════════
// SECTION 1B: LAYER GROUP DEFINITIONS (for export filtering)
// ═══════════════════════════════════════════════════════════════
var SVG_LAYER_GROUPS = {
    'HVAC': { label: 'HVAC (Ducts, Terminals, VRF)', color: '#2196F3' },
    'Plumbing': { label: 'Plumbing (Pipes, Fixtures, Valves)', color: '#00695C' },
    'Electrical': { label: 'Electrical (Sockets, DBs, Circuits)', color: '#F57F17' },
    'FAS': { label: 'Fire Alarm / LV Devices', color: '#D50000' },
    'Fire': { label: 'Fire Fighting (Sprinklers)', color: '#FF1744' },
    'Gas_VESDA': { label: 'Gas Suppression / VESDA', color: '#FF6F00' },
    'Architecture': { label: 'Architecture (Walls, Doors)', color: '#37474F' },
    'Annotations': { label: 'Annotations / Dimensions', color: '#333333' }
};
// ═══════════════════════════════════════════════════════════════
// SECTION 2: BOUNDING BOX CALCULATOR
// ═══════════════════════════════════════════════════════════════
function _svgBoundingBox() {
    var bx1 = Infinity, by1 = Infinity, bx2 = -Infinity, by2 = -Infinity;
    function ext(x, y, m) { m = m || 20; if (x - m < bx1)
        bx1 = x - m; if (y - m < by1)
        by1 = y - m; if (x + m > bx2)
        bx2 = x + m; if (y + m > by2)
        by2 = y + m; }
    if (typeof D !== 'undefined')
        D.forEach(function (d) { if (d && d.start && d.end) {
            ext(d.start.x, d.start.y, 50);
            ext(d.end.x, d.end.y, 50);
        } });
    if (typeof PP !== 'undefined')
        PP.forEach(function (p) { if (p && p.start && p.end) {
            ext(p.start.x, p.start.y, 10);
            ext(p.end.x, p.end.y, 10);
        } });
    if (typeof IT !== 'undefined')
        IT.forEach(function (it) { if (it)
            ext(it.x, it.y, 30); });
    if (typeof PX !== 'undefined')
        PX.forEach(function (f) { if (f)
            ext(f.x, f.y, 25); });
    if (typeof PV !== 'undefined')
        PV.forEach(function (v) { if (v)
            ext(v.x, v.y, 15); });
    if (typeof PF !== 'undefined')
        PF.forEach(function (f) { if (f && f.x !== undefined)
            ext(f.x, f.y, 15); });
    if (typeof EL_SOCKETS !== 'undefined' && EL_SOCKETS)
        EL_SOCKETS.forEach(function (s) { ext(s.x, s.y, 12); });
    if (typeof EL_DBS !== 'undefined' && EL_DBS)
        EL_DBS.forEach(function (d) { ext(d.x, d.y, 35); });
    if (typeof LV_DEVICES !== 'undefined' && LV_DEVICES)
        LV_DEVICES.forEach(function (d) { ext(d.x, d.y, 25); });
    if (typeof VRF_UNITS !== 'undefined' && VRF_UNITS)
        VRF_UNITS.forEach(function (v) { ext(v.x, v.y, 30); });
    if (typeof EL_RACEWAYS !== 'undefined' && EL_RACEWAYS)
        EL_RACEWAYS.forEach(function (rw) { if (rw && rw.start)
            ext(rw.start.x, rw.start.y, 5); if (rw && rw.end)
            ext(rw.end.x, rw.end.y, 5); });
    if (typeof EL_CTRAYS !== 'undefined' && EL_CTRAYS)
        EL_CTRAYS.forEach(function (ct) { if (ct && ct.start)
            ext(ct.start.x, ct.start.y, 8); if (ct && ct.end)
            ext(ct.end.x, ct.end.y, 8); });
    if (typeof GAS_PIPES !== 'undefined' && GAS_PIPES)
        GAS_PIPES.forEach(function (gp) { if (gp && gp.start)
            ext(gp.start.x, gp.start.y, 5); if (gp && gp.end)
            ext(gp.end.x, gp.end.y, 5); });
    if (typeof VESDA_CONDUITS !== 'undefined' && VESDA_CONDUITS)
        VESDA_CONDUITS.forEach(function (vc) { if (vc && vc.start)
            ext(vc.start.x, vc.start.y, 5); if (vc && vc.end)
            ext(vc.end.x, vc.end.y, 5); });
    if (typeof ARCH_WALLS !== 'undefined' && ARCH_WALLS)
        ARCH_WALLS.forEach(function (aw) { if (aw && aw.p1 && aw.p2) {
            ext(aw.p1.x, aw.p1.y, 15);
            ext(aw.p2.x, aw.p2.y, 15);
        } });
    if (typeof ARCH_DOORS !== 'undefined' && ARCH_DOORS)
        ARCH_DOORS.forEach(function (d) { ext(d.x, d.y, 30); });
    if (typeof ARCH_WINDOWS !== 'undefined' && ARCH_WINDOWS)
        ARCH_WINDOWS.forEach(function (w) { ext(w.x, w.y, 25); });
    if (typeof ARCH_STAIRS !== 'undefined' && ARCH_STAIRS)
        ARCH_STAIRS.forEach(function (s) { ext(s.x, s.y, 30); });
    if (typeof ARCH_FALSECEILS !== 'undefined' && ARCH_FALSECEILS)
        ARCH_FALSECEILS.forEach(function (fc) { if (fc && fc.areaRef && fc.areaRef.pts)
            fc.areaRef.pts.forEach(function (pt) { ext(pt.x, pt.y, 10); }); });
    if (typeof TX !== 'undefined')
        TX.forEach(function (t) { if (t)
            ext(t.x, t.y, 40); if (t && t.anchor)
            ext(t.anchor.x, t.anchor.y, 10); });
    if (typeof MEAS !== 'undefined')
        MEAS.forEach(function (m) { if (m && m.p1 && m.p2) {
            ext(m.p1.x, m.p1.y, 15);
            ext(m.p2.x, m.p2.y, 15);
        } });
    if (typeof REF_LINES !== 'undefined' && REF_LINES)
        REF_LINES.forEach(function (rl) { if (rl && rl.p1 && rl.p2) {
            ext(rl.p1.x, rl.p1.y, 10);
            ext(rl.p2.x, rl.p2.y, 10);
        } });
    if (typeof AREAS !== 'undefined')
        AREAS.forEach(function (a) { if (a && a.pts)
            a.pts.forEach(function (pt) { ext(pt.x, pt.y, 10); }); });
    if (typeof ZONES !== 'undefined')
        ZONES.forEach(function (z) { if (z && z.pts)
            z.pts.forEach(function (pt) { ext(pt.x, pt.y, 10); }); });
    if (typeof EQ_GT !== 'undefined' && EQ_GT)
        EQ_GT.forEach(function (g) { ext(g.x, g.y, 25); });
    if (typeof EQ_LS !== 'undefined' && EQ_LS)
        EQ_LS.forEach(function (l) { ext(l.x, l.y, 30); });
    if (typeof PIPE_SOURCES !== 'undefined' && PIPE_SOURCES)
        PIPE_SOURCES.forEach(function (s) { ext(s.x, s.y, 20); });
    if (typeof RISERS !== 'undefined' && RISERS)
        RISERS.forEach(function (r) { ext(r.x, r.y, 40); });
    if (typeof FLOW_ARROWS !== 'undefined' && FLOW_ARROWS)
        FLOW_ARROWS.forEach(function (fa) { ext(fa.x, fa.y, 10); });
    if (typeof PIPE_DROPS !== 'undefined' && PIPE_DROPS)
        PIPE_DROPS.forEach(function (pd) { if (pd && pd.x !== undefined)
            ext(pd.x, pd.y, 10); });
    if (bx1 === Infinity)
        return null;
    var mg = 40;
    bx1 -= mg;
    by1 -= mg;
    bx2 += mg;
    by2 += mg;
    return { x: bx1, y: by1, w: bx2 - bx1, h: by2 - by1 };
}
// ═══════════════════════════════════════════════════════════════
// SECTION 3: DUCT RENDERER
// ═══════════════════════════════════════════════════════════════
function svgDuctSegment(d, shortMap) {
    if (!d || !d.start || !d.end)
        return '';
    var col = COL[d.type] || '#999';
    var x1 = d.start.x, y1 = d.start.y, x2 = d.end.x, y2 = d.end.y;
    // Apply shortening at junctions (like canvas pre-pass)
    if (shortMap) {
        var _sdx = x2 - x1, _sdy = y2 - y1, _slen = Math.sqrt(_sdx * _sdx + _sdy * _sdy);
        if (_slen > 1) {
            var _udx = _sdx / _slen, _udy = _sdy / _slen;
            var ss = shortMap[d.id + '_start'] || 0;
            var se = shortMap[d.id + '_end'] || 0;
            if (ss > 0) {
                x1 += _udx * ss;
                y1 += _udy * ss;
            }
            if (se > 0) {
                x2 -= _udx * se;
                y2 -= _udy * se;
            }
        }
    }
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy);
    if (len < 2)
        return '';
    var out = '';
    var lyr = 'HVAC-DUCT-' + d.type.toUpperCase();
    var lw = 0.8;
    var isDash = d.type === 'return' || d.type === 'exhaust' || d.type === 'toilet';
    // Flex duct
    if (d._flex) {
        var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
        var hw = mm2px(d.width || d.w || d.dia || 200) / 2;
        var wAmp = 2, wFreq = 6;
        // Build wavy path for both sides
        var pathTop = 'M', pathBot = 'M';
        for (var t = 0; t <= len; t += 2) {
            var w = Math.sin(t / wFreq * Math.PI * 2) * wAmp;
            var px1 = x1 + ux * t + nx * (hw + w);
            var py1 = y1 + uy * t + ny * (hw + w);
            var px2 = x1 + ux * t - nx * (hw + w);
            var py2 = y1 + uy * t - ny * (hw + w);
            pathTop += (t === 0 ? '' : ' L') + px1.toFixed(2) + ',' + py1.toFixed(2);
            pathBot += (t === 0 ? '' : ' L') + px2.toFixed(2) + ',' + py2.toFixed(2);
        }
        out += SVG.path(pathTop, { stroke: col, strokeWidth: lw, opacity: 0.75, layer: lyr, entityType: 'flex-duct', id: d.id });
        out += SVG.path(pathBot, { stroke: col, strokeWidth: lw, opacity: 0.75, layer: lyr });
        // Dashed centerline
        out += SVG.line(x1, y1, x2, y2, { stroke: col, strokeWidth: 0.5, strokeDasharray: '4 3', layer: lyr });
        // Endpoint markers removed — distort in DXF export
        return out;
    }
    // 2D double-line duct (both edges showing duct width)
    var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    var hw = mm2px(d.width || d.w || d.dia || 400) / 2;
    if (hw < 2)
        hw = 2;
    var offX = nx * hw, offY = ny * hw;
    // Filled duct body (light fill)
    var fillOpacity = 0.08;
    out += SVG.polygon([[x1 + offX, y1 + offY], [x2 + offX, y2 + offY], [x2 - offX, y2 - offY], [x1 - offX, y1 - offY]], { stroke: 'none', strokeWidth: 0, fill: col, opacity: fillOpacity, layer: lyr, entityType: 'duct', id: d.id });
    // Top edge
    out += SVG.line(x1 + offX, y1 + offY, x2 + offX, y2 + offY, { stroke: col, strokeWidth: 0.4,
        strokeDasharray: isDash ? '6 4' : null, layer: lyr });
    // Bottom edge
    out += SVG.line(x1 - offX, y1 - offY, x2 - offX, y2 - offY, { stroke: col, strokeWidth: 0.4,
        strokeDasharray: isDash ? '6 4' : null, layer: lyr });
    // No center line — only two outer edges per user requirement
    // Insulation hatching
    if (d.insulation && d.insulation !== 'None' && d.insulation !== 'none') {
        var insRec = typeof insDB !== 'undefined' ? insDB[d.insulation] : null;
        if (insRec && insRec.t > 0) {
            var insPos = d.insulPos || 'External';
            var ux2 = dx / len, uy2 = dy / len, nx2 = -uy2, ny2 = ux2;
            var hw2 = mm2px(d.width || d.w || d.dia || 300) / 2;
            var insT = mm2px(insRec.t);
            var insCol = '#26A69A';
            var ik = d.insulation;
            if (ik.startsWith('NR'))
                insCol = '#00897B';
            else if (ik.startsWith('PE') || ik.startsWith('XPE'))
                insCol = '#42A5F5';
            else if (ik.startsWith('EF'))
                insCol = '#26A69A';
            else if (ik.startsWith('GW'))
                insCol = '#FDD835';
            else if (ik.startsWith('RW'))
                insCol = '#FF8A65';
            else if (ik.startsWith('PIR') || ik.startsWith('PUF') || ik.startsWith('PF'))
                insCol = '#AB47BC';
            else if (ik === 'AS-20')
                insCol = '#78909C';
            if (insPos === 'External' || insPos === 'Both') {
                var eo = hw2 + insT, ei = hw2;
                // Boundary lines
                out += SVG.line(x1 + nx2 * eo, y1 + ny2 * eo, x2 + nx2 * eo, y2 + ny2 * eo, { stroke: insCol, strokeWidth: 0.6, opacity: 0.35, layer: lyr + '-INS' });
                out += SVG.line(x1 - nx2 * eo, y1 - ny2 * eo, x2 - nx2 * eo, y2 - ny2 * eo, { stroke: insCol, strokeWidth: 0.6, opacity: 0.35, layer: lyr + '-INS' });
                out += SVG.line(x1 + nx2 * ei, y1 + ny2 * ei, x2 + nx2 * ei, y2 + ny2 * ei, { stroke: insCol, strokeWidth: 0.6, opacity: 0.35, layer: lyr + '-INS' });
                out += SVG.line(x1 - nx2 * ei, y1 - ny2 * ei, x2 - nx2 * ei, y2 - ny2 * ei, { stroke: insCol, strokeWidth: 0.6, opacity: 0.35, layer: lyr + '-INS' });
                // Diagonal hatch
                var hSp = 4;
                for (var ht = 0; ht < len; ht += hSp) {
                    var bx = x1 + ux2 * ht, by = y1 + uy2 * ht;
                    out += SVG.line(bx + nx2 * ei, by + ny2 * ei, bx + ux2 * hSp * 0.5 + nx2 * eo, by + uy2 * hSp * 0.5 + ny2 * eo, { stroke: insCol, strokeWidth: 0.4, opacity: 0.35, layer: lyr + '-INS' });
                    out += SVG.line(bx - nx2 * ei, by - ny2 * ei, bx + ux2 * hSp * 0.5 - nx2 * eo, by + uy2 * hSp * 0.5 - ny2 * eo, { stroke: insCol, strokeWidth: 0.4, opacity: 0.35, layer: lyr + '-INS' });
                }
            }
            if (insPos === 'Internal' || insPos === 'Both') {
                var ii = Math.max(hw2 - insT, 1), io = hw2;
                out += SVG.line(x1 + nx2 * io, y1 + ny2 * io, x2 + nx2 * io, y2 + ny2 * io, { stroke: insCol, strokeWidth: 0.6, opacity: 0.3, layer: lyr + '-INS' });
                out += SVG.line(x1 - nx2 * io, y1 - ny2 * io, x2 - nx2 * io, y2 - ny2 * io, { stroke: insCol, strokeWidth: 0.6, opacity: 0.3, layer: lyr + '-INS' });
                out += SVG.line(x1 + nx2 * ii, y1 + ny2 * ii, x2 + nx2 * ii, y2 + ny2 * ii, { stroke: insCol, strokeWidth: 0.6, opacity: 0.3, layer: lyr + '-INS' });
                out += SVG.line(x1 - nx2 * ii, y1 - ny2 * ii, x2 - nx2 * ii, y2 - ny2 * ii, { stroke: insCol, strokeWidth: 0.6, opacity: 0.3, layer: lyr + '-INS' });
                for (var ht2 = 0; ht2 < len; ht2 += 4) {
                    var bx2a = x1 + ux2 * ht2, by2a = y1 + uy2 * ht2;
                    out += SVG.line(bx2a + nx2 * io, by2a + ny2 * io, bx2a - ux2 * 2 + nx2 * ii, by2a - uy2 * 2 + ny2 * ii, { stroke: insCol, strokeWidth: 0.4, opacity: 0.3, layer: lyr + '-INS' });
                    out += SVG.line(bx2a - nx2 * io, by2a - ny2 * io, bx2a - ux2 * 2 - nx2 * ii, by2a - uy2 * 2 - ny2 * ii, { stroke: insCol, strokeWidth: 0.4, opacity: 0.3, layer: lyr + '-INS' });
                }
            }
        }
    }
    // Endpoint markers removed — they export as large circles in DXF and distort bends
    // Size label — offset from outer edge (no background rect)
    // Only label segments longer than 1m to reduce DXF clutter
    var _segLenM = len / ppm;
    if (typeof showAllLabels !== 'undefined' && showAllLabels && _segLenM >= 1.0) {
        var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        var ang = Math.atan2(dy, dx);
        var labelAng = ang;
        if (labelAng > Math.PI / 2)
            labelAng -= Math.PI;
        if (labelAng < -Math.PI / 2)
            labelAng += Math.PI;
        var angDeg = labelAng * 180 / Math.PI;
        var sizeStr = dSzStr(d);
        var elevStr = d.elev ? 'EL:' + d.elev + 'mm' : '';
        var cfmStr = d.cfm > 0 ? d.cfm + ' CFM' : '';
        var lenM = _segLenM.toFixed(1);
        // Offset below outer edge (opposite side from main label)
        var _slPnx = -Math.sin(labelAng), _slPny = Math.cos(labelAng);
        var _slHW = mm2px(d.width || d.w || d.dia || 400) / 2;
        var _slGap = 75 / 1000 * ppm;
        var _slOff = _slHW + _slGap;
        var _slX = mx - _slPnx * _slOff, _slY = my - _slPny * _slOff; // Opposite side
        var lblContent = '';
        // Size text (no background) — smaller font for DXF clarity
        lblContent += SVG.text(0, 0, sizeStr, { fill: col, fontSize: 3.5, fontWeight: 'bold', textAnchor: 'middle',
            dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace', layer: lyr + '-LBL' });
        // Elevation
        if (elevStr) {
            lblContent += SVG.text(0, 4, elevStr, { fill: '#1565C0', fontSize: 2.5, textAnchor: 'middle',
                dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace', layer: lyr + '-LBL' });
        }
        out += SVG.group(lblContent, { transform: 'translate(' + _slX.toFixed(2) + ',' + _slY.toFixed(2) + ') rotate(' + angDeg.toFixed(1) + ')', layer: lyr + '-LBL' });
    }
    // Duct label (tag + type + AHU + CFM) — only on segments >= 1m
    var mx2 = (x1 + x2) / 2, my2 = (y1 + y2) / 2;
    var ddx = x2 - x1, ddy = y2 - y1, dlen = Math.sqrt(ddx * ddx + ddy * ddy);
    if (dlen >= 5 && _segLenM >= 1.0) {
        var ang2 = Math.atan2(ddy, ddx);
        if (ang2 > Math.PI / 2)
            ang2 -= Math.PI;
        if (ang2 < -Math.PI / 2)
            ang2 += Math.PI;
        var pnx = -Math.sin(ang2), pny = Math.cos(ang2);
        // 75mm above outer edge of duct (increased gap to prevent overlap)
        var ductHW = mm2px(d.width || d.w || d.dia || 400) / 2;
        var labelGapD = 75 / 1000 * ppm;
        var offDist = ductHW + labelGapD;
        var lx = mx2 + pnx * offDist + (d._labelOx || 0);
        var ly = my2 + pny * offDist + (d._labelOy || 0);
        var fs = d._labelSize || ((typeof ductLabelSize !== 'undefined') ? ductLabelSize : 4);
        var topTxt = d.tag + ' [' + d.type.toUpperCase() + ']' + (d.ahuSys ? ' {' + d.ahuSys + '}' : '') + (d.cfm ? ' ' + d.cfm + 'CFM' : '');
        var angDeg2 = ang2 * 180 / Math.PI;
        var lblG = '';
        lblG += SVG.text(0, 0, topTxt, { fill: col, fontSize: fs, fontWeight: 'bold', textAnchor: 'middle',
            dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace', layer: lyr + '-TAG' });
        out += SVG.group(lblG, { transform: 'translate(' + lx.toFixed(2) + ',' + ly.toFixed(2) + ') rotate(' + angDeg2.toFixed(1) + ')', layer: lyr + '-TAG' });
    }
    return out;
}
// ═══════════════════════════════════════════════════════════════
// SECTION 3B: DUCT FITTING SVG RENDERERS
// ═══════════════════════════════════════════════════════════════
// SVG half-width: uses physical mm→px (no canvas zoom scaling like _d2dHW)
function _svgHW(widthMM, heightMM, shape) {
    var planW = widthMM || 400;
    if (shape === 'Round')
        planW = widthMM || 300;
    return mm2px(planW) / 2;
}
// SVG line-width constants (no zoom dependency)
var _svgLwMed = 0.6, _svgLwThin = 0.3;
// Compute duct body shortening for SVG export (mirrors canvas pre-passes)
function _computeSvgDuctShortening() {
    var shortMap = {}, bodyGaps = {};
    if (typeof _ductJunctionMap === 'undefined')
        return shortMap;
    // Pre-pass 1: Elbow shortening
    Object.values(_ductJunctionMap).forEach(function (jn) {
        if (jn.type.indexOf('elbow') !== 0 || jn.ducts.length < 2)
            return;
        var d1 = jn.ducts[0], d2 = jn.ducts[1];
        var maxW = Math.max(d1.width, d2.width);
        var hw = _svgHW(maxW, Math.max(d1.height, d2.height), d1.shape);
        var a1 = d1.angle, a2 = d2.angle;
        var _ep1 = _ductEntryPt(d1);
        var p1x = _ep1.x - jn.x, p1y = _ep1.y - jn.y;
        var _ep2 = _ductEntryPt(d2);
        var p2x = _ep2.x - jn.x, p2y = _ep2.y - jn.y;
        var ca1 = Math.cos(a1), sa1 = Math.sin(a1), ca2 = Math.cos(a2), sa2 = Math.sin(a2);
        var det = ca1 * (-sa2) - (-ca2) * sa1;
        if (Math.abs(det) < 0.01)
            return;
        var dpx = p2x - p1x, dpy = p2y - p1y;
        var t = (-sa2 * dpx + ca2 * dpy) / det;
        var cornerX = p1x + t * ca1, cornerY = p1y + t * sa1;
        var r1 = Math.sqrt((cornerX - p1x) ** 2 + (cornerY - p1y) ** 2);
        var r2 = Math.sqrt((cornerX - p2x) ** 2 + (cornerY - p2y) ** 2);
        var diff = Math.abs(a2 - a1);
        if (diff > Math.PI)
            diff = 2 * Math.PI - diff;
        var halfAng = diff / 2;
        var tanHA = Math.tan(halfAng);
        if (tanHA < 0.1)
            tanHA = 0.1;
        var minBendR = hw * 1.3;
        var _ovE1 = (typeof DUCT_JN_OVERRIDES !== 'undefined') ? DUCT_JN_OVERRIDES[_jnKey(jn)] || {} : {};
        var bendR = _ovE1.bendRMult ? Math.max(hw * _ovE1.bendRMult, minBendR) : Math.max((r1 + r2) / 2, minBendR);
        var tangentLen = bendR / tanHA;
        var s1 = Math.max(0, tangentLen - r1);
        if (s1 > 0 && d1.duct.id)
            shortMap[d1.duct.id + '_' + d1.endpoint] = Math.max(shortMap[d1.duct.id + '_' + d1.endpoint] || 0, s1);
        var s2 = Math.max(0, tangentLen - r2);
        if (s2 > 0 && d2.duct.id)
            shortMap[d2.duct.id + '_' + d2.endpoint] = Math.max(shortMap[d2.duct.id + '_' + d2.endpoint] || 0, s2);
    });
    // Pre-pass 2: Reducer / ShapeTransition shortening
    Object.values(_ductJunctionMap).forEach(function (jn) {
        if (jn.type !== 'reducer' && jn.type !== 'shapeTransition')
            return;
        if (jn.ducts.length < 2)
            return;
        var d1 = jn.ducts[0], d2 = jn.ducts[1];
        var hw1 = _svgHW(d1.width, d1.height, d1.shape);
        var hw2 = _svgHW(d2.width, d2.height, d2.shape);
        var hwDiff = Math.abs(hw1 - hw2);
        var _ovR = (typeof DUCT_JN_OVERRIDES !== 'undefined') ? DUCT_JN_OVERRIDES[_jnKey(jn)] || {} : {};
        var taperAng = (_ovR.taperAngle || (typeof _duct2DTaperAngle !== 'undefined' ? _duct2DTaperAngle : 30)) * Math.PI / 180;
        var taperHalfLen = hwDiff > 0.5 ? hwDiff / Math.tan(taperAng) : Math.max(hw1, hw2) * 0.5;
        if (d1.duct.id) {
            var k1 = d1.duct.id + '_' + d1.endpoint;
            shortMap[k1] = Math.max(shortMap[k1] || 0, taperHalfLen);
        }
        if (d2.duct.id) {
            var k2 = d2.duct.id + '_' + d2.endpoint;
            shortMap[k2] = Math.max(shortMap[k2] || 0, taperHalfLen);
        }
        jn._svgTaperHalfLen = taperHalfLen;
    });
    // Pre-pass 3: Tee/Wye shortening
    Object.values(_ductJunctionMap).forEach(function (jn) {
        if (jn.type !== 'tee' && jn.type !== 'wye')
            return;
        if (jn.count !== 3 || jn._branch === undefined)
            return;
        var dA = jn.ducts[jn._throughA], dB = jn.ducts[jn._throughB], dBr = jn.ducts[jn._branch];
        var hwA = _svgHW(dA.width, dA.height, dA.shape);
        var hwB = _svgHW(dB.width, dB.height, dB.shape);
        var hwBr = _svgHW(dBr.width, dBr.height, dBr.shape);
        var hwMain = Math.max(hwA, hwB);
        var _ov3 = (typeof DUCT_JN_OVERRIDES !== 'undefined') ? DUCT_JN_OVERRIDES[_jnKey(jn)] || {} : {};
        var bodyLen = hwMain * (_ov3.bodyLenMult || (typeof _duct2DWyeBodyLen !== 'undefined' ? _duct2DWyeBodyLen : 1.5));
        var branchAbs = Math.abs(jn._branchOff);
        var sinBr = Math.sin(branchAbs);
        if (sinBr < 0.2)
            sinBr = 0.2;
        var branchProj = hwBr / sinBr;
        bodyLen = Math.max(bodyLen, branchProj + hwMain * 0.3);
        var brBodyLen = hwMain * (_ov3.brBodyLenMult || 3.0);
        jn._svgBodyLen = bodyLen;
        jn._svgBrBodyLen = brBodyLen;
        // Through-run A
        var pA = _ductEntryPt(dA);
        if (dA._virtual) {
            if (!bodyGaps[dA.duct.id])
                bodyGaps[dA.duct.id] = [];
            bodyGaps[dA.duct.id].push({ cx: jn.x, cy: jn.y, halfLen: bodyLen });
        }
        else if (dA.duct.id) {
            var kA = dA.duct.id + '_' + dA.endpoint;
            var distA = Math.sqrt((pA.x - jn.x) ** 2 + (pA.y - jn.y) ** 2);
            shortMap[kA] = Math.max(shortMap[kA] || 0, bodyLen + distA);
        }
        // Through-run B
        var pB = _ductEntryPt(dB);
        if (dB._virtual) {
            if (!bodyGaps[dB.duct.id])
                bodyGaps[dB.duct.id] = [];
            bodyGaps[dB.duct.id].push({ cx: jn.x, cy: jn.y, halfLen: bodyLen });
        }
        else if (dB.duct.id) {
            var kB = dB.duct.id + '_' + dB.endpoint;
            var distB = Math.sqrt((pB.x - jn.x) ** 2 + (pB.y - jn.y) ** 2);
            shortMap[kB] = Math.max(shortMap[kB] || 0, bodyLen + distB);
        }
        // Branch
        var pBr = _ductEntryPt(dBr);
        if (dBr.duct.id) {
            var kBr = dBr.duct.id + '_' + dBr.endpoint;
            var distBr = Math.sqrt((pBr.x - jn.x) ** 2 + (pBr.y - jn.y) ** 2);
            shortMap[kBr] = Math.max(shortMap[kBr] || 0, brBodyLen + distBr);
        }
    });
    return shortMap;
}
// ── SVG ELBOW ──
function svgDuctElbow(jn, lyr) {
    if (jn.ducts.length < 2)
        return '';
    var d1 = jn.ducts[0], d2 = jn.ducts[1];
    var col = COL[d1.type] || '#999';
    var maxW = Math.max(d1.width, d2.width);
    var hw = _svgHW(maxW, Math.max(d1.height, d2.height), d1.shape);
    var a1 = d1.angle, a2 = d2.angle;
    var diff = Math.abs(a2 - a1);
    if (diff > Math.PI)
        diff = 2 * Math.PI - diff;
    var bendDeg = 180 - Math.round(diff * 180 / Math.PI);
    // Corner point
    var p1x = d1.duct[d1.endpoint].x - jn.x, p1y = d1.duct[d1.endpoint].y - jn.y;
    var p2x = d2.duct[d2.endpoint].x - jn.x, p2y = d2.duct[d2.endpoint].y - jn.y;
    var ca1 = Math.cos(a1), sa1 = Math.sin(a1), ca2 = Math.cos(a2), sa2 = Math.sin(a2);
    var det = ca1 * (-sa2) - (-ca2) * sa1;
    var cornerX = 0, cornerY = 0, bendR = hw * 1.5;
    if (Math.abs(det) > 0.01) {
        var dpx = p2x - p1x, dpy = p2y - p1y;
        var t = (-sa2 * dpx + ca2 * dpy) / det;
        cornerX = p1x + t * ca1;
        cornerY = p1y + t * sa1;
        var r1 = Math.sqrt((cornerX - p1x) ** 2 + (cornerY - p1y) ** 2);
        var r2 = Math.sqrt((cornerX - p2x) ** 2 + (cornerY - p2y) ** 2);
        bendR = (r1 + r2) / 2;
    }
    var _ovE = (typeof DUCT_JN_OVERRIDES !== 'undefined') ? DUCT_JN_OVERRIDES[_jnKey(jn)] || {} : {};
    if (_ovE.bendRMult)
        bendR = hw * _ovE.bendRMult;
    if (bendR < hw * 1.3)
        bendR = hw * 1.3;
    var outerR = bendR + hw, innerR = Math.max(bendR - hw, 0);
    // Bisector and arc center
    var bisect = Math.atan2(Math.sin(a1) + Math.sin(a2), Math.cos(a1) + Math.cos(a2));
    var halfAng = diff / 2;
    var sinHA = Math.sin(halfAng);
    if (sinHA < 0.1)
        sinHA = 0.1;
    var centerDist = bendR / sinHA;
    var cx0 = jn.x + cornerX + Math.cos(bisect) * centerDist;
    var cy0 = jn.y + cornerY + Math.sin(bisect) * centerDist;
    // Arc angles
    var antiB = bisect + Math.PI;
    function _ad(a, b) { var d2 = a - b; while (d2 > Math.PI)
        d2 -= 2 * Math.PI; while (d2 < -Math.PI)
        d2 += 2 * Math.PI; return Math.abs(d2); }
    var p1a = a1 + Math.PI / 2, p1b = a1 - Math.PI / 2;
    var arcA1 = (_ad(p1a, antiB) < _ad(p1b, antiB)) ? p1a : p1b;
    var p2a = a2 + Math.PI / 2, p2b = a2 - Math.PI / 2;
    var arcA2 = (_ad(p2a, antiB) < _ad(p2b, antiB)) ? p2a : p2b;
    var arcDiff = arcA2 - arcA1;
    while (arcDiff > Math.PI)
        arcDiff -= 2 * Math.PI;
    while (arcDiff < -Math.PI)
        arcDiff += 2 * Math.PI;
    var sweepFlag = arcDiff > 0 ? 0 : 1; // SVG sweep: 0=CCW, 1=CW
    var out = '';
    // Outer arc
    var o1x = cx0 + Math.cos(arcA1) * outerR, o1y = cy0 + Math.sin(arcA1) * outerR;
    var o2x = cx0 + Math.cos(arcA2) * outerR, o2y = cy0 + Math.sin(arcA2) * outerR;
    var largeArc = Math.abs(arcDiff) > Math.PI ? 1 : 0;
    out += SVG.path('M' + o1x.toFixed(2) + ',' + o1y.toFixed(2) + ' A' + outerR.toFixed(2) + ',' + outerR.toFixed(2) + ' 0 ' + largeArc + ' ' + sweepFlag + ' ' + o2x.toFixed(2) + ',' + o2y.toFixed(2), { stroke: col, strokeWidth: _svgLwMed, layer: lyr, entityType: 'elbow', id: 'elbow-' + jn.x.toFixed(0) + '-' + jn.y.toFixed(0) });
    // Inner arc
    if (innerR > 0.5) {
        var i1x = cx0 + Math.cos(arcA1) * innerR, i1y = cy0 + Math.sin(arcA1) * innerR;
        var i2x = cx0 + Math.cos(arcA2) * innerR, i2y = cy0 + Math.sin(arcA2) * innerR;
        out += SVG.path('M' + i1x.toFixed(2) + ',' + i1y.toFixed(2) + ' A' + innerR.toFixed(2) + ',' + innerR.toFixed(2) + ' 0 ' + largeArc + ' ' + sweepFlag + ' ' + i2x.toFixed(2) + ',' + i2y.toFixed(2), { stroke: col, strokeWidth: _svgLwThin, layer: lyr });
    }
    // Turning vanes
    var nVanes = bendDeg > 60 ? 4 : bendDeg > 30 ? 3 : 2;
    for (var vi = 1; vi < nVanes; vi++) {
        var vAng = arcA1 + arcDiff * vi / nVanes;
        out += SVG.line(cx0 + Math.cos(vAng) * innerR, cy0 + Math.sin(vAng) * innerR, cx0 + Math.cos(vAng) * outerR, cy0 + Math.sin(vAng) * outerR, { stroke: col, strokeWidth: _svgLwThin, opacity: 0.35, layer: lyr });
    }
    // Angle label
    var midA = arcA1 + arcDiff / 2;
    var labelR = outerR + 6;
    out += SVG.text(cx0 + Math.cos(midA) * labelR, cy0 + Math.sin(midA) * labelR, bendDeg + '\u00B0', { fill: col, fontSize: 4, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', layer: lyr });
    return out;
}
// ── SVG TEE ──
function svgDuctTee(jn, lyr) {
    if (jn.count !== 3 || jn._branch === undefined)
        return '';
    var dA = jn.ducts[jn._throughA], dB = jn.ducts[jn._throughB], dBr = jn.ducts[jn._branch];
    var col = COL[dA.type] || '#999';
    var hwA = _svgHW(dA.width, dA.height, dA.shape);
    var hwB = _svgHW(dB.width, dB.height, dB.shape);
    var hwBr = _svgHW(dBr.width, dBr.height, dBr.shape);
    var hwMain = Math.max(hwA, hwB);
    var bodyLen = jn._svgBodyLen || hwMain * 1.5;
    var brBodyLen = jn._svgBrBodyLen || hwMain * 2.0 + hwBr * 1.0;
    var dAx = Math.cos(dA.angle), dAy = Math.sin(dA.angle);
    var dBx = Math.cos(dB.angle), dBy = Math.sin(dB.angle);
    var dBrx = Math.cos(dBr.angle), dBry = Math.sin(dBr.angle);
    var mDx = (dBx - dAx) / 2, mDy = (dBy - dAy) / 2;
    var mL = Math.sqrt(mDx * mDx + mDy * mDy);
    if (mL < 0.01) {
        mDx = 1;
        mDy = 0;
        mL = 1;
    }
    mDx /= mL;
    mDy /= mL;
    var pX = -mDy, pY = mDx;
    if (dBrx * pX + dBry * pY < 0) {
        pX = -pX;
        pY = -pY;
    }
    var pAe = _ductEntryPt(dA), pBe = _ductEntryPt(dB), pBre = _ductEntryPt(dBr);
    var distA = Math.sqrt((pAe.x - jn.x) ** 2 + (pAe.y - jn.y) ** 2);
    var distB = Math.sqrt((pBe.x - jn.x) ** 2 + (pBe.y - jn.y) ** 2);
    var distBr = Math.sqrt((pBre.x - jn.x) ** 2 + (pBre.y - jn.y) ** 2);
    var cAx = jn.x + dAx * (bodyLen + distA), cAy = jn.y + dAy * (bodyLen + distA);
    var cBx = jn.x + dBx * (bodyLen + distB), cBy = jn.y + dBy * (bodyLen + distB);
    var pAx = -dAy, pAy = dAx;
    if (pAx * pX + pAy * pY < 0) {
        pAx = -pAx;
        pAy = -pAy;
    }
    var pBx = -dBy, pBy = dBx;
    if (pBx * pX + pBy * pY < 0) {
        pBx = -pBx;
        pBy = -pBy;
    }
    var At_x = cAx - pAx * hwA, At_y = cAy - pAy * hwA;
    var Ab_x = cAx + pAx * hwA, Ab_y = cAy + pAy * hwA;
    var Bt_x = cBx - pBx * hwB, Bt_y = cBy - pBy * hwB;
    var Bb_x = cBx + pBx * hwB, Bb_y = cBy + pBy * hwB;
    var To_L_x = jn.x - mDx * hwBr + pX * hwMain, To_L_y = jn.y - mDy * hwBr + pY * hwMain;
    var To_R_x = jn.x + mDx * hwBr + pX * hwMain, To_R_y = jn.y + mDy * hwBr + pY * hwMain;
    var BrL_x = To_L_x + dBrx * (brBodyLen + distBr), BrL_y = To_L_y + dBry * (brBodyLen + distBr);
    var BrR_x = To_R_x + dBrx * (brBodyLen + distBr), BrR_y = To_R_y + dBry * (brBodyLen + distBr);
    var out = '';
    // Top wall
    out += SVG.line(At_x, At_y, Bt_x, Bt_y, { stroke: col, strokeWidth: _svgLwMed, layer: lyr, entityType: 'tee', id: 'tee-' + jn.x.toFixed(0) + '-' + jn.y.toFixed(0) });
    // Bottom wall A side → opening
    out += SVG.line(Ab_x, Ab_y, To_L_x, To_L_y, { stroke: col, strokeWidth: _svgLwMed, layer: lyr });
    // Bottom wall opening → B side
    out += SVG.line(To_R_x, To_R_y, Bb_x, Bb_y, { stroke: col, strokeWidth: _svgLwMed, layer: lyr });
    // Branch walls
    var colBr = COL[dBr.type] || col;
    out += SVG.line(To_L_x, To_L_y, BrL_x, BrL_y, { stroke: colBr, strokeWidth: _svgLwMed, layer: lyr });
    out += SVG.line(To_R_x, To_R_y, BrR_x, BrR_y, { stroke: colBr, strokeWidth: _svgLwMed, layer: lyr });
    // End caps
    out += SVG.line(At_x, At_y, Ab_x, Ab_y, { stroke: col, strokeWidth: _svgLwThin, layer: lyr });
    out += SVG.line(Bt_x, Bt_y, Bb_x, Bb_y, { stroke: col, strokeWidth: _svgLwThin, layer: lyr });
    out += SVG.line(BrL_x, BrL_y, BrR_x, BrR_y, { stroke: colBr, strokeWidth: _svgLwThin, layer: lyr });
    // Label
    var bDeg = Math.round(Math.abs(jn._branchOff) * 180 / Math.PI);
    var lx = jn.x + dBrx * brBodyLen * 0.4, ly = jn.y + dBry * brBodyLen * 0.4;
    out += SVG.text(lx, ly, 'T ' + bDeg + '\u00B0', { fill: col, fontSize: 4, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', layer: lyr });
    return out;
}
// ── SVG WYE ──
function svgDuctWye(jn, lyr) {
    if (jn.count !== 3 || jn._branch === undefined)
        return '';
    var dA = jn.ducts[jn._throughA], dB = jn.ducts[jn._throughB], dBr = jn.ducts[jn._branch];
    var col = COL[dA.type] || '#999';
    var hwA = _svgHW(dA.width, dA.height, dA.shape);
    var hwB = _svgHW(dB.width, dB.height, dB.shape);
    var hwBr = _svgHW(dBr.width, dBr.height, dBr.shape);
    var hwMain = Math.max(hwA, hwB);
    var bodyLen = jn._svgBodyLen || hwMain * 1.5;
    var brBodyLen = jn._svgBrBodyLen || hwMain * 2.0 + hwBr * 1.0;
    var dAx = Math.cos(dA.angle), dAy = Math.sin(dA.angle);
    var dBx = Math.cos(dB.angle), dBy = Math.sin(dB.angle);
    var dBrx = Math.cos(dBr.angle), dBry = Math.sin(dBr.angle);
    var mDx = (dBx - dAx) / 2, mDy = (dBy - dAy) / 2;
    var mL = Math.sqrt(mDx * mDx + mDy * mDy);
    if (mL < 0.01) {
        mDx = 1;
        mDy = 0;
        mL = 1;
    }
    mDx /= mL;
    mDy /= mL;
    var pX = -mDy, pY = mDx;
    if (dBrx * pX + dBry * pY < 0) {
        pX = -pX;
        pY = -pY;
    }
    var pAe = _ductEntryPt(dA), pBe = _ductEntryPt(dB), pBre = _ductEntryPt(dBr);
    var distA = Math.sqrt((pAe.x - jn.x) ** 2 + (pAe.y - jn.y) ** 2);
    var distB = Math.sqrt((pBe.x - jn.x) ** 2 + (pBe.y - jn.y) ** 2);
    var distBr = Math.sqrt((pBre.x - jn.x) ** 2 + (pBre.y - jn.y) ** 2);
    var cAx = jn.x + dAx * (bodyLen + distA), cAy = jn.y + dAy * (bodyLen + distA);
    var cBx = jn.x + dBx * (bodyLen + distB), cBy = jn.y + dBy * (bodyLen + distB);
    var cBrx = jn.x + dBrx * (brBodyLen + distBr), cBry = jn.y + dBry * (brBodyLen + distBr);
    var pAx = -dAy, pAy = dAx;
    if (pAx * pX + pAy * pY < 0) {
        pAx = -pAx;
        pAy = -pAy;
    }
    var pBx = -dBy, pBy = dBx;
    if (pBx * pX + pBy * pY < 0) {
        pBx = -pBx;
        pBy = -pBy;
    }
    var At_x = cAx - pAx * hwA, At_y = cAy - pAy * hwA;
    var Ab_x = cAx + pAx * hwA, Ab_y = cAy + pAy * hwA;
    var Bt_x = cBx - pBx * hwB, Bt_y = cBy - pBy * hwB;
    var Bb_x = cBx + pBx * hwB, Bb_y = cBy + pBy * hwB;
    var bpx = -dBry, bpy = dBrx;
    var brOutS = (bpx * pX + bpy * pY) > 0 ? 1 : -1;
    var Bro_x = cBrx + bpx * hwBr * brOutS, Bro_y = cBry + bpy * hwBr * brOutS;
    var Bri_x = cBrx - bpx * hwBr * brOutS, Bri_y = cBry - bpy * hwBr * brOutS;
    // Branch takeoff points
    var brAng = Math.abs(jn._branchOff);
    var sinB = Math.sin(brAng);
    if (sinB < 0.25)
        sinB = 0.25;
    var brProj = hwBr / sinB;
    var takeUp = brProj * 0.9 + hwMain * 0.4;
    var takeDn = brProj * 0.1 + hwMain * 0.05;
    var Ts_x = jn.x - mDx * takeUp + pX * hwMain, Ts_y = jn.y - mDy * takeUp + pY * hwMain;
    var Te_x = jn.x + mDx * takeDn + pX * hwMain, Te_y = jn.y + mDy * takeDn + pY * hwMain;
    // Bezier control points
    var _ovW = (typeof DUCT_JN_OVERRIDES !== 'undefined') ? DUCT_JN_OVERRIDES[_jnKey(jn)] || {} : {};
    var K = _ovW.curveK || (typeof _duct2DWyeCurveK !== 'undefined' ? _duct2DWyeCurveK : 0.55);
    var outerLen = Math.sqrt((Bro_x - Ts_x) ** 2 + (Bro_y - Ts_y) ** 2);
    var oC1x = Ts_x + mDx * outerLen * K, oC1y = Ts_y + mDy * outerLen * K;
    var oC2x = Bro_x - dBrx * outerLen * K, oC2y = Bro_y - dBry * outerLen * K;
    var innerLen = Math.sqrt((Bri_x - Te_x) ** 2 + (Bri_y - Te_y) ** 2);
    var iC1x = Te_x + mDx * innerLen * K * 0.7, iC1y = Te_y + mDy * innerLen * K * 0.7;
    var iC2x = Bri_x - dBrx * innerLen * K * 0.7, iC2y = Bri_y - dBry * innerLen * K * 0.7;
    var out = '';
    // Top wall
    out += SVG.line(At_x, At_y, Bt_x, Bt_y, { stroke: col, strokeWidth: _svgLwMed, layer: lyr, entityType: 'wye', id: 'wye-' + jn.x.toFixed(0) + '-' + jn.y.toFixed(0) });
    // Bottom wall A → takeoff start
    out += SVG.line(Ab_x, Ab_y, Ts_x, Ts_y, { stroke: col, strokeWidth: _svgLwMed, layer: lyr });
    // Bottom wall takeoff end → B
    out += SVG.line(Te_x, Te_y, Bb_x, Bb_y, { stroke: col, strokeWidth: _svgLwMed, layer: lyr });
    // Branch outer bezier curve
    var colBr = COL[dBr.type] || col;
    out += SVG.path('M' + Ts_x.toFixed(2) + ',' + Ts_y.toFixed(2) + ' C' + oC1x.toFixed(2) + ',' + oC1y.toFixed(2) + ' ' + oC2x.toFixed(2) + ',' + oC2y.toFixed(2) + ' ' + Bro_x.toFixed(2) + ',' + Bro_y.toFixed(2), { stroke: colBr, strokeWidth: _svgLwMed, layer: lyr });
    // Branch inner bezier curve
    out += SVG.path('M' + Te_x.toFixed(2) + ',' + Te_y.toFixed(2) + ' C' + iC1x.toFixed(2) + ',' + iC1y.toFixed(2) + ' ' + iC2x.toFixed(2) + ',' + iC2y.toFixed(2) + ' ' + Bri_x.toFixed(2) + ',' + Bri_y.toFixed(2), { stroke: colBr, strokeWidth: _svgLwMed, layer: lyr });
    // End caps
    out += SVG.line(At_x, At_y, Ab_x, Ab_y, { stroke: col, strokeWidth: _svgLwThin, layer: lyr });
    out += SVG.line(Bt_x, Bt_y, Bb_x, Bb_y, { stroke: col, strokeWidth: _svgLwThin, layer: lyr });
    out += SVG.line(Bro_x, Bro_y, Bri_x, Bri_y, { stroke: colBr, strokeWidth: _svgLwThin, layer: lyr });
    // Label
    var bDeg = Math.round(Math.abs(jn._branchOff) * 180 / Math.PI);
    var lx = jn.x + dBrx * brBodyLen * 0.5, ly = jn.y + dBry * brBodyLen * 0.5;
    out += SVG.text(lx, ly, bDeg + '\u00B0', { fill: col, fontSize: 4, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', layer: lyr });
    return out;
}
// ── SVG CROSS ──
function svgDuctCross(jn, lyr) {
    var col = COL[jn.ducts[0].type] || '#999';
    var maxW = 0;
    jn.ducts.forEach(function (da) { if (da.width > maxW)
        maxW = da.width; });
    var hw = _svgHW(maxW, 300, jn.ducts[0].shape);
    var out = '';
    // Draw intersecting duct walls at cross junction (no oversized circle)
    jn.ducts.forEach(function (da) {
        var hw2 = _svgHW(da.width, da.height, da.shape);
        var armLen = hw * 1.5;
        var ex = Math.cos(da.angle) * armLen;
        var ey = Math.sin(da.angle) * armLen;
        var pnx = -Math.sin(da.angle) * hw2;
        var pny = Math.cos(da.angle) * hw2;
        var c2 = COL[da.type] || col;
        out += SVG.line(jn.x + pnx, jn.y + pny, jn.x + ex + pnx, jn.y + ey + pny, { stroke: c2, strokeWidth: _svgLwMed, layer: lyr, entityType: 'cross', id: 'cross-' + jn.x.toFixed(0) + '-' + jn.y.toFixed(0) });
        out += SVG.line(jn.x - pnx, jn.y - pny, jn.x + ex - pnx, jn.y + ey - pny, { stroke: c2, strokeWidth: _svgLwMed, layer: lyr });
    });
    return out;
}
// ── SVG REDUCER ──
function svgDuctReducer(jn, lyr) {
    if (jn.ducts.length < 2)
        return '';
    var d1 = jn.ducts[0], d2 = jn.ducts[1];
    var col = COL[d1.type] || '#999';
    var a1Area = Math.max(d1.width, d1.dia || 0) * Math.max(d1.height, d1.dia || 0);
    var a2Area = Math.max(d2.width, d2.dia || 0) * Math.max(d2.height, d2.dia || 0);
    var bigger, smaller;
    if (a1Area >= a2Area) {
        bigger = d1;
        smaller = d2;
    }
    else {
        bigger = d2;
        smaller = d1;
    }
    var hwBig = _svgHW(bigger.width, bigger.height, bigger.shape);
    var hwSmall = _svgHW(smaller.width, smaller.height, smaller.shape);
    // Use SVG-native taper length (not canvas _taperHalfLen which uses _duct2DScale)
    var taperHL = jn._svgTaperHalfLen || Math.max(hwBig, hwSmall) * 1.5;
    var p1x = bigger.duct[bigger.endpoint].x, p1y = bigger.duct[bigger.endpoint].y;
    var p2x = smaller.duct[smaller.endpoint].x, p2y = smaller.duct[smaller.endpoint].y;
    var dir1x = Math.cos(bigger.angle), dir1y = Math.sin(bigger.angle);
    var dir2x = Math.cos(smaller.angle), dir2y = Math.sin(smaller.angle);
    var t1x = p1x + dir1x * taperHL, t1y = p1y + dir1y * taperHL;
    var t2x = p2x + dir2x * taperHL, t2y = p2y + dir2y * taperHL;
    var perp1x = -dir1y, perp1y = dir1x;
    var perp2x = -dir2y, perp2y = dir2x;
    if (perp1x * perp2x + perp1y * perp2y < 0) {
        perp2x = -perp2x;
        perp2y = -perp2y;
    }
    var b1x = t1x + perp1x * hwBig, b1y = t1y + perp1y * hwBig;
    var b2x = t1x - perp1x * hwBig, b2y = t1y - perp1y * hwBig;
    var s1x = t2x + perp2x * hwSmall, s1y = t2y + perp2y * hwSmall;
    var s2x = t2x - perp2x * hwSmall, s2y = t2y - perp2y * hwSmall;
    var out = '';
    // Taper walls
    out += SVG.line(b1x, b1y, s1x, s1y, { stroke: col, strokeWidth: _svgLwMed, layer: lyr, entityType: 'reducer', id: 'reducer-' + jn.x.toFixed(0) + '-' + jn.y.toFixed(0) });
    out += SVG.line(b2x, b2y, s2x, s2y, { stroke: col, strokeWidth: _svgLwMed, layer: lyr });
    // End caps
    out += SVG.line(b1x, b1y, b2x, b2y, { stroke: col, strokeWidth: _svgLwThin, layer: lyr });
    out += SVG.line(s1x, s1y, s2x, s2y, { stroke: col, strokeWidth: _svgLwThin, layer: lyr });
    // Centerline
    out += SVG.line(t1x, t1y, t2x, t2y, { stroke: col, strokeWidth: _svgLwThin, strokeDasharray: '3 2', opacity: 0.4, layer: lyr });
    // Taper angle label
    var midX = (t1x + t2x) / 2, midY = (t1y + t2y) / 2;
    var labelR = Math.max(hwBig, hwSmall) + 6;
    var taperDeg = (typeof _duct2DTaperAngle !== 'undefined' ? _duct2DTaperAngle : 30);
    out += SVG.text(midX - perp1x * labelR, midY - perp1y * labelR, taperDeg + '\u00B0 Taper', { fill: col, fontSize: 3.5, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'auto', opacity: 0.7, layer: lyr });
    return out;
}
// ── SVG SHAPE TRANSITION ──
function svgDuctShapeTransition(jn, lyr) {
    if (jn.ducts.length < 2)
        return '';
    var d1 = jn.ducts[0], d2 = jn.ducts[1];
    var col = COL[d1.type] || '#999';
    var hw1 = _svgHW(d1.width, d1.height, d1.shape);
    var hw2 = _svgHW(d2.width, d2.height, d2.shape);
    // Use SVG-native taper length (not canvas _taperHalfLen which uses _duct2DScale)
    var taperHL = jn._svgTaperHalfLen || Math.max(hw1, hw2) * 1.5;
    var p1x = d1.duct[d1.endpoint].x, p1y = d1.duct[d1.endpoint].y;
    var p2x = d2.duct[d2.endpoint].x, p2y = d2.duct[d2.endpoint].y;
    var dir1x = Math.cos(d1.angle), dir1y = Math.sin(d1.angle);
    var dir2x = Math.cos(d2.angle), dir2y = Math.sin(d2.angle);
    var t1x = p1x + dir1x * taperHL, t1y = p1y + dir1y * taperHL;
    var t2x = p2x + dir2x * taperHL, t2y = p2y + dir2y * taperHL;
    var perp1x = -dir1y, perp1y = dir1x;
    var perp2x = -dir2y, perp2y = dir2x;
    if (perp1x * perp2x + perp1y * perp2y < 0) {
        perp2x = -perp2x;
        perp2y = -perp2y;
    }
    var c1a_x = t1x + perp1x * hw1, c1a_y = t1y + perp1y * hw1;
    var c1b_x = t1x - perp1x * hw1, c1b_y = t1y - perp1y * hw1;
    var c2a_x = t2x + perp2x * hw2, c2a_y = t2y + perp2y * hw2;
    var c2b_x = t2x - perp2x * hw2, c2b_y = t2y - perp2y * hw2;
    var out = '';
    // Taper walls
    out += SVG.line(c1a_x, c1a_y, c2a_x, c2a_y, { stroke: col, strokeWidth: _svgLwMed, layer: lyr, entityType: 'shapeTransition', id: 'st-' + jn.x.toFixed(0) + '-' + jn.y.toFixed(0) });
    out += SVG.line(c1b_x, c1b_y, c2b_x, c2b_y, { stroke: col, strokeWidth: _svgLwMed, layer: lyr });
    // Shape-appropriate end caps
    function _svgShapeCap(shape, ax, ay, bx, by, cx, cy, hw) {
        if (shape === 'Round') {
            // Semicircular arc
            var startAng = Math.atan2(ay - cy, ax - cx);
            var endAng = Math.atan2(by - cy, bx - cx);
            var arcD = endAng - startAng;
            while (arcD > Math.PI)
                arcD -= 2 * Math.PI;
            while (arcD < -Math.PI)
                arcD += 2 * Math.PI;
            var sweepFlag = arcD > 0 ? 0 : 1;
            var largeArc = Math.abs(arcD) > Math.PI ? 1 : 0;
            return SVG.path('M' + ax.toFixed(2) + ',' + ay.toFixed(2) + ' A' + hw.toFixed(2) + ',' + hw.toFixed(2) + ' 0 ' + largeArc + ' ' + sweepFlag + ' ' + bx.toFixed(2) + ',' + by.toFixed(2), { stroke: col, strokeWidth: _svgLwThin, layer: lyr });
        }
        else if (shape === 'Oval') {
            // Flatter arc via quadratic bezier
            var midOx = (ax + bx) / 2, midOy = (ay + by) / 2;
            var outDx = midOx - cx, outDy = midOy - cy;
            var outL = Math.sqrt(outDx * outDx + outDy * outDy);
            if (outL > 0.01) {
                outDx /= outL;
                outDy /= outL;
            }
            var cpx = midOx + outDx * hw * 0.55, cpy = midOy + outDy * hw * 0.55;
            return SVG.path('M' + ax.toFixed(2) + ',' + ay.toFixed(2) + ' Q' + cpx.toFixed(2) + ',' + cpy.toFixed(2) + ' ' + bx.toFixed(2) + ',' + by.toFixed(2), { stroke: col, strokeWidth: _svgLwThin, layer: lyr });
        }
        else {
            return SVG.line(ax, ay, bx, by, { stroke: col, strokeWidth: _svgLwThin, layer: lyr });
        }
    }
    var sh1 = d1.shape || 'Rectangular', sh2 = d2.shape || 'Rectangular';
    out += _svgShapeCap(sh1, c1a_x, c1a_y, c1b_x, c1b_y, t1x, t1y, hw1);
    out += _svgShapeCap(sh2, c2a_x, c2a_y, c2b_x, c2b_y, t2x, t2y, hw2);
    // Centerline
    out += SVG.line(t1x, t1y, t2x, t2y, { stroke: col, strokeWidth: _svgLwThin, strokeDasharray: '3 2', opacity: 0.4, layer: lyr });
    // Label
    var midX = (t1x + t2x) / 2, midY = (t1y + t2y) / 2;
    out += SVG.text(midX, midY, sh1 + '\u2192' + sh2, { fill: '#E65100', fontSize: 3, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', layer: lyr });
    return out;
}
// ── SVG END CAP ──
function svgDuctCap(jn, lyr) {
    if (jn.ducts.length < 1)
        return '';
    var da = jn.ducts[0];
    var col = COL[da.type] || '#999';
    var hw = _svgHW(da.width, da.height, da.shape);
    var cDepth = hw * 0.35;
    // Cap is drawn at the duct endpoint, facing away from duct body
    var ang = da.angle + Math.PI; // facing away from duct body (toward dead end)
    var cx0 = da.duct[da.endpoint].x, cy0 = da.duct[da.endpoint].y;
    var dx = Math.cos(ang), dy = Math.sin(ang);
    var nx = -dy, ny = dx;
    var out = '';
    // End cap line at duct body end
    out += SVG.line(cx0 + nx * hw, cy0 + ny * hw, cx0 - nx * hw, cy0 - ny * hw, { stroke: col, strokeWidth: _svgLwMed * 1.2, layer: lyr, entityType: 'cap', id: 'cap-' + jn.x.toFixed(0) + '-' + jn.y.toFixed(0) });
    // Small rectangle stub
    var r1x = cx0 - dx * cDepth + nx * hw, r1y = cy0 - dy * cDepth + ny * hw;
    var r2x = cx0 + nx * hw, r2y = cy0 + ny * hw;
    var r3x = cx0 - nx * hw, r3y = cy0 - ny * hw;
    var r4x = cx0 - dx * cDepth - nx * hw, r4y = cy0 - dy * cDepth - ny * hw;
    out += SVG.polygon([[r1x, r1y], [r2x, r2y], [r3x, r3y], [r4x, r4y]], { stroke: col, strokeWidth: _svgLwThin, layer: lyr });
    return out;
}
// ═══════════════════════════════════════════════════════════════
// SECTION 4: PIPE RENDERER
// ═══════════════════════════════════════════════════════════════
// ═══ SVG PIPE HALF-WIDTH (matches on-screen _p2dHW) ═══
function _svgPipeHW(sizeMM) {
    var _PIPE_ID = { 15: 13, 20: 17.5, 25: 22, 32: 29, 40: 36, 50: 47, 65: 60, 80: 73, 100: 97, 125: 122, 150: 147, 200: 197, 250: 247, 300: 297 };
    var id = _PIPE_ID[sizeMM] || sizeMM || 25;
    var sc = typeof _pipe2DScale !== 'undefined' ? _pipe2DScale : 3.0;
    var realHW = (id / 2 / 1000) * ppm * sc;
    return Math.max(realHW, 0.3); // Minimum 0.3px ≈ 6mm in DXF
}
function svgPipe(p) {
    if (!p || !p.start || !p.end)
        return '';
    var sys = PIPE_SYS[p.sys];
    if (!sys)
        return '';
    var col = sys.col || '#333';
    var x1 = p.start.x, y1 = p.start.y, x2 = p.end.x, y2 = p.end.y;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy);
    if (len < 2)
        return '';
    var lyr = 'PLUMB-' + p.sys;
    var dashArr = null;
    if (sys.dash && sys.dash.length)
        dashArr = sys.dash.join(' ');
    var out = '';
    var lw = 0.3; // Wall line weight
    // ═══ 2D DOUBLE-LINE PIPE (matches on-screen appearance) ═══
    var sizeMM = parseFloat(p.size) || 25;
    var halfW = _svgPipeHW(sizeMM);
    var nx = -dy / len, ny = dx / len;
    var offX = nx * halfW, offY = ny * halfW;
    // Two parallel wall lines
    out += SVG.line(x1 + offX, y1 + offY, x2 + offX, y2 + offY, { stroke: col, strokeWidth: lw, strokeDasharray: dashArr,
        layer: lyr, entityType: 'pipe', id: p.id });
    out += SVG.line(x1 - offX, y1 - offY, x2 - offX, y2 - offY, { stroke: col, strokeWidth: lw, strokeDasharray: dashArr,
        layer: lyr });
    // End caps
    out += SVG.line(x1 + offX, y1 + offY, x1 - offX, y1 - offY, { stroke: col, strokeWidth: lw * 0.7, layer: lyr });
    out += SVG.line(x2 + offX, y2 + offY, x2 - offX, y2 - offY, { stroke: col, strokeWidth: lw * 0.7, layer: lyr });
    // Pipe size label
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    var ang = Math.atan2(dy, dx);
    if (ang > Math.PI / 2)
        ang -= Math.PI;
    if (ang < -Math.PI / 2)
        ang += Math.PI;
    var angDeg = ang * 180 / Math.PI;
    var labelGapPx = 25 / 1000 * ppm;
    var labelOff = halfW + labelGapPx;
    var lx = mx + nx * labelOff, ly = my + ny * labelOff;
    var sizeStr = 'DN' + (p.size || 25);
    var tagStr = p.tag || p.sys || '';
    var lblG = '';
    lblG += SVG.text(0, 0, tagStr + ' ' + sizeStr, { fill: col, fontSize: 2.2, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
    out += SVG.group(lblG, { transform: 'translate(' + lx.toFixed(2) + ',' + ly.toFixed(2) + ') rotate(' + angDeg.toFixed(1) + ')', layer: lyr + '-LBL' });
    return out;
}
function svgPipeFitting(f) {
    if (!f || f.x === undefined)
        return '';
    var lyr = 'PLUMB-FITTING';
    var pipeSz = parseFloat(f._fromSize || f._sz || 25);
    var hw = _svgPipeHW(pipeSz); // Half-width matching the pipe
    var col = '#333';
    if (f.sys && PIPE_SYS[f.sys])
        col = PIPE_SYS[f.sys].col;
    var out = '';
    var ang = (f.angle || f._angle || 0);
    if (Math.abs(ang) > 6.3)
        ang = ang * Math.PI / 180;
    var angDeg = ang * 180 / Math.PI;
    var content = '';
    var lw = 0.3; // Match pipe wall line weight
    var bendR = hw * 1.5; // Bend centerline radius
    switch (f.tp) {
        case 'elb90': {
            // ═══ 90° ELBOW: Two concentric arcs (inner + outer) ═══
            var outerR = bendR + hw;
            var innerR = Math.max(bendR - hw, 0.1);
            // Arc from (-r,0) curving to (0,-r) — quarter circle
            // Outer arc
            content += SVG.path('M -' + outerR.toFixed(2) + ' 0 A ' + outerR.toFixed(2) + ' ' + outerR.toFixed(2) + ' 0 0 1 0 -' + outerR.toFixed(2), { stroke: col, strokeWidth: lw, fill: 'none' });
            // Inner arc
            content += SVG.path('M -' + innerR.toFixed(2) + ' 0 A ' + innerR.toFixed(2) + ' ' + innerR.toFixed(2) + ' 0 0 1 0 -' + innerR.toFixed(2), { stroke: col, strokeWidth: lw, fill: 'none' });
            // End caps connecting inner to outer
            content += SVG.line(-outerR, 0, -innerR, 0, { stroke: col, strokeWidth: lw });
            content += SVG.line(0, -outerR, 0, -innerR, { stroke: col, strokeWidth: lw });
            break;
        }
        case 'elb45': {
            // ═══ 45° ELBOW: Two concentric arcs ═══
            var outerR45 = bendR + hw;
            var innerR45 = Math.max(bendR - hw, 0.1);
            var c45 = Math.cos(Math.PI / 4), s45 = Math.sin(Math.PI / 4);
            // Outer arc endpoints
            var ox = -outerR45, oy = 0;
            var oex = -outerR45 * c45, oey = -outerR45 * s45;
            // Inner arc endpoints
            var ix = -innerR45, iy = 0;
            var iex = -innerR45 * c45, iey = -innerR45 * s45;
            content += SVG.path('M ' + ox.toFixed(2) + ' ' + oy.toFixed(2) + ' A ' + outerR45.toFixed(2) + ' ' + outerR45.toFixed(2) + ' 0 0 1 ' + oex.toFixed(2) + ' ' + oey.toFixed(2), { stroke: col, strokeWidth: lw, fill: 'none' });
            content += SVG.path('M ' + ix.toFixed(2) + ' ' + iy.toFixed(2) + ' A ' + innerR45.toFixed(2) + ' ' + innerR45.toFixed(2) + ' 0 0 1 ' + iex.toFixed(2) + ' ' + iey.toFixed(2), { stroke: col, strokeWidth: lw, fill: 'none' });
            // End caps
            content += SVG.line(ox, oy, ix, iy, { stroke: col, strokeWidth: lw });
            content += SVG.line(oex, oey, iex, iey, { stroke: col, strokeWidth: lw });
            break;
        }
        case 'tee': {
            // ═══ TEE: T-shaped double-line body ═══
            var tBody = hw * 1.5; // Main body half-length
            var brBody = hw * 3.0; // Branch body length
            // Main through-run: top wall (away from branch)
            content += SVG.line(-tBody, -hw, tBody, -hw, { stroke: col, strokeWidth: lw });
            // Bottom wall A-side to branch opening
            content += SVG.line(-tBody, hw, -hw, hw, { stroke: col, strokeWidth: lw });
            // Bottom wall branch opening to B-side
            content += SVG.line(hw, hw, tBody, hw, { stroke: col, strokeWidth: lw });
            // Branch left wall
            content += SVG.line(-hw, hw, -hw, hw + brBody, { stroke: col, strokeWidth: lw });
            // Branch right wall
            content += SVG.line(hw, hw, hw, hw + brBody, { stroke: col, strokeWidth: lw });
            // End caps: main run ends + branch end
            content += SVG.line(-tBody, -hw, -tBody, hw, { stroke: col, strokeWidth: lw });
            content += SVG.line(tBody, -hw, tBody, hw, { stroke: col, strokeWidth: lw });
            content += SVG.line(-hw, hw + brBody, hw, hw + brBody, { stroke: col, strokeWidth: lw });
            break;
        }
        case 'cross': {
            // ═══ CROSS: 4-way double-line stubs from center ═══
            var stubLen = hw * 2.5;
            // Four directions: right, up, left, down
            var dirs = [[1, 0], [0, -1], [-1, 0], [0, 1]];
            for (var di = 0; di < 4; di++) {
                var ddx = dirs[di][0], ddy = dirs[di][1];
                var px = -ddy * hw, py = ddx * hw; // Perpendicular
                var ex = ddx * stubLen, ey = ddy * stubLen;
                // Two parallel stub walls
                content += SVG.line(px, py, ex + px, ey + py, { stroke: col, strokeWidth: lw });
                content += SVG.line(-px, -py, ex - px, ey - py, { stroke: col, strokeWidth: lw });
                // End cap
                content += SVG.line(ex + px, ey + py, ex - px, ey - py, { stroke: col, strokeWidth: lw });
            }
            break;
        }
        case 'yjoint': {
            // ═══ Y-JOINT: Main run + 45° angled branch ═══
            var yjBody = hw * 2.0;
            // Main run walls
            content += SVG.line(-yjBody, -hw, yjBody, -hw, { stroke: col, strokeWidth: lw });
            content += SVG.line(-yjBody, hw, 0, hw, { stroke: col, strokeWidth: lw });
            // Main run end caps
            content += SVG.line(-yjBody, -hw, -yjBody, hw, { stroke: col, strokeWidth: lw });
            content += SVG.line(yjBody, -hw, yjBody, hw, { stroke: col, strokeWidth: lw });
            // Branch at 45° (going up-right from center)
            var ba = Math.PI / 4; // 45°
            var bc = Math.cos(ba), bs = Math.sin(ba);
            var bpx = bs * hw, bpy = -bc * hw; // Branch perpendicular
            var bex = bc * yjBody * 1.5, bey = -bs * yjBody * 1.5;
            content += SVG.line(bpx, hw + bpy, bex + bpx, bey + bpy, { stroke: col, strokeWidth: lw });
            content += SVG.line(-bpx, hw - bpy, bex - bpx, bey - bpy, { stroke: col, strokeWidth: lw });
            content += SVG.line(bex + bpx, bey + bpy, bex - bpx, bey - bpy, { stroke: col, strokeWidth: lw });
            break;
        }
        case 'reducer': {
            // ═══ REDUCER: Tapered trapezoid ═══
            var fromSzR = parseFloat(f._fromSize || pipeSz || 25);
            var toSzR = parseFloat(f._toSize || Math.round(fromSzR * 0.6));
            var hwBig = _svgPipeHW(fromSzR);
            var hwSmall = _svgPipeHW(toSzR);
            var taperHL = Math.max((hwBig - hwSmall) * 1.5, hwBig * 0.5);
            // Taper walls
            content += SVG.line(-taperHL, -hwBig, taperHL, -hwSmall, { stroke: col, strokeWidth: lw });
            content += SVG.line(-taperHL, hwBig, taperHL, hwSmall, { stroke: col, strokeWidth: lw });
            // End caps
            content += SVG.line(-taperHL, -hwBig, -taperHL, hwBig, { stroke: col, strokeWidth: lw });
            content += SVG.line(taperHL, -hwSmall, taperHL, hwSmall, { stroke: col, strokeWidth: lw });
            break;
        }
        case 'cap':
            // End cap: perpendicular double bar
            content += SVG.line(0, -hw, 0, hw, { stroke: col, strokeWidth: lw * 1.5 });
            content += SVG.line(-hw * 0.3, -hw, -hw * 0.3, hw, { stroke: col, strokeWidth: lw });
            break;
        case 'flange':
            content += SVG.line(0, -hw * 1.2, 0, hw * 1.2, { stroke: col, strokeWidth: lw * 1.2 });
            content += SVG.line(-hw * 0.2, -hw * 1.2, -hw * 0.2, hw * 1.2, { stroke: col, strokeWidth: lw * 0.8 });
            break;
        case 'cleanout':
            content += SVG.line(0, -hw, 0, hw, { stroke: col, strokeWidth: lw });
            content += SVG.text(hw * 0.5, 0, 'CO', { fill: col, fontSize: Math.max(hw * 0.6, 1.5), textAnchor: 'start', dominantBaseline: 'middle', fontFamily: 'sans-serif' });
            break;
        case 'ptrap':
            content += SVG.path('M -' + hw.toFixed(2) + ' -' + (hw * 0.3).toFixed(2) + ' Q -' + hw.toFixed(2) + ' ' + (hw * 1.2).toFixed(2) + ' 0 ' + (hw * 1.2).toFixed(2) + ' Q ' + hw.toFixed(2) + ' ' + (hw * 1.2).toFixed(2) + ' ' + hw.toFixed(2) + ' -' + (hw * 0.3).toFixed(2), { stroke: col, strokeWidth: lw, fill: 'none' });
            break;
        default:
            // Unknown: small perpendicular line marker
            content += SVG.line(0, -hw * 0.5, 0, hw * 0.5, { stroke: col, strokeWidth: lw });
            break;
    }
    out += SVG.group(content, { transform: 'translate(' + f.x.toFixed(2) + ',' + f.y.toFixed(2) + ')' + (angDeg ? ' rotate(' + angDeg.toFixed(1) + ')' : ''),
        layer: lyr, entityType: 'pipe-fitting', id: f.id });
    return out;
}
// ═══ AUTO-DETECTED PIPE JUNCTIONS (matches on-screen 2D mode) ═══
function svgAutoJunctions() {
    // Build junction map from pipe geometry (same as on-screen renderer)
    // Temporarily enable ref 2D mode so ref pipe junctions are detected
    var _savedRef2D = typeof _ref2DMode !== 'undefined' ? _ref2DMode : false;
    if (typeof _ref2DMode !== 'undefined')
        _ref2DMode = true;
    if (typeof _build2DJunctionMap === 'function')
        _build2DJunctionMap(false);
    if (typeof _ref2DMode !== 'undefined')
        _ref2DMode = _savedRef2D;
    if (typeof _junctionMap === 'undefined' || !_junctionMap)
        return '';
    var out = '';
    var lyr = 'PLUMB-FITTING';
    var lw = 0.3;
    Object.values(_junctionMap).forEach(function (jn) {
        if (!jn || jn.type === 'straight' || jn.type === 'fixture' || !jn.pipes || jn.pipes.length < 2)
            return;
        var sysInfo = jn.pipes[0] && PIPE_SYS[jn.pipes[0].sys];
        var col = sysInfo ? sysInfo.col : '#333';
        var content = '';
        if (jn.type === 'elbow' || jn.type === 'elbow45') {
            // ═══ ELBOW: Two concentric arcs (inner + outer) ═══
            var p1 = jn.pipes[0], p2 = jn.pipes[1];
            var maxSz = Math.max(p1.size, p2.size);
            var hw = _svgPipeHW(maxSz);
            var a1 = p1.angle, a2 = p2.angle;
            var diff = Math.abs(a2 - a1);
            if (diff > Math.PI)
                diff = 2 * Math.PI - diff;
            var bendR = hw * 1.5;
            var cornerX = 0, cornerY = 0;
            // Calculate bend center from pipe angles (same as on-screen _draw2D_Elbow)
            // Use _pipeEntryPt equivalent: virtual point or closest endpoint
            var pt1x, pt1y, pt2x, pt2y;
            if (p1._virtual && p1._virtualPt) {
                pt1x = p1._virtualPt.x;
                pt1y = p1._virtualPt.y;
            }
            else {
                var d1s = Math.sqrt((p1.pipe.start.x - jn.x) ** 2 + (p1.pipe.start.y - jn.y) ** 2);
                var d1e = Math.sqrt((p1.pipe.end.x - jn.x) ** 2 + (p1.pipe.end.y - jn.y) ** 2);
                if (d1s < d1e) {
                    pt1x = p1.pipe.start.x;
                    pt1y = p1.pipe.start.y;
                }
                else {
                    pt1x = p1.pipe.end.x;
                    pt1y = p1.pipe.end.y;
                }
            }
            if (p2._virtual && p2._virtualPt) {
                pt2x = p2._virtualPt.x;
                pt2y = p2._virtualPt.y;
            }
            else {
                var d2s = Math.sqrt((p2.pipe.start.x - jn.x) ** 2 + (p2.pipe.start.y - jn.y) ** 2);
                var d2e = Math.sqrt((p2.pipe.end.x - jn.x) ** 2 + (p2.pipe.end.y - jn.y) ** 2);
                if (d2s < d2e) {
                    pt2x = p2.pipe.start.x;
                    pt2y = p2.pipe.start.y;
                }
                else {
                    pt2x = p2.pipe.end.x;
                    pt2y = p2.pipe.end.y;
                }
            }
            var p1x = pt1x - jn.x, p1y = pt1y - jn.y;
            var p2x = pt2x - jn.x, p2y = pt2y - jn.y;
            var ca1 = Math.cos(a1), sa1 = Math.sin(a1), ca2 = Math.cos(a2), sa2 = Math.sin(a2);
            var det = ca1 * (-sa2) - (-ca2) * sa1;
            if (Math.abs(det) > 0.01) {
                var dpx = p2x - p1x, dpy = p2y - p1y;
                var t = (-sa2 * dpx + ca2 * dpy) / det;
                cornerX = p1x + t * ca1;
                cornerY = p1y + t * sa1;
                var r1 = Math.sqrt((cornerX - p1x) ** 2 + (cornerY - p1y) ** 2);
                var r2 = Math.sqrt((cornerX - p2x) ** 2 + (cornerY - p2y) ** 2);
                bendR = (r1 + r2) / 2;
            }
            if (bendR < hw * 1.3)
                bendR = hw * 1.3;
            var outerR = bendR + hw;
            var innerR = Math.max(bendR - hw, 0.1);
            // Bisector toward inside of bend
            var bisect = Math.atan2(Math.sin(a1) + Math.sin(a2), Math.cos(a1) + Math.cos(a2));
            var halfAng = diff / 2;
            var sinHA = Math.sin(halfAng);
            if (sinHA < 0.1)
                sinHA = 0.1;
            var centerDist = bendR / sinHA;
            var cx0 = cornerX + Math.cos(bisect) * centerDist;
            var cy0 = cornerY + Math.sin(bisect) * centerDist;
            // Arc sweep angles
            var antiB = bisect + Math.PI;
            function _angDist(a, b) { var d = a - b; while (d > Math.PI)
                d -= 2 * Math.PI; while (d < -Math.PI)
                d += 2 * Math.PI; return Math.abs(d); }
            var p1a = a1 + Math.PI / 2, p1b = a1 - Math.PI / 2;
            var arcA1 = (_angDist(p1a, antiB) < _angDist(p1b, antiB)) ? p1a : p1b;
            var p2a = a2 + Math.PI / 2, p2b = a2 - Math.PI / 2;
            var arcA2 = (_angDist(p2a, antiB) < _angDist(p2b, antiB)) ? p2a : p2b;
            // Convert to SVG arc parameters
            // Outer arc: from arcA1 to arcA2
            var osx = cx0 + Math.cos(arcA1) * outerR, osy = cy0 + Math.sin(arcA1) * outerR;
            var oex = cx0 + Math.cos(arcA2) * outerR, oey = cy0 + Math.sin(arcA2) * outerR;
            var isx = cx0 + Math.cos(arcA1) * innerR, isy = cy0 + Math.sin(arcA1) * innerR;
            var iex = cx0 + Math.cos(arcA2) * innerR, iey = cy0 + Math.sin(arcA2) * innerR;
            // Determine sweep direction
            var arcDiff2 = arcA2 - arcA1;
            while (arcDiff2 > Math.PI)
                arcDiff2 -= 2 * Math.PI;
            while (arcDiff2 < -Math.PI)
                arcDiff2 += 2 * Math.PI;
            var sweepFlag = arcDiff2 > 0 ? 1 : 0;
            var largeArc = Math.abs(arcDiff2) > Math.PI ? 1 : 0;
            // Outer arc
            content += SVG.path('M ' + osx.toFixed(2) + ' ' + osy.toFixed(2) + ' A ' + outerR.toFixed(2) + ' ' + outerR.toFixed(2) + ' 0 ' + largeArc + ' ' + sweepFlag + ' ' + oex.toFixed(2) + ' ' + oey.toFixed(2), { stroke: col, strokeWidth: lw, fill: 'none' });
            // Inner arc
            content += SVG.path('M ' + isx.toFixed(2) + ' ' + isy.toFixed(2) + ' A ' + innerR.toFixed(2) + ' ' + innerR.toFixed(2) + ' 0 ' + largeArc + ' ' + sweepFlag + ' ' + iex.toFixed(2) + ' ' + iey.toFixed(2), { stroke: col, strokeWidth: lw, fill: 'none' });
            // End caps
            content += SVG.line(osx, osy, isx, isy, { stroke: col, strokeWidth: lw });
            content += SVG.line(oex, oey, iex, iey, { stroke: col, strokeWidth: lw });
            out += SVG.group(content, { transform: 'translate(' + jn.x.toFixed(2) + ',' + jn.y.toFixed(2) + ')', layer: lyr, entityType: 'elbow' });
        }
        else if (jn.type === 'tee' && jn._branch !== undefined) {
            // ═══ TEE: T-shaped double-line body ═══
            var pA = jn.pipes[jn._throughA], pB = jn.pipes[jn._throughB], pBr = jn.pipes[jn._branch];
            var hwA = _svgPipeHW(pA.size), hwB = _svgPipeHW(pB.size), hwBr = _svgPipeHW(pBr.size);
            var hwMain = Math.max(hwA, hwB);
            var bodyLen = hwMain * 1.5;
            var brBodyLen = hwMain * 3.0;
            var dAx = Math.cos(pA.angle), dAy = Math.sin(pA.angle);
            var dBx = Math.cos(pB.angle), dBy = Math.sin(pB.angle);
            var dBrx = Math.cos(pBr.angle), dBry = Math.sin(pBr.angle);
            // Main direction & perpendicular
            var mDx = (dBx - dAx) / 2, mDy = (dBy - dAy) / 2;
            var mL = Math.sqrt(mDx * mDx + mDy * mDy);
            if (mL < 0.01) {
                mDx = 1;
                mDy = 0;
                mL = 1;
            }
            mDx /= mL;
            mDy /= mL;
            var pX = -mDy, pY = mDx;
            if (dBrx * pX + dBry * pY < 0) {
                pX = -pX;
                pY = -pY;
            }
            // Connector positions
            var cAx = dAx * bodyLen, cAy = dAy * bodyLen;
            var cBx = dBx * bodyLen, cBy = dBy * bodyLen;
            // Per-pipe perpendiculars
            var pAx = -dAy, pAy = dAx;
            if (pAx * pX + pAy * pY < 0) {
                pAx = -pAx;
                pAy = -pAy;
            }
            var pBx = -dBy, pBy = dBx;
            if (pBx * pX + pBy * pY < 0) {
                pBx = -pBx;
                pBy = -pBy;
            }
            // Main connector corners
            var At_x = cAx - pAx * hwA, At_y = cAy - pAy * hwA;
            var Ab_x = cAx + pAx * hwA, Ab_y = cAy + pAy * hwA;
            var Bt_x = cBx - pBx * hwB, Bt_y = cBy - pBy * hwB;
            var Bb_x = cBx + pBx * hwB, Bb_y = cBy + pBx * hwB;
            // Branch opening
            var To_L_x = -mDx * hwBr + pX * hwMain, To_L_y = -mDy * hwBr + pY * hwMain;
            var To_R_x = mDx * hwBr + pX * hwMain, To_R_y = mDy * hwBr + pY * hwMain;
            var BrL_x = To_L_x + dBrx * brBodyLen, BrL_y = To_L_y + dBry * brBodyLen;
            var BrR_x = To_R_x + dBrx * brBodyLen, BrR_y = To_R_y + dBry * brBodyLen;
            // Top wall (away from branch)
            content += SVG.line(At_x, At_y, Bt_x, Bt_y, { stroke: col, strokeWidth: lw });
            // Bottom wall A-side to branch opening
            content += SVG.line(Ab_x, Ab_y, To_L_x, To_L_y, { stroke: col, strokeWidth: lw });
            // Bottom wall branch opening to B-side
            content += SVG.line(To_R_x, To_R_y, Bb_x, Bb_y, { stroke: col, strokeWidth: lw });
            // Branch walls
            content += SVG.line(To_L_x, To_L_y, BrL_x, BrL_y, { stroke: col, strokeWidth: lw });
            content += SVG.line(To_R_x, To_R_y, BrR_x, BrR_y, { stroke: col, strokeWidth: lw });
            // End caps
            content += SVG.line(At_x, At_y, Ab_x, Ab_y, { stroke: col, strokeWidth: lw });
            content += SVG.line(Bt_x, Bt_y, Bb_x, Bb_y, { stroke: col, strokeWidth: lw });
            content += SVG.line(BrL_x, BrL_y, BrR_x, BrR_y, { stroke: col, strokeWidth: lw });
            out += SVG.group(content, { transform: 'translate(' + jn.x.toFixed(2) + ',' + jn.y.toFixed(2) + ')', layer: lyr, entityType: 'tee' });
        }
        else if (jn.type === 'cross') {
            // ═══ CROSS: 4-way double-line stubs ═══
            var maxSzC = 0;
            jn.pipes.forEach(function (pa) { if (pa.size > maxSzC)
                maxSzC = pa.size; });
            var hwC = _svgPipeHW(maxSzC);
            var stubR = hwC * 2.2;
            jn.pipes.forEach(function (pa) {
                var hw2 = _svgPipeHW(pa.size);
                var ex = Math.cos(pa.angle) * stubR * 1.3;
                var ey = Math.sin(pa.angle) * stubR * 1.3;
                var pnx = -Math.sin(pa.angle) * hw2;
                var pny = Math.cos(pa.angle) * hw2;
                // Two parallel stub walls
                content += SVG.line(pnx, pny, ex + pnx, ey + pny, { stroke: col, strokeWidth: lw });
                content += SVG.line(-pnx, -pny, ex - pnx, ey - pny, { stroke: col, strokeWidth: lw });
                // End cap
                content += SVG.line(ex + pnx, ey + pny, ex - pnx, ey - pny, { stroke: col, strokeWidth: lw });
            });
            out += SVG.group(content, { transform: 'translate(' + jn.x.toFixed(2) + ',' + jn.y.toFixed(2) + ')', layer: lyr, entityType: 'cross' });
        }
        else if (jn.type === 'reducer') {
            // ═══ REDUCER: Tapered transition ═══
            var d1 = jn.pipes[0], d2 = jn.pipes[1];
            var bigger = d1.size >= d2.size ? d1 : d2;
            var smaller = d1.size >= d2.size ? d2 : d1;
            var hwBigR = _svgPipeHW(bigger.size);
            var hwSmallR = _svgPipeHW(smaller.size);
            var taperHL = Math.max((hwBigR - hwSmallR) * 1.5, hwBigR * 0.5);
            var dir1x = Math.cos(bigger.angle), dir1y = Math.sin(bigger.angle);
            var dir2x = Math.cos(smaller.angle), dir2y = Math.sin(smaller.angle);
            var perp1x = -dir1y, perp1y = dir1x;
            var perp2x = -dir2y, perp2y = dir2x;
            if (perp1x * perp2x + perp1y * perp2y < 0) {
                perp2x = -perp2x;
                perp2y = -perp2y;
            }
            var b1x = dir1x * taperHL + perp1x * hwBigR, b1y = dir1y * taperHL + perp1y * hwBigR;
            var b2x = dir1x * taperHL - perp1x * hwBigR, b2y = dir1y * taperHL - perp1y * hwBigR;
            var s1x = dir2x * taperHL + perp2x * hwSmallR, s1y = dir2y * taperHL + perp2y * hwSmallR;
            var s2x = dir2x * taperHL - perp2x * hwSmallR, s2y = dir2y * taperHL - perp2y * hwSmallR;
            content += SVG.line(b1x, b1y, s1x, s1y, { stroke: col, strokeWidth: lw });
            content += SVG.line(b2x, b2y, s2x, s2y, { stroke: col, strokeWidth: lw });
            content += SVG.line(b1x, b1y, b2x, b2y, { stroke: col, strokeWidth: lw });
            content += SVG.line(s1x, s1y, s2x, s2y, { stroke: col, strokeWidth: lw });
            out += SVG.group(content, { transform: 'translate(' + jn.x.toFixed(2) + ',' + jn.y.toFixed(2) + ')', layer: lyr, entityType: 'reducer' });
        }
    });
    return out;
}
function svgPlumbFixture(fx) {
    if (!fx || fx.x === undefined)
        return '';
    var lyr = 'PLUMB-FIXTURE';
    var fxInfo = typeof PLUMB_FIX !== 'undefined' ? PLUMB_FIX[fx.fxType] : null;
    var name = fxInfo ? fxInfo.name : fx.fxType || 'FIX';
    var col = fxInfo && fxInfo.col ? fxInfo.col : '#5D4037';
    // Use actual physical dimensions from PLUMB_FIX plan database (plan.w/h in 10mm units)
    var sz = fxInfo && fxInfo.plan ? mm2px(Math.max(fxInfo.plan.w, fxInfo.plan.h) * 10) / 2 : 12;
    var out = '';
    var content = '';
    var ang = (fx.angle || 0) * 180 / Math.PI;
    // Simplified fixture rendering by type
    var tp = fx.fxType || '';
    if (tp.startsWith('WC')) {
        // Toilet: oval + tank
        content += SVG.ellipse(0, 2, sz * 0.6, sz * 0.8, { stroke: col, strokeWidth: 0.8, fill: '#fff' });
        content += SVG.rect(-sz * 0.4, -sz * 0.6, sz * 0.8, sz * 0.4, { stroke: col, strokeWidth: 0.8, fill: '#fff' });
    }
    else if (tp.startsWith('WB')) {
        // Wash basin: ellipse
        content += SVG.ellipse(0, 0, sz * 0.7, sz * 0.5, { stroke: col, strokeWidth: 0.8, fill: '#fff' });
        content += SVG.circle(0, 0, 1.5, { fill: col });
    }
    else if (tp.startsWith('SK')) {
        // Sink: rectangle
        content += SVG.rect(-sz * 0.7, -sz * 0.5, sz * 1.4, sz, { stroke: col, strokeWidth: 0.8, fill: '#fff' });
    }
    else if (tp.startsWith('SH')) {
        // Shower: dashed square
        content += SVG.rect(-sz, -sz, sz * 2, sz * 2, { stroke: col, strokeWidth: 0.8, strokeDasharray: '3 2', fill: 'none' });
        content += SVG.circle(0, 0, sz * 0.3, { stroke: col, strokeWidth: 0.5 });
    }
    else if (tp.startsWith('BT')) {
        // Bathtub: rounded rect
        content += SVG.rect(-sz * 1.2, -sz * 0.5, sz * 2.4, sz, { stroke: col, strokeWidth: 0.8, fill: '#fff', rx: sz * 0.3 });
    }
    else if (tp.startsWith('FT')) {
        // Floor trap: square + cross
        content += SVG.rect(-sz * 0.5, -sz * 0.5, sz, sz, { stroke: col, strokeWidth: 0.8, fill: 'none' });
        content += SVG.line(-sz * 0.5, -sz * 0.5, sz * 0.5, sz * 0.5, { stroke: col, strokeWidth: 0.5 });
        content += SVG.line(sz * 0.5, -sz * 0.5, -sz * 0.5, sz * 0.5, { stroke: col, strokeWidth: 0.5 });
    }
    else if (tp.startsWith('GY')) {
        // Geyser: circle
        content += SVG.circle(0, 0, sz * 0.6, { stroke: '#c62828', strokeWidth: 0.8, fill: '#fff' });
        content += SVG.circle(0, 0, sz * 0.2, { fill: '#c62828' });
    }
    else {
        // Generic: circle with label
        content += SVG.circle(0, 0, sz * 0.5, { stroke: col, strokeWidth: 0.8, fill: '#fff' });
    }
    // Tag label
    content += SVG.text(0, sz + 4, fx.tag || name, { fill: col, fontSize: 3, fontWeight: 'bold', textAnchor: 'middle',
        dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
    out += SVG.group(content, { transform: 'translate(' + fx.x.toFixed(2) + ',' + fx.y.toFixed(2) + ')' + (ang ? ' rotate(' + ang.toFixed(1) + ')' : ''),
        layer: lyr, entityType: 'plumb-fixture', id: fx.id });
    return out;
}
function svgSprinkler(fx) {
    if (!fx || fx.x === undefined)
        return '';
    var lyr = 'FIRE-SPRINKLER';
    var col = '#D50000';
    // Realistic sprinkler symbol — standard fire protection circle + cross (~15mm diameter)
    var r = 1.5; // 1.5 canvas units ≈ 30mm at ppm=50 — realistic sprinkler head size
    var out = '';
    var content = '';
    // Circle with cross — standard fire sprinkler symbol per NFPA/IS
    content += SVG.circle(0, 0, r, { stroke: col, strokeWidth: 0.4, fill: '#fff' });
    content += SVG.line(-r * 0.7, 0, r * 0.7, 0, { stroke: col, strokeWidth: 0.3 });
    content += SVG.line(0, -r * 0.7, 0, r * 0.7, { stroke: col, strokeWidth: 0.3 });
    // Connection dot (deflector plate indicator)
    content += SVG.circle(0, 0, r * 0.2, { fill: col });
    // Tag
    if (fx.tag)
        content += SVG.text(0, -r - 1.5, fx.tag, { fill: col, fontSize: 2, fontWeight: 'bold', textAnchor: 'middle',
            dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
    out += SVG.group(content, { transform: 'translate(' + fx.x.toFixed(2) + ',' + fx.y.toFixed(2) + ')',
        layer: lyr, entityType: 'sprinkler', id: fx.id });
    return out;
}
function svgValve(v) {
    if (!v || v.x === undefined)
        return '';
    var lyr = 'PLUMB-VALVE';
    var col = '#333';
    if (v.sys && PIPE_SYS[v.sys])
        col = PIPE_SYS[v.sys].col;
    if (v._fireValve)
        col = '#D50000';
    // Size proportional to pipe system — realistic valve symbol
    var pipeSz = parseInt(v._pipeSize || v.size || 25);
    var sz = Math.max((pipeSz / 1000) * ppm * 0.8, 2); // Proportional, min 2px
    var out = '';
    var content = '';
    var ang = (v.angle || 0) * 180 / Math.PI;
    var vt = v.vType || 'gate';
    if (vt === 'gate' || vt === 'gateValve') {
        // Standard gate valve — bowtie symbol
        content += SVG.polygon([[-sz, sz * 0.5], [0, 0], [-sz, -sz * 0.5]], { stroke: col, strokeWidth: 0.5, fill: 'none' });
        content += SVG.polygon([[sz, sz * 0.5], [0, 0], [sz, -sz * 0.5]], { stroke: col, strokeWidth: 0.5, fill: 'none' });
        content += SVG.line(0, -sz * 0.6, 0, sz * 0.6, { stroke: col, strokeWidth: 0.3 }); // Stem
    }
    else if (vt === 'check' || vt === 'checkValve' || vt === 'nrv') {
        // Check valve — triangle + vertical line
        content += SVG.polygon([[-sz, sz * 0.5], [sz, 0], [-sz, -sz * 0.5]], { stroke: col, strokeWidth: 0.5, fill: 'none' });
        content += SVG.line(sz, -sz * 0.5, sz, sz * 0.5, { stroke: col, strokeWidth: 0.6 });
    }
    else if (vt === 'butterfly' || vt === 'butterflyValve') {
        // Butterfly — circle with disc line
        content += SVG.circle(0, 0, sz * 0.7, { stroke: col, strokeWidth: 0.4, fill: 'none' });
        content += SVG.line(0, -sz * 0.7, 0, sz * 0.7, { stroke: col, strokeWidth: 0.6 });
    }
    else if (vt === 'ball' || vt === 'ballValve') {
        // Ball valve — bowtie with center dot
        content += SVG.polygon([[-sz, sz * 0.5], [0, 0], [-sz, -sz * 0.5]], { stroke: col, strokeWidth: 0.5, fill: 'none' });
        content += SVG.polygon([[sz, sz * 0.5], [0, 0], [sz, -sz * 0.5]], { stroke: col, strokeWidth: 0.5, fill: 'none' });
        content += SVG.circle(0, 0, sz * 0.2, { fill: col });
    }
    else {
        // Generic valve — small rectangle
        content += SVG.rect(-sz * 0.4, -sz * 0.4, sz * 0.8, sz * 0.8, { stroke: col, strokeWidth: 0.5, fill: 'none' });
    }
    // Tag — compact
    if (v.tag)
        content += SVG.text(0, -sz - 1, v.tag, { fill: col, fontSize: 1.8, textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
    out += SVG.group(content, { transform: 'translate(' + v.x.toFixed(2) + ',' + v.y.toFixed(2) + ')' + (ang ? ' rotate(' + ang.toFixed(1) + ')' : ''),
        layer: lyr, entityType: 'valve', id: v.id });
    return out;
}
// ═══════════════════════════════════════════════════════════════
// SECTION 5A: IEC SYMBOL SVG RENDERER
// ═══════════════════════════════════════════════════════════════
// Converts IEC_SYMBOLS[symKey].cmds → SVG elements (mirrors drawIECSymbol in electrical.js)
function svgIECSymbol(symKey, scale, color, lw) {
    if (typeof IEC_SYMBOLS === 'undefined')
        return '';
    var sym = IEC_SYMBOLS[symKey];
    if (!sym) {
        // Fallback: draw a rect
        return SVG.rect(-scale / 2, -scale / 2, scale, scale, { stroke: color || '#111', strokeWidth: lw || 0.5, fill: 'none' });
    }
    var s = scale;
    var c = color || '#111';
    var w = lw || 1.5;
    var out = '';
    // No background circle in SVG (canvas used destination-over composite, not needed here)
    var cmds = sym.cmds;
    for (var i = 0; i < cmds.length; i++) {
        var cmd = cmds[i];
        switch (cmd[0]) {
            case 'L': // line x1,y1,x2,y2
                out += SVG.line(cmd[1] * s, cmd[2] * s, cmd[3] * s, cmd[4] * s, { stroke: c, strokeWidth: w });
                break;
            case 'A': // arc cx,cy,r,startAng,endAng
                var acx = cmd[1] * s, acy = cmd[2] * s, ar = cmd[3] * s;
                var sa = cmd[4], ea = cmd[5];
                // SVG arc via path
                var sx = acx + ar * Math.cos(sa), sy = acy + ar * Math.sin(sa);
                var ex = acx + ar * Math.cos(ea), ey = acy + ar * Math.sin(ea);
                // Determine sweep: Canvas arcs go counterclockwise by default when start>end
                var diff = ea - sa;
                if (diff < 0)
                    diff += Math.PI * 2;
                var largeArc = diff > Math.PI ? 1 : 0;
                var sweep = 1; // clockwise in SVG (Canvas default direction)
                out += SVG.path('M ' + sx.toFixed(2) + ' ' + sy.toFixed(2) + ' A ' + ar.toFixed(2) + ' ' + ar.toFixed(2) + ' 0 ' + largeArc + ' ' + sweep + ' ' + ex.toFixed(2) + ' ' + ey.toFixed(2), { stroke: c, strokeWidth: w });
                break;
            case 'C': // circle cx,cy,r
                out += SVG.circle(cmd[1] * s, cmd[2] * s, cmd[3] * s, { stroke: c, strokeWidth: w });
                break;
            case 'FC': // filled circle
                out += SVG.circle(cmd[1] * s, cmd[2] * s, cmd[3] * s, { stroke: c, strokeWidth: w * 0.5, fill: c, noDefaultFill: true });
                break;
            case 'R': // rect x,y,w,h
                out += SVG.rect(cmd[1] * s, cmd[2] * s, cmd[3] * s, cmd[4] * s, { stroke: c, strokeWidth: w });
                break;
            case 'P': // polygon pts,closed
                var pts = cmd[1];
                var closed = cmd[2];
                var scaledPts = pts.map(function (p) { return [p[0] * s, p[1] * s]; });
                if (closed) {
                    out += SVG.polygon(scaledPts, { stroke: c, strokeWidth: w });
                }
                else {
                    out += SVG.polyline(scaledPts, { stroke: c, strokeWidth: w });
                }
                break;
            case 'T': // text x,y,str,size
                var tSize = cmd[4] * s;
                out += SVG.text(cmd[1] * s, cmd[2] * s, cmd[3], { fill: c, fontSize: Math.max(tSize, 2), fontWeight: 'bold',
                    textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: '"JetBrains Mono", monospace' });
                break;
        }
    }
    return out;
}
// ═══════════════════════════════════════════════════════════════
// SECTION 5: ELECTRICAL RENDERER
// ═══════════════════════════════════════════════════════════════
function svgElectricalElements() {
    var out = '';
    // V9.30: Sync JBox sizes with connected raceways before rendering
    if (typeof syncJBoxSizes === 'function')
        syncJBoxSizes();
    // Raceways — actual physical scale for export (no _ctray2DScale visibility multiplier)
    var _svgLabelOff = 25 / 1000 * ppm; // 25mm above top edge
    if (typeof EL_RACEWAYS !== 'undefined' && EL_RACEWAYS) {
        EL_RACEWAYS.forEach(function (rw) {
            if (!rw || !rw.start || !rw.end)
                return;
            if (_hiddenSets && _hiddenSets.raceways && _hiddenSets.raceways.has(rw.id))
                return;
            var col = rw.color || '#607D8B';
            var dx = rw.end.x - rw.start.x, dy = rw.end.y - rw.start.y, len = Math.sqrt(dx * dx + dy * dy);
            if (len < 2)
                return;
            var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
            var hw = Math.max((rw.width || 50) / 1000 * ppm / 2, 1);
            // Filled raceway body (solid color like canvas)
            out += SVG.polygon([
                [rw.start.x + nx * hw, rw.start.y + ny * hw],
                [rw.end.x + nx * hw, rw.end.y + ny * hw],
                [rw.end.x - nx * hw, rw.end.y - ny * hw],
                [rw.start.x - nx * hw, rw.start.y - ny * hw]
            ], { stroke: col, strokeWidth: 0.5, fill: col, noDefaultFill: true, opacity: 0.25, layer: 'ELEC-RACEWAY', entityType: 'raceway', id: rw.id });
            // Outer edges — two parallel lines (2D representation)
            out += SVG.line(rw.start.x + nx * hw, rw.start.y + ny * hw, rw.end.x + nx * hw, rw.end.y + ny * hw, { stroke: col, strokeWidth: 0.8, layer: 'ELEC-RACEWAY' });
            out += SVG.line(rw.start.x - nx * hw, rw.start.y - ny * hw, rw.end.x - nx * hw, rw.end.y - ny * hw, { stroke: col, strokeWidth: 0.8, layer: 'ELEC-RACEWAY' });
            // Center dashed line
            out += SVG.line(rw.start.x, rw.start.y, rw.end.x, rw.end.y, { stroke: col, strokeWidth: 0.4, strokeDasharray: '2 1.5', opacity: 0.4, layer: 'ELEC-RACEWAY' });
            // Size label 25mm above top edge (negative normal = above in SVG coords)
            var mx = (rw.start.x + rw.end.x) / 2, my = (rw.start.y + rw.end.y) / 2;
            var ang = Math.atan2(dy, dx);
            if (ang > Math.PI / 2)
                ang -= Math.PI;
            if (ang < -Math.PI / 2)
                ang += Math.PI;
            var labelOff = hw + _svgLabelOff;
            var sizeStr = (rw.width || 50) + '\u00D7' + (rw.height || 50) + 'mm';
            out += SVG.text(mx - nx * labelOff, my - ny * labelOff, sizeStr, { fill: col, fontSize: 3, fontWeight: 'bold', textAnchor: 'middle', transform: 'rotate(' + ((ang * 180 / Math.PI).toFixed(1)) + ',' + mx.toFixed(1) + ',' + my.toFixed(1) + ')',
                fontFamily: 'JetBrains Mono, monospace', layer: 'ELEC-RACEWAY-LBL' });
            // Tag label below (positive normal = below in SVG coords)
            if (rw.tag) {
                out += SVG.text(mx + nx * labelOff, my + ny * labelOff, rw.tag, { fill: col, fontSize: 2.5, textAnchor: 'middle', transform: 'rotate(' + ((ang * 180 / Math.PI).toFixed(1)) + ',' + mx.toFixed(1) + ',' + my.toFixed(1) + ')',
                    fontFamily: 'JetBrains Mono, monospace', layer: 'ELEC-RACEWAY-LBL' });
            }
        });
    }
    // Cable trays — V9.28: use _ctray2DScale for proper 2D two-line rendering + size labels
    if (typeof EL_CTRAYS !== 'undefined' && EL_CTRAYS) {
        EL_CTRAYS.forEach(function (ct) {
            if (!ct || !ct.start || !ct.end)
                return;
            if (_hiddenSets && _hiddenSets.ctrays && _hiddenSets.ctrays.has(ct.id))
                return;
            var col = ct.color || '#FF6F00';
            var dx = ct.end.x - ct.start.x, dy = ct.end.y - ct.start.y, len = Math.sqrt(dx * dx + dy * dy);
            if (len < 2)
                return;
            var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
            var hw = Math.max((ct.width || 300) / 1000 * ppm / 2, 1);
            // Body fill (light tint)
            out += SVG.polygon([
                [ct.start.x + nx * hw, ct.start.y + ny * hw],
                [ct.end.x + nx * hw, ct.end.y + ny * hw],
                [ct.end.x - nx * hw, ct.end.y - ny * hw],
                [ct.start.x - nx * hw, ct.start.y - ny * hw]
            ], { stroke: 'none', strokeWidth: 0, fill: col, noDefaultFill: true, opacity: 0.12, layer: 'ELEC-CTRAY', entityType: 'cable-tray', id: ct.id });
            // Outer edges — two parallel lines (2D representation)
            out += SVG.line(ct.start.x + nx * hw, ct.start.y + ny * hw, ct.end.x + nx * hw, ct.end.y + ny * hw, { stroke: col, strokeWidth: 0.8, layer: 'ELEC-CTRAY' });
            out += SVG.line(ct.start.x - nx * hw, ct.start.y - ny * hw, ct.end.x - nx * hw, ct.end.y - ny * hw, { stroke: col, strokeWidth: 0.8, layer: 'ELEC-CTRAY' });
            // Ladder rungs (spaced proportionally to visible width)
            var sp = Math.max(hw * 1.5, 4);
            for (var t = sp; t < len - sp; t += sp) {
                var rx = ct.start.x + ux * t, ry = ct.start.y + uy * t;
                out += SVG.line(rx + nx * hw * 0.9, ry + ny * hw * 0.9, rx - nx * hw * 0.9, ry - ny * hw * 0.9, { stroke: col, strokeWidth: 0.3, opacity: 0.4, layer: 'ELEC-CTRAY' });
            }
            // Size label 25mm above top edge (negative normal = above in SVG coords)
            var mx = (ct.start.x + ct.end.x) / 2, my = (ct.start.y + ct.end.y) / 2;
            var ang = Math.atan2(dy, dx);
            if (ang > Math.PI / 2)
                ang -= Math.PI;
            if (ang < -Math.PI / 2)
                ang += Math.PI;
            var labelOff = hw + _svgLabelOff;
            var sizeStr = (ct.width || 300) + '\u00D7' + (ct.height || 50) + 'mm';
            out += SVG.text(mx - nx * labelOff, my - ny * labelOff, sizeStr, { fill: col, fontSize: 3, fontWeight: 'bold', textAnchor: 'middle', transform: 'rotate(' + ((ang * 180 / Math.PI).toFixed(1)) + ',' + mx.toFixed(1) + ',' + my.toFixed(1) + ')',
                fontFamily: 'JetBrains Mono, monospace', layer: 'ELEC-CTRAY-LBL' });
            // Tag label below (positive normal = below in SVG coords)
            if (ct.tag) {
                out += SVG.text(mx + nx * labelOff, my + ny * labelOff, ct.tag, { fill: col, fontSize: 2.5, textAnchor: 'middle', transform: 'rotate(' + ((ang * 180 / Math.PI).toFixed(1)) + ',' + mx.toFixed(1) + ',' + my.toFixed(1) + ')',
                    fontFamily: 'JetBrains Mono, monospace', layer: 'ELEC-CTRAY-LBL' });
            }
        });
    }
    // Ceiling Trunking — V9.28: added to SVG (was missing — only rendered on canvas)
    if (typeof EL_CEILTRUNKS !== 'undefined' && EL_CEILTRUNKS) {
        EL_CEILTRUNKS.forEach(function (tk) {
            if (!tk || !tk.start || !tk.end)
                return;
            if (_hiddenSets && _hiddenSets.trunks && _hiddenSets.trunks.has(tk.id))
                return;
            var tSvc = (typeof TRUNK_SERVICES !== 'undefined' && TRUNK_SERVICES[tk.service]) ? TRUNK_SERVICES[tk.service] : null;
            var col = tSvc ? tSvc.col : '#0277BD';
            var dx = tk.end.x - tk.start.x, dy = tk.end.y - tk.start.y, len = Math.sqrt(dx * dx + dy * dy);
            if (len < 2)
                return;
            var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
            // Trunking width: use mm2px (no _ctray2DScale — canvas doesn't use it for trunking either)
            var hw = Math.max((tk.width || 150) / 1000 * ppm / 2, 2);
            // Body fill
            out += SVG.polygon([
                [tk.start.x + nx * hw, tk.start.y + ny * hw],
                [tk.end.x + nx * hw, tk.end.y + ny * hw],
                [tk.end.x - nx * hw, tk.end.y - ny * hw],
                [tk.start.x - nx * hw, tk.start.y - ny * hw]
            ], { stroke: 'none', strokeWidth: 0, fill: col, noDefaultFill: true, opacity: 0.15, layer: 'ELEC-TRUNK', entityType: 'ceil-trunk', id: tk.id });
            // Outer edges — two parallel lines
            out += SVG.line(tk.start.x + nx * hw, tk.start.y + ny * hw, tk.end.x + nx * hw, tk.end.y + ny * hw, { stroke: col, strokeWidth: 0.8, layer: 'ELEC-TRUNK' });
            out += SVG.line(tk.start.x - nx * hw, tk.start.y - ny * hw, tk.end.x - nx * hw, tk.end.y - ny * hw, { stroke: col, strokeWidth: 0.8, layer: 'ELEC-TRUNK' });
            // End caps
            out += SVG.line(tk.start.x + nx * hw, tk.start.y + ny * hw, tk.start.x - nx * hw, tk.start.y - ny * hw, { stroke: col, strokeWidth: 0.5, layer: 'ELEC-TRUNK' });
            out += SVG.line(tk.end.x + nx * hw, tk.end.y + ny * hw, tk.end.x - nx * hw, tk.end.y - ny * hw, { stroke: col, strokeWidth: 0.5, layer: 'ELEC-TRUNK' });
            // Cover joggle lines (inner rails)
            var jogOff = hw * 0.7;
            out += SVG.line(tk.start.x + nx * jogOff, tk.start.y + ny * jogOff, tk.end.x + nx * jogOff, tk.end.y + ny * jogOff, { stroke: col, strokeWidth: 0.25, opacity: 0.3, layer: 'ELEC-TRUNK' });
            out += SVG.line(tk.start.x - nx * jogOff, tk.start.y - ny * jogOff, tk.end.x - nx * jogOff, tk.end.y - ny * jogOff, { stroke: col, strokeWidth: 0.25, opacity: 0.3, layer: 'ELEC-TRUNK' });
            // Size label 25mm above top edge (negative normal = above in SVG coords)
            var mx = (tk.start.x + tk.end.x) / 2, my = (tk.start.y + tk.end.y) / 2;
            var ang = Math.atan2(dy, dx);
            if (ang > Math.PI / 2)
                ang -= Math.PI;
            if (ang < -Math.PI / 2)
                ang += Math.PI;
            var labelOff = hw + _svgLabelOff;
            var sizeStr = (tk.width || 150) + '\u00D7' + (tk.height || 50) + 'mm';
            out += SVG.text(mx - nx * labelOff, my - ny * labelOff, sizeStr, { fill: col, fontSize: 3, fontWeight: 'bold', textAnchor: 'middle', transform: 'rotate(' + ((ang * 180 / Math.PI).toFixed(1)) + ',' + mx.toFixed(1) + ',' + my.toFixed(1) + ')',
                fontFamily: 'JetBrains Mono, monospace', layer: 'ELEC-TRUNK-LBL' });
            // Tag label below (positive normal = below in SVG coords)
            if (tk.tag) {
                out += SVG.text(mx + nx * labelOff, my + ny * labelOff, tk.tag, { fill: col, fontSize: 2.5, textAnchor: 'middle', transform: 'rotate(' + ((ang * 180 / Math.PI).toFixed(1)) + ',' + mx.toFixed(1) + ',' + my.toFixed(1) + ')',
                    fontFamily: 'JetBrains Mono, monospace', layer: 'ELEC-TRUNK-LBL' });
            }
        });
    }
    // Distribution boards
    if (typeof EL_DBS !== 'undefined' && EL_DBS) {
        EL_DBS.forEach(function (db) {
            if (!db || db.x === undefined)
                return;
            if (_hiddenSets && _hiddenSets.dbs && _hiddenSets.dbs.has(db.id))
                return;
            var dbInfo = typeof DB_DB !== 'undefined' ? DB_DB[db.dbType] : null;
            // Use actual physical dimensions for export (1:1 scale, no visibility multiplier)
            var lgd = dbInfo ? dbInfo.legrand : null;
            var physW = lgd ? mm2px(lgd.w) : mm2px(db.w || 400);
            var physH = lgd ? mm2px(lgd.h) : mm2px(db.h || 600);
            var content = '';
            // IEC symbol scaled to proportional visible size
            // IEC symbol coords span -0.45 to +0.45, so 0.9*scale = desired size
            var dbIecKey = (dbInfo && (dbInfo.type === 'TPN' || dbInfo.type === 'ETPN')) ? 'DB_TPN' : 'DB_SPN';
            var iecScale = Math.max(physW, physH) / 0.9;
            content += svgIECSymbol(dbIecKey, iecScale, '#1A1A1A', 0.5);
            // Ways count inside symbol
            var ways = dbInfo?.ways || 4;
            content += SVG.text(0, iecScale * 0.35, ways + 'W', { fill: '#555', fontSize: Math.max(3, iecScale * 0.25), fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: '"JetBrains Mono", monospace' });
            // Phase type label
            var _phLabel = dbInfo ? (dbInfo.type || 'SPN') : 'SPN';
            content += SVG.text(0, -iecScale * 0.35, _phLabel, { fill: '#888', fontSize: Math.max(2.5, iecScale * 0.2), textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: '"JetBrains Mono", monospace' });
            // Tag — below symbol
            var tagFS = Math.max(3, Math.min(8, physW * 0.15));
            var tagY = iecScale * 0.5 + tagFS + 1;
            content += SVG.text(0, tagY, db.tag || 'DB', { fill: '#1A237E', fontSize: tagFS, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'Outfit, sans-serif' });
            content += SVG.text(0, tagY + tagFS + 1, db.dbType || '', { fill: '#555', fontSize: tagFS * 0.65, textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
            out += SVG.group(content, { transform: 'translate(' + db.x.toFixed(2) + ',' + db.y.toFixed(2) + ')',
                layer: 'ELEC-DB', entityType: 'dist-board', id: db.id });
        });
    }
    // Junction Boxes (V9.26: added to SVG — were missing, causing invisible JBoxes in SVG mode)
    if (typeof EL_JBOXES !== 'undefined' && EL_JBOXES) {
        EL_JBOXES.forEach(function (jb) {
            if (!jb || jb.x === undefined)
                return;
            if (_hiddenSets && _hiddenSets.jboxes && _hiddenSets.jboxes.has(jb.id))
                return;
            var content = '';
            var jbWmm = jb.width || 150;
            var trayWmm = jb.trayWidth || Math.max(50, jbWmm - 50);
            // Use actual physical scale for export (no _ctray2DScale visibility multiplier)
            var rawJSide = mm2px(jbWmm);
            var rawTrayW = mm2px(trayWmm);
            // V9.30b: JBox must be CLEARLY larger than raceway visually
            // Add minimum 4 world-unit clearance per side beyond raceway visual edge
            var _jbExtra = Math.max(4, rawTrayW * 0.4); // extra clearance per side
            var jSide = Math.max(rawJSide + 2 * _jbExtra, rawTrayW * 2, 8);
            var halfS = jSide / 2;
            var stubPixW = Math.max(rawTrayW, 2);
            var halfStubW = stubPixW / 2;
            var stubLen = Math.max(jSide * 0.22, 1);
            var isCTray = (jb.type === 'ctray');
            var isTrunk = (jb.type === 'ceiltrunk');
            var rwSvc = (typeof RW_SERVICES !== 'undefined') ? (RW_SERVICES[jb.service] || RW_SERVICES.GEN) : null;
            var svcCol = rwSvc ? rwSvc.col : '#455A64';
            var bodyFill = isCTray ? 'rgba(255,152,0,0.18)' : isTrunk ? 'rgba(2,119,189,0.18)' : 'rgba(84,110,122,0.2)';
            // Body rectangle
            content += SVG.rect(-halfS, -halfS, jSide, jSide, { stroke: svcCol, strokeWidth: 0.6, fill: bodyFill, noDefaultFill: true });
            // Inner lip
            var lip = Math.max(0.5, jSide * 0.06);
            content += SVG.rect(-halfS + lip, -halfS + lip, jSide - lip * 2, jSide - lip * 2, { stroke: svcCol, strokeWidth: 0.2, fill: 'none', opacity: 0.4 });
            // Corner screws
            var scrR = Math.max(0.3, jSide * 0.03);
            var scrOff = lip + scrR + 0.3;
            [[-halfS + scrOff, -halfS + scrOff], [halfS - scrOff, -halfS + scrOff],
                [-halfS + scrOff, halfS - scrOff], [halfS - scrOff, halfS - scrOff]].forEach(function (sc) {
                content += SVG.circle(sc[0], sc[1], scrR, { fill: svcCol, noDefaultFill: true, stroke: 'none', opacity: 0.45 });
            });
            // V9.30b: Stubs at each port — VISIBLE connector stubs (increased opacity & stroke)
            var ports = jb.ports || [];
            if (Array.isArray(ports)) {
                ports.forEach(function (p) {
                    var isOcc = p.occupied;
                    var stubStroke = isOcc ? svcCol : 'rgba(120,120,120,0.7)';
                    var stubFill = isOcc ? (isCTray ? 'rgba(255,152,0,0.4)' : 'rgba(96,125,139,0.35)') : 'rgba(180,180,180,0.25)';
                    var stubW = isOcc ? 0.6 : 0.4;
                    var dash = isOcc ? '' : '1.5 1';
                    var sx, sy, sw, sh;
                    // V9.30b: Increase stub length for visibility — minimum 25% of JBox side
                    var _stubL = Math.max(jSide * 0.25, 2);
                    if (p.dir === 'top') {
                        sx = -halfStubW;
                        sy = -halfS - _stubL;
                        sw = stubPixW;
                        sh = _stubL;
                    }
                    else if (p.dir === 'bottom') {
                        sx = -halfStubW;
                        sy = halfS;
                        sw = stubPixW;
                        sh = _stubL;
                    }
                    else if (p.dir === 'left') {
                        sx = -halfS - _stubL;
                        sy = -halfStubW;
                        sw = _stubL;
                        sh = stubPixW;
                    }
                    else if (p.dir === 'right') {
                        sx = halfS;
                        sy = -halfStubW;
                        sw = _stubL;
                        sh = stubPixW;
                    }
                    else
                        return;
                    var opts = { stroke: stubStroke, strokeWidth: stubW, fill: stubFill, noDefaultFill: true };
                    if (dash)
                        opts.strokeDasharray = dash;
                    content += SVG.rect(sx, sy, sw, sh, opts);
                    // V9.30b: Add small circle at port tip to make connector endpoint visible
                    var tipX = 0, tipY = 0;
                    if (p.dir === 'top') {
                        tipX = 0;
                        tipY = -halfS - _stubL;
                    }
                    else if (p.dir === 'bottom') {
                        tipX = 0;
                        tipY = halfS + _stubL;
                    }
                    else if (p.dir === 'left') {
                        tipX = -halfS - _stubL;
                        tipY = 0;
                    }
                    else if (p.dir === 'right') {
                        tipX = halfS + _stubL;
                        tipY = 0;
                    }
                    content += SVG.circle(tipX, tipY, Math.max(0.6, stubPixW * 0.3), { fill: isOcc ? svcCol : 'rgba(150,150,150,0.5)', noDefaultFill: true, stroke: 'none' });
                });
            }
            // Center cross pattern
            content += SVG.line(-halfS * 0.5, -halfS * 0.5, halfS * 0.5, halfS * 0.5, { stroke: 'rgba(69,90,100,0.25)', strokeWidth: 0.2 });
            content += SVG.line(halfS * 0.5, -halfS * 0.5, -halfS * 0.5, halfS * 0.5, { stroke: 'rgba(69,90,100,0.25)', strokeWidth: 0.2 });
            // Tag label
            var tagFS = Math.max(1.5, Math.min(3.5, jSide * 0.12));
            content += SVG.text(0, halfS + stubLen + tagFS + 0.5, jb.tag || 'JB', { fill: svcCol, fontSize: tagFS, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
            // Size label
            content += SVG.text(0, -halfS - stubLen - 1, (jb.sizeLabel || jbWmm + 'mm'), { fill: '#78909C', fontSize: tagFS * 0.7, textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
            out += SVG.group(content, { transform: 'translate(' + jb.x.toFixed(2) + ',' + jb.y.toFixed(2) + ')',
                layer: 'ELEC-JBOX', entityType: 'junction-box', id: jb.id });
        });
    }
    // Sockets / Switches / Lights
    if (typeof EL_SOCKETS !== 'undefined' && EL_SOCKETS) {
        EL_SOCKETS.forEach(function (sk) {
            if (!sk || sk.x === undefined)
                return;
            if (_hiddenSets && _hiddenSets.sockets && _hiddenSets.sockets.has(sk.id))
                return;
            var inf = typeof SOCKET_DB !== 'undefined' ? SOCKET_DB[sk.skType] : null;
            var inf2 = typeof LIGHT_DB !== 'undefined' ? LIGHT_DB[sk.skType] : null;
            var info = inf || inf2;
            var sysCol = info && info.system ? (_getElecSysCol(info.system) || '#333') : '#333';
            var content = '';
            // Determine IEC symbol key (same logic as drawElectricalElements)
            var iecKey = typeof _iecKeyFromType === 'function' ? _iecKeyFromType(sk.skType, info) : null;
            // Scale using actual physical plan dimensions (plan.w/h in mm) via mm2px
            var _planW = info && info.plan ? info.plan.w : 16;
            var _planH = info && info.plan ? info.plan.h : 16;
            var iecScale = mm2px(Math.max(_planW, _planH)) / 0.9;
            if (iecScale < 1.5)
                iecScale = 1.5;
            if (iecKey && typeof IEC_SYMBOLS !== 'undefined' && IEC_SYMBOLS[iecKey]) {
                // Draw proper IEC symbol
                content += svgIECSymbol(iecKey, iecScale, '#111', 0.5);
                // System color indicator dot
                if (sysCol && sysCol !== '#333') {
                    content += SVG.circle(iecScale * 0.4, -iecScale * 0.4, 1, { stroke: 'none', strokeWidth: 0, fill: sysCol, noDefaultFill: true });
                }
            }
            else {
                // Fallback: circle with abbreviation
                var r = iecScale * 0.45;
                content += SVG.circle(0, 0, r, { stroke: sysCol, strokeWidth: 0.3, fill: '#fff', noDefaultFill: true });
                var abbr = info ? (info.abbr || info.name || sk.skType || '').substring(0, 3) : (sk.skType || '?').substring(0, 3);
                content += SVG.text(0, 0.5, abbr, { fill: sysCol, fontSize: Math.max(r * 0.8, 1.5), fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'sans-serif' });
            }
            // Tag below
            content += SVG.text(0, iecScale * 0.55 + 2, sk.tag || '', { fill: sysCol, fontSize: 2, textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
            // Rotation
            var rotStr = sk.rotation ? (' rotate(' + (sk.rotation * 180 / Math.PI).toFixed(1) + ')') : '';
            out += SVG.group(content, { transform: 'translate(' + sk.x.toFixed(2) + ',' + sk.y.toFixed(2) + ')' + rotStr,
                layer: 'ELEC-SOCKET', entityType: 'socket', id: sk.id });
        });
    }
    // Circuit loops + home runs
    if (typeof EL_CIRCUITS !== 'undefined' && EL_CIRCUITS) {
        EL_CIRCUITS.forEach(function (ckt) {
            if (!ckt || !ckt.sockets || ckt.sockets.length === 0)
                return;
            var phCol = ckt.phase === 'R' ? '#F44336' : ckt.phase === 'Y' ? '#FFC107' : ckt.phase === 'B' ? '#2196F3' : '#999';
            // Collect socket points (by _circuit tag match first, then by ID fallback)
            var _cktTag = ckt.loopTag || '';
            if (!_cktTag && ckt.dbTag) {
                _cktTag = ckt.dbTag + '-' + (ckt.phase || 'R') + (ckt.phaseNo || ckt.cktNo || 1) + '-' + (ckt.totalWatts || 0) + 'W';
            }
            var pts = [];
            if (_cktTag && typeof EL_SOCKETS !== 'undefined') {
                for (var _fi = 0; _fi < EL_SOCKETS.length; _fi++) {
                    if (EL_SOCKETS[_fi]._circuit == _cktTag)
                        pts.push({ x: EL_SOCKETS[_fi].x, y: EL_SOCKETS[_fi].y });
                }
            }
            if (pts.length === 0) {
                for (var _si = 0; _si < ckt.sockets.length; _si++) {
                    var sk = _findSocket(ckt.sockets[_si]);
                    if (sk)
                        pts.push({ x: sk.x, y: sk.y });
                }
            }
            if (pts.length === 0)
                return;
            // Find DB for home run
            var _hrDb = null;
            if (ckt.dbId && typeof EL_DBS !== 'undefined') {
                for (var _di = 0; _di < EL_DBS.length; _di++) {
                    if (EL_DBS[_di].id == ckt.dbId) {
                        _hrDb = EL_DBS[_di];
                        break;
                    }
                }
            }
            var arcMidPts = [];
            if (pts.length === 1) {
                // Single socket — home run to DB only
                if (_hrDb) {
                    var _hrdx = _hrDb.x - pts[0].x, _hrdy = _hrDb.y - pts[0].y;
                    var _hrDist = Math.sqrt(_hrdx * _hrdx + _hrdy * _hrdy);
                    if (_hrDist > 5) {
                        var _hrUx = _hrdx / _hrDist, _hrUy = _hrdy / _hrDist;
                        // 1.2m dotted home run indicator
                        var _hrMaxPx = 1.2 * (typeof ppm !== 'undefined' ? ppm : 50);
                        var _hrLen = Math.min(_hrDist, _hrMaxPx);
                        // Offset start away from socket center to avoid overlap
                        var _hrOff = 8;
                        var _hrStartX = pts[0].x + _hrUx * _hrOff, _hrStartY = pts[0].y + _hrUy * _hrOff;
                        var _hrEndX = pts[0].x + _hrUx * _hrLen, _hrEndY = pts[0].y + _hrUy * _hrLen;
                        // Dashed home run line (1.2m indicator toward DB)
                        out += SVG.line(_hrStartX, _hrStartY, _hrEndX, _hrEndY, { stroke: phCol, strokeWidth: 0.35, strokeDasharray: '2 1.5', opacity: 0.85, layer: 'ELEC-HOMERUN', entityType: 'home-run', id: ckt.id });
                        // V9.26: Small clean open arrowhead (stroke only, no fill — avoids thick line appearance)
                        var _as = 0.8;
                        out += SVG.polyline([
                            [_hrEndX - _hrUx * _as * 2 + _hrUy * _as * 0.7, _hrEndY - _hrUy * _as * 2 - _hrUx * _as * 0.7],
                            [_hrEndX, _hrEndY],
                            [_hrEndX - _hrUx * _as * 2 - _hrUy * _as * 0.7, _hrEndY - _hrUy * _as * 2 + _hrUx * _as * 0.7]
                        ], { stroke: phCol, strokeWidth: 0.3, layer: 'ELEC-HOMERUN' });
                        arcMidPts.push({ x: (_hrStartX + _hrEndX) / 2, y: (_hrStartY + _hrEndY) / 2 });
                    }
                }
            }
            else {
                // Multi-socket — draw arcs between consecutive sockets
                pts.sort(function (a, b) { return a.x - b.x || (a.y - b.y); });
                for (var i = 0; i < pts.length - 1; i++) {
                    var p1 = pts[i], p2 = pts[i + 1];
                    var adx = p2.x - p1.x, ady = p2.y - p1.y;
                    var adist = Math.sqrt(adx * adx + ady * ady);
                    var amx = (p1.x + p2.x) / 2, amy = (p1.y + p2.y) / 2;
                    var arcH = Math.min(adist * 0.25, 18);
                    if (arcH < 4)
                        arcH = 4;
                    // Control point perpendicular to line direction for consistent arcs
                    var _aNx = -(ady / adist), _aNy = (adx / adist);
                    var cpx = amx + _aNx * arcH, cpy = amy + _aNy * arcH;
                    out += SVG.path('M ' + p1.x.toFixed(2) + ' ' + p1.y.toFixed(2) + ' Q ' + cpx.toFixed(2) + ' ' + cpy.toFixed(2) + ' ' + p2.x.toFixed(2) + ' ' + p2.y.toFixed(2), { stroke: phCol, strokeWidth: 0.4, layer: 'ELEC-CIRCUIT', entityType: 'circuit', id: ckt.id });
                    // Small dots at endpoints
                    out += SVG.circle(p1.x, p1.y, 0.4, { fill: phCol, noDefaultFill: true, stroke: 'none', layer: 'ELEC-CIRCUIT' });
                    out += SVG.circle(p2.x, p2.y, 0.4, { fill: phCol, noDefaultFill: true, stroke: 'none', layer: 'ELEC-CIRCUIT' });
                    arcMidPts.push({ x: 0.25 * p1.x + 0.5 * cpx + 0.25 * p2.x, y: 0.25 * p1.y + 0.5 * cpy + 0.25 * p2.y });
                }
                // Home run from nearest socket to DB
                if (_hrDb) {
                    var _closest = pts[0], _closeDist = 1e9;
                    for (var _ci = 0; _ci < pts.length; _ci++) {
                        var _cd = Math.sqrt(Math.pow(pts[_ci].x - _hrDb.x, 2) + Math.pow(pts[_ci].y - _hrDb.y, 2));
                        if (_cd < _closeDist) {
                            _closeDist = _cd;
                            _closest = pts[_ci];
                        }
                    }
                    var _hrdx2 = _hrDb.x - _closest.x, _hrdy2 = _hrDb.y - _closest.y;
                    var _hrDist2 = Math.sqrt(_hrdx2 * _hrdx2 + _hrdy2 * _hrdy2);
                    if (_hrDist2 > 5) {
                        var _hrUx2 = _hrdx2 / _hrDist2, _hrUy2 = _hrdy2 / _hrDist2;
                        // 1.2m dotted home run indicator
                        var _hrMax2 = 1.2 * (typeof ppm !== 'undefined' ? ppm : 50);
                        var _hrLen2 = Math.min(_hrDist2, _hrMax2);
                        // Offset start away from socket center
                        var _hrOff2 = 8;
                        var _hrStart2X = _closest.x + _hrUx2 * _hrOff2, _hrStart2Y = _closest.y + _hrUy2 * _hrOff2;
                        var _hrEnd2X = _closest.x + _hrUx2 * _hrLen2, _hrEnd2Y = _closest.y + _hrUy2 * _hrLen2;
                        out += SVG.line(_hrStart2X, _hrStart2Y, _hrEnd2X, _hrEnd2Y, { stroke: phCol, strokeWidth: 0.35, strokeDasharray: '2 1.5', opacity: 0.85, layer: 'ELEC-HOMERUN' });
                        // V9.26: Small clean open arrowhead (stroke only, no thick fill)
                        var _as2 = 0.8;
                        out += SVG.polyline([
                            [_hrEnd2X - _hrUx2 * _as2 * 2 + _hrUy2 * _as2 * 0.7, _hrEnd2Y - _hrUy2 * _as2 * 2 - _hrUx2 * _as2 * 0.7],
                            [_hrEnd2X, _hrEnd2Y],
                            [_hrEnd2X - _hrUx2 * _as2 * 2 - _hrUy2 * _as2 * 0.7, _hrEnd2Y - _hrUy2 * _as2 * 2 + _hrUx2 * _as2 * 0.7]
                        ], { stroke: phCol, strokeWidth: 0.3, layer: 'ELEC-HOMERUN' });
                        arcMidPts.push({ x: (_hrStart2X + _hrEnd2X) / 2, y: (_hrStart2Y + _hrEnd2Y) / 2 });
                    }
                }
            }
            // Circuit tag at arc midpoint
            var _tag = _cktTag || ckt.tag || '';
            if (_tag && arcMidPts.length > 0) {
                var mid = arcMidPts[Math.floor(arcMidPts.length / 2)];
                out += SVG.text(mid.x, mid.y - 3, _tag, { fill: phCol, fontSize: 2.5, fontWeight: 'bold', textAnchor: 'middle',
                    dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace', layer: 'ELEC-CIRCUIT-LBL' });
            }
        });
    }
    return out;
}
function _getElecSysCol(sys) {
    var colors = { power: '#F57F17', lighting: '#FBC02D', emergency: '#D50000', ems: '#E65100',
        ups: '#6A1B9A', lv: '#607D8B', fire_alarm: '#D50000', pa: '#1A237E', data: '#00838F',
        security: '#37474F', cctv: '#455A64', access: '#546E7A', bms: '#004D40' };
    return colors[sys] || '#333';
}
function _findSocket(tagOrId) {
    if (!EL_SOCKETS)
        return null;
    for (var i = 0; i < EL_SOCKETS.length; i++) {
        if (EL_SOCKETS[i].id === tagOrId || EL_SOCKETS[i].tag === tagOrId)
            return EL_SOCKETS[i];
    }
    return null;
}
// ═══════════════════════════════════════════════════════════════
// SECTION 6: HVAC ITEMS RENDERER
// ═══════════════════════════════════════════════════════════════
// ── SVG airflow arrow helpers (match canvas _drawTermArrow / _draw8RadialArrows / _draw4SideArrows) ──
function _svgTermArrow(x, y, angle, len, headSize) {
    var cos = Math.cos(angle), sin = Math.sin(angle);
    var _r = function (v) { return Math.round(v * 10000) / 10000; };
    var ex = _r(x + cos * len), ey = _r(y + sin * len);
    var out = SVG.line(_r(x), _r(y), ex, ey, { stroke: '#000', strokeWidth: 0.8 });
    // Filled arrowhead — 15° half-angle
    var ha = 15 * Math.PI / 180;
    var ax1 = _r(ex - Math.cos(angle - ha) * headSize), ay1 = _r(ey - Math.sin(angle - ha) * headSize);
    var ax2 = _r(ex - Math.cos(angle + ha) * headSize), ay2 = _r(ey - Math.sin(angle + ha) * headSize);
    out += SVG.polygon([[ex, ey], [ax1, ay1], [ax2, ay2]], { fill: '#000', noDefaultFill: true, stroke: '#000', strokeWidth: 0.3 });
    return out;
}
function _svg8RadialArrows(cx2, cy, r, inward) {
    var out = '';
    var len = r * 0.7;
    var hs = len * 0.5;
    for (var i = 0; i < 8; i++) {
        var angle = i * Math.PI / 4;
        var sx = cx2 + Math.cos(angle) * r, sy = cy + Math.sin(angle) * r;
        out += _svgTermArrow(sx, sy, inward ? angle + Math.PI : angle, len, hs);
    }
    return out;
}
function _svg4SideArrows(cx2, cy, pw, ph, inward) {
    var out = '';
    var len = Math.min(pw, ph) * 0.7;
    var hs = len * 0.5;
    if (inward) {
        out += _svgTermArrow(cx2, cy - ph, Math.PI / 2, len, hs);
        out += _svgTermArrow(cx2, cy + ph, -Math.PI / 2, len, hs);
        out += _svgTermArrow(cx2 - pw, cy, 0, len, hs);
        out += _svgTermArrow(cx2 + pw, cy, Math.PI, len, hs);
    }
    else {
        out += _svgTermArrow(cx2, cy - ph, -Math.PI / 2, len, hs);
        out += _svgTermArrow(cx2, cy + ph, Math.PI / 2, len, hs);
        out += _svgTermArrow(cx2 - pw, cy, Math.PI, len, hs);
        out += _svgTermArrow(cx2 + pw, cy, 0, len, hs);
    }
    return out;
}
function svgItem(it) {
    if (!it || it.x === undefined)
        return '';
    // Granular layer per HVAC item category
    var cat = it.cat || it.category || '';
    var lyr = 'HVAC-ITEM';
    if (cat === 'terminal' || cat === 'diffuser' || cat === 'term')
        lyr = 'HVAC-TERMINAL';
    else if (cat === 'vav' || cat === 'VAV')
        lyr = 'HVAC-VAV';
    else if (cat === 'damper' || it.tp && (it.tp.startsWith('vcd') || it.tp.startsWith('fd') || it.tp.startsWith('sd') || it.tp.startsWith('bd') || it.tp === 'nrv'))
        lyr = 'HVAC-DAMPER';
    else if (cat === 'ahu' || cat === 'fcu')
        lyr = 'HVAC-EQUIP';
    else if (cat === 'plenum')
        lyr = 'HVAC-PLENUM';
    else if (cat === 'fit' || cat === 'ashrae')
        lyr = 'HVAC-DUCT-FITTING';
    var col = COL[it.type] || COL[it.ductType] || '#2196F3';
    var out = '';
    var content = '';
    var w = mm2px(it.w || 400) / 2;
    var h = mm2px(it.h || 300) / 2;
    var ang = (it._angle || 0) * 180 / Math.PI;
    var cat = it.cat || it.category || '';
    if (cat === 'terminal' || cat === 'diffuser' || cat === 'term') {
        var tp = it.tp || '';
        // ── ROUND TERMINALS ──
        if (['rn_diff', 'jet', 'swirl', 'drum', 'am_rnd', 'am_swirl_fix', 'am_swirl_adj', 'am_drum', 'cos_rnd', 'cos_swirl', 'cos_nozzle'].indexOf(tp) >= 0
            || it.shape === 'round' || it.termType === 'roundDiffuser') {
            var r = Math.max(w, h);
            content += SVG.circle(0, 0, r, { stroke: col, strokeWidth: 0.8, fill: col + '22' });
            // Swirl diffuser — 6 arc vanes at 60° intervals
            if (tp === 'swirl' || tp === 'am_swirl_fix' || tp === 'am_swirl_adj' || tp === 'cos_swirl') {
                for (var a = 0; a < 360; a += 60) {
                    var rd = a * Math.PI / 180, rd2 = rd + 0.8, ar = r * 0.6;
                    var sx = Math.cos(rd) * ar, sy = Math.sin(rd) * ar;
                    var ex = Math.cos(rd2) * ar, ey = Math.sin(rd2) * ar;
                    content += SVG.path('M ' + sx.toFixed(2) + ' ' + sy.toFixed(2) + ' A ' + ar.toFixed(2) + ' ' + ar.toFixed(2) + ' 0 0 1 ' + ex.toFixed(2) + ' ' + ey.toFixed(2), { stroke: col, strokeWidth: 0.5 });
                }
            }
            // Jet nozzle / drum — inner concentric circle
            if (tp === 'jet' || tp === 'cos_nozzle' || tp === 'drum' || tp === 'am_drum') {
                content += SVG.circle(0, 0, r * 0.4, { stroke: col, strokeWidth: 0.4 });
            }
            // 8-direction airflow arrows
            var _isRetExh = tp.startsWith('exh_') || tp === 'dd_ret' || tp === 'disc_valve_ea';
            content += _svg8RadialArrows(0, 0, r, _isRetExh);
        }
        // ── ADJUSTABLE NOZZLE — circle + crosshair + inner circle ──
        else if (tp === 'nozzle_adj') {
            var nr = Math.max(w, h);
            content += SVG.circle(0, 0, nr, { stroke: col, strokeWidth: 0.8, fill: col + '22' });
            content += SVG.line(-nr * 0.7, 0, nr * 0.7, 0, { stroke: col, strokeWidth: 0.4 });
            content += SVG.line(0, -nr * 0.7, 0, nr * 0.7, { stroke: col, strokeWidth: 0.4 });
            content += SVG.circle(0, 0, nr * 0.35, { stroke: col, strokeWidth: 0.4 });
            content += _svg8RadialArrows(0, 0, nr, false);
        }
        // ── AIR DISC VALVE — circle + inner disc + line + SA/EA label ──
        else if (tp === 'disc_valve_sa' || tp === 'disc_valve_ea') {
            var dvR = Math.max(w, h);
            content += SVG.circle(0, 0, dvR, { stroke: col, strokeWidth: 0.8, fill: col + '22' });
            content += SVG.circle(0, 0, dvR * 0.65, { stroke: col, strokeWidth: 0.5 });
            content += SVG.line(-dvR * 0.65, 0, dvR * 0.65, 0, { stroke: col, strokeWidth: 0.6 });
            content += SVG.text(0, -dvR * 0.35, tp === 'disc_valve_sa' ? 'SA' : 'EA', { fill: col, fontSize: Math.max(dvR * 0.35, 1.5), fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'JetBrains Mono, monospace' });
            content += _svg8RadialArrows(0, 0, dvR, tp === 'disc_valve_ea');
        }
        // ── SLOT DIFFUSER — rectangle + horizontal slot lines ──
        else if (tp === 'slot' || tp.startsWith('slot_') || tp.startsWith('am_slot_') || tp === 'cos_slot') {
            content += SVG.rect(-w, -h, w * 2, h * 2, { stroke: col, strokeWidth: 0.8, fill: col + '22' });
            var _slotTp = tp.replace('am_slot_', 'slot_').replace('cos_slot', 'slot');
            var nSlots = _slotTp === 'slot' ? 2 : parseInt(_slotTp.split('_')[1]) || 2;
            for (var si = 1; si <= nSlots; si++) {
                var sy2 = -h + si * (h * 2 / (nSlots + 1));
                content += SVG.line(-w * 0.85, sy2, w * 0.85, sy2, { stroke: col, strokeWidth: 0.4 });
            }
        }
        // ── LINEAR BAR GRILLE — rectangle + 5 parallel bar lines ──
        else if (tp === 'lin_bar' || tp === 'lin_bar_150' || tp === 'lin_bar_200' || tp === 'am_lin_bar' || tp === 'am_flowbar' || tp === 'cos_lin_bar') {
            content += SVG.rect(-w, -h, w * 2, h * 2, { stroke: col, strokeWidth: 0.8, fill: col + '22' });
            for (var bi = 1; bi < 6; bi++) {
                var by = -h + bi * (h * 2 / 6);
                content += SVG.line(-w * 0.9, by, w * 0.9, by, { stroke: col, strokeWidth: 0.3 });
            }
        }
        // ── SIDE BLOW GRILLE — rectangle + diagonal vanes + 4-side outward arrows ──
        else if (tp === 'side_blow') {
            content += SVG.rect(-w, -h, w * 2, h * 2, { stroke: col, strokeWidth: 0.8, fill: col + '22' });
            for (var vi = 1; vi < 5; vi++) {
                var vx = -w + vi * (w * 2 / 5);
                content += SVG.line(vx - w * 0.15, -h * 0.85, vx + w * 0.15, h * 0.85, { stroke: col, strokeWidth: 0.3 });
            }
            content += _svg4SideArrows(0, 0, w, h, false);
        }
        // ── DD RETURN GRILLE — rectangle + grid + 4-side inward arrows ──
        else if (tp === 'dd_ret') {
            content += SVG.rect(-w, -h, w * 2, h * 2, { stroke: col, strokeWidth: 0.8, fill: col + '22' });
            for (var gi = 1; gi < 4; gi++)
                content += SVG.line(-w + gi * (w * 2 / 4), -h, -w + gi * (w * 2 / 4), h, { stroke: col, strokeWidth: 0.4 });
            for (var gj = 1; gj < 3; gj++)
                content += SVG.line(-w, -h + gj * (h * 2 / 3), w, -h + gj * (h * 2 / 3), { stroke: col, strokeWidth: 0.4 });
            content += _svg4SideArrows(0, 0, w, h, true);
        }
        // ── FLOOR GRILLE — rectangle + vertical grid lines ──
        else if (tp === 'floor_grille') {
            content += SVG.rect(-w, -h, w * 2, h * 2, { stroke: col, strokeWidth: 0.8, fill: col + '22' });
            for (var fi = 1; fi < 5; fi++)
                content += SVG.line(-w + fi * (w * 2 / 5), -h, -w + fi * (w * 2 / 5), h, { stroke: col, strokeWidth: 0.3 });
        }
        // ── EXHAUST GRILLE — rectangle + 4 horizontal OBD blades + 4-side inward arrows ──
        else if (tp === 'exh_grille_150' || tp === 'exh_grille_200') {
            content += SVG.rect(-w, -h, w * 2, h * 2, { stroke: col, strokeWidth: 0.8, fill: col + '22' });
            for (var ei = 1; ei <= 4; ei++) {
                var ey2 = -h + ei * (h * 2 / 5);
                content += SVG.line(-w * 0.9, ey2, w * 0.9, ey2, { stroke: col, strokeWidth: 0.4 });
            }
            content += _svg4SideArrows(0, 0, w, h, true);
        }
        // ── BOTTOM THROW GRILLE — rectangle + OBD blades + downward arrow ──
        else if (tp === 'btm_grille') {
            content += SVG.rect(-w, -h, w * 2, h * 2, { stroke: col, strokeWidth: 0.8, fill: col + '22' });
            for (var bti = 1; bti < 4; bti++) {
                var bty = -h + bti * (h * 2 / 4);
                content += SVG.line(-w * 0.9, bty, w * 0.9, bty, { stroke: col, strokeWidth: 0.3 });
            }
            content += SVG.line(0, -h * 0.3, 0, h * 0.7, { stroke: col, strokeWidth: 0.6 });
            content += SVG.polygon([[0, h * 0.7], [-w * 0.3, h * 0.35], [w * 0.3, h * 0.35]], { fill: col, noDefaultFill: true, stroke: 'none' });
        }
        // ── RECTANGULAR TERMINALS (sq_diff, perf, 4way, dd_grille, egg, etc.) ──
        else {
            content += SVG.rect(-w, -h, w * 2, h * 2, { stroke: col, strokeWidth: 0.8, fill: col + '22' });
            if (['sq_diff', 'perf', 'rect_diff', 'am_4way', 'am_perf', 'cos_4way', 'cos_perf'].indexOf(tp) >= 0) {
                content += SVG.line(-w, -h, w, h, { stroke: col, strokeWidth: 0.5 });
                content += SVG.line(w, -h, -w, h, { stroke: col, strokeWidth: 0.5 });
                content += _svg4SideArrows(0, 0, w, h, false);
            }
            if (['dd_grille', 'egg', 'am_dd_supply', 'am_sd_supply', 'am_egg', 'cos_dd_grille'].indexOf(tp) >= 0) {
                for (var di = 1; di < 4; di++)
                    content += SVG.line(-w + di * (w * 2 / 4), -h, -w + di * (w * 2 / 4), h, { stroke: col, strokeWidth: 0.4 });
                for (var dj = 1; dj < 3; dj++)
                    content += SVG.line(-w, -h + dj * (h * 2 / 3), w, -h + dj * (h * 2 / 3), { stroke: col, strokeWidth: 0.4 });
                content += _svg4SideArrows(0, 0, w, h, false);
            }
            if (['am_dd_return'].indexOf(tp) >= 0) {
                for (var ri = 1; ri < 4; ri++)
                    content += SVG.line(-w + ri * (w * 2 / 4), -h, -w + ri * (w * 2 / 4), h, { stroke: col, strokeWidth: 0.4 });
                for (var rj = 1; rj < 3; rj++)
                    content += SVG.line(-w, -h + rj * (h * 2 / 3), w, -h + rj * (h * 2 / 3), { stroke: col, strokeWidth: 0.4 });
                content += _svg4SideArrows(0, 0, w, h, true);
            }
        }
    }
    else if (cat === 'vav' || cat === 'VAV') {
        content += SVG.rect(-w, -h, w * 2, h * 2, { stroke: col, strokeWidth: 0.8, fill: col + '15' });
        content += SVG.text(0, 0, 'VAV', { fill: col, fontSize: 4, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'Outfit, sans-serif' });
    }
    else if (cat === 'damper' || it.subType === 'vcd' || it.subType === 'fireDamper') {
        content += SVG.rect(-w, -h * 0.4, w * 2, h * 0.8, { stroke: col, strokeWidth: 0.8, fill: col + '22' });
        content += SVG.line(-w, 0, w, 0, { stroke: col, strokeWidth: 0.5 });
        var label = it.subType === 'fireDamper' ? 'FD' : it.subType === 'smokeDamper' ? 'SD' : 'VCD';
        content += SVG.text(0, 0, label, { fill: col, fontSize: 3, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'sans-serif' });
    }
    else if (cat === 'ahu' || cat === 'fcu') {
        content += SVG.rect(-w, -h, w * 2, h * 2, { stroke: col, strokeWidth: 1, fill: col + '15' });
        content += SVG.text(0, 0, cat.toUpperCase(), { fill: col, fontSize: 5, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'Outfit, sans-serif' });
    }
    else if (cat === 'plenum') {
        content += SVG.rect(-w, -h, w * 2, h * 2, { stroke: col, strokeWidth: 0.8, fill: col + '11', strokeDasharray: '4 2' });
        content += SVG.text(0, 0, 'PLENUM', { fill: col, fontSize: 3.5, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'Outfit, sans-serif' });
    }
    else {
        // Generic item
        content += SVG.rect(-w, -h, w * 2, h * 2, { stroke: col, strokeWidth: 0.8, fill: col + '15' });
    }
    // Tag + Size + CFM labels — suppress for duct fittings
    var _isFitting = ['elbow', 'taper', 'tee_rect', 'tee_rnd', 'reducer', 'offset', 'cap', 'wye', 'cross'].indexOf(it.tp) >= 0;
    if (!_isFitting && (cat === 'terminal' || cat === 'diffuser' || cat === 'term')) {
        var _lblY = Math.max(w, h) + 2;
        if (it.tag)
            content += SVG.text(0, _lblY, it.tag, { fill: col, fontSize: 3, fontWeight: 'bold', textAnchor: 'middle',
                dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
        var _szTxt = '';
        var _neckSz = it.conn || 0;
        var tp2 = it.tp || '';
        if (['rn_diff', 'jet', 'swirl', 'drum', 'disc_valve_sa', 'disc_valve_ea', 'nozzle_adj',
            'am_rnd', 'am_swirl_fix', 'am_swirl_adj', 'am_drum', 'cos_rnd', 'cos_swirl', 'cos_nozzle'].indexOf(tp2) >= 0) {
            _szTxt = 'OS \u00D8' + (it.dia || it.w);
            if (_neckSz > 0 && _neckSz !== (it.dia || it.w))
                _szTxt += ' NS' + _neckSz;
        }
        else {
            _szTxt = 'OS ' + (it.w || '') + (it.h ? '\u00D7' + it.h : '');
            if (_neckSz > 0)
                _szTxt += ' NS' + _neckSz;
        }
        if (it.cfm)
            _szTxt += ' ' + it.cfm + 'CFM';
        if (_szTxt)
            content += SVG.text(0, _lblY + (it.tag ? 4 : 0), _szTxt, { fill: '#444', fontSize: 2.5, fontWeight: 'bold', textAnchor: 'middle',
                dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
    }
    else if (it.tag && !_isFitting) {
        content += SVG.text(0, -h - 3, it.tag, { fill: col, fontSize: 3, fontWeight: 'bold', textAnchor: 'middle',
            dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
    }
    out += SVG.group(content, { transform: 'translate(' + it.x.toFixed(2) + ',' + it.y.toFixed(2) + ')' + (ang ? ' rotate(' + ang.toFixed(1) + ')' : ''),
        layer: lyr, entityType: 'hvac-item', id: it.id });
    return out;
}
function svgVrfItems() {
    if (typeof VRF_UNITS === 'undefined' || !VRF_UNITS)
        return '';
    var out = '';
    VRF_UNITS.forEach(function (it) {
        if (!it || it.x === undefined)
            return;
        var lyr = 'HVAC-VRF';
        var col = '#4A148C';
        var w = mm2px(it.w || 600) / 2;
        var h = mm2px(it.h || 400) / 2;
        var ang = (it._angle || 0) * 180 / Math.PI;
        var content = '';
        if (it.unitType === 'ODU') {
            // Outdoor unit: rectangle + fan circles
            content += SVG.rect(-w, -h, w * 2, h * 2, { stroke: col, strokeWidth: 1, fill: col + '15' });
            content += SVG.rect(-w + 1.5, -h + 1.5, w * 2 - 3, h * 2 - 3, { stroke: col, strokeWidth: 0.5 });
            // Fan
            content += SVG.circle(0, -h * 0.3, w * 0.35, { stroke: col, strokeWidth: 0.6 });
            content += SVG.circle(0, -h * 0.3, w * 0.15, { stroke: col, strokeWidth: 0.3, fill: col + '22' });
            content += SVG.text(0, h * 0.4, 'ODU', { fill: col, fontSize: 3.5, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'sans-serif' });
        }
        else {
            // Indoor unit
            content += SVG.rect(-w, -h, w * 2, h * 2, { stroke: col, strokeWidth: 0.8, fill: '#E1BEE7' + '55' });
            var iduType = it.iduType || '4way';
            if (iduType === '4way' || iduType === '4wayCassette') {
                content += SVG.line(-w, -h, w, h, { stroke: col, strokeWidth: 0.4, opacity: 0.5 });
                content += SVG.line(w, -h, -w, h, { stroke: col, strokeWidth: 0.4, opacity: 0.5 });
            }
            else if (iduType === 'hiWall') {
                content += SVG.line(-w, -h + 2, w, -h + 2, { stroke: col, strokeWidth: 1.2 });
                // Louver lines
                for (var i = 0; i < 3; i++) {
                    var yy = -h * 0.2 + i * h * 0.4;
                    content += SVG.line(-w * 0.6, yy, w * 0.6, yy, { stroke: col, strokeWidth: 0.3 });
                }
            }
            content += SVG.text(0, 0, it.model || 'IDU', { fill: col, fontSize: 3, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'sans-serif' });
        }
        // Tag
        if (it.tag)
            content += SVG.text(0, -h - 3, it.tag, { fill: col, fontSize: 2.5, fontWeight: 'bold', textAnchor: 'middle',
                dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
        out += SVG.group(content, { transform: 'translate(' + it.x.toFixed(2) + ',' + it.y.toFixed(2) + ')' + (ang ? ' rotate(' + ang.toFixed(1) + ')' : ''),
            layer: lyr, entityType: 'vrf-unit', id: it.id });
    });
    return out;
}
// ═══════════════════════════════════════════════════════════════
// SECTION 7: LV/FAS, GAS/VESDA RENDERER
// ═══════════════════════════════════════════════════════════════
function svgLVDevices() {
    if (typeof LV_DEVICES === 'undefined' || !LV_DEVICES)
        return '';
    var out = '';
    // Get device info from LV_DEVICE_DB for proper sizing
    var devDB = typeof LV_DEVICE_DB !== 'undefined' ? LV_DEVICE_DB : null;
    LV_DEVICES.forEach(function (dev) {
        if (!dev || dev.x === undefined)
            return;
        if (_hiddenSets && _hiddenSets.lvDevices && _hiddenSets.lvDevices.has(dev.id))
            return;
        var info = devDB ? devDB[dev.devType] : null;
        var isPanel = info && info.subcat === 'Panel';
        var isDetector = info && info.subcat === 'Detector';
        var isMCP = info && (info.subcat === 'Manual' || (dev.devType || '').indexOf('MCP') >= 0);
        var isSounder = info && (info.subcat === 'Sounder' || (dev.devType || '').indexOf('SOUNDER') >= 0 || (dev.devType || '').indexOf('STROBE') >= 0);
        // Physical size from plan dims → mm2px
        var planW = info && info.plan ? info.plan.w : 14;
        var planH = info && info.plan ? info.plan.h : 14;
        // Convert plan units to physical: plan 14 ≈ 100mm detector
        var sz = mm2px(planW * 7);
        if (sz < 2)
            sz = 2;
        var szH = mm2px(planH * 7);
        if (szH < 2)
            szH = 2;
        var col = '#D50000';
        var content = '';
        var dt = dev.devType || 'SD';
        var lw = 0.3;
        if (isPanel) {
            // ── PANEL: Rectangle with internal details ──
            col = info && info.col ? info.col : '#B71C1C';
            var pw = sz, ph = szH;
            content += SVG.rect(-pw / 2, -ph / 2, pw, ph, { stroke: col, strokeWidth: lw * 1.5, fill: '#FAFAFA' });
            // Inner border
            content += SVG.rect(-pw / 2 + pw * 0.08, -ph / 2 + ph * 0.08, pw * 0.84, ph * 0.84, { stroke: col, strokeWidth: lw, fill: 'none' });
            // Display area
            content += SVG.rect(-pw * 0.3, -ph * 0.25, pw * 0.6, ph * 0.2, { stroke: col, strokeWidth: lw * 0.7, fill: '#E8EAF6' });
            // LED indicators
            var ledY = ph * 0.15;
            content += SVG.circle(-pw * 0.2, ledY, pw * 0.04, { fill: '#4CAF50', noDefaultFill: true, stroke: 'none' });
            content += SVG.circle(0, ledY, pw * 0.04, { fill: '#F44336', noDefaultFill: true, stroke: 'none' });
            content += SVG.circle(pw * 0.2, ledY, pw * 0.04, { fill: '#FFC107', noDefaultFill: true, stroke: 'none' });
            // Label
            var panelName = info ? info.name.split(' ')[0] : 'FACP';
            content += SVG.text(0, -ph * 0.05, panelName, { fill: col, fontSize: Math.max(pw * 0.15, 1.5), fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'sans-serif' });
            if (dev.tag)
                content += SVG.text(0, ph / 2 + 2, dev.tag, { fill: col, fontSize: 2, textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
        }
        else if (isDetector) {
            // ── DETECTOR: Circle with mesh pattern ──
            var r = sz / 2;
            var isHeat = (dt.indexOf('HD') >= 0 || dt.indexOf('heat') >= 0 || dt.indexOf('FT') >= 0 || dt.indexOf('ROR') >= 0);
            var isMulti = (dt.indexOf('MULTI') >= 0 || dt.indexOf('multi') >= 0);
            if (isHeat) {
                col = '#FF6F00';
            }
            else if (isMulti) {
                col = '#7B1FA2';
            }
            else {
                col = '#D50000';
            }
            // Outer body
            content += SVG.circle(0, 0, r, { stroke: col, strokeWidth: lw, fill: '#fff' });
            // Inner rim
            content += SVG.circle(0, 0, r * 0.85, { stroke: col, strokeWidth: lw * 0.7, fill: 'none' });
            // Mesh pattern (radial slots)
            for (var mi = 0; mi < 8; mi++) {
                var ma = mi * Math.PI / 4;
                var ix = Math.cos(ma) * r * 0.4, iy = Math.sin(ma) * r * 0.4;
                var ox = Math.cos(ma) * r * 0.7, oy = Math.sin(ma) * r * 0.7;
                content += SVG.line(ix, iy, ox, oy, { stroke: col, strokeWidth: lw * 0.5 });
            }
            // Center LED
            var ledCol = isHeat ? '#FF8F00' : '#D50000';
            content += SVG.circle(0, 0, r * 0.12, { fill: ledCol, noDefaultFill: true, stroke: 'none' });
            // Abbreviation
            var abbr = isMulti ? 'M' : isHeat ? 'H' : 'S';
            content += SVG.text(r * 0.5, -r * 0.5, abbr, { fill: col, fontSize: Math.max(r * 0.4, 1), fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'sans-serif' });
            if (dev.tag)
                content += SVG.text(0, r + 2, dev.tag, { fill: col, fontSize: 1.8, textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
        }
        else if (isMCP) {
            // ── MCP: Red square with break glass pattern ──
            var ms = sz / 2;
            content += SVG.rect(-ms, -ms, ms * 2, ms * 2, { stroke: '#D50000', strokeWidth: lw * 1.5, fill: '#FFCDD2' });
            // Break glass cross
            content += SVG.line(-ms * 0.6, -ms * 0.6, ms * 0.6, ms * 0.6, { stroke: '#D50000', strokeWidth: lw });
            content += SVG.line(ms * 0.6, -ms * 0.6, -ms * 0.6, ms * 0.6, { stroke: '#D50000', strokeWidth: lw });
            content += SVG.text(0, 0.3, 'MCP', { fill: '#D50000', fontSize: Math.max(ms * 0.6, 1.2), fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'sans-serif' });
            if (dev.tag)
                content += SVG.text(0, ms + 2, dev.tag, { fill: '#D50000', fontSize: 1.8, textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
        }
        else if (isSounder) {
            // ── SOUNDER: Circle with sound waves ──
            var sr = sz / 2;
            content += SVG.circle(0, 0, sr, { stroke: '#D50000', strokeWidth: lw, fill: '#FFCDD2' });
            // Sound wave arcs
            for (var wi = 1; wi <= 2; wi++) {
                var wr = sr * (0.5 + wi * 0.25);
                content += SVG.path('M ' + (-wr * 0.5).toFixed(2) + ' ' + (-wr * 0.7).toFixed(2) + ' A ' + wr.toFixed(2) + ' ' + wr.toFixed(2) + ' 0 0 1 ' + (-wr * 0.5).toFixed(2) + ' ' + (wr * 0.7).toFixed(2), { stroke: '#D50000', strokeWidth: lw * 0.7 });
            }
            if (dev.tag)
                content += SVG.text(0, sr + 2, dev.tag, { fill: '#D50000', fontSize: 1.8, textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
        }
        else {
            // ── GENERIC: Small circle with abbreviation ──
            var gr = sz / 2;
            var gCol = info && info.col ? info.col : '#607D8B';
            content += SVG.circle(0, 0, gr, { stroke: gCol, strokeWidth: lw, fill: '#ECEFF1' });
            content += SVG.text(0, 0.3, (dt || '').substring(0, 3), { fill: gCol, fontSize: Math.max(gr * 0.5, 1.2), fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'sans-serif' });
            if (dev.tag)
                content += SVG.text(0, gr + 2, dev.tag, { fill: gCol, fontSize: 1.8, textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
        }
        var rotStr = dev._angle ? (' rotate(' + (dev._angle * 180 / Math.PI).toFixed(1) + ')') : '';
        out += SVG.group(content, { transform: 'translate(' + dev.x.toFixed(2) + ',' + dev.y.toFixed(2) + ')' + rotStr,
            layer: 'FAS', entityType: 'lv-device', id: dev.id });
    });
    // ── LV LOOP WIRES ──
    if (typeof LV_LOOPS !== 'undefined' && LV_LOOPS && LV_LOOPS.length > 0) {
        LV_LOOPS.forEach(function (loop) {
            if (!loop || !loop.devices || loop.devices.length < 1)
                return;
            var pts = [];
            // Panel first
            if (loop.panelId) {
                var panel = null;
                for (var pi = 0; pi < LV_DEVICES.length; pi++) {
                    if (LV_DEVICES[pi].id === loop.panelId) {
                        panel = LV_DEVICES[pi];
                        break;
                    }
                }
                if (panel)
                    pts.push({ x: panel.x, y: panel.y });
            }
            // Then devices in order
            loop.devices.forEach(function (did) {
                for (var di = 0; di < LV_DEVICES.length; di++) {
                    if (LV_DEVICES[di].id === did) {
                        pts.push({ x: LV_DEVICES[di].x, y: LV_DEVICES[di].y });
                        break;
                    }
                }
            });
            if (pts.length < 2)
                return;
            var loopCol = loop.color || '#D50000';
            var ws = loop._wireStyle || 'arc';
            if (ws === 'arc') {
                for (var li = 0; li < pts.length - 1; li++) {
                    var lp1 = pts[li], lp2 = pts[li + 1];
                    var ldx = lp2.x - lp1.x, ldy = lp2.y - lp1.y;
                    var ldist = Math.sqrt(ldx * ldx + ldy * ldy);
                    if (ldist < 2)
                        continue;
                    var lmx = (lp1.x + lp2.x) / 2, lmy = (lp1.y + lp2.y) / 2;
                    var lArcH = Math.min(ldist * 0.2, 10);
                    if (lArcH < 2)
                        lArcH = 2;
                    // Perpendicular offset for arc control point
                    var lnx = -ldy / ldist, lny = ldx / ldist;
                    var lcpx = lmx + lnx * lArcH, lcpy = lmy + lny * lArcH;
                    out += SVG.path('M ' + lp1.x.toFixed(2) + ' ' + lp1.y.toFixed(2) + ' Q ' + lcpx.toFixed(2) + ' ' + lcpy.toFixed(2) + ' ' + lp2.x.toFixed(2) + ' ' + lp2.y.toFixed(2), { stroke: loopCol, strokeWidth: 0.25, strokeDasharray: '2 1.5', opacity: 0.6, layer: 'FAS-LOOP' });
                }
            }
            else {
                // Straight lines
                for (var li2 = 0; li2 < pts.length - 1; li2++) {
                    out += SVG.line(pts[li2].x, pts[li2].y, pts[li2 + 1].x, pts[li2 + 1].y, { stroke: loopCol, strokeWidth: 0.25, strokeDasharray: '2 1.5', opacity: 0.6, layer: 'FAS-LOOP' });
                }
            }
            // Loop tag at midpoint
            if (loop.tag && pts.length >= 2) {
                var tmid = Math.floor(pts.length / 2);
                var tmx = (pts[tmid - 1].x + pts[tmid].x) / 2, tmy = (pts[tmid - 1].y + pts[tmid].y) / 2;
                out += SVG.text(tmx, tmy - 3, loop.tag, { fill: loopCol, fontSize: 2, fontWeight: 'bold', textAnchor: 'middle',
                    dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace', layer: 'FAS-LOOP-LBL' });
            }
        });
    }
    return out;
}
function svgGasVesda() {
    var out = '';
    // Gas pipes
    if (typeof GAS_PIPES !== 'undefined' && GAS_PIPES) {
        GAS_PIPES.forEach(function (gp) {
            if (!gp || !gp.start || !gp.end)
                return;
            var col = gp.color || '#FF6F00';
            out += SVG.line(gp.start.x, gp.start.y, gp.end.x, gp.end.y, { stroke: col, strokeWidth: 1.2, layer: 'GAS', entityType: 'gas-pipe', id: gp.id });
            // Label
            if (gp.tag) {
                var mx = (gp.start.x + gp.end.x) / 2, my = (gp.start.y + gp.end.y) / 2;
                out += SVG.text(mx, my - 3, gp.tag, { fill: col, fontSize: 3, textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace', layer: 'GAS-LBL' });
            }
        });
    }
    // VESDA conduits
    if (typeof VESDA_CONDUITS !== 'undefined' && VESDA_CONDUITS) {
        VESDA_CONDUITS.forEach(function (vc) {
            if (!vc || !vc.start || !vc.end)
                return;
            var col = '#D50000';
            out += SVG.line(vc.start.x, vc.start.y, vc.end.x, vc.end.y, { stroke: col, strokeWidth: 0.8, layer: 'VESDA', entityType: 'vesda-conduit', id: vc.id });
        });
    }
    return out;
}
// ═══════════════════════════════════════════════════════════════
// SECTION 8: ARCHITECTURE RENDERER
// ═══════════════════════════════════════════════════════════════
function svgArchElements() {
    var out = '';
    // Walls
    if (typeof ARCH_WALLS !== 'undefined' && ARCH_WALLS) {
        ARCH_WALLS.forEach(function (w) {
            if (!w || !w.p1 || !w.p2)
                return;
            var dx = w.p2.x - w.p1.x, dy = w.p2.y - w.p1.y, len = Math.sqrt(dx * dx + dy * dy);
            if (len < 2)
                return;
            var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
            var hw = (w.thickness || 230) / 2000 * ppm;
            var col = w.color || '#37474F';
            // Filled wall body
            var pts = [
                [w.p1.x + nx * hw, w.p1.y + ny * hw], [w.p2.x + nx * hw, w.p2.y + ny * hw],
                [w.p2.x - nx * hw, w.p2.y - ny * hw], [w.p1.x - nx * hw, w.p1.y - ny * hw]
            ];
            out += SVG.polygon(pts, { stroke: col, strokeWidth: 0.5, fill: col + '33', layer: 'ARCH-WALL', entityType: 'wall', id: w.id });
        });
    }
    // Doors
    if (typeof ARCH_DOORS !== 'undefined' && ARCH_DOORS) {
        ARCH_DOORS.forEach(function (d) {
            if (!d || d.x === undefined)
                return;
            var sz = mm2px(d.width || 900) / 2;
            var content = '';
            content += SVG.path('M ' + (-sz) + ' 0 A ' + sz + ' ' + sz + ' 0 0 1 0 ' + (-sz), { stroke: '#5D4037', strokeWidth: 0.6 });
            content += SVG.line(-sz, 0, 0, 0, { stroke: '#5D4037', strokeWidth: 0.8 });
            content += SVG.line(0, 0, 0, -sz, { stroke: '#5D4037', strokeWidth: 0.8 });
            out += SVG.group(content, { transform: 'translate(' + d.x.toFixed(2) + ',' + d.y.toFixed(2) + ')' + (d.angle ? ' rotate(' + (d.angle * 180 / Math.PI).toFixed(1) + ')' : ''),
                layer: 'ARCH-DOOR', entityType: 'door', id: d.id });
        });
    }
    // Windows
    if (typeof ARCH_WINDOWS !== 'undefined' && ARCH_WINDOWS) {
        ARCH_WINDOWS.forEach(function (w) {
            if (!w || w.x === undefined)
                return;
            var sz = mm2px(w.width || 1200) / 2;
            var content = '';
            content += SVG.line(-sz, 0, sz, 0, { stroke: '#0277BD', strokeWidth: 1.5 });
            content += SVG.line(-sz, -2, sz, -2, { stroke: '#0277BD', strokeWidth: 0.5 });
            content += SVG.line(-sz, 2, sz, 2, { stroke: '#0277BD', strokeWidth: 0.5 });
            out += SVG.group(content, { transform: 'translate(' + w.x.toFixed(2) + ',' + w.y.toFixed(2) + ')' + (w.angle ? ' rotate(' + (w.angle * 180 / Math.PI).toFixed(1) + ')' : ''),
                layer: 'ARCH-WINDOW', entityType: 'window', id: w.id });
        });
    }
    // Stairs
    if (typeof ARCH_STAIRS !== 'undefined' && ARCH_STAIRS) {
        ARCH_STAIRS.forEach(function (s) {
            if (!s || s.x === undefined)
                return;
            var w = mm2px(s.w || 2000) / 2, h = mm2px(s.h || 3000) / 2;
            var content = '';
            content += SVG.rect(-w, -h, w * 2, h * 2, { stroke: '#795548', strokeWidth: 0.8, fill: 'none' });
            // Tread lines
            var treads = s.treads || 10;
            for (var i = 1; i < treads; i++) {
                var yy = -h + i * (h * 2 / treads);
                content += SVG.line(-w, yy, w, yy, { stroke: '#795548', strokeWidth: 0.3 });
            }
            // Arrow
            content += SVG.line(0, -h * 0.8, 0, h * 0.8, { stroke: '#795548', strokeWidth: 0.5 });
            content += SVG.polygon([[0, -h * 0.8], [-3, -h * 0.6], [3, -h * 0.6]], { fill: '#795548' });
            out += SVG.group(content, { transform: 'translate(' + s.x.toFixed(2) + ',' + s.y.toFixed(2) + ')',
                layer: 'ARCH-STAIR', entityType: 'stair', id: s.id });
        });
    }
    // False ceilings
    if (typeof ARCH_FALSECEILS !== 'undefined' && ARCH_FALSECEILS) {
        ARCH_FALSECEILS.forEach(function (fc) {
            if (!fc || !fc.areaRef || !fc.areaRef.pts || fc.areaRef.pts.length < 3)
                return;
            var pts = fc.areaRef.pts.map(function (pt) { return [pt.x, pt.y]; });
            out += SVG.polygon(pts, { stroke: '#00BCD4', strokeWidth: 0.6, strokeDasharray: '6 3', fill: 'rgba(0,188,212,0.05)',
                layer: 'ARCH-FC', entityType: 'false-ceiling', id: fc.id });
            // Label at centroid
            var cx2 = 0, cy2 = 0;
            pts.forEach(function (p) { cx2 += p[0]; cy2 += p[1]; });
            cx2 /= pts.length;
            cy2 /= pts.length;
            out += SVG.text(cx2, cy2, fc.type || 'FC', { fill: '#00838F', fontSize: 3.5, textAnchor: 'middle', dominantBaseline: 'middle',
                fontFamily: 'JetBrains Mono, monospace', layer: 'ARCH-FC-LBL' });
        });
    }
    return out;
}
// ═══════════════════════════════════════════════════════════════
// SECTION 9: ANNOTATIONS, DIMENSIONS, REFERENCE LINES
// ═══════════════════════════════════════════════════════════════
function svgAnnotations() {
    var out = '';
    // Text objects (TX[])
    if (typeof TX !== 'undefined' && TX) {
        TX.forEach(function (t) {
            if (!t || (_hiddenSets && _hiddenSets.texts && _hiddenSets.texts.has(t.id)))
                return;
            var lines = t.text.split('\n');
            var maxW = lines.reduce(function (mx, l) { return Math.max(mx, l.length * t.size * 0.55); }, 0);
            var totalH = lines.length * t.size * 1.3;
            var pad = t.box ? t.box.pad || 8 : 0;
            var bx = t.x - pad, by = t.y - pad, bw = maxW + pad * 2, bh = totalH + pad * 2;
            var content = '';
            // Leader line
            if (t.anchor) {
                var ax = t.anchor.x, ay = t.anchor.y;
                var boxCX = bx + bw / 2, boxCY = by + bh / 2;
                var dxL = boxCX - ax, dyL = boxCY - ay;
                var leX, leY;
                if (Math.abs(dxL) > Math.abs(dyL)) {
                    leX = dxL > 0 ? bx : bx + bw;
                    leY = boxCY;
                }
                else {
                    leY = dyL > 0 ? by : by + bh;
                    leX = boxCX;
                }
                content += SVG.line(ax, ay, leX, leY, { stroke: t.box && t.box.border ? t.box.border : '#333', strokeWidth: 1.2, layer: 'ANNO-LEADER' });
                // Arrowhead
                var arwAngle = Math.atan2(leY - ay, leX - ax);
                var arwLen = 10;
                var halfA = 15 * Math.PI / 180;
                var p1x = ax + arwLen * Math.cos(arwAngle - halfA), p1y = ay + arwLen * Math.sin(arwAngle - halfA);
                var p2x = ax + arwLen * 0.7 * Math.cos(arwAngle), p2y = ay + arwLen * 0.7 * Math.sin(arwAngle);
                var p3x = ax + arwLen * Math.cos(arwAngle + halfA), p3y = ay + arwLen * Math.sin(arwAngle + halfA);
                content += SVG.polygon([[ax, ay], [p1x, p1y], [p2x, p2y], [p3x, p3y]], { fill: t.box && t.box.border ? t.box.border : '#333', layer: 'ANNO-LEADER' });
                content += SVG.circle(ax, ay, 2.5, { fill: t.box && t.box.border ? t.box.border : '#333', layer: 'ANNO-LEADER' });
            }
            // Box
            if (t.box && t.box.style !== 'none') {
                var bFill = t.box.fill || '#ffffff';
                var bStroke = t.box.border || '#333333';
                var bWid = t.box.bw || 1.5;
                var opac = (t.box.opacity || 100) / 100;
                if (t.box.style === 'rounded') {
                    var rad = t.box.radius || 8;
                    content += SVG.rect(bx, by, bw, bh, { fill: bFill, stroke: bStroke, strokeWidth: bWid, rx: rad, ry: rad, opacity: opac, layer: 'ANNO-BOX' });
                }
                else if (t.box.style === 'rect') {
                    content += SVG.rect(bx, by, bw, bh, { fill: bFill, stroke: bStroke, strokeWidth: bWid, opacity: opac, layer: 'ANNO-BOX' });
                }
                else if (t.box.style === 'pill') {
                    content += SVG.rect(bx, by, bw, bh, { fill: bFill, stroke: bStroke, strokeWidth: bWid, rx: bh / 2, ry: bh / 2, opacity: opac, layer: 'ANNO-BOX' });
                }
                else {
                    content += SVG.rect(bx, by, bw, bh, { fill: bFill, stroke: bStroke, strokeWidth: bWid, opacity: opac, layer: 'ANNO-BOX' });
                }
            }
            // Text lines
            lines.forEach(function (line, i) {
                content += SVG.text(t.x, t.y + i * (t.size * 1.3) + t.size * 0.8, line, { fill: t.color || '#000', fontSize: t.size,
                    fontWeight: t.style && t.style.indexOf('bold') >= 0 ? 'bold' : null,
                    fontStyle: t.style && t.style.indexOf('italic') >= 0 ? 'italic' : null,
                    fontFamily: t.font || 'Outfit, sans-serif', textAnchor: 'start', dominantBaseline: 'auto', layer: 'ANNO-TEXT' });
            });
            out += content;
        });
    }
    return out;
}
function svgMeasurements() {
    var out = '';
    if (typeof MEAS === 'undefined' || !MEAS)
        return '';
    MEAS.forEach(function (m) {
        if (!m || !m.p1 || !m.p2)
            return;
        var dx = m.p2.x - m.p1.x, dy = m.p2.y - m.p1.y, len = Math.sqrt(dx * dx + dy * dy);
        if (len < 2)
            return;
        var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
        var off = 6;
        var col = '#2E7D32';
        // Tick marks
        out += SVG.line(m.p1.x + nx * off, m.p1.y + ny * off, m.p1.x - nx * off, m.p1.y - ny * off, { stroke: '#1B5E20', strokeWidth: 1.2, layer: 'DIM' });
        out += SVG.line(m.p2.x + nx * off, m.p2.y + ny * off, m.p2.x - nx * off, m.p2.y - ny * off, { stroke: '#1B5E20', strokeWidth: 1.2, layer: 'DIM' });
        // Main line
        out += SVG.line(m.p1.x, m.p1.y, m.p2.x, m.p2.y, { stroke: col, strokeWidth: 1.5, layer: 'DIM', entityType: 'dimension', id: m.id });
        // Arrow heads
        var aw = 5, ah = 3;
        out += SVG.polygon([[m.p2.x, m.p2.y], [m.p2.x - ux * aw + nx * ah, m.p2.y - uy * aw + ny * ah], [m.p2.x - ux * aw - nx * ah, m.p2.y - uy * aw - ny * ah]], { fill: col, layer: 'DIM' });
        out += SVG.polygon([[m.p1.x, m.p1.y], [m.p1.x + ux * aw + nx * ah, m.p1.y + uy * aw + ny * ah], [m.p1.x + ux * aw - nx * ah, m.p1.y + uy * aw - ny * ah]], { fill: col, layer: 'DIM' });
        // Endpoint dots
        out += SVG.circle(m.p1.x, m.p1.y, 3, { fill: col, layer: 'DIM' });
        out += SVG.circle(m.p2.x, m.p2.y, 3, { fill: col, layer: 'DIM' });
        // Dimension text
        var liveD = px2m(len);
        var liveMM = liveD * 1000;
        var dtxt = liveD >= 1 ? liveD.toFixed(2) + 'm' : Math.round(liveMM) + 'mm';
        var mx2 = (m.p1.x + m.p2.x) / 2 + nx * 10, my2 = (m.p1.y + m.p2.y) / 2 + ny * 10;
        var tw = dtxt.length * 4 + 3, th = 5.5;
        out += SVG.rect(mx2 - tw / 2, my2 - th / 2, tw, th, { fill: 'rgba(255,255,255,0.92)', stroke: col, strokeWidth: 0.4, layer: 'DIM-LBL' });
        out += SVG.text(mx2, my2, dtxt, { fill: '#1B5E20', fontSize: 4, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'JetBrains Mono, monospace', layer: 'DIM-LBL' });
    });
    return out;
}
function svgRefLines() {
    var out = '';
    if (typeof REF_LINES === 'undefined' || !REF_LINES)
        return '';
    REF_LINES.forEach(function (rl) {
        if (!rl || !rl.p1 || !rl.p2)
            return;
        var dx = rl.p2.x - rl.p1.x, dy = rl.p2.y - rl.p1.y, len = Math.sqrt(dx * dx + dy * dy);
        if (len < 1)
            return;
        var col = rl.color || '#9C27B0';
        var lw = rl.width || 1.5;
        var dashStr = null;
        if (rl.dash === 'dashed')
            dashStr = '8 4';
        else if (rl.dash === 'dotted')
            dashStr = '2 3';
        else if (rl.dash === 'dashdot')
            dashStr = '8 3 2 3';
        out += SVG.line(rl.p1.x, rl.p1.y, rl.p2.x, rl.p2.y, { stroke: col, strokeWidth: lw, strokeDasharray: dashStr, layer: 'REF', entityType: 'ref-line', id: rl.id });
        // Endpoint diamonds
        var emSz = 3.5;
        [rl.p1, rl.p2].forEach(function (pt) {
            out += SVG.polygon([[pt.x, pt.y - emSz], [pt.x + emSz, pt.y], [pt.x, pt.y + emSz], [pt.x - emSz, pt.y]], { fill: col, layer: 'REF' });
        });
        // Label
        if (rl.label || rl.tag) {
            var lbl = rl.label || rl.tag;
            var mx = (rl.p1.x + rl.p2.x) / 2, my = (rl.p1.y + rl.p2.y) / 2;
            var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
            var lx = mx + nx * 10, ly = my + ny * 10;
            var tw = lbl.length * 4 + 6, th = 7;
            out += SVG.rect(lx - tw / 2, ly - th / 2, tw, th, { fill: 'rgba(255,255,255,0.9)', stroke: col, strokeWidth: 0.4, layer: 'REF-LBL' });
            out += SVG.text(lx, ly, lbl, { fill: col, fontSize: 4, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'JetBrains Mono, monospace', layer: 'REF-LBL' });
        }
    });
    return out;
}
function svgAreas() {
    var out = '';
    if (typeof AREAS === 'undefined' || !AREAS)
        return '';
    AREAS.forEach(function (a) {
        if (!a || !a.pts || a.pts.length < 2)
            return;
        var col = a.col || '#00695C';
        if (a.type === 'rect' || a.type === 'poly') {
            var pts = a.pts.map(function (pt) { return [pt.x, pt.y]; });
            var liveM2 = typeof calcPolyArea === 'function' ? calcPolyArea(a.pts) / (ppm * ppm) : 0;
            out += SVG.polygon(pts, { stroke: col, strokeWidth: 1, fill: col + '11', layer: 'AREA', entityType: 'area', id: a.id });
            // Centroid label
            var cx2 = 0, cy2 = 0;
            pts.forEach(function (p) { cx2 += p[0]; cy2 += p[1]; });
            cx2 /= pts.length;
            cy2 /= pts.length;
            out += SVG.text(cx2, cy2, liveM2.toFixed(2) + ' m²', { fill: col, fontSize: 4, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'JetBrains Mono, monospace', layer: 'AREA-LBL' });
            if (a.name)
                out += SVG.text(cx2, cy2 - 6, a.name, { fill: col, fontSize: 3.5, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'Outfit, sans-serif', layer: 'AREA-LBL' });
        }
        else if (a.type === 'wall' || a.type === 'glazing') {
            var dashStr = a.type === 'glazing' ? '6 3' : null;
            out += SVG.line(a.pts[0].x, a.pts[0].y, a.pts[1].x, a.pts[1].y, { stroke: col, strokeWidth: a.type === 'wall' ? 1.5 : 1.2, strokeDasharray: dashStr, layer: 'AREA', entityType: 'area-line', id: a.id });
        }
    });
    return out;
}
function svgZones() {
    var out = '';
    if (typeof ZONES === 'undefined' || !ZONES)
        return '';
    var zoneStrokeColors = typeof window.zoneStrokeColors !== 'undefined' ? window.zoneStrokeColors : ['#E91E63', '#FF9800', '#4CAF50', '#2196F3', '#9C27B0'];
    var zoneColors = typeof window.zoneColors !== 'undefined' ? window.zoneColors : ['rgba(233,30,99,0.1)', 'rgba(255,152,0,0.1)', 'rgba(76,175,80,0.1)', 'rgba(33,150,243,0.1)', 'rgba(156,39,176,0.1)'];
    ZONES.forEach(function (z, zi) {
        if (!z || !z.pts || z.pts.length < 3)
            return;
        var col = zoneStrokeColors[zi % zoneStrokeColors.length];
        var fill = zoneColors[zi % zoneColors.length];
        var pts = z.pts.map(function (pt) { return [pt.x, pt.y]; });
        out += SVG.polygon(pts, { stroke: col, strokeWidth: 2, fill: fill, layer: 'ZONE', entityType: 'zone', id: z.id });
        // Centroid
        var cx2 = 0, cy2 = 0;
        pts.forEach(function (p) { cx2 += p[0]; cy2 += p[1]; });
        cx2 /= pts.length;
        cy2 /= pts.length;
        var liveM2 = typeof calcPolyArea === 'function' ? calcPolyArea(z.pts) / (ppm * ppm) : 0;
        out += SVG.text(cx2, cy2 - 3, liveM2.toFixed(2) + ' m²', { fill: col, fontSize: 5, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'JetBrains Mono, monospace', layer: 'ZONE-LBL' });
        if (z.label)
            out += SVG.text(cx2, cy2 + 8, z.label, { fill: col, fontSize: 4, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace', layer: 'ZONE-LBL' });
    });
    return out;
}
// ═══════════════════════════════════════════════════════════════
// SECTION 10: PIPE SOURCES, RISERS, FLOW ARROWS, PIPE DROPS
// ═══════════════════════════════════════════════════════════════
function svgPipeSources() {
    var out = '';
    if (typeof PIPE_SOURCES === 'undefined' || !PIPE_SOURCES)
        return '';
    PIPE_SOURCES.forEach(function (src) {
        if (!src)
            return;
        var col = src.color || '#2E7D32';
        var sz = 14;
        var content = '';
        content += SVG.circle(0, 0, sz, { fill: col + '33', stroke: col, strokeWidth: 2.5, layer: 'PLUMB-SOURCE' });
        // Triangle pointing right
        content += SVG.polygon([[-sz * 0.45, -sz * 0.5], [sz * 0.55, 0], [-sz * 0.45, sz * 0.5]], { fill: col });
        content += SVG.text(0, -sz - 3, src.srcType || 'SOURCE', { fill: col, fontSize: 4, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'Outfit, sans-serif' });
        content += SVG.text(0, sz + 4, 'P=' + src.pressure + 'm', { fill: '#666', fontSize: 3.5, textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'Outfit, sans-serif' });
        out += SVG.group(content, { transform: 'translate(' + src.x.toFixed(2) + ',' + src.y.toFixed(2) + ')', layer: 'PLUMB-SOURCE', entityType: 'pipe-source' });
    });
    return out;
}
function svgRisers() {
    var out = '';
    if (typeof RISERS === 'undefined' || !RISERS || typeof drawRiser === 'undefined')
        return '';
    RISERS.forEach(function (r) {
        if (!r || r.x === undefined)
            return;
        var content = '';
        var sz = 30;
        content += SVG.rect(-sz, -sz, sz * 2, sz * 2, { stroke: '#333', strokeWidth: 0.8, strokeDasharray: '4 2', layer: 'PLUMB-RISER' });
        if (r.tag)
            content += SVG.text(0, 0, r.tag, { fill: '#333', fontSize: 4, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'JetBrains Mono, monospace' });
        out += SVG.group(content, { transform: 'translate(' + r.x.toFixed(2) + ',' + r.y.toFixed(2) + ')', layer: 'PLUMB-RISER', entityType: 'riser', id: r.id });
    });
    return out;
}
function svgFlowArrows() {
    var out = '';
    if (typeof FLOW_ARROWS === 'undefined' || !FLOW_ARROWS)
        return '';
    FLOW_ARROWS.forEach(function (fa) {
        if (!fa || fa.x === undefined)
            return;
        var col = '#333';
        if (fa.sys && PIPE_SYS[fa.sys])
            col = PIPE_SYS[fa.sys].col;
        var content = '';
        var ang = (fa.angle || 0) * 180 / Math.PI;
        // Small, clean arrow — proportional to typical pipe width
        content += SVG.polygon([[-2, -1.5], [2, 0], [-2, 1.5]], { fill: col, stroke: col, strokeWidth: 0.3 });
        if (fa.label)
            content += SVG.text(0, -3, fa.label, { fill: col, fontSize: 2, textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
        out += SVG.group(content, { transform: 'translate(' + fa.x.toFixed(2) + ',' + fa.y.toFixed(2) + ') rotate(' + ang.toFixed(1) + ')',
            layer: 'PLUMB-FLOW', entityType: 'flow-arrow', id: fa.id });
    });
    return out;
}
function svgPipeDrops() {
    var out = '';
    if (typeof PIPE_DROPS === 'undefined' || !PIPE_DROPS)
        return '';
    PIPE_DROPS.forEach(function (pd) {
        if (!pd || pd.x === undefined)
            return;
        var col = '#333';
        if (pd.sys && PIPE_SYS[pd.sys])
            col = PIPE_SYS[pd.sys].col;
        var content = '';
        var r = 2;
        content += SVG.circle(0, 0, r, { stroke: col, strokeWidth: 0.4, fill: '#fff' });
        // Arrow direction — small indicator
        if (pd.dir === 'down') {
            content += SVG.polygon([[0, r * 0.6], [-0.8, -r * 0.2], [0.8, -r * 0.2]], { fill: col });
        }
        else {
            content += SVG.polygon([[0, -r * 0.6], [-0.8, r * 0.2], [0.8, r * 0.2]], { fill: col });
        }
        out += SVG.group(content, { transform: 'translate(' + pd.x.toFixed(2) + ',' + pd.y.toFixed(2) + ')',
            layer: 'PLUMB-DROP', entityType: 'pipe-drop', id: pd.id });
    });
    return out;
}
// ═══════════════════════════════════════════════════════════════
// SECTION 11: EQUIPMENT (GREASE TRAPS, LIFT STATIONS)
// ═══════════════════════════════════════════════════════════════
function svgEquipment() {
    var out = '';
    if (typeof EQ_GT !== 'undefined' && EQ_GT) {
        EQ_GT.forEach(function (g) {
            if (!g || g.x === undefined)
                return;
            var content = '';
            content += SVG.rect(-15, -15, 30, 30, { stroke: '#795548', strokeWidth: 1, fill: '#D7CCC8', layer: 'PLUMB-EQUIP' });
            content += SVG.text(0, 0, 'GT', { fill: '#795548', fontSize: 4, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'sans-serif' });
            if (g.tag)
                content += SVG.text(0, -20, g.tag, { fill: '#795548', fontSize: 3, textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
            out += SVG.group(content, { transform: 'translate(' + g.x.toFixed(2) + ',' + g.y.toFixed(2) + ')', layer: 'PLUMB-EQUIP', entityType: 'grease-trap', id: g.id });
        });
    }
    if (typeof EQ_LS !== 'undefined' && EQ_LS) {
        EQ_LS.forEach(function (l) {
            if (!l || l.x === undefined)
                return;
            var content = '';
            content += SVG.circle(0, 0, 20, { stroke: '#37474F', strokeWidth: 1, fill: '#CFD8DC', layer: 'PLUMB-EQUIP' });
            content += SVG.text(0, 0, 'LS', { fill: '#37474F', fontSize: 4, fontWeight: 'bold', textAnchor: 'middle', dominantBaseline: 'middle', fontFamily: 'sans-serif' });
            if (l.tag)
                content += SVG.text(0, -25, l.tag, { fill: '#37474F', fontSize: 3, textAnchor: 'middle', dominantBaseline: 'auto', fontFamily: 'JetBrains Mono, monospace' });
            out += SVG.group(content, { transform: 'translate(' + l.x.toFixed(2) + ',' + l.y.toFixed(2) + ')', layer: 'PLUMB-EQUIP', entityType: 'lift-station', id: l.id });
        });
    }
    return out;
}
// ═══════════════════════════════════════════════════════════════
// SECTION 12: MASTER generateSVG() FUNCTION
// ═══════════════════════════════════════════════════════════════
function generateSVG(options) {
    options = options || {};
    var bb = _svgBoundingBox();
    if (!bb) {
        if (!options._silent)
            alert('No elements to export — draw elements first');
        return null;
    }
    var excl = new Set(options.excludeLayers || []);
    function incl(group) { return !excl.has(group); }
    var content = '';
    // Layer order (matches draw() in core.js)
    if (incl('Architecture')) {
        content += SVG.comment('Architecture');
        content += svgArchElements();
    }
    if (incl('Annotations')) {
        content += SVG.comment('Zones');
        content += svgZones();
        content += SVG.comment('Areas');
        content += svgAreas();
    }
    var _inclPlumb = incl('Plumbing');
    var _inclFire = incl('Fire');
    if (_inclPlumb || _inclFire) {
        content += SVG.comment('Pipes');
        PP.forEach(function (p) {
            if (!p || !p.start || !p.end)
                return;
            if (_hiddenSets && _hiddenSets.pipes && _hiddenSets.pipes.has(p.id))
                return;
            var _pIsFire = PIPE_SYS[p.sys] && PIPE_SYS[p.sys].isFire;
            if (_pIsFire && !_inclFire)
                return;
            if (!_pIsFire && !_inclPlumb)
                return;
            content += svgPipe(p);
        });
        // Auto-detected junctions (elbows, tees, crosses, reducers) — matches on-screen 2D
        content += SVG.comment('Pipe Junctions (auto-detected)');
        content += svgAutoJunctions();
        // Stored pipe fittings (flanges, caps, cleanouts, etc. — non-junction types)
        content += SVG.comment('Pipe Fittings');
        if (typeof PF !== 'undefined')
            PF.forEach(function (f) {
                if (!f || f.x === undefined)
                    return;
                if (_hiddenSets && _hiddenSets.fittings && _hiddenSets.fittings.has(f.id))
                    return;
                var _fIsFire = f.sys && PIPE_SYS[f.sys] && PIPE_SYS[f.sys].isFire;
                if (_fIsFire && !_inclFire)
                    return;
                if (!_fIsFire && !_inclPlumb)
                    return;
                // Skip types handled by auto-junction detection
                if (f.tp === 'elb90' || f.tp === 'elb45' || f.tp === 'tee' || f.tp === 'cross' || f.tp === 'yjoint' || f.tp === 'reducer')
                    return;
                content += svgPipeFitting(f);
            });
        if (_inclPlumb) {
            content += SVG.comment('Valves');
            if (typeof PV !== 'undefined')
                PV.forEach(function (v) {
                    if (!v || v.x === undefined)
                        return;
                    if (_hiddenSets && _hiddenSets.valves && _hiddenSets.valves.has(v.id))
                        return;
                    content += svgValve(v);
                });
        }
        content += SVG.comment('Plumbing Fixtures');
        if (typeof PX !== 'undefined')
            PX.forEach(function (fx) {
                if (!fx || fx.x === undefined)
                    return;
                if (_hiddenSets && _hiddenSets.plumbFix && _hiddenSets.plumbFix.has(fx.id))
                    return;
                var fxInfo = typeof PLUMB_FIX !== 'undefined' ? PLUMB_FIX[fx.fxType] : null;
                if (fxInfo && fxInfo._isSprinkler) {
                    if (_inclFire)
                        content += svgSprinkler(fx);
                }
                else {
                    if (_inclPlumb)
                        content += svgPlumbFixture(fx);
                }
            });
        if (_inclPlumb || _inclFire) {
            content += SVG.comment('Equipment');
            content += svgEquipment();
            content += SVG.comment('Pipe Sources');
            content += svgPipeSources();
            content += SVG.comment('Risers');
            content += svgRisers();
        }
        if (_inclPlumb || _inclFire) {
            content += SVG.comment('Flow Arrows');
            content += svgFlowArrows();
            content += SVG.comment('Pipe Drops');
            content += svgPipeDrops();
        }
    }
    if (incl('HVAC')) {
        // Build junction map and compute body shortening for proper fitting/body separation
        if (typeof _buildDuctJunctionMap === 'function')
            _buildDuctJunctionMap();
        var _svgShortMap = _computeSvgDuctShortening();
        content += SVG.comment('Ducts');
        D.forEach(function (d) {
            if (!d || !d.start || !d.end)
                return;
            if (_hiddenSets && _hiddenSets.ducts && _hiddenSets.ducts.has(d.id))
                return;
            content += svgDuctSegment(d, _svgShortMap);
        });
        // Duct fittings (elbows, tees, wyes, crosses, reducers, shape transitions, end caps)
        if (typeof _ductJunctionMap !== 'undefined') {
            content += SVG.comment('Duct Fittings');
            var _fitLyr = 'HVAC-DUCT-FITTING';
            Object.values(_ductJunctionMap).forEach(function (jn) {
                if (jn.type.indexOf('elbow') === 0)
                    content += svgDuctElbow(jn, _fitLyr);
                else if (jn.type === 'tee')
                    content += svgDuctTee(jn, _fitLyr);
                else if (jn.type === 'wye')
                    content += svgDuctWye(jn, _fitLyr);
                else if (jn.type === 'cross')
                    content += svgDuctCross(jn, _fitLyr);
                else if (jn.type === 'reducer')
                    content += svgDuctReducer(jn, _fitLyr);
                else if (jn.type === 'shapeTransition')
                    content += svgDuctShapeTransition(jn, _fitLyr);
                else if (jn.type === 'dead')
                    content += svgDuctCap(jn, _fitLyr);
            });
        }
        content += SVG.comment('HVAC Items');
        if (typeof IT !== 'undefined')
            IT.forEach(function (it) {
                if (_hiddenSets && (_hiddenSets.fixtures && _hiddenSets.fixtures.has(it.id) || _hiddenSets.items && _hiddenSets.items.has(it.id)))
                    return;
                content += svgItem(it);
            });
        content += SVG.comment('VRF Units');
        content += svgVrfItems();
    }
    if (incl('Electrical')) {
        content += SVG.comment('Electrical');
        content += svgElectricalElements();
    }
    if (incl('FAS')) {
        content += SVG.comment('LV / FAS Devices');
        content += svgLVDevices();
    }
    if (incl('Gas_VESDA')) {
        content += SVG.comment('Gas / VESDA');
        content += svgGasVesda();
    }
    if (incl('Annotations')) {
        content += SVG.comment('Annotations');
        content += svgAnnotations();
        content += SVG.comment('Measurements');
        content += svgMeasurements();
        content += SVG.comment('Reference Lines');
        content += svgRefLines();
    }
    // Build SVG document
    var svgStr = _buildSvgDocument(bb, content, options);
    return svgStr;
}
// Build SVG string with optional paper sizing
function _buildSvgDocument(bb, content, options) {
    options = options || {};
    var vbX = bb.x, vbY = bb.y, vbW = bb.w, vbH = bb.h;
    var widthAttr = bb.w.toFixed(2);
    var heightAttr = bb.h.toFixed(2);
    // Paper sizing mode
    if (options.paper && typeof PAPER_DIMS !== 'undefined' && PAPER_DIMS[options.paper]) {
        var pd = PAPER_DIMS[options.paper];
        var paperW, paperH;
        if (options.orientation === 'portrait') {
            paperW = Math.min(pd.w, pd.h);
            paperH = Math.max(pd.w, pd.h);
        }
        else {
            paperW = Math.max(pd.w, pd.h);
            paperH = Math.min(pd.w, pd.h);
        }
        var marginMM = 10;
        var drawWmm = paperW - marginMM * 2;
        var drawHmm = paperH - marginMM * 2;
        var scaleVal = parseInt(options.scale) || 0;
        if (scaleVal === 0) {
            // Fit to paper: compute scale from content bounds
            var contentWmm = bb.w / ppm * 1000;
            var contentHmm = bb.h / ppm * 1000;
            var sx = contentWmm / drawWmm;
            var sy = contentHmm / drawHmm;
            scaleVal = Math.max(Math.ceil(Math.max(sx, sy)), 1);
        }
        // ViewBox in content-space pixels that maps to the paper drawing area
        var vpW = drawWmm * scaleVal / 1000 * ppm;
        var vpH = drawHmm * scaleVal / 1000 * ppm;
        // Center content in viewport
        vbX = bb.x - (vpW - bb.w) / 2;
        vbY = bb.y - (vpH - bb.h) / 2;
        vbW = vpW;
        vbH = vpH;
        widthAttr = paperW + 'mm';
        heightAttr = paperH + 'mm';
    }
    return '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"\n' +
        '  viewBox="' + (typeof vbX === 'number' ? vbX.toFixed(2) : vbX) + ' ' + (typeof vbY === 'number' ? vbY.toFixed(2) : vbY) + ' ' + (typeof vbW === 'number' ? vbW.toFixed(2) : vbW) + ' ' + (typeof vbH === 'number' ? vbH.toFixed(2) : vbH) + '"\n' +
        '  width="' + widthAttr + '" height="' + heightAttr + '"\n' +
        '  style="background:#ffffff">\n' +
        '<title>MEP Layout — MAARS TECH ENGINEERS</title>\n' +
        '<desc>Generated by MEP Design Studio V9.22</desc>\n' +
        '<style>\n' +
        '  text { font-family: "JetBrains Mono", "Courier New", monospace; }\n' +
        '  line, polyline, polygon, path, circle, rect, ellipse { stroke-linecap: round; stroke-linejoin: round; }\n' +
        '</style>\n' +
        content +
        '</svg>';
}
// ═══════════════════════════════════════════════════════════════
// SECTION 13: EXPORT SVG (Download)
// ═══════════════════════════════════════════════════════════════
// Direct SVG export (used programmatically by DXF/PDF pipelines)
function _exportSvgDirect(opts) {
    var svgStr = generateSVG(opts);
    if (!svgStr)
        return;
    var blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'MEP_Layout_' + new Date().toISOString().slice(0, 10) + '.svg';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('SVG exported successfully', 'green');
}
// Public entry point — opens export dialog with preview
function exportSVG() {
    showSvgExportDialog();
}
// ═══════════════════════════════════════════════════════════════
// SECTION 13B: SVG EXPORT DIALOG WITH PREVIEW
// ═══════════════════════════════════════════════════════════════
var _svgPreviewTimer = null;
function _buildLayerCheckboxes() {
    var html = '';
    for (var k in SVG_LAYER_GROUPS) {
        var g = SVG_LAYER_GROUPS[k];
        html += '<label style="display:flex;align-items:center;gap:4px;margin:3px 0;cursor:pointer">' +
            '<input type="checkbox" checked data-layer-group="' + k + '" style="accent-color:' + g.color + '"> ' +
            '<span style="color:' + g.color + ';font-weight:600;font-size:0.68rem">' + g.label + '</span></label>';
    }
    return html;
}
function _readSvgDialogOptions() {
    var excludeLayers = [];
    document.querySelectorAll('#svgExportModal input[data-layer-group]').forEach(function (cb) {
        if (!cb.checked)
            excludeLayers.push(cb.getAttribute('data-layer-group'));
    });
    var paper = document.getElementById('svgPaper').value || '';
    var scale = parseInt(document.getElementById('svgScale').value) || 0;
    var orient = document.querySelector('#svgExportModal input[name="svgOrient"]:checked');
    return {
        excludeLayers: excludeLayers,
        paper: paper || null,
        scale: scale,
        orientation: orient ? orient.value : 'landscape'
    };
}
function _updateSvgPreview() {
    clearTimeout(_svgPreviewTimer);
    _svgPreviewTimer = setTimeout(function () {
        var box = document.getElementById('svgPreviewBox');
        if (!box)
            return;
        var opts = _readSvgDialogOptions();
        opts._silent = true;
        var svgStr = generateSVG(opts);
        if (!svgStr) {
            box.innerHTML = '<div style="color:#999;padding:40px;text-align:center">No elements to preview</div>';
            return;
        }
        // Strip XML declaration for inline rendering
        var inline = svgStr.replace(/<\?xml[^?]*\?>\s*/, '');
        box.innerHTML = inline;
        var svgEl = box.querySelector('svg');
        if (svgEl) {
            svgEl.removeAttribute('width');
            svgEl.removeAttribute('height');
            svgEl.style.maxWidth = '100%';
            svgEl.style.maxHeight = '60vh';
            svgEl.style.width = 'auto';
            svgEl.style.height = 'auto';
        }
    }, 200);
}
function _doSvgExport() {
    var opts = _readSvgDialogOptions();
    var svgStr = generateSVG(opts);
    if (!svgStr)
        return;
    var blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'MEP_Layout_' + new Date().toISOString().slice(0, 10) + '.svg';
    a.click();
    URL.revokeObjectURL(a.href);
    var modal = document.getElementById('svgExportModal');
    if (modal)
        modal.remove();
    showToast('SVG exported successfully', 'green');
}
function showSvgExportDialog() {
    var existing = document.getElementById('svgExportModal');
    if (existing)
        existing.remove();
    var modal = document.createElement('div');
    modal.id = 'svgExportModal';
    modal.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:100000;display:flex;align-items:center;justify-content:center;font-family:Outfit,sans-serif;';
    modal.innerHTML =
        '<div style="background:#fff;border-radius:12px;max-width:1100px;width:95%;max-height:92vh;display:flex;flex-direction:column;box-shadow:0 8px 32px rgba(0,0,0,0.35);overflow:hidden">' +
            // Header
            '<div style="background:linear-gradient(135deg,#00695C,#004D40);color:#fff;padding:12px 20px;font-weight:700;font-size:0.9rem;display:flex;justify-content:space-between;align-items:center">' +
            '<span>SVG Export Options</span>' +
            '<span id="svgExpClose" style="cursor:pointer;font-size:1.3rem;line-height:1;opacity:0.8">&times;</span>' +
            '</div>' +
            // Body: left panel + right preview
            '<div style="display:flex;flex:1;min-height:0;overflow:hidden">' +
            // LEFT: Controls
            '<div style="width:260px;min-width:260px;padding:16px;overflow-y:auto;border-right:1px solid #e0e0e0;font-size:0.72rem">' +
            '<div style="font-weight:700;margin-bottom:8px;color:#00695C;font-size:0.75rem">LAYER VISIBILITY</div>' +
            _buildLayerCheckboxes() +
            '<div style="font-weight:700;margin:16px 0 6px;color:#00695C;font-size:0.75rem;border-top:1px solid #e0e0e0;padding-top:12px">PAPER SIZE</div>' +
            '<select id="svgPaper" style="width:100%;padding:4px 6px;font-size:0.7rem;border:1px solid #ccc;border-radius:4px">' +
            '<option value="">Auto (content bounds)</option>' +
            '<option value="A4">A4 (210 x 297 mm)</option>' +
            '<option value="A3">A3 (297 x 420 mm)</option>' +
            '<option value="A2">A2 (420 x 594 mm)</option>' +
            '<option value="A1">A1 (594 x 841 mm)</option>' +
            '<option value="A0">A0 (841 x 1189 mm)</option>' +
            '</select>' +
            '<div style="font-weight:700;margin:12px 0 4px;color:#00695C;font-size:0.75rem">ORIENTATION</div>' +
            '<label style="display:block;margin:2px 0;cursor:pointer"><input type="radio" name="svgOrient" value="landscape" checked> Landscape</label>' +
            '<label style="display:block;margin:2px 0;cursor:pointer"><input type="radio" name="svgOrient" value="portrait"> Portrait</label>' +
            '<div style="font-weight:700;margin:12px 0 4px;color:#00695C;font-size:0.75rem">SCALE</div>' +
            '<select id="svgScale" style="width:100%;padding:4px 6px;font-size:0.7rem;border:1px solid #ccc;border-radius:4px">' +
            '<option value="0">Fit to Paper</option>' +
            '<option value="50">1:50</option>' +
            '<option value="100">1:100</option>' +
            '<option value="200">1:200</option>' +
            '<option value="500">1:500</option>' +
            '</select>' +
            '</div>' + // end left panel
            // RIGHT: Preview
            '<div style="flex:1;padding:12px;background:#f5f5f5;overflow:auto;display:flex;align-items:center;justify-content:center;min-height:400px">' +
            '<div id="svgPreviewBox" style="background:#fff;box-shadow:0 2px 8px rgba(0,0,0,0.15);padding:8px;max-width:100%;overflow:auto"></div>' +
            '</div>' +
            '</div>' + // end body
            // Footer
            '<div style="padding:12px 20px;border-top:1px solid #e0e0e0;text-align:right;background:#fafafa">' +
            '<button id="svgExpCancel" style="padding:8px 16px;margin-right:8px;background:#eee;border:1px solid #ccc;border-radius:6px;cursor:pointer;font-family:Outfit,sans-serif;font-size:0.72rem">Cancel</button>' +
            '<button id="svgExpExport" style="padding:8px 20px;background:#00695C;color:#fff;border:none;border-radius:6px;font-weight:700;cursor:pointer;font-family:Outfit,sans-serif;font-size:0.72rem">Export SVG</button>' +
            '</div>' +
            '</div>';
    document.body.appendChild(modal);
    // Wire events
    document.getElementById('svgExpClose').onclick = function () { modal.remove(); };
    document.getElementById('svgExpCancel').onclick = function () { modal.remove(); };
    document.getElementById('svgExpExport').onclick = _doSvgExport;
    // Close on overlay click
    modal.addEventListener('click', function (e) { if (e.target === modal)
        modal.remove(); });
    // Wire real-time preview updates
    modal.querySelectorAll('input[type=checkbox],select,input[type=radio]').forEach(function (el) {
        el.addEventListener('change', _updateSvgPreview);
    });
    // Initial preview
    _updateSvgPreview();
}
// ═══════════════════════════════════════════════════════════════
// SECTION 14: VECTOR PDF EXPORT (svg2pdf.js)
// ═══════════════════════════════════════════════════════════════
function exportVectorPDF(withLayout) {
    if (!window.jspdf) {
        alert('jsPDF library not loaded. Please refresh page.');
        return;
    }
    if (!window.svg2pdf) {
        alert('svg2pdf.js library not loaded. Please refresh page.');
        return;
    }
    // 1. Generate SVG
    var svgStr = generateSVG();
    if (!svgStr) {
        alert('No elements to export — draw elements first');
        return;
    }
    // 2. Parse SVG into DOM element
    var parser = new DOMParser();
    var svgDoc = parser.parseFromString(svgStr, 'image/svg+xml');
    var svgEl = svgDoc.documentElement;
    if (svgEl.nodeName === 'parsererror' || svgEl.querySelector('parsererror')) {
        alert('SVG generation error. Please try again.');
        return;
    }
    // 3. Paper size selection
    var paperSel = withLayout ? prompt('PDF Paper Size:\n1 = A4 Landscape (297×210)\n2 = A3 Landscape (420×297)\n3 = A1 Landscape (841×594)\n4 = A0 Landscape (1189×841)', '2') : null;
    if (withLayout && !paperSel)
        return;
    var papers = { 1: { w: 297, h: 210, n: 'A4' }, 2: { w: 420, h: 297, n: 'A3' }, 3: { w: 841, h: 594, n: 'A1' }, 4: { w: 1189, h: 841, n: 'A0' } };
    var paper = papers[parseInt(paperSel)] || papers[2];
    // 4. Calculate drawing area with margins for title block
    var marginL = withLayout ? 15 : 5, marginT = withLayout ? 18 : 5, marginR = withLayout ? 15 : 5, marginB = withLayout ? 22 : 5;
    var drawW = paper.w - marginL - marginR;
    var drawH = paper.h - marginT - marginB;
    // 5. Get SVG viewBox dimensions to compute aspect ratio
    var vb = svgEl.getAttribute('viewBox');
    var vbParts = vb ? vb.split(/[\s,]+/).map(Number) : [0, 0, 1000, 1000];
    var svgW = vbParts[2], svgH = vbParts[3];
    var svgAR = svgW / svgH, drawAR = drawW / drawH;
    var fitW, fitH, fitX, fitY;
    if (svgAR > drawAR) {
        fitW = drawW;
        fitH = drawW / svgAR;
        fitX = marginL;
        fitY = marginT + (drawH - fitH) / 2;
    }
    else {
        fitH = drawH;
        fitW = drawH * svgAR;
        fitX = marginL + (drawW - fitW) / 2;
        fitY = marginT;
    }
    // 6. Create jsPDF document
    var orient = paper.w > paper.h ? 'landscape' : 'portrait';
    var doc = new window.jspdf.jsPDF({ orientation: orient, unit: 'mm', format: [paper.w, paper.h] });
    // 7. Draw title block FIRST (behind SVG content)
    if (withLayout) {
        // Double border
        doc.setDrawColor(10, 37, 64);
        doc.setLineWidth(0.8);
        doc.rect(3, 3, paper.w - 6, paper.h - 6);
        doc.setLineWidth(0.3);
        doc.rect(5, 5, paper.w - 10, paper.h - 10);
        // Header bar
        doc.setFillColor(10, 37, 64);
        doc.rect(5, 5, paper.w - 10, 12, 'F');
        doc.setFontSize(9);
        doc.setTextColor(255, 255, 255);
        doc.text('MEP LAYOUT — ' + paper.n + ' LANDSCAPE (VECTOR)', 8, 12);
        doc.setFontSize(6);
        doc.text('MAARS TECH ENGINEERS | MEP Design Studio V9.22 | ' + new Date().toISOString().slice(0, 10), paper.w - 8, 12, { align: 'right' });
        // Bottom info bar
        doc.setFillColor(245, 245, 245);
        doc.rect(5, paper.h - 20, paper.w - 10, 15, 'F');
        doc.setDrawColor(10, 37, 64);
        doc.setLineWidth(0.2);
        doc.rect(5, paper.h - 20, paper.w - 10, 15);
        doc.setFontSize(5.5);
        doc.setTextColor(51, 51, 51);
        var counts = [];
        if (typeof D !== 'undefined' && D.length)
            counts.push('Ducts:' + D.length);
        if (typeof PP !== 'undefined' && PP.length)
            counts.push('Pipes:' + PP.length);
        if (typeof EL_SOCKETS !== 'undefined' && EL_SOCKETS && EL_SOCKETS.length)
            counts.push('Sockets:' + EL_SOCKETS.length);
        if (typeof EL_DBS !== 'undefined' && EL_DBS && EL_DBS.length)
            counts.push('DBs:' + EL_DBS.length);
        if (typeof PX !== 'undefined' && PX.length)
            counts.push('Fixtures:' + PX.length);
        if (typeof LV_DEVICES !== 'undefined' && LV_DEVICES && LV_DEVICES.length)
            counts.push('FAS/LV:' + LV_DEVICES.length);
        if (typeof ARCH_WALLS !== 'undefined' && ARCH_WALLS && ARCH_WALLS.length)
            counts.push('Walls:' + ARCH_WALLS.length);
        // Scale info
        var scaleRatio = Math.round(svgW / fitW);
        doc.text('Scale: ~1:' + scaleRatio + ' | ' + counts.join(' | '), 8, paper.h - 14);
        doc.text('Project: ' + ((typeof LEGEND_PROJECT !== 'undefined' && LEGEND_PROJECT && LEGEND_PROJECT.project) || 'MEP Suite V9.22') + ' | Rev: ' + ((typeof LEGEND_PROJECT !== 'undefined' && LEGEND_PROJECT && LEGEND_PROJECT.revNo) || 'R0'), 8, paper.h - 9);
        doc.setTextColor(120, 120, 120);
        doc.text('Generated by MEP Design Studio V9.22 — MAARS TECH ENGINEERS | VECTOR PDF', paper.w - 8, paper.h - 9, { align: 'right' });
    }
    // 8. Render SVG into PDF as vector content (async)
    showToast('Generating vector PDF...', 'blue');
    doc.svg(svgEl, { x: fitX, y: fitY, width: fitW, height: fitH }).then(function () {
        // 9. Add schedule tables on page 2 (same as raster export)
        if (withLayout) {
            doc.addPage([paper.w, paper.h], orient);
            doc.setFillColor(10, 37, 64);
            doc.rect(0, 0, paper.w, 20, 'F');
            doc.setFontSize(12);
            doc.setTextColor(255, 255, 255);
            doc.text('MEP ELEMENT SCHEDULE — MAARS TECH ENGINEERS', paper.w / 2, 10, { align: 'center' });
            doc.setFontSize(6.5);
            doc.text(new Date().toLocaleString('en-IN'), paper.w / 2, 16, { align: 'center' });
            var tblY = 24;
            // Socket Schedule
            if (typeof EL_SOCKETS !== 'undefined' && EL_SOCKETS.length) {
                var skRows = [];
                EL_SOCKETS.forEach(function (sk2) {
                    var inf = typeof SOCKET_DB !== 'undefined' ? SOCKET_DB[sk2.skType] : null;
                    var inf2 = typeof LIGHT_DB !== 'undefined' ? LIGHT_DB[sk2.skType] : null;
                    var i2 = inf || inf2;
                    skRows.push([sk2.tag || '-', sk2.skType || '-', i2 ? (i2.name || '-') : '-', i2 ? (i2.system || '-') : '-',
                        sk2._circuit || '-', String(Math.round(sk2.x)) + ', ' + String(Math.round(sk2.y))]);
                });
                doc.autoTable({ startY: tblY, head: [['Tag', 'Type', 'Description', 'System', 'Circuit', 'Location (x,y)']],
                    body: skRows, theme: 'striped',
                    headStyles: { fillColor: [0, 137, 123], fontSize: 5.5, textColor: [255, 255, 255] },
                    styles: { fontSize: 5, cellPadding: 1.5 } });
                tblY = doc.lastAutoTable.finalY + 6;
            }
            // DB Schedule
            if (typeof EL_DBS !== 'undefined' && EL_DBS.length) {
                var dbRows = [];
                EL_DBS.forEach(function (db2) {
                    var di = typeof DB_DB !== 'undefined' ? DB_DB[db2.dbType] : null;
                    dbRows.push([db2.tag || '-', db2.dbType || '-', di ? (di.name || '-') : '-',
                        di ? String(di.ways || '-') : '-', di ? (di.phase || '-') : '-',
                        String(Math.round(db2.x)) + ', ' + String(Math.round(db2.y))]);
                });
                doc.autoTable({ startY: tblY, head: [['Tag', 'Type', 'Description', 'Ways', 'Phase', 'Location (x,y)']],
                    body: dbRows, theme: 'striped',
                    headStyles: { fillColor: [26, 26, 26], fontSize: 5.5, textColor: [255, 255, 255] },
                    styles: { fontSize: 5, cellPadding: 1.5 } });
                tblY = doc.lastAutoTable.finalY + 6;
            }
            // Circuit Schedule
            if (typeof EL_CIRCUITS !== 'undefined' && EL_CIRCUITS.length) {
                var cktRows = [];
                EL_CIRCUITS.forEach(function (ckt2) {
                    var tag3 = ckt2.loopTag || '';
                    if (!tag3 && ckt2.dbTag)
                        tag3 = ckt2.dbTag + '-' + (ckt2.phase || 'R') + (ckt2.phaseNo || ckt2.cktNo || 1);
                    cktRows.push([tag3 || '-', ckt2.dbTag || '-', ckt2.phase || '-',
                        String(ckt2.sockets ? ckt2.sockets.length : 0), String(ckt2.totalWatts || 0) + 'W',
                        ckt2.wire || '-', ckt2.conduit || '-']);
                });
                doc.autoTable({ startY: tblY, head: [['Circuit', 'DB', 'Phase', 'Points', 'Load', 'Cable', 'Conduit']],
                    body: cktRows, theme: 'striped',
                    headStyles: { fillColor: [13, 71, 161], fontSize: 5.5, textColor: [255, 255, 255] },
                    styles: { fontSize: 5, cellPadding: 1.5 } });
            }
            // Duct Schedule
            if (typeof D !== 'undefined' && D.length) {
                var nextY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : tblY) + 6;
                if (nextY > paper.h - 30) {
                    doc.addPage([paper.w, paper.h], orient);
                    nextY = 15;
                }
                var dRows = [];
                D.forEach(function (d) {
                    var sz = d.shape === 'Round' ? 'D' + d.dia : ((d.width || d.w || 400) + 'x' + (d.height || d.h || 200));
                    var len = d.start && d.end ? Math.sqrt(Math.pow(d.end.x - d.start.x, 2) + Math.pow(d.end.y - d.start.y, 2)) / ppm : 0;
                    dRows.push([d.tag || '-', d.type || '-', sz, d.cfm ? d.cfm + 'CFM' : '-', len.toFixed(1) + 'm', d.elev ? d.elev + 'mm' : '-', d.insulation || 'None']);
                });
                doc.autoTable({ startY: nextY, head: [['Tag', 'System', 'Size', 'CFM', 'Length', 'Elevation', 'Insulation']],
                    body: dRows, theme: 'striped',
                    headStyles: { fillColor: [33, 150, 243], fontSize: 5.5, textColor: [255, 255, 255] },
                    styles: { fontSize: 5, cellPadding: 1.5 } });
            }
            // Pipe Schedule
            if (typeof PP !== 'undefined' && PP.length) {
                var nextY2 = (doc.lastAutoTable ? doc.lastAutoTable.finalY : tblY) + 6;
                if (nextY2 > paper.h - 30) {
                    doc.addPage([paper.w, paper.h], orient);
                    nextY2 = 15;
                }
                var pRows = [];
                PP.forEach(function (p) {
                    var sys = typeof PIPE_SYS !== 'undefined' ? PIPE_SYS[p.sys] : null;
                    var len = Math.sqrt(Math.pow(p.end.x - p.start.x, 2) + Math.pow(p.end.y - p.start.y, 2)) / ppm;
                    pRows.push([p.tag || '-', sys ? (sys.abbr || p.sys) : p.sys, 'DN' + (p.size || 25), p.mat || '-', len.toFixed(1) + 'm', p.elev ? p.elev + 'mm' : '-']);
                });
                doc.autoTable({ startY: nextY2, head: [['Tag', 'System', 'Size', 'Material', 'Length', 'Elevation']],
                    body: pRows, theme: 'striped',
                    headStyles: { fillColor: [0, 137, 123], fontSize: 5.5, textColor: [255, 255, 255] },
                    styles: { fontSize: 5, cellPadding: 1.5 } });
            }
            // Footer on all pages
            var pCnt = doc.internal.getNumberOfPages();
            for (var pg2 = 1; pg2 <= pCnt; pg2++) {
                doc.setPage(pg2);
                doc.setFontSize(5);
                doc.setTextColor(120, 120, 120);
                doc.text('Page ' + pg2 + ' of ' + pCnt, paper.w - 10, paper.h - 5, { align: 'right' });
            }
        }
        // 10. Save PDF
        var fn = 'MEP_Vector_Layout_' + new Date().toISOString().slice(0, 10) + '.pdf';
        doc.save(fn);
        var pCntFinal = doc.internal.getNumberOfPages();
        if (typeof showToast === 'function')
            showToast('Vector PDF exported: ' + fn + ' (' + pCntFinal + ' pages)', 'green');
        document.getElementById('cMode').textContent = '✅ Vector PDF exported: ' + fn + ' (' + pCntFinal + ' pages)';
    }).catch(function (err) {
        console.error('Vector PDF export error:', err);
        alert('Vector PDF export failed: ' + err.message + '\nFalling back to raster export...');
        exportLayoutPDF(withLayout);
    });
}
// ═══════════════════════════════════════════════════════════════
// SECTION 15: SVG IMPORT (Round-trip + Foreign SVG as Background)
// ═══════════════════════════════════════════════════════════════
function importSVG() {
    var inp = document.getElementById('svgIn');
    if (inp)
        inp.click();
}
function _handleSvgImport(e) {
    var f = e.target.files[0];
    if (!f)
        return;
    var reader = new FileReader();
    reader.onload = function (ev) {
        var svgStr = ev.target.result;
        var parser = new DOMParser();
        var doc = parser.parseFromString(svgStr, 'image/svg+xml');
        var root = doc.documentElement;
        // Check for parse errors
        if (root.nodeName === 'parsererror' || root.querySelector('parsererror')) {
            alert('Invalid SVG file. Please check the file format.');
            return;
        }
        // Check if this is our MEP SVG
        var desc = root.querySelector('desc');
        var isMEP = desc && desc.textContent.indexOf('MEP Design Studio') >= 0;
        if (isMEP) {
            _importMepSvg(root);
        }
        else {
            _importForeignSvg(svgStr, f.name);
        }
    };
    reader.readAsText(f);
    e.target.value = '';
}
// Parse SVG transform attribute to extract x, y, angle
function _parseTransform(el) {
    var t = el.getAttribute('transform') || '';
    var pos = { x: 0, y: 0, angle: 0 };
    var m = t.match(/translate\(\s*([^,\s]+)[,\s]+([^)]+)\)/);
    if (m) {
        pos.x = parseFloat(m[1]) || 0;
        pos.y = parseFloat(m[2]) || 0;
    }
    var r = t.match(/rotate\(\s*([^),\s]+)/);
    if (r) {
        pos.angle = (parseFloat(r[1]) || 0) * Math.PI / 180;
    }
    return pos;
}
// Reconstruct duct from SVG polygon
function _reconstructDuct(el, root, id, layer) {
    var type = (layer || '').replace('HVAC-DUCT-', '').toLowerCase();
    if (!type)
        type = 'supply';
    var shape = 'Rectangular';
    var entityType = el.getAttribute('data-entity-type') || '';
    if (entityType === 'flex-duct')
        shape = 'Flex';
    // Find the polygon for this duct (the filled body)
    var poly = el.tagName === 'polygon' ? el :
        (el.tagName === 'g' ? el.querySelector('polygon') : null);
    if (!poly) {
        // Try to find a line element instead
        var ln = el.tagName === 'line' ? el : (el.tagName === 'g' ? el.querySelector('line') : null);
        if (ln) {
            return {
                id: id, start: { x: parseFloat(ln.getAttribute('x1')), y: parseFloat(ln.getAttribute('y1')) },
                end: { x: parseFloat(ln.getAttribute('x2')), y: parseFloat(ln.getAttribute('y2')) },
                type: type, width: 200, height: 200, shape: shape, tag: type.charAt(0).toUpperCase() + '-IMP',
                cfm: 0, elev: 0, insulation: 'None'
            };
        }
        return null;
    }
    var ptsStr = poly.getAttribute('points');
    if (!ptsStr)
        return null;
    var pts = ptsStr.trim().split(/\s+/).map(function (s) {
        var p = s.split(',');
        return { x: parseFloat(p[0]), y: parseFloat(p[1]) };
    });
    if (pts.length < 4)
        return null;
    // Polygon corners: [start-top, end-top, end-bottom, start-bottom]
    var start = { x: (pts[0].x + pts[3].x) / 2, y: (pts[0].y + pts[3].y) / 2 };
    var end = { x: (pts[1].x + pts[2].x) / 2, y: (pts[1].y + pts[2].y) / 2 };
    var dx = pts[0].x - pts[3].x, dy = pts[0].y - pts[3].y;
    var widthPx = Math.sqrt(dx * dx + dy * dy);
    var widthMM = Math.round(widthPx / ppm * 1000);
    if (widthMM < 50)
        widthMM = 200;
    return {
        id: id, start: start, end: end, type: type,
        width: widthMM, height: widthMM, shape: shape,
        tag: type.charAt(0).toUpperCase() + '-IMP',
        cfm: 0, elev: 0, insulation: 'None'
    };
}
// Reconstruct pipe from SVG line
function _reconstructPipe(el, root, id, layer) {
    var sys = (layer || '').replace('PLUMB-', '');
    if (!sys || sys === layer)
        sys = 'CWS';
    var ln = el.tagName === 'line' ? el : (el.tagName === 'g' ? el.querySelector('line') : null);
    if (!ln)
        return null;
    return {
        id: id,
        start: { x: parseFloat(ln.getAttribute('x1')), y: parseFloat(ln.getAttribute('y1')) },
        end: { x: parseFloat(ln.getAttribute('x2')), y: parseFloat(ln.getAttribute('y2')) },
        sys: sys, size: 25, mat: 'uPVC',
        tag: sys + '-IMP'
    };
}
// Reconstruct point entity (socket, valve, fixture, DB, LV device, HVAC item)
function _reconstructPointEntity(el, entityType, id, layer) {
    var pos = _parseTransform(el);
    switch (entityType) {
        case 'socket':
            return { _arr: 'EL_SOCKETS', obj: {
                    id: id, x: pos.x, y: pos.y, rotation: pos.angle,
                    skType: 'IS1293_6A_3P', tag: 'SK-IMP', _circuit: null
                } };
        case 'dist-board':
            return { _arr: 'EL_DBS', obj: {
                    id: id, x: pos.x, y: pos.y, rotation: pos.angle,
                    dbType: 'SP_8W', tag: 'DB-IMP'
                } };
        case 'raceway':
            var rln = el.querySelector('line');
            if (rln)
                return { _arr: 'EL_RACEWAYS', obj: {
                        id: id,
                        start: { x: parseFloat(rln.getAttribute('x1')), y: parseFloat(rln.getAttribute('y1')) },
                        end: { x: parseFloat(rln.getAttribute('x2')), y: parseFloat(rln.getAttribute('y2')) },
                        width: 25, tag: 'RW-IMP'
                    } };
            return null;
        case 'cable-tray':
            var cln = el.querySelector('line');
            if (cln)
                return { _arr: 'EL_CTRAYS', obj: {
                        id: id,
                        start: { x: parseFloat(cln.getAttribute('x1')), y: parseFloat(cln.getAttribute('y1')) },
                        end: { x: parseFloat(cln.getAttribute('x2')), y: parseFloat(cln.getAttribute('y2')) },
                        width: 150, tag: 'CT-IMP'
                    } };
            return null;
        case 'valve':
            var vSys = (layer || '').replace('PLUMB-VALVE-', '').replace('PLUMB-', '');
            return { _arr: 'PV', obj: {
                    id: id, x: pos.x, y: pos.y, angle: pos.angle,
                    vType: 'gate', sys: vSys || 'CWS', tag: 'V-IMP'
                } };
        case 'plumb-fixture':
            return { _arr: 'PX', obj: {
                    id: id, x: pos.x, y: pos.y, angle: pos.angle,
                    fxType: 'WC_WALL', tag: 'FX-IMP'
                } };
        case 'sprinkler':
            return { _arr: 'PX', obj: {
                    id: id, x: pos.x, y: pos.y, angle: 0,
                    fxType: 'SPRK_PEND', tag: 'SP-IMP', _isSprinkler: true
                } };
        case 'lv-device':
            return { _arr: 'LV_DEVICES', obj: {
                    id: id, x: pos.x, y: pos.y, rotation: pos.angle,
                    devType: 'FAS_SD_PHOTO', tag: 'LV-IMP'
                } };
        case 'hvac-item':
            return { _arr: 'IT', obj: {
                    id: id, x: pos.x, y: pos.y, angle: pos.angle,
                    cat: 'terminal', type: 'DIFF_SQ', w: 600, h: 600, tag: 'IT-IMP'
                } };
        case 'vrf-unit':
            return { _arr: 'VRF_ITEMS', obj: {
                    id: id, x: pos.x, y: pos.y, angle: pos.angle,
                    unitType: 'IDU', model: 'generic', tag: 'VRF-IMP', w: 800, h: 250
                } };
        case 'wall':
            var wln = el.querySelector('line');
            if (wln)
                return { _arr: 'ARCH_WALLS', obj: {
                        id: id,
                        p1: { x: parseFloat(wln.getAttribute('x1')), y: parseFloat(wln.getAttribute('y1')) },
                        p2: { x: parseFloat(wln.getAttribute('x2')), y: parseFloat(wln.getAttribute('y2')) },
                        thickness: 150
                    } };
            return null;
        case 'door':
            return { _arr: 'ARCH_DOORS', obj: {
                    id: id, x: pos.x, y: pos.y, angle: pos.angle, width: 900
                } };
        case 'window':
            return { _arr: 'ARCH_WINDOWS', obj: {
                    id: id, x: pos.x, y: pos.y, angle: pos.angle, width: 1200
                } };
        case 'gas-pipe':
            var gln = el.querySelector('line');
            if (gln)
                return { _arr: 'GAS_PIPES', obj: {
                        id: id,
                        start: { x: parseFloat(gln.getAttribute('x1')), y: parseFloat(gln.getAttribute('y1')) },
                        end: { x: parseFloat(gln.getAttribute('x2')), y: parseFloat(gln.getAttribute('y2')) },
                        tag: 'GAS-IMP'
                    } };
            return null;
        case 'vesda-conduit':
            var vln = el.querySelector('line');
            if (vln)
                return { _arr: 'VESDA_CONDUITS', obj: {
                        id: id,
                        start: { x: parseFloat(vln.getAttribute('x1')), y: parseFloat(vln.getAttribute('y1')) },
                        end: { x: parseFloat(vln.getAttribute('x2')), y: parseFloat(vln.getAttribute('y2')) }
                    } };
            return null;
        case 'pipe-source':
            return { _arr: 'PIPE_SOURCES', obj: {
                    id: id, x: pos.x, y: pos.y, srcType: 'tank', tag: 'SRC-IMP'
                } };
        case 'riser':
            return { _arr: 'RISERS', obj: {
                    id: id, x: pos.x, y: pos.y, tag: 'RSR-IMP'
                } };
        case 'grease-trap':
            return { _arr: 'EQ_GT', obj: {
                    id: id, x: pos.x, y: pos.y, tag: 'GT-IMP'
                } };
        case 'lift-station':
            return { _arr: 'EQ_LS', obj: {
                    id: id, x: pos.x, y: pos.y, tag: 'LS-IMP'
                } };
        default:
            return null;
    }
}
// Import MEP SVG — reconstruct data model from data attributes
function _importMepSvg(svgRoot) {
    var entities = svgRoot.querySelectorAll('[data-entity-type][data-id]');
    var processed = new Set();
    var counts = { ducts: 0, pipes: 0, other: 0 };
    // Collect unique entities (skip duplicates - multiple SVG elements per entity)
    var toProcess = [];
    entities.forEach(function (el) {
        var id = el.getAttribute('data-id');
        var type = el.getAttribute('data-entity-type');
        if (!id || !type || processed.has(id))
            return;
        processed.add(id);
        toProcess.push({ el: el, id: id, type: type, layer: el.getAttribute('data-layer') || '' });
    });
    if (toProcess.length === 0) {
        alert('No recognizable MEP elements found in this SVG.');
        return;
    }
    // Remap IDs to avoid collisions
    var base = Date.now();
    toProcess.forEach(function (item, idx) {
        item.newId = base + idx;
    });
    // Process each entity
    toProcess.forEach(function (item) {
        var el = item.el, type = item.type, id = item.newId, layer = item.layer;
        // Skip computed/decorative types
        if (type === 'circuit' || type === 'home-run')
            return;
        if (type === 'duct' || type === 'flex-duct') {
            var duct = _reconstructDuct(el, svgRoot, id, layer);
            if (duct) {
                D.push(duct);
                counts.ducts++;
            }
            return;
        }
        if (type === 'pipe') {
            var pipe = _reconstructPipe(el, svgRoot, id, layer);
            if (pipe) {
                PP.push(pipe);
                counts.pipes++;
            }
            return;
        }
        // Point entities and line-based entities
        var result = _reconstructPointEntity(el, type, id, layer);
        if (result && result.obj) {
            var arrName = result._arr;
            // Push to the correct global array
            if (arrName === 'EL_SOCKETS' && typeof EL_SOCKETS !== 'undefined') {
                EL_SOCKETS.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'EL_DBS' && typeof EL_DBS !== 'undefined') {
                EL_DBS.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'EL_RACEWAYS' && typeof EL_RACEWAYS !== 'undefined') {
                EL_RACEWAYS.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'EL_CTRAYS' && typeof EL_CTRAYS !== 'undefined') {
                EL_CTRAYS.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'PV' && typeof PV !== 'undefined') {
                PV.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'PX' && typeof PX !== 'undefined') {
                PX.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'PF' && typeof PF !== 'undefined') {
                PF.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'LV_DEVICES' && typeof LV_DEVICES !== 'undefined') {
                LV_DEVICES.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'IT' && typeof IT !== 'undefined') {
                IT.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'VRF_ITEMS' && typeof VRF_ITEMS !== 'undefined') {
                VRF_ITEMS.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'ARCH_WALLS' && typeof ARCH_WALLS !== 'undefined') {
                ARCH_WALLS.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'ARCH_DOORS' && typeof ARCH_DOORS !== 'undefined') {
                ARCH_DOORS.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'ARCH_WINDOWS' && typeof ARCH_WINDOWS !== 'undefined') {
                ARCH_WINDOWS.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'GAS_PIPES' && typeof GAS_PIPES !== 'undefined') {
                GAS_PIPES.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'VESDA_CONDUITS' && typeof VESDA_CONDUITS !== 'undefined') {
                VESDA_CONDUITS.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'PIPE_SOURCES' && typeof PIPE_SOURCES !== 'undefined') {
                PIPE_SOURCES.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'RISERS' && typeof RISERS !== 'undefined') {
                RISERS.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'EQ_GT' && typeof EQ_GT !== 'undefined') {
                EQ_GT.push(result.obj);
                counts.other++;
            }
            else if (arrName === 'EQ_LS' && typeof EQ_LS !== 'undefined') {
                EQ_LS.push(result.obj);
                counts.other++;
            }
        }
    });
    var total = counts.ducts + counts.pipes + counts.other;
    if (total === 0) {
        alert('SVG was recognized as MEP but no elements could be reconstructed.');
        return;
    }
    draw();
    showToast('SVG imported: ' + counts.ducts + ' ducts, ' + counts.pipes + ' pipes, ' + counts.other + ' other elements', 'green');
}
// Import foreign (non-MEP) SVG as background image
function _importForeignSvg(svgStr, filename) {
    var blob = new Blob([svgStr], { type: 'image/svg+xml' });
    var url = URL.createObjectURL(blob);
    var img = new Image();
    img.onload = function () {
        bgImgObj = img;
        bgOrigW = img.width || 1000;
        bgOrigH = img.height || 800;
        bgFit = 'fit';
        bgAlpha = 0.4;
        bgLocked = false;
        bgRotation = 0;
        document.getElementById('imgBar').classList.add('vis');
        document.getElementById('imgInfo').textContent = filename + ' (SVG background)';
        draw();
        showToast('Foreign SVG imported as background layer', 'blue');
    };
    img.onerror = function () {
        alert('Failed to load SVG as background image.');
        URL.revokeObjectURL(url);
    };
    img.src = url;
}
console.log('✅ SVG Export Engine loaded');
//# sourceMappingURL=svg-export.js.map