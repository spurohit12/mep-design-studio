// ═══════════════════════════════════════════════════════════════════
// HVAC AUTO-LAYOUT ENGINE — MEP Design Studio V9.22
// Developed by MAARS TECH ENGINEERS, Mumbai, India
// Automated duct routing, sizing, balancing, and simulation
// ═══════════════════════════════════════════════════════════════════

// ─── INTERFACES ────────────────────────────────────────────────

interface ALPoint {
    x: number;
    y: number;
}

interface ALSysType {
    key: string;
    label: string;
    col: string;
    icon: string;
}

interface ALEquipType {
    key: string;
    label: string;
    cat: string;
}

interface ALMixRules {
    trunk: string;
    branch: string;
    thresholdCfm: number;
}

interface ALFreshAir {
    enabled: boolean;
    cfm: number;
    exhaustCfm: number;
}

interface ALEquipment {
    itId: number | null;
    type: string;
    x: number;
    y: number;
    connSide: string;
}

interface ALRouteSegment {
    id: number;
    from: ALPoint;
    to: ALPoint;
    cfm: number;
    role: string;
    ductShape: string;
    connectedTerminals: number[];
    fittingsNeeded: string[];
    _length?: number;
    _sugW?: number;
    _sugH?: number;
    _sugDia?: number;
}

interface ALJunction {
    x: number;
    y: number;
    type: string;
    segIds: number[];
}

interface ALRoute {
    id: number;
    systemId: number;
    strategy: string;
    score: number;
    segments: ALRouteSegment[];
    junctions: ALJunction[];
    totalLength: number;
    estimatedSP: number;
}

interface ALSystem {
    id: number;
    name: string;
    sysType: string;
    ductMode: string;
    mixRules: ALMixRules;
    isVAV: boolean;
    equipment: ALEquipment;
    terminals: number[];
    vavBoxes: number[];
    freshAir: ALFreshAir;
    routeOptions: ALRoute[];
    selectedRoute: number;
    applied: boolean;
    balanced: boolean;
    simulating: boolean;
}

interface ALPlacingType {
    mode: string;
    type: string;
    cfm?: number;
    count?: number;
    spacing?: number;
    direction?: string;
}

interface ALDragJunction {
    routeIdx: number;
    juncIdx?: number;
    segIdx?: number;
    end?: string;
    origX: number;
    origY: number;
}

// ─── GLOBALS ─────────────────────────────────────────────────────
if(typeof AL_SYSTEMS==='undefined') var AL_SYSTEMS: ALSystem[]=[];
if(typeof AL_ROUTES==='undefined') var AL_ROUTES: ALRoute[]=[];
if(typeof AL_MODE==='undefined') var AL_MODE: boolean=false;
if(typeof AL_STEP==='undefined') var AL_STEP: number=1;
if(typeof AL_SEL_SYS==='undefined') var AL_SEL_SYS: ALSystem | null=null;
if(typeof AL_SIM_MODE==='undefined') var AL_SIM_MODE: string='off';
if(typeof AL_SIM_ANIM==='undefined') var AL_SIM_ANIM: number=0;
var _alAnimId: number | null=null;
var _alSysCounter: number=1;
var _alDragJunction: ALDragJunction | null=null;
var _alSelSeg: number | null=null;
var _alPlacingType: ALPlacingType | null=null;

// ─── SYSTEM TYPES FOR WIZARD ─────────────────────────────────────
var AL_SYS_TYPES: ALSysType[]=[
{key:'supply',label:'Supply Air (SA)',col:'#2196F3',icon:'\u{1F7E6}'},
{key:'return',label:'Return Air (RA)',col:'#FF9800',icon:'\u{1F7E7}'},
{key:'exhaust',label:'Exhaust Air (EA)',col:'#9C27B0',icon:'\u{1F7EA}'},
{key:'fresh',label:'Fresh Air (FA)',col:'#4CAF50',icon:'\u{1F7E9}'},
{key:'toilet',label:'Toilet Exhaust (TE)',col:'#795548',icon:'\u{1F7EB}'},
{key:'kitchen',label:'Kitchen Exhaust (KE)',col:'#FF5722',icon:'\u{1F534}'},
{key:'tfa',label:'Transfer Air (TFA)',col:'#00BCD4',icon:'\u{1FA75}'},
{key:'utfa',label:'Utility Fan (UFA)',col:'#8BC34A',icon:'\u{1F49A}'}
];

var AL_EQUIP_TYPES: ALEquipType[]=[
{key:'ahu',label:'AHU (Air Handling Unit)',cat:'eq'},
{key:'ahu_hori',label:'AHU Horizontal',cat:'eq'},
{key:'ahu_vert',label:'AHU Vertical',cat:'eq'},
{key:'ahu_doas',label:'DOAS AHU',cat:'eq'},
{key:'tfa_ahu',label:'TFA AHU',cat:'eq'},
{key:'fcu',label:'Fan Coil Unit (FCU)',cat:'eq'},
{key:'fcu_hori',label:'FCU Horizontal',cat:'eq'},
{key:'fcu_cass',label:'FCU Cassette',cat:'eq'},
{key:'csu',label:'Ceiling Supply Unit (CSU)',cat:'eq'},
{key:'hru',label:'Heat Recovery Unit (HRU)',cat:'eq'}
];

// ─── WIZARD: OPEN/CLOSE ─────────────────────────────────────────
function openAutoLayout(): void {
if(AL_MODE)return;
cancelAllModes();
AL_MODE=true;AL_STEP=1;
var panel: HTMLElement | null=document.getElementById('alPanel');
if(panel){panel.style.display='block';}
// If no system selected, create new
if(!AL_SEL_SYS){
AL_SEL_SYS={
id:Date.now(),name:'AHU-SA-'+_alSysCounter,sysType:'supply',
ductMode:'Rectangular',mixRules:{trunk:'Rectangular',branch:'Oval',thresholdCfm:400},
isVAV:false,
equipment:{itId:null,type:'ahu',x:0,y:0,connSide:'right'},
terminals:[],vavBoxes:[],
freshAir:{enabled:false,cfm:0,exhaustCfm:0},
routeOptions:[],selectedRoute:0,applied:false,balanced:false,simulating:false
};
}
alRenderStep(AL_STEP);
document.getElementById('cMode')!.textContent='AUTO-LAYOUT: Step '+AL_STEP+'/8';
var btn: HTMLElement | null=document.getElementById('tbAutoLayout');if(btn)btn.classList.add('act');
draw();
}

function closeAutoLayout(): void {
AL_MODE=false;AL_STEP=0;_alDragJunction=null;_alSelSeg=null;_alPlacingType=null;
var panel: HTMLElement | null=document.getElementById('alPanel');if(panel)panel.style.display='none';
if(_alAnimId){cancelAnimationFrame(_alAnimId);_alAnimId=null;}
AL_SIM_MODE='off';
var btn: HTMLElement | null=document.getElementById('tbAutoLayout');if(btn)btn.classList.remove('act');
tool={t:'sel',s:null};
document.getElementById('cMode')!.textContent='Select';
draw();
}

// ─── WIZARD: NAVIGATION ─────────────────────────────────────────
function alNextStep(): void {
if(AL_STEP===1&&!alStep1_Validate())return;
if(AL_STEP===2&&!alStep2_Validate())return;
if(AL_STEP===3&&!alStep3_Validate())return;
if(AL_STEP===4&&!AL_SEL_SYS!.isVAV){AL_STEP=5;}else{AL_STEP=Math.min(8,AL_STEP+1);}
if(AL_STEP!==5)AL_STEP=Math.min(8,AL_STEP+1);
// Step 5: auto-generate routes
if(AL_STEP===5)alGenerateRoutes();
alRenderStep(AL_STEP);
document.getElementById('cMode')!.textContent='AUTO-LAYOUT: Step '+AL_STEP+'/8';
draw();
}

function alPrevStep(): void {
AL_STEP=Math.max(1,AL_STEP-1);
if(AL_STEP===4&&!AL_SEL_SYS!.isVAV)AL_STEP=3;
alRenderStep(AL_STEP);
document.getElementById('cMode')!.textContent='AUTO-LAYOUT: Step '+AL_STEP+'/8';
draw();
}

function alRenderStep(n: number): void {
var c: HTMLElement | null=document.getElementById('alWizardContent');if(!c)return;
var sys: ALSystem | null=AL_SEL_SYS;if(!sys)return;
var sysCol: ALSysType | undefined=AL_SYS_TYPES.find(function(s: ALSysType): boolean {return s.key===sys!.sysType;});
var col: string=sysCol?sysCol.col:'#333';
switch(n){
case 1:alStep1_Render(c,sys,col);break;
case 2:alStep2_Render(c,sys,col);break;
case 3:alStep3_Render(c,sys,col);break;
case 4:alStep4_Render(c,sys,col);break;
case 5:alStep5_Render(c,sys,col);break;
case 6:alStep6_Render(c,sys,col);break;
case 7:alStep7_Render(c,sys,col);break;
case 8:alStep8_Render(c,sys,col);break;
}
// Update nav
var prev: HTMLElement | null=document.getElementById('alPrev');var next: HTMLElement | null=document.getElementById('alNext');
var ind: HTMLElement | null=document.getElementById('alStepInd');
if(prev)prev.style.display=n>1?'inline-block':'none';
if(next)next.textContent=n===7?'\u26A1 Apply':n===8?'Done':'Next \u2192';
if(ind)ind.textContent='Step '+n+'/8';
}

