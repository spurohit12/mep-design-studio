// @ts-nocheck
// MEP Design Studio V9.22 — MAARS TECH ENGINEERS
// Developed by MAARS TECH ENGINEERS, 116, Damji Shamji Udhyog Bhavan
// Veera Desai Road, Andheri (W), Mumbai 400053
// M: +91-9820414503, +91-7977849838 | Email: virajbes@gmail.com | Sandeep Purohti
// ═══ PLUMBING MODULE — Pipes, Fittings, Fire Protection, Valves ═══
function drawPipe(p) {
    if (typeof PIPE_SYS === 'undefined')
        return;
    const sys = PIPE_SYS[p.sys] || { col: '#333', dash: [], lw: 1 };
    const x1 = p.start.x, y1 = p.start.y, x2 = p.end.x, y2 = p.end.y;
    // ═══ CRITICAL PIPE HIGHLIGHT (highest pressure loss / lowest available) ═══
    if (p === _highlightCriticalPipe || p === _highlightMaxLossPipe) {
        cx.save();
        var _pulse = 0.5 + 0.5 * Math.sin(Date.now() / 300);
        var isCritical = (p === _highlightCriticalPipe);
        var hlCol = isCritical ? 'rgba(211,47,47,' + (_pulse * 0.6 + 0.2) + ')' : 'rgba(230,126,34,' + (_pulse * 0.5 + 0.2) + ')';
        // Glow outer
        cx.strokeStyle = hlCol;
        cx.lineWidth = Math.max(10, 14 / zm);
        cx.lineCap = 'round';
        cx.setLineDash([]);
        cx.beginPath();
        cx.moveTo(x1, y1);
        cx.lineTo(x2, y2);
        cx.stroke();
        // Solid inner
        cx.strokeStyle = isCritical ? '#D32F2F' : '#E65100';
        cx.lineWidth = Math.max(3, 5 / zm);
        cx.setLineDash([8 / zm, 4 / zm]);
        cx.beginPath();
        cx.moveTo(x1, y1);
        cx.lineTo(x2, y2);
        cx.stroke();
        cx.setLineDash([]);
        // Endpoint diamonds
        var dm = 6 / zm;
        cx.fillStyle = isCritical ? '#D32F2F' : '#E65100';
        cx.strokeStyle = '#fff';
        cx.lineWidth = 1.5 / zm;
        [x1, y1, x2, y2].forEach(function (v, i, a) {
            if (i % 2 !== 0)
                return;
            var ex = a[i], ey = a[i + 1];
            cx.beginPath();
            cx.moveTo(ex, ey - dm);
            cx.lineTo(ex + dm, ey);
            cx.lineTo(ex, ey + dm);
            cx.lineTo(ex - dm, ey);
            cx.closePath();
            cx.fill();
            cx.stroke();
        });
        // Labels
        var hmx = (x1 + x2) / 2, hmy = (y1 + y2) / 2;
        var hlFs = 10 / zm;
        // Background box
        cx.font = 'bold ' + hlFs + 'px Outfit';
        var hlLabel = isCritical ? '\u26a0 LOW PRESSURE: ' + (p._pressureAvail || 0).toFixed(2) + ' bar' : '\u26a0 MAX LOSS: ' + (p._frictionTotal || 0).toFixed(3) + ' bar';
        var hlW = cx.measureText(hlLabel).width;
        cx.fillStyle = 'rgba(255,255,255,0.92)';
        cx.fillRect(hmx - hlW / 2 - 4 / zm, hmy - hlFs - 8 / zm, hlW + 8 / zm, hlFs * 2.8 + 4 / zm);
        cx.strokeStyle = isCritical ? '#D32F2F' : '#E65100';
        cx.lineWidth = 1.5 / zm;
        cx.strokeRect(hmx - hlW / 2 - 4 / zm, hmy - hlFs - 8 / zm, hlW + 8 / zm, hlFs * 2.8 + 4 / zm);
        // Text
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillStyle = isCritical ? '#C62828' : '#BF360C';
        cx.fillText(hlLabel, hmx, hmy - 3 / zm);
        cx.font = 7 / zm + 'px Outfit';
        cx.fillStyle = '#666';
        cx.fillText(p.tag + ' \u00d8' + p.size + ' | Press ESC to clear', hmx, hmy + hlFs * 0.9);
        cx.restore();
        // Animate pulse
        if (!window._critPipeAnimFrame) {
            window._critPipeAnimFrame = true;
            requestAnimationFrame(function () { window._critPipeAnimFrame = false; if (_highlightCriticalPipe || _highlightMaxLossPipe)
                draw(); });
        }
    }
    // ═══ CRITICAL PATH HIGHLIGHT (array of pipes) ═══
    if (_highlightCriticalPath && _highlightCriticalPath.indexOf(p.tag) >= 0) {
        cx.save();
        // BRIGHT RED THICK LINE - Very simple, very visible
        cx.strokeStyle = '#FF0000'; // Pure red
        cx.lineWidth = 8 / zm; // Thick line
        cx.lineCap = 'round';
        cx.setLineDash([]);
        cx.beginPath();
        cx.moveTo(x1, y1);
        cx.lineTo(x2, y2);
        cx.stroke();
        // White center line for contrast
        cx.strokeStyle = '#FFFFFF';
        cx.lineWidth = 4 / zm;
        cx.beginPath();
        cx.moveTo(x1, y1);
        cx.lineTo(x2, y2);
        cx.stroke();
        // Red dashed line on top
        cx.strokeStyle = '#FF0000';
        cx.lineWidth = 2 / zm;
        cx.setLineDash([10 / zm, 5 / zm]);
        cx.beginPath();
        cx.moveTo(x1, y1);
        cx.lineTo(x2, y2);
        cx.stroke();
        cx.setLineDash([]);
        cx.restore();
    }
    // ═══ DISCONNECTED FIRE PIPE SYMBOLS (Revit-style) - ALWAYS VISIBLE ═══
    if (sys.isFire) {
        var isSource = p._isSource || p._isInlet || false;
        var startIsCapped = false;
        var endIsCapped = false;
        // Check each endpoint for connections
        var startConnected = false;
        var endConnected = false;
        // ═══ SOURCE MARKER — Green diamond at stored source endpoint ═══
        if (isSource) {
            cx.save();
            // Use stored endpoint coordinates (set by ctxMarkFireSource or _findFireSource)
            var srcEndX = p._sourceEndX, srcEndY = p._sourceEndY;
            // Fallback: if not stored, use start endpoint closest to pipe start
            if (srcEndX === undefined || srcEndY === undefined) {
                srcEndX = x1;
                srcEndY = y1;
            }
            var srcR = 14 / zm;
            // Green diamond at endpoint
            cx.fillStyle = '#2E7D32';
            cx.strokeStyle = '#fff';
            cx.lineWidth = 2 / zm;
            cx.beginPath();
            cx.moveTo(srcEndX, srcEndY - srcR);
            cx.lineTo(srcEndX + srcR, srcEndY);
            cx.lineTo(srcEndX, srcEndY + srcR);
            cx.lineTo(srcEndX - srcR, srcEndY);
            cx.closePath();
            cx.fill();
            cx.stroke();
            // Water drop icon
            cx.fillStyle = '#fff';
            cx.font = 'bold ' + fsPx(8) + 'px Outfit';
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            cx.fillText('💧', srcEndX, srcEndY);
            // Label
            cx.fillStyle = '#1B5E20';
            cx.font = 'bold ' + Math.max(3, ductLabelSize) / zm + 'px JetBrains Mono';
            cx.textBaseline = 'top';
            cx.fillText('SOURCE', srcEndX, srcEndY + srcR + 2 / zm);
            cx.restore();
            startConnected = true; // Source endpoint doesn't need connection warning
        }
        PP.forEach(function (other) {
            if (other.id === p.id)
                return;
            if (!PIPE_SYS[other.sys] || !PIPE_SYS[other.sys].isFire)
                return;
            // Check if start point connects to other pipe
            var distStart1 = Math.sqrt((p.start.x - other.start.x) ** 2 + (p.start.y - other.start.y) ** 2);
            var distStart2 = Math.sqrt((p.start.x - other.end.x) ** 2 + (p.start.y - other.end.y) ** 2);
            if (distStart1 < 20 || distStart2 < 20)
                startConnected = true;
            // Check if end point connects to other pipe
            var distEnd1 = Math.sqrt((p.end.x - other.start.x) ** 2 + (p.end.y - other.end.y) ** 2);
            var distEnd2 = Math.sqrt((p.end.x - other.end.x) ** 2 + (p.end.y - other.end.y) ** 2);
            if (distEnd1 < 20 || distEnd2 < 20)
                endConnected = true;
        });
        // Check if endpoints connect to fittings
        PF.forEach(function (f) {
            if (!PIPE_SYS[f.sys] || !PIPE_SYS[f.sys].isFire)
                return;
            var distStart = Math.sqrt((p.start.x - f.x) ** 2 + (p.start.y - f.y) ** 2);
            var distEnd = Math.sqrt((p.end.x - f.x) ** 2 + (p.end.y - f.y) ** 2);
            if (distStart < 20) {
                startConnected = true;
                if (f.tp === 'cap')
                    startIsCapped = true;
            }
            if (distEnd < 20) {
                endConnected = true;
                if (f.tp === 'cap')
                    endIsCapped = true;
            }
        });
        // Check if endpoints connect to sprinklers (via drops)
        var dropPipes = PP.filter(function (dp) { return dp._isFireDrop; });
        dropPipes.forEach(function (dp) {
            var distStart = Math.sqrt((p.start.x - dp.start.x) ** 2 + (p.start.y - dp.start.y) ** 2);
            var distEnd = Math.sqrt((p.end.x - dp.end.x) ** 2 + (p.end.y - dp.end.y) ** 2);
            if (distStart < 20)
                startConnected = true;
            if (distEnd < 20)
                endConnected = true;
        });
        var hasDisconnection = !startConnected || !endConnected;
        // OPTIONAL: Yellow highlight entire pipe when button pressed
        if (_showDisconnectedPipes && hasDisconnection) {
            cx.save();
            cx.strokeStyle = '#FFEB3B';
            cx.lineWidth = 8 / zm;
            cx.lineCap = 'round';
            cx.setLineDash([]);
            cx.beginPath();
            cx.moveTo(x1, y1);
            cx.lineTo(x2, y2);
            cx.stroke();
            cx.restore();
        }
        // ALWAYS DRAW: Symbols at unconnected endpoints (Red X = error, Gray Cap = intentional)
        cx.save();
        if (!startConnected && !isSource) {
            var sx = p.start.x, sy = p.start.y;
            var r = 10 / zm;
            if (startIsCapped) {
                // GRAY CAP symbol (intentional closure for future provision)
                cx.fillStyle = '#757575';
                cx.strokeStyle = '#FFFFFF';
                cx.lineWidth = 2 / zm;
                cx.beginPath();
                cx.arc(sx, sy, r, 0, Math.PI * 2);
                cx.fill();
                cx.stroke();
                // White cap icon (rectangle)
                cx.fillStyle = '#FFFFFF';
                var capW = r * 0.8, capH = r * 0.5;
                cx.fillRect(sx - capW / 2, sy - capH / 2, capW, capH);
            }
            else {
                // RED X symbol (ERROR - missing connection!)
                cx.fillStyle = '#FF1744';
                cx.strokeStyle = '#FFFFFF';
                cx.lineWidth = 2 / zm;
                cx.beginPath();
                cx.arc(sx, sy, r, 0, Math.PI * 2);
                cx.fill();
                cx.stroke();
                // White X inside
                cx.strokeStyle = '#FFFFFF';
                cx.lineWidth = 2.5 / zm;
                cx.lineCap = 'round';
                var xSize = r * 0.55;
                cx.beginPath();
                cx.moveTo(sx - xSize, sy - xSize);
                cx.lineTo(sx + xSize, sy + xSize);
                cx.moveTo(sx - xSize, sy + xSize);
                cx.lineTo(sx + xSize, sy - xSize);
                cx.stroke();
            }
        }
        if (!endConnected) {
            var ex = p.end.x, ey = p.end.y;
            var r = 10 / zm;
            if (endIsCapped) {
                // GRAY CAP symbol (intentional closure for future provision)
                cx.fillStyle = '#757575';
                cx.strokeStyle = '#FFFFFF';
                cx.lineWidth = 2 / zm;
                cx.beginPath();
                cx.arc(ex, ey, r, 0, Math.PI * 2);
                cx.fill();
                cx.stroke();
                // White cap icon
                cx.fillStyle = '#FFFFFF';
                var capW = r * 0.8, capH = r * 0.5;
                cx.fillRect(ex - capW / 2, ey - capH / 2, capW, capH);
            }
            else {
                // RED X symbol (ERROR - missing connection!)
                cx.fillStyle = '#FF1744';
                cx.strokeStyle = '#FFFFFF';
                cx.lineWidth = 2 / zm;
                cx.beginPath();
                cx.arc(ex, ey, r, 0, Math.PI * 2);
                cx.fill();
                cx.stroke();
                // White X inside
                cx.strokeStyle = '#FFFFFF';
                cx.lineWidth = 2.5 / zm;
                cx.lineCap = 'round';
                var xSize = r * 0.55;
                cx.beginPath();
                cx.moveTo(ex - xSize, ey - xSize);
                cx.lineTo(ex + xSize, ey + xSize);
                cx.moveTo(ex - xSize, ey + xSize);
                cx.lineTo(ex + xSize, ey - xSize);
                cx.stroke();
            }
        }
        cx.restore();
    }
    cx.save();
    // ═══ SINGLE-LINE PIPE RENDERING (2D mode uses drawAllPipes2D_Full instead) ═══
    cx.strokeStyle = sys.col;
    if (sys.isRef) {
        cx.lineWidth = 1 / zm;
        cx.lineCap = 'butt';
    }
    else {
        cx.lineWidth = lwThin();
    }
    cx.setLineDash(sys.dash.map(d => d / zm));
    cx.beginPath();
    cx.moveTo(x1, y1);
    cx.lineTo(x2, y2);
    cx.stroke();
    cx.setLineDash([]);
    // Determine MEP category for this pipe
    var mepCat = sys.isFire ? 'fire' : 'pipe';
    var mfs = getMepFs(mepCat);
    var msub = getMepSub(mepCat);
    var mShow = getMepShow(mepCat);
    // Per-pipe text hide
    if (p._hideText)
        mShow = false;
    // Size label — SCREEN SPACE font (stays readable at all zoom levels like HVAC)
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const len = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2) / ppm;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    cx.save();
    cx.translate(mx, my);
    let rAng = ang;
    if (rAng > Math.PI / 2)
        rAng -= Math.PI;
    if (rAng < -Math.PI / 2)
        rAng += Math.PI;
    cx.rotate(rAng);
    // ═══ LABELS REMOVED - Now using REVIT-STYLE SEPARATE ANNOTATIONS ═══
    // All pipe labels are now in the ANNOTATIONS array (drawn separately)
    // Use autoGenerateAnnotations() to create labels for all pipes
    // This ensures text is ALWAYS readable regardless of zoom level!
    cx.restore();
    // Segment labels will be drawn AFTER all pipes to ensure they're on top
    // Connectors at ends — small CAD-style dots
    cx.fillStyle = sys.col;
    cx.beginPath();
    cx.arc(x1, y1, 1.5 / zm, 0, Math.PI * 2);
    cx.fill();
    cx.beginPath();
    cx.arc(x2, y2, 1.5 / zm, 0, Math.PI * 2);
    cx.fill();
    // ═══ SLOPE ARROW for drainage pipes (WST/SOL/DRN/RWP) ═══
    if (sys.isPlumb && !sys.isSupply && p.slope && p.slope > 0) {
        var sAng = Math.atan2(y2 - y1, x2 - x1);
        var sMx = (x1 + x2) / 2, sMy = (y1 + y2) / 2;
        var sLen = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
        if (sLen > 40 / zm) {
            cx.save();
            cx.translate(sMx, sMy);
            cx.rotate(sAng);
            // Small slope triangle
            var sArrSz = 5 / zm;
            cx.fillStyle = sys.col;
            cx.globalAlpha = 0.6;
            cx.beginPath();
            cx.moveTo(sArrSz * 1.5, 0);
            cx.lineTo(-sArrSz, -sArrSz * 0.7);
            cx.lineTo(-sArrSz, sArrSz * 0.7);
            cx.closePath();
            cx.fill();
            cx.globalAlpha = 1;
            // Slope value
            cx.font = Math.max(3, ductSubLabelSize) / zm + 'px JetBrains Mono';
            cx.fillStyle = sys.col;
            cx.textAlign = 'center';
            cx.textBaseline = 'bottom';
            cx.fillText((p.slope || 1) + '%', 0, -sArrSz * 1.2);
            cx.restore();
        }
    }
    // ═══ INLINE SIZE LABEL for plumbing pipes (Ø-style) ═══
    if (sys.isPlumb && !p._hideText) {
        var pLen2 = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
        if (pLen2 > 50 / zm) {
            var pMx = (x1 + x2) / 2, pMy = (y1 + y2) / 2;
            var p1ox = p._labelOx || 0, p1oy = p._labelOy || 0;
            var pAng2 = Math.atan2(y2 - y1, x2 - x1);
            var prAng = pAng2;
            if (prAng > Math.PI / 2)
                prAng -= Math.PI;
            if (prAng < -Math.PI / 2)
                prAng += Math.PI;
            cx.save();
            cx.translate(pMx + p1ox, pMy + p1oy);
            cx.rotate(prAng);
            var pFs = Math.max(3, ductLabelSize) / zm;
            var pLbl = p._labelText || ('Ø' + (p.size || '?'));
            cx.font = 'bold ' + pFs + 'px JetBrains Mono';
            var pTw = cx.measureText(pLbl).width;
            // Selection highlight
            if (typeof selPipeLabel !== 'undefined' && selPipeLabel && selPipeLabel.id === p.id) {
                cx.strokeStyle = '#2196F3';
                cx.lineWidth = 1.5 / zm;
                cx.setLineDash([3 / zm, 2 / zm]);
                cx.strokeRect(-pTw / 2 - 4 / zm, -pFs * 0.9, pTw + 8 / zm, pFs * 1.8);
                cx.setLineDash([]);
            }
            // Background pill
            cx.fillStyle = 'rgba(255,255,255,0.85)';
            if (cx.roundRect) {
                cx.beginPath();
                cx.roundRect(-pTw / 2 - 2 / zm, -pFs * 0.7, pTw + 4 / zm, pFs * 1.4, 2 / zm);
                cx.fill();
            }
            else {
                cx.fillRect(-pTw / 2 - 2 / zm, -pFs * 0.7, pTw + 4 / zm, pFs * 1.4);
            }
            cx.strokeStyle = sys.col;
            cx.lineWidth = lwThin();
            if (cx.roundRect) {
                cx.beginPath();
                cx.roundRect(-pTw / 2 - 2 / zm, -pFs * 0.7, pTw + 4 / zm, pFs * 1.4, 2 / zm);
                cx.stroke();
            }
            else {
                cx.strokeRect(-pTw / 2 - 2 / zm, -pFs * 0.7, pTw + 4 / zm, pFs * 1.4);
            }
            cx.fillStyle = sys.col;
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            cx.fillText(pLbl, 0, 0);
            cx.restore();
        }
    }
    // ═══ VERTICAL PIPE INDICATOR — Short stub with up/down arrow ═══
    if (p._isVertical) {
        var vMx = (x1 + x2) / 2, vMy = (y1 + y2) / 2;
        var vDir = p._vertDir || 'down';
        var vLen = p._vertLength || 0;
        cx.save();
        // Thin line for vertical stub
        cx.strokeStyle = sys.col;
        cx.lineWidth = lwThin();
        cx.setLineDash([]);
        cx.beginPath();
        cx.moveTo(x1, y1);
        cx.lineTo(x2, y2);
        cx.stroke();
        // Direction arrow at midpoint
        cx.fillStyle = sys.col;
        var arrSz = 6 / zm;
        if (vDir === 'down') {
            cx.beginPath();
            cx.moveTo(vMx, vMy + arrSz);
            cx.lineTo(vMx - arrSz * 0.6, vMy - arrSz * 0.3);
            cx.lineTo(vMx + arrSz * 0.6, vMy - arrSz * 0.3);
            cx.closePath();
            cx.fill();
        }
        else {
            cx.beginPath();
            cx.moveTo(vMx, vMy - arrSz);
            cx.lineTo(vMx - arrSz * 0.6, vMy + arrSz * 0.3);
            cx.lineTo(vMx + arrSz * 0.6, vMy + arrSz * 0.3);
            cx.closePath();
            cx.fill();
        }
        // Length label
        if (vLen > 0) {
            cx.font = 'bold ' + 6 / zm + 'px JetBrains Mono';
            cx.textAlign = 'center';
            cx.textBaseline = 'bottom';
            var vLbl = (vLen >= 1000) ? ((vLen / 1000).toFixed(1) + 'm') : (vLen + 'mm');
            var vtw = cx.measureText(vLbl).width;
            cx.fillStyle = 'rgba(255,255,255,0.85)';
            cx.fillRect(vMx - vtw / 2 - 2 / zm, vMy - arrSz - Math.max(6, 8 / zm), vtw + 4 / zm, Math.max(6, 8 / zm));
            cx.fillStyle = sys.col;
            cx.fillText(vLbl, vMx, vMy - arrSz - 1 / zm);
        }
        cx.restore();
    }
    // INLET ARROW: Show at pipe start if it's a supply pipe and start is not connected to another pipe
    if (sys.isSupply && p._isInlet) {
        var iang = Math.atan2(y2 - y1, x2 - x1);
        cx.save();
        cx.translate(x1, y1);
        cx.rotate(iang);
        // Arrow body
        cx.strokeStyle = sys.col;
        cx.lineWidth = lwMed();
        cx.beginPath();
        cx.moveTo(-18 / zm, 0);
        cx.lineTo(0, 0);
        cx.stroke();
        // Arrowhead
        cx.fillStyle = sys.col;
        cx.beginPath();
        cx.moveTo(0, 0);
        cx.lineTo(-6 / zm, -4 / zm);
        cx.lineTo(-6 / zm, 4 / zm);
        cx.closePath();
        cx.fill();
        // Inlet label: Pressure + Flow
        if (p._inletPressure || p._inletFlow) {
            cx.rotate(-iang); // Un-rotate for horizontal text
            cx.font = 'bold ' + (msub / zm) + 'px JetBrains Mono';
            cx.textAlign = 'right';
            cx.textBaseline = 'middle';
            cx.fillStyle = '#C62828';
            var ilbl = '';
            if (p._inletPressure)
                ilbl += p._inletPressure + ' kPa';
            if (p._inletFlow)
                ilbl += (ilbl ? ' | ' : '') + p._inletFlow + ' L/s';
            cx.fillText(ilbl, x1 - 22 / zm * Math.cos(iang), y1 - 22 / zm * Math.sin(iang));
            // Min suggested label
            cx.fillStyle = '#2E7D32';
            cx.font = ((msub - 1) / zm) + 'px JetBrains Mono';
            cx.fillText('Min Ø' + p.size + ' ' + sys.abbr, x1 - 22 / zm * Math.cos(iang), y1 - 22 / zm * Math.sin(iang) + 7 / zm);
        }
        cx.restore();
    }
    // ═══ FLOW ARROW on Fire Drop pipes — shows sprinkler is connected ═══
    if (p._isFireDrop && p._connFixture) {
        var _fdAng = Math.atan2(y2 - y1, x2 - x1);
        var _fdLen = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
        var _fdIsFlexidrop = (p._flexidrop && p._flexidrop.startsWith && p._flexidrop.startsWith('FD'));
        var _fdIsRigid = (p._flexidrop && p._flexidrop.startsWith && p._flexidrop.startsWith('RD'));
        var _fdInfo = typeof FLEXIDROP_DB !== 'undefined' ? FLEXIDROP_DB[p._flexidrop] : null;
        // ── FLEXIDROP: Visible wavy/coiled line ──
        if (_fdIsFlexidrop) {
            cx.strokeStyle = '#E65100';
            cx.lineWidth = 3 / zm;
            cx.setLineDash([]);
            // Draw wavy/coiled flexidrop line
            var _fWaves = Math.max(3, Math.floor(_fdLen / (12 / zm)));
            var _fAmp = 4 / zm;
            cx.beginPath();
            cx.moveTo(x1, y1);
            for (var _fw = 1; _fw <= _fWaves; _fw++) {
                var _ft = _fw / _fWaves;
                var _fpx = x1 + (x2 - x1) * _ft, _fpy = y1 + (y2 - y1) * _ft;
                var _fPerp = ((_fw % 2) ? 1 : -1) * _fAmp;
                var _fperpX = -Math.sin(_fdAng) * _fPerp, _fperpY = Math.cos(_fdAng) * _fPerp;
                cx.quadraticCurveTo(_fpx - ((x2 - x1) / (2 * _fWaves)) + _fperpX, _fpy - ((y2 - y1) / (2 * _fWaves)) + _fperpY, _fpx, _fpy);
            }
            cx.stroke();
            // Outer glow
            cx.strokeStyle = 'rgba(230,126,34,0.2)';
            cx.lineWidth = 7 / zm;
            cx.beginPath();
            cx.moveTo(x1, y1);
            cx.lineTo(x2, y2);
            cx.stroke();
        }
        else {
            // ── RIGID DROP: Solid thick line ──
            cx.strokeStyle = '#D50000';
            cx.lineWidth = 2.5 / zm;
            cx.setLineDash([3 / zm, 2 / zm]);
            cx.beginPath();
            cx.moveTo(x1, y1);
            cx.lineTo(x2, y2);
            cx.stroke();
            cx.setLineDash([]);
        }
        // Small flow arrow NEAR pipe junction (at 25%) pointing toward sprinkler
        var _fdPct = 0.25;
        var _fdAx = x1 + (x2 - x1) * _fdPct, _fdAy = y1 + (y2 - y1) * _fdPct;
        cx.save();
        cx.translate(_fdAx, _fdAy);
        cx.rotate(_fdAng);
        cx.fillStyle = _fdIsFlexidrop ? '#E65100' : '#D50000';
        // Small compact arrowhead
        cx.beginPath();
        cx.moveTo(5 / zm, 0);
        cx.lineTo(-2.5 / zm, -3.5 / zm);
        cx.lineTo(-2.5 / zm, 3.5 / zm);
        cx.closePath();
        cx.fill();
        cx.strokeStyle = '#fff';
        cx.lineWidth = lwThin();
        cx.stroke();
        cx.restore();
        // Solid dot on pipe junction point (where drop meets header)
        cx.fillStyle = _fdIsFlexidrop ? '#E65100' : '#D50000';
        cx.beginPath();
        cx.arc(x1, y1, 4 / zm, 0, Math.PI * 2);
        cx.fill();
        cx.strokeStyle = '#fff';
        cx.lineWidth = 1 / zm;
        cx.stroke();
        // Small green dot at sprinkler end
        cx.fillStyle = '#2E7D32';
        cx.beginPath();
        cx.arc(x2, y2, 1.2 / zm, 0, Math.PI * 2);
        cx.fill();
        // ═══ FLEXIDROP / DROP TYPE LABEL — REMOVED: Use annotations instead ═══
        // ═══ REDUCER SYMBOL at sprinkler end (25→15mm) ═══
        if (p._reducerAtEnd) {
            var _rdPct = 0.85;
            var _rdX = x1 + (x2 - x1) * _rdPct, _rdY = y1 + (y2 - y1) * _rdPct;
            cx.save();
            cx.translate(_rdX, _rdY);
            cx.rotate(_fdAng);
            var _rdBig = 5 / zm, _rdSmall = 2.5 / zm, _rdLen = 6 / zm;
            cx.fillStyle = '#FF6F00';
            cx.strokeStyle = '#E65100';
            cx.lineWidth = 1 / zm;
            cx.beginPath();
            cx.moveTo(-_rdLen, -_rdBig);
            cx.lineTo(_rdLen, -_rdSmall);
            cx.lineTo(_rdLen, _rdSmall);
            cx.lineTo(-_rdLen, _rdBig);
            cx.closePath();
            cx.fill();
            cx.stroke();
            // Reducer label — REMOVED: Use annotations instead
            cx.restore();
        }
    }
    cx.restore();
}
// Draw pipe fitting
function drawPipeFitting(f) {
    if (typeof PIPE_SYS === 'undefined')
        return;
    const sys = PIPE_SYS[f.sys] || { col: '#333' };
    var isPlumb = sys.isPlumb || false;
    var isFire = sys.isFire || false;
    var col = sys.col;
    cx.save();
    cx.translate(f.x, f.y);
    if (f._angle)
        cx.rotate(f._angle);
    // Suppress ALL text on fire pipe fittings — clean CAD output
    // Also suppress text on junction-type fittings (elbows, tees, crosses, reducers) — user requested hide fitting text
    var _isJunctionType = (f.tp === 'elbow90' || f.tp === 'bend90LR' || f.tp === 'elbow45' || f.tp === 'bend45LR' || f.tp === 'bend2245' || f.tp === 'bend1130' || f.tp === 'tee' || f.tp === 'sweepTee' || f.tp === 'cross' || f.tp === 'reducer' || f.tp === 'yJoint' || f.tp === 'reducingY' || f.tp === 'comboYTee' || f.tp === 'doubleY');
    var _origFillText = null;
    if (isFire || _isJunctionType) {
        _origFillText = cx.fillText;
        cx.fillText = function () { };
    }
    var r = isPlumb ? Math.max(8, 10 / zm) : 8 / zm;
    var sz = parseInt(f.size) || 50;
    // Scale fitting symbol to pipe size for plumbing
    if (isPlumb) {
        r = Math.max(6 / zm, Math.min(16 / zm, (sz / 50) * 8 / zm));
    }
    cx.strokeStyle = col;
    cx.lineWidth = lwMed();
    // ═══ ELBOW 90° — Curved arc with walls ═══
    if (f.tp === 'elbow90' || f.tp === 'bend90LR') {
        cx.beginPath();
        cx.arc(0, 0, r * 1.3, 0, Math.PI / 2);
        cx.lineTo(0, r * 0.5);
        cx.arc(0, 0, r * 0.5, Math.PI / 2, 0, true);
        cx.closePath();
        cx.stroke();
        // Direction indicators
        cx.lineWidth = Math.min(0.5 / zm, 0.8);
        cx.beginPath();
        cx.moveTo(r * 1.3, 0);
        cx.lineTo(r * 1.8, 0);
        cx.stroke();
        cx.beginPath();
        cx.moveTo(0, r * 1.3);
        cx.lineTo(0, r * 1.8);
        cx.stroke();
        // Center dot
        cx.fillStyle = col;
        cx.beginPath();
        cx.arc(0, 0, 1 / zm, 0, Math.PI * 2);
        cx.fill();
    }
    // ═══ ELBOW 45° — Shallow arc ═══
    else if (f.tp === 'elbow45' || f.tp === 'bend45LR') {
        cx.fillStyle = 'rgba(255,255,255,0)';
        cx.beginPath();
        cx.arc(0, 0, r * 1.3, 0, Math.PI / 4);
        cx.lineTo(Math.cos(Math.PI / 4) * r * 0.5, Math.sin(Math.PI / 4) * r * 0.5);
        cx.arc(0, 0, r * 0.5, Math.PI / 4, 0, true);
        cx.closePath();
        cx.fill();
        cx.stroke();
        if (showAllLabels) {
            cx.fillStyle = col;
            cx.font = Math.max(3, ductSubLabelSize) / zm + 'px JetBrains Mono';
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            cx.fillText('45°', 0, -r * 0.3);
        }
    }
    // ═══ 22.5° / 11.25° BENDS ═══
    else if (f.tp === 'bend2245' || f.tp === 'bend1130') {
        var sweepAng = f.tp === 'bend2245' ? Math.PI / 8 : Math.PI / 16;
        cx.fillStyle = 'rgba(255,255,255,0)';
        cx.beginPath();
        cx.arc(0, 0, r * 1.2, 0, sweepAng);
        cx.lineTo(Math.cos(sweepAng) * r * 0.6, Math.sin(sweepAng) * r * 0.6);
        cx.arc(0, 0, r * 0.6, sweepAng, 0, true);
        cx.closePath();
        cx.fill();
        cx.stroke();
        if (showAllLabels) {
            cx.fillStyle = col;
            cx.font = Math.max(3, ductSubLabelSize) / zm + 'px JetBrains Mono';
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            cx.fillText(f.tp === 'bend2245' ? '22½°' : '11¼°', 0, -r * 0.2);
        }
    }
    // ═══ TEE — T-shape with branch stub ═══
    else if (f.tp === 'tee' || f.tp === 'sweepTee') {
        var isSweep = (f.tp === 'sweepTee');
        cx.fillStyle = 'rgba(255,255,255,0)';
        // Main run (horizontal)
        cx.beginPath();
        cx.moveTo(-r * 1.5, -r * 0.4);
        cx.lineTo(r * 1.5, -r * 0.4);
        cx.lineTo(r * 1.5, r * 0.4);
        cx.lineTo(-r * 1.5, r * 0.4);
        cx.closePath();
        cx.fill();
        cx.stroke();
        // Branch (down)
        if (isSweep) {
            cx.beginPath();
            cx.moveTo(-r * 0.4, r * 0.4);
            cx.quadraticCurveTo(-r * 0.2, r, r * 0.1, r * 1.5);
            cx.lineTo(r * 0.5, r * 1.5);
            cx.quadraticCurveTo(r * 0.2, r, r * 0.4, r * 0.4);
            cx.closePath();
            cx.fill();
            cx.stroke();
        }
        else {
            cx.fillRect(-r * 0.4, r * 0.3, r * 0.8, r * 1.2);
            cx.strokeRect(-r * 0.4, r * 0.3, r * 0.8, r * 1.2);
        }
        if (showAllLabels) {
            cx.fillStyle = col;
            cx.font = 'bold ' + Math.max(3, ductSubLabelSize) / zm + 'px JetBrains Mono';
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            cx.fillText(isSweep ? 'ST' : 'T', 0, 0);
        }
    }
    // ═══ Y-JOINT — 45° branch with sweep ═══
    else if (f.tp === 'yJoint' || f.tp === 'reducingY' || f.tp === 'comboYTee') {
        cx.fillStyle = 'rgba(255,255,255,0)';
        // Main run
        cx.beginPath();
        cx.moveTo(-r * 1.5, -r * 0.4);
        cx.lineTo(r * 1.5, -r * 0.4);
        cx.lineTo(r * 1.5, r * 0.4);
        cx.lineTo(-r * 1.5, r * 0.4);
        cx.closePath();
        cx.fill();
        cx.stroke();
        // 45° branch
        var brW = f.tp === 'reducingY' ? r * 0.3 : r * 0.4;
        cx.beginPath();
        cx.moveTo(0, r * 0.4);
        cx.lineTo(r * 1.2, r * 1.5);
        cx.lineTo(r * 1.2 + brW, r * 1.5 - brW * 0.3);
        cx.lineTo(brW, r * 0.4);
        cx.closePath();
        cx.fill();
        cx.stroke();
        // Labels
        if (showAllLabels) {
            cx.fillStyle = col;
            cx.font = 'bold ' + Math.max(3, ductSubLabelSize) / zm + 'px JetBrains Mono';
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            cx.fillText(f.tp === 'comboYTee' ? 'CY' : 'Y', 0, 0);
        }
        if (f.tp === 'comboYTee') {
            // Extra 1/8 bend at branch end
            cx.beginPath();
            cx.arc(r * 1.2, r * 1.5, r * 0.5, 0, Math.PI / 4);
            cx.stroke();
        }
    }
    // ═══ DOUBLE-Y ═══
    else if (f.tp === 'doubleY') {
        cx.fillStyle = 'rgba(255,255,255,0)';
        cx.beginPath();
        cx.moveTo(-r * 1.5, -r * 0.4);
        cx.lineTo(r * 1.5, -r * 0.4);
        cx.lineTo(r * 1.5, r * 0.4);
        cx.lineTo(-r * 1.5, r * 0.4);
        cx.closePath();
        cx.fill();
        cx.stroke();
        // Upper branch
        cx.beginPath();
        cx.moveTo(0, -r * 0.4);
        cx.lineTo(r * 1.1, -r * 1.3);
        cx.lineTo(r * 1.5, -r * 1.1);
        cx.lineTo(r * 0.4, -r * 0.4);
        cx.closePath();
        cx.fill();
        cx.stroke();
        // Lower branch
        cx.beginPath();
        cx.moveTo(0, r * 0.4);
        cx.lineTo(r * 1.1, r * 1.3);
        cx.lineTo(r * 1.5, r * 1.1);
        cx.lineTo(r * 0.4, r * 0.4);
        cx.closePath();
        cx.fill();
        cx.stroke();
        if (showAllLabels) {
            cx.fillStyle = col;
            cx.font = 'bold ' + Math.max(3, ductSubLabelSize) / zm + 'px JetBrains Mono';
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            cx.fillText('YY', 0, 0);
        }
    }
    // ═══ CROSS / 4-WAY ═══
    else if (f.tp === 'cross') {
        cx.fillStyle = 'rgba(255,255,255,0)';
        cx.fillRect(-r * 1.5, -r * 0.4, r * 3, r * 0.8);
        cx.strokeRect(-r * 1.5, -r * 0.4, r * 3, r * 0.8);
        cx.fillRect(-r * 0.4, -r * 1.5, r * 0.8, r * 3);
        cx.strokeRect(-r * 0.4, -r * 1.5, r * 0.8, r * 3);
        if (showAllLabels) {
            cx.fillStyle = col;
            cx.font = 'bold ' + 6 / zm + 'px JetBrains Mono';
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            cx.fillText('+', 0, 1 / zm);
        }
    }
    // ═══ REDUCER — Clean CAD-style tapered symbol ═══
    else if (f.tp === 'reducer') {
        var fromSz = parseInt(f._fromSize || f.size1 || f.size || 50);
        var toSz = parseInt(f._toSize || f.size2 || (fromSz > 25 ? 25 : fromSz));
        // Standard concentric reducer: 76mm body length (IS/ASME)
        var rLen = (76 / 2 / 1000) * ppm; // Half-length = 38mm in world units
        if (rLen < 1.5 / zm)
            rLen = 1.5 / zm; // Minimum visible at extreme zoom-out
        var bigH = Math.max((Math.max(fromSz, toSz) / 2 / 1000) * ppm, 0.8 / zm);
        var smallH = Math.max((Math.min(fromSz, toSz) / 2 / 1000) * ppm, 0.4 / zm);
        // Clean thin outline — single stroke, no fill
        cx.lineWidth = lwMed();
        cx.strokeStyle = col;
        cx.beginPath();
        cx.moveTo(-rLen, -bigH); // Top-left (big end)
        cx.lineTo(rLen, -smallH); // Top-right (small end)
        cx.lineTo(rLen, smallH); // Bottom-right (small end)
        cx.lineTo(-rLen, bigH); // Bottom-left (big end)
        cx.closePath();
        cx.stroke();
        // Thin centerline
        cx.lineWidth = 0.3 / zm;
        cx.setLineDash([2 / zm, 1.5 / zm]);
        cx.beginPath();
        cx.moveTo(-rLen * 1.2, 0);
        cx.lineTo(rLen * 1.2, 0);
        cx.stroke();
        cx.setLineDash([]);
        // Size labels — clean and minimal
        if (showAllLabels) {
            cx.font = Math.max(3, ductSubLabelSize) / zm + 'px JetBrains Mono';
            cx.fillStyle = col;
            cx.textAlign = 'center';
            cx.textBaseline = 'bottom';
            var fromLbl = 'Ø' + fromSz;
            var toLbl = 'Ø' + toSz;
            cx.fillText(fromLbl, -rLen, -bigH - 1.5 / zm);
            cx.fillText(toLbl, rLen, -smallH - 1.5 / zm);
        }
    }
    // ═══ P-TRAP — U-bend with inlet/outlet ═══
    else if (f.tp === 'pTrap') {
        cx.fillStyle = 'rgba(255,255,255,0)';
        cx.lineWidth = lwMed();
        cx.beginPath();
        cx.moveTo(-r * 1.2, 0);
        cx.lineTo(-r * 0.8, 0);
        cx.arc(0, r * 0.6, r * 0.8, -Math.PI, 0, false);
        cx.lineTo(r * 1.2, 0);
        cx.stroke();
        // Water seal level
        cx.strokeStyle = '#2196F3';
        cx.lineWidth = lwMed();
        cx.setLineDash([2 / zm, 2 / zm]);
        cx.beginPath();
        cx.moveTo(-r * 0.6, r * 0.2);
        cx.lineTo(r * 0.6, r * 0.2);
        cx.stroke();
        cx.setLineDash([]);
        if (showAllLabels) {
            cx.fillStyle = col;
            cx.font = Math.max(3, ductSubLabelSize) / zm + 'px JetBrains Mono';
            cx.textAlign = 'center';
            cx.textBaseline = 'bottom';
            cx.fillText('P', 0, -2 / zm);
        }
    }
    // ═══ S-TRAP — S-bend ═══
    else if (f.tp === 'sTrap') {
        cx.lineWidth = lwMed();
        cx.beginPath();
        cx.moveTo(-r * 0.5, -r * 0.8);
        cx.arc(-r * 0.5, 0, r * 0.8, -Math.PI / 2, Math.PI / 2, false);
        cx.arc(r * 0.5, r * 0.8, r * 0.8, Math.PI * 1.5, Math.PI / 2, true);
        cx.stroke();
        cx.fillStyle = '#2196F3';
        cx.globalAlpha = 0.2;
        cx.fillRect(-r * 0.3, -r * 0.1, r * 0.6, r * 0.4);
        cx.globalAlpha = 1;
        if (showAllLabels) {
            cx.fillStyle = col;
            cx.font = Math.max(3, ductSubLabelSize) / zm + 'px JetBrains Mono';
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            cx.fillText('S', r * 0.8, -r * 0.3);
        }
    }
    // ═══ FLOOR TRAP — Square with X pattern ═══
    else if (f.tp === 'floorTrap' || f.tp === 'nhaniTrap' || f.tp === 'nhaniTrap3' || f.tp === 'nhaniTrap4' || f.tp === 'multiTrap') {
        var isMulti = (f.tp === 'nhaniTrap3' || f.tp === 'nhaniTrap4' || f.tp === 'multiTrap');
        cx.fillStyle = 'rgba(255,255,255,0)';
        cx.fillRect(-r, -r, r * 2, r * 2);
        cx.strokeRect(-r, -r, r * 2, r * 2);
        // X pattern (grate)
        cx.lineWidth = lwMed();
        cx.beginPath();
        cx.moveTo(-r * 0.7, -r * 0.7);
        cx.lineTo(r * 0.7, r * 0.7);
        cx.moveTo(r * 0.7, -r * 0.7);
        cx.lineTo(-r * 0.7, r * 0.7);
        cx.stroke();
        // Central drain hole
        cx.beginPath();
        cx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
        cx.fillStyle = col;
        cx.fill();
        // Multi-inlet indicators
        if (isMulti) {
            var nInlets = f.tp === 'nhaniTrap4' ? 4 : (f.tp === 'nhaniTrap3' ? 3 : 2);
            for (var mi = 0; mi < nInlets; mi++) {
                var mia = mi * (Math.PI * 2 / nInlets);
                cx.fillStyle = col;
                cx.beginPath();
                cx.arc(Math.cos(mia) * r * 0.7, Math.sin(mia) * r * 0.7, 2 / zm, 0, Math.PI * 2);
                cx.fill();
            }
        }
        if (showAllLabels) {
            cx.fillStyle = col;
            cx.font = 'bold ' + Math.max(3, ductSubLabelSize) / zm + 'px JetBrains Mono';
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            cx.fillText(f.tp === 'nhaniTrap' ? 'NT' : (f.tp === 'nhaniTrap3' ? 'NT3' : (f.tp === 'nhaniTrap4' ? 'NT4' : (f.tp === 'multiTrap' ? 'MT' : 'FT'))), 0, r * 1.3);
        }
    }
    // ═══ GULLY TRAP — Circle with grid ═══
    else if (f.tp === 'gullyTrap' || f.tp === 'backInlet') {
        cx.fillStyle = 'rgba(255,255,255,0)';
        cx.beginPath();
        cx.arc(0, 0, r, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
        // Grid pattern
        cx.lineWidth = lwMed();
        cx.beginPath();
        cx.moveTo(-r * 0.5, 0);
        cx.lineTo(r * 0.5, 0);
        cx.moveTo(0, -r * 0.5);
        cx.lineTo(0, r * 0.5);
        cx.stroke();
        if (showAllLabels) {
            cx.fillStyle = col;
            cx.font = 'bold ' + Math.max(3, ductSubLabelSize) / zm + 'px JetBrains Mono';
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            cx.fillText(f.tp === 'backInlet' ? 'BIG' : 'GT', 0, r * 1.3);
        }
    }
    // ═══ CLEANOUT / INSPECTION ═══
    else if (f.tp === 'cleanout' || f.tp === 'doubleClean' || f.tp === 'inspPiece' || f.tp === 'doorBend') {
        cx.fillStyle = '#fff';
        cx.beginPath();
        cx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
        cx.fill();
        cx.strokeStyle = col;
        cx.lineWidth = lwMed();
        cx.stroke();
        // Inner pattern
        cx.beginPath();
        cx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
        cx.stroke();
        // Horizontal line through center
        cx.beginPath();
        cx.moveTo(-r * 0.8, 0);
        cx.lineTo(r * 0.8, 0);
        cx.stroke();
        if (f.tp === 'doubleClean') {
            cx.beginPath();
            cx.moveTo(0, -r * 0.8);
            cx.lineTo(0, r * 0.8);
            cx.stroke();
        }
        if (showAllLabels) {
            cx.fillStyle = col;
            cx.font = 'bold ' + Math.max(3, ductSubLabelSize) / zm + 'px JetBrains Mono';
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            var lbl = f.tp === 'doubleClean' ? 'DC' : (f.tp === 'inspPiece' ? 'IP' : (f.tp === 'doorBend' ? 'DB' : 'CO'));
            cx.fillText(lbl, 0, r * 1.2);
        }
    }
    // ═══ VENT COWL ═══
    else if (f.tp === 'cowl' || f.tp === 'ventCowl') {
        cx.fillStyle = '#fff';
        cx.strokeStyle = col;
        cx.lineWidth = lwMed();
        // Mushroom cap shape
        cx.beginPath();
        cx.arc(0, -r * 0.3, r * 0.8, Math.PI, 0);
        cx.lineTo(r * 0.4, r * 0.8);
        cx.lineTo(-r * 0.4, r * 0.8);
        cx.closePath();
        cx.fill();
        cx.stroke();
        if (showAllLabels) {
            cx.fillStyle = col;
            cx.font = 'bold ' + Math.max(3, ductSubLabelSize) / zm + 'px JetBrains Mono';
            cx.textAlign = 'center';
            cx.textBaseline = 'top';
            cx.fillText('VC', 0, r);
        }
    }
    // ═══ BOTTLE TRAP ═══
    else if (f.tp === 'bottleTrap') {
        cx.fillStyle = 'rgba(200,200,200,0.2)';
        cx.strokeStyle = col;
        cx.lineWidth = lwMed();
        cx.beginPath();
        cx.ellipse(0, 0, r * 0.5, r * 0.9, 0, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
        cx.beginPath();
        cx.moveTo(0, -r * 0.9);
        cx.lineTo(0, -r * 1.4);
        cx.stroke();
        cx.fillStyle = col;
        cx.font = 4 / zm + 'px JetBrains Mono';
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText('BT', 0, 0);
    }
    // ═══ VALVES (existing) ═══
    else if (f.tp && f.tp.startsWith('valve')) {
        cx.fillStyle = '#fff';
        cx.beginPath();
        cx.moveTo(-r, 0);
        cx.lineTo(0, -r * 0.6);
        cx.lineTo(r, 0);
        cx.lineTo(0, r * 0.6);
        cx.closePath();
        cx.fill();
        cx.stroke();
        cx.fillStyle = col;
        cx.font = 'bold ' + (6 / zm) + 'px JetBrains Mono';
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText(PIPE_FIT[f.tp] ? PIPE_FIT[f.tp].symbol : 'V', 0, 1 / zm);
    }
    // ═══ COUPLING / UNION / FLANGE ═══
    else if (f.tp === 'coupling' || f.tp === 'union' || f.tp === 'flange' || f.tp === 'adaptorM' || f.tp === 'adaptorF' || f.tp === 'saddleClamp' || f.tp === 'boss' || f.tp === 'solventCem' || f.tp === 'sleeveThru') {
        cx.fillStyle = '#fff';
        cx.fillRect(-r * 0.3, -r * 0.6, r * 0.6, r * 1.2);
        cx.strokeRect(-r * 0.3, -r * 0.6, r * 0.6, r * 1.2);
        cx.beginPath();
        cx.moveTo(-r * 0.5, 0);
        cx.lineTo(r * 0.5, 0);
        cx.stroke();
        cx.fillStyle = col;
        cx.font = Math.max(3, ductSubLabelSize) / zm + 'px JetBrains Mono';
        cx.textAlign = 'center';
        cx.textBaseline = 'top';
        cx.fillText(PIPE_FIT[f.tp] ? PIPE_FIT[f.tp].symbol : f.tp.substring(0, 2).toUpperCase(), 0, r * 0.8);
    }
    // ═══ RUNNING TRAP ═══
    else if (f.tp === 'runTrap') {
        cx.lineWidth = lwMed();
        cx.beginPath();
        cx.moveTo(-r * 1.5, 0);
        cx.lineTo(-r * 0.5, 0);
        cx.arc(0, r * 0.5, r * 0.5, -Math.PI / 2 - 0.3, Math.PI + Math.PI / 2 + 0.3, false);
        cx.lineTo(r * 1.5, 0);
        cx.stroke();
        cx.fillStyle = col;
        cx.font = Math.max(3, ductSubLabelSize) / zm + 'px JetBrains Mono';
        cx.textAlign = 'center';
        cx.textBaseline = 'top';
        cx.fillText('RT', 0, r * 1.2);
    }
    // ═══ DEFAULT (generic fitting) ═══
    else {
        cx.fillStyle = '#fff';
        cx.beginPath();
        cx.arc(0, 0, r * 0.6, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
        cx.fillStyle = col;
        cx.beginPath();
        cx.arc(0, 0, 2 / zm, 0, Math.PI * 2);
        cx.fill();
        if (PIPE_FIT[f.tp]) {
            cx.font = Math.max(3, ductSubLabelSize) / zm + 'px JetBrains Mono';
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            cx.fillText(PIPE_FIT[f.tp].symbol || '', 0, r * 1);
        }
    }
    // V9.28: Universal size label for all pipe fittings (except reducer which has its own)
    if (showAllLabels && !isFire && f.tp !== 'reducer') {
        cx.fillStyle = col;
        cx.globalAlpha = 0.7;
        cx.font = Math.max(2.5, ductSubLabelSize * 0.8) / zm + 'px JetBrains Mono';
        cx.textAlign = 'center';
        cx.textBaseline = 'top';
        cx.fillText('\u00D8' + sz + 'mm', 0, r * 1.9);
        cx.globalAlpha = 1;
    }
    // Restore fillText for fire/junction fittings
    if ((isFire || _isJunctionType) && _origFillText) {
        cx.fillText = _origFillText;
    }
    cx.restore();
}
// Draw plumbing fixture (plan view)
function drawPlumbFixture(fx) {
    const info = PLUMB_FIX[fx.fxType];
    if (!info)
        return;
    cx.save();
    cx.translate(fx.x, fx.y);
    if (fx._angle)
        cx.rotate(fx._angle);
    const sc = 1 / zm;
    var _msS = fx._msc && fx._mscScale ? fx._mscScale : 1;
    const w = (info.plan.w * _msS / 2) * mm2px(1) * 10;
    const h = (info.plan.h * _msS / 2) * mm2px(1) * 10;
    cx.strokeStyle = '#333';
    cx.lineWidth = lwMed();
    cx.fillStyle = 'rgba(255,255,255,0.8)';
    // Draw based on fixture type
    if (fx.fxType === 'WC') {
        // Oval body + tank
        cx.beginPath();
        cx.ellipse(0, h * 0.15, w * 0.45, h * 0.55, 0, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
        cx.fillStyle = 'rgba(200,200,200,0.5)';
        cx.fillRect(-w * 0.35, -h, w * 0.7, h * 0.4);
        cx.strokeRect(-w * 0.35, -h, w * 0.7, h * 0.4);
    }
    else if (fx.fxType === 'WB') {
        cx.beginPath();
        cx.ellipse(0, 0, w * 0.7, h * 0.6, 0, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
        cx.beginPath();
        cx.arc(0, 0, 2 / zm, 0, Math.PI * 2);
        cx.fillStyle = '#666';
        cx.fill();
    }
    else if (fx.fxType === 'SK') {
        cx.fillRect(-w * 0.8, -h * 0.7, w * 1.6, h * 1.4);
        cx.strokeRect(-w * 0.8, -h * 0.7, w * 1.6, h * 1.4);
        cx.strokeRect(-w * 0.6, -h * 0.5, w * 0.5, h * 1);
        cx.strokeRect(w * 0.1, -h * 0.5, w * 0.5, h * 1);
    }
    else if (fx.fxType === 'SH') {
        cx.setLineDash([2 / zm, 2 / zm]);
        cx.strokeRect(-w * 0.5, -h * 0.5, w, h);
        cx.setLineDash([]);
        cx.beginPath();
        cx.arc(0, 0, w * 0.15, 0, Math.PI * 2);
        cx.stroke();
    }
    else if (fx.fxType === 'BT') {
        cx.beginPath();
        cx.moveTo(-w, -h * 0.5);
        cx.bezierCurveTo(-w, -h, w, -h, w, -h * 0.5);
        cx.lineTo(w, h * 0.5);
        cx.bezierCurveTo(w, h, -w, h, -w, h * 0.5);
        cx.closePath();
        cx.fill();
        cx.stroke();
    }
    else if (fx.fxType === 'FT') {
        cx.strokeRect(-w * 0.6, -h * 0.6, w * 1.2, h * 1.2);
        cx.beginPath();
        cx.moveTo(-w * 0.4, -w * 0.4);
        cx.lineTo(w * 0.4, w * 0.4);
        cx.moveTo(w * 0.4, -w * 0.4);
        cx.lineTo(-w * 0.4, w * 0.4);
        cx.stroke();
    }
    else if (fx.fxType === 'GY') {
        cx.beginPath();
        cx.arc(0, 0, w * 0.6, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
        // Geyser symbol — keep hot water indicator dot instead of text
        cx.fillStyle = '#c62828';
        cx.beginPath();
        cx.arc(0, 0, w * 0.15, 0, Math.PI * 2);
        cx.fill();
    }
    else if (fx.fxType === 'TAP') {
        cx.beginPath();
        cx.arc(0, 0, w * 0.4, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
        cx.beginPath();
        cx.moveTo(0, -w * 0.4);
        cx.lineTo(0, -w);
        cx.stroke();
    }
    else {
        cx.strokeRect(-w * 0.5, -h * 0.5, w, h);
    }
    // ── TAG ID — small text below fixture (draggable offset) ──
    if (fx.tag) {
        if (fx._angle) {
            cx.rotate(-fx._angle);
        }
        var _fxLox = fx._labelOx || 0, _fxLoy = fx._labelOy || 0;
        var _tagFs = 3.5 / zm;
        cx.font = 'bold ' + _tagFs + 'px "JetBrains Mono"';
        cx.textAlign = 'center';
        cx.textBaseline = 'top';
        cx.fillStyle = 'rgba(0,0,0,0.55)';
        cx.fillText(fx.tag, _fxLox, Math.max(w, h) + 2 / zm + _fxLoy);
        // Leader line when label is offset
        if (Math.abs(_fxLox) > 0.5 / zm || Math.abs(_fxLoy) > 0.5 / zm) {
            cx.strokeStyle = 'rgba(0,0,0,0.25)';
            cx.lineWidth = 0.5 / zm;
            cx.setLineDash([2 / zm, 1.5 / zm]);
            cx.beginPath();
            cx.moveTo(0, 0);
            cx.lineTo(_fxLox, Math.max(w, h) + 2 / zm + _fxLoy);
            cx.stroke();
            cx.setLineDash([]);
        }
        if (fx._angle) {
            cx.rotate(fx._angle);
        }
    }
    // Connectors
    if (info.connectors) {
        info.connectors.forEach((c, i) => {
            const csys = PIPE_SYS[c.type];
            cx.fillStyle = csys ? csys.col : '#999';
            const cx2 = c.pos === 'left' ? -w : c.pos === 'right' ? w : c.pos === 'back' ? 0 : 0;
            const cy2 = c.pos === 'top' ? -h : c.pos === 'bottom' ? h : c.pos === 'back' ? -h : i * 6 / zm;
            cx.beginPath();
            cx.arc(cx2, cy2, 1.2 / zm, 0, Math.PI * 2);
            cx.fill();
            cx.strokeStyle = csys ? csys.col : '#999';
            cx.lineWidth = lwThin();
            cx.stroke();
        });
    }
    cx.restore();
    // Elevation tag — REMOVED: Use annotations instead
    // Show connection points at realistic positions
    if (info.connectors) {
        var _msS2 = fx._msc && fx._mscScale ? fx._mscScale : 1;
        var pw = (info.plan.w * _msS2 / 2) * mm2px(1) * 10;
        var ph = (info.plan.h * _msS2 / 2) * mm2px(1) * 10;
        info.connectors.forEach(function (c, ci) {
            var csys = PIPE_SYS[c.type];
            if (!csys)
                return;
            // Position based on 'pos' field
            var cpx = 0, cpy = 0;
            switch (c.pos) {
                case 'left':
                    cpx = -pw - 4 / zm;
                    cpy = -ph * 0.3 + ci * 6 / zm;
                    break;
                case 'right':
                    cpx = pw + 4 / zm;
                    cpy = -ph * 0.3 + ci * 6 / zm;
                    break;
                case 'top':
                    cpx = (ci - (info.connectors.length - 1) / 2) * 8 / zm;
                    cpy = -ph - 4 / zm;
                    break;
                case 'bottom':
                    cpx = 0;
                    cpy = ph + 4 / zm;
                    break;
                case 'back':
                    cpx = 0;
                    cpy = -ph - 4 / zm;
                    break;
                case 'end':
                    cpx = pw + 4 / zm;
                    cpy = 0;
                    break;
                default:
                    cpx = (ci - (info.connectors.length - 1) / 2) * 8 / zm;
                    cpy = ph + 4 / zm;
            }
            // Connection dot (larger, colored)
            cx.fillStyle = csys.col;
            cx.beginPath();
            cx.arc(cpx, cpy, 3 / zm, 0, Math.PI * 2);
            cx.fill();
            cx.strokeStyle = '#fff';
            cx.lineWidth = lwMed();
            cx.stroke();
            // Short stub line from fixture to connection point
            cx.strokeStyle = csys.col;
            cx.lineWidth = 1.2 / zm;
            if (csys.dash && csys.dash.length > 0) {
                cx.setLineDash(csys.dash.map(function (d) { return d / zm; }));
            }
            var stubEnd = c.pos === 'left' ? -pw : c.pos === 'right' ? pw : 0;
            var stubEndY = c.pos === 'top' || c.pos === 'back' ? -ph : c.pos === 'bottom' ? ph : 0;
            cx.beginPath();
            cx.moveTo(stubEnd, stubEndY);
            cx.lineTo(cpx, cpy);
            cx.stroke();
            cx.setLineDash([]);
            // Label: connector info — REMOVED: Use annotations instead
            // cx.fillText(lbl,lox,loy);
            // Valve indicator
            if (c.valve) {
                cx.strokeStyle = csys.col;
                cx.lineWidth = lwMed();
                var vx = cpx, vy = cpy;
                // Small diamond for valve
                cx.beginPath();
                cx.moveTo(vx, vy - 2 / zm);
                cx.lineTo(vx + 1.5 / zm, vy);
                cx.lineTo(vx, vy + 2 / zm);
                cx.lineTo(vx - 1.5 / zm, vy);
                cx.closePath();
                cx.stroke();
            }
        });
    }
    // ═══ ALL FIXTURE TEXT REMOVED — Use annotations instead ═══
    // ── MSC BADGE — diamond icon only for MSC-placed fixtures ──
    if (fx._msc) {
        var _mscW = (info.plan.w / 2) * mm2px(1) * 10, _mscH = (info.plan.h / 2) * mm2px(1) * 10;
        cx.save();
        var _bdS = 3.5 / zm, _bdX = fx.x + _mscW + 2 / zm, _bdY = fx.y - _mscH - 2 / zm;
        cx.fillStyle = '#E65100';
        cx.beginPath();
        cx.moveTo(_bdX, _bdY - _bdS);
        cx.lineTo(_bdX + _bdS, _bdY);
        cx.lineTo(_bdX, _bdY + _bdS);
        cx.lineTo(_bdX - _bdS, _bdY);
        cx.closePath();
        cx.fill();
        cx.fillStyle = '#fff';
        cx.font = 'bold ' + (3.5 / zm) + 'px "JetBrains Mono"';
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText('M', _bdX, _bdY);
        cx.restore();
    }
}
// Place fixture
// (duplicate removed)
// ═══════════════════════════════════════════════════════
// FIRE FIGHTING SYSTEM FUNCTIONS
// ═══════════════════════════════════════════════════════
var currentFireHazard = 'ordinary_I';
var FIRE_SPRINKLERS = []; // Track placed sprinklers for calculation
function updateFireHazard() {
    currentFireHazard = document.getElementById('fireHazardSel').value;
    var hz = FIRE_HAZARD[currentFireHazard];
    if (hz)
        document.getElementById('cMode').textContent = '🔥 Hazard: ' + hz.name + ' | Max ' + hz.maxArea + 'm² per sprinkler | Density: ' + hz.designDensity + ' mm/min';
    // Refresh open sprinkler popup if present
    var spkBanner = document.getElementById('spkHazardBanner');
    if (spkBanner && typeof _updateSpkPopupHazard === 'function') {
        _updateSpkPopupHazard(currentFireHazard);
        var spkSel = document.getElementById('spkHazardSel');
        if (spkSel)
            spkSel.value = currentFireHazard;
    }
    // Refresh open FAS detector popup if present
    var fasBanner = document.getElementById('fasHazardBanner');
    if (fasBanner && typeof _updateFASPopupHazard === 'function') {
        var _fasMap = { light: 'Light', ordinary_I: 'Ordinary_I', ordinary_II: 'Ordinary_II', extra_I: 'Extra_I', extra_II: 'Extra_II' };
        var _fasKey = _fasMap[currentFireHazard] || 'Light';
        var _devType = fasBanner.dataset.devType || '';
        _updateFASPopupHazard(_fasKey, _devType);
        var fasSel = document.getElementById('fasHazardSel');
        if (fasSel)
            fasSel.value = _fasKey;
    }
    draw();
}
function placeFireValve(vType) {
    var vd = FIRE_VALVE_DB[vType];
    if (!vd) {
        alert('Unknown fire valve: ' + vType);
        return;
    }
    cancelAllModes();
    tool = { t: 'fireValve', s: vType };
    document.getElementById('cMode').textContent = 'Click to place ' + vd.name + ' (' + vd.abbr + ') — Sizes: ' + vd.sizes.join(', ') + 'mm';
}
// ═══ SPRINKLER DRAWING (prominent on screen) ═══
function drawSprinkler(fx, info) {
    var spkType = info._sprinklerType;
    var spkDB = SPRINKLER_DB[spkType];
    if (!spkDB)
        return;
    var hz = FIRE_HAZARD[currentFireHazard];
    cx.save();
    cx.translate(fx.x, fx.y);
    if (fx._angle)
        cx.rotate(fx._angle);
    var _msS = fx._msc && fx._mscScale ? fx._mscScale : 1;
    var r = 12 * _msS / zm; // Base size (with MSC scale)
    var col = spkDB.col;
    // ── LOD: Level of Detail based on zoom ──
    var isZoomedOut = zm < 0.6;
    var isVeryZoomed = zm < 0.3;
    var screenR = r * zm; // Actual screen pixels
    // Coverage area circle — only draw when not too zoomed out AND toggle is ON
    if (hz && !isVeryZoomed && _showSpkCoverage) {
        var covArea = spkDB.coverage[currentFireHazard] || 12.1;
        var covRadius = Math.sqrt(covArea / Math.PI) * ppm; // Radius in pixels (ppm = pixels per meter, typically 50)
        var hazCols = { light: '#4CAF50', ordinary_I: '#2196F3', ordinary_II: '#FF9800', extra_I: '#F44336', extra_II: '#B71C1C' };
        var hazCol = hazCols[currentFireHazard] || '#F44336';
        var hcR = parseInt(hazCol.slice(1, 3), 16), hcG = parseInt(hazCol.slice(3, 5), 16), hcB = parseInt(hazCol.slice(5, 7), 16);
        // Simplified fill only when zoomed out
        cx.fillStyle = 'rgba(' + hcR + ',' + hcG + ',' + hcB + ',' + (isZoomedOut ? 0.03 : 0.07) + ')';
        cx.beginPath();
        cx.arc(0, 0, covRadius, 0, Math.PI * 2);
        cx.fill();
        if (!isZoomedOut) {
            // Full detail coverage ring
            cx.strokeStyle = 'rgba(' + hcR + ',' + hcG + ',' + hcB + ',0.55)';
            cx.lineWidth = 2.5 / zm;
            cx.setLineDash([6 / zm, 3 / zm]);
            cx.beginPath();
            cx.arc(0, 0, covRadius, 0, Math.PI * 2);
            cx.stroke();
            cx.setLineDash([]);
            // Coverage label — REMOVED: Use annotations instead
        }
        else {
            // Minimal ring when zoomed out
            cx.strokeStyle = 'rgba(' + hcR + ',' + hcG + ',' + hcB + ',0.25)';
            cx.lineWidth = 1 / zm;
            cx.beginPath();
            cx.arc(0, 0, covRadius, 0, Math.PI * 2);
            cx.stroke();
        }
    }
    // Pipe drop/rise line
    var _isUpr2 = spkType === 'SSU' || spkType === 'QRU';
    if (!isVeryZoomed) {
        cx.strokeStyle = col;
        cx.lineWidth = lwMed();
        cx.setLineDash([2 / zm, 2 / zm]);
        cx.beginPath();
        if (_isUpr2) {
            cx.moveTo(0, r * 1.5);
            cx.lineTo(0, r * 2.5);
        }
        else {
            cx.moveTo(0, -r * 1.5);
            cx.lineTo(0, -r * 2.5);
        }
        cx.stroke();
        cx.setLineDash([]);
    }
    // Sprinkler body — simplified at high zoom out
    if (isVeryZoomed) {
        // Just a filled dot when very zoomed out
        cx.fillStyle = col;
        cx.beginPath();
        cx.arc(0, 0, r * 0.8, 0, Math.PI * 2);
        cx.fill();
    }
    else if (spkType === 'SSP' || spkType === 'QRP' || spkType === 'ECP' || spkType === 'CP') {
        cx.fillStyle = '#fff';
        cx.strokeStyle = col;
        cx.lineWidth = 2 / zm;
        cx.beginPath();
        cx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
        cx.fillStyle = col;
        cx.beginPath();
        cx.moveTo(-r * 0.5, r * 0.1);
        cx.lineTo(r * 0.5, r * 0.1);
        cx.lineTo(0, r);
        cx.closePath();
        cx.fill();
        cx.strokeStyle = col;
        cx.lineWidth = 2.5 / zm;
        cx.beginPath();
        cx.moveTo(-r * 0.6, r * 1.1);
        cx.lineTo(r * 0.6, r * 1.1);
        cx.stroke();
    }
    else if (spkType === 'SSU' || spkType === 'QRU') {
        cx.fillStyle = '#fff';
        cx.strokeStyle = col;
        cx.lineWidth = 2 / zm;
        cx.beginPath();
        cx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
        cx.fillStyle = col;
        cx.beginPath();
        cx.moveTo(-r * 0.5, -r * 0.1);
        cx.lineTo(r * 0.5, -r * 0.1);
        cx.lineTo(0, -r);
        cx.closePath();
        cx.fill();
        cx.strokeStyle = col;
        cx.lineWidth = 2.5 / zm;
        cx.beginPath();
        cx.moveTo(-r * 0.6, -r * 1.1);
        cx.lineTo(r * 0.6, -r * 1.1);
        cx.stroke();
    }
    else if (spkType === 'SWP' || spkType === 'QRSW') {
        cx.fillStyle = '#fff';
        cx.strokeStyle = col;
        cx.lineWidth = 2 / zm;
        cx.beginPath();
        cx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
        cx.fillStyle = col;
        cx.beginPath();
        cx.moveTo(r * 0.1, -r * 0.5);
        cx.lineTo(r * 0.1, r * 0.5);
        cx.lineTo(r, 0);
        cx.closePath();
        cx.fill();
        cx.strokeStyle = '#666';
        cx.lineWidth = 1 / zm;
        cx.beginPath();
        cx.moveTo(-r * 0.8, -r);
        cx.lineTo(-r * 0.8, r);
        cx.stroke();
    }
    else if (spkType === 'DREN') {
        cx.fillStyle = '#fff';
        cx.strokeStyle = col;
        cx.lineWidth = 2 / zm;
        cx.beginPath();
        cx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
        cx.fillStyle = col;
        cx.font = 'bold ' + (r * 1.4) + 'px serif';
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText('✱', 0, 0);
    }
    else {
        cx.fillStyle = '#fff';
        cx.strokeStyle = col;
        cx.lineWidth = 2 / zm;
        cx.beginPath();
        cx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
    }
    // ── TAG ID — small text below sprinkler ──
    if (fx.tag && !isVeryZoomed) {
        if (fx._angle) {
            cx.rotate(-fx._angle);
        }
        var _tagFs = 3.5 / zm;
        cx.font = 'bold ' + _tagFs + 'px "JetBrains Mono"';
        cx.textAlign = 'center';
        cx.textBaseline = 'top';
        cx.fillStyle = 'rgba(0,0,0,0.55)';
        cx.fillText(fx.tag, 0, r + 2 / zm);
        if (fx._angle) {
            cx.rotate(fx._angle);
        }
    }
    // Escutcheon indicator
    if (fx._escutcheon && fx._escutcheon !== 'None') {
        cx.strokeStyle = '#6A1B9A';
        cx.lineWidth = 1 / zm;
        cx.setLineDash([1.5 / zm, 1.5 / zm]);
        cx.beginPath();
        cx.arc(0, 0, r * 1.1, 0, Math.PI * 2);
        cx.stroke();
        cx.setLineDash([]);
    }
    // Note indicator — REMOVED: Use annotations instead
    // QR badge — REMOVED: Use annotations instead
    // ⚠ Coverage warning — OPTIMIZED: only check when < 100 sprinklers and not zoomed out
    if (hz && !isZoomedOut) {
        var covArea = spkDB.coverage[currentFireHazard] || 12.1;
        var spkCount = 0;
        PX.forEach(function (x) { var xi = PLUMB_FIX[x.fxType]; if (xi && xi._isSprinkler)
            spkCount++; });
        // Only do O(n²) spacing check if under 80 sprinklers (performance guard)
        if (spkCount < 80) {
            var tooClose = false, tooFar = false;
            PX.forEach(function (other) {
                if (other.id === fx.id)
                    return;
                var otherInfo = PLUMB_FIX[other.fxType];
                if (!otherInfo || !otherInfo._isSprinkler)
                    return;
                var dist = Math.sqrt((fx.x - other.x) ** 2 + (fx.y - other.y) ** 2) / ppm * 1000;
                if (dist < hz.minSpacing)
                    tooClose = true;
                if (dist > hz.maxSpacing * 1.1 && dist < hz.maxSpacing * 2)
                    tooFar = true;
            });
            if (tooClose) {
                // ⚠ TOO CLOSE text — REMOVED: Use annotations instead
                // Visual warning: orange ring around sprinkler
                cx.strokeStyle = '#D50000';
                cx.lineWidth = 3 / zm;
                cx.setLineDash([]);
                cx.beginPath();
                cx.arc(0, 0, r + 6 / zm, 0, Math.PI * 2);
                cx.stroke();
            }
            if (tooFar) {
                // ⚠ SPACING text — REMOVED: Use annotations instead
            }
        }
    }
    // ═══ CONNECTED INDICATOR: Show if sprinkler has a fire drop pipe ═══
    var _hasConn = false;
    PP.forEach(function (_cp) {
        if (_cp && _cp._isFireDrop && _cp._connFixture === fx.tag)
            _hasConn = true;
    });
    if (_hasConn) {
        // Thick green connected ring around sprinkler
        cx.strokeStyle = '#2E7D32';
        cx.lineWidth = 2.2 / zm;
        cx.setLineDash([]);
        cx.beginPath();
        cx.arc(0, 0, r + 4 / zm, 0, Math.PI * 2);
        cx.stroke();
        // Green filled checkmark badge
        cx.fillStyle = '#2E7D32';
        cx.beginPath();
        cx.arc(r + 5 / zm, -r - 3 / zm, 4 / zm, 0, Math.PI * 2);
        cx.fill();
        cx.fillStyle = '#fff';
        cx.font = 'bold ' + fsPx(5) + 'px Outfit';
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText('✓', r + 5 / zm, -r - 3 / zm);
        // "CONN" label — REMOVED: Use annotations instead
    }
    else if (!isVeryZoomed) {
        // NOT connected — pulsing orange warning ring
        cx.strokeStyle = '#FF6F00';
        cx.lineWidth = 1.5 / zm;
        cx.setLineDash([2 / zm, 2 / zm]);
        cx.beginPath();
        cx.arc(0, 0, r + 4 / zm, 0, Math.PI * 2);
        cx.stroke();
        cx.setLineDash([]);
        // Orange X badge
        cx.fillStyle = '#FF6F00';
        cx.beginPath();
        cx.arc(r + 5 / zm, -r - 3 / zm, 3.5 / zm, 0, Math.PI * 2);
        cx.fill();
        cx.fillStyle = '#fff';
        cx.font = 'bold ' + fsPx(5) + 'px Outfit';
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText('✕', r + 5 / zm, -r - 3 / zm);
    }
    // ── MSC BADGE — diamond icon only for MSC-placed sprinklers ──
    if (fx._msc) {
        var _bdS = 3.5 / zm;
        cx.fillStyle = '#E65100';
        cx.beginPath();
        cx.moveTo(r + 3 / zm, -r - 5 / zm - _bdS);
        cx.lineTo(r + 3 / zm + _bdS, -r - 5 / zm);
        cx.lineTo(r + 3 / zm, -r - 5 / zm + _bdS);
        cx.lineTo(r + 3 / zm - _bdS, -r - 5 / zm);
        cx.closePath();
        cx.fill();
        cx.fillStyle = '#fff';
        cx.font = 'bold ' + (3.5 / zm) + 'px "JetBrains Mono"';
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText('M', r + 3 / zm, -r - 5 / zm);
    }
    cx.restore();
}
// ═══ SPRINKLER BULK PLACEMENT DIALOG ═══
function showSprinklerPlaceDialog() {
    var old = document.getElementById('spkPlaceDialog');
    if (old)
        old.remove();
    var pop = document.createElement('div');
    pop.id = 'spkPlaceDialog';
    pop.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);z-index:100003;width:380px;font-family:Outfit,sans-serif;';
    var h = '<div style="background:linear-gradient(135deg,#B71C1C,#D50000);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
    h += '<span style="font-weight:700;font-size:0.9rem">Place Sprinklers</span>';
    h += '<button onclick="document.getElementById(\'spkPlaceDialog\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:4px 12px;border-radius:4px;cursor:pointer;font-weight:700">X</button></div>';
    h += '<div style="padding:16px">';
    // Sprinkler type
    h += '<div style="margin-bottom:10px"><label style="font-weight:600;font-size:0.75rem;display:block;margin-bottom:4px">Sprinkler Type</label>';
    h += '<select id="spkDlgType" style="width:100%;padding:6px 8px;border:1px solid #ccc;border-radius:4px;font-size:0.75rem">';
    var spkTypes = [['SPK_SSP', 'Standard Pendent (K5.6)'], ['SPK_SSU', 'Standard Upright'], ['SPK_QRP', 'Quick Response Pendent'], ['SPK_SWP', 'Sidewall'], ['SPK_DREN', 'Drencher / Open'], ['SPK_CP', 'Concealed Pendent'], ['SPK_ECP', 'Extended Coverage Pendent']];
    spkTypes.forEach(function (st) { h += '<option value="' + st[0] + '">' + st[1] + '</option>'; });
    h += '</select></div>';
    // Quantity X,Y + Spacing grid
    var _spkSug = typeof getSuggestedSpacing === 'function' ? getSuggestedSpacing('sprinkler', 'SPK_SSP') : { distMM: 3000, standard: 'NFPA 13' };
    h += '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px;margin-bottom:10px">';
    h += '<div><label style="font-weight:600;font-size:0.7rem;display:block;margin-bottom:3px">Qty X →</label>';
    h += '<input id="spkDlgQtyX" type="number" value="4" min="1" max="50" style="width:100%;padding:5px 6px;border:1px solid #ccc;border-radius:4px;font-size:0.75rem;box-sizing:border-box"></div>';
    h += '<div><label style="font-weight:600;font-size:0.7rem;display:block;margin-bottom:3px">Dist X (mm)</label>';
    h += '<input id="spkDlgSpaceX" type="number" value="' + _spkSug.distMM + '" min="500" max="6000" step="100" style="width:100%;padding:5px 6px;border:1px solid #ccc;border-radius:4px;font-size:0.75rem;box-sizing:border-box"></div>';
    h += '<div><label style="font-weight:600;font-size:0.7rem;display:block;margin-bottom:3px">Qty Y ↓</label>';
    h += '<input id="spkDlgQtyY" type="number" value="1" min="1" max="50" style="width:100%;padding:5px 6px;border:1px solid #ccc;border-radius:4px;font-size:0.75rem;box-sizing:border-box"></div>';
    h += '<div><label style="font-weight:600;font-size:0.7rem;display:block;margin-bottom:3px">Dist Y (mm)</label>';
    h += '<input id="spkDlgSpaceY" type="number" value="' + _spkSug.distMM + '" min="500" max="6000" step="100" style="width:100%;padding:5px 6px;border:1px solid #ccc;border-radius:4px;font-size:0.75rem;box-sizing:border-box"></div>';
    h += '</div>';
    h += '<div id="spkSugDist" style="font-size:0.55rem;color:#E65100;margin-top:2px;font-style:italic;margin-bottom:8px">Suggested: ' + _spkSug.distMM + 'mm (' + _spkSug.standard + (_spkSug.note ? ', ' + _spkSug.note : '') + ')</div>';
    h += '<div style="font-size:0.5rem;color:#666;margin-bottom:10px">Grid: X×Y sprinklers | Set Y=1 for single row</div>';
    // Drop type
    h += '<div style="margin-bottom:14px"><label style="font-weight:600;font-size:0.75rem;display:block;margin-bottom:4px">Drop Type</label>';
    h += '<select id="spkDlgDrop" style="width:100%;padding:6px 8px;border:1px solid #ccc;border-radius:4px;font-size:0.75rem">';
    h += '<option value="FD10">Flex 1.0m</option><option value="FD12" selected>Flex 1.2m</option><option value="FD15">Flex 1.5m</option><option value="RD08">Rigid 0.8m</option><option value="RD10">Rigid 1.0m</option>';
    h += '</select></div>';
    // Info
    h += '<div style="background:#FFF3E0;border:1px solid #FFE0B2;border-radius:6px;padding:8px;margin-bottom:14px;font-size:0.68rem;color:#E65100">';
    h += 'Click on canvas to set start point. Sprinklers will be placed along the chosen direction at the specified spacing.</div>';
    // Buttons
    h += '<div style="display:flex;gap:8px;justify-content:flex-end">';
    h += '<button onclick="document.getElementById(\'spkPlaceDialog\').remove()" style="padding:6px 14px;background:#f5f5f5;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
    h += '<button onclick="_startSprinklerBulkPlace()" style="padding:6px 14px;background:linear-gradient(135deg,#D50000,#B71C1C);color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">Place on Drawing</button>';
    h += '</div></div>';
    pop.innerHTML = h;
    document.body.appendChild(pop);
}
function _startSprinklerBulkPlace() {
    var type = document.getElementById('spkDlgType').value;
    var qtyX = parseInt(document.getElementById('spkDlgQtyX').value) || 1;
    var spaceXMM = parseInt(document.getElementById('spkDlgSpaceX').value) || 3000;
    var qtyY = parseInt(document.getElementById('spkDlgQtyY').value) || 1;
    var spaceYMM = parseInt(document.getElementById('spkDlgSpaceY').value) || spaceXMM;
    var dropType = document.getElementById('spkDlgDrop').value;
    document.getElementById('spkPlaceDialog').remove();
    // Set the fireDropType selector to match dialog selection
    var fdSel = document.getElementById('fireDropType');
    if (fdSel)
        fdSel.value = dropType;
    // Store bulk placement parameters
    var totalQty = qtyX * qtyY;
    window._spkBulk = { type: type, qtyX: qtyX, spaceXMM: spaceXMM, qtyY: qtyY, spaceYMM: spaceYMM, qty: totalQty, spaceMM: spaceXMM, dropType: dropType };
    cancelAllModes();
    tool = { t: 'spk_bulk', placeQty: qtyX, placeSpacing: spaceXMM, placeQtyY: qtyY, placeSpacingY: spaceYMM };
    var gridMsg = totalQty > 1 ? totalQty + 'x (' + qtyX + '×' + qtyY + ' grid, ' + spaceXMM + 'mm)' : totalQty + 'x';
    document.getElementById('cMode').textContent = 'Click to place ' + gridMsg + ' ' + type.replace('SPK_', '') + ' sprinklers — ESC cancel';
}
function _executeSprinklerBulkPlace(cx0, cy0) {
    var b = window._spkBulk;
    if (!b)
        return;
    var info = PLUMB_FIX[b.type];
    if (!info)
        return;
    svU();
    var qtyX = b.qtyX || b.qty || 1;
    var qtyY = b.qtyY || 1;
    var spaceXPx = (b.spaceXMM || b.spaceMM || 3000) / 1000 * ppm;
    var spaceYPx = (b.spaceYMM || b.spaceXMM || b.spaceMM || 3000) / 1000 * ppm;
    var placed = [];
    for (var yi = 0; yi < qtyY; yi++) {
        for (var xi = 0; xi < qtyX; xi++) {
            var x = cx0 + xi * spaceXPx;
            var y = cy0 + yi * spaceYPx;
            var tag = gPTag('SPK');
            var fx = {
                id: _uid(),
                fxType: b.type, tag: tag,
                x: x, y: y, angle: 0,
                variant: info.variants ? info.variants[0] : 'Standard',
                elev_mm: info.elev_mm || 2700,
                _placed: true
            };
            PX.push(fx);
            placed.push(fx);
        }
    }
    // Auto-connect each to nearest fire pipe
    var connected = 0;
    placed.forEach(function (fx) {
        var result = autoConnectSprinklerToPipe(fx);
        if (result)
            connected++;
    });
    // Auto-size all fire pipes once after all connections
    if (connected > 0 && typeof fireAutoSizeAll === 'function')
        fireAutoSizeAll(true);
    uSt();
    uSch();
    draw();
    tool = { t: 'sel', s: null };
    window._spkBulk = null;
    var _gridMsg = qtyY > 1 ? ' (' + qtyX + '×' + qtyY + ' grid)' : '';
    var _noConnMsg = (connected === 0 && placed.length > 0) ? ' ⚠ No fire pipes nearby — draw FSB/FSM pipe first, then use 🔗Conn' : '';
    document.getElementById('cMode').textContent = 'Placed ' + placed.length + ' sprinklers' + _gridMsg + (connected > 0 ? ' (' + connected + ' auto-connected)' : _noConnMsg) + '  — ESC clear';
}
// ═══ FIRE AUTO-CONNECT: Sprinkler to branch pipe with flexidrop ═══
function autoConnectSprinklerToPipe(fx) {
    var info = PLUMB_FIX[fx.fxType];
    if (!info || !info._isSprinkler)
        return;
    var dropType = document.getElementById('fireDropType').value;
    var dropInfo = FLEXIDROP_DB[dropType];
    var maxDist = dropInfo ? dropInfo.maxH / 1000 * ppm : 1.2 * ppm;
    var branchDist = 800; // Increased from 150 to 800 for long-range connection
    // Find nearest fire sprinkler pipe — BODY ONLY, skip endpoints/fittings
    var bestPipe = null, bestDist = branchDist, bestPx = 0, bestPy = 0;
    PP.forEach(function (pipe) {
        if (pipe.sys !== 'FSB' && pipe.sys !== 'FSM')
            return;
        if (pipe._isFireDrop || pipe._autoBranch)
            return;
        var lsq = (pipe.end.x - pipe.start.x) ** 2 + (pipe.end.y - pipe.start.y) ** 2;
        if (lsq < 1)
            return;
        var t = ((fx.x - pipe.start.x) * (pipe.end.x - pipe.start.x) + (fx.y - pipe.start.y) * (pipe.end.y - pipe.start.y)) / lsq;
        t = Math.max(0.02, Math.min(0.98, t));
        var projX = pipe.start.x + t * (pipe.end.x - pipe.start.x);
        var projY = pipe.start.y + t * (pipe.end.y - pipe.start.y);
        var dProj = Math.sqrt((fx.x - projX) ** 2 + (fx.y - projY) ** 2);
        if (dProj < bestDist) {
            bestDist = dProj;
            bestPipe = pipe;
            bestPx = projX;
            bestPy = projY;
        }
    });
    if (!bestPipe)
        return null;
    // Force STRAIGHT perpendicular connection
    var _aDx = bestPipe.end.x - bestPipe.start.x;
    var _aDy = bestPipe.end.y - bestPipe.start.y;
    var _isPipeH2 = Math.abs(_aDx) > Math.abs(_aDy);
    if (_isPipeH2) {
        if (Math.abs(_aDx) > 0.5) {
            var t2 = (fx.x - bestPipe.start.x) / _aDx;
            t2 = Math.max(0.02, Math.min(0.98, t2));
            bestPx = bestPipe.start.x + t2 * _aDx;
            bestPy = bestPipe.start.y + t2 * _aDy;
        }
    }
    else {
        if (Math.abs(_aDy) > 0.5) {
            var t3 = (fx.y - bestPipe.start.y) / _aDy;
            t3 = Math.max(0.02, Math.min(0.98, t3));
            bestPx = bestPipe.start.x + t3 * _aDx;
            bestPy = bestPipe.start.y + t3 * _aDy;
        }
    }
    var distPx = Math.sqrt((fx.x - bestPx) ** 2 + (fx.y - bestPy) ** 2);
    var distMm = distPx / ppm * 1000;
    if (dropInfo && distMm > dropInfo.maxH) {
        document.getElementById('cMode').textContent = '⚠ Distance ' + Math.round(distMm) + 'mm exceeds ' + dropType + ' max ' + dropInfo.maxH + 'mm — Pipe extended';
    }
    var dropTag = gPTag('FSD');
    // Determine sprinkler connection size — min 25mm pipe with reducer
    var _aSpkI = PLUMB_FIX[fx.fxType];
    var _aSpkT = _aSpkI ? _aSpkI._sprinklerType : 'SSP';
    var _aSpkDB = SPRINKLER_DB[_aSpkT];
    var _aSpkCS = _aSpkDB && _aSpkDB.sizes && _aSpkDB.sizes[0] ? _aSpkDB.sizes[0].dn : 15;
    var _aDropSz = Math.max(25, _aSpkCS);
    var _aNeedRed = (_aDropSz > _aSpkCS);
    var branchPipe = {
        id: Date.now() + Math.random() * 10000,
        sys: 'FSD', tag: dropTag,
        start: { x: bestPx, y: bestPy },
        end: { x: bestPx, y: fx.y }, // FORCE SAME X as start = perfectly vertical!
        size: _aDropSz, material: 'FLEX',
        slope: 0, dir: 'V', il_start: 0, il_end: 0,
        elev: bestPipe.elev || 3500,
        _branchFrom: bestPipe.tag, _connFixture: fx.tag,
        _autoBranch: true, _isFireDrop: true,
        _flexidrop: dropType, _dropHeight: (bestPipe.elev || 3500) - (fx.elev_mm || 2700),
        _reducerAtEnd: _aNeedRed, _reducerFrom: _aDropSz, _reducerTo: _aSpkCS
    };
    PP.push(branchPipe);
    // Add reducer fitting 300mm above sprinkler on the drop pipe
    if (_aNeedRed) {
        var _rdOffPx = 300 / 1000 * ppm; // 300mm offset above sprinkler
        var _rdY = fx.y - _rdOffPx; // Move up along vertical drop
        // Clamp reducer to stay within drop pipe range
        if (_rdY < bestPy)
            _rdY = bestPy + (fx.y - bestPy) * 0.3;
        PF.push({ id: Date.now() + Math.random() * 5000, x: fx.x, y: _rdY, sys: 'FSD', tp: 'reducer',
            _angle: -Math.PI / 2, _fromSize: _aDropSz, _toSize: _aSpkCS,
            _auto: true, _forDrop: dropTag, _atFixture: fx.tag,
            tag: 'RD-' + dropTag });
    }
    var dropH = (bestPipe.elev || 3500) - (fx.elev_mm || 2700);
    if (dropH > 0) {
        PIPE_DROPS.push({ id: Date.now() + Math.random() * 2000,
            x: fx.x, y: fx.y - 5 / zm,
            dir: 'down', height: dropH, sys: 'FSD',
            _auto: true, _fromPipe: dropTag, _toFixture: fx.tag,
            _flexidrop: dropType });
    }
    return { pipe: bestPipe.tag, drop: dropTag, flexidrop: dropType, dist: Math.round(distMm) };
}
// ═══ FIRE CALCULATION METHOD SELECTION MODAL ═══
function showFireCalcMethodModal() {
    var old = document.getElementById('fireCalcMethodModal');
    if (old)
        old.remove();
    var sprinklers = PX.filter(function (fx) { var info = PLUMB_FIX[fx.fxType]; return info && info._isSprinkler; });
    var firePipes = PP.filter(function (p) { return p.sys === 'FSM' || p.sys === 'FSB' || p.sys === 'FSD'; });
    var hz = FIRE_HAZARD[currentFireHazard] || { name: 'Ordinary I' };
    var m = document.createElement('div');
    m.id = 'fireCalcMethodModal';
    m.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.6);z-index:100003;display:flex;align-items:center;justify-content:center;';
    var h = '<div style="background:#fff;border-radius:14px;box-shadow:0 12px 50px rgba(0,0,0,0.5);width:92%;max-width:900px;max-height:92vh;overflow-y:auto;">';
    // Header
    h += '<div style="background:linear-gradient(135deg,#B71C1C,#D50000);color:#fff;padding:16px 20px;border-radius:14px 14px 0 0;display:flex;justify-content:space-between;align-items:center">';
    h += '<div><div style="font-weight:700;font-size:1.1rem">🔥 Fire Sprinkler Hydraulic Calculation</div>';
    h += '<div style="font-size:0.65rem;opacity:0.9">Select calculation method — IS:15105 | NFPA 13 | NBC 2016 Part-IV</div></div>';
    h += '<button onclick="document.getElementById(\'fireCalcMethodModal\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:6px 14px;cursor:pointer;font-weight:700;font-size:1rem">✕</button>';
    h += '</div>';
    h += '<div style="padding:16px 20px">';
    // System summary
    h += '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:16px">';
    h += '<div style="background:#FFEBEE;border-radius:8px;padding:10px;text-align:center;border-left:4px solid #D50000"><div style="font-size:0.6rem;color:#999">Sprinklers</div><div style="font-weight:700;font-size:1.2rem;color:#D50000">' + sprinklers.length + '</div></div>';
    h += '<div style="background:#FFEBEE;border-radius:8px;padding:10px;text-align:center;border-left:4px solid #E65100"><div style="font-size:0.6rem;color:#999">Fire Pipes</div><div style="font-weight:700;font-size:1.2rem;color:#E65100">' + firePipes.length + '</div></div>';
    h += '<div style="background:#FFF3E0;border-radius:8px;padding:10px;text-align:center;border-left:4px solid #F57F17"><div style="font-size:0.6rem;color:#999">Hazard Class</div><div style="font-weight:700;font-size:0.85rem;color:#E65100">' + hz.name + '</div></div>';
    h += '<div style="background:#E3F2FD;border-radius:8px;padding:10px;text-align:center;border-left:4px solid #1565C0"><div style="font-size:0.6rem;color:#999">Design Area</div><div style="font-weight:700;font-size:0.85rem;color:#1565C0">' + (hz.designArea || '—') + ' m²</div></div>';
    h += '</div>';
    // 4 Method Cards
    var methods = [
        { n: 1, name: 'Four Point Method', std: 'IS:15105', color: '#D50000', icon: '④',
            desc: 'Hydraulic calculation from the 4 most remote sprinklers. Determines flow and pressure demand from the worst-case scenario.',
            steps: ['Select 4 most remote sprinklers', 'Calculate flow at each (Q = K√P)', 'Sum flows + pipe friction losses', 'Add hose allowance', 'Determine total system demand'] },
        { n: 2, name: 'Area/Density Method', std: 'NFPA 13', color: '#1565C0', icon: '◆',
            desc: 'Design based on density/area curves. Most widely used international method for fire sprinkler system design.',
            steps: ['Determine occupancy hazard class', 'Read density from NFPA 13 curve', 'Calculate design area', 'Q = Area × Density', 'Add hose stream + safety factor'] },
        { n: 3, name: 'Pipe Schedule Method', std: 'NBC 2016', color: '#2E7D32', icon: '▤',
            desc: 'Simplified pipe sizing from pre-determined tables. Suitable for light and ordinary hazard occupancies only.',
            steps: ['Count sprinklers per branch line', 'Size pipes from NBC schedule table', 'Verify water supply adequacy'] },
        { n: 4, name: 'Hydraulic Remote Area', std: 'Full Analysis', color: '#6A1B9A', icon: '◉',
            desc: 'Complete hydraulic analysis of the entire most remote area. Most accurate method with full Hazen-Williams friction loss calculation.',
            steps: ['Identify hydraulically most remote area', 'Calculate all sprinklers in area', 'Trace critical path to water supply', 'Sum all friction losses (H-W)', 'Determine pump/tank requirement'] }
    ];
    h += '<div style="font-weight:700;font-size:0.85rem;color:#333;margin-bottom:10px;border-bottom:2px solid #D50000;padding-bottom:6px">Select Calculation Method</div>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px">';
    methods.forEach(function (mt) {
        h += '<div style="background:#fff;border:2px solid ' + mt.color + '22;border-radius:10px;padding:14px;transition:all 0.2s;cursor:pointer" onmouseenter="this.style.borderColor=\'' + mt.color + '\';this.style.boxShadow=\'0 4px 16px ' + mt.color + '33\'" onmouseleave="this.style.borderColor=\'' + mt.color + '22\';this.style.boxShadow=\'none\'">';
        h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">';
        h += '<div style="font-weight:700;font-size:0.9rem;color:' + mt.color + '">' + mt.icon + ' Method ' + mt.n + ': ' + mt.name + '</div>';
        h += '<span style="background:' + mt.color + '15;color:' + mt.color + ';padding:2px 8px;border-radius:10px;font-size:0.6rem;font-weight:700">' + mt.std + '</span></div>';
        h += '<div style="font-size:0.68rem;color:#555;margin-bottom:8px;line-height:1.4">' + mt.desc + '</div>';
        h += '<div style="font-size:0.6rem;color:#888;margin-bottom:10px">';
        mt.steps.forEach(function (s, i) { h += '<div style="padding:1px 0">' + ((i + 1)) + '. ' + s + '</div>'; });
        h += '</div>';
        h += '<button onclick="document.getElementById(\'fireCalcMethodModal\').remove();calcFireSystem(' + mt.n + ')" style="width:100%;padding:10px;background:linear-gradient(135deg,' + mt.color + ',' + mt.color + 'cc);color:#fff;border:none;border-radius:6px;font-weight:700;font-size:0.78rem;cursor:pointer;font-family:Outfit;letter-spacing:0.5px">⚡ Calculate — ' + mt.name + '</button>';
        h += '</div>';
    });
    h += '</div>';
    // Quick calc all button
    h += '<div style="text-align:center;margin-bottom:10px">';
    h += '<button onclick="document.getElementById(\'fireCalcMethodModal\').remove();showFirePipeCalc()" style="padding:10px 30px;background:linear-gradient(135deg,#37474F,#263238);color:#fff;border:none;border-radius:6px;font-weight:700;font-size:0.75rem;cursor:pointer;font-family:Outfit">📊 Open Full Sizing Panel (Auto-Size + Hydraulics)</button>';
    h += '</div>';
    h += '<div style="font-size:0.52rem;color:#888;text-align:center;padding:6px;background:#fafafa;border-radius:4px">References: IS:15105 | NFPA 13 | NBC 2016 Part-IV | Hazen-Williams | Developed by MAARS TECH ENGINEERS</div>';
    h += '</div></div>';
    m.innerHTML = h;
    document.body.appendChild(m);
    // Click backdrop to close
    m.addEventListener('click', function (e) { if (e.target === m)
        m.remove(); });
}
// ═══ FIRE HYDRAULIC CALCULATION ═══
function calcFireSystem(method) {
    // ═══ PRE-CHECK: Require defined source and source pressure ═══
    var _fireSrcs = PP.filter(function (p) { return PIPE_SYS[p.sys] && PIPE_SYS[p.sys].isFire && (p._isSource || p._isInlet || p._sourceP || p._inletPressure); });
    if (typeof PIPE_SOURCES !== 'undefined') {
        PIPE_SOURCES.forEach(function (s) {
            if (s.sys === 'FSM' || s.sys === 'FSB' || s.sys === 'FHM') {
                var best = null, bestD = 9999;
                PP.forEach(function (fp) {
                    if (!PIPE_SYS[fp.sys] || !PIPE_SYS[fp.sys].isFire)
                        return;
                    var d1 = Math.sqrt((fp.start.x - s.x) ** 2 + (fp.start.y - s.y) ** 2);
                    var d2 = Math.sqrt((fp.end.x - s.x) ** 2 + (fp.end.y - s.y) ** 2);
                    if (Math.min(d1, d2) < 100 && Math.min(d1, d2) < bestD) {
                        bestD = Math.min(d1, d2);
                        best = fp;
                    }
                });
                if (best && !_fireSrcs.some(function (e) { return e.id === best.id; }))
                    _fireSrcs.push(best);
            }
        });
    }
    if (_fireSrcs.length === 0) {
        alert('⚠ No Fire Source Defined!\n\nYou must define a water source before running calculations.\n\nHow to set source:\n• 🔥⚙ Size Panel → Click "Set Source"\n• Right-click a fire main pipe → "Mark as Source"\n• Place a PIPE_SOURCE marker on the riser\n\nAlso set source pressure (bar) for accurate hydraulic analysis.');
        return;
    }
    var _hasPressure = _fireSrcs.some(function (p) { return p._sourceP || p._inletPressure; });
    if (!_hasPressure && typeof PIPE_SOURCES !== 'undefined') {
        _hasPressure = PIPE_SOURCES.some(function (s) { return s.pressure && s.pressure > 0; });
    }
    if (!_hasPressure) {
        var setPressure = prompt('⚠ Source Pressure Not Set!\n\nEnter source pressure (bar) at the fire riser/pump:\n\nTypical values:\n• Municipal supply: 2-4 bar\n• Fire pump: 7-10 bar\n• Gravity tank (10m head): ~1 bar', '7');
        if (setPressure === null)
            return;
        var pVal = parseFloat(setPressure);
        if (isNaN(pVal) || pVal <= 0) {
            alert('Invalid pressure value.');
            return;
        }
        _fireSrcs[0]._sourceP = pVal;
        _fireSrcs[0]._isSource = true;
    }
    // ═══ STEP 0: AUTO-SIZE PIPES BASED ON SPRINKLER COUNT (NBC2016/NFPA) ═══
    console.log('🔥 STEP 0: Auto-sizing pipes based on sprinkler count...');
    autoSizeFirePipes();
    // ═══ CRITICAL: CLEAR ALL OLD CALCULATION DATA FIRST ═══
    console.log('🔥 STARTING FRESH CALCULATION - Clearing all old data...');
    PP.forEach(function (p) {
        delete p._frictionTotal;
        delete p._frictionPerM;
        delete p._pressureAvail;
        delete p._pressureLoss;
        delete p._velocity;
        delete p._fireFlow;
        delete p._fireFlowLPM;
        delete p._fireSpkDesign;
        delete p._fireSpkTotal;
        delete p._cumLenFromSource;
        delete p._sourceP;
        delete p._hopsFromSource;
        delete p._cumFU;
        delete p._calcLenM;
        delete p._fireSpkDown;
        delete p._fireCalcSpk;
        delete p._cumPathLoss;
        delete p._isEstimated;
        delete p._autoSized;
        delete p._suggestedSize;
    });
    console.log('✅ Cleared data from', PP.length, 'pipes');
    // Gather all sprinklers
    var sprinklers = PX.filter(function (fx) {
        var info = PLUMB_FIX[fx.fxType];
        return info && info._isSprinkler;
    });
    if (sprinklers.length === 0) {
        alert('No sprinklers placed. Place sprinklers first.');
        return;
    }
    var hz = FIRE_HAZARD[currentFireHazard];
    if (!method) {
        method = prompt('Select Calculation Method:\n1 = Four Point Method (IS:15105)\n2 = Area/Density Method (NFPA 13)\n3 = Pipe Schedule Method\n4 = Hydraulic Remote Area (Full)', '1');
    }
    if (!method)
        return;
    var results = { method: parseInt(method), hazard: hz, sprinklerCount: sprinklers.length, pipes: [],
        totalFlow: 0, totalPressure: 0, warnings: [] };
    // Check coverage per sprinkler
    sprinklers.forEach(function (sp) {
        var info = PLUMB_FIX[sp.fxType];
        var spkDB = SPRINKLER_DB[info._sprinklerType];
        var covArea = spkDB ? spkDB.coverage[currentFireHazard] : 12.1;
        if (!covArea) {
            results.warnings.push(sp.tag + ': Not suitable for ' + hz.name);
            covArea = 12.1;
        }
        // Check nearest neighbor distance
        var minDist = Infinity;
        sprinklers.forEach(function (other) {
            if (other.id === sp.id)
                return;
            var d = Math.sqrt((sp.x - other.x) ** 2 + (sp.y - other.y) ** 2) / ppm * 1000; // mm→m
            if (d < minDist)
                minDist = d;
        });
        if (minDist < hz.minSpacing * 1000)
            results.warnings.push(sp.tag + ': Too close to neighbor (' + Math.round(minDist) + 'mm < ' + hz.minSpacing + 'm min)');
        if (minDist > hz.maxSpacing * 1000)
            results.warnings.push(sp.tag + ': Too far from neighbor (' + Math.round(minDist) + 'mm > ' + hz.maxSpacing + 'm max)');
    });
    // Gather fire pipes
    var firePipes = PP.filter(function (p) { return p.sys === 'FSM' || p.sys === 'FSB' || p.sys === 'FSD'; });
    // Method 1: Four Point Method (IS:15105)
    if (results.method === 1) {
        // Method 1: Four Point Method - Analyze only 4 most remote sprinklers
        var sorted = [...sprinklers].sort(function (a, b) {
            var refX = firePipes.length > 0 ? firePipes[0].start.x : 0;
            var refY = firePipes.length > 0 ? firePipes[0].start.y : 0;
            var dA = Math.sqrt((a.x - refX) ** 2 + (a.y - refY) ** 2);
            var dB = Math.sqrt((b.x - refX) ** 2 + (b.y - refY) ** 2);
            return dB - dA;
        });
        var remote4 = sorted.slice(0, Math.min(4, sorted.length));
        // Calculate flow for 4 sprinklers only
        var totalQ = 0;
        remote4.forEach(function (sp) {
            var info = PLUMB_FIX[sp.fxType];
            var K = (info && info._sprinklerType && SPRINKLER_DB[info._sprinklerType]) ? SPRINKLER_DB[info._sprinklerType].kFactor : 80;
            var minP = 0.7; // Minimum 0.7 bar per sprinkler
            totalQ += K * Math.sqrt(minP);
        });
        results.totalFlow = Math.round(totalQ);
        results.totalPressure = 0.84; // Four point: Fixed 0.7-1.0 bar typical
        results.designDensity = hz.designDensity;
        results.remote4 = remote4.map(function (sp) { return sp.tag; });
        results._criticalPath = [];
        results._critPathLen = 0;
    }
    // Method 2: Area/Density (NFPA 13) - Calculate based on design area
    else if (results.method === 2) {
        var designArea = hz.designArea; // m²
        var density = hz.designDensity; // mm/min
        // Total flow = Area × Density
        var totalQ = designArea * density; // L/min
        // Pressure calculation: P = 1.05 bar per 100 m²
        var pressureEstimate = 1.05 * (designArea / 100) + 0.5; // Base + area factor
        var hyd = calcFireHydraulics();
        results.totalFlow = Math.round(totalQ);
        results.totalPressure = Math.round(pressureEstimate * 100) / 100;
        results.designArea = designArea;
        results.designDensity = density;
        results._criticalPath = hyd._criticalPath || [];
        results._critPathLen = hyd._critPathLen || 0;
    }
    // Method 3: Pipe Schedule - Uses pre-determined pipe sizes from tables
    else if (results.method === 3) {
        var hyd = calcFireHydraulics();
        results.totalFlow = hyd.totalFlow || 0;
        // Cap base pressure at reasonable value, then add 30% safety
        var basePressure = Math.min(hyd.totalPressure || 2, 5);
        results.totalPressure = Math.round(basePressure * 1.3 * 100) / 100;
        results._criticalPath = hyd._criticalPath || [];
        results._critPathLen = hyd._critPathLen || 0;
    }
    // Method 4: Full Hydraulic Remote Area - Complete network analysis
    else {
        var hyd = calcFireHydraulics();
        results.totalFlow = hyd.totalFlow || 0;
        results.totalPressure = hyd.totalPressure || 0; // Most accurate calculation
        results._criticalPath = hyd._criticalPath || [];
        results._critPathLen = hyd._critPathLen || 0;
        // ═══ CRITICAL: Call autoSizeFirePipes to calculate sprinkler counts and NBC sizing ═══
        try {
            autoSizeFirePipes();
            console.log('✅ Method 4: autoSizeFirePipes() completed for NBC 2016 sizing');
        }
        catch (e) {
            console.error('❌ autoSizeFirePipes() error:', e);
        }
    }
    // Show results popup
    showFireCalcResults(results);
}
function showFireCalcResults(r) {
    var hz = r.hazard;
    var methodNames = { 1: 'Four Point Method (IS:15105)', 2: 'Area/Density Method (NFPA 13)', 3: 'Pipe Schedule Method', 4: 'Hydraulic Remote Area (Full)' };
    var popup = document.createElement('div');
    popup.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.3);z-index:10001;max-width:700px;width:95%;max-height:90vh;overflow-y:auto;';
    popup.innerHTML = '<div style="background:#D50000;color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;font-weight:700;font-size:0.9rem;">' +
        '🔥 Fire Hydraulic Calculation — ' + methodNames[r.method] +
        '<button onclick="this.parentElement.parentElement.remove()" style="float:right;background:#fff;color:#D50000;border:none;border-radius:4px;padding:2px 8px;cursor:pointer;font-weight:700">✕</button></div>' +
        '<div style="padding:16px;">' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px;">' +
        '<div style="background:#FFEBEE;padding:8px;border-radius:6px;text-align:center;"><div style="font-size:0.6rem;color:#666">Hazard Class</div><div style="font-size:0.85rem;font-weight:700;color:#D50000">' + hz.name + '</div></div>' +
        '<div style="background:#FFEBEE;padding:8px;border-radius:6px;text-align:center;"><div style="font-size:0.6rem;color:#666">Sprinklers</div><div style="font-size:1rem;font-weight:700;color:#D50000">' + r.sprinklerCount + '</div></div>' +
        '<div style="background:#FFEBEE;padding:8px;border-radius:6px;text-align:center;"><div style="font-size:0.6rem;color:#666">Total Flow</div><div style="font-size:1rem;font-weight:700;color:#1565C0">' + r.totalFlow + ' L/min</div></div>' +
        '<div style="background:#FFEBEE;padding:8px;border-radius:6px;text-align:center;"><div style="font-size:0.6rem;color:#666">Total Pressure</div><div style="font-size:1rem;font-weight:700;color:#E65100">' + r.totalPressure.toFixed(2) + ' bar</div></div>' +
        '</div>' +
        (r.remote4 ? '<div style="background:#FFF3E0;padding:8px;border-radius:6px;margin-bottom:10px;font-size:0.75rem;"><strong>4 Most Remote:</strong> ' + r.remote4.join(', ') + '</div>' : '') +
        (r._criticalPath && r._criticalPath.length > 0 ? '<div style="background:#FFEBEE;padding:10px;border-radius:6px;margin-bottom:10px;border:2px solid #D32F2F;">' +
            '<div style="font-weight:700;font-size:0.8rem;color:#D32F2F;margin-bottom:6px;">🔥 Critical Path (Most Hydraulically Demanding)</div>' +
            '<div style="font-size:0.7rem;"><strong>Route:</strong> Source → ' + r._criticalPath.join(' → ') + ' → Remote Sprinkler</div>' +
            '<div style="font-size:0.7rem;margin-top:4px;"><strong>Total Pipes:</strong> ' + r._criticalPath.length + '</div>' +
            '<div style="font-size:0.7rem;margin-top:4px;"><strong>Total Length:</strong> ' + (r._critPathLen || 0).toFixed(2) + ' m</div>' +
            '<button onclick="highlightCriticalPathFromReport()" data-path="' + encodeURIComponent(JSON.stringify(r._criticalPath || [])) + '" id="btnHighlightPath" style="margin-top:6px;width:100%;padding:6px;background:#D32F2F;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.7rem;font-weight:700;">⚡ Highlight on Canvas</button>' +
            '</div>' : '') +
        '<div style="font-size:0.7rem;">' +
        '<div style="background:#f5f5f5;padding:8px;border-radius:6px;margin-bottom:8px;">' +
        '<strong>Design Parameters:</strong><br>' +
        '• Density: ' + hz.designDensity + ' mm/min<br>' +
        '• Design Area: ' + hz.designArea + ' m²<br>' +
        '• Max Area/Sprinkler: ' + hz.maxArea + ' m²<br>' +
        '• Max Spacing: ' + hz.maxSpacing + ' m | Min Spacing: ' + hz.minSpacing + ' m<br>' +
        '• Duration: ' + hz.duration + ' min<br>' +
        '• Total Water Demand: ' + Math.round(r.totalFlow * hz.duration) + ' L (' + Math.round(r.totalFlow * hz.duration / 1000) + ' m³)</div>' +
        '<div style="background:#E8F5E9;padding:8px;border-radius:6px;margin-bottom:8px;">' +
        '<strong>Pump Requirement (estimated):</strong><br>' +
        '• Flow: ' + (r.totalFlow / 60).toFixed(1) + ' L/s (' + (r.totalFlow * 0.264).toFixed(0) + ' GPM)<br>' +
        '• Head: ' + (r.totalPressure * 10.2).toFixed(1) + ' m (' + (r.totalPressure * 14.5).toFixed(1) + ' PSI)<br>' +
        '• Power: ' + ((r.totalFlow / 60 * r.totalPressure * 100) / (1000 * 0.7)).toFixed(1) + ' kW</div>' +
        (r.warnings.length > 0 ? '<div style="background:#FFEBEE;padding:8px;border-radius:6px;margin-bottom:8px;color:#C62828;">' +
            '<strong>⚠ Warnings:</strong><br>' + r.warnings.map(function (w) { return '• ' + w; }).join('<br>') + '</div>' :
            '<div style="background:#E8F5E9;padding:8px;border-radius:6px;color:#1B5E20;">✅ No spacing warnings</div>') +
        '<div style="margin-top:8px;font-size:0.6rem;color:#999">Ref: IS:15105 / NFPA 13 / TAC | Hazen-Williams C=120 (MS pipe)</div>' +
        '</div></div>';
    document.body.appendChild(popup);
}
// ═══ SPRINKLER SELECT → CLICK PIPE AUTO-CONNECT ═══
// Detects if sprinklers are selected and ready for click-pipe connection
function _spkConnectMode() {
    // Single sprinkler selected (unconnected only)
    if (selPX) {
        var _sci = PLUMB_FIX[selPX.fxType];
        if (_sci && _sci._isSprinkler) {
            var _alreadyConn = PP.some(function (cp) { return cp._isFireDrop && cp._connFixture === selPX.tag; });
            if (!_alreadyConn)
                return true;
        }
    }
    // Multi-select with unconnected sprinklers
    if (multiSel && multiSel.fixtures && multiSel.fixtures.length > 0) {
        var _hasUnconn = multiSel.fixtures.some(function (f) {
            var _fi = PLUMB_FIX[f.fxType];
            if (!_fi || !_fi._isSprinkler)
                return false;
            var _conn = PP.some(function (cp) { return cp._isFireDrop && cp._connFixture === f.tag; });
            return !_conn;
        });
        if (_hasUnconn)
            return true;
    }
    return false;
}
// Manual connect mode — allows BOTH unconnected AND already-connected sprinklers
// User manually selects which pipe to connect/reconnect to
function _spkManualConnectMode() {
    // Single sprinkler selected (ANY — connected or not)
    if (selPX) {
        var _sci = PLUMB_FIX[selPX.fxType];
        if (_sci && _sci._isSprinkler)
            return true;
    }
    // Multi-select with ANY sprinklers
    if (multiSel && multiSel.fixtures && multiSel.fixtures.length > 0) {
        var _hasSprk = multiSel.fixtures.some(function (f) {
            var _fi = PLUMB_FIX[f.fxType];
            return _fi && _fi._isSprinkler;
        });
        if (_hasSprk)
            return true;
    }
    return false;
}
// Execute connection when pipe is clicked with sprinklers selected
function _executeSpkClickConnect(pipeHit) {
    // Collect sprinklers to connect — include ALREADY CONNECTED for manual reconnection
    var spkList = [];
    var _reconnectTags = []; // Track which sprinklers need old drop removed
    if (selPX) {
        var _sci2 = PLUMB_FIX[selPX.fxType];
        if (_sci2 && _sci2._isSprinkler) {
            var _alreadyConn2 = PP.some(function (cp) { return cp._isFireDrop && cp._connFixture === selPX.tag; });
            if (_alreadyConn2)
                _reconnectTags.push(selPX.tag); // Will reconnect
            spkList.push(selPX);
        }
    }
    if (multiSel && multiSel.fixtures) {
        multiSel.fixtures.forEach(function (f) {
            var _fi2 = PLUMB_FIX[f.fxType];
            if (!_fi2 || !_fi2._isSprinkler)
                return;
            if (spkList.some(function (s) { return s.id === f.id; }))
                return;
            var _conn2 = PP.some(function (cp) { return cp._isFireDrop && cp._connFixture === f.tag; });
            if (_conn2)
                _reconnectTags.push(f.tag); // Will reconnect
            spkList.push(f);
        });
    }
    if (spkList.length === 0) {
        document.getElementById('cMode').textContent = '⚠ No sprinklers selected';
        return;
    }
    // Remove old drop pipes for sprinklers being reconnected
    if (_reconnectTags.length > 0) {
        PP = PP.filter(function (cp) {
            if (!cp._isFireDrop)
                return true;
            return _reconnectTags.indexOf(cp._connFixture) < 0;
        });
    }
    // Calculate distances to determine recommended flexidrop
    var targetPipe = pipeHit.pipe;
    var _pDxC = targetPipe.end.x - targetPipe.start.x;
    var _pDyC = targetPipe.end.y - targetPipe.start.y;
    var _isPHC = Math.abs(_pDxC) > Math.abs(_pDyC);
    var maxDistMM = 0;
    spkList.forEach(function (spk) {
        var px2, py2;
        if (_isPHC && Math.abs(_pDxC) > 0.5) {
            var t = (spk.x - targetPipe.start.x) / _pDxC;
            t = Math.max(0.02, Math.min(0.98, t));
            px2 = targetPipe.start.x + t * _pDxC;
            py2 = targetPipe.start.y + t * _pDyC;
        }
        else if (Math.abs(_pDyC) > 0.5) {
            var t2 = (spk.y - targetPipe.start.y) / _pDyC;
            t2 = Math.max(0.02, Math.min(0.98, t2));
            px2 = targetPipe.start.x + t2 * _pDxC;
            py2 = targetPipe.start.y + t2 * _pDyC;
        }
        else {
            px2 = pipeHit.px;
            py2 = pipeHit.py;
        }
        var d2 = Math.sqrt((spk.x - px2) ** 2 + (spk.y - py2) ** 2) / ppm * 1000;
        var pElev = targetPipe.elev || 3500, sElev = spk.elev_mm || 2700;
        var totalDrop = Math.sqrt(d2 * d2 + Math.pow(pElev - sElev, 2));
        if (totalDrop > maxDistMM)
            maxDistMM = totalDrop;
    });
    // Auto-recommend flexidrop size
    var recFD = 'FD10';
    if (maxDistMM > 1500)
        recFD = 'FD20';
    else if (maxDistMM > 1200)
        recFD = 'FD15';
    else if (maxDistMM > 1000)
        recFD = 'FD12';
    else
        recFD = 'FD10';
    // Show connection type popup
    var old = document.getElementById('spkConnPopup');
    if (old)
        old.remove();
    var pop = document.createElement('div');
    pop.id = 'spkConnPopup';
    pop.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);z-index:100003;max-width:500px;width:95%;';
    var h = '<div style="background:linear-gradient(135deg,#B71C1C,#D50000);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center;">';
    h += '<span style="font-weight:700;font-size:0.9rem;">🔗 Connect ' + spkList.length + ' Sprinkler' + (spkList.length > 1 ? 's' : '') + ' to ' + targetPipe.tag + '</span>';
    h += '<button onclick="document.getElementById(\'spkConnPopup\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:4px 12px;border-radius:4px;cursor:pointer;font-weight:700;">✕</button></div>';
    h += '<div style="padding:16px;">';
    // Distance info
    h += '<div style="background:#FFF3E0;border-radius:6px;padding:8px;margin-bottom:12px;font-size:0.7rem;border:1px solid #FFE0B2;">';
    h += '<strong>📏 Max Drop Distance:</strong> ' + Math.round(maxDistMM) + 'mm | ';
    h += '<strong>Pipe:</strong> ' + targetPipe.tag + ' Ø' + targetPipe.size + 'mm | ';
    h += '<strong>Elev:</strong> ' + (targetPipe.elev || 3500) + 'mm</div>';
    // Flexidrop & Hard Drop options — organized by type
    h += '<div style="font-weight:700;font-size:0.8rem;margin-bottom:6px;color:#D50000;">Select Drop Type:</div>';
    // FLEXIDROP section
    h += '<div style="background:#FFEBEE;border:1px solid #EF9A9A;border-radius:8px;padding:8px;margin-bottom:8px;">';
    h += '<div style="font-weight:700;font-size:0.72rem;color:#C62828;margin-bottom:4px;">🔗 FLEXIDROP — SS Braided Flexible Hose (UL/FM Listed)</div>';
    var flexKeys = ['FD06', 'FD08', 'FD10', 'FD12', 'FD15', 'FD18', 'FD20'];
    flexKeys.forEach(function (fk) {
        var fd = FLEXIDROP_DB[fk];
        if (!fd)
            return;
        var isRec = (fk === recFD);
        var canUse = (fd.maxH >= maxDistMM);
        h += '<button onclick="_doSpkConnect(\'' + fk + '\')" style="display:block;width:100%;padding:7px 10px;margin:3px 0;border:2px solid ' + (isRec ? '#C62828' : canUse ? '#EF9A9A' : '#eee') + ';border-radius:5px;background:' + (isRec ? '#FFCDD2' : canUse ? '#fff' : '#f9f9f9') + ';cursor:' + (canUse ? 'pointer' : 'not-allowed') + ';text-align:left;font-size:0.7rem;opacity:' + (canUse ? '1' : '0.45') + '" ' + (canUse ? '' : 'disabled') + '>';
        h += '<strong>🔗 ' + fd.name + '</strong> — Ø' + fd.dn + 'mm, ΔP ' + fd.pressLoss + ' bar' + (isRec ? ' <span style="background:#C62828;color:#fff;padding:1px 6px;border-radius:10px;font-size:0.5rem;font-weight:700;">✓ REC</span>' : '') + (canUse ? '' : ' <span style="color:#c62828;font-size:0.52rem;">✕ Short</span>');
        h += '</button>';
    });
    h += '</div>';
    // HARD DROP section
    h += '<div style="background:#E3F2FD;border:1px solid #90CAF9;border-radius:8px;padding:8px;margin-bottom:8px;">';
    h += '<div style="font-weight:700;font-size:0.72rem;color:#1565C0;margin-bottom:4px;">📐 HARD DROP — GI Pipe Sch.40 Rigid (Threaded/Grooved)</div>';
    var rigidKeys = ['RD03', 'RD05', 'RD06', 'RD08', 'RD10', 'RD12', 'RD15', 'RD20', 'RD25'];
    rigidKeys.forEach(function (rk) {
        var rd = FLEXIDROP_DB[rk];
        if (!rd)
            return;
        var isRec2 = (!recFD.startsWith('FD') && rk === recFD);
        var canUse2 = (rd.maxH >= maxDistMM);
        h += '<button onclick="_doSpkConnect(\'' + rk + '\')" style="display:block;width:100%;padding:7px 10px;margin:3px 0;border:2px solid ' + (isRec2 ? '#1565C0' : canUse2 ? '#90CAF9' : '#eee') + ';border-radius:5px;background:' + (isRec2 ? '#BBDEFB' : canUse2 ? '#fff' : '#f9f9f9') + ';cursor:' + (canUse2 ? 'pointer' : 'not-allowed') + ';text-align:left;font-size:0.7rem;opacity:' + (canUse2 ? '1' : '0.45') + '" ' + (canUse2 ? '' : 'disabled') + '>';
        h += '<strong>📐 ' + rd.name + '</strong> — Ø' + rd.dn + 'mm, ΔP ' + rd.pressLoss + ' bar, ' + rd.material + (canUse2 ? '' : ' <span style="color:#1565C0;font-size:0.52rem;">✕ Short</span>');
        h += '</button>';
    });
    h += '</div>';
    h += '<div style="margin-top:10px;text-align:right;">';
    h += '<button onclick="document.getElementById(\'spkConnPopup\').remove()" style="padding:6px 14px;background:#f5f5f5;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem;">Cancel</button></div>';
    h += '</div>';
    pop.innerHTML = h;
    document.body.appendChild(pop);
    // Store data for execution
    window._pendSpkConn = { spkList: spkList, pipeHit: pipeHit, targetPipe: targetPipe };
}
// Execute the actual connection after type selection
function _doSpkConnect(fdKey) {
    document.getElementById('spkConnPopup')?.remove();
    var data = window._pendSpkConn;
    if (!data)
        return;
    svU();
    var targetPipe = data.targetPipe;
    var spkList = data.spkList;
    var dropInfo = FLEXIDROP_DB[fdKey];
    var isFlexidrop = fdKey.startsWith('FD');
    var connected = 0, skipped = 0, warnings = [];
    var lastDropSz = 25;
    var _pDx = targetPipe.end.x - targetPipe.start.x;
    var _pDy = targetPipe.end.y - targetPipe.start.y;
    var _isPipeH = Math.abs(_pDx) > Math.abs(_pDy);
    spkList.forEach(function (sprk, idx) {
        // ═══ AUTO-ROTATE sprinkler toward pipe ═══
        var _projX, _projY;
        // Project sprinkler perpendicular onto pipe — AVOID nodes/joints
        var _pLen = Math.sqrt(_pDx * _pDx + _pDy * _pDy);
        // Min offset from pipe ends: 30px or 5% of pipe length (whichever is larger)
        var _minOff = Math.max(30, _pLen * 0.05);
        if (_isPipeH && Math.abs(_pDx) > 0.5) {
            var _tR = (sprk.x - targetPipe.start.x) / _pDx;
            var _tMin = _minOff / _pLen, _tMax = 1 - _minOff / _pLen;
            _tR = Math.max(_tMin, Math.min(_tMax, _tR));
            _projX = targetPipe.start.x + _tR * _pDx;
            _projY = targetPipe.start.y + _tR * _pDy;
        }
        else if (Math.abs(_pDy) > 0.5) {
            var _tR2 = (sprk.y - targetPipe.start.y) / _pDy;
            var _tMin2 = _minOff / _pLen, _tMax2 = 1 - _minOff / _pLen;
            _tR2 = Math.max(_tMin2, Math.min(_tMax2, _tR2));
            _projX = targetPipe.start.x + _tR2 * _pDx;
            _projY = targetPipe.start.y + _tR2 * _pDy;
        }
        else {
            _projX = data.pipeHit.px;
            _projY = data.pipeHit.py;
        }
        // Calculate angle from sprinkler to pipe connection point
        var _aDx2 = _projX - sprk.x, _aDy2 = _projY - sprk.y;
        var _rotAngle = Math.atan2(_aDy2, _aDx2);
        // Snap to nearest 90° for clean layout
        var _snap90 = Math.round(_rotAngle / (Math.PI / 2)) * (Math.PI / 2);
        sprk._angle = _snap90;
        // ═══ CREATE DROP PIPE ═══
        var pipeElev = targetPipe.elev || 3500;
        var sprkElev = sprk.elev_mm || 2700;
        var dropH = pipeElev - sprkElev;
        var dist = Math.sqrt((sprk.x - _projX) ** 2 + (sprk.y - _projY) ** 2);
        var distMm = dist / ppm * 1000;
        // Get sprinkler connection size
        var _spkI3 = PLUMB_FIX[sprk.fxType];
        var _spkT3 = _spkI3 ? _spkI3._sprinklerType : 'SSP';
        var _spkDB3 = SPRINKLER_DB[_spkT3];
        var _spkCS3 = _spkDB3 && _spkDB3.sizes && _spkDB3.sizes[0] ? _spkDB3.sizes[0].dn : 15;
        var _dropSz3 = Math.max(25, _spkCS3);
        var _needRed3 = (_dropSz3 > _spkCS3);
        // Check flexidrop distance limit — extend branch if needed
        var connPx = _projX, connPy = _projY;
        if (dropInfo && distMm > dropInfo.maxH) {
            var _dx3 = sprk.x - _projX, _dy3 = sprk.y - _projY;
            var _extLen = dist - (dropInfo.maxH / 1000 * ppm) * 0.8;
            var _norm3 = Math.sqrt(_dx3 * _dx3 + _dy3 * _dy3);
            if (_norm3 > 0) {
                var _extX = _projX + (_dx3 / _norm3) * _extLen;
                var _extY = _projY + (_dy3 / _norm3) * _extLen;
                var extTag = gPTag('FSB');
                PP.push({ id: Date.now() + idx * 1000 + 1, sys: 'FSB', tag: extTag,
                    start: { x: _projX, y: _projY }, end: { x: _extX, y: _extY },
                    size: 25, material: 'MSRED', slope: 0, dir: 'H',
                    elev: pipeElev, _autoBranch: true, _branchFrom: targetPipe.tag });
                connPx = _extX;
                connPy = _extY;
                warnings.push(sprk.tag + ' extended');
            }
        }
        // Create drop pipe
        var dropTag = gPTag('FSD');
        lastDropSz = _dropSz3;
        PP.push({ id: Date.now() + idx * 1000 + 2, sys: 'FSD', tag: dropTag,
            start: { x: connPx, y: connPy }, end: { x: connPx, y: sprk.y }, // FORCE SAME X = vertical!
            size: _dropSz3, material: isFlexidrop ? 'FLEX' : 'MSRED', slope: 0, dir: 'V',
            il_start: 0, il_end: 0, elev: pipeElev,
            _branchFrom: targetPipe.tag, _connFixture: sprk.tag,
            _autoBranch: true, _isFireDrop: true,
            _flexidrop: fdKey, _dropHeight: dropH, _dropType: isFlexidrop ? 'flexidrop' : 'rigid',
            _dropLength: dropInfo ? dropInfo.length : 1000, _dropPressLoss: dropInfo ? dropInfo.pressLoss : 0.15,
            _reducerAtEnd: _needRed3, _reducerFrom: _dropSz3, _reducerTo: _spkCS3 });
        // Add reducer 300mm above sprinkler on the drop pipe
        if (_needRed3) {
            var _rdOffPx3 = 300 / 1000 * ppm;
            var _rdY3 = sprk.y - _rdOffPx3;
            if (_rdY3 < connPy)
                _rdY3 = connPy + (sprk.y - connPy) * 0.3;
            PF.push({ id: Date.now() + idx * 1000 + 4, x: sprk.x, y: _rdY3, sys: 'FSD', tp: 'reducer',
                _angle: -Math.PI / 2, _fromSize: _dropSz3, _toSize: _spkCS3,
                _auto: true, _forDrop: dropTag, _atFixture: sprk.tag,
                tag: 'RD-' + dropTag });
        }
        // Pipe drop symbol
        if (dropH > 200) {
            PIPE_DROPS.push({ id: Date.now() + idx * 1000 + 3,
                x: sprk.x, y: sprk.y,
                dir: dropH > 0 ? 'down' : 'up', height: Math.abs(dropH), sys: 'FSD',
                _auto: true, _fromPipe: dropTag, _toFixture: sprk.tag,
                _flexidrop: fdKey });
        }
        connected++;
    });
    // Auto-size fire pipes after connecting sprinklers
    if (typeof fireAutoSizeAll === 'function')
        fireAutoSizeAll(true);
    uSt();
    uSch();
    draw();
    var fdName = dropInfo ? dropInfo.name : fdKey;
    var msg = '✅ Connected ' + connected + ' sprinkler' + (connected > 1 ? 's' : '') + ' to ' + targetPipe.tag + ' via ' + fdName + ' (Ø' + lastDropSz + 'mm)';
    if (skipped > 0)
        msg += ' | ⚠ ' + skipped + ' already connected';
    if (warnings.length > 0)
        msg += ' | ' + warnings.length + ' extended';
    document.getElementById('cMode').textContent = msg;
    // Clear selection
    selPX = null;
    if (multiSel) {
        multiSel.fixtures = [];
        multiSel.ducts = [];
        multiSel.items = [];
        multiSel.texts = [];
        multiSel.pipes = [];
        multiSel.valves = [];
        multiSel.fittings = [];
    }
}
// ═══ SEQUENTIAL SPRINKLER-TO-PIPE CONNECT ═══
var fireConnectMode = null; // {sprinklers:[], pipes:[], phase:'sprinklers'|'pipes'}
function startFireConnect() {
    cancelAllModes();
    fireConnectMode = { sprinklers: [], pipes: [], phase: 'sprinklers' };
    // Ask connection type
    var popup = document.createElement('div');
    popup.id = 'fireConnPopup';
    popup.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:10px;box-shadow:0 8px 32px rgba(0,0,0,0.3);z-index:10001;padding:20px;min-width:340px;';
    popup.innerHTML = '<div style="font-weight:700;color:#D50000;font-size:0.9rem;margin-bottom:12px;">🔥 Sprinkler-to-Pipe Connection</div>' +
        '<div style="font-size:0.75rem;color:#555;margin-bottom:12px;">Step 1: Click sprinklers in order<br>Step 2: Press ENTER, then click pipes in same order<br>Each sprinkler connects to corresponding pipe</div>' +
        '<div style="font-weight:600;font-size:0.8rem;margin-bottom:8px;">Connection Type:</div>' +
        '<button onclick="setFireConnType(\'flexidrop\')" style="display:block;width:100%;padding:10px;margin:4px 0;border:2px solid #D50000;border-radius:6px;background:#FFEBEE;cursor:pointer;text-align:left;font-size:0.75rem;"><strong>🔗 Flexidrop</strong> — Flexible drop (1.0 / 1.2 / 1.5m)<br><span style=\'color:#777\'>If distance > max, pipe auto-extends</span></button>' +
        '<button onclick="setFireConnType(\'rigid\')" style="display:block;width:100%;padding:10px;margin:4px 0;border:2px solid #E65100;border-radius:6px;background:#FFF3E0;cursor:pointer;text-align:left;font-size:0.75rem;"><strong>📐 Rigid Drop Pipe</strong> — GI/MS drop pipe<br><span style=\'color:#777\'>Direct pipe connection with fittings</span></button>' +
        '<button onclick="document.getElementById(\'fireConnPopup\').remove();fireConnectMode=null;" style="margin-top:8px;padding:6px 16px;border:1px solid #ccc;border-radius:4px;background:#f5f5f5;cursor:pointer;font-size:0.75rem;">Cancel</button>';
    document.body.appendChild(popup);
}
function setFireConnType(type) {
    document.getElementById('fireConnPopup').remove();
    fireConnectMode.connType = type;
    var dropSel = document.getElementById('fireDropType');
    fireConnectMode.dropInfo = FLEXIDROP_DB[dropSel ? dropSel.value : 'FD12'];
    document.getElementById('cMode').textContent = '🔥 CONNECT: Click sprinklers in order (press ENTER when done selecting sprinklers)';
}
function handleFireConnectClick(px, py) {
    if (!fireConnectMode)
        return false;
    if (fireConnectMode.phase === 'sprinklers') {
        // Find nearest sprinkler
        var bestSp = null, bestD = 30;
        PX.forEach(function (fx) {
            var info = PLUMB_FIX[fx.fxType];
            if (!info || !info._isSprinkler)
                return;
            var d = Math.sqrt((fx.x - px) ** 2 + (fx.y - py) ** 2);
            if (d < bestD) {
                bestD = d;
                bestSp = fx;
            }
        });
        if (bestSp) {
            fireConnectMode.sprinklers.push(bestSp);
            bestSp._fireConnOrder = fireConnectMode.sprinklers.length;
            document.getElementById('cMode').textContent = '🔥 Selected sprinkler #' + fireConnectMode.sprinklers.length + ': ' + bestSp.tag + ' — Click more or press ENTER for pipes';
            draw();
        }
        return true;
    }
    if (fireConnectMode.phase === 'pipes') {
        // Find nearest fire pipe
        var result = findNearestPipe(px, py, 80);
        if (result && (result.pipe.sys === 'FSB' || result.pipe.sys === 'FSM' || result.pipe.sys === 'FSD')) {
            fireConnectMode.pipes.push({ pipe: result.pipe, px: result.px, py: result.py });
            document.getElementById('cMode').textContent = '🔥 Selected pipe #' + fireConnectMode.pipes.length + ': ' + result.pipe.tag + ' — Click more or press ENTER to connect';
            draw();
            // Auto-complete if same count
            if (fireConnectMode.pipes.length >= fireConnectMode.sprinklers.length) {
                executeFireConnect();
            }
        }
        return true;
    }
    return false;
}
function fireConnectEnter() {
    if (!fireConnectMode)
        return;
    if (fireConnectMode.phase === 'sprinklers' && fireConnectMode.sprinklers.length > 0) {
        fireConnectMode.phase = 'pipes';
        document.getElementById('cMode').textContent = '🔥 Now click branch pipes in same order (' + fireConnectMode.sprinklers.length + ' pipes needed)';
    }
    else if (fireConnectMode.phase === 'pipes') {
        executeFireConnect();
    }
}
function executeFireConnect() {
    if (!fireConnectMode)
        return;
    svU();
    var sp = fireConnectMode.sprinklers;
    var pp = fireConnectMode.pipes;
    var ct = Math.min(sp.length, pp.length);
    var dropType = document.getElementById('fireDropType').value;
    var dropInfo = FLEXIDROP_DB[dropType] || FLEXIDROP_DB['FD12'];
    var connType = fireConnectMode.connType || 'flexidrop';
    var warnings = [];
    for (var i = 0; i < ct; i++) {
        var sprk = sp[i];
        var pipeData = pp[i];
        // Force STRAIGHT perpendicular connection to pipe body
        var _ep = pipeData.pipe;
        var _eDx = _ep.end.x - _ep.start.x;
        var _eDy = _ep.end.y - _ep.start.y;
        var _isPH = Math.abs(_eDx) > Math.abs(_eDy);
        if (Math.abs(_eDx) + Math.abs(_eDy) > 1) {
            if (_isPH && Math.abs(_eDx) > 0.5) {
                var _t4 = (sprk.x - _ep.start.x) / _eDx;
                _t4 = Math.max(0.02, Math.min(0.98, _t4));
                pipeData.px = _ep.start.x + _t4 * _eDx;
                pipeData.py = _ep.start.y + _t4 * _eDy;
            }
            else if (!_isPH && Math.abs(_eDy) > 0.5) {
                var _t5 = (sprk.y - _ep.start.y) / _eDy;
                _t5 = Math.max(0.02, Math.min(0.98, _t5));
                pipeData.px = _ep.start.x + _t5 * _eDx;
                pipeData.py = _ep.start.y + _t5 * _eDy;
            }
        }
        var dist = Math.sqrt((sprk.x - pipeData.px) ** 2 + (sprk.y - pipeData.py) ** 2);
        var distMm = dist / ppm * 1000;
        var pipeElev = pipeData.pipe.elev || 3500;
        var sprkElev = sprk.elev_mm || 2700;
        var dropH = pipeElev - sprkElev;
        var headerSize = parseInt(pipeData.pipe.size) || 25;
        // ═══ FLEXIDROP LENGTH SPLIT ═══
        // If total distance > flexidrop length → create HARD PIPE + FLEXIDROP
        // Flexidrop only covers the defined length (e.g., FD12=1200mm=1.2m)
        // Balance is rigid hard pipe from header junction
        var fdLenMm = dropInfo.length || 1200; // flexidrop length from DB in mm
        var fdLenPx = fdLenMm / 1000 * ppm; // convert to world px
        if (connType === 'flexidrop' && distMm > fdLenMm) {
            // Distance exceeds flexidrop length → split into hard pipe + flexidrop
            var dx = sprk.x - pipeData.px;
            var dy = sprk.y - pipeData.py;
            var norm = Math.sqrt(dx * dx + dy * dy);
            // Hard pipe runs from header junction to (dist - fdLen) point
            var hardLenPx = dist - fdLenPx;
            var hardEndX = pipeData.px + (dx / norm) * hardLenPx;
            var hardEndY = pipeData.py + (dy / norm) * hardLenPx;
            var hardTag = gPTag('FSB');
            PP.push({ id: Date.now() + i * 1000 + 1, sys: 'FSB', tag: hardTag,
                start: { x: pipeData.px, y: pipeData.py }, end: { x: hardEndX, y: hardEndY },
                size: headerSize, // Inherit header pipe size (not hardcoded 25)
                material: 'MSRED', slope: 0, dir: Math.abs(dx) > Math.abs(dy) ? 'H' : 'V',
                elev: pipeElev, _autoBranch: true, _branchFrom: pipeData.pipe.tag });
            warnings.push(sprk.tag + ': Hard pipe ' + hardTag + ' Ø' + headerSize + '×' + Math.round(hardLenPx / ppm * 1000) + 'mm + Flexidrop ' + dropType + ' (' + fdLenMm + 'mm)');
            // Flexidrop starts from hard pipe end
            pipeData.px = hardEndX;
            pipeData.py = hardEndY;
            console.log('  📐 Split: Hard pipe ' + Math.round(hardLenPx / ppm * 1000) + 'mm + Flexidrop ' + fdLenMm + 'mm = Total ' + Math.round(distMm) + 'mm');
            // Place reducer between hard pipe (headerSize) and flexidrop (25mm) if sizes differ
            if (headerSize > 25) {
                PF.push({ id: Date.now() + i * 1000 + 8, x: hardEndX, y: hardEndY, sys: 'FSD', tp: 'reducer',
                    _angle: 0, _fromSize: headerSize, _toSize: 25,
                    _auto: true, _autoReducer: true, _fireFitting: true,
                    _forDrop: hardTag, tag: 'RD-' + hardTag });
                console.log('  🔧 Reducer: Ø' + headerSize + ' → Ø25 at hard-pipe/flexidrop junction');
            }
        }
        // Create the drop pipe — min 25mm with reducer to sprinkler
        var dropTag = gPTag('FSD');
        var _eSpkI = PLUMB_FIX[sprk.fxType];
        var _eSpkT = _eSpkI ? _eSpkI._sprinklerType : 'SSP';
        var _eSpkDB = SPRINKLER_DB[_eSpkT];
        var _eSpkCS = _eSpkDB && _eSpkDB.sizes && _eSpkDB.sizes[0] ? _eSpkDB.sizes[0].dn : 15;
        var _eDropSz = Math.max(25, _eSpkCS);
        var _eNeedRed = (_eDropSz > _eSpkCS);
        PP.push({ id: Date.now() + i * 1000 + 2, sys: 'FSD', tag: dropTag,
            start: { x: pipeData.px, y: pipeData.py }, end: { x: pipeData.px, y: sprk.y }, // FORCE SAME X = vertical!
            size: _eDropSz, material: connType === 'flexidrop' ? 'FLEX' : 'MSRED',
            slope: 0, dir: 'V', elev: pipeElev,
            _branchFrom: pipeData.pipe.tag, _connFixture: sprk.tag,
            _autoBranch: true, _isFireDrop: true,
            _flexidrop: connType === 'flexidrop' ? dropType : 'rigid',
            _dropHeight: dropH,
            _reducerAtEnd: _eNeedRed, _reducerFrom: _eDropSz, _reducerTo: _eSpkCS });
        // CRITICAL: Move sprinkler to align with drop pipe (force vertical connection)
        sprk.x = pipeData.px; // Force sprinkler X to match pipe connection point
        // Do NOT change sprinkler angle - keep it at current rotation
        console.log('🔗 Sprinkler', sprk.tag, 'moved to X:', Math.round(pipeData.px), 'for vertical alignment');
        // Add reducer fitting at sprinkler end
        if (_eNeedRed) {
            PF.push({ id: Date.now() + i * 1000 + 4, x: pipeData.px, y: sprk.y, sys: 'FSD', tp: 'reducer', // Use pipeData.px for vertical alignment
                _angle: 0, _fromSize: _eDropSz, _toSize: _eSpkCS,
                _auto: true, _forDrop: dropTag, _atFixture: sprk.tag,
                tag: 'RD-' + dropTag });
        }
        // Pipe drop symbol
        if (dropH > 200) {
            PIPE_DROPS.push({ id: Date.now() + i * 1000 + 3,
                x: pipeData.px, y: sprk.y, // Use pipeData.px for vertical alignment
                dir: dropH > 0 ? 'down' : 'up', height: Math.abs(dropH), sys: 'FSD',
                _auto: true, _fromPipe: dropTag, _toFixture: sprk.tag,
                _flexidrop: connType === 'flexidrop' ? dropType : null });
        }
        delete sprk._fireConnOrder;
    }
    uSt();
    uSch();
    draw();
    var msg = '✅ Connected ' + ct + ' sprinklers via ' + (connType === 'flexidrop' ? dropType : 'rigid drop');
    if (warnings.length > 0)
        msg += ' | ⚠ ' + warnings.length + ' pipe extensions';
    document.getElementById('cMode').textContent = msg;
    fireConnectMode = null;
}
// ═══ ADD FIRE VALVES TO VALVE DRAWING ═══
var _origDrawValve = typeof drawValve === 'function' ? drawValve : null;
function drawFireValve(v) {
    var fvd = FIRE_VALVE_DB[v.vType];
    if (!fvd) {
        if (_origDrawValve)
            _origDrawValve(v);
        return;
    }
    cx.save();
    cx.translate(v.x, v.y);
    if (v._angle)
        cx.rotate(v._angle);
    var r = 10 / zm;
    // Red fire valve body
    cx.fillStyle = 'rgba(255,235,238,0.9)';
    cx.strokeStyle = fvd.col;
    cx.lineWidth = 2.5 / zm;
    if (v.vType === 'deluge' || v.vType === 'preaction' || v.vType === 'drypipe') {
        // Control valve — double circle
        cx.beginPath();
        cx.arc(0, 0, r, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
        cx.beginPath();
        cx.arc(0, 0, r * 0.6, 0, Math.PI * 2);
        cx.stroke();
        cx.fillStyle = fvd.col;
        cx.font = 'bold ' + (r * 0.8) + 'px serif';
        cx.textAlign = 'center';
        cx.textBaseline = 'middle';
        cx.fillText(fvd.sym, 0, 0);
    }
    else if (v.vType === 'alarm') {
        // Alarm check — triangle in circle
        cx.beginPath();
        cx.arc(0, 0, r, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
        cx.fillStyle = fvd.col;
        cx.beginPath();
        cx.moveTo(-r * 0.5, r * 0.4);
        cx.lineTo(r * 0.5, r * 0.4);
        cx.lineTo(0, -r * 0.5);
        cx.closePath();
        cx.fill();
    }
    else if (v.vType === 'fdc') {
        // FDC — two circles (siamese)
        cx.beginPath();
        cx.arc(-r * 0.4, 0, r * 0.6, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
        cx.beginPath();
        cx.arc(r * 0.4, 0, r * 0.6, 0, Math.PI * 2);
        cx.fill();
        cx.stroke();
    }
    else {
        // OS&Y, butterfly — standard gate shape
        cx.fillRect(-r, -r * 0.3, r * 2, r * 0.6);
        cx.strokeRect(-r, -r * 0.3, r * 2, r * 0.6);
        cx.strokeStyle = fvd.col;
        cx.lineWidth = 1.5 / zm;
        cx.beginPath();
        cx.moveTo(0, -r);
        cx.lineTo(0, r);
        cx.stroke();
        cx.beginPath();
        cx.arc(0, -r, r * 0.3, 0, Math.PI * 2);
        cx.stroke(); // Handwheel
    }
    // Label — REMOVED: Use annotations instead
    cx.restore();
}
// ═══ SPRINKLER ORDER NUMBERS during sequential connect ═══
function drawFireConnNumbers() {
    if (!fireConnectMode)
        return;
    fireConnectMode.sprinklers.forEach(function (sp, i) {
        cx.save();
        cx.translate(sp.x, sp.y);
        cx.fillStyle = '#D50000';
        cx.font = 'bold ' + fsPx(14, 7, 20) + 'px Outfit';
        cx.textAlign = 'center';
        cx.textBaseline = 'bottom';
        cx.fillText('#' + (i + 1), 0, -16 / zm);
        cx.restore();
    });
    if (fireConnectMode.phase === 'pipes') {
        fireConnectMode.pipes.forEach(function (pp2, i) {
            cx.save();
            cx.translate(pp2.px, pp2.py);
            cx.fillStyle = '#1565C0';
            cx.font = 'bold ' + fsPx(12, 7, 18) + 'px Outfit';
            cx.textAlign = 'center';
            cx.textBaseline = 'bottom';
            cx.fillText('P' + (i + 1), 0, -10 / zm);
            cx.restore();
        });
    }
}
// Toggle plan/elevation view
function togglePipeView() {
    pipeViewMode = pipeViewMode === 'plan' ? 'elevation' : 'plan';
    document.getElementById('tbPipeView').textContent = pipeViewMode === 'plan' ? '\uD83D\uDCD0 Plan' : '\uD83D\uDCD0 Elev';
    draw();
}
// Pipe Schedule generation
// ═══ AUTO PIPE SIZE ALL — Button handler to trigger auto sizing and show results ═══
// ═══ AUTO PIPE SIZING — SOURCE-BASED PROGRESSIVE DOWNSTREAM CALCULATION ═══
// Global: store pipe source points per system
var PIPE_SOURCES = []; // [{id, x, y, sys, srcType, tag, pressure, flow}]
function autoPipeSizeAll() {
    if (PP.length === 0) {
        alert('No pipes drawn. Draw pipes first, then auto-size.');
        return;
    }
    document.getElementById('autoSizePop')?.remove();
    // Count pipes per category
    var cats = {
        plumbSupply: { label: 'Plumbing Supply', icon: '\ud83d\udeb0', desc: 'CWS \u2022 HWS \u2022 HWR \u2022 DOM \u2022 FLS', color: '#1565C0', bg: '#E3F2FD', bdr: '#90CAF9',
            systems: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'FWS'], method: 'Source \u2192 FU Accumulate \u2192 Velocity Sizing', count: 0,
            srcTypes: ['Pump', 'Underground Tank', 'Overhead Tank', 'Riser', 'Water Meter', 'City Main'] },
        drainage: { label: 'Drainage / Waste', icon: '\ud83d\udebd', desc: 'WST \u2022 SOL \u2022 VNT \u2022 RWP \u2022 DRN', color: '#4E342E', bg: '#EFEBE9', bdr: '#BCAAA4',
            systems: ['WST', 'SOL', 'VNT', 'RWP', 'DRN'], method: 'End Fixture \u2192 DFU Accumulate \u2192 Code Sizing', count: 0,
            srcTypes: ['Stack', 'Floor Trap', 'Chamber', 'Manhole', 'Sump Pit'] },
        fire: { label: 'Fire Fighting', icon: '\ud83d\udd25', desc: 'FSM \u2022 FSB \u2022 FSD \u2022 FHM \u2022 FHB \u2022 FST', color: '#D50000', bg: '#FFEBEE', bdr: '#EF9A9A',
            systems: ['FSM', 'FSB', 'FSD', 'FHM', 'FHB', 'FST'], method: 'Source \u2192 Sprinkler Count \u2192 NBC/IS Schedule', count: 0,
            srcTypes: ['Fire Pump', 'Riser', 'Fire Tank', 'Jockey Pump', 'Wet Riser'] },
        chilled: { label: 'Chilled Water (HVAC)', icon: '\u2744\ufe0f', desc: 'CHWS \u2022 CHWR', color: '#00838F', bg: '#E0F7FA', bdr: '#80DEEA',
            systems: ['CHWS', 'CHWR'], method: 'AHU/FCU Load \u2192 Flow \u2192 Velocity Sizing', count: 0,
            srcTypes: ['Chiller', 'Header', 'AHU', 'FCU', 'Pump'] },
        vrf: { label: 'VRF / Refrigerant', icon: '\u2603', desc: 'REF_L \u2022 REF_S \u2022 REF_D', color: '#9C27B0', bg: '#F3E5F5', bdr: '#CE93D8',
            systems: ['REF_L', 'REF_S', 'REF_D'], method: 'ODU \u2192 IDU Branch \u2192 Manufacturer Chart', count: 0,
            srcTypes: ['ODU', 'BS Box', 'Header', 'Condensate Pump'] }
    };
    PP.forEach(function (p) { Object.keys(cats).forEach(function (ck) { if (cats[ck].systems.indexOf(p.sys) >= 0)
        cats[ck].count++; }); });
    // Check existing sources
    var srcMap = {};
    PIPE_SOURCES.forEach(function (s) { if (!srcMap[s.sys])
        srcMap[s.sys] = []; srcMap[s.sys].push(s); });
    var pop = document.createElement('div');
    pop.id = 'autoSizePop';
    pop.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);z-index:100003;max-width:600px;width:95%;max-height:90vh;overflow-y:auto;font-family:Outfit,sans-serif';
    var h = '<div style="background:linear-gradient(135deg,#00695C,#004D40);color:#fff;padding:14px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
    h += '<span style="font-weight:700;font-size:1rem">\ud83d\udccf Auto Pipe Sizing \u2014 Select Category</span>';
    h += '<button onclick="document.getElementById(\'autoSizePop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:4px 12px;border-radius:4px;cursor:pointer;font-weight:700">\u2715</button></div>';
    h += '<div style="padding:16px">';
    h += '<div style="background:#FFF8E1;border:1px solid #FFE082;border-radius:6px;padding:8px;margin-bottom:12px;font-size:0.68rem;color:#F57F17">';
    h += '\u26a0 <strong>How it works:</strong> Select category \u2192 Set source point (pump/tank/riser) \u2192 System calculates pipe sizes from source downstream to all fixtures.</div>';
    h += '<div style="background:#F5F5F5;border-radius:6px;padding:8px;margin-bottom:12px;font-size:0.7rem;border:1px solid #E0E0E0">';
    h += '<strong>\ud83d\udcca Pipes:</strong> ' + PP.length + ' | <strong>Fixtures:</strong> ' + PX.length + ' | <strong>Sources Set:</strong> ' + PIPE_SOURCES.length + '</div>';
    Object.keys(cats).forEach(function (ck) {
        var c = cats[ck];
        if (c.count === 0) {
            h += '<div style="display:block;width:100%;padding:10px 14px;margin:5px 0;border:2px solid #eee;border-radius:8px;background:#FAFAFA;opacity:0.5;font-size:0.75rem">';
            h += '<strong>' + c.icon + ' ' + c.label + '</strong> <span style="color:#bbb;font-size:0.6rem;margin-left:6px">No pipes drawn</span>';
            h += '<br><span style="color:#aaa;font-size:0.6rem">' + c.desc + '</span></div>';
        }
        else {
            // Check if source exists for any system in this category
            var hasSrc = c.systems.some(function (s) { return srcMap[s] && srcMap[s].length > 0; });
            var srcCount = 0;
            c.systems.forEach(function (s) { if (srcMap[s])
                srcCount += srcMap[s].length; });
            h += '<button onclick="showSourceSetup(\'' + ck + '\')" style="display:block;width:100%;padding:12px 14px;margin:5px 0;border:2px solid ' + c.bdr + ';border-radius:8px;background:' + c.bg + ';cursor:pointer;text-align:left;font-size:0.75rem;font-family:Outfit,sans-serif;transition:border-color 0.15s" onmouseover="this.style.borderColor=\'' + c.color + '\'" onmouseout="this.style.borderColor=\'' + c.bdr + '\'">';
            h += '<div style="display:flex;justify-content:space-between;align-items:center">';
            h += '<div><strong style="font-size:0.85rem;color:' + c.color + '">' + c.icon + ' ' + c.label + '</strong>';
            if (hasSrc)
                h += ' <span style="background:#2E7D32;color:#fff;padding:1px 6px;border-radius:10px;font-size:0.5rem">\u2713 Source Set</span>';
            h += '<br><span style="color:#777;font-size:0.6rem">' + c.desc + '</span></div>';
            h += '<div style="text-align:right"><span style="background:' + c.color + ';color:#fff;padding:3px 10px;border-radius:12px;font-weight:700;font-size:0.8rem">' + c.count + '</span>';
            h += '<br><span style="color:#999;font-size:0.55rem">pipes</span></div></div>';
            h += '<div style="margin-top:4px;font-size:0.58rem;color:#888">\u2699 ' + c.method + '</div></button>';
        }
    });
    h += '<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">';
    h += '<button onclick="autoSizeAllCategories()" style="background:#00695C;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:700;cursor:pointer;font-family:Outfit;font-size:0.7rem">\u26a1 Size ALL (Auto-detect Sources)</button>';
    h += '<button onclick="resetAllPipeSizes()" style="background:#78909C;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:700;cursor:pointer;font-family:Outfit;font-size:0.7rem">\u21ba Reset Defaults</button>';
    h += '<button onclick="clearAllSources()" style="background:#E65100;color:#fff;border:none;padding:8px 14px;border-radius:6px;font-weight:700;cursor:pointer;font-family:Outfit;font-size:0.7rem">\u2715 Clear Sources</button>';
    h += '</div></div>';
    pop.innerHTML = h;
    document.body.appendChild(pop);
}
// ═══ SOURCE SETUP — Select source type and click on pipe to mark source ═══
function showSourceSetup(catKey) {
    document.getElementById('autoSizePop')?.remove();
    var catDefs = {
        plumbSupply: { label: 'Plumbing Supply', icon: '\ud83d\udeb0', color: '#1565C0', systems: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'FWS'], defVel: 1.8,
            srcTypes: [{ key: 'pump', label: 'Pump', icon: '\u2699', defP: 4.0 }, { key: 'ugt', label: 'Underground Tank', icon: '\ud83d\udfa2', defP: 0.5 }, { key: 'oht', label: 'Overhead Tank', icon: '\ud83c\udfe2', defP: 2.0 }, { key: 'riser', label: 'Riser', icon: '\u2b24', defP: 3.0 }, { key: 'meter', label: 'Water Meter', icon: '\ud83d\udccf', defP: 2.5 }, { key: 'city', label: 'City Main', icon: '\ud83c\udfd8', defP: 2.0 }] },
        drainage: { label: 'Drainage / Waste', icon: '\ud83d\udebd', color: '#4E342E', systems: ['WST', 'SOL', 'VNT', 'RWP', 'DRN'], defVel: 1.5,
            srcTypes: [{ key: 'stack', label: 'Stack / Riser', icon: '\u2b24', defP: 0 }, { key: 'ft', label: 'Floor Trap', icon: '\u25a3', defP: 0 }, { key: 'chamber', label: 'Chamber / CI', icon: '\u25a0', defP: 0 }, { key: 'manhole', label: 'Manhole', icon: '\u25cb', defP: 0 }, { key: 'sump', label: 'Sump Pit', icon: '\u25bd', defP: 0 }] },
        fire: { label: 'Fire Fighting', icon: '\ud83d\udd25', color: '#D50000', systems: ['FSM', 'FSB', 'FSD', 'FHM', 'FHB', 'FST'], defVel: 0,
            srcTypes: [{ key: 'fpump', label: 'Fire Pump', icon: '\ud83d\ude92', defP: 7.0 }, { key: 'friser', label: 'Wet Riser', icon: '\u2b24', defP: 5.0 }, { key: 'ftank', label: 'Fire Tank', icon: '\ud83d\udea8', defP: 1.0 }, { key: 'jockey', label: 'Jockey Pump', icon: '\u2699', defP: 4.5 }] },
        chilled: { label: 'Chilled Water', icon: '\u2744\ufe0f', color: '#00838F', systems: ['CHWS', 'CHWR'], defVel: 2.0,
            srcTypes: [{ key: 'chiller', label: 'Chiller', icon: '\u2744', defP: 6.0 }, { key: 'header', label: 'Header', icon: '\u2550', defP: 5.0 }, { key: 'chpump', label: 'Chilled Water Pump', icon: '\u2699', defP: 5.5 }] },
        vrf: { label: 'VRF / Refrigerant', icon: '\u2603', color: '#9C27B0', systems: ['REF_L', 'REF_S', 'REF_D'], defVel: 0,
            srcTypes: [{ key: 'odu', label: 'ODU (Outdoor Unit)', icon: '\u2744', defP: 3.0 }, { key: 'bsbox', label: 'BS Box', icon: '\u25a0', defP: 2.0 }] }
    };
    var cat = catDefs[catKey];
    if (!cat)
        return;
    // Check existing sources for this category
    var existingSrc = PIPE_SOURCES.filter(function (s) { return cat.systems.indexOf(s.sys) >= 0; });
    var pop = document.createElement('div');
    pop.id = 'autoSizePop';
    pop.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);z-index:100003;max-width:550px;width:95%;max-height:90vh;overflow-y:auto;font-family:Outfit,sans-serif';
    var h = '<div style="background:linear-gradient(135deg,' + cat.color + ',' + cat.color + 'cc);color:#fff;padding:14px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
    h += '<span style="font-weight:700;font-size:0.95rem">' + cat.icon + ' ' + cat.label + ' \u2014 Set Source Point</span>';
    h += '<button onclick="document.getElementById(\'autoSizePop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:4px 12px;border-radius:4px;cursor:pointer;font-weight:700">\u2715</button></div>';
    h += '<div style="padding:16px">';
    // Existing sources — with editable pressure
    if (existingSrc.length > 0) {
        h += '<div style="background:#E8F5E9;border:1px solid #A5D6A7;border-radius:8px;padding:10px;margin-bottom:12px;font-size:0.7rem">';
        h += '<strong>\u2713 Existing Sources (' + existingSrc.length + '):</strong><br>';
        existingSrc.forEach(function (s, i) {
            var gIdx = PIPE_SOURCES.indexOf(s);
            h += '<div style="display:flex;align-items:center;gap:6px;margin:4px 0;padding:6px 8px;background:#fff;border-radius:6px;border:1px solid #C8E6C9">';
            h += '<span style="font-weight:700;color:' + cat.color + '">' + s.srcType + '</span>';
            h += '<span style="font-size:0.6rem;color:#888">(' + s.sys + ')</span>';
            h += '<span style="font-size:0.6rem;color:#666;margin-left:auto">Set Pressure:</span>';
            h += '<input type="number" id="srcSetP_' + gIdx + '" value="' + s.pressure + '" min="0" max="20" step="0.1" style="width:55px;padding:3px 5px;border:2px solid ' + cat.color + '66;border-radius:4px;font-size:0.75rem;font-weight:700;text-align:center;color:' + cat.color + '" onchange="PIPE_SOURCES[' + gIdx + '].pressure=parseFloat(this.value)||0">';
            h += '<span style="font-size:0.6rem;color:#888">Bar</span>';
            h += '</div>';
        });
        h += '<div style="display:flex;gap:6px;margin-top:8px">';
        h += '<button onclick="runAutoSizeFromSource(\'' + catKey + '\')" style="flex:1;background:#2E7D32;color:#fff;border:none;padding:8px 12px;border-radius:5px;font-weight:700;cursor:pointer;font-size:0.75rem;font-family:Outfit">\u26a1 Calculate with Set Pressure</button>';
        h += '</div>';
        h += '</div>';
    }
    // Source type selection + pipe system
    h += '<div style="font-weight:700;font-size:0.8rem;margin-bottom:8px;color:' + cat.color + '">Step 1: Select Source Type</div>';
    cat.srcTypes.forEach(function (st) {
        h += '<button onclick="startSourcePlacement(\'' + catKey + '\',\'' + st.key + '\',\'' + st.label + '\',' + st.defP + ')" style="display:block;width:100%;padding:10px 14px;margin:4px 0;border:2px solid ' + cat.color + '33;border-radius:8px;background:' + cat.bg + ';cursor:pointer;text-align:left;font-size:0.75rem;font-family:Outfit,sans-serif;transition:all 0.15s" onmouseover="this.style.borderColor=\'' + cat.color + '\';this.style.background=\'' + cat.color + '15\'" onmouseout="this.style.borderColor=\'' + cat.color + '33\';this.style.background=\'' + cat.bg + '\'">';
        h += '<strong>' + st.icon + ' ' + st.label + '</strong>';
        h += '<span style="float:right;color:#999;font-size:0.6rem">Default: ' + st.defP + 'Bar</span>';
        h += '</button>';
    });
    h += '<div style="margin-top:12px;display:flex;gap:6px;flex-wrap:wrap">';
    h += '<button onclick="document.getElementById(\'autoSizePop\').remove();autoPipeSizeAll()" style="background:#607D8B;color:#fff;border:none;padding:7px 12px;border-radius:5px;font-weight:700;cursor:pointer;font-family:Outfit;font-size:0.7rem">\u2190 Back</button>';
    if (existingSrc.length > 0) {
        h += '<button onclick="clearCatSources(\'' + catKey + '\')" style="background:#E65100;color:#fff;border:none;padding:7px 12px;border-radius:5px;font-weight:700;cursor:pointer;font-family:Outfit;font-size:0.7rem">\u2715 Clear Sources</button>';
    }
    h += '</div></div>';
    pop.innerHTML = h;
    document.body.appendChild(pop);
}
// ═══ START SOURCE PLACEMENT — User clicks on pipe start point ═══
function startSourcePlacement(catKey, srcType, srcLabel, defPressure) {
    document.getElementById('autoSizePop')?.remove();
    var catSys = { plumbSupply: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'FWS'], drainage: ['WST', 'SOL', 'VNT', 'RWP', 'DRN'],
        fire: ['FSM', 'FSB', 'FSD', 'FHM', 'FHB', 'FST'], chilled: ['CHWS', 'CHWR'], vrf: ['REF_L', 'REF_S', 'REF_D'] };
    var catCol = { plumbSupply: '#1565C0', drainage: '#4E342E', fire: '#D50000', chilled: '#00838F', vrf: '#9C27B0' };
    // Store pending source info
    window._pendSource = { catKey: catKey, srcType: srcType, srcLabel: srcLabel, pressure: defPressure, systems: catSys[catKey], color: catCol[catKey] };
    // Show pressure input bar at top
    var bar = document.getElementById('srcBar');
    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'srcBar';
        bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:100004;background:linear-gradient(135deg,#1B5E20,#2E7D32);color:#fff;padding:8px 16px;display:flex;align-items:center;gap:12px;font-family:Outfit;box-shadow:0 4px 12px rgba(0,0,0,0.3)';
        document.body.appendChild(bar);
    }
    bar.style.display = 'flex';
    bar.innerHTML = '<strong style="font-size:0.85rem">\ud83d\udccd ' + srcLabel + '</strong>' +
        '<span style="font-size:0.7rem;opacity:0.9">Pressure (Bar):</span>' +
        '<input id="srcPressInput" type="number" value="' + defPressure + '" min="0" max="20" step="0.1" style="width:60px;padding:4px;border:none;border-radius:4px;font-size:0.8rem;font-weight:700;text-align:center">' +
        '<span style="font-size:0.7rem;opacity:0.9">Pipe System:</span>' +
        '<select id="srcSysSelect" style="padding:4px;border:none;border-radius:4px;font-size:0.7rem;font-weight:600">' +
        catSys[catKey].map(function (s) { var ps = PIPE_SYS[s]; return '<option value="' + s + '">' + (ps ? ps.abbr : s) + '</option>'; }).join('') + '</select>' +
        '<span style="font-size:0.7rem;background:rgba(255,255,255,0.2);padding:3px 8px;border-radius:4px">\ud83d\udc49 Click on a pipe START point to mark source</span>' +
        '<button onclick="cancelSourcePlacement()" style="margin-left:auto;background:rgba(255,255,255,0.2);color:#fff;border:none;padding:4px 10px;border-radius:4px;cursor:pointer;font-weight:700;font-family:Outfit">Cancel \u2715</button>';
    // Set click mode
    window._sourceClickMode = true;
    document.getElementById('cMode').textContent = '\ud83d\udccd Click on a pipe START point to place ' + srcLabel + ' source | ESC to cancel';
    draw();
}
function cancelSourcePlacement() {
    window._pendSource = null;
    window._sourceClickMode = false;
    var bar = document.getElementById('srcBar');
    if (bar)
        bar.style.display = 'none';
    document.getElementById('cMode').textContent = 'Source placement cancelled';
    draw();
}
// ═══ HANDLE SOURCE CLICK — Called from mousedown when _sourceClickMode is active ═══
function handleSourceClick(px, py) {
    var pend = window._pendSource;
    if (!pend)
        return false;
    var sys = document.getElementById('srcSysSelect')?.value || pend.systems[0];
    var pressure = parseFloat(document.getElementById('srcPressInput')?.value) || pend.pressure;
    // Find nearest pipe endpoint of matching system within 30px
    var bestPipe = null, bestDist = 30, bestPt = null, bestEnd = 'start';
    PP.forEach(function (p) {
        if (pend.systems.indexOf(p.sys) < 0)
            return;
        if (sys !== '*' && p.sys !== sys)
            return;
        var ds = Math.sqrt((px - p.start.x) ** 2 + (py - p.start.y) ** 2);
        var de = Math.sqrt((px - p.end.x) ** 2 + (py - p.end.y) ** 2);
        if (ds < bestDist) {
            bestDist = ds;
            bestPipe = p;
            bestPt = { x: p.start.x, y: p.start.y };
            bestEnd = 'start';
        }
        if (de < bestDist) {
            bestDist = de;
            bestPipe = p;
            bestPt = { x: p.end.x, y: p.end.y };
            bestEnd = 'end';
        }
    });
    if (!bestPipe) {
        document.getElementById('cMode').textContent = '\u274c No ' + sys + ' pipe found near click. Click closer to a pipe start/end point.';
        return true;
    }
    // Create source point
    svU();
    var srcId = Date.now();
    PIPE_SOURCES.push({
        id: srcId, x: bestPt.x, y: bestPt.y, sys: bestPipe.sys,
        srcType: pend.srcLabel, srcKey: pend.srcType,
        tag: 'SRC-' + String(PIPE_SOURCES.length + 1).padStart(2, '0'),
        pressure: pressure, flow: 0, catKey: pend.catKey,
        color: pend.color, pipeTag: bestPipe.tag, pipeEnd: bestEnd
    });
    // Mark the pipe as source pipe
    bestPipe._isSource = true;
    bestPipe._sourceEnd = bestEnd;
    // End source placement mode
    window._pendSource = null;
    window._sourceClickMode = false;
    var bar = document.getElementById('srcBar');
    if (bar)
        bar.style.display = 'none';
    draw();
    document.getElementById('cMode').textContent = '\u2705 Source "' + pend.srcLabel + '" placed at ' + bestPipe.tag + ' (' + bestPipe.sys + ') P=' + pressure + 'm | Click \ud83d\udccfAutoSize to calculate';
    // Ask: calculate now?
    setTimeout(function () {
        showSourceSetup(pend.catKey);
    }, 300);
    return true;
}
// ═══ RUN AUTO-SIZE FROM SOURCE — Graph traversal downstream ═══
function runAutoSizeFromSource(catKey) {
    // Remove any existing autoSizePop with any ID suffix
    document.querySelectorAll('[id^="autoSizePop"]').forEach(function (el) { el.remove(); });
    svU();
    var catSys = { plumbSupply: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'FWS'], drainage: ['WST', 'SOL', 'VNT', 'RWP', 'DRN'],
        fire: ['FSM', 'FSB', 'FSD', 'FHM', 'FHB', 'FST'], chilled: ['CHWS', 'CHWR'], vrf: ['REF_L', 'REF_S', 'REF_D'] };
    var systems = catSys[catKey] || [];
    var catLabel = { plumbSupply: 'Plumbing Supply', drainage: 'Drainage', fire: 'Fire Fighting', chilled: 'Chilled Water', vrf: 'VRF' }[catKey] || catKey;
    var catColor = { plumbSupply: '#1565C0', drainage: '#4E342E', fire: '#D50000', chilled: '#00838F', vrf: '#9C27B0' }[catKey] || '#333';
    // Get sources for this category
    var sources = PIPE_SOURCES.filter(function (s) { return systems.indexOf(s.sys) >= 0; });
    if (sources.length === 0) {
        alert('No source point set for ' + catLabel + '. Click the category to set a source first.');
        autoPipeSizeAll();
        return;
    }
    // Get pipes for this category
    var catPipes = PP.filter(function (p) { return systems.indexOf(p.sys) >= 0; });
    if (catPipes.length === 0) {
        autoPipeSizeAll();
        return;
    }
    // ═══ CLEAR OLD CALCULATION DATA — prevent stale values from previous runs ═══
    catPipes.forEach(function (p) {
        delete p._frictionTotal;
        delete p._frictionPerM;
        delete p._pressureAvail;
        delete p._pressureLoss;
        delete p._velocity;
        delete p._fireFlow;
        delete p._fireFlowLPM;
        delete p._fireSpkDesign;
        delete p._fireSpkTotal;
        delete p._cumLenFromSource;
        delete p._sourceP;
        delete p._hopsFromSource;
    });
    // BUILD PIPE GRAPH: adjacency list
    // Each pipe has start and end. Pipes connect when endpoints are near each other (within 25px)
    var graph = {}; // pipeTag -> {pipe, downstreamPipes:[], upstreamPipes:[], fixtures:[], fittings:[]}
    catPipes.forEach(function (p) {
        graph[p.tag] = { pipe: p, down: [], up: [], fixtures: [], fu: 0, cumFU: 0, flow: 0, sized: false };
    });
    // Build connections — check ALL endpoint combinations (end→start, end→end, start→start, start→end)
    var connTol = 60; // 60px tolerance — 1.2m at ppm=50 for robust fire pipe connectivity
    catPipes.forEach(function (p) {
        catPipes.forEach(function (dp) {
            if (dp === p)
                return;
            // Don't require same sub-system — allow FSM→FSB connections etc.
            // Check all 4 endpoint combinations
            var es = Math.sqrt((p.end.x - dp.start.x) ** 2 + (p.end.y - dp.start.y) ** 2);
            var ee = Math.sqrt((p.end.x - dp.end.x) ** 2 + (p.end.y - dp.end.y) ** 2);
            var ss = Math.sqrt((p.start.x - dp.start.x) ** 2 + (p.start.y - dp.start.y) ** 2);
            var se = Math.sqrt((p.start.x - dp.end.x) ** 2 + (p.start.y - dp.end.y) ** 2);
            // p.end → dp.start: p is upstream of dp (normal flow direction)
            if (es < connTol) {
                if (graph[p.tag].down.indexOf(dp.tag) < 0)
                    graph[p.tag].down.push(dp.tag);
                if (graph[dp.tag].up.indexOf(p.tag) < 0)
                    graph[dp.tag].up.push(p.tag);
            }
            // p.end → dp.end: one is reversed — treat shorter pipe as downstream
            if (ee < connTol && es >= connTol) {
                var pLen2 = Math.sqrt((p.end.x - p.start.x) ** 2 + (p.end.y - p.start.y) ** 2);
                var dpLen2 = Math.sqrt((dp.end.x - dp.start.x) ** 2 + (dp.end.y - dp.start.y) ** 2);
                if (pLen2 >= dpLen2) {
                    if (graph[p.tag].down.indexOf(dp.tag) < 0)
                        graph[p.tag].down.push(dp.tag);
                    if (graph[dp.tag].up.indexOf(p.tag) < 0)
                        graph[dp.tag].up.push(p.tag);
                }
            }
            // p.start → dp.start: treat longer pipe as downstream
            if (ss < connTol && es >= connTol && se >= connTol) {
                var pLen3 = Math.sqrt((p.end.x - p.start.x) ** 2 + (p.end.y - p.start.y) ** 2);
                var dpLen3 = Math.sqrt((dp.end.x - dp.start.x) ** 2 + (dp.end.y - dp.start.y) ** 2);
                if (pLen3 < dpLen3) {
                    if (graph[p.tag].down.indexOf(dp.tag) < 0)
                        graph[p.tag].down.push(dp.tag);
                    if (graph[dp.tag].up.indexOf(p.tag) < 0)
                        graph[dp.tag].up.push(p.tag);
                }
            }
            // Also check pipe body proximity — T-branch off main
            var plsq = (dp.end.x - dp.start.x) ** 2 + (dp.end.y - dp.start.y) ** 2;
            if (plsq > 100) {
                var t6 = Math.max(0.05, Math.min(0.95, ((p.start.x - dp.start.x) * (dp.end.x - dp.start.x) + (p.start.y - dp.start.y) * (dp.end.y - dp.start.y)) / plsq));
                var pjx = dp.start.x + t6 * (dp.end.x - dp.start.x), pjy = dp.start.y + t6 * (dp.end.y - dp.start.y);
                var db = Math.sqrt((p.start.x - pjx) ** 2 + (p.start.y - pjy) ** 2);
                if (db < connTol && es >= connTol) {
                    // p.start touches dp body → dp is upstreaBarer, p branches off
                    if (graph[dp.tag].down.indexOf(p.tag) < 0)
                        graph[dp.tag].down.push(p.tag);
                    if (graph[p.tag].up.indexOf(dp.tag) < 0)
                        graph[p.tag].up.push(dp.tag);
                }
            }
            // Also check p body for dp start
            var plsq2 = (p.end.x - p.start.x) ** 2 + (p.end.y - p.start.y) ** 2;
            if (plsq2 > 100) {
                var t7 = Math.max(0.05, Math.min(0.95, ((dp.start.x - p.start.x) * (p.end.x - p.start.x) + (dp.start.y - p.start.y) * (p.end.y - p.start.y)) / plsq2));
                var pjx2 = p.start.x + t7 * (p.end.x - p.start.x), pjy2 = p.start.y + t7 * (p.end.y - p.start.y);
                var db2 = Math.sqrt((dp.start.x - pjx2) ** 2 + (dp.start.y - pjy2) ** 2);
                if (db2 < connTol && es >= connTol) {
                    // dp.start touches p body → p is upstreaBarer, dp branches off
                    if (graph[p.tag].down.indexOf(dp.tag) < 0)
                        graph[p.tag].down.push(dp.tag);
                    if (graph[dp.tag].up.indexOf(p.tag) < 0)
                        graph[dp.tag].up.push(p.tag);
                }
            }
        });
    });
    // Assign fixtures to nearest pipe endpoint
    PX.forEach(function (fx) {
        var info = PLUMB_FIX[fx.fxType];
        if (!info || !info.connectors)
            return;
        var bestTag = null, bestDist = 80;
        catPipes.forEach(function (p) {
            info.connectors.forEach(function (c) {
                if (c.type !== p.sys)
                    return;
                var de = Math.sqrt((fx.x - p.end.x) ** 2 + (fx.y - p.end.y) ** 2);
                var ds = Math.sqrt((fx.x - p.start.x) ** 2 + (fx.y - p.start.y) ** 2);
                var md = Math.min(de, ds);
                if (md < bestDist) {
                    bestDist = md;
                    bestTag = p.tag;
                }
            });
        });
        if (bestTag && graph[bestTag]) {
            graph[bestTag].fixtures.push(fx);
            graph[bestTag].fu += (info.fu || 0);
        }
    });
    // TRAVERSE: BFS from source, accumulate FU downstream→upstream (reverse for supply)
    // For supply: source is upstream, sizing goes downstream
    // First: find source pipes
    var sourceTags = [];
    sources.forEach(function (src) {
        catPipes.forEach(function (p) {
            var ds = Math.sqrt((src.x - p.start.x) ** 2 + (src.y - p.start.y) ** 2);
            var de = Math.sqrt((src.x - p.end.x) ** 2 + (src.y - p.end.y) ** 2);
            if (ds < 30 || de < 30) {
                if (sourceTags.indexOf(p.tag) < 0)
                    sourceTags.push(p.tag);
            }
        });
    });
    // Accumulate FU from leaves up to source (reverse BFS)
    // Find leaf pipes (no downstream)
    var leaves = Object.keys(graph).filter(function (t) { return graph[t].down.length === 0; });
    // Multi-pass: propagate FU from leaves toward source
    for (var pass = 0; pass < 20; pass++) {
        var changed = false;
        Object.keys(graph).forEach(function (t) {
            var node = graph[t];
            var downFU = 0;
            node.down.forEach(function (dt) { downFU += (graph[dt] ? graph[dt].cumFU : 0); });
            var newCum = node.fu + downFU;
            if (newCum !== node.cumFU) {
                node.cumFU = newCum;
                changed = true;
            }
        });
        if (!changed)
            break;
    }
    // SIZE PIPES based on cumulative FU
    // Hunter's Curve: FU → GPM → L/s → Pipe diameter
    function fuToGPM2(fu) { if (fu <= 0)
        return 0; if (fu < 100)
        return Math.round(1.0 * Math.sqrt(fu) * 10) / 10; return Math.round(0.6 * Math.pow(fu, 0.65) * 10) / 10; }
    var stdSizes = [15, 20, 25, 32, 40, 50, 65, 80, 100, 125, 150, 200, 250, 300];
    function sizePipe2(lps, maxVel) {
        if (lps <= 0)
            return 25;
        maxVel = maxVel || 1.8;
        var area = lps / maxVel * 1000000;
        var dia = Math.sqrt(4 * area / Math.PI);
        for (var i = 0; i < stdSizes.length; i++) {
            if (stdSizes[i] >= dia)
                return stdSizes[i];
        }
        return 300;
    }
    var sized = 0;
    // Calculate distance from source for pressure drop
    var sourceP = sources[0] ? sources[0].pressure : 30;
    catPipes.forEach(function (p) {
        var node = graph[p.tag];
        if (!node)
            return;
        var cumFU = node.cumFU;
        p._serveFU = cumFU;
        p._cumFU = cumFU;
        // Distance from source (rough — count hops)
        var hops = 0;
        var cur = p.tag;
        for (var h2 = 0; h2 < 50; h2++) {
            if (sourceTags.indexOf(cur) >= 0)
                break;
            var upT = graph[cur] ? graph[cur].up[0] : null;
            if (!upT)
                break;
            cur = upT;
            hops++;
        }
        p._hopsFromSource = hops;
        var pLen = p._calcLenM || Math.sqrt((p.end.x - p.start.x) ** 2 + (p.end.y - p.start.y) ** 2) / ppm;
        if (catKey === 'fire') {
            // Fire sizing by sprinkler count
            try {
                autoSizeFirePipes();
            }
            catch (e) {
                console.warn('autoSizeFirePipes error:', e);
            }
            return;
        }
        if (catKey === 'drainage') {
            // Drainage: DFU-based
            var drainMin = p.sys === 'SOL' ? 100 : (p.sys === 'WST' ? 40 : (p.sys === 'VNT' ? 40 : 50));
            var drainSize = cumFU <= 2 ? drainMin : cumFU <= 6 ? 50 : cumFU <= 20 ? 65 : cumFU <= 60 ? 80 : 100;
            if (p.sys === 'SOL')
                drainSize = Math.max(drainSize, 100);
            p._suggestedSize = drainSize;
            if (!p._userSized) {
                p.size = drainSize;
                p._autoSized = true;
                sized++;
            }
            return;
        }
        // Supply/chilled: velocity-based from FU
        if (cumFU > 0) {
            var gpm = fuToGPM2(cumFU);
            var lps = gpm * 0.0631;
            var maxVel = 1.8;
            var sugSize = sizePipe2(lps, maxVel);
            p._suggestedSize = sugSize;
            p._calcGPM = gpm;
            p._calcLPS = lps;
            if (!p._userSized) {
                p.size = sugSize;
                p._autoSized = true;
                sized++;
            }
        }
        else {
            // No fixtures — size based on downstream pipe sizes or minimum
            var maxDownSize = 0;
            var nd = graph[p.tag] ? graph[p.tag].down : [];
            nd.forEach(function (dt) { var dp = graph[dt] ? graph[dt].pipe : null; if (dp && dp._suggestedSize)
                maxDownSize = Math.max(maxDownSize, dp._suggestedSize); if (dp)
                maxDownSize = Math.max(maxDownSize, dp.size); });
            var minSize = (catKey === 'chilled') ? 25 : 20;
            var sugSize2 = Math.max(maxDownSize, minSize);
            p._suggestedSize = sugSize2;
            if (!p._userSized) {
                p.size = sugSize2;
                p._autoSized = true;
                sized++;
            }
        }
    });
    // ═══ PRESSURE CALCULATION — Hazen-Williams (Enhanced for Fire + Plumbing) ═══
    // Hazen-Williams: hf = (10.67 × L × Q^1.852) / (C^1.852 × D^4.87)
    // hf in meters head, L in meters, Q in m³/s, D in meters
    var hwC = { CPVC: 150, CPVCF: 150, UPVC: 150, PPR: 150, GI: 120, MS: 120, MSRED: 120, MSGALV: 120, MSSCH40: 120, MSSCH80: 100, SS: 140, CI: 130, PE: 150, HDPE: 150 };
    var _totalPressureLoss = 0;
    // ── FIRE-SPECIFIC: Design Area Method (NFPA 13 / IS:15105) ──
    // Only a limited number of sprinklers operate simultaneously based on hazard class
    // Using window scope so showAutoSizeResults can access these values
    window._fireQPerSpk = 0; // L/min per sprinkler
    var _fireKFactor = 80;
    window._fireDesignSpkCount = 12; // Max simultaneous sprinklers (from design area)
    window._fireTotalSpkCount = 0;
    var _fireQPerSpk = window._fireQPerSpk;
    var _fireDesignSpkCount = window._fireDesignSpkCount;
    var _fireTotalSpkCount = window._fireTotalSpkCount;
    if (catKey === 'fire') {
        var _fSpks = PX.filter(function (f) { return PLUMB_FIX[f.fxType] && PLUMB_FIX[f.fxType]._isSprinkler; });
        _fireTotalSpkCount = _fSpks.length;
        window._fireTotalSpkCount = _fireTotalSpkCount;
        if (_fSpks.length > 0) {
            var _spType = _fSpks[0]._sprinklerType || _fSpks[0].fxType?.replace('SPK_', '') || 'SSP';
            var _spDB = (typeof SPRINKLER_DB !== 'undefined') ? SPRINKLER_DB[_spType] : null;
            if (_spDB)
                _fireKFactor = _spDB.kFactor || 80;
        }
        _fireQPerSpk = _fireKFactor * Math.sqrt(0.5); // Q=K√P at 0.5 bar min
        window._fireQPerSpk = _fireQPerSpk;
        // Calculate max simultaneous sprinklers from hazard design area
        var _fHz = (typeof FIRE_HAZARD !== 'undefined' && typeof currentFireHazard !== 'undefined') ? FIRE_HAZARD[currentFireHazard] : null;
        if (_fHz) {
            var _maxAreaPerSpk = _fHz.maxArea || 12.1;
            var _designArea = _fHz.designArea || 139;
            _fireDesignSpkCount = Math.ceil(_designArea / _maxAreaPerSpk);
            if (_fireDesignSpkCount < 4)
                _fireDesignSpkCount = 4;
            window._fireDesignSpkCount = _fireDesignSpkCount;
        }
    }
    // ── Calculate real pipe length with smart minimum based on pipe type ──
    catPipes.forEach(function (p) {
        var pixLen = Math.sqrt((p.end.x - p.start.x) ** 2 + (p.end.y - p.start.y) ** 2);
        var lenM = pixLen / ppm;
        // Smart minimum length based on pipe type:
        // FSD drops: use drop length if stored, or flexidrop length, else min 1.0m (vertical drop)
        // FSB branches: minimum 1.5m (typical branch between sprinklers ~3m, half segment)
        // FSM mains: minimum 2.0m (typical main runs are longer)
        // Other: 0.5m
        if (lenM < 0.2) {
            if (p.sys === 'FSD') {
                // Check for stored drop length (from flexidrop popup)
                var fdInfo = window._flexidropInfo ? window._flexidropInfo[p.tag] : null;
                if (fdInfo && fdInfo.length)
                    lenM = fdInfo.length / 1000; // mm to m
                else if (p._dropLength)
                    lenM = p._dropLength / 1000;
                else
                    lenM = 1.0; // Default drop height 1.0m
            }
            else if (p.sys === 'FSB') {
                lenM = 1.5; // Typical branch segment
            }
            else if (p.sys === 'FSM' || p.sys === 'FHM') {
                lenM = 2.0; // Typical main segment
            }
            else {
                lenM = 0.5; // Generic minimum
            }
        }
        p._calcLenM = Math.round(lenM * 100) / 100;
    });
    // ── BFS pressure traversal from source outward ──
    var visited = {};
    var queue = [];
    sourceTags.forEach(function (st) {
        if (graph[st]) {
            var sp = graph[st].pipe;
            sp._sourceP = sourceP;
            sp._pressureAvail = sourceP;
            sp._cumLenFromSource = sp._calcLenM || 0.5;
            // Calculate flow for source pipe too
            if (catKey === 'fire') {
                var _srcSpk = sp._fireSpkDown || sp._fireCalcSpk || 1;
                if (sp.sys === 'FSD')
                    _srcSpk = 1;
                var _srcEffective = Math.min(_srcSpk, _fireDesignSpkCount);
                sp._fireSpkDesign = _srcEffective;
                sp._fireSpkTotal = _srcSpk;
                var _srcQ = _srcEffective * _fireQPerSpk;
                sp._fireFlow = Math.round(_srcQ * 10) / 10;
                sp._fireFlowLPM = _srcQ;
                var _srcDia = (sp._suggestedSize || sp.size || 25) / 1000;
                var _srcArea = Math.PI * _srcDia * _srcDia / 4;
                sp._velocity = _srcArea > 0 ? Math.round((_srcQ / (60 * 1000) / _srcArea) * 100) / 100 : 0;
            }
            visited[st] = true;
            queue.push(st);
        }
    });
    var bfsIter = 0;
    console.log('🔍 Starting BFS for', catKey, '- Queue has', queue.length, 'source pipes');
    console.log('🔍 Total', catPipes.length, 'pipes to process');
    while (queue.length > 0 && bfsIter < 1000) {
        bfsIter++;
        var curTag = queue.shift();
        var curNode = graph[curTag];
        if (!curNode)
            continue;
        var curPipe = curNode.pipe;
        var parentP = curPipe._pressureAvail || sourceP;
        if (bfsIter <= 5) {
            console.log('  BFS #' + bfsIter + ': Processing', curTag, 'downstream:', curNode.down.length, 'pipes');
        }
        curNode.down.forEach(function (dTag) {
            if (visited[dTag])
                return;
            visited[dTag] = true;
            var dNode = graph[dTag];
            if (!dNode)
                return;
            var dp = dNode.pipe;
            var dpLen = dp._calcLenM || 0.5;
            var dpDia = (dp._suggestedSize || dp.size || 25) / 1000; // meters
            var dpMat = dp.material || 'MS';
            var dpC = hwC[dpMat] || 120;
            var dpArea = Math.PI * dpDia * dpDia / 4;
            var dpLPS = 0; // flow in m³/s
            var dpVel = 0;
            // ── FLOW CALCULATION (fire vs plumbing) ──
            if (catKey === 'fire') {
                // Fire: flow based on sprinkler count downstream (capped to design area)
                var spkCount = dp._fireSpkDown || dp._fireCalcSpk || 1;
                // FSD drops serve exactly 1 sprinkler
                if (dp.sys === 'FSD')
                    spkCount = 1;
                // ═══ DESIGN AREA CAP: Never more than design area sprinklers operating ═══
                // Per NFPA 13 / IS:15105, only a limited area of sprinklers operate simultaneously
                // Pipes near source may serve 189 sprinklers but only ~12 operate at once
                var effectiveSpk = Math.min(spkCount, _fireDesignSpkCount);
                dp._fireSpkDesign = effectiveSpk; // Store for display
                dp._fireSpkTotal = spkCount; // Total downstream (for sizing, not flow)
                var qLPM = effectiveSpk * _fireQPerSpk; // L/min — capped flow
                dpLPS = qLPM / (60 * 1000); // m³/s
                dpVel = dpArea > 0 ? dpLPS / dpArea : 0;
                dp._fireFlow = Math.round(qLPM * 10) / 10;
                dp._fireFlowLPM = qLPM;
            }
            else {
                // Plumbing: FU-based
                var dpFU = dp._cumFU || 0;
                var dpGPM = dpFU > 0 ? fuToGPM2(dpFU) : 1;
                dpLPS = dpGPM * 0.0631 / 1000; // m³/s
                dpVel = dpArea > 0 ? dpLPS / dpArea : 0;
            }
            // ── HAZEN-WILLIAMS FRICTION LOSS ──
            var hfPerM = 0;
            if (dpLPS > 0 && dpDia > 0) {
                hfPerM = (10.67 * Math.pow(dpLPS, 1.852)) / (Math.pow(dpC, 1.852) * Math.pow(dpDia, 4.87));
            }
            var hfTotal = hfPerM * dpLen;
            // Fitting losses — 20% equivalent length method
            hfTotal *= 1.2;
            // ── ELEVATION HEAD LOSS ──
            var elevLoss = 0;
            if (dp.elev && curPipe.elev) {
                var dElev = (dp.elev - curPipe.elev) / 1000; // mm to meters
                elevLoss = dElev * 0.098; // meters head to bar (approx)
            }
            // ── STORE RESULTS ON PIPE ──
            var frictionBar = hfTotal / 10.2; // convert m head to bar
            var totalLoss = frictionBar + Math.max(0, elevLoss);
            dp._fireSpkDown = spkCount; // Store sprinkler count used in calc
            dp._frictionPerM = Math.round(hfPerM * 10000) / 10000;
            // Sanity check: cap friction at source pressure to prevent absurd values
            // This catches cases where pipe size is wrong/default
            if (totalLoss > sourceP * 2 && catKey === 'fire') {
                // Likely using wrong pipe diameter — recalc with actual size
                var actualDia = (dp.size || 25) / 1000;
                var actualArea = Math.PI * actualDia * actualDia / 4;
                if (actualDia !== dpDia && actualDia > dpDia) {
                    // Recalculate with correct diameter
                    var hf2 = (10.67 * Math.pow(dpLPS, 1.852)) / (Math.pow(dpC, 1.852) * Math.pow(actualDia, 4.87));
                    var hfT2 = hf2 * dpLen * 1.2;
                    var fB2 = hfT2 / 10.2;
                    totalLoss = fB2 + Math.max(0, elevLoss);
                    dpVel = actualArea > 0 ? dpLPS / actualArea : 0;
                }
                // Final cap at source pressure (can't lose more than what's available)
                totalLoss = Math.min(totalLoss, sourceP);
            }
            dp._frictionTotal = Math.round(totalLoss * 10000) / 10000;
            dp._velocity = Math.round(dpVel * 100) / 100;
            dp._pressureAvail = Math.round(Math.max(0, parentP - totalLoss) * 10000) / 10000;
            dp._pressureLoss = Math.round(totalLoss * 10000) / 10000;
            // DEBUG: Log if pressure is zero
            if (dp._pressureAvail === 0 && catKey === 'fire') {
                console.log('⚠ ZERO PRESSURE:', dp.tag, 'parentP:', parentP, 'totalLoss:', totalLoss, 'sourceP:', sourceP);
            }
            dp._cumPathLoss = Math.round((sourceP - (parentP - totalLoss)) * 10000) / 10000; // Cumulative from source
            dp._sourceP = sourceP;
            dp._cumLenFromSource = Math.round(((curPipe._cumLenFromSource || 0) + dpLen) * 100) / 100;
            _totalPressureLoss = Math.max(_totalPressureLoss, sourceP - (dp._pressureAvail || 0));
            queue.push(dTag);
        });
    }
    console.log('✅ BFS completed:', bfsIter, 'iterations,', visited.length || Object.keys(visited).length, 'pipes visited');
    console.log('📊 Pipes with _pressureAvail set:', catPipes.filter(p => p._pressureAvail !== undefined).length);
    // For unvisited pipes (disconnected), find nearest visited pipe and estimate from there
    catPipes.forEach(function (p) {
        if (!p._pressureAvail && p._pressureAvail !== 0) {
            // Find nearest visited pipe to estimate pressure
            var nearestP = sourceP;
            var nearestDist = Infinity;
            catPipes.forEach(function (vp) {
                if (vp === p || vp._pressureAvail === undefined)
                    return;
                var d1 = Math.sqrt((p.start.x - vp.end.x) ** 2 + (p.start.y - vp.end.y) ** 2);
                var d2 = Math.sqrt((p.end.x - vp.start.x) ** 2 + (p.end.y - vp.start.y) ** 2);
                var d3 = Math.sqrt((p.start.x - vp.start.x) ** 2 + (p.start.y - vp.start.y) ** 2);
                var md = Math.min(d1, d2, d3);
                if (md < nearestDist) {
                    nearestDist = md;
                    nearestP = vp._pressureAvail || sourceP;
                }
            });
            var pLen2 = p._calcLenM || Math.max(0.5, Math.sqrt((p.end.x - p.start.x) ** 2 + (p.end.y - p.start.y) ** 2) / ppm);
            // Estimate: small friction from nearest visited pipe pressure
            var estFriction = Math.min(pLen2 * 0.02, nearestP * 0.1); // Max 10% of nearest pressure
            p._frictionTotal = Math.round(estFriction * 1000) / 1000;
            p._pressureAvail = Math.round(Math.max(0, nearestP - estFriction) * 1000) / 1000;
            p._pressureLoss = Math.round((sourceP - p._pressureAvail) * 1000) / 1000;
            p._sourceP = sourceP;
            p._isEstimated = true; // Mark as estimated for display
        }
    });
    // Fire — run dedicated sizing
    if (catKey === 'fire') {
        try {
            var fr = autoSizeFirePipes();
            sized = fr ? fr.sized : 0;
        }
        catch (e) {
            console.error(e);
        }
    }
    // Auto-generate flow arrows + annotations after calculation
    try {
        generateCalcFlowArrows(catPipes);
    }
    catch (e) {
        console.error('Flow arrow gen error:', e);
    }
    draw();
    // Show results
    showAutoSizeResults(catKey, catLabel, catColor, catPipes, sources, sized);
}
// ═══ AUTO-GENERATE FLOW ARROWS + PRESSURE/VELOCITY ANNOTATIONS AFTER CALCULATION ═══
function generateCalcFlowArrows(catPipes) {
    // Remove old auto-generated flow arrows
    FLOW_ARROWS = FLOW_ARROWS.filter(function (fa) { return !fa._autoCalc; });
    // Remove old calc annotations
    if (!window._calcAnnotations)
        window._calcAnnotations = [];
    window._calcAnnotations = [];
    var pipes = catPipes || PP;
    var arrowSpacing = 5.0; // meters between arrows on long pipes (was 2.5)
    pipes.forEach(function (p) {
        if (p._isFireDrop)
            return; // Skip vertical drop pipes — no arrows needed
        var sys = PIPE_SYS[p.sys];
        if (!sys)
            return;
        // Arrows point TOWARD nearest sprinkler
        var dx = p.end.x - p.start.x, dy = p.end.y - p.start.y;
        var pLen = Math.sqrt(dx * dx + dy * dy);
        if (pLen < 1)
            return;
        var ang = Math.atan2(dy, dx);
        // Find nearest sprinkler to each endpoint
        var distToStart = Infinity, distToEnd = Infinity;
        IT.forEach(function (it) {
            var info = PLUMB_FIX[it.fxType];
            if (!info || !info._isSprinkler)
                return;
            var dStart = Math.sqrt((p.start.x - it.x) ** 2 + (p.start.y - it.y) ** 2);
            var dEnd = Math.sqrt((p.end.x - it.x) ** 2 + (p.end.y - it.y) ** 2);
            if (dStart < distToStart)
                distToStart = dStart;
            if (dEnd < distToEnd)
                distToEnd = dEnd;
        });
        // Flow direction: toward nearest sprinkler
        var flowAng = ang;
        if (distToStart < distToEnd)
            flowAng = ang + Math.PI;
        // Place arrows along the pipe at regular intervals
        var pLenM = pLen / ppm;
        var numArrows = Math.max(1, Math.floor(pLenM / arrowSpacing));
        if (pLenM < 1)
            numArrows = 1;
        for (var ai = 0; ai < numArrows; ai++) {
            var t = (ai + 1) / (numArrows + 1);
            var ax = p.start.x + dx * t;
            var ay = p.start.y + dy * t;
            FLOW_ARROWS.push({
                id: Date.now() + Math.random() * 100000 + ai,
                x: ax, y: ay, angle: flowAng, sys: p.sys, pipeTag: p.tag,
                _autoCalc: true
            });
        }
        // Store calc annotations at pipe midpoint
        if (p._pressureAvail !== undefined || p._velocity) {
            var mx = p.start.x + dx * 0.5, my = p.start.y + dy * 0.5;
            window._calcAnnotations.push({
                x: mx, y: my, pipeTag: p.tag, sys: p.sys,
                vel: (p._velocity || 0).toFixed(2),
                pLoss: (p._pressureLoss || 0).toFixed(3),
                pAvail: (p._pressureAvail || 0).toFixed(2),
                elev: p.elev || 0,
                size: p.size || 25
            });
        }
    });
    // Store node annotations (pressure + elevation at pipe junctions)
    window._calcNodeAnnotations = [];
    var nodeMap = {};
    pipes.forEach(function (p) {
        if (p._isFireDrop)
            return;
        var pts = [
            { x: p.start.x, y: p.start.y, key: Math.round(p.start.x) + '_' + Math.round(p.start.y) },
            { x: p.end.x, y: p.end.y, key: Math.round(p.end.x) + '_' + Math.round(p.end.y) }
        ];
        pts.forEach(function (pt) {
            if (!nodeMap[pt.key]) {
                nodeMap[pt.key] = { x: pt.x, y: pt.y, pAvail: p._pressureAvail || 0, elev: p.elev || 0, sys: p.sys, count: 0 };
            }
            nodeMap[pt.key].count++;
            // Use highest pressure at this node
            if ((p._pressureAvail || 0) > nodeMap[pt.key].pAvail) {
                nodeMap[pt.key].pAvail = p._pressureAvail || 0;
                nodeMap[pt.key].elev = p.elev || 0;
            }
        });
    });
    Object.values(nodeMap).forEach(function (nd) {
        if (nd.count >= 2) { // Only annotate junction nodes (2+ pipes meet)
            window._calcNodeAnnotations.push({
                x: nd.x, y: nd.y, pAvail: nd.pAvail.toFixed(2), elev: nd.elev, sys: nd.sys
            });
        }
    });
    draw();
    var aCount = FLOW_ARROWS.filter(function (f) { return f._autoCalc; }).length;
    return aCount;
}
// Draw calc annotations on canvas (called from main draw loop)
function drawCalcAnnotations() {
    if (!window._calcAnnotations || !window._calcAnnotations.length)
        return;
    // Pipe section annotations (velocity + pressure)
    window._calcAnnotations.forEach(function (ca) {
        var sys = PIPE_SYS[ca.sys];
        if (!sys)
            return;
        cx.save();
        cx.font = fsPx(7) + 'px JetBrains Mono';
        cx.textAlign = 'center';
        cx.textBaseline = 'top';
        // Background pill
        var txt = 'V:' + ca.vel + 'm/s | dP:' + ca.pLoss + 'bar';
        var tw = cx.measureText(txt).width + 6 / zm;
        cx.fillStyle = 'rgba(255,255,255,0.85)';
        cx.fillRect(ca.x - tw / 2, ca.y + 5 / zm, tw, 11 / zm);
        cx.strokeStyle = 'rgba(0,0,0,0.15)';
        cx.lineWidth = 0.4 / zm;
        cx.strokeRect(ca.x - tw / 2, ca.y + 5 / zm, tw, 11 / zm);
        cx.fillStyle = sys.col || '#333';
        cx.fillText(txt, ca.x, ca.y + 6.5 / zm);
        cx.restore();
    });
    // Node annotations (pressure + elevation)
    if (!window._calcNodeAnnotations)
        return;
    window._calcNodeAnnotations.forEach(function (nd) {
        cx.save();
        cx.font = 'bold ' + fsPx(7) + 'px JetBrains Mono';
        cx.textAlign = 'left';
        cx.textBaseline = 'middle';
        var txt2 = 'P:' + nd.pAvail + 'bar E:' + nd.elev + 'mm';
        var tw2 = cx.measureText(txt2).width + 4 / zm;
        cx.fillStyle = 'rgba(0,0,100,0.08)';
        cx.fillRect(nd.x + 5 / zm, nd.y - 5 / zm, tw2, 10 / zm);
        cx.fillStyle = '#1565C0';
        cx.fillText(txt2, nd.x + 6 / zm, nd.y);
        cx.restore();
    });
}
// ═══ TOGGLE SPRINKLER COVERAGE CIRCLES ON/OFF ═══
function toggleSpkCoverage() {
    _showSpkCoverage = !_showSpkCoverage;
    var btn = document.getElementById('btnSpkCovToggle');
    if (btn) {
        btn.style.background = _showSpkCoverage ? '#2E7D32' : '#9E9E9E';
        btn.textContent = _showSpkCoverage ? '◎Cov' : '◌Cov';
        btn.title = _showSpkCoverage ? 'Coverage Circles ON — Click to turn OFF' : 'Coverage Circles OFF — Click to turn ON';
    }
    document.getElementById('cMode').textContent = _showSpkCoverage ? '◎ Sprinkler Coverage: ON' : '◌ Sprinkler Coverage: OFF';
    draw();
}
// ═══ TOGGLE CRITICAL PATH HIGHLIGHTING ═══
function toggleCriticalPath() {
    if (_highlightCriticalPath) {
        // Turn OFF
        _highlightCriticalPath = null;
        var btn = document.getElementById('btnCritPath');
        if (btn) {
            btn.style.background = '#9E9E9E';
            btn.textContent = '⚡Path';
        }
        document.getElementById('cMode').textContent = 'Critical path OFF';
        draw();
    }
    else {
        // Turn ON - calculate critical path
        var hyd = calcFireHydraulics();
        if (hyd && hyd._criticalPath && hyd._criticalPath.length > 0) {
            _highlightCriticalPath = hyd._criticalPath;
            var btn = document.getElementById('btnCritPath');
            if (btn) {
                btn.style.background = '#E65100';
                btn.textContent = '⚡Path';
            }
            document.getElementById('cMode').textContent = '🔥 Critical path highlighted (' + hyd._criticalPath.length + ' pipes) — Press ESC to clear';
            draw();
        }
        else {
            alert('No critical path found.\n\nPlease ensure:\n1. Fire sprinklers are placed\n2. Fire pipes are connected\n3. Source pipe is marked');
        }
    }
}
// ═══ HIGHLIGHT CRITICAL PATH FROM REPORT BUTTON ═══
function highlightCriticalPathFromReport() {
    var btn = document.getElementById('btnHighlightPath');
    if (btn && btn.dataset.path) {
        try {
            var path = JSON.parse(decodeURIComponent(btn.dataset.path));
            if (path && path.length > 0) {
                _highlightCriticalPath = path;
                var toolbarBtn = document.getElementById('btnCritPath');
                if (toolbarBtn) {
                    toolbarBtn.style.background = '#E65100';
                    toolbarBtn.textContent = '⚡Path';
                }
                document.getElementById('cMode').textContent = '🔥 Critical path highlighted (' + path.length + ' pipes) — Press ESC to clear';
                draw();
            }
            else {
                alert('Critical path is empty');
            }
        }
        catch (e) {
            alert('Error loading critical path');
        }
    }
    else {
        alert('Critical path data not available');
    }
}
// ═══ TOGGLE SHOW DISCONNECTED FIRE PIPES ═══
function toggleShowDisconnected() {
    _showDisconnectedPipes = !_showDisconnectedPipes;
    var btn = document.getElementById('btnShowDisconnected');
    if (btn) {
        btn.style.background = _showDisconnectedPipes ? '#FF6F00' : '#9E9E9E';
        btn.textContent = _showDisconnectedPipes ? '🔌Disc' : '🔌Disc';
    }
    if (_showDisconnectedPipes) {
        document.getElementById('cMode').textContent = '🔌 Showing disconnected fire pipes (YELLOW) — Press ESC to clear';
    }
    else {
        document.getElementById('cMode').textContent = 'Disconnected pipes view OFF';
    }
    draw();
}
// ═══ HIGHLIGHT PIPE ON CANVAS — Called from pressure report buttons ═══
function highlightPipeOnCanvas(mode, tag) {
    var pipe = PP.find(function (p) { return p.tag === tag; });
    if (!pipe)
        return;
    if (mode === 'critical') {
        _highlightCriticalPipe = pipe;
        _highlightMaxLossPipe = null;
        document.getElementById('cMode').textContent = '\u26a0 Highlighting LOWEST PRESSURE pipe: ' + tag + ' (\u00d8' + pipe.size + ') — Available: ' + (pipe._pressureAvail || 0).toFixed(2) + ' bar | Press ESC to clear';
    }
    else {
        _highlightMaxLossPipe = pipe;
        _highlightCriticalPipe = null;
        document.getElementById('cMode').textContent = '\ud83d\udd25 Highlighting HIGHEST LOSS pipe: ' + tag + ' (\u00d8' + pipe.size + ') — Loss: ' + (pipe._frictionTotal || 0).toFixed(3) + ' bar | Press ESC to clear';
    }
    // Pan to center the pipe on canvas
    var cx2 = (pipe.start.x + pipe.end.x) / 2;
    var cy2 = (pipe.start.y + pipe.end.y) / 2;
    var cvRect = cv.getBoundingClientRect();
    panX = cvRect.width / 2 - cx2 * zm;
    panY = cvRect.height / 2 - cy2 * zm;
    // Close popup and redraw
    var pop = document.getElementById('autoSizePop');
    if (pop)
        pop.remove();
    draw();
}
// ═══ SHOW AUTO-SIZE RESULTS ═══
function showAutoSizeResults(catKey, catLabel, catColor, catPipes, sources, sized) {
    // FORCE REMOVE ANY OLD POPUP (with any ID variation)
    document.querySelectorAll('[id^="autoSizePop"]').forEach(function (el) { el.remove(); });
    console.log('📊 showAutoSizeResults called for', catKey, 'with', catPipes.length, 'pipes');
    catPipes.slice(0, 5).forEach(function (p) {
        console.log('  Pipe', p.tag, '→ _pressureAvail:', p._pressureAvail, '(type:', typeof p._pressureAvail, ')');
    });
    var autoSized = catPipes.filter(function (p) { return p._autoSized; }).length;
    var suggested = catPipes.filter(function (p) { return p._suggestedSize && !p._autoSized; }).length;
    var noData = catPipes.length - autoSized - suggested;
    // Add timestamp to force unique ID and prevent browser caching
    var timestamp = Date.now();
    var pop = document.createElement('div');
    pop.id = 'autoSizePop_' + timestamp;
    pop.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);z-index:100003;max-width:750px;width:95%;max-height:90vh;overflow-y:auto;font-family:Outfit,sans-serif';
    var h = '<div style="background:linear-gradient(135deg,' + catColor + ',' + catColor + 'cc);color:#fff;padding:14px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
    h += '<span style="font-weight:700;font-size:1rem">\ud83d\udccf ' + catLabel + ' \u2014 ' + catPipes.length + ' Pipes (' + timestamp + ')</span>';
    h += '<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:4px 12px;border-radius:4px;cursor:pointer;font-weight:700">\u2715</button></div>';
    h += '<div style="padding:14px">';
    // Source info with EDITABLE pressure
    h += '<div style="background:#E8F5E9;border:1px solid #A5D6A7;border-radius:6px;padding:10px;margin-bottom:10px;font-size:0.68rem">';
    h += '<strong>\ud83d\udccd Sources (' + sources.length + '):</strong><br>';
    sources.forEach(function (s, si) {
        h += '<div style="display:inline-flex;align-items:center;gap:4px;margin:3px;padding:4px 8px;background:#fff;border-radius:6px;border:1px solid #A5D6A7">';
        h += '<span style="font-weight:600">' + s.srcType + '</span>';
        h += '<span style="color:#999;font-size:0.58rem">(' + s.sys + ')</span>';
        h += '<span style="font-size:0.6rem;color:#666">P:</span>';
        h += '<input type="number" id="srcPEdit_' + si + '" value="' + s.pressure + '" min="0" max="20" step="0.1" style="width:45px;padding:2px 4px;border:1px solid #81C784;border-radius:3px;font-size:0.7rem;font-weight:700;text-align:center" onchange="PIPE_SOURCES[' + si + '].pressure=parseFloat(this.value)||0">';
        h += '<span style="font-size:0.58rem;color:#999">m</span>';
        h += '</div>';
    });
    h += '<br><button onclick="this.closest(\'div[id^=autoSizePop]\').remove();runAutoSizeFromSource(\'' + catKey + '\')" style="margin-top:6px;background:#2E7D32;color:#fff;border:none;padding:6px 12px;border-radius:4px;font-weight:700;cursor:pointer;font-size:0.7rem;font-family:Outfit">\u26a1 Recalculate with Updated Pressure</button>';
    h += '</div>';
    // ═══ PRESSURE SUMMARY BAR ═══
    var minAvailP = 999, maxLoss = 0, criticalPipe = null, maxLossPipe = null;
    var maxCumLoss = 0;
    catPipes.forEach(function (p) {
        if (p._pressureAvail !== undefined && p._pressureAvail < minAvailP) {
            minAvailP = p._pressureAvail;
            criticalPipe = p;
        }
        if (p._frictionTotal !== undefined && p._frictionTotal > maxLoss) {
            maxLoss = p._frictionTotal;
            maxLossPipe = p;
        }
    });
    // ═══ PRESSURE ANALYSIS — Use BFS path-based calculation (not sum of all pipes) ═══
    var _hydCalc = null;
    if (catKey === 'fire') {
        try {
            _hydCalc = calcFireHydraulics();
        }
        catch (e) {
            console.warn('calcFireHydraulics error:', e);
        }
    }
    // Use BFS _totalPressureLoss as the primary pressure metric (it tracks actual path loss)
    // calcFireHydraulics is only used for supplementary data (flexidrop, sprinkler P, elevation)
    var _bfsCritLoss = 0;
    var _srcP0 = sources[0] ? sources[0].pressure : 0;
    if (_srcP0 > 0 && minAvailP < 999) {
        _bfsCritLoss = Math.max(0, _srcP0 - minAvailP);
    }
    // _bfsCritLoss = actual path loss from BFS (sourceP - minAvailP at farthest pipe)
    if (_bfsCritLoss > 0) {
        maxCumLoss = _bfsCritLoss;
        // minAvailP already set correctly from BFS per-pipe P Avail
    }
    if (_hydCalc && catKey === 'fire') {
        // Override _hydCalc pipe/fitting losses with BFS-derived values
        // BFS critical path loss = total pipe+fitting friction along worst path
        var _bfsPipeLoss = _bfsCritLoss - ((_hydCalc.flexidropLoss || 0) + (_hydCalc.sprinklerLoss || 0) + (_hydCalc.elevHead || 0));
        if (_bfsPipeLoss < 0)
            _bfsPipeLoss = _bfsCritLoss * 0.7;
        _hydCalc.pipeLoss = Math.round(Math.max(0, _bfsPipeLoss * 0.75) * 1000) / 1000; // ~75% pipe, ~25% fittings
        _hydCalc.fittingLoss = Math.round(Math.max(0, _bfsPipeLoss * 0.25) * 1000) / 1000;
        _hydCalc.totalPressure = Math.round(_bfsCritLoss * 1000) / 1000;
        _hydCalc.pumpHead = Math.round(_bfsCritLoss * 10.2 * 10) / 10;
        // Fill velocity and flow for pipes that BFS missed (disconnected pipes)
        catPipes.forEach(function (p) {
            if (p._fireFlow && p._fireFlow > 0 && (!p._velocity || p._velocity === 0)) {
                var _diam = (p._suggestedSize || p.size || 25) / 1000;
                var _area = Math.PI * _diam * _diam / 4;
                if (_area > 0)
                    p._velocity = Math.round((p._fireFlow / (60 * 1000) / _area) * 100) / 100;
            }
            if (!p._frictionTotal && p._fireFriction) {
                p._frictionTotal = p._fireFriction;
                p._pressureLoss = p._fireFriction;
            }
            if (p._pressureAvail === undefined && sources[0]) {
                // Estimate based on hops ratio
                var hopRatio = (p._hopsFromSource || 1) / Math.max(1, (criticalPipe ? criticalPipe._hopsFromSource : 10));
                p._pressureAvail = Math.max(0, (sources[0].pressure || 5) * (1 - hopRatio * (_bfsCritLoss / (sources[0].pressure || 5))));
                p._isEstimated = true;
            }
        });
    }
    else {
        if (criticalPipe && sources[0]) {
            maxCumLoss = Math.max(0, (sources[0].pressure || 0) - (minAvailP < 999 ? minAvailP : 0));
        }
    }
    // Store globally for canvas highlight
    _highlightCriticalPipe = criticalPipe;
    _highlightMaxLossPipe = maxLossPipe;
    var srcP = sources[0] ? sources[0].pressure : 0;
    if (srcP > 0 && catKey !== 'drainage') {
        h += '<div style="background:linear-gradient(135deg,#E3F2FD,#BBDEFB);border:1px solid #64B5F6;border-radius:8px;padding:10px;margin-bottom:12px">';
        h += '<div style="font-weight:700;font-size:0.8rem;color:#1565C0;margin-bottom:6px">\ud83d\udca7 Pressure Analysis</div>';
        h += '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">';
        h += '<div style="background:#fff;padding:6px;border-radius:5px;text-align:center;border-left:3px solid #1565C0"><div style="font-size:0.5rem;color:#666">Source P</div><div style="font-size:1.1rem;font-weight:700;color:#1565C0">' + srcP + '</div><div style="font-size:0.5rem;color:#999">Bar</div></div>';
        var maxLossRound = Math.round(maxCumLoss * 1000) / 1000;
        var maxPipeLoss = Math.round(maxLoss * 1000) / 1000;
        h += '<div style="background:#fff;padding:6px;border-radius:5px;text-align:center;border-left:3px solid #E65100"><div style="font-size:0.5rem;color:#666">Path Loss</div><div style="font-size:1.1rem;font-weight:700;color:#E65100">' + maxLossRound + '</div><div style="font-size:0.5rem;color:#999">bar (src→end)</div></div>';
        var minAvailRound = minAvailP < 999 ? Math.round(minAvailP * 100) / 100 : srcP;
        var pColor = minAvailRound < 0.5 ? '#C62828' : (minAvailRound < 1.0 ? '#E65100' : '#2E7D32');
        h += '<div style="background:#fff;padding:6px;border-radius:5px;text-align:center;border-left:3px solid ' + pColor + '"><div style="font-size:0.5rem;color:#666">Min Avail.</div><div style="font-size:1.1rem;font-weight:700;color:' + pColor + '">' + minAvailRound + '</div><div style="font-size:0.5rem;color:#999">bar at end</div></div>';
        var pctUsed = srcP > 0 ? Math.round((maxCumLoss / srcP) * 100) : 0;
        var pctColor = pctUsed > 80 ? '#C62828' : (pctUsed > 60 ? '#E65100' : '#2E7D32');
        h += '<div style="background:#fff;padding:6px;border-radius:5px;text-align:center;border-left:3px solid ' + pctColor + '"><div style="font-size:0.5rem;color:#666">P Used</div><div style="font-size:1.1rem;font-weight:700;color:' + pctColor + '">' + pctUsed + '%</div><div style="font-size:0.5rem;color:#999">of source</div></div>';
        h += '</div>';
        // Show hydraulic calculation breakdown for fire
        if (_hydCalc && catKey === 'fire') {
            h += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:4px;margin-top:6px">';
            h += '<div style="background:#FFF8E1;padding:4px;border-radius:4px;text-align:center;font-size:0.55rem"><div style="color:#666">Pipe Friction</div><div style="font-weight:700;color:#E65100">' + _hydCalc.pipeLoss + ' bar</div></div>';
            h += '<div style="background:#FFF8E1;padding:4px;border-radius:4px;text-align:center;font-size:0.55rem"><div style="color:#666">Fitting Loss</div><div style="font-weight:700;color:#E65100">' + _hydCalc.fittingLoss + ' bar</div></div>';
            h += '<div style="background:#FFF3E0;padding:4px;border-radius:4px;text-align:center;font-size:0.55rem"><div style="color:#666">Flexidrop</div><div style="font-weight:700;color:#E65100">' + _hydCalc.flexidropLoss + ' bar</div></div>';
            h += '<div style="background:#FFEBEE;padding:4px;border-radius:4px;text-align:center;font-size:0.55rem"><div style="color:#666">Sprinkler P</div><div style="font-weight:700;color:#C62828">' + _hydCalc.sprinklerLoss + ' bar</div></div>';
            h += '<div style="background:#E3F2FD;padding:4px;border-radius:4px;text-align:center;font-size:0.55rem"><div style="color:#666">Elevation</div><div style="font-weight:700;color:#1565C0">' + _hydCalc.elevHead + ' bar</div></div>';
            h += '<div style="background:#FFCDD2;padding:4px;border-radius:4px;text-align:center;font-size:0.55rem"><div style="color:#666">Pump Head</div><div style="font-weight:700;color:#B71C1C">' + _hydCalc.pumpHead + ' mWC</div></div>';
            h += '</div>';
        }
        // Design area info for fire system
        if (catKey === 'fire' && (window._fireDesignSpkCount || 0) > 0) {
            var _daHz3 = (typeof FIRE_HAZARD !== 'undefined' && typeof currentFireHazard !== 'undefined') ? FIRE_HAZARD[currentFireHazard] : null;
            var _daName3 = _daHz3 ? _daHz3.name : 'Unknown';
            var _daSpk3 = window._fireDesignSpkCount || 12;
            var _daQSpk = Math.round(window._fireQPerSpk || 56.57);
            var _daFlow3 = _daSpk3 * _daQSpk;
            h += '<div style="background:#E3F2FD;border:1px solid #90CAF9;border-radius:6px;padding:8px;margin-top:6px;text-align:center">';
            h += '<div style="font-size:0.6rem;font-weight:700;color:#1565C0">Design Area: ' + _daName3 + '</div>';
            h += '<div style="font-weight:700;font-size:0.85rem;color:#0D47A1;margin:3px 0">' + _daSpk3 + ' sprinklers × ' + _daQSpk + ' L/min = ' + _daFlow3 + ' L/min design flow</div>';
            h += '<div style="font-size:0.52rem;color:#666">Total ' + (window._fireTotalSpkCount || 0) + ' sprinklers installed | Only ' + _daSpk3 + ' operate simultaneously per ' + _daName3 + '</div>';
            h += '<div style="font-size:0.52rem;color:#E65100;margin-top:2px">Pipe sizing uses total spk count | Pressure calc uses design area flow</div>';
            h += '</div>';
        }
        // ═══ CRITICAL PIPE DETAIL BOX ═══
        if (criticalPipe || maxLossPipe) {
            h += '<div style="margin-top:8px;display:grid;grid-template-columns:1fr 1fr;gap:6px">';
            // Lowest pressure pipe
            if (criticalPipe) {
                h += '<div style="background:#FFEBEE;border:1px solid #EF9A9A;border-radius:6px;padding:8px">';
                h += '<div style="font-size:0.6rem;font-weight:700;color:#C62828;margin-bottom:4px">\u26a0 Lowest Pressure Pipe</div>';
                h += '<div style="font-size:0.9rem;font-weight:700;color:#D32F2F">' + criticalPipe.tag + '</div>';
                h += '<div style="font-size:0.58rem;color:#666">' + (PIPE_SYS[criticalPipe.sys]?.name || criticalPipe.sys) + ' | \u00d8' + criticalPipe.size + '</div>';
                h += '<div style="font-size:0.7rem;font-weight:700;color:#C62828;margin-top:2px">Available: ' + minAvailRound + ' bar</div>';
                h += '<div style="font-size:0.55rem;color:#888">Hops: ' + (criticalPipe._hopsFromSource || '-') + ' | Cum FU: ' + (criticalPipe._cumFU || 0) + '</div>';
                h += '<button onclick="highlightPipeOnCanvas(\'critical\',\'' + criticalPipe.tag + '\')" style="margin-top:5px;background:#D32F2F;color:#fff;border:none;padding:4px 10px;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.62rem;font-family:Outfit">\ud83d\udd0d Highlight on Canvas</button>';
                h += '</div>';
            }
            // Highest friction loss pipe
            if (maxLossPipe) {
                h += '<div style="background:#FFF3E0;border:1px solid #FFCC80;border-radius:6px;padding:8px">';
                h += '<div style="font-size:0.6rem;font-weight:700;color:#E65100;margin-bottom:4px">\ud83d\udd25 Highest Friction Loss Pipe</div>';
                h += '<div style="font-size:0.9rem;font-weight:700;color:#BF360C">' + maxLossPipe.tag + '</div>';
                h += '<div style="font-size:0.58rem;color:#666">' + (PIPE_SYS[maxLossPipe.sys]?.name || maxLossPipe.sys) + ' | \u00d8' + maxLossPipe.size + '</div>';
                h += '<div style="font-size:0.7rem;font-weight:700;color:#E65100;margin-top:2px">Per-pipe Loss: ' + maxPipeLoss + ' bar</div>';
                var mlLen = maxLossPipe._calcLenM || Math.max(0.5, Math.sqrt((maxLossPipe.end.x - maxLossPipe.start.x) ** 2 + (maxLossPipe.end.y - maxLossPipe.start.y) ** 2) / ppm);
                h += '<div style="font-size:0.55rem;color:#888">L: ' + mlLen.toFixed(2) + 'm | Vel: ' + (maxLossPipe._velocity || 0).toFixed(2) + ' m/s</div>';
                h += '<button onclick="highlightPipeOnCanvas(\'maxloss\',\'' + maxLossPipe.tag + '\')" style="margin-top:5px;background:#E65100;color:#fff;border:none;padding:4px 10px;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.62rem;font-family:Outfit">\ud83d\udd0d Highlight on Canvas</button>';
                h += '</div>';
            }
            h += '</div>';
        }
        // Low pressure warning
        if (minAvailRound < 0.5 && criticalPipe) {
            // Critical Path Total Length info
            if (criticalPipe && criticalPipe._cumLenFromSource) {
                h += '<div style="background:#E3F2FD;border:1px solid #90CAF9;border-radius:6px;padding:8px;margin-top:6px;">';
                h += '<div style="font-size:0.6rem;font-weight:700;color:#1565C0">📏 Critical Path Length: ' + (criticalPipe._cumLenFromSource || 0).toFixed(1) + ' m</div>';
                h += '<div style="font-size:0.52rem;color:#666">Source → ' + criticalPipe.tag + ' | Hops: ' + (criticalPipe._hopsFromSource || '?') + ' | Cum Loss: ' + maxCumLoss.toFixed(3) + ' bar</div>';
                h += '</div>';
            }
            h += '<div style="margin-top:6px;background:#FFEBEE;border:1px solid #EF9A9A;border-radius:4px;padding:6px;font-size:0.62rem;color:#C62828">';
            h += '\u26a0 <strong>Low Pressure Warning:</strong> ' + criticalPipe.tag + ' (' + criticalPipe.sys + ') has only <strong>' + minAvailRound + ' bar</strong> available. Consider increasing source pressure or upsizing pipes.';
            h += '</div>';
        }
        // Pressure bar graph
        h += '<div style="margin-top:8px;background:#fff;border-radius:4px;padding:6px">';
        h += '<div style="font-size:0.55rem;color:#666;margin-bottom:3px">Pressure Profile (Source \u2192 Farthest Point)</div>';
        h += '<div style="position:relative;height:16px;background:#E8EAF6;border-radius:8px;overflow:hidden">';
        var usedPct = Math.min(100, pctUsed);
        var barCol = pctUsed > 80 ? '#EF5350' : (pctUsed > 60 ? '#FF9800' : '#66BB6A');
        h += '<div style="position:absolute;top:0;left:0;height:100%;width:' + usedPct + '%;background:linear-gradient(90deg,' + barCol + ',' + barCol + '99);border-radius:8px;transition:width 0.3s"></div>';
        h += '<div style="position:absolute;top:0;left:0;right:0;height:100%;display:flex;align-items:center;justify-content:center;font-size:0.55rem;font-weight:700;color:#333">' + srcP + ' bar \u2192 ' + minAvailRound + ' bar remaining</div>';
        h += '</div></div>';
        h += '</div>';
    }
    // Summary
    h += '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px">';
    h += '<div style="background:#E8F5E9;padding:8px;border-radius:6px;text-align:center;border-left:3px solid #2E7D32"><div style="font-size:0.55rem;color:#666">Sized</div><div style="font-size:1.3rem;font-weight:700;color:#2E7D32">' + autoSized + '</div></div>';
    h += '<div style="background:#FFF3E0;padding:8px;border-radius:6px;text-align:center;border-left:3px solid #E65100"><div style="font-size:0.55rem;color:#666">Suggest</div><div style="font-size:1.3rem;font-weight:700;color:#E65100">' + suggested + '</div></div>';
    h += '<div style="background:#ECEFF1;padding:8px;border-radius:6px;text-align:center;border-left:3px solid #607D8B"><div style="font-size:0.55rem;color:#666">No Data</div><div style="font-size:1.3rem;font-weight:700;color:#607D8B">' + noData + '</div></div>';
    h += '<div style="background:#F5F5F5;padding:8px;border-radius:6px;text-align:center;border-left:3px solid ' + catColor + '"><div style="font-size:0.55rem;color:#666">Total</div><div style="font-size:1.3rem;font-weight:700;color:' + catColor + '">' + catPipes.length + '</div></div>';
    h += '</div>';
    // Buttons
    h += '<div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap">';
    h += '<button onclick="applyAllCatSuggestions(\'' + catKey + '\')" style="background:#2E7D32;color:#fff;border:none;padding:7px 12px;border-radius:5px;font-weight:700;cursor:pointer;font-family:Outfit;font-size:0.7rem">\u2705 Apply All</button>';
    h += '<button onclick="document.getElementById(\'autoSizePop\').remove();runAutoSizeFromSource(\'' + catKey + '\')" style="background:' + catColor + ';color:#fff;border:none;padding:7px 12px;border-radius:5px;font-weight:700;cursor:pointer;font-family:Outfit;font-size:0.7rem">\ud83d\udd04 Recalculate</button>';
    h += '<button onclick="showSourceSetup(\'' + catKey + '\')" style="background:#FF6F00;color:#fff;border:none;padding:7px 12px;border-radius:5px;font-weight:700;cursor:pointer;font-family:Outfit;font-size:0.7rem">\ud83d\udccd Change Source</button>';
    h += '<button onclick="document.getElementById(\'autoSizePop\').remove();autoPipeSizeAll()" style="background:#607D8B;color:#fff;border:none;padding:7px 12px;border-radius:5px;font-weight:700;cursor:pointer;font-family:Outfit;font-size:0.7rem">\u2190 Back</button>';
    h += '</div>';
    // Table
    h += '<div style="max-height:42vh;overflow-y:auto;border:1px solid #e0e0e0;border-radius:6px">';
    h += '<table style="width:100%;border-collapse:collapse;font-size:0.63rem">';
    h += '<thead style="background:' + catColor + ';color:#fff;position:sticky;top:0"><tr>';
    var showP = (catKey !== 'drainage');
    var _colHeaders = (catKey === 'fire') ? ['Tag', 'Sys', 'Size', 'Suggest', 'FU', 'Spk↓', 'Length', 'Hops'] : ['Tag', 'Sys', 'Size', 'Suggest', 'FU', 'Cum FU', 'Length', 'Hops'];
    _colHeaders.forEach(function (th) { h += '<th style="padding:4px 3px;border:1px solid rgba(255,255,255,0.2)">' + th + '</th>'; });
    if (showP) {
        if (catKey === 'fire') {
            ['P Loss', 'P Avail', 'Flow (Lpm)', 'Vel (m/s)'].forEach(function (th) { h += '<th style="padding:4px 3px;border:1px solid rgba(255,255,255,0.2)">' + th + '</th>'; });
        }
        else {
            ['P Loss', 'P Avail', 'Vel'].forEach(function (th) { h += '<th style="padding:4px 3px;border:1px solid rgba(255,255,255,0.2)">' + th + '</th>'; });
        }
    }
    h += '<th style="padding:4px 3px;border:1px solid rgba(255,255,255,0.2)">Status</th>';
    h += '</tr></thead><tbody>';
    // Sort by cumFU descending (larger pipes first)
    catPipes.sort(function (a, b) { return (b._cumFU || 0) - (a._cumFU || 0); });
    var rowCount = 0;
    catPipes.forEach(function (p) {
        var pSys = PIPE_SYS[p.sys];
        if (!pSys)
            return;
        // DEBUG: Log first 3 rows to see what values table is seeing
        if (rowCount < 3 && catKey === 'fire') {
            console.log('  TABLE ROW', rowCount, ':', p.tag, '_pressureAvail=', p._pressureAvail);
            rowCount++;
        }
        var len = p._calcLenM || Math.max(0.5, Math.sqrt((p.end.x - p.start.x) ** 2 + (p.end.y - p.start.y) ** 2) / ppm);
        var bg = p._autoSized ? '#E8F5E9' : (p._suggestedSize ? '#FFF8E1' : '#fff');
        // Override bg for critical pipes
        var isCritRow = (criticalPipe && p.tag === criticalPipe.tag);
        var isMaxLossRow = (maxLossPipe && p.tag === maxLossPipe.tag);
        var isEstimated = p._isEstimated || false;
        if (isEstimated)
            bg = '#F5F5F5'; // Grey for estimated
        if (isCritRow)
            bg = '#FFCDD2';
        if (isMaxLossRow && !isCritRow)
            bg = '#FFE0B2';
        // Color pressure cell based on available pressure
        var pAvail = p._pressureAvail || 0;
        var pBg = pAvail < 0.5 ? '#FFCDD2' : (pAvail < 1.0 ? '#FFE0B2' : '#E8F5E9');
        var st = p._autoSized ? '<span style="color:#2E7D32;font-weight:700">\u2705</span>' : (p._suggestedSize ? '\ud83d\udca1' : '\u2014');
        // Critical pipe row markers
        var rowMarker = '';
        if (isCritRow)
            rowMarker = '<span style="color:#D32F2F;font-weight:700" title="Lowest pressure">\u26a0</span> ';
        if (isMaxLossRow)
            rowMarker += '<span style="color:#E65100;font-weight:700" title="Highest friction loss">\ud83d\udd25</span> ';
        var rowBorder = isCritRow ? 'border-left:3px solid #D32F2F;' : (isMaxLossRow ? 'border-left:3px solid #E65100;' : '');
        h += '<tr style="background:' + bg + ';' + rowBorder + '">';
        h += '<td style="padding:3px;border:1px solid #eee;font-weight:600">' + rowMarker + p.tag + '</td>';
        h += '<td style="padding:3px;border:1px solid #eee;color:' + (pSys.col || '#333') + ';font-size:0.58rem">' + (pSys.abbr || p.sys) + '</td>';
        h += '<td style="padding:3px;border:1px solid #eee;font-weight:700;text-align:center">\u00D8' + p.size + '</td>';
        h += '<td style="padding:3px;border:1px solid #eee;text-align:center">' + (p._suggestedSize ? '\u00D8' + p._suggestedSize : '\u2014') + '</td>';
        h += '<td style="padding:3px;border:1px solid #eee;text-align:center">' + (p._serveFU || 0) + '</td>';
        var _cumDisplay;
        var _cumLabel = '';
        if (catKey === 'fire') {
            var _spkTotal = p._fireSpkTotal || p._fireSpkDown || p._fireCalcSpk || 0;
            var _spkDesign = p._fireSpkDesign || Math.min(_spkTotal, (window._fireDesignSpkCount || 12));
            if (p.sys === 'FSD') {
                _cumDisplay = '1';
                _cumLabel = ' spk';
            }
            else if (_spkDesign < _spkTotal) {
                _cumDisplay = _spkDesign + '/' + _spkTotal;
                _cumLabel = '';
            }
            else {
                _cumDisplay = _spkTotal;
                _cumLabel = ' spk';
            }
        }
        else {
            _cumDisplay = (p._cumFU || 0);
            _cumLabel = '';
        }
        h += '<td style="padding:3px;border:1px solid #eee;text-align:center;font-weight:700;color:' + catColor + '">' + _cumDisplay + _cumLabel + '</td>';
        h += '<td style="padding:3px;border:1px solid #eee;text-align:center">' + len.toFixed(1) + 'm</td>';
        h += '<td style="padding:3px;border:1px solid #eee;text-align:center">' + (p._hopsFromSource || '\u2014') + '</td>';
        if (showP) {
            var pLoss = p._pressureLoss || p._frictionTotal || 0;
            var pCumLoss = p._cumPathLoss || pLoss;
            var pLossColor = pLoss > 0.5 ? '#C62828' : (pLoss > 0.2 ? '#E65100' : '#333');
            h += '<td style="padding:3px;border:1px solid #eee;text-align:center;color:' + pLossColor + ';font-weight:600">' + (pLoss > 0 ? pLoss.toFixed(3) : '\u2014') + ' bar</td>';
            // DEBUG: Log the exact value being displayed
            if (rowCount <= 3 && catKey === 'fire') {
                console.log('    DISPLAY:', p.tag, 'pAvail=', pAvail, 'toFixed(2)=', pAvail.toFixed(2));
            }
            h += '<td style="padding:3px;border:1px solid #eee;text-align:center;font-weight:700;background:' + pBg + '">' + pAvail.toFixed(2) + ' bar</td>';
            var vel = p._velocity || 0;
            var velColor = vel > 6 ? '#C62828' : (vel > 3 ? '#E65100' : '#2E7D32');
            if (catKey === 'fire') {
                // Separate Flow and Vel columns for fire system
                var fireFlow = p._fireFlow || 0;
                var flowColor = fireFlow > 0 ? '#1565C0' : '#999';
                h += '<td style="padding:3px;border:1px solid #eee;text-align:center;color:' + flowColor + ';font-weight:700;font-size:0.6rem">' + (fireFlow > 0 ? Math.round(fireFlow) : '\u2014') + '</td>';
                h += '<td style="padding:3px;border:1px solid #eee;text-align:center;color:' + velColor + ';font-size:0.58rem">' + (vel > 0 ? vel.toFixed(2) : '\u2014') + '</td>';
            }
            else {
                var velDisp = vel > 0 ? vel.toFixed(2) : '\u2014';
                h += '<td style="padding:3px;border:1px solid #eee;text-align:center;color:' + velColor + ';font-size:0.58rem">' + velDisp + '</td>';
            }
        }
        h += '<td style="padding:3px;border:1px solid #eee;text-align:center">' + st + '</td></tr>';
    });
    h += '</tbody></table></div>';
    h += '<div style="margin-top:10px;font-size:0.58rem;color:#888;padding:8px;background:#fafafa;border-radius:4px">';
    h += '<strong>Hops:</strong> Distance from source (pipe segments) \u2022 <strong>Cum FU:</strong> Total fixture units downstream \u2022 Pipes sized from source outward<br>';
    if (catKey !== 'drainage') {
        h += '<strong>P Loss:</strong> Friction head loss per pipe (Hazen-Williams, +20% fittings) \u2022 <strong>P Avail:</strong> Remaining pressure at pipe \u2022 <strong>Vel:</strong> Flow velocity m/s<br>';
        h += '<span style="color:#C62828">\u25cf Red</span>=Low pressure (<0.5 bar) \u2022 <span style="color:#E65100">\u25cf Orange</span>=Caution (<1.0 bar) \u2022 <span style="color:#2E7D32">\u25cf Green</span>=OK (\u22651.0 bar)<br>';
        h += '<span style="color:#D32F2F;font-weight:700">\u26a0</span> = Lowest pressure pipe \u2022 <span style="color:#E65100;font-weight:700">\ud83d\udd25</span> = Highest friction loss pipe \u2022 Click <strong>\ud83d\udd0d Highlight</strong> to see on canvas, <strong>ESC</strong> to clear';
    }
    h += '</div>';
    h += '</div>';
    pop.innerHTML = h;
    document.body.appendChild(pop);
    var critMsg = '';
    if (criticalPipe)
        critMsg += ' | \u26a0 Low P: ' + criticalPipe.tag + ' (' + minAvailRound + ' bar)';
    if (maxLossPipe)
        critMsg += ' | \ud83d\udd25 Max Loss: ' + maxLossPipe.tag + ' (' + maxLossRound + ' bar)';
    document.getElementById('cMode').textContent = '\ud83d\udccf ' + catLabel + ': ' + autoSized + ' sized, ' + suggested + ' suggestions' + critMsg;
}
// Size ALL categories (auto-detect sources)
function autoSizeAllCategories() {
    document.getElementById('autoSizePop')?.remove();
    svU();
    // Auto-detect sources: find pipe starts not connected to upstream pipes
    ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'FWS', 'WST', 'SOL', 'VNT', 'RWP', 'DRN', 'FSM', 'FHM', 'CHWS', 'CHWR'].forEach(function (sys) {
        var sysPipes = PP.filter(function (p) { return p.sys === sys; });
        if (!sysPipes.length)
            return;
        // Already has source?
        if (PIPE_SOURCES.some(function (s) { return s.sys === sys; }))
            return;
        // Find inlet pipes (start not connected to anything)
        sysPipes.forEach(function (p) {
            var connected = PP.some(function (op) { return op !== p && op.sys === sys && Math.sqrt((p.start.x - op.end.x) ** 2 + (p.start.y - op.end.y) ** 2) < 15; });
            if (!connected) {
                // Auto-create source at this pipe start
                PIPE_SOURCES.push({ id: Date.now() + Math.random() * 1000, x: p.start.x, y: p.start.y, sys: sys,
                    srcType: 'Auto-detected', srcKey: 'auto', tag: 'SRC-A' + String(PIPE_SOURCES.length + 1).padStart(2, '0'),
                    pressure: 3.0, flow: 0, catKey: 'auto', color: PIPE_SYS[sys]?.col || '#333', pipeTag: p.tag, pipeEnd: 'start' });
            }
        });
    });
    // Now run sizing for each category that has sources
    ['plumbSupply', 'drainage', 'fire', 'chilled'].forEach(function (ck) {
        var catSys = { plumbSupply: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'FWS'], drainage: ['WST', 'SOL', 'VNT', 'RWP', 'DRN'],
            fire: ['FSM', 'FSB', 'FSD', 'FHM', 'FHB', 'FST'], chilled: ['CHWS', 'CHWR'] };
        var systems = catSys[ck] || [];
        var hasPipes = PP.some(function (p) { return systems.indexOf(p.sys) >= 0; });
        if (hasPipes) {
            try {
                runAutoSizeFromSource(ck);
            }
            catch (e) {
                console.error(e);
            }
        }
    });
}
// Apply all suggestions for a category
function applyAllCatSuggestions(catKey) {
    var catSys = { plumbSupply: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'FWS'], drainage: ['WST', 'SOL', 'VNT', 'RWP', 'DRN'],
        fire: ['FSM', 'FSB', 'FSD', 'FHM', 'FHB', 'FST'], chilled: ['CHWS', 'CHWR'], vrf: ['REF_L', 'REF_S', 'REF_D'] };
    var systems = catSys[catKey] || [];
    svU();
    var applied = 0;
    PP.forEach(function (p) {
        if (systems.indexOf(p.sys) < 0)
            return;
        if (p._suggestedSize && !p._autoSized && typeof p._suggestedSize === 'number') {
            p.size = p._suggestedSize;
            p._autoSized = true;
            applied++;
        }
    });
    draw();
    document.getElementById('autoSizePop')?.remove();
    if (applied > 0) {
        document.getElementById('cMode').textContent = '\u2705 Applied ' + applied + ' suggestions';
        runAutoSizeFromSource(catKey);
    }
    else
        document.getElementById('cMode').textContent = 'No suggestions to apply';
}
function applySinglePipeSug(tag, catKey) {
    svU();
    var p = PP.find(function (pp) { return pp.tag === tag; });
    if (p && p._suggestedSize) {
        p.size = p._suggestedSize;
        p._autoSized = true;
        draw();
        document.getElementById('autoSizePop')?.remove();
        if (catKey)
            runAutoSizeFromSource(catKey);
        else
            autoPipeSizeAll();
    }
}
function resetAllPipeSizes() {
    if (!confirm('Reset ALL pipe sizes to default?'))
        return;
    svU();
    PP.forEach(function (p) {
        var pSys = PIPE_SYS[p.sys];
        if (!pSys)
            return;
        p.size = pSys.isFire ? (p.sys === 'FSM' ? 65 : 25) : 25;
        delete p._autoSized;
        delete p._suggestedSize;
        delete p._serveFU;
        delete p._userSized;
        delete p._cumFU;
        delete p._hopsFromSource;
    });
    draw();
    document.getElementById('autoSizePop')?.remove();
    autoPipeSizeAll();
}
function clearAllSources() { PIPE_SOURCES = []; document.getElementById('autoSizePop')?.remove(); autoPipeSizeAll(); }
function clearCatSources(catKey) {
    var catSys = { plumbSupply: ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'FWS'], drainage: ['WST', 'SOL', 'VNT', 'RWP', 'DRN'],
        fire: ['FSM', 'FSB', 'FSD', 'FHM', 'FHB', 'FST'], chilled: ['CHWS', 'CHWR'], vrf: ['REF_L', 'REF_S', 'REF_D'] };
    var systems = catSys[catKey] || [];
    PIPE_SOURCES = PIPE_SOURCES.filter(function (s) { return systems.indexOf(s.sys) < 0; });
    document.getElementById('autoSizePop')?.remove();
    showSourceSetup(catKey);
}
// ═══ PROFESSIONAL PDF REPORT — Project Details + Measurements + Pipe Schedule ═══
function showProjectReportPDF() {
    // Show project info dialog first
    var pop = document.createElement('div');
    pop.id = 'reportPop';
    pop.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border:3px solid #1565C0;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,0.4);z-index:999999;min-width:420px;max-width:600px;font-family:Outfit,sans-serif';
    var h = '<div style="background:linear-gradient(135deg,#0a2540,#1a4a7a);color:#fff;padding:14px 16px;border-radius:9px 9px 0 0;display:flex;justify-content:space-between;align-items:center">';
    h += '<span style="font-weight:700;font-size:1rem">📄 Professional PDF Report</span>';
    h += '<button onclick="document.getElementById(\'reportPop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:4px 12px;border-radius:4px;cursor:pointer;font-weight:700">✕</button></div>';
    h += '<div style="padding:16px">';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">';
    h += '<div><label style="font-size:0.7rem;font-weight:600;color:#333;display:block;margin-bottom:3px">Project Name</label><input id="rptProject" style="width:100%;padding:8px;border:2px solid #ccc;border-radius:5px;font-size:0.8rem" value="MEP Design Project" placeholder="Project Name"></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600;color:#333;display:block;margin-bottom:3px">Client Name</label><input id="rptClient" style="width:100%;padding:8px;border:2px solid #ccc;border-radius:5px;font-size:0.8rem" placeholder="Client Name"></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600;color:#333;display:block;margin-bottom:3px">Application</label><select id="rptApp" style="width:100%;padding:8px;border:2px solid #ccc;border-radius:5px;font-size:0.8rem"><option>Commercial Building</option><option>Residential Complex</option><option>Hospital / Healthcare</option><option>Industrial Facility</option><option>Hotel / Hospitality</option><option>Office Building</option><option>Retail / Mall</option><option>Educational Institution</option><option>Data Center</option><option>Warehouse</option></select></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600;color:#333;display:block;margin-bottom:3px">Location</label><input id="rptLocation" style="width:100%;padding:8px;border:2px solid #ccc;border-radius:5px;font-size:0.8rem" placeholder="City, State"></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600;color:#333;display:block;margin-bottom:3px">Prepared By</label><input id="rptBy" style="width:100%;padding:8px;border:2px solid #ccc;border-radius:5px;font-size:0.8rem" value="MAARS TECH ENGINEER" placeholder="Engineer Name / Company"></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600;color:#333;display:block;margin-bottom:3px">Reference No.</label><input id="rptRef" style="width:100%;padding:8px;border:2px solid #ccc;border-radius:5px;font-size:0.8rem" value="MEP-RPT-001" placeholder="DOC-001"></div>';
    h += '</div>';
    h += '<div style="margin-bottom:12px"><label style="font-size:0.7rem;font-weight:600;color:#333;display:block;margin-bottom:3px">Report Title</label><input id="rptTitle" style="width:100%;padding:8px;border:2px solid #ccc;border-radius:5px;font-size:0.8rem" value="MEP Design Report — Pipe Schedule & Measurements"></div>';
    // Include options
    h += '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:14px;font-size:0.7rem">';
    h += '<label><input type="checkbox" id="rptIncPipe" checked> Pipe Schedule</label>';
    h += '<label><input type="checkbox" id="rptIncMeas" checked> Measurements</label>';
    h += '<label><input type="checkbox" id="rptIncDuct" checked> Duct Schedule</label>';
    h += '<label><input type="checkbox" id="rptIncFire" checked> Fire System</label>';
    h += '<label><input type="checkbox" id="rptIncFix" checked> Fixture Schedule</label>';
    h += '<label><input type="checkbox" id="rptIncElec"> Electrical</label>';
    h += '</div>';
    h += '<div style="display:flex;gap:8px;justify-content:flex-end">';
    h += '<button onclick="document.getElementById(\'reportPop\').remove()" style="padding:8px 16px;background:#eee;border:1px solid #ccc;border-radius:5px;cursor:pointer;font-weight:600;font-size:0.8rem">Cancel</button>';
    h += '<button onclick="generateProjectPDF()" style="padding:8px 20px;background:linear-gradient(135deg,#1565C0,#0D47A1);color:#fff;border:none;border-radius:5px;cursor:pointer;font-weight:700;font-size:0.85rem">📄 Generate PDF</button>';
    h += '</div></div>';
    pop.innerHTML = h;
    document.body.appendChild(pop);
}
function generateProjectPDF() {
    var project = document.getElementById('rptProject').value || 'MEP Design Project';
    var client = document.getElementById('rptClient').value || '—';
    var app = document.getElementById('rptApp').value || 'Commercial Building';
    var location = document.getElementById('rptLocation').value || '—';
    var prepBy = document.getElementById('rptBy').value || 'MAARS TECH ENGINEER';
    var refNo = document.getElementById('rptRef').value || 'MEP-RPT-001';
    var title = document.getElementById('rptTitle').value || 'MEP Design Report';
    var incPipe = document.getElementById('rptIncPipe').checked;
    var incMeas = document.getElementById('rptIncMeas').checked;
    var incDuct = document.getElementById('rptIncDuct').checked;
    var incFire = document.getElementById('rptIncFire').checked;
    var incFix = document.getElementById('rptIncFix').checked;
    var incElec = document.getElementById('rptIncElec').checked;
    var now = new Date();
    var dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    var timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    document.getElementById('reportPop').remove();
    // Open print window
    var w = window.open('', '_blank', 'width=900,height=700');
    w.document.write('<!DOCTYPE html><html><head><meta charset="UTF-8"><title>' + title + '</title>');
    w.document.write('<style>@page{size:A4;margin:15mm 12mm}body{font-family:Arial,Helvetica,sans-serif;font-size:10pt;color:#222;margin:0;padding:0}');
    w.document.write('.hdr{background:linear-gradient(135deg,#0a2540,#1a4a7a);color:#fff;padding:20px 24px;margin-bottom:20px}');
    w.document.write('.hdr h1{font-size:18pt;margin:0 0 4px 0}.hdr .sub{font-size:9pt;opacity:0.9}.hdr .ref{float:right;font-size:8pt;background:rgba(255,255,255,0.15);padding:4px 10px;border-radius:4px}');
    w.document.write('.meta{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px 20px;background:#f5f7fa;border:1px solid #e0e0e0;border-radius:6px;margin:0 20px 16px;font-size:9pt}');
    w.document.write('.meta b{color:#0a2540}.date-bar{background:#E3F2FD;padding:6px 20px;font-size:8pt;color:#1565C0;font-weight:600;border-left:4px solid #1565C0;margin:0 20px 16px}');
    w.document.write('.sec{margin:0 20px 16px;page-break-inside:avoid}.sec h2{font-size:12pt;color:#0a2540;border-bottom:2px solid #1565C0;padding-bottom:4px;margin-bottom:8px}');
    w.document.write('table{width:100%;border-collapse:collapse;font-size:8pt;margin-bottom:10px}th{background:#0a2540;color:#fff;padding:5px 6px;text-align:left;font-weight:600}');
    w.document.write('td{padding:4px 6px;border-bottom:1px solid #ddd}tr:nth-child(even){background:#f8f9fa}tr:hover{background:#e8f4f8}');
    w.document.write('.summary{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px}');
    w.document.write('.scard{background:#f5f7fa;border-radius:6px;padding:10px;text-align:center;border-left:3px solid #1565C0}.scard .sv{font-size:16pt;font-weight:700;color:#0a2540}.scard .sl{font-size:7pt;color:#666}');
    w.document.write('.ftr{margin-top:20px;padding:10px 20px;background:#f5f7fa;border-top:2px solid #0a2540;font-size:7pt;color:#666;display:flex;justify-content:space-between}');
    w.document.write('.ftr .co{font-weight:700;color:#0a2540;font-size:8pt}');
    w.document.write('@media print{.no-print{display:none!important}}');
    w.document.write('</style></head><body>');
    // Header
    w.document.write('<div class="hdr"><div class="ref">' + refNo + '</div><h1>' + title + '</h1><div class="sub">' + project + ' | ' + app + '</div></div>');
    // Date bar
    w.document.write('<div class="date-bar">📅 Report Date: ' + dateStr + ' at ' + timeStr + ' | Document: ' + refNo + '</div>');
    // Meta info
    w.document.write('<div class="meta"><div><b>Project:</b> ' + project + '</div><div><b>Client:</b> ' + client + '</div><div><b>Application:</b> ' + app + '</div><div><b>Location:</b> ' + location + '</div><div><b>Prepared By:</b> ' + prepBy + '</div><div><b>Reference:</b> ' + refNo + '</div></div>');
    // Summary cards
    var totalPipeLen = 0;
    PP.forEach(function (p) { totalPipeLen += Math.sqrt((p.end.x - p.start.x) ** 2 + (p.end.y - p.start.y) ** 2) / ppm; });
    var totalDuctLen = 0;
    D.forEach(function (d) { totalDuctLen += Math.sqrt((d.end.x - d.start.x) ** 2 + (d.end.y - d.start.y) ** 2) / ppm; });
    var spkCount = PX.filter(function (f) { var fi = PLUMB_FIX[f.fxType]; return fi && fi._isSprinkler; }).length;
    var fxCount = PX.length - spkCount;
    w.document.write('<div class="sec"><h2>Project Summary</h2><div class="summary">');
    w.document.write('<div class="scard"><div class="sv">' + D.length + '</div><div class="sl">Ducts (' + totalDuctLen.toFixed(1) + 'm)</div></div>');
    w.document.write('<div class="scard"><div class="sv">' + PP.length + '</div><div class="sl">Pipes (' + totalPipeLen.toFixed(1) + 'm)</div></div>');
    w.document.write('<div class="scard"><div class="sv">' + spkCount + '</div><div class="sl">Sprinklers</div></div>');
    w.document.write('<div class="scard" style="border-left-color:#E65100"><div class="sv">' + fxCount + '</div><div class="sl">Fixtures</div></div>');
    w.document.write('</div></div>');
    // PIPE SCHEDULE
    if (incPipe && PP.length > 0) {
        w.document.write('<div class="sec"><h2>🔧 Pipe Schedule</h2>');
        w.document.write('<table><tr><th>Sr.</th><th>Tag</th><th>System</th><th>Size (mm)</th><th>Material</th><th>Length (m)</th><th>Elevation (mm)</th><th>FU</th><th>Remarks</th></tr>');
        var pipeSr = 0;
        PP.forEach(function (p) {
            var pSys = PIPE_SYS[p.sys];
            if (!pSys)
                return;
            pipeSr++;
            var len = Math.sqrt((p.end.x - p.start.x) ** 2 + (p.end.y - p.start.y) ** 2) / ppm;
            var rmk = [];
            if (p._autoSized)
                rmk.push('Auto-sized');
            if (p._isFireDrop)
                rmk.push('Fire Drop');
            if (p._connFixture)
                rmk.push('To:' + p._connFixture);
            w.document.write('<tr><td>' + pipeSr + '</td><td>' + p.tag + '</td><td>' + (pSys.name || p.sys) + '</td><td>D' + p.size + '</td><td>' + (p.material || '—') + '</td><td>' + len.toFixed(2) + '</td><td>' + (p.elev || '—') + '</td><td>' + (p._serveFU || '—') + '</td><td>' + rmk.join(', ') + '</td></tr>');
        });
        // Pipe summary by system
        w.document.write('</table>');
        var pipeSysSummary = {};
        PP.forEach(function (p) { var k = p.sys + '_' + p.size; if (!pipeSysSummary[k])
            pipeSysSummary[k] = { sys: p.sys, size: p.size, count: 0, len: 0, material: p.material }; pipeSysSummary[k].count++; pipeSysSummary[k].len += Math.sqrt((p.end.x - p.start.x) ** 2 + (p.end.y - p.start.y) ** 2) / ppm; });
        w.document.write('<h3 style="font-size:10pt;color:#00695C;margin:10px 0 5px">Pipe Summary by Size</h3>');
        w.document.write('<table><tr><th>System</th><th>Size</th><th>Material</th><th>Qty Segments</th><th>Total Length (m)</th></tr>');
        Object.keys(pipeSysSummary).sort().forEach(function (k) { var s = pipeSysSummary[k]; var pSys = PIPE_SYS[s.sys]; w.document.write('<tr><td>' + (pSys ? pSys.name : s.sys) + '</td><td>D' + s.size + '</td><td>' + (s.material || '—') + '</td><td>' + s.count + '</td><td>' + s.len.toFixed(2) + '</td></tr>'); });
        w.document.write('</table></div>');
    }
    // MEASUREMENTS
    if (incMeas && MEAS.length > 0) {
        w.document.write('<div class="sec"><h2>📏 Measurements</h2>');
        w.document.write('<table><tr><th>Sr.</th><th>From (mm)</th><th>To (mm)</th><th>Distance (mm)</th><th>Distance (m)</th><th>Notes</th></tr>');
        MEAS.forEach(function (m, i) {
            var dx = m.end.x - m.start.x, dy = m.end.y - m.start.y;
            var dist = Math.sqrt(dx * dx + dy * dy) / ppm * 1000;
            var notes = m._autoSpk ? 'Sprinkler: ' + m._spkTag : 'Manual';
            w.document.write('<tr><td>' + (i + 1) + '</td><td>' + Math.round(m.start.x / ppm * 1000) + ', ' + Math.round(m.start.y / ppm * 1000) + '</td><td>' + Math.round(m.end.x / ppm * 1000) + ', ' + Math.round(m.end.y / ppm * 1000) + '</td><td>' + Math.round(dist) + '</td><td>' + (dist / 1000).toFixed(3) + '</td><td>' + notes + '</td></tr>');
        });
        w.document.write('</table></div>');
    }
    // DUCT SCHEDULE
    if (incDuct && D.length > 0) {
        w.document.write('<div class="sec"><h2>🌀 Duct Schedule</h2>');
        w.document.write('<table><tr><th>Sr.</th><th>Tag</th><th>System</th><th>Size</th><th>CFM</th><th>Material</th><th>Length (m)</th><th>Elevation</th></tr>');
        D.forEach(function (d, i) {
            var len = Math.sqrt((d.end.x - d.start.x) ** 2 + (d.end.y - d.start.y) ** 2) / ppm;
            var sz = d.shape === 'Round' ? ('D' + d.dia) : (d.width + 'x' + d.height);
            w.document.write('<tr><td>' + (i + 1) + '</td><td>' + d.tag + '</td><td>' + (d.type || '—').toUpperCase() + '</td><td>' + sz + '</td><td>' + (d.cfm || '—') + '</td><td>' + (d.material || 'GI') + '</td><td>' + len.toFixed(2) + '</td><td>' + (d.elev || '—') + '</td></tr>');
        });
        w.document.write('</table></div>');
    }
    // FIRE SYSTEM
    if (incFire && spkCount > 0) {
        w.document.write('<div class="sec"><h2>🔥 Fire Sprinkler Schedule</h2>');
        w.document.write('<table><tr><th>Sr.</th><th>Tag</th><th>Type</th><th>Variant</th><th>Elevation (mm)</th><th>Hazard</th><th>Connected</th></tr>');
        var spkSr = 0;
        PX.forEach(function (fx) {
            var info = PLUMB_FIX[fx.fxType];
            if (!info || !info._isSprinkler)
                return;
            spkSr++;
            var conn = PP.some(function (p) { return p._isFireDrop && p._connFixture === fx.tag; }) ? 'Yes' : 'No';
            w.document.write('<tr><td>' + spkSr + '</td><td>' + fx.tag + '</td><td>' + (info.name || fx.fxType) + '</td><td>' + (fx.variant || 'STD') + '</td><td>' + (fx.elev_mm || 2700) + '</td><td>' + (fx._hazard || 'LH-II') + '</td><td>' + conn + '</td></tr>');
        });
        w.document.write('</table></div>');
    }
    // FIXTURE SCHEDULE
    if (incFix && fxCount > 0) {
        w.document.write('<div class="sec"><h2>🚿 Plumbing Fixture Schedule</h2>');
        w.document.write('<table><tr><th>Sr.</th><th>Tag</th><th>Type</th><th>Variant</th><th>FU</th><th>Elevation (mm)</th></tr>');
        var fxSr = 0;
        PX.forEach(function (fx) {
            var info = PLUMB_FIX[fx.fxType];
            if (!info || info._isSprinkler)
                return;
            fxSr++;
            w.document.write('<tr><td>' + fxSr + '</td><td>' + fx.tag + '</td><td>' + (info.name || fx.fxType) + '</td><td>' + (fx.variant || 'STD') + '</td><td>' + (info.fu || 0) + '</td><td>' + (fx.elev_mm || info.elev_mm || 0) + '</td></tr>');
        });
        w.document.write('</table></div>');
    }
    // ELECTRICAL
    if (incElec && (EL_SOCKETS.length > 0 || EL_DBS.length > 0)) {
        w.document.write('<div class="sec"><h2>⚡ Electrical Schedule</h2>');
        w.document.write('<table><tr><th>Sr.</th><th>Tag</th><th>Type</th><th>Watts</th><th>DB</th><th>Circuit</th><th>Elevation</th></tr>');
        EL_SOCKETS.forEach(function (sk, i) {
            var si = SOCKET_DB[sk.skType] || LIGHT_DB[sk.skType] || {};
            w.document.write('<tr><td>' + (i + 1) + '</td><td>' + sk.tag + '</td><td>' + (si.name || sk.skType) + '</td><td>' + (sk.watts || si.watts || '—') + '</td><td>' + (sk.dbTag || '—') + '</td><td>' + (sk._circuit || '—') + '</td><td>' + (sk.elev_mm || '—') + '</td></tr>');
        });
        w.document.write('</table></div>');
    }
    // Footer
    w.document.write('<div class="ftr"><div><span class="co">' + prepBy + '</span> | ' + project + ' | ' + app + '</div><div>' + dateStr + ' | Page 1 | ' + refNo + '</div></div>');
    // Print button
    w.document.write('<div class="no-print" style="text-align:center;padding:16px"><button onclick="window.print()" style="padding:10px 30px;background:#1565C0;color:#fff;border:none;border-radius:6px;font-size:12pt;font-weight:700;cursor:pointer">🖨 Print / Save as PDF</button></div>');
    w.document.write('</body></html>');
    w.document.close();
    document.getElementById('cMode').textContent = '📄 Report generated — Print or Save as PDF';
}
function showPipeSchedule() {
    let html = '<h3 style="margin-bottom:10px">\uD83D\uDCCB Pipe Schedule</h3>';
    html += '<table style="width:100%;border-collapse:collapse;font-size:0.7rem"><thead style="background:#00695C;color:#fff"><tr>';
    html += '<th style="padding:5px;border:1px solid #ddd">Sr.</th>';
    html += '<th style="padding:5px;border:1px solid #ddd">System</th>';
    html += '<th style="padding:5px;border:1px solid #ddd">Size (mm)</th>';
    html += '<th style="padding:5px;border:1px solid #ddd">Material</th>';
    html += '<th style="padding:5px;border:1px solid #ddd">Length (m)</th>';
    html += '<th style="padding:5px;border:1px solid #ddd">Unit</th>';
    html += '<th style="padding:5px;border:1px solid #ddd">Remarks</th>';
    html += '</tr></thead><tbody>';
    // Group pipes by system then by size
    const grouped = {};
    PP.forEach(p => {
        const key = p.sys + '|' + p.size + '|' + p.material;
        if (!grouped[key])
            grouped[key] = { sys: p.sys, size: p.size, mat: p.material, totalLen: 0, count: 0 };
        const len = Math.sqrt((p.end.x - p.start.x) ** 2 + (p.end.y - p.start.y) ** 2) / ppm;
        grouped[key].totalLen += len;
        grouped[key].count++;
    });
    let sr = 1;
    const sysTotals = {};
    Object.values(grouped).sort((a, b) => a.sys.localeCompare(b.sys) || a.size - b.size).forEach(g => {
        const sysInfo = PIPE_SYS[g.sys];
        html += `<tr><td style="padding:4px;border:1px solid #ddd">${sr++}</td>`;
        html += `<td style="padding:4px;border:1px solid #ddd;color:${sysInfo?.col || '#333'}">${sysInfo?.name || g.sys}</td>`;
        html += `<td style="padding:4px;border:1px solid #ddd">\u00D8${g.size}</td>`;
        html += `<td style="padding:4px;border:1px solid #ddd">${PIPE_MAT[g.mat]?.name || g.mat}</td>`;
        html += `<td style="padding:4px;border:1px solid #ddd">${g.totalLen.toFixed(2)}</td>`;
        html += `<td style="padding:4px;border:1px solid #ddd">m</td>`;
        html += `<td style="padding:4px;border:1px solid #ddd">${g.count} segments</td></tr>`;
        if (!sysTotals[g.sys])
            sysTotals[g.sys] = 0;
        sysTotals[g.sys] += g.totalLen;
    });
    // System totals
    html += '<tr style="background:#e0f2f1;font-weight:700"><td colspan="4" style="padding:5px;border:1px solid #ddd">SYSTEM TOTALS</td><td colspan="3" style="padding:5px;border:1px solid #ddd"></td></tr>';
    Object.entries(sysTotals).forEach(([sys, total]) => {
        const sysInfo = PIPE_SYS[sys];
        html += `<tr style="background:#f0f4c3"><td></td><td style="padding:4px;border:1px solid #ddd;color:${sysInfo?.col}">${sysInfo?.name}</td><td colspan="2"></td><td style="padding:4px;border:1px solid #ddd;font-weight:700">${total.toFixed(2)}</td><td style="padding:4px;border:1px solid #ddd">m</td><td></td></tr>`;
    });
    html += '</tbody></table>';
    if (PP.length === 0)
        html += '<p style="color:#999;padding:10px">No pipes drawn yet. Use the pipe tools to draw pipes.</p>';
    // Show in a modal
    showInfoModal('Pipe Schedule', html);
}
// Bill of Materials
function showPipeBOM() { showBOQ_Plumbing(); }
// Info modal for schedules
// Enhanced Duct Schedule  
function showDuctSchedule() {
    var m = document.createElement('div');
    m.id = 'ductSchedulePopup';
    m.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border:2px solid #2196F3;border-radius:12px;padding:16px;z-index:99999;max-height:85vh;overflow-y:auto;min-width:600px;max-width:900px;box-shadow:0 8px 32px rgba(0,0,0,0.3);font-family:Outfit;';
    var h = '<h2 style="color:#1565C0;margin-bottom:10px;">📋 Duct Schedule</h2>';
    h += '<table style="width:100%;font-size:0.68rem;border-collapse:collapse;">';
    h += '<thead><tr style="background:#1565C0;color:#fff;"><th style="padding:4px;">S.No</th><th>Tag</th><th>System</th><th>Shape</th><th>Size (mm)</th><th>CFM</th><th>Vel (m/s)</th><th>Length (m)</th><th>ΔP (Pa)</th><th>Material</th><th style="min-width:100px;">Remarks</th></tr></thead><tbody>';
    var sno = 1;
    D.forEach(function (d) {
        var sizeStr = d.shape === 'Round' ? 'Ø' + d.dia : d.width + '×' + d.height;
        var sys = DUCT_SYS[d.type];
        h += '<tr style="border-bottom:1px solid #ddd;">';
        h += '<td style="padding:3px;text-align:center;">' + sno + '</td>';
        h += '<td style="font-weight:600;">' + d.tag + '</td>';
        h += '<td style="color:' + (sys ? sys.col : '#333') + '">' + d.type.toUpperCase() + '</td>';
        h += '<td>' + d.shape + '</td>';
        h += '<td style="font-weight:600;">' + sizeStr + '</td>';
        h += '<td style="text-align:center;">' + (d.cfm || '-') + '</td>';
        h += '<td style="text-align:center;">' + (d._vel || '-') + '</td>';
        h += '<td style="text-align:center;">' + (d.length || '-') + '</td>';
        h += '<td style="text-align:center;">' + (d._spLoss || '-') + '</td>';
        h += '<td>GI/MS</td>';
        h += '<td><input type="text" style="width:90px;font-size:0.65rem;padding:1px 3px;border:1px solid #ddd;border-radius:3px;" placeholder="Add remark" id="dRem' + d.id + '" value="' + (d._remark || '') + '"></td>';
        h += '</tr>';
        sno++;
    });
    h += '</tbody></table>';
    h += '<div style="margin-top:10px;text-align:right;">';
    h += '<button onclick="saveDuctRemarks()" style="padding:6px 14px;background:#2E7D32;color:#fff;border:none;border-radius:4px;cursor:pointer;margin-right:6px;">💾 Save Remarks</button>';
    h += '<button onclick="document.getElementById(\'ductSchedulePopup\').remove()" style="padding:6px 14px;background:#1565C0;color:#fff;border:none;border-radius:4px;cursor:pointer;">Close</button></div>';
    m.innerHTML = h;
    document.body.appendChild(m);
}
function saveDuctRemarks() {
    D.forEach(function (d) {
        var inp = document.getElementById('dRem' + d.id);
        if (inp)
            d._remark = inp.value;
    });
    alert('✅ Remarks saved');
}
// Comprehensive BOQ (Bill of Quantities) - Ducts + Pipes + Fittings + Valves + Fixtures
function showFullBOQ() {
    var m = document.createElement('div');
    m.id = 'boqPopup';
    m.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border:2px solid #00695C;border-radius:12px;padding:0;z-index:99999;max-height:90vh;overflow:hidden;min-width:750px;max-width:950px;box-shadow:0 8px 32px rgba(0,0,0,0.3);font-family:Outfit;';
    // Discipline tabs
    var tabs = ['HVAC Sheet Metal', 'HVAC Terminals', 'Plumbing Piping', 'Plumbing Fixtures', 'Valves & Accessories', 'Equipment', 'Cable Trays', 'Ceil Trunking'];
    var tabIds = ['boqHVAC', 'boqTerminals', 'boqPiping', 'boqFixtures', 'boqValves', 'boqEquip', 'boqCTray', 'boqCeilTrunk'];
    var tabColors = ['#1565C0', '#00695C', '#00838F', '#6A1B9A', '#E65100', '#2E7D32', '#37474F', '#0277BD'];
    var h = '<div style="background:#00695C;color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;"><h2 style="margin:0;font-size:1rem;">📦 Bill of Quantities (BOQ)</h2><button onclick="document.getElementById(\'boqPopup\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:4px 12px;border-radius:4px;cursor:pointer;font-size:0.8rem;">✕</button></div>';
    h += '<div style="display:flex;gap:2px;padding:6px 8px;background:#f5f5f5;overflow-x:auto;">';
    tabs.forEach(function (t, i) {
        h += '<button onclick="document.querySelectorAll(\'.boqTab\').forEach(function(el){el.style.display=\'none\'});document.getElementById(\'' + tabIds[i] + '\').style.display=\'block\';this.parentNode.querySelectorAll(\'button\').forEach(function(b){b.style.background=\'#eee\';b.style.color=\'#333\'});this.style.background=\'' + tabColors[i] + '\';this.style.color=\'#fff\';" style="padding:5px 10px;border:none;border-radius:4px;cursor:pointer;font-size:0.65rem;font-weight:600;font-family:Outfit;white-space:nowrap;' + (i === 0 ? 'background:' + tabColors[0] + ';color:#fff' : 'background:#eee;color:#333') + '">' + t + '</button>';
    });
    h += '</div>';
    h += '<div style="padding:12px 16px;overflow-y:auto;max-height:calc(90vh - 120px);">';
    var sno = 1;
    var tStyle = 'width:100%;font-size:0.68rem;border-collapse:collapse;margin-bottom:8px;';
    var thStyle = 'padding:3px 4px;';
    // ═══ TAB 1: HVAC SHEET METAL ═══
    h += '<div id="boqHVAC" class="boqTab">';
    h += '<h3 style="color:#1565C0;font-size:0.85rem;margin:6px 0;border-bottom:2px solid #1565C0;padding-bottom:3px;">A. HVAC Ductwork & Sheet Metal</h3>';
    h += '<table style="' + tStyle + '"><thead><tr style="background:#1565C0;color:#fff;"><th style="' + thStyle + '">S.No</th><th>Description</th><th>System</th><th>Size</th><th>Qty</th><th>Len(m)</th><th>Sheet(m²)</th><th>Gauge</th><th>Remarks</th></tr></thead><tbody>';
    sno = 1;
    var ductGroups = {};
    var totalSheet = 0;
    var totalDuctLen = 0;
    D.forEach(function (d) {
        var sizeStr = d.shape === 'Round' ? 'Ø' + d.dia : d.width + '×' + d.height;
        var key = d.type + '|' + sizeStr + '|' + d.shape;
        if (!ductGroups[key])
            ductGroups[key] = { sys: d.type, size: sizeStr, shape: d.shape, count: 0, totalLen: 0, w: d.width, h: d.height, dia: d.dia };
        ductGroups[key].count++;
        ductGroups[key].totalLen += parseFloat(d.length) || 0;
    });
    Object.keys(ductGroups).forEach(function (k) {
        var g = ductGroups[k];
        var perim = g.shape === 'Round' ? Math.PI * (g.dia || 300) / 1000 : 2 * ((g.w || 300) + (g.h || 200)) / 1000;
        var surfArea = perim * g.totalLen;
        totalSheet += surfArea;
        totalDuctLen += g.totalLen;
        var maxDim = g.shape === 'Round' ? (g.dia || 300) : Math.max(g.w || 300, g.h || 200);
        var gauge = maxDim <= 750 ? '24G (0.63mm)' : maxDim <= 1500 ? '22G (0.80mm)' : '20G (1.00mm)';
        h += '<tr style="border-bottom:1px solid #ddd;"><td style="padding:2px 4px;">' + sno + '</td><td>' + g.shape + ' Duct</td><td>' + g.sys + '</td><td style="font-weight:600;">' + g.size + '</td><td style="text-align:center;">' + g.count + '</td><td style="text-align:center;">' + g.totalLen.toFixed(1) + '</td><td style="text-align:center;">' + surfArea.toFixed(2) + '</td><td>' + gauge + '</td><td><input type="text" style="width:60px;font-size:0.6rem;padding:1px;border:1px solid #ddd;border-radius:2px;" placeholder="remark"></td></tr>';
        sno++;
    });
    // Insulation row
    h += '<tr style="background:#E3F2FD;border-top:2px solid #1565C0;"><td colspan="6" style="padding:3px;font-weight:700;">Total Sheet Metal</td><td style="font-weight:700;text-align:center;">' + totalSheet.toFixed(2) + ' m²</td><td colspan="2">= ' + (totalSheet * 10.764).toFixed(1) + ' sq.ft</td></tr>';
    h += '<tr style="background:#FFF8E1;"><td></td><td colspan="5" style="padding:3px;">Insulation Area (Sheet +10%)</td><td style="text-align:center;font-weight:600;">' + (totalSheet * 1.1).toFixed(2) + ' m²</td><td colspan="2">Nitrile/Glass wool</td></tr>';
    // Fittings
    var fitGroups = {};
    IT.forEach(function (it) {
        if (!it.tp)
            return;
        var key = it.tp + '|' + (it.w || 0) + '×' + (it.h || 0);
        if (!fitGroups[key])
            fitGroups[key] = { tp: it.tp, size: (it.w || 0) + '×' + (it.h || 0), count: 0 };
        fitGroups[key].count++;
    });
    if (Object.keys(fitGroups).length > 0) {
        h += '<tr style="background:#E8EAF6;"><td colspan="9" style="padding:4px;font-weight:700;color:#1565C0;">Duct Fittings</td></tr>';
        Object.keys(fitGroups).forEach(function (k) {
            var g = fitGroups[k];
            h += '<tr style="border-bottom:1px solid #eee;"><td style="padding:2px 4px;">' + sno + '</td><td>' + g.tp.replace('_', ' ') + '</td><td>-</td><td>' + g.size + '</td><td style="text-align:center;">' + g.count + '</td><td colspan="4">Nos</td></tr>';
            sno++;
        });
    }
    h += '</tbody></table></div>';
    // ═══ TAB 2: HVAC TERMINALS ═══
    h += '<div id="boqTerminals" class="boqTab" style="display:none">';
    h += '<h3 style="color:#00695C;font-size:0.85rem;margin:6px 0;border-bottom:2px solid #00695C;padding-bottom:3px;">B. Air Terminals & Dampers</h3>';
    h += '<table style="' + tStyle + '"><thead><tr style="background:#00695C;color:#fff;"><th style="' + thStyle + '">S.No</th><th>Type</th><th>System</th><th>Size</th><th>CFM</th><th>Qty</th><th>Remarks</th></tr></thead><tbody>';
    sno = 1;
    var termGroups = {};
    IT.forEach(function (it) {
        if (it.cat === 'vav' || ['elbow', 'taper', 'tee_rect', 'tee_rnd', 'reducer', 'offset', 'cap', 'wye', 'cross'].indexOf(it.tp) >= 0)
            return;
        if (!it.tp)
            return;
        var key = it.tp + '|' + (it.w || 0) + '×' + (it.h || 0);
        if (!termGroups[key])
            termGroups[key] = { tp: it.tp, size: (it.w || 0) + '×' + (it.h || 0), sys: it.type || '-', cfm: it.cfm || 0, count: 0 };
        termGroups[key].count++;
    });
    Object.keys(termGroups).forEach(function (k) {
        var g = termGroups[k];
        h += '<tr style="border-bottom:1px solid #ddd;"><td style="padding:2px 4px;">' + sno + '</td><td>' + g.tp + '</td><td>' + g.sys + '</td><td>' + g.size + '</td><td style="text-align:center;">' + g.cfm + '</td><td style="text-align:center;">' + g.count + '</td><td><input type="text" style="width:60px;font-size:0.6rem;padding:1px;border:1px solid #ddd;border-radius:2px;" placeholder="remark"></td></tr>';
        sno++;
    });
    h += '</tbody></table></div>';
    // ═══ TAB 3: PLUMBING PIPING ═══
    h += '<div id="boqPiping" class="boqTab" style="display:none">';
    h += '<h3 style="color:#00838F;font-size:0.85rem;margin:6px 0;border-bottom:2px solid #00838F;padding-bottom:3px;">C. Plumbing Piping</h3>';
    h += '<table style="' + tStyle + '"><thead><tr style="background:#00838F;color:#fff;"><th style="' + thStyle + '">S.No</th><th>System</th><th>Material</th><th>Size Ø</th><th>Qty</th><th>Length(m)</th><th>Elev(mm)</th><th>Remarks</th></tr></thead><tbody>';
    sno = 1;
    var pipeGroups = {};
    var totalPipeLen = 0;
    PP.forEach(function (p) {
        var key = p.sys + '|' + p.size + '|' + (p.material || 'uPVC');
        if (!pipeGroups[key])
            pipeGroups[key] = { sys: p.sys, size: p.size, mat: p.material || 'uPVC', count: 0, totalLen: 0, elev: p.elev || '-' };
        pipeGroups[key].count++;
        var dx = p.end.x - p.start.x, dy = p.end.y - p.start.y;
        var len = Math.sqrt(dx * dx + dy * dy) / ppm;
        pipeGroups[key].totalLen += len;
        totalPipeLen += len;
    });
    Object.keys(pipeGroups).forEach(function (k) {
        var g = pipeGroups[k];
        var psys = PIPE_SYS[g.sys];
        h += '<tr style="border-bottom:1px solid #ddd;"><td style="padding:2px 4px;">' + sno + '</td><td style="color:' + (psys ? psys.col : '#333') + ';font-weight:600;">' + g.sys + (psys ? ' (' + psys.abbr + ')' : '') + '</td><td>' + g.mat + '</td><td style="font-weight:600;">Ø' + g.size + '</td><td style="text-align:center;">' + g.count + '</td><td style="text-align:center;">' + g.totalLen.toFixed(2) + '</td><td style="text-align:center;color:#1565C0;">' + g.elev + '</td><td><input type="text" style="width:60px;font-size:0.6rem;padding:1px;border:1px solid #ddd;border-radius:2px;" placeholder="remark"></td></tr>';
        sno++;
    });
    h += '<tr style="background:#E0F7FA;border-top:2px solid #00838F;"><td colspan="5" style="padding:3px;font-weight:700;">Total Pipe Length</td><td style="font-weight:700;text-align:center;">' + totalPipeLen.toFixed(2) + ' m</td><td colspan="2">=' + ((totalPipeLen * 3.281).toFixed(1)) + ' ft</td></tr>';
    // Pipe fittings
    if (PF.length > 0) {
        var pfGroups = {};
        PF.forEach(function (f) {
            var key = f.tp + '|' + f.size + '|' + f.sys;
            if (!pfGroups[key])
                pfGroups[key] = { tp: f.tp, size: f.size || '-', sys: f.sys || '-', count: 0 };
            pfGroups[key].count++;
        });
        h += '<tr style="background:#E0F2F1;"><td colspan="8" style="padding:4px;font-weight:700;color:#00838F;">Pipe Fittings</td></tr>';
        Object.keys(pfGroups).forEach(function (k) {
            var g = pfGroups[k];
            h += '<tr style="border-bottom:1px solid #eee;"><td style="padding:2px 4px;">' + sno + '</td><td>' + g.tp + '</td><td>-</td><td>' + g.size + '</td><td style="text-align:center;">' + g.count + '</td><td colspan="3">Nos</td></tr>';
            sno++;
        });
    }
    h += '</tbody></table></div>';
    // ═══ TAB 4: PLUMBING FIXTURES ═══
    h += '<div id="boqFixtures" class="boqTab" style="display:none">';
    h += '<h3 style="color:#6A1B9A;font-size:0.85rem;margin:6px 0;border-bottom:2px solid #6A1B9A;padding-bottom:3px;">D. Sanitary & Water Fixtures</h3>';
    h += '<table style="' + tStyle + '"><thead><tr style="background:#6A1B9A;color:#fff;"><th style="' + thStyle + '">S.No</th><th>Type</th><th>Variant</th><th>FU</th><th>Flow L/s</th><th>Elev mm</th><th>Connections</th><th>Qty</th><th>Remarks</th></tr></thead><tbody>';
    sno = 1;
    var fxGroups = {};
    PX.forEach(function (fx) {
        var key = fx.fxType + '|' + (fx.variant || '');
        if (!fxGroups[key])
            fxGroups[key] = { type: fx.fxType, variant: fx.variant || '-', count: 0 };
        fxGroups[key].count++;
    });
    Object.keys(fxGroups).forEach(function (k) {
        var g = fxGroups[k];
        var info = PLUMB_FIX[g.type];
        var conns = info && info.connectors ? info.connectors.map(function (c) { return c.type + ' Ø' + c.size; }).join(', ') : '';
        h += '<tr style="border-bottom:1px solid #ddd;"><td style="padding:2px 4px;">' + sno + '</td><td style="font-weight:600;">' + (info ? info.name : g.type) + '</td><td>' + g.variant + '</td><td style="text-align:center;">' + (info ? info.fu : '-') + '</td><td style="text-align:center;">' + (info ? info.flow : '-') + '</td><td style="text-align:center;color:#1565C0;">' + (info ? info.elev_mm : '-') + '</td><td style="font-size:0.6rem;">' + conns + '</td><td style="text-align:center;">' + g.count + '</td><td><input type="text" style="width:60px;font-size:0.6rem;padding:1px;border:1px solid #ddd;border-radius:2px;" placeholder="remark"></td></tr>';
        sno++;
    });
    h += '</tbody></table></div>';
    // ═══ TAB 5: VALVES & ACCESSORIES ═══
    h += '<div id="boqValves" class="boqTab" style="display:none">';
    h += '<h3 style="color:#E65100;font-size:0.85rem;margin:6px 0;border-bottom:2px solid #E65100;padding-bottom:3px;">E. Valves & Accessories</h3>';
    h += '<table style="' + tStyle + '"><thead><tr style="background:#E65100;color:#fff;"><th style="' + thStyle + '">S.No</th><th>Type</th><th>Size</th><th>System</th><th>Qty</th><th>Remarks</th></tr></thead><tbody>';
    sno = 1;
    var vGroups = {};
    PV.forEach(function (v) {
        var key = v.vType + '|' + (v.size || '-');
        if (!vGroups[key])
            vGroups[key] = { type: v.vType, size: v.size || '-', sys: v.sys || '-', count: 0 };
        vGroups[key].count++;
    });
    Object.keys(vGroups).forEach(function (k) {
        var g = vGroups[k];
        var vi = typeof VALVE_DB !== 'undefined' ? VALVE_DB[g.type] : null;
        h += '<tr style="border-bottom:1px solid #ddd;"><td style="padding:2px 4px;">' + sno + '</td><td>' + (vi ? vi.name : g.type) + '</td><td>Ø' + g.size + '</td><td>' + g.sys + '</td><td style="text-align:center;">' + g.count + '</td><td><input type="text" style="width:60px;font-size:0.6rem;padding:1px;border:1px solid #ddd;border-radius:2px;" placeholder="remark"></td></tr>';
        sno++;
    });
    h += '</tbody></table></div>';
    // ═══ TAB 6: EQUIPMENT ═══
    h += '<div id="boqEquip" class="boqTab" style="display:none">';
    h += '<h3 style="color:#2E7D32;font-size:0.85rem;margin:6px 0;border-bottom:2px solid #2E7D32;padding-bottom:3px;">F. Equipment</h3>';
    h += '<table style="' + tStyle + '"><thead><tr style="background:#2E7D32;color:#fff;"><th style="' + thStyle + '">S.No</th><th>Type</th><th>Model/Spec</th><th>Qty</th><th>Remarks</th></tr></thead><tbody>';
    sno = 1;
    // Grease Traps
    if (EQ_GT.length > 0) {
        var gtGroups = {};
        EQ_GT.forEach(function (g) { if (!gtGroups[g.gtType])
            gtGroups[g.gtType] = { type: g.gtType, count: 0 }; gtGroups[g.gtType].count++; });
        Object.keys(gtGroups).forEach(function (k) {
            var g = gtGroups[k];
            var info = typeof GREASE_TRAP !== 'undefined' ? GREASE_TRAP[k] : null;
            h += '<tr style="border-bottom:1px solid #ddd;"><td style="padding:2px 4px;">' + sno + '</td><td>Grease Trap</td><td>' + (info ? info.nm + ' (' + info.cap + 'L)' : k) + '</td><td style="text-align:center;">' + g.count + '</td><td><input type="text" style="width:60px;font-size:0.6rem;padding:1px;border:1px solid #ddd;border-radius:2px;" placeholder="remark"></td></tr>';
            sno++;
        });
    }
    // Lifting Stations
    if (EQ_LS.length > 0) {
        var lsGroups = {};
        EQ_LS.forEach(function (l) { if (!lsGroups[l.lsType])
            lsGroups[l.lsType] = { type: l.lsType, count: 0 }; lsGroups[l.lsType].count++; });
        Object.keys(lsGroups).forEach(function (k) {
            var g = lsGroups[k];
            var info = typeof LIFT_STATION !== 'undefined' ? LIFT_STATION[k] : null;
            h += '<tr style="border-bottom:1px solid #ddd;"><td style="padding:2px 4px;">' + sno + '</td><td>Lifting Station</td><td>' + (info ? info.nm + ' (' + info.hp + 'HP)' : k) + '</td><td style="text-align:center;">' + g.count + '</td><td><input type="text" style="width:60px;font-size:0.6rem;padding:1px;border:1px solid #ddd;border-radius:2px;" placeholder="remark"></td></tr>';
            sno++;
        });
    }
    h += '</tbody></table></div>';
    // ═══ TAB 7: CABLE TRAYS ═══
    h += '<div id="boqCTray" class="boqTab" style="display:none">';
    h += '<h3 style="color:#37474F;font-size:0.85rem;margin:6px 0;border-bottom:2px solid #37474F;padding-bottom:3px;">G. Cable Trays — Lengths, Fittings, Risers & Accessories</h3>';
    var _ctTrays = window.EL_CTRAYS || [];
    var _ctJBs = (window.EL_JBOXES || []).filter(function (j) { return j.type === 'ctray'; });
    if (_ctTrays.length > 0) {
        var _ctFit = _boqDetectCTFittings(_ctTrays);
        var _ctRis = _boqCTElevRisers(_ctTrays);
        // Lengths by size/service
        var _ctLG = {};
        var _ctTotLen = 0;
        _ctTrays.forEach(function (ct) {
            var info = CTRAY_DB[ct.rwType] || {};
            var svc = ct.service || 'GEN';
            var key = ct.rwType + '|' + svc;
            if (!_ctLG[key])
                _ctLG[key] = { type: info.type || 'Perf', w: ct.width || 200, h: info.h || 50, thick: ct.thickness || 2.0,
                    finish: ct.finish || 'HDG', svc: svc, totalLen: 0, count: 0, stdLen: info.stdLen || [2500, 3000] };
            _ctLG[key].totalLen += (ct.length || 0) / 1000;
            _ctLG[key].count++;
            _ctTotLen += (ct.length || 0) / 1000;
        });
        var _ctVertLen = Object.values(_ctRis).reduce(function (a, r) { return a + r.totalLen; }, 0);
        var _ct3D = _ctTotLen + _ctVertLen;
        var _ctFitTot = Object.values(_ctFit).reduce(function (a, f) { return a + f.count; }, 0);
        // Summary
        h += '<div style="display:flex;gap:5px;flex-wrap:wrap;margin:6px 0;font-size:0.6rem;">';
        h += '<span style="background:#ECEFF1;padding:3px 8px;border-radius:3px;border-left:3px solid #37474F;"><b>' + _ctTrays.length + '</b> Segs</span>';
        h += '<span style="background:#ECEFF1;padding:3px 8px;border-radius:3px;border-left:3px solid #37474F;"><b>' + _ctTotLen.toFixed(1) + 'm</b> Horiz</span>';
        h += '<span style="background:#E3F2FD;padding:3px 8px;border-radius:3px;border-left:3px solid #1565C0;"><b>' + _ctVertLen.toFixed(1) + 'm</b> Vert</span>';
        h += '<span style="background:#E8F5E9;padding:3px 8px;border-radius:3px;border-left:3px solid #2E7D32;"><b>' + _ct3D.toFixed(1) + 'm</b> 3D Total</span>';
        h += '<span style="background:#FFF8E1;padding:3px 8px;border-radius:3px;border-left:3px solid #FF6F00;"><b>' + _ctFitTot + '</b> Fittings</span>';
        h += '<span style="background:#ECEFF1;padding:3px 8px;border-radius:3px;border-left:3px solid #455A64;"><b>' + _ctJBs.length + '</b> Junctions</span>';
        h += '</div>';
        // Tray Lengths
        sno = 1;
        h += '<table style="' + tStyle + '"><thead><tr style="background:#37474F;color:#fff;">';
        h += '<th style="' + thStyle + '">S.No</th><th>Type</th><th>Size W×H</th><th>T(mm)</th><th>Finish</th><th>Service</th><th>Segs</th><th>Len(m)</th><th>Std</th><th>Pcs</th></tr></thead><tbody>';
        Object.values(_ctLG).forEach(function (g) {
            var stdL = (g.stdLen[1] || 3000) / 1000;
            var pcs = Math.ceil(g.totalLen / stdL);
            var svcC = (RW_SERVICES[g.svc] || {}).col || '#333';
            h += '<tr style="border-bottom:1px solid #ddd;"><td style="padding:2px 4px;">' + sno + '</td><td>' + g.type + '</td><td style="font-weight:600;">' + g.w + '\u00D7' + g.h + '</td><td style="text-align:center;">' + g.thick + '</td><td>' + g.finish + '</td><td style="color:' + svcC + ';font-weight:600;">' + (RW_SERVICES[g.svc] || {}).name || g.svc + '</td><td style="text-align:center;">' + g.count + '</td><td style="text-align:center;font-weight:700;">' + g.totalLen.toFixed(2) + '</td><td style="text-align:center;">' + g.stdLen[1] + '</td><td style="text-align:center;font-weight:700;">' + pcs + '</td></tr>';
            sno++;
        });
        h += '<tr style="background:#37474F;color:#fff;font-weight:700;"><td colspan="7" style="padding:3px;text-align:right;">HORIZ</td><td style="text-align:center;">' + _ctTotLen.toFixed(2) + '</td><td colspan="2"></td></tr>';
        if (_ctVertLen > 0)
            h += '<tr style="background:#0D47A1;color:#fff;font-weight:700;"><td colspan="7" style="padding:3px;text-align:right;">\u2195 VERT</td><td style="text-align:center;">' + _ctVertLen.toFixed(2) + '</td><td colspan="2">Risers+Drops</td></tr>';
        h += '<tr style="background:#2E7D32;color:#fff;font-weight:700;"><td colspan="7" style="padding:3px;text-align:right;">\u2211 3D TOTAL</td><td style="text-align:center;font-size:0.75rem;">' + _ct3D.toFixed(2) + '</td><td colspan="2"></td></tr>';
        h += '</tbody></table>';
        // Fittings
        if (_ctFitTot > 0) {
            h += '<h4 style="color:#E65100;font-size:0.75rem;margin:8px 0 3px;">\u2397 Fittings (Auto-Detected)</h4>';
            h += '<table style="' + tStyle + '"><thead><tr style="background:#E65100;color:#fff;"><th style="' + thStyle + '">S.No</th><th>Fitting</th><th>Tray Size</th><th>Service</th><th>Qty</th></tr></thead><tbody>';
            var fsn = 0;
            Object.values(_ctFit).forEach(function (f) {
                fsn++;
                var svcC = (RW_SERVICES[f.svc] || {}).col || '#333';
                h += '<tr style="border-bottom:1px solid #ddd;"><td style="padding:2px 4px;">' + fsn + '</td><td style="font-weight:700;">' + _ctFitName(f.type) + '</td><td>' + f.size + 'mm</td><td style="color:' + svcC + ';font-weight:600;">' + (RW_SERVICES[f.svc] || {}).name || f.svc + '</td><td style="text-align:center;font-weight:700;">' + f.count + '</td></tr>';
            });
            h += '</tbody></table>';
        }
        // Risers/Drops
        var _ctRisTot = Object.values(_ctRis).reduce(function (a, r) { return a + r.count; }, 0);
        if (_ctRisTot > 0) {
            h += '<h4 style="color:#1565C0;font-size:0.75rem;margin:8px 0 3px;">\u2195 Risers / Drops</h4>';
            h += '<table style="' + tStyle + '"><thead><tr style="background:#0D47A1;color:#fff;"><th style="' + thStyle + '">S.No</th><th>Direction</th><th>Size</th><th>Service</th><th>Count</th><th>Vert Len(m)</th></tr></thead><tbody>';
            var rsn = 0;
            Object.values(_ctRis).forEach(function (r) {
                rsn++;
                var svcC = (RW_SERVICES[r.svc] || {}).col || '#333';
                h += '<tr style="border-bottom:1px solid #ddd;"><td style="padding:2px 4px;">' + rsn + '</td><td style="font-weight:700;color:' + (r.dir === 'Riser' ? '#1565C0' : '#C62828') + ';">' + (r.dir === 'Riser' ? '\u2191' : '\u2193') + ' ' + r.dir + '</td><td>' + r.w + '\u00D7' + r.h + 'mm</td><td style="color:' + svcC + ';font-weight:600;">' + (RW_SERVICES[r.svc] || {}).name || r.svc + '</td><td style="text-align:center;font-weight:700;">' + r.count + '</td><td style="text-align:center;font-weight:700;">' + r.totalLen.toFixed(2) + '</td></tr>';
            });
            h += '</tbody></table>';
        }
        // Junction boxes
        if (_ctJBs.length > 0) {
            h += '<h4 style="color:#455A64;font-size:0.75rem;margin:8px 0 3px;">\u254B Junctions (' + _ctJBs.length + ')</h4>';
            h += '<table style="' + tStyle + '"><thead><tr style="background:#455A64;color:#fff;"><th style="' + thStyle + '">S.No</th><th>Type</th><th>Size</th><th>Qty</th></tr></thead><tbody>';
            var _jbGrp = {};
            _ctJBs.forEach(function (jb) { var k = (jb.juncType || 'Auto') + '|' + jb.width; if (!_jbGrp[k])
                _jbGrp[k] = { type: jb.juncType || 'Auto', w: jb.width, h: jb.trayHeight || 50, count: 0 }; _jbGrp[k].count++; });
            var jsn = 0;
            Object.values(_jbGrp).forEach(function (g) {
                jsn++;
                h += '<tr style="border-bottom:1px solid #ddd;"><td style="padding:2px 4px;">' + jsn + '</td><td style="font-weight:700;">' + g.type + '</td><td>' + g.w + '\u00D7' + g.h + 'mm</td><td style="text-align:center;font-weight:700;">' + g.count + '</td></tr>';
            });
            h += '</tbody></table>';
        }
        // Accessories
        h += '<h4 style="color:#00695C;font-size:0.75rem;margin:8px 0 3px;">\u2699 Accessories (Auto)</h4>';
        h += '<table style="' + tStyle + '"><thead><tr style="background:#00695C;color:#fff;"><th style="' + thStyle + '">S.No</th><th>Item</th><th>Size/Ref</th><th>Qty</th><th>Basis</th></tr></thead><tbody>';
        var _asn = 0;
        Object.values(_ctLG).forEach(function (g) {
            var stdL = (g.stdLen[1] || 3000) / 1000;
            var pcs = Math.ceil(g.totalLen / stdL);
            var couplers = Math.max(0, pcs - 1);
            if (couplers > 0) {
                _asn++;
                h += '<tr><td>' + _asn + '</td><td style="font-weight:600;">Straight Coupler</td><td>' + g.w + '\u00D7' + g.h + '</td><td style="text-align:center;font-weight:700;">' + couplers + '</td><td style="font-size:0.55rem;">1/joint</td></tr>';
            }
            var supports = Math.ceil(g.totalLen / 1.5);
            if (supports > 0) {
                _asn++;
                h += '<tr><td>' + _asn + '</td><td style="font-weight:600;">Wall/Ceiling Bracket</td><td>' + g.w + 'mm</td><td style="text-align:center;font-weight:700;">' + supports + '</td><td style="font-size:0.55rem;">@1.5m c/c</td></tr>';
            }
            var eClamps = Math.max(couplers, Math.ceil(g.totalLen / 10));
            if (eClamps > 0) {
                _asn++;
                h += '<tr><td>' + _asn + '</td><td style="font-weight:600;">Earth Clamp</td><td>' + g.w + 'mm</td><td style="text-align:center;font-weight:700;">' + eClamps + '</td><td style="font-size:0.55rem;">1/joint+1/10m</td></tr>';
            }
        });
        var _totSup = 0;
        Object.values(_ctLG).forEach(function (g) { _totSup += Math.ceil(g.totalLen / 1.5); });
        _asn++;
        h += '<tr><td>' + _asn + '</td><td style="font-weight:600;">Threaded Rod + Nuts M10</td><td>Per bracket</td><td style="text-align:center;font-weight:700;">' + _totSup + ' sets</td><td style="font-size:0.55rem;">2 rods/set</td></tr>';
        _asn++;
        h += '<tr><td>' + _asn + '</td><td style="font-weight:600;">Tray Cover (if reqd)</td><td>All sizes</td><td style="text-align:center;font-weight:700;">' + _ctTotLen.toFixed(1) + ' m</td><td style="font-size:0.55rem;">Confirm spec</td></tr>';
        h += '</tbody></table>';
    }
    else {
        h += '<div style="text-align:center;color:#999;padding:30px;">No cable trays placed on canvas</div>';
    }
    h += '</div>';
    // ═══ TAB 8: CEILING TRUNKING ═══
    h += '<div id="boqCeilTrunk" class="boqTab" style="display:none">';
    h += '<h3 style="color:#0277BD;font-size:0.85rem;margin:6px 0;border-bottom:2px solid #0277BD;padding-bottom:3px;">H. Ceiling Trunking \u2014 Lengths, Fittings & Accessories</h3>';
    var _tkArr = window.EL_CEILTRUNKS || [];
    var _tkJBs2 = (window.EL_JBOXES || []).filter(function (j) { return j.type === 'ceiltrunk'; });
    if (_tkArr.length > 0) {
        // Lengths by service+size
        var _tkLG2 = {};
        var _tkTot2 = 0;
        _tkArr.forEach(function (tk) {
            var info = CEIL_TRUNK_DB[tk.trunkType] || { w: 150, h: 50 };
            var svc = tk.service || 'GEN';
            var key = tk.trunkType + '|' + svc;
            if (!_tkLG2[key])
                _tkLG2[key] = { w: info.w, h: info.h || 50, thick: tk.thickness || '1.6/1.2', finish: tk.finish || 'HDG', svc: svc, totalLen: 0, count: 0, stdLen: info.stdLen || [2500, 3000] };
            _tkLG2[key].totalLen += (tk.length || 0) / 1000;
            _tkLG2[key].count++;
            _tkTot2 += (tk.length || 0) / 1000;
        });
        // Fitting detection (angle-based at junction points)
        var _tkFit2 = {};
        var _tkJMap2 = {};
        _tkArr.forEach(function (tk) {
            [{ x: tk.start.x, y: tk.start.y }, { x: tk.end.x, y: tk.end.y }].forEach(function (pt) {
                var key = Math.round(pt.x / 10) + '_' + Math.round(pt.y / 10);
                if (!_tkJMap2[key])
                    _tkJMap2[key] = { segs: [], elevs: [], svcs: [] };
                if (_tkJMap2[key].segs.indexOf(tk) < 0)
                    _tkJMap2[key].segs.push(tk);
                _tkJMap2[key].elevs.push(tk.elev || 0);
                if (_tkJMap2[key].svcs.indexOf(tk.service) < 0)
                    _tkJMap2[key].svcs.push(tk.service);
            });
        });
        Object.values(_tkJMap2).forEach(function (j) {
            var cnt = j.segs.length;
            if (cnt < 2)
                return;
            var w = Math.max.apply(null, j.segs.map(function (s) { return s.width || 150; }));
            var svc = j.svcs[0] || 'GEN';
            if (cnt === 2) {
                var a0 = j.segs[0]._angle || 0, a1 = j.segs[1]._angle || 0;
                var diff = Math.abs(a0 - a1);
                if (diff > Math.PI)
                    diff = 2 * Math.PI - diff;
                var deg = Math.round(diff * 180 / Math.PI);
                if (deg > 60 && deg < 120) {
                    var fk = 'bend_90|' + w + '|' + svc;
                    if (!_tkFit2[fk])
                        _tkFit2[fk] = { type: 'bend_90', size: w, svc: svc, count: 0 };
                    _tkFit2[fk].count++;
                }
                else if (deg > 25 && deg <= 60) {
                    var fk2 = 'bend_45|' + w + '|' + svc;
                    if (!_tkFit2[fk2])
                        _tkFit2[fk2] = { type: 'bend_45', size: w, svc: svc, count: 0 };
                    _tkFit2[fk2].count++;
                }
                else if (deg > 120 && deg < 170) {
                    var fk3 = 'bend_' + deg + '|' + w + '|' + svc;
                    if (!_tkFit2[fk3])
                        _tkFit2[fk3] = { type: 'bend_' + deg, size: w, svc: svc, count: 0 };
                    _tkFit2[fk3].count++;
                }
            }
            else if (cnt === 3) {
                var fk4 = 'tee|' + w + '|' + svc;
                if (!_tkFit2[fk4])
                    _tkFit2[fk4] = { type: 'tee', size: w, svc: svc, count: 0 };
                _tkFit2[fk4].count++;
            }
            else if (cnt >= 4) {
                var fk5 = 'cross|' + w + '|' + svc;
                if (!_tkFit2[fk5])
                    _tkFit2[fk5] = { type: 'cross', size: w, svc: svc, count: 0 };
                _tkFit2[fk5].count++;
            }
            var uniqE = [...new Set(j.elevs)];
            if (uniqE.length > 1) {
                var vk = 'vert_bend_90|' + w + '|' + svc;
                if (!_tkFit2[vk])
                    _tkFit2[vk] = { type: 'vert_bend_90', size: w, svc: svc, count: 0 };
                _tkFit2[vk].count += 2;
            }
        });
        var _tkFitTot2 = Object.values(_tkFit2).reduce(function (a, f) { return a + f.count; }, 0);
        // Risers/drops
        var _tkRis2 = {};
        _tkArr.forEach(function (tk) {
            if (!tk._elevTransition)
                return;
            var et = tk._elevTransition;
            var info = CEIL_TRUNK_DB[tk.trunkType] || { w: 150, h: 50 };
            var dir = et.dir === 'up' ? 'Riser' : 'Drop';
            var svc = tk.service || 'GEN';
            var rk = dir + '|' + info.w + '|' + svc;
            if (!_tkRis2[rk])
                _tkRis2[rk] = { dir: dir, w: info.w, h: info.h || 50, svc: svc, count: 0, totalLen: 0 };
            _tkRis2[rk].count++;
            _tkRis2[rk].totalLen += et.diff / 1000;
        });
        var _tkVert2 = Object.values(_tkRis2).reduce(function (a, r) { return a + r.totalLen; }, 0);
        var _tk3D2 = _tkTot2 + _tkVert2;
        // Summary
        h += '<div style="display:flex;gap:5px;flex-wrap:wrap;margin:6px 0;font-size:0.6rem;">';
        h += '<span style="background:#E3F2FD;padding:3px 8px;border-radius:3px;border-left:3px solid #0277BD;"><b>' + _tkArr.length + '</b> Segs</span>';
        h += '<span style="background:#ECEFF1;padding:3px 8px;border-radius:3px;border-left:3px solid #616161;"><b>' + _tkTot2.toFixed(1) + 'm</b> Horiz</span>';
        h += '<span style="background:#E3F2FD;padding:3px 8px;border-radius:3px;border-left:3px solid #0D47A1;"><b>' + _tkVert2.toFixed(1) + 'm</b> Vert</span>';
        h += '<span style="background:#E8F5E9;padding:3px 8px;border-radius:3px;border-left:3px solid #2E7D32;"><b>' + _tk3D2.toFixed(1) + 'm</b> 3D Total</span>';
        h += '<span style="background:#FFF3E0;padding:3px 8px;border-radius:3px;border-left:3px solid #E65100;"><b>' + _tkFitTot2 + '</b> Fittings</span>';
        h += '<span style="background:#F3E5F5;padding:3px 8px;border-radius:3px;border-left:3px solid #6A1B9A;"><b>' + _tkJBs2.length + '</b> Junctions</span>';
        h += '</div>';
        // Service breakdown
        var _tkSvcGrp2 = {};
        _tkArr.forEach(function (tk) { var svc = tk.service || 'GEN'; if (!_tkSvcGrp2[svc])
            _tkSvcGrp2[svc] = []; _tkSvcGrp2[svc].push(tk); });
        Object.keys(_tkSvcGrp2).forEach(function (svcKey) {
            var segs = _tkSvcGrp2[svcKey];
            var svcInfo = TRUNK_SERVICES[svcKey] || TRUNK_SERVICES.GEN;
            var svcLen = segs.reduce(function (a, s) { return a + (s.length || 0) / 1000; }, 0);
            h += '<div style="margin:4px 0;padding:4px 6px;background:' + svcInfo.fill + ';border-left:3px solid ' + svcInfo.col + ';border-radius:3px;font-size:0.6rem">';
            h += '<b style="color:' + svcInfo.col + '">' + svcInfo.name + ' (' + svcInfo.abbr + ')</b> \u2014 ' + segs.length + ' segs, ' + svcLen.toFixed(2) + 'm</div>';
        });
        // Length table
        sno = 1;
        h += '<table style="' + tStyle + '"><thead><tr style="background:#0277BD;color:#fff;">';
        h += '<th style="' + thStyle + '">S.No</th><th>Service</th><th>Size W\u00D7H</th><th>Base/Cover</th><th>Finish</th><th>Segs</th><th>Len(m)</th><th>Std</th><th>Pcs</th></tr></thead><tbody>';
        Object.values(_tkLG2).forEach(function (g) {
            var stdL = (g.stdLen[1] || 3000) / 1000;
            var pcs = Math.ceil(g.totalLen / stdL);
            var svcC = (TRUNK_SERVICES[g.svc] || {}).col || '#333';
            h += '<tr style="border-bottom:1px solid #ddd;"><td style="padding:2px 4px;">' + sno + '</td>';
            h += '<td style="color:' + svcC + ';font-weight:600;">' + (TRUNK_SERVICES[g.svc] || {}).abbr || g.svc + '</td>';
            h += '<td style="font-weight:600;">' + g.w + '\u00D7' + g.h + '</td><td style="text-align:center;">' + g.thick + '</td>';
            h += '<td>' + g.finish + '</td><td style="text-align:center;">' + g.count + '</td>';
            h += '<td style="text-align:center;font-weight:700;">' + g.totalLen.toFixed(2) + '</td>';
            h += '<td style="text-align:center;">' + g.stdLen[1] + '</td><td style="text-align:center;font-weight:700;">' + pcs + '</td></tr>';
            sno++;
        });
        h += '<tr style="background:#0277BD;color:#fff;font-weight:700;"><td colspan="6" style="padding:3px;text-align:right;">HORIZ</td><td style="text-align:center;">' + _tkTot2.toFixed(2) + '</td><td colspan="2"></td></tr>';
        if (_tkVert2 > 0)
            h += '<tr style="background:#0D47A1;color:#fff;font-weight:700;"><td colspan="6" style="padding:3px;text-align:right;">\u2195 VERT</td><td style="text-align:center;">' + _tkVert2.toFixed(2) + '</td><td colspan="2">Risers+Drops</td></tr>';
        h += '<tr style="background:#2E7D32;color:#fff;font-weight:700;"><td colspan="6" style="padding:3px;text-align:right;">\u2211 3D TOTAL</td><td style="text-align:center;font-size:0.75rem;">' + _tk3D2.toFixed(2) + '</td><td colspan="2"></td></tr>';
        h += '</tbody></table>';
        // Fittings (auto-detected)
        if (_tkFitTot2 > 0) {
            h += '<h4 style="color:#E65100;font-size:0.75rem;margin:8px 0 3px;">\u2397 Fittings (Auto-Detected)</h4>';
            h += '<table style="' + tStyle + '"><thead><tr style="background:#E65100;color:#fff;"><th style="' + thStyle + '">S.No</th><th>Fitting</th><th>Trunk Size</th><th>Service</th><th>Qty</th></tr></thead><tbody>';
            var _tfsn2 = 0;
            Object.values(_tkFit2).forEach(function (f) {
                _tfsn2++;
                var svcC = (TRUNK_SERVICES[f.svc] || {}).col || '#333';
                var fname = f.type.replace('bend_90', '90\u00B0 Bend').replace('bend_45', '45\u00B0 Bend').replace('tee', 'Tee (3-Way)').replace('cross', 'Cross (4-Way)').replace('vert_bend_90', '90\u00B0 Vertical Bend (Riser/Drop)').replace(/bend_(\d+)/, '$1\u00B0 Bend');
                h += '<tr style="border-bottom:1px solid #ddd;"><td style="padding:2px 4px;">' + _tfsn2 + '</td><td style="font-weight:700;">' + fname + '</td><td>' + f.size + 'mm</td><td style="color:' + svcC + ';font-weight:600;">' + (TRUNK_SERVICES[f.svc] || {}).abbr || f.svc + '</td><td style="text-align:center;font-weight:700;">' + f.count + '</td></tr>';
            });
            h += '</tbody></table>';
        }
        // Risers/drops
        if (Object.keys(_tkRis2).length > 0) {
            h += '<h4 style="color:#0D47A1;font-size:0.75rem;margin:8px 0 3px;">\u2195 Risers / Drops</h4>';
            h += '<table style="' + tStyle + '"><thead><tr style="background:#0D47A1;color:#fff;"><th style="' + thStyle + '">S.No</th><th>Direction</th><th>Size</th><th>Service</th><th>Count</th><th>Vert Len(m)</th></tr></thead><tbody>';
            var _trsn2 = 0;
            Object.values(_tkRis2).forEach(function (r) {
                _trsn2++;
                var svcC = (TRUNK_SERVICES[r.svc] || {}).col || '#333';
                h += '<tr><td style="padding:2px 4px;">' + _trsn2 + '</td><td style="font-weight:700;color:' + (r.dir === 'Riser' ? '#1565C0' : '#C62828') + '">' + (r.dir === 'Riser' ? '\u2191' : '\u2193') + ' ' + r.dir + '</td>';
                h += '<td>' + r.w + '\u00D7' + r.h + 'mm</td><td style="color:' + svcC + ';font-weight:600;">' + (TRUNK_SERVICES[r.svc] || {}).abbr || r.svc + '</td>';
                h += '<td style="text-align:center;font-weight:700;">' + r.count + '</td><td style="text-align:center;font-weight:700;">' + r.totalLen.toFixed(2) + '</td></tr>';
            });
            h += '</tbody></table>';
        }
        // Accessories
        h += '<h4 style="color:#00695C;font-size:0.75rem;margin:8px 0 3px;">\u2699 Accessories (Auto-Calculated)</h4>';
        h += '<table style="' + tStyle + '"><thead><tr style="background:#00695C;color:#fff;"><th style="' + thStyle + '">S.No</th><th>Item</th><th>Ref</th><th>Qty</th><th>Basis</th></tr></thead><tbody>';
        var _tasn2 = 0;
        Object.values(_tkLG2).forEach(function (g) {
            var stdL = (g.stdLen[1] || 3000) / 1000;
            var pcs = Math.ceil(g.totalLen / stdL);
            var couplers = Math.max(0, pcs - 1);
            if (couplers > 0) {
                _tasn2++;
                h += '<tr><td>' + _tasn2 + '</td><td style="font-weight:600;">Straight Coupler</td><td>' + g.w + '\u00D7' + g.h + '</td><td style="text-align:center;font-weight:700;">' + couplers + '</td><td style="font-size:0.55rem;">1/joint</td></tr>';
            }
            var supports = Math.ceil(g.totalLen / 1.5);
            if (supports > 0) {
                _tasn2++;
                h += '<tr><td>' + _tasn2 + '</td><td style="font-weight:600;">Ceiling Bracket/Support</td><td>' + g.w + 'mm</td><td style="text-align:center;font-weight:700;">' + supports + '</td><td style="font-size:0.55rem;">@1.5m c/c</td></tr>';
            }
            _tasn2++;
            h += '<tr><td>' + _tasn2 + '</td><td style="font-weight:600;">Joggled Cover</td><td>' + g.w + '\u00D7' + g.stdLen[1] + 'mm</td><td style="text-align:center;font-weight:700;">' + pcs + '</td><td style="font-size:0.55rem;">1/std length</td></tr>';
        });
        var _tkTotSup2 = 0;
        Object.values(_tkLG2).forEach(function (g) { _tkTotSup2 += Math.ceil(g.totalLen / 1.5); });
        _tasn2++;
        h += '<tr><td>' + _tasn2 + '</td><td style="font-weight:600;">Threaded Rod + Nuts M8</td><td>Per bracket</td><td style="text-align:center;font-weight:700;">' + _tkTotSup2 + ' sets</td><td style="font-size:0.55rem;">2 rods/set</td></tr>';
        _tasn2++;
        h += '<tr><td>' + _tasn2 + '</td><td style="font-weight:600;">Earth Continuity Bond</td><td>All sizes</td><td style="text-align:center;font-weight:700;">' + Math.ceil(_tkTot2 / 10) + '</td><td style="font-size:0.55rem;">1 per 10m</td></tr>';
        h += '</tbody></table>';
        // Junctions
        if (_tkJBs2.length > 0) {
            h += '<h4 style="color:#455A64;font-size:0.75rem;margin:8px 0 3px;">\u254B Junctions (' + _tkJBs2.length + ')</h4>';
            h += '<table style="' + tStyle + '"><thead><tr style="background:#455A64;color:#fff;"><th style="' + thStyle + '">S.No</th><th>Type</th><th>Size</th><th>Qty</th></tr></thead><tbody>';
            var _tjGrp2 = {};
            _tkJBs2.forEach(function (jb) { var k = (jb.juncType || 'Auto') + '|' + jb.width; if (!_tjGrp2[k])
                _tjGrp2[k] = { type: jb.juncType || 'Auto', w: jb.width, h: jb.trayHeight || 50, count: 0 }; _tjGrp2[k].count++; });
            var tjsn2 = 0;
            Object.values(_tjGrp2).forEach(function (g) {
                tjsn2++;
                h += '<tr style="border-bottom:1px solid #ddd;"><td style="padding:2px 4px;">' + tjsn2 + '</td><td style="font-weight:700;">' + g.type + '</td><td>' + g.w + '\u00D7' + g.h + 'mm</td><td style="text-align:center;font-weight:700;">' + g.count + '</td></tr>';
            });
            h += '</tbody></table>';
        }
    }
    else {
        h += '<div style="text-align:center;color:#999;padding:30px;">No ceiling trunking placed on canvas</div>';
    }
    h += '</div>';
    h += '</div>';
    m.innerHTML = h;
    document.body.appendChild(m);
}
// ═══════════════════════════════════════════════════════════
// ═══ SEPARATE BOQ/BOM FOR HVAC / PLUMBING / FIRE ═══════
// ═══ With PDF & Excel Export + Save ═════════════════════
// ═══════════════════════════════════════════════════════════
var _boqCompany = 'MAARS TECH ENGINEERS';
var _boqDeveloper = 'Developed by MAARS TECH ENGINEERS';
var _boqDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
var _boqRevision = 'R0';
var _boqProject = '';
// ═══ GENERIC EXPORT HELPERS ═══
function boqExportExcel(tableId, filename) {
    var table = document.getElementById(tableId);
    if (!table)
        return;
    var html = '<html><head><meta charset="utf-8"><style>td,th{border:1px solid #999;padding:4px;font-family:Calibri;font-size:11pt;}th{background:#1565C0;color:#fff;font-weight:bold;}</style></head><body>';
    html += '<table><tr><th colspan="20" style="background:#0D47A1;color:#fff;font-size:14pt;text-align:center;padding:8px;">' + _boqCompany + '</th></tr>';
    html += '<tr><td colspan="20" style="text-align:center;font-weight:bold;background:#E3F2FD;">Project: ' + (document.getElementById('boqProjInput')?.value || _boqProject || '—') + '  |  Date: ' + _boqDate + '</td></tr>';
    html += table.outerHTML;
    html += '<tr><td colspan="20" style="text-align:center;font-size:9pt;color:#666;padding:6px;background:#F5F5F5;">' + _boqDeveloper + '</td></tr>';
    html += '</table></body></html>';
    var blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename + '.xls';
    a.click();
}
function boqExportPDF(containerId, title, color) {
    var container = document.getElementById(containerId);
    if (!container)
        return;
    var printWin = window.open('', '_blank', 'width=900,height=700');
    printWin.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + title + '</title>');
    printWin.document.write('<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:Calibri,Arial,sans-serif;padding:20px;color:#333}');
    printWin.document.write('table{width:100%;border-collapse:collapse;font-size:9pt;margin:8px 0}th{background:' + color + ';color:#fff;padding:4px 5px;text-align:left;font-weight:bold;border:1px solid #666}');
    printWin.document.write('td{padding:3px 5px;border:1px solid #ccc}tr:nth-child(even){background:#f9f9f9}');
    printWin.document.write('.header{background:' + color + ';color:#fff;padding:16px;text-align:center;margin-bottom:12px;border-radius:4px}');
    printWin.document.write('.header h1{font-size:18pt;margin-bottom:4px}.header p{font-size:10pt;opacity:0.9}');
    printWin.document.write('.footer{text-align:center;padding:12px;color:#666;font-size:8pt;border-top:2px solid ' + color + ';margin-top:16px}');
    printWin.document.write('.summary{display:flex;gap:8px;margin:8px 0;flex-wrap:wrap}.summary-box{background:#f5f5f5;border-radius:4px;padding:6px 10px;border-left:3px solid ' + color + ';font-size:9pt}');
    printWin.document.write('.summary-box .val{font-weight:bold;font-size:12pt;color:' + color + '}');
    printWin.document.write('input{display:none}button{display:none}@media print{.no-print{display:none}}</style></head><body>');
    printWin.document.write('<div class="header"><h1>' + _boqCompany + '</h1><p>' + title + '</p>');
    printWin.document.write('<p style="font-size:8pt;margin-top:4px;">Project: ' + (document.getElementById('boqProjInput')?.value || '—') + ' | Date: ' + _boqDate + '</p></div>');
    printWin.document.write(container.innerHTML.replace(/<input[^>]*>/g, '').replace(/<button[^>]*>.*?<\/button>/g, ''));
    printWin.document.write('<div class="footer">' + _boqDeveloper + ' | Generated: ' + new Date().toLocaleString('en-IN') + '</div>');
    printWin.document.write('<script>setTimeout(function(){window.print();},500);<\/script></body></html>');
    printWin.document.close();
}
function boqSaveJSON(data, filename) {
    var json = JSON.stringify({ company: _boqCompany, project: document.getElementById('boqProjInput')?.value || '', date: _boqDate, generated: new Date().toISOString(), data: data }, null, 2);
    var blob = new Blob([json], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename + '.json';
    a.click();
}
function boqHeader(title, color, containerId, tableId, filename) {
    var h = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">';
    h += '<div><label style="font-size:0.65rem;color:#666;">Project Name:</label> <input id="boqProjInput" type="text" value="' + (_boqProject || '') + '" placeholder="Enter Project Name" style="padding:3px 6px;border:1px solid #ccc;border-radius:3px;font-size:0.7rem;width:200px;"></div>';
    h += '<div style="display:flex;gap:4px;">';
    h += '<button onclick="boqExportPDF(\'' + containerId + '\',\'' + title + '\',\'' + color + '\')" style="padding:4px 10px;background:#D50000;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.65rem;font-weight:700;">📄 PDF</button>';
    h += '<button onclick="boqExportExcel(\'' + tableId + '\',\'' + filename + '\')" style="padding:4px 10px;background:#2E7D32;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.65rem;font-weight:700;">📊 Excel</button>';
    h += '<button onclick="boqSaveJSON(window._lastBOQData||{},\'' + filename + '\')" style="padding:4px 10px;background:#1565C0;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.65rem;font-weight:700;">💾 Save</button>';
    h += '</div></div>';
    return h;
}
// ═══════════════════════════════════════════════════════════
// ═══ 1. HVAC BOQ / BOM ════════════════════════════════════
// ═══════════════════════════════════════════════════════════
function showBOQ_HVAC() {
    var m = document.createElement('div');
    m.id = 'boqHVACpop';
    m.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.35);z-index:100001;max-height:92vh;overflow:hidden;min-width:800px;max-width:960px;width:95%;';
    var thC = '#1565C0';
    // Header bar
    var h = '<div style="background:linear-gradient(135deg,#1565C0,#0D47A1);color:#fff;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;">';
    h += '<div><div style="font-weight:700;font-size:0.95rem;">🌀 HVAC — Bill of Quantities / Materials</div>';
    h += '<div style="font-size:0.65rem;opacity:0.9;">' + _boqCompany + '</div></div>';
    h += '<button onclick="document.getElementById(\'boqHVACpop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:4px 12px;border-radius:4px;cursor:pointer;font-weight:700;">✕</button></div>';
    h += '<div style="padding:12px 16px;overflow-y:auto;max-height:calc(92vh - 60px);">';
    h += boqHeader('HVAC BOQ / BOM', thC, 'hvacBOQcontent', 'hvacBOQtable', 'HVAC_BOQ_' + _boqDate.replace(/ /g, '_'));
    h += '<div id="hvacBOQcontent">';
    // A. Duct Summary
    var ductGroups = {}, totalSheet = 0, totalDuctLen = 0, totalDuctWt = 0, totalInsA = 0;
    D.forEach(function (d) {
        var sizeStr = d.shape === 'Round' ? 'Ø' + d.dia : d.width + '×' + d.height;
        var key = d.type + '|' + sizeStr + '|' + d.shape + '|' + (d.material || 'GI');
        if (!ductGroups[key])
            ductGroups[key] = { sys: d.type, size: sizeStr, shape: d.shape, mat: d.material || 'GI', count: 0, totalLen: 0, w: d.width, h: d.height, dia: d.dia, gauge: d.gauge || '24G', insType: d.insulation || 'none', insA: 0 };
        ductGroups[key].count++;
        ductGroups[key].totalLen += parseFloat(d.length) || 0;
        ductGroups[key].insA += parseFloat(d.insA) || 0;
    });
    Object.values(ductGroups).forEach(function (g) {
        var perim = g.shape === 'Round' ? Math.PI * (g.dia || 300) / 1000 : 2 * ((g.w || 300) + (g.h || 200)) / 1000;
        var sa = perim * g.totalLen;
        totalSheet += sa;
        totalDuctLen += g.totalLen;
        totalInsA += g.insA;
        g.surfArea = sa;
        var maxD = g.shape === 'Round' ? (g.dia || 300) : Math.max(g.w || 300, g.h || 200);
        var wtPerM2 = maxD <= 750 ? 5.0 : maxD <= 1500 ? 6.3 : 7.9;
        g.weight = sa * wtPerM2;
        totalDuctWt += g.weight;
    });
    // Fittings
    var fitGroups = {}, totalFit = 0;
    IT.forEach(function (it) {
        var key = it.tp + '|' + (it.w || 0) + 'x' + (it.h || 0);
        if (!fitGroups[key])
            fitGroups[key] = { tp: it.tp, tag: it.tag, cat: it.cat, size: (it.w || 0) + '×' + (it.h || 0), cfm: it.cfm || 0, count: 0, lb: it.lb || it.tp };
        fitGroups[key].count++;
        totalFit++;
    });
    // Summary boxes
    h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0;">';
    h += '<div style="background:#E3F2FD;border-left:3px solid #1565C0;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">Ducts</div><div style="font-weight:700;color:#1565C0;">' + D.length + '</div></div>';
    h += '<div style="background:#E3F2FD;border-left:3px solid #1565C0;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">Length</div><div style="font-weight:700;color:#1565C0;">' + totalDuctLen.toFixed(1) + ' m</div></div>';
    h += '<div style="background:#E3F2FD;border-left:3px solid #1565C0;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">Sheet Metal</div><div style="font-weight:700;color:#1565C0;">' + totalSheet.toFixed(1) + ' m²</div></div>';
    h += '<div style="background:#E3F2FD;border-left:3px solid #1565C0;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">Weight</div><div style="font-weight:700;color:#1565C0;">' + totalDuctWt.toFixed(0) + ' kg</div></div>';
    h += '<div style="background:#FFF8E1;border-left:3px solid #F57F17;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">Insulation</div><div style="font-weight:700;color:#F57F17;">' + totalInsA.toFixed(1) + ' m²</div></div>';
    h += '<div style="background:#E8F5E9;border-left:3px solid #2E7D32;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">Fittings</div><div style="font-weight:700;color:#2E7D32;">' + totalFit + '</div></div>';
    h += '</div>';
    // Table
    h += '<table id="hvacBOQtable" style="width:100%;border-collapse:collapse;font-size:0.65rem;margin:6px 0;">';
    h += '<thead><tr style="background:#1565C0;color:#fff;"><th style="padding:3px 4px;">S.No</th><th>Description</th><th>System</th><th>Size (mm)</th><th>Shape</th><th>Material</th><th>Gauge</th><th>Qty</th><th>Length (m)</th><th>Sheet (m²)</th><th>Weight (kg)</th><th>Remarks</th></tr></thead><tbody>';
    var sno = 1;
    // Section A: Ductwork
    h += '<tr style="background:#E3F2FD;"><td colspan="12" style="padding:4px;font-weight:700;color:#1565C0;">A. DUCTWORK</td></tr>';
    Object.values(ductGroups).forEach(function (g) {
        h += '<tr style="border-bottom:1px solid #eee;"><td style="padding:2px 4px;">' + sno + '</td><td>' + g.shape + ' Duct</td><td style="font-weight:600;">' + g.sys.toUpperCase() + '</td><td style="font-weight:600;">' + g.size + '</td><td>' + g.shape + '</td><td>' + (g.mat || 'GI') + '</td><td>' + g.gauge + '</td><td style="text-align:center;">' + g.count + '</td><td style="text-align:center;">' + g.totalLen.toFixed(1) + '</td><td style="text-align:center;">' + g.surfArea.toFixed(2) + '</td><td style="text-align:center;">' + g.weight.toFixed(0) + '</td><td><input type="text" style="width:55px;font-size:0.58rem;padding:1px;border:1px solid #ddd;border-radius:2px;" placeholder="remark"></td></tr>';
        sno++;
    });
    h += '<tr style="background:#BBDEFB;font-weight:700;"><td colspan="8" style="padding:3px;">Sub-Total Ductwork</td><td style="text-align:center;">' + totalDuctLen.toFixed(1) + '</td><td style="text-align:center;">' + totalSheet.toFixed(1) + '</td><td style="text-align:center;">' + totalDuctWt.toFixed(0) + '</td><td></td></tr>';
    // Section B: Insulation
    h += '<tr style="background:#FFF8E1;"><td colspan="12" style="padding:4px;font-weight:700;color:#F57F17;">B. INSULATION</td></tr>';
    h += '<tr><td style="padding:2px 4px;">' + sno + '</td><td>Duct Insulation (Sheet +10%)</td><td>ALL</td><td>-</td><td>-</td><td>Nitrile/GW</td><td>-</td><td>1</td><td>-</td><td style="text-align:center;">' + (totalSheet * 1.1).toFixed(1) + '</td><td>-</td><td></td></tr>';
    sno++;
    // Section C: Fittings
    h += '<tr style="background:#E8F5E9;"><td colspan="12" style="padding:4px;font-weight:700;color:#2E7D32;">C. FITTINGS & ACCESSORIES</td></tr>';
    Object.values(fitGroups).forEach(function (g) {
        h += '<tr style="border-bottom:1px solid #eee;"><td style="padding:2px 4px;">' + sno + '</td><td>' + g.lb + '</td><td>' + (g.cat || '-') + '</td><td>' + g.size + '</td><td>-</td><td>GI/MS</td><td>-</td><td style="text-align:center;font-weight:700;">' + g.count + '</td><td>-</td><td>-</td><td>-</td><td></td></tr>';
        sno++;
    });
    h += '</tbody></table>';
    if (D.length === 0 && IT.length === 0)
        h += '<p style="color:#999;padding:10px;text-align:center;">No HVAC elements placed yet.</p>';
    h += '<div style="text-align:center;padding:8px;color:#999;font-size:0.6rem;border-top:1px solid #eee;margin-top:8px;">' + _boqDeveloper + '</div>';
    h += '</div></div>';
    window._lastBOQData = { type: 'HVAC', ducts: Object.values(ductGroups), fittings: Object.values(fitGroups), totals: { length: totalDuctLen, sheet: totalSheet, weight: totalDuctWt, insulation: totalInsA } };
    m.innerHTML = h;
    document.body.appendChild(m);
}
// ═══════════════════════════════════════════════════════════════
// ═══ BOQ HELPER: Auto-detect fittings from pipe junctions ═════
// ═══════════════════════════════════════════════════════════════
function _boqDetectFittings(pipes) {
    var SNAP = 35, fittings = {};
    var jMap = {};
    pipes.forEach(function (p) {
        if (p._isFireDrop)
            return;
        [{ x: p.start.x, y: p.start.y }, { x: p.end.x, y: p.end.y }].forEach(function (pt) {
            var found = false;
            Object.keys(jMap).forEach(function (k) {
                var j = jMap[k];
                if (Math.abs(j.x - pt.x) < SNAP && Math.abs(j.y - pt.y) < SNAP) {
                    if (!j.tags[p.tag]) {
                        j.pipes.push(p);
                        j.tags[p.tag] = true;
                    }
                    found = true;
                }
            });
            if (!found) {
                var k = Math.round(pt.x / SNAP) + '_' + Math.round(pt.y / SNAP);
                if (!jMap[k])
                    jMap[k] = { x: pt.x, y: pt.y, pipes: [], tags: {} };
                jMap[k].pipes.push(p);
                jMap[k].tags[p.tag] = true;
            }
        });
    });
    Object.values(jMap).forEach(function (j) {
        var unique = j.pipes;
        var cnt = unique.length;
        if (cnt < 2)
            return;
        var hasFx = false;
        PX.forEach(function (fx) { if (Math.sqrt((fx.x - j.x) ** 2 + (fx.y - j.y) ** 2) < 40)
            hasFx = true; });
        PV.forEach(function (v) { if (Math.sqrt((v.x - j.x) ** 2 + (v.y - j.y) ** 2) < 40)
            hasFx = true; });
        var sizes = [...new Set(unique.map(function (p) { return p.size || 25; }))];
        var mainSys = unique[0].sys || 'CWS';
        var mainSize = Math.max.apply(null, sizes);
        var type = '';
        if (sizes.length > 1 && cnt === 2) {
            type = 'reducer';
        }
        else if (cnt === 2) {
            var angles = unique.map(function (p) { return Math.atan2(p.end.y - p.start.y, p.end.x - p.start.x); });
            var diff = Math.abs(angles[0] - angles[1]);
            if (diff > Math.PI)
                diff = 2 * Math.PI - diff;
            var deg = diff * 180 / Math.PI;
            if (deg > 60 && deg < 120)
                type = 'elbow_90';
            else if (deg > 25 && deg <= 60)
                type = 'elbow_45';
        }
        else if (cnt === 3)
            type = 'tee';
        else if (cnt >= 4)
            type = 'cross';
        if (!type)
            return;
        var key = type + '|' + mainSize + '|' + mainSys;
        if (!fittings[key])
            fittings[key] = { type: type, size: mainSize, sys: mainSys, count: 0 };
        fittings[key].count++;
    });
    return fittings;
}
// ═══════════════════════════════════════════════════════════════
// ═══ BOQ HELPER: Detect elevation risers/drops between pipes ══
// ═══════════════════════════════════════════════════════════════
function _boqElevRisers(pipes) {
    var risers = {}, SNAP = 25, seen = {};
    pipes.forEach(function (p) {
        if (!p.elev)
            return;
        pipes.forEach(function (op) {
            if (op === p || op.sys !== p.sys)
                return;
            if (!op.elev || op.elev === p.elev)
                return;
            var pairKey = [p.tag, op.tag].sort().join('|');
            if (seen[pairKey])
                return;
            var d1 = Math.sqrt((p.start.x - op.end.x) ** 2 + (p.start.y - op.end.y) ** 2);
            var d2 = Math.sqrt((p.end.x - op.start.x) ** 2 + (p.end.y - op.start.y) ** 2);
            if (d1 > SNAP && d2 > SNAP)
                return;
            seen[pairKey] = true;
            var diffMM = Math.abs(p.elev - op.elev);
            if (diffMM < 50)
                return;
            var lenM = diffMM / 1000;
            var dir = p.elev > op.elev ? 'Riser' : 'Drop';
            var sz = Math.max(p.size || 25, op.size || 25);
            var key = dir + '|' + p.sys + '|' + sz;
            if (!risers[key])
                risers[key] = { dir: dir, sys: p.sys, size: sz, count: 0, totalLen: 0 };
            risers[key].count++;
            risers[key].totalLen += lenM;
        });
    });
    return risers;
}
function _boqFitName(type) {
    var map = { elbow_90: '90° Elbow', elbow_45: '45° Elbow', tee: 'Equal Tee', cross: 'Cross',
        reducer: 'Reducer (Concentric)', cap: 'End Cap', elbow: '90° Elbow',
        y_joint: 'Y-Branch (45°)', double_y: 'Double-Y Branch' };
    return map[type] || type;
}
// ═══════════════════════════════════════════════════════════
// ═══ 2. PLUMBING BOQ / BOM ════════════════════════════════
// ═══════════════════════════════════════════════════════════
function showBOQ_Plumbing() {
    var ex = document.getElementById('boqPLMBpop');
    if (ex)
        ex.remove();
    var m = document.createElement('div');
    m.id = 'boqPLMBpop';
    m.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.35);z-index:100001;max-height:92vh;overflow:hidden;min-width:860px;max-width:1080px;width:96%;';
    var thC = '#00695C';
    var h = '<div style="background:linear-gradient(135deg,#00695C,#004D40);color:#fff;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;">';
    h += '<div><div style="font-weight:700;font-size:0.95rem;">🔧 PLUMBING — Bill of Quantities & Bill of Materials</div>';
    h += '<div style="font-size:0.65rem;opacity:0.9;">' + _boqCompany + '</div></div>';
    h += '<button onclick="document.getElementById(\'boqPLMBpop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:4px 12px;border-radius:4px;cursor:pointer;font-weight:700;">✕</button></div>';
    h += '<div style="padding:12px 16px;overflow-y:auto;max-height:calc(92vh - 60px);">';
    h += boqHeader('Plumbing BOQ / BOM', thC, 'plmbBOQcontent', 'plmbBOQtable', 'PLUMBING_BOQ_' + _boqDate.replace(/ /g, '_'));
    h += '<div id="plmbBOQcontent">';
    // ═══ FILTER PLUMBING ONLY ═══
    var plumbPipes = PP.filter(function (p) { var ps = PIPE_SYS[p.sys]; return ps && !ps.isFire && !ps.isRef; });
    var plumbFix = PX.filter(function (f) { var info = PLUMB_FIX[f.fxType]; return !info || !info._isSprinkler; });
    var plumbValves = PV.filter(function (v) { return !FIRE_VALVE_DB[v.vType]; });
    // ═══ SYSTEM DISPLAY CONFIG ═══
    var sysOrder = ['CWS', 'HWS', 'HWR', 'DOM', 'FLS', 'FWS', 'WST', 'SOL', 'VNT', 'RWP', 'DRN', 'CHWS', 'CHWR'];
    var sysDisp = { CWS: 'COLD WATER SUPPLY (CWS)', HWS: 'HOT WATER SUPPLY (HWS)', HWR: 'HOT WATER RETURN (HWR)',
        DOM: 'DOMESTIC WATER SUPPLY (DWS)', FLS: 'FLUSHING LINE (FLS)', FWS: 'FIRE WATER SUPPLY (FWS)',
        WST: 'WASTE WATER (WST)', SOL: 'SOIL PIPE (SOL)', VNT: 'VENT PIPE (VNT)',
        RWP: 'RAIN WATER PIPE (RWP)', DRN: 'DRAINAGE (DRN)', CHWS: 'CHILLED WATER SUPPLY (CHWS)', CHWR: 'CHILLED WATER RETURN (CHWR)' };
    // ═══ BUILD SYSTEM → SIZE GROUPS ═══
    var sysG = {}, gH = 0, gV = 0, gT = 0, gC = 0;
    plumbPipes.forEach(function (p) {
        var sys = p.sys || 'CWS', sz = p.size || 25, mat = p.material || 'uPVC';
        if (!sysG[sys])
            sysG[sys] = { rows: {}, tH: 0, tV: 0, tT: 0, cnt: 0 };
        var k = sz + '|' + mat;
        if (!sysG[sys].rows[k])
            sysG[sys].rows[k] = { sz: sz, mat: mat, cnt: 0, hLen: 0, vLen: 0 };
        var dx = p.end.x - p.start.x, dy = p.end.y - p.start.y;
        var hM = Math.sqrt(dx * dx + dy * dy) / ppm;
        sysG[sys].rows[k].cnt++;
        sysG[sys].rows[k].hLen += hM;
    });
    // ═══ ADD ELEVATION VERTICAL RUNS ═══
    var elevR = _boqElevRisers(plumbPipes);
    Object.values(elevR).forEach(function (r) {
        var sys = r.sys;
        if (!sysG[sys])
            sysG[sys] = { rows: {}, tH: 0, tV: 0, tT: 0, cnt: 0 };
        var k = r.size + '|' + r.dir + '_VERT';
        if (!sysG[sys].rows[k])
            sysG[sys].rows[k] = { sz: r.size, mat: r.dir + ' (Vertical Run)', cnt: 0, hLen: 0, vLen: 0, isVert: true };
        sysG[sys].rows[k].cnt += r.count;
        sysG[sys].rows[k].vLen += r.totalLen;
    });
    // Compute totals
    Object.keys(sysG).forEach(function (sys) {
        var s = sysG[sys];
        s.tH = 0;
        s.tV = 0;
        s.cnt = 0;
        Object.values(s.rows).forEach(function (r) { s.tH += r.hLen; s.tV += r.vLen; s.cnt += r.cnt; });
        s.tT = s.tH + s.tV;
        gH += s.tH;
        gV += s.tV;
        gC += s.cnt;
    });
    gT = gH + gV;
    // ═══ AUTO-DETECT FITTINGS ═══
    var autoFit = _boqDetectFittings(plumbPipes);
    var allFit = {};
    Object.values(autoFit).forEach(function (f) {
        var k = f.type + '|' + f.size + '|' + f.sys;
        if (!allFit[k])
            allFit[k] = { type: f.type, size: f.size, sys: f.sys, count: 0 };
        allFit[k].count += f.count;
    });
    PF.forEach(function (f) {
        var ps = PIPE_SYS[f.sys];
        if (ps && ps.isFire)
            return;
        var k = (f.tp || 'elbow') + '|' + (f.size || 25) + '|' + (f.sys || 'CWS');
        if (!allFit[k])
            allFit[k] = { type: f.tp || 'elbow', size: f.size || 25, sys: f.sys || 'CWS', count: 0 };
        allFit[k].count++;
    });
    var tFit = 0;
    Object.values(allFit).forEach(function (f) { tFit += f.count; });
    // ═══ FIXTURE GROUPS ═══
    var fxG = {}, tFU = 0;
    plumbFix.forEach(function (fx) {
        var info = PLUMB_FIX[fx.fxType];
        var k = fx.fxType + '|' + (fx.variant || '');
        if (!fxG[k])
            fxG[k] = { type: fx.fxType, variant: fx.variant || '-', cnt: 0, fu: info ? info.fu : 0, flow: info ? info.flow : 0, nm: info ? info.name : fx.fxType, cat: info ? info.cat : 'Other', elev: info ? info.elev_mm : 0, conns: info && info.connectors ? info.connectors : [] };
        fxG[k].cnt++;
        tFU += (info ? info.fu : 0);
    });
    // ═══ VALVE GROUPS ═══
    var vG = {}, tV2 = 0;
    plumbValves.forEach(function (v) {
        var vi = VALVE_DB ? VALVE_DB[v.vType] : null;
        var k = v.vType + '|' + (v.size || 15);
        if (!vG[k])
            vG[k] = { type: v.vType, sz: v.size || 15, cnt: 0, nm: vi ? vi.name : v.vType, abbr: vi ? vi.abbr : v.vType, cat: vi ? vi.cat : '', mat: vi ? vi.bodyMat : '-', end: vi ? vi.endConn : '-' };
        vG[k].cnt++;
        tV2++;
    });
    // ═══ GREASE TRAP & LIFT STATION ═══
    var gtL = [], lsL = [];
    if (typeof EQ_GT !== 'undefined')
        EQ_GT.forEach(function (g) {
            var i = typeof GREASE_TRAP !== 'undefined' ? GREASE_TRAP[g.gtType] : null;
            if (i)
                gtL.push({ tag: g.tag, nm: i.nm, cap: i.cap, flow: i.flow_rate });
        });
    if (typeof EQ_LS !== 'undefined')
        EQ_LS.forEach(function (l) {
            var i = typeof LIFT_STATION !== 'undefined' ? LIFT_STATION[l.lsType] : null;
            if (i)
                lsL.push({ tag: l.tag, nm: i.nm, hp: i.hp, flow: i.flow || '-' });
        });
    // ═══ SUMMARY BADGES ═══
    h += '<div style="display:flex;gap:5px;flex-wrap:wrap;margin:8px 0;">';
    var badge = function (lbl, val, c) { return '<div style="background:' + c + '15;border-left:3px solid ' + c + ';border-radius:4px;padding:5px 9px;"><div style="font-size:0.52rem;color:#666;">' + lbl + '</div><div style="font-weight:700;color:' + c + ';font-size:0.78rem;">' + val + '</div></div>'; };
    h += badge('Pipe Segments', gC, '#00695C');
    h += badge('Horizontal', gH.toFixed(1) + ' m', '#00695C');
    h += badge('Vertical', gV.toFixed(1) + ' m', '#2E7D32');
    h += badge('TOTAL PIPING', gT.toFixed(1) + ' m', '#004D40');
    h += badge('Fittings', tFit, '#283593');
    h += badge('Fixtures', plumbFix.length, '#6A1B9A');
    h += badge('Total FU', tFU, '#E65100');
    h += badge('Valves', tV2, '#BF360C');
    h += '</div>';
    // ═══ TABLE STYLES ═══
    var tS = 'style="padding:3px 5px;border:1px solid #ddd;"';
    var tR = 'style="padding:3px 5px;border:1px solid #ddd;text-align:right;"';
    var tC = 'style="padding:3px 5px;border:1px solid #ddd;text-align:center;"';
    var secHd = function (bg, fg, label) { return '<tr style="background:' + bg + ';color:' + fg + ';"><td colspan="10" style="padding:5px 8px;font-weight:700;font-size:0.7rem;">' + label + '</td></tr>'; };
    h += '<table id="plmbBOQtable" style="width:100%;border-collapse:collapse;font-size:0.62rem;margin:6px 0;">';
    h += '<thead><tr style="background:#00695C;color:#fff;font-size:0.58rem;">';
    h += '<th ' + tC + '>S.No</th><th ' + tS + '>Description</th><th ' + tS + '>Material</th><th ' + tC + '>Size</th><th ' + tC + '>Qty</th><th ' + tC + '>Unit</th><th ' + tR + '>Horiz.(m)</th><th ' + tR + '>Vert.(m)</th><th ' + tR + '>Total(m)</th><th ' + tS + '>Remarks</th>';
    h += '</tr></thead><tbody>';
    var sno = 1;
    // ════════════════════════════════════════════════════
    // SECTION A — PIPING (System-wise → Size-wise)
    // ════════════════════════════════════════════════════
    h += secHd('#004D40', '#fff', 'SECTION A — PIPING');
    sysOrder.forEach(function (sys) {
        var sg = sysG[sys];
        if (!sg || sg.cnt === 0)
            return;
        var ps = PIPE_SYS[sys];
        var dn = sysDisp[sys] || sys;
        var cl = ps ? ps.col : '#555';
        // System heading row
        h += '<tr style="background:' + cl + '15;border-left:4px solid ' + cl + ';"><td colspan="10" style="padding:4px 8px;font-weight:700;color:' + cl + ';font-size:0.65rem;">' + dn + '</td></tr>';
        // Size rows sorted by size
        Object.values(sg.rows).sort(function (a, b) { return a.sz - b.sz; }).forEach(function (r) {
            var tot = (r.hLen + r.vLen);
            var iv = r.isVert;
            h += '<tr style="border-bottom:1px solid #eee;"><td ' + tC + '>' + sno + '</td>';
            h += '<td ' + tS + '>' + (ps ? ps.name : sys) + (iv ? ' — ' + r.mat : ' Pipe') + '</td>';
            h += '<td ' + tS + '>' + (iv ? '—' : r.mat) + '</td>';
            h += '<td ' + tC + ' style="font-weight:700;">Ø' + r.sz + '</td>';
            h += '<td ' + tC + '>' + r.cnt + '</td><td ' + tC + '>RM</td>';
            h += '<td ' + tR + '>' + (iv ? '—' : r.hLen.toFixed(2)) + '</td>';
            h += '<td ' + tR + '>' + (r.vLen > 0 ? r.vLen.toFixed(2) : '—') + '</td>';
            h += '<td ' + tR + ' style="font-weight:700;">' + tot.toFixed(2) + '</td>';
            h += '<td ' + tS + '></td></tr>';
            sno++;
        });
        // Sub-total
        h += '<tr style="background:#E0F2F1;font-weight:700;font-size:0.6rem;"><td ' + tS + '></td>';
        h += '<td ' + tS + ' style="color:' + cl + ';">Sub-Total: ' + (ps ? ps.name : sys) + '</td>';
        h += '<td ' + tS + '></td><td ' + tS + '></td><td ' + tC + '>' + sg.cnt + '</td><td ' + tC + '>RM</td>';
        h += '<td ' + tR + '>' + sg.tH.toFixed(2) + '</td><td ' + tR + '>' + (sg.tV > 0 ? sg.tV.toFixed(2) : '—') + '</td>';
        h += '<td ' + tR + ' style="font-weight:800;color:' + cl + ';">' + sg.tT.toFixed(2) + '</td><td ' + tS + '></td></tr>';
    });
    // GRAND TOTAL PIPING
    h += '<tr style="background:#00695C;color:#fff;font-weight:800;font-size:0.65rem;"><td ' + tS + '></td>';
    h += '<td ' + tS + '>GRAND TOTAL — ALL PIPING</td><td ' + tS + '></td><td ' + tS + '></td>';
    h += '<td ' + tC + '>' + gC + '</td><td ' + tC + '>RM</td>';
    h += '<td ' + tR + '>' + gH.toFixed(2) + '</td><td ' + tR + '>' + gV.toFixed(2) + '</td>';
    h += '<td ' + tR + ' style="font-size:0.72rem;">' + gT.toFixed(2) + '</td><td ' + tS + '></td></tr>';
    // ════════════════════════════════════════════════════
    // SECTION B — PIPE FITTINGS & ACCESSORIES
    // ════════════════════════════════════════════════════
    h += secHd('#283593', '#fff', 'SECTION B — PIPE FITTINGS & ACCESSORIES');
    var fitSys = {};
    Object.values(allFit).forEach(function (f) { if (!fitSys[f.sys])
        fitSys[f.sys] = []; fitSys[f.sys].push(f); });
    var tFA = 0;
    sysOrder.forEach(function (sys) {
        if (!fitSys[sys] || fitSys[sys].length === 0)
            return;
        var ps = PIPE_SYS[sys];
        var cl = ps ? ps.col : '#555';
        h += '<tr style="background:' + cl + '12;border-left:3px solid ' + cl + ';"><td colspan="10" style="padding:3px 8px;font-weight:600;color:' + cl + ';font-size:0.6rem;">' + (sysDisp[sys] || sys) + ' — Fittings</td></tr>';
        fitSys[sys].sort(function (a, b) { return a.size - b.size; }).forEach(function (f) {
            h += '<tr style="border-bottom:1px solid #eee;"><td ' + tC + '>' + sno + '</td>';
            h += '<td ' + tS + '>' + _boqFitName(f.type) + '</td><td ' + tS + '>—</td>';
            h += '<td ' + tC + ' style="font-weight:700;">Ø' + f.size + '</td>';
            h += '<td ' + tC + ' style="font-weight:700;">' + f.count + '</td><td ' + tC + '>Nos</td>';
            h += '<td ' + tR + '>—</td><td ' + tR + '>—</td><td ' + tR + '>—</td><td ' + tS + '></td></tr>';
            sno++;
            tFA += f.count;
        });
    });
    // Catch any systems not in sysOrder
    Object.keys(fitSys).forEach(function (sys) {
        if (sysOrder.indexOf(sys) >= 0)
            return;
        fitSys[sys].forEach(function (f) {
            h += '<tr><td ' + tC + '>' + sno + '</td><td ' + tS + '>' + _boqFitName(f.type) + ' [' + f.sys + ']</td><td ' + tS + '>—</td>';
            h += '<td ' + tC + '>Ø' + f.size + '</td><td ' + tC + '>' + f.count + '</td><td ' + tC + '>Nos</td>';
            h += '<td colspan="3" ' + tR + '>—</td><td ' + tS + '></td></tr>';
            sno++;
            tFA += f.count;
        });
    });
    h += '<tr style="background:#283593;color:#fff;font-weight:700;font-size:0.6rem;"><td ' + tS + '></td>';
    h += '<td ' + tS + '>TOTAL FITTINGS</td><td colspan="2" ' + tS + '></td>';
    h += '<td ' + tC + ' style="font-size:0.7rem;">' + tFA + '</td><td ' + tC + '>Nos</td><td colspan="4" ' + tS + '></td></tr>';
    // ════════════════════════════════════════════════════
    // SECTION C — VALVES & ACCESSORIES
    // ════════════════════════════════════════════════════
    h += secHd('#BF360C', '#fff', 'SECTION C — VALVES & ACCESSORIES');
    var vCat = {};
    Object.values(vG).forEach(function (v) { if (!vCat[v.cat])
        vCat[v.cat] = []; vCat[v.cat].push(v); });
    ['Isolation', 'Control', 'Check', 'Pressure', 'Backflow', 'Balancing', 'Specialty'].forEach(function (cat) {
        if (!vCat[cat] || vCat[cat].length === 0)
            return;
        h += '<tr style="background:#FBE9E7;"><td colspan="10" style="padding:3px 8px;font-weight:600;color:#BF360C;font-size:0.6rem;">' + cat + ' Valves</td></tr>';
        vCat[cat].sort(function (a, b) { return a.sz - b.sz; }).forEach(function (v) {
            h += '<tr style="border-bottom:1px solid #eee;"><td ' + tC + '>' + sno + '</td>';
            h += '<td ' + tS + '>' + v.nm + ' (' + v.abbr + ')</td><td ' + tS + '>' + v.mat + '</td>';
            h += '<td ' + tC + ' style="font-weight:700;">Ø' + v.sz + '</td>';
            h += '<td ' + tC + ' style="font-weight:700;">' + v.cnt + '</td><td ' + tC + '>Nos</td>';
            h += '<td colspan="3" ' + tR + '>' + v.end + '</td><td ' + tS + '></td></tr>';
            sno++;
        });
    });
    h += '<tr style="background:#BF360C;color:#fff;font-weight:700;font-size:0.6rem;"><td ' + tS + '></td>';
    h += '<td ' + tS + '>TOTAL VALVES</td><td colspan="2" ' + tS + '></td>';
    h += '<td ' + tC + ' style="font-size:0.7rem;">' + tV2 + '</td><td ' + tC + '>Nos</td><td colspan="4" ' + tS + '></td></tr>';
    // ════════════════════════════════════════════════════
    // SECTION D — SANITARY FIXTURES & EQUIPMENT
    // ════════════════════════════════════════════════════
    h += secHd('#6A1B9A', '#fff', 'SECTION D — SANITARY FIXTURES & EQUIPMENT');
    var fxCat = {};
    Object.values(fxG).forEach(function (g) { if (!fxCat[g.cat])
        fxCat[g.cat] = []; fxCat[g.cat].push(g); });
    var tFX = 0;
    ['Sanitary', 'Fixture', 'Equipment', 'Kitchen Equipment', 'Beverage Equipment', 'Drainage', 'Safety Equipment', 'Special Fixture'].forEach(function (cat) {
        if (!fxCat[cat] || fxCat[cat].length === 0)
            return;
        h += '<tr style="background:#F3E5F5;"><td colspan="10" style="padding:3px 8px;font-weight:600;color:#6A1B9A;font-size:0.6rem;">' + cat + '</td></tr>';
        fxCat[cat].forEach(function (g) {
            var cStr = g.conns.map(function (c) { return c.type + ' Ø' + c.size; }).join(', ');
            h += '<tr style="border-bottom:1px solid #eee;"><td ' + tC + '>' + sno + '</td>';
            h += '<td ' + tS + ' style="font-weight:600;">' + g.nm + (g.variant !== '-' ? ' — ' + g.variant : '') + '</td>';
            h += '<td ' + tS + '>EL: ' + (g.elev / 1000).toFixed(1) + 'm</td>';
            h += '<td ' + tC + ' style="font-size:0.55rem;">' + (cStr || '—') + '</td>';
            h += '<td ' + tC + ' style="font-weight:700;color:#6A1B9A;">' + g.cnt + '</td><td ' + tC + '>Nos</td>';
            h += '<td ' + tR + '>FU: ' + g.fu + '</td><td ' + tR + '>' + g.flow + ' L/s</td>';
            h += '<td ' + tR + ' style="font-weight:700;">Σ FU: ' + (g.fu * g.cnt) + '</td><td ' + tS + '></td></tr>';
            sno++;
            tFX += g.cnt;
        });
    });
    h += '<tr style="background:#6A1B9A;color:#fff;font-weight:700;font-size:0.6rem;"><td ' + tS + '></td>';
    h += '<td ' + tS + '>TOTAL FIXTURES</td><td colspan="2" ' + tS + '></td>';
    h += '<td ' + tC + ' style="font-size:0.7rem;">' + tFX + '</td><td ' + tC + '>Nos</td>';
    h += '<td ' + tR + '>Total FU:</td><td ' + tR + ' style="font-size:0.72rem;font-weight:800;">' + tFU + '</td><td colspan="2" ' + tS + '></td></tr>';
    // ════════════════════════════════════════════════════
    // SECTION E — SPECIAL EQUIPMENT
    // ════════════════════════════════════════════════════
    if (gtL.length > 0 || lsL.length > 0) {
        h += secHd('#795548', '#fff', 'SECTION E — SPECIAL EQUIPMENT');
        if (gtL.length > 0) {
            h += '<tr style="background:#EFEBE9;"><td colspan="10" style="padding:3px 8px;font-weight:600;color:#795548;font-size:0.6rem;">Grease Traps / Interceptors</td></tr>';
            gtL.forEach(function (g) { h += '<tr><td ' + tC + '>' + sno + '</td><td ' + tS + '>' + g.nm + '</td><td ' + tS + '>' + g.tag + '</td><td ' + tC + '>' + g.cap + 'L</td><td ' + tC + '>1</td><td ' + tC + '>Nos</td><td colspan="3" ' + tR + '>' + g.flow + ' L/s</td><td ' + tS + '></td></tr>'; sno++; });
        }
        if (lsL.length > 0) {
            h += '<tr style="background:#EFEBE9;"><td colspan="10" style="padding:3px 8px;font-weight:600;color:#795548;font-size:0.6rem;">Lift Stations / Sewage Pumps</td></tr>';
            lsL.forEach(function (l) { h += '<tr><td ' + tC + '>' + sno + '</td><td ' + tS + '>' + l.nm + '</td><td ' + tS + '>' + l.tag + '</td><td ' + tC + '>' + l.hp + ' HP</td><td ' + tC + '>1</td><td ' + tC + '>Nos</td><td colspan="3" ' + tR + '>' + l.flow + '</td><td ' + tS + '></td></tr>'; sno++; });
        }
    }
    // ════════════════════════════════════════════════════
    // GRAND SUMMARY
    // ════════════════════════════════════════════════════
    h += secHd('#004D40', '#fff', 'GRAND SUMMARY');
    h += '<tr style="background:#E0F2F1;font-weight:700;"><td colspan="4" ' + tS + '>A. Total Piping (all systems)</td><td ' + tC + '>' + gC + '</td><td ' + tC + '>RM</td><td ' + tR + '>' + gH.toFixed(2) + '</td><td ' + tR + '>' + gV.toFixed(2) + '</td><td ' + tR + ' style="font-weight:800;color:#004D40;font-size:0.72rem;">' + gT.toFixed(2) + ' m</td><td ' + tS + '></td></tr>';
    h += '<tr style="background:#E8EAF6;font-weight:700;"><td colspan="4" ' + tS + '>B. Total Pipe Fittings</td><td ' + tC + ' style="font-weight:800;color:#283593;">' + tFA + '</td><td ' + tC + '>Nos</td><td colspan="4" ' + tS + '></td></tr>';
    h += '<tr style="background:#FBE9E7;font-weight:700;"><td colspan="4" ' + tS + '>C. Total Valves & Accessories</td><td ' + tC + ' style="font-weight:800;color:#BF360C;">' + tV2 + '</td><td ' + tC + '>Nos</td><td colspan="4" ' + tS + '></td></tr>';
    h += '<tr style="background:#F3E5F5;font-weight:700;"><td colspan="4" ' + tS + '>D. Total Fixtures & Equipment</td><td ' + tC + ' style="font-weight:800;color:#6A1B9A;">' + tFX + '</td><td ' + tC + '>Nos</td><td ' + tR + '>FU:</td><td ' + tR + ' style="font-weight:800;color:#6A1B9A;">' + tFU + '</td><td colspan="2" ' + tS + '></td></tr>';
    if (gtL.length + lsL.length > 0) {
        h += '<tr style="background:#EFEBE9;font-weight:700;"><td colspan="4" ' + tS + '>E. Special Equipment</td><td ' + tC + ' style="font-weight:800;">' + (gtL.length + lsL.length) + '</td><td ' + tC + '>Nos</td><td colspan="4" ' + tS + '></td></tr>';
    }
    h += '</tbody></table>';
    if (plumbPipes.length === 0 && plumbFix.length === 0)
        h += '<p style="color:#999;padding:10px;text-align:center;">No plumbing elements placed yet.</p>';
    h += '<div style="text-align:center;padding:8px;color:#999;font-size:0.58rem;border-top:1px solid #eee;margin-top:8px;">' + _boqDeveloper + '</div>';
    h += '</div></div>';
    window._lastBOQData = { type: 'Plumbing', systems: sysG, fittings: allFit, fixtures: fxG, valves: vG, elevRisers: elevR, grandTotal: gT, totalFU: tFU };
    m.innerHTML = h;
    document.body.appendChild(m);
}
// ═══════════════════════════════════════════════════════════
// ═══ 3. FIRE BOQ / BOM ════════════════════════════════════
// ═══════════════════════════════════════════════════════════
function showBOQ_Fire() {
    var ex = document.getElementById('boqFIREpop');
    if (ex)
        ex.remove();
    var m = document.createElement('div');
    m.id = 'boqFIREpop';
    m.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.35);z-index:100001;max-height:92vh;overflow:hidden;min-width:860px;max-width:1080px;width:96%;';
    var thC = '#B71C1C';
    var h = '<div style="background:linear-gradient(135deg,#D50000,#B71C1C);color:#fff;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;">';
    h += '<div><div style="font-weight:700;font-size:0.95rem;">🔥 FIRE PROTECTION — Bill of Quantities & Bill of Materials</div>';
    h += '<div style="font-size:0.65rem;opacity:0.9;">' + _boqCompany + '</div></div>';
    h += '<button onclick="document.getElementById(\'boqFIREpop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:4px 12px;border-radius:4px;cursor:pointer;font-weight:700;">✕</button></div>';
    h += '<div style="padding:12px 16px;overflow-y:auto;max-height:calc(92vh - 60px);">';
    h += boqHeader('Fire Protection BOQ / BOM', thC, 'fireBOQcontent', 'fireBOQtable', 'FIRE_BOQ_' + _boqDate.replace(/ /g, '_'));
    h += '<div id="fireBOQcontent">';
    // ═══ FILTER FIRE ONLY ═══
    var firePipes = PP.filter(function (p) { var ps = PIPE_SYS[p.sys]; return ps && ps.isFire; });
    var fireSpk = PX.filter(function (f) { var info = PLUMB_FIX[f.fxType]; return info && info._isSprinkler; });
    var fireValves = PV.filter(function (v) { return !!FIRE_VALVE_DB[v.vType]; });
    // ═══ SYSTEM CONFIG ═══
    var fSysOrder = ['FSM', 'FSB', 'FSD', 'FP', 'FHM', 'FHB', 'FST'];
    var fSysDisp = { FSM: 'FIRE SPRINKLER MAIN (FSM)', FSB: 'FIRE SPRINKLER BRANCH (FSB)', FSD: 'FIRE SPRINKLER DROP (FSD)',
        FP: 'FIRE PIPE — TEST/FRESH (FP)', FHM: 'FIRE HYDRANT MAIN (FHM)', FHB: 'FIRE HYDRANT BRANCH (FHB)', FST: 'FIRE STANDPIPE (FST)' };
    // ═══ BUILD SYSTEM → SIZE GROUPS ═══
    var fSG = {}, fGH = 0, fGV = 0, fGT = 0, fGC = 0;
    firePipes.forEach(function (p) {
        var sys = p.sys || 'FSB', sz = p.size || 25, mat = p.material || 'MS ERW';
        if (!fSG[sys])
            fSG[sys] = { rows: {}, tH: 0, tV: 0, tT: 0, cnt: 0 };
        var k = sz + '|' + mat;
        if (!fSG[sys].rows[k])
            fSG[sys].rows[k] = { sz: sz, mat: mat, cnt: 0, hLen: 0, vLen: 0 };
        var dx = p.end.x - p.start.x, dy = p.end.y - p.start.y;
        var hM = px2m(Math.sqrt(dx * dx + dy * dy));
        fSG[sys].rows[k].cnt++;
        fSG[sys].rows[k].hLen += hM;
    });
    // ═══ ADD ELEVATION VERTICAL ═══
    var fElevR = _boqElevRisers(firePipes);
    Object.values(fElevR).forEach(function (r) {
        var sys = r.sys;
        if (!fSG[sys])
            fSG[sys] = { rows: {}, tH: 0, tV: 0, tT: 0, cnt: 0 };
        var k = r.size + '|' + r.dir + '_VERT';
        if (!fSG[sys].rows[k])
            fSG[sys].rows[k] = { sz: r.size, mat: r.dir + ' (Vertical)', cnt: 0, hLen: 0, vLen: 0, isVert: true };
        fSG[sys].rows[k].cnt += r.count;
        fSG[sys].rows[k].vLen += r.totalLen;
    });
    Object.keys(fSG).forEach(function (sys) {
        var s = fSG[sys];
        s.tH = 0;
        s.tV = 0;
        s.cnt = 0;
        Object.values(s.rows).forEach(function (r) { s.tH += r.hLen; s.tV += r.vLen; s.cnt += r.cnt; });
        s.tT = s.tH + s.tV;
        fGH += s.tH;
        fGV += s.tV;
        fGC += s.cnt;
    });
    fGT = fGH + fGV;
    // ═══ AUTO-DETECT FIRE FITTINGS ═══
    var fAutoFit = _boqDetectFittings(firePipes);
    var fAllFit = {};
    Object.values(fAutoFit).forEach(function (f) {
        var k = f.type + '|' + f.size + '|' + f.sys;
        if (!fAllFit[k])
            fAllFit[k] = { type: f.type, size: f.size, sys: f.sys, count: 0 };
        fAllFit[k].count += f.count;
    });
    PF.forEach(function (f) {
        if (!f._fireFitting && !(PIPE_SYS[f.sys] && PIPE_SYS[f.sys].isFire))
            return;
        var k = (f.tp || 'elbow') + '|' + (f.size || 25) + '|' + (f.sys || 'FSB');
        if (!fAllFit[k])
            fAllFit[k] = { type: f.tp || 'elbow', size: f.size || 25, sys: f.sys || 'FSB', count: 0 };
        fAllFit[k].count++;
    });
    var fTFit = 0;
    Object.values(fAllFit).forEach(function (f) { fTFit += f.count; });
    // ═══ SPRINKLER GROUPS ═══
    var spkG = {};
    fireSpk.forEach(function (fx) {
        var info = PLUMB_FIX[fx.fxType];
        var k = fx.fxType + '|' + (fx.variant || '') + '|' + (fx._tempRating || 68);
        if (!spkG[k])
            spkG[k] = { type: fx.fxType, variant: fx.variant || '-', temp: fx._tempRating || 68, cnt: 0,
                nm: info ? info.name : fx.fxType, haz: fx._hazardClass || currentFireHazard };
        spkG[k].cnt++;
    });
    // ═══ FIRE VALVE GROUPS ═══
    var fvG = {}, fTV = 0;
    fireValves.forEach(function (v) {
        var fv = FIRE_VALVE_DB[v.vType];
        var k = v.vType + '|' + (v.size || '-');
        if (!fvG[k])
            fvG[k] = { type: v.vType, sz: v.size || 65, cnt: 0, nm: fv ? fv.name : v.vType, prs: fv ? fv.pressure : '—' };
        fvG[k].cnt++;
        fTV++;
    });
    var hz = typeof FIRE_HAZARD !== 'undefined' ? FIRE_HAZARD[currentFireHazard] : null;
    // ═══ SUMMARY BADGES ═══
    h += '<div style="display:flex;gap:5px;flex-wrap:wrap;margin:8px 0;">';
    var fbadge = function (lbl, val, c) { return '<div style="background:' + c + '15;border-left:3px solid ' + c + ';border-radius:4px;padding:5px 9px;"><div style="font-size:0.52rem;color:#666;">' + lbl + '</div><div style="font-weight:700;color:' + c + ';font-size:0.78rem;">' + val + '</div></div>'; };
    h += fbadge('Hazard', hz ? hz.abbr : '—', '#D50000');
    h += fbadge('Sprinklers', fireSpk.length, '#D50000');
    h += fbadge('Horizontal', fGH.toFixed(1) + ' m', '#D50000');
    h += fbadge('Vertical', fGV.toFixed(1) + ' m', '#C62828');
    h += fbadge('TOTAL PIPING', fGT.toFixed(1) + ' m', '#B71C1C');
    h += fbadge('Fittings', fTFit, '#283593');
    h += fbadge('Fire Valves', fTV, '#E65100');
    h += '</div>';
    // ═══ TABLE ═══
    var tS = 'style="padding:3px 5px;border:1px solid #ddd;"';
    var tR = 'style="padding:3px 5px;border:1px solid #ddd;text-align:right;"';
    var tC = 'style="padding:3px 5px;border:1px solid #ddd;text-align:center;"';
    var fSecHd = function (bg, fg, label) { return '<tr style="background:' + bg + ';color:' + fg + ';"><td colspan="10" style="padding:5px 8px;font-weight:700;font-size:0.7rem;">' + label + '</td></tr>'; };
    h += '<table id="fireBOQtable" style="width:100%;border-collapse:collapse;font-size:0.62rem;margin:6px 0;">';
    h += '<thead><tr style="background:#B71C1C;color:#fff;font-size:0.58rem;">';
    h += '<th ' + tC + '>S.No</th><th ' + tS + '>Description</th><th ' + tS + '>Material</th><th ' + tC + '>Size</th><th ' + tC + '>Qty</th><th ' + tC + '>Unit</th><th ' + tR + '>Horiz.(m)</th><th ' + tR + '>Vert.(m)</th><th ' + tR + '>Total(m)</th><th ' + tS + '>Remarks</th>';
    h += '</tr></thead><tbody>';
    var sno = 1;
    // ═══ SECTION A — SPRINKLER HEADS ═══
    h += fSecHd('#FFEBEE', '#D50000', 'SECTION A — SPRINKLER HEADS');
    var tSpk = 0;
    Object.values(spkG).forEach(function (g) {
        var sDB = null;
        var spkPF = PLUMB_FIX[g.type];
        if (spkPF && spkPF._sprinklerType)
            sDB = typeof SPRINKLER_DB !== 'undefined' ? SPRINKLER_DB[spkPF._sprinklerType] : null;
        var cov = sDB && sDB.coverage ? sDB.coverage[g.haz] || '—' : '—';
        var kf = sDB ? sDB.kFactorUS : '5.6';
        h += '<tr style="border-bottom:1px solid #eee;"><td ' + tC + '>' + sno + '</td>';
        h += '<td ' + tS + ' style="font-weight:600;">' + g.nm + '</td>';
        h += '<td ' + tS + '>Brass/Bronze</td><td ' + tC + '>K' + kf + '</td>';
        h += '<td ' + tC + ' style="font-weight:700;color:#D50000;">' + g.cnt + '</td><td ' + tC + '>Nos</td>';
        h += '<td colspan="2" ' + tR + '>' + g.temp + '°C</td>';
        h += '<td ' + tR + '>' + cov + ' m²/spk</td><td ' + tS + '></td></tr>';
        sno++;
        tSpk += g.cnt;
    });
    h += '<tr style="background:#EF9A9A;font-weight:700;font-size:0.6rem;"><td ' + tS + '></td>';
    h += '<td ' + tS + '>TOTAL SPRINKLER HEADS</td><td colspan="2" ' + tS + '></td>';
    h += '<td ' + tC + ' style="font-size:0.7rem;">' + tSpk + '</td><td ' + tC + '>Nos</td><td colspan="4" ' + tS + '></td></tr>';
    // ═══ SECTION B — FIRE PIPING (System-wise → Size-wise) ═══
    h += fSecHd('#B71C1C', '#fff', 'SECTION B — FIRE PIPING');
    fSysOrder.forEach(function (sys) {
        var sg = fSG[sys];
        if (!sg || sg.cnt === 0)
            return;
        var ps = PIPE_SYS[sys];
        var dn = fSysDisp[sys] || sys;
        var cl = ps ? ps.col : '#D50000';
        h += '<tr style="background:' + cl + '15;border-left:4px solid ' + cl + ';"><td colspan="10" style="padding:4px 8px;font-weight:700;color:' + cl + ';font-size:0.65rem;">' + dn + '</td></tr>';
        Object.values(sg.rows).sort(function (a, b) { return a.sz - b.sz; }).forEach(function (r) {
            var tot = r.hLen + r.vLen;
            var iv = r.isVert;
            h += '<tr style="border-bottom:1px solid #eee;"><td ' + tC + '>' + sno + '</td>';
            h += '<td ' + tS + '>' + (ps ? ps.name : sys) + (iv ? ' — ' + r.mat : ' Pipe') + '</td>';
            h += '<td ' + tS + '>' + (iv ? '—' : r.mat) + '</td>';
            h += '<td ' + tC + ' style="font-weight:700;">Ø' + r.sz + 'mm</td>';
            h += '<td ' + tC + '>' + r.cnt + '</td><td ' + tC + '>RM</td>';
            h += '<td ' + tR + '>' + (iv ? '—' : r.hLen.toFixed(2)) + '</td>';
            h += '<td ' + tR + '>' + (r.vLen > 0 ? r.vLen.toFixed(2) : '—') + '</td>';
            h += '<td ' + tR + ' style="font-weight:700;">' + tot.toFixed(2) + '</td><td ' + tS + '>IS 1239/ASTM A53</td></tr>';
            sno++;
        });
        h += '<tr style="background:#FFCDD2;font-weight:700;font-size:0.6rem;"><td ' + tS + '></td>';
        h += '<td ' + tS + ' style="color:' + cl + ';">Sub-Total: ' + (ps ? ps.name : sys) + '</td><td ' + tS + '></td><td ' + tS + '></td>';
        h += '<td ' + tC + '>' + sg.cnt + '</td><td ' + tC + '>RM</td>';
        h += '<td ' + tR + '>' + sg.tH.toFixed(2) + '</td><td ' + tR + '>' + (sg.tV > 0 ? sg.tV.toFixed(2) : '—') + '</td>';
        h += '<td ' + tR + ' style="font-weight:800;color:' + cl + ';">' + sg.tT.toFixed(2) + '</td><td ' + tS + '></td></tr>';
    });
    // GRAND TOTAL FIRE PIPING
    h += '<tr style="background:#B71C1C;color:#fff;font-weight:800;font-size:0.65rem;"><td ' + tS + '></td>';
    h += '<td ' + tS + '>GRAND TOTAL — ALL FIRE PIPING</td><td ' + tS + '></td><td ' + tS + '></td>';
    h += '<td ' + tC + '>' + fGC + '</td><td ' + tC + '>RM</td>';
    h += '<td ' + tR + '>' + fGH.toFixed(2) + '</td><td ' + tR + '>' + fGV.toFixed(2) + '</td>';
    h += '<td ' + tR + ' style="font-size:0.72rem;">' + fGT.toFixed(2) + '</td><td ' + tS + '></td></tr>';
    // ═══ SECTION C — FIRE PIPE FITTINGS ═══
    h += fSecHd('#283593', '#fff', 'SECTION C — FIRE PIPE FITTINGS & ACCESSORIES');
    var fFitSys = {};
    Object.values(fAllFit).forEach(function (f) { if (!fFitSys[f.sys])
        fFitSys[f.sys] = []; fFitSys[f.sys].push(f); });
    var fTFA = 0;
    fSysOrder.forEach(function (sys) {
        if (!fFitSys[sys] || fFitSys[sys].length === 0)
            return;
        var ps = PIPE_SYS[sys];
        var cl = ps ? ps.col : '#D50000';
        h += '<tr style="background:' + cl + '12;border-left:3px solid ' + cl + ';"><td colspan="10" style="padding:3px 8px;font-weight:600;color:' + cl + ';font-size:0.6rem;">' + (fSysDisp[sys] || sys) + ' — Fittings</td></tr>';
        fFitSys[sys].sort(function (a, b) { return a.size - b.size; }).forEach(function (f) {
            h += '<tr style="border-bottom:1px solid #eee;"><td ' + tC + '>' + sno + '</td>';
            h += '<td ' + tS + '>' + _boqFitName(f.type) + '</td><td ' + tS + '>MS/CI</td>';
            h += '<td ' + tC + ' style="font-weight:700;">Ø' + f.size + 'mm</td>';
            h += '<td ' + tC + ' style="font-weight:700;">' + f.count + '</td><td ' + tC + '>Nos</td>';
            h += '<td colspan="3" ' + tR + '>UL/FM Listed</td><td ' + tS + '></td></tr>';
            sno++;
            fTFA += f.count;
        });
    });
    Object.keys(fFitSys).forEach(function (sys) {
        if (fSysOrder.indexOf(sys) >= 0)
            return;
        fFitSys[sys].forEach(function (f) {
            h += '<tr><td ' + tC + '>' + sno + '</td><td ' + tS + '>' + _boqFitName(f.type) + ' [' + f.sys + ']</td><td ' + tS + '>MS/CI</td>';
            h += '<td ' + tC + '>Ø' + f.size + '</td><td ' + tC + '>' + f.count + '</td><td ' + tC + '>Nos</td>';
            h += '<td colspan="3" ' + tR + '>—</td><td ' + tS + '></td></tr>';
            sno++;
            fTFA += f.count;
        });
    });
    h += '<tr style="background:#283593;color:#fff;font-weight:700;font-size:0.6rem;"><td ' + tS + '></td>';
    h += '<td ' + tS + '>TOTAL FIRE FITTINGS</td><td colspan="2" ' + tS + '></td>';
    h += '<td ' + tC + ' style="font-size:0.7rem;">' + fTFA + '</td><td ' + tC + '>Nos</td><td colspan="4" ' + tS + '></td></tr>';
    // ═══ SECTION D — FIRE VALVES ═══
    if (fTV > 0) {
        h += fSecHd('#E65100', '#fff', 'SECTION D — FIRE VALVES & ACCESSORIES');
        Object.values(fvG).sort(function (a, b) { return a.sz - b.sz; }).forEach(function (v) {
            h += '<tr style="border-bottom:1px solid #eee;"><td ' + tC + '>' + sno + '</td>';
            h += '<td ' + tS + ' style="font-weight:600;">' + v.nm + '</td><td ' + tS + '>CI/DI</td>';
            h += '<td ' + tC + ' style="font-weight:700;">Ø' + v.sz + 'mm</td>';
            h += '<td ' + tC + ' style="font-weight:700;">' + v.cnt + '</td><td ' + tC + '>Nos</td>';
            h += '<td colspan="3" ' + tR + '>UL Listed, ' + v.prs + ' bar</td><td ' + tS + '></td></tr>';
            sno++;
        });
        h += '<tr style="background:#E65100;color:#fff;font-weight:700;font-size:0.6rem;"><td ' + tS + '></td>';
        h += '<td ' + tS + '>TOTAL FIRE VALVES</td><td colspan="2" ' + tS + '></td>';
        h += '<td ' + tC + ' style="font-size:0.7rem;">' + fTV + '</td><td ' + tC + '>Nos</td><td colspan="4" ' + tS + '></td></tr>';
    }
    // ═══ SECTION E — DESIGN PARAMETERS ═══
    h += fSecHd('#424242', '#fff', 'SECTION E — DESIGN PARAMETERS');
    if (hz) {
        h += '<tr><td ' + tC + '>' + sno + '</td><td ' + tS + '>Hazard Classification</td><td colspan="2" ' + tS + '>' + hz.name + ' (' + hz.abbr + ')</td>';
        h += '<td colspan="2" ' + tS + '>Density: ' + hz.density + ' mm/min</td><td colspan="3" ' + tR + '>Design Area: ' + hz.designArea + ' m²</td><td ' + tS + '></td></tr>';
        sno++;
        h += '<tr><td ' + tC + '>' + sno + '</td><td ' + tS + '>Spacing</td><td colspan="2" ' + tS + '>Min: ' + hz.minSpacing + 'm | Max: ' + hz.maxSpacing + 'm</td>';
        h += '<td colspan="2" ' + tS + '>Max Coverage: ' + hz.maxArea + ' m²/spk</td><td colspan="3" ' + tR + '>Duration: ' + hz.duration + ' min</td><td ' + tS + '></td></tr>';
        sno++;
    }
    // ═══ GRAND SUMMARY ═══
    h += fSecHd('#B71C1C', '#fff', 'GRAND SUMMARY');
    h += '<tr style="background:#FFEBEE;font-weight:700;"><td colspan="4" ' + tS + '>A. Sprinkler Heads</td><td ' + tC + ' style="font-weight:800;color:#D50000;">' + tSpk + '</td><td ' + tC + '>Nos</td><td colspan="4" ' + tS + '></td></tr>';
    h += '<tr style="background:#FFCDD2;font-weight:700;"><td colspan="4" ' + tS + '>B. Fire Piping (all systems)</td><td ' + tC + '>' + fGC + '</td><td ' + tC + '>RM</td><td ' + tR + '>' + fGH.toFixed(2) + '</td><td ' + tR + '>' + fGV.toFixed(2) + '</td><td ' + tR + ' style="font-weight:800;color:#B71C1C;font-size:0.72rem;">' + fGT.toFixed(2) + ' m</td><td ' + tS + '></td></tr>';
    h += '<tr style="background:#E8EAF6;font-weight:700;"><td colspan="4" ' + tS + '>C. Fire Pipe Fittings</td><td ' + tC + ' style="font-weight:800;color:#283593;">' + fTFA + '</td><td ' + tC + '>Nos</td><td colspan="4" ' + tS + '></td></tr>';
    h += '<tr style="background:#FFF3E0;font-weight:700;"><td colspan="4" ' + tS + '>D. Fire Valves & Accessories</td><td ' + tC + ' style="font-weight:800;color:#E65100;">' + fTV + '</td><td ' + tC + '>Nos</td><td colspan="4" ' + tS + '></td></tr>';
    h += '</tbody></table>';
    if (firePipes.length === 0 && fireSpk.length === 0)
        h += '<p style="color:#999;padding:10px;text-align:center;">No fire protection elements placed yet.</p>';
    h += '<div style="text-align:center;padding:8px;color:#999;font-size:0.58rem;border-top:1px solid #eee;margin-top:8px;">' + _boqDeveloper + '</div>';
    h += '</div></div>';
    window._lastBOQData = { type: 'Fire', systems: fSG, sprinklers: spkG, fittings: fAllFit, valves: fvG, elevRisers: fElevR, grandTotal: fGT, hazard: hz ? hz.name : '' };
    m.innerHTML = h;
    document.body.appendChild(m);
}
// ═══════════════════════════════════════════════════════════
// ═══ ELECTRICAL BOQ/SCHEDULE — Sockets, Switches, DBs ═════
// ═══════════════════════════════════════════════════════════
function showBOQ_Elec() {
    var m = document.createElement('div');
    m.id = 'boqELECpop';
    var ex = document.getElementById('boqELECpop');
    if (ex)
        ex.remove();
    m.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.35);z-index:100001;max-height:92vh;overflow:hidden;min-width:800px;max-width:960px;width:95%;';
    var thC = '#4A148C';
    var h = '<div style="background:linear-gradient(135deg,#4A148C,#7B1FA2);color:#fff;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;">';
    h += '<div><div style="font-weight:700;font-size:0.95rem;">\u26A1 Electrical \u2014 Bill of Quantities / Schedule</div>';
    h += '<div style="font-size:0.6rem;opacity:0.85;">Sockets, Switches, Distribution Boards, LV Devices</div></div>';
    h += '<button onclick="document.getElementById(\'boqELECpop\').remove()" style="background:none;border:2px solid rgba(255,255,255,0.5);color:#fff;border-radius:50%;width:28px;height:28px;cursor:pointer;font-size:1rem;">\u2715</button></div>';
    h += '<div style="padding:12px;overflow-y:auto;max-height:calc(92vh - 60px);" id="boqELECcontent">';
    h += boqHeader('\u26A1 Electrical BOQ', thC, 'boqELECcontent', 'boqELECtable', 'Elec_BOQ');
    // Gather electrical sockets
    var sockGroups = {};
    (window.EL_SOCKETS || []).forEach(function (s) {
        var db = ELEC_SOCKET_DB ? ELEC_SOCKET_DB[s.sockType] : null;
        var key = s.sockType + '|' + (s.circuit || 'General');
        if (!sockGroups[key])
            sockGroups[key] = { type: s.sockType, name: db ? db.name : s.sockType,
                amps: db ? db.amps : '-', phase: db ? db.phase : '-', watts: db ? db.watts : 0,
                circuit: s.circuit || 'General', mcb: db ? db.mcb : '-', count: 0, tags: [] };
        sockGroups[key].count++;
        sockGroups[key].tags.push(s.tag);
    });
    // Gather LV devices
    var lvGroups = {};
    (window.LV_DEVICES || []).forEach(function (d) {
        var key = d.devType + '|' + (d.system || '');
        if (!lvGroups[key])
            lvGroups[key] = { type: d.devType, name: d.name || d.devType, system: d.system || '-', count: 0 };
        lvGroups[key].count++;
    });
    // Gather DB data
    var dbList = window.DB_DATA || [];
    var totalSockets = Object.values(sockGroups).reduce(function (a, b) { return a + b.count; }, 0);
    var totalLV = Object.values(lvGroups).reduce(function (a, b) { return a + b.count; }, 0);
    var totalLoad = Object.values(sockGroups).reduce(function (a, b) { return a + b.count * b.watts; }, 0);
    // Summary cards
    h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0;">';
    h += '<div style="background:#EDE7F6;border-left:3px solid #4A148C;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">Sockets</div><div style="font-weight:700;color:#4A148C;">' + totalSockets + '</div></div>';
    h += '<div style="background:#EDE7F6;border-left:3px solid #4A148C;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">LV Devices</div><div style="font-weight:700;color:#4A148C;">' + totalLV + '</div></div>';
    h += '<div style="background:#EDE7F6;border-left:3px solid #4A148C;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">Total Load</div><div style="font-weight:700;color:#4A148C;">' + (totalLoad / 1000).toFixed(1) + ' kW</div></div>';
    h += '<div style="background:#EDE7F6;border-left:3px solid #4A148C;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">DBs</div><div style="font-weight:700;color:#4A148C;">' + dbList.length + '</div></div>';
    h += '</div>';
    // Socket Schedule Table
    h += '<div style="margin-top:8px;font-weight:700;font-size:0.8rem;color:#4A148C;">\u26A1 Socket / Outlet Schedule</div>';
    h += '<table id="boqELECtable" style="width:100%;border-collapse:collapse;font-size:0.65rem;margin-top:4px;">';
    h += '<thead><tr style="background:#4A148C;color:#fff;">';
    h += '<th style="padding:5px;border:1px solid #666;">S.No</th>';
    h += '<th style="padding:5px;border:1px solid #666;">Type</th>';
    h += '<th style="padding:5px;border:1px solid #666;">Description</th>';
    h += '<th style="padding:5px;border:1px solid #666;">Amps</th>';
    h += '<th style="padding:5px;border:1px solid #666;">Phase</th>';
    h += '<th style="padding:5px;border:1px solid #666;">Watts</th>';
    h += '<th style="padding:5px;border:1px solid #666;">MCB</th>';
    h += '<th style="padding:5px;border:1px solid #666;">Circuit</th>';
    h += '<th style="padding:5px;border:1px solid #666;">Qty</th>';
    h += '<th style="padding:5px;border:1px solid #666;">Total Load (W)</th>';
    h += '</tr></thead><tbody>';
    var sn = 0;
    Object.values(sockGroups).forEach(function (g) {
        sn++;
        var bg = sn % 2 === 0 ? '#F3E5F5' : '#fff';
        h += '<tr style="background:' + bg + ';">';
        h += '<td style="padding:4px;border:1px solid #ddd;text-align:center;">' + sn + '</td>';
        h += '<td style="padding:4px;border:1px solid #ddd;font-weight:600;">' + g.type + '</td>';
        h += '<td style="padding:4px;border:1px solid #ddd;">' + g.name + '</td>';
        h += '<td style="padding:4px;border:1px solid #ddd;text-align:center;">' + g.amps + '</td>';
        h += '<td style="padding:4px;border:1px solid #ddd;text-align:center;">' + g.phase + '</td>';
        h += '<td style="padding:4px;border:1px solid #ddd;text-align:center;">' + g.watts + '</td>';
        h += '<td style="padding:4px;border:1px solid #ddd;text-align:center;">' + g.mcb + '</td>';
        h += '<td style="padding:4px;border:1px solid #ddd;">' + g.circuit + '</td>';
        h += '<td style="padding:4px;border:1px solid #ddd;text-align:center;font-weight:700;">' + g.count + '</td>';
        h += '<td style="padding:4px;border:1px solid #ddd;text-align:center;font-weight:700;">' + (g.count * g.watts) + '</td>';
        h += '</tr>';
    });
    if (sn === 0)
        h += '<tr><td colspan="10" style="padding:12px;text-align:center;color:#999;">No electrical sockets placed on canvas</td></tr>';
    h += '<tr style="background:#4A148C;color:#fff;font-weight:700;">';
    h += '<td colspan="8" style="padding:5px;border:1px solid #666;text-align:right;">TOTALS</td>';
    h += '<td style="padding:5px;border:1px solid #666;text-align:center;">' + totalSockets + '</td>';
    h += '<td style="padding:5px;border:1px solid #666;text-align:center;">' + totalLoad + ' W (' + (totalLoad / 1000).toFixed(1) + ' kW)</td>';
    h += '</tr></tbody></table>';
    // LV Device Schedule
    if (totalLV > 0) {
        h += '<div style="margin-top:12px;font-weight:700;font-size:0.8rem;color:#455A64;">\uD83D\uDD12 LV Device Schedule</div>';
        h += '<table style="width:100%;border-collapse:collapse;font-size:0.65rem;margin-top:4px;">';
        h += '<thead><tr style="background:#455A64;color:#fff;"><th style="padding:5px;border:1px solid #666;">S.No</th><th style="padding:5px;border:1px solid #666;">Type</th><th style="padding:5px;border:1px solid #666;">Description</th><th style="padding:5px;border:1px solid #666;">System</th><th style="padding:5px;border:1px solid #666;">Qty</th></tr></thead><tbody>';
        var ln = 0;
        Object.values(lvGroups).forEach(function (g) {
            ln++;
            h += '<tr style="background:' + (ln % 2 === 0 ? '#ECEFF1' : '#fff') + ';">';
            h += '<td style="padding:4px;border:1px solid #ddd;text-align:center;">' + ln + '</td>';
            h += '<td style="padding:4px;border:1px solid #ddd;font-weight:600;">' + g.type + '</td>';
            h += '<td style="padding:4px;border:1px solid #ddd;">' + g.name + '</td>';
            h += '<td style="padding:4px;border:1px solid #ddd;">' + g.system + '</td>';
            h += '<td style="padding:4px;border:1px solid #ddd;text-align:center;font-weight:700;">' + g.count + '</td>';
            h += '</tr>';
        });
        h += '</tbody></table>';
    }
    // ═══ CABLE TRAY BOQ — Lengths, Fittings, Risers, Accessories ═══
    var ctTrays = window.EL_CTRAYS || [];
    if (ctTrays.length > 0) {
        h += '<div style="margin-top:14px;font-weight:700;font-size:0.85rem;color:#37474F;border-bottom:2px solid #37474F;padding-bottom:3px;">\u23A3 Cable Tray Schedule</div>';
        // 1. TRAY LENGTHS by size/type/service
        var ctLenGroups = {};
        var ctTotalLenM = 0;
        ctTrays.forEach(function (ct) {
            var info = CTRAY_DB[ct.rwType] || {};
            var svc = ct.service || 'GEN';
            var svcInfo = RW_SERVICES[svc] || RW_SERVICES.GEN;
            var key = ct.rwType + '|' + svc;
            if (!ctLenGroups[key])
                ctLenGroups[key] = { type: info.type || 'Perforated', w: ct.width || 200, h: info.h || 50,
                    thick: ct.thickness || 2.0, finish: ct.finish || 'HDG', svc: svc, svcName: svcInfo.name,
                    sizeName: info.name || (ct.width + 'x' + (info.h || 50)), totalLen: 0, count: 0, stdLen: info.stdLen || [2500, 3000] };
            var lenM = (ct.length || 0) / 1000;
            ctLenGroups[key].totalLen += lenM;
            ctLenGroups[key].count++;
            ctTotalLenM += lenM;
        });
        // Summary cards
        var ctFittings = _boqDetectCTFittings(ctTrays);
        var ctRisers = _boqCTElevRisers(ctTrays);
        var totalFittings = Object.values(ctFittings).reduce(function (a, f) { return a + f.count; }, 0);
        var totalRisers = Object.values(ctRisers).reduce(function (a, r) { return a + r.count; }, 0);
        var totalVertLenM = Object.values(ctRisers).reduce(function (a, r) { return a + r.totalLen; }, 0);
        var total3DLenM = ctTotalLenM + totalVertLenM; // horizontal + vertical combined
        var jboxCount = (window.EL_JBOXES || []).filter(function (j) { return j.type === 'ctray'; }).length;
        h += '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0;">';
        h += '<div style="background:#ECEFF1;border-left:3px solid #37474F;border-radius:4px;padding:5px 8px;"><div style="font-size:0.52rem;color:#666;">Segments</div><div style="font-weight:700;color:#37474F;">' + ctTrays.length + '</div></div>';
        h += '<div style="background:#ECEFF1;border-left:3px solid #37474F;border-radius:4px;padding:5px 8px;"><div style="font-size:0.52rem;color:#666;">Horiz. Length</div><div style="font-weight:700;color:#37474F;">' + ctTotalLenM.toFixed(1) + ' m</div></div>';
        h += '<div style="background:#E3F2FD;border-left:3px solid #1565C0;border-radius:4px;padding:5px 8px;"><div style="font-size:0.52rem;color:#666;">Vert. (Riser/Drop)</div><div style="font-weight:700;color:#1565C0;">' + totalVertLenM.toFixed(1) + ' m</div></div>';
        h += '<div style="background:#E8F5E9;border-left:3px solid #2E7D32;border-radius:4px;padding:5px 8px;"><div style="font-size:0.52rem;color:#666;">\u2211 3D Total Length</div><div style="font-weight:700;color:#2E7D32;">' + total3DLenM.toFixed(1) + ' m</div></div>';
        h += '<div style="background:#FFF8E1;border-left:3px solid #FF6F00;border-radius:4px;padding:5px 8px;"><div style="font-size:0.52rem;color:#666;">Fittings</div><div style="font-weight:700;color:#FF6F00;">' + totalFittings + '</div></div>';
        h += '<div style="background:#E3F2FD;border-left:3px solid #1565C0;border-radius:4px;padding:5px 8px;"><div style="font-size:0.52rem;color:#666;">Risers/Drops</div><div style="font-weight:700;color:#1565C0;">' + totalRisers + '</div></div>';
        h += '<div style="background:#ECEFF1;border-left:3px solid #455A64;border-radius:4px;padding:5px 8px;"><div style="font-size:0.52rem;color:#666;">Junction Boxes</div><div style="font-weight:700;color:#455A64;">' + jboxCount + '</div></div>';
        h += '</div>';
        // Length Table
        h += '<div style="font-weight:700;font-size:0.72rem;color:#37474F;margin-top:6px;">\u25A3 Tray Lengths (Horizontal Runs)</div>';
        h += '<table style="width:100%;border-collapse:collapse;font-size:0.6rem;margin-top:3px;">';
        h += '<thead><tr style="background:#37474F;color:#fff;">';
        h += '<th style="padding:4px;border:1px solid #555;">S.No</th><th style="padding:4px;border:1px solid #555;">Type</th>';
        h += '<th style="padding:4px;border:1px solid #555;">Size W\u00D7H</th><th style="padding:4px;border:1px solid #555;">Thick (mm)</th>';
        h += '<th style="padding:4px;border:1px solid #555;">Finish</th><th style="padding:4px;border:1px solid #555;">Service</th>';
        h += '<th style="padding:4px;border:1px solid #555;">Segments</th><th style="padding:4px;border:1px solid #555;">Total (m)</th>';
        h += '<th style="padding:4px;border:1px solid #555;">Std Len</th><th style="padding:4px;border:1px solid #555;">Pcs (Approx)</th>';
        h += '</tr></thead><tbody>';
        var csn = 0;
        Object.values(ctLenGroups).forEach(function (g) {
            csn++;
            var stdL = g.stdLen[1] || 3000; // default 3m lengths
            var pcs = Math.ceil(g.totalLen / (stdL / 1000));
            // Add couplers = pcs - g.count (each joint needs a coupler)
            var couplers = Math.max(0, pcs - 1);
            h += '<tr style="background:' + (csn % 2 === 0 ? '#ECEFF1' : '#fff') + ';">';
            h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;">' + csn + '</td>';
            h += '<td style="padding:3px;border:1px solid #ddd;font-weight:600;">' + g.type + '</td>';
            h += '<td style="padding:3px;border:1px solid #ddd;font-weight:700;">' + g.w + '\u00D7' + g.h + 'mm</td>';
            h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;">' + g.thick + '</td>';
            h += '<td style="padding:3px;border:1px solid #ddd;font-size:0.55rem;">' + g.finish + '</td>';
            var svcC = (RW_SERVICES[g.svc] || {}).col || '#333';
            h += '<td style="padding:3px;border:1px solid #ddd;color:' + svcC + ';font-weight:600;">' + g.svcName + '</td>';
            h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;">' + g.count + '</td>';
            h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;font-weight:700;">' + g.totalLen.toFixed(2) + '</td>';
            h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;font-size:0.55rem;">' + stdL + 'mm</td>';
            h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;font-weight:700;">' + pcs + '</td>';
            h += '</tr>';
        });
        h += '<tr style="background:#37474F;color:#fff;font-weight:700;">';
        h += '<td colspan="7" style="padding:4px;border:1px solid #555;text-align:right;">HORIZONTAL TOTAL</td>';
        h += '<td style="padding:4px;border:1px solid #555;text-align:center;">' + ctTotalLenM.toFixed(2) + ' m</td>';
        h += '<td colspan="2" style="padding:4px;border:1px solid #555;"></td>';
        h += '</tr>';
        if (totalVertLenM > 0) {
            h += '<tr style="background:#0D47A1;color:#fff;font-weight:700;">';
            h += '<td colspan="7" style="padding:4px;border:1px solid #555;text-align:right;">\u2195 VERTICAL (Risers + Drops)</td>';
            h += '<td style="padding:4px;border:1px solid #555;text-align:center;">' + totalVertLenM.toFixed(2) + ' m</td>';
            h += '<td colspan="2" style="padding:4px;border:1px solid #555;font-size:0.55rem;">Elev. changes</td>';
            h += '</tr>';
        }
        h += '<tr style="background:#2E7D32;color:#fff;font-weight:700;">';
        h += '<td colspan="7" style="padding:4px;border:1px solid #1B5E20;text-align:right;">\u2211 3D TOTAL (H+V)</td>';
        h += '<td style="padding:4px;border:1px solid #1B5E20;text-align:center;font-size:0.75rem;">' + total3DLenM.toFixed(2) + ' m</td>';
        h += '<td colspan="2" style="padding:4px;border:1px solid #1B5E20;"></td>';
        h += '</tr></tbody></table>';
        // 2. FITTINGS TABLE (auto-detected from junction analysis)
        if (totalFittings > 0) {
            h += '<div style="font-weight:700;font-size:0.72rem;color:#FF6F00;margin-top:10px;">\u2397 Cable Tray Fittings (Auto-Detected)</div>';
            h += '<table style="width:100%;border-collapse:collapse;font-size:0.6rem;margin-top:3px;">';
            h += '<thead><tr style="background:#E65100;color:#fff;">';
            h += '<th style="padding:4px;border:1px solid #BF360C;">S.No</th><th style="padding:4px;border:1px solid #BF360C;">Fitting Type</th>';
            h += '<th style="padding:4px;border:1px solid #BF360C;">Tray Size</th><th style="padding:4px;border:1px solid #BF360C;">Service</th>';
            h += '<th style="padding:4px;border:1px solid #BF360C;">Qty</th>';
            h += '</tr></thead><tbody>';
            var fsn = 0;
            Object.values(ctFittings).forEach(function (f) {
                fsn++;
                var svcC = (RW_SERVICES[f.svc] || {}).col || '#333';
                h += '<tr style="background:' + (fsn % 2 === 0 ? '#FFF3E0' : '#fff') + ';">';
                h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;">' + fsn + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;font-weight:700;">' + _ctFitName(f.type) + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;">' + f.size + 'mm</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;color:' + svcC + ';font-weight:600;">' + (RW_SERVICES[f.svc] || {}).name || f.svc + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;font-weight:700;">' + f.count + '</td>';
                h += '</tr>';
            });
            h += '</tbody></table>';
        }
        // 3. RISERS/DROPS TABLE (elevation changes)
        if (totalRisers > 0) {
            h += '<div style="font-weight:700;font-size:0.72rem;color:#1565C0;margin-top:10px;">\u2195 Risers / Drops (Elevation Changes)</div>';
            h += '<table style="width:100%;border-collapse:collapse;font-size:0.6rem;margin-top:3px;">';
            h += '<thead><tr style="background:#0D47A1;color:#fff;">';
            h += '<th style="padding:4px;border:1px solid #0D47A1;">S.No</th><th style="padding:4px;border:1px solid #0D47A1;">Direction</th>';
            h += '<th style="padding:4px;border:1px solid #0D47A1;">Tray Size</th><th style="padding:4px;border:1px solid #0D47A1;">Service</th>';
            h += '<th style="padding:4px;border:1px solid #0D47A1;">Count</th><th style="padding:4px;border:1px solid #0D47A1;">Total Vert. (m)</th>';
            h += '</tr></thead><tbody>';
            var rsn = 0;
            Object.values(ctRisers).forEach(function (r) {
                rsn++;
                var dirCol = r.dir === 'Riser' ? '#1565C0' : '#C62828';
                var svcC = (RW_SERVICES[r.svc] || {}).col || '#333';
                h += '<tr style="background:' + (rsn % 2 === 0 ? '#E3F2FD' : '#fff') + ';">';
                h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;">' + rsn + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;font-weight:700;color:' + dirCol + ';">' + (r.dir === 'Riser' ? '\u2191 ' : '\u2193 ') + r.dir + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;">' + r.w + '\u00D7' + r.h + 'mm</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;color:' + svcC + ';font-weight:600;">' + (RW_SERVICES[r.svc] || {}).name || r.svc + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;font-weight:700;">' + r.count + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;font-weight:700;">' + r.totalLen.toFixed(2) + '</td>';
                h += '</tr>';
            });
            h += '</tbody></table>';
        }
        // 4. ACCESSORIES TABLE (auto-calculated)
        h += '<div style="font-weight:700;font-size:0.72rem;color:#00695C;margin-top:10px;">\u2699 Accessories (Auto-Calculated)</div>';
        h += '<table style="width:100%;border-collapse:collapse;font-size:0.6rem;margin-top:3px;">';
        h += '<thead><tr style="background:#00695C;color:#fff;">';
        h += '<th style="padding:4px;border:1px solid #004D40;">S.No</th><th style="padding:4px;border:1px solid #004D40;">Item</th>';
        h += '<th style="padding:4px;border:1px solid #004D40;">Size</th><th style="padding:4px;border:1px solid #004D40;">Qty</th>';
        h += '<th style="padding:4px;border:1px solid #004D40;">Basis</th>';
        h += '</tr></thead><tbody>';
        var asn = 0;
        // Couplers — 1 per joint (length / stdLen - 1 per group)
        Object.values(ctLenGroups).forEach(function (g) {
            var stdL = (g.stdLen[1] || 3000) / 1000;
            var pcs = Math.ceil(g.totalLen / stdL);
            var couplers = Math.max(0, pcs - 1);
            if (couplers > 0) {
                asn++;
                h += '<tr style="background:' + (asn % 2 === 0 ? '#E0F2F1' : '#fff') + ';">';
                h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;">' + asn + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;font-weight:600;">Straight Coupler</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;">' + g.w + '\u00D7' + g.h + 'mm</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;font-weight:700;">' + couplers + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;font-size:0.52rem;">1 per joint (' + pcs + ' pcs - 1)</td>';
                h += '</tr>';
            }
            // Wall brackets / supports — 1 per 1.5m
            var supports = Math.ceil(g.totalLen / 1.5);
            if (supports > 0) {
                asn++;
                h += '<tr style="background:' + (asn % 2 === 0 ? '#E0F2F1' : '#fff') + ';">';
                h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;">' + asn + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;font-weight:600;">Wall/Ceiling Bracket</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;">For ' + g.w + 'mm tray</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;font-weight:700;">' + supports + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;font-size:0.52rem;">@1.5m c/c (' + g.totalLen.toFixed(1) + 'm / 1.5)</td>';
                h += '</tr>';
            }
            // Earth clamps — 1 per 10m or per coupler joint
            var earthClamps = Math.max(couplers, Math.ceil(g.totalLen / 10));
            if (earthClamps > 0) {
                asn++;
                h += '<tr style="background:' + (asn % 2 === 0 ? '#E0F2F1' : '#fff') + ';">';
                h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;">' + asn + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;font-weight:600;">Earth Clamp (Flat)</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;">' + g.w + 'mm tray</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;font-weight:700;">' + earthClamps + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;font-size:0.52rem;">1 per joint + 1 per 10m</td>';
                h += '</tr>';
            }
        });
        // Tray covers — optional, same length as trays
        asn++;
        h += '<tr style="background:' + (asn % 2 === 0 ? '#E0F2F1' : '#fff') + ';">';
        h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;">' + asn + '</td>';
        h += '<td style="padding:3px;border:1px solid #ddd;font-weight:600;">Tray Cover (if specified)</td>';
        h += '<td style="padding:3px;border:1px solid #ddd;">All sizes</td>';
        h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;font-weight:700;">' + ctTotalLenM.toFixed(1) + ' m</td>';
        h += '<td style="padding:3px;border:1px solid #ddd;font-size:0.52rem;">Full length — confirm requirement</td>';
        h += '</tr>';
        // Threaded rods for ceiling mount
        var totalSupports = 0;
        Object.values(ctLenGroups).forEach(function (g) { totalSupports += Math.ceil(g.totalLen / 1.5); });
        asn++;
        h += '<tr style="background:' + (asn % 2 === 0 ? '#E0F2F1' : '#fff') + ';">';
        h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;">' + asn + '</td>';
        h += '<td style="padding:3px;border:1px solid #ddd;font-weight:600;">Threaded Rod + Nuts (M10/M12)</td>';
        h += '<td style="padding:3px;border:1px solid #ddd;">Per support point</td>';
        h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;font-weight:700;">' + totalSupports + ' sets</td>';
        h += '<td style="padding:3px;border:1px solid #ddd;font-size:0.52rem;">1 set per bracket, 2 rods per set</td>';
        h += '</tr>';
        h += '</tbody></table>';
        // Junction boxes summary — grouped by type with count
        if (jboxCount > 0) {
            h += '<div style="font-weight:700;font-size:0.72rem;color:#455A64;margin-top:10px;">\u254B Junction Boxes / Connectors</div>';
            // Group by juncType and size
            var jbGroups = {};
            (window.EL_JBOXES || []).filter(function (j) { return j.type === 'ctray'; }).forEach(function (jb) {
                var jt = jb.juncType || 'Auto';
                var sz = jb.width + '\u00D7' + (jb.trayHeight || jb.height || 50);
                var key = jt + '|' + sz;
                if (!jbGroups[key])
                    jbGroups[key] = { juncType: jt, size: sz, finish: jb.finish || 'HDG', count: 0, tags: [], elevs: [] };
                jbGroups[key].count++;
                jbGroups[key].tags.push(jb.tag);
                if (jb.elev)
                    jbGroups[key].elevs.push(jb.elev);
            });
            h += '<table style="width:100%;border-collapse:collapse;font-size:0.6rem;margin-top:3px;">';
            h += '<thead><tr style="background:#455A64;color:#fff;">';
            h += '<th style="padding:4px;border:1px solid #37474F;">S.No</th>';
            h += '<th style="padding:4px;border:1px solid #37474F;">Junction Type</th>';
            h += '<th style="padding:4px;border:1px solid #37474F;">Tray Size W\u00D7H</th>';
            h += '<th style="padding:4px;border:1px solid #37474F;">Finish</th>';
            h += '<th style="padding:4px;border:1px solid #37474F;">Qty</th>';
            h += '<th style="padding:4px;border:1px solid #37474F;">Tags</th>';
            h += '<th style="padding:4px;border:1px solid #37474F;">Elevations</th>';
            h += '</tr></thead><tbody>';
            var jbSn = 0;
            var jbTotalQty = 0;
            Object.values(jbGroups).forEach(function (g) {
                jbSn++;
                jbTotalQty += g.count;
                var jtCol = g.juncType.indexOf('4-Way') >= 0 ? '#D50000' : g.juncType.indexOf('3-Way') >= 0 ? '#E65100' : g.juncType.indexOf('Bend') >= 0 || g.juncType.indexOf('Elbow') >= 0 ? '#1565C0' : '#37474F';
                var jtIcon = g.juncType.indexOf('4-Way') >= 0 ? '\u254B' : g.juncType.indexOf('3-Way') >= 0 ? '\u2524' : g.juncType.indexOf('Elbow') >= 0 ? '\u2518' : g.juncType.indexOf('Straight') >= 0 ? '\u2550' : '\u25A3';
                h += '<tr style="background:' + (jbSn % 2 === 0 ? '#ECEFF1' : '#fff') + ';">';
                h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;">' + jbSn + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;font-weight:700;color:' + jtCol + ';">' + jtIcon + ' ' + g.juncType + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;font-weight:600;">' + g.size + 'mm</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;font-size:0.55rem;">' + g.finish + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;font-weight:700;font-size:0.75rem;">' + g.count + '</td>';
                h += '<td style="padding:3px;border:1px solid #ddd;font-size:0.5rem;color:#666;">' + g.tags.join(', ') + '</td>';
                var elevStr = g.elevs.length > 0 ? ([...new Set(g.elevs)].sort(function (a, b) { return a - b; }).join(', ')) + 'mm' : '—';
                h += '<td style="padding:3px;border:1px solid #ddd;font-size:0.5rem;">' + elevStr + '</td>';
                h += '</tr>';
            });
            h += '<tr style="background:#455A64;color:#fff;font-weight:700;">';
            h += '<td colspan="4" style="padding:4px;border:1px solid #37474F;text-align:right;">TOTAL JUNCTIONS</td>';
            h += '<td style="padding:4px;border:1px solid #37474F;text-align:center;font-size:0.8rem;">' + jbTotalQty + '</td>';
            h += '<td colspan="2" style="padding:4px;border:1px solid #37474F;"></td>';
            h += '</tr></tbody></table>';
        }
    } // end cable tray BOQ
    // ═══ CEILING TRUNKING BOQ ═══
    if (EL_CEILTRUNKS.length > 0) {
        h += '<div style="margin-top:16px;border-top:3px solid #0277BD;padding-top:10px">';
        h += '<h3 style="color:#0277BD;margin:0 0 8px;font-size:0.95rem">\uD83D\uDD32 Ceiling Trunking — Lengths, Fittings & Accessories</h3>';
        // Detect fittings
        var tkJBs = (EL_JBOXES || []).filter(function (j) { return j.type === 'ceiltrunk'; });
        var tkFit = {};
        var tkRis = {};
        // Build junction map for fittings
        var tkJMap = {};
        EL_CEILTRUNKS.forEach(function (tk) {
            [{ x: tk.start.x, y: tk.start.y }, { x: tk.end.x, y: tk.end.y }].forEach(function (pt) {
                var key = Math.round(pt.x / 10) + '_' + Math.round(pt.y / 10);
                if (!tkJMap[key])
                    tkJMap[key] = { segs: [], elevs: [], svcs: [] };
                if (tkJMap[key].segs.indexOf(tk) < 0)
                    tkJMap[key].segs.push(tk);
                tkJMap[key].elevs.push(tk.elev || 0);
                if (tkJMap[key].svcs.indexOf(tk.service) < 0)
                    tkJMap[key].svcs.push(tk.service);
            });
        });
        Object.values(tkJMap).forEach(function (j) {
            var cnt = j.segs.length;
            if (cnt < 2)
                return;
            var w = Math.max.apply(null, j.segs.map(function (s) { return s.width || 150; }));
            var svc = j.svcs[0] || 'GEN';
            // Angle-based fitting detection
            if (cnt === 2) {
                var a0 = j.segs[0]._angle || 0, a1 = j.segs[1]._angle || 0;
                var diff = Math.abs(a0 - a1);
                if (diff > Math.PI)
                    diff = 2 * Math.PI - diff;
                var deg = Math.round(diff * 180 / Math.PI);
                if (deg > 60 && deg < 120) {
                    var fk = 'bend_90|' + w + '|' + svc;
                    if (!tkFit[fk])
                        tkFit[fk] = { type: 'bend_90', size: w, svc: svc, count: 0 };
                    tkFit[fk].count++;
                }
                else if (deg > 25 && deg <= 60) {
                    var fk2 = 'bend_45|' + w + '|' + svc;
                    if (!tkFit[fk2])
                        tkFit[fk2] = { type: 'bend_45', size: w, svc: svc, count: 0 };
                    tkFit[fk2].count++;
                }
                else if (deg > 120 && deg < 170) {
                    var fk3 = 'bend_' + deg + '|' + w + '|' + svc;
                    if (!tkFit[fk3])
                        tkFit[fk3] = { type: 'bend_' + deg, size: w, svc: svc, count: 0 };
                    tkFit[fk3].count++;
                }
            }
            else if (cnt === 3) {
                var fk4 = 'tee|' + w + '|' + svc;
                if (!tkFit[fk4])
                    tkFit[fk4] = { type: 'tee', size: w, svc: svc, count: 0 };
                tkFit[fk4].count++;
            }
            else if (cnt >= 4) {
                var fk5 = 'cross|' + w + '|' + svc;
                if (!tkFit[fk5])
                    tkFit[fk5] = { type: 'cross', size: w, svc: svc, count: 0 };
                tkFit[fk5].count++;
            }
            // Elevation change = vertical bends
            var uniqE = [...new Set(j.elevs)];
            if (uniqE.length > 1) {
                var vk = 'vert_bend_90|' + w + '|' + svc;
                if (!tkFit[vk])
                    tkFit[vk] = { type: 'vert_bend_90', size: w, svc: svc, count: 0 };
                tkFit[vk].count += 2;
            }
        });
        // Risers/drops
        EL_CEILTRUNKS.forEach(function (tk) {
            if (!tk._elevTransition)
                return;
            var et = tk._elevTransition;
            var info = CEIL_TRUNK_DB[tk.trunkType] || { w: 150, h: 50 };
            var dir = et.dir === 'up' ? 'Riser' : 'Drop';
            var svc = tk.service || 'GEN';
            var rk = dir + '|' + info.w + '|' + svc;
            if (!tkRis[rk])
                tkRis[rk] = { dir: dir, w: info.w, h: info.h || 50, svc: svc, count: 0, totalLen: 0 };
            tkRis[rk].count++;
            tkRis[rk].totalLen += et.diff / 1000;
        });
        // Lengths by service + size
        var tkLG = {};
        var tkTotLen = 0;
        EL_CEILTRUNKS.forEach(function (tk) {
            var info = CEIL_TRUNK_DB[tk.trunkType] || { w: 150, h: 50 };
            var svc = tk.service || 'GEN';
            var key = tk.trunkType + '|' + svc;
            if (!tkLG[key])
                tkLG[key] = { type: tk.trunkType, w: info.w, h: info.h || 50, thick: tk.thickness || '1.6/1.2', finish: tk.finish || 'HDG', svc: svc, totalLen: 0, count: 0, stdLen: info.stdLen || [2500, 3000] };
            tkLG[key].totalLen += (tk.length || 0) / 1000;
            tkLG[key].count++;
            tkTotLen += (tk.length || 0) / 1000;
        });
        var tkVertLen = Object.values(tkRis).reduce(function (a, r) { return a + r.totalLen; }, 0);
        var tk3D = tkTotLen + tkVertLen;
        var tkFitTot = Object.values(tkFit).reduce(function (a, f) { return a + f.count; }, 0);
        // Summary cards
        h += '<div style="display:flex;gap:4px;flex-wrap:wrap;margin:6px 0;font-size:0.6rem">';
        h += '<span style="background:#E3F2FD;padding:3px 8px;border-radius:3px;border-left:3px solid #0277BD"><b>' + EL_CEILTRUNKS.length + '</b> Segs</span>';
        h += '<span style="background:#E0E0E0;padding:3px 8px;border-radius:3px;border-left:3px solid #616161"><b>' + tkTotLen.toFixed(1) + 'm</b> Horiz</span>';
        h += '<span style="background:#E3F2FD;padding:3px 8px;border-radius:3px;border-left:3px solid #0D47A1"><b>' + tkVertLen.toFixed(1) + 'm</b> Vert</span>';
        h += '<span style="background:#E8F5E9;padding:3px 8px;border-radius:3px;border-left:3px solid #2E7D32"><b>' + tk3D.toFixed(1) + 'm</b> 3D Total</span>';
        h += '<span style="background:#FFF3E0;padding:3px 8px;border-radius:3px;border-left:3px solid #E65100"><b>' + tkFitTot + '</b> Fittings</span>';
        h += '<span style="background:#F3E5F5;padding:3px 8px;border-radius:3px;border-left:3px solid #6A1B9A"><b>' + tkJBs.length + '</b> Junctions</span>';
        h += '</div>';
        // By-service breakdown
        var _tkSvcGroups = {};
        EL_CEILTRUNKS.forEach(function (tk) { var svc = tk.service || 'GEN'; if (!_tkSvcGroups[svc])
            _tkSvcGroups[svc] = []; _tkSvcGroups[svc].push(tk); });
        Object.keys(_tkSvcGroups).forEach(function (svcKey) {
            var segs = _tkSvcGroups[svcKey];
            var svcInfo = TRUNK_SERVICES[svcKey] || TRUNK_SERVICES.GEN;
            var svcLen = segs.reduce(function (a, s) { return a + (s.length || 0) / 1000; }, 0);
            h += '<div style="margin:6px 0;padding:6px 8px;background:' + svcInfo.fill + ';border-left:4px solid ' + svcInfo.col + ';border-radius:4px">';
            h += '<div style="font-weight:700;font-size:0.72rem;color:' + svcInfo.col + '">' + svcInfo.name + ' (' + svcInfo.abbr + ') — ' + segs.length + ' segs, ' + svcLen.toFixed(2) + 'm</div>';
            h += '</div>';
        });
        // Length table
        h += '<table style="width:100%;border-collapse:collapse;font-size:0.62rem;margin-top:6px"><thead><tr style="background:#0277BD;color:#fff">';
        h += '<th style="padding:4px;border:1px solid #01579B">S.No</th><th style="border:1px solid #01579B">Service</th><th style="border:1px solid #01579B">Size W\u00D7H</th>';
        h += '<th style="border:1px solid #01579B">Base/Cover</th><th style="border:1px solid #01579B">Finish</th>';
        h += '<th style="border:1px solid #01579B">Segs</th><th style="border:1px solid #01579B">Len(m)</th>';
        h += '<th style="border:1px solid #01579B">Std</th><th style="border:1px solid #01579B">Pcs</th></tr></thead><tbody>';
        var tsn = 0;
        Object.values(tkLG).forEach(function (g) {
            tsn++;
            var stdL = (g.stdLen[1] || 3000) / 1000;
            var pcs = Math.ceil(g.totalLen / stdL);
            var svcC = (TRUNK_SERVICES[g.svc] || {}).col || '#333';
            h += '<tr style="border-bottom:1px solid #ddd"><td style="padding:2px 4px">' + tsn + '</td>';
            h += '<td style="color:' + svcC + ';font-weight:600">' + (TRUNK_SERVICES[g.svc] || {}).abbr || g.svc + '</td>';
            h += '<td style="font-weight:700">' + g.w + '\u00D7' + g.h + '</td><td style="text-align:center">' + g.thick + '</td>';
            h += '<td>' + g.finish + '</td><td style="text-align:center">' + g.count + '</td>';
            h += '<td style="text-align:center;font-weight:700">' + g.totalLen.toFixed(2) + '</td>';
            h += '<td style="text-align:center">' + g.stdLen[1] + '</td><td style="text-align:center;font-weight:700">' + pcs + '</td></tr>';
        });
        h += '<tr style="background:#0277BD;color:#fff;font-weight:700"><td colspan="6" style="padding:3px;text-align:right">HORIZ</td><td style="text-align:center">' + tkTotLen.toFixed(2) + '</td><td colspan="2"></td></tr>';
        if (tkVertLen > 0)
            h += '<tr style="background:#0D47A1;color:#fff;font-weight:700"><td colspan="6" style="padding:3px;text-align:right">\u2195 VERT</td><td style="text-align:center">' + tkVertLen.toFixed(2) + '</td><td colspan="2">Risers+Drops</td></tr>';
        h += '<tr style="background:#2E7D32;color:#fff;font-weight:700"><td colspan="6" style="padding:3px;text-align:right">\u2211 3D TOTAL (H+V)</td><td style="text-align:center;font-size:0.75rem">' + tk3D.toFixed(2) + '</td><td colspan="2"></td></tr>';
        h += '</tbody></table>';
        // Fittings
        if (tkFitTot > 0) {
            h += '<h4 style="color:#E65100;font-size:0.72rem;margin:8px 0 3px">\u2397 Fittings (Auto-Detected)</h4>';
            h += '<table style="width:100%;border-collapse:collapse;font-size:0.62rem"><thead><tr style="background:#E65100;color:#fff">';
            h += '<th style="padding:3px;border:1px solid #BF360C">S.No</th><th style="border:1px solid #BF360C">Fitting</th><th style="border:1px solid #BF360C">Size</th><th style="border:1px solid #BF360C">Service</th><th style="border:1px solid #BF360C">Qty</th></tr></thead><tbody>';
            var tfsn = 0;
            Object.values(tkFit).forEach(function (f) {
                tfsn++;
                var svcC = (TRUNK_SERVICES[f.svc] || {}).col || '#333';
                var fname = f.type.replace('bend_90', '90\u00B0 Bend').replace('bend_45', '45\u00B0 Bend').replace('tee', 'Tee (3-Way)').replace('cross', 'Cross (4-Way)').replace('vert_bend_90', '90\u00B0 Vertical Bend (Riser/Drop)');
                h += '<tr style="border-bottom:1px solid #ddd"><td style="padding:2px 4px">' + tfsn + '</td>';
                h += '<td style="font-weight:700">' + fname + '</td><td>' + f.size + 'mm</td>';
                h += '<td style="color:' + svcC + ';font-weight:600">' + (TRUNK_SERVICES[f.svc] || {}).abbr || f.svc + '</td>';
                h += '<td style="text-align:center;font-weight:700">' + f.count + '</td></tr>';
            });
            h += '</tbody></table>';
        }
        // Risers/drops
        if (Object.keys(tkRis).length > 0) {
            h += '<h4 style="color:#0D47A1;font-size:0.72rem;margin:8px 0 3px">\u2195 Risers / Drops</h4>';
            h += '<table style="width:100%;border-collapse:collapse;font-size:0.62rem"><thead><tr style="background:#0D47A1;color:#fff">';
            h += '<th style="padding:3px">S.No</th><th>Direction</th><th>Size</th><th>Service</th><th>Count</th><th>Vert Len(m)</th></tr></thead><tbody>';
            var trsn = 0;
            Object.values(tkRis).forEach(function (r) {
                trsn++;
                var svcC = (TRUNK_SERVICES[r.svc] || {}).col || '#333';
                h += '<tr><td style="padding:2px 4px">' + trsn + '</td><td style="font-weight:700;color:' + (r.dir === 'Riser' ? '#1565C0' : '#C62828') + '">' + (r.dir === 'Riser' ? '\u2191' : '\u2193') + ' ' + r.dir + '</td>';
                h += '<td>' + r.w + '\u00D7' + r.h + 'mm</td><td style="color:' + svcC + ';font-weight:600">' + (TRUNK_SERVICES[r.svc] || {}).abbr || r.svc + '</td>';
                h += '<td style="text-align:center;font-weight:700">' + r.count + '</td><td style="text-align:center;font-weight:700">' + r.totalLen.toFixed(2) + '</td></tr>';
            });
            h += '</tbody></table>';
        }
        // Accessories
        h += '<h4 style="color:#00695C;font-size:0.72rem;margin:8px 0 3px">\u2699 Accessories (Auto-Calculated)</h4>';
        h += '<table style="width:100%;border-collapse:collapse;font-size:0.62rem"><thead><tr style="background:#00695C;color:#fff">';
        h += '<th style="padding:3px">S.No</th><th>Item</th><th>Ref</th><th>Qty</th><th>Basis</th></tr></thead><tbody>';
        var tasn = 0;
        Object.values(tkLG).forEach(function (g) {
            var stdL = (g.stdLen[1] || 3000) / 1000;
            var pcs = Math.ceil(g.totalLen / stdL);
            var couplers = Math.max(0, pcs - 1);
            if (couplers > 0) {
                tasn++;
                h += '<tr><td>' + tasn + '</td><td style="font-weight:600">Straight Coupler</td><td>' + g.w + '\u00D7' + g.h + '</td><td style="text-align:center;font-weight:700">' + couplers + '</td><td style="font-size:0.55rem">1/joint</td></tr>';
            }
            var supports = Math.ceil(g.totalLen / 1.5);
            if (supports > 0) {
                tasn++;
                h += '<tr><td>' + tasn + '</td><td style="font-weight:600">Ceiling Bracket/Support</td><td>' + g.w + 'mm</td><td style="text-align:center;font-weight:700">' + supports + '</td><td style="font-size:0.55rem">@1.5m c/c</td></tr>';
            }
            var covers = pcs;
            if (covers > 0) {
                tasn++;
                h += '<tr><td>' + tasn + '</td><td style="font-weight:600">Cover (Joggled)</td><td>' + g.w + '\u00D7' + g.stdLen[1] + 'mm</td><td style="text-align:center;font-weight:700">' + covers + '</td><td style="font-size:0.55rem">1/tray length</td></tr>';
            }
        });
        var tkTotSup = 0;
        Object.values(tkLG).forEach(function (g) { tkTotSup += Math.ceil(g.totalLen / 1.5); });
        tasn++;
        h += '<tr><td>' + tasn + '</td><td style="font-weight:600">Threaded Rod + Nuts M8</td><td>Per bracket</td><td style="text-align:center;font-weight:700">' + tkTotSup + ' sets</td><td style="font-size:0.55rem">2 rods/set</td></tr>';
        tasn++;
        h += '<tr><td>' + tasn + '</td><td style="font-weight:600">Earth Continuity Bond</td><td>All sizes</td><td style="text-align:center;font-weight:700">' + Math.ceil(tkTotLen / 10) + '</td><td style="font-size:0.55rem">1 per 10m</td></tr>';
        h += '</tbody></table>';
        // Junction summary
        if (tkJBs.length > 0) {
            h += '<h4 style="color:#455A64;font-size:0.72rem;margin:8px 0 3px">\u254B Junctions (' + tkJBs.length + ')</h4>';
            h += '<table style="width:100%;border-collapse:collapse;font-size:0.62rem"><thead><tr style="background:#455A64;color:#fff">';
            h += '<th style="padding:3px">S.No</th><th>Type</th><th>Size</th><th>Qty</th></tr></thead><tbody>';
            var _tkJBGrp = {};
            tkJBs.forEach(function (jb) { var k = (jb.juncType || 'Auto') + '|' + jb.width; if (!_tkJBGrp[k])
                _tkJBGrp[k] = { type: jb.juncType || 'Auto', w: jb.width, h: jb.trayHeight || 50, count: 0 }; _tkJBGrp[k].count++; });
            var tjsn = 0;
            Object.values(_tkJBGrp).forEach(function (g) {
                tjsn++;
                h += '<tr><td style="padding:2px 4px">' + tjsn + '</td><td style="font-weight:700">' + g.type + '</td><td>' + g.w + '\u00D7' + g.h + 'mm</td><td style="text-align:center;font-weight:700">' + g.count + '</td></tr>';
            });
            h += '</tbody></table>';
        }
        h += '</div>';
    } // end ceiling trunking BOQ
    h += '</div>';
    m.innerHTML = h;
    document.body.appendChild(m);
}
// ═══════════════════════════════════════════════════════════
// ═══ 4. HELP MENU — In-App Tabbed Help + PDF Export ═══════
// ═══════════════════════════════════════════════════════════
var _helpTabs = [
    { id: 'helpHow', label: '🏠 How to Use', color: '#1565C0' },
    { id: 'helpEdit', label: '✏ Edit Commands', color: '#4A148C' },
    { id: 'helpNav', label: '🖱 Select & Navigate', color: '#00695C' },
    { id: 'helpHVAC', label: '🌀 HVAC', color: '#1565C0' },
    { id: 'helpElec', label: '⚡ Electrical', color: '#FF6F00' },
    { id: 'helpPlmb', label: '🔧 Plumbing', color: '#00838F' },
    { id: 'helpFire', label: '🔥 Fire', color: '#D50000' },
    { id: 'helpLV', label: '📡 LV/ELV', color: '#00695C' },
    { id: 'helpArch', label: '🏛 Architecture', color: '#795548' },
    { id: 'helpKeys', label: '⌨ Shortcuts', color: '#E65100' },
    { id: 'helpAlign', label: '📐 Alignment', color: '#2E7D32' }
];
function _helpRow(c) { return '<tr><td style="padding:4px 6px;font-weight:600;white-space:nowrap;">' + c[0] + '</td><td style="padding:4px 6px;">' + c[1] + '</td><td style="padding:4px 6px;">' + c[2] + '</td><td style="padding:4px 6px;font-size:0.6rem;">' + c[3] + '</td></tr>'; }
function _helpTH(cols, color) { return '<table style="width:100%;border-collapse:collapse;font-size:0.68rem;margin:6px 0;"><thead><tr style="background:' + (color || '#4A148C') + ';color:#fff;">' + cols.map(function (c) { return '<th style="padding:4px 6px;text-align:left;">' + c + '</th>'; }).join('') + '</tr></thead><tbody>'; }
function showHelpMenu() {
    var old = document.getElementById('helpMenuPop');
    if (old)
        old.remove();
    var m = document.createElement('div');
    m.id = 'helpMenuPop';
    m.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);z-index:100002;max-height:92vh;overflow:hidden;width:96%;max-width:980px;';
    var h = '<div style="background:linear-gradient(135deg,#6A1B9A,#4A148C);color:#fff;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;">';
    h += '<div><div style="font-weight:700;font-size:1rem;">📖 ' + _boqCompany + ' — Help & Commands</div>';
    h += '<div style="font-size:0.6rem;opacity:0.9;">HVAC / Electrical / Plumbing / Fire / LV-ELV / Architecture | V9.22 Build 42</div></div>';
    h += '<div style="display:flex;gap:4px;">';
    h += '<button onclick="showEditCommandsPDF()" style="padding:4px 10px;background:#D50000;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.6rem;font-weight:700;">📄 Export PDF</button>';
    h += '<button onclick="document.getElementById(\'helpMenuPop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:4px 12px;border-radius:4px;cursor:pointer;font-weight:700;">✕</button></div></div>';
    h += '<div style="display:flex;gap:2px;padding:5px 8px;background:#f0f0f0;overflow-x:auto;flex-wrap:nowrap;">';
    _helpTabs.forEach(function (t, i) {
        h += '<button onclick="document.querySelectorAll(\'.helpTabC\').forEach(function(el){el.style.display=\'none\'});document.getElementById(\'' + t.id + '\').style.display=\'block\';this.parentNode.querySelectorAll(\'button\').forEach(function(b){b.style.background=\'#eee\';b.style.color=\'#333\'});this.style.background=\'' + t.color + '\';this.style.color=\'#fff\';" style="padding:4px 8px;border:none;border-radius:4px;cursor:pointer;font-size:0.58rem;font-weight:600;font-family:Outfit;white-space:nowrap;' + (i === 0 ? 'background:' + t.color + ';color:#fff' : 'background:#eee;color:#333') + '">' + t.label + '</button>';
    });
    h += '</div><div style="padding:12px 16px;overflow-y:auto;max-height:calc(92vh - 100px);">';
    // ═══ TAB 0: HOW TO USE ═══
    h += '<div id="helpHow" class="helpTabC">';
    h += '<h3 style="color:#1565C0;font-size:0.9rem;margin:4px 0 8px;border-bottom:2px solid #1565C0;padding-bottom:4px;">🏠 How to Use This Design Tool</h3>';
    h += '<div style="background:#E3F2FD;border-radius:8px;padding:12px;margin:8px 0;border-left:4px solid #1565C0;">';
    h += '<h4 style="color:#1565C0;font-size:0.8rem;margin-bottom:6px;">Quick Start Guide</h4>';
    h += '<ol style="font-size:0.7rem;line-height:1.8;padding-left:18px;">';
    h += '<li><strong>Set Scale:</strong> Click 📐 Scale → Draw a known dimension → Enter actual length</li>';
    h += '<li><strong>Select System:</strong> Choose HVAC duct type or Plumbing pipe system or Fire pipe</li>';
    h += '<li><strong>Draw:</strong> Click start → Click end to draw ducts/pipes</li>';
    h += '<li><strong>Add Fittings:</strong> Select fitting (Elbow/Tee/etc.) → Click on duct/pipe</li>';
    h += '<li><strong>Edit:</strong> Use commands from this Help menu — Align, Trim, Offset, Mirror, Move, Rotate</li>';
    h += '<li><strong>Generate BOQ:</strong> Click 🌀HVAC / 🔧PLMB / 🔥FIRE buttons → Export PDF or Excel</li></ol></div>';
    h += '<div style="background:#F3E5F5;border-radius:8px;padding:12px;margin:8px 0;border-left:4px solid #6A1B9A;">';
    h += '<h4 style="color:#6A1B9A;font-size:0.8rem;margin-bottom:6px;">📖 How to Use This Help Menu</h4>';
    h += '<p style="font-size:0.7rem;line-height:1.7;">Click the <strong>📖 Help</strong> button in the toolbar anytime to open this menu. Use the tabs above to navigate:</p>';
    h += '<ul style="font-size:0.68rem;line-height:1.8;padding-left:18px;margin-top:4px;">';
    h += '<li><strong>✏ Edit Commands</strong> — All drawing edit operations: Align, Trim, Extend, Offset, Mirror, Rotate Free</li>';
    h += '<li><strong>🖱 Select & Navigate</strong> — Selection, zoom, pan, grid, measure, area, array copy</li>';
    h += '<li><strong>🌀 HVAC</strong> — Ducts, VAV, dampers, flex connect, AHU plenum, flat oval, equipment SA/RA</li>';
    h += '<li><strong>⚡ Electrical</strong> — Sockets, DB panels, circuits, auto-loop, lights, raceways, conduits, cable trays</li>';
    h += '<li><strong>🔧 Plumbing</strong> — Pipe drawing, fixture placement, valve insertion, riser tools</li>';
    h += '<li><strong>🔥 Fire</strong> — Sprinkler placement, editing, connecting, auto-placement, hazard</li>';
    h += '<li><strong>📡 LV/ELV</strong> — FAS, CCTV, access control, PA, WiFi, BMS, gas suppression, VESDA</li>';
    h += '<li><strong>🏛 Architecture</strong> — Walls, partitions, doors, windows, stairs, ceilings, roofs, finishes</li>';
    h += '<li><strong>⌨ Shortcuts</strong> — All keyboard shortcuts at a glance</li>';
    h += '<li><strong>📐 Alignment</strong> — Revit-style alignment guide system explanation</li></ul>';
    h += '<p style="font-size:0.68rem;margin-top:6px;">Click <strong>📄 Export PDF</strong> (top right) to generate a printable reference document.</p></div>';
    h += '<div style="background:#E8F5E9;border-radius:8px;padding:12px;margin:8px 0;border-left:4px solid #2E7D32;">';
    h += '<h4 style="color:#2E7D32;font-size:0.8rem;margin-bottom:6px;">💡 Tips for Efficient Work</h4>';
    h += '<ul style="font-size:0.68rem;line-height:1.8;padding-left:18px;">';
    h += '<li><strong>Box Select</strong> (drag on empty area) to select multiple — status bar shows breakdown</li>';
    h += '<li>Press <strong>M</strong> after selecting to Move — alignment guides auto-snap</li>';
    h += '<li>Press <strong>R</strong> to Rotate any fitting, sprinkler, or valve by 90°</li>';
    h += '<li><strong>Right-click</strong> on any element for context menu with all operations</li>';
    h += '<li><strong>Array Copy</strong> (right-click → 📐) for equally-spaced copies — great for sprinkler rows</li>';
    h += '<li><strong>Ctrl+Z</strong> (50 levels) to undo any mistake</li>';
    h += '<li><strong>Double-click</strong> a duct to edit size — apply to all same-sized ducts option</li>';
    h += '<li>Fire: Use <strong>🔥 Auto-Place</strong> (right-click area) for code-compliant auto placement</li>';
    h += '<li>Check <strong>BOQ</strong> after placing elements — export PDF for documentation</li></ul></div>';
    h += '<div style="background:#FFF8E1;border-radius:8px;padding:12px;margin:8px 0;border-left:4px solid #F57F17;">';
    h += '<h4 style="color:#F57F17;font-size:0.8rem;margin-bottom:6px;">⚠ Important Notes</h4>';
    h += '<ul style="font-size:0.68rem;line-height:1.8;padding-left:18px;">';
    h += '<li>Sprinklers do NOT auto-connect — use <strong>🔗 Connect</strong> or right-click → Connect</li>';
    h += '<li>Save work regularly using <strong>💾 Save Project</strong></li>';
    h += '<li>Set correct <strong>Scale</strong> before drawing — all dimensions depend on it</li>';
    h += '<li>Fire hazard classification affects sprinkler coverage — set before auto-placement</li></ul></div></div>';
    // ═══ TAB 1: EDIT COMMANDS ═══
    h += '<div id="helpEdit" class="helpTabC" style="display:none;">';
    h += '<h3 style="color:#4A148C;font-size:0.9rem;margin:4px 0 8px;border-bottom:2px solid #4A148C;padding-bottom:4px;">✏ Drawing Edit Commands</h3>';
    h += _helpTH(['Command', 'Shortcut / Access', 'How to Use', 'Description'], '#4A148C');
    [['Align', 'Toolbar → Align', 'Click 1st → Click 2nd to align', 'Aligns centerline along X or Y'], ['Trim Corner', 'Toolbar → Trim Corner', 'Click 1st duct → 2nd duct', 'Auto-connect at intersection'], ['Trim', 'Toolbar → Trim', 'Click boundary → Click duct', 'Trims at intersection'], ['Extend', 'Toolbar → Extend', 'Click boundary → Click duct', 'Extends to boundary'], ['Offset', 'Toolbar → Offset', 'Click duct → Click side', 'Parallel copy at distance'], ['Mirror', 'Toolbar → Mirror', 'Click 2 axis points', 'Mirrored copy across axis'], ['Rotate Free', 'Toolbar → Rotate', 'Click → Enter angle 0-360°', 'Custom angle rotation'], ['Move', '<b>M</b> key / Right-click', 'Select → M → Start → End', 'Moves with alignment guides'], ['Rotate 90°', '<b>R</b> key', 'Select → R', '90° CW rotation'], ['Copy', '<b>Ctrl+C</b>', 'Select → Ctrl+C', 'Copy to clipboard'], ['Paste', '<b>Ctrl+V</b>', 'Ctrl+V → Click', 'Paste with alignment'], ['Delete', '<b>Del</b>', 'Select → Del', 'Remove permanently'], ['Undo', '<b>Ctrl+Z</b>', 'Press', 'Revert (50 levels)'], ['Redo', '<b>Ctrl+Y</b>', 'Press', 'Re-apply undone']].forEach(function (c) { h += _helpRow(c); });
    h += '</tbody></table></div>';
    // ═══ TAB 2: SELECT & NAVIGATE ═══
    h += '<div id="helpNav" class="helpTabC" style="display:none;">';
    h += '<h3 style="color:#00695C;font-size:0.9rem;margin:4px 0 8px;border-bottom:2px solid #00695C;padding-bottom:4px;">🖱 Selection & Navigation</h3>';
    h += _helpTH(['Action', 'Shortcut', 'How to Use', 'Description'], '#00695C');
    [['Select', 'Click', 'Click element', 'Selects single duct/pipe/sprinkler/valve'], ['Box Select', 'Drag', 'Drag rectangle', 'Multi-select with breakdown count'], ['Pan', 'Space+Drag', 'Hold Space, drag', 'Scroll canvas'], ['Zoom In/Out', '+/- or Scroll', 'Keys or wheel', 'Zoom at center'], ['Zoom Fit', 'F key', 'Press F', 'Fit all to view'], ['Grid', 'G key', 'Toggle', 'Grid + snap'], ['Erase', '🧹 button', 'Click items', 'One-by-one removal'], ['Measure', '📏 button', 'Click 2 points', 'Distance in mm'], ['Area', '▭ / ⬠ buttons', 'Rect or Poly', 'Named area with m²'], ['Array Copy', 'Right-click → 📐', 'Count + spacing + angle', 'Equally-spaced copies']].forEach(function (c) { h += _helpRow(c); });
    h += '</tbody></table></div>';
    // ═══ TAB 3: HVAC ═══
    h += '<div id="helpHVAC" class="helpTabC" style="display:none;">';
    h += '<h3 style="color:#1565C0;font-size:0.9rem;margin:4px 0 8px;border-bottom:2px solid #1565C0;padding-bottom:4px;">🌀 HVAC Commands</h3>';
    h += _helpTH(['Action', 'Access', 'How to Use', 'Description'], '#1565C0');
    [['Draw Duct', 'Select system → Click', 'Click start → end', 'Auto velocity, gauge, weight'], ['Flat Oval Duct', 'Shape → Oval', 'Click start → end', 'ASHRAE OD-series fittings'], ['Edit Size', 'Double-click', 'Enter W×H', 'Apply globally option'], ['Edit Elevation', 'Right-click → 📐', 'Enter mm FFL', 'For coordination'], ['Continue', 'Right-click → 🔧', 'Click continue', 'Same properties'], ['Start From Here', 'Right-click → ➡', 'On existing duct', 'New duct from point'], ['Add Fitting', 'Select → Click duct', 'Elbow/Tee → body', 'Auto-sizes to duct'], ['Auto-Size CFM', 'Enter CFM', 'Auto-calculates', 'Velocity method'], ['VAV Rectangular', '▭ Rect button', 'Select model → place', 'Auto-taper to duct'], ['VAV Flat Oval', '⬭ Oval button', 'Select model → place', 'Flat oval inlet/outlet'], ['VAV PID-SL', '▤ SL button', 'Select model → place', 'Round inlet + attenuator'], ['VCD / Dampers', '🎛 VCD buttons', 'Click on duct', 'OBD/PBD/Iris/Butterfly'], ['Connect to Duct', 'Right-click terminal', '〰 Connect to Duct', 'Max 1.0m flex duct'], ['Connect All', 'Right-click → 〰', 'Connect All Terminals', 'Batch flex connect'], ['Auto-Connect All', 'Right-click → 🎯', 'Auto-Connect HVAC', 'Snap all items to duct'], ['AHU Plenum', 'Right-click → ⊟', 'Configure Plenum', 'Multi-port auto-size'], ['Equipment SA/RA', 'Right-click equip', 'Start SA/RA Duct', 'Duct from equipment'], ['Label Drag', 'Drag label', 'Reposition', 'Without moving duct'], ['Duct Schedule', '📋 D.Sch', 'Toolbar', 'With remarks'], ['HVAC BOQ', '🌀HVAC', 'Toolbar', 'PDF/Excel/Save']].forEach(function (c) { h += _helpRow(c); });
    h += '</tbody></table></div>';
    // ═══ TAB 4: ELECTRICAL ═══
    h += '<div id="helpElec" class="helpTabC" style="display:none;">';
    h += '<h3 style="color:#FF6F00;font-size:0.9rem;margin:4px 0 8px;border-bottom:2px solid #FF6F00;padding-bottom:4px;">⚡ Electrical Commands</h3>';
    h += _helpTH(['Action', 'Access', 'How to Use', 'Description'], '#FF6F00');
    [['Place Socket', '⚡ Socket button', 'Select type → Click canvas', 'UPS/Raw/Utility/Kitchen/HVAC'], ['Place Light', '💡 Light button', 'Select fixture → Click', 'LED/Emergency/Sensor types'], ['Place DB Panel', '🔧 DB button', 'Select SPN/TPN → Click', '4 to 16-way boards'], ['Draw Raceway', '📌 Raceway button', 'Select size → Click-click', 'PVC IS:14772 50-400mm'], ['Draw Conduit', '📌 Conduit button', 'Select size → Click-click', 'PVC/GI 20-32mm IS:9537'], ['Draw Cable Tray', '📦 Cable Tray button', 'Select size → Click-click', '20-100mm tray height'], ['Place Conduit Fitting', '⚙ Fitting button', 'Select → Click conduit', 'Tee/Cross/Elbow/Coupler'], ['Auto-Loop Circuits', '🔗 Auto-Loop button', 'Config → Execute', 'Group + assign to DBs'], ['Selection Loop', 'Select → Press L', 'Select sockets → L', 'Create circuit from selection'], ['Quick Loop', 'Select → Shift+L', 'Select sockets → Shift+L', 'Auto-assign nearest DB'], ['Circuit Manager', '📊 Circ.Mgr button', 'View/edit circuits', 'Phase/MCB/Wire/Conduit'], ['Auto-Balance Phases', 'Circ.Mgr → Balance', 'Click Auto-Balance', 'Even R/Y/B distribution'], ['M-Copy Sockets', '⊞ MCopy / M key', 'Click socket → place copies', 'Multi-copy with preview'], ['Edit Socket', 'Right-click → ✏', 'Modify load/watts/PF', 'Full property editor'], ['DB Schedule/SLD', 'Right-click DB → 📋', 'View schedule', 'Single-line diagram'], ['Floor Panel', '⬚ Floor Panel', 'Select combo → Click', 'Workstation UPS+Raw+Data'], ['Place Sensor', '💡 Sensors tab', 'PIR/Occupancy/Daylight', 'Motion + BMS control'], ['Place UPS', '🟢 UPS button', 'Select kVA → Click', '1-80 kVA models'], ['Cable Capacity', '📐 Cable Cap button', 'View fill % table', '45% fill rule check'], ['Electrical BOQ', '⚡ELEC button', 'Toolbar', 'PDF/Excel/Save']].forEach(function (c) { h += _helpRow(c); });
    h += '</tbody></table></div>';
    // ═══ TAB 5: PLUMBING ═══
    h += '<div id="helpPlmb" class="helpTabC" style="display:none;">';
    h += '<h3 style="color:#00838F;font-size:0.9rem;margin:4px 0 8px;border-bottom:2px solid #00838F;padding-bottom:4px;">🔧 Plumbing Commands</h3>';
    h += _helpTH(['Action', 'Access', 'How to Use', 'Description'], '#00838F');
    [['Draw Pipe', 'Select system → Click', 'CWS/HWS/WST → Click', 'Auto material + size'], ['Place Fixture', 'Fixture button', 'Variant → Click', 'WC/Lavatory/Sink'], ['Place Valve', 'Valve button', 'Click on pipe', 'Size + orientation'], ['Elevation', 'Right-click → Edit', 'Enter mm FFL', 'Coordination'], ['Pipe Schedule', '📋 P.Sch', 'Toolbar', 'By system + material'], ['Plumbing BOQ', '🔧PLMB', 'Toolbar', 'PDF/Excel/Save']].forEach(function (c) { h += _helpRow(c); });
    h += '</tbody></table></div>';
    // ═══ TAB 5: FIRE ═══
    h += '<div id="helpFire" class="helpTabC" style="display:none;">';
    h += '<h3 style="color:#D50000;font-size:0.9rem;margin:4px 0 8px;border-bottom:2px solid #D50000;padding-bottom:4px;">🔥 Fire Protection Commands</h3>';
    h += _helpTH(['Action', 'Access', 'How to Use', 'Description'], '#B71C1C');
    [['Place Sprinkler', '▼SP / ▼QR / ▲UP', 'Click canvas', 'Does NOT auto-connect'], ['Edit Sprinkler', 'Right-click → 🔧', 'Type/temp/elev/finish', 'Full property editor'], ['Connect to Pipe', 'Right-click → 🔗', 'Auto-finds nearest', 'Creates drop pipe'], ['Multi-Connect', '🔗 Conn button', 'Select multiple', 'Batch connection'], ['Auto-Place', 'Right-click area → 🔥', 'Config spacing/pattern', 'Grid/Stagger/Diamond'], ['Hazard Class', 'Dropdown', 'Light to EH-II', 'Coverage + spacing'], ['Coverage Info', 'Right-click → 📊', 'View compliance', 'IS:15105 / NFPA 13'], ['Fire Valve', 'Valve buttons', 'Click pipe', 'UL listed'], ['Array Copy', 'Right-click → 📐', 'Count + spacing', 'Branch layout'], ['Move', 'M key / Right-click', 'Start → End', 'Red ghosts + alignment'], ['Fire Pipe Sizing', '🔥📐Size button', 'Auto-sizes + Hydraulic calc', 'NBC2016/IS:15105/NFPA13 schedule+H-W'], ['Fire BOQ', '🔥FIRE', 'Toolbar', 'PDF/Excel/Save'], ['DXF Export All', '📐 DXF All button', 'HVAC+Plumbing+Fire layout', 'Full layout export to AutoCAD DXF']].forEach(function (c) { h += _helpRow(c); });
    h += '</tbody></table></div>';
    // ═══ TAB 7: LV / ELV ═══
    h += '<div id="helpLV" class="helpTabC" style="display:none;">';
    h += '<h3 style="color:#00695C;font-size:0.9rem;margin:4px 0 8px;border-bottom:2px solid #00695C;padding-bottom:4px;">📡 LV / ELV Commands</h3>';
    h += _helpTH(['Action', 'Access', 'How to Use', 'Description'], '#00695C');
    [['FAS Devices', 'LV Menu → FAS', 'Select detector → Click', 'Smoke/Heat/Duct/Beam'], ['HSSD / VESDA', 'LV Menu → HSSD', 'Select unit → Click', 'Aspirating detection'], ['Gas Suppression', 'LV Menu → GAS_SUP', 'Select agent → Click', 'FM200/Novec/IG541/CO2'], ['Modular Suppress.', 'LV Menu → MOD_SUP', 'Select module → Click', 'Modular fire suppression'], ['Fire Extinguisher', 'LV Menu → FE', 'Select type → Click', 'Portable/Mobile'], ['PA / VAIE', 'LV Menu → PA', 'Speaker/Amp → Click', 'EN 54-16 compliance'], ['CCTV', 'LV Menu → CCTV', 'Dome/Bullet/PTZ → Click', 'Camera + NVR + POE'], ['Access Control', 'LV Menu → ACS', 'Reader/Lock → Click', 'EN 60839 compliance'], ['Structured Cabling', 'LV Menu → SCS', 'Patch/Rack → Click', 'TIA-568 standard'], ['BMS / IBMS', 'LV Menu → BMS', 'Controller/DDC → Click', 'BACnet/Modbus'], ['WiFi AP', 'LV Menu → WIFI', 'Select AP → Click', '802.11 coverage'], ['Nurse Call', 'LV Menu → NCS', 'Unit/Station → Click', 'Hospital nurse call'], ['Intercom', 'LV Menu → ICOM', 'Unit/Gateway → Click', 'Intercom system'], ['Water Leak', 'LV Menu → WLD', 'Sensor → Click', 'Water leak detection'], ['Rodent Repellent', 'LV Menu → RODENT', 'Emitter → Click', 'Rodent repellent'], ['Heat Sense Cable', 'LV Menu → HSC', 'Cable → Click', 'Linear heat detection'], ['FAS Coverage', 'FAS Cov Toggle', 'Click toggle', 'Show detection circles'], ['FAS Coverage Report', 'FAS Report button', 'Generate report', 'NBC spacing compliance'], ['FAS Auto-Loop', 'FAS Loop button', 'Auto-connect to FACP', 'Nearest-neighbor chain'], ['CCTV/WiFi Loop', 'Loop Manager', 'Auto-route by type', 'Address assignment'], ['Gas Piping', 'Gas Pipe tool', 'Select agent → draw', 'DN20-100 piping'], ['VESDA Conduit', 'VESDA Conduit tool', 'Select PVC → draw', 'Sampling holes @ 1m'], ['LV BOQ', 'LV BOQ button', 'Toolbar', 'Device count + specs']].forEach(function (c) { h += _helpRow(c); });
    h += '</tbody></table></div>';
    // ═══ TAB 8: ARCHITECTURE ═══
    h += '<div id="helpArch" class="helpTabC" style="display:none;">';
    h += '<h3 style="color:#795548;font-size:0.9rem;margin:4px 0 8px;border-bottom:2px solid #795548;padding-bottom:4px;">🏛 Architecture Commands</h3>';
    h += _helpTH(['Action', 'Access', 'How to Use', 'Description'], '#795548');
    [['Draw Wall', 'Wall button', 'Click 2 points', 'Structural wall IS:1905'], ['Draw Partition', 'Partition button', 'Click 2 points', 'Lightweight internal'], ['Draw Glazing', 'Glazing button', 'Click 2 points', 'Curtain wall IS:14900'], ['Place Door', 'Door button', 'Click on wall', 'Auto-fits NBC/IS:4351'], ['Place Window', 'Window button', 'Click on wall', 'Auto-fits NBC/IS:1361'], ['Draw Staircase', 'Stair button', 'Config → draw', 'Straight/L/U/Spiral'], ['Wall Opening', 'Opening button', 'Click on wall', 'Passages/Niches'], ['Floor Opening', 'Floor Open button', 'Draw rectangle', 'Shaft/Stair cutout'], ['Draw Floor Area', 'Floor Sketch button', 'Rect or Polygon', 'Floor plan area'], ['Draw Ceiling', 'Ceiling Sketch button', 'Rect or Polygon', 'Ceiling layout + height'], ['Draw False Ceiling', 'False Ceil button', 'Grid/Gypsum/Baffle', 'Tile pattern IS:2095'], ['Draw Roof', 'Roof button', 'Select profile', 'Flat/Pitched/Hip/Gable'], ['Roof Cutout', 'Roof Cutout button', 'Draw rectangle', 'Skylight/Vent opening'], ['Offset Wall', 'Modify → Offset', 'Click wall → distance', 'Parallel offset copy'], ['Mirror Wall', 'Modify → Mirror', 'Click wall → axis', 'Mirror across line'], ['Trim/Extend Wall', 'Modify → Trim', 'Click boundary → wall', 'Trim at intersection'], ['Split Wall', 'Modify → Split', 'Click point on wall', 'Split into segments'], ['Auto-Join Walls', 'Modify → Join', 'Click 2 walls', 'Extend + join corner'], ['Edit Wall Finish', 'Right-click → Finish', 'Paint/Wallpaper/Texture', 'Material schedule'], ['Painting Area', 'Painting Area tool', 'Rect or Polygon', 'Paint schedule zones'], ['Arch Schedule', 'Schedule button', 'Toolbar', 'Walls/Doors/Windows'], ['Arch BOQ', 'BOQ button', 'Toolbar', 'Finishes + materials']].forEach(function (c) { h += _helpRow(c); });
    h += '</tbody></table></div>';
    // ═══ TAB 9: KEYBOARD SHORTCUTS ═══
    h += '<div id="helpKeys" class="helpTabC" style="display:none;">';
    h += '<h3 style="color:#E65100;font-size:0.9rem;margin:4px 0 8px;border-bottom:2px solid #E65100;padding-bottom:4px;">⌨ Keyboard Shortcuts</h3>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">';
    h += '<div style="background:#FFF3E0;border-radius:6px;padding:10px;"><h4 style="color:#E65100;font-size:0.75rem;margin-bottom:6px;">General</h4>';
    [['M', 'Move'], ['R', 'Rotate 90°'], ['Del', 'Delete'], ['Ctrl+Z', 'Undo (50)'], ['Ctrl+Y', 'Redo'], ['Ctrl+C', 'Copy'], ['Ctrl+V', 'Paste'], ['ESC', 'Cancel'], ['L', 'Selection Loop'], ['Shift+L', 'Quick Loop'], ['O', 'ORTHO mode']].forEach(function (s) { h += '<div style="display:flex;justify-content:space-between;padding:2px 0;font-size:0.65rem;border-bottom:1px solid rgba(0,0,0,0.05);"><span style="background:#f5f5f5;padding:1px 6px;border-radius:3px;font-family:Consolas;font-weight:700;font-size:0.6rem;">' + s[0] + '</span><span>' + s[1] + '</span></div>'; });
    h += '</div><div style="background:#E3F2FD;border-radius:6px;padding:10px;"><h4 style="color:#1565C0;font-size:0.75rem;margin-bottom:6px;">Navigation</h4>';
    [['Space+Drag', 'Pan'], ['+ / Scroll', 'Zoom In'], ['- / Scroll', 'Zoom Out'], ['F', 'Zoom Fit'], ['G', 'Grid'], ['H', 'Hide selected'], ['Shift+H', 'Show all'], ['Ctrl+H', 'Toggle labels'], ['E', 'Edit elevation'], ['Dbl-Click', 'Edit duct'], ['Right-Click', 'Context menu']].forEach(function (s) { h += '<div style="display:flex;justify-content:space-between;padding:2px 0;font-size:0.65rem;border-bottom:1px solid rgba(0,0,0,0.05);"><span style="background:#f5f5f5;padding:1px 6px;border-radius:3px;font-family:Consolas;font-weight:700;font-size:0.6rem;">' + s[0] + '</span><span>' + s[1] + '</span></div>'; });
    h += '</div></div></div>';
    // ═══ TAB 7: ALIGNMENT ═══
    h += '<div id="helpAlign" class="helpTabC" style="display:none;">';
    h += '<h3 style="color:#2E7D32;font-size:0.9rem;margin:4px 0 8px;border-bottom:2px solid #2E7D32;padding-bottom:4px;">📐 Alignment Guides (Revit-Style)</h3>';
    h += '<p style="font-size:0.7rem;margin-bottom:8px;">During placement, move, or paste — automatic alignment guides appear:</p>';
    h += _helpTH(['Guide', 'Color', 'Trigger', 'Behavior'], '#2E7D32');
    [['Vertical X', 'Blue dotted', 'X matches element', 'Snaps to same X'], ['Horizontal Y', 'Green dotted', 'Y matches element', 'Snaps to same Y'], ['Distance Label', 'On line', 'When aligned', 'mm between points'], ['Diamond Marker', 'At reference', 'When aligned', 'Shows reference'], ['Move Snap', 'At destination', 'Placing moved items', 'Auto-snap']].forEach(function (c) { h += _helpRow(c); });
    h += '</tbody></table>';
    h += '<div style="background:#E8F5E9;border-radius:6px;padding:10px;margin-top:8px;font-size:0.68rem;">';
    h += '<strong>Active During:</strong> Fixture/Sprinkler placement, Paste, Move, Array Copy<br>';
    h += '<strong>Snap Threshold:</strong> 6px<br>';
    h += '<strong>References:</strong> All placed elements</div></div>';
    h += '</div><div style="text-align:center;padding:6px;background:#f5f5f5;color:#999;font-size:0.58rem;border-top:1px solid #eee;">' + _boqDeveloper + ' | V9.22 Build 42</div>';
    m.innerHTML = h;
    document.body.appendChild(m);
}
// ═══ 4. EDIT COMMANDS HELP PDF ═════════════════════════════
// ═══════════════════════════════════════════════════════════
function showEditCommandsPDF() {
    var printWin = window.open('', '_blank', 'width=900,height=700');
    printWin.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Edit Commands Reference — ' + _boqCompany + '</title>');
    printWin.document.write('<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:Calibri,Arial,sans-serif;padding:20px;color:#333;font-size:10pt;line-height:1.5}');
    printWin.document.write('.header{background:linear-gradient(135deg,#6A1B9A,#4A148C);color:#fff;padding:20px;text-align:center;border-radius:6px;margin-bottom:16px}');
    printWin.document.write('.header h1{font-size:18pt;margin-bottom:4px}.header p{font-size:10pt;opacity:0.9}');
    printWin.document.write('table{width:100%;border-collapse:collapse;margin:8px 0;font-size:9pt}');
    printWin.document.write('th{background:#4A148C;color:#fff;padding:5px 8px;text-align:left;font-weight:bold;border:1px solid #666}');
    printWin.document.write('td{padding:4px 8px;border:1px solid #ccc;vertical-align:top}tr:nth-child(even){background:#f9f9f9}');
    printWin.document.write('.section{margin:12px 0;page-break-inside:avoid}.section h2{color:#4A148C;font-size:13pt;border-bottom:2px solid #4A148C;padding-bottom:3px;margin-bottom:6px}');
    printWin.document.write('.section h3{color:#6A1B9A;font-size:11pt;margin:8px 0 4px}');
    printWin.document.write('.kbd{background:#f5f5f5;border:1px solid #ccc;padding:1px 5px;border-radius:3px;font-family:Consolas,monospace;font-size:8.5pt}');
    printWin.document.write('.footer{text-align:center;padding:12px;color:#666;font-size:8pt;border-top:2px solid #6A1B9A;margin-top:16px}');
    printWin.document.write('@media print{body{padding:10px}.header{-webkit-print-color-adjust:exact;print-color-adjust:exact}th{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body>');
    // HEADER
    printWin.document.write('<div class="header"><h1>' + _boqCompany + '</h1><p>HVAC / Electrical / Plumbing / Fire / LV-ELV / Architecture — Complete Command Reference</p><p style="font-size:8pt;margin-top:4px;">Version 9.22 Build 42 | Generated: ' + new Date().toLocaleString('en-IN') + '</p></div>');
    // HELP MENU REFERENCE CALLOUT
    printWin.document.write('<div style="background:linear-gradient(135deg,#F3E5F5,#EDE7F6);border:2px solid #6A1B9A;border-radius:8px;padding:14px;margin-bottom:14px;">');
    printWin.document.write('<div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;"><span style="font-size:22pt;">📖</span><div><strong style="color:#4A148C;font-size:12pt;">All these commands are available in the interactive Help Menu</strong><br><span style="font-size:9pt;color:#666;">You can review and use every command listed below directly from within the application.</span></div></div>');
    printWin.document.write('<div style="background:#fff;border-radius:6px;padding:10px;font-size:9.5pt;line-height:1.6;">');
    printWin.document.write('<strong>How to open:</strong> Click the <strong style="background:#F3E5F5;padding:2px 8px;border-radius:4px;border:1px solid #CE93D8;">📖 Help</strong> button in the toolbar (located next to 🌀HVAC, 🔧PLMB, 🔥FIRE buttons).<br>');
    printWin.document.write('<strong>What you get:</strong> An interactive popup with <strong>11 tabbed sections</strong> — How to Use, Edit Commands, Select &amp; Navigate, HVAC, Electrical, Plumbing, Fire, LV/ELV, Architecture, Shortcuts, Alignment.<br>');
    printWin.document.write('<strong>How it works:</strong> The Help Menu stays open while you work on the canvas. Read the instructions, then execute the command directly. No need to close Help first.<br>');
    printWin.document.write('<strong>Export:</strong> Click <strong>📄 Export PDF</strong> inside the Help Menu to regenerate this document anytime.');
    printWin.document.write('</div></div>');
    // SECTION 1: DRAWING EDIT COMMANDS
    printWin.document.write('<div class="section"><h2>1. Drawing Edit Commands</h2>');
    printWin.document.write('<table><tr><th style="width:15%">Command</th><th style="width:15%">Shortcut</th><th style="width:35%">How to Use</th><th style="width:35%">Description</th></tr>');
    var cmds = [
        ['Align', 'Toolbar → Align', 'Click first element → Click second element to align to', 'Aligns one duct/element to another — matches centerline position along X or Y axis'],
        ['Trim Corner', 'Toolbar → Trim Corner', 'Click first duct → Click second duct', 'Auto-extends or trims two ducts to meet at their intersection point. Creates clean corner connections'],
        ['Trim', 'Toolbar → Trim', 'Click boundary duct → Click duct to trim', 'Trims a duct at the intersection with a boundary duct. Removes the portion beyond the intersection'],
        ['Extend', 'Toolbar → Extend', 'Click boundary duct → Click duct to extend', 'Extends a duct until it reaches a boundary duct or line. Lengthens short ducts to meet boundaries'],
        ['Offset', 'Toolbar → Offset', 'Click duct → Click direction side → Enter distance', 'Creates a parallel copy of a duct at a specified offset distance on the clicked side'],
        ['Mirror', 'Toolbar → Mirror', 'Click first axis point → Click second axis point', 'Creates a mirrored copy of selected elements across a user-defined axis line'],
        ['Mirror Line', 'Toolbar → Mirror Line', 'Click line start → Click line end', 'Same as Mirror but with explicit line drawing for the mirror axis'],
        ['Rotate Free', 'Toolbar → Rotate', 'Click element → Enter angle in degrees', 'Rotates an element by a custom angle (0-360°). Unlike R key which is fixed at 90°'],
        ['Move', '<span class="kbd">M</span> key', 'Select element(s) → Press M → Click start → Click end', 'Moves selected elements by a vector. Works for single items and multi-selections. Shows alignment guides and distance'],
        ['Rotate 90°', '<span class="kbd">R</span> key', 'Select element → Press R', 'Rotates selected item by 90° clockwise. Works for fittings, sprinklers, valves, equipment'],
        ['Copy', '<span class="kbd">Ctrl+C</span>', 'Select element(s) → Ctrl+C', 'Copies selected elements to clipboard. Works with box selection for multiple items'],
        ['Paste', '<span class="kbd">Ctrl+V</span>', 'Ctrl+V → Click placement point', 'Pastes copied elements at the clicked location. Alignment guides active during paste'],
        ['Delete', '<span class="kbd">Del</span> key', 'Select element(s) → Del', 'Permanently removes selected elements. Works for single and multi-selections'],
        ['Undo', '<span class="kbd">Ctrl+Z</span>', 'Press Ctrl+Z', 'Reverts the last operation. Up to 50 undo levels available'],
        ['Redo', '<span class="kbd">Ctrl+Y</span>', 'Press Ctrl+Y', 'Re-applies an undone operation']
    ];
    cmds.forEach(function (c) {
        printWin.document.write('<tr><td style="font-weight:bold;">' + c[0] + '</td><td>' + c[1] + '</td><td>' + c[2] + '</td><td>' + c[3] + '</td></tr>');
    });
    printWin.document.write('</table></div>');
    // SECTION 2: SELECTION & NAVIGATION
    printWin.document.write('<div class="section"><h2>2. Selection & Navigation</h2>');
    printWin.document.write('<table><tr><th>Action</th><th>Shortcut</th><th>How to Use</th><th>Description</th></tr>');
    var navCmds = [
        ['Select', 'Click', 'Click on any element', 'Selects a single duct, fitting, pipe, valve, sprinkler, or text element'],
        ['Box Select', 'Drag', 'Click empty area → Drag rectangle → Release', 'Selects all elements within the rectangle. Status bar shows count with breakdown (ducts, pipes, sprinklers, etc.)'],
        ['Pan', '<span class="kbd">Space + Drag</span>', 'Hold Space → Click & Drag', 'Pans/scrolls the canvas view in any direction'],
        ['Zoom In', '<span class="kbd">+</span> or Scroll Up', 'Press + key or scroll mouse wheel up', 'Zooms into the canvas at center point'],
        ['Zoom Out', '<span class="kbd">-</span> or Scroll Down', 'Press - key or scroll mouse wheel down', 'Zooms out of the canvas'],
        ['Zoom Fit', '<span class="kbd">F</span> key', 'Press F', 'Fits all drawing content to the visible canvas area'],
        ['Zoom Lock', 'Lock Button', 'Click 🔒 in toolbar', 'Prevents accidental zoom changes. Click again to unlock'],
        ['Grid Toggle', 'Grid Button', 'Click Grid in toolbar', 'Toggles grid visibility on/off for alignment reference'],
        ['Snap to Grid', 'Automatic', 'Active when grid is on', 'Elements snap to grid intersections during placement for precise positioning'],
        ['Erase Mode', '<span class="kbd">🧹</span> button', 'Click Erase → Click items to remove', 'Each click removes one item. Press ESC to exit erase mode'],
        ['Measure', '<span class="kbd">📏</span> button', 'Click start point → Click end point', 'Draws dimension line showing distance in mm between two points'],
        ['Area Tool', '<span class="kbd">▭</span> or <span class="kbd">⬠</span>', 'Rect: Drag rectangle. Poly: Click points, double-click to close', 'Creates area zones with m² calculation. Right-click for auto-sprinkler placement'],
        ['Array Copy', 'Right-click → 📐 Array Copy', 'Select element → Right-click → Set count, spacing, direction → Execute', 'Creates multiple copies at equal spacing. Configure count (1-100), spacing (mm), direction (4 cardinal + custom angle)']
    ];
    navCmds.forEach(function (c) {
        printWin.document.write('<tr><td style="font-weight:bold;">' + c[0] + '</td><td>' + c[1] + '</td><td>' + c[2] + '</td><td>' + c[3] + '</td></tr>');
    });
    printWin.document.write('</table></div>');
    // SECTION 3: HVAC EDIT COMMANDS
    printWin.document.write('<div class="section"><h2>3. HVAC Specific Commands</h2>');
    printWin.document.write('<table><tr><th>Action</th><th>Access</th><th>How to Use</th><th>Description</th></tr>');
    var hvacCmds = [
        ['Draw Duct', 'Select system + click canvas', 'Select duct type → Click start → Click end', 'Draws duct segment. Auto-calculates velocity, pressure drop, gauge, weight'],
        ['Flat Oval Duct', 'Shape dropdown → Oval', 'Select Oval shape → Click start → Click end', 'ASHRAE OD-series fittings, auto-sizing for oval ducts with height constraint'],
        ['Edit Duct Size', 'Double-click duct', 'Double-click → Enter new W×H → Apply to all same size?', 'Changes duct dimensions. Option to apply globally to all ducts of same type and size'],
        ['Edit Duct Elevation', 'Right-click → 📐 Edit Elevation', 'Right-click duct → Enter new elevation', 'Changes duct elevation (FFL) for section/3D coordination'],
        ['Continue Duct', 'Right-click duct end → 🔧 Connect', 'Click fitting continuation button', 'Extends duct from endpoint, auto-continuing with same properties'],
        ['Start Duct From Here', 'Right-click → ➡ Start Duct', 'Right-click any duct/item → Start Duct', 'Begins a new duct from the right-click location on an existing duct'],
        ['Add Fitting', 'Select fitting → Click on duct', 'Select elbow/tee/etc → Click duct body or endpoint', 'Inserts fitting at click point. Auto-sizes to match duct'],
        ['Auto-Size CFM', 'Enter CFM on duct', 'System auto-calculates size based on velocity limits', 'Duct auto-sizes when CFM is entered using velocity method for each system type'],
        ['VAV Rectangular', '▭ Rect toolbar button', 'Click button → Select model → Click canvas', 'Places rectangular VAV box with auto-taper transition to duct'],
        ['VAV Flat Oval', '⬭ Oval toolbar button', 'Click button → Select model → Click canvas', 'Places flat oval VAV with proper inlet/outlet connections'],
        ['VAV PID-SL', '▤ SL toolbar button', 'Click button → Select model → Click canvas', 'PID-SL with round inlet (Ø100-400) + attenuator, rectangular outlet'],
        ['VCD / Dampers', '🎛 VCD section in toolbar', 'Select damper type → Click on duct', 'OBD, PBD, Iris, Butterfly damper types with auto-sizing'],
        ['Connect to Duct (Flex)', 'Right-click terminal → 〰', 'Right-click air terminal → Connect to Duct', 'Creates max 1.0m flexible duct from nearest duct to terminal'],
        ['Connect All Terminals', 'Right-click → 〰 Connect All', 'Right-click → Connect All Terminals', 'Batch-connects all unconnected terminals via flex duct'],
        ['Auto-Connect All HVAC', 'Right-click → 🎯 Auto-Connect', 'Right-click HVAC item → Auto-Connect All', 'Snaps all terminals, VAVs, dampers to nearest ducts'],
        ['AHU Plenum', 'Right-click → ⊟ Configure', 'Right-click AHU Plenum → Configure → Auto-Size', 'Multi-port outlet config with CFM-based auto-sizing'],
        ['Equipment SA/RA Duct', 'Right-click equipment → Start Duct', 'Right-click AHU/FCU → Start SA/RA Duct', 'Begins duct from equipment SA or RA connection point'],
        ['Label Drag', 'Click & Drag label', 'Click duct label → Drag to new position', 'Repositions duct label for clarity without moving the duct itself'],
        ['Duct Schedule', '📋 D.Sch button', 'Click D.Sch in toolbar', 'Shows complete duct schedule with editable remarks column']
    ];
    hvacCmds.forEach(function (c) { printWin.document.write('<tr><td style="font-weight:bold;">' + c[0] + '</td><td>' + c[1] + '</td><td>' + c[2] + '</td><td>' + c[3] + '</td></tr>'); });
    printWin.document.write('</table></div>');
    // SECTION 4: ELECTRICAL COMMANDS
    printWin.document.write('<div class="section"><h2>4. Electrical Specific Commands</h2>');
    printWin.document.write('<table><tr><th>Action</th><th>Access</th><th>How to Use</th><th>Description</th></tr>');
    var elecCmds = [
        ['Place Socket', '⚡ Socket toolbar button', 'Select socket type → Click canvas to place', 'UPS, Raw, Utility, Kitchen, HVAC, Server, Outdoor, USB, Workstation combos'],
        ['Place Light', '💡 Light toolbar button', 'Select fixture type → Click canvas', 'LED downlights, emergency, sensor-integrated, decorative/pendant'],
        ['Place DB Panel', '🔧 DB toolbar button', 'Select SPN/TPN, ways, incomer → Click', '4-16 way distribution boards with MCB/RCCB/MCCB incomers'],
        ['Draw Raceway', '📌 Raceway toolbar', 'Select size (50-400mm) → Click-click to draw', 'PVC raceways per IS:14772 with auto junction boxes'],
        ['Draw Conduit', '📌 Conduit toolbar', 'Select PVC/GI size → Click-click to draw', '20-32mm conduits per IS:9537 with tee/cross fittings'],
        ['Draw Cable Tray', '📦 Cable Tray toolbar', 'Select tray size → Click-click to draw', '20-100mm tray heights with cable capacity tracking'],
        ['Auto-Loop Circuits', '🔗 Auto-Loop button', 'Configure grouping + diversity → Execute', 'Groups sockets by proximity, assigns to DBs, respects load limits'],
        ['Selection Loop', 'Select sockets → Press L', 'Select sockets → L key → Choose group → Create', 'Manual circuit creation from socket selection'],
        ['Quick Loop', 'Select sockets → Shift+L', 'Select sockets → Shift+L → Auto-assign', 'Auto-creates circuits assigned to nearest DB'],
        ['Circuit Manager', '📊 Circuit Manager', 'View/Edit all circuits, phase, MCB, wire, conduit', 'Full circuit management with PDF/Excel export'],
        ['Auto-Balance Phases', 'Circuit Mgr → Auto-Balance', 'Click Auto-Balance in Circuit Manager', 'Rebalances R/Y/B load distribution evenly'],
        ['M-Copy Sockets', '⊞ MCopy / M key', 'Click socket → Click placements', 'Multi-copy mode with dotted preview lines'],
        ['DB Schedule/SLD', 'Right-click DB → Show SLD', 'Right-click DB → View Schedule/SLD', 'Single-line diagram with phase loads and imbalance'],
        ['Place Sensor', '💡 Sensors tab', 'Select PIR/Occupancy/Daylight → Click', 'Motion, presence, daylight sensors with BMS integration'],
        ['Place UPS', '🟢 UPS button', 'Select kVA rating → Click canvas', '1-80 kVA UPS with battery backup configuration'],
        ['Cable Capacity', '📐 Cable Capacity button', 'View cable fill table', '45% fill rule check per raceway/conduit size']
    ];
    elecCmds.forEach(function (c) { printWin.document.write('<tr><td style="font-weight:bold;">' + c[0] + '</td><td>' + c[1] + '</td><td>' + c[2] + '</td><td>' + c[3] + '</td></tr>'); });
    printWin.document.write('</table></div>');
    // SECTION 5: PLUMBING EDIT COMMANDS
    printWin.document.write('<div class="section"><h2>5. Plumbing Specific Commands</h2>');
    printWin.document.write('<table><tr><th>Action</th><th>Access</th><th>How to Use</th><th>Description</th></tr>');
    var plumbCmds = [
        ['Draw Pipe', 'Select pipe system → Click', 'Select CWS/HWS/WST etc → Click start → Click end', 'Draws pipe in selected system with auto material and size'],
        ['Place Fixture', 'Click fixture button', 'Click WC/Lavatory/etc → Select variant → Click canvas', 'Places sanitary fixture with auto-connections to nearby pipes'],
        ['Place Valve', 'Click valve button → Click', 'Select valve type → Click on pipe', 'Places valve on pipe with correct size and orientation'],
        ['Pipe Elevation', 'Right-click pipe → Edit Elevation', 'Right-click → Enter elevation in mm FFL', 'Changes pipe elevation for coordination'],
        ['Connect Fixture to Pipe', 'Automatic or Right-click', 'Place near pipe → Auto-branch OR Right-click → Connect', 'Creates branch pipe from main pipe to fixture connection point'],
        ['Pipe Schedule', '📋 P.Sch button', 'Click P.Sch in toolbar', 'Shows pipe schedule grouped by system and material'],
        ['Place Riser', 'Riser button → Click', 'Select riser → Click location', 'Places vertical riser with floor-to-floor pipe connections']
    ];
    plumbCmds.forEach(function (c) { printWin.document.write('<tr><td style="font-weight:bold;">' + c[0] + '</td><td>' + c[1] + '</td><td>' + c[2] + '</td><td>' + c[3] + '</td></tr>'); });
    printWin.document.write('</table></div>');
    // SECTION 6: FIRE EDIT COMMANDS
    printWin.document.write('<div class="section"><h2>6. Fire Protection Specific Commands</h2>');
    printWin.document.write('<table><tr><th>Action</th><th>Access</th><th>How to Use</th><th>Description</th></tr>');
    var fireCmds = [
        ['Place Sprinkler', 'Click ▼SP / ▼QR / ▲UP etc', 'Click sprinkler button → Select variant → Click canvas', 'Places sprinkler head. Does NOT auto-connect — use 🔗 Conn for pipe connection'],
        ['Edit Sprinkler', 'Right-click → 🔧 Edit Sprinkler', 'Right-click sprinkler → Modify type, temp, elevation, finish, escutcheon', 'Full property editor: type change (SSP↔SSU↔QRP), temperature, ceiling height, RAL color, frame type'],
        ['Connect Sprinkler', 'Right-click → 🔗 Connect to Pipe', 'Right-click sprinkler → Auto-finds nearest fire pipe → Creates drop', 'Creates fire drop pipe from branch pipe to sprinkler. Shows drop height and IS:15105 compliance'],
        ['Multi-Connect', '🔗 Conn button', 'Click Conn → Select multiple sprinklers → Auto-connect all', 'Batch-connects multiple sprinklers to nearest fire pipes simultaneously'],
        ['Auto-Place Sprinklers', 'Right-click area → 🔥 Auto-Place', 'Draw area → Set hazard → Right-click → Configure spacing, pattern → Place', 'Automatically fills an area with sprinklers at code-compliant spacing. Grid/Staggered/Diamond patterns'],
        ['Change Hazard', 'Fire Hazard dropdown', 'Select Light/OH-I/OH-II/EH-I/EH-II', 'Changes fire hazard classification — affects coverage area, spacing limits, and design density'],
        ['Sprinkler Coverage Info', 'Right-click → 📊 Hazard Info', 'Right-click sprinkler → View coverage and spacing compliance', 'Shows distance to nearest sprinklers, coverage area, and IS:15105/NFPA 13 compliance status'],
        ['Place Fire Valve', 'Fire valve buttons', 'Select OS&Y/ACV/Deluge/etc → Click on fire pipe', 'Places fire-rated valve with UL listing info'],
        ['Array Copy Sprinklers', 'Right-click → 📐 Array Copy', 'Select sprinkler → Array Copy → Set count & spacing → Execute', 'Creates equally-spaced copies of sprinkler along a line. Ideal for branch pipe layout'],
        ['Move Sprinkler(s)', '<span class="kbd">M</span> key or Right-click → Move', 'Select sprinkler(s) → M → Click start → Click end', 'Moves with alignment guides showing X/Y snap to other elements. Ghost preview shows red circles']
    ];
    fireCmds.forEach(function (c) { printWin.document.write('<tr><td style="font-weight:bold;">' + c[0] + '</td><td>' + c[1] + '</td><td>' + c[2] + '</td><td>' + c[3] + '</td></tr>'); });
    printWin.document.write('</table></div>');
    // SECTION 7: LV / ELV COMMANDS
    printWin.document.write('<div class="section"><h2>7. LV / ELV Specific Commands</h2>');
    printWin.document.write('<table><tr><th>Action</th><th>Access</th><th>How to Use</th><th>Description</th></tr>');
    var lvCmds = [
        ['FAS Devices', 'LV Menu → FAS category', 'Select detector type → Click canvas', 'Smoke, heat, duct, beam detectors per NBC 2016 / NFPA 72'],
        ['HSSD / VESDA', 'LV Menu → HSSD category', 'Select aspirating unit → Click canvas', 'VESDA/HSSD aspirating detection for sensitive areas'],
        ['Gas Suppression', 'LV Menu → GAS_SUP category', 'Select agent (FM200/Novec/IG541/CO2) → Click', 'Gas suppression per NFPA 2001 / ISO 14520 / IS 15493'],
        ['Modular Suppression', 'LV Menu → MOD_SUP', 'Select module → Click canvas', 'Modular fire suppression modules'],
        ['Fire Extinguisher', 'LV Menu → FE', 'Select portable/mobile type → Click', 'Fire extinguisher placement per NBC'],
        ['PA / VAIE', 'LV Menu → PA', 'Select speaker/amplifier → Click canvas', 'Public address system per EN 54-16'],
        ['CCTV', 'LV Menu → CCTV', 'Select dome/bullet/PTZ → Click canvas', 'Surveillance cameras + NVR + POE switches'],
        ['Access Control', 'LV Menu → ACS', 'Select reader/lock → Click canvas', 'Card readers, turnstiles, mag locks per EN 60839'],
        ['Structured Cabling', 'LV Menu → SCS', 'Select patch panel/rack → Click canvas', 'SCS per TIA-568 standard'],
        ['BMS / IBMS', 'LV Menu → BMS', 'Select controller/DDC → Click canvas', 'BACnet/Modbus BMS controllers and sensors'],
        ['WiFi AP', 'LV Menu → WIFI', 'Select access point → Click canvas', 'WiFi APs with 802.11 coverage rules'],
        ['Nurse Call', 'LV Menu → NCS', 'Select unit/station → Click', 'Hospital nurse call system'],
        ['FAS Coverage Toggle', 'FAS Cov Toggle in toolbar', 'Click toggle button', 'Show/hide detection circles per NBC spacing'],
        ['FAS Coverage Report', 'FAS Report in toolbar', 'Generate compliance report', 'Spacing violations, overlap, code references'],
        ['FAS Auto-Loop', 'FAS Loop button', 'Auto-connect to FACP', 'Nearest-neighbor chain routing to panel'],
        ['CCTV/WiFi Auto-Loop', 'Loop Manager', 'Select category → Auto-route', 'Auto-route devices to switch/panel'],
        ['Gas Piping', 'Gas Pipe tool', 'Select agent → Draw pipe segments', 'DN20-100 gas suppression piping'],
        ['VESDA Conduit', 'VESDA Conduit tool', 'Select PVC size → Draw conduit', 'PVC conduit with sampling holes at ~1m spacing'],
        ['Smoke Area Overlay', 'Smoke Area toggle', 'Click toggle button', 'Show coverage areas with m² labels']
    ];
    lvCmds.forEach(function (c) { printWin.document.write('<tr><td style="font-weight:bold;">' + c[0] + '</td><td>' + c[1] + '</td><td>' + c[2] + '</td><td>' + c[3] + '</td></tr>'); });
    printWin.document.write('</table></div>');
    // SECTION 8: ARCHITECTURE COMMANDS
    printWin.document.write('<div class="section"><h2>8. Architecture Specific Commands</h2>');
    printWin.document.write('<table><tr><th>Action</th><th>Access</th><th>How to Use</th><th>Description</th></tr>');
    var archCmds = [
        ['Draw Wall', 'Wall button in toolbar', 'Click start → Click end', 'Structural wall per IS:1905 / NBC 2016 with thickness'],
        ['Draw Partition', 'Partition button', 'Click start → Click end', 'Lightweight internal partition per NBC'],
        ['Draw Glazing', 'Glazing button', 'Click start → Click end', 'Curtain wall / glazed facade per IS:14900 / EN 673'],
        ['Place Door', 'Door button', 'Click on wall to place', 'Auto-fits to wall opening per NBC / IS:4351'],
        ['Place Window', 'Window button', 'Click on wall to place', 'Auto-fits to wall opening per NBC / IS:1361'],
        ['Draw Staircase', 'Stair button', 'Configure type → Draw', 'Straight, L-shape, U-shape, Spiral per IS:1642'],
        ['Wall Opening', 'Opening button', 'Click point on wall', 'Cut passage, niche, or recess in wall'],
        ['Floor Opening', 'Floor Opening button', 'Draw rectangle', 'Shaft, stair, ramp cutout in floor slab per IS:2185'],
        ['Draw Floor Area', 'Floor Sketch button', 'Rectangular or Polygon sketch', 'Floor plan area with m² calculation'],
        ['Draw Ceiling', 'Ceiling Sketch button', 'Rectangular or Polygon sketch', 'Ceiling layout with drop height configuration'],
        ['Draw False Ceiling', 'False Ceiling button', 'Grid/Gypsum/Baffle config → Draw', 'False ceiling tile pattern per IS:2095 / NBC'],
        ['Draw Roof', 'Roof button', 'Select profile type', 'Flat, Pitched, Hip, Gable per IS:875 / NBC'],
        ['Offset Wall', 'Modify → Offset', 'Click wall → Enter distance', 'Creates parallel offset copy of wall'],
        ['Mirror Wall', 'Modify → Mirror', 'Click wall → Define axis line', 'Mirror copy across user-defined axis'],
        ['Trim/Extend Wall', 'Modify → Trim', 'Click boundary → Click wall', 'Trim or extend wall at intersection'],
        ['Split Wall', 'Modify → Split', 'Click point on wall segment', 'Split wall into two segments'],
        ['Auto-Join Walls', 'Modify → Join', 'Click two walls at corner', 'Auto-extend and join at intersection'],
        ['Edit Wall Finish', 'Right-click wall → Finish', 'Assign paint/wallpaper/texture', 'Material and finish schedule assignment'],
        ['Painting Area', 'Painting Area tool', 'Rectangle or Polygon zone', 'Define paint schedule zones'],
        ['Architecture Schedule', 'Schedule button', 'View all elements in table', 'Walls, doors, windows, areas per IS:9000 / NBC'],
        ['Architecture BOQ', 'BOQ button', 'Generate material quantities', 'Finishes, materials, and labor estimates']
    ];
    archCmds.forEach(function (c) { printWin.document.write('<tr><td style="font-weight:bold;">' + c[0] + '</td><td>' + c[1] + '</td><td>' + c[2] + '</td><td>' + c[3] + '</td></tr>'); });
    printWin.document.write('</table></div>');
    // SECTION 9: KEYBOARD SHORTCUTS SUMMARY
    printWin.document.write('<div class="section"><h2>9. Keyboard Shortcuts Quick Reference</h2>');
    printWin.document.write('<table><tr><th style="width:20%">Key</th><th style="width:25%">Action</th><th>Scope</th></tr>');
    var shortcuts = [
        ['M', 'Move selected element(s)', 'All services'],
        ['R', 'Rotate 90° CW', 'Fittings, sprinklers, valves'],
        ['Del / Delete', 'Delete selected', 'All elements'],
        ['Ctrl + Z', 'Undo', 'All'],
        ['Ctrl + Y', 'Redo', 'All'],
        ['Ctrl + C', 'Copy', 'All elements'],
        ['Ctrl + V', 'Paste', 'All elements'],
        ['ESC', 'Cancel current mode', 'All modes'],
        ['L', 'Selection Loop (create circuit)', 'Electrical'],
        ['Shift + L', 'Quick Loop (auto-assign DB)', 'Electrical'],
        ['O', 'ORTHO mode (orthogonal snap)', 'All drawing tools'],
        ['H', 'Hide selected elements', 'All elements'],
        ['Shift + H', 'Show all hidden elements', 'All elements'],
        ['Ctrl + H', 'Toggle labels on/off', 'All services'],
        ['E', 'Edit elevation', 'Ducts, pipes, items'],
        ['Space + Drag', 'Pan canvas', 'Navigation'],
        ['+ / Scroll Up', 'Zoom In', 'Navigation'],
        ['- / Scroll Down', 'Zoom Out', 'Navigation'],
        ['F', 'Zoom to Fit', 'Navigation'],
        ['G', 'Toggle Grid', 'Navigation'],
        ['Double-Click', 'Edit duct size', 'HVAC ducts']
    ];
    shortcuts.forEach(function (s) {
        printWin.document.write('<tr><td style="font-family:Consolas;font-weight:bold;">' + s[0] + '</td><td>' + s[1] + '</td><td>' + s[2] + '</td></tr>');
    });
    printWin.document.write('</table></div>');
    // SECTION 10: ALIGNMENT GUIDES
    printWin.document.write('<div class="section"><h2>10. Alignment Guide System (Revit-Style)</h2>');
    printWin.document.write('<p>During placement/move of sprinklers, fittings, valves, and pasted elements, automatic alignment guide lines appear:</p>');
    printWin.document.write('<table><tr><th>Guide Type</th><th>Color</th><th>Trigger</th><th>Behavior</th></tr>');
    printWin.document.write('<tr><td><strong>Vertical (X-Align)</strong></td><td>Blue dotted line</td><td>Cursor X matches existing element X</td><td>Snaps horizontally — element locks to same X coordinate as reference</td></tr>');
    printWin.document.write('<tr><td><strong>Horizontal (Y-Align)</strong></td><td>Green dotted line</td><td>Cursor Y matches existing element Y</td><td>Snaps vertically — element locks to same Y coordinate as reference</td></tr>');
    printWin.document.write('<tr><td><strong>Distance Label</strong></td><td>On guide line</td><td>When aligned</td><td>Shows distance in mm between cursor and reference point</td></tr>');
    printWin.document.write('<tr><td><strong>Diamond Marker</strong></td><td>At reference point</td><td>When aligned</td><td>Shows which element you are aligning to</td></tr>');
    printWin.document.write('</table></div>');
    // SECTION 11: HOW TO ACCESS & USE THE HELP MENU
    printWin.document.write('<div class="section" style="page-break-before:auto;">');
    printWin.document.write('<h2 style="color:#6A1B9A;border-color:#6A1B9A;">11. How to Access & Use the Help Menu</h2>');
    printWin.document.write('<div style="background:#F3E5F5;border:2px solid #6A1B9A;border-radius:8px;padding:14px;margin:8px 0;">');
    printWin.document.write('<p style="font-size:10pt;line-height:1.6;margin-bottom:8px;">All commands listed in this document are available as an <strong>interactive Help Menu</strong> directly inside the design tool. You do not need to print or refer to this PDF while working — simply open the Help Menu anytime for quick reference.</p>');
    printWin.document.write('<table style="margin:10px 0;">');
    printWin.document.write('<tr style="background:#6A1B9A;color:#fff;"><th style="padding:6px 10px;">Step</th><th style="padding:6px 10px;">Action</th><th style="padding:6px 10px;">Description</th></tr>');
    printWin.document.write('<tr><td style="text-align:center;font-weight:bold;font-size:12pt;color:#6A1B9A;">1</td><td style="font-weight:bold;">Click 📖 Help in the toolbar</td><td>The Help button is located in the top toolbar, near the BOQ buttons (🌀HVAC, 🔧PLMB, 🔥FIRE). Click it to open the interactive Help Menu popup.</td></tr>');
    printWin.document.write('<tr><td style="text-align:center;font-weight:bold;font-size:12pt;color:#6A1B9A;">2</td><td style="font-weight:bold;">Navigate using tabs</td><td>The Help Menu has 11 tabs: 🏠 How to Use, ✏ Edit Commands, 🖱 Select &amp; Navigate, 🌀 HVAC, ⚡ Electrical, 🔧 Plumbing, 🔥 Fire, 📡 LV/ELV, 🏛 Architecture, ⌨ Shortcuts, 📐 Alignment. Click any tab to view that section.</td></tr>');
    printWin.document.write('<tr><td style="text-align:center;font-weight:bold;font-size:12pt;color:#6A1B9A;">3</td><td style="font-weight:bold;">Review command details</td><td>Each tab contains a table with: Command name, How to access it (shortcut/button/right-click), Step-by-step usage instructions, and a description of what it does.</td></tr>');
    printWin.document.write('<tr><td style="text-align:center;font-weight:bold;font-size:12pt;color:#6A1B9A;">4</td><td style="font-weight:bold;">Use commands while Help is open</td><td>The Help Menu stays open while you work. You can read the instructions, then click on the canvas to execute the command. Close Help by clicking ✕ when done.</td></tr>');
    printWin.document.write('<tr><td style="text-align:center;font-weight:bold;font-size:12pt;color:#6A1B9A;">5</td><td style="font-weight:bold;">Export PDF from Help Menu</td><td>Click the 📄 Export PDF button (top-right of the Help Menu) to generate this printable reference document anytime.</td></tr>');
    printWin.document.write('</table>');
    printWin.document.write('<div style="background:#fff;border-radius:6px;padding:10px;margin-top:10px;border-left:4px solid #4A148C;">');
    printWin.document.write('<p style="font-size:10pt;font-weight:bold;color:#4A148C;margin-bottom:4px;">📖 Help Menu Tabs Summary:</p>');
    printWin.document.write('<table style="font-size:9pt;margin:4px 0;">');
    printWin.document.write('<tr style="background:#4A148C;color:#fff;"><th style="padding:4px 8px;">Tab</th><th style="padding:4px 8px;">Contents</th><th style="padding:4px 8px;">Best For</th></tr>');
    printWin.document.write('<tr><td style="font-weight:bold;">🏠 How to Use</td><td>Quick Start Guide, Tips, Important Notes</td><td>New users, getting started</td></tr>');
    printWin.document.write('<tr><td style="font-weight:bold;">✏ Edit Commands</td><td>Align, Trim, Extend, Offset, Mirror, Move, Rotate, Copy/Paste/Delete/Undo</td><td>Drawing modifications</td></tr>');
    printWin.document.write('<tr><td style="font-weight:bold;">🖱 Select &amp; Navigate</td><td>Click select, Box select, Pan, Zoom, Grid, Measure, Area, Array Copy</td><td>Canvas navigation &amp; selection</td></tr>');
    printWin.document.write('<tr><td style="font-weight:bold;">🌀 HVAC</td><td>Ducts, VAV (Rect/Oval/SL), Dampers, Flex Connect, AHU Plenum, Equipment SA/RA</td><td>HVAC ductwork design</td></tr>');
    printWin.document.write('<tr><td style="font-weight:bold;">⚡ Electrical</td><td>Sockets, DB panels, Circuits, Auto-Loop, Lights, Raceways, Conduits, Cable Trays</td><td>Electrical layout design</td></tr>');
    printWin.document.write('<tr><td style="font-weight:bold;">🔧 Plumbing</td><td>Draw pipe, Fixtures, Valves, Elevation, Schedule, BOQ</td><td>Plumbing layout design</td></tr>');
    printWin.document.write('<tr><td style="font-weight:bold;">🔥 Fire</td><td>Sprinklers (place/edit/connect/auto), Hazard, Valves, Array Copy, BOQ</td><td>Fire protection layout</td></tr>');
    printWin.document.write('<tr><td style="font-weight:bold;">📡 LV/ELV</td><td>FAS, CCTV, Access Control, PA, WiFi, BMS, Gas Suppression, VESDA</td><td>Low voltage systems</td></tr>');
    printWin.document.write('<tr><td style="font-weight:bold;">🏛 Architecture</td><td>Walls, Partitions, Doors, Windows, Stairs, Ceilings, Roofs, Finishes</td><td>Architectural layout</td></tr>');
    printWin.document.write('<tr><td style="font-weight:bold;">⌨ Shortcuts</td><td>All keyboard shortcuts: M, R, Del, Ctrl+Z/Y/C/V, F, G, L, O, H, E</td><td>Quick reference card</td></tr>');
    printWin.document.write('<tr><td style="font-weight:bold;">📐 Alignment</td><td>Blue/Green guides, Snap threshold, Diamond markers, Move snap</td><td>Precision placement</td></tr>');
    printWin.document.write('</table></div>');
    printWin.document.write('<p style="font-size:9pt;color:#666;margin-top:8px;font-style:italic;">💡 Tip: Keep the Help Menu open while learning new commands. The popup does not block canvas interaction — you can read instructions and practice simultaneously.</p>');
    printWin.document.write('</div></div>');
    // FOOTER
    printWin.document.write('<div class="footer">' + _boqDeveloper + ' | Version 9.22 Build 42 | ' + new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) + '</div>');
    printWin.document.write('<script>setTimeout(function(){window.print();},600);<\/script></body></html>');
    printWin.document.close();
}
// ═══════════════════════════════════════════════════════════════════════
// ═══ FIRE PIPE SIZING CALCULATOR POPUP ═══════════════════════════════
// ═══════════════════════════════════════════════════════════════════════
function showFirePipeCalc() {
    var old = document.getElementById('firePipeCalcPop');
    if (old)
        old.remove();
    // Auto-size pipes first
    var sizeResult = autoSizeFirePipes();
    // Then calculate hydraulics
    var hyd = calcFireHydraulics();
    var hz = FIRE_HAZARD[currentFireHazard] || FIRE_HAZARD.ordinary_I;
    var sched = FIRE_PIPE_SCHEDULE[currentFireHazard] || FIRE_PIPE_SCHEDULE.ordinary_I;
    var firePipes = PP.filter(function (p) { return PIPE_SYS[p.sys] && PIPE_SYS[p.sys].isFire; });
    var spks = PX.filter(function (f) { return PLUMB_FIX[f.fxType] && PLUMB_FIX[f.fxType]._isSprinkler; });
    var m = document.createElement('div');
    m.id = 'firePipeCalcPop';
    m.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.45);z-index:100002;max-height:92vh;overflow:hidden;width:96%;max-width:1050px;';
    var h = '<div style="background:linear-gradient(135deg,#B71C1C,#D50000);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;">';
    h += '<div><div style="font-weight:700;font-size:1rem;">🔥 Fire Pipe Sizing & Hydraulic Calculator</div>';
    h += '<div style="font-size:0.6rem;opacity:0.9;">NBC 2016 Part-IV | IS:15105 | NFPA 13 | Hazen-Williams</div></div>';
    h += '<div style="display:flex;gap:4px;">';
    h += '<button onclick="autoSizeFirePipes();draw();showFirePipeCalc();" style="padding:4px 10px;background:#FF6D00;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.6rem;font-weight:700;">🔄 Re-Size All</button>';
    h += '<button onclick="exportFireCalcPDF()" style="padding:4px 10px;background:#1565C0;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.6rem;font-weight:700;">📄 HTML Report</button>';
    h += '<button onclick="document.getElementById(\'firePipeCalcPop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:4px 12px;border-radius:4px;cursor:pointer;font-weight:700;">✕</button>';
    h += '</div></div>';
    h += '<div style="padding:14px 16px;overflow-y:auto;max-height:calc(92vh - 60px);">';
    // ── Summary Cards ──
    h += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:12px;">';
    h += '<div style="background:#FFEBEE;border-radius:8px;padding:10px;border-left:4px solid #D50000;"><div style="font-size:0.6rem;color:#999;">Hazard</div><div style="font-weight:700;font-size:0.85rem;color:#B71C1C;">' + hz.name + '</div></div>';
    h += '<div style="background:#FFEBEE;border-radius:8px;padding:10px;border-left:4px solid #D50000;"><div style="font-size:0.6rem;color:#999;">Total Sprinklers</div><div style="font-weight:700;font-size:1.1rem;color:#D50000;">' + spks.length + '</div></div>';
    h += '<div style="background:#FFEBEE;border-radius:8px;padding:10px;border-left:4px solid #D50000;"><div style="font-size:0.6rem;color:#999;">Fire Pipes</div><div style="font-weight:700;font-size:1.1rem;color:#D50000;">' + firePipes.length + '</div><div style="font-size:0.55rem;color:#999;">' + sizeResult.sized + ' auto-sized</div></div>';
    h += '<div style="background:#FFF3E0;border-radius:8px;padding:10px;border-left:4px solid #E65100;"><div style="font-size:0.6rem;color:#999;">Design Flow</div><div style="font-weight:700;font-size:1.1rem;color:#E65100;">' + hyd.totalFlow + ' L/min</div><div style="font-size:0.55rem;color:#999;">' + hyd.numSpk + ' spk × ' + hyd.qPerSpk + ' L/min</div></div>';
    h += '<div style="background:#E3F2FD;border-radius:8px;padding:10px;border-left:4px solid #1565C0;"><div style="font-size:0.6rem;color:#999;">Total Pressure</div><div style="font-weight:700;font-size:1.1rem;color:#1565C0;">' + hyd.totalPressure + ' bar</div><div style="font-size:0.55rem;color:#999;">' + hyd.pumpHead + ' mWC</div></div>';
    h += '<div style="background:#E8F5E9;border-radius:8px;padding:10px;border-left:4px solid #2E7D32;"><div style="font-size:0.6rem;color:#999;">C-Factor</div><div style="font-weight:700;font-size:1.1rem;color:#2E7D32;">' + hyd.cFactor + '</div><div style="font-size:0.55rem;color:#999;">Hazen-Williams</div></div>';
    h += '<div style="background:#FFF3E0;border-radius:8px;padding:10px;border-left:4px solid #E65100;"><div style="font-size:0.6rem;color:#999;">Flexidrops</div><div style="font-weight:700;font-size:1.1rem;color:#E65100;">' + (hyd.flexCount || 0) + '</div><div style="font-size:0.55rem;color:#999;">ΔP ' + (hyd.flexidropLoss || 0) + ' bar</div></div>';
    h += '<div style="background:#F3E5F5;border-radius:8px;padding:10px;border-left:4px solid #6A1B9A;"><div style="font-size:0.6rem;color:#999;">Fire Valves</div><div style="font-weight:700;font-size:1.1rem;color:#6A1B9A;">' + (hyd.valveDetails ? hyd.valveDetails.length : 0) + '</div><div style="font-size:0.55rem;color:#999;">ΔP ' + (hyd.valveLoss || 0) + ' bar</div></div>';
    h += '</div>';
    // ── Pipe Schedule Reference Table ──
    h += '<div style="background:#FFF8E1;border-radius:8px;padding:10px;margin-bottom:12px;border:1px solid #FFE082;">';
    h += '<h4 style="color:#E65100;font-size:0.8rem;margin-bottom:6px;">📋 Pipe Schedule — ' + hz.name + ' (' + sched.ref + ')</h4>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">';
    // Branch table
    h += '<div><div style="font-size:0.65rem;font-weight:700;color:#B71C1C;margin-bottom:3px;">Branch Lines</div>';
    h += '<table style="width:100%;border-collapse:collapse;font-size:0.6rem;"><tr style="background:#B71C1C;color:#fff;"><th style="padding:2px 4px;">DN (mm)</th><th style="padding:2px 4px;">Max Sprinklers</th></tr>';
    sched.branch.forEach(function (r) { h += '<tr style="border-bottom:1px solid #eee;"><td style="padding:2px 4px;font-weight:700;">Ø' + r.dn + '</td><td style="padding:2px 4px;text-align:center;">' + r.maxSpk + '</td></tr>'; });
    h += '</table></div>';
    // Main table
    h += '<div><div style="font-size:0.65rem;font-weight:700;color:#1565C0;margin-bottom:3px;">Main / Cross Main / Riser</div>';
    h += '<table style="width:100%;border-collapse:collapse;font-size:0.6rem;"><tr style="background:#1565C0;color:#fff;"><th style="padding:2px 4px;">DN (mm)</th><th style="padding:2px 4px;">Max Sprinklers</th></tr>';
    sched.main.forEach(function (r) { h += '<tr style="border-bottom:1px solid #eee;"><td style="padding:2px 4px;font-weight:700;">Ø' + r.dn + '</td><td style="padding:2px 4px;text-align:center;">' + r.maxSpk + '</td></tr>'; });
    h += '</table></div></div>';
    h += '<div style="font-size:0.58rem;color:#888;margin-top:6px;">Max sprinklers per branch: ' + sched.maxPerBranch + ' | Riser min: Ø' + sched.riserMin + 'mm | Standpipe min: Ø' + sched.standpipeMin + 'mm</div>';
    h += '</div>';
    // ── Hydraulic Calculation Results ──
    h += '<div style="background:#E3F2FD;border-radius:8px;padding:10px;margin-bottom:12px;border:1px solid #90CAF9;">';
    h += '<h4 style="color:#1565C0;font-size:0.8rem;margin-bottom:6px;">📊 Hydraulic Calculation — Hazen-Williams (IS:15105 Cl.14 / NFPA 13 Ch.23)</h4>';
    h += '<table style="width:100%;border-collapse:collapse;font-size:0.65rem;">';
    h += '<tr style="background:#1565C0;color:#fff;"><th style="padding:3px 5px;">Parameter</th><th style="padding:3px 5px;">Value</th><th style="padding:3px 5px;">Reference</th></tr>';
    h += '<tr style="background:#f0f8ff;"><td style="padding:3px 5px;">Design Density</td><td style="padding:3px 5px;font-weight:700;">' + hz.designDensity + ' mm/min</td><td style="padding:3px 5px;">IS:15105 Table 1</td></tr>';
    h += '<tr><td style="padding:3px 5px;">Design Area</td><td style="padding:3px 5px;font-weight:700;">' + hz.designArea + ' m²</td><td style="padding:3px 5px;">IS:15105 Table 1 / NFPA 13 §11.2</td></tr>';
    h += '<tr style="background:#f0f8ff;"><td style="padding:3px 5px;">Design Sprinklers</td><td style="padding:3px 5px;font-weight:700;">' + hyd.numSpk + '</td><td style="padding:3px 5px;">Ceil(' + hz.designArea + '/' + hz.maxArea + ')</td></tr>';
    h += '<tr><td style="padding:3px 5px;">Flow per Sprinkler (Q=K√P)</td><td style="padding:3px 5px;font-weight:700;">' + hyd.qPerSpk + ' L/min</td><td style="padding:3px 5px;">K=' + ((spks.length > 0 && SPRINKLER_DB[spks[0]._sprinklerType || 'SSP']) ? SPRINKLER_DB[spks[0]._sprinklerType || 'SSP'].kFactor : 80) + ', P=0.5 bar</td></tr>';
    h += '<tr style="background:#f0f8ff;"><td style="padding:3px 5px;font-weight:700;">Total Design Flow</td><td style="padding:3px 5px;font-weight:700;color:#D50000;">' + hyd.totalFlow + ' L/min (' + Math.round(hyd.totalFlow / 60) + ' L/s)</td><td style="padding:3px 5px;">IS:15105 Cl.14</td></tr>';
    h += '</table></div>';
    // ── COMPREHENSIVE PRESSURE LOSS BREAKDOWN ──
    h += '<div style="background:#fff;border-radius:8px;padding:12px;margin-bottom:12px;border:2px solid #B71C1C;">';
    h += '<h4 style="color:#B71C1C;font-size:0.85rem;margin-bottom:8px;">🔥 PRESSURE LOSS BREAKDOWN — Worst-Case Path</h4>';
    // Visual bar chart
    var _barTotal = hyd.totalPressure || 1;
    h += '<div style="display:flex;height:30px;border-radius:6px;overflow:hidden;margin-bottom:10px;border:1px solid #ddd;">';
    if (hyd.breakdown) {
        hyd.breakdown.forEach(function (b) {
            var pct = Math.max(1, (b.value / _barTotal * 100).toFixed(1));
            if (b.value > 0)
                h += '<div style="width:' + pct + '%;background:' + b.color + ';display:flex;align-items:center;justify-content:center;color:#fff;font-size:0.5rem;font-weight:700;min-width:2px;" title="' + b.item + ': ' + b.value + ' bar">' + (pct > 8 ? b.value : '') + '</div>';
        });
    }
    h += '</div>';
    // Table
    h += '<table style="width:100%;border-collapse:collapse;font-size:0.65rem;">';
    h += '<tr style="background:#37474F;color:#fff;"><th style="padding:4px 6px;text-align:left;">Component</th><th style="padding:4px 6px;text-align:right;">ΔP (bar)</th><th style="padding:4px 6px;text-align:right;">ΔP (mWC)</th><th style="padding:4px 6px;text-align:right;">%</th><th style="padding:4px 6px;">Note</th></tr>';
    if (hyd.breakdown) {
        var _alt = false;
        hyd.breakdown.forEach(function (b) {
            var mwc = (b.value * 10.2).toFixed(1);
            var pct = (b.value / _barTotal * 100).toFixed(1);
            h += '<tr style="border-bottom:1px solid #eee;' + (_alt ? 'background:#f8f8f8;' : '') + '"><td style="padding:4px 6px;"><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:' + b.color + ';margin-right:4px;vertical-align:middle;"></span>' + b.item + '</td><td style="padding:4px 6px;text-align:right;font-weight:700;">' + b.value.toFixed(3) + '</td><td style="padding:4px 6px;text-align:right;">' + mwc + '</td><td style="padding:4px 6px;text-align:right;">' + pct + '%</td><td style="padding:4px 6px;color:#777;font-size:0.55rem;">' + b.note + '</td></tr>';
            _alt = !_alt;
        });
    }
    h += '<tr style="background:#FFEBEE;font-weight:700;border-top:2px solid #B71C1C;"><td style="padding:5px 6px;font-size:0.75rem;">TOTAL SYSTEM PRESSURE</td><td style="padding:5px 6px;text-align:right;font-size:0.85rem;color:#B71C1C;">' + hyd.totalPressure + ' bar</td><td style="padding:5px 6px;text-align:right;font-size:0.85rem;color:#B71C1C;">' + hyd.pumpHead + ' mWC</td><td style="padding:5px 6px;text-align:right;">100%</td><td style="padding:5px 6px;color:#B71C1C;">NBC 2016 Part-IV</td></tr>';
    h += '</table>';
    // Duration & Tank
    h += '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:10px;">';
    h += '<div style="background:#FFF3E0;padding:8px;border-radius:6px;text-align:center;"><div style="font-size:0.55rem;color:#999;">Duration</div><div style="font-weight:700;color:#E65100;">' + hz.duration + ' min</div></div>';
    h += '<div style="background:#E8F5E9;padding:8px;border-radius:6px;text-align:center;"><div style="font-size:0.55rem;color:#999;">Tank Capacity</div><div style="font-weight:700;color:#2E7D32;">' + Math.round(hyd.totalFlow * hz.duration / 1000) + ' m³</div></div>';
    h += '<div style="background:#E3F2FD;padding:8px;border-radius:6px;text-align:center;"><div style="font-size:0.55rem;color:#999;">Pump Head Req.</div><div style="font-weight:700;color:#1565C0;">' + hyd.pumpHead + ' mWC</div></div>';
    h += '</div>';
    h += '</div>';
    // ── FLEXIDROP DETAIL TABLE ──
    if (hyd.flexDetails && hyd.flexDetails.length > 0) {
        h += '<div style="background:#FFF3E0;border-radius:8px;padding:10px;margin-bottom:12px;border:1px solid #FFE0B2;">';
        h += '<h4 style="color:#E65100;font-size:0.8rem;margin-bottom:6px;">🔗 Flexidrop / Drop Pipe Details (' + hyd.flexCount + ')</h4>';
        h += '<table style="width:100%;border-collapse:collapse;font-size:0.6rem;">';
        h += '<tr style="background:#E65100;color:#fff;"><th style="padding:3px 5px;">Drop Pipe</th><th style="padding:3px 5px;">Type</th><th style="padding:3px 5px;">Length</th><th style="padding:3px 5px;">ΔP (bar)</th><th style="padding:3px 5px;">Sprinkler</th></tr>';
        hyd.flexDetails.forEach(function (fd, fi) {
            h += '<tr style="border-bottom:1px solid #eee;' + (fi % 2 ? 'background:#FFF8E1;' : '') + '"><td style="padding:3px 5px;font-weight:700;">' + fd.tag + '</td><td style="padding:3px 5px;">' + fd.name + '</td><td style="padding:3px 5px;">' + fd.len + 'mm</td><td style="padding:3px 5px;font-weight:700;">' + fd.loss.toFixed(3) + '</td><td style="padding:3px 5px;">' + fd.fixture + '</td></tr>';
        });
        h += '</table></div>';
    }
    // ── VALVE DETAIL TABLE ──
    if (hyd.valveDetails && hyd.valveDetails.length > 0) {
        h += '<div style="background:#F3E5F5;border-radius:8px;padding:10px;margin-bottom:12px;border:1px solid #CE93D8;">';
        h += '<h4 style="color:#6A1B9A;font-size:0.8rem;margin-bottom:6px;">🔧 Fire Valve Losses (' + hyd.valveDetails.length + ')</h4>';
        h += '<table style="width:100%;border-collapse:collapse;font-size:0.6rem;">';
        h += '<tr style="background:#6A1B9A;color:#fff;"><th style="padding:3px 5px;">Tag</th><th style="padding:3px 5px;">Type</th><th style="padding:3px 5px;">Size</th><th style="padding:3px 5px;">Eq.Length</th><th style="padding:3px 5px;">ΔP (bar)</th></tr>';
        hyd.valveDetails.forEach(function (vd, vi) {
            h += '<tr style="border-bottom:1px solid #eee;' + (vi % 2 ? 'background:#F8F0FF;' : '') + '"><td style="padding:3px 5px;font-weight:700;">' + vd.tag + '</td><td style="padding:3px 5px;">' + vd.name + '</td><td style="padding:3px 5px;">Ø' + vd.size + '</td><td style="padding:3px 5px;">' + vd.eqLen.toFixed(1) + 'm</td><td style="padding:3px 5px;font-weight:700;">' + vd.loss + '</td></tr>';
        });
        h += '</table></div>';
    }
    // ── Per-Pipe Detail Table ──
    if (hyd.pipes.length > 0) {
        h += '<div style="background:#fff;border-radius:8px;padding:10px;margin-bottom:12px;border:1px solid #ddd;">';
        h += '<h4 style="color:#333;font-size:0.8rem;margin-bottom:6px;">🔧 Pipe Segment Details (' + hyd.pipes.length + ' segments)</h4>';
        h += '<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:0.6rem;">';
        h += '<tr style="background:#37474F;color:#fff;"><th style="padding:3px 4px;">Tag</th><th style="padding:3px 4px;">System</th><th style="padding:3px 4px;">Size</th><th style="padding:3px 4px;">Length</th><th style="padding:3px 4px;">Spk↓</th><th style="padding:3px 4px;">Flow (L/min)</th><th style="padding:3px 4px;">Vel (m/s)</th><th style="padding:3px 4px;">Fit EqL</th><th style="padding:3px 4px;">ΔP (bar)</th><th style="padding:3px 4px;">Status</th></tr>';
        hyd.pipes.forEach(function (pp) {
            var velOk = pp.vel <= 6.0; // IS:15105 max 6 m/s for branches, 10 m/s for mains
            var maxVel = (pp.sys === 'FSM' || pp.sys === 'FHM') ? 10 : 6;
            velOk = pp.vel <= maxVel;
            var cls = velOk ? '' : 'background:#FFEBEE;';
            h += '<tr style="border-bottom:1px solid #eee;' + cls + '">';
            h += '<td style="padding:3px 4px;font-weight:700;">' + pp.tag + '</td>';
            h += '<td style="padding:3px 4px;">' + pp.sys + '</td>';
            h += '<td style="padding:3px 4px;font-weight:700;">Ø' + pp.size + '</td>';
            h += '<td style="padding:3px 4px;">' + pp.len.toFixed(2) + ' bar</td>';
            h += '<td style="padding:3px 4px;text-align:center;">' + pp.spkDown + '</td>';
            h += '<td style="padding:3px 4px;">' + pp.flow.toFixed(1) + '</td>';
            h += '<td style="padding:3px 4px;' + (velOk ? 'color:#2E7D32' : 'color:#D50000;font-weight:700') + '">' + pp.vel.toFixed(2) + '</td>';
            h += '<td style="padding:3px 4px;">' + pp.fitEqL.toFixed(1) + ' bar</td>';
            h += '<td style="padding:3px 4px;">' + pp.frictionBar.toFixed(4) + '</td>';
            h += '<td style="padding:3px 4px;">' + (velOk ? '<span style="color:#2E7D32;font-weight:700;">✓</span>' : '<span style="color:#D50000;font-weight:700;">⚠ V>' + maxVel + '</span>') + '</td>';
            h += '</tr>';
        });
        h += '</table></div></div>';
    }
    // ═══ CRITICAL PATH HYDRAULIC CALCULATION (Source → Most Remote Sprinkler) ═══
    (function () {
        var sourceP = 5;
        var _srcs = PP.filter(function (p) { return p._isSource; });
        if (_srcs.length > 0)
            sourceP = _srcs[0]._sourceBar || _srcs[0]._sourceP || 5;
        var _hz2 = FIRE_HAZARD[currentFireHazard] || FIRE_HAZARD.ordinary_I;
        var _maxAreaSpk = _hz2.maxArea || 12.1;
        var _designArea = _hz2.designArea || 139;
        var _designSpkCount = Math.ceil(_designArea / _maxAreaSpk);
        if (_designSpkCount < 4)
            _designSpkCount = 4;
        _designSpkCount = Math.min(_designSpkCount, spks.length);
        var _kFactor = 80;
        if (spks.length > 0) {
            var _st2 = spks[0]._sprinklerType || spks[0].fxType?.replace('SPK_', '') || 'SSP';
            var _sDB2 = (typeof SPRINKLER_DB !== 'undefined') ? SPRINKLER_DB[_st2] : null;
            if (_sDB2)
                _kFactor = _sDB2.kFactor || 80;
        }
        var _qPerSpk = _kFactor * Math.sqrt(0.5);
        var _designFlow = _designSpkCount * _qPerSpk;
        var mat0 = firePipes.length > 0 ? (firePipes[0].material || 'MS') : 'MS';
        var CF = { CPVC: 150, CPVCF: 150, UPVC: 150, PPR: 150, GI: 120, MS: 120, MSRED: 120, MSGALV: 120, MSSCH40: 120, MSSCH80: 100, SS: 140, CI: 130, PE: 150, HDPE: 150 };
        var Cval = CF[mat0] || 120;
        // Build fire adjacency graph
        var fg2 = {};
        firePipes.forEach(function (p) { fg2[p.tag] = { pipe: p, parent: null, children: [] }; });
        firePipes.forEach(function (p) {
            firePipes.forEach(function (dp) {
                if (dp === p)
                    return;
                var d = Math.sqrt((p.end.x - dp.start.x) ** 2 + (p.end.y - dp.start.y) ** 2);
                if (d < 35) {
                    if (fg2[p.tag].children.indexOf(dp.tag) < 0)
                        fg2[p.tag].children.push(dp.tag);
                }
            });
        });
        // BFS from sources to set parents
        var srcTags = [];
        firePipes.forEach(function (p) { if (p._isSource)
            srcTags.push(p.tag); });
        if (srcTags.length === 0) {
            var maxPA = 0;
            firePipes.forEach(function (p) { if ((p._pressureAvail || 0) > maxPA)
                maxPA = p._pressureAvail; });
            firePipes.forEach(function (p) { if (p._pressureAvail >= maxPA - 0.01)
                srcTags.push(p.tag); });
        }
        var vis2 = {};
        var q2 = [];
        srcTags.forEach(function (st) { vis2[st] = true; q2.push(st); });
        while (q2.length > 0) {
            var ct2 = q2.shift();
            var cn2 = fg2[ct2];
            if (!cn2)
                continue;
            cn2.children.forEach(function (dt) {
                if (vis2[dt])
                    return;
                vis2[dt] = true;
                fg2[dt].parent = ct2;
                q2.push(dt);
            });
            // Also check reverse connections
            firePipes.forEach(function (dp) {
                if (vis2[dp.tag])
                    return;
                var d1 = Math.sqrt((cn2.pipe.end.x - dp.start.x) ** 2 + (cn2.pipe.end.y - dp.start.y) ** 2);
                var d2 = Math.sqrt((cn2.pipe.end.x - dp.end.x) ** 2 + (cn2.pipe.end.y - dp.end.y) ** 2);
                var d3 = Math.sqrt((cn2.pipe.start.x - dp.start.x) ** 2 + (cn2.pipe.start.y - dp.start.y) ** 2);
                if (Math.min(d1, d2, d3) < 35) {
                    vis2[dp.tag] = true;
                    fg2[dp.tag].parent = ct2;
                    q2.push(dp.tag);
                }
            });
        }
        // Find most remote pipe by cumulative length
        var remotePipe = null;
        var maxCL = 0;
        firePipes.forEach(function (p) {
            if (p._cumLenFromSource > maxCL && !p._isEstimated) {
                maxCL = p._cumLenFromSource;
                remotePipe = p;
            }
        });
        // Also find lowest pressure pipe
        var critPipe = null;
        var minAv = 999;
        firePipes.forEach(function (p) {
            if (p._pressureAvail !== undefined && p._pressureAvail < minAv && !p._isEstimated) {
                minAv = p._pressureAvail;
                critPipe = p;
            }
        });
        var tracePipe = remotePipe || critPipe;
        // Trace path back to source
        var pathPipes = [];
        if (tracePipe) {
            var cur = tracePipe.tag;
            var safety = 0;
            while (cur && safety < 200) {
                if (fg2[cur])
                    pathPipes.unshift(fg2[cur].pipe);
                cur = fg2[cur] ? fg2[cur].parent : null;
                safety++;
            }
        }
        // Gather fittings near each pipe on path
        function getFittingsOnPipe(pipe) {
            var fits = [];
            PF.forEach(function (pf) {
                if (!PIPE_SYS[pf.sys] || !PIPE_SYS[pf.sys].isFire)
                    return;
                var mx = (pipe.start.x + pipe.end.x) / 2, my = (pipe.start.y + pipe.end.y) / 2;
                var d = Math.sqrt((pf.x - mx) ** 2 + (pf.y - my) ** 2);
                // Also check proximity to start/end
                var d1 = Math.sqrt((pf.x - pipe.start.x) ** 2 + (pf.y - pipe.start.y) ** 2);
                var d2 = Math.sqrt((pf.x - pipe.end.x) ** 2 + (pf.y - pipe.end.y) ** 2);
                if (Math.min(d, d1, d2) < 50) {
                    fits.push({ tag: pf.tag || '', type: pf.tp || 'elbow90', sys: pf.sys });
                }
            });
            return fits;
        }
        // Get sprinkler connected to drop pipe
        function getSprinklerOnDrop(pipe) {
            var result = null;
            spks.forEach(function (s) {
                var d = Math.sqrt((s.x - pipe.end.x) ** 2 + (s.y - pipe.end.y) ** 2);
                var d2 = Math.sqrt((s.x - pipe.start.x) ** 2 + (s.y - pipe.start.y) ** 2);
                if (Math.min(d, d2) < 50)
                    result = s;
            });
            return result;
        }
        // Get flexidrop info for a drop pipe
        function getFlexidropOnPipe(pipe) {
            if (!pipe._isFireDrop && pipe.sys !== 'FSD')
                return null;
            var fdKey = pipe._flexidrop || null;
            if (fdKey && typeof FLEXIDROP_DB !== 'undefined')
                return { key: fdKey, data: FLEXIDROP_DB[fdKey] };
            // Check if any flexidrop is stored
            if (window._flexidropInfo && window._flexidropInfo[pipe.tag])
                return { key: 'custom', data: window._flexidropInfo[pipe.tag] };
            return null;
        }
        // ── Render the section ──
        h += '<div style="background:#fff;border:2px solid #D50000;border-radius:10px;margin-bottom:12px;overflow:hidden;">';
        h += '<div style="background:linear-gradient(135deg,#B71C1C,#D50000);color:#fff;padding:10px 14px;">';
        h += '<div style="font-weight:700;font-size:0.9rem;">📐 Critical Path — Detailed Hydraulic Calculation</div>';
        h += '<div style="font-size:0.6rem;opacity:0.9;">Source → Most Remote Point | Pipe Sections, Nodes, Fittings, Flexidrops, Sprinkler ΔP</div></div>';
        h += '<div style="padding:12px;">';
        // Design area summary cards
        h += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(105px,1fr));gap:5px;margin-bottom:12px;">';
        var sumCards = [
            { l: 'Hazard', v: _hz2.abbr || _hz2.name, c: '#B71C1C', bg: '#FFEBEE' },
            { l: 'Design Area', v: _designArea + ' m²', c: '#1565C0', bg: '#E3F2FD' },
            { l: 'Simult. Spk', v: _designSpkCount, c: '#0D47A1', bg: '#E3F2FD' },
            { l: 'K-Factor', v: _kFactor, c: '#6A1B9A', bg: '#F3E5F5' },
            { l: 'Q/Spk', v: _qPerSpk.toFixed(1) + ' L/m', c: '#E65100', bg: '#FFF3E0' },
            { l: 'Design Flow', v: Math.round(_designFlow) + ' L/m', c: '#C62828', bg: '#FFCDD2' },
            { l: 'Source P', v: sourceP + ' bar', c: '#1B5E20', bg: '#E8F5E9' },
            { l: 'C-Factor', v: Cval, c: '#2E7D32', bg: '#E8F5E9' }
        ];
        sumCards.forEach(function (sc) {
            h += '<div style="background:' + sc.bg + ';padding:6px;border-radius:5px;text-align:center">';
            h += '<div style="font-size:0.48rem;color:#666">' + sc.l + '</div>';
            h += '<div style="font-weight:700;font-size:0.78rem;color:' + sc.c + '">' + sc.v + '</div></div>';
        });
        h += '</div>';
        if (pathPipes.length === 0) {
            h += '<div style="padding:16px;color:#999;text-align:center;font-size:0.8rem;">⚠ No calculable critical path found. Run source-based sizing (🔥Calc → Select Source → Recalculate) first.</div>';
        }
        else {
            h += '<div style="font-size:0.65rem;color:#666;margin-bottom:8px;">Path: <strong>' + pathPipes.length + ' sections</strong> from source to <strong>' + (tracePipe ? tracePipe.tag : '?') + '</strong> (cumulative length: ' + maxCL.toFixed(1) + 'm)</div>';
            // ═══ MAIN CALCULATION TABLE ═══
            h += '<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:0.58rem;font-family:JetBrains Mono,monospace;">';
            h += '<thead><tr style="background:#B71C1C;color:#fff;">';
            var thStyle = 'padding:4px 2px;border:1px solid rgba(255,255,255,0.3);white-space:nowrap;text-align:center;font-size:0.52rem';
            ['S.No', 'Node→Node', 'Tag', 'Type', 'Ø mm', 'L (m)', 'Fittings', 'Eq.L Fit (m)', 'Total L (m)', 'Spk↓', 'Flow L/min', 'Vel m/s', 'ΔP Pipe', 'ΔP Fittings', 'ΔP Section', 'Cum ΔP', 'P Avail'].forEach(function (th) {
                h += '<th style="' + thStyle + '">' + th + '</th>';
            });
            h += '</tr></thead><tbody>';
            var cumDP = 0;
            var sNo = 1;
            // Process each pipe section
            pathPipes.forEach(function (p, i) {
                var dia = (p._suggestedSize || p.size || 25);
                var diaM = dia / 1000;
                var len = p._calcLenM || 0.5;
                var spkDown = p._fireSpkDown || 1;
                if (p.sys === 'FSD')
                    spkDown = 1;
                var effSpk = Math.min(spkDown, _designSpkCount);
                var flowLPM = effSpk * _qPerSpk;
                // Get fittings on this pipe
                var fits = getFittingsOnPipe(p);
                var fitEqL = 0;
                var fitNames = [];
                fits.forEach(function (f) {
                    var fType = f.type === 'elbow90' ? 'elbow90' : f.type === 'elbow45' ? 'elbow45' : f.type === 'tee' ? 'tee_brn' : (f.type === 'cross' ? 'cross' : 'tee_flow');
                    var eql = getEqLen(fType, dia);
                    fitEqL += eql;
                    var fLabel = f.type === 'elbow90' ? 'E90' : (f.type === 'elbow45' ? 'E45' : (f.type === 'tee' ? 'Tee' : (f.type === 'cross' ? 'Cross' : 'Fit')));
                    fitNames.push(fLabel + '(' + eql.toFixed(1) + 'm)');
                });
                var totalEqL = len + fitEqL;
                // H-W calculation
                var pipeLoss = hazenWilliams(flowLPM, dia, Cval, len);
                var fitLoss = hazenWilliams(flowLPM, dia, Cval, fitEqL);
                var sectionLoss = pipeLoss + fitLoss;
                cumDP += sectionLoss;
                var pAvail = Math.max(0, sourceP - cumDP);
                var vel = pipeVelocity(flowLPM, dia);
                var nodeFrom = i === 0 ? 'SOURCE' : pathPipes[i - 1].tag;
                var typeLabel = p.sys === 'FSM' ? 'Main' : (p.sys === 'FSB' ? 'Branch' : (p.sys === 'FSD' ? 'Drop' : 'Pipe'));
                var typeBg = p.sys === 'FSM' ? '#D50000' : (p.sys === 'FSD' ? '#FF6D00' : '#E65100');
                var rowBg = i % 2 === 0 ? '#fff' : '#FAFAFA';
                if (p.sys === 'FSD')
                    rowBg = '#FFF8F0';
                if (pAvail < 0.5)
                    rowBg = '#FFF0F0';
                var velColor = vel > 6 ? '#C62828' : (vel > 3 ? '#E65100' : '#2E7D32');
                var tdS = 'padding:3px 2px;border:1px solid #eee;text-align:center';
                h += '<tr style="background:' + rowBg + '">';
                h += '<td style="' + tdS + ';font-weight:700">' + sNo + '</td>';
                h += '<td style="' + tdS + ';font-size:0.5rem;text-align:left;max-width:80px;overflow:hidden">' + nodeFrom + '→' + p.tag + '</td>';
                h += '<td style="' + tdS + ';font-weight:700;color:#B71C1C">' + p.tag + '</td>';
                h += '<td style="' + tdS + '"><span style="padding:1px 3px;border-radius:3px;font-size:0.45rem;font-weight:700;background:' + typeBg + ';color:#fff">' + typeLabel + '</span></td>';
                h += '<td style="' + tdS + ';font-weight:700">' + dia + '</td>';
                h += '<td style="' + tdS + '">' + len.toFixed(2) + '</td>';
                h += '<td style="' + tdS + ';font-size:0.48rem;text-align:left;max-width:100px">' + (fitNames.length > 0 ? fitNames.join(', ') : '—') + '</td>';
                h += '<td style="' + tdS + '">' + (fitEqL > 0 ? fitEqL.toFixed(2) : '—') + '</td>';
                h += '<td style="' + tdS + ';font-weight:600">' + totalEqL.toFixed(2) + '</td>';
                h += '<td style="' + tdS + ';color:#1565C0;font-weight:700">' + (effSpk < spkDown ? effSpk + '/' + spkDown : '' + effSpk) + '</td>';
                h += '<td style="' + tdS + ';font-weight:700">' + flowLPM.toFixed(1) + '</td>';
                h += '<td style="' + tdS + ';color:' + velColor + '">' + vel.toFixed(2) + '</td>';
                h += '<td style="' + tdS + '">' + pipeLoss.toFixed(4) + '</td>';
                h += '<td style="' + tdS + ';color:#E65100">' + (fitLoss > 0 ? fitLoss.toFixed(4) : '—') + '</td>';
                h += '<td style="' + tdS + ';font-weight:700;color:#B71C1C">' + sectionLoss.toFixed(4) + '</td>';
                h += '<td style="' + tdS + ';font-weight:600;color:#D50000">' + cumDP.toFixed(4) + '</td>';
                h += '<td style="' + tdS + ';font-weight:700;color:' + (pAvail < 0.5 ? '#C62828' : '#2E7D32') + '">' + pAvail.toFixed(3) + '</td>';
                h += '</tr>';
                // If this is a drop pipe, show flexidrop row
                if (p.sys === 'FSD') {
                    var fd = getFlexidropOnPipe(p);
                    if (fd && fd.data) {
                        var fdLoss = fd.data.pressLoss || 0.15;
                        cumDP += fdLoss;
                        sNo++;
                        h += '<tr style="background:#FFF3E0">';
                        h += '<td style="' + tdS + ';font-weight:700">' + sNo + '</td>';
                        h += '<td colspan="2" style="' + tdS + ';text-align:left;font-weight:600;color:#E65100">🔗 ' + (fd.data.name || 'Flexidrop') + '</td>';
                        h += '<td style="' + tdS + '"><span style="padding:1px 3px;border-radius:3px;font-size:0.45rem;font-weight:700;background:#FF6D00;color:#fff">Flexi</span></td>';
                        h += '<td style="' + tdS + '">Ø' + (fd.data.dn || 25) + '</td>';
                        h += '<td style="' + tdS + '">' + (fd.data.length ? fd.data.length / 1000 : 1.0).toFixed(2) + '</td>';
                        h += '<td style="' + tdS + ';font-size:0.48rem">' + (fd.data.connTop || '') + ' → ' + (fd.data.connBot || '') + '</td>';
                        h += '<td style="' + tdS + '">—</td><td style="' + tdS + '">—</td>';
                        h += '<td style="' + tdS + '">1</td>';
                        h += '<td style="' + tdS + '">' + _qPerSpk.toFixed(1) + '</td>';
                        h += '<td style="' + tdS + '">—</td>';
                        h += '<td colspan="2" style="' + tdS + ';color:#E65100">Manufacturer rated</td>';
                        h += '<td style="' + tdS + ';font-weight:700;color:#E65100">' + fdLoss.toFixed(4) + '</td>';
                        h += '<td style="' + tdS + ';color:#D50000">' + cumDP.toFixed(4) + '</td>';
                        h += '<td style="' + tdS + ';font-weight:700;color:' + (sourceP - cumDP < 0.5 ? '#C62828' : '#2E7D32') + '">' + (sourceP - cumDP).toFixed(3) + '</td>';
                        h += '</tr>';
                    }
                    // Show sprinkler connection
                    var spk = getSprinklerOnDrop(p);
                    if (spk) {
                        var spkInfo = PLUMB_FIX[spk.fxType];
                        var spkType = spk._sprinklerType || spk.fxType?.replace('SPK_', '') || 'SSP';
                        var spkName = (spkInfo ? spkInfo.name : 'Sprinkler');
                        sNo++;
                        h += '<tr style="background:#E8F5E9">';
                        h += '<td style="' + tdS + ';font-weight:700">' + sNo + '</td>';
                        h += '<td colspan="2" style="' + tdS + ';text-align:left;font-weight:600;color:#2E7D32">💧 ' + spkName + '</td>';
                        h += '<td style="' + tdS + '"><span style="padding:1px 3px;border-radius:3px;font-size:0.45rem;font-weight:700;background:#2E7D32;color:#fff">SPK</span></td>';
                        h += '<td style="' + tdS + '">Ø15</td>';
                        h += '<td style="' + tdS + '">—</td>';
                        h += '<td style="' + tdS + ';font-size:0.48rem">K=' + _kFactor + ' | Type: ' + spkType + '</td>';
                        h += '<td style="' + tdS + '">—</td><td style="' + tdS + '">—</td><td style="' + tdS + '">1</td>';
                        h += '<td style="' + tdS + '">' + _qPerSpk.toFixed(1) + '</td>';
                        h += '<td style="' + tdS + '">—</td>';
                        h += '<td colspan="2" style="' + tdS + ';color:#2E7D32">Min operating P</td>';
                        h += '<td style="' + tdS + ';font-weight:700;color:#D50000">—</td>';
                        h += '<td style="' + tdS + '">—</td><td style="' + tdS + '">—</td>';
                        h += '</tr>';
                    }
                }
                sNo++;
            });
            // ── SPRINKLER OPERATING PRESSURE ROW ──
            cumDP += 0.5;
            h += '<tr style="background:#C8E6C9;font-weight:700">';
            h += '<td style="' + thStyle + ';background:#2E7D32;color:#fff">—</td>';
            h += '<td colspan="4" style="padding:5px;border:1px solid #ddd;color:#1B5E20;font-size:0.6rem">💧 Sprinkler Min Operating Pressure (IS:15105 Cl.10.2)</td>';
            h += '<td colspan="8" style="padding:5px;border:1px solid #ddd;color:#666;font-size:0.52rem">Q = K×√P = ' + _kFactor + '×√0.5 = ' + _qPerSpk.toFixed(1) + ' L/min per sprinkler | P_min = 0.5 bar</td>';
            h += '<td style="padding:5px;border:1px solid #ddd;text-align:center;font-weight:700;color:#C62828;font-size:0.7rem" colspan="2">0.5000 bar</td>';
            h += '<td style="padding:5px;border:1px solid #ddd;text-align:center;font-weight:700;color:#D50000">' + cumDP.toFixed(4) + '</td>';
            h += '<td style="padding:5px;border:1px solid #ddd;text-align:center;font-weight:700;color:' + (sourceP - cumDP < 0 ? '#C62828' : '#2E7D32') + '">' + (sourceP - cumDP).toFixed(3) + '</td>';
            h += '</tr>';
            // ── TOTAL ROW ──
            h += '<tr style="background:#B71C1C;color:#fff;font-weight:700;font-size:0.7rem">';
            h += '<td colspan="13" style="padding:6px;border:1px solid rgba(255,255,255,0.3)">TOTAL CRITICAL PATH PRESSURE DROP</td>';
            h += '<td colspan="2" style="padding:6px;border:1px solid rgba(255,255,255,0.3);text-align:center;font-size:0.85rem">' + cumDP.toFixed(4) + ' bar</td>';
            h += '<td style="padding:6px;border:1px solid rgba(255,255,255,0.3);text-align:center">—</td>';
            h += '<td style="padding:6px;border:1px solid rgba(255,255,255,0.3);text-align:center;font-size:0.85rem">' + (sourceP - cumDP).toFixed(3) + ' bar</td>';
            h += '</tr>';
            h += '</tbody></table></div>';
            // ═══ PRESSURE BREAKDOWN SUMMARY ═══
            var pipeFricTotal = 0, fitFricTotal = 0, flexTotal = 0;
            pathPipes.forEach(function (p) {
                var dia2 = (p._suggestedSize || p.size || 25);
                var len2 = p._calcLenM || 0.5;
                var eff2 = Math.min(p._fireSpkDown || 1, _designSpkCount);
                if (p.sys === 'FSD')
                    eff2 = 1;
                var fl2 = eff2 * _qPerSpk;
                var fits2 = getFittingsOnPipe(p);
                var feq2 = 0;
                fits2.forEach(function (f) {
                    var fT = f.type === 'elbow90' ? 'elbow90' : f.type === 'elbow45' ? 'elbow45' : f.type === 'tee' ? 'tee_brn' : 'tee_flow';
                    feq2 += getEqLen(fT, dia2);
                });
                pipeFricTotal += hazenWilliams(fl2, dia2, Cval, len2);
                fitFricTotal += hazenWilliams(fl2, dia2, Cval, feq2);
                if (p.sys === 'FSD') {
                    var fd2 = getFlexidropOnPipe(p);
                    if (fd2 && fd2.data)
                        flexTotal += fd2.data.pressLoss || 0;
                }
            });
            h += '<div style="margin-top:10px;display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;">';
            var bdItems = [
                { l: 'Pipe Friction', v: pipeFricTotal.toFixed(4), c: '#1565C0', bg: '#E3F2FD', ic: '📏' },
                { l: 'Fitting Losses', v: fitFricTotal.toFixed(4), c: '#0277BD', bg: '#E1F5FE', ic: '🔧' },
                { l: 'Flexidrop Loss', v: flexTotal.toFixed(4), c: '#E65100', bg: '#FFF3E0', ic: '🔗' },
                { l: 'Sprinkler P_min', v: '0.5000', c: '#D50000', bg: '#FFEBEE', ic: '💧' },
                { l: 'TOTAL DROP', v: cumDP.toFixed(4), c: '#B71C1C', bg: '#FFCDD2', ic: 'Σ' },
                { l: 'REMAINING', v: (sourceP - cumDP).toFixed(3), c: sourceP - cumDP >= 0 ? '#1B5E20' : '#C62828', bg: sourceP - cumDP >= 0 ? '#C8E6C9' : '#FFCDD2', ic: sourceP - cumDP >= 0 ? '✅' : '❌' }
            ];
            bdItems.forEach(function (bd) {
                h += '<div style="background:' + bd.bg + ';padding:8px;border-radius:6px;text-align:center;border:1px solid rgba(0,0,0,0.08)">';
                h += '<div style="font-size:0.5rem;color:#666">' + bd.ic + ' ' + bd.l + '</div>';
                h += '<div style="font-weight:700;font-size:0.8rem;color:' + bd.c + '">' + bd.v + ' bar</div></div>';
            });
            h += '</div>';
            // VERDICT
            var rem = sourceP - cumDP;
            h += '<div style="margin-top:10px;padding:10px;border-radius:6px;background:' + (rem >= 0 ? '#E8F5E9' : '#FFEBEE') + ';border:2px solid ' + (rem >= 0 ? '#4CAF50' : '#EF5350') + '">';
            h += '<div style="font-weight:700;color:' + (rem >= 0 ? '#1B5E20' : '#C62828') + ';font-size:0.85rem">';
            h += (rem >= 0 ? '✅ ADEQUATE' : '❌ INADEQUATE') + ' — Source: ' + sourceP + ' bar | Required: ' + cumDP.toFixed(3) + ' bar | Remaining: ' + rem.toFixed(3) + ' bar</div>';
            if (rem < 0)
                h += '<div style="font-size:0.68rem;color:#C62828;margin-top:3px">⚠ Increase source pressure to min ' + Math.ceil(cumDP * 10) / 10 + ' bar, or upsize pipes on critical path</div>';
            h += '</div>';
            // Formula reference
            h += '<div style="margin-top:8px;padding:6px;background:#F5F5F5;border-radius:4px;font-size:0.5rem;color:#888">';
            h += '<strong>Method:</strong> H-W: P=6.06×10⁵×Q¹·⁸⁵/(C¹·⁸⁵×d⁴·⁸⁷) bar/m | Fittings: IS:15105 Tbl.10 equiv length | ';
            h += 'Q=K√P (K=' + _kFactor + ', P=0.5 bar)=' + _qPerSpk.toFixed(1) + ' L/min | Design: ' + _designSpkCount + 'spk × ' + _qPerSpk.toFixed(1) + '=' + Math.round(_designFlow) + ' L/min | ';
            h += 'Note: For OH-I (' + _hz2.designArea + 'm² / ' + _hz2.maxArea + 'm²/spk) = ' + _designSpkCount + ' sprinklers operate simultaneously';
            h += '</div>';
        }
        h += '</div></div>';
    })();
    // ── Code references ──
    h += '<div style="background:#F5F5F5;border-radius:8px;padding:10px;font-size:0.6rem;color:#666;">';
    h += '<strong>Code References:</strong><br>';
    h += '• NBC 2016 Part-IV — Fire & Life Safety, Section 5: Automatic Sprinkler Systems<br>';
    h += '• IS:15105 (Indian Standard) — Installation & Maintenance of Automatic Sprinkler Systems<br>';
    h += '• IS:3589 — ERW Steel Pipe (Fire Service), IS:1239 — Mild Steel Tubes<br>';
    h += '• NFPA 13 — Standard for Installation of Sprinkler Systems (Ch.22: Pipe Schedule, Ch.23: Hydraulic)<br>';
    h += '• Hazen-Williams Formula: P = 6.06×10⁵ × Q¹·⁸⁵ / (C¹·⁸⁵ × d⁴·⁸⁷) bar/m<br>';
    h += '• Max pipe velocity: 6 m/s (branch), 10 m/s (main) per IS:15105 Cl.14.4<br>';
    h += '• Fitting equivalent lengths per IS:15105 Table 10 / NFPA 13 Table 23.4.3.2';
    h += '</div>';
    h += '</div>';
    h += '<div style="text-align:center;padding:6px;background:#f5f5f5;color:#999;font-size:0.55rem;border-top:1px solid #eee;">' + _boqDeveloper + ' | V9.22 Build 41</div>';
    m.innerHTML = h;
    document.body.appendChild(m);
}
// Fire Calc PDF export
function exportFireCalcPDF() {
    var pw = window.open('', '_blank', 'width=1000,height=800');
    var hz = FIRE_HAZARD[currentFireHazard] || FIRE_HAZARD.ordinary_I;
    var hyd = calcFireHydraulics();
    var sched = FIRE_PIPE_SCHEDULE[currentFireHazard] || FIRE_PIPE_SCHEDULE.ordinary_I;
    var firePipes = PP.filter(function (p) { return PIPE_SYS[p.sys] && PIPE_SYS[p.sys].isFire; });
    var spks = PX.filter(function (f) { return PLUMB_FIX[f.fxType] && PLUMB_FIX[f.fxType]._isSprinkler; });
    // Build critical path
    var fg3 = {};
    var fTol3 = 60;
    firePipes.forEach(function (p) { fg3[p.tag] = { pipe: p, parent: null }; });
    firePipes.forEach(function (p) {
        firePipes.forEach(function (dp) {
            if (dp === p)
                return;
            var d1 = Math.sqrt((p.end.x - dp.start.x) ** 2 + (p.end.y - dp.start.y) ** 2);
            var d2 = Math.sqrt((p.end.x - dp.end.x) ** 2 + (p.end.y - dp.end.y) ** 2);
            var d3 = Math.sqrt((p.start.x - dp.start.x) ** 2 + (p.start.y - dp.start.y) ** 2);
            var d4 = Math.sqrt((p.start.x - dp.end.x) ** 2 + (p.start.y - dp.end.y) ** 2);
            // Check pipe body T-branch too
            var plsq = (dp.end.x - dp.start.x) ** 2 + (dp.end.y - dp.start.y) ** 2;
            var bodyDist = 999;
            if (plsq > 100) {
                var t = Math.max(0, Math.min(1, ((p.start.x - dp.start.x) * (dp.end.x - dp.start.x) + (p.start.y - dp.start.y) * (dp.end.y - dp.start.y)) / plsq));
                bodyDist = Math.sqrt((p.start.x - (dp.start.x + t * (dp.end.x - dp.start.x))) ** 2 + (p.start.y - (dp.start.y + t * (dp.end.y - dp.start.y))) ** 2);
            }
            if (Math.min(d1, d2, d3, d4, bodyDist) < fTol3) {
                if (!fg3[p.tag])
                    fg3[p.tag] = { pipe: p, parent: null };
            }
        });
    });
    // BFS from sources
    var srcTags3 = [];
    firePipes.forEach(function (p) { if (p._isSource)
        srcTags3.push(p.tag); });
    if (srcTags3.length === 0) {
        var mp3 = 0;
        firePipes.forEach(function (p) { if ((p._pressureAvail || 0) > mp3)
            mp3 = p._pressureAvail; });
        firePipes.forEach(function (p) { if (p._pressureAvail >= mp3 - 0.01)
            srcTags3.push(p.tag); });
    }
    var vis3 = {};
    var q3 = [];
    srcTags3.forEach(function (st) { vis3[st] = true; q3.push(st); });
    while (q3.length > 0) {
        var ct3 = q3.shift();
        var cn3 = fg3[ct3];
        if (!cn3)
            continue;
        firePipes.forEach(function (dp) {
            if (vis3[dp.tag])
                return;
            var d1 = Math.sqrt((cn3.pipe.end.x - dp.start.x) ** 2 + (cn3.pipe.end.y - dp.start.y) ** 2);
            var d2 = Math.sqrt((cn3.pipe.end.x - dp.end.x) ** 2 + (cn3.pipe.end.y - dp.end.y) ** 2);
            var d3 = Math.sqrt((cn3.pipe.start.x - dp.start.x) ** 2 + (cn3.pipe.start.y - dp.start.y) ** 2);
            var d4 = Math.sqrt((cn3.pipe.start.x - dp.end.x) ** 2 + (cn3.pipe.start.y - dp.end.y) ** 2);
            var plsq2 = (cn3.pipe.end.x - cn3.pipe.start.x) ** 2 + (cn3.pipe.end.y - cn3.pipe.start.y) ** 2;
            var bd2 = 999;
            if (plsq2 > 100) {
                var t2 = Math.max(0, Math.min(1, ((dp.start.x - cn3.pipe.start.x) * (cn3.pipe.end.x - cn3.pipe.start.x) + (dp.start.y - cn3.pipe.start.y) * (cn3.pipe.end.y - cn3.pipe.start.y)) / plsq2));
                bd2 = Math.sqrt((dp.start.x - (cn3.pipe.start.x + t2 * (cn3.pipe.end.x - cn3.pipe.start.x))) ** 2 + (dp.start.y - (cn3.pipe.start.y + t2 * (cn3.pipe.end.y - cn3.pipe.start.y))) ** 2);
            }
            if (Math.min(d1, d2, d3, d4, bd2) < fTol3) {
                vis3[dp.tag] = true;
                fg3[dp.tag].parent = ct3;
                q3.push(dp.tag);
            }
        });
    }
    // Find most remote pipe
    var remPipe3 = null;
    var maxCL3 = 0;
    firePipes.forEach(function (p) { if (p._cumLenFromSource > maxCL3) {
        maxCL3 = p._cumLenFromSource;
        remPipe3 = p;
    } });
    var critPipe3 = null;
    var minA3 = 999;
    firePipes.forEach(function (p) { if (p._pressureAvail !== undefined && p._pressureAvail < minA3 && !p._isEstimated) {
        minA3 = p._pressureAvail;
        critPipe3 = p;
    } });
    var trace3 = remPipe3 || critPipe3;
    var path3 = [];
    if (trace3) {
        var c3 = trace3.tag;
        var s3 = 0;
        while (c3 && s3 < 200) {
            if (fg3[c3])
                path3.unshift(fg3[c3].pipe);
            c3 = fg3[c3] ? fg3[c3].parent : null;
            s3++;
        }
    }
    var CF3 = { CPVC: 150, CPVCF: 150, UPVC: 150, PPR: 150, GI: 120, MS: 120, MSRED: 120, MSGALV: 120, MSSCH40: 120, MSSCH80: 100, SS: 140, CI: 130, PE: 150, HDPE: 150 };
    var Cv3 = CF3[firePipes.length > 0 ? (firePipes[0].material || 'MS') : 'MS'] || 120;
    var dsSpk = hyd.numSpk || 12;
    var qSpk = hyd.qPerSpk || 56.6;
    var totalPathLen = 0;
    var totalPipeFr = 0;
    var totalFitFr = 0;
    var totalFlexFr = 0;
    // Build path data
    var pathData = [];
    path3.forEach(function (p, i) {
        var dia = (p._suggestedSize || p.size || 25);
        var len = p._calcLenM || 0.5;
        var spkD = p._fireSpkDown || 1;
        if (p.sys === 'FSD')
            spkD = 1;
        var effS = Math.min(spkD, dsSpk);
        var flow = effS * qSpk;
        var fits = [];
        PF.forEach(function (pf) {
            if (!PIPE_SYS[pf.sys] || !PIPE_SYS[pf.sys].isFire)
                return;
            var mx = (p.start.x + p.end.x) / 2, my = (p.start.y + p.end.y) / 2;
            if (Math.min(Math.sqrt((pf.x - mx) ** 2 + (pf.y - my) ** 2), Math.sqrt((pf.x - p.start.x) ** 2 + (pf.y - p.start.y) ** 2), Math.sqrt((pf.x - p.end.x) ** 2 + (pf.y - p.end.y) ** 2)) < 50) {
                var fT = pf.tp === 'elbow90' ? 'elbow90' : pf.tp === 'elbow45' ? 'elbow45' : pf.tp === 'tee' ? 'tee_brn' : 'tee_flow';
                fits.push({ type: pf.tp, eqL: getEqLen(fT, dia), label: pf.tp === 'elbow90' ? 'E90' : (pf.tp === 'elbow45' ? 'E45' : (pf.tp === 'tee' ? 'Tee' : 'Fit')) });
            }
        });
        var fitEqL = 0;
        fits.forEach(function (f) { fitEqL += f.eqL; });
        var pLoss = hazenWilliams(flow, dia, Cv3, len);
        var fLoss = hazenWilliams(flow, dia, Cv3, fitEqL);
        var vel = pipeVelocity(flow, dia);
        totalPathLen += len;
        totalPipeFr += pLoss;
        totalFitFr += fLoss;
        // Flexidrop
        var fdLoss = 0;
        var fdInfo = null;
        if (p.sys === 'FSD' && p._isFireDrop) {
            var fdKey = p._flexidrop || 'FD12';
            var fdb = typeof FLEXIDROP_DB !== 'undefined' ? FLEXIDROP_DB[fdKey] : null;
            if (fdb) {
                fdLoss = fdb.pressLoss || 0.15;
                fdInfo = fdb;
            }
        }
        totalFlexFr += fdLoss;
        pathData.push({ pipe: p, dia: dia, len: len, spkDown: spkD, effSpk: effS, flow: flow, fits: fits, fitEqL: fitEqL, pLoss: pLoss, fLoss: fLoss, vel: vel, fdLoss: fdLoss, fdInfo: fdInfo, nodeFrom: i === 0 ? 'SOURCE' : path3[i - 1].tag });
    });
    var elevHead = hyd.elevHead || 0.34;
    var totalDP = totalPipeFr + totalFitFr + totalFlexFr + 0.5 + elevHead;
    var srcP = 5;
    var _srcs2 = PP.filter(function (p) { return p._isSource; });
    if (_srcs2.length > 0)
        srcP = _srcs2[0]._sourceBar || _srcs2[0]._sourceP || 5;
    // ═══ WRITE HTML REPORT ═══
    var w = pw.document;
    w.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Fire Hydraulic Calculation — ' + (_boqCompany || 'Project') + '</title>');
    w.write('<style>');
    w.write('*{margin:0;padding:0;box-sizing:border-box}');
    w.write('body{font-family:Calibri,Arial,sans-serif;padding:12px;font-size:9pt;color:#333}');
    w.write('.hdr{background:linear-gradient(135deg,#B71C1C,#D50000);color:#fff;padding:16px;text-align:center;border-radius:6px;margin-bottom:14px}');
    w.write('.hdr h1{font-size:15pt;margin-bottom:3px}.hdr p{font-size:8pt;opacity:0.9}');
    w.write('table{width:100%;border-collapse:collapse;margin:6px 0;font-size:8pt}');
    w.write('th{background:#B71C1C;color:#fff;padding:4px 5px;text-align:center;border:1px solid #999;font-size:7.5pt;white-space:nowrap}');
    w.write('td{padding:3px 5px;border:1px solid #ccc;text-align:center}');
    w.write('tr:nth-child(even){background:#fff5f5}');
    w.write('.sec{margin:12px 0;page-break-inside:avoid}');
    w.write('.sec h2{color:#B71C1C;font-size:11pt;border-bottom:2px solid #B71C1C;padding-bottom:3px;margin-bottom:6px}');
    w.write('.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px;margin:8px 0}');
    w.write('.card{padding:8px;border-radius:5px;text-align:center;border:1px solid #ddd}');
    w.write('.card .lbl{font-size:7pt;color:#666}.card .val{font-weight:700;font-size:11pt}');
    w.write('.total-row{background:#B71C1C !important;color:#fff;font-weight:700}');
    w.write('.total-row td{color:#fff;border-color:#999}');
    w.write('.spk-row{background:#E8F5E9 !important}');
    w.write('.flex-row{background:#FFF3E0 !important}');
    w.write('.elev-row{background:#E3F2FD !important}');
    w.write('.verdict{padding:10px;border-radius:6px;margin:10px 0;font-weight:700;font-size:10pt}');
    w.write('.ftr{text-align:center;padding:10px;color:#666;font-size:7pt;border-top:2px solid #B71C1C;margin-top:14px}');
    w.write('@media print{body{padding:6mm}th{-webkit-print-color-adjust:exact;print-color-adjust:exact}.total-row,.spk-row,.flex-row,.elev-row{-webkit-print-color-adjust:exact;print-color-adjust:exact}}');
    w.write('</style></head><body>');
    // Header
    w.write('<div class="hdr"><h1>' + (_boqCompany || 'FIRE HYDRAULIC CALCULATION REPORT') + '</h1>');
    w.write('<p>Fire Sprinkler Hydraulic Calculation — Critical Path Analysis</p>');
    w.write('<p style="font-size:7pt">' + hz.name + ' | NBC 2016 Part-IV | IS:15105 | NFPA 13 | Hazen-Williams C=' + Cv3 + ' | ' + new Date().toLocaleString('en-IN') + '</p></div>');
    // Section 1: Design Parameters
    w.write('<div class="sec"><h2>1. Design Parameters</h2>');
    w.write('<div class="cards">');
    w.write('<div class="card" style="background:#FFEBEE"><div class="lbl">Hazard Class</div><div class="val" style="color:#B71C1C;font-size:9pt">' + hz.name + '</div></div>');
    w.write('<div class="card" style="background:#FFEBEE"><div class="lbl">Design Area</div><div class="val" style="color:#B71C1C">' + hz.designArea + ' m²</div></div>');
    w.write('<div class="card" style="background:#E3F2FD"><div class="lbl">Simultaneous Spk</div><div class="val" style="color:#1565C0">' + dsSpk + '</div></div>');
    w.write('<div class="card" style="background:#FFF3E0"><div class="lbl">K-Factor</div><div class="val" style="color:#E65100">' + Math.round(qSpk / Math.sqrt(0.5)) + '</div></div>');
    w.write('<div class="card" style="background:#FFF3E0"><div class="lbl">Q/Sprinkler</div><div class="val" style="color:#E65100">' + qSpk + ' L/min</div></div>');
    w.write('<div class="card" style="background:#FFCDD2"><div class="lbl">Design Flow</div><div class="val" style="color:#C62828">' + hyd.totalFlow + ' L/min</div></div>');
    w.write('<div class="card" style="background:#E8F5E9"><div class="lbl">Source Pressure</div><div class="val" style="color:#1B5E20">' + srcP + ' bar</div></div>');
    w.write('<div class="card" style="background:#E8F5E9"><div class="lbl">C-Factor (H-W)</div><div class="val" style="color:#2E7D32">' + Cv3 + '</div></div>');
    w.write('</div>');
    w.write('<table><tr><td style="text-align:left;width:40%;font-weight:700">Design Density</td><td>' + hz.designDensity + ' mm/min</td></tr>');
    w.write('<tr><td style="text-align:left;font-weight:700">Coverage per Sprinkler</td><td>' + (hz.maxArea || 12.1) + ' m² max</td></tr>');
    w.write('<tr><td style="text-align:left;font-weight:700">Sprinkler Spacing</td><td>' + hz.minSpacing + 'm min — ' + hz.maxSpacing + 'm max</td></tr>');
    w.write('<tr><td style="text-align:left;font-weight:700">Duration</td><td>' + hz.duration + ' min</td></tr>');
    w.write('<tr><td style="text-align:left;font-weight:700">Min. Sprinkler Operating P</td><td>0.5 bar (IS:15105 Cl.10.2)</td></tr>');
    w.write('<tr><td style="text-align:left;font-weight:700">Total Sprinklers Installed</td><td>' + spks.length + '</td></tr>');
    w.write('<tr><td style="text-align:left;font-weight:700">Total Fire Pipes</td><td>' + firePipes.length + '</td></tr>');
    w.write('<tr><td style="text-align:left;font-weight:700">Water Demand (design flow × duration)</td><td>' + Math.round(hyd.totalFlow * hz.duration) + ' L (' + Math.round(hyd.totalFlow * hz.duration / 1000) + ' m³)</td></tr>');
    w.write('</table></div>');
    // Section 2: Critical Path Calculation
    w.write('<div class="sec"><h2>2. Critical Path — Section-by-Section Hydraulic Calculation</h2>');
    w.write('<p style="font-size:8pt;color:#666;margin-bottom:6px">Path: <strong>' + pathData.length + ' sections</strong> from SOURCE to <strong>' + (trace3 ? trace3.tag : '—') + '</strong> | Total path length: <strong>' + totalPathLen.toFixed(1) + 'm</strong></p>');
    w.write('<table>');
    w.write('<tr><th>S.No</th><th>Section<br>(Node→Node)</th><th>Tag</th><th>Type</th><th>Ø<br>mm</th><th>Pipe L<br>(m)</th><th>Fittings</th><th>Fit Eq.L<br>(m)</th><th>Total L<br>(m)</th><th>Spk↓</th><th>Flow<br>(L/min)</th><th>Vel<br>(m/s)</th><th>ΔP Pipe<br>(bar)</th><th>ΔP Fit<br>(bar)</th><th>ΔP Total<br>(bar)</th><th>Cum ΔP<br>(bar)</th><th>P Avail<br>(bar)</th></tr>');
    var cumDP2 = 0;
    var sNo2 = 1;
    pathData.forEach(function (d) {
        var totalSec = d.pLoss + d.fLoss;
        cumDP2 += totalSec;
        var pAvl = Math.max(0, srcP - cumDP2);
        var velC = d.vel > 6 ? '#C62828' : (d.vel > 3 ? '#E65100' : '#2E7D32');
        var fitStr = d.fits.length > 0 ? d.fits.map(function (f) { return f.label; }).join(', ') : '—';
        w.write('<tr>');
        w.write('<td style="font-weight:700">' + sNo2 + '</td>');
        w.write('<td style="font-size:7pt;text-align:left">' + d.nodeFrom + ' → ' + d.pipe.tag + '</td>');
        w.write('<td style="font-weight:700;color:#B71C1C">' + d.pipe.tag + '</td>');
        w.write('<td>' + (d.pipe.sys === 'FSM' ? 'Main' : (d.pipe.sys === 'FSD' ? 'Drop' : 'Branch')) + '</td>');
        w.write('<td style="font-weight:700">' + d.dia + '</td>');
        w.write('<td>' + d.len.toFixed(2) + '</td>');
        w.write('<td style="font-size:7pt">' + fitStr + '</td>');
        w.write('<td>' + (d.fitEqL > 0 ? d.fitEqL.toFixed(2) : '—') + '</td>');
        w.write('<td style="font-weight:600">' + (d.len + d.fitEqL).toFixed(2) + '</td>');
        w.write('<td style="color:#1565C0;font-weight:700">' + (d.effSpk < d.spkDown ? d.effSpk + '/' + d.spkDown : '' + d.effSpk) + '</td>');
        w.write('<td style="font-weight:700">' + d.flow.toFixed(1) + '</td>');
        w.write('<td style="color:' + velC + '">' + d.vel.toFixed(2) + '</td>');
        w.write('<td>' + d.pLoss.toFixed(4) + '</td>');
        w.write('<td>' + (d.fLoss > 0 ? d.fLoss.toFixed(4) : '—') + '</td>');
        w.write('<td style="font-weight:700">' + totalSec.toFixed(4) + '</td>');
        w.write('<td style="font-weight:600;color:#D50000">' + cumDP2.toFixed(4) + '</td>');
        w.write('<td style="font-weight:700;color:' + (pAvl < 0.5 ? '#C62828' : '#2E7D32') + '">' + pAvl.toFixed(3) + '</td>');
        w.write('</tr>');
        // Flexidrop row
        if (d.fdLoss > 0 && d.fdInfo) {
            cumDP2 += d.fdLoss;
            sNo2++;
            w.write('<tr class="flex-row"><td style="font-weight:700">' + sNo2 + '</td>');
            w.write('<td colspan="2" style="text-align:left;font-weight:600;color:#E65100">🔗 ' + (d.fdInfo.name || 'Flexidrop') + '</td>');
            w.write('<td>Flexi</td><td>Ø' + (d.fdInfo.dn || 25) + '</td>');
            w.write('<td>' + (d.fdInfo.length ? d.fdInfo.length / 1000 : 1.0).toFixed(2) + '</td>');
            w.write('<td style="font-size:7pt">' + (d.fdInfo.connTop || '') + ' → ' + (d.fdInfo.connBot || '') + '</td>');
            w.write('<td>—</td><td>—</td><td>1</td>');
            w.write('<td>' + qSpk + '</td><td>—</td>');
            w.write('<td colspan="2" style="font-size:7pt">Manufacturer rated</td>');
            w.write('<td style="font-weight:700;color:#E65100">' + d.fdLoss.toFixed(4) + '</td>');
            w.write('<td style="font-weight:600;color:#D50000">' + cumDP2.toFixed(4) + '</td>');
            w.write('<td style="font-weight:700;color:' + (srcP - cumDP2 < 0.5 ? '#C62828' : '#2E7D32') + '">' + (srcP - cumDP2).toFixed(3) + '</td></tr>');
        }
        sNo2++;
    });
    // Sprinkler operating pressure
    cumDP2 += 0.5;
    sNo2++;
    w.write('<tr class="spk-row"><td style="font-weight:700">' + sNo2 + '</td>');
    w.write('<td colspan="4" style="text-align:left;font-weight:700;color:#1B5E20">💧 Sprinkler Min Operating Pressure (IS:15105 Cl.10.2)</td>');
    w.write('<td colspan="8" style="font-size:7pt">Q = K×√P = ' + Math.round(qSpk / Math.sqrt(0.5)) + '×√0.5 = ' + qSpk + ' L/min | P_min = 0.5 bar</td>');
    w.write('<td colspan="2" style="font-weight:700;color:#C62828;font-size:10pt">0.5000</td>');
    w.write('<td style="font-weight:700;color:#D50000">' + cumDP2.toFixed(4) + '</td>');
    w.write('<td style="font-weight:700;color:' + (srcP - cumDP2 < 0 ? '#C62828' : '#2E7D32') + '">' + (srcP - cumDP2).toFixed(3) + '</td></tr>');
    // Elevation head
    cumDP2 += elevHead;
    sNo2++;
    w.write('<tr class="elev-row"><td style="font-weight:700">' + sNo2 + '</td>');
    w.write('<td colspan="4" style="text-align:left;font-weight:700;color:#1565C0">📐 Elevation / Static Head</td>');
    w.write('<td colspan="8" style="font-size:7pt">H = ceiling height × 0.0981 bar/m</td>');
    w.write('<td colspan="2" style="font-weight:700;color:#1565C0">' + elevHead.toFixed(4) + '</td>');
    w.write('<td style="font-weight:700;color:#D50000">' + cumDP2.toFixed(4) + '</td>');
    w.write('<td style="font-weight:700;color:' + (srcP - cumDP2 < 0 ? '#C62828' : '#2E7D32') + '">' + (srcP - cumDP2).toFixed(3) + '</td></tr>');
    // TOTAL
    w.write('<tr class="total-row"><td colspan="12" style="text-align:left;font-size:10pt;padding:6px">TOTAL SYSTEM PRESSURE REQUIREMENT</td>');
    w.write('<td colspan="3" style="font-size:12pt;padding:6px">' + cumDP2.toFixed(3) + ' bar</td>');
    w.write('<td style="font-size:10pt;padding:6px">—</td>');
    w.write('<td style="font-size:12pt;padding:6px">' + (srcP - cumDP2).toFixed(3) + '</td></tr>');
    w.write('</table></div>');
    // Section 3: Pressure Breakdown
    w.write('<div class="sec"><h2>3. Pressure Breakdown Summary</h2>');
    w.write('<table><tr><th style="text-align:left;width:45%">Component</th><th>ΔP (bar)</th><th>ΔP (kPa)</th><th>ΔP (mWC)</th><th>% of Total</th></tr>');
    var bdItems = [
        { n: 'Pipe Friction (Hazen-Williams)', v: totalPipeFr, note: pathData.length + ' sections, C=' + Cv3 },
        { n: 'Fitting Equiv. Length Losses', v: totalFitFr, note: 'IS:15105 Table 10' },
        { n: 'Flexidrop / Drop Connection', v: totalFlexFr, note: 'Manufacturer rated' },
        { n: 'Sprinkler Min Operating P', v: 0.5, note: 'IS:15105 Cl.10.2' },
        { n: 'Elevation / Static Head', v: elevHead, note: 'Vertical height' },
    ];
    bdItems.forEach(function (bd) {
        var pct = cumDP2 > 0 ? (bd.v / cumDP2 * 100).toFixed(1) : '0';
        w.write('<tr><td style="text-align:left;font-weight:600">' + bd.n + '</td>');
        w.write('<td style="font-weight:700">' + bd.v.toFixed(4) + '</td>');
        w.write('<td>' + (bd.v * 100).toFixed(1) + '</td>');
        w.write('<td>' + (bd.v * 10.2).toFixed(2) + '</td>');
        w.write('<td>' + pct + '%</td></tr>');
    });
    w.write('<tr class="total-row"><td style="text-align:left;font-size:10pt">TOTAL</td>');
    w.write('<td style="font-size:10pt">' + cumDP2.toFixed(3) + '</td>');
    w.write('<td style="font-size:10pt">' + (cumDP2 * 100).toFixed(1) + '</td>');
    w.write('<td style="font-size:10pt">' + (cumDP2 * 10.2).toFixed(1) + '</td>');
    w.write('<td>100%</td></tr></table>');
    // Verdict
    var rem3 = srcP - cumDP2;
    w.write('<div class="verdict" style="background:' + (rem3 >= 0 ? '#E8F5E9' : '#FFEBEE') + ';border:2px solid ' + (rem3 >= 0 ? '#4CAF50' : '#EF5350') + ';color:' + (rem3 >= 0 ? '#1B5E20' : '#C62828') + '">');
    w.write((rem3 >= 0 ? '✅ SYSTEM ADEQUATE' : '❌ SYSTEM INADEQUATE') + ' — Source: ' + srcP + ' bar | Required: ' + cumDP2.toFixed(3) + ' bar | Remaining: ' + rem3.toFixed(3) + ' bar');
    if (rem3 < 0)
        w.write('<br>⚠ Increase source pressure to minimum ' + Math.ceil(cumDP2 * 10) / 10 + ' bar');
    w.write('</div>');
    // Pump requirement
    w.write('<table><tr><td style="text-align:left;width:40%;font-weight:700">Required Pump Flow</td><td>' + (hyd.totalFlow / 60).toFixed(1) + ' L/s (' + hyd.totalFlow + ' L/min)</td></tr>');
    w.write('<tr><td style="text-align:left;font-weight:700">Required Pump Head</td><td>' + (cumDP2 * 10.2).toFixed(1) + ' mWC (' + cumDP2.toFixed(2) + ' bar)</td></tr>');
    w.write('<tr><td style="text-align:left;font-weight:700">Estimated Pump Power</td><td>' + ((hyd.totalFlow / 60 * cumDP2 * 100) / (1000 * 0.7)).toFixed(1) + ' kW</td></tr>');
    w.write('<tr><td style="text-align:left;font-weight:700">Tank Capacity (min)</td><td>' + Math.round(hyd.totalFlow * hz.duration / 1000) + ' m³</td></tr>');
    w.write('</table></div>');
    // Section 4: All Pipe Schedule
    if (hyd.pipes.length > 0) {
        w.write('<div class="sec"><h2>4. Complete Pipe Schedule (' + hyd.pipes.length + ' pipes)</h2>');
        w.write('<table><tr><th>Tag</th><th>Sys</th><th>Size</th><th>Len(m)</th><th>Spk↓</th><th>Flow(L/min)</th><th>Vel(m/s)</th><th>Eq.L Fit(m)</th><th>ΔP(bar)</th></tr>');
        hyd.pipes.forEach(function (pp) {
            w.write('<tr><td style="font-weight:700">' + pp.tag + '</td><td>' + pp.sys + '</td><td>Ø' + pp.size + '</td><td>' + pp.len.toFixed(2) + '</td><td>' + pp.spkDown + '</td><td>' + pp.flow.toFixed(1) + '</td><td style="color:' + (pp.vel > 6 ? '#C62828' : (pp.vel > 3 ? '#E65100' : '#2E7D32')) + '">' + pp.vel.toFixed(2) + '</td><td>' + pp.fitEqL.toFixed(1) + '</td><td>' + pp.frictionBar.toFixed(4) + '</td></tr>');
        });
        w.write('</table></div>');
    }
    // Section 5: Code references
    w.write('<div class="sec"><h2>5. Code References</h2>');
    w.write('<p style="font-size:8pt;line-height:1.8">');
    w.write('• NBC 2016 Part-IV — Fire & Life Safety, Section 5: Automatic Sprinkler Systems<br>');
    w.write('• IS:15105 — Installation & Maintenance of Automatic Sprinkler Systems<br>');
    w.write('• IS:3589 — ERW Steel Pipe | IS:1239 — Mild Steel Tubes<br>');
    w.write('• NFPA 13 — Standard for Installation of Sprinkler Systems<br>');
    w.write('• Hazen-Williams: P = 6.06×10⁵ × Q¹·⁸⁵ / (C¹·⁸⁵ × d⁴·⁸⁷) bar/m | C=' + Cv3 + '<br>');
    w.write('• Pipe Schedule: ' + sched.ref + '<br>');
    w.write('• Max velocity: 6 m/s (branch), 10 m/s (main) per IS:15105 Cl.14.4');
    w.write('</p></div>');
    // Footer
    w.write('<div class="ftr"><strong>' + (_boqDeveloper || 'MAARS TECH ENGINEERS') + '</strong> | Fire Hydraulic Calculation V9.22 | ' + new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) + '</div>');
    w.write('<script>setTimeout(function(){window.print();},800);<\/script></body></html>');
    w.close();
}
// ═══════════════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════════════
// ═══ LV SYSTEMS MODULE — FAS/PA/WLD/HSSD/GAS/ACS/CCTV/BMS/SCS ══════
// ═══ Standards: NFPA 72, EN-54, NBC 2016, IS 2189, NFPA 2001 ════════
// ═══════════════════════════════════════════════════════════════════════
var LV_DEVICES = []; // All placed LV devices on canvas
var lvIdCounter = 1; // Auto-increment ID
// ─── LV SUBSYSTEM DEFINITIONS ───
var LV_SYSTEMS = {
    FAS: { name: 'Fire Alarm System', abbr: 'FAS', col: '#D50000', icon: '🚨',
        standards: 'NFPA 72 / EN-54 / IS 2189 / NBC2016 Part-4',
        desc: 'Addressable/Conventional fire detection & alarm' },
    PA: { name: 'Public Address / EVAC', abbr: 'PA', col: '#1565C0', icon: '🔊',
        standards: 'EN 54-16 / IS 15105 / NBC2016',
        desc: 'Voice evacuation & paging system' },
    WLD: { name: 'Water Leak Detection', abbr: 'WLD', col: '#00838F', icon: '💧',
        standards: 'EN 50491 / FM Global DS 5-48',
        desc: 'Rope/spot water leak sensing' },
    RODENT: { name: 'Rodent Repellent', abbr: 'ROD', col: '#795548', icon: '🐀',
        standards: 'Site specific / OEM',
        desc: 'Ultrasonic/pulse rodent deterrent' },
    HSSD: { name: 'High Sensitivity Smoke Detection', abbr: 'HSSD', col: '#C62828', icon: '💨',
        standards: 'EN 54-20 / NFPA 76 / FM Global DS 5-32',
        desc: 'VESDA aspirating smoke detection' },
    GAS_SUP: { name: 'Gas Suppression System', abbr: 'GAS', col: '#AD1457', icon: '⛽',
        standards: 'NFPA 2001 / ISO 14520 / IS 15493',
        desc: 'Clean agent fire suppression' },
    ACS: { name: 'Access Control System', abbr: 'ACS', col: '#1A237E', icon: '🔑',
        standards: 'EN 60839 / UL 294 / NBC2016',
        desc: 'Door access & security' },
    CCTV: { name: 'CCTV Surveillance', abbr: 'CCTV', col: '#283593', icon: '📹',
        standards: 'EN 62676 / IS 15105 / NBC2016',
        desc: 'IP camera surveillance' },
    SCS: { name: 'Structured Cabling', abbr: 'SCS', col: '#0D47A1', icon: '🌐',
        standards: 'TIA-568 / ISO 11801 / IS 16190',
        desc: 'Data/voice network cabling' },
    BMS: { name: 'Building Management System', abbr: 'BMS', col: '#2E7D32', icon: '🖥',
        standards: 'BACnet / Modbus / ASHRAE 135',
        desc: 'IBMS integration & automation' },
    NCS: { name: 'Nurse Call System', abbr: 'NCS', col: '#6A1B9A', icon: '🔔',
        standards: 'EN 50849 / HTM 08-03',
        desc: 'Hospital nurse call & patient alert' },
    ICOM: { name: 'Intercom System', abbr: 'ICOM', col: '#00695C', icon: '📞',
        standards: 'EN 50849 / IEC 60849',
        desc: 'Audio/video intercom' },
    MOD_SUP: { name: 'Modular Fire Suppression', abbr: 'MFSS', col: '#BF360C', icon: '🧯',
        standards: 'UL 2127 / NFPA 2001',
        desc: 'Panel/rack modular suppression' },
    FE: { name: 'Fire Extinguishers', abbr: 'FE', col: '#E65100', icon: '🧯',
        standards: 'IS 15683 / IS 2190 / NFPA 10',
        desc: 'Portable fire extinguishers' },
    HSC: { name: 'Heat Sensing Cable', abbr: 'HSC', col: '#FF6D00', icon: '🌡',
        standards: 'EN 54-22 / BS 6266 / FM 3210',
        desc: 'Linear heat detection cable systems' }
};
// ═══ COMPREHENSIVE DEVICE DATABASE ═══
var LV_DEVICE_DB = {
    // ═══ FAS — FIRE ALARM SYSTEM ═══
    // Control Panels
    'FAS_FACP_1L': { name: 'FACP 1-Loop Addressable', cat: 'FAS', subcat: 'Panel',
        rating: '24V DC', watts: 150, loops: 1, maxDevices: 127, protocol: 'SLC Class A/B',
        brands: { Honeywell: 'Morley-IAS', Bosch: 'FPA-5000', Siemens: 'Cerberus PRO', Edwards: 'iO1000' },
        plan: { w: 45, h: 35 }, sym: '▣', is: 'IS 2189 / EN 54-2/4',
        specs: { battery: '2×12V 7Ah', standby: '24hr+30min alarm', zones: 'Addressable', supervisory: 'Yes' },
        desc: 'Single loop addressable panel' },
    'FAS_FACP_2L': { name: 'FACP 2-Loop Addressable', cat: 'FAS', subcat: 'Panel',
        rating: '24V DC', watts: 250, loops: 2, maxDevices: 254, protocol: 'SLC Class A/B',
        brands: { Honeywell: 'Morley-IAS NX8', Bosch: 'FPA-5000', Siemens: 'FC726' },
        plan: { w: 55, h: 45 }, sym: '▣', is: 'IS 2189 / EN 54-2/4',
        specs: { battery: '2×12V 18Ah', standby: '24hr+30min alarm' },
        desc: 'Dual loop addressable panel' },
    'FAS_FACP_4L': { name: 'FACP 4-Loop Addressable', cat: 'FAS', subcat: 'Panel',
        rating: '24V DC', watts: 400, loops: 4, maxDevices: 508, protocol: 'SLC Class A',
        brands: { Honeywell: 'Morley-IAS NX16', Bosch: 'FPA-5000', Siemens: 'FC726' },
        plan: { w: 48, h: 36 }, sym: '▣▣', is: 'IS 2189 / EN 54-2/4',
        specs: { battery: '2×12V 38Ah', standby: '24hr+30min alarm' },
        desc: '4-Loop large building panel' },
    'FAS_FACP_CONV': { name: 'FACP Conventional 4-Zone', cat: 'FAS', subcat: 'Panel',
        rating: '24V DC', watts: 80, loops: 0, maxDevices: 80, protocol: 'Zone IDC',
        brands: { Agni: 'Pearl 4Z', Morley: 'DXc4', Ravel: 'RE-2554' },
        plan: { w: 30, h: 24 }, sym: '▣', is: 'IS 2189',
        specs: { battery: '2×12V 7Ah', standby: '24hr+30min alarm', zones: '4 conventional' },
        desc: 'Conventional 4-zone panel (small buildings)' },
    // Detectors
    'FAS_SD_PHOTO': { name: 'Photoelectric Smoke Detector', cat: 'FAS', subcat: 'Detector',
        rating: '24V SLC', watts: 0.3, coverage: 81, spacing: '9m×9m (IS 2189)',
        brands: { Honeywell: 'TCH-B501', Bosch: 'FAP-425-O', Siemens: 'OP720', Apollo: 'Discovery' },
        plan: { w: 14, h: 14 }, sym: '○', is: 'EN 54-7 / IS 2189',
        conn: { pf: 1, voltage: 24, poles: 2, loadClass: 'FAS', sysType: 'addressable', current_standby: 0.3, current_alarm: 5 },
        specs: { sensitivity: '0.08-0.12 dB/m', temp: '-10 to 50°C', height: 'Max 12m', type: 'Photoelectric', coverage_is: 60, coverage_nfpa: 81, coverage_en: 60 },
        desc: 'Standard photoelectric smoke detector. Coverage: 81 m² (IS 2189)' },
    'FAS_SD_ION': { name: 'Ionization Smoke Detector', cat: 'FAS', subcat: 'Detector',
        conn: { pf: 1, voltage: 24, poles: 2, loadClass: 'FAS', sysType: 'addressable', current_standby: 0.3, current_alarm: 5 },
        rating: '24V SLC', watts: 0.3, coverage: 81, spacing: '9m×9m',
        brands: { Honeywell: 'TC806B', Apollo: 'Series 65' },
        plan: { w: 14, h: 14 }, sym: '○', is: 'EN 54-7 / IS 2189',
        specs: { sensitivity: 'High for fast flaming fires', height: 'Max 12m' },
        desc: 'Ionization smoke detector (fast-flaming fires)' },
    'FAS_SD_MULTI': { name: 'Multi-Criteria Smoke Detector', cat: 'FAS', subcat: 'Detector',
        rating: '24V SLC', watts: 0.5, coverage: 81, spacing: '9m×9m',
        brands: { Honeywell: 'SIGA-IPHS', Bosch: 'FAP-425-OT', Siemens: 'OOH740' },
        plan: { w: 14, h: 14 }, sym: '◎', is: 'EN 54-29 / IS 2189',
        specs: { type: 'Photo+Heat+CO', falseAlarm: 'Very Low', height: 'Max 12m' },
        desc: 'Multi-sensor: Photo + Heat + CO. Lowest false alarm rate' },
    'FAS_HD_FT57': { name: 'Heat Detector Fixed 57°C', cat: 'FAS', subcat: 'Detector',
        rating: '24V SLC', watts: 0.2, coverage: 37, spacing: '6.1m×6.1m',
        brands: { Honeywell: 'TCH-B200', Bosch: 'FAH-425-T', Apollo: 'Discovery Heat' },
        plan: { w: 14, h: 14 }, sym: '◆', is: 'EN 54-5 / IS 2189',
        specs: { tempFixed: '57°C', class: 'A1', height: 'Max 7.5m' },
        desc: 'Fixed temperature 57°C heat detector' },
    'FAS_HD_FT70': { name: 'Heat Detector Fixed 70°C', cat: 'FAS', subcat: 'Detector',
        rating: '24V SLC', watts: 0.2, coverage: 37, spacing: '6.1m×6.1m',
        brands: { Honeywell: 'TCH-B200S', Bosch: 'FAH-425-T-R' },
        plan: { w: 14, h: 14 }, sym: '◆', is: 'EN 54-5 / IS 2189',
        specs: { tempFixed: '70°C', class: 'A2', height: 'Max 7.5m' },
        desc: 'Fixed temperature 70°C heat detector (kitchens, boiler rooms)' },
    'FAS_HD_ROR': { name: 'Heat Detector Rate-of-Rise', cat: 'FAS', subcat: 'Detector',
        rating: '24V SLC', watts: 0.2, coverage: 37, spacing: '6.1m×6.1m',
        brands: { Honeywell: 'TCH-B501H', Bosch: 'FAH-425-TR', Apollo: 'XP95 Heat' },
        plan: { w: 14, h: 14 }, sym: '◇', is: 'EN 54-5 / IS 2189',
        specs: { rorRate: '8.3°C/min', fixedTemp: '57°C', height: 'Max 7.5m' },
        desc: 'Rate-of-rise + fixed temp 57°C combined heat detector' },
    'FAS_BD': { name: 'Beam Detector (Reflected)', cat: 'FAS', subcat: 'Detector',
        rating: '24V SLC', watts: 1.5, coverage: 1600, spacing: 'Up to 100m range',
        brands: { Honeywell: 'FSB-200S', Bosch: 'FBL-425', Fireray: '5000' },
        plan: { w: 20, h: 16 }, sym: '⟶', is: 'EN 54-12 / IS 2189',
        specs: { range: '5-100m', height: '6-40m', sensitivity: '25-50% obscuration' },
        desc: 'Reflected beam detector for warehouses & atriums' },
    'FAS_FD_LINEAR': { name: 'Linear Heat Detection Cable', cat: 'FAS', subcat: 'Detector',
        rating: 'N/A', watts: 0, coverage: 0, spacing: 'Continuous',
        brands: { Protectowire: 'PW-Series', Alarmline: 'Digital LHD', Thermocable: 'FlexiGuard' },
        plan: { w: 16, h: 8 }, sym: '━', is: 'EN 54-22 / BS 6266',
        specs: { tempRating: '68-180°C', maxLen: '300m per zone' },
        desc: 'Linear heat detection cable for cable trays, tunnels' },
    // Manual Devices
    'FAS_MCP': { name: 'Manual Call Point (Break Glass)', cat: 'FAS', subcat: 'Manual',
        rating: '24V SLC', watts: 0.1, spacing: '30m travel distance',
        brands: { Honeywell: 'M500K', Bosch: 'FMC-420RW', Siemens: 'FDMH291', Apollo: '55100-908' },
        plan: { w: 10, h: 10 }, sym: '▥', is: 'EN 54-11 / IS 2189',
        specs: { mount: '1.4m from FFL', color: 'Red', ip: 'IP24', reset: 'Resettable key' },
        desc: 'Manual call point, mount at 1.4m AFF, max 30m travel distance' },
    'FAS_MCP_WP': { name: 'MCP Weatherproof IP67', cat: 'FAS', subcat: 'Manual',
        rating: '24V SLC', watts: 0.1, spacing: '30m travel distance',
        brands: { Honeywell: 'M700K-IP', Bosch: 'FMC-420RW-GSRRD' },
        plan: { w: 10, h: 10 }, sym: '▥', is: 'EN 54-11',
        specs: { ip: 'IP67', mount: '1.4m', outdoor: 'Yes' },
        desc: 'Weatherproof manual call point for outdoor areas' },
    // Notification Devices
    'FAS_HORN': { name: 'Fire Alarm Sounder/Hooter', cat: 'FAS', subcat: 'Notification',
        rating: '24V DC', watts: 0.8, spacing: 'Per dB calculation',
        brands: { Honeywell: 'AW-D316', Bosch: 'FNM-420-A-RD', Apollo: 'XP95 Sounder' },
        plan: { w: 12, h: 12 }, sym: '♬', is: 'EN 54-3 / IS 2189',
        specs: { dB: '95-100 dB @ 1m', tone: 'Multi-tone', current: '35-80mA' },
        desc: 'Fire alarm sounder. Min 65dB at any point (75dB sleeping areas)' },
    'FAS_STROBE': { name: 'Strobe Light (Visual Alarm)', cat: 'FAS', subcat: 'Notification',
        rating: '24V DC', watts: 0.5,
        brands: { Honeywell: 'AW-CWL', Bosch: 'FNS-420-R', Siemens: 'FDS221' },
        plan: { w: 12, h: 12 }, sym: '✦', is: 'EN 54-23',
        specs: { candela: '15-75 cd', flash: '1 Hz', color: 'Red/White' },
        desc: 'Visual strobe alarm for hearing impaired / high noise areas' },
    'FAS_HORN_STROBE': { name: 'Horn + Strobe Combo', cat: 'FAS', subcat: 'Notification',
        rating: '24V DC', watts: 1.2,
        brands: { Honeywell: 'AW-D316-CWL', Bosch: 'FNM-420V-A-RD', System_Sensor: 'SPSCR' },
        plan: { w: 14, h: 14 }, sym: '♬✦', is: 'EN 54-3/23',
        specs: { dB: '95 dB', candela: '15-75 cd' },
        desc: 'Combined horn + strobe unit' },
    // Modules & Interfaces
    'FAS_MON_MOD': { name: 'Monitor Module (Input)', cat: 'FAS', subcat: 'Module',
        rating: '24V SLC', watts: 0.2,
        brands: { Honeywell: 'M720', Bosch: 'FLM-420-I1', Siemens: 'FDCI181' },
        plan: { w: 10, h: 8 }, sym: '▫', is: 'EN 54-17',
        specs: { inputs: 1, supervised: 'Yes', classA: 'Optional' },
        desc: 'Monitors conventional zone / contact input' },
    'FAS_CTRL_MOD': { name: 'Control Module (Output)', cat: 'FAS', subcat: 'Module',
        rating: '24V SLC', watts: 0.3,
        brands: { Honeywell: 'M721', Bosch: 'FLM-420-O1', Siemens: 'FDCO181' },
        plan: { w: 10, h: 8 }, sym: '▪', is: 'EN 54-17',
        specs: { outputs: 1, rating: '2A relay', supervised: 'Yes' },
        desc: 'Controls dampers, doors, elevator recall, gas suppression' },
    'FAS_RPTR': { name: 'Repeater/Annunciator Panel', cat: 'FAS', subcat: 'Panel',
        rating: '24V DC', watts: 15,
        brands: { Honeywell: 'Morley-IAS RP', Bosch: 'FMR-5000', Siemens: 'FT2060' },
        plan: { w: 40, h: 30 }, sym: '▣R', is: 'EN 54-2',
        desc: 'Remote repeater for guard room / reception' },
    // ═══ PA — PUBLIC ADDRESS / VOICE EVACUATION ═══
    'PA_RACK': { name: 'PA System Rack', cat: 'PA', subcat: 'Equipment',
        rating: '230V AC', watts: 500,
        brands: { Bosch: 'Plena', TOA: 'VM-3000', Honeywell: 'ESSER', Bose: 'FreeSpace' },
        plan: { w: 60, h: 50 }, sym: '▣PA', is: 'EN 54-16 / IEC 60849',
        specs: { zones: 'Up to 60', power: '500W-2000W', backup: 'Battery 24hr' },
        desc: 'PA/EVAC central equipment rack' },
    'PA_SPK_CEIL': { name: 'Ceiling Speaker 6W', cat: 'PA', subcat: 'Speaker',
        rating: '100V Line', watts: 6, spacing: '3-5m',
        brands: { Bosch: 'LC1-UM06E8', TOA: 'PC-668R', JBL: 'CSS8004' },
        plan: { w: 14, h: 14 }, sym: '◉', is: 'EN 54-24',
        specs: { dB: '92 dB SPL', freq: '100Hz-20kHz', size: '200mm', tap: '1.5/3/6W' },
        desc: 'Flush ceiling speaker, 6W tap. Min 65dB coverage' },
    'PA_SPK_WALL': { name: 'Wall Speaker 10W', cat: 'PA', subcat: 'Speaker',
        rating: '100V Line', watts: 10, spacing: '5-8m',
        brands: { Bosch: 'LB2-UC30', TOA: 'BS-1030', JBL: 'CSS8008' },
        plan: { w: 16, h: 14 }, sym: '◉W', is: 'EN 54-24',
        specs: { dB: '96 dB SPL', freq: '80Hz-20kHz', tap: '2.5/5/10W' },
        desc: 'Wall mount speaker 10W' },
    'PA_SPK_COL': { name: 'Column Speaker 20W', cat: 'PA', subcat: 'Speaker',
        rating: '100V Line', watts: 20, spacing: '8-15m',
        brands: { Bosch: 'LA1-UW24', TOA: 'TZ-206', JBL: 'CBT70J' },
        plan: { w: 10, h: 24 }, sym: '║', is: 'EN 54-24',
        specs: { dB: '100 dB SPL', tap: '5/10/20W' },
        desc: 'Column speaker for lobbies & corridors' },
    'PA_MIC': { name: 'Paging Microphone Station', cat: 'PA', subcat: 'Equipment',
        rating: '24V DC', watts: 5,
        brands: { Bosch: 'PLE-1CS', TOA: 'RM-200M' },
        plan: { w: 14, h: 10 }, sym: '🎤', is: 'EN 54-16',
        desc: 'Desktop paging microphone with zone selector' },
    'PA_FIREMAN_MIC': { name: 'Fireman Telephone/Mic', cat: 'PA', subcat: 'Equipment',
        rating: '24V DC', watts: 2,
        brands: { Bosch: 'FMR Mic', Honeywell: 'ESSER FM' },
        plan: { w: 12, h: 10 }, sym: '🎤F', is: 'EN 54-16 / NBC2016',
        desc: 'Fireman override microphone at fire panel location' },
    // ═══ WLD — WATER LEAK DETECTION ═══
    'WLD_PANEL': { name: 'WLD Control Panel', cat: 'WLD', subcat: 'Panel',
        rating: '230V AC', watts: 30,
        brands: { RLE: 'FLX', TTK: 'FG-NET', Honeywell: 'WLD Controller' },
        plan: { w: 28, h: 20 }, sym: '▣W', is: 'EN 50491 / FM DS 5-48',
        wiring: { cable: '2C×0.75mm² screened TP to sensors', power: '230V fused spur', conduit: '20mm PVC' },
        desc: 'Water leak detection controller' },
    'WLD_ROPE': { name: 'Rope Sensor Cable (per m)', cat: 'WLD', subcat: 'Sensor',
        rating: 'N/A', watts: 0, spacing: 'Along pipes/under floor',
        brands: { RLE: 'SC-1', TTK: 'FG-EC', Pentair: 'TraceTek TT5000' },
        plan: { w: 12, h: 6 }, sym: '〰', is: 'FM DS 5-48',
        wiring: { cable: 'Integral conductive sensing cable — 2-wire to panel', conduit: 'Cable tray clip' },
        specs: { detection: 'Within 30 sec', reusable: 'Yes after drying' },
        desc: 'Rope-type water sensing cable. Install under raised floor / near CRAC' },
    'WLD_SPOT': { name: 'Spot Water Detector', cat: 'WLD', subcat: 'Sensor',
        rating: '12V DC', watts: 0.1,
        brands: { RLE: 'WI-F', TTK: 'SU', Honeywell: 'WLD Spot' },
        plan: { w: 10, h: 10 }, sym: '◈', is: 'FM DS 5-48',
        wiring: { cable: '2C×0.75mm² screened to panel', conduit: '20mm PVC' },
        desc: 'Point water detector for specific locations' },
    // ═══ RODENT — Rodent Repellent ═══
    'ROD_CTRL': { name: 'Rodent Repellent Controller', cat: 'RODENT', subcat: 'Panel',
        rating: '230V AC', watts: 40,
        brands: { PestX: 'RC-100', Hertz: 'RRC-4Z' },
        plan: { w: 24, h: 18 }, sym: '▣R', is: 'OEM',
        wiring: { cable: '2C×1.0mm² to emitters', power: '230V fused spur', conduit: '20mm PVC' },
        desc: 'Multi-zone ultrasonic controller' },
    'ROD_EMITTER': { name: 'Ultrasonic Emitter', cat: 'RODENT', subcat: 'Device',
        rating: '24V DC', watts: 2, spacing: '5-8m',
        brands: { PestX: 'EM-50', Hertz: 'EM-4' },
        plan: { w: 10, h: 10 }, sym: '◎R', is: 'OEM',
        wiring: { cable: '2C×1.0mm² from controller', conduit: '20mm PVC / surface clip' },
        specs: { freq: '18-65 kHz', coverage: '50 m²' },
        desc: 'Ultrasonic rodent repellent emitter' },
    'ROD_CABLE': { name: 'Pulse Loop Cable (per m)', cat: 'RODENT', subcat: 'Cable',
        rating: 'N/A', watts: 0,
        brands: { PestX: 'LC-200', Hertz: 'PLC-1' },
        plan: { w: 12, h: 6 }, sym: '━R', is: 'OEM',
        wiring: { cable: 'Integral pulse loop cable — 2-wire to controller', conduit: 'Cable tray clip' },
        desc: 'Pulse wave cable for perimeter protection' },
    // ═══ HSSD — Very Early Smoke Detection (VESDA) ═══
    'HSSD_UNIT': { name: 'VESDA Aspirating Detector', cat: 'HSSD', subcat: 'Detector',
        rating: '24V DC', watts: 25,
        brands: { Xtralis: 'VESDA-E VEA', Honeywell: 'VESDA VLP', Wagner: 'TITANUS' },
        plan: { w: 24, h: 20 }, sym: '▣H', is: 'EN 54-20 / NFPA 76',
        wiring: { cable: '2C×1.5mm² FRLS Cu (power) + 2C×0.75mm² STP (VESDAnet data)', conduit: '20mm GI/PVC', power: '24V DC supervised' },
        specs: { sensitivity: '0.0015-20% obs/m', pipes: '4 intake', range: 'Up to 2000m²', alert: '4 levels' },
        desc: 'VESDA aspirating smoke detector for data centers' },
    'HSSD_PIPE': { name: 'HSSD Sampling Pipe (per m)', cat: 'HSSD', subcat: 'Pipe',
        rating: 'N/A', watts: 0,
        brands: { Xtralis: 'ASD Pipe', Wagner: 'Pipe 25mm' },
        plan: { w: 12, h: 6 }, sym: '─H', is: 'EN 54-20',
        specs: { size: '25mm UPVC', holes: 'Laser drilled' },
        desc: 'Aspirating sampling pipe with sampling holes' },
    'HSSD_CAPILLARY': { name: 'HSSD Capillary Tube', cat: 'HSSD', subcat: 'Pipe',
        rating: 'N/A', watts: 0,
        brands: { Xtralis: 'Capillary 6mm' },
        plan: { w: 8, h: 6 }, sym: '·H', is: 'EN 54-20',
        desc: '6mm capillary tube to sampling point' },
    'HSSD_DISPLAY': { name: 'HSSD Remote Display', cat: 'HSSD', subcat: 'Equipment',
        rating: '24V DC', watts: 3,
        brands: { Xtralis: 'VESDAnet Display', Wagner: 'Display Module' },
        plan: { w: 16, h: 12 }, sym: '□H', is: 'EN 54-20',
        desc: 'Remote LCD display for VESDA status' },
    // ═══ GAS SUPPRESSION ═══
    'GAS_FM200_CYL': { name: 'FM-200 Cylinder Assembly', cat: 'GAS_SUP', subcat: 'Cylinder',
        rating: 'N/A', watts: 0,
        brands: { Kidde: 'FM-200', Tyco: 'SAPPHIRE', Fike: 'FM-200' },
        plan: { w: 18, h: 30 }, sym: '⊡G', is: 'NFPA 2001 / ISO 14520',
        specs: { agent: 'FM-200 (HFC-227ea)', concentration: '7-8%', discharge: '10 sec' },
        desc: 'FM-200 clean agent cylinder' },
    'GAS_NOV_CYL': { name: 'Novec 1230 Cylinder', cat: 'GAS_SUP', subcat: 'Cylinder',
        rating: 'N/A', watts: 0,
        brands: { '3M': 'Novec 1230', Kidde: 'Novec', Tyco: 'SAPPHIRE' },
        plan: { w: 18, h: 30 }, sym: '⊡N', is: 'NFPA 2001 / ISO 14520',
        specs: { agent: 'Novec 1230 (FK-5-1-12)', concentration: '4.2-5.3%', gwp: '1', odp: '0' },
        desc: 'Novec 1230 zero-ODP clean agent cylinder' },
    'GAS_CO2_CYL': { name: 'CO2 Cylinder', cat: 'GAS_SUP', subcat: 'Cylinder',
        rating: 'N/A', watts: 0,
        brands: { Kidde: 'CO2', Tyco: 'CO2 HP' },
        plan: { w: 16, h: 30 }, sym: '⊡C', is: 'NFPA 12 / IS 15493',
        specs: { agent: 'CO2', concentration: '34-50%', hazard: 'Life safety risk' },
        desc: 'CO2 total flooding cylinder (UNMANNED areas only)' },
    'GAS_NOZZLE': { name: 'Gas Discharge Nozzle', cat: 'GAS_SUP', subcat: 'Device',
        rating: 'N/A', watts: 0,
        brands: { Kidde: '360° Nozzle', Fike: 'Nozzle' },
        plan: { w: 12, h: 12 }, sym: '⊛', is: 'NFPA 2001',
        desc: '360° discharge nozzle, ceiling mounted' },
    'GAS_RELEASE_PNL': { name: 'Gas Release Panel', cat: 'GAS_SUP', subcat: 'Panel',
        rating: '24V DC', watts: 25,
        brands: { Kidde: 'Aegis', Fike: 'CyberCat', Tyco: 'Release Panel' },
        plan: { w: 38, h: 28 }, sym: '▣GR', is: 'NFPA 2001 / EN 12094',
        wiring: { cable: '2C×2.5mm² FR XLPE (mains) + 2C×1.5mm² FR (solenoid) + 2C×1.0mm² FR (detectors)', conduit: '20mm GI', power: 'Dedicated MCB + UPS backed' },
        specs: { inputs: 'Zone A+B cross-zone', outputs: 'Solenoid+Siren+Strobe', countdown: '30-60 sec' },
        desc: 'Gas release control panel with cross-zone detection' },
    'GAS_ABORT_SW': { name: 'Abort Switch', cat: 'GAS_SUP', subcat: 'Device',
        rating: '24V DC', watts: 0.1,
        brands: { Honeywell: 'Abort SW', Kidde: 'Abort Button' },
        plan: { w: 10, h: 10 }, sym: '⊘', is: 'NFPA 2001',
        specs: { mount: '1.4m AFF at exit door', color: 'Yellow' },
        desc: 'Gas release abort switch, yellow, at exit door' },
    'GAS_MAN_RELEASE': { name: 'Manual Release Switch', cat: 'GAS_SUP', subcat: 'Device',
        rating: '24V DC', watts: 0.1,
        brands: { Honeywell: 'Manual Release', Kidde: 'MR Switch' },
        plan: { w: 10, h: 10 }, sym: '⊕', is: 'NFPA 2001',
        specs: { mount: '1.4m AFF at exit door', color: 'Red' },
        desc: 'Manual gas release switch, red' },
    'GAS_WARNING': { name: 'Warning Board/Sign', cat: 'GAS_SUP', subcat: 'Device',
        rating: '24V DC', watts: 2,
        brands: { Standard: 'Illuminated Sign' },
        plan: { w: 20, h: 10 }, sym: '⚠G', is: 'NFPA 2001',
        desc: 'Gas discharge warning board at entry/exit' },
    'GAS_PRESSURE_SW': { name: 'Pressure Switch', cat: 'GAS_SUP', subcat: 'Device',
        rating: 'N/A', watts: 0,
        plan: { w: 8, h: 8 }, sym: '◉P', is: 'NFPA 2001',
        desc: 'Cylinder pressure monitoring switch' },
    'GAS_CEIL_SUSPEND': { name: 'Ceiling Suspended Clean Agent Unit', cat: 'GAS_SUP', subcat: 'System',
        rating: 'N/A', watts: 0,
        brands: { Kidde: 'ECS', Tyco: 'INEREX Ceiling', Fike: 'Ceiling Unit' },
        plan: { w: 24, h: 20 }, sym: '⊡CS', is: 'NFPA 2001 / ISO 14520',
        specs: { agent: 'Novec 1230 / FM-200', mount: 'Ceiling suspended', activation: 'Heat / Electrical', area: 'Up to 50m²' },
        desc: 'Self-contained ceiling-mounted clean agent suppression. No pipe work, direct discharge' },
    'GAS_SOLENOID': { name: 'Solenoid Valve', cat: 'GAS_SUP', subcat: 'Device',
        rating: '24V DC', watts: 15,
        brands: { Kidde: 'SV-24', Fike: 'Solenoid' },
        plan: { w: 10, h: 10 }, sym: '◎SV', is: 'NFPA 2001 / EN 12094-4',
        specs: { type: 'Electrical actuator', failsafe: 'Normally closed' },
        desc: 'Cylinder solenoid valve for electrical actuation' },
    'GAS_MANIFOLD': { name: 'Discharge Manifold', cat: 'GAS_SUP', subcat: 'Device',
        rating: 'N/A', watts: 0,
        brands: { Kidde: 'Manifold', Tyco: 'Manifold Assembly' },
        plan: { w: 20, h: 8 }, sym: '═══', is: 'NFPA 2001',
        desc: 'Multi-cylinder manifold for bank connection' },
    // ═══ MODULAR SUPPRESSION ═══
    'MOD_TUBE': { name: 'Modular Tube System', cat: 'MOD_SUP', subcat: 'System',
        rating: 'N/A', watts: 0,
        brands: { Firetrace: 'Direct Release', 'Stat-X': 'Aerosol' },
        plan: { w: 16, h: 20 }, sym: '⊡M', is: 'UL 2127 / NFPA 2001',
        specs: { agent: 'Novec 1230 / HFC-227ea / Aerosol', detection: 'Thermal tube', application: 'Panel/Rack/CNC' },
        desc: 'Self-contained modular suppression with thermal tube detection' },
    'MOD_AEROSOL': { name: 'Aerosol Generator', cat: 'MOD_SUP', subcat: 'System',
        rating: '24V DC activator', watts: 0,
        brands: { Stat_X: 'First Responder', FirePro: 'FP Series' },
        plan: { w: 12, h: 16 }, sym: '⊡A', is: 'UL 2775',
        desc: 'Condensed aerosol fire suppression' },
    // ═══ FIRE EXTINGUISHERS ═══
    'FE_ABC_4': { name: 'ABC Powder 4kg', cat: 'FE', subcat: 'Portable',
        rating: '2A:21B:C', watts: 0,
        brands: { Ceasefire: 'CF-ABC-4', Kanex: 'KP-4', Safex: 'ABC-4' },
        plan: { w: 8, h: 16 }, sym: '🧯', is: 'IS 15683 / NFPA 10',
        specs: { class: 'A,B,C', weight: '4 kg', range: '4-6m', discharge: '15 sec', refill: 'Annual' },
        desc: '4kg ABC dry chemical powder extinguisher' },
    'FE_ABC_6': { name: 'ABC Powder 6kg', cat: 'FE', subcat: 'Portable',
        rating: '3A:34B:C', watts: 0, plan: { w: 8, h: 18 }, sym: '🧯', is: 'IS 15683',
        specs: { class: 'A,B,C', weight: '6 kg' }, desc: '6kg ABC powder' },
    'FE_ABC_9': { name: 'ABC Powder 9kg', cat: 'FE', subcat: 'Portable',
        rating: '4A:55B:C', watts: 0, plan: { w: 10, h: 20 }, sym: '🧯', is: 'IS 15683',
        specs: { class: 'A,B,C', weight: '9 kg' }, desc: '9kg ABC powder' },
    'FE_CO2_2': { name: 'CO2 Extinguisher 2kg', cat: 'FE', subcat: 'Portable',
        rating: '5B:C:E', watts: 0,
        brands: { Ceasefire: 'CF-CO2-2', Kanex: 'KC-2' },
        plan: { w: 8, h: 16 }, sym: '🧯C', is: 'IS 2878 / NFPA 10',
        specs: { class: 'B,C,E (Electrical)', weight: '2 kg', range: '2-3m' },
        desc: '2kg CO2 for electrical fires, server rooms' },
    'FE_CO2_4': { name: 'CO2 Extinguisher 4.5kg', cat: 'FE', subcat: 'Portable',
        rating: '21B:C:E', watts: 0, plan: { w: 10, h: 20 }, sym: '🧯C', is: 'IS 2878',
        specs: { class: 'B,C,E', weight: '4.5 kg' }, desc: '4.5kg CO2 extinguisher' },
    'FE_FOAM_9': { name: 'Foam Extinguisher 9L', cat: 'FE', subcat: 'Portable',
        rating: '3A:55B', watts: 0, plan: { w: 10, h: 20 }, sym: '🧯F', is: 'IS 15683',
        specs: { class: 'A,B', weight: '14 kg' }, desc: '9L mechanical foam' },
    'FE_CLEAN_2': { name: 'Clean Agent 2kg', cat: 'FE', subcat: 'Portable',
        rating: '5B:C:E', watts: 0, plan: { w: 8, h: 16 }, sym: '🧯K', is: 'IS 15683',
        brands: { Ceasefire: 'HFC-236fa', Kanex: 'Clean Agent' },
        specs: { class: 'B,C,E', agent: 'HFC-236fa', noResidue: 'Yes' },
        desc: 'Clean agent for server rooms — no residue' },
    'FE_WATER_9': { name: 'Water Extinguisher 9L', cat: 'FE', subcat: 'Portable',
        rating: '3A', watts: 0, plan: { w: 10, h: 20 }, sym: '🧯W', is: 'IS 15683',
        specs: { class: 'A only', weight: '14 kg' }, desc: '9L water type (Class A only)' },
    'FE_TROLLEY_50': { name: 'Trolley Type 50kg ABC', cat: 'FE', subcat: 'Trolley',
        rating: '20A:233B:C', watts: 0, plan: { w: 18, h: 24 }, sym: '🧯T', is: 'IS 15683',
        specs: { class: 'A,B,C', weight: '50 kg', mobility: 'Wheeled' },
        desc: '50kg trolley mounted ABC for warehouses' },
    'FE_WET_CHEM': { name: 'Wet Chemical 6L (Class F)', cat: 'FE', subcat: 'Portable',
        rating: '13A:75F', watts: 0, plan: { w: 8, h: 18 }, sym: '🧯Y', is: 'IS 15683 / EN 3',
        brands: { Ceasefire: 'WC-6', Kanex: 'Kitchen Guard' },
        specs: { class: 'A,F (cooking oils)', weight: '9 kg', agent: 'Potassium acetate' },
        desc: '6L wet chemical for commercial kitchens — Class F fires' },
    'FE_DCLASS_9': { name: 'D-Class Metal Fire 9kg', cat: 'FE', subcat: 'Portable',
        rating: 'D', watts: 0, plan: { w: 10, h: 20 }, sym: '🧯D', is: 'IS 15683 / NFPA 10',
        brands: { Ceasefire: 'Met-L-X', Kanex: 'D-Class' },
        specs: { class: 'D (combustible metals)', agent: 'Sodium chloride / Copper powder', weight: '9 kg' },
        desc: 'For magnesium, titanium, lithium, sodium metal fires' },
    'FE_LI_ION': { name: 'Lithium Battery Extinguisher 9L', cat: 'FE', subcat: 'Portable',
        rating: 'A:B:Li-Ion', watts: 0, plan: { w: 10, h: 20 }, sym: '🧯L', is: 'EN 3-7 / UL',
        brands: { AVD: 'AVD Agent', Ceasefire: 'LiFe' },
        specs: { class: 'A,B,Li-Ion', agent: 'AVD (Aqueous Vermiculite Dispersion)', weight: '13 kg' },
        desc: 'For lithium-ion battery thermal runaway — data centers, EV charging' },
    'FE_WATER_MIST': { name: 'Water Mist Extinguisher 6L', cat: 'FE', subcat: 'Portable',
        rating: '13A:5F:E', watts: 0, plan: { w: 8, h: 18 }, sym: '🧯M', is: 'BS 6165 / EN 3',
        brands: { Jactone: 'EWM6', Ceasefire: 'Water Mist' },
        specs: { class: 'A,B,C,F,E (up to 1000V)', agent: 'De-ionized water mist' },
        desc: 'Dry water mist — safe for electrical up to 1000V' },
    'FE_KITCHEN_HOOD': { name: 'Kitchen Hood Suppression', cat: 'FE', subcat: 'Fixed',
        rating: 'N/A', watts: 0, plan: { w: 24, h: 16 }, sym: '🧯KH', is: 'UL 300 / NFPA 17A',
        brands: { Ansul: 'R-102', Kidde: 'Kitchen Shield', Lehavot: 'Hood' },
        specs: { agent: 'Wet chemical', activation: 'Fusible link 182°C / Manual pull', coverage: 'Hood + Duct + Appliance' },
        desc: 'Kitchen hood wet chemical suppression — auto/manual activation' },
    'FE_HOSE_REEL': { name: 'Hose Reel 30m', cat: 'FE', subcat: 'Fixed',
        rating: 'Class A', watts: 0, plan: { w: 14, h: 14 }, sym: '⊙HR', is: 'IS 884 / NBC2016 Part-4',
        brands: { Minimax: 'HR-30', Standard: 'First Aid Hose' },
        specs: { length: '30m', nozzle: 'Shut-off type', flow: 'Min 0.4 L/s', pressure: '3.5 bar' },
        desc: 'First-aid hose reel — 30m rubber hose, 19mm dia' },
    'FE_CABINET': { name: 'Fire Cabinet (Hose + Extinguisher)', cat: 'FE', subcat: 'Fixed',
        rating: 'N/A', watts: 0, plan: { w: 20, h: 24 }, sym: '▣FC', is: 'IS 884 / NBC2016',
        specs: { contents: 'HR + 2×ABC 4kg', material: 'MS powder coated' },
        desc: 'Recessed fire cabinet with hose reel + 2 extinguishers' },
    'FE_STANDPIPE': { name: 'Standpipe / Landing Valve', cat: 'FE', subcat: 'Fixed',
        rating: 'N/A', watts: 0, plan: { w: 10, h: 10 }, sym: '◉SP', is: 'IS 3844 / NBC2016',
        specs: { type: 'Wet riser 100mm', connection: 'Instantaneous 63mm male' },
        desc: 'Wet riser landing valve at each floor' },
    'FE_SIAMESE': { name: 'Siamese Connection (FDC)', cat: 'FE', subcat: 'Fixed',
        rating: 'N/A', watts: 0, plan: { w: 14, h: 10 }, sym: '◉FDC', is: 'IS 3844 / NFPA 14',
        specs: { type: 'Fire Department Connection', inlets: '2×63mm female' },
        desc: 'Siamese/FDC at ground floor for fire brigade pumper' },
    // ═══ WLD — COMPREHENSIVE WATER LEAK DETECTION ═══
    'WLD_PANEL_4Z': { name: 'WLD Panel 4-Zone', cat: 'WLD', subcat: 'Panel',
        rating: '230V AC', watts: 35,
        brands: { RLE: 'FLX-4', TTK: 'FG-NET4', Aqualeak: 'AQ-4' },
        plan: { w: 28, h: 20 }, sym: '▣W4', is: 'EN 50491 / FM DS 5-48',
        wiring: { cable: '2C×0.75mm² screened twisted pair', conduit: '20mm PVC', power: '230V AC fused spur' },
        specs: { zones: 4, maxLength: '200m per zone', relay: '4 SPDT', protocol: 'Modbus RTU RS-485' },
        desc: '4-zone water leak controller with Modbus' },
    'WLD_PANEL_8Z': { name: 'WLD Panel 8-Zone', cat: 'WLD', subcat: 'Panel',
        rating: '230V AC', watts: 50,
        brands: { RLE: 'FLX-8', TTK: 'FG-NET8', Pentair: 'TT-8Z' },
        plan: { w: 32, h: 22 }, sym: '▣W8', is: 'EN 50491 / FM DS 5-48',
        wiring: { cable: '2C×0.75mm² screened twisted pair', conduit: '20mm PVC', power: '230V AC fused spur' },
        specs: { zones: 8, maxLength: '200m per zone', relay: '8 SPDT', protocol: 'BACnet/Modbus' },
        desc: '8-zone WLD controller with BMS integration' },
    'WLD_PANEL_16Z': { name: 'WLD Panel 16-Zone Addressable', cat: 'WLD', subcat: 'Panel',
        rating: '230V AC', watts: 60,
        brands: { RLE: 'Seahawk SD16', TTK: 'FG-NET16', Aquilar: 'AT-100' },
        plan: { w: 36, h: 24 }, sym: '▣W16', is: 'EN 50491 / FM DS 5-48',
        wiring: { cable: '2C×0.75mm² screened twisted pair', conduit: '20mm PVC', power: '230V AC fused spur' },
        specs: { zones: 16, addressable: 'Yes — locates leak within 1m', protocol: 'BACnet IP/Modbus TCP' },
        desc: '16-zone addressable WLD — pinpoints leak location' },
    'WLD_ROPE_STD': { name: 'Rope Sensor — Standard (conductive)', cat: 'WLD', subcat: 'Sensor',
        rating: 'N/A', watts: 0, spacing: 'Under raised floor / along pipes',
        brands: { RLE: 'SC-1', TTK: 'FG-EC', Pentair: 'TT5000', Aquilar: 'WLD Rope' },
        plan: { w: 12, h: 6 }, sym: '〰', is: 'FM DS 5-48',
        wiring: { cable: 'Integral sensing cable — 2-wire to panel', conduit: 'Cable tray or clipped' },
        specs: { detection: '30 sec', reusable: 'Yes after drying', maxLen: '150m per zone' },
        desc: 'Standard conductive rope sensor — general water leak' },
    'WLD_ROPE_ACID': { name: 'Rope Sensor — Acid/Chemical Resistant', cat: 'WLD', subcat: 'Sensor',
        rating: 'N/A', watts: 0, spacing: 'Under battery rooms / chemical stores',
        brands: { RLE: 'SC-A', TTK: 'FG-AC', Pentair: 'TT-CHEM' },
        plan: { w: 12, h: 6 }, sym: '〰A', is: 'FM DS 5-48',
        wiring: { cable: 'Chemical-resistant sensing cable', conduit: 'CPVC / HDPE' },
        specs: { detection: '30 sec', chemicals: 'H2SO4, HCl, NaOH', pH: '1-14 range' },
        desc: 'Acid/alkali resistant rope for battery rooms, labs' },
    'WLD_ROPE_OIL': { name: 'Rope Sensor — Hydrocarbon/Oil', cat: 'WLD', subcat: 'Sensor',
        rating: 'N/A', watts: 0,
        brands: { RLE: 'SC-H', TTK: 'FG-OD', Pentair: 'TT-HC' },
        plan: { w: 12, h: 6 }, sym: '〰O', is: 'FM DS 5-48',
        wiring: { cable: 'Hydrocarbon sensing cable', conduit: 'SS tray' },
        specs: { detects: 'Diesel, Jet-A, Transformer oil, Hydraulic fluid' },
        desc: 'Hydrocarbon fuel/oil sensing rope — transformer rooms, DG sets' },
    'WLD_SPOT_FL': { name: 'Spot Detector — Floor Mount', cat: 'WLD', subcat: 'Sensor',
        rating: '12V DC', watts: 0.1,
        brands: { RLE: 'WI-F', TTK: 'SU-S', Honeywell: '470PB' },
        plan: { w: 10, h: 10 }, sym: '◈F', is: 'FM DS 5-48',
        wiring: { cable: '2C×0.75mm² screened to panel', conduit: '20mm PVC' },
        specs: { mount: 'Floor / drip tray', ip: 'IP68', alarm: 'Contact closure + LED' },
        desc: 'Point water detector for CRAC drip trays, valve pits' },
    'WLD_SPOT_PIPE': { name: 'Spot Detector — Pipe Clamp', cat: 'WLD', subcat: 'Sensor',
        rating: '12V DC', watts: 0.1,
        brands: { RLE: 'WI-P', Aquilar: 'Pipe Guard' },
        plan: { w: 8, h: 8 }, sym: '◈P', is: 'FM DS 5-48',
        wiring: { cable: '2C×0.75mm² screened to panel', conduit: '20mm PVC' },
        specs: { mount: 'Clamp on pipe joints, flanges, valve glands', detects: 'Drip/seepage' },
        desc: 'Clamp-on detector for pipe joints and flanges' },
    'WLD_COND': { name: 'Condensation Sensor', cat: 'WLD', subcat: 'Sensor',
        rating: '12V DC', watts: 0.1,
        brands: { RLE: 'CD-1', TTK: 'CS-100' },
        plan: { w: 8, h: 8 }, sym: '◈C', is: 'EN 50491',
        wiring: { cable: '2C×0.75mm² to panel', conduit: '20mm PVC' },
        specs: { detects: 'Surface condensation', temp: 'Dew point calculation', relay: 'SPDT' },
        desc: 'Surface condensation sensor for cold pipes, AHU' },
    'WLD_SHUTOFF': { name: 'Auto Shutoff Valve (Motorized)', cat: 'WLD', subcat: 'Actuator',
        rating: '24V DC', watts: 8,
        brands: { Honeywell: 'V5011', Belimo: 'LR24A', RLE: 'WV-1' },
        plan: { w: 12, h: 12 }, sym: '⊗V', is: 'FM DS 5-48',
        wiring: { cable: '3C×1.0mm² (signal + power)', conduit: '20mm PVC' },
        specs: { type: 'Ball valve motorized', action: 'Close on alarm', fail: 'Stays last position' },
        desc: 'Auto shutoff valve — closes on WLD alarm' },
    'WLD_ZONE_MOD': { name: 'WLD Zone Module', cat: 'WLD', subcat: 'Module',
        rating: '24V DC', watts: 0.5,
        brands: { RLE: 'ZM-1', TTK: 'ZM-100' },
        plan: { w: 10, h: 8 }, sym: '▫W', is: 'FM DS 5-48',
        wiring: { cable: '2C×0.75mm² screened TP to panel', conduit: '20mm PVC' },
        specs: { zones: '1 zone expansion', maxLen: '200m', addressable: 'Yes' },
        desc: 'Zone expansion module — adds 1 monitored zone' },
    'WLD_RELAY': { name: 'WLD Dry Contact Relay', cat: 'WLD', subcat: 'Module',
        rating: '24V DC', watts: 0.2,
        brands: { RLE: 'RLY-4', Standard: '4-relay module' },
        plan: { w: 10, h: 8 }, sym: '▪W', is: 'FM DS 5-48',
        wiring: { cable: '2C×0.75mm² to BMS/FACP', conduit: '20mm PVC' },
        specs: { contacts: '4×SPDT', rating: '2A 30VDC', interface: 'To BMS / FAS' },
        desc: 'Relay module for BMS/FAS integration' },
    // ═══ RODENT — COMPREHENSIVE RODENT REPELLENT SYSTEM ═══
    'ROD_CTRL_4Z': { name: 'Rodent Controller 4-Zone', cat: 'RODENT', subcat: 'Panel',
        rating: '230V AC', watts: 40,
        brands: { PestX: 'RC-4Z', Hertz: 'RRC-4', RodentStop: 'RS-4Z' },
        plan: { w: 24, h: 18 }, sym: '▣R4', is: 'OEM Spec',
        wiring: { cable: '2C×1.0mm² to emitters', power: '230V fused spur', conduit: '20mm PVC' },
        specs: { zones: 4, emitters: 'Up to 20 per zone', freq: '18-65 kHz sweeping', monitor: 'LED per zone' },
        desc: '4-zone ultrasonic rodent controller' },
    'ROD_CTRL_8Z': { name: 'Rodent Controller 8-Zone', cat: 'RODENT', subcat: 'Panel',
        rating: '230V AC', watts: 60,
        brands: { PestX: 'RC-8Z', Hertz: 'RRC-8', RodentStop: 'RS-8Z' },
        plan: { w: 30, h: 20 }, sym: '▣R8', is: 'OEM Spec',
        wiring: { cable: '2C×1.0mm² to emitters', power: '230V fused spur', conduit: '20mm PVC', bms: 'RS-485 Modbus' },
        specs: { zones: 8, emitters: 'Up to 20 per zone', protocol: 'Modbus RTU for BMS' },
        desc: '8-zone rodent controller with BMS interface' },
    'ROD_ULTRA_STD': { name: 'Ultrasonic Emitter — Standard', cat: 'RODENT', subcat: 'Device',
        rating: '24V DC', watts: 2, spacing: '5-8m',
        brands: { PestX: 'EM-50', Hertz: 'EM-4', RodentStop: 'UE-S' },
        plan: { w: 10, h: 10 }, sym: '◎R', is: 'OEM',
        wiring: { cable: '2C×1.0mm² from controller', conduit: '20mm PVC or surface clip' },
        specs: { freq: '18-65 kHz variable sweep', coverage: '50 m²', spl: '120 dB ultrasonic' },
        desc: 'Standard ultrasonic emitter — cable trays, false ceilings' },
    'ROD_ULTRA_HD': { name: 'Ultrasonic Emitter — High Power', cat: 'RODENT', subcat: 'Device',
        rating: '24V DC', watts: 4, spacing: '8-12m',
        brands: { PestX: 'EM-100HD', RodentStop: 'UE-HP' },
        plan: { w: 12, h: 12 }, sym: '◎RH', is: 'OEM',
        wiring: { cable: '2C×1.0mm² from controller', conduit: '20mm PVC' },
        specs: { freq: '18-65 kHz', coverage: '100 m²', spl: '135 dB ultrasonic' },
        desc: 'High-power emitter for warehouses, large risers' },
    'ROD_ELECTROMAGNETIC': { name: 'Electromagnetic Pulse Emitter', cat: 'RODENT', subcat: 'Device',
        rating: '24V DC', watts: 3, spacing: '6-10m',
        brands: { PestX: 'EMP-60', Hertz: 'EM-P' },
        plan: { w: 10, h: 10 }, sym: '⚡R', is: 'OEM',
        wiring: { cable: '2C×1.0mm² from controller', conduit: '20mm PVC' },
        specs: { type: 'EM pulse along wiring/conduit', coverage: 'Through walls via wiring' },
        desc: 'Sends EM pulses through building wiring — deters in-wall nesting' },
    'ROD_STROBE': { name: 'Strobe Deterrent', cat: 'RODENT', subcat: 'Device',
        rating: '24V DC', watts: 1.5,
        brands: { PestX: 'ST-LED', RodentStop: 'Flash' },
        plan: { w: 8, h: 8 }, sym: '✦R', is: 'OEM',
        wiring: { cable: '2C×1.0mm² from controller', conduit: '20mm PVC' },
        specs: { flash: 'Random pattern LED strobe', wavelength: 'White + UV' },
        desc: 'Random strobe to deter rodents in dark spaces' },
    'ROD_BARRIER_CABLE': { name: 'Barrier Cable (per m)', cat: 'RODENT', subcat: 'Cable',
        rating: 'N/A', watts: 0,
        brands: { PestX: 'BC-200', Hertz: 'BLC-1' },
        plan: { w: 12, h: 6 }, sym: '━RB', is: 'OEM',
        wiring: { cable: 'Integral pulse barrier cable — 2-wire to controller', conduit: 'Surface mount clip' },
        specs: { type: 'Mild electric pulse barrier', voltage: 'Safe low-voltage pulse', mount: 'Along cable trays, entry points' },
        desc: 'Electric pulse barrier cable — prevents rodent crossing at entry points' },
    'ROD_PULSE_LOOP': { name: 'Pulse Loop Cable (per m)', cat: 'RODENT', subcat: 'Cable',
        rating: 'N/A', watts: 0,
        brands: { PestX: 'LC-200', Hertz: 'PLC-1', RodentStop: 'Loop' },
        plan: { w: 12, h: 6 }, sym: '━RP', is: 'OEM',
        wiring: { cable: 'Integral sensing/pulse loop', conduit: 'Cable tray clip' },
        specs: { type: 'Combined sensing + pulse deterrent loop' },
        desc: 'Sensing + deterrent loop cable for cable tray perimeter' },
    'ROD_MONITOR_MOD': { name: 'Rodent Monitoring Module', cat: 'RODENT', subcat: 'Module',
        rating: '24V DC', watts: 0.5,
        brands: { PestX: 'MM-1', Hertz: 'MON' },
        plan: { w: 10, h: 8 }, sym: '▫RM', is: 'OEM',
        wiring: { cable: '2C×0.75mm² RS-485 bus', conduit: '20mm PVC' },
        specs: { inputs: '4 zone status', relay: '2 SPDT alarm', protocol: 'RS-485 Modbus' },
        desc: 'Monitoring module for BMS alarm interface' },
    'ROD_JB': { name: 'Rodent System Junction Box', cat: 'RODENT', subcat: 'Accessory',
        rating: 'N/A', watts: 0,
        plan: { w: 8, h: 8 }, sym: '╋R', is: 'OEM',
        wiring: { cable: 'Loop in/out', conduit: '20mm PVC' },
        desc: 'IP55 junction box for emitter wiring connections' },
    // ═══ HSSD / VESDA — COMPREHENSIVE ASPIRATING DETECTION ═══
    'HSSD_VEA': { name: 'VESDA-E VEA (Addressable)', cat: 'HSSD', subcat: 'Detector',
        rating: '24V DC', watts: 30,
        brands: { Xtralis: 'VESDA-E VEA-040', Honeywell: 'VEA-040-A00' },
        plan: { w: 28, h: 22 }, sym: '▣VEA', is: 'EN 54-20 / UL 268',
        wiring: { cable: '2C×1.5mm² FRLS (power) + 2C×0.75mm² screened TP (data)', conduit: '20mm GI/PVC', power: '24V DC supervised', protocol: 'VESDAnet' },
        specs: { pipes: 4, holes: '40 per pipe', area: 'Up to 2000m²', sensitivity: '0.0015-20% obs/m', addressable: 'Yes — locates zone of origin' },
        desc: 'Addressable VESDA-E — pinpoints which pipe detects smoke' },
    'HSSD_VEP': { name: 'VESDA-E VEP (Point)', cat: 'HSSD', subcat: 'Detector',
        rating: '24V DC', watts: 5,
        brands: { Xtralis: 'VESDA-E VEP-A00', Honeywell: 'VEP' },
        plan: { w: 16, h: 14 }, sym: '▣VEP', is: 'EN 54-20',
        wiring: { cable: '2C×1.5mm² FRLS (power) + SLC loop from FACP', conduit: '20mm PVC' },
        specs: { pipes: 1, area: 'Up to 200m²', mount: 'In-ceiling / wall', addressable: 'Via SLC' },
        desc: 'Compact single-pipe VESDA for small rooms, cabinets' },
    'HSSD_VLC': { name: 'VESDA VLC (Compact Laser)', cat: 'HSSD', subcat: 'Detector',
        rating: '24V DC', watts: 3.5,
        brands: { Xtralis: 'VESDA VLC-500' },
        plan: { w: 14, h: 12 }, sym: '▣VLC', is: 'EN 54-20',
        wiring: { cable: '2C×1.5mm² FRLS (power)', conduit: '20mm PVC' },
        specs: { pipes: 1, area: 'Up to 200m²', class: 'A/B/C selectable' },
        desc: 'Compact VESDA for small IT rooms and retail' },
    'HSSD_VLI': { name: 'VESDA VLI (Industrial)', cat: 'HSSD', subcat: 'Detector',
        rating: '24V DC', watts: 40,
        brands: { Xtralis: 'VESDA VLI' },
        plan: { w: 30, h: 24 }, sym: '▣VLI', is: 'EN 54-20 / FM 3210',
        wiring: { cable: '2C×1.5mm² FRLS armoured (power) + 2C×0.75mm² STP (data)', conduit: '25mm GI', power: '24V DC supervised' },
        specs: { pipes: 4, area: 'Up to 4000m²', environment: 'Dusty/harsh industrial', filter: 'Dual-stage' },
        desc: 'Industrial VESDA for warehouses, manufacturing halls' },
    'HSSD_FILTER': { name: 'HSSD Replacement Filter', cat: 'HSSD', subcat: 'Accessory',
        rating: 'N/A', watts: 0,
        brands: { Xtralis: 'VSP-005', Wagner: 'Filter Module' },
        plan: { w: 8, h: 8 }, sym: '▫F', is: 'EN 54-20',
        desc: 'Replacement air filter for VESDA detector' },
    'HSSD_NET_MOD': { name: 'VESDAnet Network Module', cat: 'HSSD', subcat: 'Module',
        rating: '24V DC', watts: 2,
        brands: { Xtralis: 'VN-A00', Honeywell: 'VESDAnet Hub' },
        plan: { w: 12, h: 10 }, sym: '▫VN', is: 'EN 54-20',
        wiring: { cable: 'Cat5e STP (Ethernet) or 2C×0.75mm² STP (RS-485)', conduit: '20mm PVC' },
        specs: { protocol: 'VESDAnet / BACnet IP / Modbus TCP', interface: 'To BMS / NMS' },
        desc: 'Network module for BMS/NMS integration' },
    'HSSD_RELAY_MOD': { name: 'HSSD Relay Module', cat: 'HSSD', subcat: 'Module',
        rating: '24V DC', watts: 1,
        brands: { Xtralis: 'VRM-A00' },
        plan: { w: 10, h: 8 }, sym: '▪VR', is: 'EN 54-20',
        wiring: { cable: '2C×1.0mm² to FAS/GAS panels', conduit: '20mm PVC' },
        specs: { relays: '6 programmable', interface: 'To FACP / Gas release' },
        desc: 'Relay module for FACP/gas suppression integration' },
    'HSSD_SAMPLING_HEAD': { name: 'HSSD Microbore Sampling Head', cat: 'HSSD', subcat: 'Accessory',
        rating: 'N/A', watts: 0,
        brands: { Xtralis: 'MBK', Wagner: 'Sampling Point' },
        plan: { w: 6, h: 6 }, sym: '·SH', is: 'EN 54-20',
        specs: { size: '6mm capillary to 25mm pipe', mount: 'Ceiling / rack top' },
        desc: 'Microbore sampling point for rack-top or ceiling' },
    // ═══ GAS SUPPRESSION — ADDITIONAL CLEAN AGENTS ═══
    'GAS_IG541_CYL': { name: 'IG-541 (Inergen) Cylinder', cat: 'GAS_SUP', subcat: 'Cylinder',
        rating: 'N/A', watts: 0,
        brands: { Tyco: 'INERGEN', Kidde: 'IG-541', Minimax: 'Oxeo' },
        plan: { w: 16, h: 32 }, sym: '⊡I5', is: 'NFPA 2001 / ISO 14520',
        wiring: { cable: 'N/A (pneumatic actuation) + 2C×1.5mm² to solenoid', conduit: '25mm GI' },
        specs: { agent: 'IG-541 (N2 52% + Ar 40% + CO2 8%)', concentration: '36-43%', pressure: '200/300 bar', gwp: '0', odp: '0', discharge: '60 sec' },
        desc: 'Inert gas IG-541 — safe for occupied spaces, zero GWP' },
    'GAS_IG55_CYL': { name: 'IG-55 (Argonite) Cylinder', cat: 'GAS_SUP', subcat: 'Cylinder',
        rating: 'N/A', watts: 0,
        brands: { Gielle: 'IG-55', Fike: 'IG-55', Kidde: 'Argonite' },
        plan: { w: 16, h: 32 }, sym: '⊡I55', is: 'NFPA 2001 / ISO 14520',
        wiring: { cable: '2C×1.5mm² to solenoid', conduit: '25mm GI' },
        specs: { agent: 'IG-55 (N2 50% + Ar 50%)', concentration: '38-43%', pressure: '200/300 bar', gwp: '0', odp: '0' },
        desc: 'Inert gas IG-55 Argonite — N2+Ar blend, safe for people' },
    'GAS_IG01_CYL': { name: 'IG-01 (Argon) Cylinder', cat: 'GAS_SUP', subcat: 'Cylinder',
        rating: 'N/A', watts: 0,
        brands: { Kidde: 'IG-01', Minimax: 'Oxeo Argon' },
        plan: { w: 16, h: 32 }, sym: '⊡IG1', is: 'NFPA 2001 / ISO 14520',
        wiring: { cable: '2C×1.5mm² to solenoid', conduit: '25mm GI' },
        specs: { agent: 'IG-01 (100% Argon)', concentration: '38-43%', pressure: '200/300 bar', gwp: '0' },
        desc: 'Pure argon suppression for sensitive heritage/archive areas' },
    'GAS_IG100_CYL': { name: 'IG-100 (Nitrogen) Cylinder', cat: 'GAS_SUP', subcat: 'Cylinder',
        rating: 'N/A', watts: 0,
        brands: { Kidde: 'IG-100', Fike: 'N2 Suppression' },
        plan: { w: 16, h: 32 }, sym: '⊡N2', is: 'NFPA 2001 / ISO 14520',
        wiring: { cable: '2C×1.5mm² to solenoid', conduit: '25mm GI' },
        specs: { agent: 'IG-100 (100% Nitrogen)', concentration: '35-43%', gwp: '0' },
        desc: 'Pure nitrogen suppression' },
    'GAS_NOZZLE_180': { name: 'Gas Nozzle 180° Half-pattern', cat: 'GAS_SUP', subcat: 'Device',
        rating: 'N/A', watts: 0,
        brands: { Kidde: '180° Nozzle', Fike: 'Half Nozzle' },
        plan: { w: 12, h: 12 }, sym: '⊛H', is: 'NFPA 2001',
        desc: '180° half-pattern nozzle for wall-mounted applications' },
    'GAS_NOZZLE_SPOT': { name: 'Gas Nozzle — Spot Application', cat: 'GAS_SUP', subcat: 'Device',
        rating: 'N/A', watts: 0,
        brands: { Kidde: 'Spot Nozzle' },
        plan: { w: 10, h: 10 }, sym: '⊛S', is: 'NFPA 2001',
        desc: 'Spot application nozzle — direct at specific equipment' },
    'GAS_DAMPER': { name: 'Pressure Relief Damper', cat: 'GAS_SUP', subcat: 'Device',
        rating: 'N/A', watts: 0,
        brands: { Ruskin: 'PRD', Standard: 'Relief Vent' },
        plan: { w: 14, h: 14 }, sym: '▭PR', is: 'NFPA 2001',
        specs: { type: 'Gravity-operated', activation: 'Room pressure rise during discharge' },
        desc: 'Pressure relief damper — prevents room over-pressurization' },
    'GAS_DOOR_HOLD': { name: 'Door Holder Release', cat: 'GAS_SUP', subcat: 'Device',
        rating: '24V DC', watts: 1,
        brands: { Standard: 'EM Door Holder' },
        plan: { w: 8, h: 8 }, sym: '▬DH', is: 'NFPA 2001',
        wiring: { cable: '2C×1.0mm² from release panel', conduit: '20mm PVC' },
        desc: 'EM door holder — releases to seal room before discharge' },
    'GAS_CROSSZONE_DET': { name: 'Cross-Zone Detector (Dual-Tech)', cat: 'GAS_SUP', subcat: 'Detector',
        rating: '24V SLC', watts: 0.5,
        brands: { Honeywell: 'Multi-Criteria', Bosch: 'FCP-500' },
        plan: { w: 14, h: 14 }, sym: '◇CZ', is: 'NFPA 2001 / EN 12094',
        wiring: { cable: '2C×1.0mm² SLC', conduit: '20mm PVC' },
        specs: { detection: 'Smoke + Heat dual technology', zones: 'Zone A + Zone B required', countdown: '30-60 sec after 2nd zone' },
        desc: 'Cross-zone detector — 2 zones must confirm before gas release' },
    // ═══ MODULAR SUPPRESSION — COMPREHENSIVE ═══
    'MOD_SERVER_RACK': { name: 'Server Rack Suppression (1U/2U)', cat: 'MOD_SUP', subcat: 'System',
        rating: 'N/A', watts: 0,
        brands: { Firetrace: 'Rack Module', 'Stat-X': '1U Unit', Kidde: 'RackGuard' },
        plan: { w: 16, h: 8 }, sym: '⊡SR', is: 'UL 2127 / NFPA 2001',
        wiring: { cable: 'Thermal tube detection (no wiring)', conduit: 'N/A' },
        specs: { agent: 'Novec 1230 / HFC-227ea', activation: 'Thermal tube 79°C', mount: '1U/2U rack space', area: 'Up to 42U rack' },
        desc: 'Self-contained rack-mount suppression — thermal tube activation' },
    'MOD_ELEC_PANEL': { name: 'Electrical Panel Suppression', cat: 'MOD_SUP', subcat: 'System',
        rating: 'N/A', watts: 0,
        brands: { Firetrace: 'DLP', 'Stat-X': 'Panel Guard', FirePro: 'FP-40S' },
        plan: { w: 14, h: 20 }, sym: '⊡EP', is: 'UL 2127',
        wiring: { cable: 'Thermal tube (self-contained)', conduit: 'N/A' },
        specs: { agent: 'Novec 1230 / HFC-227ea / Aerosol', activation: 'Thermal tube 100°C', application: 'MCC, MDB, SMDB panels' },
        desc: 'Self-contained suppression for electrical switchgear panels' },
    'MOD_CNC_MACHINE': { name: 'CNC Machine Suppression', cat: 'MOD_SUP', subcat: 'System',
        rating: 'N/A', watts: 0,
        brands: { Firetrace: 'ILP', Minimax: 'MX-CNC' },
        plan: { w: 20, h: 16 }, sym: '⊡CN', is: 'UL 2127 / FM 5560',
        wiring: { cable: 'Thermal tube + 2C×1.0mm² signal to interlock', conduit: 'Flexible' },
        specs: { agent: 'Novec 1230 / CO2', activation: 'Thermal tube', application: 'CNC, EDM, 3D printer' },
        desc: 'Machine tool suppression — auto machine shutdown interlock' },
    'MOD_UPS_CAB': { name: 'UPS Cabinet Suppression', cat: 'MOD_SUP', subcat: 'System',
        rating: 'N/A', watts: 0,
        brands: { Firetrace: 'UPS Guard', 'Stat-X': 'Cabinet' },
        plan: { w: 16, h: 20 }, sym: '⊡UPS', is: 'UL 2127',
        wiring: { cable: 'Thermal tube + 2C×1.0mm² alarm signal', conduit: '20mm PVC for signal wire' },
        specs: { agent: 'Novec 1230 / HFC-227ea', activation: 'Thermal tube 79°C' },
        desc: 'UPS/battery cabinet suppression' },
    'MOD_BATTERY_ROOM': { name: 'Battery Room Suppression', cat: 'MOD_SUP', subcat: 'System',
        rating: 'N/A', watts: 0,
        brands: { Kidde: 'Battery Guard', Minimax: 'LiPro' },
        plan: { w: 24, h: 20 }, sym: '⊡BAT', is: 'UL 9540A / NFPA 855',
        wiring: { cable: 'Thermal detection wire + 2C×1.5mm² to solenoid', conduit: '25mm GI' },
        specs: { agent: 'Water mist / Novec 1230', application: 'Li-ion BESS, UPS battery rooms', detection: 'Linear heat + gas detection' },
        desc: 'Battery room/BESS suppression — Li-ion thermal runaway protection' },
    'MOD_KITCHEN': { name: 'Kitchen Hood Suppression System', cat: 'MOD_SUP', subcat: 'System',
        rating: 'N/A', watts: 0,
        brands: { Ansul: 'R-102', Kidde: 'Kitchen Shield', Lehavot: 'Auto' },
        plan: { w: 22, h: 16 }, sym: '⊡KT', is: 'UL 300 / NFPA 17A',
        wiring: { cable: 'Fusible link detection (no wire) + 2C×1.0mm² to gas shutoff', conduit: 'SS tube' },
        specs: { agent: 'Wet chemical (potassium acetate)', activation: 'Fusible link 182°C / Manual pull', coverage: 'Hood duct + appliance + plenum' },
        desc: 'Kitchen hood wet chemical — auto/manual, includes gas shutoff' },
    'MOD_VEHICLE': { name: 'Vehicle/DG Set Suppression', cat: 'MOD_SUP', subcat: 'System',
        rating: 'N/A', watts: 0,
        brands: { Firetrace: 'Vehicle', Kidde: 'DG Guard' },
        plan: { w: 18, h: 14 }, sym: '⊡VH', is: 'UL 2127',
        wiring: { cable: 'Thermal tube + heat tape detection', conduit: 'Armoured flexible' },
        specs: { agent: 'Dry chemical / Novec 1230', application: 'DG set, transformer, vehicle engine bay' },
        desc: 'Vehicle/DG set engine bay suppression — thermal tube detection' },
    'MOD_AEROSOL_CEILING': { name: 'Aerosol Generator — Ceiling Mount', cat: 'MOD_SUP', subcat: 'System',
        rating: '24V DC electrical actuator', watts: 0,
        brands: { Stat_X: 'First Responder 200E', FirePro: 'FP-100TS' },
        plan: { w: 14, h: 14 }, sym: '⊡AC', is: 'UL 2775 / EN 15276',
        wiring: { cable: '2C×1.0mm² from FAS/release panel', conduit: '20mm PVC' },
        specs: { agent: 'Condensed aerosol (potassium compounds)', activation: 'Electrical 24V or thermal cord', area: 'Up to 16m³ per unit' },
        desc: 'Condensed aerosol ceiling mount — electrical or thermal activation' },
    'MOD_AEROSOL_PANEL': { name: 'Aerosol Generator — Panel Mount', cat: 'MOD_SUP', subcat: 'System',
        rating: '24V DC', watts: 0,
        brands: { Stat_X: 'FP-40T', FirePro: 'FP-40S' },
        plan: { w: 10, h: 12 }, sym: '⊡AP', is: 'UL 2775',
        wiring: { cable: '2C×1.0mm² from FAS panel', conduit: 'Surface clip' },
        specs: { agent: 'Condensed aerosol', volume: 'Up to 2m³ per unit', mount: 'Inside panel/enclosure' },
        desc: 'Small aerosol unit for switchgear panels, electrical enclosures' },
    // ═══ HEAT SENSING CABLE (HSC) — ALL TYPES ═══
    'HSC_PANEL': { name: 'Linear Heat Detection Panel', cat: 'HSC', subcat: 'Panel',
        rating: '230V AC', watts: 40,
        brands: { Protectowire: 'LDM-32', Alarmline: 'ALC Controller', AP_Sensing: 'DTS Panel' },
        plan: { w: 40, h: 30 }, sym: '▣HSC', is: 'EN 54-22 / BS 6266 / FM 3210',
        wiring: { cable: '2C×1.5mm² FRLS power + 2C×1.0mm² to FACP relay', conduit: '20mm GI', power: '230V fused spur' },
        specs: { zones: '8-32 zones', protocol: 'Modbus / BACnet for BMS', alarms: 'Pre-alarm + Alarm + Fault' },
        desc: 'Linear heat detection controller — multi-zone' },
    'HSC_ANALOG_FO': { name: 'Fiber Optic DTS (Distributed Temp)', cat: 'HSC', subcat: 'Cable',
        rating: 'N/A', watts: 0,
        brands: { AP_Sensing: 'DTS-N4386', Yokogawa: 'DTSX', Bandweaver: 'FiberHawk' },
        plan: { w: 16, h: 6 }, sym: '━FO', is: 'EN 54-22 / FM 3210',
        wiring: { cable: 'MM fiber optic 50/125μm in LSZH sheath', conduit: '25mm GI / cable tray clip', splice: 'SC/APC connectors' },
        specs: { type: 'Raman OTDR distributed sensing', resolution: '1m spatial', maxLen: '10km per channel', temp: 'Continuous profile -40 to 300°C', response: '60 sec' },
        desc: 'Fiber optic distributed temperature sensing — tunnels, cable trays, conveyors' },
    'HSC_DIGITAL_LHD': { name: 'Digital Linear Heat Detection Cable', cat: 'HSC', subcat: 'Cable',
        rating: 'N/A', watts: 0,
        brands: { Alarmline: 'Digital LHD', Protectowire: 'PHSC-155-EPC', Thermocable: 'FlexiGuard' },
        plan: { w: 16, h: 6 }, sym: '━DL', is: 'EN 54-22 / FM 3210',
        wiring: { cable: 'Integral digital sensor cable — 2-wire to controller', conduit: 'Cable tray clip / GI saddle', controller: 'Needs digital LHD panel' },
        specs: { type: 'Digital addressable — locates alarm point ±1m', tempRating: '68°C / 88°C / 105°C / 155°C fixed temp', maxLen: '2000m per zone', zones: 'Addressable — multiple alarm zones on single cable' },
        desc: 'Digital LHD — pinpoints exact alarm location, cable tray & tunnel' },
    'HSC_THERMOPLASTIC': { name: 'Thermoplastic LHD Cable (Non-Restorable)', cat: 'HSC', subcat: 'Cable',
        rating: 'N/A', watts: 0,
        brands: { Protectowire: 'PW-Series', Alarmline: 'Analogue' },
        plan: { w: 16, h: 6 }, sym: '━TP', is: 'EN 54-22 / FM 3210',
        wiring: { cable: '2-conductor polymer-insulated — shorts at alarm temp', conduit: 'Cable tray clip', controller: 'Conventional LHD panel or FAS zone' },
        specs: { type: 'Non-restorable — polymer melts at set temp causing short circuit', tempRating: '68°C (ordinary) / 88°C (intermediate) / 105°C (high) / 138°C (extra high) / 180°C (very extra high)', maxLen: '300m per zone' },
        desc: 'Thermoplastic LHD — single-use, low cost, cable trays, warehouses' },
    'HSC_EUTECTIC_SALT': { name: 'Eutectic Salt LHD Cable (Non-Restorable)', cat: 'HSC', subcat: 'Cable',
        rating: 'N/A', watts: 0,
        brands: { Protectowire: 'PW-EU', Alarmline: 'EU Series' },
        plan: { w: 16, h: 6 }, sym: '━ES', is: 'EN 54-22',
        wiring: { cable: '2-conductor with eutectic salt insulation', conduit: 'Cable tray clip', controller: 'Conventional LHD panel' },
        specs: { type: 'Eutectic salt melts at precise temp — non-restorable', tempRating: '70°C / 88°C / 105°C fixed', accuracy: '±2°C', maxLen: '300m' },
        desc: 'Eutectic salt precision LHD — for environments needing exact temp trigger' },
    'HSC_RESTORABLE': { name: 'Restorable LHD Cable (Polymer PTC)', cat: 'HSC', subcat: 'Cable',
        rating: 'N/A', watts: 0,
        brands: { Protectowire: 'CTI Series', Alarmline: 'Restorable', Thermocable: 'Restorable' },
        plan: { w: 16, h: 6 }, sym: '━RE', is: 'EN 54-22 / FM 3210',
        wiring: { cable: '2-conductor PTC polymer — resistance increases with temp', conduit: 'Cable tray clip / GI saddle', controller: 'Analog LHD panel (measures resistance)' },
        specs: { type: 'Restorable — PTC polymer, resets after cooling', tempRating: 'Adjustable alarm threshold at panel (57-180°C)', maxLen: '500m per zone', reuse: 'Yes — unlimited alarm cycles' },
        desc: 'Restorable LHD — polymer PTC, resets automatically, conveyor belts, tunnels' },
    'HSC_STAINLESS': { name: 'Stainless Steel Sheathed LHD', cat: 'HSC', subcat: 'Cable',
        rating: 'N/A', watts: 0,
        brands: { Protectowire: 'XCR', Alarmline: 'SS-LHD' },
        plan: { w: 16, h: 6 }, sym: '━SS', is: 'EN 54-22 / FM 3210',
        wiring: { cable: 'SS sheathed 2-conductor mineral insulated', conduit: 'SS saddle clip / bare run', controller: 'LHD panel' },
        specs: { type: 'Stainless steel sheath for harsh environments', tempRating: '105-230°C', maxLen: '500m', environment: 'Corrosive, outdoor, chemical plant, oil & gas' },
        desc: 'SS sheathed LHD for chemical plants, oil & gas, offshore' },
    'HSC_MI_CABLE': { name: 'Mineral Insulated LHD Cable', cat: 'HSC', subcat: 'Cable',
        rating: 'N/A', watts: 0,
        brands: { Protectowire: 'MI-Series', Thermon: 'MI-LHD' },
        plan: { w: 16, h: 6 }, sym: '━MI', is: 'EN 54-22',
        wiring: { cable: 'Cu conductors in MgO insulation, copper sheath', conduit: 'Bare run / SS clip', controller: 'LHD panel' },
        specs: { type: 'Mineral insulated — very high temp, fire resistant', tempRating: 'Up to 500°C', environment: 'Tunnels, transformer bays, cable galleries', fireResist: 'IEC 60331 fire resistant — continues working in fire' },
        desc: 'MI-cable LHD — works during fire conditions, highest reliability' },
    'HSC_FIBER_BRAGG': { name: 'Fiber Bragg Grating (FBG) Heat Cable', cat: 'HSC', subcat: 'Cable',
        rating: 'N/A', watts: 0,
        brands: { Bandweaver: 'FBG Series', AP_Sensing: 'FBG-DTS' },
        plan: { w: 16, h: 6 }, sym: '━FB', is: 'EN 54-22',
        wiring: { cable: 'SM fiber with inscribed Bragg gratings', conduit: '25mm GI or cable tray', splice: 'FC/APC connectors' },
        specs: { type: 'Fiber Bragg grating — wavelength shift with temperature', resolution: 'Discrete points (per grating)', maxLen: '10km+', temp: '-40 to 300°C per grating', emImmune: '100% EMI immune' },
        desc: 'FBG fiber sensing — for HV substations, transformer monitoring, EMI-heavy areas' },
    'HSC_HEAT_TAPE': { name: 'Self-Adhesive Heat Tape (Linear)', cat: 'HSC', subcat: 'Cable',
        rating: 'N/A', watts: 0,
        brands: { Kidde: 'Fenwal Heat Tape', Protectowire: 'Heat Tape' },
        plan: { w: 12, h: 4 }, sym: '━HT', is: 'UL 521',
        wiring: { cable: 'Self-adhesive linear heat sensor — 2-wire to FAS', conduit: 'Surface adhesive mount' },
        specs: { type: 'Flexible adhesive tape format', tempRating: '57-105°C', application: 'Curved surfaces, inside panels, conveyor hoods' },
        desc: 'Self-adhesive heat detection tape — flexible format for irregular surfaces' },
    'HSC_END_RESIST': { name: 'End-of-Line Resistor Module', cat: 'HSC', subcat: 'Accessory',
        rating: 'N/A', watts: 0,
        plan: { w: 6, h: 6 }, sym: '▫EOL', is: 'EN 54-22',
        desc: 'End-of-line resistor for supervised LHD cable loops' },
    'HSC_JB': { name: 'HSC Junction Box (IP66)', cat: 'HSC', subcat: 'Accessory',
        rating: 'N/A', watts: 0,
        plan: { w: 8, h: 8 }, sym: '╋HSC', is: 'EN 54-22',
        wiring: { cable: 'Cable in / cable out + tail to panel', conduit: '20mm GI' },
        desc: 'IP66 junction box for LHD cable connections and T-offs' },
    // ═══ SYSTEM WIRING SPECIFICATION DATABASE ═══
};
var LV_WIRING_SPECS = {
    FAS: {
        detection_loop: { name: 'Detection Loop (SD/HD/MCP)', cable: '2C×1.0mm² Flexible Cu FR PVC', armoured: '2C×1.0mm² Cu FRLS SWA', conduit: '20mm PVC (internal) / 20mm GI (external)', standard: 'IS 2189 Cl.6.3 / EN 54-14', notes: 'Max 32 devices per SLC loop. Class A: loop returns. Class B: spur with EOL.' },
        sounder_loop: { name: 'Sounder/Hooter Circuit', cable: '2C×1.5mm² Flexible Cu FR PVC', armoured: '2C×1.5mm² Cu FRLS SWA', conduit: '20mm PVC / 20mm GI', standard: 'IS 2189 / EN 54-3', notes: '1.5mm² for sounder current draw (up to 80mA per device). Voltage drop check for long runs.' },
        monitor_mod: { name: 'Monitor/Control Module', cable: '2C×1.0mm² Flexible Cu FR', conduit: '20mm PVC', notes: 'Same as SLC loop cable' },
        facp_mains: { name: 'FACP Mains Power', cable: '2C×2.5mm² FR XLPE', conduit: '20mm PVC/GI', standard: 'IS 2189 Cl.6.5', notes: 'Dedicated MCB, no other loads. UPS/generator backed.' },
        facp_battery: { name: 'FACP Battery', cable: '2C×4.0mm² FR (short run)', notes: '24hr standby + 30min alarm capacity' },
        network: { name: 'FACP Network (peer-to-peer)', cable: '2C×0.75mm² Screened Twisted Pair (RS-485)', armoured: '2C×0.75mm² STP Armoured FRLS', conduit: '20mm PVC', notes: 'Max 1200m RS-485. Shielded for EMI.' },
        cause_effect: { name: 'Cause & Effect Interface', cable: 'Multicore as required (4C-12C×0.75mm²)', notes: 'For lift recall, AHU trip, door hold, gas suppression interface' }
    },
    PA: {
        speaker_100v: { name: '100V Line Speaker Circuit', cable: '2C×1.0mm² Twisted Pair Flex Shielded', armoured: '2C×1.0mm² Twisted Pair Armoured FRLS Shielded', conduit: '20mm PVC (internal) / 20mm GI (external)', standard: 'IS 4082 / EN 54-16', notes: 'Twisted pair shielded for 100V line — prevents interference. Max 20 speakers per zone.' },
        speaker_highpower: { name: 'High-Power Speaker Run (>100m)', cable: '2C×1.5mm² Flexible Cu FR', armoured: '2C×1.5mm² Cu FRLS SWA', conduit: '20mm PVC / 20mm GI', standard: 'IS 4082 / EN 54-16', notes: '1.5mm² for runs >100m to reduce line loss' },
        mic_station: { name: 'Paging Mic Station', cable: '2C×0.75mm² Screened Shielded', conduit: '20mm PVC', notes: 'Shielded for audio quality' },
        fireman_mic: { name: 'Fireman Mic (Fire Floor)', cable: '2C×1.0mm² FR Shielded', conduit: '20mm PVC/GI', standard: 'EN 54-16 / NBC2016', notes: 'Separate dedicated cable from main PA rack' },
        data_bus: { name: 'PA Network Bus', cable: 'Cat5e STP / 2C×0.75mm² RS-485 STP', conduit: '20mm PVC', notes: 'For multi-zone PA/EVAC routers' },
        power_amp: { name: 'Amplifier Power', cable: '2C×2.5mm² FR XLPE', conduit: '20mm PVC/GI', notes: 'Dedicated MCB, UPS backed for EVAC compliance' }
    },
    WLD: {
        sensor_zone: { name: 'Sensor Zone (Rope/Spot)', cable: '2C×0.75mm² Screened Twisted Pair', conduit: '20mm PVC / cable tray clip', standard: 'EN 50491 / FM DS 5-48', notes: 'Shielded for noise immunity. Max 200m per zone.' },
        panel_power: { name: 'WLD Panel Power', cable: '2C×2.5mm² FR', conduit: '20mm PVC', notes: 'Dedicated fused spur' },
        valve_control: { name: 'Shutoff Valve Control', cable: '3C×1.0mm² (signal + power)', conduit: '20mm PVC', notes: '24V DC motorized valve' },
        bms_interface: { name: 'BMS Integration', cable: '2C×0.75mm² STP (RS-485) or Cat5e (Modbus TCP)', conduit: '20mm PVC', notes: 'Modbus RTU or BACnet' },
        alarm_relay: { name: 'Alarm Relay to FACP/BMS', cable: '2C×0.75mm² FR', conduit: '20mm PVC', notes: 'Dry contact volt-free' }
    },
    RODENT: {
        emitter_loop: { name: 'Emitter Circuit', cable: '2C×1.0mm² Flexible Cu FR', conduit: '20mm PVC / surface clip', standard: 'OEM Specification', notes: '24V DC loop to ultrasonic/EM emitters. Max 20 per zone.' },
        controller_power: { name: 'Controller Power', cable: '2C×2.5mm² FR', conduit: '20mm PVC', notes: '230V fused spur' },
        barrier_cable: { name: 'Barrier/Pulse Cable', cable: 'Integral pulse barrier cable (2-wire proprietary)', conduit: 'Surface mount clip on cable tray', notes: 'Along cable tray edges, entry points' },
        monitoring: { name: 'BMS Monitoring', cable: '2C×0.75mm² STP RS-485', conduit: '20mm PVC', notes: 'Modbus for zone status' }
    },
    HSSD: {
        vesda_power: { name: 'VESDA Power', cable: '2C×1.5mm² FRLS Cu', armoured: '2C×1.5mm² FRLS SWA', conduit: '20mm GI / PVC', standard: 'EN 54-20 / NFPA 76', notes: '24V DC supervised from dedicated PSU or FACP' },
        vesda_network: { name: 'VESDAnet Data', cable: '2C×0.75mm² Screened Twisted Pair (RS-485)', armoured: '2C×0.75mm² STP Armoured FRLS', conduit: '20mm PVC', notes: 'VESDAnet proprietary protocol. Max 1200m RS-485.' },
        vesda_relay: { name: 'VESDA to FACP Relay', cable: '2C×1.0mm² FR', conduit: '20mm PVC', notes: '4-level alarm relay (Alert/Action/Fire1/Fire2) to FACP zone' },
        bms_interface: { name: 'BMS/NMS Interface', cable: 'Cat5e STP (BACnet IP) or 2C×0.75mm² STP (Modbus)', conduit: '20mm PVC', notes: 'BACnet IP via Ethernet or Modbus RTU RS-485' }
    },
    GAS_SUP: {
        release_panel_power: { name: 'Release Panel Power', cable: '2C×2.5mm² FR XLPE', armoured: '2C×2.5mm² FRLS SWA (if remote)', conduit: '20mm GI', standard: 'NFPA 2001 / ISO 14520 / EN 12094', notes: 'Dedicated MCB + UPS backed' },
        solenoid: { name: 'Solenoid Valve', cable: '2C×1.5mm² FR PVC', conduit: '20mm GI', notes: 'From release panel to cylinder solenoid. Fire resistant cable mandatory.' },
        detection_zone: { name: 'Cross-Zone Detectors', cable: '2C×1.0mm² FR (SLC loop from FACP/release panel)', conduit: '20mm PVC', notes: 'Zone A + Zone B must both activate for release' },
        abort_switch: { name: 'Abort/Manual Release Switches', cable: '2C×1.0mm² FR', conduit: '20mm PVC', notes: 'Dedicated cable per switch — supervised' },
        warning_siren: { name: 'Warning Siren + Strobe', cable: '2C×1.5mm² FR PVC', conduit: '20mm PVC', notes: 'Pre-discharge siren (30-60 sec countdown) + discharge strobe' },
        warning_board: { name: 'Warning Board/Sign', cable: '2C×1.0mm² FR', conduit: '20mm PVC', notes: 'DISCHARGE/DO NOT ENTER illuminated signs at each entry' },
        pressure_switch: { name: 'Pressure Switch', cable: '2C×0.75mm² FR', conduit: '20mm PVC', notes: 'Cylinder pressure monitoring to release panel' },
        door_holder: { name: 'Door Holder Release', cable: '2C×1.0mm² FR', conduit: '20mm PVC', notes: 'EM holder releases to seal room' },
        damper_control: { name: 'Damper Close Signal', cable: '2C×1.5mm² FR', conduit: '20mm PVC', notes: 'Signal to close HVAC dampers before discharge' }
    },
    MOD_SUP: {
        thermal_tube: { name: 'Thermal Tube Detection', cable: 'No electrical wiring — self-contained pressurized tube', notes: '6mm/8mm polymer tube, ruptures at 79-175°C, direct mechanical release' },
        alarm_signal: { name: 'Alarm Signal to FAS/BMS', cable: '2C×1.0mm² FR PVC', conduit: '20mm PVC', notes: 'Dry contact alarm output from modular unit to FACP' },
        solenoid: { name: 'Electrical Solenoid (if fitted)', cable: '2C×1.5mm² FR', conduit: '20mm PVC', notes: 'For electrical actuation models' },
        machine_interlock: { name: 'Machine Interlock Signal', cable: '2C×1.0mm² FR screened', conduit: '20mm PVC', notes: 'Shuts down CNC/machine on discharge' },
        gas_shutoff: { name: 'Kitchen Gas Shutoff', cable: '2C×1.0mm² FR', conduit: '20mm PVC', notes: 'Signal to close gas solenoid valve' }
    },
    FE: {
        notes: 'Fire extinguishers are passive devices — no wiring required. Placement per IS 2190 / NFPA 10: Max 15m travel distance (ordinary hazard), 22.5m for Class A. Mount at 1.0-1.5m AFF. Annual service & hydrostatic test every 3-5 years.'
    },
    HSC: {
        lhd_to_panel: { name: 'LHD Cable to Panel', cable: 'Integral 2-conductor sensing cable (varies by type)', conduit: 'Cable tray clip / GI saddle / bare run', standard: 'EN 54-22 / BS 6266 / FM 3210', notes: 'Cable type determines temperature rating and restorability' },
        panel_power: { name: 'LHD Panel Power', cable: '2C×2.5mm² FR XLPE', conduit: '20mm GI', notes: '230V fused spur, UPS/generator backed' },
        panel_to_facp: { name: 'LHD Panel to FACP', cable: '2C×1.0mm² FR', conduit: '20mm PVC/GI', notes: 'Relay output (pre-alarm + alarm + fault) to FACP zones' },
        fiber_optic: { name: 'Fiber Optic DTS', cable: 'MM 50/125μm LSZH sheathed fiber', conduit: '25mm GI / cable tray', notes: 'Raman OTDR based. SC/APC connectors. Max 10km per channel.' },
        bms_interface: { name: 'BMS Integration', cable: 'Cat5e STP (Modbus TCP) or 2C×0.75mm² STP (RS-485)', conduit: '20mm PVC', notes: 'Modbus / BACnet for zone status and temperature mapping' }
    }
};
// ═══ ACCESS CONTROL ═══
Object.assign(LV_DEVICE_DB, {
    'ACS_CTRL': { name: 'ACS Controller Panel', cat: 'ACS', subcat: 'Panel',
        rating: '12V DC', watts: 30,
        brands: { HID: 'Aero', Honeywell: 'WIN-PAK', Suprema: 'CoreStation' },
        plan: { w: 35, h: 25 }, sym: '▣A', is: 'EN 60839 / UL 294',
        specs: { doors: 'Up to 4', protocol: 'Wiegand/OSDP', backup: 'Battery' },
        desc: 'Access control door controller panel' },
    'ACS_RFID': { name: 'RFID Proximity Reader', cat: 'ACS', subcat: 'Reader',
        rating: '12V DC', watts: 1,
        brands: { HID: 'iCLASS SE', Honeywell: 'OmniProx', Suprema: 'XPass 2' },
        plan: { w: 10, h: 14 }, sym: '▤', is: 'UL 294',
        specs: { freq: '125 kHz / 13.56 MHz', range: '5-10 cm', protocol: 'Wiegand 26/34' },
        desc: 'RFID card proximity reader' },
    'ACS_BIO': { name: 'Biometric Reader (Fingerprint)', cat: 'ACS', subcat: 'Reader',
        rating: '12V DC', watts: 3,
        brands: { Suprema: 'BioEntry W2', HID: 'EiS', ZKTeco: 'TF1700' },
        plan: { w: 12, h: 16 }, sym: '⊡B', is: 'UL 294',
        specs: { template: '10000', fakeDetect: 'Yes', ip: 'IP65' },
        desc: 'Biometric fingerprint reader with IP65' },
    'ACS_EM_LOCK': { name: 'EM Lock 600lb', cat: 'ACS', subcat: 'Hardware',
        rating: '12V DC', watts: 6,
        brands: { Securitron: 'M62', YLI: 'YM-280' },
        plan: { w: 16, h: 6 }, sym: '▬', is: 'UL 294',
        specs: { holding: '600 lbs (272 kg)', failsafe: 'Yes (unlock on power loss)' },
        desc: 'Electromagnetic door lock 600lb holding force' },
    'ACS_DROP_BOLT': { name: 'Drop Bolt Lock', cat: 'ACS', subcat: 'Hardware',
        rating: '12V DC', watts: 4,
        brands: { YLI: 'YB-100+', Securitron: 'DB' },
        plan: { w: 8, h: 8 }, sym: '▼', is: 'UL 294',
        desc: 'Electric drop bolt for glass doors' },
    'ACS_EXIT_BTN': { name: 'Exit Push Button', cat: 'ACS', subcat: 'Device',
        rating: 'N/A', watts: 0,
        brands: { Standard: 'SS Exit', HID: 'Exit Button' },
        plan: { w: 8, h: 8 }, sym: '○', is: 'UL 294',
        desc: 'Request-to-exit push button' },
    'ACS_DOOR_CONT': { name: 'Door Contact (MC)', cat: 'ACS', subcat: 'Device',
        rating: 'N/A', watts: 0,
        brands: { Honeywell: 'MC', GE: 'MC' },
        plan: { w: 6, h: 6 }, sym: '⊡D', is: 'UL 294',
        desc: 'Magnetic door contact sensor' },
    'ACS_BREAK_GLASS': { name: 'Emergency Break Glass', cat: 'ACS', subcat: 'Device',
        rating: 'N/A', watts: 0,
        plan: { w: 8, h: 8 }, sym: '▥E', is: 'EN 54-11',
        desc: 'Emergency door release break glass (green)' },
    // ═══ CCTV ═══
    'CCTV_NVR': { name: 'Network Video Recorder', cat: 'CCTV', subcat: 'Equipment',
        rating: '230V AC', watts: 80,
        brands: { Hikvision: 'DS-7700NI', Dahua: 'NVR5800', Axis: 'S Series' },
        plan: { w: 48, h: 40 }, sym: '▣NVR', is: 'EN 62676',
        specs: { channels: '16/32/64', storage: 'Up to 48TB', resolution: 'Up to 12MP' },
        desc: 'NVR for IP camera recording & playback' },
    'CCTV_DOME_2MP': { name: 'Dome Camera 2MP', cat: 'CCTV', subcat: 'Camera',
        rating: 'PoE 12W', watts: 12,
        brands: { Hikvision: 'DS-2CD2126G2', Dahua: 'DH-IPC-HDBW3241E', Axis: 'M3086-V' },
        plan: { w: 10, h: 10 }, sym: '◉C', is: 'EN 62676',
        specs: { res: '2MP 1080p', lens: '2.8mm', ir: '30m', ip: 'IP67', wdr: '120dB' },
        desc: 'Indoor/outdoor dome 2MP IP camera' },
    'CCTV_DOME_4MP': { name: 'Dome Camera 4MP', cat: 'CCTV', subcat: 'Camera',
        rating: 'PoE 12W', watts: 12,
        brands: { Hikvision: 'DS-2CD2146G2', Dahua: 'IPC-HDBW3441E' },
        plan: { w: 10, h: 10 }, sym: '◉C4', is: 'EN 62676',
        specs: { res: '4MP 2K', lens: '2.8/4mm', ir: '30m' },
        desc: '4MP dome camera' },
    'CCTV_BULLET_4MP': { name: 'Bullet Camera 4MP', cat: 'CCTV', subcat: 'Camera',
        rating: 'PoE 12W', watts: 12,
        brands: { Hikvision: 'DS-2CD2T46G2', Dahua: 'IPC-HFW3441T' },
        plan: { w: 14, h: 8 }, sym: '▬C', is: 'EN 62676',
        specs: { res: '4MP', lens: '4/6mm', ir: '60-80m', ip: 'IP67' },
        desc: 'Outdoor bullet camera with long IR range' },
    'CCTV_PTZ': { name: 'PTZ Camera 2MP', cat: 'CCTV', subcat: 'Camera',
        rating: 'PoE++ 60W', watts: 60,
        brands: { Hikvision: 'DS-2DE4225IW', Dahua: 'SD6AL245XA' },
        plan: { w: 14, h: 14 }, sym: '◎PTZ', is: 'EN 62676',
        specs: { res: '2MP', zoom: '25×optical', ir: '150m', speed: '400°/sec' },
        desc: 'Pan-Tilt-Zoom camera for perimeter & parking' },
    'CCTV_POE_SW': { name: 'PoE Switch 16-Port', cat: 'CCTV', subcat: 'Equipment',
        rating: '230V AC', watts: 250,
        brands: { Hikvision: 'DS-3E1318P', Dahua: 'PFS4218', Cisco: 'CBS350' },
        plan: { w: 24, h: 8 }, sym: '⊟SW', is: 'IEEE 802.3af/at',
        desc: '16-port PoE managed switch for IP cameras' },
    'CCTV_DOME_8MP': { name: 'Dome Camera 8MP (4K)', cat: 'CCTV', subcat: 'Camera',
        rating: 'PoE 15W', watts: 15,
        brands: { Hikvision: 'DS-2CD2186G2', Dahua: 'IPC-HDBW3849H', Axis: 'P3268-LV' },
        plan: { w: 10, h: 10 }, sym: '◉C8', is: 'EN 62676',
        specs: { res: '8MP 4K', lens: '2.8/4mm', ir: '30m', ip: 'IP67', wdr: '130dB' },
        desc: '4K dome for high-detail areas' },
    'CCTV_BULLET_8MP': { name: 'Bullet Camera 8MP (4K)', cat: 'CCTV', subcat: 'Camera',
        rating: 'PoE 15W', watts: 15,
        brands: { Hikvision: 'DS-2CD2T86G2', Dahua: 'IPC-HFW3849T1' },
        plan: { w: 16, h: 8 }, sym: '▬C8', is: 'EN 62676',
        specs: { res: '8MP 4K', lens: '4/6mm', ir: '80m', ip: 'IP67' },
        desc: '4K bullet for perimeter/parking' },
    'CCTV_TURRET_4MP': { name: 'Turret Camera 4MP', cat: 'CCTV', subcat: 'Camera',
        rating: 'PoE 12W', watts: 12,
        brands: { Hikvision: 'DS-2CD2346G2', Dahua: 'IPC-HDW3441TP' },
        plan: { w: 10, h: 10 }, sym: '△C4', is: 'EN 62676',
        specs: { res: '4MP', lens: '2.8mm', ir: '30m', ip: 'IP67' },
        desc: 'Turret/eyeball camera, anti-glare' },
    'CCTV_FISHEYE': { name: 'Fisheye Camera 12MP', cat: 'CCTV', subcat: 'Camera',
        rating: 'PoE 25W', watts: 25,
        brands: { Hikvision: 'DS-2CD6365G1', Dahua: 'IPC-EBW81242', Axis: 'M3077-PLVE' },
        plan: { w: 12, h: 12 }, sym: '◉FE', is: 'EN 62676',
        specs: { res: '12MP', lens: '1.05mm fisheye', fov: '360° panoramic', ir: '15m' },
        desc: '360° panoramic camera for open areas' },
    'CCTV_ANPR': { name: 'ANPR Camera', cat: 'CCTV', subcat: 'Camera',
        rating: 'PoE 20W', watts: 20,
        brands: { Hikvision: 'DS-2CD7A46G0', Dahua: 'ITC431-RW1F' },
        plan: { w: 16, h: 10 }, sym: '▬ANPR', is: 'EN 62676',
        specs: { res: '4MP', lens: '8-32mm varifocal', capture: 'LPR/ANPR' },
        desc: 'Automatic Number Plate Recognition camera' },
    'CCTV_PTZ_4MP': { name: 'PTZ Camera 4MP (4K)', cat: 'CCTV', subcat: 'Camera',
        rating: 'PoE++ 60W', watts: 60,
        brands: { Hikvision: 'DS-2DE4A425IWG', Dahua: 'SD6AL445XA' },
        plan: { w: 14, h: 14 }, sym: '◎PTZ4', is: 'EN 62676',
        specs: { res: '4MP', zoom: '25×optical', ir: '200m', speed: '400°/sec' },
        desc: '4MP PTZ for critical monitoring' },
    'CCTV_POE_SW_24': { name: 'PoE Switch 24-Port', cat: 'CCTV', subcat: 'Equipment',
        rating: '230V AC', watts: 400,
        brands: { Hikvision: 'DS-3E1326P', Cisco: 'CBS350-24P', TP_Link: 'TL-SG1024PE' },
        plan: { w: 28, h: 8 }, sym: '⊟SW24', is: 'IEEE 802.3af/at/bt',
        desc: '24-port PoE+ managed switch' },
    'CCTV_POE_SW_8': { name: 'PoE Switch 8-Port', cat: 'CCTV', subcat: 'Equipment',
        rating: '230V AC', watts: 120,
        brands: { Hikvision: 'DS-3E1510P', Dahua: 'PFS3010-8ET' },
        plan: { w: 18, h: 6 }, sym: '⊟SW8', is: 'IEEE 802.3af/at',
        desc: '8-port PoE switch for small clusters' },
    'CCTV_MONITOR': { name: 'CCTV Monitor 32"', cat: 'CCTV', subcat: 'Equipment',
        rating: '230V AC', watts: 55,
        brands: { Hikvision: 'DS-D5032QE', Samsung: 'QM32R' },
        plan: { w: 28, h: 18 }, sym: '▣MON', is: 'EN 62676',
        desc: '32" surveillance monitor' },
    'CCTV_JOYSTICK': { name: 'PTZ Joystick Controller', cat: 'CCTV', subcat: 'Equipment',
        rating: 'PoE', watts: 5,
        brands: { Hikvision: 'DS-1006KI', Dahua: 'NKB5000' },
        plan: { w: 14, h: 10 }, sym: '⊕JOY', is: 'EN 62676',
        desc: 'Network keyboard/joystick for PTZ control' },
    'CCTV_THERMAL': { name: 'Thermal Camera', cat: 'CCTV', subcat: 'Camera',
        rating: 'PoE 15W', watts: 15, brands: { Hikvision: 'DS-2TD2628', FLIR: 'FC-645R', Dahua: 'TPC-BF5421' },
        plan: { w: 14, h: 10 }, sym: 'TH', is: 'EN 62676',
        specs: { res: '640x512 thermal + 4MP visible', det: 'Perimeter intrusion', range: '35m' },
        desc: 'Dual-spectrum thermal camera' },
    'CCTV_MICRO': { name: 'Micro/Pinhole Camera', cat: 'CCTV', subcat: 'Camera',
        rating: 'PoE 8W', watts: 8, brands: { Hikvision: 'DS-2CD6425G1', Axis: 'P1275' },
        plan: { w: 6, h: 6 }, sym: 'uC', is: 'EN 62676',
        specs: { res: '2MP', lens: '2.8mm pinhole' }, desc: 'Discreet covert camera' },
    'CCTV_PANORAMIC': { name: 'Panoramic Multi-Sensor', cat: 'CCTV', subcat: 'Camera',
        rating: 'PoE++ 40W', watts: 40, brands: { Hikvision: 'DS-2CD6D54G1', Axis: 'P3727-PLE' },
        plan: { w: 16, h: 10 }, sym: 'PAN', is: 'EN 62676',
        specs: { res: '4x5MP 20MP total', fov: '180 deg' }, desc: 'Multi-sensor panoramic camera' },
    // ═══ WiFi / WAP (Wireless Access Points) ═══
    'WIFI_AP_AX': { name: 'WiFi 6 AP (802.11ax)', cat: 'SCS', subcat: 'Device',
        rating: 'PoE 25W', watts: 25,
        brands: { Cisco: 'C9120AXI', Aruba: 'AP-535', Ubiquiti: 'U6-Pro' },
        plan: { w: 12, h: 12 }, sym: '📡', is: 'IEEE 802.11ax',
        specs: { standard: 'WiFi 6', coverage: '25-30m radius', users: '100+', band: '2.4/5GHz', speed: '3.5 Gbps' },
        desc: 'WiFi 6 access point, ceiling mounted', _range: 30 },
    'WIFI_AP_AXE': { name: 'WiFi 6E AP (802.11axe)', cat: 'SCS', subcat: 'Device',
        rating: 'PoE 30W', watts: 30,
        brands: { Cisco: 'C9136I', Aruba: 'AP-635', Ubiquiti: 'U6-Enterprise' },
        plan: { w: 12, h: 12 }, sym: '📡6E', is: 'IEEE 802.11ax',
        specs: { standard: 'WiFi 6E', coverage: '20-25m radius', users: '200+', band: '2.4/5/6GHz', speed: '5.4 Gbps' },
        desc: 'WiFi 6E access point, tri-band', _range: 25 },
    'WIFI_AP_BE': { name: 'WiFi 7 AP (802.11be)', cat: 'SCS', subcat: 'Device',
        rating: 'PoE++ 40W', watts: 40,
        brands: { Cisco: 'C9166', Aruba: 'AP-735', Ubiquiti: 'U7-Pro' },
        plan: { w: 14, h: 14 }, sym: '📡7', is: 'IEEE 802.11be',
        specs: { standard: 'WiFi 7', coverage: '20-25m radius', users: '300+', band: '2.4/5/6GHz', speed: '9.4 Gbps' },
        desc: 'WiFi 7 access point, MLO capable', _range: 25 },
    'WIFI_AP_OUTDOOR': { name: 'Outdoor WiFi AP', cat: 'SCS', subcat: 'Device',
        rating: 'PoE 25W', watts: 25,
        brands: { Cisco: 'C9124AXE', Aruba: 'AP-577', Ubiquiti: 'UAP-AC-M-PRO' },
        plan: { w: 12, h: 12 }, sym: '📡OUT', is: 'IEEE 802.11ax',
        specs: { standard: 'WiFi 6', coverage: '50-80m radius', ip: 'IP67' },
        desc: 'Outdoor weatherproof access point', _range: 60 },
    'WIFI_AP_WALL': { name: 'Wall-Mount WiFi AP', cat: 'SCS', subcat: 'Device',
        rating: 'PoE 15W', watts: 15,
        brands: { Ubiquiti: 'U6-IW', Aruba: 'AP-505H', Cisco: 'C9105AXW' },
        plan: { w: 8, h: 8 }, sym: '📡W', is: 'IEEE 802.11ax',
        specs: { standard: 'WiFi 6', coverage: '15-20m radius', mount: 'wall-plate' },
        desc: 'Wall-plate WiFi 6 AP for hotel/office rooms', _range: 18 },
    'WIFI_SWITCH_8': { name: 'WiFi Network Switch 8-Port', cat: 'SCS', subcat: 'Equipment',
        rating: '230V AC', watts: 60,
        brands: { Ubiquiti: 'USW-8-PoE', Cisco: 'CBS250-8PP', Aruba: '1930' },
        plan: { w: 18, h: 6 }, sym: '⊟WS8', is: 'IEEE 802.3af',
        desc: '8-port PoE switch for access points' },
    'WIFI_SWITCH_24': { name: 'WiFi Network Switch 24-Port', cat: 'SCS', subcat: 'Equipment',
        rating: '230V AC', watts: 250,
        brands: { Ubiquiti: 'USW-24-PoE', Cisco: 'CBS350-24P', Aruba: '2930F' },
        plan: { w: 28, h: 8 }, sym: '⊟WS24', is: 'IEEE 802.3at',
        desc: '24-port PoE+ switch for access points' },
    'WIFI_CONTROLLER': { name: 'WiFi Controller', cat: 'SCS', subcat: 'Equipment',
        rating: '230V AC', watts: 40,
        brands: { Cisco: '9800-CL', Aruba: '7210', Ubiquiti: 'CloudKey' },
        plan: { w: 18, h: 12 }, sym: '▣WLC', is: 'IEEE 802.11',
        desc: 'Wireless LAN controller' },
    // ═══ SCS — Structured Cabling ═══
    'SCS_RACK_42U': { name: 'Server Rack 42U', cat: 'SCS', subcat: 'Equipment',
        rating: 'N/A', watts: 0,
        brands: { APC: 'AR3150', Rittal: 'TS IT', Schneider: 'NetShelter' },
        plan: { w: 30, h: 40 }, sym: '▣42U', is: 'TIA-568 / ISO 11801',
        desc: '42U standard 19-inch server/network rack' },
    'SCS_PATCH_24': { name: 'Patch Panel 24-Port Cat6A', cat: 'SCS', subcat: 'Equipment',
        rating: 'N/A', watts: 0,
        brands: { Systimax: '360 iPatch', Panduit: 'DP24688TGY', Legrand: 'Cat6A' },
        plan: { w: 24, h: 4 }, sym: '⊞PP', is: 'TIA-568 / IS 16190',
        desc: '24-port Cat6A shielded patch panel' },
    'SCS_IO_SINGLE': { name: 'I/O Box Single Cat6A', cat: 'SCS', subcat: 'Device',
        rating: 'N/A', watts: 0,
        brands: { Systimax: 'M2000', Panduit: 'CFPE1IW' },
        plan: { w: 8, h: 8 }, sym: '⊡IO', is: 'TIA-568',
        desc: 'Single Cat6A I/O faceplate at workstation' },
    'SCS_IO_DOUBLE': { name: 'I/O Box Dual Cat6A', cat: 'SCS', subcat: 'Device',
        rating: 'N/A', watts: 0,
        plan: { w: 10, h: 8 }, sym: '⊡⊡', is: 'TIA-568',
        desc: 'Dual Cat6A I/O faceplate' },
    'SCS_AP': { name: 'WiFi Access Point', cat: 'SCS', subcat: 'Device',
        rating: 'PoE 15W', watts: 15,
        brands: { Cisco: 'C9120AXI', Aruba: 'AP-535', Ubiquiti: 'U6-Pro' },
        plan: { w: 12, h: 12 }, sym: '📡', is: 'IEEE 802.11ax',
        specs: { standard: 'WiFi 6', coverage: '25-30m radius', users: '100+' },
        desc: 'WiFi 6 access point, ceiling mounted' },
    'SCS_AP_1D': { name: 'WiFi AP — 1 Data Port (Cat6A)', cat: 'SCS', subcat: 'Device',
        rating: 'PoE 25W', watts: 25, height_mm: 3000, mount: 'ceil',
        brands: { Cisco: 'C9120AXI', Aruba: 'AP-535', Ubiquiti: 'U6-Pro' },
        plan: { w: 12, h: 12 }, sym: '📡1D', is: 'IEEE 802.11ax / TIA-568',
        specs: { standard: 'WiFi 6', coverage: '25m radius', users: '100+', dataPorts: 1, portType: 'RJ45 Cat6A', band: '2.4/5GHz' },
        desc: 'WiFi 6 AP with single Cat6A data uplink' },
    'SCS_AP_2D': { name: 'WiFi AP — 2 Data Port (Cat6A)', cat: 'SCS', subcat: 'Device',
        rating: 'PoE 30W', watts: 30, height_mm: 3000, mount: 'ceil',
        brands: { Cisco: 'C9130AXI', Aruba: 'AP-635', Ubiquiti: 'U6-Enterprise' },
        plan: { w: 14, h: 14 }, sym: '📡2D', is: 'IEEE 802.11ax / TIA-568',
        specs: { standard: 'WiFi 6', coverage: '30m radius', users: '200+', dataPorts: 2, portType: 'RJ45 Cat6A', band: '2.4/5GHz' },
        desc: 'WiFi 6 AP with dual Cat6A data uplink for redundancy' },
    // ═══ BMS ═══
    'BMS_SERVER': { name: 'BMS Server/Workstation', cat: 'BMS', subcat: 'Equipment',
        rating: '230V AC', watts: 350,
        brands: { Honeywell: 'EBI', Schneider: 'EcoStruxure', Siemens: 'Desigo CC', Johnson_Controls: 'Metasys' },
        plan: { w: 36, h: 24 }, sym: '▣BMS', is: 'BACnet / ASHRAE 135',
        desc: 'BMS central server with operator interface' },
    'BMS_DDC': { name: 'DDC Controller', cat: 'BMS', subcat: 'Controller',
        rating: '24V AC/DC', watts: 15,
        brands: { Honeywell: 'Spyder', Schneider: 'SmartX', Siemens: 'PXC' },
        plan: { w: 20, h: 14 }, sym: '▣DDC', is: 'BACnet / Modbus',
        specs: { io: '8DI/4DO/4AI/4AO', protocol: 'BACnet IP/MSTP' },
        desc: 'Direct Digital Controller for AHU/FCU/lighting' },
    'BMS_TEMP_SENSOR': { name: 'Room Temp Sensor', cat: 'BMS', subcat: 'Sensor',
        rating: '24V DC', watts: 0.5,
        brands: { Honeywell: 'T7560', Schneider: 'SED-CO', Siemens: 'QPA2062' },
        plan: { w: 8, h: 10 }, sym: '◇T', is: 'BACnet',
        desc: 'Room temperature sensor with setpoint & LCD' },
    'BMS_ENERGY_METER': { name: 'Energy Meter (BACnet)', cat: 'BMS', subcat: 'Sensor',
        rating: '230V AC', watts: 5,
        brands: { Schneider: 'PM5300', ABB: 'M4M', Siemens: 'PAC4200' },
        plan: { w: 14, h: 12 }, sym: '⊡E', is: 'IEC 61557 / BACnet',
        desc: 'Multi-function energy meter with BACnet communication' },
    'BMS_GATEWAY': { name: 'Protocol Gateway', cat: 'BMS', subcat: 'Equipment',
        rating: '24V DC', watts: 8,
        brands: { Honeywell: 'PW6K1IC', Schneider: 'SpaceLynk', Intesis: 'Gateway' },
        plan: { w: 14, h: 10 }, sym: '⊡GW', is: 'BACnet / Modbus / KNX',
        desc: 'Protocol gateway for third-party integration' },
    // ═══ NURSE CALL SYSTEM ═══
    'NCS_MASTER': { name: 'Nurse Call Master Station', cat: 'NCS', subcat: 'Panel',
        rating: '24V DC', watts: 30,
        brands: { Ackermann: 'Clino', TekTone: 'NC475', Austco: 'Tacera' },
        plan: { w: 28, h: 20 }, sym: '▣NC', is: 'EN 50849 / HTM 08-03',
        specs: { zones: 'Up to 500 beds', protocol: 'IP/SIP', lcd: '7" Touch' },
        desc: 'Central nurse station with LCD display & zone management' },
    'NCS_BED_UNIT': { name: 'Bedhead Call Unit', cat: 'NCS', subcat: 'Device',
        rating: '24V DC', watts: 2,
        brands: { Ackermann: 'BU-74', TekTone: 'NC302', Austco: 'Pulse' },
        plan: { w: 14, h: 10 }, sym: '◉N', is: 'HTM 08-03',
        specs: { buttons: 'Call+Emergency+Cancel', led: 'Status LED', audio: 'Duplex' },
        desc: 'Patient bedside call/cancel/emergency unit' },
    'NCS_PULL_CORD': { name: 'Pull Cord / Toilet Call', cat: 'NCS', subcat: 'Device',
        rating: '24V DC', watts: 0.5,
        brands: { Ackermann: 'PC-200', TekTone: 'NC303' },
        plan: { w: 8, h: 12 }, sym: '▽N', is: 'HTM 08-03',
        specs: { ip: 'IP65', mount: 'Toilet/bathroom', cord: 'Accessible' },
        desc: 'Pull cord emergency call for toilets & bathrooms' },
    'NCS_CORRIDOR_LAMP': { name: 'Corridor Dome Light', cat: 'NCS', subcat: 'Device',
        rating: '24V DC', watts: 3,
        brands: { Ackermann: 'CL-100', TekTone: 'NC352' },
        plan: { w: 10, h: 10 }, sym: '●N', is: 'HTM 08-03',
        specs: { colors: 'Red/Green/Amber', visibility: '360°' },
        desc: 'Tri-color corridor dome lamp above patient room' },
    'NCS_STAFF_PAGER': { name: 'Staff Paging Display', cat: 'NCS', subcat: 'Equipment',
        rating: '24V DC', watts: 8,
        brands: { Ackermann: 'SD-400', Austco: 'Display' },
        plan: { w: 18, h: 12 }, sym: '□NP', is: 'HTM 08-03',
        desc: 'Wall-mount LED display for nurse call notifications' },
    // ═══ INTERCOM SYSTEM ═══
    'ICOM_MASTER': { name: 'Intercom Master Station', cat: 'ICOM', subcat: 'Panel',
        rating: '24V DC', watts: 20,
        brands: { Comelit: '6721W', Aiphone: 'GT-1D', Hikvision: 'DS-KD8003' },
        plan: { w: 24, h: 18 }, sym: '▣IC', is: 'EN 50849 / IEC 60849',
        specs: { protocol: 'SIP/IP', channels: 'Up to 100', video: 'Yes' },
        desc: 'IP intercom master station with video' },
    'ICOM_DOOR_BELL': { name: 'Door Bell / Video Panel', cat: 'ICOM', subcat: 'Device',
        rating: '12V DC', watts: 5,
        brands: { Comelit: '6726', Aiphone: 'GT-DB', Hikvision: 'DS-KV8113' },
        plan: { w: 10, h: 14 }, sym: '◉IC', is: 'IEC 60849',
        specs: { camera: '2MP', ir: 'Night vision', ip: 'IP65', unlock: '2 relays' },
        desc: 'Video door bell panel with camera & unlock relay' },
    'ICOM_INDOOR': { name: 'Indoor Monitor 7"', cat: 'ICOM', subcat: 'Device',
        rating: '12V DC', watts: 8,
        brands: { Comelit: 'Mini HF', Aiphone: 'GT-1C7', Hikvision: 'DS-KH6320' },
        plan: { w: 16, h: 12 }, sym: '□IC', is: 'IEC 60849',
        specs: { screen: '7" TFT', hands: 'Hands-free', slots: 'MicroSD' },
        desc: '7-inch indoor video monitor with hands-free audio' },
    'ICOM_CALL_BTN': { name: 'Emergency Call Button', cat: 'ICOM', subcat: 'Device',
        rating: '12V DC', watts: 0.5,
        brands: { Standard: 'SOS Button', Hikvision: 'DS-KV' },
        plan: { w: 8, h: 8 }, sym: '○IC', is: 'IEC 60849',
        desc: 'Emergency SOS call button for parking/stairwell' },
    // ═══ ADDITIONAL FAS DETECTORS ═══
    'FAS_SD_ABOVE_FC': { name: 'Above Ceiling Smoke (Plenum)', cat: 'FAS', subcat: 'Detector',
        rating: '24V SLC', watts: 0.35,
        brands: { Honeywell: '5151', Bosch: 'FAP-440', Siemens: 'OP720' },
        plan: { w: 16, h: 16 }, sym: '◉AC', is: 'IS 2189 / NFPA 72 Ch.17',
        _location: 'above_fc', _aboveCeiling: true,
        conn: { pf: 1, voltage: 24, poles: 2, loadClass: 'FAS', sysType: 'addressable' },
        specs: { coverage_nfpa: 81, coverage_is: 60, coverage_en: 60, type: 'Photoelectric', mount: 'above_false_ceiling' },
        desc: 'Smoke detector for above false ceiling / plenum space per IS 2189 cl.6.2.3' },
    'FAS_MULTI_SENSOR': { name: 'Multi-Sensor Detector (Smoke+Heat)', cat: 'FAS', subcat: 'Detector',
        rating: '24V SLC', watts: 0.45,
        brands: { Honeywell: 'NFXI-SMT3', Bosch: 'FAP-440-D', Siemens: 'OOH740' },
        plan: { w: 16, h: 16 }, sym: '◉MS', is: 'EN 54-29 / IS 2189',
        conn: { pf: 1, voltage: 24, poles: 2, loadClass: 'FAS', sysType: 'addressable' },
        specs: { coverage_nfpa: 81, coverage_is: 60, coverage_en: 60, type: 'Multi-Criteria' },
        desc: 'Combined optical smoke + heat with drift compensation' },
    'FAS_DUCT_SD': { name: 'Duct Smoke Detector', cat: 'FAS', subcat: 'Detector',
        rating: '24V/120V', watts: 1.2,
        brands: { Honeywell: 'D4120', SystemSensor: 'D4P120', Siemens: 'AD2-XP' },
        plan: { w: 24, h: 12 }, sym: '◉D', is: 'NFPA 72 / IS 2189',
        conn: { pf: 1, voltage: 24, poles: 2, loadClass: 'FAS', sysType: 'addressable' },
        specs: { coverage_nfpa: 0, duct_area_max: 929, velocity: '100-4000 fpm', type: 'In-duct' },
        desc: 'In-duct photoelectric smoke detector for AHU/duct work' },
    'FAS_CO_DET': { name: 'CO Detector (Carbon Monoxide)', cat: 'FAS', subcat: 'Detector',
        rating: '24V SLC', watts: 0.35,
        brands: { Honeywell: 'CO-1224', SystemSensor: '2400TH', Kidde: 'KN-COPP-3' },
        plan: { w: 14, h: 14 }, sym: '◉CO', is: 'NFPA 720 / IS 5765',
        conn: { pf: 1, voltage: 24, poles: 2, loadClass: 'FAS' },
        specs: { coverage_nfpa: 50, type: 'Electrochemical', alarm: '50ppm 60min/200ppm 4min' },
        desc: 'Electrochemical CO detector for parking/generator areas' },
    'FAS_FLAME_UV': { name: 'UV Flame Detector', cat: 'FAS', subcat: 'Detector',
        rating: '24V DC', watts: 2,
        brands: { Honeywell: 'SS4-A2', Det_Tronics: 'X3301', MSA: 'FlameGard 5' },
        plan: { w: 16, h: 16 }, sym: '◉FL', is: 'EN 54-10 / FM 3260',
        conn: { pf: 1, voltage: 24, poles: 2, loadClass: 'FAS' },
        specs: { coverage_nfpa: 0, range: '25m', type: 'UV/IR', cone: '90°' },
        desc: 'UV/IR flame detector for fuel areas, generator rooms' },
    'FAS_FLAME_UVIR': { name: 'UV/IR² Flame Detector', cat: 'FAS', subcat: 'Detector',
        rating: '24V DC', watts: 2.5,
        brands: { Det_Tronics: 'X3302', MSA: 'FlameGard 5 UV/IR' },
        plan: { w: 16, h: 16 }, sym: '◉FI', is: 'EN 54-10 / FM 3260',
        conn: { pf: 1, voltage: 24, poles: 2, loadClass: 'FAS' },
        desc: 'Triple IR + UV flame detector for outdoor/hazardous' },
    'FAS_INDICATOR': { name: 'Remote Indicator LED', cat: 'FAS', subcat: 'Notification',
        rating: '24V DC', watts: 0.05,
        brands: { Standard: 'LED Indicator', Hochiki: 'YBD-RI' },
        plan: { w: 6, h: 6 }, sym: '●', is: 'IS 2189',
        conn: { pf: 1, voltage: 24, poles: 2, loadClass: 'FAS' },
        desc: 'Remote LED indicator for concealed/above-ceiling detectors' },
    'FAS_ISOLATOR': { name: 'Short Circuit Isolator', cat: 'FAS', subcat: 'Module',
        rating: '24V SLC', watts: 0.15,
        brands: { Honeywell: 'MIX-4020', Bosch: 'FLM-325-ISO', Siemens: 'FDCI181' },
        plan: { w: 10, h: 8 }, sym: '▫I', is: 'EN 54-17 / IS 2189',
        desc: 'Loop isolator for Class A wiring fault protection' },
    // ═══ ADDITIONAL PA DEVICES ═══
    'PA_AMPLIFIER': { name: 'PA Amplifier 500W', cat: 'PA', subcat: 'Equipment',
        rating: '240V AC', watts: 600,
        brands: { Bosch: 'PVA-4R24', TOA: 'VP-2240', Honeywell: 'X-618' },
        plan: { w: 50, h: 35 }, sym: '▣PA', is: 'EN 54-16 / IS 15105',
        specs: { power: '500W RMS', channels: 4, zones: 6 },
        desc: '4-channel voice evacuation amplifier' },
    'PA_SPK_HORN': { name: 'Horn Speaker 15W (Outdoor)', cat: 'PA', subcat: 'Speaker',
        rating: '100V line', watts: 15,
        brands: { TOA: 'TC-615', Bosch: 'LBC3484', Atlas: 'AP-15TU' },
        plan: { w: 14, h: 14 }, sym: '◁PA', is: 'EN 54-24',
        conn: { pf: 0.85, voltage: 100, loadClass: 'PA' },
        desc: 'Re-entrant horn speaker for outdoor/parking/loading dock' },
    'PA_SPK_PEND': { name: 'Pendant Speaker 6W', cat: 'PA', subcat: 'Speaker',
        rating: '100V line', watts: 6,
        brands: { TOA: 'PC-1860', Bosch: 'LC1-PC15G6', JBL: 'CSS-8006BM' },
        plan: { w: 12, h: 12 }, sym: '⊙PA', is: 'EN 54-24',
        conn: { pf: 0.85, voltage: 100, loadClass: 'PA' },
        desc: 'Pendant mount ceiling speaker for high ceiling areas' },
    'PA_ZONE_MOD': { name: 'PA Zone Module', cat: 'PA', subcat: 'Equipment',
        rating: '24V DC', watts: 5,
        brands: { Bosch: 'LBB4442', TOA: 'VX-030DA' },
        plan: { w: 16, h: 10 }, sym: '▫ZN', is: 'EN 54-16',
        desc: 'Zone expansion module for voice alarm routing' },
    // ═══ GAS SUPPRESSION PIPING ═══
    'GAS_PIPE_SCH40': { name: 'Gas Suppression Pipe Sch.40', cat: 'GAS_SUP', subcat: 'Pipe',
        rating: 'ASTM A106', watts: 0,
        plan: { w: 4, h: 4 }, sym: '══', is: 'NFPA 2001 / ISO 14520',
        specs: { material: 'Carbon Steel Sch.40', sizes: 'DN15-DN80' },
        desc: 'Schedule 40 carbon steel pipe for gas suppression distribution' },
    'GAS_CHECK_VLV': { name: 'Check Valve (Gas Pipe)', cat: 'GAS_SUP', subcat: 'Device',
        rating: 'PN16', watts: 0,
        brands: { Viking: 'J-1', Tyco: 'CV-1F' },
        plan: { w: 10, h: 8 }, sym: '◄▷', is: 'NFPA 2001',
        desc: 'Non-return check valve for gas piping' },
    // ═══ HSSD/VESDA CONDUIT ═══
    'HSSD_PVC_CONDUIT': { name: 'PVC Conduit for HSSD (25mm)', cat: 'HSSD', subcat: 'Pipe',
        rating: '25mm uPVC', watts: 0,
        plan: { w: 4, h: 4 }, sym: '──', is: 'EN 54-20 / IS 2189',
        specs: { material: 'uPVC Class B', sizes: '20mm, 25mm', maxLength: '100m per unit' },
        desc: '25mm uPVC sampling pipe conduit for VESDA/HSSD' },
});
var LV_DEFS = LV_DEVICE_DB;
// ═══ LV DESIGN CALCULATIONS ═══
var LV_CALC = {
    // FAS Detector Spacing per IS 2189 / NFPA 72
    detectorSpacing: function (type, ceilingHt) {
        var coverage = { smoke: 81, heat: 37, beam: 1600 }; // m² per detector
        var maxSpacing = { smoke: { flat: 9, slope5: 9, slope15: 8 }, heat: { flat: 6.1, slope5: 6.1 } };
        var maxHt = { smoke: 12, heat: 7.5, beam: 40 };
        var c = coverage[type] || 81;
        if (ceilingHt > maxHt[type])
            return { error: 'Ceiling too high for ' + type + '. Max: ' + maxHt[type] + 'm' };
        // IS 2189 Table 1 height correction
        if (type === 'smoke' && ceilingHt > 4.5)
            c = c * 0.8;
        if (type === 'smoke' && ceilingHt > 8)
            c = c * 0.65;
        return { coverage: c, maxSpacing: maxSpacing[type]?.flat || 9, maxHeight: maxHt[type],
            note: 'IS 2189 Cl.5.4 / NFPA 72 Ch.17' };
    },
    // Loop Loading Calculation
    loopLoading: function (loopCapacity, deviceCount) {
        var pct = (deviceCount / loopCapacity * 100).toFixed(1);
        var status = pct <= 80 ? 'OK (< 80%)' : pct <= 90 ? 'Warning (> 80%)' : 'Overloaded (> 90%)';
        return { percent: pct, status: status, max80: Math.floor(loopCapacity * 0.8),
            note: 'EN 54-2: Max 80% loop capacity recommended' };
    },
    // FAS Battery Sizing per EN 54-4 / IS 2189
    batterySize: function (panelWatts, totalDetectors, soundersCount, standbyHrs, alarmMins) {
        standbyHrs = standbyHrs || 24;
        alarmMins = alarmMins || 30;
        var standbyI = (panelWatts / 24) + (totalDetectors * 0.0003); // A
        var alarmI = standbyI + (soundersCount * 0.06); // Each sounder ~60mA
        var capacity = (standbyI * standbyHrs) + (alarmI * (alarmMins / 60));
        capacity = capacity * 1.25; // 25% safety margin
        var ah = Math.ceil(capacity);
        // Standard battery sizes
        var stdSizes = [7, 12, 18, 24, 38, 65, 100];
        var selected = stdSizes.find(function (s) { return s >= ah; }) || ah;
        return { standbyCurrentA: standbyI.toFixed(2), alarmCurrentA: alarmI.toFixed(2),
            requiredAh: ah, selectedAh: selected, batteryConfig: '2 × 12V ' + selected + 'Ah',
            note: 'EN 54-4 / IS 2189: ' + standbyHrs + 'hr standby + ' + alarmMins + 'min alarm' };
    },
    // Sound Pressure Level calculation
    soundLevel: function (sourcedB, distance) {
        // dB at distance = source dB - 20×log10(distance)
        var dbAtDist = sourcedB - 20 * Math.log10(distance);
        var minRequired = 65; // 65dB general, 75dB sleeping
        return { dBatDistance: dbAtDist.toFixed(1), meetsMin: dbAtDist >= minRequired,
            note: 'EN 54-3: Min 65dB at any point, 75dB in sleeping areas' };
    },
    // Gas Suppression concentration calculation
    gasConcentration: function (agent, roomVolM3) {
        var agents = {
            'FM-200': { conc: 0.075, density: 6.12, hold: '10 min', note: 'NFPA 2001 Table A.5.4.2' },
            'Novec 1230': { conc: 0.053, density: 8.3, hold: '10 min', note: 'NFPA 2001' },
            'CO2': { conc: 0.34, density: 1.52, hold: '20 min', note: 'NFPA 12 (UNMANNED only)' },
            'Inergen': { conc: 0.40, density: 1.41, hold: '10 min', note: 'NFPA 2001' }
        };
        var a = agents[agent];
        if (!a)
            return { error: 'Unknown agent' };
        var agentKg = roomVolM3 * a.conc * a.density;
        var cylinders = Math.ceil(agentKg / 67); // Typical 67kg cylinder
        return { agent: agent, roomVol: roomVolM3, concentration: (a.conc * 100).toFixed(1) + '%',
            agentKg: agentKg.toFixed(1), cylinders: cylinders, holdTime: a.hold,
            note: a.note };
    },
    // CCTV Storage calculation
    cctvStorage: function (cameras, resolution, fps, retention, compression) {
        compression = compression || 'H.265';
        var bitrates = { '2MP_H265': 2, '4MP_H265': 4, '2MP_H264': 4, '4MP_H264': 8 }; // Mbps
        var key = resolution + '_' + compression;
        var br = bitrates[key] || 4;
        var dailyGB = cameras * br * fps / 8 * 3600 * 24 / 1024 / 1024; // per camera per day in GB
        var totalTB = dailyGB * retention / 1024;
        var hddCount = Math.ceil(totalTB / 8); // 8TB per HDD
        return { cameras: cameras, bitratePerCam: br + 'Mbps', dailyTotalGB: dailyGB.toFixed(1),
            totalTB: totalTB.toFixed(2), hddCount: hddCount + '× 8TB', retentionDays: retention,
            note: 'Actual storage varies with scene activity ±20%' };
    }
};
// ═══ FAS AUTO-LOOP — Connect FAS devices to FACP ═══
// Creates sequential SLC loop connecting detectors, MCPs, modules to nearest FACP
// Per IS 2189 / EN 54-2: max 127 devices per loop, Class A (return) or Class B
function fasAutoLoop() {
    if (!LV_DEVICES || LV_DEVICES.length === 0) {
        alert('No LV devices placed. Place FAS devices first.');
        return;
    }
    // Find all FACP panels
    var facps = LV_DEVICES.filter(function (d) { return d.devType && d.devType.indexOf('FACP') >= 0; });
    if (facps.length === 0) {
        alert('No FACP panel found. Place an FACP first (FAS category).');
        return;
    }
    // Find all FAS devices (not panels)
    var fasDevices = LV_DEVICES.filter(function (d) {
        var inf = LV_DEVICE_DB[d.devType];
        return inf && inf.cat === 'FAS' && inf.subcat !== 'Panel';
    });
    if (fasDevices.length === 0) {
        alert('No FAS detectors/devices placed.');
        return;
    }
    // Assign each device to nearest FACP
    var loopData = {};
    facps.forEach(function (f) { loopData[f.id] = { facp: f, devices: [], tag: f.tag }; });
    fasDevices.forEach(function (dev) {
        var bestFacp = null, bestDist = Infinity;
        facps.forEach(function (f) {
            var d = Math.sqrt((dev.x - f.x) ** 2 + (dev.y - f.y) ** 2);
            if (d < bestDist) {
                bestDist = d;
                bestFacp = f;
            }
        });
        if (bestFacp)
            loopData[bestFacp.id].devices.push(dev);
    });
    // Sort devices in each loop by proximity (nearest-neighbor chain)
    Object.keys(loopData).forEach(function (fid) {
        var ld = loopData[fid];
        if (ld.devices.length === 0)
            return;
        var sorted = [];
        var remaining = ld.devices.slice();
        var current = { x: ld.facp.x, y: ld.facp.y };
        while (remaining.length > 0) {
            var bestIdx = 0, bestD = Infinity;
            for (var i = 0; i < remaining.length; i++) {
                var d = Math.sqrt((remaining[i].x - current.x) ** 2 + (remaining[i].y - current.y) ** 2);
                if (d < bestD) {
                    bestD = d;
                    bestIdx = i;
                }
            }
            sorted.push(remaining[bestIdx]);
            current = { x: remaining[bestIdx].x, y: remaining[bestIdx].y };
            remaining.splice(bestIdx, 1);
        }
        ld.devices = sorted;
        // Assign loop address to each device
        sorted.forEach(function (dev, idx) {
            dev._fasLoop = ld.tag;
            dev._fasAddr = idx + 1;
            dev._facpId = ld.facp.id;
        });
    });
    // Show summary popup
    var totalDevs = fasDevices.length;
    var loopCount = Object.keys(loopData).filter(function (k) { return loopData[k].devices.length > 0; }).length;
    var msg = '🚨 FAS Auto-Loop Complete\n\n';
    Object.keys(loopData).forEach(function (fid) {
        var ld = loopData[fid];
        if (ld.devices.length === 0)
            return;
        var facpInfo = LV_DEVICE_DB[ld.facp.devType];
        var maxDev = facpInfo?.maxDevices || 127;
        msg += ld.tag + ': ' + ld.devices.length + '/' + maxDev + ' devices';
        if (ld.devices.length > maxDev)
            msg += ' ⚠ EXCEEDS CAPACITY!';
        msg += '\n';
        // Group by type
        var types = {};
        ld.devices.forEach(function (d) {
            var inf = LV_DEVICE_DB[d.devType];
            var t = inf ? inf.subcat : 'Unknown';
            types[t] = (types[t] || 0) + 1;
        });
        Object.keys(types).forEach(function (t) { msg += '  ' + t + ': ' + types[t] + '\n'; });
    });
    alert(msg);
    draw();
    document.getElementById('cMode').textContent = '🚨 FAS Loop: ' + totalDevs + ' devices → ' + loopCount + ' FACP(s) | Addresses assigned per IS 2189';
}
// ═══ FAS LOOP WIZARD — Guided compliance check before auto-loop ═══
if (typeof FAS_WIZ_STEP === 'undefined')
    var FAS_WIZ_STEP = 0;
if (typeof FAS_WIZ_DATA === 'undefined')
    var FAS_WIZ_DATA = null;
function _fasWizScanCanvas() {
    var allFAS = (typeof LV_DEVICES !== 'undefined' ? LV_DEVICES : []).filter(function (d) { return d.cat === 'FAS'; });
    var facps = allFAS.filter(function (d) { var inf = LV_DEVICE_DB[d.devType]; return inf && inf.subcat === 'Panel'; });
    var mcpCount = allFAS.filter(function (d) { return d.devType === 'FAS_MCP' || d.devType === 'FAS_MCP_WP'; }).length;
    var monModCount = allFAS.filter(function (d) { return d.devType === 'FAS_MON_MOD'; }).length;
    var ctrlModCount = allFAS.filter(function (d) { return d.devType === 'FAS_CTRL_MOD'; }).length;
    var totalDetectors = allFAS.filter(function (d) { var inf = LV_DEVICE_DB[d.devType]; return inf && inf.subcat === 'Detector'; }).length;
    var totalNotification = allFAS.filter(function (d) { var inf = LV_DEVICE_DB[d.devType]; return inf && (inf.subcat === 'Notification' || inf.subcat === 'Sounder'); }).length;
    var totalModules = monModCount + ctrlModCount;
    var fireDamperCount = (typeof IT !== 'undefined' ? IT : []).filter(function (it) { return it.tp && (it.tp.indexOf('fd') === 0 || it.tp.indexOf('sd') === 0 || it.tp.indexOf('fsd') === 0); }).length;
    var acsDeviceCount = (typeof LV_DEVICES !== 'undefined' ? LV_DEVICES : []).filter(function (d) { return d.cat === 'ACS'; }).length;
    var totalDevs = allFAS.length - facps.length;
    var totalCap = 0;
    facps.forEach(function (f) { var inf = LV_DEVICE_DB[f.devType]; totalCap += (inf && inf.maxDevices ? inf.maxDevices : 127); });
    return { fasDevices: allFAS, facps: facps, mcpCount: mcpCount, monModCount: monModCount, ctrlModCount: ctrlModCount,
        totalDetectors: totalDetectors, totalNotification: totalNotification, totalModules: totalModules,
        fireDamperCount: fireDamperCount, acsDeviceCount: acsDeviceCount, capacityOk: totalDevs <= totalCap,
        totalDevs: totalDevs, totalCap: totalCap,
        mcpAtExits: false, monModConfirmed: false, ctrlModConfirmed: false,
        acsLinked: false, fireDamperLinked: false, pressurization: false, gasRelease: false,
        wiringClass: 'A', cableSpec: '2Cx1.0_FLEX', method: 'auto', includeFACP: true, drawWire: true, showCableSpec: true,
        complianceItems: [], allChecksPass: false };
}
function showFASLoopWizard() {
    var fasDevs = (typeof LV_DEVICES !== 'undefined' ? LV_DEVICES : []).filter(function (d) { return d.cat === 'FAS'; });
    if (fasDevs.length < 2) {
        alert('Place at least 2 FAS devices first.');
        return;
    }
    if (typeof cancelAllModes === 'function')
        cancelAllModes();
    FAS_WIZ_STEP = 1;
    FAS_WIZ_DATA = _fasWizScanCanvas();
    var panel = document.getElementById('fasWizPanel');
    if (panel)
        panel.style.display = 'block';
    fasWizRenderStep(1);
}
function closeFASWizard() {
    FAS_WIZ_STEP = 0;
    var panel = document.getElementById('fasWizPanel');
    if (panel)
        panel.style.display = 'none';
    document.getElementById('cMode').textContent = 'Select — Click duct/label/item';
}
function fasWizNext() {
    if (FAS_WIZ_STEP === 7) {
        _fasWizExecute();
        return;
    }
    FAS_WIZ_STEP = Math.min(7, FAS_WIZ_STEP + 1);
    if (FAS_WIZ_STEP === 7)
        _fasWizBuildSummary();
    fasWizRenderStep(FAS_WIZ_STEP);
}
function fasWizPrev() {
    FAS_WIZ_STEP = Math.max(1, FAS_WIZ_STEP - 1);
    fasWizRenderStep(FAS_WIZ_STEP);
}
function fasWizRenderStep(n) {
    var c = document.getElementById('fasWizContent');
    if (!c)
        return;
    switch (n) {
        case 1:
            _fasWizStep1(c);
            break;
        case 2:
            _fasWizStep2(c);
            break;
        case 3:
            _fasWizStep3(c);
            break;
        case 4:
            _fasWizStep4(c);
            break;
        case 5:
            _fasWizStep5(c);
            break;
        case 6:
            _fasWizStep6(c);
            break;
        case 7:
            _fasWizStep7(c);
            break;
    }
    document.getElementById('fasWizStepLabel').textContent = 'Step ' + n + ' of 7';
    var prev = document.getElementById('fasWizBtnPrev');
    var next = document.getElementById('fasWizBtnNext');
    if (prev)
        prev.style.display = n > 1 ? 'inline-block' : 'none';
    if (next)
        next.textContent = n === 7 ? '🚀 Execute Loop' : 'Next →';
    if (next)
        next.style.background = n === 7 ? '#2E7D32' : '#C62828';
}
function _fasWizStatBox(label, value, color) {
    return '<div style="background:' + (color || '#FFEBEE') + ';border-radius:6px;padding:8px;text-align:center"><div style="font-size:1.2rem;font-weight:800;color:#333">' + value + '</div><div style="font-size:0.58rem;color:#666">' + label + '</div></div>';
}
function _fasWizCheckbox(id, dataKey, label, checked) {
    return '<label style="display:flex;gap:6px;align-items:center;padding:8px;background:#fff;border:1px solid #e0e0e0;border-radius:4px;cursor:pointer;margin-top:6px"><input type="checkbox" id="' + id + '" ' + (checked ? 'checked' : '') + ' onchange="FAS_WIZ_DATA.' + dataKey + '=this.checked"><span style="font-size:0.68rem;font-weight:600">' + label + '</span></label>';
}
function _fasWizStep1(c) {
    var d = FAS_WIZ_DATA;
    var h = '<h4 style="color:#C62828;margin:0 0 8px;font-size:0.85rem">Step 1: System Overview</h4>';
    h += '<div style="background:#FFEBEE;border-radius:8px;padding:10px;margin-bottom:8px;border-left:4px solid #C62828">';
    h += '<div style="font-weight:700;font-size:0.8rem">🔔 Fire Alarm System Scan</div>';
    h += '<div style="font-size:0.62rem;color:#666;margin-top:2px">Auto-scanned from canvas layout</div></div>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin:8px 0">';
    h += _fasWizStatBox('FACP Panels', d.facps.length, '#E3F2FD');
    h += _fasWizStatBox('Total Devices', d.totalDevs, '#FFF3E0');
    h += _fasWizStatBox('Capacity', d.totalCap, '#E8F5E9');
    h += '</div>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:4px;margin:6px 0">';
    h += _fasWizStatBox('Detectors', d.totalDetectors, '#FBE9E7');
    h += _fasWizStatBox('MCPs', d.mcpCount, '#FCE4EC');
    h += _fasWizStatBox('Notification', d.totalNotification, '#FFF8E1');
    h += _fasWizStatBox('Modules', d.totalModules, '#F3E5F5');
    h += '</div>';
    if (!d.capacityOk)
        h += '<div style="background:#D50000;color:#fff;padding:6px 10px;border-radius:4px;font-size:0.65rem;font-weight:700;margin-top:6px">⚠ CAPACITY EXCEEDED: ' + d.totalDevs + ' devices > ' + d.totalCap + ' capacity</div>';
    else
        h += '<div style="background:#2E7D32;color:#fff;padding:6px 10px;border-radius:4px;font-size:0.65rem;font-weight:700;margin-top:6px">✓ Capacity OK: ' + d.totalDevs + '/' + d.totalCap + ' devices</div>';
    // FACP detail
    d.facps.forEach(function (f) {
        var inf = LV_DEVICE_DB[f.devType];
        h += '<div style="background:#E8EAF6;border-radius:4px;padding:6px 8px;margin-top:4px;font-size:0.62rem"><b>' + f.tag + '</b>: ' + (inf ? inf.name : f.devType) + ' — ' + (inf && inf.maxDevices ? inf.maxDevices : 127) + ' devices max</div>';
    });
    c.innerHTML = h;
}
function _fasWizStep2(c) {
    var d = FAS_WIZ_DATA;
    var h = '<h4 style="color:#C62828;margin:0 0 8px;font-size:0.85rem">Step 2: MCP Compliance</h4>';
    h += '<div style="background:#FCE4EC;border-radius:8px;padding:10px;margin-bottom:8px;border-left:4px solid #C62828">';
    h += '<div style="font-weight:700;font-size:1rem;color:#C62828">' + d.mcpCount + ' Manual Call Points</div>';
    h += '<div style="font-size:0.62rem;color:#666;margin-top:4px">IS 2189 / NBC 2016: Maximum 30m travel distance to nearest MCP. Install at every exit/escape route.</div></div>';
    if (d.mcpCount === 0)
        h += '<div style="background:#FF8A80;color:#fff;padding:6px 10px;border-radius:4px;font-size:0.65rem;font-weight:700;margin:6px 0">⚠ No MCPs placed — required per IS 2189</div>';
    else
        h += '<div style="background:#E8F5E9;padding:6px 10px;border-radius:4px;font-size:0.65rem;font-weight:700;margin:6px 0;color:#2E7D32">✓ ' + d.mcpCount + ' MCP(s) found on canvas</div>';
    h += _fasWizCheckbox('fasWizMcpOk', 'mcpAtExits', 'MCP installed at all exits per IS 2189 (30m travel distance)', d.mcpAtExits);
    h += '<div style="background:#FFF3E0;border-radius:4px;padding:8px;margin-top:8px;font-size:0.6rem;color:#E65100"><b>Reference:</b> IS 2189:2008 Cl.6.1.3 — MCPs shall be located along escape routes, at each exit and floor landing. Max travel distance: 30m.</div>';
    c.innerHTML = h;
}
function _fasWizStep3(c) {
    var d = FAS_WIZ_DATA;
    var h = '<h4 style="color:#C62828;margin:0 0 8px;font-size:0.85rem">Step 3: Monitor Modules</h4>';
    h += '<div style="background:#F3E5F5;border-radius:8px;padding:10px;margin-bottom:8px;border-left:4px solid #6A1B9A">';
    h += '<div style="font-weight:700;font-size:1rem;color:#6A1B9A">' + d.monModCount + ' Monitor Modules</div>';
    h += '<div style="font-size:0.62rem;color:#666;margin-top:4px">Monitor modules (input) supervise conventional zones and contact inputs.</div></div>';
    h += '<div style="background:#fff;border:1px solid #e0e0e0;border-radius:6px;padding:8px;margin:6px 0;font-size:0.62rem">';
    h += '<div style="font-weight:700;margin-bottom:4px">Typical Integration Points:</div>';
    h += '<div>• Sprinkler flow switch monitoring</div>';
    h += '<div>• Door holder release monitoring</div>';
    h += '<div>• Staircase pressurization status</div>';
    h += '<div>• Gas suppression system status</div>';
    h += '<div>• Conventional zone (non-addressable) monitoring</div>';
    h += '<div>• Lift lobby smoke detector interlock</div></div>';
    h += _fasWizCheckbox('fasWizMonOk', 'monModConfirmed', 'Monitor modules provided for all conventional inputs', d.monModConfirmed);
    c.innerHTML = h;
}
function _fasWizStep4(c) {
    var d = FAS_WIZ_DATA;
    var h = '<h4 style="color:#C62828;margin:0 0 8px;font-size:0.85rem">Step 4: Control Modules</h4>';
    h += '<div style="background:#E8F5E9;border-radius:8px;padding:10px;margin-bottom:8px;border-left:4px solid #2E7D32">';
    h += '<div style="font-weight:700;font-size:1rem;color:#2E7D32">' + d.ctrlModCount + ' Control Modules</div>';
    h += '<div style="font-size:0.62rem;color:#666;margin-top:4px">Control modules (output) operate fire safety equipment on alarm.</div></div>';
    h += '<div style="background:#fff;border:1px solid #e0e0e0;border-radius:6px;padding:8px;margin:6px 0;font-size:0.62rem">';
    h += '<div style="font-weight:700;margin-bottom:4px">Required Control Outputs:</div>';
    h += '<div>• Fire damper closure (' + d.fireDamperCount + ' dampers on canvas)</div>';
    h += '<div>• Smoke damper closure</div>';
    h += '<div>• AHU shutdown on alarm</div>';
    h += '<div>• Elevator recall to ground floor</div>';
    h += '<div>• Door holder release</div>';
    h += '<div>• Gas suppression zone release</div>';
    h += '<div>• Staircase pressurization start</div></div>';
    if (d.fireDamperCount > 0 && d.ctrlModCount === 0)
        h += '<div style="background:#FF8A80;color:#fff;padding:6px 10px;border-radius:4px;font-size:0.65rem;font-weight:700;margin:6px 0">⚠ ' + d.fireDamperCount + ' fire dampers found but no control modules</div>';
    h += _fasWizCheckbox('fasWizCtrlOk', 'ctrlModConfirmed', 'Control modules provided for all required outputs', d.ctrlModConfirmed);
    c.innerHTML = h;
}
function _fasWizStep5(c) {
    var d = FAS_WIZ_DATA;
    var h = '<h4 style="color:#C62828;margin:0 0 8px;font-size:0.85rem">Step 5: Interlock & Integration</h4>';
    h += '<div style="background:#E3F2FD;border-radius:8px;padding:10px;margin-bottom:8px;border-left:4px solid #1565C0">';
    h += '<div style="font-weight:700;font-size:0.8rem;color:#1565C0">System Integration Checklist</div>';
    h += '<div style="font-size:0.62rem;color:#666;margin-top:2px">Confirm all required fire safety interlocks are in place</div></div>';
    // Access Control
    h += '<div style="background:#F3E5F5;border-radius:6px;padding:8px;margin:6px 0">';
    h += '<div style="font-size:0.7rem;font-weight:700;color:#6A1B9A">🔒 Access Control Integration</div>';
    h += '<div style="font-size:0.6rem;color:#666">' + d.acsDeviceCount + ' ACS device(s) on canvas — doors unlock on fire alarm</div>';
    h += _fasWizCheckbox('fasWizAcs', 'acsLinked', 'Access Control system linked to FACP for emergency release', d.acsLinked);
    h += '</div>';
    // Fire Dampers
    h += '<div style="background:#FFEBEE;border-radius:6px;padding:8px;margin:6px 0">';
    h += '<div style="font-size:0.7rem;font-weight:700;color:#D50000">🔥 HVAC Fire Damper Interlock</div>';
    h += '<div style="font-size:0.6rem;color:#666">' + d.fireDamperCount + ' fire/smoke damper(s) on canvas — close on alarm signal</div>';
    h += _fasWizCheckbox('fasWizFd', 'fireDamperLinked', 'HVAC fire dampers linked to FACP via control modules', d.fireDamperLinked);
    h += '</div>';
    // Pressurization
    h += '<div style="background:#E8F5E9;border-radius:6px;padding:8px;margin:6px 0">';
    h += '<div style="font-size:0.7rem;font-weight:700;color:#2E7D32">🏢 Staircase Pressurization</div>';
    h += _fasWizCheckbox('fasWizPress', 'pressurization', 'Staircase pressurization system linked to FACP', d.pressurization);
    h += '</div>';
    // Gas
    h += '<div style="background:#FFF3E0;border-radius:6px;padding:8px;margin:6px 0">';
    h += '<div style="font-size:0.7rem;font-weight:700;color:#E65100">⛽ Gas Suppression Release</div>';
    h += _fasWizCheckbox('fasWizGas', 'gasRelease', 'Gas suppression zone release linked to FACP', d.gasRelease);
    h += '</div>';
    c.innerHTML = h;
}
function _fasWizStep6(c) {
    var d = FAS_WIZ_DATA;
    var h = '<h4 style="color:#C62828;margin:0 0 8px;font-size:0.85rem">Step 6: Loop Configuration</h4>';
    // Wiring Class
    h += '<div style="background:#E3F2FD;border-radius:6px;padding:10px;margin:6px 0">';
    h += '<div style="font-weight:700;font-size:0.75rem;color:#1565C0;margin-bottom:6px">Wiring Class</div>';
    h += '<label style="display:flex;gap:6px;align-items:center;padding:4px;cursor:pointer;font-size:0.65rem"><input type="radio" name="fasWizClass" value="A" ' + (d.wiringClass === 'A' ? 'checked' : '') + ' onchange="FAS_WIZ_DATA.wiringClass=\'A\'"><b>Class A</b> — Loop (return wire back to FACP)</label>';
    h += '<label style="display:flex;gap:6px;align-items:center;padding:4px;cursor:pointer;font-size:0.65rem"><input type="radio" name="fasWizClass" value="B" ' + (d.wiringClass === 'B' ? 'checked' : '') + ' onchange="FAS_WIZ_DATA.wiringClass=\'B\'"><b>Class B</b> — Spur/Radial (no return wire)</label>';
    h += '</div>';
    // Cable Specification
    h += '<div style="background:#F3E5F5;border-radius:6px;padding:10px;margin:6px 0">';
    h += '<div style="font-weight:700;font-size:0.75rem;color:#6A1B9A;margin-bottom:6px">Cable Specification (IS 2189 / EN 54-14)</div>';
    var cables = [['2Cx1.0_FLEX', '2C × 1.0mm² Flexible Cu FR — Detection loop'], ['2Cx1.5_FLEX', '2C × 1.5mm² Flexible Cu FR — Sounder circuits'], ['2Cx1.0_SWA', '2C × 1.0mm² Armoured Cu FRLS SWA — Outdoor/Riser'], ['2Cx1.5_SWA', '2C × 1.5mm² Armoured Cu FRLS SWA — Sounder outdoor']];
    cables.forEach(function (cb) {
        h += '<label style="display:flex;gap:6px;align-items:center;padding:4px;cursor:pointer;font-size:0.6rem"><input type="radio" name="fasWizCable" value="' + cb[0] + '" ' + (d.cableSpec === cb[0] ? 'checked' : '') + ' onchange="FAS_WIZ_DATA.cableSpec=\'' + cb[0] + '\'">' + cb[1] + '</label>';
    });
    h += '</div>';
    // Options
    h += '<div style="background:#FFF3E0;border-radius:6px;padding:10px;margin:6px 0">';
    h += '<div style="font-weight:700;font-size:0.75rem;color:#E65100;margin-bottom:6px">Options</div>';
    h += '<label style="display:flex;gap:6px;align-items:center;padding:3px;cursor:pointer;font-size:0.63rem"><input type="checkbox" ' + (d.includeFACP ? 'checked' : '') + ' onchange="FAS_WIZ_DATA.includeFACP=this.checked">Include FACP in loop chain</label>';
    h += '<label style="display:flex;gap:6px;align-items:center;padding:3px;cursor:pointer;font-size:0.63rem"><input type="checkbox" ' + (d.drawWire ? 'checked' : '') + ' onchange="FAS_WIZ_DATA.drawWire=this.checked">Draw loop wiring on canvas</label>';
    h += '<label style="display:flex;gap:6px;align-items:center;padding:3px;cursor:pointer;font-size:0.63rem"><input type="checkbox" ' + (d.showCableSpec ? 'checked' : '') + ' onchange="FAS_WIZ_DATA.showCableSpec=this.checked">Show cable specification labels</label>';
    h += '</div>';
    c.innerHTML = h;
}
function _fasWizBuildSummary() {
    var d = FAS_WIZ_DATA;
    d.complianceItems = [
        { label: 'FACP Capacity', status: d.capacityOk ? 'green' : 'red', detail: d.totalDevs + '/' + d.totalCap + ' devices' },
        { label: 'MCP Coverage', status: (d.mcpCount > 0 && d.mcpAtExits) ? 'green' : (d.mcpCount > 0 ? 'yellow' : 'red'), detail: d.mcpCount + ' MCPs' + (d.mcpAtExits ? ' — confirmed at exits' : '') },
        { label: 'Monitor Modules', status: d.monModConfirmed ? 'green' : (d.monModCount > 0 ? 'yellow' : 'red'), detail: d.monModCount + ' modules' + (d.monModConfirmed ? ' — confirmed' : '') },
        { label: 'Control Modules', status: d.ctrlModConfirmed ? 'green' : (d.ctrlModCount > 0 ? 'yellow' : 'red'), detail: d.ctrlModCount + ' modules' + (d.ctrlModConfirmed ? ' — confirmed' : '') },
        { label: 'Fire Damper Interlock', status: d.fireDamperLinked ? 'green' : (d.fireDamperCount > 0 ? 'yellow' : 'green'), detail: d.fireDamperCount + ' dampers' },
        { label: 'Access Control', status: d.acsLinked ? 'green' : (d.acsDeviceCount > 0 ? 'yellow' : 'green'), detail: d.acsDeviceCount + ' ACS devices' },
        { label: 'Pressurization', status: d.pressurization ? 'green' : 'yellow', detail: d.pressurization ? 'Confirmed' : 'Not confirmed' },
        { label: 'Gas Release', status: d.gasRelease ? 'green' : 'yellow', detail: d.gasRelease ? 'Confirmed' : 'Not confirmed' }
    ];
    d.allChecksPass = !d.complianceItems.some(function (i) { return i.status === 'red'; });
}
function _fasWizStep7(c) {
    var d = FAS_WIZ_DATA;
    var h = '<h4 style="color:#C62828;margin:0 0 8px;font-size:0.85rem">Step 7: Compliance Summary</h4>';
    var statusIcons = { green: '🟢', yellow: '🟡', red: '🔴' };
    var statusColors = { green: '#E8F5E9', yellow: '#FFF8E1', red: '#FFEBEE' };
    h += '<div style="border:1px solid #e0e0e0;border-radius:8px;overflow:hidden;margin:6px 0">';
    d.complianceItems.forEach(function (item) {
        h += '<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;background:' + statusColors[item.status] + ';border-bottom:1px solid #eee">';
        h += '<span style="font-size:0.9rem">' + statusIcons[item.status] + '</span>';
        h += '<div style="flex:1"><div style="font-weight:700;font-size:0.7rem">' + item.label + '</div>';
        h += '<div style="font-size:0.58rem;color:#666">' + item.detail + '</div></div></div>';
    });
    h += '</div>';
    if (!d.allChecksPass) {
        h += '<div style="background:#FFEBEE;border:2px solid #D50000;border-radius:6px;padding:10px;margin:8px 0;font-size:0.65rem;color:#C62828">';
        h += '<b>⚠ Critical checks failed.</b> Some items are marked 🔴. The loop will still execute but review is recommended.</div>';
    }
    else {
        h += '<div style="background:#E8F5E9;border:2px solid #2E7D32;border-radius:6px;padding:10px;margin:8px 0;font-size:0.65rem;color:#2E7D32">';
        h += '<b>✓ All critical checks passed.</b> Ready to execute FAS auto-loop.</div>';
    }
    h += '<div style="background:#E3F2FD;border-radius:6px;padding:8px;margin:6px 0;font-size:0.6rem">';
    h += '<b>Loop Config:</b> Class ' + d.wiringClass + ' | Cable: ' + d.cableSpec.replace(/_/g, ' ') + '</div>';
    c.innerHTML = h;
}
function _fasWizExecute() {
    var d = FAS_WIZ_DATA;
    if (!d.allChecksPass) {
        if (!confirm('Some critical checks failed (🔴). Proceed with auto-loop anyway?'))
            return;
    }
    // Store wizard checks on devices before looping
    d.fasDevices.forEach(function (dev) {
        if (dev.cat === 'FAS') {
            dev._fasWizardChecks = { wiringClass: d.wiringClass, cableSpec: d.cableSpec,
                mcpOk: d.mcpAtExits, monModOk: d.monModConfirmed, ctrlModOk: d.ctrlModConfirmed,
                acsLinked: d.acsLinked, fireDamperLinked: d.fireDamperLinked,
                pressurization: d.pressurization, gasRelease: d.gasRelease,
                timestamp: new Date().toISOString() };
        }
    });
    // Execute the auto-loop using existing fasAutoLoop core logic
    fasAutoLoop();
    closeFASWizard();
    if (typeof showToast === 'function')
        showToast('FAS Loop Wizard complete — loop generated with compliance audit', 'green');
}
// ═══ PA AUTO-CONNECT — Connect speakers to amplifier ═══
function paAutoConnect() {
    if (!LV_DEVICES || LV_DEVICES.length === 0) {
        alert('No LV devices placed.');
        return;
    }
    var amps = LV_DEVICES.filter(function (d) {
        var inf = LV_DEVICE_DB[d.devType];
        return inf && inf.cat === 'PA' && (inf.subcat === 'Equipment' || d.devType === 'PA_RACK' || d.devType === 'PA_AMPLIFIER');
    });
    if (amps.length === 0) {
        alert('No PA Amplifier/Rack found. Place one from PA category.');
        return;
    }
    var speakers = LV_DEVICES.filter(function (d) {
        var inf = LV_DEVICE_DB[d.devType];
        return inf && inf.cat === 'PA' && inf.subcat === 'Speaker';
    });
    if (speakers.length === 0) {
        alert('No PA speakers placed.');
        return;
    }
    // Assign each speaker to nearest amplifier
    var zoneData = {};
    amps.forEach(function (a) { zoneData[a.id] = { amp: a, speakers: [], tag: a.tag, totalW: 0 }; });
    speakers.forEach(function (spk) {
        var bestAmp = null, bestDist = Infinity;
        amps.forEach(function (a) {
            var d = Math.sqrt((spk.x - a.x) ** 2 + (spk.y - a.y) ** 2);
            if (d < bestDist) {
                bestDist = d;
                bestAmp = a;
            }
        });
        if (bestAmp) {
            zoneData[bestAmp.id].speakers.push(spk);
            var inf = LV_DEVICE_DB[spk.devType];
            zoneData[bestAmp.id].totalW += (inf ? inf.watts : 6);
            spk._paAmp = bestAmp.tag;
            spk._paAmpId = bestAmp.id;
        }
    });
    var msg = '🔊 PA Auto-Connect Complete\n\n';
    Object.keys(zoneData).forEach(function (aid) {
        var zd = zoneData[aid];
        if (zd.speakers.length === 0)
            return;
        var ampInfo = LV_DEVICE_DB[zd.amp.devType];
        var maxW = ampInfo?.specs?.power ? parseInt(ampInfo.specs.power) : 500;
        msg += zd.tag + ': ' + zd.speakers.length + ' speakers | ' + zd.totalW + 'W / ' + maxW + 'W';
        if (zd.totalW > maxW)
            msg += ' ⚠ OVERLOAD!';
        msg += '\n';
    });
    alert(msg);
    draw();
    document.getElementById('cMode').textContent = '🔊 PA: ' + speakers.length + ' speakers → ' + amps.length + ' amplifier(s) | Total load assigned';
}
// ═══ LV PLACEMENT FUNCTION ═══
function placeLVDevice(devType) {
    var info = LV_DEVICE_DB[devType];
    if (!info)
        return;
    cancelAllModes();
    var sysInfo = LV_SYSTEMS[info.cat];
    var col = sysInfo?.col || '#333';
    // Show placement popup
    var existing = document.getElementById('lvPlacePop');
    if (existing)
        existing.remove();
    var pop = document.createElement('div');
    pop.id = 'lvPlacePop';
    pop.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid ' + col + ';border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:380px;max-width:500px;';
    var h = '<div style="background:' + col + ';color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
    h += '<span style="font-weight:700;font-size:0.85rem">' + (sysInfo?.icon || '') + ' ' + info.name + '</span>';
    h += '<button onclick="document.getElementById(\'lvPlacePop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700">✕</button></div>';
    h += '<div style="padding:12px">';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;font-size:0.7rem">';
    h += '<div><strong>Category:</strong> ' + info.cat + '</div>';
    h += '<div><strong>Rating:</strong> ' + info.rating + '</div>';
    h += '<div><strong>Standard:</strong> ' + (info.is || '—') + '</div>';
    h += '<div><strong>Power:</strong> ' + info.watts + 'W</div>';
    if (info.spacing)
        h += '<div style="grid-column:1/-1"><strong>Spacing:</strong> ' + info.spacing + '</div>';
    if (info.coverage)
        h += '<div><strong>Coverage:</strong> ' + info.coverage + ' m²</div>';
    h += '</div>';
    if (info.desc)
        h += '<div style="font-size:0.65rem;color:#666;padding:4px 0;border-top:1px solid #eee">' + info.desc + '</div>';
    if (info.specs) {
        h += '<div style="font-size:0.6rem;background:#f5f5f5;padding:6px;border-radius:4px;margin-top:4px">';
        Object.keys(info.specs).forEach(function (k) { h += '<strong>' + k + ':</strong> ' + info.specs[k] + ' | '; });
        h += '</div>';
    }
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px">';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Quantity:</label>';
    h += '<input id="lvQty" type="number" value="1" min="1" max="50" style="width:100%;padding:4px;font-size:0.8rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Elevation (mm):</label>';
    h += '<input id="lvElev" type="number" value="' + (info.subcat === 'Detector' ? 'Ceiling' : info.subcat === 'Manual' ? 1400 : 0) + '" style="width:100%;padding:4px;font-size:0.8rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '</div>';
    // Above-ceiling & code standard for detectors
    if (info.cat === 'FAS' && info.subcat === 'Detector') {
        h += '<div style="margin-top:6px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#FFF3E0;padding:6px 8px;border-radius:6px">';
        h += '<label style="font-size:0.65rem;font-weight:700;color:#E65100"><input type="checkbox" id="lvAboveCeiling" ' + (info._aboveCeiling ? 'checked' : '') + ' style="margin-right:3px">Above False Ceiling</label>';
        h += '<label style="font-size:0.65rem;font-weight:600">Code: </label>';
        h += '<select id="lvCoverageCode" style="padding:2px 6px;font-size:0.7rem;border:1px solid #E65100;border-radius:4px">';
        h += '<option value="IS">IS 2189 (60m²)</option><option value="NFPA">NFPA 72 (81m²)</option><option value="EN">EN 54 (60m²)</option>';
        h += '</select>';
        h += '<span style="font-size:0.55rem;color:#888">Coverage shown as dotted circle</span>';
        h += '</div>';
    }
    // ═══ FAS DETECTOR HAZARD BANNER ═══
    if (info.cat === 'FAS' && info.subcat === 'Detector') {
        var _fasRule = typeof FAS_COVERAGE_RULES !== 'undefined' ? FAS_COVERAGE_RULES[devType] : null;
        var _fasHC = typeof FAS_HAZARD_CLASSES !== 'undefined' ? FAS_HAZARD_CLASSES : null;
        if (_fasRule && _fasHC) {
            var _curFH = window._fasHazardClass || 'Light';
            var _fhInfo = _fasHC[_curFH] || _fasHC.Light;
            var _adjArea = (_fasRule.maxArea * _fhInfo.spacingMult).toFixed(1);
            var _adjSp = (_fasRule.maxSpacing * _fhInfo.spacingMult).toFixed(2);
            var _adjR = Math.sqrt(parseFloat(_adjArea) / Math.PI).toFixed(2);
            h += '<div id="fasHazardBanner" data-dev-type="' + devType + '" style="background:linear-gradient(135deg,#FF6F0022,#FF6F0011);border:2px solid #E65100;border-radius:6px;padding:8px 10px;margin-top:6px;margin-bottom:4px">';
            h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px">';
            h += '<span style="font-weight:800;font-size:0.8rem;color:#E65100">🔔 ' + _fhInfo.name + '</span>';
            h += '<select id="fasHazardSel" onchange="_updateFASPopupHazard(this.value,\'' + devType + '\')" style="padding:2px 6px;font-size:0.65rem;border:1px solid #E65100;border-radius:4px;font-weight:600">';
            var _fhKeys = Object.keys(_fasHC);
            for (var _fi = 0; _fi < _fhKeys.length; _fi++) {
                h += '<option value="' + _fhKeys[_fi] + '"' + (_fhKeys[_fi] === _curFH ? ' selected' : '') + '>' + _fasHC[_fhKeys[_fi]].name + '</option>';
            }
            h += '</select></div>';
            h += '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;font-size:0.68rem">';
            h += '<div><strong>Base Area:</strong> ' + _fasRule.maxArea + ' m\u00B2</div>';
            h += '<div><strong>Adj. Area:</strong> <span id="fasAdjArea">' + _adjArea + '</span> m\u00B2</div>';
            h += '<div><strong>Adj. Spacing:</strong> <span id="fasAdjSp">' + _adjSp + '</span> m</div>';
            h += '</div>';
            h += '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;font-size:0.68rem;margin-top:3px">';
            h += '<div><strong>Base Spacing:</strong> ' + _fasRule.maxSpacing + ' m</div>';
            h += '<div><strong>Radius:</strong> <span id="fasAdjR">' + _adjR + '</span> m</div>';
            h += '<div><strong>Mult:</strong> <span id="fasMult">' + _fhInfo.spacingMult + '</span></div>';
            h += '</div>';
            h += '<div style="font-size:0.5rem;color:#666;margin-top:3px">' + _fasRule.type + ' | Max Ceil Ht: ' + _fasRule.maxCeilHt + 'm | ' + _fasRule.code + '</div>';
            h += '<div style="font-size:0.45rem;color:#999;margin-top:1px">' + _fhInfo.desc + ' — ' + _fhInfo.examples + '</div>';
            h += '</div>';
        }
    }
    var _lvSug = typeof getSuggestedSpacing === 'function' ? getSuggestedSpacing('lv_device', devType) : { distMM: 3000, standard: '' };
    h += '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:6px;margin-top:6px">';
    h += '<div><label style="font-size:0.65rem;font-weight:600">Qty X →</label>';
    h += '<input id="lvQtyX" type="number" value="1" min="1" max="50" style="width:100%;padding:3px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.65rem;font-weight:600">Dist X</label>';
    h += '<input id="lvSpacing" type="number" value="' + _lvSug.distMM + '" min="100" max="20000" step="100" style="width:100%;padding:3px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.65rem;font-weight:600">Qty Y ↓</label>';
    h += '<input id="lvQtyY" type="number" value="1" min="1" max="50" style="width:100%;padding:3px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.65rem;font-weight:600">Dist Y</label>';
    h += '<input id="lvSpacingY" type="number" value="' + _lvSug.distMM + '" min="100" max="20000" step="100" style="width:100%;padding:3px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '</div>';
    h += '<div style="font-size:0.55rem;color:#E65100;margin-top:3px;font-style:italic">Suggested: ' + _lvSug.distMM + 'mm' + (_lvSug.standard ? ' (' + _lvSug.standard + (_lvSug.note ? ', ' + _lvSug.note : '') + ')' : '') + '</div>';
    h += '<div style="font-size:0.5rem;color:#888;margin-top:2px">Grid: X×Y items | Set Y=1 for single row</div>';
    h += '<div style="display:flex;gap:6px;justify-content:flex-end;margin-top:10px">';
    h += '<button onclick="document.getElementById(\'lvPlacePop\').remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
    h += '<button onclick="confirmPlaceLV(\'' + devType + '\')" style="padding:5px 14px;background:' + col + ';color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">' + (sysInfo?.icon || '▶') + ' Place</button>';
    h += '</div></div>';
    pop.innerHTML = h;
    document.body.appendChild(pop);
}
function confirmPlaceLV(devType) {
    var info = LV_DEVICE_DB[devType];
    if (!info)
        return;
    var placeQty = parseInt(document.getElementById('lvQtyX')?.value) || 1;
    var elev = document.getElementById('lvElev')?.value || '';
    var spacing = parseInt(document.getElementById('lvSpacing')?.value) || 3000;
    var placeQtyY = parseInt(document.getElementById('lvQtyY')?.value) || 1;
    var placeSpacingY = parseInt(document.getElementById('lvSpacingY')?.value) || spacing;
    var aboveCeiling = document.getElementById('lvAboveCeiling')?.checked || false;
    var coverageCode = document.getElementById('lvCoverageCode')?.value || 'IS';
    document.getElementById('lvPlacePop')?.remove();
    tool = { t: 'lv_device', s: devType, qty: placeQty, elev: elev, placeQty: placeQty, placeSpacing: spacing,
        placeQtyY: placeQtyY, placeSpacingY: placeSpacingY,
        _aboveCeiling: aboveCeiling, _coverageCode: coverageCode };
    var sysInfo = LV_SYSTEMS[info.cat];
    var _totalLV = placeQty * placeQtyY;
    var qtyMsg = _totalLV > 1 ? ' ×' + _totalLV + ' (' + placeQty + '×' + placeQtyY + ' grid, ' + spacing + 'mm)' : '×1';
    document.getElementById('cMode').textContent = (sysInfo?.icon || '\u25B6') + ' Click to place ' + info.name + ' ' + qtyMsg + ' \u2014 ESC cancel';
}
// ═══ LV CATEGORY PICKER POPUP ═══
function showLVPicker(category) {
    var existing = document.getElementById('lvPickerPop');
    if (existing)
        existing.remove();
    var pop = document.createElement('div');
    pop.id = 'lvPickerPop';
    pop.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #455A64;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:600px;max-width:800px;max-height:80vh;overflow-y:auto;';
    var sysInfo = LV_SYSTEMS[category];
    var col = sysInfo?.col || '#455A64';
    var h = '<div style="background:' + col + ';color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
    h += '<span style="font-weight:700;font-size:0.9rem">' + (sysInfo?.icon || '🔒') + ' ' + (sysInfo?.name || category) + ' — Device Library</span>';
    h += '<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700">✕</button></div>';
    h += '<div style="padding:4px 10px;background:rgba(0,0,0,0.05);font-size:0.6rem;color:#666">Standards: ' + (sysInfo?.standards || '—') + '</div>';
    h += '<div style="padding:10px">';
    var entries = Object.keys(LV_DEVICE_DB).filter(function (k) { return LV_DEVICE_DB[k].cat === category; });
    // Group by subcat
    var subcats = {};
    entries.forEach(function (k) { var sc = LV_DEVICE_DB[k].subcat || 'Other'; if (!subcats[sc])
        subcats[sc] = []; subcats[sc].push(k); });
    Object.keys(subcats).forEach(function (sc) {
        h += '<div style="font-weight:700;font-size:0.75rem;color:' + col + ';margin:8px 0 4px;border-bottom:1px solid #eee;padding-bottom:2px">' + sc + '</div>';
        h += '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:5px;margin-bottom:6px">';
        subcats[sc].forEach(function (k) {
            var dev = LV_DEVICE_DB[k];
            h += '<div onclick="document.getElementById(\'lvPickerPop\').remove();placeLVDevice(\'' + k + '\')" style="cursor:pointer;padding:6px;border:1px solid #eee;border-radius:5px;background:#fafafa;border-left:3px solid ' + col + '" onmouseover="this.style.background=\'#e8f0f8\'" onmouseout="this.style.background=\'#fafafa\'">';
            h += '<div style="font-weight:600;font-size:0.7rem">' + dev.sym + ' ' + dev.name + '</div>';
            h += '<div style="font-size:0.55rem;color:#888">' + dev.rating + ' | ' + dev.watts + 'W' + (dev.coverage ? ' | ' + dev.coverage + 'm²' : '') + '</div>';
            h += '</div>';
        });
        h += '</div>';
    });
    h += '<div style="margin-top:6px;font-size:0.55rem;color:#999;text-align:center">' + entries.length + ' devices | ' + sysInfo?.standards + '</div>';
    h += '</div>';
    pop.innerHTML = h;
    document.body.appendChild(pop);
}
// ═══ LV CONTEXT MENU FUNCTIONS ═══
function ctxCopyLVDevice() {
    hideCtx();
    var dev = window._ctxLVDevice;
    if (!dev)
        return;
    var info = LV_DEVICE_DB[dev.devType];
    tool = { t: 'revitCopy', source: dev, sourceType: 'lv', copyCount: 0 };
    document.getElementById('cMode').textContent = '\u{1F4CB} COPY: Click to place copies of ' + (info?.name || dev.devType) + ' \u2014 keep clicking | ESC=Stop';
}
function ctxMultiCopyLVDevice() {
    hideCtx();
    var dev = window._ctxLVDevice;
    if (!dev)
        return;
    var info = LV_DEVICE_DB[dev.devType];
    var existing = document.getElementById('lvMultiCopyPop');
    if (existing)
        existing.remove();
    var pop = document.createElement('div');
    pop.id = 'lvMultiCopyPop';
    var col = LV_SYSTEMS[info?.cat]?.col || '#455A64';
    pop.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid ' + col + ';border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:340px;';
    var h = '<div style="background:' + col + ';color:#fff;padding:10px 14px;border-radius:10px 10px 0 0"><span style="font-weight:700;font-size:0.85rem">📐 Multi-Copy: ' + info.name + '</span></div>';
    h += '<div style="padding:12px">';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Copies:</label><input id="lvMcQty" type="number" value="5" min="1" max="100" style="width:100%;padding:5px;font-size:0.8rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Direction:</label><select id="lvMcDir" style="width:100%;padding:5px;font-size:0.8rem;border:1px solid #ccc;border-radius:4px"><option value="right">→ Right</option><option value="down">↓ Down</option><option value="left">← Left</option><option value="up">↑ Up</option><option value="grid">⊞ Grid</option></select></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Spacing (mm):</label><input id="lvMcSpace" type="number" value="' + (info.coverage ? Math.round(Math.sqrt(info.coverage) * 1000) : '3000') + '" min="100" max="20000" step="100" style="width:100%;padding:5px;font-size:0.8rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div id="lvMcColDiv" style="display:none"><label style="font-size:0.7rem;font-weight:600">Columns:</label><input id="lvMcCols" type="number" value="4" min="1" max="20" style="width:100%;padding:5px;font-size:0.8rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '</div>';
    h += '<div style="display:flex;gap:6px;justify-content:flex-end"><button onclick="this.parentElement.parentElement.parentElement.remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
    h += '<button onclick="execLVMultiCopy()" style="padding:5px 14px;background:' + col + ';color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">📐 Create</button></div></div>';
    pop.innerHTML = h;
    document.body.appendChild(pop);
    document.getElementById('lvMcDir').addEventListener('change', function () {
        document.getElementById('lvMcColDiv').style.display = this.value === 'grid' ? 'block' : 'none';
    });
}
function execLVMultiCopy() {
    var dev = window._ctxLVDevice;
    if (!dev)
        return;
    svU();
    var info = LV_DEVICE_DB[dev.devType];
    var sysInfo = LV_SYSTEMS[info?.cat];
    var qty = parseInt(document.getElementById('lvMcQty').value) || 5;
    var dir = document.getElementById('lvMcDir').value;
    var spacing = (parseInt(document.getElementById('lvMcSpace').value) || 3000) * ppm / 1000;
    var cols = parseInt(document.getElementById('lvMcCols')?.value) || 4;
    for (var i = 0; i < qty; i++) {
        var dx = 0, dy = 0;
        if (dir === 'right')
            dx = spacing * (i + 1);
        else if (dir === 'left')
            dx = -spacing * (i + 1);
        else if (dir === 'down')
            dy = spacing * (i + 1);
        else if (dir === 'up')
            dy = -spacing * (i + 1);
        else if (dir === 'grid') {
            dx = spacing * ((i % cols) + 1);
            dy = spacing * Math.floor(i / cols);
        }
        var newD = { id: Date.now() + i, devType: dev.devType, cat: dev.cat, x: dev.x + dx, y: dev.y + dy,
            tag: (sysInfo?.abbr || 'LV') + '-' + String(lvIdCounter++).padStart(3, '0'),
            watts: dev.watts, elev: dev.elev, _angle: dev._angle || 0 };
        LV_DEVICES.push(newD);
    }
    document.getElementById('lvMultiCopyPop')?.remove();
    draw();
    document.getElementById('cMode').textContent = '📐 Created ' + qty + '× ' + info.name;
}
// ═══ POLAR ARRAY FOR LV DEVICES ═══
function ctxPolarArrayLVDevice() {
    hideCtx();
    var dev = window._ctxLVDev;
    if (!dev)
        return;
    var info = LV_DEVICE_DB[dev.devType] || { name: dev.devType };
    var existing = document.getElementById('polarArrayLVPop');
    if (existing)
        existing.remove();
    var pop = document.createElement('div');
    pop.id = 'polarArrayLVPop';
    pop.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #6A1B9A;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:360px;';
    var h = '<div style="background:linear-gradient(135deg,#6A1B9A,#8E24AA);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
    h += '<span style="font-weight:700;font-size:0.85rem">🔄 Polar Array LV: ' + info.name + '</span>';
    h += '<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-weight:700">✕</button></div>';
    h += '<div style="padding:14px">';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
    h += '<div><label style="font-size:0.7rem;font-weight:600;color:#6A1B9A">Total Items:</label>';
    h += '<input id="polLVCount" type="number" value="4" min="2" max="36" style="width:100%;padding:5px;border:2px solid #6A1B9A;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600;color:#E65100">Radius (mm):</label>';
    h += '<input id="polLVRadius" type="number" value="3000" min="200" max="20000" step="100" style="width:100%;padding:5px;border:2px solid #E65100;border-radius:4px"></div></div>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Start Angle (°):</label>';
    h += '<input id="polLVStart" type="number" value="0" min="0" max="360" step="15" style="width:100%;padding:5px;border:1px solid #999;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Sweep (°):</label>';
    h += '<select id="polLVSweep" style="width:100%;padding:5px;border:1px solid #999;border-radius:4px"><option value="360">360° Full</option><option value="180">180°</option><option value="90">90°</option></select></div></div>';
    h += '<div style="display:flex;gap:6px;justify-content:flex-end">';
    h += '<button onclick="this.parentElement.parentElement.parentElement.remove()" style="padding:6px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
    h += '<button onclick="execPolarArrayLV()" style="padding:6px 14px;background:#6A1B9A;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">🔄 Create</button>';
    h += '</div></div>';
    pop.innerHTML = h;
    document.body.appendChild(pop);
}
function execPolarArrayLV() {
    var dev = window._ctxLVDev;
    if (!dev)
        return;
    svU();
    var count = parseInt(document.getElementById('polLVCount').value) || 4;
    var radiusMM = parseInt(document.getElementById('polLVRadius').value) || 3000;
    var startDeg = parseInt(document.getElementById('polLVStart').value) || 0;
    var sweepDeg = parseInt(document.getElementById('polLVSweep').value) || 360;
    var radiusPx = radiusMM / 1000 * ppm;
    for (var i = 1; i < count; i++) {
        var angleDeg = startDeg + (sweepDeg >= 360 ? (i * sweepDeg / count) : (i * sweepDeg / (count - 1)));
        var angleRad = angleDeg * Math.PI / 180;
        var nx = dev.x + radiusPx * Math.cos(angleRad);
        var ny = dev.y - radiusPx * Math.sin(angleRad);
        LV_DEVICES.push({ id: Date.now() + i * 10, devType: dev.devType, x: nx, y: ny,
            tag: dev.devType.substring(0, 3).toUpperCase() + '-' + String(LV_DEVICES.length + 1).padStart(2, '0'),
            _angle: dev._angle || 0, sys: dev.sys, zone: dev.zone || '' });
    }
    draw();
    document.getElementById('cMode').textContent = '🔄 Polar array: ' + (count - 1) + ' LV copies created';
    document.getElementById('polarArrayLVPop')?.remove();
}
function ctxMoveLVDevice() {
    hideCtx();
    var dev = window._ctxLVDevice;
    if (!dev)
        return;
    tool = { t: 'moveLVDevice', device: dev };
    document.getElementById('cMode').textContent = '✥ Move ' + LV_DEVICE_DB[dev.devType]?.name + ' — Click new position';
}
function ctxDeleteLVDevice() {
    hideCtx();
    var dev = window._ctxLVDevice;
    if (!dev)
        return;
    svU();
    // Clear FAS loop address when device deleted
    if (dev._fasLoop) {
        dev._fasLoop = null;
        dev._fasAddr = null;
        dev._facpId = null;
    }
    if (dev._paAmpId) {
        dev._paAmpId = null;
        dev._paAmp = null;
    }
    var idx = LV_DEVICES.indexOf(dev);
    if (idx >= 0) {
        LV_DEVICES.splice(idx, 1);
        draw();
        document.getElementById('cMode').textContent = '🗑 Deleted ' + dev.tag;
    }
}
// Connect FAS device to nearest FACP
function ctxConnectLVToFACP() {
    hideCtx();
    var dev = window._ctxLVDevice;
    if (!dev)
        return;
    var facps = LV_DEVICES.filter(function (d) { return d.devType && d.devType.indexOf('FACP') >= 0; });
    if (facps.length === 0) {
        alert('No FACP panel found on drawing. Place an FACP first.');
        return;
    }
    // Find nearest FACP
    var bestFacp = null, bestDist = Infinity;
    facps.forEach(function (f) {
        var d = Math.sqrt((dev.x - f.x) ** 2 + (dev.y - f.y) ** 2);
        if (d < bestDist) {
            bestDist = d;
            bestFacp = f;
        }
    });
    if (!bestFacp)
        return;
    svU();
    // Assign to FACP — find next address in that FACP's loop
    var existingInLoop = LV_DEVICES.filter(function (d) { return d._facpId === bestFacp.id; });
    var maxAddr = 0;
    existingInLoop.forEach(function (d) { if (d._fasAddr > maxAddr)
        maxAddr = d._fasAddr; });
    dev._fasLoop = bestFacp.tag;
    dev._fasAddr = maxAddr + 1;
    dev._facpId = bestFacp.id;
    draw();
    document.getElementById('cMode').textContent = '🔗 ' + dev.tag + ' → ' + bestFacp.tag + ' | Address A' + (maxAddr + 1) + ' | Total: ' + (existingInLoop.length + 1) + ' devices';
}
// Connect PA speaker to nearest amplifier
function ctxConnectLVToAmp() {
    hideCtx();
    var dev = window._ctxLVDevice;
    if (!dev)
        return;
    var amps = LV_DEVICES.filter(function (d) {
        var inf = LV_DEVICE_DB[d.devType];
        return inf && inf.cat === 'PA' && (inf.subcat === 'Equipment' || d.devType === 'PA_RACK' || d.devType === 'PA_AMPLIFIER');
    });
    if (amps.length === 0) {
        alert('No PA Amplifier/Rack found. Place one from PA category.');
        return;
    }
    var bestAmp = null, bestDist = Infinity;
    amps.forEach(function (a) {
        var d = Math.sqrt((dev.x - a.x) ** 2 + (dev.y - a.y) ** 2);
        if (d < bestDist) {
            bestDist = d;
            bestAmp = a;
        }
    });
    if (!bestAmp)
        return;
    svU();
    dev._paAmp = bestAmp.tag;
    dev._paAmpId = bestAmp.id;
    var devInfo = LV_DEVICE_DB[dev.devType];
    var totalW = 0;
    LV_DEVICES.forEach(function (d) {
        if (d._paAmpId === bestAmp.id) {
            var inf = LV_DEVICE_DB[d.devType];
            totalW += (inf ? inf.watts : 6);
        }
    });
    totalW += (devInfo ? devInfo.watts : 6);
    draw();
    document.getElementById('cMode').textContent = '🔊 ' + dev.tag + ' → ' + bestAmp.tag + ' | Total load: ' + totalW + 'W';
}
// Edit LV device elevation
function ctxEditLVElev() {
    hideCtx();
    var dev = window._ctxLVDevice;
    if (!dev)
        return;
    var info = LV_DEVICE_DB[dev.devType];
    var currentElev = dev.elev || '0';
    var newElev = prompt('Edit Elevation for ' + dev.tag + ' (' + info.name + ')\nCurrent: ' + currentElev + '\n\nEnter elevation in mm (e.g., 2700 for ceiling, 1400 for MCP):\n"Ceiling" for ceiling mount', currentElev);
    if (newElev === null)
        return;
    svU();
    dev.elev = newElev;
    draw();
    document.getElementById('cMode').textContent = '📐 ' + dev.tag + ' elevation set to ' + newElev + (newElev === 'Ceiling' ? '' : ' mm');
}
// ═══ DRAW LV DEVICES ON CANVAS ═══
function drawLVDevices() {
    if (!LV_DEVICES || !LV_DEVICES.length)
        return;
    LV_DEVICES.forEach(function (dev) {
        if (_hiddenSets && _hiddenSets.lvDevices && _hiddenSets.lvDevices.has(dev.id))
            return;
        var info = LV_DEVICE_DB[dev.devType];
        if (!info)
            return;
        var sysInfo = LV_SYSTEMS[info.cat];
        var col = sysInfo?.col || '#455A64';
        cx.save();
        cx.translate(dev.x, dev.y);
        if (dev._angle)
            cx.rotate(dev._angle);
        // V9.23: World-coordinate sizing — mm2px with 3× visibility scale (matches DB/cable tray approach)
        var _lvVisScale = 3.0, _lvPxToMm = 5;
        var _msS = dev._msc && dev._mscScale ? dev._mscScale : 1;
        var pw = mm2px((info.plan?.w || 14) * _lvPxToMm) * _lvVisScale * _msS;
        var ph = mm2px((info.plan?.h || 14) * _lvPxToMm) * _lvVisScale * _msS;
        var hw = pw / 2;
        var hh = ph / 2;
        // Device body rendering based on type
        var isPanel = info.subcat === 'Panel' || info.subcat === 'Equipment';
        var isDetector = info.subcat === 'Detector';
        var isExtinguisher = info.cat === 'FE';
        var isMCP = info.subcat === 'MCP' || dev.devType.indexOf('MCP') >= 0;
        var isSounder = info.subcat === 'Sounder' || info.subcat === 'Strobe';
        var isSpeaker = info.cat === 'PA';
        var isCamera = info.cat === 'CCTV';
        var isAccess = info.cat === 'ACS';
        if (isPanel) {
            // ═══ REALISTIC PANEL PLAN VIEW — near-real dimensions, no text ═══
            var panelCol = col;
            // Scale up for realistic dimensions
            pw = Math.max(pw, 20 / zm);
            ph = Math.max(ph, 16 / zm);
            hw = pw / 2;
            hh = ph / 2;
            // Main enclosure — thick steel border
            cx.fillStyle = 'rgba(245,245,245,0.97)';
            cx.strokeStyle = '#1A1A1A';
            cx.lineWidth = 2.2 / zm;
            var cr = 2.5 / zm;
            cx.beginPath();
            cx.moveTo(-hw + cr, -hh);
            cx.lineTo(hw - cr, -hh);
            cx.arcTo(hw, -hh, hw, -hh + cr, cr);
            cx.lineTo(hw, hh - cr);
            cx.arcTo(hw, hh, hw - cr, hh, cr);
            cx.lineTo(-hw + cr, hh);
            cx.arcTo(-hw, hh, -hw, hh - cr, cr);
            cx.lineTo(-hw, -hh + cr);
            cx.arcTo(-hw, -hh, -hw + cr, -hh, cr);
            cx.closePath();
            cx.fill();
            cx.stroke();
            // Inner door recess
            var frm = 3 / zm;
            cx.strokeStyle = '#666';
            cx.lineWidth = 0.6 / zm;
            cx.strokeRect(-hw + frm, -hh + frm, pw - frm * 2, ph - frm * 2);
            // Door handle / keyhole (right side)
            cx.fillStyle = '#999';
            cx.fillRect(hw - frm - 1.5 / zm, -1.5 / zm, 1 / zm, 3 / zm);
            cx.fillStyle = '#666';
            cx.beginPath();
            cx.arc(hw - frm - 1 / zm, hh * 0.3, 0.8 / zm, 0, Math.PI * 2);
            cx.fill(); // keyhole
            // Cable entry knockouts — top & bottom circles
            cx.strokeStyle = '#aaa';
            cx.lineWidth = 0.3 / zm;
            var kSpacing = pw / (Math.max(3, Math.floor(pw * zm / 8)));
            for (var ki = 1; ki < Math.floor(pw * zm / 8); ki++) {
                var kx = -hw + ki * kSpacing;
                cx.beginPath();
                cx.arc(kx, -hh + 1.5 / zm, 0.8 / zm, 0, Math.PI * 2);
                cx.stroke(); // top
                cx.beginPath();
                cx.arc(kx, hh - 1.5 / zm, 0.8 / zm, 0, Math.PI * 2);
                cx.stroke(); // bottom
            }
            // Internal detail based on panel type
            var isFASPanel = info.cat === 'FAS' && (info.subcat === 'Panel');
            var isWLDPanel = info.cat === 'WLD';
            var isGASPanel = info.cat === 'GAS_SUP' && info.subcat === 'Panel';
            var isHSSDPanel = info.cat === 'HSSD' && (info.subcat === 'Detector' || info.subcat === 'Equipment');
            var isRODPanel = info.cat === 'RODENT' && info.subcat === 'Panel';
            var isMODPanel = info.cat === 'MOD_SUP';
            var isHSCPanel = info.cat === 'HSC' && info.subcat === 'Panel';
            if (isFASPanel) {
                // FACP — LCD display area + zone indicator LEDs + SLC terminals
                var dspW = pw * 0.5;
                var dspH = ph * 0.2;
                cx.fillStyle = 'rgba(0,0,0,0.08)';
                cx.fillRect(-dspW / 2, -hh + frm * 2, dspW, dspH); // LCD
                cx.strokeStyle = '#333';
                cx.lineWidth = 0.5 / zm;
                cx.strokeRect(-dspW / 2, -hh + frm * 2, dspW, dspH);
                // Zone LED row
                cx.fillStyle = panelCol;
                var nLeds = Math.min(8, Math.floor(pw * zm / 5));
                for (var li = 0; li < nLeds; li++) {
                    cx.beginPath();
                    cx.arc(-hw + frm * 3 + li * (pw - frm * 6) / (nLeds - 1 || 1), -hh + frm * 2 + dspH + 3 / zm, 0.7 / zm, 0, Math.PI * 2);
                    cx.fill();
                }
                // DIN rail slots (terminal block area)
                cx.strokeStyle = '#bbb';
                cx.lineWidth = 0.4 / zm;
                for (var di = 0; di < 3; di++) {
                    var dy = hh * 0.1 + di * (ph * 0.15);
                    cx.beginPath();
                    cx.moveTo(-hw + frm * 2, dy);
                    cx.lineTo(hw - frm * 2, dy);
                    cx.stroke();
                }
                // Battery compartment area (bottom)
                cx.fillStyle = 'rgba(0,0,0,0.03)';
                cx.fillRect(-hw + frm, hh - ph * 0.2, pw - frm * 2, ph * 0.2 - frm);
                cx.strokeStyle = '#ccc';
                cx.lineWidth = 0.3 / zm;
                cx.strokeRect(-hw + frm, hh - ph * 0.2, pw - frm * 2, ph * 0.2 - frm);
            }
            else if (isGASPanel) {
                // Gas Release Panel — zone A/B indicators + abort/release buttons + timer display
                var gspW = pw * 0.45;
                var gspH = ph * 0.15;
                cx.fillStyle = 'rgba(0,0,0,0.06)';
                cx.fillRect(-gspW / 2, -hh + frm * 2, gspW, gspH);
                cx.strokeStyle = '#333';
                cx.lineWidth = 0.4 / zm;
                cx.strokeRect(-gspW / 2, -hh + frm * 2, gspW, gspH);
                // Zone A + Zone B LED pairs
                cx.fillStyle = '#F44336';
                cx.beginPath();
                cx.arc(-hw * 0.3, 0, 1.2 / zm, 0, Math.PI * 2);
                cx.fill(); // Zone A
                cx.fillStyle = '#FF9800';
                cx.beginPath();
                cx.arc(hw * 0.3, 0, 1.2 / zm, 0, Math.PI * 2);
                cx.fill(); // Zone B
                // Abort button (yellow square)
                cx.fillStyle = 'rgba(255,235,59,0.4)';
                cx.strokeStyle = '#F9A825';
                cx.lineWidth = 0.6 / zm;
                cx.fillRect(-hw * 0.25, hh * 0.3, 4 / zm, 4 / zm);
                cx.strokeRect(-hw * 0.25, hh * 0.3, 4 / zm, 4 / zm);
                // Release button (red square)
                cx.fillStyle = 'rgba(244,67,54,0.3)';
                cx.strokeStyle = '#C62828';
                cx.fillRect(hw * 0.1, hh * 0.3, 4 / zm, 4 / zm);
                cx.strokeRect(hw * 0.1, hh * 0.3, 4 / zm, 4 / zm);
            }
            else if (isWLDPanel) {
                // WLD Panel — zone status LEDs + relay indicators
                cx.strokeStyle = '#00838F';
                cx.lineWidth = 0.5 / zm;
                var wLedN = Math.min(8, Math.floor(pw * zm / 5));
                for (var wli = 0; wli < wLedN; wli++) {
                    cx.fillStyle = wli % 2 === 0 ? '#4CAF50' : '#00838F';
                    cx.beginPath();
                    cx.arc(-hw + frm * 3 + wli * (pw - frm * 6) / (wLedN - 1 || 1), -hh * 0.3, 0.8 / zm, 0, Math.PI * 2);
                    cx.fill();
                }
                // Terminal strip at bottom
                cx.strokeStyle = '#999';
                cx.lineWidth = 0.3 / zm;
                cx.beginPath();
                cx.moveTo(-hw + frm * 2, hh * 0.5);
                cx.lineTo(hw - frm * 2, hh * 0.5);
                cx.stroke();
                for (var ti = 0; ti < 6; ti++) {
                    cx.fillStyle = '#ddd';
                    cx.fillRect(-hw + frm * 3 + ti * (pw - frm * 6) / 5, hh * 0.5 - 0.5 / zm, 1 / zm, 1 / zm);
                }
            }
            else if (isHSSDPanel || isHSCPanel) {
                // VESDA/HSC Panel — display + pipe ports + sampling indicators
                var vdspW = pw * 0.4;
                var vdspH = ph * 0.2;
                cx.fillStyle = 'rgba(198,40,40,0.06)';
                cx.fillRect(-vdspW / 2, -hh + frm * 2, vdspW, vdspH);
                cx.strokeStyle = isHSCPanel ? '#FF6D00' : '#C62828';
                cx.lineWidth = 0.4 / zm;
                cx.strokeRect(-vdspW / 2, -hh + frm * 2, vdspW, vdspH);
                // Sampling pipe ports (circles on one side)
                for (var sp = 0; sp < 4; sp++) {
                    cx.beginPath();
                    cx.arc(-hw + 1.5 / zm, -hh * 0.3 + sp * 3 / zm, 0.6 / zm, 0, Math.PI * 2);
                    cx.strokeStyle = isHSCPanel ? '#FF6D00' : '#C62828';
                    cx.lineWidth = 0.4 / zm;
                    cx.stroke();
                }
                // Status bar
                cx.fillStyle = isHSCPanel ? 'rgba(255,109,0,0.2)' : 'rgba(76,175,80,0.3)';
                cx.fillRect(-hw + frm, hh * 0.3, pw - frm * 2, 2 / zm);
            }
            else if (isRODPanel) {
                // Rodent Controller — zone LEDs + emitter indicators
                cx.strokeStyle = '#795548';
                cx.lineWidth = 0.4 / zm;
                var rLedN = Math.min(6, Math.floor(pw * zm / 5));
                for (var rli = 0; rli < rLedN; rli++) {
                    cx.fillStyle = '#8BC34A';
                    cx.beginPath();
                    cx.arc(-hw + frm * 3 + rli * (pw - frm * 6) / (rLedN - 1 || 1), -hh * 0.2, 0.7 / zm, 0, Math.PI * 2);
                    cx.fill();
                }
                cx.fillStyle = 'rgba(121,85,72,0.06)';
                cx.fillRect(-hw + frm, hh * 0.2, pw - frm * 2, ph * 0.3);
            }
            else {
                // Generic equipment — DIN rail + terminal representation
                cx.strokeStyle = '#bbb';
                cx.lineWidth = 0.3 / zm;
                for (var gdi = 0; gdi < 2; gdi++) {
                    var gdy = -hh * 0.2 + gdi * (ph * 0.25);
                    cx.beginPath();
                    cx.moveTo(-hw + frm * 2, gdy);
                    cx.lineTo(hw - frm * 2, gdy);
                    cx.stroke();
                }
            }
            // Color-coded strip at top (system identifier — visual only, no text)
            cx.fillStyle = panelCol;
            cx.fillRect(-hw + frm, -hh + frm, pw - frm * 2, 1.5 / zm);
            // Status LED (green power indicator)
            cx.beginPath();
            cx.arc(hw - frm - 1.5 / zm, -hh + frm + 3 / zm, 1 / zm, 0, Math.PI * 2);
            cx.fillStyle = '#4CAF50';
            cx.fill();
        }
        else if (isDetector) {
            // ═══ REALISTIC DETECTOR RENDERING — Morley/Edwards inspired ═══
            var dr = Math.max(pw, ph) / 2;
            var _isHeatDet = dev.devType.indexOf('HD') >= 0 || dev.devType.indexOf('HEAT') >= 0 || (info.name && info.name.indexOf('Heat') >= 0);
            var _isMultiDet = dev.devType.indexOf('MULTI') >= 0 || (info.name && info.name.indexOf('Multi') >= 0);
            var _isBeamDet = dev.devType.indexOf('BD') >= 0 || dev.devType.indexOf('BEAM') >= 0;
            var _isLinearDet = dev.devType.indexOf('LINEAR') >= 0;
            if (_isBeamDet) {
                // Beam detector — rectangular body with lens
                cx.fillStyle = 'rgba(200,200,200,0.9)';
                cx.strokeStyle = col;
                cx.lineWidth = 2 / zm;
                cx.fillRect(-hw, -hh, pw, ph);
                cx.strokeRect(-hw, -hh, pw, ph);
                // Lens circle
                cx.beginPath();
                cx.arc(0, 0, Math.min(hw, hh) * 0.6, 0, Math.PI * 2);
                cx.fillStyle = 'rgba(33,33,33,0.3)';
                cx.fill();
                cx.strokeStyle = col;
                cx.lineWidth = lwMed();
                cx.stroke();
                // IR beam indicator
                cx.strokeStyle = 'rgba(213,0,0,0.3)';
                cx.lineWidth = lwThin();
                cx.setLineDash([3 / zm, 2 / zm]);
                cx.beginPath();
                cx.moveTo(hw, 0);
                cx.lineTo(hw + dr, 0);
                cx.stroke();
                cx.setLineDash([]);
            }
            else if (_isLinearDet) {
                // Linear heat detection cable — dashed line with nodes
                cx.strokeStyle = col;
                cx.lineWidth = 2 / zm;
                cx.setLineDash([3 / zm, 2 / zm]);
                cx.beginPath();
                cx.moveTo(-hw, 0);
                cx.lineTo(hw, 0);
                cx.stroke();
                cx.setLineDash([]);
                cx.fillStyle = col;
                cx.beginPath();
                cx.arc(0, 0, 2 / zm, 0, Math.PI * 2);
                cx.fill();
            }
            else if (_isHeatDet) {
                // ═══ HEAT DETECTOR — Edwards/Morley style: round with thermistor pattern ═══
                // Outer body — slightly off-white with warm tint
                cx.beginPath();
                cx.arc(0, 0, dr, 0, Math.PI * 2);
                cx.fillStyle = 'rgba(255,248,240,0.97)';
                cx.fill();
                cx.strokeStyle = col;
                cx.lineWidth = 2.2 / zm;
                cx.stroke();
                // Outer rim ring (raised edge detail)
                cx.beginPath();
                cx.arc(0, 0, dr * 0.92, 0, Math.PI * 2);
                cx.strokeStyle = 'rgba(0,0,0,0.08)';
                cx.lineWidth = 0.8 / zm;
                cx.stroke();
                // Inner sensor ring
                cx.beginPath();
                cx.arc(0, 0, dr * 0.55, 0, Math.PI * 2);
                cx.strokeStyle = col + '66';
                cx.lineWidth = 1.5 / zm;
                cx.stroke();
                // Thermistor element — diamond/star pattern in center
                cx.fillStyle = col + '44';
                cx.beginPath();
                cx.moveTo(0, -dr * 0.35);
                cx.lineTo(dr * 0.12, 0);
                cx.lineTo(0, dr * 0.35);
                cx.lineTo(-dr * 0.12, 0);
                cx.closePath();
                cx.fill();
                cx.beginPath();
                cx.moveTo(-dr * 0.35, 0);
                cx.lineTo(0, dr * 0.12);
                cx.lineTo(dr * 0.35, 0);
                cx.lineTo(0, -dr * 0.12);
                cx.closePath();
                cx.fill();
                // Center LED — amber for heat
                cx.beginPath();
                cx.arc(0, 0, dr * 0.15, 0, Math.PI * 2);
                cx.fillStyle = '#FF8F00';
                cx.fill();
                cx.strokeStyle = 'rgba(0,0,0,0.15)';
                cx.lineWidth = 0.5 / zm;
                cx.stroke();
                // 'H' marker (small, subtle)
                cx.fillStyle = col + '55';
                cx.font = 'bold ' + 3 / zm + 'px sans-serif';
                cx.textAlign = 'center';
                cx.textBaseline = 'middle';
                cx.fillText('H', 0, dr * 0.75);
            }
            else if (_isMultiDet) {
                // ═══ MULTI-CRITERIA DETECTOR — Edwards SIGA-IPHS style: triple-sensor round ═══
                // Outer body
                cx.beginPath();
                cx.arc(0, 0, dr, 0, Math.PI * 2);
                cx.fillStyle = 'rgba(250,250,255,0.97)';
                cx.fill();
                cx.strokeStyle = col;
                cx.lineWidth = 2.2 / zm;
                cx.stroke();
                // Outer rim
                cx.beginPath();
                cx.arc(0, 0, dr * 0.92, 0, Math.PI * 2);
                cx.strokeStyle = 'rgba(0,0,0,0.08)';
                cx.lineWidth = 0.8 / zm;
                cx.stroke();
                // Three sensor chambers in a triangular layout (photo + heat + CO)
                var _mcR = dr * 0.22;
                var _mcDist = dr * 0.45;
                var _mcAngles = [-Math.PI / 2, Math.PI / 6, 5 * Math.PI / 6];
                var _mcCols = ['rgba(33,150,243,0.25)', 'rgba(255,143,0,0.25)', 'rgba(76,175,80,0.25)'];
                var _mcStroke = ['#2196F3', '#FF8F00', '#4CAF50'];
                for (var _mci = 0; _mci < 3; _mci++) {
                    var _mcx = Math.cos(_mcAngles[_mci]) * _mcDist;
                    var _mcy = Math.sin(_mcAngles[_mci]) * _mcDist;
                    cx.beginPath();
                    cx.arc(_mcx, _mcy, _mcR, 0, Math.PI * 2);
                    cx.fillStyle = _mcCols[_mci];
                    cx.fill();
                    cx.strokeStyle = _mcStroke[_mci];
                    cx.lineWidth = 0.8 / zm;
                    cx.stroke();
                }
                // Connecting lines between chambers
                cx.strokeStyle = 'rgba(0,0,0,0.06)';
                cx.lineWidth = 0.6 / zm;
                for (var _mcj = 0; _mcj < 3; _mcj++) {
                    var _mcx1 = Math.cos(_mcAngles[_mcj]) * _mcDist;
                    var _mcy1 = Math.sin(_mcAngles[_mcj]) * _mcDist;
                    var _mcx2 = Math.cos(_mcAngles[(_mcj + 1) % 3]) * _mcDist;
                    var _mcy2 = Math.sin(_mcAngles[(_mcj + 1) % 3]) * _mcDist;
                    cx.beginPath();
                    cx.moveTo(_mcx1, _mcy1);
                    cx.lineTo(_mcx2, _mcy2);
                    cx.stroke();
                }
                // Center LED — bicolor (red/green)
                cx.beginPath();
                cx.arc(0, 0, dr * 0.15, 0, Math.PI * 2);
                cx.fillStyle = '#F44336';
                cx.fill();
                cx.beginPath();
                cx.arc(0, 0, dr * 0.08, 0, Math.PI * 2);
                cx.fillStyle = '#4CAF50';
                cx.fill();
                // 'M' marker
                cx.fillStyle = col + '55';
                cx.font = 'bold ' + 3 / zm + 'px sans-serif';
                cx.textAlign = 'center';
                cx.textBaseline = 'middle';
                cx.fillText('M', 0, dr * 0.78);
            }
            else {
                // ═══ SMOKE DETECTOR — Morley/Edwards style: round with chamber mesh pattern ═══
                // Outer body — crisp white
                cx.beginPath();
                cx.arc(0, 0, dr, 0, Math.PI * 2);
                cx.fillStyle = 'rgba(255,255,255,0.97)';
                cx.fill();
                cx.strokeStyle = col;
                cx.lineWidth = 2.2 / zm;
                cx.stroke();
                // Outer rim ring (raised edge detail)
                cx.beginPath();
                cx.arc(0, 0, dr * 0.92, 0, Math.PI * 2);
                cx.strokeStyle = 'rgba(0,0,0,0.08)';
                cx.lineWidth = 0.8 / zm;
                cx.stroke();
                // Smoke chamber mesh — radial slots (Morley-style ventilation grille)
                cx.strokeStyle = 'rgba(0,0,0,0.10)';
                cx.lineWidth = lwThin();
                for (var si = 0; si < 12; si++) {
                    var sa = si * Math.PI / 6;
                    cx.beginPath();
                    cx.moveTo(Math.cos(sa) * dr * 0.38, Math.sin(sa) * dr * 0.38);
                    cx.lineTo(Math.cos(sa) * dr * 0.62, Math.sin(sa) * dr * 0.62);
                    cx.stroke();
                }
                // Inner smoke chamber ring
                cx.beginPath();
                cx.arc(0, 0, dr * 0.62, 0, Math.PI * 2);
                cx.strokeStyle = col + '44';
                cx.lineWidth = 1 / zm;
                cx.stroke();
                cx.beginPath();
                cx.arc(0, 0, dr * 0.38, 0, Math.PI * 2);
                cx.strokeStyle = col + '33';
                cx.lineWidth = 0.8 / zm;
                cx.stroke();
                // Center LED — red
                cx.beginPath();
                cx.arc(0, 0, dr * 0.15, 0, Math.PI * 2);
                cx.fillStyle = '#F44336';
                cx.fill();
                cx.strokeStyle = 'rgba(0,0,0,0.15)';
                cx.lineWidth = 0.5 / zm;
                cx.stroke();
                // 'S' marker (small, subtle)
                cx.fillStyle = col + '55';
                cx.font = 'bold ' + 3 / zm + 'px sans-serif';
                cx.textAlign = 'center';
                cx.textBaseline = 'middle';
                cx.fillText('S', 0, dr * 0.78);
            }
        }
        else if (isMCP) {
            // Manual Call Point — red square with break glass
            cx.fillStyle = 'rgba(244,67,54,0.15)';
            cx.strokeStyle = '#F44336';
            cx.lineWidth = 2.5 / zm;
            cx.fillRect(-hw, -hh, pw, ph);
            cx.strokeRect(-hw, -hh, pw, ph);
            // Inner frame
            cx.strokeStyle = '#F44336';
            cx.lineWidth = 1 / zm;
            cx.strokeRect(-hw + 2 / zm, -hh + 2 / zm, pw - 4 / zm, ph - 4 / zm);
            // Break glass cross
            cx.strokeStyle = '#F44336';
            cx.lineWidth = 1.5 / zm;
            cx.beginPath();
            cx.moveTo(-hw * 0.4, -hh * 0.4);
            cx.lineTo(hw * 0.4, hh * 0.4);
            cx.stroke();
            cx.beginPath();
            cx.moveTo(hw * 0.4, -hh * 0.4);
            cx.lineTo(-hw * 0.4, hh * 0.4);
            cx.stroke();
        }
        else if (isSounder) {
            // Sounder/strobe — circle with wave pattern
            var sr = Math.max(pw, ph) / 2;
            cx.beginPath();
            cx.arc(0, 0, sr, 0, Math.PI * 2);
            cx.fillStyle = 'rgba(244,67,54,0.1)';
            cx.fill();
            cx.strokeStyle = col;
            cx.lineWidth = 2 / zm;
            cx.stroke();
            // Sound waves
            cx.strokeStyle = col + '88';
            cx.lineWidth = 1 / zm;
            for (var sw = 1; sw <= 3; sw++) {
                cx.beginPath();
                cx.arc(0, 0, sr * (0.3 + sw * 0.2), -Math.PI / 3, Math.PI / 3);
                cx.stroke();
            }
        }
        else if (isSpeaker) {
            // PA Speaker — rectangle with speaker cone
            cx.fillStyle = 'rgba(255,255,255,0.9)';
            cx.strokeStyle = col;
            cx.lineWidth = 2 / zm;
            cx.fillRect(-hw, -hh, pw, ph);
            cx.strokeRect(-hw, -hh, pw, ph);
            // Speaker cone circle
            cx.beginPath();
            cx.arc(0, 0, Math.min(hw, hh) * 0.6, 0, Math.PI * 2);
            cx.strokeStyle = col;
            cx.lineWidth = lwMed();
            cx.stroke();
            cx.beginPath();
            cx.arc(0, 0, Math.min(hw, hh) * 0.25, 0, Math.PI * 2);
            cx.fillStyle = col + '44';
            cx.fill();
            cx.strokeStyle = col;
            cx.lineWidth = 1 / zm;
            cx.stroke();
        }
        else if (isCamera) {
            // CCTV — rectangle body with lens circle
            cx.fillStyle = 'rgba(100,100,100,0.15)';
            cx.strokeStyle = col;
            cx.lineWidth = 2 / zm;
            cx.fillRect(-hw, -hh, pw * 0.7, ph);
            cx.strokeRect(-hw, -hh, pw * 0.7, ph);
            // Lens
            cx.beginPath();
            cx.arc(hw * 0.3, 0, hh * 0.5, 0, Math.PI * 2);
            cx.fillStyle = 'rgba(0,0,0,0.2)';
            cx.fill();
            cx.strokeStyle = col;
            cx.lineWidth = lwMed();
            cx.stroke();
            // Inner lens
            cx.beginPath();
            cx.arc(hw * 0.3, 0, hh * 0.2, 0, Math.PI * 2);
            cx.fillStyle = '#1E88E5';
            cx.fill();
            // Mount bracket
            cx.strokeStyle = col;
            cx.lineWidth = lwMed();
            cx.beginPath();
            cx.moveTo(-hw, 0);
            cx.lineTo(-hw - 3 / zm, 0);
            cx.stroke();
        }
        else if (isAccess) {
            // Access reader — rectangle with card icon
            cx.fillStyle = 'rgba(255,255,255,0.9)';
            cx.strokeStyle = col;
            cx.lineWidth = 2 / zm;
            var acr = 2 / zm;
            cx.beginPath();
            cx.moveTo(-hw + acr, -hh);
            cx.lineTo(hw - acr, -hh);
            cx.arcTo(hw, -hh, hw, -hh + acr, acr);
            cx.lineTo(hw, hh - acr);
            cx.arcTo(hw, hh, hw - acr, hh, acr);
            cx.lineTo(-hw + acr, hh);
            cx.arcTo(-hw, hh, -hw, hh - acr, acr);
            cx.lineTo(-hw, -hh + acr);
            cx.arcTo(-hw, -hh, -hw + acr, -hh, acr);
            cx.closePath();
            cx.fill();
            cx.stroke();
            // Card slot
            cx.fillStyle = col + '22';
            cx.fillRect(-hw * 0.5, -hh * 0.3, pw * 0.5, ph * 0.3);
            cx.strokeStyle = col + '66';
            cx.lineWidth = 1 / zm;
            cx.strokeRect(-hw * 0.5, -hh * 0.3, pw * 0.5, ph * 0.3);
            // LED
            cx.beginPath();
            cx.arc(0, hh * 0.5, 1.5 / zm, 0, Math.PI * 2);
            cx.fillStyle = '#4CAF50';
            cx.fill();
        }
        else if (isExtinguisher) {
            // Fire extinguisher — cylinder shape
            cx.fillStyle = 'rgba(230,81,0,0.12)';
            cx.strokeStyle = '#E65100';
            cx.lineWidth = 2 / zm;
            cx.beginPath();
            cx.moveTo(-hw * 0.7, -hh);
            cx.lineTo(hw * 0.7, -hh);
            cx.quadraticCurveTo(hw, -hh, hw, -hh + hh * 0.2);
            cx.lineTo(hw, hh - hh * 0.2);
            cx.quadraticCurveTo(hw, hh, hw * 0.7, hh);
            cx.lineTo(-hw * 0.7, hh);
            cx.quadraticCurveTo(-hw, hh, -hw, hh - hh * 0.2);
            cx.lineTo(-hw, -hh + hh * 0.2);
            cx.quadraticCurveTo(-hw, -hh, -hw * 0.7, -hh);
            cx.closePath();
            cx.fill();
            cx.stroke();
            // Handle
            cx.strokeStyle = '#E65100';
            cx.lineWidth = 1.5 / zm;
            cx.beginPath();
            cx.moveTo(-hw * 0.3, -hh - 2 / zm);
            cx.lineTo(hw * 0.3, -hh - 2 / zm);
            cx.stroke();
        }
        else if (info.cat === 'GAS_SUP') {
            // Gas Suppression — cylinder/nozzle rendering
            var isCyl = dev.devType.indexOf('CYL') >= 0;
            var isNozzle = dev.devType.indexOf('NOZZLE') >= 0;
            if (isCyl) {
                cx.fillStyle = 'rgba(173,20,87,0.12)';
                cx.strokeStyle = '#AD1457';
                cx.lineWidth = 2 / zm;
                cx.beginPath();
                cx.moveTo(-hw * 0.6, -hh);
                cx.lineTo(hw * 0.6, -hh);
                cx.quadraticCurveTo(hw, -hh, hw, -hh + hh * 0.15);
                cx.lineTo(hw, hh - hh * 0.1);
                cx.quadraticCurveTo(hw, hh, hw * 0.6, hh);
                cx.lineTo(-hw * 0.6, hh);
                cx.quadraticCurveTo(-hw, hh, -hw, hh - hh * 0.1);
                cx.lineTo(-hw, -hh + hh * 0.15);
                cx.quadraticCurveTo(-hw, -hh, -hw * 0.6, -hh);
                cx.closePath();
                cx.fill();
                cx.stroke();
                cx.fillStyle = '#AD1457';
                cx.fillRect(-hw * 0.2, -hh - 3 / zm, pw * 0.2, 3 / zm);
                cx.beginPath();
                cx.arc(0, -hh * 0.3, 2.5 / zm, 0, Math.PI * 2);
                cx.fillStyle = '#fff';
                cx.fill();
                cx.strokeStyle = '#AD1457';
                cx.lineWidth = lwMed();
                cx.stroke();
            }
            else if (isNozzle) {
                cx.fillStyle = 'rgba(173,20,87,0.15)';
                cx.strokeStyle = '#AD1457';
                cx.lineWidth = 2 / zm;
                cx.beginPath();
                cx.moveTo(-hw * 0.8, 0);
                cx.lineTo(0, -hh);
                cx.lineTo(hw * 0.8, 0);
                cx.lineTo(hw * 0.5, hh * 0.3);
                cx.lineTo(-hw * 0.5, hh * 0.3);
                cx.closePath();
                cx.fill();
                cx.stroke();
                cx.strokeStyle = 'rgba(173,20,87,0.3)';
                cx.lineWidth = lwThin();
                cx.setLineDash([2 / zm, 2 / zm]);
                for (var ni = -2; ni <= 2; ni++) {
                    cx.beginPath();
                    cx.moveTo(ni * hw * 0.3, hh * 0.3);
                    cx.lineTo(ni * hw * 0.5, hh);
                    cx.stroke();
                }
                cx.setLineDash([]);
            }
            else {
                cx.fillStyle = 'rgba(173,20,87,0.08)';
                cx.strokeStyle = '#AD1457';
                cx.lineWidth = 1.8 / zm;
                var _gr2 = 2 / zm;
                cx.beginPath();
                cx.moveTo(-hw + _gr2, -hh);
                cx.lineTo(hw - _gr2, -hh);
                cx.arcTo(hw, -hh, hw, -hh + _gr2, _gr2);
                cx.lineTo(hw, hh - _gr2);
                cx.arcTo(hw, hh, hw - _gr2, hh, _gr2);
                cx.lineTo(-hw + _gr2, hh);
                cx.arcTo(-hw, hh, -hw, hh - _gr2, _gr2);
                cx.lineTo(-hw, -hh + _gr2);
                cx.arcTo(-hw, -hh, -hw + _gr2, -hh, _gr2);
                cx.closePath();
                cx.fill();
                cx.stroke();
            }
        }
        else if (info.cat === 'HSSD') {
            // HSSD/VESDA — aspirating detector
            var isUnit = dev.devType.indexOf('UNIT') >= 0;
            if (isUnit) {
                cx.fillStyle = 'rgba(198,40,40,0.1)';
                cx.strokeStyle = '#C62828';
                cx.lineWidth = 2 / zm;
                var _hr2 = 2 / zm;
                cx.beginPath();
                cx.moveTo(-hw + _hr2, -hh);
                cx.lineTo(hw - _hr2, -hh);
                cx.arcTo(hw, -hh, hw, -hh + _hr2, _hr2);
                cx.lineTo(hw, hh - _hr2);
                cx.arcTo(hw, hh, hw - _hr2, hh, _hr2);
                cx.lineTo(-hw + _hr2, hh);
                cx.arcTo(-hw, hh, -hw, hh - _hr2, _hr2);
                cx.lineTo(-hw, -hh + _hr2);
                cx.arcTo(-hw, -hh, -hw + _hr2, -hh, _hr2);
                cx.closePath();
                cx.fill();
                cx.stroke();
                cx.fillStyle = '#C62828';
                for (var hi = -1; hi <= 1; hi++) {
                    cx.beginPath();
                    cx.arc(hi * hw * 0.5, 0, 1.5 / zm, 0, Math.PI * 2);
                    cx.fill();
                }
                cx.fillStyle = '#4CAF50';
                cx.fillRect(-hw + 2 / zm, -hh + 2 / zm, pw - 4 / zm, 2 / zm);
            }
            else {
                cx.strokeStyle = '#C62828';
                cx.lineWidth = 1.5 / zm;
                cx.setLineDash([3 / zm, 2 / zm]);
                cx.beginPath();
                cx.moveTo(-hw, 0);
                cx.lineTo(hw, 0);
                cx.stroke();
                cx.setLineDash([]);
                cx.fillStyle = '#C62828';
                cx.beginPath();
                cx.arc(0, 0, 2 / zm, 0, Math.PI * 2);
                cx.fill();
            }
        }
        else {
            // Generic rectangle with rounded corners and symbol
            cx.fillStyle = 'rgba(255,255,255,0.9)';
            cx.strokeStyle = col;
            cx.lineWidth = 1.8 / zm;
            var gcr = 2 / zm;
            cx.beginPath();
            cx.moveTo(-hw + gcr, -hh);
            cx.lineTo(hw - gcr, -hh);
            cx.arcTo(hw, -hh, hw, -hh + gcr, gcr);
            cx.lineTo(hw, hh - gcr);
            cx.arcTo(hw, hh, hw - gcr, hh, gcr);
            cx.lineTo(-hw + gcr, hh);
            cx.arcTo(-hw, hh, -hw, hh - gcr, gcr);
            cx.lineTo(-hw, -hh + gcr);
            cx.arcTo(-hw, -hh, -hw + gcr, -hh, gcr);
            cx.closePath();
            cx.fill();
            cx.stroke();
        }
        // ═══ DETECTOR COVERAGE CIRCLES (NFPA 72 / IS 2189 / NBC 2016) ═══
        if (isDetector && info.cat === 'FAS') {
            // Coverage area per code: Smoke=60m²(IS2189)/81m²(NFPA), Heat=40m²(IS)/50m²(NFPA)
            var _isHeat = dev.devType.indexOf('HD') >= 0 || dev.devType.indexOf('HEAT') >= 0 || info.name.indexOf('Heat') >= 0;
            var _isBeam = dev.devType.indexOf('BD') >= 0 || dev.devType.indexOf('BEAM') >= 0;
            var _isLinear = dev.devType.indexOf('LINEAR') >= 0;
            var _detCov = _isHeat ? 40 : _isBeam ? 1600 : _isLinear ? 0 : 60; // m² per IS 2189
            if (dev._coverageCode === 'NFPA')
                _detCov = _isHeat ? 50 : _isBeam ? 2500 : _isLinear ? 0 : 81;
            if (dev._coverageCode === 'EN')
                _detCov = _isHeat ? 36 : _isBeam ? 1600 : _isLinear ? 0 : 60;
            if (dev._customCoverage)
                _detCov = dev._customCoverage;
            if (_detCov > 0) {
                var _detR = Math.sqrt(_detCov / Math.PI) * ppm / 1000;
                var _detCol = _isHeat ? '#FF6F00' : '#1565C0';
                cx.strokeStyle = _detCol;
                cx.lineWidth = 1 / zm;
                cx.setLineDash([3 / zm, 3 / zm]);
                cx.globalAlpha = 0.3;
                cx.beginPath();
                cx.arc(0, 0, _detR, 0, Math.PI * 2);
                cx.stroke();
                cx.fillStyle = _detCol;
                cx.globalAlpha = 0.03;
                cx.beginPath();
                cx.arc(0, 0, _detR, 0, Math.PI * 2);
                cx.fill();
                cx.globalAlpha = 1;
                cx.setLineDash([]);
            }
            // ABOVE CEILING INDICATOR — dashed triangle above device for plenum/above-FC smoke
            if (dev._aboveCeiling || dev.devType.indexOf('PLENUM') >= 0 || dev._location === 'above_fc') {
                cx.strokeStyle = '#9C27B0';
                cx.lineWidth = 1.5 / zm;
                cx.setLineDash([2 / zm, 2 / zm]);
                var _acR = Math.max(pw, ph) / 2 + 4 / zm;
                cx.beginPath();
                cx.moveTo(0, -_acR - 6 / zm);
                cx.lineTo(-_acR * 0.5, -_acR);
                cx.lineTo(_acR * 0.5, -_acR);
                cx.closePath();
                cx.stroke();
                cx.setLineDash([]);
            }
        }
        // ── TAG ID — small text below LV device (draggable offset) ──
        if (dev.tag) {
            if (dev._angle) {
                cx.rotate(-dev._angle);
            }
            var _lvLox = dev._labelOx || 0, _lvLoy = dev._labelOy || 0;
            var _tagFs = 3.5 / zm;
            cx.font = 'bold ' + _tagFs + 'px "JetBrains Mono"';
            cx.textAlign = 'center';
            cx.textBaseline = 'top';
            cx.fillStyle = 'rgba(0,0,0,0.55)';
            cx.fillText(dev.tag, _lvLox, hh + 2 / zm + _lvLoy);
            // Leader line when label is offset
            if (Math.abs(_lvLox) > 0.5 / zm || Math.abs(_lvLoy) > 0.5 / zm) {
                cx.strokeStyle = 'rgba(0,0,0,0.25)';
                cx.lineWidth = 0.5 / zm;
                cx.setLineDash([2 / zm, 1.5 / zm]);
                cx.beginPath();
                cx.moveTo(0, 0);
                cx.lineTo(_lvLox, hh + 2 / zm + _lvLoy);
                cx.stroke();
                cx.setLineDash([]);
            }
            if (dev._angle) {
                cx.rotate(dev._angle);
            }
        }
        // ── MSC BADGE — diamond icon only for MSC-placed LV devices ──
        if (dev._msc) {
            var _bdS = 3.5 / zm;
            cx.fillStyle = '#E65100';
            cx.beginPath();
            cx.moveTo(hw + 2 / zm, -hh - 2 / zm - _bdS);
            cx.lineTo(hw + 2 / zm + _bdS, -hh - 2 / zm);
            cx.lineTo(hw + 2 / zm, -hh - 2 / zm + _bdS);
            cx.lineTo(hw + 2 / zm - _bdS, -hh - 2 / zm);
            cx.closePath();
            cx.fill();
            cx.fillStyle = '#fff';
            cx.font = 'bold ' + (3.5 / zm) + 'px "JetBrains Mono"';
            cx.textAlign = 'center';
            cx.textBaseline = 'middle';
            cx.fillText('M', hw + 2 / zm, -hh - 2 / zm);
        }
        cx.restore();
    });
}
// ═══ LV BOQ / BOM EXPORT ═══
function showLVBOQ() {
    if (!LV_DEVICES.length) {
        alert('No LV devices placed. Place devices first.');
        return;
    }
    var existing = document.getElementById('lvBOQpop');
    if (existing)
        existing.remove();
    var pop = document.createElement('div');
    pop.id = 'lvBOQpop';
    pop.style.cssText = 'position:fixed;top:3%;left:3%;right:3%;bottom:3%;z-index:999999;background:#fff;border:2px solid #455A64;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,0.4);font-family:Outfit;overflow-y:auto;';
    // Group devices by system then by type
    var bySys = {};
    LV_DEVICES.forEach(function (d) {
        var info = LV_DEVICE_DB[d.devType];
        if (!info)
            return;
        if (!bySys[info.cat])
            bySys[info.cat] = { devices: {}, totalWatts: 0, count: 0 };
        if (!bySys[info.cat].devices[d.devType])
            bySys[info.cat].devices[d.devType] = { info: info, count: 0, watts: 0 };
        bySys[info.cat].devices[d.devType].count++;
        bySys[info.cat].devices[d.devType].watts += info.watts;
        bySys[info.cat].totalWatts += info.watts;
        bySys[info.cat].count++;
    });
    var h = '<div style="background:#455A64;color:#fff;padding:12px 16px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
    h += '<span style="font-weight:700;font-size:1rem">📋 LV Systems — Bill of Quantities & Materials</span>';
    h += '<div style="display:flex;gap:4px">';
    h += '<button onclick="exportLVBOQ(\'pdf\')" style="padding:4px 10px;background:#E65100;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.7rem;font-weight:600">📄 PDF</button>';
    h += '<button onclick="exportLVBOQ(\'excel\')" style="padding:4px 10px;background:#2E7D32;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.7rem;font-weight:600">📗 Excel</button>';
    h += '<button onclick="saveLVJSON()" style="padding:4px 10px;background:#1565C0;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.7rem;font-weight:600">💾 JSON</button>';
    h += '<button onclick="this.parentElement.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700">✕</button>';
    h += '</div></div>';
    h += '<div style="padding:12px">';
    h += '<div style="display:flex;justify-content:space-between;margin-bottom:10px;padding:8px;background:#f5f5f5;border-radius:6px">';
    h += '<span><strong>Total Devices:</strong> ' + LV_DEVICES.length + '</span>';
    h += '<span><strong>Systems:</strong> ' + Object.keys(bySys).length + '</span>';
    h += '<span><strong>Total Load:</strong> ' + Object.values(bySys).reduce(function (s, v) { return s + v.totalWatts; }, 0).toFixed(0) + 'W</span>';
    h += '</div>';
    // Per system table
    Object.keys(bySys).forEach(function (sys) {
        var sysInfo = LV_SYSTEMS[sys];
        var data = bySys[sys];
        h += '<div style="margin-bottom:12px">';
        h += '<div style="background:' + (sysInfo?.col || '#455A64') + ';color:#fff;padding:6px 10px;border-radius:6px 6px 0 0;font-weight:700;font-size:0.8rem">';
        h += (sysInfo?.icon || '') + ' ' + (sysInfo?.name || sys) + ' — ' + data.count + ' devices | ' + data.totalWatts.toFixed(0) + 'W</div>';
        h += '<table style="width:100%;border-collapse:collapse;font-size:0.7rem">';
        h += '<thead><tr style="background:#e0e0e0"><th style="padding:4px;text-align:left;border:1px solid #ccc">Device</th>';
        h += '<th style="padding:4px;border:1px solid #ccc">Subcat</th>';
        h += '<th style="padding:4px;border:1px solid #ccc">Qty</th>';
        h += '<th style="padding:4px;border:1px solid #ccc">Rating</th>';
        h += '<th style="padding:4px;border:1px solid #ccc">W each</th>';
        h += '<th style="padding:4px;border:1px solid #ccc">W total</th>';
        h += '<th style="padding:4px;text-align:left;border:1px solid #ccc">Standard</th></tr></thead><tbody>';
        Object.keys(data.devices).forEach(function (dk) {
            var d = data.devices[dk];
            h += '<tr><td style="padding:3px;border:1px solid #ddd">' + d.info.name + '</td>';
            h += '<td style="padding:3px;border:1px solid #ddd;text-align:center">' + d.info.subcat + '</td>';
            h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;font-weight:700">' + d.count + '</td>';
            h += '<td style="padding:3px;border:1px solid #ddd;text-align:center">' + d.info.rating + '</td>';
            h += '<td style="padding:3px;border:1px solid #ddd;text-align:center">' + d.info.watts + '</td>';
            h += '<td style="padding:3px;border:1px solid #ddd;text-align:center;font-weight:700">' + d.watts.toFixed(0) + '</td>';
            h += '<td style="padding:3px;border:1px solid #ddd;font-size:0.6rem">' + (d.info.is || '—') + '</td></tr>';
        });
        h += '</tbody></table></div>';
    });
    // Design calc summary
    h += '<div style="margin-top:10px;padding:10px;background:#f0f4f8;border-radius:6px">';
    h += '<div style="font-weight:700;font-size:0.8rem;margin-bottom:4px">📐 Design Standards Applied</div>';
    h += '<div style="font-size:0.65rem;color:#555;display:grid;grid-template-columns:1fr 1fr;gap:4px">';
    h += '<div>FAS: NFPA 72 / EN-54 / IS 2189 / NBC2016</div>';
    h += '<div>Gas Suppression: NFPA 2001 / ISO 14520</div>';
    h += '<div>PA/EVAC: EN 54-16 / IEC 60849</div>';
    h += '<div>CCTV: EN 62676 / IS 15105</div>';
    h += '<div>ACS: EN 60839 / UL 294</div>';
    h += '<div>SCS: TIA-568 / ISO 11801 / IS 16190</div>';
    h += '<div>BMS: BACnet / ASHRAE 135</div>';
    h += '<div>HSSD: EN 54-20 / NFPA 76</div>';
    h += '<div>WLD: FM Global DS 5-48</div>';
    h += '<div>FE: IS 15683 / IS 2190 / NFPA 10</div>';
    h += '</div></div>';
    h += '<div style="text-align:center;margin-top:8px;font-size:0.55rem;color:#999">Developed by MAARS TECH ENGINEERS | MEP Design Studio V9.22</div>';
    h += '</div>';
    pop.innerHTML = h;
    document.body.appendChild(pop);
}
function exportLVBOQ(format) {
    // Build data
    var rows = [];
    LV_DEVICES.forEach(function (d) {
        var info = LV_DEVICE_DB[d.devType];
        if (!info)
            return;
        var sys = LV_SYSTEMS[info.cat];
        rows.push({ system: sys?.name || info.cat, device: info.name, tag: d.tag, subcat: info.subcat,
            rating: info.rating, watts: info.watts, standard: info.is || '', elevation: d.elev || '' });
    });
    if (format === 'pdf') {
        var w = window.open('', '_blank');
        w.document.write('<html><head><title>LV BOQ — MAARS TECH ENGINEERS</title>');
        w.document.write('<style>body{font-family:Arial;margin:20px}table{width:100%;border-collapse:collapse;font-size:10px}th,td{border:1px solid #999;padding:4px}th{background:#455A64;color:#fff}.hdr{text-align:center;margin-bottom:10px}</style></head><body>');
        w.document.write('<div class="hdr"><h2>LV Systems — Bill of Quantities</h2><p>Project: MEP Design Studio V9.22 | Date: ' + new Date().toLocaleDateString('en-IN') + '</p><p>Developed by MAARS TECH ENGINEERS</p></div>');
        w.document.write('<table><thead><tr><th>#</th><th>System</th><th>Device</th><th>Tag</th><th>Subcat</th><th>Rating</th><th>Watts</th><th>Standard</th></tr></thead><tbody>');
        rows.forEach(function (r, i) {
            w.document.write('<tr><td>' + (i + 1) + '</td><td>' + r.system + '</td><td>' + r.device + '</td><td>' + r.tag + '</td><td>' + r.subcat + '</td><td>' + r.rating + '</td><td>' + r.watts + '</td><td>' + r.standard + '</td></tr>');
        });
        w.document.write('</tbody></table><br><p style="font-size:9px;color:#999">Developed by MAARS TECH ENGINEERS, 116 Damji Shamji Udhyog Bhavan, Veera Desai Road, Andheri (W), Mumbai 400053 | M: +91-9820414503, +91-7977849838</p>');
        w.document.write('</body></html>');
        w.document.close();
        w.print();
    }
    else if (format === 'excel') {
        var csv = '#,System,Device,Tag,Subcat,Rating,Watts,Standard\n';
        rows.forEach(function (r, i) { csv += (i + 1) + ',' + r.system + ',' + r.device + ',' + r.tag + ',' + r.subcat + ',' + r.rating + ',' + r.watts + ',' + r.standard + '\n'; });
        var blob = new Blob([csv], { type: 'text/csv' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'LV_BOQ_' + new Date().toISOString().slice(0, 10) + '.csv';
        a.click();
    }
}
function saveLVJSON() {
    var data = { version: '9.8', date: new Date().toISOString(), company: 'MAARS TECH ENGINEERS',
        devices: LV_DEVICES, counter: lvIdCounter };
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'LV_Project_' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
}
function loadLVJSON(e) {
    var f = e.target.files[0];
    if (!f)
        return;
    var r = new FileReader();
    r.onload = function (ev) {
        try {
            var d = JSON.parse(ev.target.result);
            if (d.devices) {
                LV_DEVICES = d.devices;
                if (d.counter)
                    lvIdCounter = d.counter;
                draw();
                document.getElementById('cMode').textContent = '📂 Loaded ' + LV_DEVICES.length + ' LV devices';
            }
        }
        catch (err) {
            alert('Invalid LV JSON file');
        }
    };
    r.readAsText(f);
}
// ═══ LV DESIGN CALCULATION PANEL ═══
function showLVCalcPanel() {
    var existing = document.getElementById('lvCalcPop');
    if (existing)
        existing.remove();
    var pop = document.createElement('div');
    pop.id = 'lvCalcPop';
    pop.style.cssText = 'position:fixed;top:3%;left:10%;right:10%;bottom:3%;z-index:999999;background:#fff;border:2px solid #1A237E;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,0.4);font-family:Outfit;overflow-y:auto;';
    var h = '<div style="background:#1A237E;color:#fff;padding:12px 16px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
    h += '<span style="font-weight:700;font-size:1rem">📐 LV Design Calculations — NFPA 72 / EN-54 / NBC2016 / IS 2189</span>';
    h += '<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700">✕</button></div>';
    h += '<div style="padding:12px;display:grid;grid-template-columns:1fr 1fr;gap:12px">';
    // 1. Detector Spacing Calculator
    h += '<div style="border:2px solid #D50000;border-radius:8px;padding:10px">';
    h += '<h4 style="color:#D50000;margin-bottom:8px">🚨 1. Detector Spacing (IS 2189 / NFPA 72)</h4>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Type:</label><select id="lcDetType" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"><option value="smoke">Smoke</option><option value="heat">Heat</option><option value="beam">Beam</option></select></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Ceiling Ht (m):</label><input id="lcCeilHt" type="number" value="3" min="2" max="40" step="0.5" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Room Area (m²):</label><input id="lcRoomArea" type="number" value="200" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.7rem">&nbsp;</label><button onclick="calcDetSpacing()" style="width:100%;padding:5px;background:#D50000;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">Calculate</button></div></div>';
    h += '<div id="lcDetResult" style="margin-top:6px;font-size:0.7rem;background:#fff5f5;padding:6px;border-radius:4px;min-height:40px"></div></div>';
    // 2. Loop Loading Calculator
    h += '<div style="border:2px solid #FF6F00;border-radius:8px;padding:10px">';
    h += '<h4 style="color:#FF6F00;margin-bottom:8px">🔁 2. Loop Loading (EN 54-2)</h4>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Loop Capacity:</label><input id="lcLoopCap" type="number" value="127" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Devices on Loop:</label><input id="lcLoopDev" type="number" value="85" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '</div><button onclick="calcLoopLoad()" style="margin-top:6px;padding:5px 12px;background:#FF6F00;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">Calculate</button>';
    h += '<div id="lcLoopResult" style="margin-top:6px;font-size:0.7rem;background:#fff8e1;padding:6px;border-radius:4px;min-height:40px"></div></div>';
    // 3. Battery Sizing Calculator
    h += '<div style="border:2px solid #1565C0;border-radius:8px;padding:10px">';
    h += '<h4 style="color:#1565C0;margin-bottom:8px">🔋 3. Battery Sizing (EN 54-4 / IS 2189)</h4>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">';
    h += '<div><label style="font-size:0.65rem;font-weight:600">Panel W:</label><input id="lcBatPanel" type="number" value="150" style="width:100%;padding:3px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.65rem;font-weight:600">Detectors:</label><input id="lcBatDet" type="number" value="80" style="width:100%;padding:3px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.65rem;font-weight:600">Sounders:</label><input id="lcBatSnd" type="number" value="20" style="width:100%;padding:3px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.65rem;font-weight:600">Standby hrs:</label><input id="lcBatStby" type="number" value="24" style="width:100%;padding:3px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.65rem;font-weight:600">Alarm min:</label><input id="lcBatAlm" type="number" value="30" style="width:100%;padding:3px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.65rem">&nbsp;</label><button onclick="calcBattery()" style="width:100%;padding:4px;background:#1565C0;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.7rem">Calc</button></div></div>';
    h += '<div id="lcBatResult" style="margin-top:6px;font-size:0.7rem;background:#e3f2fd;padding:6px;border-radius:4px;min-height:40px"></div></div>';
    // 4. Sound Pressure Level
    h += '<div style="border:2px solid #6A1B9A;border-radius:8px;padding:10px">';
    h += '<h4 style="color:#6A1B9A;margin-bottom:8px">🔊 4. Sound Level (EN 54-3)</h4>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Source dB:</label><input id="lcSndSrc" type="number" value="95" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Distance (m):</label><input id="lcSndDist" type="number" value="15" step="0.5" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '</div><button onclick="calcSound()" style="margin-top:6px;padding:5px 12px;background:#6A1B9A;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">Calculate</button>';
    h += '<div id="lcSndResult" style="margin-top:6px;font-size:0.7rem;background:#f3e5f5;padding:6px;border-radius:4px;min-height:40px"></div></div>';
    // 5. Gas Suppression
    h += '<div style="border:2px solid #AD1457;border-radius:8px;padding:10px">';
    h += '<h4 style="color:#AD1457;margin-bottom:8px">⛽ 5. Gas Concentration (NFPA 2001 / ISO 14520)</h4>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Agent:</label><select id="lcGasAgent" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"><option value="FM-200">FM-200 (HFC-227ea)</option><option value="Novec 1230">Novec 1230 (FK-5-1-12)</option><option value="CO2">CO2</option><option value="Inergen">Inergen</option></select></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Room Vol (m³):</label><input id="lcGasVol" type="number" value="120" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '</div><button onclick="calcGas()" style="margin-top:6px;padding:5px 12px;background:#AD1457;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">Calculate</button>';
    h += '<div id="lcGasResult" style="margin-top:6px;font-size:0.7rem;background:#fce4ec;padding:6px;border-radius:4px;min-height:40px"></div></div>';
    // 6. CCTV Storage
    h += '<div style="border:2px solid #283593;border-radius:8px;padding:10px">';
    h += '<h4 style="color:#283593;margin-bottom:8px">📹 6. CCTV Storage Calculator</h4>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">';
    h += '<div><label style="font-size:0.65rem;font-weight:600">Cameras:</label><input id="lcCamCnt" type="number" value="32" style="width:100%;padding:3px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.65rem;font-weight:600">Resolution:</label><select id="lcCamRes" style="width:100%;padding:3px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"><option value="2MP">2MP 1080p</option><option value="4MP">4MP 2K</option></select></div>';
    h += '<div><label style="font-size:0.65rem;font-weight:600">FPS:</label><input id="lcCamFps" type="number" value="15" style="width:100%;padding:3px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.65rem;font-weight:600">Retention (days):</label><input id="lcCamRet" type="number" value="30" style="width:100%;padding:3px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.65rem;font-weight:600">Codec:</label><select id="lcCamCodec" style="width:100%;padding:3px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"><option value="H.265">H.265</option><option value="H.264">H.264</option></select></div>';
    h += '<div><label style="font-size:0.65rem">&nbsp;</label><button onclick="calcCCTV()" style="width:100%;padding:4px;background:#283593;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.7rem">Calc</button></div></div>';
    h += '<div id="lcCamResult" style="margin-top:6px;font-size:0.7rem;background:#e8eaf6;padding:6px;border-radius:4px;min-height:40px"></div></div>';
    h += '</div>'; // close grid
    h += '<div style="padding:10px;text-align:center;font-size:0.55rem;color:#999">Standards: NFPA 72 | EN-54 | IS 2189 | NBC2016 Part-4 | NFPA 2001 | ISO 14520 | EN 62676 | EN 60839 | TIA-568 | Developed by MAARS TECH ENGINEERS</div>';
    pop.innerHTML = h;
    document.body.appendChild(pop);
}
// Calculation execution functions
function calcDetSpacing() {
    var r = LV_CALC.detectorSpacing(document.getElementById('lcDetType').value, parseFloat(document.getElementById('lcCeilHt').value));
    var area = parseFloat(document.getElementById('lcRoomArea').value) || 200;
    if (r.error) {
        document.getElementById('lcDetResult').innerHTML = '<span style="color:red">❌ ' + r.error + '</span>';
        return;
    }
    var count = Math.ceil(area / r.coverage);
    document.getElementById('lcDetResult').innerHTML = '<strong>Coverage:</strong> ' + r.coverage + ' m²/detector | <strong>Max Spacing:</strong> ' + r.maxSpacing + 'm × ' + r.maxSpacing + 'm<br>';
    document.getElementById('lcDetResult').innerHTML += '<strong>Detectors Required:</strong> ' + count + ' for ' + area + ' m² | <strong>Max Ceiling:</strong> ' + r.maxHeight + 'm<br>';
    document.getElementById('lcDetResult').innerHTML += '<span style="color:#888;font-size:0.6rem">' + r.note + '</span>';
}
function calcLoopLoad() {
    var r = LV_CALC.loopLoading(parseInt(document.getElementById('lcLoopCap').value), parseInt(document.getElementById('lcLoopDev').value));
    var col = parseFloat(r.percent) > 90 ? '#C62828' : parseFloat(r.percent) > 80 ? '#FF6F00' : '#2E7D32';
    document.getElementById('lcLoopResult').innerHTML = '<strong style="color:' + col + '">Loading: ' + r.percent + '%</strong> — ' + r.status + '<br>';
    document.getElementById('lcLoopResult').innerHTML += '<strong>Max 80%:</strong> ' + r.max80 + ' devices | ' + r.note;
}
function calcBattery() {
    var r = LV_CALC.batterySize(parseInt(document.getElementById('lcBatPanel').value), parseInt(document.getElementById('lcBatDet').value), parseInt(document.getElementById('lcBatSnd').value), parseInt(document.getElementById('lcBatStby').value), parseInt(document.getElementById('lcBatAlm').value));
    document.getElementById('lcBatResult').innerHTML = '<strong>Standby I:</strong> ' + r.standbyCurrentA + 'A | <strong>Alarm I:</strong> ' + r.alarmCurrentA + 'A<br>';
    document.getElementById('lcBatResult').innerHTML += '<strong>Required:</strong> ' + r.requiredAh + 'Ah → <strong style="color:#1565C0">Selected: ' + r.batteryConfig + '</strong><br>';
    document.getElementById('lcBatResult').innerHTML += '<span style="font-size:0.6rem;color:#888">' + r.note + '</span>';
}
function calcSound() {
    var r = LV_CALC.soundLevel(parseFloat(document.getElementById('lcSndSrc').value), parseFloat(document.getElementById('lcSndDist').value));
    document.getElementById('lcSndResult').innerHTML = '<strong>dB at distance:</strong> ' + r.dBatDistance + ' dB<br>';
    document.getElementById('lcSndResult').innerHTML += '<strong>Meets 65dB min:</strong> ' + (r.meetsMin ? '<span style="color:#2E7D32">✅ Yes</span>' : '<span style="color:#C62828">❌ No — Add more sounders</span>') + '<br>';
    document.getElementById('lcSndResult').innerHTML += '<span style="font-size:0.6rem;color:#888">' + r.note + '</span>';
}
function calcGas() {
    var r = LV_CALC.gasConcentration(document.getElementById('lcGasAgent').value, parseFloat(document.getElementById('lcGasVol').value));
    if (r.error) {
        document.getElementById('lcGasResult').innerHTML = '<span style="color:red">❌ ' + r.error + '</span>';
        return;
    }
    document.getElementById('lcGasResult').innerHTML = '<strong>Agent:</strong> ' + r.agent + ' | <strong>Conc:</strong> ' + r.concentration + '<br>';
    document.getElementById('lcGasResult').innerHTML += '<strong>Agent Required:</strong> ' + r.agentKg + ' kg → <strong style="color:#AD1457">' + r.cylinders + ' cylinders (67kg each)</strong><br>';
    document.getElementById('lcGasResult').innerHTML += '<strong>Hold Time:</strong> ' + r.holdTime + ' | ' + r.note;
}
function calcCCTV() {
    var r = LV_CALC.cctvStorage(parseInt(document.getElementById('lcCamCnt').value), document.getElementById('lcCamRes').value, parseInt(document.getElementById('lcCamFps').value), parseInt(document.getElementById('lcCamRet').value), document.getElementById('lcCamCodec').value);
    document.getElementById('lcCamResult').innerHTML = '<strong>Bitrate:</strong> ' + r.bitratePerCam + '/cam | <strong>Daily:</strong> ' + r.dailyTotalGB + ' GB<br>';
    document.getElementById('lcCamResult').innerHTML += '<strong style="color:#283593">Total Storage: ' + r.totalTB + ' TB → ' + r.hddCount + '</strong><br>';
    document.getElementById('lcCamResult').innerHTML += '<span style="font-size:0.6rem;color:#888">' + r.retentionDays + ' days retention | ' + r.note + '</span>';
}
// ═══ LV DEVICE EDIT POPUP ═══
function ctxEditLVDevice() {
    hideCtx();
    var dev = window._ctxLVDevice;
    if (!dev)
        return;
    var info = LV_DEVICE_DB[dev.devType];
    var sysInfo = LV_SYSTEMS[info?.cat];
    var col = sysInfo?.col || '#455A64';
    var existing = document.getElementById('lvEditPop');
    if (existing)
        existing.remove();
    var pop = document.createElement('div');
    pop.id = 'lvEditPop';
    pop.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid ' + col + ';border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:380px;';
    var h = '<div style="background:' + col + ';color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
    h += '<span style="font-weight:700;font-size:0.85rem">' + (sysInfo?.icon || '🔒') + ' Edit: ' + info.name + '</span>';
    h += '<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700">✕</button></div>';
    h += '<div style="padding:12px">';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px">';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Tag:</label><input id="lvEditTag" value="' + dev.tag + '" style="width:100%;padding:4px;font-size:0.8rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Elevation (mm):</label><input id="lvEditElev" value="' + (dev.elev || '') + '" style="width:100%;padding:4px;font-size:0.8rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Watts:</label><input id="lvEditWatts" type="number" value="' + dev.watts + '" style="width:100%;padding:4px;font-size:0.8rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '<div><label style="font-size:0.7rem;font-weight:600">Rotation°:</label><input id="lvEditAngle" type="number" value="' + Math.round((dev._angle || 0) * 180 / Math.PI) + '" min="0" max="360" step="90" style="width:100%;padding:4px;font-size:0.8rem;border:1px solid #ccc;border-radius:4px"></div>';
    h += '</div>';
    // Elevation quick buttons
    h += '<div style="margin-bottom:6px;display:flex;gap:4px;flex-wrap:wrap">';
    h += '<span style="font-size:0.6rem;font-weight:600;color:#666;margin-right:4px">Quick Elev:</span>';
    ['Ceiling', '2700', '2400', '1400', '1200', '300', '0'].forEach(function (v) {
        h += '<button onclick="document.getElementById(\'lvEditElev\').value=\'' + v + '\'" style="padding:2px 6px;font-size:0.55rem;border:1px solid #ccc;border-radius:3px;cursor:pointer;background:#fff">' + v + (v !== 'Ceiling' ? 'mm' : '') + '</button>';
    });
    h += '</div>';
    // Above-ceiling & Coverage code for FAS detectors
    if (info.cat === 'FAS' && info.subcat === 'Detector') {
        h += '<div style="background:#FFF3E0;padding:6px 8px;border-radius:6px;margin-bottom:8px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">';
        h += '<label style="font-size:0.65rem;font-weight:700;color:#E65100"><input type="checkbox" id="lvEditAboveCeiling" ' + (dev._aboveCeiling ? 'checked' : '') + ' style="margin-right:3px">Above Ceiling (AFC)</label>';
        h += '<label style="font-size:0.65rem;font-weight:600">Code:</label>';
        h += '<select id="lvEditCovCode" style="padding:2px 6px;font-size:0.7rem;border:1px solid #E65100;border-radius:4px">';
        h += '<option value="IS"' + (dev._coverageCode === 'IS' ? ' selected' : '') + '>IS 2189</option>';
        h += '<option value="NFPA"' + (dev._coverageCode === 'NFPA' ? ' selected' : '') + '>NFPA 72</option>';
        h += '<option value="EN"' + (dev._coverageCode === 'EN' ? ' selected' : '') + '>EN 54</option></select>';
        h += '</div>';
    }
    // FAS/PA connection info
    if (dev._fasLoop || dev._paAmp) {
        h += '<div style="background:#E8F5E9;padding:6px 8px;border-radius:6px;margin-bottom:8px;font-size:0.65rem">';
        if (dev._fasLoop)
            h += '🔗 <strong>FAS Loop:</strong> ' + dev._fasLoop + ' | <strong>Address:</strong> A' + dev._fasAddr + '  ';
        if (dev._paAmp)
            h += '🔊 <strong>PA Amp:</strong> ' + dev._paAmp;
        h += '</div>';
    }
    h += '<div style="font-size:0.65rem;color:#666;padding:4px 0;border-top:1px solid #eee;margin-bottom:8px">';
    h += '<strong>System:</strong> ' + (sysInfo?.name || info.cat) + ' | <strong>Standard:</strong> ' + (info.is || '—') + ' | <strong>Rating:</strong> ' + info.rating;
    if (info.coverage)
        h += ' | <strong>Coverage:</strong> ' + info.coverage + 'm²';
    if (info.specs)
        h += '<br><strong>Specs:</strong> ' + JSON.stringify(info.specs).replace(/[{}"]/g, '').replace(/,/g, ', ');
    h += '</div>';
    h += '<div style="display:flex;gap:6px;justify-content:flex-end">';
    h += '<button onclick="this.parentElement.parentElement.parentElement.remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
    h += '<button onclick="applyLVEdit()" style="padding:5px 14px;background:' + col + ';color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">✅ Apply</button>';
    h += '</div></div>';
    pop.innerHTML = h;
    document.body.appendChild(pop);
}
function applyLVEdit() {
    var dev = window._ctxLVDevice;
    if (!dev)
        return;
    svU();
    dev.tag = document.getElementById('lvEditTag').value || dev.tag;
    dev.elev = document.getElementById('lvEditElev').value;
    dev.watts = parseFloat(document.getElementById('lvEditWatts').value) || dev.watts;
    dev._angle = (parseFloat(document.getElementById('lvEditAngle').value) || 0) * Math.PI / 180;
    // FAS detector fields
    var acEl = document.getElementById('lvEditAboveCeiling');
    if (acEl)
        dev._aboveCeiling = acEl.checked;
    var ccEl = document.getElementById('lvEditCovCode');
    if (ccEl)
        dev._coverageCode = ccEl.value;
    if (dev._aboveCeiling)
        dev._location = 'above_fc';
    else if (dev._location === 'above_fc')
        dev._location = '';
    document.getElementById('lvEditPop')?.remove();
    draw();
    document.getElementById('cMode').textContent = '✅ Updated ' + dev.tag + (dev._aboveCeiling ? ' [Above FC]' : '');
}
// ═══ FULL DXF EXPORT — HVAC + PLUMBING + FIRE ════════════════════════
// ═══════════════════════════════════════════════════════════════════════
function exportFullDXF(withLayout) {
    var hasData = (D.length || IT.length || PP.length || PX.length || PV.length || TX.length || MEAS.length || (typeof EL_SOCKETS !== 'undefined' && EL_SOCKETS.length) || (typeof EL_DBS !== 'undefined' && EL_DBS.length) || (typeof LV_DEVICES !== 'undefined' && LV_DEVICES.length) || (typeof ARCH_WALLS !== 'undefined' && ARCH_WALLS.length) || (typeof ARCH_FALSECEILS !== 'undefined' && ARCH_FALSECEILS.length));
    if (!hasData) {
        alert('No data to export. Draw something first.');
        return;
    }
    var sf = 1000 / ppm;
    function mmx(x) { return +(x * sf).toFixed(2); }
    function mmy(y) { return +(-y * sf).toFixed(2); }
    var xn = 1e9, yn = 1e9, xx = -1e9, yx = -1e9;
    function ext(cx2, cy2) { var a = mmx(cx2), b = mmy(cy2); if (a < xn)
        xn = a; if (b < yn)
        yn = b; if (a > xx)
        xx = a; if (b > yx)
        yx = b; }
    D.forEach(function (d) { ext(d.start.x, d.start.y); ext(d.end.x, d.end.y); });
    PP.forEach(function (p) { ext(p.start.x, p.start.y); ext(p.end.x, p.end.y); });
    PX.forEach(function (f) { ext(f.x, f.y); });
    IT.forEach(function (i) { ext(i.x, i.y); });
    PV.forEach(function (v) { ext(v.x, v.y); });
    TX.forEach(function (t) { ext(t.x, t.y); });
    if (typeof EL_SOCKETS !== 'undefined' && EL_SOCKETS)
        EL_SOCKETS.forEach(function (s) { ext(s.x, s.y); });
    if (typeof EL_DBS !== 'undefined' && EL_DBS)
        EL_DBS.forEach(function (d2) { ext(d2.x, d2.y); });
    if (typeof LV_DEVICES !== 'undefined' && LV_DEVICES)
        LV_DEVICES.forEach(function (d2) { ext(d2.x, d2.y); });
    if (typeof PIPE_DROPS !== 'undefined' && PIPE_DROPS)
        PIPE_DROPS.forEach(function (d2) { if (d2 && d2.x !== undefined)
            ext(d2.x, d2.y); });
    if (typeof EQ_GT !== 'undefined' && EQ_GT)
        EQ_GT.forEach(function (d2) { ext(d2.x, d2.y); });
    if (typeof EQ_LS !== 'undefined' && EQ_LS)
        EQ_LS.forEach(function (d2) { ext(d2.x, d2.y); });
    if (typeof GAS_PIPES !== 'undefined' && GAS_PIPES)
        GAS_PIPES.forEach(function (gp) { ext(gp.start.x, gp.start.y); ext(gp.end.x, gp.end.y); });
    if (typeof VESDA_CONDUITS !== 'undefined' && VESDA_CONDUITS)
        VESDA_CONDUITS.forEach(function (vc) { ext(vc.start.x, vc.start.y); ext(vc.end.x, vc.end.y); });
    if (xn > xx) {
        xn = 0;
        yn = 0;
        xx = 10000;
        yx = 10000;
    }
    xn -= 500;
    yn -= 500;
    xx += 500;
    yx += 500;
    var L = [];
    function w(code, val) { L.push(String(code)); L.push(String(val)); }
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
    w(9, '$EXTMIN');
    w(10, xn.toFixed(4));
    w(20, yn.toFixed(4));
    w(30, '0.0000');
    w(9, '$EXTMAX');
    w(10, xx.toFixed(4));
    w(20, yx.toFixed(4));
    w(30, '0.0000');
    w(0, 'ENDSEC');
    w(0, 'SECTION');
    w(2, 'TABLES');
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
    var layers = [
        ['0', 7, 'CONTINUOUS'], ['DUCT_SA', 5, 'CONTINUOUS'], ['DUCT_RA', 30, 'CONTINUOUS'], ['DUCT_EA', 200, 'DASHED'], ['DUCT_FA', 3, 'CONTINUOUS'],
        ['DUCT_TE', 42, 'DASHED'], ['DUCT_KE', 10, 'DASHED'], ['DUCT_TFA', 4, 'CONTINUOUS'], ['DUCT_UTFA', 80, 'CONTINUOUS'],
        ['DUCT_FIT', 6, 'CONTINUOUS'], ['DUCT_TXT', 7, 'CONTINUOUS'], ['DUCT_CL', 9, 'CENTER'],
        ['PIPE_CWS', 5, 'CONTINUOUS'], ['PIPE_HWS', 1, 'CONTINUOUS'], ['PIPE_HWR', 30, 'DASHED'], ['PIPE_DOM', 3, 'CONTINUOUS'],
        ['PIPE_FLS', 4, 'CONTINUOUS'], ['PIPE_WST', 42, 'HIDDEN'], ['PIPE_SOL', 250, 'CONTINUOUS'], ['PIPE_VNT', 8, 'DASHDOT'],
        ['PIPE_RWP', 150, 'HIDDEN'], ['PIPE_CHWS', 4, 'CONTINUOUS'], ['PIPE_CHWR', 140, 'DASHED'], ['PIPE_DRN', 42, 'HIDDEN'],
        ['PIPE_TXT', 7, 'CONTINUOUS'], ['PLMB_FIX', 3, 'CONTINUOUS'], ['PLMB_VLV', 1, 'CONTINUOUS'], ['PLMB_FIT', 6, 'CONTINUOUS'],
        ['FIRE_MAIN', 1, 'CONTINUOUS'], ['FIRE_BRANCH', 1, 'CONTINUOUS'], ['FIRE_DROP', 1, 'DASHED'],
        ['FIRE_HYDR', 10, 'CONTINUOUS'], ['FIRE_STPIPE', 20, 'CONTINUOUS'],
        ['FIRE_SPK', 1, 'CONTINUOUS'], ['FIRE_VLV', 10, 'CONTINUOUS'], ['FIRE_FLEX', 30, 'DASHDOT'], ['FIRE_PDROP', 6, 'CONTINUOUS'],
        ['TXT', 7, 'CONTINUOUS'], ['DIM', 4, 'CONTINUOUS'], ['AREA', 3, 'DASHED'],
        ['ELEC_SKT', 3, 'CONTINUOUS'], ['ELEC_LGT', 2, 'CONTINUOUS'], ['ELEC_DB', 5, 'CONTINUOUS'], ['ELEC_RW', 8, 'CONTINUOUS'], ['ELEC_CT', 2, 'CONTINUOUS'], ['CEIL_TRUNK', 4, 'CONTINUOUS'], ['ELEC_CKT', 6, 'PHANTOM'],
        ['LV_FAS', 1, 'CONTINUOUS'], ['LV_PA', 5, 'CONTINUOUS'], ['LV_ACS', 5, 'CONTINUOUS'], ['LV_CCTV', 5, 'CONTINUOUS'], ['LV_BMS', 3, 'CONTINUOUS'], ['LV_MISC', 7, 'CONTINUOUS'],
        ['VRF_UNIT', 140, 'CONTINUOUS'], ['VRF_PIPE', 4, 'CONTINUOUS'], ['EQUIP', 6, 'CONTINUOUS'],
        ['GAS_PIPE', 1, 'DASHDOT'], ['VESDA_CDT', 30, 'DASHED'],
        ['ARCH_WALL', 8, 'CONTINUOUS'], ['ARCH_DOOR', 30, 'CONTINUOUS'], ['ARCH_WINDOW', 5, 'CONTINUOUS'], ['ARCH_FC', 140, 'CONTINUOUS'], ['ARCH_STAIR', 42, 'CONTINUOUS'],
        ['TITLE', 7, 'CONTINUOUS']
    ];
    w(0, 'TABLE');
    w(2, 'LAYER');
    w(70, layers.length);
    layers.forEach(function (ly) { w(0, 'LAYER'); w(2, ly[0]); w(70, 0); w(62, ly[1]); w(6, ly[2] || 'CONTINUOUS'); });
    w(0, 'ENDTAB');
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
    // ═══ BLOCKS SECTION — Reusable CAD symbol definitions ═══
    w(0, 'SECTION');
    w(2, 'BLOCKS');
    // Sprinkler symbol block (unit coords, scale on INSERT)
    w(0, 'BLOCK');
    w(8, '0');
    w(2, 'SPK');
    w(70, 0);
    w(10, '0.0');
    w(20, '0.0');
    w(30, '0.0');
    w(0, 'CIRCLE');
    w(8, '0');
    w(10, '0.0');
    w(20, '0.0');
    w(30, '0.0');
    w(40, '1.0');
    w(0, 'LINE');
    w(8, '0');
    w(10, '-0.6');
    w(20, '0.0');
    w(30, '0.0');
    w(11, '0.6');
    w(21, '0.0');
    w(31, '0.0');
    w(0, 'LINE');
    w(8, '0');
    w(10, '0.0');
    w(20, '-0.6');
    w(30, '0.0');
    w(11, '0.0');
    w(21, '0.6');
    w(31, '0.0');
    w(0, 'LINE');
    w(8, '0');
    w(10, '-0.4');
    w(20, '-0.4');
    w(30, '0.0');
    w(11, '0.4');
    w(21, '0.4');
    w(31, '0.0');
    w(0, 'LINE');
    w(8, '0');
    w(10, '0.4');
    w(20, '-0.4');
    w(30, '0.0');
    w(11, '-0.4');
    w(21, '0.4');
    w(31, '0.0');
    w(0, 'ENDBLK');
    w(8, '0');
    // Valve diamond block (unit coords)
    w(0, 'BLOCK');
    w(8, '0');
    w(2, 'VLV');
    w(70, 0);
    w(10, '0.0');
    w(20, '0.0');
    w(30, '0.0');
    w(0, 'LINE');
    w(8, '0');
    w(10, '-1.0');
    w(20, '0.0');
    w(30, '0.0');
    w(11, '0.0');
    w(21, '-1.0');
    w(31, '0.0');
    w(0, 'LINE');
    w(8, '0');
    w(10, '0.0');
    w(20, '-1.0');
    w(30, '0.0');
    w(11, '1.0');
    w(21, '0.0');
    w(31, '0.0');
    w(0, 'LINE');
    w(8, '0');
    w(10, '1.0');
    w(20, '0.0');
    w(30, '0.0');
    w(11, '0.0');
    w(21, '1.0');
    w(31, '0.0');
    w(0, 'LINE');
    w(8, '0');
    w(10, '0.0');
    w(20, '1.0');
    w(30, '0.0');
    w(11, '-1.0');
    w(21, '0.0');
    w(31, '0.0');
    w(0, 'ENDBLK');
    w(8, '0');
    // Junction node block (X in circle)
    w(0, 'BLOCK');
    w(8, '0');
    w(2, 'JNODE');
    w(70, 0);
    w(10, '0.0');
    w(20, '0.0');
    w(30, '0.0');
    w(0, 'CIRCLE');
    w(8, '0');
    w(10, '0.0');
    w(20, '0.0');
    w(30, '0.0');
    w(40, '1.0');
    w(0, 'LINE');
    w(8, '0');
    w(10, '-0.7');
    w(20, '-0.7');
    w(30, '0.0');
    w(11, '0.7');
    w(21, '0.7');
    w(31, '0.0');
    w(0, 'LINE');
    w(8, '0');
    w(10, '0.7');
    w(20, '-0.7');
    w(30, '0.0');
    w(11, '-0.7');
    w(21, '0.7');
    w(31, '0.0');
    w(0, 'CIRCLE');
    w(8, '0');
    w(10, '0.0');
    w(20, '0.0');
    w(30, '0.0');
    w(40, '0.4');
    w(0, 'ENDBLK');
    w(8, '0');
    // Tee fitting block
    w(0, 'BLOCK');
    w(8, '0');
    w(2, 'TEE');
    w(70, 0);
    w(10, '0.0');
    w(20, '0.0');
    w(30, '0.0');
    w(0, 'LINE');
    w(8, '0');
    w(10, '-1.0');
    w(20, '0.0');
    w(30, '0.0');
    w(11, '1.0');
    w(21, '0.0');
    w(31, '0.0');
    w(0, 'LINE');
    w(8, '0');
    w(10, '0.0');
    w(20, '0.0');
    w(30, '0.0');
    w(11, '0.0');
    w(21, '1.0');
    w(31, '0.0');
    w(0, 'CIRCLE');
    w(8, '0');
    w(10, '0.0');
    w(20, '0.0');
    w(30, '0.0');
    w(40, '0.5');
    w(0, 'ENDBLK');
    w(8, '0');
    // Elbow fitting block
    w(0, 'BLOCK');
    w(8, '0');
    w(2, 'ELBOW');
    w(70, 0);
    w(10, '0.0');
    w(20, '0.0');
    w(30, '0.0');
    w(0, 'LINE');
    w(8, '0');
    w(10, '-1.0');
    w(20, '0.0');
    w(30, '0.0');
    w(11, '0.0');
    w(21, '0.0');
    w(31, '0.0');
    w(0, 'LINE');
    w(8, '0');
    w(10, '0.0');
    w(20, '0.0');
    w(30, '0.0');
    w(11, '0.0');
    w(21, '1.0');
    w(31, '0.0');
    w(0, 'CIRCLE');
    w(8, '0');
    w(10, '0.0');
    w(20, '0.0');
    w(30, '0.0');
    w(40, '0.4');
    w(0, 'ENDBLK');
    w(8, '0');
    // ═══ IEC 60617 SYMBOL BLOCKS — Generated from IEC_SYMBOLS dictionary ═══
    if (typeof IEC_SYMBOLS !== 'undefined') {
        Object.keys(IEC_SYMBOLS).forEach(function (symKey) {
            var sym = IEC_SYMBOLS[symKey];
            if (!sym || !sym.cmds)
                return;
            var blkName = 'IEC_' + symKey;
            w(0, 'BLOCK');
            w(8, '0');
            w(2, blkName);
            w(70, 0);
            w(10, '0.0');
            w(20, '0.0');
            w(30, '0.0');
            sym.cmds.forEach(function (c) {
                switch (c[0]) {
                    case 'L': // line
                        w(0, 'LINE');
                        w(8, '0');
                        w(10, String(c[1].toFixed(3)));
                        w(20, String((-c[2]).toFixed(3)));
                        w(30, '0.0');
                        w(11, String(c[3].toFixed(3)));
                        w(21, String((-c[4]).toFixed(3)));
                        w(31, '0.0');
                        break;
                    case 'C': // circle
                        w(0, 'CIRCLE');
                        w(8, '0');
                        w(10, String(c[1].toFixed(3)));
                        w(20, String((-c[2]).toFixed(3)));
                        w(30, '0.0');
                        w(40, String(c[3].toFixed(3)));
                        break;
                    case 'FC': // filled circle (as small circle in DXF)
                        w(0, 'CIRCLE');
                        w(8, '0');
                        w(10, String(c[1].toFixed(3)));
                        w(20, String((-c[2]).toFixed(3)));
                        w(30, '0.0');
                        w(40, String(c[3].toFixed(3)));
                        break;
                    case 'A': // arc
                        var _sa = c[4] * 180 / Math.PI;
                        var _ea = c[5] * 180 / Math.PI;
                        // DXF ARC uses degrees, Y-flipped
                        w(0, 'ARC');
                        w(8, '0');
                        w(10, String(c[1].toFixed(3)));
                        w(20, String((-c[2]).toFixed(3)));
                        w(30, '0.0');
                        w(40, String(c[3].toFixed(3)));
                        w(50, String((-_ea).toFixed(1)));
                        w(51, String((-_sa).toFixed(1)));
                        break;
                    case 'R': // rectangle as 4 lines
                        var rx = c[1], ry = c[2], rw = c[3], rh = c[4];
                        w(0, 'LINE');
                        w(8, '0');
                        w(10, String(rx.toFixed(3)));
                        w(20, String((-ry).toFixed(3)));
                        w(30, '0.0');
                        w(11, String((rx + rw).toFixed(3)));
                        w(21, String((-ry).toFixed(3)));
                        w(31, '0.0');
                        w(0, 'LINE');
                        w(8, '0');
                        w(10, String((rx + rw).toFixed(3)));
                        w(20, String((-ry).toFixed(3)));
                        w(30, '0.0');
                        w(11, String((rx + rw).toFixed(3)));
                        w(21, String((-(ry + rh)).toFixed(3)));
                        w(31, '0.0');
                        w(0, 'LINE');
                        w(8, '0');
                        w(10, String((rx + rw).toFixed(3)));
                        w(20, String((-(ry + rh)).toFixed(3)));
                        w(30, '0.0');
                        w(11, String(rx.toFixed(3)));
                        w(21, String((-(ry + rh)).toFixed(3)));
                        w(31, '0.0');
                        w(0, 'LINE');
                        w(8, '0');
                        w(10, String(rx.toFixed(3)));
                        w(20, String((-(ry + rh)).toFixed(3)));
                        w(30, '0.0');
                        w(11, String(rx.toFixed(3)));
                        w(21, String((-ry).toFixed(3)));
                        w(31, '0.0');
                        break;
                    case 'P': // polygon path
                        var pts = c[1];
                        var closed = c[2];
                        for (var pi = 0; pi < pts.length - (closed ? 0 : 1); pi++) {
                            var p1 = pts[pi], p2 = pts[(pi + 1) % pts.length];
                            w(0, 'LINE');
                            w(8, '0');
                            w(10, String(p1[0].toFixed(3)));
                            w(20, String((-p1[1]).toFixed(3)));
                            w(30, '0.0');
                            w(11, String(p2[0].toFixed(3)));
                            w(21, String((-p2[1]).toFixed(3)));
                            w(31, '0.0');
                        }
                        break;
                    case 'T': // text
                        w(0, 'TEXT');
                        w(8, '0');
                        w(10, String(c[1].toFixed(3)));
                        w(20, String((-c[2]).toFixed(3)));
                        w(30, '0.0');
                        w(40, String((c[4] || 0.3).toFixed(3)));
                        w(1, String(c[3]));
                        w(7, 'ARIAL');
                        w(72, 1);
                        w(11, String(c[1].toFixed(3)));
                        w(21, String((-c[2]).toFixed(3)));
                        w(31, '0.0');
                        w(73, 2);
                        break;
                }
            });
            w(0, 'ENDBLK');
            w(8, '0');
        });
    }
    w(0, 'ENDSEC');
    w(0, 'SECTION');
    w(2, 'ENTITIES');
    function ct(s) { return String(s || '').replace(/[^\x20-\x7E]/g, '').substring(0, 200); }
    // DXF HELPERS - Enhanced thick pipes, visible nodes, zigzag flexidrop, reducer symbols, ARIAL text
    function dL(ly, x1, y1, x2, y2, col) { w(0, 'LINE'); w(8, ly); if (col)
        w(62, col); w(10, mmx(x1).toFixed(2)); w(20, mmy(y1).toFixed(2)); w(30, '0.0'); w(11, mmx(x2).toFixed(2)); w(21, mmy(y2).toFixed(2)); w(31, '0.0'); }
    function dC(ly, cx2, cy2, r, col) { w(0, 'CIRCLE'); w(8, ly); if (col)
        w(62, col); w(10, mmx(cx2).toFixed(2)); w(20, mmy(cy2).toFixed(2)); w(30, '0.0'); w(40, (r * sf).toFixed(2)); }
    function dT(ly, tx2, ty2, txt, ht, col) { var c = ct(txt); if (!c)
        return; w(0, 'TEXT'); w(8, ly); if (col)
        w(62, col); w(10, mmx(tx2).toFixed(2)); w(20, mmy(ty2).toFixed(2)); w(30, '0.0'); w(40, String(Math.max(ht || 120, 1))); w(1, c); w(7, 'ARIAL'); }
    function dR(ly, cx2, cy2, hw, hh, col) { dL(ly, cx2 - hw, cy2 - hh, cx2 + hw, cy2 - hh, col); dL(ly, cx2 + hw, cy2 - hh, cx2 + hw, cy2 + hh, col); dL(ly, cx2 + hw, cy2 + hh, cx2 - hw, cy2 + hh, col); dL(ly, cx2 - hw, cy2 + hh, cx2 - hw, cy2 - hh, col); }
    function dPipe(ly, x1, y1, x2, y2, size, col) {
        var dx = x2 - x1, dy = y2 - y1, ln = Math.sqrt(dx * dx + dy * dy);
        if (ln < 0.5)
            return;
        var pw = Math.max(1.5, Math.min(8, size / 20));
        var nx = (-dy / ln) * pw, ny = (dx / ln) * pw;
        dL(ly, x1, y1, x2, y2, col);
        dL(ly, x1 + nx, y1 + ny, x2 + nx, y2 + ny, col);
        dL(ly, x1 - nx, y1 - ny, x2 - nx, y2 - ny, col);
        dL(ly, x1 + nx, y1 + ny, x1 - nx, y1 - ny, col);
        dL(ly, x2 + nx, y2 + ny, x2 - nx, y2 - ny, col);
    }
    function dNode(ly, cx2, cy2, r, col) {
        r = r || 3;
        dC(ly, cx2, cy2, r, col);
        dL(ly, cx2 - r * 0.7, cy2 - r * 0.7, cx2 + r * 0.7, cy2 + r * 0.7, col);
        dL(ly, cx2 + r * 0.7, cy2 - r * 0.7, cx2 - r * 0.7, cy2 + r * 0.7, col);
        dC(ly, cx2, cy2, r * 0.4, col);
    }
    function dZigzag(ly, x1, y1, x2, y2, segs, col) {
        var dx = x2 - x1, dy = y2 - y1, ln = Math.sqrt(dx * dx + dy * dy);
        if (ln < 2)
            return;
        segs = segs || 8;
        var nx = (-dy / ln), ny = (dx / ln);
        var amp = Math.min(4, ln / segs * 0.6);
        var prevX = x1, prevY = y1;
        for (var i = 1; i <= segs; i++) {
            var t = i / segs;
            var bx = x1 + dx * t, by = y1 + dy * t;
            var side = (i % 2 === 0) ? amp : -amp;
            if (i === segs) {
                side = 0;
                bx = x2;
                by = y2;
            }
            var zx = bx + nx * side, zy = by + ny * side;
            dL(ly, prevX, prevY, zx, zy, col);
            prevX = zx;
            prevY = zy;
        }
    }
    function dReducer(ly, cx2, cy2, fromSz, toSz, angle, col) {
        var bigR = Math.max(1.5, (Math.max(fromSz, toSz) / 2 / 1000) * ppm);
        var smR = Math.max(0.8, (Math.min(fromSz, toSz) / 2 / 1000) * ppm);
        var len = (76 / 2 / 1000) * ppm;
        if (len < 1.5)
            len = 1.5;
        var ca = Math.cos(angle || 0), sa = Math.sin(angle || 0);
        var bx1 = cx2 - ca * len, by1 = cy2 - sa * len, bx2 = cx2 + ca * len, by2 = cy2 + sa * len;
        var pnx = -sa, pny = ca;
        dL(ly, bx1 + pnx * bigR, by1 + pny * bigR, bx2 + pnx * smR, by2 + pny * smR, col);
        dL(ly, bx1 - pnx * bigR, by1 - pny * bigR, bx2 - pnx * smR, by2 - pny * smR, col);
        dL(ly, bx1 + pnx * bigR, by1 + pny * bigR, bx1 - pnx * bigR, by1 - pny * bigR, col);
        dL(ly, bx2 + pnx * smR, by2 + pny * smR, bx2 - pnx * smR, by2 - pny * smR, col);
    }
    function dTee(ly, cx2, cy2, r, angle, col) {
        r = r || 4;
        var ca = Math.cos(angle || 0), sa = Math.sin(angle || 0);
        dL(ly, cx2 - ca * r, cy2 - sa * r, cx2 + ca * r, cy2 + sa * r, col);
        dL(ly, cx2, cy2, cx2 + sa * r, cy2 - ca * r, col);
        dC(ly, cx2, cy2, r * 0.5, col);
    }
    function dElbow(ly, cx2, cy2, r, angle, col) {
        r = r || 3.5;
        var ca = Math.cos(angle || 0), sa = Math.sin(angle || 0);
        dL(ly, cx2 - ca * r, cy2 - sa * r, cx2, cy2, col);
        dL(ly, cx2, cy2, cx2 + sa * r, cy2 - ca * r, col);
        dC(ly, cx2, cy2, r * 0.4, col);
    }
    function dLy(tp) { var m = { supply: 'DUCT_SA', 'return': 'DUCT_RA', exhaust: 'DUCT_EA', fresh: 'DUCT_FA', toilet: 'DUCT_TE', kitchen: 'DUCT_KE', tfa: 'DUCT_TFA', utfa: 'DUCT_UTFA' }; return m[tp] || 'DUCT_SA'; }
    function pLy(sys) { if (!PIPE_SYS[sys])
        return '0'; if (PIPE_SYS[sys].isFire) {
        var fm = { FSM: 'FIRE_MAIN', FSB: 'FIRE_BRANCH', FSD: 'FIRE_DROP', FHM: 'FIRE_HYDR', FHB: 'FIRE_HYDR', FST: 'FIRE_STPIPE' };
        return fm[sys] || 'FIRE_MAIN';
    } return 'PIPE_' + sys; }
    function vLy(nm) { for (var i = 0; i < layers.length; i++) {
        if (layers[i][0] === nm)
            return nm;
    } return '0'; }
    // POLYLINE — Closed/open polyline entity (proper CAD outline)
    function dPL(ly, pts, closed, col) { w(0, 'POLYLINE'); w(8, ly); if (col)
        w(62, col); w(66, 1); w(70, closed ? 1 : 0); pts.forEach(function (pt) { w(0, 'VERTEX'); w(8, ly); w(10, mmx(pt.x).toFixed(2)); w(20, mmy(pt.y).toFixed(2)); w(30, '0.0'); }); w(0, 'SEQEND'); w(8, ly); }
    // INSERT — Block reference entity
    function dIns(ly, blk, cx2, cy2, scl, rot, col) { w(0, 'INSERT'); w(8, ly); if (col)
        w(62, col); w(2, blk); w(10, mmx(cx2).toFixed(2)); w(20, mmy(cy2).toFixed(2)); w(30, '0.0'); if (scl && scl !== 1) {
        w(41, scl.toFixed(2));
        w(42, scl.toFixed(2));
    } if (rot)
        w(50, (rot * 180 / Math.PI).toFixed(2)); }
    // ARC — Arc entity for door swings
    function dArc(ly, cx2, cy2, r, sa, ea, col) { w(0, 'ARC'); w(8, ly); if (col)
        w(62, col); w(10, mmx(cx2).toFixed(2)); w(20, mmy(cy2).toFixed(2)); w(30, '0.0'); w(40, (r * sf).toFixed(2)); w(50, sa.toFixed(2)); w(51, ea.toFixed(2)); }
    // DUCTS — POLYLINE closed outline + CENTER linetype centerline
    D.forEach(function (d) {
        var ly = dLy(d.type);
        var hw = (d.height || d.dia || 300) / 2;
        var dx2 = d.end.x - d.start.x, dy2 = d.end.y - d.start.y;
        var ln = Math.sqrt(dx2 * dx2 + dy2 * dy2);
        if (ln < 1)
            return;
        var nx2 = (-dy2 / ln) * (hw / sf), ny2 = (dx2 / ln) * (hw / sf);
        dPL(ly, [{ x: d.start.x + nx2, y: d.start.y + ny2 }, { x: d.end.x + nx2, y: d.end.y + ny2 }, { x: d.end.x - nx2, y: d.end.y - ny2 }, { x: d.start.x - nx2, y: d.start.y - ny2 }], true);
        dL(vLy('DUCT_CL'), d.start.x, d.start.y, d.end.x, d.end.y);
        var dmx2 = (d.start.x + d.end.x) / 2, dmy2 = (d.start.y + d.end.y) / 2;
        var sz = d.shape === 'Round' ? 'D' + d.dia : d.width + 'x' + d.height;
        dT('DUCT_TXT', dmx2, dmy2 - 8 / sf, d.tag + ' ' + sz + (d.cfm ? ' ' + d.cfm + 'CFM' : ''), 100);
    });
    IT.forEach(function (it) { dC('DUCT_FIT', it.x, it.y, 6); dT('DUCT_FIT', it.x + 8, it.y, ct(it.tag || '') + ' ' + ct(it.lb || ''), 80); });
    // PIPES - THICK with parallel walls
    var pipeTH = 150;
    var fireTH = 150;
    var spkTH = 120;
    PP.forEach(function (p) {
        var sys = PIPE_SYS[p.sys];
        if (!sys)
            return;
        var ly = vLy(pLy(p.sys));
        if (p._isFireDrop)
            return;
        dPipe(ly, p.start.x, p.start.y, p.end.x, p.end.y, p.size || 25);
        var pmx2 = (p.start.x + p.end.x) / 2, pmy2 = (p.start.y + p.end.y) / 2;
        var pLen = Math.sqrt(Math.pow(p.end.x - p.start.x, 2) + Math.pow(p.end.y - p.start.y, 2)) / ppm;
        dT('PIPE_TXT', pmx2, pmy2 - 8, p.tag + ' D' + p.size + ' ' + sys.abbr + ' L:' + pLen.toFixed(1) + 'm', sys.isFire ? fireTH : pipeTH);
    });
    // NODE DOTS at pipe junctions
    var _nodeSet = {};
    PP.forEach(function (p) {
        if (p._isFireDrop)
            return;
        var sk = Math.round(p.start.x) + '_' + Math.round(p.start.y);
        var ek = Math.round(p.end.x) + '_' + Math.round(p.end.y);
        if (!_nodeSet[sk])
            _nodeSet[sk] = { x: p.start.x, y: p.start.y, sys: p.sys, count: 0 };
        if (!_nodeSet[ek])
            _nodeSet[ek] = { x: p.end.x, y: p.end.y, sys: p.sys, count: 0 };
        _nodeSet[sk].count++;
        _nodeSet[ek].count++;
    });
    Object.values(_nodeSet).forEach(function (nd) {
        var ly = (PIPE_SYS[nd.sys] && PIPE_SYS[nd.sys].isFire) ? 'FIRE_MAIN' : 'PLMB_FIT';
        var nr = nd.count > 1 ? 4 : 2.5;
        dIns(vLy(ly), 'JNODE', nd.x, nd.y, nr * sf, 0);
    });
    // PIPE FITTINGS - Tee, Elbow, Reducer with proper symbols (no text on fire fittings)
    PF.forEach(function (f) {
        var isFire = (PIPE_SYS[f.sys] && PIPE_SYS[f.sys].isFire);
        var ly = vLy(isFire ? 'FIRE_VLV' : 'PLMB_FIT');
        if (f.tp === 'tee' || f.tp === 'cross') {
            dTee(ly, f.x, f.y, 5, f._angle || 0);
            if (!isFire)
                dT(ly, f.x + 7, f.y - 2, f.tp === 'cross' ? 'Cross' : 'Tee', 80);
        }
        else if (f.tp === 'elbow90' || f.tp === 'elbow45') {
            dElbow(ly, f.x, f.y, 4.5, f._angle || 0);
            if (!isFire)
                dT(ly, f.x + 6, f.y - 2, (f.tp === 'elbow90' ? '90' : '45') + 'deg', 80);
        }
        else if (f.tp === 'reducer') {
            var fromSz = f._fromSize || f.size || 25;
            var toSz = f._toSize || (fromSz > 25 ? 25 : fromSz);
            dReducer(ly, f.x, f.y, fromSz, toSz, f._angle || 0);
            if (!isFire)
                dT(ly, f.x + 8, f.y - 2, ct(f.lb || ('D' + fromSz + '>D' + toSz)), 100);
        }
        else {
            dC(ly, f.x, f.y, 3);
            if (f.lb && !isFire)
                dT(ly, f.x + 5, f.y, ct(f.lb), 70);
        }
    });
    // FIRE DROPS + FLEXIDROP (zigzag)
    PP.forEach(function (p) {
        if (!p._isFireDrop)
            return;
        var pLen = Math.sqrt(Math.pow(p.end.x - p.start.x, 2) + Math.pow(p.end.y - p.start.y, 2)) / ppm;
        if (p._flexidrop && typeof p._flexidrop === 'string' && p._flexidrop.startsWith('FD')) {
            dZigzag('FIRE_FLEX', p.start.x, p.start.y, p.end.x, p.end.y, 10, 30);
            var fmx2 = (p.start.x + p.end.x) / 2, fmy2 = (p.start.y + p.end.y) / 2;
            var fdInfo = (typeof FLEXIDROP_DB !== 'undefined' && FLEXIDROP_DB) ? FLEXIDROP_DB[p._flexidrop] : null;
            var fdLen = fdInfo ? fdInfo.len : pLen;
            dT('FIRE_FLEX', fmx2, fmy2 - 5, p._flexidrop + ' L:' + (typeof fdLen === 'number' ? fdLen.toFixed(1) : pLen.toFixed(1)) + 'm', fireTH * 0.85, 30);
        }
        else {
            dL('FIRE_DROP', p.start.x, p.start.y, p.end.x, p.end.y);
        }
        dT('FIRE_DROP', (p.start.x + p.end.x) / 2, (p.start.y + p.end.y) / 2 + 6, 'FSD DN ' + (p.size || 25) + 'mm', fireTH * 0.8);
        dNode('FIRE_DROP', p.start.x, p.start.y, 2.5);
    });
    // PIPE DROPS
    if (typeof PIPE_DROPS !== 'undefined' && PIPE_DROPS)
        PIPE_DROPS.forEach(function (pd) { if (!pd || pd.x === undefined)
            return; dNode('FIRE_PDROP', pd.x, pd.y, 5); dT('FIRE_PDROP', pd.x + 7, pd.y, ct(pd.sys || '') + (pd.dir === 'down' ? ' DN' : ' UP') + ' ' + pd.height + 'mm', fireTH * 0.8); });
    // SPRINKLERS — INSERT block reference + coverage circle + POLYLINE fixtures
    PX.forEach(function (fx) {
        var info = PLUMB_FIX[fx.fxType];
        if (!info)
            return;
        if (info._isSprinkler) {
            var sr = 3;
            dIns('FIRE_SPK', 'SPK', fx.x, fx.y, sr * sf, 0);
            dT('FIRE_SPK', fx.x + sr + 3, fx.y - 2, ct(fx.tag || ''), spkTH);
            // Coverage circle in DXF
            var _spkType = info._sprinklerType;
            var _spkDB2 = typeof SPRINKLER_DB !== 'undefined' ? SPRINKLER_DB[_spkType] : null;
            if (_spkDB2) {
                var _hz2 = typeof FIRE_HAZARD !== 'undefined' ? FIRE_HAZARD[typeof currentFireHazard !== 'undefined' ? currentFireHazard : 'ordinary_I'] : null;
                var _covArea = _spkDB2.coverage ? (_spkDB2.coverage[typeof currentFireHazard !== 'undefined' ? currentFireHazard : 'ordinary_I'] || 12.1) : 12.1;
                var _covR = Math.sqrt(_covArea / Math.PI) * ppm;
                dC('FIRE_SPK', fx.x, fx.y, _covR, 1);
            }
        }
        else {
            var pw2 = (info.plan?.w || 20) / 2, ph2 = (info.plan?.h || 20) / 2;
            dPL('PLMB_FIX', [{ x: fx.x - pw2, y: fx.y - ph2 }, { x: fx.x + pw2, y: fx.y - ph2 }, { x: fx.x + pw2, y: fx.y + ph2 }, { x: fx.x - pw2, y: fx.y + ph2 }], true);
            dT('PLMB_FIX', fx.x + pw2 + 3, fx.y, ct(fx.tag || '') + ' ' + ct(info.sym || ''), pipeTH);
        }
    });
    // VALVES — INSERT block reference
    PV.forEach(function (v) {
        var isFire = (typeof FIRE_VALVE_DB !== 'undefined') && !!FIRE_VALVE_DB[v.vType];
        var ly = isFire ? 'FIRE_VLV' : 'PLMB_VLV';
        var vr = 5;
        dIns(ly, 'VLV', v.x, v.y, vr * sf, 0);
        dT(ly, v.x + vr + 3, v.y, ct(v.tag || '') + ' ' + ct(v.vType || ''), 100);
    });
    // TEXT
    TX.forEach(function (t) { dT('TXT', t.x, t.y, ct(t.text || t.tag || ''), t.size ? t.size * 2 : 120); });
    if (typeof EL_ANNOTATIONS !== 'undefined' && EL_ANNOTATIONS)
        EL_ANNOTATIONS.forEach(function (an) { if (!an || !an.anchor || !an.text)
            return; dL('TXT', an.anchor.x, an.anchor.y, an.text.x, an.anchor.y); dL('TXT', an.text.x, an.anchor.y, an.text.x, an.text.y); dT('TXT', an.text.x, an.text.y, ct(an.content || ''), 100); });
    MEAS.forEach(function (m) { if (!m || !m.start || !m.end)
        return; dL('DIM', m.start.x, m.start.y, m.end.x, m.end.y); var mx2 = (m.start.x + m.end.x) / 2, my2 = (m.start.y + m.end.y) / 2; dT('DIM', mx2, my2 - 5, String(m.length || '') + 'mm', 80); });
    (typeof AREAS !== 'undefined' && AREAS || []).forEach(function (a) { if (a.points && a.points.length > 1) {
        dPL('AREA', a.points.map(function (pt) { return { x: pt.x, y: pt.y }; }), true);
    }
    else if (a.x !== undefined) {
        dPL('AREA', [{ x: a.x, y: a.y }, { x: a.x + a.w, y: a.y }, { x: a.x + a.w, y: a.y + a.h }, { x: a.x, y: a.y + a.h }], true);
    } });
    // ELECTRICAL
    // ═══ SOCKETS — Proper real-world DXF sizing ═══
    // Helper: convert real mm to canvas coords for DXF positioning
    var _mmToC = 1 / sf; // multiply mm by this to get canvas offset
    if (typeof EL_SOCKETS !== 'undefined' && EL_SOCKETS)
        EL_SOCKETS.forEach(function (sk) {
            var infoS = typeof SOCKET_DB !== 'undefined' ? SOCKET_DB[sk.skType] : null;
            var infoL = typeof LIGHT_DB !== 'undefined' ? LIGHT_DB[sk.skType] : null;
            var info = infoS || infoL;
            var ly = infoL ? 'ELEC_LGT' : 'ELEC_SKT';
            // IEC 60617 symbol via INSERT block reference
            var _iecKey = (typeof _iecKeyFromType === 'function') ? _iecKeyFromType(sk.skType, info) : null;
            if (!_iecKey)
                _iecKey = 'SKT_E';
            // Symbol scale: real-world mm size
            var mods = info ? info.modules || 1 : 1;
            var isSensor = info && info._isSensor;
            var realSz = isSensor ? 80 : Math.max(25 * mods, 40);
            var symScale = realSz * 0.5; // scale factor for INSERT (mm in DXF)
            dIns(ly, 'IEC_' + _iecKey, sk.x, sk.y, symScale * sf, sk._angle ? sk._angle * 180 / Math.PI : 0);
            // Tag (text height 3mm in DXF)
            var tagOff = realSz / 2 * _mmToC + 2 * _mmToC;
            dT(ly, sk.x, sk.y + tagOff, ct(sk.tag || ''), 3);
            var typeTxt = info ? (ct(info.name || sk.skType || '')) : ct(sk.skType || '');
            if (typeTxt)
                dT(ly, sk.x, sk.y + tagOff + 4 * _mmToC, typeTxt, 2.5);
        });
    // ═══ DISTRIBUTION BOARDS — Real-world DXF sizing ═══
    if (typeof EL_DBS !== 'undefined' && EL_DBS)
        EL_DBS.forEach(function (db) {
            var dbInfo = typeof DB_DB !== 'undefined' ? DB_DB[db.dbType] : null;
            var lgd = dbInfo?.legrand;
            var dbWmm = lgd ? lgd.w : 250;
            var dbHmm = lgd ? lgd.h : 350;
            var dbSz = Math.max(dbWmm, dbHmm, 200);
            var symScale = dbSz * 0.4;
            var _dbIecKey = (dbInfo && (dbInfo.type === 'TPN' || dbInfo.type === 'ETPN')) ? 'DB_TPN' : 'DB_SPN';
            dIns('ELEC_DB', 'IEC_' + _dbIecKey, db.x, db.y, symScale * sf, 0);
            // Tag (4mm text)
            var tagOff = dbSz / 2 * _mmToC + 3 * _mmToC;
            dT('ELEC_DB', db.x, db.y + tagOff, ct(db.tag || ''), 4);
            var dbType = dbInfo ? ct(dbInfo.name || db.dbType || '') : ct(db.dbType || '');
            if (dbType)
                dT('ELEC_DB', db.x, db.y + tagOff + 5 * _mmToC, dbType + ' ' + (dbInfo ? (dbInfo.ways || '') + 'W' : ''), 2.5);
        });
    if (typeof EL_RACEWAYS !== 'undefined' && EL_RACEWAYS)
        EL_RACEWAYS.forEach(function (rw) { dL('ELEC_RW', rw.start.x, rw.start.y, rw.end.x, rw.end.y); });
    if (typeof EL_CTRAYS !== 'undefined' && EL_CTRAYS)
        EL_CTRAYS.forEach(function (ctr2) { dL('ELEC_CT', ctr2.start.x, ctr2.start.y, ctr2.end.x, ctr2.end.y); });
    if (typeof EL_CEILTRUNKS !== 'undefined' && EL_CEILTRUNKS)
        EL_CEILTRUNKS.forEach(function (tk2) { dL('CEIL_TRUNK', tk2.start.x, tk2.start.y, tk2.end.x, tk2.end.y); });
    // LOW VOLTAGE — Real-world sizing
    if (typeof LV_DEVICES !== 'undefined' && LV_DEVICES)
        LV_DEVICES.forEach(function (dev) {
            var info = (typeof LV_DEVICE_DB !== 'undefined') ? LV_DEVICE_DB[dev.devType] : null;
            if (!info)
                return;
            var ly = 'LV_MISC';
            if (info.cat === 'FAS' || info.cat === 'HSSD')
                ly = 'LV_FAS';
            else if (info.cat === 'PA')
                ly = 'LV_PA';
            else if (info.cat === 'ACS')
                ly = 'LV_ACS';
            else if (info.cat === 'CCTV')
                ly = 'LV_CCTV';
            else if (info.cat === 'BMS')
                ly = 'LV_BMS';
            ly = vLy(ly);
            var dt = dev.devType || '';
            var isFACP = dt.indexOf('FACP') >= 0;
            var isMCP = dt.indexOf('MCP') >= 0;
            var isHD = dt.indexOf('HD') >= 0 && dt.indexOf('HSSD') < 0;
            var isSD = dt.indexOf('SD') >= 0 || isHD;
            var isHorn = dt.indexOf('HORN') >= 0 || dt.indexOf('SOUNDER') >= 0;
            var isStrobe = dt.indexOf('STROBE') >= 0;
            var isHornStrobe = (dt.indexOf('HORN') >= 0 && dt.indexOf('STROBE') >= 0);
            var isDuct = dt.indexOf('DUCT') >= 0;
            var isBeam = dt.indexOf('BEAM') >= 0 || dt.indexOf('BD') >= 0;
            var isSPK = info.cat === 'PA';
            var isCCTV = info.cat === 'CCTV';
            // NFPA 170 symbol mapping for LV devices
            var _lvIecKey = 'FAS_SD';
            if (isFACP)
                _lvIecKey = 'FAS_FACP';
            else if (isMCP)
                _lvIecKey = 'FAS_MCP';
            else if (isHornStrobe)
                _lvIecKey = 'FAS_HORN_STROBE';
            else if (isHorn)
                _lvIecKey = 'FAS_HORN';
            else if (isStrobe)
                _lvIecKey = 'FAS_STROBE';
            else if (isDuct)
                _lvIecKey = 'FAS_DUCTDET';
            else if (isBeam)
                _lvIecKey = 'FAS_BEAM';
            else if (isSPK)
                _lvIecKey = 'PA_SPK';
            else if (isCCTV)
                _lvIecKey = 'CCTV_CAM';
            else if (isHD)
                _lvIecKey = 'FAS_HD';
            else if (isSD)
                _lvIecKey = 'FAS_SD';
            // Real-world mm sizes for scale
            var pwMM = isFACP ? 200 : isMCP ? 80 : isSD ? 60 : 80;
            var symScale = pwMM * 0.4;
            dIns(ly, 'IEC_' + _lvIecKey, dev.x, dev.y, symScale * sf, 0);
            dT(ly, dev.x, dev.y + pwMM / 2 * _mmToC + 3 * _mmToC, ct(dev.tag || '') + ' ' + ct(info.sym || dev.devType || ''), 3);
        });
    if (typeof LV_WIRES !== 'undefined' && LV_WIRES)
        LV_WIRES.forEach(function (wr) { if (!wr || !wr.from || !wr.to)
            return; dL('LV_MISC', wr.from.x, wr.from.y, wr.to.x, wr.to.y); });
    // FAS/LV LOOP WIRES — Auto-generated SLC loop connections
    if (typeof LV_DEVICES !== 'undefined' && LV_DEVICES && LV_DEVICES.length > 1) {
        var _fasDevs = LV_DEVICES.filter(function (d) { var info = typeof LV_DEVICE_DB !== 'undefined' ? LV_DEVICE_DB[d.devType] : null; return info && (info.cat === 'FAS' || info.cat === 'HSSD'); });
        // Sort by loop order or by position
        _fasDevs.sort(function (a, b) { return (a._loopOrder || 0) - (b._loopOrder || 0) || (a.x - b.x) || (a.y - b.y); });
        for (var _fi = 0; _fi < _fasDevs.length - 1; _fi++) {
            dL('LV_FAS', _fasDevs[_fi].x, _fasDevs[_fi].y, _fasDevs[_fi + 1].x, _fasDevs[_fi + 1].y, 1);
        }
    }
    // CIRCUIT LOOP WIRES — Electrical circuit connections
    if (typeof EL_CIRCUITS !== 'undefined' && EL_CIRCUITS && EL_CIRCUITS.length) {
        EL_CIRCUITS.forEach(function (ckt) {
            if (!ckt || !ckt.sockets || ckt.sockets.length < 2)
                return;
            var pts = [];
            ckt.sockets.forEach(function (sid) {
                if (!EL_SOCKETS)
                    return;
                for (var si2 = 0; si2 < EL_SOCKETS.length; si2++) {
                    var s2 = EL_SOCKETS[si2];
                    if (s2.id == sid || String(s2.id) == String(sid)) {
                        pts.push({ x: s2.x, y: s2.y });
                        break;
                    }
                }
            });
            if (pts.length < 2)
                return;
            pts.sort(function (a, b) { return a.x - b.x || (a.y - b.y); });
            for (var ci2 = 0; ci2 < pts.length - 1; ci2++) {
                dL('ELEC_CKT', pts[ci2].x, pts[ci2].y, pts[ci2 + 1].x, pts[ci2 + 1].y);
            }
        });
    }
    // FAS COVERAGE CIRCLES — Device coverage areas
    if (typeof LV_DEVICES !== 'undefined' && LV_DEVICES && typeof FAS_COVERAGE_RULES !== 'undefined') {
        LV_DEVICES.forEach(function (dev) {
            var rule = FAS_COVERAGE_RULES[dev.devType];
            if (!rule || rule.maxSpacing <= 0)
                return;
            var covR = rule.maxSpacing / 2 / 1000 * ppm;
            dC('LV_FAS', dev.x, dev.y, covR, 1);
        });
    }
    // VRF + EQUIPMENT — Real-world sizing
    if (typeof VRF_UNITS !== 'undefined' && VRF_UNITS)
        VRF_UNITS.forEach(function (vu) {
            var info = (typeof VRF_DB !== 'undefined') ? VRF_DB[vu.vrfType] : null;
            // VRF IDU: ~300x200mm, ODU: ~800x400mm typical
            var pwMM2 = info ? (info.plan?.w || 40) * 10 : 300, phMM2 = info ? (info.plan?.h || 40) * 10 : 200;
            var pw2 = pwMM2 / 2 * _mmToC, ph2 = phMM2 / 2 * _mmToC;
            dPL('VRF_UNIT', [{ x: vu.x - pw2, y: vu.y - ph2 }, { x: vu.x + pw2, y: vu.y - ph2 }, { x: vu.x + pw2, y: vu.y + ph2 }, { x: vu.x - pw2, y: vu.y + ph2 }], true);
            dL('VRF_UNIT', vu.x - pw2, vu.y - ph2, vu.x + pw2, vu.y + ph2);
            dT('VRF_UNIT', vu.x, vu.y + ph2 + 3 * _mmToC, ct(vu.tag || ''), 3);
        });
    if (typeof EQ_GT !== 'undefined' && EQ_GT)
        EQ_GT.forEach(function (eq) {
            var eqW = 200 / 2 * _mmToC, eqH = 150 / 2 * _mmToC;
            dPL('EQUIP', [{ x: eq.x - eqW, y: eq.y - eqH }, { x: eq.x + eqW, y: eq.y - eqH }, { x: eq.x + eqW, y: eq.y + eqH }, { x: eq.x - eqW, y: eq.y + eqH }], true);
            dT('EQUIP', eq.x, eq.y + eqH + 3 * _mmToC, ct(eq.tag || ''), 3);
        });
    if (typeof EQ_LS !== 'undefined' && EQ_LS)
        EQ_LS.forEach(function (eq) {
            var elW = 200 / 2 * _mmToC, elH = 150 / 2 * _mmToC;
            dPL('EQUIP', [{ x: eq.x - elW, y: eq.y - elH }, { x: eq.x + elW, y: eq.y - elH }, { x: eq.x + elW, y: eq.y + elH }, { x: eq.x - elW, y: eq.y + elH }], true);
            dT('EQUIP', eq.x, eq.y + elH + 3 * _mmToC, ct(eq.tag || ''), 3);
        });
    // FLOW ARROWS — Proper filled 15° arrowheads, visible in CAD
    if (typeof FLOW_ARROWS !== 'undefined' && FLOW_ARROWS)
        FLOW_ARROWS.forEach(function (fa) {
            if (!fa || fa.x === undefined)
                return;
            var ly = vLy(pLy(fa.sys));
            var ang = fa.angle || 0;
            var aLen = 12; // Arrow shaft length (px)
            var ahLen = 6; // Arrowhead length (px)
            var ahAng = 15 * Math.PI / 180; // 15 degree half-angle
            // Arrow shaft: from base to tip
            var tipX = fa.x + aLen * Math.cos(ang), tipY = fa.y + aLen * Math.sin(ang);
            dL(ly, fa.x, fa.y, tipX, tipY);
            // 15° filled arrowhead — 2 barb lines + closing line = triangle
            var backAng = ang + Math.PI;
            var barb1X = tipX + ahLen * Math.cos(backAng + ahAng), barb1Y = tipY + ahLen * Math.sin(backAng + ahAng);
            var barb2X = tipX + ahLen * Math.cos(backAng - ahAng), barb2Y = tipY + ahLen * Math.sin(backAng - ahAng);
            dL(ly, tipX, tipY, barb1X, barb1Y); // Left barb
            dL(ly, tipX, tipY, barb2X, barb2Y); // Right barb
            dL(ly, barb1X, barb1Y, barb2X, barb2Y); // Close triangle base
            // Fill triangle with SOLID hatch (cross lines for visual fill in DXF R12)
            var midBarbX = (barb1X + barb2X) / 2, midBarbY = (barb1Y + barb2Y) / 2;
            dL(ly, tipX, tipY, midBarbX, midBarbY); // Center fill line
            dL(ly, (tipX + barb1X) / 2, (tipY + barb1Y) / 2, (tipX + barb2X) / 2, (tipY + barb2Y) / 2); // Cross fill
        });
    // PIPE SECTION DATA — Velocity + Pressure Loss annotations on each pipe
    PP.forEach(function (p) {
        if (p._isFireDrop)
            return;
        if (!p._velocity && !p._pressureLoss)
            return;
        var sys = PIPE_SYS[p.sys];
        if (!sys)
            return;
        var ly = vLy(pLy(p.sys));
        var mx = (p.start.x + p.end.x) / 2, my = (p.start.y + p.end.y) / 2;
        var vel = p._velocity || 0;
        var pLoss = p._pressureLoss || 0;
        var pAvail = p._pressureAvail || 0;
        // Velocity + pressure loss text below pipe
        dT('PIPE_TXT', mx, my + 12, 'V:' + vel.toFixed(2) + 'm/s dP:' + pLoss.toFixed(3) + 'bar', 100);
        // Available pressure
        dT('PIPE_TXT', mx, my + 22, 'Pavail:' + pAvail.toFixed(2) + 'bar E:' + (p.elev || 0) + 'mm', 90);
    });
    // NODE ANNOTATIONS — Pressure + Elevation at pipe junctions
    if (window._calcNodeAnnotations && window._calcNodeAnnotations.length) {
        window._calcNodeAnnotations.forEach(function (nd) {
            var ly = (PIPE_SYS[nd.sys] && PIPE_SYS[nd.sys].isFire) ? 'FIRE_MAIN' : 'PLMB_FIT';
            ly = vLy(ly);
            // Node circle
            dC(ly, nd.x, nd.y, 3);
            // Pressure + elevation text
            dT(ly, nd.x + 6, nd.y - 3, 'P:' + nd.pAvail + 'bar', 90);
            dT(ly, nd.x + 6, nd.y + 5, 'E:' + nd.elev + 'mm', 80);
        });
    }
    // PIPE CALC ANNOTATIONS from canvas
    if (window._calcAnnotations && window._calcAnnotations.length) {
        window._calcAnnotations.forEach(function (ca) {
            var ly = vLy(pLy(ca.sys));
            // Additional section data if not already covered above
        });
    }
    // ═══ ARCHITECTURE ELEMENTS → DXF ═══
    // Walls / Partitions / Glazing
    if (typeof ARCH_WALLS !== 'undefined' && ARCH_WALLS.length) {
        ARCH_WALLS.forEach(function (aw) {
            var ly = vLy('ARCH_WALL');
            var p1 = aw.p1, p2 = aw.p2, thk = (aw.thickness || 230) / 2 / 1000 * ppm;
            var dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.sqrt(dx * dx + dy * dy);
            if (len < 1)
                return;
            var nx = -dy / len * thk, ny = dx / len * thk;
            // Wall outline as closed POLYLINE
            dPL(ly, [{ x: p1.x + nx, y: p1.y + ny }, { x: p2.x + nx, y: p2.y + ny }, { x: p2.x - nx, y: p2.y - ny }, { x: p1.x - nx, y: p1.y - ny }], true);
            // Centerline on CENTER linetype layer
            dL(vLy('DUCT_CL'), p1.x, p1.y, p2.x, p2.y);
            // Wall tag
            var mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
            var wLen = Math.sqrt(Math.pow((p2.x - p1.x) * sf, 2) + Math.pow((p2.y - p1.y) * sf, 2));
            dT(ly, mx, my, (aw.tag || 'W') + ' ' + (wLen / 1000).toFixed(2) + 'm ' + (aw.thickness || 230) + 'mm', 60);
        });
    }
    // Doors
    if (typeof ARCH_DOORS !== 'undefined' && ARCH_DOORS.length) {
        ARCH_DOORS.forEach(function (ad) {
            var ly = vLy('ARCH_DOOR');
            var r = (ad.width || 900) / 1000 * ppm / 2;
            // Door swing ARC (quarter circle) + door panel line
            dArc(ly, ad.x, ad.y, r, 0, 90);
            dL(ly, ad.x, ad.y, ad.x + r, ad.y);
            dT(ly, ad.x, ad.y + r * 0.5 + 4, (ad.tag || 'D') + ' ' + (ad.width || 900) + 'x' + (ad.height || 2100), 50);
        });
    }
    // Windows
    if (typeof ARCH_WINDOWS !== 'undefined' && ARCH_WINDOWS.length) {
        ARCH_WINDOWS.forEach(function (aw2) {
            var ly = vLy('ARCH_WINDOW');
            var ww = (aw2.width || 1200) / 1000 * ppm / 2;
            dL(ly, aw2.x - ww, aw2.y - 2, aw2.x + ww, aw2.y - 2);
            dL(ly, aw2.x - ww, aw2.y + 2, aw2.x + ww, aw2.y + 2);
            dL(ly, aw2.x - ww, aw2.y - 2, aw2.x - ww, aw2.y + 2);
            dL(ly, aw2.x + ww, aw2.y - 2, aw2.x + ww, aw2.y + 2);
            dT(ly, aw2.x, aw2.y + 6, (aw2.tag || 'W') + ' ' + (aw2.width || 1200) + '×' + (aw2.height || 1500), 50);
        });
    }
    // False Ceilings
    if (typeof ARCH_FALSECEILS !== 'undefined' && ARCH_FALSECEILS.length) {
        ARCH_FALSECEILS.forEach(function (fc) {
            var area = fc.areaRef;
            if (!area || !area.pts || area.pts.length < 3)
                return;
            var ly = vLy('ARCH_FC');
            // FC boundary as closed POLYLINE
            dPL(ly, area.pts.map(function (pt) { return { x: pt.x, y: pt.y }; }), true);
            // Grid lines within FC
            var props = fc.props;
            if (props && props.gridW > 0 && (props.cat === 'Grid' || props.cat === 'Baffle')) {
                var fmnX = Infinity, fmnY = Infinity, fmxX = -Infinity, fmxY = -Infinity;
                area.pts.forEach(function (pt) { fmnX = Math.min(fmnX, pt.x); fmnY = Math.min(fmnY, pt.y); fmxX = Math.max(fmxX, pt.x); fmxY = Math.max(fmxY, pt.y); });
                if (props.cat === 'Grid' && props.gridH > 0) {
                    var gW = props.gridW / 1000 * ppm, gH = props.gridH / 1000 * ppm;
                    if (gW > 2 && gH > 2) {
                        for (var gx = fmnX; gx <= fmxX; gx += gW)
                            dL(ly, gx, fmnY, gx, fmxY);
                        for (var gy = fmnY; gy <= fmxY; gy += gH)
                            dL(ly, fmnX, gy, fmxX, gy);
                    }
                }
                else if (props.cat === 'Baffle') {
                    var bW2 = (props.baffleW || props.gridW || 50) / 1000 * ppm;
                    var bGap2 = (props.baffleGap || 75) / 1000 * ppm;
                    var bSt2 = bW2 + bGap2;
                    var bDir2 = props.baffleDir || 'V';
                    if (bSt2 > 1) {
                        if (bDir2 === 'V') {
                            for (var bx3 = fmnX; bx3 <= fmxX; bx3 += bSt2)
                                dL(ly, bx3, fmnY, bx3, fmxY);
                        }
                        else if (bDir2 === 'H') {
                            for (var by3 = fmnY; by3 <= fmxY; by3 += bSt2)
                                dL(ly, fmnX, by3, fmxX, by3);
                        }
                        else if (bDir2 === 'D1') {
                            var _ds = Math.max(fmxX - fmnX, fmxY - fmnY) * 1.5;
                            for (var _bd = 0; _bd <= _ds * 2; _bd += bSt2) {
                                var _dO = _bd - _ds;
                                dL(ly, fmnX + _dO, fmnY, fmnX + _dO + (fmxY - fmnY), fmxY);
                            }
                        }
                        else if (bDir2 === 'D2') {
                            var _ds2 = Math.max(fmxX - fmnX, fmxY - fmnY) * 1.5;
                            for (var _bd2 = 0; _bd2 <= _ds2 * 2; _bd2 += bSt2) {
                                var _dO2 = _bd2 - _ds2;
                                dL(ly, fmnX + _dO2, fmxY, fmnX + _dO2 + (fmxY - fmnY), fmnY);
                            }
                        }
                        else if (bDir2 === 'R') {
                            var _rc = (fmnX + fmxX) / 2, _ry = (fmnY + fmxY) / 2, _mr = Math.max(fmxX - fmnX, fmxY - fmnY) / 2, _as = Math.atan2(bSt2, _mr);
                            if (_as < 0.01)
                                _as = 0.01;
                            for (var _a = 0; _a < Math.PI * 2; _a += _as)
                                dL(ly, _rc, _ry, _rc + Math.cos(_a) * _mr, _ry + Math.sin(_a) * _mr);
                        }
                    }
                }
            }
            // FC label
            var cx3 = (fmnX + fmxX) / 2 || area.pts[0].x, cy3 = (fmnY + fmxY) / 2 || area.pts[0].y;
            dT(ly, cx3, cy3, (fc.tag || 'FC') + ' ' + props.name, 80);
            dT(ly, cx3, cy3 + 8, 'EL:' + (props.fcHeight || 2700) + 'mm', 50);
        });
    }
    // Stairs
    if (typeof ARCH_STAIRS !== 'undefined' && ARCH_STAIRS.length) {
        ARCH_STAIRS.forEach(function (st) {
            var ly = vLy('ARCH_STAIR');
            dPL(ly, [{ x: st.x - 20, y: st.y - 20 }, { x: st.x + 20, y: st.y - 20 }, { x: st.x + 20, y: st.y + 20 }, { x: st.x - 20, y: st.y + 20 }], true);
            dT(ly, st.x, st.y, (st.tag || 'ST'), 60);
        });
    }
    // ═══ GAS SUPPRESSION PIPES ═══
    if (typeof GAS_PIPES !== 'undefined' && GAS_PIPES && GAS_PIPES.length) {
        GAS_PIPES.forEach(function (gp) {
            dPipe('GAS_PIPE', gp.start.x, gp.start.y, gp.end.x, gp.end.y, gp.dn || 40, 1);
            var mx = (gp.start.x + gp.end.x) / 2, my = (gp.start.y + gp.end.y) / 2;
            dT('GAS_PIPE', mx, my - 4 * _mmToC, gp.id + ' DN' + (gp.dn || 40) + ' ' + (gp.agent || ''), 3);
        });
    }
    // ═══ VESDA/HSSD CONDUITS ═══
    if (typeof VESDA_CONDUITS !== 'undefined' && VESDA_CONDUITS && VESDA_CONDUITS.length) {
        VESDA_CONDUITS.forEach(function (vc) {
            dL('VESDA_CDT', vc.start.x, vc.start.y, vc.end.x, vc.end.y);
            var mx = (vc.start.x + vc.end.x) / 2, my = (vc.start.y + vc.end.y) / 2;
            dT('VESDA_CDT', mx, my - 3 * _mmToC, vc.id + ' DN' + (vc.dn || 25), 2.5);
        });
    }
    // ═══ ELECTRICAL CIRCUIT LOOPS — Properly scaled ═══
    if (typeof EL_CIRCUITS !== 'undefined' && EL_CIRCUITS && EL_CIRCUITS.length) {
        EL_CIRCUITS.forEach(function (ckt) {
            if (!ckt || !ckt.sockets || ckt.sockets.length === 0)
                return;
            var pts = [];
            ckt.sockets.forEach(function (sid) {
                if (typeof EL_SOCKETS === 'undefined' || !EL_SOCKETS)
                    return;
                for (var si = 0; si < EL_SOCKETS.length; si++) {
                    var s = EL_SOCKETS[si];
                    if (s.id == sid || String(s.id) == String(sid) || s.id + '_' + ckt.sys == sid) {
                        pts.push({ x: s.x, y: s.y });
                        break;
                    }
                }
            });
            if (pts.length === 0)
                return;
            var _phCol = ckt.phase === 'R' ? 1 : ckt.phase === 'Y' ? 2 : 5;
            var cktTag = ckt.loopTag || '';
            if (!cktTag && ckt.dbTag) {
                cktTag = ckt.dbTag + '-' + (ckt.phase || 'R') + (ckt.phaseNo || ckt.cktNo || 1) + '-' + (ckt.totalWatts || 0) + 'W';
            }
            if (pts.length >= 2) {
                pts.sort(function (a, b) { return a.x - b.x || (a.y - b.y); });
                for (var ci = 0; ci < pts.length - 1; ci++) {
                    dL('ELEC_CKT', pts[ci].x, pts[ci].y, pts[ci + 1].x, pts[ci + 1].y, _phCol);
                }
                for (var pi = 0; pi < pts.length; pi++) {
                    dC('ELEC_CKT', pts[pi].x, pts[pi].y, 15 * _mmToC, _phCol); // 15mm dot
                }
            }
            if (cktTag) {
                var midIdx = Math.floor(pts.length / 2);
                var tagX = pts.length >= 2 ? (pts[midIdx - 1].x + pts[midIdx].x) / 2 : pts[0].x + 4 * _mmToC;
                var tagY = pts.length >= 2 ? Math.min(pts[midIdx - 1].y, pts[midIdx].y) - 6 * _mmToC : pts[0].y - 4 * _mmToC;
                dT('ELEC_CKT', tagX, tagY, ct(cktTag), 3, _phCol); // 3mm text
                if (typeof CABLE_DB !== 'undefined' && ckt.wire && CABLE_DB[ckt.wire]) {
                    var cbl = CABLE_DB[ckt.wire];
                    dT('ELEC_CKT', tagX, tagY + 5 * _mmToC, ct(cbl.name + ' ' + cbl.material + ' ' + (ckt.conduit || '')), 2, _phCol);
                }
            }
        });
    }
    // ═══ FAS / LV LOOPS — Fire Alarm Loop Wiring ═══
    if (typeof LV_LOOPS !== 'undefined' && LV_LOOPS && LV_LOOPS.length) {
        LV_LOOPS.forEach(function (lp) {
            if (!lp || !lp.devices || lp.devices.length < 2)
                return;
            var pts = [];
            lp.devices.forEach(function (did) {
                if (typeof LV_DEVICES === 'undefined' || !LV_DEVICES)
                    return;
                for (var li = 0; li < LV_DEVICES.length; li++) {
                    if (LV_DEVICES[li].id == did || String(LV_DEVICES[li].id) == String(did)) {
                        pts.push({ x: LV_DEVICES[li].x, y: LV_DEVICES[li].y });
                        break;
                    }
                }
            });
            if (pts.length < 2)
                return;
            var loopCol = lp.color === '#F44336' ? 1 : lp.color === '#4CAF50' ? 3 : lp.color === '#2196F3' ? 5 : lp.color === '#FF9800' ? 2 : 6;
            for (var fi = 0; fi < pts.length - 1; fi++) {
                dL('LV_FAS', pts[fi].x, pts[fi].y, pts[fi + 1].x, pts[fi + 1].y, loopCol);
            }
            if (lp.tag) {
                dT('LV_FAS', pts[0].x + 4 * _mmToC, pts[0].y - 4 * _mmToC, ct(lp.tag || ''), 3, loopCol);
            }
        });
    }
    // Also export FAS device-to-FACP connections if no explicit loops
    if (typeof LV_DEVICES !== 'undefined' && LV_DEVICES && (!LV_LOOPS || !LV_LOOPS.length)) {
        var _facps = {};
        LV_DEVICES.forEach(function (d) { if (d._facpId && d._fasAddr) {
            if (!_facps[d._facpId])
                _facps[d._facpId] = [];
            _facps[d._facpId].push(d);
        } });
        Object.keys(_facps).forEach(function (fid) {
            var devs = _facps[fid];
            var facp = null;
            LV_DEVICES.forEach(function (d) { if (String(d.id) == String(fid))
                facp = d; });
            if (!facp || devs.length < 1)
                return;
            devs.sort(function (a, b) { return (a._fasAddr || 0) - (b._fasAddr || 0); });
            dL('LV_FAS', facp.x, facp.y, devs[0].x, devs[0].y, 1);
            for (var di = 0; di < devs.length - 1; di++) {
                dL('LV_FAS', devs[di].x, devs[di].y, devs[di + 1].x, devs[di + 1].y, 1);
            }
        });
    }
    // ═══ TITLE BLOCK BORDER — Professional CAD frame ═══
    if (withLayout) {
        var _tbM = 300;
        // Outer border
        w(0, 'LINE');
        w(8, 'TITLE');
        w(10, (xn + 100).toFixed(2));
        w(20, (yn + 100).toFixed(2));
        w(30, '0.0');
        w(11, (xx - 100).toFixed(2));
        w(21, (yn + 100).toFixed(2));
        w(31, '0.0');
        w(0, 'LINE');
        w(8, 'TITLE');
        w(10, (xx - 100).toFixed(2));
        w(20, (yn + 100).toFixed(2));
        w(30, '0.0');
        w(11, (xx - 100).toFixed(2));
        w(21, (yx - 100).toFixed(2));
        w(31, '0.0');
        w(0, 'LINE');
        w(8, 'TITLE');
        w(10, (xx - 100).toFixed(2));
        w(20, (yx - 100).toFixed(2));
        w(30, '0.0');
        w(11, (xn + 100).toFixed(2));
        w(21, (yx - 100).toFixed(2));
        w(31, '0.0');
        w(0, 'LINE');
        w(8, 'TITLE');
        w(10, (xn + 100).toFixed(2));
        w(20, (yx - 100).toFixed(2));
        w(30, '0.0');
        w(11, (xn + 100).toFixed(2));
        w(21, (yn + 100).toFixed(2));
        w(31, '0.0');
        // Inner border
        w(0, 'LINE');
        w(8, 'TITLE');
        w(10, (xn + 200).toFixed(2));
        w(20, (yn + 200).toFixed(2));
        w(30, '0.0');
        w(11, (xx - 200).toFixed(2));
        w(21, (yn + 200).toFixed(2));
        w(31, '0.0');
        w(0, 'LINE');
        w(8, 'TITLE');
        w(10, (xx - 200).toFixed(2));
        w(20, (yn + 200).toFixed(2));
        w(30, '0.0');
        w(11, (xx - 200).toFixed(2));
        w(21, (yx - 200).toFixed(2));
        w(31, '0.0');
        w(0, 'LINE');
        w(8, 'TITLE');
        w(10, (xx - 200).toFixed(2));
        w(20, (yx - 200).toFixed(2));
        w(30, '0.0');
        w(11, (xn + 200).toFixed(2));
        w(21, (yx - 200).toFixed(2));
        w(31, '0.0');
        w(0, 'LINE');
        w(8, 'TITLE');
        w(10, (xn + 200).toFixed(2));
        w(20, (yx - 200).toFixed(2));
        w(30, '0.0');
        w(11, (xn + 200).toFixed(2));
        w(21, (yn + 200).toFixed(2));
        w(31, '0.0');
        // Title block box (bottom-right corner)
        var _tbW = 3000, _tbH = 1200;
        var _tbX = xx - 200 - _tbW, _tbY = yn + 200;
        w(0, 'LINE');
        w(8, 'TITLE');
        w(10, _tbX.toFixed(2));
        w(20, _tbY.toFixed(2));
        w(30, '0.0');
        w(11, (xx - 200).toFixed(2));
        w(21, _tbY.toFixed(2));
        w(31, '0.0');
        w(0, 'LINE');
        w(8, 'TITLE');
        w(10, _tbX.toFixed(2));
        w(20, (_tbY + _tbH).toFixed(2));
        w(30, '0.0');
        w(11, (xx - 200).toFixed(2));
        w(21, (_tbY + _tbH).toFixed(2));
        w(31, '0.0');
        w(0, 'LINE');
        w(8, 'TITLE');
        w(10, _tbX.toFixed(2));
        w(20, _tbY.toFixed(2));
        w(30, '0.0');
        w(11, _tbX.toFixed(2));
        w(21, (_tbY + _tbH).toFixed(2));
        w(31, '0.0');
        // Horizontal dividers in title block
        w(0, 'LINE');
        w(8, 'TITLE');
        w(10, _tbX.toFixed(2));
        w(20, (_tbY + _tbH - 350).toFixed(2));
        w(30, '0.0');
        w(11, (xx - 200).toFixed(2));
        w(21, (_tbY + _tbH - 350).toFixed(2));
        w(31, '0.0');
        w(0, 'LINE');
        w(8, 'TITLE');
        w(10, _tbX.toFixed(2));
        w(20, (_tbY + 250).toFixed(2));
        w(30, '0.0');
        w(11, (xx - 200).toFixed(2));
        w(21, (_tbY + 250).toFixed(2));
        w(31, '0.0');
        // Title block text
        w(0, 'TEXT');
        w(8, 'TITLE');
        w(10, (_tbX + 80).toFixed(2));
        w(20, (_tbY + _tbH - 200).toFixed(2));
        w(30, '0.0');
        w(40, '250');
        w(1, 'MAARS TECH ENGINEERS');
        w(7, 'ARIAL');
        w(0, 'TEXT');
        w(8, 'TITLE');
        w(10, (_tbX + 80).toFixed(2));
        w(20, (_tbY + _tbH - 550).toFixed(2));
        w(30, '0.0');
        w(40, '150');
        w(1, 'MEP LAYOUT - FULL SYSTEMS');
        w(7, 'ARIAL');
        w(0, 'TEXT');
        w(8, 'TITLE');
        w(10, (_tbX + 80).toFixed(2));
        w(20, (_tbY + _tbH - 750).toFixed(2));
        w(30, '0.0');
        w(40, '100');
        w(1, 'Date: ' + new Date().toISOString().slice(0, 10));
        w(7, 'ARIAL');
        w(0, 'TEXT');
        w(8, 'TITLE');
        w(10, (_tbX + 1500).toFixed(2));
        w(20, (_tbY + _tbH - 750).toFixed(2));
        w(30, '0.0');
        w(40, '100');
        w(1, 'Rev: ' + (typeof _boqRevision !== 'undefined' ? _boqRevision : 'R0'));
        w(7, 'ARIAL');
        w(0, 'TEXT');
        w(8, 'TITLE');
        w(10, (_tbX + 80).toFixed(2));
        w(20, (_tbY + 80).toFixed(2));
        w(30, '0.0');
        w(40, '80');
        w(1, 'Developed by MAARS TECH ENGINEERS');
        w(7, 'ARIAL');
        // Drawing summary in title block
        var _sumTxt = 'D:' + D.length + ' P:' + PP.length + ' SPK:' + PX.filter(function (f) { return PLUMB_FIX[f.fxType] && PLUMB_FIX[f.fxType]._isSprinkler; }).length;
        w(0, 'TEXT');
        w(8, 'TITLE');
        w(10, (_tbX + 80).toFixed(2));
        w(20, (_tbY + _tbH - 950).toFixed(2));
        w(30, '0.0');
        w(40, '80');
        w(1, _sumTxt);
        w(7, 'ARIAL');
    } // end withLayout title block
    w(0, 'ENDSEC');
    w(0, 'EOF');
    var dxfStr = L.join('\n') + '\n';
    var fname = 'MEP_Layout';
    if (D.length)
        fname += '_D' + D.length;
    if (PP.length)
        fname += '_P' + PP.length;
    var _spkC = PX.filter(function (f) { return PLUMB_FIX[f.fxType] && PLUMB_FIX[f.fxType]._isSprinkler; }).length;
    if (_spkC)
        fname += '_S' + _spkC;
    if (PX.length - _spkC > 0)
        fname += '_F' + (PX.length - _spkC);
    var _gasC = (typeof GAS_PIPES !== 'undefined' && GAS_PIPES) ? GAS_PIPES.length : 0;
    var _vesdaC = (typeof VESDA_CONDUITS !== 'undefined' && VESDA_CONDUITS) ? VESDA_CONDUITS.length : 0;
    fname += '_' + new Date().toISOString().slice(0, 10) + '.dxf';
    var blob = new Blob([dxfStr], { type: 'application/dxf' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fname;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    var _fdCount = PP.filter(function (p) { return p._isFireDrop; }).length;
    var _pdCount = (typeof PIPE_DROPS !== 'undefined') ? PIPE_DROPS.length : 0;
    var _archCount = (typeof ARCH_WALLS !== 'undefined' ? ARCH_WALLS.length : 0) + (typeof ARCH_DOORS !== 'undefined' ? ARCH_DOORS.length : 0) + (typeof ARCH_FALSECEILS !== 'undefined' ? ARCH_FALSECEILS.length : 0);
    document.getElementById('cMode').textContent = 'DXF R12: ' + D.length + ' ducts, ' + PP.length + ' pipes, ' + _spkC + ' spk, ' + _archCount + ' arch, ' + _gasC + ' gas, ' + _vesdaC + ' vesda | ' + fname;
}
// ═══ ARCHITECTURE PDF EXPORT — High-Quality A3/A1 Landscape ═══
function exportArchPDF() {
    var archCount = (ARCH_WALLS || []).length + (ARCH_DOORS || []).length + (ARCH_WINDOWS || []).length + (ARCH_FALSECEILS || []).length + (ARCH_STAIRS || []).length;
    if (!archCount) {
        alert('No architecture elements to export.');
        return;
    }
    // Choose paper size
    var paperSel = prompt('PDF Paper Size:\\n1 = A4 Landscape (297×210)\\n2 = A3 Landscape (420×297)\\n3 = A1 Landscape (841×594)\\n4 = A0 Landscape (1189×841)', '2');
    var papers = { 1: { w: 297, h: 210, n: 'A4' }, 2: { w: 420, h: 297, n: 'A3' }, 3: { w: 841, h: 594, n: 'A1' }, 4: { w: 1189, h: 841, n: 'A0' } };
    var paper = papers[parseInt(paperSel)] || papers[2];
    var dpi = 150;
    var pxW = Math.round(paper.w / 25.4 * dpi), pxH = Math.round(paper.h / 25.4 * dpi);
    // Create offscreen canvas
    var ofc = document.createElement('canvas');
    ofc.width = pxW;
    ofc.height = pxH;
    var oc = ofc.getContext('2d');
    // White background
    oc.fillStyle = '#FFFFFF';
    oc.fillRect(0, 0, pxW, pxH);
    // Calculate bounding box of all arch elements
    var mnX = Infinity, mnY = Infinity, mxX = -Infinity, mxY = -Infinity;
    ARCH_WALLS.forEach(function (w2) { mnX = Math.min(mnX, w2.p1.x, w2.p2.x); mnY = Math.min(mnY, w2.p1.y, w2.p2.y); mxX = Math.max(mxX, w2.p1.x, w2.p2.x); mxY = Math.max(mxY, w2.p1.y, w2.p2.y); });
    if (ARCH_FALSECEILS)
        ARCH_FALSECEILS.forEach(function (fc) { if (fc.areaRef && fc.areaRef.pts)
            fc.areaRef.pts.forEach(function (pt) { mnX = Math.min(mnX, pt.x); mnY = Math.min(mnY, pt.y); mxX = Math.max(mxX, pt.x); mxY = Math.max(mxY, pt.y); }); });
    if (ARCH_DOORS)
        ARCH_DOORS.forEach(function (d2) { mnX = Math.min(mnX, d2.x - 20); mnY = Math.min(mnY, d2.y - 20); mxX = Math.max(mxX, d2.x + 20); mxY = Math.max(mxY, d2.y + 20); });
    if (ARCH_WINDOWS)
        ARCH_WINDOWS.forEach(function (w3) { mnX = Math.min(mnX, w3.x - 20); mnY = Math.min(mnY, w3.y - 20); mxX = Math.max(mxX, w3.x + 20); mxY = Math.max(mxY, w3.y + 20); });
    if (mnX === Infinity) {
        mnX = 0;
        mnY = 0;
        mxX = 1000;
        mxY = 700;
    }
    var pad = 40;
    mnX -= pad;
    mnY -= pad;
    mxX += pad;
    mxY += pad;
    var spanW = mxX - mnX, spanH = mxY - mnY;
    // Margins for title block
    var marginL = 50, marginT = 60, marginR = 50, marginB = 80;
    var drawW = pxW - marginL - marginR, drawH = pxH - marginT - marginB;
    var scaleX = drawW / spanW, scaleY = drawH / spanH;
    var pdfScale = Math.min(scaleX, scaleY) * 0.95;
    var offX = marginL + (drawW - spanW * pdfScale) / 2, offY = marginT + (drawH - spanH * pdfScale) / 2;
    function tx(x) { return offX + (x - mnX) * pdfScale; }
    function ty(y) { return offY + (y - mnY) * pdfScale; }
    // ─── Title Block ───
    oc.strokeStyle = '#1A237E';
    oc.lineWidth = 3;
    oc.strokeRect(8, 8, pxW - 16, pxH - 16);
    oc.lineWidth = 1;
    oc.strokeRect(12, 12, pxW - 24, pxH - 24);
    // Title bar
    oc.fillStyle = '#1A237E';
    oc.fillRect(12, 12, pxW - 24, 42);
    oc.fillStyle = '#FFFFFF';
    oc.font = 'bold 18px "Segoe UI",Arial';
    oc.textAlign = 'left';
    oc.fillText('ARCHITECTURE LAYOUT — ' + paper.n + ' LANDSCAPE', 22, 38);
    oc.font = '12px "Segoe UI",Arial';
    oc.textAlign = 'right';
    oc.fillText('MAARS TECH ENGINEERS | ' + new Date().toISOString().slice(0, 10), pxW - 22, 38);
    // Bottom info bar
    oc.fillStyle = '#F5F5F5';
    oc.fillRect(12, pxH - 60, pxW - 24, 48);
    oc.strokeStyle = '#1A237E';
    oc.lineWidth = 0.5;
    oc.strokeRect(12, pxH - 60, pxW - 24, 48);
    oc.fillStyle = '#333';
    oc.font = '11px "Segoe UI",Arial';
    oc.textAlign = 'left';
    var scaleRatio = Math.round(1000 / (pdfScale * ppm / dpi * 25.4));
    oc.fillText('Scale: ~1:' + scaleRatio + ' | Walls: ' + ARCH_WALLS.length + ' | Doors: ' + (ARCH_DOORS || []).length + ' | Windows: ' + (ARCH_WINDOWS || []).length + ' | FC: ' + (ARCH_FALSECEILS || []).length + ' | Stairs: ' + (ARCH_STAIRS || []).length, 22, pxH - 42);
    oc.fillText('Project: ' + (LEGEND_PROJECT?.project || 'MEP Suite V9.22') + ' | Rev: ' + (LEGEND_PROJECT?.revNo || 'R0') + ' | ' + paper.n + ' (' + paper.w + '×' + paper.h + 'mm)', 22, pxH - 24);
    oc.textAlign = 'right';
    oc.fillText('Generated by MEP Suite V9.22 — MAARS TECH ENGINEERS', pxW - 22, pxH - 24);
    // ─── Draw Walls ───
    ARCH_WALLS.forEach(function (aw) {
        var thk = (aw.thickness || 230) / 2 / 1000 * ppm;
        var dx2 = aw.p2.x - aw.p1.x, dy2 = aw.p2.y - aw.p1.y, len2 = Math.sqrt(dx2 * dx2 + dy2 * dy2);
        if (len2 < 1)
            return;
        var nx = -dy2 / len2 * thk, ny = dx2 / len2 * thk;
        // Wall fill
        var wType = aw.type || 'wall';
        oc.fillStyle = wType === 'partition' ? 'rgba(100,100,100,0.3)' : wType === 'glazing' ? 'rgba(100,180,220,0.3)' : 'rgba(60,60,60,0.5)';
        oc.beginPath();
        oc.moveTo(tx(aw.p1.x + nx), ty(aw.p1.y + ny));
        oc.lineTo(tx(aw.p2.x + nx), ty(aw.p2.y + ny));
        oc.lineTo(tx(aw.p2.x - nx), ty(aw.p2.y - ny));
        oc.lineTo(tx(aw.p1.x - nx), ty(aw.p1.y - ny));
        oc.closePath();
        oc.fill();
        // Wall outline
        oc.strokeStyle = wType === 'glazing' ? '#0288D1' : '#212121';
        oc.lineWidth = wType === 'partition' ? 0.8 : 1.5;
        oc.stroke();
        // Hatch for concrete walls
        if (wType === 'wall') {
            oc.save();
            oc.clip();
            oc.strokeStyle = 'rgba(0,0,0,0.15)';
            oc.lineWidth = 0.3;
            var hStep = 4;
            var hmnX = Math.min(tx(aw.p1.x - thk), tx(aw.p2.x - thk)), hmxX = Math.max(tx(aw.p1.x + thk), tx(aw.p2.x + thk));
            var hmnY = Math.min(ty(aw.p1.y - thk), ty(aw.p2.y - thk)), hmxY = Math.max(ty(aw.p1.y + thk), ty(aw.p2.y + thk));
            for (var hx = hmnX; hx < hmxX + hmxY - hmnY; hx += hStep) {
                oc.beginPath();
                oc.moveTo(hx, hmnY);
                oc.lineTo(hx - (hmxY - hmnY), hmxY);
                oc.stroke();
            }
            oc.restore();
            oc.beginPath();
            oc.moveTo(tx(aw.p1.x + nx), ty(aw.p1.y + ny));
            oc.lineTo(tx(aw.p2.x + nx), ty(aw.p2.y + ny));
            oc.lineTo(tx(aw.p2.x - nx), ty(aw.p2.y - ny));
            oc.lineTo(tx(aw.p1.x - nx), ty(aw.p1.y - ny));
            oc.closePath();
        }
        // Glazing cross-lines
        if (wType === 'glazing') {
            oc.strokeStyle = '#0288D1';
            oc.lineWidth = 0.5;
            oc.setLineDash([2, 2]);
            oc.beginPath();
            oc.moveTo(tx(aw.p1.x), ty(aw.p1.y));
            oc.lineTo(tx(aw.p2.x), ty(aw.p2.y));
            oc.stroke();
            oc.setLineDash([]);
        }
        // Wall dimension
        var wallLen = Math.sqrt(Math.pow((aw.p2.x - aw.p1.x) / ppm * 1000, 2) + Math.pow((aw.p2.y - aw.p1.y) / ppm * 1000, 2));
        var wmx = tx((aw.p1.x + aw.p2.x) / 2), wmy = ty((aw.p1.y + aw.p2.y) / 2);
        oc.font = 'bold 8px "Segoe UI"';
        oc.textAlign = 'center';
        oc.textBaseline = 'middle';
        oc.fillStyle = 'rgba(255,255,255,0.9)';
        var dimT = (wallLen / 1000).toFixed(2) + 'm';
        var dtw = oc.measureText(dimT).width + 4;
        oc.fillRect(wmx - dtw / 2, wmy - 6, dtw, 12);
        oc.fillStyle = '#E65100';
        oc.fillText(dimT, wmx, wmy);
        // Wall tag
        if (aw.tag) {
            oc.font = '7px "Segoe UI"';
            oc.fillStyle = '#555';
            oc.fillText(aw.tag, wmx, wmy + 10);
        }
    });
    // ─── Draw Doors ───
    if (ARCH_DOORS)
        ARCH_DOORS.forEach(function (ad) {
            var dw = (ad.width || 900) / 1000 * ppm;
            oc.strokeStyle = '#D84315';
            oc.lineWidth = 1.5;
            oc.beginPath();
            oc.arc(tx(ad.x), ty(ad.y), dw * pdfScale / 2, 0, Math.PI / 2);
            oc.stroke();
            oc.beginPath();
            oc.moveTo(tx(ad.x), ty(ad.y));
            oc.lineTo(tx(ad.x) + dw * pdfScale / 2, ty(ad.y));
            oc.stroke();
            oc.beginPath();
            oc.moveTo(tx(ad.x), ty(ad.y));
            oc.lineTo(tx(ad.x), ty(ad.y) + dw * pdfScale / 2);
            oc.stroke();
            oc.font = 'bold 7px "Segoe UI"';
            oc.fillStyle = '#D84315';
            oc.textAlign = 'center';
            oc.fillText((ad.tag || 'D') + ' ' + (ad.width || 900) + '×' + (ad.height || 2100), tx(ad.x), ty(ad.y) - 8);
        });
    // ─── Draw Windows ───
    if (ARCH_WINDOWS)
        ARCH_WINDOWS.forEach(function (aw2) {
            var ww = (aw2.width || 1200) / 1000 * ppm;
            oc.strokeStyle = '#0277BD';
            oc.lineWidth = 2;
            oc.beginPath();
            oc.moveTo(tx(aw2.x - ww / 2), ty(aw2.y));
            oc.lineTo(tx(aw2.x + ww / 2), ty(aw2.y));
            oc.stroke();
            oc.strokeStyle = '#0288D1';
            oc.lineWidth = 0.5;
            oc.beginPath();
            oc.moveTo(tx(aw2.x - ww / 2), ty(aw2.y - 3));
            oc.lineTo(tx(aw2.x + ww / 2), ty(aw2.y - 3));
            oc.stroke();
            oc.beginPath();
            oc.moveTo(tx(aw2.x - ww / 2), ty(aw2.y + 3));
            oc.lineTo(tx(aw2.x + ww / 2), ty(aw2.y + 3));
            oc.stroke();
            oc.font = '6px "Segoe UI"';
            oc.fillStyle = '#0277BD';
            oc.textAlign = 'center';
            oc.fillText((aw2.tag || 'W') + ' ' + (aw2.width || 1200) + '×' + (aw2.height || 1500), tx(aw2.x), ty(aw2.y) - 10);
        });
    // ─── Draw False Ceilings ───
    if (ARCH_FALSECEILS)
        ARCH_FALSECEILS.forEach(function (fc) {
            var area = fc.areaRef;
            if (!area || !area.pts || area.pts.length < 3)
                return;
            var props = fc.props;
            // FC boundary fill
            oc.save();
            oc.beginPath();
            area.pts.forEach(function (pt, i) { i === 0 ? oc.moveTo(tx(pt.x), ty(pt.y)) : oc.lineTo(tx(pt.x), ty(pt.y)); });
            oc.closePath();
            oc.fillStyle = props.color || 'rgba(245,245,255,0.5)';
            oc.globalAlpha = 0.4;
            oc.fill();
            oc.globalAlpha = 1;
            // Grid lines
            var fmnX = Infinity, fmnY = Infinity, fmxX = -Infinity, fmxY = -Infinity;
            area.pts.forEach(function (pt) { fmnX = Math.min(fmnX, pt.x); fmnY = Math.min(fmnY, pt.y); fmxX = Math.max(fmxX, pt.x); fmxY = Math.max(fmxY, pt.y); });
            oc.clip();
            if (props.cat === 'Grid' && props.gridW > 0 && props.gridH > 0) {
                var gW = props.gridW / 1000 * ppm, gH = props.gridH / 1000 * ppm;
                oc.strokeStyle = 'rgba(80,80,80,0.25)';
                oc.lineWidth = 0.4;
                for (var gx = fmnX; gx <= fmxX; gx += gW) {
                    oc.beginPath();
                    oc.moveTo(tx(gx), ty(fmnY));
                    oc.lineTo(tx(gx), ty(fmxY));
                    oc.stroke();
                }
                for (var gy = fmnY; gy <= fmxY; gy += gH) {
                    oc.beginPath();
                    oc.moveTo(tx(fmnX), ty(gy));
                    oc.lineTo(tx(fmxX), ty(gy));
                    oc.stroke();
                }
            }
            else if (props.cat === 'Baffle') {
                var bW2 = (props.baffleW || 50) / 1000 * ppm, bGap2 = (props.baffleGap || 75) / 1000 * ppm, bSt2 = bW2 + bGap2;
                var bDir2 = props.baffleDir || 'V';
                var bMat2 = props.baffleMat || '';
                oc.strokeStyle = bMat2 === 'Wood' ? 'rgba(139,90,43,0.4)' : 'rgba(100,100,110,0.4)';
                oc.lineWidth = Math.max(bW2 * pdfScale * 0.8, 0.5);
                if (bDir2 === 'V') {
                    for (var bx4 = fmnX; bx4 <= fmxX; bx4 += bSt2) {
                        oc.beginPath();
                        oc.moveTo(tx(bx4), ty(fmnY));
                        oc.lineTo(tx(bx4), ty(fmxY));
                        oc.stroke();
                    }
                }
                else if (bDir2 === 'H') {
                    for (var by4 = fmnY; by4 <= fmxY; by4 += bSt2) {
                        oc.beginPath();
                        oc.moveTo(tx(fmnX), ty(by4));
                        oc.lineTo(tx(fmxX), ty(by4));
                        oc.stroke();
                    }
                }
                else if (bDir2 === 'D1') {
                    var ds2 = Math.max(fmxX - fmnX, fmxY - fmnY) * 1.5;
                    for (var bd2 = 0; bd2 <= ds2 * 2; bd2 += bSt2) {
                        var dOff = bd2 - ds2;
                        oc.beginPath();
                        oc.moveTo(tx(fmnX + dOff), ty(fmnY));
                        oc.lineTo(tx(fmnX + dOff + (fmxY - fmnY)), ty(fmxY));
                        oc.stroke();
                    }
                }
                else if (bDir2 === 'D2') {
                    var ds3 = Math.max(fmxX - fmnX, fmxY - fmnY) * 1.5;
                    for (var bd3 = 0; bd3 <= ds3 * 2; bd3 += bSt2) {
                        var dOff2 = bd3 - ds3;
                        oc.beginPath();
                        oc.moveTo(tx(fmnX + dOff2), ty(fmxY));
                        oc.lineTo(tx(fmnX + dOff2 + (fmxY - fmnY)), ty(fmnY));
                        oc.stroke();
                    }
                }
                else if (bDir2 === 'R') {
                    var rcx2 = tx((fmnX + fmxX) / 2), rcy2 = ty((fmnY + fmxY) / 2);
                    var mR2 = Math.max(tx(fmxX) - rcx2, ty(fmxY) - rcy2) * 1.2;
                    var aStep2 = Math.atan2(bGap2 * pdfScale, mR2);
                    if (aStep2 < 0.02)
                        aStep2 = 0.02;
                    for (var a2 = 0; a2 < Math.PI * 2; a2 += aStep2) {
                        oc.beginPath();
                        oc.moveTo(rcx2, rcy2);
                        oc.lineTo(rcx2 + Math.cos(a2) * mR2, rcy2 + Math.sin(a2) * mR2);
                        oc.stroke();
                    }
                }
            }
            oc.restore();
            // FC border
            oc.strokeStyle = '#4527A0';
            oc.lineWidth = 1.2;
            oc.setLineDash([4, 2]);
            oc.beginPath();
            area.pts.forEach(function (pt, i) { i === 0 ? oc.moveTo(tx(pt.x), ty(pt.y)) : oc.lineTo(tx(pt.x), ty(pt.y)); });
            oc.closePath();
            oc.stroke();
            oc.setLineDash([]);
            // FC label
            var cx4 = tx((fmnX + fmxX) / 2), cy4 = ty((fmnY + fmxY) / 2);
            var fcAreaM2 = 0;
            for (var fai = 0, faj = area.pts.length - 1; fai < area.pts.length; faj = fai++) {
                fcAreaM2 += area.pts[faj].x * area.pts[fai].y - area.pts[fai].x * area.pts[faj].y;
            }
            fcAreaM2 = Math.abs(fcAreaM2 / 2) / (ppm * ppm);
            oc.font = 'bold 8px "Segoe UI"';
            oc.textAlign = 'center';
            oc.textBaseline = 'middle';
            var fcL1 = (fc.tag || 'FC') + ' ' + props.name;
            var fcL2 = 'EL:' + (props.fcHeight || 2700) + 'mm';
            var fcL3 = '';
            if (props.cat === 'Baffle')
                fcL3 = (props.baffleMat || '') + ' Gap:' + (props.baffleGap || 75) + 'mm';
            else if (props.cat === 'Grid' && props.awiBrand)
                fcL3 = 'AWI ' + props.awiBrand + ' NRC:' + props.nrc + ' CAC:' + (props.cac || '');
            else if (props.gridW && props.gridH)
                fcL3 = props.gridW + '×' + props.gridH + 'mm Grid';
            var lblW2 = Math.max(oc.measureText(fcL1).width, oc.measureText(fcL2).width, oc.measureText(fcL3).width) + 10;
            var lblH2 = fcL3 ? 32 : 24;
            oc.fillStyle = 'rgba(255,255,255,0.92)';
            oc.fillRect(cx4 - lblW2 / 2, cy4 - lblH2 / 2, lblW2, lblH2);
            oc.strokeStyle = '#4527A0';
            oc.lineWidth = 0.5;
            oc.strokeRect(cx4 - lblW2 / 2, cy4 - lblH2 / 2, lblW2, lblH2);
            oc.fillStyle = '#4527A0';
            oc.fillText(fcL1, cx4, cy4 - lblH2 / 2 + 9);
            oc.font = '7px "Segoe UI"';
            oc.fillStyle = '#7B1FA2';
            oc.fillText(fcL2, cx4, cy4 - lblH2 / 2 + 20);
            if (fcL3) {
                oc.fillStyle = '#5D4037';
                oc.fillText(fcL3, cx4, cy4 - lblH2 / 2 + 30);
            }
        });
    // ─── Draw Stairs ───
    if (ARCH_STAIRS)
        ARCH_STAIRS.forEach(function (st) {
            oc.strokeStyle = '#37474F';
            oc.lineWidth = 1;
            oc.strokeRect(tx(st.x - 20), ty(st.y - 20), 40 * pdfScale, 40 * pdfScale);
            // Step lines
            for (var si = 0; si < 8; si++) {
                var sy = ty(st.y - 20) + si * 5 * pdfScale;
                oc.beginPath();
                oc.moveTo(tx(st.x - 20), sy);
                oc.lineTo(tx(st.x + 20), sy);
                oc.stroke();
            }
            // Arrow
            oc.fillStyle = '#37474F';
            oc.font = 'bold 7px "Segoe UI"';
            oc.textAlign = 'center';
            oc.fillText((st.tag || 'ST') + ' ↑UP', tx(st.x), ty(st.y) + 25 * pdfScale);
        });
    // ─── Scale Bar ───
    var sbLen = 1000 / 1000 * ppm * pdfScale;
    var sbX = marginL + 10, sbY = pxH - 70;
    oc.strokeStyle = '#000';
    oc.lineWidth = 1.5;
    oc.beginPath();
    oc.moveTo(sbX, sbY);
    oc.lineTo(sbX + sbLen, sbY);
    oc.stroke();
    oc.beginPath();
    oc.moveTo(sbX, sbY - 4);
    oc.lineTo(sbX, sbY + 4);
    oc.stroke();
    oc.beginPath();
    oc.moveTo(sbX + sbLen, sbY - 4);
    oc.lineTo(sbX + sbLen, sbY + 4);
    oc.stroke();
    oc.font = '8px "Segoe UI"';
    oc.textAlign = 'center';
    oc.fillStyle = '#000';
    oc.fillText('1.0m', sbX + sbLen / 2, sbY - 6);
    oc.fillText('0', sbX, sbY + 11);
    oc.fillText('1m', sbX + sbLen, sbY + 11);
    // ─── Compass / North Arrow ───
    var naX = pxW - 90, naY = marginT + 50, naR = 28;
    oc.save();
    oc.translate(naX, naY);
    var naAng = (northArrow.placed && northArrow.show ? northArrow.angle : 0) * Math.PI / 180;
    oc.rotate(-naAng);
    oc.strokeStyle = '#1A237E';
    oc.lineWidth = 1.5;
    oc.beginPath();
    oc.arc(0, 0, naR, 0, Math.PI * 2);
    oc.stroke();
    oc.fillStyle = '#1A237E';
    oc.beginPath();
    oc.moveTo(0, -naR + 2);
    oc.lineTo(-7, 8);
    oc.lineTo(0, 2);
    oc.lineTo(7, 8);
    oc.closePath();
    oc.fill();
    oc.fillStyle = 'rgba(26,35,126,0.2)';
    oc.beginPath();
    oc.moveTo(0, naR - 2);
    oc.lineTo(-7, -8);
    oc.lineTo(0, -2);
    oc.lineTo(7, -8);
    oc.closePath();
    oc.fill();
    oc.font = 'bold 13px "Segoe UI"';
    oc.textAlign = 'center';
    oc.textBaseline = 'middle';
    oc.fillStyle = '#D50000';
    oc.fillText('N', 0, -naR - 12);
    oc.restore();
    // ─── Drawing Legend (only placed items) ───
    var lgX = pxW - 225, lgY = marginT + 100, lgW = 205, lgLH = 13;
    var _allLegItems = [
        ['#212121', 2, null, 'Concrete Wall', ((ARCH_WALLS || []).filter(function (w) { return !w.type || w.type === 'wall'; }).length)],
        ['#666666', 1, null, 'Partition', ((ARCH_WALLS || []).filter(function (w) { return w.type === 'partition'; }).length)],
        ['#0288D1', 1.5, 'dash', 'Glazing', ((ARCH_WALLS || []).filter(function (w) { return w.type === 'glazing'; }).length)],
        ['#D84315', 1.5, null, 'Door', ((ARCH_DOORS || []).length)],
        ['#0277BD', 2, null, 'Window', ((ARCH_WINDOWS || []).length)],
        ['#4527A0', 1, 'dot', 'False Ceiling', ((ARCH_FALSECEILS || []).length)],
        ['#37474F', 1, null, 'Staircase', ((ARCH_STAIRS || []).length)],
        ['#D84315', 1, 'dot', 'Floor Opening', ((ARCH_OPENINGS || []).length)],
        ['#7B1FA2', 1, 'dash', 'Paint Area', ((ARCH_PAINT_AREAS || []).length)]
    ];
    var legItems = _allLegItems.filter(function (li) { return li[4] > 0; });
    if (legItems.length > 0) {
        var lgH = 20 + legItems.length * lgLH;
        oc.fillStyle = 'rgba(255,255,255,0.95)';
        oc.fillRect(lgX, lgY, lgW, lgH);
        oc.strokeStyle = '#1A237E';
        oc.lineWidth = 0.8;
        oc.strokeRect(lgX, lgY, lgW, lgH);
        oc.fillStyle = '#1A237E';
        oc.fillRect(lgX, lgY, lgW, 16);
        oc.fillStyle = '#fff';
        oc.font = 'bold 9px "Segoe UI"';
        oc.textAlign = 'center';
        oc.fillText('DRAWING LEGEND', lgX + lgW / 2, lgY + 12);
        oc.textAlign = 'left';
        oc.font = '8px "Segoe UI"';
        var legY = lgY + 26;
        legItems.forEach(function (li) {
            oc.strokeStyle = li[0];
            oc.lineWidth = li[1];
            if (li[2] === 'dash')
                oc.setLineDash([4, 2]);
            else if (li[2] === 'dot')
                oc.setLineDash([3, 2]);
            else
                oc.setLineDash([]);
            oc.beginPath();
            oc.moveTo(lgX + 8, legY);
            oc.lineTo(lgX + 36, legY);
            oc.stroke();
            oc.setLineDash([]);
            oc.fillStyle = '#333';
            oc.fillText(li[3] + ' (' + li[4] + ')', lgX + 42, legY + 3);
            legY += lgLH;
        });
    }
    // ═══ Export as proper jsPDF with multi-page schedule ═══
    var imgData = ofc.toDataURL('image/png', 1.0);
    try {
        var jsPDFLib = window.jspdf;
        if (!jsPDFLib)
            throw new Error('jsPDF not loaded');
        var doc = new jsPDFLib.jsPDF({ orientation: 'landscape', unit: 'mm', format: [paper.w, paper.h] });
        // Page 1 — Architecture Drawing Sheet
        doc.addImage(imgData, 'PNG', 0, 0, paper.w, paper.h, 'drawing', 'FAST');
        // Page 2 — FC Schedule (if any false ceilings)
        if (ARCH_FALSECEILS && ARCH_FALSECEILS.length > 0) {
            doc.addPage([paper.w, paper.h], 'landscape');
            doc.setFillColor(26, 35, 126);
            doc.rect(0, 0, paper.w, 14, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('FALSE CEILING SCHEDULE', paper.w / 2, 10, { align: 'center' });
            doc.setTextColor(0);
            doc.setFontSize(7);
            doc.setFont('helvetica', 'normal');
            doc.text('Project: ' + (LEGEND_PROJECT?.project || 'MEP Suite V9.22') + ' | ' + new Date().toISOString().slice(0, 10), paper.w / 2, 19, { align: 'center' });
            var fcRows = [];
            ARCH_FALSECEILS.forEach(function (fc) {
                var area2 = fc.areaRef;
                var props2 = fc.props;
                var aM2 = 0;
                if (area2 && area2.pts && area2.pts.length >= 3) {
                    for (var i = 0, j = area2.pts.length - 1; i < area2.pts.length; j = i++) {
                        aM2 += area2.pts[j].x * area2.pts[i].y - area2.pts[i].x * area2.pts[j].y;
                    }
                    aM2 = Math.abs(aM2 / 2) / (ppm * ppm);
                }
                var gDesc = props2.cat === 'Baffle' ? (props2.baffleMat || '') + ' ' + (props2.baffleW || '') + '\u00D7' + (props2.baffleH || '') : (props2.gridW && props2.gridH) ? props2.gridW + '\u00D7' + props2.gridH + 'mm' : 'Plain';
                fcRows.push([fc.tag || '-', props2.name || '-', props2.cat || '-', gDesc, props2.mat || '-', (props2.thk || 0) + 'mm', props2.tee || '-', (props2.fcHeight || 2700) + 'mm', aM2.toFixed(1) + ' m\u00B2', String(props2.nrc || '-'), String(props2.cac || '-'), props2.awiBrand ? 'AWI ' + props2.awiBrand : '-', props2.cat === 'Baffle' ? 'Gap:' + (props2.baffleGap || 75) + 'mm Dir:' + (props2.baffleDir || 'V') : '-']);
            });
            doc.autoTable({ startY: 24, head: [['Tag', 'Name', 'Cat', 'Grid/Blade', 'Material', 'Thk', 'Frame', 'Soffit', 'Area', 'NRC', 'CAC', 'Brand', 'Notes']], body: fcRows, theme: 'striped', headStyles: { fillColor: [74, 20, 140], fontSize: 5 }, styles: { fontSize: 4.5, cellPadding: 1.5 }, margin: { left: 8, right: 8 } });
            var fy2 = doc.lastAutoTable.finalY + 5;
            var totArea = 0;
            fcRows.forEach(function (r) { totArea += parseFloat(r[8]) || 0; });
            doc.setFontSize(7);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(74, 20, 140);
            doc.text('Total FC Area: ' + totArea.toFixed(1) + ' m\u00B2 | ' + ARCH_FALSECEILS.length + ' zones', 10, fy2);
        }
        // Page 3 — Wall Schedule (if walls exist)
        if (ARCH_WALLS && ARCH_WALLS.length > 0) {
            doc.addPage([paper.w, paper.h], 'landscape');
            doc.setFillColor(33, 33, 33);
            doc.rect(0, 0, paper.w, 14, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('WALL SCHEDULE', paper.w / 2, 10, { align: 'center' });
            doc.setTextColor(0);
            var wRows = [];
            ARCH_WALLS.forEach(function (aw) {
                var wLen = Math.sqrt(Math.pow((aw.p2.x - aw.p1.x) / ppm * 1000, 2) + Math.pow((aw.p2.y - aw.p1.y) / ppm * 1000, 2));
                wRows.push([aw.tag || '-', (aw.type || 'wall').toUpperCase(), (aw.thickness || 230) + 'mm', (wLen / 1000).toFixed(2) + 'm', aw.mat || 'Concrete/Block', aw.fire || '2-Hour']);
            });
            doc.autoTable({ startY: 20, head: [['Tag', 'Type', 'Thickness', 'Length', 'Material', 'Fire Rating']], body: wRows, theme: 'striped', headStyles: { fillColor: [33, 33, 33], fontSize: 6 }, styles: { fontSize: 5.5 } });
        }
        doc.save('ARCH_Layout_' + paper.n + '_' + new Date().toISOString().slice(0, 10) + '.pdf');
        document.getElementById('cMode').textContent = '\u2705 Architecture PDF (jsPDF ' + paper.n + ') \u2014 ' + archCount + ' elements | Drawing + Schedule Pages';
    }
    catch (e) {
        console.warn('jsPDF fallback:', e);
        var pdfWin = window.open('', '_blank', 'width=1200,height=800');
        if (pdfWin) {
            pdfWin.document.write('<!DOCTYPE html><html><head><title>Arch Layout ' + paper.n + '</title><style>@page{size:' + paper.w + 'mm ' + paper.h + 'mm landscape;margin:0}@media print{body{margin:0}img{width:100%}}</style></head><body style="margin:0;text-align:center;background:#f5f5f5">');
            pdfWin.document.write('<div style="padding:8px;background:#1A237E;color:#fff;font-family:sans-serif"><b>ARCHITECTURE LAYOUT ' + paper.n + '</b> <button onclick="window.print()" style="margin-left:20px;padding:5px 12px;background:#FF6D00;color:#fff;border:none;border-radius:4px;font-weight:700;cursor:pointer">Print/PDF</button> <button onclick="var a=document.createElement(\'a\');a.href=document.getElementById(\'ai\').src;a.download=\'Arch.png\';a.click()" style="padding:5px 12px;background:#2E7D32;color:#fff;border:none;border-radius:4px;font-weight:700;cursor:pointer">PNG</button></div>');
            pdfWin.document.write('<img id="ai" src="' + imgData + '" style="max-width:100%;margin:10px auto;display:block;box-shadow:0 4px 20px rgba(0,0,0,0.3)">');
            pdfWin.document.write('</body></html>');
            pdfWin.document.close();
        }
        document.getElementById('cMode').textContent = '\u2705 Architecture PDF (print view) \u2014 ' + archCount + ' elements';
    }
}
// ═══ ARCHITECTURE DXF EXPORT (Arch Only — Clean Layer Separation) ═══
function exportArchDXF() {
    var archCount = (ARCH_WALLS || []).length + (ARCH_DOORS || []).length + (ARCH_WINDOWS || []).length + (ARCH_FALSECEILS || []).length + (ARCH_STAIRS || []).length;
    if (!archCount) {
        alert('No architecture elements to export.');
        return;
    }
    var L2 = [];
    function w2(c, v) { L2.push(String(c)); L2.push(String(v)); }
    var sf2 = 1000 / ppm;
    function mmx2(x) { return +(x * sf2).toFixed(2); }
    function mmy2(y) { return +(-y * sf2).toFixed(2); }
    // DXF R12 Header
    w2(0, 'SECTION');
    w2(2, 'HEADER');
    w2(0, 'ENDSEC');
    w2(0, 'SECTION');
    w2(2, 'TABLES');
    // Linetypes
    w2(0, 'TABLE');
    w2(2, 'LTYPE');
    w2(70, 3);
    w2(0, 'LTYPE');
    w2(2, 'CONTINUOUS');
    w2(70, 0);
    w2(3, 'Solid');
    w2(72, 65);
    w2(73, 0);
    w2(40, '0.0');
    w2(0, 'LTYPE');
    w2(2, 'CENTER');
    w2(70, 0);
    w2(3, 'Center ____ _ ____');
    w2(72, 65);
    w2(73, 4);
    w2(40, '50.0');
    w2(49, '25.0');
    w2(49, '-5.0');
    w2(49, '5.0');
    w2(49, '-5.0');
    w2(0, 'LTYPE');
    w2(2, 'DASHED');
    w2(70, 0);
    w2(3, 'Dashed');
    w2(72, 65);
    w2(73, 2);
    w2(40, '10.0');
    w2(49, '6.0');
    w2(49, '-4.0');
    w2(0, 'ENDTAB');
    var archLayers = [['0', 7, 'CONTINUOUS'], ['A-WALL', 8, 'CONTINUOUS'], ['A-WALL-PART', 9, 'DASHED'], ['A-WALL-GLAZ', 5, 'CONTINUOUS'], ['A-WALL-CL', 9, 'CENTER'], ['A-DOOR', 30, 'CONTINUOUS'], ['A-WINDOW', 5, 'CONTINUOUS'], ['A-FC-GRID', 140, 'CONTINUOUS'], ['A-FC-BAFFLE', 42, 'CONTINUOUS'], ['A-FC-GYPSUM', 7, 'CONTINUOUS'], ['A-STAIR', 8, 'CONTINUOUS'], ['A-DIM', 4, 'CONTINUOUS'], ['A-TEXT', 7, 'CONTINUOUS'], ['A-HATCH', 253, 'CONTINUOUS'], ['A-TITLE', 7, 'CONTINUOUS']];
    w2(0, 'TABLE');
    w2(2, 'LAYER');
    w2(70, archLayers.length);
    archLayers.forEach(function (ly2) { w2(0, 'LAYER'); w2(2, ly2[0]); w2(70, 0); w2(62, ly2[1]); w2(6, ly2[2] || 'CONTINUOUS'); });
    w2(0, 'ENDTAB');
    w2(0, 'TABLE');
    w2(2, 'STYLE');
    w2(70, 1);
    w2(0, 'STYLE');
    w2(2, 'STANDARD');
    w2(70, 0);
    w2(40, '0.0');
    w2(41, '1.0');
    w2(50, '0.0');
    w2(71, 0);
    w2(42, '200.0');
    w2(3, 'arial.ttf');
    w2(4, '');
    w2(0, 'ENDTAB');
    w2(0, 'ENDSEC');
    w2(0, 'SECTION');
    w2(2, 'ENTITIES');
    function dL2(ly, x1, y1, x2, y2) { w2(0, 'LINE'); w2(8, ly); w2(10, mmx2(x1).toFixed(2)); w2(20, mmy2(y1).toFixed(2)); w2(30, '0.0'); w2(11, mmx2(x2).toFixed(2)); w2(21, mmy2(y2).toFixed(2)); w2(31, '0.0'); }
    function dT2(ly, tx2, ty2, txt, ht) { var c = String(txt || '').replace(/[^\x20-\x7E]/g, '').substring(0, 200); if (!c)
        return; w2(0, 'TEXT'); w2(8, ly); w2(10, mmx2(tx2).toFixed(2)); w2(20, mmy2(ty2).toFixed(2)); w2(30, '0.0'); w2(40, String(ht || 100)); w2(1, c); w2(7, 'STANDARD'); }
    function dC2(ly, cx2, cy2, r) { w2(0, 'CIRCLE'); w2(8, ly); w2(10, mmx2(cx2).toFixed(2)); w2(20, mmy2(cy2).toFixed(2)); w2(30, '0.0'); w2(40, +(r * sf2).toFixed(2)); }
    function dPL2(ly, pts, closed) { w2(0, 'POLYLINE'); w2(8, ly); w2(66, 1); w2(70, closed ? 1 : 0); pts.forEach(function (pt) { w2(0, 'VERTEX'); w2(8, ly); w2(10, mmx2(pt.x).toFixed(2)); w2(20, mmy2(pt.y).toFixed(2)); w2(30, '0.0'); }); w2(0, 'SEQEND'); w2(8, ly); }
    // Walls — POLYLINE closed outline + centerline
    ARCH_WALLS.forEach(function (aw) {
        var wType = aw.type || 'wall';
        var ly3 = wType === 'partition' ? 'A-WALL-PART' : wType === 'glazing' ? 'A-WALL-GLAZ' : 'A-WALL';
        var thk = (aw.thickness || 230) / 2 / 1000 * ppm;
        var dx = aw.p2.x - aw.p1.x, dy = aw.p2.y - aw.p1.y, len = Math.sqrt(dx * dx + dy * dy);
        if (len < 1)
            return;
        var nx = -dy / len * thk, ny = dx / len * thk;
        dPL2(ly3, [{ x: aw.p1.x + nx, y: aw.p1.y + ny }, { x: aw.p2.x + nx, y: aw.p2.y + ny }, { x: aw.p2.x - nx, y: aw.p2.y - ny }, { x: aw.p1.x - nx, y: aw.p1.y - ny }], true);
        dL2('A-WALL-CL', aw.p1.x, aw.p1.y, aw.p2.x, aw.p2.y);
        var wallLen = Math.sqrt(Math.pow((aw.p2.x - aw.p1.x) * sf2, 2) + Math.pow((aw.p2.y - aw.p1.y) * sf2, 2));
        var mx2 = (aw.p1.x + aw.p2.x) / 2, my2 = (aw.p1.y + aw.p2.y) / 2;
        dT2('A-DIM', mx2, my2 - thk - 3, (wallLen / 1000).toFixed(2) + 'm', 60);
        dT2('A-TEXT', mx2, my2 + thk + 3, (aw.tag || 'W') + ' ' + (aw.thickness || 230) + 'mm', 50);
    });
    // Doors
    if (ARCH_DOORS)
        ARCH_DOORS.forEach(function (ad) {
            var r = (ad.width || 900) / 1000 * ppm / 2;
            w2(0, 'ARC');
            w2(8, 'A-DOOR');
            w2(10, mmx2(ad.x).toFixed(2));
            w2(20, mmy2(ad.y).toFixed(2));
            w2(30, '0.0');
            w2(40, +(r * sf2).toFixed(2));
            w2(50, '0');
            w2(51, '90');
            dT2('A-DOOR', ad.x, ad.y + r + 3, (ad.tag || 'D') + ' ' + (ad.width || 900) + 'x' + (ad.height || 2100), 50);
        });
    // Windows
    if (ARCH_WINDOWS)
        ARCH_WINDOWS.forEach(function (aw2) {
            var ww = (aw2.width || 1200) / 1000 * ppm / 2;
            dL2('A-WINDOW', aw2.x - ww, aw2.y - 2, aw2.x + ww, aw2.y - 2);
            dL2('A-WINDOW', aw2.x - ww, aw2.y + 2, aw2.x + ww, aw2.y + 2);
            dL2('A-WINDOW', aw2.x - ww, aw2.y - 2, aw2.x - ww, aw2.y + 2);
            dL2('A-WINDOW', aw2.x + ww, aw2.y - 2, aw2.x + ww, aw2.y + 2);
            dT2('A-WINDOW', aw2.x, aw2.y + 5, (aw2.tag || 'W') + ' ' + (aw2.width || 1200) + 'x' + (aw2.height || 1500), 50);
        });
    // False Ceilings
    if (ARCH_FALSECEILS)
        ARCH_FALSECEILS.forEach(function (fc) {
            var area = fc.areaRef;
            if (!area || !area.pts || area.pts.length < 3)
                return;
            var props = fc.props;
            var ly4 = props.cat === 'Baffle' ? 'A-FC-BAFFLE' : props.cat === 'Gypsum' ? 'A-FC-GYPSUM' : 'A-FC-GRID';
            for (var fi2 = 0; fi2 < area.pts.length; fi2++) {
                var fn2 = (fi2 + 1) % area.pts.length;
                dL2(ly4, area.pts[fi2].x, area.pts[fi2].y, area.pts[fn2].x, area.pts[fn2].y);
            }
            // Grid/Baffle lines
            var fmnX2 = Infinity, fmnY2 = Infinity, fmxX2 = -Infinity, fmxY2 = -Infinity;
            area.pts.forEach(function (pt) { fmnX2 = Math.min(fmnX2, pt.x); fmnY2 = Math.min(fmnY2, pt.y); fmxX2 = Math.max(fmxX2, pt.x); fmxY2 = Math.max(fmxY2, pt.y); });
            if (props.cat === 'Grid' && props.gridW > 0 && props.gridH > 0) {
                var gW2 = props.gridW / 1000 * ppm, gH2 = props.gridH / 1000 * ppm;
                for (var gx2 = fmnX2; gx2 <= fmxX2; gx2 += gW2)
                    dL2(ly4, gx2, fmnY2, gx2, fmxY2);
                for (var gy2 = fmnY2; gy2 <= fmxY2; gy2 += gH2)
                    dL2(ly4, fmnX2, gy2, fmxX2, gy2);
            }
            else if (props.cat === 'Baffle') {
                var bW3 = (props.baffleW || 50) / 1000 * ppm, bGap3 = (props.baffleGap || 75) / 1000 * ppm, bSt3 = bW3 + bGap3;
                var bDir3 = props.baffleDir || 'V';
                if (bDir3 === 'V') {
                    for (var bx5 = fmnX2; bx5 <= fmxX2; bx5 += bSt3)
                        dL2(ly4, bx5, fmnY2, bx5, fmxY2);
                }
                else if (bDir3 === 'H') {
                    for (var by5 = fmnY2; by5 <= fmxY2; by5 += bSt3)
                        dL2(ly4, fmnX2, by5, fmxX2, by5);
                }
                else if (bDir3 === 'D1') {
                    var ds4 = Math.max(fmxX2 - fmnX2, fmxY2 - fmnY2) * 1.5;
                    for (var bd4 = 0; bd4 <= ds4 * 2; bd4 += bSt3) {
                        var dO4 = bd4 - ds4;
                        dL2(ly4, fmnX2 + dO4, fmnY2, fmnX2 + dO4 + (fmxY2 - fmnY2), fmxY2);
                    }
                }
                else if (bDir3 === 'D2') {
                    var ds5 = Math.max(fmxX2 - fmnX2, fmxY2 - fmnY2) * 1.5;
                    for (var bd5 = 0; bd5 <= ds5 * 2; bd5 += bSt3) {
                        var dO5 = bd5 - ds5;
                        dL2(ly4, fmnX2 + dO5, fmxY2, fmnX2 + dO5 + (fmxY2 - fmnY2), fmnY2);
                    }
                }
                else if (bDir3 === 'R') {
                    var rcx3 = (fmnX2 + fmxX2) / 2, rcy3 = (fmnY2 + fmxY2) / 2;
                    var mR3 = Math.max(fmxX2 - fmnX2, fmxY2 - fmnY2) / 2;
                    var aStep3 = Math.atan2(bGap3, mR3);
                    if (aStep3 < 0.01)
                        aStep3 = 0.01;
                    for (var a3 = 0; a3 < Math.PI * 2; a3 += aStep3)
                        dL2(ly4, rcx3, rcy3, rcx3 + Math.cos(a3) * mR3, rcy3 + Math.sin(a3) * mR3);
                }
            }
            var cx5 = (fmnX2 + fmxX2) / 2, cy5 = (fmnY2 + fmxY2) / 2;
            dT2('A-TEXT', cx5, cy5, (fc.tag || 'FC') + ' ' + props.name, 80);
            dT2('A-DIM', cx5, cy5 + 10, 'EL:' + (props.fcHeight || 2700) + 'mm', 50);
            if (props.awiBrand)
                dT2('A-TEXT', cx5, cy5 + 18, 'AWI ' + props.awiBrand + ' NRC:' + props.nrc, 50);
        });
    // Stairs
    if (ARCH_STAIRS)
        ARCH_STAIRS.forEach(function (st) {
            dL2('A-STAIR', st.x - 20, st.y - 20, st.x + 20, st.y - 20);
            dL2('A-STAIR', st.x + 20, st.y - 20, st.x + 20, st.y + 20);
            dL2('A-STAIR', st.x + 20, st.y + 20, st.x - 20, st.y + 20);
            dL2('A-STAIR', st.x - 20, st.y + 20, st.x - 20, st.y - 20);
            dT2('A-STAIR', st.x, st.y, (st.tag || 'ST'), 60);
        });
    // DXF North Arrow and Title Block
    var _dBnX = Infinity, _dBnY = Infinity, _dBxX = -Infinity, _dBxY = -Infinity;
    ARCH_WALLS.forEach(function (aw) { _dBnX = Math.min(_dBnX, aw.p1.x, aw.p2.x); _dBnY = Math.min(_dBnY, aw.p1.y, aw.p2.y); _dBxX = Math.max(_dBxX, aw.p1.x, aw.p2.x); _dBxY = Math.max(_dBxY, aw.p1.y, aw.p2.y); });
    if (_dBnX === Infinity) {
        _dBnX = 0;
        _dBnY = 0;
        _dBxX = 1000;
        _dBxY = 700;
    }
    var dxfNAx = _dBxX + 80, dxfNAy = (_dBnY + _dBxY) / 2;
    dC2('A-TEXT', dxfNAx, dxfNAy, 15);
    dL2('A-TEXT', dxfNAx, dxfNAy - 15, dxfNAx, dxfNAy + 15);
    dL2('A-TEXT', dxfNAx, dxfNAy - 15, dxfNAx - 5, dxfNAy - 8);
    dL2('A-TEXT', dxfNAx, dxfNAy - 15, dxfNAx + 5, dxfNAy - 8);
    dT2('A-TEXT', dxfNAx, dxfNAy - 25, 'N', 120);
    // Title Block — Professional frame
    var _atbX = _dBnX - 30, _atbY = _dBxY + 25;
    dL2('A-TITLE', _dBnX - 40, _dBnY - 40, _dBxX + 100, _dBnY - 40);
    dL2('A-TITLE', _dBxX + 100, _dBnY - 40, _dBxX + 100, _dBxY + 80);
    dL2('A-TITLE', _dBxX + 100, _dBxY + 80, _dBnX - 40, _dBxY + 80);
    dL2('A-TITLE', _dBnX - 40, _dBxY + 80, _dBnX - 40, _dBnY - 40);
    dT2('A-TEXT', _atbX, _atbY + 5, 'MAARS TECH ENGINEERS', 250);
    dT2('A-TEXT', _atbX, _atbY + 25, 'ARCHITECTURE LAYOUT', 150);
    dT2('A-DIM', _atbX, _atbY + 42, 'Date: ' + new Date().toISOString().slice(0, 10) + ' | Rev: ' + (typeof _boqRevision !== 'undefined' ? _boqRevision : 'R0'), 100);
    dT2('A-DIM', _atbX, _atbY + 55, 'Walls:' + ARCH_WALLS.length + ' Doors:' + (ARCH_DOORS || []).length + ' FC:' + (ARCH_FALSECEILS || []).length + ' Win:' + (ARCH_WINDOWS || []).length, 80);
    dT2('A-TEXT', _atbX, _atbY + 68, 'Developed by MAARS TECH ENGINEERS', 80);
    w2(0, 'ENDSEC');
    w2(0, 'EOF');
    var dxfStr2 = L2.join('\n') + '\n';
    var fn2 = 'ARCH_Layout_' + (ARCH_WALLS.length) + 'W_' + (ARCH_FALSECEILS || []).length + 'FC_' + new Date().toISOString().slice(0, 10) + '.dxf';
    var blob2 = new Blob([dxfStr2], { type: 'application/dxf' });
    var a2 = document.createElement('a');
    a2.href = URL.createObjectURL(blob2);
    a2.download = fn2;
    document.body.appendChild(a2);
    a2.click();
    document.body.removeChild(a2);
    document.getElementById('cMode').textContent = '✅ Arch DXF: ' + fn2 + ' — Layers: A-WALL, A-DOOR, A-WINDOW, A-FC-GRID, A-FC-BAFFLE, A-STAIR';
}
// exportArchFCSchedulePDF moved to ui.js (V9.22 fix)
//# sourceMappingURL=plumbing.js.map