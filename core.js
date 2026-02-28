// MEP Design Studio V9.22 — MAARS TECH ENGINEERS
// Developed by MAARS TECH ENGINEERS, 116, Damji Shamji Udhyog Bhavan
// Veera Desai Road, Andheri (W), Mumbai 400053
// M: +91-9820414503, +91-7977849838 | Email: virajbes@gmail.com | Sandeep Purohti

// ═══ CORE MODULE — Canvas, Drawing Engine, Input Handlers ═══

// V9.22: Defensive forward declarations for cross-module variables
// Ensures no ReferenceError if referenced before other scripts load
if(typeof LV_DEVICES==='undefined') var LV_DEVICES=[];
if(typeof lvIdCounter==='undefined') var lvIdCounter=1;
if(typeof _mCopyMode==='undefined') var _mCopyMode=false;
if(typeof _grpCopyMode==='undefined') var _grpCopyMode=false;
if(typeof _mcopyActive==='undefined') var _mcopyActive=false;
if(typeof _hiddenSets==='undefined') var _hiddenSets={sockets:new Set(),dbs:new Set(),lvDevices:new Set(),ducts:new Set(),pipes:new Set(),fixtures:new Set(),fittings:new Set(),valves:new Set(),sprinklers:new Set(),vrfItems:new Set(),annotations:new Set(),raceways:new Set(),jboxes:new Set(),texts:new Set()};
if(typeof _sectionState==='undefined') var _sectionState=null;
if(typeof _secGripDrag==='undefined') var _secGripDrag=null;
if(typeof _circuitSelectMode==='undefined') var _circuitSelectMode=false;
if(typeof _circuitSelectedSockets==='undefined') var _circuitSelectedSockets=[];
if(typeof _loopMaxPwrPts==='undefined') var _loopMaxPwrPts=8;
if(typeof _conn==='undefined') var _conn=null;

// V9.22: Startup catalog verification
console.log('✅ V9.22 Core loading — Defensive declarations ready');


// V9.22: Error handler with toast notification + auto-save safety net
window.onerror=function(msg,url,line,col,err){
console.error('ERROR @ line '+line+': '+msg);
_showErrorToast('Error @ line '+line+': '+msg);
try{if(typeof autoSaveProject==='function')autoSaveProject();}catch(e){}
};
window.onunhandledrejection=function(ev){
console.error('Unhandled promise rejection:',ev.reason);
_showErrorToast('Async error: '+(ev.reason&&ev.reason.message||ev.reason));
};
function _showErrorToast(msg){
try{
var t=document.createElement('div');
t.style.cssText='position:fixed;bottom:16px;right:16px;background:#D32F2F;color:#fff;padding:10px 16px;border-radius:8px;font-family:Outfit,sans-serif;font-size:0.72rem;z-index:999999;box-shadow:0 4px 12px rgba(0,0,0,0.3);max-width:400px;opacity:0;transition:opacity 0.3s';
t.textContent=msg+' — Work auto-saved.';
document.body.appendChild(t);
requestAnimationFrame(function(){t.style.opacity='1';});
setTimeout(function(){t.style.opacity='0';setTimeout(function(){if(t.parentNode)t.parentNode.removeChild(t);},400);},5000);
}catch(e){}
}
// === REVIT-STYLE DUCT DRAWING ===
let ductDrawActive=false;

function showDuctBar(sysType){
const bar=document.getElementById('ductBar');
if(!bar)return;
bar.style.display='flex';
var dbSysLabel=document.getElementById('dbSysLabel');
if(dbSysLabel)dbSysLabel.textContent=sysType||'Supply';
if(lastDuctSize){
document.getElementById('dbShape').value=lastDuctSize.shape||'Rectangular';
if(lastDuctSize.shape==='Round'){
document.getElementById('dbDia').value=lastDuctSize.dia||300;
}else if(lastDuctSize.shape==='Oval'){
var _ovSel=document.getElementById('dbOvalSize');if(_ovSel){_ovSel.value=(lastDuctSize.w||600)+'x'+(lastDuctSize.h||200);}
}else{
document.getElementById('dbW').value=lastDuctSize.w||400;
document.getElementById('dbH').value=lastDuctSize.h||200;
}
if(lastDuctSize.elev)document.getElementById('dbElev').value=lastDuctSize.elev;
dbShapeChanged();
}
ductDrawActive=true;
}

function closeDuctBar(){
pendEndpoint=null;pendD=null;contDuct=null;isDraw=false;sP=null;
// Keep duct mode active - bar stays open, just stop current drawing
// User can click to start new segment or change size
ductDrawActive=false;
var cMode=document.getElementById('cMode');
if(cMode)cMode.textContent='Duct ready \u2014 Click to start or click duct end to continue';
draw();
}
function closeDuctBarFull(){
// Fully close duct mode and return to select
var bar=document.getElementById('ductBar');
if(bar)bar.style.display='none';
ductDrawActive=false;
pendEndpoint=null;pendD=null;contDuct=null;pendPipe=null;isDraw=false;sP=null;
tool={t:'sel',s:''};
document.querySelectorAll('.tb').forEach(b=>b.classList.remove('act'));
var cMode=document.getElementById('cMode');
if(cMode)cMode.textContent='Select';
draw();
}

function dbShapeChanged(){
var shEl=document.getElementById('dbShape');
if(!shEl)return;
var sh=shEl.value;
var rectF=document.getElementById('dbRectFields');
var roundF=document.getElementById('dbRoundField');
var ovalF=document.getElementById('dbOvalField');
if(rectF)rectF.style.display=sh==='Rectangular'?'inline':'none';
if(roundF)roundF.style.display=sh==='Round'?'inline':'none';
if(ovalF){ovalF.style.display=sh==='Oval'?'inline':'none';if(sh==='Oval')_populateOvalDropdown();}
}
function _populateOvalDropdown(){
var sel=document.getElementById('dbOvalSize');if(!sel||sel.options.length>0)return;
for(var i=0;i<FLAT_OVAL_SIZES.length;i++){var s=FLAT_OVAL_SIZES[i];var opt=document.createElement('option');opt.value=s.w+'x'+s.h;opt.text=s.w+' × '+s.h+' mm';sel.appendChild(opt);}
}
// Duct size display string: Round→"Ø300", Oval→"OV 600×200", Rect→"400×200"
function dSzStr(d){if(!d)return'?';if(d.shape==='Round')return'\u00D8'+(d.dia||d.width||300);if(d.shape==='Oval')return'OV '+(d.width||600)+'\u00D7'+(d.height||200);return(d.width||d.w||400)+'\u00D7'+(d.height||d.h||200);}
function dSzStr2(shape,w,h,dia){if(shape==='Round')return'\u00D8'+(dia||w||300);if(shape==='Oval')return'OV '+(w||600)+'\u00D7'+(h||200);return(w||400)+'\u00D7'+(h||200);}

function getDuctBarSize(){
var shEl=document.getElementById('dbShape');
var sh=shEl?shEl.value:'Rectangular';
var elevEl=document.getElementById('dbElev');
var elev=parseInt(elevEl?elevEl.value:3000)||3000;
if(sh==='Round'){
var diaEl=document.getElementById('dbDia');
var dia=parseInt(diaEl?diaEl.value:300)||300;
return {w:dia,h:dia,dia:dia,shape:'Round',elev:elev};
}else if(sh==='Oval'){
var ovSel=document.getElementById('dbOvalSize');
var ovVal=ovSel?ovSel.value:'600x200';
var parts=ovVal.split('x');var ow=parseInt(parts[0])||600;var oh=parseInt(parts[1])||200;
return {w:ow,h:oh,dia:0,shape:'Oval',elev:elev};
}else{
var wEl=document.getElementById('dbW');
var hEl=document.getElementById('dbH');
var w=parseInt(wEl?wEl.value:400)||400;
var h=parseInt(hEl?hEl.value:200)||200;
return {w:w,h:h,dia:0,shape:'Rectangular',elev:elev};
}
}

function applyDuctBar(){
if(pendEndpoint){
const sz=getDuctBarSize();
pendEndpoint.width=sz.w;pendEndpoint.height=sz.h;
pendEndpoint.dia=sz.dia;pendEndpoint.shape=sz.shape;
const csz=dSzStr2(sz.shape,sz.w,sz.h,sz.dia);
document.getElementById('cMode').textContent='\u27A1 '+pendEndpoint.type+' ('+csz+') \u2014 Click, ESC stop';
draw();
}
}


if(window.pdfjsLib)pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
const cv=document.getElementById('cv'),cx=cv.getContext('2d');
// ═══ ZOOM-RESPONSIVE LINE WIDTH & FONT UTILITIES ═══
function lwThin(){return Math.max(0.4,Math.min(1.2,0.3/zm));}
function lwMed(){return Math.max(0.6,Math.min(1.8,0.5/zm));}
function lwHvy(){return Math.max(0.8,Math.min(2.5,0.8/zm));}
function fsPx(basePx,mn,mx){mn=mn||5;mx=mx||14;return Math.max(mn,Math.min(mx,basePx))/zm;}
let D=[],IT=[],TX=[],US=[],RS=[],CB=null,MEAS=[],ductLineW=1.2;
// ═══ REFERENCE LINES — general-purpose drawing lines ═══
var REF_LINES=[],refLineMode=false,refLinePts=[],refLineCounter=1;
var refLineStyle={color:'#9C27B0',width:1.5,dash:'solid',label:''}; // Current drawing style
let tool={t:'sel',s:null},isDraw=false,sP=null,selEl=null,selIT=null,selTx=null,eraseMode=false,measMode=false,measPts=[];
// Pipe/Plumbing globals
var PP=[],PF=[],PX=[],PV=[],EQ_GT=[],EQ_LS=[];
var PIPE_SEGMENTS = {}; // Store pipe segment data separately (survives uSch() calls)
// ═══ REVIT-STYLE ANNOTATION SYSTEM ═══
var ANNOTATIONS=[]; // Separate movable labels (like Revit tags)
var annotCounter=1; // Counter for annotation IDs
var showAnnotations=true; // Toggle all annotations on/off
var selectedAnnot=null; // Currently selected annotation
var dragAnnot=null; // Annotation being dragged
var dragAnnotStart=null; // Drag start position
var annotationMode=false; // CRITICAL: Prevents sprinkler connection menu from opening
var annotationPickPoint=null; // Where leader arrow points (picked on pipe)
var showAllLabels=true; // For duct/old embedded labels (separate from annotations)

// Find element center coordinates for leader lines
function findElement(linkedElem){
  // linkedElem format: "pipe:FSM-1" or "duct:SA-1" or "fixture:SPK-1"
  var parts = linkedElem.split(':');
  var type = parts[0];
  var tag = parts[1];
  
  if(type === 'pipe'){
    var pipe = PP.find(function(p){ return p.tag === tag; });
    if(pipe){
      return {
        cx: (pipe.start.x + pipe.end.x) / 2,
        cy: (pipe.start.y + pipe.end.y) / 2
      };
    }
  }
  else if(type === 'duct'){
    var duct = D.find(function(d){ return d.tag === tag; });
    if(duct){
      return {
        cx: (duct.start.x + duct.end.x) / 2,
        cy: (duct.start.y + duct.end.y) / 2
      };
    }
  }
  else if(type === 'fixture'){
    var fixture = PX.find(function(f){ return f.tag === tag; });
    if(fixture){
      return { cx: fixture.x, cy: fixture.y };
    }
  }
  
  return null;
}

// Auto-generate annotations for ALL MEP elements
function autoGenerateAnnotations(){
  console.log('🏷️ Auto-generating annotations for all MEP elements...');
  
  var count = 0;
  
  // Clear existing auto-generated annotations (keep manual ones)
  EL_ANNOTATIONS = EL_ANNOTATIONS.filter(function(a){ return a.isManual; });
  
  // Generate for PIPES
  PP.forEach(function(p){
    if(!p || !p.start || !p.end || !p.sys) return;
    var sys = PIPE_SYS[p.sys];
    if(!sys) return;
    
    var len = Math.sqrt(Math.pow(p.end.x - p.start.x, 2) + Math.pow(p.end.y - p.start.y, 2)) / ppm;
    var mx = (p.start.x + p.end.x) / 2;
    var my = (p.start.y + p.end.y) / 2;
    
    var sizeLabel = p._isSegmented ? 'PROG (Ø25-' + p.size + ')' : 'Ø' + p.size;
    var text = sizeLabel + ' ' + sys.abbr + ' | L:' + len.toFixed(2) + 'm';
    
    EL_ANNOTATIONS.push({
      id: Date.now() + count,
      tag: 'AG-' + String(annotCounter++).padStart(2,'0'),
      anchor: {x: mx, y: my},
      text: {x: mx, y: my - 30},
      content: text,
      fontSize: 10,
      fontFamily: 'Arial Black',
      color: sys.col,
      isPermanentLabel: true,
      isManual: false
    });
    count++;
  });
  
  console.log('✅ Generated ' + count + ' pipe annotations');
  draw();
  return count;
}

// Toggle annotation visibility
function toggleAnnotations(){
  showAnnotations = !showAnnotations;
  
  var btn = document.getElementById('toggleAnnotBtn');
  if(btn){
    if(showAnnotations){
      btn.textContent = '👁️ Labels ON';
      btn.style.background = '#4CAF50';
    } else {
      btn.textContent = '👁️ Labels OFF';
      btn.style.background = '#9E9E9E';
    }
  }
  
  draw();
  console.log('📋 Annotations ' + (showAnnotations ? 'SHOWN' : 'HIDDEN'));
}

// ✅ DEBUG: Create test annotation at center of view
function createTestAnnotation(){
  // FORCE annotations to be visible
  showAnnotations = true;
  var btn = document.getElementById('toggleAnnotBtn');
  if(btn){ btn.textContent = '👁️ Labels ON'; btn.style.background = '#4CAF50'; }
  
  // Get center of viewport in world coordinates
  var centerX = (cv.width/2 - panX) / zm;
  var centerY = (cv.height/2 - panY) / zm;
  
  svU();
  var testAnnot = {
    id: Date.now(),
    tag: 'TEST-' + String(annotCounter++).padStart(2,'0'),
    anchor: {x: centerX, y: centerY},
    text: {x: centerX + 80, y: centerY - 40},
    content: 'TEST ANNOTATION\nClick me!\nDrag me!',
    fontSize: 12,
    fontFamily: 'Arial Black',
    color: '#9C27B0',
    isManual: true
  };
  
  EL_ANNOTATIONS.push(testAnnot);
  selAnnot = testAnnot;
  
  draw();
  alert('Test annotation created!\nClick to select → Drag to move → DblClick to edit → Delete key to remove');
}

// ✅ DEBUG: Show all annotation details
function debugAnnotations(){
  console.log('🐛 ANNOTATION DEBUG REPORT');
  console.log('Total EL_ANNOTATIONS: ' + EL_ANNOTATIONS.length);
  console.log('showAnnotations: ' + showAnnotations);
  
  if(EL_ANNOTATIONS.length === 0){
    alert('No annotations exist. Use 📝 Annotate button or right-click → Annotate to create one.');
    return;
  }
  
  EL_ANNOTATIONS.forEach(function(a, i){
    console.log('[' + i + '] ' + a.tag + ' | ' + (a.content||'').replace(/\n/g, ' | '));
    console.log('  Anchor: (' + a.anchor.x.toFixed(1) + ', ' + a.anchor.y.toFixed(1) + ')');
    console.log('  Text: (' + a.text.x.toFixed(1) + ', ' + a.text.y.toFixed(1) + ')');
  });
  
  alert('Annotation Debug:\n\nTotal: ' + EL_ANNOTATIONS.length + '\nSelected: ' + (selAnnot ? selAnnot.tag : 'none') +
        '\n\nCheck console (F12) for full details.');
}

// findAnnotationAtPoint — defined later (searches EL_ANNOTATIONS)
// Old ANNOTATIONS version removed — single annotation system now

// startDragAnnotation — defined later (uses EL_ANNOTATIONS/draggingAnnotation system)

// ✅ Right-click "Add Annotation" function
function ctxAnnotateHere(){
  if(!ctxTarget || !window._ctxClickPos) {
    console.error('❌ Cannot create annotation: ctxTarget=' + !!ctxTarget + ', _ctxClickPos=' + !!window._ctxClickPos);
    return;
  }
  
  hideCtx();
  
  // Get the clicked element
  var elem = ctxTarget.pipe || ctxTarget.duct || ctxTarget.item;
  if(!elem) {
    console.error('❌ No element found in ctxTarget');
    return;
  }
  
  // Build annotation text
  var text = '';
  var annotColor = '#333';
  
  if(ctxTarget.pipe){
    var sys = PIPE_SYS[elem.sys];
    if(sys){
      var len = Math.sqrt(Math.pow(elem.end.x - elem.start.x, 2) + Math.pow(elem.end.y - elem.start.y, 2)) / ppm;
      text = elem.tag + '\n' + sys.abbr + ' Ø' + elem.size + '\nL=' + len.toFixed(2) + 'm';
      annotColor = sys.col;
    }
  }
  else if(ctxTarget.duct){
    var sizeText = elem.shape === 'Round' ? 'Ø' + elem.dia : elem.width + 'x' + elem.height;
    text = elem.tag + '\n' + sizeText + ' ' + elem.type.toUpperCase() + '\n' + elem.cfm + 'CFM';
    annotColor = COL[elem.type] || '#FF5722';
  }
  else if(ctxTarget.item){
    text = elem.tag || 'Item';
    annotColor = '#1565C0';
  }
  
  // OSNAP NEAREST: anchor at exact click point on element
  var anchorX = window._ctxClickPos.x;
  var anchorY = window._ctxClickPos.y;
  
  svU();
  var newAnnot = {
    id: Date.now(),
    tag: 'AN-' + String(annotCounter++).padStart(2,'0'),
    anchor: {x: anchorX, y: anchorY},
    text: {x: anchorX + 80, y: anchorY - 50},
    content: text,
    fontSize: 10,
    fontFamily: 'Arial Black',
    color: annotColor,
    isManual: true,
    targetId: elem.id
  };
  
  EL_ANNOTATIONS.push(newAnnot);
  selAnnot = newAnnot;
  
  draw();
  document.getElementById('cMode').textContent = '📝 Annotation created — Click to select, Drag to move, DblClick to edit';
}

// ✅ Start annotation mode (from toolbar button) — forwards to unified startAnnotation
function startAnnotationMode(){
  startAnnotation();
}

// ✅ Edit annotation text (double-click) — EL_ANNOTATIONS only
function editAnnotationText(annot){
  if(!annot) return;
  var currentText = (annot.content || '').replace(/\n/g, '\\n');
  var newText = prompt('Edit annotation text:\n(Use \\n for line breaks)', currentText);
  if(newText !== null && newText.trim() !== ''){
    svU();
    annot.content = newText.replace(/\\n/g, '\n');
    draw();
  }
}

// ✅ Delete annotation — single EL_ANNOTATIONS system only
function deleteAnnotation(annot){
  if(!annot) return;
  svU();
  var idx = EL_ANNOTATIONS.findIndex(function(a){ return a.id === annot.id; });
  if(idx > -1){
    var removed = EL_ANNOTATIONS.splice(idx, 1)[0];
    if(selAnnot && selAnnot.id === annot.id) selAnnot = null;
    if(draggingAnnotation && draggingAnnotation.annotation === annot) draggingAnnotation = null;
    document.getElementById('cMode').textContent = '🗑 Deleted: ' + (removed.tag || 'annotation');
    draw();
  }
}

// ✅ Context menu delete for annotation
function ctxDeleteAnnotation(){
  if(window._ctxAnnotation){
    var annot = window._ctxAnnotation.annotation || window._ctxAnnotation;
    deleteAnnotation(annot);
    window._ctxAnnotation = null;
    selAnnot = null;
  }
  hideCtx();
}

var draggingAnnotation=null; // Currently dragging annotation
var pipeCounter=1,pipeFitCounter=1,pipeFixCounter=1,valveCounter=1;
var pendPipe=null,pipeDrawActive=false,currentPipeSys=null,pipeViewMode='plan';
let selDuctLabel=null,dragLabel=null,dragLabelStart=null,ductLabelSize=6,ductSubLabelSize=5;
// ═══ PER-SERVICE MEP LABEL SIZES ═══
var MEP_LABEL={
duct:{size:90,sub:75,show:true,name:'HVAC Ducts',col:'#FF5722',icon:'🌀'},
pipe:{size:80,sub:65,show:true,name:'Plumbing Pipes',col:'#1565C0',icon:'🔵'},
fire:{size:250,sub:200,show:true,name:'Fire Pipes',col:'#D50000',icon:'🔴'},
sprinkler:{size:75,sub:60,show:true,name:'Sprinklers',col:'#FF1744',icon:'🔥'},
ctray:{size:7,sub:5.5,show:false,name:'Cable Trays',col:'#FF6F00',icon:'⚡'},
raceway:{size:7,sub:5.5,show:false,name:'Raceways',col:'#455A64',icon:'🔌'},
db:{size:6,sub:5,show:false,name:'DBs & Panels',col:'#1A237E',icon:'📦'},
socket:{size:4.5,sub:3.5,show:false,name:'Sockets',col:'#333',icon:'🔘'},
fitting:{size:5,sub:4,show:false,name:'Duct Fittings',col:'#E91E63',icon:'🔧'},
valve:{size:5,sub:4,show:false,name:'Valves',col:'#795548',icon:'⚙'},
equipment:{size:6,sub:5,show:false,name:'Equipment',col:'#6A1B9A',icon:'📐'},
circuit:{size:5,sub:4,show:true,name:'Circuit Loops',col:'#333',icon:'⚡'}
};
function getMepFs(cat){
  var m=MEP_LABEL[cat];
  return m?m.size:ductLabelSize;
}
function getMepSub(cat){
  var m=MEP_LABEL[cat];
  return m?m.sub:ductSubLabelSize;
}
function getMepShow(cat){var m=MEP_LABEL[cat];return m?m.show:true;}
let areaMode=null,areaPts=[],AREAS=[],wallHeight=3.0,selArea=null; // areaMode: 'rect','poly','wall','glazing'
let zoneMode=false,zonePts=[],ZONES=[],selZone=null; // Zone line tool
let rectDragStart=null; // For cross-window rect drag
let zm=1,panX=0,panY=0,isPan=false,panStart=null,zoomLocked=false,ppm=50,bgImgObj=null,bgAlpha=0.4,bgFit='fit',bgOrigW=0,bgOrigH=0;
// North Arrow state
var northArrow={show:false,x:0,y:0,angle:0,size:80,placed:false}; // angle in deg, size in screen px
let gridOn=true,gridSp=50,gridStyle='line',scMode=false,scPts=[];
let pendD=null,pendIT=null,pendTaper=null,pendTx=null,lastDuctEnd=null,lastDuctSize=null,pendEndpoint=null,preItemSz=null;
var lastDuctType='supply',lastDuctAhuSys='AHU-SA-1';
let selBox=null,selBoxStart=null,multiSel={ducts:[],items:[],texts:[],pipes:[],valves:[],fixtures:[],fittings:[],risers:[],flowArrows:[],pipeDrops:[],grease:[],lifting:[],vrfItems:[],archWalls:[],archDoors:[],archWindows:[],archStairs:[],archFalseceils:[],elSockets:[],lvDevices:[],raceways:[],ctrays:[],trunks:[],jboxes:[]},clipboard=null;
function _ms(k){return (multiSel&&multiSel[k])?multiSel[k].length:0;}
function sanitizeData(){
// Remove null/undefined entries from all data arrays to prevent draw() crashes
var arrays=['D','IT','TX','PP','PF','PX','PV','MEAS','AREAS','ZONES','RISERS','DF'];
arrays.forEach(function(name){
  if(typeof window[name]!=='undefined'&&Array.isArray(window[name])){
    window[name]=window[name].filter(function(el){return el!=null;});
  }
});
// Also sanitize optional arrays
['FLOW_ARROWS','PIPE_DROPS','EQ_GT','EQ_LS','REF_LINES','VRF_ITEMS',
 'EL_SOCKETS','EL_DBS','EL_PANELS','EL_RACEWAYS','EL_CTRAYS','EL_CIRCUITS','EL_JBOXES',
 'LV_DEVICES','EL_ANNOTATIONS',
 'ARCH_WALLS','ARCH_DOORS','ARCH_WINDOWS','ARCH_FLOORS','ARCH_CEILINGS','ARCH_ROOFS',
 'ARCH_FALSECEILS','ARCH_STAIRS','ARCH_OPENINGS','ARCH_PAINT_AREAS'].forEach(function(name){
  if(typeof window[name]!=='undefined'&&Array.isArray(window[name])){
    window[name]=window[name].filter(function(el){return el!=null;});
  }
});
// Ensure MEAS entries have valid p1/p2
if(typeof MEAS!=='undefined')MEAS=MEAS.filter(function(m){return m&&m.p1&&m.p2&&typeof m.p1.x==='number';});
// Ensure PP entries have valid start/end
if(typeof PP!=='undefined'){
  var ppBefore = PP.length;
  var removed = [];
  PP = PP.filter(function(p){
    var isValid = p && p.start && p.end && typeof p.start.x === 'number';
    if(!isValid){
      removed.push({
        tag: p.tag || 'no-tag',
        hasStart: !!p.start,
        hasEnd: !!p.end,
        startXType: p.start ? typeof p.start.x : 'no-start',
        startX: p.start ? p.start.x : 'no-start'
      });
    }
    return isValid;
  });
  if(removed.length > 0){
    console.log('🚨 PP.filter (line 1334) removed ' + removed.length + ' pipes:');
    removed.forEach(function(r){
      console.log('   ❌ ' + r.tag + ': start.x=' + r.startX + ' (type: ' + r.startXType + ')');
    });
    console.log('   PP.length: ' + ppBefore + ' → ' + PP.length);
  }
}
// Ensure D entries have valid start/end
D=D.filter(function(d){return d&&d.start&&d.end&&typeof d.start.x==='number';});
}
let moveMode=false,moveStart=null,moveTargets=null;
let editCmd=null,cmdStep=0,cmdData={};
let dragConn=null,dragConnStart=null,dragConnTarget=null;
let orthoMode=false,lastCursorPos={x:0,y:0},lastScreenPos={x:0,y:0}; // F8 to toggle
let showTitleBlock=false,ctxTarget=null,bgLocked=false;
let zoomWinOn=false,zoomLvl=3,lastMouseP={x:0,y:0};
const zCv=document.getElementById('zoomCv'),zCx=zCv.getContext('2d');
function togZoomWin(){zoomWinOn=!zoomWinOn;zCv.style.display=zoomWinOn?'block':'none';document.getElementById('zoomCtrl').style.display=zoomWinOn?'flex':'none';if(!zoomWinOn)return;updateZoomWin();}
function zoomWinLvl(d){zoomLvl=Math.max(2,Math.min(8,zoomLvl+d));updateZoomWin();}
function updateZoomWin(){if(!zoomWinOn)return;zCx.setTransform(1,0,0,1,0,0);zCx.clearRect(0,0,zCv.width,zCv.height);zCx.fillStyle='#f8fafc';zCx.fillRect(0,0,zCv.width,zCv.height);zCx.save();const cx2=zCv.width/2,cy2=zCv.height/2;zCx.translate(cx2-lastMouseP.x*zoomLvl,cy2-lastMouseP.y*zoomLvl);zCx.scale(zoomLvl,zoomLvl);
if(bgImgObj){zCx.globalAlpha=bgAlpha;if(bgFit==='fit'){const s=Math.min(cv.width/bgOrigW,cv.height/bgOrigH);zCx.drawImage(bgImgObj,0,0,bgOrigW*s,bgOrigH*s);}else if(bgFit==='stretch')zCx.drawImage(bgImgObj,0,0,cv.width,cv.height);else zCx.drawImage(bgImgObj,0,0);zCx.globalAlpha=1;}
D.forEach(d=>{const col=COL[d.type]||'#999';const hw=Math.max(mm2px(d.height)/2,3);const dx=d.end.x-d.start.x,dy=d.end.y-d.start.y,len=Math.sqrt(dx*dx+dy*dy);if(len<1)return;const nx=-dy/len*hw,ny=dx/len*hw;zCx.strokeStyle=col;zCx.lineWidth=1.5;zCx.beginPath();zCx.moveTo(d.start.x+nx,d.start.y+ny);zCx.lineTo(d.end.x+nx,d.end.y+ny);zCx.stroke();zCx.beginPath();zCx.moveTo(d.start.x-nx,d.start.y-ny);zCx.lineTo(d.end.x-nx,d.end.y-ny);zCx.stroke();zCx.fillStyle=col;zCx.globalAlpha=0.5;zCx.beginPath();zCx.arc(d.start.x,d.start.y,3,0,Math.PI*2);zCx.fill();zCx.beginPath();zCx.arc(d.end.x,d.end.y,3,0,Math.PI*2);zCx.fill();zCx.globalAlpha=1;const mx=(d.start.x+d.end.x)/2,my=(d.start.y+d.end.y)/2;const szT=dSzStr(d);zCx.font='bold 6px "JetBrains Mono"';zCx.textAlign='center';zCx.fillStyle=col;zCx.fillText(d.tag+' '+szT,mx,my-hw-3);});
IT.forEach(it=>{zCx.fillStyle=it.col||'#E91E63';zCx.font='bold 6px "JetBrains Mono"';zCx.textAlign='center';zCx.fillText(it.tag,it.x,it.y);});
zCx.restore();
zCx.strokeStyle='#f44336';zCx.lineWidth=1;zCx.beginPath();zCx.moveTo(cx2-8,cy2);zCx.lineTo(cx2+8,cy2);zCx.stroke();zCx.beginPath();zCx.moveTo(cx2,cy2-8);zCx.lineTo(cx2,cy2+8);zCx.stroke();
zCx.fillStyle='rgba(0,0,0,0.6)';zCx.font='bold 9px "JetBrains Mono"';zCx.textAlign='left';zCx.fillText(zoomLvl+'x',4,12);}
let ctr={supply:1,return:1,exhaust:1,fresh:1,toilet:1,kitchen:1,tfa:1,utfa:1},iCtr=1,txCtr=1;
const COL={supply:'#2196F3',return:'#FF9800',exhaust:'#9C27B0',fresh:'#4CAF50',toilet:'#795548',kitchen:'#FF5722',tfa:'#009688',utfa:'#8BC34A'};
// Duct System Database (like PIPE_SYS)
var DUCT_SYS={
supply:{name:'Supply Air',abbr:'SAD',col:'#2196F3',lw:1.0,velMax:10,velMin:3,frictionK:0.9},
return:{name:'Return Air',abbr:'RAD',col:'#FF9800',lw:1.0,velMax:8,velMin:2.5,frictionK:0.8},
exhaust:{name:'Exhaust Air',abbr:'EAD',col:'#9C27B0',lw:1.0,velMax:10,velMin:3,frictionK:0.9},
fresh:{name:'Fresh Air',abbr:'FAD',col:'#4CAF50',lw:1.0,velMax:8,velMin:2.5,frictionK:0.85},
toilet:{name:'Toilet Exhaust',abbr:'TED',col:'#795548',lw:1.0,velMax:8,velMin:3,frictionK:1.0},
kitchen:{name:'Kitchen Exhaust',abbr:'KED',col:'#FF5722',lw:1.0,velMax:12,velMin:4,frictionK:1.2},
tfa:{name:'Treated Fresh Air',abbr:'TFAD',col:'#009688',lw:1.0,velMax:8,velMin:2.5,frictionK:0.85},
utfa:{name:'Untreated Fresh Air',abbr:'UFAD',col:'#8BC34A',lw:1.0,velMax:8,velMin:3,frictionK:0.9}
};
// Duct Fitting Types (for single-line drawing)
var DUCT_FIT_TYPES={
bend90:{name:'90° Bend',sym:'⌐',K:0.25,sp_loss:0.2},
bend45:{name:'45° Bend',sym:'∠',K:0.12,sp_loss:0.1},
bend30:{name:'30° Bend',sym:'∠30',K:0.08,sp_loss:0.06},
teeStr:{name:'Tee - Straight',sym:'├',K:0.15,sp_loss:0.15},
teeBranch:{name:'Tee - Branch',sym:'┤',K:0.8,sp_loss:0.5},
reducer:{name:'Reducer/Taper',sym:'▷',K:0.05,sp_loss:0.03},
expander:{name:'Expander',sym:'◁',K:0.3,sp_loss:0.15},
offset:{name:'Offset/S-Bend',sym:'⌇',K:0.4,sp_loss:0.3},
zPiece:{name:'Z-Piece (Return)',sym:'Z',K:0.5,sp_loss:0.35},
transition:{name:'Round-to-Rect Transition',sym:'◇',K:0.15,sp_loss:0.1},
damper:{name:'Volume Damper',sym:'⊖',K:0.2,sp_loss:0.1},
fireDamper:{name:'Fire Damper',sym:'⊗',K:0.3,sp_loss:0.2},
smokeDamper:{name:'Smoke Damper',sym:'⊘',K:0.25,sp_loss:0.15},
flexConn:{name:'Flexible Connection',sym:'≋',K:0.1,sp_loss:0.05},
takeoff:{name:'Takeoff / Branch',sym:'⊢',K:0.35,sp_loss:0.25},
endCap:{name:'End Cap',sym:'▪',K:0,sp_loss:0},
plenum:{name:'Plenum Box',sym:'□',K:0.5,sp_loss:0.3}
};
// Duct placed fittings array
var DF=[];var ductFitCounter=1;

const PFX={supply:'SAD',return:'RAD',exhaust:'EAD',fresh:'FAD',toilet:'TED',kitchen:'KED',tfa:'TFAD',utfa:'UFAD'};
const VLM={supply:10,return:8,exhaust:10,fresh:8,toilet:8,kitchen:12,tfa:8,utfa:8};
const ANGS=[0,15,30,45,60,75,90,105,120,135,150,165,180,195,210,225,240,255,270,285,300,315,330,345];
const matDB={'GI-0.8':{n:'GI 0.8mm',g:'24G',w:6.28},'GI-1.0':{n:'GI 1.0mm',g:'22G',w:7.85},'GI-1.2':{n:'GI 1.2mm',g:'20G',w:9.42},'GI-1.6':{n:'GI 1.6mm',g:'16G',w:12.56},'SS-0.8':{n:'SS 0.8mm',g:'24G',w:6.4},'MS-1.2':{n:'MS 1.2mm',g:'20G',w:9.42},'AL-0.8':{n:'AL 0.8mm',g:'-',w:2.16},'PIR':{n:'PIR',g:'-',w:4.5},'Flex':{n:'Flex',g:'-',w:1.5}};
const insDB={
'None':{n:'None',t:0,cls:'-',den:0},
'NR-C0-13':{n:'Nitrile Rubber Class O 13mm',t:13,cls:'O',den:55},
'NR-C0-19':{n:'Nitrile Rubber Class O 19mm',t:19,cls:'O',den:55},
'NR-C0-25':{n:'Nitrile Rubber Class O 25mm',t:25,cls:'O',den:55},
'NR-C0-32':{n:'Nitrile Rubber Class O 32mm',t:32,cls:'O',den:55},
'NR-CA-13':{n:'Open Cell Nitrile Class A 13mm',t:13,cls:'A',den:45},
'NR-CA-19':{n:'Open Cell Nitrile Class A 19mm',t:19,cls:'A',den:45},
'NR-CA-25':{n:'Open Cell Nitrile Class A 25mm',t:25,cls:'A',den:45},
'NR-CA-32':{n:'Open Cell Nitrile Class A 32mm',t:32,cls:'A',den:45},
'NR-C1-13':{n:'Nitrile Rubber Class 1 13mm',t:13,cls:'1',den:60},
'NR-C1-19':{n:'Nitrile Rubber Class 1 19mm',t:19,cls:'1',den:60},
'NR-C1-25':{n:'Nitrile Rubber Class 1 25mm',t:25,cls:'1',den:60},
'PE-13':{n:'PE Foam 13mm',t:13,cls:'-',den:30},
'PE-19':{n:'PE Foam 19mm',t:19,cls:'-',den:30},
'PE-25':{n:'PE Foam 25mm',t:25,cls:'-',den:30},
'XPE-13':{n:'Cross-linked PE 13mm',t:13,cls:'-',den:33},
'XPE-19':{n:'Cross-linked PE 19mm',t:19,cls:'-',den:33},
'XPE-25':{n:'Cross-linked PE 25mm',t:25,cls:'-',den:33},
'EF-13':{n:'Elastomeric Foam 13mm',t:13,cls:'O',den:50},
'EF-19':{n:'Elastomeric Foam 19mm',t:19,cls:'O',den:50},
'EF-25':{n:'Elastomeric Foam 25mm',t:25,cls:'O',den:50},
'EF-32':{n:'Elastomeric Foam 32mm',t:32,cls:'O',den:50},
'GW-25':{n:'Glass Wool 25mm (24kg)',t:25,cls:'-',den:24},
'GW-50':{n:'Glass Wool 50mm (24kg)',t:50,cls:'-',den:24},
'GW-25-48':{n:'Glass Wool 25mm (48kg)',t:25,cls:'-',den:48},
'GW-50-48':{n:'Glass Wool 50mm (48kg)',t:50,cls:'-',den:48},
'GW-75-48':{n:'Glass Wool 75mm (48kg)',t:75,cls:'-',den:48},
'RW-25':{n:'Rockwool 25mm (80kg)',t:25,cls:'-',den:80},
'RW-50':{n:'Rockwool 50mm (80kg)',t:50,cls:'-',den:80},
'RW-50-100':{n:'Rockwool 50mm (100kg)',t:50,cls:'-',den:100},
'PIR-20':{n:'PIR Board 20mm',t:20,cls:'-',den:40},
'PIR-25':{n:'PIR Board 25mm',t:25,cls:'-',den:40},
'PIR-40':{n:'PIR Board 40mm',t:40,cls:'-',den:40},
'PUF-25':{n:'PU Foam 25mm',t:25,cls:'-',den:38},
'PUF-40':{n:'PU Foam 40mm',t:40,cls:'-',den:38},
'PF-25':{n:'Phenolic Foam 25mm',t:25,cls:'O',den:35},
'PF-40':{n:'Phenolic Foam 40mm',t:40,cls:'O',den:35},
'AS-20':{n:'Aerogel Sheet 20mm',t:20,cls:'-',den:200}
};
// VAV PID DATABASE from manufacturer specs
const VAV_RECT=[
  {model:'VAV-PID-100',cfmMin:45,cfmMax:230,L:900,W:250,H:250,X:300,Y:300},
  {model:'VAV-PID-125',cfmMin:70,cfmMax:360,L:900,W:250,H:250,X:300,Y:300},
  {model:'VAV-PID-150',cfmMin:100,cfmMax:520,L:900,W:250,H:250,X:300,Y:300},
  {model:'VAV-PID-175',cfmMin:140,cfmMax:710,L:950,W:250,H:300,X:300,Y:350},
  {model:'VAV-PID-200',cfmMin:185,cfmMax:925,L:1050,W:250,H:300,X:300,Y:350},
  {model:'VAV-PID-250',cfmMin:290,cfmMax:1450,L:1150,W:318,H:400,X:368,Y:450},
  {model:'VAV-PID-300',cfmMin:420,cfmMax:2100,L:1200,W:380,H:450,X:430,Y:500},
  {model:'VAV-PID-350',cfmMin:580,cfmMax:2900,L:1200,W:445,H:500,X:495,Y:550},
  {model:'VAV-PID-400',cfmMin:740,cfmMax:3700,L:1200,W:445,H:570,X:495,Y:620}
];
const VAV_OVAL=[
  {model:'VAV-PID-100',cfmMin:45,cfmMax:230,W:385,H:150,L:800},
  {model:'VAV-PID-125',cfmMin:70,cfmMax:360,W:385,H:150,L:800},
  {model:'VAV-PID-150',cfmMin:100,cfmMax:520,W:396,H:200,L:1000},
  {model:'VAV-PID-175',cfmMin:140,cfmMax:710,W:396,H:200,L:1000},
  {model:'VAV-PID-200',cfmMin:185,cfmMax:925,W:421,H:225,L:1000},
  {model:'VAV-PID-250',cfmMin:290,cfmMax:1450,W:550,H:275,L:1100},
  {model:'VAV-PID-300',cfmMin:420,cfmMax:2100,W:678,H:325,L:1100},
  {model:'VAV-PID-350',cfmMin:580,cfmMax:2900,W:713,H:400,L:1200},
  {model:'VAV-PID-400',cfmMin:740,cfmMax:3700,W:763,H:450,L:1200}
];
const ITEM_DEFS={
  // ═══ ASHRAE Duct Fitting Database (ASHRAE Fundamentals Ch.21) ═══
  // === Supply Duct Fittings (SD Series) ===
  tap_str:{lb:'Straight Tap SD5-1',dW:400,dH:300,dC:250,px:'TAP',col:'#BF360C',cat:'ashrae',ashrae:'SD5-1',_type:'Branch Takeoff — Straight',_Co:0.93,_Cb:0.13,_conn:'Rectangular main + rect branch',_elev:3000,_note:'90° branch from main duct'},
  tap_bevel:{lb:'Bevel Tap SD5-10',dW:400,dH:300,dC:250,px:'BVL',col:'#BF360C',cat:'ashrae',ashrae:'SD5-10',_type:'Branch Takeoff — 45° Bevel Entry',_Co:0.55,_Cb:0.08,_conn:'Rectangular main + bevel branch',_elev:3000,_note:'Low loss 45° bevel entry'},
  tap_conic:{lb:'Conical Tap SD5-2',dW:400,dH:300,dC:250,px:'CON',col:'#BF360C',cat:'ashrae',ashrae:'SD5-2',_type:'Branch Takeoff — Conical',_Co:0.65,_Cb:0.10,_conn:'Rectangular main + conical branch',_elev:3000,_note:'Conical branch reduces turbulence'},
  tap_45:{lb:'45° Tap SD5-3',dW:400,dH:300,dC:250,px:'T45',col:'#BF360C',cat:'ashrae',ashrae:'SD5-3',_type:'Branch Takeoff — 45° Entry',_Co:0.60,_Cb:0.09,_conn:'Rectangular main + 45° branch',_elev:3000,_note:'45° angled branch entry'},
  tee_rect:{lb:'Rect Tee SD5-12',dW:500,dH:300,dC:300,px:'TEE',col:'#D84315',cat:'ashrae',ashrae:'SD5-12',_type:'Diverging Tee — Rectangular',_Co:0.35,_Cb:1.00,_conn:'Rectangular main + rect branch + cont main',_elev:3000,_note:'Standard tee with through + branch'},
  wye:{lb:'Wye 45° SD5-18',dW:500,dH:300,dC:300,px:'WYE',col:'#E65100',cat:'ashrae',ashrae:'SD5-18',_type:'Wye — Symmetric 45°',_Co:0.30,_Cb:0.30,_conn:'Rectangular Y-junction symmetric',_elev:3000,_note:'Equal flow split, lowest loss'},
  tap_rnd:{lb:'Round Tap CD9-1',dW:300,dH:300,dC:200,px:'RTp',col:'#BF360C',cat:'ashrae',ashrae:'CD9-1',_type:'Branch Takeoff — Round Main',_Co:0.90,_Cb:0.15,_conn:'Round main + round branch',_elev:3000,_note:'Round duct branch takeoff'},
  tee_rnd:{lb:'Round Tee CD9-6',dW:300,dH:300,dC:250,px:'RTe',col:'#D84315',cat:'ashrae',ashrae:'CD9-6',_type:'Diverging Tee — Round',_Co:0.40,_Cb:1.10,_conn:'Round main + round branch + cont main',_elev:3000,_note:'Round tee with through + branch'},
  // === Elbows (SD/CD Series) ===
  elb_rect_90:{lb:'Rect Elbow 90° SD1-1',dW:400,dH:300,dC:0,px:'EL9',col:'#795548',cat:'ashrae',ashrae:'SD1-1',_type:'Elbow 90° — No Vanes',_Co:1.20,_conn:'Rectangular',_elev:3000,_note:'Mitered 90° no turning vanes'},
  elb_rect_90v:{lb:'Rect Elbow 90° +Vanes SD1-3',dW:400,dH:300,dC:0,px:'ELV',col:'#795548',cat:'ashrae',ashrae:'SD1-3',_type:'Elbow 90° — With Turning Vanes',_Co:0.22,_conn:'Rectangular + single thickness vanes',_elev:3000,_note:'Low loss with turning vanes'},
  elb_rect_45:{lb:'Rect Elbow 45° SD1-5',dW:400,dH:300,dC:0,px:'E45',col:'#795548',cat:'ashrae',ashrae:'SD1-5',_type:'Elbow 45° — Mitered',_Co:0.35,_conn:'Rectangular',_elev:3000,_note:'45° mitered elbow'},
  elb_rnd_90:{lb:'Round Elbow 90° CD3-1',dW:300,dH:300,dC:0,px:'RE9',col:'#795548',cat:'ashrae',ashrae:'CD3-1',_type:'Elbow 90° — Round Smooth',_Co:0.22,_conn:'Round smooth radius R/D=1.5',_elev:3000,_note:'Smooth 90° round elbow'},
  elb_rnd_5g:{lb:'Round Elbow 5-Gore CD3-9',dW:300,dH:300,dC:0,px:'RG5',col:'#795548',cat:'ashrae',ashrae:'CD3-9',_type:'Elbow 90° — 5-Gore Round',_Co:0.33,_conn:'Round 5-piece gored',_elev:3000,_note:'5-gore segmented round 90°'},
  elb_rnd_3g:{lb:'Round Elbow 3-Gore CD3-10',dW:300,dH:300,dC:0,px:'RG3',col:'#795548',cat:'ashrae',ashrae:'CD3-10',_type:'Elbow 90° — 3-Gore Round',_Co:0.54,_conn:'Round 3-piece gored',_elev:3000,_note:'3-gore segmented round 90°'},
  // === Transitions (SD/CD Series) ===
  trans_rect:{lb:'Rect Transition SD4-1',dW:400,dH:300,dC:0,px:'TR',col:'#6D4C41',cat:'ashrae',ashrae:'SD4-1',_type:'Transition — Rectangular Converging',_Co:0.05,_conn:'Rectangular to rectangular',_elev:3000,_note:'Converging duct reducer',_newW:300,_newH:200,_newDia:0,_newShape:'Rectangular',_eccentric:false},
  trans_rnd:{lb:'Round Transition CD4-3',dW:300,dH:300,dC:0,px:'TRR',col:'#6D4C41',cat:'ashrae',ashrae:'CD4-3',_type:'Transition — Round Converging',_Co:0.04,_conn:'Round to smaller round',_elev:3000,_note:'Round duct reducer',_newW:200,_newH:200,_newDia:200,_newShape:'Round',_eccentric:false},
  trans_rect_div:{lb:'Rect Transition Diverging SD4-6',dW:400,dH:300,dC:0,px:'TRD',col:'#6D4C41',cat:'ashrae',ashrae:'SD4-6',_type:'Transition — Rectangular Diverging',_Co:0.12,_conn:'Rectangular expanding',_elev:3000,_note:'Expanding duct section',_newW:500,_newH:400,_newDia:0,_newShape:'Rectangular',_eccentric:false},
  // === End Fittings ===
  cap_rect:{lb:'Rect End Cap SD7-2',dW:400,dH:300,dC:0,px:'CAP',col:'#455A64',cat:'ashrae',ashrae:'SD7-2',_type:'End Cap — Rectangular',_Co:0.12,_conn:'Rectangular end seal',_elev:3000,_note:'Sealed duct end cap'},
  cap_rnd:{lb:'Round End Cap CD7-1',dW:300,dH:300,dC:0,px:'RCP',col:'#455A64',cat:'ashrae',ashrae:'CD7-1',_type:'End Cap — Round',_Co:0.10,_conn:'Round end seal',_elev:3000,_note:'Round duct end cap'},
  // === Oval Duct Fittings ===
  tap_oval:{lb:'Oval Tap OD5-1',dW:600,dH:200,dC:250,px:'OTP',col:'#BF360C',cat:'ashrae',ashrae:'OD5-1',_type:'Branch Takeoff — Flat Oval',_Co:0.93,_Cb:0.15,_conn:'Oval main + rect/oval branch',_elev:3000,_note:'Flat oval branch takeoff'},
  tee_oval:{lb:'Oval Tee OD5-6',dW:600,dH:200,dC:300,px:'OTE',col:'#D84315',cat:'ashrae',ashrae:'OD5-6',_type:'Diverging Tee — Flat Oval',_Co:0.38,_Cb:1.05,_conn:'Oval main + branch + cont main',_elev:3000,_note:'Oval tee with through + branch'},
  elb_oval_90:{lb:'Oval Elbow 90° OD1-1',dW:600,dH:200,dC:0,px:'OE9',col:'#795548',cat:'ashrae',ashrae:'OD1-1',_type:'Elbow 90° — Flat Oval',_Co:0.50,_conn:'Flat oval 90° mitered',_elev:3000,_note:'Flat oval 90° elbow'},
  elb_oval_45:{lb:'Oval Elbow 45° OD1-3',dW:600,dH:200,dC:0,px:'OE4',col:'#795548',cat:'ashrae',ashrae:'OD1-3',_type:'Elbow 45° — Flat Oval',_Co:0.25,_conn:'Flat oval 45° mitered',_elev:3000,_note:'Flat oval 45° elbow'},
  cap_oval:{lb:'Oval End Cap OD7-1',dW:600,dH:200,dC:0,px:'OCP',col:'#455A64',cat:'ashrae',ashrae:'OD7-1',_type:'End Cap — Flat Oval',_Co:0.12,_conn:'Oval end seal',_elev:3000,_note:'Flat oval duct end cap'},
  flex_rnd:{lb:'Flex Round',dW:250,dH:250,dC:250,px:'FXR',col:'#E65100',cat:'flex'},
  flex_rect:{lb:'Flex Rect',dW:400,dH:200,dC:250,px:'FXC',col:'#E65100',cat:'flex'},
  vav_rect:{lb:'VAV Rect PID',dW:900,dH:250,dC:250,px:'VAV',col:'#6A1B9A',cat:'vav'},
  vav_oval:{lb:'VAV Oval PID',dW:800,dH:150,dC:250,px:'VAV',col:'#6A1B9A',cat:'vav'},
  elbow90:{lb:'90° Elbow',dW:0,dH:0,dC:200,px:'FT',col:'#FF5722',cat:'fit'},
  elbow45:{lb:'45° Elbow',dW:0,dH:0,dC:200,px:'FT',col:'#FF5722',cat:'fit'},
  trans:{lb:'Transition',dW:400,dH:200,dC:250,px:'FT',col:'#FF5722',cat:'fit'},
  vcd:{lb:'VCD',dW:400,dH:200,dC:0,px:'VCD',col:'#E91E63',cat:'fit'},
  fd:{lb:'Fire Damper',dW:400,dH:200,dC:0,px:'FD',col:'#D32F2F',cat:'fit'},
  sd:{lb:'Smoke Damper',dW:400,dH:200,dC:0,px:'SD',col:'#C62828',cat:'fit'},
  sq_diff:{lb:'Sq Diffuser',dW:600,dH:600,dC:300,px:'SD',col:'#E91E63',cat:'term'},rn_diff:{lb:'Rn Diffuser',dW:300,dH:300,dC:250,px:'RD',col:'#E91E63',cat:'term'},rect_diff:{lb:'Rect Diff',dW:600,dH:300,dC:250,px:'RCD',col:'#E91E63',cat:'term'},dd_grille:{lb:'DD Grille',dW:600,dH:200,dC:0,px:'DDG',col:'#AD1457',cat:'term'},slot:{lb:'Slot Diff',dW:1200,dH:50,dC:150,px:'LSD',col:'#880E4F',cat:'term'},slot_1:{lb:'1-Slot',dW:600,dH:25,dC:150,px:'LSD',col:'#880E4F',cat:'term'},slot_2:{lb:'2-Slot',dW:900,dH:50,dC:200,px:'LSD',col:'#880E4F',cat:'term'},slot_3:{lb:'3-Slot',dW:1200,dH:75,dC:250,px:'LSD',col:'#880E4F',cat:'term'},slot_4:{lb:'4-Slot',dW:1200,dH:100,dC:300,px:'LSD',col:'#880E4F',cat:'term'},lin_bar:{lb:'Linear Bar 100H',dW:600,dH:100,dC:0,px:'LBG',col:'#AD1457',cat:'term'},
lin_bar_150:{lb:'Linear Bar 150H',dW:600,dH:150,dC:0,px:'LBG',col:'#AD1457',cat:'term'},
lin_bar_200:{lb:'Linear Bar 200H',dW:600,dH:200,dC:0,px:'LBG',col:'#AD1457',cat:'term'},
  jet:{lb:'Jet Nozzle',dW:200,dH:200,dC:150,px:'JN',col:'#FF6F00',cat:'term'},perf:{lb:'Perf Diff',dW:595,dH:595,dC:400,px:'PD',col:'#E91E63',cat:'term'},swirl:{lb:'Swirl Diff',dW:400,dH:400,dC:300,px:'SWD',col:'#E91E63',cat:'term'},egg:{lb:'Egg Crate',dW:600,dH:600,dC:0,px:'ECG',col:'#AD1457',cat:'term'},drum:{lb:'Drum Louver',dW:250,dH:250,dC:200,px:'DL',col:'#FF6F00',cat:'term'},dd_ret:{lb:'DD Return',dW:600,dH:200,dC:0,px:'DDR',col:'#AD1457',cat:'term'},side_blow:{lb:'Side Blow',dW:600,dH:150,dC:0,px:'SBG',col:'#AD1457',cat:'term'},floor_grille:{lb:'Floor Grille',dW:300,dH:100,dC:0,px:'FG',col:'#795548',cat:'term'},nozzle_adj:{lb:'Adj Nozzle',dW:250,dH:250,dC:200,px:'AN',col:'#FF6F00',cat:'term'},
  // ═══ AIRMASTER Air Terminals (airmaster.co.in) ═══
  am_4way:{lb:'AM 4-Way Diff',dW:600,dH:600,dC:300,px:'AMD',col:'#00838F',cat:'term',_mfr:'Airmaster',_series:'ACFD',_type:'4-Way Ceiling Diffuser',_conn:'Top round spigot neck',_mount:'T-Bar/Concealed grid ceiling',_elev:3000,_material:'Powder coated aluminium',_cfmRange:'80-600'},
  am_rnd:{lb:'AM Round Diff',dW:300,dH:300,dC:250,px:'AMR',col:'#00838F',cat:'term',_mfr:'Airmaster',_series:'ARCD',_type:'Round Ceiling Diffuser',_conn:'Round spigot neck',_mount:'Ceiling flush mount',_elev:3000,_material:'Powder coated aluminium',_cfmRange:'50-400'},
  am_swirl_fix:{lb:'AM Swirl Fixed',dW:400,dH:400,dC:300,px:'AMSF',col:'#00838F',cat:'term',_mfr:'Airmaster',_series:'ASD-F',_type:'Fixed Vane Swirl Diffuser',_conn:'Round spigot neck with swirl vanes',_mount:'Ceiling flush / plenum box',_elev:3000,_material:'Steel face + aluminium vanes',_cfmRange:'100-800'},
  am_swirl_adj:{lb:'AM Swirl Adj',dW:400,dH:400,dC:300,px:'AMSA',col:'#00838F',cat:'term',_mfr:'Airmaster',_series:'ASD-A',_type:'Adjustable Swirl Diffuser',_conn:'Round spigot neck with adjustable vanes',_mount:'Ceiling flush / plenum box',_elev:3000,_material:'Steel face + aluminium adj vanes',_cfmRange:'100-800'},
  am_slot_1:{lb:'AM ASMLD 1-Slot',dW:600,dH:25,dC:150,px:'AMS',col:'#006064',cat:'term',_mfr:'Airmaster',_series:'ASMLD',_type:'1-Slot Linear Diffuser',_conn:'Top plenum box connection',_mount:'T-Bar/Continuous ceiling slot',_elev:3000,_material:'Extruded aluminium',_cfmRange:'30-150 per metre'},
  am_slot_2:{lb:'AM ASMLD 2-Slot',dW:900,dH:50,dC:200,px:'AMS',col:'#006064',cat:'term',_mfr:'Airmaster',_series:'ASMLD',_type:'2-Slot Linear Diffuser',_conn:'Top plenum box connection',_mount:'T-Bar/Continuous ceiling slot',_elev:3000,_material:'Extruded aluminium',_cfmRange:'60-300 per metre'},
  am_slot_3:{lb:'AM ASMLD 3-Slot',dW:1200,dH:75,dC:250,px:'AMS',col:'#006064',cat:'term',_mfr:'Airmaster',_series:'ASMLD',_type:'3-Slot Linear Diffuser',_conn:'Top plenum box connection',_mount:'T-Bar/Continuous ceiling slot',_elev:3000,_material:'Extruded aluminium',_cfmRange:'90-450 per metre'},
  am_slot_4:{lb:'AM ASMLD 4-Slot',dW:1200,dH:100,dC:300,px:'AMS',col:'#006064',cat:'term',_mfr:'Airmaster',_series:'ASMLD',_type:'4-Slot Linear Diffuser',_conn:'Top plenum box connection',_mount:'T-Bar/Continuous ceiling slot',_elev:3000,_material:'Extruded aluminium',_cfmRange:'120-600 per metre'},
  am_flowbar:{lb:'AM Flow Bar AFBD',dW:1200,dH:50,dC:200,px:'AMFB',col:'#006064',cat:'term',_mfr:'Airmaster',_series:'AFBD',_type:'Flow Bar Linear Diffuser',_conn:'Rear plenum box / side entry',_mount:'Ceiling / Bulkhead / Sill',_elev:3000,_material:'Extruded aluminium bars',_cfmRange:'40-250 per metre'},
  am_dd_supply:{lb:'AM DD Supply',dW:600,dH:200,dC:0,px:'AMDS',col:'#00695C',cat:'term',_mfr:'Airmaster',_series:'AMDD',_type:'Double Deflection Supply Grille',_conn:'Duct direct / frame mount',_mount:'Wall / Ceiling / Duct side',_elev:2400,_material:'Aluminium blades',_cfmRange:'60-500'},
  am_dd_return:{lb:'AM DD Return',dW:600,dH:200,dC:0,px:'AMDR',col:'#00695C',cat:'term',_mfr:'Airmaster',_series:'AMDD-R',_type:'Double Deflection Return Grille',_conn:'Duct direct / frame mount',_mount:'Wall / Ceiling',_elev:2400,_material:'Aluminium blades',_cfmRange:'60-500'},
  am_sd_supply:{lb:'AM SD Supply',dW:600,dH:150,dC:0,px:'AMSS',col:'#00695C',cat:'term',_mfr:'Airmaster',_series:'AMSD',_type:'Single Deflection Supply Grille',_conn:'Duct direct / frame mount',_mount:'Wall / Ceiling / Duct side',_elev:2400,_material:'Aluminium blades',_cfmRange:'50-400'},
  am_lin_bar:{lb:'AM Linear Bar',dW:600,dH:100,dC:0,px:'AMLB',col:'#00695C',cat:'term',_mfr:'Airmaster',_series:'ALBG',_type:'Linear Bar Grille',_conn:'Rear plenum / direct duct',_mount:'Ceiling / Sill / Wall',_elev:3000,_material:'Extruded aluminium bars',_cfmRange:'30-200 per metre'},
  am_egg:{lb:'AM Egg Crate',dW:600,dH:600,dC:0,px:'AMEC',col:'#00695C',cat:'term',_mfr:'Airmaster',_series:'AECG',_type:'Egg Crate Return Grille',_conn:'Frame / duct direct mount',_mount:'Ceiling T-Bar / Wall',_elev:3000,_material:'Aluminium core + frame',_cfmRange:'100-800'},
  am_perf:{lb:'AM Perf Diff',dW:595,dH:595,dC:400,px:'AMP',col:'#00838F',cat:'term',_mfr:'Airmaster',_series:'APD',_type:'Perforated Face Diffuser',_conn:'Top round spigot neck',_mount:'Ceiling T-Bar 600×600 grid',_elev:3000,_material:'Perforated steel face + plenum',_cfmRange:'100-700'},
  am_drum:{lb:'AM Drum Louver',dW:250,dH:250,dC:200,px:'AMDL',col:'#00838F',cat:'term',_mfr:'Airmaster',_series:'ADL',_type:'Drum Louver Diffuser',_conn:'Round spigot / exposed duct mount',_mount:'Exposed ceiling / High-bay',_elev:6000,_material:'Powder coated aluminium',_cfmRange:'200-1500'},
  vcd_obd:{lb:'VCD OBD',dW:400,dH:200,dC:0,px:'VCD',col:'#E91E63',cat:'fit'},vcd_pbd:{lb:'VCD PBD',dW:400,dH:200,dC:0,px:'VCD',col:'#E91E63',cat:'fit'},vcd_iris:{lb:'Iris Damper',dW:300,dH:300,dC:0,px:'IRS',col:'#E91E63',cat:'fit'},vcd_butterfly:{lb:'Butterfly',dW:300,dH:300,dC:0,px:'BTF',col:'#E91E63',cat:'fit'},
  fd_rect:{lb:'FD Rect',dW:400,dH:200,dC:0,px:'FD',col:'#D32F2F',cat:'fit'},fd_round:{lb:'FD Round',dW:300,dH:300,dC:0,px:'FD',col:'#D32F2F',cat:'fit'},fsd_rect:{lb:'FSD Rect',dW:400,dH:200,dC:0,px:'FSD',col:'#D32F2F',cat:'fit'},sd_rect:{lb:'SD Rect',dW:400,dH:200,dC:0,px:'SD',col:'#C62828',cat:'fit'},sd_round:{lb:'SD Round',dW:300,dH:300,dC:0,px:'SD',col:'#C62828',cat:'fit'},bd_rect:{lb:'BD Rect',dW:400,dH:200,dC:0,px:'BD',col:'#795548',cat:'fit'},bd_round:{lb:'BD Round',dW:300,dH:300,dC:0,px:'BD',col:'#795548',cat:'fit'},nrv:{lb:'NRV',dW:300,dH:300,dC:0,px:'NRV',col:'#607D8B',cat:'fit'},
  ahu:{lb:'AHU',dW:1500,dH:800,dC:400,px:'AHU',col:'#00838F',cat:'eq'},ahu_hori:{lb:'AHU Horiz',dW:1500,dH:800,dC:400,px:'AHU',col:'#00838F',cat:'eq'},ahu_vert:{lb:'AHU Vert',dW:800,dH:1200,dC:400,px:'AHU',col:'#00838F',cat:'eq'},ahu_doas:{lb:'DOAS AHU',dW:1200,dH:600,dC:350,px:'DOAS',col:'#00695C',cat:'eq'},tfa_ahu:{lb:'TFA AHU',dW:1200,dH:700,dC:350,px:'TFA',col:'#00695C',cat:'eq'},
  fcu:{lb:'FCU',dW:800,dH:400,dC:200,px:'FCU',col:'#0097A7',cat:'eq'},fcu_hori:{lb:'FCU Horiz',dW:800,dH:400,dC:200,px:'FCU',col:'#0097A7',cat:'eq'},fcu_vert:{lb:'FCU Vert',dW:400,dH:600,dC:200,px:'FCU',col:'#0097A7',cat:'eq'},fcu_cass:{lb:'Cassette',dW:600,dH:600,dC:200,px:'CAS',col:'#0097A7',cat:'eq'},fcu_wall:{lb:'Wall FCU',dW:900,dH:300,dC:150,px:'WFC',col:'#0097A7',cat:'eq'},fcu_floor:{lb:'Floor FCU',dW:400,dH:800,dC:200,px:'FFC',col:'#0097A7',cat:'eq'},
  csu:{lb:'CSU',dW:600,dH:600,dC:200,px:'CSU',col:'#00ACC1',cat:'eq'},dx_unit:{lb:'DX Unit',dW:800,dH:500,dC:250,px:'DX',col:'#00ACC1',cat:'eq'},hru:{lb:'HRU',dW:1000,dH:600,dC:300,px:'HRU',col:'#004D40',cat:'eq'},
  exfan:{lb:'Ex Fan',dW:400,dH:400,dC:300,px:'EF',col:'#37474F',cat:'eq'},exfan_axial:{lb:'Axial Fan',dW:400,dH:400,dC:300,px:'AXF',col:'#37474F',cat:'eq'},exfan_centri:{lb:'Centri Fan',dW:500,dH:400,dC:300,px:'CF',col:'#37474F',cat:'eq'},exfan_inline:{lb:'Inline Fan',dW:300,dH:300,dC:250,px:'ILF',col:'#455A64',cat:'eq'},
  // ═══ KRUGER FANS (krugerfan.com) — In-Line ═══
  kg_cce:{lb:'Kruger CCE Direct Drive',dW:350,dH:350,dC:300,px:'KCE',col:'#1565C0',cat:'eq',_mfr:'Kruger',_series:'CCE',_type:'In-Line Direct Drive',_conn:'Circular spigot inlet/outlet',_mount:'Duct mounted / suspended'},
  kg_csd:{lb:'Kruger CSD Direct Drive',dW:400,dH:400,dC:350,px:'KSD',col:'#1565C0',cat:'eq',_mfr:'Kruger',_series:'CSD',_type:'In-Line Direct Drive',_conn:'Circular spigot inlet/outlet',_mount:'Duct mounted'},
  kg_cck:{lb:'Kruger CCK Belt Drive',dW:500,dH:500,dC:400,px:'KCK',col:'#0D47A1',cat:'eq',_mfr:'Kruger',_series:'CCK',_type:'In-Line Belt Drive',_conn:'Flanged rectangular inlet/outlet',_mount:'Floor/suspended with anti-vibration'},
  kg_cft:{lb:'Kruger CFT Belt Drive',dW:550,dH:450,dC:400,px:'KCT',col:'#0D47A1',cat:'eq',_mfr:'Kruger',_series:'CFT',_type:'In-Line Belt Drive',_conn:'Flanged rectangular inlet/outlet',_mount:'Floor/suspended with anti-vibration'},
  kg_cpf:{lb:'Kruger CPF Smokespill',dW:600,dH:500,dC:450,px:'KPF',col:'#B71C1C',cat:'eq',_mfr:'Kruger',_series:'CPF',_type:'In-Line Belt Drive Smokespill',_conn:'Flanged rectangular',_mount:'Floor mount with spring isolators',_rated:'300°C/2hr EN12101-3'},
  // ═══ KRUGER FANS — Axial ═══
  kg_tdc:{lb:'Kruger TDC Vane Axial',dW:450,dH:450,dC:400,px:'KTD',col:'#1B5E20',cat:'eq',_mfr:'Kruger',_series:'TDC',_type:'Vane Axial Direct Drive',_conn:'Circular flanged inlet/outlet',_mount:'Duct mounted / wall mount ring'},
  kg_tdd:{lb:'Kruger TDD Vane Axial',dW:500,dH:500,dC:450,px:'KDD',col:'#1B5E20',cat:'eq',_mfr:'Kruger',_series:'TDD',_type:'Vane Axial Direct Drive',_conn:'Circular flanged',_mount:'Duct mounted',_rated:'Available 300°C/2hr'},
  kg_trc:{lb:'Kruger TRC Reversible',dW:450,dH:450,dC:400,px:'KRC',col:'#33691E',cat:'eq',_mfr:'Kruger',_series:'TRC',_type:'Reversible Vane Axial',_conn:'Circular flanged',_mount:'Duct/wall mount'},
  kg_tda:{lb:'Kruger TDA Tube Axial',dW:400,dH:400,dC:350,px:'KTA',col:'#33691E',cat:'eq',_mfr:'Kruger',_series:'TDA',_type:'Tube Axial Direct Drive',_conn:'Circular spigot',_mount:'Duct mounted'},
  // ═══ KRUGER FANS — Centrifugal ═══
  kg_bdb:{lb:'Kruger BDB DIDW BC',dW:700,dH:550,dC:400,px:'KBD',col:'#4A148C',cat:'eq',_mfr:'Kruger',_series:'BDB',_type:'DIDW Backward Curved',_conn:'Flanged inlet + top/bottom discharge',_mount:'Floor with anti-vibration base',_cert:'AMCA 210/300'},
  kg_bsb:{lb:'Kruger BSB SISW BC',dW:600,dH:500,dC:350,px:'KBS',col:'#4A148C',cat:'eq',_mfr:'Kruger',_series:'BSB',_type:'SISW Backward Curved',_conn:'Flanged inlet + rectangular discharge',_mount:'Floor/base frame',_cert:'AMCA certified'},
  kg_bnb:{lb:'Kruger BNB Plenum',dW:550,dH:500,dC:350,px:'KBN',col:'#6A1B9A',cat:'eq',_mfr:'Kruger',_series:'BNB',_type:'Plenum Fan Backward Curved',_conn:'Inlet ring + free discharge',_mount:'Inside AHU / plenum chamber'},
  kg_bnc:{lb:'Kruger BNC Plenum BC',dW:550,dH:500,dC:350,px:'KBC',col:'#6A1B9A',cat:'eq',_mfr:'Kruger',_series:'BNC',_type:'Plenum Fan Backward Curved',_conn:'Inlet ring + free discharge',_mount:'Inside AHU section'},
  // ═══ KRUGER — Specialty ═══
  kg_kce:{lb:'Kruger KCE Ceiling',dW:350,dH:350,dC:250,px:'KEC',col:'#455A64',cat:'eq',_mfr:'Kruger',_series:'KCE',_type:'Ceiling Mount Exhaust',_conn:'Circular spigot top discharge',_mount:'Ceiling flush mount'},
  kg_mxa:{lb:'Kruger MXA Mixed Flow',dW:400,dH:400,dC:350,px:'KMX',col:'#00695C',cat:'eq',_mfr:'Kruger',_series:'MXA',_type:'Mixed Flow Direct Drive',_conn:'Circular spigot inlet/outlet',_mount:'Duct mounted'},
  kg_mtd:{lb:'Kruger MTD Mixed Flow',dW:450,dH:350,dC:300,px:'KMT',col:'#00695C',cat:'eq',_mfr:'Kruger',_series:'MTD',_type:'In-Line Mixed Flow Duct Fan',_conn:'Circular spigot',_mount:'Duct mounted'},
  kg_ijm:{lb:'Kruger IJM-N Jet Fan',dW:800,dH:350,dC:300,px:'KJF',col:'#263238',cat:'eq',_mfr:'Kruger',_series:'IJM-N',_type:'Induced Jet Fan',_conn:'Open inlet/outlet nozzles',_mount:'Ceiling suspended (car park)'},
  kg_dwa:{lb:'Kruger DWA Slimline',dW:300,dH:300,dC:250,px:'KDW',col:'#455A64',cat:'eq',_mfr:'Kruger',_series:'DWA',_type:'Slimline Axial Fan',_conn:'Circular spigot',_mount:'Wall/window mount'},
  // ═══ COSMOS ADP (cosmosadp.com) — Air Terminals ═══
  cos_4way:{lb:'Cosmos 4-Way Diff',dW:600,dH:600,dC:300,px:'CSD',col:'#FF6F00',cat:'term',_mfr:'Cosmos',_series:'ADP-4W',_type:'4-Way Ceiling Supply Diffuser',_conn:'Top round spigot neck',_mount:'T-Bar / Concealed grid ceiling',_elev:3000,_material:'Powder coated MS / Aluminium',_cfmRange:'80-600'},
  cos_rnd:{lb:'Cosmos Round Diff',dW:300,dH:300,dC:250,px:'CSR',col:'#FF6F00',cat:'term',_mfr:'Cosmos',_series:'ADP-RD',_type:'Round Ceiling Diffuser',_conn:'Round spigot neck',_mount:'Ceiling flush mount',_elev:3000,_material:'Powder coated aluminium',_cfmRange:'50-400'},
  cos_swirl:{lb:'Cosmos Swirl Diff',dW:400,dH:400,dC:300,px:'CSS',col:'#FF6F00',cat:'term',_mfr:'Cosmos',_series:'ADP-SW',_type:'Swirl Diffuser Fixed Vane',_conn:'Round spigot neck with swirl vanes',_mount:'Ceiling flush / plenum box',_elev:3000,_material:'Steel face + aluminium vanes',_cfmRange:'100-800'},
  cos_slot:{lb:'Cosmos Slot Diff',dW:1200,dH:50,dC:200,px:'CSL',col:'#E65100',cat:'term',_mfr:'Cosmos',_series:'ADP-SL',_type:'Linear Slot Diffuser',_conn:'Top plenum box connection',_mount:'T-Bar / Continuous ceiling slot',_elev:3000,_material:'Extruded aluminium',_cfmRange:'40-250 per metre'},
  cos_perf:{lb:'Cosmos Perf Diff',dW:595,dH:595,dC:400,px:'CSP',col:'#FF6F00',cat:'term',_mfr:'Cosmos',_series:'ADP-PF',_type:'Perforated Face Diffuser',_conn:'Top round spigot neck',_mount:'Ceiling T-Bar 600×600 grid',_elev:3000,_material:'Perforated steel face + plenum',_cfmRange:'100-700'},
  cos_dd_grille:{lb:'Cosmos DD Grille',dW:600,dH:200,dC:0,px:'CDG',col:'#E65100',cat:'term',_mfr:'Cosmos',_series:'ADP-DD',_type:'Double Deflection Supply/Return Grille',_conn:'Duct direct / frame mount',_mount:'Wall / Ceiling / Duct side',_elev:2400,_material:'Aluminium blades',_cfmRange:'60-500'},
  cos_nozzle:{lb:'Cosmos Jet Nozzle',dW:200,dH:200,dC:150,px:'CJN',col:'#FF6F00',cat:'term',_mfr:'Cosmos',_series:'ADP-JN',_type:'Jet Nozzle Diffuser',_conn:'Round spigot / exposed duct mount',_mount:'Exposed ceiling / High-bay / Atrium',_elev:6000,_material:'Powder coated aluminium',_cfmRange:'200-2000'},
  cos_lin_bar:{lb:'Cosmos Linear Bar',dW:600,dH:100,dC:0,px:'CLB',col:'#E65100',cat:'term',_mfr:'Cosmos',_series:'ADP-LB',_type:'Linear Bar Grille',_conn:'Rear plenum / direct duct',_mount:'Ceiling / Sill / Wall',_elev:3000,_material:'Extruded aluminium bars',_cfmRange:'30-200 per metre'},
  sa_rect:{lb:'Sound Att Rect',dW:800,dH:400,dC:300,px:'SA',col:'#5D4037',cat:'att'},rect_sa:{lb:'Sound Att',dW:800,dH:400,dC:300,px:'SA',col:'#5D4037',cat:'att'},sa_round:{lb:'Sound Att Rnd',dW:400,dH:400,dC:300,px:'SA',col:'#5D4037',cat:'att'},sa_elbow:{lb:'Att Elbow',dW:600,dH:400,dC:300,px:'SAE',col:'#5D4037',cat:'att'}
};
// V9.22: Catalog verification
(function(){var k=Object.keys(ITEM_DEFS),am=k.filter(function(x){return x.startsWith('am_');}),cos=k.filter(function(x){return x.startsWith('cos_');}),kg=k.filter(function(x){return x.startsWith('kg_');}),ash=k.filter(function(x){var d=ITEM_DEFS[x];return d.cat==='ashrae';});console.log('✅ ITEM_DEFS: '+k.length+' items | Airmaster:'+am.length+' Cosmos:'+cos.length+' Kruger:'+kg.length+' ASHRAE:'+ash.length);})();
// === COMPREHENSIVE SIZE DATABASE ===
const TERM_SIZES={
sq_diff:['225×225|N150','300×300|N200','375×375|N250','450×450|N300','525×525|N350','600×600|N400','Custom'],
rect_diff:['600×300|N250','900×300|N350','1200×300|N500','600×150|N200','900×150|N300','1200×150|N400','Custom'],
rn_diff:['Ø200|N150','Ø250|N200','Ø300|N250','Ø350|N300','Ø400|N300','Ø500|N400','Custom'],
perf:['300×300|N200','450×450|N300','595×595|N400','600×600|N400','Custom'],
swirl:['Ø250|N200','Ø315|N250','Ø400|N300','Ø500|N400','Ø625|N500','Custom'],
slot_1:['600L|N150×50','900L|N150×50','1200L|N150×50','1500L|N150×50','Custom'],
slot_2:['600L|N200×100','900L|N200×100','1200L|N200×100','1500L|N200×100','Custom'],
slot_3:['900L|N250×150','1200L|N250×150','1500L|N250×150','1800L|N250×150','Custom'],
slot_4:['900L|N300×200','1200L|N300×200','1500L|N300×200','Custom'],
lin_bar:['450×100','600×100','900×100','1200×100','Custom'],
lin_bar_150:['450×150','600×150','900×150','1200×150','Custom'],
lin_bar_200:['450×200','600×200','900×200','1200×200','Custom'],
dd_grille:['300×100','450×100','600×100','300×150','450×150','600×150','900×150','1200×150','300×200','450×200','600×200','900×200','1200×200','600×250','900×250','1200×250','600×300','900×300','1200×300','Custom'],
dd_ret:['300×100','450×150','600×150','600×200','900×200','1200×200','600×300','900×300','1200×300','Custom'],
egg:['300×300','450×450','600×600','900×600','Custom'],
side_blow:['300×100','450×100','600×100','900×100','300×150','450×150','600×150','900×150','1200×150','450×200','600×200','900×200','1200×200','Custom'],
floor_grille:['200×100','300×100','400×100','300×150','450×150','Custom'],
jet:['Ø100','Ø125','Ø160','Ø200','Ø250','Ø315','Ø400','Custom'],
drum:['Ø150','Ø200','Ø250','Ø315','Ø400','Custom'],
nozzle_adj:['Ø125','Ø160','Ø200','Ø250','Ø315','Custom'],
// ═══ AIRMASTER Air Terminals (airmaster.co.in) ═══
am_4way:['225×225|N150','300×300|N200','375×375|N250','450×450|N300','525×525|N350','600×600|N400','Custom'],
am_rnd:['Ø200|N150','Ø250|N200','Ø300|N250','Ø350|N300','Ø400|N300','Ø500|N400','Custom'],
am_swirl_fix:['Ø250|N200','Ø315|N250','Ø400|N300','Ø500|N400','Ø625|N500','Custom'],
am_swirl_adj:['Ø250|N200','Ø315|N250','Ø400|N300','Ø500|N400','Ø625|N500','Custom'],
am_slot_1:['600L|N150×50','900L|N150×50','1200L|N150×50','1500L|N150×50','Custom'],
am_slot_2:['600L|N200×100','900L|N200×100','1200L|N200×100','1500L|N200×100','Custom'],
am_slot_3:['900L|N250×150','1200L|N250×150','1500L|N250×150','1800L|N250×150','Custom'],
am_slot_4:['900L|N300×200','1200L|N300×200','1500L|N300×200','Custom'],
am_flowbar:['600L|N150×50','900L|N200×75','1200L|N250×100','1500L|N300×100','Custom'],
am_dd_supply:['300×100','450×150','600×150','600×200','900×200','1200×200','600×300','900×300','1200×300','Custom'],
am_dd_return:['300×100','450×150','600×150','600×200','900×200','1200×200','600×300','900×300','1200×300','Custom'],
am_sd_supply:['300×100','450×100','600×100','300×150','450×150','600×150','900×150','Custom'],
am_lin_bar:['450×100','600×100','900×100','1200×100','450×150','600×150','900×150','1200×150','Custom'],
am_egg:['300×300','450×450','600×600','900×600','Custom'],
am_perf:['300×300|N200','450×450|N300','595×595|N400','600×600|N400','Custom'],
am_drum:['Ø150','Ø200','Ø250','Ø315','Ø400','Custom'],
// ═══ COSMOS ADP (cosmosadp.com) ═══
cos_4way:['225×225|N150','300×300|N200','375×375|N250','450×450|N300','525×525|N350','600×600|N400','Custom'],
cos_rnd:['Ø200|N150','Ø250|N200','Ø300|N250','Ø350|N300','Ø400|N350','Ø500|N400','Custom'],
cos_swirl:['Ø250|N200','Ø315|N250','Ø400|N300','Ø500|N400','Custom'],
cos_slot:['600L|N150×50','900L|N200×75','1200L|N250×100','1500L|N300×150','Custom'],
cos_perf:['300×300|N200','450×450|N300','595×595|N400','600×600|N400','Custom'],
cos_dd_grille:['300×100','450×150','600×150','600×200','900×200','1200×200','600×300','900×300','Custom'],
cos_nozzle:['Ø100','Ø125','Ø160','Ø200','Ø250','Ø315','Custom'],
cos_lin_bar:['450×100','600×100','900×100','1200×100','Custom']
};
const DMP_SIZES={
vcd_obd:['200×100','200×150','200×200','300×150','300×200','300×250','300×300','400×200','400×250','400×300','400×400','500×200','500×300','500×400','500×500','600×200','600×300','600×400','600×500','600×600','800×300','800×400','800×500','800×600','1000×300','1000×400','1000×500','1000×600','1200×400','1200×500','1200×600','Auto-fit','Custom'],
vcd_pbd:['200×100','200×200','300×200','300×300','400×200','400×300','400×400','500×300','500×400','600×300','600×400','600×500','600×600','800×400','800×600','1000×400','1000×600','1200×400','1200×600','Auto-fit','Custom'],
vcd_iris:['Ø100','Ø125','Ø150','Ø200','Ø250','Ø300','Ø315','Ø350','Ø400','Ø500','Auto-fit','Custom'],
vcd_butterfly:['Ø100','Ø125','Ø150','Ø200','Ø250','Ø300','Ø315','Ø400','Ø500','Auto-fit','Custom'],
fd_rect:['200×100','200×200','300×150','300×200','300×250','300×300','400×200','400×300','400×400','500×200','500×300','500×400','500×500','600×200','600×300','600×400','600×500','600×600','800×400','800×500','800×600','1000×400','1000×500','1000×600','1200×400','1200×600','Auto-fit','Custom'],
fd_round:['Ø100','Ø125','Ø150','Ø200','Ø250','Ø300','Ø315','Ø400','Ø500','Auto-fit','Custom'],
fsd_rect:['300×200','300×300','400×200','400×300','400×400','500×300','500×400','500×500','600×300','600×400','600×500','600×600','800×400','800×600','1000×400','1000×600','Auto-fit','Custom'],
sd_rect:['300×200','300×300','400×200','400×300','400×400','500×300','500×400','600×300','600×400','600×600','800×400','800×600','1000×400','1000×600','Auto-fit','Custom'],
sd_round:['Ø150','Ø200','Ø250','Ø300','Ø315','Ø400','Ø500','Auto-fit','Custom'],
bd_rect:['200×100','200×200','300×200','300×300','400×200','400×300','500×300','600×300','600×400','Auto-fit','Custom'],
bd_round:['Ø100','Ø125','Ø150','Ø200','Ø250','Ø300','Ø400','Auto-fit','Custom'],
nrv:['Ø100','Ø125','Ø150','Ø200','Ø250','Ø300','Ø400','Ø500','Auto-fit','Custom']
};
const EQ_SIZES={
ahu_hori:['2TR(2400×1000)','3TR(2800×1100)','5TR(3200×1200)','7.5TR(3600×1400)','10TR(4000×1500)','15TR(4500×1700)','20TR(5000×1800)','25TR(5500×2000)','30TR(6000×2200)','40TR(6500×2400)','50TR(7000×2600)','Custom'],
ahu_vert:['2TR(1200×2000)','3TR(1400×2200)','5TR(1600×2500)','7.5TR(1800×2800)','10TR(2000×3000)','Custom'],
ahu_doas:['500CFM(1000×600)','1000CFM(1200×700)','2000CFM(1500×800)','3000CFM(1800×900)','5000CFM(2200×1000)','Custom'],
tfa_ahu:['500CFM(1000×600)','1000CFM(1200×700)','2000CFM(1500×800)','3000CFM(1800×900)','Custom'],
fcu_hori:['0.5TR(700×280)','0.75TR(750×300)','1TR(900×320)','1.5TR(1000×350)','2TR(1100×380)','2.5TR(1200×400)','3TR(1300×420)','4TR(1400×450)','5TR(1500×480)','Custom'],
fcu_vert:['1TR(400×550)','1.5TR(450×600)','2TR(500×650)','3TR(550×750)','5TR(600×900)','Custom'],
fcu_cass:['1TR(570×570)','1.5TR(570×570)','2TR(570×570)','2.5TR(840×840)','3TR(840×840)','Custom'],
fcu_wall:['0.75TR(800×260)','1TR(900×280)','1.5TR(1000×300)','2TR(1100×320)','Custom'],
fcu_floor:['1TR(350×750)','1.5TR(400×800)','2TR(450×900)','3TR(500×1000)','Custom'],
csu:['1TR(500×500)','2TR(600×600)','3TR(700×700)','5TR(800×800)','Custom'],
dx_unit:['2TR(800×500)','3TR(900×550)','5TR(1000×600)','7.5TR(1200×700)','10TR(1400×800)','Custom'],
hru:['250CFM(600×400)','500CFM(800×500)','1000CFM(1000×600)','2000CFM(1300×750)','3000CFM(1500×850)','Custom'],
exfan_axial:['Ø200','Ø250','Ø300','Ø350','Ø400','Ø450','Ø500','Ø600','Ø800','Custom'],
exfan_centri:['300CFM(400×350)','500CFM(450×400)','1000CFM(550×450)','2000CFM(650×550)','3000CFM(750×600)','5000CFM(900×700)','Custom'],
exfan_inline:['Ø150','Ø200','Ø250','Ø300','Ø400','Ø500','Custom'],
sa_rect:['300×200×900L','400×200×900L','400×300×900L','500×300×900L','500×400×1200L','600×300×900L','600×400×1200L','600×500×1200L','800×400×1200L','800×500×1500L','800×600×1500L','1000×400×1500L','1000×600×1500L','1200×600×1500L','Custom'],
sa_round:['Ø150×600L','Ø200×600L','Ø250×900L','Ø300×900L','Ø400×1200L','Ø500×1200L','Custom'],
sa_elbow:['400×300','500×400','600×400','600×500','800×400','Custom'],
// ═══ KRUGER FANS — In-Line (krugerfan.com) ═══
kg_cce:['Ø150(55W)','Ø200(85W)','Ø250(165W)','Ø315(280W)','Ø400(550W)','Ø500(1100W)','Custom'],
kg_csd:['Ø200(120W)','Ø250(185W)','Ø315(370W)','Ø400(750W)','Ø500(1500W)','Ø630(2200W)','Custom'],
kg_cck:['500CFM(450×400)','1000CFM(550×500)','2000CFM(650×550)','3000CFM(750×650)','5000CFM(900×750)','8000CFM(1100×850)','Custom'],
kg_cft:['500CFM(500×400)','1000CFM(600×450)','2000CFM(700×550)','3000CFM(800×600)','5000CFM(950×700)','8000CFM(1100×800)','Custom'],
kg_cpf:['2000CFM(550×500)','3000CFM(650×550)','5000CFM(800×650)','8000CFM(950×750)','12000CFM(1100×850)','Custom'],
// ═══ KRUGER — Axial ═══
kg_tdc:['Ø315(0.37kW)','Ø400(0.55kW)','Ø450(0.75kW)','Ø500(1.1kW)','Ø560(1.5kW)','Ø630(2.2kW)','Ø710(3kW)','Ø800(4kW)','Ø900(5.5kW)','Ø1000(7.5kW)','Custom'],
kg_tdd:['Ø400(0.55kW)','Ø500(1.1kW)','Ø630(2.2kW)','Ø800(4kW)','Ø1000(7.5kW)','Ø1250(11kW)','Custom'],
kg_trc:['Ø400(0.55kW)','Ø500(1.1kW)','Ø630(2.2kW)','Ø800(4kW)','Ø1000(7.5kW)','Custom'],
kg_tda:['Ø200','Ø250','Ø315','Ø400','Ø500','Ø630','Custom'],
// ═══ KRUGER — Centrifugal ═══
kg_bdb:['Size225(0.37kW)','Size250(0.55kW)','Size280(0.75kW)','Size315(1.5kW)','Size355(2.2kW)','Size400(3kW)','Size450(5.5kW)','Size500(7.5kW)','Size560(11kW)','Size630(15kW)','Custom'],
kg_bsb:['Size225(0.37kW)','Size250(0.55kW)','Size280(1.1kW)','Size315(1.5kW)','Size355(2.2kW)','Size400(3kW)','Size450(5.5kW)','Size500(7.5kW)','Custom'],
kg_bnb:['Size225(0.37kW)','Size250(0.55kW)','Size280(0.75kW)','Size315(1.5kW)','Size355(2.2kW)','Size400(4kW)','Custom'],
kg_bnc:['Size250(0.55kW)','Size280(0.75kW)','Size315(1.5kW)','Size355(2.2kW)','Size400(4kW)','Custom'],
// ═══ KRUGER — Specialty ═══
kg_kce:['Ø150(30W)','Ø200(60W)','Ø250(100W)','Ø315(180W)','Custom'],
kg_mxa:['Ø200(85W)','Ø250(140W)','Ø315(250W)','Ø400(550W)','Ø500(1100W)','Custom'],
kg_mtd:['Ø200(65W)','Ø250(110W)','Ø315(200W)','Ø400(450W)','Custom'],
kg_ijm:['2x300(0.37kW)','2x400(0.55kW)','2x500(1.1kW)','2x600(1.5kW)','Custom'],
kg_dwa:['Ø150(15W)','Ø200(30W)','Ø250(50W)','Ø300(80W)','Custom'],
// ASHRAE Fitting Sizes (auto-fit to duct when placed)
tap_str:['Auto-fit duct','200×100','300×150','400×200','500×250','600×300','Custom'],
tap_bevel:['Auto-fit duct','200×100','300×150','400×200','500×250','Custom'],
tap_conic:['Auto-fit duct','200×100','300×150','400×200','500×250','Custom'],
tap_45:['Auto-fit duct','200×100','300×150','400×200','500×250','Custom'],
tee_rect:['Auto-fit duct','300×150','400×200','500×250','600×300','800×400','Custom'],
wye:['Auto-fit duct','300×150','400×200','500×250','600×300','Custom'],
tap_rnd:['Auto-fit duct','Ø150','Ø200','Ø250','Ø300','Ø400','Custom'],
tee_rnd:['Auto-fit duct','Ø200','Ø250','Ø300','Ø400','Ø500','Custom'],
elb_rect_90:['Auto-fit duct','200×100','300×150','400×200','500×250','600×300','800×400','1000×500','Custom'],
elb_rect_90v:['Auto-fit duct','200×100','300×150','400×200','500×250','600×300','800×400','1000×500','Custom'],
elb_rect_45:['Auto-fit duct','200×100','300×150','400×200','500×250','600×300','Custom'],
elb_rnd_90:['Auto-fit duct','Ø150','Ø200','Ø250','Ø300','Ø400','Ø500','Ø630','Custom'],
elb_rnd_5g:['Auto-fit duct','Ø150','Ø200','Ø250','Ø300','Ø400','Ø500','Custom'],
elb_rnd_3g:['Auto-fit duct','Ø150','Ø200','Ø250','Ø300','Ø400','Custom'],
trans_rect:['Auto-fit duct','400→300','500→400','600→400','800→600','1000→800','Custom'],
trans_rnd:['Auto-fit duct','Ø300→200','Ø400→300','Ø500→400','Ø630→500','Custom'],
trans_rect_div:['Auto-fit duct','300→400','400→500','400→600','600→800','Custom'],
cap_rect:['Auto-fit duct','200×100','300×150','400×200','500×250','600×300','Custom'],
cap_rnd:['Auto-fit duct','Ø150','Ø200','Ø250','Ø300','Ø400','Custom'],
tap_oval:['Auto-fit duct','OV 450×150','OV 600×200','OV 750×250','OV 900×300','OV 1050×400','Custom'],
tee_oval:['Auto-fit duct','OV 450×150','OV 600×200','OV 750×250','OV 900×300','OV 1050×400','Custom'],
elb_oval_90:['Auto-fit duct','OV 450×150','OV 600×200','OV 750×250','OV 900×300','OV 1050×400','Custom'],
elb_oval_45:['Auto-fit duct','OV 450×150','OV 600×200','OV 750×250','OV 900×300','Custom'],
cap_oval:['Auto-fit duct','OV 450×150','OV 600×200','OV 750×250','OV 900×300','Custom']
};
// Dropdown handlers
function onTermSelect(){const v=document.getElementById('termSel').value;const sel=document.getElementById('termSzSel');sel.innerHTML='<option value="">— Size —</option>';if(!v||!TERM_SIZES[v])return;TERM_SIZES[v].forEach(s=>sel.innerHTML+='<option value="'+s+'">'+s+'</option>');
var _mfrDiv=document.getElementById('itMfrInfo');if(_mfrDiv){var def=ITEM_DEFS[v];
if(def&&def._mfr==='Airmaster'){
_mfrDiv.innerHTML='<div style="font-weight:700;font-size:0.65rem;color:#00695C">🟢 AIRMASTER — '+def._series+' Series</div><div style="font-size:0.5rem"><b>Type:</b> '+(def._type||def.lb)+'<br><b>Connection:</b> '+(def._conn||'Standard')+'<br><b>Mount:</b> '+(def._mount||'Ceiling')+'<br><b>Elevation:</b> '+(def._elev||3000)+'mm<br><b>Material:</b> '+(def._material||'Aluminium')+'<br><b>CFM Range:</b> '+(def._cfmRange||'-')+'</div><div style="font-size:0.42rem;color:#00897B">Source: airmaster.co.in | ISO 9001</div>';
_mfrDiv.style.display='block';_mfrDiv.style.background='linear-gradient(135deg,#E0F2F1,#B2DFDB)';
}else if(def&&def._mfr==='Cosmos'){
_mfrDiv.innerHTML='<div style="font-weight:700;font-size:0.65rem;color:#E65100">🟠 COSMOS ADP — '+def._series+' Series</div><div style="font-size:0.5rem"><b>Type:</b> '+(def._type||def.lb)+'<br><b>Connection:</b> '+(def._conn||'Standard')+'<br><b>Mount:</b> '+(def._mount||'Ceiling')+'<br><b>Elevation:</b> '+(def._elev||3000)+'mm<br><b>Material:</b> '+(def._material||'Aluminium')+'<br><b>CFM Range:</b> '+(def._cfmRange||'-')+'</div><div style="font-size:0.42rem;color:#FF6F00">Source: cosmosadp.com</div>';
_mfrDiv.style.display='block';_mfrDiv.style.background='linear-gradient(135deg,#FFF3E0,#FFE0B2)';
}else _mfrDiv.style.display='none';}
}
function onDmpSelect(){const v=document.getElementById('dmpSel').value;const sel=document.getElementById('dmpSzSel');sel.innerHTML='<option value="">— Size —</option>';if(!v||!DMP_SIZES[v])return;DMP_SIZES[v].forEach(s=>sel.innerHTML+='<option value="'+s+'">'+s+'</option>');}
function onEqSelect(){const v=document.getElementById('eqSel').value;const sel=document.getElementById('eqSzSel');sel.innerHTML='<option value="">— Size —</option>';if(!v||!EQ_SIZES[v])return;EQ_SIZES[v].forEach(s=>sel.innerHTML+='<option value="'+s+'">'+s+'</option>');
var _mfrDiv=document.getElementById('itMfrInfo');if(_mfrDiv){var def=ITEM_DEFS[v];if(def&&def._mfr==='Kruger'){
var _mH='<div style="font-weight:700;font-size:0.65rem;color:#0D47A1">🔵 KRUGER — '+def._series+' Series</div>';
_mH+='<div style="font-size:0.5rem">Type: '+def._type+'<br>Connection: <b style="color:#C62828">'+def._conn+'</b><br>Mount: '+def._mount;
if(def._cert)_mH+='<br>Cert: <b style="color:#2E7D32">'+def._cert+'</b>';
if(def._rated)_mH+='<br>Fire: <b style="color:#D32F2F">'+def._rated+'</b>';
_mH+='</div><div style="font-size:0.42rem;color:#5C6BC0;margin-top:2px">Source: krugerfan.com | AMCA certified</div>';
_mfrDiv.innerHTML=_mH;_mfrDiv.style.display='block';_mfrDiv.style.background='linear-gradient(135deg,#E3F2FD,#BBDEFB)';
}else if(def&&def.cat==='ashrae'){
var _aH='<div style="font-weight:700;font-size:0.65rem;color:#BF360C">📐 ASHRAE '+def.ashrae+' — '+def._type+'</div>';
_aH+='<div style="font-size:0.5rem"><b>Connection:</b> '+(def._conn||'Rectangular')+'<br><b>Elevation:</b> '+(def._elev||3000)+'mm';
if(def._Co!==undefined)_aH+='<br><b>Loss Coeff Co:</b> <span style="color:#C62828;font-weight:700">'+def._Co+'</span>';
if(def._Cb!==undefined)_aH+='<br><b>Branch Loss Cb:</b> <span style="color:#E65100;font-weight:700">'+def._Cb+'</span>';
if(def._note)_aH+='<br><i>'+def._note+'</i>';
_aH+='</div><div style="font-size:0.42rem;color:#795548">ASHRAE Fundamentals Ch.21 | Auto-fit to nearest duct</div>';
_mfrDiv.innerHTML=_aH;_mfrDiv.style.display='block';_mfrDiv.style.background='linear-gradient(135deg,#FBE9E7,#FFCCBC)';
}else _mfrDiv.style.display='none';}
}
function parseSz(str){let w=400,h=200,dia=0,L=0;if(!str||str==='Custom'||str==='Auto-fit')return{w,h,dia,L};
const rd=str.match(/Ø(\d+)/);if(rd){dia=parseInt(rd[1]);w=dia;h=dia;return{w,h,dia,L};}
const lm=str.match(/(\d+)L/);if(lm)L=parseInt(lm[1]);
const wh=str.match(/(\d+)\s*[×x]\s*(\d+)/);if(wh){w=parseInt(wh[1]);h=parseInt(wh[2]);}
const tr=str.match(/\((\d+)\s*[×x]\s*(\d+)\)/);if(tr){w=parseInt(tr[1]);h=parseInt(tr[2]);}
const sl=str.match(/(\d+)L\|N(\d+)[×x](\d+)/);if(sl){L=parseInt(sl[1]);w=L;h=parseInt(sl[3]);}
const nk=str.match(/\|N(\d+)/);if(nk&&!sl){const n=parseInt(nk[1]);if(!dia)w=parseInt(str);h=w;}
return{w:w||400,h:h||200,dia:dia||0,L:L||0};}
function placeTerminal(){const tp=document.getElementById('termSel').value;const sz=document.getElementById('termSzSel').value;if(!tp){alert('Select a terminal type');return;}
const def=ITEM_DEFS[tp];if(!def){alert('Terminal not found: '+tp);return;}
const ps=parseSz(sz);
if(sz==='Custom'){const cw=prompt('Width (mm):','600');const ch=prompt('Height (mm):','600');if(!cw||!ch)return;ps.w=parseInt(cw);ps.h=parseInt(ch);}
preItemSz={w:ps.w,h:ps.h,dia:ps.dia,conn:ps.dia||def.dC||200,L:ps.L};
sT('term',tp);
document.getElementById('cMode').textContent='Click to place '+def.lb+' ('+(ps.dia?'Ø'+ps.dia:ps.w+'×'+ps.h)+')';}
function placeDamper(){const tp=document.getElementById('dmpSel').value;const sz=document.getElementById('dmpSzSel').value;if(!tp){alert('Select a damper type');return;}
const def=ITEM_DEFS[tp];if(!def){alert('Damper not found');return;}
const autoFit=document.getElementById('dmpParaCk').checked&&(sz==='Auto-fit'||!sz);
const ps=parseSz(sz);
if(sz==='Custom'){const cw=prompt('Width (mm):','400');const ch=prompt('Height (mm):','200');if(!cw||!ch)return;ps.w=parseInt(cw);ps.h=parseInt(ch);}
preItemSz=autoFit?{autoFit:true,dia:ps.dia}:{w:ps.w,h:ps.h,dia:ps.dia,conn:0};
sT('fit',tp);
document.getElementById('cMode').textContent='Click to place '+(def.lb||tp)+(autoFit?' [Auto-fit duct]':' ('+(ps.dia?'Ø'+ps.dia:ps.w+'×'+ps.h)+')');}
function placeEquip(){const tp=document.getElementById('eqSel').value;const sz=document.getElementById('eqSzSel').value;if(!tp){alert('Select equipment type');return;}
const def=ITEM_DEFS[tp];if(!def){alert('Equipment not found');return;}
const ps=parseSz(sz);
if(sz==='Custom'){const cw=prompt('Width (mm):','1500');const ch=prompt('Height (mm):','800');if(!cw||!ch)return;ps.w=parseInt(cw);ps.h=parseInt(ch);}
preItemSz={w:ps.w,h:ps.h,dia:ps.dia,conn:ps.dia||def.dC||200};
sT('eq',tp);
document.getElementById('cMode').textContent='Click to place '+(def.lb||tp)+' ('+ps.w+'×'+ps.h+')';}
// HELPERS
function uLD(){const n=new Date();document.getElementById('liveD').textContent=n.toLocaleDateString('en-IN',{weekday:'short',year:'numeric',month:'short',day:'numeric'})+' '+n.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true});document.getElementById('tbDate').textContent=n.toLocaleDateString('en-IN');}
setInterval(uLD,1000);uLD();
function mm2px(mm){return mm/1000*ppm;}
// Pipe/duct pixel distance → real meters (consistent with coverage radius formula)
// covRadius uses: meters * ppm / 1000 (meaning 1 real meter = ppm/1000 canvas units)
// So inverse: meters = pixelDist * 1000 / ppm
// BUT for standard ppm=50 calibration: 1m = 50px, so pixelDist/ppm = meters (standard)
// Detection: if ppm > 500, coordinate system is mm-based (ppm/1000 = px/m)
// if ppm <= 500, coordinate system is m-based (ppm = px/m)
function px2m(pixelDist){
  if(ppm>500) return pixelDist*1000/ppm; // mm-based coordinates (large ppm)
  return pixelDist/ppm; // standard m-based coordinates (small ppm)
}
// Darken a hex color by factor (0=same, 1=black)
function darkenColor(hex,f){const m=hex.match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);if(!m)return hex;const r=Math.round(parseInt(m[1],16)*(1-f)),g=Math.round(parseInt(m[2],16)*(1-f)),b=Math.round(parseInt(m[3],16)*(1-f));return '#'+[r,g,b].map(c=>c.toString(16).padStart(2,'0')).join('');}
function gTag(t){const p=PFX[t]||'D',n=String(ctr[t]||1).padStart(2,'0');ctr[t]=(ctr[t]||0)+1;return p+'-'+n;}
function snap(sx,sy,ex,ey){if(!orthoMode)return{x:ex,y:ey,a:Math.round((Math.atan2(-(ey-sy),ex-sx)*180/Math.PI+360)%360)};const dx=ex-sx,dy=ey-sy,raw=(Math.atan2(-dy,dx)*180/Math.PI+360)%360;let cl=0,mn=999;const angs=[0,90,180,270];angs.forEach(a=>{const b=Math.min(Math.abs(raw-a),Math.abs(raw-a-360),Math.abs(raw-a+360));if(b<mn){mn=b;cl=a;}});const dist=Math.sqrt(dx*dx+dy*dy),r=cl*Math.PI/180;return{x:sx+dist*Math.cos(r),y:sy-dist*Math.sin(r),a:cl};}
function snapToEnd(px,py,thr){let best=null,bestD=thr||18;
D.forEach(d=>{[{x:d.start.x,y:d.start.y,w:d.width,h:d.height,type:d.type,shape:d.shape,dia:d.dia},{x:d.end.x,y:d.end.y,w:d.width,h:d.height,type:d.type,shape:d.shape,dia:d.dia}].forEach(ep=>{const dist=Math.sqrt((px-ep.x)**2+(py-ep.y)**2);if(dist<bestD){bestD=dist;best=ep;}});});
// Snap to pipe endpoints
PP.forEach(function(p){
[{x:p.start.x,y:p.start.y},{x:p.end.x,y:p.end.y}].forEach(function(ep){
var dist=Math.sqrt((px-ep.x)**2+(py-ep.y)**2);
if(dist<bestD){bestD=dist;best={x:ep.x,y:ep.y,_pipeSnap:true,_pipeSys:p.sys,_pipeTag:p.tag,_pipeElev:p.elev};}
});});
// Snap to pipe BODY (perpendicular projection) — enables Tee & 4-Way Cross junctions
PP.forEach(function(p){
var pdx=p.end.x-p.start.x,pdy=p.end.y-p.start.y;
var plsq=pdx*pdx+pdy*pdy;if(plsq<4)return;
var pt=Math.max(0.05,Math.min(0.95,((px-p.start.x)*pdx+(py-p.start.y)*pdy)/plsq));
var projX=p.start.x+pt*pdx,projY=p.start.y+pt*pdy;
var projD=Math.sqrt((px-projX)**2+(py-projY)**2);
if(projD<bestD&&projD<6){bestD=projD;best={x:projX,y:projY,_pipeBodySnap:true,_pipeSys:p.sys,_pipeTag:p.tag,_pipeElev:p.elev};}
});
// Snap to fixture connector positions — EXCLUDE sprinklers (sprinklers use select-click-connect workflow)
PX.forEach(function(fx){
var fxInfo=PLUMB_FIX[fx.fxType];
if(fxInfo&&fxInfo._isSprinkler)return; // Skip sprinklers — free pipe drawing
var dist=Math.sqrt((px-fx.x)**2+(py-fx.y)**2);
if(dist<bestD){bestD=dist;best={x:fx.x,y:fx.y,_fxSnap:true,_fxTag:fx.tag,_fxType:fx.fxType};}
});
return best;}
function cancelAllModes(){
try{
selRS=null;selFA=null;selPD=null;selPX=null;selPP=null;selPV=null;window._zoomWindowMode=false;window._zoomPt1=null;eraseMode=false;measMode=false;measPts=[];areaMode=null;areaPts=[];rectDragStart=null;zoneMode=false;zonePts=[];scMode=false;pendEndpoint=null;pendD=null;contDuct=null;isDraw=false;sP=null;
if(typeof cancelSectionTool==="function")cancelSectionTool();
pendPipe=null;pipeDrawActive=false;fireConnectMode=null;
window._connectHeader=null;
_highlightCriticalPipe=null;_highlightMaxLossPipe=null;
window._sourceClickMode=false;window._pendSource=null;try{var _sb=document.getElementById('srcBar');if(_sb)_sb.style.display='none';}catch(e){console.warn('cancelAllModes: srcBar',e.message);}
// Cancel pipe stretch and restore original position
if(window._pipeStretch){var _psc=window._pipeStretch;if(_psc.end==='start'){_psc.pipe.start.x=_psc.origX;_psc.pipe.start.y=_psc.origY;}else{_psc.pipe.end.x=_psc.origX;_psc.pipe.end.y=_psc.origY;}window._pipeStretch=null;}
_hideTextMode=false;
if(multiSel)multiSel={items:[],fixtures:[],pipes:[],elSockets:[],lvDevices:[],raceways:[],ctrays:[],trunks:[],jboxes:[]};
_rapidMode=false;_rapidType=null;
_circuitSelectMode=false;_circuitSelectedSockets=[];
refLineMode=false;refLinePts=[];
try{document.getElementById('refLineBar').style.display='none';}catch(e){console.warn('cancelAllModes: refLineBar',e.message);}
archDrawMode=null;archDrawPts=[];archModifyMode=null;archModifyStep=0;archModifyTarget=null;
try{if(typeof archHideWallBar==='function')archHideWallBar();}catch(e){console.warn('cancelAllModes: archHideWallBar',e.message);}
window._spkHull=null;window._spkAnalysis=null;try{var _scpEl2=document.getElementById('spkCoveragePanel');if(_scpEl2)_scpEl2.remove();}catch(e){console.warn('cancelAllModes: spkCoveragePanel',e.message);}
try{var pb=document.getElementById('pipeBar');if(pb&&pb.style.display==='flex'){pb.style.display='none';document.body.style.paddingTop='0px';}}catch(e){console.warn('cancelAllModes: pipeBar',e.message);}
try{hideDuctCont();}catch(e){console.warn('cancelAllModes: hideDuctCont',e.message);}
try{if(typeof _ductCutMode!=='undefined'&&_ductCutMode){_ductCutMode=false;_ductCutPt1=null;var _dcb=document.getElementById('btnDuctCut');if(_dcb){_dcb.style.background='#C62828';_dcb.textContent='\u2702Cut';}}}catch(e){console.warn('cancelAllModes: ductCut',e.message);}
try{if(typeof trunkDrawMode!=='undefined'&&trunkDrawMode){trunkDrawMode=false;trunkDrawStart=null;}}catch(e){console.warn('cancelAllModes: trunkDraw',e.message);}
// Close CT/RW/CD top bars
try{var _ctB=document.getElementById('ctrayBar');if(_ctB)_ctB.style.display='none';}catch(e){console.warn('cancelAllModes: ctrayBar',e.message);}
try{var _rwB=document.getElementById('rwBar');if(_rwB)_rwB.style.display='none';}catch(e){console.warn('cancelAllModes: rwBar',e.message);}
try{var _cdB=document.getElementById('cdBar');if(_cdB)_cdB.style.display='none';}catch(e){console.warn('cancelAllModes: cdBar',e.message);}
}catch(err){console.error('cancelAllModes error:',err);}
}
function sD(s){if(tool.t==='duct'&&tool.s===s){sT('sel',null);closeDuctBar();return;}cancelAllModes();tool={t:'duct',s};showDuctBar(s);document.querySelectorAll('.tb').forEach(b=>b.classList.remove('act'));const m={supply:'tbSA',return:'tbRA',exhaust:'tbEA',fresh:'tbFA',toilet:'tbTE',kitchen:'tbKE',tfa:'tbTF',utfa:'tbUF'};if(m[s])document.getElementById(m[s]).classList.add('act');document.getElementById('cMode').textContent='Draw '+s.toUpperCase();draw();}
function sT(t,s){if(t!=='duct')closeDuctBar();
// Toggle: clicking same tool again returns to Select
if(tool.t===t&&tool.s===s&&t!=='sel'&&t!=='duct'){cancelAllModes();tool={t:'sel',s:''};document.querySelectorAll('.tb').forEach(b=>b.classList.remove('act'));document.getElementById('cMode').textContent='Select — Click duct/label/item';draw();return;}
cancelAllModes();tool={t,s};document.querySelectorAll('.tb').forEach(b=>b.classList.remove('act'));document.getElementById('cMode').textContent=t==='sel'?'Select — Click duct/label/item':t==='text'?'🔤 Click to place text — Box styles available | DblClick text to edit | Right-click to delete':t==='erase'?'Erase — Click to delete':'Place '+(ITEM_DEFS[s]?.lb||s);draw();}
function togGrid(){gridOn=!gridOn;document.getElementById('grdTog').textContent=gridOn?'ON':'OFF';document.getElementById('gI').textContent=(gridOn?'ON':'OFF')+' '+gridSp;draw();}
function togMeasure(){const wasM=measMode;cancelAllModes();if(!wasM){measMode=true;tool={t:'sel',s:''};document.getElementById('cMode').textContent='📏 Measure: Click Pt1 — Right-click/ESC to exit';}else{document.getElementById('cMode').textContent='Select';}draw();}

// ═══ REFERENCE LINE TOOL ═══
function togRefLine(){
var wasActive=refLineMode;
cancelAllModes();
if(!wasActive){
  refLineMode=true;refLinePts=[];tool={t:'sel',s:''};
  document.getElementById('refLineBar').style.display='block';
  updateRefLineCount();
  document.getElementById('cMode').textContent='╱ Ref Line: Click Pt1 — OSNAP active | Right-click/ESC stop';
}else{
  closeRefLineBar();
}
draw();
}
function closeRefLineBar(){
refLineMode=false;refLinePts=[];
document.getElementById('refLineBar').style.display='none';
document.getElementById('cMode').textContent='Select';
draw();
}
function clearAllRefLines(){
if(REF_LINES.length===0)return;
if(!confirm('Delete all '+REF_LINES.length+' reference lines?'))return;
svU();REF_LINES=[];refLineCounter=1;updateRefLineCount();draw();
}
function updateRefLineCount(){
var el=document.getElementById('rlCount');
if(el)el.textContent=REF_LINES.length+' line'+(REF_LINES.length!==1?'s':'');
}
function getDashArray(dashType,lw,z){
var s=lw||1;var zm2=z||1;
switch(dashType){
  case 'dash':return[8*s/zm2,4*s/zm2];
  case 'dot':return[2*s/zm2,3*s/zm2];
  case 'dashdot':return[10*s/zm2,3*s/zm2,2*s/zm2,3*s/zm2];
  case 'longdash':return[16*s/zm2,6*s/zm2];
  case 'center':return[16*s/zm2,3*s/zm2,4*s/zm2,3*s/zm2];
  case 'phantom':return[16*s/zm2,3*s/zm2,2*s/zm2,3*s/zm2,2*s/zm2,3*s/zm2];
  case 'hidden':return[6*s/zm2,4*s/zm2];
  default:return[];
}
}
// Edit ref line on right-click
function editRefLine(rl){
var pop=document.createElement('div');pop.id='refLineEditPopup';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:10001;background:#fff;border:3px solid #7E57C2;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.3);padding:16px;font-family:Outfit,sans-serif;min-width:300px;';
var h='<div style="font-weight:700;color:#4527A0;font-size:0.85rem;margin-bottom:10px">╱ Edit Reference Line — '+rl.tag+'</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">';
h+='<label style="font-size:0.7rem;font-weight:600">Color:<br><input type="color" id="rlEditColor" value="'+(rl.color||'#9C27B0')+'" style="width:100%;height:28px;border:none;cursor:pointer"></label>';
h+='<label style="font-size:0.7rem;font-weight:600">Width:<br><select id="rlEditWidth" style="width:100%;padding:4px;border-radius:4px;border:1px solid #B39DDB;font-size:0.7rem">';
[0.5,1,1.5,2,3,4].forEach(function(w){h+='<option value="'+w+'"'+(rl.width===w?' selected':'')+'>'+w+(w<=0.5?' Hairline':w<=1?' Thin':w<=1.5?' Medium':w<=2?' Thick':' Heavy')+'</option>';});
h+='</select></label>';
h+='<label style="font-size:0.7rem;font-weight:600">Line Type:<br><select id="rlEditDash" style="width:100%;padding:4px;border-radius:4px;border:1px solid #B39DDB;font-size:0.7rem">';
[['solid','Continuous'],['dash','Dashed'],['dot','Dotted'],['dashdot','Dash-Dot'],['longdash','Long Dash'],['center','Center'],['phantom','Phantom'],['hidden','Hidden']].forEach(function(d){h+='<option value="'+d[0]+'"'+(rl.dash===d[0]?' selected':'')+'>'+d[1]+'</option>';});
h+='</select></label>';
h+='<label style="font-size:0.7rem;font-weight:600">Label:<br><input type="text" id="rlEditLabel" value="'+(rl.label||'')+'" placeholder="CL, REF..." style="width:100%;padding:4px;border-radius:4px;border:1px solid #B39DDB;font-size:0.7rem"></label>';
h+='</div>';
h+='<div style="display:flex;gap:6px;margin-top:12px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'refLineEditPopup\').remove()" style="padding:5px 14px;background:#eee;border:none;border-radius:4px;cursor:pointer;font-weight:600;font-size:0.7rem">Cancel</button>';
h+='<button onclick="applyRefLineEdit(\''+rl.id+'\')" style="padding:5px 14px;background:#7E57C2;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.7rem">✓ Apply</button>';
h+='<button onclick="deleteRefLine(\''+rl.id+'\')" style="padding:5px 14px;background:#E53935;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:600;font-size:0.7rem">🗑 Delete</button>';
h+='</div>';
pop.innerHTML=h;
var existing=document.getElementById('refLineEditPopup');if(existing)existing.remove();
document.body.appendChild(pop);
}
function applyRefLineEdit(id){
var rl=REF_LINES.find(function(r){return r.id==id;});
if(!rl)return;
svU();
rl.color=document.getElementById('rlEditColor').value;
rl.width=parseFloat(document.getElementById('rlEditWidth').value);
rl.dash=document.getElementById('rlEditDash').value;
rl.label=document.getElementById('rlEditLabel').value;
document.getElementById('refLineEditPopup').remove();
draw();
}
function deleteRefLine(id){
svU();REF_LINES=REF_LINES.filter(function(r){return r.id!=id;});
updateRefLineCount();
var pop=document.getElementById('refLineEditPopup');if(pop)pop.remove();
draw();
}
function togAreaRect(){cancelAllModes();areaMode='rect';areaPts=[];tool={t:'sel',s:''};document.getElementById('cMode').textContent='▭ Rect Area: Click corner 1';draw();}
function togAreaPoly(){cancelAllModes();areaMode='poly';areaPts=[];tool={t:'sel',s:''};document.getElementById('cMode').textContent='⬠ Poly Area: Click points (DblClick/Enter to close)';draw();}
function togWallArea(){cancelAllModes();document.getElementById('wallHtType').value='wall';document.getElementById('wallHtType').disabled=true;document.getElementById('wallHtTitle').textContent='🧱 Wall Area — Enter Height';document.getElementById('wallHtM').classList.add('act');}
function togGlazingArea(){cancelAllModes();document.getElementById('wallHtType').value='glazing';document.getElementById('wallHtType').disabled=true;document.getElementById('wallHtTitle').textContent='🪟 Glazing Area — Enter Height';document.getElementById('wallHtM').classList.add('act');}
function clsWallHt(ok){document.getElementById('wallHtM').classList.remove('act');if(!ok)return;wallHeight=parseFloat(document.getElementById('wallHtVal').value)||3.0;const tp=document.getElementById('wallHtType').value;areaMode=tp;areaPts=[];document.getElementById('cMode').textContent=(tp==='wall'?'🧱 Wall':'🪟 Glazing')+': Click Pt1 (H='+wallHeight+'m)';draw();}
function togZoneLine(){const was=zoneMode;cancelAllModes();if(!was){zoneMode=true;zonePts=[];selZone=null;tool={t:'sel',s:''};document.getElementById('cMode').textContent='\u2702 Zone Line: Click points to define zone boundary (DblClick/Enter to close)';}else{document.getElementById('cMode').textContent='Select';}draw();}
function finishZone(){
if(zonePts.length<3)return;
const pixA=calcPolyArea(zonePts);const m2=pixA/(ppm*ppm);
let cxZ=0,cyZ=0;zonePts.forEach(p=>{cxZ+=p.x;cyZ+=p.y;});cxZ/=zonePts.length;cyZ/=zonePts.length;
// Compute perimeter
let perim=0;for(let i=0;i<zonePts.length;i++){const j=(i+1)%zonePts.length;const dx=zonePts[j].x-zonePts[i].x,dy=zonePts[j].y-zonePts[i].y;perim+=Math.sqrt(dx*dx+dy*dy);}
const perimM=px2m(perim);
svU();ZONES.push({id:Date.now(),pts:[...zonePts],m2:m2,cx:cxZ,cy:cyZ,perimM:perimM,
label:'Zone '+(ZONES.length+1),color:zoneColors[ZONES.length%zoneColors.length]});
zonePts=[];document.getElementById('cMode').textContent='✂ Zone Line: Click points ('+ZONES.length+' zones) | DblClick to close';draw();
}
const zoneColors=['rgba(136,14,79,0.12)','rgba(13,71,161,0.12)','rgba(230,81,0,0.12)','rgba(46,125,50,0.12)','rgba(74,20,140,0.12)','rgba(191,54,12,0.12)','rgba(0,77,64,0.12)','rgba(62,39,35,0.12)'];
const zoneStrokeColors=['#880E4F','#0D47A1','#E65100','#2E7D32','#4A148C','#BF360C','#004D40','#3E2723'];
function fZA(x,y){for(let z of ZONES){if(ptInPoly(x,y,z.pts))return z;}return null;}
function ctxDelArea(){hideCtx();if(ctxTarget&&ctxTarget.area){svU();AREAS=AREAS.filter(a=>a!==ctxTarget.area);draw();}}
function ctxDelZone(){hideCtx();if(ctxTarget&&ctxTarget.zone){svU();ZONES=ZONES.filter(z=>z!==ctxTarget.zone);if(selZone&&selZone.id===ctxTarget.zone.id)selZone=null;draw();}}
function ctxDelAllZones(){hideCtx();if(ZONES.length>0){svU();ZONES=[];selZone=null;draw();}}
function fAA(x,y){for(let a of AREAS){if(a.type==='rect'||a.type==='poly'){if(ptInPoly(x,y,a.pts))return a;}else if(a.type==='wall'||a.type==='glazing'){if(dTL(x,y,a.pts[0].x,a.pts[0].y,a.pts[1].x,a.pts[1].y)<12)return a;}}return null;}
function ptInPoly(px,py,pts){let inside=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const xi=pts[i].x,yi=pts[i].y,xj=pts[j].x,yj=pts[j].y;if(((yi>py)!==(yj>py))&&(px<(xj-xi)*(py-yi)/(yj-yi)+xi))inside=!inside;}return inside;}
function calcPolyArea(pts){let a=0;for(let i=0;i<pts.length;i++){const j=(i+1)%pts.length;a+=pts[i].x*pts[j].y;a-=pts[j].x*pts[i].y;}return Math.abs(a/2);}
function finishArea(){
if(areaMode==='rect'&&areaPts.length===2){
const p1=areaPts[0],p2=areaPts[1];
const pts=[{x:p1.x,y:p1.y},{x:p2.x,y:p1.y},{x:p2.x,y:p2.y},{x:p1.x,y:p2.y}];
const pixA=Math.abs((p2.x-p1.x)*(p2.y-p1.y));
const m2=pixA/(ppm*ppm);
const cx2=(p1.x+p2.x)/2,cy2=(p1.y+p2.y)/2;
const name=prompt('Enter Room/Zone Name:','Room '+(AREAS.length+1))||'Room '+(AREAS.length+1);
svU();var _newArea={id:Date.now(),type:'rect',pts:pts,pixArea:pixA,m2:m2,cx:cx2,cy:cy2,label:m2.toFixed(2)+' m²',name:name};AREAS.push(_newArea);
if(typeof archOnAreaComplete==='function')archOnAreaComplete(_newArea);
areaPts=[];document.getElementById('cMode').textContent='▭ Rect Area: Drag corner ('+AREAS.length+' areas)';draw();
}else if(areaMode==='poly'&&areaPts.length>=3){
const pixA=calcPolyArea(areaPts);
const m2=pixA/(ppm*ppm);
let cx2=0,cy2=0;areaPts.forEach(p=>{cx2+=p.x;cy2+=p.y;});cx2/=areaPts.length;cy2/=areaPts.length;
const name=prompt('Enter Room/Zone Name:','Room '+(AREAS.length+1))||'Room '+(AREAS.length+1);
svU();var _newPolyArea={id:Date.now(),type:'poly',pts:[...areaPts],pixArea:pixA,m2:m2,cx:cx2,cy:cy2,label:m2.toFixed(2)+' m²',name:name};AREAS.push(_newPolyArea);
if(typeof archOnAreaComplete==='function')archOnAreaComplete(_newPolyArea);
areaPts=[];document.getElementById('cMode').textContent='⬠ Poly Area: Click points ('+AREAS.length+' areas)';draw();
}else if((areaMode==='wall'||areaMode==='glazing')&&areaPts.length===2){
const dx=areaPts[1].x-areaPts[0].x,dy=areaPts[1].y-areaPts[0].y;
const pixLen=Math.sqrt(dx*dx+dy*dy);
const lenM=px2m(pixLen);
const m2=lenM*wallHeight;
const cx2=(areaPts[0].x+areaPts[1].x)/2,cy2=(areaPts[0].y+areaPts[1].y)/2;
const suffix=areaMode==='wall'?' m²-W':' m²-G';
const col=areaMode==='wall'?'#E65100':'#283593';
svU();AREAS.push({id:Date.now(),type:areaMode,pts:[{...areaPts[0]},{...areaPts[1]}],lenM:lenM,height:wallHeight,m2:m2,cx:cx2,cy:cy2,label:m2.toFixed(2)+suffix,col:col});
areaPts=[];document.getElementById('cMode').textContent=(areaMode==='wall'?'🧱 Wall':'🪟 Glazing')+': Click Pt1 ('+AREAS.length+' areas)';draw();
}}
function gP(e){const r=cv.getBoundingClientRect();const sx=cv.width/r.width,sy=cv.height/r.height;return{x:((e.clientX-r.left)*sx-panX)/zm,y:((e.clientY-r.top)*sy-panY)/zm};}
// CANVAS EVENTS
cv.addEventListener('mousedown',function(e){
if(e.button===2){if(_mcopyActive){stopMCopy();return;}return;}hideCtx();hideDuctCont();const p=gP(e);

// ═══ M-COPY CLICK — Place copy at cursor ═══
if(_mcopyActive){if(_mcopyClick(p.x,p.y))return;}

// ═══ PLUMBING FITTING PLACEMENT ═══
if(window._pendPlumbFit){
  var sn=oSnap(p.x,p.y,30);var px=sn?sn.x:p.x,py=sn?sn.y:p.y;
  var bestAngle=0,bestDist=Infinity;
  PP.forEach(function(pp){if(!pp.start||!pp.end)return;var d1=Math.sqrt((px-pp.start.x)**2+(py-pp.start.y)**2);var d2=Math.sqrt((px-pp.end.x)**2+(py-pp.end.y)**2);var d=Math.min(d1,d2);if(d<bestDist){bestDist=d;bestAngle=Math.atan2(pp.end.y-pp.start.y,pp.end.x-pp.start.x);}});
  var fit=window._pendPlumbFit;
  PF.push({id:Date.now()+Math.random()*10000,tp:fit.type,sys:fit.sys,size:fit.size,x:px,y:py,_angle:bestAngle,lb:PIPE_FIT[fit.type]?PIPE_FIT[fit.type].name:fit.type,tag:'PF-'+String(pipeFitCounter++).padStart(2,'0')});
  document.getElementById('cMode').textContent='✅ '+(PIPE_FIT[fit.type]?PIPE_FIT[fit.type].name:fit.type)+' placed — Click to place another, ESC to stop';
  draw();return;
}

// ═══ SECTION GRIP DRAG (Revit-style stretch) ═══
if(!_sectionState&&typeof handleSectionGripDown==='function'&&_sectionLines&&_sectionLines.length>0){if(handleSectionGripDown(p))return;}
// ═══ SECTION TOOL CLICK ═══
if(_sectionState){if(handleSectionClick(p))return;}

// ✅ Check for annotation click FIRST (EL_ANNOTATIONS system)
// BUT skip when actively placing annotations or deleting — those tools handle clicks themselves
if(tool.t!=='annotate' && tool.t!=='del_annot'){
var clickedAnnotResult = findAnnotationAtPoint(p);

if(clickedAnnotResult){
  var clickedAn = clickedAnnotResult.annotation || clickedAnnotResult;
  console.log('✅ ANNOTATION FOUND: ' + (clickedAn.tag || clickedAn.id));
  
  // Set selAnnot for EL_ANNOTATIONS system (used by Delete key, D key, etc.)
  selAnnot = clickedAn;
  selPP=null;selDD=null;selPX=null;selPV=null;selIT=null;selFA=null;selPD=null;
  
  // Start drag using the proper draggingAnnotation system
  draggingAnnotation = {
    annotation: clickedAn,
    index: clickedAnnotResult.index !== undefined ? clickedAnnotResult.index : EL_ANNOTATIONS.indexOf(clickedAn),
    startMouse: {x: p.x, y: p.y},
    startText: {x: clickedAn.text.x, y: clickedAn.text.y}
  };
  
  document.getElementById('cMode').textContent = '📝 Selected: ' + (clickedAn.tag || 'Annotation') + ' — Drag to move, DblClick to edit, Delete to remove';
  draw();
  return;
} else {
  // Click on empty space clears annotation selection
  if(selAnnot) { selAnnot = null; }
}
} // end annotation selection guard

// Copy with Distance mode
if(tool.t==='copyDistance'){handleCopyDistanceClick(p);return;}
// Source placement click intercept
// ═══ HIDE TEXT MODE — click pipe to toggle text ═══
if(_hideTextMode){if(handleHideTextClick(p.x,p.y))return;}
// ═══ FIRE SOURCE PICK / MANUAL SIZE MODE ═══
if((window._fireSourcePickMode||window._fireManualSizeMode)&&typeof _handleFireSpecialClick==='function'){if(_handleFireSpecialClick(p))return;}
if(window._sourceClickMode&&window._pendSource){if(handleSourceClick(p.x,p.y))return;}
var _dbgMsg='CLICK: tool='+tool.t+'/'+tool.s+' pendPipe='+(pendPipe?'YES @'+Math.round(pendPipe.start.x)+','+Math.round(pendPipe.start.y):'NO')+' pendEP='+(pendEndpoint?'Y':'N')+' moveM='+!!moveMode+' editC='+!!editCmd+' space='+spaceDown;
// debug removed
// Move mode clicks
if(moveMode&&moveTargets){
if(!moveStart){moveStart={x:p.x,y:p.y};document.getElementById('cMode').textContent='\u2702 MOVE: Click destination point';draw();return;}
else{
svU();var dx=p.x-moveStart.x,dy=p.y-moveStart.y;
// Alignment snap at destination — adjust dx/dy if aligned
if(alignGuides.active&&moveTargets){
var firstFx=moveTargets.fixtures&&moveTargets.fixtures[0];
var firstIt=moveTargets.items&&moveTargets.items[0];
var checkEl=firstFx||firstIt;
if(checkEl){
var destX=checkEl.x+dx,destY=checkEl.y+dy;
var ag=findAlignmentGuides(destX,destY,checkEl.id);
if(ag.snapX!==null){dx+=(ag.snapX-destX);}
if(ag.snapY!==null){dy+=(ag.snapY-destY);}
}
}
// ═══════════════════════════════════════════════════════════════════
// ═══ REVIT-STYLE BONDED CONNECTION SYSTEM ═══════════════════════
// Phase 1: BEFORE moving — detect all bonds from current positions
// Phase 2: Apply primary moves to all selected targets
// Phase 3: Stretch/follow bonded elements NOT explicitly selected
// Phase 4: Chain propagation through pipe/duct networks
// ═══════════════════════════════════════════════════════════════════
var BOND_SNAP=50;
var _bondLog=[];

// Helper: check if element is in moveTargets
function _inMT(type,id){
  var arr=null;
  if(type==='pipe')arr=moveTargets.pipes;
  else if(type==='duct')arr=moveTargets.ducts;
  else if(type==='fixture')arr=moveTargets.fixtures;
  else if(type==='item')arr=moveTargets.items;
  else if(type==='valve')arr=moveTargets.valves;
  else if(type==='fitting')arr=moveTargets.fittings;
  if(!arr)return false;
  return arr.some(function(e){return e.id===id;});
}

// ── Phase 1: Detect bonds BEFORE moving ──
// Bond types: 'stretchPipe' (move pipe endpoint), 'stretchDuct' (move duct endpoint),
//             'followFx' (move whole fixture), 'followItem' (move whole item),
//             'followValve' (move whole valve), 'followFitting' (move whole fitting)

var pipeBonds=[];   // {pipeId, field:'start'|'end'}
var ductBonds=[];   // {ductId, field:'start'|'end'}
var followFx=[];    // fixture ids to follow
var followItems=[];  // item ids to follow
var followValves=[]; // valve ids to follow
var followFittings=[]; // fitting ids to follow
var stretchedSet={}; // track already-bonded to avoid duplicates: 'pipe_ID_start' etc

// 1A: Moved FIXTURES → stretch connected PIPES
if(moveTargets.fixtures)moveTargets.fixtures.forEach(function(mf){
  var fx=PX.find(function(f){return f.id===mf.id});
  if(!fx)return;
  // Explicit: fire drop pipe with _connFixture match
  PP.forEach(function(p){
    if(p._connFixture===fx.tag&&!_inMT('pipe',p.id)){
      var dS=Math.sqrt((fx.x-p.start.x)**2+(fx.y-p.start.y)**2);
      var dE=Math.sqrt((fx.x-p.end.x)**2+(fx.y-p.end.y)**2);
      var f=dS<=dE?'start':'end';
      var key='pipe_'+p.id+'_'+f;
      if(!stretchedSet[key]){stretchedSet[key]=true;pipeBonds.push({pipeId:p.id,field:f});}
    }
  });
  // Proximity: any pipe endpoint near fixture
  PP.forEach(function(p){
    if(_inMT('pipe',p.id))return;
    var dS=Math.sqrt((fx.x-p.start.x)**2+(fx.y-p.start.y)**2);
    var dE=Math.sqrt((fx.x-p.end.x)**2+(fx.y-p.end.y)**2);
    if(dS<BOND_SNAP){var k='pipe_'+p.id+'_start';if(!stretchedSet[k]){stretchedSet[k]=true;pipeBonds.push({pipeId:p.id,field:'start'});}}
    if(dE<BOND_SNAP){var k2='pipe_'+p.id+'_end';if(!stretchedSet[k2]){stretchedSet[k2]=true;pipeBonds.push({pipeId:p.id,field:'end'});}}
  });
});

// 1B: Moved VALVES → stretch connected PIPES
if(moveTargets.valves)moveTargets.valves.forEach(function(mv){
  var vv=PV.find(function(v){return v.id===mv.id});
  if(!vv)return;
  PP.forEach(function(p){
    if(_inMT('pipe',p.id))return;
    var dS=Math.sqrt((vv.x-p.start.x)**2+(vv.y-p.start.y)**2);
    var dE=Math.sqrt((vv.x-p.end.x)**2+(vv.y-p.end.y)**2);
    if(dS<BOND_SNAP){var k='pipe_'+p.id+'_start';if(!stretchedSet[k]){stretchedSet[k]=true;pipeBonds.push({pipeId:p.id,field:'start'});}}
    if(dE<BOND_SNAP){var k2='pipe_'+p.id+'_end';if(!stretchedSet[k2]){stretchedSet[k2]=true;pipeBonds.push({pipeId:p.id,field:'end'});}}
  });
});

// 1C: Moved PIPES → follow connected FIXTURES, VALVES, FITTINGS & stretch connected PIPES
if(moveTargets.pipes)moveTargets.pipes.forEach(function(mp){
  var pipe=PP.find(function(p){return p.id===mp.id});
  if(!pipe)return;
  // Follow fixtures near pipe endpoints
  PX.forEach(function(fx){
    if(_inMT('fixture',fx.id))return;
    if(followFx.indexOf(fx.id)>=0)return;
    var dS=Math.sqrt((fx.x-pipe.start.x)**2+(fx.y-pipe.start.y)**2);
    var dE=Math.sqrt((fx.x-pipe.end.x)**2+(fx.y-pipe.end.y)**2);
    if(dS<BOND_SNAP||dE<BOND_SNAP)followFx.push(fx.id);
  });
  // Follow valves near pipe endpoints
  PV.forEach(function(vv){
    if(_inMT('valve',vv.id))return;
    if(followValves.indexOf(vv.id)>=0)return;
    var dS=Math.sqrt((vv.x-pipe.start.x)**2+(vv.y-pipe.start.y)**2);
    var dE=Math.sqrt((vv.x-pipe.end.x)**2+(vv.y-pipe.end.y)**2);
    if(dS<BOND_SNAP||dE<BOND_SNAP)followValves.push(vv.id);
  });
  // Follow fittings near pipe endpoints
  PF.forEach(function(pf){
    if(_inMT('fitting',pf.id))return;
    if(followFittings.indexOf(pf.id)>=0)return;
    var dS=Math.sqrt((pf.x-pipe.start.x)**2+(pf.y-pipe.start.y)**2);
    var dE=Math.sqrt((pf.x-pipe.end.x)**2+(pf.y-pipe.end.y)**2);
    if(dS<BOND_SNAP||dE<BOND_SNAP)followFittings.push(pf.id);
  });
  // Stretch other pipes at shared endpoints (chain propagation)
  PP.forEach(function(other){
    if(other.id===pipe.id||_inMT('pipe',other.id))return;
    // Check if other pipe shares an endpoint with moved pipe
    var eps=[{px:pipe.start.x,py:pipe.start.y},{px:pipe.end.x,py:pipe.end.y}];
    eps.forEach(function(ep){
      var dS=Math.sqrt((ep.px-other.start.x)**2+(ep.py-other.start.y)**2);
      var dE=Math.sqrt((ep.px-other.end.x)**2+(ep.py-other.end.y)**2);
      if(dS<BOND_SNAP){var k='pipe_'+other.id+'_start';if(!stretchedSet[k]){stretchedSet[k]=true;pipeBonds.push({pipeId:other.id,field:'start'});}}
      if(dE<BOND_SNAP){var k2='pipe_'+other.id+'_end';if(!stretchedSet[k2]){stretchedSet[k2]=true;pipeBonds.push({pipeId:other.id,field:'end'});}}
    });
  });
});

// 1D: Moved ITEMS (HVAC terminals) → stretch connected DUCTS
if(moveTargets.items)moveTargets.items.forEach(function(mi){
  var it=IT.find(function(i){return i.id===mi.id});
  if(!it)return;
  D.forEach(function(d2){
    if(_inMT('duct',d2.id))return;
    var dS=Math.sqrt((it.x-d2.start.x)**2+(it.y-d2.start.y)**2);
    var dE=Math.sqrt((it.x-d2.end.x)**2+(it.y-d2.end.y)**2);
    if(dS<BOND_SNAP){var k='duct_'+d2.id+'_start';if(!stretchedSet[k]){stretchedSet[k]=true;ductBonds.push({ductId:d2.id,field:'start'});}}
    if(dE<BOND_SNAP){var k2='duct_'+d2.id+'_end';if(!stretchedSet[k2]){stretchedSet[k2]=true;ductBonds.push({ductId:d2.id,field:'end'});}}
  });
});

// 1E: Moved DUCTS → follow connected ITEMS & stretch connected DUCTS
if(moveTargets.ducts)moveTargets.ducts.forEach(function(md){
  var duct=D.find(function(d2){return d2.id===md.id});
  if(!duct)return;
  // Follow items near duct endpoints
  IT.forEach(function(it){
    if(_inMT('item',it.id))return;
    if(followItems.indexOf(it.id)>=0)return;
    var dS=Math.sqrt((it.x-duct.start.x)**2+(it.y-duct.start.y)**2);
    var dE=Math.sqrt((it.x-duct.end.x)**2+(it.y-duct.end.y)**2);
    if(dS<BOND_SNAP||dE<BOND_SNAP)followItems.push(it.id);
  });
  // Stretch other ducts at shared endpoints
  D.forEach(function(other){
    if(other.id===duct.id||_inMT('duct',other.id))return;
    var eps=[{px:duct.start.x,py:duct.start.y},{px:duct.end.x,py:duct.end.y}];
    eps.forEach(function(ep){
      var dS=Math.sqrt((ep.px-other.start.x)**2+(ep.py-other.start.y)**2);
      var dE=Math.sqrt((ep.px-other.end.x)**2+(ep.py-other.end.y)**2);
      if(dS<BOND_SNAP){var k='duct_'+other.id+'_start';if(!stretchedSet[k]){stretchedSet[k]=true;ductBonds.push({ductId:other.id,field:'start'});}}
      if(dE<BOND_SNAP){var k2='duct_'+other.id+'_end';if(!stretchedSet[k2]){stretchedSet[k2]=true;ductBonds.push({ductId:other.id,field:'end'});}}
    });
  });
});

// ── Phase 2: Apply ALL primary moves ──
moveTargets.ducts.forEach(function(md){var od=D.find(function(d2){return d2.id===md.id});if(od){od.start.x+=dx;od.start.y+=dy;od.end.x+=dx;od.end.y+=dy;}});
moveTargets.items.forEach(function(mi){var oi=IT.find(function(i){return i.id===mi.id});if(oi){oi.x+=dx;oi.y+=dy;}});
if(moveTargets.pipes)moveTargets.pipes.forEach(function(mp){var op=PP.find(function(p){return p.id===mp.id});if(op){op.start.x+=dx;op.start.y+=dy;op.end.x+=dx;op.end.y+=dy;}});
if(moveTargets.valves)moveTargets.valves.forEach(function(mv){var ov=PV.find(function(v){return v.id===mv.id});if(ov){ov.x+=dx;ov.y+=dy;}});
if(moveTargets.fixtures)moveTargets.fixtures.forEach(function(mf){var of2=PX.find(function(f){return f.id===mf.id});if(of2){of2.x+=dx;of2.y+=dy;}});
if(moveTargets.fittings)moveTargets.fittings.forEach(function(mpf){var opf=PF.find(function(f){return f.id===mpf.id});if(opf){opf.x+=dx;opf.y+=dy;}});
if(moveTargets.risers)moveTargets.risers.forEach(function(mr){var or2=RISERS.find(function(r){return r.id===mr.id});if(or2){or2.x+=dx;or2.y+=dy;}});
if(moveTargets.flowArrows)moveTargets.flowArrows.forEach(function(mfa){var ofa=FLOW_ARROWS.find(function(fa){return fa.id===mfa.id});if(ofa){ofa.x+=dx;ofa.y+=dy;}});
if(moveTargets.pipeDrops)moveTargets.pipeDrops.forEach(function(mpd){var opd=PIPE_DROPS.find(function(pd){return pd.id===mpd.id});if(opd){opd.x+=dx;opd.y+=dy;}});
if(moveTargets.grease)moveTargets.grease.forEach(function(mg){var og=EQ_GT.find(function(g){return g.id===mg.id});if(og){og.x+=dx;og.y+=dy;}});
if(moveTargets.lifting)moveTargets.lifting.forEach(function(ml){var ol=EQ_LS.find(function(l){return l.id===ml.id});if(ol){ol.x+=dx;ol.y+=dy;}});
if(moveTargets.vrfItems)moveTargets.vrfItems.forEach(function(mv){var ov=VRF_ITEMS.find(function(v){return v.id===mv.id});if(ov){ov.x+=dx;ov.y+=dy;}});
if(moveTargets.elSockets)moveTargets.elSockets.forEach(function(ms2){var os=EL_SOCKETS.find(function(s){return s.id===ms2.id});if(os){os.x+=dx;os.y+=dy;}});
if(moveTargets.lvDevices)moveTargets.lvDevices.forEach(function(ml2){var ol=LV_DEVICES.find(function(l){return l.id===ml2.id});if(ol){ol.x+=dx;ol.y+=dy;}});
// V9.22: Move raceways, cable trays, trunking, junction boxes
if(moveTargets.raceways)moveTargets.raceways.forEach(function(mr){var or2=EL_RACEWAYS.find(function(r){return r.id===mr.id});if(or2){or2.start.x+=dx;or2.start.y+=dy;or2.end.x+=dx;or2.end.y+=dy;}});
if(moveTargets.ctrays)moveTargets.ctrays.forEach(function(mc){var oc=EL_CTRAYS.find(function(c){return c.id===mc.id});if(oc){oc.start.x+=dx;oc.start.y+=dy;oc.end.x+=dx;oc.end.y+=dy;}});
if(moveTargets.trunks)moveTargets.trunks.forEach(function(mt2){var ot2=EL_CEILTRUNKS.find(function(t){return t.id===mt2.id});if(ot2){ot2.start.x+=dx;ot2.start.y+=dy;ot2.end.x+=dx;ot2.end.y+=dy;}});
if(moveTargets.jboxes)moveTargets.jboxes.forEach(function(mj){var oj=EL_JBOXES.find(function(j){return j.id===mj.id});if(oj){oj.x+=dx;oj.y+=dy;}});
// V9.26: Move arch elements
if(moveTargets.archWalls)moveTargets.archWalls.forEach(function(mw){var ow=ARCH_WALLS.find(function(w){return w.id===mw.id});if(ow){ow.p1.x+=dx;ow.p1.y+=dy;ow.p2.x+=dx;ow.p2.y+=dy;
ARCH_DOORS.forEach(function(d){if(d.wallId===ow.id){d.x+=dx;d.y+=dy;}});ARCH_WINDOWS.forEach(function(w){if(w.wallId===ow.id){w.x+=dx;w.y+=dy;}});}});
if(moveTargets.archDoors)moveTargets.archDoors.forEach(function(md){var od=ARCH_DOORS.find(function(d){return d.id===md.id});if(od){od.x+=dx;od.y+=dy;}});
if(moveTargets.archWindows)moveTargets.archWindows.forEach(function(mw){var ow=ARCH_WINDOWS.find(function(w){return w.id===mw.id});if(ow){ow.x+=dx;ow.y+=dy;}});
if(moveTargets.archStairs)moveTargets.archStairs.forEach(function(ms){var os=ARCH_STAIRS.find(function(s){return s.id===ms.id});if(os){os.x+=dx;os.y+=dy;}});
if(moveTargets.archFalseceils)moveTargets.archFalseceils.forEach(function(mf){var of2=ARCH_FALSECEILS.find(function(f){return f.id===mf.id});if(of2&&of2.points){of2.points.forEach(function(pt){pt.x+=dx;pt.y+=dy;});}});
moveTargets.texts.forEach(function(mt){var ot=TX.find(function(t){return t.id===mt.id});if(ot){ot.x+=dx;ot.y+=dy;}});

// ── Phase 3: Apply bonded stretching/following ──
var stretchCount=0,followCount=0;

// 3A: Stretch pipe endpoints
pipeBonds.forEach(function(b){
  var p=PP.find(function(pp){return pp.id===b.pipeId;});
  if(!p)return;
  p[b.field].x+=dx;
  p[b.field].y+=dy;
  stretchCount++;
});

// 3B: Stretch duct endpoints
ductBonds.forEach(function(b){
  var d2=D.find(function(dd){return dd.id===b.ductId;});
  if(!d2)return;
  d2[b.field].x+=dx;
  d2[b.field].y+=dy;
  stretchCount++;
});

// 3C: Follow fixtures (move whole fixture)
followFx.forEach(function(fid){
  var fx=PX.find(function(f){return f.id===fid;});
  if(fx){fx.x+=dx;fx.y+=dy;followCount++;}
});

// 3D: Follow items (move whole item)
followItems.forEach(function(iid){
  var it=IT.find(function(i){return i.id===iid;});
  if(it){it.x+=dx;it.y+=dy;followCount++;}
});

// 3E: Follow valves
followValves.forEach(function(vid){
  var vv=PV.find(function(v){return v.id===vid;});
  if(vv){vv.x+=dx;vv.y+=dy;followCount++;}
});

// 3F: Follow fittings (reducers, caps)
followFittings.forEach(function(fid){
  var pf=PF.find(function(f){return f.id===fid;});
  if(pf){pf.x+=dx;pf.y+=dy;followCount++;}
});

// ── Phase 4: Chain propagation — when stretched pipe endpoints coincide with other elements ──
// Re-scan: for each pipe endpoint that was just stretched, check if more elements need to follow
var chainIter=0,maxChain=3; // max 3 levels of chain
while(chainIter<maxChain){
  chainIter++;
  var newPipeBonds=[],newDuctBonds=[];
  
  // Check each stretched pipe endpoint for further connections
  pipeBonds.forEach(function(b){
    var p=PP.find(function(pp){return pp.id===b.pipeId;});
    if(!p)return;
    var ex=p[b.field].x,ey=p[b.field].y;
    
    // More pipes at this (now-moved) endpoint?
    PP.forEach(function(other){
      if(other.id===p.id||_inMT('pipe',other.id))return;
      var dS=Math.sqrt((ex-other.start.x)**2+(ey-other.start.y)**2);
      var dE=Math.sqrt((ex-other.end.x)**2+(ey-other.end.y)**2);
      if(dS<BOND_SNAP){var k='pipe_'+other.id+'_start';if(!stretchedSet[k]){stretchedSet[k]=true;newPipeBonds.push({pipeId:other.id,field:'start'});}}
      if(dE<BOND_SNAP){var k2='pipe_'+other.id+'_end';if(!stretchedSet[k2]){stretchedSet[k2]=true;newPipeBonds.push({pipeId:other.id,field:'end'});}}
    });
    
    // Fixtures at this endpoint?
    PX.forEach(function(fx){
      if(_inMT('fixture',fx.id)||followFx.indexOf(fx.id)>=0)return;
      if(Math.sqrt((ex-fx.x)**2+(ey-fx.y)**2)<BOND_SNAP){
        fx.x+=dx;fx.y+=dy;followFx.push(fx.id);followCount++;
      }
    });
    // Valves at this endpoint?
    PV.forEach(function(vv){
      if(_inMT('valve',vv.id)||followValves.indexOf(vv.id)>=0)return;
      if(Math.sqrt((ex-vv.x)**2+(ey-vv.y)**2)<BOND_SNAP){
        vv.x+=dx;vv.y+=dy;followValves.push(vv.id);followCount++;
      }
    });
  });
  
  // Apply chain pipe stretches
  if(newPipeBonds.length===0&&newDuctBonds.length===0)break;
  newPipeBonds.forEach(function(b){
    var p=PP.find(function(pp){return pp.id===b.pipeId;});
    if(p){p[b.field].x+=dx;p[b.field].y+=dy;stretchCount++;}
  });
  newDuctBonds.forEach(function(b){
    var d2=D.find(function(dd){return dd.id===b.ductId;});
    if(d2){d2[b.field].x+=dx;d2[b.field].y+=dy;stretchCount++;}
  });
  pipeBonds=newPipeBonds;
  ductBonds=newDuctBonds;
}

if(stretchCount>0||followCount>0){
  console.log('🔗 Bonded move: stretched '+stretchCount+' endpoints, '+followCount+' elements followed ('+chainIter+' chain levels)');
}



// ═══ SHOW FLEXIDROP POPUP WHEN SELECTING CONNECTED SPRINKLER ═══
var flexidropPopupDragOffset=null;
var lastUsedFlexidrop='FD12'; // Remember last used type

function showFlexidropPopup(sprinkler){
  // Check if sprinkler has a connected drop pipe
  var dropPipe=PP.find(function(p){return p._isFireDrop&&p._connFixture===sprinkler.tag;});
  if(!dropPipe)return; // Not connected, no popup needed
  
  // Remove any existing popup
  var oldPopup=document.getElementById('flexidropPopup');
  if(oldPopup)oldPopup.remove();
  
  // Create popup
  var popup=document.createElement('div');
  popup.id='flexidropPopup';
  popup.style.cssText='position:fixed;bottom:80px;right:20px;background:#fff;border:3px solid #D50000;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,0.3);z-index:100000;min-width:320px;font-family:Outfit,sans-serif;animation:slideUp 0.2s ease-out;cursor:move';
  
  var currentFlexType=dropPipe._flexidrop||'FD12';
  var dropHeight=Math.abs((dropPipe.elev||3500)-(sprinkler.elev_mm||2700));
  
  var html='<div class="flex-popup-header" style="background:linear-gradient(135deg,#D50000,#B71C1C);color:#fff;padding:12px 16px;border-radius:9px 9px 0 0;display:flex;justify-content:space-between;align-items:center;cursor:move">';
  html+='<span style="font-weight:700;font-size:0.85rem">🔗 '+sprinkler.tag+' Assembly</span>';
  html+='<button onclick="closeFlexidropPopup()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:3px 10px;border-radius:4px;cursor:pointer;font-weight:700">✕</button></div>';
  html+='<div style="padding:16px">';
  html+='<div style="margin-bottom:12px"><span style="font-size:0.7rem;color:#666;font-weight:600">DROP PIPE: </span><span style="font-weight:700;color:#D50000">'+dropPipe.tag+'</span></div>';
  html+='<div style="margin-bottom:12px"><span style="font-size:0.7rem;color:#666;font-weight:600">HEIGHT: </span><span style="font-weight:700">'+Math.round(dropHeight)+'mm</span></div>';
  html+='<div style="margin-bottom:8px;font-size:0.75rem;font-weight:700;color:#333">Flexidrop Type: <span style="font-size:0.65rem;color:#666;font-weight:400">(Press ↑↓ keys)</span></div>';
  
  // Flexidrop options
  var flexOptions=[
    {val:'FD10',name:'Flex 1.0m',maxH:1000},
    {val:'FD12',name:'Flex 1.2m',maxH:1200},
    {val:'FD15',name:'Flex 1.5m',maxH:1500},
    {val:'RD08',name:'Rigid 0.8m',maxH:800},
    {val:'RD10',name:'Rigid 1.0m',maxH:1000}
  ];
  
  flexOptions.forEach(function(opt,idx){
    var isSelected=opt.val===currentFlexType;
    var isTooShort=dropHeight>opt.maxH;
    var btnStyle='display:block;width:100%;padding:10px 12px;margin-bottom:6px;border:2px solid '+(isSelected?'#D50000':'#ddd')+';border-radius:6px;background:'+(isSelected?'#FFEBEE':'#fff')+';cursor:'+(isTooShort?'not-allowed':'pointer')+';text-align:left;font-size:0.75rem;font-weight:'+(isSelected?'700':'400')+';color:'+(isTooShort?'#999':'#333')+';opacity:'+(isTooShort?'0.5':'1')+';transition:all 0.2s;position:relative';
    var onclick=isTooShort?'':' onclick="changeFlexidrop(\''+sprinkler.tag+'\',\''+opt.val+'\')" onmouseenter="previewFlexidrop(\''+opt.val+'\','+opt.maxH+')" onmouseleave="clearFlexPreview()"';
    var dataAttr=' data-flex-option="'+opt.val+'" data-index="'+idx+'" data-disabled="'+(isTooShort?'true':'false')+'"';
    html+='<button class="flex-option" style="'+btnStyle+'"'+onclick+dataAttr+'>';
    html+=(isSelected?'<span style="position:absolute;left:8px">✅</span> ':'')+(isTooShort?'<span style="position:absolute;left:8px">❌</span> ':'')+opt.name;
    if(isTooShort)html+=' <span style="color:#c62828;font-size:0.65rem">(Max: '+opt.maxH+'mm)</span>';
    html+='</button>';
  });
  
  html+='<div id="flexPreview" style="margin-top:8px;padding:8px;background:#F5F5F5;border-radius:4px;font-size:0.7rem;color:#666;min-height:40px;display:none"></div>';
  html+='<div style="margin-top:12px;padding-top:12px;border-top:1px solid #ddd;font-size:0.7rem;color:#666">';
  html+='💡 <b>Move:</b> Drag header to reposition<br>';
  html+='🔧 <b>Change:</b> Click option or use ↑↓ keys<br>';
  html+='🔍 <b>Preview:</b> Hover to see details<br>';
  html+='⌨️ <b>Close:</b> Press ESC';
  html+='</div>';
  html+='</div>';
  
  popup.innerHTML=html;
  document.body.appendChild(popup);
  
  // Add slide-up animation
  if(!document.getElementById('flexPopupStyle')){
    var style=document.createElement('style');
    style.id='flexPopupStyle';
    style.textContent='@keyframes slideUp{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}.flex-option:not([data-disabled="true"]):hover{transform:translateX(4px);border-color:#FF5722;box-shadow:0 2px 8px rgba(255,87,34,0.2)}';
    document.head.appendChild(style);
  }
  
  // Make draggable
  makeFlexidropPopupDraggable(popup);
  
  // Add keyboard navigation
  window.flexidropKeyHandler=function(e){
    if(e.key==='Escape'){closeFlexidropPopup();return;}
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault();
      navigateFlexidropOptions(e.key==='ArrowUp'?-1:1);
    }
  };
  document.addEventListener('keydown',window.flexidropKeyHandler);
}

function closeFlexidropPopup(){
  var popup=document.getElementById('flexidropPopup');
  if(popup)popup.remove();
  if(window.flexidropKeyHandler){
    document.removeEventListener('keydown',window.flexidropKeyHandler);
    window.flexidropKeyHandler=null;
  }
}

function makeFlexidropPopupDraggable(popup){
  var header=popup.querySelector('.flex-popup-header');
  var isDragging=false;
  var startX,startY,startLeft,startTop;
  
  header.addEventListener('mousedown',function(e){
    if(e.target.tagName==='BUTTON')return; // Don't drag when clicking close button
    isDragging=true;
    startX=e.clientX;
    startY=e.clientY;
    var rect=popup.getBoundingClientRect();
    startLeft=rect.left;
    startTop=rect.top;
    popup.style.bottom='auto';
    popup.style.right='auto';
    popup.style.left=startLeft+'px';
    popup.style.top=startTop+'px';
    e.preventDefault();
  });
  
  document.addEventListener('mousemove',function(e){
    if(!isDragging)return;
    var dx=e.clientX-startX;
    var dy=e.clientY-startY;
    popup.style.left=(startLeft+dx)+'px';
    popup.style.top=(startTop+dy)+'px';
  });
  
  document.addEventListener('mouseup',function(){
    isDragging=false;
  });
}

function navigateFlexidropOptions(direction){
  var options=document.querySelectorAll('.flex-option:not([data-disabled="true"])');
  if(!options.length)return;
  
  var currentIndex=-1;
  options.forEach(function(opt,idx){
    if(opt.textContent.includes('✅'))currentIndex=idx;
  });
  
  var newIndex=currentIndex+direction;
  if(newIndex<0)newIndex=options.length-1;
  if(newIndex>=options.length)newIndex=0;
  
  options[newIndex].click();
}

function previewFlexidrop(flexType,maxHeight){
  var preview=document.getElementById('flexPreview');
  if(!preview)return;
  
  var info=FLEXIDROP_DB[flexType];
  if(!info)return;
  
  preview.style.display='block';
  preview.innerHTML='<div style="font-weight:700;color:#1565C0;margin-bottom:4px">'+info.name+'</div>';
  preview.innerHTML+='<div>Max Height: <b>'+maxHeight+'mm</b></div>';
  preview.innerHTML+='<div>Length: <b>'+info.length+'mm</b></div>';
  preview.innerHTML+='<div>Material: <b>'+(flexType.startsWith('FD')?'Flexible':'Rigid')+' Hose</b></div>';
}

function clearFlexPreview(){
  var preview=document.getElementById('flexPreview');
  if(preview)preview.style.display='none';
}

// Change flexidrop type for connected sprinkler
function changeFlexidrop(sprinklerTag,newFlexType){
  var sprinkler=PX.find(function(f){return f.tag===sprinklerTag;});
  if(!sprinkler)return;
  
  var dropPipe=PP.find(function(p){return p._isFireDrop&&p._connFixture===sprinklerTag;});
  if(!dropPipe)return;
  
  svU();
  dropPipe._flexidrop=newFlexType;
  lastUsedFlexidrop=newFlexType; // Remember choice
  
  // Update pipe drop symbol
  var dropSymbol=PIPE_DROPS.find(function(pd){return pd._toFixture===sprinklerTag;});
  if(dropSymbol)dropSymbol._flexidrop=newFlexType;
  
  var flexInfo=FLEXIDROP_DB[newFlexType];
  document.getElementById('cMode').textContent='✅ Changed '+sprinklerTag+' drop to '+(flexInfo?flexInfo.name:newFlexType);
  draw();
  
  // Refresh popup with animation
  setTimeout(function(){
    if(selPX&&selPX.tag===sprinklerTag)showFlexidropPopup(sprinkler);
  },100);
}

// Auto-show popup when sprinkler is selected
function checkAndShowFlexidropPopup(){
  if(selPX){
    var info=PLUMB_FIX[selPX.fxType];
    if(info&&info._isSprinkler){
      // Check if connected
      var hasConnection=PP.some(function(p){return p._isFireDrop&&p._connFixture===selPX.tag;});
      if(hasConnection){
        setTimeout(function(){
          if(selPX)showFlexidropPopup(selPX);
        },150); // Small delay for smooth UX
      }
    }
  }
}

// [Valves, fixtures, fittings, risers, flowArrows etc. all moved in Phase 2 above];
moveMode=false;moveStart=null;
var ct=0;
['ducts','items','texts','pipes','valves','fixtures','fittings','risers','flowArrows','pipeDrops','grease','lifting'].forEach(function(k){ct+=(moveTargets[k]?moveTargets[k].length:0);});
// ═══ AUTO-MEASUREMENT after sprinkler move ═══
var _autoMeasMsg='';
if(window._spkMoveDists&&window._spkMoveTarget&&window._spkMoveDists.length>0){
  var _amFx=PX.find(function(f){return f.id===window._spkMoveTarget.id;});
  if(_amFx){
    var _addedM=0;
    window._spkMoveDists.slice(0,2).forEach(function(sd){
      // Recalculate projection from actual final position
      var _epx=sd.px,_epy=sd.py;
      if(sd.type==='wall'&&AREAS){
        var _bestWd=Infinity;
        AREAS.forEach(function(area){
          if(!area.pts||area.pts.length<2)return;
          for(var _ai=0;_ai<area.pts.length;_ai++){
            var _aj=(_ai+1)%area.pts.length;
            var _wx1=area.pts[_ai].x,_wy1=area.pts[_ai].y,_wx2=area.pts[_aj].x,_wy2=area.pts[_aj].y;
            var _wlsq=(_wx2-_wx1)**2+(_wy2-_wy1)**2;if(_wlsq<1)return;
            var _wt=Math.max(0,Math.min(1,((_amFx.x-_wx1)*(_wx2-_wx1)+(_amFx.y-_wy1)*(_wy2-_wy1))/_wlsq));
            var _wpx=_wx1+_wt*(_wx2-_wx1),_wpy=_wy1+_wt*(_wy2-_wy1);
            var _wd=Math.sqrt((_amFx.x-_wpx)**2+(_amFx.y-_wpy)**2);
            if(_wd<_bestWd){_bestWd=_wd;_epx=_wpx;_epy=_wpy;}
          }
        });
      }
      MEAS.push({id:Date.now()+_addedM,start:{x:_amFx.x,y:_amFx.y},end:{x:_epx,y:_epy},
        _autoSpk:true,_spkTag:_amFx.tag});
      _addedM++;
    });
    if(_addedM>0)_autoMeasMsg=' + '+_addedM+' measurement(s) added';
  }
}
window._spkMoveDists=null;window._spkMoveTarget=null;window._spkMoveDelta=null;

// ═══ AUTO-CONNECT: If moved sprinkler is near fire pipe, auto-connect it! ═══
if(moveTargets&&moveTargets.fixtures&&moveTargets.fixtures.length>0){
  moveTargets.fixtures.forEach(function(movedFx){
    var fx=PX.find(function(f){return f.id===movedFx.id;});
    if(!fx)return;
    var fxInfo=PLUMB_FIX[fx.fxType];
    if(!fxInfo||!fxInfo._isSprinkler)return; // Only for sprinklers
    
    // Check if already connected
    var alreadyConnected=PP.some(function(p){return p._isFireDrop&&p._connFixture===fx.tag;});
    if(alreadyConnected)return; // Skip if already connected
    
    // Find nearby fire pipe (within 800px)
    var nearPipe=null,nearDist=800,nearPx=0,nearPy=0;
    PP.forEach(function(pipe){
      if(pipe.sys!=='FSB'&&pipe.sys!=='FSM')return;
      if(pipe._isFireDrop||pipe._autoBranch)return;
      var lsq=(pipe.end.x-pipe.start.x)**2+(pipe.end.y-pipe.start.y)**2;
      if(lsq<1)return;
      var t=((fx.x-pipe.start.x)*(pipe.end.x-pipe.start.x)+(fx.y-pipe.start.y)*(pipe.end.y-pipe.start.y))/lsq;
      t=Math.max(0.02,Math.min(0.98,t));
      var projX=pipe.start.x+t*(pipe.end.x-pipe.start.x);
      var projY=pipe.start.y+t*(pipe.end.y-pipe.start.y);
      var dist=Math.sqrt((fx.x-projX)**2+(fx.y-projY)**2);
      if(dist<nearDist){nearDist=dist;nearPipe=pipe;nearPx=projX;nearPy=projY;}
    });
    
    if(nearPipe){
      console.log('🔗 AUTO-CONNECT after move:',fx.tag,'→',nearPipe.tag,'(',Math.round(nearDist)+'px)');
      var dropType=lastUsedFlexidrop||'FD12';
      var dropTag=gPTag('FSD');
      var pipeElev=nearPipe.elev||3500;
      var sprkElev=fx.elev_mm||2700;
      var dropH=pipeElev-sprkElev;
      var needsHorizOffset=Math.abs(nearPx-fx.x)>10;
      
      // ★★★ FIX: Get actual sprinkler connection size from database ★★★
      var fxInfo=PLUMB_FIX[fx.fxType];
      var fxSpkType=fxInfo?fxInfo._sprinklerType:'SSP';
      var fxSpkDB=SPRINKLER_DB[fxSpkType];
      var _spkConnSize=fxSpkDB&&fxSpkDB.sizes&&fxSpkDB.sizes[0]?fxSpkDB.sizes[0].dn:15;
      var _dropPipeSize=_spkConnSize; // Match sprinkler connection
      var _needsReducer=false; // No reducer needed when sizes match
      
      // ★★★ FIX: Get proper connection point for sprinkler ★★★
      var fxConnPt = getSprinklerConnectionPoint(fx);
      
      if(needsHorizOffset){
        var horizTag=gPTag('FSB');
        PP.push({id:Date.now(),sys:'FSB',tag:horizTag,
          start:{x:nearPx,y:nearPy},end:{x:fx.x,y:nearPy},
          size:_dropPipeSize,material:'MS',slope:0,dir:'H',il_start:0,il_end:0,
          elev:pipeElev,_branchFrom:nearPipe.tag,_autoBranch:true});
        PP.push({id:Date.now()+1,sys:'FSD',tag:dropTag,
          start:{x:fx.x,y:nearPy},end:{x:fxConnPt.x,y:fxConnPt.y}, // ★ FIXED
          size:_dropPipeSize,material:'FLEX',slope:0,dir:'V',il_start:0,il_end:0,
          elev:pipeElev,_branchFrom:horizTag,_connFixture:fx.tag,
          _autoBranch:true,_isFireDrop:true,_flexidrop:dropType,_dropHeight:dropH,
          _reducerAtEnd:_needsReducer,_reducerFrom:_dropPipeSize,_reducerTo:_spkConnSize});
      }else{
        fx.x=nearPx; // Align sprinkler to pipe
        // Recalculate connection point after moving
        fxConnPt = getSprinklerConnectionPoint(fx);
        PP.push({id:Date.now(),sys:'FSD',tag:dropTag,
          start:{x:nearPx,y:nearPy},end:{x:fxConnPt.x,y:fxConnPt.y}, // ★ FIXED
          size:_dropPipeSize,material:'FLEX',slope:0,dir:'V',il_start:0,il_end:0,
          elev:pipeElev,_branchFrom:nearPipe.tag,_connFixture:fx.tag,
          _autoBranch:true,_isFireDrop:true,_flexidrop:dropType,_dropHeight:dropH,
          _reducerAtEnd:_needsReducer,_reducerFrom:_dropPipeSize,_reducerTo:_spkConnSize});
      }
      if(_needsReducer){
        PF.push({id:Date.now()+5,x:fxConnPt.x,y:fxConnPt.y,sys:'FSD',tp:'reducer', // ★ FIXED
          _angle:0,_fromSize:_dropPipeSize,_toSize:_spkConnSize,
          _auto:true,_forDrop:dropTag,_atFixture:fx.tag,tag:'RD-'+dropTag});
      }
      if(dropH>200){
        PIPE_DROPS.push({id:Date.now()+1,x:fxConnPt.x,y:fxConnPt.y, // ★ FIXED
          dir:dropH>0?'down':'up',height:Math.abs(dropH),sys:'FSD',
          _auto:true,_fromPipe:dropTag,_toFixture:fx.tag,_flexidrop:dropType});
      }
      _autoMeasMsg+=' | 🔗 Auto-connected '+fx.tag+' to '+nearPipe.tag;
    }
  });
}

// ★★★ REAL-TIME AUTO-SIZING: If any sprinklers were auto-connected, check sizing ★★★
if (_autoMeasMsg.includes('Auto-connected')) {
  triggerRealtimeAutoSize();
}

moveTargets=null;
if(!ct)ct=1;
document.getElementById('cMode').textContent='\u2714 Moved '+ct+' items'+_autoMeasMsg;
uSt();uSch();draw();return;
}}
// Duct cut tool click
if(typeof _ductCutMode!=='undefined'&&_ductCutMode&&typeof handleDuctCutClick==='function'){if(handleDuctCutClick(p.x,p.y))return;}
// Edit command clicks (align, trim, offset, mirror, etc.)
if(editCmd){handleCmd(p,e);return;}
// Space+left click = pan
if(spaceDown&&e.button===0){isPan=true;const rr=cv.getBoundingClientRect();panStart={x:e.clientX*cv.width/rr.width-panX,y:e.clientY*cv.height/rr.height-panY,rw:rr.width,rh:rr.height};cv.style.cursor='grabbing';return;}
if(scMode){const ms=oSnap(p.x,p.y,30);const sp=ms?{x:ms.x,y:ms.y,snapType:ms.type}:{...p};scPts.push(sp);handleScaleClick();return;}
// Handle pending endpoint placement (from double-click connect or continuation)
if(pendEndpoint&&pendEndpoint.start){
// DUCT SECOND+ CLICK: Place duct segment (same pattern as piping)
console.log('DUCT PLACE: pendEndpoint.w='+pendEndpoint.width+' h='+pendEndpoint.height+' bar='+JSON.stringify(getDuctBarSize()));
var dsn=snap(pendEndpoint.start.x,pendEndpoint.start.y,p.x,p.y);
pendEndpoint.end={x:dsn.x,y:dsn.y};
var dSegLen=Math.sqrt((dsn.x-pendEndpoint.start.x)**2+(dsn.y-pendEndpoint.start.y)**2);
if(dSegLen<8){pendEndpoint=null;pendD=null;
document.getElementById('cMode').textContent='Too short. Click to start duct.';draw();return;}

// AUTO-BEND: Check angle change from last placed duct
var lastDD=D.length>0?D[D.length-1]:null;
if(lastDD&&Math.sqrt((lastDD.end.x-pendEndpoint.start.x)**2+(lastDD.end.y-pendEndpoint.start.y)**2)<5){
var dPrevAng=Math.atan2(lastDD.end.y-lastDD.start.y,lastDD.end.x-lastDD.start.x);
var dNewAng=Math.atan2(dsn.y-pendEndpoint.start.y,dsn.x-pendEndpoint.start.x);
var dAngDiff=((dNewAng-dPrevAng)*180/Math.PI+540)%360-180;
var dAbsDiff=Math.abs(dAngDiff);
if(dAbsDiff>15&&dAbsDiff<170){
var dBendDeg=0;
if(dAbsDiff>=75&&dAbsDiff<=105)dBendDeg=90;
else if(dAbsDiff>=30&&dAbsDiff<=60)dBendDeg=45;
else if(dAbsDiff>=15&&dAbsDiff<=30)dBendDeg=30;
if(dBendDeg>0){
var dBendDir=dAngDiff>0?1:-1;
var elbowType=dBendDeg>=60?'elbow90':'elbow45';
IT.push({id:Date.now(),tp:elbowType,cat:'fit',elev:pendD.elev||3000,lb:dBendDeg+'° '+(dBendDir>0?'Left':'Right'),
tag:'FT-'+String(iCtr++).padStart(2,'0'),x:pendEndpoint.start.x,y:pendEndpoint.start.y,
w:Math.max(pendEndpoint.width||200,pendEndpoint.height||200),
h:Math.max(pendEndpoint.width||200,pendEndpoint.height||200),
col:COL[pendEndpoint.type]||'#2196F3',_angle:dPrevAng,_bendAngle:dBendDeg,_bendDir:dBendDir});
}}}

// AUTO-TAPER: Re-read ductBar size (user may have changed it) and compare with previous duct
var dBarNow=getDuctBarSize();
// Compare THIS duct size vs current bar size (user may have changed bar mid-draw)
var prevW=pendEndpoint.width||0,prevH=pendEndpoint.height||0,prevDia=pendEndpoint.dia||0;
var prevShape=pendEndpoint.shape||'Rectangular';
var newW=dBarNow.w||0,newH=dBarNow.h||0,newDia=dBarNow.dia||0,newShape=dBarNow.shape||'Rectangular';
var sizeChanged=false;
if(prevShape==='Round'&&newShape==='Round'){sizeChanged=(prevDia!==newDia);}
else if(prevShape==='Rectangular'&&newShape==='Rectangular'){sizeChanged=(prevW!==newW||prevH!==newH);}
else if(prevShape!==newShape){sizeChanged=true;}

if(sizeChanged){
console.log('TAPER: '+prevW+'x'+prevH+' -> '+newW+'x'+newH);
// Store taper info ON the duct segment itself
pendEndpoint._hasTaper=true;
pendEndpoint._taperPrevW=prevW;pendEndpoint._taperPrevH=prevH;pendEndpoint._taperPrevDia=prevDia;
pendEndpoint._taperNewW=newW;pendEndpoint._taperNewH=newH;pendEndpoint._taperNewDia=newDia;
pendEndpoint._taperPrevShape=prevShape;pendEndpoint._taperNewShape=newShape;
}

// Calculate length and set on duct
var finalLen=Math.sqrt((pendEndpoint.end.x-pendEndpoint.start.x)**2+(pendEndpoint.end.y-pendEndpoint.start.y)**2);
pendEndpoint.length=px2m(finalLen).toFixed(2);

// Enforce branch max height before pushing (25mm clearance each side)
if(pendEndpoint._branchFromDuct){
  var _mD=pendEndpoint._branchFromDuct;
  var _mH=_mD.height||_mD.dia||200;
  if(pendEndpoint.shape==='Rectangular'){
    var _maxH=Math.max(_mH-50,100);
    if(pendEndpoint.height>_maxH)pendEndpoint.height=_maxH;
  }else if(pendEndpoint.shape==='Round'){
    var _maxD=Math.max((_mD.dia||_mD.height)-50,100);
    if(pendEndpoint.dia>_maxD){pendEndpoint.dia=_maxD;pendEndpoint.width=_maxD;pendEndpoint.height=_maxD;}
  }else if(pendEndpoint.shape==='Oval'){
    var _maxOH=Math.max(_mH-50,100);
    if(pendEndpoint.height>_maxOH)pendEndpoint.height=_maxOH;
  }
}
// Push duct to array
svU();rcD(pendEndpoint);D.push(pendEndpoint);
// V9.25: AUTO-INSERT ASHRAE FITTING (Tee/Tap) when branch is taken from duct body
if(pendEndpoint._branchFromDuct){
  var _mainD=pendEndpoint._branchFromDuct;
  var _bPt=pendEndpoint._branchPt||pendEndpoint.start;
  var _mainAng=Math.atan2(_mainD.end.y-_mainD.start.y,_mainD.end.x-_mainD.start.x);
  var _branchAng=Math.atan2(pendEndpoint.end.y-pendEndpoint.start.y,pendEndpoint.end.x-pendEndpoint.start.x);
  // Determine fitting type based on main duct shape
  var _isRound=_mainD.shape==='Round';
  var _isOval=_mainD.shape==='Oval';
  // Check if this is a tee (main continues both sides) or tap (branch only)
  // By default use tap (branch takeoff); tee if both sides continue
  var _hasMainContinue=false;
  D.forEach(function(dd){
    if(dd.id===pendEndpoint.id||dd.id===_mainD.id)return;
    var dSt=Math.sqrt((dd.start.x-_bPt.x)**2+(dd.start.y-_bPt.y)**2);
    var dEn=Math.sqrt((dd.end.x-_bPt.x)**2+(dd.end.y-_bPt.y)**2);
    if(dSt<20/zm||dEn<20/zm)_hasMainContinue=true;
  });
  var _fitType=_hasMainContinue?(_isRound?'tee_rnd':_isOval?'tee_oval':'tee_rect'):(_isRound?'tap_rnd':_isOval?'tap_oval':'tap_str');
  var _fitDef=ITEM_DEFS[_fitType]||ITEM_DEFS['tap_str']||{};
  // Create the ASHRAE fitting at branch point
  var _fitTag='FT-'+String(iCtr++).padStart(2,'0');
  IT.push({
    id:Date.now()+900+Math.random()*100,
    tp:_fitType,itType:_fitType,
    cat:_fitDef.cat||'ashrae',
    elev:_mainD.elev||3000,
    lb:_fitDef.lb||'Branch Tap',
    tag:_fitTag,
    x:_bPt.x,y:_bPt.y,
    w:_mainD.width||400,h:_mainD.height||200,
    conn:pendEndpoint.width||200,
    cfm:0,
    col:_fitDef.col||COL[_mainD.type]||'#BF360C',
    _ashrae:_fitDef.ashrae||'SD5-1',
    _Co:_fitDef._Co||0.93,
    _Cb:_fitDef._Cb||0.13,
    _angle:_mainAng,
    _branchAngle:_branchAng,
    _mainDuctTag:_mainD.tag,
    _branchDuctTag:pendEndpoint.tag,
    _type:_fitDef._type||'Branch Takeoff',
    _note:'Auto-inserted V9.25'
  });
  console.log('V9.25: Auto-inserted '+_fitType+' ('+(_fitDef.ashrae||'')+') at branch from '+_mainD.tag+' → '+pendEndpoint.tag);
  delete pendEndpoint._branchFromDuct;
  delete pendEndpoint._branchPt;
}
lastDuctEnd={x:pendEndpoint.end.x,y:pendEndpoint.end.y};
lastDuctSize={w:pendEndpoint.width,h:pendEndpoint.height,shape:pendEndpoint.shape,dia:pendEndpoint.dia,elev:pendEndpoint.elev||3000};
delete pendEndpoint._connFrom;delete pendEndpoint._skipTaper;uSt();uSch();

// CONTINUE: New segment from endpoint (reads current ductBar size)
var placedEP=pendEndpoint;
contDuct=placedEP;
lastDuctType=placedEP.type;
lastDuctAhuSys=placedEP.ahuSys||'AHU-SA-1';
var nxtSz=getDuctBarSize();
var nxtMat=document.getElementById('dbMat')?document.getElementById('dbMat').value:placedEP.material;
var nxtIns=document.getElementById('dbIns')?document.getElementById('dbIns').value:placedEP.insulation;
var nxtAhu=document.getElementById('dbAhuSys')?document.getElementById('dbAhuSys').value:placedEP.ahuSys||'AHU-SA-1';
pendD={id:Date.now()+1,type:placedEP.type,tag:gTag(placedEP.type),ahuSys:nxtAhu,
start:{x:placedEP.end.x,y:placedEP.end.y},end:{x:placedEP.end.x,y:placedEP.end.y},
cfm:0,width:nxtSz.w,height:nxtSz.h,dia:nxtSz.dia,elev:nxtSz.elev||placedEP.elev||3000,connSize:0,
material:nxtMat,insulation:nxtIns,insulPos:'External',
shape:nxtSz.shape,segment:'Straight',
_connFrom:{w:placedEP.width,h:placedEP.height,shape:placedEP.shape,dia:placedEP.dia}};
pendEndpoint=pendD;
var csz5=dSzStr2(nxtSz.shape,nxtSz.w,nxtSz.h,nxtSz.dia);
document.getElementById('cMode').textContent='\u27A1 '+placedEP.type.toUpperCase()+' ('+csz5+') ['+nxtAhu+'] \u2014 Click next, R-click/ESC stop';
draw();return;
}

// ═══ PIPE CONNECT: Branch → Header connection mode ═══
if(tool.t==='pipeConnect'&&window._connectHeader){
  if(handlePipeConnectClick(p.x,p.y))return;
}
// PIPE DRAWING: Click-to-click pipe routing
pDbg('<span style="color:#ff0">PIPE HANDLER REACHED! pendPipe='+(pendPipe?'YES':'NO')+'</span>');
if(tool.t==='pipe'&&tool.s){
try{
var _ps=PIPE_SYS[tool.s];
if(pendPipe&&pendPipe.start){
// SECOND+ CLICK: Place pipe segment
pDbg('<span style="color:#0ff">PLACING PIPE at '+Math.round(p.x)+','+Math.round(p.y)+'</span>');
var sn2;
try{sn2=snap(pendPipe.start.x,pendPipe.start.y,p.x,p.y);}catch(snapErr){console.error('snap error:',snapErr);sn2={x:p.x,y:p.y};}
// Check if user clicked directly ON a pipe endpoint/body — snap only when very close (5px)
var _pipeEndSnap=snapToEnd(p.x,p.y,5);
if(_pipeEndSnap&&(_pipeEndSnap._pipeBodySnap||_pipeEndSnap._pipeSnap)){
sn2={x:_pipeEndSnap.x,y:_pipeEndSnap.y};
pendPipe._snapBranchTo=_pipeEndSnap._pipeTag;
if(_pipeEndSnap._pipeBodySnap)pendPipe._snapBodyTo=true;
}
pendPipe.end={x:sn2.x,y:sn2.y};
var pLen2=Math.sqrt((sn2.x-pendPipe.start.x)**2+(sn2.y-pendPipe.start.y)**2);
if(pLen2<8){pendPipe=null;closePipeBar();draw();return;}
// Auto-bend: check angle from previous connected pipe
// Works for BOTH continuous drawing (lastPP) AND extending from a stopped pipe (_snapEndFrom)
var lastPP=PP.length>0?PP[PP.length-1]:null;
var _elbowRefPipe=null;
// Priority 1: If first click snapped to a specific pipe endpoint, use THAT pipe for elbow
if(pendPipe._snapEndFrom){
  _elbowRefPipe=PP.find(function(op){return op.tag===pendPipe._snapEndFrom;});
}
// Priority 2: If not a body-snap (branch), check last placed pipe proximity
if(!_elbowRefPipe&&!pendPipe._snapBranchFrom&&lastPP&&Math.sqrt((lastPP.end.x-pendPipe.start.x)**2+(lastPP.end.y-pendPipe.start.y)**2)<5){
  _elbowRefPipe=lastPP;
}
if(_elbowRefPipe){
// Check which end of the ref pipe matches our start
var _matchEnd=Math.sqrt((_elbowRefPipe.end.x-pendPipe.start.x)**2+(_elbowRefPipe.end.y-pendPipe.start.y)**2)<8;
var _matchStart=Math.sqrt((_elbowRefPipe.start.x-pendPipe.start.x)**2+(_elbowRefPipe.start.y-pendPipe.start.y)**2)<8;
if(_matchEnd||_matchStart){
var pAng;
if(_matchEnd){
  pAng=Math.atan2(_elbowRefPipe.end.y-_elbowRefPipe.start.y,_elbowRefPipe.end.x-_elbowRefPipe.start.x);
} else {
  pAng=Math.atan2(_elbowRefPipe.start.y-_elbowRefPipe.end.y,_elbowRefPipe.start.x-_elbowRefPipe.end.x);
}
var nAng=Math.atan2(sn2.y-pendPipe.start.y,sn2.x-pendPipe.start.x);
var aD=((nAng-pAng)*180/Math.PI+540)%360-180;
if(Math.abs(aD)>15&&Math.abs(aD)<170){
var bD=Math.abs(aD)>=60?90:45;
PF.push({id:Date.now(),tp:bD>=60?'elbow90':'elbow45',sys:pendPipe.sys,size:pendPipe.size,
x:pendPipe.start.x,y:pendPipe.start.y,_angle:pAng,lb:bD+'°',tag:'PF-'+String(pipeFitCounter++).padStart(2,'0')});
}}}
// Auto-reducer on size change — place at END junction where size transitions
var bSz=getPipeBarSize();
if(bSz!==pendPipe.size){
var _pipeDir=Math.atan2(sn2.y-pendPipe.start.y,sn2.x-pendPipe.start.x);
// Place reducer offset BACK from end point (the junction between old→new pipe)
var _rdOff=20;
var _rdX=sn2.x-Math.cos(_pipeDir)*_rdOff;
var _rdY=sn2.y-Math.sin(_pipeDir)*_rdOff;
// Reducer shape: big(-r)=left, small(+r)=right. At pipeDir angle, left=backward=old pipe side
// For reducing (old>new): big=old=backward → correct at pipeDir
// For expanding (old<new): big should face forward → flip by π
var _rdAng=_pipeDir;
if(bSz>pendPipe.size)_rdAng+=Math.PI;
PF.push({id:Date.now()-1,tp:'reducer',sys:pendPipe.sys,size:Math.max(pendPipe.size,bSz),
x:_rdX,y:_rdY,_angle:_rdAng,
lb:pendPipe.size+'→'+bSz,tag:'PF-'+String(pipeFitCounter++).padStart(2,'0'),
_fromSize:pendPipe.size,_toSize:bSz});
// NOTE: Do NOT change pendPipe.size — old pipe keeps its original size
// The NEXT continuation pipe will pick up the new size from getPipeBarSize()
}
// Slope IL calc (only for waste/soil/drain systems)
var _slopeSys=['WST','SOL','DRN','RWP'];
if(pendPipe.slope>0&&_slopeSys.indexOf(pendPipe.sys)>=0){
var _pL3=px2m(pLen2);
pendPipe.il_end=parseFloat((pendPipe.il_start-(_pL3/pendPipe.slope)).toFixed(3));
}else{pendPipe.il_end=pendPipe.il_start;pendPipe.slope=0;}
if(document.getElementById('pbIL'))document.getElementById('pbIL').value=(pendPipe.il_end||0).toFixed(2);
// Place pipe
svU();PP.push(pendPipe);
// AUTO-CONNECT: Only create Tee/Cross if pipe was DELIBERATELY snapped to another pipe via snapToEnd
// (indicated by _pipeBodySnap or _pipeSnap flags set during click)
var _placed=pendPipe;
if(_placed._snapBranchFrom){
// START was snapped to a pipe body — create Tee fitting
var _sbOp=PP.find(function(op){return op.tag===_placed._snapBranchFrom&&op!==_placed;});
if(_sbOp){
var _sbAng=Math.atan2(_sbOp.end.y-_sbOp.start.y,_sbOp.end.x-_sbOp.start.x);
var _existTee=null;
PF.forEach(function(ef){if(ef.tp==='tee'&&Math.sqrt((ef.x-_placed.start.x)**2+(ef.y-_placed.start.y)**2)<8)_existTee=ef;});
if(_existTee){_existTee.tp='cross';_existTee.lb='Cross';}
else{PF.push({id:Date.now()+Math.random()*1000,tp:'tee',sys:_placed.sys,size:_placed.size||_sbOp.size,
  x:_placed.start.x,y:_placed.start.y,_angle:_sbAng,lb:'Tee',tag:'PF-'+String(pipeFitCounter++).padStart(2,'0')});}
}
}
if(_placed._snapBranchTo){
// END was snapped to a pipe body — create Tee fitting
var _seOp=PP.find(function(op){return op.tag===_placed._snapBranchTo&&op!==_placed;});
if(_seOp){
var _seAng=Math.atan2(_seOp.end.y-_seOp.start.y,_seOp.end.x-_seOp.start.x);
var _existTee2=null;
PF.forEach(function(ef){if(ef.tp==='tee'&&Math.sqrt((ef.x-_placed.end.x)**2+(ef.y-_placed.end.y)**2)<8)_existTee2=ef;});
if(_existTee2){_existTee2.tp='cross';_existTee2.lb='Cross';}
else{PF.push({id:Date.now()+Math.random()*2000,tp:'tee',sys:_placed.sys,size:_placed.size||_seOp.size,
  x:_placed.end.x,y:_placed.end.y,_angle:_seAng,lb:'Tee',tag:'PF-'+String(pipeFitCounter++).padStart(2,'0')});}
}
}

// AUTO-CONNECT PIPE TO FIXTURES: Check if pipe end is near any fixture connector
var _placedPipe=pendPipe;
PX.forEach(function(fx){
var fxInfo=PLUMB_FIX[fx.fxType];
if(!fxInfo||!fxInfo.connectors)return;
// SKIP sprinklers from auto-connect — ALL types. Use select→click pipe workflow only.
if(fxInfo._isSprinkler)return;
fxInfo.connectors.forEach(function(conn){
if(conn.type!==_placedPipe.sys)return;
// Calculate connector world position relative to fixture
var d=Math.sqrt((_placedPipe.end.x-fx.x)**2+(_placedPipe.end.y-fx.y)**2);
if(d<30){ // Within 30px of fixture center
// Snap pipe end to fixture position
_placedPipe.end.x=fx.x;_placedPipe.end.y=fx.y;
_placedPipe._connFixture=fx.tag;
// Auto pipe drop/rise if elevation differs
var pipeElev=_placedPipe.elev||3000;
var connElev=conn.elev||fxInfo.elev_mm||0;
var elevDiff=pipeElev-connElev;
if(Math.abs(elevDiff)>200){
PIPE_DROPS.push({id:Date.now()+Math.random()*1000,x:fx.x,y:fx.y,
dir:elevDiff>0?'down':'up',height:Math.abs(elevDiff),sys:_placedPipe.sys,
_auto:true,_fromPipe:_placedPipe.tag,_toFixture:fx.tag});
}
}
// Also check pipe START near fixture
var dS=Math.sqrt((_placedPipe.start.x-fx.x)**2+(_placedPipe.start.y-fx.y)**2);
if(dS<30){
_placedPipe.start.x=fx.x;_placedPipe.start.y=fx.y;
_placedPipe._connFixtureStart=fx.tag;
var pipeElevS=_placedPipe.elev||3000;
var connElevS=conn.elev||fxInfo.elev_mm||0;
var elevDiffS=pipeElevS-connElevS;
if(Math.abs(elevDiffS)>200){
PIPE_DROPS.push({id:Date.now()+Math.random()*2000,x:fx.x,y:fx.y,
dir:elevDiffS>0?'down':'up',height:Math.abs(elevDiffS),sys:_placedPipe.sys,
_auto:true,_fromPipe:_placedPipe.tag,_toFixture:fx.tag});
}
}
});
});
// Continue: new segment from end point
var ns=getPipeBarSize(),nm=getPipeBarMat();
var nSlope=_slopeSys.indexOf(tool.s)>=0?getPipeSlope():0;
var nDir=getPipeDir(),nIL=parseFloat(document.getElementById('pbIL')?.value)||0;
var _newPipeElev=parseInt(document.getElementById('pbElev').value)||PIPE_SYS[tool.s]?.runH||3000;
var _prevPipeElev=_placed.elev||3000;
// ═══ INLINE ELEVATION CHANGE: Auto-detect elevation change at junction ═══
if(Math.abs(_newPipeElev-_prevPipeElev)>=50){
  addElevMarker(sn2.x,sn2.y,_prevPipeElev,_newPipeElev,'pipe',
    (PIPE_SYS[tool.s]||{}).col||'#333',_placed.tag||'','Ø'+ns);
  // Add vertical bend fitting at this point
  PF.push({id:Date.now()+Math.random()*500,tp:'elbow90',sys:tool.s,size:ns,
    x:sn2.x,y:sn2.y,_angle:0,lb:'90° V-Bend',tag:'PF-'+String(pipeFitCounter++).padStart(2,'0'),
    _vertBend:true,_fromElev:_prevPipeElev,_toElev:_newPipeElev});
}
pendPipe={id:Date.now()+1,sys:tool.s,tag:gPTag(tool.s),
start:{x:sn2.x,y:sn2.y},end:{x:sn2.x,y:sn2.y},
size:ns,material:nm,slope:nSlope,dir:nDir,il_start:nIL,il_end:0,
elev:_newPipeElev};
document.getElementById('cMode').textContent='➡ Ø'+ns+' '+_ps.abbr+' — Click next, R-click/ESC stop';
draw();return;
}else{
// FIRST CLICK: Start new pipe — SNAP TO EXISTING PIPE ENDPOINTS for extension
pDbg('<span style="color:#0f0">PIPE FIRST CLICK - STARTING at '+Math.round(p.x)+','+Math.round(p.y)+'</span>');
var sp2={x:p.x,y:p.y};
var _firstSnapFrom=null;
// Check if click is near an existing pipe endpoint (within 12px) — enable extension
var _firstSnap=snapToEnd(p.x,p.y,12);
if(_firstSnap&&(_firstSnap._pipeSnap||_firstSnap._pipeBodySnap)){
  sp2={x:_firstSnap.x,y:_firstSnap.y};
  _firstSnapFrom=_firstSnap._pipeTag||null;
  pDbg('<span style="color:#0f0">FIRST CLICK SNAPPED to pipe '+(_firstSnap._pipeTag||'?')+' at '+Math.round(sp2.x)+','+Math.round(sp2.y)+(_firstSnap._pipeBodySnap?' (BODY)':' (ENDPOINT)')+'</span>');
}
var sz2=getPipeBarSize(),mt2=getPipeBarMat();
var _slopeSys2=['WST','SOL','DRN','RWP'];
var sl2=_slopeSys2.indexOf(tool.s)>=0?getPipeSlope():0;
pendPipe={id:Date.now(),sys:tool.s,tag:gPTag(tool.s),
start:{x:sp2.x,y:sp2.y},end:{x:sp2.x,y:sp2.y},
size:sz2,material:mt2,slope:sl2,dir:getPipeDir(),il_start:getPipeIL(),il_end:0,
elev:parseInt(document.getElementById('pbElev').value)||PIPE_SYS[tool.s]?.runH||3000};
// Track snap-from for auto-fitting (elbow/tee) when pipe is placed
if(_firstSnapFrom){
  pendPipe._snapBranchFrom=_firstSnap._pipeBodySnap?_firstSnapFrom:null;
  pendPipe._snapEndFrom=_firstSnap._pipeSnap?_firstSnapFrom:null;
  // Inherit elevation from connected pipe
  if(_firstSnap._pipeElev)pendPipe.elev=_firstSnap._pipeElev;
}
var _snapNote=_firstSnapFrom?' [Connected to '+_firstSnapFrom+']':'';
document.getElementById('cMode').textContent='\u27A1 \u00D8'+sz2+' '+_ps.abbr+_snapNote+' \u2014 Click next, R-click/ESC stop';
draw();return;
}
}catch(ex){pDbg('<span style="color:red">PIPE ERROR: '+ex.message+'</span>');console.error('PIPE ERROR:',ex);pendPipe=null;}
return;
}
// EQUIPMENT PLACEMENT (Grease Trap / Lifting Station)
if(tool.t==='equip'){
if(tool.s==='GT'&&tool.eq){
EQ_GT.push({id:Date.now(),gtType:tool.eq,tag:'GT-'+String(pipeFixCounter++).padStart(2,'0'),x:p.x,y:p.y,_angle:0});
svU();draw();document.getElementById('cMode').textContent='Click to place another (ESC stop)';return;
}
if(tool.s==='LS'&&tool.eq){
EQ_LS.push({id:Date.now(),lsType:tool.eq,tag:'LS-'+String(pipeFixCounter++).padStart(2,'0'),x:p.x,y:p.y,_angle:0});
svU();draw();document.getElementById('cMode').textContent='Click to place another (ESC stop)';return;
}
}
// ZOOM WINDOW MODE
if(window._zoomWindowMode){if(handleZoomWindow(p))return;}
if(typeof handleGasVesdaClick==='function'&&handleGasVesdaClick(p.x,p.y))return;
if(typeof handleFASCoverageClick==='function'&&handleFASCoverageClick(p.x,p.y))return;
// VALVE PLACEMENT
// Fire sequential connect
if(fireConnectMode&&fireConnectMode.connType){
if(handleFireConnectClick(p.x,p.y))return;
}
// ═══ SPRINKLER SELECT → CLICK PIPE TO CONNECT (Manual Override Supported) ═══
// When sprinkler(s) are selected, clicking a fire pipe connects them to THAT specific pipe
// Manual click always overrides — user chooses which header/branch to connect to
if(_spkManualConnectMode()&&tool.t!=='pipe'&&!pendPipe){
  // Find the fire pipe the user ACTUALLY clicked on (not just nearest)
  // Search all fire pipes, find closest to click point, prefer pipe body over endpoint
  var _scPipe=null,_scBestD=100;
  PP.forEach(function(cp){
    if(!PIPE_SYS[cp.sys]||!PIPE_SYS[cp.sys].isFire)return;
    if(cp.sys==='FSD')return; // Never connect to drop pipes
    var lsq=(cp.end.x-cp.start.x)**2+(cp.end.y-cp.start.y)**2;if(lsq<1)return;
    var t3=Math.max(0,Math.min(1,((p.x-cp.start.x)*(cp.end.x-cp.start.x)+(p.y-cp.start.y)*(cp.end.y-cp.start.y))/lsq));
    var px3=cp.start.x+t3*(cp.end.x-cp.start.x),py3=cp.start.y+t3*(cp.end.y-cp.start.y);
    var d3=Math.sqrt((p.x-px3)**2+(p.y-py3)**2);
    if(d3<_scBestD){_scBestD=d3;_scPipe={pipe:cp,t:t3,px:px3,py:py3,dist:d3};}
  });
  if(_scPipe){
    _executeSpkClickConnect(_scPipe);
    return;
  } else {
    document.getElementById('cMode').textContent='⚠ No fire pipe found near click. Click closer to a header/branch pipe.';
  }
}
if(tool.t==='fireValve'&&tool.s){
var fvd=FIRE_VALVE_DB[tool.s];
if(fvd){
var fvSize=fvd.sizes[Math.floor(fvd.sizes.length/2)]; // Default middle size
var fv={id:Date.now(),x:p.x,y:p.y,vType:tool.s,size:fvSize,_angle:0,
sys:'FSM',tag:'FV-'+String(pipeCounter++).padStart(2,'0'),
_fireValve:true,elev:3500,
_name:fvd.name,_abbr:fvd.abbr};
PV.push(fv);
// Auto-connect to nearest fire pipe
var nearPipe=findNearestPipe(p.x,p.y,80);
if(nearPipe&&(nearPipe.pipe.sys==='FSM'||nearPipe.pipe.sys==='FSB'||nearPipe.pipe.sys==='FHM')){
fv.x=nearPipe.px;fv.y=nearPipe.py;
fv.sys=nearPipe.pipe.sys;
fv.elev=nearPipe.pipe.elev||3500;
fv._connPipe=nearPipe.pipe.tag;
}
svU();uSt();draw();
document.getElementById('cMode').textContent='Placed '+fvd.name+' ('+fvd.abbr+') Ø'+fvSize+'mm — Click another, ESC stop';
return;
}
}
if(tool.t==='valve'&&tool.s){
var vInfo=VALVE_DB[tool.s];
if(vInfo){
var vx=p.x,vy=p.y,vAngle=0,vOnPipe=null,vSize=vInfo.sizes[0],vElev=0,vSys='';
// ═══ AUTO-SNAP valve to nearest pipe ═══
var nearP=findNearestPipe(p.x,p.y,60);
if(nearP&&nearP.pipe){
// Snap to projected point on pipe
vx=nearP.px;vy=nearP.py;
// Calculate pipe angle for valve rotation
var pdx=nearP.pipe.end.x-nearP.pipe.start.x;
var pdy=nearP.pipe.end.y-nearP.pipe.start.y;
vAngle=Math.atan2(pdy,pdx);
vOnPipe=nearP.pipe.tag;
vElev=nearP.pipe.elev||0;
vSys=nearP.pipe.sys||'';
// Auto-match valve size to pipe size
var pipeSz=parseInt(nearP.pipe.size)||0;
if(pipeSz>0&&vInfo.sizes.indexOf(pipeSz)>=0){vSize=pipeSz;}
else if(pipeSz>0){
// Find closest available size
var bestSzDiff=9999,bestSz=vSize;
vInfo.sizes.forEach(function(s){if(Math.abs(s-pipeSz)<bestSzDiff){bestSzDiff=Math.abs(s-pipeSz);bestSz=s;}});
vSize=bestSz;
}
}
var _newValve={id:Date.now(),vType:tool.s,size:vSize,
tag:vInfo.abbr+'-'+String(valveCounter++).padStart(2,'0'),
x:vx,y:vy,_angle:vAngle,_onPipe:vOnPipe,_elev:vElev,_sys:vSys};
if(typeof _enrichValveOnPlace==='function')_enrichValveOnPlace(_newValve);
PV.push(_newValve);
svU();draw();
var snapMsg=vOnPipe?' → snapped to '+vOnPipe+' Ø'+vSize:'';
document.getElementById('cMode').textContent='Click to place another '+vInfo.name+' Ø'+vSize+snapMsg+' (ESC stop)';
return;
}
}
// FLOW ARROW placement
if(tool.t==='flowArrow'){
var nearPipe=findNearestPipe(p.x,p.y,20);
if(nearPipe){
var ang=Math.atan2(nearPipe.pipe.end.y-nearPipe.pipe.start.y,nearPipe.pipe.end.x-nearPipe.pipe.start.x);
FLOW_ARROWS.push({id:Date.now(),x:nearPipe.px,y:nearPipe.py,angle:ang,sys:nearPipe.pipe.sys,pipeTag:nearPipe.pipe.tag});
svU();draw();
document.getElementById('cMode').textContent='➤ Arrow placed on '+nearPipe.pipe.tag+' — Click for another, ESC stop';
}else{
document.getElementById('cMode').textContent='➤ No pipe nearby — Click closer to a pipe';
}
return;
}
// PIPE DROP/RISE placement
if(tool.t==='pipeDrop'&&window._pendDrop){
PIPE_DROPS.push({id:Date.now(),x:p.x,y:p.y,dir:window._pendDrop.dir,height:window._pendDrop.height,sys:window._pendDrop.sys});
svU();draw();
document.getElementById('cMode').textContent=(window._pendDrop.dir==='down'?'⤓':'⤒')+' Placed — Click for another, ESC stop';
return;
}
// RISER PLACEMENT
if(tool.t==='riser'&&pendRiser){
svU();
RISERS.push({id:Date.now(),name:pendRiser.name,floor:pendRiser.floor,
pipes:pendRiser.pipes,x:p.x,y:p.y});
uSt();draw();
document.getElementById('cMode').textContent='Riser "'+pendRiser.name+'" placed — Click for another or ESC';
return;
}
// ═══ REVIT-STYLE CONTINUOUS COPY ═══
// ═══ CIRCUIT EDITOR: ADD SOCKET MODE ═══
if(tool.t==='ceAddSocket'){
var clickedSk=null;
EL_SOCKETS.forEach(function(sk){
var si=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType];
var hr=si?Math.max((si.plan?.w||16)/zm,(si.plan?.h||16)/zm)*0.6:22;
if(Math.sqrt((p.x-sk.x)**2+(p.y-sk.y)**2)<Math.max(hr,22))clickedSk=sk;
});
if(clickedSk){
var ckt=EL_CIRCUITS.find(function(c){return c.id===tool.cktId;});
if(ckt){
if(ckt.sockets.indexOf(clickedSk.id)>=0){
document.getElementById('cMode').textContent='\u26A0 '+clickedSk.tag+' already in this circuit!';
return;
}
svU();
var info=SOCKET_DB[clickedSk.skType]||LIGHT_DB[clickedSk.skType];
ckt.sockets.push(clickedSk.id);
ckt.totalWatts+=(clickedSk.watts||(info?.watts)||100);
clickedSk._circuit=ckt.loopTag;clickedSk._phase=ckt.phase;clickedSk._dbTag=ckt.dbTag;
window._ceAddCount=(window._ceAddCount||0)+1;
draw();
document.getElementById('cMode').textContent='\u2714 Added '+clickedSk.tag+' to '+ckt.loopTag+' (#'+window._ceAddCount+') | '+ckt.totalWatts+'W | Click=more | ESC=Done';
}
}else{
document.getElementById('cMode').textContent='\u26A0 No socket at click position. Click on a socket to add it.';
}
return;
}
// ═══ REVIT-STYLE CONTINUOUS COPY ═══
if(tool.t==='revitCopy'&&tool.source){
svU();
var src=tool.source;var srcType=tool.sourceType;
if(srcType==='socket'){
var info=SOCKET_DB[src.skType]||LIGHT_DB[src.skType];
var sysKey=info?.sys==='MULTI'?'UPS':(info?.sys||'UPS');
var newSk={id:Date.now()+(Math.random()*999|0),skType:src.skType,x:p.x,y:p.y,
tag:ELEC_SYS[sysKey].dbPrefix.substring(0,3)+'-'+String(elIdCounter++).padStart(3,'0'),
watts:src.watts,ratedWatts:src.ratedWatts||info?.watts,sys:src.sys,_angle:src._angle||0,
_circuit:null,_phase:null,_dbTag:null,
elev_mm:src.elev_mm||300,_pf:src._pf||0.85,_voltage:src._voltage||230,_poles:src._poles||1};
EL_SOCKETS.push(newSk);
if(typeof _autoAssignCopiedSocket==='function')_autoAssignCopiedSocket(newSk,src);
if(typeof _reNumberSockets==='function')_reNumberSockets();
tool.copyCount=(tool.copyCount||0)+1;
draw();
document.getElementById('cMode').textContent='\u{1F4CB} Copy #'+tool.copyCount+': '+(info?.name||'')+' \u2192 '+newSk.tag+(newSk._circuit?' ['+newSk._circuit+']':'')+' | Click=more | ESC=Stop';
}else if(srcType==='db'){
var dbInfo=DB_DB[src.dbType]||{};
var sys=src.sys||'UPS';
var sysInfo=ELEC_SYS[sys]||{};
var dbCount=EL_DBS.filter(function(d){return d.sys===sys;}).length+1;
var tag=sysInfo.dbPrefix+(dbCount>1?dbCount:'');
var db={id:Date.now()+(Math.random()*999|0),dbType:src.dbType,x:p.x,y:p.y,tag:tag,name:dbInfo.name,sys:sys,
incomer:src.incomer,_angle:0,elev_mm:src.elev_mm||2400,
_designation:src._designation||sysInfo.dbPrefix.replace(/-$/,''),_supplyFrom:src._supplyFrom||'Floor Panel',
_floorPanel:src._floorPanel||'FP-01',_level:src._level||'GROUND FLOOR',
_demandFactor:src._demandFactor||1.0,_location:src._location||'',_host:src._host||'',
circuits:[],ways:dbInfo.ways};
EL_DBS.push(db);
tool.copyCount=(tool.copyCount||0)+1;
draw();
document.getElementById('cMode').textContent='\u{1F4CB} Copy #'+tool.copyCount+': '+tag+' ('+dbInfo.name+') | Click=more | ESC=Stop';
}else if(srcType==='lv'){
var lvInfo=LV_DEVICE_DB[src.devType]||{name:src.devType};
var newLv={id:Date.now()+(Math.random()*999|0),devType:src.devType,x:p.x,y:p.y,
tag:'LV-'+String(lvIdCounter++).padStart(3,'0'),sys:src.sys||'FAS',_angle:src._angle||0,
elev_mm:src.elev_mm||2400};
LV_DEVICES.push(newLv);
tool.copyCount=(tool.copyCount||0)+1;
draw();
document.getElementById('cMode').textContent='\u{1F4CB} Copy #'+tool.copyCount+': '+lvInfo.name+' \u2192 '+newLv.tag+' | Click=more | ESC=Stop';
}
return;
}
// ═══ CIRCUIT SOCKET EDIT MODE — add socket to circuit by clicking ═══
if(_cktEditMode&&_cktEditMode.adding){
var hitSk=null;
EL_SOCKETS.forEach(function(sk){
var si=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType];
var hr=si?Math.max((si.plan?.w||16)/zm,(si.plan?.h||16)/zm)*0.6:22;
if(Math.sqrt((p.x-sk.x)**2+(p.y-sk.y)**2)<Math.max(hr,22))hitSk=sk;
});
if(hitSk){
svU();
var ckt=EL_CIRCUITS.find(function(c){return c.id===_cktEditMode.cktId;});
if(ckt){
if(hitSk._circuit){document.getElementById('cMode').textContent='\u26A0 '+hitSk.tag+' already in circuit '+hitSk._circuit+' \u2014 click another';return;}
ckt.sockets.push(hitSk.id);
hitSk._circuit=ckt.loopTag;hitSk._phase=ckt.phase;hitSk._dbTag=ckt.dbTag;
ckt.totalWatts=(ckt.totalWatts||0)+(hitSk.watts||0);
draw();
var el=document.getElementById('cktSockList');if(el)el.innerHTML=_buildCktSockList(ckt);
document.getElementById('cMode').textContent='\u2795 Added '+hitSk.tag+' ('+hitSk.watts+'W) to '+ckt.loopTag+' | Total: '+ckt.totalWatts+'W | Click more or ESC';
}
return;
}
}
// ═══ M-COPY MODE: Click to place copies ═══
if(_mCopyMode&&typeof _mCopyHandleClick==='function'){
if(_mCopyHandleClick(p))return;
}
// ═══ GROUP COPY MODE: Click base point then place copies ═══
if(_grpCopyMode&&typeof _grpCopyHandleClick==='function'){
if(_grpCopyHandleClick(p))return;
}
// ═══ CIRCUIT CREATION: MULTI-SELECT MODE ═══
if(_circuitSelectMode){
if(handleCircuitSocketClick(p.x,p.y))return;
}
// ═══ ELECTRICAL ELEMENT PLACEMENT ═══
if(tool.t&&(tool.t==='ceAddSocket'||tool.t==='revitCopy'||tool.t==='moveDB'||tool.t.startsWith('elec_')||tool.t==='place_ups'||tool.t==='lv_device'||tool.t==='moveLVDevice'||tool.t==='moveElSocket'||tool.t==='copyElSocket'||tool.t==='annotate'||tool.t==='del_annot'||tool.t==='moveNorth'||tool.t==='ctray_junction'||tool.t==='trunk_junction'||tool.t==='moveRWCT'||tool.t==='moveJBox'||rwDrawMode)){
console.log('[ELEC] Routing guard HIT. tool.t='+tool.t+' tool.s='+tool.s+' placeQty='+(tool.placeQty||'?'));
try{var _elecResult=handleElecClick(p);console.log('[ELEC] handleElecClick returned:',_elecResult,'tool after:',tool.t,tool.s);if(_elecResult)return;}catch(elecErr){console.error('[ELEC] handleElecClick THREW:',elecErr);document.getElementById('cMode').textContent='\u26A0 Error: '+elecErr.message+' — try again';return;}
}
// ═══ VRF EQUIPMENT PLACEMENT ═══
if(tool.t==='vrf_place'&&typeof handleVrfClick==='function'){
  if(handleVrfClick(p))return;
}
// ★ FREEHAND FC DRAWING — mousedown starts capture
if(archDrawMode==='fc_freehand'){
  window._fcFreehandPts=[{x:p.x,y:p.y}];window._fcFreehandActive=true;
  document.getElementById('cMode').textContent='▦ FC FREEHAND: Drawing... release mouse to finish';
  return;
}
// ═══ ARCHITECTURE CLICK HANDLER ═══
if((archDrawMode||archModifyMode)&&typeof handleArchClick==='function'){
  if(handleArchClick(p))return;
}
// FIXTURE PLACEMENT with auto-connect (BRANCH from pipe body)
if(tool.t==='fixture'&&tool.s){
var fxInfo=PLUMB_FIX[tool.s];
if(fxInfo){
var fxVariant=tool.variant||fxInfo.variants[0];
var placeX=p.x,placeY=p.y;
// Apply alignment snap if active
if(window._alignSnapX!==undefined)placeX=window._alignSnapX;
if(window._alignSnapY!==undefined)placeY=window._alignSnapY;
// Apply pipe/duct centerline snap if active (overrides alignment snap)
if(window._pipeSnapX!==undefined&&window._pipeSnapY!==undefined){placeX=window._pipeSnapX;placeY=window._pipeSnapY;}
if(window._ductSnapX!==undefined&&window._ductSnapY!==undefined){placeX=window._ductSnapX;placeY=window._ductSnapY;}
var autoConns=[];
var autoBranches=[]; // Branch pipes to create
var branchSearchDist=50; // Search radius for nearby pipes (px) - reduced for precision
var endpointSnapDist=25; // Snap to endpoint if very close

// Fixture plan half-dims in px (for connector offset)
var fxPW=(fxInfo.plan?fxInfo.plan.w:30)/2;
var fxPH=(fxInfo.plan?fxInfo.plan.h:30)/2;

// Apply variant-specific data
var fxExtraData={};
if(tool.s==='SH'&&fxInfo._variantData&&fxInfo._variantData[fxVariant]){
var vd=fxInfo._variantData[fxVariant];
fxExtraData={_flow:vd.flow,_pressure:vd.pressure,_variantFU:vd.fu,_pipeSize:vd.size};
}

// ═══ SMART AUTO-CONNECT: Search for nearest pipe of EACH connector system ═══
// SKIP auto-connect for FIRE SPRINKLERS — sprinklers are placed independently
// and connected later via 🔗Conn button or right-click connect
if(fxInfo.connectors && !fxInfo._isSprinkler){
var connSystems={}; // Track which systems we've found
fxInfo.connectors.forEach(function(conn){
if(connSystems[conn.type])return; // Already found for this system
var bestPipe=null,bestDist=branchSearchDist,bestPx=0,bestPy=0,bestT=0;
var bestEndpoint=null; // Check endpoints first (priority)

PP.forEach(function(pipe){
if(pipe.sys!==conn.type)return;
// 1. Check pipe endpoints (highest priority - direct connection)
var dEnd=Math.sqrt((p.x-pipe.end.x)**2+(p.y-pipe.end.y)**2);
var dStart=Math.sqrt((p.x-pipe.start.x)**2+(p.y-pipe.start.y)**2);
if(dEnd<endpointSnapDist&&dEnd<bestDist){
bestDist=dEnd;bestPipe=pipe;bestPx=pipe.end.x;bestPy=pipe.end.y;bestT=1;bestEndpoint='end';
}
if(dStart<endpointSnapDist&&dStart<bestDist){
bestDist=dStart;bestPipe=pipe;bestPx=pipe.start.x;bestPy=pipe.start.y;bestT=0;bestEndpoint='start';
}
// 2. Check pipe body (perpendicular projection - for T-branch)
var lsq=(pipe.end.x-pipe.start.x)**2+(pipe.end.y-pipe.start.y)**2;
if(lsq<1)return;
var t=Math.max(0,Math.min(1,((p.x-pipe.start.x)*(pipe.end.x-pipe.start.x)+(p.y-pipe.start.y)*(pipe.end.y-pipe.start.y))/lsq));
var projX=pipe.start.x+t*(pipe.end.x-pipe.start.x);
var projY=pipe.start.y+t*(pipe.end.y-pipe.start.y);
var dProj=Math.sqrt((p.x-projX)**2+(p.y-projY)**2);
if(dProj<bestDist&&!bestEndpoint){
bestDist=dProj;bestPipe=pipe;bestPx=projX;bestPy=projY;bestT=t;bestEndpoint=null;
}
});

if(bestPipe){
connSystems[conn.type]=true;
// Calculate connector world position (offset from fixture center)
var connOffX=0,connOffY=0;
switch(conn.pos){
case 'left':connOffX=-fxPW-6;connOffY=0;break;
case 'right':connOffX=fxPW+6;connOffY=0;break;
case 'top':case 'back':connOffX=0;connOffY=-fxPH-6;break;
case 'bottom':connOffX=0;connOffY=fxPH+6;break;
default:connOffX=0;connOffY=fxPH+6;
}
var connWorldX=placeX+connOffX;
var connWorldY=placeY+connOffY;

autoConns.push({pipe:bestPipe.tag,sys:conn.type,
px:bestPx,py:bestPy,endpoint:bestEndpoint,
connSize:conn.size,connElev:conn.elev||fxInfo.elev_mm||0,
connOffX:connOffX,connOffY:connOffY});

// CREATE BRANCH PIPE from main pipe body/end to connector stub
autoBranches.push({
sys:conn.type,
startX:bestPx,startY:bestPy, // Point on main pipe
endX:connWorldX,endY:connWorldY, // Connector position on fixture
size:conn.size,
mainPipe:bestPipe,
mainPipeElev:bestPipe.elev||3000,
connElev:conn.elev||fxInfo.elev_mm||0,
isEndpoint:!!bestEndpoint,
t:bestT
});
}
});
}

// Create the fixture
var fxElevMm=(tool._customElev||fxInfo.elev_mm);
var newFx={id:Date.now(),fxType:tool.s,variant:fxVariant,
tag:tool.s+'-'+String(pipeFixCounter++).padStart(2,'0'),
x:placeX,y:placeY,_angle:0,elev_mm:fxElevMm,rough_in:fxInfo.rough_in,
_autoConns:autoConns.length>0?autoConns:null};
Object.keys(fxExtraData).forEach(function(k){newFx[k]=fxExtraData[k];});
PX.push(newFx);

// ═══ CREATE BRANCH PIPES from main to each connector ═══
var createdPipes=[];

// Fire sprinklers: NO auto-connect on placement — use select → click pipe workflow
if(fxInfo._isSprinkler){
document.getElementById('cMode').textContent='🔥 '+fxInfo.name+' placed — Select sprinkler(s) then click pipe to connect | ESC stop';
}

autoBranches.forEach(function(br){
var pipeElev=br.mainPipeElev;
var branchTag=gPTag(br.sys);
// Determine material from parent pipe
var parentMat=br.mainPipe.material||'uPVC';
// Get default slope for drain systems
var slopeSys=['WST','SOL','DRN','RWP'];
var slope=slopeSys.indexOf(br.sys)>=0?2:0; // 2% for drain, 0 for supply

var branchPipe={
id:Date.now()+Math.random()*10000,
sys:br.sys,
tag:branchTag,
start:{x:br.startX,y:br.startY},
end:{x:br.endX,y:br.endY},
size:br.size,
material:parentMat,
slope:slope,
dir:'H',
il_start:0,il_end:0,
elev:pipeElev,
_branchFrom:br.mainPipe.tag,
_connFixture:newFx.tag,
_autoBranch:true
};
PP.push(branchPipe);
createdPipes.push(branchTag+' ('+br.sys+' Ø'+br.size+')');

// AUTO PIPE DROP/RISE if elevation differs significantly
var elevDiff=pipeElev-br.connElev;
if(Math.abs(elevDiff)>200){
PIPE_DROPS.push({id:Date.now()+Math.random()*2000,
x:br.endX,y:br.endY, // Drop at fixture connector end
dir:elevDiff>0?'down':'up',
height:Math.abs(elevDiff),
sys:br.sys,
_auto:true,_fromPipe:branchTag,_toFixture:newFx.tag});
}
});

var connMsg=createdPipes.length>0?' ✓ Branch: '+createdPipes.join(', '):'';
svU();uSt();draw();
document.getElementById('cMode').textContent='Placed '+fxInfo.name+' ('+fxVariant+')'+connMsg+' — Click another, ESC stop';
return;
}
}
if(measMode){
  let mp={...p};
  const ms=oSnap(p.x,p.y,25);
  if(ms){mp={x:ms.x,y:ms.y,snapType:ms.type};}
  
  // Apply ortho mode if enabled
  if(orthoMode&&measPts.length>0){
    var lastPt=measPts[measPts.length-1];
    var dx=mp.x-lastPt.x;
    var dy=mp.y-lastPt.y;
    // Snap to nearest orthogonal direction
    if(Math.abs(dx)>Math.abs(dy)){
      mp.y=lastPt.y; // Horizontal
    }else{
      mp.x=lastPt.x; // Vertical
    }
  }
  
  measPts.push(mp);
  
  if(measPts.length===1){
    document.getElementById('cMode').textContent='📏 CONTINUOUS: Click Pt2'+(ms?' ['+ms.type+']':'')+' (Ortho '+(orthoMode?'ON':'OFF')+') | Right-click or ESC to finish';
    draw();
  }else{
    // Create measurement from previous point to current point
    var prevPt=measPts[measPts.length-2];
    var currPt=measPts[measPts.length-1];
    const dx=currPt.x-prevPt.x,dy=currPt.y-prevPt.y;
    const pixD=Math.sqrt(dx*dx+dy*dy);
    const distM=px2m(pixD);
    MEAS.push({p1:{x:prevPt.x,y:prevPt.y},p2:{x:currPt.x,y:currPt.y},d:distM});
    
    // Show cumulative total
    var totalDist=0;
    for(var i=measPts.length-2;i>=0;i--){
      var p1=measPts[i];
      var p2=measPts[i+1];
      var d=Math.sqrt((p2.x-p1.x)**2+(p2.y-p1.y)**2);
      totalDist+=px2m(d);
    }
    
    document.getElementById('cMode').textContent='📏 Segment: '+distM.toFixed(3)+'m | Total: '+totalDist.toFixed(3)+'m | Click next point or Right-click to finish';
    draw();
  }
  return;
}
// ═══ REFERENCE LINE CLICK HANDLER ═══
if(refLineMode){
  var rlSnap=oSnap(p.x,p.y,25);
  var rlPt=rlSnap?{x:rlSnap.x,y:rlSnap.y}:{x:p.x,y:p.y};
  refLinePts.push(rlPt);
  if(refLinePts.length===1){
    document.getElementById('cMode').textContent='╱ Ref Line: Click Pt2'+(rlSnap?' ['+rlSnap.type+']':'');draw();
  }else if(refLinePts.length>=2){
    svU();
    var rlTag='RL-'+String(refLineCounter++).padStart(2,'0');
    REF_LINES.push({
      id:Date.now(),tag:rlTag,
      p1:{x:refLinePts[0].x,y:refLinePts[0].y},
      p2:{x:refLinePts[1].x,y:refLinePts[1].y},
      color:refLineStyle.color,width:refLineStyle.width,
      dash:refLineStyle.dash,label:refLineStyle.label||rlTag
    });
    refLinePts=[];updateRefLineCount();
    document.getElementById('cMode').textContent='╱ Ref Line: Click Pt1 ('+REF_LINES.length+' lines) | Right-click/ESC stop';
    draw();
  }
  return;
}
if(areaMode){const ms=oSnap(p.x,p.y,25);const ap=ms?{x:ms.x,y:ms.y}:{...p};
if(areaMode==='rect'){rectDragStart=ap;document.getElementById('cMode').textContent='▭ Rect: Drag to opposite corner...';return;}
if(areaMode==='poly'){areaPts.push(ap);document.getElementById('cMode').textContent='⬠ Poly: '+areaPts.length+' pts (DblClick/Enter to close)';draw();return;}
if(areaMode==='wall'||areaMode==='glazing'){areaPts.push(ap);if(areaPts.length===1){document.getElementById('cMode').textContent=(areaMode==='wall'?'🧱 Wall':'🪟 Glazing')+': Click Pt2';}else if(areaPts.length>=2){finishArea();}draw();return;}
}
if(zoneMode){const ms=oSnap(p.x,p.y,25);const zp=ms?{x:ms.x,y:ms.y}:{...p};
// Check if clicking near first point to close polygon
if(zonePts.length>=3){const d0=Math.sqrt((zp.x-zonePts[0].x)**2+(zp.y-zonePts[0].y)**2);if(d0<15){finishZone();return;}}
zonePts.push(zp);document.getElementById('cMode').textContent='✂ Zone: '+zonePts.length+' pts (DblClick/Enter/click start to close)';draw();return;}
if(eraseMode){
var d=fDA(p.x,p.y);if(d){svU();D=D.filter(function(x){return x.id!==d.id});uSt();uSch();draw();return;}
var it=fIA(p.x,p.y);if(it){svU();IT=IT.filter(function(x){return x.id!==it.id});uSt();uSch();draw();return;}
var tx=fTA(p.x,p.y);if(tx){svU();TX=TX.filter(function(x){return x.id!==tx.id});draw();return;}
var _ep=fPA(p.x,p.y);if(_ep){svU();PP=PP.filter(function(x){return x.id!==_ep.id});draw();return;}
var _ev=fVA(p.x,p.y);if(_ev){svU();PV=PV.filter(function(x){return x.id!==_ev.id});draw();return;}
var _ef=fXA(p.x,p.y);if(_ef){svU();PX=PX.filter(function(x){return x.id!==_ef.id});draw();return;}
var _epf=null;var _epfD=15;PF.forEach(function(f){var dd=Math.sqrt((p.x-f.x)*(p.x-f.x)+(p.y-f.y)*(p.y-f.y));if(dd<_epfD){_epfD=dd;_epf=f;}});
if(_epf){svU();PF=PF.filter(function(x){return x.id!==_epf.id});draw();return;}
var _eg=fGTA(p.x,p.y);if(_eg){svU();EQ_GT=EQ_GT.filter(function(x){return x.id!==_eg.id});draw();return;}
var _el=fLSA(p.x,p.y);if(_el){svU();EQ_LS=EQ_LS.filter(function(x){return x.id!==_el.id});draw();return;}
// Erase ref lines
var _erl=null;REF_LINES.forEach(function(rl){var lsq=(rl.p2.x-rl.p1.x)**2+(rl.p2.y-rl.p1.y)**2;if(lsq<1)return;var t=Math.max(0,Math.min(1,((p.x-rl.p1.x)*(rl.p2.x-rl.p1.x)+(p.y-rl.p1.y)*(rl.p2.y-rl.p1.y))/lsq));var pjx=rl.p1.x+t*(rl.p2.x-rl.p1.x),pjy=rl.p1.y+t*(rl.p2.y-rl.p1.y);if((p.x-pjx)**2+(p.y-pjy)**2<50)_erl=rl;});
if(_erl){svU();REF_LINES=REF_LINES.filter(function(x){return x.id!==_erl.id});updateRefLineCount();draw();return;}
return;}
if(tool.t==='text'){pendTx={x:p.x,y:p.y};openTxtM();return;}
if(tool.t==='vav'){pendIT={x:p.x,y:p.y,tp:tool.s,elev:parseInt(document.getElementById('dbElev')?.value)||3000};openVavM();return;}
if(tool.t==='duct'&&tool.s){
// REVIT-STYLE: First click starts drawing immediately (no modal)
const ep=snapToEnd(p.x,p.y,20);
let startPt=ep?{x:ep.x,y:ep.y}:{x:p.x,y:p.y};
if(ep){lastDuctSize={w:ep.w,h:ep.h,shape:ep.shape,dia:ep.dia};
// Update toolbar with connected duct size
document.getElementById('dbShape').value=ep.shape||'Rectangular';
if(ep.shape==='Round'){document.getElementById('dbDia').value=ep.dia||300;}
else if(ep.shape==='Oval'){var _ovS2=document.getElementById('dbOvalSize');if(_ovS2)_ovS2.value=(ep.w||600)+'x'+(ep.h||200);}
else{document.getElementById('dbW').value=ep.w||400;document.getElementById('dbH').value=ep.h||200;}
if(ep.elev)document.getElementById('dbElev').value=ep.elev;
dbShapeChanged();
}
// Get size from toolbar
const sz=getDuctBarSize();
const mat=document.getElementById('dbMat').value;
const ins=document.getElementById('dbIns').value;
// SNAP TO EXISTING DUCT ENDPOINT: Enable branching
var snapDist=15/zm;var snapPt=null;
D.forEach(function(d){
if(Math.sqrt(Math.pow(startPt.x-d.end.x,2)+Math.pow(startPt.y-d.end.y,2))<snapDist){
snapPt={x:d.end.x,y:d.end.y,from:d};
}
if(Math.sqrt(Math.pow(startPt.x-d.start.x,2)+Math.pow(startPt.y-d.start.y,2))<snapDist){
snapPt={x:d.start.x,y:d.start.y,from:d};
}
});
if(snapPt){startPt=snapPt;contDuct=snapPt.from;}
// V9.25: BODY-SNAP — If not on endpoint, check duct body for branch takeoff
var _branchMainDuct=null;
if(!snapPt){
  var _bodySnapDist=Math.max(mm2px(200)/2+4,18/zm);
  D.forEach(function(d){
    if(_branchMainDuct)return;
    var dx4=d.end.x-d.start.x,dy4=d.end.y-d.start.y;
    var lsq4=dx4*dx4+dy4*dy4;if(lsq4<1)return;
    var t4=((startPt.x-d.start.x)*dx4+(startPt.y-d.start.y)*dy4)/lsq4;
    if(t4<0.05||t4>0.95)return; // Not near endpoints
    var projX=d.start.x+t4*dx4,projY=d.start.y+t4*dy4;
    var dist4=Math.sqrt((startPt.x-projX)**2+(startPt.y-projY)**2);
    var hw4=Math.max(mm2px(d.height||200)/2+6/zm,12/zm);
    if(dist4<hw4){
      _branchMainDuct=d;
      startPt={x:projX,y:projY};
    }
  });
}
// Create pending duct at click point → dynamic line starts
pendD={id:Date.now(),type:tool.s,tag:gTag(tool.s),
start:{x:startPt.x,y:startPt.y},end:{x:startPt.x,y:startPt.y},
cfm:0,width:sz.w,height:sz.h,dia:sz.dia,elev:sz.elev||3000,connSize:0,
material:mat,insulation:ins,insulPos:'External',
shape:sz.shape,segment:'Straight',
ahuSys:document.getElementById('dbAhuSys')?document.getElementById('dbAhuSys').value:'AHU-SA-1',
_connFrom:lastDuctSize||null};
// V9.25: Mark as branch from main duct body
if(_branchMainDuct){
  pendD._branchFromDuct=_branchMainDuct;
  pendD._branchPt={x:startPt.x,y:startPt.y};
  pendD.segment='Branch';
  // Enforce branch max height: main height - 50mm (25mm clearance each side)
  var _mainH=_branchMainDuct.height||_branchMainDuct.dia||200;
  if(pendD.shape==='Rectangular'&&_branchMainDuct.shape==='Rectangular'){
    var _maxBrH=Math.max(_mainH-50,100);
    if(pendD.height>_maxBrH){pendD.height=_maxBrH;document.getElementById('dbH').value=_maxBrH;}
  }else if(pendD.shape==='Round'&&_branchMainDuct.shape==='Round'){
    var _maxBrDia=Math.max(_branchMainDuct.dia-50,100);
    if(pendD.dia>_maxBrDia){pendD.dia=_maxBrDia;pendD.width=_maxBrDia;pendD.height=_maxBrDia;document.getElementById('dbDia').value=_maxBrDia;}
  }else if(pendD.shape==='Rectangular'&&_branchMainDuct.shape==='Round'){
    var _maxBrH2=Math.max(_branchMainDuct.dia-50,100);
    if(pendD.height>_maxBrH2){pendD.height=_maxBrH2;document.getElementById('dbH').value=_maxBrH2;}
  }else if(pendD.shape==='Oval'&&(_branchMainDuct.shape==='Oval'||_branchMainDuct.shape==='Rectangular')){
    var _maxBrOH=Math.max(_mainH-50,100);
    if(pendD.height>_maxBrOH)pendD.height=_maxBrOH;
  }else if(pendD.shape==='Oval'&&_branchMainDuct.shape==='Round'){
    var _maxBrOH2=Math.max(_branchMainDuct.dia-50,100);
    if(pendD.height>_maxBrOH2)pendD.height=_maxBrOH2;
  }else if((pendD.shape==='Rectangular'||pendD.shape==='Round')&&_branchMainDuct.shape==='Oval'){
    var _maxBrFromOv=Math.max((_branchMainDuct.height||200)-50,100);
    if(pendD.shape==='Round'){if(pendD.dia>_maxBrFromOv){pendD.dia=_maxBrFromOv;pendD.width=_maxBrFromOv;pendD.height=_maxBrFromOv;document.getElementById('dbDia').value=_maxBrFromOv;}}
    else{if(pendD.height>_maxBrFromOv){pendD.height=_maxBrFromOv;document.getElementById('dbH').value=_maxBrFromOv;}}
  }
  var _brDispH=pendD.shape==='Round'?pendD.dia:pendD.height;
  document.getElementById('cMode').textContent='🔀 Branch from '+_branchMainDuct.tag+' (max H:'+_brDispH+'mm) — Click to place branch endpoint';
}
pendEndpoint=pendD;
lastDuctEnd={x:startPt.x,y:startPt.y};
const csz=dSzStr2(sz.shape,sz.w,sz.h,sz.dia);
document.getElementById('cMode').textContent='\u27A1 '+tool.s+' ('+csz+') \u2014 Click next point, ESC stop';
isDraw=false;sP=null;draw();return;
}
else if(tool.t==='sel'){
// 1. Check duct label click first (for drag/move)
const dl=fDL(p.x,p.y);
if(dl){selDuctLabel=dl;selEl=null;selIT=null;selTx=null;selArea=null;selZone=null;dragLabel=dl;dragLabelStart={x:p.x,y:p.y,ox:dl._labelOx||0,oy:dl._labelOy||0};shP();draw();return;}
selDuctLabel=null;dragLabel=null;
// 1.5. Check VRF items (they overlay everything)
var _vrfHit=findVrfItemAt(p);
if(_vrfHit){selIT=_vrfHit;selEl=null;selTx=null;selArea=null;selZone=null;clearPipeSel();
  document.getElementById('cMode').textContent='Selected: '+_vrfHit.tag+' ['+(_vrfHit.lb||'')+' '+(_vrfHit.cap||'')+'] EL:'+(_vrfHit.elev||0)+'mm | LQ:ø'+(_vrfHit.liq||'-')+' SC:ø'+(_vrfHit.suc||'-')+' DR:ø'+(_vrfHit.drn||'-')+' | Space=Rotate | Del=Remove | E=Edit Elev';
  shP();draw();return;}
// 2. Check items, texts, areas first (they overlay ducts)
const it2=fIA(p.x,p.y);
if(it2){selIT=it2;selEl=null;selTx=null;selArea=null;selZone=null;shP();draw();return;}
const tx2=fTA(p.x,p.y);
if(tx2){
// Check if clicking anchor handle of already-selected text → stretch mode
if(selTx&&selTx.id===tx2.id&&tx2.anchor){
  var adist=Math.sqrt((p.x-tx2.anchor.x)**2+(p.y-tx2.anchor.y)**2);
  if(adist<15){window._txStretchMode={txt:tx2,startX:p.x,startY:p.y,origAX:tx2.anchor.x,origAY:tx2.anchor.y};return;}
}
// Start dragging if already selected
if(selTx&&selTx.id===tx2.id){
  window._txDragMode={txt:tx2,startX:p.x,startY:p.y,origTX:tx2.x,origTY:tx2.y};
}
selTx=tx2;selEl=null;selIT=null;selArea=null;selZone=null;shP();draw();return;}
// 3. Check duct endpoints (for connector double-click)
const ep2=snapToEnd(p.x,p.y,12);
// 4. Check duct body → show fitting menu for branch insertion
const ductHit=fDA(p.x,p.y);
if(ductHit&&!ep2){
// Clicked on duct surface (not near endpoint) → show branch/fitting menu
selEl=ductHit;selIT=null;selTx=null;selArea=null;selZone=null;
// Create a virtual endpoint reference at the click point for fitting insertion
const virtDuct={...ductHit,end:{x:p.x,y:p.y}};
const sx=cv.getBoundingClientRect().left+(panX+p.x*zm);
const sy=cv.getBoundingClientRect().top+(panY+p.y*zm);
showDuctCont(virtDuct,sx,sy);
shP();draw();return;
}
if(ductHit){selEl=ductHit;selIT=null;selTx=null;selArea=null;selZone=null;clearPipeSel();shP();draw();return;}
// 5. Check pipe elements (pipes, valves, fixtures, equipment)
var _pv2=fVA(p.x,p.y);
if(_pv2){selPV=_pv2;selEl=null;selIT=null;selTx=null;clearPipeSel();selRS=null;selFA=null;selPD=null;selGT=null;selLS=null;selPV=_pv2;
document.getElementById('cMode').textContent='Selected: '+VALVE_DB[_pv2.vType]?.name+' ['+_pv2.tag+']';
shP();draw();return;}
var _px2=fXA(p.x,p.y);
if(_px2){
var _pxInfo=PLUMB_FIX[_px2.fxType];
var _pxIsSpk=_pxInfo&&_pxInfo._isSprinkler;

// ═══ CTRL+CLICK: Accumulate sprinklers into multiSel for batch connect ═══
if(_pxIsSpk&&e.ctrlKey){
  if(!multiSel)multiSel={items:[],fixtures:[],pipes:[],elSockets:[],lvDevices:[],raceways:[],ctrays:[],trunks:[],jboxes:[]};
  if(!multiSel.fixtures)multiSel.fixtures=[];
  // Toggle: remove if already in list, add if not
  var _alreadyIn=multiSel.fixtures.findIndex(function(f){return f.id===_px2.id;});
  if(_alreadyIn>=0){
    multiSel.fixtures.splice(_alreadyIn,1);
  }else{
    multiSel.fixtures.push(_px2);
  }
  // Also keep selPX as last clicked (for single+multi overlap)
  selPX=_px2;selEl=null;selIT=null;selTx=null;
  var _spkCount=multiSel.fixtures.filter(function(f){var fi=PLUMB_FIX[f.fxType];return fi&&fi._isSprinkler;}).length;
  var _unconnCount=multiSel.fixtures.filter(function(f){var fi=PLUMB_FIX[f.fxType];if(!fi||!fi._isSprinkler)return false;return !PP.some(function(cp){return cp._isFireDrop&&cp._connFixture===f.tag;});}).length;
  document.getElementById('cMode').textContent='🔥 '+_spkCount+' sprinkler'+((_spkCount>1)?'s':'')+' selected ('+_unconnCount+' unconnected) | 🔗 Click a fire pipe to connect all | Ctrl+Click=Add/Remove | ESC=Clear';
  shP();draw();return;
}

// Normal single selection
selPX=_px2;selEl=null;selIT=null;selTx=null;clearPipeSel();selRS=null;selFA=null;selPD=null;selGT=null;selLS=null;selPX=_px2;
var _pxConnected=PP.some(function(cp){return cp._isFireDrop&&cp._connFixture===_px2.tag;});
document.getElementById('cMode').textContent='Selected: '+(_pxInfo?_pxInfo.name:_px2.fxType)+' ('+_px2.variant+') ['+_px2.tag+'] EL:'+(_px2.elev_mm||0)+'mm'+(_pxIsSpk?(_pxConnected?' ✅Connected | Ctrl+Click=Multi-select | RightClick=Edit':' 🔗 Click a pipe to connect | Ctrl+Click=Multi-select | RightClick=Edit'):' | M=Move, Del=Delete');
shP();draw();return;}
var _pp2=fPA(p.x,p.y);
// ═══ PIPE GRIP STRETCH: If pipe is already selected and click is near endpoint grip, start stretch ═══
if(selPP&&!pipeDrawActive&&!pendPipe){
  var _gripR=8/zm;// grip hit radius
  var _dS=Math.sqrt((p.x-selPP.start.x)**2+(p.y-selPP.start.y)**2);
  var _dE=Math.sqrt((p.x-selPP.end.x)**2+(p.y-selPP.end.y)**2);
  if(_dS<_gripR){
    // Start stretching START endpoint
    try{svU();}catch(ue){}
    window._pipeStretch={pipe:selPP,end:'start',origX:selPP.start.x,origY:selPP.start.y};
    document.getElementById('cMode').textContent='\u2194 Stretching '+(selPP.tag||'pipe')+' START point — move mouse, click to place';
    draw();return;
  }
  if(_dE<_gripR){
    // Start stretching END endpoint
    try{svU();}catch(ue){}
    window._pipeStretch={pipe:selPP,end:'end',origX:selPP.end.x,origY:selPP.end.y};
    document.getElementById('cMode').textContent='\u2194 Stretching '+(selPP.tag||'pipe')+' END point — move mouse, click to place';
    draw();return;
  }
}
// ═══ PIPE STRETCH: Second click places the stretched endpoint ═══
if(window._pipeStretch){
  var _ps=window._pipeStretch;
  // Snap to nearby pipe endpoints for connection
  var snapPt={x:p.x,y:p.y};
  var bestSnapD=12/zm;
  PP.forEach(function(op){
    if(op===_ps.pipe)return;
    var ds2=Math.sqrt((p.x-op.start.x)**2+(p.y-op.start.y)**2);
    var de2=Math.sqrt((p.x-op.end.x)**2+(p.y-op.end.y)**2);
    // Snap to pipe body too (perpendicular projection)
    var plsq=(op.end.x-op.start.x)**2+(op.end.y-op.start.y)**2;
    if(plsq>1){var t3=Math.max(0,Math.min(1,((p.x-op.start.x)*(op.end.x-op.start.x)+(p.y-op.start.y)*(op.end.y-op.start.y))/plsq));
    var pjx=op.start.x+t3*(op.end.x-op.start.x),pjy=op.start.y+t3*(op.end.y-op.start.y);
    var dp=Math.sqrt((p.x-pjx)**2+(p.y-pjy)**2);
    if(dp<bestSnapD){bestSnapD=dp;snapPt={x:pjx,y:pjy};}}
    if(ds2<bestSnapD){bestSnapD=ds2;snapPt={x:op.start.x,y:op.start.y};}
    if(de2<bestSnapD){bestSnapD=de2;snapPt={x:op.end.x,y:op.end.y};}
  });
  if(_ps.end==='start'){_ps.pipe.start.x=snapPt.x;_ps.pipe.start.y=snapPt.y;}
  else{_ps.pipe.end.x=snapPt.x;_ps.pipe.end.y=snapPt.y;}
  var _newLen=Math.sqrt((_ps.pipe.end.x-_ps.pipe.start.x)**2+(_ps.pipe.end.y-_ps.pipe.start.y)**2);
  document.getElementById('cMode').textContent='\u2705 '+(_ps.pipe.tag||'pipe')+' stretched — L:'+_newLen.toFixed(2)+'m'+(bestSnapD<12/zm?' (snapped to pipe)':'');
  window._pipeStretch=null;try{uSch();}catch(ue){}draw();return;
}
if(_pp2){selPP=_pp2;selEl=null;selIT=null;selTx=null;clearPipeSel();selRS=null;selFA=null;selPD=null;selGT=null;selLS=null;selPP=_pp2;
var _ppL=px2m(Math.sqrt((_pp2.end.x-_pp2.start.x)**2+(_pp2.end.y-_pp2.start.y)**2));
document.getElementById('cMode').textContent='Selected: '+PIPE_SYS[_pp2.sys]?.name+' Ø'+_pp2.size+' ['+_pp2.material+'] L:'+_ppL.toFixed(2)+'m ['+_pp2.tag+'] | Change size in bar ↑ | ■grip=Stretch | M=Move';
// Show pipe bar for size editing
showPipeBar(_pp2.sys);pipeDrawActive=false;
// Pre-select the pipe's current material and size
var _matSel=document.getElementById('pbMat');
if(_matSel){for(var _mi=0;_mi<_matSel.options.length;_mi++){if(_matSel.options[_mi].value===_pp2.material){_matSel.selectedIndex=_mi;break;}}updatePipeSizes();}
var _szSel=document.getElementById('pbSize');
if(_szSel){for(var _si=0;_si<_szSel.options.length;_si++){if(parseInt(_szSel.options[_si].value)===parseInt(_pp2.size)){_szSel.selectedIndex=_si;break;}}}
// Pre-select slope, direction, elevation
if(_pp2.slope>0){var _slSel=document.getElementById('pbSlope');if(_slSel){_slSel.value=String(_pp2.slope);if(_slSel.value!==String(_pp2.slope)){_slSel.value='custom';document.getElementById('pbSlopeCustom').style.display='inline';document.getElementById('pbSlopeCustom').value=_pp2.slope;}}}
if(_pp2.dir){var _drSel=document.getElementById('pbDir');if(_drSel)_drSel.value=_pp2.dir||'H';}
if(_pp2.elev){var _elIn=document.getElementById('pbElev');if(_elIn)_elIn.value=_pp2.elev;}
shP();draw();return;}
var _gt2=fGTA(p.x,p.y);
if(_gt2){selGT=_gt2;selEl=null;selIT=null;selTx=null;clearPipeSel();selRS=null;selFA=null;selPD=null;selGT=_gt2;selLS=null;shP();draw();return;}
var _ls2=fLSA(p.x,p.y);
if(_ls2){selLS=_ls2;selEl=null;selIT=null;selTx=null;clearPipeSel();selGT=null;selRS=null;selFA=null;selPD=null;selLS=_ls2;shP();draw();return;}
var _rs2=fRSA(p.x,p.y);
if(_rs2){selRS=_rs2;selEl=null;selIT=null;selTx=null;clearPipeSel();selGT=null;selLS=null;selFA=null;selPD=null;
document.getElementById('cMode').textContent='Selected Riser: '+_rs2.name+' ['+_rs2.pipes.length+' pipes]';shP();draw();return;}
var _fa2=fFAA(p.x,p.y);
if(_fa2){selFA=_fa2;selEl=null;selIT=null;selTx=null;clearPipeSel();selGT=null;selLS=null;selRS=null;selPD=null;
document.getElementById('cMode').textContent='Selected Flow Arrow: '+_fa2.sys;shP();draw();return;}
var _pd2=fPDA(p.x,p.y);
if(_pd2){selPD=_pd2;selEl=null;selIT=null;selTx=null;clearPipeSel();selGT=null;selLS=null;selRS=null;selFA=null;
document.getElementById('cMode').textContent='Selected Pipe '+((_pd2.dir==='down')?'Drop':'Rise')+': '+_pd2.sys+' '+_pd2.height+'mm';shP();draw();return;}
// ═══ ELECTRICAL SINGLE-CLICK SELECTION ═══
var _selSk=null,_selSkD=999;
EL_SOCKETS.forEach(function(sk){var d=Math.sqrt((p.x-sk.x)**2+(p.y-sk.y)**2);if(d<25&&d<_selSkD){_selSkD=d;_selSk=sk;}});
if(_selSk){
window._selElecSocket=_selSk;window._ctxElecSocket=_selSk;window._ctxElSock=_selSk;
var skInfo=SOCKET_DB[_selSk.skType]||LIGHT_DB[_selSk.skType]||{name:_selSk.tag};
selEl=null;selIT=null;selTx=null;selArea=null;selZone=null;clearPipeSel();
document.getElementById('cMode').textContent='\u26A1 '+_selSk.tag+' | '+(skInfo.name||'')+ ' | DblClick=QuickMenu RightClick=Options';
shP();draw();return;}
var _selDB=null;
EL_DBS.forEach(function(db){if(Math.sqrt((p.x-db.x)**2+(p.y-db.y)**2)<30)_selDB=db;});
if(_selDB){
window._ctxElecSocket=_selDB;window._ctxElSock=_selDB;
selEl=null;selIT=null;selTx=null;selArea=null;selZone=null;clearPipeSel();
document.getElementById('cMode').textContent='\u26A1 DB: '+_selDB.tag+' | '+(_selDB.dbType||'DB')+' | RightClick=Options';
shP();draw();return;}
var _selJB=null;
EL_JBOXES.forEach(function(j){if(Math.sqrt((p.x-j.x)**2+(p.y-j.y)**2)<20)_selJB=j;});
if(_selJB){
window._ctxElecSocket=_selJB;window._ctxElSock=_selJB;
selEl=null;selIT=null;selTx=null;selArea=null;selZone=null;clearPipeSel();
document.getElementById('cMode').textContent='\u231F '+_selJB.tag+' | '+(CONDUIT_FIT_DB[_selJB.fitType]?.name||_selJB.fitType||'JBox')+' | RightClick=Options';
shP();draw();return;}
var _selRW=null,_selRWd=999;
EL_RACEWAYS.forEach(function(rw){
var lsq=(rw.end.x-rw.start.x)**2+(rw.end.y-rw.start.y)**2;if(lsq<1)return;
var t=Math.max(0,Math.min(1,((p.x-rw.start.x)*(rw.end.x-rw.start.x)+(p.y-rw.start.y)*(rw.end.y-rw.start.y))/lsq));
var px=rw.start.x+t*(rw.end.x-rw.start.x),py=rw.start.y+t*(rw.end.y-rw.start.y);
var d=Math.sqrt((p.x-px)**2+(p.y-py)**2);if(d<15&&d<_selRWd){_selRWd=d;_selRW=rw;}
});
if(_selRW){
window._selRaceway=_selRW;window._ctxRaceway=_selRW;
selEl=null;selIT=null;selTx=null;selArea=null;selZone=null;clearPipeSel();
document.getElementById('cMode').textContent='\u23A3 '+(_selRW.tag||'RW')+' | EL:'+(_selRW.elev||0)+'mm | RightClick=Elevation/Delete';
shP();draw();return;}
var _selCT=null,_selCTd=999;
EL_CTRAYS.forEach(function(ct){
var lsq=(ct.end.x-ct.start.x)**2+(ct.end.y-ct.start.y)**2;if(lsq<1)return;
var t=Math.max(0,Math.min(1,((p.x-ct.start.x)*(ct.end.x-ct.start.x)+(p.y-ct.start.y)*(ct.end.y-ct.start.y))/lsq));
var px=ct.start.x+t*(ct.end.x-ct.start.x),py=ct.start.y+t*(ct.end.y-ct.start.y);
var d=Math.sqrt((p.x-px)**2+(p.y-py)**2);if(d<15&&d<_selCTd){_selCTd=d;_selCT=ct;}
});
if(_selCT){
window._selCtray=_selCT;window._ctxCTray=_selCT;
selEl=null;selIT=null;selTx=null;selArea=null;selZone=null;clearPipeSel();
document.getElementById('cMode').textContent='\u2B1C CT: '+(_selCT.tag||'CT')+' | EL:'+(_selCT.elev||3000)+'mm | RightClick=Elevation/Delete';
shP();draw();return;}
// Ceiling Trunking selection
var _selTK=null,_selTKd=999;
EL_CEILTRUNKS.forEach(function(tk){
var lsq=(tk.end.x-tk.start.x)**2+(tk.end.y-tk.start.y)**2;if(lsq<1)return;
var t=Math.max(0,Math.min(1,((p.x-tk.start.x)*(tk.end.x-tk.start.x)+(p.y-tk.start.y)*(tk.end.y-tk.start.y))/lsq));
var px2=tk.start.x+t*(tk.end.x-tk.start.x),py2=tk.start.y+t*(tk.end.y-tk.start.y);
var d=Math.sqrt((p.x-px2)**2+(p.y-py2)**2);if(d<15&&d<_selTKd){_selTKd=d;_selTK=tk;}
});
if(_selTK){
window._selTrunk=_selTK;window._ctxTrunk=_selTK;
selEl=null;selIT=null;selTx=null;selArea=null;selZone=null;clearPipeSel();
var _tkSvcI=TRUNK_SERVICES[_selTK.service]||TRUNK_SERVICES.GEN;
document.getElementById('cMode').textContent='\uD83D\uDD32 Trunk: '+(_selTK.tag||'TK')+' ['+_tkSvcI.abbr+'] '+(CEIL_TRUNK_DB[_selTK.trunkType]||{}).name+' EL:'+(_selTK.elev||3000)+'mm';
shP();draw();return;}
var _selLV2=null;
LV_DEVICES.forEach(function(lv){if(Math.sqrt((p.x-lv.x)**2+(p.y-lv.y)**2)<20)_selLV2=lv;});
if(_selLV2){
window._ctxLVDev=_selLV2;window._ctxLVDevice=_selLV2;
selEl=null;selIT=null;selTx=null;selArea=null;selZone=null;clearPipeSel();
var lvI2=LV_DEVICE_DB[_selLV2.devType]||{name:_selLV2.devType};
document.getElementById('cMode').textContent='\uD83D\uDD12 '+_selLV2.tag+' | '+lvI2.name+' | RightClick=Options';
shP();draw();return;}
// 5. Check areas and zones
// SELECT ARCH ELEMENTS — walls, doors, windows, stairs
if(!selEl&&!selIT&&!selTx){
  // Check walls
  var _hitWall=null,_hitWallD=15;
  ARCH_WALLS.forEach(function(w){
    var dx=w.p2.x-w.p1.x,dy=w.p2.y-w.p1.y;var lsq=dx*dx+dy*dy;if(lsq<1)return;
    var t=Math.max(0,Math.min(1,((p.x-w.p1.x)*dx+(p.y-w.p1.y)*dy)/lsq));
    var px=w.p1.x+t*dx,py=w.p1.y+t*dy;
    var d=Math.sqrt((p.x-px)**2+(p.y-py)**2);
    var thkPx=(w.props.thk||200)/2000*ppm+5;
    if(d<thkPx&&d<_hitWallD){_hitWallD=d;_hitWall=w;}
  });
  if(_hitWall){window._selArchWall=_hitWall;window._selArchDoor=null;window._selArchWin=null;window._selArchStair=null;
    selEl=null;selIT=null;selTx=null;selArea=null;selZone=null;
    document.getElementById('cMode').textContent='Selected: '+_hitWall.tag+' ['+(_hitWall.props.name||'')+'] L='+((_hitWall.lenM||0).toFixed(2))+'m | Del to remove';
    shP();archOpenFinishPanel(_hitWall);draw();return;}
  // Check doors
  var _hitDoor=null,_hitDoorD=20;
  ARCH_DOORS.forEach(function(d){
    var dist=Math.sqrt((p.x-d.x)**2+(p.y-d.y)**2);
    if(dist<_hitDoorD){_hitDoorD=dist;_hitDoor=d;}
  });
  if(_hitDoor){window._selArchDoor=_hitDoor;window._selArchWall=null;window._selArchWin=null;window._selArchStair=null;
    selEl=null;selIT=null;selTx=null;selArea=null;selZone=null;
    document.getElementById('cMode').textContent='Selected: '+_hitDoor.tag+' ['+(_hitDoor.props.name||'')+'] | Del to remove';
    shP();if(typeof archOpenDoorHWPanel==='function')archOpenDoorHWPanel(_hitDoor);draw();return;}
  // Check windows
  var _hitWin=null,_hitWinD=20;
  ARCH_WINDOWS.forEach(function(w){
    var dist=Math.sqrt((p.x-w.x)**2+(p.y-w.y)**2);
    if(dist<_hitWinD){_hitWinD=dist;_hitWin=w;}
  });
  if(_hitWin){window._selArchWin=_hitWin;window._selArchWall=null;window._selArchDoor=null;window._selArchStair=null;
    selEl=null;selIT=null;selTx=null;selArea=null;selZone=null;
    document.getElementById('cMode').textContent='Selected: '+_hitWin.tag+' ['+(_hitWin.props.name||'')+'] | Del to remove';
    shP();draw();return;}
  // Check stairs
  var _hitStair=null,_hitStairD=30;
  if(ARCH_STAIRS)ARCH_STAIRS.forEach(function(st){
    var dist=Math.sqrt((p.x-st.x)**2+(p.y-st.y)**2);
    if(dist<_hitStairD){_hitStairD=dist;_hitStair=st;}
  });
  if(_hitStair){window._selArchStair=_hitStair;window._selArchWall=null;window._selArchDoor=null;window._selArchWin=null;
    selEl=null;selIT=null;selTx=null;selArea=null;selZone=null;
    document.getElementById('cMode').textContent='Selected: '+_hitStair.tag+' ['+(_hitStair.props.cat||'')+'] | Del to remove';
    shP();draw();return;}
  // Clear arch selection if clicking elsewhere
  window._selArchWall=null;window._selArchDoor=null;window._selArchWin=null;window._selArchStair=null;archCloseFinishPanel();if(typeof archCloseDoorHWPanel==='function')archCloseDoorHWPanel();
}
selArea=fAA(p.x,p.y);selZone=(!selArea)?fZA(p.x,p.y):null;
selEl=null;selIT=null;selTx=null;selRS=null;selFA=null;selPD=null;selGT=null;selLS=null;clearPipeSel();
// Start rubber-band selection box
// Preserve Ctrl+Click sprinkler selections — don't clear if sprinklers accumulated
var _preserveSpk=(multiSel&&multiSel.fixtures&&multiSel.fixtures.length>0&&multiSel.fixtures.some(function(f){var fi=PLUMB_FIX[f.fxType];return fi&&fi._isSprinkler;}));
selBoxStart={x:p.x,y:p.y};selBox=null;
if(_preserveSpk){
  // Keep fixtures (sprinklers), clear other selections
  var _keepFx=multiSel.fixtures;
  multiSel={ducts:[],items:[],texts:[],pipes:[],valves:[],fixtures:_keepFx,fittings:[],risers:[],flowArrows:[],pipeDrops:[],grease:[],lifting:[],vrfItems:[],archWalls:[],archDoors:[],archWindows:[],archStairs:[],archFalseceils:[],elSockets:[],lvDevices:[],raceways:[],ctrays:[],trunks:[],jboxes:[]};
}else{
  multiSel={ducts:[],items:[],texts:[],pipes:[],valves:[],fixtures:[],fittings:[],risers:[],flowArrows:[],pipeDrops:[],grease:[],lifting:[],vrfItems:[],archWalls:[],archDoors:[],archWindows:[],archStairs:[],archFalseceils:[],elSockets:[],lvDevices:[],raceways:[],ctrays:[],trunks:[],jboxes:[]};
}
// Clear sprinkler coverage analysis overlay
window._spkHull=null;window._spkAnalysis=null;var _scpEl=document.getElementById('spkCoveragePanel');if(_scpEl)_scpEl.remove();
shP();draw();}
else if(tool.t==='paste'&&CB){
// Paste from CB at click position  
svU();const ox=p.x,oy=p.y;let ct=0;
if(CB.t==='multi'){
if(CB.ducts.length){const r0=CB.ducts[0];const dx=ox-(r0.start.x+r0.end.x)/2,dy=oy-(r0.start.y+r0.end.y)/2;
CB.ducts.forEach(cd=>{const nd={...cd,id:Date.now()+ct,tag:gTag(cd.type),start:{x:cd.start.x+dx,y:cd.start.y+dy},end:{x:cd.end.x+dx,y:cd.end.y+dy}};rcD(nd);D.push(nd);ct++;});}
if(CB.items.length){const r1=CB.items[0];const dx=ox-r1.x,dy=oy-r1.y;
CB.items.forEach(ci=>{IT.push({...ci,id:Date.now()+ct,elev:ci.elev||3000,tag:(ITEM_DEFS[ci.tp]?.px||'IT')+'-'+String(iCtr++).padStart(2,'0'),x:ci.x+dx,y:ci.y+dy});ct++;});}
if(CB.texts.length){const r2=CB.texts[0];const dx=ox-r2.x,dy=oy-r2.y;
CB.texts.forEach(ctt=>{TX.push({...ctt,id:Date.now()+ct,tag:'TXT-'+String(iCtr++).padStart(2,'0'),x:ctt.x+dx,y:ctt.y+dy});ct++;});}
}else if(CB.t==='d'){const d={...CB.d,id:Date.now(),tag:gTag(CB.d.type),start:{x:ox,y:oy},end:{x:ox+(CB.d.end.x-CB.d.start.x),y:oy+(CB.d.end.y-CB.d.start.y)}};rcD(d);D.push(d);ct=1;
}else if(CB.t==='i'){IT.push({...CB.d,id:Date.now(),tag:(ITEM_DEFS[CB.d.tp]?.px||'IT')+'-'+String(iCtr++).padStart(2,'0'),x:ox,y:oy});ct=1;
}else if(CB.t==='x'){TX.push({...CB.d,id:Date.now(),tag:'TXT-'+String(iCtr++).padStart(2,'0'),x:ox,y:oy});ct=1;}
// Paste pipe elements
if(CB.t==='multi'){
if(CB.pipes&&CB.pipes.length){var rp=CB.pipes[0];var dpx=ox-(rp.start.x+rp.end.x)/2,dpy=oy-(rp.start.y+rp.end.y)/2;
CB.pipes.forEach(function(cp){PP.push({...cp,id:Date.now()+ct,tag:gPTag(cp.sys),start:{x:cp.start.x+dpx,y:cp.start.y+dpy},end:{x:cp.end.x+dpx,y:cp.end.y+dpy}});ct++;});}
if(CB.valves&&CB.valves.length){var rv=CB.valves[0];var dvx=ox-rv.x,dvy=oy-rv.y;
CB.valves.forEach(function(cv2){PV.push({...cv2,id:Date.now()+ct,tag:VALVE_DB[cv2.vType]?.abbr+'-'+String(valveCounter++).padStart(2,'0'),x:cv2.x+dvx,y:cv2.y+dvy});ct++;});}
if(CB.fixtures&&CB.fixtures.length){var rf=CB.fixtures[0];var dfx=ox-rf.x,dfy=oy-rf.y;
CB.fixtures.forEach(function(cf){PX.push({...cf,id:Date.now()+ct,tag:cf.fxType+'-'+String(pipeFixCounter++).padStart(2,'0'),x:cf.x+dfx,y:cf.y+dfy});ct++;});}
// Paste sockets with auto-circuit assignment
if(CB.elSockets&&CB.elSockets.length){var rs=CB.elSockets[0];var dsx=ox-rs.x,dsy=oy-rs.y;
CB.elSockets.forEach(function(cs){
var newId='SK_'+Date.now()+'_'+ct+'_'+Math.random().toString(36).substr(2,4);
var nsk={...cs,id:newId,x:cs.x+dsx,y:cs.y+dsy,_circuit:null,_phase:null,_dbTag:null,
tag:(SOCKET_DB[cs.skType]||LIGHT_DB[cs.skType]||{sym:'SK'}).sym||'SK'};
EL_SOCKETS.push(nsk);
if(typeof _autoAssignCopiedSocket==='function')_autoAssignCopiedSocket(nsk,cs);
ct++;});}
if(CB.lvDevices&&CB.lvDevices.length){var rl=CB.lvDevices[0];var dlx=ox-rl.x,dly=oy-rl.y;
CB.lvDevices.forEach(function(cl){
var nld={...cl,id:'LV_'+Date.now()+'_'+ct,x:cl.x+dlx,y:cl.y+dly,
tag:cl.cat+'-'+String(typeof lvIdCounter!=='undefined'?lvIdCounter++:ct).padStart(3,'0')};
LV_DEVICES.push(nld);ct++;});}
// V9.26: Paste raceways, cable trays, trunking, junction boxes
if(CB.raceways&&CB.raceways.length){var rr2=CB.raceways[0];var drx=ox-(rr2.start.x+rr2.end.x)/2,dry=oy-(rr2.start.y+rr2.end.y)/2;
CB.raceways.forEach(function(cr){EL_RACEWAYS.push({...cr,id:Date.now()+ct,tag:'RW-'+String(elIdCounter++).padStart(2,'0'),start:{x:cr.start.x+drx,y:cr.start.y+dry},end:{x:cr.end.x+drx,y:cr.end.y+dry}});ct++;});}
if(CB.ctrays&&CB.ctrays.length){var rc2=CB.ctrays[0];var dcx=ox-(rc2.start.x+rc2.end.x)/2,dcy=oy-(rc2.start.y+rc2.end.y)/2;
CB.ctrays.forEach(function(cc){EL_CTRAYS.push({...cc,id:Date.now()+ct,tag:'CT-'+String(elIdCounter++).padStart(2,'0'),start:{x:cc.start.x+dcx,y:cc.start.y+dcy},end:{x:cc.end.x+dcx,y:cc.end.y+dcy}});ct++;});}
if(CB.trunks&&CB.trunks.length){var rt2=CB.trunks[0];var dtx=ox-(rt2.start.x+rt2.end.x)/2,dty=oy-(rt2.start.y+rt2.end.y)/2;
CB.trunks.forEach(function(ct2){EL_CEILTRUNKS.push({...ct2,id:Date.now()+ct,tag:'TK-'+String(elIdCounter++).padStart(2,'0'),start:{x:ct2.start.x+dtx,y:ct2.start.y+dty},end:{x:ct2.end.x+dtx,y:ct2.end.y+dty}});ct++;});}
if(CB.jboxes&&CB.jboxes.length){var rj=CB.jboxes[0];var djx=ox-rj.x,djy=oy-rj.y;
CB.jboxes.forEach(function(cj){var nj={...cj,id:Date.now()+ct,tag:'JB-'+String(elIdCounter++).padStart(2,'0'),x:cj.x+djx,y:cj.y+djy};if(nj.ports)nj.ports.forEach(function(p2){p2.occupied=false;p2.segId=null;});EL_JBOXES.push(nj);ct++;});}
// V9.26: Paste arch elements
if(CB.archWalls&&CB.archWalls.length){var raw=CB.archWalls[0];var dawx=ox-(raw.p1.x+raw.p2.x)/2,dawy=oy-(raw.p1.y+raw.p2.y)/2;
CB.archWalls.forEach(function(cw){ARCH_WALLS.push({...cw,id:Date.now()+ct,tag:'W-'+String(ct+1).padStart(2,'0'),p1:{x:cw.p1.x+dawx,y:cw.p1.y+dawy},p2:{x:cw.p2.x+dawx,y:cw.p2.y+dawy}});ct++;});}
if(CB.archDoors&&CB.archDoors.length){var rad=CB.archDoors[0];var dadx=ox-rad.x,dady=oy-rad.y;
CB.archDoors.forEach(function(cd){ARCH_DOORS.push({...cd,id:Date.now()+ct,wallId:null,x:cd.x+dadx,y:cd.y+dady});ct++;});}
if(CB.archWindows&&CB.archWindows.length){var raw2=CB.archWindows[0];var dawx2=ox-raw2.x,dawy2=oy-raw2.y;
CB.archWindows.forEach(function(cw2){ARCH_WINDOWS.push({...cw2,id:Date.now()+ct,wallId:null,x:cw2.x+dawx2,y:cw2.y+dawy2});ct++;});}
if(CB.archStairs&&CB.archStairs.length){var ras=CB.archStairs[0];var dasx=ox-ras.x,dasy=oy-ras.y;
CB.archStairs.forEach(function(cs2){ARCH_STAIRS.push({...cs2,id:Date.now()+ct,x:cs2.x+dasx,y:cs2.y+dasy});ct++;});}
if(typeof _reNumberSockets==='function')_reNumberSockets();
}
uSt();uSch();draw();
document.getElementById('cMode').textContent='Pasted '+ct+' — Click to paste more, ESC=done';
}
else{var _itX=p.x,_itY=p.y;
// Apply duct centerline snap for HVAC item placement
if(window._ductSnapX!==undefined&&window._ductSnapY!==undefined){_itX=window._ductSnapX;_itY=window._ductSnapY;}
else if(window._pipeSnapX!==undefined&&window._pipeSnapY!==undefined){_itX=window._pipeSnapX;_itY=window._pipeSnapY;}
// V9.25: Smart snap for ALL duct fittings — endpoint vs body depending on type
var _ashDef=ITEM_DEFS[tool.s];
var _isDuctFitting=_ashDef&&(_ashDef.cat==='ashrae'||_ashDef.cat==='fit'||_ashDef.cat==='term'||_ashDef.cat==='flex');
if(_isDuctFitting){
  // Determine snap mode: endpoint (duct end) vs body (duct side/centerline)
  var _fitIsEndpoint=_isEndpointFitting(tool.s);
  // Dampers, smoke dampers, fire dampers = INLINE on centerline (body snap)
  var _fitIsInline=(_ashDef.cat==='fit'&&!tool.s.startsWith('elbow')&&!tool.s.startsWith('trans'));
  // Terminals = ENDPOINT (connect at duct end via neck/spigot)
  var _fitIsTerminal=(_ashDef.cat==='term');
  // Flex ducts = ENDPOINT
  var _fitIsFlex=(_ashDef.cat==='flex');
  
  if(_fitIsEndpoint||_fitIsTerminal||_fitIsFlex){
    // ENDPOINT fittings: snap to nearest duct start/end point — V9.25: wider search radius
    var _bestEP=null,_bestEPDist=80/zm,_bestEPDuct=null;
    D.forEach(function(d){
      [{pt:d.start,end:'start'},{pt:d.end,end:'end'}].forEach(function(ep){
        var dist=Math.sqrt((_itX-ep.pt.x)**2+(_itY-ep.pt.y)**2);
        if(dist<_bestEPDist){_bestEPDist=dist;_bestEP=ep;_bestEPDuct=d;}
      });
    });
    // Also check HVAC item connectors for terminal→item snap
    if(_fitIsTerminal&&!_bestEP){
      IT.forEach(function(it){
        if(!it.x||!it.y)return;
        var dist=Math.sqrt((_itX-it.x)**2+(_itY-it.y)**2);
        if(dist<40/zm&&dist<_bestEPDist){_bestEPDist=dist;_bestEP={pt:{x:it.x,y:it.y},end:'item'};_bestEPDuct=null;}
      });
    }
    if(_bestEP&&_bestEPDuct){
      _itX=_bestEP.pt.x;_itY=_bestEP.pt.y;
      var _epAng=(_bestEP.end==='end')?
        Math.atan2(_bestEPDuct.end.y-_bestEPDuct.start.y,_bestEPDuct.end.x-_bestEPDuct.start.x):
        Math.atan2(_bestEPDuct.start.y-_bestEPDuct.end.y,_bestEPDuct.start.x-_bestEPDuct.end.x);
      window._ashEndpointSnap={duct:_bestEPDuct,end:_bestEP.end,angle:_epAng};
      console.log('V9.25 SNAP: Endpoint fitting '+tool.s+' → '+_bestEPDuct.tag+' '+_bestEP.end+' (dist='+_bestEPDist.toFixed(1)+')');
    }else if(_bestEP){
      _itX=_bestEP.pt.x;_itY=_bestEP.pt.y;
    }
  }else if(_fitIsInline){
    // INLINE fittings (dampers): snap to duct centerline (anywhere along body) — V9.25: wider radius
    var _bestInline=null,_bestInlineDist=60/zm,_bestInlineDuct=null;
    D.forEach(function(d){
      var dx5=d.end.x-d.start.x,dy5=d.end.y-d.start.y;
      var lsq5=dx5*dx5+dy5*dy5;if(lsq5<1)return;
      var t5=((_itX-d.start.x)*dx5+(_itY-d.start.y)*dy5)/lsq5;
      t5=Math.max(0.02,Math.min(0.98,t5));
      var projX5=d.start.x+t5*dx5,projY5=d.start.y+t5*dy5;
      var dist5=Math.sqrt((_itX-projX5)**2+(_itY-projY5)**2);
      var hw5=Math.max(mm2px(d.height||200)/2+12/zm,20/zm);
      if(dist5<hw5&&dist5<_bestInlineDist){
        _bestInlineDist=dist5;_bestInline={x:projX5,y:projY5};_bestInlineDuct=d;
      }
    });
    if(_bestInline&&_bestInlineDuct){
      _itX=_bestInline.x;_itY=_bestInline.y;
      var _ilAng=Math.atan2(_bestInlineDuct.end.y-_bestInlineDuct.start.y,_bestInlineDuct.end.x-_bestInlineDuct.start.x);
      window._ashBodySnap={duct:_bestInlineDuct,angle:_ilAng};
      console.log('V9.25 SNAP: Inline fitting '+tool.s+' → '+_bestInlineDuct.tag+' body (dist='+_bestInlineDist.toFixed(1)+')');
    }
  }else{
    // BODY fittings (taps/tees/wyes): snap to duct body centerline (not near endpoints) — V9.25: wider radius
    var _bestBody=null,_bestBodyDist=60/zm,_bestBodyDuct=null;
    D.forEach(function(d){
      var dx5=d.end.x-d.start.x,dy5=d.end.y-d.start.y;
      var lsq5=dx5*dx5+dy5*dy5;if(lsq5<1)return;
      var t5=((_itX-d.start.x)*dx5+(_itY-d.start.y)*dy5)/lsq5;
      if(t5<0.05||t5>0.95)return;
      var projX5=d.start.x+t5*dx5,projY5=d.start.y+t5*dy5;
      var dist5=Math.sqrt((_itX-projX5)**2+(_itY-projY5)**2);
      var hw5=Math.max(mm2px(d.height||200)/2+12/zm,20/zm);
      if(dist5<hw5&&dist5<_bestBodyDist){
        _bestBodyDist=dist5;_bestBody={x:projX5,y:projY5};_bestBodyDuct=d;
      }
    });
    if(_bestBody&&_bestBodyDuct){
      _itX=_bestBody.x;_itY=_bestBody.y;
      var _bdAng=Math.atan2(_bestBodyDuct.end.y-_bestBodyDuct.start.y,_bestBodyDuct.end.x-_bestBodyDuct.start.x);
      window._ashBodySnap={duct:_bestBodyDuct,angle:_bdAng};
      console.log('V9.25 SNAP: Body fitting '+tool.s+' → '+_bestBodyDuct.tag+' body (dist='+_bestBodyDist.toFixed(1)+')');
    }
  }
}
pendIT={x:_itX,y:_itY,tp:tool.s,elev:parseInt(document.getElementById('dbElev')?.value)||3000};openIT();}
});
cv.addEventListener('mousemove',function(e){const p=gP(e);lastMouseP={x:p.x,y:p.y};
// M-Copy: redraw for ghost preview
if(_mCopyMode){draw();}
if(_grpCopyMode&&_grpCopyStep==='place'){draw();}
// Text drag mode
if(window._txDragMode){
var dx=p.x-window._txDragMode.startX,dy=p.y-window._txDragMode.startY;
window._txDragMode.txt.x=window._txDragMode.origTX+dx;
window._txDragMode.txt.y=window._txDragMode.origTY+dy;
draw();return;
}
// Text anchor stretch mode
if(window._txStretchMode){
var dx2=p.x-window._txStretchMode.startX,dy2=p.y-window._txStretchMode.startY;
window._txStretchMode.txt.anchor.x=window._txStretchMode.origAX+dx2;
window._txStretchMode.txt.anchor.y=window._txStretchMode.origAY+dy2;
draw();return;
}
if(_mcopyActive){_mcopyMouseMove(p.x,p.y);}

// ═══ SECTION TOOL MOUSEMOVE ═══
if(typeof handleSectionGripMove==='function'&&_secGripDrag){if(handleSectionGripMove(p))return;}
if(typeof handleSectionGripHover==='function'&&_sectionLines&&_sectionLines.length>0)handleSectionGripHover(p);
if(_sectionState){handleSectionMove(p);}
// ✅ ANNOTATION DRAGGING - Handle FIRST before other interactions
if(draggingAnnotation){
  var dx = p.x - draggingAnnotation.startMouse.x;
  var dy = p.y - draggingAnnotation.startMouse.y;
  draggingAnnotation.annotation.text.x = draggingAnnotation.startText.x + dx;
  draggingAnnotation.annotation.text.y = draggingAnnotation.startText.y + dy;
  draw();
  return;
}

// ═══ HOVER TOOLTIP SYSTEM — Show detailed info for MEP elements ═══
if(!isDraw&&!moveMode&&!pipeDrawActive&&!pendPipe&&!window._pipeStretch){
  var tooltipHtml='';
  var hoverElement=null;
  
  // Check pipes
  PP.forEach(function(pipe){
    var lsq=(pipe.end.x-pipe.start.x)**2+(pipe.end.y-pipe.start.y)**2;
    if(lsq<1)return;
    var t=((p.x-pipe.start.x)*(pipe.end.x-pipe.start.x)+(p.y-pipe.start.y)*(pipe.end.y-pipe.start.y))/lsq;
    if(t<0||t>1)return;
    var projX=pipe.start.x+t*(pipe.end.x-pipe.start.x);
    var projY=pipe.start.y+t*(pipe.end.y-pipe.start.y);
    var dist=Math.sqrt((p.x-projX)**2+(p.y-projY)**2);
    if(dist<8/zm&&!hoverElement){
      hoverElement=pipe;
      var pLen=px2m(Math.sqrt(lsq));
      var sysInfo=PIPE_SYS[pipe.sys]||{};
      tooltipHtml='<div style="font-weight:700;color:'+(sysInfo.col||'#333')+';margin-bottom:4px;font-size:0.82rem;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:4px">🔧 '+pipe.tag+'</div>';
      tooltipHtml+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;font-size:0.7rem">';
      tooltipHtml+='<div><span style="color:#aaa">System:</span> <b>'+(sysInfo.name||pipe.sys)+'</b></div>';
      tooltipHtml+='<div><span style="color:#aaa">Size:</span> <b>Ø'+pipe.size+'mm</b></div>';
      tooltipHtml+='<div><span style="color:#aaa">Material:</span> '+(PIPE_MAT[pipe.material]?PIPE_MAT[pipe.material].name:pipe.material)+'</div>';
      tooltipHtml+='<div><span style="color:#aaa">Length:</span> '+pLen.toFixed(2)+'m</div>';
      tooltipHtml+='<div><span style="color:#aaa">Elevation:</span> '+(pipe.elev||0)+'mm FFL</div>';
      if(pipe.slope)tooltipHtml+='<div><span style="color:#aaa">Slope:</span> 1:'+pipe.slope+'</div>';
      if(pipe._branchFrom)tooltipHtml+='<div><span style="color:#aaa">Branch from:</span> '+pipe._branchFrom+'</div>';
      if(pipe._isFireDrop)tooltipHtml+='<div style="color:#D50000"><b>Type:</b> Fire Drop</div>';
      tooltipHtml+='</div>';
    }
  });
  
  // Check ducts — V9.25 FIX: use width/height (not w/h), type (not sys), Round (not round), line-segment hit-test
  if(!hoverElement){
    D.forEach(function(duct){
      if(hoverElement)return;
      var dlsq=(duct.end.x-duct.start.x)**2+(duct.end.y-duct.start.y)**2;
      if(dlsq<1)return;
      var dt=((p.x-duct.start.x)*(duct.end.x-duct.start.x)+(p.y-duct.start.y)*(duct.end.y-duct.start.y))/dlsq;
      if(dt<0||dt>1)return;
      var dpX=duct.start.x+dt*(duct.end.x-duct.start.x);
      var dpY=duct.start.y+dt*(duct.end.y-duct.start.y);
      var dDist=Math.sqrt((p.x-dpX)**2+(p.y-dpY)**2);
      var dw=duct.width||300,dh=duct.height||300;
      if(duct.shape==='Round')dw=dh=duct.dia||300;
      else if(duct.shape==='Oval'){dw=duct.width||600;dh=duct.height||200;}
      var hitR=Math.max(mm2px(Math.max(dw,dh))/2+4/zm,8/zm);
      if(dDist<hitR){
        hoverElement=duct;
        var dLen=px2m(Math.sqrt(dlsq));
        var dSysName=duct.type?(duct.type.charAt(0).toUpperCase()+duct.type.slice(1)):'Supply';
        var dCol=typeof COL!=='undefined'&&COL[duct.type]?COL[duct.type]:'#FF5722';
        tooltipHtml='<div style="font-weight:700;color:'+dCol+';margin-bottom:4px;font-size:0.82rem;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:4px">🌀 '+duct.tag+'</div>';
        tooltipHtml+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;font-size:0.7rem">';
        tooltipHtml+='<div><span style="color:#aaa">System:</span> <b>'+dSysName+'</b></div>';
        tooltipHtml+='<div><span style="color:#aaa">Size:</span> <b>'+dSzStr(duct)+'mm</b></div>';
        if(duct.shape==='Oval')tooltipHtml+='<div><span style="color:#aaa">Shape:</span> Flat Oval</div>';
        tooltipHtml+='<div><span style="color:#aaa">Length:</span> '+dLen.toFixed(2)+'m</div>';
        tooltipHtml+='<div><span style="color:#aaa">Elevation:</span> '+(duct.elev||3000)+'mm FFL</div>';
        if(duct.cfm)tooltipHtml+='<div><span style="color:#aaa">CFM:</span> <b>'+duct.cfm+'</b></div>';
        if(duct.vel&&parseFloat(duct.vel)>0)tooltipHtml+='<div><span style="color:#aaa">Velocity:</span> '+duct.vel+' m/s</div>';
        if(duct.material){var mtN=typeof matDB!=='undefined'&&matDB[duct.material]?matDB[duct.material].n:duct.material;tooltipHtml+='<div><span style="color:#aaa">Material:</span> '+mtN+'</div>';}
        if(duct.insulation&&duct.insulation!=='none'){var insN=typeof insDB!=='undefined'&&insDB[duct.insulation]?insDB[duct.insulation].n:duct.insulation;tooltipHtml+='<div><span style="color:#aaa">Insulation:</span> '+insN+'</div>';}
        if(duct.eqDia)tooltipHtml+='<div><span style="color:#aaa">Eq. Dia:</span> Ø'+duct.eqDia+'mm</div>';
        tooltipHtml+='</div>';
      }
    });
  }
  
  // Check fixtures/sprinklers
  if(!hoverElement){
    PX.forEach(function(fx){
      var dist=Math.sqrt((p.x-fx.x)**2+(p.y-fx.y)**2);
      var fxInfo=PLUMB_FIX[fx.fxType];
      if(!fxInfo)return;
      var hr=20/zm;
      if(dist<hr&&!hoverElement){
        hoverElement=fx;
        var fxCol=fxInfo._isSprinkler?'#D50000':'#1565C0';
        tooltipHtml='<div style="font-weight:700;color:'+fxCol+';margin-bottom:4px;font-size:0.82rem;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:4px">'+(fxInfo._isSprinkler?'🔥':'💧')+' '+fx.tag+'</div>';
        tooltipHtml+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;font-size:0.7rem">';
        tooltipHtml+='<div><span style="color:#aaa">Type:</span> <b>'+(fxInfo.name||fx.fxType)+'</b></div>';
        if(fx.variant)tooltipHtml+='<div><span style="color:#aaa">Variant:</span> '+fx.variant+'</div>';
        tooltipHtml+='<div><span style="color:#aaa">Elevation:</span> '+(fx.elev_mm||2700)+'mm FFL</div>';
        if(fxInfo._isSprinkler){
          var spkType=fxInfo._sprinklerType||'SSP';
          var spkDB=SPRINKLER_DB[spkType];
          if(spkDB)tooltipHtml+='<div><span style="color:#aaa">K-Factor:</span> '+spkDB.kFactor+'</div>';
          if(fx._hazard)tooltipHtml+='<div><span style="color:#aaa">Hazard:</span> '+fx._hazard+'</div>';
          var isConn=PP.some(function(cp){return cp._isFireDrop&&cp._connFixture===fx.tag;});
          tooltipHtml+='<div style="grid-column:1/3"><b>Status:</b> '+(isConn?'<span style="color:#2E7D32">✅ Connected</span>':'<span style="color:#c62828">❌ Not connected</span>')+'</div>';
        }
        tooltipHtml+='</div>';
      }
    });
  }
  
  // Check HVAC items (fittings, terminals, dampers, ASHRAE)
  if(!hoverElement){
    IT.forEach(function(it){
      var dist=Math.sqrt((p.x-it.x)**2+(p.y-it.y)**2);
      var hr=25/zm;
      if(dist<hr&&!hoverElement){
        hoverElement=it;
        // V9.25: Check both DUCT_FIT_TYPES and ITEM_DEFS for info
        var itInfo=DUCT_FIT_TYPES[it.itType]||ITEM_DEFS[it.tp]||{};
        var itName=itInfo.name||itInfo.lb||it.lb||it.tp||it.itType||'HVAC Item';
        var itIcon=it.cat==='ashrae'?'⊥':(it.cat==='term'?'🌀':(it.cat==='vav'?'📊':'🌀'));
        var itCol=it.col||'#FF6F00';
        tooltipHtml='<div style="font-weight:700;color:'+itCol+';margin-bottom:4px;font-size:0.82rem;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:4px">'+itIcon+' '+it.tag+'</div>';
        tooltipHtml+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;font-size:0.7rem">';
        tooltipHtml+='<div style="grid-column:1/3"><span style="color:#aaa">Type:</span> <b>'+itName+'</b></div>';
        if(it._ashrae)tooltipHtml+='<div><span style="color:#aaa">ASHRAE:</span> <b>'+it._ashrae+'</b></div>';
        if(it.cfm)tooltipHtml+='<div><span style="color:#aaa">CFM:</span> <b>'+it.cfm+'</b></div>';
        tooltipHtml+='<div><span style="color:#aaa">Elevation:</span> '+(it.elev||2700)+'mm FFL</div>';
        if(it.w&&it.h)tooltipHtml+='<div><span style="color:#aaa">Size:</span> '+it.w+'×'+it.h+'mm</div>';
        if(it.conn)tooltipHtml+='<div><span style="color:#aaa">Branch:</span> '+it.conn+'mm</div>';
        if(it.neck_w&&it.neck_h)tooltipHtml+='<div><span style="color:#aaa">Neck:</span> '+it.neck_w+'×'+it.neck_h+'mm</div>';
        if(it._Co)tooltipHtml+='<div><span style="color:#aaa">Co:</span> '+it._Co+'</div>';
        if(it._Cb)tooltipHtml+='<div><span style="color:#aaa">Cb:</span> '+it._Cb+'</div>';
        if(it._parentDuct)tooltipHtml+='<div><span style="color:#aaa">Duct:</span> '+it._parentDuct+'</div>';
        if(it._connDuct){
          var connType=it._connBody?'Body':'End ('+it._connEnd+')';
          tooltipHtml+='<div style="grid-column:1/3;color:#4CAF50"><b>✅ Connected:</b> '+it._connDuct+' — '+connType+'</div>';
        }
        if(itInfo.cat)tooltipHtml+='<div><span style="color:#aaa">Category:</span> '+itInfo.cat+'</div>';
        if(itInfo._mfr)tooltipHtml+='<div><span style="color:#aaa">Manufacturer:</span> '+itInfo._mfr+'</div>';
        if(it._type||itInfo._type)tooltipHtml+='<div style="grid-column:1/3"><span style="color:#aaa">Note:</span> '+(it._type||itInfo._type)+'</div>';
        tooltipHtml+='</div>';
      }
    });
  }
  
  // ═══ ARCH WALLS / PARTITIONS / GLAZING TOOLTIP ═══
  if(!hoverElement&&typeof ARCH_WALLS!=='undefined'){
    ARCH_WALLS.forEach(function(w){
      if(hoverElement)return;
      var dx=w.p2.x-w.p1.x,dy=w.p2.y-w.p1.y;
      var lsq=dx*dx+dy*dy;if(lsq<1)return;
      var t=((p.x-w.p1.x)*dx+(p.y-w.p1.y)*dy)/lsq;
      if(t<0||t>1)return;
      var projX=w.p1.x+t*dx,projY=w.p1.y+t*dy;
      var dist=Math.sqrt((p.x-projX)**2+(p.y-projY)**2);
      var thkPx=(w.props&&w.props.thk?w.props.thk:200)/1000*ppm;
      if(dist<Math.max(thkPx/2+5/zm,8/zm)){
        hoverElement=w;var pr=w.props||{};
        var lenM=w.lenM||(Math.sqrt(lsq)/ppm);
        var ht=(pr.height||ARCH_FLOOR_HT.clearHeight)/1000;
        var wallArea=lenM*ht;
        var icon=pr.type==='partition'?'┃':pr.type==='glazing'?'🪟':'🧱';
        var col=pr.type==='partition'?'#795548':pr.type==='glazing'?'#0277BD':'#5D4037';
        tooltipHtml='<div style="font-weight:700;color:'+col+';margin-bottom:4px;font-size:0.82rem;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:4px">'+icon+' '+w.tag+' — '+(pr.name||pr.type||'Wall')+'</div>';
        // Spec grid
        tooltipHtml+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;font-size:0.7rem">';
        tooltipHtml+='<div><span style="color:#aaa">Category:</span> '+(pr.cat||'—')+'</div>';
        tooltipHtml+='<div><span style="color:#aaa">Thickness:</span> <b>'+(pr.thk||230)+'mm</b></div>';
        tooltipHtml+='<div><span style="color:#aaa">Material:</span> '+(pr.mat||'—')+'</div>';
        tooltipHtml+='<div><span style="color:#aaa">Height:</span> '+(pr.height||ARCH_FLOOR_HT.clearHeight)+'mm</div>';
        tooltipHtml+='<div><span style="color:#aaa">Length:</span> <b>'+lenM.toFixed(2)+'m</b></div>';
        tooltipHtml+='<div><span style="color:#aaa">Wall Area:</span> <b>'+wallArea.toFixed(2)+' m²</b></div>';
        if(pr.uVal)tooltipHtml+='<div><span style="color:#aaa">U-Value:</span> '+pr.uVal+' W/m²K</div>';
        if(pr.fire)tooltipHtml+='<div><span style="color:#FF5252">🔥 Fire:</span> <b>'+pr.fire+'</b></div>';
        if(pr.sri)tooltipHtml+='<div><span style="color:#aaa">SRI/STC:</span> '+pr.sri+' dB</div>';
        if(pr.density)tooltipHtml+='<div><span style="color:#aaa">Density:</span> '+pr.density+' kg/m³</div>';
        if(pr.code)tooltipHtml+='<div style="grid-column:1/3"><span style="color:#aaa">Code:</span> '+pr.code+'</div>';
        tooltipHtml+='</div>';
        // Finish info (Side A & B)
        var fA=pr.finishSideA||{};var fB=pr.finishSideB||{};
        if(fA.name||fB.name){
          tooltipHtml+='<div style="margin-top:4px;border-top:1px solid rgba(255,255,255,0.15);padding-top:4px;font-size:0.68rem">';
          tooltipHtml+='<div style="font-weight:600;color:#CE93D8;margin-bottom:2px">🎨 Surface Finish:</div>';
          if(fA.name){
            var fDefA=typeof WALL_FINISH_DB!=='undefined'&&fA.key?WALL_FINISH_DB[fA.key]:{};
            tooltipHtml+='<div><b>Side A:</b> '+(fA.name||'—');
            if(fA.shade&&fA.shade!=='As Spec')tooltipHtml+=' <span style="color:#FFD54F">('+fA.shade+')</span>';
            if(fDefA.type)tooltipHtml+=' — '+fDefA.type;
            if(fDefA.coats)tooltipHtml+=' | '+fDefA.coats+' coats';
            tooltipHtml+='</div>';
            var aSideArea=wallArea;
            tooltipHtml+='<div style="color:#aaa;font-size:0.6rem">  Area: '+aSideArea.toFixed(2)+' m²';
            if(fDefA.coverage)tooltipHtml+=' | Paint: '+(aSideArea*(fDefA.coats||2)/fDefA.coverage).toFixed(1)+' L';
            tooltipHtml+='</div>';
          }
          if(fB.name){
            var fDefB=typeof WALL_FINISH_DB!=='undefined'&&fB.key?WALL_FINISH_DB[fB.key]:{};
            tooltipHtml+='<div><b>Side B:</b> '+(fB.name||'—');
            if(fB.shade&&fB.shade!=='As Spec')tooltipHtml+=' <span style="color:#FFD54F">('+fB.shade+')</span>';
            if(fDefB.type)tooltipHtml+=' — '+fDefB.type;
            if(fDefB.coats)tooltipHtml+=' | '+fDefB.coats+' coats';
            tooltipHtml+='</div>';
            var bSideArea=wallArea;
            tooltipHtml+='<div style="color:#aaa;font-size:0.6rem">  Area: '+bSideArea.toFixed(2)+' m²';
            if(fDefB.coverage)tooltipHtml+=' | Paint: '+(bSideArea*(fDefB.coats||2)/fDefB.coverage).toFixed(1)+' L';
            tooltipHtml+='</div>';
          }
          tooltipHtml+='</div>';
        }
        // Deductions (doors/windows on this wall)
        var dCount=0,wCount=0;
        if(typeof ARCH_DOORS!=='undefined')ARCH_DOORS.forEach(function(d){if(d.wallId===w.id)dCount++;});
        if(typeof ARCH_WINDOWS!=='undefined')ARCH_WINDOWS.forEach(function(wi){if(wi.wallId===w.id)wCount++;});
        if(dCount||wCount){
          tooltipHtml+='<div style="margin-top:3px;font-size:0.65rem;color:#B0BEC5">';
          if(dCount)tooltipHtml+='🚪 '+dCount+' door(s) ';
          if(wCount)tooltipHtml+='⊞ '+wCount+' window(s)';
          tooltipHtml+='</div>';
        }
        // Hatch pattern
        if(pr.hatch)tooltipHtml+='<div style="font-size:0.6rem;color:#888;margin-top:2px">Hatch: '+pr.hatch+'</div>';
      }
    });
  }
  
  // ═══ ARCH DOORS TOOLTIP ═══
  if(!hoverElement&&typeof ARCH_DOORS!=='undefined'){
    ARCH_DOORS.forEach(function(d){
      if(hoverElement)return;
      var dist=Math.sqrt((p.x-d.x)**2+(p.y-d.y)**2);
      var hr=Math.max((d.props&&d.props.w?d.props.w:900)/2/1000*ppm,15/zm);
      if(dist<hr){
        hoverElement=d;var pr=d.props||{};
        tooltipHtml='<div style="font-weight:700;color:#8B4513;margin-bottom:4px;font-size:0.82rem;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:4px">🚪 '+d.tag+' — '+(pr.name||'Door')+'</div>';
        tooltipHtml+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;font-size:0.7rem">';
        tooltipHtml+='<div><span style="color:#aaa">Category:</span> '+(pr.cat||'—')+'</div>';
        tooltipHtml+='<div><span style="color:#aaa">Size:</span> <b>'+(pr.w||900)+'×'+(pr.h||2100)+'mm</b></div>';
        tooltipHtml+='<div><span style="color:#aaa">Material:</span> '+(pr.mat||'—')+'</div>';
        tooltipHtml+='<div><span style="color:#aaa">Swing:</span> '+(pr.swing||90)+'°'+(pr.leaves>1?' ('+pr.leaves+' leaves)':' (Single)')+'</div>';
        if(pr.fire&&pr.fire!=='0 Hr')tooltipHtml+='<div><span style="color:#FF5252">🔥 Fire:</span> <b>'+pr.fire+'</b></div>';
        if(pr.smoke)tooltipHtml+='<div><span style="color:#FF5252">🌫 Smoke:</span> Sealed</div>';
        if(pr.code)tooltipHtml+='<div style="grid-column:1/3"><span style="color:#aaa">Code:</span> '+pr.code+'</div>';
        tooltipHtml+='</div>';
        // Door Hardware
        var hw=d._hardware||d.props._hardware||{};
        if(hw.lock||hw.handle||hw.closer||hw.hinge){
          tooltipHtml+='<div style="margin-top:4px;border-top:1px solid rgba(255,255,255,0.15);padding-top:4px;font-size:0.68rem">';
          tooltipHtml+='<div style="font-weight:600;color:#FFB74D;margin-bottom:2px">🔧 Hardware:</div>';
          var hwDB=typeof DOOR_HW_DB!=='undefined'?DOOR_HW_DB:{locks:{},handles:{},closers:{},hinges:{},extras:{}};
          if(hw.lock){var lk=hwDB.locks&&hwDB.locks[hw.lock];tooltipHtml+='<div>🔒 '+(lk?lk.name:hw.lock)+(lk?' — '+lk.brand:'')+'</div>';}
          if(hw.handle){var hdl=hwDB.handles&&hwDB.handles[hw.handle];tooltipHtml+='<div>🖐 '+(hdl?hdl.name:hw.handle)+(hdl?' — '+hdl.brand:'')+'</div>';}
          if(hw.closer){var cl=hwDB.closers&&hwDB.closers[hw.closer];tooltipHtml+='<div>⟲ '+(cl?cl.name:hw.closer)+(cl?' — '+cl.brand:'')+'</div>';}
          if(hw.hinge){var hg=hwDB.hinges&&hwDB.hinges[hw.hinge];tooltipHtml+='<div>📎 '+(hg?hg.name:hw.hinge)+(hg?' — '+hg.brand:'')+'</div>';}
          if(hw.extras&&hw.extras.length){hw.extras.forEach(function(ex){
            var exDef=hwDB.extras&&hwDB.extras[ex];tooltipHtml+='<div>+ '+(exDef?exDef.name:ex)+'</div>';
          });}
          tooltipHtml+='</div>';
        }
        // Host wall
        if(d.wallId){
          var hostW=ARCH_WALLS.find(function(aw){return aw.id===d.wallId;});
          if(hostW)tooltipHtml+='<div style="font-size:0.6rem;color:#888;margin-top:2px">On wall: '+hostW.tag+' ('+(hostW.props?hostW.props.thk:230)+'mm)</div>';
        }
      }
    });
  }
  
  // ═══ ARCH WINDOWS TOOLTIP ═══
  if(!hoverElement&&typeof ARCH_WINDOWS!=='undefined'){
    ARCH_WINDOWS.forEach(function(wi){
      if(hoverElement)return;
      var dist=Math.sqrt((p.x-wi.x)**2+(p.y-wi.y)**2);
      var hr=Math.max((wi.props&&wi.props.w?wi.props.w:1200)/2/1000*ppm,15/zm);
      if(dist<hr){
        hoverElement=wi;var pr=wi.props||{};
        tooltipHtml='<div style="font-weight:700;color:#0277BD;margin-bottom:4px;font-size:0.82rem;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:4px">⊞ '+wi.tag+' — '+(pr.name||'Window')+'</div>';
        tooltipHtml+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;font-size:0.7rem">';
        tooltipHtml+='<div><span style="color:#aaa">Category:</span> '+(pr.cat||'—')+'</div>';
        tooltipHtml+='<div><span style="color:#aaa">Size:</span> <b>'+(pr.w||1200)+'×'+(pr.h||1200)+'mm</b></div>';
        tooltipHtml+='<div><span style="color:#aaa">Material:</span> '+(pr.mat||'—')+'</div>';
        tooltipHtml+='<div><span style="color:#aaa">Frame:</span> '+(pr.frame||'—')+'</div>';
        tooltipHtml+='<div><span style="color:#aaa">Sill Height:</span> '+(pr.sill||900)+'mm FFL</div>';
        var winArea=((pr.w||1200)*(pr.h||1200))/1e6;
        tooltipHtml+='<div><span style="color:#aaa">Glass Area:</span> <b>'+winArea.toFixed(2)+' m²</b></div>';
        if(pr.code)tooltipHtml+='<div style="grid-column:1/3"><span style="color:#aaa">Code:</span> '+pr.code+'</div>';
        tooltipHtml+='</div>';
        if(wi.wallId){
          var hostW2=ARCH_WALLS.find(function(aw){return aw.id===wi.wallId;});
          if(hostW2)tooltipHtml+='<div style="font-size:0.6rem;color:#888;margin-top:2px">On wall: '+hostW2.tag+' ('+(hostW2.props?hostW2.props.thk:230)+'mm)</div>';
        }
      }
    });
  }
  
  // ═══ ARCH FALSE CEILING TOOLTIP ═══
  if(!hoverElement&&typeof ARCH_FALSECEILS!=='undefined'){
    ARCH_FALSECEILS.forEach(function(fc){
      if(hoverElement)return;
      if(!fc.points||fc.points.length<3)return;
      // Point-in-polygon test
      var inside=false;
      for(var i2=0,j2=fc.points.length-1;i2<fc.points.length;j2=i2++){
        var xi=fc.points[i2].x,yi=fc.points[i2].y;
        var xj=fc.points[j2].x,yj=fc.points[j2].y;
        if(((yi>p.y)!==(yj>p.y))&&(p.x<(xj-xi)*(p.y-yi)/(yj-yi)+xi))inside=!inside;
      }
      if(inside){
        hoverElement=fc;var pr=fc.props||{};
        tooltipHtml='<div style="font-weight:700;color:#00838F;margin-bottom:4px;font-size:0.82rem;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:4px">▦ '+(fc.tag||'FC')+' — '+(pr.name||'False Ceiling')+'</div>';
        tooltipHtml+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;font-size:0.7rem">';
        if(pr.cat)tooltipHtml+='<div><span style="color:#aaa">Category:</span> '+pr.cat+'</div>';
        if(pr.mat)tooltipHtml+='<div><span style="color:#aaa">Material:</span> '+pr.mat+'</div>';
        if(pr.thk)tooltipHtml+='<div><span style="color:#aaa">Thickness:</span> '+pr.thk+'mm</div>';
        if(pr.gridSize)tooltipHtml+='<div><span style="color:#aaa">Grid:</span> '+pr.gridSize+'</div>';
        var fcH=pr.height||pr.dropHeight||2700;
        tooltipHtml+='<div><span style="color:#aaa">Ceiling Ht:</span> '+fcH+'mm FFL</div>';
        if(fc.areaM2)tooltipHtml+='<div><span style="color:#aaa">Elevation:</span> <b>'+(props.fcHeight||2700)+'mm FFL</b></div>';
        if(pr.fire)tooltipHtml+='<div><span style="color:#FF5252">🔥 Fire:</span> '+pr.fire+'</div>';
        if(pr.nrc)tooltipHtml+='<div><span style="color:#aaa">NRC:</span> '+pr.nrc+'</div>';
        if(pr.reflectance)tooltipHtml+='<div><span style="color:#aaa">Reflectance:</span> '+pr.reflectance+'%</div>';
        if(pr.code)tooltipHtml+='<div style="grid-column:1/3"><span style="color:#aaa">Code:</span> '+pr.code+'</div>';
        tooltipHtml+='</div>';
      }
    });
  }
  
  // ═══ ARCH SURFACES (Furniture/Counter/Soffit) TOOLTIP ═══
  if(!hoverElement&&typeof ARCH_SURFACES!=='undefined'){
    ARCH_SURFACES.forEach(function(sf){
      if(hoverElement)return;
      if(!sf.points||sf.points.length<3)return;
      var inside2=false;
      for(var i3=0,j3=sf.points.length-1;i3<sf.points.length;j3=i3++){
        var xi2=sf.points[i3].x,yi2=sf.points[i3].y;
        var xj2=sf.points[j3].x,yj2=sf.points[j3].y;
        if(((yi2>p.y)!==(yj2>p.y))&&(p.x<(xj2-xi2)*(p.y-yi2)/(yj2-yi2)+xi2))inside2=!inside2;
      }
      if(inside2){
        hoverElement=sf;
        tooltipHtml='<div style="font-weight:700;color:#7B1FA2;margin-bottom:4px;font-size:0.82rem;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:4px">📋 '+(sf.tag||'SRF')+' — '+(sf.name||sf.surfaceType||'Surface')+'</div>';
        tooltipHtml+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;font-size:0.7rem">';
        if(sf.surfaceType)tooltipHtml+='<div><span style="color:#aaa">Type:</span> '+sf.surfaceType+'</div>';
        if(sf.material)tooltipHtml+='<div><span style="color:#aaa">Material:</span> '+sf.material+'</div>';
        if(sf.area)tooltipHtml+='<div><span style="color:#aaa">Area:</span> <b>'+sf.area.toFixed(2)+' m²</b></div>';
        if(sf.qty)tooltipHtml+='<div><span style="color:#aaa">Qty:</span> '+sf.qty+'</div>';
        if(sf.finish){
          var finDef=typeof WALL_FINISH_DB!=='undefined'&&sf.finish.key?WALL_FINISH_DB[sf.finish.key]:{};
          tooltipHtml+='<div style="grid-column:1/3"><span style="color:#CE93D8">🎨 Finish:</span> '+(sf.finish.name||finDef.name||sf.finish.key||'—');
          if(sf.finish.shade&&sf.finish.shade!=='As Spec')tooltipHtml+=' <span style="color:#FFD54F">('+sf.finish.shade+')</span>';
          tooltipHtml+='</div>';
        }
        if(sf.location)tooltipHtml+='<div style="grid-column:1/3"><span style="color:#aaa">Location:</span> '+sf.location+'</div>';
        tooltipHtml+='</div>';
      }
    });
  }
  
  // ═══ PIPE FITTINGS TOOLTIP ═══
  if(!hoverElement&&typeof PF!=='undefined'){
    PF.forEach(function(pf){
      if(hoverElement)return;
      var dist=Math.sqrt((p.x-pf.x)**2+(p.y-pf.y)**2);
      if(dist<12/zm){
        hoverElement=pf;
        var fDef=typeof PIPE_FIT!=='undefined'&&PIPE_FIT[pf.tp]?PIPE_FIT[pf.tp]:{};
        var sysInfo=typeof PIPE_SYS!=='undefined'&&PIPE_SYS[pf.sys]?PIPE_SYS[pf.sys]:{};
        tooltipHtml='<div style="font-weight:700;color:'+(sysInfo.col||'#795548')+';margin-bottom:4px;font-size:0.82rem">🔧 '+(pf.tag||'PF')+' — '+(fDef.name||pf.tp)+'</div>';
        tooltipHtml+='<div style="font-size:0.7rem">';
        tooltipHtml+='<div><span style="color:#aaa">System:</span> '+(sysInfo.name||pf.sys)+'</div>';
        tooltipHtml+='<div><span style="color:#aaa">Size:</span> Ø'+(pf.size||'—')+'mm</div>';
        if(fDef.symbol)tooltipHtml+='<div><span style="color:#aaa">Symbol:</span> '+fDef.symbol+'</div>';
        tooltipHtml+='</div>';
      }
    });
  }
  
  // ═══ VALVES TOOLTIP ═══
  if(!hoverElement&&typeof PV!=='undefined'){
    PV.forEach(function(v){
      if(hoverElement)return;
      var dist=Math.sqrt((p.x-v.x)**2+(p.y-v.y)**2);
      if(dist<12/zm){
        hoverElement=v;
        var vDef=typeof PIPE_VALVE!=='undefined'&&PIPE_VALVE[v.tp]?PIPE_VALVE[v.tp]:{};
        tooltipHtml='<div style="font-weight:700;color:#1565C0;margin-bottom:4px;font-size:0.82rem">🔧 '+(v.tag||'VLV')+' — '+(vDef.name||v.tp)+'</div>';
        tooltipHtml+='<div style="font-size:0.7rem">';
        if(v.sys){var vs=typeof PIPE_SYS!=='undefined'&&PIPE_SYS[v.sys]?PIPE_SYS[v.sys]:{};tooltipHtml+='<div><span style="color:#aaa">System:</span> '+(vs.name||v.sys)+'</div>';}
        tooltipHtml+='<div><span style="color:#aaa">Size:</span> Ø'+(v.size||'—')+'mm</div>';
        if(v.elev)tooltipHtml+='<div><span style="color:#aaa">Elevation:</span> '+v.elev+'mm FFL</div>';
        tooltipHtml+='</div>';
      }
    });
  }
  
  // ═══ PIPE DROPS / RISES TOOLTIP ═══
  if(!hoverElement&&typeof PIPE_DROPS!=='undefined'){
    PIPE_DROPS.forEach(function(pd){
      if(hoverElement)return;
      var dist=Math.sqrt((p.x-pd.x)**2+(p.y-pd.y)**2);
      if(dist<14/zm){
        hoverElement=pd;
        var sysInfo2=typeof PIPE_SYS!=='undefined'&&PIPE_SYS[pd.sys]?PIPE_SYS[pd.sys]:{};
        tooltipHtml='<div style="font-weight:700;color:'+(sysInfo2.col||'#6A1B9A')+';margin-bottom:4px;font-size:0.82rem">'+(pd.dir==='down'?'⤓':'⤒')+' Pipe '+(pd.dir==='down'?'Drop':'Rise')+'</div>';
        tooltipHtml+='<div style="font-size:0.7rem">';
        tooltipHtml+='<div><span style="color:#aaa">System:</span> '+(sysInfo2.name||pd.sys)+'</div>';
        if(pd.size)tooltipHtml+='<div><span style="color:#aaa">Size:</span> Ø'+pd.size+'mm</div>';
        if(pd.height)tooltipHtml+='<div><span style="color:#aaa">Vert Length:</span> <b>'+(pd.height>=1000?(pd.height/1000).toFixed(2)+'m':pd.height+'mm')+'</b></div>';
        if(pd._fromElev!=null)tooltipHtml+='<div><span style="color:#aaa">From:</span> '+pd._fromElev+'mm FFL</div>';
        if(pd._toElev!=null)tooltipHtml+='<div><span style="color:#aaa">To:</span> '+pd._toElev+'mm FFL</div>';
        if(pd._toFixture)tooltipHtml+='<div><span style="color:#4CAF50">→ Fixture:</span> '+pd._toFixture+'</div>';
        tooltipHtml+='</div>';
      }
    });
  }
  
  // ═══ ELECTRICAL SOCKETS / DEVICES / LIGHTS TOOLTIP — V9.25 FIX ═══
  if(!hoverElement&&typeof EL_SOCKETS!=='undefined'){
    EL_SOCKETS.forEach(function(sk){
      if(hoverElement)return;
      var dist=Math.sqrt((p.x-sk.x)**2+(p.y-sk.y)**2);
      if(dist<15/zm){
        hoverElement=sk;
        var skInfo=(typeof SOCKET_DB!=='undefined'&&SOCKET_DB[sk.skType])||(typeof LIGHT_DB!=='undefined'&&LIGHT_DB[sk.skType])||{};
        var sysInfo2=typeof ELEC_SYS!=='undefined'&&ELEC_SYS[sk.sys]?ELEC_SYS[sk.sys]:{};
        var isLight=typeof LIGHT_DB!=='undefined'&&LIGHT_DB[sk.skType];
        var skIcon=isLight?'💡':'⚡';
        var skCol=sysInfo2.col||'#1A237E';
        tooltipHtml='<div style="font-weight:700;color:'+skCol+';margin-bottom:4px;font-size:0.82rem;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:4px">'+skIcon+' '+(sk.tag||'E')+' — '+(skInfo.name||sk.skType||'Device')+'</div>';
        tooltipHtml+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;font-size:0.7rem">';
        if(sysInfo2.name)tooltipHtml+='<div><span style="color:#aaa">System:</span> <span style="color:'+skCol+'"><b>'+sysInfo2.name+'</b></span></div>';
        if(sk.watts)tooltipHtml+='<div><span style="color:#aaa">Load:</span> <b>'+sk.watts+'W</b></div>';
        if(skInfo.cat)tooltipHtml+='<div><span style="color:#aaa">Category:</span> '+skInfo.cat+'</div>';
        if(sk._voltage)tooltipHtml+='<div><span style="color:#aaa">Voltage:</span> '+sk._voltage+'V</div>';
        tooltipHtml+='<div><span style="color:#aaa">Elevation:</span> '+(sk.elev_mm||sk.elev||300)+'mm FFL</div>';
        if(sk._circuit)tooltipHtml+='<div><span style="color:#aaa">Circuit:</span> '+sk._circuit+'</div>';
        if(sk._phase)tooltipHtml+='<div><span style="color:#aaa">Phase:</span> '+sk._phase+'</div>';
        if(sk._dbTag)tooltipHtml+='<div><span style="color:#aaa">DB:</span> '+sk._dbTag+'</div>';
        if(sk._pf)tooltipHtml+='<div><span style="color:#aaa">Power Factor:</span> '+sk._pf+'</div>';
        if(isLight&&skInfo.lumen)tooltipHtml+='<div><span style="color:#aaa">Lumens:</span> '+skInfo.lumen+' lm</div>';
        if(isLight&&skInfo.cct)tooltipHtml+='<div><span style="color:#aaa">CCT:</span> '+skInfo.cct+'K</div>';
        tooltipHtml+='</div>';
      }
    });
  }
  
  // ═══ ELECTRICAL RACEWAYS TOOLTIP — V9.25 NEW ═══
  if(!hoverElement&&typeof EL_RACEWAYS!=='undefined'){
    EL_RACEWAYS.forEach(function(rw){
      if(hoverElement)return;
      var rlsq=(rw.end.x-rw.start.x)**2+(rw.end.y-rw.start.y)**2;
      if(rlsq<1)return;
      var rt=((p.x-rw.start.x)*(rw.end.x-rw.start.x)+(p.y-rw.start.y)*(rw.end.y-rw.start.y))/rlsq;
      if(rt<0||rt>1)return;
      var rpX=rw.start.x+rt*(rw.end.x-rw.start.x);
      var rpY=rw.start.y+rt*(rw.end.y-rw.start.y);
      var rDist=Math.sqrt((p.x-rpX)**2+(p.y-rpY)**2);
      var rwHitR=Math.max(mm2px(rw.width||100)/2+4/zm,10/zm);
      if(rDist<rwHitR){
        hoverElement=rw;
        var rwLen=(rw.length||0)/1000;
        tooltipHtml='<div style="font-weight:700;color:#4A148C;margin-bottom:4px;font-size:0.82rem;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:4px">📦 '+(rw.tag||'RW')+' — Raceway</div>';
        tooltipHtml+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;font-size:0.7rem">';
        tooltipHtml+='<div><span style="color:#aaa">Size:</span> <b>'+(rw.width||100)+'×'+(rw.height||40)+'mm</b></div>';
        if(rw.sizeName)tooltipHtml+='<div><span style="color:#aaa">Type:</span> '+rw.sizeName+'</div>';
        tooltipHtml+='<div><span style="color:#aaa">Length:</span> '+rwLen.toFixed(2)+'m</div>';
        tooltipHtml+='<div><span style="color:#aaa">Elevation:</span> '+(rw.elev||0)+'mm FFL</div>';
        if(rw.service)tooltipHtml+='<div><span style="color:#aaa">Service:</span> '+rw.service+'</div>';
        if(rw._elevTransition)tooltipHtml+='<div style="grid-column:1/3;color:#FFD54F">⬍ Elev: '+rw._elevTransition.from+'→'+rw._elevTransition.to+'mm ('+(rw._elevTransition.dir==='up'?'↑':'↓')+rw._elevTransition.diff+'mm)</div>';
        tooltipHtml+='</div>';
      }
    });
  }
  
  // ═══ CABLE TRAYS TOOLTIP — V9.25 NEW ═══
  if(!hoverElement&&typeof EL_CTRAYS!=='undefined'){
    EL_CTRAYS.forEach(function(ct){
      if(hoverElement)return;
      var clsq=(ct.end.x-ct.start.x)**2+(ct.end.y-ct.start.y)**2;
      if(clsq<1)return;
      var ctt=((p.x-ct.start.x)*(ct.end.x-ct.start.x)+(p.y-ct.start.y)*(ct.end.y-ct.start.y))/clsq;
      if(ctt<0||ctt>1)return;
      var cpX=ct.start.x+ctt*(ct.end.x-ct.start.x);
      var cpY=ct.start.y+ctt*(ct.end.y-ct.start.y);
      var cDist=Math.sqrt((p.x-cpX)**2+(p.y-cpY)**2);
      var ctHitR=Math.max(mm2px(ct.width||200)/2+4/zm,10/zm);
      if(cDist<ctHitR){
        hoverElement=ct;
        var ctLen=(ct.length||0)/1000;
        tooltipHtml='<div style="font-weight:700;color:#00695C;margin-bottom:4px;font-size:0.82rem;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:4px">🔩 '+(ct.tag||'CT')+' — Cable Tray</div>';
        tooltipHtml+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;font-size:0.7rem">';
        tooltipHtml+='<div><span style="color:#aaa">Size:</span> <b>'+(ct.width||200)+'×'+(ct.height||50)+'mm</b></div>';
        if(ct.sizeName)tooltipHtml+='<div><span style="color:#aaa">Type:</span> '+ct.sizeName+'</div>';
        tooltipHtml+='<div><span style="color:#aaa">Length:</span> '+ctLen.toFixed(2)+'m</div>';
        tooltipHtml+='<div><span style="color:#aaa">Elevation:</span> '+(ct.elev||3000)+'mm FFL</div>';
        if(ct.service)tooltipHtml+='<div><span style="color:#aaa">Service:</span> '+ct.service+'</div>';
        if(ct.thickness)tooltipHtml+='<div><span style="color:#aaa">Thickness:</span> '+ct.thickness+'mm</div>';
        if(ct.finish)tooltipHtml+='<div><span style="color:#aaa">Finish:</span> '+ct.finish+'</div>';
        if(ct._elevTransition)tooltipHtml+='<div style="grid-column:1/3;color:#FFD54F">⬍ Elev: '+ct._elevTransition.from+'→'+ct._elevTransition.to+'mm ('+(ct._elevTransition.dir==='up'?'↑':'↓')+ct._elevTransition.diff+'mm)</div>';
        tooltipHtml+='</div>';
      }
    });
  }
  
  // ═══ JUNCTION BOXES TOOLTIP — V9.25 NEW ═══
  if(!hoverElement&&typeof EL_JBOXES!=='undefined'){
    EL_JBOXES.forEach(function(jb){
      if(hoverElement)return;
      var jDist=Math.sqrt((p.x-jb.x)**2+(p.y-jb.y)**2);
      var jHitR=Math.max(mm2px(jb.width||150)/2+4/zm,15/zm);
      if(jDist<jHitR){
        hoverElement=jb;
        var freePorts=0,usedPorts=0;
        if(jb.ports)jb.ports.forEach(function(pp){if(pp.occupied)usedPorts++;else freePorts++;});
        tooltipHtml='<div style="font-weight:700;color:#E65100;margin-bottom:4px;font-size:0.82rem;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:4px">📋 '+(jb.tag||'JB')+' — Junction Box</div>';
        tooltipHtml+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;font-size:0.7rem">';
        if(jb.sizeLabel)tooltipHtml+='<div><span style="color:#aaa">Size:</span> <b>'+jb.sizeLabel+'</b></div>';
        else tooltipHtml+='<div><span style="color:#aaa">Size:</span> <b>'+(jb.width||150)+'×'+(jb.trayDepth||40)+'mm</b></div>';
        if(jb.type)tooltipHtml+='<div><span style="color:#aaa">Type:</span> '+jb.type+'</div>';
        if(jb.juncType)tooltipHtml+='<div><span style="color:#aaa">Junction:</span> '+jb.juncType+'</div>';
        tooltipHtml+='<div><span style="color:#aaa">Elevation:</span> '+(jb.elev||0)+'mm FFL</div>';
        if(jb.service)tooltipHtml+='<div><span style="color:#aaa">Service:</span> '+jb.service+'</div>';
        tooltipHtml+='<div><span style="color:#aaa">Ports:</span> <span style="color:#4CAF50">'+freePorts+' free</span> / <span style="color:#F44336">'+usedPorts+' used</span></div>';
        if(jb._segCount)tooltipHtml+='<div><span style="color:#aaa">Connections:</span> '+jb._segCount+'</div>';
        if(jb._hasElevChange)tooltipHtml+='<div style="grid-column:1/3;color:#FFD54F">⬍ Elevation change: '+jb._elevFrom+'→'+jb._elevTo+'mm (Δ'+jb._elevDiff+'mm)</div>';
        tooltipHtml+='</div>';
      }
    });
  }
  
  // ═══ DISTRIBUTION BOARDS TOOLTIP — V9.25 NEW ═══
  if(!hoverElement&&typeof EL_DBS!=='undefined'){
    EL_DBS.forEach(function(db){
      if(hoverElement)return;
      var dbDist=Math.sqrt((p.x-db.x)**2+(p.y-db.y)**2);
      if(dbDist<20/zm){
        hoverElement=db;
        var dbSys=typeof ELEC_SYS!=='undefined'&&ELEC_SYS[db.sys]?ELEC_SYS[db.sys]:{};
        var cktCount=db.circuits?db.circuits.length:0;
        tooltipHtml='<div style="font-weight:700;color:'+(dbSys.col||'#1A237E')+';margin-bottom:4px;font-size:0.82rem;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:4px">🔌 '+(db.tag||'DB')+' — '+(db.name||'Distribution Board')+'</div>';
        tooltipHtml+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;font-size:0.7rem">';
        if(dbSys.name)tooltipHtml+='<div><span style="color:#aaa">System:</span> <span style="color:'+(dbSys.col||'#333')+'"><b>'+dbSys.name+'</b></span></div>';
        if(db.ways)tooltipHtml+='<div><span style="color:#aaa">Ways:</span> <b>'+db.ways+'</b></div>';
        if(db.incomer)tooltipHtml+='<div><span style="color:#aaa">Incomer:</span> '+db.incomer+'</div>';
        tooltipHtml+='<div><span style="color:#aaa">Circuits:</span> '+cktCount+(db.ways?' / '+db.ways:'')+'</div>';
        tooltipHtml+='<div><span style="color:#aaa">Elevation:</span> '+(db.elev_mm||2400)+'mm FFL</div>';
        if(db._supplyFrom)tooltipHtml+='<div><span style="color:#aaa">Supply:</span> '+db._supplyFrom+'</div>';
        if(db._level)tooltipHtml+='<div><span style="color:#aaa">Level:</span> '+db._level+'</div>';
        if(db._location)tooltipHtml+='<div><span style="color:#aaa">Location:</span> '+db._location+'</div>';
        tooltipHtml+='</div>';
      }
    });
  }
  
  // ═══ LV DEVICES TOOLTIP — V9.25 enhanced ═══
  if(!hoverElement&&typeof LV_DEVICES!=='undefined'){
    LV_DEVICES.forEach(function(lv){
      if(hoverElement)return;
      var dist=Math.sqrt((p.x-lv.x)**2+(p.y-lv.y)**2);
      if(dist<15/zm){
        hoverElement=lv;
        var lvInfo=(typeof LV_DB!=='undefined'&&LV_DB[lv.tp])||{};
        tooltipHtml='<div style="font-weight:700;color:#455A64;margin-bottom:4px;font-size:0.82rem;border-bottom:1px solid rgba(255,255,255,0.2);padding-bottom:4px">🔒 '+(lv.tag||'LV')+' — '+(lvInfo.name||lv.name||lv.tp||'LV Device')+'</div>';
        tooltipHtml+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px 8px;font-size:0.7rem">';
        if(lv.system)tooltipHtml+='<div><span style="color:#aaa">System:</span> '+lv.system+'</div>';
        tooltipHtml+='<div><span style="color:#aaa">Elevation:</span> '+(lv.elev||lv.elev_mm||2400)+'mm FFL</div>';
        if(lv.coverage)tooltipHtml+='<div><span style="color:#aaa">Coverage:</span> '+lv.coverage+'</div>';
        tooltipHtml+='</div>';
      }
    });
  }
  
  // Show/hide tooltip
  var tooltip=document.getElementById('hoverTooltip');
  if(!tooltip){
    tooltip=document.createElement('div');
    tooltip.id='hoverTooltip';
    tooltip.style.cssText='position:fixed;background:rgba(0,0,0,0.92);color:#fff;padding:10px 14px;border-radius:8px;font-size:0.75rem;font-family:Outfit,sans-serif;z-index:100001;pointer-events:none;max-width:380px;box-shadow:0 4px 16px rgba(0,0,0,0.5);line-height:1.6;backdrop-filter:blur(4px)';
    document.body.appendChild(tooltip);
  }
  if(tooltipHtml){
    tooltip.innerHTML=tooltipHtml;
    tooltip.style.display='block';
    // Smart positioning — avoid overflow
    var ttLeft=e.clientX+15,ttTop=e.clientY+15;
    tooltip.style.left=ttLeft+'px';tooltip.style.top=ttTop+'px';
    var ttRect=tooltip.getBoundingClientRect();
    if(ttRect.right>window.innerWidth-10)ttLeft=e.clientX-ttRect.width-10;
    if(ttRect.bottom>window.innerHeight-10)ttTop=e.clientY-ttRect.height-10;
    tooltip.style.left=Math.max(5,ttLeft)+'px';
    tooltip.style.top=Math.max(5,ttTop)+'px';
  }else{
    tooltip.style.display='none';
  }
}else{
  var tooltip=document.getElementById('hoverTooltip');
  if(tooltip)tooltip.style.display='none';
}

// V9.25: DUCT SNAP INDICATOR — Show snap point when holding ASHRAE/fitting tool near duct
window._ductSnapX=undefined;window._ductSnapY=undefined;window._ductSnapAngle=undefined;window._ductSnapType=undefined;
if(tool.t==='item'&&tool.s){
  var _snapDef=ITEM_DEFS[tool.s];
  if(_snapDef&&(_snapDef.cat==='ashrae'||_snapDef.cat==='fit'||_snapDef.cat==='term'||_snapDef.cat==='flex')){
    var _isEP=_isEndpointFitting(tool.s)||_snapDef.cat==='term'||_snapDef.cat==='flex';
    var _isInl=_isInlineFitting(tool.s);
    var _isBd=_isBodyFitting(tool.s);
    if(_isEP){
      // Snap to nearest duct endpoint
      var _bEP=null,_bEPD=80/zm,_bEPDuct=null;
      D.forEach(function(d){
        [{pt:d.start,end:'start'},{pt:d.end,end:'end'}].forEach(function(ep){
          var dist=Math.sqrt((p.x-ep.pt.x)**2+(p.y-ep.pt.y)**2);
          if(dist<_bEPD){_bEPD=dist;_bEP=ep;_bEPDuct=d;}
        });
      });
      if(_bEP&&_bEPDuct){
        window._ductSnapX=_bEP.pt.x;window._ductSnapY=_bEP.pt.y;
        window._ductSnapType='endpoint';
        window._ductSnapAngle=(_bEP.end==='end')?
          Math.atan2(_bEPDuct.end.y-_bEPDuct.start.y,_bEPDuct.end.x-_bEPDuct.start.x):
          Math.atan2(_bEPDuct.start.y-_bEPDuct.end.y,_bEPDuct.start.x-_bEPDuct.end.x);
        document.getElementById('cMode').textContent='🔗 Snap to '+_bEPDuct.tag+' '+_bEP.end+' — Click to place '+_snapDef.lb;
      }
    }else{
      // Snap to nearest duct body centerline (for inline/body fittings)
      var _bBD=null,_bBDist=60/zm,_bBDuct=null;
      D.forEach(function(d){
        var dx5=d.end.x-d.start.x,dy5=d.end.y-d.start.y;
        var lsq5=dx5*dx5+dy5*dy5;if(lsq5<1)return;
        var t5=((p.x-d.start.x)*dx5+(p.y-d.start.y)*dy5)/lsq5;
        if(_isBd){if(t5<0.05||t5>0.95)return;} // Body fittings avoid endpoints
        else{t5=Math.max(0.02,Math.min(0.98,t5));} // Inline can be anywhere
        var projX5=d.start.x+t5*dx5,projY5=d.start.y+t5*dy5;
        var dist5=Math.sqrt((p.x-projX5)**2+(p.y-projY5)**2);
        var hw5=Math.max(mm2px(d.height||200)/2+15/zm,20/zm);
        if(dist5<hw5&&dist5<_bBDist){
          _bBDist=dist5;_bBD={x:projX5,y:projY5};_bBDuct=d;
        }
      });
      if(_bBD&&_bBDuct){
        window._ductSnapX=_bBD.x;window._ductSnapY=_bBD.y;
        window._ductSnapType=_isBd?'body':'inline';
        window._ductSnapAngle=Math.atan2(_bBDuct.end.y-_bBDuct.start.y,_bBDuct.end.x-_bBDuct.start.x);
        document.getElementById('cMode').textContent='🔗 Snap to '+_bBDuct.tag+' body — Click to place '+_snapDef.lb;
      }
    }
    // Draw snap indicator
    if(window._ductSnapX!==undefined){
      cx.save();cx.translate(panX,panY);cx.scale(zm,zm);
      cx.beginPath();cx.arc(window._ductSnapX,window._ductSnapY,8/zm,0,Math.PI*2);
      cx.fillStyle='rgba(76,175,80,0.5)';cx.fill();
      cx.strokeStyle='#4CAF50';cx.lineWidth=2/zm;cx.stroke();
      // Draw direction arrow
      var _sAng=window._ductSnapAngle||0;
      cx.beginPath();
      cx.moveTo(window._ductSnapX+Math.cos(_sAng)*14/zm,window._ductSnapY+Math.sin(_sAng)*14/zm);
      cx.lineTo(window._ductSnapX+Math.cos(_sAng-0.4)*8/zm,window._ductSnapY+Math.sin(_sAng-0.4)*8/zm);
      cx.moveTo(window._ductSnapX+Math.cos(_sAng)*14/zm,window._ductSnapY+Math.sin(_sAng)*14/zm);
      cx.lineTo(window._ductSnapX+Math.cos(_sAng+0.4)*8/zm,window._ductSnapY+Math.sin(_sAng+0.4)*8/zm);
      cx.strokeStyle='#4CAF50';cx.lineWidth=2/zm;cx.stroke();
      cx.restore();
    }
  }
}
if(draggingAnnotation){
  updateDragAnnotation(p);
  return; // Don't process other mousemove handlers while dragging
}
// ═══ PIPE STRETCH PREVIEW ═══
if(window._pipeStretch){
  var _ps=window._pipeStretch;
  // Live preview — move endpoint to cursor
  if(_ps.end==='start'){_ps.pipe.start.x=p.x;_ps.pipe.start.y=p.y;}
  else{_ps.pipe.end.x=p.x;_ps.pipe.end.y=p.y;}
  draw();
  // Draw snap indicators
  cx.save();cx.translate(panX,panY);cx.scale(zm,zm);
  var snapFound=false;
  PP.forEach(function(op){
    if(op===_ps.pipe)return;
    // Check endpoints
    var ds2=Math.sqrt((p.x-op.start.x)**2+(p.y-op.start.y)**2);
    var de2=Math.sqrt((p.x-op.end.x)**2+(p.y-op.end.y)**2);
    // Check pipe body
    var plsq=(op.end.x-op.start.x)**2+(op.end.y-op.start.y)**2;
    if(plsq>1){var t4=Math.max(0,Math.min(1,((p.x-op.start.x)*(op.end.x-op.start.x)+(p.y-op.start.y)*(op.end.y-op.start.y))/plsq));
    var pjx=op.start.x+t4*(op.end.x-op.start.x),pjy=op.start.y+t4*(op.end.y-op.start.y);
    var dp2=Math.sqrt((p.x-pjx)**2+(p.y-pjy)**2);
    if(dp2<12/zm){cx.beginPath();cx.arc(pjx,pjy,6/zm,0,Math.PI*2);cx.strokeStyle='#2E7D32';cx.lineWidth=2/zm;cx.stroke();snapFound=true;}}
    if(ds2<12/zm){cx.beginPath();cx.arc(op.start.x,op.start.y,6/zm,0,Math.PI*2);cx.strokeStyle='#1565C0';cx.lineWidth=2/zm;cx.stroke();snapFound=true;}
    if(de2<12/zm){cx.beginPath();cx.arc(op.end.x,op.end.y,6/zm,0,Math.PI*2);cx.strokeStyle='#D50000';cx.lineWidth=2/zm;cx.stroke();snapFound=true;}
  });
  // Length preview
  var sLen=px2m(Math.sqrt((_ps.pipe.end.x-_ps.pipe.start.x)**2+(_ps.pipe.end.y-_ps.pipe.start.y)**2));
  cx.font='bold '+fsPx(8)+'px JetBrains Mono';cx.fillStyle='#E91E63';cx.textAlign='center';
  cx.fillText('L:'+sLen.toFixed(2)+'m'+(snapFound?' \u2022SNAP':''),p.x,p.y-12/zm);
  cx.restore();
  return;
}
// ═══ PIPE GRIP HOVER CURSOR — show resize cursor when near selected pipe grips ═══
if(selPP&&!pipeDrawActive&&!pendPipe&&!moveMode&&!window._pipeStretch){
  var _gHR=8/zm;
  var _hS=Math.sqrt((p.x-selPP.start.x)**2+(p.y-selPP.start.y)**2);
  var _hE=Math.sqrt((p.x-selPP.end.x)**2+(p.y-selPP.end.y)**2);
  if(_hS<_gHR||_hE<_gHR){cv.style.cursor='crosshair';}
  else if(!spaceDown){/* let default cursor stay */}
}
// Move preview
if(moveMode&&moveStart){
draw();cx.save();cx.translate(panX,panY);cx.scale(zm,zm);
const dx=p.x-moveStart.x,dy=p.y-moveStart.y;
cx.strokeStyle='#2196F3';cx.lineWidth=1.5;cx.setLineDash([4,3]);
cx.beginPath();cx.moveTo(moveStart.x,moveStart.y);cx.lineTo(p.x,p.y);cx.stroke();cx.setLineDash([]);
// Distance label on move line
var moveDist=px2m(Math.sqrt(dx*dx+dy*dy))*1000;
if(moveDist>5){cx.font='bold '+fsPx(7)+'px "JetBrains Mono"';cx.fillStyle='rgba(33,150,243,0.9)';
cx.textAlign='center';cx.fillText(Math.round(moveDist)+'mm',(moveStart.x+p.x)/2,(moveStart.y+p.y)/2-8/zm);}
// Ghost preview of moved items
cx.globalAlpha=0.4;
if(moveTargets){
moveTargets.items.forEach(mi=>{cx.strokeStyle='#2196F3';cx.strokeRect(mi.x+dx-8,mi.y+dy-8,16,16);});
moveTargets.ducts.forEach(md=>{cx.beginPath();cx.moveTo(md.start.x+dx,md.start.y+dy);cx.lineTo(md.end.x+dx,md.end.y+dy);cx.stroke();});
moveTargets.texts.forEach(mt=>{cx.fillStyle='#2196F3';cx.font=fsPx(8)+'px Outfit';cx.fillText('T',mt.x+dx,mt.y+dy);});
// Fixture/Sprinkler ghosts — red circles with triangle
if(moveTargets.fixtures)moveTargets.fixtures.forEach(function(f){
var nx=f.x+dx,ny=f.y+dy;
var info=PLUMB_FIX[f.fxType];
var isSpk=info&&info._isSprinkler;
cx.strokeStyle=isSpk?'#D50000':'#5D4037';cx.lineWidth=1.5/zm;
cx.beginPath();cx.arc(nx,ny,isSpk?8/zm:10/zm,0,Math.PI*2);cx.stroke();
if(isSpk){
cx.fillStyle='#D50000';cx.beginPath();
cx.moveTo(nx-4/zm,ny+2/zm);cx.lineTo(nx+4/zm,ny+2/zm);cx.lineTo(nx,ny+8/zm);cx.closePath();cx.fill();
cx.fillStyle='#D50000';cx.font='bold '+fsPx(5)+'px Outfit';cx.textAlign='center';cx.textBaseline='top';
cx.fillText(f.tag||'',nx,ny+9/zm);
// ═══ LIVE DISTANCE TO WALLS/SURFACES during sprinkler move ═══
cx.globalAlpha=1;
var _dists=[];
// Check distance to Area boundaries (walls)
if(AREAS)AREAS.forEach(function(area){
  if(!area.pts||area.pts.length<2)return;
  for(var ai=0;ai<area.pts.length;ai++){
    var aj=(ai+1)%area.pts.length;
    var wx1=area.pts[ai].x,wy1=area.pts[ai].y,wx2=area.pts[aj].x,wy2=area.pts[aj].y;
    var wlsq=(wx2-wx1)**2+(wy2-wy1)**2;if(wlsq<1)continue;
    var wt=Math.max(0,Math.min(1,((nx-wx1)*(wx2-wx1)+(ny-wy1)*(wy2-wy1))/wlsq));
    var wpx=wx1+wt*(wx2-wx1),wpy=wy1+wt*(wy2-wy1);
    var wd=Math.sqrt((nx-wpx)**2+(ny-wpy)**2);
    var wdMm=px2m(wd)*1000;
    if(wdMm<5000)_dists.push({px:wpx,py:wpy,d:wdMm,type:'wall',label:'Wall'});
  }
});
// Check distance to duct centerlines (as reference surfaces)
D.forEach(function(dd){
  var dlsq=(dd.end.x-dd.start.x)**2+(dd.end.y-dd.start.y)**2;if(dlsq<1)return;
  var dt=Math.max(0,Math.min(1,((nx-dd.start.x)*(dd.end.x-dd.start.x)+(ny-dd.start.y)*(dd.end.y-dd.start.y))/dlsq));
  var dpx=dd.start.x+dt*(dd.end.x-dd.start.x),dpy=dd.start.y+dt*(dd.end.y-dd.start.y);
  var dd2=Math.sqrt((nx-dpx)**2+(ny-dpy)**2);
  var ddMm=px2m(dd2)*1000;
  if(ddMm<4000)_dists.push({px:dpx,py:dpy,d:ddMm,type:'duct',label:dd.type?.toUpperCase()||'Duct'});
});
// Check distance to nearest fire pipes
PP.forEach(function(pp){
  if(pp.sys!=='FSM'&&pp.sys!=='FSB')return;
  var plsq=(pp.end.x-pp.start.x)**2+(pp.end.y-pp.start.y)**2;if(plsq<1)return;
  var pt=Math.max(0,Math.min(1,((nx-pp.start.x)*(pp.end.x-pp.start.x)+(ny-pp.start.y)*(pp.end.y-pp.start.y))/plsq));
  var ppx=pp.start.x+pt*(pp.end.x-pp.start.x),ppy=pp.start.y+pt*(pp.end.y-pp.start.y);
  var pd=px2m(Math.sqrt((nx-ppx)**2+(ny-ppy)**2))*1000;
  if(pd<3000)_dists.push({px:ppx,py:ppy,d:pd,type:'pipe',label:pp.tag||'Pipe'});
});
// Check distance to other sprinklers
PX.forEach(function(ox){
  if(ox.id===f.id)return;
  var oinfo=PLUMB_FIX[ox.fxType];if(!oinfo||!oinfo._isSprinkler)return;
  var od=px2m(Math.sqrt((nx-ox.x)**2+(ny-ox.y)**2))*1000;
  if(od<5000)_dists.push({px:ox.x,py:ox.y,d:od,type:'spk',label:ox.tag||'SPK'});
});
// Sort by distance and show nearest 4
_dists.sort(function(a,b){return a.d-b.d;});
var _showDists=_dists.slice(0,4);
_showDists.forEach(function(sd){
  // Dimension line - THICK AND BRIGHT
  var dcol=sd.type==='wall'?'#1976D2':sd.type==='pipe'?'#F44336':sd.type==='spk'?'#FF6F00':'#388E3C';
  cx.strokeStyle=dcol;cx.lineWidth=3/zm;cx.setLineDash([]); // SOLID LINE, NO DASH
  cx.beginPath();cx.moveTo(nx,ny);cx.lineTo(sd.px,sd.py);cx.stroke();
  // Tick marks at ends - THICKER
  var dAng=Math.atan2(sd.py-ny,sd.px-nx);
  var perpAng=dAng+Math.PI/2;var tkLen=6/zm; // Longer tick marks
  cx.lineWidth=3/zm;cx.strokeStyle=dcol; // THICKER ticks
  cx.beginPath();cx.moveTo(nx+Math.cos(perpAng)*tkLen,ny+Math.sin(perpAng)*tkLen);
  cx.lineTo(nx-Math.cos(perpAng)*tkLen,ny-Math.sin(perpAng)*tkLen);cx.stroke();
  cx.beginPath();cx.moveTo(sd.px+Math.cos(perpAng)*tkLen,sd.py+Math.sin(perpAng)*tkLen);
  cx.lineTo(sd.px-Math.cos(perpAng)*tkLen,sd.py-Math.sin(perpAng)*tkLen);cx.stroke();
  // Distance label at midpoint - BIGGER AND BOLDER
  var lx=(nx+sd.px)/2,ly=(ny+sd.py)/2;
  // White background for better visibility
  cx.fillStyle='rgba(255,255,255,0.9)';
  var txtWidth=60/zm;
  cx.fillRect(lx-txtWidth/2,ly-8/zm,txtWidth,16/zm);
  cx.fillStyle=dcol;cx.font='bold '+Math.max(3,ductLabelSize/zm)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='bottom';
  cx.fillText(Math.round(sd.d)+'mm',lx,ly-1/zm);
  cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';cx.fillStyle=dcol;cx.textBaseline='top';
  cx.fillText(sd.label,lx,ly+1/zm);
});
// Store distances for auto-measurement on drop (DISABLED — user requested no measurement lines between fixtures)
// window._spkMoveDists=_showDists;
window._spkMoveDists=null;
window._spkMoveTarget=f;window._spkMoveDelta={dx:dx,dy:dy};
}
});
// Pipe ghosts
if(moveTargets.pipes)moveTargets.pipes.forEach(function(pp){
cx.strokeStyle='#795548';cx.lineWidth=2/zm;
cx.beginPath();cx.moveTo(pp.start.x+dx,pp.start.y+dy);cx.lineTo(pp.end.x+dx,pp.end.y+dy);cx.stroke();});
// Valve ghosts
if(moveTargets.valves)moveTargets.valves.forEach(function(v){
cx.strokeStyle='#E65100';cx.lineWidth=1.5/zm;
cx.beginPath();cx.arc(v.x+dx,v.y+dy,6/zm,0,Math.PI*2);cx.stroke();});
}
cx.globalAlpha=1;
// Alignment guides during move — check FIRST fixture position
if(moveTargets&&alignGuides.active){
var firstFx=moveTargets.fixtures&&moveTargets.fixtures[0];
var firstIt=moveTargets.items&&moveTargets.items[0];
var checkPt=firstFx?{x:firstFx.x+dx,y:firstFx.y+dy,id:firstFx.id}:
firstIt?{x:firstIt.x+dx,y:firstIt.y+dy,id:firstIt.id}:null;
if(checkPt){drawAlignmentGuides(checkPt.x,checkPt.y,checkPt.id);}
}
cx.restore();return;}
// Rubber-band selection box
if(selBoxStart&&tool.t==='sel'&&e.buttons===1){selBox={x:Math.min(selBoxStart.x,p.x),y:Math.min(selBoxStart.y,p.y),w:Math.abs(p.x-selBoxStart.x),h:Math.abs(p.y-selBoxStart.y)};draw();}
// Redraw for raceway/ctray preview line
if(rwDrawMode&&rwDrawStart){draw();}
lastCursorPos={x:p.x,y:p.y};lastScreenPos={x:e.offsetX,y:e.offsetY};document.getElementById('mP').textContent=Math.round(p.x)+','+Math.round(p.y);if(zoomWinOn)updateZoomWin();
// ═══ LIVE GHOST PREVIEW — trigger redraw during placement modes ═══
if(tool.t==='fixture'||tool.t==='valve'||tool.t==='elec_socket'||tool.t==='elec_light'||tool.t==='elec_db'||tool.t==='elec_condfit'||tool.t==='elec_jb'||tool.t==='elec_floorpanel'||tool.t==='lv_device'||tool.t==='ctray_junction'||tool.t==='trunk_junction'||archDrawMode||archModifyMode){
  draw();
}
// Redraw when sprinklers selected for pipe-highlight connect indicator
if(typeof _spkManualConnectMode==='function'&&_spkManualConnectMode()){draw();}
// ═══ PIPE CONNECT MODE — highlight header pipe ═══
if(window._connectHeader&&tool.t==='pipeConnect'){
  draw();
  cx.save();cx.translate(panX,panY);cx.scale(zm,zm);
  var _hdr=window._connectHeader.pipe;
  // Draw thick green glow on header pipe
  cx.strokeStyle='#00E676';cx.lineWidth=Math.max(4,6/zm);cx.setLineDash([]);
  cx.beginPath();cx.moveTo(_hdr.start.x,_hdr.start.y);cx.lineTo(_hdr.end.x,_hdr.end.y);cx.stroke();
  cx.strokeStyle='#00C853';cx.lineWidth=Math.max(2,3/zm);cx.setLineDash([6/zm,3/zm]);
  cx.beginPath();cx.moveTo(_hdr.start.x,_hdr.start.y);cx.lineTo(_hdr.end.x,_hdr.end.y);cx.stroke();
  cx.setLineDash([]);
  // Label
  cx.font='bold '+Math.max(8,10/zm)+'px Outfit';cx.fillStyle='#00C853';cx.textAlign='center';
  var _hmx=(_hdr.start.x+_hdr.end.x)/2,_hmy=(_hdr.start.y+_hdr.end.y)/2;
  cx.fillText('HEADER: '+_hdr.tag,_hmx,_hmy-10/zm);
  cx.fillStyle='#333';cx.font=Math.max(6,8/zm)+'px Outfit';
  cx.fillText('Click branch pipe to connect',_hmx,_hmy+12/zm);
  cx.restore();
}
// PIPE DYNAMIC LINE: Update pending pipe endpoint
if(pendPipe&&pendPipe.start){
const sn=snap(pendPipe.start.x,pendPipe.start.y,p.x,p.y);
pendPipe.end={x:sn.x,y:sn.y};
draw();
// ═══ PIPE SNAP GUIDE: Show green indicator when near a target pipe ═══
cx.save();cx.translate(panX,panY);cx.scale(zm,zm);
var _snapPipe=null,_snapDist=8,_snapPx=0,_snapPy=0;
PP.forEach(function(op){
  if(op.sys===pendPipe.sys||op===pendPipe)return;
  // Also snap to same-family pipes (FSB→FSM, FSM→FSB, FSD→FSM etc)
  var isFire=(pendPipe.sys==='FSD'||pendPipe.sys==='FSB'||pendPipe.sys==='FSM');
  var opFire=(op.sys==='FSD'||op.sys==='FSB'||op.sys==='FSM');
  if(!isFire&&op.sys!==pendPipe.sys)return;
  if(isFire&&!opFire)return;
  var lsq=(op.end.x-op.start.x)**2+(op.end.y-op.start.y)**2;if(lsq<1)return;
  var t3=Math.max(0,Math.min(1,((sn.x-op.start.x)*(op.end.x-op.start.x)+(sn.y-op.start.y)*(op.end.y-op.start.y))/lsq));
  var px3=op.start.x+t3*(op.end.x-op.start.x),py3=op.start.y+t3*(op.end.y-op.start.y);
  var d3=Math.sqrt((sn.x-px3)**2+(sn.y-py3)**2);
  if(d3<_snapDist){_snapDist=d3;_snapPipe=op;_snapPx=px3;_snapPy=py3;}
});
if(_snapPipe){
  // Green snap circle at connection point
  cx.beginPath();cx.arc(_snapPx,_snapPy,8/zm,0,Math.PI*2);
  cx.fillStyle='rgba(76,175,80,0.25)';cx.fill();
  cx.strokeStyle='#4CAF50';cx.lineWidth=2.5/zm;cx.stroke();
  // Snap line from cursor to point
  cx.strokeStyle='rgba(76,175,80,0.6)';cx.lineWidth=1.5/zm;cx.setLineDash([4/zm,3/zm]);
  cx.beginPath();cx.moveTo(sn.x,sn.y);cx.lineTo(_snapPx,_snapPy);cx.stroke();cx.setLineDash([]);
  // Label
  cx.fillStyle='#2E7D32';cx.font='bold '+fsPx(5)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='bottom';
  cx.fillText('⊕ Snap → '+(_snapPipe.tag||_snapPipe.sys),_snapPx,_snapPy-10/zm);
  cx.fillStyle='#4CAF50';cx.font=Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';
  cx.fillText(Math.round(px2m(_snapDist)*1000)+'mm',_snapPx,_snapPy-5/zm);
}
cx.restore();
}
// DYNAMIC LINE: Update pending duct endpoint (uses snap - respects ortho toggle)
if(pendEndpoint&&pendEndpoint.start){
var _dsn=snap(pendEndpoint.start.x,pendEndpoint.start.y,p.x,p.y);
pendEndpoint.end={x:_dsn.x,y:_dsn.y};
// Update angle and length display
document.getElementById('aI').textContent=_dsn.a+'\u00B0';
const segLen=px2m(Math.sqrt((_dsn.x-pendEndpoint.start.x)**2+(_dsn.y-pendEndpoint.start.y)**2));
document.getElementById('lI').textContent=segLen.toFixed(2)+'m';
draw();
}
// Highlight nearest connector on hover
if(tool.t==='sel'&&!pendD&&!dragConn&&!moveMode&&!editCmd){
const hoverConn=findNearestConnector(p.x,p.y,15);
if(hoverConn){
cv.style.cursor='pointer';
// Draw connector dot (on next frame via requestAnimationFrame to avoid flicker)
window._hoverConn=hoverConn;
}else{window._hoverConn=null;if(!spaceDown){
  if(_secGripHover)cv.style.cursor='grab';
  else if(_secGripDrag)cv.style.cursor='grabbing';
  else cv.style.cursor='crosshair';}}
}
// Drag duct label
if(dragLabel&&dragLabelStart){dragLabel._labelOx=dragLabelStart.ox+(p.x-dragLabelStart.x);dragLabel._labelOy=dragLabelStart.oy+(p.y-dragLabelStart.y);draw();return;}
// OSnap preview in scale mode
if(scMode){const sn=oSnap(p.x,p.y,30);draw();cx.save();cx.translate(panX,panY);cx.scale(zm,zm);if(sn){cx.lineWidth=2/zm;if(sn.type==='End'||sn.type==='MeasEnd'||sn.type==='Corner'){cx.strokeStyle='#f44336';cx.strokeRect(sn.x-6/zm,sn.y-6/zm,12/zm,12/zm);}else if(sn.type==='Mid'){cx.strokeStyle='#ff9800';cx.beginPath();cx.moveTo(sn.x,sn.y-7/zm);cx.lineTo(sn.x+7/zm,sn.y+5/zm);cx.lineTo(sn.x-7/zm,sn.y+5/zm);cx.closePath();cx.stroke();}else if(sn.type==='Grid'){cx.strokeStyle='#9C27B0';cx.lineWidth=1/zm;cx.beginPath();cx.moveTo(sn.x-5/zm,sn.y);cx.lineTo(sn.x+5/zm,sn.y);cx.moveTo(sn.x,sn.y-5/zm);cx.lineTo(sn.x,sn.y+5/zm);cx.stroke();}else{cx.strokeStyle='#4caf50';cx.beginPath();cx.arc(sn.x,sn.y,6/zm,0,Math.PI*2);cx.stroke();}cx.font='bold '+Math.max(7,8/zm)+'px "JetBrains Mono"';cx.fillStyle='rgba(0,0,0,0.7)';cx.textAlign='left';cx.fillText(sn.type,sn.x+10/zm,sn.y-2/zm);}else{cx.strokeStyle='rgba(244,67,54,0.5)';cx.lineWidth=1/zm;cx.beginPath();cx.arc(p.x,p.y,4/zm,0,Math.PI*2);cx.stroke();}if(scPts.length===1){cx.strokeStyle='rgba(244,67,54,0.5)';cx.lineWidth=1.5/zm;cx.setLineDash([4/zm,4/zm]);cx.beginPath();cx.moveTo(scPts[0].x,scPts[0].y);cx.lineTo(sn?sn.x:p.x,sn?sn.y:p.y);cx.stroke();cx.setLineDash([]);
// Show live distance during scale
var scEp=sn||p;var scDx=scEp.x-scPts[0].x,scDy=scEp.y-scPts[0].y,scPxD=Math.sqrt(scDx*scDx+scDy*scDy);
var scFS=Math.max(7,9/zm);cx.font='bold '+scFS+'px "JetBrains Mono"';cx.fillStyle='rgba(244,67,54,0.9)';cx.textAlign='center';
cx.fillText(scPxD.toFixed(1)+'px',(scPts[0].x+scEp.x)/2,(scPts[0].y+scEp.y)/2-10/zm);
}cx.restore();return;}
// OSnap preview in measure mode
if(measMode){const sn=oSnap(p.x,p.y,25);draw();cx.save();cx.translate(panX,panY);cx.scale(zm,zm);
if(sn){cx.lineWidth=2/zm;if(sn.type==='End'||sn.type==='MeasEnd'||sn.type==='Corner'){cx.strokeStyle='#2E7D32';cx.strokeRect(sn.x-6/zm,sn.y-6/zm,12/zm,12/zm);}else if(sn.type==='Mid'){cx.strokeStyle='#ff9800';cx.beginPath();cx.moveTo(sn.x,sn.y-7/zm);cx.lineTo(sn.x+7/zm,sn.y+5/zm);cx.lineTo(sn.x-7/zm,sn.y+5/zm);cx.closePath();cx.stroke();}else if(sn.type==='Grid'){cx.strokeStyle='#9C27B0';cx.lineWidth=1/zm;cx.beginPath();cx.moveTo(sn.x-5/zm,sn.y);cx.lineTo(sn.x+5/zm,sn.y);cx.moveTo(sn.x,sn.y-5/zm);cx.lineTo(sn.x,sn.y+5/zm);cx.stroke();}else if(sn.type==='Socket'||sn.type==='DB'||sn.type==='LV'||sn.type==='JBox'){cx.strokeStyle='#1565C0';cx.beginPath();cx.arc(sn.x,sn.y,6/zm,0,Math.PI*2);cx.stroke();cx.beginPath();cx.moveTo(sn.x-4/zm,sn.y-4/zm);cx.lineTo(sn.x+4/zm,sn.y+4/zm);cx.moveTo(sn.x+4/zm,sn.y-4/zm);cx.lineTo(sn.x-4/zm,sn.y+4/zm);cx.stroke();}else{cx.strokeStyle='#2E7D32';cx.beginPath();cx.arc(sn.x,sn.y,6/zm,0,Math.PI*2);cx.stroke();}cx.font='bold '+Math.max(7,8/zm)+'px "JetBrains Mono"';cx.fillStyle='rgba(46,125,50,0.8)';cx.textAlign='left';cx.fillText(sn.type,sn.x+10/zm,sn.y-2/zm);}
if(measPts.length>=1){
  var ep=sn||p;
  
  // Apply ortho mode to preview if enabled
  if(orthoMode&&measPts.length>0){
    var lastPt=measPts[measPts.length-1];
    var dx=ep.x-lastPt.x;
    var dy=ep.y-lastPt.y;
    // Snap to nearest orthogonal direction
    if(Math.abs(dx)>Math.abs(dy)){
      ep={x:ep.x,y:lastPt.y}; // Horizontal
    }else{
      ep={x:lastPt.x,y:ep.y}; // Vertical
    }
  }
  
  // Draw all previous segments (in bright green)
  cx.strokeStyle='#4CAF50';cx.lineWidth=3/zm;
  for(var i=0;i<measPts.length-1;i++){
    cx.beginPath();
    cx.moveTo(measPts[i].x,measPts[i].y);
    cx.lineTo(measPts[i+1].x,measPts[i+1].y);
    cx.stroke();
    
    // Distance label on each segment
    var midX=(measPts[i].x+measPts[i+1].x)/2;
    var midY=(measPts[i].y+measPts[i+1].y)/2;
    var segDist=px2m(Math.sqrt((measPts[i+1].x-measPts[i].x)**2+(measPts[i+1].y-measPts[i].y)**2));
    cx.fillStyle='rgba(255,255,255,0.95)';
    cx.fillRect(midX-25/zm,midY-6/zm,50/zm,12/zm);
    cx.fillStyle='#2E7D32';
    cx.font='bold '+fsPx(5)+'px JetBrains Mono';
    cx.textAlign='center';cx.textBaseline='middle';
    cx.fillText(segDist.toFixed(3)+'m',midX,midY);
  }
  
  // Draw current preview line (dashed, lighter)
  var lastPt=measPts[measPts.length-1];
  cx.strokeStyle='#81C784';cx.lineWidth=2/zm;cx.setLineDash([5/zm,3/zm]);
  cx.beginPath();cx.moveTo(lastPt.x,lastPt.y);cx.lineTo(ep.x,ep.y);cx.stroke();cx.setLineDash([]);
  
  // Live distance for current segment
  var currDist=px2m(Math.sqrt((ep.x-lastPt.x)**2+(ep.y-lastPt.y)**2));
  var currMidX=(lastPt.x+ep.x)/2;
  var currMidY=(lastPt.y+ep.y)/2;
  cx.fillStyle='rgba(255,255,255,0.95)';
  cx.fillRect(currMidX-30/zm,currMidY-7/zm,60/zm,14/zm);
  cx.fillStyle='#FF6F00';
  cx.font='bold '+Math.max(3,ductLabelSize/zm)+'px JetBrains Mono';
  cx.textAlign='center';cx.textBaseline='middle';
  cx.fillText(currDist.toFixed(3)+'m',currMidX,currMidY);
  
  // Green dots at all points
  measPts.forEach(function(pt,idx){
    cx.fillStyle='#2E7D32';cx.beginPath();cx.arc(pt.x,pt.y,4/zm,0,Math.PI*2);cx.fill();
    // Point number
    cx.fillStyle='#fff';cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px Arial';
    cx.textAlign='center';cx.textBaseline='middle';
    cx.fillText(''+(idx+1),pt.x,pt.y);
  });
  
  // Preview endpoint
  cx.fillStyle='#FF6F00';cx.beginPath();cx.arc(ep.x,ep.y,4/zm,0,Math.PI*2);cx.fill();
}
cx.restore();return;}
// ═══ ZOOM WINDOW PREVIEW RECTANGLE ═══
if(window._zoomWindowMode&&window._zoomPt1){draw();cx.save();cx.translate(panX,panY);cx.scale(zm,zm);
var zwP2=p;
var zwX1=Math.min(window._zoomPt1.x,zwP2.x),zwY1=Math.min(window._zoomPt1.y,zwP2.y);
var zwX2=Math.max(window._zoomPt1.x,zwP2.x),zwY2=Math.max(window._zoomPt1.y,zwP2.y);
var zwW=zwX2-zwX1,zwH=zwY2-zwY1;
// Darken outside area for focus effect
cx.fillStyle='rgba(0,0,0,0.15)';
cx.fillRect(zwX1-9999,zwY1-9999,9999,zwH+18000);cx.fillRect(zwX2,zwY1-9999,9999,zwH+18000);
cx.fillRect(zwX1,zwY1-9999,zwW,9999);cx.fillRect(zwX1,zwY2,zwW,9999);
// Bright blue rectangle border
cx.strokeStyle='#1565C0';cx.lineWidth=2.5/zm;cx.setLineDash([8/zm,4/zm]);
cx.strokeRect(zwX1,zwY1,zwW,zwH);cx.setLineDash([]);
// Inner glow
cx.strokeStyle='rgba(21,101,192,0.3)';cx.lineWidth=6/zm;
cx.strokeRect(zwX1,zwY1,zwW,zwH);
// Corner markers — solid blue squares
var cmSz=5/zm;cx.fillStyle='#1565C0';
[[zwX1,zwY1],[zwX2,zwY1],[zwX2,zwY2],[zwX1,zwY2]].forEach(function(c){
cx.fillRect(c[0]-cmSz/2,c[1]-cmSz/2,cmSz,cmSz);
});
// Dimension labels on edges
if(zwW>10/zm&&zwH>10/zm){
var _zwWmm=(px2m(zwW)*1000).toFixed(0);
var _zwHmm=(px2m(zwH)*1000).toFixed(0);
// Calculate preview zoom percentage
var _pvZm=Math.min(cv.width/zwW,cv.height/zwH)*0.95;
_pvZm=Math.max(0.1,Math.min(200,_pvZm));
var _pvPct=(_pvZm*100).toFixed(0);
cx.font='bold '+Math.max(3,ductLabelSize/zm)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='top';
// Width label (top)
cx.fillStyle='rgba(255,255,255,0.85)';
var _twW=cx.measureText(_zwWmm+'mm').width+6/zm;
cx.fillRect((zwX1+zwX2)/2-_twW/2,zwY1-12/zm,_twW,9/zm);
cx.fillStyle='#0D47A1';cx.fillText(_zwWmm+'mm',(zwX1+zwX2)/2,zwY1-11/zm);
// Height label (right)
cx.save();cx.translate(zwX2+4/zm,(zwY1+zwY2)/2);cx.rotate(Math.PI/2);
cx.fillStyle='rgba(255,255,255,0.85)';
var _thW=cx.measureText(_zwHmm+'mm').width+6/zm;
cx.fillRect(-_thW/2,-9/zm,_thW,9/zm);
cx.fillStyle='#0D47A1';cx.fillText(_zwHmm+'mm',0,-8/zm);cx.restore();
// Zoom preview label (center)
cx.font='bold '+fsPx(8)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='middle';
cx.fillStyle='rgba(21,101,192,0.15)';
var _zlW=cx.measureText('→ '+_pvPct+'%').width+10/zm;
cx.fillRect((zwX1+zwX2)/2-_zlW/2,(zwY1+zwY2)/2-6/zm,_zlW,12/zm);
cx.fillStyle='#1565C0';cx.fillText('\u2192 '+_pvPct+'%',(zwX1+zwX2)/2,(zwY1+zwY2)/2);
}
// Crosshair at cursor
cx.strokeStyle='rgba(21,101,192,0.5)';cx.lineWidth=lwThin();
cx.beginPath();cx.moveTo(zwP2.x-15/zm,zwP2.y);cx.lineTo(zwP2.x+15/zm,zwP2.y);cx.stroke();
cx.beginPath();cx.moveTo(zwP2.x,zwP2.y-15/zm);cx.lineTo(zwP2.x,zwP2.y+15/zm);cx.stroke();
// Dimensions label
if(zwW>10/zm&&zwH>10/zm){
var zwMW=px2m(zwW),zwMH=px2m(zwH);
var zwFS=Math.max(7,9/zm);cx.font='bold '+zwFS+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
var zwTxt=(zwMW>=1?zwMW.toFixed(2)+'m':Math.round(zwMW*1000)+'mm')+' \u00D7 '+(zwMH>=1?zwMH.toFixed(2)+'m':Math.round(zwMH*1000)+'mm');
var zwTW=cx.measureText(zwTxt).width+8/zm;
var zwCX=(zwX1+zwX2)/2,zwCY=(zwY1+zwY2)/2;
cx.fillStyle='rgba(255,255,255,0.92)';cx.fillRect(zwCX-zwTW/2,zwCY-zwFS/2-2/zm,zwTW,zwFS+4/zm);
cx.strokeStyle='#1565C0';cx.lineWidth=lwThin();cx.strokeRect(zwCX-zwTW/2,zwCY-zwFS/2-2/zm,zwTW,zwFS+4/zm);
cx.fillStyle='#0D47A1';cx.fillText(zwTxt,zwCX,zwCY);
// Zoom level preview
var previewZm=Math.min(cv.width/zwW,cv.height/zwH)*0.92;
cx.font=(zwFS*0.8)+'px "JetBrains Mono"';cx.fillStyle='rgba(21,101,192,0.7)';
cx.fillText('\uD83D\uDD0D '+(previewZm*100).toFixed(0)+'%',zwCX,zwCY+zwFS*1.2);
}
cx.restore();return;}
// ═══ REF LINE RUBBER BAND ═══
if(refLineMode&&refLinePts.length===1){draw();cx.save();cx.translate(panX,panY);cx.scale(zm,zm);
var rlSn=oSnap(p.x,p.y,25);var rlEp=rlSn||p;
if(rlSn){cx.lineWidth=2.5/zm;cx.strokeStyle='#00E676';cx.beginPath();cx.arc(rlSn.x,rlSn.y,6/zm,0,Math.PI*2);cx.stroke();
cx.lineWidth=1/zm;cx.setLineDash([2/zm,2/zm]);cx.beginPath();cx.moveTo(rlSn.x-12/zm,rlSn.y);cx.lineTo(rlSn.x+12/zm,rlSn.y);cx.moveTo(rlSn.x,rlSn.y-12/zm);cx.lineTo(rlSn.x,rlSn.y+12/zm);cx.stroke();cx.setLineDash([]);
cx.fillStyle='#00E676';cx.font='bold '+fsPx(5)+'px JetBrains Mono';cx.textAlign='left';cx.textBaseline='bottom';cx.fillText('⊙ '+rlSn.type,rlSn.x+8/zm,rlSn.y-4/zm);}
// Preview line with current style
cx.strokeStyle=refLineStyle.color;cx.lineWidth=refLineStyle.width/zm;
cx.setLineDash(getDashArray(refLineStyle.dash,refLineStyle.width,zm));
cx.beginPath();cx.moveTo(refLinePts[0].x,refLinePts[0].y);cx.lineTo(rlEp.x,rlEp.y);cx.stroke();cx.setLineDash([]);
// Length label
var rlDx=rlEp.x-refLinePts[0].x,rlDy=rlEp.y-refLinePts[0].y;
var rlLen=px2m(Math.sqrt(rlDx*rlDx+rlDy*rlDy))*1000;
cx.fillStyle=refLineStyle.color;cx.font='bold '+Math.max(3,ductLabelSize/zm)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='bottom';
cx.fillText(Math.round(rlLen)+'mm',(refLinePts[0].x+rlEp.x)/2,(refLinePts[0].y+rlEp.y)/2-6/zm);
// Start point marker
cx.fillStyle=refLineStyle.color;cx.beginPath();cx.arc(refLinePts[0].x,refLinePts[0].y,3/zm,0,Math.PI*2);cx.fill();
cx.restore();return;}
if(areaMode==='rect'&&rectDragStart){draw();cx.save();cx.translate(panX,panY);cx.scale(zm,zm);
const sn=oSnap(p.x,p.y,25);const ep=sn||p;
if(sn){cx.lineWidth=2.5/zm;cx.strokeStyle='#00E676';cx.beginPath();cx.arc(sn.x,sn.y,6/zm,0,Math.PI*2);cx.stroke();
// Crosshair at snap point
cx.lineWidth=1/zm;cx.setLineDash([2/zm,2/zm]);
cx.beginPath();cx.moveTo(sn.x-12/zm,sn.y);cx.lineTo(sn.x+12/zm,sn.y);cx.moveTo(sn.x,sn.y-12/zm);cx.lineTo(sn.x,sn.y+12/zm);cx.stroke();cx.setLineDash([]);
// Snap type label
cx.fillStyle='#00E676';cx.font='bold '+fsPx(5)+'px JetBrains Mono';cx.textAlign='left';cx.textBaseline='bottom';
cx.fillText('⊙ '+sn.type,sn.x+8/zm,sn.y-4/zm);}
cx.strokeStyle='#00695C';cx.lineWidth=1.5;cx.setLineDash([5,3]);
cx.strokeRect(rectDragStart.x,rectDragStart.y,ep.x-rectDragStart.x,ep.y-rectDragStart.y);cx.setLineDash([]);
cx.fillStyle='rgba(0,105,92,0.08)';cx.fillRect(rectDragStart.x,rectDragStart.y,ep.x-rectDragStart.x,ep.y-rectDragStart.y);
const pixA=Math.abs((ep.x-rectDragStart.x)*(ep.y-rectDragStart.y));const m2=pixA/(ppm*ppm);
cx.font='bold '+fsPx(10)+'px "JetBrains Mono"';cx.fillStyle='rgba(0,105,92,0.9)';cx.textAlign='center';
cx.fillText(m2.toFixed(2)+' m²',(rectDragStart.x+ep.x)/2,(rectDragStart.y+ep.y)/2);
const w2=px2m(Math.abs(ep.x-rectDragStart.x)),h2=px2m(Math.abs(ep.y-rectDragStart.y));
cx.font=fsPx(7)+'px "JetBrains Mono"';cx.fillText(w2.toFixed(2)+'m × '+h2.toFixed(2)+'m',(rectDragStart.x+ep.x)/2,(rectDragStart.y+ep.y)/2+12/zm);
cx.restore();return;}
if(areaMode&&areaPts.length>0){draw();cx.save();cx.translate(panX,panY);cx.scale(zm,zm);
const sn=oSnap(p.x,p.y,25);const ep=sn||p;
if(sn){cx.lineWidth=2.5/zm;cx.strokeStyle='#00E676';cx.beginPath();cx.arc(sn.x,sn.y,6/zm,0,Math.PI*2);cx.stroke();
cx.lineWidth=1/zm;cx.setLineDash([2/zm,2/zm]);
cx.beginPath();cx.moveTo(sn.x-12/zm,sn.y);cx.lineTo(sn.x+12/zm,sn.y);cx.moveTo(sn.x,sn.y-12/zm);cx.lineTo(sn.x,sn.y+12/zm);cx.stroke();cx.setLineDash([]);
cx.fillStyle='#00E676';cx.font='bold '+fsPx(5)+'px JetBrains Mono';cx.textAlign='left';cx.textBaseline='bottom';
cx.fillText('⊙ '+sn.type,sn.x+8/zm,sn.y-4/zm);}
if(areaMode==='poly'){
cx.strokeStyle='#00695C';cx.lineWidth=1.5;cx.setLineDash([5,3]);
cx.beginPath();cx.moveTo(areaPts[0].x,areaPts[0].y);
for(let i=1;i<areaPts.length;i++)cx.lineTo(areaPts[i].x,areaPts[i].y);
cx.lineTo(ep.x,ep.y);cx.stroke();cx.setLineDash([]);
if(areaPts.length>=2){cx.strokeStyle='rgba(0,105,92,0.3)';cx.setLineDash([2,4]);cx.beginPath();cx.moveTo(ep.x,ep.y);cx.lineTo(areaPts[0].x,areaPts[0].y);cx.stroke();cx.setLineDash([]);
const tmpPts=[...areaPts,ep];const pixA=calcPolyArea(tmpPts);const m2=pixA/(ppm*ppm);
let cxP=0,cyP=0;tmpPts.forEach(pp=>{cxP+=pp.x;cyP+=pp.y;});cxP/=tmpPts.length;cyP/=tmpPts.length;
cx.font='bold '+fsPx(10)+'px "JetBrains Mono"';cx.fillStyle='rgba(0,105,92,0.9)';cx.textAlign='center';cx.fillText(m2.toFixed(2)+' m²',cxP,cyP);
cx.font=fsPx(7)+'px "JetBrains Mono"';cx.fillText(areaPts.length+' pts — DblClick to close',cxP,cyP+12/zm);}
areaPts.forEach((ap2,i)=>{cx.fillStyle='#00695C';cx.beginPath();cx.arc(ap2.x,ap2.y,3,0,Math.PI*2);cx.fill();});
}else if(areaMode==='wall'||areaMode==='glazing'){
const col=areaMode==='wall'?'#E65100':'#283593';
cx.strokeStyle=col;cx.lineWidth=2;cx.setLineDash([5,3]);
cx.beginPath();cx.moveTo(areaPts[0].x,areaPts[0].y);cx.lineTo(ep.x,ep.y);cx.stroke();cx.setLineDash([]);
const dx2=ep.x-areaPts[0].x,dy2=ep.y-areaPts[0].y,pixLen=Math.sqrt(dx2*dx2+dy2*dy2);
const lenM=px2m(pixLen),m2=lenM*wallHeight;const suffix=areaMode==='wall'?' m²-W':' m²-G';
cx.font='bold '+fsPx(10)+'px "JetBrains Mono"';cx.fillStyle=col;cx.textAlign='center';
cx.fillText(m2.toFixed(2)+suffix,(areaPts[0].x+ep.x)/2,(areaPts[0].y+ep.y)/2-10/zm);
cx.font=fsPx(7)+'px "JetBrains Mono"';cx.fillText(lenM.toFixed(2)+'m × '+wallHeight+'m(H)',(areaPts[0].x+ep.x)/2,(areaPts[0].y+ep.y)/2+4/zm);
}
cx.restore();return;}
if(zoneMode&&zonePts.length>0){draw();cx.save();cx.translate(panX,panY);cx.scale(zm,zm);
const sn=oSnap(p.x,p.y,25);const ep=sn||p;
if(sn){cx.lineWidth=2;cx.strokeStyle='#880E4F';cx.beginPath();cx.arc(sn.x,sn.y,5,0,Math.PI*2);cx.stroke();}
// Draw existing zone points and lines
cx.strokeStyle='#880E4F';cx.lineWidth=2;cx.setLineDash([6,3]);
cx.beginPath();cx.moveTo(zonePts[0].x,zonePts[0].y);
for(let i=1;i<zonePts.length;i++)cx.lineTo(zonePts[i].x,zonePts[i].y);
cx.lineTo(ep.x,ep.y);cx.stroke();cx.setLineDash([]);
// Closing line preview (dashed thin)
if(zonePts.length>=2){cx.strokeStyle='rgba(136,14,79,0.3)';cx.lineWidth=1;cx.setLineDash([3,5]);cx.beginPath();cx.moveTo(ep.x,ep.y);cx.lineTo(zonePts[0].x,zonePts[0].y);cx.stroke();cx.setLineDash([]);}
// Fill preview
if(zonePts.length>=2){cx.fillStyle='rgba(136,14,79,0.06)';cx.beginPath();cx.moveTo(zonePts[0].x,zonePts[0].y);
for(let i=1;i<zonePts.length;i++)cx.lineTo(zonePts[i].x,zonePts[i].y);cx.lineTo(ep.x,ep.y);cx.closePath();cx.fill();}
// Points
zonePts.forEach((zp,i)=>{cx.fillStyle=i===0?'#E91E63':'#880E4F';cx.beginPath();cx.arc(zp.x,zp.y,i===0?5:3,0,Math.PI*2);cx.fill();
if(i===0&&zonePts.length>=3){cx.strokeStyle='#E91E63';cx.lineWidth=1.5;cx.beginPath();cx.arc(zp.x,zp.y,12,0,Math.PI*2);cx.stroke();
cx.font=fsPx(6)+'px "JetBrains Mono"';cx.fillStyle='#E91E63';cx.textAlign='center';cx.fillText('CLOSE',zp.x,zp.y-16/zm);}});
// Live area text
if(zonePts.length>=2){const tmpPts=[...zonePts,ep];const pixA=calcPolyArea(tmpPts);const m2=pixA/(ppm*ppm);
let cxZ=0,cyZ=0;tmpPts.forEach(pp=>{cxZ+=pp.x;cyZ+=pp.y;});cxZ/=tmpPts.length;cyZ/=tmpPts.length;
cx.font='bold '+fsPx(11)+'px "JetBrains Mono"';cx.fillStyle='rgba(136,14,79,0.9)';cx.textAlign='center';
cx.fillText(m2.toFixed(2)+' m²',cxZ,cyZ);
cx.font=fsPx(7)+'px "JetBrains Mono"';cx.fillStyle='rgba(136,14,79,0.6)';
cx.fillText(zonePts.length+' pts — click start or DblClick',cxZ,cyZ+13/zm);}
// Segment length
const lastPt=zonePts[zonePts.length-1];
const segLen=Math.sqrt((ep.x-lastPt.x)**2+(ep.y-lastPt.y)**2)/ppm;
cx.font='bold '+fsPx(8)+'px "JetBrains Mono"';cx.fillStyle='#880E4F';cx.textAlign='center';
cx.fillText(segLen.toFixed(2)+'m',(lastPt.x+ep.x)/2,(lastPt.y+ep.y)/2-8/zm);
document.getElementById('lI').textContent=segLen.toFixed(2)+'m';
cx.restore();return;}
if(pendEndpoint){const sn=snap(pendEndpoint.start.x,pendEndpoint.start.y,p.x,p.y);document.getElementById('aI').textContent=sn.a+'\u00B0';const dist=px2m(Math.sqrt((sn.x-pendEndpoint.start.x)**2+(sn.y-pendEndpoint.start.y)**2));document.getElementById('lI').textContent=dist.toFixed(2)+'m';draw();cx.save();cx.translate(panX,panY);cx.scale(zm,zm);const hw=Math.max(mm2px(pendEndpoint.height)/2,3);drawDuctLine(pendEndpoint.start.x,pendEndpoint.start.y,sn.x,sn.y,hw,COL[pendEndpoint.type]||'#666',true);cx.fillStyle='#00ff88';cx.beginPath();cx.arc(pendEndpoint.start.x,pendEndpoint.start.y,6,0,Math.PI*2);cx.fill();cx.fillStyle='#ff4444';cx.beginPath();cx.arc(sn.x,sn.y,4,0,Math.PI*2);cx.fill();cx.font='bold '+fsPx(7)+'px "JetBrains Mono"';cx.textAlign='center';cx.fillStyle='#333';const szP=dSzStr(pendEndpoint);cx.fillText(szP+' | '+dist.toFixed(2)+'m',(pendEndpoint.start.x+sn.x)/2,(pendEndpoint.start.y+sn.y)/2-hw-6/zm);cx.restore();return;}
if(!isDraw||!sP)return;const sn=snap(sP.x,sP.y,p.x,p.y);document.getElementById('aI').textContent=sn.a+'\u00B0';document.getElementById('lI').textContent=px2m(Math.sqrt((sn.x-sP.x)**2+(sn.y-sP.y)**2)).toFixed(2)+'m';draw();cx.save();cx.translate(panX,panY);cx.scale(zm,zm);drawDuctLine(sP.x,sP.y,sn.x,sn.y,mm2px(200)/2,COL[tool.s]||'#666',true);if(lastDuctSize){cx.fillStyle='#00ff88';cx.beginPath();cx.arc(sP.x,sP.y,5,0,Math.PI*2);cx.fill();}cx.restore();});
// DOUBLE-CLICK on duct endpoint = start new duct from that point
cv.addEventListener('dblclick',function(e){

const p=gP(e);

// ═══ SECTION LINE DOUBLE-CLICK ═══
if(typeof handleSectionDoubleClick==="function"&&_sectionLines&&_sectionLines.length>0){if(handleSectionDoubleClick(p))return;}
// ✅ DOUBLE-CLICK ANNOTATION TO EDIT TEXT
var clickedAnnotDbl = findAnnotationAtPoint(p);
if(clickedAnnotDbl){
  var annotToEdit = clickedAnnotDbl.annotation || clickedAnnotDbl;
  editAnnotationText(annotToEdit);
  return;
}

// Double-click stops continuous duct drawing
if(pendEndpoint||pendD||ductDrawActive){
closeDuctBar();return;
}
// ELEVATION EDITOR: double-click on duct or item opens elevation popup
var _elevDuct=fDA(p.x,p.y);
var _elevItem=fIA(p.x,p.y);
var _elevPipe=null;
PP.forEach(function(pp){
var dx1=pp.start.x-p.x,dy1=pp.start.y-p.y,dx2=pp.end.x-p.x,dy2=pp.end.y-p.y;
var lsq=(pp.end.x-pp.start.x)**2+(pp.end.y-pp.start.y)**2;
if(lsq===0){if(dx1*dx1+dy1*dy1<400)_elevPipe=pp;return;}
var t=Math.max(0,Math.min(1,((p.x-pp.start.x)*(pp.end.x-pp.start.x)+(p.y-pp.start.y)*(pp.end.y-pp.start.y))/lsq));
var projX=pp.start.x+t*(pp.end.x-pp.start.x),projY=pp.start.y+t*(pp.end.y-pp.start.y);
if((p.x-projX)**2+(p.y-projY)**2<200)_elevPipe=pp;
});
if(_elevDuct&&!pendEndpoint&&!pendD&&!ductDrawActive){
showElevEditor(_elevDuct,'duct');return;
}
if(_elevItem&&!pendEndpoint&&!pendD&&!ductDrawActive){
showElevEditor(_elevItem,'item');return;
}
if(_elevPipe&&!pendPipe&&!pipeDrawActive){
showElevEditor(_elevPipe,'pipe');return;
}
// ═══ SOCKET LEFT-CLICK SELECTION (selectable + copyable) ═══
if((!tool.t||tool.t==='sel')&&!pendPipe&&!pendD&&!ductDrawActive&&!pipeDrawActive&&!moveMode&&!rwDrawMode){
var _clickSock=null;
EL_SOCKETS.forEach(function(sk){
var si=SOCKET_DB[sk.skType];
var hr=si?Math.max((si.plan?.w||16)/zm,(si.plan?.h||16)/zm)*0.6:22;
if(Math.sqrt((p.x-sk.x)**2+(p.y-sk.y)**2)<Math.max(hr,22))_clickSock=sk;
});
if(_clickSock){
// Ctrl+Click = add/remove from multiSel (toggle)
if(e.ctrlKey||e.metaKey){
if(!multiSel.elSockets)multiSel.elSockets=[];
var _idx=multiSel.elSockets.findIndex(function(s){return s.id===_clickSock.id;});
if(_idx>=0){multiSel.elSockets.splice(_idx,1);}else{multiSel.elSockets.push(_clickSock);}
var _selCt=multiSel.elSockets.length;
var _selW=0;multiSel.elSockets.forEach(function(s){_selW+=s.watts||100;});
document.getElementById('cMode').textContent='\u26A1 '+_selCt+' sockets selected ('+_selW+'W) | Ctrl+Click=Add/Remove | L=Selection Loop | Shift+L=Quick Loop (max '+_loopMaxPwrPts+'pts)';
window._clickSock=_clickSock;draw();return;
}
window._selElecSocket=_clickSock;
window._ctxElecSocket=_clickSock; // Also set for copy/move/edit
window._ctxElSock=_clickSock;
var si2=SOCKET_DB[_clickSock.skType]||LIGHT_DB[_clickSock.skType];
var sysK=si2?.sys==='MULTI'?'UPS':(si2?.sys||'LTG');
var sysI=ELEC_SYS[sysK];
document.getElementById('cMode').textContent=
'\u26A1 '+_clickSock.tag+' | '+(si2?.name||'Socket')+
' | M=Move C=Copy R=Rotate Del=Delete A=Annotate E=Edit';
draw();
// Show quick-action radial menu at click position
showQuickActions(_clickSock,e.clientX||e.pageX||200,e.clientY||e.pageY||200);
return;
}
// Check DBs
var _clickDB=null;
EL_DBS.forEach(function(db){
if(Math.sqrt((p.x-db.x)**2+(p.y-db.y)**2)<30)_clickDB=db;
});
if(_clickDB){
window._ctxElecSocket=_clickDB;window._ctxElSock=_clickDB;window._selDB=_clickDB;
showDBQuickActions(_clickDB,e.clientX||e.pageX||200,e.clientY||e.pageY||200);
draw();return;
}
// Check LV Devices
var _clickLV=null;
if(typeof LV_DEVICES!=='undefined')LV_DEVICES.forEach(function(lv){
if(Math.sqrt((p.x-lv.x)**2+(p.y-lv.y)**2)<20)_clickLV=lv;
});
if(_clickLV){
window._ctxLVDev=_clickLV;window._ctxLVDevice=_clickLV;
var lvI=LV_DEVICE_DB[_clickLV.devType]||{name:_clickLV.devType};
document.getElementById('cMode').textContent=
'\u{1F512} '+_clickLV.tag+' | '+lvI.name+
' | M=Move C=Copy Del=Delete A=Annotate';
draw();
showLVQuickActions(_clickLV,e.clientX||e.pageX||200,e.clientY||e.pageY||200);
return;
}
}
// ═══ V9.22: LEFT-CLICK SELECTION FOR RACEWAY / CABLE TRAY / TRUNKING / JBOX ═══
var _clickRW=null,_clickRWd=999;
if(typeof EL_RACEWAYS!=='undefined')EL_RACEWAYS.forEach(function(rw){
var lsq=(rw.end.x-rw.start.x)**2+(rw.end.y-rw.start.y)**2;if(lsq<1)return;
var t2=Math.max(0,Math.min(1,((p.x-rw.start.x)*(rw.end.x-rw.start.x)+(p.y-rw.start.y)*(rw.end.y-rw.start.y))/lsq));
var px2=rw.start.x+t2*(rw.end.x-rw.start.x),py2=rw.start.y+t2*(rw.end.y-rw.start.y);
var d2=Math.sqrt((p.x-px2)**2+(p.y-py2)**2);if(d2<15&&d2<_clickRWd){_clickRWd=d2;_clickRW=rw;}
});
var _clickCT=null,_clickCTd=999;
if(typeof EL_CTRAYS!=='undefined')EL_CTRAYS.forEach(function(ct){
var lsq=(ct.end.x-ct.start.x)**2+(ct.end.y-ct.start.y)**2;if(lsq<1)return;
var t2=Math.max(0,Math.min(1,((p.x-ct.start.x)*(ct.end.x-ct.start.x)+(p.y-ct.start.y)*(ct.end.y-ct.start.y))/lsq));
var px2=ct.start.x+t2*(ct.end.x-ct.start.x),py2=ct.start.y+t2*(ct.end.y-ct.start.y);
var d2=Math.sqrt((p.x-px2)**2+(p.y-py2)**2);if(d2<15&&d2<_clickCTd){_clickCTd=d2;_clickCT=ct;}
});
var _clickTK=null,_clickTKd=999;
if(typeof EL_CEILTRUNKS!=='undefined')EL_CEILTRUNKS.forEach(function(tk){
var lsq=(tk.end.x-tk.start.x)**2+(tk.end.y-tk.start.y)**2;if(lsq<1)return;
var t2=Math.max(0,Math.min(1,((p.x-tk.start.x)*(tk.end.x-tk.start.x)+(p.y-tk.start.y)*(tk.end.y-tk.start.y))/lsq));
var px2=tk.start.x+t2*(tk.end.x-tk.start.x),py2=tk.start.y+t2*(tk.end.y-tk.start.y);
var d2=Math.sqrt((p.x-px2)**2+(p.y-py2)**2);if(d2<15&&d2<_clickTKd){_clickTKd=d2;_clickTK=tk;}
});
var _clickJB=null;
if(typeof EL_JBOXES!=='undefined')EL_JBOXES.forEach(function(jb){
if(Math.sqrt((p.x-jb.x)**2+(p.y-jb.y)**2)<20)_clickJB=jb;
});
if(_clickRW||_clickCT||_clickTK||_clickJB){
window._selRaceway=_clickRW;window._selCtray=_clickCT;window._selTrunk=_clickTK;window._selJbox=_clickJB;
window._ctxRaceway=_clickRW;window._ctxCTray=_clickCT;window._ctxTrunk=_clickTK;window._ctxJBox=_clickJB;
var _rwHit=_clickRW||_clickCT||_clickTK||_clickJB;
var _rwLabel=_clickRW?(_clickRW.tag+' '+(_clickRW.sizeName||'')):
  _clickCT?(_clickCT.tag+' '+(_clickCT.sizeName||'')):
  _clickTK?(_clickTK.tag+' '+(_clickTK.sizeName||'')):
  (_clickJB.tag+' '+(_clickJB.juncType||''));
document.getElementById('cMode').textContent=
'📦 '+_rwLabel+' — Right-click for options | M=Move C=Copy Del=Delete';
selEl=null;selIT=null;selTx=null;
draw();return;
}
// ═══ END RW/CT/TK/JB Selection ═══
// Close polygon area on double-click
if(areaMode==='poly'&&areaPts.length>=3){areaPts.pop();finishArea();return;}
if(zoneMode&&zonePts.length>=3){zonePts.pop();finishZone();return;}
// 1. Check duct endpoints first (within 25px)
let bestEp=null,bestDist=25;
D.forEach(d=>{
[{x:d.start.x,y:d.start.y,d:d},{x:d.end.x,y:d.end.y,d:d}].forEach(ep=>{
const dist=Math.sqrt((p.x-ep.x)**2+(p.y-ep.y)**2);
if(dist<bestDist){bestDist=dist;bestEp={x:ep.x,y:ep.y,duct:ep.d};}
});});
if(bestEp){
// Show fitting/continuation menu at duct endpoint
const prevDuct=bestEp.duct;
// Determine if clicked start or end
const dStart=Math.sqrt((p.x-prevDuct.start.x)**2+(p.y-prevDuct.start.y)**2);
const dEnd=Math.sqrt((p.x-prevDuct.end.x)**2+(p.y-prevDuct.end.y)**2);
// Create a virtual duct reference oriented correctly from endpoint
const isStart=(dStart<dEnd);
const refDuct=isStart?{...prevDuct,end:{...prevDuct.start},start:{...prevDuct.end}}:prevDuct;
// Update menu title with duct info
const sz=dSzStr(refDuct);
document.getElementById('contMenuTitle').innerHTML='🔧 '+refDuct.tag+' — '+sz+' ('+refDuct.type+')';
// Show fitting menu
const r2=cv.getBoundingClientRect();
const sx2=r2.left+(panX+bestEp.x*zm)*(r2.width/cv.width);
const sy2=r2.top+(panY+bestEp.y*zm)*(r2.height/cv.height);
showDuctCont(refDuct,sx2,sy2);
return;
}
// 1b. Double-click on duct LABEL = edit label size (single or global)
const dblLabel=fDL(p.x,p.y);
if(dblLabel){
const curSz=dblLabel._labelSize||ductLabelSize;
const newSz=prompt('Edit Duct Label Size for '+dblLabel.tag+'\n\nCurrent: '+curSz+'px\nEnter new size (3-20):',curSz);
if(newSz===null)return;
const ns=parseFloat(newSz);
if(!ns||ns<3||ns>20){alert('Size must be 3-20');return;}
const applyAll=confirm('Apply size '+ns+'px to ALL duct labels?\n\nYes = All ducts\nNo = Only '+dblLabel.tag);
svU();
if(applyAll){ductLabelSize=ns;ductSubLabelSize=Math.max(ns-1,3);D.forEach(d=>{d._labelSize=ns;});document.getElementById('lblSzIn').value=ns;}
else{dblLabel._labelSize=ns;}
draw();return;
}
// 1c. Double-click on duct body = edit size (with global option)
const dblDuct=fDA(p.x,p.y);
if(dblDuct){
selEl=dblDuct;selIT=null;selTx=null;selArea=null;selZone=null;
const oldSz=dSzStr(dblDuct);
const newW=prompt('Edit duct '+dblDuct.tag+' ('+oldSz+')\n\nWidth (mm):',dblDuct.width);
if(newW===null)return;
const newH=prompt('Height (mm):',dblDuct.height);
if(newH===null)return;
const nw=parseInt(newW)||dblDuct.width,nh=parseInt(newH)||dblDuct.height;
const applyAll=confirm('Apply '+nw+'×'+nh+' to ALL ducts of same type ('+dblDuct.type+') and original size ('+oldSz+')?');
svU();
if(applyAll){
const origW=dblDuct.width,origH=dblDuct.height,origDia=dblDuct.dia;
D.forEach(d=>{
if(d.type===dblDuct.type&&d.width===origW&&d.height===origH){
d.width=nw;d.height=nh;rcD(d);}});
}else{dblDuct.width=nw;dblDuct.height=nh;rcD(dblDuct);}
uSt();uSch();draw();return;
}
// 2. Double-click on text = edit
const tx=fTA(p.x,p.y);
if(tx){selTx=tx;selEl=null;selIT=null;
pendTx={x:tx.x,y:tx.y,editId:tx.id};
document.getElementById('txtVal').value=tx.text;
document.getElementById('txtFont').value=tx.font;
document.getElementById('txtSize').value=tx.size;
document.getElementById('txtColor').value=tx.color;
document.getElementById('txtStyle').value=tx.style;
// Load box properties into dialog
var _dblBoxRadios=document.querySelectorAll('input[name="txtBox"]');_dblBoxRadios.forEach(function(r){r.checked=(r.value===(tx.box?.style||'none'));var lab=r.closest('label');if(lab){lab.style.border=r.checked?'2px solid #1565C0':'2px solid #ccc';lab.style.background=r.checked?'#E3F2FD':'#fff';}});
var _dblOpts=document.getElementById('txtBoxOpts');if(tx.box){_dblOpts.style.display='block';document.getElementById('txtBoxFill').value=tx.box.fill||'#ffffff';document.getElementById('txtBoxBorder').value=tx.box.border||'#333333';document.getElementById('txtBoxBW').value=tx.box.bw||1.5;document.getElementById('txtBoxPad').value=tx.box.pad||8;document.getElementById('txtBoxRadius').value=tx.box.radius||8;document.getElementById('txtBoxOpacity').value=tx.box.opacity||100;}else{_dblOpts.style.display='none';}
var _dblLdr=document.getElementById('txtLeader');if(_dblLdr)_dblLdr.checked=!!tx.anchor;
document.getElementById('txtM').classList.add('act');return;}
// 3. Double-click on item = select + show props
const it=fIA(p.x,p.y);
if(it){selIT=it;selEl=null;selTx=null;shP();draw();}
});
cv.addEventListener('mouseup',function(e){
// Stop text drag/stretch
if(window._txDragMode){svU();window._txDragMode=null;draw();}
if(window._txStretchMode){svU();window._txStretchMode=null;draw();}
// ✅ ANNOTATION DRAGGING END
if(draggingAnnotation){
  endDragAnnotation();
  return; // Don't process other mouseup handlers
}
// ★ FREEHAND FC DRAWING — mouseup completes the shape
if(archDrawMode==='fc_freehand'&&window._fcFreehandActive&&window._fcFreehandPts&&window._fcFreehandPts.length>5){
  window._fcFreehandActive=false;
  // Simplify points — keep every Nth point to reduce noise
  var raw=window._fcFreehandPts;var simplified=[];
  var step=Math.max(1,Math.floor(raw.length/80));
  for(var si=0;si<raw.length;si+=step)simplified.push(raw[si]);
  if(simplified.length<3){archDrawMode=null;window._fcFreehandPts=null;draw();return;}
  // Create area from freehand points
  svU();
  var fhArea={id:Date.now(),pts:simplified,tag:'A-FH-'+Date.now(),color:'rgba(200,180,255,0.15)'};
  AREAS.push(fhArea);
  fhArea._archType='falseCeiling';fhArea._archProps=JSON.parse(JSON.stringify(archCurrentProps));
  fhArea._archTag='FC-'+String(archFCCounter++).padStart(2,'0');
  ARCH_FALSECEILS.push({id:fhArea.id||Date.now(),tag:fhArea._archTag,areaRef:fhArea,props:fhArea._archProps});
  archDrawMode=null;window._fcFreehandPts=null;
  document.getElementById('cMode').textContent='✅ FC '+fhArea._archTag+' placed (freehand) — '+simplified.length+' points';
  draw();return;
}else if(archDrawMode==='fc_freehand'&&window._fcFreehandActive){
  window._fcFreehandActive=false;window._fcFreehandPts=null;
  document.getElementById('cMode').textContent='▦ FC Freehand: Too few points — try again (drag longer)';
  draw();return;
}
// Complete rubber-band selection
if(selBox&&selBoxStart&&tool.t==='sel'){const b=selBox;
var _ctrlAdditive=(e.ctrlKey||e.metaKey);
if(!_ctrlAdditive){
multiSel={ducts:[],items:[],texts:[],pipes:[],valves:[],fixtures:[],fittings:[],risers:[],flowArrows:[],pipeDrops:[],grease:[],lifting:[],vrfItems:[],archWalls:[],archDoors:[],archWindows:[],archStairs:[],archFalseceils:[],elSockets:[],lvDevices:[],raceways:[],ctrays:[],trunks:[],jboxes:[]};
}else{
// Additive: preserve existing elSockets, reset others
var _keep=multiSel.elSockets||[];
multiSel={ducts:[],items:[],texts:[],pipes:[],valves:[],fixtures:[],fittings:[],risers:[],flowArrows:[],pipeDrops:[],grease:[],lifting:[],vrfItems:[],archWalls:[],archDoors:[],archWindows:[],archStairs:[],archFalseceils:[],elSockets:_keep.slice(),lvDevices:[],raceways:[],ctrays:[],trunks:[],jboxes:[]};
}
D.forEach(function(d){var mx=(d.start.x+d.end.x)/2,my=(d.start.y+d.end.y)/2;if(mx>=b.x&&mx<=b.x+b.w&&my>=b.y&&my<=b.y+b.h)multiSel.ducts.push(d);});
IT.forEach(function(it){if(it.x>=b.x&&it.x<=b.x+b.w&&it.y>=b.y&&it.y<=b.y+b.h)multiSel.items.push(it);});
TX.forEach(function(tx){if(tx.x>=b.x&&tx.x<=b.x+b.w&&tx.y>=b.y&&tx.y<=b.y+b.h)multiSel.texts.push(tx);});
PP.forEach(function(pp){var mx=(pp.start.x+pp.end.x)/2,my=(pp.start.y+pp.end.y)/2;if(mx>=b.x&&mx<=b.x+b.w&&my>=b.y&&my<=b.y+b.h)multiSel.pipes.push(pp);});
PV.forEach(function(v){if(v.x>=b.x&&v.x<=b.x+b.w&&v.y>=b.y&&v.y<=b.y+b.h)multiSel.valves.push(v);});
PX.forEach(function(f){if(f.x>=b.x&&f.x<=b.x+b.w&&f.y>=b.y&&f.y<=b.y+b.h)multiSel.fixtures.push(f);});
PF.forEach(function(pf){if(pf.x>=b.x&&pf.x<=b.x+b.w&&pf.y>=b.y&&pf.y<=b.y+b.h)multiSel.fittings.push(pf);});
RISERS.forEach(function(r){if(r.x>=b.x&&r.x<=b.x+b.w&&r.y>=b.y&&r.y<=b.y+b.h)multiSel.risers.push(r);});
FLOW_ARROWS.forEach(function(fa){if(fa.x>=b.x&&fa.x<=b.x+b.w&&fa.y>=b.y&&fa.y<=b.y+b.h)multiSel.flowArrows.push(fa);});
PIPE_DROPS.forEach(function(pd){if(pd.x>=b.x&&pd.x<=b.x+b.w&&pd.y>=b.y&&pd.y<=b.y+b.h)multiSel.pipeDrops.push(pd);});
EQ_GT.forEach(function(g){if(g.x>=b.x&&g.x<=b.x+b.w&&g.y>=b.y&&g.y<=b.y+b.h)multiSel.grease.push(g);});
EQ_LS.forEach(function(l){if(l.x>=b.x&&l.x<=b.x+b.w&&l.y>=b.y&&l.y<=b.y+b.h)multiSel.lifting.push(l);});
VRF_ITEMS.forEach(function(v){if(v.x>=b.x&&v.x<=b.x+b.w&&v.y>=b.y&&v.y<=b.y+b.h)multiSel.vrfItems.push(v);});
// ★ Arch elements box selection
if(typeof ARCH_WALLS!=='undefined')ARCH_WALLS.forEach(function(w){var mx=(w.p1.x+w.p2.x)/2,my=(w.p1.y+w.p2.y)/2;if(mx>=b.x&&mx<=b.x+b.w&&my>=b.y&&my<=b.y+b.h)multiSel.archWalls.push(w);});
if(typeof ARCH_DOORS!=='undefined')ARCH_DOORS.forEach(function(d){if(d.x>=b.x&&d.x<=b.x+b.w&&d.y>=b.y&&d.y<=b.y+b.h)multiSel.archDoors.push(d);});
if(typeof ARCH_WINDOWS!=='undefined')ARCH_WINDOWS.forEach(function(w){if(w.x>=b.x&&w.x<=b.x+b.w&&w.y>=b.y&&w.y<=b.y+b.h)multiSel.archWindows.push(w);});
if(typeof ARCH_STAIRS!=='undefined')ARCH_STAIRS.forEach(function(s){if(s.x>=b.x&&s.x<=b.x+b.w&&s.y>=b.y&&s.y<=b.y+b.h)multiSel.archStairs.push(s);});
if(typeof ARCH_FALSECEILS!=='undefined')ARCH_FALSECEILS.forEach(function(fc){if(!fc.points||!fc.points.length)return;var cx2=0,cy2=0;fc.points.forEach(function(pt){cx2+=pt.x;cy2+=pt.y;});cx2/=fc.points.length;cy2/=fc.points.length;if(cx2>=b.x&&cx2<=b.x+b.w&&cy2>=b.y&&cy2<=b.y+b.h)multiSel.archFalseceils.push(fc);});
if(typeof EL_SOCKETS!=='undefined')EL_SOCKETS.forEach(function(s){if(s.x>=b.x&&s.x<=b.x+b.w&&s.y>=b.y&&s.y<=b.y+b.h){if(!multiSel.elSockets.some(function(ex){return ex.id===s.id;}))multiSel.elSockets.push(s);}});
if(typeof LV_DEVICES!=='undefined')LV_DEVICES.forEach(function(l){if(l.x>=b.x&&l.x<=b.x+b.w&&l.y>=b.y&&l.y<=b.y+b.h)multiSel.lvDevices.push(l);});
// V9.22: Include raceways, cable trays, trunking, junction boxes in box selection
if(typeof EL_RACEWAYS!=='undefined')EL_RACEWAYS.forEach(function(rw){var mx=(rw.start.x+rw.end.x)/2,my=(rw.start.y+rw.end.y)/2;if(mx>=b.x&&mx<=b.x+b.w&&my>=b.y&&my<=b.y+b.h)multiSel.raceways.push(rw);});
if(typeof EL_CTRAYS!=='undefined')EL_CTRAYS.forEach(function(ct){var mx=(ct.start.x+ct.end.x)/2,my=(ct.start.y+ct.end.y)/2;if(mx>=b.x&&mx<=b.x+b.w&&my>=b.y&&my<=b.y+b.h)multiSel.ctrays.push(ct);});
if(typeof EL_CEILTRUNKS!=='undefined')EL_CEILTRUNKS.forEach(function(tk){var mx=(tk.start.x+tk.end.x)/2,my=(tk.start.y+tk.end.y)/2;if(mx>=b.x&&mx<=b.x+b.w&&my>=b.y&&my<=b.y+b.h)multiSel.trunks.push(tk);});
if(typeof EL_JBOXES!=='undefined')EL_JBOXES.forEach(function(jb){if(jb.x>=b.x&&jb.x<=b.x+b.w&&jb.y>=b.y&&jb.y<=b.y+b.h)multiSel.jboxes.push(jb);});
var ct=(_ms("ducts"))+(_ms("items"))+(_ms("texts"))+(multiSel.pipes?(_ms("pipes")):0)+(multiSel.valves?(_ms("valves")):0)+(multiSel.fixtures?(_ms("fixtures")):0)+(multiSel.fittings?(_ms("fittings")):0)+(multiSel.risers?(_ms("risers")):0)+(multiSel.flowArrows?(_ms("flowArrows")):0)+(multiSel.pipeDrops?(_ms("pipeDrops")):0)+(multiSel.grease?(_ms("grease")):0)+(multiSel.lifting?(_ms("lifting")):0)+(multiSel.vrfItems?(_ms("vrfItems")):0)+(multiSel.archWalls?(_ms("archWalls")):0)+(multiSel.archDoors?(_ms("archDoors")):0)+(multiSel.archWindows?(_ms("archWindows")):0)+(multiSel.archStairs?(_ms("archStairs")):0)+(multiSel.archFalseceils?(_ms("archFalseceils")):0)+(multiSel.elSockets?(_ms("elSockets")):0)+(multiSel.lvDevices?(_ms("lvDevices")):0)+(multiSel.raceways?(_ms("raceways")):0)+(multiSel.ctrays?(_ms("ctrays")):0)+(multiSel.trunks?(_ms("trunks")):0)+(multiSel.jboxes?(_ms("jboxes")):0);
if(ct>0){
var spkCt=0;if(multiSel.fixtures)multiSel.fixtures.forEach(function(f){var inf=PLUMB_FIX[f.fxType];if(inf&&inf._isSprinkler)spkCt++;});
var details=[];
if((_ms("ducts")))details.push((_ms("ducts"))+' ducts');
if(multiSel.pipes&&(_ms("pipes")))details.push((_ms("pipes"))+' pipes');
if(spkCt>0)details.push(spkCt+' sprinklers');
if(multiSel.fixtures&&(_ms("fixtures"))-spkCt>0)details.push(((_ms("fixtures"))-spkCt)+' fixtures');
if(multiSel.valves&&(_ms("valves")))details.push((_ms("valves"))+' valves');
if((_ms("items")))details.push((_ms("items"))+' items');
if(multiSel.vrfItems&&(_ms("vrfItems")))details.push((_ms("vrfItems"))+' VRF equip');
if(multiSel.archWalls&&(_ms("archWalls")))details.push((_ms("archWalls"))+' walls');
if(multiSel.archDoors&&(_ms("archDoors")))details.push((_ms("archDoors"))+' doors');
if(multiSel.archWindows&&(_ms("archWindows")))details.push((_ms("archWindows"))+' windows');
if(multiSel.archStairs&&(_ms("archStairs")))details.push((_ms("archStairs"))+' stairs');
if(multiSel.archFalseceils&&(_ms("archFalseceils")))details.push((_ms("archFalseceils"))+' false ceils');
if(multiSel.elSockets&&(_ms("elSockets")))details.push((_ms("elSockets"))+' sockets');
if(multiSel.lvDevices&&(_ms("lvDevices")))details.push((_ms("lvDevices"))+' LV devices');
if(multiSel.raceways&&(_ms("raceways")))details.push((_ms("raceways"))+' raceways');
if(multiSel.ctrays&&(_ms("ctrays")))details.push((_ms("ctrays"))+' cable trays');
if(multiSel.trunks&&(_ms("trunks")))details.push((_ms("trunks"))+' trunkings');
if(multiSel.jboxes&&(_ms("jboxes")))details.push((_ms("jboxes"))+' junction boxes');
var detailStr=details.length>0?' ('+details.join(', ')+')':'';
var _spkConnHint=spkCt>0?' | 🔗 Click pipe to connect sprinklers':'';
var _loopHint=(multiSel.elSockets&&multiSel.elSockets.length>0)?' | L=Loop, Shift+L=Quick(max'+_loopMaxPwrPts+'pts)':'';
document.getElementById('cMode').textContent='Selected: '+ct+' items'+detailStr+_spkConnHint+_loopHint+' | M=Move, Del=Delete, Ctrl+C=Copy, H=Hide';
// ═══ SPRINKLER AREA COVERAGE ANALYSIS ═══
// When 2+ sprinklers are selected, calculate enclosed area and show coverage info
if(spkCt>=2){
  var spkList=[];
  multiSel.fixtures.forEach(function(f){var inf=PLUMB_FIX[f.fxType];if(inf&&inf._isSprinkler)spkList.push(f);});
  showSprinklerCoverageAnalysis(spkList);
}
}
selBox=null;selBoxStart=null;draw();return;}
selBoxStart=null;selBox=null;
// End duct label drag
if(dragLabel){dragLabel=null;dragLabelStart=null;draw();return;}
// Rect area cross-window drag complete
if(areaMode==='rect'&&rectDragStart){const p=gP(e);const ms=oSnap(p.x,p.y,25);const ep=ms?{x:ms.x,y:ms.y}:p;
const dx=Math.abs(ep.x-rectDragStart.x),dy=Math.abs(ep.y-rectDragStart.y);
if(dx>5&&dy>5){areaPts=[rectDragStart,ep];rectDragStart=null;finishArea();}else{rectDragStart=null;document.getElementById('cMode').textContent='▭ Rect Area: Drag from corner to corner';}return;}
if(!isDraw||!sP)return;isDraw=false;sP=null;});
cv.addEventListener('wheel',function(e){
e.preventDefault();const r=cv.getBoundingClientRect();const sx=cv.width/r.width,sy=cv.height/r.height;const mx=(e.clientX-r.left)*sx,my=(e.clientY-r.top)*sy;const oldZm=zm;if(e.deltaY<0)zm=Math.min(zm*1.15,100);else zm=Math.max(zm/1.15,0.05);panX=mx-(mx-panX)*(zm/oldZm);panY=my-(my-panY)*(zm/oldZm);draw();updZmPct();},{passive:false});
// Middle mouse: drag-connect if near connector, else pan
cv.addEventListener('mousedown',function(e){if(e.button===1){e.preventDefault();
if(zoomLocked)return;
const rr=cv.getBoundingClientRect();
const sx=(rr.width>0)?cv.width/rr.width:1,sy=(rr.height>0)?cv.height/rr.height:1;
const mp={x:((e.clientX-rr.left)*sx-panX)/zm,y:((e.clientY-rr.top)*sy-panY)/zm};
// Check if near a connector
if(startDragConnect(mp)){cv.style.cursor='crosshair';return;}
isPan=true;panStart={x:e.clientX*cv.width/rr.width-panX,y:e.clientY*cv.height/rr.height-panY,rw:rr.width,rh:rr.height};cv.style.cursor='grabbing';
}},false);
document.addEventListener('mousemove',function(e){
if(dragConn){const rr=cv.getBoundingClientRect();const sx=(rr.width>0)?cv.width/rr.width:1,sy=(rr.height>0)?cv.height/rr.height:1;
const mp={x:((e.clientX-rr.left)*sx-panX)/zm,y:((e.clientY-rr.top)*sy-panY)/zm};updateDragConnect(mp);return;}
if(isPan&&panStart){panX=e.clientX*cv.width/(panStart.rw||cv.width)-panStart.x;panY=e.clientY*cv.height/(panStart.rh||cv.height)-panStart.y;draw();}});
document.addEventListener('mouseup',function(e){
if(typeof handleSectionGripUp==='function'&&_secGripDrag){handleSectionGripUp();}
if(dragConn){const rr=cv.getBoundingClientRect();const sx=(rr.width>0)?cv.width/rr.width:1,sy=(rr.height>0)?cv.height/rr.height:1;
const mp={x:((e.clientX-rr.left)*sx-panX)/zm,y:((e.clientY-rr.top)*sy-panY)/zm};endDragConnect(mp);cv.style.cursor='crosshair';return;}
if(isPan){isPan=false;panStart=null;cv.style.cursor=spaceDown?'grab':'crosshair';}});
cv.addEventListener('contextmenu',function(e){e.preventDefault();
// RIGHT-CLICK CANCELS M-COPY / GROUP COPY
if(_mCopyMode){stopMCopy();return;}
if(_grpCopyMode){stopGroupCopy();return;}
// RIGHT-CLICK CANCELS ZOOM WINDOW
// RIGHT-CLICK CANCELS SECTION MODE
if(_sectionState){cancelSectionTool();document.getElementById("cMode").textContent="Select — Section cancelled";draw();return;}
// RIGHT-CLICK ON SECTION LINE — Show options popup
if(!_sectionState&&typeof handleSectionContext==='function'&&_sectionLines&&_sectionLines.length>0){
  var rr2=cv.getBoundingClientRect();var sx2=(rr2.width>0)?cv.width/rr2.width:1,sy2=(rr2.height>0)?cv.height/rr2.height:1;
  var wp2={x:((e.clientX-rr2.left)*sx2-panX)/zm,y:((e.clientY-rr2.top)*sy2-panY)/zm};
  var hitSec=handleSectionContext(wp2);
  if(hitSec){var cm=document.createElement('div');cm.style.cssText='position:fixed;left:'+(e.clientX)+'px;top:'+(e.clientY)+'px;z-index:999999;background:#fff;border:2px solid #6A1B9A;border-radius:8px;box-shadow:0 4px 20px rgba(0,0,0,0.3);padding:4px 0;font-family:Outfit;font-size:0.72rem;min-width:160px';
    cm.innerHTML='<div style="padding:6px 14px;font-weight:700;color:#6A1B9A;border-bottom:1px solid #eee">'+hitSec.tag+'</div>'+
    '<div class="sec-ctx-item" onclick="openSectionPanel(_sectionLines.find(function(s){return s.id==='+hitSec.id+'}))" style="padding:6px 14px;cursor:pointer">📐 Open Section View</div>'+
    '<div class="sec-ctx-item" onclick="secFlipDirById('+hitSec.id+')" style="padding:6px 14px;cursor:pointer">🔄 Flip Direction</div>'+
    '<div class="sec-ctx-item" onclick="deleteSectionLine('+hitSec.id+')" style="padding:6px 14px;cursor:pointer;color:#C62828">🗑️ Delete Section</div>';
    document.body.appendChild(cm);
    cm.querySelectorAll('.sec-ctx-item').forEach(function(el){el.onmouseenter=function(){this.style.background='#F3E5F5'};el.onmouseleave=function(){this.style.background=''}});
    setTimeout(function(){document.addEventListener('click',function rmCtx(){cm.remove();document.removeEventListener('click',rmCtx)},{once:true})},50);
    return;}
}
if(window._zoomWindowMode){window._zoomWindowMode=false;window._zoomPt1=null;document.getElementById('cMode').textContent='Select \u2014 Zoom window cancelled';draw();return;}
// RIGHT-CLICK CANCELS MEASURE MODE
if(measMode){measMode=false;measPts=[];tool={t:'sel',s:''};document.getElementById('cMode').textContent='Select \u2014 Measure off';draw();return;}
// RIGHT-CLICK CANCELS REF LINE MODE
if(refLineMode){refLineMode=false;refLinePts=[];document.getElementById('refLineBar').style.display='none';tool={t:'sel',s:''};document.getElementById('cMode').textContent='Select \u2014 Ref Line off';draw();return;}
// RIGHT-CLICK CANCELS ARCH DRAW MODE
if(archDrawMode||archModifyMode){
  if(areaMode==='poly'&&areaPts.length>=3&&(archDrawMode==='fc_area'||archDrawMode==='floor_area'||archDrawMode==='ceiling_area'||archDrawMode==='roof_area'||archDrawMode==='floor_opening'||archDrawMode==='paint_area')){finishArea();return;}
  if((archDrawMode==='wall'||archDrawMode==='partition'||archDrawMode==='glazing')&&archDrawPts.length<=1){archDrawMode=null;archDrawPts=[];if(typeof archHideWallBar==='function')archHideWallBar();document.getElementById('cMode').textContent='Select — Wall chain stopped';draw();return;}
  archDrawMode=null;archDrawPts=[];archModifyMode=null;archModifyStep=0;archModifyTarget=null;areaMode=null;areaPts=[];window._fcFreehandPts=null;window._fcFreehandActive=false;if(typeof archHideWallBar==='function')archHideWallBar();document.getElementById('cMode').textContent='Select — Arch draw cancelled';draw();return;
}
// RIGHT-CLICK CANCELS ALL PLACEMENT MODES — but still shows context menu
if(tool.t==='annotate'||tool.t==='del_annot'||tool.t==='moveNorth'||tool.t==='elec_socket'||tool.t==='elec_light'||tool.t==='elec_db'||tool.t==='elec_condfit'||tool.t==='lv_device'||tool.t==='elec_floorpanel'||tool.t==='elec_jb'||tool.t==='elec_raceway'||tool.t==='place_ups'||tool.t==='moveLVDevice'||tool.t==='moveElSocket'||tool.t==='moveDB'||tool.t==='revitCopy'||tool.t==='ceAddSocket'||tool.t==='ctray_junction'||tool.t==='trunk_junction'){
hideQuickActions();document.getElementById('annotTextPop')?.remove();
tool={t:'sel',s:''};
document.getElementById('cMode').textContent='Select \u2014 Placement stopped. Right-click for options.';
draw();
// DON'T return — fall through to show context menu
}
// During pipe drawing: right-click PLACES the current segment (if valid) and stops
if(pendPipe||pipeDrawActive){
e.preventDefault();
// If pendPipe has a valid segment (start != end), place it before stopping
if(pendPipe&&pendPipe.start&&pendPipe.end){
  var _rcLen=Math.sqrt((pendPipe.end.x-pendPipe.start.x)**2+(pendPipe.end.y-pendPipe.start.y)**2);
  if(_rcLen>=8){
    svU();PP.push(pendPipe);uSt();uSch();
    document.getElementById('cMode').textContent='Pipe placed ('+PP.length+' total) — Select mode';
  }
}
pendPipe=null;pipeDrawActive=false;
closePipeBar();
return;
}
// During duct drawing: right-click soft-stops (bar stays, can click to restart)
if(pendEndpoint||pendD){
e.preventDefault();
closeDuctBar();
return;
}
// During raceway/cable tray drawing: right-click stops
if(rwDrawMode&&rwDrawStart){
e.preventDefault();
rwDrawMode=null;rwDrawStart=null;
document.getElementById('cMode').textContent='Raceway/Cable Tray drawing stopped — Select mode';
draw();return;
}
// During ceiling trunking drawing: right-click stops
if(trunkDrawMode&&trunkDrawStart){
e.preventDefault();
trunkDrawMode=false;trunkDrawStart=null;
document.getElementById('cMode').textContent='Ceiling Trunking drawing stopped — Select mode';
draw();return;
}
hideDuctCont();const p=gP(e);window._ctxClickPos={x:p.x,y:p.y};window._ctxWorldX=p.x;window._ctxWorldY=p.y;const meas=fMA(p.x,p.y);const area=fAA(p.x,p.y);const zone=fZA(p.x,p.y);
// Check for ref line hit
var _ctxRefLine=null;
if(REF_LINES)REF_LINES.forEach(function(rl){
  var rlsq=(rl.p2.x-rl.p1.x)**2+(rl.p2.y-rl.p1.y)**2;if(rlsq<1)return;
  var rlt=Math.max(0,Math.min(1,((p.x-rl.p1.x)*(rl.p2.x-rl.p1.x)+(p.y-rl.p1.y)*(rl.p2.y-rl.p1.y))/rlsq));
  var rpx=rl.p1.x+rlt*(rl.p2.x-rl.p1.x),rpy=rl.p1.y+rlt*(rl.p2.y-rl.p1.y);
  if((p.x-rpx)**2+(p.y-rpy)**2<200)_ctxRefLine=rl;
});
if(_ctxRefLine){editRefLine(_ctxRefLine);return;}
var _ctxPipe=null;PP.forEach(function(pp){var lsq=(pp.end.x-pp.start.x)**2+(pp.end.y-pp.start.y)**2;if(lsq<1)return;var t=Math.max(0,Math.min(1,((p.x-pp.start.x)*(pp.end.x-pp.start.x)+(p.y-pp.start.y)*(pp.end.y-pp.start.y))/lsq));var pjx=pp.start.x+t*(pp.end.x-pp.start.x),pjy=pp.start.y+t*(pp.end.y-pp.start.y);if((p.x-pjx)**2+(p.y-pjy)**2<50)_ctxPipe=pp;});
ctxTarget={p,duct:fDA(p.x,p.y),item:fIA(p.x,p.y),pipe:_ctxPipe,text:fTA(p.x,p.y),meas:meas,area:area,zone:zone};if(ctxTarget.duct){selEl=ctxTarget.duct;selIT=null;selTx=null;selArea=null;selZone=null;}else if(ctxTarget.item){selIT=ctxTarget.item;selEl=null;selTx=null;selArea=null;selZone=null;}else if(ctxTarget.text){selTx=ctxTarget.text;selEl=null;selIT=null;selArea=null;selZone=null;}else if(area){selArea=area;selEl=null;selIT=null;selTx=null;selZone=null;}else if(zone){selZone=zone;selEl=null;selIT=null;selTx=null;selArea=null;}shP();draw();
document.getElementById('ctxDelBtn').style.display=(ctxTarget.duct||ctxTarget.item||ctxTarget.text)?'flex':'none';
document.getElementById('ctxTextEdit').style.display=ctxTarget.text?'block':'none';
document.getElementById('ctxTextBoxToggle').style.display=ctxTarget.text?'block':'none';
document.getElementById('ctxTextLeader').style.display=ctxTarget.text?'block':'none';
document.getElementById('ctxTextDel').style.display=ctxTarget.text?'block':'none';
document.getElementById('ctxMeasBtn').style.display=meas?'flex':'none';
document.getElementById('ctxMeasAllBtn').style.display=MEAS.length>0?'flex':'none';
document.getElementById('ctxAreaBtn').style.display=area?'flex':'none';
document.getElementById('ctxAreaSpkBtn').style.display=(area&&(area.type==='rect'||area.type==='poly'))?'flex':'none';
document.getElementById('ctxZoneBtn').style.display=zone?'flex':'none';
document.getElementById('ctxZoneAllBtn').style.display=ZONES.length>0?'flex':'none';
// Show Start Duct / Connect for ducts, fittings, equipment, dampers, VAV
const canStartDuct=(ctxTarget.duct||ctxTarget.item);
document.getElementById('ctxStartDuct').style.display=canStartDuct?'flex':'none';
document.getElementById('ctxConnectFit').style.display=(ctxTarget.duct)?'flex':'none';
// Fire sprinkler context menu items — detect BEFORE showing generic buttons
var _ctxFx2=fXA?fXA(p.x,p.y):null;
var _ctxVlv2=null;PV.forEach(function(v){if(Math.sqrt((p.x-v.x)**2+(p.y-v.y)**2)<15)_ctxVlv2=v;});
var isSprinkler=_ctxFx2&&PLUMB_FIX[_ctxFx2.fxType]&&PLUMB_FIX[_ctxFx2.fxType]._isSprinkler;
var isFixture=!!_ctxFx2;
var isValve=!!_ctxVlv2;
// Valve-specific buttons
document.getElementById('ctxVlvEdit').style.display=isValve?'block':'none';
document.getElementById('ctxVlvSnap').style.display=isValve?'block':'none';
document.getElementById('ctxPipeConnect').style.display=_ctxPipe?'block':'none';
// NEW: Show 2-pipe connect menu if multiSel has exactly 2 fire pipes
var has2FirePipes=false;
if(multiSel&&multiSel.pipes&&multiSel.pipes.length===2){
  var isFire1=multiSel.pipes[0].sys==='FSM'||multiSel.pipes[0].sys==='FSB'||multiSel.pipes[0].sys==='FSD';
  var isFire2=multiSel.pipes[1].sys==='FSM'||multiSel.pipes[1].sys==='FSB'||multiSel.pipes[1].sys==='FSD';
  if(isFire1&&isFire2)has2FirePipes=true;
}
document.getElementById('ctxPipe2Connect').style.display=has2FirePipes?'block':'none';
if(isValve)window._ctxValve=_ctxVlv2;
// Rotate: items, fixtures (sprinklers), valves
document.getElementById('ctxRotateBtn').style.display=(ctxTarget.item||isFixture||isValve)?'flex':'none';
// Flip direction: pipes only (reverse start/end)
var flipBtn=document.getElementById('ctxFlipPipe');
if(flipBtn)flipBtn.style.display=_ctxPipe?'flex':'none';
document.getElementById('ctxVertConn').style.display=_ctxPipe?'block':'none';
// Move: ducts, items, text, fixtures (sprinklers), valves, pipes
document.getElementById('ctxMoveBtn').style.display=(ctxTarget.duct||ctxTarget.item||ctxTarget.text||isFixture||isValve||_ctxPipe)?'flex':'none';
// Delete: ducts, items, text, fixtures, valves, pipes
document.getElementById('ctxDelBtn').style.display='flex';
const isDamper=ctxTarget.item&&(ctxTarget.item.tp.startsWith('vcd')||ctxTarget.item.tp.startsWith('fd')||ctxTarget.item.tp.startsWith('fsd')||ctxTarget.item.tp.startsWith('sd')||ctxTarget.item.tp.startsWith('bd')||ctxTarget.item.tp==='nrv');
document.getElementById('ctxDepthBtn').style.display=isDamper?'flex':'none';
document.getElementById('ctxDmpSnap').style.display=isDamper?'flex':'none';
document.getElementById('ctxDmpAutoAll').style.display=isDamper?'flex':'none';
// HVAC item context: Edit CFM, Snap to duct, Auto-connect all
var isHvacItem=ctxTarget.item&&(ctxTarget.item.cat==='term'||ctxTarget.item.cat==='vav'||ctxTarget.item.cat==='eq'||ctxTarget.item.cat==='fit'||ctxTarget.item.cat==='att');
document.getElementById('ctxHvacEditCfm').style.display=isHvacItem?'flex':'none';
document.getElementById('ctxHvacSnapDuct').style.display=(isHvacItem&&!isDamper)?'flex':'none';
document.getElementById('ctxHvacAutoAll').style.display=isHvacItem?'flex':'none';
document.getElementById('ctxElevBtn').style.display=(ctxTarget.duct||ctxTarget.item||ctxTarget.pipe||isFixture)?'flex':'none';
// Fire sprinkler buttons
document.getElementById('ctxFireElev').style.display=(isSprinkler||_ctxPipe)?'block':'none';
document.getElementById('ctxFireEdit').style.display=isSprinkler?'block':'none';
document.getElementById('ctxFireConn').style.display=isSprinkler?'block':'none';
// Show disconnect only if sprinkler has a connected drop pipe
var _spkHasConn=false;
if(isSprinkler&&_ctxFx2){_spkHasConn=PP.some(function(cp){return cp._isFireDrop&&cp._connFixture===_ctxFx2.tag;});}
document.getElementById('ctxFireDisconn').style.display=_spkHasConn?'block':'none';
document.getElementById('ctxFireDrawPipe').style.display=isSprinkler?'block':'none';
document.getElementById('ctxFireHazard').style.display=isSprinkler?'block':'none';
// Fire Source — show when right-clicking a fire PIPE (not sprinkler)
var _ctxIsFirePipe=_ctxPipe&&PIPE_SYS[_ctxPipe.sys]&&PIPE_SYS[_ctxPipe.sys].isFire&&!_ctxPipe._isFireDrop;
document.getElementById('ctxFireSource').style.display=_ctxIsFirePipe?'block':'none';
if(_ctxIsFirePipe&&_ctxPipe._isSource){
  document.getElementById('ctxFireSource').innerHTML='❌💧 Remove Source ('+_ctxPipe.tag+')';
  document.getElementById('ctxFireSource').style.background='#C62828';
}else if(_ctxIsFirePipe){
  var _srcCnt=PP.filter(function(p){return p._isSource;}).length;
  document.getElementById('ctxFireSource').innerHTML='📍💧 Add as Source'+(_srcCnt>0?' ('+_srcCnt+' existing)':'');
  document.getElementById('ctxFireSource').style.background='#2E7D32';
}
// ═══ FIRE QUICK ACTIONS — ALWAYS SHOW for easy access ═══
// Changed from requiring fire elements to ALWAYS visible for quick access
document.getElementById('ctxFireQuickSep').style.display='block';
document.getElementById('ctxFireQuickFSM').style.display='block';
document.getElementById('ctxFireQuickFSB').style.display='block';
document.getElementById('ctxFireQuickSSP').style.display='block';
document.getElementById('ctxFireQuickSSU').style.display='block';
document.getElementById('ctxFireQuickSSW').style.display='block';
document.getElementById('ctxFireQuickSCO').style.display='block';
// Electrical context menu items
var _ctxElSock=null;EL_SOCKETS.forEach(function(sk){
  var si=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType];
  var hr=si?Math.max((si.plan?.w||16)/zm,(si.plan?.h||16)/zm)*0.6:18;
  if(Math.sqrt((p.x-sk.x)**2+(p.y-sk.y)**2)<Math.max(hr,22))_ctxElSock=sk;
});
var _ctxElDB=null;EL_DBS.forEach(function(db){if(Math.sqrt((p.x-db.x)**2+(p.y-db.y)**2)<25)_ctxElDB=db;});
document.getElementById('ctxElecEdit').style.display=_ctxElSock?'block':'none';
document.getElementById('ctxElecElev').style.display=_ctxElSock?'block':'none';
// Show stretch button only for stretchable linear lights
var _isStretchable=_ctxElSock&&LIGHT_DB[_ctxElSock.skType]&&LIGHT_DB[_ctxElSock.skType].stretchable;
document.getElementById('ctxElecStretch').style.display=_isStretchable?'block':'none';
document.getElementById('ctxElecCopy').style.display=_ctxElSock?'block':'none';
document.getElementById('ctxElecMultiCopy').style.display=_ctxElSock?'block':'none';
document.getElementById('ctxElecPolarCopy').style.display=_ctxElSock?'block':'none';
document.getElementById('ctxElecMove').style.display=_ctxElSock?'block':'none';
document.getElementById('ctxElecDel').style.display=_ctxElSock?'block':'none';
document.getElementById('ctxElecDBEdit').style.display=_ctxElDB?'block':'none';
var _cktCreateEl=document.getElementById('ctxElecCreateCkt');if(_cktCreateEl)_cktCreateEl.style.display=_ctxElSock?'block':'none';
var _grpCopyEl=document.getElementById('ctxElecGrpCopy');if(_grpCopyEl)_grpCopyEl.style.display=(_ctxElSock||(multiSel.elSockets&&multiSel.elSockets.length>0))?'block':'none';
var _cktShowEl=document.getElementById('ctxElecShowCkt');if(_cktShowEl)_cktShowEl.style.display=(_ctxElSock&&_ctxElSock._circuit)?'block':'none';
var _cktEditEl=document.getElementById('ctxElecEditCkt');if(_cktEditEl)_cktEditEl.style.display=_ctxElSock?'block':'none';
var _cktBalEl=document.getElementById('ctxElecBalance');if(_cktBalEl)_cktBalEl.style.display=(EL_CIRCUITS.length>0)?'block':'none';
// LV context detection
var _ctxLVDev=null;if(LV_DEVICES)LV_DEVICES.forEach(function(d){if(Math.sqrt((p.x-d.x)**2+(p.y-d.y)**2)<18)_ctxLVDev=d;});
document.getElementById('ctxLVEdit').style.display=_ctxLVDev?'block':'none';
document.getElementById('ctxLVCopy').style.display=_ctxLVDev?'block':'none';
document.getElementById('ctxLVMultiCopy').style.display=_ctxLVDev?'block':'none';
document.getElementById('ctxLVPolarCopy').style.display=_ctxLVDev?'block':'none';
document.getElementById('ctxLVMove').style.display=_ctxLVDev?'block':'none';
document.getElementById('ctxLVDel').style.display=_ctxLVDev?'block':'none';
// Show FAS/PA connect options based on device type
var _lvIsFAS=_ctxLVDev&&LV_DEVICE_DB[_ctxLVDev.devType]&&LV_DEVICE_DB[_ctxLVDev.devType].cat==='FAS'&&LV_DEVICE_DB[_ctxLVDev.devType].subcat!=='Panel';
var _lvIsPA=_ctxLVDev&&LV_DEVICE_DB[_ctxLVDev.devType]&&LV_DEVICE_DB[_ctxLVDev.devType].cat==='PA'&&LV_DEVICE_DB[_ctxLVDev.devType].subcat==='Speaker';
document.getElementById('ctxLVFASConnect').style.display=_lvIsFAS?'block':'none';
document.getElementById('ctxLVPAConnect').style.display=_lvIsPA?'block':'none';
document.getElementById('ctxLVElevEdit').style.display=_ctxLVDev?'block':'none';
// ═══ VRF ITEM CONTEXT DETECTION ═══
var _ctxVrf=null;
if(typeof VRF_ITEMS!=='undefined'&&VRF_ITEMS){_ctxVrf=findVrfItemAt(p);}
window._ctxVrfItem=_ctxVrf;
var hasVrf=!!_ctxVrf;
document.getElementById('ctxVrfSep').style.display=hasVrf?'block':'none';
document.getElementById('ctxVrfConn').style.display=hasVrf?'block':'none';
document.getElementById('ctxVrfElev').style.display=hasVrf?'block':'none';
document.getElementById('ctxVrfProps').style.display=hasVrf?'block':'none';
document.getElementById('ctxVrfRotate').style.display=hasVrf?'block':'none';
document.getElementById('ctxVrfDisconn').style.display=hasVrf?'block':'none';
document.getElementById('ctxVrfDel').style.display=hasVrf?'block':'none';
if(_ctxVrf){selIT=_ctxVrf;}
// Annotation context: detect if near any element or annotation
var _anyElement=_ctxPipe||_ctxElSock||_ctxElDB||_ctxLVDev||isSprinkler||isFixture||ctxTarget.duct||ctxTarget.item;
document.getElementById('ctxAnnotHere').style.display=_anyElement?'block':'none';
// ✅ Check if clicked on a Revit-style annotation
var _nearAnnot = findAnnotationAtPoint(p);
window._ctxAnnotation = _nearAnnot;
document.getElementById('ctxAnnotDel').style.display = _nearAnnot ? 'block' : 'none';
if(_ctxLVDev)window._ctxLVDevice=_ctxLVDev;
if(_ctxElSock)window._ctxElecSocket=_ctxElSock;
window._ctxElSock=_ctxElSock;
if(_ctxElDB)window._ctxElecDB=_ctxElDB;
if(isSprinkler){selPX=_ctxFx2;selEl=null;selIT=null;selPP=null;selPV=null;}
else if(isFixture&&!isSprinkler){selPX=_ctxFx2;selEl=null;selIT=null;selPP=null;selPV=null;}
else if(isValve){selPV=_ctxVlv2;selEl=null;selIT=null;selPP=null;selPX=null;}
else if(_ctxPipe&&!ctxTarget.duct&&!ctxTarget.item){selPP=_ctxPipe;selEl=null;selIT=null;selPX=null;selPV=null;}
// Show fixture connector panel context items
document.getElementById('ctxFxSep').style.display=(isFixture&&!isSprinkler)?'block':'none';
document.getElementById('ctxFxProps').style.display=(isFixture&&!isSprinkler)?'flex':'none';
document.getElementById('ctxFxPipe').style.display=(isFixture&&!isSprinkler)?'flex':'none';
document.getElementById('ctxFxDrop').style.display=(isFixture&&!isSprinkler)?'flex':'none';
document.getElementById('ctxFxEditAll').style.display=(isFixture&&!isSprinkler)?'flex':'none';
document.getElementById('ctxFxDisconn').style.display=(isFixture&&!isSprinkler)?'flex':'none';
// ═══ RACEWAY / CABLE TRAY CONTEXT DETECTION ═══
var _ctxRW=null,_ctxRWd=999;
EL_RACEWAYS.forEach(function(rw){
var lsq=(rw.end.x-rw.start.x)**2+(rw.end.y-rw.start.y)**2;if(lsq<1)return;
var t=Math.max(0,Math.min(1,((p.x-rw.start.x)*(rw.end.x-rw.start.x)+(p.y-rw.start.y)*(rw.end.y-rw.start.y))/lsq));
var px=rw.start.x+t*(rw.end.x-rw.start.x),py=rw.start.y+t*(rw.end.y-rw.start.y);
var d=Math.sqrt((p.x-px)**2+(p.y-py)**2);if(d<15&&d<_ctxRWd){_ctxRWd=d;_ctxRW=rw;}
});
var _ctxCT=null,_ctxCTd=999;
EL_CTRAYS.forEach(function(ct){
var lsq=(ct.end.x-ct.start.x)**2+(ct.end.y-ct.start.y)**2;if(lsq<1)return;
var t=Math.max(0,Math.min(1,((p.x-ct.start.x)*(ct.end.x-ct.start.x)+(p.y-ct.start.y)*(ct.end.y-ct.start.y))/lsq));
var px=ct.start.x+t*(ct.end.x-ct.start.x),py=ct.start.y+t*(ct.end.y-ct.start.y);
var d=Math.sqrt((p.x-px)**2+(p.y-py)**2);if(d<15&&d<_ctxCTd){_ctxCTd=d;_ctxCT=ct;}
});
window._ctxRaceway=_ctxRW;window._ctxCTray=_ctxCT;
// Ceiling trunking right-click detection
var _ctxTK=null,_ctxTKd=999;
EL_CEILTRUNKS.forEach(function(tk){
var lsq=(tk.end.x-tk.start.x)**2+(tk.end.y-tk.start.y)**2;if(lsq<1)return;
var t=Math.max(0,Math.min(1,((p.x-tk.start.x)*(tk.end.x-tk.start.x)+(p.y-tk.start.y)*(tk.end.y-tk.start.y))/lsq));
var px3=tk.start.x+t*(tk.end.x-tk.start.x),py3=tk.start.y+t*(tk.end.y-tk.start.y);
var d=Math.sqrt((p.x-px3)**2+(p.y-py3)**2);if(d<15&&d<_ctxTKd){_ctxTKd=d;_ctxTK=tk;}
});
window._ctxTrunk=_ctxTK;
var hasRWCT=!!(_ctxRW||_ctxCT||_ctxTK);
document.getElementById('ctxRWElev').style.display=hasRWCT?'block':'none';
document.getElementById('ctxRWDel').style.display=hasRWCT?'block':'none';
document.getElementById('ctxRWCopy').style.display=hasRWCT?'block':'none';
document.getElementById('ctxRWMultiCopy').style.display=hasRWCT?'block':'none';
document.getElementById('ctxRWMove').style.display=hasRWCT?'block':'none';
document.getElementById('ctxCTProps').style.display=_ctxCT?'block':'none';
document.getElementById('ctxTKProps').style.display=_ctxTK?'block':'none';
// JBox/Conduit fitting context
var _ctxJB=null;EL_JBOXES.forEach(function(j){if(Math.sqrt((p.x-j.x)**2+(p.y-j.y)**2)<20)_ctxJB=j;});
if(_ctxJB){window._ctxElecSocket=_ctxJB;window._ctxElSock=_ctxJB;window._ctxJBox=_ctxJB;}else{window._ctxJBox=null;}
document.getElementById('ctxJBEdit').style.display=_ctxJB?'block':'none';
document.getElementById('ctxJBCopy').style.display=_ctxJB?'block':'none';
document.getElementById('ctxJBMove').style.display=_ctxJB?'block':'none';
document.getElementById('ctxJBDel').style.display=_ctxJB?'block':'none';
// Store selected raceway/ctray/trunk for operations
if(_ctxRW){window._selRaceway=_ctxRW;window._selCtray=null;window._selTrunk=null;}
if(_ctxCT){window._selCtray=_ctxCT;window._selRaceway=null;window._selTrunk=null;}
if(_ctxTK){window._selTrunk=_ctxTK;window._selRaceway=null;window._selCtray=null;}
// Wall/Partition finish context menu
var hasWall=!!window._selArchWall;
document.getElementById('ctxWallFinishSep').style.display=hasWall?'block':'none';
document.getElementById('ctxWallFinish').style.display=hasWall?'block':'none';
document.getElementById('ctxWallFinishAll').style.display=hasWall?'block':'none';
showCtx(e.clientX,e.clientY);});
cv.addEventListener('auxclick',function(e){if(e.button===1)e.preventDefault();});

function ctxEditElev(){
hideCtx();
if(ctxTarget.duct){showElevEditor(ctxTarget.duct,'duct');}
else if(ctxTarget.item){showElevEditor(ctxTarget.item,'item');}
else if(ctxTarget.pipe){showElevEditor(ctxTarget.pipe,'pipe');}
}
// ═══ RACEWAY / CABLE TRAY ELEVATION EDIT ═══
function ctxEditRWElev(){
hideCtx();
var el=window._ctxRaceway||window._ctxCTray||window._ctxTrunk;
if(!el)return;
var isCT=!!window._ctxCTray;
var isTK=!!window._ctxTrunk;
var typeName=isTK?'Ceiling Trunking':isCT?'Cable Tray':'Raceway';
var curElev=el.elev||0;
var newElev=prompt(typeName+' Elevation (mm):\nCurrent: '+curElev+'mm\n\nEnter new elevation:',curElev);
if(newElev===null)return;
newElev=parseInt(newElev);if(isNaN(newElev))return;
var oldElev=curElev;
svU();
el.elev=newElev;
// If elevation changed, add elevation change marker at end point
if(oldElev!==newElev){
var elevDiff=newElev-oldElev;
var isUp=elevDiff>0;
// Store elevation transition on the segment
el._elevTransition={from:oldElev,to:newElev,dir:isUp?'up':'down',diff:Math.abs(elevDiff)};
}
draw();
document.getElementById('cMode').textContent=typeName+' '+el.tag+' elevation: '+oldElev+'mm \u2192 '+newElev+'mm';
}
function ctxDeleteRW(){
hideCtx();
var rw=window._ctxRaceway;
var ct=window._ctxCTray;
if(rw){svU();EL_RACEWAYS=EL_RACEWAYS.filter(function(r){return r!==rw;});draw();document.getElementById('cMode').textContent='Deleted raceway '+rw.tag;}
else if(ct){svU();EL_CTRAYS=EL_CTRAYS.filter(function(c){return c!==ct;});draw();document.getElementById('cMode').textContent='Deleted cable tray '+ct.tag;}
var tk=window._ctxTrunk;
if(tk){svU();EL_CEILTRUNKS=EL_CEILTRUNKS.filter(function(t2){return t2!==tk;});draw();document.getElementById('cMode').textContent='Deleted ceiling trunking '+tk.tag;}
}

// ═══ V9.22: COPY / MULTI-COPY / MOVE for Raceway, Cable Tray, Trunking ═══
function _getRWCTTarget(){
return window._ctxRaceway||window._ctxCTray||window._ctxTrunk||window._selRaceway||window._selCtray||window._selTrunk;
}
function _getRWCTType(el){
if(!el)return null;
if(EL_RACEWAYS.indexOf(el)>=0)return 'raceway';
if(EL_CTRAYS.indexOf(el)>=0)return 'ctray';
if(typeof EL_CEILTRUNKS!=='undefined'&&EL_CEILTRUNKS.indexOf(el)>=0)return 'trunk';
return null;
}
function _cloneRWCT(el,dx,dy){
var n=JSON.parse(JSON.stringify(el));
n.id=Date.now()+Math.random()*1000;
n.start.x+=dx;n.start.y+=dy;n.end.x+=dx;n.end.y+=dy;
var tp=_getRWCTType(el);
n.tag=(tp==='raceway'?'RW':tp==='ctray'?'CT':'TK')+'-'+String(typeof elIdCounter!=='undefined'?elIdCounter++:Date.now()%1000).padStart(2,'0');
return n;
}
function ctxCopyRWCT(){
var el=_getRWCTTarget();if(!el)return;
var tp=_getRWCTType(el);if(!tp)return;
svU();
var dx=30/zm,dy=30/zm;
var n=_cloneRWCT(el,dx,dy);
if(tp==='raceway')EL_RACEWAYS.push(n);
else if(tp==='ctray')EL_CTRAYS.push(n);
else if(tp==='trunk')EL_CEILTRUNKS.push(n);
draw();
document.getElementById('cMode').textContent='📋 Copied '+n.tag+' ('+tp+')';
}
function ctxMultiCopyRWCT(){
var el=_getRWCTTarget();if(!el)return;
var tp=_getRWCTType(el);if(!tp)return;
var cnt=parseInt(prompt('Number of copies:','3'));if(!cnt||cnt<1)return;
var dir=prompt('Direction? (R=right, D=down, L=left, U=up)','R');if(!dir)return;
var sp=parseInt(prompt('Spacing (mm):','500'));if(!sp||sp<10)return;
svU();
var spPx=mm2px(sp);
var ddx=0,ddy=0;
if(dir.toUpperCase()==='R')ddx=spPx;
else if(dir.toUpperCase()==='L')ddx=-spPx;
else if(dir.toUpperCase()==='D')ddy=spPx;
else if(dir.toUpperCase()==='U')ddy=-spPx;
for(var i=1;i<=cnt;i++){
var n=_cloneRWCT(el,ddx*i,ddy*i);
if(tp==='raceway')EL_RACEWAYS.push(n);
else if(tp==='ctray')EL_CTRAYS.push(n);
else if(tp==='trunk')EL_CEILTRUNKS.push(n);
}
draw();
document.getElementById('cMode').textContent='📐 Multi-copied '+cnt+'× '+tp;
}
function ctxMoveRWCT(){
var el=_getRWCTTarget();if(!el)return;
var tp=_getRWCTType(el);if(!tp)return;
window._moveRWCT=el;
window._moveRWCTType=tp;
window._moveRWCTOrigin={x:(el.start.x+el.end.x)/2,y:(el.start.y+el.end.y)/2};
tool={t:'moveRWCT',s:''};
document.getElementById('cMode').textContent='✥ Move '+tp+' '+el.tag+' — Click new position | ESC cancel';
}
// JBox operations
function ctxCopyJBox(){
var jb=window._ctxJBox;if(!jb)return;
svU();
var n=JSON.parse(JSON.stringify(jb));
n.id=Date.now()+Math.random()*500;
n.tag='JB-'+String(typeof elIdCounter!=='undefined'?elIdCounter++:Date.now()%1000).padStart(2,'0');
n.x+=30/zm;n.y+=30/zm;
// Reset port occupancy on copy
if(n.ports)n.ports.forEach(function(p){p.occupied=false;p.segId=null;});
EL_JBOXES.push(n);
draw();
document.getElementById('cMode').textContent='📋 Copied JBox '+n.tag;
}
function ctxMoveJBox(){
var jb=window._ctxJBox;if(!jb)return;
window._moveJBox=jb;
tool={t:'moveJBox',s:''};
document.getElementById('cMode').textContent='✥ Move JBox '+jb.tag+' — Click new position | ESC cancel';
}
function ctxDeleteJBox(){
var jb=window._ctxJBox;if(!jb)return;
svU();
EL_JBOXES=EL_JBOXES.filter(function(j){return j!==jb;});
// Free ports on connected segments
if(jb.connectedSegs){
jb.connectedSegs.forEach(function(segId){
var s=EL_RACEWAYS.find(function(r){return r.id===segId;})||EL_CTRAYS.find(function(c){return c.id===segId;})||(typeof EL_CEILTRUNKS!=='undefined'?EL_CEILTRUNKS.find(function(t2){return t2.id===segId;}):null);
if(s)s._jboxId=null;
});
}
draw();
document.getElementById('cMode').textContent='🗑 Deleted JBox '+jb.tag;
}

// ═══ CABLE TRAY PROPERTIES EDITOR (Right-Click) ═══
function ctxEditCTProps(){
hideCtx();
var ct=window._ctxCTray;
if(!ct)return;
var info=CTRAY_DB[ct.rwType]||{};
var ex=document.getElementById('ctPropsPop');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='ctPropsPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #37474F;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:420px;max-width:550px;';
var svcInfo=RW_SERVICES[ct.service]||RW_SERVICES.GEN;
var h='<div style="background:linear-gradient(135deg,#37474F,#455A64);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<div><div style="font-weight:700;font-size:0.9rem">\u2397 Cable Tray Properties — '+ct.tag+'</div>';
h+='<div style="font-size:0.6rem;opacity:0.85">'+(ct.sizeName||info.name||ct.rwType)+' | '+(info.type||'Perforated')+'</div></div>';
h+='<button onclick="document.getElementById(\'ctPropsPop\').remove()" style="background:none;border:2px solid rgba(255,255,255,0.5);color:#fff;border-radius:50%;width:26px;height:26px;cursor:pointer;font-size:0.9rem">\u2715</button></div>';
h+='<div style="padding:12px">';
// Current info display
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:10px;font-size:0.68rem">';
h+='<div style="background:#ECEFF1;padding:5px 8px;border-radius:4px"><b>Width:</b> '+(info.w||ct.width||'?')+'mm</div>';
h+='<div style="background:#ECEFF1;padding:5px 8px;border-radius:4px"><b>Height:</b> '+(info.h||'?')+'mm</div>';
h+='<div style="background:#ECEFF1;padding:5px 8px;border-radius:4px"><b>Type:</b> '+(info.type||'Perforated')+'</div>';
h+='<div style="background:#ECEFF1;padding:5px 8px;border-radius:4px"><b>Area:</b> '+(info.area||0).toLocaleString()+' mm²</div>';
h+='<div style="background:#ECEFF1;padding:5px 8px;border-radius:4px"><b>Fill 40%:</b> '+(info.fillArea||0).toLocaleString()+' mm²</div>';
h+='<div style="background:#ECEFF1;padding:5px 8px;border-radius:4px"><b>Length:</b> '+(ct.length||0)+'mm</div>';
h+='</div>';
// Editable fields
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
// Elevation
h+='<div><label style="font-size:0.68rem;font-weight:700;color:#37474F">Elevation (mm)</label><br>';
h+='<input id="ctPropElev" type="number" value="'+(ct.elev||3000)+'" min="0" max="30000" step="50" style="width:100%;padding:5px;font-size:0.75rem;border:2px solid #546E7A;border-radius:4px"></div>';
// Thickness
var tOpts=(info.t||[1.6,2.0,2.5]);
h+='<div><label style="font-size:0.68rem;font-weight:700;color:#37474F">Thickness (mm)</label><br>';
h+='<select id="ctPropThick" style="width:100%;padding:5px;font-size:0.75rem;border:2px solid #546E7A;border-radius:4px">';
tOpts.forEach(function(t){h+='<option value="'+t+'"'+(t===(ct.thickness||2.0)?' selected':'')+'>'+t+' mm</option>';});
h+='</select></div>';
h+='</div>';
// Finish
h+='<div style="margin-bottom:10px"><label style="font-size:0.68rem;font-weight:700;color:#37474F">Finish / Coating</label><br>';
h+='<select id="ctPropFinish" style="width:100%;padding:5px;font-size:0.75rem;border:2px solid #546E7A;border-radius:4px">';
var finishes=['HDG (Hot Dip Galvanized)','Pre-Galvanized','Aluminum','SS304','SS316','Powder Coated (PC)','HDG + PC','Marine Grade Aluminum'];
finishes.forEach(function(f){h+='<option value="'+f+'"'+(f===(ct.finish||'HDG (Hot Dip Galvanized)')?' selected':'')+'>'+f+'</option>';});
h+='</select></div>';
// Service type
h+='<div style="margin-bottom:10px"><label style="font-size:0.68rem;font-weight:700;color:#37474F">Service Type</label>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:3px;margin-top:3px">';
Object.keys(RW_SERVICES).forEach(function(k){
var s=RW_SERVICES[k];var isSel=(ct.service===k);
h+='<label style="display:flex;align-items:center;gap:3px;padding:3px 6px;border:2px solid '+(isSel?s.col:'#eee')+';border-radius:4px;cursor:pointer;font-size:0.62rem;background:'+(isSel?s.fill:'#fff')+'" onclick="this.parentElement.querySelectorAll(\'label\').forEach(function(l){l.style.borderColor=\'#eee\';l.style.background=\'#fff\'});this.style.borderColor=\''+s.col+'\';this.style.background=\''+s.fill+'\'">';
h+='<input type="radio" name="ctPropSvc" value="'+k+'"'+(isSel?' checked':'')+' style="width:10px;height:10px">';
h+='<span style="width:8px;height:8px;border-radius:2px;background:'+s.col+';flex-shrink:0"></span>';
h+='<span style="color:'+s.col+';font-weight:600">'+s.name+'</span></label>';
});
h+='</div></div>';
// Change tray size
h+='<div style="margin-bottom:10px;background:#FFF8E1;border:2px dashed #FF9800;border-radius:6px;padding:8px">';
h+='<div style="font-weight:700;font-size:0.7rem;color:#E65100;margin-bottom:4px">\u21C6 Change Tray Size</div>';
h+='<div style="display:flex;gap:6px;align-items:end;flex-wrap:wrap">';
h+='<div><label style="font-size:0.58rem;color:#666">Type</label><br><select id="ctPropNewType" style="padding:3px;font-size:0.68rem;border:1px solid #ccc;border-radius:3px"><option value="Perforated">Perforated</option><option value="Ladder">Ladder</option><option value="HD GS Channel">HD GS</option><option value="Basket/Cablofoil">Basket</option></select></div>';
h+='<div><label style="font-size:0.58rem;color:#666">Width</label><br><select id="ctPropNewW" style="padding:3px;font-size:0.68rem;border:1px solid #ccc;border-radius:3px">';
[100,150,200,300,450,600,750,900,1000,1200].forEach(function(w){h+='<option value="'+w+'"'+(w===(info.w||300)?' selected':'')+'>'+w+'mm</option>';});
h+='</select></div>';
h+='<div><label style="font-size:0.58rem;color:#666">Height</label><br><select id="ctPropNewH" style="padding:3px;font-size:0.68rem;border:1px solid #ccc;border-radius:3px">';
[25,40,50,75,100].forEach(function(hv){h+='<option value="'+hv+'"'+(hv===(info.h||50)?' selected':'')+'>'+hv+'mm</option>';});
h+='</select></div>';
h+='</div></div>';
// Buttons
h+='<div style="display:flex;gap:8px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'ctPropsPop\').remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.72rem">Cancel</button>';
h+='<button onclick="_applyCTProps()" style="padding:5px 14px;background:#37474F;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.72rem">\u2713 Apply Changes</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}
function _applyCTProps(){
var ct=window._ctxCTray;if(!ct)return;
svU();
ct.elev=parseInt(document.getElementById('ctPropElev').value)||3000;
ct.thickness=parseFloat(document.getElementById('ctPropThick').value)||2.0;
ct.finish=document.getElementById('ctPropFinish').value||'HDG';
var svcRd=document.querySelector('input[name="ctPropSvc"]:checked');
if(svcRd)ct.service=svcRd.value;
// Check for size change
var newType=document.getElementById('ctPropNewType').value;
var newW=parseInt(document.getElementById('ctPropNewW').value)||300;
var newH=parseInt(document.getElementById('ctPropNewH').value)||50;
var prefix=newType==='Perforated'?'CT_P_':newType==='Ladder'?'CT_L_':newType==='HD GS Channel'?'CT_HD_':'CT_BK_';
var newKey=prefix+newW+'x'+newH;
if(CTRAY_DB[newKey]&&newKey!==ct.rwType){
ct.rwType=newKey;ct.sizeName=CTRAY_DB[newKey].name;ct.width=newW;
}
document.getElementById('ctPropsPop').remove();
draw();
document.getElementById('cMode').textContent='Updated '+ct.tag+' | EL:'+ct.elev+'mm | '+ct.thickness+'mm '+ct.finish;
}

// ═══ JUNCTION BOX TYPE / SIZE EDITOR (Right-Click) ═══
function ctxEditJBoxProps(){
hideCtx();
var jb=window._ctxJBox;
if(!jb)return;
var ex=document.getElementById('jbEditPop');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='jbEditPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #455A64;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:360px;';
var h='<div style="background:#455A64;color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;font-weight:700;font-size:0.85rem">\u254B Edit Junction — '+jb.tag+'</div>';
h+='<div style="padding:12px">';
h+='<div style="font-size:0.65rem;color:#666;margin-bottom:6px">Current: '+(jb.juncType||'Auto')+' | '+jb.width+'\u00D7'+(jb.trayHeight||jb.height||50)+'mm | EL:'+(jb.elev||'—')+'mm</div>';
// Junction type
h+='<div style="margin-bottom:8px"><label style="font-size:0.7rem;font-weight:700;color:#37474F">Junction Type</label>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:3px;margin-top:3px">';
var jtypes=[{v:'4-Way Cross',s:'\u254B'},{v:'3-Way Tee',s:'\u2524'},{v:'2-Way Bend 90\u00B0',s:'\u2518'},{v:'2-Way Straight',s:'\u2550'},{v:'2-Way Bend 45\u00B0',s:'\u2572'},{v:'Reducer',s:'\u25B7\u25C1'}];
jtypes.forEach(function(jt){
var isSel=(jb.juncType===jt.v);
h+='<label style="display:flex;align-items:center;gap:3px;padding:3px 6px;border:2px solid '+(isSel?'#FF6F00':'#eee')+';border-radius:4px;cursor:pointer;font-size:0.65rem;background:'+(isSel?'#FFF8E1':'#fff')+'">';
h+='<input type="radio" name="jbEditType" value="'+jt.v+'"'+(isSel?' checked':'')+' style="width:10px;height:10px">';
h+='<span style="font-size:0.9rem;font-weight:700">'+jt.s+'</span> <span style="font-weight:600">'+jt.v+'</span></label>';
});
h+='</div></div>';
// Size + Elevation
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:8px">';
h+='<div><label style="font-size:0.62rem;font-weight:700">Width (mm)</label><br>';
h+='<select id="jbEditW" style="width:100%;padding:4px;font-size:0.72rem;border:1px solid #999;border-radius:3px">';
[100,150,200,250,300,350,400,450,500,600,750].forEach(function(w){h+='<option value="'+w+'"'+(w===jb.width?' selected':'')+'>'+w+'</option>';});
h+='</select></div>';
h+='<div><label style="font-size:0.62rem;font-weight:700">Tray Ht (mm)</label><br>';
h+='<select id="jbEditTH" style="width:100%;padding:4px;font-size:0.72rem;border:1px solid #999;border-radius:3px">';
[25,40,50,75,100].forEach(function(hv){h+='<option value="'+hv+'"'+(hv===(jb.trayHeight||50)?' selected':'')+'>'+hv+'</option>';});
h+='</select></div>';
h+='<div><label style="font-size:0.62rem;font-weight:700">Elevation (mm)</label><br>';
h+='<input id="jbEditElev" type="number" value="'+(jb.elev||3000)+'" min="0" max="30000" step="50" style="width:100%;padding:4px;font-size:0.72rem;border:1px solid #999;border-radius:3px"></div>';
h+='</div>';
// Buttons
h+='<div style="display:flex;gap:6px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'jbEditPop\').remove()" style="padding:5px 12px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.72rem">Cancel</button>';
h+='<button onclick="_applyJBEdit()" style="padding:5px 12px;background:#455A64;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.72rem">\u2713 Apply</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}
function _applyJBEdit(){
var jb=window._ctxJBox;if(!jb)return;
svU();
var selType=document.querySelector('input[name="jbEditType"]:checked');
if(selType)jb.juncType=selType.value;
jb.width=parseInt(document.getElementById('jbEditW').value)||300;
jb.trayHeight=parseInt(document.getElementById('jbEditTH').value)||50;
jb.elev=parseInt(document.getElementById('jbEditElev').value)||3000;
jb.sizeLabel=jb.width+'\u00D7'+jb.trayHeight+'mm';
// Update ports based on type
if(jb.juncType==='4-Way Cross')jb.ports={top:true,right:true,bottom:true,left:true};
else if(jb.juncType==='3-Way Tee')jb.ports={top:true,right:true,bottom:false,left:true};
else jb.ports={top:true,right:false,bottom:true,left:false};
document.getElementById('jbEditPop').remove();
draw();
document.getElementById('cMode').textContent='Updated '+jb.tag+' \u2192 '+jb.juncType+' '+jb.width+'\u00D7'+jb.trayHeight+'mm EL:'+jb.elev+'mm';
}

// ═══ CABLE TRAY BOQ — Auto-detect fittings, lengths, risers, accessories ═══
function _boqDetectCTFittings(trays){
  var SNAP=20,jMap={},fittings={};
  // Build junction map from all endpoints
  trays.forEach(function(ct){
    [{x:ct.start.x,y:ct.start.y},{x:ct.end.x,y:ct.end.y}].forEach(function(pt){
      var found=false;
      Object.keys(jMap).forEach(function(k){
        var j=jMap[k];
        if(Math.abs(j.x-pt.x)<SNAP&&Math.abs(j.y-pt.y)<SNAP){
          if(!j.tags[ct.id]){j.segs.push(ct);j.tags[ct.id]=true;}found=true;
        }
      });
      if(!found){var k=Math.round(pt.x/SNAP)+'_'+Math.round(pt.y/SNAP);
        if(!jMap[k])jMap[k]={x:pt.x,y:pt.y,segs:[],tags:{}};
        jMap[k].segs.push(ct);jMap[k].tags[ct.id]=true;
      }
    });
  });
  // Analyze each junction point
  Object.values(jMap).forEach(function(j){
    var unique=j.segs;var cnt=unique.length;if(cnt<2)return;
    var sizes=[...new Set(unique.map(function(s){return (s.width||200)+'x'+(CTRAY_DB[s.rwType]||{}).h||(s.height||50);}))];
    var mainW=Math.max.apply(null,unique.map(function(s){return s.width||200;}));
    var mainH=(CTRAY_DB[(unique[0]||{}).rwType]||{}).h||unique[0].height||50;
    var svc=unique[0].service||'GEN';
    // Detect elevation change at this junction (vertical bend needed)
    var elevs=[...new Set(unique.map(function(s){return s.elev||0;}))];
    var hasElevChange=elevs.length>1;
    var type='';
    if(sizes.length>1&&cnt===2){type='reducer';}
    else if(cnt===2){
      var angs=unique.map(function(seg){
        var dS=Math.sqrt((seg.start.x-j.x)**2+(seg.start.y-j.y)**2);
        var dE=Math.sqrt((seg.end.x-j.x)**2+(seg.end.y-j.y)**2);
        var dx,dy;
        if(dS<dE){dx=seg.end.x-seg.start.x;dy=seg.end.y-seg.start.y;}
        else{dx=seg.start.x-seg.end.x;dy=seg.start.y-seg.end.y;}
        return Math.atan2(dy,dx);
      });
      var diff=Math.abs(angs[0]-angs[1]);if(diff>Math.PI)diff=2*Math.PI-diff;
      var deg=diff*180/Math.PI;
      if(deg>60&&deg<120)type='bend_90';
      else if(deg>25&&deg<=60)type='bend_45';
      else if(deg>120&&deg<170)type='bend_'+Math.round(deg);
      else type='straight_coupler';
    }
    else if(cnt===3)type='tee';
    else if(cnt>=4)type='cross';
    if(!type)return;
    // Count horizontal fitting
    var key=type+'|'+mainW+'x'+mainH+'|'+svc;
    if(!fittings[key])fittings[key]={type:type,size:mainW+'x'+mainH,svc:svc,w:mainW,h:mainH,count:0};
    fittings[key].count++;
    // If elevation changes at this junction → add vertical bend(s)
    // Each elevation transition needs 2× 90° vertical bends (down from horizontal → vertical run → horizontal again)
    if(hasElevChange){
      var vbKey='vert_bend_90|'+mainW+'x'+mainH+'|'+svc;
      if(!fittings[vbKey])fittings[vbKey]={type:'vert_bend_90',size:mainW+'x'+mainH,svc:svc,w:mainW,h:mainH,count:0};
      fittings[vbKey].count+=2; // 2 vertical bends per elevation transition
    }
  });
  return fittings;
}
function _boqCTElevRisers(trays){
  var risers={},SNAP=20,seen={};
  trays.forEach(function(ct){
    if(!ct.elev)return;
    trays.forEach(function(ot){
      if(ot===ct||ot.service!==ct.service)return;
      if(!ot.elev||ot.elev===ct.elev)return;
      var pairKey=[ct.id,ot.id].sort().join('|');
      if(seen[pairKey])return;
      // Check endpoints connect
      var d1=Math.sqrt((ct.start.x-ot.end.x)**2+(ct.start.y-ot.end.y)**2);
      var d2=Math.sqrt((ct.end.x-ot.start.x)**2+(ct.end.y-ot.start.y)**2);
      var d3=Math.sqrt((ct.start.x-ot.start.x)**2+(ct.start.y-ot.start.y)**2);
      var d4=Math.sqrt((ct.end.x-ot.end.x)**2+(ct.end.y-ot.end.y)**2);
      if(d1>SNAP&&d2>SNAP&&d3>SNAP&&d4>SNAP)return;
      seen[pairKey]=true;
      var diffMM=Math.abs(ct.elev-ot.elev);
      if(diffMM<50)return;
      var dir=ct.elev>ot.elev?'Drop':'Riser'; // from ct perspective going to ot
      // Use higher elevation as reference direction
      if(ct.elev<ot.elev)dir='Riser';else dir='Drop';
      var w=Math.max(ct.width||200,ot.width||200);
      var hh=(CTRAY_DB[ct.rwType]||{}).h||ct.height||50;
      var key=dir+'|'+w+'x'+hh+'|'+ct.service;
      if(!risers[key])risers[key]={dir:dir,w:w,h:hh,svc:ct.service,count:0,totalLen:0};
      risers[key].count++;risers[key].totalLen+=diffMM/1000;
    });
  });
  return risers;
}
function _ctFitName(type){
  var map={bend_90:'90\u00B0 Horizontal Bend',bend_45:'45\u00B0 Horizontal Bend',tee:'Tee Branch (3-Way)',cross:'4-Way Cross',
    reducer:'Reducer/Transition',straight_coupler:'Straight Coupler',
    vert_bend_90:'90\u00B0 Vertical Bend (Riser/Drop)'};
  if(type.startsWith('bend_')&&!map[type]){var deg=type.split('_')[1];return deg+'\u00B0 Bend';}
  return map[type]||type;
}

function placeCTrayJunction(){
cancelAllModes();
var ex=document.getElementById('ctJuncPop');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='ctJuncPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #455A64;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:380px;';
var h='<div style="background:#455A64;color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;font-weight:700;font-size:0.85rem">\u254B Cable Tray Junction / 4-Way Connector</div>';
h+='<div style="padding:12px">';
h+='<div style="font-size:0.65rem;color:#666;margin-bottom:8px">Place a junction box at cable tray intersections, turns, or tee points. 4-side connector for joining trays from any direction.</div>';
// Junction type
h+='<div style="margin-bottom:10px"><label style="font-size:0.7rem;font-weight:700;color:#37474F">Junction Type</label>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:4px">';
['4-Way Cross','3-Way Tee','2-Way Elbow','2-Way Straight'].forEach(function(jt,i){
var icons=['\u254B','\u2524','\u2518','\u2550'];
h+='<label style="display:flex;align-items:center;gap:4px;padding:5px 8px;border:2px solid '+(i===0?'#FF6F00':'#eee')+';border-radius:5px;cursor:pointer;font-size:0.68rem;background:'+(i===0?'#FFF8E1':'#fff')+'" onclick="this.parentElement.querySelectorAll(\'label\').forEach(function(l){l.style.borderColor=\'#eee\';l.style.background=\'#fff\'});this.style.borderColor=\'#FF6F00\';this.style.background=\'#FFF8E1\'">';
h+='<input type="radio" name="ctJuncType" value="'+jt+'"'+(i===0?' checked':'')+' style="width:12px;height:12px">';
h+='<span style="font-size:1rem;font-weight:700">'+icons[i]+'</span> <span style="font-weight:600">'+jt+'</span></label>';
});
h+='</div></div>';
// Size
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
h+='<div><label style="font-size:0.68rem;font-weight:700;color:#37474F">Width (mm)</label><br>';
h+='<select id="ctJuncW" style="width:100%;padding:5px;font-size:0.75rem;border:2px solid #546E7A;border-radius:4px">';
[100,150,200,250,300,350,400,450,500,600,750].forEach(function(w){h+='<option value="'+w+'"'+(w===300?' selected':'')+'>'+w+'mm</option>';});
h+='</select></div>';
h+='<div><label style="font-size:0.68rem;font-weight:700;color:#37474F">Height (mm)</label><br>';
h+='<select id="ctJuncH" style="width:100%;padding:5px;font-size:0.75rem;border:2px solid #546E7A;border-radius:4px">';
[25,40,50,75,100].forEach(function(hv){h+='<option value="'+hv+'"'+(hv===50?' selected':'')+'>'+hv+'mm</option>';});
h+='</select></div>';
h+='</div>';
// Elevation
h+='<div style="margin-bottom:10px"><label style="font-size:0.68rem;font-weight:700;color:#37474F">Elevation (mm)</label><br>';
h+='<input id="ctJuncElev" type="number" value="3000" min="0" max="30000" step="50" style="width:100%;padding:5px;font-size:0.75rem;border:2px solid #546E7A;border-radius:4px"></div>';
// Material
h+='<div style="margin-bottom:10px"><label style="font-size:0.68rem;font-weight:700;color:#37474F">Finish</label><br>';
h+='<select id="ctJuncFinish" style="width:100%;padding:5px;font-size:0.72rem;border:2px solid #546E7A;border-radius:4px">';
h+='<option value="HDG">HDG</option><option value="Pre-Galv">Pre-Galvanized</option><option value="SS304">SS304</option><option value="PC">Powder Coated</option></select></div>';
h+='<div style="display:flex;gap:8px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'ctJuncPop\').remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.72rem">Cancel</button>';
h+='<button onclick="_confirmPlaceCTJunc()" style="padding:5px 14px;background:#455A64;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.72rem">\u254B Place Junction</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}
function _confirmPlaceCTJunc(){
var jType=document.querySelector('input[name="ctJuncType"]:checked')?.value||'4-Way Cross';
var jW=parseInt(document.getElementById('ctJuncW').value)||300;
var jH=parseInt(document.getElementById('ctJuncH').value)||50;
var jElev=parseInt(document.getElementById('ctJuncElev').value)||3000;
var jFinish=document.getElementById('ctJuncFinish').value||'HDG';
document.getElementById('ctJuncPop').remove();
tool={t:'ctray_junction',juncType:jType,juncW:jW,juncH:jH,elev:jElev,finish:jFinish};
document.getElementById('cMode').textContent='\u254B Click to place '+jType+' Junction '+jW+'\u00D7'+jH+'mm EL:'+jElev+'mm — ESC cancel';
}
function showCtx(x,y){
  var m=document.getElementById('ctxMenu');
  m.classList.add('vis');
  // Let the browser render to get actual dimensions
  var mw=m.offsetWidth||220,mh=m.offsetHeight||400;
  var vw=window.innerWidth,vh=window.innerHeight;
  // Clamp position within viewport with 8px margin
  var fx=x,fy=y;
  if(fx+mw>vw-8)fx=vw-mw-8;
  if(fx<8)fx=8;
  if(fy+mh>vh-8)fy=vh-mh-8;
  if(fy<8)fy=8;
  m.style.left=fx+'px';m.style.top=fy+'px';
}

// ═══ MARK FIRE PIPE AS SOURCE (right-click context) — TOGGLE: supports multiple sources ═══
function ctxMarkFireSource(){
  hideCtx();
  if(!selPP)return;
  var pipe=selPP;
  if(!PIPE_SYS[pipe.sys]||!PIPE_SYS[pipe.sys].isFire){alert('Select a fire pipe first');return;}
  svU();
  // TOGGLE: if already source → remove it; if not → add it
  if(pipe._isSource){
    delete pipe._isSource;delete pipe._sourceEndX;delete pipe._sourceEndY;
    document.getElementById('cMode').textContent='❌ Source removed from '+pipe.tag+' — Other sources remain active';
  }else{
    pipe._isSource=true;
    // Determine which endpoint user right-clicked closer to → that's the source/inlet end
    var cp=window._ctxClickPos||{x:(pipe.start.x+pipe.end.x)/2,y:(pipe.start.y+pipe.end.y)/2};
    var dStart=Math.sqrt((cp.x-pipe.start.x)**2+(cp.y-pipe.start.y)**2);
    var dEnd=Math.sqrt((cp.x-pipe.end.x)**2+(cp.y-pipe.end.y)**2);
    if(dStart<=dEnd){
      pipe._sourceEndX=pipe.start.x;pipe._sourceEndY=pipe.start.y;
    }else{
      pipe._sourceEndX=pipe.end.x;pipe._sourceEndY=pipe.end.y;
    }
    var srcCount=PP.filter(function(p){return p._isSource;}).length;
    document.getElementById('cMode').textContent='✅ Source added: '+pipe.tag+' ('+srcCount+' total sources) — Click 🔥📏 Auto Size';
  }
  draw();
}

function ctxEditFireElev(){
hideCtx();
if(selPX){
var info=PLUMB_FIX[selPX.fxType];
var isSprk=info&&info._isSprinkler;
var cur=selPX.elev_mm||2700;
var nv=prompt((isSprk?'🔥 Sprinkler':'Fixture')+' Elevation (mm):\nCurrent: '+cur+'mm\nTypical sprinkler: 2700mm\nPipe main: 3500mm',cur);
if(nv!==null&&!isNaN(parseInt(nv))){svU();selPX.elev_mm=parseInt(nv);uSch();draw();}
}else if(selPP){
var cur2=selPP.elev||3500;
var nv2=prompt('Pipe Elevation (mm):\nCurrent: '+cur2+'mm\nSprinkler branch: 3500mm\nHydrant: 3000mm',cur2);
if(nv2!==null&&!isNaN(parseInt(nv2))){svU();selPP.elev=parseInt(nv2);uSch();draw();}
}else if(selPV){
var cur3=selPV.elev||3500;
var nv3=prompt('Valve Elevation (mm):\nCurrent: '+cur3+'mm',cur3);
if(nv3!==null&&!isNaN(parseInt(nv3))){svU();selPV.elev=parseInt(nv3);uSch();draw();}
}
}

function ctxShowHazardInfo(){
hideCtx();
if(!selPX)return;
var info=PLUMB_FIX[selPX.fxType];
if(!info||!info._isSprinkler)return;
var spkDB=SPRINKLER_DB[info._sprinklerType];
var hz=FIRE_HAZARD[currentFireHazard];
if(!spkDB||!hz)return;
var covArea=spkDB.coverage[currentFireHazard]||12.1;
// Count nearby sprinklers and check spacing
var neighbors=[];
PX.forEach(function(other){
if(other.id===selPX.id)return;
var otherInfo=PLUMB_FIX[other.fxType];
if(!otherInfo||!otherInfo._isSprinkler)return;
var d=px2m(Math.sqrt((selPX.x-other.x)**2+(selPX.y-other.y)**2))*1000;
neighbors.push({tag:other.tag,dist:Math.round(d)});
});
neighbors.sort(function(a,b){return a.dist-b.dist;});
var pop=document.createElement('div');
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,0.25);z-index:10001;padding:16px;max-width:500px;width:90%;max-height:80vh;overflow-y:auto;';
pop.innerHTML='<div style="font-weight:700;color:#D50000;font-size:0.85rem;margin-bottom:10px;">🔥 '+selPX.tag+' — '+spkDB.name+
'<button onclick="this.parentElement.parentElement.remove()" style="float:right;background:#f5f5f5;border:none;border-radius:4px;padding:2px 8px;cursor:pointer">✕</button></div>'+
'<table style="width:100%;font-size:0.7rem;border-collapse:collapse;">'+
'<tr style="background:#FFEBEE"><td style="padding:4px;border:1px solid #ddd"><strong>Type</strong></td><td style="padding:4px;border:1px solid #ddd">'+spkDB.type+' / '+spkDB.response+'</td></tr>'+
'<tr><td style="padding:4px;border:1px solid #ddd"><strong>K-Factor</strong></td><td style="padding:4px;border:1px solid #ddd">'+spkDB.kFactor+' (metric) / '+spkDB.kFactorUS+' (US)</td></tr>'+
'<tr style="background:#FFEBEE"><td style="padding:4px;border:1px solid #ddd"><strong>Orifice</strong></td><td style="padding:4px;border:1px solid #ddd">Ø'+spkDB.orifice+'mm</td></tr>'+
'<tr><td style="padding:4px;border:1px solid #ddd"><strong>Temp Ratings</strong></td><td style="padding:4px;border:1px solid #ddd">'+spkDB.tempRatings.join(', ')+'°C</td></tr>'+
'<tr style="background:#FFEBEE"><td style="padding:4px;border:1px solid #ddd"><strong>Flow Range</strong></td><td style="padding:4px;border:1px solid #ddd">'+spkDB.flowMin+' - '+spkDB.flowMax+' L/min</td></tr>'+
'<tr><td style="padding:4px;border:1px solid #ddd"><strong>Pressure</strong></td><td style="padding:4px;border:1px solid #ddd">'+spkDB.pressMin+' - '+spkDB.pressMax+' bar</td></tr>'+
'<tr style="background:#FFF3E0"><td style="padding:4px;border:1px solid #ddd"><strong>Hazard Class</strong></td><td style="padding:4px;border:1px solid #ddd;color:#D50000;font-weight:600">'+hz.name+'</td></tr>'+
'<tr style="background:#FFF3E0"><td style="padding:4px;border:1px solid #ddd"><strong>Max Area/Sprinkler</strong></td><td style="padding:4px;border:1px solid #ddd">'+hz.maxArea+' m²</td></tr>'+
'<tr style="background:#FFF3E0"><td style="padding:4px;border:1px solid #ddd"><strong>Coverage (this type)</strong></td><td style="padding:4px;border:1px solid #ddd">'+covArea+' m²</td></tr>'+
'<tr style="background:#FFF3E0"><td style="padding:4px;border:1px solid #ddd"><strong>Spacing</strong></td><td style="padding:4px;border:1px solid #ddd">Min: '+hz.minSpacing+'m | Max: '+hz.maxSpacing+'m</td></tr>'+
'<tr><td style="padding:4px;border:1px solid #ddd"><strong>Elevation</strong></td><td style="padding:4px;border:1px solid #ddd">'+(selPX.elev_mm||2700)+' mm</td></tr>'+
'<tr><td style="padding:4px;border:1px solid #ddd"><strong>Applications</strong></td><td style="padding:4px;border:1px solid #ddd;font-size:0.6rem">'+hz.apps.join(', ')+'</td></tr>'+
'</table>'+
(neighbors.length>0?'<div style="margin-top:10px;font-size:0.65rem;"><strong>Neighbors:</strong><br>'+
neighbors.slice(0,6).map(function(n){
var ok=n.dist>=hz.minSpacing*1000&&n.dist<=hz.maxSpacing*1000;
return '<span style="color:'+(ok?'#2E7D32':'#D50000')+'">'+n.tag+': '+n.dist+'mm '+(ok?'✅':'⚠')+'</span>';
}).join('<br>')+'</div>':'')+
'<div style="margin-top:8px;font-size:0.55rem;color:#999">Ref: IS:15105 / NFPA 13</div>';
document.body.appendChild(pop);
}

function hideCtx(){document.getElementById('ctxMenu').classList.remove('vis');}

// ═══ SPRINKLER COVERAGE AREA ANALYSIS ═══
// Show on-screen panel with area/spacing/coverage analysis when 2+ sprinklers selected
function showSprinklerCoverageAnalysis(spkList){
if(!spkList||spkList.length<2)return;
// Remove existing panel
var existing=document.getElementById('spkCoveragePanel');if(existing)existing.remove();

var n=spkList.length;
// Get positions
var pts=spkList.map(function(s){return{x:s.x,y:s.y,tag:s.tag,type:s.fxType};});

// Calculate bounding box area
var minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
pts.forEach(function(p){minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);});
var bboxWpx=maxX-minX;var bboxHpx=maxY-minY;
var bboxWm=px2m(bboxWpx).toFixed(2);var bboxHm=px2m(bboxHpx).toFixed(2);
var bboxAreaM2=(px2m(bboxWpx)*px2m(bboxHpx)).toFixed(2);

// Calculate polygon area if 3+ points (Shoelace formula with convex hull)
var polyAreaM2=0;
if(n>=3){
  // Convex hull (gift wrapping)
  var hull=convexHull(pts);
  // Shoelace formula on hull
  var sumA=0;
  for(var hi=0;hi<hull.length;hi++){
    var hj=(hi+1)%hull.length;
    sumA+=hull[hi].x*hull[hj].y;
    sumA-=hull[hj].x*hull[hi].y;
  }
  polyAreaM2=(Math.abs(sumA)/2/(ppm*ppm)).toFixed(2);
  // Store hull for drawing
  window._spkHull=hull;
}else{
  window._spkHull=null;
}

// Calculate spacing between each pair
var spacings=[];
for(var i=0;i<n;i++){
  for(var j=i+1;j<n;j++){
    var dpx=Math.sqrt((pts[i].x-pts[j].x)**2+(pts[i].y-pts[j].y)**2);
    spacings.push({from:spkList[i].tag,to:spkList[j].tag,distM:px2m(dpx).toFixed(2)});
  }
}
spacings.sort(function(a,b){return parseFloat(a.distM)-parseFloat(b.distM);});
var minSpacing=spacings.length?spacings[0].distM:'—';
var maxSpacing=spacings.length?spacings[spacings.length-1].distM:'—';
var avgSpacing=spacings.length?(spacings.reduce(function(s,v){return s+parseFloat(v.distM);},0)/spacings.length).toFixed(2):'—';

// Coverage per sprinkler from hazard
var hz=FIRE_HAZARD[currentFireHazard];
var spkInfo=PLUMB_FIX[spkList[0].fxType];
var spkDB2=spkInfo?SPRINKLER_DB[spkInfo._sprinklerType]:null;
var covPerSpk=spkDB2?(spkDB2.coverage[currentFireHazard]||12.1):12.1;
var totalCoverage=(covPerSpk*n).toFixed(1);

// Area to cover (use polygon if 3+, bbox if 2)
var areaToCheck=n>=3?polyAreaM2:bboxAreaM2;
var coverageRatio=areaToCheck>0?((totalCoverage/areaToCheck)*100).toFixed(0):0;

// Max spacing per code
var maxSpacingCode={light:4.6,ordinary_I:3.7,ordinary_II:3.7,extra_I:3.0,extra_II:3.0};
var codeMaxSpacing=maxSpacingCode[currentFireHazard]||3.7;
var spacingOK=parseFloat(maxSpacing)<=codeMaxSpacing;

// Build panel
var pan=document.createElement('div');pan.id='spkCoveragePanel';
pan.style.cssText='position:fixed;top:60px;right:10px;width:320px;background:#fff;border:3px solid #D50000;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.3);z-index:10000;font-family:Outfit,sans-serif;overflow:hidden;';
var h='<div style="background:linear-gradient(135deg,#D50000,#B71C1C);color:#fff;padding:10px 14px;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.85rem">🔥 Sprinkler Coverage Analysis</span>';
h+='<button onclick="document.getElementById(\'spkCoveragePanel\').remove();window._spkHull=null;draw();" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700">✕</button></div>';
h+='<div style="padding:12px">';

// Summary cards
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:10px">';
h+='<div style="background:#FFEBEE;padding:8px;border-radius:6px;text-align:center"><div style="font-size:0.55rem;color:#B71C1C">Sprinklers</div><div style="font-size:1.2rem;font-weight:700;color:#D50000;font-family:JetBrains Mono">'+n+'</div></div>';
h+='<div style="background:#FFF3E0;padding:8px;border-radius:6px;text-align:center"><div style="font-size:0.55rem;color:#E65100">Enclosed Area</div><div style="font-size:1rem;font-weight:700;color:#E65100;font-family:JetBrains Mono">'+areaToCheck+'m²</div></div>';
h+='<div style="background:'+(parseInt(coverageRatio)>=100?'#E8F5E9':'#FFEBEE')+';padding:8px;border-radius:6px;text-align:center"><div style="font-size:0.55rem;color:'+(parseInt(coverageRatio)>=100?'#2E7D32':'#C62828')+'">Coverage</div><div style="font-size:1rem;font-weight:700;color:'+(parseInt(coverageRatio)>=100?'#2E7D32':'#C62828')+';font-family:JetBrains Mono">'+coverageRatio+'%</div></div>';
h+='</div>';

// Detailed table
h+='<table style="width:100%;font-size:0.7rem;border-collapse:collapse;margin-bottom:8px">';
h+='<tr style="background:#FFEBEE"><td style="padding:4px 6px;border:1px solid #FFCDD2;font-weight:600">Hazard Class</td><td style="padding:4px 6px;border:1px solid #FFCDD2;font-weight:700;color:#D50000">'+currentFireHazard.replace('_',' ').toUpperCase()+'</td></tr>';
h+='<tr><td style="padding:4px 6px;border:1px solid #eee">Coverage/Sprinkler</td><td style="padding:4px 6px;border:1px solid #eee;font-weight:600">'+covPerSpk+' m²</td></tr>';
h+='<tr style="background:#f9f9f9"><td style="padding:4px 6px;border:1px solid #eee">Total Coverage</td><td style="padding:4px 6px;border:1px solid #eee;font-weight:600">'+totalCoverage+' m²</td></tr>';
if(n>=3)h+='<tr><td style="padding:4px 6px;border:1px solid #eee">Polygon Area</td><td style="padding:4px 6px;border:1px solid #eee;font-weight:600">'+polyAreaM2+' m²</td></tr>';
h+='<tr style="background:#f9f9f9"><td style="padding:4px 6px;border:1px solid #eee">Bounding Box</td><td style="padding:4px 6px;border:1px solid #eee">'+bboxWm+' × '+bboxHm+' m = '+bboxAreaM2+' m²</td></tr>';
h+='<tr><td style="padding:4px 6px;border:1px solid #eee">Min Spacing</td><td style="padding:4px 6px;border:1px solid #eee;font-weight:600">'+minSpacing+' m</td></tr>';
h+='<tr style="background:#f9f9f9"><td style="padding:4px 6px;border:1px solid #eee">Max Spacing</td><td style="padding:4px 6px;border:1px solid #eee;font-weight:700;color:'+(spacingOK?'#2E7D32':'#D50000')+'">'+maxSpacing+' m '+(spacingOK?'✅':'⚠ >'+codeMaxSpacing+'m')+'</td></tr>';
h+='<tr><td style="padding:4px 6px;border:1px solid #eee">Avg Spacing</td><td style="padding:4px 6px;border:1px solid #eee">'+avgSpacing+' m</td></tr>';
h+='<tr style="background:#FFF3E0"><td style="padding:4px 6px;border:1px solid #FFE0B2;font-weight:600">Max per Code</td><td style="padding:4px 6px;border:1px solid #FFE0B2;font-weight:600">'+codeMaxSpacing+' m (NFPA 13)</td></tr>';
h+='</table>';

// Verdict
var verdict='';
if(parseInt(coverageRatio)>=100&&spacingOK){
  verdict='<div style="background:#E8F5E9;border:2px solid #4CAF50;padding:8px;border-radius:6px;text-align:center;font-weight:700;color:#2E7D32">✅ ADEQUATE — Coverage OK, Spacing within code limits</div>';
}else if(parseInt(coverageRatio)<100){
  var needed=Math.ceil(parseFloat(areaToCheck)/covPerSpk);
  verdict='<div style="background:#FFEBEE;border:2px solid #F44336;padding:8px;border-radius:6px;text-align:center;font-weight:700;color:#C62828">⚠ INSUFFICIENT — Need '+needed+' sprinklers (have '+n+') | Add '+(needed-n)+' more or reduce area</div>';
}else{
  verdict='<div style="background:#FFF3E0;border:2px solid #FF9800;padding:8px;border-radius:6px;text-align:center;font-weight:700;color:#E65100">⚠ SPACING EXCEEDS CODE — Max '+codeMaxSpacing+'m allowed, found '+maxSpacing+'m. Move sprinklers closer.</div>';
}
h+=verdict;

// Individual spacings (show up to 6)
if(spacings.length>0&&spacings.length<=15){
  h+='<div style="margin-top:8px;font-size:0.6rem;color:#666"><strong>Spacing Details:</strong><br>';
  spacings.slice(0,6).forEach(function(s){
    var ok=parseFloat(s.distM)<=codeMaxSpacing;
    h+='<span style="color:'+(ok?'#2E7D32':'#D50000')+'">'+s.from+'↔'+s.to+': '+s.distM+'m '+(ok?'✓':'✗')+'</span>  ';
  });
  if(spacings.length>6)h+='<br>...+'+(spacings.length-6)+' more pairs';
  h+='</div>';
}

h+='<div style="margin-top:8px;font-size:0.55rem;color:#999;text-align:center">Box-select sprinklers to analyze | Move to adjust | Add for more coverage</div>';
h+='</div>';
pan.innerHTML=h;document.body.appendChild(pan);

// Store for canvas overlay drawing
window._spkAnalysis={pts:pts,bbox:{x:minX,y:minY,w:bboxWpx,h:bboxHpx}};
draw();
}

// Convex hull (Andrew's monotone chain)
function convexHull(points){
var pts=points.slice().sort(function(a,b){return a.x===b.x?a.y-b.y:a.x-b.x;});
if(pts.length<=1)return pts;
var lower=[];
for(var i=0;i<pts.length;i++){
  while(lower.length>=2&&cross(lower[lower.length-2],lower[lower.length-1],pts[i])<=0)lower.pop();
  lower.push(pts[i]);
}
var upper=[];
for(var i=pts.length-1;i>=0;i--){
  while(upper.length>=2&&cross(upper[upper.length-2],upper[upper.length-1],pts[i])<=0)upper.pop();
  upper.push(pts[i]);
}
lower.pop();upper.pop();
return lower.concat(upper);
}
function cross(o,a,b){return(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x);}

// ═══ SPRINKLER EDIT POPUP ═══
function ctxEditSprinkler(){
hideCtx();
if(!selPX)return;
var info=PLUMB_FIX[selPX.fxType];
if(!info||!info._isSprinkler)return;
var spkDB=SPRINKLER_DB[info._sprinklerType];
var hz=FIRE_HAZARD[currentFireHazard];
if(!spkDB)return;

var pop=document.createElement('div');
pop.id='sprinklerEditPopup';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.35);z-index:10001;padding:0;max-width:580px;width:95%;max-height:90vh;overflow-y:auto;';

// All sprinkler types for dropdown
var spkTypes=[
{key:'SPK_SSP',name:'Standard Pendent (SSP)'},
{key:'SPK_SSU',name:'Standard Upright (SSU)'},
{key:'SPK_QRP',name:'Quick Response Pendent (QRP)'},
{key:'SPK_SWP',name:'Sidewall (SWP)'},
{key:'SPK_DREN',name:'Drencher/Open (DREN)'},
{key:'SPK_CP',name:'Concealed Pendent (CP)'},
{key:'SPK_ECP',name:'Extended Coverage (ECP)'}
];
var spkOpts=spkTypes.map(function(t){return '<option value="'+t.key+'"'+(t.key===selPX.fxType?' selected':'')+'>'+t.name+'</option>';}).join('');

// Variants for current type
var varOpts=info.variants.map(function(v,i){return '<option value="'+i+'"'+(v===selPX.variant?' selected':'')+'>'+v+'</option>';}).join('');

// Temperature ratings
var tempOpts=spkDB.tempRatings.map(function(t){return '<option value="'+t+'"'+(t===(selPX._tempRating||68)?' selected':'')+'>'+t+'°C'+(t===68?' (Red)':t===57?' (Orange)':t===79?' (Yellow)':t===93?' (Green)':t===121?' (Blue)':t===141?' (Mauve)':'')+' </option>';}).join('');

// Current height values
var ceilingH=selPX._ceilingHeight||3000;
var spkElev=selPX.elev_mm||2700;
var dropFromCeiling=ceilingH-spkElev;
var pipeElev=selPX._pipeElev||3500;
var dropFromPipe=pipeElev-spkElev;

// Finish options
var finishes=['Chrome','White','Brass','Satin Chrome','Custom RAL','Black','Paint Match'];
var curFinish=selPX._finish||'Chrome';
var finishOpts=finishes.map(function(f){return '<option value="'+f+'"'+(f===curFinish?' selected':'')+'>'+f+'</option>';}).join('');

// Escutcheon / plate
var escTypes=['None','Flat Escutcheon','Recessed Escutcheon','Two-Piece','Concealment Plate','Flush Cover Plate','Custom Trim Ring'];
var curEsc=selPX._escutcheon||'None';
var escOpts=escTypes.map(function(e){return '<option value="'+e+'"'+(e===curEsc?' selected':'')+'>'+e+'</option>';}).join('');

// Response frame
var frameTypes=['Standard (5mm)','Flush (2mm)','Low Profile (8mm)','Recessed (15mm)','Concealed (0mm)','Custom'];
var curFrame=selPX._frameType||'Standard (5mm)';
var frameOpts=frameTypes.map(function(f){return '<option value="'+f+'"'+(f===curFrame?' selected':'')+'>'+f+'</option>';}).join('');

pop.innerHTML=
'<div style="background:linear-gradient(135deg,#D50000,#B71C1C);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center;">'+
'<span style="font-weight:700;font-size:0.9rem;">🔧 Edit Sprinkler — '+selPX.tag+'</span>'+
'<button onclick="document.getElementById(\'sprinklerEditPopup\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700;">✕</button></div>'+
'<div style="padding:16px;">'+

// ─── Section 1: Type & K-Factor ───
'<div style="font-weight:700;font-size:0.75rem;color:#D50000;margin-bottom:6px;border-bottom:2px solid #FFCDD2;padding-bottom:3px;">🔥 Sprinkler Type</div>'+
'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">'+
'<div><label style="font-size:0.7rem;font-weight:600;color:#666;display:block;margin-bottom:3px;">Type</label>'+
'<select id="spkEditType" onchange="updateSpkEditVariants()" style="width:100%;padding:6px;border:2px solid #D50000;border-radius:5px;font-size:0.75rem;">'+spkOpts+'</select></div>'+
'<div><label style="font-size:0.7rem;font-weight:600;color:#666;display:block;margin-bottom:3px;">K-Factor / Orifice</label>'+
'<select id="spkEditVariant" style="width:100%;padding:6px;border:2px solid #E65100;border-radius:5px;font-size:0.75rem;">'+varOpts+'</select></div></div>'+

// ─── Section 2: HEIGHT & ELEVATION (Interior Designer Section) ───
'<div style="font-weight:700;font-size:0.75rem;color:#1565C0;margin-bottom:6px;border-bottom:2px solid #BBDEFB;padding-bottom:3px;">📐 Height & Elevation <span style="font-size:0.6rem;font-weight:400;color:#999;">(IS:15105 Compliant)</span></div>'+
// Orientation badge
'<div style="margin-bottom:8px;"><span id="spkOrientBadge" style="display:inline-block;padding:3px 10px;border-radius:10px;font-size:0.65rem;font-weight:700;color:#fff;background:'+(info._sprinklerType==='SSU'?'#1565C0':info._sprinklerType==='SWP'?'#E65100':'#D50000')+'">'+(info._sprinklerType==='SSU'?'▲ UPRIGHT — Deflector above pipe':info._sprinklerType==='SWP'?'◀ SIDEWALL — On wall near ceiling':'▼ PENDENT — Below ceiling/pipe')+'</span>'+
'<span style="font-size:0.58rem;color:#888;margin-left:8px;">'+(info._sprinklerType==='SSU'?'IS:15105 Cl.7.4: 75-450mm above pipe top':'IS:15105 Cl.7.3: 25-300mm below ceiling')+'</span></div>'+
'<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px;margin-bottom:6px;">'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#1565C0;display:block;margin-bottom:3px;">Ceiling Height (mm)</label>'+
'<input id="spkEditCeilH" type="number" value="'+ceilingH+'" min="2400" max="20000" step="50" onchange="updateSpkHeightCalc()" style="width:100%;padding:5px;border:2px solid #1565C0;border-radius:5px;font-size:0.75rem;"></div>'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#D50000;display:block;margin-bottom:3px;">Sprinkler EL (mm) ✏</label>'+
'<input id="spkEditElev" type="number" value="'+spkElev+'" min="500" max="25000" step="25" onchange="updateSpkHeightCalc()" style="width:100%;padding:5px;border:2px solid #D50000;border-radius:5px;font-size:0.8rem;font-weight:700;background:#FFF8E1;"></div>'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#2E7D32;display:block;margin-bottom:3px;">'+(info._sprinklerType==='SSU'?'Above Pipe (mm)':'Drop from Ceil (mm)')+'</label>'+
'<input id="spkEditDropCeil" type="number" value="'+dropFromCeiling+'" min="-2000" max="5000" step="25" onchange="updateSpkElevFromDrop()" style="width:100%;padding:5px;border:2px solid #2E7D32;border-radius:5px;font-size:0.75rem;background:#E8F5E9;"></div>'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#795548;display:block;margin-bottom:3px;">Pipe EL (mm)</label>'+
'<input id="spkEditPipeElev" type="number" value="'+pipeElev+'" min="1000" max="25000" step="100" onchange="updateSpkHeightCalc()" style="width:100%;padding:5px;border:2px solid #795548;border-radius:5px;font-size:0.75rem;"></div></div>'+
// Quick-set buttons for common elevations
'<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px;">'+
'<span style="font-size:0.6rem;color:#888;margin-right:4px;">Quick Set EL:</span>'+
'<button onclick="document.getElementById(\'spkEditElev\').value=2700;updateSpkHeightCalc()" style="padding:2px 6px;font-size:0.58rem;border:1px solid #ddd;border-radius:3px;cursor:pointer;background:#fff;">2700 (Std)</button>'+
'<button onclick="document.getElementById(\'spkEditElev\').value=2800;updateSpkHeightCalc()" style="padding:2px 6px;font-size:0.58rem;border:1px solid #ddd;border-radius:3px;cursor:pointer;background:#fff;">2800</button>'+
'<button onclick="document.getElementById(\'spkEditElev\').value=3000;updateSpkHeightCalc()" style="padding:2px 6px;font-size:0.58rem;border:1px solid #ddd;border-radius:3px;cursor:pointer;background:#fff;">3000</button>'+
'<button onclick="var pe=parseInt(document.getElementById(\'spkEditPipeElev\').value)||3500;document.getElementById(\'spkEditElev\').value=pe+100;updateSpkHeightCalc()" style="padding:2px 6px;font-size:0.58rem;border:1px solid #1565C0;border-radius:3px;cursor:pointer;background:#E3F2FD;color:#1565C0;">Pipe+100 (Upright)</button>'+
'<button onclick="var ch=parseInt(document.getElementById(\'spkEditCeilH\').value)||3000;document.getElementById(\'spkEditElev\').value=ch-150;updateSpkHeightCalc()" style="padding:2px 6px;font-size:0.58rem;border:1px solid #2E7D32;border-radius:3px;cursor:pointer;background:#E8F5E9;color:#2E7D32;">Ceil-150 (Pendent)</button>'+
'<button onclick="var ch=parseInt(document.getElementById(\'spkEditCeilH\').value)||3000;document.getElementById(\'spkEditElev\').value=ch-100;updateSpkHeightCalc()" style="padding:2px 6px;font-size:0.58rem;border:1px solid #E65100;border-radius:3px;cursor:pointer;background:#FFF3E0;color:#E65100;">Ceil-100 (Sidewall)</button>'+
'</div>'+

// Height visual diagram
'<div id="spkHeightDiagram" style="background:#F5F5F5;border-radius:6px;padding:8px;margin-bottom:14px;font-family:JetBrains Mono,monospace;font-size:0.65rem;"></div>'+

// ─── Section 3: FINISH & APPEARANCE (Interior Designer Section) ───
'<div style="font-weight:700;font-size:0.75rem;color:#6A1B9A;margin-bottom:6px;border-bottom:2px solid #E1BEE7;padding-bottom:3px;">🎨 Finish & Appearance <span style="font-size:0.6rem;font-weight:400;color:#999;">(Interior Design)</span></div>'+
'<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:6px;">'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#6A1B9A;display:block;margin-bottom:3px;">Finish</label>'+
'<select id="spkEditFinish" style="width:100%;padding:5px;border:2px solid #6A1B9A;border-radius:5px;font-size:0.75rem;">'+finishOpts+'</select></div>'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#6A1B9A;display:block;margin-bottom:3px;">Escutcheon / Plate</label>'+
'<select id="spkEditEsc" style="width:100%;padding:5px;border:2px solid #6A1B9A;border-radius:5px;font-size:0.75rem;">'+escOpts+'</select></div>'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#6A1B9A;display:block;margin-bottom:3px;">Frame Type</label>'+
'<select id="spkEditFrame" style="width:100%;padding:5px;border:2px solid #6A1B9A;border-radius:5px;font-size:0.75rem;">'+frameOpts+'</select></div></div>'+
'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;">'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#6A1B9A;display:block;margin-bottom:3px;">Custom RAL / Color Code</label>'+
'<input id="spkEditRAL" type="text" value="'+(selPX._ralCode||'')+'" placeholder="e.g. RAL 9003, NCS S 0502-Y" style="width:100%;padding:5px;border:2px solid #CE93D8;border-radius:5px;font-size:0.75rem;"></div>'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#6A1B9A;display:block;margin-bottom:3px;">Ceiling Cut-out (mm)</label>'+
'<input id="spkEditCutout" type="number" value="'+(selPX._cutoutDia||70)+'" min="40" max="200" step="5" style="width:100%;padding:5px;border:2px solid #CE93D8;border-radius:5px;font-size:0.75rem;"></div></div>'+

// ─── Section 4: Temperature & Technical ───
'<div style="font-weight:700;font-size:0.75rem;color:#E65100;margin-bottom:6px;border-bottom:2px solid #FFE0B2;padding-bottom:3px;">🌡 Temperature & Technical</div>'+
'<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:14px;">'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#E65100;display:block;margin-bottom:3px;">Temp Rating</label>'+
'<select id="spkEditTemp" style="width:100%;padding:5px;border:2px solid #E65100;border-radius:5px;font-size:0.75rem;">'+tempOpts+'</select></div>'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#666;display:block;margin-bottom:3px;">Tag</label>'+
'<input id="spkEditTag" type="text" value="'+selPX.tag+'" style="width:100%;padding:5px;border:2px solid #666;border-radius:5px;font-size:0.75rem;"></div>'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#666;display:block;margin-bottom:3px;">Drop Connection</label>'+
'<select id="spkEditDrop" style="width:100%;padding:5px;border:2px solid #795548;border-radius:5px;font-size:0.75rem;">'+
'<option value="FD10">Flexidrop 1.0m</option><option value="FD12" selected>Flexidrop 1.2m</option><option value="FD15">Flexidrop 1.5m</option>'+
'<option value="RD08">Rigid Drop 0.8m</option><option value="RD10">Rigid Drop 1.0m</option></select></div></div>'+

// ─── Coverage & Hazard Info ───
'<div style="background:#FFEBEE;border-radius:8px;padding:8px;margin-bottom:12px;">'+
'<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;font-size:0.65rem;text-align:center;">'+
'<div><div style="color:#999;font-size:0.55rem;">K-Factor</div><div style="font-weight:700;color:#D50000;">'+spkDB.kFactor+'</div></div>'+
'<div><div style="color:#999;font-size:0.55rem;">Coverage</div><div style="font-weight:700;color:#D50000;">'+(spkDB.coverage[currentFireHazard]||12.1)+' m²</div></div>'+
'<div><div style="color:#999;font-size:0.55rem;">Flow</div><div style="font-weight:700;color:#1565C0;">'+spkDB.flowMin+'-'+spkDB.flowMax+'</div></div>'+
'<div><div style="color:#999;font-size:0.55rem;">Hazard</div><div style="font-weight:700;color:#E65100;">'+hz.name+'</div></div>'+
'<div><div style="color:#999;font-size:0.55rem;">Spacing</div><div style="font-weight:700;color:#2E7D32;">'+hz.minSpacing+'-'+hz.maxSpacing+'m</div></div>'+
'</div></div>'+

// Notes
'<div style="margin-bottom:12px;">'+
'<label style="font-size:0.65rem;font-weight:600;color:#666;display:block;margin-bottom:3px;">Notes / Remarks</label>'+
'<input id="spkEditNote" type="text" value="'+(selPX._note||'')+'" placeholder="e.g. Near column C3, designer requests flush mount" style="width:100%;padding:5px;border:2px solid #999;border-radius:5px;font-size:0.75rem;"></div>'+

// Buttons
'<div style="display:flex;gap:8px;justify-content:flex-end;border-top:2px solid #eee;padding-top:10px;">'+
'<button onclick="document.getElementById(\'sprinklerEditPopup\').remove()" style="padding:8px 16px;background:#f5f5f5;border:1px solid #ccc;border-radius:5px;cursor:pointer;font-size:0.75rem;">Cancel</button>'+
'<button onclick="applySprinklerEdit()" style="padding:8px 16px;background:#D50000;color:#fff;border:none;border-radius:5px;cursor:pointer;font-weight:700;font-size:0.75rem;">✓ Apply Changes</button>'+
'</div></div>';
document.body.appendChild(pop);

// Build height diagram
updateSpkHeightCalc();
}

function updateSpkEditVariants(){
var typeKey=document.getElementById('spkEditType').value;
var info=PLUMB_FIX[typeKey];
if(!info)return;
var sel=document.getElementById('spkEditVariant');
sel.innerHTML=info.variants.map(function(v,i){return '<option value="'+i+'">'+v+'</option>';}).join('');
// Auto-update elevation based on sprinkler orientation
var isUpright=typeKey==='SPK_SSU';
var isSidewall=typeKey==='SPK_SWP';
var isPendent=!isUpright&&!isSidewall;
var ceilH=parseInt(document.getElementById('spkEditCeilH').value)||3000;
var pipeElev=parseInt(document.getElementById('spkEditPipeElev').value)||3500;
if(isUpright){
  // Upright: deflector above pipe by 75-150mm (IS:15105 Cl.7.4.2)
  var newElev=pipeElev+100; // 100mm above branch pipe
  document.getElementById('spkEditElev').value=Math.min(newElev,ceilH-25);
}else if(isSidewall){
  // Sidewall: on wall at ceiling level minus 100-150mm (IS:15105 Cl.7.5)
  document.getElementById('spkEditElev').value=ceilH-150;
}else{
  // Pendent: below ceiling by 25-300mm (IS:15105 Cl.7.3)
  var defElev=info.elev_mm||2700;
  // If current value seems like upright (above pipe), reset to pendent
  var curElev=parseInt(document.getElementById('spkEditElev').value)||2700;
  if(curElev>pipeElev)document.getElementById('spkEditElev').value=defElev;
}
// Update temp ratings for new type
var spkType=info._sprinklerType;
var spkDB=SPRINKLER_DB[spkType];
if(spkDB){
  var tempSel=document.getElementById('spkEditTemp');
  var curTemp=parseInt(tempSel.value)||68;
  tempSel.innerHTML=spkDB.tempRatings.map(function(t){
    return '<option value="'+t+'"'+(t===curTemp?' selected':'')+'>'+t+'°C'+(t===68?' (Red)':t===57?' (Orange)':t===79?' (Yellow)':t===93?' (Green)':t===121?' (Blue)':t===141?' (Mauve)':'')+'</option>';
  }).join('');
}
updateSpkHeightCalc();
}

// Height calculation helpers — linked fields with upright/pendent/sidewall awareness
function updateSpkHeightCalc(){
var ceilH=parseInt(document.getElementById('spkEditCeilH').value)||3000;
var spkElev=parseInt(document.getElementById('spkEditElev').value)||2700;
var pipeElev=parseInt(document.getElementById('spkEditPipeElev').value)||3500;
var dropCeil=ceilH-spkElev;
var dropPipe=pipeElev-spkElev;
document.getElementById('spkEditDropCeil').value=Math.max(0,dropCeil);

// Determine sprinkler orientation
var typeKey=document.getElementById('spkEditType').value;
var isUpright=typeKey==='SPK_SSU';
var isSidewall=typeKey==='SPK_SWP';
var isPendent=!isUpright&&!isSidewall;
var orientLabel=isUpright?'UPRIGHT ▲':isSidewall?'SIDEWALL ◀':'PENDENT ▼';
var orientCol=isUpright?'#1565C0':isSidewall?'#E65100':'#D50000';

// Build visual diagram
var diag=document.getElementById('spkHeightDiagram');
if(!diag)return;
// Warnings per IS:15105
var warns=[];
if(isPendent){
  if(dropCeil<25)warns.push('❌ Deflector <25mm from ceiling — IS:15105 Cl.7.3.1 requires min 25mm');
  if(dropCeil>300)warns.push('⚠ Drop >300mm from ceiling — IS:15105 Cl.7.3.2 max 300mm (use concealed/recessed)');
  if(dropCeil<0)warns.push('❌ Sprinkler above ceiling — Invalid for pendent');
  if(spkElev>pipeElev)warns.push('❌ Pendent sprinkler above pipe — Must be below branch pipe');
  if(dropPipe>0&&dropPipe<50)warns.push('⚠ Drop from pipe <50mm — IS:15105 recommends min arm length 50mm');
}else if(isUpright){
  if(spkElev<pipeElev)warns.push('⚠ Upright sprinkler below pipe level — Uprights mount ABOVE pipe');
  var abovePipe=spkElev-pipeElev;
  if(abovePipe<75)warns.push('⚠ Deflector <75mm above pipe — IS:15105 Cl.7.4.2 recommends 75-150mm');
  if(abovePipe>450)warns.push('⚠ Deflector >450mm above pipe — May reduce coverage');
  var clearToCeil=ceilH-spkElev;
  if(clearToCeil<25)warns.push('❌ Deflector <25mm from ceiling — IS:15105 requires min 25mm clearance');
  if(clearToCeil>300)warns.push('ℹ Large gap to ceiling — Typical for exposed/high-bay installations');
}else if(isSidewall){
  if(dropCeil<100)warns.push('⚠ Sidewall <100mm from ceiling — IS:15105 Cl.7.5 recommends 100-150mm');
  if(dropCeil>300)warns.push('⚠ Sidewall >300mm from ceiling — May affect spray pattern');
}

// General checks
if(ceilH<2400)warns.push('⚠ Ceiling height <2.4m — Check IS:15105 for low ceiling rules');
if(pipeElev>ceilH)warns.push('⚠ Pipe elevation above ceiling — Check coordination');

var warnHtml=warns.length>0?'<div style="margin-top:6px;padding:4px 6px;background:'+(warns.some(function(w){return w.startsWith('❌');})?'#FFEBEE':'#FFF3E0')+';border-radius:4px;font-size:0.6rem;color:'+(warns.some(function(w){return w.startsWith('❌');})?'#B71C1C':'#E65100')+';">'+warns.join('<br>')+'</div>':'<div style="margin-top:6px;padding:4px 6px;background:#E8F5E9;border-radius:4px;font-size:0.6rem;color:#2E7D32;">✅ Elevation compliant with IS:15105</div>';

// Diagram positions (percentage from top)
var topMargin=8;
var botMargin=6;
var usableH=100-topMargin-botMargin;
// Map elevations to percentage positions
function elevToY(el){return topMargin+((ceilH-el)/ceilH*usableH);}
var ceilY=elevToY(ceilH);// should be near topMargin
var pipeY=elevToY(pipeElev);
var spkY=elevToY(spkElev);
var floorY=elevToY(0);

// Sprinkler symbol based on type
var spkSymbol=isUpright?'▲':isSidewall?'◀':'▼';
var spkSymFontSize=isUpright?'14px':'14px';

diag.innerHTML=
'<div style="display:flex;align-items:center;gap:6px;margin-bottom:4px;">'+
'<span style="background:'+orientCol+';color:#fff;padding:2px 8px;border-radius:10px;font-size:0.65rem;font-weight:700;">'+orientLabel+'</span>'+
'<span style="font-size:0.6rem;color:#666;">Ceiling: '+ceilH+'mm | Pipe: '+pipeElev+'mm | Sprinkler: '+spkElev+'mm</span></div>'+
'<div style="display:flex;align-items:stretch;gap:10px;height:130px;">'+
// Visual section
'<div style="width:100%;position:relative;background:#fff;border:1px solid #ddd;border-radius:4px;overflow:hidden;">'+
// Ceiling/Slab line
'<div style="position:absolute;top:'+ceilY+'%;left:0;right:0;height:3px;background:#795548;"></div>'+
'<div style="position:absolute;top:'+Math.max(0,ceilY-1)+'%;left:4px;font-size:0.55rem;color:#795548;transform:translateY(-100%);">▬ Ceiling — '+ceilH+'mm FFL</div>'+
// Pipe line
'<div style="position:absolute;top:'+pipeY+'%;left:0;right:0;height:2px;background:#D50000;border-top:1px dashed #D50000;"></div>'+
'<div style="position:absolute;top:'+pipeY+'%;right:4px;font-size:0.55rem;color:#D50000;transform:translateY(-100%);">━ Pipe — '+pipeElev+'mm</div>'+
// Sprinkler position
'<div style="position:absolute;top:'+spkY+'%;left:50%;transform:translate(-50%,-50%);">'+
'<div style="width:20px;height:20px;background:'+orientCol+';border-radius:'+(isUpright?'50% 50% 0 0':'0 0 50% 50%')+';border:2px solid #fff;box-shadow:0 0 0 1px '+orientCol+';display:flex;align-items:center;justify-content:center;color:#fff;font-size:'+spkSymFontSize+';font-weight:700;">'+spkSymbol+'</div></div>'+
'<div style="position:absolute;top:'+spkY+'%;left:calc(50% + 16px);font-size:0.62rem;color:'+orientCol+';font-weight:700;transform:translateY(-50%);">'+spkSymbol+' '+spkElev+'mm</div>'+
// Drop from ceiling dimension
(isPendent?
'<div style="position:absolute;top:'+ceilY+'%;right:30px;height:'+Math.max(0,spkY-ceilY)+'%;width:1px;background:#2E7D32;"></div>'+
'<div style="position:absolute;top:'+(ceilY+(spkY-ceilY)/2)+'%;right:34px;font-size:0.58rem;color:#2E7D32;font-weight:700;transform:translateY(-50%) rotate(-90deg);white-space:nowrap;">↕ '+dropCeil+'mm drop</div>'
:isUpright?
'<div style="position:absolute;top:'+Math.min(pipeY,spkY)+'%;right:30px;height:'+Math.abs(spkY-pipeY)+'%;width:1px;background:#1565C0;"></div>'+
'<div style="position:absolute;top:'+(Math.min(pipeY,spkY)+Math.abs(spkY-pipeY)/2)+'%;right:34px;font-size:0.58rem;color:#1565C0;font-weight:700;transform:translateY(-50%) rotate(-90deg);white-space:nowrap;">↕ '+(spkElev-pipeElev)+'mm above pipe</div>'
:
'<div style="position:absolute;top:'+ceilY+'%;right:30px;height:'+Math.max(0,spkY-ceilY)+'%;width:1px;background:#E65100;"></div>'+
'<div style="position:absolute;top:'+(ceilY+(spkY-ceilY)/2)+'%;right:34px;font-size:0.58rem;color:#E65100;font-weight:700;transform:translateY(-50%) rotate(-90deg);white-space:nowrap;">↕ '+dropCeil+'mm from ceil</div>'
)+
// Pipe-to-sprinkler dimension (left side)
(isPendent?
'<div style="position:absolute;top:'+pipeY+'%;left:30px;height:'+Math.max(0,spkY-pipeY)+'%;width:1px;background:#E65100;"></div>'+
'<div style="position:absolute;top:'+(pipeY+(spkY-pipeY)/2)+'%;left:34px;font-size:0.55rem;color:#E65100;transform:translateY(-50%);">FSD: '+dropPipe+'mm</div>'
:isUpright?
'<div style="position:absolute;top:'+ceilY+'%;left:30px;height:'+Math.max(0,spkY-ceilY)+'%;width:1px;background:#2E7D32;"></div>'+
'<div style="position:absolute;top:'+(ceilY+(spkY-ceilY)/2)+'%;left:34px;font-size:0.55rem;color:#2E7D32;transform:translateY(-50%);">Ceil gap: '+(ceilH-spkElev)+'mm</div>'
:'')+
// Floor line
'<div style="position:absolute;bottom:'+botMargin+'%;left:0;right:0;height:2px;background:#333;"></div>'+
'<div style="position:absolute;bottom:'+(botMargin-1)+'%;left:4px;font-size:0.55rem;color:#333;transform:translateY(100%);">▬ Floor — 0mm</div>'+
// IS:15105 compliance band (green zone)
(isPendent?
'<div style="position:absolute;top:'+elevToY(ceilH-25)+'%;left:80%;width:12%;height:'+Math.max(0,elevToY(ceilH-300)-elevToY(ceilH-25))+'%;background:rgba(76,175,80,0.15);border:1px dashed #4CAF50;border-radius:2px;"></div>'+
'<div style="position:absolute;top:'+elevToY(ceilH-160)+'%;left:93%;font-size:0.45rem;color:#4CAF50;transform:rotate(-90deg) translateX(-50%);white-space:nowrap;">IS zone 25–300mm</div>'
:isUpright?
'<div style="position:absolute;top:'+elevToY(pipeElev+450)+'%;left:80%;width:12%;height:'+Math.max(0,elevToY(pipeElev+75)-elevToY(pipeElev+450))+'%;background:rgba(33,150,243,0.15);border:1px dashed #2196F3;border-radius:2px;"></div>'+
'<div style="position:absolute;top:'+elevToY(pipeElev+260)+'%;left:93%;font-size:0.45rem;color:#2196F3;transform:rotate(-90deg) translateX(-50%);white-space:nowrap;">IS zone 75–450mm</div>'
:'')+
'</div></div>'+warnHtml;
}

function updateSpkElevFromDrop(){
var typeKey=document.getElementById('spkEditType').value;
var isUpright=typeKey==='SPK_SSU';
var ceilH=parseInt(document.getElementById('spkEditCeilH').value)||3000;
var pipeElev=parseInt(document.getElementById('spkEditPipeElev').value)||3500;
var dropVal=parseInt(document.getElementById('spkEditDropCeil').value)||0;
var newElev;
if(isUpright){
  // For upright: "Above Pipe" field → elevation = pipe + above value
  newElev=pipeElev+dropVal;
}else{
  // For pendent/sidewall: "Drop from Ceil" → elevation = ceiling - drop
  newElev=ceilH-dropVal;
}
document.getElementById('spkEditElev').value=newElev;
updateSpkHeightCalc();
}

function applySprinklerEdit(){
if(!selPX)return;
svU();
var newType=document.getElementById('spkEditType').value;
var newVariantIdx=parseInt(document.getElementById('spkEditVariant').value)||0;
var newElev=parseInt(document.getElementById('spkEditElev').value)||2700;
var newTemp=parseInt(document.getElementById('spkEditTemp').value)||68;
var newTag=document.getElementById('spkEditTag').value.trim();
var newNote=document.getElementById('spkEditNote').value.trim();
var newCeilH=parseInt(document.getElementById('spkEditCeilH').value)||3000;
var newPipeElev=parseInt(document.getElementById('spkEditPipeElev').value)||3500;
var newFinish=document.getElementById('spkEditFinish').value;
var newEsc=document.getElementById('spkEditEsc').value;
var newFrame=document.getElementById('spkEditFrame').value;
var newRAL=document.getElementById('spkEditRAL').value.trim();
var newCutout=parseInt(document.getElementById('spkEditCutout').value)||70;

// Determine orientation
var isUpright=newType==='SPK_SSU';
var isSidewall=newType==='SPK_SWP';

// Update type if changed
if(newType!==selPX.fxType){
selPX.fxType=newType;
var newInfo=PLUMB_FIX[newType];
if(newInfo){
selPX.variant=newInfo.variants[newVariantIdx]||newInfo.variants[0];
selPX._sprinklerType=newInfo._sprinklerType;
}
}else{
var info=PLUMB_FIX[selPX.fxType];
selPX.variant=info.variants[newVariantIdx]||selPX.variant;
}
// Core
selPX.elev_mm=newElev;
selPX._tempRating=newTemp;
if(newTag)selPX.tag=newTag;
if(newNote)selPX._note=newNote;
// Height
selPX._ceilingHeight=newCeilH;
selPX._pipeElev=newPipeElev;
selPX._dropFromCeiling=newCeilH-newElev;
// Orientation-specific
selPX._orientation=isUpright?'upright':isSidewall?'sidewall':'pendent';
selPX._abovePipe=isUpright?newElev-newPipeElev:0;
// Appearance
selPX._finish=newFinish;
selPX._escutcheon=newEsc;
selPX._frameType=newFrame;
selPX._ralCode=newRAL;
selPX._cutoutDia=newCutout;

// Update connected drop pipe elevation if exists
var connDrop=PP.find(function(p){return p._isFireDrop&&p._connFixture===selPX.tag;});
if(connDrop){
connDrop.elev=newPipeElev;
connDrop._dropHeight=isUpright?newElev-newPipeElev:newPipeElev-newElev;
}

document.getElementById('sprinklerEditPopup').remove();
uSch();draw();
var orientStr=isUpright?'Upright ▲':isSidewall?'Sidewall ◀':'Pendent ▼';
document.getElementById('cMode').textContent='Updated '+selPX.tag+' → '+PLUMB_FIX[selPX.fxType].name+' ('+orientStr+') @ EL:'+newElev+'mm | '+newFinish;
}

// ═══ GET SPRINKLER CONNECTION POINT (accounts for orientation) ═══
function getSprinklerConnectionPoint(sprinkler) {
  // Returns {x, y} where pipe should connect to sprinkler
  // For upright sprinklers: connect at BOTTOM (base/threaded connection)
  // For pendent/sidewall: connect at TOP (threaded connection - pipe comes from above)
  
  var spkInfo = PLUMB_FIX[sprinkler.fxType];
  if (!spkInfo || !spkInfo._isSprinkler) return {x: sprinkler.x, y: sprinkler.y};
  
  var spkType = spkInfo._sprinklerType || 'SSP';
  var isUpright = (spkType === 'SSU' || spkType === 'QRU');
  var isPendent = (spkType === 'SSP' || spkType === 'QRP' || spkType === 'ECP' || spkType === 'CP');
  
  // Sprinkler visual radius (matches drawing code)
  var r = 8; // Base radius in pixels
  
  if (isUpright) {
    // Upright: Connect at BOTTOM (base is below center)
    // The triangle points UP, so connection is at the BOTTOM
    // Line 22199: horizontal bar at y=-r*1.1 (BOTTOM)
    return {x: sprinkler.x, y: sprinkler.y + r * 1.1};
  } else if (isPendent) {
    // Pendent: Connect at TOP (pipe comes from above/ceiling)
    // The triangle points DOWN, so connection is at the TOP  
    // Line 22192: horizontal bar at y=r*1.1 (TOP threaded connection)
    return {x: sprinkler.x, y: sprinkler.y - r * 1.1};
  } else {
    // Sidewall/other: Connect at center
    return {x: sprinkler.x, y: sprinkler.y};
  }
}

// ═══ CONNECT SINGLE SPRINKLER TO NEAREST PIPE (right-click) ═══
// ═══ DISCONNECT SPRINKLER FROM PIPE ═══
// Removes: drop pipe (FSD) connected to this sprinkler, reducer fitting, pipe drop symbol
// Keeps: header/branch pipe, sprinkler itself (now free to reposition)
// ═══ QUICK FIRE ACTIONS FROM RIGHT-CLICK ═══
function ctxQuickFirePipe(sys){
  hideCtx();
  // Clear any existing selections that might interfere
  selPX=null;selPP=null;selPV=null;selEl=null;selIT=null;selTx=null;
  if(multiSel)multiSel={items:[],fixtures:[],pipes:[],elSockets:[],lvDevices:[],raceways:[],ctrays:[],trunks:[],jboxes:[]};
  // Cancel any active modes cleanly
  cancelAllModes();
  // Set tool to pipe mode — user's FIRST LEFT CLICK will start the pipe
  tool={t:'pipe',s:sys};
  pendPipe=null; // NO pending pipe yet — first left click creates it
  pipeDrawActive=false;
  // Show pipe bar with correct system
  showPipeBar(sys);
  document.getElementById('cMode').textContent='\ud83d\udd25 '+PIPE_SYS[sys].name+' ready — LEFT CLICK to start pipe, then click to place points, R-click/ESC stop';
  draw();
}

function ctxQuickPlaceSpk(spkType){
  hideCtx();
  var p=window._ctxClickPos||{x:0,y:0};
  // Place sprinkler directly at right-click location
  var info=PLUMB_FIX[spkType];
  if(!info){document.getElementById('cMode').textContent='⚠ Unknown sprinkler type: '+spkType;return;}
  svU();
  var defaultElev=info.elev_mm||2700;
  var tag='SPK-'+String(pipeFixCounter++).padStart(2,'0');
  var newSprinkler={
    id:Date.now(),fxType:spkType,variant:info.variants?info.variants[0]:'STD',
    tag:tag,x:p.x,y:p.y,elev_mm:defaultElev,_angle:0,
    _hazard:info._defaultHazard||'LH-II'
  };
  PX.push(newSprinkler);
  
  // AUTO-CONNECT: Check if near a fire pipe (within 800px)
  var nearbyPipe=null,nearestDist=800,nearPx=0,nearPy=0;
  PP.forEach(function(pipe){
    if(pipe.sys!=='FSB'&&pipe.sys!=='FSM')return;
    if(pipe._isFireDrop||pipe._autoBranch)return;
    var lsq=(pipe.end.x-pipe.start.x)**2+(pipe.end.y-pipe.start.y)**2;
    if(lsq<1)return;
    var t=((p.x-pipe.start.x)*(pipe.end.x-pipe.start.x)+(p.y-pipe.start.y)*(pipe.end.y-pipe.start.y))/lsq;
    t=Math.max(0.02,Math.min(0.98,t));
    var projX=pipe.start.x+t*(pipe.end.x-pipe.start.x);
    var projY=pipe.start.y+t*(pipe.end.y-pipe.start.y);
    var dist=Math.sqrt((p.x-projX)**2+(p.y-projY)**2);
    if(dist<nearestDist){nearestDist=dist;nearbyPipe=pipe;nearPx=projX;nearPy=projY;}
  });
  
  // If nearby pipe found, auto-connect!
  if(nearbyPipe){
    console.log('🔗 AUTO-CONNECT: Found pipe',nearbyPipe.tag,'at',Math.round(nearestDist)+'px');
    var dropType=lastUsedFlexidrop||'FD12';
    var dropTag=gPTag('FSD');
    var pipeElev=nearbyPipe.elev||3500;
    var sprkElev=defaultElev;
    var dropH=pipeElev-sprkElev;
    
    var pipeDx=nearbyPipe.end.x-nearbyPipe.start.x;
    var pipeDy=nearbyPipe.end.y-nearbyPipe.start.y;
    var isPipeHorizontal=Math.abs(pipeDx)>Math.abs(pipeDy);
    var needsHorizontalOffset=Math.abs(nearPx-p.x)>10;
    
    // ★★★ FIX: Get actual sprinkler connection size from database ★★★
    var newSpkDB=SPRINKLER_DB[spkType];
    var _spkConnSize=newSpkDB&&newSpkDB.sizes&&newSpkDB.sizes[0]?newSpkDB.sizes[0].dn:15;
    var _dropPipeSize=_spkConnSize; // Match sprinkler connection
    var _needsReducer=false; // No reducer when sizes match
    
    // ★★★ FIX: Get proper connection point for NEW sprinkler ★★★
    var newSpkConnPt = getSprinklerConnectionPoint(newSprinkler);
    
    if(needsHorizontalOffset){
      // L-shaped connection
      var horizTag=gPTag('FSB');
      PP.push({id:Date.now(),sys:'FSB',tag:horizTag,
        start:{x:nearPx,y:nearPy},end:{x:p.x,y:nearPy},
        size:_dropPipeSize,material:'MS',slope:0,dir:'H',il_start:0,il_end:0,
        elev:pipeElev,_branchFrom:nearbyPipe.tag,_autoBranch:true});
      PP.push({id:Date.now()+1,sys:'FSD',tag:dropTag,
        start:{x:p.x,y:nearPy},end:{x:newSpkConnPt.x,y:newSpkConnPt.y}, // ★ FIXED
        size:_dropPipeSize,material:'FLEX',slope:0,dir:'V',il_start:0,il_end:0,
        elev:pipeElev,_branchFrom:horizTag,_connFixture:tag,
        _autoBranch:true,_isFireDrop:true,_flexidrop:dropType,_dropHeight:dropH,
        _reducerAtEnd:_needsReducer,_reducerFrom:_dropPipeSize,_reducerTo:_spkConnSize});
    }else{
      // Simple vertical drop - align sprinkler
      newSprinkler.x=nearPx;
      // Recalculate connection point after alignment
      newSpkConnPt = getSprinklerConnectionPoint(newSprinkler);
      PP.push({id:Date.now(),sys:'FSD',tag:dropTag,
        start:{x:nearPx,y:nearPy},end:{x:newSpkConnPt.x,y:newSpkConnPt.y}, // ★ FIXED
        size:_dropPipeSize,material:'FLEX',slope:0,dir:'V',il_start:0,il_end:0,
        elev:pipeElev,_branchFrom:nearbyPipe.tag,_connFixture:tag,
        _autoBranch:true,_isFireDrop:true,_flexidrop:dropType,_dropHeight:dropH,
        _reducerAtEnd:_needsReducer,_reducerFrom:_dropPipeSize,_reducerTo:_spkConnSize});
    }
    
    if(_needsReducer){
      PF.push({id:Date.now()+5,x:newSpkConnPt.x,y:newSpkConnPt.y,sys:'FSD',tp:'reducer', // ★ FIXED
        _angle:0,_fromSize:_dropPipeSize,_toSize:_spkConnSize,
        _auto:true,_forDrop:dropTag,_atFixture:tag,tag:'RD-'+dropTag});
    }
    if(dropH>200){
      PIPE_DROPS.push({id:Date.now()+1,x:newSpkConnPt.x,y:newSpkConnPt.y, // ★ FIXED
        dir:dropH>0?'down':'up',height:Math.abs(dropH),sys:'FSD',
        _auto:true,_fromPipe:dropTag,_toFixture:tag,_flexidrop:dropType});
    }
    document.getElementById('cMode').textContent='🔥 Placed & connected '+tag+' → '+nearbyPipe.tag+' ('+Math.round(nearestDist)+'px) — Click to place more';
  }else{
    document.getElementById('cMode').textContent='🔥 Placed '+info.name+' ['+tag+'] at EL:'+defaultElev+'mm — Click to place more, ESC to stop';
  }
  
  // ★★★ REAL-TIME AUTO-SIZING: Check if we should resize pipes ★★★
  triggerRealtimeAutoSize();
  
  // Set tool to fixture mode for continuous placement
  tool={t:'fixture',s:spkType};
  uSt();uSch();draw();
}

function ctxDisconnectSprinkler(){
  hideCtx();
  if(!selPX)return;
  var spkTag=selPX.tag;
  var info=PLUMB_FIX[selPX.fxType];
  if(!info||!info._isSprinkler)return;

  // Find all drop pipes connected to this sprinkler
  var dropPipes=PP.filter(function(p){return p._isFireDrop&&p._connFixture===spkTag;});
  if(dropPipes.length===0){
    document.getElementById('cMode').textContent='⚠ '+spkTag+' is not connected to any pipe';
    return;
  }

  svU(); // Save undo state
  var removed={pipes:0,fittings:0,drops:0,branches:0};

  dropPipes.forEach(function(dp){
    var dropTag=dp.tag;

    // 1. Remove the drop pipe itself
    PP=PP.filter(function(p){return p.id!==dp.id;});
    removed.pipes++;

    // 2. Remove reducer fitting associated with this drop
    PF=PF.filter(function(f){
      if(f.tp==='reducer'&&(f._forDrop===dropTag||f._atFixture===spkTag)){
        removed.fittings++;return false;
      }
      return true;
    });

    // 3. Remove pipe drop symbols for this sprinkler
    PIPE_DROPS=PIPE_DROPS.filter(function(pd){
      if(pd._toFixture===spkTag||pd._fromPipe===dropTag){
        removed.drops++;return false;
      }
      return true;
    });

    // 4. Remove auto-extension branch pipes created for this drop
    // (pipes that were auto-created to extend reach for flexidrop)
    if(dp._branchFrom){
      PP=PP.filter(function(p){
        if(p._autoBranch&&p.sys==='FSB'){
          // Check if this branch pipe ends at the drop start point
          var dEnd=Math.sqrt(Math.pow(p.end.x-dp.start.x,2)+Math.pow(p.end.y-dp.start.y,2));
          if(dEnd<5){removed.branches++;return false;}
        }
        return true;
      });
    }
  });

  // Clear sprinkler rotation (reset to default)
  selPX._angle=0;

  uSt();uSch();draw();
  var msg='✂ Disconnected '+spkTag+': removed '+removed.pipes+' drop pipe'+(removed.pipes>1?'s':'');
  if(removed.fittings>0)msg+=', '+removed.fittings+' reducer'+(removed.fittings>1?'s':'');
  if(removed.drops>0)msg+=', '+removed.drops+' drop symbol'+(removed.drops>1?'s':'');
  if(removed.branches>0)msg+=', '+removed.branches+' extension pipe'+(removed.branches>1?'s':'');
  msg+=' — Sprinkler is now free to reposition';
  document.getElementById('cMode').textContent=msg;
}

function ctxConnectSprinklerToPipe(){
console.log('═══ CONNECT SPRINKLER TO PIPE - START ═══');
hideCtx();
if(!selPX){console.error('❌ No sprinkler selected!');return;}
console.log('✅ Sprinkler selected:',selPX.tag,'at',selPX.x,selPX.y);
var info=PLUMB_FIX[selPX.fxType];
if(!info||!info._isSprinkler){console.error('❌ Not a sprinkler!');return;}
console.log('✅ Is sprinkler:',selPX.fxType);

// Find nearest fire pipe — ONLY perpendicular projection to pipe BODY
// NEVER snap to endpoints (which are at fittings/reducers causing slanted connections)
var bestPipe=null,bestDist=800,bestPx=0,bestPy=0; // Increased to 800px for very long range connection
console.log('🔍 Searching for fire pipes within 800px...');
PP.forEach(function(pipe){
if(pipe.sys!=='FSB'&&pipe.sys!=='FSM')return;
// Skip drop pipes and auto-generated branches
if(pipe._isFireDrop||pipe._autoBranch)return;
// Perpendicular projection onto pipe body ONLY
var lsq=(pipe.end.x-pipe.start.x)**2+(pipe.end.y-pipe.start.y)**2;
if(lsq<1)return;
var t=((selPX.x-pipe.start.x)*(pipe.end.x-pipe.start.x)+(selPX.y-pipe.start.y)*(pipe.end.y-pipe.start.y))/lsq;
// Clamp t to 0.02-0.98 to avoid connecting at exact endpoints (fittings/reducers)
t=Math.max(0.02,Math.min(0.98,t));
var projX=pipe.start.x+t*(pipe.end.x-pipe.start.x);
var projY=pipe.start.y+t*(pipe.end.y-pipe.start.y);
var dProj=Math.sqrt((selPX.x-projX)**2+(selPX.y-projY)**2);
console.log('  Pipe',pipe.tag,'distance:',Math.round(dProj)+'px');
if(dProj<bestDist){bestDist=dProj;bestPipe=pipe;bestPx=projX;bestPy=projY;}
});

if(!bestPipe){
console.error('❌ No fire pipe found within 800px!');
document.getElementById('cMode').textContent='⚠ No fire pipe (FSM/FSB) found within 800px — Draw pipe first, then connect';
return;
}
console.log('✅ Best pipe found:',bestPipe.tag,'at distance',Math.round(bestDist)+'px');

// FORCE PERFECTLY VERTICAL DROP: Connection point must be directly above/below sprinkler
// Calculate where on the pipe the vertical line from sprinkler intersects
var pipeDx=bestPipe.end.x-bestPipe.start.x;
var pipeDy=bestPipe.end.y-bestPipe.start.y;

// Check if pipe is more horizontal or more vertical
var isPipeHorizontal=Math.abs(pipeDx)>Math.abs(pipeDy);

if(isPipeHorizontal){
  // Horizontal pipe - create vertical drop
  if(Math.abs(pipeDx)>0.5){
    var t=(selPX.x-bestPipe.start.x)/pipeDx;
    t=Math.max(0.02,Math.min(0.98,t)); // Stay away from endpoints
    
    // Calculate connection point on branch pipe
    var connectionX=bestPipe.start.x+t*pipeDx;
    var connectionY=bestPipe.start.y+t*pipeDy;
    
    // CRITICAL: Move sprinkler to align with connection point
    // This ensures vertical drop is truly vertical
    var oldX=selPX.x;
    selPX.x=connectionX; // Move sprinkler horizontally to align
    
    bestPx=connectionX; // Connection point X
    bestPy=connectionY; // Connection point Y
    
    // Confirm to user that vertical drop will be created
    console.log('╔══════════════════════════════════════════════════════╗');
    console.log('║  Creating VERTICAL drop from HORIZONTAL pipe         ║');
    console.log('║  Sprinkler moved from X:'+Math.round(oldX).toString().padEnd(5)+' to X:'+Math.round(connectionX).toString().padEnd(5)+'     ║');
    console.log('║  Connection at X:'+Math.round(connectionX).toString().padEnd(5)+' (perfectly vertical!)  ║');
    console.log('╚══════════════════════════════════════════════════════╝');
  }
}else{
  // Vertical pipe - create horizontal offset then vertical drop
  if(Math.abs(pipeDy)>0.5){
    console.log('═══ VERTICAL PIPE DETECTED - Creating horizontal offset + vertical drop ═══');
    
    var t=(selPX.y-bestPipe.start.y)/pipeDy;
    t=Math.max(0.02,Math.min(0.98,t)); // Stay away from endpoints
    
    var connectionX=bestPipe.start.x+t*pipeDx;
    var connectionY=bestPipe.start.y+t*pipeDy;
    
    bestPx=connectionX;
    bestPy=connectionY;
    
    console.log('  Vertical pipe at X:'+Math.round(connectionX)+', connection Y:'+Math.round(connectionY));
    console.log('  Sprinkler at X:'+Math.round(selPX.x)+', Y:'+Math.round(selPX.y));
    console.log('  Will create: Horizontal offset → Vertical drop ✅');
  }
}

// Check if already connected
var existingDrop=PP.find(function(p){return p._isFireDrop&&p._connFixture===selPX.tag;});
if(existingDrop){
if(!confirm('Sprinkler '+selPX.tag+' already has a drop connection ('+existingDrop.tag+'). Replace it?'))return;
PP=PP.filter(function(p){return p.id!==existingDrop.id;});
PIPE_DROPS=PIPE_DROPS.filter(function(pd){return pd._toFixture!==selPX.tag;});
}

svU();
var dropType=document.getElementById('fireDropType').value;
var dropTag=gPTag('FSD');
var pipeElev=bestPipe.elev||3500;
var sprkElev=selPX.elev_mm||2700;
var dropH=pipeElev-sprkElev;
var headerSize=parseInt(bestPipe.size)||25;

// Determine sprinkler connection size and drop pipe size
var _spkInfo2=PLUMB_FIX[selPX.fxType];
var _spkType2=_spkInfo2?_spkInfo2._sprinklerType:'SSP';
var _spkDB2=SPRINKLER_DB[_spkType2];

// ★★★ FIX: Get ACTUAL sprinkler connection size from database, not hardcoded 15mm ★★★
var _spkConnSize=_spkDB2&&_spkDB2.sizes&&_spkDB2.sizes[0]?_spkDB2.sizes[0].dn:15;

// Drop pipe size = sprinkler connection size (no automatic upsizing)
var _dropPipeSize=_spkConnSize; 

// Only add reducer if drop pipe is ACTUALLY larger than sprinkler connection
var _needsReducer=(_dropPipeSize>_spkConnSize);

// ★★★ FIX: Get proper connection point for sprinkler (base for upright, center for pendent) ★★★
var spkConnPt = getSprinklerConnectionPoint(selPX);

// ═══ FLEXIDROP LENGTH CHECK ═══
var _fdDB=FLEXIDROP_DB[dropType]||FLEXIDROP_DB['FD12'];
var _fdLenMm=_fdDB.length||1200;
var _fdLenPx=_fdLenMm/1000*ppm;
var _isFlexidrop=(dropType&&dropType.startsWith&&dropType.startsWith('FD'));

// Check if we need horizontal offset (for vertical main pipes)
var needsHorizontalOffset=Math.abs(bestPx-selPX.x)>10; // More than 10px horizontal distance

if(needsHorizontalOffset){
  // Create L-shaped connection: Horizontal offset + Vertical drop
  console.log('🔧 Creating L-shaped connection: Horizontal offset + Vertical drop');
  
  // Step 1: Horizontal pipe from main to above sprinkler
  var horizTag=gPTag('FSB'); // Branch pipe for horizontal run
  PP.push({id:Date.now(),sys:'FSB',tag:horizTag,
    start:{x:bestPx,y:bestPy},
    end:{x:selPX.x,y:bestPy}, // Horizontal run to sprinkler X position
    size:headerSize,material:'MS',slope:0,dir:'H',il_start:0,il_end:0,
    elev:pipeElev,
    _branchFrom:bestPipe.tag,
    _autoBranch:true});
  
  // Step 2: Check if vertical distance exceeds flexidrop length
  var _vertDist=Math.sqrt((selPX.x-selPX.x)**2+(bestPy-spkConnPt.y)**2);
  var _vertDistMm=_vertDist/ppm*1000;
  var _dropStartX=selPX.x;
  var _dropStartY=bestPy;
  
  if(_isFlexidrop&&_vertDistMm>_fdLenMm){
    // Split: hard vertical pipe + flexidrop at bottom
    var _hardVertLen=_vertDist-_fdLenPx;
    var _hardVertEndY=_dropStartY+_hardVertLen; // going downward
    if(spkConnPt.y<_dropStartY)_hardVertEndY=_dropStartY-_hardVertLen; // going upward
    
    var _hardVertTag=gPTag('FSB');
    PP.push({id:Date.now()+7,sys:'FSB',tag:_hardVertTag,
      start:{x:_dropStartX,y:_dropStartY},end:{x:_dropStartX,y:_hardVertEndY},
      size:headerSize,material:'MSRED',slope:0,dir:'V',
      elev:pipeElev,_autoBranch:true,_branchFrom:horizTag});
    
    // Reducer between hard pipe and flexidrop if sizes differ
    if(headerSize>25){
      PF.push({id:Date.now()+8,x:_dropStartX,y:_hardVertEndY,sys:'FSD',tp:'reducer',
        _angle:0,_fromSize:headerSize,_toSize:25,_auto:true,_autoReducer:true,_fireFitting:true,
        tag:'RD-'+_hardVertTag});
    }
    
    _dropStartY=_hardVertEndY;
    console.log('  📐 Vert split: Hard pipe '+Math.round(_hardVertLen/ppm*1000)+'mm + Flexidrop '+_fdLenMm+'mm');
  }
  
  PP.push({id:Date.now()+1,sys:'FSD',tag:dropTag,
    start:{x:_dropStartX,y:_dropStartY},
    end:{x:spkConnPt.x,y:spkConnPt.y},
    size:_dropPipeSize,material:'FLEX',slope:0,dir:'V',il_start:0,il_end:0,
    elev:pipeElev,
    _branchFrom:horizTag,_connFixture:selPX.tag,
    _autoBranch:true,_isFireDrop:true,
    _flexidrop:dropType,_dropHeight:dropH,
    _reducerAtEnd:_needsReducer,_reducerFrom:_dropPipeSize,_reducerTo:_spkConnSize});
    
  console.log('✅ L-shaped connection: Horiz '+horizTag+' (X:'+Math.round(bestPx)+'→'+Math.round(selPX.x)+') + Vert drop '+dropTag+' to sprinkler');
}else{
  // Simple vertical drop (sprinkler already aligned with pipe)
  selPX.x=bestPx; // Align sprinkler horizontally with drop pipe
  
  // Recalculate connection point after moving sprinkler
  spkConnPt = getSprinklerConnectionPoint(selPX);
  
  // Check if vertical distance exceeds flexidrop length
  var _simDist=Math.abs(bestPy-spkConnPt.y);
  var _simDistMm=_simDist/ppm*1000;
  var _simDropStartY=bestPy;
  
  if(_isFlexidrop&&_simDistMm>_fdLenMm){
    // Split: hard vertical pipe + flexidrop
    var _simHardLen=_simDist-_fdLenPx;
    var _simHardEndY=bestPy+_simHardLen;
    if(spkConnPt.y<bestPy)_simHardEndY=bestPy-_simHardLen;
    
    var _simHardTag=gPTag('FSB');
    PP.push({id:Date.now()+7,sys:'FSB',tag:_simHardTag,
      start:{x:bestPx,y:bestPy},end:{x:bestPx,y:_simHardEndY},
      size:headerSize,material:'MSRED',slope:0,dir:'V',
      elev:pipeElev,_autoBranch:true,_branchFrom:bestPipe.tag});
    
    if(headerSize>25){
      PF.push({id:Date.now()+8,x:bestPx,y:_simHardEndY,sys:'FSD',tp:'reducer',
        _angle:0,_fromSize:headerSize,_toSize:25,_auto:true,_autoReducer:true,_fireFitting:true,
        tag:'RD-'+_simHardTag});
    }
    
    _simDropStartY=_simHardEndY;
    console.log('  📐 Simple vert split: Hard pipe '+Math.round(_simHardLen/ppm*1000)+'mm + Flexidrop '+_fdLenMm+'mm');
  }
  
  PP.push({id:Date.now(),sys:'FSD',tag:dropTag,
    start:{x:bestPx,y:_simDropStartY},
    end:{x:spkConnPt.x,y:spkConnPt.y},
    size:_dropPipeSize,material:'FLEX',slope:0,dir:'V',il_start:0,il_end:0,
    elev:pipeElev,
    _branchFrom:bestPipe.tag,_connFixture:selPX.tag,
    _autoBranch:true,_isFireDrop:true,
    _flexidrop:dropType,_dropHeight:dropH,
    _reducerAtEnd:_needsReducer,_reducerFrom:_dropPipeSize,_reducerTo:_spkConnSize});
  
  console.log('✅ Simple vertical drop:',dropTag,'from Y:'+Math.round(_simDropStartY)+'→'+Math.round(spkConnPt.y)+' (sprinkler at X:'+Math.round(bestPx)+')');
}

// VISUAL CONFIRMATION - Show in console that vertical drop was created
console.log('╔═══════════════════════════════════════════╗');
console.log('║  ✅ VERTICAL DROP CREATED!                ║');
console.log('╠═══════════════════════════════════════════╣');
console.log('║  Tag: '+dropTag.padEnd(32)+' ║');
console.log('║  Start X: '+Math.round(bestPx).toString().padEnd(28)+' ║');
console.log('║  End X:   '+Math.round(spkConnPt.x).toString().padEnd(28)+' ║');
console.log('║  → SAME X = VERTICAL! ✅                  ║');
console.log('║  Start Y: '+Math.round(bestPy).toString().padEnd(28)+' ║');
console.log('║  End Y:   '+Math.round(spkConnPt.y).toString().padEnd(28)+' ║');
console.log('║  Height:  '+Math.round(Math.abs(spkConnPt.y-bestPy)).toString().padEnd(28)+' ║');
console.log('╚═══════════════════════════════════════════╝');

// Determine final X,Y position for reducer and drop symbol (use connection point)
var dropEndX=spkConnPt.x;
var dropEndY=spkConnPt.y;

// Add reducer fitting at sprinkler CONNECTION POINT if pipe > sprinkler connection
if(_needsReducer){
  PF.push({id:Date.now()+5,x:dropEndX,y:dropEndY,sys:'FSD',tp:'reducer',
  _angle:0,_fromSize:_dropPipeSize,_toSize:_spkConnSize,
  _auto:true,_forDrop:dropTag,_atFixture:selPX.tag,
  tag:'RD-'+dropTag});
}

if(dropH>200){
PIPE_DROPS.push({id:Date.now()+1,x:dropEndX,y:dropEndY,
dir:dropH>0?'down':'up',height:Math.abs(dropH),sys:'FSD',
_auto:true,_fromPipe:dropTag,_toFixture:selPX.tag,_flexidrop:dropType});
}

console.log('═══ CONNECTION COMPLETE ═══');
console.log('✅ Created drop pipe:',dropTag);
console.log('✅ Connected sprinkler:',selPX.tag);
console.log('✅ Drop type:',dropType);
console.log('✅ Connection type:',_connType);
console.log('═══════════════════════════');

// ★★★ REAL-TIME AUTO-SIZING: Check if we should resize pipes ★★★
triggerRealtimeAutoSize();

uSch();draw();
var _reducerMsg=_needsReducer?' + Reducer '+_dropPipeSize+'→'+_spkConnSize+'mm':'';
var _connType=needsHorizontalOffset?' (L-SHAPED)':' (VERTICAL)';
document.getElementById('cMode').textContent='✅ Connected '+selPX.tag+' → '+bestPipe.tag+' via '+dropTag+' (Ø'+_dropPipeSize+'mm'+_reducerMsg+')'+_connType;
}

// ═══ DRAW PIPE FROM SPRINKLER — Manual pipe routing from sprinkler to main pipe ═══
// Starts pipe drawing from sprinkler position. When pipe end is placed near FSM/FSB main pipe,
// it auto-snaps and creates Tee/Cross fitting at junction.
function ctxDrawPipeFromSprinkler(){
hideCtx();
if(!selPX)return;
var info=PLUMB_FIX[selPX.fxType];
if(!info||!info._isSprinkler)return;

// Activate fire pipe drawing mode starting from sprinkler
var spkX=selPX.x,spkY=selPX.y;
var _spkTag=selPX.tag;

// Open pipe bar for FSD (fire sprinkler drop)
tool={t:'pipe',s:'FSD'};
showPipeBar('FSD');

// Set pipe size to 25mm (sprinkler drop)
var szEl=document.getElementById('pbSize');
if(szEl){szEl.value='25';}
var matEl=document.getElementById('pbMat');
if(matEl){matEl.value='GI';}

// Create pending pipe starting from sprinkler
pendPipe={id:Date.now(),sys:'FSD',tag:gPTag('FSD'),
  start:{x:spkX,y:spkY},end:{x:spkX,y:spkY},
  size:25,material:'GI',slope:0,dir:'H',il_start:0,il_end:0,
  elev:selPX.elev_mm||2700,
  _connFixtureStart:_spkTag,_fromSprinkler:true};

pipeDrawActive=true;
document.getElementById('cMode').textContent='🔥 Drawing pipe from '+_spkTag+' — Click on/near main pipe to auto-connect | ESC cancel';
draw();
}
function ctxDel(){hideCtx();doDel();}function ctxCopy(){hideCtx();doCopy();}function ctxPaste(){hideCtx();doPaste();}function ctxProps(){hideCtx();sT('sel',null);shP();}
function ctxDelMeas(){hideCtx();if(ctxTarget&&ctxTarget.meas){svU();MEAS=MEAS.filter(m=>m!==ctxTarget.meas);draw();}}
function ctxDelAllMeas(){hideCtx();if(MEAS.length>0){svU();MEAS=[];draw();}}

// ═══ SELECT SIMILAR — Find all elements of same type, multi-select them, show BOQ popup ═══
function ctxSelectSimilar(){
hideCtx();
var matchType=null, matchCategory=null, matchName='', matchList=[];

// Determine what's selected and what to match
// 1. Plumbing Fixture / Sprinkler (PX array)
if(selPX){
  matchType='PX';
  matchCategory=selPX.fxType;
  var _fxI=PLUMB_FIX[selPX.fxType];
  matchName=_fxI?_fxI.name:selPX.fxType;
  PX.forEach(function(fx){if(fx.fxType===matchCategory)matchList.push(fx);});
}
// 2. Electrical Socket (EL_SOCKETS array)
else if(typeof EL_SOCKETS!=='undefined'&&selIT&&selIT._isSocket){
  matchType='EL';
  matchCategory=selIT.socketType||selIT.tp;
  matchName=selIT._name||matchCategory;
  EL_SOCKETS.forEach(function(s){if((s.socketType||s.tp)===matchCategory)matchList.push(s);});
}
// 3. LV Device (LV_DEVICES array)
else if(typeof LV_DEVICES!=='undefined'&&selIT&&selIT._isLV){
  matchType='LV';
  matchCategory=selIT.lvType||selIT.tp;
  matchName=selIT._name||matchCategory;
  LV_DEVICES.forEach(function(d){if((d.lvType||d.tp)===matchCategory)matchList.push(d);});
}
// 4. VRF Item (VRF_ITEMS array)
else if(typeof VRF_ITEMS!=='undefined'&&selIT&&selIT._isVrf){
  matchType='VRF';
  matchCategory=selIT.model||selIT.cat;
  matchName=selIT.lb||selIT.model||'VRF Unit';
  VRF_ITEMS.forEach(function(v){if((v.model||v.cat)===(selIT.model||selIT.cat))matchList.push(v);});
}
// 5. Fire Valve (PV array with _fireValve)
else if(selIT&&selIT._fireValve){
  matchType='FV';
  matchCategory=selIT.vType;
  matchName=selIT._name||selIT.vType;
  PV.forEach(function(v){if(v._fireValve&&v.vType===matchCategory)matchList.push(v);});
}
// 6. Pipe Valve (PV array)
else if(selIT&&selIT.vType&&!selIT._fireValve){
  matchType='PV';
  matchCategory=selIT.vType;
  matchName=selIT._name||selIT.vType;
  PV.forEach(function(v){if(!v._fireValve&&v.vType===matchCategory)matchList.push(v);});
}
// 7. Duct (D array)
else if(selEl&&selEl.type){
  matchType='DUCT';
  matchCategory=selEl.type;
  matchName=selEl.type+' Duct';
  D.forEach(function(d){if(d.type===matchCategory)matchList.push(d);});
}
// 8. Duct Fitting (IT array)
else if(selIT&&selIT.tp&&!selIT._isSocket&&!selIT._isLV&&!selIT._isVrf&&!selIT._fireValve){
  matchType='FIT';
  matchCategory=selIT.tp;
  matchName=selIT.lb||selIT.tp;
  IT.forEach(function(f){if(f.tp===matchCategory)matchList.push(f);});
}
// 9. Raceway (EL_RACEWAYS)
else if(window._selRaceway){
  matchType='RW';matchCategory=window._selRaceway.rwType||'raceway';
  matchName='Raceway '+(window._selRaceway.sizeName||matchCategory);
  EL_RACEWAYS.forEach(function(r){if((r.rwType||'raceway')===matchCategory)matchList.push(r);});
}
// 10. Cable Tray (EL_CTRAYS)
else if(window._selCtray){
  matchType='CT';matchCategory=window._selCtray.rwType||'ctray';
  matchName='Cable Tray '+(window._selCtray.sizeName||matchCategory);
  EL_CTRAYS.forEach(function(c){if((c.rwType||'ctray')===matchCategory)matchList.push(c);});
}
// 11. Trunking (EL_CEILTRUNKS)
else if(window._selTrunk){
  matchType='TK';matchCategory=window._selTrunk.trunkType||'trunk';
  matchName='Trunking '+(window._selTrunk.sizeName||matchCategory);
  EL_CEILTRUNKS.forEach(function(t){if((t.trunkType||'trunk')===matchCategory)matchList.push(t);});
}
// 12. Junction Box (EL_JBOXES)
else if(window._selJbox){
  matchType='JB';matchCategory=window._selJbox.juncType||'jbox';
  matchName='Junction Box '+(window._selJbox.sizeLabel||matchCategory);
  EL_JBOXES.forEach(function(j){if((j.juncType||'jbox')===matchCategory)matchList.push(j);});
}
// 13. Pipe (PP array)
else {
  var _selPipe=null;
  if(window._lastClickedPipe) _selPipe=window._lastClickedPipe;
  if(_selPipe){
    matchType='PIPE';matchCategory=_selPipe.sys;
    var _psys=PIPE_SYS[_selPipe.sys];
    matchName=_psys?_psys.name:_selPipe.sys;
    PP.forEach(function(p){if(p.sys===matchCategory)matchList.push(p);});
  }
}

if(!matchType||matchList.length===0){
  document.getElementById('cMode').textContent='⚠ Select an element first, then right-click → Select Similar';
  return;
}

// Multi-select all found items
if(!window.multiSel)window.multiSel={ducts:[],fittings:[],pipes:[],valves:[],fixtures:[],texts:[],elSockets:[],lvDevices:[],vrfItems:[],fireValves:[]};
// Clear previous selection
multiSel={ducts:[],fittings:[],pipes:[],valves:[],fixtures:[],texts:[],elSockets:[],lvDevices:[],vrfItems:[],fireValves:[]};

// Add to correct multi-select array
matchList.forEach(function(item){
  if(matchType==='PX')multiSel.fixtures.push(item);
  else if(matchType==='EL')multiSel.elSockets.push(item);
  else if(matchType==='LV')multiSel.lvDevices.push(item);
  else if(matchType==='RW')(multiSel.raceways=multiSel.raceways||[]).push(item);
  else if(matchType==='CT')(multiSel.ctrays=multiSel.ctrays||[]).push(item);
  else if(matchType==='TK')(multiSel.trunks=multiSel.trunks||[]).push(item);
  else if(matchType==='JB')(multiSel.jboxes=multiSel.jboxes||[]).push(item);
  else if(matchType==='VRF')multiSel.vrfItems.push(item);
  else if(matchType==='FV')multiSel.fireValves.push(item);
  else if(matchType==='PV')multiSel.valves.push(item);
  else if(matchType==='DUCT')multiSel.ducts.push(item);
  else if(matchType==='FIT')multiSel.fittings.push(item);
  else if(matchType==='PIPE')multiSel.pipes.push(item);
});

draw();

// Build detailed BOQ breakdown
var groups={};
matchList.forEach(function(item){
  var subKey='';
  if(matchType==='PX'){
    var _fi=PLUMB_FIX[item.fxType];
    var _spkT=_fi?_fi._sprinklerType:'';
    subKey=item.fxType+(_spkT?'|'+_spkT:'')+(item.variant?'|'+item.variant:'');
    if(!groups[subKey])groups[subKey]={name:_fi?_fi.name:item.fxType,variant:item.variant||'',sprinklerType:_spkT,count:0,connected:0,elevations:{},tags:[]};
    groups[subKey].count++;
    groups[subKey].tags.push(item.tag);
    // Track elevation
    var eKey=(item.elev_mm||0)+'mm';
    groups[subKey].elevations[eKey]=(groups[subKey].elevations[eKey]||0)+1;
    // Track connected status for sprinklers
    if(_fi&&_fi._isSprinkler){
      var _hasD=PP.some(function(p){return p._isFireDrop&&p._connFixture===item.tag;});
      if(_hasD)groups[subKey].connected++;
    }
  }else if(matchType==='EL'){
    subKey=(item.socketType||item.tp)+'|'+(item.rating||'');
    if(!groups[subKey])groups[subKey]={name:item._name||item.socketType||item.tp,rating:item.rating||'',count:0,totalLoad:0,tags:[]};
    groups[subKey].count++;
    groups[subKey].totalLoad+=(item.load||0);
    groups[subKey].tags.push(item.tag);
  }else if(matchType==='LV'){
    subKey=(item.lvType||item.tp);
    if(!groups[subKey])groups[subKey]={name:item._name||item.lvType||item.tp,count:0,tags:[]};
    groups[subKey].count++;
    groups[subKey].tags.push(item.tag);
  }else if(matchType==='VRF'){
    subKey=(item.model||item.cat)+'|'+(item.cap||'');
    if(!groups[subKey])groups[subKey]={name:item.lb||item.model||'VRF',capacity:item.cap||'',count:0,tags:[]};
    groups[subKey].count++;
    groups[subKey].tags.push(item.tag);
  }else if(matchType==='PIPE'){
    subKey=item.sys+'|'+item.size+'|'+(item.material||'');
    var _ps2=PIPE_SYS[item.sys];
    if(!groups[subKey])groups[subKey]={name:(_ps2?_ps2.name:item.sys),size:item.size,material:item.material||'',count:0,totalLength:0};
    groups[subKey].count++;
    var _pLen=Math.sqrt((item.end.x-item.start.x)**2+(item.end.y-item.start.y)**2)/ppm;
    groups[subKey].totalLength+=_pLen;
  }else{
    subKey=matchCategory;
    if(!groups[subKey])groups[subKey]={name:matchName,count:0,tags:[]};
    groups[subKey].count++;
    if(item.tag)groups[subKey].tags=(groups[subKey].tags||[]).concat(item.tag);
  }
});

// Build popup HTML
var totalCount=matchList.length;
var h='<div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:14px;box-shadow:0 12px 48px rgba(0,0,0,0.35);z-index:10001;max-width:600px;width:95%;max-height:85vh;overflow-y:auto;" id="selectSimilarPopup">';
h+='<div style="background:linear-gradient(135deg,#00695C,#004D40);color:#fff;padding:14px 18px;border-radius:14px 14px 0 0;">';
h+='<div style="display:flex;justify-content:space-between;align-items:center;">';
h+='<div><div style="font-weight:700;font-size:1rem;">🔍 Select Similar — '+matchName+'</div>';
h+='<div style="font-size:0.75rem;opacity:0.9;">All matching elements selected &amp; highlighted</div></div>';
h+='<div style="text-align:right;"><div style="font-size:2rem;font-weight:800;">'+totalCount+'</div><div style="font-size:0.65rem;opacity:0.8;">TOTAL</div></div></div></div>';

h+='<div style="padding:16px;">';

// Summary cards
h+='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-bottom:14px;">';
h+='<div style="background:#E8F5E9;padding:10px;border-radius:8px;text-align:center;"><div style="font-size:0.6rem;color:#666;">Type</div><div style="font-size:0.85rem;font-weight:700;color:#2E7D32;">'+matchName+'</div></div>';
h+='<div style="background:#E3F2FD;padding:10px;border-radius:8px;text-align:center;"><div style="font-size:0.6rem;color:#666;">Category</div><div style="font-size:0.85rem;font-weight:700;color:#1565C0;">'+matchType+'</div></div>';
h+='<div style="background:#FFF3E0;padding:10px;border-radius:8px;text-align:center;"><div style="font-size:0.6rem;color:#666;">Quantity</div><div style="font-size:1.2rem;font-weight:800;color:#E65100;">'+totalCount+'</div></div>';
var _subGroups=Object.keys(groups).length;
if(_subGroups>1)h+='<div style="background:#F3E5F5;padding:10px;border-radius:8px;text-align:center;"><div style="font-size:0.6rem;color:#666;">Variants</div><div style="font-size:1rem;font-weight:700;color:#7B1FA2;">'+_subGroups+'</div></div>';
h+='</div>';

// Detailed breakdown table
h+='<div style="font-weight:700;font-size:0.8rem;color:#333;margin-bottom:6px;">📋 Breakdown</div>';
h+='<table style="width:100%;border-collapse:collapse;font-size:0.72rem;">';
h+='<thead><tr style="background:#00695C;color:#fff;">';
h+='<th style="padding:6px;text-align:left;">Type / Variant</th><th style="padding:6px;text-align:center;">Qty</th>';
if(matchType==='PX')h+='<th style="padding:6px;text-align:center;">Connected</th><th style="padding:6px;text-align:left;">Elevations</th>';
if(matchType==='EL')h+='<th style="padding:6px;text-align:center;">Load (W)</th>';
if(matchType==='VRF')h+='<th style="padding:6px;text-align:left;">Capacity</th>';
if(matchType==='PIPE')h+='<th style="padding:6px;text-align:center;">Size</th><th style="padding:6px;text-align:center;">Length (m)</th>';
h+='</tr></thead><tbody>';

Object.keys(groups).forEach(function(gk,gi){
  var g=groups[gk];
  var bg=gi%2===0?'#f9f9f9':'#fff';
  h+='<tr style="background:'+bg+';">';
  h+='<td style="padding:6px;border-bottom:1px solid #eee;"><strong>'+g.name+'</strong>';
  if(g.variant)h+=' <span style="color:#7B1FA2;font-size:0.6rem;">('+g.variant+')</span>';
  if(g.sprinklerType)h+=' <span style="color:#D50000;font-size:0.6rem;">['+g.sprinklerType+']</span>';
  h+='</td>';
  h+='<td style="padding:6px;border-bottom:1px solid #eee;text-align:center;font-weight:800;font-size:0.9rem;color:#E65100;">'+g.count+'</td>';
  if(matchType==='PX'){
    var connStr=g.connected!==undefined?(g.connected+'/'+g.count):'—';
    var connColor=g.connected===g.count?'#2E7D32':(g.connected>0?'#E65100':'#C62828');
    h+='<td style="padding:6px;border-bottom:1px solid #eee;text-align:center;color:'+connColor+';font-weight:700;">'+connStr+'</td>';
    var elevStr=Object.keys(g.elevations).map(function(e){return g.elevations[e]+'× '+e;}).join(', ');
    h+='<td style="padding:6px;border-bottom:1px solid #eee;font-size:0.65rem;color:#555;">'+elevStr+'</td>';
  }
  if(matchType==='EL')h+='<td style="padding:6px;border-bottom:1px solid #eee;text-align:center;">'+g.totalLoad+'</td>';
  if(matchType==='VRF')h+='<td style="padding:6px;border-bottom:1px solid #eee;">'+g.capacity+'</td>';
  if(matchType==='PIPE'){
    h+='<td style="padding:6px;border-bottom:1px solid #eee;text-align:center;">Ø'+g.size+'</td>';
    h+='<td style="padding:6px;border-bottom:1px solid #eee;text-align:center;font-weight:700;">'+g.totalLength.toFixed(2)+'</td>';
  }
  h+='</tr>';
});
h+='</tbody></table>';

// Action buttons
h+='<div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;">';
h+='<button onclick="document.getElementById(\'selectSimilarPopup\').remove();" style="flex:1;padding:8px;border:none;border-radius:6px;background:#00695C;color:#fff;font-weight:700;cursor:pointer;font-size:0.8rem;">✓ Close (Keep Selection)</button>';
h+='<button onclick="document.getElementById(\'selectSimilarPopup\').remove();selectSimilarAndHide();" style="flex:1;padding:8px;border:none;border-radius:6px;background:#455A64;color:#fff;font-weight:700;cursor:pointer;font-size:0.8rem;">👁 Hide All Similar</button>';
h+='<button onclick="multiSel={ducts:[],fittings:[],pipes:[],valves:[],fixtures:[],texts:[],elSockets:[],lvDevices:[],vrfItems:[],fireValves:[]};draw();document.getElementById(\'selectSimilarPopup\').remove();" style="flex:1;padding:8px;border:1px solid #ccc;border-radius:6px;background:#f5f5f5;cursor:pointer;font-size:0.8rem;">Clear Selection</button>';
h+='</div>';
h+='</div></div>';

// Remove existing popup if any
var old=document.getElementById('selectSimilarPopup');
if(old)old.remove();
document.body.insertAdjacentHTML('beforeend',h);

document.getElementById('cMode').textContent='🔍 Selected '+totalCount+' × '+matchName+' — All highlighted on canvas';
}

function ctxEditText(){hideCtx();if(selTx){document.getElementById('txtVal').value=selTx.text;document.getElementById('txtFont').value=selTx.font;document.getElementById('txtSize').value=selTx.size;document.getElementById('txtColor').value=selTx.color;document.getElementById('txtStyle').value=selTx.style;
// Load box properties
var boxRadios=document.querySelectorAll('input[name="txtBox"]');boxRadios.forEach(function(r){r.checked=(r.value===(selTx.box?.style||'none'));});
var boxLabels=document.querySelectorAll('input[name="txtBox"]');boxLabels.forEach(function(r){var lab=r.closest('label');if(lab){lab.style.border=r.checked?'2px solid #1565C0':'2px solid #ccc';lab.style.background=r.checked?'#E3F2FD':'#fff';}});
var opts=document.getElementById('txtBoxOpts');if(selTx.box){opts.style.display='block';document.getElementById('txtBoxFill').value=selTx.box.fill||'#ffffff';document.getElementById('txtBoxBorder').value=selTx.box.border||'#333333';document.getElementById('txtBoxBW').value=selTx.box.bw||1.5;document.getElementById('txtBoxPad').value=selTx.box.pad||8;document.getElementById('txtBoxRadius').value=selTx.box.radius||8;document.getElementById('txtBoxOpacity').value=selTx.box.opacity||100;}else{opts.style.display='none';}
var _ldr2=document.getElementById('txtLeader');if(_ldr2)_ldr2.checked=!!selTx.anchor;
pendTx={x:selTx.x,y:selTx.y,editId:selTx.id};document.getElementById('txtM').classList.add('act');}}
function ctxDeleteText(){hideCtx();if(selTx){svU();TX=TX.filter(function(t){return t.id!==selTx.id;});selTx=null;draw();document.getElementById('cMode').textContent='🗑 Text deleted';}}
function ctxToggleTextBox(){hideCtx();if(selTx){svU();if(!selTx.box||selTx.box.style==='none'){selTx.box={style:'rounded',fill:'#ffffff',border:'#333333',bw:1.5,pad:8,radius:8,opacity:100};document.getElementById('cMode').textContent='📦 Rounded box added to text';}else{selTx.box=null;document.getElementById('cMode').textContent='📦 Box removed from text';}draw();}}
function ctxToggleTextLeader(){hideCtx();if(selTx){svU();if(!selTx.anchor){selTx.anchor={x:selTx.x-60,y:selTx.y+40};if(!selTx.box){selTx.box={style:'rounded',fill:'#ffffff',border:'#333333',bw:1.5,pad:8,radius:8,opacity:100};}document.getElementById('cMode').textContent='➤ Leader arrow added — drag green ◆ to reposition anchor';}else{selTx.anchor=null;document.getElementById('cMode').textContent='➤ Leader arrow removed';}draw();}}
document.addEventListener('click',function(e){if(!e.target.closest('.ctx-menu')){hideCtx();hideDuctCont();}});
let spaceDown=false;
document.addEventListener('keydown',function(e){
// Service switching: Ctrl+1=ALL, Ctrl+2=HVAC, Ctrl+3=PLMB, Ctrl+4=FIRE, Ctrl+5=ELEC, Ctrl+6=LV
// ═══ SECTION TOOL KEY ═══
if(_sectionState&&handleSectionKey(e))return;
if(e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.target.matches&&!e.target.matches('input,textarea,select')){
if(e.key==='1'){e.preventDefault();switchService('ALL');return;}
if(e.key==='2'){e.preventDefault();switchService('HVAC');return;}
if(e.key==='3'){e.preventDefault();switchService('PLMB');return;}
if(e.key==='4'){e.preventDefault();switchService('FIRE');return;}
if(e.key==='5'){e.preventDefault();switchService('ELEC');return;}
if(e.key==='6'){e.preventDefault();switchService('LV');return;}
}
if(e.ctrlKey&&(e.key==='+'||e.key==='=')){e.preventDefault();zoomIn();return;}
if(e.ctrlKey&&e.key==='-'){e.preventDefault();zoomOut();return;}
if(e.ctrlKey&&e.key==='0'){e.preventDefault();zoomFit();return;}
if(e.code==='Space'&&!e.target.matches('input,textarea,select')){e.preventDefault();
// North Arrow rotation — 8 directions (45° steps)
if(northArrow.placed&&northArrow.show){
  // Check if nothing else is selected — rotate north arrow
  if(!selIT&&!selPX&&!selPV&&!selGT&&!selLS&&!selEl&&!selRS&&!selFA&&!selPD&&!(multiSel.items&&_ms("items"))){
    rotateNorthArrow();return;
  }
}
// VRF placement rotation
if(tool.t==='vrf_place'){rotateVrfPending();return;}
// VRF item selected — rotate 45°
if(selIT&&VRF_ITEMS.find(function(v){return v.id===selIT.id})){svU();var vi=VRF_ITEMS.find(function(v){return v.id===selIT.id});vi._angle=(vi._angle||0)+Math.PI/4;if(vi._angle>=Math.PI*2)vi._angle-=Math.PI*2;document.getElementById('cMode').textContent='↻ Rotated '+vi.tag+' to '+Math.round(vi._angle*180/Math.PI)+'° (8-dir)';draw();return;}
if((selIT||selPX||selPV||selGT||selLS||selRS||selFA||selPD||selEl||(multiSel.items&&(_ms("items")))||(multiSel.fixtures&&(_ms("fixtures")))||(multiSel.valves&&(_ms("valves")))||(multiSel.grease&&(_ms("grease")))||(multiSel.lifting&&(_ms("lifting")))||(multiSel.vrfItems&&(_ms("vrfItems"))))&&!isDraw&&!pendEndpoint&&!pendPipe){rotateSelected();return;}
spaceDown=true;cv.style.cursor='grab';}if(e.ctrlKey&&e.key==='z'){e.preventDefault();doUndo();}if(e.ctrlKey&&e.key==='y'){e.preventDefault();doRedo();}if(e.ctrlKey&&e.key==='c'){e.preventDefault();doCopy();}if(e.ctrlKey&&e.key==='v'){e.preventDefault();doPaste();}if(e.ctrlKey&&e.key==='a'&&!e.target.matches('input,textarea,select')){e.preventDefault();selectAll();return;}if(e.key==='Enter'&&fireConnectMode){e.preventDefault();fireConnectEnter();return;}
if(e.key==='Enter'&&_circuitSelectMode&&_circuitSelectedSockets.length>=2){e.preventDefault();confirmCircuitSelection();return;}
if(e.key==='Delete')doDel();
// ═══ HIDE / UNHIDE KEYBOARD SHORTCUTS ═══
if(e.key==='h'&&!e.ctrlKey&&!e.shiftKey&&!e.target.matches('input,textarea,select')){e.preventDefault();hideSelectedElements();return;}
if(e.key==='m'&&!e.ctrlKey&&!e.shiftKey&&!e.target.matches('input,textarea,select')){e.preventDefault();if(_mCopyMode){stopMCopy();}else{startMCopy();}return;}
if(e.key==='c'&&!e.ctrlKey&&!e.shiftKey&&!e.target.matches('input,textarea,select')){
var _hasElSel=_grpCopyMode||(multiSel.elSockets&&multiSel.elSockets.length>0)||(multiSel.lvDevices&&multiSel.lvDevices.length>0)||window._clickSock||window._ctxLVDevice;
if(_hasElSel){e.preventDefault();if(_grpCopyMode){stopGroupCopy();}else{startGroupCopy();}return;}
}
if(e.key==='v'&&!e.ctrlKey&&!e.shiftKey&&!e.target.matches('input,textarea,select')){e.preventDefault();showVGPanel();return;}
if(e.key==='h'&&e.ctrlKey&&!e.shiftKey){e.preventDefault();unhideAllElements();return;}
if(e.key==='H'&&e.shiftKey&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){e.preventDefault();selectSimilarAndHide();return;}
if(e.key==='h'&&e.ctrlKey&&e.shiftKey){e.preventDefault();showHiddenPanel();return;}
if(e.key==='v'&&!e.ctrlKey&&!e.shiftKey&&!e.target.matches('input,textarea,select')){e.preventDefault();showVisibilityGraphics();return;}
if(e.key==='m'&&!e.ctrlKey&&!e.shiftKey&&!e.target.matches('input,textarea,select')){e.preventDefault();startMCopy();return;}
// ═══ SELECTION-BASED AUTO LOOP SHORTCUTS ═══
if(e.key==='l'&&!e.ctrlKey&&!e.shiftKey&&!e.target.matches('input,textarea,select')){e.preventDefault();selectionBasedAutoLoop();return;}
if(e.key==='e'&&!e.ctrlKey&&!e.shiftKey&&!e.target.matches('input,textarea,select')&&!pendPipe&&!pendD&&!pendEndpoint&&!(rwDrawMode&&rwDrawStart)&&!(trunkDrawMode&&trunkDrawStart)){e.preventDefault();_editCircuitOfSelected();return;}
if(e.key==='b'&&!e.ctrlKey&&!e.shiftKey&&!e.target.matches('input,textarea,select')){e.preventDefault();autoBalancePhases();return;}
if(e.key==='L'&&e.shiftKey&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){e.preventDefault();quickSelectionLoop();return;}
// ═══ ANNOTATION KEYBOARD SHORTCUTS ═══
// A key = Annotate selected element (pipe, duct, fixture, etc.)
if((e.key==='a'||e.key==='A')&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){
  e.preventDefault();
  // Check if we have something selected to annotate
  if(selPP||selDD||selPX||selPV||selIT||selFA){
    // Get position of selected element
    var targetPos,targetName,targetType,targetId;
    if(selPP){
      targetPos={x:(selPP.start.x+selPP.end.x)/2,y:(selPP.start.y+selPP.end.y)/2};
      var sys=PIPE_SYS[selPP.sys]||{};
      var pipeLen=Math.sqrt((selPP.end.x-selPP.start.x)**2+(selPP.end.y-selPP.start.y)**2)/ppm;
      targetName=selPP.tag+'\n'+(sys.abbr||selPP.sys)+' Ø'+selPP.size+'\nL='+pipeLen.toFixed(2)+'m';
      if(selPP.material)targetName+='\n'+selPP.material;
      targetType='pipe';targetId=selPP.id;
    }else if(selDD){
      targetPos={x:(selDD.start.x+selDD.end.x)/2,y:(selDD.start.y+selDD.end.y)/2};
      var ductLen=Math.sqrt((selDD.end.x-selDD.start.x)**2+(selDD.end.y-selDD.start.y)**2)/ppm;
      targetName=(selDD.tag||selDD.type)+'\n'+dSzStr(selDD)+'\nL='+ductLen.toFixed(2)+'m';
      targetType='duct';targetId=selDD.id;
    }else if(selPX){
      targetPos={x:selPX.x,y:selPX.y};
      targetName=selPX.tag||'Fixture';
      targetType='fixture';targetId=selPX.id;
    }else if(selPV){
      targetPos={x:selPV.x,y:selPV.y};
      targetName=selPV.tag||'Valve';
      targetType='valve';targetId=selPV.id;
    }else if(selIT){
      targetPos={x:selIT.x,y:selIT.y};
      targetName=selIT.tag||selIT.lb||'Item';
      targetType='item';targetId=selIT.id;
    }else if(selFA){
      targetPos={x:selFA.x,y:selFA.y};
      targetName='Flow Arrow';
      targetType='arrow';targetId=selFA.id;
    }
    // Create annotation with default offset
    var textPos={x:targetPos.x+100,y:targetPos.y-50};
    svU();
    var newAnnot={
      id:'annot_'+Date.now(),
      tag:'A-'+String(annotCounter++).padStart(2,'0'),
      anchor:{x:targetPos.x,y:targetPos.y},
      text:{x:textPos.x,y:textPos.y},
      content:targetName,
      targetId:targetId,
      targetType:targetType
    };
    EL_ANNOTATIONS.push(newAnnot);
    draw();
    document.getElementById('cMode').textContent='✅ Annotation created! Press A on text to edit, Delete to remove';
    return;
  }else{
    alert('⚠ No element selected!\n\nSelect a pipe, duct, fixture, or valve first, then press A to annotate.');
  }
}
// L key = Create permanent LABEL on selected element (same style as pipe text, deletable)
if((e.key==='l'||e.key==='L')&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){
  e.preventDefault();
  if(selPP||selDD||selPX||selPV||selIT){
    svU();
    var labelPos,labelText,labelId='lbl_'+Date.now();
    if(selPP){
      labelPos={x:(selPP.start.x+selPP.end.x)/2,y:(selPP.start.y+selPP.end.y)/2-30};
      var sys=PIPE_SYS[selPP.sys]||{};
      var pipeLen=Math.sqrt((selPP.end.x-selPP.start.x)**2+(selPP.end.y-selPP.start.y)**2)/ppm;
      labelText=selPP.tag+'\\n'+(sys.abbr||selPP.sys)+' Ø'+selPP.size+'\\nL='+pipeLen.toFixed(2)+'m';
      if(selPP.material)labelText+='\\n'+selPP.material;
    }else if(selDD){
      labelPos={x:(selDD.start.x+selDD.end.x)/2,y:(selDD.start.y+selDD.end.y)/2-30};
      var ductLen=Math.sqrt((selDD.end.x-selDD.start.x)**2+(selDD.end.y-selDD.start.y)**2)/ppm;
      labelText=(selDD.tag||selDD.type)+'\\n'+dSzStr(selDD)+'\\nL='+ductLen.toFixed(2)+'m';
    }else if(selPX){
      labelPos={x:selPX.x,y:selPX.y-40};
      var fxInfo=PLUMB_FIX[selPX.fxType];
      labelText=selPX.tag||selPX.fxType||'Fixture';
      if(fxInfo&&fxInfo._isSprinkler){
        var spkType=fxInfo._sprinklerType||'SSP';
        var spkDB=SPRINKLER_DB[spkType]||{};
        labelText+='\\n'+(spkDB.name||spkType)+'\\nK='+spkDB.kFactor;
      }
    }else if(selPV){
      labelPos={x:selPV.x,y:selPV.y-40};
      var vInfo=VALVE_DB[selPV.vlvType]||{};
      labelText=selPV.tag+'\\n'+(vInfo.name||selPV.vlvType)+'\\nØ'+selPV.size;
    }else if(selIT){
      labelPos={x:selIT.x,y:selIT.y-40};
      labelText=selIT.tag||selIT.lb||'Item';
      if(selIT.cfm)labelText+='\\n'+selIT.cfm+' CFM';
    }
    // Create permanent label as annotation
    var newLabel={
      id:labelId,
      tag:'LBL-'+String(annotCounter++).padStart(2,'0'),
      anchor:{x:labelPos.x,y:labelPos.y+30},
      text:{x:labelPos.x,y:labelPos.y},
      content:labelText.replace(/\\n/g,'\\n'), // Keep newlines
      isPermanentLabel:true // Mark as permanent label
    };
    EL_ANNOTATIONS.push(newLabel);
    draw();
    document.getElementById('cMode').textContent='✅ Label created! Press Delete or D to remove';
    return;
  }else{
    alert('⚠ No element selected!\\n\\nSelect a pipe, duct, fixture, or valve first, then press L to label.');
  }
}
// D key = Delete selected annotation/label (alternative to Delete key)
if((e.key==='d'||e.key==='D')&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){
  e.preventDefault();
  if(selAnnot){
    deleteAnnotation(selAnnot);
    selAnnot=null;
    return;
  }else{
    document.getElementById('cMode').textContent='⚠ No label selected. Click a label first, then press D to delete.';
  }
}
// F key = Show flexidrop popup for selected sprinkler (Revit-style assembly)
if((e.key==='f'||e.key==='F')&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){
  e.preventDefault();
  if(selPX){
    var info=PLUMB_FIX[selPX.fxType];
    if(info&&info._isSprinkler){
      showFlexidropPopup(selPX);
      return;
    }
  }
  // If no sprinkler selected, flip pipe direction (old F key behavior)
  if(selPP){flipPipeDirection();return;}
}
if((e.key==='m'||e.key==='M')&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){startMove();}
if((e.key==='f'||e.key==='F')&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){
  e.preventDefault();
  if(selPP){
    var pipeTag=selPP.tag;
    var beforeStartX=Math.round(selPP.start.x);
    var beforeStartY=Math.round(selPP.start.y);
    var beforeEndX=Math.round(selPP.end.x);
    var beforeEndY=Math.round(selPP.end.y);
    
    svU();
    
    console.log('BEFORE FLIP - Pipe:',selPP.tag,'Start:',selPP.start,'End:',selPP.end);
    
    // Find the actual pipe in PP array and modify it directly
    for(var i=0;i<PP.length;i++){
      if(PP[i].id===selPP.id){
        console.log('Found pipe in array at index:',i);
        
        // Swap start and end coordinates on the ACTUAL object
        var tempX=PP[i].start.x;
        var tempY=PP[i].start.y;
        PP[i].start.x=PP[i].end.x;
        PP[i].start.y=PP[i].end.y;
        PP[i].end.x=tempX;
        PP[i].end.y=tempY;
        
        console.log('AFTER FLIP - Start:',PP[i].start,'End:',PP[i].end);
        
        // Update selPP reference
        selPP=PP[i];
        break;
      }
    }
    
    var afterStartX=Math.round(selPP.start.x);
    var afterStartY=Math.round(selPP.start.y);
    var afterEndX=Math.round(selPP.end.x);
    var afterEndY=Math.round(selPP.end.y);
    
    // Show visual confirmation
    alert('✅ DIRECTION FLIPPED!\n\n'+
      'Pipe: '+pipeTag+'\n\n'+
      'BEFORE:\n'+
      'Start (Blue ■): ('+beforeStartX+', '+beforeStartY+')\n'+
      'End (Red ■): ('+beforeEndX+', '+beforeEndY+')\n\n'+
      'AFTER:\n'+
      'Start (Blue ■): ('+afterStartX+', '+afterStartY+')\n'+
      'End (Red ■): ('+afterEndX+', '+afterEndY+')\n\n'+
      'Blue/Red squares have SWAPPED positions!\n'+
      'Press ESC to deselect pipe.');
    
    document.getElementById('cMode').textContent='✅ '+pipeTag+' FLIPPED! Blue↔Red swapped. Check squares positions!';
    uSch();
    draw();
  }else{
    document.getElementById('cMode').textContent='⇄ Flip: Click a pipe first, then press F';
  }
}
if((e.key==='c'||e.key==='C')&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){e.preventDefault();startCopyWithDistance();}
if(e.key==='a'&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){startCmd('align');}
if(e.key==='F8'){e.preventDefault();toggleOrtho();}
if(e.key==='z'&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){e.preventDefault();zoomWindow();}
// 'E' key: Mid-draw elevation change (during pipe/duct/ctray/raceway/trunk drawing)
if((e.key==='e'||e.key==='E')&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){
  if(pendPipe||pendD||pendEndpoint||(rwDrawMode&&rwDrawStart)||(trunkDrawMode&&trunkDrawStart)){
    e.preventDefault();midDrawElevChange();
  }
}
if(e.key==='t'&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){startCmd('trimCorner');}
if(e.key==='o'&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){startCmd('offset');}
if(e.key==='r'&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){startCmd('rotateFree');}
// E key — edit elevation on VRF items or any MEP fixture
if(e.key==='e'&&!e.ctrlKey&&!e.target.matches('input,textarea,select')){
  var vrfSel=selIT&&VRF_ITEMS.find(function(v){return v.id===selIT.id});
  if(vrfSel){
    var newElev=prompt('Edit Elevation (mm) for '+vrfSel.tag+' ['+vrfSel.lb+']:',(vrfSel.elev||0));
    if(newElev!==null){svU();vrfSel.elev=parseInt(newElev)||0;document.getElementById('cMode').textContent='✓ '+vrfSel.tag+' elevation set to '+vrfSel.elev+'mm';draw();}
    return;
  }
  if(selPX){
    var newPxElev=prompt('Edit Elevation (mm) for '+selPX.tag+':',(selPX.elev_mm||selPX.elev||0));
    if(newPxElev!==null){svU();selPX.elev_mm=parseInt(newPxElev)||0;selPX.elev=parseInt(newPxElev)||0;document.getElementById('cMode').textContent='✓ '+selPX.tag+' elevation set to '+selPX.elev_mm+'mm';draw();}
    return;
  }
  if(selIT){
    var newItElev=prompt('Edit Elevation (mm) for '+(selIT.tag||selIT.id)+':',(selIT.elev||0));
    if(newItElev!==null){svU();selIT.elev=parseInt(newItElev)||0;document.getElementById('cMode').textContent='✓ Elevation set to '+selIT.elev+'mm';draw();}
    return;
  }
}if(e.key==='Enter'&&areaMode==='poly'&&areaPts.length>=3){finishArea();return;}
if(e.key==='Enter'&&zoneMode&&zonePts.length>=3){finishZone();return;}
// Enter key for Copy with Distance - typed distance input
if(e.key==='Enter'&&tool.t==='copyDistance'&&copyDistanceMode&&copyDistanceMode.baseX){
  var typedDist=prompt('Enter distance in mm:\n(Example: 1000 = 1m, 2500 = 2.5m, 3000 = 3m)');
  if(typedDist!==null&&typedDist!==''){
    var distMM=parseFloat(typedDist);
    if(!isNaN(distMM)&&distMM>0){
      handleCopyDistanceTypedDistance(distMM);
    }else{
      document.getElementById('cMode').textContent='⚠ Invalid distance - enter number in mm (e.g., 1000 for 1 meter)';
    }
  }
  return;
}
if(e.key==='Escape'){
// PRIORITY: Cancel M-Copy mode
if(_mCopyMode){stopMCopy();return;}
if(_grpCopyMode){stopGroupCopy();return;}
if(_mcopyActive){stopMCopy();return;}
// PRIORITY: Cancel circuit creation mode
if(_circuitSelectMode){cancelCircuitCreation();return;}
// PRIORITY: Cancel plumbing fitting placement
if(window._pendPlumbFit){window._pendPlumbFit=null;document.getElementById('cMode').textContent='Fitting placement cancelled';draw();return;}
// PRIORITY: Cancel fire source pick / manual size modes
if(window._fireSourcePickMode){window._fireSourcePickMode=false;document.getElementById('cMode').textContent='Fire source pick cancelled';draw();return;}
if(window._fireManualSizeMode){window._fireManualSizeMode=false;document.getElementById('cMode').textContent='Manual size adjust cancelled';draw();return;}
if(typeof _gasDrawMode!=='undefined'&&_gasDrawMode){cancelGasPipeDraw();draw();return;}
if(typeof _vesdaDrawMode!=='undefined'&&_vesdaDrawMode){cancelVesdaConduitDraw();draw();return;}
if(typeof _fasSelectionMode!=='undefined'&&_fasSelectionMode){_fasSelectionMode=false;_fasSelectedDevices=[];document.getElementById('cMode').textContent='FAS analysis cancelled';draw();return;}
// PRIORITY: Clear critical path highlighting
if(_highlightCriticalPath){
  _highlightCriticalPath=null;
  var btn=document.getElementById('btnCritPath');
  if(btn){btn.style.background='#9E9E9E';btn.textContent='⚡Path';}
  document.getElementById('cMode').textContent='Critical path cleared';
  draw();return;
}
// PRIORITY: Clear disconnected pipes view
if(_showDisconnectedPipes){
  _showDisconnectedPipes=false;
  var btn=document.getElementById('btnShowDisconnected');
  if(btn){btn.style.background='#9E9E9E';}
  document.getElementById('cMode').textContent='Disconnected pipes view cleared';
  draw();return;
}
// PRIORITY: Close any quick action menu first
hideQuickActions();
// PRIORITY: Exit copy with distance mode
if(tool.t==='copyDistance'){
  copyDistanceMode=null;
  tool={t:'sel',s:''};
  document.getElementById('cMode').textContent='Copy with Distance cancelled';
  draw();return;
}
// Close any annotation popup
document.getElementById('annotTextPop')?.remove();
document.getElementById('polarArrayPop')?.remove();
document.getElementById('polarArrayLVPop')?.remove();
// PRIORITY: Cancel placement tools
if(tool.t==='annotate'||tool.t==='del_annot'||tool.t==='moveNorth'||tool.t==='elec_socket'||tool.t==='elec_light'||tool.t==='elec_db'||tool.t==='elec_condfit'||tool.t==='lv_device'||tool.t==='elec_floorpanel'||tool.t==='elec_jb'||tool.t==='elec_raceway'||tool.t==='place_ups'||tool.t==='moveLVDevice'||tool.t==='moveElSocket'||tool.t==='moveDB'||tool.t==='revitCopy'||tool.t==='ceAddSocket'||tool.t==='ctray_junction'||tool.t==='trunk_junction'){
tool={t:'sel',s:''};
window._selElecSocket=null;window._ctxElecSocket=null;window._ctxElSock=null;
document.getElementById('cMode').textContent='Select \u2014 Click element to select';
draw();return;
}
// PRIORITY: Stop raceway/cable tray drawing first
if(rwDrawMode){cancelRacewayDraw();return;}
if(trunkDrawMode){cancelTrunkDraw();return;}
// PRIORITY: Stop duct/pipe drawing first
if(pendEndpoint||pendD||ductDrawActive){closeDuctBarFull();return;}
if(pendPipe||pipeDrawActive){closePipeBar();draw();return;}
if(editCmd){cancelCmd();return;}
// Cancel circuit socket edit mode
if(typeof _cktEditMode!=='undefined'&&_cktEditMode){_cktEditMode=null;draw();
document.getElementById('cMode').textContent='Circuit socket editing stopped';return;}
// Cancel move mode for sockets
if(tool.t==='revitCopy'){
var cnt=tool.copyCount||0;tool={t:'sel',s:''};
document.getElementById('cMode').textContent='\u{1F4CB} Copy complete \u2014 '+cnt+' copies placed';draw();return;
}
if(tool.t==='ceAddSocket'){
var addCnt=window._ceAddCount||0;
var ckt=EL_CIRCUITS.find(function(c){return c.id===tool.cktId;});
tool={t:'sel',s:''};
document.getElementById('cMode').textContent='\u2714 Added '+addCnt+' sockets to '+(ckt?.loopTag||'circuit');
draw();
// Re-open circuit editor
if(ckt){_showCircuitEditor(ckt,window._ceAddDbId||ckt.dbId);}
return;
}
if(tool.t==='moveDB'){
tool={t:'sel',s:''};window._selDB=null;
document.getElementById('cMode').textContent='Move DB cancelled';draw();return;
}
if(tool.t==='moveRWCT'){
tool={t:'sel',s:''};window._moveRWCT=null;
document.getElementById('cMode').textContent='Move cancelled';draw();return;
}
if(tool.t==='moveJBox'){
tool={t:'sel',s:''};window._moveJBox=null;
document.getElementById('cMode').textContent='Move JBox cancelled';draw();return;
}
if(tool.t==='moveElSocket'||tool.t==='copyElSocket'){
tool={t:'sel',s:''};document.getElementById('cMode').textContent='Select \u2014 Click element to select';draw();return;
}
if(window._zoomWindowMode){window._zoomWindowMode=false;window._zoomPt1=null;document.getElementById('cMode').textContent='Select \u2014 Zoom window cancelled';draw();return;}
if(measMode){measMode=false;measPts=[];tool={t:'sel',s:''};document.getElementById('cMode').textContent='Select \u2014 Measure off';draw();return;}
moveMode=false;moveStart=null;moveTargets=null;clsM(0);clsIT(0);clsLy(0);clsSc(0);clsTp(0);clsTxt(0);clsVav(0);measMode=false;measPts=[];
// If polygon has 3+ points and we're in arch draw mode, close it instead of cancelling
if(areaMode==='poly'&&areaPts.length>=3&&archDrawMode){finishArea();}else{areaMode=null;areaPts=[];}
zoneMode=false;zonePts=[];scMode=false;scPts=[];hideDuctCont();
// Clear selection
window._selElecSocket=null;window._ctxElecSocket=null;window._ctxElSock=null;
// ═══ CLEAR ALL SELECTIONS on ESC ═══
selEl=null;selIT=null;selTx=null;selArea=null;selZone=null;
selPP=null;selPV=null;selPX=null;selGT=null;selLS=null;selRS=null;selFA=null;selPD=null;
selDuctLabel=null;dragLabel=null;
// ★ Clear arch selections
window._selArchWall=null;window._selArchDoor=null;window._selArchWin=null;window._selArchStair=null;
if(typeof archCloseFinishPanel==='function')archCloseFinishPanel();
if(typeof archCloseDoorHWPanel==='function')archCloseDoorHWPanel();
// ★ Cancel any active arch draw mode
if(archDrawMode||archModifyMode){archDrawMode=null;archDrawPts=[];archModifyMode=null;archModifyStep=0;archModifyTarget=null;window._fcFreehandPts=null;window._fcFreehandActive=false;if(typeof archHideWallBar==='function')archHideWallBar();}
// Clear sprinkler multi-select and all multiSel
multiSel={ducts:[],items:[],texts:[],pipes:[],valves:[],fixtures:[],fittings:[],risers:[],flowArrows:[],pipeDrops:[],grease:[],lifting:[],vrfItems:[],archWalls:[],archDoors:[],archWindows:[],archStairs:[],archFalseceils:[],elSockets:[],lvDevices:[],raceways:[],ctrays:[],trunks:[],jboxes:[]};
selBox=null;selBoxStart=null;
// Reset tool to select mode if in placement
if(tool.t==='fixture'||tool.t==='valve'||tool.t==='fireValve'||tool.t==='paste'){
  tool={t:'sel',s:''};
}
// Cancel fire connect mode
if(typeof fireConnectMode!=='undefined'&&fireConnectMode){fireConnectMode=null;}
// Close any pending connect popup
var _scPop=document.getElementById('spkConnPopup');if(_scPop)_scPop.remove();
window._pendSpkConn=null;
// Clear sprinkler analysis overlay
window._spkHull=null;window._spkAnalysis=null;
var _scpEl=document.getElementById('spkCoveragePanel');if(_scpEl)_scpEl.remove();
document.getElementById('cMode').textContent='Select \u2014 Click element to select';
shP();draw();
}});
document.addEventListener('keyup',function(e){if(e.code==='Space'){spaceDown=false;cv.style.cursor='crosshair';}});
// TEXT MODAL
function openTxtM(){document.getElementById('txtVal').value='';document.getElementById('txtFont').value='Outfit';document.getElementById('txtSize').value='14';document.getElementById('txtColor').value='#1e293b';document.getElementById('txtStyle').value='normal';
// Reset box fields
var _bRadios=document.querySelectorAll('input[name="txtBox"]');_bRadios.forEach(function(r){r.checked=(r.value==='none');var lab=r.closest('label');if(lab){lab.style.border=r.checked?'2px solid #1565C0':'2px solid #ccc';lab.style.background=r.checked?'#E3F2FD':'#fff';}});
document.getElementById('txtBoxOpts').style.display='none';document.getElementById('txtBoxFill').value='#ffffff';document.getElementById('txtBoxBorder').value='#333333';document.getElementById('txtBoxBW').value='1.5';document.getElementById('txtBoxPad').value='8';document.getElementById('txtBoxRadius').value='8';document.getElementById('txtBoxOpacity').value='100';document.getElementById('txtBoxOpLbl').textContent='100';
var ldr=document.getElementById('txtLeader');if(ldr)ldr.checked=false;
document.getElementById('txtM').classList.add('act');document.getElementById('txtVal').focus();}
function _txtBoxPick(el,val){
el.closest('div').querySelectorAll('label').forEach(function(l){l.style.border='2px solid #ccc';l.style.background='#fff';});
el.style.border='2px solid #1565C0';el.style.background='#E3F2FD';
var opts=document.getElementById('txtBoxOpts');
opts.style.display=(val==='none')?'none':'block';
}
function clsTxt(ok){document.getElementById('txtM').classList.remove('act');if(ok&&pendTx){const txt=document.getElementById('txtVal').value.trim();if(!txt){pendTx=null;return;}svU();
var boxStyle=document.querySelector('input[name="txtBox"]:checked')?.value||'none';
var boxProps=boxStyle!=='none'?{style:boxStyle,fill:document.getElementById('txtBoxFill').value,border:document.getElementById('txtBoxBorder').value,bw:parseFloat(document.getElementById('txtBoxBW').value)||1.5,pad:parseInt(document.getElementById('txtBoxPad').value)||8,radius:parseInt(document.getElementById('txtBoxRadius').value)||8,opacity:parseInt(document.getElementById('txtBoxOpacity').value)||100}:null;
var hasLeader=document.getElementById('txtLeader')?.checked;
var anchorData=null;
if(hasLeader&&pendTx&&!pendTx.editId){anchorData={x:pendTx.x,y:pendTx.y};} // anchor at click point, text offset
if(pendTx.editId){const t=TX.find(x=>x.id===pendTx.editId);if(t){t.text=txt;t.font=document.getElementById('txtFont').value;t.size=parseInt(document.getElementById('txtSize').value)||14;t.color=document.getElementById('txtColor').value;t.style=document.getElementById('txtStyle').value;t.box=boxProps;if(hasLeader&&!t.anchor){t.anchor={x:t.x-60,y:t.y+30};}else if(!hasLeader){t.anchor=null;}}}else{
var txtX=pendTx.x,txtY=pendTx.y;
if(anchorData){txtX=pendTx.x+60;txtY=pendTx.y-30;} // offset text from anchor
TX.push({id:Date.now(),tag:'TXT-'+String(txCtr++).padStart(2,'0'),x:txtX,y:txtY,text:txt,font:document.getElementById('txtFont').value,size:parseInt(document.getElementById('txtSize').value)||14,color:document.getElementById('txtColor').value,style:document.getElementById('txtStyle').value,box:boxProps||{style:'rounded',fill:'#ffffff',border:'#333333',bw:1.5,pad:8,radius:8,opacity:100},anchor:anchorData});}draw();}pendTx=null;tool={t:'sel',s:''};document.getElementById('cMode').textContent='Select — Click duct/label/item';draw();}
// VAV MODAL
function openVavM(){if(!pendIT)return;const isOval=(pendIT.tp==='vav_oval');document.getElementById('vavMType').textContent=isOval?'Flat Oval PID':'Rectangular PID';const db=isOval?VAV_OVAL:VAV_RECT;document.getElementById('vavModel').innerHTML=db.map(v=>'<option value="'+v.model+'">'+v.model+' ('+v.cfmMin+'-'+v.cfmMax+' CFM)</option>').join('');document.getElementById('vavCfm').value='';updateVavInfo();document.getElementById('vavM').classList.add('act');}
function updateVavInfo(){const isOval=(pendIT?.tp==='vav_oval');const db=isOval?VAV_OVAL:VAV_RECT;const model=document.getElementById('vavModel').value;const v=db.find(x=>x.model===model);if(!v)return;let html='<b>'+v.model+'</b> | CFM: '+v.cfmMin+'-'+v.cfmMax+'<br>';if(isOval){html+='W:'+v.W+' × H:'+v.H+' × L:'+v.L+'mm<br>';html+='<b>Inlet:</b> '+v.W+'×'+v.H+' (oval) | <b>Outlet:</b> '+v.W+'×'+v.H+' (oval)';}else{html+='L:'+v.L+' W:'+v.W+' H:'+v.H+'mm<br>';html+='<b>Inlet:</b> '+v.X+'×'+v.Y+' | <b>Outlet:</b> '+v.W+'×'+v.H+'<br>';html+='<i>Connect duct: Inlet='+v.X+'×'+v.Y+', Outlet='+v.W+'×'+v.H+'</i>';}document.getElementById('vavInfo').innerHTML=html;}
function clsVav(ok){document.getElementById('vavM').classList.remove('act');if(ok&&pendIT){const isOval=(pendIT.tp==='vav_oval');const db=isOval?VAV_OVAL:VAV_RECT;const model=document.getElementById('vavModel').value;const cfm=parseInt(document.getElementById('vavCfm').value)||0;const v=db.find(x=>x.model===model);if(!v){pendIT=null;return;}svU();const def=ITEM_DEFS[pendIT.tp];// Auto-connect VAV to nearest duct
const nearD=fDA(pendIT.x,pendIT.y);
let vavCol='#6A1B9A';
if(nearD){vavCol=COL[nearD.type]||'#6A1B9A';}
IT.push({id:Date.now(),tp:pendIT.tp,cat:'vav',elev:pendIT.elev||3000,lb:v.model+(isOval?' Oval':' Rect'),tag:'VAV-'+String(iCtr++).padStart(2,'0'),x:pendIT.x,y:pendIT.y,w:isOval?v.W:v.L,h:isOval?v.H:v.H,conn:isOval?v.W:v.X,cfm,col:vavCol,_vav:v,_isOval:isOval,_inW:isOval?v.W:v.X,_inH:isOval?v.H:v.Y,_outW:isOval?v.W:v.W,_outH:isOval?v.H:v.H,_L:v.L,_parentDuct:nearD?nearD.tag:''});uSt();uSch();draw();}
// Reset to Select after placing VAV
pendIT=null;tool={t:'sel',s:''};document.querySelectorAll('.tb').forEach(b=>b.classList.remove('act'));document.getElementById('cMode').textContent='Select — Click duct/label/item';draw();}
// DUCT MODAL — branch rule
function togMShape(){const sh=document.getElementById('mSh').value;document.getElementById('mRectG').style.display=sh==='Round'?'none':'block';document.getElementById('mRectG2').style.display=sh==='Round'?'none':'block';document.getElementById('mRndG').style.display=sh==='Round'?'block':'none';}
// Note: Oval uses W×H fields same as Rectangular in the duct modal
function openM(){if(!pendD)return;document.getElementById('mTag').textContent=pendD.tag+' ('+pendD.type.toUpperCase()+')';document.getElementById('mCF').value=pendD.cfm||'';const prev=pendD._connFrom;if(prev){document.getElementById('mW').value=prev.w||400;document.getElementById('mH').value=prev.h||200;document.getElementById('mDia').value=prev.dia||300;document.getElementById('mSh').value=prev.shape||'Rectangular';}else{document.getElementById('mW').value=pendD.width||400;document.getElementById('mH').value=pendD.height||200;document.getElementById('mDia').value=pendD.dia||300;document.getElementById('mSh').value=pendD.shape||'Rectangular';}togMShape();document.getElementById('mCalcR').style.display='none';const bi=document.getElementById('branchInfo');if(prev){bi.innerHTML='🔗 Connected: <b>'+dSzStr(prev)+'</b> — Same size (change for taper)';bi.style.display='block';}else{bi.style.display='none';document.getElementById('mH').removeAttribute('max');}document.getElementById('szM').classList.add('act');document.getElementById('mCF').focus();}
function mCalcD(){const cfm=parseInt(document.getElementById('mCF').value)||0,sh=document.getElementById('mSh').value;if(!cfm)return;const mv=VLM[pendD?.type]||10,fl=cfm*0.000472;if(sh==='Round'){const dia=Math.max(Math.ceil(Math.sqrt(4*fl/(mv*Math.PI))*1000/25)*25,100);document.getElementById('mDia').value=dia;document.getElementById('mCalcR').innerHTML='<b>Ø'+dia+'</b> Vel:'+(fl/(Math.PI*(dia/1000)**2/4)).toFixed(2)+'m/s';}else if(sh==='Oval'){var oh=parseInt(document.getElementById('mH').value)||200;var bestOv=null,bestVel=999;for(var oi=0;oi<FLAT_OVAL_SIZES.length;oi++){var os=FLAT_OVAL_SIZES[oi];if(os.h!==oh)continue;var oa=(os.w-os.h)*(os.h/1000)*(1/1000)+Math.PI*Math.pow(os.h/1000,2)/4;var ov=oa>0?fl/oa:999;if(ov<=mv&&(!bestOv||os.w<bestOv.w)){bestOv=os;bestVel=ov;}}if(bestOv){document.getElementById('mW').value=bestOv.w;document.getElementById('mCalcR').innerHTML='<b>OV '+bestOv.w+'×'+bestOv.h+'</b> Vel:'+bestVel.toFixed(2)+'m/s';}else{document.getElementById('mCalcR').innerHTML='No oval size found for H='+oh+'. Try different height.';}
}else{const h=parseInt(document.getElementById('mH').value)||200;const w=Math.max(Math.ceil((fl/mv/(h/1000))*1000/50)*50,150);document.getElementById('mW').value=w;document.getElementById('mCalcR').innerHTML='<b>'+w+'×'+h+'</b> Vel:'+(fl/((w/1000)*(h/1000))).toFixed(2)+'m/s';}document.getElementById('mCalcR').style.display='block';}
function clsM(ok){document.getElementById('szM').classList.remove('act');if(ok&&pendD){pendD.cfm=parseInt(document.getElementById('mCF').value)||0;pendD.shape=document.getElementById('mSh').value;if(pendD._connFrom&&pendD.shape!=='Round'){const maxH=Math.max((pendD._connFrom.h||pendD._connFrom.dia||200)-50,100);if((parseInt(document.getElementById('mH').value)||200)>maxH)document.getElementById('mH').value=maxH;}if(pendD.shape==='Round'){pendD.dia=parseInt(document.getElementById('mDia').value)||300;pendD.width=pendD.dia;pendD.height=pendD.dia;}else{pendD.width=parseInt(document.getElementById('mW').value)||400;pendD.height=parseInt(document.getElementById('mH').value)||200;pendD.dia=0;}
// Check if this is a double-click connect (start==end means no drag yet)
if(pendD.start.x===pendD.end.x&&pendD.start.y===pendD.end.y){
pendEndpoint=pendD;
const csz3=dSzStr(pendD);
document.getElementById('cMode').textContent='\u27A1 '+pendD.type+' ('+csz3+') — Click to place, ESC to stop';
draw();return;}
// Normal duct (drawn by drag)
svU();rcD(pendD);D.push(pendD);lastDuctEnd={x:pendD.end.x,y:pendD.end.y};lastDuctSize={w:pendD.width,h:pendD.height,shape:pendD.shape,dia:pendD.dia,elev:pendD.elev||3000};if(pendD._connFrom){const prev=pendD._connFrom;const sc=(prev.shape==='Round'&&pendD.shape==='Round')?(prev.dia!==pendD.dia):((prev.w!==pendD.width)||(prev.h!==pendD.height));if(sc){pendTaper={duct:pendD,prevW:prev.w,prevH:prev.h,prevDia:prev.dia,prevShape:prev.shape};openTaper();}}delete pendD._connFrom;uSt();uSch();
// AUTO-CONTINUE: Read size from toolbar
const placedD=pendD;
contDuct=placedD;
const nxtSz2=ductDrawActive?getDuctBarSize():{w:placedD.width,h:placedD.height,dia:placedD.dia,shape:placedD.shape};
// ═══ INLINE ELEVATION CHANGE: Auto-detect duct elevation change at junction ═══
var _newDuctElev=parseInt(document.getElementById('dbElev').value)||3000;
var _prevDuctElev=placedD.elev||3000;
if(Math.abs(_newDuctElev-_prevDuctElev)>=50){
  var _dSzLbl=dSzStr2(nxtSz2.shape,nxtSz2.w,nxtSz2.h,nxtSz2.dia);
  addElevMarker(placedD.end.x,placedD.end.y,_prevDuctElev,_newDuctElev,'duct',
    COL[placedD.type]||'#1565C0',placedD.tag||'',_dSzLbl);
  // Add vertical bend fitting
  var _dvAng=Math.atan2(placedD.end.y-placedD.start.y,placedD.end.x-placedD.start.x);
  IT.push({id:Date.now()+Math.random()*500,tp:'elbow',cat:'fit',elev:_newDuctElev,
    lb:'V-Bend 90\u00B0',tag:'FT-'+String(iCtr++).padStart(2,'0'),
    x:placedD.end.x,y:placedD.end.y,w:nxtSz2.w||300,h:nxtSz2.h||200,conn:0,cfm:placedD.cfm||0,
    col:COL[placedD.type]||'#1565C0',_angle:_dvAng,_vertBend:true,
    _fromElev:_prevDuctElev,_toElev:_newDuctElev});
}
pendD={id:Date.now()+1,type:placedD.type,tag:gTag(placedD.type),
start:{x:placedD.end.x,y:placedD.end.y},end:{x:placedD.end.x,y:placedD.end.y},
cfm:placedD.cfm,width:nxtSz2.w,height:nxtSz2.h,dia:nxtSz2.dia,connSize:0,
material:placedD.material,insulation:placedD.insulation,insulPos:placedD.insulPos,
shape:nxtSz2.shape,segment:'Straight',elev:_newDuctElev,
_connFrom:{w:placedD.width,h:placedD.height,shape:placedD.shape,dia:placedD.dia}};
pendEndpoint=pendD;
const csz5=dSzStr2(nxtSz2.shape,nxtSz2.w,nxtSz2.h,nxtSz2.dia);
document.getElementById('cMode').textContent='\u27A1 '+placedD.type+' ('+csz5+') \u2014 Click next, ESC stop';
draw();return;}pendD=null;draw();}
function openTaper(){if(!pendTaper)return;document.getElementById('tpOld').textContent=dSzStr2(pendTaper.prevShape,pendTaper.prevW,pendTaper.prevH,pendTaper.prevDia);document.getElementById('tpNew').textContent=dSzStr(pendTaper.duct);document.getElementById('tpM').classList.add('act');}
function clsTp(ok){document.getElementById('tpM').classList.remove('act');if(ok&&pendTaper){const d=pendTaper.duct,tLen=parseInt(document.getElementById('tpLen').value)||300,dx=d.end.x-d.start.x,dy=d.end.y-d.start.y,len=Math.sqrt(dx*dx+dy*dy);if(len>1){const ux=dx/len,uy=dy/len,tPx=mm2px(tLen);IT.push({id:Date.now(),tp:'trans',cat:'fit',elev:placedEP?placedEP.elev||3000:3000,lb:'Taper',tag:'TP-'+String(iCtr++).padStart(2,'0'),x:d.start.x+ux*tPx/2,y:d.start.y+uy*tPx/2,w:Math.max(pendTaper.prevW,d.width),h:Math.max(pendTaper.prevH,d.height),conn:0,cfm:d.cfm||0,col:COL[d.type]||col||'#FF5722',_taper:true,_oldW:pendTaper.prevW,_oldH:pendTaper.prevH,_newW:d.width,_newH:d.height,_oldDia:pendTaper.prevDia,_newDia:d.dia,_prevShape:pendTaper.prevShape,_newShape:d.shape,_angle:Math.atan2(dy,dx),_len:tPx});}uSch();draw();}pendTaper=null;}
// V9.25: ASHRAE Fitting Classification — endpoint vs body snap
function _isEndpointFitting(tp){
  // Endpoint fittings connect at duct START or END
  if(!tp)return false;
  if(tp.startsWith('elb_'))return true;    // ASHRAE Elbows (SD1-1, CD3-1, etc.)
  if(tp.startsWith('trans_'))return true;   // ASHRAE Transitions (SD4-1, CD4-3, etc.)
  if(tp.startsWith('cap_'))return true;     // ASHRAE End caps (SD7-2, CD7-1)
  if(tp==='elbow90'||tp==='elbow45')return true;  // Generic elbows (fit cat)
  if(tp==='trans'||tp==='reducer')return true;     // Generic transition/reducer
  if(tp.startsWith('flex_'))return true;    // Flex ducts (connect at duct end)
  if(tp.startsWith('offset_'))return true;  // Offsets connect endpoint-to-endpoint
  return false;
  // Everything else (tap_*, tee_*, wye, dampers) = body/inline fitting
}
function _isBodyFitting(tp){
  if(!tp)return false;
  if(tp.startsWith('tap_'))return true;    // Taps
  if(tp.startsWith('tee_'))return true;    // Tees
  if(tp==='wye')return true;               // Wye
  return false;
}
function _isInlineFitting(tp){
  // Inline dampers sit on duct centerline between start/end
  if(!tp)return false;
  if(tp.startsWith('vcd'))return true;     // Volume Control Dampers
  if(tp.startsWith('fd'))return true;      // Fire Dampers
  if(tp.startsWith('fsd'))return true;     // Fire/Smoke Dampers
  if(tp.startsWith('sd')&&tp!=='sq_diff'&&tp!=='side_blow'&&tp!=='slot'&&tp!=='swirl')return true; // Smoke Dampers
  if(tp.startsWith('bd'))return true;      // Backdraft Dampers
  if(tp==='nrv')return true;               // Non-Return Valve
  return false;
}
function openIT(){if(!pendIT)return;const def=ITEM_DEFS[pendIT.tp];if(!def){pendIT=null;return;}
// Auto-fit damper: find nearest duct and use its size (wider search radius)
if(preItemSz&&preItemSz.autoFit){const nd=fDA(pendIT.x,pendIT.y,40);if(nd){preItemSz.w=nd.width;preItemSz.h=nd.height;preItemSz.dia=nd.shape==='Round'?nd.dia:0;pendIT._nearDuct=nd;}else{preItemSz.w=def.dW||400;preItemSz.h=def.dH||200;}}
// Even without auto-fit, try to snap to duct for fit/damper items — V9.25: wider search
if(!pendIT._nearDuct&&(def.cat==='fit'||def.cat==='term'||def.cat==='flex')){var snapD=fDA(pendIT.x,pendIT.y,40);if(snapD)pendIT._nearDuct=snapD;}
// V9.25: AUTO-CONNECT — pick up snap data from click handler for ALL duct fittings
if(def.cat==='ashrae'||def.cat==='fit'||def.cat==='term'||def.cat==='flex'){
  if(window._ashEndpointSnap){
    var _epSnap=window._ashEndpointSnap;
    pendIT._nearDuct=_epSnap.duct;
    pendIT._snapEnd=_epSnap.end;
    pendIT._snapAngle=_epSnap.angle;
    pendIT._snapType='endpoint';
    if(!preItemSz){preItemSz={w:_epSnap.duct.width||400,h:_epSnap.duct.height||200,dia:_epSnap.duct.dia||0,conn:_epSnap.duct.dia||0};}
    else{preItemSz.w=_epSnap.duct.width||preItemSz.w;preItemSz.h=_epSnap.duct.height||preItemSz.h;}
    console.log('V9.25 openIT: EP snap → '+_epSnap.duct.tag+' '+_epSnap.end+' size='+(_epSnap.duct.width||'?')+'×'+(_epSnap.duct.height||'?'));
    window._ashEndpointSnap=null;
  }else if(window._ashBodySnap){
    var _bdSnap=window._ashBodySnap;
    pendIT._nearDuct=_bdSnap.duct;
    pendIT._snapAngle=_bdSnap.angle;
    pendIT._snapType='body';
    if(!preItemSz){preItemSz={w:_bdSnap.duct.width||400,h:_bdSnap.duct.height||200,dia:_bdSnap.duct.dia||0,conn:Math.max((_bdSnap.duct.height||200)-50,100)};}
    else{preItemSz.w=_bdSnap.duct.width||preItemSz.w;preItemSz.h=_bdSnap.duct.height||preItemSz.h;}
    console.log('V9.25 openIT: Body snap → '+_bdSnap.duct.tag+' size='+(_bdSnap.duct.width||'?')+'×'+(_bdSnap.duct.height||'?'));
    window._ashBodySnap=null;
  }else{
    // Fallback: try fDA for any ASHRAE fitting — V9.25: wider search (50px)
    var _ashSnap=fDA(pendIT.x,pendIT.y,50);
    if(_ashSnap){pendIT._nearDuct=_ashSnap;if(!preItemSz)preItemSz={w:_ashSnap.width||400,h:_ashSnap.height||200,dia:_ashSnap.dia||0};}
  }
}
const pw=preItemSz?preItemSz.w:(def.dW||300);const ph=preItemSz?preItemSz.h:(def.dH||300);const pc=preItemSz?(preItemSz.conn||preItemSz.dia||def.dC||200):(def.dC||200);
document.getElementById('itMH').textContent='📏 '+def.lb;document.getElementById('itTp').value=def.lb;const isFlex=(pendIT.tp==='flex_rnd');
const isLinear=(pendIT.tp.startsWith('slot_')||pendIT.tp==='slot'||pendIT.tp==='lin_bar'||pendIT.tp.startsWith('lin_bar_'));
document.getElementById('itW').parentElement.querySelector('label').textContent=isFlex?'Diameter(mm)':(isLinear?'Length(mm)':'Main W(mm)');
document.getElementById('itH').parentElement.querySelector('label').textContent=isLinear?'Height(mm)':'Main H(mm)';
document.getElementById('itH').parentElement.style.display=isFlex?'none':'block';
if(isLinear){document.getElementById('itW').value=pw||1200;document.getElementById('itH').value=ph||(pendIT.tp.includes('150')?150:pendIT.tp.includes('200')?200:100);}// Pre-fill CFM from terminal database defaults
var _defCfm=0;
if(def&&def.cat==='term'&&pendIT&&pendIT.tp){
  var _szStr=(preItemSz?(preItemSz.dia?'Ø'+preItemSz.dia:preItemSz.w+'×'+preItemSz.h):'');
  _defCfm=getDefaultTerminalCfm(pendIT.tp,_szStr);
}
document.getElementById('itCF').value=_defCfm||'';document.getElementById('itW').value=pw;document.getElementById('itH').value=ph;document.getElementById('itConn').value=pc;document.getElementById('itQ').value=1;const bi=document.getElementById('itBrInfo');if(def.cat==='ashrae'){bi.innerHTML='⊥ <b>ASHRAE '+def.ashrae+'</b> — Branch=Main H−50mm';bi.style.display='block';}else if(def.cat==='flex'){bi.innerHTML='〰 Flex duct — connectors each end';bi.style.display='block';}else if(preItemSz&&preItemSz.autoFit){bi.innerHTML='🔧 <b>Auto-fit</b> — Sized to match nearest duct';bi.style.display='block';}else bi.style.display='none';preItemSz=null;document.getElementById('itM').classList.add('act');}
function clsIT(ok){document.getElementById('itM').classList.remove('act');if(ok&&pendIT){const def=ITEM_DEFS[pendIT.tp];const q=parseInt(document.getElementById('itQ').value)||1,w=parseInt(document.getElementById('itW').value)||300,h=parseInt(document.getElementById('itH').value)||300,conn=parseInt(document.getElementById('itConn').value)||0,cfm=parseInt(document.getElementById('itCF').value)||0;let brH=conn;if(def.cat==='ashrae')brH=Math.max(h-50,100);const isFxR=(pendIT.tp==='flex_rnd');
// Auto-connect: find nearest duct to snap fitting size — V9.25: wider search (50px)
const nearD=pendIT._nearDuct||fDA(pendIT.x,pendIT.y,50);let aw=w,ah=h,aconn=conn;
// V9.25: Unified auto-snap for ALL duct-related fittings
var snapAngle=0;
var _hasDuctCat=(def.cat==='fit'||def.cat==='ashrae'||def.cat==='term'||def.cat==='flex');
if(nearD&&_hasDuctCat){
  aw=nearD.width||w;ah=nearD.height||h;aconn=nearD.shape==='Round'?(nearD.dia||conn):conn;
  if(def.cat==='ashrae')brH=Math.max(ah-50,100);
  var ddx2=nearD.end.x-nearD.start.x,ddy2=nearD.end.y-nearD.start.y;
  var dLen2=Math.sqrt(ddx2*ddx2+ddy2*ddy2);
  var mainAng2=Math.atan2(ddy2,ddx2);
  snapAngle=mainAng2;
  // Determine connection mode
  var _fitIsEP=_isEndpointFitting(pendIT.tp);
  var _fitIsTerminal=(def.cat==='term');
  var _fitIsFlex=(def.cat==='flex');
  var _fitIsInline=(def.cat==='fit'&&!pendIT.tp.startsWith('elbow')&&!pendIT.tp.startsWith('trans'));
  var _fitIsFitEP=(def.cat==='fit'&&(pendIT.tp.startsWith('elbow')||pendIT.tp.startsWith('trans')));
  
  if(_fitIsEP||_fitIsTerminal||_fitIsFlex||_fitIsFitEP){
    // ENDPOINT FITTING: Snap to nearest duct START or END
    var dToS=Math.sqrt((pendIT.x-nearD.start.x)**2+(pendIT.y-nearD.start.y)**2);
    var dToE=Math.sqrt((pendIT.x-nearD.end.x)**2+(pendIT.y-nearD.end.y)**2);
    var _useEnd=(pendIT._snapEnd==='start')?'start':((pendIT._snapEnd==='end')?'end':(dToE<dToS?'end':'start'));
    if(_useEnd==='end'){
      pendIT.x=nearD.end.x;pendIT.y=nearD.end.y;
      snapAngle=mainAng2;
    }else{
      pendIT.x=nearD.start.x;pendIT.y=nearD.start.y;
      snapAngle=mainAng2+Math.PI;
    }
    pendIT._connDuct=nearD.tag;pendIT._connEnd=_useEnd;
    // Terminal devices: set conn size from duct
    if(_fitIsTerminal){aconn=nearD.shape==='Round'?(nearD.dia||conn):(Math.min(nearD.width,nearD.height)||conn);}
    console.log('V9.25: '+def.cat+' endpoint fitting '+def.lb+' → '+nearD.tag+' '+_useEnd);
  }else if(_fitIsInline){
    // INLINE DAMPER: Snap to nearest point on duct centerline
    if(dLen2>1){
      var ux2=ddx2/dLen2,uy2=ddy2/dLen2;
      var apx2=pendIT.x-nearD.start.x,apy2=pendIT.y-nearD.start.y;
      var proj2=Math.max(0,Math.min(dLen2,apx2*ux2+apy2*uy2));
      pendIT.x=nearD.start.x+ux2*proj2;
      pendIT.y=nearD.start.y+uy2*proj2;
    }
    pendIT._connDuct=nearD.tag;pendIT._connBody=true;
    console.log('V9.25: inline damper '+def.lb+' → '+nearD.tag+' body');
  }else{
    // BODY FITTING (tap/tee/wye): Snap to nearest point on duct body centerline (away from ends)
    if(dLen2>1){
      var ux2=ddx2/dLen2,uy2=ddy2/dLen2;
      var apx2=pendIT.x-nearD.start.x,apy2=pendIT.y-nearD.start.y;
      var proj2=Math.max(mm2px(50),Math.min(dLen2-mm2px(50),apx2*ux2+apy2*uy2));
      pendIT.x=nearD.start.x+ux2*proj2;
      pendIT.y=nearD.start.y+uy2*proj2;
    }
    pendIT._connDuct=nearD.tag;pendIT._connBody=true;
    if(pendIT.tp.startsWith('tee_')||pendIT.tp==='wye'){brH=Math.max(ah-50,100);}
    console.log('V9.25: body fitting '+def.lb+' → '+nearD.tag+' body');
  }
  // Use stored snap angle if available from click handler
  if(pendIT._snapAngle!==undefined)snapAngle=pendIT._snapAngle;
}
svU();
// Default damper depths by type
const dmpDepths={'vcd_obd':150,'vcd_pbd':150,'vcd_iris':150,'vcd_butterfly':150,'vcd':150,
'fd_rect':550,'fd_round':550,'fsd_rect':550,'fd':550,'fsd':550,
'sd_rect':300,'sd_round':300,'sd':300,
'bd_rect':150,'bd_round':150,'bd':150,'nrv':150};
const defDepth=dmpDepths[pendIT.tp]||0;
for(let i=0;i<q;i++){var _connSz=isFxR?aw:((_isBodyFitting(pendIT.tp)||def.cat==='ashrae')?brH:aconn);var _itObj={id:Date.now()+i,tp:pendIT.tp,cat:def.cat,elev:pendIT.elev||3000,lb:def.lb,tag:def.px+'-'+String(iCtr++).padStart(2,'0'),x:pendIT.x+i*mm2px(aw+100),y:pendIT.y,w:defDepth>0?defDepth:(isFxR?aw:aw),h:isFxR?aw:ah,conn:_connSz,cfm,col:nearD?COL[nearD.type]||def.col:def.col,_brH:brH,_ashrae:def.ashrae||'',_parentDuct:nearD?nearD.tag:'',_depth:defDepth,_angle:snapAngle};
// V9.25: Store connection metadata for ALL auto-connected fittings
if(pendIT._connDuct){_itObj._connDuct=pendIT._connDuct;_itObj._connEnd=pendIT._connEnd||'';_itObj._connBody=!!pendIT._connBody;_itObj._autoConnected=true;}
if(def._Co)_itObj._Co=def._Co;if(def._Cb)_itObj._Cb=def._Cb;if(def._type)_itObj._type=def._type;if(def._note)_itObj._note=def._note;
IT.push(_itObj);}uSt();uSch();}pendIT=null;tool={t:'sel',s:''};document.querySelectorAll('.tb').forEach(b=>b.classList.remove('act'));document.getElementById('cMode').textContent='Select — Click duct/label/item';draw();}
// CALCS
function rcD(d){const dx=d.end.x-d.start.x,dy=d.end.y-d.start.y;d.length=px2m(Math.sqrt(dx*dx+dy*dy)).toFixed(2);if(d.shape==='Round'&&d.dia>0){const r=d.dia/1000;d.perimeter=Math.round(Math.PI*d.dia);d.area=(Math.PI*r*r/4).toFixed(4);d.eqDia=d.dia+'';d.width=d.dia;d.height=d.dia;}else if(d.shape==='Oval'){var ow=d.width||600,oh=d.height||200;var flatLen=ow-oh;if(flatLen<0)flatLen=0;d.perimeter=Math.round(2*flatLen+Math.PI*oh);var areaM2=(flatLen*(oh/1000)+(Math.PI*Math.pow(oh/1000,2)/4));d.area=areaM2.toFixed(4);d.eqDia=Math.round(4*areaM2*1000000/(d.perimeter))+'';d.dia=0;}else{d.perimeter=2*(d.width+d.height);d.area=((d.width/1000)*(d.height/1000)).toFixed(4);d.eqDia=(1.3*Math.pow(d.width*d.height,0.625)/Math.pow(d.width+d.height,0.25)).toFixed(0);}d.surfArea=((d.perimeter/1000)*parseFloat(d.length)).toFixed(3);const am=parseFloat(d.area);d.vel=(d.cfm>0&&am>0)?((d.cfm*0.000472)/am).toFixed(2):'0';const mt=matDB[d.material];d.gauge=mt?gGauge(d.perimeter,d.material):'-';d.weight=mt?(parseFloat(d.surfArea)*mt.w).toFixed(1):'0';const ins=insDB[d.insulation];if(ins&&ins.t>0){const t2=ins.t/1000;if(d.shape==='Round'){d.insA=(Math.PI*(d.dia/1000+2*t2)*parseFloat(d.length)).toFixed(3);}else if(d.shape==='Oval'){var fl2=(d.width-d.height)/1000;if(fl2<0)fl2=0;d.insA=(2*fl2+Math.PI*(d.height/1000+2*t2)+4*t2*fl2>0?1:0)*parseFloat(d.length);d.insA=((2*(fl2+2*t2)+Math.PI*(d.height/1000+2*t2))*parseFloat(d.length)).toFixed(3);}else{d.insA=(2*((d.width/1000+2*t2)+(d.height/1000+2*t2))*parseFloat(d.length)).toFixed(3);}}else d.insA='0';}
function gGauge(p,m){if(m.startsWith('GI')||m.startsWith('MS')){if(p<=1200)return'24G';if(p<=2000)return'22G';if(p<=3000)return'20G';return'16G';}return'-';}


// AHU System Management
function addAhuSystem(){
var name=prompt('Enter AHU System Name (e.g. AHU-SA-4, CSU-3, FAHU-2):');
if(!name||!name.trim())return;
name=name.trim().toUpperCase();
var sel=document.getElementById('dbAhuSys');
// Check if already exists
for(var i=0;i<sel.options.length;i++){if(sel.options[i].value===name)return alert('System already exists');}
var opt=document.createElement('option');
opt.value=name;opt.text=name;
sel.appendChild(opt);
sel.value=name;
alert('✅ AHU System "'+name+'" added');
}

// AHU SYSTEM DATABASE - standard connector sizes
var AHU_CONN_DB={
// Connector neck sizes for air terminals (mm)
sq_diffuser:{neck:[150,200,250,300,350,400],conn:'round'},
rect_diffuser:{neck:['250×150','350×150','500×150'],conn:'rect'},
round_diffuser:{neck:[150,200,250,300,400],conn:'round'},
perf_diffuser:{neck:[200,300,400],conn:'round'},
swirl_diffuser:{neck:[200,250,300,400],conn:'round'},
slot_diffuser:{neck:['150×50','200×100','250×100','250×150'],conn:'rect'},
linear_bar:{neck:null,conn:'direct'},
egg_crate:{neck:null,conn:'direct'},
dd_grille:{neck:null,conn:'direct'},
jet_nozzle:{neck:[80,100,125,150,200],conn:'round'},
drum_louver:{neck:[125,150,200,250],conn:'round'},
// VAV connector sizes
vav_6:{inlet:150,outlet:150,branch:100},
vav_8:{inlet:200,outlet:200,branch:150},
vav_10:{inlet:250,outlet:250,branch:150},
vav_12:{inlet:300,outlet:300,branch:200},
vav_14:{inlet:350,outlet:350,branch:250},
vav_16:{inlet:400,outlet:400,branch:300}
};

// TRANSITION PIECE DATABASE
var TRANS_DB={
rect_to_round:{name:'Rect → Round',sym:'◇',K:0.15,sp_loss:5,desc:'Rectangular to Round Transition'},
round_to_rect:{name:'Round → Rect',sym:'◆',K:0.20,sp_loss:7,desc:'Round to Rectangular Transition'},
rect_to_oval:{name:'Rect → Oval',sym:'⬮',K:0.12,sp_loss:4,desc:'Rectangular to Oval Transition'},
oval_to_rect:{name:'Oval → Rect',sym:'⬯',K:0.12,sp_loss:4,desc:'Oval to Rectangular Transition'},
reducer:{name:'Reducer',sym:'▷',K:0.05,sp_loss:2,desc:'Size Reduction (Taper)'},
expander:{name:'Expander',sym:'◁',K:0.30,sp_loss:8,desc:'Size Expansion'},
offset:{name:'Offset',sym:'⌇',K:0.40,sp_loss:10,desc:'Offset/S-Bend'},
eccentric_reducer:{name:'Eccentric Reducer',sym:'▸',K:0.08,sp_loss:3,desc:'Flat-bottom reducer'}
};

// Detect transition between two connected ducts and return type
function detectTransition(d1,d2){
if(!d1||!d2)return null;
var s1=d1.shape||'Rectangular',s2=d2.shape||'Rectangular';
var w1=d1.width||d1.dia||300,h1=d1.height||d1.dia||200;
var w2=d2.width||d2.dia||300,h2=d2.height||d2.dia||200;
// Shape change
if(s1==='Rectangular'&&s2==='Round')return{type:'rect_to_round',from:w1+'×'+h1,to:'Ø'+d2.dia};
if(s1==='Round'&&s2==='Rectangular')return{type:'round_to_rect',from:'Ø'+d1.dia,to:w2+'×'+h2};
// Size change (same shape)
if(s1===s2){
var a1=s1==='Round'?Math.PI*(d1.dia/2)*(d1.dia/2):w1*h1;
var a2=s2==='Round'?Math.PI*(d2.dia/2)*(d2.dia/2):w2*h2;
if(a1>a2*1.05)return{type:'reducer',from:s1==='Round'?'Ø'+d1.dia:w1+'×'+h1,to:s2==='Round'?'Ø'+d2.dia:w2+'×'+h2};
if(a2>a1*1.05)return{type:'expander',from:s1==='Round'?'Ø'+d1.dia:w1+'×'+h1,to:s2==='Round'?'Ø'+d2.dia:w2+'×'+h2};
}
return null;
}

// Draw transition symbol at connection point  
function drawTransitionSymbol(x,y,trans,col){
if(!trans)return;
var td=TRANS_DB[trans.type];
if(!td)return;
var r=8/zm;
cx.save();cx.translate(x,y);
// Background circle
cx.fillStyle='rgba(255,255,255,0.9)';cx.beginPath();cx.arc(0,0,r+2/zm,0,Math.PI*2);cx.fill();
cx.strokeStyle=col;cx.lineWidth=lwMed();cx.beginPath();cx.arc(0,0,r,0,Math.PI*2);cx.stroke();
// Symbol
cx.fillStyle=col;cx.font='bold '+fsPx(8)+'px JetBrains Mono';
cx.textAlign='center';cx.textBaseline='middle';
cx.fillText(td.sym,0,0);
// Label below
if(getMepShow('fitting')){
cx.font=fsPx(3)+'px JetBrains Mono';cx.fillStyle='#333';
cx.textBaseline='top';cx.textAlign='center';
cx.fillText(trans.from+' → '+trans.to,0,r+2/zm);
}
cx.restore();
}

// Calculate connector/transition pressure losses
function calcConnectorLosses(d){
var extraSP=0;
// Check if air terminal is connected at end
IT.forEach(function(it){
if(!it.cfm||it.cfm<=0)return;
var dist=Math.sqrt(Math.pow(it.x-d.end.x,2)+Math.pow(it.y-d.end.y,2));
if(dist<30/zm){
// Terminal connection loss (neck transition)
extraSP+=5; // typical neck loss
// If terminal has defined neck size
var neckSize=it._neckSize||0;
if(neckSize>0){
var ductSize=d.shape==='Round'?d.dia:Math.max(d.width,d.height);
if(neckSize<ductSize)extraSP+=3; // reducer at terminal
}
}
});
// Check if VAV is connected
IT.forEach(function(it){
if(it.cat!=='vav')return;
var dist=Math.sqrt(Math.pow(it.x-d.end.x,2)+Math.pow(it.y-d.end.y,2));
if(dist<40/zm){
// VAV inlet pressure loss
extraSP+=15; // typical VAV box loss
d._hasVAV=true;
d._vavTag=it.tag;
}
});
return extraSP;
}


// Branch Height Auto-Adjustment: Ensure branch duct fits inside main duct
// Branch height = Main height - (25mm × 2 sides) minimum
function calcBranchHeight(mainH, branchH){
var minBranch = mainH - 50; // 25mm clearance each side
if(minBranch < 100) minBranch = 100; // absolute minimum 100mm
if(branchH > minBranch) return minBranch;
return branchH;
}

// Auto-detect branches and enforce max heights (25mm clearance each side)
function adjustBranchHeights(){
var adjusted = 0;
D.forEach(function(branch){
D.forEach(function(main){
if(main.id === branch.id) return;
var mx1=main.start.x, my1=main.start.y, mx2=main.end.x, my2=main.end.y;
var bx=branch.start.x, by=branch.start.y;
var mdx=mx2-mx1, mdy=my2-my1, mLen=Math.sqrt(mdx*mdx+mdy*mdy);
if(mLen<1) return;
var t=((bx-mx1)*mdx+(by-my1)*mdy)/(mLen*mLen);
if(t<0.05 || t>0.95) return;
var projX=mx1+t*mdx, projY=my1+t*mdy;
var dist=Math.sqrt((bx-projX)*(bx-projX)+(by-projY)*(by-projY));
if(dist > 15/zm) return;
// This is a branch — enforce max height
var mainH = main.height || main.dia || 200;
var branchH = branch.height || branch.dia || 200;
if(branch.shape==='Rectangular' && main.shape==='Rectangular'){
var adjH = calcBranchHeight(mainH, branchH);
if(adjH !== branchH){
branch._origHeight = branchH;
branch.height = adjH;
branch._branchOf = main.tag;
rcD(branch);
adjusted++;
}
}else if(branch.shape==='Round' && main.shape==='Round'){
var maxDia = Math.max(main.dia - 50, 100);
if(branch.dia > maxDia){
branch._origHeight = branch.dia;
branch.dia = maxDia;
branch.width = maxDia;
branch.height = maxDia;
branch._branchOf = main.tag;
rcD(branch);
adjusted++;
}
}else if(branch.shape==='Rectangular' && main.shape==='Round'){
var maxH2 = Math.max(main.dia - 50, 100);
if(branch.height > maxH2){
branch._origHeight = branchH;
branch.height = maxH2;
branch._branchOf = main.tag;
rcD(branch);
adjusted++;
}
}else if(branch.shape==='Oval'){
var maxOvH = Math.max((main.shape==='Round'?main.dia:main.height||200) - 50, 100);
if(branch.height > maxOvH){
branch._origHeight = branchH;
branch.height = maxOvH;
branch._branchOf = main.tag;
rcD(branch);
adjusted++;
}
}else if(main.shape==='Oval'){
var maxFromOv = Math.max((main.height||200) - 50, 100);
if(branch.shape==='Round' && branch.dia > maxFromOv){
branch._origHeight = branch.dia;
branch.dia = maxFromOv;
branch.width = maxFromOv;
branch.height = maxFromOv;
branch._branchOf = main.tag;
rcD(branch);
adjusted++;
}else if(branch.shape==='Rectangular' && branch.height > maxFromOv){
branch._origHeight = branchH;
branch.height = maxFromOv;
branch._branchOf = main.tag;
rcD(branch);
adjusted++;
}
}
});
});
return adjusted;
}

// Calculate AHU system totals - roll up all terminal CFMs to parent AHU
function calcAHUSystemTotals(){
var systems={};
// Collect all ducts by AHU system
D.forEach(function(d){
var sys=d.ahuSys||'AHU-SA-1';
if(!systems[sys])systems[sys]={
name:sys,type:d.type,ducts:[],terminals:[],
totalCFM:0,maxCFM:0,totalSP:0,
ductLen:0,fittingCount:0
};
systems[sys].ducts.push(d);
systems[sys].ductLen+=parseFloat(d.length)||0;
systems[sys].totalSP+=(d._spLoss||0);
if(d.cfm>systems[sys].maxCFM)systems[sys].maxCFM=d.cfm;
});
// Find terminals connected to each AHU system
IT.forEach(function(it){
if(!it.cfm||it.cfm<=0)return;
// Find which duct system this terminal belongs to (nearest duct)
var bestDist=Infinity,bestSys='AHU-SA-1';
D.forEach(function(d){
var dEnd=Math.sqrt(Math.pow(it.x-d.end.x,2)+Math.pow(it.y-d.end.y,2));
var dStart=Math.sqrt(Math.pow(it.x-d.start.x,2)+Math.pow(it.y-d.start.y,2));
var dMin=Math.min(dEnd,dStart);
if(dMin<bestDist){bestDist=dMin;bestSys=d.ahuSys||'AHU-SA-1';}
});
if(bestDist<100){// Within reasonable distance
if(!systems[bestSys])systems[bestSys]={name:bestSys,type:'supply',ducts:[],terminals:[],totalCFM:0,maxCFM:0,totalSP:0,ductLen:0,fittingCount:0};
systems[bestSys].terminals.push({tag:it.tag,type:it.tp,cfm:it.cfm,sp:it.sp||0,size:it.size||'-',damper:it._damperPct||100,neckSize:it._neckSize||0});
systems[bestSys].totalCFM+=it.cfm;
}
});
// Count fittings per system
IT.forEach(function(it){
if(it.cat!=='fit')return;
var bestDist=Infinity,bestSys='AHU-SA-1';
D.forEach(function(d){
var dm=Math.sqrt(Math.pow(it.x-(d.start.x+d.end.x)/2,2)+Math.pow(it.y-(d.start.y+d.end.y)/2,2));
if(dm<bestDist){bestDist=dm;bestSys=d.ahuSys||'AHU-SA-1';}
});
if(systems[bestSys])systems[bestSys].fittingCount++;
});
return systems;
}

// DUCT PRESSURE CALCULATION per segment
function calcDuctPressure(){
D.forEach(function(d){
if(!d.cfm||d.cfm<=0){d._spLoss=0;d._vel=0;return;}
var cfm=d.cfm;
var flowM3s=cfm*0.000472; // CFM to m³/s
var area;
if(d.shape==='Round'){
area=Math.PI*Math.pow((d.dia||300)/2000,2);
}else if(d.shape==='Oval'){
var _ow=(d.width||600)/1000,_oh=(d.height||200)/1000;var _fl=_ow-_oh;if(_fl<0)_fl=0;
area=_fl*_oh+Math.PI*_oh*_oh/4;
}else{
area=(d.width||300)/1000*(d.height||200)/1000;
}
if(area<=0){d._spLoss=0;d._vel=0;return;}
// Velocity
var vel=flowM3s/area; // m/s
d._vel=Math.round(vel*100)/100;
// Sheet metal surface area (m²) for the duct segment
var segLen=parseFloat(d.length)||1; // meters
var perimeter; // m
if(d.shape==='Round'){
perimeter=Math.PI*(d.dia||300)/1000;
}else if(d.shape==='Oval'){
var _ofl2=((d.width||600)-(d.height||200))/1000;if(_ofl2<0)_ofl2=0;
perimeter=2*_ofl2+Math.PI*(d.height||200)/1000;
}else{
perimeter=2*((d.width||300)+(d.height||200))/1000;
}
d._sheetArea=Math.round(perimeter*segLen*100)/100; // m²
d._sheetAreaSqFt=Math.round(d._sheetArea*10.764*100)/100;
// Store elevation
if(!d.elev)d.elev=3000;
// Friction loss (Darcy-Weisbach simplified)
// ΔP = f × (L/Dh) × (ρ × v²/2) where f≈0.02 for sheet metal
var Dh; // hydraulic diameter
if(d.shape==='Round'){Dh=(d.dia||300)/1000;}
else if(d.shape==='Oval'){var _oA2=area||0.01,_oP2=perimeter||0.1;Dh=4*_oA2/_oP2;}
else{var W=(d.width||300)/1000,H=(d.height||200)/1000;Dh=2*W*H/(W+H);}
var rho=1.2; // air density kg/m³
var f=0.02; // friction factor
var lenM=parseFloat(d.length)||1;
var frictionLoss=f*(lenM/Dh)*(rho*vel*vel/2);
// Dynamic pressure
d._dynP=Math.round(rho*vel*vel/2*100)/100;
// Fitting losses (check connected ducts for bends)
var fittingK=0;
D.forEach(function(other){
if(other.id===d.id)return;
var snap=8;
if(Math.abs(d.end.x-other.start.x)<snap&&Math.abs(d.end.y-other.start.y)<snap){
var a1=Math.atan2(d.end.y-d.start.y,d.end.x-d.start.x);
var a2=Math.atan2(other.end.y-other.start.y,other.end.x-other.start.x);
var diff=Math.abs(a2-a1);if(diff>Math.PI)diff=2*Math.PI-diff;
var deg=diff*180/Math.PI;
if(deg>80&&deg<100)fittingK+=0.25; // 90° bend
else if(deg>35&&deg<55)fittingK+=0.12; // 45° bend
else if(deg>10)fittingK+=0.08; // other angle
// Tee/branch
if(Math.max(d.width,d.height)!==Math.max(other.width||0,other.height||0))fittingK+=0.35;
}
});
var fittingLoss=fittingK*d._dynP;
var connLoss=calcConnectorLosses(d);
d._connLoss=Math.round(connLoss*10)/10;
d._spLoss=Math.round((frictionLoss+fittingLoss+connLoss)*10)/10;
d._frictionLoss=Math.round(frictionLoss*10)/10;
d._fittingLoss=Math.round(fittingLoss*10)/10;
});
}

// Calculate total static pressure for AHU
// ═══ DUCT SYSTEM REPORT GENERATOR — V9.22 ═══
function generateDuctReport(){
  var D=typeof _allDucts!=='undefined'?_allDucts:(typeof ducts!=='undefined'?ducts:[]);
  if(typeof getCurrentCanvasData==='function'){var cd=getCurrentCanvasData();if(cd&&cd.ducts)D=cd.ducts;}
  if(!D||!D.length){alert('No ducts found on current canvas');return;}
  var IT=typeof items!=='undefined'?items:[];
  if(typeof getCurrentCanvasData==='function'){var cd2=getCurrentCanvasData();if(cd2&&cd2.items)IT=cd2.items;}
  var report={systems:{},totalLength:0,totalArea:0,fittings:0,terminals:0,dampers:0};
  D.forEach(function(d){
    var sys=d.type||'supply';
    if(!report.systems[sys])report.systems[sys]={ducts:[],totalLen:0,totalCfm:0,count:0};
    var dx=d.end.x-d.start.x,dy=d.end.y-d.start.y;
    var len=Math.sqrt(dx*dx+dy*dy)/100; // mm to m (approx)
    var sz=dSzStr(d);
    report.systems[sys].ducts.push({tag:d.tag,size:sz,shape:d.shape||'Rectangular',cfm:d.cfm||0,len:len.toFixed(2),elev:d.elev||0});
    report.systems[sys].totalLen+=len;
    report.systems[sys].totalCfm=Math.max(report.systems[sys].totalCfm,d.cfm||0);
    report.systems[sys].count++;
    report.totalLength+=len;
  });
  IT.forEach(function(it){var def=typeof ITEM_DEFS!=='undefined'?ITEM_DEFS[it.tp]:null;if(!def)return;
    if(def.cat==='term')report.terminals++;
    else if(def.cat==='fit'&&(it.tp.indexOf('fd')>=0||it.tp.indexOf('sd')>=0||it.tp.indexOf('vcd')>=0||it.tp.indexOf('bd')>=0))report.dampers++;
    else if(def.cat==='fit')report.fittings++;
  });
  // Build HTML report
  var w=window.open('','_blank','width=900,height=700');
  w.document.write('<html><head><title>Duct System Report — MAARS TECH ENGINEERS</title>');
  w.document.write('<style>body{font-family:Arial,sans-serif;padding:20px;font-size:11px}h1{color:#1A237E;font-size:16px;border-bottom:2px solid #1A237E;padding-bottom:5px}h2{color:#0D47A1;font-size:13px;margin-top:15px}table{width:100%;border-collapse:collapse;margin:8px 0}th,td{border:1px solid #ccc;padding:4px 6px;font-size:10px}th{background:#1A237E;color:#fff}.summary{background:#E3F2FD;padding:10px;border-radius:6px;margin:10px 0}.footer{text-align:center;font-size:8px;color:#666;margin-top:20px;border-top:1px solid #ccc;padding-top:8px}@media print{button{display:none}}</style></head><body>');
  w.document.write('<div style="text-align:right;font-weight:700;color:#1A237E;font-size:14px">MAARS TECH ENGINEERS</div>');
  w.document.write('<h1>DUCT SYSTEM REPORT</h1>');
  w.document.write('<div class="summary"><b>Summary:</b> Total Duct Length: <b>'+report.totalLength.toFixed(1)+' m</b> | Terminals: <b>'+report.terminals+'</b> | Dampers: <b>'+report.dampers+'</b> | Fittings: <b>'+report.fittings+'</b></div>');
  Object.keys(report.systems).forEach(function(sys){
    var s=report.systems[sys];
    w.document.write('<h2>'+sys.toUpperCase()+' System ('+s.count+' segments, '+s.totalLen.toFixed(1)+' m)</h2>');
    w.document.write('<table><tr><th>Tag</th><th>Size</th><th>Shape</th><th>CFM</th><th>Length(m)</th><th>Elev(mm)</th></tr>');
    s.ducts.forEach(function(d){
      w.document.write('<tr><td>'+d.tag+'</td><td>'+d.size+'</td><td>'+d.shape+'</td><td>'+d.cfm+'</td><td>'+d.len+'</td><td>'+d.elev+'</td></tr>');
    });
    w.document.write('</table>');
  });
  w.document.write('<div class="footer">Developed by MAARS TECH ENGINEERS, 116, Damji Shamji Udhyog Bhavan, Veera Desai Road, Andheri (W), Mumbai 400053<br>M: +91-9820414503, +91-7977849838 | Email: virajbes@gmail.com | Sandeep Purohti</div>');
  w.document.write('<button onclick="window.print()" style="position:fixed;top:5px;right:5px;padding:6px 16px;background:#1A237E;color:#fff;border:none;border-radius:4px;cursor:pointer">🖨 Print / PDF</button>');
  w.document.write('</body></html>');
  w.document.close();
}

function calcTotalSP(){
// Find critical path (longest pressure drop path)
var maxSP=0;
var paths=[];
// Simple: sum all segment losses on each system type
var sysTotals={};
D.forEach(function(d){
if(!sysTotals[d.type])sysTotals[d.type]={friction:0,fitting:0,total:0,count:0,totalCFM:0};
sysTotals[d.type].friction+=(d._frictionLoss||0);
sysTotals[d.type].fitting+=(d._fittingLoss||0);
sysTotals[d.type].total+=(d._spLoss||0);
sysTotals[d.type].count++;
if(d.cfm>sysTotals[d.type].totalCFM)sysTotals[d.type].totalCFM=d.cfm;
});
// Terminal pressure loss
var termSP=0;
IT.forEach(function(it){
if(it.sp)termSP=Math.max(termSP,it.sp);
});
return{sysTotals:sysTotals,termSP:termSP};
}

// Damper opening % for balancing
function calcDamperOpenings(){
// Get all air terminals (items)
var terminals=[];
IT.forEach(function(it){
if(it.cfm&&it.cfm>0){
terminals.push({id:it.id,tag:it.tag,cfm:it.cfm,sp:it.sp||0,type:it.tp||'unknown'});
}
});
// Find max SP terminal (index terminal = 100% open)
var maxSP=0;
terminals.forEach(function(t){
if(t.sp>maxSP)maxSP=t.sp;
});
// Each terminal damper opening = inversely proportional to SP deficit
terminals.forEach(function(t){
if(maxSP>0){
t.damperPct=Math.round(Math.max(20,Math.min(100,(t.sp/maxSP)*100)));
}else{
t.damperPct=100;
}
t._balanced=false;
});
return terminals;
}

// Auto-balance: adjust all dampers to achieve desired CFM

function runAutoBalance(){
// Run balance ONLY (recalculates pressure then balances)
calcDuctPressure();
var balRes=autoBalance();
uSt();uSch();draw();
// Show balance results popup
var m=document.createElement('div');
m.id='balancePopup';
m.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border:2px solid #283593;border-radius:12px;padding:20px;z-index:99999;max-height:85vh;overflow-y:auto;min-width:550px;max-width:700px;box-shadow:0 8px 32px rgba(0,0,0,0.3);font-family:Outfit;';
var h='<h2 style="color:#283593;margin-bottom:12px;font-size:1.1rem;">⚖️ Auto-Balance Report</h2>';
if(!balRes.terminals||balRes.terminals.length===0){
h+='<p style="color:#C62828;padding:12px;">No air terminals with CFM found. Place terminals and assign CFM first.</p>';
}else{
// Index run
if(balRes.indexRun){
h+='<div style="background:#FFF8E1;padding:10px;border-radius:8px;margin-bottom:10px;">';
h+='<strong style="color:#FF8F00;">🔴 Index Run: '+balRes.indexRun.tag+'</strong>';
h+=' | CFM: '+balRes.indexRun.cfm+' | Total ΔP: <strong>'+balRes.indexRun.totalSP+' Pa</strong>';
h+='<br><span style="font-size:0.7rem;">This is the critical path (100% damper open). All other branches balanced to this.</span>';
h+='</div>';
}
// Terminal table
h+='<table style="width:100%;font-size:0.68rem;border-collapse:collapse;">';
h+='<thead><tr style="background:#283593;color:#fff;"><th style="padding:4px;">Tag</th><th>Type</th><th>CFM</th><th>Size</th><th>Conn</th><th>ΔP Term</th><th>ΔP Duct</th><th>ΔP Total</th><th>Damper</th><th>Status</th></tr></thead><tbody>';
balRes.terminals.sort(function(a,b){return b.totalSP-a.totalSP;});
balRes.terminals.forEach(function(t){
var isIdx=balRes.indexRun&&t.id===balRes.indexRun.id;
var it=IT.find(function(i){return i.id===t.id});
var sz=it?it.size||'-':'-';
var cn=it&&it._connSize?((it._connSize>0)?'Ø'+it._connSize:'-'):'-';
h+='<tr style="border-bottom:1px solid #ddd;'+(isIdx?'background:#FFF8E1;':t.needsDamper?'background:#FFEBEE;':'')+'"><td style="padding:3px 4px;font-weight:600;">'+t.tag+'</td>';
h+='<td>'+t.tp+'</td><td style="text-align:center;font-weight:700;">'+t.cfm+'</td>';
h+='<td style="text-align:center;">'+sz+'</td>';
h+='<td style="text-align:center;">'+cn+'</td>';
h+='<td style="text-align:center;">'+t.termSP+'</td>';
h+='<td style="text-align:center;">'+t.ductSP+'</td>';
h+='<td style="text-align:center;font-weight:700;">'+t.totalSP+'</td>';
h+='<td style="text-align:center;font-weight:700;color:'+(t.damperPct<80?'#C62828':'#2E7D32')+'">'+t.damperPct+'%</td>';
h+='<td>'+(isIdx?'<span style="background:#FF8F00;color:#fff;padding:1px 5px;border-radius:3px;font-size:0.6rem;">INDEX</span>':t.needsDamper?'<span style="background:#D32F2F;color:#fff;padding:1px 5px;border-radius:3px;font-size:0.6rem;">NEED VCD</span>':'<span style="background:#2E7D32;color:#fff;padding:1px 5px;border-radius:3px;font-size:0.6rem;">✓ OK</span>')+'</td></tr>';
});
h+='</tbody></table>';
// Missing dampers
if(balRes.missingDampers.length>0){
h+='<div style="margin-top:10px;padding:10px;background:#FFCDD2;border-radius:6px;">';
h+='<strong style="color:#C62828;">⚠️ '+balRes.missingDampers.length+' Additional VCD Dampers Required:</strong><ul style="margin:4px 0 0 16px;font-size:0.72rem;">';
balRes.missingDampers.forEach(function(md){
h+='<li>'+md.tag+' — '+md.cfm+' CFM, need '+md.spDeficit.toFixed(1)+' Pa absorption</li>';
});
h+='</ul></div>';
}
// Summary bar
h+='<div style="margin-top:10px;padding:10px;background:#E8EAF6;border-radius:6px;font-size:0.75rem;">';
h+='<strong>Balance Summary:</strong> '+balRes.terminals.length+' terminals';
h+=' | Total CFM: <strong>'+balRes.totalDesignCFM+'</strong>';
if(balRes.indexRun)h+=' | Index ΔP: <strong>'+balRes.indexRun.totalSP+' Pa</strong>';
h+=' | Missing dampers: <strong style="color:'+(balRes.missingDampers.length>0?'#C62828':'#2E7D32')+'">'+balRes.missingDampers.length+'</strong>';
h+='</div>';
}
h+='<div style="text-align:right;margin-top:10px;"><button onclick="document.getElementById(\'balancePopup\').remove()" style="padding:8px 20px;background:#283593;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:600;">Close</button></div>';
m.innerHTML=h;
document.body.appendChild(m);
}

function autoBalance(){
// COMPREHENSIVE AUTO-BALANCE: Size terminals, balance CFM, set damper positions
var results={terminals:[],missingDampers:[],indexRun:null,totalDesignCFM:0,ahuCfmSummary:null};
// Calculate AHU CFM accumulation
try{results.ahuCfmSummary=calculateAhuCfm();}catch(e){console.log('AHU CFM calc error:',e);}

// STEP 1: SIZE ALL AIR TERMINALS from connected duct CFM
IT.forEach(function(it){
if(it.cat!=='term'&&it.cat!=='vav')return;
// Find nearest duct to get CFM
var bestDist=Infinity,bestDuct=null;
D.forEach(function(d){
var dEnd=Math.sqrt(Math.pow(it.x-d.end.x,2)+Math.pow(it.y-d.end.y,2));
var dStart=Math.sqrt(Math.pow(it.x-d.start.x,2)+Math.pow(it.y-d.start.y,2));
var dMin=Math.min(dEnd,dStart);
if(dMin<bestDist){bestDist=dMin;bestDuct=d;}
});
if(bestDuct&&bestDist<100){
// Assign CFM from duct if terminal has no CFM
if(!it.cfm||it.cfm<=0){it.cfm=bestDuct.cfm||0;}
if(!it.elev){it.elev=bestDuct.elev||3000;}
it._connDuct=bestDuct.tag;
it._connDuctSize=dSzStr(bestDuct);
// Auto-size terminal based on CFM using Air Terminal Selection database
autoSizeTerminal(it);
}
});

// STEP 2: Calculate pressure drop path for each terminal
var termPaths=[];
IT.forEach(function(it){
if(it.cat!=='term'||!it.cfm||it.cfm<=0)return;
// Trace path from terminal back to AHU
var path=traceDuctPath(it);
var totalSP=path.totalSP+(it.sp||0);
termPaths.push({
id:it.id,tag:it.tag,tp:it.tp,cfm:it.cfm,
termSP:it.sp||0,ductSP:path.totalSP,totalSP:totalSP,
path:path.ducts,ahuSys:path.ahuSys,
damperPct:100,needsDamper:false
});
results.totalDesignCFM+=it.cfm;
});

// STEP 3: Find INDEX RUN (highest total pressure drop)
var maxSP=0;
termPaths.forEach(function(tp){if(tp.totalSP>maxSP){maxSP=tp.totalSP;results.indexRun=tp;}});

// STEP 4: Calculate damper positions for all other runs
termPaths.forEach(function(tp){
if(maxSP<=0){tp.damperPct=100;return;}
var spDeficit=maxSP-tp.totalSP; // Pa to be absorbed by damper
if(spDeficit>2){ // Need damper if deficit > 2 Pa
tp.damperPct=Math.round(Math.max(15,Math.min(100,(tp.totalSP/maxSP)*100)));
tp.spDeficit=Math.round(spDeficit*10)/10;
// Check if terminal has a damper (VCD) nearby
var hasDamper=false;
IT.forEach(function(di){
if(di.tp==='vcd'||di.tp==='fd'||di.tp==='sd'){
var dd=Math.sqrt(Math.pow(di.x-tp.path[0]?.x||0,2)+Math.pow(di.y-tp.path[0]?.y||0,2));
if(dd<80)hasDamper=true;
}
});
if(!hasDamper&&spDeficit>5){
tp.needsDamper=true;
results.missingDampers.push({tag:tp.tag,cfm:tp.cfm,spDeficit:spDeficit});
}
}else{
tp.damperPct=100; // Index run = fully open
}
// Store on IT item
var it=IT.find(function(i){return i.id===tp.id});
if(it){
it._damperPct=tp.damperPct;
it._balanced=true;
it._spPath=tp.totalSP;
it._isIndex=(tp===results.indexRun);
it._spDeficit=tp.spDeficit||0;
it._needsDamper=tp.needsDamper;
}
});

// STEP 5: Auto-size dampers to match connected duct (preserve depth)
IT.forEach(function(it){
var isDmp=(it.tp.startsWith('vcd')||it.tp.startsWith('fd')||it.tp.startsWith('fsd')||it.tp.startsWith('sd')||it.tp.startsWith('bd')||it.tp==='nrv');
if(!isDmp)return;
var bestDist=Infinity,bestDuct=null;
D.forEach(function(d){
var dm=Math.sqrt(Math.pow(it.x-(d.start.x+d.end.x)/2,2)+Math.pow(it.y-(d.start.y+d.end.y)/2,2));
if(dm<bestDist){bestDist=dm;bestDuct=d;}
});
if(bestDuct&&bestDist<80){
var depth=it._depth||it.w||150;
it._depth=depth;
it.w=depth;
it.h=bestDuct.height||bestDuct.dia||200;
it.elev=bestDuct.elev||it.elev||3000;
it._ductWidth=bestDuct.width||bestDuct.dia||400;
it._ductHeight=bestDuct.height||bestDuct.dia||200;
it._adoptedSize=dSzStr(bestDuct);
if(!it.cfm)it.cfm=bestDuct.cfm||0;
}
});

results.terminals=termPaths;
return results;
}

// Trace duct path from terminal back to AHU (follow connected ducts)
function traceDuctPath(terminal){
var visited={},path=[],totalSP=0,ahuSys='AHU-SA-1';
var px=terminal.x,py=terminal.y;
var maxHops=50; // prevent infinite loops
for(var hop=0;hop<maxHops;hop++){
// Find nearest duct endpoint to current position
var bestDist=Infinity,bestDuct=null,fromEnd='';
D.forEach(function(d){
if(visited[d.id])return;
var dEnd=Math.sqrt(Math.pow(px-d.end.x,2)+Math.pow(py-d.end.y,2));
var dStart=Math.sqrt(Math.pow(px-d.start.x,2)+Math.pow(py-d.start.y,2));
if(dEnd<bestDist){bestDist=dEnd;bestDuct=d;fromEnd='end';}
if(dStart<bestDist){bestDist=dStart;bestDuct=d;fromEnd='start';}
});
if(!bestDuct||bestDist>50)break;
visited[bestDuct.id]=true;
path.push({tag:bestDuct.tag,sp:bestDuct._spLoss||0,x:bestDuct.start.x,y:bestDuct.start.y});
totalSP+=(bestDuct._spLoss||0);
ahuSys=bestDuct.ahuSys||ahuSys;
// Move to other end of duct
if(fromEnd==='end'){px=bestDuct.start.x;py=bestDuct.start.y;}
else{px=bestDuct.end.x;py=bestDuct.end.y;}
}
return{ducts:path,totalSP:Math.round(totalSP*10)/10,ahuSys:ahuSys};
}

// Auto-size terminal based on CFM (uses Air Terminal Selection database)
function autoSizeTerminal(it){
var cfm=it.cfm||0;
if(cfm<=0)return;
var def=ITEM_DEFS[it.tp];
if(!def)return;
// Terminal sizing based on type and CFM
var termDB={
sq_diff:{sizes:[{max:180,s:'225×225',nc:150,sp:8,conn:150},{max:280,s:'300×300',nc:200,sp:10,conn:200},{max:400,s:'375×375',nc:250,sp:12,conn:250},{max:550,s:'450×450',nc:300,sp:15,conn:300},{max:750,s:'525×525',nc:350,sp:18,conn:350},{max:1000,s:'600×600',nc:400,sp:22,conn:400}]},
rn_diff:{sizes:[{max:150,s:'Ø200',nc:150,sp:8,conn:150},{max:250,s:'Ø250',nc:200,sp:10,conn:200},{max:380,s:'Ø300',nc:250,sp:12,conn:250},{max:550,s:'Ø400',nc:300,sp:15,conn:300},{max:850,s:'Ø500',nc:400,sp:20,conn:400}]},
rect_diff:{sizes:[{max:350,s:'600×300',nc:250,sp:12,conn:250},{max:550,s:'900×300',nc:350,sp:16,conn:350},{max:800,s:'1200×300',nc:500,sp:20,conn:500}]},
perf:{sizes:[{max:200,s:'300×300',nc:200,sp:6,conn:200},{max:400,s:'450×450',nc:300,sp:10,conn:300},{max:700,s:'595×595',nc:400,sp:14,conn:400}]},
swirl:{sizes:[{max:280,s:'Ø250',nc:200,sp:18,conn:200},{max:450,s:'Ø315',nc:250,sp:22,conn:250},{max:700,s:'Ø400',nc:300,sp:28,conn:300},{max:1100,s:'Ø500',nc:400,sp:35,conn:400}]},
slot:{sizes:[{max:150,s:'1-Slot 600',nc:150,sp:10,conn:150},{max:400,s:'2-Slot 900',nc:200,sp:15,conn:200},{max:550,s:'2-Slot 1200',nc:250,sp:18,conn:250},{max:800,s:'3-Slot 1200',nc:250,sp:22,conn:250}]},
slot_1:{sizes:[{max:150,s:'1-Slot 600',nc:150,sp:10,conn:150}]},
slot_2:{sizes:[{max:400,s:'2-Slot 900',nc:200,sp:15,conn:200},{max:550,s:'2-Slot 1200',nc:250,sp:18,conn:250}]},
slot_3:{sizes:[{max:800,s:'3-Slot 1200',nc:250,sp:22,conn:250}]},
slot_4:{sizes:[{max:1100,s:'4-Slot 1200',nc:300,sp:28,conn:300}]},
dd_grille:{sizes:[{max:180,s:'450×150',nc:0,sp:9,conn:0},{max:380,s:'600×150',nc:0,sp:11,conn:0},{max:580,s:'900×150',nc:0,sp:15,conn:0},{max:750,s:'1200×150',nc:0,sp:18,conn:0},{max:1050,s:'1200×200',nc:0,sp:20,conn:0}]},
lin_bar:{sizes:[{max:220,s:'450×100',nc:0,sp:8,conn:0},{max:420,s:'600×150',nc:0,sp:12,conn:0},{max:650,s:'900×150',nc:0,sp:15,conn:0},{max:1100,s:'1200×200',nc:0,sp:20,conn:0}]},
lin_bar_150:{sizes:[{max:420,s:'600×150',nc:0,sp:12,conn:0},{max:650,s:'900×150',nc:0,sp:15,conn:0},{max:1100,s:'1200×200',nc:0,sp:20,conn:0}]},
lin_bar_200:{sizes:[{max:650,s:'900×200',nc:0,sp:15,conn:0},{max:1100,s:'1200×200',nc:0,sp:20,conn:0}]},
jet:{sizes:[{max:180,s:'Ø100',nc:80,sp:25,conn:80},{max:350,s:'Ø125',nc:100,sp:32,conn:100},{max:600,s:'Ø160',nc:125,sp:40,conn:125},{max:950,s:'Ø200',nc:150,sp:50,conn:150},{max:1500,s:'Ø250',nc:200,sp:62,conn:200}]},
egg:{sizes:[{max:300,s:'300×300',nc:0,sp:4,conn:0},{max:650,s:'450×450',nc:0,sp:6,conn:0},{max:1100,s:'600×600',nc:0,sp:8,conn:0}]},
drum:{sizes:[{max:200,s:'Ø150',nc:125,sp:15,conn:125},{max:350,s:'Ø200',nc:150,sp:20,conn:150},{max:600,s:'Ø250',nc:200,sp:28,conn:200},{max:950,s:'Ø315',nc:250,sp:35,conn:250}]}
};
var db=termDB[it.tp];
if(!db)return;
// Find smallest size that handles the CFM
for(var i=0;i<db.sizes.length;i++){
if(cfm<=db.sizes[i].max){
it.size=db.sizes[i].s;
it.sp=db.sizes[i].sp;
it._neckSize=db.sizes[i].nc;
it._connSize=db.sizes[i].conn;
it._autoSized=true;
return;
}
}
// If CFM exceeds all sizes, use largest
var last=db.sizes[db.sizes.length-1];
it.size=last.s;it.sp=last.sp;it._neckSize=last.nc;it._connSize=last.conn;it._autoSized=true;
}


// Place Z-piece (return air offset)
function placeZPiece(){
tool={t:'zpiece',s:'return'};
document.getElementById('cMode').textContent='Z-PIECE: Click to place return air Z-piece (ESC cancel)';
}

function calcAll(){
// DUCT SIZING
var n=0;D.forEach(function(d){if(d.cfm>0){var mv=VLM[d.type]||10,fl=d.cfm*0.000472;if(d.shape==='Round'){d.dia=Math.max(Math.ceil(Math.sqrt(4*fl/(mv*Math.PI))*1000/25)*25,100);d.width=d.dia;d.height=d.dia;}else if(d.shape==='Oval'){var _bestOv=null;for(var _oi=0;_oi<FLAT_OVAL_SIZES.length;_oi++){var _os=FLAT_OVAL_SIZES[_oi];if(_os.h!==d.height)continue;var _oa=(_os.w-_os.h)*(_os.h/1e6)+Math.PI*Math.pow(_os.h/1000,2)/4;var _ov=_oa>0?fl/_oa:999;if(_ov<=mv){_bestOv=_os;break;}}if(_bestOv){d.width=_bestOv.w;d.height=_bestOv.h;}}else if(d.height>0){d.width=Math.max(Math.ceil((fl/mv/(d.height/1000))*1000/50)*50,150);}n++;}rcD(d);});
// Branch height adjustment
adjustBranchHeights();
// Duct Pressure Calculation
calcDuctPressure();
var ductSP=calcTotalSP();
var balanceResults=autoBalance();
// AHU System Totals
var ahuSystems=calcAHUSystemTotals();
// PLUMBING CALCULATION
var plumbResult=calcPlumbing();
uSt();uSch();draw();
// Show results popup
showCalcResults(n,plumbResult,ahuSystems,balanceResults);
}

function calcPlumbing(){
// INLET DETECTION: Mark pipes that are system inlets (start not connected to another pipe)
PP.forEach(function(p){
p._isInlet=false;p._inletPressure=null;p._inletFlow=null;
});
var supplySystems=['CWS','HWS','HWR','DOM','FLS','FWS','CHWS','CHWR'];
supplySystems.forEach(function(sys){
var sysPipes=PP.filter(function(p){return p.sys===sys;});
if(sysPipes.length===0)return;
// Find pipe starts that are NOT connected to another pipe's end
sysPipes.forEach(function(p){
var startConnected=false;
PP.forEach(function(op){
if(op===p||op.sys!==sys)return;
var d=Math.sqrt(Math.pow(p.start.x-op.end.x,2)+Math.pow(p.start.y-op.end.y,2));
if(d<15)startConnected=true;
var d2=Math.sqrt(Math.pow(p.start.x-op.start.x,2)+Math.pow(p.start.y-op.start.y,2));
// Don't count same-point starts as connected
});
if(!startConnected)p._isInlet=true;
});
});
var fixtures={};var totalFU=0;var cwsFU=0;var hwsFU=0;var fwsFU=0;
var fxList=[];
PX.forEach(function(fx){
var info=PLUMB_FIX[fx.fxType];
if(!info)return;
var fu=info.fu||0;
if(!fixtures[fx.fxType])fixtures[fx.fxType]={name:info.name,count:0,fu:fu,variant:fx.variant||'-',elev:info.elev_mm||0};
fixtures[fx.fxType].count++;
totalFU+=fu;
// Determine CWS/HWS/FWS demand from connectors
if(info.connectors){
info.connectors.forEach(function(c){
if(c.type==='CWS'||c.type==='DOM')cwsFU+=fu*0.5;
if(c.type==='HWS')hwsFU+=fu*0.4;
if(c.type==='FLS'||c.type==='FWS')fwsFU+=fu*0.3;
});
}
fxList.push({type:fx.fxType,name:info.name,variant:fx.variant,tag:fx.tag,fu:fu,elev:info.elev_mm});
});

// Hunter's Curve: Convert FU to GPM (approximate)
// Q = 1.0 * sqrt(FU) for FU < 100, else Q = 0.6 * FU^0.65
var totalGPM,cwsGPM,hwsGPM,fwsGPM;
function fuToGPM(fu){
if(fu<=0)return 0;
if(fu<100)return Math.round(1.0*Math.sqrt(fu)*10)/10;
return Math.round(0.6*Math.pow(fu,0.65)*10)/10;
}
totalGPM=fuToGPM(totalFU);
cwsGPM=fuToGPM(cwsFU);
hwsGPM=fuToGPM(hwsFU);
fwsGPM=fuToGPM(fwsFU);

// Convert GPM to L/s
var totalLPS=Math.round(totalGPM*0.0631*100)/100;
var cwsLPS=Math.round(cwsGPM*0.0631*100)/100;
var hwsLPS=Math.round(hwsGPM*0.0631*100)/100;
var fwsLPS=Math.round(fwsGPM*0.0631*100)/100;

// Pipe Sizing (based on velocity 1.2-2.0 m/s for supply)
function sizePipe(lps,maxVel){
if(lps<=0)return'-';
maxVel=maxVel||1.8;
var area=lps/maxVel*1000000;// mm²
var dia=Math.sqrt(4*area/Math.PI);
// Round up to standard pipe sizes
var std=[15,20,25,32,40,50,65,80,100,125,150,200,250,300];
for(var i=0;i<std.length;i++){if(std[i]>=dia)return std[i];}
return 300;
}

var cwsPipe=sizePipe(cwsLPS,1.8);
var hwsPipe=sizePipe(hwsLPS,1.5);
var fwsPipe=sizePipe(fwsLPS,2.0);
var mainPipe=sizePipe(totalLPS,2.0);

// ═══ AUTO PIPE SIZING ═══
// Size each pipe based on connected fixtures and cumulative flow
// Supply pipes: size based on downstream FU count
PP.forEach(function(p){
var pSys=PIPE_SYS[p.sys];
if(!pSys)return;
// Count FU served by this pipe (fixtures within 80px of pipe endpoints)
var pipeFU=0;
PX.forEach(function(fx){
var info=PLUMB_FIX[fx.fxType];if(!info)return;
var dEnd=Math.sqrt(Math.pow(fx.x-p.end.x,2)+Math.pow(fx.y-p.end.y,2));
var dStart=Math.sqrt(Math.pow(fx.x-p.start.x,2)+Math.pow(fx.y-p.start.y,2));
if(dEnd<80||dStart<80){
// Check if fixture uses this system
if(info.connectors){info.connectors.forEach(function(c){
if(c.type===p.sys)pipeFU+=info.fu;
});}
}
});
// Also add FU from downstream pipes
PP.forEach(function(dp){
if(dp===p||dp.sys!==p.sys)return;
var d=Math.sqrt(Math.pow(p.end.x-dp.start.x,2)+Math.pow(p.end.y-dp.start.y,2));
if(d<15)pipeFU+=dp._serveFU||0;
});
p._serveFU=pipeFU;
// Size based on FU
if(pipeFU>0&&pSys.isSupply){
var pipeLPS=fuToGPM(pipeFU)*0.0631;
var sugSize=sizePipe(pipeLPS,pSys.maxVel||1.8);
if(typeof sugSize==='number'&&sugSize>0){
p._suggestedSize=sugSize;
// Only auto-update if pipe has default size or is smaller than needed
if(!p._userSized&&(p.size<sugSize)){
p.size=sugSize;
p._autoSized=true;
}
}
}
// Drainage pipes: size based on DFU (same FU but min 50mm waste, 100mm soil)
if(!pSys.isSupply&&pipeFU>0){
var drainMin=p.sys==='SOL'?100:(p.sys==='WST'?40:(p.sys==='VNT'?40:50));
var drainSize=pipeFU<=2?drainMin:pipeFU<=6?50:pipeFU<=20?65:pipeFU<=60?80:100;
if(p.sys==='SOL')drainSize=Math.max(drainSize,100);
p._suggestedSize=drainSize;
if(!p._userSized&&p.size<drainSize){
p.size=drainSize;
p._autoSized=true;
}
}
});

// Pressure calculation (rough estimate)
// Static: height × 9.81 kPa/m
// Friction: ~1kPa/m pipe run (approx)
var maxElev=0;
PX.forEach(function(fx){var info=PLUMB_FIX[fx.fxType];if(info&&info.elev_mm>maxElev)maxElev=info.elev_mm;});
var pipeLenTotal=0;
PP.forEach(function(p){
var pSys=PIPE_SYS[p.sys];
if(pSys&&pSys.isSupply){
var dx=p.end.x-p.start.x,dy=p.end.y-p.start.y;
pipeLenTotal+=Math.sqrt(dx*dx+dy*dy)/ppm;
}
});
var highestRun=Math.max(3.0,maxElev/1000);
var staticP=highestRun*9.81;
var frictionP=pipeLenTotal*1.0;
var fittingsP=frictionP*0.3;// 30% for fittings
var minFixtureP=100;// 100 kPa minimum at fixture
var totalPressure=Math.round((staticP+frictionP+fittingsP+minFixtureP)*10)/10;

// ASSIGN PRESSURE/FLOW TO INLET PIPES
PP.forEach(function(p){
if(!p._isInlet)return;
if(p.sys==='CWS'){p._inletPressure=Math.round(totalPressure);p._inletFlow=cwsLPS;}
else if(p.sys==='HWS'){p._inletPressure=Math.round(totalPressure*0.9);p._inletFlow=hwsLPS;}
else if(p.sys==='FWS'){p._inletPressure=Math.round(totalPressure*1.2);p._inletFlow=fwsLPS;}
else if(p.sys==='DOM'){p._inletPressure=Math.round(totalPressure);p._inletFlow=totalLPS;}
else if(p.sys==='FLS'){p._inletPressure=Math.round(totalPressure*0.8);p._inletFlow=fwsLPS;}
});

// CONNECTION VALIDATION - Check each fixture's pipe connections
var connErrors=[];
PX.forEach(function(fx){
var info=PLUMB_FIX[fx.fxType];
if(!info||!info._rules)return;
var rules=info._rules;
// Check if connected pipes match allowed systems
PP.forEach(function(p){
var dStart=Math.sqrt(Math.pow(fx.x-p.start.x,2)+Math.pow(fx.y-p.start.y,2));
var dEnd=Math.sqrt(Math.pow(fx.x-p.end.x,2)+Math.pow(fx.y-p.end.y,2));
if(dStart>80&&dEnd>80)return; // not connected
var pipeSys=p.sys;
// Check invalid connections
if(rules.noConnect&&rules.noConnect.indexOf(pipeSys)>=0){
connErrors.push({tag:fx.tag,fixture:info.name,pipe:pipeSys,pipeName:PIPE_SYS[pipeSys]?PIPE_SYS[pipeSys].name:pipeSys,
msg:info.name+' ('+fx.tag+') cannot connect to '+pipeSys+' — use '+(rules.outlet?rules.outlet.join('/'):'-')+' for drain, '+(rules.inlet?rules.inlet.join('/'):'-')+' for supply'});
}
});
});

// BOOSTER PUMP DETECTION - Check shower pressure requirements
var boosterNeeded=false;
var highPressureFixtures=[];
var systemPressure=totalPressure; // Available system pressure
PX.forEach(function(fx){
var info=PLUMB_FIX[fx.fxType];
if(!info)return;
// Check variant-specific pressure for showers
if(fx.fxType==='SH'&&info._variantData&&fx.variant){
var vd=info._variantData[fx.variant];
if(vd&&vd.pressure>systemPressure*0.7){
highPressureFixtures.push({tag:fx.tag,variant:fx.variant,
reqPressure:vd.pressure,flow:vd.flow,fu:vd.fu,
note:vd.note||''});
if(vd.pressure>=250)boosterNeeded=true;
}
}
// Check general minimum pressure
if(info.minPressure&&info.minPressure>systemPressure*0.7){
var already=highPressureFixtures.find(function(h){return h.tag===fx.tag;});
if(!already){
highPressureFixtures.push({tag:fx.tag,variant:fx.variant||'-',
reqPressure:info.minPressure,flow:info.flow||0,fu:info.fu||0,note:'Check available pressure'});
}
}
});

// Booster pump sizing if needed
var boosterPump=null;
if(boosterNeeded||highPressureFixtures.length>0){
var maxReqP=0,totalBoosterFlow=0;
highPressureFixtures.forEach(function(hf){
if(hf.reqPressure>maxReqP)maxReqP=hf.reqPressure;
totalBoosterFlow+=hf.flow;
});
var pumpHead=Math.max(0,maxReqP-systemPressure*0.5+staticP); // kPa above available
var pumpFlow=Math.round(totalBoosterFlow*100)/100; // L/s
boosterPump={
needed:true,
head:Math.round(pumpHead),headM:Math.round(pumpHead/9.81*10)/10,
flow:pumpFlow,flowLPM:Math.round(pumpFlow*60*10)/10,
fixtures:highPressureFixtures.length,
note:'Booster pump for '+highPressureFixtures.length+' high-pressure fixtures'
};
}

// Valve count
var valveCount={};
PV.forEach(function(v){
var vInfo=VALVE_DB[v.vType];
if(!vInfo)return;
var key=vInfo.name+' Ø'+(v.size||vInfo.sizes[0])+'mm';
if(!valveCount[key])valveCount[key]=0;
valveCount[key]++;
});

// GT/LS count
var gtList=[];
EQ_GT.forEach(function(g){
var info=GREASE_TRAP[g.gtType];
if(info)gtList.push({tag:g.tag,name:info.nm,cap:info.cap});
});
var lsList=[];
EQ_LS.forEach(function(l){
var info=LIFT_STATION[l.lsType];
if(info)lsList.push({tag:l.tag,name:info.nm,hp:info.hp});
});

// Build fixture list for detailed display
var fixtureList=[];
PX.forEach(function(fx){
var info=PLUMB_FIX[fx.fxType];
if(!info)return;
var inlets=[],outlets=[];
if(info.connectors)info.connectors.forEach(function(c){
if(info._rules&&info._rules.inlet&&info._rules.inlet.indexOf(c.type)>=0)inlets.push(c.type+' Ø'+c.size);
else if(info._rules&&info._rules.outlet&&info._rules.outlet.indexOf(c.type)>=0)outlets.push(c.type+' Ø'+c.size);
else if(c.type==='CWS'||c.type==='HWS'||c.type==='FLS'||c.type==='DOM')inlets.push(c.type+' Ø'+c.size);
else outlets.push(c.type+' Ø'+c.size);
});
fixtureList.push({tag:fx.tag,name:info.name,fu:info.fu,flow:info.flow,
elev:fx.elev_mm||info.elev_mm||0,
inlet:inlets.join(', ')||'-',outlet:outlets.join(', ')||'-'});
});
return{
fixtures:fixtures,fxList:fxList,fixtureList:fixtureList,totalFU:totalFU,
suggestedMainSize:mainPipe,
cwsFU:Math.round(cwsFU*10)/10,hwsFU:Math.round(hwsFU*10)/10,fwsFU:Math.round(fwsFU*10)/10,
totalGPM:totalGPM,cwsGPM:cwsGPM,hwsGPM:hwsGPM,fwsGPM:fwsGPM,
totalLPS:totalLPS,cwsLPS:cwsLPS,hwsLPS:hwsLPS,fwsLPS:fwsLPS,
cwsPipe:cwsPipe,hwsPipe:hwsPipe,fwsPipe:fwsPipe,mainPipe:mainPipe,
cwsMainSize:cwsPipe,hwsMainSize:hwsPipe,cwsPressure:Math.round(totalPressure),hwsPressure:Math.round(totalPressure*0.9),
totalPressure:totalPressure,staticP:Math.round(staticP*10)/10,
frictionP:Math.round(frictionP*10)/10,fittingsP:Math.round(fittingsP*10)/10,
minFixtureP:minFixtureP,
connErrors:connErrors||[],boosterPump:boosterPump||null,
highPressureFixtures:highPressureFixtures||[],systemPressure:systemPressure||0,pipeLenTotal:Math.round(pipeLenTotal*10)/10,
highestRun:highestRun,
pipeCount:PP.length,valveCount:valveCount,
gtList:gtList,lsList:lsList
};
}

function showCalcResults(ductCount,plumb,ahuSystems,balanceResults){
var m=document.createElement('div');
m.id='calcResultPopup';
m.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border:2px solid #00695C;border-radius:12px;padding:20px;z-index:99999;max-height:85vh;overflow-y:auto;min-width:500px;max-width:700px;box-shadow:0 8px 32px rgba(0,0,0,0.3);font-family:Outfit;';

var h='<h2 style="color:#00695C;margin-bottom:12px;font-size:1.1rem;">⚡ Calculation Results</h2>';

// DUCT section
h+='<div style="background:#E8F5E9;padding:10px;border-radius:8px;margin-bottom:12px;">';
h+='<h3 style="color:#2E7D32;font-size:0.85rem;margin-bottom:6px;">🌬 Duct Sizing</h3>';
h+='<p style="font-size:0.78rem;">'+ductCount+' ducts auto-sized based on CFM and velocity limits.</p>';
// Duct segment details
if(ductCount>0){
h+='<table style="width:100%;font-size:0.68rem;border-collapse:collapse;margin-top:8px;">';
h+='<thead><tr style="background:#2E7D32;color:#fff;"><th style="padding:3px 4px;">Tag</th><th>System</th><th>Size</th><th>EL(mm)</th><th>Len(m)</th><th>CFM</th><th>Vel m/s</th><th>Friction Pa</th><th>Fitting Pa</th><th>Total ΔP</th><th>Sheet m²</th><th>Damper %</th></tr></thead><tbody>';
D.forEach(function(d){
if(!d.cfm||d.cfm<=0)return;
var sizeStr=dSzStr(d);
var velOK=d._vel>=3&&d._vel<=10;
h+='<tr style="border-bottom:1px solid #ddd;'+(velOK?'':'background:#FFEBEE;')+'">';
h+='<td style="padding:2px 4px;">'+d.tag+'</td>';
h+='<td>'+d.type.toUpperCase()+'</td>';
h+='<td>'+sizeStr+'</td>';
h+='<td style="text-align:center;color:#1565C0;">'+(d.elev||'-')+'</td>';
h+='<td style="text-align:center;">'+(d.length||'-')+'</td>';
h+='<td style="text-align:center;font-weight:600;">'+d.cfm+'</td>';
h+='<td style="text-align:center;'+(velOK?'color:#2E7D32':'color:#c62828')+'">'+(d._vel||0)+'</td>';
h+='<td style="text-align:center;">'+(d._frictionLoss||0)+'</td>';
h+='<td style="text-align:center;">'+(d._fittingLoss||0)+'</td>';
h+='<td style="text-align:center;font-weight:700;">'+(d._spLoss||0)+'</td>';
h+='<td style="text-align:center;color:#6A1B9A;">'+(d._sheetArea||'-')+'</td>';
h+='<td style="text-align:center;">'+((d._damperPct||100))+'%</td>';
h+='</tr>';
});
h+='</tbody></table>';
// System totals
h+='<div style="margin-top:8px;padding:6px;background:#C8E6C9;border-radius:4px;">';
// Total sheet metal area
var totalSheetArea=0,totalDuctLen=0;
D.forEach(function(d){if(d._sheetArea)totalSheetArea+=d._sheetArea;if(d.length)totalDuctLen+=parseFloat(d.length)||0;});
h+='<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px;">';
h+='<div style="background:#E3F2FD;padding:6px;border-radius:4px;text-align:center;"><div style="font-size:0.6rem;color:#1565C0;">Total Sheet Metal</div><div style="font-weight:700;font-size:0.95rem;">'+totalSheetArea.toFixed(1)+' m²</div><div style="font-size:0.55rem;">'+Math.round(totalSheetArea*10.764)+' sq.ft</div></div>';
h+='<div style="background:#E8F5E9;padding:6px;border-radius:4px;text-align:center;"><div style="font-size:0.6rem;color:#2E7D32;">Total Duct Length</div><div style="font-weight:700;font-size:0.95rem;">'+totalDuctLen.toFixed(1)+' m</div></div>';
h+='<div style="background:#FFF3E0;padding:6px;border-radius:4px;text-align:center;"><div style="font-size:0.6rem;color:#E65100;">Duct Segments</div><div style="font-weight:700;font-size:0.95rem;">'+ductCount+'</div></div>';
h+='<div style="background:#F3E5F5;padding:6px;border-radius:4px;text-align:center;"><div style="font-size:0.6rem;color:#6A1B9A;">Insulation Area</div><div style="font-weight:700;font-size:0.95rem;">'+(totalSheetArea*1.1).toFixed(1)+' m²</div><div style="font-size:0.55rem;">+10% wrap</div></div>';
h+='</div>';
h+='<strong>System Static Pressure Summary:</strong><br>';
var spData=calcTotalSP();
Object.keys(spData.sysTotals).forEach(function(sys){
var t=spData.sysTotals[sys];
var ds=DUCT_SYS[sys];
h+='<span style="margin-right:12px;font-size:0.72rem;"><strong style="color:'+(ds?ds.col:'#333')+'">'+(ds?ds.name:sys)+':</strong> ';
h+='Friction: '+t.friction.toFixed(1)+'Pa + Fittings: '+t.fitting.toFixed(1)+'Pa = <strong>'+t.total.toFixed(1)+'Pa</strong>';
h+=' ('+t.count+' segments, Peak CFM: '+t.totalCFM+')</span><br>';
});
h+='<br><strong>Terminal Pressure Loss: '+(spData.termSP||0)+' Pa</strong>';
h+='</div>';
}
h+='</div>';

// AHU SYSTEM BREAKDOWN
if(ahuSystems&&Object.keys(ahuSystems).length>0){
h+='<div style="background:#FFF3E0;padding:12px;border-radius:8px;margin-bottom:12px;">';
h+='<h3 style="color:#E65100;font-size:0.9rem;margin-bottom:8px;">🏭 AHU / Equipment System Summary</h3>';
h+='<table style="width:100%;font-size:0.68rem;border-collapse:collapse;">';
h+='<thead><tr style="background:#E65100;color:#fff;"><th style="padding:4px;">AHU System</th><th>Type</th><th>Total CFM</th><th>Max CFM</th><th>Duct Segs</th><th>Duct Length(m)</th><th>Fittings</th><th>Terminals</th><th>Total ΔP (Pa)</th><th>Status</th></tr></thead><tbody>';
Object.keys(ahuSystems).forEach(function(sysKey){
var sys=ahuSystems[sysKey];
var ds=DUCT_SYS[sys.type];
var statusOK=sys.totalCFM>0;
h+='<tr style="border-bottom:1px solid #ddd;'+(statusOK?'':'background:#FFEBEE;')+'">';
h+='<td style="padding:3px 6px;font-weight:700;color:'+(ds?ds.col:'#333')+'">'+sys.name+'</td>';
h+='<td>'+(ds?ds.name:sys.type)+'</td>';
h+='<td style="text-align:center;font-weight:700;font-size:0.8rem;">'+sys.totalCFM+'</td>';
h+='<td style="text-align:center;">'+sys.maxCFM+'</td>';
h+='<td style="text-align:center;">'+sys.ducts.length+'</td>';
h+='<td style="text-align:center;">'+sys.ductLen.toFixed(1)+'</td>';
h+='<td style="text-align:center;">'+sys.fittingCount+'</td>';
h+='<td style="text-align:center;">'+sys.terminals.length+'</td>';
h+='<td style="text-align:center;font-weight:700;color:#c62828;">'+sys.totalSP.toFixed(1)+'</td>';
h+='<td style="text-align:center;">'+(statusOK?'<span style="color:#2E7D32;">✅</span>':'<span style="color:#c62828;">⚠ No CFM</span>')+'</td>';
h+='</tr>';
// Show terminals for this system
if(sys.terminals.length>0){
h+='<tr><td colspan="10" style="padding:4px 20px;background:#FFF8E1;">';
h+='<strong style="font-size:0.65rem;">Air Terminals:</strong> ';
sys.terminals.forEach(function(t,ti){
h+='<span style="font-size:0.62rem;margin-right:8px;">['+t.tag+'] '+t.cfm+' CFM'+(t.sp?' ΔP:'+t.sp+'Pa':'')+(t.damper<100?' 🔧'+t.damper+'%':'')+''+(ti<sys.terminals.length-1?', ':'')+'</span>';
});
h+='</td></tr>';
}
});
h+='</tbody></table>';
// AHU Selection guidance
h+='<div style="margin-top:8px;padding:6px;background:#E8F5E9;border-radius:4px;font-size:0.7rem;">';
h+='<strong>💡 AHU Selection Guide:</strong><br>';
Object.keys(ahuSystems).forEach(function(sysKey){
var sys=ahuSystems[sysKey];
if(sys.totalCFM>0){
var ahuCFM=Math.round(sys.totalCFM*1.1); // 10% safety factor
var ahuSP=Math.round((sys.totalSP+50)*10)/10; // +50Pa for coil/filter
h+='<span style="margin-right:10px;"><strong>'+sys.name+':</strong> Select AHU ≥ '+ahuCFM+' CFM @ '+ahuSP+' Pa ESP (incl. filter+coil ~50Pa)</span><br>';
}
});
h+='</div></div>';
}
// PLUMBING section  
if(plumb.fxList.length>0){
h+='<div style="background:#E3F2FD;padding:10px;border-radius:8px;margin-bottom:12px;">';
h+='<h3 style="color:#0D47A1;font-size:0.85rem;margin-bottom:8px;">🚿 Plumbing - Fixture Summary</h3>';
h+='<table style="width:100%;font-size:0.7rem;border-collapse:collapse;">';
h+='<thead><tr style="background:#1565C0;color:#fff;"><th style="padding:4px 6px;">Fixture</th><th>Count</th><th>FU/Unit</th><th>Total FU</th><th>Elevation</th></tr></thead><tbody>';
Object.keys(plumb.fixtures).forEach(function(k){
var f=plumb.fixtures[k];
h+='<tr style="border-bottom:1px solid #ddd;"><td style="padding:3px 6px;">'+f.name+'</td><td style="text-align:center;">'+f.count+'</td><td style="text-align:center;">'+f.fu+'</td><td style="text-align:center;font-weight:700;">'+(f.count*f.fu).toFixed(1)+'</td><td style="text-align:center;">'+f.elev+'mm</td></tr>';
});
h+='<tr style="background:#E8F5E9;font-weight:700;"><td style="padding:4px 6px;">TOTAL</td><td style="text-align:center;">'+plumb.fxList.length+'</td><td></td><td style="text-align:center;color:#1B5E20;">'+plumb.totalFU.toFixed(1)+'</td><td></td></tr>';
h+='</tbody></table></div>';

// Water Demand
h+='<div style="background:#FFF3E0;padding:10px;border-radius:8px;margin-bottom:12px;">';
h+='<h3 style="color:#E65100;font-size:0.85rem;margin-bottom:8px;">💧 Water Supply Demand (Hunter\'s Curve)</h3>';
h+='<table style="width:100%;font-size:0.72rem;border-collapse:collapse;">';
h+='<thead><tr style="background:#E65100;color:#fff;"><th style="padding:4px 6px;">System</th><th>FU</th><th>Flow (GPM)</th><th>Flow (L/s)</th><th>Run Height</th><th>Main Pipe</th></tr></thead><tbody>';
h+='<tr style="background:#E3F2FD;"><td style="padding:3px 6px;font-weight:600;">🔵 CWS - Cold Water</td><td style="text-align:center;">'+plumb.cwsFU+'</td><td style="text-align:center;">'+plumb.cwsGPM+'</td><td style="text-align:center;">'+plumb.cwsLPS+'</td><td style="text-align:center;">3000mm</td><td style="text-align:center;font-weight:700;">Ø'+plumb.cwsPipe+'mm</td></tr>';
h+='<tr style="background:#FFEBEE;"><td style="padding:3px 6px;font-weight:600;">🔴 HWS - Hot Water</td><td style="text-align:center;">'+plumb.hwsFU+'</td><td style="text-align:center;">'+plumb.hwsGPM+'</td><td style="text-align:center;">'+plumb.hwsLPS+'</td><td style="text-align:center;">2800mm</td><td style="text-align:center;font-weight:700;">Ø'+plumb.hwsPipe+'mm</td></tr>';
h+='<tr style="background:#FFCDD2;"><td style="padding:3px 6px;font-weight:600;">🔴 FWS - Fire Water</td><td style="text-align:center;">'+plumb.fwsFU+'</td><td style="text-align:center;">'+plumb.fwsGPM+'</td><td style="text-align:center;">'+plumb.fwsLPS+'</td><td style="text-align:center;">3100mm</td><td style="text-align:center;font-weight:700;">Ø'+plumb.fwsPipe+'mm</td></tr>';
h+='<tr style="background:#C8E6C9;font-weight:700;"><td style="padding:4px 6px;">TOTAL DEMAND</td><td style="text-align:center;">'+plumb.totalFU.toFixed(1)+'</td><td style="text-align:center;">'+plumb.totalGPM+'</td><td style="text-align:center;">'+plumb.totalLPS+'</td><td></td><td style="text-align:center;color:#1B5E20;">Ø'+plumb.mainPipe+'mm</td></tr>';
h+='</tbody></table></div>';

// Pressure Calculation
h+='<div style="background:#F3E5F5;padding:10px;border-radius:8px;margin-bottom:12px;">';
h+='<h3 style="color:#6A1B9A;font-size:0.85rem;margin-bottom:8px;">📊 Pressure Requirement</h3>';
h+='<table style="width:100%;font-size:0.72rem;border-collapse:collapse;">';
h+='<tr style="border-bottom:1px solid #ddd;"><td style="padding:3px 6px;">Static Head ('+plumb.highestRun.toFixed(1)+'m)</td><td style="text-align:right;font-weight:600;">'+plumb.staticP+' kPa</td></tr>';
h+='<tr style="border-bottom:1px solid #ddd;"><td style="padding:3px 6px;">Friction Loss ('+plumb.pipeLenTotal+'m pipe)</td><td style="text-align:right;font-weight:600;">'+plumb.frictionP+' kPa</td></tr>';
h+='<tr style="border-bottom:1px solid #ddd;"><td style="padding:3px 6px;">Fittings Allowance (30%)</td><td style="text-align:right;font-weight:600;">'+plumb.fittingsP+' kPa</td></tr>';
h+='<tr style="border-bottom:1px solid #ddd;"><td style="padding:3px 6px;">Min Fixture Pressure</td><td style="text-align:right;font-weight:600;">'+plumb.minFixtureP+' kPa</td></tr>';
h+='<tr style="background:#E1BEE7;font-weight:700;"><td style="padding:4px 6px;">TOTAL PRESSURE REQUIRED</td><td style="text-align:right;color:#6A1B9A;font-size:0.85rem;">'+plumb.totalPressure+' kPa ('+(plumb.totalPressure/100).toFixed(1)+' bar)</td></tr>';
h+='</table></div>';

// Pipe & Valve Summary
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">';
h+='<div style="background:#ECEFF1;padding:8px;border-radius:6px;">';
h+='<h4 style="font-size:0.78rem;color:#37474F;">🔧 Pipes: '+plumb.pipeCount+'</h4>';
h+='<p style="font-size:0.68rem;color:#666;">Total run: '+plumb.pipeLenTotal+'m</p></div>';
h+='<div style="background:#ECEFF1;padding:8px;border-radius:6px;">';
h+='<h4 style="font-size:0.78rem;color:#37474F;">🔩 Valves</h4>';
var vk=Object.keys(plumb.valveCount);
if(vk.length){vk.forEach(function(k){h+='<p style="font-size:0.65rem;">'+k+': '+plumb.valveCount[k]+'</p>';});}
else{h+='<p style="font-size:0.65rem;color:#999;">No valves placed</p>';}
h+='</div></div>';

// GT/LS
if(plumb.gtList.length||plumb.lsList.length){
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">';
if(plumb.gtList.length){
h+='<div style="background:#FFF3E0;padding:8px;border-radius:6px;">';
h+='<h4 style="font-size:0.78rem;color:#E65100;">🛢 Grease Traps: '+plumb.gtList.length+'</h4>';
plumb.gtList.forEach(function(g){h+='<p style="font-size:0.65rem;">['+g.tag+'] '+g.name+' ('+g.cap+'L)</p>';});
h+='</div>';}
if(plumb.lsList.length){
h+='<div style="background:#E3F2FD;padding:8px;border-radius:6px;">';
h+='<h4 style="font-size:0.78rem;color:#0D47A1;">⬆ Lifting Stations: '+plumb.lsList.length+'</h4>';
plumb.lsList.forEach(function(l){h+='<p style="font-size:0.65rem;">['+l.tag+'] '+l.name+' ('+l.hp+'HP)</p>';});
h+='</div>';}
h+='</div>';}
}else{
h+='<div style="background:#FFF9C4;padding:10px;border-radius:8px;margin-bottom:12px;">';
h+='<p style="color:#F57F17;font-size:0.8rem;">⚠ No plumbing fixtures placed. Add fixtures to get plumbing calculations.</p></div>';
}


// CONNECTION VALIDATION ERRORS
if(plumb&&plumb.connErrors&&plumb.connErrors.length>0){
h+='<div style="background:#FFEBEE;padding:12px;border-radius:8px;margin-bottom:12px;border:2px solid #EF5350;">';
h+='<h3 style="color:#C62828;font-size:0.9rem;margin-bottom:8px;">⛔ Connection Errors ('+plumb.connErrors.length+')</h3>';
h+='<table style="width:100%;font-size:0.68rem;border-collapse:collapse;">';
h+='<thead><tr style="background:#C62828;color:#fff;"><th style="padding:3px;">Tag</th><th>Fixture</th><th>Wrong Pipe</th><th>Correction</th></tr></thead><tbody>';
plumb.connErrors.forEach(function(e){
h+='<tr style="border-bottom:1px solid #FFCDD2;"><td style="padding:3px;font-weight:600;">'+e.tag+'</td>';
h+='<td>'+e.fixture+'</td>';
h+='<td style="color:#C62828;font-weight:600;">'+e.pipeName+' ('+e.pipe+')</td>';
h+='<td style="font-size:0.63rem;">'+e.msg+'</td></tr>';
});
h+='</tbody></table>';
h+='<p style="margin-top:6px;font-size:0.68rem;color:#B71C1C;"><strong>Rules:</strong> WC/Urinal drains → SOL only | Basins/Sinks/Showers → WST only | FWS is fire supply only — never fixture drain</p>';
h+='</div>';
}

// BOOSTER PUMP REQUIREMENT
if(plumb&&plumb.boosterPump&&plumb.boosterPump.needed){
var bp=plumb.boosterPump;
h+='<div style="background:#FFF3E0;padding:12px;border-radius:8px;margin-bottom:12px;border:2px solid #FF9800;">';
h+='<h3 style="color:#E65100;font-size:0.9rem;margin-bottom:8px;">🔧 Booster Pump Required</h3>';
h+='<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:8px;">';
h+='<div style="background:#FFE0B2;padding:8px;border-radius:6px;text-align:center;"><div style="font-size:0.6rem;color:#E65100;">Pump Head</div><div style="font-size:1rem;font-weight:700;">'+bp.headM+' m</div><div style="font-size:0.6rem;">'+bp.head+' kPa</div></div>';
h+='<div style="background:#FFE0B2;padding:8px;border-radius:6px;text-align:center;"><div style="font-size:0.6rem;color:#E65100;">Flow Rate</div><div style="font-size:1rem;font-weight:700;">'+bp.flow+' L/s</div><div style="font-size:0.6rem;">'+bp.flowLPM+' LPM</div></div>';
h+='<div style="background:#FFE0B2;padding:8px;border-radius:6px;text-align:center;"><div style="font-size:0.6rem;color:#E65100;">Fixtures</div><div style="font-size:1rem;font-weight:700;">'+bp.fixtures+'</div></div>';
h+='<div style="background:#FFE0B2;padding:8px;border-radius:6px;text-align:center;"><div style="font-size:0.6rem;color:#E65100;">System P</div><div style="font-size:1rem;font-weight:700;">'+(plumb.systemPressure||0).toFixed(0)+' kPa</div></div>';
h+='</div>';
// High pressure fixture list
h+='<table style="width:100%;font-size:0.68rem;border-collapse:collapse;">';
h+='<thead><tr style="background:#E65100;color:#fff;"><th style="padding:3px;">Tag</th><th>Variant</th><th>Flow L/s</th><th>Req Pressure</th><th>FU</th><th>Note</th></tr></thead><tbody>';
plumb.highPressureFixtures.forEach(function(hf){
h+='<tr style="border-bottom:1px solid #FFE0B2;"><td style="padding:3px;font-weight:600;">'+hf.tag+'</td>';
h+='<td>'+hf.variant+'</td>';
h+='<td style="text-align:center;">'+hf.flow+'</td>';
h+='<td style="text-align:center;font-weight:700;color:#C62828;">'+hf.reqPressure+' kPa</td>';
h+='<td style="text-align:center;">'+hf.fu+'</td>';
h+='<td style="font-size:0.6rem;">'+hf.note+'</td></tr>';
});
h+='</tbody></table>';
h+='</div>';
}

// FIXTURE CONNECTION SUMMARY with elevations
if(plumb&&plumb.fxList&&plumb.fxList.length>0){
h+='<div style="background:#F3E5F5;padding:12px;border-radius:8px;margin-bottom:12px;">';
h+='<h3 style="color:#6A1B9A;font-size:0.85rem;margin-bottom:8px;">📐 Fixture Elevation & Connection Details</h3>';
h+='<table style="width:100%;font-size:0.65rem;border-collapse:collapse;">';
h+='<thead><tr style="background:#6A1B9A;color:#fff;"><th style="padding:3px;">Tag</th><th>Fixture</th><th>Variant</th><th>FU</th><th>Elevation</th><th>Inlet</th><th>Outlet</th><th>Connections</th></tr></thead><tbody>';
plumb.fxList.forEach(function(fx){
var info=PLUMB_FIX[fx.type];
if(!info)return;
var inlets=[],outlets=[];
if(info.connectors){
info.connectors.forEach(function(c){
var csys=PIPE_SYS[c.type];
var sysName=csys?csys.name:c.type;
if(csys&&csys.isSupply){inlets.push(c.type+' Ø'+c.size+'@'+c.elev+'mm');}
else{outlets.push(c.type+' Ø'+c.size+(c.elev>0?'@'+c.elev+'mm':''));}
});
}
h+='<tr style="border-bottom:1px solid #E1BEE7;"><td style="padding:3px;font-weight:600;">'+fx.tag+'</td>';
h+='<td>'+fx.name+'</td><td style="font-size:0.6rem;">'+fx.variant+'</td>';
h+='<td style="text-align:center;">'+fx.fu+'</td>';
h+='<td style="text-align:center;color:#1565C0;">'+fx.elev+' mm</td>';
h+='<td style="font-size:0.6rem;color:#1565C0;">'+inlets.join(', ')+'</td>';
h+='<td style="font-size:0.6rem;color:#4E342E;">'+outlets.join(', ')+'</td>';
h+='<td style="font-size:0.6rem;">'+(info.connectors?info.connectors.length:0)+' pts</td></tr>';
});
h+='</tbody></table>';
h+='</div>';
}


// AUTO-BALANCE RESULTS
if(balanceResults&&balanceResults.terminals&&balanceResults.terminals.length>0){
h+='<div style="background:#E8EAF6;padding:12px;border-radius:8px;margin-bottom:12px;">';
h+='<h3 style="color:#283593;font-size:0.9rem;margin-bottom:8px;">⚖️ Auto-Balance Results</h3>';

// Index run highlight
if(balanceResults.indexRun){
var ir=balanceResults.indexRun;
h+='<div style="background:#C5CAE9;padding:8px;border-radius:6px;margin-bottom:8px;font-size:0.75rem;">';
h+='<strong>🔴 Index Run:</strong> '+ir.tag+' | CFM: '+ir.cfm+' | Total ΔP: <strong>'+ir.totalSP+' Pa</strong>';
h+=' (Terminal: '+ir.termSP+' Pa + Duct: '+ir.ductSP+' Pa)</div>';
}

// Terminal balance table
h+='<table style="width:100%;font-size:0.65rem;border-collapse:collapse;margin-top:6px;">';
h+='<thead><tr style="background:#283593;color:#fff;"><th style="padding:3px 4px;">Tag</th><th>Type</th><th>CFM</th><th>Size</th><th>Neck</th><th>Term ΔP</th><th>Duct ΔP</th><th>Total ΔP</th><th>Damper %</th><th>Status</th></tr></thead><tbody>';
balanceResults.terminals.forEach(function(t){
var isIdx=(balanceResults.indexRun&&t.id===balanceResults.indexRun.id);
var bgc=isIdx?'background:#FFECB3;':t.needsDamper?'background:#FFCDD2;':'';
// Get sized terminal info
var it=IT.find(function(i){return i.id===t.id});
var sizeStr=it?it.size||'-':'-';
var neckStr=it&&it._neckSize?'Ø'+it._neckSize:'-';
h+='<tr style="border-bottom:1px solid #ddd;'+bgc+'">';
h+='<td style="padding:2px 4px;font-weight:600;">'+t.tag+'</td>';
h+='<td>'+t.tp+'</td>';
h+='<td style="text-align:center;font-weight:700;">'+t.cfm+'</td>';
h+='<td style="text-align:center;">'+sizeStr+'</td>';
h+='<td style="text-align:center;">'+neckStr+'</td>';
h+='<td style="text-align:center;">'+t.termSP+'</td>';
h+='<td style="text-align:center;">'+t.ductSP+'</td>';
h+='<td style="text-align:center;font-weight:700;">'+t.totalSP+'</td>';
h+='<td style="text-align:center;font-weight:700;color:'+(t.damperPct<80?'#C62828':'#2E7D32')+'">'+t.damperPct+'%</td>';
h+='<td style="text-align:center;">'+(isIdx?'<span style="background:#FF8F00;color:#fff;padding:1px 4px;border-radius:3px;font-size:0.55rem;">INDEX</span>':t.needsDamper?'<span style="background:#D32F2F;color:#fff;padding:1px 4px;border-radius:3px;font-size:0.55rem;">NEED VCD</span>':'<span style="background:#2E7D32;color:#fff;padding:1px 4px;border-radius:3px;font-size:0.55rem;">OK</span>')+'</td>';
h+='</tr>';
});
h+='</tbody></table>';

// Missing dampers warning
if(balanceResults.missingDampers.length>0){
h+='<div style="margin-top:8px;padding:8px;background:#FFCDD2;border-radius:6px;font-size:0.72rem;">';
h+='<strong style="color:#C62828;">⚠️ Additional Dampers Required ('+balanceResults.missingDampers.length+'):</strong><br>';
balanceResults.missingDampers.forEach(function(md){
h+='<span style="margin-right:8px;">• '+md.tag+' ('+md.cfm+' CFM, deficit: '+md.spDeficit.toFixed(1)+' Pa)</span>';
});
h+='</div>';
}

// Summary
h+='<div style="margin-top:8px;padding:8px;background:#C5CAE9;border-radius:6px;font-size:0.72rem;">';
h+='<strong>Summary:</strong> '+balanceResults.terminals.length+' terminals balanced';
h+=' | Total Design CFM: <strong>'+balanceResults.totalDesignCFM+'</strong>';
if(balanceResults.indexRun)h+=' | Index Run ΔP: <strong>'+balanceResults.indexRun.totalSP+' Pa</strong>';
h+='</div>';

h+='</div>';
}

h+='<div style="text-align:right;margin-top:8px;"><button onclick="document.getElementById(\'calcResultPopup\').remove()" style="padding:8px 20px;background:#00695C;color:#fff;border:none;border-radius:6px;cursor:pointer;font-family:Outfit;font-weight:600;">Close</button></div>';

m.innerHTML=h;
document.body.appendChild(m);
}
// DRAWING ENGINE
function drawDuctLine(x1,y1,x2,y2,hw,col,isDash){
// SINGLE-LINE DUCT DRAWING (pipe-style)
var dx=x2-x1,dy=y2-y1,len=Math.sqrt(dx*dx+dy*dy);
if(len<1)return;
// Main line
cx.strokeStyle=col;
cx.lineWidth=lwThin();
if(isDash){cx.setLineDash([8/zm,4/zm]);cx.globalAlpha=0.7;}
else{cx.setLineDash([]);}
cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke();
cx.setLineDash([]);cx.globalAlpha=1;
}
function drawRoundDuct(x1,y1,x2,y2,hw,col){
// Single-line for round ducts too
drawDuctLine(x1,y1,x2,y2,hw,col,false);
}
// Draw duct with full annotation (size, CFM, pressure)


// ═══════════════════════════════════════════════════════════════
// PIPE RISER / SHAFT SECTION (Top View = circles with system colors)
// ═══════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════
// FLOW DIRECTION ARROWS on pipes
// ═══════════════════════════════════════════════════════════════
var FLOW_ARROWS=[];
var flowArrowCounter=1;

function placeFlowArrow(){
cancelAllModes();
tool={t:'flowArrow',s:null};
document.getElementById('cMode').textContent='➤ Click on a pipe to place flow direction arrow';
}

function drawFlowArrow(fa){
if(typeof PIPE_SYS==='undefined')return;
cx.save();
var sys=PIPE_SYS[fa.sys];
if(!sys)sys={col:'#333'};
cx.translate(fa.x,fa.y);
cx.rotate(fa.angle);
var sz=8/zm;
// Arrow triangle
cx.fillStyle=sys.col;
cx.globalAlpha=0.9;
cx.beginPath();
cx.moveTo(sz,0);cx.lineTo(-sz/2,-sz*0.6);cx.lineTo(-sz/2,sz*0.6);
cx.closePath();cx.fill();
// Outline
cx.strokeStyle='#fff';cx.lineWidth=lwMed();cx.stroke();
cx.globalAlpha=1;
// System label
cx.font='bold '+((ductSubLabelSize-1)/zm)+'px JetBrains Mono';
cx.fillStyle=sys.col;cx.textAlign='center';
cx.fillText(fa.sys,0,-sz-2/zm);
cx.restore();
}

// ═══════════════════════════════════════════════════════════════
// PIPE DROP / RISE SYMBOLS at elevation changes
// ═══════════════════════════════════════════════════════════════
var PIPE_DROPS=[];
var pipeDropCounter=1;

function placePipeDrop(){
cancelAllModes();
// Show menu: Drop Down or Rise Up
var m=document.createElement('div');
m.id='dropMenuPopup';
m.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #6A1B9A;border-radius:8px;padding:16px;box-shadow:0 4px 20px rgba(0,0,0,0.3);font-family:Outfit;min-width:300px;';
var h='<h3 style="color:#6A1B9A;margin-bottom:10px;">⤓ Pipe Drop / Rise Symbol</h3>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">';
h+='<div><label style="font-size:0.7rem;font-weight:600;">Direction</label>';
h+='<select id="dropDir" style="width:100%;padding:5px;border:1px solid #ccc;border-radius:4px;font-size:0.8rem;">';
h+='<option value="down">⤓ Drop Down</option><option value="up">⤒ Rise Up</option></select></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600;">Height (mm)</label>';
h+='<input id="dropHeight" type="number" value="3000" min="100" max="30000" step="100" style="width:100%;padding:5px;border:1px solid #ccc;border-radius:4px;font-size:0.8rem;"></div>';
h+='</div>';
h+='<div style="margin-bottom:10px;"><label style="font-size:0.7rem;font-weight:600;">System</label>';
h+='<select id="dropSys" style="width:100%;padding:5px;border:1px solid #ccc;border-radius:4px;">';
var allSys=['CWS','HWS','HWR','DOM','FLS','FWS','WST','SOL','VNT','RWP'];
allSys.forEach(function(sys){var ps=PIPE_SYS[sys];if(ps)h+='<option value="'+sys+'">'+sys+' — '+ps.abbr+'</option>';});
h+='</select></div>';
h+='<div style="display:flex;gap:8px;justify-content:flex-end;">';
h+='<button onclick="document.getElementById(\'dropMenuPopup\').remove()" style="padding:6px 16px;background:#eee;border:none;border-radius:4px;cursor:pointer;">Cancel</button>';
h+='<button onclick="confirmPipeDrop()" style="padding:6px 16px;background:#6A1B9A;color:#fff;border:none;border-radius:4px;font-weight:600;cursor:pointer;">Place</button>';
h+='</div>';
m.innerHTML=h;
document.body.appendChild(m);
}

function confirmPipeDrop(){
var dir=document.getElementById('dropDir').value;
var ht=parseInt(document.getElementById('dropHeight').value)||3000;
var sys=document.getElementById('dropSys').value;
document.getElementById('dropMenuPopup').remove();
tool={t:'pipeDrop',s:null};
window._pendDrop={dir:dir,height:ht,sys:sys};
document.getElementById('cMode').textContent=(dir==='down'?'⤓':'⤒')+' Click to place pipe '+(dir==='down'?'drop':'rise')+' — '+sys+' '+ht+'mm';
}

function drawPipeDrop(pd){
if(typeof PIPE_SYS==='undefined')return;
cx.save();
var sys=PIPE_SYS[pd.sys];
if(!sys)sys={col:'#6A1B9A'};
cx.translate(pd.x,pd.y);
var r=8/zm;
var isDown=pd.dir==='down';
// Circle
cx.strokeStyle=sys.col;cx.lineWidth=lwMed();
cx.beginPath();cx.arc(0,0,r,0,Math.PI*2);cx.stroke();
cx.fillStyle='rgba(255,255,255,0.85)';cx.fill();
// Arrow inside circle
cx.fillStyle=sys.col;cx.strokeStyle=sys.col;cx.lineWidth=lwThin();
if(isDown){
cx.beginPath();cx.moveTo(0,-r*0.5);cx.lineTo(0,r*0.5);cx.stroke();
cx.beginPath();cx.moveTo(0,r*0.5);cx.lineTo(-r*0.3,r*0.1);cx.moveTo(0,r*0.5);cx.lineTo(r*0.3,r*0.1);cx.stroke();
// X for drop
cx.beginPath();cx.moveTo(-r*0.35,-r*0.35);cx.lineTo(r*0.35,r*0.35);cx.moveTo(r*0.35,-r*0.35);cx.lineTo(-r*0.35,r*0.35);cx.stroke();
}else{
cx.beginPath();cx.moveTo(0,r*0.5);cx.lineTo(0,-r*0.5);cx.stroke();
cx.beginPath();cx.moveTo(0,-r*0.5);cx.lineTo(-r*0.3,-r*0.1);cx.moveTo(0,-r*0.5);cx.lineTo(r*0.3,-r*0.1);cx.stroke();
// Dot for rise
cx.beginPath();cx.arc(0,0,2/zm,0,Math.PI*2);cx.fill();
}
// Labels — REMOVED: Use annotations instead
cx.restore();
}

// ═══════════════════════════════════════════════════════════════
// HIDE / SHOW PIPE LABELS (toggle repetitive size text)
// ═══════════════════════════════════════════════════════════════
var pipeLabelsHidden=false;

function togglePipeLabels(){
pipeLabelsHidden=!pipeLabelsHidden;
var btn=document.getElementById('tbHideLabels');
if(btn){
btn.textContent=pipeLabelsHidden?'👁‍🗨 Show':'👁 Labels';
btn.style.background=pipeLabelsHidden?'#FFEBEE':'';
}
document.getElementById('cMode').textContent=pipeLabelsHidden?'Pipe labels hidden (same-size duplicates)':'Pipe labels shown';
draw();
}

// ═══════════════════════════════════════════════════════════════
// CALCULATE / RECALCULATE PLUMBING BUTTON
// ═══════════════════════════════════════════════════════════════
function calcPlumbingBtn(){
// Run plumbing calculation and show results
calcDuctPressure(); // Also run duct calc
var plumb=calcPlumbing();
// Show results popup
var m=document.createElement('div');
m.id='plumbCalcPopup';
m.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #00695C;border-radius:10px;padding:16px;box-shadow:0 8px 32px rgba(0,0,0,0.3);font-family:Outfit;min-width:600px;max-width:750px;max-height:85vh;overflow-y:auto;';
var h='<h2 style="color:#00695C;margin-bottom:12px;">🔄 Plumbing Calculation Results</h2>';
if(plumb){
// Summary cards
h+='<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px;">';
h+='<div style="background:#E3F2FD;padding:8px;border-radius:6px;text-align:center;"><div style="font-size:0.6rem;color:#1565C0;">Total FU</div><div style="font-weight:700;font-size:1.1rem;">'+(plumb.totalFU||0)+'</div></div>';
h+='<div style="background:#E8F5E9;padding:8px;border-radius:6px;text-align:center;"><div style="font-size:0.6rem;color:#2E7D32;">Total Flow</div><div style="font-weight:700;font-size:1.1rem;">'+(plumb.totalLPS||0)+' L/s</div></div>';
h+='<div style="background:#FFF3E0;padding:8px;border-radius:6px;text-align:center;"><div style="font-size:0.6rem;color:#E65100;">Pressure</div><div style="font-weight:700;font-size:1.1rem;">'+(plumb.totalPressure||0)+' kPa</div></div>';
h+='<div style="background:#FCE4EC;padding:8px;border-radius:6px;text-align:center;"><div style="font-size:0.6rem;color:#C62828;">Min Pipe</div><div style="font-weight:700;font-size:1.1rem;">'+(plumb.suggestedMainSize||'--')+' mm</div></div>';
h+='</div>';
// System breakdown
if(plumb.cwsFU>0||plumb.hwsFU>0||plumb.fwsFU>0){
h+='<table style="width:100%;font-size:0.72rem;border-collapse:collapse;margin-bottom:10px;">';
h+='<thead><tr style="background:#00695C;color:#fff;"><th style="padding:4px;">System</th><th>FU</th><th>Flow L/s</th><th>Pressure kPa</th><th>Min Main Ø</th></tr></thead><tbody>';
if(plumb.cwsFU>0)h+='<tr style="border-bottom:1px solid #ddd;"><td style="padding:3px;color:#1565C0;font-weight:600;">CWS</td><td style="text-align:center;">'+plumb.cwsFU+'</td><td style="text-align:center;">'+(plumb.cwsLPS||0)+'</td><td style="text-align:center;">'+(plumb.cwsPressure||plumb.totalPressure)+'</td><td style="text-align:center;">'+(plumb.cwsMainSize||'--')+'</td></tr>';
if(plumb.hwsFU>0)h+='<tr style="border-bottom:1px solid #ddd;"><td style="padding:3px;color:#C62828;font-weight:600;">HWS</td><td style="text-align:center;">'+plumb.hwsFU+'</td><td style="text-align:center;">'+(plumb.hwsLPS||0)+'</td><td style="text-align:center;">'+(plumb.hwsPressure||Math.round(plumb.totalPressure*0.9))+'</td><td style="text-align:center;">'+(plumb.hwsMainSize||'--')+'</td></tr>';
if(plumb.fwsFU>0)h+='<tr style="border-bottom:1px solid #ddd;"><td style="padding:3px;color:#F57C00;font-weight:600;">FWS</td><td style="text-align:center;">'+plumb.fwsFU+'</td><td style="text-align:center;">'+(plumb.fwsLPS||0)+'</td><td style="text-align:center;">'+(Math.round(plumb.totalPressure*1.2))+'</td><td style="text-align:center;">--</td></tr>';
h+='</tbody></table>';
}
// Fixture list
if(plumb.fixtureList&&plumb.fixtureList.length>0){
h+='<details style="margin-bottom:10px;"><summary style="cursor:pointer;font-weight:600;color:#00695C;">📋 Fixture Details ('+plumb.fixtureList.length+')</summary>';
h+='<table style="width:100%;font-size:0.68rem;border-collapse:collapse;margin-top:6px;">';
h+='<thead><tr style="background:#E0F2F1;"><th style="padding:3px;">Tag</th><th>Fixture</th><th>FU</th><th>Flow L/s</th><th>Elev mm</th><th>Inlet</th><th>Outlet</th></tr></thead><tbody>';
plumb.fixtureList.forEach(function(f){
h+='<tr style="border-bottom:1px solid #eee;"><td style="padding:2px 4px;">'+f.tag+'</td><td>'+f.name+'</td><td style="text-align:center;">'+f.fu+'</td><td style="text-align:center;">'+f.flow+'</td><td style="text-align:center;color:#1565C0;">'+f.elev+'</td><td style="color:#1565C0;">'+f.inlet+'</td><td style="color:#795548;">'+f.outlet+'</td></tr>';
});
h+='</tbody></table></details>';
}
// Connection errors
if(plumb.connErrors&&plumb.connErrors.length>0){
h+='<div style="background:#FFEBEE;padding:8px;border-radius:6px;margin-bottom:10px;">';
h+='<strong style="color:#C62828;">⚠ Connection Errors ('+plumb.connErrors.length+'):</strong>';
h+='<ul style="margin:4px 0 0 16px;font-size:0.7rem;">';
plumb.connErrors.forEach(function(e){h+='<li>'+e.tag+': '+e.msg+'</li>';});
h+='</ul></div>';
}
}else{
h+='<p style="color:#666;padding:16px;">No plumbing fixtures found. Place fixtures and connect pipes first.</p>';
}
h+='<div style="text-align:right;margin-top:10px;"><button onclick="document.getElementById(\'plumbCalcPopup\').remove()" style="padding:8px 20px;background:#00695C;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:600;">Close</button></div>';
// Pipe sizing results
var autoSizedPipes=PP.filter(function(p){return p._suggestedSize>0;});
if(autoSizedPipes.length>0){
var pipeTbl='<details open style="margin-bottom:10px;"><summary style="cursor:pointer;font-weight:600;color:#1565C0;">\ud83d\udd27 Pipe Sizing Results ('+autoSizedPipes.length+' pipes)</summary>';
pipeTbl+='<table style="width:100%;font-size:0.68rem;border-collapse:collapse;margin-top:6px;">';
pipeTbl+='<thead><tr style="background:#1565C0;color:#fff;"><th style="padding:3px;">Tag</th><th>System</th><th>Current \u00D8</th><th>Required \u00D8</th><th>FU</th><th>Status</th></tr></thead><tbody>';
autoSizedPipes.forEach(function(p){
var ok=p.size>=p._suggestedSize;
pipeTbl+='<tr style="border-bottom:1px solid #eee;background:'+(ok?'#E8F5E9':'#FFEBEE')+';"><td style="padding:2px 4px;">'+p.tag+'</td><td style="color:'+(PIPE_SYS[p.sys]?PIPE_SYS[p.sys].col:'#333')+';font-weight:600;">'+p.sys+'</td><td style="text-align:center;">\u00D8'+p.size+'</td><td style="text-align:center;font-weight:700;">\u00D8'+p._suggestedSize+'</td><td style="text-align:center;">'+(p._serveFU||0)+'</td><td style="text-align:center;">'+(ok?'\u2705 OK':'\u26a0 Undersized')+'</td></tr>';
});
pipeTbl+='</tbody></table></details>';
h=h.replace('Close</button></div>',pipeTbl+'Close</button></div>');
}
// Pressure breakdown
if(plumb){
var pBreak='<div style="background:#E3F2FD;padding:10px;border-radius:6px;margin-bottom:10px;border:1px solid #1565C0;">';
pBreak+='<h4 style="color:#1565C0;margin-bottom:6px;">Pressure Breakdown</h4>';
pBreak+='<table style="width:100%;font-size:0.72rem;border-collapse:collapse;">';
pBreak+='<tr style="border-bottom:1px solid #ddd;"><td style="padding:3px;">Static Head</td><td style="text-align:right;font-weight:600;">'+(plumb.staticP||0)+' kPa</td></tr>';
pBreak+='<tr style="border-bottom:1px solid #ddd;"><td style="padding:3px;">Friction Loss</td><td style="text-align:right;font-weight:600;">'+(plumb.frictionP||0)+' kPa</td></tr>';
pBreak+='<tr style="border-bottom:1px solid #ddd;"><td style="padding:3px;">Fittings (30%)</td><td style="text-align:right;font-weight:600;">'+(plumb.fittingsP||0)+' kPa</td></tr>';
pBreak+='<tr style="border-bottom:1px solid #ddd;"><td style="padding:3px;">Min Fixture Pressure</td><td style="text-align:right;font-weight:600;">100 kPa</td></tr>';
pBreak+='<tr style="background:#1565C0;color:#fff;"><td style="padding:4px;font-weight:700;">TOTAL REQUIRED</td><td style="text-align:right;font-weight:700;font-size:0.85rem;">'+(plumb.totalPressure||0)+' kPa</td></tr>';
pBreak+='</table></div>';
if(plumb.boosterPump){
pBreak+='<div style="background:#FFF3E0;padding:8px;border-radius:6px;margin-bottom:10px;border:1px solid #E65100;"><strong style="color:#E65100;">Booster Pump May Be Required</strong></div>';
}
h=h.replace('Close</button></div>',pBreak+'Close</button></div>');
}
m.innerHTML=h;
document.body.appendChild(m);
draw(); // Redraw to show inlet arrows etc
}

// ═══════════════════════════════════════════════════════════════
// PIPE BRANCH AUTO-CONNECT (transfer info when branching)
// ═══════════════════════════════════════════════════════════════
function findNearestPipe(x,y,maxDist){
var best=null,bestDist=maxDist||20;
PP.forEach(function(p){
var lsq=(p.end.x-p.start.x)**2+(p.end.y-p.start.y)**2;
if(lsq<1)return;
var t=Math.max(0,Math.min(1,((x-p.start.x)*(p.end.x-p.start.x)+(y-p.start.y)*(p.end.y-p.start.y))/lsq));
var px=p.start.x+t*(p.end.x-p.start.x),py=p.start.y+t*(p.end.y-p.start.y);
var d=Math.sqrt((x-px)**2+(y-py)**2);
if(d<bestDist){bestDist=d;best={pipe:p,t:t,px:px,py:py,dist:d};}
});
return best;
}

// Auto-detect elevation changes and place drop/rise symbols
function autoDetectElevChanges(){
var changes=[];
PP.forEach(function(p){
if(!p.elev)return;
// Check connected pipes at start
PP.forEach(function(op){
if(op===p||op.sys!==p.sys)return;
var d=Math.sqrt((p.start.x-op.end.x)**2+(p.start.y-op.end.y)**2);
if(d<15&&op.elev&&op.elev!==p.elev){
var diff=p.elev-op.elev;
changes.push({x:p.start.x,y:p.start.y,sys:p.sys,from:op.elev,to:p.elev,
dir:diff>0?'up':'down',height:Math.abs(diff)});
}
});
});
return changes;
}

var RISERS=[];FLOW_ARROWS=[];PIPE_DROPS=[];
var riserCounter=1;
var _showSpkCoverage=true; // Toggle sprinkler coverage circles ON/OFF
var _highlightCriticalPath=null; // Array of pipe tags for critical path highlighting
var _showDisconnectedPipes=false; // Show disconnected fire pipes
var _highlightCriticalPipe=null; // Pipe with highest pressure loss — highlighted on canvas
var _highlightMaxLossPipe=null; // Pipe with highest friction loss

function placeRiser(){
cancelAllModes();
// Show riser config popup
var existing=document.getElementById('riserPopup');
if(existing)existing.remove();
var m=document.createElement('div');
m.id='riserPopup';
m.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #00695C;border-radius:10px;padding:16px;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:400px;max-width:500px;max-height:80vh;overflow-y:auto;';
var h='<h3 style="color:#00695C;margin-bottom:10px;">⬤ Configure Pipe Riser / Shaft Section</h3>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">';
h+='<div><label style="font-size:0.7rem;font-weight:600;">Shaft Name</label>';
h+='<input id="riserName" value="Shaft-'+riserCounter+'" style="width:100%;padding:5px;border:1px solid #ccc;border-radius:4px;font-size:0.8rem;"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600;">Floor Level</label>';
h+='<input id="riserFloor" value="Ground" style="width:100%;padding:5px;border:1px solid #ccc;border-radius:4px;font-size:0.8rem;"></div>';
h+='</div>';
// Pipe selection grid
h+='<div style="margin-bottom:10px;"><label style="font-size:0.75rem;font-weight:700;color:#00695C;">Select Pipes in Shaft:</label></div>';
h+='<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;" id="riserPipeGrid">';
var allSys=['CWS','HWS','HWR','DOM','FLS','FWS','WST','SOL','VNT','RWP','CHWS','CHWR','DRN'];
allSys.forEach(function(sys){
var ps=PIPE_SYS[sys];
if(!ps)return;
h+='<label style="display:flex;align-items:center;gap:4px;padding:4px;background:#f5f5f5;border-radius:4px;font-size:0.7rem;cursor:pointer;">';
h+='<input type="checkbox" class="riserSysCheck" value="'+sys+'" data-col="'+ps.col+'"'+(sys==='CWS'||sys==='WST'||sys==='SOL'||sys==='VNT'?' checked':'')+' onchange="updateRiserPreview()">';
h+='<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:'+ps.col+';"></span>';
h+='<span>'+ps.abbr+' ('+sys+')</span>';
h+='<input type="number" class="riserSizeInput" data-sys="'+sys+'" value="'+(ps.isSupply?25:100)+'" min="15" max="300" step="5" style="width:40px;padding:2px;border:1px solid #ccc;border-radius:3px;font-size:0.65rem;text-align:center;" title="Pipe size Ø mm">';
h+='</label>';
});
h+='</div>';
// Preview
h+='<div style="margin-top:10px;background:#f0f0f0;border-radius:6px;padding:10px;text-align:center;" id="riserPreview"><canvas id="riserPrevCanvas" width="200" height="200" style="border:1px solid #ddd;border-radius:4px;background:#fff;"></canvas></div>';
h+='<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px;">';
h+='<button onclick="document.getElementById(\'riserPopup\').remove()" style="padding:6px 16px;background:#eee;border:none;border-radius:4px;cursor:pointer;">Cancel</button>';
h+='<button onclick="confirmPlaceRiser()" style="padding:6px 16px;background:#00695C;color:#fff;border:none;border-radius:4px;font-weight:600;cursor:pointer;">Place on Drawing</button>';
h+='</div>';
m.innerHTML=h;
document.body.appendChild(m);
setTimeout(updateRiserPreview,100);
}

function updateRiserPreview(){
var cv=document.getElementById('riserPrevCanvas');
if(!cv)return;
var ctx2=cv.getContext('2d');
ctx2.clearRect(0,0,200,200);
var checks=document.querySelectorAll('.riserSysCheck:checked');
var pipes=[];
checks.forEach(function(ch){
var sys=ch.value;
var sizeInput=document.querySelector('.riserSizeInput[data-sys="'+sys+'"]');
var size=parseInt(sizeInput?.value)||25;
pipes.push({sys:sys,size:size,col:ch.getAttribute('data-col')});
});
if(pipes.length===0)return;
// Layout pipes in circular arrangement
var cx2=100,cy2=100,baseR=50;
pipes.forEach(function(p,i){
var ang=(i/pipes.length)*Math.PI*2-Math.PI/2;
var r=pipes.length>1?baseR:0;
var px=cx2+Math.cos(ang)*r;
var py=cy2+Math.sin(ang)*r;
var pipeR=Math.max(5,p.size/8);
ctx2.beginPath();ctx2.arc(px,py,pipeR,0,Math.PI*2);
ctx2.fillStyle=p.col+'40';ctx2.fill();
ctx2.strokeStyle=p.col;ctx2.lineWidth=2;ctx2.stroke();
ctx2.font='bold 8px Outfit';ctx2.fillStyle=p.col;ctx2.textAlign='center';
ctx2.fillText(PIPE_SYS[p.sys]?.abbr||p.sys,px,py-pipeR-4);
ctx2.font='7px JetBrains Mono';ctx2.fillStyle='#333';
ctx2.fillText('Ø'+p.size,px,py+3);
});
// Shaft outline
ctx2.strokeStyle='#666';ctx2.lineWidth=1;ctx2.setLineDash([4,4]);
ctx2.strokeRect(10,10,180,180);
ctx2.setLineDash([]);
ctx2.font='bold 9px Outfit';ctx2.fillStyle='#666';ctx2.textAlign='center';
ctx2.fillText('SHAFT SECTION (TOP VIEW)',100,195);
}

function confirmPlaceRiser(){
var name=document.getElementById('riserName').value||'Shaft-'+riserCounter;
var floor=document.getElementById('riserFloor').value||'Ground';
var checks=document.querySelectorAll('.riserSysCheck:checked');
var pipes=[];
checks.forEach(function(ch){
var sys=ch.value;
var sizeInput=document.querySelector('.riserSizeInput[data-sys="'+sys+'"]');
var size=parseInt(sizeInput?.value)||25;
pipes.push({sys:sys,size:size,col:ch.getAttribute('data-col')});
});
if(pipes.length===0){alert('Select at least one pipe system');return;}
document.getElementById('riserPopup').remove();
riserCounter++;
tool={t:'riser',s:null};
pendRiser={name:name,floor:floor,pipes:pipes};
document.getElementById('cMode').textContent='Click to place riser "'+name+'" ('+pipes.length+' pipes)';
}

var pendRiser=null;

function drawRiser(r){
if(typeof PIPE_SYS==='undefined')return;
cx.save();
var sc=1;
var baseR=r.pipes.length>4?35:25;
// Shaft outline
cx.strokeStyle='#555';cx.lineWidth=lwMed();cx.setLineDash([3/zm,3/zm]);
cx.strokeRect(r.x-baseR*1.4/zm,r.y-baseR*1.4/zm,baseR*2.8/zm,baseR*2.8/zm);
cx.setLineDash([]);
// Pipes as circles
r.pipes.forEach(function(p,i){
var ang=(i/r.pipes.length)*Math.PI*2-Math.PI/2;
var rr=r.pipes.length>1?baseR/zm:0;
var px=r.x+Math.cos(ang)*rr;
var py=r.y+Math.sin(ang)*rr;
var pipeR=Math.max(4/zm,p.size/12/zm);
// Pipe circle
cx.beginPath();cx.arc(px,py,pipeR,0,Math.PI*2);
cx.fillStyle=p.col+'30';cx.fill();
cx.strokeStyle=p.col;cx.lineWidth=lwMed();cx.stroke();
// Cross for waste/soil pipes
var psys=PIPE_SYS[p.sys];
if(psys&&!psys.isSupply){
cx.beginPath();cx.moveTo(px-pipeR*0.7,py-pipeR*0.7);cx.lineTo(px+pipeR*0.7,py+pipeR*0.7);cx.stroke();
cx.beginPath();cx.moveTo(px+pipeR*0.7,py-pipeR*0.7);cx.lineTo(px-pipeR*0.7,py+pipeR*0.7);cx.stroke();
}
// System label
cx.font='bold '+Math.max(3,(ductSubLabelSize-1)/zm)+'px JetBrains Mono';cx.fillStyle=p.col;cx.textAlign='center';
cx.fillText(p.sys,px,py-pipeR-2/zm);
// Size label
cx.font=fsPx(3)+'px JetBrains Mono';cx.fillStyle='#333';
cx.fillText('Ø'+p.size,px,py+pipeR+5/zm);
});
// Shaft name
cx.font='bold '+(ductSubLabelSize/zm)+'px Outfit';cx.fillStyle='#00695C';cx.textAlign='center';
cx.fillText(r.name,r.x,r.y-baseR*1.4/zm-5/zm);
// Floor label
cx.font=Math.max(3,(ductSubLabelSize-1)/zm)+'px JetBrains Mono';cx.fillStyle='#666';
cx.fillText(r.floor,r.x,r.y+baseR*1.4/zm+8/zm);
cx.restore();
}

// Elevation Editor - double-click any duct/terminal to edit elevation
function showElevEditor(target,type){
var existing=document.getElementById('elevEditorPopup');
if(existing)existing.remove();
var curElev=target.elev||3000;
var m=document.createElement('div');
m.id='elevEditorPopup';
m.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #1565C0;border-radius:8px;padding:16px;box-shadow:0 4px 20px rgba(0,0,0,0.3);font-family:Outfit;min-width:300px;';
var h='<h3 style="color:#1565C0;margin-bottom:10px;font-size:0.9rem;">📐 Edit Elevation — '+(target.tag||'Element')+'</h3>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">';
h+='<div><label style="font-size:0.7rem;font-weight:600;">Elevation (mm)</label>';
h+='<input id="elevEditVal" type="number" value="'+curElev+'" min="0" max="30000" step="50" style="width:100%;padding:6px;border:2px solid #1565C0;border-radius:4px;font-size:0.85rem;"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600;">= Meters</label>';
h+='<input id="elevEditM" type="number" value="'+(curElev/1000).toFixed(2)+'" min="0" max="30" step="0.05" style="width:100%;padding:6px;border:2px solid #90CAF9;border-radius:4px;font-size:0.85rem;" onchange="document.getElementById(\'elevEditVal\').value=Math.round(this.value*1000)"></div>';
h+='</div>';
// Propagate option
h+='<div style="margin-bottom:10px;"><label style="font-size:0.7rem;"><input type="checkbox" id="elevPropCheck" checked> Propagate to connected elements</label></div>';
// Preset buttons
h+='<div style="display:flex;gap:4px;margin-bottom:12px;flex-wrap:wrap;">';
var presets=[2400,2700,3000,3300,3500,4000,4500,5000,6000,8000];
presets.forEach(function(p){
h+='<button onclick="document.getElementById(\'elevEditVal\').value='+p+';document.getElementById(\'elevEditM\').value='+(p/1000).toFixed(1)+';" style="padding:3px 8px;font-size:0.65rem;border:1px solid #90CAF9;border-radius:3px;background:'+(p===curElev?'#1565C0;color:#fff':'#E3F2FD')+';cursor:pointer;">'+p+'</button>';
});
h+='</div>';
h+='<div style="display:flex;gap:8px;justify-content:flex-end;">';
h+='<button onclick="document.getElementById(\'elevEditorPopup\').remove()" style="padding:6px 16px;background:#eee;border:none;border-radius:4px;cursor:pointer;">Cancel</button>';
h+='<button onclick="applyElevEdit(\''+type+'\','+target.id+','+'"'+(target.tag||'')+'"'+');" style="padding:6px 16px;background:#1565C0;color:#fff;border:none;border-radius:4px;font-weight:600;cursor:pointer;">Apply</button>';
h+='</div>';
m.innerHTML=h;
document.body.appendChild(m);
document.getElementById('elevEditVal').focus();
document.getElementById('elevEditVal').addEventListener('input',function(){
document.getElementById('elevEditM').value=(this.value/1000).toFixed(2);
});
}

function applyElevEdit(type,id,tag){
var newElev=parseInt(document.getElementById('elevEditVal').value)||3000;
var propagate=document.getElementById('elevPropCheck').checked;
svU();
if(type==='pipe'){
var pp=PP.find(function(p){return p.id===id;});
if(pp){
pp.elev=newElev;
if(propagate){
PP.forEach(function(op){
if(op.sys!==pp.sys)return;
var d1=Math.sqrt(Math.pow(pp.end.x-op.start.x,2)+Math.pow(pp.end.y-op.start.y,2));
var d2=Math.sqrt(Math.pow(pp.start.x-op.end.x,2)+Math.pow(pp.start.y-op.end.y,2));
var d3=Math.sqrt(Math.pow(pp.end.x-op.end.x,2)+Math.pow(pp.end.y-op.end.y,2));
var d4=Math.sqrt(Math.pow(pp.start.x-op.start.x,2)+Math.pow(pp.start.y-op.start.y,2));
if(d1<15||d2<15||d3<15||d4<15)op.elev=newElev;
});
// Also update connected fixtures
PX.forEach(function(fx){
var df=Math.sqrt(Math.pow(fx.x-pp.end.x,2)+Math.pow(fx.y-pp.end.y,2));
var ds=Math.sqrt(Math.pow(fx.x-pp.start.x,2)+Math.pow(fx.y-pp.start.y,2));
if(df<30||ds<30)fx.elev_mm=newElev;
});
}
}
}else if(type==='duct'){
var d=D.find(function(dd){return dd.id===id;});
if(d){
d.elev=newElev;
// Propagate to connected ducts
if(propagate){
propagateElevation(d.end.x,d.end.y,newElev,{});
propagateElevation(d.start.x,d.start.y,newElev,{});
}
}
}else if(type==='item'){
var it=IT.find(function(i){return i.id===id;});
if(it){
it.elev=newElev;
// Propagate to connected ducts and chain through network
if(propagate){
D.forEach(function(d){
var dEnd=Math.sqrt(Math.pow(it.x-d.end.x,2)+Math.pow(it.y-d.end.y,2));
var dStart=Math.sqrt(Math.pow(it.x-d.start.x,2)+Math.pow(it.y-d.start.y,2));
if(dEnd<30||dStart<30){
d.elev=newElev;
propagateElevation(d.end.x,d.end.y,newElev,{});
propagateElevation(d.start.x,d.start.y,newElev,{});
}
});
// Also propagate to nearby IT items
IT.forEach(function(otherIt){
if(otherIt.id===it.id)return;
var dist=Math.sqrt(Math.pow(it.x-otherIt.x,2)+Math.pow(it.y-otherIt.y,2));
if(dist<30)otherIt.elev=newElev;
});
}
}
}
document.getElementById('elevEditorPopup').remove();
uSt();draw();
document.getElementById('cMode').textContent='Elevation updated to '+newElev+'mm'+(propagate?' (propagated to connected)':'');
}

function propagateElevation(px,py,elev,visited){
D.forEach(function(d){
if(visited[d.id])return;
var dStart=Math.sqrt(Math.pow(px-d.start.x,2)+Math.pow(py-d.start.y,2));
var dEnd=Math.sqrt(Math.pow(px-d.end.x,2)+Math.pow(py-d.end.y,2));
if(dStart<10||dEnd<10){
visited[d.id]=true;
d.elev=elev;
// Continue propagation
if(dStart<10)propagateElevation(d.end.x,d.end.y,elev,visited);
if(dEnd<10)propagateElevation(d.start.x,d.start.y,elev,visited);
// Also update nearby IT items (terminals, dampers)
IT.forEach(function(it){
var di=Math.sqrt(Math.pow(it.x-d.end.x,2)+Math.pow(it.y-d.end.y,2));
var ds=Math.sqrt(Math.pow(it.x-d.start.x,2)+Math.pow(it.y-d.start.y,2));
if(di<30||ds<30)it.elev=elev;
});
}
});
}

function drawDuctSegment(d){
var col=COL[d.type]||'#999';
var ds=DUCT_SYS[d.type];
var x1=d.start.x,y1=d.start.y,x2=d.end.x,y2=d.end.y;
var dx=x2-x1,dy=y2-y1,len=Math.sqrt(dx*dx+dy*dy);
if(len<2)return;
// Line width — thin CAD lines, capped for clean output
var maxDim=Math.max(d.width||300,d.height||200);
var lwBase=Math.max(1.0,Math.min(2,maxDim/300));
var isDash=d.type==='return'||d.type==='exhaust'||d.type==='toilet';
// Main duct line
cx.strokeStyle=col;cx.lineWidth=lwThin();
if(isDash){cx.setLineDash([8/zm,5/zm]);}
cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke();
cx.setLineDash([]);
// Endpoint dots (smaller)
cx.fillStyle=col;
cx.beginPath();cx.arc(x1,y1,1.5/zm,0,Math.PI*2);cx.fill();
cx.beginPath();cx.arc(x2,y2,1.5/zm,0,Math.PI*2);cx.fill();
// SIZE LABEL at midpoint (only if labels are enabled)
if(showAllLabels){
var mx=(x1+x2)/2,my=(y1+y2)/2;
var ang=Math.atan2(dy,dx);
// Rotate label along duct direction
cx.save();cx.translate(mx,my);
var labelAng=ang;
if(labelAng>Math.PI/2)labelAng-=Math.PI;
if(labelAng<-Math.PI/2)labelAng+=Math.PI;
cx.rotate(labelAng);
// Size text with elevation
var sizeStr=dSzStr(d);
var elevStr=d.elev?'EL:'+d.elev+'mm':'';
// CFM label
var cfmStr=d.cfm>0?d.cfm+' CFM':'';
// Length
var lenM=px2m(len).toFixed(1);
// Background
cx.font='bold '+(Math.min(4.5/zm,13))+'px JetBrains Mono'; // Cap at 13px
var tw=Math.max(cx.measureText(sizeStr).width,cx.measureText(cfmStr).width)+4/zm;
cx.fillStyle='rgba(255,255,255,0.85)';
cx.fillRect(-tw/2,-9/zm,tw,17/zm);
// Size (top)
cx.fillStyle=col;cx.textAlign='center';cx.textBaseline='bottom';
cx.font='bold '+(Math.min((ductSubLabelSize-1)/zm,10))+'px JetBrains Mono'; // Cap at 10px
cx.fillText(sizeStr,0,-1/zm);
// Elevation label (blue, below size)
if(elevStr){
cx.fillStyle='#1565C0';cx.font=(Math.min(3.2/zm,9))+'px JetBrains Mono'; // Cap at 9px
cx.fillText(elevStr,0,8/zm);
}
// CFM (bottom)
if(cfmStr){
cx.fillStyle='#333';cx.textBaseline='top';
cx.font=(Math.min(3.5/zm,10))+'px JetBrains Mono'; // Cap at 10px
cx.fillText(cfmStr,0,1/zm);
}
// Pressure loss if calculated
if(d._spLoss!==undefined&&d._spLoss>0){
cx.fillStyle='#e74c3c';cx.textBaseline='top';
cx.font=(Math.min(3/zm,8))+'px JetBrains Mono'; // Cap at 8px
cx.fillText('ΔP:'+d._spLoss.toFixed(1)+'Pa',0,5/zm);
}
cx.restore();
// Length label offset from center
cx.save();cx.translate(mx,my);cx.rotate(labelAng);
cx.fillStyle='#888';cx.font=(Math.min(3/zm,8))+'px JetBrains Mono'; // Cap at 8px
cx.textAlign='center';cx.textBaseline='top';
cx.fillText(lenM+'m',0,9/zm);
cx.restore();
} // End showAllLabels check

// Draw taper/transition symbol if this duct has one
if(d._hasTaper){
cx.save();
var tpX=x2,tpY=y2; // taper at end of this duct
cx.translate(tpX,tpY);cx.rotate(ang);
var tr=14/zm;
// Determine reducer or expander
var oldA=(d._taperPrevW||200)*(d._taperPrevH||200);
var newA=(d._taperNewW||200)*(d._taperNewH||200);
if(d._taperPrevShape==='Round')oldA=Math.PI*Math.pow((d._taperPrevDia||200)/2,2);
if(d._taperNewShape==='Round')newA=Math.PI*Math.pow((d._taperNewDia||200)/2,2);
var isExp=(newA>oldA);
var lH=isExp?tr*0.35:tr*0.8;
var rH=isExp?tr*0.8:tr*0.35;
// Filled trapezoid
cx.fillStyle=col;cx.globalAlpha=0.15;
cx.beginPath();cx.moveTo(-tr,-lH);cx.lineTo(-tr,lH);
cx.lineTo(tr,rH);cx.lineTo(tr,-rH);cx.closePath();cx.fill();
cx.globalAlpha=1;
// CAD outline
cx.strokeStyle=col;cx.lineWidth=1/zm;cx.stroke();
// Cross-hatch
cx.lineWidth=0.3/zm;cx.globalAlpha=0.2;
for(var _dti=-tr+2/zm;_dti<tr;_dti+=3/zm){
  var _dtt=(_dti+tr)/(2*tr);var _dth=lH+(rH-lH)*_dtt;
  cx.beginPath();cx.moveTo(_dti,-_dth);cx.lineTo(_dti,_dth);cx.stroke();
}
cx.globalAlpha=1;
// Flow arrow
cx.strokeStyle='#fff';cx.lineWidth=0.4/zm;
cx.beginPath();cx.moveTo(-tr*0.3,0);cx.lineTo(tr*0.3,0);
cx.moveTo(tr*0.15,-3/zm);cx.lineTo(tr*0.3,0);cx.lineTo(tr*0.15,3/zm);cx.stroke();
// Labels
var fStr,tStr;
if(d._taperPrevShape==='Round')fStr='\u00D8'+(d._taperPrevDia||200);
else fStr=(d._taperPrevW||200)+'\u00D7'+(d._taperPrevH||200);
if(d._taperNewShape==='Round')tStr='\u00D8'+(d._taperNewDia||200);
else tStr=(d._taperNewW||200)+'\u00D7'+(d._taperNewH||200);
cx.font='bold '+Math.max(3,ductLabelSize/zm)+'px JetBrains Mono';cx.textAlign='center';
// Background boxes
cx.fillStyle='rgba(255,255,255,0.9)';
var tw1=cx.measureText(fStr).width,tw2=cx.measureText(tStr).width;
cx.fillRect(-tw1/2-2/zm,-tr-12/zm,tw1+4/zm,8/zm);
cx.fillRect(-tw2/2-2/zm,tr+4/zm,tw2+4/zm,8/zm);
// Text
cx.fillStyle='#333';cx.textBaseline='bottom';cx.fillText(fStr,0,-tr-4/zm);
cx.fillStyle=isExp?'#1B5E20':'#B71C1C';cx.textBaseline='top';cx.fillText(tStr,0,tr+4/zm);
// RED/EXP label
cx.font='bold '+(ductSubLabelSize/zm)+'px JetBrains Mono';cx.fillStyle=isExp?'#2E7D32':'#C62828';
cx.textBaseline='bottom';cx.fillText(isExp?'EXPANDER':'REDUCER',0,-tr-18/zm);
cx.restore();
}
// System tag + AHU label at start
if(ds){
cx.font=Math.max(3,(ductSubLabelSize-1)/zm)+'px Outfit';cx.fillStyle=col;
cx.textAlign='left';cx.textBaseline='bottom';
var sysLabel=(ds?ds.abbr:d.type.toUpperCase());
if(d.ahuSys)sysLabel+=' ['+d.ahuSys+']';
// Show on first duct and every 3rd
if(d===D[0]||D.indexOf(d)%3===0){
cx.fillText(sysLabel,x1+4/zm,y1-4/zm);
}
}
// Velocity warning indicator
if(d._vel>0){
var velOK=d._vel>=2.5&&d._vel<=12;
if(!velOK){
cx.fillStyle='rgba(231,76,60,0.3)';
cx.beginPath();cx.arc(mx,my,6/zm,0,Math.PI*2);cx.fill();
cx.fillStyle='#c0392b';cx.font='bold '+Math.max(3,(ductSubLabelSize-1)/zm)+'px JetBrains Mono';
cx.textAlign='center';cx.textBaseline='middle';
cx.fillText('!',mx,my);
}
}
// BEND SYMBOL at endpoints (check angle with connected ducts)
drawDuctBends(d);
}
// Detect and draw bends where ducts meet
function drawDuctBends(d){
D.forEach(function(other){
if(other.id===d.id)return;
var snap=8/zm;
var conn=null;
if(Math.abs(d.end.x-other.start.x)<snap&&Math.abs(d.end.y-other.start.y)<snap)
conn={x:d.end.x,y:d.end.y,d1:d,d2:other};
if(!conn)return;
var col=COL[d.type]||'#999';
// ANGLE CHECK - draw bend arc
var a1=Math.atan2(d.end.y-d.start.y,d.end.x-d.start.x);
var a2=Math.atan2(other.end.y-other.start.y,other.end.x-other.start.x);
var diff=Math.abs(a2-a1);if(diff>Math.PI)diff=2*Math.PI-diff;
var degDiff=diff*180/Math.PI;
if(degDiff>10&&degDiff<170){
cx.strokeStyle=col;cx.lineWidth=lwMed();
cx.beginPath();cx.arc(conn.x,conn.y,6/zm,Math.min(a1,a2),Math.max(a1,a2));cx.stroke();
cx.font=fsPx(3)+'px JetBrains Mono';cx.fillStyle=col;
cx.textAlign='center';cx.textBaseline='middle';
cx.fillText(Math.round(degDiff)+'°',conn.x+10/zm*Math.cos((a1+a2)/2),conn.y+10/zm*Math.sin((a1+a2)/2));
}
// TRANSITION CHECK - shape or size change
var trans=detectTransition(d,other);
if(trans){
drawTransitionSymbol(conn.x,conn.y,trans,col);
}else{
// SIZE CHANGE without shape change = taper/reducer
var dMax=Math.max(d.width||0,d.height||0,d.dia||0);
var oMax=Math.max(other.width||0,other.height||0,other.dia||0);
if(dMax>0&&oMax>0&&Math.abs(dMax-oMax)>25){
// Taper symbol
cx.save();cx.translate(conn.x,conn.y);
var tAng=Math.atan2(other.end.y-other.start.y,other.end.x-other.start.x);
cx.rotate(tAng);
cx.fillStyle=col;cx.globalAlpha=0.6;
if(dMax>oMax){// Reducer ▷
cx.beginPath();cx.moveTo(-5/zm,-6/zm);cx.lineTo(5/zm,0);cx.lineTo(-5/zm,6/zm);cx.closePath();cx.fill();
}else{// Expander ◁
cx.beginPath();cx.moveTo(5/zm,-6/zm);cx.lineTo(-5/zm,0);cx.lineTo(5/zm,6/zm);cx.closePath();cx.fill();
}
cx.globalAlpha=1;
// Size labels
cx.font=fsPx(3)+'px JetBrains Mono';cx.fillStyle='#333';cx.textAlign='center';
var fromStr=dSzStr(d);
var toStr=dSzStr(other);
cx.textBaseline='bottom';cx.fillText(fromStr,0,-8/zm);
cx.textBaseline='top';cx.fillText(toStr,0,8/zm);
cx.restore();
}
}
});
}

function drawFlexDuct(it){
cx.save();cx.translate(it.x,it.y);cx.rotate(it._angle||0);
const hl=it._flexLen/2;
const hw=mm2px(it._flexDia||200)/2;
const col=it.col||'#2196F3';const edgeCol=darkenColor(col,0.35);
// Outer boundary (wavy)
const waves=Math.max(Math.round(hl/8),4);
const amp=hw*0.15; // wave amplitude
cx.strokeStyle=edgeCol;cx.lineWidth=ductLineW||1.2;
// Top wavy line
cx.beginPath();cx.moveTo(-hl,-hw);
for(let i=1;i<=waves*2;i++){
const wx=-hl+(i/(waves*2))*hl*2;
const wy=-hw+(i%2===1?-amp:amp);
cx.lineTo(wx,wy);
}cx.stroke();
// Bottom wavy line
cx.beginPath();cx.moveTo(-hl,hw);
for(let i=1;i<=waves*2;i++){
const wx=-hl+(i/(waves*2))*hl*2;
const wy=hw+(i%2===1?amp:-amp);
cx.lineTo(wx,wy);
}cx.stroke();
// Semi-transparent fill
cx.fillStyle=col;cx.globalAlpha=0.05;
cx.fillRect(-hl,-hw,hl*2,hw*2);cx.globalAlpha=1;
// End caps (circles for round flex)
cx.beginPath();cx.ellipse(-hl,0,Math.max(hw*0.2,2),hw,0,0,Math.PI*2);cx.stroke();
cx.beginPath();cx.ellipse(hl,0,Math.max(hw*0.2,2),hw,0,0,Math.PI*2);cx.stroke();
// Centerline dashed
cx.setLineDash([4,4]);cx.strokeStyle=col;cx.lineWidth=0.5;cx.globalAlpha=0.4;
cx.beginPath();cx.moveTo(-hl,0);cx.lineTo(hl,0);cx.stroke();
cx.setLineDash([]);cx.globalAlpha=1;
// Connector dots
cx.fillStyle=col;
cx.beginPath();cx.arc(-hl,0,2.5,0,Math.PI*2);cx.fill();
cx.beginPath();cx.arc(hl,0,2.5,0,Math.PI*2);cx.fill();
// Label
const lblSz=Math.max(Math.min(hw*0.4,6),3);
cx.fillStyle=edgeCol;cx.font='bold '+lblSz+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='top';
cx.fillText('FLEX \u00D8'+it._flexDia,0,hw+3);
cx.restore();
}
function drawTaper(it){cx.save();cx.translate(it.x,it.y);cx.rotate(it._angle||0);
// Determine if reducer (big→small) or expander (small→big)
var oldArea=(it._oldW||200)*(it._oldH||200);
var newArea=(it._newW||200)*(it._newH||200);
if(it._prevShape==='Round')oldArea=Math.PI*Math.pow((it._oldDia||200)/2,2);
if(it._newShape==='Round')newArea=Math.PI*Math.pow((it._newDia||200)/2,2);
var isExpander=(newArea>oldArea); // new is bigger = expander
var r=14/zm;
var col=it.col||'#2196F3';
// Trapezoid: left=incoming, right=outgoing
// Reducer: wide left → narrow right
// Expander: narrow left → wide right
var leftH=isExpander?r*0.4:r*0.8;
var rightH=isExpander?r*0.8:r*0.4;
cx.fillStyle=col;cx.globalAlpha=0.15;
cx.beginPath();cx.moveTo(-r,-leftH);cx.lineTo(-r,leftH);
cx.lineTo(r,rightH);cx.lineTo(r,-rightH);cx.closePath();cx.fill();
cx.globalAlpha=1;
// CAD outline
cx.strokeStyle=col;cx.lineWidth=1/zm;cx.stroke();
// Cross-hatch for clarity
cx.lineWidth=0.3/zm;cx.globalAlpha=0.2;
for(var _ti=-r+2/zm;_ti<r;_ti+=3/zm){
  var _tt=(_ti+r)/(2*r);var _th=leftH+(rightH-leftH)*_tt;
  cx.beginPath();cx.moveTo(_ti,-_th);cx.lineTo(_ti,_th);cx.stroke();
}
cx.globalAlpha=1;
// Center line
cx.strokeStyle=col;cx.lineWidth=0.4/zm;
cx.beginPath();cx.moveTo(-r,0);cx.lineTo(r,0);cx.stroke();
// Direction arrow
cx.strokeStyle='#fff';cx.lineWidth=0.4/zm;
cx.beginPath();cx.moveTo(-r*0.2,0);cx.lineTo(r*0.2,0);
cx.moveTo(r*0.05,-3/zm);cx.lineTo(r*0.2,0);cx.lineTo(r*0.05,3/zm);cx.stroke();
// Size labels
var fromStr,toStr;
if(it._prevShape==='Round')fromStr='\u00D8'+(it._oldDia||200);
else fromStr=(it._oldW||200)+'\u00D7'+(it._oldH||200);
if(it._newShape==='Round')toStr='\u00D8'+(it._newDia||200);
else toStr=(it._newW||200)+'\u00D7'+(it._newH||200);
cx.font='bold '+(ductSubLabelSize/zm)+'px JetBrains Mono';cx.textAlign='center';
// From label (above)
cx.fillStyle='rgba(255,255,255,0.85)';
var tw1=cx.measureText(fromStr).width;
cx.fillRect(-tw1/2-2/zm,-r-10/zm,tw1+4/zm,7/zm);
cx.fillStyle='#333';cx.textBaseline='bottom';cx.fillText(fromStr,0,-r-3/zm);
// To label (below) 
cx.fillStyle='rgba(255,255,255,0.85)';
var tw2=cx.measureText(toStr).width;
cx.fillRect(-tw2/2-2/zm,r+3/zm,tw2+4/zm,7/zm);
cx.fillStyle=isExpander?'#1B5E20':'#B71C1C';cx.textBaseline='top';cx.fillText(toStr,0,r+3/zm);
// Type label
cx.font=((ductSubLabelSize-1)/zm)+'px JetBrains Mono';cx.fillStyle=col;cx.textBaseline='bottom';
cx.fillText(isExpander?'EXP':'RED',0,-r-16/zm);
cx.restore();
}
function drawItem(it){if(it._taper){drawTaper(it);return;}if(it.tp==='flexDuct'){drawFlexDuct(it);return;}const def=ITEM_DEFS[it.tp];if(!def)return;const pw=mm2px(it.w)/2,ph=mm2px(it.h)/2;const col=it.col||def.col;const isS=(selIT&&selIT.id===it.id);cx.save();
// Apply rotation if item has _angle (Space key rotates, auto-snap angle from duct)
if(it._angle){
var isDamper=(it.tp.startsWith('vcd')||it.tp.startsWith('fd')||it.tp.startsWith('fsd')||it.tp.startsWith('sd')||it.tp.startsWith('bd')||it.tp==='nrv');
if(it.cat!=='fit'||isDamper){cx.translate(it.x,it.y);cx.rotate(it._angle);cx.translate(-it.x,-it.y);}
}
if(isS){cx.shadowColor='rgba(0,0,0,0.4)';cx.shadowBlur=8;}
// VAV PID
if(it.cat==='vav'){
const edgeCol=darkenColor(col,0.35);
const bw=mm2px(it._L||it.w)/2,bh=mm2px(Math.max(it.h,it._inH||200,it._outH||200))/2;
const inH2=mm2px(it._inH||200)/2,outH2=mm2px(it._outH||200)/2;
cx.strokeStyle=edgeCol;cx.lineWidth=1.2;
if(it._isOval){
cx.beginPath();cx.ellipse(it.x,it.y,bw,bh,0,0,Math.PI*2);cx.stroke();
cx.fillStyle=col;cx.globalAlpha=0.08;cx.fill();cx.globalAlpha=1;
cx.beginPath();cx.ellipse(it.x-bw,it.y,bh*0.15,inH2,0,0,Math.PI*2);cx.stroke();
cx.beginPath();cx.ellipse(it.x+bw,it.y,bh*0.15,outH2,0,0,Math.PI*2);cx.stroke();
}else{
cx.strokeRect(it.x-bw,it.y-bh,bw*2,bh*2);
cx.fillStyle=col;cx.globalAlpha=0.06;cx.fillRect(it.x-bw,it.y-bh,bw*2,bh*2);cx.globalAlpha=1;
const inR=Math.max(inH2,mm2px(it._inW||200)/2)*0.8;
cx.beginPath();cx.arc(it.x-bw,it.y,inR,0,Math.PI*2);cx.stroke();
cx.fillStyle=col;cx.globalAlpha=0.04;cx.fill();cx.globalAlpha=1;
cx.setLineDash([2,2]);cx.beginPath();cx.moveTo(it.x-bw,it.y-inR);cx.lineTo(it.x-bw*0.3,it.y-bh);cx.stroke();
cx.beginPath();cx.moveTo(it.x-bw,it.y+inR);cx.lineTo(it.x-bw*0.3,it.y+bh);cx.stroke();cx.setLineDash([]);
cx.lineWidth=1.5;cx.beginPath();cx.moveTo(it.x+bw,it.y-outH2);cx.lineTo(it.x+bw,it.y+outH2);cx.stroke();cx.lineWidth=1.2;
cx.strokeStyle=col;cx.lineWidth=0.8;cx.setLineDash([3,2]);
cx.beginPath();cx.moveTo(it.x-bw*0.2,it.y-bh*0.8);cx.lineTo(it.x+bw*0.2,it.y+bh*0.8);cx.stroke();cx.setLineDash([]);
}
cx.strokeStyle=edgeCol;cx.fillStyle=col;
cx.beginPath();cx.arc(it.x-bw,it.y,2.5,0,Math.PI*2);cx.fill();
cx.beginPath();cx.arc(it.x+bw,it.y,2.5,0,Math.PI*2);cx.fill();
const lb=Math.max(Math.min(bh*0.45,6),3.5);
cx.fillStyle=edgeCol;cx.font='bold '+lb+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
cx.fillText(it.tag,it.x,it.y-lb*0.6);cx.font=(lb*0.8)+'px "JetBrains Mono"';cx.fillText(it.lb,it.x,it.y+lb*0.5);
if(it.cfm){cx.font=(lb*0.7)+'px "JetBrains Mono"';cx.fillText(it.cfm+'CFM',it.x,it.y+lb*1.4);}
// VAV connection status ring
if(it._parentDuct){
  cx.strokeStyle='#4CAF50';cx.lineWidth=1.5;cx.globalAlpha=0.6;
  cx.beginPath();cx.arc(it.x,it.y,Math.max(bw,bh)+3,0,Math.PI*2);cx.stroke();
  cx.globalAlpha=1;
}
cx.restore();return;}
// ASHRAE
if(def.cat==='ashrae'){const mw=pw,mh=ph,bh=mm2px(it.conn||it._brH||150)/2;const edgeCol=darkenColor(col,0.35);cx.strokeStyle=edgeCol;cx.lineWidth=1.2;
if(it.tp==='tap_str'||it.tp==='tap_rnd'){cx.beginPath();cx.moveTo(it.x-mw,it.y-mh);cx.lineTo(it.x+mw,it.y-mh);cx.stroke();cx.beginPath();cx.moveTo(it.x-mw,it.y+mh);cx.lineTo(it.x+mw,it.y+mh);cx.stroke();cx.beginPath();cx.moveTo(it.x-bh,it.y+mh);cx.lineTo(it.x-bh,it.y+mh+bh*2);cx.stroke();cx.beginPath();cx.moveTo(it.x+bh,it.y+mh);cx.lineTo(it.x+bh,it.y+mh+bh*2);cx.stroke();cx.fillStyle=col;cx.globalAlpha=0.08;cx.fillRect(it.x-mw,it.y-mh,mw*2,mh*2);cx.fillRect(it.x-bh,it.y+mh,bh*2,bh*2);cx.globalAlpha=1;}
else if(it.tp==='tap_bevel'){cx.beginPath();cx.moveTo(it.x-mw,it.y-mh);cx.lineTo(it.x+mw,it.y-mh);cx.stroke();cx.beginPath();cx.moveTo(it.x-mw,it.y+mh);cx.lineTo(it.x+mw,it.y+mh);cx.stroke();cx.beginPath();cx.moveTo(it.x-bh,it.y+mh);cx.lineTo(it.x-bh*1.5,it.y+mh+bh*2.5);cx.stroke();cx.beginPath();cx.moveTo(it.x+bh,it.y+mh);cx.lineTo(it.x+bh*0.5,it.y+mh+bh*2.5);cx.stroke();cx.fillStyle=col;cx.globalAlpha=0.06;cx.fillRect(it.x-mw,it.y-mh,mw*2,mh*2);cx.globalAlpha=1;}
else if(it.tp==='tap_conic'){cx.beginPath();cx.moveTo(it.x-mw,it.y-mh);cx.lineTo(it.x+mw,it.y-mh);cx.stroke();cx.beginPath();cx.moveTo(it.x-mw,it.y+mh);cx.lineTo(it.x+mw,it.y+mh);cx.stroke();cx.beginPath();cx.moveTo(it.x-bh*0.4,it.y+mh);cx.lineTo(it.x-bh,it.y+mh+bh*2);cx.stroke();cx.beginPath();cx.moveTo(it.x+bh*0.4,it.y+mh);cx.lineTo(it.x+bh,it.y+mh+bh*2);cx.stroke();cx.fillStyle=col;cx.globalAlpha=0.06;cx.fillRect(it.x-mw,it.y-mh,mw*2,mh*2);cx.globalAlpha=1;}
else if(it.tp==='tap_45'){cx.beginPath();cx.moveTo(it.x-mw,it.y-mh);cx.lineTo(it.x+mw,it.y-mh);cx.stroke();cx.beginPath();cx.moveTo(it.x-mw,it.y+mh);cx.lineTo(it.x+mw,it.y+mh);cx.stroke();const bL=bh*2.5;cx.beginPath();cx.moveTo(it.x,it.y+mh);cx.lineTo(it.x-bL*0.7,it.y+mh+bL*0.7);cx.stroke();cx.beginPath();cx.moveTo(it.x+bh,it.y+mh);cx.lineTo(it.x+bh-bL*0.7,it.y+mh+bL*0.7);cx.stroke();cx.fillStyle=col;cx.globalAlpha=0.06;cx.fillRect(it.x-mw,it.y-mh,mw*2,mh*2);cx.globalAlpha=1;}
else if(it.tp==='tee_rect'||it.tp==='tee_rnd'){cx.beginPath();cx.moveTo(it.x-mw,it.y-mh);cx.lineTo(it.x+mw,it.y-mh);cx.stroke();cx.beginPath();cx.moveTo(it.x-mw,it.y+mh);cx.lineTo(it.x+mw,it.y+mh);cx.stroke();cx.beginPath();cx.moveTo(it.x-bh,it.y-mh);cx.lineTo(it.x-bh,it.y-mh-bh*2);cx.stroke();cx.beginPath();cx.moveTo(it.x+bh,it.y-mh);cx.lineTo(it.x+bh,it.y-mh-bh*2);cx.stroke();cx.fillStyle=col;cx.globalAlpha=0.06;cx.fillRect(it.x-mw,it.y-mh,mw*2,mh*2);cx.fillRect(it.x-bh,it.y-mh-bh*2,bh*2,bh*2);cx.globalAlpha=1;}
else if(it.tp==='wye'){cx.beginPath();cx.moveTo(it.x-mw,it.y);cx.lineTo(it.x,it.y);cx.stroke();cx.beginPath();cx.moveTo(it.x,it.y);cx.lineTo(it.x+mw*0.71,it.y-mw*0.71);cx.stroke();cx.beginPath();cx.moveTo(it.x,it.y);cx.lineTo(it.x+mw*0.71,it.y+mw*0.71);cx.stroke();}
// ═══ NEW ASHRAE: Elbows ═══
else if(it.tp.startsWith('elb_rect')){cx.beginPath();cx.moveTo(it.x-mw,it.y+mh);cx.lineTo(it.x-mw,it.y-mh);cx.lineTo(it.x,it.y-mh);cx.stroke();cx.beginPath();cx.moveTo(it.x+mw,it.y+mh);cx.lineTo(it.x+mw,it.y);cx.lineTo(it.x,it.y-mh);cx.stroke();if(it.tp==='elb_rect_90v'){cx.lineWidth=0.5;for(var vi=1;vi<=4;vi++){var vx=it.x-mw+vi*(mw*2/5);cx.beginPath();cx.moveTo(vx,it.y-mh);cx.lineTo(it.x+mw,it.y-mh+vi*(mh*2/5));cx.stroke();}cx.lineWidth=1.2;}else if(it.tp==='elb_rect_45'){cx.beginPath();cx.moveTo(it.x-mw,it.y);cx.lineTo(it.x+mw*0.71,it.y-mh*0.71);cx.stroke();cx.beginPath();cx.moveTo(it.x-mw,it.y+mh);cx.lineTo(it.x+mw,it.y);cx.stroke();}cx.fillStyle=col;cx.globalAlpha=0.06;cx.fillRect(it.x-mw,it.y-mh,mw*2,mh*2);cx.globalAlpha=1;}
else if(it.tp.startsWith('elb_rnd')){var er=Math.max(mw,mh);cx.beginPath();cx.arc(it.x,it.y,er,Math.PI,Math.PI*1.5);cx.stroke();cx.beginPath();cx.arc(it.x,it.y,er*0.5,Math.PI,Math.PI*1.5);cx.stroke();cx.beginPath();cx.moveTo(it.x-er,it.y);cx.lineTo(it.x-er*0.5,it.y);cx.stroke();cx.beginPath();cx.moveTo(it.x,it.y-er);cx.lineTo(it.x,it.y-er*0.5);cx.stroke();if(it.tp.includes('_3g')||it.tp.includes('_5g')){cx.lineWidth=0.5;var segs=it.tp.includes('_5g')?4:2;for(var si=1;si<=segs;si++){var sa=Math.PI+si*(Math.PI*0.5/(segs+1));cx.beginPath();cx.moveTo(it.x+er*0.5*Math.cos(sa),it.y+er*0.5*Math.sin(sa));cx.lineTo(it.x+er*Math.cos(sa),it.y+er*Math.sin(sa));cx.stroke();}cx.lineWidth=1.2;}cx.fillStyle=col;cx.globalAlpha=0.06;cx.beginPath();cx.arc(it.x,it.y,er,Math.PI,Math.PI*1.5);cx.arc(it.x,it.y,er*0.5,Math.PI*1.5,Math.PI,true);cx.closePath();cx.fill();cx.globalAlpha=1;}
// ═══ NEW ASHRAE: Transitions ═══
else if(it.tp.startsWith('trans_')){var tw2=mw*0.6;cx.beginPath();cx.moveTo(it.x-mw,it.y-mh);cx.lineTo(it.x+mw,it.y-mh);cx.stroke();cx.beginPath();cx.moveTo(it.x-mw,it.y+mh);cx.lineTo(it.x+mw,it.y+mh);cx.stroke();if(it.tp.includes('_div')){cx.beginPath();cx.moveTo(it.x-mw,it.y-mh);cx.lineTo(it.x-mw*1.3,it.y-mh*1.3);cx.stroke();cx.beginPath();cx.moveTo(it.x-mw,it.y+mh);cx.lineTo(it.x-mw*1.3,it.y+mh*1.3);cx.stroke();}else{cx.beginPath();cx.moveTo(it.x+mw,it.y-mh);cx.lineTo(it.x+mw+mw*0.4,it.y-tw2);cx.stroke();cx.beginPath();cx.moveTo(it.x+mw,it.y+mh);cx.lineTo(it.x+mw+mw*0.4,it.y+tw2);cx.stroke();}cx.fillStyle=col;cx.globalAlpha=0.06;cx.fillRect(it.x-mw,it.y-mh,mw*2,mh*2);cx.globalAlpha=1;}
// ═══ NEW ASHRAE: End Caps ═══
else if(it.tp.startsWith('cap_')){cx.beginPath();cx.moveTo(it.x-mw,it.y-mh);cx.lineTo(it.x+mw,it.y-mh);cx.stroke();cx.beginPath();cx.moveTo(it.x-mw,it.y+mh);cx.lineTo(it.x+mw,it.y+mh);cx.stroke();cx.lineWidth=2.5;cx.beginPath();cx.moveTo(it.x+mw,it.y-mh);cx.lineTo(it.x+mw,it.y+mh);cx.stroke();cx.lineWidth=1.2;cx.setLineDash([2,2]);cx.beginPath();cx.moveTo(it.x+mw-4,it.y-mh);cx.lineTo(it.x+mw-4,it.y+mh);cx.stroke();cx.setLineDash([]);cx.fillStyle=col;cx.globalAlpha=0.06;cx.fillRect(it.x-mw,it.y-mh,mw*2,mh*2);cx.globalAlpha=1;}
if(getMepShow('fitting')){var _ahlbl=fsPx(5);cx.fillStyle='#fff';cx.globalAlpha=0.85;cx.fillRect(it.x-18/zm,it.y-mh-_ahlbl*1.8,36/zm,_ahlbl*1.6);cx.globalAlpha=1;cx.fillStyle='#BF360C';cx.font='bold '+_ahlbl+'px "JetBrains Mono"';cx.textAlign='center';cx.fillText(it._ashrae||'',it.x,it.y-mh-_ahlbl*0.5);}
// Connector dots for ASHRAE fittings
cx.fillStyle=col;cx.globalAlpha=0.8;
cx.beginPath();cx.arc(it.x-mw,it.y,3,0,Math.PI*2);cx.fill(); // left main
cx.beginPath();cx.arc(it.x+mw,it.y,3,0,Math.PI*2);cx.fill(); // right main
if(bh>0){cx.beginPath();cx.arc(it.x,it.y-mh-bh*2,3,0,Math.PI*2);cx.fill();} // branch
cx.globalAlpha=1;
// V9.25: GREEN CONNECTION RING — shows fitting is auto-connected to duct
if(it._autoConnected&&it._connDuct){
  cx.strokeStyle='#4CAF50';cx.lineWidth=1.8;cx.globalAlpha=0.7;cx.setLineDash([3,2]);
  cx.beginPath();cx.arc(it.x,it.y,Math.max(mw,mh)+5,0,Math.PI*2);cx.stroke();
  cx.setLineDash([]);cx.globalAlpha=1;
  // Connection label (only if fitting labels enabled)
  if(getMepShow('fitting')){cx.fillStyle='#2E7D32';cx.font='bold '+Math.max(3.5,Math.min(5,mw*0.15))+'px JetBrains Mono';
  cx.textAlign='center';cx.textBaseline='top';
  cx.fillText('→'+it._connDuct+(it._connEnd?' ['+it._connEnd+']':'')+(it._connBody?' [body]':''),it.x,it.y+mh+4);}
}
}
// FLEX
else if(def.cat==='flex'){cx.strokeStyle=col;cx.lineWidth=0.8;const r=Math.max(pw,ph);if(it.tp==='flex_rnd'){cx.beginPath();cx.arc(it.x,it.y,r,0,Math.PI*2);cx.stroke();cx.lineWidth=0.6;for(let i=-r+3;i<r;i+=4){const w2=Math.sqrt(Math.max(r*r-i*i,0));cx.beginPath();cx.moveTo(it.x+i,it.y-w2);cx.lineTo(it.x+i,it.y+w2);cx.stroke();}cx.lineWidth=1.2;cx.strokeStyle='#333';cx.beginPath();cx.arc(it.x-r,it.y,3,0,Math.PI*2);cx.stroke();cx.beginPath();cx.arc(it.x+r,it.y,3,0,Math.PI*2);cx.stroke();}else{cx.strokeRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.lineWidth=0.5;for(let i=-pw+3;i<pw;i+=4){cx.beginPath();cx.moveTo(it.x+i,it.y-ph);cx.lineTo(it.x+i,it.y+ph);cx.stroke();}cx.lineWidth=1.2;cx.strokeStyle='#333';cx.beginPath();cx.moveTo(it.x-pw,it.y-ph+2);cx.lineTo(it.x-pw,it.y+ph-2);cx.stroke();cx.beginPath();cx.moveTo(it.x+pw,it.y-ph+2);cx.lineTo(it.x+pw,it.y+ph-2);cx.stroke();}cx.fillStyle=col;cx.globalAlpha=0.06;if(it.tp==='flex_rnd'){cx.beginPath();cx.arc(it.x,it.y,r,0,Math.PI*2);cx.fill();}else cx.fillRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.globalAlpha=1;}
// TERMS
else if(def.cat==='term'){if(['rn_diff','jet','swirl','drum'].includes(it.tp)){const r=Math.max(pw,ph);cx.strokeStyle=col;cx.lineWidth=1.0;cx.beginPath();cx.arc(it.x,it.y,r,0,Math.PI*2);cx.stroke();cx.fillStyle=col;cx.globalAlpha=0.15;cx.fill();cx.globalAlpha=1;if(it.tp==='swirl'){cx.lineWidth=1.2;for(let a=0;a<360;a+=60){const rd=a*Math.PI/180;cx.beginPath();cx.arc(it.x,it.y,r*0.6,rd,rd+0.8);cx.stroke();}}if(it.tp==='jet'){cx.lineWidth=0.8;cx.beginPath();cx.arc(it.x,it.y,r*0.4,0,Math.PI*2);cx.stroke();}if(it.conn){cx.strokeStyle=col;cx.lineWidth=1;cx.beginPath();cx.arc(it.x,it.y,mm2px(it.conn)/2,0,Math.PI*2);cx.stroke();}}else if(it.tp==='slot'||it.tp.startsWith('slot_')){
// Slot diffuser - number of slots from type
const nSlots=it.tp==='slot'?2:parseInt(it.tp.split('_')[1])||2;
cx.strokeStyle=col;cx.lineWidth=0.7;cx.strokeRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.fillStyle=col;cx.globalAlpha=0.1;cx.fillRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.globalAlpha=1;cx.lineWidth=0.5;
for(let i=1;i<=nSlots;i++){const yy=it.y-ph+i*(ph*2/(nSlots+1));cx.beginPath();cx.moveTo(it.x-pw+2,yy);cx.lineTo(it.x+pw-2,yy);cx.stroke();}
}else if(it.tp==='lin_bar'||it.tp==='lin_bar_150'||it.tp==='lin_bar_200'){
// Linear bar grille - parallel horizontal lines
cx.strokeStyle=col;cx.lineWidth=0.7;cx.strokeRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.fillStyle=col;cx.globalAlpha=0.08;cx.fillRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.globalAlpha=1;cx.lineWidth=0.4;
for(let i=1;i<6;i++){const yy=it.y-ph+i*(ph*2/6);cx.beginPath();cx.moveTo(it.x-pw+1,yy);cx.lineTo(it.x+pw-1,yy);cx.stroke();}
}else if(it.tp==='side_blow'){
// Side blow grille - angled deflection vanes
cx.strokeStyle=col;cx.lineWidth=0.7;cx.strokeRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.fillStyle=col;cx.globalAlpha=0.08;cx.fillRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.globalAlpha=1;cx.lineWidth=0.4;
for(let i=1;i<5;i++){const xx=it.x-pw+i*(pw*2/5);cx.beginPath();cx.moveTo(xx-2,it.y-ph+2);cx.lineTo(xx+2,it.y+ph-2);cx.stroke();}
}else if(it.tp==='dd_ret'){
// DD return grille - grid pattern
cx.strokeStyle=col;cx.lineWidth=0.7;cx.strokeRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.fillStyle=col;cx.globalAlpha=0.08;cx.fillRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.globalAlpha=1;cx.lineWidth=0.4;
for(let i=1;i<4;i++){cx.beginPath();cx.moveTo(it.x-pw+i*(pw*2/4),it.y-ph);cx.lineTo(it.x-pw+i*(pw*2/4),it.y+ph);cx.stroke();}
for(let i=1;i<3;i++){cx.beginPath();cx.moveTo(it.x-pw,it.y-ph+i*(ph*2/3));cx.lineTo(it.x+pw,it.y-ph+i*(ph*2/3));cx.stroke();}
}else if(it.tp==='floor_grille'){
// Floor grille - thick border + grid
cx.strokeStyle=col;cx.lineWidth=1.0;cx.strokeRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.fillStyle=col;cx.globalAlpha=0.12;cx.fillRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.globalAlpha=1;cx.lineWidth=0.4;
for(let i=1;i<5;i++){cx.beginPath();cx.moveTo(it.x-pw+i*(pw*2/5),it.y-ph);cx.lineTo(it.x-pw+i*(pw*2/5),it.y+ph);cx.stroke();}
}else if(it.tp==='nozzle_adj'){
// Adjustable nozzle - circle with crosshair
const nr=Math.max(pw,ph);cx.strokeStyle=col;cx.lineWidth=0.7;cx.beginPath();cx.arc(it.x,it.y,nr,0,Math.PI*2);cx.stroke();cx.fillStyle=col;cx.globalAlpha=0.08;cx.fill();cx.globalAlpha=1;
cx.lineWidth=0.4;cx.beginPath();cx.moveTo(it.x-nr*0.7,it.y);cx.lineTo(it.x+nr*0.7,it.y);cx.stroke();cx.beginPath();cx.moveTo(it.x,it.y-nr*0.7);cx.lineTo(it.x,it.y+nr*0.7);cx.stroke();
cx.beginPath();cx.arc(it.x,it.y,nr*0.35,0,Math.PI*2);cx.stroke();
}else{cx.strokeStyle=col;cx.lineWidth=1.0;cx.strokeRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.fillStyle=col;cx.globalAlpha=0.14;cx.fillRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.globalAlpha=1;if(['sq_diff','perf'].includes(it.tp)){cx.lineWidth=1;cx.beginPath();cx.moveTo(it.x-pw,it.y-ph);cx.lineTo(it.x+pw,it.y+ph);cx.stroke();cx.beginPath();cx.moveTo(it.x+pw,it.y-ph);cx.lineTo(it.x-pw,it.y+ph);cx.stroke();}if(['dd_grille','egg'].includes(it.tp)){cx.lineWidth=0.8;for(let i=1;i<4;i++){cx.beginPath();cx.moveTo(it.x-pw+i*(pw*2/4),it.y-ph);cx.lineTo(it.x-pw+i*(pw*2/4),it.y+ph);cx.stroke();}for(let i=1;i<3;i++){cx.beginPath();cx.moveTo(it.x-pw,it.y-ph+i*(ph*2/3));cx.lineTo(it.x+pw,it.y-ph+i*(ph*2/3));cx.stroke();}}if(it.conn){cx.strokeStyle=col;cx.lineWidth=1;cx.beginPath();cx.arc(it.x,it.y,mm2px(it.conn)/2,0,Math.PI*2);cx.stroke();}}}
// EQ
else if(def.cat==='eq'){cx.strokeStyle=col;cx.lineWidth=1.2;cx.strokeRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.fillStyle=col;cx.globalAlpha=0.1;cx.fillRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.globalAlpha=1;if(it.conn){const cr=mm2px(it.conn)/2;cx.fillStyle=col;cx.beginPath();cx.arc(it.x-pw,it.y,cr,0,Math.PI*2);cx.fill();cx.beginPath();cx.arc(it.x+pw,it.y,cr,0,Math.PI*2);cx.fill();}}
// ATT
else if(def.cat==='att'){cx.strokeStyle=col;cx.lineWidth=1.0;cx.strokeRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.fillStyle=col;cx.globalAlpha=0.12;cx.fillRect(it.x-pw,it.y-ph,pw*2,ph*2);cx.globalAlpha=1;cx.lineWidth=0.8;for(let i=1;i<4;i++){const xx=it.x-pw+i*(pw*2/4);cx.beginPath();cx.moveTo(xx,i%2?it.y-ph:it.y-ph*0.3);cx.lineTo(xx,i%2?it.y+ph*0.3:it.y+ph);cx.stroke();}}
// DAMPERS & ACCESSORIES - parametric thin rendering
else if(def.cat==='fit'&&(it.tp.startsWith('vcd')||it.tp.startsWith('fd')||it.tp.startsWith('fsd')||it.tp.startsWith('sd')||it.tp.startsWith('bd')||it.tp==='nrv')){
cx.strokeStyle=col;cx.lineWidth=0.8;
const isRound=it.tp.includes('round')||it.tp.includes('iris')||it.tp.includes('butterfly');
if(isRound){cx.beginPath();cx.arc(it.x,it.y,Math.max(pw,ph),0,Math.PI*2);cx.stroke();}
else{cx.strokeRect(it.x-pw,it.y-ph,pw*2,ph*2);}
cx.fillStyle=col;cx.globalAlpha=0.06;
if(isRound){cx.beginPath();cx.arc(it.x,it.y,Math.max(pw,ph),0,Math.PI*2);cx.fill();}
else{cx.fillRect(it.x-pw,it.y-ph,pw*2,ph*2);}cx.globalAlpha=1;
// Damper-specific symbols
if(it.tp.startsWith('vcd_obd')||it.tp.startsWith('vcd_pbd')){
// VCD blades
cx.lineWidth=0.5;const nb=Math.max(3,Math.round(ph*2/8));
for(let i=0;i<nb;i++){const yy=it.y-ph+ph*2*(i+0.5)/nb;
const tilt=it.tp.includes('obd')?(i%2?3:-3):3;
cx.beginPath();cx.moveTo(it.x-pw+2,yy-tilt);cx.lineTo(it.x+pw-2,yy+tilt);cx.stroke();}
}else if(it.tp.startsWith('vcd_iris')||it.tp.startsWith('vcd_butterfly')){
cx.lineWidth=0.5;cx.beginPath();cx.moveTo(it.x,it.y-Math.max(pw,ph)*0.8);cx.lineTo(it.x,it.y+Math.max(pw,ph)*0.8);cx.stroke();
cx.beginPath();cx.arc(it.x,it.y,Math.max(pw,ph)*0.5,0,Math.PI*2);cx.stroke();
}else if(it.tp.startsWith('fd')||it.tp.startsWith('fsd')){
// Fire damper - red X cross + FD label
cx.strokeStyle='#D32F2F';cx.lineWidth=0.8;
cx.beginPath();cx.moveTo(it.x-pw+2,it.y-ph+2);cx.lineTo(it.x+pw-2,it.y+ph-2);cx.stroke();
cx.beginPath();cx.moveTo(it.x+pw-2,it.y-ph+2);cx.lineTo(it.x-pw+2,it.y+ph-2);cx.stroke();
if(it.tp.startsWith('fsd')){cx.lineWidth=0.5;
cx.beginPath();cx.moveTo(it.x-pw+2,it.y);cx.bezierCurveTo(it.x-pw*0.3,it.y-ph*0.5,it.x+pw*0.3,it.y+ph*0.5,it.x+pw-2,it.y);cx.stroke();}
}else if(it.tp.startsWith('sd')){
// Smoke damper - S curve
cx.strokeStyle='#C62828';cx.lineWidth=0.7;
cx.beginPath();cx.moveTo(it.x-pw+2,it.y);cx.bezierCurveTo(it.x-pw*0.3,it.y-ph*0.6,it.x+pw*0.3,it.y+ph*0.6,it.x+pw-2,it.y);cx.stroke();
}else if(it.tp.startsWith('bd')||it.tp==='nrv'){
// Backdraft/NRV - angled flap
cx.lineWidth=0.6;cx.beginPath();cx.moveTo(it.x,it.y-ph+1);cx.lineTo(it.x+pw*0.6,it.y+ph-1);cx.stroke();
cx.beginPath();cx.moveTo(it.x,it.y-ph+1);cx.lineTo(it.x-pw*0.6,it.y+ph-1);cx.stroke();
}
// Connection lines on sides
cx.strokeStyle=col;cx.lineWidth=0.6;cx.setLineDash([2,2]);
cx.beginPath();cx.moveTo(it.x-pw,it.y);cx.lineTo(it.x-pw-6,it.y);cx.stroke();
cx.beginPath();cx.moveTo(it.x+pw,it.y);cx.lineTo(it.x+pw+6,it.y);cx.stroke();
cx.setLineDash([]);
}
// FIT generic
else{const r=mm2px(it.conn||200)/2;cx.strokeStyle=col;cx.lineWidth=0.8;
if(it.tp==='elbow90'||it.tp==='elbow45'){
// Single-line duct elbow: small arc + dot (like pipe fitting)
var ang=it._angle||0;
var bendDeg=it._bendDeg||(it.tp==='elbow90'?90:45);
var dir=it._bendDir||1;
var eR=10/zm;
var edgeCol=darkenColor(col,0.35);
// Arc
cx.strokeStyle=edgeCol;cx.lineWidth=1.8/zm;
var arcStart=ang+Math.PI; // start from incoming direction
var arcSweep=dir*bendDeg*Math.PI/180;
cx.beginPath();cx.arc(it.x,it.y,eR,arcStart,arcStart+arcSweep,dir<0);cx.stroke();
// Center dot
cx.fillStyle='#fff';cx.beginPath();cx.arc(it.x,it.y,3/zm,0,Math.PI*2);cx.fill();
cx.strokeStyle=edgeCol;cx.lineWidth=1/zm;cx.stroke();
// Degree label
if(getMepShow('fitting')){
cx.font='bold '+(getMepFs('fitting')/zm)+'px JetBrains Mono';cx.fillStyle=col;
cx.textAlign='center';cx.textBaseline='middle';
var lblAng=arcStart+arcSweep/2;
cx.fillText(bendDeg+'\u00B0',it.x+Math.cos(lblAng)*(eR+8/zm),it.y+Math.sin(lblAng)*(eR+8/zm));
}
// Connector dots
cx.fillStyle=col;
cx.beginPath();cx.arc(it.x,it.y,2.5,0,Math.PI*2);cx.fill();
// Exit point connector (at the end of the arc)
var endAng=arcStart+arcSweep;
const exitX=it.x+Math.cos(endAng)*eR;
const exitY=it.y+Math.sin(endAng)*eR;
cx.beginPath();cx.arc(exitX,exitY,2.5,0,Math.PI*2);cx.fill();
}else if(it.tp==='trans'){
const w1=mm2px(it.w)/2,h2=mm2px(it.h||200)/2;
const edgeCol2=darkenColor(col,0.35);cx.strokeStyle=edgeCol2;cx.lineWidth=0.9;
cx.beginPath();cx.moveTo(it.x-w1,it.y-h2);cx.lineTo(it.x+w1*0.6,it.y-h2*0.6);cx.lineTo(it.x+w1*0.6,it.y+h2*0.6);cx.lineTo(it.x-w1,it.y+h2);cx.closePath();cx.stroke();
cx.fillStyle=col;cx.globalAlpha=0.10;cx.fill();cx.globalAlpha=1;
// Connectors
cx.fillStyle=col;cx.beginPath();cx.arc(it.x-w1,it.y,3,0,Math.PI*2);cx.fill();
cx.beginPath();cx.arc(it.x+w1*0.6,it.y,3,0,Math.PI*2);cx.fill();
}else{
// Generic fitting (VCD, FD, SD, etc)
const edgeCol3=darkenColor(col,0.3);cx.strokeStyle=edgeCol3;cx.lineWidth=0.9;
cx.strokeRect(it.x-r,it.y-r*0.4,r*2,r*0.8);
cx.fillStyle=col;cx.globalAlpha=0.10;cx.fillRect(it.x-r,it.y-r*0.4,r*2,r*0.8);cx.globalAlpha=1;
cx.lineWidth=1;cx.beginPath();cx.moveTo(it.x-r*0.7,it.y+r*0.3);cx.lineTo(it.x+r*0.7,it.y-r*0.3);cx.stroke();
// Connectors
cx.fillStyle=col;cx.beginPath();cx.arc(it.x-r,it.y,3,0,Math.PI*2);cx.fill();
cx.beginPath();cx.arc(it.x+r,it.y,3,0,Math.PI*2);cx.fill();
}}
// Label for non-VAV items
if(it.cat!=='vav'&&def.cat!=='fit'&&def.cat!=='ashrae'){var _itfs=fsPx(6);cx.fillStyle=col;cx.font='bold '+_itfs+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='top';cx.fillText(it.tag,it.x,it.y+Math.max(pw,ph)+2/zm);cx.font=fsPx(5)+'px "JetBrains Mono"';cx.fillStyle='#555';cx.fillText(it.w+'×'+it.h+(it.cfm?' '+it.cfm+'CFM':''),it.x,it.y+Math.max(pw,ph)+9/zm);
// Elevation label
if(it.elev){
cx.fillStyle='#1565C0';cx.font='bold '+fsPx(4)+'px "JetBrains Mono"';
cx.fillText('EL:'+it.elev+'mm',it.x,it.y+Math.max(pw,ph)+15/zm);
}
// ── CONNECTOR DOTS for ALL HVAC items ──
var _cdCol=it._parentDuct?'#4CAF50':col; // Green if connected, else item color
var _cdR=3; // connector dot radius
cx.globalAlpha=0.9;
if(def.cat==='term'){
  // Terminals: center connector (where flex/duct connects)
  cx.fillStyle=_cdCol;
  if(['rn_diff','jet','swirl','drum','nozzle_adj'].includes(it.tp)){
    // Round terminals: top connector
    var _tr=Math.max(pw,ph);
    cx.beginPath();cx.arc(it.x,it.y-_tr,_cdR,0,Math.PI*2);cx.fill();
  } else {
    // Rect terminals: top center connector
    cx.beginPath();cx.arc(it.x,it.y-ph,_cdR,0,Math.PI*2);cx.fill();
  }
  // Connection status indicator ring
  if(it._parentDuct){
    cx.strokeStyle='#4CAF50';cx.lineWidth=1.5;cx.beginPath();
    cx.arc(it.x,it.y,Math.max(pw,ph)+4,0,Math.PI*2);cx.stroke();
  }
} else if(def.cat==='fit'&&(it.tp.startsWith('vcd')||it.tp.startsWith('fd')||it.tp.startsWith('fsd')||it.tp.startsWith('sd')||it.tp.startsWith('bd')||it.tp==='nrv')){
  // Dampers: left and right connectors (inline with duct)
  cx.fillStyle=_cdCol;
  cx.beginPath();cx.arc(it.x-pw,it.y,_cdR,0,Math.PI*2);cx.fill();
  cx.beginPath();cx.arc(it.x+pw,it.y,_cdR,0,Math.PI*2);cx.fill();
  if(it._parentDuct){
    cx.strokeStyle='#4CAF50';cx.lineWidth=1;cx.globalAlpha=0.4;
    cx.beginPath();cx.moveTo(it.x-pw-5,it.y);cx.lineTo(it.x-pw,it.y);cx.stroke();
    cx.beginPath();cx.moveTo(it.x+pw,it.y);cx.lineTo(it.x+pw+5,it.y);cx.stroke();
    cx.globalAlpha=0.9;
  }
} else if(def.cat==='eq'){
  // Equipment (AHU/FCU etc): left and right connectors
  cx.fillStyle=_cdCol;
  cx.beginPath();cx.arc(it.x-pw,it.y,_cdR+1,0,Math.PI*2);cx.fill();
  cx.beginPath();cx.arc(it.x+pw,it.y,_cdR+1,0,Math.PI*2);cx.fill();
  // SA label on right, RA label on left
  cx.font='bold '+fsPx(4)+'px "JetBrains Mono"';cx.textAlign='center';
  cx.fillStyle='#1565C0';cx.fillText('SA',it.x+pw,it.y-(_cdR+4/zm));
  cx.fillStyle='#E65100';cx.fillText('RA',it.x-pw,it.y-(_cdR+4/zm));
} else if(def.cat==='att'){
  // Sound attenuator: left and right connectors
  cx.fillStyle=_cdCol;
  cx.beginPath();cx.arc(it.x-pw,it.y,_cdR,0,Math.PI*2);cx.fill();
  cx.beginPath();cx.arc(it.x+pw,it.y,_cdR,0,Math.PI*2);cx.fill();
}
cx.globalAlpha=1;
// ── CFM label for terminals (prominent display) ──
if(def.cat==='term'&&it.cfm&&it.cfm>0){
  var _cfmBg=it._parentDuct?'rgba(76,175,80,0.85)':'rgba(233,30,99,0.85)';
  var _cfmW=Math.max(20,String(it.cfm).length*4+10);
  cx.fillStyle=_cfmBg;
  var _cfmY=it.y-Math.max(pw,ph)-10;
  cx.beginPath();
  cx.roundRect?cx.roundRect(it.x-_cfmW/2,_cfmY-4,_cfmW,8,2):cx.fillRect(it.x-_cfmW/2,_cfmY-4,_cfmW,8);
  cx.fill();
  cx.fillStyle='#fff';cx.font='bold '+fsPx(5)+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
  cx.fillText(it.cfm+' CFM',it.x,_cfmY);
}
}cx.restore();}
// MAIN DRAW
// ═══ CHECK IF SELECTED SPRINKLER NEEDS FLEXIDROP POPUP ═══
function checkShowFlexidropPopup(){
  if(selPX){
    var info=PLUMB_FIX[selPX.fxType];
    if(info&&info._isSprinkler){
      // Small delay to let selection complete
      setTimeout(function(){
        if(selPX)showFlexidropPopup(selPX);
      },50);
    }
  }
}

function draw(){try{
cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);cx.fillStyle="#ffffff";cx.fillRect(0,0,cv.width,cv.height);

if(gridOn){if(gridStyle==='dot'){cx.fillStyle='rgba(0,0,0,0.35)';for(let x=0;x<cv.width;x+=gridSp)for(let y=0;y<cv.height;y+=gridSp)cx.fillRect(x,y,1.5,1.5);}else{cx.strokeStyle='rgba(0,0,0,0.18)';cx.lineWidth=0.6;for(let x=0;x<cv.width;x+=gridSp){cx.beginPath();cx.moveTo(x,0);cx.lineTo(x,cv.height);cx.stroke();}for(let y=0;y<cv.height;y+=gridSp){cx.beginPath();cx.moveTo(0,y);cx.lineTo(cv.width,y);cx.stroke();}}}
cx.save();cx.translate(panX,panY);cx.scale(zm,zm);cx.lineCap='round';cx.lineJoin='round';
if(bgImgObj){cx.save();cx.globalAlpha=bgAlpha;if(bgFit==='fit'){const s=Math.min(cv.width/bgOrigW,cv.height/bgOrigH);cx.drawImage(bgImgObj,0,0,bgOrigW*s,bgOrigH*s);}else if(bgFit==='fitW'){cx.drawImage(bgImgObj,0,0,cv.width,bgOrigH*(cv.width/bgOrigW));}else if(bgFit==='fitH'){cx.drawImage(bgImgObj,0,0,bgOrigW*(cv.height/bgOrigH),cv.height);}else if(bgFit==='stretch'){cx.drawImage(bgImgObj,0,0,cv.width,cv.height);}else cx.drawImage(bgImgObj,0,0);cx.restore();}
// Endpoints — connector dots for double-click connection
D.forEach(d=>{if(!d||!d.start||!d.end)return;const ec=COL[d.type]||'#999';
// White halo + colored dot
cx.strokeStyle='#fff';cx.lineWidth=2;cx.beginPath();cx.arc(d.start.x,d.start.y,4,0,Math.PI*2);cx.stroke();cx.beginPath();cx.arc(d.end.x,d.end.y,4,0,Math.PI*2);cx.stroke();
cx.fillStyle=ec;cx.beginPath();cx.arc(d.start.x,d.start.y,3.5,0,Math.PI*2);cx.fill();cx.beginPath();cx.arc(d.end.x,d.end.y,3.5,0,Math.PI*2);cx.fill();
// Hover ring
cx.strokeStyle=ec;cx.lineWidth=0.6;cx.globalAlpha=0.25;cx.beginPath();cx.arc(d.start.x,d.start.y,9,0,Math.PI*2);cx.stroke();cx.beginPath();cx.arc(d.end.x,d.end.y,9,0,Math.PI*2);cx.stroke();cx.globalAlpha=1;});
// Pending endpoint marker
if(pendEndpoint){cx.fillStyle='#00ff88';cx.beginPath();cx.arc(pendEndpoint.start.x,pendEndpoint.start.y,7,0,Math.PI*2);cx.fill();cx.strokeStyle='#00cc66';cx.lineWidth=2;cx.beginPath();cx.arc(pendEndpoint.start.x,pendEndpoint.start.y,12,0,Math.PI*2);cx.stroke();}
// DYNAMIC LINE: Pending duct drawn as REAL duct (Revit-style)
if(pendEndpoint&&pendEndpoint.start&&pendEndpoint.end){
const psx=pendEndpoint.start.x,psy=pendEndpoint.start.y;
const pex=pendEndpoint.end.x,pey=pendEndpoint.end.y;
const pdLen=Math.sqrt((pex-psx)**2+(pey-psy)**2);
if(pdLen>3){
const pdCol=COL[pendEndpoint.type]||'#2196F3';
const pdHw=Math.max(mm2px(Math.max(pendEndpoint.width||400,pendEndpoint.height||200))/2,3);
// Draw as FULL duct (same as placed ducts - Revit style)
if(pendEndpoint.shape==='Round')drawRoundDuct(psx,psy,pex,pey,pdHw,pdCol);
else drawDuctLine(psx,psy,pex,pey,pdHw,pdCol,false);
// Bright green start point indicator
cx.beginPath();cx.arc(psx,psy,6,0,Math.PI*2);cx.fillStyle='#00E676';cx.fill();
cx.strokeStyle='#fff';cx.lineWidth=2;cx.stroke();
// Dashed centerline
cx.setLineDash([6,4]);cx.strokeStyle=pdCol;cx.lineWidth=0.8;cx.globalAlpha=0.5;
cx.beginPath();cx.moveTo(psx,psy);cx.lineTo(pex,pey);cx.stroke();
cx.setLineDash([]);cx.globalAlpha=1;
// Cursor crosshair at end point  
cx.strokeStyle='#FF3D00';cx.lineWidth=1.5;
cx.beginPath();cx.moveTo(pex-8,pey);cx.lineTo(pex+8,pey);cx.moveTo(pex,pey-8);cx.lineTo(pex,pey+8);cx.stroke();
cx.beginPath();cx.arc(pex,pey,4,0,Math.PI*2);cx.stroke();
// Dimension label
const pdM2=pdLen/ppm;
const pdSz=dSzStr(pendEndpoint);
cx.font='bold '+fsPx(9)+'px Outfit';cx.fillStyle='#fff';cx.strokeStyle=pdCol;cx.lineWidth=3/zm;
const lblX2=(psx+pex)/2,lblY2=(psy+pey)/2-pdHw-8/zm;
cx.strokeText(pdM2.toFixed(2)+'m | '+pdSz,lblX2,lblY2);
cx.fillStyle=pdCol;cx.fillText(pdM2.toFixed(2)+'m | '+pdSz,lblX2,lblY2);
// Green start dot
cx.fillStyle='#00C853';cx.strokeStyle='#fff';cx.lineWidth=1.5;
cx.beginPath();cx.arc(psx,psy,4,0,Math.PI*2);cx.fill();cx.stroke();
// Crosshair at cursor end
cx.strokeStyle=pdCol;cx.lineWidth=1;
cx.beginPath();cx.moveTo(pex-6,pey);cx.lineTo(pex+6,pey);cx.moveTo(pex,pey-6);cx.lineTo(pex,pey+6);cx.stroke();
// Dimension + size label along duct (like placed ducts)
const pdM=pdLen/ppm;
const mx=(psx+pex)/2,my=(psy+pey)/2;
const ang3=Math.atan2(pey-psy,pex-psx);
cx.save();cx.translate(mx,my);
let rAng=ang3;if(rAng>Math.PI/2)rAng-=Math.PI;if(rAng<-Math.PI/2)rAng+=Math.PI;
cx.rotate(rAng);
const szTxt=dSzStr(pendEndpoint);
const dimTxt=pdM.toFixed(2)+'m';
const lblSz2=Math.max(Math.min(pdHw*0.6,7),4);
cx.font='bold '+lblSz2+'px "JetBrains Mono"';
cx.fillStyle='rgba(255,255,255,0.85)';
const tw2=Math.max(cx.measureText(szTxt+' | '+dimTxt).width+10,40);
cx.fillRect(-tw2/2,-pdHw-lblSz2*2-4,tw2,lblSz2*2+4);
cx.strokeStyle=pdCol;cx.lineWidth=0.5;cx.strokeRect(-tw2/2,-pdHw-lblSz2*2-4,tw2,lblSz2*2+4);
cx.fillStyle=pdCol;cx.textAlign='center';cx.textBaseline='middle';
cx.fillText(szTxt+' | '+dimTxt,0,-pdHw-lblSz2-2);
cx.restore();
}}
// Valves
PV.forEach(function(v){if(!v||v.x===undefined)return;
if(_hiddenSets.valves.has(v.id)||_hiddenSets.sprinklers.has(v.id))return;
if(v._fireValve&&typeof drawFireValve==='function'){drawFireValve(v);}
else{if(typeof drawValve==='function')drawValve(v);}
});
// Drop symbols at pipe-fixture connections
if(typeof drawDropSymbols==='function')drawDropSymbols();
// Equipment: Grease Traps
EQ_GT.forEach(function(g){if(typeof drawGreaseTrap==='function')drawGreaseTrap(g);});
// Equipment: Lifting Stations
EQ_LS.forEach(function(l){if(typeof drawLiftStation==='function')drawLiftStation(l);});
// ═══ PIPES: 2D Double-Line OR Single-Line ═══
if(_pipe2DMode){
  // ═══ 2D MODE: Complete independent render pass — pipes + auto-fittings + drops + arrows ═══
  try{drawAllPipes2D_Full(cx,zm);}catch(e){console.error('2D full render error:',e);}
  if(typeof drawCalcAnnotations==='function')try{drawCalcAnnotations();}catch(e){}
}else{
  // ═══ SINGLE-LINE MODE: Original drawPipe per pipe ═══
  try {
    PP.forEach(function(p, idx){
      if(!p||!p.start||!p.end)return;
      if(_hiddenSets.pipes.has(p.id))return;
      try{drawPipe(p);}catch(pipeErr){console.error('drawPipe error '+p.tag+':',pipeErr);}
    });
  }catch(err){console.error('PP.forEach error:',err);}
  // ═══ PIPE JUNCTION SYMBOLS (Single-line mode only) ═══
  (function drawPipeJunctions(){
  var junctions={};
  PP.forEach(function(p){
    PP.forEach(function(op){
      if(op===p||op.sys!==p.sys)return;
      var lsq=(op.end.x-op.start.x)**2+(op.end.y-op.start.y)**2;if(lsq<4)return;
      ['start','end'].forEach(function(ep){
        var t=Math.max(0,Math.min(1,((p[ep].x-op.start.x)*(op.end.x-op.start.x)+(p[ep].y-op.start.y)*(op.end.y-op.start.y))/lsq));
        var prx=op.start.x+t*(op.end.x-op.start.x),pry=op.start.y+t*(op.end.y-op.start.y);
        var dd=Math.sqrt((p[ep].x-prx)**2+(p[ep].y-pry)**2);
        if(dd<5&&t>0.02&&t<0.98){
          var key=Math.round(prx)+'_'+Math.round(pry);
          if(!junctions[key])junctions[key]={x:prx,y:pry,count:0,sys:p.sys};
          junctions[key].count++;
        }
      });
    });
  });
  var sysCol=function(sys){var sc=PIPE_SYS[sys];return sc?sc.col:'#333';};
  Object.keys(junctions).forEach(function(key){
    var j=junctions[key];var col=sysCol(j.sys);
    cx.save();cx.translate(j.x,j.y);
    if(j.count>=2){
      cx.strokeStyle=col;cx.lineWidth=lwMed();
      cx.beginPath();cx.moveTo(-4/zm,0);cx.lineTo(4/zm,0);cx.moveTo(0,-4/zm);cx.lineTo(0,4/zm);cx.stroke();
      cx.fillStyle='#fff';cx.beginPath();cx.arc(0,0,2/zm,0,Math.PI*2);cx.fill();
      cx.strokeStyle=col;cx.lineWidth=lwThin();cx.beginPath();cx.arc(0,0,2/zm,0,Math.PI*2);cx.stroke();
      cx.fillStyle=col;cx.font='bold '+Math.max(3,(ductSubLabelSize-1)/zm)+'px sans-serif';cx.textAlign='center';cx.textBaseline='middle';
      cx.fillText('+',0,0.5/zm);
    }else{
      cx.fillStyle='#fff';cx.beginPath();cx.arc(0,0,2.5/zm,0,Math.PI*2);cx.fill();
      cx.strokeStyle=col;cx.lineWidth=lwThin();cx.beginPath();cx.arc(0,0,2.5/zm,0,Math.PI*2);cx.stroke();
      cx.fillStyle=col;cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px sans-serif';cx.textAlign='center';cx.textBaseline='middle';
      cx.fillText('T',0,0.5/zm);
    }
    cx.restore();
  });
  })();
  // Flow arrows & drops (single-line only — 2D handles these internally)
  if(typeof FLOW_ARROWS!=='undefined')FLOW_ARROWS.forEach(function(fa){drawFlowArrow(fa);});
  if(typeof drawCalcAnnotations==='function')try{drawCalcAnnotations();}catch(e){}
  if(typeof PIPE_DROPS!=='undefined')PIPE_DROPS.forEach(function(pd){drawPipeDrop(pd);});
} // end single-line mode
// Auto elevation change indicators
var _ec=autoDetectElevChanges();
_ec.forEach(function(ec){
cx.save();cx.translate(ec.x,ec.y);
var _sys=PIPE_SYS[ec.sys];var _col=_sys?_sys.col:'#6A1B9A';
var _r=6/zm;
cx.strokeStyle=_col;cx.lineWidth=1/zm;cx.setLineDash([2/zm,2/zm]);
cx.beginPath();cx.arc(0,0,_r,0,Math.PI*2);cx.stroke();cx.setLineDash([]);
cx.fillStyle=_col;cx.font='bold '+fsPx(3)+'px JetBrains Mono';cx.textAlign='center';
cx.fillText(ec.dir==='down'?'\u2193':'\u2191',0,1.5/zm);
cx.font=fsPx(3)+'px JetBrains Mono';cx.fillStyle='#333';
cx.fillText(ec.height+'mm',0,_r+3/zm);
cx.restore();
});
if(typeof RISERS!=='undefined')RISERS.forEach(function(r){drawRiser(r);});
// Draw pipe source symbols
if(typeof PIPE_SOURCES!=='undefined'&&PIPE_SOURCES.length>0){
PIPE_SOURCES.forEach(function(src){
  cx.save();
  var sz=14/zm;var col=src.color||'#2E7D32';
  cx.translate(src.x,src.y);
  // Outer circle with fill
  cx.beginPath();cx.arc(0,0,sz,0,Math.PI*2);
  cx.fillStyle=col+'33';cx.fill();
  cx.strokeStyle=col;cx.lineWidth=2.5/zm;cx.stroke();
  // Inner triangle (pointing right = flow direction)
  cx.beginPath();cx.moveTo(-sz*0.45,-sz*0.5);cx.lineTo(sz*0.55,0);cx.lineTo(-sz*0.45,sz*0.5);cx.closePath();
  cx.fillStyle=col;cx.fill();
  // Label
  var fs=Math.max(6,9/zm);cx.font='bold '+fs+'px Outfit,sans-serif';cx.textAlign='center';cx.textBaseline='bottom';
  cx.fillStyle=col;cx.fillText(src.srcType,0,-sz-2/zm);
  cx.font=fs*0.8+'px Outfit,sans-serif';cx.fillStyle='#666';cx.textBaseline='top';
  cx.fillText('P='+src.pressure+'m',0,sz+2/zm);
  cx.restore();
});
}
// Selection highlights for risers, flow arrows, pipe drops, GT, LS
if(selRS){cx.save();cx.strokeStyle='#E91E63';cx.lineWidth=2/zm;cx.setLineDash([4/zm,4/zm]);
cx.strokeRect(selRS.x-40/zm,selRS.y-40/zm,80/zm,80/zm);cx.setLineDash([]);cx.restore();}
if(selFA){cx.save();cx.strokeStyle='#E91E63';cx.lineWidth=2/zm;
cx.beginPath();cx.arc(selFA.x,selFA.y,12/zm,0,Math.PI*2);cx.stroke();cx.restore();}
if(selPD){cx.save();cx.strokeStyle='#E91E63';cx.lineWidth=2/zm;
cx.beginPath();cx.arc(selPD.x,selPD.y,14/zm,0,Math.PI*2);cx.stroke();cx.restore();}
if(selGT){cx.save();cx.strokeStyle='#E91E63';cx.lineWidth=2/zm;cx.setLineDash([3/zm,3/zm]);
cx.beginPath();cx.arc(selGT.x,selGT.y,25/zm,0,Math.PI*2);cx.stroke();cx.setLineDash([]);cx.restore();}
if(selLS){cx.save();cx.strokeStyle='#E91E63';cx.lineWidth=2/zm;cx.setLineDash([3/zm,3/zm]);
cx.beginPath();cx.arc(selLS.x,selLS.y,30/zm,0,Math.PI*2);cx.stroke();cx.setLineDash([]);cx.restore();}
// Multi-selection highlights
if(multiSel.risers)multiSel.risers.forEach(function(r){cx.save();cx.strokeStyle='#2196F3';cx.lineWidth=1.5/zm;cx.setLineDash([3/zm,3/zm]);cx.strokeRect(r.x-40/zm,r.y-40/zm,80/zm,80/zm);cx.setLineDash([]);cx.restore();});
if(multiSel.flowArrows)multiSel.flowArrows.forEach(function(fa){cx.save();cx.strokeStyle='#2196F3';cx.lineWidth=1.5/zm;cx.beginPath();cx.arc(fa.x,fa.y,10/zm,0,Math.PI*2);cx.stroke();cx.restore();});
if(multiSel.pipeDrops)multiSel.pipeDrops.forEach(function(pd){cx.save();cx.strokeStyle='#2196F3';cx.lineWidth=1.5/zm;cx.beginPath();cx.arc(pd.x,pd.y,12/zm,0,Math.PI*2);cx.stroke();cx.restore();});
if(multiSel.grease)multiSel.grease.forEach(function(g){cx.save();cx.strokeStyle='#2196F3';cx.lineWidth=1.5/zm;cx.beginPath();cx.arc(g.x,g.y,22/zm,0,Math.PI*2);cx.stroke();cx.restore();});
if(multiSel.lifting)multiSel.lifting.forEach(function(l){cx.save();cx.strokeStyle='#2196F3';cx.lineWidth=1.5/zm;cx.beginPath();cx.arc(l.x,l.y,28/zm,0,Math.PI*2);cx.stroke();cx.restore();});
if(multiSel.vrfItems)multiSel.vrfItems.forEach(function(v){cx.save();cx.strokeStyle='#FF9800';cx.lineWidth=2/zm;cx.setLineDash([4/zm,2/zm]);var vpw=mm2px(v.w)/2+5/zm,vph=mm2px(v.h)/2+5/zm;cx.strokeRect(v.x-vpw,v.y-vph,vpw*2,vph*2);cx.setLineDash([]);cx.restore();});
// ★ Arch elements selection highlights
if(multiSel.archWalls)multiSel.archWalls.forEach(function(w){cx.save();cx.strokeStyle='#FF5722';cx.lineWidth=2.5/zm;cx.setLineDash([5/zm,3/zm]);cx.beginPath();cx.moveTo(w.p1.x,w.p1.y);cx.lineTo(w.p2.x,w.p2.y);cx.stroke();cx.setLineDash([]);cx.fillStyle='#FF5722';cx.beginPath();cx.arc(w.p1.x,w.p1.y,4/zm,0,Math.PI*2);cx.fill();cx.beginPath();cx.arc(w.p2.x,w.p2.y,4/zm,0,Math.PI*2);cx.fill();cx.restore();});
if(multiSel.archDoors)multiSel.archDoors.forEach(function(d){cx.save();cx.strokeStyle='#FF5722';cx.lineWidth=2/zm;cx.setLineDash([4/zm,2/zm]);cx.beginPath();cx.arc(d.x,d.y,15/zm,0,Math.PI*2);cx.stroke();cx.setLineDash([]);cx.restore();});
if(multiSel.archWindows)multiSel.archWindows.forEach(function(w){cx.save();cx.strokeStyle='#FF5722';cx.lineWidth=2/zm;cx.setLineDash([4/zm,2/zm]);cx.beginPath();cx.arc(w.x,w.y,15/zm,0,Math.PI*2);cx.stroke();cx.setLineDash([]);cx.restore();});
if(multiSel.archStairs)multiSel.archStairs.forEach(function(s){cx.save();cx.strokeStyle='#FF5722';cx.lineWidth=2/zm;cx.setLineDash([4/zm,2/zm]);cx.strokeRect(s.x-20/zm,s.y-20/zm,40/zm,40/zm);cx.setLineDash([]);cx.restore();});
if(multiSel.archFalseceils)multiSel.archFalseceils.forEach(function(fc){if(!fc.points||!fc.points.length)return;cx.save();cx.strokeStyle='#00BCD4';cx.lineWidth=2/zm;cx.setLineDash([5/zm,3/zm]);cx.beginPath();cx.moveTo(fc.points[0].x,fc.points[0].y);for(var fi=1;fi<fc.points.length;fi++)cx.lineTo(fc.points[fi].x,fc.points[fi].y);cx.closePath();cx.stroke();cx.setLineDash([]);cx.restore();});
if(multiSel.elSockets)multiSel.elSockets.forEach(function(s){cx.save();cx.strokeStyle='#2196F3';cx.lineWidth=1.5/zm;cx.beginPath();cx.arc(s.x,s.y,12/zm,0,Math.PI*2);cx.stroke();cx.restore();});
if(multiSel.lvDevices)multiSel.lvDevices.forEach(function(l){cx.save();cx.strokeStyle='#607D8B';cx.lineWidth=1.5/zm;cx.beginPath();cx.arc(l.x,l.y,12/zm,0,Math.PI*2);cx.stroke();cx.restore();});
// Pipe fittings  
PF.forEach(f=>{if(f&&f.x!==undefined&&!_hiddenSets.fittings.has(f.id)&&typeof drawPipeFitting==='function')drawPipeFitting(f);});
// Plumbing fixtures
PX.forEach(fx=>{if(!fx||fx.x===undefined)return;
var fxInfo=PLUMB_FIX[fx.fxType];
if(fxInfo&&fxInfo._isSprinkler){if(typeof drawSprinkler==='function')drawSprinkler(fx,fxInfo);}
else{if(typeof drawPlumbFixture==='function')drawPlumbFixture(fx);}
});
if(typeof drawFireConnNumbers==='function')drawFireConnNumbers();
// ═══ DRAW ELECTRICAL ELEMENTS ═══
if(typeof drawElectricalElements==='function')drawElectricalElements();
// ═══ DRAW LV DEVICES ═══
if(typeof drawLVDevices==='function')drawLVDevices();
if(typeof _drawLVLoopWires==='function')_drawLVLoopWires();
if(typeof _drawFASPAWires==='function')_drawFASPAWires();
if(typeof _drawCCTVWiFiRanges==='function')_drawCCTVWiFiRanges();
if(typeof _drawCCTVRange==='function')_drawCCTVRange();
if(typeof _drawWiFiRange==='function')_drawWiFiRange();
if(typeof drawFASCoverageOverlay==='function')drawFASCoverageOverlay();
if(typeof drawSmokeAreaOverlay==='function'&&typeof _smokeAreaVisible!=='undefined'&&_smokeAreaVisible)drawSmokeAreaOverlay();
if(typeof drawGasVesdaElements==='function')drawGasVesdaElements();
// Pending pipe preview
if(pendPipe&&pendPipe.start&&pendPipe.end){
const ppLen=Math.sqrt((pendPipe.end.x-pendPipe.start.x)**2+(pendPipe.end.y-pendPipe.start.y)**2);
if(ppLen>3){
const ppSys=PIPE_SYS[pendPipe.sys]||{col:'#333',dash:[],lw:1.0};
if(_pipe2DMode&&!ppSys.isRef){
  // ═══ 2D PENDING PIPE PREVIEW — double-line ═══
  var _ppHW=_p2dHW(parseInt(pendPipe.size)||25,zm);
  var _ppDx=pendPipe.end.x-pendPipe.start.x,_ppDy=pendPipe.end.y-pendPipe.start.y;
  var _ppNx=-_ppDy/ppLen*_ppHW,_ppNy=_ppDx/ppLen*_ppHW;
  // Fill
  cx.fillStyle=_p2dFill(pendPipe.sys);cx.globalAlpha=0.5;
  cx.beginPath();
  cx.moveTo(pendPipe.start.x+_ppNx,pendPipe.start.y+_ppNy);
  cx.lineTo(pendPipe.end.x+_ppNx,pendPipe.end.y+_ppNy);
  cx.lineTo(pendPipe.end.x-_ppNx,pendPipe.end.y-_ppNy);
  cx.lineTo(pendPipe.start.x-_ppNx,pendPipe.start.y-_ppNy);
  cx.closePath();cx.fill();cx.globalAlpha=1;
  // Walls
  cx.strokeStyle=ppSys.col;cx.lineWidth=lwThin();
  cx.setLineDash([5/zm,3/zm]);
  cx.beginPath();cx.moveTo(pendPipe.start.x+_ppNx,pendPipe.start.y+_ppNy);cx.lineTo(pendPipe.end.x+_ppNx,pendPipe.end.y+_ppNy);cx.stroke();
  cx.beginPath();cx.moveTo(pendPipe.start.x-_ppNx,pendPipe.start.y-_ppNy);cx.lineTo(pendPipe.end.x-_ppNx,pendPipe.end.y-_ppNy);cx.stroke();
  cx.setLineDash([]);
  // Center dashed
  cx.strokeStyle=ppSys.col;cx.lineWidth=0.4/zm;cx.globalAlpha=0.3;
  cx.setLineDash([3/zm,3/zm]);
  cx.beginPath();cx.moveTo(pendPipe.start.x,pendPipe.start.y);cx.lineTo(pendPipe.end.x,pendPipe.end.y);cx.stroke();
  cx.globalAlpha=1;cx.setLineDash([]);
}else{
cx.strokeStyle=ppSys.col;cx.lineWidth=lwThin();cx.setLineDash(ppSys.dash.map(d=>d/zm));
cx.beginPath();cx.moveTo(pendPipe.start.x,pendPipe.start.y);cx.lineTo(pendPipe.end.x,pendPipe.end.y);cx.stroke();
cx.setLineDash([]);
}
// Start dot
cx.fillStyle='#00E676';cx.beginPath();cx.arc(pendPipe.start.x,pendPipe.start.y,4/zm,0,Math.PI*2);cx.fill();
cx.strokeStyle='#fff';cx.lineWidth=1.5/zm;cx.stroke();
// End crosshair
cx.strokeStyle='#FF3D00';cx.lineWidth=1.2/zm;
cx.beginPath();cx.moveTo(pendPipe.end.x-6/zm,pendPipe.end.y);cx.lineTo(pendPipe.end.x+6/zm,pendPipe.end.y);
cx.moveTo(pendPipe.end.x,pendPipe.end.y-6/zm);cx.lineTo(pendPipe.end.x,pendPipe.end.y+6/zm);cx.stroke();
// Dimension label
const ppM=ppLen/ppm;
cx.font='bold '+fsPx(8)+'px Outfit';cx.fillStyle=ppSys.col;cx.textAlign='center';
cx.fillText('Ø'+pendPipe.size+' | '+ppM.toFixed(2)+'m',(pendPipe.start.x+pendPipe.end.x)/2,(pendPipe.start.y+pendPipe.end.y)/2-8/zm);
}
}
// Ducts — 2D or 1D mode
if(typeof _duct2DMode!=='undefined'&&_duct2DMode){
try{drawAllDucts2D_Full(cx,zm);}catch(e){console.error('2D duct render error:',e);}
// Still draw selection highlights in 2D mode
D.forEach(function(d){if(_hiddenSets.ducts.has(d.id))return;
if(selEl&&selEl.id===d.id){cx.save();cx.strokeStyle='#2196F3';cx.lineWidth=3/zm;cx.setLineDash([5/zm,3/zm]);cx.beginPath();cx.moveTo(d.start.x,d.start.y);cx.lineTo(d.end.x,d.end.y);cx.stroke();cx.setLineDash([]);cx.restore();}
});
}else{
D.forEach(function(d){if(_hiddenSets.ducts.has(d.id))return;drawDuctSegment(d);
// Selection highlight
if(selEl&&selEl.id===d.id){cx.save();cx.strokeStyle='#2196F3';cx.lineWidth=3/zm;cx.setLineDash([5/zm,3/zm]);cx.beginPath();cx.moveTo(d.start.x,d.start.y);cx.lineTo(d.end.x,d.end.y);cx.stroke();cx.setLineDash([]);cx.restore();}
// LABELS: tag + info aligned with duct direction
var mx=(d.start.x+d.end.x)/2,my=(d.start.y+d.end.y)/2;
var ddx=d.end.x-d.start.x,ddy=d.end.y-d.start.y,dlen=Math.sqrt(ddx*ddx+ddy*ddy);
if(dlen<5)return;
var ang2=Math.atan2(ddy,ddx);
if(ang2>Math.PI/2)ang2-=Math.PI;
if(ang2<-Math.PI/2)ang2+=Math.PI;
var ox=d._labelOx||0,oy=d._labelOy||0;
var pnx=-Math.sin(ang2),pny=Math.cos(ang2);
var offDist=12/zm;
var lx=mx+pnx*offDist+ox,ly=my+pny*offDist+oy;
var fs=d._labelSize||ductLabelSize;
var fs2=Math.max(fs-1,3);
var ecol=COL[d.type]||'#999';
var isLabelSel=(selDuctLabel&&selDuctLabel.id===d.id);
cx.save();cx.translate(lx,ly);cx.rotate(ang2);
if(isLabelSel){cx.strokeStyle='#2196F3';cx.lineWidth=1.5/zm;cx.setLineDash([3/zm,2/zm]);cx.strokeRect(-fs*6,-fs*1.5,fs*12,fs*3);cx.setLineDash([]);}
cx.font='bold '+(fs/zm)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='bottom';
var topTxt=d.tag+' ['+d.type.toUpperCase()+']'+(d.ahuSys?' {'+d.ahuSys+'}':'')+(d.cfm?' '+d.cfm+'CFM':'');
var tw1=cx.measureText(topTxt).width+4/zm;
cx.fillStyle='rgba(255,255,255,0.9)';cx.fillRect(-tw1/2,-fs*1.2/zm,tw1,fs*1.2/zm);
cx.strokeStyle=ecol;cx.lineWidth=0.3/zm;cx.strokeRect(-tw1/2,-fs*1.2/zm,tw1,fs*1.2/zm);
cx.fillStyle=ecol;cx.fillText(topTxt,0,-0.5/zm);
cx.restore();});
} // end 1D duct mode else
// Items
IT.forEach(it=>{if(_hiddenSets.fixtures.has(it.id))return;drawItem(it)});
// Text objects
// Draw rubber-band selection box
// Hover connector highlight
if(window._hoverConn){
cx.save();cx.fillStyle='rgba(21,101,192,0.3)';cx.strokeStyle='#1565C0';cx.lineWidth=2;
cx.beginPath();cx.arc(window._hoverConn.x,window._hoverConn.y,7,0,Math.PI*2);cx.fill();cx.stroke();
cx.font='bold '+fsPx(9)+'px Outfit';cx.fillStyle='#1565C0';
const hlbl=dSzStr(window._hoverConn);
cx.fillText(hlbl,window._hoverConn.x+10,window._hoverConn.y-8);
cx.restore();}
// Drag connect visual
drawDragConnect();
// Compass drawn in screen space below
// Edit command visual feedback
if(editCmd&&cmdData.pt1){cx.save();cx.strokeStyle='#E65100';cx.lineWidth=2;cx.setLineDash([6,4]);
cx.beginPath();cx.moveTo(cmdData.pt1.x,cmdData.pt1.y);
const mp2=cmdData.pt2||{x:cmdData.pt1.x+50,y:cmdData.pt1.y};
cx.lineTo(mp2.x,mp2.y);cx.stroke();cx.setLineDash([]);
// Draw axis marker
cx.fillStyle='#E65100';cx.beginPath();cx.arc(cmdData.pt1.x,cmdData.pt1.y,4,0,Math.PI*2);cx.fill();
cx.restore();}
if(selBox){cx.strokeStyle='#2196F3';cx.lineWidth=1;cx.setLineDash([4,3]);cx.strokeRect(selBox.x,selBox.y,selBox.w,selBox.h);cx.fillStyle='rgba(33,150,243,0.08)';cx.fillRect(selBox.x,selBox.y,selBox.w,selBox.h);cx.setLineDash([]);}
// M-Copy ghost preview
if(_mCopyMode&&lastMouseP&&typeof _mCopyDrawPreview==='function'){_mCopyDrawPreview(lastMouseP.x,lastMouseP.y);}
if(_grpCopyMode&&lastMouseP&&typeof _grpCopyDrawPreview==='function'){_grpCopyDrawPreview(lastMouseP.x,lastMouseP.y);}// Highlight multi-selected items
if((_ms("ducts"))||(_ms("items"))||(_ms("texts"))){cx.strokeStyle='#2196F3';cx.lineWidth=1.5;cx.setLineDash([3,2]);
multiSel.ducts.forEach(function(d){var mx=(d.start.x+d.end.x)/2,my=(d.start.y+d.end.y)/2;cx.strokeRect(mx-15,my-15,30,30);});
multiSel.items.forEach(function(it){cx.strokeRect(it.x-12,it.y-12,24,24);});
multiSel.texts.forEach(function(tx){cx.strokeRect(tx.x-5,tx.y-5,80,tx.size+10);});
if(multiSel.pipes)multiSel.pipes.forEach(function(pp){var mx=(pp.start.x+pp.end.x)/2,my=(pp.start.y+pp.end.y)/2;cx.strokeRect(mx-10,my-10,20,20);});
if(multiSel.valves)multiSel.valves.forEach(function(v){cx.strokeRect(v.x-10,v.y-10,20,20);});
if(multiSel.fixtures)multiSel.fixtures.forEach(function(f){
  var _mfi=PLUMB_FIX[f.fxType];
  if(_mfi&&_mfi._isSprinkler){
    // Fire sprinkler: prominent red ring with count badge
    var _mfConn=PP.some(function(cp){return cp._isFireDrop&&cp._connFixture===f.tag;});
    cx.strokeStyle=_mfConn?'#4CAF50':'#D50000';cx.lineWidth=2.5/zm;cx.setLineDash([]);
    cx.beginPath();cx.arc(f.x,f.y,14/zm,0,Math.PI*2);cx.stroke();
    if(!_mfConn){cx.fillStyle='rgba(213,0,0,0.1)';cx.fill();}
  }else{cx.strokeRect(f.x-15,f.y-15,30,30);}
});
if(multiSel.fittings)multiSel.fittings.forEach(function(pf){cx.strokeRect(pf.x-8,pf.y-8,16,16);});
if(multiSel.elSockets)multiSel.elSockets.forEach(function(es){cx.strokeStyle='#1A237E';cx.strokeRect(es.x-12,es.y-12,24,24);});
if(multiSel.lvDevices)multiSel.lvDevices.forEach(function(lv){cx.strokeStyle='#455A64';cx.strokeRect(lv.x-12,lv.y-12,24,24);});
if(multiSel.fireValves)multiSel.fireValves.forEach(function(fv){cx.strokeStyle='#D50000';cx.strokeRect(fv.x-10,fv.y-10,20,20);});
cx.setLineDash([]);}
// ═══ SPRINKLER COVERAGE ANALYSIS OVERLAY ═══
if(window._spkHull&&window._spkHull.length>=3){
cx.save();
// Draw convex hull polygon (shaded)
cx.fillStyle='rgba(213,0,0,0.06)';cx.strokeStyle='rgba(213,0,0,0.5)';cx.lineWidth=2/zm;
cx.setLineDash([8/zm,4/zm]);
cx.beginPath();cx.moveTo(window._spkHull[0].x,window._spkHull[0].y);
for(var _hi=1;_hi<window._spkHull.length;_hi++)cx.lineTo(window._spkHull[_hi].x,window._spkHull[_hi].y);
cx.closePath();cx.fill();cx.stroke();cx.setLineDash([]);
// Draw edge lengths in meters
cx.fillStyle='rgba(213,0,0,0.7)';cx.font='bold '+fsPx(5)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='middle';
for(var _hi=0;_hi<window._spkHull.length;_hi++){
  var _hj=(_hi+1)%window._spkHull.length;
  var _emx=(window._spkHull[_hi].x+window._spkHull[_hj].x)/2;
  var _emy=(window._spkHull[_hi].y+window._spkHull[_hj].y)/2;
  var _edist=Math.sqrt((window._spkHull[_hi].x-window._spkHull[_hj].x)**2+(window._spkHull[_hi].y-window._spkHull[_hj].y)**2)/ppm;
  cx.fillText(_edist.toFixed(1)+'m',_emx,_emy-6/zm);
}
cx.restore();
}else if(window._spkAnalysis&&window._spkAnalysis.bbox){
cx.save();
cx.strokeStyle='rgba(213,0,0,0.35)';cx.lineWidth=1.5/zm;cx.setLineDash([6/zm,4/zm]);
var _bb=window._spkAnalysis.bbox;
cx.strokeRect(_bb.x,_bb.y,_bb.w,_bb.h);cx.setLineDash([]);
// Dimension labels
cx.fillStyle='rgba(213,0,0,0.6)';cx.font='bold '+fsPx(5)+'px JetBrains Mono';cx.textAlign='center';
cx.fillText(px2m(_bb.w).toFixed(1)+'m',_bb.x+_bb.w/2,_bb.y-4/zm);
cx.save();cx.translate(_bb.x-4/zm,_bb.y+_bb.h/2);cx.rotate(-Math.PI/2);cx.fillText(px2m(_bb.h).toFixed(1)+'m',0,0);cx.restore();
cx.restore();
}
// Draw selected pipe element highlight
if(selPP){cx.save();cx.strokeStyle='#E91E63';cx.lineWidth=3/zm;cx.setLineDash([4/zm,4/zm]);cx.beginPath();cx.moveTo(selPP.start.x,selPP.start.y);cx.lineTo(selPP.end.x,selPP.end.y);cx.stroke();cx.setLineDash([]);
// Grip squares at endpoints (for stretch)
var gs=6/zm;
cx.fillStyle='#1565C0';cx.strokeStyle='#fff';cx.lineWidth=1.5/zm;
cx.fillRect(selPP.start.x-gs/2,selPP.start.y-gs/2,gs,gs);cx.strokeRect(selPP.start.x-gs/2,selPP.start.y-gs/2,gs,gs);
cx.fillStyle='#D50000';
cx.fillRect(selPP.end.x-gs/2,selPP.end.y-gs/2,gs,gs);cx.strokeRect(selPP.end.x-gs/2,selPP.end.y-gs/2,gs,gs);
// NOTE: S/E labels removed - confusing. Blue=start, Red=end is clear from colors
cx.restore();}
if(selPV){cx.save();cx.strokeStyle='#E91E63';cx.lineWidth=2/zm;cx.setLineDash([3/zm,3/zm]);cx.strokeRect(selPV.x-12/zm,selPV.y-12/zm,24/zm,24/zm);cx.setLineDash([]);cx.restore();}
if(selPX){cx.save();cx.strokeStyle='#E91E63';cx.lineWidth=2/zm;cx.setLineDash([3/zm,3/zm]);cx.strokeRect(selPX.x-20/zm,selPX.y-20/zm,40/zm,40/zm);cx.setLineDash([]);cx.restore();}
TX.forEach(t=>{if(_hiddenSets&&_hiddenSets.sockets&&_hiddenSets.sockets.has(t.id))return;const isS=selTx&&selTx.id===t.id;cx.save();cx.font=t.style+' '+t.size+'px "'+t.font+'"';cx.textAlign='left';cx.textBaseline='top';const lines=t.text.split('\n');
// Calculate text dimensions
var maxW=0;lines.forEach(l=>{maxW=Math.max(maxW,cx.measureText(l).width);});var totalH=lines.length*t.size*1.3;
var pad=t.box?t.box.pad||8:0;
var bx=t.x-pad, by=t.y-pad, bw=maxW+pad*2, bh=totalH+pad*2;

// ═══ LEADER LINE + FILLED 15° ARROWHEAD ═══
if(t.anchor){
var ax=t.anchor.x, ay=t.anchor.y;
// Find box edge intersection for leader endpoint
var boxCX=bx+bw/2, boxCY=by+bh/2;
var dxL=boxCX-ax, dyL=boxCY-ay;
var leX,leY;
if(Math.abs(dxL)>Math.abs(dyL)){
if(dxL>0){leX=bx;leY=boxCY;}else{leX=bx+bw;leY=boxCY;}
}else{
if(dyL>0){leY=by;leX=boxCX;}else{leY=by+bh;leX=boxCX;}
}
// Leader line
cx.strokeStyle=t.box?.border||'#333';cx.lineWidth=Math.max(1.2,1.5/zm);
cx.beginPath();cx.moveTo(ax,ay);cx.lineTo(leX,leY);cx.stroke();
// Filled arrowhead at anchor — 15° half-angle
var arwAngle=Math.atan2(leY-ay,leX-ax);
var arwLen=Math.max(10,12/zm);
var halfA=15*Math.PI/180; // 15 degrees
cx.fillStyle=t.box?.border||'#333';
cx.beginPath();
cx.moveTo(ax,ay);
cx.lineTo(ax+arwLen*Math.cos(arwAngle-halfA),ay+arwLen*Math.sin(arwAngle-halfA));
cx.lineTo(ax+arwLen*0.7*Math.cos(arwAngle),ay+arwLen*0.7*Math.sin(arwAngle));
cx.lineTo(ax+arwLen*Math.cos(arwAngle+halfA),ay+arwLen*Math.sin(arwAngle+halfA));
cx.closePath();cx.fill();
// Anchor dot
cx.beginPath();cx.arc(ax,ay,Math.max(2.5,3/zm),0,Math.PI*2);cx.fill();
}

// Draw box if configured
if(t.box&&t.box.style!=='none'){
var rad=t.box.radius||8;var bwid=t.box.bw||1.5;
var opac=(t.box.opacity||100)/100;cx.globalAlpha=opac;cx.fillStyle=t.box.fill||'#ffffff';
if(t.box.style==='rounded'){
cx.beginPath();cx.moveTo(bx+rad,by);cx.lineTo(bx+bw-rad,by);cx.quadraticCurveTo(bx+bw,by,bx+bw,by+rad);cx.lineTo(bx+bw,by+bh-rad);cx.quadraticCurveTo(bx+bw,by+bh,bx+bw-rad,by+bh);cx.lineTo(bx+rad,by+bh);cx.quadraticCurveTo(bx,by+bh,bx,by+bh-rad);cx.lineTo(bx,by+rad);cx.quadraticCurveTo(bx,by,bx+rad,by);cx.closePath();cx.fill();
cx.globalAlpha=1;cx.strokeStyle=t.box.border||'#333333';cx.lineWidth=bwid;cx.stroke();
}else if(t.box.style==='rect'){
cx.fillRect(bx,by,bw,bh);cx.globalAlpha=1;cx.strokeStyle=t.box.border||'#333333';cx.lineWidth=bwid;cx.strokeRect(bx,by,bw,bh);
}else if(t.box.style==='pill'){
var pillR=bh/2;cx.beginPath();cx.moveTo(bx+pillR,by);cx.lineTo(bx+bw-pillR,by);cx.arc(bx+bw-pillR,by+pillR,pillR,-Math.PI/2,Math.PI/2);cx.lineTo(bx+pillR,by+bh);cx.arc(bx+pillR,by+pillR,pillR,Math.PI/2,3*Math.PI/2);cx.closePath();cx.fill();cx.globalAlpha=1;cx.strokeStyle=t.box.border||'#333333';cx.lineWidth=bwid;cx.stroke();
}else if(t.box.style==='cloud'){
cx.beginPath();cx.moveTo(bx+rad,by);cx.lineTo(bx+bw-rad,by);cx.quadraticCurveTo(bx+bw,by,bx+bw,by+rad);cx.lineTo(bx+bw,by+bh-rad);cx.quadraticCurveTo(bx+bw,by+bh,bx+bw-rad,by+bh);
var tailX=bx+bw*0.3;cx.lineTo(tailX+12,by+bh);cx.lineTo(tailX-4,by+bh+pad*1.5);cx.lineTo(tailX-2,by+bh);
cx.lineTo(bx+rad,by+bh);cx.quadraticCurveTo(bx,by+bh,bx,by+bh-rad);cx.lineTo(bx,by+rad);cx.quadraticCurveTo(bx,by,bx+rad,by);cx.closePath();cx.fill();
cx.globalAlpha=1;cx.strokeStyle=t.box.border||'#333333';cx.lineWidth=bwid;cx.stroke();
}
cx.globalAlpha=1;
}
// Draw text
cx.fillStyle=t.color;lines.forEach((line,i)=>{cx.fillText(line,t.x,t.y+i*(t.size*1.3));});
// Selection highlight + drag/stretch handles
if(isS){cx.strokeStyle='#2196F3';cx.lineWidth=1.5;cx.setLineDash([4,3]);
var sx=bx-3,sy=by-3,sw=bw+6,sh=bh+6;
cx.strokeRect(sx,sy,sw,sh);cx.setLineDash([]);
// Corner handles for stretch
var hr=Math.max(3,3.5/zm);cx.fillStyle='#2196F3';
[[sx,sy],[sx+sw,sy],[sx+sw,sy+sh],[sx,sy+sh]].forEach(function(c){cx.beginPath();cx.arc(c[0],c[1],hr,0,Math.PI*2);cx.fill();});
// Anchor handle (green diamond) if has leader
if(t.anchor){cx.fillStyle='#4CAF50';cx.save();cx.translate(t.anchor.x,t.anchor.y);cx.rotate(Math.PI/4);cx.fillRect(-hr*1.2,-hr*1.2,hr*2.4,hr*2.4);cx.restore();}
}
cx.restore();});
// Measurements — solid continuous lines with arrows (zoom-scaled)
MEAS.forEach(m=>{if(!m||!m.p1||!m.p2)return;const dx2=m.p2.x-m.p1.x,dy2=m.p2.y-m.p1.y,len2=Math.sqrt(dx2*dx2+dy2*dy2);if(len2<2)return;const ux=dx2/len2,uy=dy2/len2,nx=-uy,ny=ux;const off=6/zm;const lw=1.2/zm;
cx.strokeStyle='#1B5E20';cx.lineWidth=lw;cx.beginPath();cx.moveTo(m.p1.x+nx*off,m.p1.y+ny*off);cx.lineTo(m.p1.x-nx*off,m.p1.y-ny*off);cx.stroke();cx.beginPath();cx.moveTo(m.p2.x+nx*off,m.p2.y+ny*off);cx.lineTo(m.p2.x-nx*off,m.p2.y-ny*off);cx.stroke();
cx.strokeStyle='#2E7D32';cx.lineWidth=1.5/zm;cx.beginPath();cx.moveTo(m.p1.x,m.p1.y);cx.lineTo(m.p2.x,m.p2.y);cx.stroke();
const aw=5/zm,ah=3/zm;cx.fillStyle='#2E7D32';cx.beginPath();cx.moveTo(m.p2.x,m.p2.y);cx.lineTo(m.p2.x-ux*aw+nx*ah,m.p2.y-uy*aw+ny*ah);cx.lineTo(m.p2.x-ux*aw-nx*ah,m.p2.y-uy*aw-ny*ah);cx.closePath();cx.fill();cx.beginPath();cx.moveTo(m.p1.x,m.p1.y);cx.lineTo(m.p1.x+ux*aw+nx*ah,m.p1.y+uy*aw+ny*ah);cx.lineTo(m.p1.x+ux*aw-nx*ah,m.p1.y+uy*aw-ny*ah);cx.closePath();cx.fill();
// Green endpoint dots
cx.fillStyle='#2E7D32';cx.beginPath();cx.arc(m.p1.x,m.p1.y,3/zm,0,Math.PI*2);cx.fill();cx.beginPath();cx.arc(m.p2.x,m.p2.y,3/zm,0,Math.PI*2);cx.fill();
// Recalculate distance live with current ppm
const liveD=px2m(len2);const liveMM=liveD*1000;
const mx2=(m.p1.x+m.p2.x)/2+nx*(10/zm),my2=(m.p1.y+m.p2.y)/2+ny*(10/zm);
var mFS=Math.max(7,9/zm);cx.font='bold '+mFS+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
var dtxt=liveD>=1?liveD.toFixed(2)+'m':Math.round(liveMM)+'mm';
var dtw=cx.measureText(dtxt).width+8/zm;var dth=mFS+4/zm;
cx.fillStyle='rgba(255,255,255,0.95)';cx.fillRect(mx2-dtw/2,my2-dth/2,dtw,dth);cx.strokeStyle='#2E7D32';cx.lineWidth=lwThin();cx.strokeRect(mx2-dtw/2,my2-dth/2,dtw,dth);cx.fillStyle='#1B5E20';cx.fillText(dtxt,mx2,my2);
});
// ═══ REFERENCE LINES — user-drawn guide/construction lines ═══
if(REF_LINES)REF_LINES.forEach(function(rl){
var dx3=rl.p2.x-rl.p1.x,dy3=rl.p2.y-rl.p1.y,len3=Math.sqrt(dx3*dx3+dy3*dy3);
if(len3<1)return;
// Main line with user style
cx.strokeStyle=rl.color||'#9C27B0';
cx.lineWidth=(rl.width||1.5)/zm;
cx.setLineDash(getDashArray(rl.dash||'solid',rl.width||1.5,zm));
cx.beginPath();cx.moveTo(rl.p1.x,rl.p1.y);cx.lineTo(rl.p2.x,rl.p2.y);cx.stroke();
cx.setLineDash([]);
// Endpoint markers (small diamond shapes)
var emSz=3.5/zm;
[rl.p1,rl.p2].forEach(function(pt){
  cx.fillStyle=rl.color||'#9C27B0';
  cx.beginPath();
  cx.moveTo(pt.x,pt.y-emSz);cx.lineTo(pt.x+emSz,pt.y);
  cx.lineTo(pt.x,pt.y+emSz);cx.lineTo(pt.x-emSz,pt.y);
  cx.closePath();cx.fill();
});
// Label at midpoint
var lbl=rl.label||rl.tag||'';
if(lbl){
  var mx4=(rl.p1.x+rl.p2.x)/2,my4=(rl.p1.y+rl.p2.y)/2;
  var ux3=dx3/len3,uy3=dy3/len3,nx3=-uy3,ny3=ux3;
  var lblOff=10/zm;
  var lx=mx4+nx3*lblOff,ly=my4+ny3*lblOff;
  var lblFs=Math.max(3,ductSubLabelSize/zm);
  cx.font='bold '+lblFs+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
  var ltw=cx.measureText(lbl).width+6/zm,lth=lblFs+4/zm;
  cx.fillStyle='rgba(255,255,255,0.9)';cx.fillRect(lx-ltw/2,ly-lth/2,ltw,lth);
  cx.strokeStyle=rl.color||'#9C27B0';cx.lineWidth=lwThin();cx.strokeRect(lx-ltw/2,ly-lth/2,ltw,lth);
  cx.fillStyle=rl.color||'#9C27B0';cx.fillText(lbl,lx,ly);
}
// Length display (small, below label)
var lenMM=px2m(len3)*1000;
var lenTxt=lenMM>=1000?(lenMM/1000).toFixed(2)+'m':Math.round(lenMM)+'mm';
var lmx=(rl.p1.x+rl.p2.x)/2,lmy=(rl.p1.y+rl.p2.y)/2;
var nx4=-(dy3/len3),ny4=dx3/len3;
var dlOff=(lbl?20:10)/zm;
cx.font=(Math.max(3,ductSubLabelSize/zm))+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
cx.fillStyle='rgba(0,0,0,0.4)';cx.fillText(lenTxt,lmx+nx4*dlOff,lmy+ny4*dlOff);
});
// AREAS rendering
AREAS.forEach(a=>{
const liveM2=(a.type==='wall'||a.type==='glazing')?
px2m(Math.sqrt((a.pts[1].x-a.pts[0].x)**2+(a.pts[1].y-a.pts[0].y)**2))*a.height:
(a.type==='rect'||a.type==='poly')?calcPolyArea(a.pts)/(ppm*ppm):0;
const isSel=(selArea&&selArea===a);
if(a.type==='rect'){
cx.strokeStyle=isSel?'#E91E63':'#00695C';cx.lineWidth=isSel?2.5:1.5;cx.beginPath();
a.pts.forEach((pt,i)=>{i===0?cx.moveTo(pt.x,pt.y):cx.lineTo(pt.x,pt.y);});
cx.closePath();cx.stroke();cx.fillStyle=isSel?'rgba(233,30,99,0.1)':'rgba(0,105,92,0.06)';cx.fill();
if(isSel){a.pts.forEach(pt=>{cx.fillStyle='#E91E63';cx.beginPath();cx.arc(pt.x,pt.y,4,0,Math.PI*2);cx.fill();});}
let cxA=0,cyA=0;a.pts.forEach(pt=>{cxA+=pt.x;cyA+=pt.y;});cxA/=4;cyA/=4;
const nm=a.name||'';const txt=liveM2.toFixed(2)+' m\u00B2';
var _afs=fsPx(9);cx.font='bold '+_afs+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
const tw=Math.max(cx.measureText(txt).width,nm?cx.measureText(nm).width:0)+12/zm;
const bh=nm?26/zm:14/zm;
cx.fillStyle='rgba(255,255,255,0.92)';cx.fillRect(cxA-tw/2,cyA-bh/2,tw,bh);
cx.strokeStyle=isSel?'#E91E63':'#00695C';cx.lineWidth=isSel?1.5:0.5;cx.strokeRect(cxA-tw/2,cyA-bh/2,tw,bh);
cx.fillStyle=isSel?'#E91E63':'#00695C';
if(nm){cx.font='bold '+fsPx(8)+'px "Outfit"';cx.fillText(nm,cxA,cyA-6/zm);cx.font='bold '+_afs+'px "JetBrains Mono"';cx.fillText(txt,cxA,cyA+6/zm);}
else{cx.fillText(txt,cxA,cyA);}
const w2=Math.abs(a.pts[1].x-a.pts[0].x)/ppm,h2=Math.abs(a.pts[2].y-a.pts[1].y)/ppm;
cx.font=fsPx(6)+'px "JetBrains Mono"';cx.fillStyle='rgba(0,105,92,0.7)';cx.fillText(w2.toFixed(2)+'\u00D7'+h2.toFixed(2)+'m',cxA,cyA+bh/2+8/zm);
}else if(a.type==='poly'){
cx.strokeStyle=isSel?'#E91E63':'#00695C';cx.lineWidth=isSel?2.5:1.5;cx.beginPath();
a.pts.forEach((pt,i)=>{i===0?cx.moveTo(pt.x,pt.y):cx.lineTo(pt.x,pt.y);});
cx.closePath();cx.stroke();cx.fillStyle=isSel?'rgba(233,30,99,0.1)':'rgba(0,105,92,0.06)';cx.fill();
a.pts.forEach(pt=>{cx.fillStyle=isSel?'#E91E63':'#00695C';cx.beginPath();cx.arc(pt.x,pt.y,isSel?4:2,0,Math.PI*2);cx.fill();});
let cxA=0,cyA=0;a.pts.forEach(pt=>{cxA+=pt.x;cyA+=pt.y;});cxA/=a.pts.length;cyA/=a.pts.length;
const nm=a.name||'';const txt=liveM2.toFixed(2)+' m\u00B2';
var _pfs=fsPx(9);cx.font='bold '+_pfs+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
const tw=Math.max(cx.measureText(txt).width,nm?cx.measureText(nm).width:0)+12/zm;
const bh=nm?26/zm:14/zm;
cx.fillStyle='rgba(255,255,255,0.92)';cx.fillRect(cxA-tw/2,cyA-bh/2,tw,bh);
cx.strokeStyle=isSel?'#E91E63':'#00695C';cx.lineWidth=isSel?1.5:0.5;cx.strokeRect(cxA-tw/2,cyA-bh/2,tw,bh);
cx.fillStyle=isSel?'#E91E63':'#00695C';
if(nm){cx.font='bold '+fsPx(8)+'px "Outfit"';cx.fillText(nm,cxA,cyA-6/zm);cx.font='bold '+_pfs+'px "JetBrains Mono"';cx.fillText(txt,cxA,cyA+6/zm);}
else{cx.fillText(txt,cxA,cyA);}
cx.font=fsPx(6)+'px "JetBrains Mono"';cx.fillStyle='rgba(0,105,92,0.5)';cx.fillText(a.pts.length+'-sided',cxA,cyA+bh/2+8/zm);
}else if(a.type==='wall'||a.type==='glazing'){
const col=isSel?'#E91E63':(a.col||'#E65100');const suffix=a.type==='wall'?' m\u00B2-W':' m\u00B2-G';
cx.strokeStyle=col;cx.lineWidth=isSel?4:(a.type==='wall'?3:2.5);
if(a.type==='glazing'){cx.setLineDash([6,3]);}
cx.beginPath();cx.moveTo(a.pts[0].x,a.pts[0].y);cx.lineTo(a.pts[1].x,a.pts[1].y);cx.stroke();cx.setLineDash([]);
cx.fillStyle=col;cx.beginPath();cx.arc(a.pts[0].x,a.pts[0].y,isSel?5:3,0,Math.PI*2);cx.fill();
cx.beginPath();cx.arc(a.pts[1].x,a.pts[1].y,isSel?5:3,0,Math.PI*2);cx.fill();
const mxA=(a.pts[0].x+a.pts[1].x)/2,myA=(a.pts[0].y+a.pts[1].y)/2;
var _wfs=fsPx(9);const txt=liveM2.toFixed(2)+suffix;cx.font='bold '+_wfs+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
const tw=cx.measureText(txt).width+8/zm;var _wbh=18/zm;cx.fillStyle='rgba(255,255,255,0.92)';cx.fillRect(mxA-tw/2,myA-_wbh/2,tw,_wbh);
cx.strokeStyle=col;cx.lineWidth=0.5;cx.strokeRect(mxA-tw/2,myA-_wbh/2,tw,_wbh);
cx.fillStyle=col;cx.fillText(txt,mxA,myA-1/zm);
const lenM=px2m(Math.sqrt((a.pts[1].x-a.pts[0].x)**2+(a.pts[1].y-a.pts[0].y)**2));
cx.font=fsPx(6)+'px "JetBrains Mono"';cx.fillText(lenM.toFixed(2)+'m \u00D7 '+a.height+'m(H)',mxA,myA+8/zm);
}});
// ZONES rendering
ZONES.forEach((z,zi)=>{
const liveM2=calcPolyArea(z.pts)/(ppm*ppm);
const col=zoneStrokeColors[zi%zoneStrokeColors.length];
const fill=zoneColors[zi%zoneColors.length];
const isSelected=(selZone&&selZone.id===z.id);
// Fill
cx.fillStyle=isSelected?'rgba(233,30,99,0.18)':fill;
cx.beginPath();z.pts.forEach((pt,i)=>{i===0?cx.moveTo(pt.x,pt.y):cx.lineTo(pt.x,pt.y);});cx.closePath();cx.fill();
// Stroke (boundary lines)
cx.strokeStyle=isSelected?'#E91E63':col;cx.lineWidth=isSelected?3:2;
cx.beginPath();z.pts.forEach((pt,i)=>{i===0?cx.moveTo(pt.x,pt.y):cx.lineTo(pt.x,pt.y);});cx.closePath();cx.stroke();
// Corner dots
z.pts.forEach(pt=>{cx.fillStyle=col;cx.beginPath();cx.arc(pt.x,pt.y,3,0,Math.PI*2);cx.fill();});
// Centroid label
let cxZ=0,cyZ=0;z.pts.forEach(pt=>{cxZ+=pt.x;cyZ+=pt.y;});cxZ/=z.pts.length;cyZ/=z.pts.length;
const txt=liveM2.toFixed(2)+' m²';
var _zfs=fsPx(10);cx.font='bold '+_zfs+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
const tw=cx.measureText(txt).width+10/zm;var _zbh=28/zm;
cx.fillStyle='rgba(255,255,255,0.92)';cx.fillRect(cxZ-tw/2,cyZ-_zbh/2,tw,_zbh);
cx.strokeStyle=col;cx.lineWidth=1;cx.strokeRect(cxZ-tw/2,cyZ-_zbh/2,tw,_zbh);
cx.fillStyle=col;cx.fillText(txt,cxZ,cyZ-3/zm);
// Zone label and perimeter
let livePerim=0;for(let i=0;i<z.pts.length;i++){const j=(i+1)%z.pts.length;const dx=z.pts[j].x-z.pts[i].x,dy=z.pts[j].y-z.pts[i].y;livePerim+=Math.sqrt(dx*dx+dy*dy);}
cx.font='bold '+fsPx(7)+'px "JetBrains Mono"';cx.fillStyle=col;cx.fillText(z.label,cxZ,cyZ+8/zm);
cx.font=fsPx(6)+'px "JetBrains Mono"';cx.fillStyle='rgba(0,0,0,0.5)';cx.fillText('P='+((livePerim/ppm)).toFixed(1)+'m | '+z.pts.length+'-sided',cxZ,cyZ+16/zm);
// Segment lengths on each edge
z.pts.forEach((pt,i)=>{const j=(i+1)%z.pts.length;const nx=(pt.x+z.pts[j].x)/2,ny=(pt.y+z.pts[j].y)/2;
const segL=Math.sqrt((z.pts[j].x-pt.x)**2+(z.pts[j].y-pt.y)**2)/ppm;
cx.font=fsPx(6)+'px "JetBrains Mono"';cx.fillStyle=col;cx.textAlign='center';cx.fillText(segL.toFixed(1)+'m',nx,ny-5/zm);});
});
if(measPts.length===1){cx.fillStyle='#2E7D32';cx.beginPath();cx.arc(measPts[0].x,measPts[0].y,4,0,Math.PI*2);cx.fill();}
// Scale points
if(scPts.length>0){scPts.forEach((p,i)=>{
// OSnap indicator shapes
cx.lineWidth=2;
if(p.snapType==='End'){cx.strokeStyle='#f44336';cx.beginPath();cx.rect(p.x-5,p.y-5,10,10);cx.stroke();} // square for endpoint
else if(p.snapType==='Mid'){cx.strokeStyle='#ff9800';cx.beginPath();cx.moveTo(p.x,p.y-6);cx.lineTo(p.x+6,p.y+4);cx.lineTo(p.x-6,p.y+4);cx.closePath();cx.stroke();} // triangle for midpoint
else if(p.snapType==='Center'){cx.strokeStyle='#4caf50';cx.beginPath();cx.arc(p.x,p.y,5,0,Math.PI*2);cx.stroke();cx.beginPath();cx.moveTo(p.x-6,p.y);cx.lineTo(p.x+6,p.y);cx.stroke();cx.beginPath();cx.moveTo(p.x,p.y-6);cx.lineTo(p.x,p.y+6);cx.stroke();} // crosshair for center
else{cx.fillStyle='#f44336';cx.beginPath();cx.arc(p.x,p.y,5,0,Math.PI*2);cx.fill();} // dot for free point
// Number label
cx.fillStyle='#fff';cx.font='bold 8px Arial';cx.textAlign='center';cx.textBaseline='middle';
cx.fillStyle='rgba(244,67,54,0.85)';cx.beginPath();cx.arc(p.x+10,p.y-10,7,0,Math.PI*2);cx.fill();
cx.fillStyle='#fff';cx.fillText(''+(i+1),p.x+10,p.y-10);
});if(scPts.length===2){cx.strokeStyle='#f44336';cx.lineWidth=2;cx.setLineDash([6,3]);cx.beginPath();cx.moveTo(scPts[0].x,scPts[0].y);cx.lineTo(scPts[1].x,scPts[1].y);cx.stroke();cx.setLineDash([]);const mx3=(scPts[0].x+scPts[1].x)/2,my3=(scPts[0].y+scPts[1].y)/2;const pd=Math.sqrt((scPts[1].x-scPts[0].x)**2+(scPts[1].y-scPts[0].y)**2);cx.font='bold 9px "JetBrains Mono"';cx.fillStyle='rgba(244,67,54,0.9)';const tw=cx.measureText(pd.toFixed(0)+'px').width+8;cx.beginPath();cx.roundRect(mx3-tw/2,my3-8,tw,16,3);cx.fill();cx.fillStyle='#fff';cx.textAlign='center';cx.fillText(pd.toFixed(0)+'px',mx3,my3+3);}}
cx.restore();
// Scale ruler (screen space - always visible at bottom left)
cx.save();cx.setTransform(1,0,0,1,0,0);const rlY=cv.height-18,rl1m=ppm*zm;
if(rl1m>10){const rLen=rl1m>=50?rl1m:rl1m*5;const rMtr=rl1m>=50?1:5;const rLabel=rMtr>=1?rMtr+'m':(rMtr*1000)+'mm';
cx.strokeStyle='rgba(0,0,0,0.6)';cx.lineWidth=2;cx.beginPath();cx.moveTo(10,rlY);cx.lineTo(10+rLen,rlY);cx.stroke();
cx.beginPath();cx.moveTo(10,rlY-5);cx.lineTo(10,rlY+3);cx.stroke();
cx.beginPath();cx.moveTo(10+rLen,rlY-5);cx.lineTo(10+rLen,rlY+3);cx.stroke();
cx.fillStyle='rgba(255,255,255,0.85)';cx.fillRect(10+rLen/2-20,rlY-12,40,11);
cx.font='bold 8px "JetBrains Mono"';cx.fillStyle='#333';cx.textAlign='center';cx.fillText(rLabel,10+rLen/2,rlY-3);
cx.font='6px "JetBrains Mono"';cx.fillStyle='rgba(0,0,0,0.4)';cx.textAlign='left';cx.fillText('Scale:'+ppm.toFixed(0)+'px/m',10,rlY+10);}

// ═══ SEGMENT LABELS REMOVED - Use Revit-Style Annotations Instead ═══
// Segment labels for progressive sizing are now created via ANNOTATIONS array
// Use autoGenerateAnnotations() to create labels for all pipes including segments
// This ensures text is ALWAYS readable regardless of zoom level!

cx.restore();

// ═══ OLD ANNOTATIONS RENDERING REMOVED — Single system: EL_ANNOTATIONS via drawAnnotations() ═══

cx.restore();
// Compass (screen space - near cursor)
if(pendEndpoint||pendD){
cx.save();
drawCompass(cx,lastScreenPos.x+50,lastScreenPos.y-50);
cx.restore();
}
if(showTitleBlock){cx.strokeStyle='#333';cx.lineWidth=2;cx.strokeRect(cv.width-170,0,170,cv.height);}

document.getElementById('dC').textContent=D.length;document.getElementById('iC').textContent=IT.length;document.getElementById('tC').textContent=TX.length;document.getElementById('zI').textContent=Math.round(zm*100)+'%';document.getElementById('pI').textContent=Math.round(panX)+','+Math.round(panY);document.getElementById('scI').textContent=ppm.toFixed(1)+'px/m';document.getElementById('gI').textContent=(gridOn?'ON':'OFF')+' '+gridSp;
}catch(_drawErr){console.error('draw() error:',_drawErr);_showErrorToast('Render error: '+_drawErr.message);try{autoSaveProject();}catch(_ae){}}}
// HIT TESTS

// Hit-test functions for pipe elements
function fPA(px,py){
// Find pipe near point (line proximity test)
var best=null,bestD=12;
PP.forEach(function(p){
var dx=p.end.x-p.start.x,dy=p.end.y-p.start.y;
var len2=dx*dx+dy*dy;
if(len2<1)return;
var t=Math.max(0,Math.min(1,((px-p.start.x)*dx+(py-p.start.y)*dy)/len2));
var nx=p.start.x+t*dx,ny=p.start.y+t*dy;
var d=Math.sqrt((px-nx)*(px-nx)+(py-ny)*(py-ny));
if(d<bestD){bestD=d;best=p;}
});
return best;
}
function fVA(px,py){
var best=null,bestD=15;
PV.forEach(function(v){
var d=Math.sqrt((px-v.x)*(px-v.x)+(py-v.y)*(py-v.y));
if(d<bestD){bestD=d;best=v;}
});
return best;
}
function fXA(px,py){
var best=null,bestD=20;
PX.forEach(function(f){
var d=Math.sqrt((px-f.x)*(px-f.x)+(py-f.y)*(py-f.y));
if(d<bestD){bestD=d;best=f;}
});
return best;
}
function fGTA(px,py){
var best=null,bestD=30;
EQ_GT.forEach(function(g){var d=Math.sqrt((px-g.x)*(px-g.x)+(py-g.y)*(py-g.y));if(d<bestD){bestD=d;best=g;}});
return best;
}
function fLSA(px,py){
var best=null,bestD=30;
EQ_LS.forEach(function(l){var d=Math.sqrt((px-l.x)*(px-l.x)+(py-l.y)*(py-l.y));if(d<bestD){bestD=d;best=l;}});
return best;
}
// Hit test for Risers
function fRSA(px,py){
var best=null,bestD=40;
RISERS.forEach(function(r){var d=Math.sqrt((px-r.x)*(px-r.x)+(py-r.y)*(py-r.y));if(d<bestD){bestD=d;best=r;}
});return best;}
// Hit test for Flow Arrows
function fFAA(px,py){
var best=null,bestD=20;
FLOW_ARROWS.forEach(function(fa){var d=Math.sqrt((px-fa.x)*(px-fa.x)+(py-fa.y)*(py-fa.y));if(d<bestD){bestD=d;best=fa;}
});return best;}
// Hit test for Pipe Drops
function fPDA(px,py){
var best=null,bestD=20;
PIPE_DROPS.forEach(function(pd){var d=Math.sqrt((px-pd.x)*(px-pd.x)+(py-pd.y)*(py-pd.y));if(d<bestD){bestD=d;best=pd;}
});return best;}
// Selected pipe elements
var selPP=null,selPV=null,selPX=null,selGT=null,selLS=null,selAnnot=null,selDD=null;
var selRS=null,selFA=null,selPD=null;
function clearPipeSel(){selPP=null;selPV=null;selPX=null;selGT=null;selLS=null;}

function fDA(x,y,extraR){for(let d of D){if(dTL(x,y,d.start.x,d.start.y,d.end.x,d.end.y)<Math.max(mm2px(d.height)/2+(extraR||4),18/zm))return d;}return null;}
// Hit-test duct label: returns duct whose label was clicked
function fDL(x,y){for(let d of D){
const mx2=(d.start.x+d.end.x)/2,my2=(d.start.y+d.end.y)/2;
const hw2=Math.max(mm2px(d.height)/2,3);
const ddx2=d.end.x-d.start.x,ddy2=d.end.y-d.start.y,dlen2=Math.sqrt(ddx2*ddx2+ddy2*ddy2);
if(dlen2<5)continue;
let ang3=Math.atan2(ddy2,ddx2);if(ang3>Math.PI/2)ang3-=Math.PI;if(ang3<-Math.PI/2)ang3+=Math.PI;
const ox=d._labelOx||0,oy=d._labelOy||0;
const pnx2=-Math.sin(ang3),pny2=Math.cos(ang3);
const offDist2=hw2+8;
const lx2=mx2+pnx2*offDist2+ox,ly2=my2+pny2*offDist2+oy;
// Simple distance check — if click within ~20px of label center
const dist=Math.sqrt((x-lx2)**2+(y-ly2)**2);
const fs=d._labelSize||ductLabelSize;
if(dist<Math.max(fs*6,18))return d;
}return null;}
// Set global label size for all ducts
function setGlobalLabelSize(sz){if(!sz||sz<3||sz>20)return;ductLabelSize=sz;ductSubLabelSize=Math.max(sz-1,3);D.forEach(d=>{d._labelSize=sz;});
// Sync ALL MEP_LABEL categories proportionally
Object.keys(MEP_LABEL).forEach(function(cat){MEP_LABEL[cat].size=sz;MEP_LABEL[cat].sub=Math.max(sz-1,3);});
draw();}

// ═══ PIPE TEXT SIZE — Separate P+/P- control ═══
function adjPipeTxt(dir){
var ps=MEP_LABEL.pipe.size+(dir*0.5);
ps=Math.max(3,Math.min(20,ps));
MEP_LABEL.pipe.size=ps;MEP_LABEL.pipe.sub=Math.max(ps-1,3);
MEP_LABEL.fire.size=ps;MEP_LABEL.fire.sub=Math.max(ps-1,3);
MEP_LABEL.sprinkler.size=ps;MEP_LABEL.sprinkler.sub=Math.max(ps-1,3);
document.getElementById('cMode').textContent='Pipe/Fire/Sprinkler text: '+ps.toFixed(1)+' (world units) | P+/P- to adjust';
draw();
}

// ═══ INDIVIDUAL PIPE TEXT HIDE — Click pipes to toggle text visibility ═══
var _hideTextMode=false;
// ═══ TOGGLE ALL LABELS ON/OFF ═══
function toggleAllLabels(){
  showAllLabels=!showAllLabels;
  pipeLabelsHidden=!showAllLabels; // Sync pipe labels with duct labels
  var btn=document.getElementById('btnToggleLabels');
  if(btn){
    btn.textContent=showAllLabels?'👁 Hide':'👁 Labels';
    btn.style.background=showAllLabels?'#FFEBEE':'#E3F2FD';
    btn.style.color=showAllLabels?'#C62828':'#1565C0';
  }
  document.getElementById('cMode').textContent=showAllLabels?'✅ All labels shown':'👁 Labels hidden (clean drawing)';
  draw();
}

function togglePipeTextHide(){
_hideTextMode=!_hideTextMode;
if(_hideTextMode){
  cancelAllModes();_hideTextMode=true; // re-set after cancelAllModes clears it
  tool={t:'hidetext',s:''};
  document.getElementById('cMode').textContent='👁‍🗨 HIDE TEXT: Click pipes to hide/show their text | ESC to exit';
}else{
  _hideTextMode=false;
  tool={t:'sel',s:''};
  document.getElementById('cMode').textContent='Select';
}
draw();
}
// Handle hide text click (called from mousedown)
function handleHideTextClick(px,py){
if(!_hideTextMode)return false;
// Find pipe near click
var bestPP=null,bestD=15/zm;
PP.forEach(function(pp){
  var lsq=(pp.end.x-pp.start.x)**2+(pp.end.y-pp.start.y)**2;if(lsq<1)return;
  var t5=Math.max(0,Math.min(1,((px-pp.start.x)*(pp.end.x-pp.start.x)+(py-pp.start.y)*(pp.end.y-pp.start.y))/lsq));
  var pjx=pp.start.x+t5*(pp.end.x-pp.start.x),pjy=pp.start.y+t5*(pp.end.y-pp.start.y);
  var d5=Math.sqrt((px-pjx)**2+(py-pjy)**2);
  if(d5<bestD){bestD=d5;bestPP=pp;}
});
if(bestPP){
  svU();
  bestPP._hideText=!bestPP._hideText;
  var cnt=PP.filter(function(p){return p._hideText;}).length;
  document.getElementById('cMode').textContent='👁‍🗨 '+bestPP.tag+' text '+(bestPP._hideText?'HIDDEN':'SHOWN')+' | Total hidden: '+cnt+' | Click more or ESC';
  draw();
  return true;
}
return false;
}
// Show all hidden pipe text
function showAllPipeText(){
svU();
PP.forEach(function(p){p._hideText=false;});
document.getElementById('cMode').textContent='All pipe text shown';
draw();
}

// ═══ MEP TEXT EDITOR POPUP ═══
// ═══ SERVICE SWITCHER SYSTEM ═══
var activeSvc='ALL';
var multiSvcMode=false;
var multiSvcSel={HVAC:true,PLMB:true,FIRE:true,ELEC:true,LV:true};

// Service to DOM row mapping
var SVC_ROWS={
HVAC:['svcRow_HVAC_1','svcRow_HVAC_2','svcRow_HVAC_VRF','svcRow_HVAC_leg'],
PLMB:['svcRow_PLMB'],
FIRE:['svcRow_PLMB'], // Fire shares the PLMB row
ELEC:['svcRow_ELEC_1'],
LV:['svcRow_LV'],
ARCH:['svcRow_ARCH','svcRow_SKETCH']
};

function switchService(svc){
if(multiSvcMode){
// In multi-select mode, toggle individual services
if(svc==='ALL'){
// Reset all on
multiSvcSel={HVAC:true,PLMB:true,FIRE:true,ELEC:true,LV:true};
}else{
multiSvcSel[svc]=!multiSvcSel[svc];
}
applyMultiService();
return;
}
activeSvc=svc;
// Hide all service rows first
var allRows=['svcRow_HVAC_1','svcRow_HVAC_2','svcRow_HVAC_VRF','svcRow_HVAC_leg','svcRow_PLMB','svcRow_ELEC_1','svcRow_LV','svcRow_ARCH','svcRow_SKETCH'];
allRows.forEach(function(id){
var el=document.getElementById(id);
if(el)el.style.display='none';
});
// Show rows based on selected service
if(svc==='ALL'){
allRows.forEach(function(id){
var el=document.getElementById(id);
if(el){
el.style.display='flex';
}
});
}else{
var rows=SVC_ROWS[svc]||[];
rows.forEach(function(id){
var el=document.getElementById(id);
if(el)el.style.display='flex';
});
}
// Update button styles
updateSvcButtons(svc);
// Update indicator
var names={ALL:'ALL SERVICES ACTIVE',HVAC:'🌀 HVAC ACTIVE',PLMB:'🔵 PLUMBING ACTIVE',FIRE:'🔴 FIRE FIGHTING ACTIVE',ELEC:'⚡ ELECTRICAL ACTIVE',LV:'🔒 LV SYSTEMS ACTIVE',ARCH:'🏗 ARCHITECTURE ACTIVE'};
var el=document.getElementById('svcIndicator');
if(el)el.textContent=names[svc]||svc;
// Update status bar
document.getElementById('cMode').textContent='Service: '+(names[svc]||svc)+' — Select tool to begin';
}

function updateSvcButtons(active){
var cols={ALL:{bg:'#FFD600',c:'#0D47A1'},HVAC:{bg:'#FF5722',c:'#fff'},PLMB:{bg:'#1976D2',c:'#fff'},FIRE:{bg:'#D50000',c:'#fff'},ELEC:{bg:'#4A148C',c:'#fff'},LV:{bg:'#455A64',c:'#fff'},ARCH:{bg:'#E65100',c:'#fff'}};
['ALL','HVAC','PLMB','FIRE','ELEC','LV','ARCH'].forEach(function(s){
var btnId=s==='ALL'?'svcAll':'svc'+s;
var btn=document.getElementById(btnId);if(!btn)return;
var cc=cols[s];
if(s===active){
btn.style.background=cc.bg;btn.style.color=cc.c;btn.style.border='2px solid #fff';
btn.style.boxShadow='0 0 8px '+cc.bg+'99';btn.style.opacity='1';btn.style.fontWeight='800';
}else{
btn.style.background='rgba(255,255,255,0.15)';btn.style.color='rgba(255,255,255,0.6)';
btn.style.border='1px solid rgba(255,255,255,0.2)';btn.style.boxShadow='none';btn.style.opacity='0.7';btn.style.fontWeight='600';
}
});
var ind=document.getElementById('svcIndicator');
if(ind){ind.textContent=active;ind.style.color=cols[active]?cols[active].bg:'#FFD600';}
}

function toggleMultiService(){
multiSvcMode=!multiSvcMode;
var btn=document.getElementById('multiSvcBtn');
if(multiSvcMode){
btn.style.background='#FFD600';btn.style.color='#0D47A1';btn.textContent='ON';btn.style.border='none';
document.getElementById('svcIndicator').textContent='MLT';
multiSvcSel={HVAC:true,PLMB:true,FIRE:true,ELEC:true,LV:false};
applyMultiService();
}else{
btn.style.background='rgba(255,255,255,0.15)';btn.style.color='#FFD600';btn.textContent='Mlt';btn.style.border='1px solid #FFD600';
switchService('ALL');
}
}

function applyMultiService(){
var allRows=['svcRow_HVAC_1','svcRow_HVAC_2','svcRow_HVAC_VRF','svcRow_HVAC_leg','svcRow_PLMB','svcRow_ELEC_1','svcRow_LV','svcRow_ARCH','svcRow_SKETCH'];
allRows.forEach(function(id){var el=document.getElementById(id);if(el)el.style.display='none';});
Object.keys(multiSvcSel).forEach(function(svc){
if(!multiSvcSel[svc])return;
(SVC_ROWS[svc]||[]).forEach(function(id){var el=document.getElementById(id);if(el)el.style.display='flex';});
});
var cols={HVAC:{bg:'#FF5722',c:'#fff'},PLMB:{bg:'#1976D2',c:'#fff'},FIRE:{bg:'#D50000',c:'#fff'},ELEC:{bg:'#4A148C',c:'#fff'},LV:{bg:'#455A64',c:'#fff'}};
['HVAC','PLMB','FIRE','ELEC','LV'].forEach(function(s){
var btn=document.getElementById('svc'+s);if(!btn)return;
if(multiSvcSel[s]){btn.style.background=cols[s].bg;btn.style.color=cols[s].c;btn.style.border='2px solid #fff';btn.style.opacity='1';}
else{btn.style.background='rgba(255,255,255,0.08)';btn.style.color='rgba(255,255,255,0.3)';btn.style.border='1px solid rgba(255,255,255,0.1)';btn.style.opacity='0.4';}
});
var allBtn=document.getElementById('svcAll');
if(allBtn){allBtn.style.background='rgba(255,255,255,0.1)';allBtn.style.color='rgba(255,255,255,0.3)';allBtn.style.border='1px solid rgba(255,255,255,0.1)';allBtn.style.opacity='0.5';}
var cnt=Object.keys(multiSvcSel).filter(function(k){return multiSvcSel[k];}).length;
document.getElementById('svcIndicator').textContent='M:'+cnt;
}

function openMepTextEditor(){
var ex=document.getElementById('mepTextEditor');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='mepTextEditor';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #4A148C;border-radius:12px;padding:0;box-shadow:0 12px 40px rgba(0,0,0,0.35);font-family:Outfit,sans-serif;width:520px;max-width:95vw;max-height:90vh;overflow-y:auto;';
var h='<div style="background:linear-gradient(135deg,#4A148C,#7B1FA2);color:#fff;padding:12px 16px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<div><b style="font-size:0.95rem">🔤 MEP Text Size Editor</b><br><span style="font-size:0.6rem;opacity:0.85">Control text size for each service independently</span></div>';
h+='<div><button onclick="mepTextApplyAll()" style="padding:4px 10px;border:1px solid rgba(255,255,255,0.5);background:rgba(255,255,255,0.15);color:#fff;border-radius:4px;cursor:pointer;font-size:0.65rem;font-weight:700;margin-right:6px">📝 Apply All</button>';
h+='<button onclick="document.getElementById(\'mepTextEditor\').remove()" style="padding:4px 10px;border:none;background:rgba(255,255,255,0.2);color:#fff;border-radius:4px;cursor:pointer;font-weight:700">✕</button></div></div>';

// Quick size buttons
h+='<div style="padding:8px 16px;background:#F3E5F5;border-bottom:1px solid #CE93D8;display:flex;gap:6px;flex-wrap:wrap;align-items:center">';
h+='<span style="font-size:0.65rem;font-weight:700;color:#4A148C">Quick Set All:</span>';
[4,5,6,7,8,10].forEach(function(s){
h+='<button onclick="mepTextSetAll('+s+')" style="padding:3px 8px;border:1px solid #CE93D8;background:#fff;border-radius:4px;cursor:pointer;font-size:0.65rem;font-weight:600">'+s+'px</button>';
});
h+='</div>';

// Per-service controls
h+='<div style="padding:12px 16px">';
var cats=Object.keys(MEP_LABEL);
cats.forEach(function(cat){
var m=MEP_LABEL[cat];
h+='<div style="display:grid;grid-template-columns:30px 130px 80px 80px 60px 60px;gap:6px;align-items:center;padding:6px 0;border-bottom:1px solid #f0f0f0" id="mepRow_'+cat+'">';
// Icon
h+='<span style="font-size:0.85rem;text-align:center">'+m.icon+'</span>';
// Name + color bar
h+='<div><span style="font-size:0.72rem;font-weight:600;color:'+m.col+'">'+m.name+'</span></div>';
// Main size
h+='<div style="display:flex;align-items:center;gap:3px">';
h+='<label style="font-size:0.55rem;color:#777;min-width:26px">Main:</label>';
h+='<input type="number" id="mepSz_'+cat+'" value="'+m.size+'" min="3" max="20" step="0.5" style="width:42px;padding:2px;font-size:0.7rem;border:1px solid #ccc;border-radius:3px;font-weight:700;text-align:center">';
h+='</div>';
// Sub size
h+='<div style="display:flex;align-items:center;gap:3px">';
h+='<label style="font-size:0.55rem;color:#777;min-width:22px">Sub:</label>';
h+='<input type="number" id="mepSub_'+cat+'" value="'+m.sub+'" min="2" max="18" step="0.5" style="width:42px;padding:2px;font-size:0.7rem;border:1px solid #ccc;border-radius:3px;text-align:center">';
h+='</div>';
// T-/T+ buttons
h+='<div style="display:flex;gap:2px">';
h+='<button onclick="mepTextAdj(\''+cat+'\',-0.5)" style="padding:2px 5px;border:1px solid #ccc;background:#FFEBEE;border-radius:3px;cursor:pointer;font-size:0.6rem;font-weight:700;color:#C62828">T−</button>';
h+='<button onclick="mepTextAdj(\''+cat+'\',0.5)" style="padding:2px 5px;border:1px solid #ccc;background:#E3F2FD;border-radius:3px;cursor:pointer;font-size:0.6rem;font-weight:700;color:#1565C0">T+</button>';
h+='</div>';
// Show/Hide toggle
h+='<div style="text-align:center">';
h+='<label style="font-size:0.55rem;cursor:pointer"><input type="checkbox" id="mepShow_'+cat+'" '+(m.show?'checked':'')+' style="width:12px;height:12px;cursor:pointer"> <span style="color:#555">Show</span></label>';
h+='</div>';
h+='</div>';
});
h+='</div>';

// Preview info
h+='<div style="padding:8px 16px;background:#FAFAFA;border-top:1px solid #eee;font-size:0.6rem;color:#777">';
h+='<b>Note:</b> Main = tag/size text | Sub = elevation/detail text | Changes apply on "Apply All" or close';
h+='</div>';

// Footer buttons
h+='<div style="padding:10px 16px;background:#F5F5F5;border-radius:0 0 10px 10px;display:flex;gap:8px;justify-content:flex-end">';
h+='<button onclick="mepTextReset()" style="padding:5px 12px;border:1px solid #ccc;background:#fff;border-radius:4px;cursor:pointer;font-size:0.7rem">↺ Reset Defaults</button>';
h+='<button onclick="mepTextApplyAll();document.getElementById(\'mepTextEditor\').remove()" style="padding:5px 14px;border:none;background:#4A148C;color:#fff;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">✓ Apply & Close</button>';
h+='</div>';

pop.innerHTML=h;
document.body.appendChild(pop);
}

function mepTextAdj(cat,delta){
var inp=document.getElementById('mepSz_'+cat);
var sub=document.getElementById('mepSub_'+cat);
if(!inp)return;
var nv=Math.max(3,Math.min(20,parseFloat(inp.value)+delta));
inp.value=nv;
sub.value=Math.max(nv-1,2);
}

function mepTextSetAll(sz){
Object.keys(MEP_LABEL).forEach(function(cat){
var inp=document.getElementById('mepSz_'+cat);
var sub=document.getElementById('mepSub_'+cat);
if(inp){inp.value=sz;sub.value=Math.max(sz-1,2);}
});
}

function mepTextReset(){
var defs={duct:6,pipe:5.5,fire:5.5,sprinkler:5,ctray:5.5,raceway:5,db:6,socket:4.5,fitting:5,valve:5,equipment:6};
Object.keys(defs).forEach(function(cat){
var inp=document.getElementById('mepSz_'+cat);
var sub=document.getElementById('mepSub_'+cat);
if(inp){inp.value=defs[cat];sub.value=Math.max(defs[cat]-1,2);}
var chk=document.getElementById('mepShow_'+cat);
if(chk)chk.checked=true;
});
}

function mepTextApplyAll(){
Object.keys(MEP_LABEL).forEach(function(cat){
var inp=document.getElementById('mepSz_'+cat);
var sub=document.getElementById('mepSub_'+cat);
var chk=document.getElementById('mepShow_'+cat);
if(inp)MEP_LABEL[cat].size=parseFloat(inp.value)||5;
if(sub)MEP_LABEL[cat].sub=parseFloat(sub.value)||4;
if(chk)MEP_LABEL[cat].show=chk.checked;
});
// Sync duct sizes to legacy variables
ductLabelSize=MEP_LABEL.duct.size;
ductSubLabelSize=MEP_LABEL.duct.sub;
document.getElementById('lblSzIn').value=ductLabelSize;
D.forEach(function(d){d._labelSize=ductLabelSize;});
draw();
}
function dTL(px,py,x1,y1,x2,y2){const A=px-x1,B=py-y1,C=x2-x1,E=y2-y1,dot=A*C+B*E,l2=C*C+E*E;let t=l2?dot/l2:-1;if(t<0)t=0;else if(t>1)t=1;return Math.sqrt((px-(x1+t*C))**2+(py-(y1+t*E))**2);}
function fIA(x,y){for(let it of IT){const pw=mm2px(it.w)/2,ph=mm2px(it.h)/2;const r=Math.max(pw,ph,8);if(Math.abs(x-it.x)<r+4&&Math.abs(y-it.y)<r+4)return it;}return null;}
function fTA(x,y){for(let t of TX){cx.font=t.style+' '+t.size+'px "'+t.font+'"';const lines=t.text.split('\n');let maxW=0;lines.forEach(l=>{maxW=Math.max(maxW,cx.measureText(l).width);});const th=lines.length*t.size*1.3;var pad=t.box?t.box.pad||8:4;if(x>=t.x-pad&&x<=t.x+maxW+pad&&y>=t.y-pad&&y<=t.y+th+pad)return t;}return null;}
function fMA(x,y){for(let m of MEAS){if(m&&m.p1&&m.p2&&dTL(x,y,m.p1.x,m.p1.y,m.p2.x,m.p2.y)<10)return m;}return null;}
// PROPERTIES
function togShape(){const sh=document.getElementById('pSh').value;document.getElementById('pRectG').style.display=sh==='Round'?'none':'block';document.getElementById('pRndG').style.display=sh==='Round'?'block':'none';}
function shP(){const el=selEl||selIT||selTx;if(el){document.getElementById('noS').style.display='none';document.getElementById('dP').style.display='block';
// Auto-show flexidrop popup for connected sprinklers
if(selPX){checkAndShowFlexidropPopup();}
var vrfSel=selIT&&VRF_ITEMS.find(function(v){return v.id===selIT.id});
document.getElementById('pTg').value=el.tag||el.id;
document.getElementById('pCat').value=vrfSel?(vrfSel.iduType||vrfSel.cat||'VRF'):(selEl?el.type.toUpperCase():(el.lb||el.tp||'TEXT'));
document.getElementById('pCF').value=vrfSel?(vrfSel.cap||''):(el.cfm||'');
document.getElementById('pW').value=el.width||el.w||'';
document.getElementById('pH').value=el.height||el.h||'';
document.getElementById('pDia').value=el.dia||el.width||'';
document.getElementById('pConn').value=vrfSel?('LQ:ø'+(vrfSel.liq||'-')+' SC:ø'+(vrfSel.suc||'-')):(el.connSize||el.conn||'');
document.getElementById('pLn').value=vrfSel?('EL:'+(vrfSel.elev||0)+'mm'):(el.length?el.length+'m':'-');
document.getElementById('pVl').value=vrfSel?(vrfSel.brand+' '+vrfSel.model):(el.vel?el.vel+'m/s':'-');
document.getElementById('pSg').value=el.segment||'Straight';
document.getElementById('pSh').value=el.shape||'Rectangular';togShape();
document.getElementById('pMt').value=el.material||'GI-0.8';
document.getElementById('pIn').value=el.insulation||'None';
document.getElementById('pIP').value=el.insulPos||'External';
}else{document.getElementById('noS').style.display='block';document.getElementById('dP').style.display='none';}}
function uP(){const el=selEl||selIT;if(!el)return;el.cfm=parseInt(document.getElementById('pCF').value)||0;if(selEl){el.shape=document.getElementById('pSh').value;if(el.shape==='Round'){el.dia=parseInt(document.getElementById('pDia').value)||300;el.width=el.dia;el.height=el.dia;}else{el.width=parseInt(document.getElementById('pW').value)||400;el.height=parseInt(document.getElementById('pH').value)||200;el.dia=0;}el.connSize=parseInt(document.getElementById('pConn').value)||0;el.material=document.getElementById('pMt').value;el.insulation=document.getElementById('pIn').value;el.insulPos=document.getElementById('pIP').value;el.segment=document.getElementById('pSg').value;rcD(el);}else if(selIT){el.w=parseInt(document.getElementById('pW').value)||300;el.h=parseInt(document.getElementById('pH').value)||300;el.conn=parseInt(document.getElementById('pConn').value)||0;}shP();}
function apP(){svU();uP();uSt();uSch();draw();}
// STATS & SCHEDULE
function uSt(){const s={};D.forEach(d=>{s[d.type]=(s[d.type]||0)+1;});const tl=D.reduce((a,d)=>a+parseFloat(d.length),0);document.getElementById('s1').textContent=s.supply||0;document.getElementById('s2').textContent=s.return||0;document.getElementById('s3').textContent=(s.exhaust||0);document.getElementById('s4').textContent=tl.toFixed(1)+'m';}
function uSch(){const tb=document.getElementById('sTb');if(!D.length&&!IT.length){tb.innerHTML='<tr><td colspan="19" style="text-align:center;padding:6px;color:var(--txt2)">No data</td></tr>';document.getElementById('sS').style.display='none';return;}let rows='';D.sort((a,b)=>a.tag.localeCompare(b.tag)).forEach(d=>{const mt=matDB[d.material]||{n:d.material};const ins=insDB[d.insulation]||{n:'None'};const v=parseFloat(d.vel),mv=VLM[d.type]||10,vs=v>mv?'color:var(--dng);font-weight:700':v>0?'color:var(--suc)':'';const sz=dSzStr(d);rows+='<tr><td><span class="tg tg-'+d.type+'">'+d.tag+'</span></td><td>'+d.type.toUpperCase()+'</td><td>'+d.segment+'</td><td>'+(d.cfm||'-')+'</td><td>'+sz+'</td><td>'+(d.connSize||'-')+'</td><td>'+d.perimeter+'</td><td>'+d.length+'</td><td>\u00D8'+d.eqDia+'</td><td style="'+vs+'">'+d.vel+'</td><td>'+d.area+'</td><td>'+d.surfArea+'</td><td>'+d.gauge+'</td><td>'+(mt.n||'')+'</td><td>'+d.shape+'</td><td>'+(ins.n||'')+'</td><td>'+d.insulPos+'</td><td>'+d.insA+'</td><td>'+d.weight+'</td></tr>';});IT.sort((a,b)=>a.tag.localeCompare(b.tag)).forEach(it=>{const vavInfo=it.cat==='vav'?('IN:'+it._inW+'\u00D7'+it._inH+' OUT:'+it._outW+'\u00D7'+it._outH):(it._ashrae||'-');rows+='<tr style="background:rgba(233,30,99,0.04)"><td><span class="tg">'+it.tag+'</span></td><td>'+it.lb+'</td><td>'+it.cat+'</td><td>'+(it.cfm||'-')+'</td><td>'+it.w+'\u00D7'+it.h+'</td><td>'+(it.conn||'-')+'</td><td colspan="12">'+vavInfo+'</td><td>-</td></tr>';});tb.innerHTML=rows;const tl=D.reduce((a,d)=>a+parseFloat(d.length),0),ts=D.reduce((a,d)=>a+parseFloat(d.surfArea),0),tw=D.reduce((a,d)=>a+parseFloat(d.weight),0),ti=D.reduce((a,d)=>a+parseFloat(d.insA||0),0);document.getElementById('z1').textContent=D.length+'+'+IT.length;document.getElementById('z2').textContent=tl.toFixed(1)+'m';document.getElementById('z3').textContent=ts.toFixed(2)+'m\u00B2';document.getElementById('z4').textContent=(ts*1.15).toFixed(2)+'m\u00B2';document.getElementById('z5').textContent=ti.toFixed(2)+'m\u00B2';document.getElementById('z6').textContent=tw.toFixed(1)+'kg';document.getElementById('sS').style.display='block';}
function showSchTab(tab){document.getElementById('schTabContent').style.display=tab==='sch'?'block':'none';document.getElementById('boqTabContent').style.display=tab==='boq'?'block':'none';document.getElementById('schTabBtn').style.background=tab==='sch'?'var(--pri)':'#eee';document.getElementById('schTabBtn').style.color=tab==='sch'?'#fff':'#333';document.getElementById('boqTabBtn').style.background=tab==='boq'?'#1B5E20':'#eee';document.getElementById('boqTabBtn').style.color=tab==='boq'?'#fff':'#333';if(tab==='boq')uBOQ();}
function uBOQ(){const tb=document.getElementById('boqTb');if(!D.length&&!IT.length){tb.innerHTML='<tr><td colspan="16" style="text-align:center;padding:6px">No data</td></tr>';document.getElementById('boqSummary').style.display='none';return;}
let rows='',sr=0,tStr=0,tTap=0,tBend=0,tBranch=0,tArea=0,tInsA=0,tWt=0;
// Sort by system then tag
const sorted=[...D].sort((a,b)=>a.type.localeCompare(b.type)||a.tag.localeCompare(b.tag));
let lastSys='';
sorted.forEach(d=>{
if(d.type!==lastSys){lastSys=d.type;rows+='<tr style="background:rgba(0,0,0,0.08);font-weight:700"><td colspan="16" style="padding:4px 6px;color:var(--pri)">'+d.type.toUpperCase()+' AIR SYSTEM</td></tr>';}
sr++;const mt=matDB[d.material]||{n:d.material};const ins=insDB[d.insulation]||{n:'None',t:0,cls:'-'};
const sz=dSzStr(d);
let pType='Straight Piece';if(d.segment==='Taper'||d._taper)pType='Taper/Transition';
else if(d.segment==='Bend'||d.segment==='Elbow')pType='Bend/Elbow';
const sA=parseFloat(d.surfArea)||0;const iA=parseFloat(d.insA)||0;const wt=parseFloat(d.weight)||0;
tStr++;tArea+=sA;tInsA+=iA;tWt+=wt;
rows+='<tr><td>'+sr+'</td><td><span class="tg tg-'+d.type+'">'+d.type.toUpperCase()+'</span></td><td>'+d.tag+'</td><td>'+pType+'</td><td><strong>'+sz+'</strong></td><td>'+d.length+'</td><td>'+d.perimeter+'</td><td>'+sA.toFixed(3)+'</td><td>'+d.area+'</td><td>'+(mt.n||'')+'</td><td>'+(d.gauge||'-')+'</td><td>'+wt.toFixed(1)+'</td><td>'+(ins.n||'None')+'</td><td>'+(ins.cls||'-')+'</td><td>'+(ins.t?ins.t+'mm':'-')+'</td><td>'+iA.toFixed(3)+'</td></tr>';
});
// Fittings in BOQ
IT.sort((a,b)=>a.tag.localeCompare(b.tag)).forEach(it=>{
sr++;const def=ITEM_DEFS[it.tp]||{};
let pType='Fitting';
if(it.tp.includes('elbow')||it.tp.includes('bend'))pType='Bend/Elbow';
else if(it.tp.includes('tee')||it.tp.includes('tap')||it.tp.includes('wye'))pType='Branch/Tee';
else if(it.tp.includes('trans'))pType='Taper/Transition';
else if(it.cat==='term')pType='Air Terminal';
else if(it.cat==='eq')pType='Equipment';
else if(it.cat==='att')pType='Attenuator';
else if(it.cat==='vav')pType='VAV Box';
else if(it.tp.startsWith('vcd'))pType='VCD Damper';
else if(it.tp.startsWith('fd'))pType='Fire Damper';
else if(it.tp.startsWith('sd'))pType='Smoke Damper';
if(pType.includes('Bend'))tBend++;else if(pType.includes('Branch'))tBranch++;else if(pType.includes('Taper'))tTap++;
const sz=it.w+'\u00D7'+it.h;
rows+='<tr style="background:rgba(233,30,99,0.04)"><td>'+sr+'</td><td>'+it.cat+'</td><td>'+it.tag+'</td><td><em>'+pType+'</em></td><td>'+sz+'</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td><td>-</td></tr>';
});
tb.innerHTML=rows;
document.getElementById('bq1').textContent=tStr;
document.getElementById('bq2').textContent=tTap;
document.getElementById('bq3').textContent=tBend;
document.getElementById('bq4').textContent=tBranch;
document.getElementById('bq5').textContent=tArea.toFixed(2);
document.getElementById('bq6').textContent=(tArea*1.15).toFixed(2);
document.getElementById('bq7').textContent=tInsA.toFixed(2);
document.getElementById('bq8').textContent=tWt.toFixed(1);
document.getElementById('boqSummary').style.display='block';
}
// UNDO/REDO/COPY/DEL
function svU(){US.push(JSON.stringify({D:D,IT:IT,TX:TX,MEAS:MEAS,AREAS:AREAS,ZONES:ZONES,PP:PP,RISERS:RISERS||[],FLOW_ARROWS:FLOW_ARROWS||[],PIPE_DROPS:PIPE_DROPS||[],PIPE_SOURCES:PIPE_SOURCES||[],PF:PF,PX:PX,PV:PV,EQ_GT:EQ_GT,EQ_LS:EQ_LS,DF:DF,LV_DEVICES:LV_DEVICES||[],EL_ANNOTATIONS:EL_ANNOTATIONS||[],EL_SOCKETS:EL_SOCKETS||[],EL_DBS:EL_DBS||[],EL_PANELS:EL_PANELS||[],EL_RACEWAYS:EL_RACEWAYS||[],EL_CTRAYS:EL_CTRAYS||[],EL_JBOXES:EL_JBOXES||[],EL_CEILTRUNKS:EL_CEILTRUNKS||[],ELEV_MARKERS:ELEV_MARKERS||[],EL_CIRCUITS:EL_CIRCUITS||[],REF_LINES:REF_LINES||[],ARCH_WALLS:ARCH_WALLS||[],ARCH_DOORS:ARCH_DOORS||[],ARCH_WINDOWS:ARCH_WINDOWS||[],ARCH_FALSECEILS:ARCH_FALSECEILS||[],SKETCH_STROKES:SKETCH_STROKES||[],VRF_DATA:vrfSerialize()}));RS=[];if(US.length>200)US.shift();}
function doUndo(){if(!US.length)return;RS.push(JSON.stringify({D:D,IT:IT,TX:TX,MEAS:MEAS,AREAS:AREAS,ZONES:ZONES,PP:PP,RISERS:RISERS||[],FLOW_ARROWS:FLOW_ARROWS||[],PIPE_DROPS:PIPE_DROPS||[],PIPE_SOURCES:PIPE_SOURCES||[],PF:PF,PX:PX,PV:PV,EQ_GT:EQ_GT,EQ_LS:EQ_LS,DF:DF,EL_ANNOTATIONS:EL_ANNOTATIONS||[],EL_SOCKETS:EL_SOCKETS||[],EL_DBS:EL_DBS||[],EL_PANELS:EL_PANELS||[],EL_RACEWAYS:EL_RACEWAYS||[],EL_CTRAYS:EL_CTRAYS||[],EL_JBOXES:EL_JBOXES||[],EL_CEILTRUNKS:EL_CEILTRUNKS||[],ELEV_MARKERS:ELEV_MARKERS||[],EL_CIRCUITS:EL_CIRCUITS||[],REF_LINES:REF_LINES||[],ARCH_WALLS:ARCH_WALLS||[],ARCH_DOORS:ARCH_DOORS||[],ARCH_WINDOWS:ARCH_WINDOWS||[],ARCH_FALSECEILS:ARCH_FALSECEILS||[],SKETCH_STROKES:SKETCH_STROKES||[],VRF_DATA:vrfSerialize()}));var s=JSON.parse(US.pop());D=s.D||[];IT=s.IT||[];TX=s.TX||[];MEAS=s.MEAS||[];AREAS=s.AREAS||[];ZONES=s.ZONES||[];PP=s.PP||[];RISERS=s.RISERS||[];FLOW_ARROWS=s.FLOW_ARROWS||[];PIPE_DROPS=s.PIPE_DROPS||[];PIPE_SOURCES=s.PIPE_SOURCES||PIPE_SOURCES||[];PF=s.PF||[];PX=s.PX||[];PV=s.PV||[];EQ_GT=s.EQ_GT||[];EQ_LS=s.EQ_LS||[];DF=s.DF||[];LV_DEVICES=s.LV_DEVICES||[];EL_ANNOTATIONS=s.EL_ANNOTATIONS||[];EL_SOCKETS=s.EL_SOCKETS||EL_SOCKETS||[];EL_DBS=s.EL_DBS||EL_DBS||[];EL_PANELS=s.EL_PANELS||EL_PANELS||[];EL_RACEWAYS=s.EL_RACEWAYS||EL_RACEWAYS||[];EL_CTRAYS=s.EL_CTRAYS||EL_CTRAYS||[];EL_JBOXES=s.EL_JBOXES||EL_JBOXES||[];EL_CEILTRUNKS=s.EL_CEILTRUNKS||EL_CEILTRUNKS||[];ELEV_MARKERS=s.ELEV_MARKERS||ELEV_MARKERS||[];EL_CIRCUITS=s.EL_CIRCUITS||EL_CIRCUITS||[];REF_LINES=s.REF_LINES||REF_LINES||[];ARCH_WALLS=s.ARCH_WALLS||ARCH_WALLS||[];ARCH_DOORS=s.ARCH_DOORS||ARCH_DOORS||[];ARCH_WINDOWS=s.ARCH_WINDOWS||ARCH_WINDOWS||[];ARCH_FALSECEILS=s.ARCH_FALSECEILS||ARCH_FALSECEILS||[];SKETCH_STROKES=s.SKETCH_STROKES||SKETCH_STROKES||[];if(s.VRF_DATA)vrfDeserialize(s.VRF_DATA);selEl=selIT=selTx=selArea=selZone=selDuctLabel=null;clearPipeSel();shP();uSt();uSch();draw();}
function doRedo(){if(!RS.length)return;US.push(JSON.stringify({D:D,IT:IT,TX:TX,MEAS:MEAS,AREAS:AREAS,ZONES:ZONES,PP:PP,RISERS:RISERS||[],FLOW_ARROWS:FLOW_ARROWS||[],PIPE_DROPS:PIPE_DROPS||[],PIPE_SOURCES:PIPE_SOURCES||[],PF:PF,PX:PX,PV:PV,EQ_GT:EQ_GT,EQ_LS:EQ_LS,DF:DF,EL_ANNOTATIONS:EL_ANNOTATIONS||[],EL_SOCKETS:EL_SOCKETS||[],EL_DBS:EL_DBS||[],EL_PANELS:EL_PANELS||[],EL_RACEWAYS:EL_RACEWAYS||[],EL_CTRAYS:EL_CTRAYS||[],EL_JBOXES:EL_JBOXES||[],EL_CEILTRUNKS:EL_CEILTRUNKS||[],ELEV_MARKERS:ELEV_MARKERS||[],EL_CIRCUITS:EL_CIRCUITS||[],REF_LINES:REF_LINES||[],ARCH_WALLS:ARCH_WALLS||[],ARCH_DOORS:ARCH_DOORS||[],ARCH_WINDOWS:ARCH_WINDOWS||[],ARCH_FALSECEILS:ARCH_FALSECEILS||[],SKETCH_STROKES:SKETCH_STROKES||[],VRF_DATA:vrfSerialize()}));var s=JSON.parse(RS.pop());D=s.D||[];IT=s.IT||[];TX=s.TX||[];MEAS=s.MEAS||[];AREAS=s.AREAS||[];ZONES=s.ZONES||[];PP=s.PP||[];RISERS=s.RISERS||[];FLOW_ARROWS=s.FLOW_ARROWS||[];PIPE_DROPS=s.PIPE_DROPS||[];PIPE_SOURCES=s.PIPE_SOURCES||PIPE_SOURCES||[];PF=s.PF||[];PX=s.PX||[];PV=s.PV||[];EQ_GT=s.EQ_GT||[];EQ_LS=s.EQ_LS||[];DF=s.DF||[];LV_DEVICES=s.LV_DEVICES||[];EL_ANNOTATIONS=s.EL_ANNOTATIONS||[];EL_SOCKETS=s.EL_SOCKETS||EL_SOCKETS||[];EL_DBS=s.EL_DBS||EL_DBS||[];EL_PANELS=s.EL_PANELS||EL_PANELS||[];EL_RACEWAYS=s.EL_RACEWAYS||EL_RACEWAYS||[];EL_CTRAYS=s.EL_CTRAYS||EL_CTRAYS||[];EL_JBOXES=s.EL_JBOXES||EL_JBOXES||[];EL_CEILTRUNKS=s.EL_CEILTRUNKS||EL_CEILTRUNKS||[];ELEV_MARKERS=s.ELEV_MARKERS||ELEV_MARKERS||[];EL_CIRCUITS=s.EL_CIRCUITS||EL_CIRCUITS||[];REF_LINES=s.REF_LINES||REF_LINES||[];ARCH_WALLS=s.ARCH_WALLS||ARCH_WALLS||[];ARCH_DOORS=s.ARCH_DOORS||ARCH_DOORS||[];ARCH_WINDOWS=s.ARCH_WINDOWS||ARCH_WINDOWS||[];ARCH_FALSECEILS=s.ARCH_FALSECEILS||ARCH_FALSECEILS||[];SKETCH_STROKES=s.SKETCH_STROKES||SKETCH_STROKES||[];if(s.VRF_DATA)vrfDeserialize(s.VRF_DATA);selEl=selIT=selTx=selArea=selZone=selDuctLabel=null;clearPipeSel();shP();uSt();uSch();draw();}
// ═══ SELECT ALL (Ctrl+A) ═══
function selectAll(){
multiSel={ducts:[...D],items:[...IT],texts:[...TX],pipes:[...PP],valves:[...PV],fixtures:[...PX],fittings:[...PF],
risers:[...(RISERS||[])],flowArrows:[...(FLOW_ARROWS||[])],pipeDrops:[...(PIPE_DROPS||[])],
grease:[...(EQ_GT||[])],lifting:[...(EQ_LS||[])],vrfItems:[...(typeof VRF_ITEMS!=='undefined'?VRF_ITEMS:[])],
archWalls:[...(ARCH_WALLS||[])],archDoors:[...(ARCH_DOORS||[])],archWindows:[...(ARCH_WINDOWS||[])],
archStairs:[...(ARCH_STAIRS||[])],archFalseceils:[...(ARCH_FALSECEILS||[])],
elSockets:[...(EL_SOCKETS||[])],lvDevices:[...(LV_DEVICES||[])],
raceways:[...(EL_RACEWAYS||[])],ctrays:[...(EL_CTRAYS||[])],trunks:[...(EL_CEILTRUNKS||[])],jboxes:[...(EL_JBOXES||[])]};
var ct=0;['ducts','items','texts','pipes','valves','fixtures','fittings','risers','flowArrows','pipeDrops','grease','lifting','vrfItems','archWalls','archDoors','archWindows','archStairs','archFalseceils','elSockets','lvDevices','raceways','ctrays','trunks','jboxes'].forEach(function(k){ct+=(multiSel[k]?multiSel[k].length:0);});
document.getElementById('cMode').textContent='\u2705 Selected ALL: '+ct+' items | M=Move, Del=Delete, Ctrl+C=Copy, C=Copy w/Distance';
draw();
}
function doCopy(){
var hasAny=(_ms("ducts"))||(_ms("items"))||(_ms("texts"))||(multiSel.pipes&&(_ms("pipes")))||(multiSel.valves&&(_ms("valves")))||(multiSel.fixtures&&(_ms("fixtures")))||(multiSel.fittings&&(_ms("fittings")))||(multiSel.risers&&(_ms("risers")))||(multiSel.flowArrows&&(_ms("flowArrows")))||(multiSel.pipeDrops&&(_ms("pipeDrops")))||(multiSel.grease&&(_ms("grease")))||(multiSel.lifting&&(_ms("lifting")))||(multiSel.vrfItems&&(_ms("vrfItems")))||(multiSel.elSockets&&(_ms("elSockets")))||(multiSel.lvDevices&&(_ms("lvDevices")))||(multiSel.raceways&&(_ms("raceways")))||(multiSel.ctrays&&(_ms("ctrays")))||(multiSel.trunks&&(_ms("trunks")))||(multiSel.jboxes&&(_ms("jboxes")))||(multiSel.archWalls&&(_ms("archWalls")))||(multiSel.archDoors&&(_ms("archDoors")))||(multiSel.archWindows&&(_ms("archWindows")))||(multiSel.archStairs&&(_ms("archStairs")))||(multiSel.archFalseceils&&(_ms("archFalseceils")));
if(hasAny){
CB={t:'multi',ducts:JSON.parse(JSON.stringify(multiSel.ducts)),items:JSON.parse(JSON.stringify(multiSel.items)),texts:JSON.parse(JSON.stringify(multiSel.texts)),
pipes:JSON.parse(JSON.stringify(multiSel.pipes||[])),valves:JSON.parse(JSON.stringify(multiSel.valves||[])),fixtures:JSON.parse(JSON.stringify(multiSel.fixtures||[])),fittings:JSON.parse(JSON.stringify(multiSel.fittings||[])),
risers:JSON.parse(JSON.stringify(multiSel.risers||[])),flowArrows:JSON.parse(JSON.stringify(multiSel.flowArrows||[])),pipeDrops:JSON.parse(JSON.stringify(multiSel.pipeDrops||[])),
grease:JSON.parse(JSON.stringify(multiSel.grease||[])),lifting:JSON.parse(JSON.stringify(multiSel.lifting||[])),vrfItems:JSON.parse(JSON.stringify(multiSel.vrfItems||[])),
elSockets:JSON.parse(JSON.stringify(multiSel.elSockets||[])),lvDevices:JSON.parse(JSON.stringify(multiSel.lvDevices||[])),
raceways:JSON.parse(JSON.stringify(multiSel.raceways||[])),ctrays:JSON.parse(JSON.stringify(multiSel.ctrays||[])),trunks:JSON.parse(JSON.stringify(multiSel.trunks||[])),jboxes:JSON.parse(JSON.stringify(multiSel.jboxes||[])),
archWalls:JSON.parse(JSON.stringify(multiSel.archWalls||[])),archDoors:JSON.parse(JSON.stringify(multiSel.archDoors||[])),archWindows:JSON.parse(JSON.stringify(multiSel.archWindows||[])),archStairs:JSON.parse(JSON.stringify(multiSel.archStairs||[])),archFalseceils:JSON.parse(JSON.stringify(multiSel.archFalseceils||[]))};
var ct=0;['ducts','items','texts','pipes','valves','fixtures','fittings','risers','flowArrows','pipeDrops','grease','lifting','vrfItems','elSockets','lvDevices','raceways','ctrays','trunks','jboxes','archWalls','archDoors','archWindows','archStairs','archFalseceils'].forEach(function(k){ct+=(multiSel[k]?multiSel[k].length:0);});
document.getElementById('cMode').textContent='Copied '+ct+' items \u2014 Ctrl+V to paste';return;}
if(selPP)CB={t:'multi',ducts:[],items:[],texts:[],pipes:[JSON.parse(JSON.stringify(selPP))],valves:[],fixtures:[],fittings:[]};
else if(selPV)CB={t:'multi',ducts:[],items:[],texts:[],pipes:[],valves:[JSON.parse(JSON.stringify(selPV))],fixtures:[],fittings:[]};
else if(selPX)CB={t:'multi',ducts:[],items:[],texts:[],pipes:[],valves:[],fixtures:[JSON.parse(JSON.stringify(selPX))],fittings:[]};
else if(selEl)CB={t:'d',d:JSON.parse(JSON.stringify(selEl))};else if(selIT)CB={t:'i',d:JSON.parse(JSON.stringify(selIT))};else if(selTx)CB={t:'x',d:JSON.parse(JSON.stringify(selTx))};
if(CB)document.getElementById('cMode').textContent='Copied — Ctrl+V to paste';}

// ═══ REVIT-STYLE COPY WITH DISTANCE ═══
var copyDistanceMode=null; // {baseX, baseY, copied, count}

function startCopyWithDistance(){
  // Check if anything is selected
  var hasSelection=selEl||selIT||selTx||selPP||selPV||selPX||(_ms("ducts"))||(_ms("items"))||(_ms("texts"))||(multiSel.pipes&&(_ms("pipes")))||(multiSel.valves&&(_ms("valves")))||(multiSel.fixtures&&(_ms("fixtures")))||window._selRaceway||window._selCtray||window._selTrunk||window._selJbox||window._selElecSocket;
  
  if(!hasSelection){
    // If RW/CT/TK is selected via context, trigger copy directly
    var rwTarget=window._ctxRaceway||window._ctxCTray||window._ctxTrunk;
    if(rwTarget){ctxCopyRWCT();return;}
    document.getElementById('cMode').textContent='⚠ Select element first, then press C to copy with distance';
    return;
  }
  // If RW/CT/TK single selected, use dedicated copy
  if(window._selRaceway||window._selCtray||window._selTrunk){ctxCopyRWCT();return;}
  if(window._selJbox){ctxCopyJBox();return;}
  
  // Copy to clipboard
  doCopy();
  
  // Enter distance copy mode
  copyDistanceMode={baseX:null,baseY:null,copied:false,count:0};
  tool={t:'copyDistance',s:''};
  document.getElementById('cMode').textContent='📐 COPY WITH DISTANCE: Click base point (or type distance then Enter)';
  draw();
}

function handleCopyDistanceClick(p){
  if(!copyDistanceMode)return;
  
  if(!copyDistanceMode.baseX){
    // First click = base point
    copyDistanceMode.baseX=p.x;
    copyDistanceMode.baseY=p.y;
    document.getElementById('cMode').textContent='📐 Move to destination (or type distance: 1000 for 1m, 2500 for 2.5m, then Enter)';
    draw();
  }else{
    // Second click = paste at distance
    var dx=p.x-copyDistanceMode.baseX;
    var dy=p.y-copyDistanceMode.baseY;
    pasteCopiedAt(dx,dy);
    copyDistanceMode.count++;
    document.getElementById('cMode').textContent='✅ Pasted copy #'+copyDistanceMode.count+' — Click again for more, or type distance+Enter, ESC=done';
    draw();
  }
}

function handleCopyDistanceTypedDistance(distMM){
  if(!copyDistanceMode||!copyDistanceMode.baseX)return;
  
  // Calculate offset based on typed distance
  // User types in mm, we need pixels
  var distPx=distMM/ppm;
  
  // Determine direction from last cursor position
  var dx=lastCursorPos.x-copyDistanceMode.baseX;
  var dy=lastCursorPos.y-copyDistanceMode.baseY;
  var ang=Math.atan2(dy,dx);
  
  // Apply ortho if enabled
  if(orthoMode){
    var angles=[0,Math.PI/2,Math.PI,3*Math.PI/2];
    var closest=angles[0];
    var minDiff=Math.abs(ang-angles[0]);
    for(var i=1;i<angles.length;i++){
      var diff=Math.abs(ang-angles[i]);
      if(diff<minDiff){minDiff=diff;closest=angles[i];}
    }
    ang=closest;
  }
  
  // Calculate offset
  var offsetX=distPx*Math.cos(ang);
  var offsetY=distPx*Math.sin(ang);
  
  pasteCopiedAt(offsetX,offsetY);
  copyDistanceMode.count++;
  document.getElementById('cMode').textContent='✅ Pasted at '+distMM+'mm distance — Type again or click, ESC=done';
  draw();
}

function pasteCopiedAt(dx,dy){
  if(!CB)return;
  svU();
  
  if(CB.t==='multi'){
    CB.ducts.forEach(function(cd){
      var nd=JSON.parse(JSON.stringify(cd));
      nd.id=Date.now()+Math.random();
      nd.start.x+=dx;nd.start.y+=dy;nd.end.x+=dx;nd.end.y+=dy;
      D.push(nd);
    });
    CB.items.forEach(function(ci){
      var ni=JSON.parse(JSON.stringify(ci));
      ni.id=Date.now()+Math.random();
      ni.x+=dx;ni.y+=dy;
      IT.push(ni);
    });
    CB.texts.forEach(function(ct){
      var nt=JSON.parse(JSON.stringify(ct));
      nt.id=Date.now()+Math.random();
      nt.x+=dx;nt.y+=dy;
      TX.push(nt);
    });
    if(CB.pipes)CB.pipes.forEach(function(cp){
      var np=JSON.parse(JSON.stringify(cp));
      np.id=Date.now()+Math.random();
      np.start.x+=dx;np.start.y+=dy;np.end.x+=dx;np.end.y+=dy;
      PP.push(np);
    });
    if(CB.valves)CB.valves.forEach(function(cv){
      var nv=JSON.parse(JSON.stringify(cv));
      nv.id=Date.now()+Math.random();
      nv.x+=dx;nv.y+=dy;
      PV.push(nv);
    });
    if(CB.fixtures)CB.fixtures.forEach(function(cf){
      var nf=JSON.parse(JSON.stringify(cf));
      nf.id=Date.now()+Math.random();
      nf.x+=dx;nf.y+=dy;
      PX.push(nf);
    });
    // V9.22: Paste raceways, cable trays, trunking, junction boxes
    if(CB.raceways)CB.raceways.forEach(function(cr){
      var nr=JSON.parse(JSON.stringify(cr));
      nr.id=Date.now()+Math.random();
      nr.start.x+=dx;nr.start.y+=dy;nr.end.x+=dx;nr.end.y+=dy;
      nr.tag='RW-'+String(typeof elIdCounter!=='undefined'?elIdCounter++:Date.now()%1000).padStart(2,'0');
      EL_RACEWAYS.push(nr);
    });
    if(CB.ctrays)CB.ctrays.forEach(function(cc){
      var nc=JSON.parse(JSON.stringify(cc));
      nc.id=Date.now()+Math.random();
      nc.start.x+=dx;nc.start.y+=dy;nc.end.x+=dx;nc.end.y+=dy;
      nc.tag='CT-'+String(typeof elIdCounter!=='undefined'?elIdCounter++:Date.now()%1000).padStart(2,'0');
      EL_CTRAYS.push(nc);
    });
    if(CB.trunks)CB.trunks.forEach(function(ct2){
      var nt=JSON.parse(JSON.stringify(ct2));
      nt.id=Date.now()+Math.random();
      nt.start.x+=dx;nt.start.y+=dy;nt.end.x+=dx;nt.end.y+=dy;
      nt.tag='TK-'+String(typeof elIdCounter!=='undefined'?elIdCounter++:Date.now()%1000).padStart(2,'0');
      EL_CEILTRUNKS.push(nt);
    });
    if(CB.jboxes)CB.jboxes.forEach(function(cj){
      var nj=JSON.parse(JSON.stringify(cj));
      nj.id=Date.now()+Math.random();
      nj.x+=dx;nj.y+=dy;
      nj.tag='JB-'+String(typeof elIdCounter!=='undefined'?elIdCounter++:Date.now()%1000).padStart(2,'0');
      // Reset port occupancy for pasted JBox
      if(nj.ports&&Array.isArray(nj.ports))nj.ports.forEach(function(p){p.occupied=false;p.segId=null;});
      EL_JBOXES.push(nj);
    });
    // V9.26: Paste elSockets, lvDevices, arch elements
    if(CB.elSockets)CB.elSockets.forEach(function(cs){
      var ns=JSON.parse(JSON.stringify(cs));
      ns.id='SK_'+Date.now()+'_'+Math.random().toString(36).substr(2,5);
      ns.x+=dx;ns.y+=dy;ns._circuit=null;ns._phase=null;ns._dbTag=null;
      EL_SOCKETS.push(ns);
    });
    if(CB.lvDevices)CB.lvDevices.forEach(function(cl){
      var nl=JSON.parse(JSON.stringify(cl));
      nl.id='LV_'+Date.now()+'_'+Math.random().toString(36).substr(2,5);
      nl.x+=dx;nl.y+=dy;
      nl.tag=nl.cat+'-'+String(typeof lvIdCounter!=='undefined'?lvIdCounter++:Date.now()%1000).padStart(3,'0');
      LV_DEVICES.push(nl);
    });
    if(CB.archWalls)CB.archWalls.forEach(function(cw){
      var nw=JSON.parse(JSON.stringify(cw));
      nw.id=Date.now()+Math.random();nw.p1.x+=dx;nw.p1.y+=dy;nw.p2.x+=dx;nw.p2.y+=dy;ARCH_WALLS.push(nw);
    });
    if(CB.archDoors)CB.archDoors.forEach(function(cd){
      var nd2=JSON.parse(JSON.stringify(cd));
      nd2.id=Date.now()+Math.random();nd2.x+=dx;nd2.y+=dy;nd2.wallId=null;ARCH_DOORS.push(nd2);
    });
    if(CB.archWindows)CB.archWindows.forEach(function(cw){
      var nw2=JSON.parse(JSON.stringify(cw));
      nw2.id=Date.now()+Math.random();nw2.x+=dx;nw2.y+=dy;nw2.wallId=null;ARCH_WINDOWS.push(nw2);
    });
    if(CB.archStairs)CB.archStairs.forEach(function(cs){
      var ns2=JSON.parse(JSON.stringify(cs));
      ns2.id=Date.now()+Math.random();ns2.x+=dx;ns2.y+=dy;ARCH_STAIRS.push(ns2);
    });
  }else if(CB.t==='d'){
    var nd=JSON.parse(JSON.stringify(CB.d));
    nd.id=Date.now();nd.start.x+=dx;nd.start.y+=dy;nd.end.x+=dx;nd.end.y+=dy;D.push(nd);
  }else if(CB.t==='i'){
    var ni=JSON.parse(JSON.stringify(CB.d));
    ni.id=Date.now();ni.x+=dx;ni.y+=dy;IT.push(ni);
  }else if(CB.t==='x'){
    var nt=JSON.parse(JSON.stringify(CB.d));
    nt.id=Date.now();nt.x+=dx;nt.y+=dy;TX.push(nt);
  }
  
  uSch();
}

function doPaste(){if(!CB)return;
// Enter paste mode: click to place copies
tool={t:'paste',s:''};
var ct=CB.t==='multi'?(CB.ducts.length+CB.items.length+CB.texts.length+(CB.pipes?CB.pipes.length:0)+(CB.valves?CB.valves.length:0)+(CB.fixtures?CB.fixtures.length:0)):1;
document.getElementById('cMode').textContent='Click to paste ('+ct+' items) — Click again for more, ESC=done';draw();}
function doDel(){
// ✅ DELETE SELECTED ANNOTATION (EL_ANNOTATIONS only)
if(selAnnot){
  deleteAnnotation(selAnnot);
  selAnnot = null;
  return;
}

var hasMulti=(_ms("ducts"))||(_ms("items"))||(_ms("texts"))||(multiSel.pipes&&(_ms("pipes")))||(multiSel.valves&&(_ms("valves")))||(multiSel.fixtures&&(_ms("fixtures")))||(multiSel.fittings&&(_ms("fittings")))||(multiSel.risers&&(_ms("risers")))||(multiSel.flowArrows&&(_ms("flowArrows")))||(multiSel.pipeDrops&&(_ms("pipeDrops")))||(multiSel.grease&&(_ms("grease")))||(multiSel.lifting&&(_ms("lifting")))||(multiSel.vrfItems&&(_ms("vrfItems")))||(multiSel.archWalls&&(_ms("archWalls")))||(multiSel.archDoors&&(_ms("archDoors")))||(multiSel.archWindows&&(_ms("archWindows")))||(multiSel.archStairs&&(_ms("archStairs")))||(multiSel.archFalseceils&&(_ms("archFalseceils")))||(multiSel.elSockets&&(_ms("elSockets")))||(multiSel.lvDevices&&(_ms("lvDevices")))||(multiSel.raceways&&(_ms("raceways")))||(multiSel.ctrays&&(_ms("ctrays")))||(multiSel.trunks&&(_ms("trunks")))||(multiSel.jboxes&&(_ms("jboxes")));
if(hasMulti){
svU();
multiSel.ducts.forEach(function(md){D=D.filter(function(d){return d.id!==md.id});});
multiSel.items.forEach(function(mi){IT=IT.filter(function(it){return it.id!==mi.id});});
multiSel.texts.forEach(function(mt){TX=TX.filter(function(tx){return tx.id!==mt.id});});
if(multiSel.pipes)multiSel.pipes.forEach(function(mp){PP=PP.filter(function(p){return p.id!==mp.id});});
if(multiSel.valves)multiSel.valves.forEach(function(mv){PV=PV.filter(function(v){return v.id!==mv.id});});
if(multiSel.fixtures)multiSel.fixtures.forEach(function(mf){PX=PX.filter(function(f){return f.id!==mf.id});});
if(multiSel.fittings)multiSel.fittings.forEach(function(mpf){PF=PF.filter(function(f){return f.id!==mpf.id});});
if(multiSel.risers)multiSel.risers.forEach(function(mr){RISERS=RISERS.filter(function(r){return r.id!==mr.id});});
if(multiSel.flowArrows)multiSel.flowArrows.forEach(function(mfa){FLOW_ARROWS=FLOW_ARROWS.filter(function(fa){return fa.id!==mfa.id});});
if(multiSel.pipeDrops)multiSel.pipeDrops.forEach(function(mpd){PIPE_DROPS=PIPE_DROPS.filter(function(pd){return pd.id!==mpd.id});});
if(multiSel.grease)multiSel.grease.forEach(function(mg){EQ_GT=EQ_GT.filter(function(g){return g.id!==mg.id});});
if(multiSel.lifting)multiSel.lifting.forEach(function(ml){EQ_LS=EQ_LS.filter(function(l){return l.id!==ml.id});});
if(multiSel.vrfItems)multiSel.vrfItems.forEach(function(mv){VRF_ITEMS=VRF_ITEMS.filter(function(v){return v.id!==mv.id});});
// ★ Delete arch elements from multiSel
if(multiSel.archWalls)multiSel.archWalls.forEach(function(mw){
  ARCH_WALLS=ARCH_WALLS.filter(function(w){return w.id!==mw.id});
  ARCH_DOORS=ARCH_DOORS.filter(function(d){return d.wallId!==mw.id});
  ARCH_WINDOWS=ARCH_WINDOWS.filter(function(w){return w.wallId!==mw.id});
});
if(multiSel.archDoors)multiSel.archDoors.forEach(function(md){ARCH_DOORS=ARCH_DOORS.filter(function(d){return d.id!==md.id});});
if(multiSel.archWindows)multiSel.archWindows.forEach(function(mw){ARCH_WINDOWS=ARCH_WINDOWS.filter(function(w){return w.id!==mw.id});});
if(multiSel.archStairs)multiSel.archStairs.forEach(function(ms2){ARCH_STAIRS=ARCH_STAIRS.filter(function(s){return s.id!==ms2.id});});
if(multiSel.archFalseceils)multiSel.archFalseceils.forEach(function(mf){ARCH_FALSECEILS=ARCH_FALSECEILS.filter(function(f){return f.id!==mf.id});});
if(multiSel.elSockets)multiSel.elSockets.forEach(function(ms3){EL_SOCKETS=EL_SOCKETS.filter(function(s){return s.id!==ms3.id});});
if(multiSel.lvDevices)multiSel.lvDevices.forEach(function(ml){LV_DEVICES=LV_DEVICES.filter(function(l){return l.id!==ml.id});});
// V9.22: Delete raceways, cable trays, trunking, junction boxes
if(multiSel.raceways)multiSel.raceways.forEach(function(mr){EL_RACEWAYS=EL_RACEWAYS.filter(function(r){return r.id!==mr.id});});
if(multiSel.ctrays)multiSel.ctrays.forEach(function(mc){EL_CTRAYS=EL_CTRAYS.filter(function(c){return c.id!==mc.id});});
if(multiSel.trunks)multiSel.trunks.forEach(function(mt){EL_CEILTRUNKS=EL_CEILTRUNKS.filter(function(t){return t.id!==mt.id});});
if(multiSel.jboxes)multiSel.jboxes.forEach(function(mj){EL_JBOXES=EL_JBOXES.filter(function(j){return j.id!==mj.id});});
var ct=(_ms("ducts"))+(_ms("items"))+(_ms("texts"))+(multiSel.pipes?(_ms("pipes")):0)+(multiSel.valves?(_ms("valves")):0)+(multiSel.fixtures?(_ms("fixtures")):0)+(multiSel.fittings?(_ms("fittings")):0)+(multiSel.risers?(_ms("risers")):0)+(multiSel.flowArrows?(_ms("flowArrows")):0)+(multiSel.pipeDrops?(_ms("pipeDrops")):0)+(multiSel.grease?(_ms("grease")):0)+(multiSel.lifting?(_ms("lifting")):0)+(multiSel.vrfItems?(_ms("vrfItems")):0)+(multiSel.archWalls?(_ms("archWalls")):0)+(multiSel.archDoors?(_ms("archDoors")):0)+(multiSel.archWindows?(_ms("archWindows")):0)+(multiSel.archStairs?(_ms("archStairs")):0)+(multiSel.archFalseceils?(_ms("archFalseceils")):0)+(multiSel.elSockets?(_ms("elSockets")):0)+(multiSel.lvDevices?(_ms("lvDevices")):0)+(multiSel.raceways?(_ms("raceways")):0)+(multiSel.ctrays?(_ms("ctrays")):0)+(multiSel.trunks?(_ms("trunks")):0)+(multiSel.jboxes?(_ms("jboxes")):0);
window._selArchWall=null;window._selArchDoor=null;window._selArchWin=null;window._selArchStair=null;
multiSel={ducts:[],items:[],texts:[],pipes:[],valves:[],fixtures:[],fittings:[],risers:[],flowArrows:[],pipeDrops:[],grease:[],lifting:[],vrfItems:[],archWalls:[],archDoors:[],archWindows:[],archStairs:[],archFalseceils:[],elSockets:[],lvDevices:[],raceways:[],ctrays:[],trunks:[],jboxes:[]};shP();uSt();uSch();draw();
document.getElementById('cMode').textContent='Deleted '+ct+' items';return;}
if(selPP){svU();PP=PP.filter(function(x){return x.id!==selPP.id});selPP=null;}
else if(selPV){svU();PV=PV.filter(function(x){return x.id!==selPV.id});selPV=null;}
else if(selPX){svU();PX=PX.filter(function(x){return x.id!==selPX.id});selPX=null;}
else if(selEl){svU();D=D.filter(function(d){return d.id!==selEl.id});selEl=null;}
else if(selIT){svU();
  // Check if it's a VRF item
  var _vrfDel=VRF_ITEMS.find(function(v){return v.id===selIT.id});
  if(_vrfDel){VRF_ITEMS=VRF_ITEMS.filter(function(v){return v.id!==selIT.id});document.getElementById('cMode').textContent='Deleted VRF '+_vrfDel.tag;}
  else{IT=IT.filter(function(i){return i.id!==selIT.id});}
  selIT=null;}
else if(selTx){svU();TX=TX.filter(function(t){return t.id!==selTx.id});selTx=null;}
else if(selArea){svU();
  // Also remove arch elements linked to this area
  var _delAreaId=selArea.id;
  ARCH_FALSECEILS=ARCH_FALSECEILS.filter(function(fc){return !(fc.areaRef===selArea||fc.areaRef?.id===_delAreaId);});
  ARCH_FLOORS=ARCH_FLOORS.filter(function(fl){return !(fl.areaRef===selArea||fl.areaRef?.id===_delAreaId);});
  ARCH_CEILINGS=ARCH_CEILINGS.filter(function(cl){return !(cl.areaRef===selArea||cl.areaRef?.id===_delAreaId);});
  ARCH_ROOFS=ARCH_ROOFS.filter(function(rf){return !(rf.areaRef===selArea||rf.areaRef?.id===_delAreaId);});
  AREAS=AREAS.filter(a=>a!==selArea);selArea=null;}
else if(selZone){svU();ZONES=ZONES.filter(z=>z.id!==selZone.id);selZone=null;}
else if(selGT){svU();EQ_GT=EQ_GT.filter(function(g){return g.id!==selGT.id});selGT=null;}
else if(selLS){svU();EQ_LS=EQ_LS.filter(function(l){return l.id!==selLS.id});selLS=null;}
else if(selRS){svU();RISERS=RISERS.filter(function(r){return r.id!==selRS.id});selRS=null;}
else if(selFA){svU();FLOW_ARROWS=FLOW_ARROWS.filter(function(fa){return fa.id!==selFA.id});selFA=null;}
else if(selPD){svU();PIPE_DROPS=PIPE_DROPS.filter(function(pd){return pd.id!==selPD.id});selPD=null;}
else if(selAnnot){
  deleteAnnotation(selAnnot);
  selAnnot=null;
}
else if(window._selElecSocket){svU();var _dsk=window._selElecSocket;EL_SOCKETS=EL_SOCKETS.filter(function(s){return s.id!==_dsk.id});window._selElecSocket=null;window._ctxElecSocket=null;window._ctxElSock=null;document.getElementById('cMode').textContent='Deleted '+_dsk.tag;}
else if(window._selRaceway){svU();var _drw=window._selRaceway;EL_RACEWAYS=EL_RACEWAYS.filter(function(r){return r.id!==_drw.id});window._selRaceway=null;window._ctxRaceway=null;document.getElementById('cMode').textContent='Deleted raceway '+(_drw.tag||'');}
else if(window._selCtray){svU();var _dct=window._selCtray;EL_CTRAYS=EL_CTRAYS.filter(function(c){return c.id!==_dct.id});window._selCtray=null;window._ctxCTray=null;document.getElementById('cMode').textContent='Deleted cable tray '+(_dct.tag||'');}
else if(window._selTrunk){svU();var _dtk=window._selTrunk;EL_CEILTRUNKS=EL_CEILTRUNKS.filter(function(t){return t.id!==_dtk.id});window._selTrunk=null;window._ctxTrunk=null;document.getElementById('cMode').textContent='Deleted ceiling trunking '+(_dtk.tag||'');}
else if(window._selArchWall){svU();var _daw=window._selArchWall;ARCH_WALLS=ARCH_WALLS.filter(function(w){return w.id!==_daw.id});
  ARCH_DOORS=ARCH_DOORS.filter(function(d){return d.wallId!==_daw.id});
  ARCH_WINDOWS=ARCH_WINDOWS.filter(function(w){return w.wallId!==_daw.id});
  window._selArchWall=null;document.getElementById('cMode').textContent='Deleted wall '+(_daw.tag||'');}
else if(window._selArchDoor){svU();ARCH_DOORS=ARCH_DOORS.filter(function(d){return d.id!==window._selArchDoor.id});document.getElementById('cMode').textContent='Deleted door '+(window._selArchDoor.tag||'');window._selArchDoor=null;}
else if(window._selArchWin){svU();ARCH_WINDOWS=ARCH_WINDOWS.filter(function(w){return w.id!==window._selArchWin.id});document.getElementById('cMode').textContent='Deleted window '+(window._selArchWin.tag||'');window._selArchWin=null;}
else if(window._selArchStair){svU();ARCH_STAIRS=ARCH_STAIRS.filter(function(s){return s.id!==window._selArchStair.id});document.getElementById('cMode').textContent='Deleted stair '+(window._selArchStair.tag||'');window._selArchStair=null;}
shP();uSt();uSch();draw();}
function doErase(){const wasE=eraseMode;cancelAllModes();if(!wasE){eraseMode=true;document.getElementById('cMode').textContent='ERASE MODE';}else{document.getElementById('cMode').textContent=(tool.t==='duct'?'Draw '+(tool.s||''):'Select');}draw();}
function doClear(){if(!D.length&&!IT.length&&!TX.length&&!bgImgObj&&!MEAS.length&&!ZONES.length&&!REF_LINES.length)return;if(!confirm('Clear all?'))return;svU();D=[];IT=[];TX=[];PP=[];RISERS=[];PF=[];PX=[];PV=[];EQ_GT=[];EQ_LS=[];DF=[];MEAS=[];AREAS=[];ZONES=[];REF_LINES=[];refLineCounter=1;ARCH_WALLS=[];ARCH_DOORS=[];ARCH_WINDOWS=[];ARCH_FLOORS=[];ARCH_CEILINGS=[];ARCH_ROOFS=[];ARCH_FALSECEILS=[];ARCH_STAIRS=[];ARCH_OPENINGS=[];ARCH_PAINT_AREAS=[];ARCH_SURFACES=[];archSurfaceCounter=1;SKETCH_STROKES=[];VRF_ITEMS=[];vrfIduCounter=1;vrfOduCounter=1;vrfFitCounter=1;removeBg();ctr={supply:1,return:1,exhaust:1,fresh:1,toilet:1,kitchen:1,tfa:1,utfa:1};iCtr=1;txCtr=1;selEl=selIT=selTx=selArea=selZone=selDuctLabel=null;lastDuctEnd=null;lastDuctSize=null;shP();uSt();uSch();draw();}
function autoTag(){ctr={supply:1,return:1,exhaust:1,fresh:1,toilet:1,kitchen:1,tfa:1,utfa:1};iCtr=1;txCtr=1;D.forEach(d=>{d.tag=gTag(d.type);});IT.forEach(it=>{const def=ITEM_DEFS[it.tp];if(def)it.tag=def.px+'-'+String(iCtr++).padStart(2,'0');});TX.forEach(t=>{t.tag='TXT-'+String(txCtr++).padStart(2,'0');});if(typeof _reNumberSockets==='function')_reNumberSockets();uSch();draw();}
// ZOOM
function doZI(){const cx0=cv.width/2,cy0=cv.height/2;const oldZm=zm;zm=Math.min(zm*1.25,100);panX=cx0-(cx0-panX)*(zm/oldZm);panY=cy0-(cy0-panY)*(zm/oldZm);draw();}
function doZO(){const cx0=cv.width/2,cy0=cv.height/2;const oldZm=zm;zm=Math.max(zm/1.25,0.05);panX=cx0-(cx0-panX)*(zm/oldZm);panY=cy0-(cy0-panY)*(zm/oldZm);draw();}
function doFit(){zm=1;panX=0;panY=0;draw();}
// LAYOUT
function doLay(){document.getElementById('lyM').classList.add('act');}
function clsLy(ok){document.getElementById('lyM').classList.remove('act');if(!ok)return;const s=document.getElementById('lyS').value,sc=parseInt(document.getElementById('lySc').value),orient=document.getElementById('lyOr').value,tb=document.getElementById('lyTB').value;const dims={A4:{w:297,h:210},A3:{w:420,h:297},A2:{w:594,h:420},A1:{w:841,h:594},A0:{w:1189,h:841}};if(dims[s]){const d=dims[s];let pw=d.w,ph=d.h;if(orient==='portrait'){pw=d.h;ph=d.w;}cv.width=Math.max(Math.round(pw/sc*ppm*10),800);cv.height=Math.max(Math.round(ph/sc*ppm*10),500);document.getElementById('lyI').textContent=s+' '+orient[0].toUpperCase()+' 1:'+sc;document.getElementById('tbScl').textContent='1:'+sc;}showTitleBlock=(tb==='on');document.getElementById('tBlock').classList.toggle('vis',showTitleBlock);draw();}
// IMAGE/PDF IMPORT — auto fit to canvas
function doImg(){document.getElementById('imgIn').click();}
function hImg(e){const f=e.target.files[0];if(!f)return;const reader=new FileReader();reader.onload=function(ev){const img=new Image();img.onload=function(){bgImgObj=img;bgOrigW=img.width;bgOrigH=img.height;bgFit='fit';bgAlpha=0.4;bgLocked=false;document.getElementById('imgOp').value=40;document.getElementById('opV').textContent='40%';document.getElementById('imgBar').classList.add('vis');document.getElementById('imgInfo').textContent=f.name+' ('+img.width+'\u00D7'+img.height+')';document.getElementById('lockBtn').style.display='inline-flex';document.getElementById('lockBtn').textContent='\uD83D\uDD13Unlock';
// Auto-restore saved scale
const savedPpm=localStorage.getItem('hvacSavedPpm');
if(savedPpm&&parseFloat(savedPpm)>0){ppm=parseFloat(savedPpm);document.getElementById('scI').textContent=ppm.toFixed(1)+'px/m';D.forEach(d=>rcD(d));}
draw();};img.src=ev.target.result;};reader.readAsDataURL(f);e.target.value='';}
function doPdfImport(){document.getElementById('pdfIn').click();}
function hPdf(e){const f=e.target.files[0];if(!f||!window.pdfjsLib)return;const reader=new FileReader();reader.onload=function(ev){pdfjsLib.getDocument(new Uint8Array(ev.target.result)).promise.then(pdf=>{pdf.getPage(1).then(page=>{const vp=page.getViewport({scale:2});const oc=document.createElement('canvas');oc.width=vp.width;oc.height=vp.height;page.render({canvasContext:oc.getContext('2d'),viewport:vp}).promise.then(()=>{const img=new Image();img.onload=()=>{bgImgObj=img;bgOrigW=img.width;bgOrigH=img.height;bgFit='fit';bgAlpha=0.4;bgLocked=false;document.getElementById('imgOp').value=40;document.getElementById('opV').textContent='40%';document.getElementById('imgBar').classList.add('vis');document.getElementById('imgInfo').textContent=f.name+' (PDF\u2192'+img.width+'\u00D7'+img.height+')';document.getElementById('lockBtn').style.display='inline-flex';document.getElementById('lockBtn').textContent='\uD83D\uDD13Unlock';
const savedPpm=localStorage.getItem('hvacSavedPpm');
if(savedPpm&&parseFloat(savedPpm)>0){ppm=parseFloat(savedPpm);document.getElementById('scI').textContent=ppm.toFixed(1)+'px/m';D.forEach(d=>rcD(d));}
draw();};img.src=oc.toDataURL();});});}).catch(err=>alert('PDF err:'+err.message));};reader.readAsArrayBuffer(f);e.target.value='';}
function removeBg(){if(bgLocked){alert('\uD83D\uDD12 Background is locked. Unlock first.');return;}bgImgObj=null;bgOrigW=0;bgOrigH=0;bgLocked=false;document.getElementById('imgBar').classList.remove('vis');document.getElementById('lockBtn').style.display='none';draw();}
function togLock(){bgLocked=!bgLocked;const txt=bgLocked?'\uD83D\uDD12Locked':'\uD83D\uDD13Unlock';document.getElementById('lockBtn').textContent=txt;document.getElementById('lockBtn').style.background=bgLocked?'#c8e6c9':'#fff3e0';document.getElementById('lockBtn').style.color=bgLocked?'#2E7D32':'#e65100';document.getElementById('lockBtn2').textContent=txt;document.getElementById('lockBtn2').style.color=bgLocked?'#2E7D32':'#e65100';if(bgLocked){document.getElementById('imgOp').disabled=true;document.getElementById('cMode').textContent='\uD83D\uDD12 BG Locked — draw on top';}else{document.getElementById('imgOp').disabled=false;document.getElementById('cMode').textContent=(tool.t==='duct'?'Draw '+(tool.s||''):'Select');}}
// 2-POINT SCALE
// SAVED SCALE PRESETS
let savedScales=JSON.parse(localStorage.getItem('hvacScalePresets')||'[]');
function renderSavedPresets(){const c=document.getElementById('scSavedPresets');if(!savedScales.length){c.innerHTML='';return;}c.innerHTML='<div style="font-size:0.56rem;color:#1565C0;margin-bottom:3px"><b>Saved:</b> '+savedScales.map((s,i)=>'<button class="bs" style="padding:1px 5px;font-size:0.54rem;margin:1px" onclick="usePreset('+s+')">1:'+s+'</button>').join('')+' <button class="bs" style="padding:1px 4px;font-size:0.5rem;color:#c62828" onclick="clearPresets()">Clear</button></div>';}
function saveScalePreset(){const v=parseInt(document.getElementById('scSaveVal').value);if(!v||v<1)return;if(!savedScales.includes(v)){savedScales.push(v);savedScales.sort((a,b)=>a-b);localStorage.setItem('hvacScalePresets',JSON.stringify(savedScales));}renderSavedPresets();document.getElementById('scSaveVal').value='';}
function clearPresets(){savedScales=[];localStorage.removeItem('hvacScalePresets');renderSavedPresets();}
function usePreset(v){document.getElementById('scPreset').value='';applyScaleValue(v);}
function convertToMeters(val,unit){if(unit==='m')return val;if(unit==='mm')return val/1000;if(unit==='ft')return val*0.3048;if(unit==='in')return val*0.0254;return val;}
function applyPresetScale(){const v=parseInt(document.getElementById('scPreset').value);if(!v)return;applyScaleValue(v);}
function applyCustomPreset(){const v=parseInt(document.getElementById('scCustom').value);if(!v||v<1){alert('Enter scale value (e.g. 100 for 1:100)');return;}applyScaleValue(v);}
function applyScaleValue(scaleRatio){const oldPpm=ppm;ppm=1000/scaleRatio;applyNewScale(oldPpm,'1:'+scaleRatio);}
function applyNewScale(oldPpm,label){document.getElementById('scI').textContent=ppm.toFixed(1)+'px/m';document.getElementById('scCur').value=label||ppm.toFixed(1)+' px/m';document.getElementById('scPpmVal').value=ppm.toFixed(1)+' px/m';D.forEach(d=>rcD(d));MEAS.forEach(m=>{const dx=m.p2.x-m.p1.x,dy=m.p2.y-m.p1.y;m.d=px2m(Math.sqrt(dx*dx+dy*dy));});uSt();uSch();document.getElementById('scRes').innerHTML='\u2705 Scale applied! <b>'+label+'</b><br>1 meter = '+ppm.toFixed(1)+' pixels | Previous: '+oldPpm.toFixed(1)+' px/m';document.getElementById('scRes').style.display='block';draw();}
// OSnap — find nearest endpoint, midpoint, or center within threshold
function oSnap(px,py,thr){let best=null,bestD=thr||20,bestType='';
function chk(x,y,t){var d=Math.sqrt((px-x)**2+(py-y)**2);if(d<bestD){bestD=d;best={x:x,y:y};bestType=t;}}
// Duct endpoints and midpoints
D.forEach(function(d){
chk(d.start.x,d.start.y,'End');chk(d.end.x,d.end.y,'End');
chk((d.start.x+d.end.x)/2,(d.start.y+d.end.y)/2,'Mid');
});
// Item centers (fittings)
IT.forEach(function(it){chk(it.x,it.y,'Center');});
// Text positions
TX.forEach(function(t){chk(t.x,t.y,'Node');});
// Pipe endpoints and midpoints
if(PP)PP.forEach(function(p){
chk(p.start.x,p.start.y,'End');chk(p.end.x,p.end.y,'End');
chk((p.start.x+p.end.x)/2,(p.start.y+p.end.y)/2,'Mid');
});
// Pipe fixtures (sprinklers, fixtures)
if(PX)PX.forEach(function(f){chk(f.x,f.y,'Center');});
// Pipe fittings
if(PF)PF.forEach(function(f){chk(f.x,f.y,'Center');});
// Valves
if(PV)PV.forEach(function(v){chk(v.x,v.y,'Center');});
// Electrical sockets & lights
if(EL_SOCKETS)EL_SOCKETS.forEach(function(s){chk(s.x,s.y,'Socket');});
// Electrical DBs
if(EL_DBS)EL_DBS.forEach(function(d){chk(d.x,d.y,'DB');});
// Electrical junction boxes / conduit fittings
if(EL_JBOXES)EL_JBOXES.forEach(function(j){chk(j.x,j.y,'JBox');});
// Raceways — endpoints and midpoints
if(EL_RACEWAYS)EL_RACEWAYS.forEach(function(r){
chk(r.start.x,r.start.y,'End');chk(r.end.x,r.end.y,'End');
chk((r.start.x+r.end.x)/2,(r.start.y+r.end.y)/2,'Mid');
});
// Cable trays — endpoints and midpoints
if(EL_CTRAYS)EL_CTRAYS.forEach(function(c){
chk(c.start.x,c.start.y,'End');chk(c.end.x,c.end.y,'End');
chk((c.start.x+c.end.x)/2,(c.start.y+c.end.y)/2,'Mid');
});
// Ceiling trunking — endpoints and midpoints
if(EL_CEILTRUNKS)EL_CEILTRUNKS.forEach(function(tk){
chk(tk.start.x,tk.start.y,'End');chk(tk.end.x,tk.end.y,'End');
chk((tk.start.x+tk.end.x)/2,(tk.start.y+tk.end.y)/2,'Mid');
});
// Floor panels
if(EL_PANELS)EL_PANELS.forEach(function(fp){chk(fp.x,fp.y,'Center');});
// LV devices
if(LV_DEVICES)LV_DEVICES.forEach(function(lv){chk(lv.x,lv.y,'LV');});
// Measurement endpoints
MEAS.forEach(function(m){
chk(m.p1.x,m.p1.y,'MeasEnd');chk(m.p2.x,m.p2.y,'MeasEnd');
});
// ═══ AREA CORNERS + EDGES — Critical for area drawing on images/PDFs ═══
if(AREAS)AREAS.forEach(function(a){
if(!a.pts)return;
// Corner snap (endpoints)
a.pts.forEach(function(pt){chk(pt.x,pt.y,'Corner');});
// Edge midpoint snap
for(var _ei=0;_ei<a.pts.length;_ei++){
  var _ej=(_ei+1)%a.pts.length;
  var _mx=(a.pts[_ei].x+a.pts[_ej].x)/2,_my=(a.pts[_ei].y+a.pts[_ej].y)/2;
  chk(_mx,_my,'EdgeMid');
}
// ═══ NEAREST POINT ON EDGE (Perpendicular snap) ═══
for(var _ei2=0;_ei2<a.pts.length;_ei2++){
  var _ej2=(_ei2+1)%a.pts.length;
  var _ex1=a.pts[_ei2].x,_ey1=a.pts[_ei2].y,_ex2=a.pts[_ej2].x,_ey2=a.pts[_ej2].y;
  var _elsq=(_ex2-_ex1)**2+(_ey2-_ey1)**2;if(_elsq<1)continue;
  var _et=Math.max(0,Math.min(1,((px-_ex1)*(_ex2-_ex1)+(py-_ey1)*(_ey2-_ey1))/_elsq));
  // Only snap to interior of edge (not endpoints — already covered by Corner)
  if(_et>0.02&&_et<0.98){
    var _epx=_ex1+_et*(_ex2-_ex1),_epy=_ey1+_et*(_ey2-_ey1);
    chk(_epx,_epy,'Perp');
  }
}
});
// ═══ AREA-AREA INTERSECTION SNAP ═══
// Find where edges of different areas cross each other
if(AREAS&&AREAS.length>=2){
var _allEdges=[];
AREAS.forEach(function(a,ai){
  if(!a.pts)return;
  for(var _i=0;_i<a.pts.length;_i++){
    var _j=(_i+1)%a.pts.length;
    _allEdges.push({x1:a.pts[_i].x,y1:a.pts[_i].y,x2:a.pts[_j].x,y2:a.pts[_j].y,ai:ai});
  }
});
for(var _ea=0;_ea<_allEdges.length;_ea++){
  for(var _eb=_ea+1;_eb<_allEdges.length;_eb++){
    if(_allEdges[_ea].ai===_allEdges[_eb].ai)continue;
    var _ix=lineIntersect(_allEdges[_ea].x1,_allEdges[_ea].y1,_allEdges[_ea].x2,_allEdges[_ea].y2,
      _allEdges[_eb].x1,_allEdges[_eb].y1,_allEdges[_eb].x2,_allEdges[_eb].y2);
    if(_ix)chk(_ix.x,_ix.y,'Intersect');
  }
}
}
// ═══ MEASUREMENT LINE endpoints + perpendicular ═══
MEAS.forEach(function(m){
  if(!m.p1||!m.p2)return;
  var _mlsq=(m.p2.x-m.p1.x)**2+(m.p2.y-m.p1.y)**2;if(_mlsq<1)return;
  var _mt=Math.max(0,Math.min(1,((px-m.p1.x)*(m.p2.x-m.p1.x)+(py-m.p1.y)*(m.p2.y-m.p1.y))/_mlsq));
  if(_mt>0.02&&_mt<0.98){
    chk(m.p1.x+_mt*(m.p2.x-m.p1.x),m.p1.y+_mt*(m.p2.y-m.p1.y),'Perp');
  }
});
// ═══ EXTENSION SNAP: Extend area edges as virtual guide lines ═══
if(AREAS&&(areaMode||measMode)){
  AREAS.forEach(function(a){
    if(!a.pts)return;
    for(var _xi=0;_xi<a.pts.length;_xi++){
      var _xj=(_xi+1)%a.pts.length;
      var _xdx=a.pts[_xj].x-a.pts[_xi].x,_xdy=a.pts[_xj].y-a.pts[_xi].y;
      var _xlen=Math.sqrt(_xdx*_xdx+_xdy*_xdy);if(_xlen<1)continue;
      // Project cursor onto infinite line through this edge
      var _xnx=_xdx/_xlen,_xny=_xdy/_xlen;
      var _xvx=px-a.pts[_xi].x,_xvy=py-a.pts[_xi].y;
      var _xproj=_xvx*_xnx+_xvy*_xny;
      var _xpx=a.pts[_xi].x+_xproj*_xnx,_xpy=a.pts[_xi].y+_xproj*_xny;
      var _xperp=Math.sqrt((px-_xpx)**2+(py-_xpy)**2);
      // Only snap if close to extension (perpendicular distance) AND beyond the edge ends
      if(_xperp<(thr||20)&&(_xproj<-5||_xproj>_xlen+5)){
        chk(_xpx,_xpy,'Extension');
      }
    }
  });
}
// ═══ REFERENCE LINES snap — endpoints, midpoint, perpendicular ═══
if(REF_LINES)REF_LINES.forEach(function(rl){
  chk(rl.p1.x,rl.p1.y,'RefEnd');chk(rl.p2.x,rl.p2.y,'RefEnd');
  chk((rl.p1.x+rl.p2.x)/2,(rl.p1.y+rl.p2.y)/2,'RefMid');
  // Perpendicular snap to ref line
  var _rldx=rl.p2.x-rl.p1.x,_rldy=rl.p2.y-rl.p1.y;
  var _rllsq=_rldx*_rldx+_rldy*_rldy;if(_rllsq>1){
    var _rlt=Math.max(0,Math.min(1,((px-rl.p1.x)*_rldx+(py-rl.p1.y)*_rldy)/_rllsq));
    if(_rlt>0.02&&_rlt<0.98){chk(rl.p1.x+_rlt*_rldx,rl.p1.y+_rlt*_rldy,'RefPerp');}
  }
});
// ═══ ARCH WALLS snap — endpoints, midpoint, perpendicular ═══
if(ARCH_WALLS)ARCH_WALLS.forEach(function(aw){
  chk(aw.p1.x,aw.p1.y,'WallEnd');chk(aw.p2.x,aw.p2.y,'WallEnd');
  chk((aw.p1.x+aw.p2.x)/2,(aw.p1.y+aw.p2.y)/2,'WallMid');
  var _awdx=aw.p2.x-aw.p1.x,_awdy=aw.p2.y-aw.p1.y;
  var _awlsq=_awdx*_awdx+_awdy*_awdy;if(_awlsq>1){
    var _awt=Math.max(0,Math.min(1,((px-aw.p1.x)*_awdx+(py-aw.p1.y)*_awdy)/_awlsq));
    if(_awt>0.02&&_awt<0.98){chk(aw.p1.x+_awt*_awdx,aw.p1.y+_awt*_awdy,'WallPerp');}
  }
});
// Equipment
if(EQ_GT)EQ_GT.forEach(function(g){chk(g.x,g.y,'Equip');});
if(EQ_LS)EQ_LS.forEach(function(l){chk(l.x,l.y,'Equip');});
// Damper/Fire fittings
if(DF)DF.forEach(function(d){chk(d.x,d.y,'Damper');});
// Grid intersection snap (when grid is on)
if(gridOn&&gridSp>0){
var gx=Math.round(px/gridSp)*gridSp;
var gy=Math.round(py/gridSp)*gridSp;
chk(gx,gy,'Grid');
}
return best?{...best,type:bestType}:null;}
// ═══ LINE INTERSECTION utility ═══
function lineIntersect(x1,y1,x2,y2,x3,y3,x4,y4){
var d=(x1-x2)*(y3-y4)-(y1-y2)*(x3-x4);if(Math.abs(d)<0.001)return null;
var t=((x1-x3)*(y3-y4)-(y1-y3)*(x3-x4))/d;
var u=-((x1-x2)*(y1-y3)-(y1-y2)*(x1-x3))/d;
if(t>=0&&t<=1&&u>=0&&u<=1)return{x:x1+t*(x2-x1),y:y1+t*(y2-y1)};
return null;
}
function doScl(){cancelAllModes();scMode=true;scPts=[];tool={t:'sel',s:''};document.getElementById('cMode').textContent='\uD83D\uDCCF SCALE: Click Point 1 (auto-snaps to endpoints)';draw();}
function handleScaleClick(){
var lastPt=scPts[scPts.length-1];
var snap=oSnap(lastPt.x,lastPt.y,30);
if(snap){scPts[scPts.length-1]={x:snap.x,y:snap.y,snapType:snap.type};}
if(scPts.length===1){document.getElementById('cMode').textContent='\uD83D\uDCCF SCALE: Click Point 2'+(snap?' [snapped:'+snap.type+']':'');draw();}
if(scPts.length>=2){
var pd=Math.sqrt((scPts[1].x-scPts[0].x)**2+(scPts[1].y-scPts[0].y)**2);
scMode=false;
// NOW open the dialog
document.getElementById('scM').classList.add('act');
document.getElementById('sRD').value='';
document.getElementById('scPreset').value='';
document.getElementById('scCustom').value='';
document.getElementById('scCur').value=ppm.toFixed(1)+' px/m';
document.getElementById('scPpmVal').value=ppm.toFixed(1)+' px/m';
document.getElementById('scRes').style.display='none';
document.getElementById('scMeasured').textContent='Measured: '+pd.toFixed(1)+' pixels';
var s1=scPts[0].snapType||'Point',s2=scPts[1].snapType||'Point';
document.getElementById('scSnapInfo').textContent='P1['+s1+']: '+Math.round(scPts[0].x)+','+Math.round(scPts[0].y)+' \u2192 P2['+s2+']: '+Math.round(scPts[1].x)+','+Math.round(scPts[1].y);
renderSavedPresets();
document.getElementById('sRD').focus();
document.getElementById('cMode').textContent='\uD83D\uDCCF Enter real distance \u2192 Apply';
draw();}}
function clsSc(ok){document.getElementById('scM').classList.remove('act');scMode=false;if(!ok){scPts=[];draw();return;}
var rdRaw=parseFloat(document.getElementById('sRD').value);var unit=document.getElementById('scUnit').value;
if(rdRaw&&rdRaw>0&&scPts.length>=2){
var rd=convertToMeters(rdRaw,unit);
var pixDist=Math.sqrt((scPts[1].x-scPts[0].x)**2+(scPts[1].y-scPts[0].y)**2);
if(pixDist<5){alert('Points too close. Click further apart.');return;}
var oldPpm=ppm;
ppm=pixDist/rd;
localStorage.setItem('hvacSavedPpm',ppm.toFixed(4));
localStorage.setItem('hvacSavedPpmDate',new Date().toISOString());
document.getElementById('scI').textContent=ppm.toFixed(1)+'px/m';
D.forEach(function(d){rcD(d);});
MEAS.forEach(function(m){var dx=m.p2.x-m.p1.x,dy=m.p2.y-m.p1.y;m.d=px2m(Math.sqrt(dx*dx+dy*dy));});
uSt();uSch();draw();
alert('\u2705 SCALE SET!\n\nPoints: P1('+Math.round(scPts[0].x)+','+Math.round(scPts[0].y)+') P2('+Math.round(scPts[1].x)+','+Math.round(scPts[1].y)+')\nPixel distance: '+pixDist.toFixed(1)+' px\nReal distance: '+rdRaw+' '+unit+' = '+rd.toFixed(3)+' m\n\nOLD ppm: '+oldPpm.toFixed(1)+' px/m\nNEW ppm: '+ppm.toFixed(1)+' px/m\n\nVerify: '+pixDist.toFixed(1)+' px / '+ppm.toFixed(1)+' px/m = '+(pixDist/ppm).toFixed(2)+' m\n\nNow use Measure tool on same 2 points - should show '+rd.toFixed(2)+' m');
scPts=[];return;}
if(scPts.length<2){scPts=[];draw();return;}
scPts=[];draw();}
// DUCT CONTINUATION POPUP SYSTEM
let contDuct=null; // the duct whose endpoint triggered the popup
function showDuctCont(duct,screenX,screenY){
contDuct=duct;
const m=document.getElementById('ductContMenu');
const r=cv.getBoundingClientRect();
let x=screenX||r.left+(panX+duct.end.x*zm)*(r.width/cv.width);
let y=screenY||r.top+(panY+duct.end.y*zm)*(r.height/cv.height);
if(x+230>window.innerWidth)x=window.innerWidth-240;
if(y+500>window.innerHeight)y=Math.max(5,window.innerHeight-510);
if(x<0)x=5;if(y<0)y=5;
m.style.left=x+'px';m.style.top=y+'px';m.classList.add('vis');
const sz=dSzStr(duct);
document.getElementById('contMenuTitle').innerHTML='🔧 '+duct.tag+' — '+sz+' ('+duct.type+')';
document.getElementById('cMode').textContent='🔧 Select fitting for '+duct.tag+' ('+sz+')';
}
function hideDuctCont(){document.getElementById('ductContMenu').classList.remove('vis');contDuct=null;}
function ductCont(action){
hideDuctCont();
if(!contDuct)return;
const d=contDuct;
const dx=d.end.x-d.start.x,dy=d.end.y-d.start.y;
const len=Math.sqrt(dx*dx+dy*dy);
const ux=len>0?dx/len:1,uy=len>0?dy/len:0;
const ang=Math.atan2(dy,dx);

if(action==='straight'){
// Continue drawing from endpoint with same size, shape, type
lastDuctEnd={x:d.end.x,y:d.end.y};
lastDuctSize={w:d.width,h:d.height,shape:d.shape,dia:d.dia};
pendD={id:Date.now(),type:d.type,tag:gTag(d.type),start:{x:d.end.x,y:d.end.y},end:{x:d.end.x,y:d.end.y},
cfm:d.cfm,width:d.width,height:d.height,dia:d.dia,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:d.shape,segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:d.shape,dia:d.dia}};
pendEndpoint=pendD;
document.getElementById('cMode').textContent='➡ Click to place duct endpoint ('+d.width+'×'+d.height+')';
draw();return;
}
if(action==='size'){
// Open duct modal to change size, then continue with auto-taper
lastDuctEnd={x:d.end.x,y:d.end.y};
lastDuctSize={w:d.width,h:d.height,shape:d.shape,dia:d.dia};
pendD={id:Date.now(),type:d.type,tag:gTag(d.type),start:{x:d.end.x,y:d.end.y},end:{x:d.end.x,y:d.end.y},
cfm:d.cfm,width:d.width,height:d.height,dia:d.dia,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:d.shape,segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:d.shape,dia:d.dia}};
openM();return;
}
if(action==='bend90L'||action==='bend90R'||action==='bend45L'||action==='bend45R'||action==='bend30L'||action==='bend30R'){
const is90=action.includes('90'),is45=action.includes('45'),is30=action.includes('30');
const isLeft=action.endsWith('L');
const bendDeg=is90?90:is45?45:30;
const bendRad=bendDeg*Math.PI/180;
const bendSign=isLeft?1:-1; // +1=CCW(left), -1=CW(right)
const elbowType=is90?'elbow90':'elbow45';
const elbowR=mm2px(Math.max(d.width,d.height,d.dia||200))*0.6;
const hw=d.shape==='Round'?mm2px(d.dia||200)/2:mm2px(d.height)/2;
svU();
// Calculate elbow EXIT point (must match renderer formula exactly)
const ux2=Math.cos(ang),uy2=Math.sin(ang);
const enx=uy2,eny=-ux2; // perpendicular LEFT of travel (screen coords)
const bendR2=Math.max(hw*1.8,6);
const eCx=d.end.x+enx*bendSign*bendR2;
const eCy=d.end.y+eny*bendSign*bendR2;
const eStartAng=Math.atan2(d.end.y-eCy,d.end.x-eCx);
const eSweep=-bendSign;
const eEndAng=eStartAng+eSweep*bendRad;
const exitRawX=eCx+Math.cos(eEndAng)*bendR2;
const exitRawY=eCy+Math.sin(eEndAng)*bendR2;
const exitX=Math.round(exitRawX*10)/10;
const exitY=Math.round(exitRawY*10)/10;
const exitAng=ang-bendSign*bendRad;
IT.push({id:Date.now(),tp:elbowType,cat:'fit',lb:bendDeg+'° '+(isLeft?'Left':'Right'),
tag:'FT-'+String(iCtr++).padStart(2,'0'),x:d.end.x,y:d.end.y,
w:d.width||300,h:d.height||300,conn:Math.max(d.width,d.height,d.dia||200),
cfm:d.cfm||0,col:COL[d.type]||'#FF5722',_angle:ang,_bendAngle:bendRad,_bendDir:bendSign,_bendDeg:bendDeg,_hw:hw,
_exitX:exitX,_exitY:exitY,_exitAng:exitAng});
// Use exit angle to offset the start point slightly along exit direction
// This ensures the duct starts cleanly from the elbow's outer edge
const exitDirX=Math.cos(exitAng),exitDirY=Math.sin(exitAng);
// Offset by 1px along exit direction to clear the elbow boundary
const cleanExitX=Math.round((exitX+exitDirX*1)*10)/10;
const cleanExitY=Math.round((exitY+exitDirY*1)*10)/10;
lastDuctEnd={x:cleanExitX,y:cleanExitY};
lastDuctSize={w:d.width,h:d.height,shape:d.shape,dia:d.dia};
pendD={id:Date.now()+1,type:d.type,tag:gTag(d.type),start:{x:cleanExitX,y:cleanExitY},end:{x:cleanExitX,y:cleanExitY},
cfm:d.cfm,width:d.width,height:d.height,dia:d.dia,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:d.shape,segment:'Straight',
_connFrom:{w:d.width,h:d.height,shape:d.shape,dia:d.dia},_exitAng:exitAng};
pendEndpoint=pendD;
uSt();uSch();draw();
document.getElementById('cMode').textContent='↱ '+bendDeg+'° '+(isLeft?'Left':'Right')+' bend placed → Click to continue';
return;
}
if(action==='sbend'){
// Insert S-bend: two 45° elbows with offset duct between
const elbowR=mm2px(Math.max(d.width,d.height,d.dia||200))/2;
const offsetDist=elbowR*2;
svU();
// First 45° elbow at endpoint
IT.push({id:Date.now(),tp:'elbow45',cat:'fit',lb:'45° Elbow',
tag:'FT-'+String(iCtr++).padStart(2,'0'),x:d.end.x,y:d.end.y,
w:d.width||300,h:d.height||300,conn:Math.max(d.width,d.height,d.dia||200),
cfm:d.cfm||0,col:COL[d.type]||'#FF5722',_angle:ang});
// Second 45° elbow offset perpendicular
const offAng=ang-Math.PI/4;
const midX=d.end.x+Math.cos(offAng)*offsetDist;
const midY=d.end.y+Math.sin(offAng)*offsetDist;
IT.push({id:Date.now()+1,tp:'elbow45',cat:'fit',lb:'45° Elbow',
tag:'FT-'+String(iCtr++).padStart(2,'0'),x:midX,y:midY,
w:d.width||300,h:d.height||300,conn:Math.max(d.width,d.height,d.dia||200),
cfm:d.cfm||0,col:COL[d.type]||'#FF5722',_angle:offAng});
// Offset duct segment between elbows
const offDuct={id:Date.now()+2,type:d.type,tag:gTag(d.type),start:{x:d.end.x,y:d.end.y},end:{x:midX,y:midY},
cfm:d.cfm,width:d.width,height:d.height,dia:d.dia,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:d.shape,segment:'Offset'};
rcD(offDuct);D.push(offDuct);
// Continue from second elbow point
lastDuctEnd={x:midX,y:midY};
lastDuctSize={w:d.width,h:d.height,shape:d.shape,dia:d.dia};
pendD={id:Date.now()+3,type:d.type,tag:gTag(d.type),start:{x:midX,y:midY},end:{x:midX,y:midY},
cfm:d.cfm,width:d.width,height:d.height,dia:d.dia,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:d.shape,segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:d.shape,dia:d.dia}};
pendEndpoint=pendD;
uSt();uSch();draw();
document.getElementById('cMode').textContent='⇱ S-Bend placed → Click to continue';
return;
}
if(action==='tee'||action==='wye'||action==='cross'){
// Insert junction fitting at endpoint - prompt for branch CFM
const tp=action==='tee'?'tee_rect':action==='wye'?'wye':'tee_rect';
const def=ITEM_DEFS[tp];
const mainCFM=d.cfm||0;
const brCFMstr=prompt('Branch CFM?\n(Main duct: '+(mainCFM||'N/A')+' CFM)\nLeave blank for manual:','');
const brCFM=parseInt(brCFMstr)||0;
const remCFM=mainCFM>0&&brCFM>0?mainCFM-brCFM:mainCFM;
svU();
IT.push({id:Date.now(),tp:tp,cat:def.cat,lb:def.lb+(brCFM?' ['+brCFM+'cfm]':''),
tag:def.px+'-'+String(iCtr++).padStart(2,'0'),x:d.end.x,y:d.end.y,
w:d.width||def.dW,h:d.height||def.dH,conn:Math.max((d.height||200)-50,100),
cfm:brCFM||d.cfm||0,col:def.col,_brH:Math.max((d.height||200)-50,100),_brCFM:brCFM,_remainCFM:remCFM,_ashrae:def.ashrae||''});
// For cross, add second branch marker
if(action==='cross'){
IT.push({id:Date.now()+1,tp:'tee_rect',cat:'ashrae',lb:'Cross Branch 2',
tag:'TEE-'+String(iCtr++).padStart(2,'0'),x:d.end.x,y:d.end.y,
w:d.width||def.dW,h:d.height||def.dH,conn:Math.max(d.height-50,100),
cfm:0,col:def.col,_brH:Math.max(d.height-50,100),_ashrae:'SD5-12'});
}
// Continue main duct straight through
lastDuctEnd={x:d.end.x,y:d.end.y};
lastDuctSize={w:d.width,h:d.height,shape:d.shape,dia:d.dia};
pendD={id:Date.now()+2,type:d.type,tag:gTag(d.type),start:{x:d.end.x,y:d.end.y},end:{x:d.end.x,y:d.end.y},
cfm:remCFM||d.cfm,width:d.width,height:d.height,dia:d.dia,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:d.shape,segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:d.shape,dia:d.dia}};
pendEndpoint=pendD;
uSt();uSch();draw();
document.getElementById('cMode').textContent='⊤ '+def.lb+' placed'+(brCFM?' [Branch:'+brCFM+' → Main:'+remCFM+'CFM]':'')+' → Click to continue';
return;
}
if(action==='reducer'){
// Insert transition/reducer - open size modal
lastDuctEnd={x:d.end.x,y:d.end.y};
lastDuctSize={w:d.width,h:d.height,shape:d.shape,dia:d.dia};
svU();
IT.push({id:Date.now(),tp:'trans',cat:'fit',lb:'Transition',
tag:'FT-'+String(iCtr++).padStart(2,'0'),x:d.end.x,y:d.end.y,
w:d.width,h:d.height,conn:Math.max(d.width,d.height,d.dia||200),
cfm:d.cfm||0,col:COL[d.type]||'#FF5722',_angle:ang});
// Open size change modal for next duct
pendD={id:Date.now()+1,type:d.type,tag:gTag(d.type),start:{x:d.end.x,y:d.end.y},end:{x:d.end.x,y:d.end.y},
cfm:d.cfm,width:d.width,height:d.height,dia:d.dia,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:d.shape,segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:d.shape,dia:d.dia}};
uSt();uSch();
openM();return;
}
if(action==='vcd'||action==='fd'||action==='sd'){
const def=ITEM_DEFS[action];
svU();
// Calculate depth for damper type
var dmpD={'vcd':150,'fd':550,'fsd':550,'sd':300}[action]||150;
IT.push({id:Date.now(),tp:action,cat:'fit',lb:def.lb,
tag:def.px+'-'+String(iCtr++).padStart(2,'0'),x:d.end.x,y:d.end.y,
w:dmpD,h:d.height||def.dH,conn:0,cfm:d.cfm||0,col:COL[d.type]||def.col,
_angle:ang,_parentDuct:d.tag,_depth:dmpD});
// Continue straight after damper
lastDuctEnd={x:d.end.x,y:d.end.y};
lastDuctSize={w:d.width,h:d.height,shape:d.shape,dia:d.dia};
pendD={id:Date.now()+1,type:d.type,tag:gTag(d.type),start:{x:d.end.x,y:d.end.y},end:{x:d.end.x,y:d.end.y},
cfm:d.cfm,width:d.width,height:d.height,dia:d.dia,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:d.shape,segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:d.shape,dia:d.dia}};
pendEndpoint=pendD;
uSt();uSch();draw();
document.getElementById('cMode').textContent=def.lb+' placed → Click to continue';
return;
}
// Lateral = straight tap (same as tee but differently labeled)
if(action==='lateral'){action='tee';}
// TeeL/TeeR — place branch to one side only
if(action==='teeL'||action==='teeR'){
const brSide=(action==='teeL')?1:-1;
const brAng=ang-brSide*Math.PI/2;
const tp='tee_rect';const def=ITEM_DEFS[tp];
const mainCFM2=d.cfm||0;
const brCFM2str=prompt('Branch CFM?\n(Main duct: '+(mainCFM2||'N/A')+' CFM)\nLeave blank for manual:','');
const brCFM2=parseInt(brCFM2str)||0;
const remCFM2=mainCFM2>0&&brCFM2>0?mainCFM2-brCFM2:mainCFM2;
svU();
IT.push({id:Date.now(),tp:tp,cat:def.cat,lb:(action==='teeL'?'Tee Left':'Tee Right')+' SD5-12'+(brCFM2?' ['+brCFM2+'cfm]':''),
tag:def.px+'-'+String(iCtr++).padStart(2,'0'),x:d.end.x,y:d.end.y,
w:d.width||def.dW,h:d.height||def.dH,conn:Math.max((d.height||200)-50,100),
cfm:brCFM2||d.cfm||0,col:def.col,_brH:Math.max((d.height||200)-50,100),_brCFM:brCFM2,_remainCFM:remCFM2,_ashrae:'SD5-12',_angle:ang,_brDir:brSide});
lastDuctEnd={x:d.end.x,y:d.end.y};
lastDuctSize={w:d.width,h:d.height,shape:d.shape,dia:d.dia};
pendD={id:Date.now()+2,type:d.type,tag:gTag(d.type),start:{x:d.end.x,y:d.end.y},end:{x:d.end.x,y:d.end.y},
cfm:remCFM2||d.cfm,width:d.width,height:d.height,dia:d.dia,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:d.shape,segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:d.shape,dia:d.dia}};
pendEndpoint=pendD;uSt();uSch();draw();
document.getElementById('cMode').textContent='⊤ '+(action==='teeL'?'Left':'Right')+' Tee placed'+(brCFM2?' [Br:'+brCFM2+' → Main:'+remCFM2+'CFM]':'')+' → Click to continue';
return;
}
// Wye Symmetric (Trouser piece)
if(action==='wyeSymm'){
const def=ITEM_DEFS['wye'];
svU();
IT.push({id:Date.now(),tp:'wye',cat:def.cat,lb:'Symmetric Wye (Trouser)',
tag:'WYE-'+String(iCtr++).padStart(2,'0'),x:d.end.x,y:d.end.y,
w:d.width||def.dW,h:d.height||def.dH,conn:Math.max(d.height-50,100),
cfm:d.cfm||0,col:def.col,_brH:Math.max(d.height-50,100),_ashrae:'SD5-18',_symmetric:true});
uSt();uSch();draw();
document.getElementById('cMode').textContent='⑃ Symmetric Wye placed';return;
}
// Reducing Tee
if(action==='reducingTee'){
const def=ITEM_DEFS['tee_rect'];
const brH=Math.max(d.height-50,100);
svU();
IT.push({id:Date.now(),tp:'tee_rect',cat:def.cat,lb:'Reducing Tee',
tag:'RTT-'+String(iCtr++).padStart(2,'0'),x:d.end.x,y:d.end.y,
w:d.width||def.dW,h:d.height||def.dH,conn:brH,
cfm:d.cfm||0,col:def.col,_brH:brH,_ashrae:'SD5-12',_reducing:true});
// Continue with reduced size → open modal
lastDuctEnd={x:d.end.x,y:d.end.y};
lastDuctSize={w:d.width,h:d.height,shape:d.shape,dia:d.dia};
pendD={id:Date.now()+1,type:d.type,tag:gTag(d.type),start:{x:d.end.x,y:d.end.y},end:{x:d.end.x,y:d.end.y},
cfm:d.cfm,width:d.width,height:d.height,dia:d.dia,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:d.shape,segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:d.shape,dia:d.dia}};
uSt();uSch();openM();return;
}
// Eccentric Reducer
if(action==='eccReducer'){
svU();
IT.push({id:Date.now(),tp:'trans',cat:'fit',lb:'Eccentric Reducer',
tag:'ER-'+String(iCtr++).padStart(2,'0'),x:d.end.x,y:d.end.y,
w:d.width,h:d.height,conn:Math.max(d.width,d.height,d.dia||200),
cfm:d.cfm||0,col:COL[d.type]||'#FF5722',_angle:ang,_eccentric:true});
lastDuctEnd={x:d.end.x,y:d.end.y};
lastDuctSize={w:d.width,h:d.height,shape:d.shape,dia:d.dia};
pendD={id:Date.now()+1,type:d.type,tag:gTag(d.type),start:{x:d.end.x,y:d.end.y},end:{x:d.end.x,y:d.end.y},
cfm:d.cfm,width:d.width,height:d.height,dia:d.dia,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:d.shape,segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:d.shape,dia:d.dia}};
uSt();uSch();openM();return;
}
// Rect to Round Transition
if(action==='rectToRnd'){
const rDia=parseInt(prompt('Round diameter (mm)?\nEquivalent: Ø'+Math.round(Math.sqrt(d.width*d.height*4/Math.PI))+'\n(From '+d.width+'×'+d.height+')',Math.round(Math.sqrt(d.width*d.height*4/Math.PI))))||Math.round(Math.sqrt(d.width*d.height*4/Math.PI));
const tLen=parseInt(prompt('Transition length (mm)?','400'))||400;
const tPx=mm2px(tLen);const dirUx=Math.cos(ang),dirUy=Math.sin(ang);
svU();
IT.push({id:Date.now(),tp:'trans',cat:'fit',lb:'SD4-1 Rect→Ø'+rDia,
tag:'R2R-'+String(iCtr++).padStart(2,'0'),
x:d.end.x+dirUx*tPx/2,y:d.end.y+dirUy*tPx/2,
w:tLen,h:Math.max(d.height,rDia),conn:rDia,
cfm:d.cfm||0,col:COL[d.type]||'#FF5722',
_taper:true,_angle:ang,_len:tPx,
_oldW:d.width,_oldH:d.height,_oldDia:d.dia||200,_prevShape:'Rectangular',
_newW:rDia,_newH:rDia,_newDia:rDia,_newShape:'Round',_eccentric:false,_ashrae:'SD4-1'});
const exX=d.end.x+dirUx*tPx,exY=d.end.y+dirUy*tPx;
lastDuctEnd={x:exX,y:exY};
lastDuctSize={w:rDia,h:rDia,shape:'Round',dia:rDia};
pendD={id:Date.now()+1,type:d.type,tag:gTag(d.type),start:{x:exX,y:exY},end:{x:exX,y:exY},
cfm:d.cfm,width:rDia,height:rDia,dia:rDia,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:'Round',segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:'Rectangular',dia:d.dia}};
pendEndpoint=pendD;uSt();uSch();draw();return;
}if(action==='rndToRect'){
const nW=parseInt(prompt('New rect Width (mm)?\n(From Ø'+(d.dia||200)+')',d.dia||300))||(d.dia||300);
const nH=parseInt(prompt('New rect Height (mm)?',Math.round(nW*0.67)))||Math.round(nW*0.67);
const tLen2=parseInt(prompt('Transition length (mm)?','400'))||400;
const tPx2=mm2px(tLen2);const dirUx2=Math.cos(ang),dirUy2=Math.sin(ang);
svU();
IT.push({id:Date.now(),tp:'trans',cat:'fit',lb:'SD4-6 Ø'+(d.dia||200)+'→'+nW+'×'+nH,
tag:'RD2R-'+String(iCtr++).padStart(2,'0'),
x:d.end.x+dirUx2*tPx2/2,y:d.end.y+dirUy2*tPx2/2,
w:tLen2,h:Math.max(d.dia||200,nH),conn:nW,
cfm:d.cfm||0,col:COL[d.type]||'#FF5722',
_taper:true,_angle:ang,_len:tPx2,
_oldW:d.dia||200,_oldH:d.dia||200,_oldDia:d.dia||200,_prevShape:'Round',
_newW:nW,_newH:nH,_newDia:Math.round(Math.sqrt(nW*nH*4/Math.PI)),_newShape:'Rectangular',_eccentric:false,_ashrae:'SD4-6'});
const exX2=d.end.x+dirUx2*tPx2,exY2=d.end.y+dirUy2*tPx2;
lastDuctEnd={x:exX2,y:exY2};
lastDuctSize={w:nW,h:nH,shape:'Rectangular',dia:0};
pendD={id:Date.now()+1,type:d.type,tag:gTag(d.type),start:{x:exX2,y:exY2},end:{x:exX2,y:exY2},
cfm:d.cfm,width:nW,height:nH,dia:0,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:'Rectangular',segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:d.shape,dia:d.dia}};
pendEndpoint=pendD;uSt();uSch();draw();return;
}if(action==='rectToOval'){
const oW=parseInt(prompt('Oval major axis (mm)?\n(From '+d.width+'×'+d.height+')',d.width))||d.width;
const oH=parseInt(prompt('Oval minor axis (mm)?',d.height))||d.height;
const tLen3=parseInt(prompt('Transition length (mm)?','350'))||350;
const tPx3=mm2px(tLen3);const dirUx3=Math.cos(ang),dirUy3=Math.sin(ang);
svU();
IT.push({id:Date.now(),tp:'trans',cat:'fit',lb:'SD4-3 Rect→Oval '+oW+'×'+oH,
tag:'R2O-'+String(iCtr++).padStart(2,'0'),
x:d.end.x+dirUx3*tPx3/2,y:d.end.y+dirUy3*tPx3/2,
w:tLen3,h:Math.max(d.height,oH),conn:oW,
cfm:d.cfm||0,col:COL[d.type]||'#FF5722',
_taper:true,_angle:ang,_len:tPx3,
_oldW:d.width,_oldH:d.height,_oldDia:0,_prevShape:'Rectangular',
_newW:oW,_newH:oH,_newDia:0,_newShape:'Oval',_eccentric:false,_ashrae:'SD4-3'});
const exX3=d.end.x+dirUx3*tPx3,exY3=d.end.y+dirUy3*tPx3;
lastDuctEnd={x:exX3,y:exY3};lastDuctSize={w:oW,h:oH,shape:'Rectangular',dia:0};
pendD={id:Date.now()+1,type:d.type,tag:gTag(d.type),start:{x:exX3,y:exY3},end:{x:exX3,y:exY3},
cfm:d.cfm,width:oW,height:oH,dia:0,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:'Rectangular',segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:'Rectangular'}};
pendEndpoint=pendD;uSt();uSch();draw();return;
}if(action==='ovalToRnd'){
const oDia2=parseInt(prompt('Round diameter (mm)?\n(From Oval '+d.width+'×'+d.height+')',Math.round(Math.sqrt(d.width*d.height*4/Math.PI))))||Math.round(Math.sqrt(d.width*d.height*4/Math.PI));
const tLen4=parseInt(prompt('Transition length (mm)?','350'))||350;
const tPx4=mm2px(tLen4);const dirUx4=Math.cos(ang),dirUy4=Math.sin(ang);
svU();
IT.push({id:Date.now(),tp:'trans',cat:'fit',lb:'SD4-5 Oval→Ø'+oDia2,
tag:'O2R-'+String(iCtr++).padStart(2,'0'),
x:d.end.x+dirUx4*tPx4/2,y:d.end.y+dirUy4*tPx4/2,
w:tLen4,h:Math.max(d.height,oDia2),conn:oDia2,
cfm:d.cfm||0,col:COL[d.type]||'#FF5722',
_taper:true,_angle:ang,_len:tPx4,
_oldW:d.width,_oldH:d.height,_oldDia:0,_prevShape:'Oval',
_newW:oDia2,_newH:oDia2,_newDia:oDia2,_newShape:'Round',_eccentric:false,_ashrae:'SD4-5'});
const exX4=d.end.x+dirUx4*tPx4,exY4=d.end.y+dirUy4*tPx4;
lastDuctEnd={x:exX4,y:exY4};lastDuctSize={w:oDia2,h:oDia2,shape:'Round',dia:oDia2};
pendD={id:Date.now()+1,type:d.type,tag:gTag(d.type),start:{x:exX4,y:exY4},end:{x:exX4,y:exY4},
cfm:d.cfm,width:oDia2,height:oDia2,dia:oDia2,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:'Round',segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:'Rectangular'}};
pendEndpoint=pendD;uSt();uSch();draw();return;
}if(action==='ovalToRect'){
const nW2=parseInt(prompt('New rect Width (mm)?\n(From Oval '+d.width+'×'+d.height+')',d.width))||d.width;
const nH2=parseInt(prompt('New rect Height (mm)?',d.height))||d.height;
const tLen5=parseInt(prompt('Transition length (mm)?','350'))||350;
const tPx5=mm2px(tLen5);const dirUx5=Math.cos(ang),dirUy5=Math.sin(ang);
svU();
IT.push({id:Date.now(),tp:'trans',cat:'fit',lb:'SD4-4 Oval→'+nW2+'×'+nH2,
tag:'O2RC-'+String(iCtr++).padStart(2,'0'),
x:d.end.x+dirUx5*tPx5/2,y:d.end.y+dirUy5*tPx5/2,
w:tLen5,h:Math.max(d.height,nH2),conn:nW2,
cfm:d.cfm||0,col:COL[d.type]||'#FF5722',
_taper:true,_angle:ang,_len:tPx5,
_oldW:d.width,_oldH:d.height,_oldDia:0,_prevShape:'Oval',
_newW:nW2,_newH:nH2,_newDia:0,_newShape:'Rectangular',_eccentric:false,_ashrae:'SD4-4'});
const exX5=d.end.x+dirUx5*tPx5,exY5=d.end.y+dirUy5*tPx5;
lastDuctEnd={x:exX5,y:exY5};lastDuctSize={w:nW2,h:nH2,shape:'Rectangular',dia:0};
pendD={id:Date.now()+1,type:d.type,tag:gTag(d.type),start:{x:exX5,y:exY5},end:{x:exX5,y:exY5},
cfm:d.cfm,width:nW2,height:nH2,dia:0,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:'Rectangular',segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:'Rectangular'}};
pendEndpoint=pendD;uSt();uSch();draw();return;
}if(action==='rndToOval'){
const oW3=parseInt(prompt('Oval major axis (mm)?\n(From Ø'+(d.dia||200)+')',d.dia||200*1.5))||Math.round((d.dia||200)*1.5);
const oH3=parseInt(prompt('Oval minor axis (mm)?',d.dia||200))||(d.dia||200);
const tLen6=parseInt(prompt('Transition length (mm)?','350'))||350;
const tPx6=mm2px(tLen6);const dirUx6=Math.cos(ang),dirUy6=Math.sin(ang);
svU();
IT.push({id:Date.now(),tp:'trans',cat:'fit',lb:'SD4-2 Ø'+(d.dia||200)+'→Oval '+oW3+'×'+oH3,
tag:'R2O-'+String(iCtr++).padStart(2,'0'),
x:d.end.x+dirUx6*tPx6/2,y:d.end.y+dirUy6*tPx6/2,
w:tLen6,h:Math.max(d.dia||200,oH3),conn:oW3,
cfm:d.cfm||0,col:COL[d.type]||'#FF5722',
_taper:true,_angle:ang,_len:tPx6,
_oldW:d.dia||200,_oldH:d.dia||200,_oldDia:d.dia||200,_prevShape:'Round',
_newW:oW3,_newH:oH3,_newDia:0,_newShape:'Oval',_eccentric:false,_ashrae:'SD4-2'});
const exX6=d.end.x+dirUx6*tPx6,exY6=d.end.y+dirUy6*tPx6;
lastDuctEnd={x:exX6,y:exY6};lastDuctSize={w:oW3,h:oH3,shape:'Rectangular',dia:0};
pendD={id:Date.now()+1,type:d.type,tag:gTag(d.type),start:{x:exX6,y:exY6},end:{x:exX6,y:exY6},
cfm:d.cfm,width:oW3,height:oH3,dia:0,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:'Rectangular',segment:'Straight',_connFrom:{w:d.dia||200,h:d.dia||200,shape:'Round'}};
pendEndpoint=pendD;uSt();uSch();draw();return;
}
// Plenum Boot
if(action==='plenumBoot'){
svU();
IT.push({id:Date.now(),tp:'trans',cat:'fit',lb:'Plenum Boot',
tag:'PB-'+String(iCtr++).padStart(2,'0'),x:d.end.x+ux*mm2px(100),y:d.end.y+uy*mm2px(100),
w:d.width*1.5||600,h:d.height*1.5||400,conn:Math.max(d.width,d.height),
cfm:d.cfm||0,col:'#795548',_angle:ang,_plenum:true});
uSt();uSch();draw();
document.getElementById('cMode').textContent='⊏ Plenum Boot placed';return;
}
// Backdraft Damper
if(action==='backdraft'){
const def=ITEM_DEFS['vcd'];
svU();
IT.push({id:Date.now(),tp:'vcd',cat:'fit',lb:'Backdraft Damper',
tag:'BD-'+String(iCtr++).padStart(2,'0'),x:d.end.x,y:d.end.y,
w:d.width||def.dW,h:d.height||def.dH,conn:0,cfm:d.cfm||0,col:'#795548'});
lastDuctEnd={x:d.end.x,y:d.end.y};
lastDuctSize={w:d.width,h:d.height,shape:d.shape,dia:d.dia};
pendD={id:Date.now()+1,type:d.type,tag:gTag(d.type),start:{x:d.end.x,y:d.end.y},end:{x:d.end.x,y:d.end.y},
cfm:d.cfm,width:d.width,height:d.height,dia:d.dia,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:d.shape,segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:d.shape,dia:d.dia}};
pendEndpoint=pendD;uSt();uSch();draw();
document.getElementById('cMode').textContent='🔄 Backdraft Damper placed → Click to continue';return;
}
// === VAV INLINE: Taper(reduce) → VAV → Taper(expand) → Continue duct ===
if(action==='vavInline'){
const isNonRect=(d.shape==='Round'||d.shape==='Oval');
const db=isNonRect?null:VAV_RECT;
if(!db){alert('Inline VAV is for rectangular ducts only.');return;}
// Find best matching VAV model for this duct
let bestVav=null,bestScore=9999;
db.forEach(v=>{
const maxCfm=v.cfmMax;
if(d.cfm>0&&d.cfm<=maxCfm){const sc=Math.abs(d.cfm-v.cfmMax*0.7);if(sc<bestScore){bestScore=sc;bestVav=v;}}
else if(!bestVav){bestVav=v;}
});
// Open VAV selection dialog
const vavModel=prompt('Select VAV Model for inline placement:\n\n'+
db.map(v=>v.model+' ('+v.cfmMin+'-'+v.cfmMax+' CFM, IN:'+v.X+'\u00D7'+v.Y+', OUT:'+v.W+'\u00D7'+v.H+')').join('\n')+
'\n\nCurrent duct: '+d.width+'\u00D7'+d.height+(d.cfm?' @ '+d.cfm+' CFM':'')+
'\n\nEnter model name:',bestVav?bestVav.model:'VAV-PID-200');
if(!vavModel)return;
const vav=db.find(v=>v.model===vavModel);
if(!vav){alert('Model not found');return;}
const vavCfm=parseInt(prompt('CFM for this VAV?\n(Range: '+vav.cfmMin+'-'+vav.cfmMax+')',d.cfm||vav.cfmMin))||0;
svU();
const col=COL[d.type]||'#6A1B9A';
const tpLen=mm2px(300); // taper length in pixels
const vavLen=mm2px(vav.L); // VAV body length in pixels
// 1. Inlet Taper: duct size → VAV inlet size
const tp1X=d.end.x+ux*tpLen/2;
const tp1Y=d.end.y+uy*tpLen/2;
IT.push({id:Date.now(),tp:'trans',cat:'fit',lb:'Taper In',
tag:'TP-'+String(iCtr++).padStart(2,'0'),x:tp1X,y:tp1Y,
w:Math.max(d.width,vav.X),h:Math.max(d.height,vav.Y),conn:0,cfm:vavCfm,col:col,
_taper:true,_oldW:d.width,_oldH:d.height,_newW:vav.X,_newH:vav.Y,
_prevShape:'Rectangular',_newShape:'Rectangular',_angle:ang,_len:tpLen});
// 2. VAV Box at inlet taper end
const vavX=d.end.x+ux*(tpLen+vavLen/2);
const vavY=d.end.y+uy*(tpLen+vavLen/2);
IT.push({id:Date.now()+1,tp:'vav_rect',cat:'vav',lb:vav.model+' Rect',
tag:'VAV-'+String(iCtr++).padStart(2,'0'),x:vavX,y:vavY,
w:vav.L,h:Math.max(vav.H,vav.Y),conn:vav.X,cfm:vavCfm,col:col,
_vav:vav,_isOval:false,_inW:vav.X,_inH:vav.Y,_outW:vav.W,_outH:vav.H,_L:vav.L,_parentDuct:d.tag});
// 3. Outlet Taper: VAV outlet → continue duct size
const tp2X=d.end.x+ux*(tpLen+vavLen+tpLen/2);
const tp2Y=d.end.y+uy*(tpLen+vavLen+tpLen/2);
IT.push({id:Date.now()+2,tp:'trans',cat:'fit',lb:'Taper Out',
tag:'TP-'+String(iCtr++).padStart(2,'0'),x:tp2X,y:tp2Y,
w:Math.max(d.width,vav.W),h:Math.max(d.height,vav.H),conn:0,cfm:vavCfm,col:col,
_taper:true,_oldW:vav.W,_oldH:vav.H,_newW:d.width,_newH:d.height,
_prevShape:'Rectangular',_newShape:'Rectangular',_angle:ang,_len:tpLen});
// 4. Continue duct from after outlet taper
const contX=d.end.x+ux*(tpLen*2+vavLen);
const contY=d.end.y+uy*(tpLen*2+vavLen);
lastDuctEnd={x:contX,y:contY};
lastDuctSize={w:d.width,h:d.height,shape:d.shape,dia:d.dia};
pendD={id:Date.now()+3,type:d.type,tag:gTag(d.type),start:{x:contX,y:contY},end:{x:contX,y:contY},
cfm:vavCfm>0?(d.cfm-vavCfm):d.cfm,width:d.width,height:d.height,dia:d.dia,connSize:0,
material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:d.shape,segment:'Straight',
_connFrom:{w:d.width,h:d.height,shape:d.shape,dia:d.dia}};
pendEndpoint=pendD;uSt();uSch();draw();
document.getElementById('cMode').textContent='\u2699 VAV '+vav.model+' inline placed (Taper\u2192VAV\u2192Taper) \u2192 Click to continue';
return;
}
// === VAV ON BRANCH: at branch endpoint → Taper → VAV ===
if(action==='vavBranch'){
const db=VAV_RECT;
let bestVav=null,bestScore=9999;
db.forEach(v=>{
if(d.cfm>0&&d.cfm<=v.cfmMax){const sc=Math.abs(d.cfm-v.cfmMax*0.7);if(sc<bestScore){bestScore=sc;bestVav=v;}}
else if(!bestVav){bestVav=v;}
});
const vavModel=prompt('Select VAV for branch placement:\n\n'+
db.map(v=>v.model+' ('+v.cfmMin+'-'+v.cfmMax+' CFM)').join('\n')+
'\n\nBranch duct: '+d.width+'\u00D7'+d.height+(d.cfm?' @ '+d.cfm+' CFM':'')+
'\n\nEnter model:',bestVav?bestVav.model:'VAV-PID-150');
if(!vavModel)return;
const vav=db.find(v=>v.model===vavModel);
if(!vav){alert('Model not found');return;}
const vavCfm=parseInt(prompt('CFM for branch VAV?',d.cfm||vav.cfmMin))||0;
svU();
const col=COL[d.type]||'#6A1B9A';
const tpLen=mm2px(250);
const vavLen=mm2px(vav.L);
// 1. Taper from branch duct to VAV inlet
const tp1X=d.end.x+ux*tpLen/2;
const tp1Y=d.end.y+uy*tpLen/2;
IT.push({id:Date.now(),tp:'trans',cat:'fit',lb:'Branch Taper',
tag:'TP-'+String(iCtr++).padStart(2,'0'),x:tp1X,y:tp1Y,
w:Math.max(d.width,vav.X),h:Math.max(d.height,vav.Y),conn:0,cfm:vavCfm,col:col,
_taper:true,_oldW:d.width,_oldH:d.height,_newW:vav.X,_newH:vav.Y,
_prevShape:'Rectangular',_newShape:'Rectangular',_angle:ang,_len:tpLen});
// 2. VAV Box
const vavX=d.end.x+ux*(tpLen+vavLen/2);
const vavY=d.end.y+uy*(tpLen+vavLen/2);
IT.push({id:Date.now()+1,tp:'vav_rect',cat:'vav',lb:vav.model+' Rect',
tag:'VAV-'+String(iCtr++).padStart(2,'0'),x:vavX,y:vavY,
w:vav.L,h:Math.max(vav.H,vav.Y),conn:vav.X,cfm:vavCfm,col:col,
_vav:vav,_isOval:false,_inW:vav.X,_inH:vav.Y,_outW:vav.W,_outH:vav.H,_L:vav.L,_parentDuct:d.tag});
// After VAV: leave endpoint ready for terminal/flex connection
const endX=d.end.x+ux*(tpLen+vavLen);
const endY=d.end.y+uy*(tpLen+vavLen);
lastDuctEnd={x:endX,y:endY};
lastDuctSize={w:vav.W,h:vav.H,shape:'Rectangular',dia:0};
pendD={id:Date.now()+2,type:d.type,tag:gTag(d.type),start:{x:endX,y:endY},end:{x:endX,y:endY},
cfm:vavCfm,width:vav.W,height:vav.H,dia:0,connSize:0,
material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:'Rectangular',segment:'Straight',
_connFrom:{w:vav.W,h:vav.H,shape:'Rectangular',dia:0}};
pendEndpoint=pendD;uSt();uSch();draw();
document.getElementById('cMode').textContent='\u2699 Branch VAV '+vav.model+' placed \u2192 Click to continue to terminal/diffuser';
return;
}
// === REDUCER / TRANSITION ===
if(action==='reducer'||action==='eccReducer'){
const newW=parseInt(prompt('New duct width (mm)?\nCurrent: '+d.width+'\u00D7'+d.height,Math.round(d.width*0.75)))||d.width;
const newH=parseInt(prompt('New duct height (mm)?',Math.round(d.height*0.75)))||d.height;
const tpLen2=parseInt(prompt('Transition length (mm)?','300'))||300;
svU();
const col=COL[d.type]||'#FF5722';
const tpPx=mm2px(tpLen2);
const tp1X=d.end.x+ux*tpPx/2;
const tp1Y=d.end.y+uy*tpPx/2;
IT.push({id:Date.now(),tp:'trans',cat:'fit',lb:action==='eccReducer'?'Ecc Reducer':'Reducer',
tag:'TP-'+String(iCtr++).padStart(2,'0'),x:tp1X,y:tp1Y,
w:Math.max(d.width,newW),h:Math.max(d.height,newH),conn:0,cfm:d.cfm||0,col:col,
_taper:true,_oldW:d.width,_oldH:d.height,_newW:newW,_newH:newH,
_prevShape:'Rectangular',_newShape:'Rectangular',_angle:ang,_len:tpPx,
_eccentric:action==='eccReducer'});
// Continue with new size
const contX=d.end.x+ux*tpPx;
const contY=d.end.y+uy*tpPx;
lastDuctEnd={x:contX,y:contY};
lastDuctSize={w:newW,h:newH,shape:d.shape,dia:d.dia};
pendD={id:Date.now()+1,type:d.type,tag:gTag(d.type),start:{x:contX,y:contY},end:{x:contX,y:contY},
cfm:d.cfm,width:newW,height:newH,dia:d.dia,connSize:0,
material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:d.shape,segment:'Straight',
_connFrom:{w:newW,h:newH,shape:d.shape,dia:d.dia}};
pendEndpoint=pendD;uSt();uSch();draw();
document.getElementById('cMode').textContent='\u2937 Reducer '+d.width+'\u00D7'+d.height+' \u2192 '+newW+'\u00D7'+newH+' \u2192 Click to continue';
return;
}
// === RECT TO ROUND TRANSITION ===
if(action==='rectToRnd'){
const newDia=parseInt(prompt('Round duct diameter (mm)?\nCurrent rect: '+d.width+'\u00D7'+d.height,
Math.round(Math.sqrt(d.width*d.height*4/Math.PI)/25)*25))||300;
const tpLen3=parseInt(prompt('Transition length (mm)?','400'))||400;
svU();
const col=COL[d.type]||'#FF5722';
const tpPx=mm2px(tpLen3);
const tp1X=d.end.x+ux*tpPx/2;
const tp1Y=d.end.y+uy*tpPx/2;
IT.push({id:Date.now(),tp:'trans',cat:'fit',lb:'Rect\u2192Round',
tag:'TP-'+String(iCtr++).padStart(2,'0'),x:tp1X,y:tp1Y,
w:Math.max(d.width,newDia),h:Math.max(d.height,newDia),conn:0,cfm:d.cfm||0,col:col,
_taper:true,_oldW:d.width,_oldH:d.height,_newW:newDia,_newH:newDia,_newDia:newDia,
_prevShape:'Rectangular',_newShape:'Round',_angle:ang,_len:tpPx});
const contX=d.end.x+ux*tpPx;
const contY=d.end.y+uy*tpPx;
lastDuctEnd={x:contX,y:contY};
lastDuctSize={w:newDia,h:newDia,shape:'Round',dia:newDia};
pendD={id:Date.now()+1,type:d.type,tag:gTag(d.type),start:{x:contX,y:contY},end:{x:contX,y:contY},
cfm:d.cfm,width:newDia,height:newDia,dia:newDia,connSize:0,
material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:'Round',segment:'Straight',
_connFrom:{w:newDia,h:newDia,shape:'Round',dia:newDia}};
pendEndpoint=pendD;uSt();uSch();draw();
document.getElementById('cMode').textContent='\u25CE Transition '+d.width+'\u00D7'+d.height+' \u2192 \u00D8'+newDia+' \u2192 Click to continue';
return;
}
// Flex Duct (Round or Rect)
if(action==='flexRnd'||action==='flexRect'){
const tp=action==='flexRnd'?'flex_rnd':'flex_rect';const def=ITEM_DEFS[tp];
svU();
IT.push({id:Date.now(),tp:tp,cat:'flex',lb:def.lb,
tag:def.px+'-'+String(iCtr++).padStart(2,'0'),x:d.end.x+ux*mm2px(200),y:d.end.y+uy*mm2px(200),
w:d.width||def.dW,h:d.height||def.dH,conn:Math.max(d.width,d.height,d.dia||200),cfm:d.cfm||0,col:def.col});
lastDuctEnd={x:d.end.x+ux*mm2px(400),y:d.end.y+uy*mm2px(400)};
lastDuctSize={w:d.width,h:d.height,shape:d.shape,dia:d.dia};
pendD={id:Date.now()+1,type:d.type,tag:gTag(d.type),start:{x:lastDuctEnd.x,y:lastDuctEnd.y},end:{x:lastDuctEnd.x,y:lastDuctEnd.y},
cfm:d.cfm,width:d.width,height:d.height,dia:d.dia,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:d.shape,segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:d.shape,dia:d.dia}};
pendEndpoint=pendD;uSt();uSch();draw();
document.getElementById('cMode').textContent='〰 Flex placed → Click to continue';return;
}
// Side Takeoff / Top Takeoff
if(action==='takeoff'||action==='topTakeoff'){
const tp='tap_str';const def=ITEM_DEFS[tp]||ITEM_DEFS['tee_rect'];
svU();
IT.push({id:Date.now(),tp:tp,cat:def.cat||'ashrae',lb:action==='topTakeoff'?'Top Takeoff':'Side Takeoff',
tag:'TO-'+String(iCtr++).padStart(2,'0'),x:d.end.x,y:d.end.y,
w:d.width||def.dW,h:d.height||def.dH,conn:Math.max(d.height-50,100),
cfm:d.cfm||0,col:def.col||'#BF360C',_brH:Math.max(d.height-50,100),_ashrae:def.ashrae||'SD5-1',_topTakeoff:action==='topTakeoff'});
lastDuctEnd={x:d.end.x,y:d.end.y};
lastDuctSize={w:d.width,h:d.height,shape:d.shape,dia:d.dia};
pendD={id:Date.now()+2,type:d.type,tag:gTag(d.type),start:{x:d.end.x,y:d.end.y},end:{x:d.end.x,y:d.end.y},
cfm:d.cfm,width:d.width,height:d.height,dia:d.dia,connSize:0,material:d.material,insulation:d.insulation,insulPos:d.insulPos,shape:d.shape,segment:'Straight',_connFrom:{w:d.width,h:d.height,shape:d.shape,dia:d.dia}};
pendEndpoint=pendD;uSt();uSch();draw();
document.getElementById('cMode').textContent='⊥ Takeoff placed → Click to continue main';return;
}
if(action==='endcap'){
svU();
IT.push({id:Date.now(),tp:'trans',cat:'fit',lb:'End Cap',
tag:'EC-'+String(iCtr++).padStart(2,'0'),x:d.end.x+ux*mm2px(50),y:d.end.y+uy*mm2px(50),
w:d.width||200,h:d.height||200,conn:0,cfm:0,col:'#795548'});
uSt();uSch();draw();
document.getElementById('cMode').textContent='⊡ End Cap placed';
return;
}
}
// ===== CONNECTOR SYSTEM =====
// Find nearest connector point from any element (duct endpoints, fittings, equipment)
function findNearestConnector(px,py,maxDist){
maxDist=maxDist||25;
let best=null,bestDist=maxDist;
// Duct endpoints
D.forEach(d=>{
[{x:d.start.x,y:d.start.y,src:d,end:'start'},{x:d.end.x,y:d.end.y,src:d,end:'end'}].forEach(ep=>{
const dist=Math.sqrt((px-ep.x)**2+(py-ep.y)**2);
if(dist<bestDist){bestDist=dist;best={x:ep.x,y:ep.y,type:'duct',src:d,end:ep.end,
w:d.width,h:d.height,dia:d.dia,shape:d.shape,sysType:d.type,cfm:d.cfm||0};}
});
});
// Item connectors (fittings, equipment, dampers, VAV)
IT.forEach(it=>{
const dist=Math.sqrt((px-it.x)**2+(py-it.y)**2);
if(dist<bestDist){
let cx2=it.x,cy2=it.y,cw=it.w||300,ch=it.h||200,cShape='Rectangular',cDia=200;
// Elbow exit point
if((it.tp==='elbow90'||it.tp==='elbow45')&&it._exitX!==undefined){
cx2=it._exitX;cy2=it._exitY;
}
// Branch fitting exit
if(it.cat==='ashrae'||it.tp.startsWith('tap_')||it.tp.startsWith('tee_')){
const nearD2=fDA(it.x,it.y);
if(nearD2){
const ddx=nearD2.end.x-nearD2.start.x,ddy=nearD2.end.y-nearD2.start.y;
const dLen=Math.sqrt(ddx*ddx+ddy*ddy);
if(dLen>1){
const bnx=-ddy/dLen,bny=ddx/dLen;
const brExt=mm2px(it._brH||it.conn||150);
cx2=it.x+bnx*brExt;cy2=it.y+bny*brExt;
}
cw=it.conn||150;ch=it._brH||it.conn||150;
}
}
if(it.conn>0){cDia=it.conn;cShape='Round';}
const nearD=fDA(it.x,it.y);
bestDist=dist;
best={x:cx2,y:cy2,type:'item',src:it,
w:cw,h:ch,dia:cDia,shape:cShape,
sysType:nearD?nearD.type:'Supply',cfm:it.cfm||it._brCFM||0};
}
});
return best;
}

// Smart Start Duct - prompt-based with auto-taper
function smartStartDuct(conn){
if(!conn)return;
const origW=conn.w||300,origH=conn.h||200,origDia=conn.dia||200,origShape=conn.shape||'Rectangular';
const origSz=origShape==='Round'?('\u00D8'+origDia):(origW+'\u00D7'+origH);
const sysType=conn.sysType||'Supply';
const cfm=conn.cfm||0;

// Ask user if they want same size or change
const choice=prompt('START DUCT FROM CONNECTOR\n'+
'━━━━━━━━━━━━━━━━━━━━━\n'+
'Current: '+origSz+' ('+sysType+')'+'\n'+
'CFM: '+(cfm||'N/A')+'\n'+
'━━━━━━━━━━━━━━━━━━━━━\n\n'+
'Enter new size to add taper, or leave blank for same size:\n'+
'  Rectangular: W×H (e.g. 300x200)\n'+
'  Round: Ø+diameter (e.g. Ø250)\n'+
'  Blank = Same size','');

if(choice===null)return; // Cancelled

let newW=origW,newH=origH,newDia=origDia,newShape=origShape;
let needsTaper=false;

if(choice.trim()!==''){
const input=choice.trim();
if(input.startsWith('Ø')||input.startsWith('ø')||input.startsWith('O')||input.startsWith('o')||input.startsWith('D')||input.startsWith('d')){
// Round: Ø250 or D250
const d=parseInt(input.replace(/[ØøOoDd]/g,''));
if(d>0){newDia=d;newShape='Round';needsTaper=true;}
}else if(input.includes('x')||input.includes('X')||input.includes('×')){
// Rectangular: 300x200 or 300×200
const parts=input.split(/[xX×]/);
const w2=parseInt(parts[0]),h2=parseInt(parts[1]);
if(w2>0&&h2>0){newW=w2;newH=h2;newShape='Rectangular';needsTaper=true;}
}else{
// Single number - assume square
const n=parseInt(input);
if(n>0){newW=n;newH=n;newShape='Rectangular';needsTaper=true;}
}
// Check if actually same size
if(newShape===origShape){
if(newShape==='Round'&&newDia===origDia)needsTaper=false;
if(newShape==='Rectangular'&&newW===origW&&newH===origH)needsTaper=false;
}
}

const sx=conn.x,sy=conn.y;
svU();

if(needsTaper){
const taperLen=300; // mm
const taperPx=20/zm; // compact symbol
// Get direction from source
let dirX=1,dirY=0;
if(conn.type==='duct'&&conn.src&&conn.src.start){
const d=conn.src;
if(conn.end==='end'){dirX=d.end.x-d.start.x;dirY=d.end.y-d.start.y;}
else{dirX=d.start.x-d.end.x;dirY=d.start.y-d.end.y;}
const dl=Math.sqrt(dirX*dirX+dirY*dirY);
if(dl>1){dirX/=dl;dirY/=dl;}
}else{
const nearD5=fDA(sx,sy);
if(nearD5){
dirX=nearD5.end.x-nearD5.start.x;dirY=nearD5.end.y-nearD5.start.y;
const dl=Math.sqrt(dirX*dirX+dirY*dirY);
if(dl>1){dirX/=dl;dirY/=dl;}
}
}
const taperAng=Math.atan2(dirY,dirX);
// Insert visible taper as a short DUCT segment with taper flag
IT.push({id:Date.now(),tp:'taper_auto',cat:'fit',
lb:(origShape==='Round'?'\u00D8'+origDia:(origW+'\u00D7'+origH))+'\u2192'+
(newShape==='Round'?'\u00D8'+newDia:(newW+'\u00D7'+newH)),
tag:'TP-'+String(iCtr++).padStart(2,'0'),
x:sx+dirX*taperPx/2,y:sy+dirY*taperPx/2,
w:taperLen,h:Math.max(origH,newH,200),conn:0,cfm:cfm,
col:COL[sysType]||'#2196F3',
_taper:true,_angle:taperAng,_len:taperPx,
_oldW:origW,_oldH:origH,_oldDia:origDia,_prevShape:origShape,
_newW:newW,_newH:newH,_newDia:newDia,_newShape:newShape,
_eccentric:false});
// New duct starts AFTER taper
const afterX=sx+dirX*taperPx,afterY=sy+dirY*taperPx;
initPendingDuct(afterX,afterY,newShape,newW,newH,newDia,sysType,cfm);
}else{
initPendingDuct(sx,sy,newShape,newW,newH,newDia,sysType,cfm);
}
uSt();draw();
}

function initPendingDuct(sx,sy,shape,w,h,dia,sysType,cfm){
lastDuctEnd={x:sx,y:sy};
lastDuctSize={w:w,h:h,shape:shape,dia:dia};
pendD={id:Date.now(),type:sysType,tag:gTag(sysType),
start:{x:sx,y:sy},end:{x:sx,y:sy},
cfm:cfm,width:w,height:h,dia:dia,connSize:0,
material:'GI-0.8',insulation:'None',insulPos:'External',
shape:shape,segment:'Straight',
_connFrom:{w:w,h:h,shape:shape,dia:dia}};
pendEndpoint=pendD;
const sz=shape==='Round'?'\u00D8'+dia:w+'\u00D7'+h;
document.getElementById('cMode').textContent='\u27A1 Drawing '+sysType+' duct ('+sz+') \u2014 Click to place endpoint';
}

// ===== MIDDLE-CLICK DRAG CONNECT =====
function startDragConnect(p){
const conn=findNearestConnector(p.x,p.y,20);
if(!conn)return false;
dragConn={from:conn,startX:conn.x,startY:conn.y,curX:p.x,curY:p.y};
document.getElementById('cMode').textContent='\u2194 Drag to connect \u2014 Release on target element';
return true;
}

function updateDragConnect(p){
if(!dragConn)return;
dragConn.curX=p.x;dragConn.curY=p.y;
// Check for snap target
const target=findNearestConnector(p.x,p.y,20);
if(target&&target.src!==dragConn.from.src){
dragConn.snapTarget=target;
}else{
dragConn.snapTarget=null;
}
draw();
}

function endDragConnect(p){
if(!dragConn)return;
const from=dragConn.from;
const target=dragConn.snapTarget||findNearestConnector(p.x,p.y,25);
if(target&&target.src!==from.src){
// Connect! Move the source endpoint to the target
svU();
if(from.type==='duct'){
const d=from.src;
if(from.end==='start'){d.start.x=target.x;d.start.y=target.y;}
else{d.end.x=target.x;d.end.y=target.y;}
rcD(d);
}else if(from.type==='item'){
from.src.x=target.x;from.src.y=target.y;
}
uSt();uSch();
document.getElementById('cMode').textContent='\u2713 Connected to '+((target.src.tag||target.src.tp)||'element');
}else{
// Released on empty space - move the connector
if(from.type==='duct'){
svU();
const d=from.src;
if(from.end==='start'){d.start.x=p.x;d.start.y=p.y;}
else{d.end.x=p.x;d.end.y=p.y;}
rcD(d);uSt();uSch();
}
document.getElementById('cMode').textContent='Select \u2014 Click duct/label/item';
}
dragConn=null;draw();
}

// Draw drag connect visual
function drawDragConnect(){
if(!dragConn)return;
cx.save();
// Drag line
cx.strokeStyle='#E65100';cx.lineWidth=2;cx.setLineDash([6,4]);
cx.beginPath();cx.moveTo(dragConn.startX,dragConn.startY);
cx.lineTo(dragConn.curX,dragConn.curY);cx.stroke();cx.setLineDash([]);
// Start point
cx.fillStyle='#1565C0';cx.beginPath();cx.arc(dragConn.startX,dragConn.startY,5,0,Math.PI*2);cx.fill();
// Current point / snap
if(dragConn.snapTarget){
cx.fillStyle='#2E7D32';cx.strokeStyle='#2E7D32';cx.lineWidth=3;
cx.beginPath();cx.arc(dragConn.snapTarget.x,dragConn.snapTarget.y,8,0,Math.PI*2);cx.stroke();
cx.beginPath();cx.arc(dragConn.snapTarget.x,dragConn.snapTarget.y,3,0,Math.PI*2);cx.fill();
// Label
cx.font='bold 11px Outfit';cx.fillText('SNAP',dragConn.snapTarget.x+12,dragConn.snapTarget.y-5);
}else{
cx.fillStyle='#E65100';cx.beginPath();cx.arc(dragConn.curX,dragConn.curY,4,0,Math.PI*2);cx.fill();
}
cx.restore();
}

// RIGHT-CLICK: START DUCT FROM ANY ELEMENT

function ctxStartDuct(){
hideCtx();
if(!ctxTarget)return;
let startX,startY,ductW=300,ductH=200,ductDia=200,ductShape='Rectangular',ductType='Supply',ductCfm=0;

if(ctxTarget.duct){
// Start from duct endpoint (nearest to click)
const d=ctxTarget.duct;
const dS=Math.sqrt((ctxTarget.p.x-d.start.x)**2+(ctxTarget.p.y-d.start.y)**2);
const dE=Math.sqrt((ctxTarget.p.x-d.end.x)**2+(ctxTarget.p.y-d.end.y)**2);
if(dS<dE){startX=d.start.x;startY=d.start.y;}
else{startX=d.end.x;startY=d.end.y;}
ductW=d.width;ductH=d.height;ductDia=d.dia;ductShape=d.shape;ductType=d.type;ductCfm=d.cfm||0;
}else if(ctxTarget.item){
// Start from item connection point
const it=ctxTarget.item;
startX=it.x;startY=it.y;
// Determine duct size from item properties
if(it.cat==='vav'){
// VAV outlet side
ductW=it._outW||it.w||300;ductH=it._outH||it.h||200;ductCfm=it.cfm||0;
}else if(it.tp==='elbow90'||it.tp==='elbow45'){
// Elbow: use stored exit point or calculate
if(it._exitX!==undefined){
startX=it._exitX;startY=it._exitY;
}else{
const eAng=it._angle||0;const eDir=it._bendDir||1;const eDeg=it._bendDeg||90;
const eHw=10/zm;const eBR=eHw;
const eUx=Math.cos(eAng),eUy=Math.sin(eAng);
const eNx=eUy,eNy=-eUx;
const eCx=it.x+eNx*eDir*eBR,eCy=it.y+eNy*eDir*eBR;
const eSA=Math.atan2(it.y-eCy,it.x-eCx);const eSw=-eDir;
const eEA=eSA+eSw*(eDeg*Math.PI/180);
startX=eCx+Math.cos(eEA)*eBR;startY=eCy+Math.sin(eEA)*eBR;
}
ductW=it.w||300;ductH=it.h||200;ductCfm=it.cfm||0;
const nearD3=fDA(it.x,it.y);
if(nearD3)ductType=nearD3.type;
}else if(it.cat==='ashrae'||it.tp.startsWith('tap_')||it.tp.startsWith('tee_')){
// ASHRAE branch fitting: offset to branch exit point
const nearD2=fDA(it.x,it.y);
if(nearD2){
const ddx=nearD2.end.x-nearD2.start.x,ddy=nearD2.end.y-nearD2.start.y;
const dLen=Math.sqrt(ddx*ddx+ddy*ddy);
if(dLen>1){
const bnx=-ddy/dLen,bny=ddx/dLen; // perpendicular to main duct
const brExt=mm2px(it._brH||it.conn||150); // branch extension length
// Offset branch exit from fitting center perpendicular to main duct
startX=it.x+bnx*brExt;startY=it.y+bny*brExt;
}
ductW=it.conn||Math.max((nearD2.height||200)-50,100);
ductH=it._brH||it.conn||150;ductCfm=it._brCFM||it.cfm||0;
ductType=nearD2.type;
}else{
ductW=it.w||300;ductH=it._brH||it.h||200;ductCfm=it.cfm||0;
}
}else{
ductW=it.w||300;ductH=it.h||200;
if(it.conn&&it.conn>0){ductDia=it.conn;ductW=it.conn;ductH=it.conn;ductShape='Round';}
ductCfm=it.cfm||0;
}
// Get system type from item color
const colToType={'#2196F3':'Supply','#42A5F5':'Supply','#4CAF50':'Return','#66BB6A':'Return',
'#FF9800':'Exhaust','#FFA726':'Exhaust','#03A9F4':'Fresh','#29B6F6':'Fresh',
'#9C27B0':'Chilled','#AB47BC':'Chilled','#F44336':'Hot','#EF5350':'Hot'};
ductType=colToType[it.col]||findDuctTypeByColor(it.col)||'Supply';
// Find connected duct for system type
const nearD=fDA(it.x,it.y);
if(nearD){ductType=nearD.type;ductW=nearD.width;ductH=nearD.height;ductDia=nearD.dia;ductShape=nearD.shape;}
}
if(!startX&&!startY)return;
// Show Smart Start Duct dialog with size options
// Determine which endpoint was clicked
let clickedEnd='end';
if(ctxTarget.duct){
const dd=ctxTarget.duct;
const dSd=Math.sqrt((ctxTarget.p.x-dd.start.x)**2+(ctxTarget.p.y-dd.start.y)**2);
const dEd=Math.sqrt((ctxTarget.p.x-dd.end.x)**2+(ctxTarget.p.y-dd.end.y)**2);
clickedEnd=dSd<dEd?'start':'end';
}
smartStartDuct({x:startX,y:startY,type:ctxTarget.duct?'duct':'item',
src:ctxTarget.duct||ctxTarget.item,end:clickedEnd,
w:ductW,h:ductH,dia:ductDia,shape:ductShape,sysType:ductType,cfm:ductCfm});
}
// Find duct type from color (reverse lookup)
function findDuctTypeByColor(col){
for(const[type,c] of Object.entries(COL)){if(c===col)return type;}
return null;
}
// RIGHT-CLICK: OPEN FITTING MENU ON DUCT
function ctxConnectFitting(){
hideCtx();
if(!ctxTarget||!ctxTarget.duct)return;
const d=ctxTarget.duct;
// Find nearest endpoint
const dS=Math.sqrt((ctxTarget.p.x-d.start.x)**2+(ctxTarget.p.y-d.start.y)**2);
const dE=Math.sqrt((ctxTarget.p.x-d.end.x)**2+(ctxTarget.p.y-d.end.y)**2);
const isStart=(dS<dE);
const refDuct=isStart?{...d,end:{...d.start},start:{...d.end}}:d;
const r2=cv.getBoundingClientRect();
const ep=isStart?d.start:d.end;
const sx=r2.left+(panX+ep.x*zm)*(r2.width/cv.width);
const sy=r2.top+(panY+ep.y*zm)*(r2.height/cv.height);
showDuctCont(refDuct,sx,sy);
}
// ===== ORTHO MODE & COMPASS =====
function toggleOrtho(){
orthoMode=!orthoMode;
const btn=document.getElementById('orthoBtn');
if(orthoMode){
btn.textContent='⊞ ORTHO ON';btn.style.background='#1565C0';btn.style.color='#fff';
}else{
btn.textContent='⊞ ORTHO OFF';btn.style.background='#eee';btn.style.color='#999';
}
}

// Apply ortho snap to a point relative to start point
function applyOrtho(startX,startY,endX,endY){
if(!orthoMode)return{x:endX,y:endY};
const dx=endX-startX,dy=endY-startY;
const absDx=Math.abs(dx),absDy=Math.abs(dy);
// Lock to nearest 90° axis
if(absDx>=absDy){
// Horizontal dominant
return{x:endX,y:startY};
}else{
// Vertical dominant
return{x:startX,y:endY};
}
}

// Get compass direction from angle
function getCompassDir(ang){
// Normalize to 0-360
let deg=((ang*180/Math.PI)%360+360)%360;
if(deg>=337.5||deg<22.5)return'→ E';
if(deg>=22.5&&deg<67.5)return'↘ SE';
if(deg>=67.5&&deg<112.5)return'↓ S';
if(deg>=112.5&&deg<157.5)return'↙ SW';
if(deg>=157.5&&deg<202.5)return'← W';
if(deg>=202.5&&deg<247.5)return'↖ NW';
if(deg>=247.5&&deg<292.5)return'↑ N';
if(deg>=292.5&&deg<337.5)return'↗ NE';
return'—';
}

// Draw compass at cursor during duct drawing
function drawCompass(cx2,px,py){
if(!pendD&&!pendEndpoint)return;
cx2.save();
const r=30; // compass radius
cx2.translate(px,py);
// Circle
cx2.beginPath();cx2.arc(0,0,r,0,Math.PI*2);
cx2.fillStyle='rgba(255,255,255,0.85)';cx2.fill();
cx2.strokeStyle='#1565C0';cx2.lineWidth=1.5;cx2.stroke();
// N-S-E-W lines
cx2.strokeStyle='rgba(21,101,192,0.3)';cx2.lineWidth=0.5;
cx2.beginPath();cx2.moveTo(0,-r);cx2.lineTo(0,r);cx2.moveTo(-r,0);cx2.lineTo(r,0);cx2.stroke();
// Direction labels
cx2.fillStyle='#1565C0';cx2.font='bold 7px Outfit';cx2.textAlign='center';cx2.textBaseline='middle';
cx2.fillText('N',0,-r+7);cx2.fillText('S',0,r-7);
cx2.fillStyle='#E65100';cx2.fillText('E',r-7,0);cx2.fillText('W',-r+7,0);
// Current direction arrow
const startPt=pendD?pendD.start:(pendEndpoint?{x:pendEndpoint.start.x,y:pendEndpoint.start.y}:null);
if(startPt){
// Convert world start to screen coords for direction
const scrStartX=startPt.x*zm+panX;
const scrStartY=startPt.y*zm+panY;
const ang=Math.atan2(lastScreenPos.y-scrStartY,lastScreenPos.x-scrStartX);
cx2.strokeStyle='#D32F2F';cx2.lineWidth=2;
cx2.beginPath();cx2.moveTo(0,0);
cx2.lineTo(Math.cos(ang)*(r-5),Math.sin(ang)*(r-5));cx2.stroke();
// Arrow head
cx2.fillStyle='#D32F2F';
cx2.beginPath();
const ax=Math.cos(ang)*(r-3),ay=Math.sin(ang)*(r-3);
const perpX=-Math.sin(ang)*3,perpY=Math.cos(ang)*3;
cx2.moveTo(ax,ay);cx2.lineTo(ax-Math.cos(ang)*6+perpX,ay-Math.sin(ang)*6+perpY);
cx2.lineTo(ax-Math.cos(ang)*6-perpX,ay-Math.sin(ang)*6-perpY);cx2.closePath();cx2.fill();
// Update compass label
document.getElementById('compassDir').textContent=getCompassDir(ang);
}
// Ortho indicator
if(orthoMode){
cx2.fillStyle='#1565C0';cx2.font='bold 6px Outfit';
cx2.fillText('ORTHO',0,r+8);
}
cx2.restore();
}

// ===== EDIT COMMANDS ENGINE =====

function startCmd(cmd){
cancelCmd();
editCmd=cmd;cmdStep=0;cmdData={};
const msgs={
align:'ALIGN: Click first element, then second element to align to',
trimCorner:'TRIM/EXTEND CORNER: Click first duct, then second duct → auto-connect at intersection',
trim:'TRIM: Click boundary duct/line, then click duct to trim at intersection',
extend:'EXTEND: Click boundary duct/line, then click duct to extend to it',
offset:'OFFSET: Click duct to offset, then click direction side',
mirror:'MIRROR: Click first point of mirror axis, then second point',
mirrorLine:'MIRROR LINE: Click start of mirror line, then end point',
rotateFree:'ROTATE: Click element, then enter rotation angle'
};
document.getElementById('cMode').textContent='✏ '+msgs[cmd];
}
function cancelCmd(){editCmd=null;cmdStep=0;cmdData={};
document.getElementById('cMode').textContent='Select — Click duct/label/item';draw();}

function handleCmd(p,e){
if(!editCmd)return false;
const d=fDA(p.x,p.y),it=fIA(p.x,p.y);

// ===== ALIGN =====
if(editCmd==='align'){
if(cmdStep===0){
cmdData.el1=d||it;cmdData.el1Type=d?'duct':'item';
if(!cmdData.el1){document.getElementById('cMode').textContent='✏ ALIGN: Click an element first';return true;}
cmdStep=1;document.getElementById('cMode').textContent='✏ ALIGN: Now click reference element to align to';
draw();return true;
}
if(cmdStep===1){
cmdData.el2=d||it;cmdData.el2Type=d?'duct':'item';
if(!cmdData.el2){document.getElementById('cMode').textContent='✏ ALIGN: Click reference element';return true;}
doAlign();return true;
}
}
// ===== TRIM/EXTEND TO CORNER =====
if(editCmd==='trimCorner'){
if(cmdStep===0){
if(!d){document.getElementById('cMode').textContent='✏ T/E CORNER: Click first duct';return true;}
cmdData.duct1=d;cmdStep=1;
selEl=d;draw();
document.getElementById('cMode').textContent='✏ T/E CORNER: Now click second duct to connect';
return true;
}
if(cmdStep===1){
if(!d||d.id===cmdData.duct1.id){document.getElementById('cMode').textContent='✏ T/E CORNER: Click a different duct';return true;}
cmdData.duct2=d;
doTrimCorner();return true;
}
}
// ===== TRIM =====
if(editCmd==='trim'){
if(cmdStep===0){
if(!d){document.getElementById('cMode').textContent='✏ TRIM: Click boundary duct/line';return true;}
cmdData.boundary=d;cmdStep=1;selEl=d;draw();
document.getElementById('cMode').textContent='✏ TRIM: Now click duct(s) to trim (click multiple, ESC to finish)';
return true;
}
if(cmdStep>=1){
if(!d||d.id===cmdData.boundary.id){return true;}
doTrim(d,cmdData.boundary);draw();
document.getElementById('cMode').textContent='✏ TRIM: Click more ducts to trim, ESC to finish';
return true;
}
}
// ===== EXTEND =====
if(editCmd==='extend'){
if(cmdStep===0){
if(!d){document.getElementById('cMode').textContent='✏ EXTEND: Click boundary duct/line';return true;}
cmdData.boundary=d;cmdStep=1;selEl=d;draw();
document.getElementById('cMode').textContent='✏ EXTEND: Now click duct(s) to extend (click multiple, ESC to finish)';
return true;
}
if(cmdStep>=1){
if(!d||d.id===cmdData.boundary.id){return true;}
doExtend(d,cmdData.boundary);draw();
document.getElementById('cMode').textContent='✏ EXTEND: Click more ducts, ESC to finish';
return true;
}
}
// ===== OFFSET =====
if(editCmd==='offset'){
if(cmdStep===0){
if(!d){document.getElementById('cMode').textContent='✏ OFFSET: Click duct to offset';return true;}
cmdData.srcDuct=d;
const dist=parseInt(prompt('Offset distance (mm)?','500'))||500;
cmdData.offsetDist=dist;cmdStep=1;selEl=d;draw();
document.getElementById('cMode').textContent='✏ OFFSET: Click the side to offset towards ('+dist+'mm)';
return true;
}
if(cmdStep===1){
doOffset(cmdData.srcDuct,p,cmdData.offsetDist);return true;
}
}
// ===== MIRROR =====
if(editCmd==='mirror'||editCmd==='mirrorLine'){
if(cmdStep===0){
if(!(_ms("ducts"))&&!(_ms("items"))&&!selEl&&!selIT){
document.getElementById('cMode').textContent='✏ MIRROR: Select element(s) first, then use Mirror';
cancelCmd();return true;
}
cmdData.mirrorEls={ducts:(_ms("ducts"))?[...multiSel.ducts]:(selEl?[selEl]:[]),
items:(_ms("items"))?[...multiSel.items]:(selIT?[selIT]:[]),
texts:(_ms("texts"))?[...multiSel.texts]:(selTx?[selTx]:[])};
cmdData.pt1={x:p.x,y:p.y};cmdStep=1;
document.getElementById('cMode').textContent='✏ MIRROR: Click second point of mirror axis';
return true;
}
if(cmdStep===1){
cmdData.pt2={x:p.x,y:p.y};
doMirror();return true;
}
}
// ===== ROTATE FREE =====
if(editCmd==='rotateFree'){
if(cmdStep===0){
const el=it||d;
if(!el){document.getElementById('cMode').textContent='✏ ROTATE: Click element to rotate';return true;}
cmdData.rotEl=el;cmdData.rotType=it?'item':'duct';
const ang=parseFloat(prompt('Rotation angle (degrees CW)?','90'))||0;
if(ang===0){cancelCmd();return true;}
svU();
if(cmdData.rotType==='item'){
el._angle=(el._angle||0)+ang*Math.PI/180;
}else{
// Rotate duct around midpoint
const mx=(el.start.x+el.end.x)/2,my=(el.start.y+el.end.y)/2;
const rad=ang*Math.PI/180;
const cos=Math.cos(rad),sin=Math.sin(rad);
const dx1=el.start.x-mx,dy1=el.start.y-my;
const dx2=el.end.x-mx,dy2=el.end.y-my;
el.start.x=mx+dx1*cos-dy1*sin;el.start.y=my+dx1*sin+dy1*cos;
el.end.x=mx+dx2*cos-dy2*sin;el.end.y=my+dx2*sin+dy2*cos;
}
uSt();uSch();draw();
document.getElementById('cMode').textContent='↻ Rotated by '+ang+'°';
cancelCmd();return true;
}
}
return false;
}

// ===== ALIGN IMPLEMENTATION =====
function doAlign(){
svU();
const e1=cmdData.el1,e2=cmdData.el2;
const t1=cmdData.el1Type,t2=cmdData.el2Type;
// Get positions
const p1=t1==='duct'?{x:(e1.start.x+e1.end.x)/2,y:(e1.start.y+e1.end.y)/2}:{x:e1.x,y:e1.y};
const p2=t2==='duct'?{x:(e2.start.x+e2.end.x)/2,y:(e2.start.y+e2.end.y)/2}:{x:e2.x,y:e2.y};
// Determine alignment direction: closest axis
const dx=Math.abs(p1.x-p2.x),dy=Math.abs(p1.y-p2.y);
if(dx<dy){
// Align horizontally (match X center) - move el1 to el2's X
const shift=p2.x-p1.x;
if(t1==='duct'){e1.start.x+=shift;e1.end.x+=shift;}
else{e1.x+=shift;}
document.getElementById('cMode').textContent='⫼ Aligned horizontally (X matched)';
}else{
// Align vertically (match Y center) - move el1 to el2's Y
const shift=p2.y-p1.y;
if(t1==='duct'){e1.start.y+=shift;e1.end.y+=shift;}
else{e1.y+=shift;}
document.getElementById('cMode').textContent='⫼ Aligned vertically (Y matched)';
}
uSt();uSch();draw();cancelCmd();
}

// ===== TRIM/EXTEND TO CORNER =====
function doTrimCorner(){
svU();
const d1=cmdData.duct1,d2=cmdData.duct2;
// Find intersection point of the two duct centerlines (extended if needed)
const ix=lineIntersect(d1.start.x,d1.start.y,d1.end.x,d1.end.y,
d2.start.x,d2.start.y,d2.end.x,d2.end.y);
if(!ix){document.getElementById('cMode').textContent='⚠ Ducts are parallel — no intersection';cancelCmd();return;}
// Trim/extend d1: move nearest endpoint to intersection
const d1s=Math.sqrt((d1.start.x-ix.x)**2+(d1.start.y-ix.y)**2);
const d1e=Math.sqrt((d1.end.x-ix.x)**2+(d1.end.y-ix.y)**2);
if(d1s<d1e){d1.start.x=ix.x;d1.start.y=ix.y;}
else{d1.end.x=ix.x;d1.end.y=ix.y;}
// Trim/extend d2: move nearest endpoint to intersection
const d2s=Math.sqrt((d2.start.x-ix.x)**2+(d2.start.y-ix.y)**2);
const d2e=Math.sqrt((d2.end.x-ix.x)**2+(d2.end.y-ix.y)**2);
if(d2s<d2e){d2.start.x=ix.x;d2.start.y=ix.y;}
else{d2.end.x=ix.x;d2.end.y=ix.y;}
rcD(d1);rcD(d2);
document.getElementById('cMode').textContent='⊾ Ducts connected at corner ('+Math.round(ix.x)+','+Math.round(ix.y)+')';
uSt();uSch();draw();cancelCmd();
}

// Line-line intersection
function lineIntersect(x1,y1,x2,y2,x3,y3,x4,y4){
const d=(x1-x2)*(y3-y4)-(y1-y2)*(x3-x4);
if(Math.abs(d)<0.001)return null;
const t=((x1-x3)*(y3-y4)-(y1-y3)*(x3-x4))/d;
return{x:x1+t*(x2-x1),y:y1+t*(y2-y1)};
}

// ===== TRIM =====
function doTrim(duct,boundary){
svU();
const ix=lineIntersect(duct.start.x,duct.start.y,duct.end.x,duct.end.y,
boundary.start.x,boundary.start.y,boundary.end.x,boundary.end.y);
if(!ix){return;}
// Trim the end that's on the far side of boundary
// Use cross product to determine which side each endpoint is on
const bDx=boundary.end.x-boundary.start.x,bDy=boundary.end.y-boundary.start.y;
const crossS=(duct.start.x-boundary.start.x)*bDy-(duct.start.y-boundary.start.y)*bDx;
const crossE=(duct.end.x-boundary.start.x)*bDy-(duct.end.y-boundary.start.y)*bDx;
// Trim the endpoint that's on the shorter side (closer to boundary)
const ds=Math.sqrt((duct.start.x-ix.x)**2+(duct.start.y-ix.y)**2);
const de=Math.sqrt((duct.end.x-ix.x)**2+(duct.end.y-ix.y)**2);
if(ds<de){duct.start.x=ix.x;duct.start.y=ix.y;}
else{duct.end.x=ix.x;duct.end.y=ix.y;}
rcD(duct);uSt();uSch();
}

// ===== EXTEND =====
function doExtend(duct,boundary){
svU();
const ix=lineIntersect(duct.start.x,duct.start.y,duct.end.x,duct.end.y,
boundary.start.x,boundary.start.y,boundary.end.x,boundary.end.y);
if(!ix){
// If parallel, extend perpendicular to boundary
const bDx=boundary.end.x-boundary.start.x,bDy=boundary.end.y-boundary.start.y;
const bLen=Math.sqrt(bDx*bDx+bDy*bDy);
if(bLen<1)return;
// Project duct endpoints onto boundary direction
const ds=Math.sqrt((duct.start.x-boundary.start.x)**2+(duct.start.y-boundary.start.y)**2);
const de=Math.sqrt((duct.end.x-boundary.start.x)**2+(duct.end.y-boundary.start.y)**2);
// Extend farther endpoint perpendicularly
return;
}
// Extend the nearest endpoint to the intersection
const ds=Math.sqrt((duct.start.x-ix.x)**2+(duct.start.y-ix.y)**2);
const de=Math.sqrt((duct.end.x-ix.x)**2+(duct.end.y-ix.y)**2);
if(ds<de){duct.start.x=ix.x;duct.start.y=ix.y;}
else{duct.end.x=ix.x;duct.end.y=ix.y;}
rcD(duct);uSt();uSch();
}

// ===== OFFSET =====
function doOffset(srcDuct,clickPt,dist){
svU();
const dx=srcDuct.end.x-srcDuct.start.x,dy=srcDuct.end.y-srcDuct.start.y;
const len=Math.sqrt(dx*dx+dy*dy);if(len<1){cancelCmd();return;}
// Normal direction
const nx=-dy/len,ny=dx/len;
// Determine side: use cross product of duct direction and click point
const cross=(clickPt.x-srcDuct.start.x)*dy-(clickPt.y-srcDuct.start.y)*dx;
const side=cross>0?-1:1;
const offPx=mm2px(dist);
// Create new duct offset by dist
const newD={...srcDuct,id:Date.now(),tag:gTag(srcDuct.type),
start:{x:srcDuct.start.x+nx*side*offPx,y:srcDuct.start.y+ny*side*offPx},
end:{x:srcDuct.end.x+nx*side*offPx,y:srcDuct.end.y+ny*side*offPx}};
rcD(newD);D.push(newD);
document.getElementById('cMode').textContent='⧉ Offset duct created at '+dist+'mm';
uSt();uSch();draw();cancelCmd();
}

// ===== MIRROR =====
function doMirror(){
svU();
const p1=cmdData.pt1,p2=cmdData.pt2;
const mirDx=p2.x-p1.x,mirDy=p2.y-p1.y;
const mirLen=Math.sqrt(mirDx*mirDx+mirDy*mirDy);
if(mirLen<2){cancelCmd();return;}
// Mirror point across line p1-p2
function mirPt(px,py){
const t=((px-p1.x)*mirDx+(py-p1.y)*mirDy)/(mirLen*mirLen);
const projX=p1.x+t*mirDx,projY=p1.y+t*mirDy;
return{x:2*projX-px,y:2*projY-py};
}
// Mirror ducts
cmdData.mirrorEls.ducts.forEach(od=>{
const ms=mirPt(od.start.x,od.start.y);
const me=mirPt(od.end.x,od.end.y);
const nd={...od,id:Date.now()+Math.random()*1000,tag:gTag(od.type),
start:{x:ms.x,y:ms.y},end:{x:me.x,y:me.y}};
rcD(nd);D.push(nd);
});
// Mirror items
cmdData.mirrorEls.items.forEach(oi=>{
const mp=mirPt(oi.x,oi.y);
const ni={...oi,id:Date.now()+Math.random()*1000,
tag:(oi.tag||'').replace(/\d+/,()=>String(iCtr++).padStart(2,'0')),
x:mp.x,y:mp.y};
// Flip angle for mirror
if(ni._angle!==undefined){
const mirAng=2*Math.atan2(mirDy,mirDx)-ni._angle;
ni._angle=mirAng;
}
IT.push(ni);
});
// Mirror texts
cmdData.mirrorEls.texts.forEach(ot=>{
const mp=mirPt(ot.x,ot.y);
TX.push({...ot,id:Date.now()+Math.random()*1000,x:mp.x,y:mp.y});
});
// Draw mirror axis line temporarily
cmdData._mirrorAxis={p1,p2};
document.getElementById('cMode').textContent='⟃ Mirrored across axis';
uSt();uSch();draw();cancelCmd();
}

// MOVE SELECTED ITEMS


function startMove(){
// Collect targets from selection (ducts + pipes + valves + fixtures)
var targets={ducts:[],items:[],texts:[],pipes:[],valves:[],fixtures:[],fittings:[],risers:[],flowArrows:[],pipeDrops:[],grease:[],lifting:[],vrfItems:[],elSockets:[],lvDevices:[],raceways:[],ctrays:[],trunks:[],jboxes:[],archWalls:[],archDoors:[],archWindows:[],archStairs:[],archFalseceils:[]};
var hasSel=(_ms("ducts"))||(_ms("items"))||(_ms("texts"))||(multiSel.pipes&&(_ms("pipes")))||(multiSel.valves&&(_ms("valves")))||(multiSel.fixtures&&(_ms("fixtures")))||(multiSel.fittings&&(_ms("fittings")))||(multiSel.risers&&(_ms("risers")))||(multiSel.flowArrows&&(_ms("flowArrows")))||(multiSel.pipeDrops&&(_ms("pipeDrops")))||(multiSel.grease&&(_ms("grease")))||(multiSel.lifting&&(_ms("lifting")))||(multiSel.vrfItems&&(_ms("vrfItems")))||(multiSel.elSockets&&(_ms("elSockets")))||(multiSel.lvDevices&&(_ms("lvDevices")))||(multiSel.raceways&&(_ms("raceways")))||(multiSel.ctrays&&(_ms("ctrays")))||(multiSel.trunks&&(_ms("trunks")))||(multiSel.jboxes&&(_ms("jboxes")))||(multiSel.archWalls&&(_ms("archWalls")))||(multiSel.archDoors&&(_ms("archDoors")))||(multiSel.archWindows&&(_ms("archWindows")))||(multiSel.archStairs&&(_ms("archStairs")))||(multiSel.archFalseceils&&(_ms("archFalseceils")));
if(hasSel){
targets.ducts=[...multiSel.ducts];targets.items=[...multiSel.items];targets.texts=[...multiSel.texts];
targets.pipes=[...(multiSel.pipes||[])];targets.valves=[...(multiSel.valves||[])];
targets.fixtures=[...(multiSel.fixtures||[])];targets.fittings=[...(multiSel.fittings||[])];
targets.risers=[...(multiSel.risers||[])];targets.flowArrows=[...(multiSel.flowArrows||[])];targets.pipeDrops=[...(multiSel.pipeDrops||[])];
targets.grease=[...(multiSel.grease||[])];targets.lifting=[...(multiSel.lifting||[])];targets.vrfItems=[...(multiSel.vrfItems||[])];
targets.elSockets=[...(multiSel.elSockets||[])];targets.lvDevices=[...(multiSel.lvDevices||[])];
targets.raceways=[...(multiSel.raceways||[])];targets.ctrays=[...(multiSel.ctrays||[])];targets.trunks=[...(multiSel.trunks||[])];targets.jboxes=[...(multiSel.jboxes||[])];
targets.archWalls=[...(multiSel.archWalls||[])];targets.archDoors=[...(multiSel.archDoors||[])];targets.archWindows=[...(multiSel.archWindows||[])];targets.archStairs=[...(multiSel.archStairs||[])];targets.archFalseceils=[...(multiSel.archFalseceils||[])];
}else if(selPP){targets.pipes=[selPP];
}else if(selPV){targets.valves=[selPV];
}else if(selPX){targets.fixtures=[selPX];
}else if(selIT){
  var vrfIt=VRF_ITEMS.find(function(v){return v.id===selIT.id});
  if(vrfIt){targets.vrfItems=[vrfIt];}else{targets.items=[selIT];}
}else if(selEl){targets.ducts=[selEl];
}else if(selTx){targets.texts=[selTx];
}else if(selGT){targets.grease=[selGT];
}else if(selLS){targets.lifting=[selLS];
}else if(selRS){targets.risers=[selRS];
}else if(selFA){targets.flowArrows=[selFA];
}else if(selPD){targets.pipeDrops=[selPD];
}else if(window._selElecSocket){ctxMoveElSocket();return;
}else if(window._selRaceway){targets.raceways=[window._selRaceway];
}else if(window._selCtray){targets.ctrays=[window._selCtray];
}else if(window._selTrunk){targets.trunks=[window._selTrunk];
}else if(window._selJbox){targets.jboxes=[window._selJbox];
}else{document.getElementById('cMode').textContent='Select an item first, then press M to move';return;}
moveMode=true;moveTargets=targets;moveStart=null;
var ct=0;
['ducts','items','texts','pipes','valves','fixtures','fittings','risers','flowArrows','pipeDrops','grease','lifting','vrfItems','elSockets','lvDevices','raceways','ctrays','trunks','jboxes','archWalls','archDoors','archWindows','archStairs','archFalseceils'].forEach(function(k){ct+=(targets[k]?targets[k].length:0);});
if(!ct)ct=1;
document.getElementById('cMode').textContent='\u2702 MOVE: Click start point ('+ct+' items) — ESC to cancel';
draw();
}
// ROTATE SELECTED FITTING/EQUIPMENT 90° CW
function rotateSelected(){
// Rotate ANY selected item by 45° CW — 8 directions: N,NE,E,SE,S,SW,W,NW
var rotStep=Math.PI/4; // 45 degrees
var dirNames=['N','NE','E','SE','S','SW','W','NW'];
var target=null,label='';
if(selIT){target=selIT;label=selIT.tag||selIT.lb||'Item';}
else if(selPX){target=selPX;label=selPX.tag||selPX.fxType||'Fixture';}
else if(selPV){target=selPV;label=selPV.tag||selPV.vType||'Valve';}
else if(selGT){target=selGT;label=selGT.tag||'Grease Trap';}
else if(selLS){target=selLS;label=selLS.tag||'Lifting Station';}
else if(selRS){target=selRS;label=selRS.tag||'Riser';}
else if(selFA){target=selFA;label='Flow Arrow';}
else if(selPD){target=selPD;label=selPD.tag||'Pipe Drop';}
else if(selEl){target=selEl;label=selEl.tag||'Duct';}
// Multi-select rotation
if(!target&&((multiSel.items&&(_ms("items")))||(multiSel.fixtures&&(_ms("fixtures")))||(multiSel.valves&&(_ms("valves")))||
(multiSel.grease&&(_ms("grease")))||(multiSel.lifting&&(_ms("lifting")))||
(multiSel.fittings&&(_ms("fittings")))||(multiSel.risers&&(_ms("risers")))||
(multiSel.flowArrows&&(_ms("flowArrows")))||(multiSel.pipeDrops&&(_ms("pipeDrops")))||(multiSel.vrfItems&&(_ms("vrfItems"))))){
svU();var ct=0;
var allItems=[].concat(multiSel.items||[],multiSel.fixtures||[],multiSel.valves||[],
multiSel.fittings||[],multiSel.grease||[],multiSel.lifting||[],
multiSel.risers||[],multiSel.flowArrows||[],multiSel.pipeDrops||[],multiSel.vrfItems||[]);
allItems.forEach(function(item){
item._angle=(item._angle||0)+rotStep;
if(item._angle>=Math.PI*2)item._angle-=Math.PI*2;ct++;
});
document.getElementById('cMode').textContent='\u21BB Rotated '+ct+' items by 45\u00B0 (Space to continue)';
uSch();draw();return;
}
if(!target){
  if(northArrow.placed&&northArrow.show){rotateNorthArrow();return;}
  document.getElementById('cMode').textContent='Select item then Space to rotate (45\u00B0 steps, 8 directions)';return;
}
svU();
target._angle=(target._angle||0)+rotStep;
if(target._angle>=Math.PI*2)target._angle-=Math.PI*2;
var degA=Math.round(target._angle*180/Math.PI);
var dIdx=Math.round(degA/45)%8;
document.getElementById('cMode').textContent='\u21BB '+label+' \u2192 '+degA+'\u00B0 ('+dirNames[dIdx]+') | Space=next';
uSch();draw();
}
// DAMPER DEPTH EDIT
function editDamperDepth(){
if(!selIT)return;
const it=selIT;
const isDamper=(it.tp.startsWith('vcd')||it.tp.startsWith('fd')||it.tp.startsWith('fsd')||it.tp.startsWith('sd')||it.tp.startsWith('bd')||it.tp==='nrv');
if(!isDamper){alert('Select a damper to edit depth');return;}
const curDepth=it._depth||150;
const newDepth=parseInt(prompt('Edit Damper Depth (mm):\n\nCurrent: '+curDepth+'mm\n\nTypical depths:\n  Balance Damper: 150mm\n  VCD: 150-200mm\n  Fire Damper: 400-550mm\n  Smoke Damper: 300-400mm\n  FSD: 400-550mm\n  NRV: 150-200mm',curDepth));
if(!newDepth||newDepth<50||newDepth>800){return;}
svU();
it._depth=newDepth;
// Update visual: depth affects the 'w' dimension (along duct)
// Keep h (perpendicular to duct = duct height) same, change w to depth
it.w=newDepth;
document.getElementById('cMode').textContent='Damper '+it.tag+' depth set to '+newDepth+'mm';
uSch();draw();
}
// EXPORTS

function eXL(){if(!D.length&&!IT.length){alert('No data');return;}const wb=XLSX.utils.book_new();const dt=[['HVAC DUCT SCHEDULE V9.22 \u2014 MAARS TECH ENGINEERS'],[''+new Date().toLocaleString()],[],['Tag','Type','Seg','CFM','Size','Shape','Conn','Perim','Len','\u00D8eq','Vel','Area','Surf','Gauge','Mat','Insul','Pos','InsA','Wt']];D.forEach(d=>{const sz=dSzStr(d);dt.push([d.tag,d.type.toUpperCase(),d.segment,d.cfm||'-',sz,d.shape,d.connSize||'-',d.perimeter,d.length,'\u00D8'+d.eqDia,d.vel,d.area,d.surfArea,d.gauge,(matDB[d.material]||{}).n||'',(insDB[d.insulation]||{}).n||'',d.insulPos,d.insA,d.weight]);});dt.push([]);dt.push(['ITEMS & VAV']);dt.push(['Tag','Type','Cat','CFM','W','H','Conn','Info']);IT.forEach(it=>{const info=it.cat==='vav'?('IN:'+it._inW+'\u00D7'+it._inH+' OUT:'+it._outW+'\u00D7'+it._outH):(it._ashrae||'-');dt.push([it.tag,it.lb,it.cat,it.cfm||'-',it.w,it.h,it.conn||'-',info]);});if(TX.length){dt.push([]);dt.push(['TEXT ANNOTATIONS']);TX.forEach(t=>dt.push([t.tag,t.text,t.font,t.size+'px']));}XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(dt),'Schedule');XLSX.writeFile(wb,'HVAC_V9.22_'+new Date().toISOString().slice(0,10)+'.xlsx');}
function ePDF(){if(!D.length){alert('No ducts');return;}const{jsPDF}=window.jspdf;const doc=new jsPDF('landscape');doc.setFontSize(13);doc.setTextColor(10,37,64);doc.text('HVAC Duct Schedule V9.22 \u2014 MAARS TECH ENGINEERS',148,12,{align:'center'});doc.setFontSize(7);doc.text(''+new Date().toLocaleString(),148,17,{align:'center'});doc.autoTable({startY:20,head:[['Tag','Sys','Seg','CFM','Size','Shape','Len','Vel','Gauge','Mat','Insul','Wt']],body:D.map(d=>{const sz=dSzStr(d);return[d.tag,d.type.toUpperCase(),d.segment,d.cfm||'-',sz,d.shape,d.length,d.vel,d.gauge,(matDB[d.material]||{}).n||'',(insDB[d.insulation]||{}).n||'',d.weight];}),theme:'striped',headStyles:{fillColor:[10,37,64],fontSize:5.5},styles:{fontSize:5}});doc.save('HVAC_V9.22_'+new Date().toISOString().slice(0,10)+'.pdf');}
function eDXF(){exportFullDXF();}
// V9.22: Shared project data builder — used by both saveP() and autoSaveProject()
function buildProjectData(){
return {v:'9.22',date:new Date().toISOString(),co:'MAARS TECH ENGINEERS',
D:D,IT:IT,TX:TX,MEAS:MEAS,AREAS:AREAS,ZONES:ZONES,
PP:PP,RISERS:RISERS||[],FLOW_ARROWS:FLOW_ARROWS||[],PIPE_DROPS:PIPE_DROPS||[],PIPE_SOURCES:PIPE_SOURCES||[],
PF:PF,PX:PX,PV:PV,EQ_GT:EQ_GT,EQ_LS:EQ_LS,DF:DF,
ctr:ctr,iCtr:iCtr,txCtr:txCtr,ppm:ppm,zm:zm,panX:panX,panY:panY,
gridOn:gridOn,gridSp:gridSp,showTitleBlock:showTitleBlock,ductLabelSize:ductLabelSize,
MEP_LABEL:MEP_LABEL,activeSvc:activeSvc,
pipeCounter:pipeCounter,pipeFitCounter:pipeFitCounter,pipeFixCounter:pipeFixCounter,valveCounter:valveCounter,
EL_SOCKETS:EL_SOCKETS,EL_DBS:EL_DBS,EL_PANELS:EL_PANELS,
EL_RACEWAYS:EL_RACEWAYS,EL_CTRAYS:EL_CTRAYS,EL_CIRCUITS:EL_CIRCUITS,
EL_JBOXES:EL_JBOXES,EL_CEILTRUNKS:EL_CEILTRUNKS||[],ELEV_MARKERS:ELEV_MARKERS||[],
elIdCounter:elIdCounter,LV_DEVICES:LV_DEVICES||[],lvIdCounter:lvIdCounter||1,
EL_ANNOTATIONS:EL_ANNOTATIONS||[],REF_LINES:REF_LINES||[],refLineCounter:refLineCounter||1,
ARCH_WALLS:ARCH_WALLS||[],ARCH_DOORS:ARCH_DOORS||[],ARCH_WINDOWS:ARCH_WINDOWS||[],
ARCH_FLOORS:ARCH_FLOORS||[],ARCH_CEILINGS:ARCH_CEILINGS||[],ARCH_ROOFS:ARCH_ROOFS||[],
ARCH_FALSECEILS:ARCH_FALSECEILS||[],ARCH_STAIRS:ARCH_STAIRS||[],
ARCH_OPENINGS:ARCH_OPENINGS||[],ARCH_PAINT_AREAS:ARCH_PAINT_AREAS||[],
ARCH_SURFACES:ARCH_SURFACES||[],archSurfaceCounter:archSurfaceCounter||1,ARCH_FLOOR_HT:ARCH_FLOOR_HT,
SKETCH_STROKES:SKETCH_STROKES||[],
SECTION_LINES:typeof _sectionLines!=='undefined'?_sectionLines:[],
sectionCounter:typeof _sectionCounter!=='undefined'?_sectionCounter:1,
northArrow:typeof getNorthArrowState==='function'?getNorthArrowState():null,
MEP_LEGEND:{x:MEP_LEGEND.x,y:MEP_LEGEND.y,visible:MEP_LEGEND.visible,scale:MEP_LEGEND.scale},
ARCH_LEGEND:{x:ARCH_LEGEND.x,y:ARCH_LEGEND.y,visible:ARCH_LEGEND.visible,scale:ARCH_LEGEND.scale},
LEGEND_PROJECT:LEGEND_PROJECT,
VRF_DATA:typeof vrfSerialize==='function'?vrfSerialize():null,
LV_LOOPS:typeof LV_LOOPS!=='undefined'?LV_LOOPS:[],
_lvLoopCounter:typeof _lvLoopCounter!=='undefined'?_lvLoopCounter:1,
GAS_PIPES:typeof GAS_PIPES!=='undefined'?GAS_PIPES:[],
VESDA_CONDUITS:typeof VESDA_CONDUITS!=='undefined'?VESDA_CONDUITS:[],
MULTI_CONNECTORS:typeof MULTI_CONNECTORS!=='undefined'?MULTI_CONNECTORS:[]};
}
function saveP(){var p=buildProjectData();const b=new Blob([JSON.stringify(p,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='MEP_V9.26_'+new Date().toISOString().slice(0,10)+'.json';a.click();}
function openP(){document.getElementById('jIn').click();}
function loadP(e){const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>{try{const p=JSON.parse(ev.target.result);
// ═══ MULTI-CANVAS PROJECT INTERCEPT ═══
if(p._PROJECT_MANAGER){
  loadMultiCanvasProject(p);
  e.target.value='';
  return;
}
// ═══ END INTERCEPT — Continue with legacy single-canvas load ═══
D=p.D||[];IT=p.IT||[];TX=p.TX||[];MEAS=p.MEAS||[];AREAS=p.AREAS||[];ZONES=p.ZONES||[];PP=p.PP||[];RISERS=p.RISERS||[];FLOW_ARROWS=p.FLOW_ARROWS||[];PIPE_DROPS=p.PIPE_DROPS||[];PIPE_SOURCES=p.PIPE_SOURCES||[];PF=p.PF||[];PX=p.PX||[];PV=p.PV||[];EQ_GT=p.EQ_GT||[];EQ_LS=p.EQ_LS||[];DF=p.DF||[];ctr=p.ctr||{supply:1,return:1,exhaust:1,fresh:1,toilet:1,kitchen:1,tfa:1,utfa:1};iCtr=p.iCtr||1;txCtr=p.txCtr||1;if(p.ppm)ppm=p.ppm;if(p.zm)zm=p.zm;if(p.panX!==undefined)panX=p.panX;if(p.panY!==undefined)panY=p.panY;if(p.gridOn!==undefined)gridOn=p.gridOn;if(p.gridSp)gridSp=p.gridSp;if(p.showTitleBlock!==undefined){showTitleBlock=p.showTitleBlock;document.getElementById('tBlock').classList.toggle('vis',showTitleBlock);}if(p.EL_SOCKETS)EL_SOCKETS=p.EL_SOCKETS;if(p.EL_DBS)EL_DBS=p.EL_DBS;if(p.EL_PANELS)EL_PANELS=p.EL_PANELS;if(p.EL_RACEWAYS)EL_RACEWAYS=p.EL_RACEWAYS;if(p.EL_CTRAYS)EL_CTRAYS=p.EL_CTRAYS;if(p.EL_CIRCUITS)EL_CIRCUITS=p.EL_CIRCUITS;if(p.EL_JBOXES)EL_JBOXES=p.EL_JBOXES;if(p.EL_CEILTRUNKS)EL_CEILTRUNKS=p.EL_CEILTRUNKS;if(p.ELEV_MARKERS)ELEV_MARKERS=p.ELEV_MARKERS;if(p.elIdCounter)elIdCounter=p.elIdCounter;if(p.LV_DEVICES)LV_DEVICES=p.LV_DEVICES;if(p.lvIdCounter)lvIdCounter=p.lvIdCounter;if(p.EL_ANNOTATIONS)EL_ANNOTATIONS=p.EL_ANNOTATIONS;if(p.REF_LINES)REF_LINES=p.REF_LINES;if(p.refLineCounter)refLineCounter=p.refLineCounter;if(p.VRF_DATA)vrfDeserialize(p.VRF_DATA);if(p.LV_LOOPS&&typeof LV_LOOPS!=="undefined")LV_LOOPS=p.LV_LOOPS;if(p._lvLoopCounter&&typeof _lvLoopCounter!=="undefined")_lvLoopCounter=p._lvLoopCounter;if(p.GAS_PIPES&&typeof GAS_PIPES!=="undefined")GAS_PIPES=p.GAS_PIPES;if(p.VESDA_CONDUITS&&typeof VESDA_CONDUITS!=="undefined")VESDA_CONDUITS=p.VESDA_CONDUITS;if(p.MULTI_CONNECTORS&&typeof MULTI_CONNECTORS!=="undefined")MULTI_CONNECTORS=p.MULTI_CONNECTORS;
if(p.ARCH_WALLS)ARCH_WALLS=p.ARCH_WALLS;if(p.ARCH_DOORS)ARCH_DOORS=p.ARCH_DOORS;if(p.ARCH_WINDOWS)ARCH_WINDOWS=p.ARCH_WINDOWS;
if(p.ARCH_FLOORS)ARCH_FLOORS=p.ARCH_FLOORS;if(p.ARCH_CEILINGS)ARCH_CEILINGS=p.ARCH_CEILINGS;if(p.ARCH_ROOFS)ARCH_ROOFS=p.ARCH_ROOFS;
if(p.ARCH_FALSECEILS)ARCH_FALSECEILS=p.ARCH_FALSECEILS;if(p.ARCH_STAIRS)ARCH_STAIRS=p.ARCH_STAIRS;if(p.ARCH_OPENINGS)ARCH_OPENINGS=p.ARCH_OPENINGS;if(p.ARCH_PAINT_AREAS)ARCH_PAINT_AREAS=p.ARCH_PAINT_AREAS;if(p.ARCH_SURFACES)ARCH_SURFACES=p.ARCH_SURFACES;if(p.archSurfaceCounter)archSurfaceCounter=p.archSurfaceCounter;if(p.ARCH_FLOOR_HT)ARCH_FLOOR_HT=p.ARCH_FLOOR_HT;
if(p.SKETCH_STROKES)SKETCH_STROKES=p.SKETCH_STROKES;
if(p.SECTION_LINES&&typeof _sectionLines!=="undefined")_sectionLines=p.SECTION_LINES;if(p.sectionCounter&&typeof _sectionCounter!=="undefined")_sectionCounter=p.sectionCounter;
if(p.northArrow)restoreNorthArrowState(p.northArrow);
if(p.MEP_LEGEND){MEP_LEGEND.x=p.MEP_LEGEND.x||80;MEP_LEGEND.y=p.MEP_LEGEND.y||80;MEP_LEGEND.visible=!!p.MEP_LEGEND.visible;MEP_LEGEND.scale=p.MEP_LEGEND.scale||1.0;MEP_LEGEND.placed=MEP_LEGEND.visible;}
if(p.ARCH_LEGEND){ARCH_LEGEND.x=p.ARCH_LEGEND.x||40;ARCH_LEGEND.y=p.ARCH_LEGEND.y||40;ARCH_LEGEND.visible=!!p.ARCH_LEGEND.visible;ARCH_LEGEND.scale=p.ARCH_LEGEND.scale||1.0;ARCH_LEGEND.placed=ARCH_LEGEND.visible;}
if(p.LEGEND_PROJECT){LEGEND_PROJECT.client=p.LEGEND_PROJECT.client||'';LEGEND_PROJECT.project=p.LEGEND_PROJECT.project||'';LEGEND_PROJECT.location=p.LEGEND_PROJECT.location||'';LEGEND_PROJECT.date=p.LEGEND_PROJECT.date||'';LEGEND_PROJECT.drawnBy=p.LEGEND_PROJECT.drawnBy||'';LEGEND_PROJECT.checkedBy=p.LEGEND_PROJECT.checkedBy||'';LEGEND_PROJECT.revNo=p.LEGEND_PROJECT.revNo||'R0';LEGEND_PROJECT.application=p.LEGEND_PROJECT.application||'';LEGEND_PROJECT.dwgNo=p.LEGEND_PROJECT.dwgNo||'';}
if(p.ductLabelSize){ductLabelSize=p.ductLabelSize;ductSubLabelSize=Math.max(ductLabelSize-1,3);document.getElementById('lblSzIn').value=ductLabelSize;}
if(p.MEP_LABEL){Object.keys(p.MEP_LABEL).forEach(function(k){if(MEP_LABEL[k]){MEP_LABEL[k].size=p.MEP_LABEL[k].size||MEP_LABEL[k].size;MEP_LABEL[k].sub=p.MEP_LABEL[k].sub||MEP_LABEL[k].sub;MEP_LABEL[k].show=p.MEP_LABEL[k].show!==undefined?p.MEP_LABEL[k].show:true;}});}
if(p.activeSvc){switchService(p.activeSvc);}
sanitizeData();D.forEach(d=>rcD(d));uSt();uSch();draw();alert('\u2713 Loaded V'+(p.v||'?')+' | '+
(p.D?p.D.length:0)+' ducts, '+
(p.PP?p.PP.length:0)+' pipes, '+
(p.PX?p.PX.length:0)+' fixtures'+
(p.VRF_DATA?' + VRF':'')+
(p.ARCH_WALLS&&p.ARCH_WALLS.length?' + Arch':''));}catch(err){alert('Load Error: '+err.message+'\n\nPlease check:\n1. File must be .json (not .html)\n2. File must be saved from MEP Design Suite\n3. Try re-saving from the version that created it');console.error('Load error:',err);}};r.readAsText(f);e.target.value='';}
// Restore saved scale from localStorage
const _savedPpm=localStorage.getItem('hvacSavedPpm');
if(_savedPpm&&parseFloat(_savedPpm)>0){ppm=parseFloat(_savedPpm);document.getElementById('scI').textContent=ppm.toFixed(1)+'px/m';}

// ═══ AUTO-SAVE & RECOVER ═══
function autoSaveProject(){
try{
var p=buildProjectData();
localStorage.setItem('mep_autosave',JSON.stringify(p));
localStorage.setItem('mep_autosave_time',new Date().toISOString());
}catch(e){console.warn('Auto-save failed:',e);}
}
function recoverAutoSave(){
try{
var raw=localStorage.getItem('mep_autosave');
if(!raw)return false;
var ts=localStorage.getItem('mep_autosave_time')||'unknown';
if(!confirm('🔄 Auto-saved project found from '+ts+'.\n\nRecover this drawing?'))return false;
var p=JSON.parse(raw);
D=p.D||[];IT=p.IT||[];TX=p.TX||[];PP=p.PP||[];PF=p.PF||[];PX=p.PX||[];PV=p.PV||[];
MEAS=p.MEAS||[];AREAS=p.AREAS||[];ZONES=p.ZONES||[];
RISERS=p.RISERS||[];FLOW_ARROWS=p.FLOW_ARROWS||[];PIPE_DROPS=p.PIPE_DROPS||[];
EQ_GT=p.EQ_GT||[];EQ_LS=p.EQ_LS||[];DF=p.DF||[];
ctr=p.ctr||ctr;iCtr=p.iCtr||1;txCtr=p.txCtr||1;
if(p.ppm)ppm=p.ppm;if(p.zm)zm=p.zm;
if(p.panX!==undefined)panX=p.panX;if(p.panY!==undefined)panY=p.panY;
if(p.gridOn!==undefined)gridOn=p.gridOn;if(p.gridSp)gridSp=p.gridSp;
if(p.EL_SOCKETS)EL_SOCKETS=p.EL_SOCKETS;if(p.EL_DBS)EL_DBS=p.EL_DBS;
if(p.EL_PANELS)EL_PANELS=p.EL_PANELS;if(p.EL_RACEWAYS)EL_RACEWAYS=p.EL_RACEWAYS;
if(p.EL_CTRAYS)EL_CTRAYS=p.EL_CTRAYS;if(p.EL_CIRCUITS)EL_CIRCUITS=p.EL_CIRCUITS;
if(p.EL_JBOXES)EL_JBOXES=p.EL_JBOXES;if(p.EL_CEILTRUNKS)EL_CEILTRUNKS=p.EL_CEILTRUNKS;if(p.ELEV_MARKERS)ELEV_MARKERS=p.ELEV_MARKERS;if(p.elIdCounter)elIdCounter=p.elIdCounter;
if(p.LV_DEVICES)LV_DEVICES=p.LV_DEVICES;if(p.lvIdCounter)lvIdCounter=p.lvIdCounter;
if(p.EL_ANNOTATIONS)EL_ANNOTATIONS=p.EL_ANNOTATIONS;
if(p.REF_LINES)REF_LINES=p.REF_LINES;if(p.refLineCounter)refLineCounter=p.refLineCounter;
if(p.ARCH_WALLS)ARCH_WALLS=p.ARCH_WALLS;if(p.ARCH_DOORS)ARCH_DOORS=p.ARCH_DOORS;
if(p.ARCH_WINDOWS)ARCH_WINDOWS=p.ARCH_WINDOWS;if(p.ARCH_FLOORS)ARCH_FLOORS=p.ARCH_FLOORS;
if(p.ARCH_CEILINGS)ARCH_CEILINGS=p.ARCH_CEILINGS;if(p.ARCH_ROOFS)ARCH_ROOFS=p.ARCH_ROOFS;
if(p.ARCH_FALSECEILS)ARCH_FALSECEILS=p.ARCH_FALSECEILS;if(p.ARCH_STAIRS)ARCH_STAIRS=p.ARCH_STAIRS;
if(p.ARCH_OPENINGS)ARCH_OPENINGS=p.ARCH_OPENINGS;if(p.ARCH_PAINT_AREAS)ARCH_PAINT_AREAS=p.ARCH_PAINT_AREAS;
if(p.SKETCH_STROKES)SKETCH_STROKES=p.SKETCH_STROKES;
if(p.VRF_DATA)vrfDeserialize(p.VRF_DATA);if(p.LV_LOOPS&&typeof LV_LOOPS!=="undefined")LV_LOOPS=p.LV_LOOPS;if(p._lvLoopCounter&&typeof _lvLoopCounter!=="undefined")_lvLoopCounter=p._lvLoopCounter;if(p.GAS_PIPES&&typeof GAS_PIPES!=="undefined")GAS_PIPES=p.GAS_PIPES;if(p.VESDA_CONDUITS&&typeof VESDA_CONDUITS!=="undefined")VESDA_CONDUITS=p.VESDA_CONDUITS;if(p.MULTI_CONNECTORS&&typeof MULTI_CONNECTORS!=="undefined")MULTI_CONNECTORS=p.MULTI_CONNECTORS;
if(p.SECTION_LINES&&typeof _sectionLines!=="undefined")_sectionLines=p.SECTION_LINES;if(p.sectionCounter)_sectionCounter=p.sectionCounter;
if(p.pipeCounter)pipeCounter=p.pipeCounter;if(p.pipeFitCounter)pipeFitCounter=p.pipeFitCounter;
if(p.pipeFixCounter)pipeFixCounter=p.pipeFixCounter;if(p.valveCounter)valveCounter=p.valveCounter;
if(p.ductLabelSize)ductLabelSize=p.ductLabelSize;if(p.MEP_LABEL)MEP_LABEL=p.MEP_LABEL;
document.getElementById('cMode').textContent='✅ Recovered auto-saved project from '+ts;
sanitizeData();draw();uSt();return true;
}catch(e){console.error('Recovery failed:',e);return false;}
}
// Try to recover on empty canvas — deferred to ensure all vars are initialized
setTimeout(function(){
  if(!D.length&&!IT.length&&!PP.length&&!PX.length&&!(typeof EL_SOCKETS!=='undefined'&&EL_SOCKETS&&EL_SOCKETS.length)){
    recoverAutoSave();
  }
},50);
// Auto-save every 60 seconds
setInterval(autoSaveProject,60000);
// Also save before page unload
window.addEventListener('beforeunload',function(){autoSaveProject();});

draw();uSt();

// =============================================
// PLUMBING / PIPING SYSTEM
// =============================================

// Piping system definitions with colors
const PIPE_SYS={
CWS:{name:'Cold Water Supply',abbr:'CWS',col:'#1565C0',dash:[],lw:0.5,runH:3000,isSupply:true},
HWS:{name:'Hot Water Supply',abbr:'HWS',col:'#c62828',dash:[],lw:1.0,runH:2800,isSupply:true},
HWR:{name:'Hot Water Return',abbr:'HWR',col:'#E65100',dash:[8,4],lw:1.0,runH:2800,isSupply:true},
DOM:{name:'Domestic Water',abbr:'DOM',col:'#2E7D32',dash:[],lw:1.0,runH:3000,isSupply:true},
FLS:{name:'Flushing/Flush Line',abbr:'FLS',col:'#00838F',dash:[],lw:1.0,runH:3100,isSupply:true},
FWS:{name:'Fire Water Supply',abbr:'FWS',col:'#D32F2F',dash:[],lw:1.0,runH:3100,isSupply:true},
WST:{name:'Waste Water',abbr:'WST',col:'#6D4C41',dash:[],lw:1.0,runH:0,isSupply:false,isPlumb:true,fillCol:'rgba(109,76,65,0.15)'},
SOL:{name:'Soil',abbr:'SOL',col:'#37474F',dash:[],lw:1.0,runH:0,isSupply:false,isPlumb:true,fillCol:'rgba(55,71,79,0.18)'},
VNT:{name:'Vent',abbr:'VNT',col:'#78909C',dash:[6,3],lw:1.0,runH:3500,isSupply:false,isPlumb:true,fillCol:'rgba(120,144,156,0.10)'},
RWP:{name:'Rain Water',abbr:'RWP',col:'#0277BD',dash:[8,3,2,3],lw:1.0,runH:0,isSupply:false,isPlumb:true,fillCol:'rgba(2,119,189,0.12)'},
CHWS:{name:'Chilled Water Supply',abbr:'CHWS',col:'#00BCD4',dash:[],lw:1.0,runH:3000,isSupply:true},
CHWR:{name:'Chilled Water Return',abbr:'CHWR',col:'#26C6DA',dash:[8,4],lw:1.0,runH:3000,isSupply:true},
DRN:{name:'Drain',abbr:'DRN',col:'#795548',dash:[6,3],lw:1.0,runH:0,isSupply:false,isPlumb:true,fillCol:'rgba(121,85,72,0.12)'},
// ═══ VRV/VRF REFRIGERANT PIPING SYSTEMS ═══
REF_L:{name:'Ref Liquid Pipe',abbr:'LQ',col:'#E91E63',dash:[],lw:1.0,runH:3200,isSupply:true,isRef:true},
REF_S:{name:'Ref Suction Pipe',abbr:'SC',col:'#9C27B0',dash:[],lw:1.0,runH:3200,isSupply:false,isRef:true},
REF_D:{name:'VRF Drain Pipe',abbr:'VD',col:'#795548',dash:[4,3],lw:1.0,runH:2800,isSupply:false,isRef:true},
// ═══ FIRE FIGHTING SYSTEMS ═══
FSM:{name:'Fire Sprinkler Main',abbr:'FSM',col:'#D50000',dash:[],lw:1.0,runH:3500,isSupply:true,isFire:true},
FSB:{name:'Fire Sprinkler Branch',abbr:'FSB',col:'#FF1744',dash:[],lw:1.0,runH:3500,isSupply:true,isFire:true},
FP:{name:'Fire Pipe Test (Fresh)',abbr:'FP',col:'#FF6F00',dash:[],lw:1.0,runH:3500,isSupply:true,isFire:true,isTestPipe:true},
FSD:{name:'Fire Sprinkler Drop',abbr:'FSD',col:'#FF5252',dash:[],lw:1.0,runH:2700,isSupply:true,isFire:true},
FHM:{name:'Fire Hydrant Main',abbr:'FHM',col:'#B71C1C',dash:[],lw:1.0,runH:3000,isSupply:true,isFire:true},
FHB:{name:'Fire Hydrant Branch',abbr:'FHB',col:'#C62828',dash:[],lw:1.0,runH:3000,isSupply:true,isFire:true},
FST:{name:'Fire Standpipe',abbr:'FST',col:'#880E4F',dash:[],lw:1.0,runH:0,isSupply:true,isFire:true}
};

// ═══════════════════════════════════════════════════════════════
// ═══ 2D DOUBLE-LINE PIPE VIEW — COMPLETE ENGINE ═════════════
// ═══ Fire + Plumbing | Auto-Fittings | Auto-Connect ═════════
// ═══════════════════════════════════════════════════════════════
var _pipe2DMode=false;
var _pipe2DScale=3.0;
var _ctray2DScale=1.2; // Visual width multiplier — reduced from 3.0 to realistic scale
var _PIPE_ID_2D={15:13,20:17.5,25:22,32:29,40:36,50:47,65:60,80:73,100:97,125:122,150:147,200:197,250:247,300:297};
var _junctionMap={};

// ═══════════════════════════════════════════════════════════════
// ═══ PLUMBING FITTING PICKER — Realistic SWR/PVC fittings ═══
// ═══════════════════════════════════════════════════════════════
function showPlumbFitPicker(){
  var curSys=tool.s||'WST';
  var sysInfo=PIPE_SYS[curSys]||{name:curSys,col:'#333'};
  // Group fittings by category
  var cats={
    bend:[],tee:[],yJoint:[],trap:[],clean:[],coupling:[],valve:[]
  };
  Object.keys(PIPE_FIT).forEach(function(k){
    var f=PIPE_FIT[k];
    if(!f.types||f.types.indexOf(curSys)<0)return;
    if(k.indexOf('elbow')>=0||k.indexOf('bend')>=0||k.indexOf('Bend')>=0)cats.bend.push({k:k,f:f});
    else if(k.indexOf('tee')>=0||k==='sweepTee'||k==='comboYTee')cats.tee.push({k:k,f:f});
    else if(k.indexOf('y')>=0||k.indexOf('Y')>=0||k==='yJoint'||k==='doubleY'||k==='reducingY')cats.yJoint.push({k:k,f:f});
    else if(k.indexOf('Trap')>=0||k.indexOf('trap')>=0||k.indexOf('gully')>=0||k.indexOf('nhani')>=0||k==='bottleTrap'||k==='runTrap')cats.trap.push({k:k,f:f});
    else if(k.indexOf('clean')>=0||k.indexOf('Clean')>=0||k==='inspPiece'||k==='doorBend')cats.clean.push({k:k,f:f});
    else if(k.indexOf('valve')>=0)cats.valve.push({k:k,f:f});
    else cats.coupling.push({k:k,f:f});
  });
  var h='<div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;padding:0;width:520px;max-height:80vh;overflow-y:auto;z-index:10001;box-shadow:0 12px 40px rgba(0,0,0,0.4);font-family:Outfit">';
  h+='<div style="background:linear-gradient(135deg,'+sysInfo.col+','+sysInfo.col+'cc);color:#fff;padding:14px 18px;border-radius:12px 12px 0 0;display:flex;align-items:center;justify-content:between">';
  h+='<span style="font-size:1.1rem;font-weight:700">🔧 Plumbing Fittings — '+sysInfo.name+'</span>';
  h+='<span onclick="this.parentElement.parentElement.remove();document.getElementById(\'_plumbFitOvl\')&&document.getElementById(\'_plumbFitOvl\').remove()" style="margin-left:auto;cursor:pointer;font-size:1.3rem;opacity:0.8">✕</span></div>';
  // System selector
  h+='<div style="padding:8px 14px;background:#f5f5f5;border-bottom:1px solid #e0e0e0;display:flex;gap:4px;flex-wrap:wrap">';
  ['WST','SOL','VNT','RWP','DRN','CWS','HWS'].forEach(function(s){
    var si=PIPE_SYS[s]||{name:s,col:'#333'};
    h+='<button onclick="document.getElementById(\'_plumbFitOvl\')&&document.getElementById(\'_plumbFitOvl\').remove();this.parentElement.parentElement.remove();sPipe(\''+s+'\');showPlumbFitPicker()" style="padding:3px 8px;border-radius:4px;border:2px solid '+(s===curSys?si.col:'#ccc')+';background:'+(s===curSys?si.col:'#fff')+';color:'+(s===curSys?'#fff':si.col)+';font-size:0.7rem;font-weight:700;cursor:pointer">'+si.abbr+'</button>';
  });
  h+='</div>';
  // Fitting categories
  var catNames={bend:'↪ Bends',tee:'⊤ Tees',yJoint:'⋎ Y-Junctions',trap:'⊡ Traps',clean:'⊙ Cleanouts & Access',coupling:'═ Couplings & Adaptors',valve:'◇ Valves'};
  var catCols={bend:'#E65100',tee:'#1565C0',yJoint:'#2E7D32',trap:'#6A1B9A',clean:'#C62828',coupling:'#37474F',valve:'#00838F'};
  Object.keys(cats).forEach(function(ck){
    if(cats[ck].length===0)return;
    h+='<div style="padding:6px 14px"><div style="font-weight:700;color:'+(catCols[ck]||'#333')+';font-size:0.75rem;margin-bottom:4px;border-bottom:2px solid '+(catCols[ck]||'#ccc')+';padding-bottom:2px">'+(catNames[ck]||ck)+'</div>';
    h+='<div style="display:flex;flex-wrap:wrap;gap:4px">';
    cats[ck].forEach(function(item){
      h+='<button onclick="plcPlumbFit(\''+item.k+'\');document.getElementById(\'_plumbFitOvl\')&&document.getElementById(\'_plumbFitOvl\').remove();this.closest(\'[style*=position\\:fixed]\').remove()" style="padding:5px 10px;border:1.5px solid '+sysInfo.col+';border-radius:5px;background:#fff;color:#333;font-size:0.65rem;cursor:pointer;font-weight:600;min-width:60px;text-align:center" onmouseover="this.style.background=\''+sysInfo.col+'22\'" onmouseout="this.style.background=\'#fff\'">';
      h+='<span style="font-size:0.8rem">'+item.f.symbol+'</span><br>'+item.f.name+'</button>';
    });
    h+='</div></div>';
  });
  h+='<div style="padding:10px 14px;text-align:center;border-top:1px solid #e0e0e0;background:#fafafa;border-radius:0 0 12px 12px">';
  h+='<span style="font-size:0.65rem;color:#999">Ø'+document.getElementById("pbDia").value+'mm '+sysInfo.name+' — Click fitting → Click on canvas to place</span></div>';
  h+='</div>';
  // Overlay
  var ovl=document.createElement('div');ovl.id='_plumbFitOvl';
  ovl.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.4);z-index:10000';
  ovl.onclick=function(){ovl.remove();document.querySelectorAll('[style*="position:fixed"]').forEach(function(el){if(el.innerHTML&&el.innerHTML.indexOf('Plumbing Fittings')>-1)el.remove();});};
  document.body.appendChild(ovl);
  var d=document.createElement('div');d.innerHTML=h;document.body.appendChild(d.firstChild);
}

// Place a plumbing fitting — sets tool mode to place fitting on click
function plcPlumbFit(fitType){
  var curSys=tool.s||'WST';
  var sz=parseInt(document.getElementById('pbDia').value)||50;
  window._pendPlumbFit={type:fitType,sys:curSys,size:sz};
  var fitName=PIPE_FIT[fitType]?PIPE_FIT[fitType].name:fitType;
  document.getElementById('cMode').textContent='🔧 Place '+fitName+' ('+curSys+' Ø'+sz+') — Click to place, ESC to cancel';
}

// Handle canvas click for plumbing fitting placement
var _origCanvasClick_plumbFit=null;
function _checkPlumbFitPlace(e){
  if(!window._pendPlumbFit)return false;
  var rect=cv.getBoundingClientRect();
  var mx=(e.clientX-rect.left-panX)/zm;
  var my=(e.clientY-rect.top-panY)/zm;
  // Snap to nearest pipe endpoint or grid
  var sn=oSnap(mx,my,30);
  var px=sn?sn.x:mx,py=sn?sn.y:my;
  // Calculate angle from nearby pipe
  var bestAngle=0;
  var bestDist=Infinity;
  PP.forEach(function(p){
    if(!p.start||!p.end)return;
    var d1=Math.sqrt((px-p.start.x)**2+(py-p.start.y)**2);
    var d2=Math.sqrt((px-p.end.x)**2+(py-p.end.y)**2);
    var d=Math.min(d1,d2);
    if(d<bestDist){bestDist=d;bestAngle=Math.atan2(p.end.y-p.start.y,p.end.x-p.start.x);}
  });
  var fit=window._pendPlumbFit;
  PF.push({id:Date.now()+Math.random()*10000,tp:fit.type,sys:fit.sys,size:fit.size,
    x:px,y:py,_angle:bestAngle,lb:PIPE_FIT[fit.type]?PIPE_FIT[fit.type].name:fit.type,
    tag:'PF-'+String(pipeFitCounter++).padStart(2,'0')});
  var fitName=PIPE_FIT[fit.type]?PIPE_FIT[fit.type].name:fit.type;
  document.getElementById('cMode').textContent='✅ '+fitName+' placed at ('+Math.round(px)+','+Math.round(py)+') — Click to place another, ESC to stop';
  draw();
  return true;
}

function togglePipe2DMode(){

// ═══════════════════════════════════════════════════════════════
// ═══ VERTICAL PIPE CONNECTION — Up/Down from any pipe ════════
// ═══ Creates vertical pipe + tee fitting + drop/rise symbol ══
// ═══ Auto-detects and connects to fixtures ═══════════════════
// ═══════════════════════════════════════════════════════════════
function ctxVerticalPipeConnection(){
hideCtx();
var pipe=selPP||ctxTarget.pipe;
if(!pipe){alert('No pipe selected. Right-click on a pipe first.');return;}
var sys=PIPE_SYS[pipe.sys]||{name:pipe.sys,col:'#333',abbr:pipe.sys};
var pipeElev=pipe.elev||sys.runH||3000;
var pipeSize=pipe.size||25;

// Find click point (project onto pipe)
var cx2=window._ctxWorldX||((pipe.start.x+pipe.end.x)/2);
var cy2=window._ctxWorldY||((pipe.start.y+pipe.end.y)/2);
// Project click onto pipe line
var dx=pipe.end.x-pipe.start.x,dy=pipe.end.y-pipe.start.y;
var len2=dx*dx+dy*dy;
if(len2>0){var t=Math.max(0,Math.min(1,((cx2-pipe.start.x)*dx+(cy2-pipe.start.y)*dy)/len2));cx2=pipe.start.x+t*dx;cy2=pipe.start.y+t*dy;}

// Auto-detect nearby fixtures
var nearFx=[];
PX.forEach(function(fx){
  var fInfo=PLUMB_FIX[fx.fxType];if(!fInfo)return;
  if(fInfo._isSprinkler)return;
  var dist=Math.sqrt((cx2-fx.x)**2+(cy2-fx.y)**2);
  if(dist<150){
    var fxElev=fx.elev_mm||fInfo.elev_mm||0;
    nearFx.push({fx:fx,dist:dist,elev:fxElev,info:fInfo});
  }
});
nearFx.sort(function(a,b){return a.dist-b.dist;});

// Build dialog
var old=document.getElementById('vertConnPop');if(old)old.remove();
var m=document.createElement('div');m.id='vertConnPop';
m.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:14px;width:480px;max-height:85vh;overflow-y:auto;z-index:10001;box-shadow:0 16px 48px rgba(0,0,0,0.4);font-family:Outfit,sans-serif';
var h='<div style="background:linear-gradient(135deg,#6A1B9A,#4A148C);color:#fff;padding:14px 18px;border-radius:14px 14px 0 0;display:flex;align-items:center">';
h+='<span style="font-size:1.1rem;font-weight:700">⬍ Vertical Pipe Connection</span>';
h+='<span onclick="document.getElementById(\'vertConnPop\').remove()" style="margin-left:auto;cursor:pointer;font-size:1.3rem;opacity:0.8">✕</span></div>';

// Pipe info bar
h+='<div style="padding:10px 16px;background:#F3E5F5;border-bottom:1px solid #CE93D8;display:flex;gap:10px;flex-wrap:wrap;font-size:0.7rem">';
h+='<span style="background:'+sys.col+';color:#fff;padding:2px 8px;border-radius:4px;font-weight:700">'+sys.abbr+' Ø'+pipeSize+'</span>';
h+='<span><b>Pipe:</b> '+(pipe.tag||'—')+'</span>';
h+='<span><b>Run Elev:</b> '+pipeElev+' mm</span>';
h+='<span><b>Junction:</b> ('+Math.round(cx2)+', '+Math.round(cy2)+')</span></div>';

// Direction
h+='<div style="padding:12px 16px">';
h+='<div style="font-weight:700;font-size:0.8rem;color:#4A148C;margin-bottom:8px">① Direction</div>';
h+='<div style="display:flex;gap:8px">';
h+='<label style="flex:1;display:flex;align-items:center;gap:6px;padding:10px;border:2px solid #CE93D8;border-radius:8px;cursor:pointer;background:#F3E5F5" onclick="this.querySelector(\'input\').checked=true;vertConnUpdatePreview()">';
h+='<input type="radio" name="vcDir" value="down" checked> <span style="font-size:1.2rem">⤓</span> <b>Down</b> <span style="font-size:0.65rem;color:#666">(Drop to fixture / floor)</span></label>';
h+='<label style="flex:1;display:flex;align-items:center;gap:6px;padding:10px;border:2px solid #CE93D8;border-radius:8px;cursor:pointer" onclick="this.querySelector(\'input\').checked=true;vertConnUpdatePreview()">';
h+='<input type="radio" name="vcDir" value="up"> <span style="font-size:1.2rem">⤒</span> <b>Up</b> <span style="font-size:0.65rem;color:#666">(Riser to upper floor)</span></label>';
h+='</div>';

// Target elevation
h+='<div style="font-weight:700;font-size:0.8rem;color:#4A148C;margin:12px 0 6px">② Target Elevation</div>';
h+='<div style="display:flex;gap:8px;align-items:center">';
h+='<div style="flex:1"><label style="font-size:0.65rem;color:#666">Target Level (mm from FFL)</label>';
h+='<input type="number" id="vcTargetElev" value="0" min="-5000" max="30000" step="100" style="width:100%;padding:6px 10px;border:2px solid #CE93D8;border-radius:6px;font-size:0.85rem;font-weight:700;font-family:JetBrains Mono" onchange="vertConnUpdatePreview()"></div>';
h+='<div style="flex:1"><label style="font-size:0.65rem;color:#666">Pipe Run Elevation (mm)</label>';
h+='<input type="number" id="vcPipeElev" value="'+pipeElev+'" readonly style="width:100%;padding:6px 10px;border:1px solid #ddd;border-radius:6px;font-size:0.85rem;background:#f5f5f5;color:#666;font-family:JetBrains Mono"></div>';
h+='</div>';
h+='<div id="vcLengthPreview" style="margin-top:6px;padding:6px 10px;background:#E8F5E9;border-radius:6px;font-size:0.75rem;font-weight:700;color:#2E7D32">↕ Vertical Length: '+pipeElev+' mm ('+((pipeElev)/1000).toFixed(2)+' m)</div>';

// Pipe size for vertical
h+='<div style="font-weight:700;font-size:0.8rem;color:#4A148C;margin:12px 0 6px">③ Vertical Pipe Size</div>';
h+='<div style="display:flex;gap:8px;align-items:center">';
h+='<select id="vcPipeSize" style="flex:1;padding:6px 10px;border:2px solid #CE93D8;border-radius:6px;font-size:0.8rem;font-family:JetBrains Mono">';
[15,20,25,32,40,50,65,75,80,100,110,125,150,160,200,250,300].forEach(function(s){
  h+='<option value="'+s+'"'+(s===parseInt(pipeSize)?' selected':'')+'>Ø'+s+' mm</option>';
});
h+='</select>';
h+='<label style="display:flex;align-items:center;gap:4px;font-size:0.7rem"><input type="checkbox" id="vcAddReducer" '+(true?'':'checked')+'> Add reducer (if size differs)</label></div>';

// Fitting at junction
h+='<div style="font-weight:700;font-size:0.8rem;color:#4A148C;margin:12px 0 6px">④ Junction Fitting</div>';
h+='<div style="display:flex;gap:6px;flex-wrap:wrap">';
h+='<label style="display:flex;align-items:center;gap:4px;padding:6px 10px;border:1.5px solid #CE93D8;border-radius:6px;cursor:pointer;font-size:0.7rem" onclick="this.querySelector(\'input\').checked=true"><input type="radio" name="vcFit" value="tee" checked> ⊤ Tee</label>';
h+='<label style="display:flex;align-items:center;gap:4px;padding:6px 10px;border:1.5px solid #CE93D8;border-radius:6px;cursor:pointer;font-size:0.7rem" onclick="this.querySelector(\'input\').checked=true"><input type="radio" name="vcFit" value="yJoint"> ⋎ Y-Joint</label>';
h+='<label style="display:flex;align-items:center;gap:4px;padding:6px 10px;border:1.5px solid #CE93D8;border-radius:6px;cursor:pointer;font-size:0.7rem" onclick="this.querySelector(\'input\').checked=true"><input type="radio" name="vcFit" value="cross"> + Cross</label>';
h+='<label style="display:flex;align-items:center;gap:4px;padding:6px 10px;border:1.5px solid #CE93D8;border-radius:6px;cursor:pointer;font-size:0.7rem" onclick="this.querySelector(\'input\').checked=true"><input type="radio" name="vcFit" value="none"> ○ None</label>';
h+='</div>';

// Nearby fixtures
if(nearFx.length>0){
  h+='<div style="font-weight:700;font-size:0.8rem;color:#4A148C;margin:12px 0 6px">⑤ Auto-Connect to Fixture</div>';
  h+='<div style="max-height:140px;overflow-y:auto;border:1px solid #e0e0e0;border-radius:6px">';
  h+='<label style="display:flex;align-items:center;gap:6px;padding:6px 10px;border-bottom:1px solid #f0f0f0;cursor:pointer;font-size:0.7rem"><input type="radio" name="vcFixture" value="none" checked> <span style="color:#999">No fixture connection</span></label>';
  nearFx.forEach(function(nf,ni){
    h+='<label style="display:flex;align-items:center;gap:6px;padding:6px 10px;border-bottom:1px solid #f0f0f0;cursor:pointer;font-size:0.7rem" onclick="this.querySelector(\'input\').checked=true;document.getElementById(\'vcTargetElev\').value='+(nf.elev||0)+';vertConnUpdatePreview()">';
    h+='<input type="radio" name="vcFixture" value="'+ni+'"> ';
    h+='<span style="font-weight:600">'+nf.info.name+'</span> ';
    h+='<span style="color:#666">('+nf.fx.tag+' | '+Math.round(nf.dist)+'px | elev: '+(nf.elev||0)+'mm)</span></label>';
  });
  h+='</div>';
}

// Actions
h+='<div style="margin-top:14px;display:flex;gap:8px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'vertConnPop\').remove()" style="padding:8px 18px;background:#eee;border:none;border-radius:6px;cursor:pointer;font-size:0.8rem">Cancel</button>';
h+='<button onclick="executeVerticalConnection()" style="padding:8px 22px;background:linear-gradient(135deg,#6A1B9A,#4A148C);color:#fff;border:none;border-radius:6px;cursor:pointer;font-size:0.85rem;font-weight:700;box-shadow:0 3px 8px rgba(106,27,154,0.3)">⬍ Create Connection</button>';
h+='</div></div>';

m.innerHTML=h;
// Store context
m._vcData={pipe:pipe,jx:cx2,jy:cy2,nearFx:nearFx,pipeElev:pipeElev};
document.body.appendChild(m);
}

function vertConnUpdatePreview(){
  var pop=document.getElementById('vertConnPop');if(!pop)return;
  var dir=document.querySelector('input[name="vcDir"]:checked').value;
  var target=parseInt(document.getElementById('vcTargetElev').value)||0;
  var pipeElev=parseInt(document.getElementById('vcPipeElev').value)||3000;
  var vLen=Math.abs(pipeElev-target);
  var pre=document.getElementById('vcLengthPreview');
  if(pre){
    pre.innerHTML='↕ Vertical Length: <b>'+vLen+' mm</b> ('+(vLen/1000).toFixed(2)+' m) — '+(dir==='down'?'⤓ Going DOWN from '+pipeElev+' to '+target:'⤒ Going UP from '+pipeElev+' to '+target)+' mm';
    pre.style.background=(vLen<50)?'#FFF3E0':'#E8F5E9';
    pre.style.color=(vLen<50)?'#E65100':'#2E7D32';
  }
}

function executeVerticalConnection(){
  var pop=document.getElementById('vertConnPop');if(!pop)return;
  var data=pop._vcData;if(!data)return;
  
  var pipe=data.pipe;
  var jx=data.jx,jy=data.jy;
  var sys=PIPE_SYS[pipe.sys]||{name:pipe.sys,col:'#333'};
  var dir=document.querySelector('input[name="vcDir"]:checked').value;
  var targetElev=parseInt(document.getElementById('vcTargetElev').value)||0;
  var pipeElev=data.pipeElev;
  var vertSize=parseInt(document.getElementById('vcPipeSize').value)||pipe.size||25;
  var fitType=(document.querySelector('input[name="vcFit"]:checked')||{}).value||'tee';
  var addReducer=document.getElementById('vcAddReducer').checked&&vertSize!==parseInt(pipe.size);
  var fxRadio=document.querySelector('input[name="vcFixture"]:checked');
  var fxIdx=(fxRadio&&fxRadio.value!=='none')?parseInt(fxRadio.value):-1;
  var targetFx=(fxIdx>=0&&data.nearFx[fxIdx])?data.nearFx[fxIdx]:null;
  
  var vLen=Math.abs(pipeElev-targetElev);
  if(vLen<10){alert('Vertical length too short ('+vLen+'mm). Adjust target elevation.');return;}
  
  svU(); // Save undo
  
  // ── 1. Place junction fitting at connection point ──
  if(fitType!=='none'){
    var pipeAng=Math.atan2(pipe.end.y-pipe.start.y,pipe.end.x-pipe.start.x);
    PF.push({
      id:Date.now()+1,tp:fitType,sys:pipe.sys,size:Math.max(parseInt(pipe.size),vertSize),
      x:jx,y:jy,_angle:pipeAng,
      lb:(PIPE_FIT[fitType]?PIPE_FIT[fitType].name:fitType),
      tag:'PF-'+String(pipeFitCounter++).padStart(2,'0'),
      _vertConn:true
    });
  }
  
  // ── 2. Create vertical pipe ──
  // On plan view, vertical pipe is shown as a short stub pointing toward fixture (or just a dot)
  var stubLen=25; // Short stub in plan to indicate vertical
  var stubEndX=jx,stubEndY=jy+stubLen;
  if(targetFx){
    // Point toward fixture
    var fdx=targetFx.fx.x-jx,fdy=targetFx.fx.y-jy;
    var fd=Math.sqrt(fdx*fdx+fdy*fdy);
    if(fd>5){stubEndX=jx+(fdx/fd)*stubLen;stubEndY=jy+(fdy/fd)*stubLen;}
  }
  
  var vertPipeTag='P-'+String(pipeCounter++).padStart(3,'0');
  var newPipe={
    id:Date.now()+2,
    start:{x:jx,y:jy},end:{x:stubEndX,y:stubEndY},
    sys:pipe.sys,size:vertSize,
    elev:dir==='down'?targetElev:pipeElev,
    tag:vertPipeTag,
    _isVertical:true,
    _vertDir:dir,
    _vertFromElev:pipeElev,
    _vertToElev:targetElev,
    _vertLength:vLen,
    _vertParent:pipe.tag,
    _connFixture:targetFx?targetFx.fx.tag:null
  };
  PP.push(newPipe);
  
  // ── 3. Place drop/rise symbol ──
  PIPE_DROPS.push({
    id:Date.now()+3,
    x:jx,y:jy,
    dir:dir,
    height:vLen,
    sys:pipe.sys,
    size:vertSize,
    _vertPipe:vertPipeTag,
    _fromElev:pipeElev,
    _toElev:targetElev,
    _toFixture:targetFx?targetFx.fx.tag:null
  });
  
  // ── 4. Add reducer if sizes differ ──
  if(addReducer&&vertSize!==parseInt(pipe.size)){
    PF.push({
      id:Date.now()+4,tp:'reducer',sys:pipe.sys,
      size:Math.max(parseInt(pipe.size),vertSize),
      x:jx,y:jy,_angle:Math.PI/2,
      lb:'Reducer '+pipe.size+'→'+vertSize,
      tag:'PF-'+String(pipeFitCounter++).padStart(2,'0'),
      _vertConn:true
    });
  }
  
  // ── 5. Connect to fixture if selected ──
  if(targetFx){
    var fx=targetFx.fx;
    // Create connecting pipe from stub end to fixture
    var connPipeTag='P-'+String(pipeCounter++).padStart(3,'0');
    PP.push({
      id:Date.now()+5,
      start:{x:stubEndX,y:stubEndY},end:{x:fx.x,y:fx.y},
      sys:pipe.sys,size:vertSize,
      elev:targetElev,
      tag:connPipeTag,
      _vertConnPipe:true,
      _connFixture:fx.tag
    });
    
    // Add elbow at stub end if fixture is not directly below
    var fxDist=Math.sqrt((fx.x-jx)**2+(fx.y-jy)**2);
    if(fxDist>30){
      PF.push({
        id:Date.now()+6,tp:'elbow90',sys:pipe.sys,size:vertSize,
        x:stubEndX,y:stubEndY,_angle:Math.atan2(fx.y-stubEndY,fx.x-stubEndX),
        lb:'90° Elbow',tag:'PF-'+String(pipeFitCounter++).padStart(2,'0'),
        _vertConn:true
      });
    }
  }
  
  // Close dialog
  pop.remove();
  
  // Summary
  var summary='✅ Vertical '+(dir==='down'?'Drop':'Rise')+' created: '+pipe.sys+' Ø'+vertSize+' | '+vLen+'mm ('+(vLen/1000).toFixed(2)+'m)';
  if(targetFx)summary+=' → Connected to '+targetFx.info.name+' ('+targetFx.fx.tag+')';
  summary+=' | Junction: '+(fitType!=='none'?(PIPE_FIT[fitType]?PIPE_FIT[fitType].name:fitType):'—');
  document.getElementById('cMode').textContent=summary;
  
  uSch();draw();
}

// ═══ ENHANCED PIPE_DROPS RENDERING — Now shows lengths ═══
var _origDrawPipeDrop=typeof drawPipeDrop==='function'?drawPipeDrop:null;
// Override drawPipeDrop to show vertical length
var drawPipeDropEnhanced=function(pd){
  if(typeof PIPE_SYS==='undefined')return;
  cx.save();
  var sys=PIPE_SYS[pd.sys];
  if(!sys)sys={col:'#6A1B9A'};
  cx.translate(pd.x,pd.y);
  var r=10/zm;
  var isDown=pd.dir==='down';
  var col=sys.col;
  
  // Outer circle with system color
  cx.strokeStyle=col;cx.lineWidth=2/zm;
  cx.beginPath();cx.arc(0,0,r,0,Math.PI*2);cx.stroke();
  cx.fillStyle='rgba(255,255,255,0.9)';cx.fill();
  
  if(isDown){
    // X pattern for drop (going down)
    cx.strokeStyle=col;cx.lineWidth=1.8/zm;
    cx.beginPath();cx.moveTo(-r*0.45,-r*0.45);cx.lineTo(r*0.45,r*0.45);
    cx.moveTo(r*0.45,-r*0.45);cx.lineTo(-r*0.45,r*0.45);cx.stroke();
  }else{
    // Dot pattern for rise (going up)
    cx.fillStyle=col;cx.beginPath();cx.arc(0,0,r*0.3,0,Math.PI*2);cx.fill();
  }
  
  // Arrow indicator
  cx.fillStyle=col;cx.strokeStyle=col;cx.lineWidth=1.2/zm;
  if(isDown){
    cx.beginPath();cx.moveTo(0,r+2/zm);cx.lineTo(-3/zm,r-2/zm);cx.lineTo(3/zm,r-2/zm);cx.closePath();cx.fill();
  }else{
    cx.beginPath();cx.moveTo(0,-r-2/zm);cx.lineTo(-3/zm,-r+2/zm);cx.lineTo(3/zm,-r+2/zm);cx.closePath();cx.fill();
  }
  
  // Height label
  if(pd.height||pd._vertLength){
    var ht=pd.height||pd._vertLength||0;
    cx.font='bold '+Math.max(5,6/zm)+'px JetBrains Mono';
    cx.textAlign='left';cx.textBaseline='middle';cx.fillStyle=col;
    var htText=(ht>=1000)?((ht/1000).toFixed(1)+'m'):(ht+'mm');
    // Background
    var tw=cx.measureText(htText).width;
    cx.fillStyle='rgba(255,255,255,0.85)';
    cx.fillRect(r+3/zm,-4/zm,tw+4/zm,8/zm);
    cx.fillStyle=col;
    cx.fillText(htText,r+5/zm,0);
  }
  
  // Size label  
  if(pd.size){
    cx.font=Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';
    cx.textAlign='center';cx.textBaseline='top';cx.fillStyle=col;
    cx.fillText('Ø'+pd.size,0,r+6/zm);
  }
  
  // Connected fixture indicator
  if(pd._toFixture){
    cx.fillStyle='#2E7D32';cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px Outfit';
    cx.textAlign='center';cx.textBaseline='bottom';
    cx.fillText('→'+pd._toFixture,0,-r-3/zm);
  }
  
  cx.restore();
};
// Replace the drawPipeDrop function
drawPipeDrop=drawPipeDropEnhanced;

// Toolbar button trigger — uses currently selected pipe
function ctxVerticalPipeFromToolbar(){
  if(!selPP){
    alert('Select a pipe first (click on a pipe), then press ⬍ Vert to create a vertical connection.');
    return;
  }
  // Set context world coords to pipe midpoint
  window._ctxWorldX=(selPP.start.x+selPP.end.x)/2;
  window._ctxWorldY=(selPP.start.y+selPP.end.y)/2;
  ctxVerticalPipeConnection();
}
  _pipe2DMode=!_pipe2DMode;
  var btn=document.getElementById('btn2DPipe');
  if(btn){
    btn.style.background=_pipe2DMode?'linear-gradient(135deg,#D50000,#B71C1C)':'#283593';
    btn.style.color='#fff';
    btn.textContent=_pipe2DMode?'🔧2D ON':'🔧2D Pipes';
  }
  if(_pipe2DMode){
    _build2DJunctionMap(true);
    document.getElementById('cMode').textContent='🔧 2D Double-Line View — Pipe widths + auto-fittings | Scale: '+_pipe2DScale.toFixed(1)+'x | Click button to toggle OFF';
  }else{
    document.getElementById('cMode').textContent='📏 Single-Line View restored';
  }
  draw();
}

function adjust2DScale(){
  var v=prompt('Pipe width scale (1.0=true, 3.0=default, 6.0=wide):',_pipe2DScale);
  if(v===null)return;
  var n=parseFloat(v);
  if(isNaN(n)||n<0.5||n>10){alert('Enter 0.5-10');return;}
  _pipe2DScale=n;
  if(_pipe2DMode){_build2DJunctionMap();draw();}
}

// ═══ PIPE HALF-WIDTH — Size-proportional with minimum visibility ═══
function _p2dHW(sizeMM,z){
  var id=_PIPE_ID_2D[sizeMM]||sizeMM||25;
  var _z=z||zm||1;
  var realHW=(id/2/1000)*ppm*_pipe2DScale;
  var ratio=id/22;
  var minHW=(2.5+ratio*1.5)/_z;
  return Math.min(Math.max(realHW,minHW),30/_z);
}

// ═══ JUNCTION MAP — Auto-detect all pipe connections ═══
function _build2DJunctionMap(verbose){
  _junctionMap={};
  var SNAP=35;
  var nodes={};
  
  PP.forEach(function(p){
    if(!PIPE_SYS[p.sys])return;
    var sys=PIPE_SYS[p.sys];
    if(sys.isRef)return;
    // Fire drops render separately via _draw2DFireDrop — skip them
    if(p._isFireDrop)return;
    
    ['start','end'].forEach(function(ep){
      var px=p[ep].x,py=p[ep].y;
      var found=false;
      Object.keys(nodes).forEach(function(key){
        if(found)return;
        var parts=key.split(',');
        var nx=parseFloat(parts[0]),ny=parseFloat(parts[1]);
        if(Math.sqrt((px-nx)**2+(py-ny)**2)<SNAP){
          nodes[key].push({pipe:p,endpoint:ep});
          found=true;
        }
      });
      if(!found){
        nodes[Math.round(px)+','+Math.round(py)]=[{pipe:p,endpoint:ep}];
      }
    });
  });
  
  Object.keys(nodes).forEach(function(key){
    var entries=nodes[key];
    var avgX=0,avgY=0;
    entries.forEach(function(e){avgX+=e.pipe[e.endpoint].x;avgY+=e.pipe[e.endpoint].y;});
    avgX/=entries.length;avgY/=entries.length;
    
    var pipes=[];
    entries.forEach(function(e){
      var p=e.pipe;var otherEp=e.endpoint==='start'?'end':'start';
      pipes.push({
        id:p.id,tag:p.tag,size:parseInt(p.size)||25,sys:p.sys,
        angle:Math.atan2(p[otherEp].y-p[e.endpoint].y,p[otherEp].x-p[e.endpoint].x),
        endpoint:e.endpoint,pipe:p,
        isFire:!!(PIPE_SYS[p.sys]&&PIPE_SYS[p.sys].isFire),
        isDrop:!!p._isFireDrop
      });
    });
    
    var count=entries.length;
    var type='dead';
    
    // ═══ CHECK: Does this junction connect to a fixture/sprinkler/valve? ═══
    var hasFixture=false;
    var FSNAP=30;
    // Check plumbing fixtures & sprinklers
    if(typeof PX!=='undefined')PX.forEach(function(fx){
      if(!fx||fx.x===undefined)return;
      if(Math.sqrt((avgX-fx.x)**2+(avgY-fx.y)**2)<FSNAP)hasFixture=true;
    });
    // Check valves
    if(typeof PV!=='undefined')PV.forEach(function(v){
      if(!v||v.x===undefined)return;
      if(Math.sqrt((avgX-v.x)**2+(avgY-v.y)**2)<FSNAP)hasFixture=true;
    });
    // Check pipe fittings (caps, reducers placed manually)
    if(typeof PF!=='undefined')PF.forEach(function(f){
      if(!f||f.x===undefined)return;
      if(Math.sqrt((avgX-f.x)**2+(avgY-f.y)**2)<FSNAP)hasFixture=true;
    });
    // Check fire drops connect to sprinkler end
    pipes.forEach(function(pa){
      if(pa.isDrop)hasFixture=true;
    });
    
    // If single pipe meets fixture → 'fixture' (no fitting drawn), not 'dead'
    if(count===1&&hasFixture){type='fixture';}
    
    // Helper: check if ANY pipe at junction is drainage
    var isDrainage=false;
    pipes.forEach(function(pa){
      if(pa.sys==='WST'||pa.sys==='SOL'||pa.sys==='DRN'||pa.sys==='RWP')isDrainage=true;
    });
    
    if(count===1&&!hasFixture){
      type='dead'; // True dead end — draw cap
    }else if(count===2){
      var a1=pipes[0].angle,a2=pipes[1].angle;
      var diff=Math.abs(a1-a2);if(diff>Math.PI)diff=2*Math.PI-diff;
      if(diff>2.7){
        type=pipes[0].size!==pipes[1].size?'reducer':'straight';
      }else if(isDrainage&&diff>0.6&&diff<1.1){
        // ~45° bend for drainage → 45° elbow
        type='elbow45';
      }else type='elbow';
    }else if(count===3){
      // Find the through-run pair (closest to 180°) and branch
      var bestPair=null,bestDiff=0;
      for(var i=0;i<3;i++){
        for(var j=i+1;j<3;j++){
          var ad=Math.abs(pipes[i].angle-pipes[j].angle);
          if(ad>Math.PI)ad=2*Math.PI-ad;
          if(ad>bestDiff){bestDiff=ad;bestPair=[i,j];}
        }
      }
      var branchIdx=3-bestPair[0]-bestPair[1]; // the remaining pipe index
      // Calculate branch angle relative to through-run
      var throughAng=(pipes[bestPair[0]].angle+pipes[bestPair[1]].angle+Math.PI)/2;
      var branchAng=pipes[branchIdx].angle;
      var branchDiff=Math.abs(branchAng-throughAng);
      if(branchDiff>Math.PI)branchDiff=2*Math.PI-branchDiff;
      
      if(isDrainage&&branchDiff>0.5&&branchDiff<1.2){
        // Branch at ~45° on drainage → Y-joint
        type='yJoint';
      }else{
        type='tee';
      }
    }else if(count===4){
      if(isDrainage){
        // Check if branches are at ~45° → double-Y
        // Find through-run pair
        var bestPair4=null,bestDiff4=0;
        for(var i=0;i<4;i++){
          for(var j=i+1;j<4;j++){
            var ad4=Math.abs(pipes[i].angle-pipes[j].angle);
            if(ad4>Math.PI)ad4=2*Math.PI-ad4;
            if(ad4>bestDiff4){bestDiff4=ad4;bestPair4=[i,j];}
          }
        }
        // Check remaining two pipes for 45° angles
        var branches=[];
        for(var k=0;k<4;k++){if(k!==bestPair4[0]&&k!==bestPair4[1])branches.push(k);}
        var isDoubleY=true;
        branches.forEach(function(bi){
          var throughAng4=(pipes[bestPair4[0]].angle+pipes[bestPair4[1]].angle+Math.PI)/2;
          var bd=Math.abs(pipes[bi].angle-throughAng4);
          if(bd>Math.PI)bd=2*Math.PI-bd;
          if(bd<0.4||bd>1.3)isDoubleY=false;
        });
        type=isDoubleY?'doubleY':'cross';
      }else{
        type='cross';
      }
    }else if(count>=5)type='cross';
    
    _junctionMap[key]={x:avgX,y:avgY,pipes:pipes,type:type,count:count};
  });
  
  if(verbose){
  var types={elbow:0,elbow45:0,tee:0,yJoint:0,cross:0,doubleY:0,reducer:0,dead:0,straight:0,fixture:0};
  Object.values(_junctionMap).forEach(function(j){types[j.type]=(types[j.type]||0)+1;});
  console.log('🔧 2D Junctions: '+Object.keys(_junctionMap).length+' total | '+
    types.elbow+' elbows | '+types.elbow45+' 45°elbows | '+
    types.tee+' tees | '+types.yJoint+' Y-joints | '+
    types.cross+' crosses | '+types.doubleY+' doubleY | '+
    types.reducer+' reducers | '+types.dead+' dead ends | '+
    types.fixture+' fixture-connected | '+types.straight+' straight');
  }
}

// ═══ SYSTEM COLOR HELPERS ═══
function _p2dCol(sys){return PIPE_SYS[sys]?PIPE_SYS[sys].col:'#333';}
function _p2dFill(sys){
  var s=PIPE_SYS[sys];if(!s)return 'rgba(50,50,50,0.08)';
  if(s.fillCol)return s.fillCol;
  if(s.isFire)return 'rgba(213,0,0,0.12)';
  if(sys==='WST'||sys==='SOL'||sys==='DRN')return 'rgba(78,52,46,0.10)';
  if(sys==='VNT')return 'rgba(120,144,156,0.08)';
  if(sys==='RWP')return 'rgba(2,119,189,0.08)';
  if(sys==='HWS'||sys==='HWR')return 'rgba(198,40,40,0.10)';
  return 'rgba(21,101,192,0.08)';
}

// ═══════════════════════════════════════════════════════════════
// ═══ MASTER 2D RENDERER — Called once, replaces ALL drawPipe ═
// ═══════════════════════════════════════════════════════════════
function drawAllPipes2D_Full(cx,zm){
  // Rebuild junctions every frame (pipes may have moved)
  _build2DJunctionMap();
  
  // ──────────────────────────────────────
  // PASS 1: Draw ALL pipe bodies as double-lines
  // ──────────────────────────────────────
  PP.forEach(function(p){
    if(!p.start||!p.end)return;
    var sys=PIPE_SYS[p.sys];
    if(!sys||sys.isRef)return;
    
    var x1=p.start.x,y1=p.start.y,x2=p.end.x,y2=p.end.y;
    var dx=x2-x1,dy=y2-y1;
    var len=Math.sqrt(dx*dx+dy*dy);
    if(len<1)return;
    
    // ── Fire drop pipes: special rendering ──
    if(p._isFireDrop&&p._connFixture){
      _draw2DFireDrop(cx,zm,p);
      return;
    }
    
    var halfW=_p2dHW(parseInt(p.size)||25,zm);
    var nx=-dy/len,ny=dx/len;
    var offX=nx*halfW,offY=ny*halfW;
    var col=sys.col;
    
    cx.save();
    
    // Pipe body fill
    cx.fillStyle=_p2dFill(p.sys);
    cx.beginPath();
    cx.moveTo(x1+offX,y1+offY);cx.lineTo(x2+offX,y2+offY);
    cx.lineTo(x2-offX,y2-offY);cx.lineTo(x1-offX,y1-offY);
    cx.closePath();cx.fill();
    
    // Pipe wall lines
    cx.strokeStyle=col;
    cx.lineWidth=lwThin();
    if(sys.dash&&sys.dash.length>0)cx.setLineDash(sys.dash.map(function(d){return d/zm;}));
    cx.beginPath();cx.moveTo(x1+offX,y1+offY);cx.lineTo(x2+offX,y2+offY);cx.stroke();
    cx.beginPath();cx.moveTo(x1-offX,y1-offY);cx.lineTo(x2-offX,y2-offY);cx.stroke();
    cx.setLineDash([]);

    // Center line (thin dashed)
    cx.strokeStyle=col;cx.lineWidth=lwThin();
    cx.setLineDash([3/zm,3/zm]);cx.globalAlpha=0.25;
    cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke();
    cx.globalAlpha=1;cx.setLineDash([]);
    
    // ── Source marker ──
    if(p._isSource||p._isInlet){
      var srcX=p._sourceEndX!==undefined?p._sourceEndX:x1;
      var srcY=p._sourceEndY!==undefined?p._sourceEndY:y1;
      var srcR=14/zm;
      cx.fillStyle='#2E7D32';cx.strokeStyle='#fff';cx.lineWidth=2/zm;
      cx.beginPath();cx.moveTo(srcX,srcY-srcR);cx.lineTo(srcX+srcR,srcY);cx.lineTo(srcX,srcY+srcR);cx.lineTo(srcX-srcR,srcY);cx.closePath();cx.fill();cx.stroke();
      cx.fillStyle='#fff';cx.font='bold '+fsPx(8)+'px Outfit';cx.textAlign='center';cx.textBaseline='middle';
      cx.fillText('\uD83D\uDCA7',srcX,srcY);
      cx.fillStyle='#1B5E20';cx.font='bold '+Math.max(3,ductLabelSize/zm)+'px JetBrains Mono';cx.textBaseline='top';
      cx.fillText('SOURCE',srcX,srcY+srcR+2/zm);
    }
    
    // ── Size label ABOVE pipe (offset perpendicular) ──
    var mepCat=sys.isFire?'fire':'pipe';
    var mShow=getMepShow(mepCat);
    if(!p._hideText&&mShow&&len/ppm>0.3){
      var mx=(x1+x2)/2,my=(y1+y2)/2;
      var ang=Math.atan2(dy,dx);
      var rAng=ang;if(rAng>Math.PI/2)rAng-=Math.PI;if(rAng<-Math.PI/2)rAng+=Math.PI;
      var fs=Math.max(6,8/zm);
      var labelOffY=-(halfW+fs*0.8); // Above the pipe wall
      cx.save();cx.translate(mx,my);cx.rotate(rAng);
      // Background pill
      var label='\u00d8'+(p.size||'?')+' '+(sys.abbr||p.sys);
      cx.font='bold '+fs+'px JetBrains Mono';
      var tw=cx.measureText(label).width;
      var ph=fs*1.3,pw=tw+6/zm;
      cx.fillStyle='rgba(255,255,255,0.88)';
      cx.beginPath();
      if(cx.roundRect)cx.roundRect(-pw/2,labelOffY-ph/2,pw,ph,3/zm);
      else cx.rect(-pw/2,labelOffY-ph/2,pw,ph);
      cx.fill();
      cx.strokeStyle=col;cx.lineWidth=lwThin();cx.stroke();
      // Text
      cx.fillStyle=col;cx.textAlign='center';cx.textBaseline='middle';
      cx.fillText(label,0,labelOffY);
      cx.restore();
    }
    
    cx.restore();
  });
  
  // ──────────────────────────────────────
  // PASS 2: Draw ALL auto-detected fittings
  // ──────────────────────────────────────
  Object.values(_junctionMap).forEach(function(jn){
    if(jn.type==='straight'||jn.type==='fixture')return;
    
    var col=_p2dCol(jn.pipes[0].sys);
    var fill=_p2dFill(jn.pipes[0].sys);
    // Use dominant system color
    jn.pipes.forEach(function(pa){
      if(pa.isFire){col='#D50000';fill='rgba(213,0,0,0.18)';}
    });
    
    cx.save();
    cx.translate(jn.x,jn.y);
    
    if(jn.type==='elbow'||jn.type==='elbow45')_draw2D_Elbow(cx,zm,jn,col,fill);
    else if(jn.type==='tee')_draw2D_Tee(cx,zm,jn,col,fill);
    else if(jn.type==='yJoint')_draw2D_YJoint(cx,zm,jn,col,fill);
    else if(jn.type==='cross')_draw2D_Cross(cx,zm,jn,col,fill);
    else if(jn.type==='doubleY')_draw2D_DoubleY(cx,zm,jn,col,fill);
    else if(jn.type==='reducer')_draw2D_Reducer(cx,zm,jn,col,fill);
    else if(jn.type==='dead')_draw2D_Cap(cx,zm,jn,col,fill);
    
    cx.restore();
  });
  
  // ──────────────────────────────────────
  // PASS 3: Disconnection warnings (fire pipes)
  // ──────────────────────────────────────
  PP.forEach(function(p){
    if(!p.start||!p.end)return;
    var sys=PIPE_SYS[p.sys];if(!sys||!sys.isFire)return;
    if(p._isFireDrop)return;
    
    ['start','end'].forEach(function(ep){
      var ex=p[ep].x,ey=p[ep].y;
      var connected=false;
      if((p._isSource||p._isInlet)&&ep==='start')connected=true;
      
      // Check connection to other pipes
      PP.forEach(function(o){
        if(o.id===p.id)return;
        if(!PIPE_SYS[o.sys]||!PIPE_SYS[o.sys].isFire)return;
        var d1=Math.sqrt((ex-o.start.x)**2+(ey-o.start.y)**2);
        var d2=Math.sqrt((ex-o.end.x)**2+(ey-o.end.y)**2);
        if(d1<25||d2<25)connected=true;
      });
      // Check connection to fittings
      PF.forEach(function(f){
        if(Math.sqrt((ex-f.x)**2+(ey-f.y)**2)<20)connected=true;
      });
      // Check connection to drops
      PP.forEach(function(dp){
        if(!dp._isFireDrop)return;
        var d1=Math.sqrt((ex-dp.start.x)**2+(ey-dp.start.y)**2);
        var d2=Math.sqrt((ex-dp.end.x)**2+(ey-dp.end.y)**2);
        if(d1<25||d2<25)connected=true;
      });
      // Check connection to fixtures/sprinklers
      if(typeof PX!=='undefined')PX.forEach(function(fx){
        if(!fx||fx.x===undefined)return;
        if(Math.sqrt((ex-fx.x)**2+(ey-fx.y)**2)<30)connected=true;
      });
      // Check connection to valves
      if(typeof PV!=='undefined')PV.forEach(function(v){
        if(!v||v.x===undefined)return;
        if(Math.sqrt((ex-v.x)**2+(ey-v.y)**2)<25)connected=true;
      });
      
      if(!connected){
        // Check if capped
        var isCapped=false;
        PF.forEach(function(f){
          if(f.tp==='cap'&&Math.sqrt((ex-f.x)**2+(ey-f.y)**2)<25)isCapped=true;
        });
        
        var r=10/zm;
        cx.save();
        if(isCapped){
          cx.fillStyle='#757575';cx.strokeStyle='#fff';cx.lineWidth=2/zm;
          cx.beginPath();cx.arc(ex,ey,r,0,Math.PI*2);cx.fill();cx.stroke();
          cx.fillStyle='#fff';
          cx.fillRect(ex-r*0.4,ey-r*0.25,r*0.8,r*0.5);
        }else{
          cx.fillStyle='#FF1744';cx.strokeStyle='#fff';cx.lineWidth=2/zm;
          cx.beginPath();cx.arc(ex,ey,r,0,Math.PI*2);cx.fill();cx.stroke();
          cx.strokeStyle='#fff';cx.lineWidth=2.5/zm;cx.lineCap='round';
          var xs=r*0.55;
          cx.beginPath();cx.moveTo(ex-xs,ey-xs);cx.lineTo(ex+xs,ey+xs);
          cx.moveTo(ex-xs,ey+xs);cx.lineTo(ex+xs,ey-xs);cx.stroke();
        }
        cx.restore();
      }
    });
  });
  
  // ──────────────────────────────────────
  // PASS 4: Flow arrows (FLOW_ARROWS array)
  // ──────────────────────────────────────
  if(typeof FLOW_ARROWS!=='undefined')FLOW_ARROWS.forEach(function(fa){drawFlowArrow(fa);});
  
  // ──────────────────────────────────────
  // PASS 5: Pipe drops/rises
  // ──────────────────────────────────────
  if(typeof PIPE_DROPS!=='undefined')PIPE_DROPS.forEach(function(pd){drawPipeDrop(pd);});
  
  // ──────────────────────────────────────
  // PASS 6: Endpoint connector dots (for OSNAP / clicking)
  // ──────────────────────────────────────
  PP.forEach(function(p){
    if(!p.start||!p.end)return;
    var sys=PIPE_SYS[p.sys];if(!sys||sys.isRef)return;
    if(p._isFireDrop)return; // drops already have their own dots
    var col=sys.col;
    cx.fillStyle=col;
    cx.beginPath();cx.arc(p.start.x,p.start.y,3/zm,0,Math.PI*2);cx.fill();
    cx.beginPath();cx.arc(p.end.x,p.end.y,3/zm,0,Math.PI*2);cx.fill();
  });
  
  // NOTE: Elevation changes, risers, sources, fixtures, sprinklers, annotations
  // are all rendered OUTSIDE the 2D conditional — shared by both modes
}

// ═══ FIRE DROP RENDERING (flexidrop / rigid) in 2D ═══
function _draw2DFireDrop(cx,zm,p){
  var x1=p.start.x,y1=p.start.y,x2=p.end.x,y2=p.end.y;
  var dx=x2-x1,dy=y2-y1;
  var len=Math.sqrt(dx*dx+dy*dy);
  if(len<1)return;
  var ang=Math.atan2(dy,dx);
  
  var isFlexidrop=(p._flexidrop&&typeof p._flexidrop==='string'&&p._flexidrop.startsWith('FD'));
  var isRigid=(p._flexidrop&&typeof p._flexidrop==='string'&&p._flexidrop.startsWith('RD'));
  
  var halfW=_p2dHW(parseInt(p.size)||25,zm)*0.7; // Drops slightly thinner
  var nx=-dy/len,ny=dx/len;
  var offX=nx*halfW,offY=ny*halfW;
  
  cx.save();
  
  if(isFlexidrop){
    // ── FLEXIDROP: Wavy double-line ──
    cx.fillStyle='rgba(230,126,34,0.10)';
    cx.beginPath();
    cx.moveTo(x1+offX,y1+offY);cx.lineTo(x2+offX,y2+offY);
    cx.lineTo(x2-offX,y2-offY);cx.lineTo(x1-offX,y1-offY);
    cx.closePath();cx.fill();
    
    // Wavy center line
    cx.strokeStyle='#E65100';cx.lineWidth=lwMed();cx.setLineDash([]);
    var waves=Math.max(3,Math.floor(len/(12/zm)));
    var amp=3/zm;
    cx.beginPath();cx.moveTo(x1,y1);
    for(var w=1;w<=waves;w++){
      var t=w/waves;
      var px=x1+dx*t,py=y1+dy*t;
      var perp=((w%2)?1:-1)*amp;
      var perpX=-Math.sin(ang)*perp,perpY=Math.cos(ang)*perp;
      cx.quadraticCurveTo(px-(dx/(2*waves))+perpX,py-(dy/(2*waves))+perpY,px,py);
    }
    cx.stroke();
    
    // Outer walls
    cx.strokeStyle='#E65100';cx.lineWidth=lwThin();
    cx.beginPath();cx.moveTo(x1+offX,y1+offY);cx.lineTo(x2+offX,y2+offY);cx.stroke();
    cx.beginPath();cx.moveTo(x1-offX,y1-offY);cx.lineTo(x2-offX,y2-offY);cx.stroke();
  }else{
    // ── RIGID DROP: Dashed double-line ──
    cx.fillStyle='rgba(213,0,0,0.08)';
    cx.beginPath();
    cx.moveTo(x1+offX,y1+offY);cx.lineTo(x2+offX,y2+offY);
    cx.lineTo(x2-offX,y2-offY);cx.lineTo(x1-offX,y1-offY);
    cx.closePath();cx.fill();
    
    cx.strokeStyle='#D50000';cx.lineWidth=lwMed();
    cx.setLineDash([4/zm,3/zm]);
    cx.beginPath();cx.moveTo(x1+offX,y1+offY);cx.lineTo(x2+offX,y2+offY);cx.stroke();
    cx.beginPath();cx.moveTo(x1-offX,y1-offY);cx.lineTo(x2-offX,y2-offY);cx.stroke();
    cx.setLineDash([]);
  }
  
  // Flow arrow at 25%
  var aPct=0.25;
  var ax=x1+dx*aPct,ay=y1+dy*aPct;
  cx.save();cx.translate(ax,ay);cx.rotate(ang);
  cx.fillStyle=isFlexidrop?'#E65100':'#D50000';
  cx.beginPath();cx.moveTo(5/zm,0);cx.lineTo(-2.5/zm,-3.5/zm);cx.lineTo(-2.5/zm,3.5/zm);cx.closePath();cx.fill();
  cx.strokeStyle='#fff';cx.lineWidth=lwThin();cx.stroke();
  cx.restore();
  
  // Junction dot at header end
  cx.fillStyle=isFlexidrop?'#E65100':'#D50000';
  cx.beginPath();cx.arc(x1,y1,4/zm,0,Math.PI*2);cx.fill();
  cx.strokeStyle='#fff';cx.lineWidth=1/zm;cx.stroke();
  
  // Green dot at sprinkler end
  cx.fillStyle='#2E7D32';
  cx.beginPath();cx.arc(x2,y2,3/zm,0,Math.PI*2);cx.fill();
  
  // Reducer at sprinkler end
  if(p._reducerAtEnd){
    var rPct=0.85;
    var rx=x1+dx*rPct,ry=y1+dy*rPct;
    cx.save();cx.translate(rx,ry);cx.rotate(ang);
    var big=5/zm,small=2.5/zm,rl=6/zm;
    cx.fillStyle='#FF6F00';cx.strokeStyle='#E65100';cx.lineWidth=1/zm;
    cx.beginPath();cx.moveTo(-rl,-big);cx.lineTo(rl,-small);cx.lineTo(rl,small);cx.lineTo(-rl,big);cx.closePath();cx.fill();cx.stroke();
    cx.restore();
  }
  
  cx.restore();
}

// ═══ FITTING DRAWINGS ═══

// ── ELBOW (2 pipes meeting at angle — 90° or 45°) ──
function _draw2D_Elbow(cx,zm,jn,col,fill){
  if(jn.pipes.length<2)return;
  var maxSz=Math.max(jn.pipes[0].size,jn.pipes[1].size);
  var hw=_p2dHW(maxSz,zm);
  var a1=jn.pipes[0].angle,a2=jn.pipes[1].angle;
  var is45=(jn.type==='elbow45');
  
  cx.fillStyle=fill;cx.strokeStyle=col;cx.lineWidth=lwMed();
  
  // Corner fill
  cx.beginPath();cx.arc(0,0,hw*1.4,0,Math.PI*2);cx.fill();
  
  // Outer arc
  cx.beginPath();cx.arc(0,0,hw,0,Math.PI*2);cx.stroke();
  
  // Inner arc
  cx.lineWidth=0.4/zm;
  cx.beginPath();cx.arc(0,0,hw*0.3,0,Math.PI*2);cx.stroke();
  
  // Bend indicator lines
  cx.lineWidth=lwThin();
  cx.beginPath();
  cx.moveTo(Math.cos(a1)*hw*0.3,Math.sin(a1)*hw*0.3);
  cx.lineTo(Math.cos(a1)*hw,Math.sin(a1)*hw);
  cx.moveTo(Math.cos(a2)*hw*0.3,Math.sin(a2)*hw*0.3);
  cx.lineTo(Math.cos(a2)*hw,Math.sin(a2)*hw);
  cx.stroke();
  
  // Angle label for 45° elbows
  if(is45){
    cx.fillStyle=col;
    cx.font=Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';
    cx.textAlign='center';cx.textBaseline='middle';
    cx.fillText('45\u00b0',0,0);
  }
}

// ── TEE (3-way junction at ~90°) ──
function _draw2D_Tee(cx,zm,jn,col,fill){
  var maxSz=0;jn.pipes.forEach(function(pa){if(pa.size>maxSz)maxSz=pa.size;});
  var hw=_p2dHW(maxSz,zm);
  var r=hw*1.8;
  
  cx.fillStyle=fill;cx.strokeStyle=col;cx.lineWidth=lwMed();
  
  // Junction body
  cx.beginPath();cx.arc(0,0,r,0,Math.PI*2);cx.fill();cx.stroke();
  
  // Branch connection lines (double-line stubs toward each pipe)
  jn.pipes.forEach(function(pa){
    var hw2=_p2dHW(pa.size,zm);
    var ex=Math.cos(pa.angle)*r*1.2;
    var ey=Math.sin(pa.angle)*r*1.2;
    var pnx=-Math.sin(pa.angle)*hw2;
    var pny=Math.cos(pa.angle)*hw2;
    cx.lineWidth=lwThin();
    cx.beginPath();cx.moveTo(pnx,pny);cx.lineTo(ex+pnx,ey+pny);cx.stroke();
    cx.beginPath();cx.moveTo(-pnx,-pny);cx.lineTo(ex-pnx,ey-pny);cx.stroke();
  });
  
  // T label
  cx.fillStyle=col;
  cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';
  cx.textAlign='center';cx.textBaseline='middle';
  cx.fillText('T',0,0.5/zm);
}

// ── CROSS (4-way) ──
function _draw2D_Cross(cx,zm,jn,col,fill){
  var maxSz=0;jn.pipes.forEach(function(pa){if(pa.size>maxSz)maxSz=pa.size;});
  var hw=_p2dHW(maxSz,zm);
  var r=hw*2;
  
  cx.fillStyle=fill;cx.strokeStyle=col;cx.lineWidth=lwMed();
  cx.beginPath();cx.arc(0,0,r,0,Math.PI*2);cx.fill();cx.stroke();
  
  jn.pipes.forEach(function(pa){
    var hw2=_p2dHW(pa.size,zm);
    var ex=Math.cos(pa.angle)*r*1.2;
    var ey=Math.sin(pa.angle)*r*1.2;
    var pnx=-Math.sin(pa.angle)*hw2;
    var pny=Math.cos(pa.angle)*hw2;
    cx.lineWidth=lwThin();
    cx.beginPath();cx.moveTo(pnx,pny);cx.lineTo(ex+pnx,ey+pny);cx.stroke();
    cx.beginPath();cx.moveTo(-pnx,-pny);cx.lineTo(ex-pnx,ey-pny);cx.stroke();
  });
  
  cx.fillStyle=col;
  cx.font='bold '+Math.max(6,8/zm)+'px JetBrains Mono';
  cx.textAlign='center';cx.textBaseline='middle';
  cx.fillText('+',0,0.5/zm);
}

// ── Y-JOINT (3-way with 45° branch — drainage) ──
function _draw2D_YJoint(cx,zm,jn,col,fill){
  var maxSz=0;jn.pipes.forEach(function(pa){if(pa.size>maxSz)maxSz=pa.size;});
  var hw=_p2dHW(maxSz,zm);
  var r=hw*1.8;
  
  cx.fillStyle=fill;cx.strokeStyle=col;cx.lineWidth=lwMed();
  
  // Y-shaped body
  cx.beginPath();cx.arc(0,0,r,0,Math.PI*2);cx.fill();cx.stroke();
  
  // Branch stubs toward each pipe (double-line)
  jn.pipes.forEach(function(pa){
    var hw2=_p2dHW(pa.size,zm);
    var ex=Math.cos(pa.angle)*r*1.3;
    var ey=Math.sin(pa.angle)*r*1.3;
    var pnx=-Math.sin(pa.angle)*hw2;
    var pny=Math.cos(pa.angle)*hw2;
    cx.lineWidth=lwThin();
    cx.beginPath();cx.moveTo(pnx,pny);cx.lineTo(ex+pnx,ey+pny);cx.stroke();
    cx.beginPath();cx.moveTo(-pnx,-pny);cx.lineTo(ex-pnx,ey-pny);cx.stroke();
  });
  
  // Y label
  cx.fillStyle=col;
  cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';
  cx.textAlign='center';cx.textBaseline='middle';
  cx.fillText('Y',0,0.5/zm);
}

// ── DOUBLE-Y (4-way with 45° branches — drainage) ──
function _draw2D_DoubleY(cx,zm,jn,col,fill){
  var maxSz=0;jn.pipes.forEach(function(pa){if(pa.size>maxSz)maxSz=pa.size;});
  var hw=_p2dHW(maxSz,zm);
  var r=hw*2.2;
  
  cx.fillStyle=fill;cx.strokeStyle=col;cx.lineWidth=lwMed();
  
  // Double-Y body
  cx.beginPath();cx.arc(0,0,r,0,Math.PI*2);cx.fill();cx.stroke();
  
  // Branch stubs
  jn.pipes.forEach(function(pa){
    var hw2=_p2dHW(pa.size,zm);
    var ex=Math.cos(pa.angle)*r*1.3;
    var ey=Math.sin(pa.angle)*r*1.3;
    var pnx=-Math.sin(pa.angle)*hw2;
    var pny=Math.cos(pa.angle)*hw2;
    cx.lineWidth=lwThin();
    cx.beginPath();cx.moveTo(pnx,pny);cx.lineTo(ex+pnx,ey+pny);cx.stroke();
    cx.beginPath();cx.moveTo(-pnx,-pny);cx.lineTo(ex-pnx,ey-pny);cx.stroke();
  });
  
  // YY label
  cx.fillStyle=col;
  cx.font='bold '+Math.max(5,6/zm)+'px JetBrains Mono';
  cx.textAlign='center';cx.textBaseline='middle';
  cx.fillText('YY',0,0.5/zm);
}

// ── REDUCER (size transition) ──
function _draw2D_Reducer(cx,zm,jn,col,fill){
  if(jn.pipes.length<2)return;
  var p1=jn.pipes[0],p2=jn.pipes[1];
  var bigger=p1.size>=p2.size?p1:p2;
  var smaller=p1.size>=p2.size?p2:p1;
  var hwBig=_p2dHW(bigger.size,zm);
  var hwSmall=_p2dHW(smaller.size,zm);
  var rdLen=Math.max(hwBig,hwSmall)*3;
  
  cx.save();
  cx.rotate(smaller.angle);
  
  cx.fillStyle=fill;cx.strokeStyle=col;cx.lineWidth=1/zm;
  
  // Concentric reducer trapezoid
  cx.beginPath();
  cx.moveTo(-rdLen*0.4,-hwBig);
  cx.lineTo(rdLen*0.4,-hwSmall);
  cx.lineTo(rdLen*0.4,hwSmall);
  cx.lineTo(-rdLen*0.4,hwBig);
  cx.closePath();cx.fill();cx.stroke();
  // Cross-hatch for visibility
  cx.lineWidth=0.3/zm;cx.globalAlpha=0.2;
  for(var _ci=-rdLen*0.35;_ci<rdLen*0.35;_ci+=3/zm){
    var _ct=(_ci+rdLen*0.4)/(rdLen*0.8);
    var _ch=hwBig+(hwSmall-hwBig)*_ct;
    cx.beginPath();cx.moveTo(_ci,-_ch);cx.lineTo(_ci,_ch);cx.stroke();
  }
  cx.globalAlpha=1;
  
  // Size labels
  cx.fillStyle=col;
  cx.font=Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';
  cx.textAlign='center';cx.textBaseline='bottom';
  cx.fillText('\u00d8'+bigger.size,-rdLen*0.15,-hwBig-2/zm);
  cx.textBaseline='top';
  cx.fillText('\u00d8'+smaller.size,rdLen*0.15,hwSmall+2/zm);
  
  cx.restore();
}

// ── END CAP (true dead end — no fixture nearby) ──
function _draw2D_Cap(cx,zm,jn,col,fill){
  if(jn.pipes.length<1)return;
  var pa=jn.pipes[0];
  var hw=_p2dHW(pa.size,zm);
  
  cx.save();
  cx.rotate(pa.angle+Math.PI); // Face away from pipe
  
  cx.strokeStyle=col;cx.lineWidth=lwThin();
  
  // Simple flat cap: thick perpendicular bar at pipe end
  cx.beginPath();cx.moveTo(0,-hw*1.15);cx.lineTo(0,hw*1.15);cx.stroke();
  
  // Second line slightly offset (double-bar cap symbol)
  cx.lineWidth=lwMed();
  cx.beginPath();cx.moveTo(-hw*0.35,-hw*1.15);cx.lineTo(-hw*0.35,hw*1.15);cx.stroke();
  
  cx.restore();
}


// ═══════════════════════════════════════════════════════════════════════════
// ═══ 2D DUCT RENDERING ENGINE — Double-Line Ducts with Auto-Fittings ═══
// ═══ Supports: Rectangular, Round, Flat Oval (Spiral) ═══════════════════
// ═══ Auto-detects: Bends, Tees, Wyes, Reducers, Transitions, Caps ══════
// ═══ Color-coded by system, Elevation display ═══════════════════════════
// ═══════════════════════════════════════════════════════════════════════════
var _duct2DMode=false;
var _duct2DScale=2.5;
var _ductJunctionMap={};

var FLAT_OVAL_SIZES=[
  // h=150mm (A)
  {w:450,h:150},{w:500,h:150},{w:600,h:150},{w:750,h:150},{w:900,h:150},{w:1050,h:150},{w:1200,h:150},
  // h=200mm
  {w:450,h:200},{w:500,h:200},{w:600,h:200},{w:750,h:200},{w:900,h:200},{w:1050,h:200},{w:1200,h:200},{w:1350,h:200},
  // h=250mm
  {w:450,h:250},{w:500,h:250},{w:600,h:250},{w:750,h:250},{w:900,h:250},{w:1050,h:250},{w:1200,h:250},{w:1350,h:250},{w:1500,h:250},
  // h=300mm
  {w:450,h:300},{w:500,h:300},{w:600,h:300},{w:750,h:300},{w:900,h:300},{w:1050,h:300},{w:1200,h:300},{w:1350,h:300},{w:1500,h:300},{w:1700,h:300},
  // h=350mm
  {w:500,h:350},{w:600,h:350},{w:750,h:350},{w:900,h:350},{w:1050,h:350},{w:1200,h:350},{w:1350,h:350},{w:1500,h:350},{w:1700,h:350},
  // h=400mm
  {w:500,h:400},{w:600,h:400},{w:750,h:400},{w:900,h:400},{w:1050,h:400},{w:1200,h:400},{w:1350,h:400},{w:1500,h:400},{w:1700,h:400},
  // h=450mm
  {w:600,h:450},{w:750,h:450},{w:900,h:450},{w:1050,h:450},{w:1200,h:450},{w:1350,h:450},{w:1500,h:450},{w:1700,h:450},
  // h=500mm
  {w:600,h:500},{w:750,h:500},{w:900,h:500},{w:1050,h:500},{w:1200,h:500},{w:1350,h:500},{w:1500,h:500},{w:1700,h:500},
  // h=550mm
  {w:750,h:550},{w:900,h:550},{w:1050,h:550},{w:1200,h:550},{w:1350,h:550},{w:1500,h:550},{w:1700,h:550},
  // h=600mm
  {w:750,h:600},{w:900,h:600},{w:1050,h:600},{w:1200,h:600},{w:1350,h:600},{w:1500,h:600},{w:1700,h:600}
];

// ═══ Toggle 2D Duct Mode ═══
function toggleDuct2DMode(){
  _duct2DMode=!_duct2DMode;
  var btn=document.getElementById('btn2DDuct');
  if(btn){
    btn.style.background=_duct2DMode?'linear-gradient(135deg,#D50000,#B71C1C)':'#0D47A1';
    btn.textContent=_duct2DMode?'\uD83D\uDD272D ON':'\uD83D\uDD272D Ducts';
  }
  if(_duct2DMode){_buildDuctJunctionMap(true);}
  draw();
}

// ═══ Adjust 2D Duct Scale (right-click) ═══
function adjustDuct2DScale(){
  var v=prompt('Duct 2D visual scale (1.0–8.0):\nCurrent: '+_duct2DScale.toFixed(1),_duct2DScale);
  if(v!==null){_duct2DScale=Math.max(1,Math.min(8,parseFloat(v)||2.5));if(_duct2DMode)draw();}
}

// ═══ Half-width calculator ═══
function _d2dHW(widthMM,heightMM,shapeName,z){
  var _z=z||zm||1;
  var planW=widthMM||400;
  if(shapeName==='Round') planW=widthMM||300;
  var realHW=(planW/2/1000)*ppm*_duct2DScale;
  var ratio=planW/400;
  var minHW=(3+ratio*2)/_z;
  return Math.min(Math.max(realHW,minHW),60/_z);
}

// ═══ Duct system color & fill helpers ═══
function _d2dCol(type){return COL[type]||'#999';}
function _d2dFill(type){
  var c=COL[type];if(!c)return 'rgba(150,150,150,0.08)';
  var r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16);
  return 'rgba('+r+','+g+','+b+',0.12)';
}
function _d2dFillSolid(type,alpha){
  var c=COL[type];if(!c)return 'rgba(150,150,150,'+(alpha||0.2)+')';
  var r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16);
  return 'rgba('+r+','+g+','+b+','+(alpha||0.2)+')';
}

// ═══ DUCT JUNCTION MAP — Auto-detect all duct connections ═══
function _buildDuctJunctionMap(verbose){
  _ductJunctionMap={};
  var SNAP=25;
  var nodes={};
  
  D.forEach(function(d){
    if(!d||!d.start||!d.end)return;
    if(_hiddenSets&&_hiddenSets.ducts&&_hiddenSets.ducts.has(d.id))return;
    
    ['start','end'].forEach(function(ep){
      var px=d[ep].x,py=d[ep].y;
      var found=false;
      Object.keys(nodes).forEach(function(key){
        if(found)return;
        var parts=key.split(',');
        var nx=parseFloat(parts[0]),ny=parseFloat(parts[1]);
        if(Math.sqrt((px-nx)**2+(py-ny)**2)<SNAP){
          nodes[key].push({duct:d,endpoint:ep});
          found=true;
        }
      });
      if(!found){
        nodes[Math.round(px)+','+Math.round(py)]=[{duct:d,endpoint:ep}];
      }
    });
  });
  
  Object.keys(nodes).forEach(function(key){
    var entries=nodes[key];
    var avgX=0,avgY=0;
    entries.forEach(function(e){avgX+=e.duct[e.endpoint].x;avgY+=e.duct[e.endpoint].y;});
    avgX/=entries.length;avgY/=entries.length;
    
    var ducts=[];
    entries.forEach(function(e){
      var d=e.duct;var otherEp=e.endpoint==='start'?'end':'start';
      ducts.push({
        id:d.id,tag:d.tag,
        width:d.width||400,height:d.height||200,dia:d.dia||0,
        shape:d.shape||'Rectangular',type:d.type,
        angle:Math.atan2(d[otherEp].y-d[e.endpoint].y,d[otherEp].x-d[e.endpoint].x),
        endpoint:e.endpoint,duct:d,
        elev:d.elev||3000,cfm:d.cfm||0
      });
    });
    
    var count=entries.length;
    var type='dead';
    
    var hasItem=false;
    var FSNAP=35;
    if(typeof IT!=='undefined')IT.forEach(function(it){
      if(!it||it.x===undefined)return;
      if(Math.sqrt((avgX-it.x)**2+(avgY-it.y)**2)<FSNAP)hasItem=true;
    });
    if(typeof DF!=='undefined')DF.forEach(function(f){
      if(!f||f.x===undefined)return;
      if(Math.sqrt((avgX-f.x)**2+(avgY-f.y)**2)<FSNAP)hasItem=true;
    });
    
    if(count===1&&hasItem){type='fixture';}
    else if(count===1&&!hasItem){type='dead';}
    else if(count===2){
      var a1=ducts[0].angle,a2=ducts[1].angle;
      var diff=Math.abs(a1-a2);if(diff>Math.PI)diff=2*Math.PI-diff;
      var degDiff=diff*180/Math.PI;
      
      var shapeChange=(ducts[0].shape!==ducts[1].shape);
      var sizeChange=false;
      if(ducts[0].shape==='Round'&&ducts[1].shape==='Round'){
        sizeChange=Math.abs(ducts[0].dia-ducts[1].dia)>25;
      }else if(ducts[0].shape!=='Round'&&ducts[1].shape!=='Round'){
        sizeChange=Math.abs(ducts[0].width-ducts[1].width)>25||Math.abs(ducts[0].height-ducts[1].height)>25;
      }else{sizeChange=true;}
      
      if(degDiff>170){
        if(shapeChange)type='shapeTransition';
        else if(sizeChange)type='reducer';
        else type='straight';
      }else if(degDiff>80&&degDiff<100){
        type='elbow90';
      }else if(degDiff>35&&degDiff<55){
        type='elbow45';
      }else if(degDiff>20&&degDiff<35){
        type='elbow30';
      }else{
        type='elbowCustom';
      }
    }else if(count===3){
      var bestPair=null,bestDiff=0;
      for(var i=0;i<3;i++){
        for(var j=i+1;j<3;j++){
          var ad=Math.abs(ducts[i].angle-ducts[j].angle);
          if(ad>Math.PI)ad=2*Math.PI-ad;
          if(ad>bestDiff){bestDiff=ad;bestPair=[i,j];}
        }
      }
      var branchIdx=3-bestPair[0]-bestPair[1];
      var throughAng=(ducts[bestPair[0]].angle+ducts[bestPair[1]].angle+Math.PI)/2;
      var branchAng=ducts[branchIdx].angle;
      var branchDiff=Math.abs(branchAng-throughAng);
      if(branchDiff>Math.PI)branchDiff=2*Math.PI-branchDiff;
      var bDeg=branchDiff*180/Math.PI;
      
      if(bDeg>35&&bDeg<55){type='wye';}
      else{type='tee';}
    }else if(count===4){
      type='cross';
    }else if(count>=5){type='cross';}
    
    _ductJunctionMap[key]={x:avgX,y:avgY,ducts:ducts,type:type,count:count};
  });
  
  if(verbose){
    var types={};
    Object.values(_ductJunctionMap).forEach(function(j){types[j.type]=(types[j.type]||0)+1;});
    console.log('\uD83C\uDF00 2D Duct Junctions: '+Object.keys(_ductJunctionMap).length+' total',types);
  }
}

// ═══════════════════════════════════════════════════════════════
// ═══ MAIN 2D DUCT RENDER — Called from draw() ════════════════
// ═══════════════════════════════════════════════════════════════
function drawAllDucts2D_Full(cx2,zm2){
  _buildDuctJunctionMap();
  
  // ────── PASS 1: Draw ALL duct bodies as double-lines ──────
  D.forEach(function(d){
    if(!d||!d.start||!d.end)return;
    if(_hiddenSets&&_hiddenSets.ducts&&_hiddenSets.ducts.has(d.id))return;
    
    var x1=d.start.x,y1=d.start.y,x2=d.end.x,y2=d.end.y;
    var dx=x2-x1,dy=y2-y1;
    var len=Math.sqrt(dx*dx+dy*dy);
    if(len<1)return;
    
    var col=_d2dCol(d.type);
    var fill=_d2dFill(d.type);
    var shape=d.shape||'Rectangular';
    var halfW=_d2dHW(d.width||400,d.height||200,shape,zm2);
    
    var nx=-dy/len,ny=dx/len;
    var offX=nx*halfW,offY=ny*halfW;
    
    var isDash=(d.type==='return'||d.type==='exhaust'||d.type==='toilet');
    
    cx2.save();
    
    if(shape==='Round'){
      cx2.fillStyle=_d2dFillSolid(d.type,0.10);
      cx2.beginPath();
      cx2.moveTo(x1+offX,y1+offY);cx2.lineTo(x2+offX,y2+offY);
      cx2.lineTo(x2-offX,y2-offY);cx2.lineTo(x1-offX,y1-offY);
      cx2.closePath();cx2.fill();
      
      cx2.strokeStyle=col;cx2.lineWidth=lwMed();
      if(isDash){cx2.setLineDash([6/zm2,4/zm2]);}
      cx2.beginPath();cx2.moveTo(x1+offX,y1+offY);cx2.lineTo(x2+offX,y2+offY);cx2.stroke();
      cx2.beginPath();cx2.moveTo(x1-offX,y1-offY);cx2.lineTo(x2-offX,y2-offY);cx2.stroke();
      cx2.setLineDash([]);
      
      var nCircles=Math.max(1,Math.floor(len*zm2/100));
      cx2.strokeStyle=col;cx2.lineWidth=lwThin();cx2.globalAlpha=0.25;
      for(var ci=1;ci<=nCircles;ci++){
        var t=ci/(nCircles+1);
        var ccx=x1+dx*t,ccy=y1+dy*t;
        cx2.beginPath();cx2.ellipse(ccx,ccy,halfW*0.85,halfW*0.4,Math.atan2(dy,dx),0,Math.PI*2);cx2.stroke();
      }
      cx2.globalAlpha=1;
      
    }else if(shape==='Oval'){
      cx2.fillStyle=_d2dFillSolid(d.type,0.10);
      cx2.beginPath();
      cx2.moveTo(x1+offX,y1+offY);cx2.lineTo(x2+offX,y2+offY);
      cx2.lineTo(x2-offX,y2-offY);cx2.lineTo(x1-offX,y1-offY);
      cx2.closePath();cx2.fill();
      
      cx2.strokeStyle=col;cx2.lineWidth=lwMed();
      if(isDash){cx2.setLineDash([6/zm2,4/zm2]);}
      cx2.beginPath();cx2.moveTo(x1+offX,y1+offY);cx2.lineTo(x2+offX,y2+offY);cx2.stroke();
      cx2.beginPath();cx2.moveTo(x1-offX,y1-offY);cx2.lineTo(x2-offX,y2-offY);cx2.stroke();
      cx2.setLineDash([]);
      
      var nOvals=Math.max(1,Math.floor(len*zm2/120));
      cx2.strokeStyle=col;cx2.lineWidth=lwThin();cx2.globalAlpha=0.2;
      cx2.setLineDash([2/zm2,2/zm2]);
      for(var oi=1;oi<=nOvals;oi++){
        var ot=oi/(nOvals+1);
        var ocx=x1+dx*ot,ocy=y1+dy*ot;
        cx2.beginPath();cx2.ellipse(ocx,ocy,halfW*0.9,halfW*0.3,Math.atan2(dy,dx),0,Math.PI*2);cx2.stroke();
      }
      cx2.setLineDash([]);cx2.globalAlpha=1;
      
    }else{
      cx2.fillStyle=fill;
      cx2.beginPath();
      cx2.moveTo(x1+offX,y1+offY);cx2.lineTo(x2+offX,y2+offY);
      cx2.lineTo(x2-offX,y2-offY);cx2.lineTo(x1-offX,y1-offY);
      cx2.closePath();cx2.fill();
      
      cx2.strokeStyle=col;cx2.lineWidth=lwMed();
      if(isDash){cx2.setLineDash([6/zm2,4/zm2]);}
      cx2.beginPath();cx2.moveTo(x1+offX,y1+offY);cx2.lineTo(x2+offX,y2+offY);cx2.stroke();
      cx2.beginPath();cx2.moveTo(x1-offX,y1-offY);cx2.lineTo(x2-offX,y2-offY);cx2.stroke();
      cx2.setLineDash([]);
    }
    
    // Center line (thin dashed)
    cx2.strokeStyle=col;cx2.lineWidth=lwThin();
    cx2.setLineDash([3/zm2,3/zm2]);cx2.globalAlpha=0.2;
    cx2.beginPath();cx2.moveTo(x1,y1);cx2.lineTo(x2,y2);cx2.stroke();
    cx2.globalAlpha=1;cx2.setLineDash([]);
    
    // Flow direction arrow at midpoint
    var mx=(x1+x2)/2,my=(y1+y2)/2;
    var ang=Math.atan2(dy,dx);
    var arSz=Math.min(halfW*0.5,8/zm2);
    cx2.fillStyle=col;cx2.globalAlpha=0.4;
    cx2.save();cx2.translate(mx,my);cx2.rotate(ang);
    cx2.beginPath();cx2.moveTo(arSz,0);cx2.lineTo(-arSz,-arSz*0.6);cx2.lineTo(-arSz,arSz*0.6);cx2.closePath();cx2.fill();
    cx2.restore();cx2.globalAlpha=1;
    
    // Selection highlight
    if(selEl&&selEl.id===d.id){
      cx2.strokeStyle='#2196F3';cx2.lineWidth=2.5/zm2;cx2.setLineDash([4/zm2,3/zm2]);
      cx2.beginPath();
      cx2.moveTo(x1+offX*1.3,y1+offY*1.3);cx2.lineTo(x2+offX*1.3,y2+offY*1.3);
      cx2.lineTo(x2-offX*1.3,y2-offY*1.3);cx2.lineTo(x1-offX*1.3,y1-offY*1.3);
      cx2.closePath();cx2.stroke();cx2.setLineDash([]);
    }
    
    // Elevation indicator ribbon at duct start
    if(d.elev){
      var elevCol=d.type==='supply'?'#1565C0':d.type==='return'?'#E65100':'#666';
      cx2.save();cx2.translate(x1,y1);cx2.rotate(ang);
      cx2.fillStyle=elevCol;cx2.globalAlpha=0.7;
      cx2.fillRect(0,-halfW-4/zm2,3/zm2,halfW*2+8/zm2);
      cx2.globalAlpha=1;
      cx2.restore();
    }
    
    cx2.restore();
  });
  
  // ────── PASS 2: Draw ALL auto-detected duct fittings ──────
  Object.values(_ductJunctionMap).forEach(function(jn){
    if(jn.type==='straight'||jn.type==='fixture')return;
    
    var col=_d2dCol(jn.ducts[0].type);
    var fill=_d2dFill(jn.ducts[0].type);
    
    cx2.save();
    cx2.translate(jn.x,jn.y);
    
    if(jn.type==='elbow90')_drawDuct2D_Elbow(cx2,zm2,jn,col,fill,90);
    else if(jn.type==='elbow45')_drawDuct2D_Elbow(cx2,zm2,jn,col,fill,45);
    else if(jn.type==='elbow30')_drawDuct2D_Elbow(cx2,zm2,jn,col,fill,30);
    else if(jn.type==='elbowCustom')_drawDuct2D_Elbow(cx2,zm2,jn,col,fill,0);
    else if(jn.type==='tee')_drawDuct2D_Tee(cx2,zm2,jn,col,fill);
    else if(jn.type==='wye')_drawDuct2D_Wye(cx2,zm2,jn,col,fill);
    else if(jn.type==='cross')_drawDuct2D_Cross(cx2,zm2,jn,col,fill);
    else if(jn.type==='reducer')_drawDuct2D_Reducer(cx2,zm2,jn,col,fill);
    else if(jn.type==='shapeTransition')_drawDuct2D_ShapeTransition(cx2,zm2,jn,col,fill);
    else if(jn.type==='dead')_drawDuct2D_Cap(cx2,zm2,jn,col,fill);
    
    cx2.restore();
  });
  
  // ────── PASS 3: Connector dots at endpoints ──────
  D.forEach(function(d){
    if(!d||!d.start||!d.end)return;
    if(_hiddenSets&&_hiddenSets.ducts&&_hiddenSets.ducts.has(d.id))return;
    var col=_d2dCol(d.type);
    cx2.fillStyle='#fff';cx2.strokeStyle=col;cx2.lineWidth=lwMed();
    cx2.beginPath();cx2.arc(d.start.x,d.start.y,3/zm2,0,Math.PI*2);cx2.fill();cx2.stroke();
    cx2.beginPath();cx2.arc(d.end.x,d.end.y,3/zm2,0,Math.PI*2);cx2.fill();cx2.stroke();
  });
  
  // ────── PASS 4: System / Tag labels ──────
  D.forEach(function(d){
    if(!d||!d.start||!d.end)return;
    if(_hiddenSets&&_hiddenSets.ducts&&_hiddenSets.ducts.has(d.id))return;
    var dx2=d.end.x-d.start.x,dy2=d.end.y-d.start.y;
    var len2=Math.sqrt(dx2*dx2+dy2*dy2);
    if(len2<30)return;
    
    var col=_d2dCol(d.type);
    var ds=DUCT_SYS[d.type];
    var halfW=_d2dHW(d.width||400,d.height||200,d.shape||'Rectangular',zm2);
    var mx2=(d.start.x+d.end.x)/2,my2=(d.start.y+d.end.y)/2;
    var ang2=Math.atan2(dy2,dx2);
    var rAng=ang2;if(rAng>Math.PI/2)rAng-=Math.PI;if(rAng<-Math.PI/2)rAng+=Math.PI;
    
    var labelOff=-(halfW+6/zm2);
    cx2.save();cx2.translate(mx2,my2);cx2.rotate(rAng);
    var label=d.tag||((ds?ds.abbr:d.type.toUpperCase())+'-??');
    var sizeStr=dSzStr(d);
    var fullLabel=label+' ['+sizeStr+']';
    if(d.cfm)fullLabel+=' '+d.cfm+'CFM';
    var fs2=Math.max(6,8/zm2);
    cx2.font='bold '+fs2+'px JetBrains Mono';
    var tw=cx2.measureText(fullLabel).width+6/zm2;
    var ph=fs2*1.3,pw=tw;
    cx2.fillStyle='rgba(255,255,255,0.88)';
    cx2.beginPath();
    if(cx2.roundRect)cx2.roundRect(-pw/2,labelOff-ph/2,pw,ph,3/zm2);
    else cx2.rect(-pw/2,labelOff-ph/2,pw,ph);
    cx2.fill();
    cx2.strokeStyle=col;cx2.lineWidth=lwThin();cx2.stroke();
    cx2.fillStyle=col;cx2.textAlign='center';cx2.textBaseline='middle';
    cx2.fillText(fullLabel,0,labelOff);
    cx2.restore();
  });
}

// ═══════════════════════════════════════════════════════════════
// ═══ 2D DUCT FITTINGS — Individual Drawing Functions ═════════
// ═══════════════════════════════════════════════════════════════

// ── ELBOW (90°, 45°, 30°, or custom angle) ──
function _drawDuct2D_Elbow(cx2,zm2,jn,col,fill,nomDeg){
  if(jn.ducts.length<2)return;
  var d1=jn.ducts[0],d2=jn.ducts[1];
  var maxW=Math.max(d1.width,d2.width);
  var hw=_d2dHW(maxW,Math.max(d1.height,d2.height),d1.shape,zm2);
  var a1=d1.angle,a2=d2.angle;
  
  var diff=Math.abs(a2-a1);if(diff>Math.PI)diff=2*Math.PI-diff;
  var actualDeg=Math.round(diff*180/Math.PI);
  var bendDeg=180-actualDeg;
  
  var bendR=hw*1.8;
  
  cx2.fillStyle=fill;cx2.strokeStyle=col;
  cx2.lineWidth=lwMed();
  
  cx2.beginPath();cx2.arc(0,0,bendR,0,Math.PI*2);cx2.fill();
  
  var startA=Math.min(a1,a2);var endA=Math.max(a1,a2);
  cx2.beginPath();cx2.arc(0,0,hw,startA,endA);cx2.stroke();
  
  cx2.lineWidth=lwThin();
  cx2.beginPath();cx2.arc(0,0,hw*0.3,startA,endA);cx2.stroke();
  
  cx2.lineWidth=lwThin();cx2.globalAlpha=0.3;
  var nVanes=bendDeg>60?3:2;
  for(var vi=0;vi<=nVanes;vi++){
    var vAng=startA+(endA-startA)*vi/nVanes;
    cx2.beginPath();
    cx2.moveTo(Math.cos(vAng)*hw*0.3,Math.sin(vAng)*hw*0.3);
    cx2.lineTo(Math.cos(vAng)*hw,Math.sin(vAng)*hw);
    cx2.stroke();
  }
  cx2.globalAlpha=1;
  
  cx2.fillStyle=col;
  cx2.font='bold '+Math.max(5,7/zm2)+'px JetBrains Mono';
  cx2.textAlign='center';cx2.textBaseline='middle';
  cx2.fillText(bendDeg+'\u00B0',0,0);
}

// ── TEE (3-way with main run + branch) ──
function _drawDuct2D_Tee(cx2,zm2,jn,col,fill){
  var maxW=0;jn.ducts.forEach(function(da){if(da.width>maxW)maxW=da.width;});
  var hw=_d2dHW(maxW,300,jn.ducts[0].shape,zm2);
  var r=hw*2.0;
  
  cx2.fillStyle=fill;cx2.strokeStyle=col;
  cx2.lineWidth=lwMed();
  
  cx2.beginPath();cx2.arc(0,0,r,0,Math.PI*2);cx2.fill();cx2.stroke();
  
  jn.ducts.forEach(function(da){
    var hw2=_d2dHW(da.width,da.height,da.shape,zm2);
    var ex=Math.cos(da.angle)*r*1.3;
    var ey=Math.sin(da.angle)*r*1.3;
    var pnx=-Math.sin(da.angle)*hw2;
    var pny=Math.cos(da.angle)*hw2;
    
    cx2.fillStyle=_d2dFillSolid(da.type,0.08);
    cx2.beginPath();
    cx2.moveTo(pnx,pny);cx2.lineTo(ex+pnx,ey+pny);
    cx2.lineTo(ex-pnx,ey-pny);cx2.lineTo(-pnx,-pny);
    cx2.closePath();cx2.fill();
    
    cx2.strokeStyle=_d2dCol(da.type);
    cx2.lineWidth=lwThin();
    cx2.beginPath();cx2.moveTo(pnx,pny);cx2.lineTo(ex+pnx,ey+pny);cx2.stroke();
    cx2.beginPath();cx2.moveTo(-pnx,-pny);cx2.lineTo(ex-pnx,ey-pny);cx2.stroke();
  });
  
  if(jn.ducts.length===3){
    var bestPair=null,bestDiff=0;
    for(var i=0;i<3;i++){
      for(var j=i+1;j<3;j++){
        var ad=Math.abs(jn.ducts[i].angle-jn.ducts[j].angle);
        if(ad>Math.PI)ad=2*Math.PI-ad;
        if(ad>bestDiff){bestDiff=ad;bestPair=[i,j];}
      }
    }
    var branchIdx=3-bestPair[0]-bestPair[1];
    var brD=jn.ducts[branchIdx];
    var brHW=_d2dHW(brD.width,brD.height,brD.shape,zm2);
    
    cx2.strokeStyle=col;cx2.lineWidth=lwMed();
    var bvLen=brHW*0.6;
    var bx=Math.cos(brD.angle)*bvLen;
    var by=Math.sin(brD.angle)*bvLen;
    var bnx=-Math.sin(brD.angle)*brHW;
    var bny=Math.cos(brD.angle)*brHW;
    cx2.setLineDash([2/zm2,2/zm2]);cx2.globalAlpha=0.5;
    cx2.beginPath();cx2.moveTo(bnx,bny);cx2.lineTo(bx,by);cx2.stroke();
    cx2.beginPath();cx2.moveTo(-bnx,-bny);cx2.lineTo(bx,by);cx2.stroke();
    cx2.setLineDash([]);cx2.globalAlpha=1;
  }
  
  cx2.fillStyle=col;
  cx2.font='bold '+Math.max(5,7/zm2)+'px JetBrains Mono';
  cx2.textAlign='center';cx2.textBaseline='middle';
  cx2.fillText('T',0,0);
}

// ── WYE (3-way with 45° branch) ──
function _drawDuct2D_Wye(cx2,zm2,jn,col,fill){
  var maxW=0;jn.ducts.forEach(function(da){if(da.width>maxW)maxW=da.width;});
  var hw=_d2dHW(maxW,300,jn.ducts[0].shape,zm2);
  var r=hw*2.2;
  
  cx2.fillStyle=fill;cx2.strokeStyle=col;
  cx2.lineWidth=lwMed();
  
  cx2.beginPath();cx2.arc(0,0,r,0,Math.PI*2);cx2.fill();cx2.stroke();
  
  jn.ducts.forEach(function(da){
    var hw2=_d2dHW(da.width,da.height,da.shape,zm2);
    var ex=Math.cos(da.angle)*r*1.3;
    var ey=Math.sin(da.angle)*r*1.3;
    var pnx=-Math.sin(da.angle)*hw2;
    var pny=Math.cos(da.angle)*hw2;
    
    cx2.fillStyle=_d2dFillSolid(da.type,0.08);
    cx2.beginPath();
    cx2.moveTo(pnx,pny);cx2.lineTo(ex+pnx,ey+pny);
    cx2.lineTo(ex-pnx,ey-pny);cx2.lineTo(-pnx,-pny);
    cx2.closePath();cx2.fill();
    
    cx2.strokeStyle=_d2dCol(da.type);cx2.lineWidth=lwThin();
    cx2.beginPath();cx2.moveTo(pnx,pny);cx2.lineTo(ex+pnx,ey+pny);cx2.stroke();
    cx2.beginPath();cx2.moveTo(-pnx,-pny);cx2.lineTo(ex-pnx,ey-pny);cx2.stroke();
  });
  
  cx2.fillStyle=col;
  cx2.font='bold '+Math.max(5,7/zm2)+'px JetBrains Mono';
  cx2.textAlign='center';cx2.textBaseline='middle';
  cx2.fillText('Y',0,0);
}

// ── CROSS (4-way junction) ──
function _drawDuct2D_Cross(cx2,zm2,jn,col,fill){
  var maxW=0;jn.ducts.forEach(function(da){if(da.width>maxW)maxW=da.width;});
  var hw=_d2dHW(maxW,300,jn.ducts[0].shape,zm2);
  var r=hw*2.2;
  
  cx2.fillStyle=fill;cx2.strokeStyle=col;cx2.lineWidth=lwMed();
  cx2.beginPath();cx2.arc(0,0,r,0,Math.PI*2);cx2.fill();cx2.stroke();
  
  jn.ducts.forEach(function(da){
    var hw2=_d2dHW(da.width,da.height,da.shape,zm2);
    var ex=Math.cos(da.angle)*r*1.3;
    var ey=Math.sin(da.angle)*r*1.3;
    var pnx=-Math.sin(da.angle)*hw2;
    var pny=Math.cos(da.angle)*hw2;
    cx2.strokeStyle=_d2dCol(da.type);cx2.lineWidth=lwThin();
    cx2.beginPath();cx2.moveTo(pnx,pny);cx2.lineTo(ex+pnx,ey+pny);cx2.stroke();
    cx2.beginPath();cx2.moveTo(-pnx,-pny);cx2.lineTo(ex-pnx,ey-pny);cx2.stroke();
  });
  
  cx2.fillStyle=col;
  cx2.font='bold '+Math.max(5,7/zm2)+'px JetBrains Mono';
  cx2.textAlign='center';cx2.textBaseline='middle';
  cx2.fillText('+',0,0);
}

// ── REDUCER (same shape, different size) ──
function _drawDuct2D_Reducer(cx2,zm2,jn,col,fill){
  if(jn.ducts.length<2)return;
  var d1=jn.ducts[0],d2=jn.ducts[1];
  var bigger,smaller;
  var a1=Math.max(d1.width,d1.dia||0)*Math.max(d1.height,d1.dia||0);
  var a2=Math.max(d2.width,d2.dia||0)*Math.max(d2.height,d2.dia||0);
  if(a1>=a2){bigger=d1;smaller=d2;}else{bigger=d2;smaller=d1;}
  
  var hwBig=_d2dHW(bigger.width,bigger.height,bigger.shape,zm2);
  var hwSmall=_d2dHW(smaller.width,smaller.height,smaller.shape,zm2);
  var rdLen=Math.max(hwBig,hwSmall)*3;
  
  cx2.save();
  cx2.rotate(smaller.angle);
  
  cx2.fillStyle=fill;cx2.strokeStyle=col;cx2.lineWidth=lwMed();
  
  cx2.beginPath();
  cx2.moveTo(-rdLen*0.45,-hwBig);
  cx2.lineTo(rdLen*0.45,-hwSmall);
  cx2.lineTo(rdLen*0.45,hwSmall);
  cx2.lineTo(-rdLen*0.45,hwBig);
  cx2.closePath();cx2.fill();cx2.stroke();
  
  cx2.lineWidth=lwThin();cx2.globalAlpha=0.15;
  for(var _ci=-rdLen*0.4;_ci<rdLen*0.4;_ci+=3/zm2){
    var _ct=(_ci+rdLen*0.45)/(rdLen*0.9);
    var _ch=hwBig+(hwSmall-hwBig)*_ct;
    cx2.beginPath();cx2.moveTo(_ci,-_ch);cx2.lineTo(_ci,_ch);cx2.stroke();
  }
  cx2.globalAlpha=1;
  
  cx2.strokeStyle=col;cx2.lineWidth=lwThin();
  cx2.beginPath();cx2.moveTo(-rdLen*0.2,0);cx2.lineTo(rdLen*0.2,0);
  cx2.moveTo(rdLen*0.1,-3/zm2);cx2.lineTo(rdLen*0.2,0);cx2.lineTo(rdLen*0.1,3/zm2);cx2.stroke();
  
  cx2.fillStyle=col;
  cx2.font='bold '+Math.max(4,6/zm2)+'px JetBrains Mono';cx2.textAlign='center';
  var fromStr=dSzStr(bigger);
  var toStr=dSzStr(smaller);
  cx2.textBaseline='bottom';cx2.fillText(fromStr,0,-hwBig-2/zm2);
  cx2.fillStyle=a1>a2?'#C62828':'#1B5E20';
  cx2.textBaseline='top';cx2.fillText(toStr,0,hwSmall+2/zm2);
  
  cx2.restore();
}

// ── SHAPE TRANSITION (rect→round, rect→oval, etc.) ──
function _drawDuct2D_ShapeTransition(cx2,zm2,jn,col,fill){
  if(jn.ducts.length<2)return;
  var d1=jn.ducts[0],d2=jn.ducts[1];
  var hw1=_d2dHW(d1.width,d1.height,d1.shape,zm2);
  var hw2=_d2dHW(d2.width,d2.height,d2.shape,zm2);
  var rdLen=Math.max(hw1,hw2)*3.5;
  
  cx2.save();
  cx2.rotate((d1.angle+d2.angle)/2);
  
  cx2.fillStyle=_d2dFillSolid(d1.type,0.15);cx2.strokeStyle=col;
  cx2.lineWidth=lwMed();
  
  cx2.beginPath();
  cx2.moveTo(-rdLen*0.45,-hw1);
  cx2.lineTo(rdLen*0.45,-hw2);
  cx2.lineTo(rdLen*0.45,hw2);
  cx2.lineTo(-rdLen*0.45,hw1);
  cx2.closePath();cx2.fill();cx2.stroke();
  
  cx2.setLineDash([2/zm2,2/zm2]);cx2.globalAlpha=0.3;
  cx2.beginPath();cx2.moveTo(-rdLen*0.45,-hw1);cx2.lineTo(rdLen*0.45,hw2);cx2.stroke();
  cx2.beginPath();cx2.moveTo(-rdLen*0.45,hw1);cx2.lineTo(rdLen*0.45,-hw2);cx2.stroke();
  cx2.setLineDash([]);cx2.globalAlpha=1;
  
  cx2.fillStyle=col;
  cx2.font='bold '+Math.max(4,5/zm2)+'px JetBrains Mono';cx2.textAlign='center';
  var s1=dSzStr(d1);
  var s2=dSzStr(d2);
  cx2.textBaseline='bottom';cx2.fillText(s1,0,-Math.max(hw1,hw2)-2/zm2);
  cx2.fillStyle='#1565C0';cx2.textBaseline='top';cx2.fillText(s2,0,Math.max(hw1,hw2)+2/zm2);
  
  cx2.fillStyle='#E65100';cx2.font='bold '+Math.max(3,4/zm2)+'px Outfit';
  cx2.fillText(d1.shape+'\u2192'+d2.shape,-rdLen*0.1,0);
  
  cx2.restore();
}

// ── END CAP (dead end) ──
function _drawDuct2D_Cap(cx2,zm2,jn,col,fill){
  if(jn.ducts.length<1)return;
  var da=jn.ducts[0];
  var hw=_d2dHW(da.width,da.height,da.shape,zm2);
  
  cx2.save();
  cx2.rotate(da.angle+Math.PI);
  
  cx2.strokeStyle=col;cx2.lineWidth=lwMed();
  
  cx2.beginPath();cx2.moveTo(0,-hw*1.2);cx2.lineTo(0,hw*1.2);cx2.stroke();
  cx2.lineWidth=lwMed();
  cx2.beginPath();cx2.moveTo(-hw*0.3,-hw*1.2);cx2.lineTo(-hw*0.3,hw*1.2);cx2.stroke();
  
  cx2.strokeStyle='#C62828';cx2.lineWidth=lwThin();cx2.globalAlpha=0.5;
  var xs=hw*0.4;
  cx2.beginPath();cx2.moveTo(-xs*2,-xs);cx2.lineTo(-xs*0.5,xs);cx2.stroke();
  cx2.beginPath();cx2.moveTo(-xs*2,xs);cx2.lineTo(-xs*0.5,-xs);cx2.stroke();
  cx2.globalAlpha=1;
  
  cx2.restore();
}

// ═══════════════════════════════════════════════════════════════
// ═══ DUCT CUT TOOL — Select two points to cut duct between ══
// ═══════════════════════════════════════════════════════════════
var _ductCutMode=false;
var _ductCutPt1=null;

function toggleDuctCutMode(){
  _ductCutMode=!_ductCutMode;
  _ductCutPt1=null;
  var btn=document.getElementById('btnDuctCut');
  if(btn){
    btn.style.background=_ductCutMode?'#FF6F00':'#C62828';
    btn.textContent=_ductCutMode?'\u2702CUT ON':'\u2702Cut';
  }
  if(_ductCutMode){
    document.getElementById('cMode').textContent='\u2702 DUCT CUT \u2014 Click first point on duct, then second point. Section between will be removed.';
  }else{
    document.getElementById('cMode').textContent='Select \u2014 Click duct/label/item';
  }
}

function handleDuctCutClick(wx,wy){
  if(!_ductCutMode)return false;
  
  if(!_ductCutPt1){
    var best=null,bestDist=Infinity;
    D.forEach(function(d){
      if(!d.start||!d.end)return;
      var dx=d.end.x-d.start.x,dy=d.end.y-d.start.y;
      var len2=dx*dx+dy*dy;if(len2<4)return;
      var t=Math.max(0,Math.min(1,((wx-d.start.x)*dx+(wy-d.start.y)*dy)/len2));
      var px=d.start.x+t*dx,py=d.start.y+t*dy;
      var dist=Math.sqrt((wx-px)**2+(wy-py)**2);
      if(dist<bestDist&&dist<30){bestDist=dist;best={duct:d,t:t,x:px,y:py};}
    });
    if(best){
      _ductCutPt1=best;
      document.getElementById('cMode').textContent='\u2702 CUT \u2014 First point set on '+best.duct.tag+'. Click second point on same duct.';
    }else{
      document.getElementById('cMode').textContent='\u2702 CUT \u2014 No duct found near click. Try closer to a duct.';
    }
    draw();
    return true;
  }else{
    var d=_ductCutPt1.duct;
    var dx=d.end.x-d.start.x,dy=d.end.y-d.start.y;
    var len2=dx*dx+dy*dy;if(len2<4){_ductCutPt1=null;return true;}
    var t=Math.max(0,Math.min(1,((wx-d.start.x)*dx+(wy-d.start.y)*dy)/len2));
    var px=d.start.x+t*dx,py=d.start.y+t*dy;
    var dist=Math.sqrt((wx-px)**2+(wy-py)**2);
    
    if(dist>30){
      document.getElementById('cMode').textContent='\u2702 CUT \u2014 Click closer to '+d.tag+'. ESC to cancel.';
      return true;
    }
    
    var t1=Math.min(_ductCutPt1.t,t);
    var t2=Math.max(_ductCutPt1.t,t);
    
    if(Math.abs(t2-t1)<0.02){
      document.getElementById('cMode').textContent='\u2702 CUT \u2014 Points too close. Pick further apart.';
      _ductCutPt1=null;
      return true;
    }
    
    if(typeof svU==='function')svU();
    
    var origStart={x:d.start.x,y:d.start.y};
    var origEnd={x:d.end.x,y:d.end.y};
    var cutPtA={x:d.start.x+dx*t1,y:d.start.y+dy*t1};
    var cutPtB={x:d.start.x+dx*t2,y:d.start.y+dy*t2};
    
    if(t1>0.01){
      var seg1=JSON.parse(JSON.stringify(d));
      seg1.id=Date.now()+Math.random()*1000;
      seg1.end={x:cutPtA.x,y:cutPtA.y};
      seg1.tag=d.tag+'-A';
      D.push(seg1);
    }
    
    if(t2<0.99){
      var seg2=JSON.parse(JSON.stringify(d));
      seg2.id=Date.now()+Math.random()*2000;
      seg2.start={x:cutPtB.x,y:cutPtB.y};
      seg2.tag=d.tag+'-B';
      D.push(seg2);
    }
    
    var idx=D.indexOf(d);
    if(idx>=0)D.splice(idx,1);
    
    _ductCutPt1=null;
    _ductCutMode=false;
    var btn2=document.getElementById('btnDuctCut');
    if(btn2){btn2.style.background='#C62828';btn2.textContent='\u2702Cut';}
    document.getElementById('cMode').textContent='\u2702 Duct cut complete! Two segments created.';
    if(typeof uSch==='function')uSch();
    draw();
    return true;
  }
}


// Pipe materials