// ─── STEP 1: SYSTEM DEFINITION ──────────────────────────────────
function alStep1_Render(c: HTMLElement, sys: ALSystem, col: string): void {
var h: string='<div style="padding:10px">';
h+='<div style="font-weight:700;font-size:0.9rem;color:'+col+';margin-bottom:8px">Step 1: Define HVAC System</div>';
// System name
h+='<div class="pg"><div class="pl">System Name</div>';
h+='<input class="pi" id="alSysName" value="'+sys.name+'" style="width:100%"></div>';
// System type
h+='<div class="pg"><div class="pl">System Type</div><select class="pi" id="alSysType" style="width:100%">';
AL_SYS_TYPES.forEach(function(st: ALSysType): void {h+='<option value="'+st.key+'"'+(sys.sysType===st.key?' selected':'')+'>'+st.icon+' '+st.label+'</option>';});
h+='</select></div>';
// Duct mode
h+='<div class="pg"><div class="pl">Duct Shape</div><select class="pi" id="alDuctMode" style="width:100%" onchange="alDuctModeChanged()">';
['Rectangular','Round','Oval','Mix'].forEach(function(m: string): void {h+='<option value="'+m+'"'+(sys.ductMode===m?' selected':'')+'>'+m+'</option>';});
h+='</select></div>';
// Mix rules (hidden unless Mix)
h+='<div id="alMixRules" style="display:'+(sys.ductMode==='Mix'?'block':'none')+';background:#f5f5f5;padding:8px;border-radius:6px;margin-top:4px">';
h+='<div class="pl" style="font-weight:700">Mix Mode Rules</div>';
h+='<div class="sg"><div class="pg"><div class="pl">Trunk Shape</div><select class="pi" id="alMixTrunk" style="width:100%">';
['Rectangular','Round','Oval'].forEach(function(s: string): void {h+='<option value="'+s+'"'+(sys.mixRules.trunk===s?' selected':'')+'>'+s+'</option>';});
h+='</select></div>';
h+='<div class="pg"><div class="pl">Branch Shape</div><select class="pi" id="alMixBranch" style="width:100%">';
['Rectangular','Round','Oval'].forEach(function(s: string): void {h+='<option value="'+s+'"'+(sys.mixRules.branch===s?' selected':'')+'>'+s+'</option>';});
h+='</select></div></div>';
h+='<div class="pg"><div class="pl">Switch Below CFM</div>';
h+='<input class="pi" type="number" id="alMixThreshold" value="'+sys.mixRules.thresholdCfm+'" style="width:100%"></div>';
h+='</div>';
// VAV toggle
h+='<div class="pg" style="margin-top:8px"><label style="display:flex;align-items:center;gap:6px;cursor:pointer">';
h+='<input type="checkbox" id="alVAV"'+(sys.isVAV?' checked':'')+' style="width:16px;height:16px">';
h+='<span style="font-weight:600">VAV System (Variable Air Volume)</span></label></div>';
// Fresh air config
h+='<div style="background:#E8F5E9;padding:8px;border-radius:6px;margin-top:8px">';
h+='<div class="pl" style="font-weight:700;color:#2E7D32">Fresh Air / Exhaust</div>';
h+='<label style="display:flex;align-items:center;gap:6px;cursor:pointer;margin:4px 0">';
h+='<input type="checkbox" id="alFAEnabled"'+(sys.freshAir.enabled?' checked':'')+' onchange="alFAToggle()" style="width:14px;height:14px">';
h+='<span>Enable Fresh Air Inlet</span></label>';
h+='<div id="alFAFields" style="display:'+(sys.freshAir.enabled?'block':'none')+'">';
h+='<div class="sg"><div class="pg"><div class="pl">FA Inlet CFM</div>';
h+='<input class="pi" type="number" id="alFACfm" value="'+(sys.freshAir.cfm||0)+'" style="width:100%"></div>';
h+='<div class="pg"><div class="pl">Exhaust CFM</div>';
h+='<input class="pi" type="number" id="alExhCfm" value="'+(sys.freshAir.exhaustCfm||0)+'" style="width:100%"></div></div>';
h+='</div></div>';
h+='</div>';
c.innerHTML=h;
}

function alDuctModeChanged(): void {
var sel: HTMLSelectElement | null=document.getElementById('alDuctMode') as HTMLSelectElement | null;
var rules: HTMLElement | null=document.getElementById('alMixRules');
if(sel&&rules)rules.style.display=sel.value==='Mix'?'block':'none';
}

function alFAToggle(): void {
var cb: HTMLInputElement | null=document.getElementById('alFAEnabled') as HTMLInputElement | null;
var fields: HTMLElement | null=document.getElementById('alFAFields');
if(cb&&fields)fields.style.display=cb.checked?'block':'none';
}

function alStep1_Validate(): boolean {
var sys: ALSystem | null=AL_SEL_SYS;if(!sys)return false;
sys.name=(document.getElementById('alSysName') as HTMLInputElement).value.trim()||'AHU-SA-'+_alSysCounter;
sys.sysType=(document.getElementById('alSysType') as HTMLSelectElement).value;
sys.ductMode=(document.getElementById('alDuctMode') as HTMLSelectElement).value;
sys.isVAV=(document.getElementById('alVAV') as HTMLInputElement).checked;
if(sys.ductMode==='Mix'){
sys.mixRules.trunk=(document.getElementById('alMixTrunk') as HTMLSelectElement).value;
sys.mixRules.branch=(document.getElementById('alMixBranch') as HTMLSelectElement).value;
sys.mixRules.thresholdCfm=parseInt((document.getElementById('alMixThreshold') as HTMLInputElement).value)||400;
}
sys.freshAir.enabled=(document.getElementById('alFAEnabled') as HTMLInputElement).checked;
if(sys.freshAir.enabled){
sys.freshAir.cfm=parseInt((document.getElementById('alFACfm') as HTMLInputElement).value)||0;
sys.freshAir.exhaustCfm=parseInt((document.getElementById('alExhCfm') as HTMLInputElement).value)||0;
}
return true;
}

// ─── STEP 2: PLACE EQUIPMENT ────────────────────────────────────
function alStep2_Render(c: HTMLElement, sys: ALSystem, col: string): void {
var h: string='<div style="padding:10px">';
h+='<div style="font-weight:700;font-size:0.9rem;color:'+col+';margin-bottom:8px">Step 2: Place Equipment</div>';
h+='<div style="font-size:0.65rem;color:#666;margin-bottom:8px">Click an equipment type, then click on canvas to place it.</div>';
// Equipment buttons
AL_EQUIP_TYPES.forEach(function(eq: ALEquipType): void {
var isPlaced: boolean=sys.equipment.itId!==null&&sys.equipment.type===eq.key;
h+='<button onclick="alPlaceEquipment(\''+eq.key+'\')" style="display:block;width:100%;margin:3px 0;padding:6px 10px;';
h+='background:'+(isPlaced?'#E8F5E9':'#f5f5f5')+';border:1px solid '+(isPlaced?'#4CAF50':'#ccc')+';border-radius:4px;cursor:pointer;text-align:left;font-size:0.7rem">';
h+=(isPlaced?'\u2705 ':'')+'\u{1F3D7} '+eq.label;
h+='</button>';
});
// Show placed equipment info
if(sys.equipment.itId){
var it: any=IT.find(function(i: any): boolean {return i.id===sys.equipment.itId;});
if(it){
h+='<div style="background:#E8F5E9;padding:8px;border-radius:6px;margin-top:8px;font-size:0.65rem">';
h+='<b>Placed:</b> '+it.tag+' ('+it.tp+') at ('+Math.round(it.x)+', '+Math.round(it.y)+')';
h+='</div>';
}
}
h+='</div>';
c.innerHTML=h;
}

function alPlaceEquipment(type: string): void {
_alPlacingType={mode:'equipment',type:type};
tool={t:'al_place',s:type};
document.getElementById('cMode')!.textContent='AUTO-LAYOUT: Click canvas to place '+type.toUpperCase();
}

function alStep2_Validate(): boolean {
return AL_SEL_SYS!==null&&AL_SEL_SYS!.equipment.itId!==null;
}

// ─── STEP 3: PLACE TERMINALS ────────────────────────────────────
function alStep3_Render(c: HTMLElement, sys: ALSystem, col: string): void {
var h: string='<div style="padding:10px">';
h+='<div style="font-weight:700;font-size:0.9rem;color:'+col+';margin-bottom:8px">Step 3: Place Air Terminals</div>';
// Quick-place terminal types
var termTypes: {key: string; label: string}[]=[
{key:'sq_diff',label:'Square Diffuser'},
{key:'rn_diff',label:'Round Diffuser'},
{key:'am_4way',label:'4-Way Diffuser'},
{key:'am_slot_1',label:'Slot Diffuser'},
{key:'cos_perf',label:'Perforated Diffuser'},
{key:'grille_rect',label:'Return Grille'},
{key:'am_dd_exhaust',label:'Exhaust Grille'}
];
h+='<div style="font-size:0.65rem;color:#666;margin-bottom:6px">Select terminal type, set CFM, then click canvas to place.</div>';
h+='<div class="sg"><div class="pg"><div class="pl">Terminal Type</div><select class="pi" id="alTermType" style="width:100%">';
termTypes.forEach(function(tt: {key: string; label: string}): void {
var def: any=ITEM_DEFS[tt.key];
h+='<option value="'+tt.key+'">'+tt.label+(def?' ('+def.lb+')':'')+'</option>';
});
h+='</select></div>';
h+='<div class="pg"><div class="pl">CFM per Terminal</div>';
h+='<input class="pi" type="number" id="alTermCfm" value="400" min="50" style="width:100%"></div></div>';
h+='<button onclick="alPlaceTerminalMode()" class="bp" style="width:100%;margin:6px 0;font-size:0.7rem">\u{1F4CD} Place Terminal on Canvas</button>';
// Rapid array placement
h+='<div style="background:#E8EAF6;padding:8px;border-radius:6px;margin-top:6px">';
h+='<div class="pl" style="font-weight:700;color:#283593">Rapid Array Placement</div>';
h+='<div class="sg">';
h+='<div class="pg"><div class="pl">Count</div><input class="pi" type="number" id="alArrayCount" value="5" min="2" max="30" style="width:100%"></div>';
h+='<div class="pg"><div class="pl">Spacing (mm)</div><input class="pi" type="number" id="alArraySpacing" value="2000" min="300" step="100" style="width:100%"></div>';
h+='</div>';
h+='<div class="pg" style="margin-top:4px"><div class="pl">Direction</div><select class="pi" id="alArrayDir" style="width:100%"><option value="horiz">Horizontal (Left\u2192Right)</option><option value="vert">Vertical (Top\u2192Down)</option></select></div>';
h+='<button onclick="alPlaceArrayMode()" class="bs" style="width:100%;margin-top:6px;font-size:0.65rem;background:#283593;color:#fff">\u{1F4D0} Place Array \u2014 Click Start Point</button>';
h+='</div>';
// Auto-assign CFM
h+='<div style="background:#FFF3E0;padding:8px;border-radius:6px;margin-top:6px">';
h+='<div class="pl" style="font-weight:700">Quick CFM Distribution</div>';
h+='<div class="sg"><div class="pg"><div class="pl">Total System CFM</div>';
h+='<input class="pi" type="number" id="alTotalCfm" value="5000" style="width:100%"></div>';
h+='<div class="pg" style="padding-top:14px"><button onclick="alAutoDistributeCfm()" class="bs" style="width:100%;font-size:0.65rem">\u2696 Distribute Evenly</button></div></div>';
h+='</div>';
// Terminal list
var totalCfm: number=0;
h+='<div style="margin-top:8px;max-height:200px;overflow-y:auto">';
if(sys.terminals.length===0){
h+='<div style="text-align:center;padding:12px;color:#999;font-size:0.65rem">No terminals placed yet</div>';
}else{
h+='<table style="width:100%;border-collapse:collapse;font-size:0.6rem">';
h+='<tr style="background:#e0e0e0;font-weight:700"><td style="padding:2px 4px">Tag</td><td>Type</td><td>CFM</td><td></td></tr>';
sys.terminals.forEach(function(tid: number, idx: number): void {
var it: any=IT.find(function(i: any): boolean {return i.id===tid;});
if(it){
totalCfm+=(it.cfm||0);
h+='<tr style="background:'+(idx%2===0?'#fff':'#fafafa')+'">';
h+='<td style="padding:2px 4px">'+it.tag+'</td>';
h+='<td>'+it.tp+'</td>';
h+='<td><input type="number" value="'+(it.cfm||0)+'" onchange="alUpdateTermCfm('+it.id+',this.value)" style="width:50px;font-size:0.6rem;padding:1px 2px"></td>';
h+='<td><button onclick="alRemoveTerminal('+it.id+')" style="background:#F44336;color:#fff;border:none;border-radius:2px;cursor:pointer;font-size:0.5rem;padding:1px 4px">\u2715</button></td>';
h+='</tr>';
}
});
h+='</table>';
}
h+='</div>';
// Summary
h+='<div style="background:'+col+';color:#fff;padding:6px 10px;border-radius:4px;margin-top:6px;font-size:0.7rem;font-weight:700">';
h+='Terminals: '+sys.terminals.length+' | Total CFM: '+totalCfm;
h+='</div>';
h+='</div>';
c.innerHTML=h;
}

