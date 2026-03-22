// @ts-nocheck
// ═══════════════════════════════════════════════════════════════
// MEP Design Studio V9.22 — 3D MEP Viewer (Three.js)
// Phase 1: Ducts + Pipes + Terminals + Equipment + Walls
// ═══════════════════════════════════════════════════════════════
var _3d_scene = null, _3d_camera = null, _3d_renderer = null, _3d_controls = null;
var _3d_animId = null;
var _3d_modal = null;
// ═══ COORDINATE CONVERSION ═══
// Canvas 2D → Three.js 3D
// Canvas X → Three.js X (meters)
// Canvas Y → Three.js Z (negative — canvas Y goes down, 3D Z goes toward camera)
// Elevation → Three.js Y (meters)
function _3d_x(canvasX) { return canvasX / ppm; }
function _3d_z(canvasY) { return -canvasY / ppm; }
function _3d_y(elevMM) { return (elevMM || 0) / 1000; }
// ═══ OPEN 3D VIEW ═══
function open3DView() {
    if (_3d_modal) {
        close3DView();
    }
    // Create modal overlay
    var m = document.createElement('div');
    m.id = 'view3DModal';
    m.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.85);z-index:200000;display:flex;flex-direction:column';
    // Header bar
    var hdr = document.createElement('div');
    hdr.style.cssText = 'display:flex;align-items:center;padding:8px 16px;background:linear-gradient(135deg,#0D47A1,#1565C0);color:#fff;gap:10px;flex-shrink:0';
    hdr.innerHTML = '<span style="font-size:1.1rem;font-weight:700;font-family:Outfit,sans-serif">🎥 3D MEP View</span>'
        + '<span id="_3d_stats" style="font-size:0.65rem;opacity:0.7;margin-left:8px"></span>'
        + '<span style="flex:1"></span>'
        // System toggles
        + '<button id="_3d_tHVAC" onclick="_3d_toggleSys(\'hvac\')" style="background:#FF5722;color:#fff;border:none;padding:4px 10px;border-radius:4px;font-size:0.6rem;font-weight:700;cursor:pointer">🌀HVAC</button>'
        + '<button id="_3d_tPLMB" onclick="_3d_toggleSys(\'plmb\')" style="background:#1976D2;color:#fff;border:none;padding:4px 10px;border-radius:4px;font-size:0.6rem;font-weight:700;cursor:pointer">🔵PLMB</button>'
        + '<button id="_3d_tFIRE" onclick="_3d_toggleSys(\'fire\')" style="background:#D50000;color:#fff;border:none;padding:4px 10px;border-radius:4px;font-size:0.6rem;font-weight:700;cursor:pointer">🔴FIRE</button>'
        + '<button id="_3d_tELEC" onclick="_3d_toggleSys(\'elec\')" style="background:#4A148C;color:#fff;border:none;padding:4px 10px;border-radius:4px;font-size:0.6rem;font-weight:700;cursor:pointer">⚡ELEC</button>'
        + '<button id="_3d_tARCH" onclick="_3d_toggleSys(\'arch\')" style="background:#E65100;color:#fff;border:none;padding:4px 10px;border-radius:4px;font-size:0.6rem;font-weight:700;cursor:pointer">🏗ARCH</button>'
        + '<span style="border-left:1px solid rgba(255,255,255,0.3);height:24px;margin:0 6px"></span>'
        + '<button onclick="close3DView()" style="background:rgba(255,255,255,0.15);color:#fff;border:1px solid rgba(255,255,255,0.3);padding:4px 14px;border-radius:4px;font-size:0.75rem;font-weight:700;cursor:pointer">✕ Close</button>';
    m.appendChild(hdr);
    // 3D Canvas container
    var container = document.createElement('div');
    container.id = '_3d_container';
    container.style.cssText = 'flex:1;position:relative;overflow:hidden';
    m.appendChild(container);
    // Bottom bar — camera presets
    var btm = document.createElement('div');
    btm.style.cssText = 'display:flex;align-items:center;padding:6px 16px;background:#0D47A1;gap:6px;flex-shrink:0';
    btm.innerHTML = '<span style="color:rgba(255,255,255,0.6);font-size:0.6rem;font-weight:700">CAMERA:</span>'
        + '<button onclick="_3d_camPreset(\'iso\')" style="background:rgba(255,255,255,0.15);color:#fff;border:none;padding:3px 10px;border-radius:3px;font-size:0.6rem;font-weight:600;cursor:pointer">🎲 Iso</button>'
        + '<button onclick="_3d_camPreset(\'top\')" style="background:rgba(255,255,255,0.15);color:#fff;border:none;padding:3px 10px;border-radius:3px;font-size:0.6rem;font-weight:600;cursor:pointer">⬇ Top</button>'
        + '<button onclick="_3d_camPreset(\'front\')" style="background:rgba(255,255,255,0.15);color:#fff;border:none;padding:3px 10px;border-radius:3px;font-size:0.6rem;font-weight:600;cursor:pointer">➡ Front</button>'
        + '<button onclick="_3d_camPreset(\'side\')" style="background:rgba(255,255,255,0.15);color:#fff;border:none;padding:3px 10px;border-radius:3px;font-size:0.6rem;font-weight:600;cursor:pointer">⬆ Side</button>'
        + '<button onclick="_3d_fitAll()" style="background:rgba(255,255,255,0.15);color:#fff;border:none;padding:3px 10px;border-radius:3px;font-size:0.6rem;font-weight:600;cursor:pointer">⊞ Fit All</button>'
        + '<span style="flex:1"></span>'
        + '<span style="color:rgba(255,255,255,0.5);font-size:0.55rem">Left-drag: Orbit | Scroll: Zoom | Right-drag: Pan</span>';
    m.appendChild(btm);
    document.body.appendChild(m);
    _3d_modal = m;
    // Initialize Three.js
    _3d_initScene(container);
    _3d_buildScene();
    _3d_fitAll();
    _3d_animate();
}
// ═══ CLOSE 3D VIEW ═══
function close3DView() {
    if (_3d_animId) {
        cancelAnimationFrame(_3d_animId);
        _3d_animId = null;
    }
    if (_3d_controls) {
        _3d_controls.dispose();
        _3d_controls = null;
    }
    if (_3d_renderer) {
        _3d_renderer.dispose();
        _3d_renderer = null;
    }
    if (_3d_scene) {
        _3d_scene.traverse(function (obj) { if (obj.geometry)
            obj.geometry.dispose(); if (obj.material) {
            if (Array.isArray(obj.material))
                obj.material.forEach(function (m) { m.dispose(); });
            else
                obj.material.dispose();
        } });
        _3d_scene = null;
    }
    _3d_camera = null;
    if (_3d_modal) {
        _3d_modal.remove();
        _3d_modal = null;
    }
}
// ═══ INIT THREE.JS SCENE ═══
function _3d_initScene(container) {
    var w = container.clientWidth, h = container.clientHeight;
    // Scene
    _3d_scene = new THREE.Scene();
    _3d_scene.background = new THREE.Color('#16213e');
    _3d_scene.fog = new THREE.Fog('#16213e', 80, 200);
    // Camera
    _3d_camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 500);
    _3d_camera.position.set(20, 15, 20);
    _3d_camera.lookAt(0, 3, 0);
    // Renderer
    _3d_renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    _3d_renderer.setSize(w, h);
    _3d_renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    _3d_renderer.shadowMap.enabled = true;
    _3d_renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(_3d_renderer.domElement);
    // Orbit Controls
    _3d_controls = new THREE.OrbitControls(_3d_camera, _3d_renderer.domElement);
    _3d_controls.enableDamping = true;
    _3d_controls.dampingFactor = 0.08;
    _3d_controls.minDistance = 1;
    _3d_controls.maxDistance = 200;
    _3d_controls.maxPolarAngle = Math.PI * 0.95;
    // Lights
    var ambLight = new THREE.AmbientLight(0xffffff, 0.45);
    _3d_scene.add(ambLight);
    var dirLight = new THREE.DirectionalLight(0xffffff, 0.75);
    dirLight.position.set(30, 40, 20);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 150;
    dirLight.shadow.camera.left = -60;
    dirLight.shadow.camera.right = 60;
    dirLight.shadow.camera.top = 60;
    dirLight.shadow.camera.bottom = -60;
    _3d_scene.add(dirLight);
    var hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x362d1b, 0.3);
    _3d_scene.add(hemiLight);
    // Resize handler
    var resizeObs = new ResizeObserver(function () {
        var nw = container.clientWidth, nh = container.clientHeight;
        if (nw > 0 && nh > 0) {
            _3d_camera.aspect = nw / nh;
            _3d_camera.updateProjectionMatrix();
            _3d_renderer.setSize(nw, nh);
        }
    });
    resizeObs.observe(container);
}
// ═══ BUILD 3D SCENE — Master Function ═══
var _3d_groups = { hvac: null, plmb: null, fire: null, elec: null, arch: null };
function _3d_buildScene() {
    if (!_3d_scene)
        return;
    // Create groups for toggling
    _3d_groups.hvac = new THREE.Group();
    _3d_groups.hvac.name = 'hvac';
    _3d_groups.plmb = new THREE.Group();
    _3d_groups.plmb.name = 'plmb';
    _3d_groups.fire = new THREE.Group();
    _3d_groups.fire.name = 'fire';
    _3d_groups.elec = new THREE.Group();
    _3d_groups.elec.name = 'elec';
    _3d_groups.arch = new THREE.Group();
    _3d_groups.arch.name = 'arch';
    // Floor grid
    _3d_addFloorGrid();
    // MEP elements
    var counts = { ducts: 0, pipes: 0, items: 0, equip: 0, walls: 0 };
    counts.ducts = _3d_addDucts();
    counts.pipes = _3d_addPipes();
    counts.items = _3d_addItems();
    counts.equip = _3d_addEquipment();
    counts.walls = _3d_addWalls();
    // Add groups to scene
    for (var k in _3d_groups) {
        if (_3d_groups[k])
            _3d_scene.add(_3d_groups[k]);
    }
    // Stats
    var el = document.getElementById('_3d_stats');
    if (el)
        el.textContent = 'Ducts: ' + counts.ducts + ' | Pipes: ' + counts.pipes + ' | Terminals: ' + counts.items + ' | Equipment: ' + counts.equip + ' | Walls: ' + counts.walls;
}
// ═══ FLOOR GRID ═══
function _3d_addFloorGrid() {
    var grid = new THREE.GridHelper(100, 100, 0x333355, 0x222244);
    grid.position.y = 0;
    _3d_scene.add(grid);
    // Axis helper
    var axes = new THREE.AxesHelper(3);
    axes.position.set(0, 0.01, 0);
    _3d_scene.add(axes);
}
// ═══ ADD DUCTS ═══
function _3d_addDucts() {
    if (typeof D === 'undefined' || !D || !D.length)
        return 0;
    var count = 0;
    D.forEach(function (d) {
        if (!d || !d.start || !d.end)
            return;
        var dx = d.end.x - d.start.x, dy = d.end.y - d.start.y;
        var len = Math.sqrt(dx * dx + dy * dy) / ppm; // meters
        if (len < 0.01)
            return;
        var angle = Math.atan2(dy, dx);
        var midX = _3d_x((d.start.x + d.end.x) / 2);
        var midZ = _3d_z((d.start.y + d.end.y) / 2);
        var elevY = _3d_y(d.elev || 3000);
        var w_m = (d.width || 400) / 1000;
        var h_m = (d.height || 300) / 1000;
        var dia_m = (d.dia || 0) / 1000;
        // Color from duct type (with standard fallbacks)
        var _DUCT_COL = { SA: '#2196F3', RA: '#FF9800', EA: '#9C27B0', FA: '#4CAF50', TE: '#795548', KE: '#FF5722', TF: '#009688', UF: '#8BC34A' };
        var colHex = COL[d.type] || _DUCT_COL[d.type] || '#888888';
        var col = new THREE.Color(colHex);
        var geo, mesh;
        if (d.shape === 'Round' && dia_m > 0) {
            // Round duct — cylinder lying on side
            geo = new THREE.CylinderGeometry(dia_m / 2, dia_m / 2, len, 16);
            geo.rotateZ(Math.PI / 2); // make it horizontal along X
        }
        else {
            // Rectangular or Oval — box
            geo = new THREE.BoxGeometry(len, h_m, w_m);
        }
        var mat = new THREE.MeshPhongMaterial({
            color: col,
            transparent: true,
            opacity: 0.75,
            shininess: 30,
            side: THREE.DoubleSide
        });
        mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(midX, elevY, midZ);
        mesh.rotation.y = -angle;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { type: 'duct', tag: d.tag || '', system: d.type };
        _3d_groups.hvac.add(mesh);
        // Wireframe overlay for clarity
        var wire = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: col.clone().multiplyScalar(0.6), linewidth: 1 }));
        wire.position.copy(mesh.position);
        wire.rotation.copy(mesh.rotation);
        _3d_groups.hvac.add(wire);
        count++;
    });
    return count;
}
// ═══ ADD PIPES ═══
function _3d_addPipes() {
    if (typeof PP === 'undefined' || !PP || !PP.length)
        return 0;
    var count = 0;
    PP.forEach(function (p) {
        if (!p || !p.start || !p.end)
            return;
        var sys = PIPE_SYS[p.sys];
        if (!sys)
            return;
        var dx = p.end.x - p.start.x, dy = p.end.y - p.start.y;
        var len = Math.sqrt(dx * dx + dy * dy) / ppm;
        if (len < 0.01)
            return;
        var angle = Math.atan2(dy, dx);
        var midX = _3d_x((p.start.x + p.end.x) / 2);
        var midZ = _3d_z((p.start.y + p.end.y) / 2);
        var elevY = _3d_y(p.elev || sys.runH || 3000);
        var radius_m = Math.max((p.size || 25) / 2 / 1000, 0.008); // min 8mm radius for visibility
        var col = new THREE.Color(sys.col || '#888');
        // Pipe as cylinder
        var geo = new THREE.CylinderGeometry(radius_m, radius_m, len, 12);
        geo.rotateZ(Math.PI / 2);
        var mat = new THREE.MeshPhongMaterial({
            color: col,
            transparent: true,
            opacity: 0.85,
            shininess: 60
        });
        var mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(midX, elevY, midZ);
        mesh.rotation.y = -angle;
        mesh.castShadow = true;
        mesh.userData = { type: 'pipe', tag: p.tag || '', system: p.sys };
        // Route to correct group
        if (sys.isFire)
            _3d_groups.fire.add(mesh);
        else if (sys.isRef)
            _3d_groups.hvac.add(mesh);
        else
            _3d_groups.plmb.add(mesh);
        count++;
    });
    return count;
}
// ═══ ADD ITEMS (Terminals / Fittings) ═══
function _3d_addItems() {
    if (typeof IT === 'undefined' || !IT || !IT.length)
        return 0;
    var count = 0;
    IT.forEach(function (it) {
        if (!it)
            return;
        var def = ITEM_DEFS[it.tp];
        if (!def)
            return;
        var x = _3d_x(it.x);
        var z = _3d_z(it.y);
        var y = _3d_y(it.elev || def._elev || 3000);
        var w_m = (it.w || def.dW || 300) / 1000;
        var h_m = (it.h || def.dH || 300) / 1000;
        var depth = 0.05; // thin 50mm depth for terminals
        var colHex = it.col || def.col || '#E91E63';
        var col = new THREE.Color(colHex);
        var geo, mesh;
        var cat = def.cat;
        if (cat === 'term') {
            // Terminals — thin box or disc
            var isRound = ['rn_diff', 'jet', 'swirl', 'drum', 'nozzle_adj', 'disc_valve_sa', 'disc_valve_ea', 'am_rnd', 'cos_rnd', 'am_swirl_fix', 'am_swirl_adj', 'cos_swirl', 'am_drum', 'am_perf', 'cos_perf', 'perf'].indexOf(it.tp) >= 0;
            if (isRound) {
                var r = Math.max(w_m, h_m) / 2;
                geo = new THREE.CylinderGeometry(r, r, depth, 16);
            }
            else {
                geo = new THREE.BoxGeometry(w_m, depth, h_m);
            }
        }
        else if (cat === 'fit' || cat === 'ashrae') {
            // Fittings — small colored cubes
            depth = 0.08;
            geo = new THREE.BoxGeometry(w_m * 0.6, depth, h_m * 0.6);
        }
        else if (cat === 'pln') {
            // Plenums — taller box
            depth = 0.25;
            geo = new THREE.BoxGeometry(w_m, depth, h_m);
        }
        else if (cat === 'att') {
            // Attenuators — elongated box
            depth = 0.3;
            geo = new THREE.BoxGeometry(w_m, h_m * 0.8, depth);
        }
        else if (cat === 'ctsa') {
            depth = 0.15;
            geo = new THREE.BoxGeometry(w_m, depth, h_m);
        }
        else {
            geo = new THREE.BoxGeometry(w_m, 0.1, h_m);
        }
        var mat = new THREE.MeshPhongMaterial({
            color: col,
            transparent: true,
            opacity: 0.8,
            shininess: 40
        });
        mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        if (it._angle)
            mesh.rotation.y = -it._angle;
        mesh.castShadow = true;
        mesh.userData = { type: 'item', tag: it.tag || '', tp: it.tp };
        _3d_groups.hvac.add(mesh);
        count++;
    });
    return count;
}
// ═══ ADD EQUIPMENT (AHU/FCU/VRF from IT[] where cat==='eq') ═══
function _3d_addEquipment() {
    if (typeof IT === 'undefined' || !IT || !IT.length)
        return 0;
    var count = 0;
    IT.forEach(function (it) {
        if (!it)
            return;
        var def = ITEM_DEFS[it.tp];
        if (!def || def.cat !== 'eq')
            return;
        var x = _3d_x(it.x);
        var z = _3d_z(it.y);
        var y = _3d_y(it.elev || 3000);
        var w_m = (it.w || def.dW || 800) / 1000;
        var h_m = (it.h || def.dH || 600) / 1000;
        var depth_m = Math.min(w_m, h_m) * 0.6; // approximate depth
        var colHex = it.col || def.col || '#00838F';
        var col = new THREE.Color(colHex);
        // Equipment box
        var geo = new THREE.BoxGeometry(w_m, depth_m, h_m);
        var mat = new THREE.MeshPhongMaterial({
            color: col,
            transparent: true,
            opacity: 0.7,
            shininess: 20
        });
        var mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        if (it._angle)
            mesh.rotation.y = -it._angle;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData = { type: 'equipment', tag: it.tag || '', tp: it.tp };
        _3d_groups.hvac.add(mesh);
        // Wireframe for equipment
        var wire = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 1, transparent: true, opacity: 0.4 }));
        wire.position.copy(mesh.position);
        wire.rotation.copy(mesh.rotation);
        _3d_groups.hvac.add(wire);
        count++;
    });
    // VRF Units (from VRF_DATA if present)
    if (typeof VRF_UNITS !== 'undefined' && VRF_UNITS) {
        VRF_UNITS.forEach(function (u) {
            if (!u)
                return;
            var x = _3d_x(u.x || 0);
            var z = _3d_z(u.y || 0);
            var y = _3d_y(u.elev || 3000);
            var w_m = (u.w || 800) / 1000;
            var h_m = (u.h || 600) / 1000;
            var d_m = (u.d || 400) / 1000;
            var geo = new THREE.BoxGeometry(w_m, d_m, h_m);
            var mat = new THREE.MeshPhongMaterial({ color: new THREE.Color('#7B1FA2'), transparent: true, opacity: 0.7 });
            var mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(x, y, z);
            mesh.castShadow = true;
            mesh.userData = { type: 'vrf', tag: u.tag || '' };
            _3d_groups.hvac.add(mesh);
            var wire = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 }));
            wire.position.copy(mesh.position);
            _3d_groups.hvac.add(wire);
            count++;
        });
    }
    return count;
}
// ═══ ADD WALLS ═══
function _3d_addWalls() {
    if (typeof ARCH_WALLS === 'undefined' || !ARCH_WALLS || !ARCH_WALLS.length)
        return 0;
    var count = 0;
    ARCH_WALLS.forEach(function (w) {
        if (!w || !w.p1 || !w.p2)
            return;
        var x1 = _3d_x(w.p1.x), z1 = _3d_z(w.p1.y);
        var x2 = _3d_x(w.p2.x), z2 = _3d_z(w.p2.y);
        var dx = x2 - x1, dz = z2 - z1;
        var len = Math.sqrt(dx * dx + dz * dz);
        if (len < 0.01)
            return;
        var angle = Math.atan2(dz, dx);
        var midX = (x1 + x2) / 2;
        var midZ = (z1 + z2) / 2;
        var thk_m = (w.thickness || 200) / 1000;
        var wallH_m = (w.wallHeight || 3000) / 1000;
        var geo = new THREE.BoxGeometry(len, wallH_m, thk_m);
        var mat = new THREE.MeshPhongMaterial({
            color: new THREE.Color(w.color || '#9E9E9E'),
            transparent: true,
            opacity: 0.25,
            side: THREE.DoubleSide
        });
        var mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(midX, wallH_m / 2, midZ);
        mesh.rotation.y = -angle;
        mesh.receiveShadow = true;
        mesh.userData = { type: 'wall', tag: w.tag || '' };
        _3d_groups.arch.add(mesh);
        // Wall edges
        var wire = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x666666, transparent: true, opacity: 0.5 }));
        wire.position.copy(mesh.position);
        wire.rotation.copy(mesh.rotation);
        _3d_groups.arch.add(wire);
        count++;
    });
    // Floor slab from areas
    if (typeof AREAS !== 'undefined' && AREAS && AREAS.length > 0) {
        AREAS.forEach(function (area) {
            if (!area.pts || area.pts.length < 3)
                return;
            // Create floor plane for each area
            var shape = new THREE.Shape();
            shape.moveTo(_3d_x(area.pts[0].x), _3d_z(area.pts[0].y));
            for (var i = 1; i < area.pts.length; i++) {
                shape.lineTo(_3d_x(area.pts[i].x), _3d_z(area.pts[i].y));
            }
            shape.closePath();
            var geo = new THREE.ShapeGeometry(shape);
            var mat = new THREE.MeshPhongMaterial({
                color: new THREE.Color(area.color || '#37474F'),
                transparent: true,
                opacity: 0.15,
                side: THREE.DoubleSide
            });
            var mesh = new THREE.Mesh(geo, mat);
            mesh.rotation.x = -Math.PI / 2; // lay flat
            mesh.position.y = 0.01; // just above grid
            mesh.receiveShadow = true;
            _3d_groups.arch.add(mesh);
        });
    }
    return count;
}
// ═══ PIPE FITTINGS ═══
function _3d_addPipeFittings() {
    if (typeof PF === 'undefined' || !PF || !PF.length)
        return;
    PF.forEach(function (f) {
        if (!f)
            return;
        var x = _3d_x(f.x);
        var z = _3d_z(f.y);
        var sys = PIPE_SYS[f.sys];
        var y = _3d_y(f.elev || (sys ? sys.runH : 3000) || 3000);
        var r = 0.03; // 30mm sphere
        var col = new THREE.Color(sys ? sys.col : '#FF5722');
        var geo = new THREE.SphereGeometry(r, 8, 8);
        var mat = new THREE.MeshPhongMaterial({ color: col, shininess: 60 });
        var mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        mesh.userData = { type: 'fitting', tp: f.tp || '' };
        if (sys && sys.isFire)
            _3d_groups.fire.add(mesh);
        else
            _3d_groups.plmb.add(mesh);
    });
}
// ═══ SYSTEM TOGGLE ═══
function _3d_toggleSys(sys) {
    var grp = _3d_groups[sys];
    if (!grp)
        return;
    grp.visible = !grp.visible;
    var btn = document.getElementById('_3d_t' + sys.toUpperCase().replace('PLMB', 'PLMB').replace('HVAC', 'HVAC'));
    if (!btn)
        btn = document.getElementById('_3d_t' + { hvac: 'HVAC', plmb: 'PLMB', fire: 'FIRE', elec: 'ELEC', arch: 'ARCH' }[sys]);
    if (btn)
        btn.style.opacity = grp.visible ? '1' : '0.35';
}
// ═══ CAMERA PRESETS ═══
function _3d_camPreset(view) {
    if (!_3d_camera || !_3d_controls)
        return;
    var bb = _3d_getBounds();
    var cx = (bb.min.x + bb.max.x) / 2;
    var cy = (bb.min.y + bb.max.y) / 2;
    var cz = (bb.min.z + bb.max.z) / 2;
    var size = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z, 5);
    var dist = size * 1.2;
    _3d_controls.target.set(cx, cy, cz);
    if (view === 'top') {
        _3d_camera.position.set(cx, cy + dist, cz);
    }
    else if (view === 'front') {
        _3d_camera.position.set(cx, cy, cz + dist);
    }
    else if (view === 'side') {
        _3d_camera.position.set(cx + dist, cy, cz);
    }
    else { // iso
        _3d_camera.position.set(cx + dist * 0.6, cy + dist * 0.5, cz + dist * 0.6);
    }
    _3d_camera.lookAt(cx, cy, cz);
    _3d_controls.update();
}
// ═══ FIT ALL ═══
function _3d_fitAll() {
    if (!_3d_camera || !_3d_controls || !_3d_scene)
        return;
    var bb = _3d_getBounds();
    var cx = (bb.min.x + bb.max.x) / 2;
    var cy = (bb.min.y + bb.max.y) / 2;
    var cz = (bb.min.z + bb.max.z) / 2;
    var size = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z, 5);
    var dist = size * 1.5;
    _3d_controls.target.set(cx, cy, cz);
    _3d_camera.position.set(cx + dist * 0.6, cy + dist * 0.4, cz + dist * 0.6);
    _3d_camera.lookAt(cx, cy, cz);
    _3d_controls.update();
}
// ═══ GET SCENE BOUNDS ═══
function _3d_getBounds() {
    var box = new THREE.Box3();
    var hasObj = false;
    _3d_scene.traverse(function (obj) {
        if (obj.isMesh && obj.geometry) {
            obj.geometry.computeBoundingBox();
            var b = obj.geometry.boundingBox.clone();
            b.applyMatrix4(obj.matrixWorld);
            box.union(b);
            hasObj = true;
        }
    });
    if (!hasObj) {
        box.min.set(-10, 0, -10);
        box.max.set(10, 5, 10);
    }
    return box;
}
// ═══ ANIMATION LOOP ═══
function _3d_animate() {
    _3d_animId = requestAnimationFrame(_3d_animate);
    if (!_3d_renderer || !_3d_scene || !_3d_camera)
        return;
    _3d_controls.update();
    _3d_renderer.render(_3d_scene, _3d_camera);
}
console.log('✅ three-view.ts loaded — 3D MEP Viewer (Three.js)');
//# sourceMappingURL=three-view.js.map