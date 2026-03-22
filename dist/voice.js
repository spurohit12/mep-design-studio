// @ts-nocheck
// ═══════════════════════════════════════════════════════════════════════════
// VOICE COMMANDS — MEP Design Studio V9.35
// Web Speech API voice-activated tool placement
// Three modes: Push-to-talk, Always-listening, Wake word ("Hey Studio")
// ═══════════════════════════════════════════════════════════════════════════
// ── VOICE COMMAND MAP ──
var VOICE_COMMANDS = [
    // ═══ HVAC DUCTS ═══
    { phrases: ['supply duct', 'draw supply', 'sa duct', 'supply air', 'supply air duct'], action: function () { sD('supply'); }, category: 'HVAC', description: 'Draw Supply Air duct' },
    { phrases: ['return duct', 'draw return', 'ra duct', 'return air', 'return air duct'], action: function () { sD('return'); }, category: 'HVAC', description: 'Draw Return Air duct' },
    { phrases: ['exhaust duct', 'draw exhaust', 'ea duct', 'exhaust air'], action: function () { sD('exhaust'); }, category: 'HVAC', description: 'Draw Exhaust Air duct' },
    { phrases: ['fresh air duct', 'draw fresh air', 'fa duct', 'fresh air', 'outside air'], action: function () { sD('fresh'); }, category: 'HVAC', description: 'Draw Fresh Air duct' },
    { phrases: ['toilet exhaust', 'te duct', 'toilet exhaust duct', 'bathroom exhaust'], action: function () { sD('toilet'); }, category: 'HVAC', description: 'Draw Toilet Exhaust duct' },
    { phrases: ['kitchen exhaust', 'ke duct', 'kitchen exhaust duct', 'kitchen hood'], action: function () { sD('kitchen'); }, category: 'HVAC', description: 'Draw Kitchen Exhaust duct' },
    { phrases: ['transfer fan duct', 'tfa duct', 'transfer air'], action: function () { sD('tfa'); }, category: 'HVAC', description: 'Draw Transfer Fan duct' },
    { phrases: ['utility fan duct', 'utfa duct', 'utility fan'], action: function () { sD('utfa'); }, category: 'HVAC', description: 'Draw Utility Fan duct' },
    // ═══ DUCT FITTINGS ═══
    { phrases: ['elbow', '90 degree elbow', '90 elbow', 'ninety degree elbow'], action: function () { sT('fit', 'elbow90'); }, category: 'HVAC Fittings', description: 'Place 90° elbow' },
    { phrases: ['45 elbow', '45 degree elbow', 'forty five elbow'], action: function () { sT('fit', 'elbow45'); }, category: 'HVAC Fittings', description: 'Place 45° elbow' },
    { phrases: ['tee', 'rectangular tee', 'duct tee'], action: function () { sT('fit', 'tee_rect'); }, category: 'HVAC Fittings', description: 'Place rectangular tee' },
    { phrases: ['straight tap', 'tap', 'duct tap'], action: function () { sT('fit', 'tap_str'); }, category: 'HVAC Fittings', description: 'Place straight tap' },
    { phrases: ['reducer', 'duct reducer', 'transition'], action: function () { sT('fit', 'reducer'); }, category: 'HVAC Fittings', description: 'Place reducer/transition' },
    { phrases: ['end cap', 'duct cap', 'cap'], action: function () { sT('fit', 'endcap'); }, category: 'HVAC Fittings', description: 'Place end cap' },
    // ═══ HVAC TERMINALS & EQUIPMENT ═══
    { phrases: ['place terminal', 'terminal', 'diffuser', 'grille', 'place diffuser'], action: function () { placeTerminal(); }, category: 'HVAC', description: 'Place terminal/diffuser' },
    { phrases: ['place equipment', 'equipment', 'ahu', 'fcu', 'fan', 'place ahu'], action: function () { placeEquip(); }, category: 'HVAC', description: 'Place equipment (AHU/FCU)' },
    { phrases: ['vav unit', 'vav', 'variable air volume'], action: function () { sT('vav', 'vav_rect'); }, category: 'HVAC', description: 'Place VAV unit' },
    { phrases: ['flex duct', 'flexible duct', 'flex connection'], action: function () { sT('flex', 'flex_round'); }, category: 'HVAC', description: 'Place flex duct' },
    { phrases: ['damper', 'volume damper', 'vcd', 'volume control damper'], action: function () { sT('fit', 'vcd'); }, category: 'HVAC', description: 'Place volume control damper' },
    { phrases: ['fire damper', 'fsd', 'fire smoke damper'], action: function () { sT('fit', 'fsd'); }, category: 'HVAC', description: 'Place fire/smoke damper' },
    // ═══ VRF ═══
    { phrases: ['vrf indoor', 'indoor unit', 'idu', 'vrf idu', 'place indoor unit'], action: function () { placeVrfIdu(); }, category: 'VRF', description: 'Place VRF indoor unit' },
    // ═══ PIPES ═══
    { phrases: ['cold water pipe', 'cw pipe', 'cold water', 'draw cold water'], action: function () { sPipe('CW'); }, category: 'Plumbing', description: 'Draw cold water pipe' },
    { phrases: ['hot water pipe', 'hw pipe', 'hot water', 'draw hot water'], action: function () { sPipe('HW'); }, category: 'Plumbing', description: 'Draw hot water pipe' },
    { phrases: ['soil pipe', 'swr pipe', 'soil waste', 'sewage pipe', 'sewer pipe'], action: function () { sPipe('SWR'); }, category: 'Plumbing', description: 'Draw soil/waste pipe' },
    { phrases: ['drain pipe', 'dwr pipe', 'drain waste', 'drainage pipe'], action: function () { sPipe('DWR'); }, category: 'Plumbing', description: 'Draw drain/waste pipe' },
    { phrases: ['gas pipe', 'draw gas', 'gas line'], action: function () { sPipe('GAS'); }, category: 'Plumbing', description: 'Draw gas pipe' },
    { phrases: ['cold water return', 'cwr pipe', 'cw return'], action: function () { sPipe('CWR'); }, category: 'Plumbing', description: 'Draw CW return pipe' },
    { phrases: ['hot water return', 'hwr pipe', 'hw return'], action: function () { sPipe('HWR'); }, category: 'Plumbing', description: 'Draw HW return pipe' },
    { phrases: ['refrigerant pipe', 'refrigerant liquid', 'ref pipe'], action: function () { sPipe('REF_L'); }, category: 'VRF', description: 'Draw refrigerant liquid pipe' },
    // ═══ PLUMBING FIXTURES ═══
    { phrases: ['sprinkler', 'fire sprinkler', 'place sprinkler', 'upright sprinkler'], action: function () { placeFixture('SPK_ACP'); }, category: 'Fire', description: 'Place upright sprinkler' },
    { phrases: ['pendant sprinkler', 'concealed pendant', 'pendent sprinkler'], action: function () { placeFixture('SPK_PCP'); }, category: 'Fire', description: 'Place pendant sprinkler' },
    { phrases: ['concealed sprinkler', 'flush sprinkler'], action: function () { placeFixture('SPK_CP'); }, category: 'Fire', description: 'Place concealed sprinkler' },
    { phrases: ['sprinkler drain', 'drain cup', 'test drain'], action: function () { placeFixture('SPK_DREN'); }, category: 'Fire', description: 'Place sprinkler drain' },
    // ═══ VALVES ═══
    { phrases: ['ball valve', 'place ball valve'], action: function () { placeValve('ball'); }, category: 'Plumbing', description: 'Place ball valve' },
    { phrases: ['gate valve', 'place gate valve'], action: function () { placeValve('gate'); }, category: 'Plumbing', description: 'Place gate valve' },
    { phrases: ['butterfly valve', 'place butterfly valve'], action: function () { placeValve('butterfly'); }, category: 'Plumbing', description: 'Place butterfly valve' },
    { phrases: ['check valve', 'nrv', 'non return valve'], action: function () { placeValve('nrv'); }, category: 'Plumbing', description: 'Place NRV/check valve' },
    { phrases: ['prv', 'pressure reducing valve', 'pressure regulator'], action: function () { placeValve('prv'); }, category: 'Plumbing', description: 'Place PRV' },
    { phrases: ['strainer', 'y strainer', 'pipe strainer'], action: function () { placeValve('strainer'); }, category: 'Plumbing', description: 'Place strainer' },
    // ═══ FIRE VALVES ═══
    { phrases: ['os and y valve', 'os&y', 'osny', 'gate valve fire'], action: function () { placeFireValve('osny'); }, category: 'Fire', description: 'Place OS&Y gate valve' },
    { phrases: ['alarm valve', 'alarm check valve', 'acv'], action: function () { placeFireValve('alarm'); }, category: 'Fire', description: 'Place alarm check valve' },
    { phrases: ['deluge valve', 'dlv', 'deluge'], action: function () { placeFireValve('deluge'); }, category: 'Fire', description: 'Place deluge valve' },
    { phrases: ['fire department connection', 'fdc', 'siamese connection'], action: function () { placeFireValve('fdc'); }, category: 'Fire', description: 'Place FDC' },
    // ═══ ELECTRICAL SOCKETS ═══
    { phrases: ['office sockets', 'office socket', 'office power', 'workplace sockets'], action: function () { showSocketPicker('Office'); }, category: 'Electrical', description: 'Open office socket picker' },
    { phrases: ['general sockets', 'general socket', 'general power'], action: function () { showSocketPicker('General'); }, category: 'Electrical', description: 'Open general socket picker' },
    { phrases: ['kitchen sockets', 'kitchen socket', 'kitchen power'], action: function () { showSocketPicker('Kitchen'); }, category: 'Electrical', description: 'Open kitchen socket picker' },
    { phrases: ['outdoor sockets', 'outdoor socket', 'outdoor power', 'weatherproof socket'], action: function () { showSocketPicker('Outdoor'); }, category: 'Electrical', description: 'Open outdoor socket picker' },
    { phrases: ['industrial sockets', 'industrial socket', 'industrial power'], action: function () { showSocketPicker('Industrial'); }, category: 'Electrical', description: 'Open industrial socket picker' },
    { phrases: ['wall socket', 'wall sockets', 'wall switch'], action: function () { showSocketPicker('Wall Socket'); }, category: 'Electrical', description: 'Open wall socket picker' },
    { phrases: ['floor box', 'floor boxes', 'floor socket'], action: function () { showSocketPicker('Floor Box'); }, category: 'Electrical', description: 'Open floor box picker' },
    { phrases: ['ceiling fan', 'place ceiling fan'], action: function () { showSocketPicker('Ceiling Fan'); }, category: 'Electrical', description: 'Open ceiling fan picker' },
    { phrases: ['sensor', 'sensors', 'motion sensor', 'occupancy sensor'], action: function () { showSocketPicker('Sensor'); }, category: 'Electrical', description: 'Open sensor picker' },
    { phrases: ['all sockets', 'socket picker', 'all electrical', 'show all sockets'], action: function () { showSocketPicker('ALL'); }, category: 'Electrical', description: 'Open full socket picker' },
    { phrases: ['distribution board', 'db', 'db picker', 'place db', 'electrical panel'], action: function () { showDBPicker(); }, category: 'Electrical', description: 'Open DB picker' },
    // ═══ RACEWAY / CABLE TRAY / CONDUIT / TRUNKING ═══
    { phrases: ['draw raceway', 'raceway', 'place raceway', 'start raceway'], action: function () { _showRwDrawPopup('raceway'); }, category: 'Electrical', description: 'Draw raceway (shows popup)' },
    { phrases: ['draw cable tray', 'cable tray', 'place cable tray', 'start cable tray'], action: function () { _showRwDrawPopup('ctray'); }, category: 'Electrical', description: 'Draw cable tray (shows popup)' },
    { phrases: ['draw conduit', 'conduit', 'place conduit', 'start conduit'], action: function () { showCdBar(); }, category: 'Electrical', description: 'Draw conduit' },
    { phrases: ['draw trunking', 'trunking', 'ceiling trunking', 'start trunking'], action: function () { showCeilTrunkPicker(); }, category: 'Electrical', description: 'Draw ceiling trunking (shows popup)' },
    { phrases: ['place junction box', 'junction box', 'jbox', 'j box'], action: function () { if (typeof showJBoxPicker === 'function')
            showJBoxPicker();
        else if (typeof placeTrunkJunction === 'function')
            placeTrunkJunction(); }, category: 'Electrical', description: 'Place junction box' },
    // ═══ LV / FAS DEVICES ═══
    { phrases: ['smoke detector', 'place smoke detector', 'photo smoke'], action: function () { placeLVDevice('smoke_photo'); }, category: 'LV/FAS', description: 'Place smoke detector' },
    { phrases: ['heat detector', 'place heat detector', 'thermal detector'], action: function () { placeLVDevice('heat_for'); }, category: 'LV/FAS', description: 'Place heat detector' },
    { phrases: ['manual call point', 'mcp', 'break glass', 'fire alarm pull'], action: function () { placeLVDevice('mcp'); }, category: 'LV/FAS', description: 'Place manual call point' },
    { phrases: ['pa speaker', 'speaker', 'public address', 'place speaker'], action: function () { placeLVDevice('pa_speaker'); }, category: 'LV/FAS', description: 'Place PA speaker' },
    { phrases: ['emergency light', 'place emergency light', 'exit light'], action: function () { placeLVDevice('emg_light'); }, category: 'LV/FAS', description: 'Place emergency light' },
    { phrases: ['fapa', 'fire alarm panel', 'facp', 'fire alarm control'], action: function () { placeLVDevice('facp'); }, category: 'LV/FAS', description: 'Place fire alarm panel' },
    { phrases: ['cctv', 'camera', 'cctv camera', 'security camera'], action: function () { placeLVDevice('cctv_dome'); }, category: 'LV/FAS', description: 'Place CCTV camera' },
    // ═══ EDIT COMMANDS ═══
    { phrases: ['undo', 'go back', 'undo that'], action: function () { doUndo(); }, category: 'Edit', description: 'Undo last action' },
    { phrases: ['redo', 'redo that', 'redo last'], action: function () { doRedo(); }, category: 'Edit', description: 'Redo last undone action' },
    { phrases: ['delete', 'delete selected', 'remove', 'remove selected'], action: function () { doDel(); }, category: 'Edit', description: 'Delete selected element' },
    { phrases: ['clear all', 'clear canvas', 'clear everything', 'delete all'], action: function () { doClear(); }, category: 'Edit', description: 'Clear entire canvas', destructive: true },
    // ═══ VIEW COMMANDS ═══
    { phrases: ['zoom in', 'closer', 'zoom closer'], action: function () { zoomIn(); }, category: 'View', description: 'Zoom in' },
    { phrases: ['zoom out', 'farther', 'zoom farther'], action: function () { zoomOut(); }, category: 'View', description: 'Zoom out' },
    { phrases: ['zoom fit', 'fit to view', 'fit all', 'zoom all', 'show all'], action: function () { zoomFit(); }, category: 'View', description: 'Fit all elements in view' },
    { phrases: ['toggle grid', 'grid', 'show grid', 'hide grid'], action: function () { togGrid(); }, category: 'View', description: 'Toggle grid on/off' },
    { phrases: ['measure', 'measure tool', 'ruler', 'measurement'], action: function () { togMeasure(); }, category: 'View', description: 'Toggle measure tool' },
    // ═══ NAVIGATION ═══
    { phrases: ['cancel', 'escape', 'stop', 'never mind', 'nevermind', 'stop drawing'], action: function () { cancelAllModes(); }, category: 'Navigation', description: 'Cancel current mode' },
    { phrases: ['select mode', 'select', 'pointer', 'selection mode', 'arrow'], action: function () { tool = { t: 'sel', s: null }; draw(); }, category: 'Navigation', description: 'Switch to select/pointer mode' },
    { phrases: ['text', 'text tool', 'add text', 'annotation', 'place text'], action: function () { sT('text', 'text'); }, category: 'Navigation', description: 'Activate text annotation tool' },
    // ═══ EXPORT ═══
    { phrases: ['save', 'save project', 'save file'], action: function () { document.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true })); }, category: 'Export', description: 'Save project (Ctrl+S)' },
    { phrases: ['export pdf', 'pdf export', 'make pdf', 'generate pdf'], action: function () { ePDF(); }, category: 'Export', description: 'Export PDF' },
    { phrases: ['export excel', 'excel export', 'make excel', 'export xlsx'], action: function () { eXL(); }, category: 'Export', description: 'Export Excel' },
    { phrases: ['export svg', 'svg export', 'vector export'], action: function () { exportSVG(); }, category: 'Export', description: 'Export SVG' },
    { phrases: ['layout pdf', 'print layout', 'layout drawing'], action: function () { exportLayoutPDF(true); }, category: 'Export', description: 'Export Layout PDF' },
    // ═══ HELP ═══
    { phrases: ['help', 'what can i say', 'voice commands', 'voice help', 'list commands'], action: function () { showVoiceHelp(); }, category: 'Help', description: 'Show voice command help' }
];
// ── VOICE STATE ──
var VOICE = {
    recognition: null,
    mode: 'push',
    isListening: false,
    wakeDetected: false,
    wakeTimer: null,
    confirmPending: null,
    confirmTimer: null,
    lastTranscript: '',
    micBtn: null,
    modeLabel: null,
    overlay: null,
    overlayTimer: null,
    supported: false
};
// ── LEVENSHTEIN DISTANCE ──
function _voiceLevenshtein(a, b) {
    var m = a.length, n = b.length;
    var dp = [];
    for (var i = 0; i <= m; i++) {
        dp[i] = [i];
    }
    for (var j = 1; j <= n; j++) {
        dp[0][j] = j;
    }
    for (var i = 1; i <= m; i++) {
        for (var j = 1; j <= n; j++) {
            dp[i][j] = a[i - 1] === b[j - 1]
                ? dp[i - 1][j - 1]
                : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
        }
    }
    return dp[m][n];
}
// ── NORMALIZE TRANSCRIPT ──
function _voiceNormalize(s) {
    return s.toLowerCase().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ').trim();
}
// ── FUZZY MATCH ENGINE ──
function matchVoiceCommand(rawTranscript) {
    var transcript = _voiceNormalize(rawTranscript);
    if (!transcript)
        return null;
    var bestCmd = null, bestScore = 0;
    for (var ci = 0; ci < VOICE_COMMANDS.length; ci++) {
        var cmd = VOICE_COMMANDS[ci];
        for (var pi = 0; pi < cmd.phrases.length; pi++) {
            var phrase = cmd.phrases[pi];
            var score = 0;
            // 1. Exact match
            if (transcript === phrase) {
                return cmd;
            }
            // 2. Contains match (phrase within transcript)
            if (transcript.indexOf(phrase) !== -1) {
                score = 0.95;
            }
            // 3. Transcript within phrase
            if (!score && phrase.indexOf(transcript) !== -1 && transcript.length >= 3) {
                score = 0.85;
            }
            // 4. Word overlap
            if (!score) {
                var tWords = transcript.split(' ');
                var pWords = phrase.split(' ');
                var matches = 0;
                for (var wi = 0; wi < pWords.length; wi++) {
                    for (var ti = 0; ti < tWords.length; ti++) {
                        if (tWords[ti] === pWords[wi]) {
                            matches++;
                            break;
                        }
                    }
                }
                var overlap = matches / pWords.length;
                if (overlap >= 0.7) {
                    score = overlap * 0.8;
                }
            }
            // 5. Levenshtein for short phrases
            if (!score) {
                var dist = _voiceLevenshtein(transcript, phrase);
                var maxLen = Math.max(transcript.length, phrase.length);
                if (phrase.length <= 12 && dist <= 2) {
                    score = 0.7;
                }
                else if (maxLen > 0 && (dist / maxLen) < 0.25) {
                    score = 0.65;
                }
            }
            if (score > bestScore) {
                bestScore = score;
                bestCmd = cmd;
            }
        }
    }
    return bestScore >= 0.6 ? bestCmd : null;
}
// ── EXECUTE COMMAND ──
function _voiceExecute(cmd) {
    if (cmd.destructive) {
        VOICE.confirmPending = cmd;
        showToast('Say "yes" to ' + cmd.description + ', or "cancel" to abort', '#FF9800');
        _voiceShowOverlay('Confirm: ' + cmd.description, '#FF9800');
        VOICE.confirmTimer = setTimeout(function () {
            VOICE.confirmPending = null;
            showToast('Voice command cancelled (timeout)', '#999');
        }, 10000);
        return;
    }
    try {
        cmd.action();
    }
    catch (e) {
        showToast('Voice command error: ' + e.message, '#F44336');
    }
}
// ── HANDLE CONFIRMATION ──
function _voiceHandleConfirm(transcript) {
    if (!VOICE.confirmPending)
        return false;
    var norm = _voiceNormalize(transcript);
    if (norm === 'yes' || norm === 'confirm' || norm === 'do it' || norm === 'go ahead' || norm === 'ok') {
        clearTimeout(VOICE.confirmTimer);
        var cmd = VOICE.confirmPending;
        VOICE.confirmPending = null;
        try {
            cmd.action();
        }
        catch (e) {
            showToast('Error: ' + e.message, '#F44336');
        }
        _voiceShowOverlay('Confirmed: ' + cmd.description, '#4CAF50');
        return true;
    }
    if (norm === 'no' || norm === 'cancel' || norm === 'stop' || norm === 'abort') {
        clearTimeout(VOICE.confirmTimer);
        VOICE.confirmPending = null;
        showToast('Cancelled', '#999');
        _voiceShowOverlay('Cancelled', '#999');
        return true;
    }
    // Different command — implicit cancel
    clearTimeout(VOICE.confirmTimer);
    VOICE.confirmPending = null;
    return false;
}
// ── VOICE RESULT HANDLER ──
function _onVoiceResult(event) {
    var last = event.results[event.results.length - 1];
    if (!last.isFinal) {
        // Interim: show what's being heard
        if (VOICE.overlay) {
            VOICE.overlay.querySelector('.voice-heard').textContent = last[0].transcript;
            VOICE.overlay.querySelector('.voice-match').textContent = '...';
            VOICE.overlay.querySelector('.voice-match').style.color = '#999';
            VOICE.overlay.style.display = 'block';
        }
        return;
    }
    // Collect all alternatives
    var transcripts = [];
    for (var i = 0; i < last.length; i++) {
        transcripts.push(last[i].transcript);
    }
    var primary = transcripts[0] || '';
    VOICE.lastTranscript = primary;
    // Wake word mode
    if (VOICE.mode === 'wake' && !VOICE.wakeDetected) {
        var norm = _voiceNormalize(primary);
        if (_voiceLevenshtein(norm, 'hey studio') <= 3 ||
            norm.indexOf('hey studio') !== -1 ||
            norm.indexOf('a studio') !== -1 ||
            norm.indexOf('hey studi') !== -1) {
            VOICE.wakeDetected = true;
            _voicePlayBeep();
            _voiceUpdateUI('wake-active');
            _voiceShowOverlay('Listening for command...', '#2196F3');
            VOICE.wakeTimer = setTimeout(function () {
                VOICE.wakeDetected = false;
                _voiceUpdateUI('wake');
                _voiceShowOverlay('Wake timeout — say "Hey Studio" again', '#999');
            }, 5000);
            return;
        }
        return; // Ignore non-wake utterances
    }
    // Reset wake state
    if (VOICE.mode === 'wake' && VOICE.wakeDetected) {
        VOICE.wakeDetected = false;
        clearTimeout(VOICE.wakeTimer);
        _voiceUpdateUI('wake');
    }
    // Check confirmation first
    if (_voiceHandleConfirm(primary))
        return;
    // Try matching across all alternatives
    var matched = null;
    for (var ai = 0; ai < transcripts.length; ai++) {
        matched = matchVoiceCommand(transcripts[ai]);
        if (matched)
            break;
    }
    if (matched) {
        _voiceShowOverlay(primary, '#4CAF50', matched.description);
        _voiceExecute(matched);
        showToast(matched.description, '#4CAF50');
    }
    else {
        _voiceShowOverlay(primary, '#FF9800', 'Unknown — say "help" for commands');
        showToast('Heard: "' + primary + '" — say "help" for commands', '#FF9800');
    }
    // Push-to-talk: stop after result
    if (VOICE.mode === 'push') {
        stopVoiceListening();
    }
}
// ── START / STOP LISTENING ──
function startVoiceListening() {
    if (!VOICE.supported || !VOICE.recognition)
        return;
    if (VOICE.isListening)
        return;
    try {
        VOICE.recognition.start();
        VOICE.isListening = true;
        _voiceUpdateUI('listening');
    }
    catch (e) {
        // Already started — ignore
    }
}
function stopVoiceListening() {
    if (!VOICE.recognition)
        return;
    try {
        VOICE.recognition.stop();
    }
    catch (e) { }
    VOICE.isListening = false;
    VOICE.wakeDetected = false;
    _voiceUpdateUI('idle');
}
// ── SET VOICE MODE ──
function setVoiceMode(mode) {
    stopVoiceListening();
    VOICE.mode = mode;
    if (VOICE.recognition) {
        VOICE.recognition.continuous = (mode !== 'push');
    }
    if (VOICE.modeLabel) {
        VOICE.modeLabel.textContent = mode === 'push' ? 'PTT' : mode === 'always' ? 'ALWAYS' : 'WAKE';
    }
    // Auto-start for always/wake modes
    if (mode === 'always' || mode === 'wake') {
        startVoiceListening();
    }
    showToast('Voice mode: ' + (mode === 'push' ? 'Push-to-Talk' : mode === 'always' ? 'Always Listening' : 'Wake Word ("Hey Studio")'), '#2196F3');
}
// ── CYCLE MODE ──
function _voiceCycleMode() {
    var modes = ['push', 'always', 'wake'];
    var idx = modes.indexOf(VOICE.mode);
    setVoiceMode(modes[(idx + 1) % 3]);
}
// ── UI UPDATE ──
function _voiceUpdateUI(state) {
    if (!VOICE.micBtn)
        return;
    VOICE.micBtn.className = 'tb voice-mic';
    if (state === 'listening')
        VOICE.micBtn.classList.add('voice-listening');
    else if (state === 'wake')
        VOICE.micBtn.classList.add('voice-wake-idle');
    else if (state === 'wake-active')
        VOICE.micBtn.classList.add('voice-wake-active');
    else if (state === 'error')
        VOICE.micBtn.classList.add('voice-error');
}
// ── OVERLAY ──
function _voiceShowOverlay(heard, color, matchText) {
    if (!VOICE.overlay)
        return;
    clearTimeout(VOICE.overlayTimer);
    var heardEl = VOICE.overlay.querySelector('.voice-heard');
    var matchEl = VOICE.overlay.querySelector('.voice-match');
    if (heardEl)
        heardEl.textContent = '"' + heard + '"';
    if (matchEl) {
        matchEl.textContent = matchText || '';
        matchEl.style.color = color;
    }
    VOICE.overlay.style.display = 'block';
    VOICE.overlayTimer = setTimeout(function () {
        if (VOICE.overlay)
            VOICE.overlay.style.display = 'none';
    }, 3500);
}
// ── BEEP (Wake word acknowledgment) ──
function _voicePlayBeep() {
    try {
        var ctx = new (window.AudioContext || window.webkitAudioContext)();
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 880;
        osc.type = 'sine';
        gain.gain.value = 0.15;
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
        osc.stop(ctx.currentTime + 0.15);
    }
    catch (e) { /* AudioContext not available */ }
}
// ── INJECT CSS ──
function _voiceInjectCSS() {
    var style = document.createElement('style');
    style.textContent = `
    .voice-mic {
      position: relative;
      font-size: 1rem !important;
      min-width: 32px;
      transition: background 0.2s, box-shadow 0.2s;
    }
    .voice-mic.voice-listening {
      background: #E8F5E9 !important;
      box-shadow: 0 0 0 2px #4CAF50, 0 0 8px rgba(76,175,80,0.4);
      animation: voicePulse 1.5s infinite;
    }
    .voice-mic.voice-wake-idle {
      background: #E3F2FD !important;
      box-shadow: 0 0 0 2px #2196F3;
    }
    .voice-mic.voice-wake-active {
      background: #BBDEFB !important;
      box-shadow: 0 0 0 2px #1565C0, 0 0 12px rgba(21,101,192,0.5);
      animation: voicePulse 1s infinite;
    }
    .voice-mic.voice-error {
      background: #FFEBEE !important;
      box-shadow: 0 0 0 2px #F44336;
    }
    .voice-mic.voice-disabled {
      opacity: 0.4;
      cursor: not-allowed !important;
    }
    @keyframes voicePulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.08); }
    }
    #voiceOverlay {
      position: fixed;
      top: 8px;
      right: 80px;
      background: rgba(255,255,255,0.97);
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 8px 14px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.15);
      z-index: 99999;
      font-family: 'Outfit', sans-serif;
      max-width: 340px;
      display: none;
      transition: opacity 0.2s;
    }
    #voiceOverlay .voice-heard {
      font-size: 0.75rem;
      color: #666;
      font-style: italic;
      margin-bottom: 2px;
    }
    #voiceOverlay .voice-match {
      font-size: 0.82rem;
      font-weight: 700;
    }
    .voice-mode-label {
      font-size: 0.55rem;
      font-weight: 700;
      color: #666;
      cursor: pointer;
      padding: 1px 4px;
      border-radius: 3px;
      background: #f0f0f0;
      margin-left: 2px;
      user-select: none;
      vertical-align: middle;
      line-height: 1;
    }
    .voice-mode-label:hover {
      background: #e0e0e0;
    }
  `;
    document.head.appendChild(style);
}
// ── CREATE MIC BUTTON ──
function _voiceCreateMicBtn() {
    var btn = document.createElement('button');
    btn.id = 'voiceMicBtn';
    btn.className = 'tb voice-mic';
    btn.title = 'Voice Commands — Click to talk, right-click for mode\nHotkey: Hold V';
    btn.innerHTML = '\uD83C\uDF99\uFE0F';
    btn.style.cssText = 'font-size:1rem;padding:2px 6px;margin-left:4px;';
    if (!VOICE.supported) {
        btn.classList.add('voice-disabled');
        btn.title = 'Voice commands require Chrome or Edge browser';
        btn.onclick = function () { showToast('Voice commands require Chrome or Edge', '#F44336'); };
    }
    else {
        btn.onclick = function () {
            if (VOICE.mode === 'push') {
                if (VOICE.isListening)
                    stopVoiceListening();
                else
                    startVoiceListening();
            }
            else {
                // Toggle for always/wake modes
                if (VOICE.isListening)
                    stopVoiceListening();
                else
                    startVoiceListening();
            }
        };
        btn.oncontextmenu = function (e) {
            e.preventDefault();
            _voiceCycleMode();
        };
    }
    // Mode label
    var modeLabel = document.createElement('span');
    modeLabel.className = 'voice-mode-label';
    modeLabel.textContent = 'PTT';
    modeLabel.title = 'Click to cycle: Push-to-Talk / Always Listening / Wake Word';
    modeLabel.onclick = function (e) { e.stopPropagation(); _voiceCycleMode(); };
    // Find toolbar to insert into — use the common/edit toolbar row
    var toolbar = document.querySelector('.tb-bar');
    if (toolbar) {
        var sep = document.createElement('span');
        sep.className = 'tb-sep';
        toolbar.appendChild(sep);
        toolbar.appendChild(btn);
        toolbar.appendChild(modeLabel);
    }
    else {
        document.body.appendChild(btn);
        document.body.appendChild(modeLabel);
    }
    VOICE.micBtn = btn;
    VOICE.modeLabel = modeLabel;
}
// ── CREATE OVERLAY ──
function _voiceCreateOverlay() {
    var ov = document.createElement('div');
    ov.id = 'voiceOverlay';
    ov.innerHTML = '<div class="voice-heard"></div><div class="voice-match"></div>';
    document.body.appendChild(ov);
    VOICE.overlay = ov;
}
// ── SHOW VOICE HELP ──
function showVoiceHelp() {
    var ex = document.getElementById('voiceHelpPop');
    if (ex) {
        ex.remove();
        return;
    }
    var cats = {};
    VOICE_COMMANDS.forEach(function (cmd) {
        if (!cats[cmd.category])
            cats[cmd.category] = [];
        cats[cmd.category].push(cmd);
    });
    var h = '<div style="background:linear-gradient(135deg,#1565C0,#0D47A1);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;border-radius:12px 12px 0 0">';
    h += '<div><div style="font-weight:700;font-size:1rem">\uD83C\uDF99\uFE0F Voice Commands</div>';
    h += '<div style="font-size:0.7rem;opacity:0.8">Say any of these commands to activate tools</div></div>';
    h += '<button onclick="document.getElementById(\'voiceHelpPop\').remove()" style="background:none;border:2px solid rgba(255,255,255,0.5);color:#fff;border-radius:50%;width:28px;height:28px;cursor:pointer;font-size:1rem">\u2715</button></div>';
    h += '<div style="padding:12px;overflow-y:auto;max-height:calc(90vh - 60px);font-family:Outfit,sans-serif">';
    h += '<div style="margin-bottom:10px;padding:8px;background:#E3F2FD;border-radius:6px;font-size:0.72rem">';
    h += '<b>Modes:</b> PTT = Click mic to talk | ALWAYS = Continuous listening | WAKE = Say "Hey Studio" first<br>';
    h += '<b>Hotkey:</b> Hold <kbd style="background:#fff;padding:1px 4px;border-radius:3px;border:1px solid #ccc">V</kbd> to push-to-talk | Right-click mic to change mode';
    h += '</div>';
    var catOrder = ['HVAC', 'HVAC Fittings', 'VRF', 'Plumbing', 'Fire', 'Electrical', 'LV/FAS', 'Edit', 'View', 'Navigation', 'Export', 'Help'];
    var catColors = { HVAC: '#2196F3', 'HVAC Fittings': '#42A5F5', VRF: '#7B1FA2', Plumbing: '#00897B', Fire: '#D32F2F', Electrical: '#FF8F00', 'LV/FAS': '#C62828', Edit: '#455A64', View: '#00695C', Navigation: '#37474F', Export: '#1565C0', Help: '#666' };
    catOrder.forEach(function (cat) {
        if (!cats[cat])
            return;
        h += '<div style="margin-bottom:8px">';
        h += '<div style="font-weight:700;font-size:0.78rem;color:' + (catColors[cat] || '#333') + ';margin-bottom:3px;border-bottom:1px solid #eee;padding-bottom:2px">' + cat + '</div>';
        h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px">';
        cats[cat].forEach(function (cmd) {
            h += '<div style="font-size:0.68rem;padding:2px 4px;background:#fafafa;border-radius:3px">';
            h += '<span style="color:#1565C0;font-weight:600">"' + cmd.phrases[0] + '"</span>';
            h += ' <span style="color:#888">\u2192 ' + cmd.description + '</span>';
            h += '</div>';
        });
        h += '</div></div>';
    });
    h += '</div>';
    var pop = document.createElement('div');
    pop.id = 'voiceHelpPop';
    pop.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.35);z-index:100001;max-height:92vh;overflow:hidden;min-width:700px;max-width:860px;width:90%';
    pop.innerHTML = h;
    document.body.appendChild(pop);
}
// ── INIT VOICE ──
function initVoice() {
    _voiceInjectCSS();
    // Check API support
    var SpeechRecog = window.SpeechRecognition || window.webkitSpeechRecognition;
    VOICE.supported = !!SpeechRecog;
    _voiceCreateMicBtn();
    _voiceCreateOverlay();
    if (!VOICE.supported) {
        console.warn('Voice: SpeechRecognition API not available in this browser');
        return;
    }
    // Create recognition instance
    var recog = new SpeechRecog();
    recog.lang = 'en-US';
    recog.continuous = false; // Push-to-talk default
    recog.interimResults = true;
    recog.maxAlternatives = 3;
    recog.onresult = _onVoiceResult;
    recog.onerror = function (e) {
        if (e.error === 'no-speech') {
            _voiceShowOverlay('No speech detected', '#999');
        }
        else if (e.error === 'audio-capture') {
            showToast('Microphone not available — check browser permissions', '#F44336');
            _voiceUpdateUI('error');
        }
        else if (e.error === 'not-allowed') {
            showToast('Microphone permission denied — enable in browser settings', '#F44336');
            _voiceUpdateUI('error');
            VOICE.micBtn?.classList.add('voice-disabled');
        }
        else if (e.error === 'network') {
            showToast('Speech recognition requires internet connection', '#FF9800');
        }
        // Aborted is silent (user cancelled)
    };
    recog.onend = function () {
        VOICE.isListening = false;
        // Auto-restart for always/wake modes
        if (VOICE.mode === 'always' || VOICE.mode === 'wake') {
            setTimeout(function () {
                if (VOICE.mode === 'always' || VOICE.mode === 'wake') {
                    startVoiceListening();
                }
            }, 100);
        }
        else {
            _voiceUpdateUI('idle');
        }
    };
    recog.onspeechstart = function () {
        if (VOICE.mode === 'push')
            _voiceUpdateUI('listening');
    };
    VOICE.recognition = recog;
    // Keyboard handler: V key for push-to-talk
    var _vKeyDown = false;
    document.addEventListener('keydown', function (e) {
        if (e.key === 'v' || e.key === 'V') {
            // Don't trigger in text inputs
            var tag = (document.activeElement?.tagName || '').toLowerCase();
            if (tag === 'input' || tag === 'textarea' || tag === 'select')
                return;
            if (document.activeElement?.contentEditable === 'true')
                return;
            if (_vKeyDown)
                return;
            _vKeyDown = true;
            e.preventDefault();
            if (VOICE.mode === 'push')
                startVoiceListening();
        }
    });
    document.addEventListener('keyup', function (e) {
        if (e.key === 'v' || e.key === 'V') {
            if (!_vKeyDown)
                return;
            _vKeyDown = false;
            if (VOICE.mode === 'push' && VOICE.isListening) {
                // Small delay to capture final speech
                setTimeout(function () { stopVoiceListening(); }, 300);
            }
        }
    });
    console.log('Voice: Initialized with ' + VOICE_COMMANDS.length + ' commands. Mode: Push-to-Talk');
}
// ── AUTO-INIT ON DOM READY ──
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initVoice);
}
else {
    // DOM already loaded (script loaded after DOMContentLoaded)
    setTimeout(initVoice, 100);
}
//# sourceMappingURL=voice.js.map