function alPlaceTerminalMode(): void {
var type: string=(document.getElementById('alTermType') as HTMLSelectElement).value;
var cfm: number=parseInt((document.getElementById('alTermCfm') as HTMLInputElement).value)||400;
_alPlacingType={mode:'terminal',type:type,cfm:cfm};
tool={t:'al_place',s:type};
document.getElementById('cMode')!.textContent='AUTO-LAYOUT: Click to place '+type+' ('+cfm+' CFM)';
}

function alPlaceArrayMode(): void {
var type: string=(document.getElementById('alTermType') as HTMLSelectElement).value;
var cfm: number=parseInt((document.getElementById('alTermCfm') as HTMLInputElement).value)||400;
var count: number=parseInt((document.getElementById('alArrayCount') as HTMLInputElement).value)||5;
var spacing: number=parseInt((document.getElementById('alArraySpacing') as HTMLInputElement).value)||2000;
var dir: string=(document.getElementById('alArrayDir') as HTMLSelectElement).value;
count=Math.max(2,Math.min(30,count));
spacing=Math.max(300,spacing);
_alPlacingType={mode:'terminal_array',type:type,cfm:cfm,count:count,spacing:spacing,direction:dir};
tool={t:'al_place',s:type};
document.getElementById('cMode')!.textContent='AUTO-LAYOUT: Click start point for '+count+'x '+type+' array ('+dir+', '+spacing+'mm spacing)';
}

function alUpdateTermCfm(itId: number, val: string): void {
var it: any=IT.find(function(i: any): boolean {return i.id===itId;});
if(it)it.cfm=parseInt(val)||0;
}

function alRemoveTerminal(itId: number): void {
var sys: ALSystem | null=AL_SEL_SYS;if(!sys)return;
sys.terminals=sys.terminals.filter(function(id: number): boolean {return id!==itId;});
IT=IT.filter(function(i: any): boolean {return i.id!==itId;});
alRenderStep(3);draw();
}

function alAutoDistributeCfm(): void {
var sys: ALSystem | null=AL_SEL_SYS;if(!sys||sys.terminals.length===0)return;
var total: number=parseInt((document.getElementById('alTotalCfm') as HTMLInputElement).value)||5000;
var perTerm: number=Math.round(total/sys.terminals.length);
sys.terminals.forEach(function(tid: number): void {
var it: any=IT.find(function(i: any): boolean {return i.id===tid;});
if(it)it.cfm=perTerm;
});
alRenderStep(3);showToast('Distributed '+total+' CFM to '+sys.terminals.length+' terminals ('+perTerm+' each)','green');
}

function alStep3_Validate(): boolean {
return AL_SEL_SYS!==null&&AL_SEL_SYS!.terminals.length>=1;
}

// ─── STEP 4: VAV BOXES ─────────────────────────────────────────
function alStep4_Render(c: HTMLElement, sys: ALSystem, col: string): void {
var h: string='<div style="padding:10px">';
h+='<div style="font-weight:700;font-size:0.9rem;color:'+col+';margin-bottom:8px">Step 4: VAV Box Placement</div>';
if(!sys.isVAV){
h+='<div style="text-align:center;padding:20px;color:#999">VAV not enabled. Skip this step.</div>';
}else{
h+='<div style="font-size:0.65rem;color:#666;margin-bottom:8px">VAV boxes will be auto-placed on branch ducts after route generation, or place manually.</div>';
h+='<button onclick="alPlaceVAVMode()" class="bp" style="width:100%;font-size:0.7rem">\u{1F4CD} Place VAV Box Manually</button>';
h+='<div style="margin-top:8px;font-size:0.65rem"><b>VAV Boxes:</b> '+sys.vavBoxes.length+' placed</div>';
}
h+='</div>';
c.innerHTML=h;
}

function alPlaceVAVMode(): void {
_alPlacingType={mode:'vav',type:AL_SEL_SYS!.ductMode==='Round'||AL_SEL_SYS!.ductMode==='Oval'?'vav_oval':'vav_rect'};
tool={t:'al_place',s:_alPlacingType.type};
document.getElementById('cMode')!.textContent='AUTO-LAYOUT: Click to place VAV box';
}

// ─── CANVAS CLICK HANDLER FOR AUTO-LAYOUT ───────────────────────
function alCanvasClick(p: ALPoint): void {
if(!_alPlacingType)return;
var sys: ALSystem | null=AL_SEL_SYS;if(!sys)return;

if(_alPlacingType.mode==='equipment'){
var def: any=ITEM_DEFS[_alPlacingType.type];if(!def)return;
var eqItem: any={
id:Date.now(),tp:_alPlacingType.type,cat:def.cat||'eq',
tag:def.px?def.px+'-'+String(iCtr++).padStart(2,'0'):sys.name,
x:p.x,y:p.y,w:def.dW||600,h:def.dH||400,
conn:def.dC||300,cfm:0,elev:3000,
col:def.col||'#FF5722',_angle:0,_autoLayout:true,_alSystemId:sys.id
};
IT.push(eqItem);
sys.equipment.itId=eqItem.id;sys.equipment.type=_alPlacingType.type;
sys.equipment.x=p.x;sys.equipment.y=p.y;
_alPlacingType=null;tool={t:'sel',s:null};
alRenderStep(AL_STEP);draw();
showToast('Equipment placed: '+eqItem.tag,'green');
}
else if(_alPlacingType.mode==='terminal'){
var tDef: any=ITEM_DEFS[_alPlacingType.type];if(!tDef)return;
var sysInfo: ALSysType | undefined=AL_SYS_TYPES.find(function(s: ALSysType): boolean {return s.key===sys!.sysType;});
var tItem: any={
id:Date.now(),tp:_alPlacingType.type,cat:tDef.cat||'term',
tag:tDef.px?tDef.px+'-'+String(iCtr++).padStart(2,'0'):'T-'+iCtr++,
x:p.x,y:p.y,w:tDef.dW||300,h:tDef.dH||300,
conn:tDef.dC||200,cfm:_alPlacingType.cfm||400,
elev:3000,col:sysInfo?sysInfo.col:(tDef.col||'#2196F3'),
_angle:0,_autoLayout:true,_alSystemId:sys!.id
};
IT.push(tItem);
sys!.terminals.push(tItem.id);
// Stay in placement mode for rapid placement
alRenderStep(AL_STEP);draw();
showToast('Terminal placed: '+tItem.tag+' ('+tItem.cfm+' CFM)','green');
}
else if(_alPlacingType.mode==='terminal_array'){
var tDef2: any=ITEM_DEFS[_alPlacingType.type];if(!tDef2)return;
var sysInfo2: ALSysType | undefined=AL_SYS_TYPES.find(function(s: ALSysType): boolean {return s.key===sys!.sysType;});
var cnt: number=_alPlacingType.count||5;
var spMm: number=_alPlacingType.spacing||2000;
var spPx: number=mm2px(spMm);
var isH: boolean=_alPlacingType.direction==='horiz';
for(var ai: number=0;ai<cnt;ai++){
var aItem: any={
id:Date.now()+ai+Math.floor(Math.random()*1000),
tp:_alPlacingType.type,cat:tDef2.cat||'term',
tag:tDef2.px?tDef2.px+'-'+String(iCtr++).padStart(2,'0'):'T-'+iCtr++,
x:p.x+(isH?ai*spPx:0),y:p.y+(isH?0:ai*spPx),
w:tDef2.dW||300,h:tDef2.dH||300,
conn:tDef2.dC||200,cfm:_alPlacingType.cfm||400,
elev:3000,col:sysInfo2?sysInfo2.col:(tDef2.col||'#2196F3'),
_angle:0,_autoLayout:true,_alSystemId:sys!.id
};
IT.push(aItem);
sys!.terminals.push(aItem.id);
}
_alPlacingType=null;tool={t:'sel',s:null};
alRenderStep(AL_STEP);draw();
showToast(cnt+' terminals placed in array','green');
}
else if(_alPlacingType.mode==='vav'){
var vDef: any=ITEM_DEFS[_alPlacingType.type]||ITEM_DEFS['vav_rect'];
var vItem: any={
id:Date.now(),tp:_alPlacingType.type,cat:'vav',
tag:'VAV-'+String(iCtr++).padStart(2,'0'),
x:p.x,y:p.y,w:vDef?vDef.dW:400,h:vDef?vDef.dH:250,
conn:200,cfm:0,elev:3000,col:'#E91E63',
_damperPct:100,_autoLayout:true,_alSystemId:sys!.id
};
IT.push(vItem);
sys!.vavBoxes.push(vItem.id);
_alPlacingType=null;tool={t:'sel',s:null};
alRenderStep(AL_STEP);draw();
showToast('VAV box placed: '+vItem.tag,'green');
}
}

// ─── STEP 5: GENERATE ROUTES ────────────────────────────────────
function alGenerateRoutes(): void {
var sys: ALSystem | null=AL_SEL_SYS;if(!sys)return;
sys.routeOptions=[];
// Generate 3 strategies
var r1: ALRoute | null=alGen_TrunkBranch(sys);if(r1)sys.routeOptions.push(r1);
var r2: ALRoute | null=alGen_Perimeter(sys);if(r2)sys.routeOptions.push(r2);
var r3: ALRoute | null=alGen_Radial(sys);if(r3)sys.routeOptions.push(r3);
// Score each
sys.routeOptions.forEach(function(r: ALRoute): void {r.score=alScoreRoute(r);});
// Sort by score
sys.routeOptions.sort(function(a: ALRoute, b: ALRoute): number {return b.score-a.score;});
sys.selectedRoute=0;
}

