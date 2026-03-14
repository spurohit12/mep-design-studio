// MEP Design Studio V9.22 — MAARS TECH ENGINEERS
// Developed by MAARS TECH ENGINEERS, 116, Damji Shamji Udhyog Bhavan
// Veera Desai Road, Andheri (W), Mumbai 400053
// M: +91-9820414503, +91-7977849838 | Email: virajbes@gmail.com | Sandeep Purohti

// ═══ UI MODULE — Project Manager, Export, Save/Load, BOQ, Reports ═══

// ═══════════════════════════════════════════════════════════════════
// ARCH FC SCHEDULE + ARCHITECTURE LEGEND — Separate A3 PDF Export
// ═══════════════════════════════════════════════════════════════════
function exportArchFCSchedulePDF(){
if(!window.jspdf){alert('jsPDF library not loaded. Please refresh page.');return;}
var LP=LEGEND_PROJECT;
var doc=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a3'});
var pw=420,ph=297;
// ═══ HELPER: Draw Title Block Border + Header ═══
function drawTitleBlock(doc,sheetTitle,sheetNo){
  doc.setDrawColor(26,35,126);doc.setLineWidth(1);doc.rect(5,5,pw-10,ph-10);doc.setLineWidth(0.3);doc.rect(8,8,pw-16,ph-16);
  // Top header band
  doc.setFillColor(26,35,126);doc.rect(8,8,pw-16,18,'F');
  doc.setTextColor(255,255,255);doc.setFontSize(13);doc.setFont('helvetica','bold');
  doc.text(sheetTitle,pw/2,19,{align:'center'});
  doc.setFontSize(7);doc.text('MAARS TECH ENGINEERS',pw-14,15,{align:'right'});
  // Project info band
  doc.setFillColor(245,245,245);doc.rect(8,26,pw-16,14,'F');
  doc.setDrawColor(180,180,180);doc.setLineWidth(0.2);doc.rect(8,26,pw-16,14);
  doc.setTextColor(33,33,33);doc.setFontSize(7);doc.setFont('helvetica','bold');
  var pY=33;
  doc.text('Client: '+(LP.client||'____________________'),12,pY);
  doc.text('Project: '+(LP.project||'____________________'),90,pY);
  doc.text('Location: '+(LP.location||'____________________'),200,pY);
  doc.text('Application: '+(LP.application||'____________________'),300,pY);
  doc.setFontSize(6);doc.setFont('helvetica','normal');
  doc.text('Date: '+(LP.date||'____'),12,pY+5);
  doc.text('Drawn: '+(LP.drawnBy||'____'),60,pY+5);
  doc.text('Checked: '+(LP.checkedBy||'____'),110,pY+5);
  doc.text('Rev: '+(LP.revNo||'R0'),160,pY+5);
  doc.text('Dwg: '+(LP.dwgNo||'____'),200,pY+5);
  doc.text('Sheet: '+sheetNo,260,pY+5);
  // Bottom bar
  doc.setFillColor(26,35,126);doc.rect(8,ph-16,pw-16,8,'F');
  doc.setTextColor(255,255,255);doc.setFontSize(5.5);
  doc.text('MEP Suite V9.22 | Architecture Schedule & Legend | '+new Date().toISOString().slice(0,10)+' | MAARS TECH ENGINEERS',pw/2,ph-11,{align:'center'});
  doc.setTextColor(0);
  return 46; // startY for content
}

// ════════════════════════════════════════════════════
// PAGE 1: FALSE CEILING SCHEDULE (Detailed)
// ════════════════════════════════════════════════════
var startY=drawTitleBlock(doc,'FALSE CEILING SCHEDULE','1 of 2');
// Group FCs by type
var fcByType={};var fcAll=ARCH_FALSECEILS||[];
fcAll.forEach(function(fc){
  var p=fc.props;var cat=p.cat||'Grid';var key=cat+'_'+(p.awiBrand||p.name||'Generic');
  if(!fcByType[key])fcByType[key]={cat:cat,brand:p.awiBrand||'',name:p.name||'Generic',mat:p.mat||'',thk:p.thk||0,gridW:p.gridW||0,gridH:p.gridH||0,nrc:p.nrc||'',cac:p.cac||'',tee:p.tee||'',reflectance:p.reflectance||'',edge:p.edge||'',humidity:p.humidity||'',baffleGap:p.baffleGap||0,baffleW:p.baffleW||0,baffleH:p.baffleH||0,baffleDir:p.baffleDir||'',baffleMat:p.baffleMat||'',code:p.code||'',items:[],totalArea:0};
  var areaSqM=0;var area=fc.areaRef;
  if(area&&area.pts&&area.pts.length>=3){for(var i=0,j=area.pts.length-1;i<area.pts.length;j=i++){areaSqM+=(area.pts[j].x*area.pts[i].y-area.pts[i].x*area.pts[j].y);}areaSqM=Math.abs(areaSqM/2)/(ppm*ppm);}
  fcByType[key].items.push({tag:fc.tag,area:areaSqM,el:p.fcHeight||2700});
  fcByType[key].totalArea+=areaSqM;
});
// Build individual FC rows
var fcRows=[];var grandTotalArea=0;
fcAll.forEach(function(fc){
  var p=fc.props;
  var areaSqM=0;var area=fc.areaRef;
  if(area&&area.pts&&area.pts.length>=3){for(var i=0,j=area.pts.length-1;i<area.pts.length;j=i++){areaSqM+=(area.pts[j].x*area.pts[i].y-area.pts[i].x*area.pts[j].y);}areaSqM=Math.abs(areaSqM/2)/(ppm*ppm);}
  grandTotalArea+=areaSqM;
  var gridTxt=p.cat==='Baffle'?((p.baffleMat||'')+' '+(p.baffleW||'')+'\u00D7'+(p.baffleH||'')+'mm'):(p.gridW&&p.gridH)?(p.gridW+'\u00D7'+p.gridH+'mm'):'Plain';
  var baffNote=p.cat==='Baffle'?'Gap:'+(p.baffleGap||75)+'mm Dir:'+(p.baffleDir||'V'):'';
  fcRows.push([
    fc.tag||'-',
    p.name||'-',
    p.cat||'Grid',
    gridTxt,
    (p.mat||'-').substring(0,35),
    (p.thk||0)+'mm',
    p.tee||'-',
    (p.fcHeight||2700)+'mm',
    areaSqM.toFixed(2)+' m\u00B2',
    String(p.nrc||'-'),
    String(p.cac||'-'),
    String(p.reflectance||'-'),
    p.awiBrand?'AWI '+p.awiBrand:(p.brand||'-'),
    p.code||'-',
    p.humidity||'-',
    baffNote||'-'
  ]);
});
// Detailed FC table
if(fcRows.length>0){
  doc.autoTable({
    startY:startY,
    head:[['Tag','Name','Cat','Grid/Blade','Material','Thk','Frame/Tee','Soffit','Area','NRC','CAC','LR','Brand','Code','Humidity','Notes']],
    body:fcRows,
    theme:'striped',
    headStyles:{fillColor:[69,39,160],fontSize:4.5,textColor:[255,255,255],halign:'center'},
    styles:{fontSize:4,cellPadding:1.2,overflow:'linebreak'},
    columnStyles:{0:{cellWidth:10,fontStyle:'bold'},1:{cellWidth:28},2:{cellWidth:10},3:{cellWidth:22},4:{cellWidth:35},5:{cellWidth:10},6:{cellWidth:16},7:{cellWidth:12},8:{cellWidth:14,halign:'center',fontStyle:'bold'},9:{cellWidth:10,halign:'center'},10:{cellWidth:10,halign:'center'},11:{cellWidth:10,halign:'center'},12:{cellWidth:22},13:{cellWidth:16},14:{cellWidth:16},15:{cellWidth:20}},
    margin:{left:10,right:10},
    didParseCell:function(data){
      if(data.section==='body'){
        var nrc=parseFloat(data.row.raw[9]);if(nrc>=0.7){data.cell.styles.textColor=[46,125,50];}
        var cac=parseInt(data.row.raw[10]);if(cac>=35){data.cell.styles.textColor=[21,101,192];}
        if(data.row.raw[12]&&data.row.raw[12].indexOf('AWI')===0){data.cell.styles.fillColor=[232,234,246];}
      }
    }
  });
  // Grand Total row
  var fY=doc.lastAutoTable.finalY+2;
  doc.setFillColor(69,39,160);doc.rect(10,fY,pw-20,8,'F');
  doc.setTextColor(255,255,255);doc.setFontSize(7);doc.setFont('helvetica','bold');
  doc.text('GRAND TOTAL: '+fcAll.length+' FC Zones | '+grandTotalArea.toFixed(2)+' m\u00B2',pw/2,fY+5.5,{align:'center'});
  fY+=12;
  // ─── Type-wise Summary Table ───
  doc.setTextColor(0);doc.setFontSize(8);doc.setFont('helvetica','bold');
  doc.text('\u25A0 TYPE-WISE SUMMARY',12,fY);fY+=2;
  var summRows=[];
  Object.keys(fcByType).forEach(function(k){
    var g=fcByType[k];
    summRows.push([g.cat,g.name,g.mat.substring(0,40),g.brand?'AWI '+g.brand:'-',String(g.nrc||'-'),String(g.cac||'-'),g.items.length+'',g.totalArea.toFixed(2)+' m\u00B2']);
  });
  doc.autoTable({
    startY:fY,
    head:[['Category','Ceiling Type','Material','Brand','NRC','CAC','Qty (Zones)','Total Area']],
    body:summRows,
    theme:'grid',
    headStyles:{fillColor:[74,20,140],fontSize:5.5,textColor:[255,255,255]},
    styles:{fontSize:5,cellPadding:2},
    columnStyles:{6:{halign:'center',fontStyle:'bold'},7:{halign:'center',fontStyle:'bold',textColor:[69,39,160]}},
    margin:{left:10,right:10}
  });
  // Armstrong summary
  var awiZones=fcAll.filter(function(fc){return fc.props.awiBrand;});
  if(awiZones.length>0){
    var aY=doc.lastAutoTable.finalY+4;
    doc.setFontSize(6);doc.setFont('helvetica','italic');doc.setTextColor(26,35,126);
    doc.text('Armstrong World Industries products: '+awiZones.length+' zones across '+Object.keys(fcByType).filter(function(k){return fcByType[k].brand;}).length+' types',12,aY);
  }
}else{
  doc.setFontSize(10);doc.setTextColor(150,150,150);doc.text('No false ceiling zones defined.',pw/2,startY+20,{align:'center'});
}

// ════════════════════════════════════════════════════
// PAGE 2: ARCHITECTURE LEGEND (Separate from MEP)
// ════════════════════════════════════════════════════
doc.addPage([420,297],'landscape');
var sY2=drawTitleBlock(doc,'ARCHITECTURE LEGEND & ABBREVIATIONS','2 of 2');
var cX=12;
// ─── Section 1: Wall Types Legend — only placed types ───
doc.setFontSize(9);doc.setFont('helvetica','bold');doc.setTextColor(93,64,55);
doc.text('\u25A0 WALL TYPES',cX,sY2);sY2+=2;
var wallLegRows=[];
var _usedWallTypes={};
(ARCH_WALLS||[]).forEach(function(w){
  var k=(w.props.name||'Wall')+'|'+(w.props.thk||0);
  if(!_usedWallTypes[k])_usedWallTypes[k]={name:w.props.name||'Wall',thk:w.props.thk||0,mat:w.props.mat||'-',fire:w.props.fire||'-',code:w.props.code||'-',type:w.type||'wall',count:0};
  _usedWallTypes[k].count++;
});
Object.keys(_usedWallTypes).forEach(function(k){
  var t=_usedWallTypes[k];
  wallLegRows.push([t.name+' ('+t.type+')',t.thk+'mm '+t.mat,t.type==='glazing'?'Dashed':'Hatched',t.fire,t.code,'\u00D7'+t.count]);
});
if(wallLegRows.length>0){
doc.autoTable({startY:sY2,head:[['Type','Specification','Symbol','Fire Rating','Code','Qty']],body:wallLegRows,theme:'grid',headStyles:{fillColor:[93,64,55],fontSize:6},styles:{fontSize:5.5,cellPadding:2},columnStyles:{5:{halign:'center',fontStyle:'bold'}},margin:{left:cX,right:pw/2+10},tableWidth:(pw-30)/2});
}else{doc.setFontSize(6);doc.setTextColor(150);doc.text('No walls placed.',cX,sY2+5);}
var wLegEnd=(wallLegRows.length>0?doc.lastAutoTable.finalY:sY2+8)+4;

// ─── Section 2: Door Types Legend — only placed types ───
doc.setFontSize(9);doc.setFont('helvetica','bold');doc.setTextColor(78,52,46);
doc.text('\u25A0 DOOR TYPES',cX,wLegEnd);wLegEnd+=2;
var doorLegRows=[];
var _usedDoorTypes={};
(ARCH_DOORS||[]).forEach(function(d){
  var k=d.props.name||'Door';
  if(!_usedDoorTypes[k])_usedDoorTypes[k]={name:d.props.name||'Door',w:d.props.w||900,h:d.props.h||2100,mat:d.props.mat||'-',fire:d.props.fire||'-',count:0};
  _usedDoorTypes[k].count++;
});
Object.keys(_usedDoorTypes).forEach(function(k){
  var t=_usedDoorTypes[k];
  doorLegRows.push([t.name,t.w+'\u00D7'+t.h,t.mat,t.fire||'Arc swing','\u00D7'+t.count]);
});
if(doorLegRows.length>0){
doc.autoTable({startY:wLegEnd,head:[['Type','Size (mm)','Material','Fire / Symbol','Qty']],body:doorLegRows,theme:'grid',headStyles:{fillColor:[78,52,46],fontSize:6},styles:{fontSize:5.5,cellPadding:2},columnStyles:{4:{halign:'center',fontStyle:'bold'}},margin:{left:cX,right:pw/2+10},tableWidth:(pw-30)/2});
}else{doc.setFontSize(6);doc.setTextColor(150);doc.text('No doors placed.',cX,wLegEnd+5);}
var dLegEnd=(doorLegRows.length>0?doc.lastAutoTable.finalY:wLegEnd+8)+4;

// ─── Section 3: Window Types Legend — only placed types ───
doc.setFontSize(9);doc.setFont('helvetica','bold');doc.setTextColor(0,96,100);
doc.text('\u25A0 WINDOW TYPES',cX,dLegEnd);dLegEnd+=2;
var winLegRows=[];
var _usedWinTypes={};
(ARCH_WINDOWS||[]).forEach(function(win){
  var k=win.props.name||'Window';
  if(!_usedWinTypes[k])_usedWinTypes[k]={name:win.props.name||'Window',w:win.props.w||1200,h:win.props.h||1500,frame:win.props.frame||'-',sill:win.props.sill||900,count:0};
  _usedWinTypes[k].count++;
});
Object.keys(_usedWinTypes).forEach(function(k){
  var t=_usedWinTypes[k];
  winLegRows.push([t.name,t.w+'\u00D7'+t.h,t.frame,'Sill: '+t.sill+'mm','\u00D7'+t.count]);
});
if(winLegRows.length>0){
doc.autoTable({startY:dLegEnd,head:[['Type','Size (mm)','Frame','Sill Level','Qty']],body:winLegRows,theme:'grid',headStyles:{fillColor:[0,96,100],fontSize:6},styles:{fontSize:5.5,cellPadding:2},columnStyles:{4:{halign:'center',fontStyle:'bold'}},margin:{left:cX,right:pw/2+10},tableWidth:(pw-30)/2});
}else{doc.setFontSize(6);doc.setTextColor(150);doc.text('No windows placed.',cX,dLegEnd+5);}
var leftColEndY=(winLegRows.length>0?doc.lastAutoTable.finalY:dLegEnd+8)+4;

// ─── Section 4: False Ceiling Types Legend (RIGHT COLUMN) ───
var rX=pw/2+5;
doc.setFontSize(9);doc.setFont('helvetica','bold');doc.setTextColor(69,39,160);
doc.text('\u25A0 FALSE CEILING TYPES',rX,sY2);
var fcLegRows=[];
// Collect unique FC types used
var fcUsedTypes={};
fcAll.forEach(function(fc){
  var p=fc.props;var key=p.name;
  if(!fcUsedTypes[key])fcUsedTypes[key]={cat:p.cat,name:p.name,mat:(p.mat||'').substring(0,30),grid:(p.gridW&&p.gridH)?p.gridW+'\u00D7'+p.gridH:'Plain',nrc:p.nrc||'-',cac:p.cac||'-',symbol:p.cat==='Grid'?'Orthogonal grid lines':p.cat==='Baffle'?(p.baffleDir||'V')+' parallel lines':'Solid fill',brand:p.awiBrand?'AWI':'Generic'};
});
Object.keys(fcUsedTypes).forEach(function(k){
  var t=fcUsedTypes[k];
  fcLegRows.push([t.cat,t.name.substring(0,25),t.mat,t.grid,String(t.nrc),String(t.cac),t.symbol,t.brand]);
});
if(fcLegRows.length===0){fcLegRows.push(['-','No FC types placed','-','-','-','-','-','-']);}
doc.autoTable({startY:sY2+2,head:[['Cat','Type','Material','Grid','NRC','CAC','Symbol','Brand']],body:fcLegRows,theme:'grid',headStyles:{fillColor:[69,39,160],fontSize:5.5},styles:{fontSize:5,cellPadding:1.5},margin:{left:rX,right:10},tableWidth:(pw-30)/2});
var fcLegEnd=doc.lastAutoTable.finalY+4;

// ─── Section 5: Baffle Ceiling Legend — only used directions ───
doc.setFontSize(9);doc.setFont('helvetica','bold');doc.setTextColor(139,90,43);
var _usedBaffDirs={};
(ARCH_FALSECEILS||[]).forEach(function(fc){if(fc.props.cat==='Baffle'){var d=fc.props.baffleDir||'V';_usedBaffDirs[d]=(_usedBaffDirs[d]||0)+1;}});
var _bafDirMap={V:['V','Vertical (N-S)','\u2195 Parallel vertical lines','Linear corridors'],H:['H','Horizontal (E-W)','\u2194 Parallel horizontal lines','Wide open areas'],D1:['D1','Diagonal 45\u00B0','\u2197 Lines at 45\u00B0','Lobby accent'],D2:['D2','Diagonal 135\u00B0','\u2198 Lines at 135\u00B0','Counter-diagonal'],R:['R','Radial','\u2726 Lines from center','Circular lobbies']};
var bafLegRows=[];
Object.keys(_usedBaffDirs).forEach(function(d){var r=_bafDirMap[d];if(r)bafLegRows.push([r[0],r[1],r[2],r[3],'\u00D7'+_usedBaffDirs[d]]);});
if(bafLegRows.length>0){
doc.text('\u25A0 BAFFLE CEILING DIRECTIONS',rX,fcLegEnd);fcLegEnd+=2;
doc.autoTable({startY:fcLegEnd,head:[['Code','Direction','Pattern','Application','Qty']],body:bafLegRows,theme:'grid',headStyles:{fillColor:[139,90,43],fontSize:5.5},styles:{fontSize:5,cellPadding:1.5},columnStyles:{4:{halign:'center',fontStyle:'bold'}},margin:{left:rX,right:10},tableWidth:(pw-30)/2});
var bafEnd=doc.lastAutoTable.finalY+4;
}else{var bafEnd=fcLegEnd+2;}

// ─── Section 6: Abbreviations ───
doc.setFontSize(9);doc.setFont('helvetica','bold');doc.setTextColor(33,33,33);
doc.text('\u25A0 ABBREVIATIONS',rX,bafEnd);bafEnd+=2;
var abbrRows=[
  ['NRC','Noise Reduction Coefficient','Sound absorption rating (0 to 1.0)'],
  ['CAC','Ceiling Attenuation Class','Sound blocking between rooms (dB)'],
  ['LR','Light Reflectance','% of light reflected by surface'],
  ['AWI','Armstrong World Industries','Premium ceiling tile manufacturer'],
  ['FFL','Finished Floor Level','Elevation above datum'],
  ['F2F','Floor to Floor','Total storey height'],
  ['RCC','Reinforced Cement Concrete','Structural concrete wall/slab'],
  ['DGU','Double Glazed Unit','Insulated glass unit'],
  ['NBC','National Building Code','Indian building standards'],
  ['ASTM','American Soc. Testing & Materials','International standards body']
];
doc.autoTable({startY:bafEnd,head:[['Abbr','Full Form','Description']],body:abbrRows,theme:'grid',headStyles:{fillColor:[55,71,79],fontSize:5.5},styles:{fontSize:5,cellPadding:1.5},margin:{left:rX,right:10},tableWidth:(pw-30)/2});

// ─── Section 7: General Notes (bottom left) ───
doc.setFontSize(8);doc.setFont('helvetica','bold');doc.setTextColor(191,54,12);
var gnY=leftColEndY+2;
if(gnY<255){
doc.text('\u25A0 GENERAL NOTES',cX,gnY);gnY+=3;
doc.setFontSize(5);doc.setFont('helvetica','normal');doc.setTextColor(66,66,66);
var notes=[
  '1. All dimensions are in millimeters unless otherwise stated.',
  '2. False ceiling heights shown are from FFL to underside of ceiling.',
  '3. NRC \u2265 0.70 is considered high acoustic performance (ASTM C423).',
  '4. CAC \u2265 35 is considered high sound blocking (ASTM E1414).',
  '5. Armstrong products conform to ASTM E1264, Class A fire rated.',
  '6. Grid systems: Exposed T-24 (15/16") or Concealed T-15 (9/16").',
  '7. All ceiling tiles to have HumiGuard Plus sag resistance where specified.',
  '8. Contractor to verify site conditions before ordering ceiling materials.',
  '9. Refer to architectural reflected ceiling plan for layout coordination.',
  '10. Fire-rated assemblies to be installed per UL/FM design specifications.'
];
notes.forEach(function(n){if(gnY<275){doc.text(n,cX,gnY);gnY+=3.5;}});
}

// Save
var fn='ARCH_FCSchedule_Legend_A3_'+new Date().toISOString().slice(0,10)+'.pdf';
doc.save(fn);
document.getElementById('cMode').textContent='\u2705 FC Schedule + Architecture Legend exported: '+fn+' ('+fcAll.length+' FC zones, '+grandTotalArea.toFixed(1)+' m\u00B2 total)';
}

// ═══════════════════════════════════════════════════════════════════
// LAYOUT PDF — jsPDF Vector Drawing of all MEP fixtures
// ═══════════════════════════════════════════════════════════════════
function exportLayoutPDF(withLayout){
  if(!window.jspdf){alert('jsPDF library not loaded. Please refresh page.');return;}
  // ═══ SCREEN-ACCURATE PDF EXPORT — Canvas capture approach ═══
  // Renders ALL elements exactly as on screen at high DPI, then embeds in PDF

  // 1. Compute bounding box of ALL elements
  var bx1=Infinity,by1=Infinity,bx2=-Infinity,by2=-Infinity;
  function ext(x,y,m){m=m||20;if(x-m<bx1)bx1=x-m;if(y-m<by1)by1=y-m;if(x+m>bx2)bx2=x+m;if(y+m>by2)by2=y+m;}
  if(typeof D!=='undefined')D.forEach(function(d){if(d.start&&d.end){ext(d.start.x,d.start.y,50);ext(d.end.x,d.end.y,50);}});
  if(typeof PP!=='undefined')PP.forEach(function(p){if(p.start&&p.end){ext(p.start.x,p.start.y,10);ext(p.end.x,p.end.y,10);}});
  if(typeof EL_SOCKETS!=='undefined'&&EL_SOCKETS)EL_SOCKETS.forEach(function(s){ext(s.x,s.y,30);});
  if(typeof EL_DBS!=='undefined'&&EL_DBS)EL_DBS.forEach(function(d){ext(d.x,d.y,35);});
  if(typeof LV_DEVICES!=='undefined'&&LV_DEVICES)LV_DEVICES.forEach(function(d){ext(d.x,d.y,25);});
  if(typeof VRF_UNITS!=='undefined'&&VRF_UNITS)VRF_UNITS.forEach(function(v){ext(v.x,v.y,30);});
  if(typeof IT!=='undefined')IT.forEach(function(it){ext(it.x,it.y,30);});
  if(typeof PX!=='undefined')PX.forEach(function(f){ext(f.x,f.y,25);});
  if(typeof PV!=='undefined')PV.forEach(function(v){ext(v.x,v.y,15);});
  if(typeof ARCH_WALLS!=='undefined'&&ARCH_WALLS)ARCH_WALLS.forEach(function(aw){if(aw.p1&&aw.p2){var t=(aw.thickness||230)/2/1000*ppm;ext(aw.p1.x,aw.p1.y,t+5);ext(aw.p2.x,aw.p2.y,t+5);}});
  if(typeof ARCH_DOORS!=='undefined'&&ARCH_DOORS)ARCH_DOORS.forEach(function(d){ext(d.x,d.y,30);});
  if(typeof ARCH_WINDOWS!=='undefined'&&ARCH_WINDOWS)ARCH_WINDOWS.forEach(function(w){ext(w.x,w.y,25);});
  if(typeof ARCH_FALSECEILS!=='undefined'&&ARCH_FALSECEILS)ARCH_FALSECEILS.forEach(function(fc){if(fc.areaRef&&fc.areaRef.pts)fc.areaRef.pts.forEach(function(pt){ext(pt.x,pt.y,10);});});
  if(typeof ARCH_STAIRS!=='undefined'&&ARCH_STAIRS)ARCH_STAIRS.forEach(function(s){ext(s.x,s.y,30);});
  if(typeof EL_ANNOTATIONS!=='undefined'&&EL_ANNOTATIONS)EL_ANNOTATIONS.forEach(function(a){if(a&&a.anchor){ext(a.anchor.x,a.anchor.y,30);if(a.text)ext(a.text.x,a.text.y,30);}});
  if(typeof ANNOTATIONS!=='undefined'&&ANNOTATIONS)ANNOTATIONS.forEach(function(a){if(a&&a.anchor){ext(a.anchor.x,a.anchor.y,30);if(a.text)ext(a.text.x,a.text.y,30);}});
  if(typeof EL_RACEWAYS!=='undefined'&&EL_RACEWAYS)EL_RACEWAYS.forEach(function(rw){ext(rw.start.x,rw.start.y,5);ext(rw.end.x,rw.end.y,5);});
  if(typeof EL_CTRAYS!=='undefined'&&EL_CTRAYS)EL_CTRAYS.forEach(function(ct2){ext(ct2.start.x,ct2.start.y,8);ext(ct2.end.x,ct2.end.y,8);});
  if(typeof GAS_PIPES!=='undefined'&&GAS_PIPES)GAS_PIPES.forEach(function(gp){ext(gp.start.x,gp.start.y,5);ext(gp.end.x,gp.end.y,5);});
  if(typeof VESDA_CONDUITS!=='undefined'&&VESDA_CONDUITS)VESDA_CONDUITS.forEach(function(vc){ext(vc.start.x,vc.start.y,5);ext(vc.end.x,vc.end.y,5);});
  if(typeof EQ_GT!=='undefined'&&EQ_GT)EQ_GT.forEach(function(g){ext(g.x,g.y,25);});
  if(typeof EQ_LS!=='undefined'&&EQ_LS)EQ_LS.forEach(function(l){ext(l.x,l.y,30);});
  if(typeof PIPE_DROPS!=='undefined'&&PIPE_DROPS)PIPE_DROPS.forEach(function(pd){if(pd&&pd.x!==undefined)ext(pd.x,pd.y,10);});
  if(typeof AREAS!=='undefined'&&AREAS)AREAS.forEach(function(a){if(a.points){a.points.forEach(function(pt){ext(pt.x,pt.y,5);});}else if(a.x!==undefined){ext(a.x,a.y,5);ext(a.x+(a.w||0),a.y+(a.h||0),5);}});
  if(bx1===Infinity){alert('No elements to export \u2014 draw elements first');return;}
  var mg=80;bx1-=mg;by1-=mg;bx2+=mg;by2+=mg;
  var dW=bx2-bx1,dH=by2-by1;if(dW<1||dH<1){alert('No drawing area');return;}

  // 2. Choose paper size
  var paperSel=withLayout?prompt('PDF Paper Size:\n1 = A4 Landscape (297\u00D7210)\n2 = A3 Landscape (420\u00D7297)\n3 = A1 Landscape (841\u00D7594)\n4 = A0 Landscape (1189\u00D7841)','2'):null;
  var papers={1:{w:297,h:210,n:'A4'},2:{w:420,h:297,n:'A3'},3:{w:841,h:594,n:'A1'},4:{w:1189,h:841,n:'A0'}};
  var paper=papers[parseInt(paperSel)]||papers[2];
  var dpi=300;
  var pxW=Math.round(paper.w/25.4*dpi),pxH=Math.round(paper.h/25.4*dpi);

  // 3. Create offscreen canvas at high DPI
  var ofc=document.createElement('canvas');ofc.width=pxW;ofc.height=pxH;
  var oc=ofc.getContext('2d');
  oc.fillStyle='#FFFFFF';oc.fillRect(0,0,pxW,pxH);

  // 4. Compute drawing area (with margins for title block)
  var marginL=withLayout?50:20,marginT=withLayout?55:20,marginR=withLayout?50:20,marginB=withLayout?70:20;
  var drawW=pxW-marginL-marginR,drawH=pxH-marginT-marginB;
  var exportZm=Math.min(drawW/dW,drawH/dH)*0.97;
  var exportPanX=marginL-bx1*exportZm+(drawW-dW*exportZm)/2;
  var exportPanY=marginT-by1*exportZm+(drawH-dH*exportZm)/2;

  // 5. Save ALL global state that drawing functions use
  var _cx=cx,_cv=cv,_zm=zm,_panX=panX,_panY=panY;
  var _selEl=selEl,_selPP=selPP,_selBox=selBox,_pendEndpoint=pendEndpoint,_pendPipe=pendPipe;
  var _editCmd=(typeof editCmd!=='undefined')?editCmd:null;
  var _mCopy=(typeof _mCopyMode!=='undefined')?_mCopyMode:false;
  var _grpCopy=(typeof _grpCopyMode!=='undefined')?_grpCopyMode:false;
  var __dpr=_dpr,__cvLogW=_cvLogW,__cvLogH=_cvLogH;

  // 6. Swap globals for offscreen rendering
  cx=oc;cv=ofc;zm=exportZm;panX=exportPanX;panY=exportPanY;
  _dpr=1;_cvLogW=pxW;_cvLogH=pxH;
  // Clear interactive state so draw functions skip selection highlights
  selEl=null;selPP=null;selBox=null;pendEndpoint=null;pendPipe=null;
  if(typeof editCmd!=='undefined')editCmd=null;
  if(typeof _mCopyMode!=='undefined')_mCopyMode=false;
  if(typeof _grpCopyMode!=='undefined')_grpCopyMode=false;

  // 7. Render ALL elements using existing draw functions
  try{
    // Grid
    if(gridOn){var _gSp=Math.max(gridSp,2)*zm;if(_gSp>=3){var _gx0=((panX%(_gSp))+_gSp)%_gSp;var _gy0=((panY%(_gSp))+_gSp)%_gSp;
    cx.strokeStyle='rgba(0,0,0,0.12)';cx.lineWidth=0.4;
    for(var xg=_gx0;xg<_cvLogW;xg+=_gSp){cx.beginPath();cx.moveTo(xg,0);cx.lineTo(xg,_cvLogH);cx.stroke();}
    for(var yg=_gy0;yg<_cvLogH;yg+=_gSp){cx.beginPath();cx.moveTo(0,yg);cx.lineTo(_cvLogW,yg);cx.stroke();}}}

    // Apply world transform
    cx.save();cx.translate(panX,panY);cx.scale(zm,zm);cx.lineCap='round';cx.lineJoin='round';

    // Ceiling grid overlay
    if(typeof _ceilGrid!=='undefined'&&_ceilGrid&&_ceilGrid.visible&&typeof drawCeilGridOverlay==='function')drawCeilGridOverlay();

    // Duct endpoint dots
    D.forEach(function(d){if(!d||!d.start||!d.end)return;var ec=COL[d.type]||'#999';
    cx.fillStyle=ec;cx.beginPath();cx.arc(d.start.x,d.start.y,2.5,0,Math.PI*2);cx.fill();
    cx.beginPath();cx.arc(d.end.x,d.end.y,2.5,0,Math.PI*2);cx.fill();});

    // Valves
    PV.forEach(function(v){if(!v||v.x===undefined)return;
    if(_hiddenSets&&_hiddenSets.valves&&_hiddenSets.valves.has(v.id))return;
    if(v._fireValve&&typeof drawFireValve==='function'){drawFireValve(v);}
    else{if(typeof drawValve==='function')drawValve(v);}});

    // Drop symbols
    if(typeof drawDropSymbols==='function')drawDropSymbols();
    // Equipment
    if(typeof EQ_GT!=='undefined')EQ_GT.forEach(function(g){if(typeof drawGreaseTrap==='function')drawGreaseTrap(g);});
    if(typeof EQ_LS!=='undefined')EQ_LS.forEach(function(l){if(typeof drawLiftStation==='function')drawLiftStation(l);});

    // Pipes
    if(typeof _pipe2DMode!=='undefined'&&_pipe2DMode){
      try{if(typeof drawAllPipes2D_Full==='function')drawAllPipes2D_Full(cx,zm);}catch(e){}
      if(typeof drawCalcAnnotations==='function')try{drawCalcAnnotations();}catch(e){}
    }else{
      PP.forEach(function(p){if(!p||!p.start||!p.end)return;
      if(_hiddenSets&&_hiddenSets.pipes&&_hiddenSets.pipes.has(p.id))return;
      try{drawPipe(p);}catch(e){}});
      // Pipe junctions
      (function(){var junctions={};
      PP.forEach(function(p){PP.forEach(function(op){if(op===p||op.sys!==p.sys)return;
      var lsq=(op.end.x-op.start.x)**2+(op.end.y-op.start.y)**2;if(lsq<4)return;
      ['start','end'].forEach(function(ep){
        var t=Math.max(0,Math.min(1,((p[ep].x-op.start.x)*(op.end.x-op.start.x)+(p[ep].y-op.start.y)*(op.end.y-op.start.y))/lsq));
        var prx=op.start.x+t*(op.end.x-op.start.x),pry=op.start.y+t*(op.end.y-op.start.y);
        var dd=Math.sqrt((p[ep].x-prx)**2+(p[ep].y-pry)**2);
        if(dd<5&&t>0.02&&t<0.98){var key=Math.round(prx)+'_'+Math.round(pry);
        if(!junctions[key])junctions[key]={x:prx,y:pry,count:0,sys:p.sys};junctions[key].count++;}
      });});});
      Object.keys(junctions).forEach(function(key){var j=junctions[key];var col=(PIPE_SYS[j.sys])?PIPE_SYS[j.sys].col:'#333';
      cx.save();cx.translate(j.x,j.y);
      cx.fillStyle='#fff';cx.beginPath();cx.arc(0,0,2.5/zm,0,Math.PI*2);cx.fill();
      cx.strokeStyle=col;cx.lineWidth=lwThin();cx.beginPath();cx.arc(0,0,2.5/zm,0,Math.PI*2);cx.stroke();
      cx.restore();});})();
      if(typeof FLOW_ARROWS!=='undefined'&&typeof drawFlowArrow==='function')FLOW_ARROWS.forEach(function(fa){drawFlowArrow(fa);});
      if(typeof drawCalcAnnotations==='function')try{drawCalcAnnotations();}catch(e){}
      if(typeof PIPE_DROPS!=='undefined'&&typeof drawPipeDrop==='function')PIPE_DROPS.forEach(function(pd){drawPipeDrop(pd);});
    }

    // Pipe fittings
    PF.forEach(function(f){if(f&&f.x!==undefined&&typeof drawPipeFitting==='function')drawPipeFitting(f);});

    // Plumbing fixtures (including sprinklers with coverage)
    PX.forEach(function(fx){if(!fx||fx.x===undefined)return;
    var fxInfo=typeof PLUMB_FIX!=='undefined'?PLUMB_FIX[fx.fxType]:null;
    if(fxInfo&&fxInfo._isSprinkler){if(typeof drawSprinkler==='function')drawSprinkler(fx,fxInfo);}
    else{if(typeof drawPlumbFixture==='function')drawPlumbFixture(fx);}});
    if(typeof drawFireConnNumbers==='function')drawFireConnNumbers();

    // Electrical elements (sockets, DBs, circuits, lights, etc.)
    if(typeof drawElectricalElements==='function')drawElectricalElements();

    // LV/FAS devices, loop wires, coverage
    if(typeof drawLVDevices==='function')drawLVDevices();
    if(typeof _drawLVLoopWires==='function')_drawLVLoopWires();
    if(typeof _drawFASPAWires==='function')_drawFASPAWires();
    if(typeof drawFASCoverageOverlay==='function')drawFASCoverageOverlay();

    // Gas/VESDA
    if(typeof drawGasVesdaElements==='function')drawGasVesdaElements();

    // Ducts
    if(typeof _duct2DMode!=='undefined'&&_duct2DMode){
      try{if(typeof drawAllDucts2D_Full==='function')drawAllDucts2D_Full(cx,zm);}catch(e){}
    }else{
      D.forEach(function(d){if(!d||!d.start||!d.end)return;
      if(_hiddenSets&&_hiddenSets.ducts&&_hiddenSets.ducts.has(d.id))return;
      drawDuctSegment(d);
      // Labels
      var dmx=(d.start.x+d.end.x)/2,dmy=(d.start.y+d.end.y)/2;
      var ddx=d.end.x-d.start.x,ddy=d.end.y-d.start.y,dlen=Math.sqrt(ddx*ddx+ddy*ddy);if(dlen<5)return;
      var ang2=Math.atan2(ddy,ddx);if(ang2>Math.PI/2)ang2-=Math.PI;if(ang2<-Math.PI/2)ang2+=Math.PI;
      var pnx=-Math.sin(ang2),pny=Math.cos(ang2);var offDist=12/zm;
      var lx=dmx+pnx*offDist+(d._labelOx||0),ly=dmy+pny*offDist+(d._labelOy||0);
      var fs=d._labelSize||ductLabelSize;var ecol=COL[d.type]||'#999';
      cx.save();cx.translate(lx,ly);cx.rotate(ang2);
      cx.font='bold '+(fs/zm)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='bottom';
      var topTxt=d.tag+' ['+d.type.toUpperCase()+']'+(d.ahuSys?' {'+d.ahuSys+'}':'')+(d.cfm?' '+d.cfm+'CFM':'');
      var tw1=cx.measureText(topTxt).width+4/zm;
      cx.fillStyle='rgba(255,255,255,0.9)';cx.fillRect(-tw1/2,-fs*1.2/zm,tw1,fs*1.2/zm);
      cx.strokeStyle=ecol;cx.lineWidth=0.3/zm;cx.strokeRect(-tw1/2,-fs*1.2/zm,tw1,fs*1.2/zm);
      cx.fillStyle=ecol;cx.fillText(topTxt,0,-0.5/zm);
      cx.restore();});
    }

    // Items (HVAC terminals)
    IT.forEach(function(it){if(typeof drawItem==='function'&&!(_hiddenSets&&_hiddenSets.fixtures&&_hiddenSets.fixtures.has(it.id)))drawItem(it);});

    // Architecture elements, VRF, annotations
    if(typeof drawArchElements==='function')drawArchElements();
    if(typeof drawVrfItems==='function')drawVrfItems();
    if(typeof drawAnnotations==='function')drawAnnotations();

    cx.restore(); // End world transform
  }catch(e){console.error('PDF export render error:',e);}

  // 8. Restore ALL global state
  cx=_cx;cv=_cv;zm=_zm;panX=_panX;panY=_panY;_dpr=__dpr;_cvLogW=__cvLogW;_cvLogH=__cvLogH;
  selEl=_selEl;selPP=_selPP;selBox=_selBox;pendEndpoint=_pendEndpoint;pendPipe=_pendPipe;
  if(typeof editCmd!=='undefined')editCmd=_editCmd;
  if(typeof _mCopyMode!=='undefined')_mCopyMode=_mCopy;
  if(typeof _grpCopyMode!=='undefined')_grpCopyMode=_grpCopy;

  // 9. Title block on offscreen canvas
  if(withLayout){
    // Double border
    oc.strokeStyle='#0A2540';oc.lineWidth=3;oc.strokeRect(8,8,pxW-16,pxH-16);
    oc.lineWidth=1;oc.strokeRect(12,12,pxW-24,pxH-24);
    // Header bar
    oc.fillStyle='#0A2540';oc.fillRect(12,12,pxW-24,40);
    oc.fillStyle='#FFFFFF';oc.font='bold 18px "Segoe UI",Arial';oc.textAlign='left';
    oc.fillText('MEP LAYOUT \u2014 '+paper.n+' LANDSCAPE',22,38);
    oc.font='12px "Segoe UI",Arial';oc.textAlign='right';
    oc.fillText('MAARS TECH ENGINEERS | MEP Design Studio V9.22 | '+new Date().toISOString().slice(0,10),pxW-22,38);
    // Bottom info bar
    oc.fillStyle='#F5F5F5';oc.fillRect(12,pxH-60,pxW-24,48);
    oc.strokeStyle='#0A2540';oc.lineWidth=0.5;oc.strokeRect(12,pxH-60,pxW-24,48);
    oc.fillStyle='#333';oc.font='11px "Segoe UI",Arial';oc.textAlign='left';
    var scaleRatio=Math.round(1000/(exportZm*ppm/dpi*25.4));
    var counts=[];
    if(D.length)counts.push('Ducts:'+D.length);if(PP.length)counts.push('Pipes:'+PP.length);
    if(EL_SOCKETS&&EL_SOCKETS.length)counts.push('Sockets:'+EL_SOCKETS.length);
    if(typeof EL_DBS!=='undefined'&&EL_DBS&&EL_DBS.length)counts.push('DBs:'+EL_DBS.length);
    if(PX&&PX.length)counts.push('Fixtures:'+PX.length);
    if(typeof LV_DEVICES!=='undefined'&&LV_DEVICES&&LV_DEVICES.length)counts.push('FAS/LV:'+LV_DEVICES.length);
    if(typeof ARCH_WALLS!=='undefined'&&ARCH_WALLS&&ARCH_WALLS.length)counts.push('Walls:'+ARCH_WALLS.length);
    oc.fillText('Scale: ~1:'+scaleRatio+' | '+counts.join(' | '),22,pxH-42);
    oc.fillText('Project: '+((typeof LEGEND_PROJECT!=='undefined'&&LEGEND_PROJECT&&LEGEND_PROJECT.project)||'MEP Suite V9.22')+' | Rev: '+((typeof LEGEND_PROJECT!=='undefined'&&LEGEND_PROJECT&&LEGEND_PROJECT.revNo)||'R0'),22,pxH-24);
    oc.textAlign='right';oc.fillText('Generated by MEP Design Studio V9.22 \u2014 MAARS TECH ENGINEERS',pxW-22,pxH-24);
    // Scale bar
    var sbLen=1000/1000*ppm*exportZm;
    var sbX=marginL+10,sbY=pxH-70;
    oc.strokeStyle='#000';oc.lineWidth=1.5;
    oc.beginPath();oc.moveTo(sbX,sbY);oc.lineTo(sbX+sbLen,sbY);oc.stroke();
    oc.beginPath();oc.moveTo(sbX,sbY-4);oc.lineTo(sbX,sbY+4);oc.stroke();
    oc.beginPath();oc.moveTo(sbX+sbLen,sbY-4);oc.lineTo(sbX+sbLen,sbY+4);oc.stroke();
    oc.font='8px "Segoe UI"';oc.textAlign='center';oc.fillStyle='#000';
    oc.fillText('1.0m',sbX+sbLen/2,sbY-6);oc.fillText('0',sbX,sbY+11);oc.fillText('1m',sbX+sbLen,sbY+11);
  }

  // 10. Embed in PDF
  var imgData=ofc.toDataURL('image/png',1.0);
  var orient=paper.w>paper.h?'landscape':'portrait';
  var doc=new window.jspdf.jsPDF({orientation:orient,unit:'mm',format:[paper.w,paper.h]});
  doc.addImage(imgData,'PNG',0,0,paper.w,paper.h,'drawing','FAST');

  // 11. Page 2: Element Schedule Table (if withLayout)
  if(withLayout){
  doc.addPage([paper.w,paper.h],orient);
  doc.setFillColor(10,37,64);doc.rect(0,0,paper.w,20,'F');
  doc.setFontSize(12);doc.setTextColor(255,255,255);
  doc.text('MEP ELEMENT SCHEDULE \u2014 MAARS TECH ENGINEERS',paper.w/2,10,{align:'center'});
  doc.setFontSize(6.5);doc.text(new Date().toLocaleString('en-IN'),paper.w/2,16,{align:'center'});
  var tblY=24;

  // Socket Schedule
  if(typeof EL_SOCKETS!=='undefined'&&EL_SOCKETS.length){
    var skRows=[];
    EL_SOCKETS.forEach(function(sk2){
      var inf=typeof SOCKET_DB!=='undefined'?SOCKET_DB[sk2.skType]:null;
      var inf2=typeof LIGHT_DB!=='undefined'?LIGHT_DB[sk2.skType]:null;
      var i2=inf||inf2;
      skRows.push([sk2.tag||'-',sk2.skType||'-',i2?(i2.name||'-'):'-',i2?(i2.system||'-'):'-',
        sk2._circuit||'-',String(Math.round(sk2.x))+', '+String(Math.round(sk2.y))]);
    });
    doc.autoTable({startY:tblY,head:[['Tag','Type','Description','System','Circuit','Location (x,y)']],
      body:skRows,theme:'striped',
      headStyles:{fillColor:[0,137,123],fontSize:5.5,textColor:[255,255,255]},
      styles:{fontSize:5,cellPadding:1.5}});
    tblY=doc.lastAutoTable.finalY+6;
  }

  // DB Schedule
  if(typeof EL_DBS!=='undefined'&&EL_DBS.length){
    var dbRows=[];
    EL_DBS.forEach(function(db2){
      var di=typeof DB_DB!=='undefined'?DB_DB[db2.dbType]:null;
      dbRows.push([db2.tag||'-',db2.dbType||'-',di?(di.name||'-'):'-',
        di?String(di.ways||'-'):'-',di?(di.phase||'-'):'-',
        String(Math.round(db2.x))+', '+String(Math.round(db2.y))]);
    });
    doc.autoTable({startY:tblY,head:[['Tag','Type','Description','Ways','Phase','Location (x,y)']],
      body:dbRows,theme:'striped',
      headStyles:{fillColor:[26,26,26],fontSize:5.5,textColor:[255,255,255]},
      styles:{fontSize:5,cellPadding:1.5}});
    tblY=doc.lastAutoTable.finalY+6;
  }

  // Circuit Schedule
  if(typeof EL_CIRCUITS!=='undefined'&&EL_CIRCUITS.length){
    var cktRows=[];
    EL_CIRCUITS.forEach(function(ckt2){
      var tag3=ckt2.loopTag||'';
      if(!tag3&&ckt2.dbTag)tag3=ckt2.dbTag+'-'+(ckt2.phase||'R')+(ckt2.phaseNo||ckt2.cktNo||1);
      cktRows.push([tag3||'-',ckt2.dbTag||'-',ckt2.phase||'-',
        String(ckt2.sockets?ckt2.sockets.length:0),String(ckt2.totalWatts||0)+'W',
        ckt2.wire||'-',ckt2.conduit||'-']);
    });
    doc.autoTable({startY:tblY,head:[['Circuit','DB','Phase','Points','Load','Cable','Conduit']],
      body:cktRows,theme:'striped',
      headStyles:{fillColor:[13,71,161],fontSize:5.5,textColor:[255,255,255]},
      styles:{fontSize:5,cellPadding:1.5}});
  }

  // Duct Schedule
  if(typeof D!=='undefined'&&D.length){
    var nextY=(doc.lastAutoTable?doc.lastAutoTable.finalY:tblY)+6;
    if(nextY>paper.h-30){doc.addPage([paper.w,paper.h],orient);nextY=15;}
    var dRows=[];
    D.forEach(function(d){
      var sz=d.shape==='Round'?'D'+d.dia:(d.width+'x'+d.height);
      var len=d.start&&d.end?Math.sqrt(Math.pow(d.end.x-d.start.x,2)+Math.pow(d.end.y-d.start.y,2))/ppm:0;
      dRows.push([d.tag||'-',d.type||'-',sz,d.cfm?d.cfm+'CFM':'-',len.toFixed(1)+'m',d.elev?d.elev+'mm':'-',d.insulation||'None']);
    });
    doc.autoTable({startY:nextY,head:[['Tag','System','Size','CFM','Length','Elevation','Insulation']],
      body:dRows,theme:'striped',
      headStyles:{fillColor:[33,150,243],fontSize:5.5,textColor:[255,255,255]},
      styles:{fontSize:5,cellPadding:1.5}});
  }

  // Pipe Schedule
  if(typeof PP!=='undefined'&&PP.length){
    var nextY2=(doc.lastAutoTable?doc.lastAutoTable.finalY:tblY)+6;
    if(nextY2>paper.h-30){doc.addPage([paper.w,paper.h],orient);nextY2=15;}
    var pRows=[];
    PP.forEach(function(p){
      var sys=typeof PIPE_SYS!=='undefined'?PIPE_SYS[p.sys]:null;
      var len=Math.sqrt(Math.pow(p.end.x-p.start.x,2)+Math.pow(p.end.y-p.start.y,2))/ppm;
      pRows.push([p.tag||'-',sys?(sys.abbr||p.sys):p.sys,'DN'+(p.size||25),p.mat||'-',len.toFixed(1)+'m',p.elev?p.elev+'mm':'-']);
    });
    doc.autoTable({startY:nextY2,head:[['Tag','System','Size','Material','Length','Elevation']],
      body:pRows,theme:'striped',
      headStyles:{fillColor:[0,137,123],fontSize:5.5,textColor:[255,255,255]},
      styles:{fontSize:5,cellPadding:1.5}});
  }

  // Footer on all pages
  var pCnt=doc.internal.getNumberOfPages();
  for(var pg2=1;pg2<=pCnt;pg2++){doc.setPage(pg2);doc.setFontSize(5);doc.setTextColor(120,120,120);
    doc.text('Page '+pg2+' of '+pCnt,paper.w-10,paper.h-5,{align:'right'});}
  } // end withLayout

  var fn='MEP_Layout_'+new Date().toISOString().slice(0,10)+'.pdf';
  doc.save(fn);
  var pCntFinal=doc.internal.getNumberOfPages();
  document.getElementById('cMode').textContent='\u2705 MEP Layout PDF exported: '+fn+' ('+pCntFinal+' pages)';
}

function showInfoModal(title,content){
let modal=document.getElementById('infoModal');
if(!modal){
modal=document.createElement('div');modal.id='infoModal';
modal.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:100000;display:flex;align-items:center;justify-content:center;';
modal.innerHTML='<div style="background:#fff;border-radius:12px;padding:20px;max-width:900px;width:90%;max-height:85vh;overflow:auto;box-shadow:0 8px 32px rgba(0,0,0,0.3)"><div id="infoModalTitle" style="font-size:1.1rem;font-weight:700;margin-bottom:12px"></div><div id="infoModalBody"></div><div style="margin-top:12px;text-align:right"><button onclick="document.getElementById(\'infoModal\').style.display=\'none\'" style="padding:8px 20px;background:#00695C;color:#fff;border:none;border-radius:6px;font-weight:700;cursor:pointer">Close</button></div></div>';
document.body.appendChild(modal);
}
document.getElementById('infoModalTitle').textContent=title;
document.getElementById('infoModalBody').innerHTML=content;
modal.style.display='flex';
}



// Pipe fitting right-click menu
function showPipeFitMenu(x,y){
let menu=document.getElementById('pipeFitMenu');
if(!menu){
menu=document.createElement('div');menu.id='pipeFitMenu';
menu.style.cssText='position:fixed;z-index:100001;background:#fff;border:2px solid #00695C;border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,0.3);min-width:180px;max-height:400px;overflow:auto;font-family:Outfit,sans-serif;font-size:0.72rem;';
document.body.appendChild(menu);
}
const items=Object.entries(PIPE_FIT).filter(([k,v])=>v.types.includes(currentPipeSys||'CWS'));
let html='<div style="padding:4px 10px;background:#00695C;color:#fff;font-weight:700;font-size:0.65rem">PIPE FITTINGS</div>';
items.forEach(([key,fit])=>{
html+=`<div style="padding:5px 10px;cursor:pointer;border-bottom:1px solid #eee" onmouseover="this.style.background='#e0f2f1'" onmouseout="this.style.background=''" onclick="insertPipeFitting('${key}')">${fit.symbol} ${fit.name}</div>`;
});
html+=`<div style="padding:5px 10px;cursor:pointer;border-top:2px solid #c62828;color:#c62828;font-weight:700" onclick="closePipeBar()">✕ Stop Drawing</div>`;
menu.innerHTML=html;
menu.style.display='block';
menu.style.left=Math.min(x||200,window.innerWidth-200)+'px';
menu.style.top=Math.min(y||200,window.innerHeight-400)+'px';
// Auto-hide on click outside
setTimeout(()=>{document.addEventListener('click',function h(){menu.style.display='none';document.removeEventListener('click',h);});},100);
}

function insertPipeFitting(fitType){
if(!pendPipe)return;
const menu=document.getElementById('pipeFitMenu');
if(menu)menu.style.display='none';
const fit=PIPE_FIT[fitType];
if(!fit)return;
// Insert fitting at current pipe start
PF.push({id:Date.now(),tp:fitType,sys:pendPipe.sys,size:pendPipe.size,
x:pendPipe.start.x,y:pendPipe.start.y,
_angle:pendPipe.end.x!==pendPipe.start.x||pendPipe.end.y!==pendPipe.start.y?
Math.atan2(pendPipe.end.y-pendPipe.start.y,pendPipe.end.x-pendPipe.start.x):0,
lb:fit.name,tag:'PF-'+String(pipeFitCounter++).padStart(2,'0')});
svU();draw();
}


// =============================================
// ENHANCED PLUMBING TECHNICAL DATA
// =============================================

// Fixture Units and Flow Rates
const FIX_FU={
WC:{fu:6,flow:1.6},WB:{fu:1,flow:0.15},SK:{fu:3,flow:0.3},SH:{fu:2,flow:0.2},
BT:{fu:4,flow:0.3},FT:{fu:0,flow:0},GY:{fu:0,flow:0},TAP:{fu:0.5,flow:0.1},
ABL:{fu:1,flow:0.15},ABLM:{fu:1.5,flow:0.2},
UR:{fu:2,flow:0.15},BDT:{fu:1,flow:0.1},WM:{fu:3,flow:0.2},DW:{fu:2,flow:0.15},
CO:{fu:0,flow:0},DF:{fu:0.5,flow:0.1},HB:{fu:1,flow:0.2},RD:{fu:0,flow:0},IC:{fu:0,flow:0}
};
// Pipe Technical Data (C=Hazen-Williams, id=internal dia mm, area=mm²)
const PIPE_TECH={
UPVC:{C:150,maxV:2.5,sizes:{20:{id:16.6,a:216},25:{id:21.4,a:360},32:{id:27.8,a:607},40:{id:35.2,a:973},50:{id:44.4,a:1548},63:{id:56,a:2463},75:{id:66.6,a:3483},90:{id:80,a:5027},110:{id:97.8,a:7511},160:{id:142.2,a:15882},200:{id:177.8,a:24828},250:{id:222.2,a:38781},315:{id:279.8,a:61497}}},
CPVC:{C:150,maxV:2.0,sizes:{15:{id:12.3,a:119},20:{id:17.1,a:230},25:{id:22.5,a:398},32:{id:28.2,a:625},40:{id:36,a:1018},50:{id:42.1,a:1392},63:{id:53.1,a:2214}}},
PPR:{C:150,maxV:2.0,sizes:{20:{id:13.2,a:137},25:{id:16.6,a:216},32:{id:21.2,a:353},40:{id:26.6,a:556},50:{id:33.4,a:876},63:{id:42,a:1385},75:{id:50,a:1963},90:{id:60,a:2827},110:{id:73.4,a:4230}}},
GI:{C:120,maxV:2.0,sizes:{15:{id:16.1,a:204},20:{id:21.7,a:370},25:{id:27.4,a:589},32:{id:35.5,a:990},40:{id:41.9,a:1378},50:{id:52.5,a:2165},65:{id:68.9,a:3728},80:{id:80.7,a:5114},100:{id:105.3,a:8709},150:{id:155.1,a:18893}}},
CI:{C:130,maxV:3.0,sizes:{50:{id:50,a:1963},75:{id:75,a:4418},100:{id:100,a:7854},150:{id:150,a:17671},200:{id:200,a:31416},250:{id:250,a:49087}}},
Cu:{C:140,maxV:1.5,sizes:{15:{id:13.6,a:145},22:{id:20.2,a:320},28:{id:26.2,a:539},35:{id:32.6,a:834},42:{id:39.6,a:1231},54:{id:51.6,a:2091}}},
HDPE:{C:150,maxV:2.5,sizes:{20:{id:16,a:201},25:{id:20.4,a:327},32:{id:26.2,a:539},40:{id:32.6,a:834},50:{id:40.8,a:1307},63:{id:51.4,a:2076},75:{id:61.4,a:2960},90:{id:73.6,a:4254},110:{id:90,a:6362},160:{id:130.8,a:13432}}},
MSPB:{C:120,maxV:3.0,sizes:{15:{id:16.1,a:204},20:{id:21.7,a:370},25:{id:27.4,a:589},32:{id:35.5,a:990},40:{id:41.9,a:1378},50:{id:52.5,a:2165},65:{id:68.9,a:3728},80:{id:80.7,a:5114},100:{id:105.3,a:8709},150:{id:155.1,a:18893},200:{id:207.3,a:33731}}}
};

// Grease Trap
const GREASE_TRAP={
// Under Counter / Under Sink
GT10:{nm:'Under-Sink Grease Trap 10L',cat:'Under Sink',cap:10,in:40,out:40,w:250,d:200,material:'SS304',flow_rate:0.5},
GT20:{nm:'Under-Sink Grease Trap 20L',cat:'Under Sink',cap:20,in:50,out:50,w:300,d:300,material:'SS304',flow_rate:1.0},
GT30:{nm:'Under-Counter Grease Trap 30L',cat:'Under Sink',cap:30,in:50,out:50,w:350,d:300,material:'SS304',flow_rate:1.5},
// In-Ground / Below Floor
GT50:{nm:'In-Ground Grease Trap 50L',cat:'In-Ground',cap:50,in:75,out:75,w:400,d:400,material:'GRP/RCC',flow_rate:2.0},
GT100:{nm:'In-Ground Grease Trap 100L',cat:'In-Ground',cap:100,in:100,out:100,w:500,d:500,material:'GRP/RCC',flow_rate:4.0},
GT200:{nm:'In-Ground Grease Trap 200L',cat:'In-Ground',cap:200,in:100,out:100,w:600,d:600,material:'GRP/RCC',flow_rate:6.0},
GT500:{nm:'In-Ground Grease Trap 500L',cat:'In-Ground',cap:500,in:100,out:100,w:800,d:800,material:'RCC',flow_rate:10},
GT1000:{nm:'In-Ground Grease Trap 1000L',cat:'In-Ground',cap:1000,in:150,out:150,w:1200,d:1000,material:'RCC',flow_rate:20},
GT2000:{nm:'In-Ground Grease Trap 2000L',cat:'In-Ground',cap:2000,in:150,out:150,w:1500,d:1200,material:'RCC',flow_rate:35},
GT5000:{nm:'In-Ground Grease Trap 5000L',cat:'In-Ground',cap:5000,in:200,out:200,w:2000,d:1500,material:'RCC',flow_rate:60},
// Automatic / Self-Cleaning
GTAUTO50:{nm:'Auto Grease Trap 50L',cat:'Automatic',cap:50,in:75,out:75,w:500,d:400,material:'SS304',flow_rate:3,auto:true},
GTAUTO100:{nm:'Auto Grease Trap 100L',cat:'Automatic',cap:100,in:100,out:100,w:600,d:500,material:'SS304',flow_rate:6,auto:true},
GTAUTO200:{nm:'Auto Grease Recovery 200L',cat:'Automatic',cap:200,in:100,out:100,w:800,d:600,material:'SS304',flow_rate:10,auto:true},
// Biological / Enzyme
GTBIO100:{nm:'Biological Grease Trap 100L',cat:'Biological',cap:100,in:100,out:100,w:600,d:500,material:'PE',flow_rate:5,bio:true},
GTBIO500:{nm:'Biological Grease Trap 500L',cat:'Biological',cap:500,in:150,out:150,w:1000,d:800,material:'GRP',flow_rate:15,bio:true}
}

// Lifting Station
const LIFT_STATION={
// Sewage/Waste Lifting Stations
LS_SW05:{nm:'Sewage Lift Station 0.5HP',cat:'Sewage',hp:0.5,flow:1.5,head:6,tank:100,wk:1,sb:0,in:75,out:50,pump:'submersible',phase:1},
LS_SW1:{nm:'Sewage Lift Station 1HP',cat:'Sewage',hp:1,flow:2.5,head:8,tank:200,wk:1,sb:1,in:100,out:75,pump:'submersible',phase:1},
LS_SW2:{nm:'Sewage Lift Station 2HP',cat:'Sewage',hp:2,flow:5,head:12,tank:500,wk:1,sb:1,in:100,out:100,pump:'submersible',phase:3},
LS_SW3:{nm:'Sewage Lift Station 3HP',cat:'Sewage',hp:3,flow:8,head:15,tank:1000,wk:1,sb:1,in:150,out:100,pump:'submersible',phase:3},
LS_SW5:{nm:'Sewage Lift Station 5HP',cat:'Sewage',hp:5,flow:12,head:20,tank:2000,wk:1,sb:1,in:150,out:150,pump:'submersible',phase:3},
LS_SW75:{nm:'Sewage Lift Station 7.5HP',cat:'Sewage',hp:7.5,flow:18,head:25,tank:3000,wk:2,sb:1,in:200,out:150,pump:'submersible',phase:3},
LS_SW10:{nm:'Sewage Lift Station 10HP',cat:'Sewage',hp:10,flow:25,head:30,tank:5000,wk:2,sb:1,in:200,out:200,pump:'submersible',phase:3},
LS_SW15:{nm:'Sewage Lift Station 15HP',cat:'Sewage',hp:15,flow:35,head:35,tank:8000,wk:2,sb:2,in:250,out:200,pump:'submersible',phase:3},
LS_SW20:{nm:'Sewage Lift Station 20HP',cat:'Sewage',hp:20,flow:50,head:40,tank:10000,wk:2,sb:2,in:300,out:250,pump:'submersible',phase:3},
// Grey Water / Waste Only
LS_GW05:{nm:'Grey Water Lift 0.5HP',cat:'Grey Water',hp:0.5,flow:2,head:6,tank:100,wk:1,sb:0,in:50,out:40,pump:'submersible',phase:1},
LS_GW1:{nm:'Grey Water Lift 1HP',cat:'Grey Water',hp:1,flow:4,head:10,tank:200,wk:1,sb:1,in:75,out:50,pump:'submersible',phase:1},
LS_GW2:{nm:'Grey Water Lift 2HP',cat:'Grey Water',hp:2,flow:8,head:15,tank:500,wk:1,sb:1,in:100,out:75,pump:'submersible',phase:3},
// Condensate Pump
LS_CD01:{nm:'Condensate Pump 20W',cat:'Condensate',hp:0.03,flow:0.15,head:4,tank:2,wk:1,sb:0,in:20,out:20,pump:'centrifugal',phase:1},
LS_CD02:{nm:'Condensate Pump 40W',cat:'Condensate',hp:0.05,flow:0.3,head:6,tank:5,wk:1,sb:0,in:25,out:20,pump:'centrifugal',phase:1},
// Sump Pump (Stormwater)
LS_SP2:{nm:'Sump Pump 2HP',cat:'Sump/Storm',hp:2,flow:10,head:10,tank:500,wk:1,sb:1,in:100,out:100,pump:'submersible',phase:3},
LS_SP5:{nm:'Sump Pump 5HP',cat:'Sump/Storm',hp:5,flow:20,head:15,tank:2000,wk:1,sb:1,in:150,out:150,pump:'submersible',phase:3},
LS_SP10:{nm:'Sump Pump 10HP',cat:'Sump/Storm',hp:10,flow:40,head:20,tank:5000,wk:2,sb:1,in:200,out:200,pump:'submersible',phase:3},
// Macerator (Compact/Retrofit)
LS_MC05:{nm:'Macerator Pump 0.5HP',cat:'Macerator',hp:0.5,flow:1,head:5,tank:10,wk:1,sb:0,in:100,out:32,pump:'macerator',phase:1},
LS_MC1:{nm:'Macerator Pump 1HP',cat:'Macerator',hp:1,flow:2,head:8,tank:20,wk:1,sb:0,in:100,out:40,pump:'macerator',phase:1}
}


// Head loss calc (Hazen-Williams)
function calcHL(mat,size,flow_lps,len_m){
var t=PIPE_TECH[mat];if(!t||!t.sizes[size])return{v:0,hl:0,f:0};
var d=t.sizes[size],id_m=d.id/1000,a_m2=d.a/1e6;
var v=flow_lps/1000/a_m2,Q=flow_lps/1000;
var hf=(10.67*len_m*Math.pow(Q,1.852))/(Math.pow(t.C,1.852)*Math.pow(id_m,4.87));
return{v:v,hl:hf,f:len_m>0?hf/len_m:0,vOk:v<=t.maxV,maxV:t.maxV,id:d.id,a:d.a};
}

function calcTotalFU(){var fu=0;PX.forEach(function(fx){var f=FIX_FU[fx.fxType];if(f)fu+=f.fu;});return fu;}

function calcPumpHead(sh,mat,sz,flow,tl){
var hl=calcHL(mat,sz,flow,tl);
return{sh:sh,fh:hl.hl,fitH:hl.hl*0.3,total:sh+hl.hl*1.3,v:hl.v};
}

// Slope/Direction/IL helpers
function getPipeSlope(){
var sel=document.getElementById('pbSlope');if(!sel)return 0;
var v=sel.value;
if(v==='custom'){var cv=parseInt(document.getElementById('pbSlopeCustom').value)||100;return cv;}
return parseInt(v)||0;
}
function getPipeDir(){return document.getElementById('pbDir')?.value||'H';}
function getPipeIL(){return parseFloat(document.getElementById('pbIL')?.value)||0;}

// Custom slope toggle
// slope toggle now inline in HTML


// Override drawPipe for slope/direction/IL rendering
var _dpOrig=drawPipe;
drawPipe=function(p){
if(typeof PIPE_SYS==='undefined')return;
var sys=PIPE_SYS[p.sys]||{col:'#333',dash:[],lw:1};
var x1=p.start.x,y1=p.start.y,x2=p.end.x,y2=p.end.y;
var ang=Math.atan2(y2-y1,x2-x1);
var len=Math.sqrt((x2-x1)**2+(y2-y1)**2)/ppm;
cx.save();
// Main line
cx.strokeStyle=sys.col;cx.lineWidth=lwThin();
cx.setLineDash(sys.dash.map(function(d){return d/zm;}));
cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke();
cx.setLineDash([]);
var mx=(x1+x2)/2,my=(y1+y2)/2;
// Slope arrow along pipe
if(p.slope&&p.slope>0){
var dx=Math.cos(ang),dy=Math.sin(ang),sz=7/zm;
cx.fillStyle=sys.col;cx.beginPath();
cx.moveTo(mx+dx*sz,my+dy*sz);
cx.lineTo(mx-dx*sz*0.4+dy*sz*0.4,my-dy*sz*0.4-dx*sz*0.4);
cx.lineTo(mx-dx*sz*0.4-dy*sz*0.4,my-dy*sz*0.4+dx*sz*0.4);
cx.closePath();cx.fill();
cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';cx.fillStyle=sys.col;cx.textAlign='center';
cx.save();cx.translate(mx,my);
var rA=ang;if(rA>Math.PI/2)rA-=Math.PI;if(rA<-Math.PI/2)rA+=Math.PI;
cx.rotate(rA);cx.fillText('\u2198 1:'+p.slope,0,-(7/zm));cx.restore();
}
// Direction Up/Down/Drop arrows
if(p.dir&&p.dir!=='H'){
var ar=6/zm;
cx.strokeStyle=sys.col;cx.lineWidth=1.2/zm;cx.fillStyle=sys.col;
cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';cx.textAlign='center';
if(p.dir==='U'){
cx.beginPath();cx.moveTo(mx,my+ar);cx.lineTo(mx,my-ar);cx.stroke();
cx.beginPath();cx.moveTo(mx-ar*0.4,my-ar*0.4);cx.lineTo(mx,my-ar);cx.lineTo(mx+ar*0.4,my-ar*0.4);cx.stroke();
cx.fillText('\u2191UP',mx,my-ar-2/zm);
}else if(p.dir==='D'){
cx.beginPath();cx.moveTo(mx,my-ar);cx.lineTo(mx,my+ar);cx.stroke();
cx.beginPath();cx.moveTo(mx-ar*0.4,my+ar*0.4);cx.lineTo(mx,my+ar);cx.lineTo(mx+ar*0.4,my+ar*0.4);cx.stroke();
cx.fillText('\u2193DN',mx,my+ar+5/zm);
}else if(p.dir==='DR'){
cx.setLineDash([2/zm,2/zm]);
cx.beginPath();cx.moveTo(mx,my-ar*2);cx.lineTo(mx,my+ar);cx.stroke();
cx.setLineDash([]);
cx.beginPath();cx.moveTo(mx-ar*0.4,my+ar*0.4);cx.lineTo(mx,my+ar);cx.lineTo(mx+ar*0.4,my+ar*0.4);cx.stroke();
cx.fillText('\u2193DROP',mx,my+ar+5/zm);
}
}
// Invert Levels
if(typeof p.il_start==='number'){
cx.font=Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';cx.fillStyle='#c62828';cx.textAlign='center';
cx.fillText('IL:'+p.il_start.toFixed(2),x1,y1+9/zm);
}
if(typeof p.il_end==='number'&&len>0.3){
cx.font=Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';cx.fillStyle='#c62828';cx.textAlign='center';
cx.fillText('IL:'+p.il_end.toFixed(2),x2,y2+9/zm);
}
// ═══ PIPE LABELS REMOVED - Use Revit-Style Annotations Instead ═══
// Text has been removed to use separate movable annotations
// Use "📝 Annotate This Element" from right-click menu to add labels
// Size + system label
cx.save();cx.translate(mx,my);
var rA2=ang;if(rA2>Math.PI/2)rA2-=Math.PI;if(rA2<-Math.PI/2)rA2+=Math.PI;
cx.rotate(rA2);
// ═══ TEXT REMOVED - Labels are now in ANNOTATIONS array ═══
cx.restore();
// Connectors
cx.fillStyle=sys.col;
cx.beginPath();cx.arc(x1,y1,1.2/zm,0,Math.PI*2);cx.fill();
cx.beginPath();cx.arc(x2,y2,1.2/zm,0,Math.PI*2);cx.fill();
cx.restore();
};



// Draw Valve symbol
function drawValve(v){
var vd=VALVE_DB[v.vType];if(!vd)return;
cx.save();cx.translate(v.x,v.y);
if(v._angle)cx.rotate(v._angle);
var r=8/zm;
// Background circle
cx.fillStyle='rgba(255,255,255,0.85)';
cx.beginPath();cx.arc(0,0,r,0,Math.PI*2);cx.fill();
// Valve symbol border
cx.strokeStyle=vd.col;cx.lineWidth=1.5/zm;
cx.beginPath();cx.arc(0,0,r,0,Math.PI*2);cx.stroke();
// Inner symbol based on category
if(vd.cat==='Isolation'){
cx.fillStyle=vd.col+'40';
cx.beginPath();cx.moveTo(-r,r*0.6);cx.lineTo(0,0);cx.lineTo(-r,-r*0.6);cx.closePath();cx.fill();cx.stroke();
cx.beginPath();cx.moveTo(r,r*0.6);cx.lineTo(0,0);cx.lineTo(r,-r*0.6);cx.closePath();cx.fill();cx.stroke();
}else if(vd.cat==='Check'){
cx.fillStyle=vd.col+'40';
cx.beginPath();cx.moveTo(-r*0.5,-r*0.5);cx.lineTo(r*0.5,0);cx.lineTo(-r*0.5,r*0.5);cx.closePath();cx.fill();cx.stroke();
cx.beginPath();cx.moveTo(r*0.5,-r*0.5);cx.lineTo(r*0.5,r*0.5);cx.stroke();
}else if(vd.cat==='Pressure'){
cx.font='bold '+(r*1.1)+'px Outfit';cx.fillStyle=vd.col;cx.textAlign='center';cx.textBaseline='middle';
cx.fillText('P',0,0);
}else if(vd.cat==='Control'){
cx.beginPath();cx.moveTo(-r*0.3,-r*0.6);cx.lineTo(r*0.3,r*0.6);cx.stroke();
cx.beginPath();cx.moveTo(r*0.3,-r*0.6);cx.lineTo(-r*0.3,r*0.6);cx.stroke();
}else if(vd.cat==='Backflow'){
cx.fillStyle=vd.col+'40';
cx.beginPath();cx.moveTo(-r*0.4,-r*0.4);cx.lineTo(0,0);cx.lineTo(-r*0.4,r*0.4);cx.closePath();cx.fill();cx.stroke();
cx.beginPath();cx.moveTo(0,-r*0.4);cx.lineTo(r*0.4,0);cx.lineTo(0,r*0.4);cx.closePath();cx.fill();cx.stroke();
}else if(vd.cat==='Balancing'){
// Circle with B
cx.font='bold '+(r*0.9)+'px Outfit';cx.fillStyle=vd.col;cx.textAlign='center';cx.textBaseline='middle';
cx.fillText('B',0,0);
cx.beginPath();cx.moveTo(-r*0.5,0);cx.lineTo(r*0.5,0);cx.stroke();
}else if(vd.cat==='Specialty'){
if(v.vType==='strainer'){
// Y shape
cx.beginPath();cx.moveTo(-r*0.5,-r*0.3);cx.lineTo(0,r*0.2);cx.lineTo(r*0.5,-r*0.3);cx.stroke();
cx.beginPath();cx.moveTo(0,r*0.2);cx.lineTo(0,r*0.6);cx.stroke();
}else if(v.vType==='flex'){
// Wavy line
cx.beginPath();cx.moveTo(-r*0.5,0);
cx.bezierCurveTo(-r*0.25,-r*0.3,r*0.25,r*0.3,r*0.5,0);cx.stroke();
}else if(v.vType==='air_vent'){
// Triangle up
cx.beginPath();cx.moveTo(-r*0.4,r*0.3);cx.lineTo(0,-r*0.4);cx.lineTo(r*0.4,r*0.3);cx.closePath();cx.stroke();
}else{
cx.beginPath();cx.moveTo(-r*0.4,-r*0.4);cx.lineTo(r*0.4,r*0.4);cx.stroke();
cx.beginPath();cx.moveTo(r*0.4,-r*0.4);cx.lineTo(-r*0.4,r*0.4);cx.stroke();
}
}else{
cx.beginPath();cx.moveTo(-r*0.4,-r*0.4);cx.lineTo(r*0.4,r*0.4);cx.stroke();
cx.beginPath();cx.moveTo(r*0.4,-r*0.4);cx.lineTo(-r*0.4,r*0.4);cx.stroke();
}
// ═══ COUNTER-ROTATE TEXT so it stays horizontal (FIX double/rotated text) ═══
if(v._angle){cx.rotate(-v._angle);}
// ── TAG ID — small text below valve ──
if(v.tag){
  var _tagFs=Math.max(2.5,3.5/zm);
  cx.font='bold '+_tagFs+'px "JetBrains Mono"';
  cx.textAlign='center';cx.textBaseline='top';
  cx.fillStyle='rgba(0,0,0,0.55)';
  cx.fillText(v.tag,0,r+2/zm);
}
cx.restore();
}


// DROP SYMBOL: Show vertical drop where supply pipe meets fixture
// ═══ VALVE CONTEXT MENU FUNCTIONS ═══
function ctxEditValve(){
hideCtx();var v=window._ctxValve;if(!v)return;
var vd=VALVE_DB[v.vType];if(!vd)return;
var existing=document.getElementById('valveEditPopup');if(existing)existing.remove();
var m=document.createElement('div');m.id='valveEditPopup';
m.style.cssText='position:fixed;z-index:999999;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border:2px solid '+vd.col+';border-radius:10px;padding:16px;box-shadow:0 8px 24px rgba(0,0,0,0.3);width:420px;font-size:0.8rem;max-height:90vh;overflow-y:auto;';
var typeOpts='';Object.keys(VALVE_DB).forEach(function(k){
typeOpts+='<option value="'+k+'"'+(k===v.vType?' selected':'')+'>'+VALVE_DB[k].name+'</option>';
});
var sizeOpts='';vd.sizes.forEach(function(s){
sizeOpts+='<option value="'+s+'"'+(s===v.size?' selected':'')+'>\u00D8'+s+' mm</option>';
});
var connHtml='';
if(vd.connector){
connHtml='<div style="margin-top:8px;font-size:0.68rem;padding:8px;background:#f3e5f5;border-radius:4px;border:1px solid #CE93D8">';
connHtml+='<div style="font-weight:700;color:#6A1B9A;margin-bottom:4px">\uD83D\uDD0C Connectors</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">';
Object.keys(vd.connector).forEach(function(ck){var c=vd.connector[ck];
connHtml+='<div style="padding:3px 4px;background:#fff;border-radius:3px;font-size:0.62rem"><b>'+ck.replace(/_/g,' ').toUpperCase()+'</b><br>Type: '+(c.type||'-')+' | Dir: '+(c.dir||'-');
if(c.label)connHtml+='<br><i style="color:#7B1FA2">'+c.label+'</i>';
connHtml+='</div>';});
connHtml+='</div></div>';
}
var techHtml='<div style="margin-top:8px;font-size:0.68rem;padding:8px;background:#e8f5e9;border-radius:4px;border:1px solid #A5D6A7">';
techHtml+='<div style="font-weight:700;color:#2E7D32;margin-bottom:4px">\uD83D\uDCCA Technical Data</div>';
techHtml+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:3px;font-size:0.62rem">';
techHtml+='<div><b>PN:</b> '+vd.pressure+' bar</div><div><b>Temp:</b> '+vd.temp+'\u00B0C</div><div><b>Flow:</b> '+(vd.flow||vd.cat)+'</div>';
if(vd.Kv)techHtml+='<div><b>Kv:</b> '+vd.Kv+'</div>';
if(vd.Cv)techHtml+='<div><b>Cv:</b> '+vd.Cv+'</div>';
if(typeof vd.pressLoss==='number')techHtml+='<div><b>\u0394P:</b> '+vd.pressLoss+' kPa</div>';
if(vd.bodyMat)techHtml+='<div><b>Body:</b> '+vd.bodyMat+'</div>';
if(vd.seatMat)techHtml+='<div><b>Seat:</b> '+vd.seatMat+'</div>';
if(vd.endConn)techHtml+='<div><b>End:</b> '+vd.endConn+'</div>';
if(vd.crackingPressure)techHtml+='<div><b>Crack:</b> '+vd.crackingPressure+' bar</div>';
if(vd.mesh)techHtml+='<div><b>Mesh:</b> '+vd.mesh+'</div>';
if(vd.standard)techHtml+='<div><b>Std:</b> '+vd.standard+'</div>';
techHtml+='</div>';
if(vd.eqLen&&v.size&&vd.eqLen[v.size])techHtml+='<div style="margin-top:4px;padding:3px;background:#fff;border-radius:3px;font-size:0.62rem"><b>Eq. Length (\u00D8'+v.size+'):</b> '+vd.eqLen[v.size]+' m</div>';
techHtml+='</div>';
var prvHtml='';
if(v.vType==='prv'){
prvHtml='<div style="margin-top:8px;font-size:0.68rem;padding:8px;background:#e0f7fa;border-radius:4px;border:1px solid #80DEEA">';
prvHtml+='<div style="font-weight:700;color:#00838F;margin-bottom:4px">\uD83D\uDD3D PRV Set Pressure (Inlet \u2192 Outlet)</div>';
prvHtml+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">';
prvHtml+='<div><label style="font-size:0.65rem;font-weight:600;color:#00695C">Inlet Pressure (bar)</label><input id="_vePrvIn" type="number" value="'+(v._inletP||16)+'" min="1" max="25" step="0.5" style="width:100%;padding:4px;border:1px solid #80DEEA;border-radius:3px;font-size:0.7rem"></div>';
prvHtml+='<div><label style="font-size:0.65rem;font-weight:600;color:#00695C">Outlet Set (bar)</label><input id="_vePrvOut" type="number" value="'+(v._outletP||3)+'" min="0.5" max="12" step="0.5" style="width:100%;padding:4px;border:1px solid #80DEEA;border-radius:3px;font-size:0.7rem"></div>';
prvHtml+='</div>';
if(vd.setPoints){prvHtml+='<div style="margin-top:4px;font-size:0.6rem;color:#555"><b>Spring Ranges:</b> ';
Object.keys(vd.setPoints).forEach(function(sp){var s=vd.setPoints[sp];prvHtml+='<span style="margin-right:6px;padding:1px 4px;background:#fff;border-radius:2px;border:1px solid #80DEEA">'+sp+' bar ('+s.spring+')</span>';});
prvHtml+='</div>';}
if(vd.accuracyClass)prvHtml+='<div style="font-size:0.6rem;color:#555;margin-top:2px"><b>Standard:</b> '+vd.accuracyClass+'</div>';
prvHtml+='</div>';
}
var psvHtml='';
if((v.vType==='psv'||v.vType==='prg')&&vd.setPoints){
psvHtml='<div style="margin-top:8px;font-size:0.68rem;padding:8px;background:#ffebee;border-radius:4px;border:1px solid #EF9A9A">';
psvHtml+='<div style="font-weight:700;color:#D32F2F;margin-bottom:4px">\uD83D\uDD3A Safety/Relief Valve Settings</div>';
psvHtml+='<div><label style="font-size:0.65rem;font-weight:600">Set Pressure (bar)</label><input id="_vePsvSet" type="number" value="'+(v._setP||vd.pressure)+'" min="1" max="25" step="0.5" style="width:50%;padding:4px;border:1px solid #EF9A9A;border-radius:3px;font-size:0.7rem"></div>';
if(typeof vd.setPoints==='object'&&!Array.isArray(vd.setPoints)){
psvHtml+='<div style="font-size:0.6rem;color:#555;margin-top:4px"><b>Applications:</b> ';
Object.keys(vd.setPoints).forEach(function(app){var s=vd.setPoints[app];
psvHtml+='<span style="display:inline-block;margin:2px;padding:2px 5px;background:#fff;border-radius:3px;border:1px solid #EF9A9A">'+s.medium+': '+s.setP+' bar</span>';});
psvHtml+='</div>';}
psvHtml+='</div>';
}
m.innerHTML='<div style="font-weight:700;color:'+vd.col+';margin-bottom:10px;border-bottom:2px solid '+vd.col+';padding-bottom:6px;display:flex;justify-content:space-between;align-items:center"><span>'+vd.sym+' Edit Valve \u2014 '+v.tag+'</span><span style="font-size:0.6rem;padding:2px 6px;background:'+vd.col+'20;border-radius:8px;color:'+vd.col+'">'+vd.cat+'</span></div>'+
'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'+
'<div><label style="font-size:0.7rem;font-weight:600">Type</label><select id="_veType" style="width:100%;padding:6px;border:2px solid #ccc;border-radius:4px" onchange="window._veUpdateSizes()">'+typeOpts+'</select></div>'+
'<div><label style="font-size:0.7rem;font-weight:600">Size</label><select id="_veSize" style="width:100%;padding:6px;border:2px solid #ccc;border-radius:4px">'+sizeOpts+'</select></div>'+
'<div><label style="font-size:0.7rem;font-weight:600">Tag</label><input id="_veTag" value="'+v.tag+'" style="width:100%;padding:6px;border:2px solid #ccc;border-radius:4px"></div>'+
'<div><label style="font-size:0.7rem;font-weight:600">Rotation\u00B0</label><select id="_veAngle" style="width:100%;padding:6px;border:2px solid #ccc;border-radius:4px">'+
[0,90,180,270].map(function(a){var r=a*Math.PI/180;return '<option value="'+r+'"'+(Math.abs((v._angle||0)-r)<0.1?' selected':'')+'>'+a+'\u00B0</option>';}).join('')+'</select></div></div>'+
'<div style="margin-top:8px;font-size:0.7rem;padding:6px;background:#f0f8ff;border-radius:4px"><b>Pipe:</b> '+(v._onPipe||'None')+' | <b>Sys:</b> '+(v._sys||'-')+' | <b>Elev:</b> '+(v._elev||0)+'mm</div>'+
connHtml+techHtml+prvHtml+psvHtml+
'<div style="margin-top:10px;display:flex;gap:8px;justify-content:flex-end">'+
'<button onclick="document.getElementById(\'valveEditPopup\').remove()" style="padding:6px 14px;border:1px solid #ccc;background:#f5f5f5;border-radius:4px;cursor:pointer">Cancel</button>'+
'<button onclick="window._veApply()" style="padding:6px 14px;border:none;background:'+vd.col+';color:#fff;border-radius:4px;cursor:pointer;font-weight:700">Apply</button></div>';
document.body.appendChild(m);
window._veUpdateSizes=function(){var newType=document.getElementById('_veType').value;var nd=VALVE_DB[newType];if(!nd)return;
document.getElementById('_veSize').innerHTML=nd.sizes.map(function(s){return '<option value="'+s+'">\u00D8'+s+' mm</option>';}).join('');};
window._veApply=function(){svU();
var newType=document.getElementById('_veType').value;var newSize=parseInt(document.getElementById('_veSize').value);
var newTag=document.getElementById('_veTag').value;var newAngle=parseFloat(document.getElementById('_veAngle').value);
v.vType=newType;v.size=newSize;v.tag=newTag;v._angle=newAngle;
var prvIn=document.getElementById('_vePrvIn');var prvOut=document.getElementById('_vePrvOut');
if(prvIn)v._inletP=parseFloat(prvIn.value);if(prvOut)v._outletP=parseFloat(prvOut.value);
var psvSet=document.getElementById('_vePsvSet');if(psvSet)v._setP=parseFloat(psvSet.value);
document.getElementById('valveEditPopup').remove();uSt();draw();
document.getElementById('cMode').textContent='Updated '+newTag+' \u2192 '+VALVE_DB[newType].name+' \u00D8'+newSize;};
}
function ctxSnapValveToPipe(){
hideCtx();var v=window._ctxValve;if(!v)return;
var nearP=findNearestPipe(v.x,v.y,120);
if(!nearP||!nearP.pipe){document.getElementById('cMode').textContent='⚠ No pipe found within 120px — move valve closer to a pipe';return;}
svU();
v.x=nearP.px;v.y=nearP.py;
var pdx=nearP.pipe.end.x-nearP.pipe.start.x,pdy=nearP.pipe.end.y-nearP.pipe.start.y;
v._angle=Math.atan2(pdy,pdx);
v._onPipe=nearP.pipe.tag;
v._elev=nearP.pipe.elev||0;
v._sys=nearP.pipe.sys||'';
// Auto-match size
var pipeSz=parseInt(nearP.pipe.size)||0;
var vd=VALVE_DB[v.vType];
if(pipeSz>0&&vd&&vd.sizes.indexOf(pipeSz)>=0){v.size=pipeSz;}
else if(pipeSz>0&&vd){var bestD=9999;vd.sizes.forEach(function(s){if(Math.abs(s-pipeSz)<bestD){bestD=Math.abs(s-pipeSz);v.size=s;}});}
draw();
document.getElementById('cMode').textContent='🔗 '+v.tag+' snapped to '+nearP.pipe.tag+' (Ø'+v.size+', '+v._sys+')';
}

// ═══ CONNECT BRANCH TO HEADER — Two-step: Right-click pipe = header, then click branch ═══
function ctxConnectBranchToHeader(){
hideCtx();
var headerPipe=selPP||ctxTarget?.pipe;
if(!headerPipe){document.getElementById('cMode').textContent='❌ No pipe selected. Right-click a HEADER pipe first.';return;}
window._connectHeader={pipe:headerPipe,tag:headerPipe.tag,sys:headerPipe.sys};
tool={t:'pipeConnect',s:''};
document.getElementById('cMode').textContent='🔗 Header: '+headerPipe.tag+' (Ø'+headerPipe.size+') selected — NOW CLICK on a BRANCH pipe to connect. ESC cancel';
draw();
}

function handlePipeConnectClick(px,py){
if(!window._connectHeader)return false;
var header=window._connectHeader.pipe;
var branch=null;
PP.forEach(function(p){
  if(p===header)return;
  var lsq=(p.end.x-p.start.x)**2+(p.end.y-p.start.y)**2;if(lsq<1)return;
  var t=Math.max(0,Math.min(1,((px-p.start.x)*(p.end.x-p.start.x)+(py-p.start.y)*(p.end.y-p.start.y))/lsq));
  var pjx=p.start.x+t*(p.end.x-p.start.x),pjy=p.start.y+t*(p.end.y-p.start.y);
  if(Math.sqrt((px-pjx)**2+(py-pjy)**2)<15)branch=p;
  if(Math.sqrt((px-p.start.x)**2+(py-p.start.y)**2)<15)branch=p;
  if(Math.sqrt((px-p.end.x)**2+(py-p.end.y)**2)<15)branch=p;
});
if(!branch){document.getElementById('cMode').textContent='❌ No branch pipe found. Click on a pipe to connect.';return true;}
if(branch===header){document.getElementById('cMode').textContent='⚠ Clicked header itself. Click a DIFFERENT pipe (branch).';return true;}
var dS=_distPtToSeg(branch.start.x,branch.start.y,header);
var dE=_distPtToSeg(branch.end.x,branch.end.y,header);
svU();
var connectEnd=(dS<=dE)?'start':'end';
var bPt=(connectEnd==='start')?branch.start:branch.end;
var hdx=header.end.x-header.start.x,hdy=header.end.y-header.start.y;
var hlsq=hdx*hdx+hdy*hdy;
if(hlsq<1){document.getElementById('cMode').textContent='❌ Header pipe too short';window._connectHeader=null;tool={t:'sel',s:''};return true;}
var ht=Math.max(0.02,Math.min(0.98,((bPt.x-header.start.x)*hdx+(bPt.y-header.start.y)*hdy)/hlsq));
var projX=header.start.x+ht*hdx,projY=header.start.y+ht*hdy;
bPt.x=projX;bPt.y=projY;
var hAng=Math.atan2(hdy,hdx);
var existTee=null;
PF.forEach(function(f){if(f.tp==='tee'&&Math.sqrt((f.x-projX)**2+(f.y-projY)**2)<8)existTee=f;});
if(existTee){existTee.tp='cross';existTee.lb='Cross';}
else{PF.push({id:Date.now(),tp:'tee',sys:header.sys||branch.sys,size:Math.max(header.size,branch.size),x:projX,y:projY,_angle:hAng,lb:'Tee',tag:'PF-'+String(pipeFitCounter++).padStart(2,'0')});}
window._connectHeader=null;
tool={t:'sel',s:''};
selPP=null;
var bLen=Math.sqrt((branch.end.x-branch.start.x)**2+(branch.end.y-branch.start.y)**2)/ppm;
document.getElementById('cMode').textContent='✅ '+branch.tag+' connected to header '+header.tag+' with Tee | L:'+bLen.toFixed(2)+'m';
uSch();draw();
return true;
}

function _distPtToSeg(px,py,pipe){
var dx=pipe.end.x-pipe.start.x,dy=pipe.end.y-pipe.start.y;
var lsq=dx*dx+dy*dy;if(lsq<1)return Math.sqrt((px-pipe.start.x)**2+(py-pipe.start.y)**2);
var t=Math.max(0,Math.min(1,((px-pipe.start.x)*dx+(py-pipe.start.y)*dy)/lsq));
return Math.sqrt((px-pipe.start.x-t*dx)**2+(py-pipe.start.y-t*dy)**2);
}


// ═══ CONNECT 2 SELECTED FIRE PIPES DIRECTLY ═══
function ctxConnect2FirePipes(){
hideCtx();
if(!multiSel||!multiSel.pipes||multiSel.pipes.length!==2){
  alert('Please select exactly 2 fire pipes first.\n\nHow to:\n1. Click first pipe\n2. Hold CTRL and click second pipe\n3. Right-click → Connect');
  return;
}
var p1=multiSel.pipes[0];
var p2=multiSel.pipes[1];

// Determine which is header (larger size or FSM) and which is branch
var header=p1,branch=p2;
if(p2.size>p1.size||(p2.sys==='FSM'&&p1.sys!=='FSM')){
  header=p2;branch=p1;
}

// Find closest endpoint of branch to header
var dS=_distPtToSeg(branch.start.x,branch.start.y,header);
var dE=_distPtToSeg(branch.end.x,branch.end.y,header);
svU();

var connectEnd=(dS<=dE)?'start':'end';
var bPt=(connectEnd==='start')?branch.start:branch.end;

// Project branch endpoint onto header
var hdx=header.end.x-header.start.x,hdy=header.end.y-header.start.y;
var hlsq=hdx*hdx+hdy*hdy;
if(hlsq<1){
  alert('Header pipe too short to connect');
  return;
}

var ht=Math.max(0.02,Math.min(0.98,((bPt.x-header.start.x)*hdx+(bPt.y-header.start.y)*hdy)/hlsq));
var projX=header.start.x+ht*hdx,projY=header.start.y+ht*hdy;

// Snap branch endpoint to projection point
bPt.x=projX;
bPt.y=projY;

// Add Tee fitting at connection point
var hAng=Math.atan2(hdy,hdx);
var existTee=null;
PF.forEach(function(f){if(f.tp==='tee'&&Math.sqrt((f.x-projX)**2+(f.y-projY)**2)<8)existTee=f;});

if(existTee){
  existTee.tp='cross';
  existTee.lb='Cross';
}else{
  PF.push({
    id:Date.now(),
    tp:'tee',
    sys:header.sys||branch.sys,
    size:Math.max(header.size,branch.size),
    x:projX,
    y:projY,
    _angle:hAng,
    lb:'Tee',
    tag:'PF-'+String(pipeFitCounter++).padStart(2,'0')
  });
}

// Clear multi-selection
multiSel=null;
selPP=null;

var bLen=Math.sqrt((branch.end.x-branch.start.x)**2+(branch.end.y-branch.start.y)**2)/ppm;
document.getElementById('cMode').textContent='✅ Connected: '+branch.tag+' → '+header.tag+' with Tee | Branch L:'+bLen.toFixed(2)+'m';
uSch();
draw();
}

// ═══ AUTO-CONNECT ALL DISCONNECTED FIRE PIPES ═══
function autoConnectDisconnectedPipes(){
  var firePipes=PP.filter(function(p){
    var sys=PIPE_SYS[p.sys];
    return sys&&sys.isFire;
  });
  
  if(firePipes.length===0){
    alert('No fire pipes found.\n\nPlease draw some fire pipes first (FSM, FSB, FSD).');
    return;
  }
  
  var confirm=window.confirm(
    '⚡ AUTO-CONNECT DISCONNECTED FIRE PIPES\n\n'+
    'This will automatically connect all disconnected fire pipe endpoints by:\n'+
    '1. Finding closest pipe pairs within 500mm\n'+
    '2. Snapping endpoints together\n'+
    '3. Adding Tee fittings where needed\n\n'+
    'Fire pipes found: '+firePipes.length+'\n\n'+
    'Continue?'
  );
  
  if(!confirm)return;
  
  svU(); // Save undo state
  
  var connectCount=0;
  var maxDist=500/ppm; // Maximum connection distance (500mm in pixels)
  var processed={}; // Track processed pipes
  
  // Process each fire pipe
  firePipes.forEach(function(p1){
    if(processed[p1.tag])return;
    
    // Check if start or end is disconnected
    var startConn=isEndpointConnected(p1,'start');
    var endConn=isEndpointConnected(p1,'end');
    
    if(!startConn||!endConn){
      // Find nearest pipe to connect to
      var bestMatch=null;
      var bestDist=maxDist;
      var useP1Start=!startConn;
      var useP2Start=false;
      
      firePipes.forEach(function(p2){
        if(p2.id===p1.id||processed[p2.tag])return;
        
        // Check all endpoint combinations
        if(!startConn){
          // p1.start to p2.start
          var d1=Math.sqrt((p1.start.x-p2.start.x)**2+(p1.start.y-p2.start.y)**2);
          if(d1<bestDist&&d1>5){bestDist=d1;bestMatch=p2;useP1Start=true;useP2Start=true;}
          
          // p1.start to p2.end
          var d2=Math.sqrt((p1.start.x-p2.end.x)**2+(p1.start.y-p2.end.y)**2);
          if(d2<bestDist&&d2>5){bestDist=d2;bestMatch=p2;useP1Start=true;useP2Start=false;}
        }
        
        if(!endConn){
          // p1.end to p2.start
          var d3=Math.sqrt((p1.end.x-p2.start.x)**2+(p1.end.y-p2.start.y)**2);
          if(d3<bestDist&&d3>5){bestDist=d3;bestMatch=p2;useP1Start=false;useP2Start=true;}
          
          // p1.end to p2.end
          var d4=Math.sqrt((p1.end.x-p2.end.x)**2+(p1.end.y-p2.end.y)**2);
          if(d4<bestDist&&d4>5){bestDist=d4;bestMatch=p2;useP1Start=false;useP2Start=false;}
        }
      });
      
      // Connect if match found
      if(bestMatch){
        connectTwoPipes(p1,bestMatch,useP1Start,useP2Start);
        connectCount++;
        processed[p1.tag]=true;
        processed[bestMatch.tag]=true;
      }
    }
  });
  
  document.getElementById('cMode').textContent='✅ Auto-connected '+connectCount+' pipe pairs. Run 🔥Calc to verify!';
  
  // Show detailed result in alert
  if(connectCount===0){
    alert('⚠️ AUTO-CONNECT RESULTS\n\n'+
      'No pipes were connected.\n\n'+
      'Possible reasons:\n'+
      '• All pipes already connected\n'+
      '• Pipes are > 500mm apart\n'+
      '• Disconnected endpoints < 5mm apart (already touching)\n\n'+
      'Try:\n'+
      '1. Use 🔌Disc to see red ⊗ symbols\n'+
      '2. Use manual 2-pipe select for far pipes\n'+
      '3. Move pipes closer if too far apart');
  }else{
    alert('✅ AUTO-CONNECT RESULTS\n\n'+
      'Successfully connected: '+connectCount+' pipe pairs\n\n'+
      'Next steps:\n'+
      '1. Click 🔌Disc to verify (red ⊗ should be fewer)\n'+
      '2. Run 🔥Calc to check critical path\n'+
      '3. If still disconnections, use manual connection');
  }
  
  uSch();
  draw();
}

// Helper: Check if pipe endpoint is connected
function isEndpointConnected(pipe,endpoint){
  var pt=endpoint==='start'?pipe.start:pipe.end;
  var connected=false;
  
  // Check connection to other pipes
  PP.forEach(function(other){
    if(other.id===pipe.id)return;
    var sys=PIPE_SYS[other.sys];
    if(!sys||!sys.isFire)return;
    
    var d1=Math.sqrt((pt.x-other.start.x)**2+(pt.y-other.start.y)**2);
    var d2=Math.sqrt((pt.x-other.end.x)**2+(pt.y-other.end.y)**2);
    if(d1<20||d2<20)connected=true;
  });
  
  // Check connection to fittings
  if(!connected){
    PF.forEach(function(f){
      var sys=PIPE_SYS[f.sys];
      if(!sys||!sys.isFire)return;
      var d=Math.sqrt((pt.x-f.x)**2+(pt.y-f.y)**2);
      if(d<20)connected=true;
    });
  }
  
  // Check connection to drops/sprinklers
  if(!connected){
    var drops=PP.filter(function(dp){return dp._isFireDrop;});
    drops.forEach(function(dp){
      var d1=Math.sqrt((pt.x-dp.start.x)**2+(pt.y-dp.start.y)**2);
      var d2=Math.sqrt((pt.x-dp.end.x)**2+(pt.y-dp.end.y)**2);
      if(d1<20||d2<20)connected=true;
    });
  }
  
  return connected;
}

// Helper: Connect two pipes at specified endpoints
function connectTwoPipes(p1,p2,useP1Start,useP2Start){
  var pt1=useP1Start?p1.start:p1.end;
  var pt2=useP2Start?p2.start:p2.end;
  
  // Check if connection would be diagonal (bad for ortho mode)
  var dx=Math.abs(pt2.x-pt1.x);
  var dy=Math.abs(pt2.y-pt1.y);
  
  // If both dx and dy are significant, connection is diagonal
  if(dx>10&&dy>10){
    console.log('Skipping diagonal connection:',p1.tag,'to',p2.tag,'dx:',Math.round(dx),'dy:',Math.round(dy));
    return; // Don't connect diagonal pipes
  }
  
  // SIMPLE APPROACH: Move endpoints to their MIDPOINT
  // This prevents diagonal/crossed pipes
  var midX=(pt1.x+pt2.x)/2;
  var midY=(pt1.y+pt2.y)/2;
  
  // Move BOTH endpoints to midpoint (creates clean connection)
  pt1.x=midX;
  pt1.y=midY;
  pt2.x=midX;
  pt2.y=midY;
  
  console.log('Connected:',p1.tag,'to',p2.tag,'at (',Math.round(midX),',',Math.round(midY),')');
  
  // Add Tee fitting at connection point
  PF.push({
    id:Date.now()+Math.random(),
    tp:'tee',
    sys:p1.sys||p2.sys,
    size:Math.max(p1.size||25,p2.size||25),
    x:midX,
    y:midY,
    _angle:Math.atan2(p1.end.y-p1.start.y,p1.end.x-p1.start.x),
    lb:'Tee',
    tag:'PF-'+String(window.pipeFitCounter++).padStart(2,'0')
  });
}

// ═══ AUTO-CAP ALL OPEN FIRE PIPE ENDPOINTS ═══
function autoCapOpenEndpoints(){
  var firePipes=PP.filter(function(p){
    var sys=PIPE_SYS[p.sys];
    return sys&&sys.isFire;
  });
  
  if(firePipes.length===0){
    alert('No fire pipes found.\n\nPlease draw some fire pipes first (FSM, FSB, FSD).');
    return;
  }
  
  var confirm=window.confirm(
    '🔒 AUTO-CAP OPEN ENDPOINTS\n\n'+
    'This will close all open fire pipe endpoints by adding CAP fittings.\n\n'+
    'Why this is needed:\n'+
    '• Open endpoints cause water leakage\n'+
    '• Hydraulic calculations become incorrect\n'+
    '• Critical path cannot trace properly\n\n'+
    'Caps mark endpoints as "intentionally closed" (for future provision).\n\n'+
    'Fire pipes found: '+firePipes.length+'\n\n'+
    'Continue?'
  );
  
  if(!confirm)return;
  
  svU(); // Save undo state
  
  var capCount=0;
  
  firePipes.forEach(function(p){
    // Check start endpoint
    if(!isEndpointConnected(p,'start')&&!p._isSource){
      // Add cap at start
      var existingCap=null;
      PF.forEach(function(f){
        if(f.tp==='cap'&&Math.sqrt((f.x-p.start.x)**2+(f.y-p.start.y)**2)<5)existingCap=f;
      });
      
      if(!existingCap){
        var ang=Math.atan2(p.end.y-p.start.y,p.end.x-p.start.x);
        PF.push({
          id:Date.now()+Math.random(),
          tp:'cap',
          sys:p.sys,
          size:p.size,
          x:p.start.x,
          y:p.start.y,
          _angle:ang,
          lb:'Cap',
          tag:'CAP-'+String(window.pipeFitCounter++).padStart(2,'0')
        });
        capCount++;
      }
    }
    
    // Check end endpoint
    if(!isEndpointConnected(p,'end')){
      // Add cap at end
      var existingCap=null;
      PF.forEach(function(f){
        if(f.tp==='cap'&&Math.sqrt((f.x-p.end.x)**2+(f.y-p.end.y)**2)<5)existingCap=f;
      });
      
      if(!existingCap){
        var ang=Math.atan2(p.start.y-p.end.y,p.start.x-p.end.x);
        PF.push({
          id:Date.now()+Math.random(),
          tp:'cap',
          sys:p.sys,
          size:p.size,
          x:p.end.x,
          y:p.end.y,
          _angle:ang,
          lb:'Cap',
          tag:'CAP-'+String(window.pipeFitCounter++).padStart(2,'0')
        });
        capCount++;
      }
    }
  });
  
  document.getElementById('cMode').textContent='✅ Added '+capCount+' cap fittings. System closed! Red ⊗ symbols should now show as gray ⊡ caps.';
  
  // Show detailed result
  if(capCount===0){
    alert('ℹ️ AUTO-CAP RESULTS\n\n'+
      'No caps added.\n\n'+
      'All fire pipe endpoints are already:\n'+
      '• Connected to other pipes, OR\n'+
      '• Connected to fittings, OR\n'+
      '• Already have cap fittings\n\n'+
      'This is good! Your system is fully connected.');
  }else{
    alert('✅ AUTO-CAP RESULTS\n\n'+
      'Added '+capCount+' cap fittings\n\n'+
      'What this means:\n'+
      '• Open endpoints are now sealed\n'+
      '• Red ⊗ symbols changed to gray ⊡\n'+
      '• Hydraulic calculation will be more accurate\n\n'+
      'Note: Caps mark "intentional dead ends" (future provision).\n'+
      'If these should be connected instead, remove caps and connect pipes.');
  }
  
  uSch();
  draw();
}

// ═══ FLIP PIPE DIRECTION (Reverse Flow Direction) ═══
function flipPipeDirection(){
  hideCtx();
  if(!selPP&&!ctxTarget.pipe){
    alert('No pipe selected.\n\nPlease:\n1. Click on a pipe to select it\n2. Right-click → Flip Direction\n\nOr press F key after selecting a pipe.');
    return;
  }
  
  var pipe=selPP||ctxTarget.pipe;
  
  // Confirm action
  var confirm=window.confirm(
    '⇄ FLIP PIPE DIRECTION\n\n'+
    'Pipe: '+pipe.tag+'\n'+
    'Current: Start (blue ■) → End (red ■)\n\n'+
    'This will SWAP start ↔ end:\n'+
    '• Blue square → Red square\n'+
    '• Red square → Blue square\n'+
    '• Flow direction reverses\n\n'+
    'Use this to fix "wrong direction" errors.\n\n'+
    'Tip: Press F key for instant flip (no dialog).\n\n'+
    'Continue?'
  );
  
  if(!confirm)return;
  
  svU(); // Save undo state
  
  // Find the actual pipe in PP array and modify it directly
  for(var i=0;i<PP.length;i++){
    if(PP[i].id===pipe.id){
      // Swap start and end coordinates on the ACTUAL object
      var tempX=PP[i].start.x;
      var tempY=PP[i].start.y;
      PP[i].start.x=PP[i].end.x;
      PP[i].start.y=PP[i].end.y;
      PP[i].end.x=tempX;
      PP[i].end.y=tempY;
      
      // Update selections
      if(selPP&&selPP.id===pipe.id)selPP=PP[i];
      pipe=PP[i];
      break;
    }
  }
  
  document.getElementById('cMode').textContent='✅ '+pipe.tag+' direction flipped! Blue(start)↔Red(end) swapped. Press ESC to deselect.';
  
  uSch();
  draw();
}

// ═══ DAMPER AUTO-CONNECT TO DUCT (like valve auto-connects to pipe) ═══
// Auto-snap ALL dampers to their nearest duct on placement and via context menu
// ═══ HVAC ITEM CONTEXT MENU FUNCTIONS ═══

// Edit CFM for any HVAC item (terminal, VAV, equipment)
function ctxEditItemCfm(){
hideCtx();
var item=selIT;
if(!item){alert('No item selected');return;}
var oldCfm=item.cfm||0;
var newCfm=prompt('Edit CFM for '+item.tag+' ('+item.lb+')\n\nCurrent: '+(oldCfm||'Not set')+' CFM\nEnter new CFM value:',oldCfm||'');
if(newCfm===null)return;
newCfm=parseInt(newCfm)||0;
if(newCfm<0){alert('CFM cannot be negative');return;}
svU();
item.cfm=newCfm;
// Update parent duct CFM if connected
if(item._parentDuct){
  var pd=D.find(function(d){return d.tag===item._parentDuct;});
  if(pd){
    // Recalculate duct CFM from all connected terminals
    var totalCfm=0;
    IT.forEach(function(it){
      if(it._parentDuct===pd.tag&&it.cat==='term'&&it.cfm>0)totalCfm+=it.cfm;
    });
    if(totalCfm>0)pd.cfm=totalCfm;
  }
}
uSch();draw();
document.getElementById('cMode').textContent='✅ '+item.tag+' CFM updated: '+oldCfm+' → '+newCfm+' CFM';
}

// Snap any HVAC item to nearest duct
function ctxSnapItemToDuct(){
hideCtx();
var item=selIT;
if(!item){alert('No item selected');return;}
if(autoConnectDamperToDuct(item)){
  document.getElementById('cMode').textContent='🔗 '+item.tag+' snapped to duct '+(item._parentDuct||'');
  uSch();
}else{
  document.getElementById('cMode').textContent='⚠ No duct found within 40px — move item closer';
}
}

// Auto-connect ALL unconnected HVAC items (terminals, VAVs, dampers, equipment)
function autoConnectAllHvacItems(){
hideCtx();
var connected=0,failed=0;
IT.forEach(function(item){
  if(item._parentDuct){
    // Check if parent duct still exists
    if(D.some(function(d){return d.tag===item._parentDuct;}))return;
    item._parentDuct=''; // Clear stale reference
  }
  if(autoConnectDamperToDuct(item))connected++;
  else failed++;
});
if(connected>0||failed>0){
  document.getElementById('cMode').textContent='🎯 Auto-connected '+connected+' items to ducts'+(failed>0?' ('+failed+' not near any duct)':'');
  uSt();uSch();draw();
}else{
  document.getElementById('cMode').textContent='✅ All items already connected to ducts';
}
}

// CFM Accumulation: Calculate total CFM at each AHU by tracing connected terminals
function calculateAhuCfm(){
var ahuCfmMap={};
// Find all AHU systems
var ahuSystems={};
D.forEach(function(d){
  var sys=d.ahuSys||'AHU-SA-1';
  if(!ahuSystems[sys])ahuSystems[sys]={totalCfm:0,terminals:[],ducts:[],ahuItem:null};
  ahuSystems[sys].ducts.push(d);
});
// Find AHU equipment items
IT.forEach(function(it){
  if(it.cat==='eq'&&(it.tp.startsWith('ahu')||it.tp==='tfa_ahu'||it.tp==='ahu_doas')){
    var nearD=fDA(it.x,it.y,80);
    var sys=nearD?(nearD.ahuSys||'AHU-SA-1'):'AHU-SA-1';
    if(ahuSystems[sys])ahuSystems[sys].ahuItem=it;
  }
});
// Sum terminal CFM per system
IT.forEach(function(it){
  if(it.cat!=='term'||!it.cfm||it.cfm<=0)return;
  // Find which AHU system this terminal belongs to
  var bestSys='AHU-SA-1';
  if(it._parentDuct){
    var pd=D.find(function(d){return d.tag===it._parentDuct;});
    if(pd)bestSys=pd.ahuSys||'AHU-SA-1';
  }else{
    // Find nearest duct
    var nd=fDA(it.x,it.y,60);
    if(nd)bestSys=nd.ahuSys||'AHU-SA-1';
  }
  if(!ahuSystems[bestSys])ahuSystems[bestSys]={totalCfm:0,terminals:[],ducts:[]};
  ahuSystems[bestSys].totalCfm+=it.cfm;
  ahuSystems[bestSys].terminals.push({tag:it.tag,type:it.tp,cfm:it.cfm});
});
return ahuSystems;
}

// ── Show CFM Accumulation Panel ──
function showCfmAccumulation(){
var systems=calculateAhuCfm();
var h='<div style="position:fixed;top:50px;right:10px;width:400px;max-height:80vh;overflow-y:auto;background:#fff;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,0.3);z-index:10000;font-family:Outfit,sans-serif">';
h+='<div style="background:linear-gradient(135deg,#E91E63,#AD1457);color:#fff;padding:12px;border-radius:10px 10px 0 0">';
h+='<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0;font-size:0.95rem">∑ CFM Accumulation at AHU</h3>';
h+='<button onclick="this.parentElement.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);border:none;color:#fff;padding:4px 8px;border-radius:4px;cursor:pointer;font-size:0.75rem">\u2715</button></div>';
// Count totals
var totalCFM=0,totalTerminals=0;
Object.keys(systems).forEach(function(sys){totalCFM+=systems[sys].totalCfm;totalTerminals+=systems[sys].terminals.length;});
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px">';
h+='<div style="background:rgba(255,255,255,0.15);padding:6px;border-radius:4px;text-align:center"><div style="font-size:0.6rem;opacity:0.8">Total CFM</div><div style="font-size:1.2rem;font-weight:700">'+totalCFM.toLocaleString()+'</div></div>';
h+='<div style="background:rgba(255,255,255,0.15);padding:6px;border-radius:4px;text-align:center"><div style="font-size:0.6rem;opacity:0.8">Terminals</div><div style="font-size:1.2rem;font-weight:700">'+totalTerminals+'</div></div>';
h+='</div></div>';
// Per-system breakdown
Object.keys(systems).sort().forEach(function(sys){
  var s=systems[sys];
  h+='<div style="padding:10px;border-bottom:1px solid #eee">';
  h+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">';
  h+='<strong style="color:#AD1457;font-size:0.8rem">'+sys+'</strong>';
  h+='<span style="background:#E91E63;color:#fff;padding:2px 8px;border-radius:10px;font-size:0.7rem;font-weight:700">'+s.totalCfm+' CFM</span></div>';
  if(s.terminals.length>0){
    h+='<table style="width:100%;font-size:0.65rem;border-collapse:collapse">';
    h+='<tr style="background:#FCE4EC"><th style="padding:3px;text-align:left">Tag</th><th>Type</th><th style="text-align:right">CFM</th></tr>';
    s.terminals.forEach(function(t){
      h+='<tr style="border-bottom:1px solid #f5f5f5"><td style="padding:2px;font-weight:600">'+t.tag+'</td><td>'+t.type+'</td><td style="text-align:right;font-weight:600;color:#E91E63">'+t.cfm+'</td></tr>';
    });
    h+='</table>';
  } else {
    h+='<div style="font-size:0.65rem;color:#999;font-style:italic">No terminals with CFM data</div>';
  }
  // Duct count
  h+='<div style="font-size:0.6rem;color:#666;margin-top:4px">'+s.ducts.length+' ducts in system</div>';
  h+='</div>';
});
// Unconnected terminals
var unconnected=[];
IT.forEach(function(it){
  if(it.cat==='term'&&(!it.cfm||it.cfm<=0)){
    unconnected.push(it.tag+' ('+it.lb+')');
  }
});
if(unconnected.length>0){
  h+='<div style="padding:10px;background:#FFF3E0">';
  h+='<div style="color:#E65100;font-weight:700;font-size:0.75rem">⚠ '+unconnected.length+' terminals without CFM:</div>';
  h+='<div style="font-size:0.6rem;color:#BF360C;margin-top:4px">'+unconnected.join(', ')+'</div>';
  h+='<div style="margin-top:6px"><button onclick="autoAssignAllCfm();this.parentElement.parentElement.parentElement.parentElement.remove();setTimeout(showCfmAccumulation,100)" style="background:#E65100;color:#fff;border:none;padding:5px 10px;border-radius:4px;cursor:pointer;font-size:0.7rem;font-weight:600">\uD83C\uDFAF Auto-Assign CFM to All</button></div>';
  h+='</div>';
}
h+='<div style="padding:8px;text-align:center;font-size:0.6rem;color:#999">Right-click terminal → ✏ Edit CFM</div>';
h+='</div>';
// Add to DOM
var div=document.createElement('div');div.innerHTML=h;document.body.appendChild(div.firstElementChild);
}

// Auto-assign default CFM to all terminals that don't have it
function autoAssignAllCfm(){
svU();
var count=0;
IT.forEach(function(it){
  if(it.cat!=='term')return;
  if(it.cfm&&it.cfm>0)return;
  var sizeStr=it.dia?('\u00D8'+it.dia):(it.w+'\u00D7'+it.h);
  var defCfm=getDefaultTerminalCfm(it.tp,sizeStr);
  if(defCfm>0){
    it.cfm=defCfm;
    count++;
  }
});
if(count>0){
  uSch();draw();
  document.getElementById('cMode').textContent='\u2705 Auto-assigned CFM to '+count+' terminals';
} else {
  document.getElementById('cMode').textContent='\u2705 All terminals already have CFM';
}
}

// Default CFM lookup from terminalDB (Air_Terminal_VAV_Selection_V5 data)
var TERMINAL_DEFAULT_CFM={
  sq_diff:{sizes:{'225×225':150,'300×300':220,'375×375':320,'450×450':450,'525×525':600,'600×600':800},def:300},
  rn_diff:{sizes:{'Ø200':120,'Ø250':200,'Ø300':300,'Ø400':450,'Ø500':700},def:250},
  rect_diff:{sizes:{'600×300':280,'900×300':450,'1200×300':650},def:350},
  perf:{sizes:{'300×300':150,'450×450':320,'595×595':550,'600×600':550},def:300},
  swirl:{sizes:{'Ø250':220,'Ø315':350,'Ø400':550,'Ø500':900},def:350},
  slot_1:{def:120},slot_2:{def:320},slot_3:{def:650},slot_4:{def:800},
  slot:{def:450},
  lin_bar:{sizes:{'450×100':180,'600×100':220,'900×100':340,'1200×100':520},def:250},
  lin_bar_150:{sizes:{'450×150':260,'600×150':360,'900×150':530,'1200×150':710},def:350},
  lin_bar_200:{sizes:{'450×200':360,'600×200':520,'900×200':780,'1200×200':1050},def:500},
  dd_grille:{sizes:{'300×100':90,'450×100':140,'600×100':180,'300×150':140,'450×150':220,'600×150':300,'900×150':460,'1200×150':600,'300×200':200,'450×200':300,'600×200':420,'900×200':650,'1200×200':850},def:300},
  dd_ret:{def:400},
  egg:{sizes:{'300×300':220,'450×450':500,'600×600':850},def:400},
  side_blow:{def:300},
  jet:{sizes:{'Ø100':140,'Ø125':280,'Ø160':480,'Ø200':750,'Ø250':1200},def:400},
  drum:{sizes:{'Ø150':160,'Ø200':280,'Ø250':480,'Ø315':750},def:300},
  nozzle_adj:{def:300},
  floor_grille:{def:150}
};

// Get default CFM for a terminal based on type and size
function getDefaultTerminalCfm(termType, sizeStr){
  var tdb=TERMINAL_DEFAULT_CFM[termType];
  if(!tdb)return 0;
  if(tdb.sizes&&sizeStr){
    // Try exact match
    if(tdb.sizes[sizeStr])return tdb.sizes[sizeStr];
    // Try without pipe notation (e.g. '600×600|N400' → '600×600')
    var cleanSize=sizeStr.split('|')[0];
    if(tdb.sizes[cleanSize])return tdb.sizes[cleanSize];
  }
  return tdb.def||0;
}

function autoConnectDamperToDuct(item){
if(!item)return false;
var nearD=fDA(item.x,item.y,60);
if(!nearD)return false;
svU();
// Calculate angle
var ddx=nearD.end.x-nearD.start.x,ddy=nearD.end.y-nearD.start.y;
var dLen=Math.sqrt(ddx*ddx+ddy*ddy);
if(dLen<1)return false;
var ux=ddx/dLen,uy=ddy/dLen;
// Project item onto duct centerline
var apx=item.x-nearD.start.x,apy=item.y-nearD.start.y;
var proj=Math.max(0,Math.min(dLen,apx*ux+apy*uy));
item.x=nearD.start.x+ux*proj;
item.y=nearD.start.y+uy*proj;
item._angle=Math.atan2(ddy,ddx);
// Match duct size — preserve damper depth (w), set h to duct cross-section
var depth=item._depth||item.w||150;
item._depth=depth;
item.w=depth;
item.h=nearD.height||nearD.dia||200;
if(nearD.shape==='Round'){item.h=nearD.dia;item.conn=nearD.dia;}
else if(nearD.shape==='Oval'){item.h=nearD.height||200;item.conn=0;}
else{item.conn=0;}
item._ductWidth=nearD.width||nearD.dia||400;
item._ductHeight=nearD.height||nearD.dia||200;
item._adoptedSize=dSzStr(nearD);
item._parentDuct=nearD.tag;
item.col=COL[nearD.type]||item.col;
item.elev=nearD.elev||item.elev||3000;
item._ductType=nearD.type;
item._ductCFM=nearD.cfm;
if(!item.cfm)item.cfm=nearD.cfm||0;
draw();
return true;
}

// Auto-connect all unconnected dampers to nearest ducts
function autoConnectAllDampers(){
var connected=0,failed=0;
IT.forEach(function(item){
var isDamper=(item.tp&&(item.tp.startsWith('vcd')||item.tp.startsWith('fd')||
item.tp.startsWith('sd')||item.tp.startsWith('bd')||item.tp==='nrv'||
item.tp==='fsd_rect'||item.tp==='fsd_round'));
if(!isDamper)return;
if(item._parentDuct){
// Check if parent duct still exists
var exists=D.some(function(d){return d.tag===item._parentDuct;});
if(exists)return; // Already connected
}
if(autoConnectDamperToDuct(item))connected++;
else failed++;
});
if(connected>0||failed>0){
document.getElementById('cMode').textContent='\uD83C\uDFAF Auto-connected '+connected+' dampers to ducts'+(failed>0?' ('+failed+' failed)':'');
uSt();draw();
}else{
document.getElementById('cMode').textContent='\u2705 All dampers already connected to ducts';
}
}

// Context menu: Snap damper to nearest duct
function ctxSnapDamperToDuct(){
hideCtx();
var item=selIT;
if(!item)return;
if(autoConnectDamperToDuct(item)){
document.getElementById('cMode').textContent='\uD83D\uDD17 '+item.tag+' snapped to duct'+(item._parentDuct?' '+item._parentDuct:'');
uSt();
}else{
document.getElementById('cMode').textContent='\u26A0 No duct found within 40px \u2014 move damper closer';
}
}

// Enhanced valve placement: also store connector Kv/eqLen data from VALVE_DB
function _enrichValveOnPlace(v){
var vd=VALVE_DB[v.vType];
if(!vd)return;
if(vd.Kv)v._Kv=vd.Kv;
if(vd.Cv)v._Cv=vd.Cv;
if(typeof vd.pressLoss==='number')v._pressLoss=vd.pressLoss;
if(vd.eqLen&&v.size&&vd.eqLen[v.size])v._eqLen=vd.eqLen[v.size];
if(vd.connector)v._connectorInfo=vd.connector;
}

function drawDropSymbols(){
if(!PP.length||!PX.length)return;
var snapDist=25; // pixels
PP.forEach(function(pipe){
var pSys=PIPE_SYS[pipe.sys];
if(!pSys||!pSys.isSupply||!pSys.runH)return;
// Check both endpoints
[pipe.start,pipe.end].forEach(function(pt){
PX.forEach(function(fx){
var fxInfo=PLUMB_FIX[fx.fxType];
if(!fxInfo)return;
var dist=Math.sqrt((pt.x-fx.x)*(pt.x-fx.x)+(pt.y-fx.y)*(pt.y-fx.y));
if(dist>snapDist)return;
// Find matching connector
fxInfo.connectors.forEach(function(conn){
if(conn.type!==pipe.sys)return;
var dropMM=pSys.runH-conn.elev;
if(dropMM<=0)return;
// Draw drop symbol at the pipe endpoint near fixture
var dropM=(dropMM/1000).toFixed(2);
cx.save();
// Drop arrow (vertical line with downward arrow)
var ax=pt.x,ay=pt.y;
var arrowLen=18/zm;
var arrowW=5/zm;
// Vertical dashed line
cx.strokeStyle=pSys.col;cx.lineWidth=1.2/zm;
cx.setLineDash([3/zm,2/zm]);
cx.beginPath();cx.moveTo(ax,ay-arrowLen*0.3);cx.lineTo(ax,ay+arrowLen);cx.stroke();
cx.setLineDash([]);
// Downward arrowhead
cx.fillStyle=pSys.col;
cx.beginPath();
cx.moveTo(ax,ay+arrowLen+2/zm);
cx.lineTo(ax-arrowW,ay+arrowLen-3/zm);
cx.lineTo(ax+arrowW,ay+arrowLen-3/zm);
cx.closePath();cx.fill();
// "D" circle indicator
cx.fillStyle='#fff';cx.strokeStyle=pSys.col;cx.lineWidth=1.2/zm;
cx.beginPath();cx.arc(ax,ay-arrowLen*0.5,6/zm,0,Math.PI*2);cx.fill();cx.stroke();
cx.fillStyle=pSys.col;cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';
cx.textAlign='center';cx.textBaseline='middle';
cx.fillText('D',ax,ay-arrowLen*0.5);
// Drop height label
cx.fillStyle='#fff';
var lbl=pipe.sys+' ↓'+dropM+'m';
var tw=cx.measureText(lbl).width+4/zm;
cx.fillRect(ax-tw/2,ay+arrowLen+3/zm,tw,8/zm);
cx.fillStyle=pSys.col;cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';
cx.textAlign='center';cx.textBaseline='top';
cx.fillText(lbl,ax,ay+arrowLen+3.5/zm);
// Elevation labels  
cx.font=Math.max(3,(ductSubLabelSize-1)/zm)+'px JetBrains Mono';cx.fillStyle='#666';
cx.fillText('Run:'+pSys.runH+'mm',ax,ay+arrowLen+12/zm);
cx.fillText('Fix:'+conn.elev+'mm',ax,ay+arrowLen+16/zm);
cx.restore();
});
});
});
});
}

// Draw Grease Trap
function drawGreaseTrap(it){
var gt=GREASE_TRAP[it.gtType];if(!gt)return;
cx.save();cx.translate(it.x,it.y);if(it._angle)cx.rotate(it._angle);
var w=mm2px(gt.w)/2,h=mm2px(gt.d)/2;
cx.fillStyle='rgba(255,243,224,0.8)';cx.strokeStyle='#E65100';cx.lineWidth=1.5/zm;
cx.fillRect(-w,-h,w*2,h*2);cx.strokeRect(-w,-h,w*2,h*2);
cx.setLineDash([3/zm,2/zm]);cx.strokeStyle='#BF360C';cx.lineWidth=lwMed();
cx.beginPath();cx.moveTo(-w/3,-h);cx.lineTo(-w/3,h*0.6);cx.stroke();
cx.beginPath();cx.moveTo(w/3,-h*0.6);cx.lineTo(w/3,h);cx.stroke();cx.setLineDash([]);
cx.fillStyle='#4E342E';cx.beginPath();cx.arc(-w,0,3/zm,0,Math.PI*2);cx.fill();
cx.fillStyle='#00695C';cx.beginPath();cx.arc(w,0,3/zm,0,Math.PI*2);cx.fill();
cx.font='bold '+fsPx(6)+'px Outfit';cx.fillStyle='#E65100';cx.textAlign='center';
cx.fillText(gt.nm,0,h+8/zm);cx.fillText(it.tag,0,h+15/zm);
cx.restore();
}

// Draw Lifting Station
function drawLiftStation(it){
var ls=LIFT_STATION[it.lsType];if(!ls)return;
cx.save();cx.translate(it.x,it.y);if(it._angle)cx.rotate(it._angle);
var w=30/zm,h=25/zm;
cx.fillStyle='rgba(227,242,253,0.8)';cx.strokeStyle='#0D47A1';cx.lineWidth=1.8/zm;
cx.fillRect(-w,-h,w*2,h*2);cx.strokeRect(-w,-h,w*2,h*2);
var total=ls.wk+ls.sb,pR=8/zm;
for(var i=0;i<total;i++){
var px=-w*0.5+(i/(Math.max(total-1,1)))*w,isSB=i>=ls.wk;
cx.fillStyle=isSB?'rgba(255,152,0,0.3)':'rgba(76,175,80,0.3)';
cx.strokeStyle=isSB?'#FF6F00':'#2E7D32';cx.lineWidth=1/zm;
cx.beginPath();cx.arc(px,0,pR,0,Math.PI*2);cx.fill();cx.stroke();
cx.beginPath();cx.moveTo(px,pR*0.5);cx.lineTo(px,-pR*0.5);cx.stroke();
cx.beginPath();cx.moveTo(px-pR*0.3,-pR*0.1);cx.lineTo(px,-pR*0.5);cx.lineTo(px+pR*0.3,-pR*0.1);cx.stroke();
cx.font=Math.max(3,(ductSubLabelSize-1)/zm)+'px Outfit';cx.fillStyle=isSB?'#FF6F00':'#2E7D32';cx.textAlign='center';
cx.fillText(isSB?'SB':'W',px,pR+4/zm);
}
cx.fillStyle='#4E342E';cx.beginPath();cx.arc(-w,0,3/zm,0,Math.PI*2);cx.fill();
cx.fillStyle='#1565C0';cx.beginPath();cx.arc(w,-h*0.5,3/zm,0,Math.PI*2);cx.fill();
cx.font='bold '+(ductSubLabelSize/zm)+'px Outfit';cx.fillStyle='#0D47A1';cx.textAlign='center';
cx.fillText(ls.nm,0,h+7/zm);
cx.fillText(ls.wk+'W+'+ls.sb+'SB | '+ls.hp+'HP',0,h+13/zm);
cx.fillText(it.tag,0,h+19/zm);
cx.restore();
}

// Equipment arrays
// EQ moved to top

// Tech Calculator
function showPipeTechCalc(){
var totalFU=calcTotalFU();
var estFlow=totalFU>0?0.12*Math.pow(totalFU,0.58):0;
var h='<h3>\uD83D\uDD2C Plumbing Technical Calculator</h3>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0">';
h+='<div style="background:#e8f5e9;padding:10px;border-radius:8px"><h4 style="color:#2E7D32">Fixture Units</h4>';
h+='<div style="font-size:1.5rem;font-weight:700">'+totalFU+' FU</div>';
h+='<div style="font-size:0.65rem;margin-top:4px">';
PX.forEach(function(fx){var f=FIX_FU[fx.fxType];if(f)h+=fx.tag+': '+f.fu+' FU<br>';});
h+='</div></div>';
h+='<div style="background:#e3f2fd;padding:10px;border-radius:8px"><h4 style="color:#1565C0">Est. Peak Flow</h4>';
h+='<div style="font-size:1.5rem;font-weight:700">'+estFlow.toFixed(2)+' L/s</div>';
h+='<div style="font-size:0.65rem">Hunter\'s Curve method</div></div></div>';
// Head loss calc
h+='<h4 style="margin:8px 0">Pipe Head Loss</h4>';
h+='<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;font-size:0.72rem">';
h+='<div><label>Material</label><select id="tcMat" onchange="tcUpSz()" style="width:100%;padding:3px">';
Object.keys(PIPE_TECH).forEach(function(k){h+='<option value="'+k+'">'+k+'</option>';});
h+='</select></div>';
h+='<div><label>Size(mm)</label><select id="tcSz" style="width:100%;padding:3px"></select></div>';
h+='<div><label>Flow(L/s)</label><input id="tcFl" type="number" value="'+estFlow.toFixed(2)+'" step="0.01" style="width:100%;padding:3px"></div>';
h+='<div><label>Length(m)</label><input id="tcLn" type="number" value="10" style="width:100%;padding:3px"></div></div>';
h+='<button onclick="tcRun()" style="margin:6px 0;padding:5px 14px;background:#6A1B9A;color:#fff;border:none;border-radius:4px;font-weight:700;cursor:pointer">Calculate</button>';
h+='<div id="tcRes" style="font-size:0.72rem"></div>';
// Pump head
h+='<h4 style="margin:8px 0">Pump Head</h4>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;font-size:0.72rem">';
h+='<div><label>Static(m)</label><input id="tcSH" type="number" value="10" step="0.5" style="width:100%;padding:3px"></div>';
h+='<div><label>Pipe Length(m)</label><input id="tcTL" type="number" value="50" style="width:100%;padding:3px"></div>';
h+='<div><label>\u00A0</label><button onclick="tcPmp()" style="width:100%;padding:3px;background:#E65100;color:#fff;border:none;border-radius:4px;font-weight:700;cursor:pointer">Calc</button></div></div>';
h+='<div id="tcPmpRes" style="font-size:0.72rem"></div>';
showInfoModal('Technical Calculator',h);
setTimeout(tcUpSz,100);
}

function tcUpSz(){
var m=document.getElementById('tcMat');if(!m)return;
var t=PIPE_TECH[m.value];var sel=document.getElementById('tcSz');if(!sel||!t)return;
sel.innerHTML='';Object.keys(t.sizes).forEach(function(sz){sel.innerHTML+='<option value="'+sz+'">'+sz+'</option>';});
}

function tcRun(){
var mat=document.getElementById('tcMat').value;
var sz=parseInt(document.getElementById('tcSz').value);
var fl=parseFloat(document.getElementById('tcFl').value)||0;
var ln=parseFloat(document.getElementById('tcLn').value)||10;
var r=calcHL(mat,sz,fl,ln);
var res=document.getElementById('tcRes');if(!res)return;
var vc=r.vOk?'#2E7D32':'#c62828';
res.innerHTML='<div style="background:#f3e5f5;padding:8px;border-radius:6px;margin-top:6px">'+
'<strong>Results for '+mat+' \u00D8'+sz+'mm</strong><br>'+
'Velocity: <strong style="color:'+vc+'">'+r.v.toFixed(2)+' m/s</strong> (max: '+r.maxV+' m/s) '+(r.vOk?'\u2705':'\u274C')+'<br>'+
'Friction: <strong>'+r.f.toFixed(4)+' m/m</strong><br>'+
'Head Loss: <strong>'+r.hl.toFixed(3)+' m</strong> over '+ln+'m<br>'+
'Internal ID: '+r.id+'mm | Area: '+r.a+' mm\u00B2</div>';
}

function tcPmp(){
var mat=document.getElementById('tcMat').value;
var sz=parseInt(document.getElementById('tcSz').value);
var fl=parseFloat(document.getElementById('tcFl').value)||0;
var sh=parseFloat(document.getElementById('tcSH').value)||10;
var tl=parseFloat(document.getElementById('tcTL').value)||50;
var r=calcPumpHead(sh,mat,sz,fl,tl);
var res=document.getElementById('tcPmpRes');if(!res)return;
res.innerHTML='<div style="background:#fff3e0;padding:8px;border-radius:6px;margin-top:6px">'+
'<strong>Pump Head Calculation</strong><br>'+
'Static Head: <strong>'+r.sh.toFixed(1)+' m</strong><br>'+
'Friction Head: <strong>'+r.fh.toFixed(2)+' m</strong><br>'+
'Fitting Losses (30%): <strong>'+r.fitH.toFixed(2)+' m</strong><br>'+
'<strong style="font-size:1rem;color:#E65100">Total Head: '+r.total.toFixed(2)+' m</strong></div>';
}

// ═══════════════════════════════════════════════════════════════
// ═══ ALIGNMENT GUIDE LINES (Revit-style) ═══════════════════
// ═══════════════════════════════════════════════════════════════
var alignGuides={active:true,threshold:6,lines:[]};

function findAlignmentGuides(px,py,excludeId){
var guides=[];
if(!alignGuides.active)return guides;
var thr=alignGuides.threshold/zm;
var refPts=[];
D.forEach(function(d){if(d.id===excludeId)return;
refPts.push({x:d.start.x,y:d.start.y,src:'duct',tag:d.tag});
refPts.push({x:d.end.x,y:d.end.y,src:'duct',tag:d.tag});
refPts.push({x:(d.start.x+d.end.x)/2,y:(d.start.y+d.end.y)/2,src:'duct-mid',tag:d.tag});
});
IT.forEach(function(it){if(it.id===excludeId)return;refPts.push({x:it.x,y:it.y,src:'item',tag:it.tag});});
PX.forEach(function(fx){if(fx.id===excludeId)return;refPts.push({x:fx.x,y:fx.y,src:'fixture',tag:fx.tag});});
PV.forEach(function(v){if(v.id===excludeId)return;refPts.push({x:v.x,y:v.y,src:'valve',tag:v.tag});});
PP.forEach(function(p){if(p.id===excludeId)return;
refPts.push({x:p.start.x,y:p.start.y,src:'pipe',tag:p.tag});
refPts.push({x:p.end.x,y:p.end.y,src:'pipe',tag:p.tag});});

var xSnapped=null,ySnapped=null;
refPts.forEach(function(rp){
if(Math.abs(px-rp.x)<thr&&!xSnapped){
xSnapped={x:rp.x,src:rp.src,tag:rp.tag,refY:rp.y};
guides.push({axis:'x',pos:rp.x,refPt:rp,type:'align-x'});
}
if(Math.abs(py-rp.y)<thr&&!ySnapped){
ySnapped={y:rp.y,src:rp.src,tag:rp.tag,refX:rp.x};
guides.push({axis:'y',pos:rp.y,refPt:rp,type:'align-y'});
}
});
return {guides:guides,snapX:xSnapped?xSnapped.x:null,snapY:ySnapped?ySnapped.y:null};
}

function drawAlignmentGuides(mouseX,mouseY,excludeId){
var result=findAlignmentGuides(mouseX,mouseY,excludeId);
if(result.guides.length===0)return result;
cx.save();
result.guides.forEach(function(g){
if(g.axis==='x'){
cx.strokeStyle='rgba(33,150,243,0.5)';cx.lineWidth=lwMed();cx.setLineDash([4/zm,3/zm]);
cx.beginPath();cx.moveTo(g.pos,Math.min(mouseY,g.refPt.y)-50/zm);
cx.lineTo(g.pos,Math.max(mouseY,g.refPt.y)+50/zm);cx.stroke();
cx.fillStyle='rgba(33,150,243,0.7)';cx.beginPath();
cx.moveTo(g.refPt.x,g.refPt.y-4/zm);cx.lineTo(g.refPt.x+4/zm,g.refPt.y);
cx.lineTo(g.refPt.x,g.refPt.y+4/zm);cx.lineTo(g.refPt.x-4/zm,g.refPt.y);cx.closePath();cx.fill();
var dist=Math.abs(mouseY-g.refPt.y)/ppm*1000;
if(dist>10){cx.font=fsPx(7)+'px "JetBrains Mono"';cx.fillStyle='rgba(33,150,243,0.9)';cx.textAlign='left';
cx.fillText(Math.round(dist)+'mm',g.pos+6/zm,(mouseY+g.refPt.y)/2);}
}
if(g.axis==='y'){
cx.strokeStyle='rgba(76,175,80,0.5)';cx.lineWidth=lwMed();cx.setLineDash([4/zm,3/zm]);
cx.beginPath();cx.moveTo(Math.min(mouseX,g.refPt.x)-50/zm,g.pos);
cx.lineTo(Math.max(mouseX,g.refPt.x)+50/zm,g.pos);cx.stroke();
cx.fillStyle='rgba(76,175,80,0.7)';cx.beginPath();
cx.moveTo(g.refPt.x,g.refPt.y-4/zm);cx.lineTo(g.refPt.x+4/zm,g.refPt.y);
cx.lineTo(g.refPt.x,g.refPt.y+4/zm);cx.lineTo(g.refPt.x-4/zm,g.refPt.y);cx.closePath();cx.fill();
var dist2=Math.abs(mouseX-g.refPt.x)/ppm*1000;
if(dist2>10){cx.font=fsPx(7)+'px "JetBrains Mono"';cx.fillStyle='rgba(76,175,80,0.9)';cx.textAlign='center';
cx.fillText(Math.round(dist2)+'mm',(mouseX+g.refPt.x)/2,g.pos-6/zm);}
}
});
cx.setLineDash([]);cx.restore();
return result;
}

// ═══ ARRAY COPY — Equal Spacing Multi-Copy ═══
function ctxArrayCopy(){
hideCtx();
var srcEl=selEl||selIT||selPX||selPV||selPP||selTx;
if(!srcEl){alert('Select an element first, then right-click → Array Copy');return;}
var srcType='unknown',srcName='Element',srcX=0,srcY=0;
if(selPX){srcType='fixture';srcName=PLUMB_FIX[selPX.fxType]?PLUMB_FIX[selPX.fxType].name:selPX.fxType;srcX=selPX.x;srcY=selPX.y;}
else if(selIT){srcType='item';srcName=ITEM_DEFS[selIT.tp]?ITEM_DEFS[selIT.tp].nm:selIT.tp;srcX=selIT.x;srcY=selIT.y;}
else if(selPV){srcType='valve';srcName=VALVE_DB&&VALVE_DB[selPV.vType]?VALVE_DB[selPV.vType].name:selPV.vType;srcX=selPV.x;srcY=selPV.y;}
else if(selEl){srcType='duct';srcName=selEl.type+' duct';srcX=(selEl.start.x+selEl.end.x)/2;srcY=(selEl.start.y+selEl.end.y)/2;}
else if(selTx){srcType='text';srcName='Text';srcX=selTx.x;srcY=selTx.y;}
else if(selPP){srcType='pipe';srcName=selPP.sys+' pipe';srcX=(selPP.start.x+selPP.end.x)/2;srcY=(selPP.start.y+selPP.end.y)/2;}

var pop=document.createElement('div');pop.id='arrayCopyPopup';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.35);z-index:10001;padding:0;max-width:480px;width:95%;';
pop.innerHTML=
'<div style="background:linear-gradient(135deg,#1565C0,#0D47A1);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center;">'+
'<span style="font-weight:700;font-size:0.9rem;">📐 Array Copy — Equal Spacing</span>'+
'<button onclick="document.getElementById(\'arrayCopyPopup\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700;">✕</button></div>'+
'<div style="padding:16px;">'+
'<div style="background:#E3F2FD;border-radius:6px;padding:8px;margin-bottom:12px;font-size:0.7rem;"><strong>Source:</strong> '+srcName+'</div>'+
'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">'+
'<div><label style="font-size:0.7rem;font-weight:600;color:#1565C0;display:block;margin-bottom:3px;">Number of Copies</label>'+
'<input id="arrCount" type="number" value="5" min="1" max="100" style="width:100%;padding:6px;border:2px solid #1565C0;border-radius:5px;font-size:0.85rem;font-weight:700;" oninput="updateArrPreview()"></div>'+
'<div><label style="font-size:0.7rem;font-weight:600;color:#E65100;display:block;margin-bottom:3px;">Spacing (mm)</label>'+
'<input id="arrSpacing" type="number" value="3000" min="100" max="50000" step="100" style="width:100%;padding:6px;border:2px solid #E65100;border-radius:5px;font-size:0.85rem;font-weight:700;" oninput="updateArrPreview()"></div></div>'+
'<div style="margin-bottom:12px;"><label style="font-size:0.7rem;font-weight:600;color:#1565C0;display:block;margin-bottom:6px;">Direction</label>'+
'<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">'+
'<button onclick="setArrDir(\'right\')" id="arrDirR" class="arrDirBtn" style="padding:8px;border:2px solid #1565C0;border-radius:5px;background:#E3F2FD;cursor:pointer;font-size:0.75rem;font-weight:600;">→ Right</button>'+
'<button onclick="setArrDir(\'left\')" id="arrDirL" class="arrDirBtn" style="padding:8px;border:2px solid #ccc;border-radius:5px;background:#fff;cursor:pointer;font-size:0.75rem;">← Left</button>'+
'<button onclick="setArrDir(\'up\')" id="arrDirU" class="arrDirBtn" style="padding:8px;border:2px solid #ccc;border-radius:5px;background:#fff;cursor:pointer;font-size:0.75rem;">↑ Up</button>'+
'<button onclick="setArrDir(\'down\')" id="arrDirD" class="arrDirBtn" style="padding:8px;border:2px solid #ccc;border-radius:5px;background:#fff;cursor:pointer;font-size:0.75rem;">↓ Down</button></div>'+
'<div style="margin-top:6px;"><button onclick="setArrDir(\'custom\')" id="arrDirC" class="arrDirBtn" style="padding:6px 12px;border:2px solid #ccc;border-radius:5px;background:#fff;cursor:pointer;font-size:0.7rem;">↗ Custom Angle</button>'+
'<span id="arrAngleBox" style="display:none;margin-left:6px;"><input id="arrAngle" type="number" value="45" min="0" max="360" step="5" style="width:70px;padding:4px;border:2px solid #6A1B9A;border-radius:4px;font-size:0.75rem;">°</span></div></div>'+
'<div id="arrPreview" style="background:#F5F5F5;border-radius:6px;padding:8px;margin-bottom:12px;font-size:0.7rem;font-family:JetBrains Mono,monospace;"></div>'+
'<div style="display:flex;gap:8px;justify-content:flex-end;">'+
'<button onclick="document.getElementById(\'arrayCopyPopup\').remove()" style="padding:8px 16px;background:#f5f5f5;border:1px solid #ccc;border-radius:5px;cursor:pointer;font-size:0.75rem;">Cancel</button>'+
'<button onclick="previewArrayCopy()" style="padding:8px 16px;background:#E3F2FD;color:#1565C0;border:2px solid #1565C0;border-radius:5px;cursor:pointer;font-weight:600;font-size:0.75rem;">👁 Preview</button>'+
'<button onclick="executeArrayCopy()" style="padding:8px 16px;background:#1565C0;color:#fff;border:none;border-radius:5px;cursor:pointer;font-weight:700;font-size:0.75rem;">✓ Create Copies</button></div></div>';
document.body.appendChild(pop);
window._arrayCopySrc={type:srcType,x:srcX,y:srcY};window._arrayCopyDir='right';updateArrPreview();
}
function setArrDir(dir){window._arrayCopyDir=dir;
document.querySelectorAll('.arrDirBtn').forEach(function(b){b.style.borderColor='#ccc';b.style.background='#fff';b.style.fontWeight='400';});
var btnMap={right:'arrDirR',left:'arrDirL',up:'arrDirU',down:'arrDirD',custom:'arrDirC'};
var btn=document.getElementById(btnMap[dir]);if(btn){btn.style.borderColor='#1565C0';btn.style.background='#E3F2FD';btn.style.fontWeight='600';}
document.getElementById('arrAngleBox').style.display=dir==='custom'?'inline':'none';updateArrPreview();}
function updateArrPreview(){
var count=parseInt(document.getElementById('arrCount')?.value)||1;
var spacing=parseInt(document.getElementById('arrSpacing')?.value)||3000;
var dir=window._arrayCopyDir||'right';
var el=document.getElementById('arrPreview');if(!el)return;
el.innerHTML='<strong>'+count+'</strong> copies × <strong>'+spacing+'mm</strong> = <strong>'+(spacing*count/1000).toFixed(1)+'m</strong> span → '+dir;}
function previewArrayCopy(){
if(!window._arrayCopySrc)return;
var count=parseInt(document.getElementById('arrCount').value)||1;
var spacing=parseInt(document.getElementById('arrSpacing').value)||3000;
var dir=window._arrayCopyDir||'right';
var angle=dir==='custom'?(parseInt(document.getElementById('arrAngle').value)||0):(dir==='right'?0:dir==='left'?180:dir==='up'?90:270);
var spacingPx=spacing/1000*ppm;var rad=angle*Math.PI/180;
var sx=window._arrayCopySrc.x,sy=window._arrayCopySrc.y;
var pop=document.getElementById('arrayCopyPopup');if(pop)pop.style.opacity='0.3';
draw();cx.save();cx.translate(panX,panY);cx.scale(zm,zm);
for(var i=1;i<=count;i++){
var nx=sx+i*spacingPx*Math.cos(rad),ny=sy-i*spacingPx*Math.sin(rad);
cx.fillStyle='rgba(21,101,192,0.15)';cx.strokeStyle='rgba(21,101,192,0.6)';cx.lineWidth=1.5/zm;
cx.beginPath();cx.arc(nx,ny,8/zm,0,Math.PI*2);cx.fill();cx.stroke();
cx.fillStyle='#1565C0';cx.font='bold '+fsPx(8)+'px Outfit';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('#'+i,nx,ny);
if(i===1){cx.strokeStyle='rgba(21,101,192,0.4)';cx.lineWidth=1/zm;cx.setLineDash([3/zm,2/zm]);
cx.beginPath();cx.moveTo(sx,sy);cx.lineTo(nx,ny);cx.stroke();cx.setLineDash([]);
cx.font=fsPx(6)+'px "JetBrains Mono"';cx.fillStyle='rgba(21,101,192,0.8)';
cx.fillText(spacing+'mm',(sx+nx)/2,(sy+ny)/2-8/zm);}}
cx.restore();setTimeout(function(){if(pop)pop.style.opacity='1';},2500);}
function executeArrayCopy(){
if(!window._arrayCopySrc)return;
var count=parseInt(document.getElementById('arrCount').value)||1;
var spacing=parseInt(document.getElementById('arrSpacing').value)||3000;
var dir=window._arrayCopyDir||'right';
var angle=dir==='custom'?(parseInt(document.getElementById('arrAngle').value)||0):(dir==='right'?0:dir==='left'?180:dir==='up'?90:270);
var spacingPx=spacing/1000*ppm;var rad=angle*Math.PI/180;
var sx=window._arrayCopySrc.x,sy=window._arrayCopySrc.y;
svU();var created=0;
for(var i=1;i<=count;i++){
var nx=sx+i*spacingPx*Math.cos(rad),ny=sy-i*spacingPx*Math.sin(rad);
var dx=nx-sx,dy=ny-sy;
if(selPX){var nfx=JSON.parse(JSON.stringify(selPX));nfx.id=Date.now()+i;nfx.x=nx;nfx.y=ny;
nfx.tag=nfx.fxType+'-'+String(pipeFixCounter++).padStart(2,'0');PX.push(nfx);created++;}
else if(selIT){var nit=JSON.parse(JSON.stringify(selIT));nit.id=Date.now()+i;nit.x=nx;nit.y=ny;
nit.tag=(ITEM_DEFS[nit.tp]?ITEM_DEFS[nit.tp].px:'IT')+'-'+String(iCtr++).padStart(2,'0');IT.push(nit);created++;}
else if(selPV){var nv=JSON.parse(JSON.stringify(selPV));nv.id=Date.now()+i;nv.x=nx;nv.y=ny;
nv.tag=(VALVE_DB&&VALVE_DB[nv.vType]?VALVE_DB[nv.vType].abbr:'VLV')+'-'+String(valveCounter++).padStart(2,'0');PV.push(nv);created++;}
else if(selEl){var nd=JSON.parse(JSON.stringify(selEl));nd.id=Date.now()+i;
nd.start={x:selEl.start.x+dx,y:selEl.start.y+dy};nd.end={x:selEl.end.x+dx,y:selEl.end.y+dy};
nd.tag=gTag(nd.type);rcD(nd);D.push(nd);created++;}
else if(selPP){var np=JSON.parse(JSON.stringify(selPP));np.id=Date.now()+i;
np.start={x:selPP.start.x+dx,y:selPP.start.y+dy};np.end={x:selPP.end.x+dx,y:selPP.end.y+dy};
np.tag=gPTag(np.sys);PP.push(np);created++;}
else if(selTx){var nt=JSON.parse(JSON.stringify(selTx));nt.id=Date.now()+i;nt.x=nx;nt.y=ny;
nt.tag='TXT-'+String(txCtr++).padStart(2,'0');TX.push(nt);created++;}}
document.getElementById('arrayCopyPopup').remove();window._arrayCopySrc=null;
uSt();uSch();draw();
document.getElementById('cMode').textContent='✅ Array: '+created+' copies @ '+spacing+'mm '+dir;}

// ═══════════════════════════════════════════════════════════════
// ═══ AUTO-SPRINKLER PLACEMENT IN AREA ═══════════════════════
// ═══════════════════════════════════════════════════════════════
function ctxAutoSprinklerArea(){
hideCtx();
if(!ctxTarget||!ctxTarget.area)return;
var area=ctxTarget.area;
if(area.type!=='rect'&&area.type!=='poly')return;

var hz=FIRE_HAZARD[currentFireHazard];
if(!hz){alert('No hazard classification set. Select hazard from Fire toolbar first.');return;}

// Compute area bounds
var pts=area.pts;
var minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
pts.forEach(function(pt){
if(pt.x<minX)minX=pt.x;if(pt.x>maxX)maxX=pt.x;
if(pt.y<minY)minY=pt.y;if(pt.y>maxY)maxY=pt.y;
});
var areaM2=area.m2||(calcPolyArea(pts)/(ppm*ppm));
var areaName=area.name||'Area';

// Build popup
var pop=document.createElement('div');pop.id='autoSpkPopup';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.35);z-index:10001;padding:0;max-width:560px;width:95%;max-height:90vh;overflow-y:auto;';

// Sprinkler type options
var spkTypes=[
{key:'SPK_SSP',db:'SSP',name:'Standard Pendent (SSP)'},
{key:'SPK_SSU',db:'SSU',name:'Standard Upright (SSU)'},
{key:'SPK_QRP',db:'QRP',name:'Quick Response Pendent (QRP)'},
{key:'SPK_CP',db:'CP',name:'Concealed Pendent (CP)'},
{key:'SPK_ECP',db:'ECP',name:'Extended Coverage (ECP)'}
];
var spkOpts=spkTypes.map(function(t){
var db=SPRINKLER_DB[t.db];
var cov=db?db.coverage[currentFireHazard]:12.1;
return '<option value="'+t.key+'" data-db="'+t.db+'" data-cov="'+cov+'">'+t.name+' — '+cov+' m²/spk</option>';
}).join('');

// Pattern options
var patOpts='<option value="grid">Grid (Rows & Columns)</option>'+
'<option value="staggered">Staggered (Offset Rows)</option>'+
'<option value="diamond">Diamond Pattern</option>';

// Calculate defaults
var defSpkDB=SPRINKLER_DB['SSP'];
var defCoverage=defSpkDB?defSpkDB.coverage[currentFireHazard]:12.1;
var defSpacing=Math.min(hz.maxSpacing,Math.sqrt(defCoverage)*1.0);
var defMinQty=Math.ceil(areaM2/defCoverage);

pop.innerHTML=
'<div style="background:linear-gradient(135deg,#D50000,#B71C1C);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;">'+
'<div style="display:flex;justify-content:space-between;align-items:center;">'+
'<span style="font-weight:700;font-size:0.9rem;">🔥 Auto-Place Sprinklers — '+areaName+'</span>'+
'<button onclick="document.getElementById(\'autoSpkPopup\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700;">✕</button></div></div>'+
'<div style="padding:16px;">'+

// Area & Hazard Info
'<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:6px;margin-bottom:14px;">'+
'<div style="background:#FFEBEE;border-radius:6px;padding:6px;text-align:center;font-size:0.65rem;"><div style="color:#999;font-size:0.55rem;">Area</div><div style="font-weight:700;color:#D50000;">'+areaM2.toFixed(1)+' m²</div></div>'+
'<div style="background:#FFEBEE;border-radius:6px;padding:6px;text-align:center;font-size:0.65rem;"><div style="color:#999;font-size:0.55rem;">Hazard</div><div style="font-weight:700;color:#D50000;">'+hz.name+'</div></div>'+
'<div style="background:#FFEBEE;border-radius:6px;padding:6px;text-align:center;font-size:0.65rem;"><div style="color:#999;font-size:0.55rem;">Max Coverage</div><div style="font-weight:700;color:#D50000;">'+hz.maxArea+' m²/spk</div></div>'+
'<div style="background:#FFEBEE;border-radius:6px;padding:6px;text-align:center;font-size:0.65rem;"><div style="color:#999;font-size:0.55rem;">Spacing</div><div style="font-weight:700;color:#D50000;">'+hz.minSpacing+'-'+hz.maxSpacing+'m</div></div></div>'+

// Sprinkler Type
'<div style="font-weight:700;font-size:0.75rem;color:#D50000;margin-bottom:6px;border-bottom:2px solid #FFCDD2;padding-bottom:3px;">🔥 Sprinkler Configuration</div>'+
'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;">'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#666;display:block;margin-bottom:3px;">Sprinkler Type</label>'+
'<select id="aspType" onchange="updateAutoSpkCalc()" style="width:100%;padding:5px;border:2px solid #D50000;border-radius:5px;font-size:0.72rem;">'+spkOpts+'</select></div>'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#666;display:block;margin-bottom:3px;">Pattern</label>'+
'<select id="aspPattern" onchange="updateAutoSpkCalc()" style="width:100%;padding:5px;border:2px solid #E65100;border-radius:5px;font-size:0.72rem;">'+patOpts+'</select></div></div>'+

// Spacing controls
'<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px;margin-bottom:12px;">'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#1565C0;display:block;margin-bottom:3px;">X Spacing (m)</label>'+
'<input id="aspSpaceX" type="number" value="'+defSpacing.toFixed(1)+'" min="1" max="'+hz.maxSpacing+'" step="0.1" onchange="updateAutoSpkCalc()" style="width:100%;padding:5px;border:2px solid #1565C0;border-radius:5px;font-size:0.75rem;font-weight:700;"></div>'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#1565C0;display:block;margin-bottom:3px;">Y Spacing (m)</label>'+
'<input id="aspSpaceY" type="number" value="'+defSpacing.toFixed(1)+'" min="1" max="'+hz.maxSpacing+'" step="0.1" onchange="updateAutoSpkCalc()" style="width:100%;padding:5px;border:2px solid #1565C0;border-radius:5px;font-size:0.75rem;font-weight:700;"></div>'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#2E7D32;display:block;margin-bottom:3px;">Edge Offset (m)</label>'+
'<input id="aspOffset" type="number" value="'+(defSpacing/2).toFixed(1)+'" min="0.3" max="3.0" step="0.1" onchange="updateAutoSpkCalc()" style="width:100%;padding:5px;border:2px solid #2E7D32;border-radius:5px;font-size:0.75rem;"></div>'+
'<div><label style="font-size:0.65rem;font-weight:600;color:#795548;display:block;margin-bottom:3px;">Elevation (mm)</label>'+
'<input id="aspElev" type="number" value="2700" min="1500" max="12000" step="100" style="width:100%;padding:5px;border:2px solid #795548;border-radius:5px;font-size:0.75rem;"></div></div>'+

// Calculation result
'<div id="aspCalcResult" style="background:#F5F5F5;border-radius:6px;padding:10px;margin-bottom:12px;font-size:0.7rem;"></div>'+

// Compliance check
'<div id="aspCompliance" style="border-radius:6px;padding:8px;margin-bottom:12px;font-size:0.65rem;"></div>'+

// Buttons
'<div style="display:flex;gap:8px;justify-content:flex-end;">'+
'<button onclick="document.getElementById(\'autoSpkPopup\').remove()" style="padding:8px 16px;background:#f5f5f5;border:1px solid #ccc;border-radius:5px;cursor:pointer;font-size:0.75rem;">Cancel</button>'+
'<button onclick="previewAutoSpkPlacement()" style="padding:8px 16px;background:#FFEBEE;color:#D50000;border:2px solid #D50000;border-radius:5px;cursor:pointer;font-weight:600;font-size:0.75rem;">👁 Preview</button>'+
'<button onclick="executeAutoSpkPlacement()" style="padding:8px 16px;background:#D50000;color:#fff;border:none;border-radius:5px;cursor:pointer;font-weight:700;font-size:0.75rem;">✓ Place Sprinklers</button></div></div>';
document.body.appendChild(pop);

// Store area reference
window._autoSpkArea={area:area,pts:pts,minX:minX,maxX:maxX,minY:minY,maxY:maxY,m2:areaM2};
updateAutoSpkCalc();
}

function updateAutoSpkCalc(){
if(!window._autoSpkArea)return;
var aa=window._autoSpkArea;
var spaceX=parseFloat(document.getElementById('aspSpaceX').value)||3.0;
var spaceY=parseFloat(document.getElementById('aspSpaceY').value)||3.0;
var offset=parseFloat(document.getElementById('aspOffset').value)||1.5;
var pattern=document.getElementById('aspPattern').value;
var spkSel=document.getElementById('aspType');
var dbKey=spkSel.options[spkSel.selectedIndex].getAttribute('data-db');
var covPerSpk=parseFloat(spkSel.options[spkSel.selectedIndex].getAttribute('data-cov'))||12.1;

var hz=FIRE_HAZARD[currentFireHazard];

// Generate positions
var positions=generateSpkPositions(aa,spaceX,spaceY,offset,pattern);

// Coverage per unit
var actualCovPerSpk=positions.length>0?(aa.m2/positions.length):0;

// Compliance checks
var warnings=[];var ok=true;
if(positions.length===0){warnings.push('❌ No sprinklers fit in this area');ok=false;}
if(actualCovPerSpk>hz.maxArea){warnings.push('❌ Coverage '+actualCovPerSpk.toFixed(1)+' m² > Max '+hz.maxArea+' m² — Add more sprinklers');ok=false;}
if(spaceX>hz.maxSpacing){warnings.push('⚠ X spacing '+spaceX+'m > Max '+hz.maxSpacing+'m');ok=false;}
if(spaceY>hz.maxSpacing){warnings.push('⚠ Y spacing '+spaceY+'m > Max '+hz.maxSpacing+'m');ok=false;}
if(spaceX<hz.minSpacing){warnings.push('⚠ X spacing '+spaceX+'m < Min '+hz.minSpacing+'m');}
if(spaceY<hz.minSpacing){warnings.push('⚠ Y spacing '+spaceY+'m < Min '+hz.minSpacing+'m');}
var minNeeded=Math.ceil(aa.m2/covPerSpk);
if(positions.length<minNeeded){warnings.push('⚠ '+positions.length+' sprinklers < Minimum '+minNeeded+' needed for '+covPerSpk+' m²/spk');}
if(actualCovPerSpk<=hz.maxArea&&positions.length>=minNeeded){warnings.push('✅ IS:15105 / NFPA 13 COMPLIANT');}

var el=document.getElementById('aspCalcResult');
el.innerHTML='<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;text-align:center;">'+
'<div style="background:#E3F2FD;border-radius:4px;padding:4px;"><div style="color:#999;font-size:0.55rem;">Sprinklers</div><div style="font-weight:700;color:#1565C0;font-size:1rem;">'+positions.length+'</div></div>'+
'<div style="background:#E8F5E9;border-radius:4px;padding:4px;"><div style="color:#999;font-size:0.55rem;">Coverage Each</div><div style="font-weight:700;color:#2E7D32;">'+actualCovPerSpk.toFixed(1)+' m²</div></div>'+
'<div style="background:#FFF3E0;border-radius:4px;padding:4px;"><div style="color:#999;font-size:0.55rem;">Spacing</div><div style="font-weight:700;color:#E65100;">'+spaceX+'×'+spaceY+'m</div></div>'+
'<div style="background:#F3E5F5;border-radius:4px;padding:4px;"><div style="color:#999;font-size:0.55rem;">Min Need</div><div style="font-weight:700;color:#6A1B9A;">'+minNeeded+'</div></div>'+
'<div style="background:#FFEBEE;border-radius:4px;padding:4px;"><div style="color:#999;font-size:0.55rem;">Pattern</div><div style="font-weight:700;color:#D50000;">'+pattern+'</div></div></div>';

var compEl=document.getElementById('aspCompliance');
compEl.style.background=ok?'#E8F5E9':'#FFEBEE';
compEl.innerHTML=warnings.join('<br>');
}

function generateSpkPositions(aa,spaceX,spaceY,offset,pattern){
var pts=aa.pts;
var positions=[];
// Convert spacing from meters to pixels
var sxPx=spaceX*ppm;
var syPx=spaceY*ppm;
var offPx=offset*ppm;

// Start from bounding box + offset
var startX=aa.minX+offPx;
var startY=aa.minY+offPx;
var endX=aa.maxX-offPx*0.3;
var endY=aa.maxY-offPx*0.3;

var row=0;
for(var y=startY;y<=endY;y+=syPx){
var rowOffsetX=0;
if(pattern==='staggered'&&row%2===1){rowOffsetX=sxPx/2;}
if(pattern==='diamond'&&row%2===1){rowOffsetX=sxPx/2;}

for(var x=startX+rowOffsetX;x<=endX;x+=sxPx){
// Check if point is inside the area polygon
if(ptInPoly(x,y,pts)){
positions.push({x:x,y:y,row:row});
}
}
row++;
}
return positions;
}

function previewAutoSpkPlacement(){
if(!window._autoSpkArea)return;
var aa=window._autoSpkArea;
var spaceX=parseFloat(document.getElementById('aspSpaceX').value)||3.0;
var spaceY=parseFloat(document.getElementById('aspSpaceY').value)||3.0;
var offset=parseFloat(document.getElementById('aspOffset').value)||1.5;
var pattern=document.getElementById('aspPattern').value;

var positions=generateSpkPositions(aa,spaceX,spaceY,offset,pattern);
var hz=FIRE_HAZARD[currentFireHazard];
var covRadius=Math.sqrt((aa.m2/Math.max(positions.length,1))/Math.PI)*ppm;
if(!_showSpkCoverage)covRadius=0; // Hidden when coverage toggle is OFF

// Minimize popup
var pop=document.getElementById('autoSpkPopup');
if(pop)pop.style.opacity='0.2';

draw();
cx.save();cx.translate(panX,panY);cx.scale(zm,zm);

// Draw coverage circles
positions.forEach(function(pos,i){
// Coverage area
cx.fillStyle='rgba(213,0,0,0.06)';cx.strokeStyle='rgba(213,0,0,0.2)';cx.lineWidth=lwThin();
cx.beginPath();cx.arc(pos.x,pos.y,covRadius,0,Math.PI*2);cx.fill();cx.stroke();

// Sprinkler dot
cx.fillStyle='#D50000';cx.beginPath();cx.arc(pos.x,pos.y,5/zm,0,Math.PI*2);cx.fill();

// Triangle indicator (pendent)
cx.fillStyle='#D50000';
cx.beginPath();cx.moveTo(pos.x-3/zm,pos.y+2/zm);cx.lineTo(pos.x+3/zm,pos.y+2/zm);
cx.lineTo(pos.x,pos.y+7/zm);cx.closePath();cx.fill();

// Number
cx.fillStyle='#fff';cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px Outfit';cx.textAlign='center';cx.textBaseline='middle';
cx.fillText(''+(i+1),pos.x,pos.y-1/zm);
});

// Spacing dimension lines (show first row)
if(positions.length>=2){
var firstTwo=positions.filter(function(p){return p.row===0;}).slice(0,2);
if(firstTwo.length===2){
cx.strokeStyle='rgba(21,101,192,0.6)';cx.lineWidth=1/zm;cx.setLineDash([3/zm,2/zm]);
cx.beginPath();cx.moveTo(firstTwo[0].x,firstTwo[0].y);cx.lineTo(firstTwo[1].x,firstTwo[1].y);cx.stroke();
cx.setLineDash([]);
cx.font='bold '+fsPx(7)+'px "JetBrains Mono"';cx.fillStyle='#1565C0';cx.textAlign='center';
cx.fillText(spaceX.toFixed(1)+'m',(firstTwo[0].x+firstTwo[1].x)/2,(firstTwo[0].y+firstTwo[1].y)/2-8/zm);
}
// Show Y spacing
var row0=positions.filter(function(p){return p.row===0;});
var row1=positions.filter(function(p){return p.row===1;});
if(row0.length>0&&row1.length>0){
cx.strokeStyle='rgba(76,175,80,0.6)';cx.lineWidth=1/zm;cx.setLineDash([3/zm,2/zm]);
cx.beginPath();cx.moveTo(row0[0].x,row0[0].y);cx.lineTo(row0[0].x,row1[0].y);cx.stroke();
cx.setLineDash([]);
cx.font='bold '+fsPx(7)+'px "JetBrains Mono"';cx.fillStyle='#2E7D32';cx.textAlign='left';
cx.fillText(spaceY.toFixed(1)+'m',row0[0].x+6/zm,(row0[0].y+row1[0].y)/2);
}
}

// Summary label at area center
var cxA=(aa.minX+aa.maxX)/2,cyA=(aa.minY+aa.maxY)/2;
cx.fillStyle='rgba(213,0,0,0.85)';cx.font='bold '+fsPx(10)+'px Outfit';cx.textAlign='center';
cx.fillText(positions.length+' Sprinklers — '+pattern,cxA,cyA-16/zm);
cx.font=fsPx(7)+'px "JetBrains Mono"';cx.fillStyle='rgba(213,0,0,0.7)';
var covEach=positions.length>0?(aa.m2/positions.length).toFixed(1):'—';
cx.fillText(hz.name+' | '+covEach+' m²/spk | '+spaceX+'×'+spaceY+'m',cxA,cyA-4/zm);

cx.restore();
setTimeout(function(){if(pop)pop.style.opacity='1';},3000);
}

function executeAutoSpkPlacement(){
if(!window._autoSpkArea)return;
var aa=window._autoSpkArea;
var spaceX=parseFloat(document.getElementById('aspSpaceX').value)||3.0;
var spaceY=parseFloat(document.getElementById('aspSpaceY').value)||3.0;
var offset=parseFloat(document.getElementById('aspOffset').value)||1.5;
var pattern=document.getElementById('aspPattern').value;
var elev=parseInt(document.getElementById('aspElev').value)||2700;
var spkSel=document.getElementById('aspType');
var spkFxType=spkSel.value; // e.g. SPK_SSP
var dbKey=spkSel.options[spkSel.selectedIndex].getAttribute('data-db');

var hz=FIRE_HAZARD[currentFireHazard];
var positions=generateSpkPositions(aa,spaceX,spaceY,offset,pattern);

if(positions.length===0){alert('No sprinkler positions generated. Check spacing and offset.');return;}

// Compliance check
var actualCov=aa.m2/positions.length;
if(actualCov>hz.maxArea){
if(!confirm('⚠ Coverage '+actualCov.toFixed(1)+' m²/spk exceeds max '+hz.maxArea+' m². Place anyway?'))return;
}

svU();
var created=0;
var fxInfo=PLUMB_FIX[spkFxType];
var variant=fxInfo?fxInfo.variants[0]:'K5.6';

positions.forEach(function(pos,i){
var newSpk={
id:Date.now()+i+Math.random()*1000,
fxType:spkFxType,
variant:variant,
tag:spkFxType+'-'+String(pipeFixCounter++).padStart(2,'0'),
x:pos.x,
y:pos.y,
_angle:0,
elev_mm:elev,
rough_in:fxInfo?fxInfo.rough_in:'',
_tempRating:68,
_ceilingHeight:3000,
_pipeElev:3500,
_dropFromCeiling:3000-elev,
_finish:'Chrome',
_escutcheon:'None',
_frameType:'Standard (5mm)',
_autoPlaced:true,
_hazardClass:currentFireHazard,
_covPerSpk:actualCov.toFixed(1),
_pattern:pattern,
_spacingX:spaceX,
_spacingY:spaceY,
_areaId:aa.area.id,
_areaName:aa.area.name||'Area'
};
PX.push(newSpk);
created++;
});

// Tag the area with sprinkler info
aa.area._spkCount=created;
aa.area._spkType=spkFxType;
aa.area._spkHazard=currentFireHazard;
aa.area._spkPattern=pattern;

document.getElementById('autoSpkPopup').remove();
window._autoSpkArea=null;
uSt();uSch();draw();
document.getElementById('cMode').textContent='✅ Auto-placed '+created+' '+dbKey+' sprinklers in '+aa.area.name+' ('+hz.abbr+' '+pattern+' @ '+spaceX+'×'+spaceY+'m)';
}

// ═══ PATCH draw() to show alignment guides during placement ═══
var _drawPatched=false;
function patchDrawForGuides(){
if(_drawPatched)return;_drawPatched=true;
var _baseDraw=draw;
draw=function(){
_baseDraw();
var _mp=lastMouseP;if(!_mp||!_mp.x)return;
cx.save();cx.translate(panX,panY);cx.scale(zm,zm);

// ═══ GHOST PREVIEW during fixture/sprinkler/valve placement ═══
if(tool.t==='fixture'&&tool.s&&PLUMB_FIX[tool.s]){
  var _gfi=PLUMB_FIX[tool.s];
  var _gw=(_gfi.plan?_gfi.plan.w:24)/2;
  var _gh=(_gfi.plan?_gfi.plan.h:24)/2;
  var _gcol=_gfi.col||'#FFCDD2';
  var _isSpk=_gfi._isSprinkler;
  var _gsym=_gfi.sym||'●';
  
  // Ghost body
  cx.globalAlpha=0.4; // More transparent so you can see through it
  if(_isSpk){
    // Sprinkler ghost — smaller circle with symbol
    cx.fillStyle=_gcol;cx.strokeStyle='#D50000';cx.lineWidth=1.5/zm;
    cx.beginPath();cx.arc(_mp.x,_mp.y,_gw*0.6,0,Math.PI*2);cx.fill();cx.stroke(); // Reduced from 1.2 to 0.6
    cx.fillStyle='#D50000';cx.font='bold '+fsPx(6)+'px sans-serif'; // Reduced from 12 to 6
    cx.textAlign='center';cx.textBaseline='middle';cx.fillText(_gsym,_mp.x,_mp.y);
    // Coverage circle preview (very light, smaller)
    var _covArea=12.1; // default
    if(_gfi._sprinklerType&&typeof FIRE_SPRINKLER_DB!=='undefined'){
      var _spkDb=FIRE_SPRINKLER_DB[_gfi._sprinklerType];
      if(_spkDb&&_spkDb.coverage){_covArea=_spkDb.coverage[currentFireHazard]||12.1;}
    }
    var _cRad=Math.sqrt(_covArea/Math.PI)*ppm*0.5; // Show at 50% size so it's less intrusive
    cx.strokeStyle='rgba(213,0,0,0.15)';cx.lineWidth=lwMed();cx.setLineDash([4/zm,4/zm]); // More transparent
    cx.beginPath();cx.arc(_mp.x,_mp.y,_cRad,0,Math.PI*2);cx.stroke();cx.setLineDash([]);
    cx.fillStyle='rgba(213,0,0,0.04)';cx.beginPath();cx.arc(_mp.x,_mp.y,_cRad,0,Math.PI*2);cx.fill(); // Very light fill
  }else{
    // General fixture ghost — rectangle with symbol
    cx.fillStyle=_gcol;cx.strokeStyle='#333';cx.lineWidth=1/zm;
    cx.fillRect(_mp.x-_gw,_mp.y-_gh,_gw*2,_gh*2);
    cx.strokeRect(_mp.x-_gw,_mp.y-_gh,_gw*2,_gh*2);
    cx.fillStyle='#333';cx.font='bold '+(Math.max(6,9/zm))+'px sans-serif';
    cx.textAlign='center';cx.textBaseline='middle';cx.fillText(_gsym,_mp.x,_mp.y);
  }
  cx.globalAlpha=1.0;

  // ═══ DISTANCE LINES to nearby placed items (cross-system alignment) ═══
  var _nearItems=[];
  var _maxShowDist=200; // max pixel distance to show (reduced for cleaner display)
  PX.forEach(function(fx){
    var _fxi=PLUMB_FIX[fx.fxType];
    if(!_fxi)return;
    // Match: same sprinkler category or same fixture type
    var _match=false;
    if(_isSpk&&_fxi._isSprinkler)_match=true;
    else if(fx.fxType===tool.s)_match=true;
    if(!_match)return;
    var _ddx=fx.x-_mp.x,_ddy=fx.y-_mp.y;
    var _dist=Math.sqrt(_ddx*_ddx+_ddy*_ddy);
    if(_dist<_maxShowDist&&_dist>5){
      _nearItems.push({x:fx.x,y:fx.y,dist:_dist,tag:fx.tag||'',type:fx.fxType});
    }
  });
  // Cross-system: include LV devices, electrical sockets for alignment
  if(typeof LV_DEVICES!=='undefined')LV_DEVICES.forEach(function(lv){
    var _ddx=lv.x-_mp.x,_ddy=lv.y-_mp.y;
    var _dist=Math.sqrt(_ddx*_ddx+_ddy*_ddy);
    if(_dist<_maxShowDist&&_dist>5)_nearItems.push({x:lv.x,y:lv.y,dist:_dist,tag:lv.tag||'',type:'_lv'});
  });
  if(typeof EL_SOCKETS!=='undefined')EL_SOCKETS.forEach(function(sk){
    if(!sk.x&&!sk.y)return;
    var _ddx=sk.x-_mp.x,_ddy=sk.y-_mp.y;
    var _dist=Math.sqrt(_ddx*_ddx+_ddy*_ddy);
    if(_dist<_maxShowDist&&_dist>5)_nearItems.push({x:sk.x,y:sk.y,dist:_dist,tag:sk.tag||'',type:'_el'});
  });
  // Sort by distance
  _nearItems.sort(function(a,b){return a.dist-b.dist;});
  // Show lines to nearest 6
  var _showMax=Math.min(_nearItems.length,6);
  // ═══ ALIGNMENT SNAP: Lock cursor to aligned axis when close ═══
  var _alignSnapThresh=12/zm; // pixels threshold for alignment snap
  var _hasHSnap=false, _hasVSnap=false;
  var _hSnapY=0, _vSnapX=0;
  for(var _asi=0;_asi<_nearItems.length;_asi++){
    var _an=_nearItems[_asi];
    if(!_hasVSnap&&Math.abs(_an.x-_mp.x)<_alignSnapThresh){_hasVSnap=true;_vSnapX=_an.x;}
    if(!_hasHSnap&&Math.abs(_an.y-_mp.y)<_alignSnapThresh){_hasHSnap=true;_hSnapY=_an.y;}
    if(_hasHSnap&&_hasVSnap)break;
  }
  // Apply alignment snap to mouse position (visual only — actual placement uses snapped pos)
  if(_hasVSnap){_mp.x=_vSnapX; window._alignSnapX=_vSnapX;}else{delete window._alignSnapX;}
  if(_hasHSnap){_mp.y=_hSnapY; window._alignSnapY=_hSnapY;}else{delete window._alignSnapY;}

  // ═══ ALIGNMENT GUIDE LINES — extend across visible canvas area ═══
  var _vMinY=(-panY)/zm-50, _vMaxY=(-panY+_cvLogH)/zm+50;
  var _vMinX=(-panX)/zm-50, _vMaxX=(-panX+_cvLogW)/zm+50;
  if(_hasVSnap){
    // Full-height vertical green line through aligned X
    cx.strokeStyle='rgba(0,200,83,0.6)';cx.lineWidth=1.2/zm;cx.setLineDash([6/zm,4/zm]);
    cx.beginPath();cx.moveTo(_vSnapX,_vMinY);cx.lineTo(_vSnapX,_vMaxY);cx.stroke();cx.setLineDash([]);
    // Solid snap indicator at mouse Y
    cx.fillStyle='rgba(0,200,83,0.3)';
    cx.fillRect(_vSnapX-3/zm,_mp.y-8/zm,6/zm,16/zm);
  }
  if(_hasHSnap){
    // Full-width horizontal green line through aligned Y
    cx.strokeStyle='rgba(0,200,83,0.6)';cx.lineWidth=1.2/zm;cx.setLineDash([6/zm,4/zm]);
    cx.beginPath();cx.moveTo(_vMinX,_hSnapY);cx.lineTo(_vMaxX,_hSnapY);cx.stroke();cx.setLineDash([]);
    cx.fillStyle='rgba(0,200,83,0.3)';
    cx.fillRect(_mp.x-8/zm,_hSnapY-3/zm,16/zm,6/zm);
  }
  // Cross indicator at snapped position
  if(_hasVSnap||_hasHSnap){
    cx.fillStyle='#00C853';cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';cx.textAlign='left'; // Reduced from 6 to 4
    cx.fillText('ALIGNED',_mp.x+8/zm,_mp.y-4/zm); // Moved closer
  }

  for(var _ni=0;_ni<_showMax;_ni++){
    var _near=_nearItems[_ni];
    var _ndx=_near.x-_mp.x,_ndy=_near.y-_mp.y;
    var _nlen=_near.dist;
    if(_nlen<1)continue;
    var _nux=_ndx/_nlen,_nuy=_ndy/_nlen;
    
    // Dotted connection line
    cx.strokeStyle=_ni===0?'#D50000':'rgba(213,0,0,0.5)';
    cx.lineWidth=(_ni===0?1.5:1)/zm;
    cx.setLineDash([4/zm,3/zm]);
    cx.beginPath();cx.moveTo(_mp.x,_mp.y);cx.lineTo(_near.x,_near.y);cx.stroke();
    cx.setLineDash([]);
    
    // Distance label at midpoint
    var _nmx=(_mp.x+_near.x)/2,_nmy=(_mp.y+_near.y)/2;
    var _distMM=Math.sqrt((_near.x-_mp.x)**2+(_near.y-_mp.y)**2)/ppm*1000;
    var _distTxt=_distMM>=1000?(_distMM/1000).toFixed(2)+'m':Math.round(_distMM)+'mm';
    var _nx=-_nuy,_ny=_nux;
    var _loff=6/zm; // Reduced from 8
    var _dfs=Math.max(3,ductSubLabelSize/zm); // Uses global label size control
    cx.font='bold '+_dfs+'px "JetBrains Mono"';
    cx.textAlign='center';cx.textBaseline='middle';
    var _dtw=cx.measureText(_distTxt).width+4/zm; // Reduced padding
    var _dth=_dfs+2/zm; // Reduced padding
    cx.fillStyle='rgba(255,255,255,0.85)'; // Slightly more transparent
    cx.fillRect(_nmx+_nx*_loff-_dtw/2,_nmy+_ny*_loff-_dth/2,_dtw,_dth);
    cx.strokeStyle=_ni===0?'#D50000':'rgba(213,0,0,0.4)';cx.lineWidth=0.4/zm; // Thinner border
    cx.strokeRect(_nmx+_nx*_loff-_dtw/2,_nmy+_ny*_loff-_dth/2,_dtw,_dth);
    cx.fillStyle=_ni===0?'#D50000':'rgba(213,0,0,0.6)'; // Less opaque
    cx.fillText(_distTxt,_nmx+_nx*_loff,_nmy+_ny*_loff);
    
    // Tick marks at endpoints
    var _tk=4/zm;
    cx.strokeStyle=_ni===0?'#D50000':'rgba(213,0,0,0.4)';cx.lineWidth=1/zm;
    cx.beginPath();cx.moveTo(_near.x+_nx*_tk,_near.y+_ny*_tk);cx.lineTo(_near.x-_nx*_tk,_near.y-_ny*_tk);cx.stroke();
    cx.beginPath();cx.moveTo(_mp.x+_nx*_tk,_mp.y+_ny*_tk);cx.lineTo(_mp.x-_nx*_tk,_mp.y-_ny*_tk);cx.stroke();
  }
}

// ═══ GHOST PREVIEW for electrical socket/light/DB placement ═══
if(tool.t&&(tool.t==='elec_socket'||tool.t==='elec_light'||tool.t==='elec_db'||tool.t==='elec_condfit'||tool.t==='elec_jb'||tool.t==='elec_floorpanel')){
  cx.globalAlpha=0.5;
  cx.fillStyle='#E8EAF6';cx.strokeStyle='#1A237E';cx.lineWidth=1.2/zm;
  cx.beginPath();cx.arc(_mp.x,_mp.y,8,0,Math.PI*2);cx.fill();cx.stroke();
  cx.fillStyle='#1A237E';cx.font='bold '+(Math.max(6,8/zm))+'px sans-serif';
  cx.textAlign='center';cx.textBaseline='middle';
  var _elSym=tool.t==='elec_socket'?'⚡':tool.t==='elec_light'?'💡':tool.t==='elec_db'?'DB':'◉';
  cx.fillText(_elSym,_mp.x,_mp.y);
  cx.globalAlpha=1.0;
  // ═══ ALIGNMENT & DISTANCE LINES for electrical items (cross-system: all MEP elements) ═══
  var _elNear=[];var _elMaxDist=200;
  var _elSrcArr=(tool.t==='elec_socket'&&typeof EL_SOCKETS!=='undefined')?EL_SOCKETS:(tool.t==='elec_light'&&typeof EL_SOCKETS!=='undefined')?EL_SOCKETS.filter(function(s){return s.cat==='light'||s.fixtureType==='light';}):
    (tool.t==='elec_db'&&typeof EL_DBS!=='undefined')?EL_DBS:[];
  _elSrcArr.forEach(function(el){
    var _ex=el.x,_ey=el.y;if(!_ex&&!_ey)return;
    var _edx=_ex-_mp.x,_edy=_ey-_mp.y;var _ed=Math.sqrt(_edx*_edx+_edy*_edy);
    if(_ed<_elMaxDist&&_ed>5)_elNear.push({x:_ex,y:_ey,dist:_ed,tag:el.tag||''});
  });
  // Cross-system: include LV devices, fixtures, valves, HVAC items
  if(typeof LV_DEVICES!=='undefined')LV_DEVICES.forEach(function(lv){
    var _edx=lv.x-_mp.x,_edy=lv.y-_mp.y;var _ed=Math.sqrt(_edx*_edx+_edy*_edy);
    if(_ed<_elMaxDist&&_ed>5)_elNear.push({x:lv.x,y:lv.y,dist:_ed,tag:lv.tag||''});
  });
  if(typeof PX!=='undefined')PX.forEach(function(fx){
    var _edx=fx.x-_mp.x,_edy=fx.y-_mp.y;var _ed=Math.sqrt(_edx*_edx+_edy*_edy);
    if(_ed<_elMaxDist&&_ed>5)_elNear.push({x:fx.x,y:fx.y,dist:_ed,tag:fx.tag||''});
  });
  if(typeof PV!=='undefined')PV.forEach(function(v){
    var _edx=v.x-_mp.x,_edy=v.y-_mp.y;var _ed=Math.sqrt(_edx*_edx+_edy*_edy);
    if(_ed<_elMaxDist&&_ed>5)_elNear.push({x:v.x,y:v.y,dist:_ed,tag:v.tag||''});
  });
  if(typeof IT!=='undefined')IT.forEach(function(it){
    var _edx=it.x-_mp.x,_edy=it.y-_mp.y;var _ed=Math.sqrt(_edx*_edx+_edy*_edy);
    if(_ed<_elMaxDist&&_ed>5)_elNear.push({x:it.x,y:it.y,dist:_ed,tag:it.tag||''});
  });
  _elNear.sort(function(a,b){return a.dist-b.dist;});
  // Alignment snap
  var _elAlignThr=12/zm,_elHSnap=false,_elVSnap=false,_elHY=0,_elVX=0;
  for(var _ei=0;_ei<_elNear.length;_ei++){
    if(!_elVSnap&&Math.abs(_elNear[_ei].x-_mp.x)<_elAlignThr){_elVSnap=true;_elVX=_elNear[_ei].x;}
    if(!_elHSnap&&Math.abs(_elNear[_ei].y-_mp.y)<_elAlignThr){_elHSnap=true;_elHY=_elNear[_ei].y;}
    if(_elHSnap&&_elVSnap)break;
  }
  if(_elVSnap){_mp.x=_elVX;window._alignSnapX=_elVX;}else{delete window._alignSnapX;}
  if(_elHSnap){_mp.y=_elHY;window._alignSnapY=_elHY;}else{delete window._alignSnapY;}
  var _eMinY=(-panY)/zm-50,_eMaxY=(-panY+_cvLogH)/zm+50;
  var _eMinX=(-panX)/zm-50,_eMaxX=(-panX+_cvLogW)/zm+50;
  if(_elVSnap){cx.strokeStyle='rgba(0,200,83,0.6)';cx.lineWidth=1.2/zm;cx.setLineDash([6/zm,4/zm]);cx.beginPath();cx.moveTo(_elVX,_eMinY);cx.lineTo(_elVX,_eMaxY);cx.stroke();cx.setLineDash([]);}
  if(_elHSnap){cx.strokeStyle='rgba(0,200,83,0.6)';cx.lineWidth=1.2/zm;cx.setLineDash([6/zm,4/zm]);cx.beginPath();cx.moveTo(_eMinX,_elHY);cx.lineTo(_eMaxX,_elHY);cx.stroke();cx.setLineDash([]);}
  if(_elVSnap||_elHSnap){cx.fillStyle='#00C853';cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';cx.textAlign='left';cx.fillText('ALIGNED',_mp.x+8/zm,_mp.y-4/zm);}
  // Distance lines to nearest 4
  var _elShow=Math.min(_elNear.length,4);
  for(var _eni=0;_eni<_elShow;_eni++){
    var _en=_elNear[_eni];var _endx=_en.x-_mp.x,_endy=_en.y-_mp.y,_enlen=_en.dist;if(_enlen<1)continue;
    var _enux=_endx/_enlen,_enuy=_endy/_enlen;
    cx.strokeStyle=_eni===0?'#1A237E':'rgba(26,35,126,0.5)';cx.lineWidth=(_eni===0?1.5:1)/zm;
    cx.setLineDash([4/zm,3/zm]);cx.beginPath();cx.moveTo(_mp.x,_mp.y);cx.lineTo(_en.x,_en.y);cx.stroke();cx.setLineDash([]);
    var _enmx=(_mp.x+_en.x)/2,_enmy=(_mp.y+_en.y)/2;
    var _enMM=_enlen/ppm*1000;var _enTxt=_enMM>=1000?(_enMM/1000).toFixed(2)+'m':Math.round(_enMM)+'mm';
    var _ennx=-_enuy,_enny=_enux;var _enoff=6/zm;
    var _endfs=Math.max(3,ductSubLabelSize/zm);
    cx.font='bold '+_endfs+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
    var _entw=cx.measureText(_enTxt).width+4/zm;var _enth=_endfs+2/zm;
    cx.fillStyle='rgba(255,255,255,0.85)';cx.fillRect(_enmx+_ennx*_enoff-_entw/2,_enmy+_enny*_enoff-_enth/2,_entw,_enth);
    cx.fillStyle=_eni===0?'#1A237E':'rgba(26,35,126,0.6)';cx.fillText(_enTxt,_enmx+_ennx*_enoff,_enmy+_enny*_enoff);
  }
}

// ═══ GHOST PREVIEW for LV device placement ═══
if(tool.t==='lv_device'){
  cx.globalAlpha=0.5;
  var _lvGhostInfo=typeof LV_DEVICE_DB!=='undefined'&&tool.s?LV_DEVICE_DB[tool.s]:null;
  var _lvGhostSys=_lvGhostInfo&&typeof LV_SYSTEMS!=='undefined'?LV_SYSTEMS[_lvGhostInfo.cat]:null;
  var _lvGhostCol=_lvGhostSys?_lvGhostSys.col:'#455A64';
  var _lvGhostIsDetector=_lvGhostInfo&&_lvGhostInfo.subcat==='Detector';
  if(_lvGhostIsDetector){
    // Detector ghost — realistic round shape with chamber detail
    var _gdr=Math.max(7,7/zm);
    cx.fillStyle='rgba(255,255,255,0.9)';cx.strokeStyle=_lvGhostCol;cx.lineWidth=1.5/zm;
    cx.beginPath();cx.arc(_mp.x,_mp.y,_gdr,0,Math.PI*2);cx.fill();cx.stroke();
    // Chamber ring
    cx.beginPath();cx.arc(_mp.x,_mp.y,_gdr*0.6,0,Math.PI*2);
    cx.strokeStyle=_lvGhostCol+'66';cx.lineWidth=0.8/zm;cx.stroke();
    // LED
    cx.beginPath();cx.arc(_mp.x,_mp.y,_gdr*0.18,0,Math.PI*2);
    cx.fillStyle='#F44336';cx.fill();
  }else{
    cx.fillStyle='#ECEFF1';cx.strokeStyle=_lvGhostCol;cx.lineWidth=1.2/zm;
    cx.beginPath();cx.arc(_mp.x,_mp.y,8,0,Math.PI*2);cx.fill();cx.stroke();
    var _lvGhostSym=_lvGhostInfo?(_lvGhostInfo.sym||'●'):'●';
    cx.fillStyle=_lvGhostCol;cx.font='bold '+(Math.max(6,8/zm))+'px sans-serif';
    cx.textAlign='center';cx.textBaseline='middle';cx.fillText(_lvGhostSym,_mp.x,_mp.y);
  }
  cx.globalAlpha=1.0;
  // ═══ ALIGNMENT & DISTANCE LINES for LV devices (cross-system: all MEP elements) ═══
  var _lvNear=[];var _lvMaxDist=250;
  if(typeof LV_DEVICES!=='undefined')LV_DEVICES.forEach(function(lv){
    var _dx2=lv.x-_mp.x,_dy2=lv.y-_mp.y;
    var _d2=Math.sqrt(_dx2*_dx2+_dy2*_dy2);
    if(_d2<_lvMaxDist&&_d2>5)_lvNear.push({x:lv.x,y:lv.y,dist:_d2,tag:lv.tag||''});
  });
  // Cross-system: include plumbing fixtures (sprinklers, etc.)
  if(typeof PX!=='undefined')PX.forEach(function(fx){
    var _dx2=fx.x-_mp.x,_dy2=fx.y-_mp.y;
    var _d2=Math.sqrt(_dx2*_dx2+_dy2*_dy2);
    if(_d2<_lvMaxDist&&_d2>5)_lvNear.push({x:fx.x,y:fx.y,dist:_d2,tag:fx.tag||''});
  });
  // Cross-system: include electrical sockets
  if(typeof EL_SOCKETS!=='undefined')EL_SOCKETS.forEach(function(sk){
    if(!sk.x&&!sk.y)return;
    var _dx2=sk.x-_mp.x,_dy2=sk.y-_mp.y;
    var _d2=Math.sqrt(_dx2*_dx2+_dy2*_dy2);
    if(_d2<_lvMaxDist&&_d2>5)_lvNear.push({x:sk.x,y:sk.y,dist:_d2,tag:sk.tag||''});
  });
  // Cross-system: include electrical DBs
  if(typeof EL_DBS!=='undefined')EL_DBS.forEach(function(db){
    var _dx2=db.x-_mp.x,_dy2=db.y-_mp.y;
    var _d2=Math.sqrt(_dx2*_dx2+_dy2*_dy2);
    if(_d2<_lvMaxDist&&_d2>5)_lvNear.push({x:db.x,y:db.y,dist:_d2,tag:db.tag||''});
  });
  // Cross-system: include valves
  if(typeof PV!=='undefined')PV.forEach(function(v){
    var _dx2=v.x-_mp.x,_dy2=v.y-_mp.y;
    var _d2=Math.sqrt(_dx2*_dx2+_dy2*_dy2);
    if(_d2<_lvMaxDist&&_d2>5)_lvNear.push({x:v.x,y:v.y,dist:_d2,tag:v.tag||''});
  });
  // Cross-system: include HVAC items
  if(typeof IT!=='undefined')IT.forEach(function(it){
    var _dx2=it.x-_mp.x,_dy2=it.y-_mp.y;
    var _d2=Math.sqrt(_dx2*_dx2+_dy2*_dy2);
    if(_d2<_lvMaxDist&&_d2>5)_lvNear.push({x:it.x,y:it.y,dist:_d2,tag:it.tag||''});
  });
  _lvNear.sort(function(a,b){return a.dist-b.dist;});
  // Alignment snap
  var _lvAlignThr=12/zm,_lvHSnap=false,_lvVSnap=false,_lvHY=0,_lvVX=0;
  for(var _li=0;_li<_lvNear.length;_li++){
    if(!_lvVSnap&&Math.abs(_lvNear[_li].x-_mp.x)<_lvAlignThr){_lvVSnap=true;_lvVX=_lvNear[_li].x;}
    if(!_lvHSnap&&Math.abs(_lvNear[_li].y-_mp.y)<_lvAlignThr){_lvHSnap=true;_lvHY=_lvNear[_li].y;}
    if(_lvHSnap&&_lvVSnap)break;
  }
  if(_lvVSnap){_mp.x=_lvVX;window._alignSnapX=_lvVX;}else if(!window._alignSnapX){delete window._alignSnapX;}
  if(_lvHSnap){_mp.y=_lvHY;window._alignSnapY=_lvHY;}else if(!window._alignSnapY){delete window._alignSnapY;}
  var _lMinY=(-panY)/zm-50,_lMaxY=(-panY+_cvLogH)/zm+50;
  var _lMinX=(-panX)/zm-50,_lMaxX=(-panX+_cvLogW)/zm+50;
  if(_lvVSnap){cx.strokeStyle='rgba(0,200,83,0.6)';cx.lineWidth=1.2/zm;cx.setLineDash([6/zm,4/zm]);cx.beginPath();cx.moveTo(_lvVX,_lMinY);cx.lineTo(_lvVX,_lMaxY);cx.stroke();cx.setLineDash([]);}
  if(_lvHSnap){cx.strokeStyle='rgba(0,200,83,0.6)';cx.lineWidth=1.2/zm;cx.setLineDash([6/zm,4/zm]);cx.beginPath();cx.moveTo(_lMinX,_lvHY);cx.lineTo(_lMaxX,_lvHY);cx.stroke();cx.setLineDash([]);}
  if(_lvVSnap||_lvHSnap){cx.fillStyle='#00C853';cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';cx.textAlign='left';cx.fillText('ALIGNED',_mp.x+8/zm,_mp.y-4/zm);}
  // Distance lines to nearest 6
  var _lvShow=Math.min(_lvNear.length,6);
  for(var _lni=0;_lni<_lvShow;_lni++){
    var _ln=_lvNear[_lni];var _ldx=_ln.x-_mp.x,_ldy=_ln.y-_mp.y,_llen=_ln.dist;if(_llen<1)continue;
    var _lux=_ldx/_llen,_luy=_ldy/_llen;
    cx.strokeStyle=_lni===0?'#455A64':'rgba(69,90,100,0.5)';cx.lineWidth=(_lni===0?1.5:1)/zm;
    cx.setLineDash([4/zm,3/zm]);cx.beginPath();cx.moveTo(_mp.x,_mp.y);cx.lineTo(_ln.x,_ln.y);cx.stroke();cx.setLineDash([]);
    var _lmx=(_mp.x+_ln.x)/2,_lmy=(_mp.y+_ln.y)/2;
    var _ldMM=_llen/ppm*1000;var _ldTxt=_ldMM>=1000?(_ldMM/1000).toFixed(2)+'m':Math.round(_ldMM)+'mm';
    var _lnx=-_luy,_lny=_lux;var _lloff=6/zm;
    var _ldfs=Math.max(3,ductSubLabelSize/zm);
    cx.font='bold '+_ldfs+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
    var _ldtw=cx.measureText(_ldTxt).width+4/zm;var _ldth=_ldfs+2/zm;
    cx.fillStyle='rgba(255,255,255,0.85)';cx.fillRect(_lmx+_lnx*_lloff-_ldtw/2,_lmy+_lny*_lloff-_ldth/2,_ldtw,_ldth);
    cx.strokeStyle=_lni===0?'#455A64':'rgba(69,90,100,0.4)';cx.lineWidth=0.4/zm;
    cx.strokeRect(_lmx+_lnx*_lloff-_ldtw/2,_lmy+_lny*_lloff-_ldth/2,_ldtw,_ldth);
    cx.fillStyle=_lni===0?'#455A64':'rgba(69,90,100,0.6)';cx.fillText(_ldTxt,_lmx+_lnx*_lloff,_lmy+_lny*_lloff);
    var _ltk=4/zm;cx.strokeStyle=_lni===0?'#455A64':'rgba(69,90,100,0.4)';cx.lineWidth=1/zm;
    cx.beginPath();cx.moveTo(_ln.x+_lnx*_ltk,_ln.y+_lny*_ltk);cx.lineTo(_ln.x-_lnx*_ltk,_ln.y-_lny*_ltk);cx.stroke();
    cx.beginPath();cx.moveTo(_mp.x+_lnx*_ltk,_mp.y+_lny*_ltk);cx.lineTo(_mp.x-_lnx*_ltk,_mp.y-_lny*_ltk);cx.stroke();
  }
}

// ═══ GHOST PREVIEW for valve placement ═══
if(tool.t==='valve'){
  cx.globalAlpha=0.5;
  cx.fillStyle='#E3F2FD';cx.strokeStyle='#1565C0';cx.lineWidth=1.2/zm;
  var _vr=7;
  cx.beginPath();cx.moveTo(_mp.x,_mp.y-_vr);cx.lineTo(_mp.x+_vr,_mp.y);
  cx.lineTo(_mp.x,_mp.y+_vr);cx.lineTo(_mp.x-_vr,_mp.y);cx.closePath();cx.fill();cx.stroke();
  cx.globalAlpha=1.0;
}

// ═══ GHOST PREVIEW for HVAC item placement (air terminals, fittings, dampers) ═══
if((tool.t==='term'||tool.t==='fit'||tool.t==='eq'||tool.t==='vav'||tool.t==='flex')&&tool.s){
  var _hvacDef=typeof ITEM_DEFS!=='undefined'?ITEM_DEFS[tool.s]:null;
  if(_hvacDef){
    cx.globalAlpha=0.4;
    var _hgw=(_hvacDef.dW||400)/2/1000*ppm||12;
    var _hgh=(_hvacDef.dH||200)/2/1000*ppm||8;
    // Auto-fit to nearest duct if close
    var _hNearD=typeof fDA==='function'?fDA(_mp.x,_mp.y,20):null;
    if(_hNearD){
      _hgw=_hNearD.width/2||_hgw;
      _hgh=_hNearD.height/2||_hgh;
    }
    var _hgCol=_hvacDef.col||'#E91E63';
    cx.fillStyle=_hgCol;cx.strokeStyle='#333';cx.lineWidth=1/zm;
    if(_hvacDef.shape==='Round'||tool.s.includes('rnd')){
      cx.beginPath();cx.arc(_mp.x,_mp.y,Math.max(_hgw,_hgh),0,Math.PI*2);cx.fill();cx.stroke();
    } else {
      cx.fillRect(_mp.x-_hgw,_mp.y-_hgh,_hgw*2,_hgh*2);
      cx.strokeRect(_mp.x-_hgw,_mp.y-_hgh,_hgw*2,_hgh*2);
    }
    cx.fillStyle='#333';cx.font='bold '+(Math.max(5,6/zm))+'px sans-serif';
    cx.textAlign='center';cx.textBaseline='middle';
    cx.fillText(_hvacDef.lb||tool.s,_mp.x,_mp.y);
    cx.globalAlpha=1.0;
  }
}

// ═══ GHOST PREVIEW + ALIGNMENT for Copy/Paste modes (revitCopy, paste, M-Copy, Group-Copy) ═══
if(_mp&&(tool.t==='revitCopy'||tool.t==='paste'||tool.t==='copyDistance'||_isCopyPlacing)){
  cx.globalAlpha=0.5;
  cx.fillStyle='#E8F5E9';cx.strokeStyle='#2E7D32';cx.lineWidth=1.5/zm;
  cx.beginPath();cx.arc(_mp.x,_mp.y,8,0,Math.PI*2);cx.fill();cx.stroke();
  cx.fillStyle='#2E7D32';cx.font='bold '+(Math.max(6,8/zm))+'px sans-serif';
  cx.textAlign='center';cx.textBaseline='middle';cx.fillText('📋',_mp.x,_mp.y);
  cx.globalAlpha=1.0;
  // ═══ ALIGNMENT & DISTANCE LINES for copy placement (cross-system: all MEP elements) ═══
  var _cpNear=[];var _cpMaxDist=250;
  // Gather ALL placed elements as references
  if(typeof EL_SOCKETS!=='undefined')EL_SOCKETS.forEach(function(el){
    var _d=Math.sqrt((el.x-_mp.x)**2+(el.y-_mp.y)**2);
    if(_d<_cpMaxDist&&_d>5)_cpNear.push({x:el.x,y:el.y,dist:_d,tag:el.tag||''});
  });
  if(typeof EL_SWITCHES!=='undefined')EL_SWITCHES.forEach(function(el){
    var _d=Math.sqrt((el.x-_mp.x)**2+(el.y-_mp.y)**2);
    if(_d<_cpMaxDist&&_d>5)_cpNear.push({x:el.x,y:el.y,dist:_d,tag:el.tag||''});
  });
  if(typeof LV_DEVICES!=='undefined')LV_DEVICES.forEach(function(el){
    var _d=Math.sqrt((el.x-_mp.x)**2+(el.y-_mp.y)**2);
    if(_d<_cpMaxDist&&_d>5)_cpNear.push({x:el.x,y:el.y,dist:_d,tag:el.tag||''});
  });
  if(typeof EL_DBS!=='undefined')EL_DBS.forEach(function(el){
    var _d=Math.sqrt((el.x-_mp.x)**2+(el.y-_mp.y)**2);
    if(_d<_cpMaxDist&&_d>5)_cpNear.push({x:el.x,y:el.y,dist:_d,tag:el.tag||''});
  });
  if(typeof PX!=='undefined')PX.forEach(function(fx){
    var _d=Math.sqrt((fx.x-_mp.x)**2+(fx.y-_mp.y)**2);
    if(_d<_cpMaxDist&&_d>5)_cpNear.push({x:fx.x,y:fx.y,dist:_d,tag:fx.tag||''});
  });
  if(typeof IT!=='undefined')IT.forEach(function(it){
    var _d=Math.sqrt((it.x-_mp.x)**2+(it.y-_mp.y)**2);
    if(_d<_cpMaxDist&&_d>5)_cpNear.push({x:it.x,y:it.y,dist:_d,tag:it.tag||''});
  });
  _cpNear.sort(function(a,b){return a.dist-b.dist;});
  // Alignment snap
  var _cpAlignThr=12/zm,_cpHSnap=false,_cpVSnap=false,_cpHY=0,_cpVX=0;
  for(var _ci=0;_ci<_cpNear.length;_ci++){
    if(!_cpVSnap&&Math.abs(_cpNear[_ci].x-_mp.x)<_cpAlignThr){_cpVSnap=true;_cpVX=_cpNear[_ci].x;}
    if(!_cpHSnap&&Math.abs(_cpNear[_ci].y-_mp.y)<_cpAlignThr){_cpHSnap=true;_cpHY=_cpNear[_ci].y;}
    if(_cpHSnap&&_cpVSnap)break;
  }
  if(_cpVSnap){_mp.x=_cpVX;window._alignSnapX=_cpVX;}else{delete window._alignSnapX;}
  if(_cpHSnap){_mp.y=_cpHY;window._alignSnapY=_cpHY;}else{delete window._alignSnapY;}
  var _cpMinY=(-panY)/zm-50,_cpMaxY=(-panY+_cvLogH)/zm+50;
  var _cpMinX=(-panX)/zm-50,_cpMaxX=(-panX+_cvLogW)/zm+50;
  if(_cpVSnap){cx.strokeStyle='rgba(0,200,83,0.6)';cx.lineWidth=1.2/zm;cx.setLineDash([6/zm,4/zm]);cx.beginPath();cx.moveTo(_cpVX,_cpMinY);cx.lineTo(_cpVX,_cpMaxY);cx.stroke();cx.setLineDash([]);}
  if(_cpHSnap){cx.strokeStyle='rgba(0,200,83,0.6)';cx.lineWidth=1.2/zm;cx.setLineDash([6/zm,4/zm]);cx.beginPath();cx.moveTo(_cpMinX,_cpHY);cx.lineTo(_cpMaxX,_cpHY);cx.stroke();cx.setLineDash([]);}
  if(_cpVSnap||_cpHSnap){cx.fillStyle='#00C853';cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';cx.textAlign='left';cx.fillText('ALIGNED',_mp.x+8/zm,_mp.y-4/zm);}
  // Distance lines to nearest 4
  var _cpShow=Math.min(_cpNear.length,4);
  for(var _cni=0;_cni<_cpShow;_cni++){
    var _cn=_cpNear[_cni];var _cdx=_cn.x-_mp.x,_cdy=_cn.y-_mp.y,_clen=_cn.dist;if(_clen<1)continue;
    var _cux=_cdx/_clen,_cuy=_cdy/_clen;
    cx.strokeStyle=_cni===0?'#2E7D32':'rgba(46,125,50,0.5)';cx.lineWidth=(_cni===0?1.5:1)/zm;
    cx.setLineDash([4/zm,3/zm]);cx.beginPath();cx.moveTo(_mp.x,_mp.y);cx.lineTo(_cn.x,_cn.y);cx.stroke();cx.setLineDash([]);
    var _cmx=(_mp.x+_cn.x)/2,_cmy=(_mp.y+_cn.y)/2;
    var _cmMM=_clen/ppm*1000;var _cmTxt=_cmMM>=1000?(_cmMM/1000).toFixed(2)+'m':Math.round(_cmMM)+'mm';
    var _cnx=-_cuy,_cny=_cux;var _coff=6/zm;
    var _cdfs=Math.max(3,ductSubLabelSize/zm);
    cx.font='bold '+_cdfs+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
    var _ctw=cx.measureText(_cmTxt).width+4/zm;var _cth=_cdfs+2/zm;
    cx.fillStyle='rgba(255,255,255,0.85)';cx.fillRect(_cmx+_cnx*_coff-_ctw/2,_cmy+_cny*_coff-_cth/2,_ctw,_cth);
    cx.fillStyle=_cni===0?'#2E7D32':'rgba(46,125,50,0.6)';cx.fillText(_cmTxt,_cmx+_cnx*_coff,_cmy+_cny*_coff);
  }
}

// ═══════════════════════════════════════════════════════════════════════
// UNIVERSAL PIPE/DUCT CENTERLINE ALIGNMENT — works during ALL placement
// Shows: perpendicular drop line + distance to nearest pipe/duct,
// open-end highlighting, distance to open ends, snap guides
// Active for: fixture, valve, item, elec, lv, fireValve, paste, pendIT
// ═══════════════════════════════════════════════════════════════════════
// V9.23: Added revitCopy, copyDistance + M-Copy/Group-Copy modes for alignment during copy
var _isCopyPlacing=(typeof _mCopyMode!=='undefined'&&_mCopyMode)||(typeof _grpCopyMode!=='undefined'&&_grpCopyMode);
var _isPlacing = (tool.t==='fixture'||tool.t==='valve'||tool.t==='fireValve'||tool.t==='paste'||
  tool.t==='revitCopy'||tool.t==='copyDistance'||_isCopyPlacing||
  tool.t==='elec_socket'||tool.t==='elec_light'||tool.t==='elec_db'||tool.t==='elec_condfit'||
  tool.t==='elec_jb'||tool.t==='elec_floorpanel'||tool.t==='lv_device'||
  tool.t==='ctray_junction'||tool.t==='trunk_junction'||tool.t==='place_ups'||
  tool.t==='term'||tool.t==='fit'||tool.t==='eq'||tool.t==='vav'||tool.t==='flex'||!!pendIT);
if(_isPlacing && _mp && typeof _nearPtOnSeg==='function'){

  // Determine whether this fixture type connects to pipes or ducts
  var _wantsPipe=false, _wantsDuct=false;
  if(tool.t==='fixture'&&tool.s&&PLUMB_FIX[tool.s]){
    _wantsPipe=true; // sprinklers, plumbing fixtures → pipes
    if(PLUMB_FIX[tool.s].cat==='hvac') _wantsDuct=true;
  }
  if(tool.t==='valve'||tool.t==='fireValve') _wantsPipe=true;
  if(tool.t==='term'||tool.t==='fit'||tool.t==='eq'||tool.t==='vav'||tool.t==='flex') _wantsDuct=true;
  if(pendIT) _wantsDuct=true; // HVAC items → ducts
  if(tool.t==='elec_socket'||tool.t==='elec_light'||tool.t==='elec_db'||
     tool.t==='elec_condfit'||tool.t==='elec_jb'||tool.t==='elec_floorpanel'||
     tool.t==='lv_device'||tool.t==='ctray_junction'||tool.t==='trunk_junction'||
     tool.t==='place_ups'){
    _wantsPipe=true; _wantsDuct=true; // electrical/LV → check both
  }
  if(tool.t==='paste'){_wantsPipe=true;_wantsDuct=true;}

  var _pdSnapThresh = 15/zm; // perpendicular snap threshold
  var _pdMaxSearch  = 250/zm; // max search radius for pipes/ducts
  var _pdBestPipe=null, _pdBestPipeDist=_pdMaxSearch, _pdBestPipeProj=null;
  var _pdBestDuct=null, _pdBestDuctDist=_pdMaxSearch, _pdBestDuctProj=null;

  // ── Find nearest PIPE centerline ──
  if(_wantsPipe && PP && PP.length>0){
    for(var _pi=0;_pi<PP.length;_pi++){
      var _pp=PP[_pi];
      if(!_pp||!_pp.start||!_pp.end)continue;
      var _pproj=_nearPtOnSeg(_mp.x,_mp.y,_pp.start.x,_pp.start.y,_pp.end.x,_pp.end.y);
      if(_pproj.dist<_pdBestPipeDist){
        _pdBestPipeDist=_pproj.dist; _pdBestPipeProj=_pproj; _pdBestPipe=_pp;
      }
    }
  }

  // ── Find nearest DUCT centerline ──
  if(_wantsDuct && D && D.length>0){
    for(var _di=0;_di<D.length;_di++){
      var _dd=D[_di];
      if(!_dd||!_dd.start||!_dd.end)continue;
      var _dproj=_nearPtOnSeg(_mp.x,_mp.y,_dd.start.x,_dd.start.y,_dd.end.x,_dd.end.y);
      if(_dproj.dist<_pdBestDuctDist){
        _pdBestDuctDist=_dproj.dist; _pdBestDuctProj=_dproj; _pdBestDuct=_dd;
      }
    }
  }

  // ── Helper: draw one pipe/duct centerline alignment ──
  function _drawPlacementAlign(seg,proj,dist,isPipe){
    var col1 = isPipe ? '#1565C0' : '#E65100'; // primary color
    var col2 = isPipe ? '#2196F3' : '#FF9800'; // accent color
    var col3 = isPipe ? 'rgba(21,101,192,0.15)' : 'rgba(230,81,0,0.15)';
    var srcLabel = isPipe ? 'PIPE' : 'DUCT';
    var allSegs  = isPipe ? PP : D;

    // ── Perpendicular drop line (dashed) ──
    cx.strokeStyle=col1; cx.lineWidth=1.2/zm;
    cx.setLineDash([5/zm,3/zm]);
    cx.beginPath(); cx.moveTo(_mp.x,_mp.y); cx.lineTo(proj.x,proj.y); cx.stroke();
    cx.setLineDash([]);

    // ── Projection point diamond marker ──
    cx.fillStyle=col2;
    var dm=4.5/zm;
    cx.beginPath();
    cx.moveTo(proj.x,proj.y-dm); cx.lineTo(proj.x+dm,proj.y);
    cx.lineTo(proj.x,proj.y+dm); cx.lineTo(proj.x-dm,proj.y);
    cx.closePath(); cx.fill();

    // ── Right-angle indicator at projection point ──
    var _pdx=_mp.x-proj.x, _pdy=_mp.y-proj.y;
    var _pLen=Math.sqrt(_pdx*_pdx+_pdy*_pdy);
    if(_pLen>1){
      var _pux=_pdx/_pLen, _puy=_pdy/_pLen;
      var _sdx=seg.end.x-seg.start.x, _sdy=seg.end.y-seg.start.y;
      var _sLen=Math.sqrt(_sdx*_sdx+_sdy*_sdy);
      if(_sLen>1){
        var _tx=_sdx/_sLen, _ty=_sdy/_sLen;
        var sq=6/zm;
        cx.strokeStyle=col1; cx.lineWidth=0.7/zm;
        cx.beginPath();
        cx.moveTo(proj.x+_pux*sq, proj.y+_puy*sq);
        cx.lineTo(proj.x+_pux*sq+_tx*sq, proj.y+_puy*sq+_ty*sq);
        cx.lineTo(proj.x+_tx*sq, proj.y+_ty*sq);
        cx.stroke();
      }
    }

    // ── Distance label at midpoint ──
    var _mx=(_mp.x+proj.x)/2, _my=(_mp.y+proj.y)/2;
    var _distMM=dist/ppm*1000;
    var _distTxt=_distMM>=1000?(_distMM/1000).toFixed(2)+'m':Math.round(_distMM)+'mm';
    var _fs=Math.max(5,5.5/zm);
    cx.font='bold '+_fs+'px JetBrains Mono';
    cx.textAlign='center'; cx.textBaseline='middle';
    var _tw=cx.measureText(_distTxt).width+8/zm;
    var _th=_fs+5/zm;
    // Offset perpendicular to line
    var _nx2=0,_ny2=-9/zm;
    if(_pLen>1){_nx2=-(_mp.y-proj.y)/_pLen*9/zm; _ny2=(_mp.x-proj.x)/_pLen*9/zm;}
    // Background pill
    cx.fillStyle='rgba(255,255,255,0.93)';
    cx.fillRect(_mx+_nx2-_tw/2, _my+_ny2-_th/2, _tw, _th);
    cx.strokeStyle=col1; cx.lineWidth=lwMed();
    cx.strokeRect(_mx+_nx2-_tw/2, _my+_ny2-_th/2, _tw, _th);
    cx.fillStyle=col1;
    cx.fillText(_distTxt, _mx+_nx2, _my+_ny2);

    // ── Dimension arrows ──
    if(_pLen>10/zm){
      var arSz=3.5/zm;
      cx.fillStyle=col1;
      cx.beginPath();
      cx.moveTo(_mp.x,_mp.y);
      cx.lineTo(_mp.x-(_pdx/_pLen)*arSz+(_pdy/_pLen)*arSz/2, _mp.y-(_pdy/_pLen)*arSz-(_pdx/_pLen)*arSz/2);
      cx.lineTo(_mp.x-(_pdx/_pLen)*arSz-(_pdy/_pLen)*arSz/2, _mp.y-(_pdy/_pLen)*arSz+(_pdx/_pLen)*arSz/2);
      cx.closePath(); cx.fill();
      cx.beginPath();
      cx.moveTo(proj.x,proj.y);
      cx.lineTo(proj.x+(_pdx/_pLen)*arSz+(_pdy/_pLen)*arSz/2, proj.y+(_pdy/_pLen)*arSz-(_pdx/_pLen)*arSz/2);
      cx.lineTo(proj.x+(_pdx/_pLen)*arSz-(_pdy/_pLen)*arSz/2, proj.y+(_pdy/_pLen)*arSz+(_pdx/_pLen)*arSz/2);
      cx.closePath(); cx.fill();
    }

    // ── Snap guide: if cursor is very close to centerline, show SNAP indicator ──
    if(dist < _pdSnapThresh){
      cx.fillStyle=col2; cx.globalAlpha=0.2;
      cx.beginPath(); cx.arc(proj.x,proj.y,8/zm,0,Math.PI*2); cx.fill();
      cx.globalAlpha=1.0;
      cx.fillStyle=col1; cx.font='bold '+Math.max(4,4.5/zm)+'px JetBrains Mono';
      cx.textAlign='left'; cx.textBaseline='bottom';
      cx.fillText('⊥ SNAP '+srcLabel, proj.x+6/zm, proj.y-3/zm);
    }

    // ── Highlight pipe/duct tag near projection point ──
    if(seg.tag){
      cx.font=Math.max(4,4/zm)+'px JetBrains Mono';
      cx.fillStyle=col2; cx.globalAlpha=0.7;
      cx.textAlign='center'; cx.textBaseline='top';
      cx.fillText(seg.tag, proj.x, proj.y+5/zm);
      cx.globalAlpha=1.0;
    }

    // ── Highlight OPEN ends of this pipe/duct + distance ──
    for(var _ei=0;_ei<2;_ei++){
      var _ep = _ei===0 ? seg.start : seg.end;
      if(!_ep)continue;
      var _eDist=Math.sqrt((_mp.x-_ep.x)*(_mp.x-_ep.x)+(_mp.y-_ep.y)*(_mp.y-_ep.y));
      if(_eDist > 300/zm) continue;
      if(typeof _isOpenEnd==='function' && _isOpenEnd(seg,_ei,allSegs)){
        // Green pulsing ring at open end
        cx.strokeStyle='#00C853'; cx.lineWidth=2.2/zm;
        cx.setLineDash([3/zm,2/zm]);
        cx.beginPath(); cx.arc(_ep.x,_ep.y,7/zm,0,Math.PI*2); cx.stroke();
        cx.setLineDash([]);
        // Inner solid dot
        cx.fillStyle='rgba(0,200,83,0.3)';
        cx.beginPath(); cx.arc(_ep.x,_ep.y,4/zm,0,Math.PI*2); cx.fill();
        // "OPEN" label
        cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';
        cx.fillStyle='#00C853'; cx.textAlign='center'; cx.textBaseline='bottom';
        cx.fillText('⊙ OPEN',_ep.x,_ep.y-8/zm);
        // Dashed green line from cursor to open end
        cx.strokeStyle='rgba(0,200,83,0.5)'; cx.lineWidth=0.9/zm;
        cx.setLineDash([4/zm,4/zm]);
        cx.beginPath(); cx.moveTo(_mp.x,_mp.y); cx.lineTo(_ep.x,_ep.y); cx.stroke();
        cx.setLineDash([]);
        // Distance to open end
        var _eDistMM=_eDist/ppm*1000;
        var _eTxt=_eDistMM>=1000?(_eDistMM/1000).toFixed(2)+'m':Math.round(_eDistMM)+'mm';
        var _emx=(_mp.x+_ep.x)/2, _emy=(_mp.y+_ep.y)/2;
        cx.font='bold '+Math.max(4,4.5/zm)+'px JetBrains Mono';
        var _etw=cx.measureText(_eTxt).width+5/zm;
        cx.fillStyle='rgba(255,255,255,0.88)';
        cx.fillRect(_emx-_etw/2, _emy-4.5/zm, _etw, 9/zm);
        cx.strokeStyle='#00C853'; cx.lineWidth=0.4/zm;
        cx.strokeRect(_emx-_etw/2, _emy-4.5/zm, _etw, 9/zm);
        cx.fillStyle='#00C853'; cx.textAlign='center'; cx.textBaseline='middle';
        cx.fillText(_eTxt, _emx, _emy);
      }
    }

    // ── Also highlight ALL nearby open ends (not just on nearest segment) ──
    var _openEndSearchR = 180/zm;
    for(var _oi=0;_oi<allSegs.length;_oi++){
      var _oSeg=allSegs[_oi];
      if(_oSeg===seg || _oSeg.id===seg.id)continue;
      if(!_oSeg.start||!_oSeg.end)continue;
      for(var _oei=0;_oei<2;_oei++){
        var _oep=_oei===0?_oSeg.start:_oSeg.end;
        var _odist=Math.sqrt((_mp.x-_oep.x)*(_mp.x-_oep.x)+(_mp.y-_oep.y)*(_mp.y-_oep.y));
        if(_odist>_openEndSearchR)continue;
        if(typeof _isOpenEnd==='function' && _isOpenEnd(_oSeg,_oei,allSegs)){
          // Lighter open-end ring for non-nearest segments
          cx.strokeStyle='rgba(0,200,83,0.35)'; cx.lineWidth=1.5/zm;
          cx.setLineDash([2/zm,2/zm]);
          cx.beginPath(); cx.arc(_oep.x,_oep.y,5/zm,0,Math.PI*2); cx.stroke();
          cx.setLineDash([]);
          // Distance
          var _oDMM=_odist/ppm*1000;
          var _oTxt=_oDMM>=1000?(_oDMM/1000).toFixed(1)+'m':Math.round(_oDMM)+'mm';
          cx.font=Math.max(3.5,3.5/zm)+'px JetBrains Mono';
          cx.fillStyle='rgba(0,200,83,0.55)'; cx.textAlign='center'; cx.textBaseline='top';
          cx.fillText(_oTxt,_oep.x,_oep.y+6/zm);
        }
      }
    }
  }

  // ── Draw PIPE alignment if found ──
  if(_pdBestPipe && _pdBestPipeProj && _pdBestPipeDist>2/zm){
    _drawPlacementAlign(_pdBestPipe, _pdBestPipeProj, _pdBestPipeDist, true);
  }
  // ── Draw DUCT alignment if found ──
  if(_pdBestDuct && _pdBestDuctProj && _pdBestDuctDist>2/zm){
    _drawPlacementAlign(_pdBestDuct, _pdBestDuctProj, _pdBestDuctDist, false);
  }

  // ── PIPE/DUCT CENTERLINE SNAP: nudge cursor onto centerline if very close ──
  // This enables easy placement directly on the pipe/duct
  if(_pdBestPipe && _pdBestPipeDist < _pdSnapThresh && _pdBestPipeProj){
    // Snap perpendicular to pipe
    if(!_pdBestPipeProj.atEnd){
      window._pipeSnapX = _pdBestPipeProj.x;
      window._pipeSnapY = _pdBestPipeProj.y;
    }
  } else { delete window._pipeSnapX; delete window._pipeSnapY; }

  if(_pdBestDuct && _pdBestDuctDist < _pdSnapThresh && _pdBestDuctProj){
    if(!_pdBestDuctProj.atEnd){
      window._ductSnapX = _pdBestDuctProj.x;
      window._ductSnapY = _pdBestDuctProj.y;
    }
  } else { delete window._ductSnapX; delete window._ductSnapY; }
}

// ═══ FREEHAND FC DRAWING — track points during drag ═══
if(archDrawMode==='fc_freehand'&&window._fcFreehandActive&&window._fcFreehandPts){
  window._fcFreehandPts.push({x:_mp.x,y:_mp.y});
  // Draw live trail
  if(window._fcFreehandPts.length>1){
    cx.save();cx.strokeStyle='#7B1FA2';cx.lineWidth=2/zm;cx.setLineDash([3/zm,2/zm]);
    cx.beginPath();
    window._fcFreehandPts.forEach(function(pt,i){i===0?cx.moveTo(pt.x,pt.y):cx.lineTo(pt.x,pt.y);});
    cx.stroke();cx.setLineDash([]);
    // Fill preview
    if(window._fcFreehandPts.length>4){
      cx.beginPath();
      window._fcFreehandPts.forEach(function(pt,i){i===0?cx.moveTo(pt.x,pt.y):cx.lineTo(pt.x,pt.y);});
      cx.closePath();
      cx.fillStyle=archCurrentProps.color||'rgba(200,180,255,0.2)';cx.globalAlpha=0.3;cx.fill();cx.globalAlpha=1;
    }
    cx.restore();
  }
}
// ═══ ARCH WALL/PARTITION/GLAZING RUBBER BAND ═══
if(archDrawMode&&(archDrawMode==='wall'||archDrawMode==='partition'||archDrawMode==='glazing')&&archDrawPts.length===1){
  var _aSnap=oSnap(_mp.x,_mp.y,25);
  var _aEp=_aSnap?{x:_aSnap.x,y:_aSnap.y}:_mp;
  // ★ Apply ortho mode — lock to H/V from start point
  if(orthoMode){
    var _aOdx=_aEp.x-archDrawPts[0].x,_aOdy=_aEp.y-archDrawPts[0].y;
    if(Math.abs(_aOdx)>=Math.abs(_aOdy)){_aEp.y=archDrawPts[0].y;}
    else{_aEp.x=archDrawPts[0].x;}
  }
  // ★ ALIGNMENT GUIDES — snap to existing wall endpoints H/V
  var _alignThresh=8/zm;var _alignFound=[];
  if(typeof ARCH_WALLS!=='undefined')ARCH_WALLS.forEach(function(aw){
    [aw.p1,aw.p2].forEach(function(ap){
      if(Math.abs(ap.x-archDrawPts[0].x)<0.5&&Math.abs(ap.y-archDrawPts[0].y)<0.5)return;// skip self
      // Horizontal alignment to endpoint
      if(Math.abs(_aEp.y-ap.y)<_alignThresh){_aEp.y=ap.y;_alignFound.push({type:'H',x:ap.x,y:ap.y});}
      // Vertical alignment to endpoint
      if(Math.abs(_aEp.x-ap.x)<_alignThresh){_aEp.x=ap.x;_alignFound.push({type:'V',x:ap.x,y:ap.y});}
    });
  });
  // Draw alignment guide lines
  if(_alignFound.length){
    cx.save();cx.strokeStyle='rgba(0,230,118,0.6)';cx.lineWidth=0.7/zm;cx.setLineDash([4/zm,3/zm]);
    _alignFound.forEach(function(ag){
      if(ag.type==='H'){cx.beginPath();cx.moveTo(Math.min(ag.x,_aEp.x,archDrawPts[0].x)-60/zm,ag.y);cx.lineTo(Math.max(ag.x,_aEp.x,archDrawPts[0].x)+60/zm,ag.y);cx.stroke();}
      else{cx.beginPath();cx.moveTo(ag.x,Math.min(ag.y,_aEp.y,archDrawPts[0].y)-60/zm);cx.lineTo(ag.x,Math.max(ag.y,_aEp.y,archDrawPts[0].y)+60/zm);cx.stroke();}
      // Diamond marker at aligned point
      cx.fillStyle='#00E676';cx.beginPath();cx.moveTo(ag.x,ag.y-3/zm);cx.lineTo(ag.x+3/zm,ag.y);cx.lineTo(ag.x,ag.y+3/zm);cx.lineTo(ag.x-3/zm,ag.y);cx.closePath();cx.fill();
    });
    cx.setLineDash([]);cx.restore();
  }
  // Snap indicator
  if(_aSnap){cx.lineWidth=2.5/zm;cx.strokeStyle='#00E676';cx.beginPath();cx.arc(_aSnap.x,_aSnap.y,6/zm,0,Math.PI*2);cx.stroke();}
  var _aDx=_aEp.x-archDrawPts[0].x,_aDy=_aEp.y-archDrawPts[0].y;
  var _aLen=Math.sqrt(_aDx*_aDx+_aDy*_aDy);
  if(_aLen>2){
    var _aUx=_aDx/_aLen,_aUy=_aDy/_aLen;
    var _aNx=-_aUy,_aNy=_aUx;
    var _aThkPx=(archCurrentProps.thk||200)/1000*ppm;
    var _aHalf=_aThkPx/2;
    // Wall body preview
    cx.globalAlpha=0.4;
    cx.fillStyle=archCurrentProps.color||'#A0522D';
    cx.strokeStyle=archDrawMode==='glazing'?'#0277BD':archDrawMode==='partition'?'#795548':'#3E2723';
    cx.lineWidth=1.5/zm;
    if(archDrawMode==='partition'){cx.setLineDash([4/zm,3/zm]);}
    cx.beginPath();
    cx.moveTo(archDrawPts[0].x+_aNx*_aHalf,archDrawPts[0].y+_aNy*_aHalf);
    cx.lineTo(_aEp.x+_aNx*_aHalf,_aEp.y+_aNy*_aHalf);
    cx.lineTo(_aEp.x-_aNx*_aHalf,_aEp.y-_aNy*_aHalf);
    cx.lineTo(archDrawPts[0].x-_aNx*_aHalf,archDrawPts[0].y-_aNy*_aHalf);
    cx.closePath();cx.fill();cx.stroke();cx.setLineDash([]);
    cx.globalAlpha=1.0;
    // Center line
    cx.strokeStyle=archDrawMode==='glazing'?'#01579B':'#5D4037';cx.lineWidth=lwMed();
    cx.setLineDash([3/zm,3/zm]);cx.beginPath();
    cx.moveTo(archDrawPts[0].x,archDrawPts[0].y);cx.lineTo(_aEp.x,_aEp.y);cx.stroke();cx.setLineDash([]);
    // ★ DIMENSION LINES — Professional CAD-style with tick marks
    var _dimOff=_aHalf+10/zm; // Offset from wall center
    var _dp1x=archDrawPts[0].x+_aNx*_dimOff,_dp1y=archDrawPts[0].y+_aNy*_dimOff;
    var _dp2x=_aEp.x+_aNx*_dimOff,_dp2y=_aEp.y+_aNy*_dimOff;
    cx.strokeStyle='#E65100';cx.lineWidth=lwMed();
    // Extension lines (perpendicular from wall to dim line)
    cx.beginPath();cx.moveTo(archDrawPts[0].x+_aNx*(_aHalf+2/zm),archDrawPts[0].y+_aNy*(_aHalf+2/zm));cx.lineTo(_dp1x+_aNx*(3/zm),_dp1y+_aNy*(3/zm));cx.stroke();
    cx.beginPath();cx.moveTo(_aEp.x+_aNx*(_aHalf+2/zm),_aEp.y+_aNy*(_aHalf+2/zm));cx.lineTo(_dp2x+_aNx*(3/zm),_dp2y+_aNy*(3/zm));cx.stroke();
    // Dimension line
    cx.beginPath();cx.moveTo(_dp1x,_dp1y);cx.lineTo(_dp2x,_dp2y);cx.stroke();
    // Tick marks at both ends (45° slash)
    var _tk=3/zm;
    cx.lineWidth=1/zm;
    cx.beginPath();cx.moveTo(_dp1x-_aUx*_tk-_aNx*_tk,_dp1y-_aUy*_tk-_aNy*_tk);cx.lineTo(_dp1x+_aUx*_tk+_aNx*_tk,_dp1y+_aUy*_tk+_aNy*_tk);cx.stroke();
    cx.beginPath();cx.moveTo(_dp2x-_aUx*_tk-_aNx*_tk,_dp2y-_aUy*_tk-_aNy*_tk);cx.lineTo(_dp2x+_aUx*_tk+_aNx*_tk,_dp2y+_aUy*_tk+_aNy*_tk);cx.stroke();
    // ★ COMPREHENSIVE DIMENSION LABEL
    var _aLenMM=_aLen/ppm*1000;
    var _aLenTxt=_aLenMM>=1000?(_aLenMM/1000).toFixed(2)+'m':Math.round(_aLenMM)+'mm';
    var _aAng=Math.atan2(_aDy,_aDx)*180/Math.PI;if(_aAng<0)_aAng+=360;
    var _aHt=(archCurrentProps.height||ARCH_FLOOR_HT.clearHeight)/1000;
    var _aWallArea=(_aLenMM/1000)*_aHt;
    var _dimLbl=_aLenTxt+' | '+archCurrentProps.thk+'mm | '+_aAng.toFixed(1)+'°';
    var _dimLbl2='H:'+_aHt.toFixed(1)+'m | Area:'+_aWallArea.toFixed(2)+'m²';
    var _dmx=(_dp1x+_dp2x)/2,_dmy=(_dp1y+_dp2y)/2;
    var _afs=Math.max(3,ductSubLabelSize/zm);
    cx.font='bold '+_afs+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
    var _dtw=Math.max(cx.measureText(_dimLbl).width,cx.measureText(_dimLbl2).width)+10/zm;
    // Background box
    cx.fillStyle='rgba(255,255,255,0.95)';
    cx.fillRect(_dmx-_dtw/2,_dmy-_afs-2/zm,_dtw,_afs*2.4+4/zm);
    cx.strokeStyle='#E65100';cx.lineWidth=lwThin();cx.strokeRect(_dmx-_dtw/2,_dmy-_afs-2/zm,_dtw,_afs*2.4+4/zm);
    // Text: line 1 = length | thk | angle
    cx.fillStyle='#E65100';
    cx.fillText(_dimLbl,_dmx,_dmy-_afs*0.4);
    // Text: line 2 = height | area
    cx.font=(_afs*0.85)+'px "JetBrains Mono"';
    cx.fillStyle='#5D4037';
    cx.fillText(_dimLbl2,_dmx,_dmy+_afs*0.55);
    // Start point marker
    cx.fillStyle='#E65100';cx.beginPath();cx.arc(archDrawPts[0].x,archDrawPts[0].y,3/zm,0,Math.PI*2);cx.fill();
    // End point marker
    cx.fillStyle='#E65100';cx.beginPath();cx.arc(_aEp.x,_aEp.y,3/zm,0,Math.PI*2);cx.fill();
    // ★ Ortho guide lines when ortho is active
    if(orthoMode){
      cx.save();cx.strokeStyle='rgba(76,175,80,0.4)';cx.lineWidth=lwMed();cx.setLineDash([6/zm,4/zm]);
      cx.beginPath();cx.moveTo(archDrawPts[0].x-200/zm,archDrawPts[0].y);cx.lineTo(archDrawPts[0].x+200/zm,archDrawPts[0].y);cx.stroke();
      cx.beginPath();cx.moveTo(archDrawPts[0].x,archDrawPts[0].y-200/zm);cx.lineTo(archDrawPts[0].x,archDrawPts[0].y+200/zm);cx.stroke();
      cx.setLineDash([]);cx.restore();
    }
  }
}
// ═══ ARCH SHAPE TOOL PREVIEWS (non-line draw tools) ═══
if(archDrawMode&&(archDrawMode==='wall'||archDrawMode==='partition'||archDrawMode==='glazing')
  &&archDrawShape!=='line'&&archShapePts.length>=1){
  var _sSnap=oSnap(_mp.x,_mp.y,25);
  var _sEp=_sSnap?{x:_sSnap.x,y:_sSnap.y}:{x:_mp.x,y:_mp.y};
  if(orthoMode&&archShapePts.length>=1&&(archDrawShape==='rect')){
    // For rect, no ortho needed — corners define the shape
  }
  // Snap indicator
  if(_sSnap){cx.lineWidth=2.5/zm;cx.strokeStyle='#00E676';cx.beginPath();cx.arc(_sSnap.x,_sSnap.y,6/zm,0,Math.PI*2);cx.stroke();}
  var _prPts=null,_prClosed=false;
  switch(archDrawShape){
    case 'rect':
      if(archShapePts.length===1){
        var _rc1=archShapePts[0];
        _prPts=[{x:_rc1.x,y:_rc1.y},{x:_sEp.x,y:_rc1.y},{x:_sEp.x,y:_sEp.y},{x:_rc1.x,y:_sEp.y}];
        _prClosed=true;
      } break;
    case 'polygon5': case 'polygon6':
      if(archShapePts.length===1){
        var _pSides=archDrawShape==='polygon5'?5:6;
        var _pCtr=archShapePts[0];
        var _pR=Math.sqrt((_sEp.x-_pCtr.x)**2+(_sEp.y-_pCtr.y)**2);
        var _pSa=Math.atan2(_sEp.y-_pCtr.y,_sEp.x-_pCtr.x);
        _prPts=[];
        for(var _pi=0;_pi<_pSides;_pi++){var _pa=_pSa+_pi*2*Math.PI/_pSides;_prPts.push({x:_pCtr.x+_pR*Math.cos(_pa),y:_pCtr.y+_pR*Math.sin(_pa)});}
        _prClosed=true;
      } break;
    case 'circle':
      if(archShapePts.length===1){
        var _cCtr=archShapePts[0];
        var _cR=Math.sqrt((_sEp.x-_cCtr.x)**2+(_sEp.y-_cCtr.y)**2);
        var _cSegs=Math.max(24,Math.min(72,Math.round(_cR*ppm/50)));
        _prPts=[];
        for(var _ci=0;_ci<_cSegs;_ci++){var _ca=_ci*2*Math.PI/_cSegs;_prPts.push({x:_cCtr.x+_cR*Math.cos(_ca),y:_cCtr.y+_cR*Math.sin(_ca)});}
        _prClosed=true;
      } break;
    case 'arc2pt':
      if(archShapePts.length===1){
        _prPts=[archShapePts[0],_sEp];
      } else if(archShapePts.length===2){
        var _aC=_archCircumCenter(archShapePts[0],archShapePts[1],_sEp);
        if(_aC){var _aR=Math.sqrt((archShapePts[0].x-_aC.x)**2+(archShapePts[0].y-_aC.y)**2);
          var _aA1=Math.atan2(archShapePts[0].y-_aC.y,archShapePts[0].x-_aC.x);
          var _aA2=Math.atan2(archShapePts[1].y-_aC.y,archShapePts[1].x-_aC.x);
          _prPts=_archArcSegments(_aC,_aR,_aA1,_aA2,_sEp);
        } else {_prPts=[archShapePts[0],archShapePts[1]];}
      } break;
    case 'arcctr':
      if(archShapePts.length===1){
        // Show radius line from center
        _prPts=[archShapePts[0],_sEp];
      } else if(archShapePts.length===2){
        var _acR=Math.sqrt((archShapePts[1].x-archShapePts[0].x)**2+(archShapePts[1].y-archShapePts[0].y)**2);
        var _acA1=Math.atan2(archShapePts[1].y-archShapePts[0].y,archShapePts[1].x-archShapePts[0].x);
        var _acA2=Math.atan2(_sEp.y-archShapePts[0].y,_sEp.x-archShapePts[0].x);
        _prPts=_archArcSegments(archShapePts[0],_acR,_acA1,_acA2,null);
      } break;
    case 'arctan':
      if(archShapePts.length===0){
        var _atLast=ARCH_WALLS.length?ARCH_WALLS[ARCH_WALLS.length-1]:null;
        if(_atLast){_prPts=[{x:_atLast.p2.x,y:_atLast.p2.y},_sEp];}
      } break;
    case 'ellipse':
      if(archShapePts.length===1){
        _prPts=[archShapePts[0],_sEp]; // Major axis preview
      } else if(archShapePts.length===2){
        var _eCtr=archShapePts[0],_eMaj=archShapePts[1];
        var _eRx=Math.sqrt((_eMaj.x-_eCtr.x)**2+(_eMaj.y-_eCtr.y)**2);
        var _eRot=Math.atan2(_eMaj.y-_eCtr.y,_eMaj.x-_eCtr.x);
        var _eRy=_archPtToLineDistance(_sEp,_eCtr,_eMaj);if(_eRy<1)_eRy=1;
        var _eSegs=Math.max(24,Math.min(72,Math.round(Math.max(_eRx,_eRy)*ppm/50)));
        _prPts=_archEllipseSegments(_eCtr,_eRx,_eRy,_eRot,0,2*Math.PI,_eSegs);
        _prClosed=true;
      } break;
    case 'parellipse':
      if(archShapePts.length===1){_prPts=[archShapePts[0],_sEp];}
      else if(archShapePts.length===2){
        var _peCtr=archShapePts[0],_peMaj=archShapePts[1];
        var _peRx=Math.sqrt((_peMaj.x-_peCtr.x)**2+(_peMaj.y-_peCtr.y)**2);
        var _peRot=Math.atan2(_peMaj.y-_peCtr.y,_peMaj.x-_peCtr.x);
        var _peRy=_archPtToLineDistance(_sEp,_peCtr,_peMaj);if(_peRy<1)_peRy=1;
        var _peSegs=Math.max(24,Math.min(48,Math.round(Math.max(_peRx,_peRy)*ppm/50)));
        _prPts=_archEllipseSegments(_peCtr,_peRx,_peRy,_peRot,0,2*Math.PI,_peSegs);
        _prClosed=true;
      } else if(archShapePts.length>=3&&archShapePts.length<=4){
        var _pe2Ctr=archShapePts[0],_pe2Maj=archShapePts[1],_pe2Min=archShapePts[2];
        var _pe2Rx=Math.sqrt((_pe2Maj.x-_pe2Ctr.x)**2+(_pe2Maj.y-_pe2Ctr.y)**2);
        var _pe2Rot=Math.atan2(_pe2Maj.y-_pe2Ctr.y,_pe2Maj.x-_pe2Ctr.x);
        var _pe2Ry=_archPtToLineDistance(_pe2Min,_pe2Ctr,_pe2Maj);if(_pe2Ry<1)_pe2Ry=1;
        var _pe2A1=archShapePts.length===4?Math.atan2(archShapePts[3].y-_pe2Ctr.y,archShapePts[3].x-_pe2Ctr.x)-_pe2Rot:0;
        var _pe2A2=Math.atan2(_sEp.y-_pe2Ctr.y,_sEp.x-_pe2Ctr.x)-_pe2Rot;
        if(archShapePts.length===3)_pe2A1=_pe2A2; // Preview from start angle
        var _pe2Segs=Math.max(12,Math.min(48,Math.round(Math.max(_pe2Rx,_pe2Ry)*ppm/80)));
        _prPts=_archEllipseSegments(_pe2Ctr,_pe2Rx,_pe2Ry,_pe2Rot,_pe2A1,_pe2A2,_pe2Segs);
      } break;
    case 'pickline':
      // Highlight nearest PL_VECTORS line
      if(typeof PL_VECTORS!=='undefined'&&PL_VECTORS&&PL_VECTORS.length){
        var _plBest=null,_plBestD=30/zm;
        PL_VECTORS.forEach(function(v){var d=_archPtToSeg(_sEp,v.p1,v.p2);if(d<_plBestD){_plBestD=d;_plBest=v;}});
        if(_plBest){
          cx.save();cx.strokeStyle='#FF6D00';cx.lineWidth=3/zm;cx.setLineDash([4/zm,2/zm]);
          cx.beginPath();cx.moveTo(_plBest.p1.x,_plBest.p1.y);cx.lineTo(_plBest.p2.x,_plBest.p2.y);cx.stroke();
          cx.setLineDash([]);cx.restore();
        }
      } break;
    case 'pickface':
      // Highlight detected boundary
      if(typeof PL_VECTORS!=='undefined'&&PL_VECTORS&&PL_VECTORS.length){
        var _pfBound=_archFindEnclosedBoundary(_sEp,PL_VECTORS);
        if(_pfBound&&_pfBound.length>=3){
          cx.save();cx.fillStyle='rgba(255,109,0,0.15)';cx.strokeStyle='#FF6D00';cx.lineWidth=2/zm;cx.setLineDash([4/zm,2/zm]);
          cx.beginPath();cx.moveTo(_pfBound[0].x,_pfBound[0].y);
          for(var _pfi=1;_pfi<_pfBound.length;_pfi++)cx.lineTo(_pfBound[_pfi].x,_pfBound[_pfi].y);
          cx.closePath();cx.fill();cx.stroke();cx.setLineDash([]);cx.restore();
        }
      } break;
  }
  // Render preview polyline with wall thickness
  if(_prPts&&_prPts.length>=2){
    var _prThkPx=(archCurrentProps.thk||200)/1000*ppm;
    var _prHalf=_prThkPx/2;
    cx.save();cx.globalAlpha=0.35;
    cx.fillStyle=archCurrentProps.color||'#A0522D';
    cx.strokeStyle=archDrawMode==='glazing'?'#0277BD':archDrawMode==='partition'?'#795548':'#3E2723';
    cx.lineWidth=1.5/zm;
    if(archDrawMode==='partition')cx.setLineDash([4/zm,3/zm]);
    // Draw each segment as a thick wall body
    var _prN=_prClosed?_prPts.length:_prPts.length-1;
    for(var _pri=0;_pri<_prN;_pri++){
      var _prA=_prPts[_pri],_prB=_prPts[(_pri+1)%_prPts.length];
      var _prDx=_prB.x-_prA.x,_prDy=_prB.y-_prA.y;
      var _prL=Math.sqrt(_prDx*_prDx+_prDy*_prDy);
      if(_prL<0.1)continue;
      var _prUx=_prDx/_prL,_prUy=_prDy/_prL;
      var _prNx=-_prUy,_prNy=_prUx;
      cx.beginPath();
      cx.moveTo(_prA.x+_prNx*_prHalf,_prA.y+_prNy*_prHalf);
      cx.lineTo(_prB.x+_prNx*_prHalf,_prB.y+_prNy*_prHalf);
      cx.lineTo(_prB.x-_prNx*_prHalf,_prB.y-_prNy*_prHalf);
      cx.lineTo(_prA.x-_prNx*_prHalf,_prA.y-_prNy*_prHalf);
      cx.closePath();cx.fill();cx.stroke();
    }
    cx.setLineDash([]);cx.globalAlpha=1.0;
    // Center line (dashed)
    cx.strokeStyle=archDrawMode==='glazing'?'#01579B':'#5D4037';cx.lineWidth=lwMed();
    cx.setLineDash([3/zm,3/zm]);cx.beginPath();
    cx.moveTo(_prPts[0].x,_prPts[0].y);
    for(var _prj=1;_prj<_prPts.length;_prj++)cx.lineTo(_prPts[_prj].x,_prPts[_prj].y);
    if(_prClosed)cx.lineTo(_prPts[0].x,_prPts[0].y);
    cx.stroke();cx.setLineDash([]);
    // Dimension label: total perimeter/length
    var _prTotalLen=0;
    for(var _prk=0;_prk<_prN;_prk++){
      var _prA2=_prPts[_prk],_prB2=_prPts[(_prk+1)%_prPts.length];
      _prTotalLen+=Math.sqrt((_prB2.x-_prA2.x)**2+(_prB2.y-_prA2.y)**2);
    }
    var _prLenMM=_prTotalLen/ppm*1000;
    var _prLenTxt=_prLenMM>=1000?(_prLenMM/1000).toFixed(2)+'m':Math.round(_prLenMM)+'mm';
    // Show label near first point
    var _prLblX=_prPts[0].x+15/zm,_prLblY=_prPts[0].y-15/zm;
    var _prFs=Math.max(3,ductSubLabelSize/zm);
    cx.font='bold '+_prFs+'px "JetBrains Mono"';cx.textAlign='left';cx.textBaseline='middle';
    var _prLbl=archDrawShape.toUpperCase()+' | '+_prLenTxt+' | '+archCurrentProps.thk+'mm';
    var _prTw=cx.measureText(_prLbl).width+8/zm;
    cx.fillStyle='rgba(255,255,255,0.95)';cx.fillRect(_prLblX-2/zm,_prLblY-_prFs*0.7,_prTw,_prFs*1.4);
    cx.strokeStyle='#E65100';cx.lineWidth=lwThin();cx.strokeRect(_prLblX-2/zm,_prLblY-_prFs*0.7,_prTw,_prFs*1.4);
    cx.fillStyle='#E65100';cx.fillText(_prLbl,_prLblX,_prLblY);
    cx.restore();
  }
  // Draw placed click point markers
  cx.save();
  archShapePts.forEach(function(sp){
    cx.fillStyle='#E65100';cx.beginPath();cx.arc(sp.x,sp.y,3.5/zm,0,Math.PI*2);cx.fill();
    cx.strokeStyle='#fff';cx.lineWidth=1/zm;cx.beginPath();cx.arc(sp.x,sp.y,3.5/zm,0,Math.PI*2);cx.stroke();
  });
  // For polygon/circle: show center cross + radius line
  if((archDrawShape==='polygon5'||archDrawShape==='polygon6'||archDrawShape==='circle')&&archShapePts.length>=1){
    var _ctrP=archShapePts[0];
    cx.strokeStyle='#E65100';cx.lineWidth=lwThin();
    cx.beginPath();cx.moveTo(_ctrP.x-5/zm,_ctrP.y);cx.lineTo(_ctrP.x+5/zm,_ctrP.y);cx.stroke();
    cx.beginPath();cx.moveTo(_ctrP.x,_ctrP.y-5/zm);cx.lineTo(_ctrP.x,_ctrP.y+5/zm);cx.stroke();
    // Radius line to mouse
    cx.setLineDash([2/zm,2/zm]);cx.beginPath();cx.moveTo(_ctrP.x,_ctrP.y);cx.lineTo(_sEp.x,_sEp.y);cx.stroke();cx.setLineDash([]);
    // Radius label
    var _rLen=Math.sqrt((_sEp.x-_ctrP.x)**2+(_sEp.y-_ctrP.y)**2);
    var _rMM=_rLen/ppm*1000;var _rTxt='R='+(_rMM>=1000?(_rMM/1000).toFixed(2)+'m':Math.round(_rMM)+'mm');
    var _rMx=(_ctrP.x+_sEp.x)/2,_rMy=(_ctrP.y+_sEp.y)/2-8/zm;
    cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px "JetBrains Mono"';cx.textAlign='center';
    cx.fillStyle='#E65100';cx.fillText(_rTxt,_rMx,_rMy);
  }
  cx.restore();
}

// ═══ AREA SHAPE PREVIEW (circle/polygon/ellipse for floor/ceiling/cutout) ═══
if(areaMode==='shape'&&archShapePts.length>=1&&archDrawShape!=='rect'&&archDrawShape!=='poly'){
  cx.save();
  var _asColor=archDrawMode==='floor_opening'?'#D84315':archDrawMode==='ceiling_area'?'#7B1FA2':'#00695C';
  var _asFill=archDrawMode==='floor_opening'?'rgba(216,67,21,0.10)':archDrawMode==='ceiling_area'?'rgba(123,31,162,0.10)':'rgba(0,105,92,0.10)';
  // Generate preview points based on shape type
  var _asPrev=null,_asClosed=false;
  if((archDrawShape==='polygon5'||archDrawShape==='polygon6'||archDrawShape==='circle')&&archShapePts.length===1){
    // Preview with mouse as radius point
    var _asCtr=archShapePts[0],_asRad=Math.sqrt((_mp.x-_asCtr.x)**2+(_mp.y-_asCtr.y)**2);
    if(_asRad>2/zm){
      var _asSides=archDrawShape==='polygon5'?5:archDrawShape==='polygon6'?6:32;
      _asPrev=[];
      for(var _asi=0;_asi<_asSides;_asi++){
        var _asA=(_asi/_asSides)*Math.PI*2-Math.PI/2;
        _asPrev.push({x:_asCtr.x+Math.cos(_asA)*_asRad,y:_asCtr.y+Math.sin(_asA)*_asRad});
      }
      _asClosed=true;
    }
  }else if(archDrawShape==='ellipse'&&archShapePts.length>=1){
    var _asCtrE=archShapePts[0];
    if(archShapePts.length===1){
      // Preview with mouse as major axis end
      var _asMajR=Math.sqrt((_mp.x-_asCtrE.x)**2+(_mp.y-_asCtrE.y)**2);
      if(_asMajR>2/zm){
        _asPrev=[];
        for(var _asi2=0;_asi2<32;_asi2++){
          var _asA2=(_asi2/32)*Math.PI*2;
          _asPrev.push({x:_asCtrE.x+Math.cos(_asA2)*_asMajR,y:_asCtrE.y+Math.sin(_asA2)*_asMajR});
        }
        _asClosed=true;
      }
    }else if(archShapePts.length===2){
      // Preview with mouse defining minor axis
      var _asMaj=archShapePts[1];
      var _asMajDx=_asMaj.x-_asCtrE.x,_asMajDy=_asMaj.y-_asCtrE.y;
      var _asMajLen=Math.sqrt(_asMajDx*_asMajDx+_asMajDy*_asMajDy);
      var _asNx=-_asMajDy/_asMajLen,_asNy=_asMajDx/_asMajLen;
      var _asMinLen=Math.abs((_mp.x-_asCtrE.x)*_asNx+(_mp.y-_asCtrE.y)*_asNy);
      if(_asMajLen>2/zm&&_asMinLen>2/zm){
        var _asAng=Math.atan2(_asMajDy,_asMajDx);
        _asPrev=[];
        for(var _asi3=0;_asi3<32;_asi3++){
          var _asT=(_asi3/32)*Math.PI*2;
          var _asLx=Math.cos(_asT)*_asMajLen,_asLy=Math.sin(_asT)*_asMinLen;
          _asPrev.push({x:_asCtrE.x+_asLx*Math.cos(_asAng)-_asLy*Math.sin(_asAng),
                        y:_asCtrE.y+_asLx*Math.sin(_asAng)+_asLy*Math.cos(_asAng)});
        }
        _asClosed=true;
      }
    }
  }
  if(_asPrev&&_asPrev.length>=3){
    // Fill area
    cx.fillStyle=_asFill;cx.beginPath();cx.moveTo(_asPrev[0].x,_asPrev[0].y);
    for(var _asj=1;_asj<_asPrev.length;_asj++)cx.lineTo(_asPrev[_asj].x,_asPrev[_asj].y);
    cx.closePath();cx.fill();
    // Stroke outline
    cx.strokeStyle=_asColor;cx.lineWidth=1.5/zm;cx.setLineDash([4/zm,3/zm]);
    cx.beginPath();cx.moveTo(_asPrev[0].x,_asPrev[0].y);
    for(var _ask=1;_ask<_asPrev.length;_ask++)cx.lineTo(_asPrev[_ask].x,_asPrev[_ask].y);
    cx.closePath();cx.stroke();cx.setLineDash([]);
    // Calculate area m²
    var _asArea=0;
    for(var _asq=0;_asq<_asPrev.length;_asq++){
      var _asP1=_asPrev[_asq],_asP2=_asPrev[(_asq+1)%_asPrev.length];
      _asArea+=(_asP1.x*_asP2.y-_asP2.x*_asP1.y);
    }
    _asArea=Math.abs(_asArea)/2;var _asM2=_asArea/(ppm*ppm);
    // Centroid for label
    var _asCx=0,_asCy=0;_asPrev.forEach(function(pp){_asCx+=pp.x;_asCy+=pp.y;});
    _asCx/=_asPrev.length;_asCy/=_asPrev.length;
    cx.font='bold '+Math.max(3,ductLabelSize/zm)+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
    cx.fillStyle=_asColor;cx.globalAlpha=0.9;cx.fillText(_asM2.toFixed(2)+' m²',_asCx,_asCy);
    cx.font=Math.max(2.5,ductSubLabelSize/zm)+'px "JetBrains Mono"';
    cx.fillText(archDrawShape.toUpperCase(),_asCx,_asCy+Math.max(3,ductLabelSize/zm)*1.2);
    cx.globalAlpha=1.0;
  }
  // Draw placed click points
  archShapePts.forEach(function(sp){
    cx.fillStyle=_asColor;cx.beginPath();cx.arc(sp.x,sp.y,3.5/zm,0,Math.PI*2);cx.fill();
    cx.strokeStyle='#fff';cx.lineWidth=1/zm;cx.beginPath();cx.arc(sp.x,sp.y,3.5/zm,0,Math.PI*2);cx.stroke();
  });
  // Center cross + radius line for polygon/circle
  if((archDrawShape==='polygon5'||archDrawShape==='polygon6'||archDrawShape==='circle')&&archShapePts.length>=1){
    var _asCtrM=archShapePts[0];
    cx.strokeStyle=_asColor;cx.lineWidth=lwThin();
    cx.beginPath();cx.moveTo(_asCtrM.x-5/zm,_asCtrM.y);cx.lineTo(_asCtrM.x+5/zm,_asCtrM.y);cx.stroke();
    cx.beginPath();cx.moveTo(_asCtrM.x,_asCtrM.y-5/zm);cx.lineTo(_asCtrM.x,_asCtrM.y+5/zm);cx.stroke();
    cx.setLineDash([2/zm,2/zm]);cx.beginPath();cx.moveTo(_asCtrM.x,_asCtrM.y);cx.lineTo(_mp.x,_mp.y);cx.stroke();cx.setLineDash([]);
  }
  cx.restore();
}

// ═══ STAIRCASE GHOST PREVIEW ═══
if(archDrawMode==='stair'&&archCurrentProps){
  cx.globalAlpha=0.4;
  var _stp=archCurrentProps;
  var _swPx=_stp.w/1000*ppm;var _stPx=_stp.tread/1000*ppm;
  var _snPerF=_stp.risersPerFlight;var _sfLen=_snPerF*_stPx;
  if(archDrawPts.length===0){
    // Show ghost at cursor
    cx.save();cx.translate(_mp.x,_mp.y);
    if(_stp.cat==='Spiral'){
      var _sdia=(_stp.dia||1500)/1000*ppm;
      cx.strokeStyle='#546E7A';cx.lineWidth=1.5/zm;cx.fillStyle='rgba(236,239,241,0.4)';
      cx.beginPath();cx.arc(0,0,_sdia/2,0,Math.PI*2);cx.fill();cx.stroke();
    }else if(_stp.cat==='U-Shape'||_stp.cat==='Dog-Leg'||_stp.cat==='Fire Escape'){
      var _sg=(_stp.gap||0)/1000*ppm;var _slandPx=(_stp.landingW||_stp.w)/1000*ppm;
      cx.fillStyle='rgba(236,239,241,0.4)';cx.strokeStyle=_stp.fireEscape?'#D32F2F':'#37474F';cx.lineWidth=1/zm;
      cx.fillRect(0,0,_sfLen+_slandPx,_swPx*2+_sg);cx.strokeRect(0,0,_sfLen+_slandPx,_swPx*2+_sg);
    }else{
      cx.fillStyle='rgba(236,239,241,0.4)';cx.strokeStyle='#37474F';cx.lineWidth=1/zm;
      cx.fillRect(0,-_swPx/2,_sfLen,_swPx);cx.strokeRect(0,-_swPx/2,_sfLen,_swPx);
    }
    cx.restore();
    // Label
    var _sfs=Math.max(4,6/zm);cx.font='bold '+_sfs+'px "Outfit"';cx.textAlign='left';
    cx.fillStyle='#37474F';cx.fillText(_stp.cat+' '+_stp.w+'mm',_mp.x,_mp.y-_swPx/2-8/zm);
  }else if(archDrawPts.length===1){
    // Show directional ghost from pt1 to cursor
    var _sAngle=Math.atan2(_mp.y-archDrawPts[0].y,_mp.x-archDrawPts[0].x);
    cx.save();cx.translate(archDrawPts[0].x,archDrawPts[0].y);cx.rotate(_sAngle);
    cx.fillStyle='rgba(236,239,241,0.4)';cx.strokeStyle='#37474F';cx.lineWidth=1/zm;
    if(_stp.cat==='Spiral'){
      cx.beginPath();cx.arc(0,0,(_stp.dia||1500)/2000*ppm,0,Math.PI*2);cx.fill();cx.stroke();
    }else{
      cx.fillRect(0,-_swPx/2,_sfLen,_swPx);cx.strokeRect(0,-_swPx/2,_sfLen,_swPx);
    }
    cx.restore();
    // Direction arrow
    cx.strokeStyle='#1565C0';cx.lineWidth=1.5/zm;cx.setLineDash([3/zm,3/zm]);
    cx.beginPath();cx.moveTo(archDrawPts[0].x,archDrawPts[0].y);cx.lineTo(_mp.x,_mp.y);cx.stroke();cx.setLineDash([]);
    // Start point marker
    cx.fillStyle='#E65100';cx.beginPath();cx.arc(archDrawPts[0].x,archDrawPts[0].y,3/zm,0,Math.PI*2);cx.fill();
  }
  cx.globalAlpha=1.0;
}

// ═══ ARCH DOOR/WINDOW GHOST — snap-to-wall preview ═══
if(archDrawMode&&(archDrawMode==='door'||archDrawMode==='window')){
  var _awBest=null,_awBestD=80,_awBestPt=null,_awAngle=0;
  ARCH_WALLS.forEach(function(w){
    var dx=w.p2.x-w.p1.x,dy=w.p2.y-w.p1.y;var lsq=dx*dx+dy*dy;if(lsq<1)return;
    var t=Math.max(0.05,Math.min(0.95,((_mp.x-w.p1.x)*dx+(_mp.y-w.p1.y)*dy)/lsq));
    var px=w.p1.x+t*dx,py=w.p1.y+t*dy;var d=Math.sqrt((_mp.x-px)**2+(_mp.y-py)**2);
    if(d<_awBestD){_awBestD=d;_awBest=w;_awBestPt={x:px,y:py};_awAngle=Math.atan2(dy,dx);}
  });
  cx.globalAlpha=0.5;
  if(_awBest&&archCurrentProps){
    var _dwPx=(archCurrentProps.w||900)/1000*ppm;var _dwHalf=_dwPx/2;
    cx.save();cx.translate(_awBestPt.x,_awBestPt.y);cx.rotate(_awAngle);
    if(archDrawMode==='door'){
      cx.fillStyle='#FFFFFF';cx.fillRect(-_dwHalf,-4/zm,_dwPx,8/zm);
      cx.strokeStyle='#8B4513';cx.lineWidth=2/zm;
      cx.beginPath();cx.moveTo(-_dwHalf,0);cx.lineTo(-_dwHalf,_dwPx*0.7);cx.stroke();
      cx.beginPath();cx.arc(-_dwHalf,0,_dwPx*0.7,0,Math.PI/2);cx.stroke();
    }else{
      cx.fillStyle='rgba(135,206,250,0.3)';cx.strokeStyle='#00838F';cx.lineWidth=2/zm;
      cx.fillRect(-_dwHalf,-3/zm,_dwPx,6/zm);cx.strokeRect(-_dwHalf,-3/zm,_dwPx,6/zm);
    }
    var _dwfs=Math.max(3,ductSubLabelSize/zm);cx.font='bold '+_dwfs+'px "JetBrains Mono"';
    cx.textAlign='center';cx.fillStyle=archDrawMode==='door'?'#4E342E':'#006064';
    cx.fillText(archCurrentProps.w+'mm'+(archDrawMode==='window'?' SL:'+archCurrentProps.sill:''),0,-10/zm);
    cx.restore();
    // Snap line to wall
    cx.strokeStyle='#E65100';cx.lineWidth=1/zm;cx.setLineDash([3/zm,3/zm]);
    cx.beginPath();cx.moveTo(_mp.x,_mp.y);cx.lineTo(_awBestPt.x,_awBestPt.y);cx.stroke();cx.setLineDash([]);
  }else{
    // No wall nearby — show warning ghost
    cx.strokeStyle='#F44336';cx.lineWidth=1.5/zm;
    cx.beginPath();cx.arc(_mp.x,_mp.y,15/zm,0,Math.PI*2);cx.stroke();
    var _dwfs2=Math.max(3,ductSubLabelSize/zm);cx.font='bold '+_dwfs2+'px "Outfit"';
    cx.textAlign='center';cx.fillStyle='#F44336';cx.fillText('No wall nearby!',_mp.x,_mp.y+20/zm);
  }
  cx.globalAlpha=1.0;
}

// Alignment guides — extended to ALL MEP fixture placement types
// V9.23: Added revitCopy, copyDistance + M-Copy/Group-Copy modes for alignment guides
if((tool.t==='fixture'||tool.t==='paste'||tool.t==='revitCopy'||tool.t==='copyDistance'||_isCopyPlacing||
tool.t==='valve'||tool.t==='spk_bulk'||
tool.t==='elec_socket'||tool.t==='elec_light'||tool.t==='elec_switch'||tool.t==='elec_db'||
tool.t==='elec_condfit'||tool.t==='elec_jb'||tool.t==='elec_floorpanel'||
tool.t==='lv_device'||tool.t==='term'||tool.t==='fit'||tool.t==='eq'||
tool.t==='ctray_junction'||tool.t==='trunk_junction')&&alignGuides.active){
  drawAlignmentGuides(_mp.x,_mp.y,null);
}

// ═══ UNIVERSAL BULK PLACEMENT GHOST PREVIEW — for ALL fixture types with qty>1 (2D grid) ═══
var _bgTotalQ=(tool.placeQty||1)*(tool.placeQtyY||1);
if(_bgTotalQ>1&&_mp&&tool.t!=='spk_bulk'){
var _bgQtyX=tool.placeQty||1;
var _bgQtyY=tool.placeQtyY||1;
var _bgSpacXMM=tool.placeSpacing||1200;
var _bgSpacYMM=tool.placeSpacingY||_bgSpacXMM;
var _bgSpacXPx=_bgSpacXMM/1000*ppm;
var _bgSpacYPx=_bgSpacYMM/1000*ppm;
var _bgR=5/zm;
// Color map by tool type
var _bgCol='#E91E63';
if(tool.t==='fixture')_bgCol='#5D4037';
else if(tool.t==='elec_socket')_bgCol='#1565C0';
else if(tool.t==='elec_light')_bgCol='#FF8F00';
else if(tool.t==='elec_switch')_bgCol='#E65100';
else if(tool.t==='elec_db')_bgCol='#0D47A1';
else if(tool.t==='lv_device')_bgCol='#C62828';
else if(tool.t==='term')_bgCol='#E91E63';
else if(tool.t==='fit')_bgCol='#6A1B9A';
// Tool label
var _bgLbl=tool.t==='fixture'?'FX':tool.t==='elec_socket'?'SK':tool.t==='elec_light'?'LT':
tool.t==='elec_switch'?'SW':tool.t==='lv_device'?'LV':tool.t==='term'?'AT':
tool.t==='elec_db'?'DB':tool.t==='fit'?'FT':'IT';
cx.globalAlpha=0.45;
// Draw grid dots
for(var _bgYi=0;_bgYi<_bgQtyY;_bgYi++){
for(var _bgXi=0;_bgXi<_bgQtyX;_bgXi++){
var _bgX=_mp.x+_bgXi*_bgSpacXPx;
var _bgY=_mp.y+_bgYi*_bgSpacYPx;
cx.beginPath();cx.arc(_bgX,_bgY,_bgR,0,Math.PI*2);
cx.fillStyle=_bgCol;cx.fill();
cx.strokeStyle='#333';cx.lineWidth=0.8/zm;cx.stroke();
}}
// X dimension line (top row)
if(_bgQtyX>1){
var _bgLastX=_mp.x+(_bgQtyX-1)*_bgSpacXPx;
cx.strokeStyle=_bgCol;cx.lineWidth=0.8/zm;cx.setLineDash([4/zm,3/zm]);
cx.beginPath();cx.moveTo(_mp.x,_mp.y);cx.lineTo(_bgLastX,_mp.y);cx.stroke();
cx.setLineDash([]);
var _bgXTotalMM=(_bgQtyX-1)*_bgSpacXMM;
cx.fillStyle=_bgCol;cx.font='bold '+Math.max(5,7/zm)+'px Outfit';cx.textAlign='center';
cx.fillText(_bgQtyX+'× '+_bgLbl+' @ '+_bgSpacXMM+'mm = '+_bgXTotalMM+'mm',(_mp.x+_bgLastX)/2,_mp.y-14/zm);
}
// Y dimension line (left column)
if(_bgQtyY>1){
var _bgLastY=_mp.y+(_bgQtyY-1)*_bgSpacYPx;
cx.strokeStyle=_bgCol;cx.lineWidth=0.8/zm;cx.setLineDash([4/zm,3/zm]);
cx.beginPath();cx.moveTo(_mp.x,_mp.y);cx.lineTo(_mp.x,_bgLastY);cx.stroke();
cx.setLineDash([]);
var _bgYTotalMM=(_bgQtyY-1)*_bgSpacYMM;
cx.fillStyle=_bgCol;cx.font='bold '+Math.max(5,7/zm)+'px Outfit';cx.textAlign='center';
cx.save();cx.translate(_mp.x-14/zm,(_mp.y+_bgLastY)/2);cx.rotate(-Math.PI/2);
cx.fillText(_bgQtyY+'× ↓ @ '+_bgSpacYMM+'mm = '+_bgYTotalMM+'mm',0,0);
cx.restore();
}
// Total label
if(_bgQtyY>1||_bgQtyX>1){
cx.fillStyle=_bgCol;cx.font=Math.max(4,5.5/zm)+'px Outfit';cx.textAlign='left';
cx.fillText(_bgTotalQ+' '+_bgLbl+' ('+_bgQtyX+'×'+_bgQtyY+')',_mp.x,_mp.y-22/zm);
}
cx.globalAlpha=1.0;
}

// ═══ SPRINKLER BULK PLACE GHOST PREVIEW — show planned sprinkler positions (2D grid) ═══
if(tool.t==='spk_bulk'&&window._spkBulk){
  var _sb=window._spkBulk;
  var _sbQtyX=_sb.qtyX||_sb.qty||1;
  var _sbQtyY=_sb.qtyY||1;
  var _sbSpacXMM=_sb.spaceXMM||_sb.spaceMM||3000;
  var _sbSpacYMM=_sb.spaceYMM||_sbSpacXMM;
  var _sbSpacXPx=_sbSpacXMM/1000*ppm;
  var _sbSpacYPx=_sbSpacYMM/1000*ppm;
  var _sbR=6/zm;
  cx.globalAlpha=0.5;
  for(var _syi=0;_syi<_sbQtyY;_syi++){
  for(var _sxi=0;_sxi<_sbQtyX;_sxi++){
    var _sx=_mp.x+_sxi*_sbSpacXPx;
    var _sy=_mp.y+_syi*_sbSpacYPx;
    cx.beginPath();cx.arc(_sx,_sy,_sbR,0,Math.PI*2);
    cx.fillStyle='#D50000';cx.fill();
    cx.strokeStyle='#B71C1C';cx.lineWidth=1.2/zm;cx.stroke();
    cx.beginPath();cx.moveTo(_sx-_sbR*0.6,_sy);cx.lineTo(_sx+_sbR*0.6,_sy);cx.stroke();
    cx.beginPath();cx.moveTo(_sx,_sy-_sbR*0.6);cx.lineTo(_sx,_sy+_sbR*0.6);cx.stroke();
  }}
  var _sbTotal=_sbQtyX*_sbQtyY;
  if(_sbTotal>1){
    // X dimension line (top row)
    if(_sbQtyX>1){
      var _slx=_mp.x+(_sbQtyX-1)*_sbSpacXPx;
      cx.strokeStyle='#D50000';cx.lineWidth=0.8/zm;cx.setLineDash([4/zm,3/zm]);
      cx.beginPath();cx.moveTo(_mp.x,_mp.y);cx.lineTo(_slx,_mp.y);cx.stroke();
      cx.setLineDash([]);
      var _sXTotalMM=(_sbQtyX-1)*_sbSpacXMM;
      cx.fillStyle='#D50000';cx.font='bold '+Math.max(5,7/zm)+'px Outfit';cx.textAlign='center';
      cx.fillText(_sbQtyX+'x @ '+_sbSpacXMM+'mm = '+_sXTotalMM+'mm',(_mp.x+_slx)/2,_mp.y-14/zm);
    }
    // Y dimension line (left column)
    if(_sbQtyY>1){
      var _sly=_mp.y+(_sbQtyY-1)*_sbSpacYPx;
      cx.strokeStyle='#D50000';cx.lineWidth=0.8/zm;cx.setLineDash([4/zm,3/zm]);
      cx.beginPath();cx.moveTo(_mp.x,_mp.y);cx.lineTo(_mp.x,_sly);cx.stroke();
      cx.setLineDash([]);
      var _sYTotalMM=(_sbQtyY-1)*_sbSpacYMM;
      cx.fillStyle='#D50000';cx.font='bold '+Math.max(5,7/zm)+'px Outfit';cx.textAlign='center';
      cx.save();cx.translate(_mp.x-14/zm,(_mp.y+_sly)/2);cx.rotate(-Math.PI/2);
      cx.fillText(_sbQtyY+'x @ '+_sbSpacYMM+'mm = '+_sYTotalMM+'mm',0,0);
      cx.restore();
    }
    // Total label
    cx.fillStyle='#B71C1C';cx.font=Math.max(4,5.5/zm)+'px Outfit';cx.textAlign='left';
    cx.fillText(_sbTotal+' SPK ('+_sbQtyX+'×'+_sbQtyY+')',_mp.x,_mp.y-22/zm);
  }
  cx.globalAlpha=1.0;
}

// ═══ SPRINKLER CONNECT MODE VISUAL — show pipe highlight when sprinklers selected ═══
if(typeof _spkManualConnectMode==='function'&&_spkManualConnectMode()){
  // Find nearest fire pipe under cursor (excluding FSD drop pipes)
  var _scNear=findNearestPipe(_mp.x,_mp.y,80);
  if(_scNear&&_scNear.pipe.sys&&PIPE_SYS[_scNear.pipe.sys]&&PIPE_SYS[_scNear.pipe.sys].isFire){
    // Skip FSD — find next non-FSD fire pipe if needed
    if(_scNear.pipe.sys==='FSD'){
      var _altBest=null,_altBD=80;
      PP.forEach(function(cp){
        if(!PIPE_SYS[cp.sys]||!PIPE_SYS[cp.sys].isFire||cp.sys==='FSD')return;
        var lsq2=(cp.end.x-cp.start.x)**2+(cp.end.y-cp.start.y)**2;if(lsq2<1)return;
        var t4=Math.max(0,Math.min(1,((_mp.x-cp.start.x)*(cp.end.x-cp.start.x)+(_mp.y-cp.start.y)*(cp.end.y-cp.start.y))/lsq2));
        var px4=cp.start.x+t4*(cp.end.x-cp.start.x),py4=cp.start.y+t4*(cp.end.y-cp.start.y);
        var d4=Math.sqrt((_mp.x-px4)**2+(_mp.y-py4)**2);
        if(d4<_altBD){_altBD=d4;_altBest={pipe:cp,t:t4,px:px4,py:py4,dist:d4};}
      });
      if(_altBest)_scNear=_altBest;
      else _scNear=null;
    }
  }
  if(_scNear&&_scNear.pipe.sys!=='FSD'){
    var _scP=_scNear.pipe;
    // Highlight the target pipe with thick green glow
    cx.strokeStyle='rgba(76,175,80,0.5)';cx.lineWidth=8/zm;
    cx.beginPath();cx.moveTo(_scP.start.x,_scP.start.y);cx.lineTo(_scP.end.x,_scP.end.y);cx.stroke();
    cx.strokeStyle='#4CAF50';cx.lineWidth=2.5/zm;
    cx.beginPath();cx.moveTo(_scP.start.x,_scP.start.y);cx.lineTo(_scP.end.x,_scP.end.y);cx.stroke();
    // Green snap circle at nearest point
    cx.fillStyle='rgba(76,175,80,0.3)';
    cx.beginPath();cx.arc(_scNear.px,_scNear.py,10/zm,0,Math.PI*2);cx.fill();
    cx.strokeStyle='#2E7D32';cx.lineWidth=2/zm;cx.stroke();
    // Label
    cx.fillStyle='#2E7D32';cx.font='bold '+fsPx(7)+'px Outfit';
    cx.textAlign='center';cx.fillText('🔗 Click to Connect',_scNear.px,_scNear.py-14/zm);
    cx.fillText(_scP.tag+' Ø'+_scP.size,_scNear.px,_scNear.py+14/zm);

    // Draw dashed lines from each selected sprinkler to the pipe
    var _scSpks=[];
    if(selPX){var _si=PLUMB_FIX[selPX.fxType];if(_si&&_si._isSprinkler)_scSpks.push(selPX);}
    if(multiSel&&multiSel.fixtures)multiSel.fixtures.forEach(function(f){
      var _fi=PLUMB_FIX[f.fxType];if(_fi&&_fi._isSprinkler){
        if(!_scSpks.some(function(s){return s.id===f.id;}))_scSpks.push(f);
      }
    });
    _scSpks.forEach(function(spk){
      // Find perpendicular connection point
      var _pDx=_scP.end.x-_scP.start.x,_pDy=_scP.end.y-_scP.start.y;
      var _isPH=Math.abs(_pDx)>Math.abs(_pDy);
      var _cpx,_cpy;
      if(_isPH&&Math.abs(_pDx)>0.5){var _t=(spk.x-_scP.start.x)/_pDx;_t=Math.max(0.02,Math.min(0.98,_t));
        _cpx=_scP.start.x+_t*_pDx;_cpy=_scP.start.y+_t*_pDy;
      }else if(Math.abs(_pDy)>0.5){var _t2=(spk.y-_scP.start.y)/_pDy;_t2=Math.max(0.02,Math.min(0.98,_t2));
        _cpx=_scP.start.x+_t2*_pDx;_cpy=_scP.start.y+_t2*_pDy;
      }else{_cpx=_scNear.px;_cpy=_scNear.py;}
      // Dashed line from sprinkler to connection point
      cx.strokeStyle='rgba(213,0,0,0.5)';cx.lineWidth=1.5/zm;cx.setLineDash([4/zm,3/zm]);
      cx.beginPath();cx.moveTo(spk.x,spk.y);cx.lineTo(_cpx,_cpy);cx.stroke();cx.setLineDash([]);
      // Small green dot at pipe connection
      cx.fillStyle='#4CAF50';cx.beginPath();cx.arc(_cpx,_cpy,3/zm,0,Math.PI*2);cx.fill();
    });
  }
}

cx.restore();
};
}
setTimeout(patchDrawForGuides,500);

// ═══════════════════════════════════════════════════════════════════
// REVIT-STYLE FIXTURE CONNECTOR PROPERTIES PANEL
// ═══════════════════════════════════════════════════════════════════

// ── Open Fixture Connector Properties Panel (main function) ──
function ctxOpenFixturePanel(){
hideCtx();
if(!selPX)return;
openFixtureConnectorPanel(selPX);
}

function openFixtureConnectorPanel(fx){
var info=PLUMB_FIX[fx.fxType];
if(!info)return;
// Remove existing panel
var old=document.getElementById('fxConnPanel');if(old)old.remove();

var panel=document.createElement('div');
panel.id='fxConnPanel';
panel.style.cssText='position:fixed;right:0;top:0;width:380px;height:100vh;background:#fff;border-left:3px solid #5D4037;box-shadow:-6px 0 24px rgba(0,0,0,0.25);z-index:100000;overflow-y:auto;font-family:Outfit,sans-serif;display:flex;flex-direction:column;';

// ── HEADER ──
var h='<div style="background:linear-gradient(135deg,#5D4037,#795548);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;flex-shrink:0">';
h+='<div><div style="font-weight:700;font-size:0.95rem">🔧 '+info.name+'</div>';
h+='<div style="font-size:0.65rem;opacity:0.9">'+fx.tag+' | '+fx.variant+'</div></div>';
h+='<button onclick="closeFixturePanel()" style="background:rgba(255,255,255,0.2);border:none;color:#fff;padding:4px 10px;border-radius:4px;cursor:pointer;font-size:0.8rem;font-weight:700">✕</button></div>';

// ── IDENTITY SECTION ──
h+='<div style="padding:10px 14px;background:#EFEBE9;border-bottom:1px solid #D7CCC8;flex-shrink:0">';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:0.68rem">';
h+='<div style="background:#fff;padding:5px 8px;border-radius:4px;border:1px solid #D7CCC8"><span style="color:#888;font-size:0.55rem;display:block">Tag</span><strong>'+fx.tag+'</strong></div>';
h+='<div style="background:#fff;padding:5px 8px;border-radius:4px;border:1px solid #D7CCC8"><span style="color:#888;font-size:0.55rem;display:block">Category</span><strong>'+info.cat+'</strong></div>';
h+='<div style="background:#fff;padding:5px 8px;border-radius:4px;border:1px solid #D7CCC8"><span style="color:#888;font-size:0.55rem;display:block">Fixture Units</span><strong style="color:#6A1B9A">'+(info.fu||0)+' FU</strong></div>';
h+='<div style="background:#fff;padding:5px 8px;border-radius:4px;border:1px solid #D7CCC8"><span style="color:#888;font-size:0.55rem;display:block">Flow Rate</span><strong style="color:#1565C0">'+(info.flow||0)+' L/s</strong></div>';
h+='<div style="background:#fff;padding:5px 8px;border-radius:4px;border:1px solid #D7CCC8"><span style="color:#888;font-size:0.55rem;display:block">Elevation</span><strong style="color:#E65100">'+(fx.elev_mm||info.elev_mm||0)+' mm</strong></div>';
h+='<div style="background:#fff;padding:5px 8px;border-radius:4px;border:1px solid #D7CCC8"><span style="color:#888;font-size:0.55rem;display:block">Rough-In</span><strong>'+(info.rough_in||0)+' mm</strong></div>';
h+='</div>';
// Variant selector
h+='<div style="margin-top:8px"><span style="font-size:0.6rem;color:#5D4037;font-weight:600">Variant:</span>';
h+='<select id="fxPanelVariant" onchange="updateFixtureVariant()" style="margin-left:6px;padding:3px 6px;border:1px solid #5D4037;border-radius:3px;font-size:0.68rem;font-family:Outfit">';
info.variants.forEach(function(v,i){
h+='<option value="'+i+'"'+(v===fx.variant?' selected':'')+'>'+v+'</option>';
});
h+='</select></div></div>';

// ── CONNECTORS SECTION ──
h+='<div style="flex:1;overflow-y:auto;padding:0">';
h+='<div style="padding:8px 14px;background:#E8F5E9;border-bottom:2px solid #4CAF50;position:sticky;top:0;z-index:1">';
h+='<span style="font-weight:700;font-size:0.8rem;color:#2E7D32">🔗 Connectors ('+info.connectors.length+')</span>';
h+='<span style="float:right;font-size:0.55rem;color:#666">Click connector → Draw Pipe</span></div>';

info.connectors.forEach(function(conn,ci){
var pipeSys=PIPE_SYS[conn.type]||{};
var valveInfo=conn.valve?VALVE_DB[conn.valve]:null;
var isConnected=_checkFixtureConnected(fx,conn,ci);
var connStatus=isConnected?'connected':'disconnected';
var statusColor=isConnected?'#2E7D32':'#C62828';
var statusIcon=isConnected?'✅':'⚠';
var statusText=isConnected?'Connected':'Not Connected';

h+='<div id="fxConn_'+ci+'" style="margin:6px 10px;border:2px solid '+(pipeSys.col||'#999')+';border-radius:8px;overflow:hidden;cursor:pointer;transition:all 0.2s" onclick="selectFixtureConnector('+ci+')" onmouseover="this.style.boxShadow=\'0 2px 12px rgba(0,0,0,0.2)\'" onmouseout="this.style.boxShadow=\'none\'">';

// Connector header
h+='<div style="background:'+(pipeSys.col||'#999')+';color:#fff;padding:6px 10px;display:flex;justify-content:space-between;align-items:center">';
h+='<div><span style="font-weight:700;font-size:0.78rem">'+conn.type+'</span>';
h+='<span style="font-size:0.6rem;opacity:0.9;margin-left:6px">'+(pipeSys.name||conn.type)+'</span></div>';
h+='<span style="background:rgba(255,255,255,0.25);padding:2px 6px;border-radius:10px;font-size:0.55rem;font-weight:600">'+statusIcon+' '+statusText+'</span></div>';

// Connector details grid
h+='<div style="padding:8px 10px;background:#fff">';
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;font-size:0.62rem;margin-bottom:6px">';
h+='<div style="background:#f5f5f5;padding:4px 6px;border-radius:3px"><span style="color:#888;font-size:0.5rem;display:block">Size</span><strong style="color:'+(pipeSys.col||'#333')+'">Ø'+conn.size+'mm</strong></div>';
h+='<div style="background:#f5f5f5;padding:4px 6px;border-radius:3px"><span style="color:#888;font-size:0.5rem;display:block">Position</span><strong>'+conn.pos+'</strong></div>';
h+='<div style="background:#f5f5f5;padding:4px 6px;border-radius:3px"><span style="color:#888;font-size:0.5rem;display:block">Elevation</span><strong style="color:#E65100">'+(conn.elev||0)+'mm</strong></div>';
h+='</div>';

// Valve info row
if(conn.valve){
h+='<div style="display:flex;gap:6px;margin-bottom:6px;font-size:0.6rem">';
h+='<div style="flex:1;background:#EDE7F6;padding:4px 8px;border-radius:3px;border:1px solid #CE93D8">';
h+='<span style="color:#6A1B9A;font-weight:600">🎛 Valve:</span> '+(valveInfo?valveInfo.name:conn.valve);
if(valveInfo){h+=' | PN'+valveInfo.pressure+' | '+(valveInfo.temp||'—')+'°C';}
h+='</div></div>';
}

// Trap info
if(conn.trap){
h+='<div style="background:#FFF3E0;padding:4px 8px;border-radius:3px;border:1px solid #FFCC80;font-size:0.6rem;margin-bottom:6px">';
h+='<span style="color:#E65100;font-weight:600">⊙ Trap:</span> '+conn.trap;
h+='</div>';
}

// Flex connector
if(conn.flex){
h+='<div style="background:#E3F2FD;padding:3px 8px;border-radius:3px;border:1px solid #90CAF9;font-size:0.58rem;margin-bottom:6px">';
h+='<span style="color:#1565C0;font-weight:600">≋ Flexible Connector</span> included';
h+='</div>';
}

// Notes
if(conn.note){
h+='<div style="background:#FFFDE7;padding:3px 8px;border-radius:3px;font-size:0.55rem;color:#F57F17;margin-bottom:6px">ℹ '+conn.note+'</div>';
}

// Connection type & flow direction
var flowDir=pipeSys.isSupply?'↓ Supply (IN)':'↑ Drain (OUT)';
var isInlet=info._rules&&info._rules.inlet&&info._rules.inlet.indexOf(conn.type)>=0;
var isOutlet=info._rules&&info._rules.outlet&&info._rules.outlet.indexOf(conn.type)>=0;
if(isInlet)flowDir='↓ INLET (Supply)';
if(isOutlet)flowDir='↑ OUTLET (Drain)';

h+='<div style="display:flex;gap:4px;font-size:0.58rem;margin-bottom:6px">';
h+='<span style="background:#E8F5E9;padding:2px 6px;border-radius:3px;color:#2E7D32;font-weight:600">'+flowDir+'</span>';
if(pipeSys.runH){h+='<span style="background:#E3F2FD;padding:2px 6px;border-radius:3px;color:#1565C0">Main @'+pipeSys.runH+'mm</span>';}
h+='</div>';

// ── ACTION BUTTONS ──
h+='<div style="display:flex;gap:4px;flex-wrap:wrap">';
h+='<button onclick="event.stopPropagation();startPipeFromConnector('+ci+')" style="flex:1;padding:5px 8px;background:'+(pipeSys.col||'#5D4037')+';color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.62rem;font-weight:700;font-family:Outfit">🔗 Draw Pipe</button>';
h+='<button onclick="event.stopPropagation();createDropFromConnector('+ci+')" style="flex:1;padding:5px 8px;background:#6A1B9A;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.62rem;font-weight:700;font-family:Outfit">⤓ Drop</button>';
h+='<button onclick="event.stopPropagation();editConnectorSize('+ci+')" style="padding:5px 8px;background:#E65100;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.62rem;font-weight:600;font-family:Outfit">✏ Size</button>';
h+='</div>';

h+='</div></div>'; // end connector card
});

// ── RULES SECTION ──
if(info._rules){
h+='<div style="padding:8px 14px;border-top:2px solid #FFCC80;background:#FFF8E1">';
h+='<div style="font-weight:700;font-size:0.72rem;color:#E65100;margin-bottom:6px">📋 Connection Rules</div>';
if(info._rules.inlet&&info._rules.inlet.length){
h+='<div style="font-size:0.6rem;margin-bottom:3px"><span style="color:#2E7D32;font-weight:600">✅ INLET:</span> '+info._rules.inlet.map(function(s){return '<span style="background:#E8F5E9;padding:1px 4px;border-radius:2px;margin:0 2px">'+s+'</span>';}).join('')+'</div>';
}
if(info._rules.outlet&&info._rules.outlet.length){
h+='<div style="font-size:0.6rem;margin-bottom:3px"><span style="color:#1565C0;font-weight:600">✅ OUTLET:</span> '+info._rules.outlet.map(function(s){return '<span style="background:#E3F2FD;padding:1px 4px;border-radius:2px;margin:0 2px">'+s+'</span>';}).join('')+'</div>';
}
if(info._rules.noConnect&&info._rules.noConnect.length){
h+='<div style="font-size:0.6rem"><span style="color:#C62828;font-weight:600">🚫 NO CONNECT:</span> '+info._rules.noConnect.map(function(s){return '<span style="background:#FFEBEE;padding:1px 4px;border-radius:2px;margin:0 2px;text-decoration:line-through">'+s+'</span>';}).join('')+'</div>';
}
if(info.minPressure){
h+='<div style="font-size:0.6rem;margin-top:4px"><span style="color:#0D47A1;font-weight:600">💧 Min Pressure:</span> '+info.minPressure+' kPa</div>';
}
h+='</div>';
}

// ── CONNECTED PIPES LIST ──
var connPipes=_getConnectedPipes(fx);
if(connPipes.length){
h+='<div style="padding:8px 14px;border-top:2px solid #90CAF9;background:#E3F2FD">';
h+='<div style="font-weight:700;font-size:0.72rem;color:#1565C0;margin-bottom:6px">🔗 Connected Pipes ('+connPipes.length+')</div>';
connPipes.forEach(function(cp){
var ps=PIPE_SYS[cp.sys]||{};
h+='<div style="display:flex;justify-content:space-between;align-items:center;padding:3px 6px;background:#fff;border-radius:3px;margin-bottom:3px;font-size:0.6rem;border-left:3px solid '+(ps.col||'#999')+'">';
h+='<span><strong style="color:'+(ps.col||'#333')+'">'+cp.tag+'</strong> '+cp.sys+' Ø'+(cp.size||'?')+'</span>';
h+='<span style="color:#888">'+(cp.material||'')+'</span></div>';
});
h+='</div>';
}

h+='</div>'; // end scrollable

// ── FOOTER ACTIONS ──
h+='<div style="padding:10px 14px;background:#EFEBE9;border-top:2px solid #5D4037;display:flex;gap:6px;flex-shrink:0;flex-wrap:wrap">';
h+='<button onclick="drawAllPipesForFixture()" style="flex:1;padding:6px 10px;background:#2E7D32;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.68rem;font-weight:700;font-family:Outfit">🔗 Auto-Connect All</button>';
h+='<button onclick="createAllDropsForFixture()" style="flex:1;padding:6px 10px;background:#6A1B9A;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.68rem;font-weight:700;font-family:Outfit">⤓ Create All Drops</button>';
h+='<button onclick="closeFixturePanel()" style="padding:6px 10px;background:#888;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.68rem;font-weight:600;font-family:Outfit">Close</button>';
h+='</div>';

panel.innerHTML=h;
document.body.appendChild(panel);
window._activeFxPanel=fx;
}

function closeFixturePanel(){
var p=document.getElementById('fxConnPanel');if(p)p.remove();
window._activeFxPanel=null;
}

// ── Check if a specific connector is connected ──
function _checkFixtureConnected(fx,conn,ci){
var connected=false;
PP.forEach(function(pipe){
if(pipe.sys!==conn.type)return;
var d1=Math.sqrt((pipe.start.x-fx.x)**2+(pipe.start.y-fx.y)**2);
var d2=Math.sqrt((pipe.end.x-fx.x)**2+(pipe.end.y-fx.y)**2);
if(d1<40||d2<40)connected=true;
if(pipe._connFixture===fx.tag||pipe._connFixtureStart===fx.tag)connected=true;
});
return connected;
}

// ── Get all pipes connected to fixture ──
function _getConnectedPipes(fx){
var result=[];
PP.forEach(function(pipe){
var d1=Math.sqrt((pipe.start.x-fx.x)**2+(pipe.start.y-fx.y)**2);
var d2=Math.sqrt((pipe.end.x-fx.x)**2+(pipe.end.y-fx.y)**2);
if(d1<50||d2<50||pipe._connFixture===fx.tag||pipe._connFixtureStart===fx.tag){
result.push(pipe);
}
});
return result;
}

// ── Select connector (highlight it) ──
function selectFixtureConnector(ci){
// Highlight selected connector card
document.querySelectorAll('[id^="fxConn_"]').forEach(function(el){el.style.boxShadow='none';el.style.transform='scale(1)';});
var card=document.getElementById('fxConn_'+ci);
if(card){card.style.boxShadow='0 0 0 3px #FFD600, 0 4px 16px rgba(0,0,0,0.3)';card.style.transform='scale(1.02)';}
window._selectedConnIdx=ci;
}

// ── START PIPE DRAWING FROM CONNECTOR ──
function startPipeFromConnector(ci){
if(!window._activeFxPanel)return;
var fx=window._activeFxPanel;
var info=PLUMB_FIX[fx.fxType];
if(!info||!info.connectors[ci])return;
var conn=info.connectors[ci];
var pipeSys=PIPE_SYS[conn.type];
if(!pipeSys)return;

closeFixturePanel();

// Calculate connector world position
var pw=(info.plan.w/2)*mm2px(1)*10;
var ph=(info.plan.h/2)*mm2px(1)*10;
var cpx=0,cpy=0;
switch(conn.pos){
case 'left':cpx=fx.x-pw-6/zm;cpy=fx.y;break;
case 'right':cpx=fx.x+pw+6/zm;cpy=fx.y;break;
case 'top':case 'back':cpx=fx.x;cpy=fx.y-ph-6/zm;break;
case 'bottom':cpx=fx.x;cpy=fx.y+ph+6/zm;break;
case 'end':cpx=fx.x+pw+6/zm;cpy=fx.y;break;
default:cpx=fx.x;cpy=fx.y+ph+6/zm;
}

// Start pipe drawing mode with correct system
activePipeSys=conn.type;
showPipeBar(conn.type);
// Set pipe size
document.getElementById('pbSize').value=conn.size||15;
// Set elevation
var pipeElev=pipeSys.runH||3000;
document.getElementById('pbElev').value=pipeElev;

// Auto-start drawing from connector position
pendPipe={
id:Date.now(),sys:conn.type,tag:gPTag(conn.type),
start:{x:cpx,y:cpy},end:{x:cpx,y:cpy},
size:conn.size||15,material:getDefaultMaterial(conn.type),
elev:pipeElev,slope:0,
_fromFixture:fx.tag,_fromConnector:ci
};
pipeDrawActive=true;
document.getElementById('cMode').textContent='Drawing '+conn.type+' Ø'+(conn.size||15)+' pipe from '+fx.tag+' ['+conn.pos+'] — Click to place points, ESC to stop';
}

// Get default material for a pipe system
function getDefaultMaterial(sys){
var best='UPVC';
Object.keys(PIPE_MAT).forEach(function(mk){
if(PIPE_MAT[mk].sys.indexOf(sys)>=0){best=mk;return;}
});
return best;
}

// ── CREATE DROP FROM CONNECTOR ──
function createDropFromConnector(ci){
if(!window._activeFxPanel)return;
var fx=window._activeFxPanel;
var info=PLUMB_FIX[fx.fxType];
if(!info||!info.connectors[ci])return;
var conn=info.connectors[ci];
var pipeSys=PIPE_SYS[conn.type]||{};

// Calculate main run elevation vs fixture elevation
var mainElev=pipeSys.runH||3000;
var fixtureElev=conn.elev||info.elev_mm||0;
var dropHeight=Math.abs(mainElev-fixtureElev);

if(dropHeight<100){
alert('Drop height too small ('+dropHeight+'mm). Main run at '+mainElev+'mm, fixture at '+fixtureElev+'mm');
return;
}

// Calculate connector world position
var pw=(info.plan.w/2)*mm2px(1)*10;
var ph=(info.plan.h/2)*mm2px(1)*10;
var cpx=0,cpy=0;
switch(conn.pos){
case 'left':cpx=fx.x-pw-6/zm;cpy=fx.y;break;
case 'right':cpx=fx.x+pw+6/zm;cpy=fx.y;break;
case 'top':case 'back':cpx=fx.x;cpy=fx.y-ph-6/zm;break;
case 'bottom':cpx=fx.x;cpy=fx.y+ph+6/zm;break;
default:cpx=fx.x;cpy=fx.y+ph+6/zm;
}

svU();

// Create a vertical pipe segment (represented in plan as a point/circle)
var dropTag=gPTag(conn.type);
var dropPipe={
id:Date.now()+Math.random()*1000,
sys:conn.type,
tag:dropTag,
start:{x:cpx,y:cpy},
end:{x:cpx,y:cpy-2}, // Tiny segment in plan (vertical = same XY)
size:conn.size||15,
material:getDefaultMaterial(conn.type),
elev:mainElev,
_elevEnd:fixtureElev,
slope:0,
_isDrop:true,
_dropHeight:dropHeight,
_fromFixture:fx.tag,
_fromConnector:ci,
_connFixture:fx.tag
};
PP.push(dropPipe);

// Also place a drop symbol
PIPE_DROPS.push({
id:Date.now()+1,
x:cpx,y:cpy,
sys:conn.type,
dir:pipeSys.isSupply?'down':'up',
elev_top:pipeSys.isSupply?mainElev:fixtureElev,
elev_btm:pipeSys.isSupply?fixtureElev:mainElev,
size:conn.size||15,
_fromFixture:fx.tag,
_auto:true
});

uSch();draw();

// Refresh panel
openFixtureConnectorPanel(fx);
document.getElementById('cMode').textContent='Created '+conn.type+' drop: '+mainElev+'mm → '+fixtureElev+'mm ('+dropHeight+'mm) for '+fx.tag;
}

// ── EDIT CONNECTOR SIZE ──
function editConnectorSize(ci){
if(!window._activeFxPanel)return;
var fx=window._activeFxPanel;
var info=PLUMB_FIX[fx.fxType];
if(!info||!info.connectors[ci])return;
var conn=info.connectors[ci];

// Get available sizes for this system
var sizes=[15,20,25,32,40,50,65,75,80,100,150,200];
var curSize=conn.size||15;

var newSize=prompt(conn.type+' Connector Size (mm):\nCurrent: Ø'+curSize+'mm\nAvailable: '+sizes.join(', '),curSize);
if(newSize!==null&&!isNaN(parseInt(newSize))){
svU();
info.connectors[ci].size=parseInt(newSize);
// Update connected pipes too
PP.forEach(function(pipe){
if(pipe._fromFixture===fx.tag&&pipe._fromConnector===ci){
pipe.size=parseInt(newSize);
}
});
uSch();draw();
openFixtureConnectorPanel(fx);
}
}

// ── UPDATE FIXTURE VARIANT ──
function updateFixtureVariant(){
if(!window._activeFxPanel)return;
var fx=window._activeFxPanel;
var info=PLUMB_FIX[fx.fxType];
if(!info)return;
var sel=document.getElementById('fxPanelVariant');
if(!sel)return;
var vi=parseInt(sel.value);
svU();
fx.variant=info.variants[vi]||info.variants[0];
// Update variant-specific data (e.g., shower)
if(fx.fxType==='SH'&&info._variantData&&info._variantData[fx.variant]){
var vd=info._variantData[fx.variant];
fx._flow=vd.flow;fx._pressure=vd.pressure;fx._variantFU=vd.fu;fx._pipeSize=vd.size;
}
uSch();draw();
}

// ── DRAW ALL PIPES FOR FIXTURE ──
function drawAllPipesForFixture(){
if(!window._activeFxPanel)return;
var fx=window._activeFxPanel;
var info=PLUMB_FIX[fx.fxType];
if(!info||!info.connectors)return;

svU();
var created=0;
info.connectors.forEach(function(conn,ci){
if(_checkFixtureConnected(fx,conn,ci))return;

var pipeSys=PIPE_SYS[conn.type]||{};
var pw=(info.plan.w/2)*mm2px(1)*10;
var ph=(info.plan.h/2)*mm2px(1)*10;
var cpx=0,cpy=0;
switch(conn.pos){
case 'left':cpx=fx.x-pw-6/zm;cpy=fx.y;break;
case 'right':cpx=fx.x+pw+6/zm;cpy=fx.y;break;
case 'top':case 'back':cpx=fx.x;cpy=fx.y-ph-6/zm;break;
case 'bottom':cpx=fx.x;cpy=fx.y+ph+6/zm;break;
default:cpx=fx.x;cpy=fx.y+ph+6/zm;
}

// Find nearest pipe of same system
var bestPipe=null,bestDist=60,bestPx=0,bestPy=0; // Reduced from 200 to 60 for precision
PP.forEach(function(pipe){
if(pipe.sys!==conn.type)return;
var d1=Math.sqrt((cpx-pipe.start.x)**2+(cpy-pipe.start.y)**2);
var d2=Math.sqrt((cpx-pipe.end.x)**2+(cpy-pipe.end.y)**2);
var lsq=(pipe.end.x-pipe.start.x)**2+(pipe.end.y-pipe.start.y)**2;
if(lsq>1){
var t=Math.max(0,Math.min(1,((cpx-pipe.start.x)*(pipe.end.x-pipe.start.x)+(cpy-pipe.start.y)*(pipe.end.y-pipe.start.y))/lsq));
var px2=pipe.start.x+t*(pipe.end.x-pipe.start.x);
var py2=pipe.start.y+t*(pipe.end.y-pipe.start.y);
var dp=Math.sqrt((cpx-px2)**2+(cpy-py2)**2);
if(dp<bestDist){bestDist=dp;bestPipe=pipe;bestPx=px2;bestPy=py2;}
}
if(d1<bestDist){bestDist=d1;bestPipe=pipe;bestPx=pipe.start.x;bestPy=pipe.start.y;}
if(d2<bestDist){bestDist=d2;bestPipe=pipe;bestPx=pipe.end.x;bestPy=pipe.end.y;}
});

if(bestPipe){
var branchTag=gPTag(conn.type);
PP.push({
id:Date.now()+Math.random()*10000,
sys:conn.type,tag:branchTag,
start:{x:bestPx,y:bestPy},
end:{x:cpx,y:cpy},
size:conn.size||15,
material:bestPipe.material||getDefaultMaterial(conn.type),
elev:bestPipe.elev||3000,slope:0,
_fromFixture:fx.tag,_fromConnector:ci,
_connFixture:fx.tag,_auto:true
});
created++;
}
});

uSch();draw();
openFixtureConnectorPanel(fx);
document.getElementById('cMode').textContent='Auto-connected '+created+' pipe(s) to '+fx.tag;
}

// ── CREATE ALL DROPS FOR FIXTURE ──
function createAllDropsForFixture(){
if(!window._activeFxPanel)return;
var fx=window._activeFxPanel;
var info=PLUMB_FIX[fx.fxType];
if(!info||!info.connectors)return;

svU();
var created=0;
info.connectors.forEach(function(conn,ci){
var pipeSys=PIPE_SYS[conn.type]||{};
var mainElev=pipeSys.runH||3000;
var fixtureElev=conn.elev||info.elev_mm||0;
var dropHeight=Math.abs(mainElev-fixtureElev);
if(dropHeight<100)return;

// Check if drop already exists
var hasDrop=false;
PIPE_DROPS.forEach(function(pd){
if(pd._fromFixture===fx.tag&&pd.sys===conn.type)hasDrop=true;
});
if(hasDrop)return;

var pw=(info.plan.w/2)*mm2px(1)*10;
var ph=(info.plan.h/2)*mm2px(1)*10;
var cpx=0,cpy=0;
switch(conn.pos){
case 'left':cpx=fx.x-pw-6/zm;cpy=fx.y;break;
case 'right':cpx=fx.x+pw+6/zm;cpy=fx.y;break;
case 'top':case 'back':cpx=fx.x;cpy=fx.y-ph-6/zm;break;
case 'bottom':cpx=fx.x;cpy=fx.y+ph+6/zm;break;
default:cpx=fx.x;cpy=fx.y+ph+6/zm;
}

PIPE_DROPS.push({
id:Date.now()+ci,x:cpx,y:cpy,sys:conn.type,
dir:pipeSys.isSupply?'down':'up',
elev_top:pipeSys.isSupply?mainElev:fixtureElev,
elev_btm:pipeSys.isSupply?fixtureElev:mainElev,
size:conn.size||15,_fromFixture:fx.tag,_auto:true
});
created++;
});

uSch();draw();
openFixtureConnectorPanel(fx);
document.getElementById('cMode').textContent='Created '+created+' drop(s) for '+fx.tag;
}

// ── CONTEXT MENU SHORTCUTS ──
function ctxDrawPipeFromFixture(){
hideCtx();
if(!selPX)return;
openFixtureConnectorPanel(selPX);
}

function ctxCreateDropToFixture(){
hideCtx();
if(!selPX)return;
var info=PLUMB_FIX[selPX.fxType];
if(!info)return;
window._activeFxPanel=selPX;
createAllDropsForFixture();
}

function ctxEditFixtureAllProps(){
hideCtx();
if(!selPX)return;
openFixtureConnectorPanel(selPX);
}

function ctxDisconnectFixture(){
hideCtx();
if(!selPX)return;
var fx=selPX;
var connPipes=_getConnectedPipes(fx);
if(!connPipes.length){alert('No pipes connected to '+fx.tag);return;}
if(!confirm('Disconnect '+connPipes.length+' pipe(s) from '+fx.tag+'?'))return;
svU();
connPipes.forEach(function(cp){
PP=PP.filter(function(p){return p.id!==cp.id;});
});
uSch();draw();
document.getElementById('cMode').textContent='Disconnected '+connPipes.length+' pipe(s) from '+fx.tag;
}

// ── DOUBLE-CLICK ON FIXTURE: Open panel ──
var _origDblClick=cv.ondblclick;
cv.addEventListener('dblclick',function(e){
var rect=cv.getBoundingClientRect();
var mx=e.clientX-rect.left,my=e.clientY-rect.top;
var px2=(mx-panX)/zm,py2=(my-panY)/zm;
var fx2=fXA(px2,py2);
if(fx2){
var info2=PLUMB_FIX[fx2.fxType];
if(info2&&!info2._isSprinkler){
e.preventDefault();e.stopPropagation();
selPX=fx2;
openFixtureConnectorPanel(fx2);
return;
}
}
});

// ═══════════════════════════════════════════════════════════════
// V9.22 — ANNOTATION SYSTEM + SMART SELECTION + PERSISTENT PLACEMENT
// ═══════════════════════════════════════════════════════════════

// ═══ 1. ANNOTATION SYSTEM — Leader Lines with Text ═══
function startAnnotation(){
cancelAllModes();
tool={t:'annotate',step:'anchor'};
document.getElementById('cMode').textContent='\u{1F4DD} ANNOTATE: Click on any element — Right-click/ESC to stop';
}
function handleAnnotateClick(p){
if(tool.step==='anchor'){
var target=findNearestElement(p);
if(!target){
  // Allow free-placement annotation (no linked element)
  tool._annotAnchor={x:p.x,y:p.y,targetId:null,targetType:'free',targetName:'Custom Note'};
  tool.step='leader';
  document.getElementById('cMode').textContent='\u{1F4DD} Click where to place annotation text (no element linked)';
  return true;
}
tool._annotAnchor={x:target.x,y:target.y,targetId:target.id,targetType:target.type,targetName:target.name};
tool.step='leader';
document.getElementById('cMode').textContent='\u{1F4DD} Click where to place annotation text (leader end point)';
return true;
}
if(tool.step==='leader'){
showAnnotTextInput(tool._annotAnchor,{x:p.x,y:p.y});
return true;
}
return false;
}
function findNearestElement(p){
var best=null,bestDist=Math.max(40, 25/zm); // Generous detection radius for annotation tool
EL_SOCKETS.forEach(function(sk){
var d=Math.sqrt((p.x-sk.x)**2+(p.y-sk.y)**2);
if(d<bestDist){bestDist=d;var si=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType];best={x:sk.x,y:sk.y,id:sk.id,type:'socket',name:si?.name||sk.tag};}
});
EL_DBS.forEach(function(db){
var d=Math.sqrt((p.x-db.x)**2+(p.y-db.y)**2);
if(d<bestDist){bestDist=d;best={x:db.x,y:db.y,id:db.id,type:'db',name:db.tag+' ('+db.dbType+')'};}
});
if(typeof PX!=='undefined')PX.forEach(function(px){
var d=Math.sqrt((p.x-px.x)**2+(p.y-px.y)**2);
if(d<bestDist){
  bestDist=d;
  var info=PLUMB_FIX[px.fxType]||{};
  var fxText=px.tag||px.fxType;
  if(info._isSprinkler){
    var spkType=info._sprinklerType||'SSP';
    var spkDB=SPRINKLER_DB[spkType]||{};
    fxText=px.tag+'\n'+(info.name||spkType)+'\nK='+spkDB.kFactor;
  }else{
    fxText=px.tag+'\n'+(info.name||px.fxType);
  }
  best={x:px.x,y:px.y,id:px.id,type:'fixture',name:fxText};
}
});
IT.forEach(function(it){
var d=Math.sqrt((p.x-it.x)**2+(p.y-it.y)**2);
if(d<bestDist){bestDist=d;best={x:it.x,y:it.y,id:it.id,type:'item',name:it.tag||it.lb};}
});
if(typeof LV_DEVICES!=='undefined')LV_DEVICES.forEach(function(lv){
var d=Math.sqrt((p.x-lv.x)**2+(p.y-lv.y)**2);
if(d<bestDist){bestDist=d;best={x:lv.x,y:lv.y,id:lv.id,type:'lv',name:lv.tag||lv.devType};}
});
D.forEach(function(dd){
// OSNAP NEAREST: Project click point onto duct body
var ddx=dd.end.x-dd.start.x, ddy=dd.end.y-dd.start.y;
var lsq=ddx*ddx+ddy*ddy;
var nearX, nearY;
if(lsq<1){
  nearX=dd.start.x; nearY=dd.start.y;
} else {
  var t=Math.max(0,Math.min(1,((p.x-dd.start.x)*ddx+(p.y-dd.start.y)*ddy)/lsq));
  nearX=dd.start.x+t*ddx;
  nearY=dd.start.y+t*ddy;
}
var d=Math.sqrt((p.x-nearX)**2+(p.y-nearY)**2);
if(d<bestDist){
  bestDist=d;
  var ductLen=Math.sqrt(lsq)/ppm;
  var ductText=dd.tag||dd.type;
  ductText+='\n'+dSzStr(dd);
  ductText+='\nL='+ductLen.toFixed(2)+'m';
  best={x:nearX,y:nearY,id:dd.id,type:'duct',name:ductText};
}
});
// ADD PIPES for annotation with technical data
// Use perpendicular distance to pipe BODY, not midpoint distance
if(typeof PP!=='undefined')PP.forEach(function(pp){
  var lsq=(pp.end.x-pp.start.x)**2+(pp.end.y-pp.start.y)**2;
  if(lsq<1)return; // Skip zero-length pipes
  // Calculate perpendicular projection onto pipe
  var t=Math.max(0,Math.min(1,((p.x-pp.start.x)*(pp.end.x-pp.start.x)+(p.y-pp.start.y)*(pp.end.y-pp.start.y))/lsq));
  var pjx=pp.start.x+t*(pp.end.x-pp.start.x);
  var pjy=pp.start.y+t*(pp.end.y-pp.start.y);
  var d=Math.sqrt((p.x-pjx)**2+(p.y-pjy)**2); // Distance to pipe body
  if(d<bestDist){
    bestDist=d;
    // OSNAP NEAREST: Use projected point on pipe body, not midpoint
    var sys=PIPE_SYS[pp.sys]||{};
    var pipeLen=Math.sqrt((pp.end.x-pp.start.x)**2+(pp.end.y-pp.start.y)**2)/ppm;
    var pipeText=pp.tag+'\n';
    pipeText+=sys.abbr||pp.sys;
    pipeText+=' Ø'+pp.size;
    pipeText+='\nL='+pipeLen.toFixed(2)+'m';
    if(pp.material)pipeText+='\n'+pp.material;
    best={x:pjx,y:pjy,id:pp.id,type:'pipe',name:pipeText};
  }
});
// ADD VALVES for annotation
if(typeof PV!=='undefined')PV.forEach(function(vv){
var d=Math.sqrt((p.x-vv.x)**2+(p.y-vv.y)**2);
if(d<bestDist){
  bestDist=d;
  var vInfo=VALVE_DB[vv.vlvType]||{};
  var vText=vv.tag+'\n'+(vInfo.name||vv.vlvType)+'\nØ'+vv.size;
  best={x:vv.x,y:vv.y,id:vv.id,type:'valve',name:vText};
}
});
// ADD CABLE TRAYS for annotation (perpendicular snap to body)
if(typeof EL_CTRAYS!=='undefined')EL_CTRAYS.forEach(function(ct){
  var lsq=(ct.end.x-ct.start.x)**2+(ct.end.y-ct.start.y)**2;
  if(lsq<1)return;
  var t=Math.max(0,Math.min(1,((p.x-ct.start.x)*(ct.end.x-ct.start.x)+(p.y-ct.start.y)*(ct.end.y-ct.start.y))/lsq));
  var pjx=ct.start.x+t*(ct.end.x-ct.start.x);
  var pjy=ct.start.y+t*(ct.end.y-ct.start.y);
  var d=Math.sqrt((p.x-pjx)**2+(p.y-pjy)**2);
  if(d<bestDist){
    bestDist=d;
    var ctInfo=CTRAY_DB[ct.ctType]||{};
    var ctSvc=RW_SERVICES[ct.service]||RW_SERVICES.GEN;
    var ctLen=Math.sqrt(lsq)/ppm;
    var ctText=(ct.tag||'CT')+'\n['+ctSvc.abbr+'] '+(ctInfo.type||'')+'\n'+ctInfo.w+'×'+ctInfo.h+'mm\nT:'+(ct.thickness||'-')+'mm\nL='+ctLen.toFixed(2)+'m\nEL:'+ct.elev+'mm'+(ct.finish?' | '+ct.finish:'');
    best={x:pjx,y:pjy,id:ct.id,type:'ctray',name:ctText};
  }
});
// ADD RACEWAYS for annotation (perpendicular snap to body)
if(typeof EL_RACEWAYS!=='undefined')EL_RACEWAYS.forEach(function(rw){
  var lsq=(rw.end.x-rw.start.x)**2+(rw.end.y-rw.start.y)**2;
  if(lsq<1)return;
  var t=Math.max(0,Math.min(1,((p.x-rw.start.x)*(rw.end.x-rw.start.x)+(p.y-rw.start.y)*(rw.end.y-rw.start.y))/lsq));
  var pjx=rw.start.x+t*(rw.end.x-rw.start.x);
  var pjy=rw.start.y+t*(rw.end.y-rw.start.y);
  var d=Math.sqrt((p.x-pjx)**2+(p.y-pjy)**2);
  if(d<bestDist){
    bestDist=d;
    var rwInfo=RACEWAY_DB[rw.rwType]||{};
    var rwSvc=RW_SERVICES[rw.service]||RW_SERVICES.GEN;
    var rwLen=Math.sqrt(lsq)/ppm;
    var rwText=(rw.tag||'RW')+'\n['+rwSvc.abbr+'] '+(rwInfo.w||'')+'×'+(rwInfo.h||'')+'mm\nL='+rwLen.toFixed(2)+'m\nEL:'+(rw.elev||'—')+'mm';
    best={x:pjx,y:pjy,id:rw.id,type:'raceway',name:rwText};
  }
});
// ADD JUNCTION BOXES for annotation
if(typeof EL_JBOXES!=='undefined')EL_JBOXES.forEach(function(jb){
  var d=Math.sqrt((p.x-jb.x)**2+(p.y-jb.y)**2);
  if(d<bestDist){
    bestDist=d;
    var jbText=(jb.tag||'JB')+'\n'+(jb.juncType||'Junction')+'\n'+jb.width+'×'+(jb.trayHeight||jb.height||50)+'mm\nEL:'+(jb.elev||'—')+'mm';
    best={x:jb.x,y:jb.y,id:jb.id,type:'junction',name:jbText};
  }
});
// ADD CEILING TRUNKING for annotation
if(typeof EL_CEILTRUNKS!=='undefined')EL_CEILTRUNKS.forEach(function(tk){
  var lsq=(tk.end.x-tk.start.x)**2+(tk.end.y-tk.start.y)**2;
  if(lsq<1)return;
  var t=Math.max(0,Math.min(1,((p.x-tk.start.x)*(tk.end.x-tk.start.x)+(p.y-tk.start.y)*(tk.end.y-tk.start.y))/lsq));
  var pjx=tk.start.x+t*(tk.end.x-tk.start.x);
  var pjy=tk.start.y+t*(tk.end.y-tk.start.y);
  var d=Math.sqrt((p.x-pjx)**2+(p.y-pjy)**2);
  if(d<bestDist){
    bestDist=d;
    var tInfo=CEIL_TRUNK_DB[tk.trunkType]||{};
    var tSvc=TRUNK_SERVICES[tk.service]||TRUNK_SERVICES.GEN;
    var tkLen=Math.sqrt(lsq)/ppm;
    var tkText=(tk.tag||'TK')+'\n['+tSvc.abbr+'] '+tInfo.w+'×'+tInfo.h+'mm\nL='+tkLen.toFixed(2)+'m\nEL:'+tk.elev+'mm';
    best={x:pjx,y:pjy,id:tk.id,type:'trunking',name:tkText};
  }
});
return best;
}
function showAnnotTextInput(anchor,textPt){
var existing=document.getElementById('annotTextPop');if(existing)existing.remove();
var defText=anchor.targetName||'';
var pop=document.createElement('div');pop.id='annotTextPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #1565C0;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:380px;';
var h='<div style="background:linear-gradient(135deg,#1565C0,#0D47A1);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.85rem">\u{1F4DD} Annotation \u2014 '+anchor.targetType.toUpperCase()+'</span>';
h+='<button onclick="cancelAnnot()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-weight:700">\u2715</button></div>';
h+='<div style="padding:14px">';
h+='<div style="margin-bottom:8px"><label style="font-size:0.75rem;font-weight:600;color:#1565C0">Annotation Text:</label>';
h+='<textarea id="annotText" rows="3" style="width:100%;padding:6px;border:2px solid #1565C0;border-radius:4px;font-size:0.8rem;resize:vertical;margin-top:4px">'+defText+'</textarea></div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:6px;margin-bottom:10px">';
h+='<div><label style="font-size:0.65rem;font-weight:600">Style:</label><select id="annotStyle" style="width:100%;padding:4px;font-size:0.7rem;border:1px solid #999;border-radius:3px">';
h+='<option value="leader">Leader + Text</option><option value="box">Box + Leader</option><option value="cloud">Cloud + Leader</option><option value="circle">Circle + Leader</option></select></div>';
h+='<div><label style="font-size:0.65rem;font-weight:600">Color:</label><select id="annotColor" style="width:100%;padding:4px;font-size:0.7rem;border:1px solid #999;border-radius:3px">';
h+='<option value="#1565C0">Blue</option><option value="#D50000">Red</option><option value="#2E7D32">Green</option><option value="#E65100">Orange</option><option value="#6A1B9A">Purple</option><option value="#333">Black</option></select></div>';
h+='<div><label style="font-size:0.65rem;font-weight:600;color:#E91E63">📏 Text Size:</label><select id="annotSize" style="width:100%;padding:4px;font-size:0.7rem;border:1px solid #E91E63;border-radius:3px;font-weight:700">';
h+='<option value="6">6px (Tiny)</option><option value="8">8px (Small)</option><option value="10" selected>10px (Medium)</option><option value="12">12px (Large)</option><option value="14">14px (XL)</option><option value="16">16px (XXL)</option><option value="18">18px (Huge)</option><option value="20">20px (Giant)</option></select></div>';
h+='<div><label style="font-size:0.65rem;font-weight:600">Font:</label><select id="annotFont" style="width:100%;padding:4px;font-size:0.7rem;border:1px solid #999;border-radius:3px">';
h+='<option value="Arial Black" selected>Arial Black</option><option value="Arial">Arial</option><option value="Helvetica">Helvetica</option><option value="JetBrains Mono">JetBrains</option></select></div></div>';
h+='<div style="margin-bottom:10px"><label style="font-size:0.65rem;font-weight:600;color:#888">Quick Templates:</label>';
h+='<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px">';
['TYP.','SEE DWG','VERIFY ON SITE','NIC','EXISTING','NEW','RELOCATE','AS BUILT','FIELD VERIFY','BY OTHERS','REFER SPEC','EL. VARIES'].forEach(function(t){
h+='<button onclick="document.getElementById(\'annotText\').value+=\''+t+' \'" style="padding:2px 6px;font-size:0.55rem;border:1px solid #ccc;border-radius:3px;cursor:pointer;background:#f5f5f5">'+t+'</button>';});
h+='</div></div>';
h+='<div style="display:flex;gap:6px;justify-content:flex-end">';
h+='<button onclick="cancelAnnot()" style="padding:6px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
h+='<button onclick="confirmAnnot()" style="padding:6px 14px;background:#1565C0;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">\u{1F4DD} Add</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
window._annotAnchor=anchor;window._annotTextPt=textPt;
document.getElementById('annotText').focus();
document.getElementById('annotText').select();
}
function cancelAnnot(){
document.getElementById('annotTextPop')?.remove();
tool={t:'annotate',step:'anchor'};
document.getElementById('cMode').textContent='\u{1F4DD} ANNOTATE: Click on any element \u2014 Right-click/ESC to stop';
}
function confirmAnnot(){
var text=document.getElementById('annotText')?.value?.trim();if(!text){cancelAnnot();return;}
svU();
EL_ANNOTATIONS.push({id:Date.now(),tag:'AN-'+String(annotCounter++).padStart(2,'0'),
  anchor:{x:window._annotAnchor.x,y:window._annotAnchor.y},
  text:{x:window._annotTextPt.x,y:window._annotTextPt.y},
  content:text,style:document.getElementById('annotStyle')?.value||'leader',
  color:document.getElementById('annotColor')?.value||'#1565C0',
  fontSize:parseInt(document.getElementById('annotSize')?.value)||10,
  fontFamily:document.getElementById('annotFont')?.value||'Arial Black',
  targetId:window._annotAnchor.targetId,targetType:window._annotAnchor.targetType});
draw();document.getElementById('annotTextPop')?.remove();
tool={t:'annotate',step:'anchor'};
document.getElementById('cMode').textContent='\u{1F4DD} Added annotation. Click next element or ESC to stop';
}

// ═══ ANNOTATION DRAGGING SYSTEM ═══
function findAnnotationAtPoint(p){
  if(!EL_ANNOTATIONS||!EL_ANNOTATIONS.length)return null;
  for(var i=EL_ANNOTATIONS.length-1;i>=0;i--){
    var an=EL_ANNOTATIONS[i];
    var tx=an.text.x,ty=an.text.y;
    var fs=an.fontSize||12;
    var fontFamily=an.fontFamily||'Arial Black';
    var lines=an.content.split('\n');
    var maxW=0;
    // Calculate box dimensions
    cx.font='900 '+(fs/zm)+'px '+fontFamily+',Arial,sans-serif';
    lines.forEach(function(ln){var w=cx.measureText(ln).width;if(w>maxW)maxW=w;});
    var lineH=fs*1.4/zm;
    var totalH=lines.length*lineH;
    var padding=5/zm;
    var bx=tx-padding;
    var by=ty-totalH/2-padding;
    var bw=maxW+padding*2;
    var bh=totalH+padding*2;
    // Check if point is inside box
    if(p.x>=bx&&p.x<=bx+bw&&p.y>=by&&p.y<=by+bh){
      return {annotation:an,index:i};
    }
  }
  return null;
}

function startDragAnnotation(p){
  var found=findAnnotationAtPoint(p);
  if(!found)return false;
  draggingAnnotation={
    annotation:found.annotation,
    index:found.index,
    startMouse:{x:p.x,y:p.y},
    startText:{x:found.annotation.text.x,y:found.annotation.text.y}
  };
  document.getElementById('cMode').textContent='📝 Dragging annotation - Release to place';
  return true;
}

function updateDragAnnotation(p){
  if(!draggingAnnotation)return;
  var dx=p.x-draggingAnnotation.startMouse.x;
  var dy=p.y-draggingAnnotation.startMouse.y;
  draggingAnnotation.annotation.text.x=draggingAnnotation.startText.x+dx;
  draggingAnnotation.annotation.text.y=draggingAnnotation.startText.y+dy;
  draw();
}

function endDragAnnotation(){
  if(draggingAnnotation){
    svU(); // Save to undo
    selAnnot = draggingAnnotation.annotation; // Keep it selected after drag
    document.getElementById('cMode').textContent='📝 Annotation placed — DblClick to edit, Delete to remove, click elsewhere to deselect';
    draggingAnnotation=null;
    draw();
  }
}

// ═══ Draw FAS SLC Loop connections (dashed lines from FACP → devices) ═══
function drawFASLoops(){
if(!LV_DEVICES||LV_DEVICES.length<2)return;
// Only draw if any device has _fasLoop assigned
var hasLoop=LV_DEVICES.some(function(d){return d._fasLoop;});
if(!hasLoop)return;
cx.save();
// Group devices by FACP
var loops={};
LV_DEVICES.forEach(function(d){
  if(d._facpId&&d._fasAddr){
    if(!loops[d._facpId])loops[d._facpId]=[];
    loops[d._facpId].push(d);
  }
});
// Find FACPs
var facps={};
LV_DEVICES.forEach(function(d){
  if(d.devType&&d.devType.indexOf('FACP')>=0)facps[d.id]=d;
});
// Draw each loop
Object.keys(loops).forEach(function(fid){
  var facp=facps[fid];if(!facp)return;
  var devs=loops[fid].sort(function(a,b){return(a._fasAddr||0)-(b._fasAddr||0);});
  if(devs.length===0)return;
  cx.strokeStyle='rgba(213,0,0,0.25)';cx.lineWidth=1.2/zm;
  cx.setLineDash([6/zm,4/zm]);
  // Draw chain: FACP → dev1 → dev2 → ... → back to FACP (Class A)
  cx.beginPath();cx.moveTo(facp.x,facp.y);
  devs.forEach(function(d){cx.lineTo(d.x,d.y);});
  cx.lineTo(facp.x,facp.y); // Class A return
  cx.stroke();
  cx.setLineDash([]);
  // Draw small address numbers at each device
  cx.fillStyle='rgba(213,0,0,0.5)';cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';
  cx.textAlign='left';cx.textBaseline='bottom';
  devs.forEach(function(d){
    if(d._fasAddr)cx.fillText('A'+d._fasAddr,d.x+8/zm,d.y-4/zm);
  });
});
// Also draw PA connections if assigned
LV_DEVICES.forEach(function(d){
  if(d._paAmpId){
    var amp=LV_DEVICES.find(function(a){return a.id===d._paAmpId;});
    if(amp){
      cx.strokeStyle='rgba(21,101,192,0.15)';cx.lineWidth=lwMed();
      cx.setLineDash([4/zm,3/zm]);
      cx.beginPath();cx.moveTo(amp.x,amp.y);cx.lineTo(d.x,d.y);cx.stroke();
      cx.setLineDash([]);
    }
  }
});
cx.restore();
}

// Draw annotations on canvas
// ═══════════════════════════════════════════════════════════════
// ═══ FIXTURE ALIGNMENT GUIDE SYSTEM — Shows alignment lines & distances between all MEP fixtures ═══
// ═══════════════════════════════════════════════════════════════
function drawFixtureAlignmentGuides(){
if(!_showAlignGuides)return;
// Collect ALL fixture points from every MEP system
var pts=[];
var tol=_alignTolerance/zm; // Scale tolerance with zoom
// 1. HVAC Items (air terminals, diffusers, grilles, dampers)
if(IT)IT.forEach(function(it){
  var def=typeof ITEM_DEFS!=='undefined'?ITEM_DEFS[it.tp]:null;
  var cat=def?def.cat:'item';
  pts.push({x:it.x,y:it.y,id:it.id,tag:it.tag||'',type:'hvac',cat:cat,
    label:(def?def.lb:it.tp)||'',col:it.col||'#E91E63',elev:it.elev||3000});
});
// 2. Sprinklers & Plumbing Fixtures
if(PX)PX.forEach(function(fx){
  var fxInfo=typeof PLUMB_FIX!=='undefined'?PLUMB_FIX[fx.fxType]:null;
  var isSprk=fxInfo&&fxInfo._isSprinkler;
  pts.push({x:fx.x,y:fx.y,id:fx.id,tag:fx.tag||'',type:isSprk?'sprinkler':'plumb',
    cat:fx.fxType||'',label:fxInfo?fxInfo.name:fx.fxType,
    col:isSprk?'#D50000':'#5D4037',elev:fx._elev||fx.elev||3000});
});
// 3. Electrical Sockets & Lights
if(EL_SOCKETS)EL_SOCKETS.forEach(function(sk){
  var info=typeof SOCKET_DB!=='undefined'?SOCKET_DB[sk.skType]:null;
  var litInfo=typeof LIGHT_DB!=='undefined'?LIGHT_DB[sk.skType]:null;
  var isLight=!!litInfo;
  pts.push({x:sk.x,y:sk.y,id:sk.id,tag:sk.tag||'',type:isLight?'light':'elec',
    cat:sk.skType||'',label:info?(info.name||sk.skType):(litInfo?(litInfo.name||sk.skType):sk.skType),
    col:isLight?'#F57F17':'#1A237E',elev:sk.elev||3000});
});
// 4. LV Devices (smoke/heat/multi-criteria detectors, speakers, access, CCTV)
if(LV_DEVICES)LV_DEVICES.forEach(function(lv){
  var info=typeof LV_DEVICE_DB!=='undefined'?LV_DEVICE_DB[lv.devType]:null;
  pts.push({x:lv.x,y:lv.y,id:lv.id,tag:lv.tag||'',type:'lv',
    cat:lv.devType||'',label:info?info.name:(lv.devType||'LV'),
    col:info?(info.col||'#455A64'):'#455A64',elev:lv.elev||3000});
});
// 5. VRF Units
if(typeof VRF_ITEMS!=='undefined'&&VRF_ITEMS)VRF_ITEMS.forEach(function(v){
  pts.push({x:v.x,y:v.y,id:v.id,tag:v.tag||'',type:'vrf',
    cat:v.cat||'',label:v.model||v.cat||'VRF',
    col:'#E91E63',elev:v.elev||3000});
});
// 6. Valves
if(PV)PV.forEach(function(v){
  pts.push({x:v.x,y:v.y,id:v.id,tag:v.tag||'',type:'valve',cat:v.vType||'',
    label:v.tag||'Valve',col:'#1565C0',elev:v.elev||0});
});
if(pts.length<1)return;

cx.save();
// ─── FIXTURE-TO-FIXTURE alignment (existing — same X / same Y) ───
if(pts.length>=2){
var hLines=[]; // Horizontal alignment (same Y → horizontal row)
var vLines=[]; // Vertical alignment (same X → vertical column)
var byY=pts.slice().sort(function(a,b){return a.y-b.y;});
var byX=pts.slice().sort(function(a,b){return a.x-b.x;});
for(var i=0;i<byY.length-1;i++){
  var a=byY[i],b=byY[i+1];
  var dy=Math.abs(a.y-b.y);
  if(dy<tol){
    var dx=Math.abs(a.x-b.x);
    if(dx>3/zm&&dx<2000/zm){
      hLines.push({a:a,b:b,dist:dx*1000/ppm});
    }
  }
}
for(var i=0;i<byX.length-1;i++){
  var a=byX[i],b=byX[i+1];
  var dx=Math.abs(a.x-b.x);
  if(dx<tol){
    var dy=Math.abs(a.y-b.y);
    if(dy>3/zm&&dy<2000/zm){
      vLines.push({a:a,b:b,dist:dy*1000/ppm});
    }
  }
}
cx.globalAlpha=0.55;
var lw=0.8/zm;
// Horizontal lines (same Y → horizontal row)
hLines.forEach(function(ln){
  var a=ln.a,b=ln.b;
  var minX=Math.min(a.x,b.x),maxX=Math.max(a.x,b.x);
  var avgY=(a.y+b.y)/2;
  cx.strokeStyle='#00BCD4';cx.lineWidth=lw;cx.setLineDash([3/zm,3/zm]);
  cx.beginPath();cx.moveTo(minX,avgY);cx.lineTo(maxX,avgY);cx.stroke();
  cx.setLineDash([]);
  cx.fillStyle='#00BCD4';
  cx.beginPath();cx.arc(a.x,a.y,2.5/zm,0,Math.PI*2);cx.fill();
  cx.beginPath();cx.arc(b.x,b.y,2.5/zm,0,Math.PI*2);cx.fill();
  if(_alignDistShow){
    var midX=(a.x+b.x)/2;
    var distMm=ln.dist;
    var distTxt=distMm>=1000?(distMm/1000).toFixed(2)+'m':Math.round(distMm)+'mm';
    cx.font='bold '+Math.max(5,6/zm)+'px JetBrains Mono';
    cx.textAlign='center';cx.textBaseline='bottom';
    var tw=cx.measureText(distTxt).width+6/zm;
    cx.fillStyle='rgba(255,255,255,0.88)';
    cx.fillRect(midX-tw/2,avgY-11/zm,tw,10/zm);
    cx.strokeStyle='#00838F';cx.lineWidth=0.4/zm;
    cx.strokeRect(midX-tw/2,avgY-11/zm,tw,10/zm);
    cx.fillStyle='#00838F';
    cx.fillText(distTxt,midX,avgY-2/zm);
    cx.strokeStyle='#00838F';cx.lineWidth=lwMed();
    cx.beginPath();cx.moveTo(minX+1/zm,avgY);cx.lineTo(maxX-1/zm,avgY);cx.stroke();
    var arSz=3/zm;
    cx.fillStyle='#00838F';
    cx.beginPath();cx.moveTo(minX+1/zm,avgY);cx.lineTo(minX+1/zm+arSz,avgY-arSz/2);cx.lineTo(minX+1/zm+arSz,avgY+arSz/2);cx.closePath();cx.fill();
    cx.beginPath();cx.moveTo(maxX-1/zm,avgY);cx.lineTo(maxX-1/zm-arSz,avgY-arSz/2);cx.lineTo(maxX-1/zm-arSz,avgY+arSz/2);cx.closePath();cx.fill();
  }
});
// Vertical lines (same X → vertical column)
vLines.forEach(function(ln){
  var a=ln.a,b=ln.b;
  var minY=Math.min(a.y,b.y),maxY=Math.max(a.y,b.y);
  var avgX=(a.x+b.x)/2;
  cx.strokeStyle='#FF9800';cx.lineWidth=lw;cx.setLineDash([3/zm,3/zm]);
  cx.beginPath();cx.moveTo(avgX,minY);cx.lineTo(avgX,maxY);cx.stroke();
  cx.setLineDash([]);
  cx.fillStyle='#FF9800';
  cx.beginPath();cx.arc(a.x,a.y,2.5/zm,0,Math.PI*2);cx.fill();
  cx.beginPath();cx.arc(b.x,b.y,2.5/zm,0,Math.PI*2);cx.fill();
  if(_alignDistShow){
    var midY=(a.y+b.y)/2;
    var distMm=ln.dist;
    var distTxt=distMm>=1000?(distMm/1000).toFixed(2)+'m':Math.round(distMm)+'mm';
    cx.font='bold '+Math.max(5,6/zm)+'px JetBrains Mono';
    cx.textAlign='left';cx.textBaseline='middle';
    var tw2=cx.measureText(distTxt).width+6/zm;
    cx.fillStyle='rgba(255,255,255,0.88)';
    cx.fillRect(avgX+3/zm,midY-5/zm,tw2,10/zm);
    cx.strokeStyle='#E65100';cx.lineWidth=0.4/zm;
    cx.strokeRect(avgX+3/zm,midY-5/zm,tw2,10/zm);
    cx.fillStyle='#E65100';
    cx.fillText(distTxt,avgX+5/zm,midY);
    cx.strokeStyle='#E65100';cx.lineWidth=lwMed();
    cx.beginPath();cx.moveTo(avgX,minY+1/zm);cx.lineTo(avgX,maxY-1/zm);cx.stroke();
    var arSz2=3/zm;
    cx.fillStyle='#E65100';
    cx.beginPath();cx.moveTo(avgX,minY+1/zm);cx.lineTo(avgX-arSz2/2,minY+1/zm+arSz2);cx.lineTo(avgX+arSz2/2,minY+1/zm+arSz2);cx.closePath();cx.fill();
    cx.beginPath();cx.moveTo(avgX,maxY-1/zm);cx.lineTo(avgX-arSz2/2,maxY-1/zm-arSz2);cx.lineTo(avgX+arSz2/2,maxY-1/zm-arSz2);cx.closePath();cx.fill();
  }
});
} // end fixture-to-fixture

// ═══════════════════════════════════════════════════════════════
// ─── FIXTURE-TO-PIPE / FIXTURE-TO-DUCT PROXIMITY ALIGNMENT ───
// Shows perpendicular projection line + distance from every
// fixture to the nearest pipe or duct centerline
// ═══════════════════════════════════════════════════════════════
var _pdMaxDist = 150/zm; // max world-unit distance to show alignment
cx.globalAlpha=0.65;

pts.forEach(function(fp){
  // ── Find nearest PIPE for sprinklers, plumb fixtures, valves ──
  if(fp.type==='sprinkler'||fp.type==='plumb'||fp.type==='valve'){
    var bestP=null, bestPDist=_pdMaxDist, bestProj=null;
    PP.forEach(function(p){
      if(!p||!p.start||!p.end)return;
      var proj=_nearPtOnSeg(fp.x,fp.y,p.start.x,p.start.y,p.end.x,p.end.y);
      if(proj.dist<bestPDist){
        bestPDist=proj.dist; bestProj=proj; bestP=p;
      }
    });
    if(bestP&&bestProj&&bestPDist>2/zm){
      _drawPDAlignLine(cx,fp,bestProj,bestPDist,bestP,'pipe');
    }
  }
  // ── Find nearest DUCT for HVAC items ──
  if(fp.type==='hvac'||fp.type==='vrf'){
    var bestD=null, bestDDist=_pdMaxDist, bestDProj=null;
    D.forEach(function(d){
      if(!d||!d.start||!d.end)return;
      var proj=_nearPtOnSeg(fp.x,fp.y,d.start.x,d.start.y,d.end.x,d.end.y);
      if(proj.dist<bestDDist){
        bestDDist=proj.dist; bestDProj=proj; bestD=d;
      }
    });
    if(bestD&&bestDProj&&bestDDist>2/zm){
      _drawPDAlignLine(cx,fp,bestDProj,bestDDist,bestD,'duct');
    }
  }
  // ── LV devices, electrical — check both pipes and ducts ──
  if(fp.type==='lv'||fp.type==='elec'||fp.type==='light'){
    var bestAny=null, bestAnyDist=_pdMaxDist, bestAnyProj=null, bestAnySrc='';
    PP.forEach(function(p){
      if(!p||!p.start||!p.end)return;
      var proj=_nearPtOnSeg(fp.x,fp.y,p.start.x,p.start.y,p.end.x,p.end.y);
      if(proj.dist<bestAnyDist){bestAnyDist=proj.dist;bestAnyProj=proj;bestAny=p;bestAnySrc='pipe';}
    });
    D.forEach(function(d){
      if(!d||!d.start||!d.end)return;
      var proj=_nearPtOnSeg(fp.x,fp.y,d.start.x,d.start.y,d.end.x,d.end.y);
      if(proj.dist<bestAnyDist){bestAnyDist=proj.dist;bestAnyProj=proj;bestAny=d;bestAnySrc='duct';}
    });
    if(bestAny&&bestAnyProj&&bestAnyDist>2/zm){
      _drawPDAlignLine(cx,fp,bestAnyProj,bestAnyDist,bestAny,bestAnySrc);
    }
  }
});

cx.globalAlpha=1;
cx.restore();
}

// ═══ UTILITY: Nearest point on line segment ═══
function _nearPtOnSeg(px,py,x1,y1,x2,y2){
  var dx=x2-x1,dy=y2-y1;
  var len2=dx*dx+dy*dy;
  if(len2<0.001)return{x:x1,y:y1,t:0,dist:Math.sqrt((px-x1)*(px-x1)+(py-y1)*(py-y1)),atEnd:true,endIdx:0};
  var t=((px-x1)*dx+(py-y1)*dy)/len2;
  var atEnd=false, endIdx=-1;
  if(t<=0){t=0;atEnd=true;endIdx=0;}
  else if(t>=1){t=1;atEnd=true;endIdx=1;}
  var cx2=x1+t*dx, cy2=y1+t*dy;
  var ddx=px-cx2,ddy=py-cy2;
  return{x:cx2,y:cy2,t:t,dist:Math.sqrt(ddx*ddx+ddy*ddy),atEnd:atEnd,endIdx:endIdx};
}

// ═══ Check if a pipe/duct endpoint is "open" (not connected to anything else) ═══
function _isOpenEnd(seg, endIdx, allSegs){
  var ep = endIdx===0 ? seg.start : seg.end;
  if(!ep)return false;
  var thr = 3/zm;
  for(var i=0;i<allSegs.length;i++){
    var s=allSegs[i];
    if(s===seg||s.id===seg.id)continue;
    if(!s.start||!s.end)continue;
    if(Math.abs(s.start.x-ep.x)<thr&&Math.abs(s.start.y-ep.y)<thr)return false;
    if(Math.abs(s.end.x-ep.x)<thr&&Math.abs(s.end.y-ep.y)<thr)return false;
  }
  return true;
}

// ═══ Draw a single fixture-to-pipe/duct alignment line ═══
function _drawPDAlignLine(cx,fp,proj,dist,seg,srcType){
  var isPipe = srcType==='pipe';
  var lineCol = isPipe ? '#1565C0' : '#E65100';
  var projCol = isPipe ? '#2196F3' : '#FF9800';
  var bgCol   = isPipe ? 'rgba(33,150,243,0.12)' : 'rgba(255,152,0,0.12)';

  // ── Perpendicular drop line from fixture to projection point ──
  cx.strokeStyle=lineCol; cx.lineWidth=1/zm;
  cx.setLineDash([5/zm,3/zm]);
  cx.beginPath(); cx.moveTo(fp.x,fp.y); cx.lineTo(proj.x,proj.y); cx.stroke();
  cx.setLineDash([]);

  // ── Projection point marker (diamond) ──
  cx.fillStyle=projCol;
  var dm=4/zm;
  cx.beginPath();
  cx.moveTo(proj.x,proj.y-dm); cx.lineTo(proj.x+dm,proj.y);
  cx.lineTo(proj.x,proj.y+dm); cx.lineTo(proj.x-dm,proj.y);
  cx.closePath(); cx.fill();

  // ── Small right-angle indicator at projection point ──
  var dx2=fp.x-proj.x, dy2=fp.y-proj.y;
  var pLen=Math.sqrt(dx2*dx2+dy2*dy2);
  if(pLen>1){
    var ux=dx2/pLen, uy=dy2/pLen;
    // Tangent direction along pipe/duct
    var sdx=seg.end.x-seg.start.x, sdy=seg.end.y-seg.start.y;
    var sLen=Math.sqrt(sdx*sdx+sdy*sdy);
    if(sLen>1){
      var tx=sdx/sLen, ty=sdy/sLen;
      var sq=5/zm;
      cx.strokeStyle=lineCol; cx.lineWidth=lwMed();
      cx.beginPath();
      cx.moveTo(proj.x+ux*sq, proj.y+uy*sq);
      cx.lineTo(proj.x+ux*sq+tx*sq, proj.y+uy*sq+ty*sq);
      cx.lineTo(proj.x+tx*sq, proj.y+ty*sq);
      cx.stroke();
    }
  }

  // ── Distance label at midpoint ──
  var mx=(fp.x+proj.x)/2, my=(fp.y+proj.y)/2;
  var distMM=dist/ppm*1000;
  var distTxt=distMM>=1000?(distMM/1000).toFixed(2)+'m':Math.round(distMM)+'mm';
  var fs=Math.max(5,5.5/zm);
  cx.font='bold '+fs+'px JetBrains Mono';
  cx.textAlign='center'; cx.textBaseline='middle';
  var tw=cx.measureText(distTxt).width+6/zm;
  var th=fs+4/zm;
  // Offset label perpendicular to line
  var nx=0,ny=-8/zm;
  if(pLen>1){nx=-(fp.y-proj.y)/pLen*8/zm; ny=(fp.x-proj.x)/pLen*8/zm;}
  cx.fillStyle='rgba(255,255,255,0.92)';
  cx.fillRect(mx+nx-tw/2, my+ny-th/2, tw, th);
  cx.strokeStyle=lineCol; cx.lineWidth=lwThin();
  cx.strokeRect(mx+nx-tw/2, my+ny-th/2, tw, th);
  cx.fillStyle=lineCol;
  cx.fillText(distTxt, mx+nx, my+ny);

  // ── Dimension arrows at both ends ──
  if(pLen>8/zm){
    var arSz=3.5/zm;
    cx.fillStyle=lineCol;
    // Arrow at fixture end
    cx.beginPath();
    cx.moveTo(fp.x,fp.y);
    cx.lineTo(fp.x-(dx2/pLen)*arSz+(dy2/pLen)*arSz/2, fp.y-(dy2/pLen)*arSz-(dx2/pLen)*arSz/2);
    cx.lineTo(fp.x-(dx2/pLen)*arSz-(dy2/pLen)*arSz/2, fp.y-(dy2/pLen)*arSz+(dx2/pLen)*arSz/2);
    cx.closePath(); cx.fill();
    // Arrow at projection end
    cx.beginPath();
    cx.moveTo(proj.x,proj.y);
    cx.lineTo(proj.x+(dx2/pLen)*arSz+(dy2/pLen)*arSz/2, proj.y+(dy2/pLen)*arSz-(dx2/pLen)*arSz/2);
    cx.lineTo(proj.x+(dx2/pLen)*arSz-(dy2/pLen)*arSz/2, proj.y+(dy2/pLen)*arSz+(dx2/pLen)*arSz/2);
    cx.closePath(); cx.fill();
  }

  // ── Highlight OPEN ends of the pipe/duct near the fixture ──
  var allSegs = isPipe ? PP : D;
  [0,1].forEach(function(ei){
    var ep = ei===0 ? seg.start : seg.end;
    if(!ep)return;
    var eDist=Math.sqrt((fp.x-ep.x)*(fp.x-ep.x)+(fp.y-ep.y)*(fp.y-ep.y));
    if(eDist > 200/zm) return; // only show if fixture is reasonably close
    if(_isOpenEnd(seg,ei,allSegs)){
      // Green pulsing ring at open end
      cx.strokeStyle='#00C853'; cx.lineWidth=2/zm;
      cx.setLineDash([3/zm,2/zm]);
      cx.beginPath(); cx.arc(ep.x,ep.y,6/zm,0,Math.PI*2); cx.stroke();
      cx.setLineDash([]);
      // "OPEN" label
      cx.font='bold '+Math.max(4,4.5/zm)+'px JetBrains Mono';
      cx.fillStyle='#00C853'; cx.textAlign='center'; cx.textBaseline='bottom';
      cx.fillText('OPEN',ep.x,ep.y-7/zm);
      // Distance from fixture to this open end
      var eDistMM=eDist/ppm*1000;
      var eTxt=eDistMM>=1000?(eDistMM/1000).toFixed(2)+'m':Math.round(eDistMM)+'mm';
      cx.strokeStyle='rgba(0,200,83,0.45)'; cx.lineWidth=0.7/zm;
      cx.setLineDash([3/zm,4/zm]);
      cx.beginPath(); cx.moveTo(fp.x,fp.y); cx.lineTo(ep.x,ep.y); cx.stroke();
      cx.setLineDash([]);
      var emx=(fp.x+ep.x)/2, emy=(fp.y+ep.y)/2;
      cx.font='bold '+Math.max(4,4/zm)+'px JetBrains Mono';
      var etw=cx.measureText(eTxt).width+4/zm;
      cx.fillStyle='rgba(255,255,255,0.85)';
      cx.fillRect(emx-etw/2,emy-4/zm,etw,8/zm);
      cx.fillStyle='#00C853'; cx.textAlign='center'; cx.textBaseline='middle';
      cx.fillText(eTxt,emx,emy);
    }
  });
}
// Toggle alignment guides
function toggleAlignGuides(){_showAlignGuides=!_showAlignGuides;draw();
var btn=document.getElementById('btnAlignGuide');
if(btn)btn.textContent=_showAlignGuides?'\uD83D\uDCD0Align\u2713':'\uD83D\uDCD0Align\u2717';
document.getElementById('cMode').textContent='Alignment Guides: '+(_showAlignGuides?'ON \u2713':'OFF \u2717');
}

// ═══ MID-DRAW ELEVATION CHANGE ═══
// Works during pipe/duct/cable tray/raceway/trunking continuous drawing
function midDrawElevChange(){
var mode=null,curElev=0,input=null;
// Detect which drawing mode is active
if(pendPipe&&pendPipe.start){
  mode='pipe';curElev=pendPipe.elev||3000;input='pbElev';
}else if(pendD||pendEndpoint){
  mode='duct';curElev=(pendD||pendEndpoint).elev||parseInt(document.getElementById('dbElev').value)||3000;input='dbElev';
}else if(rwDrawMode==='raceway'&&rwDrawStart){
  mode='raceway';curElev=rwDrawElev||3000;
}else if(rwDrawMode==='ctray'&&rwDrawStart){
  mode='ctray';curElev=rwDrawElev||3000;
}else if(trunkDrawMode&&trunkDrawStart){
  mode='trunk';curElev=trunkDrawElev||3000;
}
if(!mode){
  document.getElementById('cMode').textContent='\u26A0 Start drawing first (pipe/duct/cable tray/raceway/trunk), then change elevation';
  return;
}
// Show popup
var ex=document.getElementById('midElevPop');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='midElevPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:3px solid #E65100;border-radius:12px;padding:0;box-shadow:0 8px 32px rgba(0,0,0,0.4);font-family:Outfit;min-width:340px;';
var h='<div style="background:linear-gradient(135deg,#BF360C,#E65100);color:#fff;padding:12px 16px;border-radius:10px 10px 0 0;font-weight:700;font-size:0.9rem">\u2B0D Change Elevation Mid-Draw</div>';
h+='<div style="padding:14px">';
h+='<div style="font-size:0.7rem;color:#546E7A;margin-bottom:6px">Drawing Mode: <b style="color:#E65100">'+mode.toUpperCase()+'</b> | Current Elevation: <b>'+curElev+'mm</b></div>';
h+='<div style="margin-bottom:10px"><label style="font-size:0.72rem;font-weight:700;color:#BF360C">New Elevation (mm FFL)</label>';
h+='<input id="midElevVal" type="number" value="'+curElev+'" min="0" max="30000" step="50" style="width:100%;padding:8px;font-size:0.85rem;border:2px solid #E65100;border-radius:6px;font-weight:700;text-align:center" autofocus></div>';
h+='<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:10px">';
[1500,2500,2700,3000,3200,3500,4000,5000].forEach(function(v){
  h+='<button onclick="document.getElementById(\'midElevVal\').value='+v+'" style="padding:4px;font-size:0.65rem;border:1px solid #E65100;border-radius:4px;background:'+(v===curElev?'#E65100':'#FFF3E0')+';color:'+(v===curElev?'#fff':'#BF360C')+';cursor:pointer;font-weight:600">'+v+'</button>';
});
h+='</div>';
h+='<div style="display:flex;gap:8px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'midElevPop\').remove()" style="padding:6px 16px;background:#eee;border:1px solid #ccc;border-radius:5px;cursor:pointer;font-size:0.75rem">Cancel</button>';
h+='<button onclick="_applyMidElev(\''+mode+'\')" style="padding:6px 16px;background:linear-gradient(135deg,#BF360C,#E65100);color:#fff;border:none;border-radius:5px;cursor:pointer;font-weight:700;font-size:0.75rem">\u2B0D Apply & Continue</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
document.getElementById('midElevVal').focus();
document.getElementById('midElevVal').select();
// Enter key to apply
document.getElementById('midElevVal').addEventListener('keydown',function(e){
  if(e.key==='Enter'){e.preventDefault();_applyMidElev(mode);}
  if(e.key==='Escape'){document.getElementById('midElevPop').remove();}
});
}

function _applyMidElev(mode){
var newElev=parseInt(document.getElementById('midElevVal').value)||3000;
var pop=document.getElementById('midElevPop');if(pop)pop.remove();
if(mode==='pipe'){
  var oldElev=pendPipe?pendPipe.elev||3000:3000;
  document.getElementById('pbElev').value=newElev;
  if(pendPipe)pendPipe.elev=newElev;
  if(Math.abs(newElev-oldElev)>=50){
    var px=pendPipe?pendPipe.start.x:0,py=pendPipe?pendPipe.start.y:0;
    addElevMarker(px,py,oldElev,newElev,'pipe','#00695C','','');
  }
  document.getElementById('cMode').textContent='\u2B0D Pipe elevation changed: '+oldElev+'\u2192'+newElev+'mm \u2014 Continue drawing';
}else if(mode==='duct'){
  var oldE2=parseInt(document.getElementById('dbElev').value)||3000;
  document.getElementById('dbElev').value=newElev;
  if(pendD)pendD.elev=newElev;
  if(pendEndpoint)pendEndpoint.elev=newElev;
  document.getElementById('cMode').textContent='\u2B0D Duct elevation changed: '+oldE2+'\u2192'+newElev+'mm \u2014 Continue drawing';
}else if(mode==='raceway'||mode==='ctray'){
  var oldE3=rwDrawElev||3000;
  rwDrawElev=newElev;
  if(Math.abs(newElev-oldE3)>=50&&rwDrawStart){
    addElevMarker(rwDrawStart.x,rwDrawStart.y,oldE3,newElev,mode,
      mode==='ctray'?'#37474F':'#6A1B9A','',mode==='ctray'?'Cable Tray':'Raceway');
  }
  document.getElementById('cMode').textContent='\u2B0D '+mode+' elevation changed: '+oldE3+'\u2192'+newElev+'mm \u2014 Continue drawing';
}else if(mode==='trunk'){
  var oldE4=trunkDrawElev||3000;
  trunkDrawElev=newElev;
  if(Math.abs(newElev-oldE4)>=50&&trunkDrawStart){
    addElevMarker(trunkDrawStart.x,trunkDrawStart.y,oldE4,newElev,'trunk',
      '#0277BD','','Trunking');
  }
  document.getElementById('cMode').textContent='\u2B0D Trunking elevation changed: '+oldE4+'\u2192'+newElev+'mm \u2014 Continue drawing';
}
draw();
}

// ═══════════════════════════════════════════════════════════════
// ═══ INLINE ELEVATION CHANGE SYSTEM — Pipes, Ducts, Cable Trays, Raceways, Trunking ═══
// ═══════════════════════════════════════════════════════════════
// Elevation transition markers stored per-element
var ELEV_MARKERS=[];  // {id, x, y, dir:'up'|'down', diff, fromElev, toElev, sysType:'pipe'|'duct'|'ctray'|'rw'|'trunk', sysCol, tag, size}

function addElevMarker(x,y,fromElev,toElev,sysType,sysCol,tag,size){
var diff=Math.abs(toElev-fromElev);
if(diff<10)return null;
var dir=toElev>fromElev?'up':'down';
var marker={
  id:Date.now()+Math.random()*1000,
  x:x,y:y,dir:dir,diff:diff,
  fromElev:fromElev,toElev:toElev,
  sysType:sysType,sysCol:sysCol||'#333',
  tag:tag||'',size:size||''
};
ELEV_MARKERS.push(marker);
return marker;
}

// Draw all elevation markers
function drawElevMarkers(){
if(!ELEV_MARKERS||ELEV_MARKERS.length===0)return;
ELEV_MARKERS.forEach(function(mk){
  var arSz=14/zm;
  var isUp=mk.dir==='up';
  cx.save();
  // Arrow background circle
  cx.fillStyle=isUp?'rgba(21,101,192,0.15)':'rgba(198,40,40,0.15)';
  cx.beginPath();cx.arc(mk.x,mk.y,arSz*1.2,0,Math.PI*2);cx.fill();
  // Arrow shape
  cx.fillStyle=isUp?'#1565C0':'#C62828';cx.strokeStyle=cx.fillStyle;cx.lineWidth=2/zm;
  cx.beginPath();
  if(isUp){
    cx.moveTo(mk.x,mk.y-arSz);
    cx.lineTo(mk.x-arSz*0.65,mk.y+arSz*0.35);
    cx.lineTo(mk.x-arSz*0.2,mk.y+arSz*0.2);
    cx.lineTo(mk.x-arSz*0.2,mk.y+arSz);
    cx.lineTo(mk.x+arSz*0.2,mk.y+arSz);
    cx.lineTo(mk.x+arSz*0.2,mk.y+arSz*0.2);
    cx.lineTo(mk.x+arSz*0.65,mk.y+arSz*0.35);
  }else{
    cx.moveTo(mk.x,mk.y+arSz);
    cx.lineTo(mk.x-arSz*0.65,mk.y-arSz*0.35);
    cx.lineTo(mk.x-arSz*0.2,mk.y-arSz*0.2);
    cx.lineTo(mk.x-arSz*0.2,mk.y-arSz);
    cx.lineTo(mk.x+arSz*0.2,mk.y-arSz);
    cx.lineTo(mk.x+arSz*0.2,mk.y-arSz*0.2);
    cx.lineTo(mk.x+arSz*0.65,mk.y-arSz*0.35);
  }
  cx.closePath();cx.fill();
  // Label: direction + elevation change
  cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';
  cx.textAlign='center';
  cx.fillStyle=isUp?'#0D47A1':'#B71C1C';
  var lbl=(isUp?'\u2191 UP ':'\u2193 DN ')+mk.diff+'mm';
  var lbl2=mk.fromElev+'\u2192'+mk.toElev+'mm';
  var lblY=isUp?mk.y-arSz-4/zm:mk.y+arSz+10/zm;
  // Background
  var tw3=Math.max(cx.measureText(lbl).width,cx.measureText(lbl2).width)+6/zm;
  cx.fillStyle='rgba(255,255,255,0.9)';
  cx.fillRect(mk.x-tw3/2,lblY-8/zm,tw3,16/zm);
  cx.strokeStyle=isUp?'#1565C0':'#C62828';cx.lineWidth=lwMed();
  cx.strokeRect(mk.x-tw3/2,lblY-8/zm,tw3,16/zm);
  cx.fillStyle=isUp?'#0D47A1':'#B71C1C';
  cx.textBaseline='bottom';
  cx.fillText(lbl,mk.x,lblY);
  cx.font=Math.max(4,5.5/zm)+'px JetBrains Mono';
  cx.fillStyle='#546E7A';cx.textBaseline='top';
  cx.fillText(lbl2,mk.x,lblY);
  // System type badge
  cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px Outfit';
  cx.fillStyle=mk.sysCol;cx.textBaseline='top';
  cx.fillText(mk.sysType.toUpperCase()+' '+mk.size,mk.x,lblY+8/zm);
  cx.restore();
});
}

function drawAnnotations(){
if(!showAnnotations)return;
if(!EL_ANNOTATIONS||!EL_ANNOTATIONS.length)return;
EL_ANNOTATIONS.forEach(function(an){
var ax=an.anchor.x,ay=an.anchor.y,tx=an.text.x,ty=an.text.y;
var col='#000000'; // BLACK text
var fs=an.fontSize||12;
var fontFamily=an.fontFamily||'Arial Black';
cx.save();

// ═══ PERMANENT LABEL RENDERING (No leader, same style as pipe text) ═══
if(an.isPermanentLabel){
  // Render as simple text label like pipe labels
  cx.font='900 '+(fs/zm)+'px '+fontFamily+',Arial,sans-serif';
  cx.fillStyle='#000';
  cx.textAlign='center';
  cx.textBaseline='middle';
  
  // Split into lines and draw
  var lines=an.content.split('\n');
  var lineH=fs*1.3/zm;
  
  // White background box
  var maxW=0;
  lines.forEach(function(ln){var w=cx.measureText(ln).width;if(w>maxW)maxW=w;});
  var padding=4/zm;
  var totalH=lines.length*lineH;
  
  cx.fillStyle='rgba(255,255,255,0.9)';
  cx.fillRect(tx-maxW/2-padding,ty-totalH/2-padding,maxW+padding*2,totalH+padding*2);
  
  // Draw text lines
  cx.fillStyle='#000';
  lines.forEach(function(ln,idx){
    var yPos=ty-totalH/2+(idx+0.5)*lineH;
    cx.fillText(ln,tx,yPos);
  });
  
  // Selection highlight
  if(selAnnot&&selAnnot.id===an.id){
    cx.strokeStyle='#2196F3';
    cx.lineWidth=2/zm;
    cx.strokeRect(tx-maxW/2-padding-2/zm,ty-totalH/2-padding-2/zm,maxW+padding*2+4/zm,totalH+padding*2+4/zm);
  }
  
  cx.restore();
  return; // Skip annotation rendering
}

// Calculate box dimensions first to get actual box position
cx.font='900 '+(fs/zm)+'px '+fontFamily+',Arial,sans-serif';
var lines=an.content.split('\n');
var maxW=0;
lines.forEach(function(ln){var w=cx.measureText(ln).width;if(w>maxW)maxW=w;});
var lineH=fs*1.4/zm;
var totalH=lines.length*lineH;
var padding=5/zm;

// Box position
var bx=tx-padding;
var by=ty-totalH/2-padding;
var bw=maxW+padding*2;
var bh=totalH+padding*2;

// ═══ LEADER LINE FROM ANCHOR TO BOX EDGE ═══
// Calculate which edge of box the leader should connect to
var dx=tx-ax, dy=ty-ay;
var angle=Math.atan2(dy,dx);

// Find intersection point on box edge at 15° from anchor
var boxCenterX=bx+bw/2;
var boxCenterY=by+bh/2;

// Connect to closest edge of box
var leaderEndX, leaderEndY;
if(Math.abs(dx)>Math.abs(dy)){
  // Horizontal - connect to left or right edge
  if(dx>0){
    leaderEndX=bx; // Left edge
    leaderEndY=boxCenterY;
  }else{
    leaderEndX=bx+bw; // Right edge
    leaderEndY=boxCenterY;
  }
}else{
  // Vertical - connect to top or bottom edge
  if(dy>0){
    leaderEndY=by; // Top edge
    leaderEndX=boxCenterX;
  }else{
    leaderEndY=by+bh; // Bottom edge
    leaderEndX=boxCenterX;
  }
}

// Draw leader line from anchor to box edge
cx.strokeStyle='#666';cx.lineWidth=1.5/zm;
cx.beginPath();cx.moveTo(ax,ay);cx.lineTo(leaderEndX,leaderEndY);cx.stroke();

// ═══ BIGGER ARROWHEAD AT ANCHOR (DOUBLE SIZE) ═══
var arrowLen=10/zm; // Double from 5 to 10
var arrowWidth=6/zm; // Double from 3 to 6
var arrowAngle=Math.atan2(leaderEndY-ay,leaderEndX-ax);

cx.fillStyle='#666';
cx.beginPath();
cx.moveTo(ax,ay);
cx.lineTo(ax-arrowLen*Math.cos(arrowAngle-Math.PI/6),ay-arrowLen*Math.sin(arrowAngle-Math.PI/6));
cx.lineTo(ax-arrowLen*Math.cos(arrowAngle+Math.PI/6),ay-arrowLen*Math.sin(arrowAngle+Math.PI/6));
cx.closePath();
cx.fill();

// Dot at anchor point (bigger)
cx.beginPath();cx.arc(ax,ay,3.5/zm,0,Math.PI*2);cx.fill(); // Increased from 2.5 to 3.5

// ROUNDED RECTANGLE WHITE BACKGROUND
var radius=4/zm;
cx.fillStyle='#FFFFFF';
cx.strokeStyle='#333';
cx.lineWidth=1.2/zm;

// Draw rounded rectangle
cx.beginPath();
cx.moveTo(bx+radius,by);
cx.lineTo(bx+bw-radius,by);
cx.quadraticCurveTo(bx+bw,by,bx+bw,by+radius);
cx.lineTo(bx+bw,by+bh-radius);
cx.quadraticCurveTo(bx+bw,by+bh,bx+bw-radius,by+bh);
cx.lineTo(bx+radius,by+bh);
cx.quadraticCurveTo(bx,by+bh,bx,by+bh-radius);
cx.lineTo(bx,by+radius);
cx.quadraticCurveTo(bx,by,bx+radius,by);
cx.closePath();
cx.fill();
cx.stroke();

// BLACK TEXT
cx.fillStyle='#000000';
lines.forEach(function(ln,li){
  cx.fillText(ln,tx,ty-totalH/2+padding+(li+0.7)*lineH);
});

// ✅ SELECTION HIGHLIGHT for EL_ANNOTATIONS
if(selAnnot && selAnnot.id === an.id){
  cx.strokeStyle='#2196F3';
  cx.lineWidth=2.5/zm;
  cx.setLineDash([]);
  var selRadius=5/zm;
  cx.beginPath();
  cx.moveTo(bx-2/zm+selRadius,by-2/zm);
  cx.lineTo(bx+bw+2/zm-selRadius,by-2/zm);
  cx.quadraticCurveTo(bx+bw+2/zm,by-2/zm,bx+bw+2/zm,by-2/zm+selRadius);
  cx.lineTo(bx+bw+2/zm,by+bh+2/zm-selRadius);
  cx.quadraticCurveTo(bx+bw+2/zm,by+bh+2/zm,bx+bw+2/zm-selRadius,by+bh+2/zm);
  cx.lineTo(bx-2/zm+selRadius,by+bh+2/zm);
  cx.quadraticCurveTo(bx-2/zm,by+bh+2/zm,bx-2/zm,by+bh+2/zm-selRadius);
  cx.lineTo(bx-2/zm,by-2/zm+selRadius);
  cx.quadraticCurveTo(bx-2/zm,by-2/zm,bx-2/zm+selRadius,by-2/zm);
  cx.closePath();
  cx.stroke();
  // Drag handles at corners
  var hr=3/zm;
  cx.fillStyle='#2196F3';
  [[bx,by],[bx+bw,by],[bx+bw,by+bh],[bx,by+bh]].forEach(function(corner){
    cx.beginPath();cx.arc(corner[0],corner[1],hr,0,Math.PI*2);cx.fill();
  });
}

cx.restore();
});
}

function deleteAnnotationAt(p){
// Use the proper bounding box hit test (same as findAnnotationAtPoint)
var found = findAnnotationAtPoint(p);
if(found){
  var annot = found.annotation || found;
  var idx = found.index !== undefined ? found.index : EL_ANNOTATIONS.findIndex(function(a){return a.id===annot.id;});
  if(idx >= 0){
    svU();
    var r = EL_ANNOTATIONS.splice(idx, 1)[0];
    if(selAnnot && selAnnot.id === r.id) selAnnot = null;
    draw();
    document.getElementById('cMode').textContent='\u{1F4DD} Removed: ' + r.tag;
    return true;
  }
}
// Fallback: also check proximity to anchor/text points for small annotations
var bestIdx=-1,bestDist=30;
EL_ANNOTATIONS.forEach(function(an,i){
var d=Math.min(Math.sqrt((p.x-an.text.x)**2+(p.y-an.text.y)**2),
  Math.sqrt((p.x-an.anchor.x)**2+(p.y-an.anchor.y)**2));
if(d<bestDist){bestDist=d;bestIdx=i;}
});
if(bestIdx>=0){svU();var r=EL_ANNOTATIONS.splice(bestIdx,1)[0];
if(selAnnot && selAnnot.id === r.id) selAnnot = null;
draw();
document.getElementById('cMode').textContent='\u{1F4DD} Removed: '+r.tag;return true;}
return false;
}

// ═══ 2. QUICK-ACTION RADIAL MENU ═══
function showQuickActions(sk,screenX,screenY){
var existing=document.getElementById('quickActionMenu');if(existing)existing.remove();
var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType]||{name:sk.tag};
var isLight=!!LIGHT_DB[sk.skType];
var isStretchable=isLight&&LIGHT_DB[sk.skType]?.stretchable;
var m=document.createElement('div');m.id='quickActionMenu';
m.style.cssText='position:fixed;z-index:999998;background:rgba(255,255,255,0.97);border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,0.25);padding:6px;font-family:Outfit;backdrop-filter:blur(6px);border:1px solid rgba(0,0,0,0.1);';
var mw=195;
m.style.left=Math.min(screenX+10,window.innerWidth-mw-10)+'px';
m.style.top=Math.max(10,Math.min(screenY-120,window.innerHeight-300))+'px';
m.style.width=mw+'px';
var h='<div style="padding:4px 8px;font-weight:700;font-size:0.65rem;color:#1A237E;border-bottom:1px solid #eee;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">';
h+='\u26A1 '+(info.name||sk.tag).substring(0,24)+'</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px;padding:4px">';
var actions=[
{icon:'\u2725',label:'Move',fn:'ctxMoveElSocket()',color:'#1565C0',key:'M'},
{icon:'\u{1F4CB}',label:'Copy',fn:'ctxCopyElSocket()',color:'#4CAF50',key:'C'},
{icon:'\u{1F4D0}',label:'Lin.Array',fn:'ctxMultiCopyElSocket()',color:'#E65100'},
{icon:'\u{1F504}',label:'Polar Arr',fn:'ctxPolarArrayElSocket()',color:'#6A1B9A'},
{icon:'\u21BB',label:'Rotate',fn:'rotateElSocket()',color:'#795548',key:'R'},
{icon:'\u{1F4D0}',label:'Elevation',fn:'ctxEditElecElev()',color:'#0D47A1'},
{icon:'\u26A1',label:'Edit',fn:'ctxEditElecSocket()',color:'#1A237E',key:'E'},
{icon:'\u{1F4DD}',label:'Annotate',fn:'quickAnnotateSelected()',color:'#00695C',key:'A'},
{icon:'\u26A1',label:'Circuit',fn:'ctxCreateCircuitFromSocket()',color:'#4A148C',key:'C'}
];
if(isStretchable)actions.splice(4,0,{icon:'\u{1F4CF}',label:'Stretch',fn:'ctxStretchLinear()',color:'#FF6F00'});
actions.push({icon:'\u{1F441}',label:'Hide',fn:'hideSelectedElements()',color:'#455A64',key:'H'});
actions.push({icon:'\u{1F50D}',label:'Hide Similar',fn:'selectSimilarAndHide()',color:'#37474F'});
actions.push({icon:'\u{1F5D1}',label:'Delete',fn:'ctxDeleteElSocket()',color:'#C62828',key:'Del'});
actions.forEach(function(a){
h+='<button onclick="hideQuickActions();'+a.fn+'" style="display:flex;align-items:center;gap:3px;padding:4px 5px;border:1px solid #e8e8e8;border-radius:5px;background:#fff;cursor:pointer;font-size:0.58rem;font-family:Outfit;color:'+a.color+';font-weight:600;transition:background 0.1s" onmouseover="this.style.background=\'#f5f5f5\'" onmouseout="this.style.background=\'#fff\'">';
h+='<span style="font-size:0.7rem">'+a.icon+'</span>'+a.label+(a.key?'<span style="font-size:0.45rem;color:#bbb;margin-left:auto">'+a.key+'</span>':'')+'</button>';
});
h+='</div>';
h+='<div style="padding:2px 8px;font-size:0.5rem;color:#aaa;border-top:1px solid #eee">'+sk.watts+'W | EL:'+(sk.elev_mm||'\u2014')+'mm | '+sk.tag+'</div>';
m.innerHTML=h;document.body.appendChild(m);
setTimeout(function(){document.addEventListener('mousedown',function _cqa(e){
if(!m.contains(e.target)){hideQuickActions();document.removeEventListener('mousedown',_cqa);}
});},50);
}
function hideQuickActions(){document.getElementById('quickActionMenu')?.remove();document.getElementById('dbQuickActionMenu')?.remove();}

// ═══ DB QUICK ACTION WHEEL ═══
function showDBQuickActions(db,screenX,screenY){
var existing=document.getElementById('dbQuickActionMenu');if(existing)existing.remove();
hideQuickActions();
var dbInfo=DB_DB[db.dbType]||{};
var ld=recalcDBLoad(db);
var m=document.createElement('div');m.id='dbQuickActionMenu';
m.style.cssText='position:fixed;z-index:999998;background:rgba(255,255,255,0.97);border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,0.25);padding:6px;font-family:Outfit;backdrop-filter:blur(6px);border:1px solid rgba(0,0,0,0.1);';
var mw=210;
m.style.left=Math.min(screenX+10,window.innerWidth-mw-10)+'px';
m.style.top=Math.max(10,Math.min(screenY-140,window.innerHeight-360))+'px';
m.style.width=mw+'px';
var h='<div style="padding:4px 8px;font-weight:700;font-size:0.65rem;color:#1A237E;border-bottom:1px solid #eee;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">';
h+='\u{1F4E6} '+db.tag+' \u2014 '+(dbInfo.name||db.dbType)+'</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px;padding:4px">';
var actions=[
{icon:'\u{1F50D}',label:'Properties',fn:'showDBProperties(window._selDB)',color:'#1A237E',key:'P'},
{icon:'\u{1F4CB}',label:'Schedule',fn:'showDBSchedule()',color:'#283593'},
{icon:'\u2725',label:'Move',fn:'ctxMoveDB()',color:'#1565C0',key:'M'},
{icon:'\u{1F4CB}',label:'Copy',fn:'ctxCopyDB()',color:'#4CAF50',key:'C'},
{icon:'\u21BB',label:'Rotate',fn:'ctxRotateDB()',color:'#795548',key:'R'},
{icon:'\u26A1',label:'+Circuit',fn:'_dbAddSpareCircuit(window._selDB?.id)',color:'#E65100'},
{icon:'\u2696',label:'Balance',fn:'_dbAutoBalance(window._selDB?.id)',color:'#FF9800'},
{icon:'\u270F',label:'Edit',fn:'editDBDesignation(window._selDB?.id)',color:'#E65100',key:'E'},
{icon:'\u{1F4DD}',label:'Annotate',fn:'annotateDBDetails(window._selDB?.id)',color:'#00695C',key:'A'},
{icon:'\u{1F504}',label:'Reassign',fn:'showCircuitReassignManager()',color:'#0D47A1'},
{icon:'\u{1F441}',label:'Hide',fn:'hideSelectedElements()',color:'#455A64',key:'H'},
{icon:'\u{1F50D}',label:'Hide Cat.',fn:'selectSimilarAndHide()',color:'#37474F'},
{icon:'\u{1F5D1}',label:'Delete',fn:'ctxDeleteDB()',color:'#C62828',key:'Del'}
];
actions.forEach(function(a){
h+='<button onclick="hideQuickActions();'+a.fn+'" style="display:flex;align-items:center;gap:3px;padding:4px 5px;border:1px solid #e8e8e8;border-radius:5px;background:#fff;cursor:pointer;font-size:0.58rem;font-family:Outfit;color:'+a.color+';font-weight:600;transition:background 0.1s" onmouseover="this.style.background=\'#f5f5f5\'" onmouseout="this.style.background=\'#fff\'">';
h+='<span style="font-size:0.7rem">'+a.icon+'</span>'+a.label+(a.key?'<span style="font-size:0.45rem;color:#bbb;margin-left:auto">'+a.key+'</span>':'')+'</button>';
});
h+='</div>';
var fullPct=ld.maxMCBs>0?Math.round(ld.usedWays/ld.maxMCBs*100):0;
var fullCol=fullPct>=100?'#C62828':fullPct>=80?'#E65100':'#2E7D32';
h+='<div style="padding:3px 8px;font-size:0.5rem;color:#666;border-top:1px solid #eee">';
h+='<div style="display:flex;justify-content:space-between">';
h+='<span>'+ld.usedWays+'/'+ld.maxMCBs+' MCBs</span>';
h+='<span style="color:'+fullCol+';font-weight:700">'+fullPct+'%</span>';
h+='<span>'+ld.totalW+'W</span></div>';
h+='<div style="height:3px;background:#eee;border-radius:2px;margin-top:2px"><div style="height:100%;width:'+Math.min(fullPct,100)+'%;background:'+fullCol+';border-radius:2px"></div></div>';
if(fullPct>=100)h+='<div style="color:#C62828;font-weight:700;font-size:0.55rem;margin-top:2px">\u26A0 DB FULL \u2014 No MCB slots left</div>';
h+='</div>';
m.innerHTML=h;document.body.appendChild(m);
setTimeout(function(){document.addEventListener('mousedown',function _cdb(e){
if(!m.contains(e.target)){hideQuickActions();document.removeEventListener('mousedown',_cdb);}
});},50);
document.getElementById('cMode').textContent='\u26A1 DB: '+db.tag+' | '+ld.usedWays+'/'+ld.maxMCBs+' MCBs | '+ld.totalW+'W | M=Move C=Copy P=Properties Del=Delete';
}

// ═══ DB COMMANDS — Move, Copy (Revit continuous), Rotate, Delete ═══
function ctxMoveDB(){
hideQuickActions();
var db=window._selDB;if(!db)return;
tool={t:'moveDB',target:db};
document.getElementById('cMode').textContent='\u2725 Move '+db.tag+' \u2014 Click new position, ESC cancel';
}
function ctxCopyDB(){
hideQuickActions();
var db=window._selDB;if(!db)return;
tool={t:'revitCopy',source:db,sourceType:'db',copyCount:0};
document.getElementById('cMode').textContent='\u{1F4CB} COPY DB: Click to place copies of '+db.tag+' \u2014 keep clicking | ESC=Stop';
}
function ctxRotateDB(){
var db=window._selDB;if(!db)return;
svU();db._angle=(db._angle||0)+Math.PI/2;if(db._angle>=Math.PI*2)db._angle=0;
draw();document.getElementById('cMode').textContent='\u21BB Rotated '+db.tag;
}
function ctxDeleteDB(){
hideQuickActions();
var db=window._selDB;if(!db)return;
var ckts=EL_CIRCUITS.filter(function(c){return c.dbId==db.id;});
if(ckts.length>0&&!confirm('DB '+db.tag+' has '+ckts.length+' circuits connected.\nDeleting will remove all circuits too.\n\nProceed?'))return;
svU();
// Remove circuits and clear socket assignments
ckts.forEach(function(c){
c.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk){sk._circuit=null;sk._phase=null;sk._dbTag=null;}
});
});
EL_CIRCUITS=EL_CIRCUITS.filter(function(c){return c.dbId!==db.id;});
EL_DBS=EL_DBS.filter(function(d){return d.id!==db.id;});
window._selDB=null;draw();
document.getElementById('cMode').textContent='\u{1F5D1} Deleted '+db.tag+(ckts.length?' + '+ckts.length+' circuits':'');
}

// ═══ HOME RUN WAYPOINT DRAG SYSTEM ═══
var _hrDrag=null; // {cktId, wpIndex, isNew, segIndex}

function hitTestHomeRunWaypoint(px,py){
var hitR=8/zm;
for(var ci=0;ci<EL_CIRCUITS.length;ci++){
var ckt=EL_CIRCUITS[ci];
if(!ckt._homeRunWaypoints)ckt._homeRunWaypoints=[];
// Check existing waypoints
for(var wi=0;wi<ckt._homeRunWaypoints.length;wi++){
var wp=ckt._homeRunWaypoints[wi];
if(Math.sqrt((px-wp.x)**2+(py-wp.y)**2)*zm<hitR*zm)
return {cktId:ckt.id,wpIndex:wi,isNew:false};
}
// Check segment midpoints (for adding new waypoints)
var db=EL_DBS.find(function(d){return d.id==ckt.dbId;});if(!db)continue;
var nearSk=null;var nearD=Infinity;
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(!sk)return;var d=Math.sqrt((sk.x-db.x)**2+(sk.y-db.y)**2);
if(d<nearD){nearD=d;nearSk=sk;}
});
if(!nearSk)continue;
var pts=[{x:nearSk.x,y:nearSk.y}];
ckt._homeRunWaypoints.forEach(function(w){pts.push({x:w.x,y:w.y});});
pts.push({x:db.x,y:db.y});
for(var si=0;si<pts.length-1;si++){
var mx=(pts[si].x+pts[si+1].x)/2;var my=(pts[si].y+pts[si+1].y)/2;
if(Math.sqrt((px-mx)**2+(py-my)**2)*zm<hitR*zm)
return {cktId:ckt.id,wpIndex:si,isNew:true,insertAfter:si};
}
}
return null;
}

// Hook into mousedown for home run drag
var _origMouseDown_HR=null;
document.addEventListener('mousedown',function(e){
if(e.button!==0||tool.t!=='sel')return;
var rect=cv.getBoundingClientRect();
var sx=e.clientX-rect.left;
var sy=e.clientY-rect.top;
var wx=(sx-panX)/zm;var wy=(sy-panY)/zm;
var hit=hitTestHomeRunWaypoint(wx,wy);
if(hit){
e.preventDefault();e.stopPropagation();
if(hit.isNew){
// Insert new waypoint at midpoint
var ckt=EL_CIRCUITS.find(function(c){return c.id===hit.cktId;});
if(!ckt)return;
if(!ckt._homeRunWaypoints)ckt._homeRunWaypoints=[];
var db=EL_DBS.find(function(d){return d.id==ckt.dbId;});
var nearSk=null;var nearD=Infinity;
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(!sk)return;var d=Math.sqrt((sk.x-db.x)**2+(sk.y-db.y)**2);
if(d<nearD){nearD=d;nearSk=sk;}
});
var pts=[{x:nearSk.x,y:nearSk.y}];
ckt._homeRunWaypoints.forEach(function(w){pts.push({x:w.x,y:w.y});});
pts.push({x:db.x,y:db.y});
var si=hit.insertAfter;
var nx=(pts[si].x+pts[si+1].x)/2;var ny=(pts[si].y+pts[si+1].y)/2;
ckt._homeRunWaypoints.splice(si,0,{x:nx,y:ny});
_hrDrag={cktId:ckt.id,wpIndex:si};
}else{
_hrDrag={cktId:hit.cktId,wpIndex:hit.wpIndex};
}
svU();
document.getElementById('cMode').textContent='\u21C4 Drag home run waypoint \u2014 release to place, Dbl-click to remove';
}
},true);
document.addEventListener('mousemove',function(e){
if(!_hrDrag)return;
var rect=cv.getBoundingClientRect();
var sx=e.clientX-rect.left;
var sy=e.clientY-rect.top;
var wx=(sx-panX)/zm;var wy=(sy-panY)/zm;
var ckt=EL_CIRCUITS.find(function(c){return c.id===_hrDrag.cktId;});
if(ckt&&ckt._homeRunWaypoints&&ckt._homeRunWaypoints[_hrDrag.wpIndex]){
ckt._homeRunWaypoints[_hrDrag.wpIndex].x=wx;
ckt._homeRunWaypoints[_hrDrag.wpIndex].y=wy;
draw();
}
});
document.addEventListener('mouseup',function(e){
if(_hrDrag){_hrDrag=null;draw();document.getElementById('cMode').textContent='Select';}
});
// Double-click to remove waypoint
cv.addEventListener('dblclick',function(e){
var rect=cv.getBoundingClientRect();
var sx=e.clientX-rect.left;
var sy=e.clientY-rect.top;
var wx=(sx-panX)/zm;var wy=(sy-panY)/zm;
var hit=hitTestHomeRunWaypoint(wx,wy);
if(hit&&!hit.isNew){
var ckt=EL_CIRCUITS.find(function(c){return c.id===hit.cktId;});
if(ckt&&ckt._homeRunWaypoints){
svU();ckt._homeRunWaypoints.splice(hit.wpIndex,1);draw();
document.getElementById('cMode').textContent='\u2716 Removed home run waypoint';
e.stopPropagation();
}
}
},true);

// ═══ CIRCUIT TAG DRAG SYSTEM — Movable circuit naming tags ═══
var _cktTagDrag=null; // {ckt, startX, startY, origDx, origDy}

function hitTestCircuitTag(px,py){
for(var i=0;i<EL_CIRCUITS.length;i++){
  var ckt=EL_CIRCUITS[i];
  var b=ckt._tagBounds;
  if(!b)continue;
  if(px>=b.x&&px<=b.x+b.w&&py>=b.y&&py<=b.y+b.h)return ckt;
}
return null;
}

// Mousedown — start tag drag
document.addEventListener('mousedown',function(e){
if(e.button!==0||tool.t!=='sel'||_hrDrag)return;
var rect=cv.getBoundingClientRect();
var sx=e.clientX-rect.left;
var sy=e.clientY-rect.top;
var wx=(sx-panX)/zm;var wy=(sy-panY)/zm;
var ckt=hitTestCircuitTag(wx,wy);
if(ckt){
  e.preventDefault();e.stopPropagation();
  if(!ckt._tagOffset)ckt._tagOffset={dx:0,dy:0};
  _cktTagDrag={ckt:ckt,startX:wx,startY:wy,origDx:ckt._tagOffset.dx,origDy:ckt._tagOffset.dy};
  svU();
  document.getElementById('cMode').textContent='\u21C4 Drag circuit tag — release to place, Dbl-click to reset';
}
},true);

// Mousemove — update tag position
document.addEventListener('mousemove',function(e){
if(!_cktTagDrag)return;
var rect=cv.getBoundingClientRect();
var sx=e.clientX-rect.left;
var sy=e.clientY-rect.top;
var wx=(sx-panX)/zm;var wy=(sy-panY)/zm;
_cktTagDrag.ckt._tagOffset.dx=_cktTagDrag.origDx+(wx-_cktTagDrag.startX);
_cktTagDrag.ckt._tagOffset.dy=_cktTagDrag.origDy+(wy-_cktTagDrag.startY);
draw();
});

// Mouseup — end tag drag
document.addEventListener('mouseup',function(e){
if(_cktTagDrag){_cktTagDrag=null;draw();document.getElementById('cMode').textContent='Select';}
});

// Double-click — reset tag to default position
cv.addEventListener('dblclick',function(e){
var rect=cv.getBoundingClientRect();
var sx=e.clientX-rect.left;
var sy=e.clientY-rect.top;
var wx=(sx-panX)/zm;var wy=(sy-panY)/zm;
var ckt=hitTestCircuitTag(wx,wy);
if(ckt){
  svU();ckt._tagOffset={dx:0,dy:0};draw();
  document.getElementById('cMode').textContent='\u21BA Reset circuit tag position';
  e.stopPropagation();
}
},true);

function rotateElSocket(){
var sk=window._ctxElecSocket||window._ctxElSock;if(!sk)return;
svU();sk._angle=(sk._angle||0)+Math.PI/2;if(sk._angle>=Math.PI*2)sk._angle=0;
draw();document.getElementById('cMode').textContent='\u21BB Rotated '+sk.tag;
}
function quickAnnotateSelected(){
var sk=window._ctxElecSocket||window._ctxElSock;if(!sk)return;
var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType]||{name:sk.tag};
tool={t:'annotate',step:'leader',_annotAnchor:{x:sk.x,y:sk.y,targetId:sk.id,targetType:'socket',targetName:info.name||sk.tag}};
document.getElementById('cMode').textContent='\u{1F4DD} Click where to place annotation text for '+sk.tag;
}

// ═══ 3. KEYBOARD SHORTCUTS FOR SELECTED ELEMENTS ═══
document.addEventListener('keydown',function(e){
var tag=document.activeElement?.tagName;
if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT')return;
// DB keyboard shortcuts
var db=window._selDB;
if(db&&!window._ctxElecSocket?.skType){
if(e.key==='m'||e.key==='M'){e.preventDefault();hideQuickActions();ctxMoveDB();return;}
if((e.key==='c'||e.key==='C')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();hideQuickActions();ctxCopyDB();return;}
if(e.key==='Delete'){e.preventDefault();hideQuickActions();ctxDeleteDB();return;}
if(e.key==='r'||e.key==='R'){e.preventDefault();hideQuickActions();ctxRotateDB();return;}
if(e.key==='e'||e.key==='E'){e.preventDefault();hideQuickActions();editDBDesignation(db.id);return;}
if(e.key==='p'||e.key==='P'){e.preventDefault();hideQuickActions();showDBProperties(db);return;}
}
// Socket keyboard shortcuts
var sk=window._ctxElecSocket||window._selElecSocket;
if(!sk||!sk.skType)return;
if(e.key==='m'||e.key==='M'){e.preventDefault();hideQuickActions();ctxMoveElSocket();}
else if((e.key==='c'||e.key==='C')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();hideQuickActions();ctxCopyElSocket();}
else if(e.key==='Delete'){e.preventDefault();hideQuickActions();ctxDeleteElSocket();}
else if(e.key==='r'||e.key==='R'){e.preventDefault();hideQuickActions();rotateElSocket();}
else if(e.key==='e'||e.key==='E'){e.preventDefault();hideQuickActions();ctxEditElecSocket();}
else if(e.key==='a'||e.key==='A'){if(!e.ctrlKey&&!e.metaKey){e.preventDefault();hideQuickActions();quickAnnotateSelected();}}
else if(e.key==='c'||e.key==='C'){if(!e.ctrlKey&&!e.metaKey){e.preventDefault();hideQuickActions();ctxCreateCircuitFromSocket();}}
});

// ═══ DELETE ANNOTATION MODE (toolbar button) ═══
function startDelAnnotation(){
cancelAllModes();
tool={t:'del_annot'};
document.getElementById('cMode').textContent='\u{1F5D1}\u{1F4DD} DELETE ANNOTATION: Click on annotation to remove \u2014 ESC/Right-click to stop';
}

// ═══ RIGHT-CLICK ANNOTATE HERE ═══
// ✅ REMOVED DUPLICATE FUNCTION - Was overriding the good annotation creation function
// The proper ctxAnnotateHere is defined earlier (around line 1608)
/* REMOVED OLD VERSION:
function ctxAnnotateHere(){
hideCtx();
var p=ctxTarget?.p;if(!p)return;
var target=findNearestElement(p);
if(!target){document.getElementById('cMode').textContent='\u{1F4DD} No element found near click';return;}
tool={t:'annotate',step:'leader',_annotAnchor:{x:target.x,y:target.y,targetId:target.id,targetType:target.type,targetName:target.name}};
document.getElementById('cMode').textContent='\u{1F4DD} Click where to place annotation text for: '+target.name;
}
*/

// ═══ RIGHT-CLICK DELETE ANNOTATION HERE ═══
function ctxDeleteAnnotHere(){
hideCtx();
var an=window._ctxAnnotation;if(!an)return;
svU();
var idx=EL_ANNOTATIONS.findIndex(function(a){return a.id===an.id;});
if(idx>=0){EL_ANNOTATIONS.splice(idx,1);draw();
document.getElementById('cMode').textContent='\u{1F5D1} Removed annotation: '+an.tag;}
}

// ═══ LV DEVICE LEFT-CLICK SELECTION WITH QUICK ACTIONS ═══
// Patch: Add quick actions for LV devices when left-clicked
function showLVQuickActions(dev,screenX,screenY){
var existing=document.getElementById('quickActionMenu');if(existing)existing.remove();
var info=LV_DEVICE_DB[dev.devType]||{name:dev.devType};
var m=document.createElement('div');m.id='quickActionMenu';
m.style.cssText='position:fixed;z-index:999998;background:rgba(255,255,255,0.97);border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,0.25);padding:6px;font-family:Outfit;backdrop-filter:blur(6px);border:1px solid rgba(0,0,0,0.1);';
var mw=195;
m.style.left=Math.min(screenX+10,window.innerWidth-mw-10)+'px';
m.style.top=Math.max(10,Math.min(screenY-80,window.innerHeight-250))+'px';
m.style.width=mw+'px';
var h='<div style="padding:4px 8px;font-weight:700;font-size:0.65rem;color:#455A64;border-bottom:1px solid #eee;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">';
h+='\u{1F512} '+(info.name||dev.tag).substring(0,24)+'</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:2px;padding:4px">';
[
{icon:'\u2725',label:'Move',fn:'ctxMoveLVDevice()',color:'#1565C0'},
{icon:'\u{1F4CB}',label:'Copy',fn:'ctxCopyLVDevice()',color:'#4CAF50'},
{icon:'\u{1F4D0}',label:'Lin.Array',fn:'ctxMultiCopyLVDevice()',color:'#E65100'},
{icon:'\u{1F504}',label:'Polar Arr',fn:'ctxPolarArrayLVDevice()',color:'#6A1B9A'},
{icon:'\u{1F4DD}',label:'Annotate',fn:'quickAnnotateLV()',color:'#00695C'},
{icon:'\u{1F512}',label:'Edit',fn:'ctxEditLVDevice()',color:'#455A64'},
{icon:'\u{1F441}',label:'Hide',fn:'hideSelectedElements()',color:'#455A64',key:'H'},
{icon:'\u{1F50D}',label:'Hide Cat.',fn:'selectSimilarAndHide()',color:'#37474F'},
{icon:'\u{1F5D1}',label:'Delete',fn:'ctxDeleteLVDevice()',color:'#C62828'}
].forEach(function(a){
h+='<button onclick="hideQuickActions();'+a.fn+'" style="display:flex;align-items:center;gap:3px;padding:4px 5px;border:1px solid #e8e8e8;border-radius:5px;background:#fff;cursor:pointer;font-size:0.58rem;font-family:Outfit;color:'+a.color+';font-weight:600;transition:background 0.1s" onmouseover="this.style.background=\'#f5f5f5\'" onmouseout="this.style.background=\'#fff\'">';
h+='<span style="font-size:0.7rem">'+a.icon+'</span>'+a.label+'</button>';
});
h+='</div>';
h+='<div style="padding:2px 8px;font-size:0.5rem;color:#aaa;border-top:1px solid #eee">'+dev.tag+'</div>';
m.innerHTML=h;document.body.appendChild(m);
setTimeout(function(){document.addEventListener('mousedown',function _cqa2(e){
if(!m.contains(e.target)){hideQuickActions();document.removeEventListener('mousedown',_cqa2);}
});},50);
}
function quickAnnotateLV(){
var dev=window._ctxLVDev||window._ctxLVDevice;if(!dev)return;
var info=LV_DEVICE_DB[dev.devType]||{name:dev.devType};
tool={t:'annotate',step:'leader',_annotAnchor:{x:dev.x,y:dev.y,targetId:dev.id,targetType:'lv',targetName:info.name||dev.tag}};
document.getElementById('cMode').textContent='\u{1F4DD} Click where to place annotation for '+dev.tag;
}

// ═══ ANNOTATION PREVIEW LINE WHILE PLACING ═══
// Draw leader preview line from anchor to mouse while annotating
var _lastAnnotPreview=null;
cv.addEventListener('mousemove',function(e){
if(tool.t==='annotate'&&tool.step==='leader'&&tool._annotAnchor){
try{
var r=cv.getBoundingClientRect();
var mx=((e.clientX-r.left)-panX)/zm;var my=((e.clientY-r.top)-panY)/zm;
_lastAnnotPreview={x:mx,y:my};
draw();
// Draw preview leader
var ax=tool._annotAnchor.x,ay=tool._annotAnchor.y;
cx.save();cx.strokeStyle='rgba(21,101,192,0.5)';cx.lineWidth=1/zm;cx.setLineDash([4/zm,3/zm]);
cx.beginPath();cx.moveTo(ax,ay);cx.lineTo(mx,ay);cx.lineTo(mx,my);cx.stroke();
cx.setLineDash([]);
cx.fillStyle='rgba(21,101,192,0.7)';cx.beginPath();cx.arc(ax,ay,3/zm,0,Math.PI*2);cx.fill();
cx.font='bold '+fsPx(8)+'px Outfit';cx.textAlign='center';cx.textBaseline='bottom';
cx.fillText('\u{1F4DD} Click to place text',mx,my-5/zm);
cx.restore();
}catch(ae){}
}
});

// ═══════════════════════════════════════════════════════════════
// NORTH ARROW — Decorative, Rotatable, Proportional, DXF Export
// ═══════════════════════════════════════════════════════════════
var NORTH_DIRS=['N','NE','E','SE','S','SW','W','NW'];
var NORTH_ANGLES=[0,45,90,135,180,225,270,315];

function placeNorthArrow(){
if(northArrow.placed){
  // Toggle show/hide or open settings
  showNorthArrowSettings();
  return;
}
// Auto-size proportional to image/canvas
var baseSize=80;
if(bgImgObj){
  var imgDiag=Math.sqrt(bgOrigW*bgOrigW+bgOrigH*bgOrigH);
  baseSize=Math.round(Math.max(40,Math.min(120,imgDiag*0.04)));
}
// Default position: top-right of visible canvas
var cvRect=cv.getBoundingClientRect();
northArrow.x=(cvRect.width*0.85-panX)/zm;
northArrow.y=(cvRect.height*0.12-panY)/zm;
northArrow.size=baseSize;
northArrow.angle=0;
northArrow.show=true;
northArrow.placed=true;
tool={t:'moveNorth'};
document.getElementById('cMode').textContent='\u2B06 NORTH ARROW: Click to place position \u2014 then click arrow to rotate';
draw();
}

function showNorthArrowSettings(){
var existing=document.getElementById('northSettingsPop');if(existing)existing.remove();
var pop=document.createElement('div');pop.id='northSettingsPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #283593;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:340px;';
var h='<div style="background:linear-gradient(135deg,#283593,#1565C0);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.85rem">\u2B06 North Arrow Settings</span>';
h+='<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-weight:700">\u2715</button></div>';
h+='<div style="padding:14px">';
// Direction grid (8 directions)
h+='<div style="margin-bottom:12px"><label style="font-size:0.75rem;font-weight:600;color:#283593">Site North Direction:</label>';
h+='<div style="display:grid;grid-template-columns:repeat(3,40px);gap:4px;justify-content:center;margin-top:6px">';
var dirGrid=[
  {d:'NW',a:315,r:7,c:0},{d:'N',a:0,r:0,c:1},{d:'NE',a:45,r:1,c:2},
  {d:'W',a:270,r:6,c:0},{d:'',a:-1,r:-1,c:1},{d:'E',a:90,r:2,c:2},
  {d:'SW',a:225,r:5,c:0},{d:'S',a:180,r:4,c:1},{d:'SE',a:135,r:3,c:2}
];
dirGrid.forEach(function(dg){
if(dg.d===''){h+='<div style="width:40px;height:40px;background:#E8EAF6;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:0.7rem;font-weight:700;color:#283593">\u2B06</div>';return;}
var isCurrent=northArrow.angle===dg.a;
h+='<button onclick="setNorthAngle('+dg.a+');this.parentElement.parentElement.parentElement.remove()" style="width:40px;height:40px;border:2px solid '+(isCurrent?'#283593':'#ccc')+';border-radius:50%;background:'+(isCurrent?'#283593':'#fff')+';color:'+(isCurrent?'#fff':'#333')+';font-weight:700;font-size:0.65rem;cursor:pointer;display:flex;align-items:center;justify-content:center">'+dg.d+'</button>';
});
h+='</div></div>';
// Size slider
h+='<div style="margin-bottom:12px"><label style="font-size:0.7rem;font-weight:600">Size: <span id="northSizeVal">'+northArrow.size+'</span>px</label>';
h+='<input type="range" min="30" max="180" value="'+northArrow.size+'" oninput="northArrow.size=parseInt(this.value);document.getElementById(\'northSizeVal\').textContent=this.value;draw()" style="width:100%"></div>';
// Actions
h+='<div style="display:flex;gap:6px;flex-wrap:wrap">';
h+='<button onclick="northArrow.show=!northArrow.show;draw();this.parentElement.parentElement.parentElement.remove()" style="padding:5px 12px;border:1px solid #283593;border-radius:4px;cursor:pointer;font-size:0.7rem;background:#E8EAF6;color:#283593;font-weight:600">'+(northArrow.show?'\u{1F441} Hide':'\u{1F441} Show')+'</button>';
h+='<button onclick="tool={t:\'moveNorth\'};document.getElementById(\'cMode\').textContent=\'\u2B06 Click to reposition North Arrow\';this.parentElement.parentElement.parentElement.remove()" style="padding:5px 12px;border:1px solid #1565C0;border-radius:4px;cursor:pointer;font-size:0.7rem;background:#E3F2FD;color:#1565C0;font-weight:600">\u2725 Reposition</button>';
h+='<button onclick="removeNorthArrow();this.parentElement.parentElement.parentElement.remove()" style="padding:5px 12px;border:1px solid #C62828;border-radius:4px;cursor:pointer;font-size:0.7rem;background:#FFEBEE;color:#C62828;font-weight:600">\u2715 Remove</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}

function setNorthAngle(deg){
northArrow.angle=deg;draw();
document.getElementById('cMode').textContent='\u2B06 North set to '+NORTH_DIRS[NORTH_ANGLES.indexOf(deg)]+' ('+deg+'\u00B0)';
}
function removeNorthArrow(){
northArrow.show=false;northArrow.placed=false;draw();
document.getElementById('cMode').textContent='\u2B06 North Arrow removed';
}
function rotateNorthArrow(){
// Cycle through 8 directions
var idx=NORTH_ANGLES.indexOf(northArrow.angle);
idx=(idx+1)%8;
northArrow.angle=NORTH_ANGLES[idx];draw();
document.getElementById('cMode').textContent='\u2B06 North: '+NORTH_DIRS[idx]+' ('+NORTH_ANGLES[idx]+'\u00B0) \u2014 click again to rotate';
}


// Draw decorative north arrow on canvas
function drawNorthArrow(){
if(!northArrow.show||!northArrow.placed)return;
var s=northArrow.size/zm; // Scale with zoom
var nx=northArrow.x,ny=northArrow.y;
var rad=northArrow.angle*Math.PI/180;
cx.save();
cx.translate(nx,ny);
cx.rotate(-rad); // Negative because canvas Y is flipped

// === DECORATIVE COMPASS ROSE ===
var r=s/2; // Main radius

// Outer decorative ring
cx.beginPath();cx.arc(0,0,r*1.08,0,Math.PI*2);
cx.strokeStyle='#283593';cx.lineWidth=2.5/zm;cx.stroke();
cx.beginPath();cx.arc(0,0,r*1.02,0,Math.PI*2);
cx.strokeStyle='#5C6BC0';cx.lineWidth=lwMed();cx.stroke();

// Background circle (semi-transparent)
cx.beginPath();cx.arc(0,0,r,0,Math.PI*2);
cx.fillStyle='rgba(255,255,255,0.88)';cx.fill();
cx.strokeStyle='#283593';cx.lineWidth=1.5/zm;cx.stroke();

// Degree tick marks (every 45°)
for(var ti=0;ti<8;ti++){
  var ta=ti*Math.PI/4;
  var isCardinal=(ti%2===0);
  var tickOuter=r*0.95;
  var tickInner=isCardinal?r*0.82:r*0.88;
  cx.beginPath();
  cx.moveTo(Math.sin(ta)*tickInner,-Math.cos(ta)*tickInner);
  cx.lineTo(Math.sin(ta)*tickOuter,-Math.cos(ta)*tickOuter);
  cx.strokeStyle=isCardinal?'#283593':'#9FA8DA';
  cx.lineWidth=(isCardinal?1.5:0.8)/zm;cx.stroke();
}

// North pointer — bold filled arrow
var pLen=r*0.75; // Pointer length
var pW=r*0.22; // Pointer half-width

// North (dark/filled) half
cx.beginPath();
cx.moveTo(0,-pLen); // Tip
cx.lineTo(-pW,0);   // Left base
cx.lineTo(0,pLen*0.15); // Center notch
cx.closePath();
cx.fillStyle='#1A237E';cx.fill();
cx.strokeStyle='#0D1642';cx.lineWidth=lwMed();cx.stroke();

// North (light) half
cx.beginPath();
cx.moveTo(0,-pLen);
cx.lineTo(pW,0);
cx.lineTo(0,pLen*0.15);
cx.closePath();
cx.fillStyle='#5C6BC0';cx.fill();
cx.strokeStyle='#0D1642';cx.lineWidth=lwMed();cx.stroke();

// South pointer — outline only
cx.beginPath();
cx.moveTo(0,pLen);
cx.lineTo(-pW,0);
cx.lineTo(0,-pLen*0.15);
cx.closePath();
cx.fillStyle='rgba(200,200,200,0.4)';cx.fill();
cx.strokeStyle='#9E9E9E';cx.lineWidth=lwMed();cx.stroke();

cx.beginPath();
cx.moveTo(0,pLen);
cx.lineTo(pW,0);
cx.lineTo(0,-pLen*0.15);
cx.closePath();
cx.fillStyle='rgba(220,220,220,0.3)';cx.fill();
cx.strokeStyle='#9E9E9E';cx.lineWidth=lwMed();cx.stroke();

// Center jewel
cx.beginPath();cx.arc(0,0,r*0.08,0,Math.PI*2);
cx.fillStyle='#C62828';cx.fill();
cx.strokeStyle='#7F0000';cx.lineWidth=lwMed();cx.stroke();
// Inner dot
cx.beginPath();cx.arc(0,0,r*0.03,0,Math.PI*2);
cx.fillStyle='#fff';cx.fill();

// Cardinal labels
var lblR=r*0.68;
var lblFs=Math.max(6,r*0.24);
cx.font='bold '+(lblFs/zm)+'px Outfit';cx.textAlign='center';cx.textBaseline='middle';

// N label (always prominent)
cx.fillStyle='#C62828';
cx.fillText('N',0,-lblR);
// S label
cx.fillStyle='#757575';
cx.fillText('S',0,lblR);
// E label
cx.fillStyle='#455A64';
cx.fillText('E',lblR,0);
// W label
cx.fillStyle='#455A64';
cx.fillText('W',-lblR,0);

// Direction text outside ring
cx.font=(Math.max(4,r*0.14)/zm)+'px JetBrains Mono';
cx.fillStyle='#283593';cx.textBaseline='top';
cx.fillText(NORTH_DIRS[NORTH_ANGLES.indexOf(northArrow.angle)]+' '+northArrow.angle+'\u00B0',0,r*1.15);

cx.restore();
}

// North arrow click detection (for rotation on click)
function checkNorthArrowClick(canvasX,canvasY){
if(!northArrow.show||!northArrow.placed)return false;
var dx=canvasX-northArrow.x,dy=canvasY-northArrow.y;
var dist=Math.sqrt(dx*dx+dy*dy);
var hitR=northArrow.size/(2*zm)*1.1;
if(dist<hitR){
  rotateNorthArrow();
  return true;
}
return false;
}

// North arrow move tool handler
function handleNorthMove(p){
northArrow.x=p.x;northArrow.y=p.y;
northArrow.show=true;northArrow.placed=true;
tool={t:'sel',s:''};
draw();
document.getElementById('cMode').textContent='\u2B06 North Arrow placed \u2014 click it to rotate, or use toolbar to settings';
return true;
}

// Save/Load north arrow in project
function getNorthArrowState(){
return {show:northArrow.show,x:northArrow.x,y:northArrow.y,angle:northArrow.angle,size:northArrow.size,placed:northArrow.placed};
}
function restoreNorthArrowState(s){
if(!s)return;
northArrow.show=s.show||false;
northArrow.x=s.x||0;northArrow.y=s.y||0;
northArrow.angle=s.angle||0;northArrow.size=s.size||80;
northArrow.placed=s.placed||false;
}

// ═══════════════════════════════════════════════════════════════════════

// ══════════════════════════════════════════════════════════════════
// ══ MEP LEGEND SHEET — A3 LANDSCAPE (420×297mm) — CAD QUALITY ══
// ══ 3-Column Layout | All Disciplines | Auto-Qty | DXF+PDF    ══
// ══ MAARS TECH ENGINEERS                                       ══
// ══════════════════════════════════════════════════════════════════

var MEP_LEGEND={x:40,y:40,visible:false,placed:false,scale:1.0};
var ARCH_LEGEND={x:40,y:40,visible:false,placed:false,scale:1.0};
var LEGEND_PROJECT={client:'',project:'',location:'',date:new Date().toISOString().slice(0,10),drawnBy:'',checkedBy:'',revNo:'R0',application:'',dwgNo:''};

// ── Toggle legend sheet on/off ──
function toggleMEPLegend(){
  MEP_LEGEND.visible=!MEP_LEGEND.visible;
  if(MEP_LEGEND.visible&&!MEP_LEGEND.placed){MEP_LEGEND.placed=true;}
  var btn=document.getElementById('btnMEPLegend');
  if(btn){
    if(MEP_LEGEND.visible){btn.style.background='#1B5E20';btn.textContent='📋LEGENDS ✓';}
    else{btn.style.background='linear-gradient(135deg,#0D47A1,#1565C0)';btn.textContent='📋LEGENDS';}
  }
  draw();
}
function scaleMEPLegend(dir){
  MEP_LEGEND.scale=Math.max(0.3,Math.min(3.0,MEP_LEGEND.scale+(dir>0?0.15:-0.15)));
  draw();
}

// ── Toggle Arch Legend on canvas ──
function toggleArchLegend(){
  ARCH_LEGEND.visible=!ARCH_LEGEND.visible;
  if(ARCH_LEGEND.visible&&!ARCH_LEGEND.placed){ARCH_LEGEND.placed=true;}
  draw();
  document.getElementById('cMode').textContent=ARCH_LEGEND.visible?'\uD83D\uDDFA\uFE0F Architecture Legend ON (live)':'\uD83D\uDDFA\uFE0F Architecture Legend OFF';
}

// ═══ DRAW ARCH LEGEND — Live on canvas, only placed items with qty > 0 ═══
function drawArchLegend(){
if(!ARCH_LEGEND.visible||!ARCH_LEGEND.placed)return;
var cx=document.getElementById('c').getContext('2d');
var sc=ARCH_LEGEND.scale;var lx=ARCH_LEGEND.x,ly=ARCH_LEGEND.y;
var items=[];
var wCount=(ARCH_WALLS||[]).filter(function(w){return!w.type||w.type==='wall';}).length;
var pCount=(ARCH_WALLS||[]).filter(function(w){return w.type==='partition';}).length;
var gCount=(ARCH_WALLS||[]).filter(function(w){return w.type==='glazing';}).length;
var dCount=(ARCH_DOORS||[]).length;
var winCount=(ARCH_WINDOWS||[]).length;
var fcCount=(ARCH_FALSECEILS||[]).length;
var stCount=(ARCH_STAIRS||[]).length;
var opCount=(ARCH_OPENINGS||[]).length;
var paintCount=(ARCH_PAINT_AREAS||[]).length;
if(wCount>0) items.push({color:'#212121',lw:2.5,dash:null,label:'Concrete Wall',qty:wCount});
if(pCount>0) items.push({color:'#666666',lw:1.5,dash:null,label:'Partition',qty:pCount});
if(gCount>0) items.push({color:'#0288D1',lw:1.5,dash:[5,3],label:'Glazing',qty:gCount});
if(dCount>0) items.push({color:'#D84315',lw:2,dash:null,label:'Door',qty:dCount});
if(winCount>0) items.push({color:'#0277BD',lw:2,dash:null,label:'Window',qty:winCount});
if(fcCount>0) items.push({color:'#4527A0',lw:1.5,dash:[4,3],label:'False Ceiling',qty:fcCount});
if(stCount>0) items.push({color:'#37474F',lw:1.5,dash:null,label:'Staircase',qty:stCount});
if(opCount>0) items.push({color:'#D84315',lw:1,dash:[2,2],label:'Floor Opening',qty:opCount});
if(paintCount>0) items.push({color:'#7B1FA2',lw:1,dash:[6,2],label:'Paint Area',qty:paintCount});
var fcTypes={};(ARCH_FALSECEILS||[]).forEach(function(fc){
  var p=fc.props;var k=p.name||'Generic';
  var areaSqM=0;var area=fc.areaRef;
  if(area&&area.pts&&area.pts.length>=3){for(var i=0,j=area.pts.length-1;i<area.pts.length;j=i++){areaSqM+=(area.pts[j].x*area.pts[i].y-area.pts[i].x*area.pts[j].y);}areaSqM=Math.abs(areaSqM/2)/(ppm*ppm);}
  if(!fcTypes[k])fcTypes[k]={name:k,cat:p.cat||'Grid',brand:p.awiBrand||'',nrc:p.nrc||'',cac:p.cac||'',count:0,area:0};
  fcTypes[k].count++;fcTypes[k].area+=areaSqM;
});
if(items.length===0&&Object.keys(fcTypes).length===0)return;
var lineH=16*sc;var padding=8*sc;var swatchW=30*sc;var textX=lx+padding+swatchW+6*sc;
var boxW=250*sc;var headerH=20*sc;
var totalLines=items.length;
var fcTypeKeys=Object.keys(fcTypes);
if(fcTypeKeys.length>0) totalLines+=1+fcTypeKeys.length;
var boxH=headerH+padding+(totalLines*lineH)+padding;
cx.save();
cx.fillStyle='rgba(255,255,255,0.95)';cx.fillRect(lx,ly,boxW,boxH);
cx.strokeStyle='#1A237E';cx.lineWidth=1.5;cx.strokeRect(lx,ly,boxW,boxH);
cx.fillStyle='#1A237E';cx.fillRect(lx,ly,boxW,headerH);
cx.fillStyle='#fff';cx.font='bold '+(10*sc)+'px "Segoe UI",sans-serif';cx.textAlign='center';cx.textBaseline='middle';
cx.fillText('ARCHITECTURE LEGEND',lx+boxW/2,ly+headerH/2);
var curY=ly+headerH+padding;
cx.textAlign='left';cx.textBaseline='middle';
items.forEach(function(it){
  cx.strokeStyle=it.color;cx.lineWidth=it.lw*sc;
  if(it.dash)cx.setLineDash(it.dash.map(function(d){return d*sc;}));else cx.setLineDash([]);
  cx.beginPath();cx.moveTo(lx+padding,curY);cx.lineTo(lx+padding+swatchW,curY);cx.stroke();cx.setLineDash([]);
  cx.fillStyle='#333';cx.font=(8*sc)+'px "Segoe UI",sans-serif';
  cx.fillText(it.label+' ('+it.qty+')',textX,curY);
  curY+=lineH;
});
if(fcTypeKeys.length>0){
  cx.fillStyle='#4527A0';cx.font='bold '+(7.5*sc)+'px "Segoe UI",sans-serif';
  cx.fillText('\u25A0 FC Types:',lx+padding,curY);curY+=lineH;
  cx.font=(6.5*sc)+'px "Segoe UI",sans-serif';
  fcTypeKeys.forEach(function(k){
    var ft=fcTypes[k];
    var txt=(ft.brand?'AWI ':'')+(ft.name.length>20?ft.name.substring(0,20)+'..':ft.name)+' \u00D7'+ft.count+' ('+ft.area.toFixed(1)+'m\u00B2)';
    if(ft.nrc)txt+=' NRC:'+ft.nrc;
    cx.fillStyle=ft.brand?'#1A237E':'#555';
    cx.fillText(txt,lx+padding+4*sc,curY);curY+=lineH;
  });
}
cx.restore();
}

// ── Project Info popup ──
function showLegendProjectInfo(){
  var d=document.createElement('div');d.id='_legProjPop';
  d.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:99999;display:flex;align-items:center;justify-content:center';
  var fields=[
    {id:'lp_client',lb:'Client',val:LEGEND_PROJECT.client},
    {id:'lp_project',lb:'Project Name',val:LEGEND_PROJECT.project},
    {id:'lp_location',lb:'Location',val:LEGEND_PROJECT.location},
    {id:'lp_application',lb:'Application / Building Type',val:LEGEND_PROJECT.application},
    {id:'lp_dwgno',lb:'Drawing Number',val:LEGEND_PROJECT.dwgNo},
    {id:'lp_date',lb:'Date',val:LEGEND_PROJECT.date},
    {id:'lp_drawn',lb:'Drawn By',val:LEGEND_PROJECT.drawnBy},
    {id:'lp_checked',lb:'Checked By',val:LEGEND_PROJECT.checkedBy},
    {id:'lp_rev',lb:'Revision',val:LEGEND_PROJECT.revNo}
  ];
  var h='<div style="background:#fff;border-radius:8px;padding:20px;width:400px;box-shadow:0 8px 32px rgba(0,0,0,0.3)">';
  h+='<div style="font:bold 14px sans-serif;color:#0D47A1;margin-bottom:12px">📝 MEP Legend — Project Info</div>';
  fields.forEach(function(f){
    h+='<div style="margin:6px 0"><label style="font:600 11px sans-serif;color:#37474F;display:block;margin-bottom:2px">'+f.lb+'</label>';
    h+='<input id="'+f.id+'" value="'+(f.val||'')+'" style="width:100%;padding:6px 8px;border:1px solid #B0BEC5;border-radius:4px;font:12px monospace;box-sizing:border-box"></div>';
  });
  h+='<div style="text-align:right;margin-top:14px">';
  h+='<button onclick="document.getElementById(\'_legProjPop\').remove()" style="padding:6px 16px;margin-right:8px;border:1px solid #ccc;border-radius:4px;cursor:pointer;font:12px sans-serif">Cancel</button>';
  h+='<button onclick="_saveLegendProj()" style="padding:6px 16px;background:#0D47A1;color:#fff;border:none;border-radius:4px;cursor:pointer;font:bold 12px sans-serif">Save</button>';
  h+='</div></div>';
  d.innerHTML=h;document.body.appendChild(d);
}
function _saveLegendProj(){
  LEGEND_PROJECT.client=document.getElementById('lp_client').value;
  LEGEND_PROJECT.project=document.getElementById('lp_project').value;
  LEGEND_PROJECT.location=document.getElementById('lp_location').value;
  LEGEND_PROJECT.application=document.getElementById('lp_application').value;
  LEGEND_PROJECT.dwgNo=document.getElementById('lp_dwgno').value;
  LEGEND_PROJECT.date=document.getElementById('lp_date').value;
  LEGEND_PROJECT.drawnBy=document.getElementById('lp_drawn').value;
  LEGEND_PROJECT.checkedBy=document.getElementById('lp_checked').value;
  LEGEND_PROJECT.revNo=document.getElementById('lp_rev').value;
  document.getElementById('_legProjPop').remove();
  draw();
  document.getElementById('cMode').textContent='\u2623 Project info saved for Legend Sheet';
}

// ══════════════════════════════════════════════════════════════
// AUTO-QUANTITY COUNT — scans all canvas arrays
// ══════════════════════════════════════════════════════════════
function _countCanvasQty(){
  var q={};
  // Ducts
  if(typeof D!=='undefined')D.forEach(function(d){var k='DUCT_'+(d.type||'supply');q[k]=(q[k]||0)+1;});
  // HVAC Items
  if(typeof IT!=='undefined')IT.forEach(function(it){var k='HVAC_'+(it.tp||'ahu');q[k]=(q[k]||0)+1;});
  // Pipes
  if(typeof PP!=='undefined')PP.forEach(function(p){var k='PIPE_'+(p.sys||'CWS');q[k]=(q[k]||0)+1;});
  // Fixtures (plumbing + sprinklers)
  if(typeof PX!=='undefined')PX.forEach(function(fx){var k='FIX_'+(fx.fxType||'WC');q[k]=(q[k]||0)+1;});
  // Electrical sockets & lights
  if(typeof EL_SOCKETS!=='undefined')EL_SOCKETS.forEach(function(sk){
    if(sk.isLight){q['LIGHT_'+(sk.skType||'DL')]=(q['LIGHT_'+(sk.skType||'DL')]||0)+1;}
    else{q['SOCK_'+(sk.skType||'UPS_6M')]=(q['SOCK_'+(sk.skType||'UPS_6M')]||0)+1;}
  });
  // LV Devices
  if(typeof LV_DEVICES!=='undefined')LV_DEVICES.forEach(function(dv){var k='LV_'+(dv.devType||'FAS_SD_PHOTO');q[k]=(q[k]||0)+1;});
  // VRF
  if(typeof VRF_ITEMS!=='undefined')VRF_ITEMS.forEach(function(v){
    var c=v.cat||'vrf_idu';
    if(c==='vrf_odu')q['VRF_ODU']=(q['VRF_ODU']||0)+1;
    else if(c==='vrf_fit')q['VRF_FIT_'+(v.subType||'YJT')]=(q['VRF_FIT_'+(v.subType||'YJT')]||0)+1;
    else q['VRF_IDU_'+(v.subType||'4WC')]=(q['VRF_IDU_'+(v.subType||'4WC')]||0)+1;
  });
  // Cable trays, raceways, trunking
  if(typeof EL_CTRAYS!=='undefined')q['CTRAY']=EL_CTRAYS.length;
  if(typeof EL_RACEWAYS!=='undefined')q['RACEWAY']=EL_RACEWAYS.length;
  if(typeof EL_CEILTRUNKS!=='undefined')q['CTRUNK']=EL_CEILTRUNKS.length;
  return q;
}

// ══════════════════════════════════════════════════════════════
// BUILD LEGEND SECTIONS — 5 disciplines with all services
// Returns {sections:[], qty:{}}
// ══════════════════════════════════════════════════════════════
function _buildA3LegendSections(){
var qty=_countCanvasQty();
var sections=[];

// ── A: HVAC ──
var hvacRows=[];
// Ducts
var dSys=typeof DUCT_SYS!=='undefined'?DUCT_SYS:{};
var dKeys=['supply','return','exhaust','fresh','toilet','kitchen','tfa','utfa'];
dKeys.forEach(function(k){var ds=dSys[k];if(!ds)return;hvacRows.push({sym:'duct',symCol:ds.col,code:ds.abbr,name:ds.name+' Duct',type:'Duct',system:'HVAC',qtyKey:'DUCT_'+k});});
// Terminals
var termKeys=['sq_diff','rn_diff','rect_diff','dd_grille','slot_1','slot_2','slot_3','slot_4','lin_bar','lin_bar_150','lin_bar_200','jet','perf','swirl','egg','drum','dd_ret','side_blow','floor_grille','nozzle_adj'];
var iDefs=typeof ITEM_DEFS!=='undefined'?ITEM_DEFS:{};
termKeys.forEach(function(k){var d=iDefs[k];if(!d)return;hvacRows.push({sym:'rect',symCol:d.col||'#E91E63',code:d.px||k.toUpperCase(),name:d.lb,type:'Terminal',system:'HVAC',qtyKey:'HVAC_'+k});});
// Equipment
var eqKeys=['ahu_hori','ahu_vert','ahu_doas','tfa_ahu','fcu_hori','fcu_vert','fcu_cass','fcu_wall','fcu_floor','csu','dx_unit','hru','exfan_axial','exfan_centri','exfan_inline'];
eqKeys.forEach(function(k){var d=iDefs[k];if(!d)return;hvacRows.push({sym:'rect',symCol:d.col||'#00838F',code:d.px||'EQ',name:d.lb,type:'Equipment',system:'HVAC',qtyKey:'HVAC_'+k});});
// Dampers
var fitKeys=['vcd_obd','vcd_pbd','vcd_iris','vcd_butterfly','fd_rect','fd_round','fsd_rect','sd_rect','sd_round','bd_rect','bd_round','nrv'];
fitKeys.forEach(function(k){var d=iDefs[k];if(!d)return;hvacRows.push({sym:'diamond',symCol:d.col||'#E91E63',code:d.px||'VCD',name:d.lb,type:'Damper/Fitting',system:'HVAC',qtyKey:'HVAC_'+k});});
// Sound attenuators
['rect_sa','sa_round','sa_elbow'].forEach(function(k){var d=iDefs[k];if(!d)return;hvacRows.push({sym:'rect',symCol:d.col||'#5D4037',code:d.px||'SA',name:d.lb,type:'Attenuator',system:'HVAC',qtyKey:'HVAC_'+k});});
// VRF
var vrfIDU=[['4WC','4-Way Cassette'],['2WC','2-Way Cassette'],['HIW','Hi-Wall'],['DLS','Duct Low Static'],['DHS','Duct High Static'],['FLR','Floor Standing'],['CLS','Ceiling Suspended']];
vrfIDU.forEach(function(v){hvacRows.push({sym:'rect',symCol:'#6A1B9A',code:v[0],name:'VRF IDU '+v[1],type:'VRF/VRV',system:'HVAC',qtyKey:'VRF_IDU_'+v[0]});});
hvacRows.push({sym:'rect',symCol:'#4A148C',code:'ODU',name:'VRF Outdoor Unit',type:'VRF/VRV',system:'HVAC',qtyKey:'VRF_ODU'});
[['Y-JT','Y-Joint'],['BS','Branch Selector'],['HDR','Header']].forEach(function(v){hvacRows.push({sym:'diamond',symCol:'#7B1FA2',code:v[0],name:'VRF '+v[1],type:'VRF/VRV',system:'HVAC',qtyKey:'VRF_FIT_'+v[0]});});
sections.push({title:'A: HVAC — HEATING, VENTILATION & AIR CONDITIONING',color:'#0D47A1',rows:hvacRows});

// ── B: ELECTRICAL ──
var elecRows=[];
// Lights
var ltTypes=[['DL','Downlight','circle'],['FL','Fluorescent/Batten','rect'],['PNL','LED Panel','rect'],['SPOT','Spot/Track Light','circle'],['WALL','Wall Light','square'],['PND','Pendant','circle'],['EML','Emergency Light','square'],['EXIT','Exit Sign','rect'],['FLOOD','Flood Light','rect'],['STRIP','LED Strip','pipe']];
ltTypes.forEach(function(t){elecRows.push({sym:t[2],symCol:'#F57F17',code:t[0],name:t[1],type:'Lighting',system:'LTG',qtyKey:'LIGHT_'+t[0]});});
// Sockets
var skTypes=[['UPS_6M','UPS 6M Plate'],['UPS_8M','UPS 8M Plate'],['RAW_5A','Raw Power 5A'],['RAW_15A','Raw Power 15A'],['S5A_1','5A Single Socket'],['S5A_2','5A Double Socket'],['S15A','15A Socket'],['S16A','16A Industrial'],['USB_C','USB-C Charger'],['USB_AC','USB A+C Combo'],['WS_COMBO','WS Combo Plate'],['CLN_5A','Cleaning 5A'],['KIT_MW','Kitchen Microwave'],['KIT_FRDG','Kitchen Fridge'],['KIT_DW','Kitchen Dishwasher'],['KIT_INH','Kitchen Induction'],['SRV_RACK','Server Rack'],['ODU_16A','ODU 16A'],['HAND_DRY','Hand Dryer']];
skTypes.forEach(function(t){elecRows.push({sym:'square',symCol:'#E65100',code:t[0],name:t[1],type:'Socket',system:'ELEC',qtyKey:'SOCK_'+t[0]});});
// Cable management
elecRows.push({sym:'ctray',symCol:'#455A64',code:'CT',name:'Cable Tray',type:'Tray',system:'ELEC',qtyKey:'CTRAY'});
elecRows.push({sym:'rw',symCol:'#546E7A',code:'RW',name:'Raceway',type:'Raceway',system:'ELEC',qtyKey:'RACEWAY'});
elecRows.push({sym:'trunk',symCol:'#37474F',code:'CTRK',name:'Ceiling Trunking',type:'Trunking',system:'ELEC',qtyKey:'CTRUNK'});
sections.push({title:'B: ELECTRICAL — POWER, LIGHTING & CABLE MANAGEMENT',color:'#F57F17',rows:elecRows});

// ── C: FIRE ALARM, SECURITY & LOW VOLTAGE ──
var fireSecRows=[];
// FAS
var fasTypes=[['FAS_SD_PHOTO','Smoke Det (Photo)','circle'],['FAS_SD_ION','Smoke Det (Ion)','circle'],['FAS_SD_MULTI','Multi-Sensor Det','circle'],['FAS_HD_57','Heat Det 57°C','diamond'],['FAS_HD_70','Heat Det 70°C','diamond'],['FAS_HD_ROR','Heat Det ROR','diamond'],['FAS_BD','Beam Detector','rect'],['FAS_MCP','Manual Call Point','square'],['FAS_HORN','Horn/Sounder','square'],['FAS_STROBE','Strobe','circle'],['FAS_HS','Horn+Strobe','square'],['FAS_LHD','Linear Heat Det','pipe'],['FAS_FACP_1L','FACP 1-Loop','rect'],['FAS_DUCT_SD','Duct Smoke Det','circle'],['FAS_VESDA','VESDA/Aspirating','rect']];
fasTypes.forEach(function(t){fireSecRows.push({sym:t[2],symCol:'#D50000',code:t[0].replace('FAS_',''),name:t[1],type:'FAS',system:'FAS',qtyKey:'LV_'+t[0]});});
// Gas Suppression
[['GAS_FM200','FM200 Cylinder','rect'],['GAS_NOV','Novec Cylinder','rect'],['GAS_NOZ','Nozzle','diamond'],['GAS_GRP','Gas Release Panel','rect']].forEach(function(t){fireSecRows.push({sym:t[2],symCol:'#B71C1C',code:t[0].replace('GAS_',''),name:t[1],type:'Gas Supp.',system:'GAS',qtyKey:'LV_'+t[0]});});
// PA
[['PA_SPK_C','PA Ceiling Speaker','circle'],['PA_SPK_W','PA Wall Speaker','square'],['PA_SPK_H','PA Horn Speaker','diamond'],['PA_COL','PA Column Speaker','rect'],['PA_AMP','PA Amplifier','rect'],['PA_MIC','PA Microphone','circle']].forEach(function(t){fireSecRows.push({sym:t[2],symCol:'#283593',code:t[0].replace('PA_',''),name:t[1],type:'PA',system:'PA',qtyKey:'LV_'+t[0]});});
// CCTV
[['CCTV_DOME','CCTV Dome Camera','circle'],['CCTV_BULL','CCTV Bullet Camera','rect'],['CCTV_PTZ','CCTV PTZ Camera','circle'],['CCTV_NVR','NVR','rect'],['CCTV_POE','PoE Switch','square']].forEach(function(t){fireSecRows.push({sym:t[2],symCol:'#37474F',code:t[0].replace('CCTV_',''),name:t[1],type:'CCTV',system:'CCTV',qtyKey:'LV_'+t[0]});});
// ACS
[['ACS_RFID','RFID Reader','square'],['ACS_BIO','Biometric Reader','square'],['ACS_EM','EM Lock','rect'],['ACS_EXIT','Exit Push Button','circle'],['ACS_DC','Door Contact','rect'],['ACS_BG','Break Glass','square']].forEach(function(t){fireSecRows.push({sym:t[2],symCol:'#1B5E20',code:t[0].replace('ACS_',''),name:t[1],type:'ACS',system:'ACS',qtyKey:'LV_'+t[0]});});
// SCS/BMS/ICOM
[['SCS_IO_S','Data I/O Single','square'],['SCS_IO_D','Data I/O Double','square'],['SCS_AP','WiFi Access Point','circle'],['BMS_DDC','DDC Controller','rect'],['BMS_TEMP','Temp Sensor','circle'],['NCS_CALL','Nurse Call Station','square'],['ICOM_UNIT','Intercom Unit','rect']].forEach(function(t){fireSecRows.push({sym:t[2],symCol:'#0D47A1',code:t[0].split('_').slice(0,2).join('_'),name:t[1],type:'ELV',system:t[0].split('_')[0],qtyKey:'LV_'+t[0]});});
sections.push({title:'C: FIRE ALARM, SECURITY & LOW VOLTAGE (ELV)',color:'#D50000',rows:fireSecRows});

// ── D: FIRE FIGHTING ──
var ffRows=[];
// Sprinklers
var spkTypes=[['SSP','Std Pendent','#D50000'],['SSU','Std Upright','#C62828'],['SSW','Sidewall','#B71C1C'],['SCO','Concealed','#E53935'],['QRP','Quick Response','#F44336'],['ESFR','ESFR','#FF1744'],['DRY','Dry Pendent','#D32F2F'],['DREN','Deluge/Open','#FF5252']];
spkTypes.forEach(function(s){ffRows.push({sym:'circle',symCol:s[2],code:s[0],name:'Sprinkler — '+s[1],type:'Sprinkler',system:'FIRE',qtyKey:'FIX_'+s[0]});});
// Fire pipes
var pSys=typeof PIPE_SYS!=='undefined'?PIPE_SYS:{};
['FSM','FSB','FSD','FP','FHM','FHB','FST','FWS'].forEach(function(k){
  var ps=pSys[k];if(!ps)return;
  ffRows.push({sym:'pipe',symCol:ps.col,symDash:ps.dash||[],code:ps.abbr,name:ps.name,type:'Pipe',system:'FIRE',qtyKey:'PIPE_'+k});
});
sections.push({title:'D: FIRE FIGHTING — SPRINKLERS & PIPING',color:'#B71C1C',rows:ffRows});

// ── E: PLUMBING ──
var plumbRows=[];
// Pipes
['CWS','HWS','HWR','DOM','FLS','WST','SOL','VNT','RWP','DRN','CHWS','CHWR','REF_L','REF_S','REF_D'].forEach(function(k){
  var ps=pSys[k];if(!ps)return;
  plumbRows.push({sym:'pipe',symCol:ps.col,symDash:ps.dash||[],code:ps.abbr,name:ps.name,type:'Pipe',system:'PLMB',qtyKey:'PIPE_'+k});
});
// Fixtures
var fxTypes=[['WC','WC / Toilet'],['WB','Wash Basin'],['SK','Kitchen Sink'],['SH','Shower'],['BT','Bath Tub'],['UR','Urinal'],['BDT','Bidet'],['TAP','Bib Tap'],['ABL','Ablution Tap'],['ABLM','Ablution Manifold'],['WM','Washing Machine'],['DW','Dishwasher'],['FT','Floor Trap'],['CO','Clean Out'],['GYS','Geyser/Heater'],['RD','Roof Drain'],['IC','Inspection Chamber'],['DF','Drinking Fountain'],['HB','Hose Bib'],['GT','Grease Trap']];
fxTypes.forEach(function(f){plumbRows.push({sym:'square',symCol:'#00695C',code:f[0],name:f[1],type:'Fixture',system:'PLMB',qtyKey:'FIX_'+f[0]});});
sections.push({title:'E: PLUMBING — PIPING, DRAINAGE & FIXTURES',color:'#00695C',rows:plumbRows});

return {sections:sections,qty:qty};
}

// ══════════════════════════════════════════════════════════════
// CANVAS RENDER — A3 Landscape on main canvas (zoom-scaled)
// ══════════════════════════════════════════════════════════════
function drawMEPLegend(){
if(!MEP_LEGEND.visible||!MEP_LEGEND.placed)return;
var data=_buildA3LegendSections();
var allSec=data.sections,qty=data.qty;
var s=MEP_LEGEND.scale/zm;
// A3 Landscape aspect: 420×297mm
var pw=420*s,ph=297*s;
var ox=MEP_LEGEND.x,oy=MEP_LEGEND.y;
var mg=8*s;
var rH=3.2*s; // row height
var sHH=4.5*s; // section header height
var cHH=3.5*s; // col header height
var gap=2*s;
cx.save();

// Page background
cx.fillStyle='#FFFFFF';cx.fillRect(ox,oy,pw,ph);
cx.strokeStyle='#000';cx.lineWidth=1.5/zm;cx.strokeRect(ox,oy,pw,ph);
cx.lineWidth=lwThin();cx.strokeRect(ox+mg*0.4,oy+mg*0.4,pw-mg*0.8,ph-mg*0.8);

// Title bar (top)
var tH=14*s;
cx.fillStyle='#0D47A1';cx.fillRect(ox+mg,oy+mg,pw-2*mg,tH);
cx.fillStyle='#fff';cx.textAlign='center';cx.textBaseline='middle';
cx.font='bold '+Math.round(5.5*s)+'px "JetBrains Mono",Consolas,monospace';
cx.fillText('MEP LEGEND SHEET',ox+pw/2,oy+mg+tH*0.3);
cx.font=Math.round(3.5*s)+'px "JetBrains Mono",Consolas,monospace';
cx.fillText('MAARS TECH ENGINEERS'+(LEGEND_PROJECT.project?' — '+LEGEND_PROJECT.project:''),ox+pw/2,oy+mg+tH*0.6);
cx.font=Math.round(2.5*s)+'px "JetBrains Mono",Consolas,monospace';
cx.fillText('A3 Landscape | 3-Column | Auto Qty | '+LEGEND_PROJECT.date,ox+pw/2,oy+mg+tH*0.85);

// Title block (bottom)
var tbH=20*s;
var tbY=oy+ph-mg-tbH;
cx.strokeStyle='#000';cx.lineWidth=lwMed();
cx.strokeRect(ox+mg,tbY,pw-2*mg,tbH);
cx.fillStyle='#F5F5F5';cx.fillRect(ox+mg+0.5/zm,tbY+0.5/zm,pw-2*mg-1/zm,tbH-1/zm);
cx.textAlign='left';cx.fillStyle='#0D47A1';
cx.font='bold '+Math.round(3.5*s)+'px "JetBrains Mono",Consolas,monospace';
cx.fillText('MAARS TECH ENGINEERS',ox+mg+3*s,tbY+4*s);
cx.font=Math.round(2*s)+'px "JetBrains Mono",Consolas,monospace';
cx.fillStyle='#455A64';
cx.fillText('116, Damji Shamji Udhyog Bhavan, Veera Desai Rd, Andheri (W), Mumbai 400053',ox+mg+3*s,tbY+7.5*s);
cx.fillText('M: +91-9820414503, +91-7977849838',ox+mg+3*s,tbY+10.5*s);
// Project fields (right side)
var rfX=ox+pw*0.55;
cx.strokeStyle='#90A4AE';cx.lineWidth=0.3/zm;
cx.beginPath();cx.moveTo(rfX-2*s,tbY);cx.lineTo(rfX-2*s,tbY+tbH);cx.stroke();
cx.font='bold '+Math.round(2*s)+'px "JetBrains Mono",Consolas,monospace';
cx.fillStyle='#0D47A1';
var pFields=[['CLIENT',LEGEND_PROJECT.client],['PROJECT',LEGEND_PROJECT.project],['LOCATION',LEGEND_PROJECT.location],['DATE',LEGEND_PROJECT.date],['DRAWN',LEGEND_PROJECT.drawnBy],['CHK',LEGEND_PROJECT.checkedBy],['REV',LEGEND_PROJECT.revNo]];
var fY=tbY+3*s;
pFields.forEach(function(f){
  cx.fillStyle='#78909C';cx.fillText(f[0]+':',rfX,fY);
  cx.fillStyle='#212121';cx.fillText(f[1]||'-',rfX+20*s,fY);
  fY+=2.3*s;
});
cx.textAlign='center';cx.fillStyle='#0D47A1';
cx.font='bold '+Math.round(3.5*s)+'px "JetBrains Mono",Consolas,monospace';
cx.fillText('MEP LEGEND SHEET  |  SHEET: LEG-001  |  SCALE: NTS',ox+pw/2,tbY+tbH-2*s);

// ── 3-column content area ──
var contentTop=oy+mg+tH+2*s;
var contentBot=tbY-2*s;
var contentH=contentBot-contentTop;
var colW=(pw-2*mg-2*gap*2)/3; // 3 columns with gaps
var colGap=gap*2;

// Balance sections into 3 columns
var cols=[[],[],[]];
var colCounts=[0,0,0];
allSec.forEach(function(sec){
  var cnt=sec.rows.length+3;
  var minIdx=0;
  if(colCounts[1]<colCounts[0])minIdx=1;
  if(colCounts[2]<colCounts[minIdx])minIdx=2;
  cols[minIdx].push(sec);
  colCounts[minIdx]+=cnt;
});

// Symbol column widths inside each column
var symW=10*s,codeW=14*s,qtyW=10*s;
var nameW=colW-symW-codeW-qtyW;

// Draw one column
function drawLegCol(colSections,colX,colTop){
  var y=colTop;
  colSections.forEach(function(sec){
    if(y+sHH>contentBot)return;
    // Section header
    cx.fillStyle=sec.color;cx.fillRect(colX,y,colW,sHH);
    cx.fillStyle='#fff';cx.textAlign='left';cx.textBaseline='middle';
    cx.font='bold '+Math.round(2.8*s)+'px "JetBrains Mono",Consolas,monospace';
    cx.fillText(sec.title,colX+2*s,y+sHH/2);
    // Section qty total
    var secTot=0;sec.rows.forEach(function(r){secTot+=(qty[r.qtyKey]||0);});
    cx.textAlign='right';cx.font=Math.round(2.2*s)+'px "JetBrains Mono",Consolas,monospace';
    cx.fillText(secTot>0?'Qty: '+secTot:'',colX+colW-2*s,y+sHH/2);
    y+=sHH;
    // Column headers
    cx.fillStyle='#ECEFF1';cx.fillRect(colX,y,colW,cHH);
    cx.textAlign='left';cx.textBaseline='middle';
    cx.font='bold '+Math.round(2*s)+'px "JetBrains Mono",Consolas,monospace';
    cx.fillStyle='#37474F';
    cx.fillText('SYM',colX+1*s,y+cHH/2);
    cx.fillText('CODE',colX+symW+1*s,y+cHH/2);
    cx.fillText('DESCRIPTION',colX+symW+codeW+1*s,y+cHH/2);
    cx.fillText('QTY',colX+colW-qtyW+1*s,y+cHH/2);
    cx.strokeStyle='#B0BEC5';cx.lineWidth=0.4/zm;
    cx.beginPath();cx.moveTo(colX,y+cHH);cx.lineTo(colX+colW,y+cHH);cx.stroke();
    y+=cHH;

    // Data rows
    sec.rows.forEach(function(row){
      if(y+rH>contentBot)return;
      var mid=y+rH/2;
      // Alternating bg
      cx.fillStyle=(sec.rows.indexOf(row)%2===0)?'#FFFFFF':'#FAFAFA';
      cx.fillRect(colX,y,colW,rH);
      // Symbol
      var sx=colX+symW/2;
      cx.strokeStyle=row.symCol||'#333';cx.fillStyle=row.symCol||'#333';cx.lineWidth=lwMed();
      if(row.sym==='duct'){
        cx.beginPath();cx.moveTo(sx-4*s,mid-0.6*s);cx.lineTo(sx+4*s,mid-0.6*s);cx.stroke();
        cx.beginPath();cx.moveTo(sx-4*s,mid+0.6*s);cx.lineTo(sx+4*s,mid+0.6*s);cx.stroke();
      }else if(row.sym==='pipe'){
        cx.setLineDash((row.symDash||[]).map(function(d){return d*s*0.3;}));
        cx.beginPath();cx.moveTo(sx-4*s,mid);cx.lineTo(sx+4*s,mid);cx.stroke();
        cx.setLineDash([]);
      }else if(row.sym==='ctray'){
        cx.beginPath();cx.moveTo(sx-4*s,mid-0.5*s);cx.lineTo(sx+4*s,mid-0.5*s);cx.stroke();
        cx.beginPath();cx.moveTo(sx-4*s,mid+0.5*s);cx.lineTo(sx+4*s,mid+0.5*s);cx.stroke();
        cx.setLineDash([1.5*s,1.5*s]);
        cx.beginPath();cx.moveTo(sx-4*s,mid);cx.lineTo(sx+4*s,mid);cx.stroke();
        cx.setLineDash([]);
      }else if(row.sym==='rw'){
        cx.fillRect(sx-3.5*s,mid-0.3*s,7*s,0.6*s);
      }else if(row.sym==='trunk'){
        cx.strokeRect(sx-3.5*s,mid-0.5*s,7*s,1*s);
      }else if(row.sym==='rect'){
        cx.strokeRect(sx-1.5*s,mid-1*s,3*s,2*s);
      }else if(row.sym==='square'){
        cx.fillRect(sx-0.8*s,mid-0.8*s,1.6*s,1.6*s);
      }else if(row.sym==='circle'){
        cx.beginPath();cx.arc(sx,mid,0.9*s,0,Math.PI*2);cx.stroke();
      }else if(row.sym==='diamond'){
        cx.beginPath();cx.moveTo(sx,mid-1.2*s);cx.lineTo(sx+1.2*s,mid);cx.lineTo(sx,mid+1.2*s);cx.lineTo(sx-1.2*s,mid);cx.closePath();cx.stroke();
      }
      // Code
      cx.textAlign='left';cx.textBaseline='middle';
      cx.font='bold '+Math.round(2.2*s)+'px "JetBrains Mono",Consolas,monospace';
      cx.fillStyle='#0D47A1';
      cx.fillText(row.code||'',colX+symW+1*s,mid);
      // Name
      cx.font=Math.round(2*s)+'px "JetBrains Mono",Consolas,monospace';
      cx.fillStyle='#212121';
      var nm=row.name||'';
      var maxNW=nameW-2*s;
      if(cx.measureText(nm).width>maxNW){while(nm.length>4&&cx.measureText(nm+'..').width>maxNW)nm=nm.slice(0,-1);nm+='..';}
      cx.fillText(nm,colX+symW+codeW+1*s,mid);
      // QTY
      var qv=qty[row.qtyKey]||0;
      cx.textAlign='right';
      cx.font='bold '+Math.round(2.2*s)+'px "JetBrains Mono",Consolas,monospace';
      cx.fillStyle=qv>0?'#1B5E20':'#BDBDBD';
      cx.fillText(qv>0?String(qv):'-',colX+colW-1.5*s,mid);
      // Bottom separator
      cx.strokeStyle='#E0E0E0';cx.lineWidth=0.2/zm;
      cx.beginPath();cx.moveTo(colX,y+rH);cx.lineTo(colX+colW,y+rH);cx.stroke();
      y+=rH;
    });
    y+=gap;
  });
}

// Draw columns
for(var ci=0;ci<3;ci++){
  var cX=ox+mg+ci*(colW+colGap);
  // Column border
  cx.strokeStyle='#90A4AE';cx.lineWidth=0.3/zm;
  cx.strokeRect(cX,contentTop,colW,contentH);
  drawLegCol(cols[ci],cX,contentTop);
}
cx.restore();
}

// ══════════════════════════════════════════════════════════════
// DXF EXPORT — A3 Landscape, proper R12 structure
// ══════════════════════════════════════════════════════════════
function exportLegendDXF(){
try{
var data=_buildA3LegendSections();
var allSec=data.sections,qty=data.qty;
// A3 Landscape: 420 × 297mm (DXF Y=0 at bottom)
var pW=420,pH=297,mg=8;
var rH=3.2,sHH=4.5,cHH=3.5,gS=1.5;
var colGap=4;
var tH=12,tbH=18;
var contentTop=mg+tbH+1;
var contentBot=pH-mg-tH-1;
var contentH=contentBot-contentTop;
var colW=(pW-2*mg-2*colGap)/3;

var L=[];
function W(){for(var i=0;i<arguments.length;i++)L.push(String(arguments[i]));}

// HEADER
W('0','SECTION','2','HEADER');
W('9','$ACADVER','1','AC1009');
W('9','$INSUNITS','70','4');
W('9','$EXTMIN','10','0.0','20','0.0','30','0.0');
W('9','$EXTMAX','10',String(pW),'20',String(pH),'30','0.0');
W('0','ENDSEC');
// TABLES
W('0','SECTION','2','TABLES');
W('0','TABLE','2','LTYPE','70','4');
W('0','LTYPE','2','Continuous','70','0','3','Solid','72','65','73','0','40','0.0');
W('0','LTYPE','2','DASHED','70','0','3','Dashed','72','65','73','2','40','6.0','49','4.0','49','-2.0');
W('0','LTYPE','2','DASHDOT','70','0','3','DashDot','72','65','73','4','40','10.0','49','5.0','49','-1.5','49','1.0','49','-1.5');
W('0','LTYPE','2','DOT','70','0','3','Dot','72','65','73','2','40','2.0','49','0.5','49','-1.5');
W('0','ENDTAB');
W('0','TABLE','2','STYLE','70','1');
W('0','STYLE','2','STANDARD','70','0','40','0.0','41','1.0','50','0.0','71','0','42','2.5','3','txt');
W('0','ENDTAB');
W('0','TABLE','2','LAYER','70','22');
var dxfLayers=[
['0',7],['BORDER',7],['TITLE',5],['TITLEBLOCK',7],['QTY',3],
['HVAC',150],['ELEC',40],['FIRE_SEC',1],['FIRE_FIGHT',10],['PLUMB',94],
['TEXT',7],['GRID',8]
];
dxfLayers.forEach(function(lr){W('0','LAYER','2',lr[0],'70','0','62',String(lr[1]),'6','Continuous');});
W('0','ENDTAB');
W('0','ENDSEC');
// ENTITIES
W('0','SECTION','2','ENTITIES');

function aL(x1,y1,x2,y2,lay,col,lt){
  W('0','LINE','8',lay||'0');
  if(col!=null)W('62',String(col));
  if(lt)W('6',lt);
  W('10',x1.toFixed(3),'20',y1.toFixed(3),'30','0.0');
  W('11',x2.toFixed(3),'21',y2.toFixed(3),'31','0.0');
}
function aT(x,y,txt,ht,lay,col){
  W('0','TEXT','8',lay||'0');
  if(col!=null)W('62',String(col));
  W('10',x.toFixed(3),'20',y.toFixed(3),'30','0.0');
  W('40',ht.toFixed(2),'1',String(txt||'-'));
}
function aR(x,y,w,h,lay,col){aL(x,y,x+w,y,lay,col);aL(x+w,y,x+w,y+h,lay,col);aL(x+w,y+h,x,y+h,lay,col);aL(x,y+h,x,y,lay,col);}
function aC(cx2,cy2,r,lay,col){W('0','CIRCLE','8',lay||'0');if(col!=null)W('62',String(col));W('10',cx2.toFixed(3),'20',cy2.toFixed(3),'30','0.0','40',r.toFixed(3));}
function hC(hex){
  var m={'#2196F3':150,'#FF9800':30,'#9C27B0':200,'#4CAF50':92,'#795548':42,'#FF5722':20,'#009688':134,'#8BC34A':82,'#1565C0':5,
    '#c62828':1,'#E65100':30,'#2E7D32':94,'#00838F':134,'#4E342E':42,'#37474F':250,'#78909C':9,'#0277BD':5,'#00BCD4':4,
    '#26C6DA':4,'#E91E63':6,'#AB47BC':200,'#7E57C2':200,'#455A64':250,'#D50000':1,'#B71C1C':1,'#BF360C':22,'#1B5E20':94,
    '#FF1744':1,'#FF5252':1,'#FF6F00':30,'#C62828':1,'#D32F2F':1,'#00695C':3,'#283593':5,'#1A237E':5,'#F57F17':40,
    '#6A1B9A':200,'#4A148C':200,'#7B1FA2':200,'#FF7043':30,'#5D4037':42,'#546E7A':9,'#880E4F':6,'#E53935':1,'#F44336':1,
    '#00ACC1':4,'#004D40':134,'#0097A7':4,'#AD1457':6,'#FF6F00':30};
  return m[hex]||7;
}
function secLay(si){return['HVAC','ELEC','FIRE_SEC','FIRE_FIGHT','PLUMB'][si]||'0';}
function gLT(dash){if(!dash||!dash.length)return null;if(dash.length>=4)return 'DASHDOT';if(dash[0]>5)return 'DASHED';return 'DOT';}

// PAGE BORDER
aR(0,0,pW,pH,'BORDER',7);
aR(mg*0.5,mg*0.5,pW-mg,pH-mg,'BORDER',7);

// TITLE BAR (at top = high Y in DXF)
var titleBot=pH-mg-tH;
aR(mg,titleBot,pW-2*mg,tH,'TITLE',5);
aT(pW/2-30,pH-mg-3,'MEP LEGEND SHEET',5,'TITLE',5);
aT(pW/2-40,pH-mg-7,'MAARS TECH ENGINEERS'+(LEGEND_PROJECT.project?' - '+LEGEND_PROJECT.project:''),3,'TITLE',5);
aT(pW/2-55,pH-mg-10,'A3 Landscape | 3-Column | All Services | '+LEGEND_PROJECT.date,2,'TITLE',8);

// TITLE BLOCK (at bottom = low Y in DXF)
aR(mg,mg,pW-2*mg,tbH,'TITLEBLOCK',7);
aT(mg+2,mg+tbH-3,'MAARS TECH ENGINEERS',3,'TITLEBLOCK',5);
aT(mg+2,mg+tbH-6.5,'116 Damji Shamji Udhyog Bhavan Veera Desai Rd Andheri W Mumbai 400053',1.8,'TITLEBLOCK',8);
aT(mg+2,mg+tbH-9,'M: +91-9820414503 +91-7977849838',1.8,'TITLEBLOCK',8);
aT(mg+2,mg+2,'MEP LEGEND SHEET | SHEET: LEG-001 | SCALE: NTS',3,'TITLEBLOCK',5);
// Project fields
var tdx=pW*0.55;
aL(tdx,mg,tdx,mg+tbH,'TITLEBLOCK',7);
var pflds=[['CLIENT',LEGEND_PROJECT.client],['PROJECT',LEGEND_PROJECT.project],['LOCATION',LEGEND_PROJECT.location],['DATE',LEGEND_PROJECT.date],['DRAWN BY',LEGEND_PROJECT.drawnBy],['CHECKED',LEGEND_PROJECT.checkedBy],['REV',LEGEND_PROJECT.revNo]];
var fH2=tbH/7,fY2=mg+tbH;
pflds.forEach(function(f){fY2-=fH2;aL(tdx,fY2,pW-mg,fY2,'TITLEBLOCK',8);aT(tdx+1.5,fY2+0.5,f[0]+':',1.6,'TITLEBLOCK',8);aT(tdx+25,fY2+0.5,f[1]||'-',1.8,'TITLEBLOCK',7);});

// BALANCE INTO 3 COLUMNS
var cols3=[[],[],[]],cc=[0,0,0];
allSec.forEach(function(sec,i){var n=sec.rows.length+3;var mi=0;if(cc[1]<cc[0])mi=1;if(cc[2]<cc[mi])mi=2;cols3[mi].push({s:sec,i:i});cc[mi]+=n;});

// DRAW COLUMN
var symW2=10,codeW2=13,qtyW2=9;
function dxfCol(secList,colX,colBot,colTop2){
  var y=colTop2;
  var nameW2=colW-symW2-codeW2-qtyW2;
  var xS=colX,xC=colX+symW2,xN=colX+symW2+codeW2,xQ=colX+colW-qtyW2;
  secList.forEach(function(item){
    var sec=item.s,si=item.i;
    var sl=secLay(si);
    // Section header
    aR(colX,y-sHH,colW,sHH,'BORDER',7);
    aT(colX+1.5,y-sHH+1,sec.title,2.2,sl,hC(sec.color));
    var tot=0;sec.rows.forEach(function(r){tot+=(qty[r.qtyKey]||0);});
    if(tot>0)aT(colX+colW-15,y-sHH+1,'Qty:'+tot,1.8,'QTY',3);
    y-=sHH;
    // Column headers
    aL(colX,y,colX+colW,y,'GRID',8);
    aT(xS+0.5,y-cHH+0.8,'SYM',1.6,'GRID',8);
    aT(xC+0.5,y-cHH+0.8,'CODE',1.6,'GRID',8);
    aT(xN+0.5,y-cHH+0.8,'DESCRIPTION',1.6,'GRID',8);
    aT(xQ+0.5,y-cHH+0.8,'QTY',1.6,'GRID',8);
    y-=cHH;
    aL(colX,y,colX+colW,y,'GRID',8);
    // Rows
    sec.rows.forEach(function(row){
      if(y-rH<colBot)return;
      var dc=hC(row.symCol);
      var my=y-rH/2;
      var smx=xS+symW2/2;
      // Symbol
      if(row.sym==='duct'){
        aL(smx-4,my+0.5,smx+4,my+0.5,sl,dc);
        aL(smx-4,my-0.5,smx+4,my-0.5,sl,dc);
      }else if(row.sym==='pipe'){
        var lt=gLT(row.symDash);
        aL(smx-4,my,smx+4,my,sl,dc,lt);
      }else if(row.sym==='ctray'){
        aL(smx-4,my+0.4,smx+4,my+0.4,sl,dc);
        aL(smx-4,my-0.4,smx+4,my-0.4,sl,dc);
        aL(smx-2,my-0.4,smx-2,my+0.4,sl,dc);aL(smx+2,my-0.4,smx+2,my+0.4,sl,dc);
      }else if(row.sym==='rw'){
        aL(smx-3,my+0.2,smx+3,my+0.2,sl,dc);aL(smx-3,my-0.2,smx+3,my-0.2,sl,dc);
      }else if(row.sym==='trunk'){
        aR(smx-3,my-0.5,6,1,sl,dc);
      }else if(row.sym==='rect'){
        aR(smx-1.5,my-1,3,2,sl,dc);
      }else if(row.sym==='square'){
        aR(smx-0.7,my-0.7,1.4,1.4,sl,dc);
      }else if(row.sym==='circle'){
        aC(smx,my,0.8,sl,dc);
      }else if(row.sym==='diamond'){
        aL(smx,my+1,smx+1,my,sl,dc);aL(smx+1,my,smx,my-1,sl,dc);
        aL(smx,my-1,smx-1,my,sl,dc);aL(smx-1,my,smx,my+1,sl,dc);
      }
      // Code
      aT(xC+0.5,my-0.6,row.code||'-',1.8,sl,5);
      // Name
      var nm=row.name||'-';if(nm.length>28)nm=nm.substring(0,26)+'..';
      aT(xN+0.5,my-0.6,nm,1.6,'TEXT',7);
      // QTY
      var qv=qty[row.qtyKey]||0;
      aT(xQ+1,my-0.6,qv>0?String(qv):'-',1.8,'QTY',qv>0?3:8);
      y-=rH;
      aL(colX,y,colX+colW,y,'GRID',253);
    });
    y-=gS;
  });
}
// Draw 3 columns (DXF Y: top=high, bottom=low)
for(var ci2=0;ci2<3;ci2++){
  var cX2=mg+ci2*(colW+colGap);
  aR(cX2,contentTop,colW,contentH,'GRID',8);
  dxfCol(cols3[ci2],cX2,contentTop,contentBot);
}
// Column dividers
aL(mg+colW+colGap/2,contentTop,mg+colW+colGap/2,contentBot,'GRID',8);
aL(mg+2*colW+1.5*colGap,contentTop,mg+2*colW+1.5*colGap,contentBot,'GRID',8);

// EOF
W('0','ENDSEC');W('0','EOF');

var content=L.join('\r\n');
var blob=new Blob([content],{type:'application/dxf'});
var url=URL.createObjectURL(blob);
var a=document.createElement('a');a.href=url;
a.download='MEP_Legend_A3_'+(LEGEND_PROJECT.revNo||'R0')+'_'+new Date().toISOString().slice(0,10)+'.dxf';
a.style.display='none';document.body.appendChild(a);a.click();
setTimeout(function(){document.body.removeChild(a);URL.revokeObjectURL(url);},1000);
var totI=allSec.reduce(function(ac,s){return ac+s.rows.length;},0);
document.getElementById('cMode').textContent='\u2623 DXF Exported: A3 Landscape, '+allSec.length+' disciplines, '+totI+' items, '+L.length+' DXF lines';
}catch(e){alert('DXF Export Error: '+e.message);console.error(e);}
}

// ══════════════════════════════════════════════════════════════
// PDF EXPORT — A3 Landscape via high-DPI offscreen canvas
// ══════════════════════════════════════════════════════════════
function exportLegendPDF(){
try{
var data=_buildA3LegendSections();
var allSec=data.sections,qty=data.qty;
var DPI=3; // 3px per mm
var pW=420*DPI,pH=297*DPI;
var mg=8*DPI,tH=12*DPI,tbH=18*DPI;
var rH=3.2*DPI,sHH=4.5*DPI,cHH=3.5*DPI,gS=1.5*DPI;
var colGap=4*DPI;
var colW=(pW-2*mg-2*colGap)/3;
var symW3=10*DPI,codeW3=14*DPI,qtyW3=10*DPI;
var nameW3=colW-symW3-codeW3-qtyW3;

var cv=document.createElement('canvas');cv.width=pW;cv.height=pH;
var c=cv.getContext('2d');
// White background
c.fillStyle='#fff';c.fillRect(0,0,pW,pH);
// Border
c.strokeStyle='#000';c.lineWidth=2;c.strokeRect(0,0,pW,pH);
c.lineWidth=0.8;c.strokeRect(mg*0.5,mg*0.5,pW-mg,pH-mg);

// Title bar
c.fillStyle='#0D47A1';c.fillRect(mg,mg,pW-2*mg,tH);
c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
c.font='bold '+Math.round(5*DPI)+'px "JetBrains Mono",Consolas,monospace';
c.fillText('MEP LEGEND SHEET',pW/2,mg+tH*0.3);
c.font=Math.round(3.5*DPI)+'px "JetBrains Mono",Consolas,monospace';
c.fillText('MAARS TECH ENGINEERS'+(LEGEND_PROJECT.project?' — '+LEGEND_PROJECT.project:''),pW/2,mg+tH*0.6);
c.font=Math.round(2.5*DPI)+'px "JetBrains Mono",Consolas,monospace';
c.fillText('A3 Landscape | 3-Column | All Services | '+LEGEND_PROJECT.date,pW/2,mg+tH*0.85);

// Title block bottom
var tbY2=pH-mg-tbH;
c.strokeStyle='#000';c.lineWidth=0.8;c.strokeRect(mg,tbY2,pW-2*mg,tbH);
c.fillStyle='#F5F5F5';c.fillRect(mg+1,tbY2+1,pW-2*mg-2,tbH-2);
c.textAlign='left';c.fillStyle='#0D47A1';
c.font='bold '+Math.round(3*DPI)+'px "JetBrains Mono",Consolas,monospace';
c.fillText('MAARS TECH ENGINEERS',mg+3*DPI,tbY2+3.5*DPI);
c.font=Math.round(2*DPI)+'px "JetBrains Mono",Consolas,monospace';
c.fillStyle='#455A64';
c.fillText('116, Damji Shamji Udhyog Bhavan, Veera Desai Rd, Andheri (W), Mumbai 400053',mg+3*DPI,tbY2+7*DPI);
c.fillText('M: +91-9820414503, +91-7977849838',mg+3*DPI,tbY2+10*DPI);
// Project fields
var rfX2=pW*0.55;
c.strokeStyle='#90A4AE';c.lineWidth=0.5;c.beginPath();c.moveTo(rfX2-2*DPI,tbY2);c.lineTo(rfX2-2*DPI,tbY2+tbH);c.stroke();
var pfY=tbY2+2.5*DPI;
var pFlds2=[['CLIENT',LEGEND_PROJECT.client],['PROJECT',LEGEND_PROJECT.project],['LOCATION',LEGEND_PROJECT.location],['DATE',LEGEND_PROJECT.date],['DRAWN',LEGEND_PROJECT.drawnBy],['CHK',LEGEND_PROJECT.checkedBy],['REV',LEGEND_PROJECT.revNo]];
c.font='bold '+Math.round(1.8*DPI)+'px "JetBrains Mono",Consolas,monospace';
pFlds2.forEach(function(f){
  c.fillStyle='#78909C';c.fillText(f[0]+':',rfX2,pfY);
  c.fillStyle='#212121';c.fillText(f[1]||'-',rfX2+18*DPI,pfY);
  pfY+=2.2*DPI;
});
c.textAlign='center';c.fillStyle='#0D47A1';c.font='bold '+Math.round(3*DPI)+'px "JetBrains Mono",Consolas,monospace';
c.fillText('MEP LEGEND SHEET  |  SHEET: LEG-001  |  SCALE: NTS',pW/2,tbY2+tbH-2*DPI);

// Content area
var cTop=mg+tH+2*DPI;
var cBot=tbY2-2*DPI;
var cH=cBot-cTop;

// Balance sections
var pCols=[[],[],[]],pcc=[0,0,0];
allSec.forEach(function(sec){var n=sec.rows.length+3;var mi=0;if(pcc[1]<pcc[0])mi=1;if(pcc[2]<pcc[mi])mi=2;pCols[mi].push(sec);pcc[mi]+=n;});

function pdfCol(secs,cx2,ctp){
  var y=ctp;
  secs.forEach(function(sec){
    if(y+sHH>cBot)return;
    c.fillStyle=sec.color;c.fillRect(cx2,y,colW,sHH);
    c.fillStyle='#fff';c.textAlign='left';c.textBaseline='middle';
    c.font='bold '+Math.round(2.6*DPI)+'px "JetBrains Mono",Consolas,monospace';
    c.fillText(sec.title,cx2+2*DPI,y+sHH/2);
    var st=0;sec.rows.forEach(function(r){st+=(qty[r.qtyKey]||0);});
    c.textAlign='right';c.font=Math.round(2*DPI)+'px "JetBrains Mono",Consolas,monospace';
    if(st>0)c.fillText('Qty: '+st,cx2+colW-2*DPI,y+sHH/2);
    y+=sHH;
    // Col headers
    c.fillStyle='#ECEFF1';c.fillRect(cx2,y,colW,cHH);
    c.textAlign='left';c.font='bold '+Math.round(1.8*DPI)+'px "JetBrains Mono",Consolas,monospace';
    c.fillStyle='#37474F';
    c.fillText('SYM',cx2+DPI,y+cHH/2);
    c.fillText('CODE',cx2+symW3+DPI,y+cHH/2);
    c.fillText('DESCRIPTION',cx2+symW3+codeW3+DPI,y+cHH/2);
    c.fillText('QTY',cx2+colW-qtyW3+DPI,y+cHH/2);
    c.strokeStyle='#B0BEC5';c.lineWidth=0.5;c.beginPath();c.moveTo(cx2,y+cHH);c.lineTo(cx2+colW,y+cHH);c.stroke();
    y+=cHH;
    sec.rows.forEach(function(row,ri){
      if(y+rH>cBot)return;
      var mid=y+rH/2;
      c.fillStyle=ri%2===0?'#FFFFFF':'#FAFAFA';c.fillRect(cx2,y,colW,rH);
      // Symbol
      var sx=cx2+symW3/2;
      c.strokeStyle=row.symCol||'#333';c.fillStyle=row.symCol||'#333';c.lineWidth=1;
      if(row.sym==='duct'){c.beginPath();c.moveTo(sx-4*DPI,mid-0.5*DPI);c.lineTo(sx+4*DPI,mid-0.5*DPI);c.stroke();c.beginPath();c.moveTo(sx-4*DPI,mid+0.5*DPI);c.lineTo(sx+4*DPI,mid+0.5*DPI);c.stroke();}
      else if(row.sym==='pipe'){c.setLineDash((row.symDash||[]).map(function(d2){return d2*DPI*0.3;}));c.beginPath();c.moveTo(sx-4*DPI,mid);c.lineTo(sx+4*DPI,mid);c.stroke();c.setLineDash([]);}
      else if(row.sym==='ctray'){c.beginPath();c.moveTo(sx-4*DPI,mid-0.4*DPI);c.lineTo(sx+4*DPI,mid-0.4*DPI);c.stroke();c.beginPath();c.moveTo(sx-4*DPI,mid+0.4*DPI);c.lineTo(sx+4*DPI,mid+0.4*DPI);c.stroke();c.setLineDash([1.5*DPI,1.5*DPI]);c.beginPath();c.moveTo(sx-4*DPI,mid);c.lineTo(sx+4*DPI,mid);c.stroke();c.setLineDash([]);}
      else if(row.sym==='rw'){c.fillRect(sx-3*DPI,mid-0.3*DPI,6*DPI,0.6*DPI);}
      else if(row.sym==='trunk'){c.strokeRect(sx-3*DPI,mid-0.5*DPI,6*DPI,DPI);}
      else if(row.sym==='rect'){c.strokeRect(sx-1.5*DPI,mid-DPI,3*DPI,2*DPI);}
      else if(row.sym==='square'){c.fillRect(sx-0.7*DPI,mid-0.7*DPI,1.4*DPI,1.4*DPI);}
      else if(row.sym==='circle'){c.beginPath();c.arc(sx,mid,0.8*DPI,0,Math.PI*2);c.stroke();}
      else if(row.sym==='diamond'){c.beginPath();c.moveTo(sx,mid-DPI);c.lineTo(sx+DPI,mid);c.lineTo(sx,mid+DPI);c.lineTo(sx-DPI,mid);c.closePath();c.stroke();}
      // Code
      c.textAlign='left';c.textBaseline='middle';
      c.font='bold '+Math.round(2*DPI)+'px "JetBrains Mono",Consolas,monospace';
      c.fillStyle='#0D47A1';c.fillText(row.code||'',cx2+symW3+DPI,mid);
      // Name
      c.font=Math.round(1.8*DPI)+'px "JetBrains Mono",Consolas,monospace';
      c.fillStyle='#212121';
      var nm2=row.name||'';if(c.measureText(nm2).width>nameW3-2*DPI){while(nm2.length>4&&c.measureText(nm2+'..').width>nameW3-2*DPI)nm2=nm2.slice(0,-1);nm2+='..';}
      c.fillText(nm2,cx2+symW3+codeW3+DPI,mid);
      // QTY
      var qv2=qty[row.qtyKey]||0;
      c.textAlign='right';c.font='bold '+Math.round(2*DPI)+'px "JetBrains Mono",Consolas,monospace';
      c.fillStyle=qv2>0?'#1B5E20':'#BDBDBD';
      c.fillText(qv2>0?String(qv2):'-',cx2+colW-1.5*DPI,mid);
      // Separator
      c.strokeStyle='#E0E0E0';c.lineWidth=0.3;c.beginPath();c.moveTo(cx2,y+rH);c.lineTo(cx2+colW,y+rH);c.stroke();
      y+=rH;
    });
    y+=gS;
  });
}
for(var ci3=0;ci3<3;ci3++){
  var cX3=mg+ci3*(colW+colGap);
  c.strokeStyle='#90A4AE';c.lineWidth=0.5;c.strokeRect(cX3,cTop,colW,cH);
  pdfCol(pCols[ci3],cX3,cTop);
}

// Export as PNG
cv.toBlob(function(blob){
  var url2=URL.createObjectURL(blob);
  var a2=document.createElement('a');a2.href=url2;
  a2.download='MEP_Legend_A3_'+(LEGEND_PROJECT.revNo||'R0')+'_'+new Date().toISOString().slice(0,10)+'.png';
  a2.style.display='none';document.body.appendChild(a2);a2.click();
  setTimeout(function(){document.body.removeChild(a2);URL.revokeObjectURL(url2);},1000);
},'image/png',1.0);
var totI2=allSec.reduce(function(ac,s2){return ac+s2.rows.length;},0);
document.getElementById('cMode').textContent='\u2623 PDF/PNG Exported: A3 Landscape '+pW+'×'+pH+'px, '+totI2+' items | Print-ready @ 3px/mm';
}catch(e){alert('PDF Export Error: '+e.message);console.error(e);}
}

// ARCHITECTURE MODULE — Complete Building Elements Drawing System
// NBC 2016 / IS 1905 / IS 4351 / IS 1361 / IS 875 / IS 14900 / IS 2095
// ═══════════════════════════════════════════════════════════════════════
var ARCH_WALLS=[],ARCH_DOORS=[],ARCH_WINDOWS=[],ARCH_FLOORS=[],ARCH_CEILINGS=[],ARCH_ROOFS=[],ARCH_FALSECEILS=[],ARCH_OPENINGS=[],ARCH_PAINT_AREAS=[],ARCH_SURFACES=[];
var archSurfaceCounter=1;
var archWallCounter=1,archDoorCounter=1,archWinCounter=1,archFloorCounter=1,archCeilCounter=1,archRoofCounter=1,archFCCounter=1;
var archDrawMode=null,archDrawPts=[],archCurrentProps={};
var archDrawShape='line',archShapePts=[];
var ARCH_FLOOR_HT={floorToFloor:3600,slabThk:150,floorFinish:50,ceilingThk:12,clearHeight:3000,levels:[{name:'Ground Floor',ffl:0},{name:'First Floor',ffl:3600}]};

// ═══ COMPREHENSIVE DATABASES ═══
var ARCH_WALL_DB={
// External Walls
EXT_BRICK_230:{name:'Brick Wall 230mm',cat:'External',thk:230,mat:'Clay Brick',uVal:2.42,fire:'2 Hr',density:1920,color:'#A0522D',code:'IS 1077 / IS 1905',hatch:'brick'},
EXT_BRICK_345:{name:'Brick Wall 345mm',cat:'External',thk:345,mat:'Clay Brick 1.5B',uVal:1.78,fire:'4 Hr',density:1920,color:'#8B4513',code:'IS 1077 / IS 1905',hatch:'brick'},
EXT_AAC_200:{name:'AAC Block 200mm',cat:'External',thk:200,mat:'AAC Block',uVal:0.76,fire:'4 Hr',density:650,color:'#D2B48C',code:'IS 2185 Part 3',hatch:'block'},
EXT_AAC_150:{name:'AAC Block 150mm',cat:'External',thk:150,mat:'AAC Block',uVal:1.02,fire:'3 Hr',density:650,color:'#DEB887',code:'IS 2185 Part 3',hatch:'block'},
EXT_FLY_200:{name:'Fly Ash Block 200mm',cat:'External',thk:200,mat:'Fly Ash Brick',uVal:1.87,fire:'3 Hr',density:1400,color:'#BC8F8F',code:'IS 12894',hatch:'block'},
EXT_CONC_200:{name:'RCC Wall 200mm',cat:'External',thk:200,mat:'M25 RCC',uVal:3.33,fire:'2 Hr',density:2500,color:'#808080',code:'IS 456',hatch:'conc'},
EXT_CONC_150:{name:'RCC Wall 150mm',cat:'External',thk:150,mat:'M25 RCC',uVal:4.44,fire:'1.5 Hr',density:2500,color:'#909090',code:'IS 456',hatch:'conc'},
EXT_STONE_450:{name:'Stone Wall 450mm',cat:'External',thk:450,mat:'Granite/Sandstone',uVal:2.0,fire:'4 Hr',density:2600,color:'#696969',code:'IS 1597',hatch:'stone'},
EXT_CFS_150:{name:'CFS Wall 150mm',cat:'External',thk:150,mat:'Cold-Formed Steel',uVal:0.45,fire:'2 Hr',density:45,color:'#B0C4DE',code:'IS 801/AISI S100',hatch:'steel'},
// Internal Walls
INT_BRICK_115:{name:'Brick Wall 115mm',cat:'Internal',thk:115,mat:'Clay Brick Half',uVal:3.1,fire:'1 Hr',density:1920,color:'#CD853F',code:'IS 1077 / IS 1905',hatch:'brick'},
INT_AAC_100:{name:'AAC Block 100mm',cat:'Internal',thk:100,mat:'AAC Block',uVal:1.5,fire:'2 Hr',density:650,color:'#F5DEB3',code:'IS 2185 Part 3',hatch:'block'},
INT_CONC_100:{name:'Concrete Block 100mm',cat:'Internal',thk:100,mat:'Concrete Block',uVal:2.8,fire:'1.5 Hr',density:1800,color:'#A9A9A9',code:'IS 2185 Part 1',hatch:'block'}
};

var ARCH_PARTITION_DB={
// ─── GYPSUM DRY PARTITIONS ───
GP_75:{name:'Gypsum 75mm (Single)',cat:'Gypsum',thk:75,mat:'12.5mm GP + 50mm Stud + 12.5mm GP',uVal:0.55,fire:'1 Hr',sri:35,color:'#FFFAF0',code:'IS 2095 / ASTM C1396',hatch:'gypsum'},
GP_100:{name:'Gypsum 100mm (Single)',cat:'Gypsum',thk:100,mat:'12.5mm GP + 75mm Stud + 12.5mm GP',uVal:0.42,fire:'1.5 Hr',sri:40,color:'#FFF8DC',code:'IS 2095',hatch:'gypsum'},
GP_125:{name:'Gypsum 125mm (Double)',cat:'Gypsum',thk:125,mat:'2×12.5mm GP + 75mm Stud + 12.5mm GP',uVal:0.38,fire:'2 Hr',sri:48,color:'#FAEBD7',code:'IS 2095',hatch:'gypsum_double'},
GP_150:{name:'Gypsum 150mm (Double)',cat:'Gypsum',thk:150,mat:'2×12.5mm GP + 100mm Stud + 2×12.5mm GP',uVal:0.32,fire:'2 Hr',sri:52,color:'#FFE4C4',code:'IS 2095',hatch:'gypsum_double'},
GP_MOIST:{name:'MR Gypsum 100mm',cat:'Gypsum',thk:100,mat:'12.5mm MR-GP + 75mm GI Stud + 12.5mm MR-GP',uVal:0.42,fire:'1 Hr',sri:38,color:'#E0FFFF',code:'IS 2095',hatch:'gypsum'},
GP_FIRE:{name:'Fire Rated Gypsum 100mm',cat:'Gypsum',thk:100,mat:'15mm FR-GP + 75mm GI Stud + 15mm FR-GP',uVal:0.40,fire:'2 Hr',sri:42,color:'#FFDAB9',code:'IS 2095 / BS 476',hatch:'gypsum_fire'},
GP_SHAFT:{name:'Shaft Wall 75mm',cat:'Gypsum',thk:75,mat:'25mm Shaft Liner + 50mm CH Stud + 12.5mm GP',uVal:0.50,fire:'2 Hr',sri:45,color:'#FFF0E0',code:'IS 2095 / UL',hatch:'gypsum'},
GP_ACOUSTIC:{name:'Acoustic Gypsum 150mm',cat:'Gypsum',thk:150,mat:'12.5mm GP + 50mm RW + 100mm Stud + 12.5mm GP',uVal:0.28,fire:'2 Hr',sri:55,color:'#FFE8D6',code:'IS 2095 / ASTM E90',hatch:'gypsum_insul'},
// ─── ALUMINIUM GLASS PARTITIONS — Office Fitout ───
ALU_GLASS_50:{name:'Aluminium Glass 50mm',cat:'Aluminium Glass',thk:50,mat:'Alum Frame 50mm + 10mm Tempered Glass',uVal:5.2,fire:'0.25 Hr',sri:30,color:'rgba(176,196,222,0.35)',code:'IS 14900 / EN 12150',hatch:'alu_glass'},
ALU_GLASS_80:{name:'Aluminium Glass 80mm',cat:'Aluminium Glass',thk:80,mat:'Alum Frame 80mm + 12mm DGU Glass',uVal:2.9,fire:'0.5 Hr',sri:38,color:'rgba(176,196,222,0.4)',code:'IS 14900 / EN 12150',hatch:'alu_glass'},
ALU_GLASS_100:{name:'Aluminium Glass 100mm',cat:'Aluminium Glass',thk:100,mat:'Alum Frame 100mm + 6+12A+6 DGU',uVal:2.8,fire:'0.5 Hr',sri:42,color:'rgba(176,196,222,0.45)',code:'IS 14900',hatch:'alu_glass'},
ALU_GLASS_INSUL_50:{name:'Alu Glass+Insul 50mm',cat:'Aluminium Glass',thk:50,mat:'Alum Frame + 10mm Glass + 25mm Rockwool',uVal:1.8,fire:'0.5 Hr',sri:40,color:'rgba(176,196,222,0.35)',code:'IS 14900',hatch:'alu_glass_insul'},
ALU_GLASS_INSUL_80:{name:'Alu Glass+Insul 80mm',cat:'Aluminium Glass',thk:80,mat:'Alum Frame + Glass + 40mm MW Insul',uVal:1.1,fire:'1 Hr',sri:45,color:'rgba(176,196,222,0.4)',code:'IS 14900',hatch:'alu_glass_insul'},
ALU_OPAQUE_50:{name:'Alu Opaque Panel 50mm',cat:'Aluminium Panel',thk:50,mat:'Alum Frame + 9mm MDF + 25mm MW + 9mm MDF',uVal:0.65,fire:'0.5 Hr',sri:38,color:'#C8D6E0',code:'Proprietary',hatch:'alu_panel'},
ALU_COMBO_100:{name:'Alu Combo Glass+Panel',cat:'Aluminium Glass',thk:100,mat:'Alum 100mm + Lower MDF Panel + Upper 10mm Glass',uVal:2.0,fire:'0.5 Hr',sri:36,color:'rgba(176,196,222,0.3)',code:'IS 14900',hatch:'alu_glass'},
// ─── PLAIN GLASS PARTITIONS ───
GLASS_10:{name:'Glass Partition 10mm',cat:'Glass',thk:10,mat:'10mm Toughened Glass',uVal:5.7,fire:'0.25 Hr',sri:28,color:'rgba(135,206,250,0.3)',code:'IS 2553',hatch:'glass'},
GLASS_12:{name:'Glass Partition 12mm',cat:'Glass',thk:12,mat:'12mm Toughened Glass',uVal:5.5,fire:'0.25 Hr',sri:30,color:'rgba(135,206,250,0.35)',code:'IS 2553',hatch:'glass'},
GLASS_DGU:{name:'Glass DGU 24mm',cat:'Glass',thk:24,mat:'6+12A+6 DGU',uVal:2.8,fire:'0.25 Hr',sri:35,color:'rgba(70,130,180,0.3)',code:'IS 14900',hatch:'glass'},
GLASS_LAM:{name:'Laminated Glass 12.76mm',cat:'Glass',thk:13,mat:'6+0.76PVB+6 Laminated',uVal:5.4,fire:'0.5 Hr',sri:34,color:'rgba(100,149,237,0.3)',code:'IS 2553 / EN 14449',hatch:'glass'},
GLASS_FROSTED:{name:'Frosted Glass 10mm',cat:'Glass',thk:10,mat:'10mm Frosted/Acid Etched',uVal:5.7,fire:'0.25 Hr',sri:28,color:'rgba(200,200,220,0.4)',code:'IS 2553',hatch:'glass'},
// ─── MODULAR / DEMOUNTABLE ───
DEMOUNT_80:{name:'Demountable 80mm',cat:'Modular',thk:80,mat:'Steel Frame + MDF/Fabric Panel',uVal:1.2,fire:'0.5 Hr',sri:32,color:'#DCDCDC',code:'Proprietary',hatch:'modular'},
DEMOUNT_100:{name:'Demountable 100mm',cat:'Modular',thk:100,mat:'Steel Frame + Glass/MDF Panel',uVal:1.0,fire:'1 Hr',sri:38,color:'#D3D3D3',code:'Proprietary',hatch:'modular'},
DEMOUNT_ACOUSTIC:{name:'Acoustic Demountable 100mm',cat:'Modular',thk:100,mat:'Steel Frame + 50mm RW + MDF Both Sides',uVal:0.45,fire:'1 Hr',sri:48,color:'#C0C0C0',code:'Proprietary / ASTM E90',hatch:'modular_insul'},
OPERABLE:{name:'Operable Wall 100mm',cat:'Modular',thk:100,mat:'Top-hung MDF/Steel Acoustic Panels',uVal:0.80,fire:'0.5 Hr',sri:50,color:'#B8B8B8',code:'Proprietary',hatch:'modular'},
// ─── CEMENT BOARD ───
CB_75:{name:'Cement Board 75mm',cat:'Cement Board',thk:75,mat:'6mm CB + 50mm Stud + 6mm CB',uVal:0.65,fire:'1 Hr',sri:32,color:'#D2D2C8',code:'IS 14862 / ASTM C1288',hatch:'cb'},
CB_100:{name:'Cement Board 100mm',cat:'Cement Board',thk:100,mat:'8mm CB + 75mm Stud + 8mm CB',uVal:0.52,fire:'1.5 Hr',sri:38,color:'#C8C8BE',code:'IS 14862',hatch:'cb'},
CB_WET:{name:'Cement Board WetArea 75mm',cat:'Cement Board',thk:75,mat:'8mm CB + 50mm Stud + 8mm CB + WP Membrane',uVal:0.60,fire:'1 Hr',sri:34,color:'#B0C8C8',code:'IS 14862',hatch:'cb'},
// ─── MASONRY INTERNAL ───
BRICK_115:{name:'Brick 115mm (Half)',cat:'Masonry',thk:115,mat:'Clay Brick Half Thick',uVal:3.1,fire:'1 Hr',sri:40,color:'#CD853F',code:'IS 1077 / IS 1905',hatch:'brick'},
AAC_100:{name:'AAC Block 100mm',cat:'Masonry',thk:100,mat:'AAC Block',uVal:1.5,fire:'2 Hr',sri:35,color:'#F5DEB3',code:'IS 2185 Part 3',hatch:'block'},
AAC_150:{name:'AAC Block 150mm',cat:'Masonry',thk:150,mat:'AAC Block',uVal:1.02,fire:'3 Hr',sri:42,color:'#DEB887',code:'IS 2185 Part 3',hatch:'block'},
CONC_100:{name:'Concrete Block 100mm',cat:'Masonry',thk:100,mat:'Concrete Block',uVal:2.8,fire:'1.5 Hr',sri:38,color:'#A9A9A9',code:'IS 2185 Part 1',hatch:'block'},
FLY_100:{name:'Fly Ash Block 100mm',cat:'Masonry',thk:100,mat:'Fly Ash Brick',uVal:2.3,fire:'1.5 Hr',sri:36,color:'#C8B8A8',code:'IS 12894',hatch:'block'},
// ─── TOILET / WET AREA ───
TOILET_GP:{name:'Toilet Partition GP 100mm',cat:'Wet Area',thk:100,mat:'12.5mm MR-GP + 75mm GI Stud + 12.5mm MR-GP + WP',uVal:0.42,fire:'1 Hr',sri:35,color:'#E0F0F0',code:'IS 2095',hatch:'gypsum'},
TOILET_CB:{name:'Toilet CB+Tile 100mm',cat:'Wet Area',thk:100,mat:'8mm CB + 75mm Stud + 8mm CB + Tile',uVal:0.55,fire:'1 Hr',sri:38,color:'#B0D0D0',code:'IS 14862',hatch:'cb'},
CUBICLE_25:{name:'Toilet Cubicle 25mm',cat:'Wet Area',thk:25,mat:'12mm Compact Laminate Panel',uVal:4.0,fire:'0 Hr',sri:20,color:'#D8E8E8',code:'Proprietary',hatch:'panel'},
URINAL_SCR:{name:'Urinal Screen 12mm',cat:'Wet Area',thk:12,mat:'12mm Tempered Glass/Compact HPL',uVal:5.5,fire:'0 Hr',sri:15,color:'rgba(135,206,250,0.35)',code:'Proprietary',hatch:'glass'},
// ─── OFFICE FITOUT — Aluminium Insulated Partitions ───
ALU_INS_50:{name:'Alu+Insul 50mm',cat:'Alu Insulated',thk:50,mat:'Alum Frame + 9mm GP + 25mm MW + 9mm GP',uVal:0.70,fire:'0.5 Hr',sri:40,color:'#B8C8D8',code:'IS 14900 / Proprietary',hatch:'alu_insul'},
ALU_INS_75:{name:'Alu+Insul 75mm',cat:'Alu Insulated',thk:75,mat:'Alum Frame + 12mm GP + 50mm MW + 12mm GP',uVal:0.45,fire:'1 Hr',sri:45,color:'#A8B8C8',code:'IS 14900',hatch:'alu_insul'},
ALU_INS_100:{name:'Alu+Insul 100mm',cat:'Alu Insulated',thk:100,mat:'Alum Frame + 12mm GP + 75mm MW + 12mm GP',uVal:0.35,fire:'1.5 Hr',sri:50,color:'#98A8B8',code:'IS 14900',hatch:'alu_insul'},
ALU_INS_FIRE:{name:'Alu+FR Insul 100mm',cat:'Alu Insulated',thk:100,mat:'Alum Frame + 15mm FR-GP + 75mm RW + 15mm FR-GP',uVal:0.30,fire:'2 Hr',sri:52,color:'#C0A8A8',code:'IS 14900 / BS 476',hatch:'alu_insul_fire'},
ALU_HALF_GL:{name:'Alu Half Glass+Panel 80mm',cat:'Alu Insulated',thk:80,mat:'Lower: Alum+GP+25mm MW | Upper: 10mm Glass',uVal:1.5,fire:'0.5 Hr',sri:35,color:'rgba(176,196,222,0.35)',code:'IS 14900',hatch:'alu_half'},
ALU_BLINDS:{name:'Alu+Integral Blinds 80mm',cat:'Alu Insulated',thk:80,mat:'Alum Frame + DGU with Internal Blinds',uVal:2.0,fire:'0.5 Hr',sri:38,color:'rgba(180,200,220,0.4)',code:'IS 14900 / EN 12150',hatch:'alu_glass'},
// ─── HIGH PERFORMANCE / ACOUSTIC ───
HP_ACOUSTIC_120:{name:'HP Acoustic 120mm',cat:'Acoustic',thk:120,mat:'2×15mm GP + 75mm RW + Resilient Channel + 15mm GP',uVal:0.28,fire:'2 Hr',sri:58,color:'#E8D8C8',code:'IS 2095 / ASTM E90',hatch:'gypsum_insul'},
HP_ACOUSTIC_150:{name:'HP Acoustic 150mm',cat:'Acoustic',thk:150,mat:'2×15mm GP + 100mm RW + Resilient Ch + 2×15mm GP',uVal:0.22,fire:'2 Hr',sri:62,color:'#D8C8B8',code:'IS 2095 / ASTM E90',hatch:'gypsum_insul'},
HP_STAGGER:{name:'Staggered Stud 200mm',cat:'Acoustic',thk:200,mat:'12mm GP + 50mm RW + 150mm Stagger Stud + 12mm GP',uVal:0.25,fire:'1.5 Hr',sri:56,color:'#D0C0B0',code:'IS 2095',hatch:'gypsum_insul'},
HP_DOUBLE:{name:'Double Stud 250mm',cat:'Acoustic',thk:250,mat:'2×12mm GP + 100mm RW + 2×75mm Stud + 2×12mm GP',uVal:0.18,fire:'2 Hr',sri:65,color:'#C8B8A8',code:'IS 2095 / ASTM E90',hatch:'gypsum_insul'},
// ─── SERVER / CLEAN ROOM ───
CLEAN_50:{name:'Clean Room Panel 50mm',cat:'Special',thk:50,mat:'0.5mm SS/GI + 50mm PUF + 0.5mm SS/GI',uVal:0.40,fire:'1 Hr',sri:42,color:'#E0E8F0',code:'ISO 14644 / Proprietary',hatch:'alu_panel'},
CLEAN_75:{name:'Clean Room Panel 75mm',cat:'Special',thk:75,mat:'0.5mm SS + 75mm PUF/PIR + 0.5mm SS',uVal:0.28,fire:'1.5 Hr',sri:48,color:'#D8E0E8',code:'ISO 14644',hatch:'alu_panel'},
SERVER_100:{name:'Server Room 100mm',cat:'Special',thk:100,mat:'Alum Frame + 15mm FR-GP + 50mm RW + EMI Foil + 15mm GP',uVal:0.30,fire:'2 Hr',sri:55,color:'#A0B0C0',code:'Proprietary / EMC',hatch:'alu_insul_fire'},
// ─── FRAMELESS GLASS PARTITIONS ───
GLASS_FRAMELESS_10:{name:'Frameless Glass 10mm',cat:'Frameless Glass',thk:10,mat:'10mm Toughened Clear + SS Patch Fittings',uVal:5.7,fire:'0 Hr',sri:26,color:'rgba(200,230,255,0.25)',code:'IS 2553 / EN 12150',hatch:'glass'},
GLASS_FRAMELESS_12:{name:'Frameless Glass 12mm',cat:'Frameless Glass',thk:12,mat:'12mm Toughened Clear + SS Patch Fittings',uVal:5.5,fire:'0 Hr',sri:28,color:'rgba(200,230,255,0.3)',code:'IS 2553 / EN 12150',hatch:'glass'},
GLASS_FRAMELESS_15:{name:'Frameless Glass 15mm',cat:'Frameless Glass',thk:15,mat:'15mm Toughened Clear + SS Spider Fittings',uVal:5.3,fire:'0 Hr',sri:30,color:'rgba(200,230,255,0.35)',code:'IS 2553',hatch:'glass'},
// ─── SMART / SPECIALTY GLASS ───
GLASS_SWITCHABLE:{name:'Switchable Smart Glass 12mm',cat:'Smart Glass',thk:12,mat:'12mm PDLC Switchable Privacy Glass',uVal:5.5,fire:'0 Hr',sri:28,color:'rgba(180,200,220,0.4)',code:'Proprietary / EN 12150',hatch:'glass'},
GLASS_BACK_PAINT:{name:'Back-Painted Glass 10mm',cat:'Decorative Glass',thk:10,mat:'10mm Toughened + Ceramic Back-Paint',uVal:5.7,fire:'0 Hr',sri:26,color:'rgba(150,180,210,0.4)',code:'IS 2553',hatch:'glass'},
GLASS_ETCHED:{name:'Etched/Printed Glass 10mm',cat:'Decorative Glass',thk:10,mat:'10mm Toughened + Sandblast/Digital Print',uVal:5.7,fire:'0 Hr',sri:26,color:'rgba(210,210,230,0.4)',code:'IS 2553',hatch:'glass'},
GLASS_FLUTED:{name:'Fluted/Reeded Glass 10mm',cat:'Decorative Glass',thk:10,mat:'10mm Toughened Fluted/Reeded Glass',uVal:5.7,fire:'0 Hr',sri:27,color:'rgba(220,220,240,0.35)',code:'IS 2553',hatch:'glass'},
GLASS_TINTED:{name:'Tinted Glass 10mm (Bronze/Grey)',cat:'Decorative Glass',thk:10,mat:'10mm Toughened Bronze/Grey/Green Tint',uVal:5.5,fire:'0 Hr',sri:26,color:'rgba(120,120,140,0.3)',code:'IS 2553',hatch:'glass'},
GLASS_LOW_IRON:{name:'Low-Iron Ultra Clear 10mm',cat:'Glass',thk:10,mat:'10mm Low-Iron Extra Clear Toughened',uVal:5.7,fire:'0 Hr',sri:26,color:'rgba(230,245,255,0.2)',code:'IS 2553',hatch:'glass'},
// ─── FIRE-RATED GLASS ───
GLASS_FIRE_30:{name:'Fire-Rated Glass 30min',cat:'Fire Glass',thk:15,mat:'15mm Borosilicate Fire-Rated Glass',uVal:5.2,fire:'0.5 Hr',sri:32,color:'rgba(255,200,200,0.25)',code:'EN 1634 / BS 476',hatch:'glass_fire'},
GLASS_FIRE_60:{name:'Fire-Rated Glass 60min',cat:'Fire Glass',thk:21,mat:'21mm Multi-Layer Intumescent Glass',uVal:3.8,fire:'1 Hr',sri:36,color:'rgba(255,180,180,0.3)',code:'EN 1634 / BS 476',hatch:'glass_fire'},
GLASS_FIRE_90:{name:'Fire-Rated Glass 90min',cat:'Fire Glass',thk:27,mat:'27mm Multi-Layer Intumescent + FR Frame',uVal:3.2,fire:'1.5 Hr',sri:40,color:'rgba(255,160,160,0.3)',code:'EN 1634 / BS 476',hatch:'glass_fire'},
// ─── DOUBLE SKIN / CHANNEL / BLOCK ───
GLASS_DBL_SKIN:{name:'Double Skin Glass 100mm',cat:'Glass',thk:100,mat:'10mm Glass + 80mm Air Gap + 10mm Glass',uVal:2.5,fire:'0 Hr',sri:40,color:'rgba(100,160,220,0.3)',code:'IS 14900',hatch:'glass'},
GLASS_CHANNEL:{name:'U-Channel Glass 60mm',cat:'Specialty Glass',thk:60,mat:'U-Profile Cast Glass Channel',uVal:3.5,fire:'0.5 Hr',sri:35,color:'rgba(180,210,240,0.35)',code:'EN 572 / Proprietary',hatch:'glass'},
GLASS_BLOCK:{name:'Glass Block Wall 80mm',cat:'Specialty Glass',thk:80,mat:'190x190x80mm Glass Blocks + Mortar',uVal:3.0,fire:'0.5 Hr',sri:38,color:'rgba(170,200,230,0.4)',code:'Proprietary / EN 1051',hatch:'glass_block'},
// ─── SLIDING / FOLDING GLASS ───
GLASS_SLD_FRAMED:{name:'Sliding Glass (Framed) 50mm',cat:'Sliding Glass',thk:50,mat:'Alum Frame + 10mm Toughened + Track',uVal:5.2,fire:'0 Hr',sri:28,color:'rgba(160,190,220,0.3)',code:'IS 14900',hatch:'alu_glass'},
GLASS_SLD_FRAMELESS:{name:'Sliding Glass (Frameless) 12mm',cat:'Sliding Glass',thk:12,mat:'12mm Toughened + SS Track + Soft Close',uVal:5.5,fire:'0 Hr',sri:25,color:'rgba(200,225,250,0.25)',code:'IS 2553',hatch:'glass'},
GLASS_FOLD:{name:'Folding Glass Panel (Bi-fold)',cat:'Sliding Glass',thk:12,mat:'12mm Toughened Multi-Panel Bi-fold + Track',uVal:5.5,fire:'0 Hr',sri:22,color:'rgba(190,215,240,0.25)',code:'Proprietary',hatch:'glass'}
};

var ARCH_GLAZING_DB={
SG_6_CLR:{name:'6mm Clear Single',cat:'Single',thk:6,mat:'Clear Float Glass',uVal:5.7,shgc:0.82,vlt:0.88,color:'rgba(173,216,230,0.25)',code:'IS 2553 / IS 14900'},
SG_8_CLR:{name:'8mm Clear Single',cat:'Single',thk:8,mat:'Clear Float Glass',uVal:5.5,shgc:0.80,vlt:0.86,color:'rgba(173,216,230,0.3)',code:'IS 2553'},
SG_6_TNT:{name:'6mm Tinted Single',cat:'Single',thk:6,mat:'Green/Bronze Tinted',uVal:5.7,shgc:0.60,vlt:0.50,color:'rgba(107,142,35,0.3)',code:'IS 2553'},
SG_6_REF:{name:'6mm Reflective Single',cat:'Single',thk:6,mat:'Reflective Coated',uVal:5.5,shgc:0.35,vlt:0.20,color:'rgba(192,192,192,0.4)',code:'IS 14900'},
DG_6_12_6:{name:'DGU 6+12A+6 Clear',cat:'Double',thk:24,mat:'6mm+12mm Air+6mm Clear',uVal:2.8,shgc:0.72,vlt:0.80,color:'rgba(135,206,250,0.3)',code:'IS 14900 / EN 673'},
DG_6_12_6_LE:{name:'DGU 6+12A+6 Low-E',cat:'Double',thk:24,mat:'6mm+12mm Air+6mm Low-E',uVal:1.6,shgc:0.42,vlt:0.72,color:'rgba(70,130,180,0.35)',code:'IS 14900 / EN 673'},
DG_6_16_6_LE:{name:'DGU 6+16Ar+6 Low-E',cat:'Double',thk:28,mat:'6mm+16mm Argon+6mm Low-E',uVal:1.1,shgc:0.38,vlt:0.70,color:'rgba(70,130,180,0.4)',code:'IS 14900'},
TG_6_12_6_12_6:{name:'Triple Glazing',cat:'Triple',thk:42,mat:'6+12Ar+6+12Ar+6 Low-E',uVal:0.7,shgc:0.30,vlt:0.62,color:'rgba(65,105,225,0.35)',code:'EN 673'},
CW_STR:{name:'Structural Curtain Wall',cat:'CurtainWall',thk:24,mat:'Alum Frame + DGU',uVal:2.0,shgc:0.40,vlt:0.65,color:'rgba(100,149,237,0.3)',code:'IS 14900'},
CW_SSG:{name:'SSG Curtain Wall',cat:'CurtainWall',thk:28,mat:'Structural Silicone Glazing',uVal:1.8,shgc:0.35,vlt:0.60,color:'rgba(100,149,237,0.35)',code:'IS 14900'}
};

var ARCH_DOOR_DB={
FL_WD_900:{name:'Flush Door 900×2100',cat:'Flush',w:900,h:2100,mat:'Hardwood Core/BWR',fire:'0.5 Hr',color:'#8B4513',code:'IS 2202 / IS 4351',swing:90},
FL_WD_1000:{name:'Flush Door 1000×2100',cat:'Flush',w:1000,h:2100,mat:'Hardwood Core/BWR',fire:'0.5 Hr',color:'#8B4513',code:'IS 2202 / IS 4351',swing:90},
FL_WD_1200:{name:'Double Flush 1200×2100',cat:'Flush',w:1200,h:2100,mat:'Hardwood Core/BWR',fire:'0.5 Hr',color:'#A0522D',code:'IS 2202',swing:90,leaves:2},
PNL_WD_900:{name:'Panel Door 900×2100',cat:'Panel',w:900,h:2100,mat:'Teak/Sal 4-Panel',fire:'0.5 Hr',color:'#A0522D',code:'IS 1003 / IS 4021',swing:90},
PNL_WD_1200:{name:'Double Panel 1200×2100',cat:'Panel',w:1200,h:2100,mat:'Teak/Sal 6-Panel',fire:'0.5 Hr',color:'#A0522D',code:'IS 1003',swing:90,leaves:2},
FR_30_900:{name:'Fire Door 30min 900×2100',cat:'Fire Rated',w:900,h:2100,mat:'Steel/Mineral Core',fire:'0.5 Hr',color:'#B22222',code:'IS 3614 / BS 476',swing:90},
FR_30_1000:{name:'Fire Door 30min 1000×2100',cat:'Fire Rated',w:1000,h:2100,mat:'Steel/Mineral Core',fire:'0.5 Hr',color:'#B22222',code:'IS 3614 / BS 476',swing:90},
FR_30_1200:{name:'Fire Door 30min 1200×2100 Dbl',cat:'Fire Rated',w:1200,h:2100,mat:'Steel/Mineral Core',fire:'0.5 Hr',color:'#B22222',code:'IS 3614',swing:90,leaves:2},
FR_60_900:{name:'Fire Door 60min 900×2100',cat:'Fire Rated',w:900,h:2100,mat:'Steel/Mineral Core',fire:'1 Hr',color:'#8B0000',code:'IS 3614 / BS 476',swing:90},
FR_60_1000:{name:'Fire Door 60min 1000×2100',cat:'Fire Rated',w:1000,h:2100,mat:'Steel/Mineral Core',fire:'1 Hr',color:'#8B0000',code:'IS 3614',swing:90},
FR_60_1200:{name:'Fire Door 60min 1200×2100 Dbl',cat:'Fire Rated',w:1200,h:2100,mat:'Steel/Mineral Core',fire:'1 Hr',color:'#8B0000',code:'IS 3614',swing:90,leaves:2},
FR_90_900:{name:'Fire Door 90min 900×2100',cat:'Fire Rated',w:900,h:2100,mat:'Steel/Vermiculite Core',fire:'1.5 Hr',color:'#660000',code:'IS 3614 / EN 1634',swing:90},
FR_90_1200:{name:'Fire Door 90min 1200×2100 Dbl',cat:'Fire Rated',w:1200,h:2100,mat:'Steel/Vermiculite Core',fire:'1.5 Hr',color:'#660000',code:'IS 3614',swing:90,leaves:2},
FR_120_900:{name:'Fire Door 120min 900×2100',cat:'Fire Rated',w:900,h:2100,mat:'Steel/Vermiculite Core',fire:'2 Hr',color:'#800000',code:'IS 3614',swing:90},
FR_120_1200:{name:'Fire Door 120min 1200×2100 Dbl',cat:'Fire Rated',w:1200,h:2100,mat:'Steel/Vermiculite Core',fire:'2 Hr',color:'#800000',code:'IS 3614',swing:90,leaves:2},
FR_240_1200:{name:'Fire Door 240min 1200×2100 Dbl',cat:'Fire Rated',w:1200,h:2100,mat:'Steel/Ceramic Core',fire:'4 Hr',color:'#4A0000',code:'IS 3614 / EN 1634',swing:90,leaves:2},
SM_FR_900:{name:'Smoke+Fire Door 900×2100',cat:'Fire Rated',w:900,h:2100,mat:'Steel + Smoke Seal',fire:'1 Hr',color:'#CC0000',code:'IS 3614 / EN 1634-3',swing:90,smoke:true},
SM_FR_1200:{name:'Smoke+Fire Door 1200×2100 Dbl',cat:'Fire Rated',w:1200,h:2100,mat:'Steel + Smoke Seal',fire:'1 Hr',color:'#CC0000',code:'IS 3614',swing:90,leaves:2,smoke:true},
GL_900:{name:'Glass Door 900×2400',cat:'Glass',w:900,h:2400,mat:'12mm Toughened Glass',fire:'0 Hr',color:'rgba(135,206,250,0.4)',code:'IS 2553',swing:90},
GL_1200:{name:'Double Glass 1200×2400',cat:'Glass',w:1200,h:2400,mat:'12mm Toughened Glass',fire:'0 Hr',color:'rgba(135,206,250,0.4)',code:'IS 2553',swing:90,leaves:2},
SLD_AL_1800:{name:'Sliding Door 1800×2400',cat:'Sliding',w:1800,h:2400,mat:'Aluminium+DGU',fire:'0 Hr',color:'rgba(100,149,237,0.3)',code:'IS 14900',swing:0},
SLD_AL_2400:{name:'Sliding Door 2400×2400',cat:'Sliding',w:2400,h:2400,mat:'Aluminium+DGU',fire:'0 Hr',color:'rgba(100,149,237,0.3)',code:'IS 14900',swing:0},
RLR_3000:{name:'Rolling Shutter 3000×3000',cat:'Industrial',w:3000,h:3000,mat:'GI/MS Slats',fire:'2 Hr',color:'#778899',code:'IS 6248',swing:0},
RVL_1200:{name:'Revolving Door 1200ø',cat:'Special',w:1200,h:2400,mat:'Glass+SS Frame',fire:'0 Hr',color:'rgba(135,206,250,0.3)',code:'Proprietary',swing:360},
// ─── PIVOT DOORS ───
PVT_WD_1000:{name:'Pivot Door Wood 1000×2400',cat:'Pivot',w:1000,h:2400,mat:'Solid Hardwood/Veneer',fire:'0 Hr',color:'#8B6914',code:'Proprietary',swing:360},
PVT_GL_1000:{name:'Pivot Door Glass 1000×2400',cat:'Pivot',w:1000,h:2400,mat:'12mm Toughened Glass',fire:'0 Hr',color:'rgba(135,206,250,0.35)',code:'IS 2553',swing:360},
PVT_WD_1200:{name:'Pivot Door Wood 1200×2700',cat:'Pivot',w:1200,h:2700,mat:'Engineered Timber',fire:'0 Hr',color:'#9B7024',code:'Proprietary',swing:360},
// ─── BARN / SLIDING ───
BARN_WD_900:{name:'Barn Door 900×2100',cat:'Barn/Sliding',w:900,h:2100,mat:'Solid Wood/MDF+Top Track',fire:'0 Hr',color:'#A0805A',code:'Proprietary',swing:0},
BARN_WD_1200:{name:'Barn Door Double 1200×2100',cat:'Barn/Sliding',w:1200,h:2100,mat:'Solid Wood/MDF+Top Track',fire:'0 Hr',color:'#A0805A',code:'Proprietary',swing:0,leaves:2},
SLD_GL_FRAME:{name:'Sliding Glass (Framed) 1200×2400',cat:'Sliding',w:1200,h:2400,mat:'Alum Frame + 10mm Glass',fire:'0 Hr',color:'rgba(160,190,220,0.3)',code:'IS 14900',swing:0},
SLD_GL_FLESS:{name:'Sliding Glass (Frameless) 1000×2400',cat:'Sliding',w:1000,h:2400,mat:'12mm Toughened + SS Track',fire:'0 Hr',color:'rgba(200,225,250,0.25)',code:'IS 2553',swing:0},
// ─── POCKET DOORS ───
PKT_WD_900:{name:'Pocket Door Wood 900×2100',cat:'Pocket',w:900,h:2100,mat:'Flush MDF/Timber + Cavity Frame',fire:'0 Hr',color:'#9B8860',code:'Proprietary',swing:0},
PKT_GL_900:{name:'Pocket Door Glass 900×2100',cat:'Pocket',w:900,h:2100,mat:'10mm Toughened + Pocket Frame',fire:'0 Hr',color:'rgba(180,210,240,0.3)',code:'IS 2553',swing:0},
// ─── FOLDING / BI-FOLD ───
FOLD_WD_900:{name:'Bi-Fold Wood 900×2100',cat:'Folding',w:900,h:2100,mat:'Timber Frame + MDF Panel',fire:'0 Hr',color:'#A08060',code:'Proprietary',swing:90},
FOLD_GL_1800:{name:'Bi-Fold Glass 1800×2400',cat:'Folding',w:1800,h:2400,mat:'Alum Frame + 6mm Toughened',fire:'0 Hr',color:'rgba(170,200,230,0.3)',code:'IS 14900',swing:90,leaves:3},
// ─── ACOUSTIC / STUDIO ───
ACO_STC35:{name:'Acoustic Door STC-35 900×2100',cat:'Acoustic',w:900,h:2100,mat:'Solid Core + Seals',fire:'0.5 Hr',color:'#7B6B5A',code:'ASTM E90 / IS 9901',swing:90},
ACO_STC45:{name:'Acoustic Door STC-45 1000×2100',cat:'Acoustic',w:1000,h:2100,mat:'Multi-Layer Steel+Lead+Seals',fire:'1 Hr',color:'#6B5B4A',code:'ASTM E90 / IS 9901',swing:90},
ACO_STC50:{name:'Acoustic Door STC-50 1000×2400',cat:'Acoustic',w:1000,h:2400,mat:'Lead-Lined Steel Core + Triple Seal',fire:'1 Hr',color:'#5B4B3A',code:'ASTM E90',swing:90},
// ─── HOSPITAL / HERMETIC ───
HOSP_STD:{name:'Hospital Door 1200×2100',cat:'Hospital',w:1200,h:2100,mat:'HPL-Faced Flush + Bumper Guard',fire:'0.5 Hr',color:'#6B9B9B',code:'IS 4351',swing:90,leaves:2},
HOSP_AUTO:{name:'Hospital Auto-Sliding 1400×2100',cat:'Hospital',w:1400,h:2100,mat:'Hermetic Auto-Slide Steel+Glass',fire:'0.5 Hr',color:'#5B8B8B',code:'EN 16005',swing:0,leaves:2},
HOSP_LEAD:{name:'X-Ray Lead Lined 900×2100',cat:'Hospital',w:900,h:2100,mat:'Lead-Lined Steel 2mm Pb',fire:'1 Hr',color:'#556677',code:'Proprietary',swing:90},
HERMETIC_SLD:{name:'Hermetic Sliding Door 1500×2100',cat:'Hospital',w:1500,h:2100,mat:'Air-tight Hermetic Seal Steel+Glass',fire:'0.5 Hr',color:'#4B7B7B',code:'EN 16005',swing:0,leaves:2},
// ─── AUTO SLIDING / SENSOR ───
AUTO_SLD_1800:{name:'Auto-Sliding Sensor 1800×2400',cat:'Automatic',w:1800,h:2400,mat:'Alum Frame + 10mm Glass + Sensor',fire:'0 Hr',color:'rgba(130,170,210,0.3)',code:'EN 16005',swing:0,leaves:2},
AUTO_SLD_2400:{name:'Auto-Sliding Sensor 2400×2400',cat:'Automatic',w:2400,h:2400,mat:'Alum Frame + 10mm Glass + Sensor',fire:'0 Hr',color:'rgba(130,170,210,0.3)',code:'EN 16005',swing:0,leaves:2},
AUTO_SWING:{name:'Auto-Swing Door 1000×2100',cat:'Automatic',w:1000,h:2100,mat:'Alum/Wood + Auto Operator',fire:'0.5 Hr',color:'#8B7050',code:'EN 16005',swing:90},
// ─── SECURITY / VAULT ───
SEC_STEEL_900:{name:'Security Steel Door 900×2100',cat:'Security',w:900,h:2100,mat:'16ga MS + Multi-Point Lock',fire:'2 Hr',color:'#555555',code:'IS 4351',swing:90},
SEC_BLAST:{name:'Blast Resistant Door 1000×2100',cat:'Security',w:1000,h:2100,mat:'Hardened Steel + Blast Gaskets',fire:'4 Hr',color:'#444444',code:'Proprietary / GSA',swing:90},
VAULT_900:{name:'Vault Door 900×2100',cat:'Security',w:900,h:2100,mat:'120mm Steel + Combo Lock',fire:'4 Hr',color:'#333333',code:'Proprietary / UL 608',swing:90},
// ─── LOUVERED / UTILITY ───
LOUV_WD_750:{name:'Louvered Door 750×2100',cat:'Utility',w:750,h:2100,mat:'Timber/MDF Louvered',fire:'0 Hr',color:'#AA9070',code:'IS 4351',swing:90},
LOUV_ST_900:{name:'Louvered Door Steel 900×2100',cat:'Utility',w:900,h:2100,mat:'GI/MS Louvered',fire:'0.5 Hr',color:'#888888',code:'IS 4351',swing:90},
FLSH_MET_900:{name:'Metal Flush Door 900×2100',cat:'Metal',w:900,h:2100,mat:'GI/MS Flush Sheet',fire:'1 Hr',color:'#999999',code:'IS 4351',swing:90},
FLSH_MET_1200:{name:'Metal Double Door 1200×2100',cat:'Metal',w:1200,h:2100,mat:'GI/MS Flush Sheet',fire:'1 Hr',color:'#999999',code:'IS 4351',swing:90,leaves:2}
};

var ARCH_WINDOW_DB={
AL_SLD_1200:{name:'Aluminium Sliding 1200×1200',cat:'Sliding',w:1200,h:1200,mat:'Aluminium',frame:'Powder Coated Alum',sill:900,code:'IS 1361 / IS 14900'},
AL_SLD_1500:{name:'Aluminium Sliding 1500×1200',cat:'Sliding',w:1500,h:1200,mat:'Aluminium',frame:'Powder Coated Alum',sill:900,code:'IS 1361'},
AL_SLD_1800:{name:'Aluminium Sliding 1800×1500',cat:'Sliding',w:1800,h:1500,mat:'Aluminium',frame:'Powder Coated Alum',sill:900,code:'IS 1361'},
AL_CSM_900:{name:'Aluminium Casement 900×1200',cat:'Casement',w:900,h:1200,mat:'Aluminium',frame:'Anodised Alum',sill:900,code:'IS 1361'},
AL_CSM_1200:{name:'Aluminium Casement 1200×1500',cat:'Casement',w:1200,h:1500,mat:'Aluminium',frame:'Anodised Alum',sill:900,code:'IS 1361'},
AL_FIX_1200:{name:'Aluminium Fixed 1200×1200',cat:'Fixed',w:1200,h:1200,mat:'Aluminium',frame:'Aluminium Frame',sill:900,code:'IS 1361'},
AL_FIX_2400:{name:'Aluminium Fixed 2400×1500',cat:'Fixed',w:2400,h:1500,mat:'Aluminium',frame:'Aluminium Frame',sill:600,code:'IS 1361'},
AL_AWN_600:{name:'Awning Window 600×600',cat:'Awning',w:600,h:600,mat:'Aluminium',frame:'Powder Coated',sill:1800,code:'IS 1361'},
AL_TT_900:{name:'Tilt & Turn 900×1200',cat:'Tilt-Turn',w:900,h:1200,mat:'Aluminium',frame:'Thermal Break',sill:900,code:'IS 1361 / EN 14351'},
UPVC_SLD_1200:{name:'UPVC Sliding 1200×1200',cat:'Sliding',w:1200,h:1200,mat:'UPVC',frame:'UPVC 60mm',sill:900,code:'IS 14902'},
UPVC_CSM_900:{name:'UPVC Casement 900×1200',cat:'Casement',w:900,h:1200,mat:'UPVC',frame:'UPVC 70mm',sill:900,code:'IS 14902'},
WD_CSM_900:{name:'Wooden Casement 900×1200',cat:'Casement',w:900,h:1200,mat:'Wood',frame:'Teak/Sal',sill:900,code:'IS 1003'},
WD_SLD_1500:{name:'Wooden Sliding 1500×1200',cat:'Sliding',w:1500,h:1200,mat:'Wood',frame:'Teak/Sal',sill:900,code:'IS 1003'},
SKY_600:{name:'Skylight 600×600',cat:'Skylight',w:600,h:600,mat:'Polycarbonate/Glass',frame:'Aluminium',sill:0,code:'IS 14900'}
};

var ARCH_FLOOR_DB={
VIT_10:{name:'Vitrified Tiles 10mm',cat:'Tile',thk:10,mat:'600×600 Vitrified',density:2400,color:'#F5F5DC',code:'IS 13630'},
CER_8:{name:'Ceramic Tiles 8mm',cat:'Tile',thk:8,mat:'300×300 Ceramic',density:2200,color:'#FFEFD5',code:'IS 13006'},
GRANITE_20:{name:'Granite 20mm',cat:'Stone',thk:20,mat:'Polished Granite',density:2650,color:'#696969',code:'IS 1130'},
MARBLE_18:{name:'Marble 18mm',cat:'Stone',thk:18,mat:'Italian/Indian Marble',density:2700,color:'#FFFAFA',code:'IS 1130'},
KOTA_25:{name:'Kota Stone 25mm',cat:'Stone',thk:25,mat:'Kota Stone',density:2500,color:'#D2B48C',code:'IS 1130'},
EPOXY_3:{name:'Epoxy Coating 3mm',cat:'Industrial',thk:3,mat:'Self-Levelling Epoxy',density:1600,color:'#B0C4DE',code:'ASTM D4060'},
PU_5:{name:'PU Screed 5mm',cat:'Industrial',thk:5,mat:'Polyurethane Screed',density:1400,color:'#D2691E',code:'Proprietary'},
VINYL_3:{name:'Vinyl Sheet 3mm',cat:'Resilient',thk:3,mat:'Homogeneous Vinyl',density:1500,color:'#DEB887',code:'IS 3462'},
CARPET_8:{name:'Carpet Tile 8mm',cat:'Soft',thk:8,mat:'Nylon Carpet Tile',density:600,color:'#2F4F4F',code:'IS 7877'},
WOOD_12:{name:'Engineered Wood 12mm',cat:'Wood',thk:12,mat:'Engineered Hardwood',density:750,color:'#DEB887',code:'IS 4021'},
RAISED_150:{name:'Raised Access Floor 150mm',cat:'Access',thk:150,mat:'Steel Pedestal + Tile',density:90,color:'#C0C0C0',code:'Proprietary'},
SCREED_50:{name:'Cement Screed 50mm',cat:'Base',thk:50,mat:'1:4 Cement Screed',density:2000,color:'#808080',code:'IS 2185'}
};

var ARCH_CEILING_DB={
GP_12:{name:'Gypsum Board 12.5mm',cat:'Gypsum',thk:12,mat:'12.5mm Plasterboard',density:800,color:'#FFFFF0',code:'IS 2095'},
GP_15:{name:'Gypsum Board 15mm',cat:'Gypsum',thk:15,mat:'15mm Plasterboard',density:800,color:'#FFFFF0',code:'IS 2095'},
MR_GP_12:{name:'MR Gypsum 12.5mm',cat:'Gypsum',thk:12,mat:'Moisture Resistant GP',density:800,color:'#F0FFF0',code:'IS 2095'},
PLASTER_15:{name:'Cement Plaster 15mm',cat:'Wet',thk:15,mat:'1:4 Cement Plaster',density:2000,color:'#F5F5F5',code:'IS 1661'}
};

var ARCH_ROOF_DB={
RCC_150:{name:'RCC Slab 150mm',cat:'Flat',thk:150,mat:'M25 RCC',slope:0,overhang:0,shape:'flat',color:'#A9A9A9',code:'IS 456'},
RCC_200:{name:'RCC Slab 200mm',cat:'Flat',thk:200,mat:'M25 RCC',slope:0,overhang:0,shape:'flat',color:'#808080',code:'IS 456'},
RCC_SLOPE:{name:'RCC Slab Sloped 150mm',cat:'Flat',thk:150,mat:'M25 RCC + Screed Slope',slope:5,overhang:300,shape:'mono',color:'#909090',code:'IS 456'},
METAL_0_5:{name:'Metal Sheet 0.5mm',cat:'Pitched',thk:0.5,mat:'GI/Colour Coated',slope:15,overhang:600,shape:'gable',color:'#CD5C5C',code:'IS 277'},
METAL_0_63:{name:'Metal Sheet 0.63mm',cat:'Pitched',thk:0.63,mat:'GI Profiled Sheet',slope:10,overhang:500,shape:'gable',color:'#B22222',code:'IS 277'},
METAL_SS:{name:'Standing Seam 0.5mm',cat:'Pitched',thk:0.5,mat:'Pre-painted Steel',slope:5,overhang:450,shape:'gable',color:'#8B0000',code:'IS 277'},
TILE_CLAY:{name:'Clay Tile Roof',cat:'Pitched',thk:15,mat:'Mangalore Tiles',slope:30,overhang:450,shape:'gable',color:'#D2691E',code:'IS 654'},
TILE_CONC:{name:'Concrete Tile Roof',cat:'Pitched',thk:25,mat:'Concrete Tiles',slope:22,overhang:400,shape:'gable',color:'#696969',code:'IS 654'},
HIP_CLAY:{name:'Hip Roof Clay Tile',cat:'Hip',thk:15,mat:'Mangalore Tiles on Timber',slope:30,overhang:450,shape:'hip',color:'#CD853F',code:'IS 654'},
HIP_METAL:{name:'Hip Roof Metal',cat:'Hip',thk:0.5,mat:'Color Coated Steel',slope:15,overhang:500,shape:'hip',color:'#BC8F8F',code:'IS 277'},
GABLE_WOOD:{name:'Gable Roof Timber',cat:'Gable',thk:18,mat:'Timber Truss + Shingle',slope:35,overhang:600,shape:'gable',color:'#DEB887',code:'IS 883'},
MONO_METAL:{name:'Mono-pitch Metal',cat:'Mono-Slope',thk:0.5,mat:'Single slope Metal Sheet',slope:8,overhang:400,shape:'mono',color:'#A52A2A',code:'IS 277'},
BUTTERFLY:{name:'Butterfly Roof',cat:'Special',thk:0.5,mat:'Metal Sheet Inverted V',slope:10,overhang:300,shape:'butterfly',color:'#708090',code:'IS 277'},
SAW_TOOTH:{name:'Saw Tooth (Industrial)',cat:'Industrial',thk:0.5,mat:'Metal Sheet + Glazing',slope:20,overhang:0,shape:'sawtooth',color:'#696969',code:'IS 277'},
BARREL:{name:'Barrel Vault',cat:'Curved',thk:1,mat:'Metal/Polycarbonate Curved',slope:0,overhang:200,shape:'barrel',color:'#778899',code:'Proprietary'},
DOME:{name:'Dome Roof',cat:'Curved',thk:150,mat:'RCC/Metal Frame',slope:0,overhang:0,shape:'dome',color:'#808080',code:'IS 456'},
PC_MULTI:{name:'Polycarbonate Multi',cat:'Skylight',thk:16,mat:'Multiwall Polycarbonate',slope:5,overhang:0,shape:'flat',color:'rgba(135,206,250,0.3)',code:'Proprietary'},
GREEN:{name:'Green Roof',cat:'Green',thk:200,mat:'Vegetation+Drainage+Waterproof',slope:2,overhang:0,shape:'flat',color:'#228B22',code:'NBC 2016'},
GREEN_INT:{name:'Intensive Green Roof',cat:'Green',thk:400,mat:'Deep Soil+Planting+Waterproof',slope:2,overhang:0,shape:'flat',color:'#006400',code:'NBC 2016'},
DECK_50:{name:'Metal Deck 50mm',cat:'Composite',thk:50,mat:'Steel Deck+Concrete',slope:0,overhang:0,shape:'flat',color:'#708090',code:'IS 800'},
INSUL_FLAT:{name:'Insulated Flat Roof',cat:'Flat',thk:200,mat:'RCC+XPS 50mm+WP Membrane',slope:2,overhang:300,shape:'flat',color:'#87CEEB',code:'IS 456 / NBC'}
};

var ARCH_FC_DB={
// ─── GRID CEILING — Standard Sizes ───
GRID_600x600:{name:'Grid 600×600',cat:'Grid',gridW:600,gridH:600,mat:'Mineral Fibre Tile',thk:15,tee:'Exposed T-24',color:'#F8F8FF',code:'NBC / IS 2095',nrc:0.55,reflectance:83},
GRID_600x1200:{name:'Grid 600×1200',cat:'Grid',gridW:600,gridH:1200,mat:'Mineral Fibre Tile',thk:15,tee:'Exposed T-24',color:'#F5F5F5',code:'NBC / IS 2095',nrc:0.55,reflectance:83},
GRID_300x1200:{name:'Grid 300×1200',cat:'Grid',gridW:300,gridH:1200,mat:'Mineral Fibre Tile',thk:15,tee:'Exposed T-24',color:'#F0F0F0',code:'NBC / IS 2095',nrc:0.55,reflectance:83},
GRID_600x300:{name:'Grid 600×300',cat:'Grid',gridW:600,gridH:300,mat:'Mineral Fibre Tile',thk:15,tee:'Exposed T-24',color:'#ECECEC',code:'NBC',nrc:0.50,reflectance:80},
GRID_1200x600:{name:'Grid 1200×600',cat:'Grid',gridW:1200,gridH:600,mat:'Mineral Fibre Tile',thk:15,tee:'Exposed T-24',color:'#F0F0F0',code:'NBC',nrc:0.55,reflectance:83},
GRID_1200x300:{name:'Grid 1200×300',cat:'Grid',gridW:1200,gridH:300,mat:'Mineral Fibre Tile',thk:15,tee:'Exposed T-24',color:'#ECECEC',code:'NBC',nrc:0.50,reflectance:80},
GRID_625x625:{name:'Grid 625×625 (Metric Module)',cat:'Grid',gridW:625,gridH:625,mat:'Mineral Fibre Tile',thk:15,tee:'Exposed T-24',color:'#F8F8FF',code:'NBC / DIN',nrc:0.55,reflectance:83},
// ─── GRID CEILING — Premium ───
GRID_600x600_PERF:{name:'Perforated Grid 600×600',cat:'Grid',gridW:600,gridH:600,mat:'Perforated Mineral Fibre',thk:15,tee:'Exposed T-24',color:'#E8EAF6',code:'NBC / ASTM E1264',nrc:0.70,reflectance:80},
GRID_600x600_CONC:{name:'Concealed Grid 600×600',cat:'Grid',gridW:600,gridH:600,mat:'Mineral Fibre Lay-in',thk:15,tee:'Concealed T-15',color:'#F0F4F8',code:'NBC',nrc:0.55,reflectance:85},
// ─── ARMSTRONG WORLD INDUSTRIES — Mineral Fiber ───
AWI_CORTEGA_600:{name:'AWI Cortega 600×600',cat:'Grid',gridW:600,gridH:600,mat:'Armstrong Cortega — Wet-Formed Mineral Fiber',thk:16,tee:'Exposed T-24 Lay-in',color:'#F8F8FF',code:'ASTM E1264 / Class A',nrc:0.55,cac:33,reflectance:0.83,fire:'Class A',awiBrand:'CORTEGA',awiSeries:'704/769',humidity:'HumiGuard Plus',sizes:'600×600 / 600×1200',edge:'Square Lay-in',texture:'Medium Random Fissured'},
AWI_CORTEGA_1200:{name:'AWI Cortega 600×1200',cat:'Grid',gridW:600,gridH:1200,mat:'Armstrong Cortega — Wet-Formed Mineral Fiber',thk:16,tee:'Exposed T-24 Lay-in',color:'#F8F8FF',code:'ASTM E1264 / Class A',nrc:0.55,cac:35,reflectance:0.83,fire:'Class A',awiBrand:'CORTEGA',awiSeries:'769',humidity:'HumiGuard Plus',sizes:'600×1200',edge:'Square Lay-in',texture:'Medium Random Fissured'},
AWI_FINE_FISS_600:{name:'AWI Fine Fissured 600×600',cat:'Grid',gridW:600,gridH:600,mat:'Armstrong Fine Fissured — Wet-Formed Mineral Fiber',thk:16,tee:'Exposed T-24 / T-15',color:'#F5F5F8',code:'ASTM E1264 / Class A',nrc:0.55,cac:35,reflectance:0.83,fire:'Class A',awiBrand:'FINE FISSURED',awiSeries:'1728/1732',humidity:'HumiGuard Plus',sizes:'600×600 / 600×1200',edge:'Square / Tegular / Microlook',texture:'Non-Directional Fine Fissured'},
AWI_FINE_FISS_1200:{name:'AWI Fine Fissured 600×1200',cat:'Grid',gridW:600,gridH:1200,mat:'Armstrong Fine Fissured — Wet-Formed Mineral Fiber',thk:16,tee:'Exposed T-24',color:'#F5F5F8',code:'ASTM E1264 / Class A',nrc:0.55,cac:35,reflectance:0.83,fire:'Class A',awiBrand:'FINE FISSURED',awiSeries:'1729',humidity:'HumiGuard Plus',sizes:'600×1200',edge:'Square Lay-in',texture:'Non-Directional Fine Fissured'},
AWI_FINE_FISS_HN:{name:'AWI Fine Fissured High-NRC',cat:'Grid',gridW:600,gridH:600,mat:'Armstrong Fine Fissured High-NRC — Mineral Fiber',thk:19,tee:'Exposed T-24',color:'#F0F0F5',code:'ASTM E1264 / Class A',nrc:0.75,cac:35,reflectance:0.83,fire:'Class A',awiBrand:'FINE FISSURED',awiSeries:'1728A',humidity:'HumiGuard Plus',sizes:'600×600 / 600×1200',edge:'Square / Tegular',texture:'Non-Directional Fine Fissured'},
AWI_DUNE_600:{name:'AWI Dune 600×600',cat:'Grid',gridW:600,gridH:600,mat:'Armstrong Dune eVo — Wet-Formed Mineral Fiber',thk:16,tee:'Exposed T-24 / T-15',color:'#FAFAF5',code:'ASTM E1264 / Class A',nrc:0.50,cac:33,reflectance:0.83,fire:'Class A',awiBrand:'DUNE',awiSeries:'2211/2212',humidity:'HumiGuard Plus',sizes:'600×600 / 600×1200',edge:'Square / Tegular / Microlook',texture:'Sand-Textured Micro-Perforated'},
AWI_DUNE_1200:{name:'AWI Dune 600×1200',cat:'Grid',gridW:600,gridH:1200,mat:'Armstrong Dune eVo — Wet-Formed Mineral Fiber',thk:16,tee:'Exposed T-24',color:'#FAFAF5',code:'ASTM E1264 / Class A',nrc:0.50,cac:35,reflectance:0.83,fire:'Class A',awiBrand:'DUNE',awiSeries:'2213',humidity:'HumiGuard Plus',sizes:'600×1200',edge:'Square / Tegular',texture:'Sand-Textured Micro-Perforated'},
AWI_DUNE_TA:{name:'AWI Dune Total Acoustics',cat:'Grid',gridW:600,gridH:600,mat:'Armstrong Dune TA — Mineral Fiber',thk:19,tee:'Exposed T-24',color:'#F0F0F0',code:'ASTM E1264 / Class A',nrc:0.65,cac:35,reflectance:0.83,fire:'Class A',awiBrand:'DUNE',awiSeries:'2774',humidity:'HumiGuard Plus',sizes:'600×600 / 600×1200',edge:'Tegular',texture:'Sand-Textured'},
AWI_ULTIMA_600:{name:'AWI Ultima 600×600',cat:'Grid',gridW:600,gridH:600,mat:'Armstrong Ultima — Wet-Formed Mineral Fiber',thk:19,tee:'Exposed T-24 / T-15',color:'#F8F8FC',code:'ASTM E1264 / Class A',nrc:0.70,cac:35,reflectance:0.90,fire:'Class A / Fire Guard',awiBrand:'ULTIMA',awiSeries:'1910/1913',humidity:'HumiGuard Plus',sizes:'600×600 / 600×1200',edge:'Square / Tegular',texture:'Smooth Fine Texture'},
AWI_ULTIMA_1200:{name:'AWI Ultima 600×1200',cat:'Grid',gridW:600,gridH:1200,mat:'Armstrong Ultima — Wet-Formed Mineral Fiber',thk:19,tee:'Exposed T-24',color:'#F8F8FC',code:'ASTM E1264 / Class A',nrc:0.70,cac:35,reflectance:0.90,fire:'Class A / Fire Guard',awiBrand:'ULTIMA',awiSeries:'1913',humidity:'HumiGuard Plus',sizes:'600×1200',edge:'Square / Tegular',texture:'Smooth Fine Texture'},
AWI_ULTIMA_HN:{name:'AWI Ultima High-NRC',cat:'Grid',gridW:600,gridH:600,mat:'Armstrong Ultima High-NRC — Mineral Fiber',thk:19,tee:'Exposed T-24',color:'#F5F5FA',code:'ASTM E1264 / Class A',nrc:0.75,cac:35,reflectance:0.90,fire:'Class A / Fire Guard',awiBrand:'ULTIMA',awiSeries:'1941',humidity:'HumiGuard Plus',sizes:'600×600 / 600×1200',edge:'Square / Tegular',texture:'Smooth Fine'},
AWI_CALLA_HN:{name:'AWI Calla High-NRC',cat:'Grid',gridW:600,gridH:600,mat:'Armstrong Calla — Mineral Fiber + Membrane',thk:25,tee:'Exposed T-24 / T-15',color:'#F0F0FA',code:'ASTM E1264 / Class A',nrc:0.90,cac:35,reflectance:0.87,fire:'Class A',awiBrand:'CALLA',awiSeries:'2846',humidity:'HumiGuard Plus',sizes:'600×600 / 600×1200 / 600×1500 / 750×750',edge:'Square / Tegular',texture:'Smoothest Mineral Fiber'},
AWI_CIRRUS_HN:{name:'AWI Cirrus High-NRC',cat:'Grid',gridW:600,gridH:600,mat:'Armstrong Cirrus — Wet-Formed Mineral Fiber',thk:22,tee:'Exposed T-24',color:'#F4F4FC',code:'ASTM E1264 / Class A',nrc:0.75,cac:35,reflectance:0.90,fire:'Class A / Fire Guard',awiBrand:'CIRRUS',awiSeries:'551/572',humidity:'HumiGuard Plus',sizes:'600×600 / 600×1200',edge:'Tegular',texture:'Medium Smooth'},
AWI_CIRRUS_1200:{name:'AWI Cirrus 600×1200',cat:'Grid',gridW:600,gridH:1200,mat:'Armstrong Cirrus — Wet-Formed Mineral Fiber',thk:22,tee:'Exposed T-24',color:'#F4F4FC',code:'ASTM E1264 / Class A',nrc:0.75,cac:35,reflectance:0.90,fire:'Class A',awiBrand:'CIRRUS',awiSeries:'551',humidity:'HumiGuard Plus',sizes:'600×1200',edge:'Tegular / Square',texture:'Medium Smooth'},
AWI_SAHARA_600:{name:'AWI Sahara 600×600',cat:'Grid',gridW:600,gridH:600,mat:'Armstrong Sahara — Mineral Fiber',thk:16,tee:'Exposed T-24 / T-15',color:'#FAFAF8',code:'ASTM E1264 / Class A',nrc:0.55,cac:33,reflectance:0.83,fire:'Class A',awiBrand:'SAHARA',awiSeries:'271/273',humidity:'HumiGuard Plus',sizes:'600×600',edge:'Square / Tegular',texture:'Fine Smooth'},
AWI_OPTIMA_600:{name:'AWI Optima Lay-in 600×600',cat:'Grid',gridW:600,gridH:600,mat:'Armstrong Optima — Fiberglass',thk:25,tee:'Exposed T-24',color:'#F0F0F8',code:'ASTM E1264 / Class A',nrc:0.95,cac:35,reflectance:0.90,fire:'Class A',awiBrand:'OPTIMA',awiSeries:'3250/3251',humidity:'HumiGuard Plus',sizes:'600×600 / 600×1200',edge:'Square / Tegular / Vector',texture:'Smooth Fiberglass Scrim'},
AWI_OPTIMA_1200:{name:'AWI Optima 600×1200',cat:'Grid',gridW:600,gridH:1200,mat:'Armstrong Optima — Fiberglass',thk:25,tee:'Exposed T-24',color:'#F0F0F8',code:'ASTM E1264 / Class A',nrc:0.95,cac:35,reflectance:0.90,fire:'Class A',awiBrand:'OPTIMA',awiSeries:'3251',humidity:'HumiGuard Plus',sizes:'600×1200',edge:'Square / Vector',texture:'Smooth Fiberglass Scrim'},
AWI_SCHOOL_ZONE:{name:'AWI School Zone',cat:'Grid',gridW:600,gridH:1200,mat:'Armstrong School Zone — Mineral Fiber',thk:19,tee:'Exposed T-24',color:'#F5F5F5',code:'ANSI S12.60 / Class A',nrc:0.70,cac:35,reflectance:0.90,fire:'Class A',awiBrand:'SCHOOL ZONE',awiSeries:'Various',humidity:'HumiGuard Plus',sizes:'600×600 / 600×1200',edge:'Square / Tegular',texture:'Fine Fissured'},
AWI_GEORGIAN:{name:'AWI Georgian',cat:'Grid',gridW:600,gridH:600,mat:'Armstrong Georgian — Mineral Fiber',thk:16,tee:'Exposed T-24',color:'#F8F5F0',code:'ASTM E1264 / Class A',nrc:0.55,cac:33,reflectance:0.80,fire:'Class A',awiBrand:'GEORGIAN',awiSeries:'794',humidity:'HumiGuard Plus',sizes:'600×600 / 600×1200',edge:'Square',texture:'Heavy Textured'},
// ─── GYPSUM ───
GP_PLAIN:{name:'Gypsum Plain',cat:'Gypsum',gridW:0,gridH:0,mat:'12.5mm Gypsum Board',thk:12,tee:'GI Channel Frame',color:'#FFFFF0',code:'IS 2095',nrc:0.10,reflectance:85},
GP_COVE:{name:'Gypsum with Cove',cat:'Gypsum',gridW:0,gridH:0,mat:'12.5mm GP + Cove Profile',thk:12,tee:'GI Channel + Cove',color:'#FFF8DC',code:'IS 2095'},
GP_MULTI:{name:'Gypsum Multi-Level',cat:'Gypsum',gridW:0,gridH:0,mat:'Multi-Level GP Board',thk:25,tee:'Double Layer Frame',color:'#FAEBD7',code:'IS 2095'},
// ─── BAFFLE CEILING — Aluminium (all gap options) ───
BAFFLE_ALU_50:{name:'Alu Baffle — 50mm gap',cat:'Baffle',gridW:40,gridH:0,mat:'Aluminium Baffle 40×150mm',thk:150,tee:'Carrier Channel',color:'#C0C0C0',code:'Proprietary',baffleGap:50,baffleW:40,baffleH:150,baffleMat:'Aluminium'},
BAFFLE_ALU_75:{name:'Alu Baffle — 75mm gap',cat:'Baffle',gridW:40,gridH:0,mat:'Aluminium Baffle 40×150mm',thk:150,tee:'Carrier Channel',color:'#B0B0B0',code:'Proprietary',baffleGap:75,baffleW:40,baffleH:150,baffleMat:'Aluminium'},
BAFFLE_ALU_100:{name:'Alu Baffle — 100mm gap',cat:'Baffle',gridW:40,gridH:0,mat:'Aluminium Baffle 40×200mm',thk:200,tee:'Carrier Channel',color:'#A8A8A8',code:'Proprietary',baffleGap:100,baffleW:40,baffleH:200,baffleMat:'Aluminium'},
BAFFLE_ALU_150:{name:'Alu Baffle — 150mm gap',cat:'Baffle',gridW:50,gridH:0,mat:'Aluminium Baffle 50×200mm',thk:200,tee:'Carrier Channel',color:'#B8B8B8',code:'Proprietary',baffleGap:150,baffleW:50,baffleH:200,baffleMat:'Aluminium'},
BAFFLE_ALU_200:{name:'Alu Baffle — 200mm gap',cat:'Baffle',gridW:50,gridH:0,mat:'Aluminium Baffle 50×250mm',thk:250,tee:'Carrier Channel',color:'#C8C8C8',code:'Proprietary',baffleGap:200,baffleW:50,baffleH:250,baffleMat:'Aluminium'},
// ─── BAFFLE CEILING — Wood/WPC ───
BAFFLE_WOOD_50:{name:'Wood Baffle — 50mm gap',cat:'Baffle',gridW:50,gridH:0,mat:'Solid Wood / WPC Baffle 50×100mm',thk:100,tee:'Carrier Channel',color:'#D2A679',code:'IS 4021',baffleGap:50,baffleW:50,baffleH:100,baffleMat:'Wood'},
BAFFLE_WOOD_75:{name:'Wood Baffle — 75mm gap',cat:'Baffle',gridW:50,gridH:0,mat:'Solid Wood / WPC Baffle 50×120mm',thk:120,tee:'Carrier Channel',color:'#C4956A',code:'IS 4021',baffleGap:75,baffleW:50,baffleH:120,baffleMat:'Wood'},
BAFFLE_WOOD_100:{name:'Wood Baffle — 100mm gap',cat:'Baffle',gridW:60,gridH:0,mat:'Solid Wood / WPC Baffle 60×150mm',thk:150,tee:'Carrier Channel',color:'#B8845A',code:'IS 4021',baffleGap:100,baffleW:60,baffleH:150,baffleMat:'Wood'},
BAFFLE_WOOD_150:{name:'Wood Baffle — 150mm gap',cat:'Baffle',gridW:80,gridH:0,mat:'Timber/WPC Baffle 80×200mm',thk:200,tee:'Carrier Channel',color:'#DEB887',code:'IS 4021',baffleGap:150,baffleW:80,baffleH:200,baffleMat:'Wood'},
BAFFLE_WOOD_200:{name:'Wood Baffle — 200mm gap',cat:'Baffle',gridW:80,gridH:0,mat:'Timber/WPC Baffle 80×250mm',thk:250,tee:'Carrier Channel',color:'#C8A070',code:'IS 4021',baffleGap:200,baffleW:80,baffleH:250,baffleMat:'Wood'},
// ─── BAFFLE CEILING — Decorative / Mixed ───
BAFFLE_ROUND:{name:'Round Baffle Ø30mm',cat:'Baffle',gridW:30,gridH:0,mat:'Aluminium Tubular Baffle Ø30mm',thk:120,tee:'Wire Suspension',color:'#D0D0D0',code:'Proprietary',baffleGap:50,baffleW:30,baffleH:120,baffleMat:'Aluminium',baffleShape:'round'},
BAFFLE_BLADE:{name:'Blade Baffle 25×100',cat:'Baffle',gridW:25,gridH:0,mat:'Thin Aluminium Blade 25×100mm',thk:100,tee:'Carrier Channel',color:'#E0E0E0',code:'Proprietary',baffleGap:25,baffleW:25,baffleH:100,baffleMat:'Aluminium'},
BAFFLE_CUSTOM:{name:'Custom Baffle (set gap)',cat:'Baffle',gridW:50,gridH:0,mat:'Custom Baffle',thk:150,tee:'Carrier Channel',color:'#D0C0A0',code:'Proprietary',baffleGap:75,baffleW:50,baffleH:150,baffleMat:'Wood'},
// ─── METAL ───
METAL_600:{name:'Metal Tile 600×600',cat:'Metal',gridW:600,gridH:600,mat:'Aluminium/Steel Tile',thk:0.5,tee:'Concealed Grid',color:'#DCDCDC',code:'Proprietary'},
METAL_STRIP:{name:'Metal Strip Ceiling',cat:'Metal',gridW:100,gridH:0,mat:'Aluminium Strip 100mm',thk:0.6,tee:'Clip-in Carrier',color:'#C0C0C0',code:'Proprietary',baffleGap:25},
// ─── WOOD / SPECIALTY ───
WOOD_PNL:{name:'Wood Panel Ceiling',cat:'Wood',gridW:0,gridH:0,mat:'Veneer/Solid Wood Panel',thk:18,tee:'Concealed Frame',color:'#DEB887',code:'IS 4021'},
STRETCH:{name:'Stretch Ceiling',cat:'Special',gridW:0,gridH:0,mat:'PVC Membrane',thk:1,tee:'Perimeter Track',color:'#F0F8FF',code:'Proprietary'},
OPEN_CELL:{name:'Open Cell Ceiling',cat:'Special',gridW:50,gridH:50,mat:'Aluminium Open Cell',thk:40,tee:'T-Bar Suspension',color:'#E8E8E8',code:'Proprietary'},
// ─── DESIGNER ───
CLOUD:{name:'Cloud / Island Ceiling',cat:'Designer',gridW:0,gridH:0,mat:'GP Board Suspended Island',thk:12,tee:'Independent Frame',color:'#E1F5FE',code:'Proprietary'},
COVE_LED:{name:'Cove + LED Strip',cat:'Designer',gridW:0,gridH:0,mat:'GP Board + LED Channel',thk:20,tee:'Perimeter Cove Frame',color:'#FFF9C4',code:'Proprietary'},
COFFERED:{name:'Coffered Ceiling',cat:'Designer',gridW:600,gridH:600,mat:'GP Board Grid Beams',thk:50,tee:'Beam + Panel Frame',color:'#F5F5DC',code:'Proprietary'},
CUSTOM:{name:'Custom / Free-form',cat:'Designer',gridW:0,gridH:0,mat:'Custom Design',thk:12,tee:'Custom Frame',color:'#F0F0F0',code:'Custom'},
// ─── LOUVRE CEILING ───
LOUVRE_ALU_100:{name:'Alu Louvre 100mm Blade',cat:'Louvre',gridW:100,gridH:0,mat:'Aluminium Louvre Blade 100×40mm',thk:40,tee:'Carrier Rail',color:'#C0C0C0',code:'Proprietary',baffleGap:25,baffleW:100,baffleH:40,baffleMat:'Aluminium'},
LOUVRE_ALU_150:{name:'Alu Louvre 150mm Blade',cat:'Louvre',gridW:150,gridH:0,mat:'Aluminium Louvre Blade 150×50mm',thk:50,tee:'Carrier Rail',color:'#B8B8B8',code:'Proprietary',baffleGap:30,baffleW:150,baffleH:50,baffleMat:'Aluminium'},
LOUVRE_ALU_200:{name:'Alu Louvre 200mm Blade',cat:'Louvre',gridW:200,gridH:0,mat:'Aluminium Louvre Blade 200×50mm',thk:50,tee:'Carrier Rail',color:'#B0B0B0',code:'Proprietary',baffleGap:40,baffleW:200,baffleH:50,baffleMat:'Aluminium'},
LOUVRE_WOOD_80:{name:'Wood Louvre 80mm',cat:'Louvre',gridW:80,gridH:0,mat:'Timber/WPC Louvre 80×30mm',thk:30,tee:'Carrier Rail',color:'#D2A679',code:'IS 4021',baffleGap:20,baffleW:80,baffleH:30,baffleMat:'Wood'},
LOUVRE_WOOD_120:{name:'Wood Louvre 120mm',cat:'Louvre',gridW:120,gridH:0,mat:'Timber/WPC Louvre 120×40mm',thk:40,tee:'Carrier Rail',color:'#C89B6E',code:'IS 4021',baffleGap:30,baffleW:120,baffleH:40,baffleMat:'Wood'},
LOUVRE_ELLIPTIC:{name:'Elliptic Louvre Profile',cat:'Louvre',gridW:85,gridH:0,mat:'Aluminium Elliptic Profile 85×35mm',thk:35,tee:'Clip-in Rail',color:'#D5D5D5',code:'Proprietary',baffleGap:20,baffleW:85,baffleH:35,baffleMat:'Aluminium',baffleShape:'round'},
LOUVRE_VSHAPE:{name:'V-Shape Louvre',cat:'Louvre',gridW:100,gridH:0,mat:'Aluminium V-Profile 100×60mm',thk:60,tee:'Carrier Rail',color:'#CCCCCC',code:'Proprietary',baffleGap:30,baffleW:100,baffleH:60,baffleMat:'Aluminium'},
LOUVRE_PERF:{name:'Perforated Louvre Panel',cat:'Louvre',gridW:150,gridH:0,mat:'Perforated Alu Louvre 150×45mm',thk:45,tee:'Carrier Rail',color:'#C8C8D0',code:'Proprietary',baffleGap:25,baffleW:150,baffleH:45,baffleMat:'Aluminium',nrc:0.65},
LOUVRE_MOTOR:{name:'Motorized Louvre 150mm',cat:'Louvre',gridW:150,gridH:0,mat:'Motorized Aluminium Louvre 150×50mm',thk:50,tee:'Motorized Carrier',color:'#A0A0B0',code:'Proprietary',baffleGap:30,baffleW:150,baffleH:50,baffleMat:'Aluminium'},
LOUVRE_SUN_TRACK:{name:'Sun-Tracking Louvre',cat:'Louvre',gridW:120,gridH:0,mat:'Auto Sun-Track Aluminium 120×40mm',thk:40,tee:'BMS Controlled Motor Rail',color:'#B0B0C0',code:'Proprietary',baffleGap:25,baffleW:120,baffleH:40,baffleMat:'Aluminium'},
LOUVRE_ACOUSTIC:{name:'Acoustic Louvre 200mm',cat:'Louvre',gridW:200,gridH:0,mat:'Acoustic Perforated Alu 200×80mm',thk:80,tee:'Carrier Rail + Acoustic Infill',color:'#C0C0D0',code:'Proprietary',baffleGap:30,baffleW:200,baffleH:80,baffleMat:'Aluminium',nrc:0.75},
LOUVRE_TIMBER_150:{name:'Timber Louvre 150mm',cat:'Louvre',gridW:150,gridH:0,mat:'Solid Timber/IPE 150×35mm',thk:35,tee:'SS Bracket Carrier',color:'#B5834E',code:'IS 4021',baffleGap:35,baffleW:150,baffleH:35,baffleMat:'Wood'},
LOUVRE_GI:{name:'GI Louvre (Industrial)',cat:'Louvre',gridW:100,gridH:0,mat:'Galvanized Iron Louvre 100×50mm',thk:50,tee:'Angle Frame',color:'#909090',code:'IS 277',baffleGap:25,baffleW:100,baffleH:50,baffleMat:'GI'},
// ─── VENETIAN BLINDS (Window blinds with pelmet) ───
VB_ALU_25:{name:'Venetian Blind 25mm Alu',cat:'Blind',gridW:25,gridH:0,mat:'25mm Aluminium Slat',thk:25,tee:'Head Rail + Pelmet',color:'#E0E0E0',code:'Proprietary',baffleGap:12,baffleW:25,baffleH:8,baffleMat:'Aluminium',blindType:'venetian',pelmet:'box'},
VB_ALU_50:{name:'Venetian Blind 50mm Alu',cat:'Blind',gridW:50,gridH:0,mat:'50mm Aluminium Slat',thk:50,tee:'Head Rail + Pelmet',color:'#D0D0D0',code:'Proprietary',baffleGap:25,baffleW:50,baffleH:10,baffleMat:'Aluminium',blindType:'venetian',pelmet:'box'},
VB_WOOD_50:{name:'Venetian Blind 50mm Wood',cat:'Blind',gridW:50,gridH:0,mat:'50mm Basswood/Faux-wood Slat',thk:50,tee:'Head Rail + Pelmet',color:'#D2A679',code:'Proprietary',baffleGap:20,baffleW:50,baffleH:10,baffleMat:'Wood',blindType:'venetian',pelmet:'valance'},
VB_WOOD_63:{name:'Venetian Blind 63mm Wood',cat:'Blind',gridW:63,gridH:0,mat:'63mm Basswood Slat',thk:63,tee:'Head Rail + Pelmet',color:'#C89060',code:'Proprietary',baffleGap:25,baffleW:63,baffleH:12,baffleMat:'Wood',blindType:'venetian',pelmet:'valance'},
VB_ROLLER:{name:'Roller Blind (Sunscreen)',cat:'Blind',gridW:0,gridH:0,mat:'Sunscreen Fabric 5% Openness',thk:2,tee:'Roller Cassette + Pelmet',color:'#F0EDE8',code:'Proprietary',blindType:'roller',pelmet:'cassette'},
VB_ROLLER_BO:{name:'Roller Blind (Blackout)',cat:'Blind',gridW:0,gridH:0,mat:'Blackout Fabric 0% Openness',thk:2,tee:'Roller Cassette + Pelmet',color:'#E8E8E8',code:'Proprietary',blindType:'roller',pelmet:'cassette'},
VB_VERTICAL:{name:'Vertical Blind 89mm',cat:'Blind',gridW:89,gridH:0,mat:'89mm Fabric/PVC Vertical Slats',thk:89,tee:'Head Track + Pelmet',color:'#EAEAEA',code:'Proprietary',baffleGap:10,baffleW:89,baffleH:3,baffleMat:'Fabric',blindType:'vertical',pelmet:'box'},
VB_VERTICAL_127:{name:'Vertical Blind 127mm',cat:'Blind',gridW:127,gridH:0,mat:'127mm Fabric Vertical Slats',thk:127,tee:'Head Track + Pelmet',color:'#E5E5E5',code:'Proprietary',baffleGap:12,baffleW:127,baffleH:3,baffleMat:'Fabric',blindType:'vertical',pelmet:'box'},
VB_PANEL_GLIDE:{name:'Panel Glide (Sliding Panel)',cat:'Blind',gridW:600,gridH:0,mat:'Fabric Panel 600mm Wide',thk:3,tee:'Multi-Track + Pelmet',color:'#F0F0F0',code:'Proprietary',baffleGap:0,baffleW:600,baffleH:3,baffleMat:'Fabric',blindType:'panel',pelmet:'box'},
VB_ROMAN:{name:'Roman Blind',cat:'Blind',gridW:0,gridH:0,mat:'Pleated Fabric Roman',thk:3,tee:'Head Rail + Valance Pelmet',color:'#F5F0E8',code:'Proprietary',blindType:'roman',pelmet:'valance'},
VB_ZEBRA:{name:'Zebra/Day-Night Blind',cat:'Blind',gridW:0,gridH:0,mat:'Dual-Layer Sheer/Opaque Fabric',thk:2,tee:'Roller Cassette + Pelmet',color:'#EEEBE5',code:'Proprietary',blindType:'zebra',pelmet:'cassette'},
VB_HONEYCOMB:{name:'Honeycomb/Cellular Blind',cat:'Blind',gridW:0,gridH:0,mat:'Honeycomb Cell Fabric (insulating)',thk:25,tee:'Head Rail + Box Pelmet',color:'#F0ECE0',code:'Proprietary',blindType:'honeycomb',pelmet:'box'},
VB_PANEL:{name:'Panel Glide Blind',cat:'Blind',gridW:0,gridH:0,mat:'Fabric Panel Track (wide windows)',thk:3,tee:'Multi-Track Rail + Pelmet',color:'#E8E5E0',code:'Proprietary',blindType:'panel',pelmet:'box'},
VB_MOTORIZED:{name:'Motorized Roller (Smart)',cat:'Blind',gridW:0,gridH:0,mat:'Smart Motor Sunscreen Fabric',thk:2,tee:'Motorized Cassette + Pelmet',color:'#E0DDD8',code:'Proprietary',blindType:'motorized',pelmet:'cassette'},
VB_DUAL:{name:'Dual Roller (Screen+Blackout)',cat:'Blind',gridW:0,gridH:0,mat:'Front Sunscreen + Rear Blackout',thk:4,tee:'Double Cassette + Large Pelmet',color:'#ECEAE5',code:'Proprietary',blindType:'dual_roller',pelmet:'double_cassette'},
VB_PLT_BOX:{name:'Pelmet Box (L-shaped Alu)',cat:'Blind',gridW:0,gridH:0,mat:'Aluminium L-Profile Pelmet 100×120mm',thk:120,tee:'Bracket Mount',color:'#D8D8D8',code:'Proprietary',blindType:'pelmet_only',pelmet:'L_box'},
VB_PLT_SHADOW:{name:'Shadow Gap Pelmet',cat:'Blind',gridW:0,gridH:0,mat:'Recessed Shadow Gap Pelmet',thk:80,tee:'Ceiling Recess',color:'#E0E0E0',code:'Proprietary',blindType:'pelmet_only',pelmet:'shadow_gap'},
VB_PLT_TIMBER:{name:'Timber Pelmet/Valance',cat:'Blind',gridW:0,gridH:0,mat:'Solid Timber Pelmet Box 120×150mm',thk:150,tee:'Wall/Ceiling Mount',color:'#C8A570',code:'IS 4021',blindType:'pelmet_only',pelmet:'timber_box'},
VB_CELLULAR:{name:'Cellular/Honeycomb Blind',cat:'Blind',gridW:0,gridH:0,mat:'Honeycomb Fabric Cell',thk:20,tee:'Head Rail + Cassette',color:'#FFFAF0',code:'Proprietary',blindType:'cellular',pelmet:'cassette',nrc:0.45},
// ─── PELMET TYPES ───
PELMET_BOX:{name:'Box Pelmet (Square)',cat:'Pelmet',gridW:0,gridH:0,mat:'GP Board / MDF Box Pelmet',thk:100,tee:'Wall Bracket',color:'#FFF8F0',code:'Custom'},
PELMET_VALANCE:{name:'Valance Pelmet (Shaped)',cat:'Pelmet',gridW:0,gridH:0,mat:'Shaped Timber/MDF Valance',thk:80,tee:'Wall Bracket',color:'#FFF0E8',code:'Custom'},
PELMET_COVE:{name:'Cove Pelmet (Curved)',cat:'Pelmet',gridW:0,gridH:0,mat:'GP Board Curved Cove Profile',thk:120,tee:'Concealed Frame',color:'#FFF8E8',code:'Custom'},
PELMET_RECESSED:{name:'Recessed Pelmet (Ceiling Slot)',cat:'Pelmet',gridW:0,gridH:0,mat:'Ceiling Recess / Pocket',thk:200,tee:'Built into FC',color:'#F0F0F0',code:'Custom'}
};

// ═══ FLOOR HEIGHT SETTINGS ═══
function archSetFloor(){
var h='<div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:10001;background:#fff;border:3px solid #E65100;border-radius:14px;box-shadow:0 8px 40px rgba(0,0,0,0.35);padding:20px;font-family:Outfit,sans-serif;min-width:420px;max-height:90vh;overflow-y:auto" id="archFloorModal">';
h+='<div style="font-weight:800;color:#BF360C;font-size:0.95rem;margin-bottom:12px;border-bottom:2px solid #FFAB91;padding-bottom:8px">🏢 Floor-to-Floor Height Settings — NBC 2016</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">';
h+='<label style="font-size:0.7rem;font-weight:600">Floor-to-Floor Height (mm):<br><input type="number" id="archF2F" value="'+ARCH_FLOOR_HT.floorToFloor+'" min="2700" max="6000" step="100" style="width:100%;padding:6px;border:2px solid #FFAB91;border-radius:5px;font-size:0.8rem"><br><span style="font-size:0.55rem;color:#999">NBC Min: 2.75m Residential, 3.0m Commercial</span></label>';
h+='<label style="font-size:0.7rem;font-weight:600">Slab Thickness (mm):<br><input type="number" id="archSlabThk" value="'+ARCH_FLOOR_HT.slabThk+'" min="100" max="400" step="25" style="width:100%;padding:6px;border:2px solid #FFAB91;border-radius:5px;font-size:0.8rem"><br><span style="font-size:0.55rem;color:#999">Typical: 125-200mm (IS 456)</span></label>';
h+='<label style="font-size:0.7rem;font-weight:600">Floor Finish Thickness (mm):<br><input type="number" id="archFlrFin" value="'+ARCH_FLOOR_HT.floorFinish+'" min="0" max="200" step="10" style="width:100%;padding:6px;border:2px solid #FFAB91;border-radius:5px;font-size:0.8rem"><br><span style="font-size:0.55rem;color:#999">Tiles: 40-60mm, Stone: 50-80mm</span></label>';
h+='<label style="font-size:0.7rem;font-weight:600">False Ceiling Thickness (mm):<br><input type="number" id="archCeilThk" value="'+ARCH_FLOOR_HT.ceilingThk+'" min="0" max="300" step="5" style="width:100%;padding:6px;border:2px solid #FFAB91;border-radius:5px;font-size:0.8rem"><br><span style="font-size:0.55rem;color:#999">GP: 12mm, Grid: 15mm, Void: 150-400mm</span></label>';
h+='</div>';
h+='<div style="margin-top:10px;padding:8px;background:#FFF3E0;border-radius:6px;font-size:0.7rem">';
h+='<strong>Clear Height = </strong>F2F − Slab − Floor Finish − Ceiling: <strong id="archClearCalc">'+ARCH_FLOOR_HT.clearHeight+'</strong> mm</div>';
h+='<div style="margin-top:12px;font-weight:700;font-size:0.75rem;color:#BF360C">📐 Floor Levels</div>';
h+='<div id="archLevelsList" style="margin-top:6px"></div>';
h+='<button onclick="archAddLevel()" style="margin-top:6px;padding:4px 10px;background:#E65100;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.65rem;font-weight:600">+ Add Level</button>';
h+='<div style="display:flex;gap:8px;margin-top:14px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'archFloorModal\').remove()" style="padding:6px 16px;background:#eee;border:none;border-radius:5px;cursor:pointer;font-weight:600;font-size:0.75rem">Cancel</button>';
h+='<button onclick="archApplyFloorHt()" style="padding:6px 16px;background:#E65100;color:#fff;border:none;border-radius:5px;cursor:pointer;font-weight:700;font-size:0.75rem">✓ Apply</button>';
h+='</div></div>';
var existing=document.getElementById('archFloorModal');if(existing)existing.remove();
document.body.insertAdjacentHTML('beforeend',h);
archRenderLevels();
['archF2F','archSlabThk','archFlrFin','archCeilThk'].forEach(function(id){
  document.getElementById(id).addEventListener('input',archCalcClear);
});
archCalcClear();
}
function archCalcClear(){
var f2f=parseInt(document.getElementById('archF2F').value)||3600;
var slab=parseInt(document.getElementById('archSlabThk').value)||150;
var fin=parseInt(document.getElementById('archFlrFin').value)||50;
var ceil=parseInt(document.getElementById('archCeilThk').value)||12;
var clr=f2f-slab-fin-ceil;
var el=document.getElementById('archClearCalc');if(el)el.textContent=clr+' mm ('+( clr/1000).toFixed(2)+' m)';
}
function archRenderLevels(){
var c=document.getElementById('archLevelsList');if(!c)return;
var h='';
ARCH_FLOOR_HT.levels.forEach(function(lv,i){
  h+='<div style="display:flex;gap:6px;align-items:center;margin-bottom:4px;padding:4px;background:#FAFAFA;border-radius:4px">';
  h+='<input type="text" value="'+lv.name+'" style="flex:1;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.7rem" onchange="ARCH_FLOOR_HT.levels['+i+'].name=this.value">';
  h+='<span style="font-size:0.65rem;color:#666">FFL:</span><input type="number" value="'+lv.ffl+'" style="width:70px;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.7rem" onchange="ARCH_FLOOR_HT.levels['+i+'].ffl=parseInt(this.value)">';
  h+='<span style="font-size:0.6rem;color:#999">mm</span>';
  if(i>0)h+='<button onclick="ARCH_FLOOR_HT.levels.splice('+i+',1);archRenderLevels()" style="padding:2px 6px;background:#E53935;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.6rem">✕</button>';
  h+='</div>';
});
c.innerHTML=h;
}
function archAddLevel(){
var last=ARCH_FLOOR_HT.levels[ARCH_FLOOR_HT.levels.length-1];
ARCH_FLOOR_HT.levels.push({name:'Level '+(ARCH_FLOOR_HT.levels.length),ffl:(last?last.ffl:0)+ARCH_FLOOR_HT.floorToFloor});
archRenderLevels();
}
function archApplyFloorHt(){
ARCH_FLOOR_HT.floorToFloor=parseInt(document.getElementById('archF2F').value)||3600;
ARCH_FLOOR_HT.slabThk=parseInt(document.getElementById('archSlabThk').value)||150;
ARCH_FLOOR_HT.floorFinish=parseInt(document.getElementById('archFlrFin').value)||50;
ARCH_FLOOR_HT.ceilingThk=parseInt(document.getElementById('archCeilThk').value)||12;
ARCH_FLOOR_HT.clearHeight=ARCH_FLOOR_HT.floorToFloor-ARCH_FLOOR_HT.slabThk-ARCH_FLOOR_HT.floorFinish-ARCH_FLOOR_HT.ceilingThk;
document.getElementById('archFloorModal').remove();
document.getElementById('cMode').textContent='🏢 Floor Height set: F2F='+ARCH_FLOOR_HT.floorToFloor+'mm | Clear='+ARCH_FLOOR_HT.clearHeight+'mm | '+ARCH_FLOOR_HT.levels.length+' levels';
}

// ═══ GENERIC ARCH PICKER MODAL ═══
function archShowPicker(title,db,callback,extraFields){
var h='<div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:10001;background:#fff;border:3px solid #E65100;border-radius:14px;box-shadow:0 8px 40px rgba(0,0,0,0.35);padding:16px;font-family:Outfit,sans-serif;min-width:500px;max-width:90vw;max-height:90vh;overflow-y:auto" id="archPickerModal">';
h+='<div style="font-weight:800;color:#BF360C;font-size:0.9rem;margin-bottom:10px;border-bottom:2px solid #FFAB91;padding-bottom:6px">'+title+'</div>';
// Group by category
var cats={};
Object.keys(db).forEach(function(k){var item=db[k];var c=item.cat||'General';if(!cats[c])cats[c]=[];cats[c].push({key:k,item:item});});
Object.keys(cats).forEach(function(cat){
  h+='<div style="font-weight:700;font-size:0.7rem;color:#5D4037;margin:8px 0 4px;border-bottom:1px solid #eee;padding-bottom:2px">'+cat+'</div>';
  h+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px">';
  cats[cat].forEach(function(entry){
    var it=entry.item;
    var colorSwatch=it.color?(it.color.includes('rgba')?'background:'+it.color+';border:1px solid #ccc':'background:'+it.color):'background:#ddd';
    h+='<div style="padding:8px;border:2px solid #eee;border-radius:8px;cursor:pointer;transition:all 0.15s;font-size:0.65rem" ';
    h+='onmouseover="this.style.borderColor=\'#E65100\';this.style.background=\'#FFF3E0\'" onmouseout="this.style.borderColor=\'#eee\';this.style.background=\'#fff\'" ';
    h+='onclick="archPickItem(\''+entry.key+'\')">';
    h+='<div style="display:flex;align-items:center;gap:6px"><div style="width:20px;height:20px;border-radius:3px;'+colorSwatch+';flex-shrink:0"></div>';
    h+='<div><strong style="font-size:0.7rem">'+it.name+'</strong>';
    if(it.thk)h+='<br>Thk: '+it.thk+'mm';
    if(it.mat)h+=' | '+it.mat;
    if(it.uVal)h+='<br>U: '+it.uVal+' W/m²K';
    if(it.fire)h+=' | Fire: '+it.fire;
    if(it.w)h+='<br>Size: '+it.w+'×'+it.h+'mm';
    if(it.code)h+='<br><span style="color:#999">'+it.code+'</span>';
    h+='</div></div></div>';
  });
  h+='</div>';
});
// Extra fields (height, sill, etc.)
if(extraFields){
  h+='<div style="margin-top:10px;padding:10px;background:#FFF3E0;border-radius:8px;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">';
  extraFields.forEach(function(f){
    h+='<label style="font-size:0.7rem;font-weight:600">'+f.label+':<br>';
    if(f.type==='select'){
      h+='<select id="archExtra_'+f.id+'" style="width:100%;padding:5px;border:1px solid #FFAB91;border-radius:4px;font-size:0.7rem">';
      f.options.forEach(function(o){h+='<option value="'+o.v+'"'+(o.v===f.def?' selected':'')+'>'+o.t+'</option>';});
      h+='</select>';
    }else{
      h+='<input type="'+(f.type||'number')+'" id="archExtra_'+f.id+'" value="'+(f.def||'')+'" '+(f.min?'min="'+f.min+'"':'') +' '+(f.max?'max="'+f.max+'"':'')+' style="width:100%;padding:5px;border:1px solid #FFAB91;border-radius:4px;font-size:0.7rem">';
    }
    if(f.hint)h+='<br><span style="font-size:0.5rem;color:#999">'+f.hint+'</span>';
    h+='</label>';
  });
  h+='</div>';
}
h+='<div style="display:flex;gap:8px;margin-top:12px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'archPickerModal\').remove();archDrawMode=null;document.getElementById(\'cMode\').textContent=\'Select\'" style="padding:6px 16px;background:#eee;border:none;border-radius:5px;cursor:pointer;font-weight:600;font-size:0.75rem">Cancel</button>';
h+='</div></div>';
var existing=document.getElementById('archPickerModal');if(existing)existing.remove();
document.body.insertAdjacentHTML('beforeend',h);
window._archPickerCB=callback;
}
function archPickItem(key){
if(window._archPickerCB)window._archPickerCB(key);
}

// ═══ DRAW SHAPE TOOL SWITCHER ═══
function archSetDrawShape(shape){
archDrawShape=shape;archShapePts=[];archDrawPts=[];
document.querySelectorAll('.archDrawBtn').forEach(function(b){b.style.background='#fff';b.style.color='#3E2723';});
var btnId={line:'adLine',rect:'adRect',polygon5:'adPent',polygon6:'adHex',circle:'adCirc',
  arc2pt:'adArc2',arcctr:'adArcC',arctan:'adArcT',fillet:'adFill',
  ellipse:'adEll',parellipse:'adPEll',pickline:'adPkL',pickface:'adPkF'}[shape];
var btn=document.getElementById(btnId);
if(btn){btn.style.background='#5D4037';btn.style.color='#fff';}
var hints={line:'Click Pt1 → Pt2 (continuous)',rect:'Click corner 1 → opposite corner',
  polygon5:'Click center → edge point (5 sides)',polygon6:'Click center → edge point (6 sides)',
  circle:'Click center → radius point',arc2pt:'Click start → end → bulge point',
  arcctr:'Click center → start → end',arctan:'Click end point (tangent from last wall)',
  fillet:'Click 1st wall → 2nd wall (rounds corner)',ellipse:'Click center → major end → minor point',
  parellipse:'Click center → major → minor → start → end angle',
  pickline:'Click PDF vector line to convert to wall',pickface:'Click inside enclosed region'};
var icon=archDrawMode==='wall'?'🧱':archDrawMode==='partition'?'┃':'🪟';
document.getElementById('cMode').textContent=icon+' Draw ['+shape+']: '+(hints[shape]||'')+(orthoMode?' | ORTHO':'');
draw();
}

// ═══ AREA SHAPE TOOL SWITCHER (floor/ceiling/cutout) ═══
function archSetAreaShape(shape){
archDrawShape=shape;archShapePts=[];
document.querySelectorAll('.areaShapeBtn').forEach(function(b){b.style.background='#fff';b.style.color='#1A237E';});
var btnId={rect:'asRect',poly:'asPoly',polygon5:'asPent',polygon6:'asHex',circle:'asCirc',ellipse:'asEll'}[shape];
var btn=document.getElementById(btnId);
if(btn){btn.style.background='#3949AB';btn.style.color='#fff';}
if(shape==='rect'){areaMode='rect';areaPts=[];rectDragStart=null;}
else if(shape==='poly'){areaMode='poly';areaPts=[];}
else{areaMode='shape';areaPts=[];}
var modeIcon=archDrawMode==='floor_area'?'⬒':archDrawMode==='ceiling_area'?'⬓':archDrawMode==='floor_opening'?'☐':'▭';
var hints={rect:'Drag corners',poly:'Click points, Enter/DblClick to close',
  polygon5:'Click center → edge (5 sides)',polygon6:'Click center → edge (6 sides)',
  circle:'Click center → radius',ellipse:'Click center → major → minor'};
document.getElementById('cMode').textContent=modeIcon+' Area ['+shape+']: '+(hints[shape]||'');
draw();
}

function archShowAreaShapeBar(){
var bar=document.getElementById('archAreaShapeBar');if(bar)bar.style.display='flex';
// Set rect active by default
document.querySelectorAll('.areaShapeBtn').forEach(function(b){b.style.background='#fff';b.style.color='#1A237E';});
var rb=document.getElementById('asRect');if(rb){rb.style.background='#3949AB';rb.style.color='#fff';}
}
function archHideAreaShapeBar(){
var bar=document.getElementById('archAreaShapeBar');if(bar)bar.style.display='none';
}

// ─── Area shape click handler (for circle/polygon/ellipse boundary generation) ───
function _archAreaShapeClick(pt){
archShapePts.push(pt);
var done=false,boundaryPts=null;
switch(archDrawShape){
  case 'polygon5':
    done=archShapePts.length>=2;
    if(done)boundaryPts=_archPolygonPts(5);
    break;
  case 'polygon6':
    done=archShapePts.length>=2;
    if(done)boundaryPts=_archPolygonPts(6);
    break;
  case 'circle':
    done=archShapePts.length>=2;
    if(done)boundaryPts=_archCirclePts();
    break;
  case 'ellipse':
    done=archShapePts.length>=3;
    if(done)boundaryPts=_archEllipsePts();
    break;
}
if(!done){
  var modeIcon=archDrawMode==='floor_area'?'⬒':archDrawMode==='ceiling_area'?'⬓':'☐';
  var n=archShapePts.length;
  var msgs={polygon5:['Click center','Click edge'][Math.min(n,1)],
    polygon6:['Click center','Click edge'][Math.min(n,1)],
    circle:['Click center','Click radius'][Math.min(n,1)],
    ellipse:['Click center','Click major end','Click minor point'][Math.min(n,2)]};
  var msg=msgs[archDrawShape]||'';
  document.getElementById('cMode').textContent=modeIcon+' '+archDrawShape+': '+msg+' ('+(n+1)+')';
  draw();return;
}
if(boundaryPts&&boundaryPts.length>=3){
  // Convert to areaPts and call finishArea as polygon
  areaPts=boundaryPts;
  var prevMode=areaMode;
  areaMode='poly';
  finishArea();
  // Restore shape mode for continued use
  areaMode='shape';archShapePts=[];
  draw();
}
}

// ═══ WALL DRAWING ═══
function archDrawWall(){
cancelAllModes();
archShowPicker('🧱 Select Wall Type — IS 1905 / NBC 2016',ARCH_WALL_DB,function(key){
  document.getElementById('archPickerModal').remove();
  var wall=ARCH_WALL_DB[key];
  archDrawMode='wall';archDrawPts=[];archDrawShape='line';archShapePts=[];
  archCurrentProps={type:'wall',key:key,name:wall.name,thk:wall.thk,mat:wall.mat,height:ARCH_FLOOR_HT.clearHeight,
    color:wall.color,uVal:wall.uVal,fire:wall.fire,code:wall.code,hatch:wall.hatch,cat:wall.cat};
  var htEl=document.getElementById('archExtra_wallHt');
  if(htEl)archCurrentProps.height=parseInt(htEl.value)||ARCH_FLOOR_HT.clearHeight;
  document.getElementById('cMode').textContent='🧱 Wall ['+wall.name+' '+wall.thk+'mm]: Click Pt1 → Pt2 | Right-click/ESC stop'+(orthoMode?' | ORTHO ON':'');
  if(typeof archShowWallBar==='function')archShowWallBar();
  draw();
},[{id:'wallHt',label:'Wall Height (mm)',type:'number',def:ARCH_FLOOR_HT.clearHeight,min:500,max:12000,hint:'Full height or custom'}]);
}

function archDrawPartition(){
cancelAllModes();
archShowPicker('┃ Select Partition Type — IS 2095 / NBC',ARCH_PARTITION_DB,function(key){
  document.getElementById('archPickerModal').remove();
  var part=ARCH_PARTITION_DB[key];
  archDrawMode='partition';archDrawPts=[];archDrawShape='line';archShapePts=[];
  archCurrentProps={type:'partition',key:key,name:part.name,thk:part.thk,mat:part.mat,height:ARCH_FLOOR_HT.clearHeight,
    color:part.color,uVal:part.uVal,fire:part.fire,sri:part.sri,code:part.code,cat:part.cat};
  var htEl=document.getElementById('archExtra_partHt');
  if(htEl)archCurrentProps.height=parseInt(htEl.value)||ARCH_FLOOR_HT.clearHeight;
  document.getElementById('cMode').textContent='┃ Partition ['+part.name+' '+part.thk+'mm]: Click Pt1 → Pt2 | Right-click/ESC stop'+(orthoMode?' | ORTHO ON':'');
  if(typeof archShowWallBar==='function')archShowWallBar();
  draw();
},[{id:'partHt',label:'Partition Height (mm)',type:'number',def:ARCH_FLOOR_HT.clearHeight,min:500,max:6000,hint:'Full height or low partition'}]);
}

function archDrawGlazing(){
cancelAllModes();
archShowPicker('🪟 Select Glazing Type — IS 14900 / EN 673',ARCH_GLAZING_DB,function(key){
  document.getElementById('archPickerModal').remove();
  var gl=ARCH_GLAZING_DB[key];
  archDrawMode='glazing';archDrawPts=[];archDrawShape='line';archShapePts=[];
  archCurrentProps={type:'glazing',key:key,name:gl.name,thk:gl.thk,mat:gl.mat,height:ARCH_FLOOR_HT.clearHeight,
    color:gl.color,uVal:gl.uVal,shgc:gl.shgc,vlt:gl.vlt,code:gl.code,cat:gl.cat};
  var htEl=document.getElementById('archExtra_glzHt');
  if(htEl)archCurrentProps.height=parseInt(htEl.value)||ARCH_FLOOR_HT.clearHeight;
  document.getElementById('cMode').textContent='🪟 Glazing ['+gl.name+']: Click Pt1 → Pt2 | Right-click/ESC stop'+(orthoMode?' | ORTHO ON':'');
  if(typeof archShowWallBar==='function')archShowWallBar();
  draw();
},[{id:'glzHt',label:'Glazing Height (mm)',type:'number',def:ARCH_FLOOR_HT.clearHeight,min:300,max:12000,hint:'Floor-to-ceiling or custom'}]);
}

// ═══ DOOR & WINDOW PLACEMENT (auto-fit to nearest wall) ═══
function archPlaceDoor(){
cancelAllModes();
archShowPicker('🚪 Select Door Type — IS 4351 / NBC',ARCH_DOOR_DB,function(key){
  document.getElementById('archPickerModal').remove();
  var door=ARCH_DOOR_DB[key];
  archDrawMode='door';archDrawPts=[];
  archCurrentProps={type:'door',key:key,name:door.name,w:door.w,h:door.h,mat:door.mat,fire:door.fire,
    color:door.color,code:door.code,swing:door.swing,leaves:door.leaves||1,cat:door.cat};
  document.getElementById('cMode').textContent='🚪 Door ['+door.name+']: Click on/near wall to place | Auto-fits to wall';
  draw();
});
}

function archPlaceWindow(){
cancelAllModes();
archShowPicker('⊞ Select Window Type — IS 1361 / NBC',ARCH_WINDOW_DB,function(key){
  document.getElementById('archPickerModal').remove();
  var win=ARCH_WINDOW_DB[key];
  archDrawMode='window';archDrawPts=[];
  archCurrentProps={type:'window',key:key,name:win.name,w:win.w,h:win.h,mat:win.mat,frame:win.frame,
    sill:parseInt(document.getElementById('archExtra_winSill')?.value)||win.sill,code:win.code,cat:win.cat};
  document.getElementById('cMode').textContent='⊞ Window ['+win.name+']: Click on/near wall to place | Auto-fits';
  draw();
},[{id:'winSill',label:'Sill Level (mm)',type:'number',def:900,min:0,max:3000,hint:'Height from FFL to window bottom'}]);
}

// ═══ FLOOR / CEILING AREA (uses existing Rect/Poly tools) ═══
function archDrawFloor(){
cancelAllModes();
archShowPicker('⬒ Select Floor Finish — IS 13630 / NBC',ARCH_FLOOR_DB,function(key){
  document.getElementById('archPickerModal').remove();
  var fl=ARCH_FLOOR_DB[key];
  archDrawMode='floor_area';archDrawPts=[];
  archCurrentProps={type:'floor',key:key,name:fl.name,thk:fl.thk,mat:fl.mat,color:fl.color,code:fl.code,cat:fl.cat,
    slabThk:parseInt(document.getElementById('archExtra_flrSlab')?.value)||ARCH_FLOOR_HT.slabThk};
  areaMode='rect';areaPts=[];archDrawShape='rect';archShapePts=[];
  archShowAreaShapeBar();
  document.getElementById('cMode').textContent='⬒ Floor ['+fl.name+']: Draw Rect Area — click corners | or switch to Poly';
  draw();
},[{id:'flrSlab',label:'Floor Slab Thk (mm)',type:'number',def:ARCH_FLOOR_HT.slabThk,min:100,max:400,hint:'Structural slab per IS 456'}]);
}

function archDrawCeiling(){
cancelAllModes();
archShowPicker('⬓ Select Ceiling Type',ARCH_CEILING_DB,function(key){
  document.getElementById('archPickerModal').remove();
  var cl=ARCH_CEILING_DB[key];
  archDrawMode='ceiling_area';archDrawPts=[];
  archCurrentProps={type:'ceiling',key:key,name:cl.name,thk:cl.thk,mat:cl.mat,color:cl.color,code:cl.code,cat:cl.cat,
    ceilThk:parseInt(document.getElementById('archExtra_ceilThk')?.value)||ARCH_FLOOR_HT.ceilingThk};
  areaMode='rect';areaPts=[];archDrawShape='rect';archShapePts=[];
  archShowAreaShapeBar();
  document.getElementById('cMode').textContent='⬓ Ceiling ['+cl.name+']: Draw Rect Area — click corners';
  draw();
},[{id:'ceilThk',label:'Ceiling Board Thk (mm)',type:'number',def:ARCH_FLOOR_HT.ceilingThk,min:5,max:100,hint:'Board thickness only'}]);
}

// ═══ ROOF ═══
function archDrawRoof(){
cancelAllModes();
archShowPicker('⌂ Select Roof Type — IS 875 / NBC',ARCH_ROOF_DB,function(key){
  document.getElementById('archPickerModal').remove();
  var rf=ARCH_ROOF_DB[key];
  archDrawMode='roof_area';archDrawPts=[];
  archCurrentProps={type:'roof',key:key,name:rf.name,thk:rf.thk,mat:rf.mat,color:rf.color,code:rf.code,cat:rf.cat,
    slope:parseInt(document.getElementById('archExtra_roofSlope')?.value)||rf.slope||0,
    overhang:parseInt(document.getElementById('archExtra_roofOH')?.value)||rf.overhang||0,
    shape:document.getElementById('archExtra_roofShape')?.value||rf.shape||'flat',
    roofThk:parseInt(document.getElementById('archExtra_roofThk')?.value)||rf.thk,
    ridgeHt:parseInt(document.getElementById('archExtra_ridgeHt')?.value)||0,
    insulation:document.getElementById('archExtra_roofInsul')?.value||'None'};
  areaMode='rect';areaPts=[];archDrawShape='rect';archShapePts=[];
  archShowAreaShapeBar();
  document.getElementById('cMode').textContent='⌂ Roof ['+rf.name+'] Shape:'+archCurrentProps.shape+' Overhang:'+archCurrentProps.overhang+'mm — Draw Area';
  draw();
},[
  {id:'roofShape',label:'Roof Shape',type:'select',options:[
    {v:'flat',t:'Flat'},{v:'mono',t:'Mono-Slope'},{v:'gable',t:'Gable'},
    {v:'hip',t:'Hip'},{v:'butterfly',t:'Butterfly'},{v:'sawtooth',t:'Saw-Tooth'},
    {v:'barrel',t:'Barrel Vault'},{v:'dome',t:'Dome'}],def:'flat',hint:'Plan shape representation'},
  {id:'roofThk',label:'Roof Thickness (mm)',type:'number',def:150,min:1,max:500,hint:'Total build-up thickness'},
  {id:'roofOH',label:'Overhang / Eave (mm)',type:'number',def:300,min:0,max:3000,hint:'Eave projection beyond wall face'},
  {id:'roofSlope',label:'Slope (degrees)',type:'number',def:0,min:0,max:60,hint:'0=Flat, 5-10=Low, 15-30=Medium, 30+=Steep'},
  {id:'ridgeHt',label:'Ridge Height above Eave (mm)',type:'number',def:0,min:0,max:10000,hint:'Height of ridge above eave level'},
  {id:'roofInsul',label:'Insulation',type:'select',options:[
    {v:'None',t:'None'},{v:'XPS 50mm',t:'XPS 50mm'},{v:'XPS 75mm',t:'XPS 75mm'},
    {v:'EPS 50mm',t:'EPS 50mm'},{v:'PUF 40mm',t:'PUF 40mm'},{v:'Rockwool 50mm',t:'Rockwool 50mm'},
    {v:'Glasswool 75mm',t:'Glasswool 75mm'}],def:'None',hint:'Thermal insulation layer'}
]);
}

// ═══ FALSE CEILING ═══
function archDrawFalseCeiling(){
cancelAllModes();
archShowPicker('▦ Select False Ceiling — NBC / IS 2095',ARCH_FC_DB,function(key){
  document.getElementById('archPickerModal').remove();
  var fc=ARCH_FC_DB[key];
  var userGap=parseInt(document.getElementById('archExtra_fcBflGap')?.value)||fc.baffleGap||0;
  var baffleDir=document.getElementById('archExtra_fcBflDir')?.value||'V';
  archDrawMode='fc_area';archDrawPts=[];
  archCurrentProps={type:'falseCeiling',key:key,name:fc.name,gridW:fc.gridW,gridH:fc.gridH,mat:fc.mat,thk:fc.thk,
    tee:fc.tee,color:fc.color,code:fc.code,cat:fc.cat,
    baffleGap:fc.cat==='Baffle'?userGap:(fc.baffleGap||0),
    baffleW:fc.baffleW||fc.gridW,baffleH:fc.baffleH||fc.thk,baffleMat:fc.baffleMat||'',
    baffleDir:baffleDir,baffleShape:fc.baffleShape||'rect',
    nrc:fc.nrc||0,reflectance:fc.reflectance||0,
    fcAngle:parseInt(document.getElementById('archExtra_fcAngle')?.value)||0,
    fcHeight:parseInt(document.getElementById('archExtra_fcHt')?.value)||ARCH_FLOOR_HT.clearHeight,
    voidDepth:parseInt(document.getElementById('archExtra_fcVoid')?.value)||300};
  var drawMethod=document.getElementById('archExtra_fcDraw')?.value||'rect';
  if(drawMethod==='freehand'){
    // ★ FREEHAND SKETCH MODE — draw FC boundary by dragging mouse
    archDrawMode='fc_freehand';
    window._fcFreehandPts=[];window._fcFreehandActive=false;
    document.getElementById('cMode').textContent='▦ FC ['+fc.name+']: 🖊 FREEHAND — Hold mouse & drag to sketch boundary, release to close | ESC=cancel';
  }else{
    areaMode=drawMethod;areaPts=[];
    document.getElementById('cMode').textContent='▦ FC ['+fc.name+']: '+(drawMethod==='rect'?'Draw Rect — click 2 corners':'Sketch Polygon — click points, Right-click/ESC to close')+' | Grid: '+(fc.gridW||'N/A')+'×'+(fc.gridH||'N/A')+(fc.cat==='Baffle'?' | Gap: '+userGap+'mm ('+baffleDir+')':'');
  }
  draw();
},[
  {id:'fcDraw',label:'Drawing Method',type:'select',options:[{v:'rect',t:'▭ Rectangle (2 clicks)'},{v:'poly',t:'⬡ Polygon (multi-click)'},{v:'freehand',t:'🖊 Freehand Sketch (drag)'}],def:'rect',hint:'Choose how to draw FC boundary'},
  {id:'fcHt',label:'FC Soffit Height (mm)',type:'number',def:ARCH_FLOOR_HT.clearHeight,min:2000,max:6000,hint:'Height of FC bottom from FFL'},
  {id:'fcVoid',label:'Void Depth (mm)',type:'number',def:300,min:50,max:1200,hint:'Space above FC for services'},
  {id:'fcBflGap',label:'Baffle Gap (mm)',type:'select',options:[{v:'25',t:'25mm (Tight)'},{v:'50',t:'50mm'},{v:'75',t:'75mm'},{v:'100',t:'100mm'},{v:'150',t:'150mm'},{v:'200',t:'200mm'},{v:'250',t:'250mm'},{v:'300',t:'300mm'}],def:'75',hint:'Gap between baffle blades (Baffle types only)'},
  {id:'fcBflDir',label:'Baffle Direction',type:'select',options:[{v:'V',t:'↕ Vertical (N–S)'},{v:'H',t:'↔ Horizontal (E–W)'},{v:'D1',t:'↗ Diagonal 45°'},{v:'D2',t:'↘ Diagonal 135°'},{v:'R',t:'✦ Radial (from center)'}],def:'V',hint:'Direction of baffle blades'},
  {id:'fcAngle',label:'Grid Rotation (All Types)',type:'select',options:[{v:'0',t:'0° — Standard'},{v:'90',t:'90° — Rotated'}],def:'0',hint:'Rotate ceiling grid by 90° (battens, grids, panels)'}
]);
}

// ═══ SKETCH DRAWING FOR Floor / Ceiling / Roof ═══
function archDrawFloorSketch(){
cancelAllModes();
archShowPicker('⬒ Select Floor Finish',ARCH_FLOOR_DB,function(key){
  document.getElementById('archPickerModal').remove();
  var fl=ARCH_FLOOR_DB[key];
  archDrawMode='floor_area';archDrawPts=[];
  archCurrentProps={type:'floor',key:key,name:fl.name,mat:fl.mat,thk:fl.thk,color:fl.color,code:fl.code,cat:fl.cat};
  var drawMethod=document.getElementById('archExtra_flDraw')?.value||'rect';
  areaMode=drawMethod;areaPts=[];
  document.getElementById('cMode').textContent='⬒ Floor ['+fl.name+']: '+(drawMethod==='rect'?'Draw Rect':'Sketch Polygon — click points, Right-click close');
  draw();
},[
  {id:'flDraw',label:'Drawing Method',type:'select',options:[{v:'rect',t:'Rectangle'},{v:'poly',t:'Polygon Sketch'}],def:'rect',hint:'Choose drawing method'}
]);
}

function archDrawCeilingSketch(){
cancelAllModes();
archShowPicker('⬓ Select Ceiling',ARCH_CEILING_DB,function(key){
  document.getElementById('archPickerModal').remove();
  var cl=ARCH_CEILING_DB[key];
  archDrawMode='ceiling_area';archDrawPts=[];
  archCurrentProps={type:'ceiling',key:key,name:cl.name,mat:cl.mat,thk:cl.thk,color:cl.color,code:cl.code,cat:cl.cat};
  var drawMethod=document.getElementById('archExtra_clDraw')?.value||'rect';
  areaMode=drawMethod;areaPts=[];
  document.getElementById('cMode').textContent='⬓ Ceiling ['+cl.name+']: '+(drawMethod==='rect'?'Draw Rect':'Sketch Polygon — click points, Right-click close');
  draw();
},[
  {id:'clDraw',label:'Drawing Method',type:'select',options:[{v:'rect',t:'Rectangle'},{v:'poly',t:'Polygon Sketch'}],def:'rect',hint:'Choose drawing method'}
]);
}

// ═══ ARCH CLICK HANDLER — integrated into main click ═══
function handleArchClick(p){
if(!archDrawMode&&!archModifyMode)return false;
// Handle modify tools first
if(archModifyMode&&typeof handleArchModifyClick==='function'){
  return handleArchModifyClick(p);
}
var snap=oSnap(p.x,p.y,25);
var pt=snap?{x:snap.x,y:snap.y}:{x:p.x,y:p.y};

// STAIRCASE
if(archDrawMode==='stair'){
  return handleStairClick(pt);
}

// WALL / PARTITION / GLAZING — Continuous pipe-like drawing with clean bends
if(archDrawMode==='wall'||archDrawMode==='partition'||archDrawMode==='glazing'){
  // ★ Shape tool dispatch — non-line shapes
  if(archDrawShape!=='line'){
    return _archShapeClick(pt);
  }
  // ★ Apply ortho — lock to H/V from previous point
  if(orthoMode&&archDrawPts.length>=1){
    var _lastPt=archDrawPts[archDrawPts.length-1];
    var _odx=pt.x-_lastPt.x,_ody=pt.y-_lastPt.y;
    if(Math.abs(_odx)>=Math.abs(_ody)){pt.y=_lastPt.y;}
    else{pt.x=_lastPt.x;}
  }
  // ★ Alignment snap — lock to existing wall endpoint H/V
  if(archDrawPts.length>=1){
    var _alTh=8/(typeof zm!=='undefined'?zm:1);
    ARCH_WALLS.forEach(function(aw){
      [aw.p1,aw.p2].forEach(function(ap){
        if(Math.abs(ap.x-archDrawPts[archDrawPts.length-1].x)<0.5&&Math.abs(ap.y-archDrawPts[archDrawPts.length-1].y)<0.5)return;
        if(Math.abs(pt.y-ap.y)<_alTh)pt.y=ap.y;
        if(Math.abs(pt.x-ap.x)<_alTh)pt.x=ap.x;
      });
    });
  }
  archDrawPts.push(pt);
  if(archDrawPts.length===1){
    document.getElementById('cMode').textContent=(archDrawMode==='wall'?'🧱':archDrawMode==='partition'?'┃':'🪟')+' Click Pt2 | Continues — ESC/Right-click to stop'+(snap?' ['+snap.type+']':'')+(orthoMode?' | ORTHO ON':'');
    draw();
  }else if(archDrawPts.length>=2){
    svU();
    var p1=archDrawPts[archDrawPts.length-2],p2=archDrawPts[archDrawPts.length-1];
    var len=Math.sqrt((p2.x-p1.x)**2+(p2.y-p1.y)**2);
    // Read height from wall bar if available
    var barHt=document.getElementById('archWallHtBar');
    if(barHt)archCurrentProps.height=parseInt(barHt.value)||archCurrentProps.height;
    var pfx=archDrawMode==='wall'?'W-':(archDrawMode==='glazing'?'G-':'P-');
    var tag=pfx+String(archWallCounter++).padStart(2,'0');
    var item={
      id:Date.now(),tag:tag,type:archDrawMode,
      p1:{x:p1.x,y:p1.y},p2:{x:p2.x,y:p2.y},
      props:JSON.parse(JSON.stringify(archCurrentProps)),
      lenPx:len,lenM:len/ppm
    };
    ARCH_WALLS.push(item);

    // Check if there was a previous segment for clean bend
    if(archDrawPts.length>=3){
      var pprev=archDrawPts[archDrawPts.length-3];
      var pcurr=archDrawPts[archDrawPts.length-2]; // The bend point
      var pnext=archDrawPts[archDrawPts.length-1];
      // Auto-join at the corner — both wall segments share pcurr point
      // Angle between segments for info display
      var a1=Math.atan2(pcurr.y-pprev.y,pcurr.x-pprev.x);
      var a2=Math.atan2(pnext.y-pcurr.y,pnext.x-pcurr.x);
      var bendAngle=Math.abs(a2-a1)*180/Math.PI;
      if(bendAngle>180)bendAngle=360-bendAngle;
    }

    // Always continue — keep last point as start of next segment
    // Only keep the last point (pipe-like behavior)
    archDrawPts=[{x:p2.x,y:p2.y}];
    var icon=archDrawMode==='wall'?'🧱':archDrawMode==='partition'?'┃':'🪟';
    var typeName=archDrawMode==='wall'?'Wall':archDrawMode==='partition'?'Partition':'Glazing';
    document.getElementById('cMode').textContent=icon+' '+typeName+' ['+tag+' L='+(item.lenM).toFixed(2)+'m] — Click next point | ESC/Right-click stop'+(orthoMode?' | ORTHO':'');
    draw();
  }
  return true;
}

// DOOR / WINDOW — snap to nearest wall
if(archDrawMode==='door'||archDrawMode==='window'){
  // Find nearest arch wall
  var bestWall=null,bestDist=80,bestPt=null,bestT=0;
  ARCH_WALLS.forEach(function(w){
    var dx=w.p2.x-w.p1.x,dy=w.p2.y-w.p1.y;
    var lsq=dx*dx+dy*dy;if(lsq<1)return;
    var t=Math.max(0.05,Math.min(0.95,((pt.x-w.p1.x)*dx+(pt.y-w.p1.y)*dy)/lsq));
    var px=w.p1.x+t*dx,py=w.p1.y+t*dy;
    var d=Math.sqrt((pt.x-px)**2+(pt.y-py)**2);
    if(d<bestDist){bestDist=d;bestWall=w;bestPt={x:px,y:py};bestT=t;}
  });
  if(!bestWall){
    document.getElementById('cMode').textContent='⚠ No wall nearby! Click closer to a wall to place '+(archDrawMode==='door'?'🚪 Door':'⊞ Window');
    return true;
  }
  svU();
  var arr=archDrawMode==='door'?ARCH_DOORS:ARCH_WINDOWS;
  var ctr=archDrawMode==='door'?archDoorCounter++:archWinCounter++;
  var tag=(archDrawMode==='door'?'D-':'WIN-')+String(ctr).padStart(2,'0');
  var dx2=bestWall.p2.x-bestWall.p1.x,dy2=bestWall.p2.y-bestWall.p1.y;
  var wLen=Math.sqrt(dx2*dx2+dy2*dy2);
  var angle=Math.atan2(dy2,dx2);
  arr.push({
    id:Date.now(),tag:tag,type:archDrawMode,
    x:bestPt.x,y:bestPt.y,angle:angle,wallId:bestWall.id,wallT:bestT,
    props:JSON.parse(JSON.stringify(archCurrentProps))
  });
  document.getElementById('cMode').textContent=(archDrawMode==='door'?'🚪 Door':'⊞ Window')+' ['+tag+'] placed on wall '+bestWall.tag+' — Click to place more';
  draw();
  return true;
}

// WALL OPENING — snap to nearest wall
if(archDrawMode==='wall_opening'){
  var bestWO=null,bestWOD=80,bestWOPt=null,bestWOT=0;
  ARCH_WALLS.forEach(function(w){
    var dx3=w.p2.x-w.p1.x,dy3=w.p2.y-w.p1.y;var lsq3=dx3*dx3+dy3*dy3;if(lsq3<1)return;
    var t3=Math.max(0.05,Math.min(0.95,((pt.x-w.p1.x)*dx3+(pt.y-w.p1.y)*dy3)/lsq3));
    var px3=w.p1.x+t3*dx3,py3=w.p1.y+t3*dy3;
    var d3=Math.sqrt((pt.x-px3)**2+(pt.y-py3)**2);
    if(d3<bestWOD){bestWOD=d3;bestWO=w;bestWOPt={x:px3,y:py3};bestWOT=t3;}
  });
  if(!bestWO){
    document.getElementById('cMode').textContent='⊟ No wall nearby! Click closer to wall for opening';
    return true;
  }
  svU();
  var woAngle=Math.atan2(bestWO.p2.y-bestWO.p1.y,bestWO.p2.x-bestWO.p1.x);
  var woTag='WO-'+String(archOpeningCounter++).padStart(2,'0');
  ARCH_WINDOWS.push({
    id:Date.now(),tag:woTag,type:'wall_opening',
    x:bestWOPt.x,y:bestWOPt.y,angle:woAngle,wallId:bestWO.id,wallT:bestWOT,
    props:{type:'wall_opening',name:'Wall Opening '+archCurrentProps.w+'×'+archCurrentProps.h+'mm',
      w:archCurrentProps.w,h:archCurrentProps.h,sill:archCurrentProps.sill,frame:'None',code:'NBC',isOpening:true}
  });
  document.getElementById('cMode').textContent='⊟ Wall Opening ['+woTag+'] placed on '+bestWO.tag+' — Click to place more';
  draw();return true;
}
return false;
}

// ═══ ARCH AREA COMPLETION HOOK — when area drawing finishes, store arch data ═══
function archOnAreaComplete(area){
if(!archDrawMode||!archCurrentProps)return;
if(archDrawMode==='floor_area'){
  area._archType='floor';area._archProps=JSON.parse(JSON.stringify(archCurrentProps));
  area._archTag='FL-'+String(archFloorCounter++).padStart(2,'0');
  ARCH_FLOORS.push({id:area.id||Date.now(),tag:area._archTag,areaRef:area,props:area._archProps});
}else if(archDrawMode==='ceiling_area'){
  area._archType='ceiling';area._archProps=JSON.parse(JSON.stringify(archCurrentProps));
  area._archTag='CL-'+String(archCeilCounter++).padStart(2,'0');
  ARCH_CEILINGS.push({id:area.id||Date.now(),tag:area._archTag,areaRef:area,props:area._archProps});
}else if(archDrawMode==='roof_area'){
  area._archType='roof';area._archProps=JSON.parse(JSON.stringify(archCurrentProps));
  area._archTag='RF-'+String(archRoofCounter++).padStart(2,'0');
  ARCH_ROOFS.push({id:area.id||Date.now(),tag:area._archTag,areaRef:area,props:area._archProps});
}else if(archDrawMode==='fc_area'){
  area._archType='falseCeiling';area._archProps=JSON.parse(JSON.stringify(archCurrentProps));
  area._archTag='FC-'+String(archFCCounter++).padStart(2,'0');
  ARCH_FALSECEILS.push({id:area.id||Date.now(),tag:area._archTag,areaRef:area,props:area._archProps});
}else if(archDrawMode==='floor_opening'){
  area._archType='floor_opening';area._archProps=JSON.parse(JSON.stringify(archCurrentProps));
  area._archTag='FO-'+String(archOpeningCounter++).padStart(2,'0');
  area._isOpening=true;
  ARCH_OPENINGS.push({id:area.id||Date.now(),tag:area._archTag,areaRef:area,props:area._archProps});
}else if(archDrawMode==='paint_area'){
  area._archType='paint';area._archProps=JSON.parse(JSON.stringify(archCurrentProps));
  area._archTag='PA-'+String(archPaintCounter++).padStart(2,'0');
  var surface=document.getElementById('archExtra_paintSurface')?.value||'Wall';
  area._archProps.surface=surface;
  ARCH_PAINT_AREAS.push({id:area.id||Date.now(),tag:area._archTag,areaRef:area,props:area._archProps});
}
archDrawMode=null;
}

// ═══════════════════════════════════════════════════════════════════
// ARCH DRAW SHAPE TOOLS — Rectangle, Polygon, Circle, Arc, Ellipse, Pick
// ═══════════════════════════════════════════════════════════════════

function _archShapeClick(pt){
archShapePts.push(pt);
var done=false,wallPts=null,closeLoop=false;
switch(archDrawShape){
  case 'rect':
    done=archShapePts.length>=2;
    if(done){wallPts=_archRectPts();closeLoop=true;}
    break;
  case 'polygon5':
    done=archShapePts.length>=2;
    if(done){wallPts=_archPolygonPts(5);closeLoop=true;}
    break;
  case 'polygon6':
    done=archShapePts.length>=2;
    if(done){wallPts=_archPolygonPts(6);closeLoop=true;}
    break;
  case 'circle':
    done=archShapePts.length>=2;
    if(done){wallPts=_archCirclePts();closeLoop=true;}
    break;
  case 'arc2pt':
    done=archShapePts.length>=3;
    if(done){wallPts=_archArc2PtPts();}
    break;
  case 'arcctr':
    done=archShapePts.length>=3;
    if(done){wallPts=_archArcCtrPts();}
    break;
  case 'arctan':
    done=archShapePts.length>=1;
    if(done){wallPts=_archArcTanPts();}
    break;
  case 'fillet':
    done=archShapePts.length>=2;
    if(done){_archFilletExec();archShapePts=[];draw();return true;}
    break;
  case 'ellipse':
    done=archShapePts.length>=3;
    if(done){wallPts=_archEllipsePts();closeLoop=true;}
    break;
  case 'parellipse':
    done=archShapePts.length>=5;
    if(done){wallPts=_archPartEllipsePts();}
    break;
  case 'pickline':
    _archPickLineExec(pt);archShapePts=[];return true;
  case 'pickface':
    _archPickFaceExec(pt);archShapePts=[];return true;
}
if(!done){_archShapeUpdateStatus();draw();return true;}
if(wallPts&&wallPts.length>=2){_archCreateWallsFromPts(wallPts,closeLoop);}
archShapePts=[];draw();
return true;
}

// ─── Wall builder from ordered points ───
function _archCreateWallsFromPts(pts,closeLoop){
svU();
var pfx=archDrawMode==='wall'?'W-':(archDrawMode==='glazing'?'G-':'P-');
var barHt=document.getElementById('archWallHtBar');
if(barHt)archCurrentProps.height=parseInt(barHt.value)||archCurrentProps.height;
var n=closeLoop?pts.length:pts.length-1;
var ct=0;
for(var i=0;i<n;i++){
  var pa=pts[i],pb=pts[(i+1)%pts.length];
  var len=Math.sqrt((pb.x-pa.x)**2+(pb.y-pa.y)**2);
  if(len<0.5)continue;
  var tag=pfx+String(archWallCounter++).padStart(2,'0');
  ARCH_WALLS.push({id:Date.now()+i,tag:tag,type:archDrawMode,
    p1:{x:pa.x,y:pa.y},p2:{x:pb.x,y:pb.y},
    props:JSON.parse(JSON.stringify(archCurrentProps)),lenPx:len,lenM:len/ppm});
  ct++;
}
var icon=archDrawMode==='wall'?'🧱':archDrawMode==='partition'?'┃':'🪟';
toast(icon+' '+ct+' segments created','ok');
}

// ─── Status bar update for multi-click shapes ───
function _archShapeUpdateStatus(){
var icon=archDrawMode==='wall'?'🧱':archDrawMode==='partition'?'┃':'🪟';
var n=archShapePts.length;
var msgs={
  rect:['Click corner 1','Click opposite corner'][Math.min(n,1)],
  polygon5:['Click center','Click edge point'][Math.min(n,1)],
  polygon6:['Click center','Click edge point'][Math.min(n,1)],
  circle:['Click center','Click radius point'][Math.min(n,1)],
  arc2pt:['Click start','Click end','Click bulge direction'][Math.min(n,2)],
  arcctr:['Click center','Click start','Click end'][Math.min(n,2)],
  arctan:['Click end point (tangent from last wall)'][0],
  fillet:['Click 1st wall','Click 2nd wall'][Math.min(n,1)],
  ellipse:['Click center','Click major axis end','Click minor axis point'][Math.min(n,2)],
  parellipse:['Click center','Click major end','Click minor point','Click start angle','Click end angle'][Math.min(n,4)]
};
var msg=msgs[archDrawShape];
if(msg)document.getElementById('cMode').textContent=icon+' '+archDrawShape.charAt(0).toUpperCase()+archDrawShape.slice(1)+': '+msg+' ('+(n+1)+')'+(orthoMode?' | ORTHO':'');
}

// ─── Rectangle: 2 opposite corners → 4 vertices ───
function _archRectPts(){
var c1=archShapePts[0],c3=archShapePts[1];
return [{x:c1.x,y:c1.y},{x:c3.x,y:c1.y},{x:c3.x,y:c3.y},{x:c1.x,y:c3.y}];
}

// ─── Regular polygon: center + edge point → N vertices ───
function _archPolygonPts(sides){
var cx0=archShapePts[0].x,cy0=archShapePts[0].y;
var dx=archShapePts[1].x-cx0,dy=archShapePts[1].y-cy0;
var r=Math.sqrt(dx*dx+dy*dy);
var startA=Math.atan2(dy,dx);
var pts=[];
for(var i=0;i<sides;i++){
  var a=startA+i*2*Math.PI/sides;
  pts.push({x:cx0+r*Math.cos(a),y:cy0+r*Math.sin(a)});
}
return pts;
}

// ─── Circle: center + radius → N-segment polygon ───
function _archCirclePts(){
var cx0=archShapePts[0].x,cy0=archShapePts[0].y;
var dx=archShapePts[1].x-cx0,dy=archShapePts[1].y-cy0;
var r=Math.sqrt(dx*dx+dy*dy);
var segs=Math.max(24,Math.min(72,Math.round(r*ppm/50)));
var pts=[];
for(var i=0;i<segs;i++){
  var a=i*2*Math.PI/segs;
  pts.push({x:cx0+r*Math.cos(a),y:cy0+r*Math.sin(a)});
}
return pts;
}

// ─── Arc utility: generate polyline along circular arc ───
function _archArcSegments(center,r,a1,a2,dirPt){
var sweep=a2-a1;
// Normalize sweep
if(dirPt){
  var midA=(a1+a2)/2;
  var midP={x:center.x+r*Math.cos(midA),y:center.y+r*Math.sin(midA)};
  var d1=(dirPt.x-midP.x)**2+(dirPt.y-midP.y)**2;
  var altA=midA+Math.PI;
  var altP={x:center.x+r*Math.cos(altA),y:center.y+r*Math.sin(altA)};
  var d2=(dirPt.x-altP.x)**2+(dirPt.y-altP.y)**2;
  if(d2<d1)sweep=sweep>0?sweep-2*Math.PI:sweep+2*Math.PI;
} else {
  // Default CCW
  if(sweep<=0)sweep+=2*Math.PI;
}
if(Math.abs(sweep)<0.01)sweep=2*Math.PI;
var segs=Math.max(8,Math.min(72,Math.round(Math.abs(sweep)*r/(5/(typeof zm!=='undefined'?zm:1)))));
segs=Math.min(segs,72);
var pts=[];
for(var i=0;i<=segs;i++){
  var a=a1+sweep*i/segs;
  pts.push({x:center.x+r*Math.cos(a),y:center.y+r*Math.sin(a)});
}
return pts;
}

// ─── Circumscribed circle center through 3 points ───
function _archCircumCenter(p1,p2,p3){
var ax=p1.x,ay=p1.y,bx=p2.x,by=p2.y,cx0=p3.x,cy0=p3.y;
var D=2*(ax*(by-cy0)+bx*(cy0-ay)+cx0*(ay-by));
if(Math.abs(D)<1e-10)return null;
var ux=((ax*ax+ay*ay)*(by-cy0)+(bx*bx+by*by)*(cy0-ay)+(cx0*cx0+cy0*cy0)*(ay-by))/D;
var uy=((ax*ax+ay*ay)*(cx0-bx)+(bx*bx+by*by)*(ax-cx0)+(cx0*cx0+cy0*cy0)*(bx-ax))/D;
return {x:ux,y:uy};
}

// ─── Two-point arc: start, end, bulge point → arc segments ───
function _archArc2PtPts(){
var p1=archShapePts[0],p2=archShapePts[1],p3=archShapePts[2];
var center=_archCircumCenter(p1,p2,p3);
if(!center)return [p1,p2];
var r=Math.sqrt((p1.x-center.x)**2+(p1.y-center.y)**2);
var a1=Math.atan2(p1.y-center.y,p1.x-center.x);
var a2=Math.atan2(p2.y-center.y,p2.x-center.x);
return _archArcSegments(center,r,a1,a2,p3);
}

// ─── Center-end arc: center, start, end → arc segments ───
function _archArcCtrPts(){
var ctr=archShapePts[0],p1=archShapePts[1],p2=archShapePts[2];
var r=Math.sqrt((p1.x-ctr.x)**2+(p1.y-ctr.y)**2);
var a1=Math.atan2(p1.y-ctr.y,p1.x-ctr.x);
var a2=Math.atan2(p2.y-ctr.y,p2.x-ctr.x);
return _archArcSegments(ctr,r,a1,a2,null);
}

// ─── Tangent arc: end point, tangent from last wall ───
function _archArcTanPts(){
var lastWall=ARCH_WALLS.length?ARCH_WALLS[ARCH_WALLS.length-1]:null;
if(!lastWall){toast('No previous wall for tangent','warn');return [];}
var startPt={x:lastWall.p2.x,y:lastWall.p2.y};
var endPt=archShapePts[0];
var tdx=lastWall.p2.x-lastWall.p1.x,tdy=lastWall.p2.y-lastWall.p1.y;
var tLen=Math.sqrt(tdx*tdx+tdy*tdy);
if(tLen<0.01)return [startPt,endPt];
tdx/=tLen;tdy/=tLen;
// Perpendicular bisector of start-end chord
var mx=(startPt.x+endPt.x)/2,my=(startPt.y+endPt.y)/2;
var cdx=endPt.x-startPt.x,cdy=endPt.y-startPt.y;
// Normal to tangent at start: (-tdy, tdx)
var nx=-tdy,ny=tdx;
// Center lies on line through startPt in direction (nx,ny) AND on perpendicular bisector of chord
// Solve: startPt + t*(nx,ny) = perpBisector intersection
// perpBisector direction: (-cdy, cdx)
var denom=nx*cdx+ny*cdy;
if(Math.abs(denom)<1e-10)return [startPt,endPt]; // Degenerate
var t=((mx-startPt.x)*cdx+(my-startPt.y)*cdy)/denom;
var center={x:startPt.x+t*nx,y:startPt.y+t*ny};
var r=Math.sqrt((startPt.x-center.x)**2+(startPt.y-center.y)**2);
var a1=Math.atan2(startPt.y-center.y,startPt.x-center.x);
var a2=Math.atan2(endPt.y-center.y,endPt.x-center.x);
// Determine direction: the arc should curve away from the tangent
var cross=tdx*(center.y-startPt.y)-tdy*(center.x-startPt.x);
var sweep=a2-a1;
if(cross>0){if(sweep>0)sweep-=2*Math.PI;}
else{if(sweep<0)sweep+=2*Math.PI;}
if(Math.abs(sweep)<0.01)sweep=Math.PI;
var segs=Math.max(8,Math.min(72,Math.round(Math.abs(sweep)*r/(5/(typeof zm!=='undefined'?zm:1)))));
var pts=[];
for(var i=0;i<=segs;i++){
  var a=a1+sweep*i/segs;
  pts.push({x:center.x+r*Math.cos(a),y:center.y+r*Math.sin(a)});
}
return pts;
}

// ─── Fillet: round corner between two walls ───
function _archFilletExec(){
var w1=_archNearestWall(archShapePts[0]);
var w2=_archNearestWall(archShapePts[1]);
if(!w1||!w2||w1.id===w2.id){toast('Select two different walls','warn');return;}
var radiusMm=parseFloat(document.getElementById('archWallRadius')?.value||1000);
var radius=radiusMm/1000*ppm;
_archFilletWalls(w1,w2,radius);
}

function _archNearestWall(pt){
var best=null,bestD=Infinity;
ARCH_WALLS.forEach(function(w){
  var d=_archPtToSeg(pt,w.p1,w.p2);
  if(d<bestD){bestD=d;best=w;}
});
return bestD<50/(typeof zm!=='undefined'?zm:1)?best:null;
}

function _archPtToSeg(p,a,b){
var dx=b.x-a.x,dy=b.y-a.y;
var lenSq=dx*dx+dy*dy;
if(lenSq<0.01)return Math.sqrt((p.x-a.x)**2+(p.y-a.y)**2);
var t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/lenSq));
var proj={x:a.x+t*dx,y:a.y+t*dy};
return Math.sqrt((p.x-proj.x)**2+(p.y-proj.y)**2);
}

function _archFilletWalls(w1,w2,radius){
// Find intersection of wall center lines
var inter=_archLineIntersect(w1.p1,w1.p2,w2.p1,w2.p2);
if(!inter){toast('Walls do not intersect','warn');return;}
// Direction vectors
var d1x=w1.p2.x-w1.p1.x,d1y=w1.p2.y-w1.p1.y;
var l1=Math.sqrt(d1x*d1x+d1y*d1y);d1x/=l1;d1y/=l1;
var d2x=w2.p2.x-w2.p1.x,d2y=w2.p2.y-w2.p1.y;
var l2=Math.sqrt(d2x*d2x+d2y*d2y);d2x/=l2;d2y/=l2;
// Angle bisector to find arc center
var angle=Math.acos(Math.max(-1,Math.min(1,d1x*d2x+d1y*d2y)));
if(Math.abs(angle)<0.01||Math.abs(angle-Math.PI)<0.01){toast('Walls are parallel','warn');return;}
var dist=radius/Math.sin(angle/2);
// Bisector direction
var bx=d1x+d2x,by=d1y+d2y;
var bLen=Math.sqrt(bx*bx+by*by);
if(bLen<0.001){toast('Cannot compute fillet','warn');return;}
bx/=bLen;by/=bLen;
var center={x:inter.x+bx*dist,y:inter.y+by*dist};
// Tangent points on each wall
var t1=((center.x-w1.p1.x)*d1x+(center.y-w1.p1.y)*d1y);
var tan1={x:w1.p1.x+t1*d1x,y:w1.p1.y+t1*d1y};
var t2=((center.x-w2.p1.x)*d2x+(center.y-w2.p1.y)*d2y);
var tan2={x:w2.p1.x+t2*d2x,y:w2.p1.y+t2*d2y};
// Trim walls to tangent points
svU();
// Determine which end of each wall is closer to intersection and trim that end
var d1p1=Math.sqrt((w1.p1.x-inter.x)**2+(w1.p1.y-inter.y)**2);
var d1p2=Math.sqrt((w1.p2.x-inter.x)**2+(w1.p2.y-inter.y)**2);
if(d1p1<d1p2){w1.p1={x:tan1.x,y:tan1.y};}else{w1.p2={x:tan1.x,y:tan1.y};}
var d2p1=Math.sqrt((w2.p1.x-inter.x)**2+(w2.p1.y-inter.y)**2);
var d2p2=Math.sqrt((w2.p2.x-inter.x)**2+(w2.p2.y-inter.y)**2);
if(d2p1<d2p2){w2.p1={x:tan2.x,y:tan2.y};}else{w2.p2={x:tan2.x,y:tan2.y};}
// Recalc lengths
w1.lenPx=Math.sqrt((w1.p2.x-w1.p1.x)**2+(w1.p2.y-w1.p1.y)**2);w1.lenM=w1.lenPx/ppm;
w2.lenPx=Math.sqrt((w2.p2.x-w2.p1.x)**2+(w2.p2.y-w2.p1.y)**2);w2.lenM=w2.lenPx/ppm;
// Create arc segments between tangent points
var a1=Math.atan2(tan1.y-center.y,tan1.x-center.x);
var a2=Math.atan2(tan2.y-center.y,tan2.x-center.x);
var arcPts=_archArcSegments(center,radius,a1,a2,null);
if(arcPts.length>=2){
  var pfx=archDrawMode==='wall'?'W-':(archDrawMode==='glazing'?'G-':'P-');
  var barHt=document.getElementById('archWallHtBar');
  if(barHt)archCurrentProps.height=parseInt(barHt.value)||archCurrentProps.height;
  for(var i=0;i<arcPts.length-1;i++){
    var pa=arcPts[i],pb=arcPts[i+1];
    var len=Math.sqrt((pb.x-pa.x)**2+(pb.y-pa.y)**2);
    if(len<0.5)continue;
    var tag=pfx+String(archWallCounter++).padStart(2,'0');
    ARCH_WALLS.push({id:Date.now()+i,tag:tag,type:archDrawMode,
      p1:{x:pa.x,y:pa.y},p2:{x:pb.x,y:pb.y},
      props:JSON.parse(JSON.stringify(archCurrentProps)),lenPx:len,lenM:len/ppm});
  }
}
toast('Fillet applied: R='+radiusMm+'mm','ok');
}

function _archLineIntersect(p1,p2,p3,p4){
var d1x=p2.x-p1.x,d1y=p2.y-p1.y;
var d2x=p4.x-p3.x,d2y=p4.y-p3.y;
var denom=d1x*d2y-d1y*d2x;
if(Math.abs(denom)<1e-10)return null;
var t=((p3.x-p1.x)*d2y-(p3.y-p1.y)*d2x)/denom;
return {x:p1.x+t*d1x,y:p1.y+t*d1y};
}

// ─── Ellipse utilities ───
function _archPtToLineDistance(pt,lp1,lp2){
var dx=lp2.x-lp1.x,dy=lp2.y-lp1.y;
var len=Math.sqrt(dx*dx+dy*dy);
if(len<0.01)return Math.sqrt((pt.x-lp1.x)**2+(pt.y-lp1.y)**2);
return Math.abs((pt.x-lp1.x)*dy-(pt.y-lp1.y)*dx)/len;
}

function _archEllipseSegments(ctr,rx,ry,rotation,a1,a2,segs){
var pts=[];
var cosR=Math.cos(rotation),sinR=Math.sin(rotation);
var sweep=a2-a1;
if(Math.abs(sweep)<0.01)sweep=2*Math.PI;
for(var i=0;i<=segs;i++){
  var a=a1+sweep*i/segs;
  var ex=rx*Math.cos(a),ey=ry*Math.sin(a);
  pts.push({x:ctr.x+ex*cosR-ey*sinR,y:ctr.y+ex*sinR+ey*cosR});
}
return pts;
}

// ─── Ellipse: center, major end, minor point → closed ───
function _archEllipsePts(){
var ctr=archShapePts[0],majEnd=archShapePts[1],minPt=archShapePts[2];
var dx=majEnd.x-ctr.x,dy=majEnd.y-ctr.y;
var rx=Math.sqrt(dx*dx+dy*dy);
var majAngle=Math.atan2(dy,dx);
var ry=_archPtToLineDistance(minPt,ctr,majEnd);
if(ry<1)ry=1;
var segs=Math.max(24,Math.min(72,Math.round(Math.max(rx,ry)*ppm/50)));
return _archEllipseSegments(ctr,rx,ry,majAngle,0,2*Math.PI,segs);
}

// ─── Partial ellipse: center, major, minor, start angle, end angle ───
function _archPartEllipsePts(){
var ctr=archShapePts[0],majEnd=archShapePts[1],minPt=archShapePts[2];
var dx=majEnd.x-ctr.x,dy=majEnd.y-ctr.y;
var rx=Math.sqrt(dx*dx+dy*dy);
var majAngle=Math.atan2(dy,dx);
var ry=_archPtToLineDistance(minPt,ctr,majEnd);
if(ry<1)ry=1;
var a1=Math.atan2(archShapePts[3].y-ctr.y,archShapePts[3].x-ctr.x)-majAngle;
var a2=Math.atan2(archShapePts[4].y-ctr.y,archShapePts[4].x-ctr.x)-majAngle;
var segs=Math.max(12,Math.min(48,Math.round(Math.max(rx,ry)*ppm/80)));
return _archEllipseSegments(ctr,rx,ry,majAngle,a1,a2,segs);
}

// ─── Pick Lines: click PDF vector → convert to wall ───
function _archPickLineExec(pt){
if(typeof PL_VECTORS==='undefined'||!PL_VECTORS||!PL_VECTORS.length){toast('No PDF vectors — extract vectors first via Build Layout','warn');return;}
var best=null,bestD=30/(typeof zm!=='undefined'?zm:1);
PL_VECTORS.forEach(function(v){
  var d=_archPtToSeg(pt,v.p1,v.p2);
  if(d<bestD){bestD=d;best=v;}
});
if(!best){toast('No line found near click','info');return;}
svU();
var pfx=archDrawMode==='wall'?'W-':(archDrawMode==='glazing'?'G-':'P-');
var tag=pfx+String(archWallCounter++).padStart(2,'0');
var len=Math.sqrt((best.p2.x-best.p1.x)**2+(best.p2.y-best.p1.y)**2);
var barHt=document.getElementById('archWallHtBar');
if(barHt)archCurrentProps.height=parseInt(barHt.value)||archCurrentProps.height;
ARCH_WALLS.push({id:Date.now(),tag:tag,type:archDrawMode,
  p1:{x:best.p1.x,y:best.p1.y},p2:{x:best.p2.x,y:best.p2.y},
  props:JSON.parse(JSON.stringify(archCurrentProps)),lenPx:len,lenM:len/ppm});
toast(tag+' from PDF vector','ok');draw();
}

// ─── Pick Faces: click inside enclosed region → boundary walls ───
function _archPickFaceExec(pt){
if(typeof PL_VECTORS==='undefined'||!PL_VECTORS||!PL_VECTORS.length){toast('No PDF vectors — extract vectors first via Build Layout','warn');return;}
var boundary=_archFindEnclosedBoundary(pt,PL_VECTORS);
if(!boundary||boundary.length<3){toast('No enclosed region found','warn');return;}
_archCreateWallsFromPts(boundary,true);
draw();
}

function _archFindEnclosedBoundary(pt,vectors){
// Find nearest H/V vectors forming a rectangular boundary
var hLines=[],vLines=[];
vectors.forEach(function(v){
  if(!v.visible)return;
  if(v.orient==='H')hLines.push(v);
  else if(v.orient==='V')vLines.push(v);
});
// Find nearest H-line above, below and V-line left, right of pt
var above=null,below=null,left=null,right=null;
var abD=Infinity,blD=Infinity,ltD=Infinity,rtD=Infinity;
hLines.forEach(function(h){
  var minX=Math.min(h.p1.x,h.p2.x),maxX=Math.max(h.p1.x,h.p2.x);
  if(pt.x<minX||pt.x>maxX)return;
  var y=(h.p1.y+h.p2.y)/2;
  if(y<pt.y&&pt.y-y<abD){abD=pt.y-y;above=y;}
  if(y>pt.y&&y-pt.y<blD){blD=y-pt.y;below=y;}
});
vLines.forEach(function(v){
  var minY=Math.min(v.p1.y,v.p2.y),maxY=Math.max(v.p1.y,v.p2.y);
  if(pt.y<minY||pt.y>maxY)return;
  var x=(v.p1.x+v.p2.x)/2;
  if(x<pt.x&&pt.x-x<ltD){ltD=pt.x-x;left=x;}
  if(x>pt.x&&x-pt.x<rtD){rtD=x-pt.x;right=x;}
});
if(above===null||below===null||left===null||right===null)return null;
return [{x:left,y:above},{x:right,y:above},{x:right,y:below},{x:left,y:below}];
}

// ═══ ARCH RENDERING — walls, partitions, glazing, doors, windows, FC grids ═══
function drawArchElements(){
if(typeof ARCH_WALLS==='undefined')return;
if(!ARCH_WALLS.length&&!ARCH_DOORS.length&&!ARCH_WINDOWS.length&&!ARCH_FALSECEILS.length&&!(ARCH_STAIRS&&ARCH_STAIRS.length)&&!(ARCH_OPENINGS&&ARCH_OPENINGS.length)&&!(ARCH_PAINT_AREAS&&ARCH_PAINT_AREAS.length))return;
// Draw floor openings (hatched void)
if(ARCH_OPENINGS)ARCH_OPENINGS.forEach(function(op){
  var area=op.areaRef;if(!area||!area.pts||area.pts.length<3)return;
  cx.save();
  cx.beginPath();area.pts.forEach(function(pt,i){i===0?cx.moveTo(pt.x,pt.y):cx.lineTo(pt.x,pt.y);});cx.closePath();
  cx.fillStyle='rgba(255,255,255,0.9)';cx.fill();
  // Diagonal cross-hatch
  var mnX=Infinity,mnY=Infinity,mxX=-Infinity,mxY=-Infinity;
  area.pts.forEach(function(pt){mnX=Math.min(mnX,pt.x);mnY=Math.min(mnY,pt.y);mxX=Math.max(mxX,pt.x);mxY=Math.max(mxY,pt.y);});
  cx.clip();
  cx.strokeStyle='#D84315';cx.lineWidth=lwMed();
  var step=6/zm;
  for(var hx=mnX-((mxY-mnY));hx<mxX+((mxY-mnY));hx+=step){
    cx.beginPath();cx.moveTo(hx,mnY);cx.lineTo(hx+(mxY-mnY),mxY);cx.stroke();
    cx.beginPath();cx.moveTo(hx,mxY);cx.lineTo(hx+(mxY-mnY),mnY);cx.stroke();
  }
  cx.restore();
  // Border
  cx.strokeStyle='#D84315';cx.lineWidth=2/zm;cx.setLineDash([4/zm,2/zm]);
  cx.beginPath();area.pts.forEach(function(pt,i){i===0?cx.moveTo(pt.x,pt.y):cx.lineTo(pt.x,pt.y);});cx.closePath();cx.stroke();
  cx.setLineDash([]);
  // Label
  var cx2=(mnX+mxX)/2,cy2=(mnY+mxY)/2;
  var fs3=Math.max(3,ductSubLabelSize/zm);
  cx.font='bold '+fs3+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
  var olbl=op.tag+' '+(op.props.label||'Opening');
  var w2=cx.measureText(olbl).width+4/zm;
  cx.fillStyle='rgba(255,255,255,0.9)';cx.fillRect(cx2-w2/2,cy2-fs3/2-1/zm,w2,fs3+2/zm);
  cx.fillStyle='#D84315';cx.fillText(olbl,cx2,cy2);
});
// Draw painting areas (subtle color wash)
if(ARCH_PAINT_AREAS)ARCH_PAINT_AREAS.forEach(function(pa){
  var area=pa.areaRef;if(!area||!area.pts||area.pts.length<3)return;
  cx.save();
  cx.beginPath();area.pts.forEach(function(pt,i){i===0?cx.moveTo(pt.x,pt.y):cx.lineTo(pt.x,pt.y);});cx.closePath();
  cx.fillStyle=pa.props.color||'rgba(255,248,225,0.3)';cx.globalAlpha=0.4;cx.fill();cx.globalAlpha=1;
  cx.strokeStyle='#7B1FA2';cx.lineWidth=1/zm;cx.setLineDash([3/zm,3/zm]);cx.stroke();cx.setLineDash([]);
  cx.restore();
  // Label
  var mnX=Infinity,mnY=Infinity,mxX=-Infinity,mxY=-Infinity;
  area.pts.forEach(function(pt){mnX=Math.min(mnX,pt.x);mnY=Math.min(mnY,pt.y);mxX=Math.max(mxX,pt.x);mxY=Math.max(mxY,pt.y);});
  var cx2=(mnX+mxX)/2,cy2=(mnY+mxY)/2;
  var fs3=Math.max(4,5.5/zm);
  cx.font='bold '+fs3+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
  var plbl=pa.tag+' '+pa.props.name;
  var pw=cx.measureText(plbl).width+4/zm;
  cx.fillStyle='rgba(255,255,255,0.85)';cx.fillRect(cx2-pw/2,cy2-fs3/2-1/zm,pw,fs3+2/zm);
  cx.fillStyle='#7B1FA2';cx.fillText(plbl,cx2,cy2);
  // Area in m²
  var areaSqM=0;
  for(var i=0,j=area.pts.length-1;i<area.pts.length;j=i++){
    areaSqM+=(area.pts[j].x*area.pts[i].y-area.pts[i].x*area.pts[j].y);
  }
  areaSqM=Math.abs(areaSqM/2)/(ppm*ppm);
  var areaLbl=areaSqM.toFixed(2)+' m²';
  cx.font=Math.max(3,ductSubLabelSize/zm)+'px "JetBrains Mono"';
  cx.fillStyle='#9C27B0';cx.fillText(areaLbl,cx2,cy2+fs3);
});
// Draw stairs first (under walls)
if(typeof drawStaircases==='function')drawStaircases();
// Draw walls/partitions/glazing
ARCH_WALLS.forEach(function(w){
  var isSel=(window._selArchWall&&window._selArchWall.id===w.id);
  var dx=w.p2.x-w.p1.x,dy=w.p2.y-w.p1.y;
  var len=Math.sqrt(dx*dx+dy*dy);if(len<1)return;
  var ux=dx/len,uy=dy/len;
  var nx=-uy,ny=ux;
  var thkPx=(w.props.thk||200)/1000*ppm;var half=thkPx/2;
  var tp=w.type||w.props.type;
  var ht=w.props.hatch||'';
  // Wall body — filled rectangle
  cx.save();

  // ─── BASE FILL & STROKE by type ───
  if(tp==='glazing'){
    cx.fillStyle=w.props.color||'rgba(135,206,250,0.3)';
    cx.strokeStyle='#0277BD';cx.lineWidth=1.5/zm;
  }else if(tp==='partition'){
    cx.fillStyle=w.props.color||'#FFFAF0';
    cx.strokeStyle='#5D4037';cx.lineWidth=1/zm;
    // Glass partitions get solid line, others get dashed
    if(ht!=='glass'&&ht!=='alu_glass'&&ht!=='alu_glass_insul')cx.setLineDash([4/zm,3/zm]);
  }else{
    cx.fillStyle=w.props.color||'#A0522D';
    cx.strokeStyle='#3E2723';cx.lineWidth=1.2/zm;
  }
  // Draw wall body shape
  cx.beginPath();
  cx.moveTo(w.p1.x+nx*half,w.p1.y+ny*half);
  cx.lineTo(w.p2.x+nx*half,w.p2.y+ny*half);
  cx.lineTo(w.p2.x-nx*half,w.p2.y-ny*half);
  cx.lineTo(w.p1.x-nx*half,w.p1.y-ny*half);
  cx.closePath();cx.fill();cx.stroke();
  cx.setLineDash([]);

  // ─── ARCHITECTURAL HATCH PATTERNS ───
  cx.save();
  // Clip to wall body
  cx.beginPath();
  cx.moveTo(w.p1.x+nx*half,w.p1.y+ny*half);cx.lineTo(w.p2.x+nx*half,w.p2.y+ny*half);
  cx.lineTo(w.p2.x-nx*half,w.p2.y-ny*half);cx.lineTo(w.p1.x-nx*half,w.p1.y-ny*half);
  cx.closePath();cx.clip();

  if(ht==='brick'){
    // ── BRICK: Alternating stretcher bond coursing ──
    var cH=4/zm; // course height
    var bLen=8/zm; // brick length
    cx.strokeStyle='rgba(62,39,35,0.22)';cx.lineWidth=0.4/zm;
    var row=0;
    for(var ci=0;ci<len+thkPx*2;ci+=cH){
      var offset=(row%2===0)?0:bLen/2;
      // Horizontal course line
      var cx1=w.p1.x-nx*half+ux*(-thkPx)+nx*half+nx*0-ux*thkPx;
      // Simpler approach: draw along wall direction
      for(var bj=-thkPx;bj<len+thkPx;bj+=bLen){
        var bx=w.p1.x+ux*(bj+offset)+nx*(half-ci);
        var by=w.p1.y+uy*(bj+offset)+ny*(half-ci);
        // Vertical mortar joint
        cx.beginPath();cx.moveTo(bx+nx*cH,by+ny*cH);cx.lineTo(bx-nx*cH,by-ny*cH);cx.stroke();
      }
      // Horizontal mortar line
      var hx1=w.p1.x+nx*(half-ci),hy1=w.p1.y+ny*(half-ci);
      var hx2=w.p2.x+nx*(half-ci),hy2=w.p2.y+ny*(half-ci);
      cx.beginPath();cx.moveTo(hx1,hy1);cx.lineTo(hx2,hy2);cx.stroke();
      row++;
    }
  }else if(ht==='block'){
    // ── CONCRETE/AAC BLOCK: Larger coursing with hatching ──
    var bH=6/zm;var bL=12/zm;
    cx.strokeStyle='rgba(50,50,50,0.18)';cx.lineWidth=0.4/zm;
    var brow=0;
    for(var ci2=0;ci2<len+thkPx*2;ci2+=bL){
      var boff=(brow%2===0)?0:bL/2;
      for(var bj2=-thkPx;bj2<len+thkPx;bj2+=bL){
        var bx2=w.p1.x+ux*(bj2+boff)+nx*(half-ci2*bH/bL);
        var by2=w.p1.y+uy*(bj2+boff)+ny*(half-ci2*bH/bL);
        cx.beginPath();cx.moveTo(bx2+nx*bH,by2+ny*bH);cx.lineTo(bx2-nx*bH,by2-ny*bH);cx.stroke();
      }
      brow++;
    }
    // Horizontal lines
    for(var hci=0;hci<thkPx+2;hci+=bH){
      cx.beginPath();
      cx.moveTo(w.p1.x+nx*(half-hci),w.p1.y+ny*(half-hci));
      cx.lineTo(w.p2.x+nx*(half-hci),w.p2.y+ny*(half-hci));cx.stroke();
    }
  }else if(ht==='conc'){
    // ── RCC CONCRETE: Dense stipple dots ──
    cx.fillStyle='rgba(80,80,80,0.2)';
    var dotSp=3/zm;
    for(var di=0;di<len;di+=dotSp){
      for(var dj=-half;dj<half;dj+=dotSp){
        if(Math.random()>0.4){
          var dpx=w.p1.x+ux*di+nx*dj;var dpy=w.p1.y+uy*di+ny*dj;
          cx.beginPath();cx.arc(dpx,dpy,0.4/zm,0,Math.PI*2);cx.fill();
        }
      }
    }
  }else if(ht==='stone'){
    // ── STONE: Irregular coursing with rubble pattern ──
    cx.strokeStyle='rgba(50,50,50,0.2)';cx.lineWidth=lwThin();
    var sH=5/zm;
    for(var si=0;si<thkPx;si+=sH){
      cx.beginPath();cx.moveTo(w.p1.x+nx*(half-si),w.p1.y+ny*(half-si));
      cx.lineTo(w.p2.x+nx*(half-si),w.p2.y+ny*(half-si));cx.stroke();
    }
    for(var sj=0;sj<len;sj+=sH*1.5){
      var sy=sH*(0.5+Math.sin(sj)*0.5);
      cx.beginPath();
      cx.moveTo(w.p1.x+ux*sj+nx*half,w.p1.y+uy*sj+ny*half);
      cx.lineTo(w.p1.x+ux*sj-nx*half,w.p1.y+uy*sj-ny*half);cx.stroke();
    }
  }else if(ht==='steel'){
    // ── CFS/STEEL FRAME: X-pattern ──
    cx.strokeStyle='rgba(70,100,140,0.2)';cx.lineWidth=0.4/zm;
    var xSp=8/zm;
    for(var xi=0;xi<len;xi+=xSp){
      cx.beginPath();cx.moveTo(w.p1.x+ux*xi+nx*half,w.p1.y+uy*xi+ny*half);
      cx.lineTo(w.p1.x+ux*(xi+xSp)-nx*half,w.p1.y+uy*(xi+xSp)-ny*half);cx.stroke();
      cx.beginPath();cx.moveTo(w.p1.x+ux*xi-nx*half,w.p1.y+uy*xi-ny*half);
      cx.lineTo(w.p1.x+ux*(xi+xSp)+nx*half,w.p1.y+uy*(xi+xSp)+ny*half);cx.stroke();
    }
  }else if(ht==='gypsum'||ht==='gypsum_double'||ht==='gypsum_fire'||ht==='gypsum_insul'){
    // ── GYPSUM PARTITION: Two face lines + stud dots ──
    cx.strokeStyle='rgba(120,85,72,0.25)';cx.lineWidth=lwMed();
    // Face board lines (both sides)
    var boardThk=1.5/zm;
    cx.beginPath();cx.moveTo(w.p1.x+nx*(half-boardThk),w.p1.y+ny*(half-boardThk));
    cx.lineTo(w.p2.x+nx*(half-boardThk),w.p2.y+ny*(half-boardThk));cx.stroke();
    cx.beginPath();cx.moveTo(w.p1.x-nx*(half-boardThk),w.p1.y-ny*(half-boardThk));
    cx.lineTo(w.p2.x-nx*(half-boardThk),w.p2.y-ny*(half-boardThk));cx.stroke();
    if(ht==='gypsum_double'){
      // Double board lines
      cx.beginPath();cx.moveTo(w.p1.x+nx*(half-boardThk*2.5),w.p1.y+ny*(half-boardThk*2.5));
      cx.lineTo(w.p2.x+nx*(half-boardThk*2.5),w.p2.y+ny*(half-boardThk*2.5));cx.stroke();
    }
    // Stud markers (at ~600mm centers)
    var studSp=600/1000*ppm;if(studSp<4/zm)studSp=4/zm;
    cx.fillStyle='rgba(120,85,72,0.2)';
    for(var sti=studSp;sti<len;sti+=studSp){
      cx.beginPath();
      cx.moveTo(w.p1.x+ux*sti+nx*(half-boardThk*1.5),w.p1.y+uy*sti+ny*(half-boardThk*1.5));
      cx.lineTo(w.p1.x+ux*sti-nx*(half-boardThk*1.5),w.p1.y+uy*sti-ny*(half-boardThk*1.5));
      cx.lineWidth=1/zm;cx.stroke();
    }
    if(ht==='gypsum_insul'||ht==='gypsum_fire'){
      // Insulation hatching (wavy lines)
      cx.strokeStyle='rgba(255,165,0,0.15)';cx.lineWidth=lwThin();
      for(var iwi=2/zm;iwi<len;iwi+=4/zm){
        var wy=Math.sin(iwi*zm*0.5)*half*0.4;
        cx.beginPath();
        cx.moveTo(w.p1.x+ux*iwi+nx*wy,w.p1.y+uy*iwi+ny*wy);
        cx.lineTo(w.p1.x+ux*(iwi+2/zm)+nx*(-wy),w.p1.y+uy*(iwi+2/zm)+ny*(-wy));cx.stroke();
      }
    }
  }else if(ht==='alu_glass'||ht==='alu_glass_insul'){
    // ── ALUMINIUM GLASS PARTITION: Frame + glass + optional insul ──
    cx.strokeStyle='rgba(70,100,140,0.35)';cx.lineWidth=lwMed();
    // Aluminium frame outer
    cx.beginPath();cx.moveTo(w.p1.x+nx*(half-0.5/zm),w.p1.y+ny*(half-0.5/zm));
    cx.lineTo(w.p2.x+nx*(half-0.5/zm),w.p2.y+ny*(half-0.5/zm));cx.stroke();
    cx.beginPath();cx.moveTo(w.p1.x-nx*(half-0.5/zm),w.p1.y-ny*(half-0.5/zm));
    cx.lineTo(w.p2.x-nx*(half-0.5/zm),w.p2.y-ny*(half-0.5/zm));cx.stroke();
    // Glass center line (thicker, blue)
    cx.strokeStyle='rgba(0,100,200,0.4)';cx.lineWidth=lwMed();
    cx.beginPath();cx.moveTo(w.p1.x,w.p1.y);cx.lineTo(w.p2.x,w.p2.y);cx.stroke();
    // Mullion marks at ~1200mm
    var mullSp=1200/1000*ppm;if(mullSp<6/zm)mullSp=6/zm;
    cx.strokeStyle='rgba(70,100,140,0.3)';cx.lineWidth=1.2/zm;
    for(var mi=mullSp;mi<len;mi+=mullSp){
      cx.beginPath();cx.moveTo(w.p1.x+ux*mi+nx*half,w.p1.y+uy*mi+ny*half);
      cx.lineTo(w.p1.x+ux*mi-nx*half,w.p1.y+uy*mi-ny*half);cx.stroke();
    }
    if(ht==='alu_glass_insul'){
      // Insulation zigzag between glass and frame
      cx.strokeStyle='rgba(255,140,0,0.2)';cx.lineWidth=0.4/zm;
      for(var ai=1/zm;ai<len;ai+=3/zm){
        var az=(ai%(6/zm)<3/zm)?half*0.3:-half*0.3;
        cx.beginPath();cx.moveTo(w.p1.x+ux*ai+nx*az,w.p1.y+uy*ai+ny*az);
        cx.lineTo(w.p1.x+ux*(ai+1.5/zm)+nx*(-az),w.p1.y+uy*(ai+1.5/zm)+ny*(-az));cx.stroke();
      }
    }
  }else if(ht==='glass'){
    // ── PLAIN GLASS: Thick center line only ──
    cx.strokeStyle='rgba(0,120,180,0.5)';cx.lineWidth=1/zm;
    cx.beginPath();cx.moveTo(w.p1.x,w.p1.y);cx.lineTo(w.p2.x,w.p2.y);cx.stroke();
  }else if(ht==='modular'||ht==='modular_insul'){
    // ── DEMOUNTABLE/MODULAR: Dashed center + dotted framing ──
    cx.strokeStyle='rgba(100,100,100,0.25)';cx.lineWidth=lwThin();cx.setLineDash([3/zm,2/zm]);
    cx.beginPath();cx.moveTo(w.p1.x,w.p1.y);cx.lineTo(w.p2.x,w.p2.y);cx.stroke();
    cx.setLineDash([]);
    // Module joint marks
    var modSp=1200/1000*ppm;
    cx.strokeStyle='rgba(100,100,100,0.2)';cx.lineWidth=lwMed();
    for(var mdi=modSp;mdi<len;mdi+=modSp){
      cx.beginPath();cx.moveTo(w.p1.x+ux*mdi+nx*half,w.p1.y+uy*mdi+ny*half);
      cx.lineTo(w.p1.x+ux*mdi-nx*half,w.p1.y+uy*mdi-ny*half);cx.stroke();
    }
    if(ht==='modular_insul'){
      cx.strokeStyle='rgba(255,165,0,0.12)';cx.lineWidth=0.4/zm;
      for(var mii=2/zm;mii<len;mii+=3/zm){
        cx.beginPath();cx.moveTo(w.p1.x+ux*mii+nx*half*0.3,w.p1.y+uy*mii+ny*half*0.3);
        cx.lineTo(w.p1.x+ux*(mii+1.5/zm)-nx*half*0.3,w.p1.y+uy*(mii+1.5/zm)-ny*half*0.3);cx.stroke();
      }
    }
  }else if(ht==='alu_panel'){
    // ── ALUMINIUM OPAQUE PANEL ──
    cx.strokeStyle='rgba(70,100,140,0.25)';cx.lineWidth=lwMed();
    cx.beginPath();cx.moveTo(w.p1.x+nx*(half-1/zm),w.p1.y+ny*(half-1/zm));
    cx.lineTo(w.p2.x+nx*(half-1/zm),w.p2.y+ny*(half-1/zm));cx.stroke();
    cx.beginPath();cx.moveTo(w.p1.x-nx*(half-1/zm),w.p1.y-ny*(half-1/zm));
    cx.lineTo(w.p2.x-nx*(half-1/zm),w.p2.y-ny*(half-1/zm));cx.stroke();
    // Panel hatching (45° lines)
    cx.strokeStyle='rgba(100,130,160,0.12)';cx.lineWidth=0.3/zm;
    var panSp=3/zm;
    for(var pi=0;pi<len+thkPx;pi+=panSp){
      cx.beginPath();cx.moveTo(w.p1.x+ux*pi+nx*half,w.p1.y+uy*pi+ny*half);
      cx.lineTo(w.p1.x+ux*(pi+thkPx)-nx*half,w.p1.y+uy*(pi+thkPx)-ny*half);cx.stroke();
    }
  }else if(ht==='cb'){
    // ── CEMENT BOARD: Similar to gypsum but with cross-hatch ──
    cx.strokeStyle='rgba(100,100,90,0.2)';cx.lineWidth=lwThin();
    cx.beginPath();cx.moveTo(w.p1.x+nx*(half-1/zm),w.p1.y+ny*(half-1/zm));
    cx.lineTo(w.p2.x+nx*(half-1/zm),w.p2.y+ny*(half-1/zm));cx.stroke();
    cx.beginPath();cx.moveTo(w.p1.x-nx*(half-1/zm),w.p1.y-ny*(half-1/zm));
    cx.lineTo(w.p2.x-nx*(half-1/zm),w.p2.y-ny*(half-1/zm));cx.stroke();
    var cbSp=4/zm;
    for(var ci3=0;ci3<len;ci3+=cbSp){
      cx.beginPath();cx.moveTo(w.p1.x+ux*ci3+nx*half*0.6,w.p1.y+uy*ci3+ny*half*0.6);
      cx.lineTo(w.p1.x+ux*(ci3+cbSp)-nx*half*0.6,w.p1.y+uy*(ci3+cbSp)-ny*half*0.6);cx.stroke();
    }
  }else if(ht==='panel'){
    // ── TOILET CUBICLE / THIN PANEL ──
    cx.strokeStyle='rgba(100,120,120,0.3)';cx.lineWidth=lwMed();
    cx.beginPath();cx.moveTo(w.p1.x,w.p1.y);cx.lineTo(w.p2.x,w.p2.y);cx.stroke();
  }else if(ht==='alu_insul'||ht==='alu_insul_fire'){
    // ── ALUMINIUM INSULATED PARTITION: Frame + GP boards + insulation ──
    cx.strokeStyle='rgba(70,100,140,0.35)';cx.lineWidth=lwMed();
    // Aluminium frame edges
    cx.beginPath();cx.moveTo(w.p1.x+nx*(half-0.5/zm),w.p1.y+ny*(half-0.5/zm));
    cx.lineTo(w.p2.x+nx*(half-0.5/zm),w.p2.y+ny*(half-0.5/zm));cx.stroke();
    cx.beginPath();cx.moveTo(w.p1.x-nx*(half-0.5/zm),w.p1.y-ny*(half-0.5/zm));
    cx.lineTo(w.p2.x-nx*(half-0.5/zm),w.p2.y-ny*(half-0.5/zm));cx.stroke();
    // Board lines inner
    var bdThk=1.2/zm;
    cx.strokeStyle='rgba(120,100,80,0.2)';cx.lineWidth=lwThin();
    cx.beginPath();cx.moveTo(w.p1.x+nx*(half-bdThk*2),w.p1.y+ny*(half-bdThk*2));
    cx.lineTo(w.p2.x+nx*(half-bdThk*2),w.p2.y+ny*(half-bdThk*2));cx.stroke();
    cx.beginPath();cx.moveTo(w.p1.x-nx*(half-bdThk*2),w.p1.y-ny*(half-bdThk*2));
    cx.lineTo(w.p2.x-nx*(half-bdThk*2),w.p2.y-ny*(half-bdThk*2));cx.stroke();
    // Insulation zigzag fill (mineral wool)
    cx.strokeStyle=ht==='alu_insul_fire'?'rgba(200,60,60,0.15)':'rgba(255,165,0,0.18)';cx.lineWidth=lwThin();
    for(var aii=1/zm;aii<len;aii+=2.5/zm){
      var azz=(aii%(5/zm)<2.5/zm)?half*0.35:-half*0.35;
      cx.beginPath();cx.moveTo(w.p1.x+ux*aii+nx*azz,w.p1.y+uy*aii+ny*azz);
      cx.lineTo(w.p1.x+ux*(aii+1.2/zm)+nx*(-azz),w.p1.y+uy*(aii+1.2/zm)+ny*(-azz));cx.stroke();
    }
    // Stud marks at 600mm
    var aStudSp=600/1000*ppm;if(aStudSp<4/zm)aStudSp=4/zm;
    cx.strokeStyle='rgba(70,100,140,0.15)';cx.lineWidth=lwMed();
    for(var asi=aStudSp;asi<len;asi+=aStudSp){
      cx.beginPath();cx.moveTo(w.p1.x+ux*asi+nx*(half-bdThk*2.5),w.p1.y+uy*asi+ny*(half-bdThk*2.5));
      cx.lineTo(w.p1.x+ux*asi-nx*(half-bdThk*2.5),w.p1.y+uy*asi-ny*(half-bdThk*2.5));cx.stroke();
    }
  }else if(ht==='alu_half'){
    // ── ALUMINIUM HALF GLASS + HALF PANEL ──
    cx.strokeStyle='rgba(70,100,140,0.35)';cx.lineWidth=0.7/zm;
    // Frame edges
    cx.beginPath();cx.moveTo(w.p1.x+nx*(half-0.5/zm),w.p1.y+ny*(half-0.5/zm));
    cx.lineTo(w.p2.x+nx*(half-0.5/zm),w.p2.y+ny*(half-0.5/zm));cx.stroke();
    cx.beginPath();cx.moveTo(w.p1.x-nx*(half-0.5/zm),w.p1.y-ny*(half-0.5/zm));
    cx.lineTo(w.p2.x-nx*(half-0.5/zm),w.p2.y-ny*(half-0.5/zm));cx.stroke();
    // Lower half: panel hatching
    var halfLen=len/2;
    cx.strokeStyle='rgba(100,130,160,0.12)';cx.lineWidth=0.3/zm;
    for(var hpi=0;hpi<halfLen;hpi+=3/zm){
      cx.beginPath();cx.moveTo(w.p1.x+ux*hpi+nx*half*0.7,w.p1.y+uy*hpi+ny*half*0.7);
      cx.lineTo(w.p1.x+ux*(hpi+thkPx)-nx*half*0.7,w.p1.y+uy*(hpi+thkPx)-ny*half*0.7);cx.stroke();
    }
    // Transom line at mid-point
    cx.strokeStyle='rgba(70,100,140,0.4)';cx.lineWidth=1.5/zm;
    var tmx=w.p1.x+ux*halfLen,tmy=w.p1.y+uy*halfLen;
    cx.beginPath();cx.moveTo(tmx+nx*half,tmy+ny*half);cx.lineTo(tmx-nx*half,tmy-ny*half);cx.stroke();
    // Upper half: glass center line
    cx.strokeStyle='rgba(0,100,200,0.3)';cx.lineWidth=lwMed();
    cx.beginPath();cx.moveTo(w.p1.x+ux*halfLen,w.p1.y+uy*halfLen);cx.lineTo(w.p2.x,w.p2.y);cx.stroke();
  }

  cx.restore();

  // ─── GLAZING center glass lines ───
  if(tp==='glazing'){
    cx.strokeStyle='#01579B';cx.lineWidth=lwMed();
    cx.beginPath();cx.moveTo(w.p1.x,w.p1.y);cx.lineTo(w.p2.x,w.p2.y);cx.stroke();
  }
  // Label
  var mx=(w.p1.x+w.p2.x)/2,my=(w.p1.y+w.p2.y)/2;
  var lblOff=(half+8)/zm;
  var fs=Math.max(4,6/zm);
  cx.font='bold '+fs+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
  var lbl=w.tag+' '+(w.props.thk||'')+'mm';
  var tw=cx.measureText(lbl).width+4/zm;
  cx.fillStyle='rgba(255,255,255,0.9)';cx.fillRect(mx+nx*lblOff-tw/2,my+ny*lblOff-fs/2-1/zm,tw,fs+2/zm);
  cx.fillStyle=tp==='glazing'?'#01579B':tp==='partition'?'#795548':'#3E2723';
  cx.fillText(lbl,mx+nx*lblOff,my+ny*lblOff);
  // Selection highlight
  if(isSel){
    cx.strokeStyle='#2196F3';cx.lineWidth=3/zm;cx.setLineDash([5/zm,3/zm]);
    cx.beginPath();cx.moveTo(w.p1.x+nx*(half+3/zm),w.p1.y+ny*(half+3/zm));
    cx.lineTo(w.p2.x+nx*(half+3/zm),w.p2.y+ny*(half+3/zm));
    cx.lineTo(w.p2.x-nx*(half+3/zm),w.p2.y-ny*(half+3/zm));
    cx.lineTo(w.p1.x-nx*(half+3/zm),w.p1.y-ny*(half+3/zm));
    cx.closePath();cx.stroke();cx.setLineDash([]);
  }
  cx.restore();
});
// Draw doors
ARCH_DOORS.forEach(function(d){
  var wPx=(d.props.w||900)/1000*ppm;
  var cos=Math.cos(d.angle),sin=Math.sin(d.angle);
  var halfW=wPx/2;
  cx.save();cx.translate(d.x,d.y);cx.rotate(d.angle);
  // Door opening (gap in wall)
  cx.fillStyle='#FFFFFF';cx.fillRect(-halfW,-4/zm,wPx,8/zm);
  // Door leaf
  cx.strokeStyle=d.props.color||'#8B4513';cx.lineWidth=2/zm;
  cx.fillStyle='rgba(139,69,19,0.15)';
  if(d.props.cat==='Sliding'){
    cx.setLineDash([3/zm,2/zm]);
    cx.strokeRect(-halfW,-2/zm,wPx*0.6,4/zm);cx.setLineDash([]);
  }else{
    // Swing arc
    var leaves=d.props.leaves||1;
    var leafW=wPx/leaves;
    for(var li=0;li<leaves;li++){
      var lx=-halfW+li*leafW;
      var dir=li%2===0?1:-1;
      cx.beginPath();cx.moveTo(lx,0);cx.lineTo(lx,dir*leafW);cx.stroke();
      cx.beginPath();cx.arc(lx,0,leafW,dir>0?0:Math.PI,dir>0?Math.PI/2:Math.PI*1.5);cx.stroke();
    }
  }
  // Label
  var fs2=Math.max(3,ductSubLabelSize/zm);
  cx.font='bold '+fs2+'px "JetBrains Mono"';cx.textAlign='center';cx.fillStyle='#4E342E';
  cx.fillText(d.tag,0,-10/zm);
  // Fire rating label for fire-rated doors
  if(d.props.fire&&d.props.fire!=='0 Hr'&&d.props.cat==='Fire Rated'){
    cx.font='bold '+Math.max(3,4/zm)+'px "JetBrains Mono"';cx.fillStyle='#D32F2F';
    cx.fillText('🔥'+d.props.fire,0,-10/zm-fs2);
    // Fire-rated door hatching (diagonal lines)
    cx.strokeStyle='rgba(211,47,47,0.25)';cx.lineWidth=lwThin();
    var hStep=3/zm;
    for(var hi=-halfW;hi<halfW;hi+=hStep){
      cx.beginPath();cx.moveTo(hi,-3/zm);cx.lineTo(hi+3/zm,3/zm);cx.stroke();
    }
  }
  // Smoke seal indicator
  if(d.props.smoke){
    cx.strokeStyle='#FF9800';cx.lineWidth=lwMed();cx.setLineDash([1/zm,1/zm]);
    cx.strokeRect(-halfW-2/zm,-5/zm,wPx+4/zm,10/zm);cx.setLineDash([]);
  }
  cx.restore();
});
// Draw windows and wall openings
ARCH_WINDOWS.forEach(function(win){
  var wPx=(win.props.w||1200)/1000*ppm;
  var halfW=wPx/2;
  var isOpening=win.props.isOpening||win.type==='wall_opening';
  var isSelWin=(window._selArchWin&&window._selArchWin.id===win.id);
  cx.save();cx.translate(win.x,win.y);cx.rotate(win.angle);
  if(isOpening){
    // Wall opening — dashed rectangle with X
    cx.strokeStyle='#D84315';cx.lineWidth=1.5/zm;cx.setLineDash([3/zm,2/zm]);
    cx.fillStyle='rgba(255,255,255,0.8)';
    cx.fillRect(-halfW,-4/zm,wPx,8/zm);
    cx.strokeRect(-halfW,-4/zm,wPx,8/zm);
    cx.setLineDash([]);
    // X mark
    cx.strokeStyle='rgba(216,67,21,0.5)';cx.lineWidth=lwMed();
    cx.beginPath();cx.moveTo(-halfW+2/zm,-3/zm);cx.lineTo(halfW-2/zm,3/zm);cx.stroke();
    cx.beginPath();cx.moveTo(-halfW+2/zm,3/zm);cx.lineTo(halfW-2/zm,-3/zm);cx.stroke();
  }else{
    // Normal window frame
    cx.strokeStyle='#00838F';cx.lineWidth=2/zm;
    cx.fillStyle='rgba(135,206,250,0.25)';
    cx.fillRect(-halfW,-3/zm,wPx,6/zm);
    cx.strokeRect(-halfW,-3/zm,wPx,6/zm);
    // Glass lines
    cx.strokeStyle='#0097A7';cx.lineWidth=lwThin();
    cx.beginPath();cx.moveTo(-halfW+2/zm,0);cx.lineTo(halfW-2/zm,0);cx.stroke();
    // Sill indicator triangles
    var tkSz=3/zm;
    cx.fillStyle='#00838F';
    cx.beginPath();cx.moveTo(-halfW,tkSz);cx.lineTo(-halfW+tkSz,0);cx.lineTo(-halfW,-tkSz);cx.closePath();cx.fill();
    cx.beginPath();cx.moveTo(halfW,tkSz);cx.lineTo(halfW-tkSz,0);cx.lineTo(halfW,-tkSz);cx.closePath();cx.fill();
  }
  // Label
  var fs3=Math.max(3,ductSubLabelSize/zm);
  cx.font='bold '+fs3+'px "JetBrains Mono"';cx.textAlign='center';
  cx.fillStyle=isOpening?'#D84315':'#006064';
  cx.fillText(win.tag,0,-8/zm);
  // Selection highlight
  if(isSelWin){
    cx.strokeStyle='#2196F3';cx.lineWidth=2.5/zm;cx.setLineDash([4/zm,2/zm]);
    cx.strokeRect(-halfW-3/zm,-7/zm,wPx+6/zm,14/zm);cx.setLineDash([]);
  }
  cx.restore();
});
// Draw False Ceiling grids
ARCH_FALSECEILS.forEach(function(fc){
  var area=fc.areaRef;if(!area||!area.pts||area.pts.length<3)return;
  var props=fc.props;
  // Find bounding box of area
  var mnX=Infinity,mnY=Infinity,mxX=-Infinity,mxY=-Infinity;
  area.pts.forEach(function(pt){mnX=Math.min(mnX,pt.x);mnY=Math.min(mnY,pt.y);mxX=Math.max(mxX,pt.x);mxY=Math.max(mxY,pt.y);});
  cx.save();
  // Clip to area shape
  cx.beginPath();area.pts.forEach(function(pt,i){i===0?cx.moveTo(pt.x,pt.y):cx.lineTo(pt.x,pt.y);});cx.closePath();cx.clip();
  // Fill background
  cx.fillStyle=props.color||'#F5F5F5';cx.globalAlpha=0.6;
  cx.fillRect(mnX,mnY,mxX-mnX,mxY-mnY);cx.globalAlpha=1.0;
  // Draw grid lines for Grid type ceiling
  if(props.gridW>0&&props.cat==='Grid'){
    var gW=props.gridW/1000*ppm;
    var gH=(props.gridH||props.gridW)/1000*ppm;
    // ★ 90° rotation: swap gW and gH
    if(props.fcAngle===90){var tmp=gW;gW=gH;gH=tmp;}
    if(gW>2&&gH>2){ // Only draw if grid is visible
      // T-bar main grid (thicker)
      cx.strokeStyle='rgba(80,80,80,0.45)';cx.lineWidth=Math.max(1.5/zm,0.5);
      for(var gx=mnX;gx<=mxX;gx+=gW){cx.beginPath();cx.moveTo(gx,mnY);cx.lineTo(gx,mxY);cx.stroke();}
      for(var gy=mnY;gy<=mxY;gy+=gH){cx.beginPath();cx.moveTo(mnX,gy);cx.lineTo(mxX,gy);cx.stroke();}
      // Cross marks at grid intersections for better visibility
      cx.fillStyle='rgba(80,80,80,0.3)';
      var crossSz=Math.max(1.5/zm,0.3);
      for(var gx2=mnX;gx2<=mxX;gx2+=gW){
        for(var gy2=mnY;gy2<=mxY;gy2+=gH){
          cx.fillRect(gx2-crossSz,gy2-crossSz,crossSz*2,crossSz*2);
        }
      }
    }
  }
  // ★ Draw baffle/louvre/blind lines — with direction support (V/H/D1/D2/R)
  if(props.cat==='Baffle'||props.cat==='Louvre'||props.cat==='Blind'||(props.cat==='Metal'&&props.baffleGap)){
    var bW=(props.baffleW||props.gridW||80)/1000*ppm;
    var bGap=(props.baffleGap||50)/1000*ppm;
    var bStep=bW+bGap;
    var bDir=props.baffleDir||'V';
    // ★ 90° rotation: swap V↔H directions
    if(props.fcAngle===90){if(bDir==='V')bDir='H';else if(bDir==='H')bDir='V';}
    var bMat=props.baffleMat||'';
    // Set color based on material
    var bCol=bMat==='Wood'?'rgba(139,90,43,0.45)':bMat==='Aluminium'?'rgba(100,100,110,0.45)':'rgba(0,0,0,0.35)';
    var bColFill=bMat==='Wood'?'rgba(210,166,121,0.5)':bMat==='Aluminium'?'rgba(180,180,190,0.4)':'rgba(150,150,150,0.35)';
    if(bStep>1){
      cx.strokeStyle=bCol;cx.lineWidth=Math.max(bW*0.9,1/zm);
      if(bDir==='V'){
        // Vertical baffles — lines running N-S
        for(var bx=mnX+bW/2;bx<=mxX;bx+=bStep){cx.beginPath();cx.moveTo(bx,mnY);cx.lineTo(bx,mxY);cx.stroke();}
      }else if(bDir==='H'){
        // Horizontal baffles — lines running E-W
        for(var by=mnY+bW/2;by<=mxY;by+=bStep){cx.beginPath();cx.moveTo(mnX,by);cx.lineTo(mxX,by);cx.stroke();}
      }else if(bDir==='D1'){
        // Diagonal 45° baffles
        var diagSpan=Math.max(mxX-mnX,mxY-mnY)*1.5;
        for(var bd=0;bd<=diagSpan*2;bd+=bStep){var dOff=bd-diagSpan;cx.beginPath();cx.moveTo(mnX+dOff,mnY);cx.lineTo(mnX+dOff+(mxY-mnY),mxY);cx.stroke();}
      }else if(bDir==='D2'){
        // Diagonal 135° baffles
        var diagSpan2=Math.max(mxX-mnX,mxY-mnY)*1.5;
        for(var bd2=0;bd2<=diagSpan2*2;bd2+=bStep){var dOff2=bd2-diagSpan2;cx.beginPath();cx.moveTo(mnX+dOff2,mxY);cx.lineTo(mnX+dOff2+(mxY-mnY),mnY);cx.stroke();}
      }else if(bDir==='R'){
        // ★ RADIAL baffles — lines radiating from center (like image 1 & 4)
        var rcx=(mnX+mxX)/2,rcy=(mnY+mxY)/2;
        var maxR=Math.sqrt(Math.pow(mxX-mnX,2)+Math.pow(mxY-mnY,2))/2*1.3;
        // Calculate angular step based on gap at perimeter
        var perimGap=bGap;var angStep=Math.atan2(perimGap,maxR);
        if(angStep<0.01)angStep=0.01;
        for(var ang=0;ang<Math.PI*2;ang+=angStep){
          cx.beginPath();cx.moveTo(rcx,rcy);cx.lineTo(rcx+Math.cos(ang)*maxR,rcy+Math.sin(ang)*maxR);cx.stroke();
        }
        // Draw center hub circle
        cx.lineWidth=Math.max(1.5/zm,0.5);cx.beginPath();cx.arc(rcx,rcy,8/zm,0,Math.PI*2);cx.stroke();
      }
      // Shadow effect for depth perception on baffles
      if(bDir!=='R'){
        cx.strokeStyle=bMat==='Wood'?'rgba(100,60,20,0.12)':'rgba(0,0,0,0.08)';
        cx.lineWidth=Math.max(bW*0.3,0.5/zm);
        if(bDir==='V'){for(var bx2=mnX+bW/2+bW*0.5;bx2<=mxX;bx2+=bStep){cx.beginPath();cx.moveTo(bx2,mnY);cx.lineTo(bx2,mxY);cx.stroke();}}
        else if(bDir==='H'){for(var by2=mnY+bW/2+bW*0.5;by2<=mxY;by2+=bStep){cx.beginPath();cx.moveTo(mnX,by2);cx.lineTo(mxX,by2);cx.stroke();}}
      }
    }
  }
  // Open Cell grid
  if(props.cat==='Special'&&props.gridW>0&&props.gridH>0){
    var ocW=props.gridW/1000*ppm;var ocH=props.gridH/1000*ppm;
    if(ocW>1&&ocH>1){
      cx.strokeStyle='rgba(0,0,0,0.25)';cx.lineWidth=Math.max(0.8/zm,0.3);
      for(var ox=mnX;ox<=mxX;ox+=ocW){cx.beginPath();cx.moveTo(ox,mnY);cx.lineTo(ox,mxY);cx.stroke();}
      for(var oy=mnY;oy<=mxY;oy+=ocH){cx.beginPath();cx.moveTo(mnX,oy);cx.lineTo(mxX,oy);cx.stroke();}
    }
  }
  // Metal strip ceiling
  if(props.cat==='Metal'&&!props.baffleGap&&props.gridW>0){
    var msW=props.gridW/1000*ppm;
    if(msW>1){
      cx.strokeStyle='rgba(100,100,100,0.3)';cx.lineWidth=Math.max(1/zm,0.4);
      if(props.fcAngle===90){
        for(var my3=mnY;my3<=mxY;my3+=msW){cx.beginPath();cx.moveTo(mnX,my3);cx.lineTo(mxX,my3);cx.stroke();}
      }else{
        for(var mx2=mnX;mx2<=mxX;mx2+=msW){cx.beginPath();cx.moveTo(mx2,mnY);cx.lineTo(mx2,mxY);cx.stroke();}
      }
    }
  }
  // Gypsum - plain (no grid, just outline border)
  if(props.cat==='Gypsum'){
    cx.strokeStyle='rgba(100,80,60,0.2)';cx.lineWidth=Math.max(0.8/zm,0.3);cx.setLineDash([4/zm,4/zm]);
    cx.strokeRect(mnX+2/zm,mnY+2/zm,(mxX-mnX)-4/zm,(mxY-mnY)-4/zm);cx.setLineDash([]);
  }
  cx.restore();
  // FC border outline (outside clip)
  cx.save();cx.strokeStyle='#4527A0';cx.lineWidth=Math.max(1.5/zm,0.5);cx.setLineDash([4/zm,2/zm]);
  cx.beginPath();area.pts.forEach(function(pt,i){i===0?cx.moveTo(pt.x,pt.y):cx.lineTo(pt.x,pt.y);});cx.closePath();cx.stroke();
  cx.setLineDash([]);cx.restore();
  // FC Label with elevation
  var cx2=(mnX+mxX)/2,cy2=(mnY+mxY)/2;
  var fs4=Math.max(3,ductSubLabelSize/zm);
  cx.font='bold '+fs4+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';
  var fcLbl=fc.tag+' '+props.name;
  // Elevation label only — area removed (use cross-window selection area instead)
  var elevLbl='EL: '+(props.fcHeight||ARCH_FLOOR_HT.clearHeight)+'mm'+(props.fcAngle===90?' | 90°':'');
  // Baffle info line
  var baffleLbl='';
  if(props.cat==='Baffle'){
    var dirNames={V:'↕N-S',H:'↔E-W',D1:'↗45°',D2:'↘135°',R:'✦Radial'};
    baffleLbl=(props.baffleMat||'')+' '+(props.baffleW||'')+'×'+(props.baffleH||'')+'mm | Gap: '+(props.baffleGap||50)+'mm | '+(dirNames[props.baffleDir]||'↕N-S');
  }else if(props.cat==='Grid'){
    baffleLbl=props.gridW+'×'+props.gridH+'mm | '+props.tee;
  }
  var allLbls=[fcLbl,elevLbl];if(baffleLbl)allLbls.push(baffleLbl);
  var ftw=0;allLbls.forEach(function(l){ftw=Math.max(ftw,cx.measureText(l).width);});ftw+=10/zm;
  var lblH=fs4*allLbls.length+6/zm;
  cx.fillStyle='rgba(255,255,255,0.92)';cx.fillRect(cx2-ftw/2,cy2-lblH/2,ftw,lblH);
  cx.strokeStyle=props.cat==='Baffle'?'#5D4037':'#4527A0';cx.lineWidth=lwThin();cx.strokeRect(cx2-ftw/2,cy2-lblH/2,ftw,lblH);
  cx.fillStyle='#4527A0';cx.fillText(fcLbl,cx2,cy2-lblH/2+fs4*0.7);
  cx.fillStyle='#7B1FA2';cx.font=Math.max(4,5.5/zm)+'px "JetBrains Mono"';
  cx.fillText(elevLbl,cx2,cy2-lblH/2+fs4*1.7);
  if(baffleLbl){cx.fillStyle=props.cat==='Baffle'?'#5D4037':'#546E7A';cx.fillText(baffleLbl,cx2,cy2-lblH/2+fs4*2.7);}
});
}

// ═══ SCHEDULE & BOQ ═══
// ═══════════════════════════════════════════════════════════════════
// ═══ VISIBILITY GRAPHICS (VG) — Service Layer Toggle Panel ═══
// ═══════════════════════════════════════════════════════════════════
var _vgLayers={
  UPS_POWER:{name:'UPS Power',icon:'🔋',active:true,col:'#E91E63',filter:function(sk){return (SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType]||{}).sys==='UPS'||sk._sys==='UPS';}},
  RAW_POWER:{name:'Raw Power',icon:'⚡',active:true,col:'#FF5722',filter:function(sk){return (SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType]||{}).sys==='RAW'||sk._sys==='RAW';}},
  LTG:{name:'Lighting',icon:'💡',active:true,col:'#FFC107',filter:function(sk){return !!LIGHT_DB[sk.skType];}},
  RACEWAY:{name:'Raceways',icon:'〰',active:true,col:'#795548'},
  CABLE_TRAY:{name:'Cable Trays',icon:'⊟',active:true,col:'#607D8B'},
  HVAC:{name:'HVAC',icon:'❄',active:true,col:'#2196F3'},
  PLUMBING:{name:'Plumbing',icon:'🔧',active:true,col:'#00BCD4'},
  FIRE:{name:'Fire Protection',icon:'🔥',active:true,col:'#D50000'},
  FAS:{name:'FAS (Fire Alarm)',icon:'🔔',active:true,col:'#C62828',filter:function(d){return d.cat==='FAS';}},
  PA:{name:'PA System',icon:'🔊',active:true,col:'#1565C0',filter:function(d){return d.cat==='PA';}},
  CCTV:{name:'CCTV',icon:'📹',active:true,col:'#6A1B9A',filter:function(d){return d.cat==='CCTV';}},
  WIFI:{name:'WiFi / SCS',icon:'📡',active:true,col:'#00838F',filter:function(d){return d.cat==='SCS';}},
  ACS:{name:'Access Control',icon:'🔒',active:true,col:'#455A64',filter:function(d){return d.cat==='ACS';}},
  ARCH:{name:'Architecture',icon:'🏗',active:true,col:'#5D4037'}
};

var _vgPresets={
  MEP_ALL:{name:'🔧 MEP All',layers:['UPS_POWER','RAW_POWER','LTG','RACEWAY','CABLE_TRAY','HVAC','PLUMBING','FIRE','FAS','PA','CCTV','WIFI','ACS','ARCH']},
  ELEC_ONLY:{name:'⚡ Electrical Only',layers:['UPS_POWER','RAW_POWER','LTG','RACEWAY','CABLE_TRAY']},
  UPS_ONLY:{name:'🔋 UPS Power Only',layers:['UPS_POWER','RACEWAY']},
  RAW_ONLY:{name:'⚡ Raw Power Only',layers:['RAW_POWER','RACEWAY']},
  LTG_ONLY:{name:'💡 Lighting Only',layers:['LTG']},
  HVAC_ONLY:{name:'❄ HVAC Only',layers:['HVAC']},
  FIRE_ALL:{name:'🔥 Fire (Sprinkler+FAS)',layers:['FIRE','FAS']},
  FAS_ONLY:{name:'🔔 FAS Only',layers:['FAS']},
  PA_ONLY:{name:'🔊 PA Only',layers:['PA']},
  CCTV_ONLY:{name:'📹 CCTV Only',layers:['CCTV']},
  WIFI_ONLY:{name:'📡 WiFi Only',layers:['WIFI']},
  LV_ALL:{name:'🔒 All LV (FAS+PA+CCTV+WiFi+ACS)',layers:['FAS','PA','CCTV','WIFI','ACS']},
  PLUMB_ONLY:{name:'🔧 Plumbing Only',layers:['PLUMBING']},
  ARCH_ONLY:{name:'🏗 Architecture Only',layers:['ARCH']}
};

function showVGPanel(){
var ex=document.getElementById('vgPanelPop');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='vgPanelPop';
pop.style.cssText='position:fixed;top:80px;right:12px;z-index:1000003;background:#fff;border:2px solid #1565C0;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.35);font-family:Outfit;width:280px;max-height:85vh;overflow-y:auto';
var h='<div style="background:linear-gradient(135deg,#0D47A1,#1565C0);color:#fff;padding:10px 14px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<div><span style="font-weight:800;font-size:0.88rem">\u{1F441} Visibility Graphics</span><br>';
h+='<span style="font-size:0.55rem;opacity:0.8">Toggle service layers on/off</span></div>';
h+='<button onclick="this.closest(\'#vgPanelPop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:3px 10px;cursor:pointer;font-weight:700">\u2715</button></div>';
// Presets
h+='<div style="padding:8px 12px;background:#E3F2FD;border-bottom:1px solid #90CAF9">';
h+='<div style="font-weight:700;font-size:0.65rem;color:#1565C0;margin-bottom:4px">\u{1F3AF} Quick Presets:</div>';
h+='<div style="display:flex;flex-wrap:wrap;gap:3px">';
Object.keys(_vgPresets).forEach(function(pk){
var pr=_vgPresets[pk];
h+='<button onclick="_vgApplyPreset(\''+pk+'\')" style="padding:3px 6px;border:1px solid #90CAF9;border-radius:4px;background:#fff;cursor:pointer;font-size:0.52rem;font-weight:600;white-space:nowrap" title="Show only: '+pr.layers.join(', ')+'">'+pr.name+'</button>';
});
h+='</div></div>';
// Layer toggles
h+='<div style="padding:8px 12px">';
Object.keys(_vgLayers).forEach(function(lk){
var ly=_vgLayers[lk];
h+='<label style="display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid #f0f0f0;cursor:pointer" onclick="_vgToggle(\''+lk+'\')">';
h+='<input type="checkbox" id="vg_'+lk+'" '+(ly.active?'checked':'')+' style="accent-color:'+ly.col+'">';
h+='<span style="width:20px;text-align:center">'+ly.icon+'</span>';
h+='<span style="flex:1;font-size:0.68rem;font-weight:'+(ly.active?'700':'400')+';color:'+(ly.active?ly.col:'#999')+'">'+ly.name+'</span>';
h+='<span style="width:8px;height:8px;border-radius:50%;background:'+(ly.active?ly.col:'#ddd')+'"></span>';
h+='</label>';
});
h+='</div>';
// Actions
h+='<div style="padding:8px 12px;background:#f5f5f5;border-top:1px solid #eee;display:flex;gap:4px">';
h+='<button onclick="_vgShowAll()" style="flex:1;padding:5px;background:#4CAF50;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.6rem">\u{1F441} Show All</button>';
h+='<button onclick="_vgHideAll()" style="flex:1;padding:5px;background:#C62828;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.6rem">\u{1F6AB} Hide All</button>';
h+='<button onclick="_vgInvert()" style="flex:1;padding:5px;background:#FF9800;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.6rem">\u{1F504} Invert</button>';
h+='</div>';
pop.innerHTML=h;document.body.appendChild(pop);
}

function _vgToggle(lk){
_vgLayers[lk].active=!_vgLayers[lk].active;
var cb=document.getElementById('vg_'+lk);if(cb)cb.checked=_vgLayers[lk].active;
_vgApplyFilters();showVGPanel();
}

function _vgApplyPreset(pk){
var pr=_vgPresets[pk];if(!pr)return;
Object.keys(_vgLayers).forEach(function(lk){_vgLayers[lk].active=pr.layers.indexOf(lk)>=0;});
_vgApplyFilters();showVGPanel();
document.getElementById('cMode').textContent='\u{1F441} VG: '+pr.name+' — '+pr.layers.length+' layers active';
}

function _vgShowAll(){Object.keys(_vgLayers).forEach(function(lk){_vgLayers[lk].active=true;});_vgApplyFilters();showVGPanel();}
function _vgHideAll(){Object.keys(_vgLayers).forEach(function(lk){_vgLayers[lk].active=false;});_vgApplyFilters();showVGPanel();}
function _vgInvert(){Object.keys(_vgLayers).forEach(function(lk){_vgLayers[lk].active=!_vgLayers[lk].active;});_vgApplyFilters();showVGPanel();}

function _vgApplyFilters(){
// Hide/unhide elements based on VG layer settings
_hiddenSets.sockets.clear();_hiddenSets.dbs.clear();_hiddenSets.lvDevices.clear();
_hiddenSets.ducts.clear();_hiddenSets.pipes.clear();_hiddenSets.fixtures.clear();
_hiddenSets.fittings.clear();_hiddenSets.valves.clear();_hiddenSets.sprinklers.clear();
_hiddenSets.vrfItems.clear();_hiddenSets.raceways.clear();_hiddenSets.jboxes.clear();
_hiddenSets.switches.clear();_hiddenSets.ctrays.clear();_hiddenSets.trunks.clear();_hiddenSets.plumbFix.clear();

// Sockets: filter by system
if(typeof EL_SOCKETS!=='undefined')EL_SOCKETS.forEach(function(sk){
var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType]||{};
var sys=info.sys||sk._sys||'RAW';
var isLight=!!LIGHT_DB[sk.skType];
if(isLight&&!_vgLayers.LTG.active){_hiddenSets.sockets.add(sk.id);return;}
if(!isLight&&sys==='UPS'&&!_vgLayers.UPS_POWER.active){_hiddenSets.sockets.add(sk.id);return;}
if(!isLight&&sys!=='UPS'&&!_vgLayers.RAW_POWER.active){_hiddenSets.sockets.add(sk.id);return;}
});
// DBs: hide if both UPS and RAW are off
if(typeof EL_DBS!=='undefined'&&!_vgLayers.UPS_POWER.active&&!_vgLayers.RAW_POWER.active&&!_vgLayers.LTG.active){
EL_DBS.forEach(function(db){_hiddenSets.dbs.add(db.id);});
}
// Raceways
if(typeof EL_RACEWAYS!=='undefined'&&!_vgLayers.RACEWAY.active){
EL_RACEWAYS.forEach(function(rw){_hiddenSets.raceways.add(rw.id);});
}
// Cable trays
if(typeof EL_CTRAYS!=='undefined'&&!_vgLayers.CABLE_TRAY.active){
EL_CTRAYS.forEach(function(ct){_hiddenSets.ctrays.add(ct.id);});
}
// LV Devices: filter by cat
if(typeof LV_DEVICES!=='undefined')LV_DEVICES.forEach(function(d){
if(d.cat==='FAS'&&!_vgLayers.FAS.active){_hiddenSets.lvDevices.add(d.id);return;}
if(d.cat==='PA'&&!_vgLayers.PA.active){_hiddenSets.lvDevices.add(d.id);return;}
if(d.cat==='CCTV'&&!_vgLayers.CCTV.active){_hiddenSets.lvDevices.add(d.id);return;}
if(d.cat==='SCS'&&!_vgLayers.WIFI.active){_hiddenSets.lvDevices.add(d.id);return;}
if(d.cat==='ACS'&&!_vgLayers.ACS.active){_hiddenSets.lvDevices.add(d.id);return;}
});
// HVAC ducts & items
if(!_vgLayers.HVAC.active){
D.forEach(function(d){_hiddenSets.ducts.add(d.id);});
IT.forEach(function(it){_hiddenSets.fixtures.add(it.id);});
}
// Plumbing pipes
if(!_vgLayers.PLUMBING.active){
PP.forEach(function(p){if(!p.sys||!p.sys.startsWith('FS'))_hiddenSets.pipes.add(p.id);});
PV.forEach(function(v){if(!v._fireValve)_hiddenSets.valves.add(v.id);});
PF.forEach(function(f){_hiddenSets.fittings.add(f.id);});
}
// Fire protection
if(!_vgLayers.FIRE.active){
PP.forEach(function(p){if(p.sys&&p.sys.startsWith('FS'))_hiddenSets.pipes.add(p.id);});
PV.forEach(function(v){if(v._fireValve)_hiddenSets.sprinklers.add(v.id);});
if(typeof PX!=='undefined')PX.forEach(function(px){_hiddenSets.sprinklers.add(px.id);});
}
// VRF
if(typeof _vgLayers.VRF!=='undefined'&&!_vgLayers.VRF.active&&typeof VRF_ITEMS!=='undefined'){
VRF_ITEMS.forEach(function(v){_hiddenSets.vrfItems.add(v.id);});
}
_updateHiddenBadge();draw();
}

// ═══════════════════════════════════════════════════════════════════
// ═══ M-COPY — Multi-Copy for MEP Fixtures (Dotted Line Preview) ═══
// ═══════════════════════════════════════════════════════════════════
var _mCopyMode=false;
var _mCopySource=null; // The element being copied
var _mCopyType=''; // 'socket','lv','fixture'
var _mCopyCount=0;

function startMCopy(){
// Get source from current selection — support ALL element types
if(window._clickSock){
_mCopySource=window._clickSock;_mCopyType='socket';
}else if(window._ctxLVDevice){
_mCopySource=window._ctxLVDevice;_mCopyType='lv';
}else if(selEl||selIT||selTx||selPP||selPV||selPX||selGT||selLS||selRS||selFA||selPD||window._selRaceway||window._selCtray||window._selTrunk||window._selJbox||window._selElecSocket||window._selArchWall||window._selArchDoor||window._selArchWin||window._selArchStair){
// Use general copy+paste for multi-copy of any single selected element
doCopy();
_mCopyMode=true;_mCopyType='general';_mCopyCount=0;_mCopySource={x:0,y:0};
document.getElementById('cMode').textContent='\u{1F4CB} M-Copy: Click to place copies | ESC=Done | Copies: 0';
draw();return;
}else if((_ms("ducts"))||(_ms("items"))||(_ms("texts"))||(multiSel.pipes&&(_ms("pipes")))||(multiSel.raceways&&(_ms("raceways")))||(multiSel.ctrays&&(_ms("ctrays")))||(multiSel.trunks&&(_ms("trunks")))||(multiSel.jboxes&&(_ms("jboxes")))||(multiSel.elSockets&&(_ms("elSockets")))||(multiSel.lvDevices&&(_ms("lvDevices")))){
// Multi-select: copy all then paste
doCopy();
_mCopyMode=true;_mCopyType='general';_mCopyCount=0;_mCopySource={x:0,y:0};
document.getElementById('cMode').textContent='\u{1F4CB} M-Copy: Click to place '+_getTotalMultiSel()+' items | ESC=Done';
draw();return;
}else{
alert('Select element(s) first, then press M for Multi-Copy.');return;
}
_mCopyMode=true;_mCopyCount=0;
document.getElementById('cMode').textContent='\u{1F4CB} M-Copy: Click to place copies of '+(SOCKET_DB[_mCopySource.skType]||LIGHT_DB[_mCopySource.skType]||{name:_mCopySource.tag||'device'}).name+' | ESC=Done | Copies: 0';
draw();
}

function _getTotalMultiSel(){
var ct=0;['ducts','items','texts','pipes','valves','fixtures','fittings','risers','flowArrows','pipeDrops','grease','lifting','vrfItems','elSockets','lvDevices','raceways','ctrays','trunks','jboxes','archWalls','archDoors','archWindows','archStairs','archFalseceils'].forEach(function(k){ct+=(multiSel[k]?multiSel[k].length:0);});
return ct;
}

function _mCopyHandleClick(p){
if(!_mCopyMode||!_mCopySource)return false;
svU();
var snap=oSnap(p.x,p.y,20);var pt=snap?{x:snap.x,y:snap.y}:{x:p.x,y:p.y};
if(_mCopyType==='general'){
// General multi-copy: paste at click point using existing CB
if(!CB)return false;
// For first click, set the paste offset origin
if(!_mCopySource._baseSet){
_mCopySource._baseSet=true;_mCopySource._bx=pt.x;_mCopySource._by=pt.y;
}
// Use doPaste logic - set isPaste and simulate click
var _saveTool=tool;tool={t:'paste'};
// Trigger paste at point
var ox=pt.x,oy=pt.y;var ct=0;
if(CB.t==='multi'){
if(CB.ducts&&CB.ducts.length){var rd=CB.ducts[0];var ddx=ox-rd.start.x,ddy=oy-rd.start.y;
CB.ducts.forEach(function(cd){D.push({...cd,id:Date.now()+ct,tag:gTag(cd.type),start:{x:cd.start.x+ddx,y:cd.start.y+ddy},end:{x:cd.end.x+ddx,y:cd.end.y+ddy}});ct++;});}
if(CB.items&&CB.items.length){var ri=CB.items[0];var dix=ox-ri.x,diy=oy-ri.y;
CB.items.forEach(function(ci){IT.push({...ci,id:Date.now()+ct,tag:(ITEM_DEFS[ci.tp]?.px||'IT')+'-'+String(iCtr++).padStart(2,'0'),x:ci.x+dix,y:ci.y+diy});ct++;});}
if(CB.texts&&CB.texts.length){var rtx=CB.texts[0];var dtxx=ox-rtx.x,dtxy=oy-rtx.y;
CB.texts.forEach(function(ct2){TX.push({...ct2,id:Date.now()+ct,x:ct2.x+dtxx,y:ct2.y+dtxy});ct++;});}
if(CB.pipes&&CB.pipes.length){var rp=CB.pipes[0];var dpx=ox-(rp.start.x+rp.end.x)/2,dpy=oy-(rp.start.y+rp.end.y)/2;
CB.pipes.forEach(function(cp){PP.push({...cp,id:Date.now()+ct,tag:gPTag(cp.sys),start:{x:cp.start.x+dpx,y:cp.start.y+dpy},end:{x:cp.end.x+dpx,y:cp.end.y+dpy}});ct++;});}
if(CB.valves&&CB.valves.length){var rv=CB.valves[0];var dvx=ox-rv.x,dvy=oy-rv.y;
CB.valves.forEach(function(cv2){PV.push({...cv2,id:Date.now()+ct,x:cv2.x+dvx,y:cv2.y+dvy});ct++;});}
if(CB.fixtures&&CB.fixtures.length){var rf=CB.fixtures[0];var dfx=ox-rf.x,dfy=oy-rf.y;
CB.fixtures.forEach(function(cf){PX.push({...cf,id:Date.now()+ct,x:cf.x+dfx,y:cf.y+dfy});ct++;});}
if(CB.elSockets&&CB.elSockets.length){var rs=CB.elSockets[0];var dsx=ox-rs.x,dsy=oy-rs.y;
CB.elSockets.forEach(function(cs){var ns={...cs,id:'SK_'+Date.now()+'_'+ct+'_'+Math.random().toString(36).substr(2,4),x:cs.x+dsx,y:cs.y+dsy,_circuit:null};EL_SOCKETS.push(ns);ct++;});}
if(CB.lvDevices&&CB.lvDevices.length){var rl=CB.lvDevices[0];var dlx=ox-rl.x,dly=oy-rl.y;
CB.lvDevices.forEach(function(cl){LV_DEVICES.push({...cl,id:'LV_'+Date.now()+'_'+ct,x:cl.x+dlx,y:cl.y+dly,tag:cl.cat+'-'+String(lvIdCounter++).padStart(3,'0')});ct++;});}
if(CB.raceways&&CB.raceways.length){var rr=CB.raceways[0];var drx=ox-(rr.start.x+rr.end.x)/2,dry=oy-(rr.start.y+rr.end.y)/2;
CB.raceways.forEach(function(cr){EL_RACEWAYS.push({...cr,id:Date.now()+ct,tag:'RW-'+String(elIdCounter++).padStart(2,'0'),start:{x:cr.start.x+drx,y:cr.start.y+dry},end:{x:cr.end.x+drx,y:cr.end.y+dry}});ct++;});}
if(CB.ctrays&&CB.ctrays.length){var rc=CB.ctrays[0];var dcx=ox-(rc.start.x+rc.end.x)/2,dcy=oy-(rc.start.y+rc.end.y)/2;
CB.ctrays.forEach(function(cc){EL_CTRAYS.push({...cc,id:Date.now()+ct,tag:'CT-'+String(elIdCounter++).padStart(2,'0'),start:{x:cc.start.x+dcx,y:cc.start.y+dcy},end:{x:cc.end.x+dcx,y:cc.end.y+dcy}});ct++;});}
if(CB.trunks&&CB.trunks.length){var rt=CB.trunks[0];var dtx=ox-(rt.start.x+rt.end.x)/2,dty=oy-(rt.start.y+rt.end.y)/2;
CB.trunks.forEach(function(ct3){EL_CEILTRUNKS.push({...ct3,id:Date.now()+ct,tag:'TK-'+String(elIdCounter++).padStart(2,'0'),start:{x:ct3.start.x+dtx,y:ct3.start.y+dty},end:{x:ct3.end.x+dtx,y:ct3.end.y+dty}});ct++;});}
if(CB.jboxes&&CB.jboxes.length){var rj=CB.jboxes[0];var djx=ox-rj.x,djy=oy-rj.y;
CB.jboxes.forEach(function(cj){var nj={...cj,id:Date.now()+ct,tag:'JB-'+String(elIdCounter++).padStart(2,'0'),x:cj.x+djx,y:cj.y+djy};if(nj.ports)nj.ports.forEach(function(p2){p2.occupied=false;});EL_JBOXES.push(nj);ct++;});}
}else if(CB.t==='d'){D.push({...CB.d,id:Date.now(),tag:gTag(CB.d.type),start:{x:ox,y:oy},end:{x:ox+(CB.d.end.x-CB.d.start.x),y:oy+(CB.d.end.y-CB.d.start.y)}});ct=1;
}else if(CB.t==='i'){IT.push({...CB.d,id:Date.now(),tag:(ITEM_DEFS[CB.d.tp]?.px||'IT')+'-'+String(iCtr++).padStart(2,'0'),x:ox,y:oy});ct=1;
}else if(CB.t==='x'){TX.push({...CB.d,id:Date.now(),x:ox,y:oy});ct=1;}
tool=_saveTool;
_mCopyCount++;
if(typeof _reNumberSockets==='function')_reNumberSockets();
document.getElementById('cMode').textContent='\u{1F4CB} M-Copy #'+_mCopyCount+': '+ct+' items placed | Click=more | ESC=Done';
uSch();draw();return true;
}
if(_mCopyType==='socket'){
var newSk=JSON.parse(JSON.stringify(_mCopySource));
newSk.id='SK_'+Date.now()+'_'+Math.random().toString(36).substr(2,5);
newSk.x=pt.x;newSk.y=pt.y;newSk._uNum=null;
newSk.tag=(SOCKET_DB[newSk.skType]||LIGHT_DB[newSk.skType]||{}).sym||'SK';
EL_SOCKETS.push(newSk);
// Auto-assign to same DB as source
_autoAssignCopiedSocket(newSk,_mCopySource);
}else if(_mCopyType==='lv'){
var newD=JSON.parse(JSON.stringify(_mCopySource));
newD.id='LV_'+Date.now()+'_'+Math.random().toString(36).substr(2,5);
newD.x=pt.x;newD.y=pt.y;
newD.tag=newD.cat+'-'+String(lvIdCounter++).padStart(3,'0');
LV_DEVICES.push(newD);
}
_mCopyCount++;
if(typeof _reNumberSockets==='function')_reNumberSockets();
var cktInfo='';if(newSk._circuit)cktInfo=' \u2192 ['+newSk._circuit+']';else if(newSk._dbTag)cktInfo=' \u2192 '+newSk._dbTag;
document.getElementById('cMode').textContent='\u{1F4CB} M-Copy #'+_mCopyCount+': '+newSk.tag+cktInfo+' | Click=more | ESC=Done';
draw();return true;
}

// ═══ AUTO-ASSIGN COPIED SOCKET TO SAME DB/CIRCUIT ═══
// When a socket is copied, find its source circuit → add new socket to same circuit in same DB
// If circuit is full (exceeds max pts), create a new circuit in same DB with next phase
function _autoAssignCopiedSocket(newSk,srcSk){
if(!srcSk)return;
// Find source circuit — handle number/string id mismatch
var srcCkt=null;
var srcId=String(srcSk.id);
EL_CIRCUITS.forEach(function(c){
  for(var si=0;si<c.sockets.length;si++){
    if(String(c.sockets[si])===srcId||c.sockets[si]==srcSk.id){srcCkt=c;break;}
  }
});
if(!srcCkt){
  // No circuit found — try to find nearest DB and assign dbTag only
  var nearDB=null;var nearDist=Infinity;
  EL_DBS.forEach(function(d){
    var dist=Math.sqrt((newSk.x-d.x)**2+(newSk.y-d.y)**2);
    if(dist<nearDist){nearDist=dist;nearDB=d;}
  });
  if(nearDB){newSk._dbTag=nearDB.tag;}
  return;
}
var db=EL_DBS.find(function(d){return d.id===srcCkt.dbId||String(d.id)===String(srcCkt.dbId);});
if(!db)return;
// Check if source circuit has room
var maxPts=_loopMaxPwrPts||6;
var isLight=!!LIGHT_DB[newSk.skType];
if(isLight)maxPts=_loopMaxLtPts||8;
var maxW=_loopMaxWatts||3000;
if(srcCkt.sockets.length<maxPts&&(srcCkt.totalWatts+(newSk.watts||100))<maxW){
  // Add to same circuit
  srcCkt.sockets.push(newSk.id);
  srcCkt.totalWatts+=(newSk.watts||100);
  newSk._circuit=srcCkt.loopTag;newSk._phase=srcCkt.phase;newSk._dbTag=db.tag;
}else{
  // Circuit full — create new circuit in same DB
  var dbCkts=EL_CIRCUITS.filter(function(c){return c.dbId==db.id;});
  var cktCount=dbCkts.length+1;
  var phaseLoad={R:0,Y:0,B:0};
  dbCkts.forEach(function(c){phaseLoad[c.phase||'R']+=c.totalWatts||0;});
  var newPhase='R';if(phaseLoad.Y<phaseLoad[newPhase])newPhase='Y';if(phaseLoad.B<phaseLoad[newPhase])newPhase='B';
  var newCkt={
    id:'CKT_'+Date.now()+'_'+cktCount+'_'+Math.random().toString(36).substr(2,4),
    dbId:db.id,dbTag:db.tag,sys:srcCkt.sys||db.sys,phase:newPhase,
    cktNo:cktCount,phaseNo:0,
    sockets:[newSk.id],totalWatts:newSk.watts||100,
    mcb:srcCkt.mcb||'SPN_16',wire:srcCkt.wire||'FR_2.5',
    conduit:srcCkt.conduit||'CD_20',wireStyle:srcCkt.wireStyle||_circuitWireStyle||'arc',
    loopTag:'',_homeRunWaypoints:[]
  };
  EL_CIRCUITS.push(newCkt);
  newSk._circuit=newCkt.loopTag;newSk._phase=newPhase;newSk._dbTag=db.tag;
}
// Recalc tags for this DB
_recalcLoopTags(db.id);
// Update newSk._circuit with the new tag after recalc
var updatedCkt=EL_CIRCUITS.find(function(c){
  return c.sockets.indexOf(newSk.id)>=0||c.sockets.some(function(sid){return String(sid)===String(newSk.id);});
});
if(updatedCkt)newSk._circuit=updatedCkt.loopTag;
}

function _mCopyDrawPreview(mouseX,mouseY){
if(!_mCopyMode||!_mCopySource)return;
// Draw dotted line from source to mouse
cx.save();cx.strokeStyle='#2196F3';cx.lineWidth=1.5/zm;cx.setLineDash([6/zm,4/zm]);
cx.beginPath();cx.moveTo(_mCopySource.x,_mCopySource.y);cx.lineTo(mouseX,mouseY);cx.stroke();
cx.setLineDash([]);
// Draw ghost at mouse position
cx.globalAlpha=0.5;cx.fillStyle='#2196F3';
if(_mCopyType==='socket'){
var info=SOCKET_DB[_mCopySource.skType]||LIGHT_DB[_mCopySource.skType]||{};
var w2=(info.plan?.w||14)/(zm*2),h2=(info.plan?.h||14)/(zm*2);
cx.fillRect(mouseX-w2,mouseY-h2,w2*2,h2*2);
cx.strokeStyle='#0D47A1';cx.lineWidth=1/zm;cx.strokeRect(mouseX-w2,mouseY-h2,w2*2,h2*2);
}else{
cx.beginPath();cx.arc(mouseX,mouseY,6/zm,0,Math.PI*2);cx.fill();
}
cx.globalAlpha=1.0;
// Label
cx.font='bold '+fsPx(5)+'px JetBrains Mono';cx.fillStyle='#1565C0';cx.textAlign='center';
cx.fillText('M-Copy #'+(_mCopyCount+1),mouseX,mouseY-10/zm);
cx.restore();
}

function stopMCopy(){
_mCopyMode=false;_mCopySource=null;_mCopyType='';
document.getElementById('cMode').textContent='\u2705 M-Copy done: '+_mCopyCount+' copies placed';_mCopyCount=0;
_reNumberSockets();draw();
}

// ═══ SOCKET AUTO-NUMBERING — Unique sequential IDs by system prefix ═══
// UPS→U-1,U-2  RAW→RP-1,RP-2  UTL→UT-1  LTG→L-1  HVAC→HV-1  KIT→K-1  SRV→S-1  EDB→EB-1  SEN→SN-1
var _skSysPrefix={UPS:'U',RAW:'RP',UTL:'UT',LTG:'L',HVAC:'HV',KIT:'K',SRV:'S',EDB:'EB',LV:'LV',SEN:'SN'};
function _reNumberSockets(){
var sysCounts={};
// Sort sockets top-to-bottom, left-to-right for consistent numbering
var sorted=EL_SOCKETS.slice().sort(function(a,b){
  var rowA=Math.round(a.y/50)*50,rowB=Math.round(b.y/50)*50;
  if(rowA!==rowB)return rowA-rowB;
  return a.x-b.x;
});
sorted.forEach(function(sk){
  var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType];
  if(!info)return;
  var sysKey=info.sys==='MULTI'?'UPS':info.sys;
  var isLight=!!LIGHT_DB[sk.skType];
  var prefix=isLight?'L':(_skSysPrefix[sysKey]||sysKey.substring(0,2));
  if(!sysCounts[prefix])sysCounts[prefix]=0;
  sysCounts[prefix]++;
  sk._uNum=prefix+'-'+sysCounts[prefix];
  // Also update tag for schedule/BOQ
  sk.tag=sk._uNum;
});
}

// ═══ GROUP COPY MODE — Revit-style: select group → base point → click to place copies ═══
var _grpCopyMode=false;
var _grpCopyItems=[]; // [{type:'socket'|'lv'|'fixture', src:obj, dx:offset from base, dy:offset from base}]
var _grpCopyBase=null; // base point (first click)
var _grpCopyCount=0;
var _grpCopyStep='base'; // 'base' or 'place'

function startGroupCopy(){
// Gather selected items from multiSel
var items=[];
if(multiSel.elSockets&&multiSel.elSockets.length>0){
  multiSel.elSockets.forEach(function(sk){items.push({type:'socket',src:sk});});
}
if(multiSel.lvDevices&&multiSel.lvDevices.length>0){
  multiSel.lvDevices.forEach(function(lv){items.push({type:'lv',src:lv});});
}
if(multiSel.fixtures&&multiSel.fixtures.length>0){
  multiSel.fixtures.forEach(function(fx){items.push({type:'fixture',src:fx});});
}
if(multiSel.items&&multiSel.items.length>0){
  multiSel.items.forEach(function(it){items.push({type:'item',src:it});});
}
// Also support single selected socket
if(items.length===0&&window._clickSock){
  items.push({type:'socket',src:window._clickSock});
}
if(items.length===0&&window._ctxLVDevice){
  items.push({type:'lv',src:window._ctxLVDevice});
}
if(items.length===0){
  alert('Select elements first (cross-window drag or Ctrl+Click), then press C or use Group Copy.\n\nWorkflow:\n1. Drag a window over sockets/fixtures\n2. Press C for Group Copy\n3. Click base point\n4. Click repeatedly to place copies\n5. ESC or Right-click to stop');
  return;
}
_grpCopyItems=items;_grpCopyBase=null;_grpCopyCount=0;_grpCopyStep='base';_grpCopyMode=true;
document.getElementById('cMode').textContent='\u{1F4CB} Group Copy: '+items.length+' items selected — Click BASE POINT (reference point) | ESC=Cancel';
draw();
}

function _grpCopyHandleClick(p){
if(!_grpCopyMode)return false;
if(_grpCopyStep==='base'){
  // Set base point — calculate offsets from base for each item
  _grpCopyBase={x:p.x,y:p.y};
  _grpCopyItems.forEach(function(it){
    it.dx=it.src.x-p.x;
    it.dy=it.src.y-p.y;
  });
  _grpCopyStep='place';
  document.getElementById('cMode').textContent='\u{1F4CB} Group Copy: Click to PLACE copies ('+_grpCopyItems.length+' items) | '+_grpCopyCount+' placed | ESC/Right-click=Done';
  return true;
}
if(_grpCopyStep==='place'){
  svU();
  var _newSockets=[];
  // Place all items at new position relative to click
  _grpCopyItems.forEach(function(it){
    var nx=p.x+it.dx, ny=p.y+it.dy;
    if(it.type==='socket'){
      var newSk=JSON.parse(JSON.stringify(it.src));
      newSk.id='SK_'+Date.now()+'_'+Math.random().toString(36).substr(2,6);
      newSk.x=nx;newSk.y=ny;newSk._uNum=null;
      EL_SOCKETS.push(newSk);
      _newSockets.push({newSk:newSk,srcSk:it.src});
    }else if(it.type==='lv'){
      var newLV=JSON.parse(JSON.stringify(it.src));
      newLV.id='LV_'+Date.now()+'_'+Math.random().toString(36).substr(2,6);
      newLV.x=nx;newLV.y=ny;
      newLV.tag=newLV.cat+'-'+String(typeof lvIdCounter!=='undefined'?lvIdCounter++:Date.now()%1000).padStart(3,'0');
      LV_DEVICES.push(newLV);
    }else if(it.type==='fixture'){
      var newFx=JSON.parse(JSON.stringify(it.src));
      newFx.id='FX_'+Date.now()+'_'+Math.random().toString(36).substr(2,6);
      newFx.x=nx;newFx.y=ny;
      newFx.tag=newFx.fxType+'-'+String(Date.now()%10000);
      PX.push(newFx);
    }else if(it.type==='item'){
      var newIt=JSON.parse(JSON.stringify(it.src));
      newIt.id='IT_'+Date.now()+'_'+Math.random().toString(36).substr(2,6);
      newIt.x=nx;newIt.y=ny;
      IT.push(newIt);
    }
  });
  // Auto-assign all copied sockets to same DB/circuit as source
  _newSockets.forEach(function(pair){
    if(typeof _autoAssignCopiedSocket==='function')_autoAssignCopiedSocket(pair.newSk,pair.srcSk);
  });
  _grpCopyCount++;
  _reNumberSockets();
  draw();
  document.getElementById('cMode').textContent='\u{1F4CB} Group Copy: '+_grpCopyCount+' copies placed ('+_grpCopyItems.length+' items each) | Click=more | ESC=Done';
  return true;
}
return false;
}

function stopGroupCopy(){
_grpCopyMode=false;_grpCopyItems=[];_grpCopyBase=null;_grpCopyStep='base';
document.getElementById('cMode').textContent='\u2705 Group Copy done: '+_grpCopyCount+' copies placed';
_grpCopyCount=0;draw();
}

function _grpCopyDrawPreview(mouseX,mouseY){
if(!_grpCopyMode||_grpCopyStep!=='place'||!_grpCopyBase)return;
cx.save();cx.globalAlpha=0.4;
_grpCopyItems.forEach(function(it){
  var nx=mouseX+it.dx, ny=mouseY+it.dy;
  if(it.type==='socket'){
    var info=SOCKET_DB[it.src.skType]||LIGHT_DB[it.src.skType]||{};
    var w2=(info.plan?.w||14)/(zm*2),h2=(info.plan?.h||14)/(zm*2);
    cx.fillStyle='#4CAF50';cx.fillRect(nx-w2,ny-h2,w2*2,h2*2);
    cx.strokeStyle='#2E7D32';cx.lineWidth=1/zm;cx.strokeRect(nx-w2,ny-h2,w2*2,h2*2);
  }else if(it.type==='lv'){
    cx.fillStyle='#455A64';cx.beginPath();cx.arc(nx,ny,5/zm,0,Math.PI*2);cx.fill();
  }else if(it.type==='fixture'){
    cx.fillStyle='#5D4037';cx.beginPath();cx.arc(nx,ny,6/zm,0,Math.PI*2);cx.fill();
  }else{
    cx.fillStyle='#E91E63';cx.fillRect(nx-5/zm,ny-5/zm,10/zm,10/zm);
  }
});
cx.globalAlpha=1.0;
// Ghost count label
cx.font='bold '+fsPx(6)+'px JetBrains Mono';cx.fillStyle='#2E7D32';cx.textAlign='center';cx.textBaseline='bottom';
cx.fillText('Copy #'+(_grpCopyCount+1)+' ('+_grpCopyItems.length+' items)',mouseX,mouseY-15/zm);
// Dashed line from base to cursor
cx.strokeStyle='#4CAF50';cx.lineWidth=1/zm;cx.setLineDash([5/zm,3/zm]);
cx.beginPath();cx.moveTo(_grpCopyBase.x,_grpCopyBase.y);cx.lineTo(mouseX,mouseY);cx.stroke();
cx.setLineDash([]);
// Distance label
var gDist=Math.sqrt((mouseX-_grpCopyBase.x)**2+(mouseY-_grpCopyBase.y)**2);
var gDistM=(gDist/ppm).toFixed(2);
var gMx=(_grpCopyBase.x+mouseX)/2, gMy=(_grpCopyBase.y+mouseY)/2;
cx.font=fsPx(4)+'px JetBrains Mono';cx.fillStyle='#333';cx.textAlign='center';cx.textBaseline='top';
cx.fillText(gDistM+'m',gMx,gMy+3/zm);
cx.restore();
}

// ═══════════════════════════════════════════════════════════════════
// ═══ FAS / PA LOOPING — Class A/B Auto/Manual Wiring ═══
// ═══════════════════════════════════════════════════════════════════
function showFASLoopPanel(){
var fasDevices=(LV_DEVICES||[]).filter(function(d){return d.cat==='FAS';});
if(fasDevices.length<2){alert('Place at least 2 FAS devices first.');return;}
var ex=document.getElementById('fasLoopPop');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='fasLoopPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1000003;background:#fff;border:2px solid #C62828;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);font-family:Outfit;width:520px;max-height:85vh;overflow-y:auto';
var h='<div style="background:linear-gradient(135deg,#B71C1C,#C62828);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0">';
h+='<div style="font-weight:800;font-size:0.95rem">\u{1F514} FAS Loop Wiring — IS 2189 / EN 54</div>';
h+='<div style="font-size:0.6rem;opacity:0.85">'+fasDevices.length+' FAS devices found</div></div>';
h+='<div style="padding:14px 16px">';
// Wiring class
h+='<div style="font-weight:700;font-size:0.72rem;color:#C62828;margin-bottom:6px">\u{1F4E1} Wiring Class:</div>';
h+='<div style="display:flex;gap:6px;margin-bottom:12px">';
h+='<label style="flex:1;padding:10px;border:2px solid #C62828;border-radius:8px;background:#FFEBEE;cursor:pointer;text-align:center" onclick="this.parentElement.querySelectorAll(\'label\').forEach(function(l){l.style.border=\'1px solid #ddd\';l.style.background=\'#fff\'});this.style.border=\'2px solid #C62828\';this.style.background=\'#FFEBEE\'">';
h+='<input type="radio" name="fasClass" value="A" checked style="display:none">';
h+='<div style="font-weight:800;font-size:1.1rem;color:#C62828">Class A</div>';
h+='<div style="font-size:0.55rem;color:#666">Loop (return path) \u2014 IS 2189 Cl.6.3<br>Devices on loop, wire returns to FACP<br>Fault tolerance: single break OK</div></label>';
h+='<label style="flex:1;padding:10px;border:1px solid #ddd;border-radius:8px;background:#fff;cursor:pointer;text-align:center" onclick="this.parentElement.querySelectorAll(\'label\').forEach(function(l){l.style.border=\'1px solid #ddd\';l.style.background=\'#fff\'});this.style.border=\'2px solid #FF6F00\';this.style.background=\'#FFF3E0\'">';
h+='<input type="radio" name="fasClass" value="B" style="display:none">';
h+='<div style="font-weight:800;font-size:1.1rem;color:#FF6F00">Class B</div>';
h+='<div style="font-size:0.55rem;color:#666">Spur (radial) \u2014 IS 2189 Cl.6.3<br>Devices on spur, no return<br>Fault: devices after break lost</div></label>';
h+='</div>';
// Method
h+='<div style="font-weight:700;font-size:0.72rem;margin-bottom:4px">Looping Method:</div>';
h+='<div style="display:flex;gap:6px;margin-bottom:12px">';
h+='<label style="flex:1;padding:8px;border:2px solid #4CAF50;border-radius:6px;background:#E8F5E9;cursor:pointer;font-size:0.65rem;font-weight:700;text-align:center;color:#2E7D32"><input type="radio" name="fasMethod" value="auto" checked style="display:none"> \u26A1 Auto (Nearest-Neighbor)</label>';
h+='<label style="flex:1;padding:8px;border:1px solid #ccc;border-radius:6px;cursor:pointer;font-size:0.65rem;text-align:center"><input type="radio" name="fasMethod" value="manual" style="display:none"> \u270B Manual (Click Order)</label>';
h+='</div>';
// Options
h+='<div style="font-weight:700;font-size:0.72rem;color:#C62828;margin-bottom:4px">\u{1F4E1} Cable Specification (IS 2189 / EN 54-14):</div>';
h+='<div style="display:grid;grid-template-columns:1fr;gap:4px;margin-bottom:12px;padding:8px;background:#FFF8E1;border:1px solid #FFE082;border-radius:8px">';
h+='<label style="font-size:0.62rem;cursor:pointer;padding:4px 6px;border:1px solid #eee;border-radius:4px;background:#fff"><input type="radio" name="fasCable" value="2Cx1.0_FLEX" checked style="margin-right:4px"> <strong>2C \u00D7 1.0 mm\u00B2 Flexible Cu</strong> — FR PVC Insulated (Standard detection loop)</label>';
h+='<label style="font-size:0.62rem;cursor:pointer;padding:4px 6px;border:1px solid #eee;border-radius:4px;background:#fff"><input type="radio" name="fasCable" value="2Cx1.5_FLEX" style="margin-right:4px"> <strong>2C \u00D7 1.5 mm\u00B2 Flexible Cu</strong> — FR PVC Insulated (Sounder/hooter circuits)</label>';
h+='<label style="font-size:0.62rem;cursor:pointer;padding:4px 6px;border:1px solid #eee;border-radius:4px;background:#fff"><input type="radio" name="fasCable" value="2Cx1.0_ARM" style="margin-right:4px"> <strong>2C \u00D7 1.0 mm\u00B2 Armoured Cu</strong> — FRLS SWA (Outdoor/riser/exposed)</label>';
h+='<label style="font-size:0.62rem;cursor:pointer;padding:4px 6px;border:1px solid #eee;border-radius:4px;background:#fff"><input type="radio" name="fasCable" value="2Cx1.5_ARM" style="margin-right:4px"> <strong>2C \u00D7 1.5 mm\u00B2 Armoured Cu</strong> — FRLS SWA (Sounder loop outdoor)</label>';
h+='<div style="font-size:0.52rem;color:#666;margin-top:2px;font-style:italic">\u2139 IS 2189 Cl.6.3: Min 1.0mm\u00B2 for detection, 1.5mm\u00B2 for sounder/hooter. Armoured for external/exposed runs. FRLS (Fire Retardant Low Smoke) mandatory.</div>';
h+='</div>';
h+='<div style="display:flex;gap:6px;margin-bottom:12px">';
h+='<label style="font-size:0.62rem"><input type="checkbox" id="fasIncludeFACP" checked> Include FACP in loop</label>';
h+='<label style="font-size:0.62rem"><input type="checkbox" id="fasDrawWire" checked> Draw loop wire on canvas</label>';
h+='<label style="font-size:0.62rem"><input type="checkbox" id="fasShowCableSpec" checked> Show cable spec on wire</label>';
h+='</div>';
// Execute
h+='<div style="display:flex;gap:8px">';
h+='<button onclick="_execFASLoop()" style="flex:2;padding:10px;background:linear-gradient(135deg,#B71C1C,#C62828);color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:800;font-size:0.82rem">\u{1F514} Create FAS Loop</button>';
h+='<button onclick="this.closest(\'#fasLoopPop\').remove()" style="flex:1;padding:10px;background:#eee;border:1px solid #ccc;border-radius:8px;cursor:pointer">Cancel</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}

function _execFASLoop(){
var wiringClass=document.querySelector('input[name="fasClass"]:checked')?.value||'A';
var method=document.querySelector('input[name="fasMethod"]:checked')?.value||'auto';
var includeFACP=document.getElementById('fasIncludeFACP')?.checked!==false;
var drawWire=document.getElementById('fasDrawWire')?.checked!==false;
var showCableSpec=document.getElementById('fasShowCableSpec')?.checked!==false;
var fasCable=document.querySelector('input[name="fasCable"]:checked')?.value||'2Cx1.0_FLEX';
var cableNames={'2Cx1.0_FLEX':'2C×1.0mm² Flex Cu FR','2Cx1.5_FLEX':'2C×1.5mm² Flex Cu FR','2Cx1.0_ARM':'2C×1.0mm² Arm Cu FRLS SWA','2Cx1.5_ARM':'2C×1.5mm² Arm Cu FRLS SWA'};
var fasDevs=(LV_DEVICES||[]).filter(function(d){return d.cat==='FAS';});
var facp=fasDevs.find(function(d){return d.subType==='FACP'||d.lvType==='FAS_FACP';});
svU();
// Sort by nearest-neighbor from FACP
var ordered=[];var remaining=fasDevs.slice();
if(facp&&includeFACP){ordered.push(facp);remaining=remaining.filter(function(d){return d.id!==facp.id;});}
else if(remaining.length>0){ordered.push(remaining.shift());}
while(remaining.length>0){
var last=ordered[ordered.length-1];
var nearIdx=0,nearD=Infinity;
remaining.forEach(function(d,i){var dist=Math.sqrt((d.x-last.x)**2+(d.y-last.y)**2);if(dist<nearD){nearD=dist;nearIdx=i;}});
ordered.push(remaining[nearIdx]);remaining.splice(nearIdx,1);
}
// Store loop data
ordered.forEach(function(d,i){d._fasLoopOrder=i+1;d._fasClass=wiringClass;d._fasCable=fasCable;d._fasCableName=cableNames[fasCable]||fasCable;d._fasShowSpec=showCableSpec;});
// Class A: return wire to first device (loop)
if(wiringClass==='A'&&ordered.length>1){
ordered.push(ordered[0]); // close the loop
}
// Draw wires
if(drawWire&&ordered.length>1){
for(var i=0;i<ordered.length-1;i++){
var from=ordered[i],to=ordered[i+1];
from._fasWireTo=to.id;
}
}
document.getElementById('fasLoopPop')?.remove();
draw();
document.getElementById('cMode').textContent='\u{1F514} FAS Loop: Class '+wiringClass+' | '+fasDevs.length+' devices | '+(cableNames[fasCable]||fasCable)+' | '+(wiringClass==='A'?'Loop (return)':'Spur (radial)');
}

// PA System Looping
function showPALoopPanel(){
var paDevices=(LV_DEVICES||[]).filter(function(d){return d.cat==='PA';});
if(paDevices.length<2){alert('Place at least 2 PA devices first.');return;}
var ex=document.getElementById('paLoopPop');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='paLoopPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1000003;background:#fff;border:2px solid #1565C0;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);font-family:Outfit;width:480px;max-height:85vh;overflow-y:auto';
var h='<div style="background:linear-gradient(135deg,#0D47A1,#1565C0);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0">';
h+='<div style="font-weight:800;font-size:0.95rem">\u{1F50A} PA System Loop — IS 4082 / EN 54-16</div>';
h+='<div style="font-size:0.6rem;opacity:0.85">'+paDevices.length+' PA devices</div></div>';
h+='<div style="padding:14px 16px">';
h+='<div style="font-weight:700;font-size:0.72rem;margin-bottom:4px">Wiring Class:</div>';
h+='<div style="display:flex;gap:6px;margin-bottom:10px">';
h+='<label style="flex:1;padding:8px;border:2px solid #1565C0;border-radius:6px;background:#E3F2FD;cursor:pointer;text-align:center;font-size:0.65rem;font-weight:700;color:#0D47A1"><input type="radio" name="paClass" value="A" checked style="display:none">Class A (Loop)</label>';
h+='<label style="flex:1;padding:8px;border:1px solid #ccc;border-radius:6px;cursor:pointer;text-align:center;font-size:0.65rem"><input type="radio" name="paClass" value="B" style="display:none">Class B (Spur)</label>';
h+='</div>';
h+='<div style="display:flex;gap:6px;margin-bottom:10px">';
h+='<label style="flex:1;padding:8px;border:2px solid #4CAF50;border-radius:6px;background:#E8F5E9;cursor:pointer;font-size:0.65rem;font-weight:700;text-align:center;color:#2E7D32"><input type="radio" name="paMethod" value="auto" checked style="display:none">\u26A1 Auto</label>';
h+='<label style="flex:1;padding:8px;border:1px solid #ccc;border-radius:6px;cursor:pointer;font-size:0.65rem;text-align:center"><input type="radio" name="paMethod" value="manual" style="display:none">\u270B Manual</label>';
h+='</div>';
// PA Cable specs
h+='<div style="font-weight:700;font-size:0.72rem;color:#1565C0;margin-bottom:4px">\u{1F4E1} Cable Specification (IS 4082 / EN 54-16):</div>';
h+='<div style="display:grid;grid-template-columns:1fr;gap:4px;margin-bottom:10px;padding:8px;background:#E3F2FD;border:1px solid #90CAF9;border-radius:8px">';
h+='<label style="font-size:0.62rem;cursor:pointer;padding:4px 6px;border:1px solid #eee;border-radius:4px;background:#fff"><input type="radio" name="paCable" value="2Cx1.0_TP_FLEX" checked style="margin-right:4px"> <strong>2C \u00D7 1.0 mm\u00B2 Twisted Pair Flex</strong> — FR PVC Shielded (Standard 100V line)</label>';
h+='<label style="font-size:0.62rem;cursor:pointer;padding:4px 6px;border:1px solid #eee;border-radius:4px;background:#fff"><input type="radio" name="paCable" value="2Cx1.0_TP_ARM" style="margin-right:4px"> <strong>2C \u00D7 1.0 mm\u00B2 Twisted Pair Armoured</strong> — FRLS SWA Shielded (Outdoor/riser)</label>';
h+='<label style="font-size:0.62rem;cursor:pointer;padding:4px 6px;border:1px solid #eee;border-radius:4px;background:#fff"><input type="radio" name="paCable" value="2Cx1.5_FLEX" style="margin-right:4px"> <strong>2C \u00D7 1.5 mm\u00B2 Flexible Cu</strong> — FR PVC (High-power speaker runs)</label>';
h+='<label style="font-size:0.62rem;cursor:pointer;padding:4px 6px;border:1px solid #eee;border-radius:4px;background:#fff"><input type="radio" name="paCable" value="2Cx1.5_ARM" style="margin-right:4px"> <strong>2C \u00D7 1.5 mm\u00B2 Armoured Cu</strong> — FRLS SWA (External speaker runs)</label>';
h+='<div style="font-size:0.52rem;color:#666;margin-top:2px;font-style:italic">\u2139 IS 4082: Twisted pair shielded for 100V line to prevent interference. 1.5mm\u00B2 for runs >100m. Armoured for external/exposed.</div>';
h+='</div>';
h+='<label style="font-size:0.62rem"><input type="checkbox" id="paDrawWire" checked> Draw loop wire on canvas</label>';
h+='<label style="font-size:0.62rem;margin-left:8px"><input type="checkbox" id="paShowCableSpec" checked> Show cable spec on wire</label>';
h+='<div style="display:flex;gap:8px;margin-top:12px">';
h+='<button onclick="_execPALoop()" style="flex:2;padding:10px;background:linear-gradient(135deg,#0D47A1,#1565C0);color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:800;font-size:0.82rem">\u{1F50A} Create PA Loop</button>';
h+='<button onclick="this.closest(\'#paLoopPop\').remove()" style="flex:1;padding:10px;background:#eee;border:1px solid #ccc;border-radius:8px;cursor:pointer">Cancel</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}

function _execPALoop(){
var wiringClass=document.querySelector('input[name="paClass"]:checked')?.value||'A';
var paCable=document.querySelector('input[name="paCable"]:checked')?.value||'2Cx1.0_TP_FLEX';
var showCableSpec=document.getElementById('paShowCableSpec')?.checked!==false;
var paCableNames={'2Cx1.0_TP_FLEX':'2C×1.0mm² TP Flex Shld','2Cx1.0_TP_ARM':'2C×1.0mm² TP Arm FRLS','2Cx1.5_FLEX':'2C×1.5mm² Flex Cu FR','2Cx1.5_ARM':'2C×1.5mm² Arm Cu FRLS SWA'};
var paDevs=(LV_DEVICES||[]).filter(function(d){return d.cat==='PA';});
var amp=paDevs.find(function(d){return d.subType==='Amplifier'||d.lvType==='PA_AMP';});
svU();
var ordered=[];var remaining=paDevs.slice();
if(amp){ordered.push(amp);remaining=remaining.filter(function(d){return d.id!==amp.id;});}
else{ordered.push(remaining.shift());}
while(remaining.length>0){
var last=ordered[ordered.length-1];var nearIdx=0,nearD=Infinity;
remaining.forEach(function(d,i){var dist=Math.sqrt((d.x-last.x)**2+(d.y-last.y)**2);if(dist<nearD){nearD=dist;nearIdx=i;}});
ordered.push(remaining[nearIdx]);remaining.splice(nearIdx,1);
}
ordered.forEach(function(d,i){d._paLoopOrder=i+1;d._paClass=wiringClass;d._paCable=paCable;d._paCableName=paCableNames[paCable]||paCable;d._paShowSpec=showCableSpec;});
if(wiringClass==='A'&&ordered.length>1)ordered.push(ordered[0]);
for(var i=0;i<ordered.length-1;i++){ordered[i]._paWireTo=ordered[i+1].id;}
document.getElementById('paLoopPop')?.remove();draw();
document.getElementById('cMode').textContent='\u{1F50A} PA Loop: Class '+wiringClass+' | '+paDevs.length+' speakers | '+(paCableNames[paCable]||paCable);
}

// ═══ CCTV / WiFi Range Display ═══
var _showCCTVRange=false;
var _showWiFiRange=false;

function toggleCCTVRange(){_showCCTVRange=!_showCCTVRange;draw();
document.getElementById('cMode').textContent=_showCCTVRange?'\u{1F4F9} CCTV coverage range ON':'CCTV range OFF';}
function toggleWiFiRange(){_showWiFiRange=!_showWiFiRange;draw();
document.getElementById('cMode').textContent=_showWiFiRange?'\u{1F4E1} WiFi coverage range ON':'WiFi range OFF';}

function _drawCCTVRange(){
if(!_showCCTVRange)return;
(LV_DEVICES||[]).forEach(function(d){
if(d.cat!=='CCTV'||!d.subType||d.subType==='Equipment')return;
if(_hiddenSets.lvDevices.has(d.id))return;
var defs=typeof LV_DEFS!=='undefined'?LV_DEFS[d.lvType]:null;
var range=30; // default 30m
if(defs&&defs.specs){
if(defs.specs.ir)range=parseInt(defs.specs.ir)||30;
}
var rPx=range*ppm/1000; // convert meters to pixels
cx.save();cx.globalAlpha=0.12;cx.fillStyle='#6A1B9A';
cx.beginPath();cx.arc(d.x,d.y,rPx,0,Math.PI*2);cx.fill();
cx.globalAlpha=0.4;cx.strokeStyle='#6A1B9A';cx.lineWidth=1/zm;cx.setLineDash([4/zm,3/zm]);
cx.beginPath();cx.arc(d.x,d.y,rPx,0,Math.PI*2);cx.stroke();cx.setLineDash([]);
// Range label
cx.globalAlpha=0.8;cx.font='bold '+fsPx(4)+'px JetBrains Mono';cx.fillStyle='#6A1B9A';cx.textAlign='center';
cx.fillText(range+'m',d.x,d.y+rPx+5/zm);
cx.restore();
});
}

function _drawWiFiRange(){
if(!_showWiFiRange)return;
(LV_DEVICES||[]).forEach(function(d){
if(d.cat!=='SCS')return;
if(_hiddenSets.lvDevices.has(d.id))return;
var defs=typeof LV_DEFS!=='undefined'?LV_DEFS[d.lvType]:null;
var range=25; // default 25m
if(defs&&defs._range)range=defs._range;
else if(defs&&defs.specs&&defs.specs.coverage){var m=defs.specs.coverage.match(/(\d+)/);if(m)range=parseInt(m[1]);}
var rPx=range*ppm/1000;
cx.save();cx.globalAlpha=0.1;cx.fillStyle='#00838F';
cx.beginPath();cx.arc(d.x,d.y,rPx,0,Math.PI*2);cx.fill();
cx.globalAlpha=0.35;cx.strokeStyle='#00838F';cx.lineWidth=1/zm;cx.setLineDash([4/zm,3/zm]);
cx.beginPath();cx.arc(d.x,d.y,rPx,0,Math.PI*2);cx.stroke();cx.setLineDash([]);
cx.globalAlpha=0.7;cx.font='bold '+fsPx(4)+'px JetBrains Mono';cx.fillStyle='#00838F';cx.textAlign='center';
cx.fillText(range+'m',d.x,d.y+rPx+5/zm);
cx.restore();
});
}

// ═══ Draw FAS/PA loop wires on canvas ═══
function _drawLVLoopWires(){
if(typeof LV_DEVICES==='undefined')return;
LV_DEVICES.forEach(function(d){
if(_hiddenSets.lvDevices.has(d.id))return;
// FAS wire
if(d._fasWireTo){
var target=LV_DEVICES.find(function(t){return t.id===d._fasWireTo;});
if(target&&!_hiddenSets.lvDevices.has(target.id)){
cx.save();cx.strokeStyle=d._fasClass==='A'?'#C62828':'#FF6F00';
cx.lineWidth=Math.max(1.2/zm,0.5);cx.setLineDash(d._fasClass==='A'?[]:[4/zm,3/zm]);
cx.beginPath();cx.moveTo(d.x,d.y);cx.lineTo(target.x,target.y);cx.stroke();cx.setLineDash([]);
// Cable spec label on wire midpoint
if(d._fasShowSpec&&d._fasCableName){
var mx=(d.x+target.x)/2, my=(d.y+target.y)/2;
var wireLen=Math.sqrt((target.x-d.x)**2+(target.y-d.y)**2);
if(wireLen>40/zm){
var fs2=Math.max(3,3.5/zm);cx.font='bold '+fs2+'px JetBrains Mono';
var specTxt=d._fasCableName;var tw=cx.measureText(specTxt).width;
cx.fillStyle='rgba(255,255,255,0.9)';cx.fillRect(mx-tw/2-2/zm,my-fs2/2-1/zm,tw+4/zm,fs2+2/zm);
cx.fillStyle=d._fasClass==='A'?'#B71C1C':'#E65100';cx.textAlign='center';cx.textBaseline='middle';
cx.fillText(specTxt,mx,my);
}}
cx.restore();
}}
// PA wire
if(d._paWireTo){
var target2=LV_DEVICES.find(function(t){return t.id===d._paWireTo;});
if(target2&&!_hiddenSets.lvDevices.has(target2.id)){
cx.save();cx.strokeStyle=d._paClass==='A'?'#1565C0':'#42A5F5';
cx.lineWidth=Math.max(1/zm,0.4);cx.setLineDash(d._paClass==='A'?[]:[5/zm,3/zm]);
cx.beginPath();cx.moveTo(d.x,d.y);cx.lineTo(target2.x,target2.y);cx.stroke();cx.setLineDash([]);
// Cable spec label
if(d._paShowSpec&&d._paCableName){
var mx2=(d.x+target2.x)/2, my2=(d.y+target2.y)/2;
var wireLen2=Math.sqrt((target2.x-d.x)**2+(target2.y-d.y)**2);
if(wireLen2>40/zm){
var fs3=Math.max(3,3.5/zm);cx.font='bold '+fs3+'px JetBrains Mono';
var specTxt2=d._paCableName;var tw2=cx.measureText(specTxt2).width;
cx.fillStyle='rgba(255,255,255,0.9)';cx.fillRect(mx2-tw2/2-2/zm,my2-fs3/2-1/zm,tw2+4/zm,fs3+2/zm);
cx.fillStyle=d._paClass==='A'?'#0D47A1':'#1976D2';cx.textAlign='center';cx.textBaseline='middle';
cx.fillText(specTxt2,mx2,my2);
}}
cx.restore();
}}
});
}

function archShowSchedule(){
var h='<div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:10001;background:#fff;border:3px solid #E65100;border-radius:14px;box-shadow:0 8px 40px rgba(0,0,0,0.35);padding:20px;font-family:Outfit,sans-serif;min-width:700px;max-width:95vw;max-height:90vh;overflow-y:auto" id="archSchedModal">';
h+='<div style="font-weight:800;color:#BF360C;font-size:0.95rem;margin-bottom:12px;border-bottom:2px solid #FFAB91;padding-bottom:8px">📋 Architecture Schedule — MAARS TECH ENGINEERS</div>';
// Floor Heights
h+='<div style="margin-bottom:12px;padding:8px;background:#FFF3E0;border-radius:6px"><strong style="color:#E65100">🏢 Floor Heights</strong>';
h+='<table style="width:100%;border-collapse:collapse;margin-top:6px;font-size:0.65rem"><tr style="background:#E65100;color:#fff"><th style="padding:4px">Level</th><th>FFL (mm)</th><th>F2F</th><th>Clear Ht</th></tr>';
ARCH_FLOOR_HT.levels.forEach(function(lv){
  h+='<tr><td style="padding:4px;border:1px solid #ddd">'+lv.name+'</td><td style="border:1px solid #ddd;text-align:center">'+lv.ffl+'</td><td style="border:1px solid #ddd;text-align:center">'+ARCH_FLOOR_HT.floorToFloor+'</td><td style="border:1px solid #ddd;text-align:center">'+ARCH_FLOOR_HT.clearHeight+'</td></tr>';
});
h+='</table></div>';
// Walls
if(ARCH_WALLS.length){
  h+='<div style="margin-bottom:12px"><strong style="color:#5D4037">🧱 Walls / Partitions / Glazing ('+ARCH_WALLS.length+')</strong>';
  h+='<table style="width:100%;border-collapse:collapse;margin-top:4px;font-size:0.6rem"><tr style="background:#5D4037;color:#fff"><th style="padding:3px">Tag</th><th>Type</th><th>Material</th><th>Thk(mm)</th><th>Ht(mm)</th><th>Length(m)</th><th>Area(m²)</th><th>U-Value</th><th>Fire</th></tr>';
  ARCH_WALLS.forEach(function(w){
    var area2=(w.lenM*(w.props.height||3000)/1000).toFixed(2);
    h+='<tr><td style="padding:3px;border:1px solid #eee;font-weight:600">'+w.tag+'</td><td style="border:1px solid #eee">'+w.props.name+'</td><td style="border:1px solid #eee">'+w.props.mat+'</td><td style="border:1px solid #eee;text-align:center">'+(w.props.thk||'-')+'</td><td style="border:1px solid #eee;text-align:center">'+(w.props.height||'-')+'</td><td style="border:1px solid #eee;text-align:center">'+w.lenM.toFixed(2)+'</td><td style="border:1px solid #eee;text-align:center">'+area2+'</td><td style="border:1px solid #eee;text-align:center">'+(w.props.uVal||'-')+'</td><td style="border:1px solid #eee;text-align:center">'+(w.props.fire||'-')+'</td></tr>';
  });
  h+='</table></div>';
}
// Doors
if(ARCH_DOORS.length){
  h+='<div style="margin-bottom:12px"><strong style="color:#4E342E">🚪 Doors ('+ARCH_DOORS.length+')</strong>';
  h+='<table style="width:100%;border-collapse:collapse;margin-top:4px;font-size:0.6rem"><tr style="background:#4E342E;color:#fff"><th style="padding:3px">Tag</th><th>Type</th><th>Size</th><th>Material</th><th>Fire Rating</th><th>On Wall</th></tr>';
  ARCH_DOORS.forEach(function(d){
    var wTag='';ARCH_WALLS.forEach(function(w){if(w.id===d.wallId)wTag=w.tag;});
    h+='<tr><td style="padding:3px;border:1px solid #eee;font-weight:600">'+d.tag+'</td><td style="border:1px solid #eee">'+d.props.name+'</td><td style="border:1px solid #eee;text-align:center">'+d.props.w+'×'+d.props.h+'</td><td style="border:1px solid #eee">'+d.props.mat+'</td><td style="border:1px solid #eee;text-align:center">'+(d.props.fire||'-')+'</td><td style="border:1px solid #eee;text-align:center">'+wTag+'</td></tr>';
  });
  h+='</table></div>';
}
// Windows
if(ARCH_WINDOWS.length){
  h+='<div style="margin-bottom:12px"><strong style="color:#006064">⊞ Windows ('+ARCH_WINDOWS.length+')</strong>';
  h+='<table style="width:100%;border-collapse:collapse;margin-top:4px;font-size:0.6rem"><tr style="background:#006064;color:#fff"><th style="padding:3px">Tag</th><th>Type</th><th>Size</th><th>Frame</th><th>Sill(mm)</th><th>On Wall</th></tr>';
  ARCH_WINDOWS.forEach(function(win){
    var wTag2='';ARCH_WALLS.forEach(function(w){if(w.id===win.wallId)wTag2=w.tag;});
    h+='<tr><td style="padding:3px;border:1px solid #eee;font-weight:600">'+win.tag+'</td><td style="border:1px solid #eee">'+win.props.name+'</td><td style="border:1px solid #eee;text-align:center">'+win.props.w+'×'+win.props.h+'</td><td style="border:1px solid #eee">'+(win.props.frame||'-')+'</td><td style="border:1px solid #eee;text-align:center">'+(win.props.sill||'-')+'</td><td style="border:1px solid #eee;text-align:center">'+wTag2+'</td></tr>';
  });
  h+='</table></div>';
}
h+='<div style="text-align:right;margin-top:12px">';
// Staircases
if(ARCH_STAIRS&&ARCH_STAIRS.length){
  h+='</div><div style="margin-bottom:12px"><strong style="color:#37474F">⊠ Staircases ('+ARCH_STAIRS.length+')</strong>';
  h+='<table style="width:100%;border-collapse:collapse;margin-top:4px;font-size:0.6rem"><tr style="background:#37474F;color:#fff"><th style="padding:3px">Tag</th><th>Type</th><th>Width</th><th>Riser×Tread</th><th>Risers</th><th>Material</th><th>Code</th></tr>';
  ARCH_STAIRS.forEach(function(st){
    h+='<tr><td style="padding:3px;border:1px solid #eee;font-weight:600">'+st.tag+'</td><td style="border:1px solid #eee">'+st.props.cat+'</td><td style="border:1px solid #eee;text-align:center">'+st.props.w+'mm</td><td style="border:1px solid #eee;text-align:center">'+st.props.riser+'×'+st.props.tread+'</td><td style="border:1px solid #eee;text-align:center">'+st.props.numRisers+'</td><td style="border:1px solid #eee">'+st.props.mat+'</td><td style="border:1px solid #eee">'+st.props.code+'</td></tr>';
  });
  h+='</table></div><div style="text-align:right;margin-top:12px">';
}
// Painting Areas
if(ARCH_PAINT_AREAS&&ARCH_PAINT_AREAS.length){
  h+='</div><div style="margin-bottom:12px"><strong style="color:#7B1FA2">🎨 Painting Schedule ('+ARCH_PAINT_AREAS.length+')</strong>';
  h+='<table style="width:100%;border-collapse:collapse;margin-top:4px;font-size:0.6rem"><tr style="background:#7B1FA2;color:#fff"><th style="padding:3px">Tag</th><th>Paint Type</th><th>Surface</th><th>Coats</th><th>Coverage</th><th>Area (m²)</th><th>Paint Reqd (L)</th><th>Code</th></tr>';
  ARCH_PAINT_AREAS.forEach(function(pa){
    var areaSqM=0;var area=pa.areaRef;
    if(area&&area.pts){
      for(var i=0,j=area.pts.length-1;i<area.pts.length;j=i++){
        areaSqM+=(area.pts[j].x*area.pts[i].y-area.pts[i].x*area.pts[j].y);
      }
      areaSqM=Math.abs(areaSqM/2)/(ppm*ppm);
    }
    var paintLitres=((areaSqM*pa.props.coats)/pa.props.coverage).toFixed(1);
    h+='<tr><td style="padding:3px;border:1px solid #eee;font-weight:600">'+pa.tag+'</td><td style="border:1px solid #eee">'+pa.props.name+'</td><td style="border:1px solid #eee">'+(pa.props.surface||'Wall')+'</td><td style="border:1px solid #eee;text-align:center">'+pa.props.coats+'</td><td style="border:1px solid #eee;text-align:center">'+pa.props.coverage+' m²/L</td><td style="border:1px solid #eee;text-align:center">'+areaSqM.toFixed(2)+'</td><td style="border:1px solid #eee;text-align:center;font-weight:700;color:#7B1FA2">'+paintLitres+'</td><td style="border:1px solid #eee">'+pa.props.code+'</td></tr>';
  });
  // Total row
  var totalArea=0,totalPaint=0;
  ARCH_PAINT_AREAS.forEach(function(pa){
    var a=0,ar=pa.areaRef;
    if(ar&&ar.pts){for(var i=0,j=ar.pts.length-1;i<ar.pts.length;j=i++){a+=(ar.pts[j].x*ar.pts[i].y-ar.pts[i].x*ar.pts[j].y);}a=Math.abs(a/2)/(ppm*ppm);}
    totalArea+=a;totalPaint+=a*pa.props.coats/pa.props.coverage;
  });
  h+='<tr style="background:#F3E5F5;font-weight:700"><td style="padding:3px;border:1px solid #eee" colspan="5">TOTAL</td><td style="border:1px solid #eee;text-align:center">'+totalArea.toFixed(2)+'</td><td style="border:1px solid #eee;text-align:center;color:#7B1FA2">'+totalPaint.toFixed(1)+'</td><td></td></tr>';
  h+='</table></div>';
}
// Floor Openings
if(ARCH_OPENINGS&&ARCH_OPENINGS.length){
  h+='<div style="margin-bottom:12px"><strong style="color:#D84315">☐ Floor Openings ('+ARCH_OPENINGS.length+')</strong>';
  h+='<table style="width:100%;border-collapse:collapse;margin-top:4px;font-size:0.6rem"><tr style="background:#D84315;color:#fff"><th style="padding:3px">Tag</th><th>Label</th><th>Area (m²)</th></tr>';
  ARCH_OPENINGS.forEach(function(op){
    var areaSqM=0;var area=op.areaRef;
    if(area&&area.pts){for(var i=0,j=area.pts.length-1;i<area.pts.length;j=i++){areaSqM+=(area.pts[j].x*area.pts[i].y-area.pts[i].x*area.pts[j].y);}areaSqM=Math.abs(areaSqM/2)/(ppm*ppm);}
    h+='<tr><td style="padding:3px;border:1px solid #eee;font-weight:600">'+op.tag+'</td><td style="border:1px solid #eee">'+(op.props.label||'Opening')+'</td><td style="border:1px solid #eee;text-align:center">'+areaSqM.toFixed(2)+'</td></tr>';
  });
  h+='</table></div>';
}
// False Ceiling Areas
if(ARCH_FALSECEILS&&ARCH_FALSECEILS.length){
  h+='<div style="margin-bottom:12px"><strong style="color:#4527A0">▦ False Ceiling Schedule ('+ARCH_FALSECEILS.length+')</strong>';
  h+='<table style="width:100%;border-collapse:collapse;margin-top:4px;font-size:0.6rem"><tr style="background:#4527A0;color:#fff"><th style="padding:3px">Tag</th><th>Type</th><th>Grid</th><th>Material</th><th>Thk</th><th>NRC</th><th>CAC</th><th>Edge</th><th>EL(mm)</th><th>Area(m²)</th></tr>';
  var totalFCArea=0;
  ARCH_FALSECEILS.forEach(function(fc){
    var areaSqM=0;var area=fc.areaRef;
    if(area&&area.pts){for(var i=0,j=area.pts.length-1;i<area.pts.length;j=i++){areaSqM+=(area.pts[j].x*area.pts[i].y-area.pts[i].x*area.pts[j].y);}areaSqM=Math.abs(areaSqM/2)/(ppm*ppm);}
    totalFCArea+=areaSqM;
    var p=fc.props;
    var gridTxt=(p.gridW&&p.gridH)?(p.gridW+'×'+p.gridH):(p.cat==='Baffle'?(p.baffleW||p.gridW)+'mm / gap '+(p.baffleGap||50)+'mm':(p.gridW?p.gridW+'mm strip':'Plain'));
    var nrcTxt=p.nrc?(typeof p.nrc==='number'?p.nrc.toFixed(2):p.nrc):'—';
    var cacTxt=p.cac||'—';
    var edgeTxt=p.edge||p.tee||'—';
    var elTxt=p.fcHeight||ARCH_FLOOR_HT.clearHeight;
    var brandBg=p.awiBrand?';background:#E8EAF6;font-weight:600':'';
    h+='<tr style="'+brandBg+'"><td style="padding:3px;border:1px solid #eee;font-weight:600">'+(fc.tag||'FC')+'</td>';
    h+='<td style="border:1px solid #eee">'+(p.awiBrand?'<span style="color:#1A237E;font-weight:700">AWI</span> ':'')+p.name+'</td>';
    h+='<td style="border:1px solid #eee;text-align:center">'+gridTxt+'</td>';
    h+='<td style="border:1px solid #eee;font-size:0.55rem">'+p.mat+'</td>';
    h+='<td style="border:1px solid #eee;text-align:center">'+p.thk+'</td>';
    h+='<td style="border:1px solid #eee;text-align:center;color:'+(parseFloat(nrcTxt)>=0.7?'#2E7D32':'#333')+'">'+nrcTxt+'</td>';
    h+='<td style="border:1px solid #eee;text-align:center;color:'+(parseInt(cacTxt)>=35?'#1565C0':'#333')+'">'+cacTxt+'</td>';
    h+='<td style="border:1px solid #eee;font-size:0.5rem">'+edgeTxt+'</td>';
    h+='<td style="border:1px solid #eee;text-align:center">'+elTxt+'</td>';
    h+='<td style="border:1px solid #eee;text-align:center;font-weight:600">'+areaSqM.toFixed(2)+'</td></tr>';
  });
  h+='<tr style="background:#EDE7F6;font-weight:700"><td style="padding:3px;border:1px solid #eee" colspan="9">TOTAL FALSE CEILING AREA</td><td style="border:1px solid #eee;text-align:center;color:#4527A0">'+totalFCArea.toFixed(2)+' m²</td></tr>';
  h+='</table></div>';
}
// Floor Areas (from AREAS with _archType='floor')
var floorAreas=AREAS.filter(function(a){return a._archType==='floor';});
if(floorAreas.length){
  h+='<div style="margin-bottom:12px"><strong style="color:#33691E">⬒ Floor Finish Schedule ('+floorAreas.length+')</strong>';
  h+='<table style="width:100%;border-collapse:collapse;margin-top:4px;font-size:0.6rem"><tr style="background:#33691E;color:#fff"><th style="padding:3px">Zone</th><th>Type</th><th>Material</th><th>Thk(mm)</th><th>Area (m²)</th></tr>';
  var totalFloorArea=0;
  floorAreas.forEach(function(a){
    var areaSqM=0;
    if(a.pts){for(var i=0,j=a.pts.length-1;i<a.pts.length;j=i++){areaSqM+=(a.pts[j].x*a.pts[i].y-a.pts[i].x*a.pts[j].y);}areaSqM=Math.abs(areaSqM/2)/(ppm*ppm);}
    totalFloorArea+=areaSqM;
    var p=a._archProps||{};
    h+='<tr><td style="padding:3px;border:1px solid #eee;font-weight:600">'+(a.label||'Floor')+'</td><td style="border:1px solid #eee">'+(p.name||'-')+'</td><td style="border:1px solid #eee">'+(p.mat||'-')+'</td><td style="border:1px solid #eee;text-align:center">'+(p.thk||'-')+'</td><td style="border:1px solid #eee;text-align:center">'+areaSqM.toFixed(2)+'</td></tr>';
  });
  h+='<tr style="background:#F1F8E9;font-weight:700"><td style="padding:3px;border:1px solid #eee" colspan="4">TOTAL FLOOR AREA</td><td style="border:1px solid #eee;text-align:center;color:#33691E">'+totalFloorArea.toFixed(2)+' m²</td></tr>';
  h+='</table></div>';
}
// Ceiling Areas
var ceilAreas=AREAS.filter(function(a){return a._archType==='ceiling';});
if(ceilAreas.length){
  h+='<div style="margin-bottom:12px"><strong style="color:#1A237E">⬓ Ceiling Schedule ('+ceilAreas.length+')</strong>';
  h+='<table style="width:100%;border-collapse:collapse;margin-top:4px;font-size:0.6rem"><tr style="background:#1A237E;color:#fff"><th style="padding:3px">Zone</th><th>Type</th><th>Material</th><th>Thk(mm)</th><th>Area (m²)</th></tr>';
  var totalCeilArea=0;
  ceilAreas.forEach(function(a){
    var areaSqM=0;
    if(a.pts){for(var i=0,j=a.pts.length-1;i<a.pts.length;j=i++){areaSqM+=(a.pts[j].x*a.pts[i].y-a.pts[i].x*a.pts[j].y);}areaSqM=Math.abs(areaSqM/2)/(ppm*ppm);}
    totalCeilArea+=areaSqM;
    var p=a._archProps||{};
    h+='<tr><td style="padding:3px;border:1px solid #eee;font-weight:600">'+(a.label||'Ceiling')+'</td><td style="border:1px solid #eee">'+(p.name||'-')+'</td><td style="border:1px solid #eee">'+(p.mat||'-')+'</td><td style="border:1px solid #eee;text-align:center">'+(p.thk||'-')+'</td><td style="border:1px solid #eee;text-align:center">'+areaSqM.toFixed(2)+'</td></tr>';
  });
  h+='<tr style="background:#E8EAF6;font-weight:700"><td style="padding:3px;border:1px solid #eee" colspan="4">TOTAL CEILING AREA</td><td style="border:1px solid #eee;text-align:center;color:#1A237E">'+totalCeilArea.toFixed(2)+' m²</td></tr>';
  h+='</table></div>';
}
// Roof Areas
var roofAreas=AREAS.filter(function(a){return a._archType==='roof';});
if(roofAreas.length){
  h+='<div style="margin-bottom:12px"><strong style="color:#B71C1C">⌂ Roof Schedule ('+roofAreas.length+')</strong>';
  h+='<table style="width:100%;border-collapse:collapse;margin-top:4px;font-size:0.6rem"><tr style="background:#B71C1C;color:#fff"><th style="padding:3px">Zone</th><th>Type</th><th>Material</th><th>Thk(mm)</th><th>Slope(°)</th><th>Area (m²)</th></tr>';
  var totalRoofArea=0;
  roofAreas.forEach(function(a){
    var areaSqM=0;
    if(a.pts){for(var i=0,j=a.pts.length-1;i<a.pts.length;j=i++){areaSqM+=(a.pts[j].x*a.pts[i].y-a.pts[i].x*a.pts[j].y);}areaSqM=Math.abs(areaSqM/2)/(ppm*ppm);}
    totalRoofArea+=areaSqM;
    var p=a._archProps||{};
    h+='<tr><td style="padding:3px;border:1px solid #eee;font-weight:600">'+(a.label||'Roof')+'</td><td style="border:1px solid #eee">'+(p.name||'-')+'</td><td style="border:1px solid #eee">'+(p.mat||'-')+'</td><td style="border:1px solid #eee;text-align:center">'+(p.thk||'-')+'</td><td style="border:1px solid #eee;text-align:center">'+(p.slope||'0')+'</td><td style="border:1px solid #eee;text-align:center">'+areaSqM.toFixed(2)+'</td></tr>';
  });
  h+='<tr style="background:#FFEBEE;font-weight:700"><td style="padding:3px;border:1px solid #eee" colspan="5">TOTAL ROOF AREA</td><td style="border:1px solid #eee;text-align:center;color:#B71C1C">'+totalRoofArea.toFixed(2)+' m²</td></tr>';
  h+='</table></div>';
}
// ═══ COMPREHENSIVE SUMMARY ═══
h+='<div style="margin-top:14px;padding:12px;background:linear-gradient(135deg,#FFF3E0,#FFECB3);border:2px solid #E65100;border-radius:8px">';
h+='<strong style="color:#BF360C;font-size:0.8rem">📊 SUMMARY</strong>';
h+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin-top:8px;font-size:0.65rem">';
// Wall area totals by type
var extWallArea=0,intWallArea=0,partArea=0,glazArea=0,totalDoorArea=0,totalWinArea=0;
ARCH_WALLS.forEach(function(w){
  var a=w.lenM*((w.props.height||3000)/1000);
  if(w.type==='wall'){
    if(w.props.cat==='External') extWallArea+=a; else intWallArea+=a;
  } else if(w.type==='partition') partArea+=a;
  else if(w.type==='glazing') glazArea+=a;
});
ARCH_DOORS.forEach(function(d){totalDoorArea+=(d.props.w*d.props.h)/1e6;});
ARCH_WINDOWS.forEach(function(w){totalWinArea+=(w.props.w*w.props.h)/1e6;});
h+='<div style="padding:6px;background:#fff;border-radius:4px"><strong>External Walls:</strong> '+extWallArea.toFixed(1)+' m²</div>';
h+='<div style="padding:6px;background:#fff;border-radius:4px"><strong>Internal Walls:</strong> '+intWallArea.toFixed(1)+' m²</div>';
h+='<div style="padding:6px;background:#fff;border-radius:4px"><strong>Partitions:</strong> '+partArea.toFixed(1)+' m²</div>';
h+='<div style="padding:6px;background:#fff;border-radius:4px"><strong>Glazing:</strong> '+glazArea.toFixed(1)+' m²</div>';
h+='<div style="padding:6px;background:#fff;border-radius:4px"><strong>Doors:</strong> '+ARCH_DOORS.length+' nos ('+totalDoorArea.toFixed(1)+' m²)</div>';
h+='<div style="padding:6px;background:#fff;border-radius:4px"><strong>Windows:</strong> '+ARCH_WINDOWS.length+' nos ('+totalWinArea.toFixed(1)+' m²)</div>';
// Paint areas
var intPaintArea=0,extPaintArea=0;
if(ARCH_PAINT_AREAS)ARCH_PAINT_AREAS.forEach(function(pa){
  var a=0,ar=pa.areaRef;
  if(ar&&ar.pts){for(var i=0,j=ar.pts.length-1;i<ar.pts.length;j=i++){a+=(ar.pts[j].x*ar.pts[i].y-ar.pts[i].x*ar.pts[j].y);}a=Math.abs(a/2)/(ppm*ppm);}
  if(pa.props.surface==='External') extPaintArea+=a; else intPaintArea+=a;
});
h+='<div style="padding:6px;background:#fff;border-radius:4px"><strong>Int Paint Area:</strong> '+intPaintArea.toFixed(1)+' m²</div>';
h+='<div style="padding:6px;background:#fff;border-radius:4px"><strong>Ext Paint Area:</strong> '+extPaintArea.toFixed(1)+' m²</div>';
h+='</div></div>';

h+='<div style="text-align:right;margin-top:12px">';
h+='<button onclick="archExportScheduleCSV()" style="padding:6px 14px;background:#2E7D32;color:#fff;border:none;border-radius:5px;cursor:pointer;font-weight:700;font-size:0.7rem;margin-right:8px">📥 Export CSV</button>';
h+='<button onclick="document.getElementById(\'archSchedModal\').remove()" style="padding:6px 18px;background:#E65100;color:#fff;border:none;border-radius:5px;cursor:pointer;font-weight:700;font-size:0.75rem">Close</button></div>';
h+='</div>';
var existing=document.getElementById('archSchedModal');if(existing)existing.remove();
document.body.insertAdjacentHTML('beforeend',h);
}

// ═══ EXPORT SCHEDULE TO CSV ═══
function archExportScheduleCSV(){
  var csv='Architecture Schedule - '+PROJECT.name+'\n\n';
  // Walls
  csv+='WALLS & PARTITIONS\nTag,Type,Material,Thickness(mm),Height(mm),Length(m),Area(m²),U-Value,Fire Rating\n';
  ARCH_WALLS.forEach(function(w){
    csv+=w.tag+','+w.props.name+','+w.props.mat+','+(w.props.thk||'')+','+(w.props.height||'')+','+w.lenM.toFixed(2)+','+(w.lenM*(w.props.height||3000)/1000).toFixed(2)+','+(w.props.uVal||'')+','+(w.props.fire||'')+'\n';
  });
  csv+='\nDOORS\nTag,Type,Width(mm),Height(mm),Material,Fire Rating\n';
  ARCH_DOORS.forEach(function(d){
    csv+=d.tag+','+d.props.name+','+d.props.w+','+d.props.h+','+d.props.mat+','+(d.props.fire||'')+'\n';
  });
  csv+='\nWINDOWS\nTag,Type,Width(mm),Height(mm),Frame,Sill Level(mm)\n';
  ARCH_WINDOWS.forEach(function(w){
    csv+=w.tag+','+w.props.name+','+w.props.w+','+w.props.h+','+(w.props.frame||'')+','+(w.props.sill||'')+'\n';
  });
  var blob=new Blob([csv],{type:'text/csv'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='Arch_Schedule_'+PROJECT.name+'_'+new Date().toISOString().slice(0,10)+'.csv';a.click();
}
// ═══════════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════════
// WALL TYPE LEGEND — Shows all hatch patterns
// ═══════════════════════════════════════════════════════════════════
function archShowLegend(){
var h='<div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:10001;background:#fff;border:3px solid #37474F;border-radius:14px;box-shadow:0 8px 40px rgba(0,0,0,0.35);padding:16px;font-family:Outfit,sans-serif;min-width:700px;max-width:95vw;max-height:90vh;overflow-y:auto" id="archLegendModal">';
h+='<div style="font-weight:800;color:#37474F;font-size:0.95rem;margin-bottom:12px;border-bottom:2px solid #90A4AE;padding-bottom:8px">🗺️ Wall & Partition Type Legend — Plan Hatch Patterns</div>';

// Group wall types by category
var wallDB=ARCH_WALL_DB;var partDB=ARCH_PART_DB;
var categories={};

function addToCat(db,prefix){
  Object.keys(db).forEach(function(k){
    var w=db[k];var cat=w.cat||'Other';
    if(!categories[cat])categories[cat]=[];
    categories[cat].push({key:k,name:w.name,thk:w.thk,mat:w.mat,hatch:w.hatch||'',color:w.color,fire:w.fire,sri:w.sri,code:w.code,prefix:prefix});
  });
}
addToCat(wallDB,'Wall');addToCat(partDB,'Partition');

Object.keys(categories).forEach(function(cat){
  h+='<div style="margin:10px 0 4px;font-weight:700;font-size:0.75rem;color:#37474F;background:#ECEFF1;padding:4px 8px;border-radius:4px">'+cat+' ('+categories[cat].length+')</div>';
  h+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:6px">';
  categories[cat].forEach(function(item){
    var hatchDesc=getHatchDescription(item.hatch);
    var bgColor=item.color||'#ddd';
    if(bgColor.includes('rgba'))bgColor=bgColor.replace(/[\d.]+\)$/,'0.6)');
    h+='<div style="display:flex;align-items:center;gap:8px;padding:6px 8px;border:1px solid #eee;border-radius:6px;font-size:0.6rem">';
    // Hatch swatch
    h+='<canvas width="60" height="20" data-hatch="'+item.hatch+'" data-color="'+(item.color||'#ddd')+'" class="legend-swatch" style="border:1px solid #ccc;border-radius:3px;flex-shrink:0"></canvas>';
    h+='<div style="flex:1;min-width:0"><strong style="font-size:0.65rem">'+item.name+'</strong>';
    h+='<br>'+item.thk+'mm | '+hatchDesc;
    if(item.fire)h+=' | Fire: '+item.fire;
    if(item.sri)h+=' | SRI: '+item.sri+'dB';
    h+='<br><span style="color:#999;font-size:0.5rem">'+item.mat+'</span>';
    h+='</div></div>';
  });
  h+='</div>';
});

h+='<div style="margin-top:12px;padding:8px;background:#ECEFF1;border-radius:6px;font-size:0.6rem">';
h+='<strong>Hatch Pattern Key:</strong> ';
h+='<span style="margin-right:8px">▦ Brick = Stretcher bond coursing</span>';
h+='<span style="margin-right:8px">▤ Block = Large coursing lines</span>';
h+='<span style="margin-right:8px">◌ Concrete = Stipple dots</span>';
h+='<span style="margin-right:8px">═ Gypsum = Board lines + stud marks</span>';
h+='<span style="margin-right:8px">║ Alu Glass = Frame + glass + mullions</span>';
h+='<span style="margin-right:8px">≋ Insulated = Zigzag insulation fill</span>';
h+='<span style="margin-right:8px">╳ Steel = X-pattern</span>';
h+='<span style="margin-right:8px">┊ Modular = Dashed center + joints</span>';
h+='</div>';

h+='<div style="text-align:right;margin-top:12px">';
h+='<button onclick="archPlaceLegendOnCanvas()" style="padding:6px 16px;background:#37474F;color:#fff;border:none;border-radius:5px;cursor:pointer;font-weight:700;font-size:0.75rem;margin-right:8px">📌 Place on Canvas</button>';
h+='<button onclick="document.getElementById(\'archLegendModal\').remove()" style="padding:6px 16px;background:#eee;border:none;border-radius:5px;cursor:pointer;font-weight:600;font-size:0.75rem">Close</button>';
h+='</div></div>';

var existing=document.getElementById('archLegendModal');if(existing)existing.remove();
document.body.insertAdjacentHTML('beforeend',h);

// Draw hatch swatches on canvases
setTimeout(function(){
  document.querySelectorAll('.legend-swatch').forEach(function(canvas){
    var c=canvas.getContext('2d');
    var ht=canvas.dataset.hatch;
    var col=canvas.dataset.color;
    c.fillStyle=col;c.fillRect(0,0,60,20);
    c.strokeStyle='rgba(0,0,0,0.3)';c.lineWidth=0.5;
    if(ht==='brick'){
      for(var y=0;y<20;y+=4){for(var x=(y%8<4?0:4);x<60;x+=8){c.strokeRect(x,y,8,4);}}
    }else if(ht==='block'){
      for(var y2=0;y2<20;y2+=6){for(var x2=(y2%12<6?0:6);x2<60;x2+=12){c.strokeRect(x2,y2,12,6);}}
    }else if(ht==='conc'){
      c.fillStyle='rgba(80,80,80,0.3)';
      for(var di=0;di<80;di++){c.beginPath();c.arc(Math.random()*60,Math.random()*20,0.6,0,Math.PI*2);c.fill();}
    }else if(ht==='stone'){
      for(var sy=0;sy<20;sy+=5){c.beginPath();c.moveTo(0,sy);c.lineTo(60,sy);c.stroke();}
      for(var sx=0;sx<60;sx+=7+Math.random()*4){c.beginPath();c.moveTo(sx,0);c.lineTo(sx,20);c.stroke();}
    }else if(ht==='steel'){
      for(var xi=0;xi<60;xi+=8){c.beginPath();c.moveTo(xi,0);c.lineTo(xi+8,20);c.stroke();c.beginPath();c.moveTo(xi+8,0);c.lineTo(xi,20);c.stroke();}
    }else if(ht.includes('gypsum')){
      c.beginPath();c.moveTo(0,3);c.lineTo(60,3);c.stroke();c.beginPath();c.moveTo(0,17);c.lineTo(60,17);c.stroke();
      for(var sti=8;sti<60;sti+=10){c.beginPath();c.moveTo(sti,3);c.lineTo(sti,17);c.stroke();}
      if(ht.includes('insul')||ht.includes('fire')){
        c.strokeStyle='rgba(255,140,0,0.3)';
        for(var wi=2;wi<58;wi+=4){c.beginPath();c.moveTo(wi,7);c.lineTo(wi+2,13);c.stroke();}
      }
    }else if(ht.includes('alu_glass')){
      c.strokeStyle='rgba(0,100,200,0.5)';c.beginPath();c.moveTo(0,10);c.lineTo(60,10);c.stroke();
      c.strokeStyle='rgba(70,100,140,0.4)';c.beginPath();c.moveTo(0,2);c.lineTo(60,2);c.stroke();c.beginPath();c.moveTo(0,18);c.lineTo(60,18);c.stroke();
      for(var mi=15;mi<60;mi+=15){c.beginPath();c.moveTo(mi,0);c.lineTo(mi,20);c.stroke();}
    }else if(ht.includes('alu_insul')){
      c.strokeStyle='rgba(70,100,140,0.4)';c.beginPath();c.moveTo(0,2);c.lineTo(60,2);c.stroke();c.beginPath();c.moveTo(0,18);c.lineTo(60,18);c.stroke();
      c.strokeStyle='rgba(120,100,80,0.3)';c.beginPath();c.moveTo(0,5);c.lineTo(60,5);c.stroke();c.beginPath();c.moveTo(0,15);c.lineTo(60,15);c.stroke();
      c.strokeStyle=ht.includes('fire')?'rgba(200,60,60,0.3)':'rgba(255,165,0,0.3)';
      for(var ai=2;ai<58;ai+=4){c.beginPath();c.moveTo(ai,7);c.lineTo(ai+2,13);c.stroke();}
    }else if(ht==='glass'){
      c.strokeStyle='rgba(0,120,180,0.6)';c.lineWidth=1.5;c.beginPath();c.moveTo(0,10);c.lineTo(60,10);c.stroke();
    }else if(ht.includes('modular')){
      c.setLineDash([4,3]);c.beginPath();c.moveTo(0,10);c.lineTo(60,10);c.stroke();c.setLineDash([]);
      for(var mdi=15;mdi<60;mdi+=15){c.beginPath();c.moveTo(mdi,0);c.lineTo(mdi,20);c.stroke();}
    }else if(ht==='alu_panel'){
      c.strokeStyle='rgba(70,100,140,0.3)';c.beginPath();c.moveTo(0,3);c.lineTo(60,3);c.stroke();c.beginPath();c.moveTo(0,17);c.lineTo(60,17);c.stroke();
      c.strokeStyle='rgba(100,130,160,0.15)';for(var pi=0;pi<60;pi+=4){c.beginPath();c.moveTo(pi,0);c.lineTo(pi+20,20);c.stroke();}
    }else if(ht==='alu_half'){
      c.strokeStyle='rgba(70,100,140,0.4)';c.beginPath();c.moveTo(0,2);c.lineTo(60,2);c.stroke();c.beginPath();c.moveTo(0,18);c.lineTo(60,18);c.stroke();
      c.strokeStyle='rgba(100,130,160,0.15)';for(var hpi=0;hpi<30;hpi+=3){c.beginPath();c.moveTo(hpi,2);c.lineTo(hpi+20,18);c.stroke();}
      c.strokeStyle='rgba(70,100,140,0.5)';c.beginPath();c.moveTo(30,0);c.lineTo(30,20);c.stroke();
      c.strokeStyle='rgba(0,100,200,0.3)';c.beginPath();c.moveTo(30,10);c.lineTo(60,10);c.stroke();
    }else if(ht==='cb'){
      c.beginPath();c.moveTo(0,3);c.lineTo(60,3);c.stroke();c.beginPath();c.moveTo(0,17);c.lineTo(60,17);c.stroke();
      for(var ci=0;ci<60;ci+=5){c.beginPath();c.moveTo(ci,5);c.lineTo(ci+5,15);c.stroke();}
    }else if(ht==='panel'){
      c.lineWidth=1;c.beginPath();c.moveTo(0,10);c.lineTo(60,10);c.stroke();
    }
    // Border
    c.strokeStyle='#666';c.lineWidth=0.5;c.strokeRect(0,0,60,20);
  });
},100);
}

function getHatchDescription(ht){
  var map={'brick':'Brick bond','block':'Block coursing','conc':'Stipple dots','stone':'Rubble coursing',
    'steel':'X-frame','gypsum':'Board+stud','gypsum_double':'Dbl board+stud','gypsum_fire':'FR board+insul',
    'gypsum_insul':'Board+insulation','alu_glass':'Alu frame+glass','alu_glass_insul':'Alu+glass+insul',
    'alu_panel':'Alu opaque panel','alu_insul':'Alu+GP+insul','alu_insul_fire':'Alu+FR+insul',
    'alu_half':'Alu half glass/panel','glass':'Glass line','modular':'Dashed modular',
    'modular_insul':'Modular+insul','cb':'Cement board','panel':'Thin panel'};
  return map[ht]||'Solid fill';
}

// Place legend block on canvas as a text annotation
function archPlaceLegendOnCanvas(){
document.getElementById('archLegendModal')?.remove();
cancelAllModes();
// Collect unique wall types currently in drawing
var usedTypes={};
ARCH_WALLS.forEach(function(w){
  var k=w.props.hatch||'solid';
  if(!usedTypes[k])usedTypes[k]={name:w.props.name,thk:w.props.thk,hatch:k,color:w.props.color,count:0};
  usedTypes[k].count++;
});
if(Object.keys(usedTypes).length===0){alert('No walls in drawing to create legend from.');return;}
// Create as text block
var legendText='WALL TYPE LEGEND\n';
Object.keys(usedTypes).forEach(function(k){
  var t=usedTypes[k];
  legendText+=t.name+' ('+t.thk+'mm) ['+getHatchDescription(t.hatch)+'] ×'+t.count+'\n';
});
TX.push({id:Date.now(),x:panX+100/zm,y:panY+100/zm,text:legendText,size:10,color:'#37474F',align:'left'});
document.getElementById('cMode').textContent='📌 Legend placed on canvas (top-left)';
draw();
}

// STAIRCASE DATABASE & DRAWING — IS 1642 / NBC 2016
// ═══════════════════════════════════════════════════════════════════
var ARCH_STAIRS=[];var archStairCounter=1;
var ARCH_STAIR_DB={
STR_1000:{name:'Straight Flight 1000mm',cat:'Straight',w:1000,totalRun:3000,landingW:0,flights:1,riser:150,tread:250,nosing:25,width:1000,handrail:'Both',mat:'RCC',code:'IS 1642 / NBC 2016',color:'#90A4AE'},
STR_1200:{name:'Straight Flight 1200mm',cat:'Straight',w:1200,totalRun:3600,landingW:0,flights:1,riser:150,tread:250,nosing:25,width:1200,handrail:'Both',mat:'RCC',code:'IS 1642',color:'#78909C'},
STR_1500:{name:'Straight Flight 1500mm',cat:'Straight',w:1500,totalRun:4000,landingW:0,flights:1,riser:150,tread:300,nosing:25,width:1500,handrail:'Both',mat:'RCC/Steel',code:'IS 1642',color:'#607D8B'},
L_1000:{name:'L-Shape Stair 1000mm',cat:'L-Shape',w:1000,totalRun:2400,landingW:1000,flights:2,riser:150,tread:250,nosing:25,width:1000,handrail:'Both',mat:'RCC',code:'IS 1642 / NBC 2016',color:'#90A4AE'},
L_1200:{name:'L-Shape Stair 1200mm',cat:'L-Shape',w:1200,totalRun:2800,landingW:1200,flights:2,riser:150,tread:250,nosing:25,width:1200,handrail:'Both',mat:'RCC',code:'IS 1642',color:'#78909C'},
U_1000:{name:'U-Shape Stair 1000mm',cat:'U-Shape',w:1000,totalRun:2400,landingW:1000,flights:2,riser:150,tread:250,nosing:25,width:1000,gap:100,handrail:'Both',mat:'RCC',code:'IS 1642 / NBC 2016',color:'#90A4AE'},
U_1200:{name:'U-Shape Stair 1200mm',cat:'U-Shape',w:1200,totalRun:2800,landingW:1200,flights:2,riser:150,tread:250,nosing:25,width:1200,gap:100,handrail:'Both',mat:'RCC',code:'IS 1642',color:'#78909C'},
U_1500:{name:'U-Shape Stair 1500mm',cat:'U-Shape',w:1500,totalRun:3200,landingW:1500,flights:2,riser:150,tread:300,nosing:25,width:1500,gap:150,handrail:'Both',mat:'RCC',code:'IS 1642',color:'#607D8B'},
SPI_1200:{name:'Spiral Stair ø1200',cat:'Spiral',w:1200,totalRun:0,landingW:0,flights:1,riser:175,tread:200,nosing:0,width:600,handrail:'Outer',mat:'Steel',code:'IS 1642',color:'#546E7A',dia:1200},
SPI_1500:{name:'Spiral Stair ø1500',cat:'Spiral',w:1500,totalRun:0,landingW:0,flights:1,riser:175,tread:220,nosing:0,width:750,handrail:'Outer',mat:'Steel',code:'IS 1642',color:'#546E7A',dia:1500},
SPI_1800:{name:'Spiral Stair ø1800',cat:'Spiral',w:1800,totalRun:0,landingW:0,flights:1,riser:160,tread:250,nosing:0,width:900,handrail:'Outer',mat:'Steel/RCC',code:'IS 1642',color:'#455A64',dia:1800},
DOG_1000:{name:'Dog-Leg Stair 1000mm',cat:'Dog-Leg',w:1000,totalRun:2400,landingW:1000,flights:2,riser:150,tread:250,nosing:25,width:1000,gap:0,handrail:'Both',mat:'RCC',code:'IS 1642 / NBC 2016',color:'#90A4AE'},
DOG_1200:{name:'Dog-Leg Stair 1200mm',cat:'Dog-Leg',w:1200,totalRun:2800,landingW:1200,flights:2,riser:150,tread:250,nosing:25,width:1200,gap:0,handrail:'Both',mat:'RCC',code:'IS 1642',color:'#78909C'},
WDR_1000:{name:'Winder Stair 1000mm',cat:'Winder',w:1000,totalRun:1800,landingW:1000,flights:2,riser:150,tread:250,nosing:25,width:1000,winders:3,handrail:'Both',mat:'RCC',code:'IS 1642',color:'#90A4AE'},
FIRE_1200:{name:'Fire Escape Stair 1200mm',cat:'Fire Escape',w:1200,totalRun:2800,landingW:1200,flights:2,riser:150,tread:250,nosing:25,width:1200,gap:100,handrail:'Both',mat:'RCC/Steel',code:'NBC 2016 Part 4',color:'#D32F2F',fireEscape:true},
FIRE_1500:{name:'Fire Escape Stair 1500mm',cat:'Fire Escape',w:1500,totalRun:3200,landingW:1500,flights:2,riser:150,tread:250,nosing:25,width:1500,gap:100,handrail:'Both',mat:'RCC/Steel',code:'NBC 2016 Part 4',color:'#C62828',fireEscape:true}
};

function archDrawStair(){
cancelAllModes();
archShowPicker('⊠ Select Staircase — IS 1642 / NBC 2016',ARCH_STAIR_DB,function(key){
  document.getElementById('archPickerModal').remove();
  var st=ARCH_STAIR_DB[key];
  archDrawMode='stair';archDrawPts=[];
  var floorHt=ARCH_FLOOR_HT.floorToFloor;
  var customRiser=parseInt(document.getElementById('archExtra_stairRiser')?.value)||st.riser;
  var customTread=parseInt(document.getElementById('archExtra_stairTread')?.value)||st.tread;
  var customWidth=parseInt(document.getElementById('archExtra_stairWidth')?.value)||st.width;
  var numRisers=Math.ceil(floorHt/customRiser);
  var numTreads=numRisers-1;
  var risersPerFlight=st.flights>1?Math.ceil(numRisers/st.flights):numRisers;
  archCurrentProps={type:'stair',key:key,name:st.name,cat:st.cat,w:customWidth,
    riser:customRiser,tread:customTread,nosing:st.nosing,landingW:st.landingW||customWidth,
    flights:st.flights,numRisers:numRisers,numTreads:numTreads,risersPerFlight:risersPerFlight,
    gap:st.gap||0,dia:st.dia||0,mat:st.mat,code:st.code,color:st.color,
    handrail:st.handrail,fireEscape:st.fireEscape||false,winders:st.winders||0,
    totalRun:numTreads*customTread/(st.flights||1),floorHt:floorHt};
  document.getElementById('cMode').textContent='⊠ Stair ['+st.name+' W='+customWidth+'mm]: Click insertion → Click direction | R='+numRisers+' T='+numTreads;
  draw();
},[
  {id:'stairWidth',label:'Stair Width (mm)',type:'number',def:1200,min:600,max:3000,hint:'NBC Min: 1000mm Residential, 1500mm Public'},
  {id:'stairRiser',label:'Riser Height (mm)',type:'number',def:150,min:100,max:200,hint:'NBC Max: 150mm Residential, 175mm Commercial'},
  {id:'stairTread',label:'Tread Depth (mm)',type:'number',def:250,min:200,max:350,hint:'NBC Min: 250mm Residential, 300mm Public'}
]);
}

// ═══ STAIRCASE CLICK HANDLER ═══
function handleStairClick(p){
if(archDrawMode!=='stair')return false;
var snap=oSnap(p.x,p.y,25);
var pt=snap?{x:snap.x,y:snap.y}:{x:p.x,y:p.y};
archDrawPts.push(pt);
if(archDrawPts.length===1){
  document.getElementById('cMode').textContent='⊠ Stair: Click to set direction/end point';
  draw();
}else if(archDrawPts.length>=2){
  svU();
  var dx=archDrawPts[1].x-archDrawPts[0].x,dy=archDrawPts[1].y-archDrawPts[0].y;
  var angle=Math.atan2(dy,dx);
  var tag='ST-'+String(archStairCounter++).padStart(2,'0');
  ARCH_STAIRS.push({
    id:Date.now(),tag:tag,
    x:archDrawPts[0].x,y:archDrawPts[0].y,
    angle:angle,
    props:JSON.parse(JSON.stringify(archCurrentProps))
  });
  archDrawPts=[];
  document.getElementById('cMode').textContent='⊠ Stair ['+tag+'] placed — Click next insertion point';
  draw();
}
return true;
}

// ═══ STAIRCASE RENDERING — 2D Plan View ═══
function drawStaircases(){
if(!ARCH_STAIRS||!ARCH_STAIRS.length)return;
ARCH_STAIRS.forEach(function(st){
  var p=st.props;
  var wPx=p.w/1000*ppm;
  var tPx=p.tread/1000*ppm;
  var nPerFlight=p.risersPerFlight;
  var flightLen=nPerFlight*tPx;
  var landPx=p.landingW/1000*ppm;
  var gapPx=(p.gap||0)/1000*ppm;

  cx.save();
  cx.translate(st.x,st.y);
  cx.rotate(st.angle);

  // ─── SPIRAL STAIRCASE ───
  if(p.cat==='Spiral'){
    var diaPx=(p.dia||1500)/1000*ppm;var rOuter=diaPx/2;var rInner=rOuter*0.2;
    // Outer circle
    cx.strokeStyle=p.fireEscape?'#D32F2F':'#37474F';cx.lineWidth=1.5/zm;
    cx.fillStyle=p.color||'#ECEFF1';cx.globalAlpha=0.5;
    cx.beginPath();cx.arc(0,0,rOuter,0,Math.PI*2);cx.fill();cx.globalAlpha=1;cx.stroke();
    // Inner column
    cx.fillStyle='#455A64';cx.beginPath();cx.arc(0,0,rInner,0,Math.PI*2);cx.fill();cx.stroke();
    // Treads as radial lines
    var totalAngle=Math.PI*1.75; // ~315 degrees for one floor
    var stepAngle=totalAngle/p.numRisers;
    cx.strokeStyle='#546E7A';cx.lineWidth=lwMed();
    for(var i=0;i<=p.numRisers;i++){
      var a=i*stepAngle-Math.PI/2;
      cx.beginPath();cx.moveTo(Math.cos(a)*rInner,Math.sin(a)*rInner);
      cx.lineTo(Math.cos(a)*rOuter,Math.sin(a)*rOuter);cx.stroke();
    }
    // UP arrow
    var midA=totalAngle*0.5-Math.PI/2;
    var arR=(rOuter+rInner)/2;
    cx.strokeStyle=p.fireEscape?'#D32F2F':'#1565C0';cx.lineWidth=2/zm;cx.setLineDash([]);
    cx.beginPath();cx.arc(0,0,arR,-Math.PI/2,midA);cx.stroke();
    // Arrow head
    var ahx=Math.cos(midA)*arR,ahy=Math.sin(midA)*arR;
    cx.fillStyle=p.fireEscape?'#D32F2F':'#1565C0';
    cx.beginPath();cx.moveTo(ahx,ahy);
    cx.lineTo(ahx-5/zm*Math.cos(midA-0.5),ahy-5/zm*Math.sin(midA-0.5));
    cx.lineTo(ahx-5/zm*Math.cos(midA+0.5),ahy-5/zm*Math.sin(midA+0.5));cx.closePath();cx.fill();
  }

  // ─── STRAIGHT STAIRCASE ───
  else if(p.cat==='Straight'){
    // Outline
    cx.fillStyle='rgba(236,239,241,0.5)';cx.strokeStyle=p.fireEscape?'#D32F2F':'#37474F';
    cx.lineWidth=1.2/zm;
    cx.fillRect(0,-wPx/2,flightLen,wPx);cx.strokeRect(0,-wPx/2,flightLen,wPx);
    // Treads
    cx.strokeStyle='#78909C';cx.lineWidth=lwMed();
    for(var i=1;i<nPerFlight;i++){
      cx.beginPath();cx.moveTo(i*tPx,-wPx/2);cx.lineTo(i*tPx,wPx/2);cx.stroke();
    }
    // UP arrow
    cx.strokeStyle=p.fireEscape?'#D32F2F':'#1565C0';cx.lineWidth=1.5/zm;
    cx.beginPath();cx.moveTo(tPx,0);cx.lineTo(flightLen-tPx,0);cx.stroke();
    cx.beginPath();cx.moveTo(flightLen-tPx,0);cx.lineTo(flightLen-tPx-4/zm,-3/zm);
    cx.moveTo(flightLen-tPx,0);cx.lineTo(flightLen-tPx-4/zm,3/zm);cx.stroke();
    // Handrails
    cx.strokeStyle='#455A64';cx.lineWidth=1.8/zm;
    cx.beginPath();cx.moveTo(0,-wPx/2);cx.lineTo(flightLen,-wPx/2);cx.stroke();
    cx.beginPath();cx.moveTo(0,wPx/2);cx.lineTo(flightLen,wPx/2);cx.stroke();
  }

  // ─── U-SHAPE / DOG-LEG STAIRCASE ───
  else if(p.cat==='U-Shape'||p.cat==='Dog-Leg'||p.cat==='Fire Escape'){
    var totalW=wPx*2+gapPx;
    // Flight 1 (going up)
    cx.fillStyle='rgba(236,239,241,0.5)';cx.strokeStyle=p.fireEscape?'#D32F2F':'#37474F';cx.lineWidth=1.2/zm;
    cx.fillRect(0,0,flightLen,wPx);cx.strokeRect(0,0,flightLen,wPx);
    cx.strokeStyle='#78909C';cx.lineWidth=lwMed();
    for(var i=1;i<nPerFlight;i++){cx.beginPath();cx.moveTo(i*tPx,0);cx.lineTo(i*tPx,wPx);cx.stroke();}
    // Landing
    cx.fillStyle='rgba(207,216,220,0.5)';cx.strokeStyle=p.fireEscape?'#D32F2F':'#37474F';cx.lineWidth=1.2/zm;
    cx.fillRect(flightLen,0,landPx,totalW);cx.strokeRect(flightLen,0,landPx,totalW);
    // Cross-hatch landing
    cx.strokeStyle='rgba(120,144,156,0.3)';cx.lineWidth=0.4/zm;
    for(var lx=2/zm;lx<landPx;lx+=5/zm){
      cx.beginPath();cx.moveTo(flightLen+lx,0);cx.lineTo(flightLen+lx,totalW);cx.stroke();
    }
    // Flight 2 (coming back)
    cx.fillStyle='rgba(236,239,241,0.5)';cx.strokeStyle=p.fireEscape?'#D32F2F':'#37474F';cx.lineWidth=1.2/zm;
    var f2y=wPx+gapPx;
    cx.fillRect(0,f2y,flightLen,wPx);cx.strokeRect(0,f2y,flightLen,wPx);
    cx.strokeStyle='#78909C';cx.lineWidth=lwMed();
    for(var i=1;i<nPerFlight;i++){cx.beginPath();cx.moveTo(flightLen-i*tPx,f2y);cx.lineTo(flightLen-i*tPx,f2y+wPx);cx.stroke();}
    // UP arrows
    cx.strokeStyle=p.fireEscape?'#D32F2F':'#1565C0';cx.lineWidth=1.5/zm;
    cx.beginPath();cx.moveTo(tPx,wPx/2);cx.lineTo(flightLen-tPx,wPx/2);cx.stroke();
    cx.beginPath();cx.moveTo(flightLen-tPx,wPx/2);cx.lineTo(flightLen-tPx-4/zm,wPx/2-3/zm);
    cx.moveTo(flightLen-tPx,wPx/2);cx.lineTo(flightLen-tPx-4/zm,wPx/2+3/zm);cx.stroke();
    // DN arrow for flight 2
    cx.beginPath();cx.moveTo(flightLen-tPx,f2y+wPx/2);cx.lineTo(tPx,f2y+wPx/2);cx.stroke();
    cx.beginPath();cx.moveTo(tPx,f2y+wPx/2);cx.lineTo(tPx+4/zm,f2y+wPx/2-3/zm);
    cx.moveTo(tPx,f2y+wPx/2);cx.lineTo(tPx+4/zm,f2y+wPx/2+3/zm);cx.stroke();
    // Handrails
    cx.strokeStyle='#455A64';cx.lineWidth=1.8/zm;
    cx.beginPath();cx.moveTo(0,0);cx.lineTo(flightLen,0);cx.stroke();
    cx.beginPath();cx.moveTo(0,wPx);cx.lineTo(0,wPx+gapPx);cx.stroke(); // gap side
    cx.beginPath();cx.moveTo(0,f2y+wPx);cx.lineTo(flightLen,f2y+wPx);cx.stroke();
    // Gap lines if present
    if(gapPx>0){
      cx.strokeStyle='#B0BEC5';cx.lineWidth=lwThin();cx.setLineDash([2/zm,2/zm]);
      cx.beginPath();cx.moveTo(0,wPx);cx.lineTo(flightLen,wPx);cx.stroke();
      cx.beginPath();cx.moveTo(0,f2y);cx.lineTo(flightLen,f2y);cx.stroke();
      cx.setLineDash([]);
    }
    // Break line (diagonal cut line through middle)
    var midX=flightLen*0.45;
    cx.strokeStyle='#37474F';cx.lineWidth=1/zm;
    cx.beginPath();cx.moveTo(midX-wPx*0.3,-2/zm);cx.lineTo(midX+wPx*0.3,wPx+2/zm);cx.stroke();
  }

  // ─── L-SHAPE STAIRCASE ───
  else if(p.cat==='L-Shape'||p.cat==='Winder'){
    // Flight 1 (horizontal)
    cx.fillStyle='rgba(236,239,241,0.5)';cx.strokeStyle='#37474F';cx.lineWidth=1.2/zm;
    cx.fillRect(0,0,flightLen,wPx);cx.strokeRect(0,0,flightLen,wPx);
    cx.strokeStyle='#78909C';cx.lineWidth=lwMed();
    for(var i=1;i<nPerFlight;i++){cx.beginPath();cx.moveTo(i*tPx,0);cx.lineTo(i*tPx,wPx);cx.stroke();}
    // Landing (corner)
    cx.fillStyle='rgba(207,216,220,0.5)';cx.strokeStyle='#37474F';cx.lineWidth=1.2/zm;
    cx.fillRect(flightLen,0,landPx,landPx);cx.strokeRect(flightLen,0,landPx,landPx);
    if(p.winders>0){
      // Winder treads in landing
      cx.strokeStyle='#78909C';cx.lineWidth=lwMed();
      for(var wi=1;wi<=p.winders;wi++){
        var wa=wi/(p.winders+1)*Math.PI/2;
        cx.beginPath();
        cx.moveTo(flightLen,0);
        cx.lineTo(flightLen+Math.cos(wa)*landPx,Math.sin(wa)*landPx);cx.stroke();
      }
    }
    // Flight 2 (vertical, going down from landing)
    cx.fillStyle='rgba(236,239,241,0.5)';
    cx.fillRect(flightLen,landPx,wPx,flightLen);cx.strokeRect(flightLen,landPx,wPx,flightLen);
    cx.strokeStyle='#78909C';cx.lineWidth=lwMed();
    for(var i=1;i<nPerFlight;i++){cx.beginPath();cx.moveTo(flightLen,landPx+i*tPx);cx.lineTo(flightLen+wPx,landPx+i*tPx);cx.stroke();}
    // UP arrow for flight 1
    cx.strokeStyle='#1565C0';cx.lineWidth=1.5/zm;
    cx.beginPath();cx.moveTo(tPx,wPx/2);cx.lineTo(flightLen-tPx,wPx/2);cx.stroke();
    cx.beginPath();cx.moveTo(flightLen-tPx,wPx/2);cx.lineTo(flightLen-tPx-4/zm,wPx/2-3/zm);
    cx.moveTo(flightLen-tPx,wPx/2);cx.lineTo(flightLen-tPx-4/zm,wPx/2+3/zm);cx.stroke();
    // Handrails
    cx.strokeStyle='#455A64';cx.lineWidth=1.8/zm;
    cx.beginPath();cx.moveTo(0,0);cx.lineTo(flightLen+landPx,0);cx.stroke();
    cx.beginPath();cx.moveTo(0,wPx);cx.lineTo(flightLen,wPx);cx.stroke();
  }

  // ─── LABEL ───
  var fs=Math.max(4,6/zm);
  cx.font='bold '+fs+'px "JetBrains Mono"';cx.textAlign='left';cx.textBaseline='top';
  var lbl=st.tag+' '+p.cat;
  if(p.fireEscape)lbl+=' 🔥';
  var tw=cx.measureText(lbl).width+4/zm;
  cx.fillStyle='rgba(255,255,255,0.92)';cx.fillRect(-1/zm,-wPx/2-fs-4/zm,tw+2/zm,fs+3/zm);
  cx.fillStyle=p.fireEscape?'#D32F2F':'#37474F';cx.fillText(lbl,0,-wPx/2-fs-2/zm);
  // Riser/Tread info
  var info='R'+p.numRisers+'×'+p.riser+' T'+p.numTreads+'×'+p.tread;
  var fs2=Math.max(3.5,5/zm);
  cx.font=fs2+'px "JetBrains Mono"';cx.fillStyle='#78909C';
  cx.fillText(info,0,-wPx/2-2/zm);

  cx.restore();
});
}

// ═══════════════════════════════════════════════════════════════════
// WALL OPTIONS BAR — Show/hide + Chain Mode + Location Line logic
// ═══════════════════════════════════════════════════════════════════
var archWallChainMode=true;

function archShowWallBar(){
  var bar=document.getElementById('archWallBar');
  if(bar)bar.style.display='flex';
  // Sync height value
  var htInput=document.getElementById('archWallHtBar');
  if(htInput)htInput.value=archCurrentProps.height||ARCH_FLOOR_HT.clearHeight;
  // Set Line draw tool active by default
  document.querySelectorAll('.archDrawBtn').forEach(function(b){b.style.background='#fff';b.style.color='#3E2723';});
  var lb=document.getElementById('adLine');if(lb){lb.style.background='#5D4037';lb.style.color='#fff';}
}
function archHideWallBar(){
  var bar=document.getElementById('archWallBar');
  if(bar)bar.style.display='none';
}

// Radius mode toggle
document.getElementById('archRadiusMode')?.addEventListener('change',function(){
  document.getElementById('archWallRadius').disabled=!this.checked;
});

// ═══════════════════════════════════════════════════════════════════
// REVIT-STYLE MODIFY TOOLS — Offset, Mirror, Array, Trim, Split, Align, Join
// ═══════════════════════════════════════════════════════════════════
var archModifyMode=null,archModifyStep=0,archModifyTarget=null;

function archModify(mode){
cancelAllModes();
archModifyMode=mode;archModifyStep=0;archModifyTarget=null;
var labels={offset:'⟷ Offset: Click wall to offset',mirror:'⬌ Mirror: Click element to mirror',
  array:'⧉ Array: Click element to array',trim:'✂ Trim: Click boundary line',
  split:'⫽ Split: Click point on wall to split',align:'⫿ Align: Click reference element',
  join:'⊕ Join: Click first wall'};
document.getElementById('cMode').textContent=(labels[mode]||'Modify: '+mode)+' | Right-click/ESC cancel';
draw();
}

function handleArchModifyClick(p){
if(!archModifyMode)return false;
var snap=oSnap(p.x,p.y,25);
var pt=snap?{x:snap.x,y:snap.y}:{x:p.x,y:p.y};

// ─── OFFSET ───
if(archModifyMode==='offset'){
  if(archModifyStep===0){
    // Find nearest wall
    var best=null,bestD=50;
    ARCH_WALLS.forEach(function(w){
      var dx=w.p2.x-w.p1.x,dy=w.p2.y-w.p1.y;var lsq=dx*dx+dy*dy;if(lsq<1)return;
      var t=Math.max(0,Math.min(1,((pt.x-w.p1.x)*dx+(pt.y-w.p1.y)*dy)/lsq));
      var px=w.p1.x+t*dx,py=w.p1.y+t*dy;
      var d=Math.sqrt((pt.x-px)**2+(pt.y-py)**2);
      if(d<bestD){bestD=d;best=w;}
    });
    if(best){
      archModifyTarget=best;archModifyStep=1;
      document.getElementById('cMode').textContent='⟷ Offset: Click side to offset towards (wall: '+best.tag+')';
    }else{
      document.getElementById('cMode').textContent='⟷ Offset: No wall found nearby — click closer';
    }
    return true;
  }else if(archModifyStep===1&&archModifyTarget){
    var w=archModifyTarget;
    var distStr=prompt('Enter offset distance (mm):','300');
    if(!distStr){archModifyMode=null;return true;}
    var dist=parseFloat(distStr);if(isNaN(dist)||dist<=0){archModifyMode=null;return true;}
    var distPx=dist/1000*ppm;
    var dx=w.p2.x-w.p1.x,dy=w.p2.y-w.p1.y;
    var len=Math.sqrt(dx*dx+dy*dy);var nx=-dy/len,ny=dx/len;
    // Determine side based on click position
    var side=((pt.x-w.p1.x)*nx+(pt.y-w.p1.y)*ny)>0?1:-1;
    svU();
    var tag=(w.type||'wall')==='wall'?'W-':'P-';tag+=String(archWallCounter++).padStart(2,'0');
    ARCH_WALLS.push({
      id:Date.now(),tag:tag,type:w.type||'wall',
      p1:{x:w.p1.x+nx*distPx*side,y:w.p1.y+ny*distPx*side},
      p2:{x:w.p2.x+nx*distPx*side,y:w.p2.y+ny*distPx*side},
      props:JSON.parse(JSON.stringify(w.props)),
      lenPx:w.lenPx,lenM:w.lenM
    });
    document.getElementById('cMode').textContent='⟷ Offset wall created ['+tag+'] at '+dist+'mm — Click next wall to offset';
    archModifyStep=0;archModifyTarget=null;
    draw();return true;
  }
}

// ─── MIRROR ───
if(archModifyMode==='mirror'){
  if(archModifyStep===0){
    var best=null,bestD=50;
    ARCH_WALLS.forEach(function(w){
      var dx=w.p2.x-w.p1.x,dy=w.p2.y-w.p1.y;var lsq=dx*dx+dy*dy;if(lsq<1)return;
      var t=Math.max(0,Math.min(1,((pt.x-w.p1.x)*dx+(pt.y-w.p1.y)*dy)/lsq));
      var px=w.p1.x+t*dx,py=w.p1.y+t*dy;
      var d=Math.sqrt((pt.x-px)**2+(pt.y-py)**2);
      if(d<bestD){bestD=d;best=w;}
    });
    if(best){
      archModifyTarget=best;archModifyStep=1;
      document.getElementById('cMode').textContent='⬌ Mirror: Click Pt1 of mirror axis line';
    }
    return true;
  }else if(archModifyStep===1){
    archDrawPts=[pt];archModifyStep=2;
    document.getElementById('cMode').textContent='⬌ Mirror: Click Pt2 of mirror axis line';
    return true;
  }else if(archModifyStep===2&&archModifyTarget&&archDrawPts.length>=1){
    svU();
    var w=archModifyTarget;
    var ax1=archDrawPts[0],ax2=pt;
    var adx=ax2.x-ax1.x,ady=ax2.y-ax1.y;
    var alen2=adx*adx+ady*ady;if(alen2<1){archModifyMode=null;return true;}
    function mirrorPt(p){
      var t=((p.x-ax1.x)*adx+(p.y-ax1.y)*ady)/alen2;
      var projX=ax1.x+t*adx,projY=ax1.y+t*ady;
      return{x:2*projX-p.x,y:2*projY-p.y};
    }
    var mp1=mirrorPt(w.p1),mp2=mirrorPt(w.p2);
    var tag=(w.type||'wall')==='wall'?'W-':'P-';tag+=String(archWallCounter++).padStart(2,'0');
    var len=Math.sqrt((mp2.x-mp1.x)**2+(mp2.y-mp1.y)**2);
    ARCH_WALLS.push({
      id:Date.now(),tag:tag,type:w.type||'wall',
      p1:mp1,p2:mp2,props:JSON.parse(JSON.stringify(w.props)),lenPx:len,lenM:len/ppm
    });
    document.getElementById('cMode').textContent='⬌ Mirrored wall ['+tag+'] created';
    archModifyMode=null;archDrawPts=[];draw();return true;
  }
}

// ─── ARRAY ───
if(archModifyMode==='array'){
  if(archModifyStep===0){
    var best=null,bestD=50;
    ARCH_WALLS.forEach(function(w){
      var dx=w.p2.x-w.p1.x,dy=w.p2.y-w.p1.y;var lsq=dx*dx+dy*dy;if(lsq<1)return;
      var t=Math.max(0,Math.min(1,((pt.x-w.p1.x)*dx+(pt.y-w.p1.y)*dy)/lsq));
      var px=w.p1.x+t*dx,py=w.p1.y+t*dy;
      var d=Math.sqrt((pt.x-px)**2+(pt.y-py)**2);
      if(d<bestD){bestD=d;best=w;}
    });
    if(best){
      archModifyTarget=best;
      var countStr=prompt('Number of copies:','3');
      var spacingStr=prompt('Spacing between copies (mm):','3000');
      var count=parseInt(countStr)||3;var spacing=parseFloat(spacingStr)||3000;
      var spacingPx=spacing/1000*ppm;
      var dx=best.p2.x-best.p1.x,dy=best.p2.y-best.p1.y;
      var len=Math.sqrt(dx*dx+dy*dy);var nx=-dy/len,ny=dx/len;
      svU();
      for(var i=1;i<=count;i++){
        var tag=(best.type||'wall')==='wall'?'W-':'P-';tag+=String(archWallCounter++).padStart(2,'0');
        ARCH_WALLS.push({
          id:Date.now()+i,tag:tag,type:best.type||'wall',
          p1:{x:best.p1.x+nx*spacingPx*i,y:best.p1.y+ny*spacingPx*i},
          p2:{x:best.p2.x+nx*spacingPx*i,y:best.p2.y+ny*spacingPx*i},
          props:JSON.parse(JSON.stringify(best.props)),lenPx:best.lenPx,lenM:best.lenM
        });
      }
      document.getElementById('cMode').textContent='⧉ Array: '+count+' copies at '+spacing+'mm spacing';
      archModifyMode=null;draw();
    }
    return true;
  }
}

// ─── SPLIT ───
if(archModifyMode==='split'){
  var best=null,bestD=30,bestT=0;
  ARCH_WALLS.forEach(function(w){
    var dx=w.p2.x-w.p1.x,dy=w.p2.y-w.p1.y;var lsq=dx*dx+dy*dy;if(lsq<1)return;
    var t=((pt.x-w.p1.x)*dx+(pt.y-w.p1.y)*dy)/lsq;
    if(t<0.1||t>0.9)return;
    var px=w.p1.x+t*dx,py=w.p1.y+t*dy;
    var d=Math.sqrt((pt.x-px)**2+(pt.y-py)**2);
    if(d<bestD){bestD=d;best=w;bestT=t;}
  });
  if(best){
    svU();
    var splitPt={x:best.p1.x+bestT*(best.p2.x-best.p1.x),y:best.p1.y+bestT*(best.p2.y-best.p1.y)};
    // Create two walls from the split
    var tag1=(best.type||'wall')==='wall'?'W-':'P-';tag1+=String(archWallCounter++).padStart(2,'0');
    var tag2=(best.type||'wall')==='wall'?'W-':'P-';tag2+=String(archWallCounter++).padStart(2,'0');
    var len1=Math.sqrt((splitPt.x-best.p1.x)**2+(splitPt.y-best.p1.y)**2);
    var len2=Math.sqrt((best.p2.x-splitPt.x)**2+(best.p2.y-splitPt.y)**2);
    ARCH_WALLS.push({id:Date.now(),tag:tag1,type:best.type||'wall',
      p1:{x:best.p1.x,y:best.p1.y},p2:{x:splitPt.x,y:splitPt.y},
      props:JSON.parse(JSON.stringify(best.props)),lenPx:len1,lenM:len1/ppm});
    ARCH_WALLS.push({id:Date.now()+1,tag:tag2,type:best.type||'wall',
      p1:{x:splitPt.x,y:splitPt.y},p2:{x:best.p2.x,y:best.p2.y},
      props:JSON.parse(JSON.stringify(best.props)),lenPx:len2,lenM:len2/ppm});
    // Remove original
    var idx=ARCH_WALLS.indexOf(best);if(idx>=0)ARCH_WALLS.splice(idx,1);
    document.getElementById('cMode').textContent='⫽ Split: Wall '+best.tag+' → '+tag1+' + '+tag2;
    archModifyMode=null;draw();
  }
  return true;
}

// ─── TRIM/EXTEND ───
if(archModifyMode==='trim'){
  if(archModifyStep===0){
    // First click = boundary line
    var best=null,bestD=50;
    ARCH_WALLS.forEach(function(w){
      var dx=w.p2.x-w.p1.x,dy=w.p2.y-w.p1.y;var lsq=dx*dx+dy*dy;if(lsq<1)return;
      var t=Math.max(0,Math.min(1,((pt.x-w.p1.x)*dx+(pt.y-w.p1.y)*dy)/lsq));
      var px=w.p1.x+t*dx,py=w.p1.y+t*dy;
      var d=Math.sqrt((pt.x-px)**2+(pt.y-py)**2);
      if(d<bestD){bestD=d;best=w;}
    });
    if(best){
      archModifyTarget=best;archModifyStep=1;
      document.getElementById('cMode').textContent='✂ Trim: Now click wall to trim/extend to boundary ['+best.tag+']';
    }
    return true;
  }else if(archModifyStep===1&&archModifyTarget){
    var boundary=archModifyTarget;
    var best2=null,bestD2=50;
    ARCH_WALLS.forEach(function(w){
      if(w===boundary)return;
      var dx=w.p2.x-w.p1.x,dy=w.p2.y-w.p1.y;var lsq=dx*dx+dy*dy;if(lsq<1)return;
      var t=Math.max(0,Math.min(1,((pt.x-w.p1.x)*dx+(pt.y-w.p1.y)*dy)/lsq));
      var px=w.p1.x+t*dx,py=w.p1.y+t*dy;
      var d=Math.sqrt((pt.x-px)**2+(pt.y-py)**2);
      if(d<bestD2){bestD2=d;best2=w;}
    });
    if(best2){
      svU();
      // Find intersection of best2 with boundary
      var intersect=lineIntersect(best2.p1,best2.p2,boundary.p1,boundary.p2);
      if(intersect){
        // Trim the end closest to click point
        var d1=Math.sqrt((pt.x-best2.p1.x)**2+(pt.y-best2.p1.y)**2);
        var d2=Math.sqrt((pt.x-best2.p2.x)**2+(pt.y-best2.p2.y)**2);
        if(d2<d1){best2.p2={x:intersect.x,y:intersect.y};}
        else{best2.p1={x:intersect.x,y:intersect.y};}
        var newLen=Math.sqrt((best2.p2.x-best2.p1.x)**2+(best2.p2.y-best2.p1.y)**2);
        best2.lenPx=newLen;best2.lenM=newLen/ppm;
        document.getElementById('cMode').textContent='✂ Trimmed wall '+best2.tag+' to boundary '+boundary.tag;
      }else{
        document.getElementById('cMode').textContent='✂ No intersection found between walls';
      }
      archModifyMode=null;archModifyTarget=null;draw();
    }
    return true;
  }
}

// ─── ALIGN ───
if(archModifyMode==='align'){
  if(archModifyStep===0){
    var best=null,bestD=50;
    ARCH_WALLS.forEach(function(w){
      var dx=w.p2.x-w.p1.x,dy=w.p2.y-w.p1.y;var lsq=dx*dx+dy*dy;if(lsq<1)return;
      var t=Math.max(0,Math.min(1,((pt.x-w.p1.x)*dx+(pt.y-w.p1.y)*dy)/lsq));
      var px=w.p1.x+t*dx,py=w.p1.y+t*dy;
      var d=Math.sqrt((pt.x-px)**2+(pt.y-py)**2);
      if(d<bestD){bestD=d;best=w;}
    });
    if(best){
      archModifyTarget=best;archModifyStep=1;
      document.getElementById('cMode').textContent='⫿ Align: Click element to align to ['+best.tag+']';
    }
    return true;
  }else if(archModifyStep===1&&archModifyTarget){
    var ref=archModifyTarget;
    var best2=null,bestD2=50;
    ARCH_WALLS.forEach(function(w){
      if(w===ref)return;
      var dx=w.p2.x-w.p1.x,dy=w.p2.y-w.p1.y;var lsq=dx*dx+dy*dy;if(lsq<1)return;
      var t=Math.max(0,Math.min(1,((pt.x-w.p1.x)*dx+(pt.y-w.p1.y)*dy)/lsq));
      var px=w.p1.x+t*dx,py=w.p1.y+t*dy;
      var d=Math.sqrt((pt.x-px)**2+(pt.y-py)**2);
      if(d<bestD2){bestD2=d;best2=w;}
    });
    if(best2){
      svU();
      // Align: Move best2's closest endpoint to ref line
      var rdx=ref.p2.x-ref.p1.x,rdy=ref.p2.y-ref.p1.y;
      var rlen=Math.sqrt(rdx*rdx+rdy*rdy);var rnx=-rdy/rlen,rny=rdx/rlen;
      // Project both endpoints onto normal direction
      var proj1=((best2.p1.x-ref.p1.x)*rnx+(best2.p1.y-ref.p1.y)*rny);
      var proj2=((best2.p2.x-ref.p1.x)*rnx+(best2.p2.y-ref.p1.y)*rny);
      // Shift wall perpendicular to ref
      var shift=-(proj1+proj2)/2;
      best2.p1.x+=rnx*shift;best2.p1.y+=rny*shift;
      best2.p2.x+=rnx*shift;best2.p2.y+=rny*shift;
      document.getElementById('cMode').textContent='⫿ Aligned wall '+best2.tag+' to '+ref.tag;
      archModifyMode=null;draw();
    }
    return true;
  }
}

// ─── JOIN ───
if(archModifyMode==='join'){
  if(archModifyStep===0){
    var best=null,bestD=50;
    ARCH_WALLS.forEach(function(w){
      var dx=w.p2.x-w.p1.x,dy=w.p2.y-w.p1.y;var lsq=dx*dx+dy*dy;if(lsq<1)return;
      var t=Math.max(0,Math.min(1,((pt.x-w.p1.x)*dx+(pt.y-w.p1.y)*dy)/lsq));
      var px=w.p1.x+t*dx,py=w.p1.y+t*dy;
      var d=Math.sqrt((pt.x-px)**2+(pt.y-py)**2);
      if(d<bestD){bestD=d;best=w;}
    });
    if(best){archModifyTarget=best;archModifyStep=1;
      document.getElementById('cMode').textContent='⊕ Join: Click second wall to join with ['+best.tag+']';}
    return true;
  }else if(archModifyStep===1&&archModifyTarget){
    var wall1=archModifyTarget;
    var best2=null,bestD2=50;
    ARCH_WALLS.forEach(function(w){
      if(w===wall1)return;
      var dx=w.p2.x-w.p1.x,dy=w.p2.y-w.p1.y;var lsq=dx*dx+dy*dy;if(lsq<1)return;
      var t=Math.max(0,Math.min(1,((pt.x-w.p1.x)*dx+(pt.y-w.p1.y)*dy)/lsq));
      var px=w.p1.x+t*dx,py=w.p1.y+t*dy;
      var d=Math.sqrt((pt.x-px)**2+(pt.y-py)**2);
      if(d<bestD2){bestD2=d;best2=w;}
    });
    if(best2){
      svU();
      // Extend both walls to their intersection point
      var inter=lineIntersect(wall1.p1,wall1.p2,best2.p1,best2.p2);
      if(inter){
        // Extend wall1's closest endpoint to intersection
        var d1a=Math.sqrt((wall1.p1.x-inter.x)**2+(wall1.p1.y-inter.y)**2);
        var d1b=Math.sqrt((wall1.p2.x-inter.x)**2+(wall1.p2.y-inter.y)**2);
        if(d1a<d1b){wall1.p1={x:inter.x,y:inter.y};}else{wall1.p2={x:inter.x,y:inter.y};}
        var d2a=Math.sqrt((best2.p1.x-inter.x)**2+(best2.p1.y-inter.y)**2);
        var d2b=Math.sqrt((best2.p2.x-inter.x)**2+(best2.p2.y-inter.y)**2);
        if(d2a<d2b){best2.p1={x:inter.x,y:inter.y};}else{best2.p2={x:inter.x,y:inter.y};}
        // Update lengths
        wall1.lenPx=Math.sqrt((wall1.p2.x-wall1.p1.x)**2+(wall1.p2.y-wall1.p1.y)**2);
        wall1.lenM=wall1.lenPx/ppm;
        best2.lenPx=Math.sqrt((best2.p2.x-best2.p1.x)**2+(best2.p2.y-best2.p1.y)**2);
        best2.lenM=best2.lenPx/ppm;
        document.getElementById('cMode').textContent='⊕ Joined walls '+wall1.tag+' & '+best2.tag+' at intersection';
      }else{
        document.getElementById('cMode').textContent='⊕ No intersection — walls are parallel';
      }
      archModifyMode=null;draw();
    }
    return true;
  }
}
return false;
}

// Line intersection utility
function lineIntersect(p1,p2,p3,p4){
var d=(p1.x-p2.x)*(p3.y-p4.y)-(p1.y-p2.y)*(p3.x-p4.x);
if(Math.abs(d)<0.001)return null;
var t=((p1.x-p3.x)*(p3.y-p4.y)-(p1.y-p3.y)*(p3.x-p4.x))/d;
return{x:p1.x+t*(p2.x-p1.x),y:p1.y+t*(p2.y-p1.y)};
}

// ═══════════════════════════════════════════════════════════════════
// FLOOR OPENING / CUTOUT COMMAND
// ═══════════════════════════════════════════════════════════════════
var ARCH_OPENINGS=[];var archOpeningCounter=1;
var ARCH_PAINT_AREAS=[];var archPaintCounter=1;

function archFloorOpening(){
cancelAllModes();
archDrawMode='floor_opening';archDrawPts=[];
areaMode='rect';areaPts=[];archDrawShape='rect';archShapePts=[];
var label=prompt('Opening Label:','Shaft / Stair / Ramp / Duct / Lift');
archCurrentProps={type:'floor_opening',label:label||'Opening',color:'#D84315'};
archShowAreaShapeBar();
document.getElementById('cMode').textContent='☐ Floor Opening: Draw Rectangle — click 2 corners | Label: '+archCurrentProps.label;
draw();
}

function archWallOpening(){
cancelAllModes();
var widthStr=prompt('Wall Opening Width (mm):','1200');
var heightStr=prompt('Wall Opening Height (mm):','2100');
var sillStr=prompt('Sill Height from FFL (mm):','0');
if(!widthStr)return;
archDrawMode='wall_opening';archDrawPts=[];
archCurrentProps={type:'wall_opening',w:parseInt(widthStr)||1200,h:parseInt(heightStr)||2100,
  sill:parseInt(sillStr)||0,label:'Wall Opening'};
document.getElementById('cMode').textContent='⊟ Wall Opening ['+archCurrentProps.w+'×'+archCurrentProps.h+'mm]: Click on wall to place';
draw();
}

function archPaintingArea(){
cancelAllModes();
var paintDB={
  EMUL_INT:{name:'Interior Emulsion',cat:'Emulsion',coats:2,coverage:12,color:'rgba(255,248,225,0.3)',code:'IS 5411'},
  EMUL_EXT:{name:'Exterior Emulsion',cat:'Emulsion',coats:2,coverage:10,color:'rgba(255,243,224,0.3)',code:'IS 5411'},
  PRIMER:{name:'Primer',cat:'Primer',coats:1,coverage:14,color:'rgba(245,245,245,0.3)',code:'IS 5411'},
  ENAMEL:{name:'Enamel Paint',cat:'Enamel',coats:2,coverage:10,color:'rgba(227,242,253,0.3)',code:'IS 2932'},
  PUTTY:{name:'Wall Putty',cat:'Putty',coats:2,coverage:16,color:'rgba(255,255,255,0.3)',code:'IS 5411'},
  TEXTURE:{name:'Texture Paint',cat:'Texture',coats:1,coverage:6,color:'rgba(239,235,233,0.3)',code:'Proprietary'},
  EPOXY_P:{name:'Epoxy Paint',cat:'Epoxy',coats:2,coverage:8,color:'rgba(179,229,252,0.3)',code:'IS 7118'},
  ANTIFUNGAL:{name:'Anti-Fungal Paint',cat:'Special',coats:2,coverage:10,color:'rgba(200,230,201,0.3)',code:'IS 5411'},
  WEATHER:{name:'Weather Shield Ext',cat:'Weather',coats:2,coverage:8,color:'rgba(255,224,178,0.3)',code:'IS 5411'},
  DISTEMPER:{name:'Distemper',cat:'Distemper',coats:2,coverage:15,color:'rgba(255,253,231,0.3)',code:'IS 428'}
};
archShowPicker('🎨 Select Paint Type — IS 5411',paintDB,function(key){
  document.getElementById('archPickerModal').remove();
  var pt=paintDB[key];
  archDrawMode='paint_area';archDrawPts=[];
  archCurrentProps={type:'paint',key:key,name:pt.name,cat:pt.cat,coats:pt.coats,
    coverage:pt.coverage,color:pt.color,code:pt.code,surface:'Wall'};
  areaMode='rect';areaPts=[];archDrawShape='rect';archShapePts=[];
  archShowAreaShapeBar();
  document.getElementById('cMode').textContent='🎨 Paint ['+pt.name+']: Draw Rect/Poly Area — click corners';
  draw();
},[
  {id:'paintSurface',label:'Surface',type:'select',options:[{v:'Wall',t:'Wall'},{v:'Ceiling',t:'Ceiling'},{v:'Floor',t:'Floor'},{v:'External',t:'External'}],def:'Wall',hint:'Where paint is applied'}
]);
}

function archShowBOQ(){
var totalWallArea=0,totalGlazArea=0,totalPartArea=0;
ARCH_WALLS.forEach(function(w){
  var a=w.lenM*(w.props.height||3000)/1000;
  if(w.type==='wall')totalWallArea+=a;
  else if(w.type==='glazing')totalGlazArea+=a;
  else totalPartArea+=a;
});
alert('🏗 Architecture BOQ Summary\n\n'+
  'Walls: '+ARCH_WALLS.filter(function(w){return w.type==='wall'}).length+' nos | Area: '+totalWallArea.toFixed(1)+' m²\n'+
  'Partitions: '+ARCH_WALLS.filter(function(w){return w.type==='partition'}).length+' nos | Area: '+totalPartArea.toFixed(1)+' m²\n'+
  'Glazing: '+ARCH_WALLS.filter(function(w){return w.type==='glazing'}).length+' nos | Area: '+totalGlazArea.toFixed(1)+' m²\n'+
  'Doors: '+ARCH_DOORS.length+' nos\n'+
  'Windows: '+ARCH_WINDOWS.length+' nos\n'+
  'False Ceilings: '+ARCH_FALSECEILS.length+' zones\n'+
  '\nUse Schedule for detailed breakdown.');
}

// ═══════════════════════════════════════════════════════════════
// FREEHAND SKETCH / DRAWING TOOL ENGINE
// ═══════════════════════════════════════════════════════════════
var SKETCH_STROKES = []; // [{tool,pts:[{x,y}],color,width,opacity,lineStyle,filled,fillColor,hatch,closed}]
var _sketchActive = false;
var _sketchTool = null;
var _sketchDrawing = false;
var _sketchCurrent = null; // stroke being drawn
var _sketchStyle = {color:'#212121',width:2,opacity:1,lineStyle:'solid',filled:false,hatch:'lines'};
var _sketchUndoStack = [];

function sketchSetTool(tool){
  // Deactivate other arch modes
  archDrawMode = null;
  archDrawPts = [];
  archHideWallBar();

  _sketchTool = tool;
  _sketchActive = true;
  _sketchDrawing = false;
  _sketchCurrent = null;

  // Show sketch options bar
  document.getElementById('sketchBar').style.display = 'flex';

  // Highlight active tool button
  document.querySelectorAll('.skbtn').forEach(function(b){b.style.outline='none';b.style.outlineOffset='0'});
  var btn = document.getElementById('skTool' + tool.charAt(0).toUpperCase() + tool.slice(1));
  if(!btn){
    document.querySelectorAll('.skbtn').forEach(function(b){
      if(b.textContent.toLowerCase().indexOf(tool)>=0) btn=b;
    });
  }
  if(btn){ btn.style.outline='3px solid #212121'; btn.style.outlineOffset='-1px'; }

  // Update label
  var labels = {pen:'✏ Pen',brush:'🖌 Brush',marker:'🖊 Marker',highlighter:'🟡 Highlighter',
    line:'╱ Line',rect:'▭ Rectangle',circle:'○ Circle',ellipse:'⬮ Ellipse',arc:'⌒ Arc',
    polygon:'⬠ Polygon',arrow:'→ Arrow',fill:'◼ Fill',hatch:'▦ Hatch',eraser:'⌫ Eraser'};
  document.getElementById('skToolLabel').textContent = (labels[tool]||tool) + ' |';

  // Set default widths per tool
  var defWidths = {pen:2,brush:6,marker:4,highlighter:12,line:2,rect:2,circle:2,ellipse:2,arc:2,polygon:2,arrow:2,eraser:15};
  if(defWidths[tool]){
    document.getElementById('skWidth').value = defWidths[tool];
    document.getElementById('skWidthVal').textContent = defWidths[tool]+'px';
  }
  // Highlighter default opacity
  if(tool==='highlighter'){
    document.getElementById('skOpacity').value = 40;
    document.getElementById('skOpVal').textContent = '40%';
    skSetColor('#F9A825');
  }

  sketchUpdateStyle();
  document.getElementById('cMode').textContent = '✏ SKETCH: ' + (labels[tool]||tool) + ' — Click to draw';
}

function sketchUpdateStyle(){
  _sketchStyle.color = document.getElementById('skColor').value;
  _sketchStyle.width = parseInt(document.getElementById('skWidth').value) || 2;
  _sketchStyle.opacity = (parseInt(document.getElementById('skOpacity').value) || 100) / 100;
  _sketchStyle.lineStyle = document.getElementById('skLineStyle').value;
  _sketchStyle.filled = document.getElementById('skFilled').checked;
  _sketchStyle.hatch = document.getElementById('skHatchType').value;
}

function skSetColor(c){
  document.getElementById('skColor').value = c;
  sketchUpdateStyle();
}

function sketchDeactivate(){
  _sketchActive = false;
  _sketchTool = null;
  _sketchDrawing = false;
  _sketchCurrent = null;
  document.getElementById('sketchBar').style.display = 'none';
  document.querySelectorAll('.skbtn').forEach(function(b){b.style.outline='none';b.style.outlineOffset='0'});
}

// ═══ SKETCH MOUSE HANDLERS — called from main canvas handlers ═══
function sketchMouseDown(wx, wy){
  if(!_sketchActive || !_sketchTool) return false;

  if(_sketchTool === 'eraser'){
    sketchEraseAt(wx, wy);
    return true;
  }

  _sketchDrawing = true;
  _sketchCurrent = {
    tool: _sketchTool,
    pts: [{x:wx, y:wy}],
    color: _sketchStyle.color,
    width: _sketchStyle.width,
    opacity: _sketchStyle.opacity,
    lineStyle: _sketchStyle.lineStyle,
    filled: _sketchStyle.filled,
    hatch: _sketchStyle.hatch,
    closed: false
  };
  return true;
}

function sketchMouseMove(wx, wy){
  if(!_sketchActive || !_sketchDrawing || !_sketchCurrent) return false;

  if(_sketchTool === 'pen' || _sketchTool === 'brush' || _sketchTool === 'marker' || _sketchTool === 'highlighter'){
    _sketchCurrent.pts.push({x:wx, y:wy});
  } else {
    // For shapes, only store start + current (2 points)
    if(_sketchCurrent.pts.length < 2) _sketchCurrent.pts.push({x:wx, y:wy});
    else _sketchCurrent.pts[1] = {x:wx, y:wy};
  }
  draw();
  return true;
}

function sketchMouseUp(wx, wy){
  if(!_sketchActive || !_sketchDrawing || !_sketchCurrent) return false;
  _sketchDrawing = false;

  // Finalize the stroke
  if(_sketchCurrent.pts.length >= 2 ||
    (_sketchTool==='pen'||_sketchTool==='brush'||_sketchTool==='marker'||_sketchTool==='highlighter')){
    if(_sketchCurrent.pts.length < 2 && _sketchCurrent.pts.length > 0){
      _sketchCurrent.pts.push({x:wx, y:wy});
    }
    // For shapes that should close
    if(_sketchTool==='rect'||_sketchTool==='polygon'||_sketchTool==='fill'||_sketchTool==='hatch'){
      _sketchCurrent.closed = true;
    }
    _sketchUndoStack.push(JSON.stringify(_sketchCurrent));
    SKETCH_STROKES.push(_sketchCurrent);
    svU();
  }
  _sketchCurrent = null;
  draw();
  return true;
}

function sketchEraseAt(wx, wy){
  var eraseDist = (_sketchStyle.width * 3) / zm;
  for(var i = SKETCH_STROKES.length - 1; i >= 0; i--){
    var s = SKETCH_STROKES[i];
    for(var j = 0; j < s.pts.length; j++){
      var dx = s.pts[j].x - wx, dy = s.pts[j].y - wy;
      if(Math.sqrt(dx*dx+dy*dy) < eraseDist){
        SKETCH_STROKES.splice(i, 1);
        svU();
        draw();
        document.getElementById('cMode').textContent = '⌫ Erased stroke';
        return;
      }
    }
  }
}

function sketchUndoStroke(){
  if(SKETCH_STROKES.length === 0) return;
  SKETCH_STROKES.pop();
  svU();
  draw();
  document.getElementById('cMode').textContent = '↩ Undo sketch stroke (' + SKETCH_STROKES.length + ' remaining)';
}

function sketchClearAll(){
  if(SKETCH_STROKES.length === 0) return;
  if(!confirm('Clear all ' + SKETCH_STROKES.length + ' sketch strokes?')) return;
  svU();
  SKETCH_STROKES = [];
  draw();
  document.getElementById('cMode').textContent = '✕ All sketch strokes cleared';
}

function sketchToggleGrid(){
  var snap = document.getElementById('skSnap');
  snap.checked = !snap.checked;
  document.getElementById('cMode').textContent = 'Sketch grid snap: ' + (snap.checked ? 'ON' : 'OFF');
}

// ═══ SKETCH RENDERING ═══
function drawSketchStrokes(cx){
  // Draw completed strokes
  for(var i = 0; i < SKETCH_STROKES.length; i++){
    drawSingleSketchStroke(cx, SKETCH_STROKES[i]);
  }
  // Draw current stroke being drawn (preview)
  if(_sketchCurrent && _sketchCurrent.pts.length >= 1){
    drawSingleSketchStroke(cx, _sketchCurrent);
  }
}

function drawSingleSketchStroke(cx, s){
  cx.save();
  cx.globalAlpha = s.opacity;
  cx.strokeStyle = s.color;
  cx.fillStyle = s.color;
  cx.lineWidth = s.width / zm;
  cx.lineCap = (s.tool==='brush') ? 'round' : 'butt';
  cx.lineJoin = 'round';

  // Line style
  if(s.lineStyle==='dashed') cx.setLineDash([8/zm,4/zm]);
  else if(s.lineStyle==='dotted') cx.setLineDash([2/zm,3/zm]);
  else if(s.lineStyle==='dash-dot') cx.setLineDash([8/zm,3/zm,2/zm,3/zm]);
  else cx.setLineDash([]);

  var pts = s.pts;
  if(pts.length < 1){ cx.restore(); return; }

  if(s.tool==='pen' || s.tool==='brush' || s.tool==='marker' || s.tool==='highlighter'){
    // Freehand path
    if(s.tool==='brush') cx.lineWidth = (s.width * 1.5) / zm;
    if(s.tool==='marker') cx.lineWidth = (s.width * 1.2) / zm;
    if(s.tool==='highlighter'){ cx.lineWidth = (s.width * 2.5) / zm; cx.lineCap='round'; }
    cx.beginPath();
    cx.moveTo(pts[0].x, pts[0].y);
    for(var j=1; j<pts.length; j++){
      // Smooth using quadratic bezier for brush
      if(s.tool==='brush' && j < pts.length-1){
        var mx = (pts[j].x + pts[j+1].x)/2;
        var my = (pts[j].y + pts[j+1].y)/2;
        cx.quadraticCurveTo(pts[j].x, pts[j].y, mx, my);
      } else {
        cx.lineTo(pts[j].x, pts[j].y);
      }
    }
    cx.stroke();

  } else if(s.tool==='line' || s.tool==='arrow'){
    if(pts.length >= 2){
      cx.beginPath();
      cx.moveTo(pts[0].x, pts[0].y);
      cx.lineTo(pts[1].x, pts[1].y);
      cx.stroke();
      // Arrow head
      if(s.tool==='arrow'){
        var dx = pts[1].x-pts[0].x, dy = pts[1].y-pts[0].y;
        var angle = Math.atan2(dy, dx);
        var headLen = 12/zm;
        cx.beginPath();
        cx.moveTo(pts[1].x, pts[1].y);
        cx.lineTo(pts[1].x - headLen*Math.cos(angle-0.4), pts[1].y - headLen*Math.sin(angle-0.4));
        cx.moveTo(pts[1].x, pts[1].y);
        cx.lineTo(pts[1].x - headLen*Math.cos(angle+0.4), pts[1].y - headLen*Math.sin(angle+0.4));
        cx.stroke();
      }
    }

  } else if(s.tool==='rect'){
    if(pts.length >= 2){
      var rx=Math.min(pts[0].x,pts[1].x), ry=Math.min(pts[0].y,pts[1].y);
      var rw=Math.abs(pts[1].x-pts[0].x), rh=Math.abs(pts[1].y-pts[0].y);
      if(s.filled){ cx.fillRect(rx,ry,rw,rh); }
      cx.strokeRect(rx,ry,rw,rh);
      // Hatch
      if(s.tool==='hatch' || (s.hatch && s.filled)){
        drawSketchHatch(cx, [{x:rx,y:ry},{x:rx+rw,y:ry},{x:rx+rw,y:ry+rh},{x:rx,y:ry+rh}], s);
      }
    }

  } else if(s.tool==='circle'){
    if(pts.length >= 2){
      var cdx=pts[1].x-pts[0].x, cdy=pts[1].y-pts[0].y;
      var cr=Math.sqrt(cdx*cdx+cdy*cdy);
      cx.beginPath();
      cx.arc(pts[0].x, pts[0].y, cr, 0, Math.PI*2);
      if(s.filled) cx.fill();
      cx.stroke();
    }

  } else if(s.tool==='ellipse'){
    if(pts.length >= 2){
      var eax=Math.abs(pts[1].x-pts[0].x), eay=Math.abs(pts[1].y-pts[0].y);
      var ecx=(pts[0].x+pts[1].x)/2, ecy=(pts[0].y+pts[1].y)/2;
      cx.beginPath();
      cx.ellipse(ecx, ecy, eax/2, eay/2, 0, 0, Math.PI*2);
      if(s.filled) cx.fill();
      cx.stroke();
    }

  } else if(s.tool==='arc'){
    if(pts.length >= 2){
      var adx=pts[1].x-pts[0].x, ady=pts[1].y-pts[0].y;
      var ar=Math.sqrt(adx*adx+ady*ady);
      var startAngle = Math.atan2(ady,adx);
      cx.beginPath();
      cx.arc(pts[0].x, pts[0].y, ar, startAngle, startAngle + Math.PI);
      cx.stroke();
    }

  } else if(s.tool==='fill' || s.tool==='hatch'){
    if(pts.length >= 2){
      var fx=Math.min(pts[0].x,pts[1].x), fy=Math.min(pts[0].y,pts[1].y);
      var fw=Math.abs(pts[1].x-pts[0].x), fh=Math.abs(pts[1].y-pts[0].y);
      if(s.tool==='fill'){
        cx.globalAlpha = s.opacity * 0.4;
        cx.fillRect(fx,fy,fw,fh);
        cx.globalAlpha = s.opacity;
        cx.strokeRect(fx,fy,fw,fh);
      }
      if(s.tool==='hatch'){
        cx.strokeRect(fx,fy,fw,fh);
        drawSketchHatch(cx,[{x:fx,y:fy},{x:fx+fw,y:fy},{x:fx+fw,y:fy+fh},{x:fx,y:fy+fh}],s);
      }
    }
  }

  cx.setLineDash([]);
  cx.restore();
}

function drawSketchHatch(cx, bounds, s){
  if(!bounds || bounds.length < 3) return;
  var minX=bounds[0].x,maxX=bounds[0].x,minY=bounds[0].y,maxY=bounds[0].y;
  for(var i=1;i<bounds.length;i++){
    if(bounds[i].x<minX)minX=bounds[i].x;if(bounds[i].x>maxX)maxX=bounds[i].x;
    if(bounds[i].y<minY)minY=bounds[i].y;if(bounds[i].y>maxY)maxY=bounds[i].y;
  }
  var sp = 10/zm;
  cx.save();
  cx.strokeStyle = s.color;
  cx.lineWidth = (s.width*0.5)/zm;
  cx.globalAlpha = s.opacity * 0.6;

  // Clip to bounds
  cx.beginPath();
  cx.moveTo(bounds[0].x,bounds[0].y);
  for(var i=1;i<bounds.length;i++) cx.lineTo(bounds[i].x,bounds[i].y);
  cx.closePath();
  cx.clip();

  if(s.hatch==='lines' || s.hatch==='cross'){
    for(var d=minX+minY-maxY; d<maxX+maxY; d+=sp){
      cx.beginPath();cx.moveTo(d-minY+minY,minY);cx.lineTo(d-maxY+minY,maxY);cx.stroke();
    }
    if(s.hatch==='cross'){
      for(var d=minX-maxX+minY; d<maxX+maxY; d+=sp){
        cx.beginPath();cx.moveTo(minX,d-minX+minY);cx.lineTo(maxX,d-maxX+minY);cx.stroke();
      }
    }
  } else if(s.hatch==='dots'){
    for(var y=minY;y<maxY;y+=sp){
      for(var x=minX;x<maxX;x+=sp){
        cx.beginPath();cx.arc(x,y,1/zm,0,Math.PI*2);cx.fill();
      }
    }
  } else if(s.hatch==='brick'){
    var bw=16/zm,bh=8/zm;
    for(var y=minY;y<maxY;y+=bh){
      var row=Math.round((y-minY)/bh);
      var off=(row%2===0)?0:bw/2;
      cx.beginPath();cx.moveTo(minX,y);cx.lineTo(maxX,y);cx.stroke();
      for(var x=minX+off;x<maxX;x+=bw){
        cx.beginPath();cx.moveTo(x,y);cx.lineTo(x,y+bh);cx.stroke();
      }
    }
  } else {
    // Default: 45 degree lines
    for(var d=minX+minY-maxY;d<maxX+maxY;d+=sp){
      cx.beginPath();cx.moveTo(d-minY+minY,minY);cx.lineTo(d-maxY+minY,maxY);cx.stroke();
    }
  }
  cx.restore();
}

// ═══ CUTOUT TOOLS ═══
function archRoofCutout(){
  archCurrentProps = {type:'roof_opening',name:'Roof Cutout',color:'#B71C1C'};
  archDrawMode = 'floor_opening'; // Reuse floor opening sketch mode
  document.getElementById('cMode').textContent = '⌂ Roof Cutout: Draw rect/poly area for roof opening';
}

function archPartCutout(){
  archWallOpening(); // Reuses the wall opening mechanism
  document.getElementById('cMode').textContent = '┃ Partition Cutout: Click on partition to create opening';
}

// ═══ INCLUDE SKETCH IN SAVE/LOAD ═══
// Patch into existing save/load by adding SKETCH_STROKES
var _origSaveP = typeof saveP === 'function' ? saveP : null;
// (Save/load will pick up SKETCH_STROKES from captureCurrentState/restoreAppStateFromJSON)

// ═══ HOOK INTO MAIN CANVAS MOUSE EVENTS ═══
// We need to intercept canvas mouse events for sketch mode
var _origCanvasMouseDown = null;
(function(){
  var cv = document.getElementById('cv');
  if(!cv) return;

  function skGetWorldPt(e){
    var rect = cv.getBoundingClientRect();
    var wx = ((e.clientX-rect.left) - panX)/zm;
    var wy = ((e.clientY-rect.top) - panY)/zm;
    if(document.getElementById('skSnap') && document.getElementById('skSnap').checked){
      var snapSp = gridSp || 50;
      wx = Math.round(wx/snapSp)*snapSp;
      wy = Math.round(wy/snapSp)*snapSp;
    }
    return {x:wx, y:wy};
  }

  cv.addEventListener('mousedown', function(e){
    if(!_sketchActive || !_sketchTool) return;
    if(e.button !== 0) return;
    var pt = skGetWorldPt(e);
    if(sketchMouseDown(pt.x, pt.y)){
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);

  cv.addEventListener('mousemove', function(e){
    if(!_sketchActive || !_sketchDrawing) return;
    var pt = skGetWorldPt(e);
    if(sketchMouseMove(pt.x, pt.y)){
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);

  cv.addEventListener('mouseup', function(e){
    if(!_sketchActive || !_sketchDrawing) return;
    var pt = skGetWorldPt(e);
    if(sketchMouseUp(pt.x, pt.y)){
      e.stopPropagation();
      e.preventDefault();
    }
  }, true);

  // ESC to deactivate sketch
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && _sketchActive){
      sketchDeactivate();
      document.getElementById('cMode').textContent = 'Sketch mode deactivated';
      draw();
    }
  });
})();
var _hScrollDrag=false,_vScrollDrag=false,_scrollDragStart=0,_scrollPanStart=0;
var _SCROLL_WORLD=6000; // Virtual world size in canvas units

function updateScrollbars(){
  var cvEl=document.getElementById('cv');
  if(!cvEl)return;
  var cw=cvEl.width,ch=cvEl.height;
  var worldW=_SCROLL_WORLD*zm, worldH=_SCROLL_WORLD*zm;
  // Horizontal
  var hTrack=document.getElementById('hScrollTrack');
  var hThumb=document.getElementById('hScrollThumb');
  if(hTrack&&hThumb){
    var trackW=hTrack.offsetWidth||cw-14;
    var thumbW=Math.max(40,Math.min(trackW-10,(cw/worldW)*trackW));
    var scrollRange=trackW-thumbW;
    // panX: 0 = left edge, negative = scrolled right
    var panRatio=(-panX)/(worldW-cw);
    panRatio=Math.max(0,Math.min(1,panRatio));
    var thumbLeft=panRatio*scrollRange;
    hThumb.style.width=thumbW+'px';
    hThumb.style.left=thumbLeft+'px';
  }
  // Vertical
  var vTrack=document.getElementById('vScrollTrack');
  var vThumb=document.getElementById('vScrollThumb');
  if(vTrack&&vThumb){
    var trackH=vTrack.offsetHeight||ch-14;
    var thumbH=Math.max(40,Math.min(trackH-10,(ch/worldH)*trackH));
    var scrollRangeV=trackH-thumbH;
    var panRatioV=(-panY)/(worldH-ch);
    panRatioV=Math.max(0,Math.min(1,panRatioV));
    var thumbTop=panRatioV*scrollRangeV;
    vThumb.style.height=thumbH+'px';
    vThumb.style.top=thumbTop+'px';
  }
}

function startHScroll(e){
  e.preventDefault();e.stopPropagation();
  _hScrollDrag=true;
  _scrollDragStart=e.clientX;
  _scrollPanStart=panX;
  document.getElementById('hScrollThumb').style.background='rgba(0,0,0,0.45)';
  document.addEventListener('mousemove',onHScrollMove);
  document.addEventListener('mouseup',onHScrollUp);
}
function onHScrollMove(e){
  if(!_hScrollDrag)return;
  var hTrack=document.getElementById('hScrollTrack');
  var hThumb=document.getElementById('hScrollThumb');
  var trackW=hTrack.offsetWidth;
  var thumbW=parseFloat(hThumb.style.width)||40;
  var scrollRange=trackW-thumbW;
  if(scrollRange<=0)return;
  var dx=e.clientX-_scrollDragStart;
  var worldW=_SCROLL_WORLD*zm;
  var cw=document.getElementById('cv').width;
  var panDelta=-(dx/scrollRange)*(worldW-cw);
  panX=_scrollPanStart+panDelta;
  draw();updateScrollbars();
}
function onHScrollUp(){
  _hScrollDrag=false;
  document.getElementById('hScrollThumb').style.background='rgba(0,0,0,0.25)';
  document.removeEventListener('mousemove',onHScrollMove);
  document.removeEventListener('mouseup',onHScrollUp);
}

function startVScroll(e){
  e.preventDefault();e.stopPropagation();
  _vScrollDrag=true;
  _scrollDragStart=e.clientY;
  _scrollPanStart=panY;
  document.getElementById('vScrollThumb').style.background='rgba(0,0,0,0.45)';
  document.addEventListener('mousemove',onVScrollMove);
  document.addEventListener('mouseup',onVScrollUp);
}
function onVScrollMove(e){
  if(!_vScrollDrag)return;
  var vTrack=document.getElementById('vScrollTrack');
  var vThumb=document.getElementById('vScrollThumb');
  var trackH=vTrack.offsetHeight;
  var thumbH=parseFloat(vThumb.style.height)||40;
  var scrollRange=trackH-thumbH;
  if(scrollRange<=0)return;
  var dy=e.clientY-_scrollDragStart;
  var worldH=_SCROLL_WORLD*zm;
  var ch=document.getElementById('cv').height;
  var panDelta=-(dy/scrollRange)*(worldH-ch);
  panY=_scrollPanStart+panDelta;
  draw();updateScrollbars();
}
function onVScrollUp(){
  _vScrollDrag=false;
  document.getElementById('vScrollThumb').style.background='rgba(0,0,0,0.25)';
  document.removeEventListener('mousemove',onVScrollMove);
  document.removeEventListener('mouseup',onVScrollUp);
}

// Click on track (not thumb) to jump
document.getElementById('hScrollTrack')?.addEventListener('mousedown',function(e){
  if(e.target.id==='hScrollThumb')return;
  var rect=this.getBoundingClientRect();
  var clickX=(e.clientX-rect.left)/rect.width;
  var worldW=_SCROLL_WORLD*zm;
  var cw=document.getElementById('cv').width;
  panX=-(clickX*(worldW-cw));
  draw();updateScrollbars();
});
document.getElementById('vScrollTrack')?.addEventListener('mousedown',function(e){
  if(e.target.id==='vScrollThumb')return;
  var rect=this.getBoundingClientRect();
  var clickY=(e.clientY-rect.top)/rect.height;
  var worldH=_SCROLL_WORLD*zm;
  var ch=document.getElementById('cv').height;
  panY=-(clickY*(worldH-ch));
  draw();updateScrollbars();
});

// Hook into draw() to update scrollbars
var _origDraw=typeof draw==='function'?draw:null;
if(_origDraw){
  var _drawPatched=false;
  // We'll update scrollbars after each draw cycle via requestAnimationFrame
  setInterval(updateScrollbars,200);
}
// Initial update
setTimeout(updateScrollbars,500);


// ═══════════════════════════════════════════════════════════════════════
// ██████  ██████   ██████       ██ ███████  ██████ ████████
// ██   ██ ██   ██ ██    ██      ██ ██      ██         ██
// ██████  ██████  ██    ██      ██ █████   ██         ██
// ██      ██   ██ ██    ██ ██   ██ ██      ██         ██
// ██      ██   ██  ██████   █████  ███████  ██████    ██
// MANAGER + MULTI-CANVAS SYSTEM
// ═══════════════════════════════════════════════════════════════════════

var PROJECT = {
  customer: '',
  name: '',
  location: '',
  latitude: '',
  longitude: '',
  application: '',
  area: '',
  floorsBasement: 0,
  floorsGround: 1,
  floorsUpper: 0,
  floorsTotal: 1,
  floorList: [{id:'G',name:'Ground Floor',type:'ground'}],
  floorElevations: [],
  folder: '',
  paperSize: 'A3',
  orientation: 'landscape',
  scale: 50,
  drawnBy: '',
  checkedBy: '',
  revNo: 'R0',
  date: new Date().toISOString().slice(0,10),
  created: null
};

// Paper dimensions in mm (width x height in portrait)
var PAPER_DIMS = {
  A4: {w:210,h:297}, A3: {w:297,h:420}, A2: {w:420,h:594},
  A1: {w:594,h:841}, A0: {w:841,h:1189}
};

// Canvas/Tab System
var CANVASES = []; // Array of canvas state objects
var activeCanvasIdx = 0;
var _tabCtxIdx = -1; // For right-click context menu
var _projectCreated = false;

// Service auto-assign order
var SVC_AUTO_ORDER = ['HVAC','PLMB','FIRE','ELEC','LV','ARCH','ALL'];
var SVC_NAMES = {ALL:'All MEP',HVAC:'HVAC',PLMB:'Plumbing',FIRE:'Fire Fighting',ELEC:'Electrical',LV:'Low Voltage',ARCH:'Architectural'};
var SVC_ICONS = {ALL:'🏗️',HVAC:'❄️',PLMB:'🔧',FIRE:'🔥',ELEC:'⚡',LV:'📡',ARCH:'🧱'};
var SVC_COLORS = {ALL:'svc-all',HVAC:'svc-hvac',PLMB:'svc-plmb',FIRE:'svc-fire',ELEC:'svc-elec',LV:'svc-lv',ARCH:'svc-arch'};

// ═══ Project Setup Functions ═══

function selLayoutSize(el){
  document.querySelectorAll('.layout-sz-btn').forEach(function(b){b.classList.remove('active')});
  el.classList.add('active');
}
function selOrient(el){
  document.querySelectorAll('.orient-btn').forEach(function(b){b.classList.remove('active')});
  el.classList.add('active');
}

// Auto-populate folder name from project name
document.getElementById('projName').addEventListener('input',function(){
  var fn = this.value.trim().replace(/[^a-zA-Z0-9_\-\s]/g,'').replace(/\s+/g,'_');
  document.getElementById('projFolder').placeholder = fn || 'Auto-generated from Project Name';
});

// Set today's date
document.getElementById('projDate').value = new Date().toISOString().slice(0,10);

// ═══ City Selection — auto-fill lat/lng ═══
function onCitySelect(sel){
  var opt = sel.options[sel.selectedIndex];
  if(sel.value === '_custom'){
    document.getElementById('projLocationCustom').style.display = 'block';
    document.getElementById('projLat').value = '';
    document.getElementById('projLng').value = '';
    document.getElementById('projLocationCustom').focus();
  } else {
    document.getElementById('projLocationCustom').style.display = 'none';
    document.getElementById('projLocationCustom').value = '';
    var lat = opt.getAttribute('data-lat');
    var lng = opt.getAttribute('data-lng');
    if(lat) document.getElementById('projLat').value = lat;
    if(lng) document.getElementById('projLng').value = lng;
  }
}

// ═══ Floor Category Toggle & Builder ═══
function toggleFloorCat(cat){
  if(cat==='basement'){
    var ck = document.getElementById('flCkBase');
    var panel = document.getElementById('flInputBase');
    var label = document.getElementById('flCatBase');
    if(ck.checked){
      panel.style.display = 'block';
      label.style.borderColor = '#795548';
      label.style.background = '#EFEBE9';
    } else {
      panel.style.display = 'none';
      label.style.borderColor = '#e2e8f0';
      label.style.background = '#f8fafc';
    }
  } else if(cat==='upper'){
    var ck = document.getElementById('flCkUpper');
    var panel = document.getElementById('flInputUpper');
    var label = document.getElementById('flCatUpper');
    if(ck.checked){
      panel.style.display = 'block';
      label.style.borderColor = '#1565C0';
      label.style.background = '#E3F2FD';
    } else {
      panel.style.display = 'none';
      label.style.borderColor = '#e2e8f0';
      label.style.background = '#f8fafc';
    }
  }
  buildFloorList();
}

function buildFloorList(){
  var hasBase = document.getElementById('flCkBase').checked;
  var hasUpper = document.getElementById('flCkUpper').checked;
  var numBase = hasBase ? Math.min(20, Math.max(1, parseInt(document.getElementById('projFloorsBase').value)||1)) : 0;
  var numUpper = hasUpper ? Math.min(200, Math.max(1, parseInt(document.getElementById('projFloorsUpper').value)||1)) : 0;
  var total = numBase + 1 + numUpper; // +1 for ground

  // Build basement chips
  var baseChips = document.getElementById('flBaseChips');
  if(baseChips){
    var h = '';
    for(var i=numBase; i>=1; i--){
      h += '<span style="padding:2px 7px;background:#D7CCC8;border:1px solid #A1887F;border-radius:10px;font-size:0.5rem;font-weight:600;color:#4E342E">B'+i+'</span>';
    }
    baseChips.innerHTML = h;
  }

  // Build upper chips
  var upperChips = document.getElementById('flUpperChips');
  if(upperChips){
    var h = '';
    var showMax = Math.min(numUpper, 30); // show max 30 chips for performance
    for(var i=1; i<=showMax; i++){
      h += '<span style="padding:2px 7px;background:#BBDEFB;border:1px solid #64B5F6;border-radius:10px;font-size:0.5rem;font-weight:600;color:#0D47A1">F'+i+'</span>';
    }
    if(numUpper > 30) h += '<span style="padding:2px 7px;font-size:0.5rem;color:#78909c">...+'+(numUpper-30)+' more</span>';
    upperChips.innerHTML = h;
  }

  // Build master floor list display
  var listEl = document.getElementById('floorListDisplay');
  if(listEl){
    var h = '';
    // Basements (bottom to top: B3, B2, B1)
    for(var i=numBase; i>=1; i--){
      h += '<span style="padding:4px 10px;background:#D7CCC8;border:1px solid #A1887F;border-radius:12px;font-size:0.58rem;font-weight:700;color:#4E342E">B'+i+'</span>';
    }
    // Ground
    h += '<span style="padding:4px 10px;background:#C8E6C9;border:1px solid #81C784;border-radius:12px;font-size:0.58rem;font-weight:700;color:#1B5E20">G</span>';
    // Upper floors
    var showMaxList = Math.min(numUpper, 50);
    for(var i=1; i<=showMaxList; i++){
      h += '<span style="padding:4px 10px;background:#BBDEFB;border:1px solid #64B5F6;border-radius:12px;font-size:0.58rem;font-weight:700;color:#0D47A1">F'+i+'</span>';
    }
    if(numUpper > 50) h += '<span style="padding:4px 8px;font-size:0.54rem;color:#78909c;font-weight:600">...+' + (numUpper-50) + ' more</span>';
    // Terrace/Roof always at top
    if(numUpper > 0){
      h += '<span style="padding:4px 10px;background:#FFF9C4;border:1px solid #FFF176;border-radius:12px;font-size:0.58rem;font-weight:700;color:#F57F17">Terrace</span>';
    }
    listEl.innerHTML = h;
  }

  // Total & breakdown
  var totalEl = document.getElementById('projFloorTotal');
  if(totalEl) totalEl.textContent = 'Total: ' + total;
  var bdEl = document.getElementById('projFloorBreakdown');
  if(bdEl){
    var parts = [];
    if(numBase > 0) parts.push(numBase + ' Basement' + (numBase>1?'s':''));
    parts.push('Ground Floor');
    if(numUpper > 0) parts.push(numUpper + ' Upper Floor' + (numUpper>1?'s':''));
    if(numUpper > 0) parts.push('Terrace');
    bdEl.textContent = parts.join(' + ');
  }
}

// Alias for backward compatibility
function updateFloorTotal(){ buildFloorList(); }

// Helper to get floor data from form
function getFloorData(){
  var hasBase = document.getElementById('flCkBase').checked;
  var hasUpper = document.getElementById('flCkUpper').checked;
  var numBase = hasBase ? Math.min(20, Math.max(1, parseInt(document.getElementById('projFloorsBase').value)||1)) : 0;
  var numUpper = hasUpper ? Math.min(200, Math.max(1, parseInt(document.getElementById('projFloorsUpper').value)||1)) : 0;
  var floors = [];
  for(var i=numBase; i>=1; i--) floors.push({id:'B'+i, name:'Basement '+i, type:'basement'});
  floors.push({id:'G', name:'Ground Floor', type:'ground'});
  for(var i=1; i<=numUpper; i++) floors.push({id:'F'+i, name:'Floor '+i, type:'upper'});
  if(numUpper > 0) floors.push({id:'TR', name:'Terrace', type:'terrace'});
  return {basement:numBase, ground:1, upper:numUpper, total:numBase+1+numUpper, floors:floors};
}

// Set floor UI from PROJECT data (for edit mode)
function setFloorUI(){
  var b = PROJECT.floorsBasement || 0;
  var u = PROJECT.floorsUpper || 0;
  if(b > 0){
    document.getElementById('flCkBase').checked = true;
    document.getElementById('projFloorsBase').value = b;
    toggleFloorCat('basement');
  } else {
    document.getElementById('flCkBase').checked = false;
    toggleFloorCat('basement');
  }
  if(u > 0){
    document.getElementById('flCkUpper').checked = true;
    document.getElementById('projFloorsUpper').value = u;
    toggleFloorCat('upper');
  } else {
    document.getElementById('flCkUpper').checked = false;
    toggleFloorCat('upper');
  }
  buildFloorList();
}

// ═══════════════════════════════════════════════════════════════
// FLOOR-TO-FLOOR ELEVATION SYSTEM
// ═══════════════════════════════════════════════════════════════
var _elevPanelOpen = false;
var FLOOR_ELEVATIONS = []; // [{id, name, type, height, ffl, cumulative}]

function toggleElevPanel(){
  _elevPanelOpen = !_elevPanelOpen;
  document.getElementById('elevPanelBody').style.display = _elevPanelOpen ? 'block' : 'none';
  document.getElementById('elevToggleIcon').textContent = _elevPanelOpen ? '▲ Collapse' : '▼ Expand';
  if(_elevPanelOpen) rebuildElevations();
}

function toggleElevVary(){
  var vary = document.getElementById('elevVaryCheck').checked;
  document.getElementById('elevVaryPanel').style.display = vary ? 'block' : 'none';
  if(vary) renderElevTable();
}

function applyDefaultElev(){
  var defH = parseFloat(document.getElementById('elevDefault').value) || 3.6;
  var defB = parseFloat(document.getElementById('elevDefaultBase').value) || 3.0;
  // Rebuild elevations with defaults
  var fd = getFloorData();
  FLOOR_ELEVATIONS = [];
  for(var i=0; i<fd.floors.length; i++){
    var fl = fd.floors[i];
    var h = (fl.type==='basement') ? defB : (fl.type==='terrace' ? 0 : defH);
    FLOOR_ELEVATIONS.push({id:fl.id, name:fl.name, type:fl.type, height:h});
  }
  calcElevations();
  if(document.getElementById('elevVaryCheck').checked) renderElevTable();
  updateElevSummary();
}

function rebuildElevations(){
  var fd = getFloorData();
  var defH = parseFloat(document.getElementById('elevDefault').value) || 3.6;
  var defB = parseFloat(document.getElementById('elevDefaultBase').value) || 3.0;

  // Preserve existing heights if floor IDs match
  var oldMap = {};
  for(var i=0; i<FLOOR_ELEVATIONS.length; i++){
    oldMap[FLOOR_ELEVATIONS[i].id] = FLOOR_ELEVATIONS[i].height;
  }

  FLOOR_ELEVATIONS = [];
  for(var i=0; i<fd.floors.length; i++){
    var fl = fd.floors[i];
    var prevH = oldMap[fl.id];
    var h;
    if(typeof prevH === 'number'){
      h = prevH; // Keep previously set height
    } else {
      h = (fl.type==='basement') ? defB : (fl.type==='terrace' ? 0 : defH);
    }
    FLOOR_ELEVATIONS.push({id:fl.id, name:fl.name, type:fl.type, height:h});
  }
  calcElevations();
  if(document.getElementById('elevVaryCheck').checked) renderElevTable();
  updateElevSummary();
}

function calcElevations(){
  // FFL = Finished Floor Level relative to Ground = 0.000
  // Basements go negative, upper floors go positive
  // Order in FLOOR_ELEVATIONS: B3,B2,B1,G,F1,F2,...,Terrace
  // Ground FFL = 0.000
  // B1 FFL = -height(B1), B2 FFL = -height(B1)-height(B2), etc.
  // F1 FFL = +height(G), F2 FFL = +height(G)+height(F1), etc.

  var groundIdx = -1;
  for(var i=0; i<FLOOR_ELEVATIONS.length; i++){
    if(FLOOR_ELEVATIONS[i].type==='ground'){ groundIdx = i; break; }
  }
  if(groundIdx < 0) return;

  // Ground FFL = 0.000
  FLOOR_ELEVATIONS[groundIdx].ffl = 0;

  // Below ground (basements) — go backwards from ground
  var cumDown = 0;
  for(var i=groundIdx-1; i>=0; i--){
    cumDown -= FLOOR_ELEVATIONS[i].height;
    FLOOR_ELEVATIONS[i].ffl = cumDown;
  }

  // Above ground — go forwards from ground
  var cumUp = 0;
  for(var i=groundIdx; i<FLOOR_ELEVATIONS.length; i++){
    if(i === groundIdx){
      FLOOR_ELEVATIONS[i].ffl = 0;
    } else {
      cumUp += FLOOR_ELEVATIONS[i-1].height;
      FLOOR_ELEVATIONS[i].ffl = cumUp;
    }
  }

  // Cumulative from deepest basement
  var deepest = (FLOOR_ELEVATIONS.length > 0 && FLOOR_ELEVATIONS[0].ffl < 0) ? Math.abs(FLOOR_ELEVATIONS[0].ffl) : 0;
  for(var i=0; i<FLOOR_ELEVATIONS.length; i++){
    FLOOR_ELEVATIONS[i].cumulative = FLOOR_ELEVATIONS[i].ffl + deepest;
  }
}

function renderElevTable(){
  var tbody = document.getElementById('elevTableBody');
  if(!tbody) return;
  var h = '';
  for(var i=0; i<FLOOR_ELEVATIONS.length; i++){
    var fl = FLOOR_ELEVATIONS[i];
    var bgColor = '#fff';
    var txtColor = '#0a2540';
    var tagColor = '';
    if(fl.type==='basement'){ bgColor='#EFEBE9'; txtColor='#795548'; tagColor='#795548'; }
    else if(fl.type==='ground'){ bgColor='#E8F5E9'; txtColor='#1B5E20'; tagColor='#2E7D32'; }
    else if(fl.type==='upper'){ bgColor='#E3F2FD'; txtColor='#0D47A1'; tagColor='#1565C0'; }
    else if(fl.type==='terrace'){ bgColor='#FFFDE7'; txtColor='#F57F17'; tagColor='#F9A825'; }

    var fflStr = (fl.ffl >= 0 ? '+' : '') + fl.ffl.toFixed(3);
    var isTerrace = fl.type==='terrace';

    h += '<tr style="background:'+bgColor+';border-bottom:1px solid #e2e8f0">';
    h += '<td style="padding:5px 8px;font-weight:700;color:'+txtColor+'">';
    h += '<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:'+tagColor+';margin-right:5px"></span>';
    h += fl.name + '</td>';
    h += '<td style="padding:4px 6px;text-align:center">';
    if(isTerrace){
      h += '<span style="font-size:0.56rem;color:#90a4ae">—</span>';
    } else {
      h += '<input type="number" data-elev-idx="'+i+'" value="'+fl.height.toFixed(1)+'" min="2.0" max="20" step="0.1" ';
      h += 'style="width:70px;padding:4px 6px;border:1.5px solid #CE93D8;border-radius:4px;font-family:\'JetBrains Mono\',monospace;font-size:0.68rem;font-weight:700;text-align:center;color:'+txtColor+'" ';
      h += 'oninput="onElevChange(this)">';
    }
    h += '</td>';
    h += '<td style="padding:5px 8px;text-align:center;font-family:\'JetBrains Mono\',monospace;font-size:0.64rem;font-weight:700;color:'+txtColor+'">' + fflStr + '</td>';
    h += '<td style="padding:5px 8px;text-align:center;font-family:\'JetBrains Mono\',monospace;font-size:0.64rem;color:#78909c">' + fl.cumulative.toFixed(1) + '</td>';
    h += '</tr>';
  }
  tbody.innerHTML = h;
}

function onElevChange(inp){
  var idx = parseInt(inp.dataset.elevIdx);
  var val = parseFloat(inp.value);
  if(isNaN(val) || val < 0) return;
  FLOOR_ELEVATIONS[idx].height = val;
  calcElevations();
  // Re-render FFL and cumulative columns (but not height inputs to avoid cursor jump)
  var rows = document.getElementById('elevTableBody').querySelectorAll('tr');
  for(var i=0; i<FLOOR_ELEVATIONS.length && i<rows.length; i++){
    var cells = rows[i].querySelectorAll('td');
    var fl = FLOOR_ELEVATIONS[i];
    var fflStr = (fl.ffl >= 0 ? '+' : '') + fl.ffl.toFixed(3);
    if(cells[2]) cells[2].textContent = fflStr;
    if(cells[3]) cells[3].textContent = fl.cumulative.toFixed(1);
  }
  updateElevSummary();
}

function updateElevSummary(){
  var belowGround = 0;
  var aboveGround = 0;
  var groundIdx = -1;
  for(var i=0; i<FLOOR_ELEVATIONS.length; i++){
    if(FLOOR_ELEVATIONS[i].type==='ground'){ groundIdx = i; break; }
  }

  // Below ground = sum of all basement heights
  for(var i=0; i<FLOOR_ELEVATIONS.length; i++){
    if(FLOOR_ELEVATIONS[i].type==='basement') belowGround += FLOOR_ELEVATIONS[i].height;
  }

  // Above ground = sum of ground + all upper heights (not terrace)
  for(var i=0; i<FLOOR_ELEVATIONS.length; i++){
    if(FLOOR_ELEVATIONS[i].type==='ground' || FLOOR_ELEVATIONS[i].type==='upper'){
      aboveGround += FLOOR_ELEVATIONS[i].height;
    }
  }

  var total = belowGround + aboveGround;

  var elB = document.getElementById('elevBelowGround');
  var elA = document.getElementById('elevAboveGround');
  var elT = document.getElementById('elevTotalHeight');
  var elF = document.getElementById('elevTotalFloors');
  if(elB) elB.textContent = belowGround.toFixed(1) + ' m';
  if(elA) elA.textContent = aboveGround.toFixed(1) + ' m';
  if(elT) elT.textContent = total.toFixed(1) + ' m';
  if(elF) elF.textContent = FLOOR_ELEVATIONS.length;
}

// Hook into buildFloorList to auto-rebuild elevations when floor count changes
var _origBuildFloorList = buildFloorList;
buildFloorList = function(){
  _origBuildFloorList();
  if(_elevPanelOpen) rebuildElevations();
};

// Helper to get elevation data for save
function getElevationData(){
  return FLOOR_ELEVATIONS.map(function(fl){
    return {id:fl.id, name:fl.name, type:fl.type, height:fl.height, ffl:fl.ffl||0};
  });
}

// Set elevation UI from saved PROJECT data
function setElevationUI(){
  if(PROJECT.floorElevations && PROJECT.floorElevations.length > 0){
    FLOOR_ELEVATIONS = [];
    for(var i=0; i<PROJECT.floorElevations.length; i++){
      var e = PROJECT.floorElevations[i];
      FLOOR_ELEVATIONS.push({id:e.id, name:e.name, type:e.type, height:e.height, ffl:e.ffl||0, cumulative:0});
    }
    calcElevations();

    // Check if heights vary
    var allSame = true;
    var baseH = null, upperH = null;
    for(var i=0; i<FLOOR_ELEVATIONS.length; i++){
      var fl = FLOOR_ELEVATIONS[i];
      if(fl.type==='basement'){
        if(baseH===null) baseH = fl.height;
        else if(Math.abs(fl.height - baseH)>0.01) allSame = false;
      }
      if(fl.type==='ground' || fl.type==='upper'){
        if(upperH===null) upperH = fl.height;
        else if(Math.abs(fl.height - upperH)>0.01) allSame = false;
      }
    }
    if(baseH !== null) document.getElementById('elevDefaultBase').value = baseH.toFixed(1);
    if(upperH !== null) document.getElementById('elevDefault').value = upperH.toFixed(1);

    if(!allSame){
      document.getElementById('elevVaryCheck').checked = true;
      document.getElementById('elevVaryPanel').style.display = 'block';
    }
    updateElevSummary();
  } else {
    // Initialize from defaults
    rebuildElevations();
  }
}

// Helper to get selected location text
function getProjectLocationText(){
  var sel = document.getElementById('projLocationSel');
  if(sel.value === '_custom'){
    return document.getElementById('projLocationCustom').value.trim();
  } else if(sel.value){
    return sel.options[sel.selectedIndex].text;
  }
  return '';
}

// Helper to set location dropdown from text
function setLocationFromText(locText){
  var sel = document.getElementById('projLocationSel');
  var found = false;
  for(var i=0; i<sel.options.length; i++){
    if(sel.options[i].value === locText || sel.options[i].text === locText){
      sel.selectedIndex = i;
      found = true;
      // Also fill lat/lng from the option
      var opt = sel.options[i];
      var lat = opt.getAttribute('data-lat');
      var lng = opt.getAttribute('data-lng');
      if(lat) document.getElementById('projLat').value = lat;
      if(lng) document.getElementById('projLng').value = lng;
      break;
    }
  }
  if(!found && locText){
    // Select custom and put text in input
    sel.value = '_custom';
    document.getElementById('projLocationCustom').style.display = 'block';
    document.getElementById('projLocationCustom').value = locText;
  }
  document.getElementById('projLocationCustom').style.display = (sel.value === '_custom') ? 'block' : 'none';
}

// ═══ Toggle Full Setup Section ═══
var _fullSetupOpen = false;
function toggleFullSetup(){
  _fullSetupOpen = !_fullSetupOpen;
  document.getElementById('fullSetupSection').style.display = _fullSetupOpen ? 'block' : 'none';
  document.getElementById('fullSetupDivider').style.display = _fullSetupOpen ? 'flex' : 'none';
  document.getElementById('fullSetupToggle').textContent = _fullSetupOpen ? '▲ Hide project details' : '▼ Or set up full project details';
}

// ═══ NEW PROJECT — opens full setup form directly ═══
function startNewProject(){
  _fullSetupOpen = true;
  document.getElementById('fullSetupSection').style.display = 'block';
  document.getElementById('fullSetupDivider').style.display = 'flex';
  document.getElementById('fullSetupToggle').textContent = '▲ Hide project details';
  // Show Create button, hide Update/Cancel
  document.getElementById('projCreateBtn').style.display = '';
  document.getElementById('projUpdateBtn').style.display = 'none';
  document.getElementById('projCancelBtn').style.display = 'none';
  // Scroll to form
  document.getElementById('fullSetupSection').scrollIntoView({behavior:'smooth', block:'start'});
}

// ═══ QUICK START — instant single canvas ═══
function quickStart(){
  PROJECT.customer = '';
  PROJECT.name = 'Untitled Project';
  PROJECT.date = new Date().toISOString().slice(0,10);
  PROJECT.created = new Date().toISOString();
  PROJECT.paperSize = 'A3';
  PROJECT.orientation = 'landscape';
  PROJECT.scale = 50;

  // Create single default canvas — user can add more later
  CANVASES = [];
  CANVASES.push(createCanvasState(1, 'ALL'));
  activeCanvasIdx = 0;
  _projectCreated = true;

  document.getElementById('projOverlay').classList.add('hidden');
  document.getElementById('projInfoBar').classList.remove('hidden');
  document.getElementById('cvTabBar').classList.remove('hidden');

  renderCanvasTabs();
  switchToCanvas(0);
  updateProjectInfoBar();
}

// ═══ Close overlay (cancel editing) ═══
function closeProjOverlay(){
  document.getElementById('projOverlay').classList.add('hidden');
}

// ═══ Open Project Dialog from Toolbar ═══
// Can be opened anytime after Quick Start to fill in project details
function openProjectDialog(){
  var overlay = document.getElementById('projOverlay');
  overlay.classList.remove('hidden');

  // Always show the full form when opened from toolbar
  _fullSetupOpen = true;
  document.getElementById('fullSetupSection').style.display = 'block';
  document.getElementById('fullSetupDivider').style.display = 'flex';
  document.getElementById('fullSetupToggle').textContent = '▲ Hide project details';

  // Fill form with current project values
  document.getElementById('projCustomer').value = PROJECT.customer || '';
  document.getElementById('projName').value = PROJECT.name || '';
  // Set location dropdown or custom
  setLocationFromText(PROJECT.location || '');
  document.getElementById('projLat').value = PROJECT.latitude || '';
  document.getElementById('projLng').value = PROJECT.longitude || '';
  document.getElementById('projApplication').value = PROJECT.application || '';
  document.getElementById('projArea').value = PROJECT.area || '';
  setFloorUI();
  setElevationUI();
  document.getElementById('projFolder').value = PROJECT.folder || '';
  document.getElementById('projDrawnBy').value = PROJECT.drawnBy || '';
  document.getElementById('projCheckedBy').value = PROJECT.checkedBy || '';
  document.getElementById('projRevNo').value = PROJECT.revNo || 'R0';
  document.getElementById('projDate').value = PROJECT.date || new Date().toISOString().slice(0,10);

  // Set paper size buttons
  document.querySelectorAll('.layout-sz-btn').forEach(function(b){
    b.classList.toggle('active', b.dataset.size === (PROJECT.paperSize || 'A3'));
  });
  // Set orientation buttons
  document.querySelectorAll('.orient-btn').forEach(function(b){
    b.classList.toggle('active', b.dataset.orient === (PROJECT.orientation || 'landscape'));
  });
  document.getElementById('projNumLayouts').value = CANVASES.length || 1;
  document.getElementById('projScale').value = PROJECT.scale || 50;

  // If project already created — show Update button, hide Create button, show Cancel
  if(_projectCreated){
    document.getElementById('projCreateBtn').style.display = 'none';
    document.getElementById('projUpdateBtn').style.display = '';
    document.getElementById('projCancelBtn').style.display = '';
  } else {
    document.getElementById('projCreateBtn').style.display = '';
    document.getElementById('projUpdateBtn').style.display = 'none';
    document.getElementById('projCancelBtn').style.display = 'none';
  }
}

// ═══ Update Project Info (from toolbar re-open) — does NOT recreate canvases ═══
function updateProjectFromForm(){
  // Update project details only — preserve all existing canvases and work
  PROJECT.customer = document.getElementById('projCustomer').value.trim();
  PROJECT.name = document.getElementById('projName').value.trim();
  PROJECT.location = getProjectLocationText();
  PROJECT.latitude = document.getElementById('projLat').value || '';
  PROJECT.longitude = document.getElementById('projLng').value || '';
  PROJECT.application = document.getElementById('projApplication').value;
  PROJECT.area = document.getElementById('projArea').value;
  var _fd = getFloorData();
  PROJECT.floorsBasement = _fd.basement;
  PROJECT.floorsGround = 1;
  PROJECT.floorsUpper = _fd.upper;
  PROJECT.floorsTotal = _fd.total;
  PROJECT.floorList = _fd.floors;
  rebuildElevations(); // Ensure elevation data is calculated
  PROJECT.floorElevations = getElevationData();
  PROJECT.folder = document.getElementById('projFolder').value.trim() || PROJECT.name.replace(/[^a-zA-Z0-9_\-\s]/g,'').replace(/\s+/g,'_');
  PROJECT.drawnBy = document.getElementById('projDrawnBy').value.trim();
  PROJECT.checkedBy = document.getElementById('projCheckedBy').value.trim();
  PROJECT.revNo = document.getElementById('projRevNo').value.trim() || 'R0';
  PROJECT.date = document.getElementById('projDate').value;

  // Paper size & orientation
  var activeSz = document.querySelector('.layout-sz-btn.active');
  PROJECT.paperSize = activeSz ? activeSz.dataset.size : PROJECT.paperSize;
  var activeOr = document.querySelector('.orient-btn.active');
  PROJECT.orientation = activeOr ? activeOr.dataset.orient : PROJECT.orientation;
  PROJECT.scale = parseInt(document.getElementById('projScale').value) || PROJECT.scale;

  // Add new canvases if user increased the count (but never remove existing ones)
  var requestedNum = Math.min(20, Math.max(1, parseInt(document.getElementById('projNumLayouts').value) || CANVASES.length));
  var defaultSvc = document.getElementById('projDefaultSvc').value;
  if(requestedNum > CANVASES.length){
    for(var i=CANVASES.length; i<requestedNum; i++){
      var svc = defaultSvc;
      if(defaultSvc === 'auto') svc = SVC_AUTO_ORDER[i % SVC_AUTO_ORDER.length];
      CANVASES.push(createCanvasState(i+1, svc));
    }
    renderCanvasTabs();
  }

  // Apply to app
  applyProjectToApp();
  updateTitleBlock();

  // Close overlay
  document.getElementById('projOverlay').classList.add('hidden');
}

// Alias for backward compatibility
function skipProjectSetup(){ quickStart(); }

function createProject(){
  var cust = document.getElementById('projCustomer').value.trim();
  var pname = document.getElementById('projName').value.trim();
  if(!cust && !pname){
    alert('Please enter at least a Customer Name or Project Name.');
    return;
  }

  // Gather project info
  PROJECT.customer = cust;
  PROJECT.name = pname;
  PROJECT.location = getProjectLocationText();
  PROJECT.latitude = document.getElementById('projLat').value || '';
  PROJECT.longitude = document.getElementById('projLng').value || '';
  PROJECT.application = document.getElementById('projApplication').value;
  PROJECT.area = document.getElementById('projArea').value;
  var _fd2 = getFloorData();
  PROJECT.floorsBasement = _fd2.basement;
  PROJECT.floorsGround = 1;
  PROJECT.floorsUpper = _fd2.upper;
  PROJECT.floorsTotal = _fd2.total;
  PROJECT.floorList = _fd2.floors;
  rebuildElevations();
  PROJECT.floorElevations = getElevationData();
  PROJECT.folder = document.getElementById('projFolder').value.trim() || pname.replace(/[^a-zA-Z0-9_\-\s]/g,'').replace(/\s+/g,'_');
  PROJECT.drawnBy = document.getElementById('projDrawnBy').value.trim();
  PROJECT.checkedBy = document.getElementById('projCheckedBy').value.trim();
  PROJECT.revNo = document.getElementById('projRevNo').value.trim() || 'R0';
  PROJECT.date = document.getElementById('projDate').value;
  PROJECT.created = new Date().toISOString();

  // Paper size
  var activeSz = document.querySelector('.layout-sz-btn.active');
  PROJECT.paperSize = activeSz ? activeSz.dataset.size : 'A3';

  // Orientation
  var activeOr = document.querySelector('.orient-btn.active');
  PROJECT.orientation = activeOr ? activeOr.dataset.orient : 'landscape';

  // Scale
  PROJECT.scale = parseInt(document.getElementById('projScale').value) || 50;

  // Number of canvases
  var numLayouts = Math.min(20, Math.max(1, parseInt(document.getElementById('projNumLayouts').value) || 3));
  var defaultSvc = document.getElementById('projDefaultSvc').value;

  // Capture existing drawing state (from quickStart) before creating canvases
  var _existingState = captureCurrentState();
  var _hasExistingWork = (D.length > 0 || PP.length > 0 || PX.length > 0 ||
    (typeof EL_SOCKETS!=='undefined' && EL_SOCKETS.length > 0) ||
    (typeof MEAS!=='undefined' && MEAS.length > 0) ||
    (typeof AREAS!=='undefined' && AREAS.length > 0) ||
    (typeof ARCH_WALLS!=='undefined' && ARCH_WALLS.length > 0) ||
    (typeof IT!=='undefined' && IT.length > 0) ||
    (typeof TX!=='undefined' && TX.length > 0));

  // Create canvases
  CANVASES = [];
  for(var i=0; i<numLayouts; i++){
    var svc = defaultSvc;
    if(defaultSvc === 'auto'){
      svc = SVC_AUTO_ORDER[i % SVC_AUTO_ORDER.length];
    }
    CANVASES.push(createCanvasState(i+1, svc));
  }
  activeCanvasIdx = 0;

  // If user had existing work (from quickStart), preserve it in the first canvas
  if(_hasExistingWork && CANVASES.length > 0){
    CANVASES[0].savedState = _existingState;
  }

  // Apply project settings to existing app
  applyProjectToApp();

  // Close overlay and show workspace
  _projectCreated = true;
  document.getElementById('projOverlay').classList.add('hidden');
  document.getElementById('projInfoBar').classList.remove('hidden');
  document.getElementById('cvTabBar').classList.remove('hidden');

  // Render tabs
  renderCanvasTabs();
  switchToCanvas(0);

  // Update title block
  updateTitleBlock();
}

function loadExistingProject(){
  // Trigger file open
  var inp = document.createElement('input');
  inp.type='file';
  inp.accept='.json';
  inp.onchange = function(e){
    var f = e.target.files[0];
    if(!f) return;
    var reader = new FileReader();
    reader.onload = function(ev){
      try{
        var data = JSON.parse(ev.target.result);
        if(data._PROJECT_MANAGER){
          // This is a multi-canvas project file
          loadMultiCanvasProject(data);
        } else {
          // Legacy single-canvas file — load into canvas 1
          PROJECT.customer = data.co || 'MAARS TECH ENGINEERS';
          PROJECT.name = 'Imported Project';
          PROJECT.created = new Date().toISOString();
          CANVASES = [];
          var cs = createCanvasState(1, 'ALL');
          cs.savedState = data;
          CANVASES.push(cs);
          activeCanvasIdx = 0;
          _projectCreated = true;
          document.getElementById('projOverlay').classList.add('hidden');
          document.getElementById('projInfoBar').classList.remove('hidden');
          document.getElementById('cvTabBar').classList.remove('hidden');
          renderCanvasTabs();
          switchToCanvas(0);
          // Actually load the state into the app
          restoreAppStateFromJSON(data);
          updateProjectInfoBar();
        }
      }catch(err){
        alert('Error loading file: '+err.message);
      }
    };
    reader.readAsText(f);
  };
  inp.click();
}

// ═══ Canvas State Management ═══

function createCanvasState(num, svc){
  return {
    id: 'canvas_'+Date.now()+'_'+num,
    name: SVC_ICONS[svc]+' '+ SVC_NAMES[svc]+' — Sheet '+num,
    service: svc || 'ALL',
    num: num,
    // Snapshot of ALL app-level drawing arrays
    savedState: null, // will hold JSON snapshot
    // Background image is SHARED — not stored per canvas
  };
}

function captureCurrentState(){
  // Capture the current state of the drawing app into a JSON-serializable object
  // Similar to saveP() but returns the object instead of downloading
  var state = {
    v:'9.10',date:new Date().toISOString(),co:PROJECT.customer||'MAARS TECH ENGINEERS',
    D:D,IT:IT,TX:TX,MEAS:MEAS,AREAS:typeof AREAS!=='undefined'?AREAS:[],
    ZONES:typeof ZONES!=='undefined'?ZONES:[],
    PP:PP,RISERS:typeof RISERS!=='undefined'?RISERS:[],
    FLOW_ARROWS:typeof FLOW_ARROWS!=='undefined'?FLOW_ARROWS:[],
    PIPE_DROPS:typeof PIPE_DROPS!=='undefined'?PIPE_DROPS:[],
    PIPE_SOURCES:typeof PIPE_SOURCES!=='undefined'?PIPE_SOURCES:[],
    PF:PF,PX:PX,PV:PV,EQ_GT:EQ_GT,EQ_LS:EQ_LS,
    DF:typeof DF!=='undefined'?DF:[],
    ctr:ctr,iCtr:iCtr,txCtr:txCtr,ppm:ppm,zm:zm,panX:panX,panY:panY,
    gridOn:gridOn,gridSp:gridSp,
    showTitleBlock:typeof showTitleBlock!=='undefined'?showTitleBlock:false,
    ductLabelSize:typeof ductLabelSize!=='undefined'?ductLabelSize:10,
    MEP_LABEL:typeof MEP_LABEL!=='undefined'?MEP_LABEL:{},
    activeSvc:activeSvc,
    pipeCounter:typeof pipeCounter!=='undefined'?pipeCounter:1,
    pipeFitCounter:typeof pipeFitCounter!=='undefined'?pipeFitCounter:1,
    pipeFixCounter:typeof pipeFixCounter!=='undefined'?pipeFixCounter:1,
    valveCounter:typeof valveCounter!=='undefined'?valveCounter:1,
    EL_SOCKETS:typeof EL_SOCKETS!=='undefined'?EL_SOCKETS:[],
    EL_DBS:typeof EL_DBS!=='undefined'?EL_DBS:[],
    EL_PANELS:typeof EL_PANELS!=='undefined'?EL_PANELS:[],
    EL_RACEWAYS:typeof EL_RACEWAYS!=='undefined'?EL_RACEWAYS:[],
    EL_CTRAYS:typeof EL_CTRAYS!=='undefined'?EL_CTRAYS:[],
    EL_CIRCUITS:typeof EL_CIRCUITS!=='undefined'?EL_CIRCUITS:[],
    EL_JBOXES:typeof EL_JBOXES!=='undefined'?EL_JBOXES:[],
    EL_CEILTRUNKS:typeof EL_CEILTRUNKS!=='undefined'?EL_CEILTRUNKS:[],
    ELEV_MARKERS:typeof ELEV_MARKERS!=='undefined'?ELEV_MARKERS:[],
    elIdCounter:typeof elIdCounter!=='undefined'?elIdCounter:1,
    LV_DEVICES:typeof LV_DEVICES!=='undefined'?LV_DEVICES:[],
    lvIdCounter:typeof lvIdCounter!=='undefined'?lvIdCounter:1,
    EL_ANNOTATIONS:typeof EL_ANNOTATIONS!=='undefined'?EL_ANNOTATIONS:[],
    REF_LINES:typeof REF_LINES!=='undefined'?REF_LINES:[],
    refLineCounter:typeof refLineCounter!=='undefined'?refLineCounter:1,
    ARCH_WALLS:typeof ARCH_WALLS!=='undefined'?ARCH_WALLS:[],
    ARCH_DOORS:typeof ARCH_DOORS!=='undefined'?ARCH_DOORS:[],
    ARCH_WINDOWS:typeof ARCH_WINDOWS!=='undefined'?ARCH_WINDOWS:[],
    ARCH_FLOORS:typeof ARCH_FLOORS!=='undefined'?ARCH_FLOORS:[],
    ARCH_CEILINGS:typeof ARCH_CEILINGS!=='undefined'?ARCH_CEILINGS:[],
    ARCH_ROOFS:typeof ARCH_ROOFS!=='undefined'?ARCH_ROOFS:[],
    ARCH_FALSECEILS:typeof ARCH_FALSECEILS!=='undefined'?ARCH_FALSECEILS:[],
    ARCH_STAIRS:typeof ARCH_STAIRS!=='undefined'?ARCH_STAIRS:[],
    ARCH_OPENINGS:typeof ARCH_OPENINGS!=='undefined'?ARCH_OPENINGS:[],
    ARCH_PAINT_AREAS:typeof ARCH_PAINT_AREAS!=='undefined'?ARCH_PAINT_AREAS:[],
    SKETCH_STROKES:typeof SKETCH_STROKES!=='undefined'?SKETCH_STROKES:[],
    VRF_DATA:typeof vrfSerialize==='function'?vrfSerialize():null,
    // Background / PDF layers — must be preserved across Edit Project
    bgPdf:typeof bgPdfData!=='undefined'&&bgPdfData?_u8toB64(bgPdfData):null,
    bgImg:typeof bgPdfData!=='undefined'&&!bgPdfData&&typeof bgImgObj!=='undefined'&&bgImgObj?bgImgObj.src:null,
    bgAlpha:typeof bgAlpha!=='undefined'?bgAlpha:1.0,
    bgBright:typeof bgBright!=='undefined'?bgBright:100,
    bgRotation:typeof bgRotation!=='undefined'?bgRotation:0,
    bgFit:typeof bgFit!=='undefined'?bgFit:'fit',
    bgOrigW:typeof bgOrigW!=='undefined'?bgOrigW:0,
    bgOrigH:typeof bgOrigH!=='undefined'?bgOrigH:0,
    bgLocked:typeof bgLocked!=='undefined'?bgLocked:false,
    BG_LAYERS:typeof BG_LAYERS!=='undefined'&&BG_LAYERS.length>0?BG_LAYERS.map(function(_sl){if(typeof _activeBgIdx!=='undefined'&&_activeBgIdx>=0&&typeof _writeBgToLayer==='function')_writeBgToLayer();return{id:_sl.id,name:_sl.name,origW:_sl.origW,origH:_sl.origH,alpha:_sl.alpha,bright:_sl.bright,fit:_sl.fit,rotation:_sl.rotation,locked:_sl.locked,visible:_sl.visible,x:_sl.x||0,y:_sl.y||0,pdfData:_sl.pdfData?_u8toB64(_sl.pdfData):null,imgSrc:(!_sl.pdfData&&_sl.imgObj)?(_sl.imgSrc||_sl.imgObj.src):null};}):[]  ,
    _activeBgIdx:typeof _activeBgIdx!=='undefined'?_activeBgIdx:-1
  };
  return JSON.parse(JSON.stringify(state)); // deep clone
}

function restoreAppStateFromJSON(p){
  // Restore app state from a saved state object (like loadP does)
  if(!p) return;
  D = p.D || [];
  IT = p.IT || [];
  TX = p.TX || [];
  if(p.MEAS) MEAS = p.MEAS;
  if(p.AREAS && typeof AREAS!=='undefined') AREAS = p.AREAS;
  if(p.ZONES && typeof ZONES!=='undefined') ZONES = p.ZONES;
  PP = p.PP || [];
  if(p.RISERS && typeof RISERS!=='undefined') RISERS = p.RISERS;
  if(p.FLOW_ARROWS && typeof FLOW_ARROWS!=='undefined') FLOW_ARROWS = p.FLOW_ARROWS;
  if(p.PIPE_DROPS && typeof PIPE_DROPS!=='undefined') PIPE_DROPS = p.PIPE_DROPS;
  if(p.PIPE_SOURCES && typeof PIPE_SOURCES!=='undefined') PIPE_SOURCES = p.PIPE_SOURCES;
  PF = p.PF || [];
  PX = p.PX || [];
  PV = p.PV || [];
  EQ_GT = p.EQ_GT || [];
  EQ_LS = p.EQ_LS || [];
  if(p.DF && typeof DF!=='undefined') DF = p.DF;
  ctr = p.ctr || {supply:1,return:1,exhaust:1,fresh:1,toilet:1,kitchen:1,tfa:1,utfa:1};
  iCtr = p.iCtr || 1;
  txCtr = p.txCtr || 1;
  ppm = p.ppm || 50;
  zm = p.zm || 1;
  panX = p.panX || 0;
  panY = p.panY || 0;
  if(p.gridOn !== undefined) gridOn = p.gridOn;
  if(p.gridSp !== undefined) gridSp = p.gridSp;
  if(p.showTitleBlock !== undefined && typeof showTitleBlock!=='undefined') showTitleBlock = p.showTitleBlock;
  if(p.ductLabelSize && typeof ductLabelSize!=='undefined') ductLabelSize = p.ductLabelSize;
  if(p.MEP_LABEL && typeof MEP_LABEL!=='undefined') MEP_LABEL = p.MEP_LABEL;
  if(p.activeSvc) activeSvc = p.activeSvc;
  if(p.pipeCounter && typeof pipeCounter!=='undefined') pipeCounter = p.pipeCounter;
  if(p.pipeFitCounter && typeof pipeFitCounter!=='undefined') pipeFitCounter = p.pipeFitCounter;
  if(p.pipeFixCounter && typeof pipeFixCounter!=='undefined') pipeFixCounter = p.pipeFixCounter;
  if(p.valveCounter && typeof valveCounter!=='undefined') valveCounter = p.valveCounter;
  if(p.EL_SOCKETS && typeof EL_SOCKETS!=='undefined') EL_SOCKETS = p.EL_SOCKETS;
  if(p.EL_DBS && typeof EL_DBS!=='undefined') EL_DBS = p.EL_DBS;
  if(p.EL_PANELS && typeof EL_PANELS!=='undefined') EL_PANELS = p.EL_PANELS;
  if(p.EL_RACEWAYS && typeof EL_RACEWAYS!=='undefined') EL_RACEWAYS = p.EL_RACEWAYS;
  if(p.EL_CTRAYS && typeof EL_CTRAYS!=='undefined') EL_CTRAYS = p.EL_CTRAYS;
  if(p.EL_CIRCUITS && typeof EL_CIRCUITS!=='undefined') EL_CIRCUITS = p.EL_CIRCUITS;
  if(p.EL_JBOXES && typeof EL_JBOXES!=='undefined') EL_JBOXES = p.EL_JBOXES;
  if(p.EL_CEILTRUNKS && typeof EL_CEILTRUNKS!=='undefined') EL_CEILTRUNKS = p.EL_CEILTRUNKS;
  if(p.ELEV_MARKERS && typeof ELEV_MARKERS!=='undefined') ELEV_MARKERS = p.ELEV_MARKERS;
  if(p.elIdCounter && typeof elIdCounter!=='undefined') elIdCounter = p.elIdCounter;
  if(p.LV_DEVICES && typeof LV_DEVICES!=='undefined') LV_DEVICES = p.LV_DEVICES;
  if(p.lvIdCounter && typeof lvIdCounter!=='undefined') lvIdCounter = p.lvIdCounter;
  if(p.EL_ANNOTATIONS && typeof EL_ANNOTATIONS!=='undefined') EL_ANNOTATIONS = p.EL_ANNOTATIONS;
  if(p.REF_LINES && typeof REF_LINES!=='undefined') REF_LINES = p.REF_LINES;
  if(p.refLineCounter && typeof refLineCounter!=='undefined') refLineCounter = p.refLineCounter;
  if(p.ARCH_WALLS && typeof ARCH_WALLS!=='undefined') ARCH_WALLS = p.ARCH_WALLS;
  if(p.ARCH_DOORS && typeof ARCH_DOORS!=='undefined') ARCH_DOORS = p.ARCH_DOORS;
  if(p.ARCH_WINDOWS && typeof ARCH_WINDOWS!=='undefined') ARCH_WINDOWS = p.ARCH_WINDOWS;
  if(p.ARCH_FLOORS && typeof ARCH_FLOORS!=='undefined') ARCH_FLOORS = p.ARCH_FLOORS;
  if(p.ARCH_CEILINGS && typeof ARCH_CEILINGS!=='undefined') ARCH_CEILINGS = p.ARCH_CEILINGS;
  if(p.ARCH_ROOFS && typeof ARCH_ROOFS!=='undefined') ARCH_ROOFS = p.ARCH_ROOFS;
  if(p.ARCH_FALSECEILS && typeof ARCH_FALSECEILS!=='undefined') ARCH_FALSECEILS = p.ARCH_FALSECEILS;
  if(p.ARCH_STAIRS && typeof ARCH_STAIRS!=='undefined') ARCH_STAIRS = p.ARCH_STAIRS;
  if(p.ARCH_OPENINGS && typeof ARCH_OPENINGS!=='undefined') ARCH_OPENINGS = p.ARCH_OPENINGS;
  if(p.ARCH_PAINT_AREAS && typeof ARCH_PAINT_AREAS!=='undefined') ARCH_PAINT_AREAS = p.ARCH_PAINT_AREAS;
  if(p.SKETCH_STROKES) SKETCH_STROKES = p.SKETCH_STROKES;
  if(p.VRF_DATA && typeof vrfDeserialize==='function') vrfDeserialize(p.VRF_DATA);
  if(p.SECTION_LINES&&typeof _sectionLines!=="undefined")_sectionLines=p.SECTION_LINES;if(p.sectionCounter)_sectionCounter=p.sectionCounter;

  // Restore PDF/Image background (multi-layer or legacy)
  if(p.BG_LAYERS&&p.BG_LAYERS.length>0&&typeof BG_LAYERS!=='undefined'){
    BG_LAYERS=[];_activeBgIdx=-1;
    var _blP2=p.BG_LAYERS.length,_blD2=0;
    p.BG_LAYERS.forEach(function(_sl,_si){
      var _nL2={id:_sl.id||Date.now()+_si,name:_sl.name||('Layer '+(_si+1)),imgObj:null,pdfData:null,origW:_sl.origW||0,origH:_sl.origH||0,alpha:_sl.alpha!==undefined?_sl.alpha:1.0,bright:_sl.bright||100,fit:_sl.fit||'fit',rotation:_sl.rotation||0,locked:!!_sl.locked,visible:_sl.visible!==false,x:_sl.x||0,y:_sl.y||0,imgSrc:_sl.imgSrc||null};
      BG_LAYERS.push(_nL2);
      if(_sl.pdfData&&window.pdfjsLib){var _u82=_b64toU8(_sl.pdfData);_nL2.pdfData=_u82;pdfjsLib.getDocument(_u82).promise.then(function(pdf){pdf.getPage(1).then(function(page){var vp=page.getViewport({scale:2});var oc=document.createElement('canvas');oc.width=vp.width;oc.height=vp.height;page.render({canvasContext:oc.getContext('2d'),viewport:vp}).promise.then(function(){var img=new Image();img.onload=function(){_nL2.imgObj=img;_nL2.origW=_nL2.origW||img.width;_nL2.origH=_nL2.origH||img.height;_blD2++;if(_blD2===_blP2){_activeBgIdx=p._activeBgIdx!==undefined?Math.min(p._activeBgIdx,BG_LAYERS.length-1):0;if(typeof _syncBgGlobals==='function')_syncBgGlobals();if(typeof _refreshBgLayerUI==='function')_refreshBgLayerUI();if(typeof draw==='function')draw();}};img.src=oc.toDataURL();});});});}
      else if(_sl.imgSrc){var _im2=new Image();_im2.onload=function(){_nL2.imgObj=_im2;_nL2.origW=_nL2.origW||_im2.width;_nL2.origH=_nL2.origH||_im2.height;_nL2.imgSrc=_sl.imgSrc;_blD2++;if(_blD2===_blP2){_activeBgIdx=p._activeBgIdx!==undefined?Math.min(p._activeBgIdx,BG_LAYERS.length-1):0;if(typeof _syncBgGlobals==='function')_syncBgGlobals();if(typeof _refreshBgLayerUI==='function')_refreshBgLayerUI();if(typeof draw==='function')draw();}};_im2.src=_sl.imgSrc;}
      else{_blD2++;if(_blD2===_blP2){_activeBgIdx=p._activeBgIdx!==undefined?Math.min(p._activeBgIdx,BG_LAYERS.length-1):0;if(typeof _syncBgGlobals==='function')_syncBgGlobals();if(typeof _refreshBgLayerUI==='function')_refreshBgLayerUI();if(typeof draw==='function')draw();}}
    });
  }else if(p.bgPdf&&typeof _restorePdfBg==='function'){_restorePdfBg(_b64toU8(p.bgPdf),p.bgAlpha||1.0,p.bgRotation||0,p.bgFit||'fit',p.bgOrigW||0,p.bgOrigH||0,!!p.bgLocked,p.bgBright||100);}
  else if(p.bgImg){var _ri=new Image();_ri.onload=function(){bgImgObj=_ri;bgOrigW=p.bgOrigW||_ri.width;bgOrigH=p.bgOrigH||_ri.height;bgAlpha=p.bgAlpha||1.0;bgBright=p.bgBright||100;bgRotation=p.bgRotation||0;bgFit=p.bgFit||'fit';bgLocked=!!p.bgLocked;var _brI2=document.getElementById('imgBr');if(_brI2)_brI2.value=bgBright;var _brV2=document.getElementById('brV');if(_brV2)_brV2.textContent=bgBright+'%';document.getElementById('imgBar').classList.add('vis');if(typeof draw==='function')draw();};_ri.src=p.bgImg;}

  // Clear selection
  selEl = selIT = selTx = null;
  if(typeof selArea!=='undefined') selArea = null;
  if(typeof selZone!=='undefined') selZone = null;
  if(typeof selDuctLabel!=='undefined') selDuctLabel = null;

  // Redraw
  if(typeof shP === 'function') shP();
  if(typeof uSt === 'function') uSt();
  if(typeof uSch === 'function') uSch();
  if(typeof draw === 'function') draw();
  if(typeof updZmPct === 'function') updZmPct();
}

function clearAppState(){
  // Reset all drawing arrays to empty (for new canvas)
  D=[]; IT=[]; TX=[]; PP=[]; PF=[]; PX=[]; PV=[]; EQ_GT=[]; EQ_LS=[];
  if(typeof MEAS!=='undefined') MEAS=[];
  if(typeof AREAS!=='undefined') AREAS=[];
  if(typeof ZONES!=='undefined') ZONES=[];
  if(typeof RISERS!=='undefined') RISERS=[];
  if(typeof FLOW_ARROWS!=='undefined') FLOW_ARROWS=[];
  if(typeof PIPE_DROPS!=='undefined') PIPE_DROPS=[];
  if(typeof PIPE_SOURCES!=='undefined') PIPE_SOURCES=[];
  if(typeof DF!=='undefined') DF=[];
  if(typeof REF_LINES!=='undefined') REF_LINES=[];
  if(typeof ARCH_WALLS!=='undefined') ARCH_WALLS=[];
  if(typeof ARCH_DOORS!=='undefined') ARCH_DOORS=[];
  if(typeof ARCH_WINDOWS!=='undefined') ARCH_WINDOWS=[];
  if(typeof ARCH_FLOORS!=='undefined') ARCH_FLOORS=[];
  if(typeof ARCH_CEILINGS!=='undefined') ARCH_CEILINGS=[];
  if(typeof ARCH_ROOFS!=='undefined') ARCH_ROOFS=[];
  if(typeof ARCH_FALSECEILS!=='undefined') ARCH_FALSECEILS=[];
  if(typeof ARCH_STAIRS!=='undefined') ARCH_STAIRS=[];
  if(typeof ARCH_OPENINGS!=='undefined') ARCH_OPENINGS=[];
  if(typeof ARCH_PAINT_AREAS!=='undefined') ARCH_PAINT_AREAS=[];
  if(typeof EL_SOCKETS!=='undefined') EL_SOCKETS=[];
  if(typeof EL_DBS!=='undefined') EL_DBS=[];
  if(typeof EL_PANELS!=='undefined') EL_PANELS=[];
  if(typeof EL_RACEWAYS!=='undefined') EL_RACEWAYS=[];
  if(typeof EL_CTRAYS!=='undefined') EL_CTRAYS=[];
  if(typeof EL_CIRCUITS!=='undefined') EL_CIRCUITS=[];
  if(typeof EL_JBOXES!=='undefined') EL_JBOXES=[];
  if(typeof EL_CEILTRUNKS!=='undefined') EL_CEILTRUNKS=[];
  if(typeof ELEV_MARKERS!=='undefined') ELEV_MARKERS=[];
  if(typeof LV_DEVICES!=='undefined') LV_DEVICES=[];
  if(typeof EL_ANNOTATIONS!=='undefined') EL_ANNOTATIONS=[];
  if(typeof VRF_ITEMS!=='undefined') VRF_ITEMS=[];
  ctr={supply:1,return:1,exhaust:1,fresh:1,toilet:1,kitchen:1,tfa:1,utfa:1};
  iCtr=1; txCtr=1;
  if(typeof pipeCounter!=='undefined') pipeCounter=1;
  if(typeof pipeFitCounter!=='undefined') pipeFitCounter=1;
  if(typeof pipeFixCounter!=='undefined') pipeFixCounter=1;
  if(typeof valveCounter!=='undefined') valveCounter=1;
  if(typeof elIdCounter!=='undefined') elIdCounter=1;
  if(typeof lvIdCounter!=='undefined') lvIdCounter=1;
  if(typeof refLineCounter!=='undefined') refLineCounter=1;
  zm=1; panX=0; panY=0;
  selEl=null; selIT=null; selTx=null;
  if(typeof selArea!=='undefined') selArea=null;
  if(typeof selZone!=='undefined') selZone=null;
  if(typeof shP==='function') shP();
  if(typeof draw==='function') draw();
}

// ═══ Canvas Tab UI ═══

function renderCanvasTabs(){
  var bar = document.getElementById('cvTabBar');
  // Remove existing tabs (keep the + button and info)
  var addBtn = bar.querySelector('.cv-tab-add');
  var info = bar.querySelector('.cv-tab-info');
  bar.querySelectorAll('.cv-tab').forEach(function(t){t.remove()});

  // Create tabs
  CANVASES.forEach(function(cv, idx){
    var tab = document.createElement('div');
    tab.className = 'cv-tab' + (idx === activeCanvasIdx ? ' active' : '');
    tab.dataset.idx = idx;

    var svcBadge = '<span class="tab-svc '+SVC_COLORS[cv.service]+'">'+(SVC_ICONS[cv.service]||'')+'</span>';
    var closeBtn = '<button class="tab-close" onclick="event.stopPropagation();removeCanvas('+idx+')" title="Close">×</button>';

    tab.innerHTML = svcBadge + '<span class="tab-name">' + cv.name + '</span>' + closeBtn;
    tab.onclick = function(){ switchToCanvas(idx); };
    tab.oncontextmenu = function(e){ e.preventDefault(); showTabCtxMenu(e, idx); };
    tab.ondblclick = function(){ renameCanvasPrompt(idx); };

    bar.insertBefore(tab, addBtn);
  });

  // Update info
  document.getElementById('tabCountInfo').textContent = CANVASES.length + ' Canvas' + (CANVASES.length!==1?'es':'');
  if(CANVASES[activeCanvasIdx]){
    document.getElementById('tabSvcInfo').textContent = SVC_NAMES[CANVASES[activeCanvasIdx].service] || 'ALL';
  }
  updateProjectInfoBar();
}

function switchToCanvas(idx){
  if(idx < 0 || idx >= CANVASES.length) return;

  // Save current canvas state BEFORE switching
  if(CANVASES[activeCanvasIdx]){
    CANVASES[activeCanvasIdx].savedState = captureCurrentState();
  }

  activeCanvasIdx = idx;
  var cv = CANVASES[idx];

  // Restore the canvas state
  if(cv.savedState){
    restoreAppStateFromJSON(cv.savedState);
  } else {
    // Fresh canvas — clear everything
    clearAppState();
  }

  // Switch service view
  if(cv.service && cv.service !== 'ALL'){
    if(typeof switchService === 'function') switchService(cv.service);
  } else {
    if(typeof switchService === 'function') switchService('ALL');
  }

  // Re-render tabs to update active state
  renderCanvasTabs();

  // Background image is SHARED — no need to restore per canvas
  // It persists via bgImgObj which is global
  if(typeof draw === 'function') draw();
}

function addNewCanvas(){
  // Save current state first
  if(CANVASES[activeCanvasIdx]){
    CANVASES[activeCanvasIdx].savedState = captureCurrentState();
  }
  var num = CANVASES.length + 1;
  var svc = 'ALL';

  // Ask user for service
  var choice = prompt(
    'Assign service to new canvas:\n' +
    '1 = ALL MEP\n2 = HVAC\n3 = Plumbing\n4 = Fire\n5 = Electrical\n6 = LV\n7 = Architectural\n\n(Enter number or press OK for ALL)',
    '1'
  );
  var svcMap = {'1':'ALL','2':'HVAC','3':'PLMB','4':'FIRE','5':'ELEC','6':'LV','7':'ARCH'};
  if(choice && svcMap[choice]) svc = svcMap[choice];

  var newCanvas = createCanvasState(num, svc);
  CANVASES.push(newCanvas);

  // Switch to the new (empty) canvas
  activeCanvasIdx = CANVASES.length - 1;
  clearAppState();
  if(typeof switchService === 'function') switchService(svc);
  renderCanvasTabs();
  if(typeof draw === 'function') draw();
}

function removeCanvas(idx){
  if(CANVASES.length <= 1){
    alert('Cannot delete the last canvas. At least one must remain.');
    return;
  }
  if(!confirm('Delete canvas "'+CANVASES[idx].name+'"? This cannot be undone.')){
    return;
  }
  CANVASES.splice(idx, 1);
  if(activeCanvasIdx >= CANVASES.length) activeCanvasIdx = CANVASES.length - 1;
  if(activeCanvasIdx < 0) activeCanvasIdx = 0;

  // Restore active canvas
  var cv = CANVASES[activeCanvasIdx];
  if(cv && cv.savedState){
    restoreAppStateFromJSON(cv.savedState);
  } else {
    clearAppState();
  }
  renderCanvasTabs();
  if(typeof draw === 'function') draw();
}

function renameCanvasPrompt(idx){
  var newName = prompt('Rename canvas:', CANVASES[idx].name);
  if(newName && newName.trim()){
    CANVASES[idx].name = newName.trim();
    renderCanvasTabs();
  }
}

// ═══ Tab Context Menu ═══

function showTabCtxMenu(e, idx){
  _tabCtxIdx = idx;
  var menu = document.getElementById('tabCtxMenu');
  menu.style.left = e.clientX + 'px';
  menu.style.top = e.clientY + 'px';
  menu.classList.add('vis');
  setTimeout(function(){
    document.addEventListener('click', hideTabCtxMenu, {once:true});
  },10);
}
function hideTabCtxMenu(){
  document.getElementById('tabCtxMenu').classList.remove('vis');
}
function tabCtxRename(){ renameCanvasPrompt(_tabCtxIdx); hideTabCtxMenu(); }
function tabCtxService(){
  var choice = prompt(
    'Change service for canvas:\n1=ALL  2=HVAC  3=Plumbing  4=Fire  5=Electrical  6=LV  7=Arch',
    '1'
  );
  var svcMap = {'1':'ALL','2':'HVAC','3':'PLMB','4':'FIRE','5':'ELEC','6':'LV','7':'ARCH'};
  if(choice && svcMap[choice]){
    var svc = svcMap[choice];
    CANVASES[_tabCtxIdx].service = svc;
    CANVASES[_tabCtxIdx].name = SVC_ICONS[svc]+' '+SVC_NAMES[svc]+' — Sheet '+CANVASES[_tabCtxIdx].num;
    if(_tabCtxIdx === activeCanvasIdx){
      if(typeof switchService === 'function') switchService(svc);
    }
    renderCanvasTabs();
  }
  hideTabCtxMenu();
}
function tabCtxDuplicate(){
  if(CANVASES.length >= 20){
    alert('Maximum 20 canvases allowed.');
    return;
  }
  // Save current active canvas first
  if(activeCanvasIdx === _tabCtxIdx){
    CANVASES[_tabCtxIdx].savedState = captureCurrentState();
  }
  var src = CANVASES[_tabCtxIdx];
  var dup = createCanvasState(CANVASES.length+1, src.service);
  dup.name = src.name + ' (Copy)';
  dup.savedState = JSON.parse(JSON.stringify(src.savedState));
  CANVASES.splice(_tabCtxIdx+1, 0, dup);
  renderCanvasTabs();
  hideTabCtxMenu();
}
function tabCtxMoveLeft(){
  if(_tabCtxIdx <= 0) return;
  var tmp = CANVASES[_tabCtxIdx];
  CANVASES[_tabCtxIdx] = CANVASES[_tabCtxIdx-1];
  CANVASES[_tabCtxIdx-1] = tmp;
  if(activeCanvasIdx === _tabCtxIdx) activeCanvasIdx--;
  else if(activeCanvasIdx === _tabCtxIdx-1) activeCanvasIdx++;
  renderCanvasTabs();
  hideTabCtxMenu();
}
function tabCtxMoveRight(){
  if(_tabCtxIdx >= CANVASES.length-1) return;
  var tmp = CANVASES[_tabCtxIdx];
  CANVASES[_tabCtxIdx] = CANVASES[_tabCtxIdx+1];
  CANVASES[_tabCtxIdx+1] = tmp;
  if(activeCanvasIdx === _tabCtxIdx) activeCanvasIdx++;
  else if(activeCanvasIdx === _tabCtxIdx+1) activeCanvasIdx--;
  renderCanvasTabs();
  hideTabCtxMenu();
}
function tabCtxDelete(){ removeCanvas(_tabCtxIdx); hideTabCtxMenu(); }

// ═══ Project Info Bar ═══

function updateProjectInfoBar(){
  document.getElementById('pibClient').textContent = PROJECT.customer || '—';
  document.getElementById('pibProject').textContent = PROJECT.name || '—';
  document.getElementById('pibLocation').textContent = PROJECT.location || '—';
  document.getElementById('pibFloors').textContent = PROJECT.floorsTotal ?
    PROJECT.floorsTotal + ' (' + (PROJECT.floorsBasement>0 ? PROJECT.floorsBasement+'B+' : '') + 'G' + (PROJECT.floorsUpper>0 ? '+'+PROJECT.floorsUpper+'F' : '') + ')' : '—';
  // Building height from elevations
  var bldgHt = 0;
  if(FLOOR_ELEVATIONS.length > 0){
    for(var i=0; i<FLOOR_ELEVATIONS.length; i++) bldgHt += FLOOR_ELEVATIONS[i].height || 0;
  } else if(PROJECT.floorElevations && PROJECT.floorElevations.length > 0){
    for(var i=0; i<PROJECT.floorElevations.length; i++) bldgHt += PROJECT.floorElevations[i].height || 0;
  }
  document.getElementById('pibHeight').textContent = bldgHt > 0 ? bldgHt.toFixed(1)+'m' : '—';
  document.getElementById('pibArea').textContent = PROJECT.area ? PROJECT.area+' sq.ft.' : '—';
  var coordsEl = document.getElementById('pibCoords');
  if(PROJECT.latitude && PROJECT.longitude){
    coordsEl.textContent = parseFloat(PROJECT.latitude).toFixed(4) + '°, ' + parseFloat(PROJECT.longitude).toFixed(4) + '°';
  } else {
    coordsEl.textContent = '—';
  }
  document.getElementById('pibLayout').textContent = PROJECT.paperSize + ' ' + PROJECT.orientation.charAt(0).toUpperCase()+PROJECT.orientation.slice(1);
}

function editProjectInfo(){ openProjectDialog(); }

function applyProjectToApp(){
  // Apply project settings to the app
  // Only set ppm as default if no scale calibration exists (ppm still at initial 50)
  // Preserve user's calibrated scale from Set Scale tool
  if(ppm === 50 || !ppm) ppm = PROJECT.scale;
  // Update LEGEND_PROJECT if it exists
  if(typeof LEGEND_PROJECT!=='undefined'){
    LEGEND_PROJECT.client = PROJECT.customer;
    LEGEND_PROJECT.project = PROJECT.name;
    LEGEND_PROJECT.location = PROJECT.location;
    LEGEND_PROJECT.date = PROJECT.date;
    LEGEND_PROJECT.drawnBy = PROJECT.drawnBy;
    LEGEND_PROJECT.checkedBy = PROJECT.checkedBy;
    LEGEND_PROJECT.revNo = PROJECT.revNo;
  }
  // Apply canvas size based on paper + orientation
  applyPaperSize();
  updateProjectInfoBar();
}

function applyPaperSize(){
  var dims = PAPER_DIMS[PROJECT.paperSize] || PAPER_DIMS.A3;
  var scale = PROJECT.scale / 10; // Convert to pixels
  var pw, ph;
  if(PROJECT.orientation === 'landscape'){
    pw = Math.max(dims.w, dims.h);
    ph = Math.min(dims.w, dims.h);
  } else {
    pw = Math.min(dims.w, dims.h);
    ph = Math.max(dims.w, dims.h);
  }
  // Scale to reasonable canvas pixel size (use ~ 3.5px per mm)
  var canvasW = Math.round(pw * 3.5);
  var canvasH = Math.round(ph * 3.5);
  // Clamp to reasonable range
  canvasW = Math.max(900, Math.min(4200, canvasW));
  canvasH = Math.max(600, Math.min(3000, canvasH));

  // Update logical size globals and re-apply DPR scaling
  if(typeof _cvLogW !== 'undefined'){
    _cvLogW = canvasW;
    _cvLogH = canvasH;
  }
  if(typeof _applyDPR === 'function'){
    _applyDPR();
  } else {
    var cvEl = document.getElementById('cv');
    if(cvEl){ cvEl.width = canvasW; cvEl.height = canvasH; }
  }
}

function updateTitleBlock(){
  // Update the existing title block fields
  var tbProj = document.getElementById('tbProj');
  if(tbProj) tbProj.value = PROJECT.name || 'Project Name';
  var tbChk = document.getElementById('tbChk');
  if(tbChk) tbChk.value = PROJECT.checkedBy;
}

// ═══ Save / Load Multi-Canvas Project ═══

// Override saveP to save multi-canvas project
var _origSaveP = typeof saveP === 'function' ? saveP : null;
saveP = function(){
  if(!_projectCreated || CANVASES.length <= 1){
    // Single canvas or no project — use original save
    if(_origSaveP) _origSaveP();
    return;
  }
  // Save current active canvas state
  CANVASES[activeCanvasIdx].savedState = captureCurrentState();

  var projectData = {
    _PROJECT_MANAGER: true,
    v: '9.10-PM',
    PROJECT: PROJECT,
    CANVASES: CANVASES.map(function(cv){
      return {
        id: cv.id,
        name: cv.name,
        service: cv.service,
        num: cv.num,
        savedState: cv.savedState
      };
    }),
    activeCanvasIdx: activeCanvasIdx,
    // Shared background image data (if any)
    bgImageData: bgImgObj ? document.getElementById('cv').toDataURL() : null
  };

  var blob = new Blob([JSON.stringify(projectData, null, 2)], {type:'application/json'});
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (PROJECT.folder || 'MEP_Project') + '_' + new Date().toISOString().slice(0,10) + '.json';
  a.click();
};

function loadMultiCanvasProject(data){
  PROJECT = data.PROJECT || {};
  CANVASES = (data.CANVASES || []).map(function(cv){
    return {
      id: cv.id,
      name: cv.name,
      service: cv.service,
      num: cv.num,
      savedState: cv.savedState
    };
  });
  activeCanvasIdx = data.activeCanvasIdx || 0;
  if(activeCanvasIdx >= CANVASES.length) activeCanvasIdx = 0;

  _projectCreated = true;
  document.getElementById('projOverlay').classList.add('hidden');
  document.getElementById('projInfoBar').classList.remove('hidden');
  document.getElementById('cvTabBar').classList.remove('hidden');

  applyProjectToApp();
  renderCanvasTabs();

  // Restore active canvas
  var cv = CANVASES[activeCanvasIdx];
  if(cv && cv.savedState){
    restoreAppStateFromJSON(cv.savedState);
  }
  if(typeof draw === 'function') draw();
}

// ═══ Shared Background Image — Visible in ALL Canvases ═══
// Background image (bgImgObj) is already global and persists when switching canvases.
// The image rendering in draw() already works with the global bgImgObj.
// When user loads image/PDF via the existing controls, it automatically appears in all canvases.
// No additional code needed — this is by design since bgImgObj is NOT saved per canvas.

// ═══ Keyboard Shortcut for Canvas Tabs ═══
document.addEventListener('keydown', function(e){
  if(!_projectCreated || CANVASES.length <= 1) return;
  // Ctrl+Tab = next canvas, Ctrl+Shift+Tab = prev canvas
  if(e.ctrlKey && e.key === 'Tab'){
    e.preventDefault();
    var next;
    if(e.shiftKey){
      next = (activeCanvasIdx - 1 + CANVASES.length) % CANVASES.length;
    } else {
      next = (activeCanvasIdx + 1) % CANVASES.length;
    }
    switchToCanvas(next);
  }
  // Ctrl+N = new canvas (within app, not browser new window)
  if(e.ctrlKey && e.shiftKey && e.key === 'N'){
    e.preventDefault();
    addNewCanvas();
  }
});

// ═══ Auto-save project to localStorage ═══
setInterval(function(){
  if(!_projectCreated) return;
  try{
    CANVASES[activeCanvasIdx].savedState = captureCurrentState();
    var autoSave = {
      _PROJECT_MANAGER: true,
      PROJECT: PROJECT,
      CANVASES: CANVASES,
      activeCanvasIdx: activeCanvasIdx
    };
    localStorage.setItem('MEP_PROJECT_AUTOSAVE', JSON.stringify(autoSave));
  }catch(e){/* ignore quota errors */}
}, 60000); // Every 60 seconds

// Check for autosave on startup
setTimeout(function(){
  try{
    var saved = localStorage.getItem('MEP_PROJECT_AUTOSAVE');
    if(saved && !_projectCreated){
      var data = JSON.parse(saved);
      if(data._PROJECT_MANAGER && data.CANVASES && data.CANVASES.length > 0){
        // Show a subtle recovery option
        var banner = document.getElementById('versionBanner');
        if(banner){
          banner.innerHTML = '💾 Previous project found — <button onclick="recoverProject()" style="background:#fff;color:#00C853;border:none;padding:4px 12px;border-radius:4px;cursor:pointer;font-weight:700;margin:0 8px">Recover "'+
            (data.PROJECT.name||'Untitled')+'"</button> or start fresh below.'+
            '<button onclick="document.getElementById(\'versionBanner\').style.display=\'none\'" style="float:right;background:#fff;color:#00C853;border:none;padding:4px 12px;border-radius:4px;cursor:pointer;font-weight:700;margin-top:-2px">Dismiss</button>';
          banner.style.display = 'block';
        }
      }
    }
  }catch(e){}
}, 800);

function recoverProject(){
  try{
    var saved = localStorage.getItem('MEP_PROJECT_AUTOSAVE');
    if(saved){
      var data = JSON.parse(saved);
      loadMultiCanvasProject(data);
      document.getElementById('versionBanner').style.display='none';
    }
  }catch(e){alert('Recovery failed: '+e.message);}
}



// ═══════════════════════════════════════════════════════════════════════════════
// SECTION CUT TOOL V2 — Revit-Style with Stretchable Grips + CAD Elevation
// Crystal-clear 2D elevation rendering of all MEP + Architectural objects
// Drag grips to stretch width & depth — LIVE update in section panel
// Section tags on BOTH sides with direction arrows
// MAARS TECH ENGINEERS — NBC 2016 / IS Code
// ═══════════════════════════════════════════════════════════════════════════════

var _sectionState=null; // null|'p1'|'p2'|'depth'
var _sectionP1=null,_sectionP2=null;
var _sectionDepth=3000; // mm default depth
var _sectionDir=1;
var _sectionNormal=null;
var _sectionLines=[];
var _sectionCounter=1;
var _sectionMouseWorld=null;
var _sectionPanelOpen=false;
var _secPanZoom=0.12,_secPanX=60,_secPanY=0;
var _secPanDrag=false,_secPanDragStart=null;
var _secActiveLine=null;
// Grip dragging on plan view
var _secGripDrag=null; // {line, grip:'p1'|'p2'|'depthNear'|'depthFar'|'farEdge1'|'farEdge2', startMouse, orig}
var _secGripHover=null; // highlight which grip is hovered

var SEC_COLORS={
  supply:'#2196F3',return:'#FF9800',exhaust:'#9C27B0',fresh:'#4CAF50',
  toilet:'#795548',kitchen:'#FF5722',tfa:'#009688',utfa:'#8BC34A',
  CWS:'#0D47A1',HWS:'#C62828',HWR:'#EF6C00',FSB:'#B71C1C',FSD:'#E53935',
  CHR:'#00838F',CHF:'#0097A7',DRN:'#4E342E',WST:'#3E2723',SOL:'#33691E',
  RWP:'#2E7D32',GAS:'#F9A825',VNT:'#78909C',FGAS:'#E65100',LPG:'#FFB300',
  ctray:'#2E7D32',raceway:'#F9A825',trunk:'#0277BD',
  wall:'#607D8B',falseCeiling:'#90A4AE',slab:'#455A64',floor:'#6D4C41',
  vrf:'#AD1457',door:'#8D6E63',window_:'#4FC3F7'
};

// ═══ START / CANCEL ═══
function startSectionTool(){
  cancelAllModes();
  _sectionState='p1';_sectionP1=null;_sectionP2=null;_sectionNormal=null;
  document.getElementById('btnSection').classList.add('act');
  document.getElementById('cMode').textContent='✂️ SECTION: Click 1st point of section cut line';
  draw();
}
function cancelSectionTool(){
  _sectionState=null;_sectionP1=null;_sectionP2=null;_sectionNormal=null;_sectionMouseWorld=null;
  _secGripDrag=null;_secGripHover=null;
  var btn=document.getElementById('btnSection');if(btn)btn.classList.remove('act');
}

// ═══ CLICK HANDLER ═══
function handleSectionClick(worldPt){
  if(!_sectionState)return false;
  if(_sectionState==='p1'){
    _sectionP1={x:worldPt.x,y:worldPt.y};_sectionState='p2';
    document.getElementById('cMode').textContent='✂️ SECTION: Click 2nd point of section cut line';
    draw();return true;
  }
  if(_sectionState==='p2'){
    _sectionP2={x:worldPt.x,y:worldPt.y};
    var dx=_sectionP2.x-_sectionP1.x,dy=_sectionP2.y-_sectionP1.y;
    var len=Math.sqrt(dx*dx+dy*dy);
    if(len<5){_sectionState='p1';document.getElementById('cMode').textContent='✂️ Too close. Click 1st point again';draw();return true;}
    _sectionNormal={x:-dy/len,y:dx/len};
    _sectionState='depth';
    document.getElementById('cMode').textContent='✂️ Click on viewing side to set direction & depth (drag further = more depth). Enter=default 3m';
    draw();return true;
  }
  if(_sectionState==='depth'){
    var dx=_sectionP2.x-_sectionP1.x,dy=_sectionP2.y-_sectionP1.y;
    var len=Math.sqrt(dx*dx+dy*dy);
    var nx=-dy/len,ny=dx/len;
    var vx=worldPt.x-_sectionP1.x,vy=worldPt.y-_sectionP1.y;
    var side=vx*nx+vy*ny;
    _sectionDir=side>=0?1:-1;
    var clickDist=Math.abs(side);
    _sectionDepth=Math.max(500,Math.round(px2m(clickDist)*1000/100)*100);
    _finalizeSectionLine();
    return true;
  }
  return false;
}

function _finalizeSectionLine(){
  var dx=_sectionP2.x-_sectionP1.x,dy=_sectionP2.y-_sectionP1.y;
  var len=Math.sqrt(dx*dx+dy*dy);
  var nx=(-dy/len)*_sectionDir,ny=(dx/len)*_sectionDir;
  var secTag='SEC-'+String(_sectionCounter++).padStart(2,'0');
  var secLine={id:Date.now(),tag:secTag,
    p1:{x:_sectionP1.x,y:_sectionP1.y},p2:{x:_sectionP2.x,y:_sectionP2.y},
    normal:{x:nx,y:ny},depth:_sectionDepth,dir:_sectionDir};
  _sectionLines.push(secLine);_secActiveLine=secLine;
  _sectionState=null;cancelSectionTool();draw();
  setTimeout(function(){openSectionPanel(secLine);},80);
}

// ═══ MOUSEMOVE ═══
function handleSectionMove(worldPt){
  if(_sectionState){_sectionMouseWorld={x:worldPt.x,y:worldPt.y};draw();}
}

// ═══ KEYDOWN ═══
function handleSectionKey(e){
  if(!_sectionState)return false;
  if(e.key==='Escape'){cancelSectionTool();draw();document.getElementById('cMode').textContent='Section cancelled';return true;}
  if(e.key==='Enter'&&_sectionState==='depth'){
    _sectionDir=1;_sectionDepth=3000;_finalizeSectionLine();return true;
  }
  return false;
}

// ═══ GRIP SYSTEM — Stretchable section on plan ═══
function _secGetGrips(sl){
  var dx=sl.p2.x-sl.p1.x,dy=sl.p2.y-sl.p1.y;
  var len=Math.sqrt(dx*dx+dy*dy);
  var ux=dx/len,uy=dy/len;
  var nx=sl.normal.x,ny=sl.normal.y;
  var depPx=mm2px(sl.depth);
  var mx=(sl.p1.x+sl.p2.x)/2,my=(sl.p1.y+sl.p2.y)/2;
  return {
    p1:{x:sl.p1.x,y:sl.p1.y,type:'p1',cursor:'grab'},
    p2:{x:sl.p2.x,y:sl.p2.y,type:'p2',cursor:'grab'},
    depthMid:{x:mx+nx*depPx,y:my+ny*depPx,type:'depthMid',cursor:'grab'},
    farCorner1:{x:sl.p1.x+nx*depPx,y:sl.p1.y+ny*depPx,type:'farCorner1',cursor:'grab'},
    farCorner2:{x:sl.p2.x+nx*depPx,y:sl.p2.y+ny*depPx,type:'farCorner2',cursor:'grab'}
  };
}

function _secHitGrip(worldPt,threshold){
  threshold=threshold||12/zm;
  for(var i=0;i<_sectionLines.length;i++){
    var sl=_sectionLines[i];
    var grips=_secGetGrips(sl);
    for(var k in grips){
      var g=grips[k];
      var d=Math.sqrt((worldPt.x-g.x)**2+(worldPt.y-g.y)**2);
      if(d<threshold)return {line:sl,grip:g.type,gx:g.x,gy:g.y};
    }
  }
  return null;
}

// Called from main mousedown — check grip hit BEFORE section state
function handleSectionGripDown(worldPt){
  if(_sectionState)return false;
  var hit=_secHitGrip(worldPt);
  if(!hit)return false;
  _secGripDrag={line:hit.line,grip:hit.grip,
    startMouse:{x:worldPt.x,y:worldPt.y},
    origP1:{x:hit.line.p1.x,y:hit.line.p1.y},
    origP2:{x:hit.line.p2.x,y:hit.line.p2.y},
    origDepth:hit.line.depth,origNormal:{x:hit.line.normal.x,y:hit.line.normal.y}};
  return true;
}

function handleSectionGripMove(worldPt){
  if(!_secGripDrag)return false;
  var sl=_secGripDrag.line;
  var g=_secGripDrag.grip;
  
  if(g==='p1'){
    sl.p1.x=worldPt.x;sl.p1.y=worldPt.y;
    // Recalculate normal
    var dx2=sl.p2.x-sl.p1.x,dy2=sl.p2.y-sl.p1.y;
    var l2=Math.sqrt(dx2*dx2+dy2*dy2);if(l2>1){sl.normal.x=(-dy2/l2)*sl.dir;sl.normal.y=(dx2/l2)*sl.dir;}
  }else if(g==='p2'){
    sl.p2.x=worldPt.x;sl.p2.y=worldPt.y;
    var dx2=sl.p2.x-sl.p1.x,dy2=sl.p2.y-sl.p1.y;
    var l2=Math.sqrt(dx2*dx2+dy2*dy2);if(l2>1){sl.normal.x=(-dy2/l2)*sl.dir;sl.normal.y=(dx2/l2)*sl.dir;}
  }else if(g==='depthMid'||g==='farCorner1'||g==='farCorner2'){
    // Project mouse onto normal direction from line midpoint
    var mx=(sl.p1.x+sl.p2.x)/2,my=(sl.p1.y+sl.p2.y)/2;
    var vx=worldPt.x-mx,vy=worldPt.y-my;
    var projD=vx*sl.normal.x+vy*sl.normal.y;
    if(projD<mm2px(200))projD=mm2px(200); // minimum 200mm depth
    sl.depth=Math.round(px2m(projD)*1000/50)*50;
  }
  
  draw();
  // Live update section panel if open
  if(_sectionPanelOpen&&_secActiveLine&&_secActiveLine.id===sl.id){
    var di=document.getElementById('secDepthInput');if(di)di.value=sl.depth;
    renderSection();
  }
  return true;
}

function handleSectionGripUp(){
  if(!_secGripDrag)return false;
  _secGripDrag=null;
  draw();return true;
}

// Hover detection for grip cursor change
function handleSectionGripHover(worldPt){
  if(_secGripDrag)return;
  var hit=_secHitGrip(worldPt);
  _secGripHover=hit;
}

// ═══ DRAW SECTION LINES ON PLAN — Revit-Style with Grips ═══
function drawSectionLinesOnPlan(){
  if(!_sectionLines.length&&!_sectionState)return;
  var c=cx;c.save();
  
  _sectionLines.forEach(function(sl){
    var dx=sl.p2.x-sl.p1.x,dy=sl.p2.y-sl.p1.y;
    var len=Math.sqrt(dx*dx+dy*dy);if(len<1)return;
    var ux=dx/len,uy=dy/len;
    var nx=sl.normal.x,ny=sl.normal.y;
    var depPx=mm2px(sl.depth);
    var isActive=(_secActiveLine&&_secActiveLine.id===sl.id);
    var ext=20/zm; // extension beyond endpoints
    
    // ─── DEPTH BAND (filled) ───
    c.fillStyle=isActive?'rgba(106,27,154,0.06)':'rgba(156,39,176,0.03)';
    c.beginPath();
    c.moveTo(sl.p1.x-ux*ext,sl.p1.y-uy*ext);
    c.lineTo(sl.p2.x+ux*ext,sl.p2.y+uy*ext);
    c.lineTo(sl.p2.x+ux*ext+nx*depPx,sl.p2.y+uy*ext+ny*depPx);
    c.lineTo(sl.p1.x-ux*ext+nx*depPx,sl.p1.y-uy*ext+ny*depPx);
    c.closePath();c.fill();
    
    // ─── DEPTH BOUNDARY (dashed) ───
    c.strokeStyle=isActive?'rgba(106,27,154,0.35)':'rgba(156,39,176,0.2)';
    c.lineWidth=1.2/zm;c.setLineDash([5/zm,5/zm]);
    c.beginPath();
    c.moveTo(sl.p1.x-ux*ext+nx*depPx,sl.p1.y-uy*ext+ny*depPx);
    c.lineTo(sl.p2.x+ux*ext+nx*depPx,sl.p2.y+uy*ext+ny*depPx);
    c.stroke();
    // Side lines
    c.beginPath();c.moveTo(sl.p1.x-ux*ext,sl.p1.y-uy*ext);c.lineTo(sl.p1.x-ux*ext+nx*depPx,sl.p1.y-uy*ext+ny*depPx);c.stroke();
    c.beginPath();c.moveTo(sl.p2.x+ux*ext,sl.p2.y+uy*ext);c.lineTo(sl.p2.x+ux*ext+nx*depPx,sl.p2.y+uy*ext+ny*depPx);c.stroke();
    c.setLineDash([]);
    
    // ─── SECTION CUT LINE (thick) ───
    c.strokeStyle=isActive?'#6A1B9A':'#7B1FA2';
    c.lineWidth=(isActive?3.5:2.5)/zm;
    c.beginPath();c.moveTo(sl.p1.x-ux*ext,sl.p1.y-uy*ext);c.lineTo(sl.p2.x+ux*ext,sl.p2.y+uy*ext);c.stroke();
    
    // ─── SECTION SYMBOLS AT BOTH ENDS (Revit-style circle + arrow + tag) ───
    var tagFont=Math.max(8,13/zm);
    [{pt:sl.p1,end:-1,label:'A'},{pt:sl.p2,end:1,label:'B'}].forEach(function(e2){
      var cx2=e2.pt.x+ux*e2.end*(-ext-6/zm);
      var cy2=e2.pt.y+uy*e2.end*(-ext-6/zm);
      var circR=12/zm;
      
      // Filled circle
      c.beginPath();c.arc(cx2,cy2,circR,0,Math.PI*2);
      c.fillStyle=isActive?'#6A1B9A':'#8E24AA';c.fill();
      c.strokeStyle='#fff';c.lineWidth=1.5/zm;c.stroke();
      
      // Section tag inside circle
      c.save();
      c.translate(cx2,cy2);
      c.scale(1/zm,1/zm); // screen-space text
      c.font='bold '+Math.round(tagFont*zm)+'px Outfit';
      c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
      c.fillText(sl.tag.replace('SEC-',''),0,0);
      c.restore();
      
      // Direction arrow (pointing into viewing direction)
      var arLen=18/zm;
      var ax=cx2+nx*arLen,ay=cy2+ny*arLen;
      c.strokeStyle=isActive?'#6A1B9A':'#8E24AA';c.lineWidth=2.5/zm;
      c.beginPath();c.moveTo(cx2+nx*(circR+2/zm),cy2+ny*(circR+2/zm));c.lineTo(ax,ay);c.stroke();
      // Arrowhead
      var ahSz=5/zm;
      c.beginPath();c.moveTo(ax,ay);
      c.lineTo(ax-nx*ahSz+ux*ahSz,ay-ny*ahSz+uy*ahSz);
      c.lineTo(ax-nx*ahSz-ux*ahSz,ay-ny*ahSz-uy*ahSz);
      c.closePath();c.fillStyle=isActive?'#6A1B9A':'#8E24AA';c.fill();
      
      // Tag label below circle
      c.save();c.translate(cx2,cy2+circR+8/zm);c.scale(1/zm,1/zm);
      c.font='bold '+Math.round(9*zm)+'px Outfit';
      c.fillStyle='#6A1B9A';c.textAlign='center';c.textBaseline='top';
      c.fillText(sl.tag,0,0);
      c.restore();
    });
    
    // ─── DEPTH DIMENSION LABEL ───
    var mx2=(sl.p1.x+sl.p2.x)/2,my2=(sl.p1.y+sl.p2.y)/2;
    var dmx=mx2+nx*depPx/2,dmy=my2+ny*depPx/2;
    c.save();c.translate(dmx,dmy);c.scale(1/zm,1/zm);
    c.font='600 '+Math.round(8*zm)+'px JetBrains Mono';
    c.fillStyle='rgba(106,27,154,0.7)';c.textAlign='center';c.textBaseline='middle';
    c.fillText('↕ '+sl.depth+'mm',0,0);
    c.restore();
    
    // ─── DRAGGABLE GRIPS ───
    var grips=_secGetGrips(sl);
    var gripR=5/zm;
    for(var k in grips){
      var g=grips[k];
      var isHov=(_secGripHover&&_secGripHover.line.id===sl.id&&_secGripHover.grip===k);
      var isDrg=(_secGripDrag&&_secGripDrag.line.id===sl.id&&_secGripDrag.grip===k);
      
      // Grip diamond shape
      c.beginPath();
      c.moveTo(g.x,g.y-gripR);c.lineTo(g.x+gripR,g.y);
      c.lineTo(g.x,g.y+gripR);c.lineTo(g.x-gripR,g.y);c.closePath();
      
      if(isDrg){c.fillStyle='#E040FB';c.strokeStyle='#fff';c.lineWidth=2/zm;}
      else if(isHov){c.fillStyle='#CE93D8';c.strokeStyle='#fff';c.lineWidth=1.5/zm;}
      else{c.fillStyle=isActive?'rgba(106,27,154,0.6)':'rgba(156,39,176,0.3)';c.strokeStyle='#fff';c.lineWidth=1/zm;}
      c.fill();c.stroke();
    }
  });
  
  // ─── IN-PROGRESS SECTION ───
  if(_sectionState&&_sectionP1){
    var mp=_sectionMouseWorld||_sectionP1;
    if(_sectionState==='p2'){
      c.strokeStyle='#E040FB';c.lineWidth=2.5/zm;c.setLineDash([8/zm,4/zm]);
      c.beginPath();c.moveTo(_sectionP1.x,_sectionP1.y);c.lineTo(mp.x,mp.y);c.stroke();
      c.setLineDash([]);
      c.beginPath();c.arc(_sectionP1.x,_sectionP1.y,6/zm,0,Math.PI*2);c.fillStyle='#E040FB';c.fill();
      // Length indicator
      var pLen=Math.round(px2m(Math.sqrt((mp.x-_sectionP1.x)**2+(mp.y-_sectionP1.y)**2))*1000);
      c.save();c.translate((mp.x+_sectionP1.x)/2,(mp.y+_sectionP1.y)/2-12/zm);c.scale(1/zm,1/zm);
      c.font='bold '+Math.round(9*zm)+'px JetBrains Mono';c.fillStyle='#E040FB';c.textAlign='center';
      c.fillText(pLen+'mm',0,0);c.restore();
    }
    if(_sectionState==='depth'&&_sectionP2){
      c.strokeStyle='#E040FB';c.lineWidth=2.5/zm;
      c.beginPath();c.moveTo(_sectionP1.x,_sectionP1.y);c.lineTo(_sectionP2.x,_sectionP2.y);c.stroke();
      var mmx=(_sectionP1.x+_sectionP2.x)/2,mmy=(_sectionP1.y+_sectionP2.y)/2;
      // Arrow to mouse showing direction
      c.strokeStyle='rgba(224,64,251,0.5)';c.lineWidth=1.5/zm;c.setLineDash([4/zm,4/zm]);
      c.beginPath();c.moveTo(mmx,mmy);c.lineTo(mp.x,mp.y);c.stroke();c.setLineDash([]);
      // Depth value
      var dPx2=Math.sqrt((mp.x-mmx)**2+(mp.y-mmy)**2);
      var dMM2=Math.round(px2m(dPx2)*1000);
      c.save();c.translate((mmx+mp.x)/2,(mmy+mp.y)/2);c.scale(1/zm,1/zm);
      c.font='bold '+Math.round(10*zm)+'px JetBrains Mono';
      var tw3=c.measureText('Depth: '+dMM2+'mm').width+10;
      c.fillStyle='rgba(106,27,154,0.85)';c.fillRect(-tw3/2,-10,tw3,20);
      c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';
      c.fillText('Depth: '+dMM2+'mm',0,0);c.restore();
    }
  }
  c.restore();
}

// ═══ DATA COLLECTION — Gather objects in section band ═══
function generateSectionData(secLine){
  var p1=secLine.p1,p2=secLine.p2;
  var dx=p2.x-p1.x,dy=p2.y-p1.y;
  var lineLen=Math.sqrt(dx*dx+dy*dy);
  var ux=dx/lineLen,uy=dy/lineLen;
  var nx=secLine.normal.x,ny=secLine.normal.y;
  var depthPx=mm2px(secLine.depth);
  
  function proj(wx,wy){var vx=wx-p1.x,vy=wy-p1.y;return{t:vx*ux+vy*uy,d:vx*nx+vy*ny};}
  function inB(d){return d>=(-mm2px(50))&&d<=depthPx;} // small negative tolerance
  function tMM(t){return px2m(t)*1000;}
  function relAngle(ax,ay){var a=Math.abs(Math.atan2(ay,ax)-Math.atan2(dy,dx));while(a>Math.PI)a-=Math.PI;return a;}
  
  var data={lineLen:lineLen,lineLenMM:px2m(lineLen)*1000,depth:secLine.depth,
    walls:[],doors:[],windows:[],ducts:[],pipes:[],ctrays:[],raceways:[],trunks:[],
    items:[],fixtures:[],valves:[],pipeFits:[],falseCeilings:[],sockets:[],dbs:[],
    lvDevices:[],vrfItems:[],raceways:[],annotations:[]};
  
  // ─── WALLS ───
  if(typeof ARCH_WALLS!=='undefined')ARCH_WALLS.forEach(function(w){
    var sp=proj(w.p1.x,w.p1.y),ep=proj(w.p2.x,w.p2.y);
    if(!inB(sp.d)&&!inB(ep.d)&&!((sp.d<0&&ep.d>depthPx)||(ep.d<0&&sp.d>depthPx)))return;
    var thk=w.props&&w.props.thk?w.props.thk:230;
    var ht=w.props&&w.props.ht?w.props.ht:ARCH_FLOOR_HT.floorToFloor-ARCH_FLOOR_HT.slabThk;
    var ra=relAngle(w.p2.x-w.p1.x,w.p2.y-w.p1.y);
    var isCross=ra>Math.PI/4.5&&ra<Math.PI-Math.PI/4.5;
    if(isCross){
      data.walls.push({t:tMM((sp.t+ep.t)/2),base:0,height:ht,width:thk,tag:w.tag,type:'cross',
        color:w.props?w.props.color:'#607D8B',hatch:w.props?w.props.hatch:'brick',mat:w.props?w.props.mat:'Brick'});
    }else{
      data.walls.push({t1:tMM(Math.min(sp.t,ep.t)),t2:tMM(Math.max(sp.t,ep.t)),base:0,height:ht,width:thk,tag:w.tag,type:'long',
        color:w.props?w.props.color:'#607D8B',hatch:w.props?w.props.hatch:'brick'});
    }
  });
  
  // ─── DOORS ───
  if(typeof ARCH_DOORS!=='undefined')ARCH_DOORS.forEach(function(dr){
    if(!dr.wallRef)return;
    var sp=proj(dr.x||dr.pos?.x||0,dr.y||dr.pos?.y||0);
    if(!inB(sp.d))return;
    var dW=dr.props?dr.props.w||900:900;
    var dH=dr.props?dr.props.h||2100:2100;
    data.doors.push({t:tMM(sp.t),base:0,width:dW,height:dH,tag:dr.tag||'DR'});
  });
  
  // ─── DUCTS ───
  D.forEach(function(d){
    var sp=proj(d.start.x,d.start.y),ep=proj(d.end.x,d.end.y);
    if(!inB(sp.d)&&!inB(ep.d))return;
    var elev=d.elev||3000;var w_mm=d.width||400,h_mm=d.height||200,dia=d.dia||300;
    var shape=d.shape||'Rectangular';var col=SEC_COLORS[d.type]||'#2196F3';
    var ra=relAngle(d.end.x-d.start.x,d.end.y-d.start.y);
    var isCross=ra>Math.PI/5&&ra<Math.PI-Math.PI/5;
    if(isCross){
      data.ducts.push({t:tMM((sp.t+ep.t)/2),elev:elev,w:w_mm,h:h_mm,dia:dia,shape:shape,
        type:'cross',sysType:d.type,tag:d.tag,color:col,insulation:d.insulation,cfm:d.cfm||0});
    }else{
      data.ducts.push({t1:tMM(Math.min(sp.t,ep.t)),t2:tMM(Math.max(sp.t,ep.t)),elev:elev,
        w:w_mm,h:h_mm,dia:dia,shape:shape,type:'long',sysType:d.type,tag:d.tag,color:col,insulation:d.insulation,cfm:d.cfm||0});
    }
  });
  
  // ─── PIPES ───
  PP.forEach(function(p){
    var sp=proj(p.start.x,p.start.y),ep=proj(p.end.x,p.end.y);
    if(!inB(sp.d)&&!inB(ep.d))return;
    var elev=p.elev||3000;var size=p.size||25;var col=SEC_COLORS[p.sys]||'#0D47A1';
    var ra=relAngle(p.end.x-p.start.x,p.end.y-p.start.y);
    var isCross=ra>Math.PI/5&&ra<Math.PI-Math.PI/5;
    if(isCross){
      data.pipes.push({t:tMM((sp.t+ep.t)/2),elev:elev,size:size,type:'cross',sys:p.sys,tag:p.tag,color:col,mat:p.material||''});
    }else{
      data.pipes.push({t1:tMM(Math.min(sp.t,ep.t)),t2:tMM(Math.max(sp.t,ep.t)),elev:elev,
        size:size,type:'long',sys:p.sys,tag:p.tag,color:col,mat:p.material||''});
    }
  });
  
  // ─── CABLE TRAYS ───
  if(typeof EL_CTRAYS!=='undefined')EL_CTRAYS.forEach(function(ct){
    var sp=proj(ct.start.x,ct.start.y),ep=proj(ct.end.x,ct.end.y);
    if(!inB(sp.d)&&!inB(ep.d))return;
    var elev=ct.elev||3000;var w=ct.width||200,h=ct.height||50;
    var ra=relAngle(ct.end.x-ct.start.x,ct.end.y-ct.start.y);
    var isCross=ra>Math.PI/5&&ra<Math.PI-Math.PI/5;
    if(isCross) data.ctrays.push({t:tMM((sp.t+ep.t)/2),elev:elev,w:w,h:h,type:'cross',tag:ct.tag||'CT',service:ct.service,color:SEC_COLORS.ctray});
    else data.ctrays.push({t1:tMM(Math.min(sp.t,ep.t)),t2:tMM(Math.max(sp.t,ep.t)),elev:elev,w:w,h:h,type:'long',tag:ct.tag,color:SEC_COLORS.ctray});
  });
  
  // ─── RACEWAYS ───
  if(typeof EL_RACEWAYS!=='undefined')EL_RACEWAYS.forEach(function(rw){
    var sp=proj(rw.start.x,rw.start.y),ep=proj(rw.end.x,rw.end.y);
    if(!inB(sp.d)&&!inB(ep.d))return;
    var elev=rw.elev||3000;var w=rw.width||50,h=rw.height||25;
    var ra=relAngle(rw.end.x-rw.start.x,rw.end.y-rw.start.y);
    var isCross=ra>Math.PI/5&&ra<Math.PI-Math.PI/5;
    if(isCross) data.raceways.push({t:tMM((sp.t+ep.t)/2),elev:elev,w:w,h:h,type:'cross',tag:rw.tag,color:SEC_COLORS.raceway});
    else data.raceways.push({t1:tMM(Math.min(sp.t,ep.t)),t2:tMM(Math.max(sp.t,ep.t)),elev:elev,w:w,h:h,type:'long',tag:rw.tag,color:SEC_COLORS.raceway});
  });
  
  // ─── CEILING TRUNKING ───
  if(typeof EL_CEILTRUNKS!=='undefined')EL_CEILTRUNKS.forEach(function(tk){
    var sp=proj(tk.start.x,tk.start.y),ep=proj(tk.end.x,tk.end.y);
    if(!inB(sp.d)&&!inB(ep.d))return;
    var elev=tk.elev||3000;var w=tk.width||100,h=tk.height||40;
    var ra=relAngle(tk.end.x-tk.start.x,tk.end.y-tk.start.y);
    var isCross=ra>Math.PI/5&&ra<Math.PI-Math.PI/5;
    if(isCross) data.trunks.push({t:tMM((sp.t+ep.t)/2),elev:elev,w:w,h:h,type:'cross',tag:tk.tag,color:SEC_COLORS.trunk});
    else data.trunks.push({t1:tMM(Math.min(sp.t,ep.t)),t2:tMM(Math.max(sp.t,ep.t)),elev:elev,w:w,h:h,type:'long',tag:tk.tag,color:SEC_COLORS.trunk});
  });
  
  // ─── HVAC ITEMS ───
  IT.forEach(function(it){var pr=proj(it.x,it.y);if(!inB(pr.d))return;
    var elev=it.elev||3000;var def=ITEM_DEFS&&ITEM_DEFS[it.tp]?ITEM_DEFS[it.tp]:null;
    data.items.push({t:tMM(pr.t),elev:elev,label:it.lb||(def?def.name:it.tp),tag:it.tag||'',tp:it.tp,cat:it.cat,
      w:(def?def.w:400)||400,h:(def?def.h:300)||300,color:SEC_COLORS[it.cat==='fit'?'supply':'supply']||'#2196F3'});
  });
  
  // ─── FIXTURES (Sprinklers, Plumbing) ───
  if(typeof PX!=='undefined')PX.forEach(function(fx){var pr=proj(fx.x,fx.y);if(!inB(pr.d))return;
    data.fixtures.push({t:tMM(pr.t),elev:fx.elev_mm||fx.elev||2700,tag:fx.tag||'',fxType:fx.fxType||'',
      color:(fx.sys==='FIRE'||fx.fxType==='SSP'||fx.fxType==='SSU'||fx.fxType==='SWP')?'#C62828':'#0D47A1',sys:fx.sys||'',
      isSprinkler:!!(fx.fxType&&(fx.fxType.indexOf('S')===0))});
  });
  
  // ─── VALVES ───
  if(typeof PV!=='undefined')PV.forEach(function(v){var pr=proj(v.x,v.y);if(!inB(pr.d))return;
    data.valves.push({t:tMM(pr.t),elev:v._elev||v.elev||3000,tag:v.tag||'',vType:v.vType||'',color:'#1B5E20',sys:v._sys||''});
  });
  
  // ─── PIPE FITTINGS ───
  if(typeof PF!=='undefined')PF.forEach(function(f){var pr=proj(f.x,f.y);if(!inB(pr.d))return;
    data.pipeFits.push({t:tMM(pr.t),elev:f.elev||3000,tp:f.tp||'',size:f.size||25,color:SEC_COLORS[f.sys]||'#0D47A1'});
  });
  
  // ─── FALSE CEILINGS ───
  if(typeof ARCH_FALSECEILS!=='undefined')ARCH_FALSECEILS.forEach(function(fc){
    if(!fc.areaRef||!fc.areaRef.pts||fc.areaRef.pts.length<3)return;
    var minT=Infinity,maxT=-Infinity,any=false;
    fc.areaRef.pts.forEach(function(pt){var pr=proj(pt.x,pt.y);if(inB(pr.d)){any=true;minT=Math.min(minT,pr.t);maxT=Math.max(maxT,pr.t);}});
    if(!any)return;
    var fcH=fc.props&&fc.props.fcHeight?fc.props.fcHeight:ARCH_FLOOR_HT.clearHeight;
    var fcThk=fc.props&&fc.props.thk?fc.props.thk:12;
    data.falseCeilings.push({t1:tMM(minT),t2:tMM(maxT),height:fcH,thickness:fcThk,
      tag:fc.tag||'FC',grid:fc.props?fc.props.gridW:600,color:'#90A4AE'});
  });
  
  // ─── SOCKETS ───
  if(typeof EL_SOCKETS!=='undefined')EL_SOCKETS.forEach(function(sk){var pr=proj(sk.x,sk.y);if(!inB(pr.d))return;
    data.sockets.push({t:tMM(pr.t),elev:sk.mountHt||sk.elev||300,tag:sk.tag||'',skType:sk.skType||''});
  });
  
  // ─── DB PANELS ───
  if(typeof EL_DBS!=='undefined')EL_DBS.forEach(function(db){var pr=proj(db.x,db.y);if(!inB(pr.d))return;
    data.dbs.push({t:tMM(pr.t),elev:db.mountHt||1500,tag:db.tag||'',dbType:db.dbType||''});
  });
  
  // ─── LV DEVICES ───
  if(typeof LV_DEVICES!=='undefined')LV_DEVICES.forEach(function(lv){var pr=proj(lv.x,lv.y);if(!inB(pr.d))return;
    data.lvDevices.push({t:tMM(pr.t),elev:lv.mountHt||lv.elev||2400,tag:lv.tag||'',sys:lv.sys||''});
  });
  
  // ─── VRF ───
  if(typeof VRF_ITEMS!=='undefined')VRF_ITEMS.forEach(function(vr){var pr=proj(vr.x,vr.y);if(!inB(pr.d))return;
    data.vrfItems.push({t:tMM(pr.t),elev:vr.elev||2700,tag:vr.tag||'',lb:vr.lb||'',cap:vr.cap||''});
  });
  
  return data;
}

// ═══ SECTION PANEL ═══
function openSectionPanel(secLine){
  _secActiveLine=secLine;_sectionPanelOpen=true;
  var old=document.getElementById('sectionPanel');if(old)old.remove();
  var lineLenMM=Math.round(px2m(Math.sqrt((secLine.p2.x-secLine.p1.x)**2+(secLine.p2.y-secLine.p1.y)**2))*1000);
  
  var panel=document.createElement('div');panel.id='sectionPanel';panel.className='section-panel vis';
  panel.innerHTML='<div class="section-hdr" id="secHdr">'+
    '<h3>✂️ '+secLine.tag+' — Section / Elevation View <span style="font-size:0.58rem;opacity:0.7;font-weight:400;margin-left:8px">Width: '+lineLenMM+'mm | Depth: '+secLine.depth+'mm</span></h3>'+
    '<div style="display:flex;gap:4px;align-items:center">'+
    '<button onclick="exportSectionPNG()" style="background:rgba(255,255,255,0.2);border:1px solid rgba(255,255,255,0.3);color:#fff;padding:3px 8px;border-radius:4px;cursor:pointer;font-size:0.58rem;font-family:Outfit;font-weight:600" title="Export as PNG image">📷PNG</button>'+
    '<button class="sec-close" onclick="closeSectionPanel()">✕</button></div></div>'+
    '<div class="section-toolbar" id="secToolbar">'+
    '<label>Zoom:</label><button onclick="secZoom(1.25)">🔍+</button><button onclick="secZoom(0.8)">🔍−</button><button onclick="secFitView()">⊞ Fit</button>'+
    '<span style="margin:0 3px;color:#CE93D8">|</span>'+
    '<label>Depth:</label><input type="number" id="secDepthInput" value="'+secLine.depth+'" min="200" max="50000" step="100" style="width:55px" onchange="updateSectionDepth(this.value)"><span style="font-size:0.5rem;color:#999">mm</span>'+
    '<span style="margin:0 3px;color:#CE93D8">|</span>'+
    '<label>Show:</label>'+
    '<button class="stb-act" onclick="secToggleLayer(this,\'ducts\')">Ducts</button>'+
    '<button class="stb-act" onclick="secToggleLayer(this,\'pipes\')">Pipes</button>'+
    '<button class="stb-act" onclick="secToggleLayer(this,\'ctrays\')">Trays</button>'+
    '<button class="stb-act" onclick="secToggleLayer(this,\'walls\')">Walls</button>'+
    '<button class="stb-act" onclick="secToggleLayer(this,\'fc\')">FC</button>'+
    '<button class="stb-act" onclick="secToggleLayer(this,\'fixtures\')">Fix</button>'+
    '<button class="stb-act" onclick="secToggleLayer(this,\'tags\')">Tags</button>'+
    '<button class="stb-act" onclick="secToggleLayer(this,\'dims\')">Dims</button>'+
    '<span style="margin:0 3px;color:#CE93D8">|</span>'+
    '<button onclick="secFlipDir()">🔄Flip</button>'+
    '<button onclick="renderSection()" style="background:#6A1B9A;color:#fff">⟳</button></div>'+
    '<div class="section-body" id="sectionBody"><canvas id="secCanvas"></canvas>'+
    '<div class="section-info" id="secInfo">Drag=Pan | Scroll=Zoom | Grips on plan=Stretch</div></div>'+
    '<div class="section-legend">'+
    '<span style="font-weight:700;color:#4A148C;margin-right:4px">Legend:</span>'+
    '<div class="sl-item"><div class="sl-swatch" style="background:#2196F3"></div>SAD</div>'+
    '<div class="sl-item"><div class="sl-swatch" style="background:#FF9800"></div>RAD</div>'+
    '<div class="sl-item"><div class="sl-swatch" style="background:#9C27B0"></div>EAD</div>'+
    '<div class="sl-item"><div class="sl-swatch" style="background:#4CAF50"></div>FAD</div>'+
    '<div class="sl-item"><div class="sl-swatch" style="background:#0D47A1"></div>CWS</div>'+
    '<div class="sl-item"><div class="sl-swatch" style="background:#C62828"></div>Fire</div>'+
    '<div class="sl-item"><div class="sl-swatch" style="background:#4E342E"></div>DRN</div>'+
    '<div class="sl-item"><div class="sl-swatch" style="background:#2E7D32"></div>CTray</div>'+
    '<div class="sl-item"><div class="sl-swatch" style="background:#F9A825"></div>Race</div>'+
    '<div class="sl-item"><div class="sl-swatch" style="background:#607D8B"></div>Wall</div>'+
    '<div class="sl-item"><div class="sl-swatch" style="background:#90A4AE;border:1px dashed #666"></div>FC</div>'+
    '<div class="sl-item"><div class="sl-swatch" style="background:#AD1457"></div>VRF</div>'+
    '<span style="margin-left:auto;color:#999;font-size:0.45rem">MAARS TECH ENGINEERS</span></div>';
  document.body.appendChild(panel);
  
  makeSectionDraggable(panel,document.getElementById('secHdr'));
  window._secLayers={ducts:true,pipes:true,ctrays:true,walls:true,fc:true,fixtures:true,tags:true,dims:true};
  setTimeout(function(){setupSectionCanvas();secFitView();},60);
}

function closeSectionPanel(){var p=document.getElementById('sectionPanel');if(p)p.remove();_sectionPanelOpen=false;draw();}
function makeSectionDraggable(panel,handle){
  var sx,sy,sl,st;
  handle.onmousedown=function(e){if(e.target.tagName==='BUTTON'||e.target.tagName==='INPUT')return;e.preventDefault();
    sx=e.clientX;sy=e.clientY;var r=panel.getBoundingClientRect();sl=r.left;st=r.top;
    panel.style.transform='none';panel.style.left=sl+'px';panel.style.top=st+'px';
    function mv(ev){panel.style.left=(sl+(ev.clientX-sx))+'px';panel.style.top=(st+(ev.clientY-sy))+'px';}
    function up(){document.removeEventListener('mousemove',mv);document.removeEventListener('mouseup',up);}
    document.addEventListener('mousemove',mv);document.addEventListener('mouseup',up);
  };
}

function setupSectionCanvas(){
  var body=document.getElementById('sectionBody');var cvs=document.getElementById('secCanvas');
  if(!body||!cvs)return;
  cvs.width=body.clientWidth;cvs.height=body.clientHeight;
  cvs.onwheel=function(e){e.preventDefault();var f=e.deltaY<0?1.15:0.87;
    var r=cvs.getBoundingClientRect();var mx=e.clientX-r.left,my=e.clientY-r.top;
    _secPanX=mx-f*(mx-_secPanX);_secPanY=my-f*(my-_secPanY);_secPanZoom*=f;renderSection();};
  cvs.onmousedown=function(e){if(e.button===0){_secPanDrag=true;_secPanDragStart={x:e.clientX,y:e.clientY,px:_secPanX,py:_secPanY};}};
  cvs.onmousemove=function(e){
    if(_secPanDrag&&_secPanDragStart){_secPanX=_secPanDragStart.px+(e.clientX-_secPanDragStart.x);_secPanY=_secPanDragStart.py+(e.clientY-_secPanDragStart.y);renderSection();}
    var r=cvs.getBoundingClientRect();var mx=e.clientX-r.left,my=e.clientY-r.top;
    var wx=(mx-_secPanX)/_secPanZoom,wy=-(my-_secPanY)/_secPanZoom;
    var info=document.getElementById('secInfo');
    if(info)info.textContent=Math.round(wx)+'mm along | EL: +'+Math.round(wy)+'mm FFL | Zoom: '+Math.round(_secPanZoom*100)+'%';
  };
  cvs.onmouseup=function(){_secPanDrag=false;};
  cvs.onmouseleave=function(){_secPanDrag=false;};
  new ResizeObserver(function(){cvs.width=body.clientWidth;cvs.height=body.clientHeight;renderSection();}).observe(body);
  renderSection();
}

function secZoom(f){var cvs=document.getElementById('secCanvas');if(!cvs)return;var cx2=cvs.width/2,cy2=cvs.height/2;
  _secPanX=cx2-f*(cx2-_secPanX);_secPanY=cy2-f*(cy2-_secPanY);_secPanZoom*=f;renderSection();}

function secFitView(){
  if(!_secActiveLine)return;var cvs=document.getElementById('secCanvas');if(!cvs)return;
  var data=generateSectionData(_secActiveLine);
  var W=cvs.width,H=cvs.height;
  var maxE=ARCH_FLOOR_HT.floorToFloor||3600;var minE=-ARCH_FLOOR_HT.slabThk-50;
  data.walls.forEach(function(w){maxE=Math.max(maxE,(w.base||0)+(w.height||3000)+200);});
  data.ducts.forEach(function(d){var top=(d.elev||3000)+(d.shape==='Round'?d.dia/2:(d.h||d.height||200)/2);maxE=Math.max(maxE,top+200);});
  data.pipes.forEach(function(p){maxE=Math.max(maxE,(p.elev||3000)+(p.size||25)+200);});
  var margin=70;
  var sx=(W-margin*2)/data.lineLenMM;var sy=(H-margin*2)/(maxE-minE);
  _secPanZoom=Math.min(sx,sy);if(_secPanZoom<=0||!isFinite(_secPanZoom))_secPanZoom=0.08;
  _secPanX=margin;_secPanY=H-margin+minE*_secPanZoom;
  renderSection();
}

function updateSectionDepth(v){if(!_secActiveLine)return;_secActiveLine.depth=parseInt(v)||3000;renderSection();draw();}
function secToggleLayer(btn,l){if(!window._secLayers)return;window._secLayers[l]=!window._secLayers[l];btn.classList.toggle('stb-act');renderSection();}
function secFlipDir(){if(!_secActiveLine)return;_secActiveLine.normal.x*=-1;_secActiveLine.normal.y*=-1;_secActiveLine.dir*=-1;renderSection();draw();}

// ═══ MAIN RENDER — CAD-QUALITY SECTION VIEW ═══
function renderSection(){
  var cvs=document.getElementById('secCanvas');if(!cvs||!_secActiveLine)return;
  var c=cvs.getContext('2d');var W=cvs.width,H=cvs.height;
  var L=window._secLayers||{ducts:true,pipes:true,ctrays:true,walls:true,fc:true,fixtures:true,tags:true,dims:true};
  
  // ─── BACKGROUND ───
  c.fillStyle='#FAFAFA';c.fillRect(0,0,W,H);
  // Subtle border
  c.strokeStyle='#E0E0E0';c.lineWidth=1;c.strokeRect(0,0,W,H);
  
  var data=generateSectionData(_secActiveLine);
  c.save();c.translate(_secPanX,_secPanY);c.scale(_secPanZoom,-_secPanZoom);
  var z=_secPanZoom;
  
  // ─── GRID ───
  _secDrawGrid(c,data,z);
  // ─── SLAB + FLOOR ───
  _secDrawFloor(c,data,z);
  // ─── WALLS ───
  if(L.walls)data.walls.forEach(function(w){_secRenderWall(c,w,z,L.tags);});
  // ─── FALSE CEILING ───
  if(L.fc)data.falseCeilings.forEach(function(fc){_secRenderFC(c,fc,z,L.tags);});
  // ─── DUCTS ───
  if(L.ducts)data.ducts.forEach(function(d){_secRenderDuct(c,d,z,L.tags);});
  // ─── PIPES ───
  if(L.pipes)data.pipes.forEach(function(p){_secRenderPipe(c,p,z,L.tags);});
  // ─── CABLE TRAYS ───
  if(L.ctrays){data.ctrays.forEach(function(ct){_secRenderCTray(c,ct,z,L.tags);});
    data.raceways.forEach(function(rw){_secRenderRaceway(c,rw,z,L.tags);});
    data.trunks.forEach(function(tk){_secRenderTrunk(c,tk,z,L.tags);});}
  // ─── FIXTURES / ITEMS ───
  if(L.fixtures){data.items.forEach(function(it){_secRenderItem(c,it,z,L.tags);});
    data.fixtures.forEach(function(fx){_secRenderFixture(c,fx,z,L.tags);});
    data.valves.forEach(function(v){_secRenderValve(c,v,z,L.tags);});
    data.sockets.forEach(function(sk){_secRenderSocket(c,sk,z);});
    data.dbs.forEach(function(db){_secRenderDB(c,db,z,L.tags);});
    data.lvDevices.forEach(function(lv){_secRenderLV(c,lv,z,L.tags);});
    data.vrfItems.forEach(function(vr){_secRenderVRF(c,vr,z,L.tags);});}
  // ─── DIMENSIONS ───
  if(L.dims)_secDrawDims(c,data,z);
  
  c.restore();
  // ─── TITLE ───
  _secDrawTitle(c,W,H,data);
  // ─── HEADER INFO UPDATE ───
  var hdr=document.querySelector('#sectionPanel .section-hdr h3 span');
  if(hdr)hdr.textContent='Width: '+Math.round(data.lineLenMM)+'mm | Depth: '+_secActiveLine.depth+'mm | Objects: '+(data.ducts.length+data.pipes.length+data.walls.length+data.ctrays.length+data.fixtures.length+data.items.length);
}

// ─── GRID (clean engineering grid) ───
function _secDrawGrid(c,data,z){
  var maxL=data.lineLenMM+200;
  var maxE=(ARCH_FLOOR_HT.floorToFloor||3600)+500;
  var step=500;if(z<0.03)step=2000;else if(z<0.06)step=1000;else if(z>0.4)step=200;
  
  // Major grid
  c.strokeStyle='#E8E8E8';c.lineWidth=0.8/z;
  for(var x=0;x<=maxL;x+=step){c.beginPath();c.moveTo(x,-300);c.lineTo(x,maxE);c.stroke();}
  for(var y=-300;y<=maxE;y+=step){c.beginPath();c.moveTo(-400,y);c.lineTo(maxL+200,y);c.stroke();}
  // Minor grid (if zoomed in enough)
  if(z>0.08){var ms=step/5;c.strokeStyle='#F0F0F0';c.lineWidth=0.4/z;
    for(var x2=0;x2<=maxL;x2+=ms){c.beginPath();c.moveTo(x2,-300);c.lineTo(x2,maxE);c.stroke();}
    for(var y2=-300;y2<=maxE;y2+=ms){c.beginPath();c.moveTo(-400,y2);c.lineTo(maxL+200,y2);c.stroke();}
  }
  // Elevation scale text
  c.save();c.scale(1,-1);
  var fs=Math.max(70,100/z);
  c.font='500 '+fs+'px JetBrains Mono';c.fillStyle='#999';c.textAlign='right';c.textBaseline='middle';
  for(var e=0;e<=maxE;e+=step) c.fillText('+'+e,(-30),(-e));
  // Along-section scale
  c.textAlign='center';c.textBaseline='top';
  for(var s=0;s<=maxL;s+=step) c.fillText(s+'',s,30);
  c.restore();
}

// ─── FLOOR + SLAB ───
function _secDrawFloor(c,data,z){
  var maxL=data.lineLenMM+200;
  var slabT=ARCH_FLOOR_HT.slabThk||150;
  var flrF=ARCH_FLOOR_HT.floorFinish||50;
  var f2f=ARCH_FLOOR_HT.floorToFloor||3600;
  
  // Floor finish
  c.fillStyle='#8D6E63';c.fillRect(-200,-flrF,maxL+400,flrF);
  // FFL line (bold red)
  c.strokeStyle='#D32F2F';c.lineWidth=2.5/z;
  c.beginPath();c.moveTo(-200,0);c.lineTo(maxL+200,0);c.stroke();
  // Slab below
  c.fillStyle='#546E7A';c.fillRect(-200,-(flrF+slabT),maxL+400,slabT);
  // Slab hatch (diagonal lines)
  c.save();c.beginPath();c.rect(-200,-(flrF+slabT),maxL+400,slabT);c.clip();
  c.strokeStyle='rgba(255,255,255,0.15)';c.lineWidth=1/z;
  for(var hx=-200;hx<maxL+500;hx+=50){c.beginPath();c.moveTo(hx,-(flrF));c.lineTo(hx-slabT,-(flrF+slabT));c.stroke();}
  c.restore();
  
  // Upper slab
  c.fillStyle='#546E7A';c.fillRect(-200,f2f,maxL+400,slabT);
  c.strokeStyle='#37474F';c.lineWidth=2/z;
  c.beginPath();c.moveTo(-200,f2f);c.lineTo(maxL+200,f2f);c.stroke();
  c.save();c.beginPath();c.rect(-200,f2f,maxL+400,slabT);c.clip();
  c.strokeStyle='rgba(255,255,255,0.15)';c.lineWidth=1/z;
  for(var hx2=-200;hx2<maxL+500;hx2+=50){c.beginPath();c.moveTo(hx2,f2f);c.lineTo(hx2+slabT,f2f+slabT);c.stroke();}
  c.restore();
  
  // Level labels
  c.save();c.scale(1,-1);var lfs=Math.max(90,130/z);
  c.font='bold '+lfs+'px Outfit';c.fillStyle='#D32F2F';c.textAlign='left';c.textBaseline='bottom';
  c.fillText('FFL ±0.000',(-180),(-8));
  c.fillStyle='#37474F';c.font='bold '+Math.max(80,110/z)+'px Outfit';c.textBaseline='top';
  c.fillText('SLAB +'+(f2f/1000).toFixed(3),(-180),(-(f2f+8)));
  c.restore();
}

// ─── WALL RENDERING (CAD Quality) ───
function _secRenderWall(c,w,z,showTag){
  if(w.type==='cross'){
    var hw=w.width/2;
    // Filled wall body
    c.fillStyle=w.color||'#78909C';c.globalAlpha=0.55;
    c.fillRect(w.t-hw,w.base,w.width,w.height);c.globalAlpha=1;
    // Hatch pattern
    c.save();c.beginPath();c.rect(w.t-hw,w.base,w.width,w.height);c.clip();
    c.strokeStyle='rgba(0,0,0,0.2)';c.lineWidth=0.8/z;
    var hs=40;
    if(w.hatch==='brick'){
      for(var row=0;row<w.height;row+=hs){
        c.beginPath();c.moveTo(w.t-hw,w.base+row);c.lineTo(w.t+hw,w.base+row);c.stroke();
        var off=(Math.floor(row/hs)%2)*hs/2;
        for(var col=off;col<w.width;col+=hs){c.beginPath();c.moveTo(w.t-hw+col,w.base+row);c.lineTo(w.t-hw+col,w.base+row+hs);c.stroke();}
      }
    }else{
      for(var hx=0;hx<w.width+w.height;hx+=hs/2){c.beginPath();c.moveTo(w.t-hw+hx,w.base);c.lineTo(w.t-hw+hx-w.height,w.base+w.height);c.stroke();}
    }
    c.restore();
    // Bold outline
    c.strokeStyle='#333';c.lineWidth=2.5/z;c.strokeRect(w.t-hw,w.base,w.width,w.height);
    // Tag
    if(showTag){c.save();c.scale(1,-1);
      c.font='bold '+Math.max(65,90/z)+'px Outfit';c.fillStyle='#333';c.textAlign='center';c.textBaseline='middle';
      c.fillText(w.tag||'WALL',w.t,-(w.base+w.height/2));
      c.font=Math.max(50,70/z)+'px JetBrains Mono';c.fillStyle='#666';
      c.fillText(w.width+'mm '+(w.mat||''),w.t,-(w.base+w.height/2-Math.max(60,80/z)));
      c.restore();}
  }else{
    // Longitudinal wall — two parallel lines
    c.strokeStyle=w.color||'#607D8B';c.lineWidth=2/z;
    c.beginPath();c.moveTo(w.t1,w.base);c.lineTo(w.t2,w.base);c.stroke();
    c.beginPath();c.moveTo(w.t1,w.base+w.height);c.lineTo(w.t2,w.base+w.height);c.stroke();
    c.fillStyle=w.color||'#607D8B';c.globalAlpha=0.08;
    c.fillRect(w.t1,w.base,w.t2-w.t1,w.height);c.globalAlpha=1;
  }
}

// ─── FALSE CEILING ───
function _secRenderFC(c,fc,z,showTag){
  // Dashed line at FC soffit
  c.strokeStyle='#607D8B';c.lineWidth=2.5/z;c.setLineDash([15/z,8/z]);
  c.beginPath();c.moveTo(fc.t1,fc.height);c.lineTo(fc.t2,fc.height);c.stroke();c.setLineDash([]);
  // FC panel thickness band
  c.fillStyle='rgba(176,190,197,0.25)';c.fillRect(fc.t1,fc.height,fc.t2-fc.t1,fc.thickness);
  c.strokeStyle='#90A4AE';c.lineWidth=1/z;c.strokeRect(fc.t1,fc.height,fc.t2-fc.t1,fc.thickness);
  // Grid lines (if grid-type FC)
  if(fc.grid&&fc.grid>0){var gridMM=fc.grid;c.strokeStyle='rgba(120,144,156,0.3)';c.lineWidth=0.5/z;
    for(var gx=fc.t1;gx<=fc.t2;gx+=gridMM){c.beginPath();c.moveTo(gx,fc.height);c.lineTo(gx,fc.height+fc.thickness);c.stroke();}
  }
  if(showTag){c.save();c.scale(1,-1);
    c.font=Math.max(60,85/z)+'px Outfit';c.fillStyle='#607D8B';c.textAlign='center';c.textBaseline='bottom';
    c.fillText(fc.tag+' FC @+'+(fc.height/1000).toFixed(2)+'m',(fc.t1+fc.t2)/2,-(fc.height+10));c.restore();}
}

// ─── DUCT — Crystal clear CAD rendering ───
function _secRenderDuct(c,d,z,showTag){
  var col=d.color||'#2196F3';
  if(d.type==='cross'){
    if(d.shape==='Round'){
      var r=d.dia/2;
      // Outer wall
      c.beginPath();c.arc(d.t,d.elev,r,0,Math.PI*2);
      c.strokeStyle=col;c.lineWidth=3/z;c.stroke();
      // Inner wall
      c.beginPath();c.arc(d.t,d.elev,r-10,0,Math.PI*2);
      c.strokeStyle=col;c.lineWidth=1.2/z;c.stroke();
      // Light fill
      c.beginPath();c.arc(d.t,d.elev,r,0,Math.PI*2);
      c.fillStyle=col;c.globalAlpha=0.12;c.fill();c.globalAlpha=1;
      // Insulation
      if(d.insulation&&d.insulation!=='None'){c.beginPath();c.arc(d.t,d.elev,r+20,0,Math.PI*2);
        c.strokeStyle='#FFCA28';c.lineWidth=6/z;c.globalAlpha=0.3;c.stroke();c.globalAlpha=1;}
      // Center cross-hair
      c.strokeStyle=col;c.lineWidth=0.6/z;c.setLineDash([4/z,4/z]);
      c.beginPath();c.moveTo(d.t-r*0.6,d.elev);c.lineTo(d.t+r*0.6,d.elev);c.stroke();
      c.beginPath();c.moveTo(d.t,d.elev-r*0.6);c.lineTo(d.t,d.elev+r*0.6);c.stroke();c.setLineDash([]);
    }else if(d.shape==='Oval'){
      var ow=d.w,oh=d.h,ohr=oh/2;
      // Stadium path (flat oval cross-section)
      function _ovalPath(cx2,cy2,w2,h2){
        var r=h2/2,fl=w2/2-r;
        c.beginPath();c.moveTo(cx2-fl,cy2-r);c.lineTo(cx2+fl,cy2-r);
        c.arc(cx2+fl,cy2,r,-Math.PI/2,Math.PI/2);
        c.lineTo(cx2-fl,cy2+r);c.arc(cx2-fl,cy2,r,Math.PI/2,-Math.PI/2);c.closePath();
      }
      _ovalPath(d.t,d.elev,ow,oh);
      c.strokeStyle=col;c.lineWidth=3/z;c.stroke();
      _ovalPath(d.t,d.elev,ow-20,oh-20);
      c.strokeStyle=col;c.lineWidth=1.2/z;c.stroke();
      _ovalPath(d.t,d.elev,ow,oh);
      c.fillStyle=col;c.globalAlpha=0.1;c.fill();c.globalAlpha=1;
      if(d.insulation&&d.insulation!=='None'){_ovalPath(d.t,d.elev,ow+30,oh+30);
        c.strokeStyle='#FFCA28';c.lineWidth=6/z;c.globalAlpha=0.3;c.stroke();c.globalAlpha=1;}
      c.strokeStyle=col;c.lineWidth=0.6/z;c.setLineDash([4/z,4/z]);
      c.beginPath();c.moveTo(d.t-ow*0.3,d.elev);c.lineTo(d.t+ow*0.3,d.elev);c.stroke();
      c.beginPath();c.moveTo(d.t,d.elev-ohr*0.5);c.lineTo(d.t,d.elev+ohr*0.5);c.stroke();c.setLineDash([]);
    }else{
      var hw=d.w/2,hh=d.h/2;
      // Outer rectangle (bold)
      c.strokeStyle=col;c.lineWidth=3/z;c.strokeRect(d.t-hw,d.elev-hh,d.w,d.h);
      // Inner rectangle
      c.strokeStyle=col;c.lineWidth=1.2/z;c.strokeRect(d.t-hw+10,d.elev-hh+10,d.w-20,d.h-20);
      // Light fill
      c.fillStyle=col;c.globalAlpha=0.1;c.fillRect(d.t-hw,d.elev-hh,d.w,d.h);c.globalAlpha=1;
      // Insulation
      if(d.insulation&&d.insulation!=='None'){c.strokeStyle='#FFCA28';c.lineWidth=6/z;c.globalAlpha=0.3;
        c.strokeRect(d.t-hw-15,d.elev-hh-15,d.w+30,d.h+30);c.globalAlpha=1;}
      // Center cross-hair
      c.strokeStyle=col;c.lineWidth=0.6/z;c.setLineDash([4/z,4/z]);
      c.beginPath();c.moveTo(d.t-hw*0.5,d.elev);c.lineTo(d.t+hw*0.5,d.elev);c.stroke();
      c.beginPath();c.moveTo(d.t,d.elev-hh*0.5);c.lineTo(d.t,d.elev+hh*0.5);c.stroke();c.setLineDash([]);
    }
    // ─── TAG (always visible in cross-section) ───
    if(showTag){c.save();c.scale(1,-1);
      var szTxt=d.shape==='Round'?('ø'+d.dia):d.shape==='Oval'?('OV '+d.w+'×'+d.h):(d.w+'×'+d.h);
      c.font='bold '+Math.max(55,80/z)+'px JetBrains Mono';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';
      c.fillText(szTxt,d.t,-(d.elev));
      c.font='600 '+Math.max(50,70/z)+'px Outfit';c.fillStyle='#333';
      var topY=d.shape==='Round'?d.elev+d.dia/2+40:d.elev+(d.h||d.height||200)/2+40;
      c.fillText(d.tag,d.t,-(topY));
      if(d.cfm){c.font=Math.max(40,60/z)+'px JetBrains Mono';c.fillStyle='#666';
        c.fillText(d.cfm+' CFM',d.t,-(topY+Math.max(50,70/z)));}
      c.restore();}
  }else{
    // Longitudinal — solid rectangle
    var hh2=d.shape==='Round'?d.dia/2:d.h/2;var height=d.shape==='Round'?d.dia:d.h;
    c.fillStyle=col;c.globalAlpha=0.08;c.fillRect(d.t1,d.elev-hh2,d.t2-d.t1,height);c.globalAlpha=1;
    c.strokeStyle=col;c.lineWidth=2.5/z;
    c.beginPath();c.moveTo(d.t1,d.elev-hh2);c.lineTo(d.t2,d.elev-hh2);c.stroke();
    c.beginPath();c.moveTo(d.t1,d.elev+hh2);c.lineTo(d.t2,d.elev+hh2);c.stroke();
    // Centerline
    c.strokeStyle=col;c.lineWidth=0.5/z;c.setLineDash([6/z,6/z]);
    c.beginPath();c.moveTo(d.t1,d.elev);c.lineTo(d.t2,d.elev);c.stroke();c.setLineDash([]);
    if(showTag){c.save();c.scale(1,-1);c.font='600 '+Math.max(50,70/z)+'px JetBrains Mono';c.fillStyle=col;c.textAlign='center';c.textBaseline='bottom';
      c.fillText(d.tag+' '+(d.shape==='Round'?'ø'+d.dia:d.shape==='Oval'?'OV '+d.w+'×'+d.h:d.w+'×'+d.h),(d.t1+d.t2)/2,-(d.elev+hh2+15));c.restore();}
  }
}

// ─── PIPE — Clear circle / line ───
function _secRenderPipe(c,p,z,showTag){
  var col=p.color||'#0D47A1';var r=Math.max(p.size/2,10);
  if(p.type==='cross'){
    // Outer circle
    c.beginPath();c.arc(p.t,p.elev,r,0,Math.PI*2);
    c.strokeStyle=col;c.lineWidth=2.5/z;c.stroke();
    // Inner bore
    c.beginPath();c.arc(p.t,p.elev,r*0.7,0,Math.PI*2);
    c.strokeStyle=col;c.lineWidth=1/z;c.stroke();
    // Fill
    c.beginPath();c.arc(p.t,p.elev,r,0,Math.PI*2);
    c.fillStyle=col;c.globalAlpha=0.15;c.fill();c.globalAlpha=1;
    // Center dot
    c.beginPath();c.arc(p.t,p.elev,2/z,0,Math.PI*2);c.fillStyle=col;c.fill();
    if(showTag){c.save();c.scale(1,-1);
      c.font='bold '+Math.max(45,65/z)+'px JetBrains Mono';c.fillStyle=col;c.textAlign='center';c.textBaseline='bottom';
      c.fillText('ø'+p.size,p.t,-(p.elev+r+12));
      c.font='600 '+Math.max(40,60/z)+'px Outfit';c.fillStyle='#333';
      c.fillText(p.tag,p.t,-(p.elev+r+12+Math.max(45,65/z)));
      c.restore();}
  }else{
    c.strokeStyle=col;c.lineWidth=Math.max(r*0.5,2)/z;
    c.beginPath();c.moveTo(p.t1,p.elev);c.lineTo(p.t2,p.elev);c.stroke();
    // Wall lines
    c.strokeStyle=col;c.lineWidth=0.8/z;c.globalAlpha=0.35;
    c.beginPath();c.moveTo(p.t1,p.elev+r);c.lineTo(p.t2,p.elev+r);c.stroke();
    c.beginPath();c.moveTo(p.t1,p.elev-r);c.lineTo(p.t2,p.elev-r);c.stroke();c.globalAlpha=1;
    if(showTag){c.save();c.scale(1,-1);c.font='600 '+Math.max(40,58/z)+'px JetBrains Mono';c.fillStyle=col;c.textAlign='center';c.textBaseline='bottom';
      c.fillText(p.tag+' ø'+p.size,(p.t1+p.t2)/2,-(p.elev+r+10));c.restore();}
  }
}

// ─── CABLE TRAY — U-profile ───
function _secRenderCTray(c,ct,z,showTag){
  var col=ct.color||'#2E7D32';
  if(ct.type==='cross'){var hw=ct.w/2;
    c.strokeStyle=col;c.lineWidth=3/z;
    c.beginPath();c.moveTo(ct.t-hw,ct.elev+ct.h);c.lineTo(ct.t-hw,ct.elev);c.lineTo(ct.t+hw,ct.elev);c.lineTo(ct.t+hw,ct.elev+ct.h);c.stroke();
    c.fillStyle=col;c.globalAlpha=0.08;c.fillRect(ct.t-hw,ct.elev,ct.w,ct.h);c.globalAlpha=1;
    if(showTag){c.save();c.scale(1,-1);c.font='600 '+Math.max(45,65/z)+'px JetBrains Mono';c.fillStyle=col;c.textAlign='center';c.textBaseline='bottom';
      c.fillText((ct.tag||'CT')+' '+ct.w+'×'+ct.h,ct.t,-(ct.elev+ct.h+12));c.restore();}
  }else{c.strokeStyle=col;c.lineWidth=2/z;
    c.beginPath();c.moveTo(ct.t1,ct.elev);c.lineTo(ct.t2,ct.elev);c.stroke();
    c.beginPath();c.moveTo(ct.t1,ct.elev+ct.h);c.lineTo(ct.t2,ct.elev+ct.h);c.stroke();}
}
function _secRenderRaceway(c,rw,z,showTag){var col=rw.color||'#F9A825';
  if(rw.type==='cross'){c.fillStyle=col;c.globalAlpha=0.2;c.fillRect(rw.t-rw.w/2,rw.elev,rw.w,rw.h);c.globalAlpha=1;
    c.strokeStyle=col;c.lineWidth=2/z;c.strokeRect(rw.t-rw.w/2,rw.elev,rw.w,rw.h);}
  else{c.strokeStyle=col;c.lineWidth=2/z;c.beginPath();c.moveTo(rw.t1,rw.elev);c.lineTo(rw.t2,rw.elev);c.stroke();}
}
function _secRenderTrunk(c,tk,z,showTag){var col=tk.color||'#0277BD';
  if(tk.type==='cross'){c.fillStyle=col;c.globalAlpha=0.15;c.fillRect(tk.t-tk.w/2,tk.elev,tk.w,tk.h);c.globalAlpha=1;
    c.strokeStyle=col;c.lineWidth=2/z;c.strokeRect(tk.t-tk.w/2,tk.elev,tk.w,tk.h);}
  else{c.strokeStyle=col;c.lineWidth=1.5/z;c.beginPath();c.moveTo(tk.t1,tk.elev);c.lineTo(tk.t2,tk.elev);c.stroke();}
}

// ─── HVAC ITEMS ───
function _secRenderItem(c,it,z,showTag){
  var sz=Math.max(it.w||200,80);var szH=Math.max(it.h||150,60);var col=it.color||'#2196F3';
  c.strokeStyle=col;c.lineWidth=2/z;c.strokeRect(it.t-sz/2,it.elev-szH/2,sz,szH);
  c.fillStyle=col;c.globalAlpha=0.08;c.fillRect(it.t-sz/2,it.elev-szH/2,sz,szH);c.globalAlpha=1;
  // X inside
  c.beginPath();c.moveTo(it.t-sz/3,it.elev-szH/3);c.lineTo(it.t+sz/3,it.elev+szH/3);c.stroke();
  c.beginPath();c.moveTo(it.t+sz/3,it.elev-szH/3);c.lineTo(it.t-sz/3,it.elev+szH/3);c.stroke();
  if(showTag){c.save();c.scale(1,-1);c.font='600 '+Math.max(40,60/z)+'px Outfit';c.fillStyle=col;c.textAlign='center';c.textBaseline='bottom';
    c.fillText(it.tag||it.label,it.t,-(it.elev+szH/2+10));c.restore();}
}

// ─── SPRINKLER / FIXTURE ───
function _secRenderFixture(c,fx,z,showTag){
  var col=fx.color||'#0D47A1';var sz=30;
  if(fx.isSprinkler){
    // Pendent sprinkler: inverted triangle
    c.beginPath();c.moveTo(fx.t,fx.elev-sz);c.lineTo(fx.t-sz/2,fx.elev);c.lineTo(fx.t+sz/2,fx.elev);c.closePath();
    c.fillStyle=col;c.globalAlpha=0.3;c.fill();c.globalAlpha=1;c.strokeStyle=col;c.lineWidth=2/z;c.stroke();
    // Drop arm line up to pipe level
    c.strokeStyle=col;c.lineWidth=1.5/z;c.beginPath();c.moveTo(fx.t,fx.elev);c.lineTo(fx.t,fx.elev+150);c.stroke();
    // Deflector arc
    c.beginPath();c.arc(fx.t,fx.elev-sz-5,sz*0.4,0,Math.PI);c.strokeStyle=col;c.lineWidth=2/z;c.stroke();
  }else{
    // General fixture — diamond
    c.beginPath();c.moveTo(fx.t,fx.elev+sz/2);c.lineTo(fx.t-sz/2,fx.elev);c.lineTo(fx.t,fx.elev-sz/2);c.lineTo(fx.t+sz/2,fx.elev);c.closePath();
    c.fillStyle=col;c.globalAlpha=0.2;c.fill();c.globalAlpha=1;c.strokeStyle=col;c.lineWidth=2/z;c.stroke();
  }
  if(showTag){c.save();c.scale(1,-1);c.font='600 '+Math.max(38,55/z)+'px Outfit';c.fillStyle=col;c.textAlign='center';c.textBaseline='top';
    c.fillText(fx.tag,fx.t,-(fx.elev-sz-15));c.restore();}
}

// ─── VALVE ───
function _secRenderValve(c,v,z,showTag){
  var col=v.color||'#1B5E20';var sz=22;
  // Butterfly/gate symbol — two triangles
  c.beginPath();c.moveTo(v.t-sz,v.elev);c.lineTo(v.t,v.elev-sz);c.lineTo(v.t,v.elev+sz);c.closePath();c.fillStyle=col;c.globalAlpha=0.3;c.fill();c.globalAlpha=1;c.strokeStyle=col;c.lineWidth=2/z;c.stroke();
  c.beginPath();c.moveTo(v.t+sz,v.elev);c.lineTo(v.t,v.elev-sz);c.lineTo(v.t,v.elev+sz);c.closePath();c.fillStyle=col;c.globalAlpha=0.3;c.fill();c.globalAlpha=1;c.stroke();
  if(showTag){c.save();c.scale(1,-1);c.font='500 '+Math.max(35,50/z)+'px Outfit';c.fillStyle=col;c.textAlign='center';c.textBaseline='bottom';
    c.fillText(v.tag,v.t,-(v.elev+sz+8));c.restore();}
}

// ─── SOCKETS ───
function _secRenderSocket(c,sk,z){var sz=18;c.fillStyle='#FF6F00';c.globalAlpha=0.4;c.fillRect(sk.t-sz/2,sk.elev-sz/2,sz,sz);c.globalAlpha=1;c.strokeStyle='#FF6F00';c.lineWidth=1.5/z;c.strokeRect(sk.t-sz/2,sk.elev-sz/2,sz,sz);}

// ─── DB PANELS ───
function _secRenderDB(c,db,z,showTag){var w=60,h=80;c.strokeStyle='#1A237E';c.lineWidth=2.5/z;c.strokeRect(db.t-w/2,db.elev-h/2,w,h);
  c.fillStyle='#1A237E';c.globalAlpha=0.1;c.fillRect(db.t-w/2,db.elev-h/2,w,h);c.globalAlpha=1;
  if(showTag){c.save();c.scale(1,-1);c.font='bold '+Math.max(40,60/z)+'px Outfit';c.fillStyle='#1A237E';c.textAlign='center';c.textBaseline='bottom';
    c.fillText(db.tag,db.t,-(db.elev+h/2+8));c.restore();}
}

// ─── LV DEVICES ───
function _secRenderLV(c,lv,z,showTag){var r=15;
  c.beginPath();c.arc(lv.t,lv.elev,r,0,Math.PI*2);c.strokeStyle='#1A237E';c.lineWidth=1.5/z;c.stroke();
  c.fillStyle='#1A237E';c.globalAlpha=0.15;c.fill();c.globalAlpha=1;
  if(showTag){c.save();c.scale(1,-1);c.font='500 '+Math.max(35,48/z)+'px Outfit';c.fillStyle='#1A237E';c.textAlign='center';c.textBaseline='bottom';
    c.fillText(lv.tag,lv.t,-(lv.elev+r+6));c.restore();}
}

// ─── VRF ───
function _secRenderVRF(c,vr,z,showTag){var w=55,h=35;
  c.strokeStyle='#AD1457';c.lineWidth=2/z;c.strokeRect(vr.t-w/2,vr.elev-h/2,w,h);
  c.fillStyle='#AD1457';c.globalAlpha=0.12;c.fillRect(vr.t-w/2,vr.elev-h/2,w,h);c.globalAlpha=1;
  // Fan symbol
  c.beginPath();c.arc(vr.t,vr.elev,h/3,0,Math.PI*2);c.strokeStyle='#AD1457';c.lineWidth=1/z;c.stroke();
  if(showTag){c.save();c.scale(1,-1);c.font='500 '+Math.max(38,55/z)+'px Outfit';c.fillStyle='#AD1457';c.textAlign='center';c.textBaseline='bottom';
    c.fillText(vr.tag,vr.t,-(vr.elev+h/2+8));c.restore();}
}

// ─── DIMENSIONS ───
function _secDrawDims(c,data,z){
  // Collect all cross-section objects for elevation dimensions
  var dimItems=[];
  data.ducts.filter(function(d){return d.type==='cross';}).forEach(function(d,i){
    var btm=d.elev-(d.shape==='Round'?d.dia/2:d.h/2);var top=d.elev+(d.shape==='Round'?d.dia/2:d.h/2);
    dimItems.push({t:d.t,center:d.elev,btm:btm,top:top,label:'EL +'+d.elev});
  });
  data.pipes.filter(function(p){return p.type==='cross';}).forEach(function(p){
    dimItems.push({t:p.t,center:p.elev,btm:p.elev-p.size/2,top:p.elev+p.size/2,label:'EL +'+p.elev});
  });
  data.ctrays.filter(function(ct){return ct.type==='cross';}).forEach(function(ct){
    dimItems.push({t:ct.t,center:ct.elev+ct.h/2,btm:ct.elev,top:ct.elev+ct.h,label:'EL +'+ct.elev});
  });
  
  // Sort by position
  dimItems.sort(function(a,b){return a.t-b.t;});
  
  dimItems.forEach(function(di){
    var x=di.t+80;
    c.strokeStyle='#999';c.lineWidth=0.6/z;
    // Vertical dimension line from FFL to center
    c.setLineDash([3/z,3/z]);c.beginPath();c.moveTo(x,0);c.lineTo(x,di.center);c.stroke();c.setLineDash([]);
    // Ticks
    c.beginPath();c.moveTo(x-10,0);c.lineTo(x+10,0);c.stroke();
    c.beginPath();c.moveTo(x-10,di.center);c.lineTo(x+10,di.center);c.stroke();
    // Value
    c.save();c.scale(1,-1);c.font=Math.max(38,55/z)+'px JetBrains Mono';c.fillStyle='#666';c.textAlign='left';c.textBaseline='middle';
    c.fillText(di.label,x+15,-(di.center/2));c.restore();
  });
}

// ─── TITLE BLOCK ───
function _secDrawTitle(c,W,H,data){
  // Top-right box
  var bw=220,bh=42;
  c.fillStyle='rgba(106,27,154,0.9)';c.fillRect(W-bw-6,6,bw,bh);
  c.strokeStyle='#fff';c.lineWidth=1;c.strokeRect(W-bw-6,6,bw,bh);
  c.fillStyle='#fff';c.font='bold 11px Outfit';c.textAlign='right';
  c.fillText(_secActiveLine?_secActiveLine.tag:'SECTION',W-12,22);
  c.font='10px JetBrains Mono';
  c.fillText('D:'+data.ducts.length+' P:'+data.pipes.length+' W:'+data.walls.length+' CT:'+data.ctrays.length+' FX:'+data.fixtures.length,W-12,36);
  // Bottom-left reference
  c.font='9px Outfit';c.fillStyle='#999';c.textAlign='left';
  c.fillText('Section View — MAARS TECH ENGINEERS',8,H-6);
}

// ═══ EXPORT ═══
function exportSectionPNG(){var cvs=document.getElementById('secCanvas');if(!cvs)return;
  var link=document.createElement('a');link.download=(_secActiveLine?_secActiveLine.tag:'Section')+'_'+new Date().toISOString().slice(0,10)+'.png';link.href=cvs.toDataURL('image/png');link.click();}

function deleteSectionLine(id){_sectionLines=_sectionLines.filter(function(sl){return sl.id!==id;});
  if(_secActiveLine&&_secActiveLine.id===id){_secActiveLine=null;closeSectionPanel();}draw();}
function secFlipDirById(id){var sl=_sectionLines.find(function(s){return s.id===id;});if(!sl)return;
  sl.normal.x*=-1;sl.normal.y*=-1;sl.dir*=-1;draw();
  if(_sectionPanelOpen&&_secActiveLine&&_secActiveLine.id===id)renderSection();}

function handleSectionDoubleClick(worldPt){
  for(var i=0;i<_sectionLines.length;i++){var sl=_sectionLines[i];
    var dx=sl.p2.x-sl.p1.x,dy=sl.p2.y-sl.p1.y;var lsq=dx*dx+dy*dy;if(lsq<1)continue;
    var t=Math.max(0,Math.min(1,((worldPt.x-sl.p1.x)*dx+(worldPt.y-sl.p1.y)*dy)/lsq));
    var px=sl.p1.x+t*dx,py=sl.p1.y+t*dy;
    if(Math.sqrt((worldPt.x-px)**2+(worldPt.y-py)**2)<15/zm){_secActiveLine=sl;openSectionPanel(sl);return true;}
  }
  return false;
}

function handleSectionContext(worldPt){
  for(var i=0;i<_sectionLines.length;i++){var sl=_sectionLines[i];
    var dx=sl.p2.x-sl.p1.x,dy=sl.p2.y-sl.p1.y;var lsq=dx*dx+dy*dy;if(lsq<1)continue;
    var t=Math.max(0,Math.min(1,((worldPt.x-sl.p1.x)*dx+(worldPt.y-sl.p1.y)*dy)/lsq));
    var px=sl.p1.x+t*dx,py=sl.p1.y+t*dy;
    if(Math.sqrt((worldPt.x-px)**2+(worldPt.y-py)**2)<15/zm)return sl;
  }
  return null;
}

console.log('✅ Section Cut Tool V2 loaded — CAD quality + stretchable grips');

// ═══════════════════════════════════════════════════════════════════════════════
// CENTRALIZED SCHEDULE / BOQ / BOM HUB — Better than Revit
// All MEP + Architecture schedules, BOQ, BOM in one unified interface
// Properties panel: Fields, Filter, Sorting/Grouping, Formatting, Appearance
// View modes: Table, Summary, Pivot, Chart
// MAARS TECH ENGINEERS — NBC 2016 / IS Code
// ═══════════════════════════════════════════════════════════════════════════════

var _schHub={open:false,activeCategory:null,activeMode:'schedule',sortCol:null,sortDir:'asc',
  searchText:'',propsOpen:false,propsTab:'fields',savedSchedules:[],scheduleCounter:1};

// ═══ SCHEDULE CATEGORIES DEFINITION ═══
var SCH_CATS={
  // ─── HVAC ───
  duct_schedule:{name:'Duct Schedule',icon:'🌀',group:'HVAC',color:'#1565C0',
    fields:['tag','type','segment','shape','size','cfm','length','velocity','eqDia','perimeter','surfArea','area','gauge','material','insulation','insulPos','insulArea','weight','elev'],
    fieldLabels:['Tag','System','Segment','Shape','Size (mm)','CFM','Length (m)','Velocity (m/s)','Eq.Dia (mm)','Perimeter (mm)','Surf.Area (m²)','Cross-sec (m²)','Gauge','Material','Insulation','Insul.Pos','Insul.Area (m²)','Weight (kg)','Elevation (mm)'],
    getData:function(){return D.map(function(d){var sz=dSzStr(d);
      return{tag:d.tag,type:(d.type||'').toUpperCase(),segment:d.segment||'Main',shape:d.shape,size:sz,cfm:d.cfm||0,length:d.length||0,velocity:d.vel||0,eqDia:d.eqDia||0,perimeter:d.perimeter||0,surfArea:d.surfArea||0,area:d.area||0,gauge:d.gauge||'',material:(matDB[d.material]||{}).n||d.material||'',insulation:(insDB[d.insulation]||{}).n||d.insulation||'None',insulPos:d.insulPos||'',insulArea:d.insA||0,weight:d.weight||0,elev:d.elev||3000,_raw:d};});}
  },
  hvac_equipment:{name:'HVAC Equipment Schedule',icon:'🔧',group:'HVAC',color:'#E65100',
    fields:['tag','label','category','cfm','width','height','connection','info'],
    fieldLabels:['Tag','Equipment','Category','CFM','W (mm)','H (mm)','Connection','Details'],
    getData:function(){return IT.map(function(it){var def=ITEM_DEFS&&ITEM_DEFS[it.tp]?ITEM_DEFS[it.tp]:null;
      return{tag:it.tag,label:it.lb||(def?def.name:it.tp),category:it.cat||'',cfm:it.cfm||0,width:it.w||0,height:it.h||0,connection:it.conn||'',info:it._ashrae||'',_raw:it};});}
  },
  vrf_schedule:{name:'VRF/VRV Equipment',icon:'❄',group:'HVAC',color:'#AD1457',
    fields:['tag','label','type','capacity','elev'],
    fieldLabels:['Tag','Unit','Type','Capacity','Elevation (mm)'],
    getData:function(){if(typeof VRF_ITEMS==='undefined')return[];return VRF_ITEMS.map(function(v){
      return{tag:v.tag||'',label:v.lb||'',type:v.vType||v.tp||'',capacity:v.cap||'',elev:v.elev||2700,_raw:v};});}
  },
  // ─── PLUMBING ───
  pipe_schedule:{name:'Pipe Schedule',icon:'🔧',group:'Plumbing',color:'#00695C',
    fields:['tag','system','size','length','material','slope','elev','connection'],
    fieldLabels:['Tag','System','Size (mm)','Length (m)','Material','Slope','Elevation (mm)','Connections'],
    getData:function(){return PP.map(function(p){var len=Math.sqrt(Math.pow(p.end.x-p.start.x,2)+Math.pow(p.end.y-p.start.y,2));len=Math.round(px2m(len)*1000)/1000;
      return{tag:p.tag,system:(p.sys||'').toUpperCase(),size:p.size||25,length:len,material:p.material||'',slope:p.slope||'',elev:p.elev||3000,connection:'',_raw:p};});}
  },
  plumbing_fixture:{name:'Plumbing Fixture Quantities',icon:'🚿',group:'Plumbing',color:'#4E342E',
    fields:['tag','type','system','elev','coverage','kFactor'],
    fieldLabels:['Tag','Fixture Type','System','Elevation (mm)','Coverage','K-Factor'],
    getData:function(){if(typeof PX==='undefined')return[];return PX.map(function(fx){
      return{tag:fx.tag,type:fx.fxType||'',system:fx.sys||'',elev:fx.elev_mm||fx.elev||2700,coverage:fx.coverage||'',kFactor:fx.kFactor||'',_raw:fx};});}
  },
  valve_schedule:{name:'Valve Schedule',icon:'🔩',group:'Plumbing',color:'#1B5E20',
    fields:['tag','type','size','system','elev'],
    fieldLabels:['Tag','Valve Type','Size (mm)','System','Elevation (mm)'],
    getData:function(){if(typeof PV==='undefined')return[];return PV.map(function(v){
      return{tag:v.tag,type:v.vType||'',size:v.size||25,system:v._sys||'',elev:v._elev||v.elev||3000,_raw:v};});}
  },
  pipe_fitting:{name:'Pipe Fitting Quantities',icon:'⚙',group:'Plumbing',color:'#795548',
    fields:['tag','type','size','system'],
    fieldLabels:['Tag','Fitting Type','Size (mm)','System'],
    getData:function(){if(typeof PF==='undefined')return[];return PF.map(function(f){
      return{tag:f.tag||'',type:f.tp||'',size:f.size||25,system:f.sys||'',_raw:f};});}
  },
  // ─── ELECTRICAL ───
  socket_schedule:{name:'Electrical Socket/Point Schedule',icon:'⚡',group:'Electrical',color:'#1A237E',
    fields:['tag','type','watts','circuit','mountHt','elev','phase'],
    fieldLabels:['Tag','Socket Type','Watts','Circuit','Mount Ht (mm)','Elevation','Phase'],
    getData:function(){if(typeof EL_SOCKETS==='undefined')return[];return EL_SOCKETS.map(function(s){
      return{tag:s.tag,type:s.skType||'',watts:s.watts||0,circuit:s.circuit||'',mountHt:s.mountHt||300,elev:s.elev||300,phase:s.phase||'R',_raw:s};});}
  },
  db_schedule:{name:'DB Panel Schedule',icon:'📋',group:'Electrical',color:'#283593',
    fields:['tag','type','rating','poles','mcb','phase','mountHt'],
    fieldLabels:['Tag','DB Type','Rating (A)','Poles','MCB','Phase','Mount Ht (mm)'],
    getData:function(){if(typeof EL_DBS==='undefined')return[];return EL_DBS.map(function(db){
      return{tag:db.tag,type:db.dbType||'',rating:db.rating||63,poles:db.poles||6,mcb:db.mcb||'',phase:db.phase||'1P',mountHt:db.mountHt||1500,_raw:db};});}
  },
  elec_connector:{name:'Electrical Fixture Connector Table',icon:'🔌',group:'Electrical',color:'#4A148C',
    fields:['sr','tag','type','category','loadKW','kva','pf','phase','balanced','pfState','voltage','current','connType','circuit','db'],
    fieldLabels:['Sr','Tag','Type','Category','Load (kW)','kVA','PF','Phase (1P/3P)','Balanced/Unbalanced','Lagging/Leading','Voltage (V)','Current (A)','Connection','Circuit','DB'],
    getData:function(){if(typeof EL_SOCKETS==='undefined')return[];var sr=0;return EL_SOCKETS.map(function(s){
      sr++;var info=SOCKET_DB[s.skType]||LIGHT_DB[s.skType]||{};
      var cn=info.conn||{};var w=s.watts||info.defaultLoad||info.watts||0;
      var pf=cn.pf||s._pf||0.85;var v=cn.voltage||s._voltage||info.voltage||230;
      var poles=cn.poles||s._poles||1;var phStr=poles>=3?'3P':'1P';
      var kw=parseFloat((w/1000).toFixed(3));var kva=pf>0?parseFloat((kw/pf).toFixed(3)):kw;
      var cur=phStr==='3P'?(kva*1000/(v*1.732)):(kva*1000/v);cur=parseFloat(cur.toFixed(2));
      var lc=cn.loadClass||s._loadType||'Power';
      var sysT=cn.sysType||'unbalanced';
      var pfState=(lc==='Motor'||lc==='HVAC'||lc==='Compressor')?'Lagging':(lc==='LED'||lc==='Lighting'||lc==='Capacitive')?'Leading':'Lagging';
      var cktTag=s._circuit||'';var dbTag=s._dbTag||'';
      var connStr=info.pins||(phStr==='3P'?'3P+N+E':'L+N+E');
      return{sr:sr,tag:s.tag||'',type:info.desc||info.name||s.skType||'',category:info.cat||lc,loadKW:kw,kva:kva,pf:pf,
        phase:phStr,balanced:sysT==='balanced'?'Balanced':'Unbalanced',pfState:pfState,
        voltage:v,current:cur,connType:connStr,circuit:cktTag,db:dbTag,_raw:s};});}
  },
  cable_tray:{name:'Cable Tray Schedule',icon:'📦',group:'Electrical',color:'#2E7D32',
    fields:['tag','width','height','length','service','elev','material'],
    fieldLabels:['Tag','Width (mm)','Height (mm)','Length (m)','Service','Elevation (mm)','Material'],
    getData:function(){if(typeof EL_CTRAYS==='undefined')return[];return EL_CTRAYS.map(function(ct){var len=Math.sqrt(Math.pow(ct.end.x-ct.start.x,2)+Math.pow(ct.end.y-ct.start.y,2));len=Math.round(px2m(len)*1000)/1000;
      return{tag:ct.tag,width:ct.width||200,height:ct.height||50,length:len,service:ct.service||'',elev:ct.elev||3000,material:ct.material||'GI',_raw:ct};});}
  },
  raceway_schedule:{name:'Raceway Schedule',icon:'═',group:'Electrical',color:'#F9A825',
    fields:['tag','width','height','length','elev'],
    fieldLabels:['Tag','Width (mm)','Height (mm)','Length (m)','Elevation (mm)'],
    getData:function(){if(typeof EL_RACEWAYS==='undefined')return[];return EL_RACEWAYS.map(function(rw){var len=Math.sqrt(Math.pow(rw.end.x-rw.start.x,2)+Math.pow(rw.end.y-rw.start.y,2));len=Math.round(px2m(len)*1000)/1000;
      return{tag:rw.tag,width:rw.width||50,height:rw.height||25,length:len,elev:rw.elev||3000,_raw:rw};});}
  },
  trunk_schedule:{name:'Ceiling Trunking Schedule',icon:'🔲',group:'Electrical',color:'#0277BD',
    fields:['tag','width','height','length','elev'],
    fieldLabels:['Tag','Width (mm)','Height (mm)','Length (m)','Elevation (mm)'],
    getData:function(){if(typeof EL_CEILTRUNKS==='undefined')return[];return EL_CEILTRUNKS.map(function(tk){var len=Math.sqrt(Math.pow(tk.end.x-tk.start.x,2)+Math.pow(tk.end.y-tk.start.y,2));len=Math.round(px2m(len)*1000)/1000;
      return{tag:tk.tag,width:tk.width||100,height:tk.height||40,length:len,elev:tk.elev||3000,_raw:tk};});}
  },
  elec_fixture:{name:'Electrical Fixture Quantities',icon:'💡',group:'Electrical',color:'#FF6F00',
    fields:['tag','type','watts','circuit','mountHt'],
    fieldLabels:['Tag','Fixture Type','Watts','Circuit','Mount Ht (mm)'],
    getData:function(){if(typeof EL_SOCKETS==='undefined')return[];return EL_SOCKETS.filter(function(s){return s.skType&&(s.skType.indexOf('Light')>=0||s.skType.indexOf('Fan')>=0);}).map(function(s){
      return{tag:s.tag,type:s.skType||'',watts:s.watts||0,circuit:s.circuit||'',mountHt:s.mountHt||2700,_raw:s};});}
  },
  // ─── LOW VOLTAGE ───
  lv_device:{name:'LV Device Schedule',icon:'🔒',group:'Low Voltage',color:'#455A64',
    fields:['tag','system','type','mountHt','elev','zone'],
    fieldLabels:['Tag','System','Device Type','Mount Ht (mm)','Elevation','Zone'],
    getData:function(){if(typeof LV_DEVICES==='undefined')return[];return LV_DEVICES.map(function(lv){
      return{tag:lv.tag,system:lv.sys||'',type:lv.dvType||lv.tp||'',mountHt:lv.mountHt||2400,elev:lv.elev||2400,zone:lv.zone||'',_raw:lv};});}
  },
  lv_loop_schedule:{name:'LV Loop Schedule',icon:'\uD83D\uDD17',group:'Low Voltage',color:'#D50000',
    fields:['loopTag','cat','wiringClass','devices','panel','cable','addresses'],
    fieldLabels:['Loop Tag','System','Class','Device Count','Panel','Cable Spec','Address Range'],
    getData:function(){if(typeof LV_LOOPS==='undefined')return[];return LV_LOOPS.map(function(l){
      var panel=l.panelId?(typeof LV_DEVICES!=='undefined'?LV_DEVICES:[]).find(function(d){return d.id===l.panelId;}):null;
      var cblInf=typeof LV_CABLE_DB!=='undefined'&&l.cableSpec?LV_CABLE_DB[l.cableSpec]:null;
      var cableSpec=cblInf?cblInf.name:(l.cat==='FAS'?'1.5mm\u00B2 FRLS (EN 54-14)':l.cat==='PA'?'1.5mm\u00B2 LSZH':l.cat==='CCTV'?'Cat6A UTP / RG6':'1.5mm\u00B2 LSZH');
      return{loopTag:l.tag,cat:l.cat,wiringClass:'Class '+(l.wiringClass||'B'),devices:l.devices?l.devices.length:0,panel:panel?panel.tag:'None',cable:cableSpec,addresses:l.devices?'A1\u2013A'+l.devices.length:'',_raw:l};});}
  },
  // ─── ARCHITECTURE ───
  wall_qty:{name:'Wall Quantities',icon:'🧱',group:'Architecture',color:'#607D8B',
    fields:['tag','type','thickness','height','length','area','material','finish'],
    fieldLabels:['Tag','Wall Type','Thickness (mm)','Height (mm)','Length (m)','Area (m²)','Material','Finish'],
    getData:function(){if(typeof ARCH_WALLS==='undefined')return[];return ARCH_WALLS.map(function(w){var len=Math.sqrt(Math.pow(w.p2.x-w.p1.x,2)+Math.pow(w.p2.y-w.p1.y,2));len=Math.round(px2m(len)*1000)/1000;
      var thk=w.props?w.props.thk||230:230;var ht=w.props?w.props.ht||(ARCH_FLOOR_HT.floorToFloor-ARCH_FLOOR_HT.slabThk):3000;
      return{tag:w.tag,type:w.props?w.props.type||'Brick':'Brick',thickness:thk,height:ht,length:len,area:Math.round(len*ht/1000)/1000,material:w.props?w.props.mat||'Brick':'Brick',finish:w.props?w.props.finish||'Plastered':'Plastered',_raw:w};});}
  },
  door_qty:{name:'Door Quantities',icon:'🚪',group:'Architecture',color:'#8D6E63',
    fields:['tag','type','width','height','material','hardware'],
    fieldLabels:['Tag','Door Type','Width (mm)','Height (mm)','Material','Hardware'],
    getData:function(){if(typeof ARCH_DOORS==='undefined')return[];return ARCH_DOORS.map(function(dr){
      return{tag:dr.tag,type:dr.props?dr.props.type||'Single':'Single',width:dr.props?dr.props.w||900:900,height:dr.props?dr.props.h||2100:2100,material:dr.props?dr.props.mat||'Flush':'Flush',hardware:dr.props?dr.props.hardware||'SS':'SS',_raw:dr};});}
  },
  window_qty:{name:'Window Quantities',icon:'🪟',group:'Architecture',color:'#4FC3F7',
    fields:['tag','type','width','height','sillHt','material','glazing'],
    fieldLabels:['Tag','Window Type','Width (mm)','Height (mm)','Sill Ht (mm)','Material','Glazing'],
    getData:function(){if(typeof ARCH_WINDOWS==='undefined')return[];return ARCH_WINDOWS.map(function(wn){
      return{tag:wn.tag,type:wn.props?wn.props.type||'Sliding':'Sliding',width:wn.props?wn.props.w||1200:1200,height:wn.props?wn.props.h||1200:1200,sillHt:wn.props?wn.props.sillHt||900:900,material:wn.props?wn.props.mat||'Aluminium':'Aluminium',glazing:wn.props?wn.props.glazing||'5mm Clear':'5mm Clear',_raw:wn};});}
  },
  ceiling_qty:{name:'Ceiling Quantities by Type',icon:'▣',group:'Architecture',color:'#90A4AE',
    fields:['tag','type','height','area','grid','thickness'],
    fieldLabels:['Tag','Ceiling Type','Height (mm)','Area (m²)','Grid (mm)','Thickness (mm)'],
    getData:function(){if(typeof ARCH_FALSECEILS==='undefined')return[];return ARCH_FALSECEILS.map(function(fc){
      var area=0;if(fc.areaRef&&fc.areaRef.pts&&fc.areaRef.pts.length>=3){var pts=fc.areaRef.pts;for(var i=0,j=pts.length-1;i<pts.length;j=i++){area+=pts[j].x*pts[i].y-pts[i].x*pts[j].y;}area=Math.abs(area/2);area=Math.round(px2m(Math.sqrt(area))*px2m(Math.sqrt(area))*10000)/10000;}
      return{tag:fc.tag,type:fc.props?fc.props.type||'Grid':'Grid',height:fc.props?fc.props.fcHeight||ARCH_FLOOR_HT.clearHeight:ARCH_FLOOR_HT.clearHeight,area:area,grid:fc.props?fc.props.gridW||600:600,thickness:fc.props?fc.props.thk||12:12,_raw:fc};});}
  },
  area_schedule:{name:'Room Area Schedule',icon:'📐',group:'Architecture',color:'#E65100',
    fields:['srno','tag','name','area','perimeter','wallArea','glassArea','partitionArea','netWallArea','type'],
    fieldLabels:['Sr.No','Tag','Room / Area Name','Area (m²)','Perimeter (m)','Wall (m²-w)','Glass (m²-g)','Partition (m²-p)','Net Wall (m²)','Shape'],
    getData:function(){var _n=0;return AREAS.filter(function(a){return a.type==='rect'||a.type==='poly';}).map(function(a){
      _n++;var m2=(a.pts&&a.pts.length>=3)?calcPolyArea(a.pts)/(ppm*ppm):0;
      var perim=(a.pts&&a.pts.length>=2)?px2m(calcPolyPerimeter(a.pts)):0;
      // Sum wall, glass, partition areas that fall inside or on boundary of this room
      var wallM2=0,glassM2=0,partM2=0;
      AREAS.forEach(function(b){
        if(b.type==='wall'||b.type==='glazing'||b.type==='partition'){
          if(_surfaceBelongsToRoom(b,a)){
            var bLen=Math.sqrt((b.pts[1].x-b.pts[0].x)**2+(b.pts[1].y-b.pts[0].y)**2);
            var bm2=px2m(bLen)*(b.height||3);
            if(b.type==='wall')wallM2+=bm2;
            else if(b.type==='glazing')glassM2+=bm2;
            else if(b.type==='partition')partM2+=bm2;
          }
        }
      });
      var netWall=Math.max(0,wallM2-glassM2);
      return{srno:String(_n),tag:a.tag||'',name:a.name||'Unnamed',area:Math.round(m2*100)/100,perimeter:Math.round(perim*100)/100,wallArea:Math.round(wallM2*100)/100,glassArea:Math.round(glassM2*100)/100,partitionArea:Math.round(partM2*100)/100,netWallArea:Math.round(netWall*100)/100,type:a.type==='rect'?'Rectangle':a.pts?a.pts.length+'-sided':'',_raw:a};});}
  },
  room_schedule:{name:'Room/Zone Schedule',icon:'🏠',group:'Architecture',color:'#BF360C',
    fields:['tag','name','area','perimeter','wallArea','glassArea','partitionArea','netWallArea','type'],
    fieldLabels:['Tag','Zone Name','Area (m²)','Perimeter (m)','Wall (m²-w)','Glass (m²-g)','Partition (m²-p)','Net Wall (m²)','Type'],
    getData:function(){return ZONES.map(function(z){
      var area=(z.pts&&z.pts.length>=3)?calcPolyArea(z.pts)/(ppm*ppm):0;
      var perim=(z.pts&&z.pts.length>=2)?px2m(calcPolyPerimeter(z.pts)):0;
      // Sum wall, glass, partition areas that belong to this zone
      var wallM2=0,glassM2=0,partM2=0;
      AREAS.forEach(function(b){
        if((b.type==='wall'||b.type==='glazing'||b.type==='partition')&&z.pts&&z.pts.length>=3){
          if(_surfaceBelongsToRoom(b,z)){
            var bLen=Math.sqrt((b.pts[1].x-b.pts[0].x)**2+(b.pts[1].y-b.pts[0].y)**2);
            var bm2=px2m(bLen)*(b.height||3);
            if(b.type==='wall')wallM2+=bm2;
            else if(b.type==='glazing')glassM2+=bm2;
            else if(b.type==='partition')partM2+=bm2;
          }
        }
      });
      var netWall=Math.max(0,wallM2-glassM2);
      return{tag:z.tag||z.label||'',name:z.name||z.label||'',area:Math.round(area*100)/100,perimeter:Math.round(perim*100)/100,wallArea:Math.round(wallM2*100)/100,glassArea:Math.round(glassM2*100)/100,partitionArea:Math.round(partM2*100)/100,netWallArea:Math.round(netWall*100)/100,type:z.type||'',_raw:z};});}
  },
  // ─── DETAILED DOOR SCHEDULE ───
  door_schedule_detail:{name:'Door Schedule (Detailed)',icon:'🚪',group:'Architecture',color:'#6D4C41',
    fields:['tag','doorType','category','width','height','leaves','material','fireRating','smokeRated','swingAngle','wallRef','wallType','sillHeight','clearOpening','hardware','finish','glazing','closer','lockType','kickPlate','threshold','code','remarks'],
    fieldLabels:['Tag','Door Type','Category','Width (mm)','Height (mm)','Leaves','Material','Fire Rating','Smoke Rated','Swing (°)','Wall','Wall Type','Sill Ht','Clear Opening (mm)','Hardware','Finish','Glazing','Closer','Lock Type','Kick Plate','Threshold','IS Code','Remarks'],
    getData:function(){if(typeof ARCH_DOORS==='undefined')return[];return ARCH_DOORS.map(function(dr){
      var p=dr.props||{};
      var wRef='';var wallType='';
      if(dr.wallId){var w2=ARCH_WALLS.find(function(w){return w.id===dr.wallId;});if(w2){wRef=w2.tag||'';wallType=w2.props?w2.props.type||'wall':'wall';}}
      var clearW=p.w?(p.w-(p.leaves>1?100:50)):0;
      var isFireDoor=!!(p.fire&&p.fire!=='0 Hr'&&p.fire!=='0');
      var hw=p.hardware||{};
      var hwDB=typeof DOOR_HW_DB!=='undefined'?DOOR_HW_DB:{locks:{},handles:{},closers:{},hinges:{},extras:{}};
      var lockObj=hw.lock&&hwDB.locks[hw.lock]?hwDB.locks[hw.lock]:{name:isFireDoor?'Panic Bar (IS 5765)':'Mortise Lock'};
      var handleObj=hw.handle&&hwDB.handles[hw.handle]?hwDB.handles[hw.handle]:{name:'SS Lever Handle'};
      var closerObj=hw.closer&&hwDB.closers[hw.closer]?hwDB.closers[hw.closer]:{name:isFireDoor?'Hydraulic Door Closer (EN 1154)':'Self-closing / Manual'};
      var hingeObj=hw.hinge&&hwDB.hinges[hw.hinge]?hwDB.hinges[hw.hinge]:{name:isFireDoor?'Fire-Rated Hinge':'Ball Bearing Hinge'};
      var hardware=handleObj.name+' + '+hingeObj.name;
      var closer=closerObj.name;
      var lockType=lockObj.name;
      var kickPlate='None';var threshold='Aluminium / None';
      if(hw.extras&&hw.extras.length){
        hw.extras.forEach(function(ek){
          if(ek.indexOf('KICK')>=0)kickPlate=(hwDB.extras[ek]||{}).name||ek;
          if(ek.indexOf('THRESHOLD')>=0)threshold=(hwDB.extras[ek]||{}).name||ek;
        });
      }else if(isFireDoor){kickPlate='SS 300mm';threshold='Fire-rated Intumescent';}
      var finish=p.mat&&p.mat.indexOf('Steel')>=0?'Powder Coated':'Polished / Painted';
      var glazing=p.cat==='Glass'?'12mm Toughened (IS 2553)':isFireDoor?'Fire-rated Glass / None':'Optional Vision Panel';
      return{tag:dr.tag,doorType:p.name||'',category:p.cat||'',width:p.w||900,height:p.h||2100,leaves:p.leaves||1,material:p.mat||'',
        fireRating:p.fire||'0 Hr',smokeRated:p.smoke?'Yes':'No',swingAngle:p.swing||90,wallRef:wRef,wallType:wallType,
        sillHeight:0,clearOpening:clearW,hardware:hardware,finish:finish,glazing:glazing,closer:closer,
        lockType:lockType,kickPlate:kickPlate,threshold:threshold,code:p.code||'',remarks:isFireDoor?'Certified to IS 3614':'Standard door',_raw:dr};});}
  },
  // ─── PARTITION QUANTITIES ───
  partition_qty:{name:'Partition Quantities',icon:'┃',group:'Architecture',color:'#795548',
    fields:['tag','partType','category','thickness','height','length','area','material','uValue','fireRating','sri','acousticRating','surfaceFinish','coreType','framingType','weight','code','costPerSqm'],
    fieldLabels:['Tag','Partition Type','Category','Thickness (mm)','Height (mm)','Length (m)','Area (m²)','Material','U-Value (W/m²K)','Fire Rating','SRI (dB)','Acoustic Class','Surface Finish','Core Type','Framing','Weight (kg/m²)','IS Code','Rate (₹/m²)'],
    getData:function(){if(typeof ARCH_WALLS==='undefined')return[];
      return ARCH_WALLS.filter(function(w){return w.props&&w.props.type==='partition';}).map(function(w){
      var p=w.props||{};
      var len=Math.sqrt(Math.pow(w.p2.x-w.p1.x,2)+Math.pow(w.p2.y-w.p1.y,2));len=Math.round(px2m(len)*1000)/1000;
      var ht=p.height||p.ht||ARCH_FLOOR_HT.clearHeight;var area=Math.round(len*ht/1000*100)/100;
      var thk=p.thk||100;
      // Derive partition properties based on material
      var mat=p.mat||'';var core='',framing='',wt=0,acoustic='';
      if(mat.indexOf('Gypsum')>=0||mat.indexOf('GP')>=0||mat.indexOf('Plasterboard')>=0){core='Gypsum Board';framing='GI Stud';wt=thk<=100?25:thk<=150?35:45;acoustic=thk<=100?'D-35':'D-45';}
      else if(mat.indexOf('Glass')>=0||mat.indexOf('DGU')>=0){core='Glass Panel';framing='Aluminium';wt=thk<=12?30:40;acoustic='D-30';}
      else if(mat.indexOf('AAC')>=0||mat.indexOf('Aerated')>=0){core='AAC Block';framing='Mortar Bond';wt=thk<=100?50:thk<=150?75:100;acoustic=thk<=100?'D-35':'D-40';}
      else if(mat.indexOf('Fly')>=0||mat.indexOf('fly')>=0){core='Fly Ash Brick';framing='Mortar Bond';wt=thk<=100?100:thk<=150?150:200;acoustic='D-40';}
      else if(mat.indexOf('Brick')>=0){core='Clay Brick';framing='Mortar Bond';wt=thk<=100?120:thk<=150?180:240;acoustic='D-42';}
      else{core=mat;framing='Standard';wt=thk*1.0;acoustic='D-35';}
      var surfFinish=mat.indexOf('Glass')>=0?'Factory Polished':'Plastered + Paint';
      var costPerSqm=mat.indexOf('Glass')>=0?3500:mat.indexOf('Gypsum')>=0?850:mat.indexOf('AAC')>=0?550:650;
      return{tag:w.tag,partType:p.name||mat,category:p.cat||'Partition',thickness:thk,height:ht,length:len,area:area,
        material:mat,uValue:p.uVal||'',fireRating:p.fire||'',sri:p.sri||'',acousticRating:acoustic,
        surfaceFinish:surfFinish,coreType:core,framingType:framing,weight:wt,code:p.code||'',costPerSqm:costPerSqm,_raw:w};});}
  },
  // ─── PAINTING QUANTITIES ───
  painting_qty:{name:'Painting Quantities',icon:'🎨',group:'Architecture',color:'#7B1FA2',
    fields:['tag','paintType','category','surface','coats','coveragePerLitre','area','paintRequired','primerRequired','puttyCost','totalCoats','dryingTime','method','brand','shade','code','ratePerSqm','amount'],
    fieldLabels:['Tag','Paint Type','Category','Surface','Coats','Coverage (m²/L)','Area (m²)','Paint Req (L)','Primer Req (L)','Putty (kg)','Total Coats','Drying (hrs)','Method','Brand','Shade','IS Code','Rate (₹/m²)','Amount (₹)'],
    getData:function(){if(typeof ARCH_PAINT_AREAS==='undefined'||!ARCH_PAINT_AREAS.length)return[];
      return ARCH_PAINT_AREAS.map(function(pa){
      var p=pa.props||{};
      var areaSqM=0;var aRef=pa.areaRef;
      if(aRef&&aRef.pts){for(var i=0,j=aRef.pts.length-1;i<aRef.pts.length;j=i++){areaSqM+=(aRef.pts[j].x*aRef.pts[i].y-aRef.pts[i].x*aRef.pts[j].y);}areaSqM=Math.abs(areaSqM/2)/(ppm*ppm);}
      var coats=p.coats||2;var coverage=p.coverage||12;
      var paintReq=Math.round((areaSqM*coats/coverage)*100)/100;
      var primerReq=Math.round((areaSqM*1/14)*100)/100; // 1 coat primer at 14 m²/L
      var puttyReq=Math.round(areaSqM*0.8*100)/100; // ~0.8 kg/m²
      var cat=p.cat||'Emulsion';
      var drying=cat==='Emulsion'?4:cat==='Enamel'?8:cat==='Epoxy'?12:cat==='Texture'?24:4;
      var method=cat==='Texture'?'Roller/Trowel':cat==='Epoxy'?'Airless Spray/Roller':'Brush/Roller';
      var rate=cat==='Emulsion'?45:cat==='Enamel'?65:cat==='Epoxy'?120:cat==='Texture'?85:cat==='Putty'?35:cat==='Primer'?25:50;
      var amount=Math.round(areaSqM*rate);
      var surface=p.surface||'Wall';
      var totalCoats=coats+(cat==='Putty'?0:1); // +1 for primer
      return{tag:pa.tag,paintType:p.name||'',category:cat,surface:surface,coats:coats,coveragePerLitre:coverage,area:Math.round(areaSqM*100)/100,
        paintRequired:paintReq,primerRequired:primerReq,puttyCost:puttyReq,totalCoats:totalCoats,
        dryingTime:drying,method:method,brand:'As Spec',shade:'As Spec',code:p.code||'IS 5411',
        ratePerSqm:rate,amount:amount,_raw:pa};});}
  },
  // ─── WALL PAINTING SCHEDULE (derived from walls) ───
  wall_painting:{name:'Wall Painting Schedule',icon:'🖌️',group:'Architecture',color:'#9C27B0',
    fields:['tag','surfaceType','length','height','grossArea','doorArea','windowArea','openArea','netAreaA','finishA','netAreaB','finishB','coats','paintReq','primerReq','puttyReq','surfacePrep','ratePerSqm','amount'],
    fieldLabels:['Tag','Wall/Surface','Length (m)','Height (mm)','Gross Area (m²)','Door Ded. (m²)','Win Ded. (m²)','Opening Ded. (m²)','Net Area A (m²)','Side A Finish','Net Area B (m²)','Side B Finish','Coats','Paint Req (L)','Primer (L)','Putty (kg)','Surface Prep','Rate (₹/m²)','Amount (₹)'],
    getData:function(){if(typeof ARCH_WALLS==='undefined')return[];
      var rows=ARCH_WALLS.map(function(w){
      var p=w.props||{};
      var g=(typeof _archWallGross==='function')?_archWallGross(w):{len:0,ht:0,grossArea:0};
      var d=(typeof _archCalcDeductions==='function')?_archCalcDeductions(w.id):{doorArea:0,windowArea:0,openingArea:0,totalDeduct:0};
      var netOne=Math.max(0,g.grossArea-d.totalDeduct);
      var fA=p.finishSideA||{};var fB=p.finishSideB||{};
      var fDefA=typeof WALL_FINISH_DB!=='undefined'&&fA.key?WALL_FINISH_DB[fA.key]:{};
      var fDefB=typeof WALL_FINISH_DB!=='undefined'&&fB.key?WALL_FINISH_DB[fB.key]:{};
      var finNameA=fA.name||(p.type==='partition'?'Interior Emulsion':'Interior/Ext Emulsion');
      var finNameB=fB.name||(p.type==='partition'?'Interior Emulsion':'Interior/Ext Emulsion');
      if(fA.shade&&fA.shade!=='As Spec')finNameA+=' ('+fA.shade+')';
      if(fB.shade&&fB.shade!=='As Spec')finNameB+=' ('+fB.shade+')';
      var coatsA=fDefA.coats||2;var coatsB=fDefB.coats||2;
      var covA=fDefA.coverage||12;var covB=fDefB.coverage||12;
      var rateA=fA.rate||(p.type==='partition'?40:55);
      var rateB=fB.rate||(p.type==='partition'?40:55);
      var paintReq=Math.round((netOne*coatsA/covA+netOne*coatsB/covB)*100)/100;
      var primerReq=Math.round(netOne*2/14*100)/100;
      var puttyReq=Math.round(netOne*2*0.8*100)/100;
      var isPartition=(p.type==='partition');
      var surfPrep=isPartition?'GP Board: Taping+Skimming':'Brick/Concrete: Hack+Plaster+Putty';
      var avgRate=Math.round((rateA+rateB)/2);
      return{tag:w.tag,surfaceType:(p.name||p.type||'wall')+' '+(p.thk||230)+'mm',length:g.len,height:g.ht,grossArea:g.grossArea,
        doorArea:d.doorArea,windowArea:d.windowArea,openArea:d.openingArea,
        netAreaA:Math.round(netOne*100)/100,finishA:finNameA,netAreaB:Math.round(netOne*100)/100,finishB:finNameB,
        coats:coatsA+'+'+coatsB,paintReq:paintReq,primerReq:primerReq,puttyReq:puttyReq,
        surfacePrep:surfPrep,ratePerSqm:avgRate,amount:Math.round(netOne*rateA+netOne*rateB),_raw:w};});
      if(typeof ARCH_SURFACES!=='undefined')ARCH_SURFACES.forEach(function(sf){
        ['finishFace','finishBack'].forEach(function(face){
          var fin=sf[face];if(!fin||fin.type!=='paint')return;
          var fDef=WALL_FINISH_DB[fin.key]||{};var totA=sf.area*sf.qty;
          var coats=fDef.coats||2;var cov=fDef.coverage||12;
          rows.push({tag:sf.tag,surfaceType:sf.icon+' '+sf.typeName+(sf.room?' ('+sf.room+')':''),
            length:'—',height:'—',grossArea:sf.area,doorArea:0,windowArea:0,openArea:0,
            netAreaA:Math.round(totA*100)/100,finishA:(fin.name||'')+(fin.shade&&fin.shade!=='As Spec'?' ('+fin.shade+')':''),
            netAreaB:0,finishB:'—',coats:coats,paintReq:Math.round(totA*coats/cov*100)/100,
            primerReq:Math.round(totA/14*100)/100,puttyReq:Math.round(totA*0.8*100)/100,
            surfacePrep:sf.typeName+' Surface',ratePerSqm:fin.rate||0,amount:Math.round(totA*(fin.rate||0))});
        });
      });
      return rows;}
  },
  // ─── FLOOR FINISH SCHEDULE ───
  floor_finish_qty:{name:'Floor Finish Schedule',icon:'⬒',group:'Architecture',color:'#6D4C41',
    fields:['tag','floorType','category','thickness','material','area','code'],
    fieldLabels:['Tag','Floor Type','Category','Thickness (mm)','Material','Area (m²)','IS Code'],
    getData:function(){if(typeof ARCH_FLOORS==='undefined')return[];return ARCH_FLOORS.map(function(fl){
      var area=0;if(fl.areaRef&&fl.areaRef.pts&&fl.areaRef.pts.length>=3){var pts=fl.areaRef.pts;for(var i=0,j=pts.length-1;i<pts.length;j=i++){area+=pts[j].x*pts[i].y-pts[i].x*pts[j].y;}area=Math.abs(area/2)/(ppm*ppm);}
      var p=fl.props||{};
      return{tag:fl.tag,floorType:p.name||'',category:p.cat||'',thickness:p.thk||10,material:p.mat||'',area:Math.round(area*100)/100,code:p.code||'',_raw:fl};});}
  },
  // ─── ROOF SCHEDULE ───
  roof_qty:{name:'Roof Schedule',icon:'⛺',group:'Architecture',color:'#455A64',
    fields:['tag','roofType','category','thickness','material','area','slope','code'],
    fieldLabels:['Tag','Roof Type','Category','Thickness (mm)','Material','Area (m²)','Slope (°)','IS Code'],
    getData:function(){if(typeof ARCH_ROOFS==='undefined')return[];return ARCH_ROOFS.map(function(rf){
      var area=0;if(rf.areaRef&&rf.areaRef.pts&&rf.areaRef.pts.length>=3){var pts=rf.areaRef.pts;for(var i=0,j=pts.length-1;i<pts.length;j=i++){area+=pts[j].x*pts[i].y-pts[i].x*pts[j].y;}area=Math.abs(area/2)/(ppm*ppm);}
      var p=rf.props||{};
      return{tag:rf.tag,roofType:p.name||'',category:p.cat||'',thickness:p.thk||150,material:p.mat||'',area:Math.round(area*100)/100,slope:p.slope||0,code:p.code||'',_raw:rf};});}
  },
  // ─── STAIRCASE SCHEDULE ───
  stair_qty:{name:'Staircase Schedule',icon:'🪜',group:'Architecture',color:'#37474F',
    fields:['tag','type','width','riser','tread','flights','landings','material'],
    fieldLabels:['Tag','Stair Type','Width (mm)','Riser (mm)','Tread (mm)','Flights','Landings','Material'],
    getData:function(){if(typeof ARCH_STAIRS==='undefined')return[];return ARCH_STAIRS.map(function(st){
      var p=st.props||{};
      return{tag:st.tag,type:p.name||p.type||'',width:p.w||1200,riser:p.riser||150,tread:p.tread||300,flights:p.flights||1,landings:p.landings||1,material:p.mat||'RCC',_raw:st};});}
  },
  // ─── FLOOR OPENING SCHEDULE ───
  opening_qty:{name:'Floor Openings',icon:'☐',group:'Architecture',color:'#D84315',
    fields:['tag','label','area'],
    fieldLabels:['Tag','Opening Label','Area (m²)'],
    getData:function(){if(typeof ARCH_OPENINGS==='undefined')return[];return ARCH_OPENINGS.map(function(op){
      var area=0;if(op.areaRef&&op.areaRef.pts&&op.areaRef.pts.length>=3){var pts=op.areaRef.pts;for(var i=0,j=pts.length-1;i<pts.length;j=i++){area+=pts[j].x*pts[i].y-pts[i].x*pts[j].y;}area=Math.abs(area/2)/(ppm*ppm);}
      return{tag:op.tag,label:op.props?op.props.label||'Opening':'Opening',area:Math.round(area*100)/100,_raw:op};});}
  },
  // ─── FIRE DROP SCHEDULE ───
  drop_schedule:{name:'Sprinkler Drop Schedule',icon:'⤓',group:'Fire Fighting',color:'#B71C1C',
    fields:['sr','dropTag','dropType','dropKey','length','dn','material','connTop','connBot','pressLoss','sprinklerTag','sprinklerType','pipeTag','pipeSize','dropHeight','braced'],
    fieldLabels:['Sr','Drop Tag','Drop Type','Model','Length (mm)','DN (mm)','Material','Top Conn.','Bottom Conn.','ΔP (bar)','Sprinkler','Sprk. Type','From Pipe','Pipe Ø (mm)','Drop Ht (mm)','Braced'],
    getData:function(){
      var rows=[];var si=1;
      PP.filter(function(p){return p._isFireDrop;}).forEach(function(dp){
        var fdKey=dp._flexidrop||'FD12';
        var fdInfo=FLEXIDROP_DB[fdKey]||{};
        var isFlex=fdKey.startsWith('FD');
        var spkTag=dp._connFixture||'—';
        // Find sprinkler type
        var spkType='—';
        if(spkTag!=='—'&&typeof PX!=='undefined'){
          var spk=PX.find(function(f){return f.tag===spkTag;});
          if(spk){var si2=PLUMB_FIX[spk.fxType];spkType=si2?si2.name||spk.fxType:spk.fxType;}
        }
        var braced=(fdInfo.length||0)>=2000?'Yes — Double':'No';
        if((fdInfo.length||0)>=1500&&!isFlex)braced='Yes — Single';
        rows.push({sr:si++,dropTag:dp.tag,dropType:isFlex?'Flexidrop':'Hard Drop (Rigid)',
          dropKey:fdKey,length:fdInfo.length||0,dn:fdInfo.dn||25,
          material:fdInfo.material||'',connTop:fdInfo.connTop||'',connBot:fdInfo.connBot||'',
          pressLoss:fdInfo.pressLoss||0,sprinklerTag:spkTag,sprinklerType:spkType,
          pipeTag:dp._branchFrom||'—',pipeSize:dp.size||25,
          dropHeight:dp._dropHeight||0,braced:braced,_raw:dp});
      });
      return rows;
    }
  },
  // ─── DROP SUMMARY (Grouped quantities) ───
  drop_summary:{name:'Drop Qty Summary',icon:'📊',group:'Fire Fighting',color:'#D50000',
    fields:['sr','dropType','dropKey','length','dn','material','qty','totalPressLoss','unitRate','totalCost'],
    fieldLabels:['Sr','Drop Type','Model','Length (mm)','DN (mm)','Material','Quantity','Total ΔP (bar)','Unit Rate (₹)','Total Cost (₹)'],
    getData:function(){
      var grouped={};
      PP.filter(function(p){return p._isFireDrop;}).forEach(function(dp){
        var fdKey=dp._flexidrop||'FD12';
        if(!grouped[fdKey])grouped[fdKey]={key:fdKey,count:0,totalPL:0};
        grouped[fdKey].count++;
        var fdInfo=FLEXIDROP_DB[fdKey]||{};
        grouped[fdKey].totalPL+=(fdInfo.pressLoss||0);
      });
      var rows=[];var si=1;
      // Sort: Flexidrops first, then Rigid, both by length ascending
      var keys=Object.keys(grouped).sort(function(a,b){
        var aFlex=a.startsWith('FD')?0:1;var bFlex=b.startsWith('FD')?0:1;
        if(aFlex!==bFlex)return aFlex-bFlex;
        return (FLEXIDROP_DB[a]||{}).length-(FLEXIDROP_DB[b]||{}).length;
      });
      keys.forEach(function(k){
        var g=grouped[k];var info=FLEXIDROP_DB[k]||{};
        var isFlex=k.startsWith('FD');
        // Typical rates
        var rate=isFlex?(info.length<=1000?1800:info.length<=1200?2100:info.length<=1500?2500:info.length<=1800?2900:3200):(info.length<=500?450:info.length<=800?600:info.length<=1000?750:info.length<=1200?900:info.length<=1500?1100:1400);
        rows.push({sr:si++,dropType:isFlex?'🔗 Flexidrop':'📐 Hard Drop (Rigid)',
          dropKey:k,length:info.length||0,dn:info.dn||25,material:info.material||'',
          qty:g.count,totalPressLoss:Math.round(g.totalPL*100)/100,
          unitRate:rate,totalCost:rate*g.count});
      });
      return rows;
    }
  }
};

// ═══ BOQ DEFINITIONS — Bill of Quantities with rate & amount ═══
var BOQ_CATS={
  hvac_boq:{name:'HVAC Duct BOQ',icon:'🌀',group:'BOQ',color:'#1565C0',
    fields:['sr','system','tag','item','size','length','perimeter','surfArea','material','gauge','weight','insulType','insulArea','rate','amount'],
    fieldLabels:['Sr','System','Tag','Duct Piece','Size (mm)','Length (m)','Perimeter (mm)','Surf.Area (m²)','Material','Gauge','Weight (kg)','Insulation','Insul.Area (m²)','Rate (₹)','Amount (₹)'],
    getData:function(){return D.map(function(d,i){var sz=dSzStr(d);var rate=d.weight*(d.gauge==='26G'?85:d.gauge==='24G'?95:d.gauge==='22G'?110:90);
      return{sr:i+1,system:(d.type||'').toUpperCase(),tag:d.tag,item:d.shape+' Duct',size:sz,length:d.length||0,perimeter:d.perimeter||0,surfArea:d.surfArea||0,material:(matDB[d.material]||{}).n||d.material||'GI',gauge:d.gauge||'',weight:d.weight||0,insulType:(insDB[d.insulation]||{}).n||'None',insulArea:d.insA||0,rate:Math.round(rate),amount:Math.round(rate),_raw:d};});}
  },
  hvac_equip_boq:{name:'HVAC Equipment BOQ',icon:'🔧',group:'BOQ',color:'#E65100',
    fields:['sr','tag','item','category','cfm','specification','qty','unit','rate','amount'],
    fieldLabels:['Sr','Tag','Equipment','Category','CFM','Specification','Qty','Unit','Rate (₹)','Amount (₹)'],
    getData:function(){return IT.map(function(it,i){var def=ITEM_DEFS&&ITEM_DEFS[it.tp]?ITEM_DEFS[it.tp]:null;
      return{sr:i+1,tag:it.tag,item:it.lb||(def?def.name:it.tp),category:it.cat||'',cfm:it.cfm||0,specification:it._ashrae||'',qty:1,unit:'Nos',rate:0,amount:0,_raw:it};});}
  },
  plumbing_boq:{name:'Plumbing Pipe BOQ',icon:'🔧',group:'BOQ',color:'#00695C',
    fields:['sr','system','tag','size','length','material','fittings','rate','amount'],
    fieldLabels:['Sr','System','Tag','Size (mm)','Length (m)','Material','Fittings','Rate (₹/m)','Amount (₹)'],
    getData:function(){return PP.map(function(p,i){var len=Math.sqrt(Math.pow(p.end.x-p.start.x,2)+Math.pow(p.end.y-p.start.y,2));len=Math.round(px2m(len)*1000)/1000;
      var rate=p.size<=25?120:p.size<=40?180:p.size<=65?280:p.size<=100?420:p.size<=150?680:950;
      return{sr:i+1,system:(p.sys||'').toUpperCase(),tag:p.tag,size:p.size||25,length:len,material:p.material||'',fittings:'',rate:rate,amount:Math.round(rate*len),_raw:p};});}
  },
  fixture_boq:{name:'Plumbing Fixture BOQ',icon:'🚿',group:'BOQ',color:'#4E342E',
    fields:['sr','tag','type','system','qty','unit','rate','amount'],
    fieldLabels:['Sr','Tag','Fixture Type','System','Qty','Unit','Rate (₹)','Amount (₹)'],
    getData:function(){if(typeof PX==='undefined')return[];return PX.map(function(fx,i){
      return{sr:i+1,tag:fx.tag,type:fx.fxType||'',system:fx.sys||'',qty:1,unit:'Nos',rate:0,amount:0,_raw:fx};});}
  },
  fire_boq:{name:'Fire Fighting BOQ',icon:'🔥',group:'BOQ',color:'#C62828',
    fields:['sr','tag','item','size','length','material','qty','unit','rate','amount'],
    fieldLabels:['Sr','Tag','Item','Size (mm)','Length/Qty','Material','Qty','Unit','Rate (₹)','Amount (₹)'],
    getData:function(){var rows=[];var si=1;
      PP.filter(function(p){return p.sys&&(p.sys.indexOf('FS')===0||p.sys==='FIRE');}).forEach(function(p){
        var len=Math.sqrt(Math.pow(p.end.x-p.start.x,2)+Math.pow(p.end.y-p.start.y,2));len=Math.round(px2m(len)*1000)/1000;
        rows.push({sr:si++,tag:p.tag,item:'Fire Pipe ('+p.sys+')',size:p.size||25,length:len,material:p.material||'MS ERW',qty:1,unit:'RM',rate:0,amount:0,_raw:p});});
      if(typeof PX!=='undefined')PX.filter(function(fx){return fx.sys==='FIRE'||fx.fxType&&fx.fxType.indexOf('S')===0;}).forEach(function(fx){
        rows.push({sr:si++,tag:fx.tag,item:fx.fxType+' Sprinkler',size:'',length:1,material:'',qty:1,unit:'Nos',rate:0,amount:0,_raw:fx});});
      return rows;}
  },
  elec_boq:{name:'Electrical BOQ',icon:'⚡',group:'BOQ',color:'#1A237E',
    fields:['sr','tag','item','specification','qty','unit','rate','amount'],
    fieldLabels:['Sr','Tag','Item Description','Specification','Qty','Unit','Rate (₹)','Amount (₹)'],
    getData:function(){var rows=[];var si=1;
      if(typeof EL_SOCKETS!=='undefined')EL_SOCKETS.forEach(function(s){rows.push({sr:si++,tag:s.tag,item:s.skType||'Socket',specification:(s.watts||0)+'W '+s.phase,qty:1,unit:'Nos',rate:0,amount:0,_raw:s});});
      if(typeof EL_DBS!=='undefined')EL_DBS.forEach(function(db){rows.push({sr:si++,tag:db.tag,item:'DB Panel '+(db.dbType||''),specification:(db.rating||63)+'A '+(db.poles||6)+'P',qty:1,unit:'Nos',rate:0,amount:0,_raw:db});});
      if(typeof EL_CTRAYS!=='undefined')EL_CTRAYS.forEach(function(ct){var len=Math.sqrt(Math.pow(ct.end.x-ct.start.x,2)+Math.pow(ct.end.y-ct.start.y,2));len=Math.round(px2m(len)*1000)/1000;
        rows.push({sr:si++,tag:ct.tag,item:'Cable Tray '+ct.width+'×'+ct.height,specification:(ct.material||'GI'),qty:len,unit:'RM',rate:0,amount:0,_raw:ct});});
      return rows;}
  },
  lv_boq:{name:'Low Voltage BOQ',icon:'🔒',group:'BOQ',color:'#455A64',
    fields:['sr','tag','item','system','specification','qty','unit','rate','amount'],
    fieldLabels:['Sr','Tag','Device','System','Specification','Qty','Unit','Rate (₹)','Amount (₹)'],
    getData:function(){if(typeof LV_DEVICES==='undefined')return[];return LV_DEVICES.map(function(lv,i){
      return{sr:i+1,tag:lv.tag,item:lv.dvType||lv.tp||'',system:lv.sys||'',specification:'',qty:1,unit:'Nos',rate:0,amount:0,_raw:lv};});}
  },
  arch_boq:{name:'Architecture BOQ',icon:'🏗️',group:'BOQ',color:'#E65100',
    fields:['sr','tag','item','specification','qty','unit','rate','amount'],
    fieldLabels:['Sr','Tag','Item Description','Specification','Qty','Unit','Rate (₹)','Amount (₹)'],
    getData:function(){var rows=[];var si=1;
      if(typeof ARCH_WALLS!=='undefined')ARCH_WALLS.forEach(function(w){var len=Math.sqrt(Math.pow(w.p2.x-w.p1.x,2)+Math.pow(w.p2.y-w.p1.y,2));len=Math.round(px2m(len)*1000)/1000;
        var thk=w.props?w.props.thk||230:230;var ht=w.props?w.props.ht||3000:3000;var vol=Math.round(len*thk*ht/1e9*1000)/1000;
        rows.push({sr:si++,tag:w.tag,item:(w.props?w.props.mat||'Brick':'Brick')+' Wall '+thk+'mm',specification:thk+'mm thick, '+(w.props?w.props.finish||'Plastered':'Plastered'),qty:vol,unit:'m³',rate:0,amount:0,_raw:w});});
      if(typeof ARCH_DOORS!=='undefined')ARCH_DOORS.forEach(function(dr){rows.push({sr:si++,tag:dr.tag,item:'Door '+(dr.props?dr.props.type||'Single':'Single'),specification:(dr.props?dr.props.w||900:900)+'×'+(dr.props?dr.props.h||2100:2100)+'mm',qty:1,unit:'Nos',rate:0,amount:0,_raw:dr});});
      if(typeof ARCH_WINDOWS!=='undefined')ARCH_WINDOWS.forEach(function(wn){rows.push({sr:si++,tag:wn.tag,item:'Window '+(wn.props?wn.props.type||'Sliding':'Sliding'),specification:(wn.props?wn.props.w||1200:1200)+'×'+(wn.props?wn.props.h||1200:1200)+'mm',qty:1,unit:'Nos',rate:0,amount:0,_raw:wn});});
      return rows;}
  }
};

// ═══ OPEN SCHEDULE HUB ═══
function openScheduleHub(defaultCat){
  _schHub.open=true;
  var old=document.getElementById('schHub');if(old)old.remove();
  
  var hub=document.createElement('div');hub.id='schHub';hub.className='sch-hub vis';
  hub.innerHTML=_schBuildHTML();
  document.body.appendChild(hub);
  
  // Make draggable
  var hdr=document.getElementById('schHubHdr');
  if(hdr){var sx,sy,sl,st;hdr.onmousedown=function(e){if(e.target.tagName==='BUTTON'||e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;e.preventDefault();
    sx=e.clientX;sy=e.clientY;var r=hub.getBoundingClientRect();sl=r.left;st=r.top;
    hub.style.transform='none';hub.style.left=sl+'px';hub.style.top=st+'px';
    function mv(ev){hub.style.left=(sl+(ev.clientX-sx))+'px';hub.style.top=(st+(ev.clientY-sy))+'px';}
    function up(){document.removeEventListener('mousemove',mv);document.removeEventListener('mouseup',up);}
    document.addEventListener('mousemove',mv);document.addEventListener('mouseup',up);};}
  
  // Open default category
  _schBuildSidebar();
  var cat=defaultCat||'duct_schedule';
  _schSelectCategory(cat);
}

function closeScheduleHub(){_schHub.open=false;var h=document.getElementById('schHub');if(h)h.remove();}

// ═══ STANDALONE DROP SCHEDULE POPUP ═══
function showDropSchedule(){
  var old=document.getElementById('dropSchPop');if(old)old.remove();
  
  // Gather all drop pipes
  var drops=PP.filter(function(p){return p._isFireDrop;});
  if(drops.length===0){alert('No sprinkler drops found. Connect sprinklers to pipes first.');return;}
  
  // Group by drop key
  var grouped={};var totalDrops=0;var totalFlexidrops=0;var totalRigid=0;
  drops.forEach(function(dp){
    var fdKey=dp._flexidrop||'FD12';
    if(!grouped[fdKey])grouped[fdKey]={key:fdKey,count:0,sprinklers:[],pipes:new Set()};
    grouped[fdKey].count++;totalDrops++;
    if(fdKey.startsWith('FD'))totalFlexidrops++;else totalRigid++;
    if(dp._connFixture)grouped[fdKey].sprinklers.push(dp._connFixture);
    if(dp._branchFrom)grouped[fdKey].pipes.add(dp._branchFrom);
  });
  
  // Sort keys
  var keys=Object.keys(grouped).sort(function(a,b){
    var aF=a.startsWith('FD')?0:1;var bF=b.startsWith('FD')?0:1;
    if(aF!==bF)return aF-bF;
    return (FLEXIDROP_DB[a]||{}).length-(FLEXIDROP_DB[b]||{}).length;
  });
  
  var pop=document.createElement('div');pop.id='dropSchPop';
  pop.style.cssText='position:fixed;top:5%;left:10%;right:10%;bottom:5%;z-index:999999;background:#fff;border-radius:12px;box-shadow:0 12px 48px rgba(0,0,0,0.5);font-family:Outfit;overflow:hidden;display:flex;flex-direction:column;';
  
  // Header
  var h='<div style="background:linear-gradient(135deg,#B71C1C,#D50000);color:#fff;padding:14px 20px;display:flex;justify-content:space-between;align-items:center;">';
  h+='<div><span style="font-weight:800;font-size:1.05rem;">⤓ Sprinkler Drop Schedule</span>';
  h+='<span style="margin-left:12px;font-size:0.65rem;opacity:0.85;">Total: '+totalDrops+' drops | 🔗 '+totalFlexidrops+' Flexidrop | 📐 '+totalRigid+' Hard Drop</span></div>';
  h+='<div style="display:flex;gap:6px;align-items:center">';
  h+='<button onclick="openScheduleHub(\'drop_schedule\')" style="padding:5px 12px;background:rgba(255,255,255,0.2);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:4px;cursor:pointer;font-size:0.6rem;font-weight:700;font-family:Outfit">📊 Full Schedule Hub</button>';
  h+='<button onclick="document.getElementById(\'dropSchPop\').remove()" style="padding:5px 14px;background:rgba(255,255,255,0.15);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:4px;cursor:pointer;font-weight:700;font-size:0.85rem">✕</button>';
  h+='</div></div>';
  
  // Body
  h+='<div style="flex:1;overflow-y:auto;padding:16px;">';
  
  // ── SUMMARY CARDS ──
  h+='<div style="display:flex;gap:12px;margin-bottom:16px;flex-wrap:wrap;">';
  h+='<div style="flex:1;min-width:140px;background:#FFEBEE;border:1px solid #EF9A9A;border-radius:8px;padding:12px;text-align:center">';
  h+='<div style="font-size:1.6rem;font-weight:800;color:#C62828">'+totalDrops+'</div><div style="font-size:0.65rem;color:#C62828;font-weight:600">Total Drops</div></div>';
  h+='<div style="flex:1;min-width:140px;background:#FFF3E0;border:1px solid #FFCC80;border-radius:8px;padding:12px;text-align:center">';
  h+='<div style="font-size:1.6rem;font-weight:800;color:#E65100">'+totalFlexidrops+'</div><div style="font-size:0.65rem;color:#E65100;font-weight:600">🔗 Flexidrops</div></div>';
  h+='<div style="flex:1;min-width:140px;background:#E3F2FD;border:1px solid #90CAF9;border-radius:8px;padding:12px;text-align:center">';
  h+='<div style="font-size:1.6rem;font-weight:800;color:#1565C0">'+totalRigid+'</div><div style="font-size:0.65rem;color:#1565C0;font-weight:600">📐 Hard Drops</div></div>';
  // Total pressure loss
  var totalPL=0;drops.forEach(function(dp){var fi=FLEXIDROP_DB[dp._flexidrop||'FD12'];if(fi)totalPL+=fi.pressLoss;});
  h+='<div style="flex:1;min-width:140px;background:#F3E5F5;border:1px solid #CE93D8;border-radius:8px;padding:12px;text-align:center">';
  h+='<div style="font-size:1.6rem;font-weight:800;color:#6A1B9A">'+totalPL.toFixed(2)+'</div><div style="font-size:0.65rem;color:#6A1B9A;font-weight:600">Total ΔP (bar)</div></div>';
  h+='</div>';
  
  // ── FLEXIDROP SECTION ──
  var hasFlexidrops=keys.some(function(k){return k.startsWith('FD');});
  var hasRigid=keys.some(function(k){return k.startsWith('RD');});
  
  if(hasFlexidrops){
    h+='<div style="background:#FFEBEE;border:2px solid #EF9A9A;border-radius:10px;padding:14px;margin-bottom:14px;">';
    h+='<div style="font-weight:800;font-size:0.85rem;color:#C62828;margin-bottom:10px;">🔗 FLEXIDROP — SS Braided Flexible Hose (UL/FM Listed)</div>';
    h+='<table style="width:100%;border-collapse:collapse;font-size:0.68rem;">';
    h+='<tr style="background:#C62828;color:#fff"><th style="padding:6px 8px;text-align:left;border-radius:4px 0 0 0">Model</th><th style="padding:6px 8px;text-align:left">Description</th><th style="padding:6px 8px;text-align:center">Length (mm)</th><th style="padding:6px 8px;text-align:center">DN (mm)</th><th style="padding:6px 8px;text-align:center">ΔP (bar)</th><th style="padding:6px 8px;text-align:center;font-weight:800;font-size:0.8rem;border-radius:0 4px 0 0">QTY</th></tr>';
    var flexTotal=0;
    keys.forEach(function(k){
      if(!k.startsWith('FD'))return;
      var g=grouped[k];var info=FLEXIDROP_DB[k]||{};flexTotal+=g.count;
      h+='<tr style="border-bottom:1px solid #FFCDD2">';
      h+='<td style="padding:6px 8px;font-weight:700;color:#C62828">'+k+'</td>';
      h+='<td style="padding:6px 8px">'+info.name+'</td>';
      h+='<td style="padding:6px 8px;text-align:center">'+info.length+'</td>';
      h+='<td style="padding:6px 8px;text-align:center">'+info.dn+'</td>';
      h+='<td style="padding:6px 8px;text-align:center">'+info.pressLoss+'</td>';
      h+='<td style="padding:6px 8px;text-align:center;font-weight:800;font-size:0.85rem;color:#C62828">'+g.count+'</td>';
      h+='</tr>';
    });
    h+='<tr style="background:#FFCDD2;font-weight:700"><td colspan="5" style="padding:6px 8px;text-align:right">TOTAL FLEXIDROPS</td>';
    h+='<td style="padding:6px 8px;text-align:center;font-size:1rem;color:#B71C1C">'+flexTotal+'</td></tr>';
    h+='</table></div>';
  }
  
  // ── HARD DROP SECTION ──
  if(hasRigid){
    h+='<div style="background:#E3F2FD;border:2px solid #90CAF9;border-radius:10px;padding:14px;margin-bottom:14px;">';
    h+='<div style="font-weight:800;font-size:0.85rem;color:#1565C0;margin-bottom:10px;">📐 HARD DROP — GI Pipe Sch.40 Rigid (Threaded/Grooved)</div>';
    h+='<table style="width:100%;border-collapse:collapse;font-size:0.68rem;">';
    h+='<tr style="background:#1565C0;color:#fff"><th style="padding:6px 8px;text-align:left;border-radius:4px 0 0 0">Model</th><th style="padding:6px 8px;text-align:left">Description</th><th style="padding:6px 8px;text-align:center">Length (mm)</th><th style="padding:6px 8px;text-align:center">DN (mm)</th><th style="padding:6px 8px;text-align:center">ΔP (bar)</th><th style="padding:6px 8px;text-align:center;font-weight:800;font-size:0.8rem;border-radius:0 4px 0 0">QTY</th></tr>';
    var rigidTotal=0;
    keys.forEach(function(k){
      if(!k.startsWith('RD'))return;
      var g=grouped[k];var info=FLEXIDROP_DB[k]||{};rigidTotal+=g.count;
      h+='<tr style="border-bottom:1px solid #BBDEFB">';
      h+='<td style="padding:6px 8px;font-weight:700;color:#1565C0">'+k+'</td>';
      h+='<td style="padding:6px 8px">'+info.name+'</td>';
      h+='<td style="padding:6px 8px;text-align:center">'+info.length+'</td>';
      h+='<td style="padding:6px 8px;text-align:center">'+info.dn+'</td>';
      h+='<td style="padding:6px 8px;text-align:center">'+info.pressLoss+'</td>';
      h+='<td style="padding:6px 8px;text-align:center;font-weight:800;font-size:0.85rem;color:#1565C0">'+g.count+'</td>';
      h+='</tr>';
    });
    h+='<tr style="background:#BBDEFB;font-weight:700"><td colspan="5" style="padding:6px 8px;text-align:right">TOTAL HARD DROPS</td>';
    h+='<td style="padding:6px 8px;text-align:center;font-size:1rem;color:#0D47A1">'+rigidTotal+'</td></tr>';
    h+='</table></div>';
  }
  
  // ── DETAIL TABLE — every drop ──
  h+='<details style="margin-bottom:12px;">';
  h+='<summary style="cursor:pointer;font-weight:700;font-size:0.8rem;color:#333;padding:8px;background:#f5f5f5;border-radius:6px;">📋 Detailed Drop List ('+totalDrops+' items) — Click to expand</summary>';
  h+='<table style="width:100%;border-collapse:collapse;font-size:0.62rem;margin-top:6px;">';
  h+='<tr style="background:#37474F;color:#fff"><th style="padding:4px 6px">#</th><th style="padding:4px 6px">Drop Tag</th><th style="padding:4px 6px">Type</th><th style="padding:4px 6px">Model</th><th style="padding:4px 6px">Length</th><th style="padding:4px 6px">DN</th><th style="padding:4px 6px">Material</th><th style="padding:4px 6px">ΔP</th><th style="padding:4px 6px">Sprinkler</th><th style="padding:4px 6px">From Pipe</th><th style="padding:4px 6px">Drop Ht</th></tr>';
  drops.forEach(function(dp,idx){
    var fdKey=dp._flexidrop||'FD12';var info=FLEXIDROP_DB[fdKey]||{};var isFlex=fdKey.startsWith('FD');
    var bgc=idx%2===0?'#fff':'#f9f9f9';
    h+='<tr style="background:'+bgc+';border-bottom:1px solid #eee">';
    h+='<td style="padding:3px 6px">'+(idx+1)+'</td>';
    h+='<td style="padding:3px 6px;font-weight:600">'+dp.tag+'</td>';
    h+='<td style="padding:3px 6px;color:'+(isFlex?'#C62828':'#1565C0')+'"><strong>'+(isFlex?'🔗 Flexi':'📐 Rigid')+'</strong></td>';
    h+='<td style="padding:3px 6px;font-weight:600">'+fdKey+'</td>';
    h+='<td style="padding:3px 6px;text-align:center">'+(info.length||'—')+'mm</td>';
    h+='<td style="padding:3px 6px;text-align:center">'+(info.dn||25)+'</td>';
    h+='<td style="padding:3px 6px">'+(info.material||'—')+'</td>';
    h+='<td style="padding:3px 6px;text-align:center">'+(info.pressLoss||'—')+'</td>';
    h+='<td style="padding:3px 6px">'+(dp._connFixture||'—')+'</td>';
    h+='<td style="padding:3px 6px">'+(dp._branchFrom||'—')+'</td>';
    h+='<td style="padding:3px 6px;text-align:center">'+(dp._dropHeight||'—')+'mm</td>';
    h+='</tr>';
  });
  h+='</table></details>';
  
  // ── NOTES ──
  h+='<div style="background:#FFF8E1;border:1px solid #FFE082;border-radius:6px;padding:10px;font-size:0.6rem;color:#F57F17">';
  h+='<strong>📌 Notes:</strong><br>';
  h+='• Flexidrops: SS 304 braided hose, UL/FM listed, grooved top × BSP bottom<br>';
  h+='• Hard Drops: GI Pipe Sch.40 IS 1239, threaded/grooved connections, elbow at sprinkler end<br>';
  h+='• Drops ≥1.5m rigid require single brace; ≥2.0m require double brace per NFPA 13 §9.3.4<br>';
  h+='• Pressure loss (ΔP) per drop used in hydraulic calculations<br>';
  h+='• All drops Ø25mm (1") DN per IS:15105 / NFPA 13 Table 22.4.4.10.1</div>';
  
  h+='</div>'; // body end
  
  pop.innerHTML=h;
  document.body.appendChild(pop);
}

// ═══ BUILD HTML ═══
function _schBuildHTML(){
  var h='<div class="sch-hub-hdr" id="schHubHdr">';
  h+='<h2>📊 Schedule / BOQ / BOM Hub <span style="font-size:0.55rem;opacity:0.7;font-weight:400;margin-left:8px">All MEP + Architecture — Centralized</span></h2>';
  h+='<div style="display:flex;gap:6px;align-items:center">';
  h+='<button onclick="_schNewSchedule()" style="background:rgba(255,255,255,0.2);border:1px solid rgba(255,255,255,0.3);color:#fff;padding:4px 10px;border-radius:4px;cursor:pointer;font-size:0.58rem;font-family:Outfit;font-weight:700">+ New Schedule</button>';
  h+='<button class="sh-close" onclick="closeScheduleHub()">✕</button>';
  h+='</div></div>';
  
  // Body = Sidebar + Main
  h+='<div class="sch-hub-body">';
  
  // ─── SIDEBAR ───
  h+='<div class="sch-sidebar" id="schSidebar">';
  // Mode tabs at top
  h+='<div style="display:flex;border-bottom:2px solid #0D47A1">';
  h+='<button onclick="_schSwitchMode(\'schedule\')" id="schModeSchedule" style="flex:1;padding:8px;border:none;cursor:pointer;font-family:Outfit;font-size:0.62rem;font-weight:700;background:#0D47A1;color:#fff">📋 Schedule</button>';
  h+='<button onclick="_schSwitchMode(\'boq\')" id="schModeBOQ" style="flex:1;padding:8px;border:none;cursor:pointer;font-family:Outfit;font-size:0.62rem;font-weight:700;background:#E8EAF6;color:#333">📦 BOQ</button>';
  h+='<button onclick="_schSwitchMode(\'bom\')" id="schModeBOM" style="flex:1;padding:8px;border:none;cursor:pointer;font-family:Outfit;font-size:0.62rem;font-weight:700;background:#E8EAF6;color:#333">📄 BOM</button>';
  h+='</div>';
  h+='<div id="schSidebarList"></div>';
  h+='</div>';
  
  // ─── MAIN CONTENT ───
  h+='<div class="sch-main">';
  // Toolbar
  h+='<div class="sch-toolbar" id="schToolbar">';
  h+='<label>View:</label>';
  h+='<button class="st-act" onclick="_schViewMode(\'table\',this)" id="schVTable">⊞ Table</button>';
  h+='<button onclick="_schViewMode(\'summary\',this)" id="schVSummary">Σ Summary</button>';
  h+='<button onclick="_schViewMode(\'grouped\',this)" id="schVGrouped">▤ Grouped</button>';
  h+='<span style="color:#BDBDBD">|</span>';
  h+='<div class="sch-search"><span>🔍</span><input type="text" placeholder="Search..." oninput="_schSearch(this.value)" id="schSearchInput"></div>';
  h+='<span style="color:#BDBDBD">|</span>';
  h+='<button onclick="_schToggleProps()" id="schPropsBtn">⚙ Properties</button>';
  h+='<button onclick="_schRefresh()">⟳ Refresh</button>';
  h+='<span style="margin-left:auto"></span>';
  h+='<button onclick="_schExportXL()" style="background:#1B5E20;color:#fff;border-color:#1B5E20">📗 Excel</button>';
  h+='<button onclick="_schExportPDF()" style="background:#B71C1C;color:#fff;border-color:#B71C1C">📄 PDF</button>';
  h+='<button onclick="_schExportCSV()">CSV</button>';
  h+='<button onclick="_schPrint()">🖨️</button>';
  h+='</div>';
  
  // Properties panel (collapsible)
  h+='<div class="sch-props" id="schPropsPanel">';
  h+='<div style="display:flex;flex-direction:column;width:100%">';
  h+='<div class="sch-props-tabs">';
  h+='<button class="act" onclick="_schPropsTab(\'fields\',this)">Fields</button>';
  h+='<button onclick="_schPropsTab(\'filter\',this)">Filter</button>';
  h+='<button onclick="_schPropsTab(\'sorting\',this)">Sorting/Grouping</button>';
  h+='<button onclick="_schPropsTab(\'formatting\',this)">Formatting</button>';
  h+='<button onclick="_schPropsTab(\'appearance\',this)">Appearance</button>';
  h+='</div>';
  h+='<div class="sch-props-body" id="schPropsBody">Select a schedule category to configure properties</div>';
  h+='</div></div>';
  
  // Table area
  h+='<div class="sch-table-wrap" id="schTableWrap"><div style="padding:40px;text-align:center;color:#999;font-size:0.8rem">← Select a schedule from the sidebar</div></div>';
  
  // Footer
  h+='<div class="sch-footer">';
  h+='<div class="sf-stats" id="schStats">Ready</div>';
  h+='<div style="display:flex;gap:4px">';
  h+='<span style="color:#999;font-size:0.5rem">MAARS TECH ENGINEERS — Schedule Hub V2</span>';
  h+='</div></div>';
  
  h+='</div>'; // sch-main
  h+='</div>'; // sch-hub-body
  
  return h;
}

// ═══ SWITCH MODE ═══
function _schSwitchMode(mode){
  _schHub.activeMode=mode;
  ['schedule','boq','bom'].forEach(function(m){
    var btn=document.getElementById('schMode'+m.charAt(0).toUpperCase()+m.slice(1).toUpperCase().replace('OQ','OQ').replace('OM','OM'));
    // Fix button IDs
  });
  document.getElementById('schModeSchedule').style.background=mode==='schedule'?'#0D47A1':'#E8EAF6';
  document.getElementById('schModeSchedule').style.color=mode==='schedule'?'#fff':'#333';
  document.getElementById('schModeBOQ').style.background=mode==='boq'?'#1B5E20':'#E8EAF6';
  document.getElementById('schModeBOQ').style.color=mode==='boq'?'#fff':'#333';
  document.getElementById('schModeBOM').style.background=mode==='bom'?'#4A148C':'#E8EAF6';
  document.getElementById('schModeBOM').style.color=mode==='bom'?'#fff':'#333';
  _schBuildSidebar();
}

function _schBuildSidebar(){
  var list=document.getElementById('schSidebarList');if(!list)return;
  var mode=_schHub.activeMode;var h='';
  
  if(mode==='schedule'){
    var groups={};
    for(var k in SCH_CATS){var cat=SCH_CATS[k];if(!groups[cat.group])groups[cat.group]=[];groups[cat.group].push({key:k,cat:cat});}
    for(var g in groups){
      h+='<div class="ss-group"><div class="ss-group-hdr" onclick="this.nextElementSibling.style.display=this.nextElementSibling.style.display===\'none\'?\'block\':\'none\'">▸ '+g+'</div><div>';
      groups[g].forEach(function(item){
        var cnt=0;try{cnt=item.cat.getData().length;}catch(e){}
        h+='<div class="ss-item'+((_schHub.activeCategory===item.key)?' act':'')+'" onclick="_schSelectCategory(\''+item.key+'\')" data-cat="'+item.key+'">';
        h+='<span>'+item.cat.icon+'</span> '+item.cat.name;
        h+='<span class="ss-cnt">'+cnt+'</span></div>';
      });
      h+='</div></div>';
    }
  }else if(mode==='boq'){
    var bGroups={};
    for(var bk in BOQ_CATS){var bc=BOQ_CATS[bk];if(!bGroups[bc.group])bGroups[bc.group]=[];bGroups[bc.group].push({key:bk,cat:bc});}
    for(var bg in bGroups){
      h+='<div class="ss-group"><div class="ss-group-hdr">📦 '+bg+'</div><div>';
      bGroups[bg].forEach(function(item){
        var cnt=0;try{cnt=item.cat.getData().length;}catch(e){}
        h+='<div class="ss-item'+((_schHub.activeCategory===item.key)?' act':'')+'" onclick="_schSelectCategory(\''+item.key+'\')" data-cat="'+item.key+'">';
        h+='<span>'+item.cat.icon+'</span> '+item.cat.name;
        h+='<span class="ss-cnt">'+cnt+'</span></div>';
      });
      h+='</div></div>';
    }
  }else{
    // BOM mode — Material summary
    h+='<div class="ss-group"><div class="ss-group-hdr">📄 Bill of Materials</div><div>';
    h+='<div class="ss-item'+((_schHub.activeCategory==='bom_sheetmetal')?' act':'')+'" onclick="_schSelectCategory(\'bom_sheetmetal\')"><span>🔩</span> Sheet Metal BOM</div>';
    h+='<div class="ss-item'+((_schHub.activeCategory==='bom_pipes')?' act':'')+'" onclick="_schSelectCategory(\'bom_pipes\')"><span>🔧</span> Pipe Material BOM</div>';
    h+='<div class="ss-item'+((_schHub.activeCategory==='bom_insulation')?' act':'')+'" onclick="_schSelectCategory(\'bom_insulation\')"><span>❄</span> Insulation BOM</div>';
    h+='<div class="ss-item'+((_schHub.activeCategory==='bom_electrical')?' act':'')+'" onclick="_schSelectCategory(\'bom_electrical\')"><span>⚡</span> Electrical Material BOM</div>';
    h+='<div class="ss-item'+((_schHub.activeCategory==='bom_full')?' act':'')+'" onclick="_schSelectCategory(\'bom_full\')"><span>📊</span> Complete Project BOM</div>';
    h+='</div></div>';
  }
  
  list.innerHTML=h;
}

// ═══ SELECT CATEGORY ═══
function _schSelectCategory(catKey){
  _schHub.activeCategory=catKey;_schHub.sortCol=null;_schHub.sortDir='asc';_schHub.searchText='';
  var si=document.getElementById('schSearchInput');if(si)si.value='';
  
  // Update sidebar active state
  document.querySelectorAll('#schSidebarList .ss-item').forEach(function(el){el.classList.remove('act');
    if(el.getAttribute('data-cat')===catKey)el.classList.add('act');});
  
  // Build properties panel content
  _schBuildPropsContent();
  // Render table
  _schRenderTable();
}

// ═══ RENDER TABLE ═══
function _schRenderTable(viewMode){
  var wrap=document.getElementById('schTableWrap');if(!wrap)return;
  var catKey=_schHub.activeCategory;if(!catKey){wrap.innerHTML='<div style="padding:40px;text-align:center;color:#999">← Select a schedule</div>';return;}
  
  // Get category definition
  var catDef=SCH_CATS[catKey]||BOQ_CATS[catKey];
  var isBOM=catKey.indexOf('bom_')===0;
  
  var data,fields,labels,title,color;
  
  if(isBOM){
    var bomResult=_schGetBOMData(catKey);
    data=bomResult.data;fields=bomResult.fields;labels=bomResult.labels;title=bomResult.title;color=bomResult.color;
  }else if(catDef){
    data=catDef.getData();fields=catDef.fields;labels=catDef.fieldLabels;title=catDef.name;color=catDef.color;
  }else{wrap.innerHTML='<div style="padding:40px;text-align:center;color:#C62828">Unknown category</div>';return;}
  
  // Apply search filter
  if(_schHub.searchText){var st=_schHub.searchText.toLowerCase();
    data=data.filter(function(row){return fields.some(function(f){return String(row[f]||'').toLowerCase().indexOf(st)>=0;});});}
  
  // Apply sorting
  if(_schHub.sortCol!==null&&_schHub.sortCol<fields.length){
    var sf=fields[_schHub.sortCol];var dir=_schHub.sortDir==='asc'?1:-1;
    data.sort(function(a,b){var va=a[sf],vb=b[sf];if(typeof va==='number'&&typeof vb==='number')return(va-vb)*dir;return String(va||'').localeCompare(String(vb||''))*dir;});}
  
  var vm=viewMode||'table';
  
  if(vm==='summary'){
    _schRenderSummary(wrap,data,fields,labels,title,color);
  }else if(vm==='grouped'){
    _schRenderGrouped(wrap,data,fields,labels,title,color);
  }else{
    _schRenderTableView(wrap,data,fields,labels,title,color);
  }
  
  // Update stats
  var stats=document.getElementById('schStats');
  if(stats){
    var numFields=fields.filter(function(f){return data.length>0&&typeof data[0][f]==='number';});
    var sumInfo=numFields.slice(0,4).map(function(f,i){var sum=0;data.forEach(function(r){sum+=(r[f]||0);});return labels[fields.indexOf(f)]+': '+_schFmt(sum);}).join(' | ');
    stats.innerHTML='<span style="color:#0D47A1">'+title+'</span> — '+data.length+' items'+(sumInfo?' | '+sumInfo:'');
  }
}

function _schFmt(v){if(typeof v!=='number')return v;if(v===0)return '0';if(v>=1000000)return (v/1000000).toFixed(2)+'M';if(v>=1000)return (v/1000).toFixed(1)+'K';if(v===Math.floor(v))return v.toString();return v.toFixed(2);}

function _schRenderTableView(wrap,data,fields,labels,title,color){
  var h='<table>';
  h+='<thead><tr>';
  labels.forEach(function(lb,i){
    var sortCls='';if(_schHub.sortCol===i)sortCls=_schHub.sortDir==='asc'?' sort-asc':' sort-desc';
    h+='<th class="'+sortCls+'" onclick="_schSort('+i+')" style="border-bottom:3px solid '+(color||'#0D47A1')+'">'+lb+'</th>';
  });
  h+='</tr></thead><tbody>';
  
  if(data.length===0){h+='<tr><td colspan="'+fields.length+'" style="text-align:center;padding:20px;color:#999">No items found. Draw objects to populate schedule.</td></tr>';}
  else{
    data.forEach(function(row,ri){
      h+='<tr>';
      fields.forEach(function(f){
        var v=row[f];if(v===undefined||v===null)v='';
        if(typeof v==='number'&&v!==Math.floor(v))v=v.toFixed(2);
        h+='<td>'+v+'</td>';
      });
      h+='</tr>';
    });
    
    // ─── TOTALS ROW ───
    var hasNum=false;
    h+='<tr class="sch-total-row"><td colspan="1" style="font-weight:800">TOTAL</td>';
    for(var fi=1;fi<fields.length;fi++){
      var f2=fields[fi];var allNum=data.length>0&&data.every(function(r){return typeof r[f2]==='number';});
      if(allNum){var sum=0;data.forEach(function(r){sum+=(r[f2]||0);});h+='<td style="font-weight:800;color:#1565C0">'+_schFmt(sum)+'</td>';hasNum=true;}
      else h+='<td></td>';
    }
    h+='</tr>';
  }
  
  h+='</tbody></table>';
  wrap.innerHTML=h;
}

function _schRenderSummary(wrap,data,fields,labels,title,color){
  var h='<div style="padding:16px">';
  h+='<h3 style="color:'+(color||'#0D47A1')+';margin:0 0 12px 0;font-size:0.85rem">Σ '+title+' — Summary</h3>';
  
  // Count by each text field
  fields.forEach(function(f,fi){
    if(data.length===0)return;
    var isNum=typeof data[0][f]==='number';
    if(isNum){
      var sum=0,min=Infinity,max=-Infinity;
      data.forEach(function(r){var v=r[f]||0;sum+=v;if(v<min)min=v;if(v>max)max=v;});
      h+='<div style="display:inline-block;background:#F5F5F5;border:1px solid #E0E0E0;border-radius:6px;padding:8px 14px;margin:4px;min-width:140px">';
      h+='<div style="font-weight:700;color:#333;font-size:0.6rem">'+labels[fi]+'</div>';
      h+='<div style="font-size:1.1rem;font-weight:800;color:'+(color||'#0D47A1')+'">'+_schFmt(sum)+'</div>';
      h+='<div style="font-size:0.5rem;color:#666">Min: '+_schFmt(min)+' | Max: '+_schFmt(max)+' | Avg: '+_schFmt(sum/data.length)+'</div>';
      h+='</div>';
    }else{
      var counts={};data.forEach(function(r){var v=r[f]||'(empty)';counts[v]=(counts[v]||0)+1;});
      var entries=Object.entries(counts).sort(function(a,b){return b[1]-a[1];});
      if(entries.length>1&&entries.length<=20){
        h+='<div style="margin:10px 0"><div style="font-weight:700;color:#333;font-size:0.62rem;margin-bottom:4px">'+labels[fi]+' Breakdown:</div>';
        h+='<div style="display:flex;flex-wrap:wrap;gap:4px">';
        entries.forEach(function(e){h+='<span style="background:#E3F2FD;padding:3px 8px;border-radius:10px;font-size:0.55rem;font-weight:600">'+e[0]+': <b>'+e[1]+'</b></span>';});
        h+='</div></div>';
      }
    }
  });
  
  h+='</div>';
  wrap.innerHTML=h;
}

function _schRenderGrouped(wrap,data,fields,labels,title,color){
  if(data.length===0){wrap.innerHTML='<div style="padding:40px;text-align:center;color:#999">No data</div>';return;}
  // Group by first text field
  var gf=null;for(var i=0;i<fields.length;i++){if(data.length>0&&typeof data[0][fields[i]]!=='number'){gf=fields[i];break;}}
  if(!gf){_schRenderTableView(wrap,data,fields,labels,title,color);return;}
  
  var groups={};data.forEach(function(r){var gv=r[gf]||'(empty)';if(!groups[gv])groups[gv]=[];groups[gv].push(r);});
  
  var h='<table><thead><tr>';
  labels.forEach(function(lb,i){h+='<th onclick="_schSort('+i+')" style="border-bottom:3px solid '+(color||'#0D47A1')+'">'+lb+'</th>';});
  h+='</tr></thead><tbody>';
  
  for(var gk in groups){
    var gData=groups[gk];
    h+='<tr class="sch-group-row"><td colspan="'+fields.length+'" style="background:'+(color||'#0D47A1')+'22;color:'+(color||'#0D47A1')+';font-size:0.65rem">▸ '+gf.toUpperCase()+': '+gk+' ('+gData.length+' items)</td></tr>';
    gData.forEach(function(row){
      h+='<tr>';fields.forEach(function(f){var v=row[f];if(v===undefined)v='';if(typeof v==='number'&&v!==Math.floor(v))v=v.toFixed(2);h+='<td>'+v+'</td>';});h+='</tr>';
    });
    // Group subtotal
    h+='<tr style="background:#E8F5E9;font-weight:700"><td>Subtotal ('+gData.length+')</td>';
    for(var si=1;si<fields.length;si++){var sf=fields[si];var allN=gData.every(function(r){return typeof r[sf]==='number';});
      if(allN){var sm=0;gData.forEach(function(r){sm+=(r[sf]||0);});h+='<td style="color:#2E7D32">'+_schFmt(sm)+'</td>';}else h+='<td></td>';}
    h+='</tr>';
  }
  h+='</tbody></table>';
  wrap.innerHTML=h;
}

// ═══ BOM DATA GENERATORS ═══
function _schGetBOMData(catKey){
  if(catKey==='bom_sheetmetal'){
    var gaugeGroups={};D.forEach(function(d){var g=d.gauge||'24G';if(!gaugeGroups[g])gaugeGroups[g]={gauge:g,material:(matDB[d.material]||{}).n||d.material||'GI',totalWeight:0,totalSurfArea:0,totalLength:0,count:0};
      gaugeGroups[g].totalWeight+=(d.weight||0);gaugeGroups[g].totalSurfArea+=(d.surfArea||0);gaugeGroups[g].totalLength+=(d.length||0);gaugeGroups[g].count++;});
    return{data:Object.values(gaugeGroups),fields:['gauge','material','count','totalLength','totalSurfArea','totalWeight'],labels:['Gauge','Material','Qty (Pcs)','Total Length (m)','Total Surf.Area (m²)','Total Weight (kg)'],title:'Sheet Metal BOM',color:'#37474F'};
  }
  if(catKey==='bom_pipes'){
    var pipeGroups={};PP.forEach(function(p){var key=(p.sys||'')+'_'+(p.size||25)+'_'+(p.material||'');
      if(!pipeGroups[key])pipeGroups[key]={system:(p.sys||'').toUpperCase(),size:p.size||25,material:p.material||'',totalLength:0,count:0,fittings:0};
      var len=Math.sqrt(Math.pow(p.end.x-p.start.x,2)+Math.pow(p.end.y-p.start.y,2));pipeGroups[key].totalLength+=Math.round(px2m(len)*1000)/1000;pipeGroups[key].count++;});
    return{data:Object.values(pipeGroups),fields:['system','size','material','count','totalLength'],labels:['System','Size (mm)','Material','Qty (Runs)','Total Length (m)'],title:'Pipe Material BOM',color:'#00695C'};
  }
  if(catKey==='bom_insulation'){
    var insGroups={};D.forEach(function(d){if(!d.insulation||d.insulation==='None')return;var key=(insDB[d.insulation]||{}).n||d.insulation;
      if(!insGroups[key])insGroups[key]={type:key,totalArea:0,count:0};insGroups[key].totalArea+=(d.insA||0);insGroups[key].count++;});
    return{data:Object.values(insGroups),fields:['type','count','totalArea'],labels:['Insulation Type','Ducts','Total Area (m²)'],title:'Insulation BOM',color:'#FF6F00'};
  }
  if(catKey==='bom_electrical'){
    var elecGroups={};
    if(typeof EL_SOCKETS!=='undefined')EL_SOCKETS.forEach(function(s){var k=s.skType||'Socket';if(!elecGroups[k])elecGroups[k]={item:k,category:'Socket/Point',qty:0,totalWatts:0};elecGroups[k].qty++;elecGroups[k].totalWatts+=(s.watts||0);});
    if(typeof EL_DBS!=='undefined')EL_DBS.forEach(function(db){var k='DB '+(db.dbType||'');if(!elecGroups[k])elecGroups[k]={item:k,category:'DB Panel',qty:0,totalWatts:0};elecGroups[k].qty++;});
    return{data:Object.values(elecGroups),fields:['item','category','qty','totalWatts'],labels:['Item','Category','Quantity','Total Watts'],title:'Electrical Material BOM',color:'#1A237E'};
  }
  if(catKey==='bom_full'){
    var rows=[];
    rows.push({category:'HVAC',item:'Ducts',qty:D.length,unit:'Nos',detail:'Total Surf: '+_schFmt(D.reduce(function(s,d){return s+(d.surfArea||0);},0))+' m²'});
    rows.push({category:'HVAC',item:'HVAC Equipment',qty:IT.length,unit:'Nos',detail:''});
    rows.push({category:'Plumbing',item:'Pipes',qty:PP.length,unit:'Runs',detail:'Total Length: '+_schFmt(PP.reduce(function(s,p){var l=Math.sqrt(Math.pow(p.end.x-p.start.x,2)+Math.pow(p.end.y-p.start.y,2));return s+px2m(l);},0))+' m'});
    if(typeof PX!=='undefined')rows.push({category:'Plumbing',item:'Fixtures/Sprinklers',qty:PX.length,unit:'Nos',detail:''});
    if(typeof PV!=='undefined')rows.push({category:'Plumbing',item:'Valves',qty:PV.length,unit:'Nos',detail:''});
    if(typeof EL_SOCKETS!=='undefined')rows.push({category:'Electrical',item:'Sockets/Points',qty:EL_SOCKETS.length,unit:'Nos',detail:''});
    if(typeof EL_DBS!=='undefined')rows.push({category:'Electrical',item:'DB Panels',qty:EL_DBS.length,unit:'Nos',detail:''});
    if(typeof EL_CTRAYS!=='undefined')rows.push({category:'Electrical',item:'Cable Trays',qty:EL_CTRAYS.length,unit:'Runs',detail:''});
    if(typeof LV_DEVICES!=='undefined')rows.push({category:'Low Voltage',item:'LV Devices',qty:LV_DEVICES.length,unit:'Nos',detail:''});
    if(typeof ARCH_WALLS!=='undefined')rows.push({category:'Architecture',item:'Walls',qty:ARCH_WALLS.length,unit:'Nos',detail:''});
    if(typeof ARCH_DOORS!=='undefined')rows.push({category:'Architecture',item:'Doors',qty:ARCH_DOORS.length,unit:'Nos',detail:''});
    if(typeof ARCH_WINDOWS!=='undefined')rows.push({category:'Architecture',item:'Windows',qty:ARCH_WINDOWS.length,unit:'Nos',detail:''});
    return{data:rows,fields:['category','item','qty','unit','detail'],labels:['Category','Item','Quantity','Unit','Details'],title:'Complete Project BOM',color:'#333'};
  }
  return{data:[],fields:[],labels:[],title:'Unknown',color:'#999'};
}

// ═══ SORT ═══
function _schSort(colIdx){
  if(_schHub.sortCol===colIdx)_schHub.sortDir=_schHub.sortDir==='asc'?'desc':'asc';
  else{_schHub.sortCol=colIdx;_schHub.sortDir='asc';}
  _schRenderTable();
}

// ═══ SEARCH ═══
function _schSearch(text){_schHub.searchText=text;_schRenderTable();}

// ═══ VIEW MODE ═══
function _schViewMode(mode,btn){
  document.querySelectorAll('#schToolbar button[id^="schV"]').forEach(function(b){b.classList.remove('st-act');});
  if(btn)btn.classList.add('st-act');
  _schRenderTable(mode);
}

function _schRefresh(){_schBuildSidebar();_schRenderTable();}

// ═══ PROPERTIES PANEL ═══
function _schToggleProps(){
  var panel=document.getElementById('schPropsPanel');if(!panel)return;
  _schHub.propsOpen=!_schHub.propsOpen;
  panel.classList.toggle('open');
  var btn=document.getElementById('schPropsBtn');if(btn)btn.classList.toggle('st-act');
}

function _schPropsTab(tab,btn){
  _schHub.propsTab=tab;
  document.querySelectorAll('.sch-props-tabs button').forEach(function(b){b.classList.remove('act');});
  if(btn)btn.classList.add('act');
  _schBuildPropsContent();
}

function _schBuildPropsContent(){
  var body=document.getElementById('schPropsBody');if(!body)return;
  var catKey=_schHub.activeCategory;
  var catDef=SCH_CATS[catKey]||BOQ_CATS[catKey];
  var tab=_schHub.propsTab;
  
  if(!catDef){body.innerHTML='<div style="color:#999;padding:10px">Select a schedule category first</div>';return;}
  
  var h='';
  
  if(tab==='fields'){
    h+='<div style="font-weight:700;color:#0D47A1;margin-bottom:6px;font-size:0.65rem">Select fields to include in schedule:</div>';
    h+='<div style="display:flex;flex-wrap:wrap;gap:4px">';
    catDef.fields.forEach(function(f,i){
      h+='<label style="display:flex;align-items:center;gap:3px;padding:3px 8px;background:#F5F5F5;border-radius:4px;cursor:pointer;font-size:0.56rem">';
      h+='<input type="checkbox" checked style="margin:0"> '+catDef.fieldLabels[i]+'</label>';
    });
    h+='</div>';
    h+='<div style="margin-top:8px;display:flex;gap:4px">';
    h+='<button onclick="document.querySelectorAll(\'#schPropsBody input[type=checkbox]\').forEach(function(c){c.checked=true})" style="padding:2px 8px;border:1px solid #ccc;border-radius:3px;background:#fff;cursor:pointer;font-size:0.52rem">✓ All</button>';
    h+='<button onclick="document.querySelectorAll(\'#schPropsBody input[type=checkbox]\').forEach(function(c){c.checked=false})" style="padding:2px 8px;border:1px solid #ccc;border-radius:3px;background:#fff;cursor:pointer;font-size:0.52rem">✕ None</button>';
    h+='</div>';
  }
  
  else if(tab==='filter'){
    h+='<div style="font-weight:700;color:#0D47A1;margin-bottom:6px;font-size:0.65rem">Filter rows:</div>';
    for(var fi=0;fi<3;fi++){
      h+='<div style="display:flex;gap:4px;align-items:center;margin-bottom:4px">';
      h+='<span style="width:30px;font-size:0.52rem;color:#666">'+(fi===0?'Filter:':'And:')+'</span>';
      h+='<select style="padding:2px 4px;border:1px solid #ccc;border-radius:3px;font-size:0.52rem;width:120px"><option>(none)</option>';
      catDef.fields.forEach(function(f,i){h+='<option value="'+f+'">'+catDef.fieldLabels[i]+'</option>';});
      h+='</select>';
      h+='<select style="padding:2px 4px;border:1px solid #ccc;border-radius:3px;font-size:0.52rem"><option>equals</option><option>not equals</option><option>contains</option><option>greater than</option><option>less than</option><option>begins with</option></select>';
      h+='<input type="text" placeholder="Value" style="padding:2px 4px;border:1px solid #ccc;border-radius:3px;font-size:0.52rem;width:100px">';
      h+='</div>';
    }
    h+='<button onclick="_schApplyFilter()" style="padding:3px 12px;background:#0D47A1;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.55rem;margin-top:4px">Apply Filter</button>';
  }
  
  else if(tab==='sorting'){
    h+='<div style="font-weight:700;color:#0D47A1;margin-bottom:6px;font-size:0.65rem">Sort by:</div>';
    h+='<div style="display:flex;gap:4px;align-items:center;margin-bottom:6px">';
    h+='<select id="schSortField" style="padding:2px 4px;border:1px solid #ccc;border-radius:3px;font-size:0.52rem;width:150px"><option value="">(none)</option>';
    catDef.fields.forEach(function(f,i){h+='<option value="'+i+'">'+catDef.fieldLabels[i]+'</option>';});
    h+='</select>';
    h+='<select id="schSortOrder" style="padding:2px 4px;border:1px solid #ccc;border-radius:3px;font-size:0.52rem"><option value="asc">Ascending</option><option value="desc">Descending</option></select>';
    h+='<button onclick="var sf=document.getElementById(\'schSortField\');var so=document.getElementById(\'schSortOrder\');if(sf.value){_schHub.sortCol=parseInt(sf.value);_schHub.sortDir=so.value;_schRenderTable();}" style="padding:2px 8px;background:#0D47A1;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.52rem">Apply</button>';
    h+='</div>';
    h+='<div style="font-weight:700;color:#0D47A1;margin-bottom:4px;margin-top:8px;font-size:0.65rem">Group by:</div>';
    h+='<select style="padding:2px 4px;border:1px solid #ccc;border-radius:3px;font-size:0.52rem;width:150px"><option>(none)</option>';
    catDef.fields.forEach(function(f,i){h+='<option value="'+f+'">'+catDef.fieldLabels[i]+'</option>';});
    h+='</select>';
    h+=' <label style="font-size:0.52rem;margin-left:8px"><input type="checkbox"> Show subtotals</label>';
  }
  
  else if(tab==='formatting'){
    h+='<div style="font-weight:700;color:#0D47A1;margin-bottom:6px;font-size:0.65rem">Column formatting:</div>';
    catDef.fields.forEach(function(f,i){
      h+='<div style="display:flex;gap:4px;align-items:center;margin-bottom:3px;font-size:0.52rem">';
      h+='<span style="width:120px;font-weight:600">'+catDef.fieldLabels[i]+':</span>';
      h+='<select style="padding:1px 3px;border:1px solid #ccc;border-radius:2px;font-size:0.5rem"><option>Left</option><option>Center</option><option>Right</option></select>';
      h+='<select style="padding:1px 3px;border:1px solid #ccc;border-radius:2px;font-size:0.5rem"><option>Normal</option><option>Bold</option><option>Italic</option></select>';
      h+='</div>';
    });
  }
  
  else if(tab==='appearance'){
    h+='<div style="font-weight:700;color:#0D47A1;margin-bottom:6px;font-size:0.65rem">Schedule appearance:</div>';
    h+='<div style="display:grid;grid-template-columns:120px 1fr;gap:4px;font-size:0.55rem">';
    h+='<span style="font-weight:600">Header Color:</span><input type="color" value="#0D47A1" style="width:40px;height:20px">';
    h+='<span style="font-weight:600">Row Height:</span><select style="padding:1px 3px;border:1px solid #ccc;border-radius:2px;font-size:0.5rem"><option>Compact</option><option>Normal</option><option>Spacious</option></select>';
    h+='<span style="font-weight:600">Font Size:</span><select style="padding:1px 3px;border:1px solid #ccc;border-radius:2px;font-size:0.5rem"><option>Small</option><option selected>Medium</option><option>Large</option></select>';
    h+='<span style="font-weight:600">Show Grid Lines:</span><label><input type="checkbox" checked> Yes</label>';
    h+='<span style="font-weight:600">Alternate Row Color:</span><label><input type="checkbox" checked> Yes</label>';
    h+='<span style="font-weight:600">Show Totals:</span><label><input type="checkbox" checked> Yes</label>';
    h+='</div>';
  }
  
  body.innerHTML=h;
}

function _schApplyFilter(){_schRenderTable();}

// ═══ NEW SCHEDULE WIZARD ═══
function _schNewSchedule(){
  var cats=Object.entries(SCH_CATS).concat(Object.entries(BOQ_CATS));
  var h='<div style="position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:500px;max-height:80vh;background:#fff;border:2px solid #0D47A1;border-radius:12px;box-shadow:0 12px 50px rgba(0,0,0,0.4);z-index:999999;font-family:Outfit;overflow:hidden" id="schNewWizard">';
  h+='<div style="background:linear-gradient(135deg,#0D47A1,#1976D2);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center">';
  h+='<h3 style="margin:0;font-size:0.85rem;font-weight:800">📋 New Schedule / BOQ</h3>';
  h+='<button onclick="document.getElementById(\'schNewWizard\').remove()" style="background:rgba(255,255,255,0.2);border:none;color:#fff;width:26px;height:26px;border-radius:50%;cursor:pointer;font-size:1rem">✕</button>';
  h+='</div>';
  h+='<div style="padding:12px;max-height:60vh;overflow-y:auto">';
  h+='<div style="font-weight:700;color:#333;font-size:0.7rem;margin-bottom:8px">Select schedule type to create:</div>';
  h+='<input type="text" placeholder="🔍 Search categories..." oninput="_schFilterWizard(this.value)" style="width:100%;padding:6px 10px;border:1px solid #ccc;border-radius:4px;font-size:0.65rem;font-family:Outfit;margin-bottom:8px;box-sizing:border-box">';
  h+='<div id="schWizardList">';
  
  var groups={};cats.forEach(function(pair){var g=pair[1].group;if(!groups[g])groups[g]=[];groups[g].push(pair);});
  for(var g2 in groups){
    h+='<div class="sch-wiz-group" style="margin-bottom:6px"><div style="font-weight:700;color:#0D47A1;font-size:0.62rem;padding:4px 8px;background:#E3F2FD;border-radius:4px">'+g2+'</div>';
    groups[g2].forEach(function(pair){
      var cnt=0;try{cnt=pair[1].getData().length;}catch(e){}
      h+='<div class="sch-wiz-item" onclick="document.getElementById(\'schNewWizard\').remove();_schSelectCategory(\''+pair[0]+'\')" style="padding:7px 12px;cursor:pointer;border-bottom:1px solid #f0f0f0;font-size:0.62rem;display:flex;align-items:center;gap:6px;transition:background 0.1s" onmouseenter="this.style.background=\'#E3F2FD\'" onmouseleave="this.style.background=\'\'">';
      h+='<span style="font-size:0.8rem">'+pair[1].icon+'</span>';
      h+='<span style="flex:1;font-weight:600">'+pair[1].name+'</span>';
      h+='<span style="background:#E0E0E0;padding:1px 6px;border-radius:8px;font-size:0.5rem;font-weight:700;color:#555">'+cnt+'</span>';
      h+='</div>';
    });
    h+='</div>';
  }
  
  h+='</div></div></div>';
  document.body.insertAdjacentHTML('beforeend',h);
}

function _schFilterWizard(text){
  var items=document.querySelectorAll('#schWizardList .sch-wiz-item');
  items.forEach(function(el){el.style.display=el.textContent.toLowerCase().indexOf(text.toLowerCase())>=0?'flex':'none';});
}

// ═══ EXPORT FUNCTIONS ═══
function _schExportXL(){
  var catKey=_schHub.activeCategory;if(!catKey){alert('Select a schedule first');return;}
  var catDef=SCH_CATS[catKey]||BOQ_CATS[catKey];
  var isBOM=catKey.indexOf('bom_')===0;
  var data,fields,labels,title;
  if(isBOM){var b=_schGetBOMData(catKey);data=b.data;fields=b.fields;labels=b.labels;title=b.title;}
  else if(catDef){data=catDef.getData();fields=catDef.fields;labels=catDef.fieldLabels;title=catDef.name;}
  else{alert('Unknown category');return;}
  
  if(typeof XLSX==='undefined'){alert('XLSX library not loaded');return;}
  var wb=XLSX.utils.book_new();
  var rows=[[title+' — MAARS TECH ENGINEERS'],[new Date().toLocaleString()],[],labels];
  data.forEach(function(r){var row=[];fields.forEach(function(f){row.push(r[f]||'');});rows.push(row);});
  // Totals
  var totRow=['TOTAL'];for(var i=1;i<fields.length;i++){var f2=fields[i];var allN=data.length>0&&data.every(function(r){return typeof r[f2]==='number';});
    if(allN){var s=0;data.forEach(function(r){s+=(r[f2]||0);});totRow.push(Math.round(s*100)/100);}else totRow.push('');}
  rows.push(totRow);
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(rows),title.substring(0,30));
  XLSX.writeFile(wb,title.replace(/[^a-zA-Z0-9]/g,'_')+'_'+new Date().toISOString().slice(0,10)+'.xlsx');
}

function _schExportPDF(){
  var catKey=_schHub.activeCategory;if(!catKey){alert('Select a schedule first');return;}
  var catDef=SCH_CATS[catKey]||BOQ_CATS[catKey];
  var isBOM=catKey.indexOf('bom_')===0;
  var data,fields,labels,title;
  if(isBOM){var b=_schGetBOMData(catKey);data=b.data;fields=b.fields;labels=b.labels;title=b.title;}
  else if(catDef){data=catDef.getData();fields=catDef.fields;labels=catDef.fieldLabels;title=catDef.name;}
  else return;
  
  if(typeof jspdf==='undefined'&&typeof window.jspdf==='undefined'){alert('jsPDF not loaded');return;}
  var jsPDF2=(window.jspdf||jspdf).jsPDF;var doc=new jsPDF2('landscape');
  doc.setFontSize(12);doc.setTextColor(13,71,161);doc.text('MAARS TECH ENGINEERS',14,10);
  doc.setFontSize(8);doc.setTextColor(80,80,80);doc.text(new Date().toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),283,10,{align:'right'});
  doc.setFontSize(11);doc.setTextColor(0,0,0);doc.text(title,14,17);
  doc.setFontSize(7);doc.setTextColor(120,120,120);doc.text('Rev: '+(typeof _boqRevision!=='undefined'?_boqRevision:'R0'),14,22);
  var body=data.map(function(r){return fields.map(function(f){var v=r[f];if(typeof v==='number'&&v!==Math.floor(v))return v.toFixed(2);return String(v||'');});});
  doc.autoTable({startY:22,head:[labels],body:body,theme:'striped',headStyles:{fillColor:[13,71,161],fontSize:5.5},styles:{fontSize:5}});
  var pageCount=doc.internal.getNumberOfPages();for(var pg=1;pg<=pageCount;pg++){doc.setPage(pg);doc.setFontSize(6);doc.setTextColor(120,120,120);doc.text('Developed by MAARS TECH ENGINEERS | MEP Design Studio V9.22 | '+new Date().toLocaleDateString('en-IN'),148,doc.internal.pageSize.getHeight()-5,{align:'center'});}
  doc.save(title.replace(/[^a-zA-Z0-9]/g,'_')+'_'+new Date().toISOString().slice(0,10)+'.pdf');
}

function _schExportCSV(){
  var catKey=_schHub.activeCategory;if(!catKey)return;
  var catDef=SCH_CATS[catKey]||BOQ_CATS[catKey];
  var isBOM=catKey.indexOf('bom_')===0;
  var data,fields,labels;
  if(isBOM){var b=_schGetBOMData(catKey);data=b.data;fields=b.fields;labels=b.labels;}
  else if(catDef){data=catDef.getData();fields=catDef.fields;labels=catDef.fieldLabels;}
  else return;
  
  var csv=labels.join(',')+'\n';
  data.forEach(function(r){csv+=fields.map(function(f){var v=r[f];return '"'+String(v||'').replace(/"/g,'""')+'"';}).join(',')+'\n';});
  var blob=new Blob([csv],{type:'text/csv'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='schedule.csv';a.click();
}

function _schPrint(){
  var wrap=document.getElementById('schTableWrap');if(!wrap)return;
  var w=window.open('','_blank');
  w.document.write('<html><head><title>Schedule — MAARS TECH ENGINEERS</title><style>body{font-family:Arial;font-size:10px}table{border-collapse:collapse;width:100%}th{background:#0D47A1;color:#fff;padding:4px 6px;text-align:left;font-size:9px}td{padding:3px 6px;border-bottom:1px solid #ddd;font-size:9px}tr:nth-child(even){background:#f5f5f5}.sch-total-row{background:#c8e6c9;font-weight:700}</style></head><body>');
  w.document.write('<h2 style="color:#0D47A1">'+(_schHub.activeCategory||'Schedule')+' — MAARS TECH ENGINEERS</h2>');
  w.document.write('<p style="color:#666;font-size:9px">'+new Date().toLocaleString()+'</p>');
  w.document.write(wrap.innerHTML);
  w.document.write('</body></html>');w.document.close();w.print();
}

console.log('✅ Centralized Schedule/BOQ/BOM Hub loaded — Better than Revit');

// ═══════════════════════════════════════════════════════════════════════════════
// WALL FINISH MANAGER — Assign Paint / Wallpaper / Cladding per Wall
// Supports individual wall + bulk assignment for all similar
// ═══════════════════════════════════════════════════════════════════════════════

var WALL_FINISH_DB={
  // ─── PAINT ───
  P_EMUL_INT:{name:'Interior Emulsion',cat:'Paint',type:'paint',coats:2,coverage:12,drying:4,method:'Brush/Roller',brand:'Asian/Berger',color:'#FFFDE7',rate:45,code:'IS 5411'},
  P_EMUL_EXT:{name:'Exterior Emulsion',cat:'Paint',type:'paint',coats:2,coverage:10,drying:4,method:'Roller/Spray',brand:'Asian/Dulux',color:'#FFF3E0',rate:65,code:'IS 5411'},
  P_PRIMER:{name:'Cement Primer',cat:'Paint',type:'paint',coats:1,coverage:14,drying:6,method:'Brush/Roller',brand:'Asian/Berger',color:'#F5F5F5',rate:25,code:'IS 5411'},
  P_ENAMEL:{name:'Enamel Paint',cat:'Paint',type:'paint',coats:2,coverage:10,drying:8,method:'Brush',brand:'Nerolac/Berger',color:'#E3F2FD',rate:65,code:'IS 2932'},
  P_PUTTY:{name:'Wall Putty',cat:'Paint',type:'paint',coats:2,coverage:16,drying:4,method:'Putty Blade',brand:'Birla/JK',color:'#FFFFFF',rate:35,code:'IS 5411'},
  P_TEXTURE:{name:'Texture Paint',cat:'Paint',type:'paint',coats:1,coverage:6,drying:24,method:'Roller/Trowel',brand:'Asian/Nippon',color:'#EFEBE9',rate:85,code:'Proprietary'},
  P_EPOXY:{name:'Epoxy Paint',cat:'Paint',type:'paint',coats:2,coverage:8,drying:12,method:'Airless Spray/Roller',brand:'Shalimar/Jotun',color:'#B3E5FC',rate:120,code:'IS 7118'},
  P_DISTEMPER:{name:'Distemper',cat:'Paint',type:'paint',coats:2,coverage:8,drying:4,method:'Brush',brand:'Asian/Berger',color:'#FFF9C4',rate:20,code:'IS 428'},
  P_DAMP:{name:'Damp-Proof Paint',cat:'Paint',type:'paint',coats:2,coverage:6,drying:12,method:'Brush/Roller',brand:'Dr Fixit/Pidilite',color:'#E8F5E9',rate:150,code:'IS 2645'},
  P_FIRE:{name:'Fire Retardant Paint',cat:'Paint',type:'paint',coats:2,coverage:8,drying:8,method:'Airless Spray',brand:'Jotun/Hempel',color:'#FFEBEE',rate:250,code:'IS 5765'},
  P_ANTIFUNG:{name:'Anti-Fungal Paint',cat:'Paint',type:'paint',coats:2,coverage:10,drying:4,method:'Roller',brand:'Asian/Dulux',color:'#E8EAF6',rate:75,code:'IS 5411'},
  // ─── WALLPAPER ───
  WP_VINYL:{name:'Vinyl Wallpaper',cat:'Wallpaper',type:'wallpaper',rollW:0.53,rollL:10.05,coverage:5.3,wastage:15,method:'Paste Application',brand:'Nilaya/Marshalls',color:'#F3E5F5',rate:180,code:'IS 15887',texture:'Smooth Vinyl'},
  WP_NONWOVEN:{name:'Non-Woven Wallpaper',cat:'Wallpaper',type:'wallpaper',rollW:0.53,rollL:10.05,coverage:5.3,wastage:10,method:'Paste-the-Wall',brand:'D\\u0027Decor/Nilaya',color:'#FCE4EC',rate:250,code:'IS 15887',texture:'Fabric-like'},
  WP_TEXTILE:{name:'Textile/Fabric Wallpaper',cat:'Wallpaper',type:'wallpaper',rollW:0.53,rollL:10.05,coverage:5.3,wastage:15,method:'Paste Application',brand:'Nilaya/Cole&Son',color:'#FFF8E1',rate:450,code:'IS 15887',texture:'Woven Fabric'},
  WP_PAPER:{name:'Paper Wallpaper',cat:'Wallpaper',type:'wallpaper',rollW:0.53,rollL:10.05,coverage:5.3,wastage:12,method:'Paste Application',brand:'Asian/Nilaya',color:'#E8F5E9',rate:120,code:'IS 15887',texture:'Printed Paper'},
  WP_BAMBOO:{name:'Bamboo/Natural Wallpaper',cat:'Wallpaper',type:'wallpaper',rollW:0.91,rollL:5.5,coverage:5.0,wastage:20,method:'Adhesive Bond',brand:'Nilaya/Import',color:'#EFEBE9',rate:650,code:'IS 15887',texture:'Natural Bamboo/Grass'},
  WP_FOIL:{name:'Metallic Foil Wallpaper',cat:'Wallpaper',type:'wallpaper',rollW:0.53,rollL:10.05,coverage:5.3,wastage:15,method:'Paste-the-Wall',brand:'D\\u0027Decor',color:'#FFF9C4',rate:550,code:'IS 15887',texture:'Metallic Foil'},
  WP_3D:{name:'3D/Textured Wallpaper',cat:'Wallpaper',type:'wallpaper',rollW:0.53,rollL:10.05,coverage:5.3,wastage:18,method:'Paste Application',brand:'Asian/Nilaya',color:'#E0E0E0',rate:350,code:'IS 15887',texture:'3D Embossed'},
  WP_MURAL:{name:'Custom Mural / Photo Wallpaper',cat:'Wallpaper',type:'wallpaper',rollW:1.0,rollL:3.0,coverage:3.0,wastage:5,method:'Paste Application',brand:'Custom Print',color:'#E1F5FE',rate:800,code:'IS 15887',texture:'Digital Print'},
  WP_PEEL:{name:'Peel & Stick Wallpaper',cat:'Wallpaper',type:'wallpaper',rollW:0.53,rollL:10.0,coverage:5.3,wastage:10,method:'Self-Adhesive',brand:'RoomMates/Amazon',color:'#F1F8E9',rate:200,code:'IS 15887',texture:'Self-Adhesive Vinyl'},
  // ─── CLADDING ───
  CL_STONE:{name:'Stone Cladding',cat:'Cladding',type:'cladding',thk:20,material:'Natural Stone',method:'Mortar Bond',color:'#D7CCC8',rate:1200,code:'IS 1130'},
  CL_WOOD:{name:'Wood Panel Cladding',cat:'Cladding',type:'cladding',thk:18,material:'Engineered Wood/Veneer',method:'Screw-Fix to Batten',color:'#D7CCC8',rate:900,code:'IS 4021'},
  CL_WPC:{name:'WPC Panel',cat:'Cladding',type:'cladding',thk:8,material:'Wood-Polymer Composite',method:'Clip & Lock',color:'#BCAAA4',rate:650,code:'Proprietary'},
  CL_TILE:{name:'Wall Tile / Ceramic',cat:'Cladding',type:'cladding',thk:8,material:'Ceramic/Porcelain Tile',method:'Tile Adhesive',color:'#CFD8DC',rate:550,code:'IS 13006'},
  CL_HPL:{name:'HPL Panel',cat:'Cladding',type:'cladding',thk:6,material:'High-Pressure Laminate',method:'Adhesive/Mechanical',color:'#ECEFF1',rate:750,code:'IS 2046'},
  CL_ACP:{name:'ACP Panel',cat:'Cladding',type:'cladding',thk:4,material:'Aluminium Composite',method:'Rivet to Frame',color:'#B0BEC5',rate:1100,code:'IS 15477'},
  CL_GLASS:{name:'Glass Cladding',cat:'Cladding',type:'cladding',thk:12,material:'Toughened Glass',method:'Spider/Point Fix',color:'rgba(135,206,250,0.3)',rate:2500,code:'IS 2553'},
  // ─── VENEER / LAMINATE ───
  VN_TEAK:{name:'Teak Veneer',cat:'Veneer',type:'veneer',thk:1,material:'Natural Teak Veneer on MDF/Ply',method:'Adhesive Bond + PU Polish',color:'#D2A679',rate:450,code:'IS 1328',grain:'Straight/Cross',finish:'PU Polish/Melamine',substrate:'18mm BWR Ply'},
  VN_WALNUT:{name:'Walnut Veneer',cat:'Veneer',type:'veneer',thk:1,material:'American Walnut Veneer on MDF',method:'Adhesive Bond + PU Polish',color:'#5C4033',rate:650,code:'IS 1328',grain:'Straight',finish:'PU Polish',substrate:'18mm MDF'},
  VN_OAK:{name:'Oak Veneer',cat:'Veneer',type:'veneer',thk:1,material:'European Oak Veneer on MDF/Ply',method:'Adhesive Bond + Lacquer',color:'#C4A57B',rate:550,code:'IS 1328',grain:'Quarter Sawn',finish:'Lacquer/PU',substrate:'18mm BWR Ply'},
  VN_MAPLE:{name:'Maple Veneer',cat:'Veneer',type:'veneer',thk:0.6,material:'Maple Veneer on MDF',method:'Adhesive Bond + Polish',color:'#FFE4B5',rate:500,code:'IS 1328',grain:'Straight/Birds Eye',finish:'PU Polish',substrate:'18mm MDF'},
  VN_CHERRY:{name:'Cherry Veneer',cat:'Veneer',type:'veneer',thk:0.6,material:'American Cherry Veneer on MDF',method:'Adhesive Bond + Polish',color:'#B5651D',rate:600,code:'IS 1328',grain:'Straight',finish:'PU Polish/Lacquer',substrate:'18mm MDF'},
  VN_ROSEWOOD:{name:'Rosewood Veneer',cat:'Veneer',type:'veneer',thk:1,material:'Indian Rosewood Veneer on Ply',method:'Adhesive Bond + French Polish',color:'#5A3A22',rate:850,code:'IS 1328',grain:'Straight/Ribbon',finish:'French Polish',substrate:'18mm BWR Ply'},
  VN_EBONY:{name:'Ebony Veneer',cat:'Veneer',type:'veneer',thk:0.6,material:'Reconstituted Ebony Veneer',method:'Adhesive Bond + Lacquer',color:'#2C1A0E',rate:950,code:'IS 1328',grain:'Straight',finish:'Lacquer',substrate:'18mm MDF'},
  VN_RECON:{name:'Reconstituted Veneer',cat:'Veneer',type:'veneer',thk:0.6,material:'Engineered Reconstituted Veneer',method:'Adhesive Bond',color:'#C8B078',rate:350,code:'IS 1328',grain:'Uniform Pattern',finish:'PU/Lacquer',substrate:'18mm MDF/Ply'},
  VN_BAMBOO:{name:'Bamboo Veneer',cat:'Veneer',type:'veneer',thk:1,material:'Natural Bamboo Veneer Sheet',method:'Adhesive Bond',color:'#D4C89A',rate:400,code:'Proprietary',grain:'Horizontal/Vertical',finish:'Lacquer/Oil',substrate:'18mm BWR Ply'},
  VN_SMOKED_OAK:{name:'Smoked Oak Veneer',cat:'Veneer',type:'veneer',thk:1,material:'Smoked/Fumed European Oak',method:'Adhesive Bond + Polish',color:'#6B4423',rate:700,code:'IS 1328',grain:'Crown Cut',finish:'PU Polish',substrate:'18mm MDF'},
  VN_LAMINATE:{name:'Decorative Laminate (HPL)',cat:'Veneer',type:'veneer',thk:1,material:'HPL Sunmica/Formica Sheet',method:'Adhesive Bond',color:'#E8D8C0',rate:250,code:'IS 2046',grain:'Various',finish:'Matt/Gloss',substrate:'18mm Ply/MDF'},
  VN_CHARCOAL:{name:'Charcoal Veneer',cat:'Veneer',type:'veneer',thk:0.6,material:'Charcoal Stained Oak Veneer',method:'Adhesive Bond + Lacquer',color:'#3C3C3C',rate:750,code:'IS 1328',grain:'Straight',finish:'Matt Lacquer',substrate:'18mm MDF'},
  // ─── BOARD / SUBSTRATE SURFACES ───
  BD_GYPSUM_12:{name:'Gypsum Board 12.5mm',cat:'Board Surface',type:'board',thk:12.5,material:'Standard Gypsum Plasterboard',method:'Screw to GI Stud/Batten',color:'#FFF8E7',rate:85,code:'IS 2095 / ASTM C1396',finish:'Tape+Plaster+Paint',substrate:'GI Stud'},
  BD_GYPSUM_MR:{name:'MR Gypsum Board 12.5mm',cat:'Board Surface',type:'board',thk:12.5,material:'Moisture Resistant Gypsum Board',method:'Screw to GI Stud',color:'#E8F5E9',rate:120,code:'IS 2095',finish:'WP Primer+Paint',substrate:'GI Stud'},
  BD_GYPSUM_FR:{name:'Fire Rated Gypsum 15mm',cat:'Board Surface',type:'board',thk:15,material:'Fire Resistant Gypsum Board',method:'Screw to GI Stud',color:'#FFF3E0',rate:140,code:'IS 2095 / BS 476',finish:'FR Tape+Plaster+Paint',substrate:'GI Stud'},
  BD_GYPSUM_DBL:{name:'Double Gypsum 2×12.5mm',cat:'Board Surface',type:'board',thk:25,material:'2-Layer Standard Gypsum Board',method:'Screw to GI Stud',color:'#FFF5E0',rate:150,code:'IS 2095',finish:'Tape+Plaster+Paint',substrate:'GI Stud'},
  BD_BISON:{name:'Bison Panel 12mm',cat:'Board Surface',type:'board',thk:12,material:'Bison Cement Bonded Particle Board',method:'Screw to Frame/Direct',color:'#D7CCC8',rate:110,code:'IS 14276',finish:'Primer+Paint/Tile',substrate:'GI Stud/Wood'},
  BD_BISON_18:{name:'Bison Panel 18mm',cat:'Board Surface',type:'board',thk:18,material:'Bison Panel 18mm (Structural)',method:'Screw to Frame',color:'#BCAAA4',rate:160,code:'IS 14276',finish:'Primer+Paint/Tile/Veneer',substrate:'GI/Wood Frame'},
  BD_CEMENT_6:{name:'Cement Board 6mm',cat:'Board Surface',type:'board',thk:6,material:'Fibre Cement Board (Hardi/Eterboard)',method:'Screw to Stud',color:'#E0E0E0',rate:75,code:'IS 14862 / ASTM C1288',finish:'Paint/Tile',substrate:'GI Stud'},
  BD_CEMENT_8:{name:'Cement Board 8mm',cat:'Board Surface',type:'board',thk:8,material:'Fibre Cement Board 8mm',method:'Screw to Stud',color:'#D0D0D0',rate:95,code:'IS 14862',finish:'Paint/Tile/WP',substrate:'GI Stud'},
  BD_CEMENT_12:{name:'Cement Board 12mm',cat:'Board Surface',type:'board',thk:12,material:'Fibre Cement Board 12mm',method:'Screw to Stud/Direct',color:'#C0C0C0',rate:130,code:'IS 14862',finish:'Paint/Tile/Cladding',substrate:'GI Stud'},
  BD_MDF_6:{name:'MDF Board 6mm',cat:'Board Surface',type:'board',thk:6,material:'Medium Density Fibreboard 6mm',method:'Adhesive/Brad Nail',color:'#DEB887',rate:55,code:'IS 12406',finish:'Veneer/Laminate/Paint',substrate:'Direct/Batten'},
  BD_MDF_12:{name:'MDF Board 12mm',cat:'Board Surface',type:'board',thk:12,material:'Medium Density Fibreboard 12mm',method:'Screw/Adhesive',color:'#D2B48C',rate:80,code:'IS 12406',finish:'Veneer/Laminate/Paint',substrate:'Direct/Batten'},
  BD_MDF_18:{name:'MDF Board 18mm',cat:'Board Surface',type:'board',thk:18,material:'Medium Density Fibreboard 18mm',method:'Screw/Adhesive',color:'#C8A882',rate:110,code:'IS 12406',finish:'Veneer/Laminate/Paint/PU',substrate:'Frame/Direct'},
  BD_MDF_HDF:{name:'HDF Board 3mm',cat:'Board Surface',type:'board',thk:3,material:'High Density Fibreboard 3mm',method:'Adhesive/Staple',color:'#B8986C',rate:45,code:'IS 12406',finish:'Laminate/Paint',substrate:'Backing Panel'},
  BD_PLY_12:{name:'Plywood 12mm (BWR)',cat:'Board Surface',type:'board',thk:12,material:'12mm BWR Grade Plywood',method:'Screw/Nail',color:'#C4A57B',rate:120,code:'IS 303 / IS 710',finish:'Veneer/Laminate/Paint',substrate:'Frame'},
  BD_PLY_18:{name:'Plywood 18mm (BWR)',cat:'Board Surface',type:'board',thk:18,material:'18mm BWR Grade Plywood',method:'Screw/Nail',color:'#B89560',rate:170,code:'IS 303 / IS 710',finish:'Veneer/Laminate/Paint/PU',substrate:'Frame/Direct'},
  BD_PLY_MARINE:{name:'Marine Plywood 18mm',cat:'Board Surface',type:'board',thk:18,material:'18mm Marine Grade Plywood (BWP)',method:'Screw/Adhesive',color:'#A08550',rate:250,code:'IS 710',finish:'Veneer/Paint/Epoxy',substrate:'Frame/Direct'},
  BD_PLY_FLEXI:{name:'Flexi Plywood 5mm',cat:'Board Surface',type:'board',thk:5,material:'5mm Flexible Bending Plywood',method:'Adhesive + Support',color:'#D4B88C',rate:90,code:'IS 303',finish:'Veneer/Laminate',substrate:'Curved Frame'},
  BD_PARTICLE:{name:'Particle Board 18mm',cat:'Board Surface',type:'board',thk:18,material:'Pre-laminated Particle Board',method:'Screw/Cam Lock',color:'#C0A880',rate:65,code:'IS 3087',finish:'Pre-Laminated/HPL',substrate:'Frame'},
  BD_BLOCK_BOARD:{name:'Block Board 18mm',cat:'Board Surface',type:'board',thk:18,material:'18mm Block Board (Softwood Core)',method:'Screw/Nail',color:'#C8B078',rate:150,code:'IS 1659',finish:'Veneer/Paint/Laminate',substrate:'Frame'},
  BD_WPC:{name:'WPC Board 18mm',cat:'Board Surface',type:'board',thk:18,material:'Wood Polymer Composite Board',method:'Screw/Adhesive',color:'#BCAAA4',rate:200,code:'Proprietary',finish:'Paint/Laminate/Veneer',substrate:'Frame/Direct'},
  BD_PVC_FOAM:{name:'PVC Foam Board 8mm',cat:'Board Surface',type:'board',thk:8,material:'PVC Closed-Cell Foam Board',method:'Adhesive/Screw',color:'#F5F5F5',rate:60,code:'Proprietary',finish:'Paint/Vinyl Wrap',substrate:'Direct/Frame'},
  BD_CALCIUM_SIL:{name:'Calcium Silicate 6mm',cat:'Board Surface',type:'board',thk:6,material:'Calcium Silicate Board (Fire Rated)',method:'Screw to Stud',color:'#E8E8E0',rate:130,code:'ASTM E136',finish:'Paint',substrate:'GI Stud'},
  BD_MAGNESIUM:{name:'Magnesium Oxide Board 9mm',cat:'Board Surface',type:'board',thk:9,material:'MgO Board (Fire+Water Resistant)',method:'Screw to Stud',color:'#E0E8E0',rate:150,code:'ASTM E136 / EN 13501',finish:'Paint/Tile/Veneer',substrate:'GI Stud'},
  BD_ACRYLIC:{name:'Acrylic Solid Surface 12mm',cat:'Board Surface',type:'board',thk:12,material:'Acrylic Solid Surface (Corian-type)',method:'Adhesive/Mechanical',color:'#F8F8F8',rate:850,code:'Proprietary',finish:'Integral/Polished',substrate:'Plywood Support'},
  BD_COMPACT_HPL:{name:'Compact HPL 12mm',cat:'Board Surface',type:'board',thk:12,material:'Compact High-Pressure Laminate',method:'Mechanical/Adhesive',color:'#D0C8B8',rate:450,code:'IS 2046',finish:'Integral Color',substrate:'Bracket/Frame'},
  BD_BAKELITE:{name:'Bakelite Sheet 6mm',cat:'Board Surface',type:'board',thk:6,material:'Phenolic Resin Bakelite Sheet',method:'Screw/Bolt',color:'#8B4513',rate:180,code:'IS 2036',finish:'Factory',substrate:'Frame'},
  // ─── NONE ───
  NONE:{name:'No Finish (Exposed)',cat:'None',type:'none',rate:0}
};


// ═══════════════════════════════════════════════════════════════════════════════
// ARCH FINISH PANEL — Auto-opens when wall/partition selected
// Docked right side — Paint / Wallpaper / Cladding assignment per side
// ═══════════════════════════════════════════════════════════════════════════════

function archOpenFinishPanel(wall){
  if(!wall)return;
  var existing=document.getElementById('archFinishPanel');
  if(existing){_afpPopulate(wall);existing.classList.add('vis');return;}
  
  // Build panel HTML
  var h='<div id="archFinishPanel" class="afp vis">';
  h+='<div class="afp-hdr"><div><div class="afp-title">🎨 Wall Finish</div><div class="afp-sub" id="afpWallInfo">—</div></div>';
  h+='<button class="afp-close" onclick="archCloseFinishPanel()">✕</button></div>';
  h+='<div class="afp-body" id="afpBody">';
  
  // Current finish preview
  h+='<div id="afpCurPreview"></div>';

  // ─── WALL CATEGORY (HVAC) ───
  h+='<div class="afp-row" style="margin-bottom:6px;"><span class="afp-lbl">Wall Category (HVAC):</span><select class="afp-sel" id="afpWallCat" onchange="_afpWallCatChange()">';
  h+='<option value="External">External</option><option value="Internal">Internal</option><option value="Partition">Partition</option></select>';
  h+='<span id="afpWallCatHint" style="font-size:.42rem;color:#888;margin-left:6px;">Affects cooling load calculation</span></div>';

  // ─── SIDE A ───
  h+='<div class="afp-section"><div class="afp-sec-hdr" onclick="this.nextElementSibling.style.display=this.nextElementSibling.style.display===\'none\'?\'block\':\'none\'">Side A (Left / Interior) <span style="font-size:.7rem">▾</span></div>';
  h+='<div class="afp-sec-body">';
  h+='<div class="afp-row"><span class="afp-lbl">Category:</span><select class="afp-sel" id="afpCatA" onchange="_afpCatChange(\'A\')"><option value="">— None —</option><option value="Paint">🎨 Paint</option><option value="Wallpaper">🖼️ Wallpaper</option><option value="Cladding">🧱 Cladding</option><option value="Veneer">🪵 Veneer / Laminate</option><option value="Board Surface">📋 Board / Substrate</option></select></div>';
  h+='<div class="afp-row"><span class="afp-lbl">Finish:</span><select class="afp-sel" id="afpFinishA" onchange="_afpFinishChange(\'A\')"><option value="">— Select category first —</option></select></div>';
  h+='<div class="afp-row"><span class="afp-lbl">Shade:</span><input class="afp-input" id="afpShadeA" value="As Spec" placeholder="Color/Shade name"></div>';
  h+='<div id="afpDetailA" style="font-size:.48rem;color:#888;padding:2px 0"></div>';
  h+='</div></div>';
  
  // ─── SAME BOTH SIDES ───
  h+='<label class="afp-chk" style="padding:5px 0;margin:0 2px"><input type="checkbox" id="afpSameBoth" onchange="_afpSyncSides()" checked> Apply same finish to both sides</label>';
  
  // ─── SIDE B ───
  h+='<div class="afp-section" id="afpSideBSection"><div class="afp-sec-hdr" onclick="this.nextElementSibling.style.display=this.nextElementSibling.style.display===\'none\'?\'block\':\'none\'">Side B (Right / Exterior) <span style="font-size:.7rem">▾</span></div>';
  h+='<div class="afp-sec-body">';
  h+='<div class="afp-row"><span class="afp-lbl">Category:</span><select class="afp-sel" id="afpCatB" onchange="_afpCatChange(\'B\')"><option value="">— None —</option><option value="Paint">🎨 Paint</option><option value="Wallpaper">🖼️ Wallpaper</option><option value="Cladding">🧱 Cladding</option><option value="Veneer">🪵 Veneer / Laminate</option><option value="Board Surface">📋 Board / Substrate</option></select></div>';
  h+='<div class="afp-row"><span class="afp-lbl">Finish:</span><select class="afp-sel" id="afpFinishB" onchange="_afpFinishChange(\'B\')"><option value="">— Select category first —</option></select></div>';
  h+='<div class="afp-row"><span class="afp-lbl">Shade:</span><input class="afp-input" id="afpShadeB" value="As Spec" placeholder="Color/Shade name"></div>';
  h+='<div id="afpDetailB" style="font-size:.48rem;color:#888;padding:2px 0"></div>';
  h+='</div></div>';
  
  // ─── BULK OPTION ───
  h+='<div class="afp-section"><div class="afp-sec-hdr" onclick="this.nextElementSibling.style.display=this.nextElementSibling.style.display===\'none\'?\'block\':\'none\'">⚡ Bulk Apply <span style="font-size:.7rem">▸</span></div>';
  h+='<div class="afp-sec-body" style="display:none">';
  h+='<label class="afp-chk"><input type="checkbox" id="afpBulkAll"> Apply to ALL similar walls/partitions</label>';
  h+='<div id="afpBulkInfo" style="font-size:.48rem;color:#888;padding:2px 0"></div>';
  h+='</div></div>';
  
  h+='</div>'; // end afp-body
  
  // ─── BUTTONS ───
  h+='<div class="afp-btn-row">';
  h+='<button class="afp-btn afp-btn-apply" onclick="_afpApplyFinish()">✅ Apply</button>';
  h+='<button class="afp-btn afp-btn-clear" onclick="_afpClearFinish()">✕ Clear</button>';
  h+='<button class="afp-btn afp-btn-close" style="margin-left:auto" onclick="archCloseFinishPanel()">Close</button>';
  h+='</div>';
  
  h+='</div>'; // end panel
  document.body.insertAdjacentHTML('beforeend',h);
  _afpPopulate(wall);
}

function archCloseFinishPanel(){
  var p=document.getElementById('archFinishPanel');
  if(p)p.classList.remove('vis');
}

// ─── Populate panel with wall data ───
function _afpPopulate(wall){
  window._afpWall=wall;
  var p=wall.props||{};
  var isPartition=(p.type==='partition');
  var typeName=isPartition?'Partition':'Wall';
  var info=wall.tag+' — '+(p.name||typeName)+' '+(p.thk||230)+'mm × '+(wall.lenM||0).toFixed(2)+'m';
  var el=document.getElementById('afpWallInfo');if(el)el.textContent=info;
  
  // Title
  var titleEl=document.querySelector('#archFinishPanel .afp-title');
  if(titleEl)titleEl.textContent=isPartition?'┃ Partition Finish':'🎨 Wall Finish';
  
  // Show/hide Side B based on same-both checkbox
  _afpToggleSideB();
  
  // Load existing finishes
  var fA=p.finishSideA||null;
  var fB=p.finishSideB||null;
  
  // Side A
  if(fA&&fA.cat){
    document.getElementById('afpCatA').value=fA.cat;
    _afpCatChange('A');
    document.getElementById('afpFinishA').value=fA.key||'';
    document.getElementById('afpShadeA').value=fA.shade||'As Spec';
    _afpFinishChange('A');
  }else{
    document.getElementById('afpCatA').value='';
    document.getElementById('afpFinishA').innerHTML='<option value="">— Select category first —</option>';
    document.getElementById('afpShadeA').value='As Spec';
    document.getElementById('afpDetailA').textContent='';
  }
  
  // Side B
  if(fB&&fB.cat){
    document.getElementById('afpCatB').value=fB.cat;
    _afpCatChange('B');
    document.getElementById('afpFinishB').value=fB.key||'';
    document.getElementById('afpShadeB').value=fB.shade||'As Spec';
    _afpFinishChange('B');
  }else{
    document.getElementById('afpCatB').value='';
    document.getElementById('afpFinishB').innerHTML='<option value="">— Select category first —</option>';
    document.getElementById('afpShadeB').value='As Spec';
    document.getElementById('afpDetailB').textContent='';
  }
  
  // Wall category for HVAC
  var catEl=document.getElementById('afpWallCat');
  if(catEl)catEl.value=p.cat||'External';

  // Check if both sides same
  var same=(!fA&&!fB)||(fA&&fB&&fA.key===fB.key&&fA.shade===fB.shade);
  document.getElementById('afpSameBoth').checked=same;
  _afpToggleSideB();
  
  // Current preview
  _afpUpdatePreview();
  
  // Bulk info
  var simCount=ARCH_WALLS.filter(function(w2){return(w2.props||{}).type===(p.type||'wall')&&(w2.props||{}).thk===(p.thk||230);}).length;
  var bulkInfo=document.getElementById('afpBulkInfo');
  if(bulkInfo)bulkInfo.textContent=simCount+' '+typeName.toLowerCase()+'s of same type ('+(p.thk||230)+'mm '+((p.name||'').split(' ')[0]||typeName)+')';
  document.getElementById('afpBulkAll').checked=false;
}

function _afpToggleSideB(){
  var sec=document.getElementById('afpSideBSection');
  if(!sec)return;
  var same=document.getElementById('afpSameBoth').checked;
  sec.style.opacity=same?'0.35':'1';
  sec.style.pointerEvents=same?'none':'auto';
}

// ─── Category dropdown change → populate finish dropdown ───
function _afpCatChange(side){
  var cat=document.getElementById('afpCat'+side).value;
  var sel=document.getElementById('afpFinish'+side);
  sel.innerHTML='<option value="">— Select —</option>';
  
  if(!cat){document.getElementById('afpDetail'+side).textContent='';return;}
  
  for(var k in WALL_FINISH_DB){
    var f=WALL_FINISH_DB[k];
    if(f.cat!==cat)continue;
    var opt=document.createElement('option');opt.value=k;
    var label=f.name;
    if(f.type==='paint')label+=' ('+f.coats+' coat'+(f.coats>1?'s':'')+', ₹'+f.rate+'/m²)';
    else if(f.type==='wallpaper')label+=' ('+f.texture+', ₹'+f.rate+'/m²)';
    else if(f.type==='cladding')label+=' ('+f.material+', ₹'+f.rate+'/m²)';
    else if(f.type==='veneer')label+=' ('+(f.grain||'')+', ₹'+f.rate+'/m²)';
    else if(f.type==='board')label+=' ('+f.thk+'mm, ₹'+f.rate+'/m²)';
    opt.textContent=label;
    sel.appendChild(opt);
  }
  
  // Auto-sync if same both sides
  if(document.getElementById('afpSameBoth').checked){
    var other=side==='A'?'B':'A';
    document.getElementById('afpCat'+other).value=cat;
    var sel2=document.getElementById('afpFinish'+other);
    sel2.innerHTML=sel.innerHTML;
  }
}

// ─── Finish dropdown change → show detail info ───
function _afpFinishChange(side){
  var key=document.getElementById('afpFinish'+side).value;
  var detail=document.getElementById('afpDetail'+side);
  if(!key||!WALL_FINISH_DB[key]){detail.textContent='';return;}
  
  var f=WALL_FINISH_DB[key];
  var info='';
  if(f.type==='paint'){
    info='📋 '+f.coats+' coats | Coverage: '+f.coverage+' m²/L | Drying: '+f.drying+'h | Method: '+f.method+' | '+f.code;
  }else if(f.type==='wallpaper'){
    info='📋 Roll: '+f.rollW+'×'+f.rollL+'m | Coverage: '+f.coverage+' m²/roll | Wastage: '+f.wastage+'% | '+f.texture+' | '+f.code;
  }else if(f.type==='cladding'){
    info='📋 '+f.thk+'mm '+f.material+' | Method: '+f.method+' | '+f.code;
  }else if(f.type==='veneer'){
    info='📋 '+f.material+' | Grain: '+(f.grain||'-')+' | Finish: '+(f.finish||'-')+' | Substrate: '+(f.substrate||'-')+' | '+f.code;
  }else if(f.type==='board'){
    info='📋 '+(f.thk||0)+'mm '+f.material+' | Method: '+(f.method||'-')+' | Finish: '+(f.finish||'-')+' | '+f.code;
  }
  detail.textContent=info;
  
  // Auto-sync
  if(document.getElementById('afpSameBoth').checked){
    var other=side==='A'?'B':'A';
    document.getElementById('afpFinish'+other).value=key;
    document.getElementById('afpDetail'+other).textContent=info;
    document.getElementById('afpShade'+other).value=document.getElementById('afpShade'+side).value;
  }
  
  _afpUpdatePreview();
}

function _afpSyncSides(){
  _afpToggleSideB();
  if(!document.getElementById('afpSameBoth').checked)return;
  // Copy A → B
  document.getElementById('afpCatB').value=document.getElementById('afpCatA').value;
  _afpCatChange('B');
  document.getElementById('afpFinishB').value=document.getElementById('afpFinishA').value;
  document.getElementById('afpShadeB').value=document.getElementById('afpShadeA').value;
  _afpFinishChange('B');
}

// ─── Wall category change (HVAC) ───
function _afpWallCatChange(){
  var wall=window._afpWall;if(!wall)return;
  var catEl=document.getElementById('afpWallCat');if(!catEl)return;
  if(!wall.props)wall.props={};
  wall.props.cat=catEl.value;
  draw();
}

// ─── Preview cards ───
function _afpUpdatePreview(){
  var prev=document.getElementById('afpCurPreview');if(!prev)return;
  var wall=window._afpWall;if(!wall)return;
  var p=wall.props||{};
  var fA=_afpGetSelectedFinish('A');
  var fB=_afpGetSelectedFinish('B');
  
  // Use existing saved finishes if nothing selected yet
  if(!fA.key&&p.finishSideA)fA={key:p.finishSideA.key,name:p.finishSideA.name,type:p.finishSideA.type,shade:p.finishSideA.shade};
  if(!fB.key&&p.finishSideB)fB={key:p.finishSideB.key,name:p.finishSideB.name,type:p.finishSideB.type,shade:p.finishSideB.shade};
  
  if(!fA.key&&!fB.key){prev.innerHTML='<div style="text-align:center;font-size:.52rem;color:#aaa;padding:6px">No finish assigned — select category & finish above</div>';return;}
  
  var h='<div class="afp-preview">';
  if(fA.key){
    var fDef=WALL_FINISH_DB[fA.key]||{};
    h+='<div class="afp-prev-card" style="border-color:#CE93D8"><div class="pv-name">Side A</div>';
    h+='<div class="afp-cur-dot" style="background:'+(fDef.color||'#eee')+';width:18px;height:18px;margin:2px auto;border-radius:4px"></div>';
    h+='<div style="font-weight:700;font-size:.5rem;color:#4A148C;margin-top:2px">'+(fA.name||'')+'</div>';
    h+='<div class="pv-type">'+(fA.type||'')+' | '+(fA.shade||'—')+'</div></div>';
  }
  if(fB.key){
    var fDef2=WALL_FINISH_DB[fB.key]||{};
    h+='<div class="afp-prev-card" style="border-color:#CE93D8"><div class="pv-name">Side B</div>';
    h+='<div class="afp-cur-dot" style="background:'+(fDef2.color||'#eee')+';width:18px;height:18px;margin:2px auto;border-radius:4px"></div>';
    h+='<div style="font-weight:700;font-size:.5rem;color:#4A148C;margin-top:2px">'+(fB.name||'')+'</div>';
    h+='<div class="pv-type">'+(fB.type||'')+' | '+(fB.shade||'—')+'</div></div>';
  }
  h+='</div>';
  prev.innerHTML=h;
}

function _afpGetSelectedFinish(side){
  var key=(document.getElementById('afpFinish'+side)||{}).value||'';
  if(!key)return{key:'',name:'',type:'',shade:''};
  var f=WALL_FINISH_DB[key]||{};
  return{key:key,name:f.name||'',type:f.type||'',cat:f.cat||'',shade:(document.getElementById('afpShade'+side)||{}).value||'As Spec',rate:f.rate||0};
}

// ─── APPLY FINISH ───
function _afpApplyFinish(){
  var wall=window._afpWall;if(!wall)return;
  svU();
  if(!wall.props)wall.props={};
  
  var fA=_afpGetSelectedFinish('A');
  var fB=document.getElementById('afpSameBoth').checked?fA:_afpGetSelectedFinish('B');
  
  wall.props.finishSideA=fA.key?{key:fA.key,name:fA.name,type:fA.type,cat:fA.cat,shade:fA.shade,rate:fA.rate}:null;
  wall.props.finishSideB=fB.key?{key:fB.key,name:fB.name,type:fB.type,cat:fB.cat,shade:fB.shade,rate:fB.rate}:null;
  
  // Bulk apply if checked
  if(document.getElementById('afpBulkAll').checked){
    var p=wall.props;var wallType=p.type||'wall';var thk=p.thk||230;
    var cnt=0;
    ARCH_WALLS.forEach(function(w2){
      if(w2.id===wall.id)return;
      if((w2.props||{}).type===wallType&&(w2.props||{}).thk===thk){
        if(!w2.props)w2.props={};
        w2.props.finishSideA=wall.props.finishSideA?JSON.parse(JSON.stringify(wall.props.finishSideA)):null;
        w2.props.finishSideB=wall.props.finishSideB?JSON.parse(JSON.stringify(wall.props.finishSideB)):null;
        cnt++;
      }
    });
    document.getElementById('cMode').textContent='✅ Finish applied to '+wall.tag+' + '+cnt+' similar walls';
  }else{
    document.getElementById('cMode').textContent='✅ Finish: '+wall.tag+' → A='+(fA.key?fA.name:'None')+' | B='+(fB.key?fB.name:'None');
  }
  
  _afpUpdatePreview();draw();
}

// ─── CLEAR FINISH ───
function _afpClearFinish(){
  var wall=window._afpWall;if(!wall)return;
  svU();if(!wall.props)wall.props={};
  wall.props.finishSideA=null;wall.props.finishSideB=null;
  
  if(document.getElementById('afpBulkAll').checked){
    var p=wall.props;var wallType=p.type||'wall';var thk=p.thk||230;
    ARCH_WALLS.forEach(function(w2){
      if((w2.props||{}).type===wallType&&(w2.props||{}).thk===thk){
        if(!w2.props)w2.props={};w2.props.finishSideA=null;w2.props.finishSideB=null;
      }
    });
  }
  
  // Reset dropdowns
  document.getElementById('afpCatA').value='';document.getElementById('afpCatB').value='';
  document.getElementById('afpFinishA').innerHTML='<option value="">— Select category first —</option>';
  document.getElementById('afpFinishB').innerHTML='<option value="">— Select category first —</option>';
  document.getElementById('afpShadeA').value='As Spec';document.getElementById('afpShadeB').value='As Spec';
  document.getElementById('afpDetailA').textContent='';document.getElementById('afpDetailB').textContent='';
  _afpUpdatePreview();
  document.getElementById('cMode').textContent='Finish cleared from '+wall.tag;draw();
}

// ─── Context menu handlers (redirect to panel) ───
function archEditWallFinish(){
  hideCtx();
  var w=window._selArchWall;if(!w){alert('Select a wall or partition first');return;}
  archOpenFinishPanel(w);
}

function archBulkWallFinish(){
  hideCtx();
  var w=window._selArchWall;if(!w){alert('Select a wall first');return;}
  archOpenFinishPanel(w);
  // Auto-check bulk option
  setTimeout(function(){
    var cb=document.getElementById('afpBulkAll');if(cb)cb.checked=true;
    var sec=cb?cb.closest('.afp-section'):null;
    if(sec){var body=sec.querySelector('.afp-sec-body');if(body)body.style.display='block';}
  },100);
}

console.log('✅ Arch Finish Panel loaded — Auto-opens on wall/partition select');

// ═══════════════════════════════════════════════════════════════════════════════
// DOOR HARDWARE DATABASE — Selectable & Replaceable per door
// ═══════════════════════════════════════════════════════════════════════════════
var DOOR_HW_DB={
  locks:{
    MORTISE_SS:{name:'Mortise Lock (SS)',brand:'Dorma/Godrej',code:'IS 3618',rate:1800},
    MORTISE_BRASS:{name:'Mortise Lock (Brass)',brand:'Yale/Godrej',code:'IS 3618',rate:2200},
    DEADBOLT:{name:'Deadbolt Lock',brand:'Dorset/Yale',code:'IS 3618',rate:1200},
    CYLINDRICAL:{name:'Cylindrical Lock',brand:'Godrej/Dorma',code:'IS 3618',rate:800},
    DIGITAL:{name:'Digital/Smart Lock',brand:'Samsung/Yale',code:'Proprietary',rate:8500},
    RFID:{name:'RFID Card Lock',brand:'Dormakaba/Onity',code:'Proprietary',rate:12000},
    BIOMETRIC:{name:'Biometric Fingerprint Lock',brand:'Samsung/Godrej',code:'Proprietary',rate:15000},
    PANIC_SINGLE:{name:'Panic Bar — Single Point',brand:'Dorma/Von Duprin',code:'IS 5765 / EN 1125',rate:8000},
    PANIC_MULTI:{name:'Panic Bar — Multi-Point',brand:'Dorma/Briton',code:'IS 5765 / EN 1125',rate:14000},
    FLUSH_BOLT:{name:'Flush Bolt (inactive leaf)',brand:'Dorma/Kich',code:'IS 3618',rate:600},
    NIGHT_LATCH:{name:'Night Latch',brand:'Godrej/Yale',code:'IS 3618',rate:1500},
    MAGNETIC:{name:'Magnetic Lock',brand:'Dormakaba',code:'Proprietary',rate:4500},
    SLIDING_LOCK:{name:'Sliding Door Lock',brand:'Hafele/Hettich',code:'Proprietary',rate:3200},
    NONE:{name:'No Lock',brand:'—',code:'—',rate:0}
  },
  handles:{
    LEVER_SS:{name:'SS Lever Handle',brand:'Dorma/Kich',code:'IS 4992',rate:1200},
    LEVER_BRASS:{name:'Brass Lever Handle',brand:'Dorset/Yale',code:'IS 4992',rate:1800},
    PULL_BAR:{name:'Pull Bar Handle (SS)',brand:'Kich/Ozone',code:'IS 4992',rate:2500},
    PULL_D:{name:'D-Type Pull Handle (SS)',brand:'Dorma/Kich',code:'IS 4992',rate:1800},
    PULL_GLASS:{name:'Glass Door Pull Handle',brand:'Ozone/Ebco',code:'Proprietary',rate:2200},
    KNOB_SS:{name:'Door Knob (SS)',brand:'Godrej/Dorset',code:'IS 4992',rate:600},
    KNOB_BRASS:{name:'Door Knob (Brass)',brand:'Godrej',code:'IS 4992',rate:900},
    PUSH_PLATE:{name:'Push Plate (SS)',brand:'Kich/Dorma',code:'IS 4992',rate:450},
    RECESSED:{name:'Recessed/Flush Handle',brand:'Hafele/Hettich',code:'Proprietary',rate:1500},
    NONE:{name:'No Handle',brand:'—',code:'—',rate:0}
  },
  closers:{
    OVERHEAD_STD:{name:'Overhead Closer (Standard)',brand:'Dorma TS68/71',code:'EN 1154 / IS 3564',rate:2500},
    OVERHEAD_HD:{name:'Overhead Closer (Heavy Duty)',brand:'Dorma TS83/93',code:'EN 1154 / IS 3564',rate:4500},
    CONCEALED:{name:'Concealed Overhead Closer',brand:'Dorma ITS96',code:'EN 1154',rate:8000},
    FLOOR_SPRING:{name:'Floor Spring',brand:'Dorma BTS75/80',code:'EN 1154',rate:12000},
    HOLD_OPEN:{name:'Hold-Open Closer (EM)',brand:'Dorma TS93-EMF',code:'EN 1155',rate:7500},
    SLIDE_ARM:{name:'Slide Arm Closer',brand:'Dorma TS92/98',code:'EN 1154',rate:5500},
    SELF_CLOSE:{name:'Self-Closing Hinge',brand:'Dorma/SOSS',code:'EN 1154',rate:3000},
    MANUAL:{name:'Manual (No Closer)',brand:'—',code:'—',rate:0}
  },
  hinges:{
    BUTT_SS:{name:'SS Butt Hinge (4"×3")',brand:'Kich/Dorset',code:'IS 1341',rate:250,qty:3},
    BUTT_BRASS:{name:'Brass Butt Hinge',brand:'Godrej',code:'IS 1341',rate:400,qty:3},
    BALL_BEARING:{name:'Ball Bearing Hinge (SS)',brand:'Dorma/Hettich',code:'IS 1341 / EN 1935',rate:650,qty:3},
    CONCEALED_H:{name:'Concealed Hinge',brand:'Hettich/Hafele',code:'Proprietary',rate:900,qty:3},
    PIVOT_H:{name:'Pivot Hinge (Floor/Ceiling)',brand:'Dorma/Ozone',code:'EN 1935',rate:3500,qty:2},
    SPRING_H:{name:'Spring Hinge (Self-Closing)',brand:'Dorma/Kich',code:'EN 1935',rate:800,qty:3},
    FIRE_RATED_H:{name:'Fire-Rated Hinge (SS)',brand:'Dorma',code:'EN 1935 / BS 476',rate:1200,qty:3},
    HEAVY_DUTY_H:{name:'Heavy Duty Hinge (150kg+)',brand:'Dorma',code:'EN 1935',rate:1500,qty:3}
  },
  extras:{
    KICK_PLATE_SS:{name:'SS Kick Plate 300mm',rate:800},
    KICK_PLATE_BRASS:{name:'Brass Kick Plate 200mm',rate:1200},
    DOOR_STOP_WALL:{name:'Wall-mounted Door Stop',rate:250},
    DOOR_STOP_FLOOR:{name:'Floor-mounted Door Stop',rate:350},
    PEEPHOLE:{name:'Door Peephole/Viewer',rate:300},
    CHAIN:{name:'Door Security Chain',rate:450},
    SEAL_SMOKE:{name:'Smoke Seal (Intumescent)',rate:1500},
    SEAL_ACOUSTIC:{name:'Acoustic Seal Kit',rate:2000},
    THRESHOLD_ALUM:{name:'Aluminium Threshold',rate:600},
    THRESHOLD_FIRE:{name:'Fire-rated Intumescent Threshold',rate:2500},
    AUTO_DROP_SEAL:{name:'Automatic Drop Seal',rate:3500},
    COORD_CLOSER:{name:'Coordinator (Double Doors)',rate:2500},
    EM_HOLD:{name:'Electromagnetic Hold-Open',rate:4000},
    VISION_PANEL:{name:'Vision Panel (Glass Lite)',rate:3500},
    LETTER_BOX:{name:'Letter Box Plate',rate:800}
  }
};

// ═══ DOOR HARDWARE PANEL — Auto-opens on door select ═══
function archOpenDoorHWPanel(door){
  if(!door)return;
  archCloseFinishPanel();
  var existing=document.getElementById('doorHWPanel');
  if(existing){_dhwPopulate(door);existing.classList.add('vis');return;}
  
  var h='<div id="doorHWPanel" class="afp vis">';
  h+='<div class="afp-hdr" style="background:linear-gradient(135deg,#5D4037,#8D6E63)"><div><div class="afp-title">🚪 Door Hardware</div><div class="afp-sub" id="dhwDoorInfo">—</div></div>';
  h+='<button class="afp-close" onclick="archCloseDoorHWPanel()">✕</button></div>';
  h+='<div class="afp-body" id="dhwBody">';
  
  h+='<div id="dhwInfoCard" style="padding:4px 8px;background:#EFEBE9;border-radius:5px;font-size:.5rem;color:#5D4037;margin-bottom:6px"></div>';
  
  // Lock
  h+='<div class="afp-section"><div class="afp-sec-hdr" style="background:#EFEBE9;color:#5D4037">🔒 Lock Type</div>';
  h+='<div class="afp-sec-body"><select class="afp-sel" id="dhwLock" onchange="_dhwCalcCost()" style="border-color:#8D6E63"></select></div></div>';
  
  // Handle
  h+='<div class="afp-section"><div class="afp-sec-hdr" style="background:#EFEBE9;color:#5D4037">🚪 Handle</div>';
  h+='<div class="afp-sec-body"><select class="afp-sel" id="dhwHandle" onchange="_dhwCalcCost()" style="border-color:#8D6E63"></select></div></div>';
  
  // Closer
  h+='<div class="afp-section"><div class="afp-sec-hdr" style="background:#EFEBE9;color:#5D4037">🔄 Closer</div>';
  h+='<div class="afp-sec-body"><select class="afp-sel" id="dhwCloser" onchange="_dhwCalcCost()" style="border-color:#8D6E63"></select></div></div>';
  
  // Hinges
  h+='<div class="afp-section"><div class="afp-sec-hdr" style="background:#EFEBE9;color:#5D4037">📐 Hinge</div>';
  h+='<div class="afp-sec-body"><select class="afp-sel" id="dhwHinge" onchange="_dhwCalcCost()" style="border-color:#8D6E63"></select></div></div>';
  
  // Extras
  h+='<div class="afp-section"><div class="afp-sec-hdr" onclick="this.nextElementSibling.style.display=this.nextElementSibling.style.display===\'none\'?\'block\':\'none\'" style="background:#EFEBE9;color:#5D4037">⊕ Extras (Kick Plate, Seals…) ▸</div>';
  h+='<div class="afp-sec-body" style="display:none" id="dhwExtrasBody"></div></div>';
  
  h+='<div id="dhwCostSummary" style="padding:6px 8px;background:#FFF3E0;border-radius:5px;font-size:.5rem;color:#E65100;margin-top:4px"></div>';
  
  h+='</div>';
  h+='<div class="afp-btn-row">';
  h+='<button class="afp-btn" style="background:#5D4037;color:#fff" onclick="_dhwApply()">✅ Apply Hardware</button>';
  h+='<button class="afp-btn afp-btn-clear" onclick="_dhwReset()">↺ Reset</button>';
  h+='<button class="afp-btn afp-btn-close" style="margin-left:auto" onclick="archCloseDoorHWPanel()">Close</button>';
  h+='</div></div>';
  
  document.body.insertAdjacentHTML('beforeend',h);
  _dhwBuildDropdowns();
  _dhwPopulate(door);
}

function archCloseDoorHWPanel(){var p=document.getElementById('doorHWPanel');if(p)p.classList.remove('vis');}

function _dhwBuildDropdowns(){
  var map={dhwLock:'locks',dhwHandle:'handles',dhwCloser:'closers',dhwHinge:'hinges'};
  for(var selId in map){
    var sel=document.getElementById(selId);if(!sel)continue;
    sel.innerHTML='';
    var db=DOOR_HW_DB[map[selId]];
    for(var k in db){
      var o=document.createElement('option');o.value=k;
      o.textContent=db[k].name+(db[k].rate?' — ₹'+db[k].rate:'');
      sel.appendChild(o);
    }
  }
  var extBody=document.getElementById('dhwExtrasBody');if(!extBody)return;
  var h='';
  for(var ek in DOOR_HW_DB.extras){
    var ex=DOOR_HW_DB.extras[ek];
    h+='<label class="afp-chk" style="color:#5D4037"><input type="checkbox" id="dhwEx_'+ek+'" onchange="_dhwCalcCost()"> '+ex.name+' (₹'+ex.rate+')</label>';
  }
  extBody.innerHTML=h;
}

function _dhwPopulate(door){
  window._dhwDoor=door;
  var p=door.props||{};var hw=p.hardware||{};
  
  document.getElementById('dhwDoorInfo').textContent=door.tag+' — '+(p.name||'Door')+' '+(p.w||900)+'×'+(p.h||2100)+'mm';
  document.getElementById('dhwInfoCard').innerHTML='<b>'+door.tag+'</b> | '+(p.cat||'Standard')+' | '+(p.mat||'—')+' | Fire: '+(p.fire||'0 Hr')+' | Leaves: '+(p.leaves||1);
  
  var isFire=!!(p.fire&&p.fire!=='0 Hr'&&p.fire!=='0');
  var isGlass=(p.cat==='Glass'||p.cat==='Sliding');
  var isPivot=(p.cat==='Pivot');
  var isSliding=(p.cat==='Sliding'||p.cat==='Barn/Sliding'||p.cat==='Pocket');
  
  document.getElementById('dhwLock').value=hw.lock||(isFire?'PANIC_SINGLE':isSliding?'SLIDING_LOCK':isGlass?'CYLINDRICAL':'MORTISE_SS');
  document.getElementById('dhwHandle').value=hw.handle||(isGlass?'PULL_GLASS':isPivot?'PULL_BAR':'LEVER_SS');
  document.getElementById('dhwCloser').value=hw.closer||(isFire?'OVERHEAD_HD':isPivot?'FLOOR_SPRING':isSliding?'MANUAL':'OVERHEAD_STD');
  document.getElementById('dhwHinge').value=hw.hinge||(isFire?'FIRE_RATED_H':isPivot?'PIVOT_H':'BALL_BEARING');
  
  var extras=hw.extras||[];
  if(isFire&&!hw.extras)extras=['KICK_PLATE_SS','SEAL_SMOKE','THRESHOLD_FIRE'];
  for(var ek in DOOR_HW_DB.extras){
    var cb=document.getElementById('dhwEx_'+ek);
    if(cb)cb.checked=extras.indexOf(ek)>=0;
  }
  _dhwCalcCost();
}

function _dhwCalcCost(){
  var lock=DOOR_HW_DB.locks[document.getElementById('dhwLock').value]||{};
  var handle=DOOR_HW_DB.handles[document.getElementById('dhwHandle').value]||{};
  var closer=DOOR_HW_DB.closers[document.getElementById('dhwCloser').value]||{};
  var hinge=DOOR_HW_DB.hinges[document.getElementById('dhwHinge').value]||{};
  var total=(lock.rate||0)+(handle.rate||0)+(closer.rate||0)+((hinge.rate||0)*(hinge.qty||3));
  for(var ek in DOOR_HW_DB.extras){
    var cb=document.getElementById('dhwEx_'+ek);
    if(cb&&cb.checked)total+=(DOOR_HW_DB.extras[ek].rate||0);
  }
  var door=window._dhwDoor;var leaves=(door&&door.props)?door.props.leaves||1:1;
  total=total*leaves;
  document.getElementById('dhwCostSummary').innerHTML='<b>Total Hardware Cost:</b> ₹'+total.toLocaleString('en-IN')+
    (leaves>1?' (×'+leaves+' leaves)':'')+' | Lock ₹'+(lock.rate||0)+' | Handle ₹'+(handle.rate||0)+
    ' | Closer ₹'+(closer.rate||0)+' | Hinges ₹'+((hinge.rate||0)*(hinge.qty||3));
}

function _dhwApply(){
  var door=window._dhwDoor;if(!door)return;svU();
  if(!door.props)door.props={};
  var extras=[];
  for(var ek in DOOR_HW_DB.extras){var cb=document.getElementById('dhwEx_'+ek);if(cb&&cb.checked)extras.push(ek);}
  door.props.hardware={
    lock:document.getElementById('dhwLock').value,
    handle:document.getElementById('dhwHandle').value,
    closer:document.getElementById('dhwCloser').value,
    hinge:document.getElementById('dhwHinge').value,
    extras:extras
  };
  var lockName=(DOOR_HW_DB.locks[door.props.hardware.lock]||{}).name||'';
  document.getElementById('cMode').textContent='✅ Hardware applied to '+door.tag+': '+lockName+' + '+extras.length+' extras';
  draw();
}

function _dhwReset(){
  var door=window._dhwDoor;if(!door)return;svU();
  if(door.props)delete door.props.hardware;
  _dhwPopulate(door);
  document.getElementById('cMode').textContent='Hardware reset to defaults for '+door.tag;draw();
}

// ═══ VENEER SCHEDULE ═══
SCH_CATS.veneer_qty={name:'Veneer / Laminate Schedule',icon:'🪵',group:'Architecture',color:'#8D6E63',
  fields:['tag','surfaceType','side','veneerType','grain','finish','substrate','grossArea','doorDeduct','winDeduct','openDeduct','netArea','sheets','ratePerSqm','qty','amount','code'],
  fieldLabels:['Tag','Wall/Surface','Side','Veneer Type','Grain','Finish','Substrate','Gross Area (m²)','Door Ded. (m²)','Win Ded. (m²)','Opening Ded. (m²)','Net Area (m²)','Sheets (8×4)','Rate (₹/m²)','Qty','Amount (₹)','Code'],
  getData:function(){var rows=[];
    if(typeof ARCH_WALLS!=='undefined')ARCH_WALLS.forEach(function(w){
      var p=w.props||{};
      var g=(typeof _archWallGross==='function')?_archWallGross(w):{grossArea:0};
      var d=(typeof _archCalcDeductions==='function')?_archCalcDeductions(w.id):{doorArea:0,windowArea:0,openingArea:0,totalDeduct:0};
      var netA=Math.max(0,g.grossArea-d.totalDeduct);
      ['A','B'].forEach(function(side){
        var fin=side==='A'?p.finishSideA:p.finishSideB;
        if(!fin||fin.type!=='veneer')return;
        var fDef=WALL_FINISH_DB[fin.key]||{};
        var sheetArea=2.44*1.22;var sheets=Math.ceil(netA/sheetArea*1.1);
        rows.push({tag:w.tag,surfaceType:(p.name||p.type||'Wall')+' '+(p.thk||230)+'mm',side:'Side '+side,
          veneerType:fin.name||fDef.name||'',grain:fDef.grain||'',finish:fDef.finish||'',substrate:fDef.substrate||'',
          grossArea:g.grossArea,doorDeduct:d.doorArea,winDeduct:d.windowArea,openDeduct:d.openingArea,
          netArea:Math.round(netA*100)/100,sheets:sheets,ratePerSqm:fDef.rate||fin.rate||0,qty:1,
          amount:Math.round(netA*(fDef.rate||fin.rate||0)),code:fDef.code||'',_raw:w});
      });
    });
    if(typeof ARCH_SURFACES!=='undefined')ARCH_SURFACES.forEach(function(sf){
      ['finishFace','finishBack'].forEach(function(face){
        var fin=sf[face];if(!fin||fin.type!=='veneer')return;
        var fDef=WALL_FINISH_DB[fin.key]||{};
        var totA=sf.area*sf.qty;var sheetArea=2.44*1.22;var sheets=Math.ceil(totA/sheetArea*1.1);
        rows.push({tag:sf.tag,surfaceType:sf.icon+' '+sf.typeName,side:face==='finishFace'?'Top/Front':'Back',
          veneerType:fin.name||fDef.name||'',grain:fDef.grain||'',finish:fDef.finish||'',substrate:fDef.substrate||'',
          grossArea:sf.area,doorDeduct:0,winDeduct:0,openDeduct:0,
          netArea:Math.round(totA*100)/100,sheets:sheets,ratePerSqm:fDef.rate||fin.rate||0,qty:sf.qty,
          amount:Math.round(totA*(fDef.rate||fin.rate||0)),code:fDef.code||''});
      });
    });
    return rows;}
};

console.log('✅ Door Hardware System + Veneer/Cladding Schedules + Glass Partitions loaded');

// ═══════════════════════════════════════════════════════════════════════════════
// SHARED WALL DEDUCTION CALCULATOR — Used by ALL finish schedules
// Deducts: Doors, Windows, Glass/Openings from gross wall area
// ═══════════════════════════════════════════════════════════════════════════════
function _archCalcDeductions(wallId){
  var result={doorArea:0,windowArea:0,glassArea:0,openingArea:0,totalDeduct:0};
  if(typeof ARCH_DOORS!=='undefined')ARCH_DOORS.forEach(function(dr){
    if(dr.wallId===wallId){var dp=dr.props||{};result.doorArea+=(dp.w||900)*(dp.h||2100)/1e6;}
  });
  if(typeof ARCH_WINDOWS!=='undefined')ARCH_WINDOWS.forEach(function(wn){
    if(wn.wallId===wallId){var wp=wn.props||{};result.windowArea+=(wp.w||1200)*(wp.h||1200)/1e6;}
  });
  // Deduct glass partitions / openings touching this wall
  if(typeof ARCH_OPENINGS!=='undefined')ARCH_OPENINGS.forEach(function(op){
    if(op.wallId===wallId){var pp=op.props||{};result.openingArea+=(pp.w||1000)*(pp.h||1000)/1e6;}
  });
  result.doorArea=Math.round(result.doorArea*100)/100;
  result.windowArea=Math.round(result.windowArea*100)/100;
  result.glassArea=Math.round(result.glassArea*100)/100;
  result.openingArea=Math.round(result.openingArea*100)/100;
  result.totalDeduct=Math.round((result.doorArea+result.windowArea+result.glassArea+result.openingArea)*100)/100;
  return result;
}

// Helper: Get wall gross area
function _archWallGross(w){
  var p=w.props||{};
  var len=Math.sqrt(Math.pow(w.p2.x-w.p1.x,2)+Math.pow(w.p2.y-w.p1.y,2));
  len=Math.round(px2m(len)*1000)/1000;
  var ht=p.ht||p.height||((ARCH_FLOOR_HT.floorToFloor||3600)-(ARCH_FLOOR_HT.slabThk||150));
  return{len:len,ht:ht,grossArea:Math.round(len*ht/1000*100)/100};
}

// ═══════════════════════════════════════════════════════════════════════════════
// ARCH_SURFACES — Custom surfaces (furniture tops, counters, soffits, etc.)
// Can have finishes applied just like walls
// ═══════════════════════════════════════════════════════════════════════════════
var SURFACE_TYPES={
  FURN_TABLE:{name:'Table Top',cat:'Furniture',icon:'🪑'},
  FURN_COUNTER:{name:'Kitchen Counter',cat:'Furniture',icon:'🍽️'},
  FURN_DESK:{name:'Desk/Work Surface',cat:'Furniture',icon:'🖥️'},
  FURN_SHELF:{name:'Shelf/Rack',cat:'Furniture',icon:'📚'},
  FURN_CABINET:{name:'Cabinet Face',cat:'Furniture',icon:'🗄️'},
  FURN_WARDROBE:{name:'Wardrobe Panel',cat:'Furniture',icon:'👕'},
  FURN_VANITY:{name:'Vanity Counter',cat:'Furniture',icon:'🪞'},
  FURN_ISLAND:{name:'Kitchen Island',cat:'Furniture',icon:'🏝️'},
  FURN_TV_UNIT:{name:'TV Unit Panel',cat:'Furniture',icon:'📺'},
  FURN_HEADBOARD:{name:'Headboard Panel',cat:'Furniture',icon:'🛏️'},
  FURN_SHOE:{name:'Shoe Rack Panel',cat:'Furniture',icon:'👟'},
  FURN_BAR:{name:'Bar Counter',cat:'Furniture',icon:'🍸'},
  ARCH_SOFFIT:{name:'Soffit/Fascia',cat:'Architectural',icon:'⬜'},
  ARCH_COLUMN:{name:'Column Cladding',cat:'Architectural',icon:'🏛️'},
  ARCH_BEAM:{name:'Beam Cladding',cat:'Architectural',icon:'━'},
  ARCH_BULKHEAD:{name:'Bulkhead/Pelmet',cat:'Architectural',icon:'▬'},
  ARCH_NICHE:{name:'Wall Niche',cat:'Architectural',icon:'⊡'},
  ARCH_SKIRTING:{name:'Skirting Board',cat:'Architectural',icon:'▭'},
  ARCH_WAINSCOT:{name:'Wainscoting Panel',cat:'Architectural',icon:'▤'},
  ARCH_DADO:{name:'Dado Rail Area',cat:'Architectural',icon:'═'},
  CUSTOM:{name:'Custom Surface',cat:'Custom',icon:'⬜'}
};

// ═══ ADD SURFACE — Context menu / direct call ═══
function archAddSurface(){
  var h='<div style="max-height:70vh;overflow-y:auto;padding:10px">';
  h+='<div style="margin-bottom:10px"><b>Surface Type:</b><br>';
  h+='<select id="_sfType" style="width:100%;padding:6px;margin-top:4px;border:1px solid #8D6E63;border-radius:4px;font-family:Outfit;font-size:0.7rem">';
  var lastCat='';
  for(var k in SURFACE_TYPES){
    var s=SURFACE_TYPES[k];
    if(s.cat!==lastCat){if(lastCat)h+='</optgroup>';h+='<optgroup label="'+s.cat+'">';lastCat=s.cat;}
    h+='<option value="'+k+'">'+s.icon+' '+s.name+'</option>';
  }
  h+='</optgroup></select></div>';
  h+='<div style="margin-bottom:8px"><label><b>Description:</b></label><br><input id="_sfDesc" type="text" value="" placeholder="e.g. Master Bedroom TV Unit" style="width:100%;padding:5px;border:1px solid #8D6E63;border-radius:4px;font-size:0.7rem;margin-top:3px"></div>';
  h+='<div style="display:flex;gap:8px;margin-bottom:8px">';
  h+='<div style="flex:1"><label><b>Width (mm):</b></label><br><input id="_sfW" type="number" value="1200" min="100" max="20000" style="width:100%;padding:5px;border:1px solid #8D6E63;border-radius:4px;font-size:0.7rem;margin-top:3px"></div>';
  h+='<div style="flex:1"><label><b>Height/Depth (mm):</b></label><br><input id="_sfH" type="number" value="600" min="100" max="20000" style="width:100%;padding:5px;border:1px solid #8D6E63;border-radius:4px;font-size:0.7rem;margin-top:3px"></div>';
  h+='</div>';
  h+='<div style="margin-bottom:8px"><label><b>Qty (no. of surfaces):</b></label><br><input id="_sfQty" type="number" value="1" min="1" max="100" style="width:80px;padding:5px;border:1px solid #8D6E63;border-radius:4px;font-size:0.7rem;margin-top:3px"></div>';
  h+='<div style="margin-bottom:8px"><label><b>Location/Room:</b></label><br><input id="_sfRoom" type="text" value="" placeholder="e.g. Living Room" style="width:100%;padding:5px;border:1px solid #8D6E63;border-radius:4px;font-size:0.7rem;margin-top:3px"></div>';
  h+='</div>';
  
  var overlay=document.createElement('div');
  overlay.id='_sfOverlay';
  overlay.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.4);z-index:100000;display:flex;align-items:center;justify-content:center';
  var box=document.createElement('div');
  box.style.cssText='background:#fff;border-radius:12px;width:400px;max-height:85vh;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,0.3)';
  box.innerHTML='<div style="background:linear-gradient(135deg,#5D4037,#8D6E63);color:#fff;padding:12px 16px;font-weight:800;font-size:0.8rem">📋 Add Finish Surface (Furniture/Architectural)</div>'+h+
    '<div style="padding:10px;border-top:1px solid #eee;display:flex;gap:8px;justify-content:flex-end">'+
    '<button onclick="document.getElementById(\'_sfOverlay\').remove()" style="padding:6px 16px;border:1px solid #ccc;border-radius:5px;cursor:pointer;font-family:Outfit;font-weight:600;font-size:0.7rem">Cancel</button>'+
    '<button onclick="_sfCreate()" style="padding:6px 16px;background:#5D4037;color:#fff;border:none;border-radius:5px;cursor:pointer;font-family:Outfit;font-weight:700;font-size:0.7rem">➕ Add Surface</button>'+
    '</div>';
  overlay.appendChild(box);
  document.body.appendChild(overlay);
}

function _sfCreate(){
  var typeKey=document.getElementById('_sfType').value;
  var sType=SURFACE_TYPES[typeKey]||{name:'Custom Surface',cat:'Custom',icon:'⬜'};
  var desc=document.getElementById('_sfDesc').value||sType.name;
  var w=parseInt(document.getElementById('_sfW').value)||1200;
  var h=parseInt(document.getElementById('_sfH').value)||600;
  var qty=parseInt(document.getElementById('_sfQty').value)||1;
  var room=document.getElementById('_sfRoom').value||'';
  
  svU();
  var sf={
    id:Date.now(),
    tag:'SF-'+archSurfaceCounter,
    type:typeKey,
    typeName:sType.name,
    cat:sType.cat,
    icon:sType.icon,
    desc:desc,
    w:w,h:h,
    area:Math.round(w*h/1e6*100)/100,
    qty:qty,
    room:room,
    finishFace:null,  // top/front face finish
    finishBack:null,  // back face finish (optional)
    created:new Date().toISOString()
  };
  ARCH_SURFACES.push(sf);
  archSurfaceCounter++;
  
  document.getElementById('_sfOverlay').remove();
  document.getElementById('cMode').textContent='✅ Added: '+sf.tag+' — '+desc+' ('+w+'×'+h+'mm, qty:'+qty+')';
  
  // Auto-open finish assignment for the new surface
  _sfOpenFinishPanel(sf);
}

// ═══ SURFACE FINISH PANEL — Assign finish to furniture/custom surfaces ═══
function _sfOpenFinishPanel(sf){
  archCloseFinishPanel();
  if(typeof archCloseDoorHWPanel==='function')archCloseDoorHWPanel();
  
  var existing=document.getElementById('sfFinishPanel');
  if(existing)existing.remove();
  
  var h='<div id="sfFinishPanel" class="afp vis">';
  h+='<div class="afp-hdr" style="background:linear-gradient(135deg,#5D4037,#795548)"><div><div class="afp-title">'+sf.icon+' Surface Finish</div><div class="afp-sub">'+sf.tag+' — '+sf.desc+'</div></div>';
  h+='<button class="afp-close" onclick="document.getElementById(\'sfFinishPanel\').classList.remove(\'vis\')">✕</button></div>';
  h+='<div class="afp-body">';
  
  h+='<div style="padding:4px 8px;background:#EFEBE9;border-radius:5px;font-size:.5rem;color:#5D4037;margin-bottom:6px">';
  h+='<b>'+sf.typeName+'</b> | '+sf.w+'×'+sf.h+'mm | Area: '+sf.area+' m² | Qty: '+sf.qty+(sf.room?' | Room: '+sf.room:'')+'</div>';
  
  // Face finish
  h+='<div class="afp-section"><div class="afp-sec-hdr" style="background:#EFEBE9;color:#5D4037">Top/Front Face</div>';
  h+='<div class="afp-sec-body">';
  h+='<div class="afp-row"><span class="afp-lbl">Category:</span><select class="afp-sel" id="sfCatF" onchange="_sfCatChange(\'F\')" style="border-color:#8D6E63"><option value="">— None —</option><option value="Paint">🎨 Paint</option><option value="Wallpaper">🖼️ Wallpaper</option><option value="Cladding">🧱 Cladding</option><option value="Veneer">🪵 Veneer / Laminate</option><option value="Board Surface">📋 Board / Substrate</option></select></div>';
  h+='<div class="afp-row"><span class="afp-lbl">Finish:</span><select class="afp-sel" id="sfFinishF" onchange="_sfFinishDetail(\'F\')" style="border-color:#8D6E63"><option value="">— Select —</option></select></div>';
  h+='<div class="afp-row"><span class="afp-lbl">Shade:</span><input class="afp-input" id="sfShadeF" value="As Spec" style="border-color:#8D6E63"></div>';
  h+='<div id="sfDetailF" style="font-size:.48rem;color:#888;padding:2px 0"></div>';
  h+='</div></div>';
  
  // Back finish (optional)
  h+='<div class="afp-section"><div class="afp-sec-hdr" onclick="this.nextElementSibling.style.display=this.nextElementSibling.style.display===\'none\'?\'block\':\'none\'" style="background:#EFEBE9;color:#5D4037">Back Face (Optional) ▸</div>';
  h+='<div class="afp-sec-body" style="display:none">';
  h+='<div class="afp-row"><span class="afp-lbl">Category:</span><select class="afp-sel" id="sfCatB" onchange="_sfCatChange(\'B\')" style="border-color:#8D6E63"><option value="">— None —</option><option value="Paint">🎨 Paint</option><option value="Veneer">🪵 Veneer</option><option value="Board Surface">📋 Board</option></select></div>';
  h+='<div class="afp-row"><span class="afp-lbl">Finish:</span><select class="afp-sel" id="sfFinishB" style="border-color:#8D6E63"><option value="">— Select —</option></select></div>';
  h+='<div class="afp-row"><span class="afp-lbl">Shade:</span><input class="afp-input" id="sfShadeB" value="As Spec" style="border-color:#8D6E63"></div>';
  h+='</div></div>';
  
  h+='</div>';
  h+='<div class="afp-btn-row">';
  h+='<button class="afp-btn" style="background:#5D4037;color:#fff" onclick="_sfApplyFinish(\''+sf.id+'\')">✅ Apply</button>';
  h+='<button class="afp-btn afp-btn-clear" onclick="_sfClearFinish(\''+sf.id+'\')">✕ Clear</button>';
  h+='<button class="afp-btn afp-btn-close" style="margin-left:auto" onclick="document.getElementById(\'sfFinishPanel\').classList.remove(\'vis\')">Close</button>';
  h+='</div></div>';
  
  document.body.insertAdjacentHTML('beforeend',h);
  
  // Pre-populate if existing
  if(sf.finishFace&&sf.finishFace.cat){
    document.getElementById('sfCatF').value=sf.finishFace.cat;_sfCatChange('F');
    document.getElementById('sfFinishF').value=sf.finishFace.key;
    document.getElementById('sfShadeF').value=sf.finishFace.shade||'As Spec';
  }
  if(sf.finishBack&&sf.finishBack.cat){
    document.getElementById('sfCatB').value=sf.finishBack.cat;_sfCatChange('B');
    document.getElementById('sfFinishB').value=sf.finishBack.key;
    document.getElementById('sfShadeB').value=sf.finishBack.shade||'As Spec';
  }
}

function _sfCatChange(side){
  var cat=document.getElementById('sfCat'+side).value;
  var sel=document.getElementById('sfFinish'+side);
  sel.innerHTML='<option value="">— Select —</option>';
  if(!cat)return;
  for(var k in WALL_FINISH_DB){
    var f=WALL_FINISH_DB[k];if(f.cat!==cat)continue;
    var o=document.createElement('option');o.value=k;
    o.textContent=f.name+' (₹'+f.rate+'/m²)';
    sel.appendChild(o);
  }
}

function _sfFinishDetail(side){
  var key=document.getElementById('sfFinish'+side).value;
  var det=document.getElementById('sfDetail'+side);
  if(!det)return;
  if(!key||!WALL_FINISH_DB[key]){det.textContent='';return;}
  var f=WALL_FINISH_DB[key];
  det.textContent='📋 '+(f.material||f.name)+' | '+(f.method||'')+' | ₹'+f.rate+'/m² | '+f.code;
}

function _sfApplyFinish(sfId){
  svU();
  var sf=ARCH_SURFACES.find(function(s){return s.id==sfId;});
  if(!sf)return;
  var keyF=document.getElementById('sfFinishF').value;
  if(keyF&&WALL_FINISH_DB[keyF]){
    var f=WALL_FINISH_DB[keyF];
    sf.finishFace={key:keyF,name:f.name,type:f.type,cat:f.cat,shade:document.getElementById('sfShadeF').value||'As Spec',rate:f.rate||0};
  }else{sf.finishFace=null;}
  var keyB=(document.getElementById('sfFinishB')||{}).value;
  if(keyB&&WALL_FINISH_DB[keyB]){
    var fb=WALL_FINISH_DB[keyB];
    sf.finishBack={key:keyB,name:fb.name,type:fb.type,cat:fb.cat,shade:(document.getElementById('sfShadeB')||{}).value||'As Spec',rate:fb.rate||0};
  }else{sf.finishBack=null;}
  document.getElementById('cMode').textContent='✅ Finish applied to '+sf.tag+': '+(sf.finishFace?sf.finishFace.name:'None');
}

function _sfClearFinish(sfId){
  svU();
  var sf=ARCH_SURFACES.find(function(s){return s.id==sfId;});
  if(!sf)return;
  sf.finishFace=null;sf.finishBack=null;
  document.getElementById('sfCatF').value='';
  document.getElementById('sfFinishF').innerHTML='<option value="">— Select —</option>';
  document.getElementById('cMode').textContent='Finish cleared from '+sf.tag;
}

// ═══ MANAGE SURFACES — List / Edit / Delete ═══
function archManageSurfaces(){
  if(!ARCH_SURFACES.length){archAddSurface();return;}
  var overlay=document.createElement('div');overlay.id='_sfMgrOverlay';
  overlay.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.4);z-index:100000;display:flex;align-items:center;justify-content:center';
  var box=document.createElement('div');
  box.style.cssText='background:#fff;border-radius:12px;width:600px;max-height:85vh;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,0.3)';
  var h='<div style="background:linear-gradient(135deg,#5D4037,#795548);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center"><span style="font-weight:800;font-size:0.8rem">📋 Surface Finish Register ('+ARCH_SURFACES.length+' surfaces)</span>';
  h+='<button onclick="document.getElementById(\'_sfMgrOverlay\').remove()" style="background:rgba(255,255,255,.2);border:none;color:#fff;width:28px;height:28px;border-radius:50%;cursor:pointer;font-size:1rem">✕</button></div>';
  h+='<div style="max-height:60vh;overflow-y:auto;padding:8px">';
  h+='<table style="width:100%;border-collapse:collapse;font-size:0.55rem;font-family:Outfit"><thead><tr style="background:#EFEBE9">';
  h+='<th style="padding:4px 6px;border:1px solid #ddd;text-align:left">Tag</th>';
  h+='<th style="padding:4px 6px;border:1px solid #ddd;text-align:left">Type</th>';
  h+='<th style="padding:4px 6px;border:1px solid #ddd">Size</th>';
  h+='<th style="padding:4px 6px;border:1px solid #ddd">Area</th>';
  h+='<th style="padding:4px 6px;border:1px solid #ddd;text-align:left">Finish</th>';
  h+='<th style="padding:4px 6px;border:1px solid #ddd">Room</th>';
  h+='<th style="padding:4px 6px;border:1px solid #ddd">Actions</th></tr></thead><tbody>';
  ARCH_SURFACES.forEach(function(sf){
    h+='<tr>';
    h+='<td style="padding:3px 6px;border:1px solid #eee;font-weight:700">'+sf.tag+'</td>';
    h+='<td style="padding:3px 6px;border:1px solid #eee">'+sf.icon+' '+sf.typeName+'</td>';
    h+='<td style="padding:3px 6px;border:1px solid #eee;text-align:center">'+sf.w+'×'+sf.h+'mm ×'+sf.qty+'</td>';
    h+='<td style="padding:3px 6px;border:1px solid #eee;text-align:center">'+sf.area+' m²</td>';
    h+='<td style="padding:3px 6px;border:1px solid #eee">'+(sf.finishFace?sf.finishFace.name+' ('+sf.finishFace.shade+')':'<i style="color:#aaa">Not assigned</i>')+'</td>';
    h+='<td style="padding:3px 6px;border:1px solid #eee;text-align:center">'+(sf.room||'—')+'</td>';
    h+='<td style="padding:3px 6px;border:1px solid #eee;text-align:center">';
    h+='<button onclick="document.getElementById(\'_sfMgrOverlay\').remove();_sfOpenFinishPanel(ARCH_SURFACES.find(function(s){return s.id=='+sf.id+';}))" style="padding:2px 6px;border:1px solid #8D6E63;border-radius:3px;cursor:pointer;font-size:.5rem;background:#EFEBE9;margin-right:2px">🎨 Finish</button>';
    h+='<button onclick="_sfDelete('+sf.id+')" style="padding:2px 6px;border:1px solid #E53935;border-radius:3px;cursor:pointer;font-size:.5rem;background:#FFEBEE;color:#C62828">✕</button>';
    h+='</td></tr>';
  });
  h+='</tbody></table></div>';
  h+='<div style="padding:8px 12px;border-top:1px solid #eee;display:flex;gap:8px">';
  h+='<button onclick="document.getElementById(\'_sfMgrOverlay\').remove();archAddSurface()" style="padding:6px 14px;background:#5D4037;color:#fff;border:none;border-radius:5px;cursor:pointer;font-family:Outfit;font-weight:700;font-size:0.65rem">➕ Add New Surface</button>';
  h+='<button onclick="document.getElementById(\'_sfMgrOverlay\').remove()" style="padding:6px 14px;border:1px solid #ccc;border-radius:5px;cursor:pointer;font-family:Outfit;font-weight:600;font-size:0.65rem;margin-left:auto">Close</button>';
  h+='</div>';
  box.innerHTML=h;overlay.appendChild(box);document.body.appendChild(overlay);
}

function _sfDelete(sfId){
  if(!confirm('Delete this surface?'))return;
  svU();
  ARCH_SURFACES=ARCH_SURFACES.filter(function(s){return s.id!=sfId;});
  document.getElementById('_sfMgrOverlay').remove();
  archManageSurfaces();
}

// ═══ SURFACE FINISH REGISTER — Unified schedule for ALL finishes ═══
SCH_CATS.surface_finish_register={name:'Surface Finish Register (All)',icon:'📋',group:'Architecture',color:'#795548',
  fields:['tag','surfaceType','desc','location','sideOrFace','finishCat','finishName','shade','grossArea','deductions','netArea','ratePerSqm','qty','totalArea','amount','code'],
  fieldLabels:['Tag','Surface','Description','Location','Side/Face','Category','Finish','Shade','Gross Area (m²)','Deductions (m²)','Net Area (m²)','Rate (₹/m²)','Qty','Total Area (m²)','Amount (₹)','Code'],
  getData:function(){var rows=[];
    // 1. Walls & Partitions with finishes
    if(typeof ARCH_WALLS!=='undefined')ARCH_WALLS.forEach(function(w){
      var p=w.props||{};
      var g=_archWallGross(w);
      var d=_archCalcDeductions(w.id);
      var netA=Math.max(0,g.grossArea-d.totalDeduct);
      ['A','B'].forEach(function(side){
        var fin=side==='A'?p.finishSideA:p.finishSideB;
        if(!fin||!fin.key)return;
        var fDef=WALL_FINISH_DB[fin.key]||{};
        rows.push({tag:w.tag,surfaceType:(p.type==='partition'?'Partition':'Wall')+' '+(p.thk||230)+'mm',
          desc:p.name||p.type||'Wall',location:'—',sideOrFace:'Side '+side,
          finishCat:fin.cat||fin.type||'',finishName:fin.name||'',shade:fin.shade||'As Spec',
          grossArea:g.grossArea,deductions:d.totalDeduct,netArea:Math.round(netA*100)/100,
          ratePerSqm:fin.rate||0,qty:1,totalArea:Math.round(netA*100)/100,
          amount:Math.round(netA*(fin.rate||0)),code:fDef.code||'',_raw:w});
      });
    });
    // 2. Custom surfaces (furniture, architectural)
    if(typeof ARCH_SURFACES!=='undefined')ARCH_SURFACES.forEach(function(sf){
      if(sf.finishFace&&sf.finishFace.key){
        var fDef=WALL_FINISH_DB[sf.finishFace.key]||{};
        var totA=sf.area*sf.qty;
        rows.push({tag:sf.tag,surfaceType:sf.typeName||'Custom',desc:sf.desc||'',location:sf.room||'—',
          sideOrFace:'Top/Front',finishCat:sf.finishFace.cat||'',finishName:sf.finishFace.name||'',
          shade:sf.finishFace.shade||'As Spec',grossArea:sf.area,deductions:0,
          netArea:sf.area,ratePerSqm:sf.finishFace.rate||0,qty:sf.qty,totalArea:Math.round(totA*100)/100,
          amount:Math.round(totA*(sf.finishFace.rate||0)),code:fDef.code||''});
      }
      if(sf.finishBack&&sf.finishBack.key){
        var fDef2=WALL_FINISH_DB[sf.finishBack.key]||{};
        var totA2=sf.area*sf.qty;
        rows.push({tag:sf.tag,surfaceType:sf.typeName||'Custom',desc:sf.desc||'',location:sf.room||'—',
          sideOrFace:'Back',finishCat:sf.finishBack.cat||'',finishName:sf.finishBack.name||'',
          shade:sf.finishBack.shade||'As Spec',grossArea:sf.area,deductions:0,
          netArea:sf.area,ratePerSqm:sf.finishBack.rate||0,qty:sf.qty,totalArea:Math.round(totA2*100)/100,
          amount:Math.round(totA2*(sf.finishBack.rate||0)),code:fDef2.code||''});
      }
    });
    return rows;}
};

// ═══ BOARD SURFACE SCHEDULE ═══
SCH_CATS.board_surface_qty={name:'Board / Substrate Schedule',icon:'📋',group:'Architecture',color:'#795548',
  fields:['tag','surfaceType','side','boardType','thickness','material','method','finishApplied','grossArea','deductions','netArea','sheets','ratePerSqm','amount','code'],
  fieldLabels:['Tag','Wall/Surface','Side','Board Type','Thk (mm)','Material','Method','Finish Applied','Gross Area (m²)','Deductions (m²)','Net Area (m²)','Sheets (8×4)','Rate (₹/m²)','Amount (₹)','Code'],
  getData:function(){var rows=[];
    // Walls with board finishes
    if(typeof ARCH_WALLS!=='undefined')ARCH_WALLS.forEach(function(w){
      var p=w.props||{};
      var g=_archWallGross(w);
      var d=_archCalcDeductions(w.id);
      var netA=Math.max(0,g.grossArea-d.totalDeduct);
      ['A','B'].forEach(function(side){
        var fin=side==='A'?p.finishSideA:p.finishSideB;
        if(!fin||fin.type!=='board')return;
        var fDef=WALL_FINISH_DB[fin.key]||{};
        var sheetArea=2.44*1.22;
        var sheets=Math.ceil(netA/sheetArea*1.08);
        rows.push({tag:w.tag,surfaceType:(p.name||p.type||'Wall')+' '+(p.thk||230)+'mm',side:'Side '+side,
          boardType:fin.name||fDef.name||'',thickness:fDef.thk||0,material:fDef.material||'',
          method:fDef.method||'',finishApplied:fDef.finish||'',
          grossArea:g.grossArea,deductions:d.totalDeduct,netArea:Math.round(netA*100)/100,
          sheets:sheets,ratePerSqm:fDef.rate||fin.rate||0,
          amount:Math.round(netA*(fDef.rate||fin.rate||0)),code:fDef.code||'',_raw:w});
      });
    });
    // Custom surfaces with board finishes
    if(typeof ARCH_SURFACES!=='undefined')ARCH_SURFACES.forEach(function(sf){
      ['finishFace','finishBack'].forEach(function(face){
        var fin=sf[face];if(!fin||fin.type!=='board')return;
        var fDef=WALL_FINISH_DB[fin.key]||{};
        var sheetArea=2.44*1.22;
        var totA=sf.area*sf.qty;
        var sheets=Math.ceil(totA/sheetArea*1.08);
        rows.push({tag:sf.tag,surfaceType:sf.typeName||'Surface',side:face==='finishFace'?'Top/Front':'Back',
          boardType:fin.name||fDef.name||'',thickness:fDef.thk||0,material:fDef.material||'',
          method:fDef.method||'',finishApplied:fDef.finish||'',
          grossArea:sf.area,deductions:0,netArea:Math.round(totA*100)/100,
          sheets:sheets,ratePerSqm:fDef.rate||fin.rate||0,
          amount:Math.round(totA*(fDef.rate||fin.rate||0)),code:fDef.code||''});
      });
    });
    return rows;}
};

console.log('✅ Surface Finish Register + Board Schedule + ARCH_SURFACES + Deduction Engine loaded');

SCH_CATS.plumbing_fit_qty={name:'Plumbing Fitting Schedule',icon:'🔧',group:'BOQ',color:'#5D4037',
  fields:['tag','system','fittingType','symbol','size','location','qty'],
  fieldLabels:['Tag','System','Fitting Type','Symbol','Size (mm)','Location','Qty'],
  getData:function(){if(typeof PF==='undefined'||!PF.length)return[];
    var map={};
    PF.forEach(function(f){
      var sys=PIPE_SYS[f.sys]||{name:f.sys};var fDef=PIPE_FIT[f.tp]||{name:f.tp,symbol:'?'};
      var key=f.sys+'_'+f.tp+'_'+f.size;
      if(!map[key])map[key]={tag:f.tag,system:sys.name||f.sys,fittingType:fDef.name||f.tp,symbol:fDef.symbol||'',size:f.size||'—',location:'',qty:0};
      map[key].qty++;
    });
    return Object.values(map);
  }
};

SCH_CATS.vert_conn_qty={name:'Vertical Pipe Connections',icon:'⬍',group:'BOQ',color:'#6A1B9A',
  fields:['tag','system','direction','size','fromElev','toElev','length','fixture','fittings'],
  fieldLabels:['Pipe Tag','System','Direction','Size (mm)','From Elev (mm)','To Elev (mm)','Length (mm)','Connected Fixture','Junction Fitting'],
  getData:function(){
    var rows=[];
    PP.forEach(function(p){
      if(!p._isVertical)return;
      var sys=PIPE_SYS[p.sys]||{name:p.sys};
      // Find junction fittings
      var jFits=PF.filter(function(f){return f._vertConn&&Math.sqrt((f.x-p.start.x)**2+(f.y-p.start.y)**2)<30;});
      var fitNames=jFits.map(function(f){return PIPE_FIT[f.tp]?PIPE_FIT[f.tp].name:f.tp;}).join(', ');
      rows.push({
        tag:p.tag,system:sys.name||p.sys,direction:p._vertDir==='down'?'⤓ Down':'⤒ Up',
        size:p.size||'—',fromElev:p._vertFromElev||'—',toElev:p._vertToElev||'—',
        length:p._vertLength||'—',fixture:p._connFixture||'—',fittings:fitNames||'—'
      });
    });
    // Also include PIPE_DROPS that have height
    if(typeof PIPE_DROPS!=='undefined')PIPE_DROPS.forEach(function(pd){
      if(pd._vertPipe)return; // Already counted above
      if(!pd.height)return;
      var sys=PIPE_SYS[pd.sys]||{name:pd.sys};
      rows.push({
        tag:'DROP',system:sys.name||pd.sys,direction:pd.dir==='down'?'⤓ Down':'⤒ Up',
        size:pd.size||'—',fromElev:pd._fromElev||'—',toElev:pd._toElev||'—',
        length:pd.height||'—',fixture:pd._toFixture||'—',fittings:'—'
      });
    });
    return rows;
  }
};

// ═══ WALLPAPER SCHEDULE + WALL FINISH SCHEDULE — Schedule Hub categories ═══
SCH_CATS.wallpaper_qty={name:'Wallpaper Schedule',icon:'🖼️',group:'Architecture',color:'#CE93D8',
  fields:['tag','surfaceType','side','wallpaperType','texture','rollSize','grossArea','doorDeduct','winDeduct','openDeduct','netArea','wastage','rollsRequired','ratePerSqm','amount','shade','brand','code'],
  fieldLabels:['Tag','Wall/Surface','Side','Wallpaper Type','Texture','Roll Size','Gross Area (m²)','Door Ded. (m²)','Win Ded. (m²)','Opening Ded. (m²)','Net Area (m²)','Wastage %','Rolls Reqd','Rate (₹/m²)','Amount (₹)','Shade','Brand','Code'],
  getData:function(){var rows=[];
    if(typeof ARCH_WALLS!=='undefined')ARCH_WALLS.forEach(function(w){
      var p=w.props||{};
      var g=(typeof _archWallGross==='function')?_archWallGross(w):{grossArea:0};
      var d=(typeof _archCalcDeductions==='function')?_archCalcDeductions(w.id):{doorArea:0,windowArea:0,openingArea:0,totalDeduct:0};
      var netA=Math.max(0,g.grossArea-d.totalDeduct);
      ['A','B'].forEach(function(side){
        var fin=side==='A'?p.finishSideA:p.finishSideB;
        if(!fin||fin.type!=='wallpaper')return;
        var fDef=WALL_FINISH_DB[fin.key]||{};
        var waste=fDef.wastage||15;var areaWithWaste=netA*(1+waste/100);
        var rollCov=fDef.coverage||5.3;var rolls=Math.ceil(areaWithWaste/rollCov);
        var rate=fDef.rate||fin.rate||0;
        rows.push({tag:w.tag,surfaceType:(p.name||p.type||'Wall')+' '+(p.thk||230)+'mm',side:'Side '+side,
          wallpaperType:fin.name||fDef.name||'',texture:fDef.texture||'',
          rollSize:(fDef.rollW||0.53)+'m × '+(fDef.rollL||10.05)+'m',
          grossArea:g.grossArea,doorDeduct:d.doorArea,winDeduct:d.windowArea,openDeduct:d.openingArea,
          netArea:Math.round(netA*100)/100,wastage:waste,rollsRequired:rolls,ratePerSqm:rate,
          amount:Math.round(netA*rate),shade:fin.shade||'As Spec',brand:fDef.brand||'',code:fDef.code||'',_raw:w});
      });
    });
    if(typeof ARCH_SURFACES!=='undefined')ARCH_SURFACES.forEach(function(sf){
      ['finishFace','finishBack'].forEach(function(face){
        var fin=sf[face];if(!fin||fin.type!=='wallpaper')return;
        var fDef=WALL_FINISH_DB[fin.key]||{};var totA=sf.area*sf.qty;
        var waste=fDef.wastage||15;var areaWaste=totA*(1+waste/100);
        var rollCov=fDef.coverage||5.3;var rolls=Math.ceil(areaWaste/rollCov);
        rows.push({tag:sf.tag,surfaceType:sf.icon+' '+sf.typeName,side:face==='finishFace'?'Front':'Back',
          wallpaperType:fin.name||fDef.name||'',texture:fDef.texture||'',
          rollSize:(fDef.rollW||0.53)+'m × '+(fDef.rollL||10.05)+'m',
          grossArea:sf.area,doorDeduct:0,winDeduct:0,openDeduct:0,
          netArea:Math.round(totA*100)/100,wastage:waste,rollsRequired:rolls,
          ratePerSqm:fDef.rate||0,amount:Math.round(totA*(fDef.rate||0)),
          shade:fin.shade||'As Spec',brand:fDef.brand||'',code:fDef.code||''});
      });
    });
    return rows;}
};

SCH_CATS.wall_finish_schedule={name:'Wall Finish Schedule (All)',icon:'🎨',group:'Architecture',color:'#AB47BC',
  fields:['tag','wallType','thickness','length','height','sideA_type','sideA_finish','sideA_shade','sideA_rate','sideB_type','sideB_finish','sideB_shade','sideB_rate','grossArea','doorDeduct','winDeduct','openDeduct','netArea','totalCost'],
  fieldLabels:['Tag','Wall Type','Thk (mm)','Length (m)','Height (mm)','Side A Type','Side A Finish','Side A Shade','A Rate (₹/m²)','Side B Type','Side B Finish','Side B Shade','B Rate (₹/m²)','Gross Area (m²)','Door Ded. (m²)','Window Ded. (m²)','Opening Ded. (m²)','Net Area (m²)','Total Cost (₹)'],
  getData:function(){if(typeof ARCH_WALLS==='undefined')return[];
    var rows=ARCH_WALLS.map(function(w){
      var p=w.props||{};
      var g=(typeof _archWallGross==='function')?_archWallGross(w):{len:0,ht:0,grossArea:0};
      var d=(typeof _archCalcDeductions==='function')?_archCalcDeductions(w.id):{doorArea:0,windowArea:0,openingArea:0,totalDeduct:0};
      var netA=Math.max(0,g.grossArea-d.totalDeduct);
      var fA=p.finishSideA||{};var fB=p.finishSideB||{};
      var costA=netA*(fA.rate||0);var costB=netA*(fB.rate||0);
      return{tag:w.tag,wallType:p.name||p.type||'Wall',thickness:p.thk||230,length:g.len,height:g.ht,
        sideA_type:fA.type||'(not assigned)',sideA_finish:fA.name||'—',sideA_shade:fA.shade||'—',sideA_rate:fA.rate||0,
        sideB_type:fB.type||'(not assigned)',sideB_finish:fB.name||'—',sideB_shade:fB.shade||'—',sideB_rate:fB.rate||0,
        grossArea:g.grossArea,doorDeduct:d.doorArea,winDeduct:d.windowArea,openDeduct:d.openingArea,
        netArea:Math.round(netA*100)/100,totalCost:Math.round(costA+costB),_raw:w};
    });
    // Add custom surfaces
    if(typeof ARCH_SURFACES!=='undefined')ARCH_SURFACES.forEach(function(sf){
      rows.push({tag:sf.tag,wallType:sf.typeName||'Surface',thickness:'—',length:'—',height:'—',
        sideA_type:(sf.finishFace||{}).type||'(not assigned)',sideA_finish:(sf.finishFace||{}).name||'—',
        sideA_shade:(sf.finishFace||{}).shade||'—',sideA_rate:(sf.finishFace||{}).rate||0,
        sideB_type:(sf.finishBack||{}).type||'(not assigned)',sideB_finish:(sf.finishBack||{}).name||'—',
        sideB_shade:(sf.finishBack||{}).shade||'—',sideB_rate:(sf.finishBack||{}).rate||0,
        grossArea:sf.area*sf.qty,doorDeduct:0,winDeduct:0,openDeduct:0,
        netArea:sf.area*sf.qty,totalCost:Math.round(sf.area*sf.qty*((sf.finishFace||{}).rate||0)+sf.area*sf.qty*((sf.finishBack||{}).rate||0))});
    });
    return rows;}
};

SCH_CATS.cladding_qty={name:'Cladding Schedule',icon:'🧱',group:'Architecture',color:'#8D6E63',
  fields:['tag','surfaceType','side','claddingType','material','thickness','method','grossArea','doorDeduct','winDeduct','openDeduct','netArea','ratePerSqm','amount','code'],
  fieldLabels:['Tag','Wall/Surface','Side','Cladding Type','Material','Thk (mm)','Method','Gross Area (m²)','Door Ded. (m²)','Win Ded. (m²)','Opening Ded. (m²)','Net Area (m²)','Rate (₹/m²)','Amount (₹)','Code'],
  getData:function(){var rows=[];
    if(typeof ARCH_WALLS!=='undefined')ARCH_WALLS.forEach(function(w){
      var p=w.props||{};
      var g=(typeof _archWallGross==='function')?_archWallGross(w):{grossArea:0};
      var d=(typeof _archCalcDeductions==='function')?_archCalcDeductions(w.id):{doorArea:0,windowArea:0,openingArea:0,totalDeduct:0};
      var netA=Math.max(0,g.grossArea-d.totalDeduct);
      ['A','B'].forEach(function(side){
        var fin=side==='A'?p.finishSideA:p.finishSideB;
        if(!fin||fin.type!=='cladding')return;
        var fDef=WALL_FINISH_DB[fin.key]||{};
        rows.push({tag:w.tag,surfaceType:(p.name||p.type||'Wall')+' '+(p.thk||230)+'mm',side:'Side '+side,
          claddingType:fin.name||fDef.name||'',material:fDef.material||'',thickness:fDef.thk||0,
          method:fDef.method||'',grossArea:g.grossArea,doorDeduct:d.doorArea,winDeduct:d.windowArea,
          openDeduct:d.openingArea,netArea:Math.round(netA*100)/100,ratePerSqm:fDef.rate||fin.rate||0,
          amount:Math.round(netA*(fDef.rate||fin.rate||0)),code:fDef.code||'',_raw:w});
      });
    });
    if(typeof ARCH_SURFACES!=='undefined')ARCH_SURFACES.forEach(function(sf){
      ['finishFace','finishBack'].forEach(function(face){
        var fin=sf[face];if(!fin||fin.type!=='cladding')return;
        var fDef=WALL_FINISH_DB[fin.key]||{};var totA=sf.area*sf.qty;
        rows.push({tag:sf.tag,surfaceType:sf.icon+' '+sf.typeName,side:face==='finishFace'?'Front':'Back',
          claddingType:fin.name||fDef.name||'',material:fDef.material||'',thickness:fDef.thk||0,
          method:fDef.method||'',grossArea:sf.area,doorDeduct:0,winDeduct:0,openDeduct:0,
          netArea:Math.round(totA*100)/100,ratePerSqm:fDef.rate||0,
          amount:Math.round(totA*(fDef.rate||0)),code:fDef.code||''});
      });
    });
    return rows;}
};

// ═══════════════════════════════════════════════════════════════════════════
// HVAC COOLING LOAD — Room Properties Popup, Project Settings, Group Manager
// ═══════════════════════════════════════════════════════════════════════════

function _hvacDefaultObj(){return{
  roomType:'',application:'',occupancy:0,
  floorLoad:'applicable',ceilingLoad:'applicable',roofLoad:'na',
  freshAirMethod:'ashrae',freshAirCFM:0,greenStd:'none',
  freshAirSource:'base',exhaustCFM:0,hvacSystem:'vrf',
  infiltrationACH:0.15,exfiltrationACH:0,
  roofMaterial:null,floorMaterial:null,ceilingMaterial:null,
  doorType:null,doorArea:2.1,doorQty:1,
  lightingMode:'wpm2',lightingWpM2:0,lightingWatts:0,lightingFromFixtures:false,
  powerMode:'wpm2',powerWpM2:0,powerWatts:0,
  indoorTempC:null,indoorRH:null,outdoorTempC:null,outdoorRH:null,
  walls:[],glazing:[],
  calc:{envelopeW:0,solarW:0,lightingW:0,powerW:0,peopleW_sensible:0,peopleW_latent:0,
    infiltrationW:0,freshAirW:0,totalSensibleW:0,totalLatentW:0,totalW:0,totalTR:0,totalCFM:0,freshAirCFM:0},
  iduSelected:null,iduAuto:true,groupId:null,
  customLoadW:0,templateKey:null,templateType:null,dcBreakdown:null,dcTotalHeatW:0,exhaustACH:0
};}

function openRoomPropertiesPopup(areaArg){
  var area=areaArg||selArea;
  if(!area||(area.type!=='rect'&&area.type!=='poly')){toast('Select a rect/poly area first','warn');return;}
  var ex=document.getElementById('hvacRoomPopup');if(ex)ex.remove();
  if(!area.hvac)area.hvac=_hvacDefaultObj();
  var hv=area.hvac;
  var areaM2=calcPolyArea(area.pts)/(ppm*ppm);
  // Room type options
  var rtOpts='<option value="">— Select —</option>';
  if(typeof ROOM_TYPE_PRESETS!=='undefined'){Object.keys(ROOM_TYPE_PRESETS).forEach(function(k){
    var p=ROOM_TYPE_PRESETS[k];rtOpts+='<option value="'+k+'"'+(hv.roomType===k?' selected':'')+'>'+p.name+'</option>';
  });}
  // HVAC system options
  var sysOpts=[['vrf','VRF/VRV'],['ahu','AHU'],['fcu','FCU'],['split','Split AC'],['chilled_beam','Chilled Beam'],['doas','DOAS'],['none','None']];
  var sysHtml='';sysOpts.forEach(function(s){sysHtml+='<option value="'+s[0]+'"'+(hv.hvacSystem===s[0]?' selected':'')+'>'+s[1]+'</option>';});
  // Green standard
  var gsOpts=[['none','None'],['leed','LEED'],['griha','GRIHA']];
  var gsHtml='';gsOpts.forEach(function(g){gsHtml+='<option value="'+g[0]+'"'+(hv.greenStd===g[0]?' selected':'')+'>'+g[1]+'</option>';});
  // FA source
  var fasSrc=[['base','Base Builder'],['tenant','Tenant']];
  var fasHtml='';fasSrc.forEach(function(f){fasHtml+='<option value="'+f[0]+'"'+(hv.freshAirSource===f[0]?' selected':'')+'>'+f[1]+'</option>';});
  // Group options
  var grpHtml='<option value="">— None —</option>';
  if(typeof HVAC_GROUPS!=='undefined'){HVAC_GROUPS.forEach(function(g){
    grpHtml+='<option value="'+g.id+'"'+(hv.groupId===g.id?' selected':'')+'>'+g.name+'</option>';
  });}
  function ldSel(val){return '<option value="applicable"'+(val==='applicable'?' selected':'')+'>Applicable</option><option value="na"'+(val==='na'?' selected':'')+'>N/A</option>';}
  // IDU brands
  var iduBrands={};
  if(typeof VRF_IDU_DB!=='undefined'){VRF_IDU_DB.forEach(function(idu){iduBrands[idu.brand]=1;});}
  var brandHtml='<option value="">Auto</option>';Object.keys(iduBrands).forEach(function(b){brandHtml+='<option value="'+b+'">'+b+'</option>';});
  // Lighting/Power modes
  var lmWpm2=hv.lightingMode==='wpm2',lmW=hv.lightingMode==='watts',lmFix=hv.lightingMode==='fixtures';
  var pmWpm2=hv.powerMode==='wpm2',pmW=hv.powerMode==='watts';
  var hasOvr=hv.indoorTempC!==null||hv.outdoorTempC!==null;
  var defIn=typeof PROJECT_HVAC_DESIGN!=='undefined'?PROJECT_HVAC_DESIGN:{indoorDB:24,indoorRH:50,outdoorDB:43,outdoorRH:50};

  var ov=document.createElement('div');ov.id='hvacRoomPopup';
  ov.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.55);z-index:100010;display:flex;align-items:center;justify-content:center;font-family:"Outfit",sans-serif;';
  var html='<div style="background:#fff;border-radius:10px;width:680px;max-height:90vh;overflow-y:auto;box-shadow:0 12px 40px rgba(0,0,0,0.3);position:relative;">';
  // Header
  html+='<div style="background:linear-gradient(135deg,#00695C,#00838F);color:#fff;padding:14px 20px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center;">';
  html+='<div><div style="font-size:1.1rem;font-weight:700;">HVAC Room Properties</div>';
  html+='<div style="font-size:.75rem;opacity:.8;">'+(area.name||'Unnamed Area')+' | '+areaM2.toFixed(1)+' m\u00B2</div></div>';
  html+='<button onclick="document.getElementById(\'hvacRoomPopup\').remove()" style="background:none;border:none;color:#fff;font-size:1.3rem;cursor:pointer;">\u2715</button></div>';
  html+='<div style="padding:16px 20px;">';

  // SEC 0: Template Selector
  var tmplCabinOpts='<option value="">— None —</option>';
  if(typeof CABIN_TEMPLATES!=='undefined'){
    var _tmplCats={};Object.keys(CABIN_TEMPLATES).forEach(function(k){
      var t=CABIN_TEMPLATES[k];var cat=t.cat||'Meeting';
      if(!_tmplCats[cat])_tmplCats[cat]=[];
      _tmplCats[cat].push({key:k,t:t});
    });
    Object.keys(_tmplCats).forEach(function(cat){
      tmplCabinOpts+='<optgroup label="'+cat+'">';
      _tmplCats[cat].forEach(function(e){
        tmplCabinOpts+='<option value="'+e.key+'"'+(hv.templateKey===e.key&&hv.templateType==='cabin'?' selected':'')+'>'+e.t.name+' ('+e.t.desc+')</option>';
      });
      tmplCabinOpts+='</optgroup>';
    });
  }
  var tmplDcOpts='<option value="">— None —</option>';
  if(typeof DATACOM_TEMPLATES!=='undefined'){Object.keys(DATACOM_TEMPLATES).forEach(function(k){
    var t=DATACOM_TEMPLATES[k];
    var lbl=t.name;if(t.type==='ups'&&t.upsQty>1)lbl+=' ['+t.upsQty+' units]';
    tmplDcOpts+='<option value="'+k+'"'+(hv.templateKey===k&&hv.templateType==='datacom'?' selected':'')+'>'+lbl+'</option>';
  });}
  html+='<div style="margin-bottom:12px;background:#E0F2F1;border-radius:6px;padding:10px 12px;border:1px solid #80CBC4;">';
  html+='<div style="font-weight:700;font-size:.85rem;color:#00695C;margin-bottom:6px;">Quick Template</div>';
  html+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;">';
  html+='<div><label style="font-size:.68rem;color:#555;">Room Template</label><select id="hrpTmplCabin" style="width:100%;padding:4px 6px;border:1px solid #80CBC4;border-radius:4px;font-size:.72rem;background:#fff;" onchange="if(this.value)document.getElementById(\'hrpTmplDC\').value=\'\'">'+tmplCabinOpts+'</select></div>';
  html+='<div><label style="font-size:.68rem;color:#555;">Server / UPS / Battery</label><select id="hrpTmplDC" style="width:100%;padding:4px 6px;border:1px solid #80CBC4;border-radius:4px;font-size:.72rem;background:#fff;" onchange="if(this.value)document.getElementById(\'hrpTmplCabin\').value=\'\'">'+tmplDcOpts+'</select></div>';
  html+='</div>';
  html+='<div style="display:grid;grid-template-columns:1fr auto auto;gap:6px 10px;margin-top:6px;align-items:end;">';
  html+='<div><label style="font-size:.68rem;color:#555;">Custom Load (Watts) — extra heat to add</label><input id="hrpTmplCustomW" type="number" min="0" step="50" value="'+(hv.customLoadW||0)+'" style="width:100%;padding:4px 6px;border:1px solid #80CBC4;border-radius:4px;font-size:.75rem;background:#fff;box-sizing:border-box;" placeholder="0"></div>';
  html+='<button onclick="_hrpApplyTemplate()" style="padding:5px 14px;background:#00695C;color:#fff;border:none;border-radius:4px;font-size:.72rem;cursor:pointer;font-weight:600;white-space:nowrap;">Apply Template</button>';
  html+='<span id="hrpTmplStatus" style="font-size:.68rem;color:#00838F;"></span></div></div>';

  // SEC 1: Room Identity
  html+='<div style="margin-bottom:12px;"><div style="font-weight:700;font-size:.85rem;color:#00695C;border-bottom:2px solid #00695C;padding-bottom:3px;margin-bottom:8px;">Room Identity</div>';
  html+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;">';
  html+='<div><label style="font-size:.7rem;color:#666;">Room Type</label><select id="hrpRoomType" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;" onchange="_hrpTypeChange()">'+rtOpts+'</select></div>';
  html+='<div><label style="font-size:.7rem;color:#666;">Application</label><input id="hrpApp" value="'+(hv.application||'')+'" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;" placeholder="e.g. Open Plan Office"></div>';
  html+='</div></div>';

  // SEC 2: Occupancy & Ventilation
  html+='<div style="margin-bottom:12px;"><div style="font-weight:700;font-size:.85rem;color:#00695C;border-bottom:2px solid #00695C;padding-bottom:3px;margin-bottom:8px;">Occupancy & Ventilation</div>';
  html+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px 12px;">';
  html+='<div><label style="font-size:.7rem;color:#666;">Occupancy (people)</label><input id="hrpOcc" type="number" min="0" value="'+(hv.occupancy||0)+'" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;" onchange="_hrpCalcFA()"></div>';
  html+='<div><label style="font-size:.7rem;color:#666;">Fresh Air (CFM)</label><input id="hrpFA" type="number" min="0" value="'+(hv.freshAirCFM||0)+'" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;background:'+(hv.freshAirMethod==='ashrae'?'#e8f5e9':'#fff')+';" '+(hv.freshAirMethod==='ashrae'?'readonly':'')+' title="'+(hv.freshAirMethod==='ashrae'?'Auto from ASHRAE 62.1':'Manual entry')+'"></div>';
  html+='<div><label style="font-size:.7rem;color:#666;">Exhaust (CFM)</label><input id="hrpExh" type="number" min="0" value="'+(hv.exhaustCFM||0)+'" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
  html+='</div>';
  html+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px 12px;margin-top:6px;">';
  html+='<div><label style="font-size:.7rem;color:#666;">FA Method</label><select id="hrpFAMethod" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;" onchange="_hrpFAMethodChange()"><option value="ashrae"'+(hv.freshAirMethod==='ashrae'?' selected':'')+'>ASHRAE 62.1</option><option value="manual"'+(hv.freshAirMethod==='manual'?' selected':'')+'>Manual</option></select></div>';
  html+='<div><label style="font-size:.7rem;color:#666;">Green Standard</label><select id="hrpGreen" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;" onchange="_hrpCalcFA()">'+gsHtml+'</select></div>';
  html+='<div><label style="font-size:.7rem;color:#666;">FA Source</label><select id="hrpFASrc" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;">'+fasHtml+'</select></div>';
  html+='</div></div>';

  // SEC 3: HVAC System
  html+='<div style="margin-bottom:12px;"><div style="font-weight:700;font-size:.85rem;color:#00695C;border-bottom:2px solid #00695C;padding-bottom:3px;margin-bottom:8px;">HVAC System</div>';
  html+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;">';
  html+='<div><label style="font-size:.7rem;color:#666;">System Type</label><select id="hrpSys" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;">'+sysHtml+'</select></div>';
  html+='<div><label style="font-size:.7rem;color:#666;">Group</label><select id="hrpGroup" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;">'+grpHtml+'</select></div>';
  html+='</div></div>';

  // SEC 4: Envelope
  // Helper to build material dropdown from BUILDING_MATERIALS
  function matSel(catKey,curVal){
    var opts='<option value="">— Default —</option>';
    if(typeof BUILDING_MATERIALS!=='undefined'&&BUILDING_MATERIALS[catKey]){
      var db=BUILDING_MATERIALS[catKey];var cats={};
      Object.keys(db).forEach(function(k){var m=db[k];if(!cats[m.cat])cats[m.cat]=[];cats[m.cat].push({key:k,m:m});});
      Object.keys(cats).forEach(function(c){
        opts+='<optgroup label="'+c+'">';
        cats[c].forEach(function(e){opts+='<option value="'+e.key+'"'+(curVal===e.key?' selected':'')+'>'+e.m.name+' ('+e.m.u+')'+'</option>';});
        opts+='</optgroup>';
      });
    }return opts;
  }
  html+='<div style="margin-bottom:12px;"><div style="font-weight:700;font-size:.85rem;color:#00695C;border-bottom:2px solid #00695C;padding-bottom:3px;margin-bottom:8px;">Envelope Loads</div>';
  html+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr 1fr;gap:6px 12px;">';
  html+='<div><label style="font-size:.7rem;color:#666;">Floor Load</label><select id="hrpFloor" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.72rem;">'+ldSel(hv.floorLoad)+'</select></div>';
  html+='<div><label style="font-size:.7rem;color:#666;">Ceiling Load</label><select id="hrpCeil" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.72rem;">'+ldSel(hv.ceilingLoad)+'</select></div>';
  html+='<div><label style="font-size:.7rem;color:#666;">Roof Load</label><select id="hrpRoof" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.72rem;">'+ldSel(hv.roofLoad)+'</select></div>';
  html+='<div><label style="font-size:.7rem;color:#666;">Infiltration ACH</label><input id="hrpInfACH" type="number" step="0.05" min="0" value="'+(hv.infiltrationACH||0)+'" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
  html+='<div><label style="font-size:.7rem;color:#666;">Exfiltration ACH</label><input id="hrpExfACH" type="number" step="0.05" min="0" value="'+(hv.exfiltrationACH||0)+'" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
  html+='</div>';
  // Material dropdowns
  html+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px 12px;margin-top:6px;">';
  html+='<div><label style="font-size:.68rem;color:#666;">Roof Material</label><select id="hrpRoofMat" style="width:100%;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.68rem;">'+matSel('roof',hv.roofMaterial)+'</select></div>';
  html+='<div><label style="font-size:.68rem;color:#666;">Floor Material</label><select id="hrpFloorMat" style="width:100%;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.68rem;">'+matSel('floor',hv.floorMaterial)+'</select></div>';
  html+='<div><label style="font-size:.68rem;color:#666;">Ceiling Material</label><select id="hrpCeilMat" style="width:100%;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.68rem;">'+matSel('ceiling',hv.ceilingMaterial)+'</select></div>';
  html+='</div>';
  // Door section
  html+='<div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:6px 12px;margin-top:6px;">';
  html+='<div><label style="font-size:.68rem;color:#666;">Door Type</label><select id="hrpDoorType" style="width:100%;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.68rem;">'+matSel('door',hv.doorType)+'</select></div>';
  html+='<div><label style="font-size:.68rem;color:#666;">Door Area m\u00B2</label><input id="hrpDoorArea" type="number" step="0.1" min="0" value="'+(hv.doorArea||2.1)+'" style="width:100%;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
  html+='<div><label style="font-size:.68rem;color:#666;">Door Qty</label><input id="hrpDoorQty" type="number" min="0" value="'+(hv.doorQty||1)+'" style="width:100%;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
  html+='</div></div>';

  // SEC 5: Internal Loads
  html+='<div style="margin-bottom:12px;"><div style="font-weight:700;font-size:.85rem;color:#00695C;border-bottom:2px solid #00695C;padding-bottom:3px;margin-bottom:8px;">Internal Loads</div>';
  // Lighting row
  html+='<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">';
  html+='<span style="font-size:.72rem;color:#666;min-width:55px;">Lighting:</span>';
  html+='<label style="font-size:.7rem;display:flex;align-items:center;gap:3px;"><input type="radio" name="hrpLtMode" value="wpm2"'+(lmWpm2?' checked':'')+' onchange="_hrpLtModeChange()">W/m\u00B2</label>';
  html+='<input id="hrpLtWpm2" type="number" step="0.5" min="0" value="'+(hv.lightingWpM2||0)+'" style="width:70px;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;'+(lmWpm2?'':'opacity:.4;pointer-events:none;')+'" onchange="_hrpLtValChange(\'wpm2\')">';
  html+='<label style="font-size:.7rem;display:flex;align-items:center;gap:3px;"><input type="radio" name="hrpLtMode" value="watts"'+(lmW?' checked':'')+' onchange="_hrpLtModeChange()">Watts</label>';
  html+='<input id="hrpLtWatts" type="number" step="1" min="0" value="'+(hv.lightingWatts||0)+'" style="width:80px;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;'+(lmW?'':'opacity:.4;pointer-events:none;')+'" onchange="_hrpLtValChange(\'watts\')">';
  html+='<label style="font-size:.7rem;display:flex;align-items:center;gap:3px;"><input type="radio" name="hrpLtMode" value="fixtures"'+(lmFix?' checked':'')+' onchange="_hrpLtModeChange()">From Fixtures</label>';
  html+='<span id="hrpLtFixVal" style="font-size:.72rem;color:#00838F;font-weight:600;">'+(lmFix?'detecting...':'\u2014')+'</span>';
  html+='</div>';
  // Power row
  html+='<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">';
  html+='<span style="font-size:.72rem;color:#666;min-width:55px;">Power:</span>';
  html+='<label style="font-size:.7rem;display:flex;align-items:center;gap:3px;"><input type="radio" name="hrpPwMode" value="wpm2"'+(pmWpm2?' checked':'')+' onchange="_hrpPwModeChange()">W/m\u00B2</label>';
  html+='<input id="hrpPwWpm2" type="number" step="0.5" min="0" value="'+(hv.powerWpM2||0)+'" style="width:70px;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;'+(pmWpm2?'':'opacity:.4;pointer-events:none;')+'">';
  html+='<label style="font-size:.7rem;display:flex;align-items:center;gap:3px;"><input type="radio" name="hrpPwMode" value="watts"'+(pmW?' checked':'')+' onchange="_hrpPwModeChange()">Watts</label>';
  html+='<input id="hrpPwWatts" type="number" step="1" min="0" value="'+(hv.powerWatts||0)+'" style="width:80px;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;'+(pmW?'':'opacity:.4;pointer-events:none;')+'">';
  html+='</div></div>';

  // SEC 6: Design Override
  html+='<div style="margin-bottom:12px;"><div style="font-weight:700;font-size:.85rem;color:#00695C;border-bottom:2px solid #00695C;padding-bottom:3px;margin-bottom:8px;">Design Conditions Override</div>';
  html+='<label style="font-size:.72rem;display:flex;align-items:center;gap:4px;margin-bottom:6px;"><input type="checkbox" id="hrpOvrChk"'+(hasOvr?' checked':'')+' onchange="_hrpOvrToggle()"> Override project defaults for this room</label>';
  html+='<div id="hrpOvrFields" style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:6px 12px;'+(hasOvr?'':'opacity:.4;pointer-events:none;')+'">';
  html+='<div><label style="font-size:.68rem;color:#666;">Indoor Temp \u00B0C</label><input id="hrpIndoorT" type="number" step="0.5" value="'+(hv.indoorTempC!==null?hv.indoorTempC:defIn.indoorDB)+'" style="width:100%;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
  html+='<div><label style="font-size:.68rem;color:#666;">Indoor RH %</label><input id="hrpIndoorRH" type="number" step="1" value="'+(hv.indoorRH!==null?hv.indoorRH:defIn.indoorRH)+'" style="width:100%;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
  html+='<div><label style="font-size:.68rem;color:#666;">Outdoor DB \u00B0C</label><input id="hrpOutdoorT" type="number" step="0.5" value="'+(hv.outdoorTempC!==null?hv.outdoorTempC:defIn.outdoorDB)+'" style="width:100%;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
  html+='<div><label style="font-size:.68rem;color:#666;">Outdoor RH %</label><input id="hrpOutdoorRH" type="number" step="1" value="'+(hv.outdoorRH!==null?hv.outdoorRH:defIn.outdoorRH)+'" style="width:100%;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
  html+='</div></div>';

  // SEC 7: Walls
  html+='<div style="margin-bottom:12px;"><div style="font-weight:700;font-size:.85rem;color:#00695C;border-bottom:2px solid #00695C;padding-bottom:3px;margin-bottom:8px;">Detected Walls <button onclick="_hrpDetectWalls()" style="float:right;font-size:.65rem;padding:2px 8px;border:1px solid #00838F;background:#E0F7FA;border-radius:3px;cursor:pointer;color:#00695C;">Detect Walls</button></div>';
  html+='<div id="hrpWallsTable" style="max-height:120px;overflow-y:auto;font-size:.7rem;">';
  html+='<table style="width:100%;border-collapse:collapse;"><thead><tr style="background:#E0F7FA;"><th style="padding:2px 4px;text-align:left;">Tag</th><th>Type</th><th>Cat</th><th>U-Val</th><th>Area m\u00B2</th></tr></thead>';
  html+='<tbody id="hrpWallsTbody"></tbody></table></div></div>';

  // SEC 8: Results
  html+='<div style="margin-bottom:12px;background:#F1F8E9;border-radius:6px;padding:10px;">';
  html+='<div style="font-weight:700;font-size:.85rem;color:#33691E;margin-bottom:8px;">Cooling Load Results</div>';
  html+='<div id="hrpResults" style="display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;font-size:.72rem;">';
  html+='<div>Envelope (Walls/Roof/Floor): <b id="hrpResEnv">\u2014</b> W</div><div>Solar Gain: <b id="hrpResSol">\u2014</b> W</div>';
  html+='<div>Doors: <b id="hrpResDoor">\u2014</b> W</div><div>Partitions: <b id="hrpResPart">\u2014</b> W</div>';
  html+='<div>Lighting: <b id="hrpResLt">\u2014</b> W</div><div>Equipment: <b id="hrpResPw">\u2014</b> W</div>';
  html+='<div>People (Sensible): <b id="hrpResPpS">\u2014</b> W</div><div>People (Latent): <b id="hrpResPpL">\u2014</b> W</div>';
  html+='<div>Infiltration + Doors: <b id="hrpResInf">\u2014</b> W</div><div>Fresh Air: <b id="hrpResFA">\u2014</b> W</div>';
  html+='<div style="color:#E65100;">Custom Load: <b id="hrpResCust">\u2014</b> W</div><div></div>';
  html+='</div>';
  html+='<div style="margin-top:8px;display:flex;gap:20px;align-items:center;flex-wrap:wrap;">';
  html+='<div style="font-size:1rem;font-weight:800;color:#00695C;">Total: <span id="hrpResTot">\u2014</span> W</div>';
  html+='<div style="font-size:1.1rem;font-weight:800;color:#00838F;">= <span id="hrpResTR">\u2014</span> TR</div>';
  html+='<div style="font-size:.9rem;font-weight:700;color:#558B2F;"><span id="hrpResCFM">\u2014</span> CFM</div>';
  html+='<div style="font-size:.75rem;color:#666;">Fresh Air: <span id="hrpResFACFM">\u2014</span> CFM</div>';
  html+='</div></div>';

  // SEC 9: IDU Sizing
  html+='<div style="margin-bottom:12px;"><div style="font-weight:700;font-size:.85rem;color:#00695C;border-bottom:2px solid #00695C;padding-bottom:3px;margin-bottom:8px;">IDU Sizing</div>';
  html+='<div style="display:grid;grid-template-columns:auto 1fr 1fr 1fr;gap:6px 12px;align-items:center;">';
  html+='<label style="font-size:.72rem;display:flex;align-items:center;gap:3px;"><input type="checkbox" id="hrpIDUAuto"'+(hv.iduAuto!==false?' checked':'')+' onchange="_hrpIDUAutoToggle()"> Auto-size</label>';
  html+='<div><label style="font-size:.68rem;color:#666;">Brand</label><select id="hrpIDUBrand" style="width:100%;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.72rem;" onchange="_hrpIDUBrandChange()">'+brandHtml+'</select></div>';
  html+='<div><label style="font-size:.68rem;color:#666;">Type</label><select id="hrpIDUType" style="width:100%;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.72rem;" onchange="_hrpIDUTypeChange()"><option value="">\u2014</option></select></div>';
  html+='<div><label style="font-size:.68rem;color:#666;">Model</label><select id="hrpIDUModel" style="width:100%;padding:3px 5px;border:1px solid #ccc;border-radius:4px;font-size:.72rem;"><option value="">\u2014</option></select></div>';
  html+='</div>';
  html+='<div id="hrpIDUInfo" style="font-size:.7rem;color:#00838F;margin-top:4px;"></div></div>';

  // Actions
  html+='<div style="display:flex;gap:10px;justify-content:flex-end;padding-top:10px;border-top:1px solid #e0e0e0;">';
  html+='<button onclick="_hrpCalcLoad()" style="padding:8px 20px;background:#00838F;color:#fff;border:none;border-radius:5px;font-weight:700;cursor:pointer;font-size:.8rem;">Calculate</button>';
  html+='<button onclick="_hrpSaveClose()" style="padding:8px 20px;background:#00695C;color:#fff;border:none;border-radius:5px;font-weight:700;cursor:pointer;font-size:.8rem;">Save & Close</button>';
  html+='<button onclick="document.getElementById(\'hvacRoomPopup\').remove()" style="padding:8px 20px;background:#757575;color:#fff;border:none;border-radius:5px;cursor:pointer;font-size:.8rem;">Cancel</button>';
  html+='</div></div></div>';

  ov.innerHTML=html;document.body.appendChild(ov);
  ov.addEventListener('click',function(e){if(e.target===ov)ov.remove();});
  window._hrpArea=area;window._hrpM2=areaM2;
  _hrpDetectWalls();
  if(hv.lightingMode==='fixtures')_hrpDetectFixtures();
  if(hv.calc&&hv.calc.totalW>0)_hrpDisplayResults(hv.calc);
}

// ─── Room type auto-fill ───
// ─── Apply Template (cabin or datacom) ───
function _hrpApplyTemplate(){
  var cabSel=document.getElementById('hrpTmplCabin');
  var dcSel=document.getElementById('hrpTmplDC');
  var custWEl=document.getElementById('hrpTmplCustomW');
  var statusEl=document.getElementById('hrpTmplStatus');
  var cabKey=cabSel?cabSel.value:'';
  var dcKey=dcSel?dcSel.value:'';
  var custW=custWEl?parseFloat(custWEl.value)||0:0;
  if(!cabKey&&!dcKey){if(statusEl)statusEl.textContent='Select a template first';return;}
  var area=window._hrpArea;if(!area)return;
  if(cabKey){
    if(typeof applyCabinTemplate==='function')applyCabinTemplate(area,cabKey,custW);
    // Update all popup fields from area.hvac
    _hrpRefreshFields(area);
    if(statusEl)statusEl.textContent='Applied: '+CABIN_TEMPLATES[cabKey].name+(custW>0?' + '+custW+'W custom':'');
    toast('Meeting room template applied: '+CABIN_TEMPLATES[cabKey].name,'ok');
  } else if(dcKey){
    if(typeof applyDatacomTemplate==='function')applyDatacomTemplate(area,dcKey,{customLoadW:custW});
    _hrpRefreshFields(area);
    if(statusEl)statusEl.textContent='Applied: '+DATACOM_TEMPLATES[dcKey].name+(custW>0?' + '+custW+'W custom':'');
    toast('Datacom template applied: '+DATACOM_TEMPLATES[dcKey].name,'ok');
  }
  // Trigger recalculate display
  _hrpCalcAndDisplay();
}

// ─── Refresh popup fields from area.hvac after template apply ───
function _hrpRefreshFields(area){
  if(!area||!area.hvac)return;
  var h=area.hvac;
  var el=function(id){return document.getElementById(id);};
  // Room type
  var rtSel=el('hrpRoomType');
  if(rtSel){for(var i=0;i<rtSel.options.length;i++){if(rtSel.options[i].value===h.roomType){rtSel.selectedIndex=i;break;}}}
  if(el('hrpApp'))el('hrpApp').value=h.application||'';
  if(el('hrpOcc'))el('hrpOcc').value=h.occupancy||0;
  if(el('hrpFA'))el('hrpFA').value=h.freshAirCFM||0;
  if(el('hrpExh'))el('hrpExh').value=h.exhaustCFM||0;
  if(el('hrpInfACH'))el('hrpInfACH').value=h.infiltrationACH||0;
  // FA method
  var fmSel=el('hrpFAMethod');
  if(fmSel){for(var j=0;j<fmSel.options.length;j++){if(fmSel.options[j].value===h.freshAirMethod){fmSel.selectedIndex=j;break;}}}
  // Lighting
  var ltRadios=document.getElementsByName('hrpLtMode');
  ltRadios.forEach(function(r){r.checked=(r.value===h.lightingMode);});
  if(el('hrpLtWpm2')){el('hrpLtWpm2').value=h.lightingWpM2||0;el('hrpLtWpm2').style.opacity=h.lightingMode==='wpm2'?'1':'.4';el('hrpLtWpm2').style.pointerEvents=h.lightingMode==='wpm2'?'auto':'none';}
  if(el('hrpLtWatts')){el('hrpLtWatts').value=h.lightingWatts||0;el('hrpLtWatts').style.opacity=h.lightingMode==='watts'?'1':'.4';el('hrpLtWatts').style.pointerEvents=h.lightingMode==='watts'?'auto':'none';}
  // Power
  var pwRadios=document.getElementsByName('hrpPwMode');
  pwRadios.forEach(function(r){r.checked=(r.value===h.powerMode);});
  if(el('hrpPwWpm2')){el('hrpPwWpm2').value=h.powerWpM2||0;el('hrpPwWpm2').style.opacity=h.powerMode==='wpm2'?'1':'.4';el('hrpPwWpm2').style.pointerEvents=h.powerMode==='wpm2'?'auto':'none';}
  if(el('hrpPwWatts')){el('hrpPwWatts').value=h.powerWatts||0;el('hrpPwWatts').style.opacity=h.powerMode==='watts'?'1':'.4';el('hrpPwWatts').style.pointerEvents=h.powerMode==='watts'?'auto':'none';}
  // Exhaust ACH
  if(el('hrpExfACH'))el('hrpExfACH').value=h.exfiltrationACH||0;
  // Custom load
  if(el('hrpTmplCustomW'))el('hrpTmplCustomW').value=h.customLoadW||0;
}

function _hrpTypeChange(){
  var sel=document.getElementById('hrpRoomType');if(!sel)return;
  var k=sel.value;if(!k||typeof ROOM_TYPE_PRESETS==='undefined'||!ROOM_TYPE_PRESETS[k])return;
  var p=ROOM_TYPE_PRESETS[k];var m2=window._hrpM2||1;
  document.getElementById('hrpApp').value=p.name;
  document.getElementById('hrpOcc').value=Math.max(1,Math.round(p.occPer100m2*m2/100));
  document.getElementById('hrpInfACH').value=p.infiltACH||0.15;
  var sysEl=document.getElementById('hrpSys');
  if(sysEl){for(var i=0;i<sysEl.options.length;i++){if(sysEl.options[i].value===p.hvac){sysEl.selectedIndex=i;break;}}}
  var ltRadios=document.getElementsByName('hrpLtMode');
  ltRadios.forEach(function(r){if(r.value==='wpm2')r.checked=true;});
  document.getElementById('hrpLtWpm2').value=p.lightWpM2||0;
  document.getElementById('hrpLtWpm2').style.cssText+='opacity:1;pointer-events:auto;';
  document.getElementById('hrpLtWatts').style.cssText+='opacity:.4;pointer-events:none;';
  var pwRadios=document.getElementsByName('hrpPwMode');
  pwRadios.forEach(function(r){if(r.value==='wpm2')r.checked=true;});
  document.getElementById('hrpPwWpm2').value=p.powerWpM2||0;
  document.getElementById('hrpPwWpm2').style.cssText+='opacity:1;pointer-events:auto;';
  document.getElementById('hrpPwWatts').style.cssText+='opacity:.4;pointer-events:none;';
  _hrpCalcFA();
  toast('Auto-filled from '+p.name,'ok');
}

// ─── Fresh air calculation ───
function _hrpCalcFA(){
  var method=document.getElementById('hrpFAMethod');if(!method||method.value!=='ashrae')return;
  var roomType=document.getElementById('hrpRoomType').value;
  var occ=parseInt(document.getElementById('hrpOcc').value)||0;
  var m2=window._hrpM2||0;
  var green=document.getElementById('hrpGreen').value;
  if(typeof calcASHRAE62FreshAir==='function'){
    document.getElementById('hrpFA').value=Math.round(calcASHRAE62FreshAir(roomType,occ,m2,green));
  }
}
function _hrpFAMethodChange(){
  var method=document.getElementById('hrpFAMethod').value;
  var faInput=document.getElementById('hrpFA');
  if(method==='ashrae'){faInput.readOnly=true;faInput.style.background='#e8f5e9';_hrpCalcFA();}
  else{faInput.readOnly=false;faInput.style.background='#fff';}
}

// ─── Lighting/power mode toggles ───
function _hrpLtModeChange(){
  var mode=document.querySelector('input[name="hrpLtMode"]:checked').value;
  var wpm2=document.getElementById('hrpLtWpm2'),w=document.getElementById('hrpLtWatts');
  wpm2.style.opacity=mode==='wpm2'?'1':'.4';wpm2.style.pointerEvents=mode==='wpm2'?'auto':'none';
  w.style.opacity=mode==='watts'?'1':'.4';w.style.pointerEvents=mode==='watts'?'auto':'none';
  if(mode==='fixtures')_hrpDetectFixtures();
}
function _hrpLtValChange(which){
  var m2=window._hrpM2||1;
  if(which==='wpm2'){document.getElementById('hrpLtWatts').value=Math.round((parseFloat(document.getElementById('hrpLtWpm2').value)||0)*m2);}
  else{document.getElementById('hrpLtWpm2').value=((parseFloat(document.getElementById('hrpLtWatts').value)||0)/m2).toFixed(1);}
}
function _hrpPwModeChange(){
  var mode=document.querySelector('input[name="hrpPwMode"]:checked').value;
  var wpm2=document.getElementById('hrpPwWpm2'),w=document.getElementById('hrpPwWatts');
  wpm2.style.opacity=mode==='wpm2'?'1':'.4';wpm2.style.pointerEvents=mode==='wpm2'?'auto':'none';
  w.style.opacity=mode==='watts'?'1':'.4';w.style.pointerEvents=mode==='watts'?'auto':'none';
}
function _hrpDetectFixtures(){
  var area=window._hrpArea;if(!area)return;
  var w=0;if(typeof _sumFixtureLightingInArea==='function')w=_sumFixtureLightingInArea(area);
  var el=document.getElementById('hrpLtFixVal');
  if(el)el.textContent=w>0?w.toFixed(0)+' W':'0 W (no fixtures)';
}

// ─── Design override toggle ───
function _hrpOvrToggle(){
  var chk=document.getElementById('hrpOvrChk').checked;
  var fields=document.getElementById('hrpOvrFields');
  fields.style.opacity=chk?'1':'.4';fields.style.pointerEvents=chk?'auto':'none';
}

// ─── Detect walls ───
function _hrpDetectWalls(){
  var area=window._hrpArea;if(!area)return;
  var walls=[];if(typeof detectWallsForArea==='function')walls=detectWallsForArea(area);
  var tbody=document.getElementById('hrpWallsTbody');if(!tbody)return;
  if(walls.length===0){tbody.innerHTML='<tr><td colspan="5" style="text-align:center;color:#999;padding:8px;">No walls detected near this area</td></tr>';return;}
  var h='';walls.forEach(function(w){
    var catColor=w.cat==='External'?'#D32F2F':w.cat==='Internal'?'#1565C0':'#757575';
    h+='<tr style="border-bottom:1px solid #eee;"><td style="padding:2px 4px;">'+w.wallId+'</td>';
    h+='<td style="padding:2px 4px;">'+(w.mat||'\u2014')+'</td>';
    h+='<td style="padding:2px 4px;color:'+catColor+';font-weight:600;">'+w.cat+'</td>';
    h+='<td style="padding:2px 4px;text-align:center;">'+(w.uVal||0).toFixed(2)+'</td>';
    h+='<td style="padding:2px 4px;text-align:center;">'+(w.area_m2||0).toFixed(1)+'</td></tr>';
  });
  tbody.innerHTML=h;area.hvac.walls=walls;
}

// ─── IDU controls ───
function _hrpIDUAutoToggle(){
  var auto=document.getElementById('hrpIDUAuto').checked;
  ['hrpIDUBrand','hrpIDUType','hrpIDUModel'].forEach(function(id){
    var el=document.getElementById(id);if(el){el.disabled=auto;el.style.opacity=auto?'.5':'1';}
  });
}
function _hrpIDUBrandChange(){
  var brand=document.getElementById('hrpIDUBrand').value;
  var typeEl=document.getElementById('hrpIDUType');if(!typeEl)return;
  var types={};
  if(typeof VRF_IDU_DB!=='undefined'){VRF_IDU_DB.forEach(function(idu){
    if(brand&&idu.brand!==brand)return;types[idu.type]=idu.typeName||idu.type;
  });}
  typeEl.innerHTML='<option value="">\u2014 All \u2014</option>';
  Object.keys(types).forEach(function(t){typeEl.innerHTML+='<option value="'+t+'">'+types[t]+'</option>';});
}
function _hrpIDUTypeChange(){
  var brand=document.getElementById('hrpIDUBrand').value;
  var type=document.getElementById('hrpIDUType').value;
  var modelEl=document.getElementById('hrpIDUModel');if(!modelEl)return;
  modelEl.innerHTML='<option value="">\u2014</option>';
  if(typeof VRF_IDU_DB!=='undefined'){VRF_IDU_DB.forEach(function(idu){
    if(brand&&idu.brand!==brand)return;if(type&&idu.type!==type)return;
    modelEl.innerHTML+='<option value="'+idu.model+'">'+idu.model+' ('+idu.cap+'kW)</option>';
  });}
}

// ─── Calc and display (used by template apply) ───
function _hrpCalcAndDisplay(){
  var area=window._hrpArea;if(!area)return;
  if(typeof calcRoomCoolingLoad==='function'){
    var calc=calcRoomCoolingLoad(area);
    _hrpDisplayResults(calc);
  }
}

// ─── Calculate cooling load ───
function _hrpCalcLoad(){
  var area=window._hrpArea;if(!area)return;
  _hrpSaveToArea(false);
  if(typeof calcRoomCoolingLoad==='function'){
    var calc=calcRoomCoolingLoad(area);
    _hrpDisplayResults(calc);
    if(document.getElementById('hrpIDUAuto').checked&&typeof autoSelectIDU==='function'){
      var idu=autoSelectIDU(area);
      var info=document.getElementById('hrpIDUInfo');
      if(idu&&info)info.innerHTML='<b>'+idu.brand+' '+idu.model+'</b> \u2014 '+idu.capKW+' kW ('+idu.typeName+')';
      else if(info)info.innerHTML='<span style="color:#D32F2F;">No suitable IDU found</span>';
    }
    draw();toast('Cooling load: '+calc.totalTR.toFixed(2)+' TR | '+Math.round(calc.totalCFM)+' CFM','ok');
  }
}
function _hrpDisplayResults(calc){
  var ids={hrpResEnv:'envelopeW',hrpResSol:'solarW',hrpResDoor:'doorW',hrpResPart:'partitionW',
    hrpResLt:'lightingW',hrpResPw:'powerW',hrpResCust:'customLoadW',
    hrpResPpS:'peopleW_sensible',hrpResPpL:'peopleW_latent',hrpResInf:'infiltrationW',hrpResFA:'freshAirW'};
  Object.keys(ids).forEach(function(id){var el=document.getElementById(id);if(el)el.textContent=Math.round(calc[ids[id]]||0);});
  var el;
  el=document.getElementById('hrpResTot');if(el)el.textContent=Math.round(calc.totalW||0);
  el=document.getElementById('hrpResTR');if(el)el.textContent=(calc.totalTR||0).toFixed(2);
  el=document.getElementById('hrpResCFM');if(el)el.textContent=Math.round(calc.totalCFM||0);
  el=document.getElementById('hrpResFACFM');if(el)el.textContent=Math.round(calc.freshAirCFM||0);
}

// ─── Save to area.hvac ───
function _hrpSaveToArea(close){
  var area=window._hrpArea;if(!area||!area.hvac)return;var hv=area.hvac;
  hv.roomType=document.getElementById('hrpRoomType').value;
  hv.application=document.getElementById('hrpApp').value;
  hv.occupancy=parseInt(document.getElementById('hrpOcc').value)||0;
  hv.freshAirCFM=parseFloat(document.getElementById('hrpFA').value)||0;
  hv.exhaustCFM=parseFloat(document.getElementById('hrpExh').value)||0;
  hv.freshAirMethod=document.getElementById('hrpFAMethod').value;
  hv.greenStd=document.getElementById('hrpGreen').value;
  hv.freshAirSource=document.getElementById('hrpFASrc').value;
  hv.hvacSystem=document.getElementById('hrpSys').value;
  hv.groupId=document.getElementById('hrpGroup').value||null;
  hv.floorLoad=document.getElementById('hrpFloor').value;
  hv.ceilingLoad=document.getElementById('hrpCeil').value;
  hv.roofLoad=document.getElementById('hrpRoof').value;
  hv.infiltrationACH=parseFloat(document.getElementById('hrpInfACH').value)||0;
  hv.exfiltrationACH=parseFloat(document.getElementById('hrpExfACH').value)||0;
  hv.roofMaterial=document.getElementById('hrpRoofMat').value||null;
  hv.floorMaterial=document.getElementById('hrpFloorMat').value||null;
  hv.ceilingMaterial=document.getElementById('hrpCeilMat').value||null;
  hv.doorType=document.getElementById('hrpDoorType').value||null;
  hv.doorArea=parseFloat(document.getElementById('hrpDoorArea').value)||2.1;
  hv.doorQty=parseInt(document.getElementById('hrpDoorQty').value)||0;
  var custWEl=document.getElementById('hrpTmplCustomW');
  hv.customLoadW=custWEl?parseFloat(custWEl.value)||0:0;
  var ltMode=document.querySelector('input[name="hrpLtMode"]:checked');
  hv.lightingMode=ltMode?ltMode.value:'wpm2';
  hv.lightingWpM2=parseFloat(document.getElementById('hrpLtWpm2').value)||0;
  hv.lightingWatts=parseFloat(document.getElementById('hrpLtWatts').value)||0;
  hv.lightingFromFixtures=hv.lightingMode==='fixtures';
  var pwMode=document.querySelector('input[name="hrpPwMode"]:checked');
  hv.powerMode=pwMode?pwMode.value:'wpm2';
  hv.powerWpM2=parseFloat(document.getElementById('hrpPwWpm2').value)||0;
  hv.powerWatts=parseFloat(document.getElementById('hrpPwWatts').value)||0;
  var ovr=document.getElementById('hrpOvrChk').checked;
  if(ovr){
    hv.indoorTempC=parseFloat(document.getElementById('hrpIndoorT').value);
    hv.indoorRH=parseFloat(document.getElementById('hrpIndoorRH').value);
    hv.outdoorTempC=parseFloat(document.getElementById('hrpOutdoorT').value);
    hv.outdoorRH=parseFloat(document.getElementById('hrpOutdoorRH').value);
  }else{hv.indoorTempC=null;hv.indoorRH=null;hv.outdoorTempC=null;hv.outdoorRH=null;}
  hv.iduAuto=document.getElementById('hrpIDUAuto').checked;
  var model=document.getElementById('hrpIDUModel').value;
  if(model&&!hv.iduAuto&&typeof VRF_IDU_DB!=='undefined'){
    VRF_IDU_DB.forEach(function(idu){if(idu.model===model)hv.iduSelected={brand:idu.brand,type:idu.type,model:idu.model,capKW:idu.cap};});
  }
  if(close){var popup=document.getElementById('hvacRoomPopup');if(popup)popup.remove();draw();toast('HVAC room properties saved','ok');}
}
function _hrpSaveClose(){_hrpSaveToArea(true);}

// ═══════════════════════════════════════════════════════════════════════════
// PROJECT HVAC SETTINGS POPUP
// ═══════════════════════════════════════════════════════════════════════════
function showProjectHVACSettings(){
  var ex=document.getElementById('hvacProjSettings');if(ex)ex.remove();
  var p=typeof PROJECT_HVAC_DESIGN!=='undefined'?PROJECT_HVAC_DESIGN:{};
  var cityHtml='';
  if(typeof CITY_DESIGN_DB!=='undefined'){Object.keys(CITY_DESIGN_DB).forEach(function(k){
    var c=CITY_DESIGN_DB[k];cityHtml+='<option value="'+k+'"'+(p.cityPreset===k?' selected':'')+'>'+c.name+'</option>';
  });}
  var ov=document.createElement('div');ov.id='hvacProjSettings';
  ov.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:100020;display:flex;align-items:center;justify-content:center;font-family:"Outfit",sans-serif;';
  var html='<div style="background:#fff;border-radius:10px;width:580px;max-height:85vh;overflow-y:auto;box-shadow:0 12px 40px rgba(0,0,0,0.3);">';
  html+='<div style="background:linear-gradient(135deg,#1565C0,#0D47A1);color:#fff;padding:14px 20px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center;">';
  html+='<div style="font-size:1.1rem;font-weight:700;">Project HVAC Design Conditions</div>';
  html+='<button onclick="document.getElementById(\'hvacProjSettings\').remove()" style="background:none;border:none;color:#fff;font-size:1.3rem;cursor:pointer;">\u2715</button></div>';
  html+='<div style="padding:16px 20px;">';
  // City
  // Calculation method
  var methodHtml='';
  if(typeof CALC_METHOD_FACTORS!=='undefined'){Object.keys(CALC_METHOD_FACTORS).forEach(function(k){
    var mf=CALC_METHOD_FACTORS[k];methodHtml+='<option value="'+k+'"'+(p.calcMethod===k?' selected':'')+'>'+mf.name+'</option>';
  });}
  html+='<div style="margin-bottom:12px;"><div style="font-weight:700;font-size:.85rem;color:#1565C0;border-bottom:2px solid #1565C0;padding-bottom:3px;margin-bottom:8px;">Calculation Method</div>';
  html+='<select id="hpsCalcMethod" style="width:100%;padding:6px 8px;border:1px solid #ccc;border-radius:4px;font-size:.8rem;font-weight:700;">'+methodHtml+'</select>';
  html+='<div style="font-size:.65rem;color:#888;margin-top:3px;">RTS = ASHRAE Radiant Time Series | HB = Heat Balance | CLTD = Traditional | TFM = Transfer Function</div></div>';
  html+='<div style="margin-bottom:12px;"><div style="font-weight:700;font-size:.85rem;color:#1565C0;border-bottom:2px solid #1565C0;padding-bottom:3px;margin-bottom:8px;">City / Climate</div>';
  html+='<select id="hpsCityPreset" style="width:100%;padding:6px 8px;border:1px solid #ccc;border-radius:4px;font-size:.8rem;" onchange="_hpsApplyCity()">'+cityHtml+'</select></div>';
  // Outdoor
  html+='<div style="margin-bottom:12px;"><div style="font-weight:700;font-size:.85rem;color:#1565C0;border-bottom:2px solid #1565C0;padding-bottom:3px;margin-bottom:8px;">Outdoor Design</div>';
  html+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px 12px;">';
  html+='<div><label style="font-size:.7rem;color:#666;">Dry Bulb \u00B0C</label><input id="hpsOutDB" type="number" step="0.5" value="'+(p.outdoorDB||43)+'" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.8rem;box-sizing:border-box;"></div>';
  html+='<div><label style="font-size:.7rem;color:#666;">Wet Bulb \u00B0C</label><input id="hpsOutWB" type="number" step="0.5" value="'+(p.outdoorWB||27)+'" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.8rem;box-sizing:border-box;"></div>';
  html+='<div><label style="font-size:.7rem;color:#666;">RH %</label><input id="hpsOutRH" type="number" step="1" value="'+(p.outdoorRH||50)+'" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.8rem;box-sizing:border-box;"></div>';
  html+='</div></div>';
  // Indoor
  html+='<div style="margin-bottom:12px;"><div style="font-weight:700;font-size:.85rem;color:#1565C0;border-bottom:2px solid #1565C0;padding-bottom:3px;margin-bottom:8px;">Indoor Design</div>';
  html+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;">';
  html+='<div><label style="font-size:.7rem;color:#666;">Dry Bulb \u00B0C</label><input id="hpsInDB" type="number" step="0.5" value="'+(p.indoorDB||24)+'" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.8rem;box-sizing:border-box;"></div>';
  html+='<div><label style="font-size:.7rem;color:#666;">RH %</label><input id="hpsInRH" type="number" step="1" value="'+(p.indoorRH||50)+'" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.8rem;box-sizing:border-box;"></div>';
  html+='</div></div>';
  // Factors & CLTD
  html+='<div style="margin-bottom:12px;"><div style="font-weight:700;font-size:.85rem;color:#1565C0;border-bottom:2px solid #1565C0;padding-bottom:3px;margin-bottom:8px;">Factors & CLTD</div>';
  html+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px 12px;">';
  html+='<div><label style="font-size:.7rem;color:#666;">Safety Factor</label><input id="hpsSafety" type="number" step="0.01" value="'+(p.safetyFactor||1.10)+'" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.8rem;box-sizing:border-box;"></div>';
  html+='<div><label style="font-size:.7rem;color:#666;">Duct Leakage</label><input id="hpsDuctLeak" type="number" step="0.01" value="'+(p.ductLeakage||1.05)+'" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.8rem;box-sizing:border-box;"></div>';
  html+='<div><label style="font-size:.7rem;color:#666;">Supply \u0394T \u00B0C</label><input id="hpsDeltaT" type="number" step="0.5" value="'+(p.supplyDeltaT||11)+'" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.8rem;box-sizing:border-box;"></div>';
  html+='</div>';
  html+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr 1fr;gap:6px 8px;margin-top:6px;">';
  html+='<div><label style="font-size:.65rem;color:#666;">CLTD Roof</label><input id="hpsCltdRoof" type="number" step="1" value="'+(p.cltdRoof||38)+'" style="width:100%;padding:3px 4px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
  html+='<div><label style="font-size:.65rem;color:#666;">Wall Heavy</label><input id="hpsCltdWH" type="number" step="1" value="'+(p.cltdWallHeavy||12)+'" style="width:100%;padding:3px 4px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
  html+='<div><label style="font-size:.65rem;color:#666;">Wall Light</label><input id="hpsCltdWL" type="number" step="1" value="'+(p.cltdWallLight||18)+'" style="width:100%;padding:3px 4px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
  html+='<div><label style="font-size:.65rem;color:#666;">Glass</label><input id="hpsCltdGlass" type="number" step="1" value="'+(p.cltdGlass||5)+'" style="width:100%;padding:3px 4px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
  html+='<div><label style="font-size:.65rem;color:#666;">Floor</label><input id="hpsCltdFloor" type="number" step="1" value="'+(p.cltdFloor||3)+'" style="width:100%;padding:3px 4px;border:1px solid #ccc;border-radius:4px;font-size:.75rem;box-sizing:border-box;"></div>';
  html+='</div></div>';
  // Person heat
  html+='<div style="margin-bottom:12px;"><div style="font-weight:700;font-size:.85rem;color:#1565C0;border-bottom:2px solid #1565C0;padding-bottom:3px;margin-bottom:8px;">Occupant Heat Gain</div>';
  html+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;">';
  html+='<div><label style="font-size:.7rem;color:#666;">Sensible (W/person)</label><input id="hpsPersSen" type="number" step="5" value="'+(p.personSensible||75)+'" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.8rem;box-sizing:border-box;"></div>';
  html+='<div><label style="font-size:.7rem;color:#666;">Latent (W/person)</label><input id="hpsPersLat" type="number" step="5" value="'+(p.personLatent||55)+'" style="width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:4px;font-size:.8rem;box-sizing:border-box;"></div>';
  html+='</div></div>';
  // Actions
  html+='<div style="display:flex;gap:10px;justify-content:flex-end;padding-top:10px;border-top:1px solid #e0e0e0;">';
  html+='<button onclick="_hpsSave()" style="padding:8px 20px;background:#1565C0;color:#fff;border:none;border-radius:5px;font-weight:700;cursor:pointer;">Save</button>';
  html+='<button onclick="_hpsRecalcAll()" style="padding:8px 20px;background:#E65100;color:#fff;border:none;border-radius:5px;font-weight:700;cursor:pointer;">Recalculate All Rooms</button>';
  html+='<button onclick="document.getElementById(\'hvacProjSettings\').remove()" style="padding:8px 16px;background:#757575;color:#fff;border:none;border-radius:5px;cursor:pointer;">Cancel</button>';
  html+='</div></div></div>';
  ov.innerHTML=html;document.body.appendChild(ov);
  ov.addEventListener('click',function(e){if(e.target===ov)ov.remove();});
}
function _hpsApplyCity(){
  var k=document.getElementById('hpsCityPreset').value;
  if(!k||typeof CITY_DESIGN_DB==='undefined'||!CITY_DESIGN_DB[k])return;var c=CITY_DESIGN_DB[k];
  document.getElementById('hpsOutDB').value=c.db;document.getElementById('hpsOutWB').value=c.wb;document.getElementById('hpsOutRH').value=c.rh;
}
function _hpsSave(){
  if(typeof PROJECT_HVAC_DESIGN==='undefined')return;var p=PROJECT_HVAC_DESIGN;
  p.calcMethod=document.getElementById('hpsCalcMethod').value||'rts';
  p.cityPreset=document.getElementById('hpsCityPreset').value;
  p.outdoorDB=parseFloat(document.getElementById('hpsOutDB').value)||43;
  p.outdoorWB=parseFloat(document.getElementById('hpsOutWB').value)||27;
  p.outdoorRH=parseFloat(document.getElementById('hpsOutRH').value)||50;
  p.indoorDB=parseFloat(document.getElementById('hpsInDB').value)||24;
  p.indoorRH=parseFloat(document.getElementById('hpsInRH').value)||50;
  p.safetyFactor=parseFloat(document.getElementById('hpsSafety').value)||1.10;
  p.ductLeakage=parseFloat(document.getElementById('hpsDuctLeak').value)||1.05;
  p.supplyDeltaT=parseFloat(document.getElementById('hpsDeltaT').value)||11;
  p.cltdRoof=parseFloat(document.getElementById('hpsCltdRoof').value)||38;
  p.cltdWallHeavy=parseFloat(document.getElementById('hpsCltdWH').value)||12;
  p.cltdWallLight=parseFloat(document.getElementById('hpsCltdWL').value)||18;
  p.cltdGlass=parseFloat(document.getElementById('hpsCltdGlass').value)||5;
  p.cltdFloor=parseFloat(document.getElementById('hpsCltdFloor').value)||3;
  p.personSensible=parseFloat(document.getElementById('hpsPersSen').value)||75;
  p.personLatent=parseFloat(document.getElementById('hpsPersLat').value)||55;
  document.getElementById('hvacProjSettings').remove();toast('Project HVAC settings saved','ok');
}
function _hpsRecalcAll(){
  _hpsSave();if(typeof AREAS==='undefined')return;var count=0;
  AREAS.forEach(function(a){if(a.hvac&&a.hvac.roomType&&typeof calcRoomCoolingLoad==='function'){calcRoomCoolingLoad(a);count++;}});
  draw();toast('Recalculated '+count+' rooms','ok');
}

// ═══════════════════════════════════════════════════════════════════════════
// HVAC GROUP MANAGER — AHU / ODU Sizing
// ═══════════════════════════════════════════════════════════════════════════
function showHVACGroupManager(){
  var ex=document.getElementById('hvacGroupMgr');if(ex)ex.remove();
  var ov=document.createElement('div');ov.id='hvacGroupMgr';
  ov.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);z-index:100015;display:flex;align-items:center;justify-content:center;font-family:"Outfit",sans-serif;';
  var html='<div style="background:#fff;border-radius:10px;width:720px;max-height:85vh;overflow-y:auto;box-shadow:0 12px 40px rgba(0,0,0,0.3);">';
  html+='<div style="background:linear-gradient(135deg,#4A148C,#7B1FA2);color:#fff;padding:14px 20px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center;">';
  html+='<div style="font-size:1.1rem;font-weight:700;">HVAC Group Manager \u2014 AHU / ODU Sizing</div>';
  html+='<button onclick="document.getElementById(\'hvacGroupMgr\').remove()" style="background:none;border:none;color:#fff;font-size:1.3rem;cursor:pointer;">\u2715</button></div>';
  html+='<div style="padding:16px 20px;">';
  html+='<div style="margin-bottom:12px;display:flex;gap:8px;align-items:center;">';
  html+='<input id="hgmNewName" placeholder="Group name (e.g. AHU-1, ODU-A)" style="flex:1;padding:6px 8px;border:1px solid #ccc;border-radius:4px;font-size:.8rem;">';
  html+='<select id="hgmNewType" style="padding:6px 8px;border:1px solid #ccc;border-radius:4px;font-size:.8rem;"><option value="vrf">VRF ODU</option><option value="ahu">AHU</option></select>';
  html+='<button onclick="_hgmAddGroup()" style="padding:6px 16px;background:#7B1FA2;color:#fff;border:none;border-radius:4px;font-weight:700;cursor:pointer;">+ Add Group</button>';
  html+='</div>';
  html+='<div id="hgmGroupList"></div>';
  html+='<div style="margin-top:12px;"><div style="font-weight:700;font-size:.85rem;color:#4A148C;border-bottom:2px solid #7B1FA2;padding-bottom:3px;margin-bottom:8px;">Unassigned Rooms</div>';
  html+='<div id="hgmUnassigned" style="display:flex;flex-wrap:wrap;gap:6px;"></div></div>';
  html+='<div style="display:flex;gap:10px;justify-content:flex-end;padding-top:12px;border-top:1px solid #e0e0e0;margin-top:12px;">';
  html+='<button onclick="_hgmSizeAll()" style="padding:8px 20px;background:#E65100;color:#fff;border:none;border-radius:5px;font-weight:700;cursor:pointer;">Size All Equipment</button>';
  html+='<button onclick="document.getElementById(\'hvacGroupMgr\').remove()" style="padding:8px 16px;background:#757575;color:#fff;border:none;border-radius:5px;cursor:pointer;">Close</button>';
  html+='</div></div></div>';
  ov.innerHTML=html;document.body.appendChild(ov);
  ov.addEventListener('click',function(e){if(e.target===ov)ov.remove();});
  _hgmRefresh();
}
function _hgmRefresh(){
  if(typeof HVAC_GROUPS==='undefined')return;
  var gList=document.getElementById('hgmGroupList'),uList=document.getElementById('hgmUnassigned');
  if(!gList||!uList)return;
  var gh='';
  HVAC_GROUPS.forEach(function(g,gi){
    var rooms=[];if(typeof AREAS!=='undefined'){AREAS.forEach(function(a){if(a.hvac&&a.hvac.groupId===g.id)rooms.push(a);});}
    var totalTR=0,totalCFM=0;rooms.forEach(function(r){if(r.hvac&&r.hvac.calc){totalTR+=r.hvac.calc.totalTR||0;totalCFM+=r.hvac.calc.totalCFM||0;}});
    gh+='<div style="background:#F3E5F5;border-radius:6px;padding:10px;margin-bottom:8px;">';
    gh+='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">';
    gh+='<div style="font-weight:700;color:#4A148C;">'+g.name+' <span style="font-size:.7rem;background:#7B1FA2;color:#fff;padding:1px 6px;border-radius:3px;">'+g.type.toUpperCase()+'</span></div>';
    gh+='<div style="font-size:.8rem;font-weight:700;color:#E65100;">'+totalTR.toFixed(2)+' TR | '+Math.round(totalCFM)+' CFM</div>';
    gh+='<button onclick="_hgmRemoveGroup('+gi+')" style="font-size:.7rem;padding:2px 8px;background:#D32F2F;color:#fff;border:none;border-radius:3px;cursor:pointer;">Remove</button>';
    gh+='</div><div style="display:flex;flex-wrap:wrap;gap:4px;">';
    rooms.forEach(function(r){
      gh+='<span style="font-size:.7rem;background:#fff;border:1px solid #7B1FA2;border-radius:3px;padding:2px 8px;cursor:pointer;" onclick="_hgmUnassign(\''+r.id+'\')">'+(r.name||r.id)+' ('+(r.hvac.calc?r.hvac.calc.totalTR.toFixed(1):'?')+' TR) \u2715</span>';
    });
    gh+='</div>';
    if(g.equipment)gh+='<div style="font-size:.72rem;color:#00695C;margin-top:4px;">Equipment: <b>'+g.equipment+'</b></div>';
    gh+='</div>';
  });
  gList.innerHTML=gh||'<div style="color:#999;font-size:.8rem;text-align:center;padding:12px;">No groups created yet</div>';
  var uh='';
  if(typeof AREAS!=='undefined'){AREAS.forEach(function(a){
    if(!a.hvac||a.hvac.groupId)return;if(a.type!=='rect'&&a.type!=='poly')return;
    uh+='<span style="font-size:.7rem;background:#E8F5E9;border:1px solid #4CAF50;border-radius:3px;padding:2px 8px;cursor:pointer;" onclick="_hgmShowAssign(\''+a.id+'\')">'+(a.name||a.id)+' ('+(a.hvac.calc?a.hvac.calc.totalTR.toFixed(1):'?')+' TR)</span>';
  });}
  uList.innerHTML=uh||'<div style="color:#999;font-size:.8rem;">All rooms assigned or no HVAC data</div>';
}
function _hgmAddGroup(){
  var nameEl=document.getElementById('hgmNewName'),typeEl=document.getElementById('hgmNewType');
  if(!nameEl||!nameEl.value.trim()){toast('Enter group name','warn');return;}
  if(typeof HVAC_GROUPS==='undefined')HVAC_GROUPS=[];
  HVAC_GROUPS.push({id:'hg_'+Date.now(),name:nameEl.value.trim(),type:typeEl.value,equipment:null});
  nameEl.value='';_hgmRefresh();
}
function _hgmRemoveGroup(idx){
  if(typeof HVAC_GROUPS==='undefined')return;var g=HVAC_GROUPS[idx];if(!g)return;
  if(typeof AREAS!=='undefined'){AREAS.forEach(function(a){if(a.hvac&&a.hvac.groupId===g.id)a.hvac.groupId=null;});}
  HVAC_GROUPS.splice(idx,1);_hgmRefresh();
}
function _hgmUnassign(areaId){
  if(typeof AREAS==='undefined')return;
  AREAS.forEach(function(a){if(a.id===areaId&&a.hvac)a.hvac.groupId=null;});_hgmRefresh();
}
function _hgmShowAssign(areaId){
  if(typeof HVAC_GROUPS==='undefined'||HVAC_GROUPS.length===0){toast('Create a group first','warn');return;}
  var idx=0;
  if(HVAC_GROUPS.length>1){
    var choice=prompt('Assign to group:\n'+HVAC_GROUPS.map(function(g,i){return(i+1)+'. '+g.name;}).join('\n')+'\n\nEnter number:');
    if(!choice)return;idx=parseInt(choice)-1;if(isNaN(idx)||idx<0||idx>=HVAC_GROUPS.length)return;
  }
  if(typeof AREAS!=='undefined'){AREAS.forEach(function(a){if(a.id===areaId&&a.hvac)a.hvac.groupId=HVAC_GROUPS[idx].id;});}
  _hgmRefresh();
}
function _hgmSizeAll(){
  if(typeof HVAC_GROUPS==='undefined')return;
  HVAC_GROUPS.forEach(function(g){
    if(g.type==='vrf'&&typeof autoSelectODU==='function'){
      var odu=autoSelectODU(g.id);g.equipment=odu?(odu.brand+' '+odu.model+' '+odu.capKW+'kW'):'No match';
    }else if(g.type==='ahu'&&typeof calcGroupTotal==='function'){
      var tot=calcGroupTotal(g.id);g.equipment='AHU '+tot.totalTR.toFixed(1)+' TR / '+Math.round(tot.totalCFM)+' CFM';
    }
  });
  _hgmRefresh();toast('Equipment sized for all groups','ok');
}

// ═══════════════════════════════════════════════════════════════
// BLOCK TEMPLATE LIBRARY — Save/Load reusable element groups
// ═══════════════════════════════════════════════════════════════
var BLOCK_TEMPLATES=[];
function loadBlockTemplates(){try{var s=localStorage.getItem('MEP_BLOCK_TEMPLATES');BLOCK_TEMPLATES=s?JSON.parse(s):[];}catch(e){BLOCK_TEMPLATES=[];}}
function saveBlockTemplates(){try{localStorage.setItem('MEP_BLOCK_TEMPLATES',JSON.stringify(BLOCK_TEMPLATES));}catch(e){alert('Block save failed — localStorage may be full.');}}
function _countCBElements(cb){if(!cb)return 0;if(cb.t!=='multi')return 1;var ct=0;['ducts','items','texts','pipes','valves','fixtures','fittings','risers','flowArrows','pipeDrops','grease','lifting','vrfItems','elSockets','lvDevices','raceways','ctrays','trunks','jboxes','archWalls','archDoors','archWindows','archStairs','archFalseceils'].forEach(function(k){ct+=(cb[k]?cb[k].length:0);});return ct;}
function _escBlk(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

function saveSelectionAsBlock(){
  var hasMulti=false;if(typeof multiSel!=='undefined'){for(var k in multiSel){if(multiSel[k]&&multiSel[k].length){hasMulti=true;break;}}}
  if(!hasMulti&&!selEl&&!selIT&&!selTx&&!selPP&&!selPV&&!selPX&&!window._selElecSocket&&!window._ctxLVDevice){alert('Select elements first, then save as block.');return;}
  doCopy();if(!CB){alert('Nothing to save.');return;}
  var ct=_countCBElements(CB);
  document.getElementById('blockSaveName').value='';
  document.getElementById('blockSaveCount').textContent=ct+' items';
  document.getElementById('blockSaveM').classList.add('act');
  document.getElementById('blockSaveName').focus();
}
function confirmSaveBlock(){
  var name=document.getElementById('blockSaveName').value.trim();
  if(!name){alert('Please enter a block name.');return;}
  if(!CB){alert('No selection to save.');closeBlockSave();return;}
  var exists=BLOCK_TEMPLATES.find(function(b){return b.name===name;});
  if(exists){if(!confirm('Block "'+name+'" already exists. Overwrite?'))return;BLOCK_TEMPLATES=BLOCK_TEMPLATES.filter(function(b){return b.name!==name;});}
  var cat=document.getElementById('blockSaveCat').value;
  var tmpl={name:name,category:cat,created:new Date().toISOString(),modified:new Date().toISOString(),elementCount:_countCBElements(CB),data:JSON.parse(JSON.stringify(CB))};
  BLOCK_TEMPLATES.push(tmpl);saveBlockTemplates();closeBlockSave();
  document.getElementById('cMode').textContent='Block "'+name+'" saved ('+tmpl.elementCount+' items)';
  showToast('Block "'+name+'" saved','green');
}
function closeBlockSave(){document.getElementById('blockSaveM').classList.remove('act');}
function selBarSaveBlock(){hideSelBar();saveSelectionAsBlock();}

function openBlockLibrary(){loadBlockTemplates();renderBlockList();document.getElementById('blockLibM').classList.add('act');}
function closeBlockLibrary(){document.getElementById('blockLibM').classList.remove('act');}

function renderBlockList(){
  var container=document.getElementById('blockList');
  var search=(document.getElementById('blockSearch').value||'').toLowerCase();
  var catF=document.getElementById('blockCatFilter').value;
  var filtered=BLOCK_TEMPLATES.filter(function(b){if(catF&&b.category!==catF)return false;if(search&&b.name.toLowerCase().indexOf(search)===-1)return false;return true;});
  document.getElementById('blockCount').textContent=BLOCK_TEMPLATES.length+' blocks'+(filtered.length!==BLOCK_TEMPLATES.length?' ('+filtered.length+' shown)':'');
  if(!filtered.length){container.innerHTML='<div style="padding:20px;text-align:center;color:#999;font-size:0.7rem">'+(BLOCK_TEMPLATES.length?'No blocks match filter':'No saved blocks yet. Select elements and click Save Block.')+'</div>';return;}
  var catColors={HVAC:'#1565C0',Plumbing:'#2E7D32',Electrical:'#FF6F00',Fire:'#C62828',Architectural:'#6A1B9A',Other:'#455A64'};
  var html='';
  filtered.forEach(function(b){
    var ri=BLOCK_TEMPLATES.indexOf(b);
    var cc=catColors[b.category]||'#455A64';
    html+='<div style="display:flex;align-items:center;gap:6px;padding:8px 6px;border-bottom:1px solid #eee;transition:background 0.15s" onmouseover="this.style.background=\'#f5f5f5\'" onmouseout="this.style.background=\'#fff\'">';
    html+='<div style="flex:1"><div style="font-weight:700;font-size:0.76rem;color:#1a237e">'+_escBlk(b.name)+'</div>';
    html+='<div style="font-size:0.56rem;color:#666">'+b.elementCount+' elements | <span style="color:'+cc+';font-weight:600">'+b.category+'</span> | '+new Date(b.created).toLocaleDateString()+'</div></div>';
    html+='<button onclick="insertBlock('+ri+')" style="background:#2E7D32;color:#fff;border:none;border-radius:4px;padding:4px 8px;cursor:pointer;font-size:0.62rem;font-weight:700" title="Insert block onto canvas">Insert</button>';
    html+='<button onclick="saveOverBlock('+ri+')" style="background:#FF6F00;color:#fff;border:none;border-radius:4px;padding:4px 8px;cursor:pointer;font-size:0.62rem;font-weight:700" title="Overwrite block with current selection">Save</button>';
    html+='<button onclick="editBlock('+ri+')" style="background:#1565C0;color:#fff;border:none;border-radius:4px;padding:4px 8px;cursor:pointer;font-size:0.62rem;font-weight:700" title="Edit block name and category">Edit</button>';
    html+='<button onclick="deleteBlock('+ri+')" style="background:#C62828;color:#fff;border:none;border-radius:4px;padding:4px 8px;cursor:pointer;font-size:0.62rem;font-weight:700" title="Delete block permanently">Delete</button>';
    html+='</div>';
  });
  container.innerHTML=html;
}
function filterBlockList(){renderBlockList();}

function insertBlock(idx){
  var block=BLOCK_TEMPLATES[idx];if(!block){alert('Block not found.');return;}
  CB=JSON.parse(JSON.stringify(block.data));
  closeBlockLibrary();doPaste();
  document.getElementById('cMode').textContent='Inserting block "'+block.name+'" ('+block.elementCount+' items) — Click to place, ESC=cancel';
}
function deleteBlock(idx){var b=BLOCK_TEMPLATES[idx];if(!b)return;if(!confirm('Delete block "'+b.name+'"?'))return;BLOCK_TEMPLATES.splice(idx,1);saveBlockTemplates();renderBlockList();showToast('Block deleted','red');}
function saveOverBlock(idx){
  var b=BLOCK_TEMPLATES[idx];if(!b)return;
  var has=false;if(typeof multiSel!=='undefined'){for(var k in multiSel){if(Array.isArray(multiSel[k])&&multiSel[k].length){has=true;break;}}}
  if(!has&&typeof sel!=='undefined'&&sel)has=true;
  if(!has){alert('Select elements on canvas first, then click Save to overwrite this block.');return;}
  if(!confirm('Overwrite block "'+b.name+'" with current selection?'))return;
  closeBlockLibrary();doCopy();
  if(!CB){alert('Nothing copied.');openBlockLibrary();return;}
  b.data=JSON.parse(JSON.stringify(CB));b.elementCount=_countCBElements(CB);b.modified=new Date().toISOString();
  saveBlockTemplates();openBlockLibrary();showToast('Block "'+b.name+'" updated','green');
}
function editBlock(idx){
  var b=BLOCK_TEMPLATES[idx];if(!b)return;
  var cats=['HVAC','Plumbing','Electrical','Fire','Architectural','Other'];
  var d=document.createElement('div');d.id='blockEditOverlay';
  d.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:100001;display:flex;align-items:center;justify-content:center';
  var catOpts='';cats.forEach(function(c){catOpts+='<option value="'+c+'"'+(b.category===c?' selected':'')+'>'+c+'</option>';});
  d.innerHTML='<div style="background:#fff;border-radius:10px;padding:18px 22px;min-width:340px;box-shadow:0 8px 32px rgba(0,0,0,0.3);font-family:Outfit,sans-serif">'
    +'<h3 style="margin:0 0 12px;font-size:0.85rem;color:#1a237e">Edit Block</h3>'
    +'<div class="pg"><div class="pl">Block Name</div><input type="text" id="blockEditName" class="pi" value="'+_escBlk(b.name)+'"></div>'
    +'<div class="pg" style="margin-top:8px"><div class="pl">Category</div><select id="blockEditCat" class="pi" style="padding:6px">'+catOpts+'</select></div>'
    +'<div style="font-size:0.58rem;color:#888;margin-top:6px">'+b.elementCount+' elements | Created: '+new Date(b.created).toLocaleDateString()+'</div>'
    +'<div class="ma" style="margin-top:14px;display:flex;gap:8px;justify-content:flex-end">'
    +'<button class="bs" onclick="document.getElementById(\'blockEditOverlay\').remove()">Cancel</button>'
    +'<button class="bp" onclick="confirmEditBlock('+idx+')">Save Changes</button>'
    +'</div></div>';
  document.body.appendChild(d);
  document.getElementById('blockEditName').focus();
}
function confirmEditBlock(idx){
  var b=BLOCK_TEMPLATES[idx];if(!b)return;
  var name=document.getElementById('blockEditName').value.trim();
  if(!name){alert('Please enter a block name.');return;}
  var cat=document.getElementById('blockEditCat').value;
  b.name=name;b.category=cat;b.modified=new Date().toISOString();
  saveBlockTemplates();
  var ov=document.getElementById('blockEditOverlay');if(ov)ov.remove();
  renderBlockList();showToast('Block updated','green');
}

function exportBlocksToFile(){
  if(!BLOCK_TEMPLATES.length){alert('No blocks to export.');return;}
  var blob=new Blob([JSON.stringify(BLOCK_TEMPLATES,null,2)],{type:'application/json'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='MEP_Blocks_'+new Date().toISOString().slice(0,10)+'.json';a.click();
}
function importBlocksFromFile(ev){
  var f=ev.target.files[0];if(!f)return;
  var reader=new FileReader();
  reader.onload=function(e){try{var imp=JSON.parse(e.target.result);if(!Array.isArray(imp)){alert('Invalid block file.');return;}var added=0;imp.forEach(function(b){if(!b.name||!b.data)return;if(BLOCK_TEMPLATES.find(function(x){return x.name===b.name;}))b.name+=' (imported)';BLOCK_TEMPLATES.push(b);added++;});saveBlockTemplates();renderBlockList();showToast('Imported '+added+' blocks','green');}catch(err){alert('Import error: '+err.message);}};
  reader.readAsText(f);ev.target.value='';
}

loadBlockTemplates();

console.log('✅ Project Manager + Multi-Canvas System loaded');
console.log('📋 Features: Project Setup, Multi-Canvas Tabs, Shared Background, Auto-save');
console.log('❄ HVAC Cooling Load System: Room Properties, ASHRAE 62.1, CLTD Engine, IDU/ODU Sizing');
console.log('🧱 Block Template Library loaded — '+BLOCK_TEMPLATES.length+' blocks');