function alStep5_Render(c: HTMLElement, sys: ALSystem, col: string): void {
var h: string='<div style="padding:10px">';
h+='<div style="font-weight:700;font-size:0.9rem;color:'+col+';margin-bottom:8px">Step 5: Select Route</div>';
if(sys.routeOptions.length===0){
h+='<div style="text-align:center;padding:20px;color:#999">No routes generated. Ensure equipment and terminals are placed.</div>';
h+='<button onclick="alGenerateRoutes();alRenderStep(5);draw();" class="bp" style="width:100%;font-size:0.7rem">\u{1F504} Regenerate Routes</button>';
}else{
h+='<div style="font-size:0.65rem;color:#666;margin-bottom:6px">Select a routing strategy. Routes are shown on canvas.</div>';
sys.routeOptions.forEach(function(r: ALRoute, ri: number): void {
var isSel: boolean=ri===sys.selectedRoute;
var stratLabel: string=r.strategy==='trunk_branch'?'Trunk & Branch':r.strategy==='perimeter'?'Perimeter Loop':'Radial (Direct)';
var stratIcon: string=r.strategy==='trunk_branch'?'\u{1F332}':r.strategy==='perimeter'?'\u{1F532}':'\u{1F578}';
h+='<div onclick="alSelectRoute('+ri+')" style="border:2px solid '+(isSel?col:'#ddd')+';background:'+(isSel?'#E3F2FD':'#fff')+';border-radius:8px;padding:8px;margin:4px 0;cursor:pointer">';
h+='<div style="font-weight:700;font-size:0.75rem">'+stratIcon+' '+stratLabel+'</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin-top:4px;font-size:0.6rem">';
h+='<div><span style="color:#666">Score:</span> <b style="color:'+(r.score>80?'#4CAF50':r.score>60?'#FF9800':'#F44336')+'">'+r.score+'/100</b></div>';
h+='<div><span style="color:#666">Length:</span> '+r.totalLength.toFixed(1)+'m</div>';
h+='<div><span style="color:#666">Segs:</span> '+r.segments.length+'</div>';
h+='</div></div>';
});
h+='<button onclick="alGenerateRoutes();alRenderStep(5);draw();" class="bs" style="width:100%;margin-top:8px;font-size:0.65rem">\u{1F504} Regenerate</button>';
}
h+='</div>';
c.innerHTML=h;
}

function alSelectRoute(idx: number): void {
AL_SEL_SYS!.selectedRoute=idx;
alRenderStep(5);draw();
}

// ─── ROUTE GENERATION: TRUNK & BRANCH ───────────────────────────
function alGen_TrunkBranch(sys: ALSystem): ALRoute | null {
var eq: ALEquipment=sys.equipment;if(!eq.itId)return null;
var eqIt: any=IT.find(function(i: any): boolean {return i.id===eq.itId;});
if(!eqIt)return null;
var terms: any[]=sys.terminals.map(function(tid: number): any {return IT.find(function(i: any): boolean {return i.id===tid;});}).filter(Boolean);
if(terms.length===0)return null;

var route: ALRoute={id:Date.now(),systemId:sys.id,strategy:'trunk_branch',score:0,segments:[],junctions:[],totalLength:0,estimatedSP:0};
var ex: number=eqIt.x,ey: number=eqIt.y;

// Find centroid of terminals to determine trunk direction
var cx2: number=0,cy2: number=0;terms.forEach(function(t: any): void {cx2+=t.x;cy2+=t.y;});
cx2/=terms.length;cy2/=terms.length;

// Determine primary trunk direction
var dx: number=cx2-ex,dy: number=cy2-ey;
var isHoriz: boolean=Math.abs(dx)>=Math.abs(dy);

// Sort terminals along trunk axis
terms.sort(function(a: any, b: any): number {return isHoriz?(a.x-b.x):(a.y-b.y);});

// Create trunk line from equipment toward terminal cluster
var trunkEnd: ALPoint=isHoriz?{x:terms[terms.length-1].x,y:ey}:{x:ex,y:terms[terms.length-1].y};
var segId: number=1;

// Main trunk segment
var trunkSeg: ALRouteSegment={id:segId++,from:{x:ex,y:ey},to:{x:trunkEnd.x,y:trunkEnd.y},cfm:0,role:'trunk',ductShape:sys.ductMode==='Mix'?sys.mixRules.trunk:sys.ductMode,connectedTerminals:[],fittingsNeeded:[]};
route.segments.push(trunkSeg);

// Create branches from trunk to each terminal
var totalCfm: number=0;
terms.forEach(function(t: any): void {
totalCfm+=(t.cfm||0);
// Find closest point on trunk for branch takeoff
var bx: number,by: number;
if(isHoriz){bx=t.x;by=ey;}else{bx=ex;by=t.y;}

// Branch junction on trunk
route.junctions.push({x:bx,y:by,type:'tee',segIds:[]});

// Branch segment from trunk to terminal
var branchSeg: ALRouteSegment={id:segId++,from:{x:bx,y:by},to:{x:t.x,y:t.y},cfm:t.cfm||0,role:'branch',ductShape:sys.ductMode==='Mix'?sys.mixRules.branch:sys.ductMode,connectedTerminals:[t.id],fittingsNeeded:['tee']};
route.segments.push(branchSeg);
trunkSeg.connectedTerminals.push(t.id);
});

// Set trunk CFM to total
trunkSeg.cfm=totalCfm;

// Calculate total length
route.totalLength=0;
route.segments.forEach(function(seg: ALRouteSegment): void {
var sl: number=Math.sqrt(Math.pow(seg.to.x-seg.from.x,2)+Math.pow(seg.to.y-seg.from.y,2));
seg._length=sl/(ppm||50);// convert px to meters
route.totalLength+=seg._length;
});

return route;
}

// ─── ROUTE GENERATION: PERIMETER ────────────────────────────────
function alGen_Perimeter(sys: ALSystem): ALRoute | null {
var eq: ALEquipment=sys.equipment;if(!eq.itId)return null;
var eqIt: any=IT.find(function(i: any): boolean {return i.id===eq.itId;});if(!eqIt)return null;
var terms: any[]=sys.terminals.map(function(tid: number): any {return IT.find(function(i: any): boolean {return i.id===tid;});}).filter(Boolean);
if(terms.length===0)return null;

var route: ALRoute={id:Date.now()+1,systemId:sys.id,strategy:'perimeter',score:0,segments:[],junctions:[],totalLength:0,estimatedSP:0};
var ex: number=eqIt.x,ey: number=eqIt.y;
var segId: number=1;

// Find bounding box of terminals
var minX: number=Infinity,minY: number=Infinity,maxX: number=-Infinity,maxY: number=-Infinity;
terms.forEach(function(t: any): void {
if(t.x<minX)minX=t.x;if(t.y<minY)minY=t.y;
if(t.x>maxX)maxX=t.x;if(t.y>maxY)maxY=t.y;
});
// Pad bounding box
var pad: number=30/zm;minX-=pad;minY-=pad;maxX+=pad;maxY+=pad;

// Create perimeter path from equipment around bounding box
var totalCfm: number=terms.reduce(function(s: number, t: any): number {return s+(t.cfm||0);},0);
var corners: ALPoint[]=[{x:minX,y:minY},{x:maxX,y:minY},{x:maxX,y:maxY},{x:minX,y:maxY}];

// Find closest corner to equipment
var closestIdx: number=0,closestDist: number=Infinity;
corners.forEach(function(c2: ALPoint, i: number): void {
var d: number=Math.sqrt(Math.pow(c2.x-ex,2)+Math.pow(c2.y-ey,2));
if(d<closestDist){closestDist=d;closestIdx=i;}
});

// Create segments along perimeter starting from equipment
// First: equipment to closest corner
route.segments.push({id:segId++,from:{x:ex,y:ey},to:{x:corners[closestIdx].x,y:corners[closestIdx].y},cfm:totalCfm,role:'trunk',ductShape:sys.ductMode==='Mix'?sys.mixRules.trunk:sys.ductMode,connectedTerminals:[],fittingsNeeded:[]});

// Then along perimeter
for(var i: number=0;i<4;i++){
var fromIdx: number=(closestIdx+i)%4;
var toIdx: number=(closestIdx+i+1)%4;
route.segments.push({id:segId++,from:{x:corners[fromIdx].x,y:corners[fromIdx].y},to:{x:corners[toIdx].x,y:corners[toIdx].y},cfm:Math.round(totalCfm*(1-i/4)),role:'trunk',ductShape:sys.ductMode==='Mix'?sys.mixRules.trunk:sys.ductMode,connectedTerminals:[],fittingsNeeded:['bend90']});
route.junctions.push({x:corners[fromIdx].x,y:corners[fromIdx].y,type:'bend90',segIds:[]});
}

// Create branches from perimeter to each terminal
terms.forEach(function(t: any): void {
// Find nearest perimeter point
var bestDist: number=Infinity,bestPt: ALPoint | null=null;
route.segments.forEach(function(seg: ALRouteSegment): void {
// Project terminal onto segment
var sdx: number=seg.to.x-seg.from.x,sdy: number=seg.to.y-seg.from.y;
var sl2: number=sdx*sdx+sdy*sdy;if(sl2<1)return;
var t2: number=Math.max(0,Math.min(1,((t.x-seg.from.x)*sdx+(t.y-seg.from.y)*sdy)/sl2));
var px2: number=seg.from.x+t2*sdx,py2: number=seg.from.y+t2*sdy;
var d: number=Math.sqrt(Math.pow(t.x-px2,2)+Math.pow(t.y-py2,2));
if(d<bestDist){bestDist=d;bestPt={x:px2,y:py2};}
});
if(bestPt){
route.segments.push({id:segId++,from:{x:bestPt.x,y:bestPt.y},to:{x:t.x,y:t.y},cfm:t.cfm||0,role:'branch',ductShape:sys.ductMode==='Mix'?sys.mixRules.branch:sys.ductMode,connectedTerminals:[t.id],fittingsNeeded:['tee']});
route.junctions.push({x:bestPt.x,y:bestPt.y,type:'tee',segIds:[]});
}
});

route.totalLength=0;
route.segments.forEach(function(seg: ALRouteSegment): void {
seg._length=Math.sqrt(Math.pow(seg.to.x-seg.from.x,2)+Math.pow(seg.to.y-seg.from.y,2))/(ppm||50);
route.totalLength+=seg._length;
});
return route;
}

// ─── ROUTE GENERATION: RADIAL ───────────────────────────────────
function alGen_Radial(sys: ALSystem): ALRoute | null {
var eq: ALEquipment=sys.equipment;if(!eq.itId)return null;
var eqIt: any=IT.find(function(i: any): boolean {return i.id===eq.itId;});if(!eqIt)return null;
var terms: any[]=sys.terminals.map(function(tid: number): any {return IT.find(function(i: any): boolean {return i.id===tid;});}).filter(Boolean);
if(terms.length===0)return null;

var route: ALRoute={id:Date.now()+2,systemId:sys.id,strategy:'radial',score:0,segments:[],junctions:[],totalLength:0,estimatedSP:0};
var ex: number=eqIt.x,ey: number=eqIt.y;
var segId: number=1;

// Direct orthogonal path from equipment to each terminal
terms.forEach(function(t: any): void {
// Horizontal then vertical
var midX: number=t.x,midY: number=ey;
// Horizontal segment
if(Math.abs(t.x-ex)>5){
route.segments.push({id:segId++,from:{x:ex,y:ey},to:{x:midX,y:midY},cfm:t.cfm||0,role:'branch',ductShape:sys.ductMode==='Mix'?sys.mixRules.branch:sys.ductMode,connectedTerminals:[t.id],fittingsNeeded:[]});
}
// Vertical segment
if(Math.abs(t.y-ey)>5){
route.segments.push({id:segId++,from:{x:midX,y:midY},to:{x:t.x,y:t.y},cfm:t.cfm||0,role:'branch',ductShape:sys.ductMode==='Mix'?sys.mixRules.branch:sys.ductMode,connectedTerminals:[t.id],fittingsNeeded:['bend90']});
route.junctions.push({x:midX,y:midY,type:'bend90',segIds:[]});
}
});

route.totalLength=0;
route.segments.forEach(function(seg: ALRouteSegment): void {
seg._length=Math.sqrt(Math.pow(seg.to.x-seg.from.x,2)+Math.pow(seg.to.y-seg.from.y,2))/(ppm||50);
route.totalLength+=seg._length;
});
return route;
}

// ─── ROUTE SCORING ──────────────────────────────────────────────
function alScoreRoute(route: ALRoute): number {
if(!route||route.segments.length===0)return 0;
var score: number=100;
// Penalize long total length
if(route.totalLength>50)score-=Math.min(30,(route.totalLength-50)*0.5);
// Penalize many segments (more fittings = more pressure drop)
if(route.segments.length>15)score-=Math.min(20,(route.segments.length-15)*2);
// Penalize many junctions
if(route.junctions.length>10)score-=Math.min(15,(route.junctions.length-10)*1.5);
// Bonus for trunk-branch (most efficient for commercial)
if(route.strategy==='trunk_branch')score+=5;
return Math.max(10,Math.min(100,Math.round(score)));
}

// ─── STEP 6: EDIT ROUTE (SINGLE LINE) ──────────────────────────
function alStep6_Render(c: HTMLElement, sys: ALSystem, col: string): void {
var h: string='<div style="padding:10px">';
h+='<div style="font-weight:700;font-size:0.9rem;color:'+col+';margin-bottom:8px">Step 6: Edit Route</div>';
h+='<div style="font-size:0.65rem;color:#666;margin-bottom:6px">Drag waypoints to adjust the route. Right-click for options. Place side-throw terminals on duct lines.</div>';
var route: ALRoute | undefined=sys.routeOptions[sys.selectedRoute];
if(route){
h+='<div style="font-size:0.65rem;margin-bottom:6px"><b>Strategy:</b> '+route.strategy+' | <b>Segments:</b> '+route.segments.length+' | <b>Length:</b> '+route.totalLength.toFixed(1)+'m</div>';
// Side-throw placement
h+='<div style="background:#E3F2FD;padding:8px;border-radius:6px;margin-top:6px">';
h+='<div class="pl" style="font-weight:700">Add Terminal on Duct Line</div>';
h+='<div class="sg"><div class="pg"><div class="pl">Terminal</div><select class="pi" id="alSideTermType" style="width:100%">';
h+='<option value="sq_diff">Square Diffuser</option><option value="rn_diff">Round Diffuser</option>';
h+='<option value="am_slot_1">Slot Diffuser</option><option value="grille_rect">Grille</option>';
h+='</select></div>';
h+='<div class="pg"><div class="pl">CFM</div><input class="pi" type="number" id="alSideTermCfm" value="300" style="width:100%"></div></div>';
h+='<button onclick="alEnterSideThrowMode()" class="bs" style="width:100%;font-size:0.65rem;margin-top:4px">\u{1F4CD} Click Duct Line to Place</button>';
h+='</div>';
}
// Enter edit mode + regenerate
h+='<button onclick="alEnterEditMode()" class="bp" style="width:100%;margin-top:8px;font-size:0.7rem">\u270F Enter Edit Mode (Drag Waypoints)</button>';
h+='<button onclick="alGenerateRoutes();alRenderStep(6);draw();" class="bs" style="width:100%;margin-top:4px;font-size:0.65rem">\u{1F504} Regenerate Routes</button>';
h+='</div>';
c.innerHTML=h;
}

function alEnterEditMode(): void {
tool={t:'al_edit',s:'drag'};
document.getElementById('cMode')!.textContent='AUTO-LAYOUT EDIT: Drag waypoints, right-click for options';
}

function alEnterSideThrowMode(): void {
var type: string=(document.getElementById('alSideTermType') as HTMLSelectElement).value;
var cfm: number=parseInt((document.getElementById('alSideTermCfm') as HTMLInputElement).value)||300;
_alPlacingType={mode:'sidethrow',type:type,cfm:cfm};
tool={t:'al_place',s:type};
document.getElementById('cMode')!.textContent='AUTO-LAYOUT: Click on duct line to place side-throw terminal';
}

// ─── STEP 6: EDIT CLICK HANDLERS ────────────────────────────────
function alEditClick(p: ALPoint): void {
var sys: ALSystem | null=AL_SEL_SYS;if(!sys)return;
var route: ALRoute | undefined=sys.routeOptions[sys.selectedRoute];if(!route)return;

// Check if clicking near a junction (drag handle)
var snapR: number=15/zm;
for(var j: number=0;j<route.junctions.length;j++){
var jn: ALJunction=route.junctions[j];
if(Math.sqrt(Math.pow(p.x-jn.x,2)+Math.pow(p.y-jn.y,2))<snapR){
_alDragJunction={routeIdx:sys.selectedRoute,juncIdx:j,origX:jn.x,origY:jn.y};
return;
}
}
// Check segment endpoints
for(var s: number=0;s<route.segments.length;s++){
var seg: ALRouteSegment=route.segments[s];
if(Math.sqrt(Math.pow(p.x-seg.from.x,2)+Math.pow(p.y-seg.from.y,2))<snapR){
_alDragJunction={routeIdx:sys.selectedRoute,segIdx:s,end:'from',origX:seg.from.x,origY:seg.from.y};
return;
}
if(Math.sqrt(Math.pow(p.x-seg.to.x,2)+Math.pow(p.y-seg.to.y,2))<snapR){
_alDragJunction={routeIdx:sys.selectedRoute,segIdx:s,end:'to',origX:seg.to.x,origY:seg.to.y};
return;
}
}
// Click on segment — select it
_alSelSeg=null;
for(var s2: number=0;s2<route.segments.length;s2++){
var sg: ALRouteSegment=route.segments[s2];
var sdx: number=sg.to.x-sg.from.x,sdy: number=sg.to.y-sg.from.y,sl2: number=sdx*sdx+sdy*sdy;
if(sl2<1)continue;
var t2: number=Math.max(0,Math.min(1,((p.x-sg.from.x)*sdx+(p.y-sg.from.y)*sdy)/sl2));
var px2: number=sg.from.x+t2*sdx,py2: number=sg.from.y+t2*sdy;
if(Math.sqrt(Math.pow(p.x-px2,2)+Math.pow(p.y-py2,2))<10/zm){
_alSelSeg=s2;break;
}
}
draw();
}

function alEditMouseMove(p: ALPoint): void {
if(!_alDragJunction)return;
var sys: ALSystem | null=AL_SEL_SYS;if(!sys)return;
var route: ALRoute | undefined=sys.routeOptions[sys.selectedRoute];if(!route)return;

if(_alDragJunction.juncIdx!==undefined){
route.junctions[_alDragJunction.juncIdx].x=p.x;
route.junctions[_alDragJunction.juncIdx].y=p.y;
// Update connected segments
route.segments.forEach(function(seg: ALRouteSegment): void {
if(Math.abs(seg.from.x-_alDragJunction!.origX)<1&&Math.abs(seg.from.y-_alDragJunction!.origY)<1){
seg.from.x=p.x;seg.from.y=p.y;
}
if(Math.abs(seg.to.x-_alDragJunction!.origX)<1&&Math.abs(seg.to.y-_alDragJunction!.origY)<1){
seg.to.x=p.x;seg.to.y=p.y;
}
});
_alDragJunction.origX=p.x;_alDragJunction.origY=p.y;
}else if(_alDragJunction.segIdx!==undefined){
var seg: ALRouteSegment=route.segments[_alDragJunction.segIdx];
if(_alDragJunction.end==='from'){seg.from.x=p.x;seg.from.y=p.y;}
else{seg.to.x=p.x;seg.to.y=p.y;}
}
// Recalc lengths
route.totalLength=0;
route.segments.forEach(function(seg: ALRouteSegment): void {
seg._length=Math.sqrt(Math.pow(seg.to.x-seg.from.x,2)+Math.pow(seg.to.y-seg.from.y,2))/(ppm||50);
route.totalLength+=seg._length;
});
draw();
}

function alEditMouseUp(): void {
_alDragJunction=null;
}

// ─── STEP 7: APPLY — CONVERT TO FULL 2D DUCTS ──────────────────
function alStep7_Render(c: HTMLElement, sys: ALSystem, col: string): void {
var h: string='<div style="padding:10px">';
h+='<div style="font-weight:700;font-size:0.9rem;color:'+col+';margin-bottom:8px">Step 7: Apply \u2014 Generate Ducts</div>';
var route: ALRoute | undefined=sys.routeOptions[sys.selectedRoute];
if(!route){h+='<div style="color:#999;padding:20px;text-align:center">No route selected</div>';}
else{
h+='<div style="font-size:0.65rem;color:#666;margin-bottom:8px">Press Apply to convert single-line route into fully sized 2D ducts with ASHRAE fittings.</div>';
h+='<div style="background:#f5f5f5;padding:8px;border-radius:6px;font-size:0.65rem;margin-bottom:8px">';
h+='<div><b>Strategy:</b> '+route.strategy+'</div>';
h+='<div><b>Segments:</b> '+route.segments.length+'</div>';
h+='<div><b>Total Length:</b> '+route.totalLength.toFixed(1)+'m</div>';
h+='<div><b>Duct Shape:</b> '+sys.ductMode+'</div>';
if(sys.isVAV)h+='<div><b>VAV System:</b> Yes ('+sys.vavBoxes.length+' boxes)</div>';
h+='</div>';
if(sys.applied){
h+='<div style="background:#E8F5E9;padding:10px;border-radius:6px;text-align:center;font-weight:700;color:#2E7D32">\u2705 Ducts Applied Successfully</div>';
}
}
h+='</div>';
c.innerHTML=h;
}

function alApply(): void {
var sys: ALSystem | null=AL_SEL_SYS;if(!sys)return;
var route: ALRoute | undefined=sys.routeOptions[sys.selectedRoute];if(!route)return;

// Size all segments
alSizeAllSegments(route,sys);

// Create D[] duct entries
alCreateDucts(route,sys);

// Create IT[] fitting entries at junctions
alCreateFittings(route,sys);

// If VAV, create VAV boxes at branch starts
if(sys.isVAV)alCreateVAVBoxes(route,sys);

sys.applied=true;

// Run pressure calculations
if(typeof calcDuctPressure==='function')calcDuctPressure();

alRenderStep(AL_STEP);
draw();
showToast('Auto-Layout applied: '+route.segments.length+' duct segments created','green');
// Auto-advance to step 8
AL_STEP=8;alRenderStep(8);
document.getElementById('cMode')!.textContent='AUTO-LAYOUT: Step 8/8 \u2014 Balance & Simulate';
}

function alSizeAllSegments(route: ALRoute, sys: ALSystem): void {
var sysInfo: any=typeof DUCT_SYS!=='undefined'?DUCT_SYS[sys.sysType]:null;
var velMax: number=sysInfo?sysInfo.velMax:10;
var velTarget: number=velMax*0.75;// Target 75% of max velocity

route.segments.forEach(function(seg: ALRouteSegment): void {
var cfm: number=seg.cfm||0;
var flowM3s: number=cfm*0.000472;
if(flowM3s<=0){seg._sugW=200;seg._sugH=200;seg._sugDia=150;return;}

var shape: string=seg.ductShape||sys.ductMode;
if(shape==='Mix')shape=seg.role==='trunk'?sys.mixRules.trunk:sys.mixRules.branch;

if(shape==='Round'){
// dia = ceil(sqrt(4*flow/(vel*PI)) * 1000 / 25) * 25
var dia: number=Math.ceil(Math.sqrt(4*flowM3s/(velTarget*Math.PI))*1000/25)*25;
seg._sugDia=Math.max(100,Math.min(1200,dia));
seg._sugW=seg._sugDia;seg._sugH=seg._sugDia;
}else if(shape==='Oval'){
// Search FLAT_OVAL_SIZES for first size where area >= flow/vel
var neededArea: number=flowM3s/velTarget;
var bestOval: {w: number; h: number} | null=null;
if(typeof FLAT_OVAL_SIZES!=='undefined'){
for(var i: number=0;i<FLAT_OVAL_SIZES.length;i++){
var fo: {w: number; h: number}=FLAT_OVAL_SIZES[i];
var _fl: number=(fo.w-fo.h)/1000;if(_fl<0)_fl=0;
var _area: number=_fl*(fo.h/1000)+Math.PI*Math.pow(fo.h/2000,2);
if(_area>=neededArea){bestOval=fo;break;}
}
}
if(bestOval){seg._sugW=bestOval.w;seg._sugH=bestOval.h;}
else{seg._sugW=600;seg._sugH=200;}
seg._sugDia=0;
}else{
// Rectangular: assume height proportional to width (aspect ratio ~2:1)
var neededArea2: number=flowM3s/velTarget;
var h2: number=Math.ceil(Math.sqrt(neededArea2/2)*1000/25)*25;// height
var w2: number=Math.ceil((neededArea2/(h2/1000))*1000/50)*50;// width
seg._sugW=Math.max(200,Math.min(2400,w2));
seg._sugH=Math.max(150,Math.min(600,h2));
seg._sugDia=0;
}
});
}

// Terminal types that need flex duct connection (round spigot)
var AL_FLEX_TERMS: string[]=['rn_diff','am_rnd','swirl','am_swirl_fix','am_swirl_adj','drum','jet','nozzle_adj',
'slot','slot_1','slot_2','slot_3','slot_4','am_slot_1','am_slot_2','am_slot_3','am_slot_4'];

function alCreateDucts(route: ALRoute, sys: ALSystem): void {
route.segments.forEach(function(seg: ALRouteSegment, idx: number): void {
var shape: string=seg.ductShape||sys.ductMode;
if(shape==='Mix')shape=seg.role==='trunk'?sys.mixRules.trunk:sys.mixRules.branch;

// Check if branch needs flex duct connection
var needsFlex: boolean=false;var flexTermIt: any=null;var flexDia: number=200;
if(seg.role==='branch'&&seg.connectedTerminals&&seg.connectedTerminals.length>0){
var termId: number=seg.connectedTerminals[0];
flexTermIt=IT.find(function(i: any): boolean {return i.id===termId;});
if(flexTermIt&&AL_FLEX_TERMS.indexOf(flexTermIt.tp)>=0){
needsFlex=true;
flexDia=flexTermIt.conn||ITEM_DEFS[flexTermIt.tp]?.dC||200;
}}

// Calculate segment vector
var sdx: number=seg.to.x-seg.from.x,sdy: number=seg.to.y-seg.from.y;
var sLen: number=Math.sqrt(sdx*sdx+sdy*sdy);
var maxFlexPx: number=mm2px(600);

// If flex needed, shorten duct and place flex between duct end and terminal
var ductEnd: ALPoint={x:seg.to.x,y:seg.to.y};
if(needsFlex&&sLen>maxFlexPx*0.5){
var flexLen: number=Math.min(maxFlexPx,sLen*0.4);
var ux: number=sLen>0?sdx/sLen:0,uy: number=sLen>0?sdy/sLen:0;
ductEnd={x:seg.to.x-ux*flexLen,y:seg.to.y-uy*flexLen};
// Place flex duct item
var flexAngle: number=Math.atan2(sdy,sdx);
var flexMid: ALPoint={x:(ductEnd.x+seg.to.x)/2,y:(ductEnd.y+seg.to.y)/2};
var flexIt: any={
id:Date.now()+2000+idx+Math.floor(Math.random()*1000),
tp:'flex_rnd',cat:'flex',lb:'Flex Round',
tag:'FXR-'+String(iCtr++).padStart(2,'0'),
x:flexMid.x,y:flexMid.y,w:flexDia,h:flexDia,
conn:flexDia,cfm:seg.cfm||0,elev:3000,col:'#E65100',
_angle:flexAngle,_flexLen:flexLen,_flexDia:flexDia,
_autoLayout:true,_alSystemId:sys.id
};
IT.push(flexIt);
}

var d: any={
id:Date.now()+idx+Math.floor(Math.random()*1000),
type:sys.sysType,tag:gTag(sys.sysType),
start:{x:seg.from.x,y:seg.from.y},end:{x:ductEnd.x,y:ductEnd.y},
cfm:seg.cfm||0,
width:seg._sugW||400,height:seg._sugH||200,dia:seg._sugDia||0,
shape:shape==='Oval'?'Oval':shape==='Round'?'Round':'Rectangular',
elev:3000,material:'GI-0.8',insulation:'None',insulPos:'External',
ahuSys:sys.name,segment:seg.role==='trunk'?'Main':'Branch',
_autoLayout:true,_alSystemId:sys.id,_alSegId:seg.id
};
// Calculate derived properties
var dxD: number=d.end.x-d.start.x,dyD: number=d.end.y-d.start.y;
d.length=parseFloat((Math.sqrt(dxD*dxD+dyD*dyD)/(ppm||50)).toFixed(3));
D.push(d);
if(typeof rcD==='function')rcD(d);
});
}

function alCreateFittings(route: ALRoute, sys: ALSystem): void {
var sysCol: string=COL?COL[sys.sysType]:'#2196F3';
route.junctions.forEach(function(jn: ALJunction, idx: number): void {
var fType: string='tee_rect';
if(jn.type==='bend90')fType='elb_rect_90';
else if(jn.type==='wye')fType='wye';
else if(jn.type==='reducer')fType='trans_rect';

var def: any=ITEM_DEFS?ITEM_DEFS[fType]:null;
var fit: any={
id:Date.now()+500+idx+Math.floor(Math.random()*1000),
tp:fType,cat:'ashrae',
tag:(def?def.px:'FIT')+'-'+String(iCtr++).padStart(2,'0'),
x:jn.x,y:jn.y,w:def?def.dW:300,h:def?def.dH:200,
conn:def?def.dC:200,cfm:0,elev:3000,
col:sysCol,_angle:0,
_autoLayout:true,_alSystemId:sys.id
};
IT.push(fit);
});
}

function alCreateVAVBoxes(route: ALRoute, sys: ALSystem): void {
// Place VAV at each branch start
route.segments.forEach(function(seg: ALRouteSegment, idx: number): void {
if(seg.role!=='branch')return;
var cfm: number=seg.cfm||0;
// Find matching VAV model
var vavDB: any[]=sys.ductMode==='Oval'||sys.ductMode==='Round'?(typeof VAV_OVAL!=='undefined'?VAV_OVAL:[]):(typeof VAV_RECT!=='undefined'?VAV_RECT:[]);
var model: any=null;
for(var i: number=0;i<vavDB.length;i++){
if(cfm>=vavDB[i].cfmMin&&cfm<=vavDB[i].cfmMax){model=vavDB[i];break;}
}
if(!model&&vavDB.length>0)model=vavDB[vavDB.length-1];
if(!model)return;

var vav: any={
id:Date.now()+1000+idx+Math.floor(Math.random()*1000),
tp:'vav_rect',cat:'vav',
tag:'VAV-'+String(iCtr++).padStart(2,'0'),
x:seg.from.x,y:seg.from.y,
w:model.L||400,h:model.W||250,
conn:model.X||200,cfm:cfm,elev:3000,
col:'#E91E63',_damperPct:100,
_autoLayout:true,_alSystemId:sys.id
};
IT.push(vav);
sys.vavBoxes.push(vav.id);
});
}

// ─── STEP 8: BALANCE + SIMULATE ─────────────────────────────────
function alStep8_Render(c: HTMLElement, sys: ALSystem, col: string): void {
var h: string='<div style="padding:10px">';
h+='<div style="font-weight:700;font-size:0.9rem;color:'+col+';margin-bottom:8px">Step 8: Balance & Simulate</div>';
// Balance section
h+='<div style="background:#FFF3E0;padding:8px;border-radius:6px;margin-bottom:8px">';
h+='<div class="pl" style="font-weight:700">Auto-Balance</div>';
h+='<button onclick="alRunAutoBalance()" class="bp" style="width:100%;font-size:0.7rem;margin:4px 0">\u2696 Auto-Balance System</button>';
if(sys.balanced){
h+='<div style="color:#2E7D32;font-weight:700;font-size:0.7rem;margin-top:4px">\u2705 System Balanced \u2014 VCDs Placed</div>';
}
h+='</div>';
// Simulation section
h+='<div style="background:#E3F2FD;padding:8px;border-radius:6px">';
h+='<div class="pl" style="font-weight:700">Airflow Simulation</div>';
h+='<select id="alSimMode" onchange="alToggleSimulation(this.value)" class="pi" style="width:100%">';
h+='<option value="off"'+(AL_SIM_MODE==='off'?' selected':'')+'>Off</option>';
h+='<option value="cfm"'+(AL_SIM_MODE==='cfm'?' selected':'')+'>CFM Color Map</option>';
h+='<option value="velocity"'+(AL_SIM_MODE==='velocity'?' selected':'')+'>Velocity (ASHRAE Compliance)</option>';
h+='<option value="pressure"'+(AL_SIM_MODE==='pressure'?' selected':'')+'>Pressure Drop</option>';
h+='<option value="direction"'+(AL_SIM_MODE==='direction'?' selected':'')+'>Flow Direction (Animated)</option>';
h+='<option value="balance"'+(AL_SIM_MODE==='balance'?' selected':'')+'>Balance Status</option>';
h+='</select>';
// Legend
h+='<div id="alSimLegendBox" style="margin-top:6px;font-size:0.6rem"></div>';
h+='</div>';
// System summary
h+='<div style="margin-top:8px;padding:8px;background:#f5f5f5;border-radius:6px;font-size:0.65rem">';
var totalCfm: number=0;sys.terminals.forEach(function(tid: number): void {var it: any=IT.find(function(i: any): boolean {return i.id===tid;});if(it)totalCfm+=(it.cfm||0);});
var sysDucts: any[]=D.filter(function(d: any): boolean {return d._alSystemId===sys.id;});
h+='<div><b>System:</b> '+sys.name+' ('+sys.sysType.toUpperCase()+')</div>';
h+='<div><b>Terminals:</b> '+sys.terminals.length+' | <b>Total CFM:</b> '+totalCfm+'</div>';
h+='<div><b>Ducts:</b> '+sysDucts.length+' | <b>Duct Mode:</b> '+sys.ductMode+'</div>';
if(sys.isVAV)h+='<div><b>VAV Boxes:</b> '+sys.vavBoxes.length+'</div>';
h+='</div>';
// Finish / system manager
h+='<button onclick="alFinishSystem()" class="bp" style="width:100%;margin-top:8px;font-size:0.7rem">\u2705 Finish & Close</button>';
h+='<button onclick="alDeleteSystemDucts()" class="bs" style="width:100%;margin-top:4px;font-size:0.65rem;color:#C62828">\u{1F5D1} Delete Generated Ducts</button>';
h+='</div>';
c.innerHTML=h;
// Update legend
alUpdateSimLegend();
}

// ─── AUTO-BALANCE ───────────────────────────────────────────────
function alRunAutoBalance(): void {
var sys: ALSystem | null=AL_SEL_SYS;if(!sys)return;
// Run pressure calc first
if(typeof calcDuctPressure==='function')calcDuctPressure();

// Get terminals for this system
var terms: any[]=sys.terminals.map(function(tid: number): any {return IT.find(function(i: any): boolean {return i.id===tid;});}).filter(Boolean);
if(terms.length===0){showToast('No terminals to balance','red');return;}

// Trace path for each terminal and find index run
var paths: {terminal: any; path: any; totalSP: number}[]=[];
terms.forEach(function(t: any): void {
if(typeof traceDuctPath==='function'){
var path: any=traceDuctPath(t);
paths.push({terminal:t,path:path,totalSP:path?path.totalSP:0});
}
});

// Find index run (highest SP)
var maxSP: number=0;
paths.forEach(function(p2: {terminal: any; path: any; totalSP: number}): void {if(p2.totalSP>maxSP)maxSP=p2.totalSP;});

// Calculate damper positions and place VCDs
var vcdCount: number=0;
paths.forEach(function(p2: {terminal: any; path: any; totalSP: number}): void {
var deficit: number=maxSP-p2.totalSP;
var damperPct: number=maxSP>0?Math.max(15,Math.min(100,Math.round((p2.totalSP/maxSP)*100))):100;

if(deficit>5){
// Place VCD near terminal
var vcd: any={
id:Date.now()+2000+vcdCount+Math.floor(Math.random()*1000),
tp:'vcd_obd',cat:'fit',
tag:'VCD-'+String(iCtr++).padStart(2,'0'),
x:p2.terminal.x+(20/zm),y:p2.terminal.y,
w:200,h:150,conn:150,cfm:p2.terminal.cfm||0,
elev:3000,col:'#E91E63',
_damperPct:damperPct,_autoLayout:true,_alSystemId:sys!.id
};
// Size VCD to match nearest duct
var nearD: any=null,nearDist: number=Infinity;
D.forEach(function(d: any): void {
if(d._alSystemId!==sys!.id)return;
var mx: number=(d.start.x+d.end.x)/2,my: number=(d.start.y+d.end.y)/2;
var dd: number=Math.sqrt(Math.pow(p2.terminal.x-mx,2)+Math.pow(p2.terminal.y-my,2));
if(dd<nearDist){nearDist=dd;nearD=d;}
});
if(nearD){vcd.h=nearD.height||nearD.dia||200;vcd.w=150;}
IT.push(vcd);
vcdCount++;
}
});

sys.balanced=true;
alRenderStep(8);draw();
showToast('System balanced: '+vcdCount+' VCDs placed, Index run SP: '+maxSP.toFixed(1)+' Pa','green');
}

// ─── SIMULATION ─────────────────────────────────────────────────
function alToggleSimulation(mode: string): void {
AL_SIM_MODE=mode;
if(mode==='direction'){
alStartAnimation();
}else{
if(_alAnimId){cancelAnimationFrame(_alAnimId);_alAnimId=null;}
}
alUpdateSimLegend();
draw();
}

function alStartAnimation(): void {
if(_alAnimId)return;
function tick(): void {
AL_SIM_ANIM++;
draw();
_alAnimId=requestAnimationFrame(tick);
}
_alAnimId=requestAnimationFrame(tick);
}

function alUpdateSimLegend(): void {
var box: HTMLElement | null=document.getElementById('alSimLegendBox');if(!box)return;
var h: string='';
if(AL_SIM_MODE==='cfm'){
h='<div style="display:flex;gap:4px;flex-wrap:wrap">';
h+='<span style="background:#1565C0;color:#fff;padding:1px 4px;border-radius:2px">&gt;4000</span>';
h+='<span style="background:#42A5F5;color:#fff;padding:1px 4px;border-radius:2px">2000-4000</span>';
h+='<span style="background:#4CAF50;color:#fff;padding:1px 4px;border-radius:2px">500-1000</span>';
h+='<span style="background:#A5D6A7;padding:1px 4px;border-radius:2px">&lt;500</span>';
h+='</div>';
}else if(AL_SIM_MODE==='velocity'){
h='<div style="display:flex;gap:4px;flex-wrap:wrap">';
h+='<span style="background:#F44336;color:#fff;padding:1px 4px;border-radius:2px">Over Limit</span>';
h+='<span style="background:#FF9800;color:#fff;padding:1px 4px;border-radius:2px">80-100%</span>';
h+='<span style="background:#4CAF50;color:#fff;padding:1px 4px;border-radius:2px">50-80%</span>';
h+='<span style="background:#FFC107;padding:1px 4px;border-radius:2px">Under Min</span>';
h+='</div>';
}else if(AL_SIM_MODE==='direction'){
h='<div>Animated flow arrows \u2014 speed proportional to velocity</div>';
}else if(AL_SIM_MODE==='balance'){
h='<div style="display:flex;gap:4px;flex-wrap:wrap">';
h+='<span style="background:#4CAF50;color:#fff;padding:1px 4px;border-radius:2px">Balanced 70-100%</span>';
h+='<span style="background:#FF9800;color:#fff;padding:1px 4px;border-radius:2px">Marginal 40-70%</span>';
h+='<span style="background:#F44336;color:#fff;padding:1px 4px;border-radius:2px">Restricted &lt;40%</span>';
h+='</div>';
}
box.innerHTML=h;
}

// ─── CANVAS DRAWING: SINGLE LINES ───────────────────────────────
function alDrawSingleLines(): void {
var sys: ALSystem | null=AL_SEL_SYS;if(!sys)return;
var sysCol: string=COL?COL[sys.sysType]:'#2196F3';

// Before route generation (steps 1-4): draw dotted indicator lines from AHU to each terminal
if(AL_STEP<=4&&sys.equipment.itId&&sys.terminals.length>0){
var eqIt: any=IT.find(function(i: any): boolean {return i.id===sys.equipment.itId;});
if(eqIt){
cx.save();cx.globalAlpha=0.4;cx.strokeStyle=sysCol;cx.lineWidth=1.5/zm;cx.setLineDash([8/zm,6/zm]);
sys.terminals.forEach(function(tid: number): void {
var tIt: any=IT.find(function(i: any): boolean {return i.id===tid;});
if(tIt){cx.beginPath();cx.moveTo(eqIt.x,eqIt.y);cx.lineTo(tIt.x,tIt.y);cx.stroke();}
});
cx.setLineDash([]);cx.restore();
}}

// Draw all route options (step 5) or just selected (step 6+)
if(AL_STEP===5){
sys.routeOptions.forEach(function(r: ALRoute, ri: number): void {
var isSel: boolean=ri===sys.selectedRoute;
alDrawRoute(r,isSel?sysCol:'#ccc',isSel?2.5:1,isSel?[]:[8,4]);
});
}else if(AL_STEP>=6&&!sys.applied){
var route: ALRoute | undefined=sys.routeOptions[sys.selectedRoute];
if(route)alDrawRoute(route,sysCol,2.5,[]);
}
}

function alDrawRoute(route: ALRoute, color: string, lineW: number, dash: number[]): void {
if(!route)return;
var lw: number=(lineW||2)/zm;

route.segments.forEach(function(seg: ALRouteSegment, si: number): void {
var isSel: boolean=(_alSelSeg===si);
cx.strokeStyle=isSel?'#FF5722':color;
cx.lineWidth=isSel?lw*1.5:lw;
cx.setLineDash(dash.length>0?dash.map(function(d: number): number {return d/zm;}):[]);
cx.beginPath();
cx.moveTo(seg.from.x,seg.from.y);
cx.lineTo(seg.to.x,seg.to.y);
cx.stroke();
cx.setLineDash([]);

// CFM label at midpoint
var mx: number=(seg.from.x+seg.to.x)/2;
var my: number=(seg.from.y+seg.to.y)/2;
if(seg.cfm>0){
var fs: number=8/zm;
cx.font='bold '+fs+'px "JetBrains Mono"';
cx.textAlign='center';cx.textBaseline='middle';
var txt: string=seg.cfm+' CFM';
var tw: number=cx.measureText(txt).width+4/zm;
cx.fillStyle='rgba(255,255,255,0.9)';
cx.fillRect(mx-tw/2,my-fs/2-1/zm,tw,fs+2/zm);
cx.fillStyle=color;
cx.fillText(txt,mx,my);
}

// Role indicator
if(seg.role==='trunk'){
cx.fillStyle=color;cx.globalAlpha=0.3;
cx.fillRect(seg.from.x-2/zm,seg.from.y-2/zm,4/zm,4/zm);
cx.globalAlpha=1;
}
});

// Draw junction handles
route.junctions.forEach(function(jn: ALJunction): void {
var r: number=5/zm;
cx.fillStyle=jn.type==='tee'?'#FF9800':jn.type==='bend90'?'#4CAF50':'#9C27B0';
cx.beginPath();cx.arc(jn.x,jn.y,r,0,Math.PI*2);cx.fill();
cx.strokeStyle='#fff';cx.lineWidth=1/zm;
cx.beginPath();cx.arc(jn.x,jn.y,r,0,Math.PI*2);cx.stroke();
});

// Draw segment endpoints as drag handles
route.segments.forEach(function(seg: ALRouteSegment): void {
var r: number=3/zm;
cx.fillStyle='#fff';cx.strokeStyle=color;cx.lineWidth=1.5/zm;
cx.beginPath();cx.arc(seg.from.x,seg.from.y,r,0,Math.PI*2);cx.fill();cx.stroke();
cx.beginPath();cx.arc(seg.to.x,seg.to.y,r,0,Math.PI*2);cx.fill();cx.stroke();
});
}

// ─── SIMULATION OVERLAY DRAWING ─────────────────────────────────
function alDrawSimulation(): void {
if(AL_SIM_MODE==='off')return;
var sys: ALSystem | null=AL_SEL_SYS;
var sysDucts: any[]=sys?D.filter(function(d: any): boolean {return d._alSystemId===sys!.id;}):D;
if(sysDucts.length===0)return;

var sysInfo: any=typeof DUCT_SYS!=='undefined'?DUCT_SYS[sys?sys.sysType:'supply']:null;
var velMax: number=sysInfo?sysInfo.velMax:10;
var velMin: number=sysInfo?sysInfo.velMin:3;

sysDucts.forEach(function(d: any): void {
if(!d.start||!d.end)return;
var lw: number=8/zm;

if(AL_SIM_MODE==='cfm'){
var cfm: number=d.cfm||0;
var col: string=cfm>4000?'#1565C0':cfm>2000?'#42A5F5':cfm>1000?'#90CAF9':cfm>500?'#4CAF50':'#A5D6A7';
cx.strokeStyle=col;cx.lineWidth=lw;cx.globalAlpha=0.6;
cx.beginPath();cx.moveTo(d.start.x,d.start.y);cx.lineTo(d.end.x,d.end.y);cx.stroke();
cx.globalAlpha=1;
// CFM label
var mx: number=(d.start.x+d.end.x)/2,my: number=(d.start.y+d.end.y)/2;
var fs: number=7/zm;
cx.font='bold '+fs+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
cx.fillStyle=col;cx.fillText(cfm+'',mx,my-lw);
}
else if(AL_SIM_MODE==='velocity'){
var vel: number=d._vel||0;
var ratio: number=velMax>0?vel/velMax:0;
var col2: string=vel>velMax?'#F44336':ratio>0.8?'#FF9800':ratio>0.5?'#4CAF50':vel<velMin?'#FFC107':'#81C784';
cx.strokeStyle=col2;cx.lineWidth=lw;cx.globalAlpha=0.6;
cx.beginPath();cx.moveTo(d.start.x,d.start.y);cx.lineTo(d.end.x,d.end.y);cx.stroke();
cx.globalAlpha=1;
var mx2: number=(d.start.x+d.end.x)/2,my2: number=(d.start.y+d.end.y)/2;
var fs2: number=7/zm;
cx.font='bold '+fs2+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
cx.fillStyle=col2;cx.fillText(vel.toFixed(1)+'m/s',mx2,my2-lw);
}
else if(AL_SIM_MODE==='pressure'){
var sp: number=d._spLoss||0;
var maxSP: number=20;// normalize
var ratio2: number=Math.min(1,sp/maxSP);
var r2: number=Math.round(255*ratio2),g2: number=Math.round(255*(1-ratio2));
cx.strokeStyle='rgb('+r2+','+g2+',0)';cx.lineWidth=lw;cx.globalAlpha=0.5;
cx.beginPath();cx.moveTo(d.start.x,d.start.y);cx.lineTo(d.end.x,d.end.y);cx.stroke();
cx.globalAlpha=1;
}
else if(AL_SIM_MODE==='direction'){
// Animated arrows
var dxA: number=d.end.x-d.start.x,dyA: number=d.end.y-d.start.y;
var lenA: number=Math.sqrt(dxA*dxA+dyA*dyA);if(lenA<5)return;
var ux: number=dxA/lenA,uy: number=dyA/lenA;
var vel2: number=d._vel||5;
var spacing: number=40/zm;
var offset: number=(AL_SIM_ANIM*vel2*0.5)%spacing;
var sysCol2: string=COL?COL[d.type]:'#2196F3';

// Determine direction (supply: AHU->terminal, return: terminal->AHU)
var isReturn: boolean=d.type==='return'||d.type==='exhaust'||d.type==='toilet'||d.type==='kitchen';

for(var pos: number=offset;pos<lenA;pos+=spacing){
var ax: number=d.start.x+ux*pos,ay: number=d.start.y+uy*pos;
var arrowLen: number=6/zm;
var dirX: number=isReturn?-ux:ux,dirY: number=isReturn?-uy:uy;
var nx: number=-dirY,ny: number=dirX;

cx.fillStyle=sysCol2;cx.globalAlpha=0.8;
cx.beginPath();
cx.moveTo(ax+dirX*arrowLen,ay+dirY*arrowLen);
cx.lineTo(ax-dirX*arrowLen/2+nx*arrowLen/2,ay-dirY*arrowLen/2+ny*arrowLen/2);
cx.lineTo(ax-dirX*arrowLen/2-nx*arrowLen/2,ay-dirY*arrowLen/2-ny*arrowLen/2);
cx.closePath();cx.fill();
cx.globalAlpha=1;
}
}
else if(AL_SIM_MODE==='balance'){
// Show balance at terminals
}
});

// Balance mode: show at terminals
if(AL_SIM_MODE==='balance'&&sys){
sys.terminals.forEach(function(tid: number): void {
var it: any=IT.find(function(i: any): boolean {return i.id===tid;});if(!it)return;
// Find nearest VCD
var vcd: any=IT.find(function(v: any): boolean {return v._alSystemId===sys!.id&&v.tp&&v.tp.indexOf('vcd')>=0&&Math.sqrt(Math.pow(v.x-it.x,2)+Math.pow(v.y-it.y,2))<100/zm;});
var pct: number=vcd?vcd._damperPct:100;
var col3: string=pct>=70?'#4CAF50':pct>=40?'#FF9800':'#F44336';
var r3: number=12/zm;
cx.fillStyle=col3;cx.globalAlpha=0.7;
cx.beginPath();cx.arc(it.x,it.y,r3,0,Math.PI*2);cx.fill();
cx.globalAlpha=1;
cx.fillStyle='#fff';cx.font='bold '+7/zm+'px "JetBrains Mono"';
cx.textAlign='center';cx.textBaseline='middle';
cx.fillText(pct+'%',it.x,it.y);
// CFM label below
cx.fillStyle=col3;cx.font=6/zm+'px "JetBrains Mono"';
cx.fillText((it.cfm||0)+' CFM',it.x,it.y+r3+4/zm);
});
}
}

// ─── FINISH / DELETE ────────────────────────────────────────────
function alFinishSystem(): void {
var sys: ALSystem | null=AL_SEL_SYS;if(!sys)return;
// Save to AL_SYSTEMS if not already there
if(!AL_SYSTEMS.find(function(s: ALSystem): boolean {return s.id===sys!.id;})){
AL_SYSTEMS.push(sys);_alSysCounter++;
}
// Save route
var route: ALRoute | undefined=sys.routeOptions[sys.selectedRoute];
if(route&&!AL_ROUTES.find(function(r: ALRoute): boolean {return r.id===route!.id;})){
AL_ROUTES.push(route);
}
AL_SEL_SYS=null;
closeAutoLayout();
showToast('HVAC Auto-Layout system saved: '+sys.name,'green');
}

function alDeleteSystemDucts(): void {
var sys: ALSystem | null=AL_SEL_SYS;if(!sys)return;
if(!confirm('Delete all generated ducts and fittings for '+sys.name+'?'))return;
D=D.filter(function(d: any): boolean {return d._alSystemId!==sys!.id;});
IT=IT.filter(function(it: any): boolean {return it._alSystemId!==sys!.id||sys!.terminals.indexOf(it.id)>=0||it.id===sys!.equipment.itId;});
sys.applied=false;sys.balanced=false;sys.vavBoxes=[];
alRenderStep(8);draw();
showToast('Deleted generated ducts for '+sys.name,'red');
}

// ─── SYSTEM MANAGER ─────────────────────────────────────────────
function alShowSystemManager(): void {
var pop: HTMLDivElement=document.createElement('div');
pop.style.cssText='position:fixed;top:10%;left:10%;width:80%;height:80%;background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);z-index:10002;overflow-y:auto;padding:0';
var h: string='<div style="background:linear-gradient(135deg,#D50000,#FF1744);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.95rem">\u{1F300} HVAC Auto-Layout System Manager</span>';
h+='<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700">\u2715</button>';
h+='</div><div style="padding:16px">';
if(AL_SYSTEMS.length===0){
h+='<div style="text-align:center;padding:40px;color:#999">No auto-layout systems defined yet. Click Auto Layout to create one.</div>';
}else{
h+='<table style="width:100%;border-collapse:collapse;font-size:0.7rem">';
h+='<tr style="background:#e0e0e0;font-weight:700"><td style="padding:4px 8px;border:1px solid #ccc">System</td><td style="padding:4px 8px;border:1px solid #ccc">Type</td><td style="padding:4px 8px;border:1px solid #ccc">Terminals</td><td style="padding:4px 8px;border:1px solid #ccc">Mode</td><td style="padding:4px 8px;border:1px solid #ccc">Status</td><td style="padding:4px 8px;border:1px solid #ccc">Actions</td></tr>';
AL_SYSTEMS.forEach(function(sys: ALSystem): void {
var status: string=sys.balanced?'\u2705 Balanced':sys.applied?'\u26A1 Applied':'\u{1F4DD} Draft';
h+='<tr><td style="padding:4px 8px;border:1px solid #ccc;font-weight:700">'+sys.name+'</td>';
h+='<td style="padding:4px 8px;border:1px solid #ccc">'+sys.sysType.toUpperCase()+'</td>';
h+='<td style="padding:4px 8px;border:1px solid #ccc">'+sys.terminals.length+'</td>';
h+='<td style="padding:4px 8px;border:1px solid #ccc">'+sys.ductMode+(sys.isVAV?' (VAV)':'')+'</td>';
h+='<td style="padding:4px 8px;border:1px solid #ccc">'+status+'</td>';
h+='<td style="padding:4px 8px;border:1px solid #ccc"><button onclick="alEditSystem('+sys.id+');this.closest(\'div[style]\').remove()" style="background:#1A237E;color:#fff;border:none;border-radius:3px;padding:2px 8px;cursor:pointer;font-size:0.6rem;margin-right:4px">Edit</button>';
h+='<button onclick="alRemoveSystem('+sys.id+');this.closest(\'div[style]\').remove()" style="background:#C62828;color:#fff;border:none;border-radius:3px;padding:2px 8px;cursor:pointer;font-size:0.6rem">Delete</button></td></tr>';
});
h+='</table>';
}
h+='<button onclick="this.parentElement.parentElement.remove();openAutoLayout()" class="bp" style="margin-top:12px;font-size:0.7rem">+ New Auto-Layout System</button>';
h+='</div>';
// Footer
h+='<div style="background:#D50000;color:#fff;padding:8px 16px;border-radius:0 0 12px 12px;font-size:0.6rem;display:flex;justify-content:space-between">';
h+='<b>Developed by MAARS TECH ENGINEERS</b><span>MEP Design Studio V9.22</span>';
h+='</div>';
pop.innerHTML=h;
document.body.appendChild(pop);
}

function alEditSystem(sysId: number): void {
var sys: ALSystem | undefined=AL_SYSTEMS.find(function(s: ALSystem): boolean {return s.id===sysId;});
if(!sys)return;
AL_SEL_SYS=sys;
openAutoLayout();
AL_STEP=1;alRenderStep(1);
}

function alRemoveSystem(sysId: number): void {
if(!confirm('Delete this system and all its generated ducts?'))return;
D=D.filter(function(d: any): boolean {return d._alSystemId!==sysId;});
IT=IT.filter(function(it: any): boolean {return it._alSystemId!==sysId;});
AL_SYSTEMS=AL_SYSTEMS.filter(function(s: ALSystem): boolean {return s.id!==sysId;});
AL_ROUTES=AL_ROUTES.filter(function(r: ALRoute): boolean {return r.systemId!==sysId;});
draw();showToast('System deleted','red');
}
