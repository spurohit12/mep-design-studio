// MEP Design Studio V9.22 — MAARS TECH ENGINEERS
// Developed by MAARS TECH ENGINEERS, 116, Damji Shamji Udhyog Bhavan
// Veera Desai Road, Andheri (W), Mumbai 400053
// M: +91-9820414503, +91-7977849838 | Email: virajbes@gmail.com | Sandeep Purohti

// ═══ ELECTRICAL MODULE — Sockets, Circuits, Raceways, Cable Trays ═══

var EL_SOCKETS=[];     // Placed sockets on canvas
var EL_SWITCHES=[];    // Placed switches
var EL_DBS=[];         // Distribution boards
var EL_PANELS=[];      // Floor panels
var EL_RACEWAYS=[];    // Raceways/conduits
var EL_CTRAYS=[];      // Cable trays
var EL_CIRCUITS=[];    // Auto-looped circuits
var EL_JBOXES=[];      // Junction boxes
var EL_ANNOTATIONS=[];  // Annotation leader lines with text
var elIdCounter=1;
var annotCounter=1;
var currentElDB=null;  // Currently selected DB for circuit assignment
var elecAutoBalance=true;

// ─── ELECTRICAL POWER SYSTEMS (Color Coded) ───
var ELEC_SYS={
UPS:  {name:'UPS Power',abbr:'UPS',col:'#4CAF50',fill:'rgba(76,175,80,0.12)',dbPrefix:'UPSDB',phase:'1P',voltage:230,maxPerCkt:800,maxPts:10,cableType:'FR',wireCol:'green'},
RAW:  {name:'Raw/Charging Power',abbr:'RAW',col:'#FF9800',fill:'rgba(255,152,0,0.12)',dbPrefix:'RPDB',phase:'1P',voltage:230,maxPerCkt:800,maxPts:10,cableType:'FR',wireCol:'orange'},
UTL:  {name:'Utility Power',abbr:'UTL',col:'#2196F3',fill:'rgba(33,150,243,0.12)',dbPrefix:'UTDB',phase:'1P',voltage:230,maxPerCkt:800,maxPts:10,cableType:'FR',wireCol:'blue'},
LTG:  {name:'Lighting Power',abbr:'LTG',col:'#FFC107',fill:'rgba(255,193,7,0.12)',dbPrefix:'LDB',phase:'1P',voltage:230,maxPerCkt:800,maxPts:10,cableType:'FR',wireCol:'yellow'},
HVAC: {name:'HVAC Power',abbr:'HVAC',col:'#00BCD4',fill:'rgba(0,188,212,0.12)',dbPrefix:'HVACDB',phase:'3P',voltage:415,maxPerCkt:3000,maxPts:2,cableType:'XLPE',wireCol:'cyan'},
KIT:  {name:'Kitchen Power',abbr:'KIT',col:'#E91E63',fill:'rgba(233,30,99,0.12)',dbPrefix:'KDB',phase:'1P',voltage:230,maxPerCkt:3000,maxPts:2,cableType:'FR',wireCol:'pink'},
SRV:  {name:'Server/IT Power',abbr:'SRV',col:'#9C27B0',fill:'rgba(156,39,176,0.12)',dbPrefix:'SRVDB',phase:'3P',voltage:415,maxPerCkt:3000,maxPts:1,cableType:'XLPE',wireCol:'purple'},
EDB:  {name:'Emergency/DG Power',abbr:'EDB',col:'#F44336',fill:'rgba(244,67,54,0.12)',dbPrefix:'ELDB',phase:'1P',voltage:230,maxPerCkt:800,maxPts:10,cableType:'FR',wireCol:'red'},
LV:   {name:'LV Power',abbr:'LV',col:'#607D8B',fill:'rgba(96,125,139,0.12)',dbPrefix:'LVDB',phase:'1P',voltage:230,maxPerCkt:800,maxPts:10,cableType:'FR',wireCol:'grey'},
SEN:  {name:'Sensor Power',abbr:'SEN',col:'#00796B',fill:'rgba(0,121,107,0.12)',dbPrefix:'SENDB',phase:'1P',voltage:230,maxPerCkt:1600,maxPts:20,cableType:'FR',wireCol:'teal'}
};

// ─── SOCKET DATABASE (All Indian types + IEC 60309) ───
var SOCKET_DB={
// ═══ CATEGORY: OFFICE — Workstation & General Office ═══
// 6-Module Switch Plate (UPS): 2×5A Socket + 15A Switch
'UPS_6M':{name:'UPS 6M Plate (2×5A+15A SW)',cat:'Office',rating:'5A',watts:2300,voltage:230,pins:'3-pin×2',modules:6,
plate:'6M',combos:['15A_SW'],sys:'UPS',ctrl:'15A Switch',
brands:{Legrand:'Myrius 6731',Schneider:'Unica Pure',Havells:'Coral',Anchor:'Roma'},
plan:{w:24,h:16},sym:'⊠⊠',is:'IS 1293',desc:'Standard UPS workstation plate',
conn:{voltage:230,poles:1,pf:0.9,loadClass:'IT',sysType:'balanced',apparent:2556}},
// 8-Module Switch Plate (UPS): 3×5A Socket + 15A Switch
'UPS_8M':{name:'UPS 8M Plate (3×5A+15A SW)',cat:'Office',rating:'5A',watts:3450,voltage:230,pins:'3-pin×3',modules:8,
plate:'8M',combos:['15A_SW'],sys:'UPS',ctrl:'15A Switch',
brands:{Legrand:'Myrius 8M',Schneider:'Unica 8M',Havells:'Coral 8M'},
plan:{w:30,h:16},sym:'⊠⊠⊠',is:'IS 1293',desc:'Extended UPS workstation plate',
conn:{voltage:230,poles:1,pf:0.9,loadClass:'IT',sysType:'balanced',apparent:3833}},
// Raw Power: 1×5A Socket + 5A Switch
'RAW_5A':{name:'Raw 5A (1×5A+5A SW)',cat:'Office',rating:'5A',watts:1150,voltage:230,pins:'3-pin',modules:3,
plate:'4M',combos:['5A_SW'],sys:'RAW',ctrl:'5A Switch',
brands:{Legrand:'Myrius',Schneider:'Unica',Havells:'Coral'},
plan:{w:16,h:16},sym:'⊠R',is:'IS 1293',desc:'Raw power single socket',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Power',sysType:'unbalanced',apparent:1353}},
// Raw Power: 1×15A Socket + 15A Switch
'RAW_15A':{name:'Raw 15A (1×15A+15A SW)',cat:'Office',rating:'15A',watts:3450,voltage:230,pins:'3-pin',modules:4,
plate:'4M',combos:['15A_SW'],sys:'RAW',ctrl:'15A Switch',
brands:{Legrand:'Myrius',Schneider:'Unica',Havells:'Coral'},
plan:{w:20,h:18},sym:'⊞R',is:'IS 1293',desc:'Raw power 15A for printers/copiers',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Power',sysType:'unbalanced',apparent:4059}},
// USB Type-A Charger
'USB_A':{name:'USB Type-A Charger (2.1A)',cat:'Office',rating:'5V/2.1A',watts:10,voltage:5,pins:'USB-A',modules:1,
plate:'1M',combos:[],sys:'UPS',ctrl:'None',
brands:{Legrand:'Arteor 5735 80',Schneider:'AvatarOn USB',Havells:'Coral USB',Anchor:'Roma USB'},
plan:{w:12,h:12},sym:'ⓐ',is:'IEC 62680',desc:'USB Type-A charging port'},
// USB Type-C Charger
'USB_C':{name:'USB Type-C Charger (PD 20W)',cat:'Office',rating:'5V/3A',watts:20,voltage:5,pins:'USB-C',modules:1,
plate:'1M',combos:[],sys:'UPS',ctrl:'None',
brands:{Legrand:'Arteor USB-C PD',Schneider:'Unica USB-C',Havells:'Coral USB-C'},
plan:{w:12,h:12},sym:'ⓒ',is:'IEC 62680',desc:'USB Type-C PD fast charging'},
// USB Combo (A+C)
'USB_AC':{name:'USB Combo (A+C) Charger',cat:'Office',rating:'5V/3A',watts:30,voltage:5,pins:'USB-A+C',modules:2,
plate:'2M',combos:[],sys:'UPS',ctrl:'None',
brands:{Legrand:'Arteor USB Duo',Schneider:'Vivace USB',Havells:'Pearlz USB'},
plan:{w:16,h:12},sym:'ⓐⓒ',is:'IEC 62680',desc:'Dual USB A+C charging'},
// WS Combo (UPS+Raw+USB)
'WS_COMBO':{name:'WS Combo (UPS+Raw+USB-C)',cat:'Office',rating:'5A×2+USB',watts:2330,voltage:230,pins:'3-pin×2+USB-C',modules:8,
plate:'8M',combos:['15A_SW'],sys:'MULTI',ctrl:'15A Switch',
multiSys:{UPS:1150,RAW:1150,USB:30},perWS:true,wsLoad:280,
brands:{Legrand:'Custom Floor Box',Schneider:'OptiLine'},
plan:{w:30,h:20},sym:'⊠U⊠R',is:'IS 1293',desc:'Full workstation combo plate'},
// Cleaning Socket
'CLN_5A':{name:'Cleaning 5A Socket',cat:'Office',rating:'5A',watts:1150,voltage:230,pins:'3-pin',modules:2,
plate:'2M',combos:['5A_SW'],sys:'UTL',ctrl:'5A Switch',
brands:{Legrand:'Myrius IP44',Schneider:'Mureva',Havells:'Coral'},
plan:{w:16,h:16},sym:'⊠♻',is:'IS 1293',desc:'Cleaning/utility floor socket'},
// Legacy WS sockets (backward compatible)
'WS_UPS':{name:'WS UPS Socket',cat:'Office',rating:'5A',watts:120,voltage:230,pins:'3-pin',modules:1,
plate:'1M',combos:['5A_SW'],sys:'UPS',ctrl:'5A SW',perWS:true,wsLoad:120,
brands:{Legrand:'Myrius',Schneider:'Unica'},plan:{w:16,h:16},sym:'⊠U',is:'IS 1293'},
'WS_RAW':{name:'WS Raw/Charging',cat:'Office',rating:'5A',watts:60,voltage:230,pins:'3-pin',modules:1,
plate:'1M',combos:['5A_SW'],sys:'RAW',ctrl:'5A SW',perWS:true,wsLoad:60,
brands:{Legrand:'USB Socket'},plan:{w:16,h:16},sym:'⊠C',is:'IS 1293'},
'WS_UTL':{name:'WS Utility Socket',cat:'Office',rating:'5A',watts:100,voltage:230,pins:'3-pin',modules:1,
plate:'1M',combos:['5A_SW'],sys:'UTL',ctrl:'5A SW',perWS:true,wsLoad:100,
brands:{Legrand:'Myrius'},plan:{w:16,h:16},sym:'⊠T',is:'IS 1293'},
// ═══ CATEGORY: GENERAL POWER — Standard 5A/6A/15A/16A/25A ═══
'S5A_1':{name:'5A Socket Single',cat:'General',rating:'5A',watts:1150,voltage:230,pins:'3-pin',modules:1,
plate:'2M',combos:['5A_SW'],sys:'UPS',ctrl:'5A Switch',
brands:{Legrand:'Myrius 6731 44',Schneider:'Unica Pure',Havells:'Coral',Anchor:'Roma'},
plan:{w:16,h:16},sym:'⊠',is:'IS 1293',desc:'5A single socket point',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Power',sysType:'balanced',apparent:1353}},
'S5A_2':{name:'5A Socket Twin',cat:'General',rating:'5A',watts:2300,voltage:230,pins:'3-pin×2',modules:2,
plate:'4M',combos:['15A_SW'],sys:'RAW',ctrl:'15A Switch',
brands:{Legrand:'Allzy 681123',Schneider:'Vivace',Havells:'REO'},
plan:{w:22,h:16},sym:'⊠⊠',is:'IS 1293',desc:'5A twin socket point',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Power',sysType:'balanced',apparent:2706}},
'S6A':{name:'6A Universal Socket',cat:'General',rating:'6A',watts:1380,voltage:230,pins:'2/3-pin',modules:2,
plate:'2M',combos:['6A_SW'],sys:'UPS',ctrl:'6A Switch',
brands:{Legrand:'K4139IN',Schneider:'ZENcelo',Havells:'Pearlz'},
plan:{w:18,h:16},sym:'⊡',is:'IS 1293',desc:'6A universal socket',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Power',sysType:'balanced',apparent:1624}},
'S15A':{name:'15A Socket',cat:'General',rating:'15A',watts:3450,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['15A_SW'],sys:'RAW',ctrl:'15A Switch',
brands:{Legrand:'Myrius 15A',Schneider:'Unica',Havells:'Coral'},
plan:{w:20,h:18},sym:'⊞',is:'IS 1293',desc:'15A power socket',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Power',sysType:'unbalanced',apparent:4059}},
'S16A':{name:'16A Socket',cat:'General',rating:'16A',watts:3680,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['16A_SW','16A_DP_MCB'],sys:'KIT',ctrl:'16A Switch',
brands:{Legrand:'Arteor 5735 10',Schneider:'AvatarOn',Havells:'Coral'},
plan:{w:22,h:18},sym:'⊞',is:'IS 1293',desc:'16A power socket',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Power',sysType:'unbalanced',apparent:4329}},
'S16A_2':{name:'16A Socket Twin',cat:'General',rating:'16A',watts:7360,voltage:230,pins:'3-pin×2',modules:4,
plate:'6M',combos:['20A_DP_MCB'],sys:'KIT',ctrl:'20A DP MCB',
brands:{Legrand:'Arteor',Schneider:'Unica'},
plan:{w:30,h:18},sym:'⊞⊞',is:'IS 1293',desc:'16A twin socket',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Power',sysType:'unbalanced',apparent:8659}},
'S25A':{name:'25A Socket',cat:'General',rating:'25A',watts:5750,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['25A_DP_MCB'],sys:'HVAC',ctrl:'25A DP MCB',
brands:{Legrand:'Arteor 5736 66',Schneider:'Asfora'},
plan:{w:24,h:20},sym:'⬚',is:'IS 1293',desc:'25A heavy duty socket',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Motor',sysType:'unbalanced',apparent:6765}},
// ═══ CATEGORY: KITCHEN — Pantry, Cafeteria, Wet Kitchen ═══
'KIT_MW':{name:'Microwave (15A)',cat:'Kitchen',rating:'15A',watts:1500,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['16A_SW'],sys:'KIT',ctrl:'16A Switch',equip:'Microwave',
brands:{Legrand:'Arteor',Schneider:'Unica'},plan:{w:22,h:18},sym:'⊞MW',is:'IS 1293'},
'KIT_OTG':{name:'OTG/Oven (16A)',cat:'Kitchen',rating:'16A',watts:2000,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['16A_SW'],sys:'KIT',ctrl:'16A Switch',equip:'OTG/Oven',
brands:{Legrand:'Arteor'},plan:{w:22,h:18},sym:'⊞OV',is:'IS 1293'},
'KIT_FRDG':{name:'Refrigerator (15A)',cat:'Kitchen',rating:'15A',watts:250,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['16A_SW'],sys:'KIT',ctrl:'16A Switch',equip:'Refrigerator',
brands:{Legrand:'Myrius'},plan:{w:22,h:18},sym:'⊞FR',is:'IS 1293'},
'KIT_DW':{name:'Dishwasher (16A)',cat:'Kitchen',rating:'16A',watts:2400,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['16A_SW'],sys:'KIT',ctrl:'16A Switch',equip:'Dishwasher',
brands:{Legrand:'Arteor IP44'},plan:{w:22,h:18},sym:'⊞DW',is:'IS 1293'},
'KIT_WP':{name:'Water Purifier (5A)',cat:'Kitchen',rating:'5A',watts:60,voltage:230,pins:'3-pin',modules:2,
plate:'2M',combos:['5A_SW'],sys:'KIT',ctrl:'5A Switch',equip:'Water Purifier',
brands:{Legrand:'Myrius'},plan:{w:16,h:16},sym:'⊠WP',is:'IS 1293'},
'KIT_CW':{name:'Coffee/Vending Machine (15A)',cat:'Kitchen',rating:'15A',watts:1800,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['16A_SW'],sys:'KIT',ctrl:'16A Switch',equip:'Coffee Machine',
brands:{Legrand:'Arteor'},plan:{w:22,h:18},sym:'⊞CF',is:'IS 1293'},
'KIT_INH':{name:'Induction Hob (25A)',cat:'Kitchen',rating:'25A',watts:3500,voltage:230,pins:'3-pin',modules:2,
plate:'Hardwired',combos:['25A_DP_MCB'],sys:'KIT',ctrl:'25A DP MCB',equip:'Induction Hob',
brands:{Legrand:'Arteor 25A'},plan:{w:24,h:20},sym:'⬚IH',is:'IS 1293'},
'KIT_EXH':{name:'Exhaust Fan (5A)',cat:'Kitchen',rating:'5A',watts:100,voltage:230,pins:'3-pin',modules:2,
plate:'2M',combos:['5A_SW'],sys:'KIT',ctrl:'5A Switch',equip:'Exhaust Fan',
brands:{Legrand:'Myrius'},plan:{w:16,h:16},sym:'⊠EX',is:'IS 1293'},
'KIT_HWD':{name:'Hot Water Dispenser (15A)',cat:'Kitchen',rating:'15A',watts:2000,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['16A_SW'],sys:'KIT',ctrl:'16A Switch',equip:'Hot Water Dispenser',
brands:{Legrand:'Arteor'},plan:{w:22,h:18},sym:'⊞HW',is:'IS 1293'},
'KIT_TOAST':{name:'Toaster/Sandwich Maker (15A)',cat:'Kitchen',rating:'15A',watts:1200,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['15A_SW'],sys:'KIT',ctrl:'15A Switch',equip:'Toaster',
brands:{Legrand:'Myrius'},plan:{w:22,h:18},sym:'⊞TS',is:'IS 1293'},
'KIT_GRIND':{name:'Mixer/Grinder (15A)',cat:'Kitchen',rating:'15A',watts:750,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['15A_SW'],sys:'KIT',ctrl:'15A Switch',equip:'Mixer Grinder',
brands:{Legrand:'Myrius'},plan:{w:22,h:18},sym:'⊞MX',is:'IS 1293'},
// ═══ CATEGORY: VENDING & COMMERCIAL EQUIPMENT ═══
'VND_SNACK':{name:'Snack Vending (15A)',cat:'Vending',rating:'15A',watts:800,voltage:230,pins:'3-pin',modules:2,
plate:'Dedicated',combos:['16A_MCB'],sys:'PWR',ctrl:'16A MCB',equip:'Snack Vending',
brands:{Legrand:'P17'},plan:{w:22,h:20},sym:'⊞VN',is:'IS 1293'},
'VND_BEV':{name:'Beverage Vending (15A)',cat:'Vending',rating:'15A',watts:1200,voltage:230,pins:'3-pin',modules:2,
plate:'Dedicated',combos:['16A_MCB'],sys:'PWR',ctrl:'16A MCB',equip:'Beverage Vending',
brands:{Legrand:'P17'},plan:{w:22,h:20},sym:'⊞VB',is:'IS 1293'},
'VND_ICE':{name:'Ice Machine (16A)',cat:'Vending',rating:'16A',watts:1500,voltage:230,pins:'3-pin',modules:2,
plate:'Dedicated',combos:['16A_MCB'],sys:'KIT',ctrl:'16A MCB',equip:'Ice Machine',
brands:{Legrand:'Arteor'},plan:{w:22,h:20},sym:'⊞IC',is:'IS 1293'},
'VND_WC':{name:'Water Cooler (15A)',cat:'Vending',rating:'15A',watts:500,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['16A_SW'],sys:'PWR',ctrl:'16A Switch',equip:'Water Cooler',
brands:{Legrand:'Myrius'},plan:{w:22,h:18},sym:'⊞WC',is:'IS 1293'},
// ═══ CATEGORY: UTILITY — Server, UPS, AV, ELV ═══
'SRV_RACK':{name:'Server Rack (16A)',cat:'Utility',rating:'16A',watts:3680,voltage:230,pins:'3-pin',modules:2,
plate:'PDU',combos:['16A_MCB'],sys:'SRV',ctrl:'16A MCB',equip:'Server Rack',
brands:{Legrand:'PDU',Schneider:'APC PDU'},plan:{w:22,h:18},sym:'⊞SR',is:'IS 1293'},
'UPS_IN':{name:'UPS Input (32A)',cat:'Utility',rating:'32A',watts:7360,voltage:230,pins:'3-pin',modules:0,
plate:'Hardwired',combos:['32A_DP_MCB'],sys:'SRV',ctrl:'32A DP MCB',equip:'UPS Unit',
brands:{Legrand:'P17'},plan:{w:30,h:24},sym:'◉UI',is:'IS 1293'},
'AV_5A':{name:'AV/Projector (5A)',cat:'Utility',rating:'5A',watts:500,voltage:230,pins:'3-pin',modules:2,
plate:'2M',combos:['5A_SW'],sys:'UPS',ctrl:'5A Switch',equip:'AV/Projector',
brands:{Legrand:'Myrius'},plan:{w:16,h:16},sym:'⊠AV',is:'IS 1293'},
'ELV_5A':{name:'ELV/BMS/FAS (5A)',cat:'Utility',rating:'5A',watts:200,voltage:230,pins:'3-pin',modules:2,
plate:'2M',combos:['5A_SW'],sys:'UPS',ctrl:'5A Switch',equip:'ELV/BMS/FAS',
brands:{Legrand:'Myrius'},plan:{w:16,h:16},sym:'⊠EL',is:'IS 1293'},
'CCTV_5A':{name:'CCTV/NVR (5A)',cat:'Utility',rating:'5A',watts:100,voltage:230,pins:'3-pin',modules:2,
plate:'2M',combos:['5A_SW'],sys:'UPS',ctrl:'5A Switch',equip:'CCTV/NVR',
brands:{Legrand:'Myrius'},plan:{w:16,h:16},sym:'⊠CC',is:'IS 1293'},
'PA_5A':{name:'PA System (5A)',cat:'Utility',rating:'5A',watts:300,voltage:230,pins:'3-pin',modules:2,
plate:'2M',combos:['5A_SW'],sys:'UPS',ctrl:'5A Switch',equip:'PA/Sound',
brands:{Legrand:'Myrius'},plan:{w:16,h:16},sym:'⊠PA',is:'IS 1293'},
'DISP_5A':{name:'Display/TV (5A)',cat:'Utility',rating:'5A',watts:200,voltage:230,pins:'3-pin',modules:2,
plate:'2M',combos:['5A_SW'],sys:'UPS',ctrl:'5A Switch',equip:'Display/TV',
brands:{Legrand:'Myrius'},plan:{w:16,h:16},sym:'⊠TV',is:'IS 1293'},
'WASH_16A':{name:'Washing Machine (16A)',cat:'Utility',rating:'16A',watts:2200,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['16A_SW'],sys:'PWR',ctrl:'16A Switch',equip:'Washing Machine',
brands:{Legrand:'Arteor'},plan:{w:22,h:18},sym:'⊞WM',is:'IS 1293'},
'GYS_25A':{name:'Geyser/Water Heater (25A)',cat:'Utility',rating:'25A',watts:3000,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['25A_DP_MCB'],sys:'PWR',ctrl:'25A DP MCB',equip:'Geyser',
brands:{Legrand:'Arteor'},plan:{w:24,h:20},sym:'⬚GY',is:'IS 1293'},
'HAND_DRY':{name:'Hand Dryer (16A)',cat:'Utility',rating:'16A',watts:2200,voltage:230,pins:'3-pin',modules:2,
plate:'Hardwired',combos:['16A_MCB'],sys:'PWR',ctrl:'16A MCB',equip:'Hand Dryer',
brands:{Legrand:'Arteor'},plan:{w:22,h:18},sym:'⊞HD',is:'IS 1293'},
// ═══ CATEGORY: OUTDOOR — ODU, Weatherproof IP65/IP66 ═══
'ODU_16A':{name:'ODU 16A Isolator (IP66)',cat:'Outdoor',rating:'16A',watts:3680,voltage:230,pins:'3-pin',modules:0,
plate:'IP66',combos:['16A_DP_MCB'],sys:'HVAC',ctrl:'16A DP Isolator',equip:'Split AC ODU',
brands:{Legrand:'Plexo IP66',Schneider:'Mureva IP55',Havells:'Reo IP66'},
plan:{w:26,h:22},sym:'⬚OD',is:'IS 1293',ip:'IP66'},
'ODU_25A':{name:'ODU 25A Isolator (IP66)',cat:'Outdoor',rating:'25A',watts:5750,voltage:230,pins:'3-pin',modules:0,
plate:'IP66',combos:['25A_DP_MCB'],sys:'HVAC',ctrl:'25A DP Isolator',equip:'VRF ODU',
brands:{Legrand:'Plexo 25A',Schneider:'Mureva 25A'},
plan:{w:28,h:24},sym:'⬚25',is:'IS 1293',ip:'IP66'},
'ODU_32A':{name:'ODU 32A TP Isolator (IP66)',cat:'Outdoor',rating:'32A',watts:22170,voltage:415,pins:'5P',modules:0,
plate:'IP66',combos:['32A_TP_MCB'],sys:'HVAC',ctrl:'32A TP Isolator',equip:'Large ODU',
brands:{Legrand:'Plexo IP66',Schneider:'Kaedra'},
plan:{w:34,h:28},sym:'◉32',is:'IEC 60309',ip:'IP66'},
'WP_5A':{name:'Weatherproof 5A (IP55)',cat:'Outdoor',rating:'5A',watts:1150,voltage:230,pins:'3-pin',modules:0,
plate:'IP55',combos:['5A_SW'],sys:'UTL',ctrl:'5A Switch',equip:'Outdoor General',
brands:{Legrand:'Plexo',Schneider:'Mureva'},
plan:{w:20,h:20},sym:'⊠WP',is:'IS 1293',ip:'IP55'},
'WP_16A':{name:'Weatherproof 16A (IP66)',cat:'Outdoor',rating:'16A',watts:3680,voltage:230,pins:'3-pin',modules:0,
plate:'IP66',combos:['16A_DP_MCB'],sys:'PWR',ctrl:'16A DP MCB',equip:'Outdoor Power',
brands:{Legrand:'Plexo IP66',Schneider:'Mureva'},
plan:{w:26,h:24},sym:'⊞WP',is:'IS 1293',ip:'IP66'},
// ═══ CATEGORY: INDUSTRIAL — IEC 60309 Interlocking ═══
'IEC_16A_1P':{name:'IEC60309 16A Blue',cat:'Industrial',rating:'16A',watts:3680,voltage:230,pins:'3P',modules:0,
plate:'Surface',combos:['16A_MCB'],sys:'SRV',ctrl:'16A MCB',
brands:{Legrand:'P17 555154',Schneider:'PKF16G423'},
plan:{w:30,h:30},sym:'◉',is:'IEC 60309',iecColor:'blue'},
'IEC_32A_1P':{name:'IEC60309 32A Blue',cat:'Industrial',rating:'32A',watts:7360,voltage:230,pins:'3P',modules:0,
plate:'Surface',combos:['32A_DP_MCB'],sys:'SRV',ctrl:'32A DP MCB',
brands:{Legrand:'P17 555254',Schneider:'PKF32G423'},
plan:{w:36,h:36},sym:'◉',is:'IEC 60309',iecColor:'blue'},
'IEC_32A_3P':{name:'IEC60309 32A Red 3P',cat:'Industrial',rating:'32A',watts:22170,voltage:415,pins:'5P',modules:0,
plate:'Surface',combos:['32A_TP_MCB'],sys:'SRV',ctrl:'32A TP MCB',
brands:{Legrand:'P17 555219',Schneider:'PKF32G435'},
plan:{w:40,h:40},sym:'◉',is:'IEC 60309',iecColor:'red'},
'IEC_63A_3P':{name:'IEC60309 63A Red 3P',cat:'Industrial',rating:'63A',watts:45270,voltage:415,pins:'5P',modules:0,
plate:'Surface',combos:['63A_TP_MCB'],sys:'SRV',ctrl:'63A TP MCB',
brands:{Legrand:'P17 Tempra',Schneider:'PKF63'},
plan:{w:50,h:50},sym:'◉',is:'IEC 60309',iecColor:'red'},
// ═══ MODULAR PLATE COMBOS — Switch+Socket Standard Configurations (IS 1293) ═══
// Every combo shows: sockets count × rating, controlled by switch type
// plate field = module count string, render field = visual layout descriptor
'PLT_1x5A_5A':{name:'1×5A Socket + 5A Switch',cat:'Plate',rating:'5A',watts:1150,voltage:230,pins:'3-pin',modules:3,
plate:'4M',combos:['5A_SW'],sys:'UPS',ctrl:'5A Switch',sockets:1,sockRating:'5A',swRating:'5A',
render:{type:'plate',cols:[{t:'sw',r:'5A'},{t:'sk',r:'5A',pins:3}]},
brands:{Legrand:'Myrius 6731 40',Schneider:'Unica Pure',Havells:'Coral',Anchor:'Roma'},
plan:{w:20,h:16},sym:'⊠',is:'IS 1293',desc:'1×5A ctrl by 5A switch'},
'PLT_1x5A_15A':{name:'1×5A Socket + 15A Switch',cat:'Plate',rating:'5A',watts:1150,voltage:230,pins:'3-pin',modules:3,
plate:'4M',combos:['15A_SW'],sys:'UPS',ctrl:'15A Switch',sockets:1,sockRating:'5A',swRating:'15A',
render:{type:'plate',cols:[{t:'sw',r:'15A'},{t:'sk',r:'5A',pins:3}]},
brands:{Legrand:'Myrius',Schneider:'Unica',Havells:'Coral'},
plan:{w:20,h:16},sym:'⊠',is:'IS 1293'},
'PLT_2x5A_5A':{name:'2×5A Socket + 5A Switch',cat:'Plate',rating:'5A',watts:2300,voltage:230,pins:'3-pin×2',modules:5,
plate:'6M',combos:['5A_SW'],sys:'UPS',ctrl:'5A Switch',sockets:2,sockRating:'5A',swRating:'5A',
render:{type:'plate',cols:[{t:'sw',r:'5A'},{t:'sk',r:'5A',pins:3},{t:'sk',r:'5A',pins:3}]},
brands:{Legrand:'Myrius 6M',Schneider:'Unica',Havells:'Coral'},
plan:{w:24,h:16},sym:'⊠⊠',is:'IS 1293'},
'PLT_2x5A_15A':{name:'2×5A Socket + 15A Switch',cat:'Plate',rating:'5A',watts:2300,voltage:230,pins:'3-pin×2',modules:6,
plate:'6M',combos:['15A_SW'],sys:'UPS',ctrl:'15A Switch',sockets:2,sockRating:'5A',swRating:'15A',
render:{type:'plate',cols:[{t:'sw',r:'15A'},{t:'sk',r:'5A',pins:3},{t:'sk',r:'5A',pins:3}]},
brands:{Legrand:'Myrius 6M',Schneider:'Unica',Havells:'Coral'},
plan:{w:24,h:16},sym:'⊠⊠',is:'IS 1293'},
'PLT_3x5A_15A':{name:'3×5A Socket + 15A Switch',cat:'Plate',rating:'5A',watts:3450,voltage:230,pins:'3-pin×3',modules:8,
plate:'8M',combos:['15A_SW'],sys:'UPS',ctrl:'15A Switch',sockets:3,sockRating:'5A',swRating:'15A',
render:{type:'plate',cols:[{t:'sw',r:'15A'},{t:'sk',r:'5A',pins:3},{t:'sk',r:'5A',pins:3},{t:'sk',r:'5A',pins:3}]},
brands:{Legrand:'Myrius 8M',Schneider:'Unica 8M',Havells:'Coral 8M'},
plan:{w:30,h:16},sym:'⊠⊠⊠',is:'IS 1293'},
'PLT_1x15A_15A':{name:'1×15A Socket + 15A Switch',cat:'Plate',rating:'15A',watts:3450,voltage:230,pins:'3-pin',modules:4,
plate:'4M',combos:['15A_SW'],sys:'RAW',ctrl:'15A Switch',sockets:1,sockRating:'15A',swRating:'15A',
render:{type:'plate',cols:[{t:'sw',r:'15A'},{t:'sk',r:'15A',pins:3}]},
brands:{Legrand:'Myrius',Schneider:'Unica',Havells:'Coral'},
plan:{w:22,h:18},sym:'⊞',is:'IS 1293'},
'PLT_1x16A_16A':{name:'1×16A Socket + 16A Switch',cat:'Plate',rating:'16A',watts:3680,voltage:230,pins:'3-pin',modules:4,
plate:'4M',combos:['16A_SW','16A_DP_MCB'],sys:'KIT',ctrl:'16A Switch',sockets:1,sockRating:'16A',swRating:'16A',
render:{type:'plate',cols:[{t:'sw',r:'16A'},{t:'sk',r:'16A',pins:3}]},
brands:{Legrand:'Arteor 5735',Schneider:'AvatarOn',Havells:'Coral'},
plan:{w:22,h:18},sym:'⊞',is:'IS 1293'},
'PLT_5A_15A':{name:'1×5A + 1×15A + 15A Switch',cat:'Plate',rating:'15A',watts:4600,voltage:230,pins:'3-pin×2',modules:6,
plate:'6M',combos:['15A_SW'],sys:'RAW',ctrl:'15A Switch',sockets:2,sockRating:'5A+15A',swRating:'15A',
render:{type:'plate',cols:[{t:'sw',r:'15A'},{t:'sk',r:'5A',pins:3},{t:'sk',r:'15A',pins:3}]},
brands:{Legrand:'Myrius Combo',Schneider:'Unica'},
plan:{w:26,h:18},sym:'⊠⊞',is:'IS 1293',desc:'Mixed 5A+15A combo plate'},
'PLT_2x6A_6A':{name:'2×6A Universal + 6A Switch',cat:'Plate',rating:'6A',watts:2760,voltage:230,pins:'2/3-pin×2',modules:5,
plate:'6M',combos:['6A_SW'],sys:'UPS',ctrl:'6A Switch',sockets:2,sockRating:'6A',swRating:'6A',
render:{type:'plate',cols:[{t:'sw',r:'6A'},{t:'sk',r:'6A',pins:2},{t:'sk',r:'6A',pins:2}]},
brands:{Legrand:'Allzy',Schneider:'ZENcelo',Havells:'REO'},
plan:{w:24,h:16},sym:'⊡⊡',is:'IS 1293'},
'PLT_1x25A_25A':{name:'1×25A Socket + 25A Switch',cat:'Plate',rating:'25A',watts:5750,voltage:230,pins:'3-pin',modules:6,
plate:'6M',combos:['25A_SW','25A_DP_MCB'],sys:'HVAC',ctrl:'25A DP Switch',sockets:1,sockRating:'25A',swRating:'25A',
render:{type:'plate',cols:[{t:'sw',r:'25A DP'},{t:'sk',r:'25A',pins:3}]},
brands:{Legrand:'Arteor',Schneider:'Vivace'},
plan:{w:26,h:20},sym:'⊞25',is:'IS 1293',desc:'AC/Geyser/Heavy load'},
'PLT_SW_ONLY_4':{name:'4-Switch Plate (4×6A)',cat:'Plate',rating:'6A',watts:0,voltage:230,pins:'-',modules:4,
plate:'4M',combos:[],sys:'LTG',ctrl:'4×6A Switches',sockets:0,sockRating:'-',swRating:'6A',
render:{type:'plate',cols:[{t:'sw',r:'6A'},{t:'sw',r:'6A'},{t:'sw',r:'6A'},{t:'sw',r:'6A'}]},
brands:{Legrand:'Myrius 4M',Schneider:'Unica',Havells:'Coral'},
plan:{w:22,h:14},sym:'▪▪▪▪',is:'IS 1293',desc:'4-gang switch plate for lighting'},
'PLT_SW_FAN':{name:'2-Switch + Fan Reg + 5A Socket',cat:'Plate',rating:'5A',watts:1250,voltage:230,pins:'3-pin',modules:6,
plate:'6M',combos:['5A_SW'],sys:'LTG',ctrl:'2×6A SW + Fan Reg',sockets:1,sockRating:'5A',swRating:'6A',
render:{type:'plate',cols:[{t:'sw',r:'6A'},{t:'sw',r:'6A'},{t:'fr',r:'5A'},{t:'sk',r:'5A',pins:3}]},
brands:{Legrand:'Myrius 6M',Schneider:'Unica',Havells:'Coral'},
plan:{w:26,h:16},sym:'▪▪◎⊠',is:'IS 1293',desc:'Bed head / Room combo'},
'PLT_BELL_5A':{name:'Bell Push + 5A Socket + 5A Switch',cat:'Plate',rating:'5A',watts:1150,voltage:230,pins:'3-pin',modules:4,
plate:'4M',combos:['5A_SW','BELL_SW'],sys:'UPS',ctrl:'5A SW + Bell',sockets:1,sockRating:'5A',swRating:'5A',
render:{type:'plate',cols:[{t:'bell'},{t:'sw',r:'5A'},{t:'sk',r:'5A',pins:3}]},
brands:{Legrand:'Myrius',Schneider:'Unica',Havells:'Coral'},
plan:{w:22,h:16},sym:'🔔⊠',is:'IS 1293',desc:'Doorbell + socket plate'},
'PLT_USB_5A':{name:'USB-C + 5A Socket + 5A Switch',cat:'Plate',rating:'5A',watts:1170,voltage:230,pins:'3-pin+USB',modules:4,
plate:'4M',combos:['5A_SW'],sys:'UPS',ctrl:'5A Switch',sockets:1,sockRating:'5A',swRating:'5A',
render:{type:'plate',cols:[{t:'usbc'},{t:'sw',r:'5A'},{t:'sk',r:'5A',pins:3}]},
brands:{Legrand:'Arteor USB-C',Schneider:'Unica USB',Havells:'Pearlz'},
plan:{w:22,h:16},sym:'ⓒ⊠',is:'IS 1293',desc:'USB charging + power'},
'PLT_2x5A_USB_15A':{name:'2×5A + USB-C + 15A Switch',cat:'Plate',rating:'5A',watts:2320,voltage:230,pins:'3-pin×2+USB',modules:8,
plate:'8M',combos:['15A_SW'],sys:'UPS',ctrl:'15A Switch',sockets:2,sockRating:'5A',swRating:'15A',
render:{type:'plate',cols:[{t:'sw',r:'15A'},{t:'sk',r:'5A',pins:3},{t:'sk',r:'5A',pins:3},{t:'usbc'}]},
brands:{Legrand:'Arteor 8M',Schneider:'Unica'},
plan:{w:30,h:16},sym:'⊠⊠ⓒ',is:'IS 1293',desc:'WS plate with USB'},
'PLT_DATA_5A':{name:'Data RJ45 + 5A Socket + Switch',cat:'Plate',rating:'5A',watts:1150,voltage:230,pins:'3-pin+RJ45',modules:4,
plate:'4M',combos:['5A_SW'],sys:'UPS',ctrl:'5A Switch',sockets:1,sockRating:'5A',swRating:'5A',
render:{type:'plate',cols:[{t:'rj45'},{t:'sw',r:'5A'},{t:'sk',r:'5A',pins:3}]},
brands:{Legrand:'Myrius + Keystone',Schneider:'Unica + Cat6'},
plan:{w:22,h:16},sym:'⊞⊠',is:'IS 1293',desc:'Data + power combo'},

// ═══════════════════════════════════════════════════════════════════════
// ═══ CATEGORY: SENSOR — PIR / Motion / Occupancy / Vacancy ═══════════
// ═══════════════════════════════════════════════════════════════════════

// ─── PIR WALL MOUNT ──────────────────────────────────────────────────
'SEN_PIR_WALL':{name:'PIR Motion Sensor — Wall Mount',cat:'Sensor',rating:'230V AC',watts:0.5,voltage:230,pins:'L-Sw-N',modules:0,
  plate:'Surface',sys:'SEN',ctrl:'Relay 10A NO',mount:'wall',height_mm:2100,_isSensor:true,_sensorType:'pir_wall',
  coverage_m:12,angle_deg:110,
  conn:{voltage:230,poles:2,pf:1.0,loadClass:'Sensor',sysType:'switched',
    relay:{contacts:1,rating:'10A 230V AC',type:'NO'},
    wiring:{cable:'2C×1.5mm² FR PVC',conduit:'20mm PVC',backbox:'86mm flush/surface'},
    terminal:'L-in, L-out (switched), N'},
  brands:{Schneider:'Argus MTN5510',Legrand:'Mosaic 078499',Honeywell:'DT8016F4',Bosch:'ISC-BDL2-WP12G',Havells:'Crabtree PIR'},
  plan:{w:16,h:14},sym:'◎',is:'IEC 60669-2-1 / IS 8061',
  specs:{detection:'Passive Infrared',range:'12m @2.1m height',angle:'110°H / 80°V',zones:'44 zones',
    delay:'5s-8min adjustable',lux:'3-2000 Lux adjustable',ip:'IP41',walkTest:'LED'},
  desc:'Wall-mount PIR — 110° detection, 12m range @2.1m. Relay output for lighting/HVAC control'},

'SEN_PIR_WALL_SLIM':{name:'PIR Slim — Modular Switch Plate',cat:'Sensor',rating:'230V AC',watts:0.3,voltage:230,pins:'L-Sw-N',modules:1,
  plate:'1M',sys:'SEN',ctrl:'Relay 6A NO',mount:'flush',height_mm:1200,_isSensor:true,_sensorType:'pir_wall_slim',
  coverage_m:6,angle_deg:160,
  conn:{voltage:230,poles:2,pf:1.0,loadClass:'Sensor',sysType:'switched',
    relay:{contacts:1,rating:'6A 230V AC',type:'NO'},
    wiring:{cable:'2C×1.5mm² FR',conduit:'20mm PVC',backbox:'68mm modular plate'},
    terminal:'L-in, L-out, N'},
  brands:{Schneider:'Unica PIR',Legrand:'Arteor 5724',ABB:'Busch-Wächter 90',Anchor:'Roma PIR'},
  plan:{w:12,h:12},sym:'◎s',is:'IEC 60669-2-1 / IS 8061',
  specs:{detection:'PIR',range:'6m @1.2m',angle:'160°H',delay:'10s-7min',lux:'5-1000 Lux',ip:'IP20',form:'Fits 1-module switch plate'},
  desc:'Slim modular PIR replaces one switch module. For toilets, store rooms, small rooms'},

'SEN_PIR_WALL_180':{name:'PIR 180° Wide Angle — Wall Mount',cat:'Sensor',rating:'230V AC',watts:0.5,voltage:230,pins:'L-Sw-N',modules:0,
  plate:'Surface',sys:'SEN',ctrl:'Relay 10A NO',mount:'wall',height_mm:2200,_isSensor:true,_sensorType:'pir_wall',
  coverage_m:20,angle_deg:180,
  conn:{voltage:230,poles:2,pf:1.0,loadClass:'Sensor',sysType:'switched',
    relay:{contacts:1,rating:'10A 230V AC',type:'NO'},
    wiring:{cable:'2C×1.5mm² FR PVC',conduit:'20mm PVC',backbox:'86mm flush'},
    terminal:'L-in, L-out, N'},
  brands:{Schneider:'Argus MTN5511',Legrand:'078493',Steinel:'IS 2180',Hager:'EE811'},
  plan:{w:16,h:14},sym:'◎w',is:'IEC 60669-2-1 / EN 63180',
  specs:{detection:'PIR',range:'12m max',angle:'180°H / 60°V',zones:'56 zones',delay:'5s-15min',lux:'2-2000 Lux',ip:'IP41'},
  desc:'180° wide-angle wall PIR for corridors, lobbies, reception. Reduces blind spots'},

'SEN_PIR_WALL_OUTDOOR':{name:'PIR Outdoor — Wall IP55',cat:'Sensor',rating:'230V AC',watts:1.0,voltage:230,pins:'L-Sw-N',modules:0,
  plate:'Surface IP55',sys:'SEN',ctrl:'Relay 10A NO',mount:'wall',height_mm:2500,_isSensor:true,_sensorType:'pir_wall_outdoor',
  coverage_m:24,angle_deg:240,
  conn:{voltage:230,poles:2,pf:1.0,loadClass:'Sensor',sysType:'switched',
    relay:{contacts:1,rating:'10A 230V AC',type:'NO'},
    wiring:{cable:'2C×1.5mm² FR-LSH armoured',conduit:'20mm GI',gland:'M20 IP68'},
    terminal:'L-in, L-out, N'},
  brands:{Steinel:'IS 240 DUO',Schneider:'Argus Outdoor',Legrand:'694555',Bosch:'ISC-BPR2-WP12'},
  plan:{w:18,h:16},sym:'◎o',is:'IEC 60669-2-1 / EN 62233',ip:'IP55',
  specs:{detection:'PIR',range:'12m @2.5m',angle:'240°H / 90°V',delay:'5s-15min',ip:'IP55',temp:'-25°C to 55°C',vandal:'IK04'},
  desc:'Outdoor IP55 PIR for perimeter, parking, walkways. UV-resistant, armoured cable'},

'SEN_PIR_WALL_PETIMMUNE':{name:'PIR Pet-Immune — Wall (Security)',cat:'Sensor',rating:'12V DC',watts:0.15,voltage:12,pins:'4-wire alarm',modules:0,
  plate:'Surface',sys:'SEN',ctrl:'NC + Tamper relay',mount:'wall',height_mm:2100,_isSensor:true,_sensorType:'pir_wall_security',
  coverage_m:15,angle_deg:110,
  conn:{voltage:12,poles:2,pf:1.0,loadClass:'Sensor',sysType:'alarm',
    relay:{contacts:2,rating:'0.5A 24V DC NC/NO',type:'NC + tamper'},
    wiring:{cable:'4C×0.5mm² screened alarm cable',conduit:'Optional',backbox:'Surface'},
    terminal:'+12V, GND, NC relay, tamper'},
  brands:{Bosch:'ISC-BDL2-WP12G',Honeywell:'DT8016F4',DSC:'LC-104-PIMW',Optex:'VXI-AM'},
  plan:{w:16,h:14},sym:'◎p',is:'EN 50131-2-2 / IS 15908',
  specs:{detection:'Dual-element PIR',range:'12m @2.1m',angle:'110°×80°',petImmune:'Up to 25kg',antiMask:'Optional',walkTest:'LED'},
  desc:'Pet-immune PIR for security — ignores animals ≤25kg. Dual-element pyroelectric sensor'},

// ─── PIR CEILING MOUNT ───────────────────────────────────────────────
'SEN_PIR_CEIL':{name:'PIR 360° — Ceiling Flush Mount',cat:'Sensor',rating:'230V AC',watts:0.5,voltage:230,pins:'L-Sw-N',modules:0,
  plate:'Ø68mm cutout',sys:'SEN',ctrl:'Relay 10A NO',mount:'ceiling',height_mm:2700,_isSensor:true,_sensorType:'pir_ceil',
  coverage_m:40,angle_deg:360,
  conn:{voltage:230,poles:2,pf:1.0,loadClass:'Sensor',sysType:'switched',
    relay:{contacts:1,rating:'10A 230V AC (6A LED)',type:'NO'},
    wiring:{cable:'3C×1.5mm² FR PVC',conduit:'20mm PVC in ceiling void',backbox:'Flush Ø68mm'},
    terminal:'L-in, L-out, N'},
  brands:{Schneider:'Argus MTN5530',Legrand:'Mosaic 078500',Steinel:'IS 3360',Havells:'Crabtree 360'},
  plan:{w:16,h:16},sym:'⊙',is:'IEC 60669-2-1 / IS 8061',
  specs:{detection:'PIR 360° ceiling',range:'Ø7m @2.7m (Ø4m presence)',angle:'360°',zones:'120 zones',
    delay:'10s-30min',lux:'5-2000 Lux',ip:'IP20',cutout:'Ø68mm',depth:'50mm'},
  desc:'360° ceiling-flush PIR. Detect motion Ø7m, presence Ø4m at 2.7m. Flush mount in false ceiling'},

'SEN_PIR_CEIL_SURFACE':{name:'PIR 360° — Ceiling Surface Mount',cat:'Sensor',rating:'230V AC',watts:0.5,voltage:230,pins:'L-Sw-N',modules:0,
  plate:'Surface round',sys:'SEN',ctrl:'Relay 10A NO',mount:'ceiling',height_mm:3000,_isSensor:true,_sensorType:'pir_ceil',
  coverage_m:40,angle_deg:360,
  conn:{voltage:230,poles:2,pf:1.0,loadClass:'Sensor',sysType:'switched',
    relay:{contacts:1,rating:'10A 230V AC',type:'NO'},
    wiring:{cable:'3C×1.5mm² FR PVC',conduit:'20mm PVC',backbox:'Surface round 80mm'},
    terminal:'L-in, L-out, N'},
  brands:{Steinel:'IS 345',Hager:'EE815',Legrand:'048918',Schneider:'MTN5530-1119'},
  plan:{w:16,h:16},sym:'⊙s',is:'IEC 60669-2-1',
  specs:{detection:'PIR 360° surface',range:'Ø8m @3m',angle:'360°',ip:'IP20',mount:'Surface'},
  desc:'Surface-mount 360° ceiling PIR for exposed ceilings (no false ceiling). Protrudes 40mm'},

'SEN_PIR_CEIL_HIGHBAY':{name:'PIR High-Bay — Ceiling (DALI)',cat:'Sensor',rating:'230V AC / DALI',watts:1.0,voltage:230,pins:'L-N-Sw-DA+DA-',modules:0,
  plate:'Surface/pendant',sys:'SEN',ctrl:'Relay 16A + DALI',mount:'ceiling',height_mm:8000,_isSensor:true,_sensorType:'pir_ceil_hb',
  coverage_m:120,angle_deg:360,
  conn:{voltage:230,poles:2,pf:1.0,loadClass:'Sensor',sysType:'switched',
    relay:{contacts:1,rating:'16A 230V AC',type:'NO'},
    dali:{address:'Yes',broadcast:'Yes',group:'Configurable'},
    wiring:{cable:'5C×1.5mm² (L,N,Sw,DA+,DA-)',conduit:'20mm PVC/GI',backbox:'Surface/pendant'},
    terminal:'L, N, L-out, DALI+, DALI-'},
  brands:{Steinel:'IS 3180',Schneider:'KNX Multi',Legrand:'048965',Signify:'OccuSwitch DALI'},
  plan:{w:18,h:18},sym:'⊙H',is:'IEC 60669-2-1 / EN 15232',
  specs:{detection:'High-bay PIR',range:'Ø12m @8m / Ø20m @12m',angle:'360°',zones:'240',
    delay:'10s-60min',lux:'10-2000 Lux',ip:'IP54',dali:'DALI-2',grouping:'Master/Slave'},
  desc:'High-bay PIR for warehouses/industrial (6-16m). DALI-2 dimming. Master/Slave grouping'},

'SEN_PIR_CEIL_CORRIDOR':{name:'PIR Corridor Lens — Ceiling',cat:'Sensor',rating:'230V AC',watts:0.5,voltage:230,pins:'L-Sw-N',modules:0,
  plate:'Ø68mm cutout',sys:'SEN',ctrl:'Relay 10A NO',mount:'ceiling',height_mm:2700,_isSensor:true,_sensorType:'pir_ceil_corr',
  coverage_m:30,angle_deg:360,
  conn:{voltage:230,poles:2,pf:1.0,loadClass:'Sensor',sysType:'switched',
    relay:{contacts:1,rating:'10A 230V AC',type:'NO'},
    wiring:{cable:'3C×1.5mm² FR PVC',conduit:'20mm PVC',backbox:'Ø68mm cutout'},
    terminal:'L-in, L-out, N'},
  brands:{Steinel:'IS 3360 Corridor',Hager:'EE817',Legrand:'048946',Schneider:'Corridor Lens'},
  plan:{w:16,h:16},sym:'⊙c',is:'IEC 60669-2-1',
  specs:{detection:'PIR Corridor',range:'2m×20m pattern',angle:'360° corridor lens',delay:'10s-30min',lux:'5-2000 Lux',ip:'IP20'},
  desc:'Corridor-optimized ceiling PIR — long narrow 2×20m pattern. Ideal for corridors and hallways'},

// ─── OCCUPANCY & VACANCY SENSORS ─────────────────────────────────────
'SEN_OCC_CEIL':{name:'Occupancy Sensor — Ceiling 360°',cat:'Sensor',rating:'230V AC',watts:0.8,voltage:230,pins:'L-N-LT-HVAC',modules:0,
  plate:'Ø68mm cutout',sys:'SEN',ctrl:'2×Relay (Light+HVAC)',mount:'ceiling',height_mm:2700,_isSensor:true,_sensorType:'occ_ceil',
  coverage_m:40,angle_deg:360,
  conn:{voltage:230,poles:3,pf:1.0,loadClass:'Sensor',sysType:'auto-ON/auto-OFF',
    relay:{contacts:2,rating:'8A lighting + 8A HVAC',type:'2×NO'},
    wiring:{cable:'4C×1.5mm² FR PVC (L,N,Light-sw,HVAC-sw)',conduit:'20mm PVC',backbox:'Ø68mm'},
    terminal:'L, N, Light-out, HVAC-out'},
  brands:{Schneider:'CCT56P004',Legrand:'Wattstopper DT-300',Leviton:'ODC0S-I7W',Lutron:'LOS-CDT-WH'},
  plan:{w:16,h:16},sym:'⊙O',is:'IEC 60669-2-1 / ASHRAE 90.1 / ECBC 2017',
  specs:{detection:'PIR occupancy',range:'Ø7m major / Ø4m minor',angle:'360°',mode:'Auto-ON + Auto-OFF',
    delay:'30s-30min',lux:'10-1000 Lux daylight',hvac:'Separate HVAC relay'},
  desc:'Occupancy sensor — dual relay (lights + HVAC). Auto ON/OFF. ECBC 2017 compliant'},

'SEN_VAC_WALL':{name:'Vacancy Sensor — Wall Mount',cat:'Sensor',rating:'230V AC',watts:0.3,voltage:230,pins:'L-Sw-N',modules:1,
  plate:'Modular',sys:'SEN',ctrl:'Relay 6A NO',mount:'flush',height_mm:1200,_isSensor:true,_sensorType:'vac_wall',
  coverage_m:12,angle_deg:180,
  conn:{voltage:230,poles:2,pf:1.0,loadClass:'Sensor',sysType:'manual-ON/auto-OFF',
    relay:{contacts:1,rating:'6A 230V AC',type:'NO'},
    wiring:{cable:'2C×1.5mm² FR PVC',conduit:'20mm PVC',backbox:'Modular plate'},
    terminal:'L-in, L-out, N'},
  brands:{Lutron:'Maestro MS-OPS6',Leviton:'IPV15-1LW',Schneider:'Unica Vacancy'},
  plan:{w:12,h:14},sym:'◎V',is:'IEC 60669-2-1 / ASHRAE 90.1 / ECBC 2017',
  specs:{detection:'PIR vacancy',range:'8m @1.2m',angle:'180°',mode:'Manual-ON + Auto-OFF',delay:'30s-30min'},
  desc:'Vacancy sensor — manual ON (push), auto OFF. Required by ECBC 2017 for offices/restrooms'},

'SEN_OCC_CEIL_US':{name:'Ultrasonic Occupancy — Ceiling',cat:'Sensor',rating:'230V AC',watts:1.5,voltage:230,pins:'L-Sw-N',modules:0,
  plate:'Ø80mm cutout',sys:'SEN',ctrl:'Relay 20A NO',mount:'ceiling',height_mm:3000,_isSensor:true,_sensorType:'occ_ceil_us',
  coverage_m:60,angle_deg:360,
  conn:{voltage:230,poles:2,pf:1.0,loadClass:'Sensor',sysType:'auto-ON/auto-OFF',
    relay:{contacts:1,rating:'20A 230V AC',type:'NO'},
    wiring:{cable:'3C×1.5mm² FR PVC',conduit:'20mm PVC',backbox:'Ø80mm cutout'},
    terminal:'L, N, L-out'},
  brands:{Leviton:'OSC20-M0W',Wattstopper:'UT-355',Hubbell:'ATU2000C'},
  plan:{w:18,h:18},sym:'⊙U',is:'IEC 60669-2-1 / ASHRAE 90.1',
  specs:{detection:'Ultrasonic 40kHz',range:'Ø9m @3m',angle:'360°',delay:'15s-30min',
    advantage:'Detects through cubicle walls/partitions'},
  desc:'Ultrasonic 40kHz — detects through soft partitions. Best for open offices with cubicles'},

// ─── DUAL TECHNOLOGY SENSORS ─────────────────────────────────────────
'SEN_DT_WALL':{name:'Dual-Tech PIR+MW — Wall Mount',cat:'Sensor',rating:'230V AC',watts:0.8,voltage:230,pins:'L-Sw-N',modules:0,
  plate:'Surface',sys:'SEN',ctrl:'Relay 10A NO',mount:'wall',height_mm:2200,_isSensor:true,_sensorType:'dt_wall',
  coverage_m:15,angle_deg:110,
  conn:{voltage:230,poles:2,pf:1.0,loadClass:'Sensor',sysType:'switched',
    relay:{contacts:1,rating:'10A 230V AC',type:'NO'},
    wiring:{cable:'2C×1.5mm² FR PVC',conduit:'20mm PVC',backbox:'86mm flush/surface'},
    terminal:'L-in, L-out, N'},
  brands:{Bosch:'ISC-BDL2-WP12G',Honeywell:'DT8016F4',DSC:'LC-171',Optex:'VXI-RDAM'},
  plan:{w:18,h:16},sym:'◎DT',is:'EN 50131-2-4 / IEC 60669-2-1',
  specs:{detection:'PIR + 10.525 GHz Microwave',range:'12m @2.2m',angle:'110°×80°',
    logic:'AND (both trigger)',falseAlarm:'Very Low',petImmune:'25kg',antiMask:'Yes'},
  desc:'Dual-tech PIR+Microwave AND logic. Near-zero false alarms. For HVAC drafts/sunlight areas'},

'SEN_DT_CEIL':{name:'Dual-Tech PIR+MW — Ceiling 360°',cat:'Sensor',rating:'230V AC',watts:1.0,voltage:230,pins:'L-N-LT-HVAC',modules:0,
  plate:'Ø68mm cutout',sys:'SEN',ctrl:'2×Relay (Light+HVAC)',mount:'ceiling',height_mm:3000,_isSensor:true,_sensorType:'dt_ceil',
  coverage_m:50,angle_deg:360,
  conn:{voltage:230,poles:2,pf:1.0,loadClass:'Sensor',sysType:'switched',
    relay:{contacts:2,rating:'10A light + 5A HVAC',type:'2×NO'},
    wiring:{cable:'4C×1.5mm² FR PVC',conduit:'20mm PVC',backbox:'Ø68mm cutout'},
    terminal:'L, N, Light-out, HVAC-out'},
  brands:{Steinel:'IS 3360 MX',Schneider:'Multi-sense DT',Wattstopper:'DT-355',Signify:'OccuSwitch DT'},
  plan:{w:18,h:18},sym:'⊙DT',is:'IEC 60669-2-1 / ASHRAE 90.1',
  specs:{detection:'PIR + Microwave',range:'Ø8m(PIR) / Ø10m(MW)',angle:'360°',logic:'AND/OR config',
    hvac:'Separate relay',dimmable:'0-10V/DALI optional'},
  desc:'Ceiling dual-tech with 2 relays. AND mode for conference/server rooms'},

'SEN_DT_CEIL_DALI':{name:'Dual-Tech DALI-2 — Ceiling 360°',cat:'Sensor',rating:'DALI Bus',watts:0.3,voltage:0,pins:'DA+,DA-',modules:0,
  plate:'Ø68mm cutout',sys:'SEN',ctrl:'DALI-2 Bus',mount:'ceiling',height_mm:2700,_isSensor:true,_sensorType:'dt_ceil_dali',
  coverage_m:50,angle_deg:360,
  conn:{voltage:0,poles:2,pf:1.0,loadClass:'Sensor',sysType:'DALI-2',
    dali:{type:'Input Device Type 3/7',address:'1-64',instance:'Multi-instance'},
    wiring:{cable:'5C×1.5mm² (L,N,DA+,DA-,E) or 2C DALI',conduit:'20mm PVC',backbox:'Ø68mm'},
    terminal:'DA+, DA- (bus powered)'},
  brands:{Steinel:'HPD2 DALI',Signify:'OccuSwitch DALI-2',Zumtobel:'PICOS-S',Tridonic:'basicDIM'},
  plan:{w:18,h:18},sym:'⊙D2',is:'IEC 62386 (DALI-2) / EN 15232',
  specs:{detection:'PIR + MW',range:'Ø8m motion / Ø6m presence',angle:'360°',dali:'DALI-2 IEC 62386',
    lux:'0-2000 Lux daylight',protocol:'Type 303 + 304'},
  desc:'DALI-2 native dual-tech — no relay, direct bus communication. EN 15232 Class A'},

// ─── MICROWAVE SENSORS ───────────────────────────────────────────────
'SEN_MW_CEIL':{name:'Microwave Sensor — Ceiling 360°',cat:'Sensor',rating:'230V AC',watts:0.8,voltage:230,pins:'L-Sw-N',modules:0,
  plate:'Ø68mm cutout',sys:'SEN',ctrl:'Relay 10A NO',mount:'ceiling',height_mm:3000,_isSensor:true,_sensorType:'mw_ceil',
  coverage_m:60,angle_deg:360,
  conn:{voltage:230,poles:2,pf:1.0,loadClass:'Sensor',sysType:'switched',
    relay:{contacts:1,rating:'10A 230V AC',type:'NO'},
    wiring:{cable:'3C×1.5mm² FR PVC',conduit:'20mm PVC',backbox:'Ø68mm cutout'},
    terminal:'L, N, L-out'},
  brands:{Steinel:'HBS 360',Schneider:'Microwave 360','B.E.G':'PD4N-1C-MS'},
  plan:{w:16,h:16},sym:'⊙MW',is:'IEC 60669-2-1 / EN 62479',
  specs:{detection:'Microwave 5.8 GHz',range:'Ø9m @3m (adjustable)',angle:'360°',
    penetration:'Through glass, thin walls',delay:'3s-30min',lux:'3-2000 Lux',ip:'IP20'},
  desc:'5.8 GHz microwave ceiling sensor. Detects through glass/thin walls. Careful placement needed'},

'SEN_MW_WALL':{name:'Microwave Sensor — Wall Flush',cat:'Sensor',rating:'230V AC',watts:0.5,voltage:230,pins:'L-Sw-N',modules:0,
  plate:'Flush wall',sys:'SEN',ctrl:'Relay 6A NO',mount:'flush',height_mm:1200,_isSensor:true,_sensorType:'mw_wall',
  coverage_m:20,angle_deg:180,
  conn:{voltage:230,poles:2,pf:1.0,loadClass:'Sensor',sysType:'switched',
    relay:{contacts:1,rating:'6A 230V AC',type:'NO'},
    wiring:{cable:'2C×1.5mm² FR PVC',conduit:'20mm PVC',backbox:'68mm flush'},
    terminal:'L-in, L-out, N'},
  brands:{Schneider:'Argus MW','B.E.G':'MW Master Flat',Steinel:'HBS 200'},
  plan:{w:14,h:12},sym:'◎MW',is:'IEC 60669-2-1 / EN 62479',
  specs:{detection:'Microwave 5.8 GHz',range:'5-8m adjustable',angle:'180°H',delay:'3s-20min',
    concealed:'Can hide behind thin panels'},
  desc:'Flush wall microwave sensor. Can be concealed behind thin panels as MW penetrates non-metallic materials'},

// ─── DAYLIGHT + MOTION COMBO ─────────────────────────────────────────
'SEN_DL_CEIL':{name:'Daylight + Occupancy Combo',cat:'Sensor',rating:'230V AC',watts:0.8,voltage:230,pins:'L-N-Sw-0-10V',modules:0,
  plate:'Ø68mm cutout',sys:'SEN',ctrl:'Relay + 0-10V dim',mount:'ceiling',height_mm:2700,_isSensor:true,_sensorType:'dl_ceil',
  coverage_m:40,angle_deg:360,
  conn:{voltage:230,poles:3,pf:1.0,loadClass:'Sensor',sysType:'daylight+occupancy',
    relay:{contacts:1,rating:'10A 230V AC',type:'NO'},
    analog:{output:'0-10V dimming',type:'Constant light control'},
    wiring:{cable:'4C×1.5mm² (L,N,Sw,0-10V)',conduit:'20mm PVC',backbox:'Ø68mm cutout'},
    terminal:'L, N, L-out, 0-10V+, 0-10V-'},
  brands:{Steinel:'True Presence',Schneider:'SpaceLogic Multi',Signify:'OccuSwitch-D',Tridonic:'smartSWITCH'},
  plan:{w:16,h:16},sym:'⊙☀',is:'IEC 60669-2-1 / EN 15193 / ECBC 2017',
  specs:{detection:'PIR + Lux sensor',range:'Ø7m',angle:'360°',lux:'1-2000 Lux metering',
    dimming:'0-10V or DALI',savings:'30-70% lighting energy',code:'ECBC 2017 §7.2.2 mandatory'},
  desc:'Daylight harvesting + occupancy combo with 0-10V dimming. ECBC 2017 mandatory for offices >30m²'},

// ─── TRUE PRESENCE DETECTOR ──────────────────────────────────────────
'SEN_PRES_CEIL':{name:'True Presence Detector — Ceiling',cat:'Sensor',rating:'230V AC / KNX',watts:0.5,voltage:230,pins:'L-N-LT-HVAC',modules:0,
  plate:'Ø68mm cutout',sys:'SEN',ctrl:'2×Relay + KNX/DALI optional',mount:'ceiling',height_mm:2700,_isSensor:true,_sensorType:'pres_ceil',
  coverage_m:40,angle_deg:360,
  conn:{voltage:230,poles:3,pf:1.0,loadClass:'Sensor',sysType:'presence+absence',
    relay:{contacts:2,rating:'10A light + 5A HVAC',type:'2×NO'},
    bus:{type:'KNX/DALI-2 optional'},
    wiring:{cable:'4C×1.5mm² (or KNX bus)',conduit:'20mm PVC',backbox:'Ø68mm cutout'},
    terminal:'L, N, Light-out, HVAC-out (or KNX/DALI)'},
  brands:{Steinel:'True Presence',Theben:'PlanoCentro','B.E.G':'PD4 Presence',Zumtobel:'PICOS'},
  plan:{w:16,h:16},sym:'⊙Pr',is:'IEC 60669-2-1 / EN 15232 Class A',
  specs:{detection:'High-res PIR multi-lens',range:'Ø7m presence (seated typing)',motion:'Ø12m walking',
    angle:'360°',zones:'150+ zones',sensitivity:'Detects minor hand movements',hvac:'HVAC relay'},
  desc:'True presence — ultra-high sensitivity with 150+ zones. Detects seated persons typing. EN 15232 Class A'},

// ─── SECURITY / ALARM PIR ────────────────────────────────────────────
'SEN_PIR_SEC_WALL':{name:'Security PIR — Wall (Alarm)',cat:'Sensor',rating:'12V DC',watts:0.15,voltage:12,pins:'6-wire alarm',modules:0,
  plate:'Surface',sys:'SEN',ctrl:'NC alarm + tamper',mount:'wall',height_mm:2100,_isSensor:true,_sensorType:'pir_sec_wall',
  coverage_m:15,angle_deg:85,
  conn:{voltage:12,poles:2,pf:1.0,loadClass:'Sensor',sysType:'alarm',
    relay:{contacts:2,rating:'NC alarm + NC tamper',type:'NC'},
    wiring:{cable:'6C×0.5mm² screened alarm cable',conduit:'20mm PVC concealed',backbox:'Surface'},
    terminal:'+12V, GND, ALARM NC/COM, TAMPER NC/COM'},
  brands:{Bosch:'ISC-BPR2-W12',Honeywell:'IS312',DSC:'LC-100-PI',Texecom:'Premier Elite QD-W'},
  plan:{w:16,h:14},sym:'◎S',is:'EN 50131-2-2 Grade 2 / IS 15908',
  specs:{detection:'Dual-element PIR',range:'12m @2.1m',angle:'85.5°×11 curtains',
    grade:'EN 50131 Grade 2',tamper:'Front+rear',antiMask:'Yes',eol:'2.2kΩ EOL'},
  desc:'Grade 2 security PIR with tamper, anti-mask, EOL supervision. NC relay for alarm panel'},

'SEN_PIR_SEC_CURTAIN':{name:'Security Curtain PIR — Door/Window',cat:'Sensor',rating:'12V DC',watts:0.012,voltage:12,pins:'4-wire alarm',modules:0,
  plate:'Surface/recess',sys:'SEN',ctrl:'NC alarm + tamper',mount:'wall',height_mm:2200,_isSensor:true,_sensorType:'pir_sec_curtain',
  coverage_m:2,angle_deg:10,
  conn:{voltage:12,poles:2,pf:1.0,loadClass:'Sensor',sysType:'alarm',
    relay:{contacts:2,rating:'NC alarm + NC tamper',type:'NC'},
    wiring:{cable:'4C×0.5mm² screened alarm cable',conduit:'Concealed',backbox:'Surface/recess'},
    terminal:'+12V, GND, ALARM NC/COM, TAMPER NC/COM'},
  brands:{Optex:'FTN-AM',Bosch:'ISC-CDB1',DSC:'LC-151',Texecom:'Premier Curtain'},
  plan:{w:14,h:12},sym:'◎‖',is:'EN 50131-2-2 / IS 15908',
  specs:{detection:'PIR curtain pattern',range:'2m × 12m',angle:'10°×110° narrow curtain',
    application:'Door/window protection'},
  desc:'Narrow curtain PIR for door/window perimeter. Invisible beam barrier across openings'},

'SEN_PIR_SEC_OUTDOOR':{name:'Outdoor Security PIR — IP65',cat:'Sensor',rating:'12V DC',watts:0.20,voltage:12,pins:'6-wire alarm',modules:0,
  plate:'Surface IP65',sys:'SEN',ctrl:'NC alarm + tamper',mount:'wall',height_mm:2500,_isSensor:true,_sensorType:'pir_sec_outdoor',
  coverage_m:24,angle_deg:90,ip:'IP65',
  conn:{voltage:12,poles:2,pf:1.0,loadClass:'Sensor',sysType:'alarm',
    relay:{contacts:2,rating:'NC alarm + NC tamper',type:'NC'},
    wiring:{cable:'6C×0.5mm² screened + armoured',conduit:'20mm GI',gland:'M20 IP68'},
    terminal:'+12V, GND, ALARM NC/COM, TAMPER NC/COM'},
  brands:{Optex:'VXI-RDAM',Bosch:'ISC-BDL2-WP12G',Texecom:'Premier External TD-W',DSC:'LC-171'},
  plan:{w:18,h:16},sym:'◎So',is:'EN 50131-2-4 Grade 3 / IS 15908',
  specs:{detection:'Dual PIR+MW',range:'12m @2.5m',angle:'90°×90°',ip:'IP65',
    grade:'Grade 3',dualTech:'PIR+MW AND',antiMask:'Active IR',petImmune:'25kg'},
  desc:'Outdoor dual-tech Grade 3 security PIR with IP65, anti-mask, pet immunity. For perimeter/boundary'},

// ─── BEAM SENSORS ────────────────────────────────────────────────────
'SEN_BEAM_2':{name:'Active IR Beam 2-Beam — 100m',cat:'Sensor',rating:'12V DC',watts:1.0,voltage:12,pins:'4-wire per end',modules:0,
  plate:'Pole/wall mount',sys:'SEN',ctrl:'NC alarm + tamper',mount:'wall',height_mm:600,_isSensor:true,_sensorType:'beam',
  coverage_m:0,angle_deg:0,
  conn:{voltage:12,poles:2,pf:1.0,loadClass:'Sensor',sysType:'alarm',
    relay:{contacts:2,rating:'NC alarm + NC tamper',type:'NC'},
    wiring:{cable:'4C×0.75mm² screened each end (TX + RX)',conduit:'20mm GI outdoor',gland:'M20 IP68'},
    terminal:'TX: +12V,GND | RX: +12V,GND,ALARM,TAMPER'},
  brands:{Optex:'AX-100TFR',Takex:'PB-100TK',Bosch:'DS433i'},
  plan:{w:24,h:12},sym:'⟶⟵',is:'EN 50131-2-5 / IS 15908',
  specs:{detection:'Active IR beam (TX→RX)',range:'100m indoor / 60m outdoor',beams:'2 (stacked anti-crawl)',
    alignment:'Auto focus',ip:'IP65',heater:'Optional'},
  desc:'Active IR beam perimeter — TX→RX. Dual-beam anti-crawl. For boundary walls/rooftops'},

'SEN_BEAM_4':{name:'Quad Beam 4-Beam — 200m',cat:'Sensor',rating:'12V DC',watts:1.5,voltage:12,pins:'4-wire per end',modules:0,
  plate:'Pole/wall mount',sys:'SEN',ctrl:'NC alarm + tamper',mount:'wall',height_mm:800,_isSensor:true,_sensorType:'beam',
  coverage_m:0,angle_deg:0,
  conn:{voltage:12,poles:2,pf:1.0,loadClass:'Sensor',sysType:'alarm',
    relay:{contacts:2,rating:'NC alarm + NC tamper',type:'NC'},
    wiring:{cable:'4C×0.75mm² screened + armoured',conduit:'25mm GI',gland:'M25 IP68'},
    terminal:'TX: +12V,GND | RX: +12V,GND,ALARM,TAMPER'},
  brands:{Optex:'AX-200TFR',Takex:'PB-200TK'},
  plan:{w:28,h:14},sym:'⟶⟶⟵⟵',is:'EN 50131-2-5 Grade 3',
  specs:{detection:'4-beam stacked IR',range:'200m outdoor (300m indoor)',beams:'4 anti-crawl+jump',
    grade:'Grade 3/4',selectivity:'2-of-4 / 4-of-4',ip:'IP65',heater:'Built-in'},
  desc:'Quad-beam 200m perimeter — 4 vertically stacked beams. Grade 3/4 high-risk perimeter'},

// ─── BMS INTEGRATION SENSORS ─────────────────────────────────────────
'SEN_OCC_BMS':{name:'BMS Multi-Sensor (BACnet)',cat:'Sensor',rating:'24V DC',watts:0.5,voltage:24,pins:'RS-485 + power',modules:0,
  plate:'Wall mount',sys:'SEN',ctrl:'BACnet/Modbus',mount:'wall',height_mm:1500,_isSensor:true,_sensorType:'bms_wall',
  coverage_m:40,angle_deg:360,
  conn:{voltage:24,poles:2,pf:1.0,loadClass:'Sensor',sysType:'BMS',
    bus:{type:'BACnet MS/TP or Modbus RTU',address:'Configurable',baud:'9600-115200'},
    wiring:{cable:'1P×0.5mm² shielded twisted pair (RS-485)',conduit:'20mm PVC',power:'24V from DDC'},
    terminal:'+24V, GND, RS-485 A+, RS-485 B-, Shield'},
  brands:{Schneider:'SpaceLogic CO₂+Occ',Honeywell:'C7660A',Siemens:'QPA2062D',Johnson:'NS-BPH'},
  plan:{w:16,h:14},sym:'◎BMS',is:'BACnet / ASHRAE 62.1 / ECBC 2017',
  specs:{detection:'PIR + CO₂ + Temp + RH',co2:'0-2000 ppm NDIR',temp:'±0.5°C',rh:'±3%',
    protocol:'BACnet/Modbus',points:'4 BACnet objects'},
  desc:'BMS multi-sensor: Occ+CO₂+Temp+RH over BACnet. Demand-controlled ventilation per ASHRAE 62.1'},

'SEN_KNXDALI':{name:'KNX/DALI Presence Detector',cat:'Sensor',rating:'KNX Bus',watts:0.2,voltage:0,pins:'KNX bus',modules:0,
  plate:'Ø68mm cutout',sys:'SEN',ctrl:'KNX TP + DALI',mount:'ceiling',height_mm:2700,_isSensor:true,_sensorType:'knx_ceil',
  coverage_m:40,angle_deg:360,
  conn:{voltage:0,poles:2,pf:1.0,loadClass:'Sensor',sysType:'KNX',
    bus:{type:'KNX TP',address:'Individual + Group',ets:'ETS programmable'},
    wiring:{cable:'KNX bus cable J-Y(St)Y 2×2×0.8mm²',conduit:'20mm PVC',backbox:'Ø68mm cutout'},
    terminal:'KNX+, KNX- (bus powered)'},
  brands:{Theben:'PlanoCentro KNX','B.E.G':'PD4-KNX',Steinel:'True Presence KNX',Zumtobel:'PICOS KNX'},
  plan:{w:16,h:16},sym:'⊙KNX',is:'KNX EN 50090 / DALI IEC 62386 / EN 15232',
  specs:{detection:'High-sensitivity PIR presence',range:'Ø7m presence / Ø12m motion',angle:'360°',
    bus:'KNX + DALI gateway',lux:'0-2000 Lux',ets:'Full ETS config',scenes:'Up to 8',channels:'2 ch + HVAC + CLC'},
  desc:'KNX bus-powered presence detector. ETS configurable for advanced scenes + HVAC + constant light. EN 15232 Class A'},

// ═══ CATEGORY: IT EQUIPMENT — Laptop, Desktop, Mobile, Monitor ═══
'IT_LAPTOP':{name:'Laptop Charging Socket',cat:'IT Equipment',rating:'5A',watts:90,voltage:230,pins:'3-pin',modules:2,
plate:'2M',combos:['5A_SW'],sys:'UPS',ctrl:'5A Switch',equip:'Laptop',defaultLoad:90,_diversity:0.7,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'IT',sysType:'balanced',apparent:95},
brands:{Legrand:'Myrius',Schneider:'Unica'},plan:{w:16,h:16},sym:'\u2328',is:'IS 1293',
desc:'Laptop charging point (65-90W typical, diversity 0.7)'},
'IT_DESKTOP':{name:'Desktop Computer Socket',cat:'IT Equipment',rating:'5A',watts:400,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['5A_SW'],sys:'UPS',ctrl:'5A Switch',equip:'Desktop PC',defaultLoad:400,_diversity:0.8,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'IT',sysType:'balanced',apparent:471},
brands:{Legrand:'Myrius',Schneider:'Unica'},plan:{w:18,h:16},sym:'\uD83D\uDDA5',is:'IS 1293',
desc:'Desktop computer point (300-400W typical, diversity 0.8)'},
'IT_MONITOR':{name:'Monitor Socket',cat:'IT Equipment',rating:'5A',watts:50,voltage:230,pins:'3-pin',modules:1,
plate:'2M',combos:['5A_SW'],sys:'UPS',ctrl:'5A Switch',equip:'Monitor',defaultLoad:50,_diversity:0.8,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'IT',sysType:'balanced',apparent:56},
brands:{Legrand:'Myrius',Schneider:'Unica'},plan:{w:14,h:14},sym:'MN',is:'IS 1293',
desc:'LED monitor (30-60W typical, diversity 0.8)'},
'IT_MOBILE':{name:'Mobile Charging Socket',cat:'IT Equipment',rating:'5A',watts:25,voltage:230,pins:'3-pin',modules:1,
plate:'1M',combos:[],sys:'RAW',ctrl:'None',equip:'Mobile Phone',defaultLoad:25,_diversity:0.5,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'IT',sysType:'balanced',apparent:26},
brands:{Legrand:'Arteor USB-C',Schneider:'Unica USB'},plan:{w:12,h:12},sym:'MB',is:'IEC 62680',
desc:'Mobile charging point (15-25W typical, diversity 0.5)'},

// ═══ CATEGORY: CLEANING EQUIPMENT ═══
'CLN_VACUUM':{name:'Vacuum Cleaner Socket',cat:'Cleaning',rating:'15A',watts:1200,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['15A_SW'],sys:'UTL',ctrl:'15A Switch',equip:'Vacuum Cleaner',defaultLoad:1200,_diversity:0.3,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Utility',sysType:'balanced',apparent:1412},
brands:{Legrand:'Myrius IP44',Schneider:'Mureva'},plan:{w:20,h:18},sym:'VC',is:'IS 1293',
desc:'Vacuum cleaner (1000-1400W, diversity 0.3)'},
'CLN_SCRUB':{name:'Floor Scrubber Socket',cat:'Cleaning',rating:'16A',watts:1800,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['16A_SW'],sys:'UTL',ctrl:'16A Switch',equip:'Floor Scrubber',defaultLoad:1800,_diversity:0.3,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Utility',sysType:'balanced',apparent:2118},
brands:{Legrand:'P17 IP44'},plan:{w:22,h:18},sym:'FS',is:'IS 1293',
desc:'Floor scrubber/polisher (1500-1800W, diversity 0.3)'},
'CLN_PRESS':{name:'Pressure Washer Socket',cat:'Cleaning',rating:'15A',watts:1500,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['15A_SW'],sys:'UTL',ctrl:'15A Switch',equip:'Pressure Washer',defaultLoad:1500,_diversity:0.2,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Utility',sysType:'balanced',apparent:1765},
brands:{Legrand:'P17 IP44'},plan:{w:22,h:18},sym:'PW',is:'IS 1293',
desc:'Pressure washer (1200-1500W, diversity 0.2)'},

// ═══ CATEGORY: UTILITIES — Water Dispenser, Coffee, Vending, Microwave ═══
'UTL_WDISP':{name:'Water Dispenser Socket',cat:'Utilities',rating:'15A',watts:500,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['15A_SW'],sys:'UTL',ctrl:'15A Switch',equip:'Water Dispenser',defaultLoad:500,_diversity:0.6,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Utility',sysType:'balanced',apparent:588},
brands:{Legrand:'Myrius'},plan:{w:20,h:18},sym:'WD',is:'IS 1293',
desc:'Hot/cold water dispenser (400-600W, diversity 0.6)'},
'UTL_COFFEE':{name:'Coffee Machine Socket',cat:'Utilities',rating:'15A',watts:1200,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['16A_SW'],sys:'UTL',ctrl:'16A Switch',equip:'Coffee Machine',defaultLoad:1200,_diversity:0.6,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Utility',sysType:'balanced',apparent:1412},
brands:{Legrand:'Arteor'},plan:{w:22,h:18},sym:'CF',is:'IS 1293',
desc:'Coffee machine (800-1500W, diversity 0.6)'},
'UTL_VEND':{name:'Vending Machine Socket',cat:'Utilities',rating:'15A',watts:400,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['15A_SW'],sys:'UTL',ctrl:'15A Switch',equip:'Vending Machine',defaultLoad:400,_diversity:0.7,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Utility',sysType:'balanced',apparent:471},
brands:{Legrand:'Myrius'},plan:{w:20,h:18},sym:'VN',is:'IS 1293',
desc:'Snack/beverage vending machine (300-500W, diversity 0.7)'},
'UTL_MICROWAVE':{name:'Microwave Socket',cat:'Utilities',rating:'15A',watts:1200,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['16A_SW'],sys:'UTL',ctrl:'16A Switch',equip:'Microwave',defaultLoad:1200,_diversity:0.5,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Utility',sysType:'balanced',apparent:1412},
brands:{Legrand:'Myrius'},plan:{w:22,h:18},sym:'MW',is:'IS 1293',
desc:'Microwave oven (800-1200W, diversity 0.5)'},

// ═══ CATEGORY: OFFICE EQUIPMENT — Printer, Copier, Shredder, Projector, Scanner, TV ═══
'EQ_PRINTER':{name:'Printer Socket',cat:'Office Equipment',rating:'5A',watts:500,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['5A_SW'],sys:'UPS',ctrl:'5A Switch',equip:'Printer',defaultLoad:500,_diversity:0.5,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'IT',sysType:'balanced',apparent:588},
brands:{Legrand:'Myrius'},plan:{w:18,h:16},sym:'PR',is:'IS 1293',
desc:'Laser/inkjet printer (300-600W, diversity 0.5)'},
'EQ_COPIER':{name:'Copier/MFP Socket',cat:'Office Equipment',rating:'15A',watts:1500,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['16A_SW'],sys:'RAW',ctrl:'16A Switch',equip:'Copier/MFP',defaultLoad:1500,_diversity:0.5,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'IT',sysType:'balanced',apparent:1765},
brands:{Legrand:'Arteor'},plan:{w:22,h:18},sym:'CP',is:'IS 1293',
desc:'Multifunction copier (1000-1800W, diversity 0.5)'},
'EQ_SHRED':{name:'Shredder Socket',cat:'Office Equipment',rating:'5A',watts:400,voltage:230,pins:'3-pin',modules:2,
plate:'4M',combos:['5A_SW'],sys:'RAW',ctrl:'5A Switch',equip:'Shredder',defaultLoad:400,_diversity:0.3,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Office',sysType:'balanced',apparent:471},
brands:{Legrand:'Myrius'},plan:{w:18,h:16},sym:'SH',is:'IS 1293',
desc:'Paper shredder (300-500W, diversity 0.3)'},
'EQ_PROJ':{name:'Projector Socket',cat:'Office Equipment',rating:'5A',watts:350,voltage:230,pins:'3-pin',modules:2,
plate:'2M',combos:['5A_SW'],sys:'UPS',ctrl:'5A Switch',equip:'Projector',defaultLoad:350,_diversity:0.4,mount:'ceiling',height_mm:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'AV',sysType:'balanced',apparent:389},
brands:{Legrand:'Myrius'},plan:{w:16,h:16},sym:'PJ',is:'IS 1293',
desc:'LCD/DLP projector (250-400W, diversity 0.4)'},
'EQ_SCANNER':{name:'Scanner Socket',cat:'Office Equipment',rating:'5A',watts:50,voltage:230,pins:'3-pin',modules:1,
plate:'2M',combos:['5A_SW'],sys:'UPS',ctrl:'5A Switch',equip:'Scanner',defaultLoad:50,_diversity:0.3,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'IT',sysType:'balanced',apparent:56},
brands:{Legrand:'Myrius'},plan:{w:14,h:14},sym:'SC',is:'IS 1293',
desc:'Flatbed scanner (30-60W, diversity 0.3)'},
'EQ_TV':{name:'TV/Display Socket',cat:'Office Equipment',rating:'5A',watts:150,voltage:230,pins:'3-pin',modules:2,
plate:'2M',combos:['5A_SW'],sys:'RAW',ctrl:'5A Switch',equip:'TV/Display',defaultLoad:150,_diversity:0.8,mount:'wall',height_mm:1200,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'AV',sysType:'balanced',apparent:167},
brands:{Legrand:'Myrius'},plan:{w:16,h:16},sym:'TV',is:'IS 1293',
desc:'LED TV/Display (80-200W, diversity 0.8)'}
};

// ─── SWITCH DATABASE ───
var SWITCH_DB={
'5A_SW':{name:'5A Switch',rating:'5A',modules:1,brands:{Legrand:'Myrius 6731',Schneider:'Unica',Havells:'Coral',Anchor:'Roma'}},
'6A_SW':{name:'6A Switch',rating:'6A',modules:1,brands:{Legrand:'Allzy',Schneider:'ZENcelo',Havells:'REO'}},
'10A_SW':{name:'10A Switch',rating:'10A',modules:1,brands:{Legrand:'Myrius 10A',Schneider:'Unica',Havells:'Coral'}},
'15A_SW':{name:'15A Switch',rating:'15A',modules:1,brands:{Legrand:'Myrius 2M',Schneider:'Unica',Havells:'Coral',Anchor:'Roma'}},
'16A_SW':{name:'16A Switch',rating:'16A',modules:1,brands:{Legrand:'Arteor',Schneider:'AvatarOn',Havells:'Coral'}},
'20A_SW':{name:'20A Switch DP',rating:'20A',modules:2,brands:{Legrand:'Arteor DP',Schneider:'Vivace'}},
'25A_SW':{name:'25A Switch DP',rating:'25A',modules:2,brands:{Legrand:'Arteor DP',Schneider:'Vivace'}},
'2WAY':{name:'2-Way Switch',rating:'6A',modules:1,brands:{Legrand:'Myrius',Schneider:'Unica',Havells:'Coral'}},
'INTER':{name:'Intermediate Switch',rating:'6A',modules:1,brands:{Legrand:'Myrius',Schneider:'Unica'}},
'DIMMER':{name:'Dimmer Switch',rating:'5A/400W',modules:2,brands:{Legrand:'Arteor',Schneider:'AvatarOn',Havells:'Pearlz'}},
'FAN_REG':{name:'Fan Regulator',rating:'5A/100W',modules:2,brands:{Legrand:'Myrius',Schneider:'Unica',Havells:'Coral'}},
'BELL_SW':{name:'Bell Push Switch',rating:'6A',modules:1,brands:{Legrand:'Myrius',Schneider:'Unica'}},
'DP_ISO_20':{name:'20A DP Isolator',rating:'20A',modules:2,brands:{Legrand:'Arteor DP',Schneider:'Vivace'}},
'DP_ISO_32':{name:'32A DP Isolator',rating:'32A',modules:3,brands:{Legrand:'Arteor',Schneider:'APC'}}
};
// ─── MCB / BREAKER DATABASE ───
var MCB_DB={
// SPN (Single Pole + Neutral)
'SPN_6':{name:'SPN MCB 6A',type:'SPN',poles:1,rating:6,curve:'C',brand:{Schneider:'Acti9 iC60N',Legrand:'DX³',Havells:'?"'}},
'SPN_10':{name:'SPN MCB 10A',type:'SPN',poles:1,rating:10,curve:'C',brand:{Schneider:'Acti9',Legrand:'DX³',Havells:'?"'}},
'SPN_16':{name:'SPN MCB 16A',type:'SPN',poles:1,rating:16,curve:'C',brand:{Schneider:'Acti9',Legrand:'DX³',Havells:'?"'}},
'SPN_20':{name:'SPN MCB 20A',type:'SPN',poles:1,rating:20,curve:'C',brand:{Schneider:'Acti9',Legrand:'DX³',Havells:'?"'}},
'SPN_25':{name:'SPN MCB 25A',type:'SPN',poles:1,rating:25,curve:'C',brand:{}},
'SPN_32':{name:'SPN MCB 32A',type:'SPN',poles:1,rating:32,curve:'C',brand:{}},
// DP (Double Pole)
'DP_16':{name:'DP MCB 16A',type:'DP',poles:2,rating:16,curve:'C',brand:{Schneider:'Acti9',Legrand:'DX³'}},
'DP_20':{name:'DP MCB 20A',type:'DP',poles:2,rating:20,curve:'C',brand:{}},
'DP_25':{name:'DP MCB 25A',type:'DP',poles:2,rating:25,curve:'C',brand:{}},
'DP_32':{name:'DP MCB 32A',type:'DP',poles:2,rating:32,curve:'C',brand:{}},
'DP_40':{name:'DP MCB 40A',type:'DP',poles:2,rating:40,curve:'C',brand:{}},
'DP_63':{name:'DP MCB 63A',type:'DP',poles:2,rating:63,curve:'C',brand:{}},
// TPN (Triple Pole + Neutral)
'TPN_16':{name:'TPN MCB 16A',type:'TPN',poles:3,rating:16,curve:'C',brand:{}},
'TPN_20':{name:'TPN MCB 20A',type:'TPN',poles:3,rating:20,curve:'C',brand:{}},
'TPN_25':{name:'TPN MCB 25A',type:'TPN',poles:3,rating:25,curve:'C',brand:{}},
'TPN_32':{name:'TPN MCB 32A',type:'TPN',poles:3,rating:32,curve:'C',brand:{}},
'TPN_63':{name:'TPN MCB 63A',type:'TPN',poles:3,rating:63,curve:'C',brand:{}},
'TPN_100':{name:'TPN MCCB 100A',type:'TPN',poles:3,rating:100,curve:'C',brand:{Schneider:'EZC100',Legrand:'DPX³'}},
// RCCB
'RCCB_25':{name:'RCCB 25A 30mA',type:'RCCB',poles:2,rating:25,sensi:30,brand:{Schneider:'Acti9 iID',Legrand:'DX³ ID'}},
'RCCB_40':{name:'RCCB 40A 30mA',type:'RCCB',poles:2,rating:40,sensi:30,brand:{}},
'RCCB_63':{name:'RCCB 63A 30mA',type:'RCCB',poles:2,rating:63,sensi:30,brand:{}},
'RCCB4P_40':{name:'RCCB 4P 40A 30mA',type:'RCCB',poles:4,rating:40,sensi:30,brand:{}},
'RCCB4P_63':{name:'RCCB 4P 63A 30mA',type:'RCCB',poles:4,rating:63,sensi:30,brand:{}},
// Isolator
'ISO_40':{name:'Isolator 40A DP',type:'ISO',poles:2,rating:40,brand:{}},
'ISO_63':{name:'Isolator 63A TP',type:'ISO',poles:3,rating:63,brand:{}},
'ISO_100':{name:'Isolator 100A TP',type:'ISO',poles:3,rating:100,brand:{}},
// ═══ WALL SOCKETS — Indian Standard (IS 1293 / IS 694) ═══
// mount:'flush'=concealed, 'surface'=surface mount, 'IP55'=weatherproof
'WALL_1G_5A':{name:'1-Gang 5A Socket',cat:'Wall Socket',rating:'5A',watts:1150,voltage:230,pins:'3-pin',modules:3,
mount:'flush',height_mm:300,plan:{w:8,h:8},sym:'⊡',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:1353},
brand:{Legrand:'Myrius 5A',Schneider:'Unica Pure',Anchor:'Roma Plus',Havells:'Pearlz'}},
'WALL_2G_5A':{name:'2-Gang 5A Socket',cat:'Wall Socket',rating:'5A×2',watts:2300,voltage:230,pins:'3-pin×2',modules:6,
mount:'flush',height_mm:300,plan:{w:12,h:8},sym:'⊡⊡',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:2706},
brand:{Legrand:'Myrius 5A Twin',Schneider:'Unica',Anchor:'Roma'}},
'WALL_1G_15A':{name:'1-Gang 15A Socket',cat:'Wall Socket',rating:'15A',watts:3450,voltage:230,pins:'3-pin',modules:3,
mount:'flush',height_mm:300,plan:{w:8,h:8},sym:'⊙',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:4059},
brand:{Legrand:'Myrius 15A',Schneider:'Unica',Anchor:'Roma 15A'}},
'WALL_1G_16A':{name:'1-Gang 16A Socket',cat:'Wall Socket',rating:'16A',watts:3680,voltage:230,pins:'3-pin',modules:3,
mount:'flush',height_mm:300,plan:{w:8,h:8},sym:'⊙',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:4329},
brand:{Legrand:'Myrius 16A',Schneider:'Unica 16A'}},
'WALL_COMBO_5A15A':{name:'Combo 5A+15A Socket',cat:'Wall Socket',rating:'5A+15A',watts:4600,voltage:230,pins:'3-pin×2',modules:6,
mount:'flush',height_mm:300,plan:{w:12,h:8},sym:'⊡⊙',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:5412},
brand:{Legrand:'Myrius Combo',Schneider:'Unica Combo'}},
'WALL_2SW_5A':{name:'2-Switch+5A Plate',cat:'Wall Socket',rating:'5A',watts:1150,voltage:230,pins:'3-pin+2SW',modules:6,
mount:'flush',height_mm:1200,plan:{w:12,h:8},sym:'◻⊡',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:1353},
brand:{Legrand:'Myrius 2SW+5A',Anchor:'Roma 2SW+Socket'}},
'WALL_4SW_5A':{name:'4-Switch+5A Plate',cat:'Wall Socket',rating:'5A',watts:1150,voltage:230,pins:'3-pin+4SW',modules:8,
mount:'flush',height_mm:1200,plan:{w:14,h:8},sym:'◻◻⊡',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:1353},
brand:{Legrand:'Myrius 4SW+5A',Anchor:'Roma'}},
'WALL_BH_6M':{name:'Bed Head 6M (2SW+FanR+5A)',cat:'Wall Socket',rating:'5A',watts:1150,voltage:230,pins:'3-pin+2SW+FR',modules:6,
mount:'flush',height_mm:1200,plan:{w:12,h:8},sym:'◻⊡⊘',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:1353},
brand:{Legrand:'Myrius BedHead 6M'}},
'WALL_USB_COMBO':{name:'Socket+USB-A+USB-C',cat:'Wall Socket',rating:'5A+USB',watts:1180,voltage:230,pins:'3-pin+USB-A+USB-C',modules:6,
mount:'flush',height_mm:300,plan:{w:12,h:8},sym:'⊡⚡',
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Socket',sysType:'balanced',apparent:1311},
brand:{Legrand:'Myrius USB Combo',Schneider:'Unica USB'}},
'WALL_SHAVER':{name:'Shaver Socket (240V)',cat:'Wall Socket',rating:'200mA',watts:50,voltage:240,pins:'2-pin',modules:2,
mount:'flush',height_mm:1200,plan:{w:6,h:8},sym:'⊡',
conn:{voltage:240,poles:1,pf:1.0,loadClass:'Socket',sysType:'balanced',apparent:50},
brand:{Legrand:'Myrius Shaver',Schneider:'Unica Shaver'}},
'WALL_AC_16A':{name:'AC Socket 16A (Split)',cat:'Wall Socket',rating:'16A',watts:3680,voltage:230,pins:'3-pin',modules:3,
mount:'flush',height_mm:2100,plan:{w:8,h:8},sym:'❄⊙',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:4329},
brand:{Legrand:'Myrius AC 16A',Anchor:'AC Dedicated'}},
'WALL_GEYSER_25A':{name:'Geyser/Heater 25A',cat:'Wall Socket',rating:'25A',watts:5750,voltage:230,pins:'3-pin',modules:3,
mount:'flush',height_mm:1800,plan:{w:8,h:8},sym:'♨⊙',
conn:{voltage:230,poles:1,pf:1.0,loadClass:'Socket',sysType:'balanced',apparent:5750},
brand:{Legrand:'Myrius 25A',Anchor:'Roma 25A'}},
'WALL_WM_16A':{name:'Washing Machine 16A',cat:'Wall Socket',rating:'16A',watts:2500,voltage:230,pins:'3-pin',modules:3,
mount:'flush',height_mm:300,plan:{w:8,h:8},sym:'🌀⊙',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:2941},
brand:{Legrand:'Myrius 16A'}},
// Surface mount (IP rated)
'WALL_SF_5A':{name:'Surface 5A (IP44)',cat:'Wall Socket',rating:'5A',watts:1150,voltage:230,pins:'3-pin',modules:2,
mount:'surface',height_mm:300,plan:{w:10,h:10},sym:'⊡',ip:'IP44',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:1353},
brand:{Legrand:'Plexo IP44',Schneider:'Mureva'}},
'WALL_SF_16A':{name:'Surface 16A (IP55)',cat:'Wall Socket',rating:'16A',watts:3680,voltage:230,pins:'3-pin',modules:2,
mount:'surface',height_mm:300,plan:{w:10,h:10},sym:'⊙',ip:'IP55',
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:4329},
brand:{Legrand:'Plexo IP55',Schneider:'Mureva'}},
// ═══ FLOOR BOXES — Legrand Pop-Up / Flush Floor ═══
'FB_3M':{name:'Floor Box 3-Module',cat:'Floor Box',rating:'5A',watts:1150,voltage:230,pins:'3-pin',modules:3,
mount:'floor_flush',height_mm:0,plan:{w:12,h:8},sym:'⬜',depth_mm:65,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:1353},
brand:{Legrand:'DLP Floor Box 3M',Schneider:'OptiLine 45'}},
'FB_6M':{name:'Floor Box 6-Module',cat:'Floor Box',rating:'5A+15A',watts:4600,voltage:230,pins:'3-pin×2',modules:6,
mount:'floor_flush',height_mm:0,plan:{w:16,h:10},sym:'⬜⬜',depth_mm:65,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:5412},
brand:{Legrand:'DLP Floor Box 6M',Schneider:'OptiLine 45'}},
'FB_8M':{name:'Floor Box 8-Module (UPS+Raw+Data)',cat:'Floor Box',rating:'5A×2+RJ45+USB',watts:2400,voltage:230,
pins:'3-pin×2+RJ45+USB-C',modules:8,mount:'floor_flush',height_mm:0,plan:{w:18,h:12},sym:'⬜⬜⊕',depth_mm:85,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:2824},
brand:{Legrand:'DLP Floor Box 8M',Schneider:'OptiLine 45 8M'}},
'FB_12M':{name:'Floor Box 12-Module (Full)',cat:'Floor Box',rating:'5A×2+15A+RJ45×2+USB',watts:4700,voltage:230,
pins:'Mixed',modules:12,mount:'floor_flush',height_mm:0,plan:{w:22,h:14},sym:'⬜⬜⬜',depth_mm:85,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:5529},
brand:{Legrand:'DLP Floor Box 12M'}},
// ═══ POP-UP BOXES — Legrand Pop-Up Desktop ═══
'PU_4M':{name:'Pop-Up Box 4-Module',cat:'Pop-Up Box',rating:'5A+USB',watts:1170,voltage:230,pins:'3-pin+USB-C',modules:4,
mount:'popup',height_mm:750,plan:{w:10,h:10},sym:'⬆',depth_mm:65,popup_h:120,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Socket',sysType:'balanced',apparent:1300},
brand:{Legrand:'Pop-Up 4M DLP',Schneider:'ISM Pop-Up'}},
'PU_6M':{name:'Pop-Up Box 6-Module',cat:'Pop-Up Box',rating:'5A×2+RJ45',watts:2350,voltage:230,pins:'3-pin×2+RJ45',modules:6,
mount:'popup',height_mm:750,plan:{w:12,h:10},sym:'⬆⬆',depth_mm:85,popup_h:120,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:2765},
brand:{Legrand:'Pop-Up 6M DLP'}},
'PU_8M':{name:'Pop-Up Box 8-Module',cat:'Pop-Up Box',rating:'5A×2+USB+RJ45',watts:2380,voltage:230,pins:'3-pin×2+USB-C+RJ45',modules:8,
mount:'popup',height_mm:750,plan:{w:14,h:10},sym:'⬆⬆⊕',depth_mm:85,popup_h:120,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Socket',sysType:'balanced',apparent:2800},
brand:{Legrand:'Pop-Up 8M DLP'}},
'PU_CONF_4':{name:'Conference Pop-Up 4-Port',cat:'Pop-Up Box',rating:'5A+HDMI+RJ45+USB-C',watts:1180,voltage:230,
pins:'3-pin+HDMI+RJ45+USB-C',modules:8,mount:'popup',height_mm:750,plan:{w:14,h:14},sym:'⬆⬆AV',depth_mm:100,popup_h:150,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Socket',sysType:'balanced',apparent:1311},
brand:{Legrand:'Pop-Up Conference 4-Port'}},
// ═══ CEILING FANS — IS 374 ═══
'FAN_48':{name:'Ceiling Fan 48" (1200mm)',cat:'Ceiling Fan',rating:'5A',watts:75,voltage:230,pins:'3-pin',modules:0,
mount:'ceiling',height_mm:2700,plan:{w:24,h:24},sym:'✻',sweep:1200,rpm:350,airflow:230,
conn:{voltage:230,poles:1,pf:0.6,loadClass:'Fan',sysType:'balanced',apparent:125},
brand:{Legrand:'-',Havells:'ES 50 Premium',Crompton:'Super Air',Orient:'Aeron'}},
'FAN_56':{name:'Ceiling Fan 56" (1400mm)',cat:'Ceiling Fan',rating:'5A',watts:80,voltage:230,pins:'3-pin',modules:0,
mount:'ceiling',height_mm:2700,plan:{w:28,h:28},sym:'✻',sweep:1400,rpm:320,airflow:280,
conn:{voltage:230,poles:1,pf:0.6,loadClass:'Fan',sysType:'balanced',apparent:133},
brand:{Havells:'ES 50 Premium 56',Orient:'Apex-FX'}},
'FAN_BLDC_48':{name:'BLDC Fan 48" (1200mm)',cat:'Ceiling Fan',rating:'5A',watts:28,voltage:230,pins:'3-pin',modules:0,
mount:'ceiling',height_mm:2700,plan:{w:24,h:24},sym:'✻',sweep:1200,rpm:330,airflow:230,bldc:true,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Fan',sysType:'balanced',apparent:30},
brand:{Havells:'Stealth Air BLDC',Crompton:'Energion HS',Orient:'EcoTech Plus'}},
'FAN_BLDC_56':{name:'BLDC Fan 56" (1400mm)',cat:'Ceiling Fan',rating:'5A',watts:32,voltage:230,pins:'3-pin',modules:0,
mount:'ceiling',height_mm:2700,plan:{w:28,h:28},sym:'✻',sweep:1400,rpm:300,airflow:280,bldc:true,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Fan',sysType:'balanced',apparent:34},
brand:{Havells:'Stealth Air Neo 56',Orient:'EcoTech Supreme'}},
'FAN_DECO':{name:'Decorative Fan 48" (LED)',cat:'Ceiling Fan',rating:'5A',watts:65,voltage:230,pins:'3-pin',modules:0,
mount:'ceiling',height_mm:2700,plan:{w:24,h:24},sym:'✻',sweep:1200,rpm:340,airflow:210,hasLight:true,lightW:18,
conn:{voltage:230,poles:1,pf:0.65,loadClass:'Fan',sysType:'balanced',apparent:100},
brand:{Havells:'Festiva',Crompton:'Amour'}},
'FAN_INDUSTRIAL':{name:'Industrial Fan 60" (1500mm)',cat:'Ceiling Fan',rating:'5A',watts:100,voltage:230,pins:'3-pin',modules:0,
mount:'ceiling',height_mm:4000,plan:{w:30,h:30},sym:'✻',sweep:1500,rpm:300,airflow:350,
conn:{voltage:230,poles:1,pf:0.6,loadClass:'Fan',sysType:'balanced',apparent:167},
brand:{Crompton:'Industrial 60',Orient:'Industrial Heavy'}},
'FAN_HVLS':{name:'HVLS Fan 8ft (2400mm)',cat:'Ceiling Fan',rating:'5A',watts:150,voltage:230,pins:'3-pin',modules:0,
mount:'ceiling',height_mm:6000,plan:{w:40,h:40},sym:'✻',sweep:2400,rpm:180,airflow:600,bldc:true,hvls:true,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Fan',sysType:'balanced',apparent:167},
brand:{BigAss:'Haiku',Rite:'RiteFan HVLS'}},
'FAN_EXH_6':{name:'Exhaust Fan 6" (150mm)',cat:'Ceiling Fan',rating:'5A',watts:25,voltage:230,pins:'3-pin',modules:0,
mount:'wall',height_mm:2400,plan:{w:10,h:10},sym:'⊘',sweep:150,rpm:2200,airflow:35,exhaust:true,
conn:{voltage:230,poles:1,pf:0.65,loadClass:'Fan',sysType:'balanced',apparent:39},
brand:{Havells:'Ventilair DX 150',Crompton:'Brisk Air'}},
'FAN_EXH_8':{name:'Exhaust Fan 8" (200mm)',cat:'Ceiling Fan',rating:'5A',watts:35,voltage:230,pins:'3-pin',modules:0,
mount:'wall',height_mm:2400,plan:{w:12,h:12},sym:'⊘',sweep:200,rpm:1800,airflow:55,exhaust:true,
conn:{voltage:230,poles:1,pf:0.65,loadClass:'Fan',sysType:'balanced',apparent:54},
brand:{Havells:'Ventilair DX 200',Crompton:'Brisk Air Plus'}},
'FAN_EXH_12':{name:'Exhaust Fan 12" (300mm)',cat:'Ceiling Fan',rating:'5A',watts:55,voltage:230,pins:'3-pin',modules:0,
mount:'wall',height_mm:2400,plan:{w:16,h:16},sym:'⊘',sweep:300,rpm:1400,airflow:120,exhaust:true,
conn:{voltage:230,poles:1,pf:0.65,loadClass:'Fan',sysType:'balanced',apparent:85},
brand:{Havells:'Ventilair 300',Orient:'Electric Air'}}
};

// ─── DISTRIBUTION BOARD DATABASE ───
var DB_DB={
// ═══ SPN DBs (Single Phase + Neutral — max 12-Way) ═══
// Incomer: DP MCB or RCCB | Phase: 1P (230V)
// legrand: {w,h,d} in mm = Legrand XL³ enclosure real dimensions
'SPN_4':{name:'SPN 4-Way DB',type:'SPN',ways:4,maxWay:12,incomer:'DP',incomerRating:'32A',
phase:'1P',busbars:['N','E'],rccbOption:true,spareWays:1,
legrand:{w:250,h:350,d:104,series:'XL³ 125'},
brand:{Schneider:'Easy9 EZ9E',Legrand:'XL³ 125 4W',Havells:'DBOXx 4W',ABB:'SPN 4W'},
designations:['LDB','UPSDB','RPDB'],desc:'Small SPN for lighting/UPS/raw circuits'},
'SPN_6':{name:'SPN 6-Way DB',type:'SPN',ways:6,maxWay:12,incomer:'DP',incomerRating:'40A',
phase:'1P',busbars:['N','E'],rccbOption:true,spareWays:1,
legrand:{w:250,h:430,d:104,series:'XL³ 125'},
brand:{Schneider:'Easy9',Legrand:'XL³ 125 6W',Havells:'DBOXx'},
designations:['LDB','UPSDB','RPDB']},
'SPN_8':{name:'SPN 8-Way DB',type:'SPN',ways:8,maxWay:12,incomer:'DP',incomerRating:'63A',
phase:'1P',busbars:['N','E'],rccbOption:true,spareWays:2,
legrand:{w:300,h:500,d:104,series:'XL³ 125'},
brand:{Schneider:'Easy9',Legrand:'XL³ 125 8W',Havells:'DBOXx'},
designations:['LDB','UPSDB','RPDB']},
'SPN_12':{name:'SPN 12-Way DB',type:'SPN',ways:12,maxWay:12,incomer:'DP',incomerRating:'63A',
phase:'1P',busbars:['N','E'],rccbOption:true,spareWays:2,
legrand:{w:300,h:630,d:104,series:'XL³ 160'},
brand:{Schneider:'Easy9',Legrand:'XL³ 160 12W',Havells:'DBOXx'},
designations:['LDB','UPSDB','RPDB']},
// ═══ TPN DBs (Three Phase + Neutral — 4 to 16-Way) ═══
// Incomer: TPN MCCB | Phase: 3P+N (415V) | R/Y/B phase segregation
'TPN_4':{name:'TPN 4-Way DB',type:'TPN',ways:4,maxWay:16,incomer:'TPN',incomerRating:'63A',
phase:'3P',busbars:['R','Y','B','N','E'],rccbOption:true,spareWays:1,
legrand:{w:300,h:450,d:128,series:'XL³ 125'},
brand:{Schneider:'Acti9 isobar P',Legrand:'XL³ 125 TPN 4W'},
designations:['HVACDB','KDB','ELDB']},
'TPN_6':{name:'TPN 6-Way DB',type:'TPN',ways:6,maxWay:16,incomer:'TPN',incomerRating:'63A',
phase:'3P',busbars:['R','Y','B','N','E'],rccbOption:true,spareWays:1,
legrand:{w:300,h:550,d:128,series:'XL³ 125'},
brand:{Schneider:'Acti9 isobar',Legrand:'XL³ 125 TPN 6W'},
designations:['HVACDB','UPSDB','KDB']},
'TPN_8':{name:'TPN 8-Way DB',type:'TPN',ways:8,maxWay:16,incomer:'TPN',incomerRating:'100A',
phase:'3P',busbars:['R','Y','B','N','E'],rccbOption:true,spareWays:2,
legrand:{w:350,h:650,d:145,series:'XL³ 160'},
brand:{Schneider:'Acti9 isobar',Legrand:'XL³ 160 TPN 8W'},
designations:['UPSDB','RPDB','LDB']},
'TPN_12':{name:'TPN 12-Way DB',type:'TPN',ways:12,maxWay:16,incomer:'TPN',incomerRating:'100A',
phase:'3P',busbars:['R','Y','B','N','E'],rccbOption:true,spareWays:2,
legrand:{w:400,h:750,d:145,series:'XL³ 160'},
brand:{Schneider:'Prisma P',Legrand:'XL³ 160 TPN 12W'},
designations:['UPSDB','RPDB','LDB']},
'TPN_16':{name:'TPN 16-Way DB',type:'TPN',ways:16,maxWay:16,incomer:'TPN',incomerRating:'160A',
phase:'3P',busbars:['R','Y','B','N','E'],rccbOption:true,spareWays:2,
legrand:{w:450,h:850,d:175,series:'XL³ 400'},
brand:{Schneider:'Prisma iPM',Legrand:'XL³ 400 TPN 16W'},
designations:['UPSDB','RPDB','LDB','ELDB']},
// ═══ ETPN DBs (Extended TPN — with Sub-Incomers DP/RCCB per phase group) ═══
// Sub-incomers: DP MCB or RCCB before each phase group
'ETPN_4':{name:'ETPN 4-Way DB',type:'ETPN',ways:4,maxWay:16,incomer:'TPN',incomerRating:'63A',
phase:'3P',busbars:['R','Y','B','N','E'],subIncomers:true,subIncomerType:'DP MCB/RCCB',
spareWays:1,legrand:{w:350,h:550,d:145,series:'XL³ 400'},
brand:{Schneider:'Prisma P',Legrand:'XL³ 400 ETPN 4W'},
designations:['UPSDB','RPDB','SRVDB']},
'ETPN_6':{name:'ETPN 6-Way DB',type:'ETPN',ways:6,maxWay:16,incomer:'TPN',incomerRating:'63A',
phase:'3P',busbars:['R','Y','B','N','E'],subIncomers:true,subIncomerType:'DP MCB/RCCB',
spareWays:1,legrand:{w:350,h:650,d:145,series:'XL³ 400'},
brand:{Schneider:'Prisma P',Legrand:'XL³ 400 ETPN 6W'},
designations:['UPSDB','RPDB','SRVDB']},
'ETPN_8':{name:'ETPN 8-Way DB',type:'ETPN',ways:8,maxWay:16,incomer:'TPN',incomerRating:'100A',
phase:'3P',busbars:['R','Y','B','N','E'],subIncomers:true,subIncomerType:'DP MCB/RCCB',
spareWays:2,legrand:{w:400,h:750,d:175,series:'XL³ 400'},
brand:{Schneider:'Prisma P',Legrand:'XL³ 400 ETPN 8W'},
designations:['UPSDB','RPDB','SRVDB']},
'ETPN_12':{name:'ETPN 12-Way DB',type:'ETPN',ways:12,maxWay:16,incomer:'TPN',incomerRating:'100A',
phase:'3P',busbars:['R','Y','B','N','E'],subIncomers:true,subIncomerType:'DP MCB/RCCB',
spareWays:2,legrand:{w:450,h:850,d:175,series:'XL³ 400'},
brand:{Schneider:'Prisma iPM',Legrand:'XL³ 400 ETPN 12W'},
designations:['UPSDB','RPDB','LDB']},
'ETPN_16':{name:'ETPN 16-Way DB',type:'ETPN',ways:16,maxWay:16,incomer:'TPN',incomerRating:'160A',
phase:'3P',busbars:['R','Y','B','N','E'],subIncomers:true,subIncomerType:'DP MCB/RCCB',
spareWays:2,legrand:{w:500,h:1050,d:200,series:'XL³ 800'},
brand:{Schneider:'Prisma iPM',Legrand:'XL³ 800 ETPN 16W'},
designations:['UPSDB','RPDB','LDB','ELDB']},
// ═══ LARGE PANELS (20–42 Way) — Revit Branch Panel format ═══
'TPN_20':{name:'TPN 20-Way DB',type:'TPN',ways:20,maxWay:42,incomer:'TPN',incomerRating:'160A',
phase:'3P',busbars:['R','Y','B','N','E'],rccbOption:true,spareWays:2,
legrand:{w:500,h:1050,d:200,series:'XL³ 400'},
brand:{Schneider:'Prisma P',Legrand:'XL³ 400 TPN 20W'},
designations:['UPSDB','RPDB','LDB','ELDB']},
'TPN_24':{name:'TPN 24-Way DB',type:'TPN',ways:24,maxWay:42,incomer:'TPN',incomerRating:'200A',
phase:'3P',busbars:['R','Y','B','N','E'],rccbOption:true,spareWays:3,
legrand:{w:575,h:1150,d:200,series:'XL³ 800'},
brand:{Schneider:'Prisma iPM',Legrand:'XL³ 800 TPN 24W'},
designations:['UPSDB','RPDB','LDB','ELDB']},
'TPN_30':{name:'TPN 30-Way DB',type:'TPN',ways:30,maxWay:42,incomer:'TPN',incomerRating:'250A',
phase:'3P',busbars:['R','Y','B','N','E'],rccbOption:true,spareWays:3,brand:{Schneider:'Prisma iPM'},
designations:['UPSDB','RPDB','LDB','ELDB']},
'TPN_42':{name:'TPN 42-Way DB',type:'TPN',ways:42,maxWay:42,incomer:'TPN',incomerRating:'400A',
phase:'3P',busbars:['R','Y','B','N','E'],rccbOption:true,spareWays:4,brand:{Schneider:'Prisma iPM',Legrand:'XL³ 800'},
designations:['UPSDB','RPDB','LDB','ELDB']},
'ETPN_20':{name:'ETPN 20-Way DB',type:'ETPN',ways:20,maxWay:42,incomer:'TPN',incomerRating:'160A',
phase:'3P',busbars:['R','Y','B','N','E'],subIncomers:true,subIncomerType:'DP MCB/RCCB',
spareWays:2,brand:{Schneider:'Prisma iPM'},designations:['UPSDB','RPDB','LDB','ELDB']},
'ETPN_24':{name:'ETPN 24-Way DB',type:'ETPN',ways:24,maxWay:42,incomer:'TPN',incomerRating:'200A',
phase:'3P',busbars:['R','Y','B','N','E'],subIncomers:true,subIncomerType:'DP MCB/RCCB',
spareWays:3,brand:{Schneider:'Prisma iPM'},designations:['UPSDB','RPDB','LDB','ELDB']},
'ETPN_42':{name:'ETPN 42-Way DB',type:'ETPN',ways:42,maxWay:42,incomer:'TPN',incomerRating:'400A',
phase:'3P',busbars:['R','Y','B','N','E'],subIncomers:true,subIncomerType:'DP MCB/RCCB',
spareWays:4,brand:{Schneider:'Prisma iPM',Legrand:'XL³ 800'},designations:['UPSDB','RPDB','LDB','ELDB']}
};

// ═══ AUTO DB NAMING — Sequential: LDB1, LDB2, UPSDB1, UPSDB2 etc. ═══
var dbNameCounters={};
function autoDBName(sysKey){
var sys=ELEC_SYS[sysKey];
var prefix=sys?sys.dbPrefix:'DB';
if(!dbNameCounters[prefix])dbNameCounters[prefix]=0;
dbNameCounters[prefix]++;
return prefix+(dbNameCounters[prefix]>1?dbNameCounters[prefix]:'');
}

// ─── CABLE & WIRE DATABASE (IS 694 / IS 7098 / IS 1554) ───
var CABLE_DB={
// FR PVC Wires (IS 694)
'FR_1.0':{name:'1.0 sq mm FR',type:'wire',area:1.0,ampacity:14,od:2.9,material:'Cu',insulation:'FR PVC',is:'IS 694',col:'#795548'},
'FR_1.5':{name:'1.5 sq mm FR',type:'wire',area:1.5,ampacity:18,od:3.3,material:'Cu',insulation:'FR PVC',is:'IS 694',col:'#795548'},
'FR_2.5':{name:'2.5 sq mm FR',type:'wire',area:2.5,ampacity:24,od:3.9,material:'Cu',insulation:'FR PVC',is:'IS 694',col:'#795548'},
'FR_4.0':{name:'4.0 sq mm FR',type:'wire',area:4.0,ampacity:32,od:4.5,material:'Cu',insulation:'FR PVC',is:'IS 694',col:'#795548'},
'FR_6.0':{name:'6.0 sq mm FR',type:'wire',area:6.0,ampacity:40,od:5.3,material:'Cu',insulation:'FR PVC',is:'IS 694',col:'#795548'},
'FR_10':{name:'10 sq mm FR',type:'wire',area:10,ampacity:54,od:6.8,material:'Cu',insulation:'FR PVC',is:'IS 694',col:'#795548'},
'FR_16':{name:'16 sq mm FR',type:'wire',area:16,ampacity:72,od:8.0,material:'Cu',insulation:'FR PVC',is:'IS 694',col:'#795548'},
'FR_25':{name:'25 sq mm FR',type:'wire',area:25,ampacity:96,od:9.6,material:'Cu',insulation:'FR PVC',is:'IS 694',col:'#795548'},
// XLPE Cables (IS 7098)
'XLPE_2C_2.5':{name:'2C×2.5 XLPE',type:'cable',cores:2,area:2.5,ampacity:24,od:11.0,material:'Cu',insulation:'XLPE',is:'IS 7098'},
'XLPE_3C_2.5':{name:'3C×2.5 XLPE',type:'cable',cores:3,area:2.5,ampacity:22,od:12.5,material:'Cu',insulation:'XLPE',is:'IS 7098'},
'XLPE_4C_4':{name:'4C×4 XLPE',type:'cable',cores:4,area:4.0,ampacity:30,od:15.0,material:'Cu',insulation:'XLPE',is:'IS 7098'},
'XLPE_4C_6':{name:'4C×6 XLPE',type:'cable',cores:4,area:6.0,ampacity:38,od:17.5,material:'Cu',insulation:'XLPE',is:'IS 7098'},
'XLPE_4C_10':{name:'4C×10 XLPE',type:'cable',cores:4,area:10,ampacity:52,od:21.0,material:'Cu',insulation:'XLPE',is:'IS 7098'},
'XLPE_4C_16':{name:'4C×16 XLPE',type:'cable',cores:4,area:16,ampacity:70,od:25.0,material:'Cu',insulation:'XLPE',is:'IS 7098'},
'XLPE_4C_25':{name:'4C×25 XLPE',type:'cable',cores:4,area:25,ampacity:92,od:30.0,material:'Cu',insulation:'XLPE',is:'IS 7098'},
'XLPE_3.5C_50':{name:'3.5C×50 XLPE',type:'cable',cores:3.5,area:50,ampacity:130,od:38.0,material:'Cu',insulation:'XLPE',is:'IS 7098'},
'XLPE_3.5C_95':{name:'3.5C×95 XLPE',type:'cable',cores:3.5,area:95,ampacity:200,od:50.0,material:'Cu',insulation:'XLPE',is:'IS 7098'}
};

// Auto cable selection per IS 732 — ckt current → wire size
function autoSelectCable(current,phase){
var wires=Object.values(CABLE_DB).filter(function(c){return c.type==='wire'&&c.ampacity>=current;});
wires.sort(function(a,b){return a.area-b.area;});
return wires[0]||CABLE_DB['FR_2.5'];
}

// ─── RACEWAY DATABASE ───
var RACEWAY_DB={
// ═══ PVC RACEWAY / TRUNKING (IS 14772) — All sizes 50×40 to 400×40 mm ═══
// Common sizes: 50×40 (workstation), 100×40 (corridor/main run)
// w=width(mm), h=height(mm), area=w×h, fillArea=40% fill, maxWires=cable count at 40% fill
'RW_50x40':{name:'Raceway 50×40mm',w:50,h:40,area:2000,fillArea:800,maxWires:{1.5:8,2.5:5,4:3,6:2},elev:0,material:'PVC',is:'IS 14772',jb:'JB_100x40',common:true},
'RW_100x40':{name:'Raceway 100×40mm',w:100,h:40,area:4000,fillArea:1600,maxWires:{1.5:16,2.5:10,4:7,6:4,10:2},elev:0,material:'PVC',is:'IS 14772',jb:'JB_150x40',common:true},
'RW_150x40':{name:'Raceway 150×40mm',w:150,h:40,area:6000,fillArea:2400,maxWires:{1.5:24,2.5:16,4:10,6:6,10:4},elev:0,material:'PVC',is:'IS 14772',jb:'JB_200x40'},
'RW_200x40':{name:'Raceway 200×40mm',w:200,h:40,area:8000,fillArea:3200,maxWires:{1.5:32,2.5:20,4:14,6:8,10:5},elev:0,material:'PVC',is:'IS 14772',jb:'JB_250x50'},
'RW_250x40':{name:'Raceway 250×40mm',w:250,h:40,area:10000,fillArea:4000,maxWires:{1.5:40,2.5:26,4:18,6:10,10:6},elev:0,material:'PVC',is:'IS 14772',jb:'JB_300x50'},
'RW_300x40':{name:'Raceway 300×40mm',w:300,h:40,area:12000,fillArea:4800,maxWires:{1.5:48,2.5:32,4:22,6:14,10:8},elev:0,material:'PVC',is:'IS 14772',jb:'JB_350x50'},
'RW_350x40':{name:'Raceway 350×40mm',w:350,h:40,area:14000,fillArea:5600,maxWires:{1.5:56,2.5:36,4:26,6:16,10:10},elev:0,material:'PVC',is:'IS 14772',jb:'JB_400x50'},
'RW_400x40':{name:'Raceway 400×40mm',w:400,h:40,area:16000,fillArea:6400,maxWires:{1.5:64,2.5:42,4:30,6:18,10:12},elev:0,material:'PVC',is:'IS 14772',jb:'JB_450x50'}
};

// ═══ JUNCTION BOX DATABASE — 100×50 to 450×50 mm ═══
// Rule: JB width = Raceway width + 50mm, JB height always 50mm
// 4-side connection: top, right, bottom, left — all raceway/conduit ports
var JBOX_DB={
'JB_100x40':{name:'JB 100×40mm',w:100,h:40,depth:40,ports:4,forRW:'RW_50x40',material:'PVC/GI',ip:'IP44',is:'IS 5765',desc:'For 50mm raceway'},
'JB_150x40':{name:'JB 150×40mm',w:150,h:40,depth:40,ports:4,forRW:'RW_100x40',material:'PVC/GI',ip:'IP44',is:'IS 5765',desc:'For 100mm raceway'},
'JB_200x40':{name:'JB 200×40mm',w:200,h:40,depth:40,ports:4,forRW:'RW_150x40',material:'PVC/GI',ip:'IP44',is:'IS 5765',desc:'For 150mm raceway'},
'JB_250x50':{name:'JB 250×50mm',w:250,h:50,depth:50,ports:4,forRW:'RW_200x40',material:'PVC/GI',ip:'IP44',is:'IS 5765',desc:'For 200mm raceway'},
'JB_300x50':{name:'JB 300×50mm',w:300,h:50,depth:50,ports:4,forRW:'RW_250x40',material:'PVC/GI',ip:'IP44',is:'IS 5765',desc:'For 250mm raceway'},
'JB_350x50':{name:'JB 350×50mm',w:350,h:50,depth:50,ports:4,forRW:'RW_300x40',material:'PVC/GI',ip:'IP44',is:'IS 5765',desc:'For 300mm raceway'},
'JB_400x50':{name:'JB 400×50mm',w:400,h:50,depth:50,ports:4,forRW:'RW_350x40',material:'PVC/GI',ip:'IP44',is:'IS 5765',desc:'For 350mm raceway'},
'JB_450x50':{name:'JB 450×50mm',w:450,h:50,depth:50,ports:4,forRW:'RW_400x40',material:'PVC/GI',ip:'IP44',is:'IS 5765',desc:'For 400mm raceway'}
};

// ═══ RACEWAY / CABLE TRAY SERVICE SYSTEM — Color-coded by service ═══
var RW_SERVICES={
'PWR':{name:'Power (Raw/Main)',abbr:'PWR',col:'#D32F2F',fill:'rgba(211,47,47,0.15)',lbl:'P'},
'UPS':{name:'UPS Power',abbr:'UPS',col:'#388E3C',fill:'rgba(56,142,60,0.15)',lbl:'U'},
'RAW':{name:'Raw Power',abbr:'RAW',col:'#E65100',fill:'rgba(230,81,0,0.15)',lbl:'R'},
'DATA':{name:'Data / LAN',abbr:'DATA',col:'#1565C0',fill:'rgba(21,101,192,0.15)',lbl:'D'},
'CCTV':{name:'CCTV / Surveillance',abbr:'CCTV',col:'#6A1B9A',fill:'rgba(106,27,154,0.15)',lbl:'V'},
'ACS':{name:'Access Control',abbr:'ACS',col:'#00695C',fill:'rgba(0,105,92,0.15)',lbl:'A'},
'BMS':{name:'BMS / Building Mgmt',abbr:'BMS',col:'#F57F17',fill:'rgba(245,127,23,0.15)',lbl:'B'},
'FA':{name:'Fire Alarm',abbr:'FA',col:'#C62828',fill:'rgba(198,40,40,0.2)',lbl:'F'},
'PA':{name:'PA / Audio',abbr:'PA',col:'#AD1457',fill:'rgba(173,20,87,0.15)',lbl:'S'},
'TEL':{name:'Telephone / EPABX',abbr:'TEL',col:'#0277BD',fill:'rgba(2,119,189,0.15)',lbl:'T'},
'TV':{name:'TV / IPTV / CATV',abbr:'TV',col:'#4527A0',fill:'rgba(69,39,160,0.15)',lbl:'TV'},
'LTG':{name:'Lighting Control',abbr:'LTG',col:'#FF8F00',fill:'rgba(255,143,0,0.15)',lbl:'L'},
'GEN':{name:'General / Mixed',abbr:'GEN',col:'#455A64',fill:'rgba(69,90,100,0.15)',lbl:'G'}
};

// Helper: get correct JB for a raceway size
function getJBForRaceway(rwKey){
var rw=RACEWAY_DB[rwKey];
if(rw&&rw.jb)return rw.jb;
// Fallback: RW width + 50
var rwW=rw?rw.w:100;
var jbW=rwW+50;
var bestJB=null;
Object.keys(JBOX_DB).forEach(function(k){if(JBOX_DB[k].w>=jbW&&(!bestJB||JBOX_DB[k].w<JBOX_DB[bestJB].w))bestJB=k;});
return bestJB||'JB_450x50';
}

// ═══ UPS EQUIPMENT DATABASE (1 KVA to 300 KVA) ═══
var UPS_EQUIP_DB={
'UPS_1K':{name:'UPS 1 kVA',kva:1,kw:0.8,pf:0.8,phase:'1P',voltage:'230V',inputA:5.4,outputA:4.3,battType:'SMF 12V/7Ah',battQty:2,backupMin:10,topology:'Line Interactive',eff:95,thd:'<5%',dim:'140x350x210',wt:9,ip:'IP20',noise:40,standard:'IS 16270',brand:'APC/Numeric/Delta',connector:{input:{type:'IEC C14',dir:'IN'},output:{type:'IEC C13 x4',dir:'OUT'},battery:{type:'Internal',dir:'-'},bypass:{type:'Auto',dir:'IN/OUT'}},cooling:'Fan',transferTime:'<4ms',overload:'105% 10min, 150% 1min'},
'UPS_2K':{name:'UPS 2 kVA',kva:2,kw:1.6,pf:0.8,phase:'1P',voltage:'230V',inputA:10.8,outputA:8.7,battType:'SMF 12V/7Ah',battQty:4,backupMin:10,topology:'Online Double Conversion',eff:93,thd:'<3%',dim:'190x430x340',wt:22,ip:'IP20',noise:45,standard:'IS 16270',connector:{input:{type:'IEC C20',dir:'IN'},output:{type:'IEC C13 x6',dir:'OUT'},battery:{type:'External Extended',dir:'-'},bypass:{type:'Auto',dir:'IN/OUT'}},cooling:'Fan',transferTime:'0ms'},
'UPS_3K':{name:'UPS 3 kVA',kva:3,kw:2.7,pf:0.9,phase:'1P',voltage:'230V',inputA:16.3,outputA:13,battType:'SMF 12V/9Ah',battQty:6,backupMin:10,topology:'Online Double Conversion',eff:93,thd:'<3%',dim:'220x480x380',wt:30,ip:'IP20',noise:48,standard:'IS 16270',connector:{input:{type:'Hardwired',dir:'IN'},output:{type:'Hardwired+IEC',dir:'OUT'},battery:{type:'External',dir:'-'},bypass:{type:'Auto+Manual',dir:'IN/OUT'}},cooling:'Fan',transferTime:'0ms'},
'UPS_5K':{name:'UPS 5 kVA',kva:5,kw:4.5,pf:0.9,phase:'1P',voltage:'230V',inputA:27,outputA:21.7,battType:'SMF 12V/9Ah',battQty:8,backupMin:15,topology:'Online Double Conversion',eff:94,thd:'<3%',dim:'250x550x450',wt:45,ip:'IP20',noise:50,standard:'IS 16270'},
'UPS_6K':{name:'UPS 6 kVA',kva:6,kw:5.4,pf:0.9,phase:'1P/3P',voltage:'230/415V',inputA:16.3,outputA:26,battType:'SMF 12V/18Ah',battQty:16,backupMin:15,topology:'Online Double Conversion',eff:94,thd:'<3%',dim:'280x600x500',wt:58,ip:'IP20',noise:52,standard:'IS 16270'},
'UPS_10K':{name:'UPS 10 kVA',kva:10,kw:9,pf:0.9,phase:'3P/1P',voltage:'415V/230V',inputA:15.6,outputA:43.5,battType:'SMF 12V/18Ah',battQty:20,backupMin:15,topology:'Online Double Conversion',eff:94,thd:'<3%',dim:'350x700x600',wt:95,ip:'IP20',noise:55,standard:'IS 16270',connector:{input:{type:'Hardwired 3P+N+E',dir:'IN'},output:{type:'Hardwired 1P+N+E',dir:'OUT'},battery:{type:'External Cabinet',dir:'-'},bypass:{type:'Static+Manual',dir:'IN/OUT'}},cooling:'Fan',transferTime:'0ms'},
'UPS_15K':{name:'UPS 15 kVA',kva:15,kw:13.5,pf:0.9,phase:'3P/3P',voltage:'415V',inputA:23.4,outputA:20.8,battType:'SMF 12V/26Ah',battQty:32,backupMin:15,topology:'Online Double Conversion',eff:95,thd:'<3%',dim:'400x800x650',wt:140,ip:'IP20',noise:56,standard:'IS 16270'},
'UPS_20K':{name:'UPS 20 kVA',kva:20,kw:18,pf:0.9,phase:'3P/3P',voltage:'415V',inputA:31.2,outputA:27.8,battType:'SMF 12V/26Ah',battQty:40,backupMin:15,topology:'Online Double Conversion',eff:95,thd:'<3%',dim:'500x850x700',wt:175,ip:'IP20',noise:58,standard:'IS 16270'},
'UPS_30K':{name:'UPS 30 kVA',kva:30,kw:27,pf:0.9,phase:'3P/3P',voltage:'415V',inputA:46.8,outputA:41.7,battType:'SMF 12V/42Ah',battQty:40,backupMin:15,topology:'Online Double Conversion',eff:95,thd:'<3%',dim:'600x900x750',wt:220,ip:'IP20',noise:60,standard:'IS 16270'},
'UPS_40K':{name:'UPS 40 kVA',kva:40,kw:36,pf:0.9,phase:'3P/3P',voltage:'415V',inputA:62.4,outputA:55.6,battType:'SMF 12V/65Ah',battQty:40,backupMin:15,topology:'Online Double Conversion',eff:96,thd:'<3%',dim:'650x1000x800',wt:280,ip:'IP20',noise:62,standard:'IS 16270'},
'UPS_60K':{name:'UPS 60 kVA',kva:60,kw:54,pf:0.9,phase:'3P/3P',voltage:'415V',inputA:93.6,outputA:83.4,battType:'SMF 12V/100Ah',battQty:40,backupMin:15,topology:'Online Double Conversion',eff:96,thd:'<3%',dim:'700x1100x850',wt:380,ip:'IP20',noise:64,standard:'IS 16270'},
'UPS_80K':{name:'UPS 80 kVA',kva:80,kw:72,pf:0.9,phase:'3P/3P',voltage:'415V',inputA:124.8,outputA:111.2,battType:'SMF 12V/100Ah',battQty:40,backupMin:15,topology:'Online Double Conversion',eff:96,thd:'<3%',dim:'800x1200x850',wt:480,ip:'IP20',noise:65,standard:'IS 16270'},
'UPS_100K':{name:'UPS 100 kVA',kva:100,kw:90,pf:0.9,phase:'3P/3P',voltage:'415V',inputA:156,outputA:139,battType:'SMF 12V/150Ah',battQty:40,backupMin:15,topology:'Online Double Conversion',eff:96,thd:'<3%',dim:'850x1300x900',wt:580,ip:'IP20',noise:66,standard:'IS 16270'},
'UPS_120K':{name:'UPS 120 kVA',kva:120,kw:108,pf:0.9,phase:'3P/3P',voltage:'415V',inputA:187.2,outputA:166.8,battType:'SMF 2V/300Ah',battQty:120,backupMin:15,topology:'Online Double Conversion',eff:96,thd:'<3%',dim:'900x1400x900',wt:700,ip:'IP20',noise:67,standard:'IS 16270'},
'UPS_160K':{name:'UPS 160 kVA',kva:160,kw:144,pf:0.9,phase:'3P/3P',voltage:'415V',inputA:249.6,outputA:222.4,battType:'SMF 2V/400Ah',battQty:120,backupMin:15,topology:'Online Double Conversion',eff:96,thd:'<3%',dim:'1000x1500x900',wt:850,ip:'IP21',noise:68,standard:'IS 16270'},
'UPS_200K':{name:'UPS 200 kVA',kva:200,kw:180,pf:0.9,phase:'3P/3P',voltage:'415V',inputA:312,outputA:278,battType:'SMF 2V/500Ah',battQty:120,backupMin:15,topology:'Online Double Conversion',eff:96,thd:'<3%',dim:'1200x1600x1000',wt:1050,ip:'IP21',noise:70,standard:'IS 16270'},
'UPS_250K':{name:'UPS 250 kVA',kva:250,kw:225,pf:0.9,phase:'3P/3P',voltage:'415V',inputA:390,outputA:347.5,battType:'SMF 2V/600Ah',battQty:120,backupMin:15,topology:'Online Double Conversion',eff:97,thd:'<3%',dim:'1400x1800x1000',wt:1300,ip:'IP21',noise:72,standard:'IS 16270'},
'UPS_300K':{name:'UPS 300 kVA',kva:300,kw:270,pf:0.9,phase:'3P/3P',voltage:'415V',inputA:468,outputA:417,battType:'SMF 2V/800Ah',battQty:120,backupMin:15,topology:'Online Double Conversion',eff:97,thd:'<3%',dim:'1600x1900x1000',wt:1550,ip:'IP21',noise:73,standard:'IS 16270'}
};

// ═══ RACEWAY & CABLE TRAY CONTINUOUS DRAWING (Like Pipe) ═══
var rwDrawMode=null; // 'raceway'|'ctray'|null
var rwDrawStart=null;
var rwDrawSize='RW_100x40';
var ctDrawSize='CT_200x50';
var rwDrawElev=3000; // Elevation for raceway/ctray being drawn
var rwDrawService='GEN'; // Service type for raceway/ctray being drawn

// ═══ TOP BAR FUNCTIONS FOR CABLE TRAY / RACEWAY / CONDUIT ═══
// Populates service dropdowns for any bar
function _populateSvcDropdown(selId){
var sel=document.getElementById(selId);if(!sel)return;sel.innerHTML='';
Object.keys(RW_SERVICES).forEach(function(k){
var s=RW_SERVICES[k];var o=document.createElement('option');o.value=k;o.textContent=s.abbr+' — '+s.name;
o.style.color=s.col;if(k==='GEN')o.selected=true;sel.appendChild(o);});
}

// ── CABLE TRAY BAR ──
function showCtrayBar(){
cancelAllModes();
document.getElementById('ctrayBar').style.display='flex';
_populateSvcDropdown('ctBarSvc');
ctBarTypeChanged(); // populate sizes for selected type
document.getElementById('cMode').textContent='CABLE TRAY: Select type, size & service then click ▶ Draw';
}
function closeCtrayBar(){
document.getElementById('ctrayBar').style.display='none';
if(rwDrawMode==='ctray'){rwDrawMode=null;rwDrawStart=null;}
cancelAllModes();document.getElementById('cMode').textContent='Select';draw();
}
function ctBarTypeChanged(){
var type=document.getElementById('ctBarType').value;
var sel=document.getElementById('ctBarSize');sel.innerHTML='';
var prefix=type==='Perforated'?'CT_P_':type==='Ladder'?'CT_L_':type==='HD'?'CT_HD_':'CT_BK_';
Object.keys(CTRAY_DB).forEach(function(k){
if(k.indexOf(prefix)===0){var c=CTRAY_DB[k];
var o=document.createElement('option');o.value=k;o.textContent=c.w+'×'+c.h+'mm — '+c.name;sel.appendChild(o);}
});
}
function applyCtrayBar(){
var sizeKey=document.getElementById('ctBarSize').value;
var svc=document.getElementById('ctBarSvc').value;
var thick=parseFloat(document.getElementById('ctBarThick').value)||2.0;
var finish=document.getElementById('ctBarFinish').value||'HDG';
var elev=parseInt(document.getElementById('ctBarElev').value)||3000;
if(!sizeKey){alert('Select a cable tray size');return;}
// Set draw params and start drawing
rwDrawService=svc;rwDrawElev=elev;
window._ctDrawThick=thick;window._ctDrawFinish=finish;
rwDrawMode='ctray';ctDrawSize=sizeKey;rwDrawStart=null;
var ctInfo=CTRAY_DB[sizeKey];var svcInfo=RW_SERVICES[svc]||RW_SERVICES.GEN;
document.getElementById('cMode').textContent='CABLE TRAY '+svcInfo.abbr+' | '+(ctInfo?ctInfo.name:sizeKey)+' | T:'+thick+'mm | '+finish+' | EL:'+elev+'mm — Click start (ORTHO '+(orthoMode?'ON':'OFF')+')';
}

// ── RACEWAY BAR ──
function showRwBar(){
cancelAllModes();
document.getElementById('rwBar').style.display='flex';
_populateSvcDropdown('rwBarSvc');
var sel=document.getElementById('rwBarSize');sel.innerHTML='';
Object.keys(RACEWAY_DB).forEach(function(k){var r=RACEWAY_DB[k];
var o=document.createElement('option');o.value=k;o.textContent=r.w+'×'+r.h+'mm'+(r.common?' ★':'');sel.appendChild(o);});
document.getElementById('cMode').textContent='RACEWAY: Select size & service then click ▶ Draw';
}
function closeRwBar(){
document.getElementById('rwBar').style.display='none';
if(rwDrawMode==='raceway'){rwDrawMode=null;rwDrawStart=null;}
cancelAllModes();document.getElementById('cMode').textContent='Select';draw();
}
function applyRwBar(){
var sizeKey=document.getElementById('rwBarSize').value;
var svc=document.getElementById('rwBarSvc').value;
var elev=parseInt(document.getElementById('rwBarElev').value)||0;
if(!sizeKey){alert('Select a raceway size');return;}
rwDrawService=svc;rwDrawElev=elev;
rwDrawMode='raceway';rwDrawSize=sizeKey;rwDrawStart=null;
var rwInfo=RACEWAY_DB[sizeKey];var svcInfo=RW_SERVICES[svc]||RW_SERVICES.GEN;
document.getElementById('cMode').textContent='RACEWAY '+svcInfo.abbr+' | '+(rwInfo?rwInfo.name:sizeKey)+' | EL:'+elev+'mm — Click start (ORTHO '+(orthoMode?'ON':'OFF')+')';
}

// ── CONDUIT BAR ──
function showCdBar(){
cancelAllModes();
document.getElementById('cdBar').style.display='flex';
_populateSvcDropdown('cdBarSvc');
cdBarTypeChanged(); // populate sizes for selected type
document.getElementById('cMode').textContent='CONDUIT: Select type & size then click ▶ Draw';
}
function closeCdBar(){
document.getElementById('cdBar').style.display='none';
cancelAllModes();document.getElementById('cMode').textContent='Select';draw();
}
function cdBarTypeChanged(){
var type=document.getElementById('cdBarType').value;
var sel=document.getElementById('cdBarSize');sel.innerHTML='';
Object.keys(CONDUIT_DB).forEach(function(k){var c=CONDUIT_DB[k];
var match=(type==='PVC'&&c.material==='PVC'&&!c.flex)||(type==='GI'&&c.material==='GI')||(type==='Flex'&&c.flex);
if(match){var o=document.createElement('option');o.value=k;o.textContent=c.dn+'mm — '+c.name;sel.appendChild(o);}
});
}
function applyCdBar(){
var cdKey=document.getElementById('cdBarSize').value;
var svc=document.getElementById('cdBarSvc').value;
var elev=parseInt(document.getElementById('cdBarElev').value)||3000;
if(!cdKey){alert('Select a conduit size');return;}
var cdInfo=CONDUIT_DB[cdKey];if(!cdInfo)return;
// Start raceway draw mode — conduits store as raceways with conduit flag
rwDrawService=svc;rwDrawElev=elev;
rwDrawMode='raceway';rwDrawSize=cdKey;rwDrawStart=null;
// Store conduit info in RACEWAY_DB temporarily for draw handler
if(!RACEWAY_DB[cdKey]){RACEWAY_DB[cdKey]={name:cdInfo.name,w:cdInfo.dn,h:cdInfo.dn,area:cdInfo.area,fillArea:cdInfo.fillArea,elev:elev,material:cdInfo.material,is:cdInfo.is,isConduit:true};}
var svcInfo=RW_SERVICES[svc]||RW_SERVICES.GEN;
document.getElementById('cMode').textContent='CONDUIT '+svcInfo.abbr+' | '+cdInfo.name+' | EL:'+elev+'mm — Click start (ORTHO '+(orthoMode?'ON':'OFF')+')';
}

function startRacewayDraw(sizeKey){
_showRwDrawPopup('raceway',sizeKey);
}
function startCtrayDraw(sizeKey){
_showRwDrawPopup('ctray',sizeKey);
}
function _showRwDrawPopup(mode,sizeKey){
cancelAllModes();
var isCT=mode==='ctray';
var mappedKey=isCT&&CTRAY_SIZE_MAP&&CTRAY_SIZE_MAP[sizeKey]?CTRAY_SIZE_MAP[sizeKey]:sizeKey;
var info=isCT?CTRAY_DB[mappedKey]:RACEWAY_DB[sizeKey||'RW_100x40'];
var defElev=isCT?(info?info.elev||3000:3000):(info?info.elev||0:0);
var existing=document.getElementById('rwDrawPop');if(existing)existing.remove();
var pop=document.createElement('div');pop.id='rwDrawPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #333;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:380px;max-height:85vh;overflow-y:auto;';
var h='<div style="background:#333;color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;font-weight:700;font-size:0.85rem">'+(isCT?'\u23A3 Cable Tray':'\u23A3 Raceway')+' Draw: '+(info?info.name:sizeKey)+'</div>';
h+='<div style="padding:12px">';
h+='<div style="font-size:0.65rem;color:#666;margin-bottom:8px">'+(info?info.w+'\u00D7'+info.h+'mm | '+(info.material||info.type||''):sizeKey)+'</div>';
h+='<div style="margin-bottom:10px"><label style="font-size:0.72rem;font-weight:700;color:#333">\u26A1 Service Type:</label>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:4px">';
Object.keys(RW_SERVICES).forEach(function(k){
var s=RW_SERVICES[k];
h+='<label style="display:flex;align-items:center;gap:4px;padding:4px 6px;border:2px solid '+(k==='GEN'?s.col:'#eee')+';border-radius:5px;cursor:pointer;font-size:0.68rem;background:'+(k==='GEN'?s.fill:'#fff')+'" onclick="this.parentElement.querySelectorAll(\'label\').forEach(function(l){l.style.borderColor=\'#eee\';l.style.background=\'#fff\'});this.style.borderColor=\''+s.col+'\';this.style.background=\''+s.fill+'\'">';
h+='<input type="radio" name="rwDrawSvc" value="'+k+'"'+(k==='GEN'?' checked':'')+' style="width:12px;height:12px">';
h+='<span style="width:10px;height:10px;border-radius:2px;background:'+s.col+';flex-shrink:0"></span>';
h+='<span style="font-weight:600;color:'+s.col+'">'+s.name+'</span></label>';
});
h+='</div></div>';
h+='<div style="margin-bottom:10px;display:flex;gap:8px;align-items:center">';
h+='<label style="font-size:0.7rem;font-weight:600">Elevation (mm):</label>';
h+='<input id="rwDrawElev" type="number" value="'+defElev+'" min="0" max="30000" step="50" style="padding:4px;width:80px;font-size:0.75rem;border:1px solid #999;border-radius:4px"></div>';
// Finish & Thickness (cable tray only)
if(isCT){
var ctThickOpts=(info&&info.t)?info.t:[1.6,2.0,2.5];
h+='<div style="margin-bottom:10px;display:flex;gap:10px;flex-wrap:wrap;align-items:end;background:#ECEFF1;padding:8px;border-radius:6px">';
h+='<div><label style="font-size:0.65rem;font-weight:700;color:#37474F">Thickness (mm)</label><br>';
h+='<select id="rwDrawThick" style="padding:4px;font-size:0.72rem;border:1px solid #546E7A;border-radius:4px">';
ctThickOpts.forEach(function(t){h+='<option value="'+t+'">'+t+' mm</option>';});
h+='</select></div>';
h+='<div><label style="font-size:0.65rem;font-weight:700;color:#37474F">Finish</label><br>';
h+='<select id="rwDrawFinish" style="padding:4px;font-size:0.72rem;border:1px solid #546E7A;border-radius:4px">';
if(typeof CTRAY_FINISHES!=='undefined')CTRAY_FINISHES.forEach(function(f){h+='<option value="'+f+'"'+(f.indexOf('HDG')===0?' selected':'')+'>'+f+'</option>';});
h+='</select></div>';
h+='<div style="font-size:0.55rem;color:#78909C;max-width:200px">Std lengths: 2500/3000mm | IEC 61537 certified for electrical continuity & impact</div>';
h+='</div>';
}
h+='<div style="display:flex;gap:6px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'rwDrawPop\').remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
h+='<button onclick="_confirmRwDraw(\''+mode+'\',\''+(isCT?mappedKey:(sizeKey||'RW_100x40'))+'\')" style="padding:5px 14px;background:#333;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">\u23A3 Start Drawing</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}
function _confirmRwDraw(mode,sizeKey){
var pop=document.getElementById('rwDrawPop');
var svc='GEN';
if(pop){var checked=pop.querySelector('input[name="rwDrawSvc"]:checked');if(checked)svc=checked.value;}
var elev=parseInt(document.getElementById('rwDrawElev')?.value)||0;
var ctThick=parseFloat(document.getElementById('rwDrawThick')?.value)||2.0;
var ctFinish=document.getElementById('rwDrawFinish')?.value||'HDG';
pop?.remove();
var isCT=mode==='ctray';
rwDrawService=svc;
rwDrawElev=elev;
window._ctDrawThick=ctThick;
window._ctDrawFinish=ctFinish;
var svcInfo=RW_SERVICES[svc]||RW_SERVICES.GEN;
if(isCT){
rwDrawMode='ctray';ctDrawSize=sizeKey;rwDrawStart=null;
var ctInfo=CTRAY_DB[sizeKey];
document.getElementById('cMode').textContent='CABLE TRAY '+svcInfo.name+' | '+(ctInfo?ctInfo.name:sizeKey)+' EL:'+elev+'mm: Click start (ORTHO '+(orthoMode?'ON':'OFF')+') | ESC finish.';
}else{
rwDrawMode='raceway';rwDrawSize=sizeKey;rwDrawStart=null;
var rwInfo=RACEWAY_DB[sizeKey];
document.getElementById('cMode').textContent='RACEWAY '+svcInfo.name+' | '+(rwInfo?rwInfo.name:sizeKey)+' EL:'+elev+'mm: Click start (ORTHO '+(orthoMode?'ON':'OFF')+') | ESC finish.';
}
}

// Called from canvas click when rwDrawMode is active
function handleRacewayClick(wx,wy){
if(!rwDrawMode)return false;
if(!rwDrawStart){
// V9.25: Snap to nearest JBox port — prefer FREE, but allow OCCUPIED too
// This lets user start raceway from any JBox connector
var _snapJB=null,_snapPort=null,_snapDist=55;
var _snapJB2=null,_snapPort2=null,_snapDist2=55; // Fallback: occupied ports
EL_JBOXES.forEach(function(jb){
var d=Math.sqrt((jb.x-wx)**2+(jb.y-wy)**2);
if(d<55&&jb.ports){
  // Calculate which port direction is closest to click relative to JBox center
  var clickAngle=Math.atan2(wy-jb.y,wx-jb.x);
  jb.ports.forEach(function(p){
    var angDiff=Math.abs(clickAngle-p.angle);if(angDiff>Math.PI)angDiff=2*Math.PI-angDiff;
    var portScore=d+angDiff*20; // Weight: distance + angle alignment
    if(!p.occupied&&portScore<_snapDist){
      _snapJB=jb;_snapPort=p;_snapDist=portScore;
    }
    if(p.occupied&&portScore<_snapDist2){
      _snapJB2=jb;_snapPort2=p;_snapDist2=portScore;
    }
  });
}
});
// Use free port first, fall back to occupied port
if(!_snapJB&&_snapJB2){_snapJB=_snapJB2;_snapPort=_snapPort2;}
if(_snapJB&&_snapPort){
// V9.23: Use getJBoxPortPos for exact match with visual drawing
var _snapPos=getJBoxPortPos(_snapJB,_snapPort.dir);
rwDrawStart={x:_snapPos.x,y:_snapPos.y,_fromJB:_snapJB.id,_fromPort:_snapPort.dir};
if(!_snapPort.occupied)_snapPort.occupied=true;
document.getElementById('cMode').textContent='📌 Start from '+_snapJB.tag+' port '+_snapPort.dir+' — Click end point | ESC cancel';
}else{
rwDrawStart={x:wx,y:wy};
document.getElementById('cMode').textContent=(rwDrawMode==='raceway'?'RACEWAY':'CABLE TRAY')+': Click end point (ORTHO '+(orthoMode?'ON':'OFF')+') | ESC cancel';
}
return true;
}
// Second click = complete segment — APPLY ORTHO SNAP
var endPt=applyOrtho(rwDrawStart.x,rwDrawStart.y,wx,wy);
svU();
var seg={
id:Date.now()+Math.random()*1000,
start:{x:rwDrawStart.x,y:rwDrawStart.y},
end:{x:endPt.x,y:endPt.y},
tag:(rwDrawMode==='raceway'?'RW':'CT')+'-'+String(elIdCounter++).padStart(2,'0')
};
// Calculate length
var dx=endPt.x-rwDrawStart.x,dy=endPt.y-rwDrawStart.y;
var lenPx=Math.sqrt(dx*dx+dy*dy);
seg.length=Math.round(lenPx/ppm*1000); // mm
seg._angle=Math.atan2(dy,dx);

if(rwDrawMode==='raceway'){
var rwInfo=RACEWAY_DB[rwDrawSize];
seg.rwType=rwDrawSize;
seg.width=rwInfo?rwInfo.w:100;
seg.height=rwInfo?rwInfo.h:40;
seg.sizeName=rwInfo?rwInfo.name:rwDrawSize;
seg.elev=rwDrawElev||(rwInfo?rwInfo.elev||0:0);
seg.service=rwDrawService||'GEN';
EL_RACEWAYS.push(seg);
// Auto-create junction box at start if connecting to existing raceway
autoCreateJunction(rwDrawStart.x,rwDrawStart.y,'raceway',seg);
autoCreateJunction(endPt.x,endPt.y,'raceway',seg);
}else{
// Map CT_xxxxx to actual CTRAY_DB key (find best match)
var ctKey=ctDrawSize;
var ctInfo=CTRAY_DB[ctKey];
if(!ctInfo){
// Try to find matching width from available keys
var ctW=parseInt(ctDrawSize.split('_')[1])||200;
var ctH=parseInt((ctDrawSize.split('x')[1]||'').replace(/[^0-9]/g,''))||50;
var bestCtKey=Object.keys(CTRAY_DB).find(function(k){return CTRAY_DB[k].w===ctW;});
if(bestCtKey){ctKey=bestCtKey;ctInfo=CTRAY_DB[bestCtKey];}
}
seg.rwType=ctKey;
seg.width=ctInfo?ctInfo.w:200;
seg.height=ctInfo?ctInfo.h:50;
seg.sizeName=ctInfo?ctInfo.name:ctDrawSize;
seg.elev=rwDrawElev||(ctInfo?ctInfo.elev||3000:3000);
seg.service=rwDrawService||'GEN';
seg.thickness=window._ctDrawThick||2.0;
seg.finish=window._ctDrawFinish||'HDG';
EL_CTRAYS.push(seg);
autoCreateJunction(rwDrawStart.x,rwDrawStart.y,'ctray',seg);
autoCreateJunction(endPt.x,endPt.y,'ctray',seg);
}

// V9.23: AUTO-CHAIN — After each segment, continue from endpoint.
// JBox is placed at every turn/endpoint. User just clicks next endpoint.
// Right-click or ESC stops drawing.
seg._prevElev=seg.elev||3000;
// Find the JBox that was just created at the end point
var _chainJB=null;
EL_JBOXES.forEach(function(j){
  if(Math.sqrt((j.x-endPt.x)**2+(j.y-endPt.y)**2)<35)_chainJB=j;
});
if(_chainJB){
  // V9.25: Find best port — prefer free, but allow occupied for branching
  var _chainPort=null;
  var _chainOccPort=null;
  if(_chainJB.ports){
    // Calculate direction from jbox to endpoint for best port selection
    var _segDir=Math.atan2(endPt.y-rwDrawStart.y,endPt.x-rwDrawStart.x);
    // Opposite direction = likely continuation direction
    var _contDir=_segDir+Math.PI;
    var _bestFreeDiff=999,_bestOccDiff=999;
    _chainJB.ports.forEach(function(p){
      var angDiff=Math.abs(_contDir-p.angle);if(angDiff>Math.PI)angDiff=2*Math.PI-angDiff;
      if(!p.occupied&&angDiff<_bestFreeDiff){_bestFreeDiff=angDiff;_chainPort=p;}
      if(p.occupied&&angDiff<_bestOccDiff){_bestOccDiff=angDiff;_chainOccPort=p;}
    });
    // If no free port, try any free port
    if(!_chainPort)_chainJB.ports.forEach(function(p){if(!p.occupied&&!_chainPort)_chainPort=p;});
  }
  if(_chainPort){
    var _cpPos=getJBoxPortPos(_chainJB,_chainPort.dir);
    rwDrawStart={x:_cpPos.x,y:_cpPos.y,_fromJB:_chainJB.id,_fromPort:_chainPort.dir};
    document.getElementById('cMode').textContent='📌 Chained from '+_chainJB.tag+' port '+_chainPort.dir+' — Click next endpoint | Right-click/ESC stop';
  }else if(_chainOccPort){
    // V9.25: All ports occupied — still allow chain from occupied port
    var _cpPos2=getJBoxPortPos(_chainJB,_chainOccPort.dir);
    rwDrawStart={x:_cpPos2.x,y:_cpPos2.y,_fromJB:_chainJB.id,_fromPort:_chainOccPort.dir};
    document.getElementById('cMode').textContent='📌 Chained from '+_chainJB.tag+' (shared port '+_chainOccPort.dir+') — Click next endpoint | Right-click/ESC stop';
  }else{
    rwDrawStart={x:endPt.x,y:endPt.y};
    document.getElementById('cMode').textContent='▶ Continue from endpoint — Click next point | Right-click/ESC stop';
  }
}else{
  // No JBox found, just chain from endpoint
  rwDrawStart={x:endPt.x,y:endPt.y};
  document.getElementById('cMode').textContent='▶ Continue drawing — Click next endpoint | Right-click/ESC stop';
}
draw();
document.getElementById('cMode').textContent='✅ '+seg.tag+' | '+seg.sizeName+' | L:'+seg.length+'mm placed — Click start of next segment or ESC';
return true;
}

// ═══ AUTO-CREATE JUNCTION — NO BENDS (Only Tee/Cross/Straight) ═══
// V9.22: Raceways/CTrays have NO bends. Only Tee (3-way) and Cross (4-way).
// 2-way connections get a straight coupler junction (no bend fitting).
// JBox auto-sizes to biggest connector. Ports track occupied/free.
function autoCreateJunction(px,py,mode,newSeg){
// V9.23: ALWAYS create JBox at EVERY endpoint — not just at intersections
// mode = 'raceway' | 'ctray' | 'trunk'
var searchArr=mode==='raceway'?EL_RACEWAYS:(mode==='trunk'?(typeof EL_CEILTRUNKS!=='undefined'?EL_CEILTRUNKS:[]):EL_CTRAYS);
var snapDist=40; // V9.24: Increased for larger JBoxes
// Check if a JBox already exists at this point
var existingJB=null;
EL_JBOXES.forEach(function(j){
  if(Math.sqrt((j.x-px)**2+(j.y-py)**2)<snapDist)existingJB=j;
});
// Find other segments that meet at this point
var connected=[];
searchArr.forEach(function(seg){
if(seg.id===newSeg.id)return;
var ds=Math.sqrt((seg.start.x-px)**2+(seg.start.y-py)**2);
var de=Math.sqrt((seg.end.x-px)**2+(seg.end.y-py)**2);
if(ds<snapDist)connected.push({seg:seg,end:'start'});
else if(de<snapDist)connected.push({seg:seg,end:'end'});
});
// If JBox already exists at this location, update it with new segment
if(existingJB){
  // Add new segment to existing JBox
  if(!existingJB.connectedSegs)existingJB.connectedSegs=[];
  if(existingJB.connectedSegs.indexOf(newSeg.id)===-1)existingJB.connectedSegs.push(newSeg.id);
  existingJB._segCount=(existingJB.connectedSegs||[]).length;
  // V9.25: Search ALL segment arrays for connected segments (not just current mode)
  var _allSegArrays=[EL_RACEWAYS,EL_CTRAYS];
  if(typeof EL_CEILTRUNKS!=='undefined')_allSegArrays.push(EL_CEILTRUNKS);
  var allW=[newSeg.width||100];
  var allTH=[newSeg.height||40];
  (existingJB.connectedSegs||[]).forEach(function(sid){
    _allSegArrays.forEach(function(arr){
      var s=arr.find(function(r){return r.id===sid;});
      if(s){allW.push(s.width||100);allTH.push(s.height||40);}
    });
  });
  var bigW=Math.max.apply(null,allW);
  // V9.25: JBox width = max(all connected widths) + 50mm (strict rule)
  var newJbW=bigW+50;
  // For wider raceways, ensure proportionally larger JBox
  if(bigW>=300)newJbW=Math.max(newJbW,bigW+75);
  if(bigW>=600)newJbW=Math.max(newJbW,bigW+100);
  newJbW=Math.max(bigW+50,Math.min(800,newJbW));
  // JBOX_DB lookup for proper standard size (only if larger than calculated)
  var upBestKey=null;
  if(typeof JBOX_DB!=='undefined'){
    Object.keys(JBOX_DB).forEach(function(k){
      var jbd=JBOX_DB[k];
      if(jbd.w>=newJbW&&(!upBestKey||jbd.w<JBOX_DB[upBestKey].w))upBestKey=k;
    });
  }
  if(upBestKey&&JBOX_DB[upBestKey].w>=newJbW)newJbW=JBOX_DB[upBestKey].w;
  // V9.25: ALWAYS resize to accommodate new larger raceway (not just keep old size)
  existingJB.width=newJbW;
  // V9.25: Depth = max(all connected tray heights)
  var maxTrayH=Math.max.apply(null,allTH);
  existingJB.trayHeight=maxTrayH;
  existingJB.trayWidth=bigW;
  existingJB.trayDepth=Math.max(40,maxTrayH);
  // V9.25: JBox is SQUARE in plan — height = width
  existingJB.height=existingJB.width;
  existingJB.sizeLabel=existingJB.width+'\u00D7'+existingJB.trayDepth+'mm';
  console.log('V9.25: JBox '+existingJB.tag+' auto-resized to '+existingJB.sizeLabel+' (max raceway: '+bigW+'mm, depth: '+existingJB.trayDepth+'mm)');
  // Update junction type
  var segCnt=existingJB._segCount||1;
  if(segCnt>=4)existingJB.juncType='4-Way Cross';
  else if(segCnt===3)existingJB.juncType='3-Way Tee';
  else if(segCnt===2)existingJB.juncType='2-Way Through';
  else existingJB.juncType='End Box';
  // Assign new segment to nearest free port
  var segAngle;
  var dS2=Math.sqrt((newSeg.start.x-px)**2+(newSeg.start.y-py)**2);
  var dE2=Math.sqrt((newSeg.end.x-px)**2+(newSeg.end.y-py)**2);
  if(dS2<dE2){segAngle=Math.atan2(newSeg.end.y-newSeg.start.y,newSeg.end.x-newSeg.start.x);}
  else{segAngle=Math.atan2(newSeg.start.y-newSeg.end.y,newSeg.start.x-newSeg.end.x);}
  if(existingJB.ports){
    var bp2=null,bd2=999;
    existingJB.ports.forEach(function(p){
      if(p.occupied)return;
      var diff=Math.abs(segAngle-p.angle);if(diff>Math.PI)diff=2*Math.PI-diff;
      if(diff<bd2){bd2=diff;bp2=p;}
    });
    if(bp2){bp2.occupied=true;bp2.segId=newSeg.id;}
  }
  return existingJB;
}
// Remove old JBox at this position (if smaller/outdated)
EL_JBOXES=EL_JBOXES.filter(function(j){return Math.sqrt((j.x-px)**2+(j.y-py)**2)>=snapDist;});
var allSegs=[newSeg].concat(connected.map(function(c){return c.seg;}));
var cnt=allSegs.length;
var angles=allSegs.map(function(seg){
var dx2,dy2;
var dStart=Math.sqrt((seg.start.x-px)**2+(seg.start.y-py)**2);
var dEnd=Math.sqrt((seg.end.x-px)**2+(seg.end.y-py)**2);
if(dStart<dEnd){dx2=seg.end.x-seg.start.x;dy2=seg.end.y-seg.start.y;}
else{dx2=seg.start.x-seg.end.x;dy2=seg.start.y-seg.end.y;}
return Math.atan2(dy2,dx2);
});
// V9.23: Junction type — NO BENDS (only end box, straight, tee, cross)
var juncType='End Box';
if(cnt>=4){juncType='4-Way Cross';}
else if(cnt===3){juncType='3-Way Tee';}
else if(cnt===2){juncType='2-Way Through';}
else{juncType='End Box';}
// V9.24: JBox size = biggest connector width + 50mm clearance (min)
// Rule: Raceway 100×40 → JBox 150×40 minimum (50mm wider than widest connector)
// This is the MINIMUM — JBox can be larger, never smaller
var sizes=allSegs.map(function(s){return s.width||100;});
var maxW=Math.max.apply(null,sizes);
var trayH=Math.max.apply(null,allSegs.map(function(s){return s.height||40;}));
// V9.24: JBox width = raceway width + 50mm MINIMUM (STRICTLY ENFORCED)
var jbW=maxW+50; // e.g. 100mm RW → 150mm JBox width
var jbH=Math.max(40,trayH); // Depth = raceway height (min 40mm)
// Use JBOX_DB for proper standard sizes — only if LARGER than minimum
var bestJBKey=null;
if(typeof JBOX_DB!=='undefined'){
  Object.keys(JBOX_DB).forEach(function(k){
    var jbd=JBOX_DB[k];
    if(jbd.w>=jbW&&(!bestJBKey||jbd.w<JBOX_DB[bestJBKey].w))bestJBKey=k;
  });
}
if(bestJBKey&&JBOX_DB[bestJBKey].w>=jbW){jbW=JBOX_DB[bestJBKey].w;}
// For cable trays, use jbW from CTRAY_DB if specified and larger
if(mode==='ctray'&&typeof CTRAY_DB!=='undefined'){
  allSegs.forEach(function(s){
    var cInfo=CTRAY_DB[s.rwType];
    if(cInfo&&cInfo.jbW&&cInfo.jbW>jbW)jbW=cInfo.jbW;
  });
}
// For wider raceways, ensure proportionally larger JBox
if(maxW>=300)jbW=Math.max(jbW,maxW+75);
if(maxW>=600)jbW=Math.max(jbW,maxW+100);
// V9.24: STRICT MINIMUM — always at least raceway width + 50mm, max 800
jbW=Math.max(maxW+50,Math.min(800,jbW));
jbH=Math.max(40,trayH);
// V9.24: Plan view dimensions — JBox is SQUARE in plan with side = jbW
// (junction boxes are square metal boxes viewed from top)
var jbPlanW=jbW; // Plan width = jbW
var jbPlanH=jbW; // Plan height = jbW (square in plan view)
// Check for elevation changes
var elevs=allSegs.map(function(s){return s.elev||0;});
var uniqueElevs=[]; elevs.forEach(function(e){if(uniqueElevs.indexOf(e)===-1)uniqueElevs.push(e);});
var hasElevChange=uniqueElevs.length>1;
var elevFrom=Math.min.apply(null,uniqueElevs),elevTo=Math.max.apply(null,uniqueElevs);
// Create JBox with 4-port system
var jbType=mode==='ctray'?'ctray':(mode==='trunk'?'ceiltrunk':'raceway');
// V9.24: JBox plan dimensions: width × width (square in plan), depth = trayH
// Label shows: width × depth (e.g., "150×40mm" for 100×40 raceway)
var jb={
id:Date.now()+Math.random()*500,
tag:'JB-'+String(elIdCounter++).padStart(2,'0'),
x:px,y:py,
width:jbPlanW,height:jbPlanH,trayDepth:jbH,trayHeight:trayH,trayWidth:maxW,
type:jbType,
juncType:juncType,
sizeLabel:jbPlanW+'\u00D7'+jbH+'mm',
service:newSeg.service||'GEN',
elev:newSeg.elev||3000,
finish:newSeg.finish||'HDG',
connectedSegs:allSegs.map(function(s){return s.id;}),
ports:[
{dir:'top',angle:-Math.PI/2,occupied:false,segId:null},
{dir:'right',angle:0,occupied:false,segId:null},
{dir:'bottom',angle:Math.PI/2,occupied:false,segId:null},
{dir:'left',angle:Math.PI,occupied:false,segId:null}
],
_segCount:cnt,_angles:angles,_anglesDeg:angles.map(function(a){return Math.round(a*180/Math.PI);}),
_hasElevChange:hasElevChange,
_elevFrom:elevFrom,_elevTo:elevTo,_elevDiff:hasElevChange?Math.abs(elevTo-elevFrom):0
};
// Assign each segment to nearest unoccupied port
allSegs.forEach(function(seg){
var segAngle2;
var dS3=Math.sqrt((seg.start.x-px)**2+(seg.start.y-py)**2);
var dE3=Math.sqrt((seg.end.x-px)**2+(seg.end.y-py)**2);
if(dS3<dE3){segAngle2=Math.atan2(seg.end.y-seg.start.y,seg.end.x-seg.start.x);}
else{segAngle2=Math.atan2(seg.start.y-seg.end.y,seg.start.x-seg.end.x);}
var bestPort3=null,bestDiff3=999;
jb.ports.forEach(function(p){
if(p.occupied)return;
var diff=Math.abs(segAngle2-p.angle);if(diff>Math.PI)diff=2*Math.PI-diff;
if(diff<bestDiff3){bestDiff3=diff;bestPort3=p;}
});
if(bestPort3){bestPort3.occupied=true;bestPort3.segId=seg.id;}
});
EL_JBOXES.push(jb);
// Mark elevation transitions
if(hasElevChange){
  allSegs.forEach(function(seg){
    var segElev=seg.elev||0;
    var otherElev=allSegs.reduce(function(oe,s){
      if(s.id!==seg.id&&(s.elev||0)!==segElev)oe=s.elev||0;return oe;},segElev);
    if(otherElev!==segElev){
      seg._elevTransition={from:segElev,to:otherElev,dir:otherElev>segElev?'up':'down',diff:Math.abs(otherElev-segElev)};
    }
  });
}
return jb;
}

// Cancel raceway/ctray drawing
function cancelRacewayDraw(){
rwDrawMode=null;rwDrawStart=null;
draw();
document.getElementById('cMode').textContent='Raceway/Cable tray drawing ended.';
}

// ═══ CIRCUIT MANAGEMENT PANEL (Manual reassignment + Diversity) ═══
function showCircuitManager(){
if(EL_CIRCUITS.length===0){autoLoopCircuits();}
var ex=document.getElementById('cktMgrPop');if(ex)ex.remove();
var m=document.createElement('div');m.id='cktMgrPop';
m.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.35);z-index:100001;max-height:92vh;overflow:hidden;min-width:800px;max-width:960px;width:95%;';
var h='<div style="background:linear-gradient(135deg,#1A237E,#283593);color:#fff;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;">';
h+='<div><div style="font-weight:700;font-size:0.95rem;">Circuit Manager \u2014 Looping, DB Assignment & Diversity</div>';
h+='<div style="font-size:0.6rem;opacity:0.85;">UPS/RAW/LTG circuits isolated | Wire: LTG=1.5mm\u00B2, UPS/RAW=2.5mm\u00B2</div></div>';
h+='<div><button onclick="autoLoopCircuits();showCircuitManager();" style="padding:4px 10px;background:#4CAF50;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.65rem;font-weight:700;margin-right:4px">\uD83D\uDD04 Re-Loop</button>';
h+='<button onclick="document.getElementById(\'cktMgrPop\').remove();showCircuitReassignManager();" style="padding:4px 10px;background:#0D47A1;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.65rem;font-weight:700;margin-right:4px">\u{1F500} Reassign DB\u2194DB</button>';
h+='<button onclick="applyDiversityAuto()" style="padding:4px 10px;background:#FF9800;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.65rem;font-weight:700;margin-right:4px">\uD83C\uDFB2 Auto Diversity</button>';
h+='<button onclick="exportCircuitSchedulePDF()" style="padding:4px 10px;background:#B71C1C;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.65rem;font-weight:700;margin-right:4px">\uD83D\uDCC4 PDF</button>';
h+='<button onclick="exportCircuitScheduleXLSX()" style="padding:4px 10px;background:#1B5E20;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.65rem;font-weight:700;margin-right:4px">\uD83D\uDCCA Excel</button>';
h+='<button onclick="document.getElementById(\'cktMgrPop\').remove()" style="background:none;border:2px solid rgba(255,255,255,0.5);color:#fff;border-radius:50%;width:28px;height:28px;cursor:pointer;font-size:1rem;">\u2715</button></div></div>';
h+='<div style="padding:12px;overflow-y:auto;max-height:calc(92vh - 60px);">';

// Summary + Primary/Secondary classification
var totalW=0,totalDiv=0;
var dbGroups={};
var _totalDBPrimary=0,_totalSWPrimary=0,_totalSecondary=0;
EL_CIRCUITS.forEach(function(c){
totalW+=c.totalWatts;
totalDiv+=c.totalWatts*(c._diversity||1.0);
if(!dbGroups[c.dbTag])dbGroups[c.dbTag]={sys:c.sys,watts:0,divWatts:0,ckts:[]};
dbGroups[c.dbTag].watts+=c.totalWatts;
dbGroups[c.dbTag].divWatts+=c.totalWatts*(c._diversity||1.0);
dbGroups[c.dbTag].ckts.push(c);
// Classify: first socket = Primary, rest = Secondary
var isLightCkt=false;
if(c.sockets&&c.sockets.length>0){
  var firstSkId=c.sockets[0];
  var firstSk=EL_SOCKETS.find(function(s){return s.id===firstSkId||s.id===parseInt(firstSkId);});
  if(firstSk&&LIGHT_DB[firstSk.skType])isLightCkt=true;
}
c._isLightCkt=isLightCkt;
c._dbPrimary=isLightCkt?0:1;
c._swPrimary=isLightCkt?1:0;
c._secondary=Math.max(0,(c.sockets?c.sockets.length:0)-1);
_totalDBPrimary+=c._dbPrimary;
_totalSWPrimary+=c._swPrimary;
_totalSecondary+=c._secondary;
});
h+='<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">';
h+='<div style="background:#E8EAF6;border-left:3px solid #1A237E;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">Total Circuits</div><div style="font-weight:700;color:#1A237E;">'+EL_CIRCUITS.length+'</div></div>';
h+='<div style="background:#E8EAF6;border-left:3px solid #1A237E;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">Connected Load</div><div style="font-weight:700;color:#1A237E;">'+(totalW/1000).toFixed(1)+' kW</div></div>';
h+='<div style="background:#FFF3E0;border-left:3px solid #FF9800;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">After Diversity</div><div style="font-weight:700;color:#FF9800;">'+(totalDiv/1000).toFixed(1)+' kW</div></div>';
h+='<div style="background:#E8F5E9;border-left:3px solid #4CAF50;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">DBs</div><div style="font-weight:700;color:#4CAF50;">'+Object.keys(dbGroups).length+'</div></div>';
h+='</div>';
// Primary/Secondary summary cards
h+='<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">';
h+='<div style="background:#E3F2FD;border-left:3px solid #0D47A1;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">DB-Controlled Primary</div><div style="font-weight:700;color:#0D47A1;">'+_totalDBPrimary+' pts</div><div style="font-size:0.48rem;color:#999">Direct from DB (power)</div></div>';
h+='<div style="background:#FFF3E0;border-left:3px solid #E65100;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">Switch-Controlled Primary</div><div style="font-weight:700;color:#E65100;">'+_totalSWPrimary+' pts</div><div style="font-size:0.48rem;color:#999">Switch \u2192 first fixture (lighting)</div></div>';
h+='<div style="background:#F3E5F5;border-left:3px solid #6A1B9A;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">Secondary Points</div><div style="font-weight:700;color:#6A1B9A;">'+_totalSecondary+' pts</div><div style="font-size:0.48rem;color:#999">Daisy-chain (socket\u2192socket)</div></div>';
h+='<div style="background:#ECEFF1;border-left:3px solid #455A64;border-radius:4px;padding:6px 10px;"><div style="font-size:0.55rem;color:#666;">Total Points</div><div style="font-weight:700;color:#455A64;">'+(_totalDBPrimary+_totalSWPrimary+_totalSecondary)+' pts</div></div>';
h+='</div>';

// Circuit table per DB
Object.keys(dbGroups).forEach(function(dbTag){
var grp=dbGroups[dbTag];
var sysInfo=ELEC_SYS[grp.sys]||{col:'#333',name:grp.sys};
h+='<div style="margin-top:8px;font-weight:700;font-size:0.8rem;color:'+sysInfo.col+';">\uD83D\uDD32 '+dbTag+' \u2014 '+sysInfo.name+' ('+grp.ckts.length+' circuits, '+(grp.watts/1000).toFixed(1)+' kW)</div>';
h+='<table style="width:100%;border-collapse:collapse;font-size:0.63rem;margin-top:4px;">';
h+='<thead><tr style="background:'+sysInfo.col+';color:#fff;">';
h+='<th style="padding:4px;border:1px solid #666;">Circuit</th><th style="padding:4px;border:1px solid #666;">Phase</th>';
h+='<th style="padding:4px;border:1px solid #666;" title="DB-Controlled Primary">Pri(DB)</th>';
h+='<th style="padding:4px;border:1px solid #666;" title="Switch-Controlled Primary">Pri(SW)</th>';
h+='<th style="padding:4px;border:1px solid #666;" title="Secondary (daisy-chain)">Sec</th>';
h+='<th style="padding:4px;border:1px solid #666;">Total</th><th style="padding:4px;border:1px solid #666;">Load (W)</th>';
h+='<th style="padding:4px;border:1px solid #666;">Wire</th><th style="padding:4px;border:1px solid #666;">MCB</th>';
h+='<th style="padding:4px;border:1px solid #666;">Diversity</th><th style="padding:4px;border:1px solid #666;">After Div (W)</th>';
h+='<th style="padding:4px;border:1px solid #666;">Move to DB</th>';
h+='</tr></thead><tbody>';
grp.ckts.forEach(function(c,i){
var rule=CIRCUIT_RULES[c.wire==='FR_1.5'?'lighting':'ups_5A']||{};
var bg=i%2===0?'#f9f9f9':'#fff';
var div=c._diversity||1.0;
var priDB=c._dbPrimary||0,priSW=c._swPrimary||0,sec=c._secondary||0;
h+='<tr style="background:'+bg+';">';
h+='<td style="padding:3px 4px;border:1px solid #ddd;font-weight:600;">'+c.loopTag+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;">'+c.phase+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;color:#0D47A1;font-weight:700;">'+priDB+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;color:#E65100;font-weight:700;">'+priSW+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;color:#6A1B9A;font-weight:700;">'+sec+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;">'+c.sockets.length+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;font-weight:700;">'+c.totalWatts+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;">'+((CABLE_DB[c.wire]||{}).name||c.wire)+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;">'+c.mcb+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;"><input type="number" value="'+div+'" min="0.1" max="1.0" step="0.05" style="width:50px;font-size:0.62rem;padding:1px;border:1px solid #ccc;border-radius:2px;" onchange="updateCktDiversity(\''+c.id+'\',this.value)"></td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;color:#FF9800;font-weight:700;">'+Math.round(c.totalWatts*div)+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;"><select style="font-size:0.58rem;padding:1px;border:1px solid #ccc;border-radius:2px;" onchange="shiftCircuitDB(\''+c.id+'\',this.value)">';
EL_DBS.forEach(function(db){h+='<option value="'+db.tag+'"'+(db.tag===dbTag?' selected':'')+'>'+db.tag+'</option>';});
h+='</select></td></tr>';
});
h+='</tbody></table>';
});
h+='</div>';
m.innerHTML=h;document.body.appendChild(m);
}

// ═══ CIRCUIT SCHEDULE EXPORT — PDF (jsPDF + autoTable) ═══
function exportCircuitSchedulePDF(){
if(typeof jspdf==='undefined'&&typeof window.jspdf==='undefined'){alert('jsPDF not loaded');return;}
var jsPDF2=(window.jspdf||jspdf).jsPDF;var doc=new jsPDF2('landscape');
var pName=typeof PROJECT_NAME!=='undefined'?PROJECT_NAME:(typeof _projName!=='undefined'?_projName:'');
var rev=typeof _boqRevision!=='undefined'?_boqRevision:'R0';
// Header
doc.setFontSize(12);doc.setTextColor(13,71,161);doc.text('MAARS TECH ENGINEERS',14,10);
doc.setFontSize(8);doc.setTextColor(80,80,80);doc.text(new Date().toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),283,10,{align:'right'});
doc.setFontSize(11);doc.setTextColor(0,0,0);doc.text('Circuit Schedule'+(pName?' — '+pName:''),14,17);
doc.setFontSize(7);doc.setTextColor(120,120,120);doc.text('Rev: '+rev,14,22);
// Build data grouped by DB
var dbGrp={};
EL_CIRCUITS.forEach(function(c){
  if(!dbGrp[c.dbTag])dbGrp[c.dbTag]={sys:c.sys,ckts:[]};
  dbGrp[c.dbTag].ckts.push(c);
});
var body=[];var grandW=0,grandDiv=0;
var dbKeys=Object.keys(dbGrp);
dbKeys.forEach(function(dbTag,di){
  var grp=dbGrp[dbTag];var sysInfo=ELEC_SYS[grp.sys]||{name:grp.sys};
  var dbW=0,dbDiv=0;
  grp.ckts.forEach(function(c){
    var div=c._diversity||1.0;
    body.push([dbTag,c.loopTag||'',c.phase||'',sysInfo.name||c.sys||'',c.sockets?c.sockets.length:0,c.totalWatts||0,(MCB_DB[c.mcb]||{}).name||c.mcb||'',(CABLE_DB[c.wire]||{}).name||c.wire||'',c.conduit||'',div.toFixed(2),Math.round((c.totalWatts||0)*div)]);
    dbW+=c.totalWatts||0;dbDiv+=(c.totalWatts||0)*div;
  });
  // Subtotal row
  body.push([{content:dbTag+' Subtotal ('+grp.ckts.length+' ckts)',colSpan:5,styles:{fontStyle:'bold',fillColor:[232,234,246]}},'',{content:dbW,styles:{fontStyle:'bold',fillColor:[232,234,246]}},'','','',{content:Math.round(dbDiv),styles:{fontStyle:'bold',fillColor:[232,234,246]}}]);
  grandW+=dbW;grandDiv+=dbDiv;
});
// Grand total
body.push([{content:'GRAND TOTAL ('+EL_CIRCUITS.length+' circuits)',colSpan:5,styles:{fontStyle:'bold',fillColor:[200,230,201]}},'',{content:grandW,styles:{fontStyle:'bold',fillColor:[200,230,201]}},'','','',{content:Math.round(grandDiv),styles:{fontStyle:'bold',fillColor:[200,230,201]}}]);
doc.autoTable({startY:24,head:[['DB','Circuit','Ph','System','Pts','Load (W)','MCB','Wire','Conduit','Diversity','After Div (W)']],body:body,theme:'striped',headStyles:{fillColor:[13,71,161],fontSize:5.5},styles:{fontSize:5,cellPadding:1.5},columnStyles:{0:{cellWidth:20},4:{halign:'center'},5:{halign:'right'},10:{halign:'right'}}});
// Footer on all pages
var pgCnt=doc.internal.getNumberOfPages();for(var pg=1;pg<=pgCnt;pg++){doc.setPage(pg);doc.setFontSize(6);doc.setTextColor(120,120,120);doc.text('Developed by MAARS TECH ENGINEERS | MEP Design Studio V9.22 | '+new Date().toLocaleDateString('en-IN'),148,doc.internal.pageSize.getHeight()-5,{align:'center'});doc.text('Page '+pg+'/'+pgCnt,283,doc.internal.pageSize.getHeight()-5,{align:'right'});}
doc.save('Circuit_Schedule_'+new Date().toISOString().slice(0,10)+'.pdf');
}

// ═══ CIRCUIT SCHEDULE EXPORT — Excel (SheetJS) ═══
function exportCircuitScheduleXLSX(){
if(typeof XLSX==='undefined'){alert('SheetJS (XLSX) not loaded');return;}
var pName=typeof PROJECT_NAME!=='undefined'?PROJECT_NAME:(typeof _projName!=='undefined'?_projName:'');
var rev=typeof _boqRevision!=='undefined'?_boqRevision:'R0';
var rows=[];
rows.push(['MAARS TECH ENGINEERS']);
rows.push(['Circuit Schedule'+(pName?' — '+pName:'')]);
rows.push(['Rev: '+rev,'','Date: '+new Date().toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric'})]);
rows.push([]);
rows.push(['DB','Circuit','Phase','System','Points','Load (W)','MCB','Wire','Conduit','Diversity','After Div (W)']);
var dbGrp={};
EL_CIRCUITS.forEach(function(c){
  if(!dbGrp[c.dbTag])dbGrp[c.dbTag]={sys:c.sys,ckts:[]};
  dbGrp[c.dbTag].ckts.push(c);
});
var grandW=0,grandDiv=0;
Object.keys(dbGrp).forEach(function(dbTag){
  var grp=dbGrp[dbTag];var sysInfo=ELEC_SYS[grp.sys]||{name:grp.sys};
  var dbW=0,dbDiv=0;
  grp.ckts.forEach(function(c){
    var div=c._diversity||1.0;
    rows.push([dbTag,c.loopTag||'',c.phase||'',sysInfo.name||c.sys||'',c.sockets?c.sockets.length:0,c.totalWatts||0,(MCB_DB[c.mcb]||{}).name||c.mcb||'',(CABLE_DB[c.wire]||{}).name||c.wire||'',c.conduit||'',div,Math.round((c.totalWatts||0)*div)]);
    dbW+=c.totalWatts||0;dbDiv+=(c.totalWatts||0)*div;
  });
  rows.push([dbTag+' Subtotal','','','',grp.ckts.length,dbW,'','','','',Math.round(dbDiv)]);
  grandW+=dbW;grandDiv+=dbDiv;
});
rows.push([]);
rows.push(['GRAND TOTAL','','','',EL_CIRCUITS.length,grandW,'','','','',Math.round(grandDiv)]);
rows.push([]);
rows.push(['Developed by MAARS TECH ENGINEERS | MEP Design Studio V9.22']);
var ws=XLSX.utils.aoa_to_sheet(rows);
ws['!cols']=[{wch:14},{wch:18},{wch:6},{wch:14},{wch:6},{wch:10},{wch:10},{wch:16},{wch:12},{wch:8},{wch:12}];
var wb=XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb,ws,'Circuit Schedule');
XLSX.writeFile(wb,'Circuit_Schedule_'+new Date().toISOString().slice(0,10)+'.xlsx');
}

// Update diversity for a circuit
function updateCktDiversity(cktId,val){
var c=EL_CIRCUITS.find(function(c){return c.id===cktId;});
if(c)c._diversity=parseFloat(val)||1.0;
}

// Shift circuit to different DB
function shiftCircuitDB(cktId,newDbTag){
svU();
var c=EL_CIRCUITS.find(function(c){return c.id===cktId;});
if(!c)return;
c.dbTag=newDbTag;
c.loopTag=newDbTag+'/'+c.phase+(c.phaseNo||c.cktNo);
// Update sockets
c.sockets.forEach(function(skId){
var sk=EL_SOCKETS.find(function(s){return s.id===skId||s.id===parseInt(skId);});
if(sk){sk._circuit=c.loopTag;sk._dbTag=newDbTag;}
});
draw();
}

// ═══ CIRCUIT REASSIGNMENT MANAGER — Move circuits between DBs, auto-recalculate ═══
function showCircuitReassignManager(){
if(EL_CIRCUITS.length===0){alert('No circuits exist. Run Auto-Loop first.');return;}
if(EL_DBS.length<2){alert('Need 2+ DBs for reassignment.');return;}
var ex=document.getElementById('cktReassignPop');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='cktReassignPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1000002;background:#fff;border:2px solid #0D47A1;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);font-family:Outfit;width:720px;max-height:90vh;overflow-y:auto';
var h='<div style="background:linear-gradient(135deg,#0D47A1,#1565C0);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<div><span style="font-weight:800;font-size:1rem">\u{1F504} Circuit Reassignment Manager</span><br>';
h+='<span style="font-size:0.62rem;opacity:0.85">Move circuits between DBs \u2192 Auto-Recalculate numbering &amp; schedules</span></div>';
h+='<button onclick="this.closest(\'#cktReassignPop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 12px;cursor:pointer;font-weight:700">\u2715</button></div>';
// DB summary cards
h+='<div style="padding:10px 16px;background:#E8EAF6;display:flex;gap:8px;flex-wrap:wrap">';
EL_DBS.forEach(function(db){
var dbInfo=DB_DB[db.dbType]||{};var ld=recalcDBLoad(db);
var is3P=dbInfo.type==='TPN'||dbInfo.type==='ETPN';
var mx=is3P?(dbInfo.ways||8)*3:(dbInfo.ways||8);
var pct=mx>0?Math.round(ld.usedWays/mx*100):0;
var col=pct>=100?'#C62828':pct>=80?'#E65100':'#2E7D32';
h+='<div style="flex:1;min-width:130px;background:#fff;border:2px solid '+col+';border-radius:8px;padding:6px;text-align:center">';
h+='<div style="font-weight:800;color:#1A237E;font-size:0.8rem">'+db.tag+'</div>';
h+='<div style="font-size:0.56rem;color:#666">'+(dbInfo.type||'SPN')+' '+(dbInfo.ways||8)+'-Way</div>';
h+='<div style="font-size:0.66rem;font-weight:700;color:'+col+'">'+ld.usedWays+'/'+mx+' MCBs</div>';
h+='<div style="height:3px;background:#eee;border-radius:2px;margin-top:2px"><div style="height:100%;width:'+Math.min(pct,100)+'%;background:'+col+';border-radius:2px"></div></div></div>';
});
h+='</div>';
// Circuit table with checkboxes and reassign dropdowns
h+='<div style="padding:10px 16px">';
h+='<table style="width:100%;border-collapse:collapse;font-size:0.64rem" id="cktReassignTbl">';
h+='<thead><tr style="background:#0D47A1;color:#fff">';
h+='<th style="padding:4px;border:1px solid #1565C0;width:26px"><input type="checkbox" id="craAll" onchange="document.querySelectorAll(\'.craChk\').forEach(function(c){c.checked=this.checked}.bind(this))"></th>';
h+='<th style="padding:4px;border:1px solid #1565C0">Circuit</th>';
h+='<th style="padding:4px;border:1px solid #1565C0">Current DB</th>';
h+='<th style="padding:4px;border:1px solid #1565C0">Ph</th>';
h+='<th style="padding:4px;border:1px solid #1565C0">Load</th>';
h+='<th style="padding:4px;border:1px solid #1565C0">Pts</th>';
h+='<th style="padding:4px;border:1px solid #1565C0">\u2192 Move To</th>';
h+='</tr></thead><tbody>';
EL_CIRCUITS.forEach(function(ckt,i){
var phC=ckt.phase==='R'?'#C62828':ckt.phase==='Y'?'#F9A825':'#1565C0';
h+='<tr style="background:'+(i%2===0?'#f9f9f9':'#fff')+'" id="craRow_'+ckt.id+'">';
h+='<td style="padding:3px;border:1px solid #eee;text-align:center"><input type="checkbox" class="craChk" data-cktid="'+ckt.id+'"></td>';
h+='<td style="padding:3px 5px;border:1px solid #eee;font-weight:700;color:#1A237E">'+ckt.loopTag+'</td>';
h+='<td style="padding:3px 5px;border:1px solid #eee">'+ckt.dbTag+'</td>';
h+='<td style="padding:3px;border:1px solid #eee;text-align:center;font-weight:700;color:'+phC+'">'+ckt.phase+'</td>';
h+='<td style="padding:3px;border:1px solid #eee;text-align:center;font-weight:700">'+ckt.totalWatts+'W</td>';
h+='<td style="padding:3px;border:1px solid #eee;text-align:center">'+ckt.sockets.length+'</td>';
h+='<td style="padding:3px;border:1px solid #eee"><select class="craSel" data-cktid="'+ckt.id+'" style="width:100%;padding:2px;font-size:0.62rem;border:1px solid #ccc;border-radius:3px">';
EL_DBS.forEach(function(db){h+='<option value="'+db.id+'"'+(ckt.dbId===db.id?' selected':'')+'>'+db.tag+'</option>';});
h+='</select></td></tr>';
});
h+='</tbody></table>';
h+='<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">';
h+='<button onclick="_craApplyAll()" style="flex:2;padding:10px;background:linear-gradient(135deg,#0D47A1,#1565C0);color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:800;font-size:0.82rem">\u{1F504} Apply &amp; Auto-Recalculate</button>';
h+='<button onclick="_craBulkMove()" style="flex:1;padding:10px;background:#FF9800;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:700;font-size:0.72rem">\u27A1 Bulk Move Checked</button>';
h+='<button onclick="this.closest(\'#cktReassignPop\').remove()" style="padding:10px 16px;background:#eee;border:1px solid #ccc;border-radius:8px;cursor:pointer;font-size:0.72rem">Cancel</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}

function _craApplyAll(){
svU();
document.querySelectorAll('.craSel').forEach(function(sel){
var cktId=sel.dataset.cktid;var newDbId=sel.value;
var ckt=EL_CIRCUITS.find(function(c){return c.id===cktId;});if(!ckt)return;
var newDB=EL_DBS.find(function(d){return d.id===newDbId;});if(!newDB)return;
if(ckt.dbId!==newDbId){
ckt.dbId=newDB.id;ckt.dbTag=newDB.tag;
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});if(sk)sk._dbTag=newDB.tag;
});
}
});
_craRecalcAll();
document.getElementById('cktReassignPop')?.remove();
document.getElementById('cMode').textContent='\u2705 Circuits reassigned \u2014 auto-recalculated all DB schedules';
}

function _craBulkMove(){
var checked=[];
document.querySelectorAll('.craChk:checked').forEach(function(cb){checked.push(cb.dataset.cktid);});
if(checked.length===0){alert('Check circuits to move first.');return;}
// Show quick DB picker
var h2='<div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1000003;background:#fff;border:2px solid #FF9800;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,0.4);padding:16px;font-family:Outfit;width:340px" id="craBulkPick">';
h2+='<div style="font-weight:800;font-size:0.85rem;color:#E65100;margin-bottom:10px">\u27A1 Move '+checked.length+' circuits to:</div>';
EL_DBS.forEach(function(db){
var dbInfo=DB_DB[db.dbType]||{};var ld=recalcDBLoad(db);
h2+='<button onclick="_craBulkExec(\''+db.id+'\');this.closest(\'#craBulkPick\').remove()" style="display:block;width:100%;margin-bottom:6px;padding:10px;background:#E8EAF6;border:2px solid #1A237E;border-radius:8px;cursor:pointer;text-align:left;font-family:Outfit">';
h2+='<span style="font-weight:800;color:#1A237E;font-size:0.8rem">'+db.tag+'</span>';
h2+='<span style="font-size:0.6rem;color:#666;margin-left:8px">'+(dbInfo.type||'SPN')+' '+(dbInfo.ways||8)+'-Way | '+ld.usedWays+' MCBs used</span></button>';
});
h2+='<button onclick="this.closest(\'#craBulkPick\').remove()" style="width:100%;padding:8px;background:#eee;border:1px solid #ccc;border-radius:6px;cursor:pointer;margin-top:4px">Cancel</button></div>';
document.body.insertAdjacentHTML('beforeend',h2);
window._craBulkChecked=checked;
}

function _craBulkExec(targetDbId){
svU();
var targetDB=EL_DBS.find(function(d){return d.id===targetDbId;});if(!targetDB)return;
var checked=window._craBulkChecked||[];
checked.forEach(function(cktId){
var ckt=EL_CIRCUITS.find(function(c){return c.id===cktId;});if(!ckt)return;
ckt.dbId=targetDB.id;ckt.dbTag=targetDB.tag;
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});if(sk)sk._dbTag=targetDB.tag;
});
});
_craRecalcAll();
document.getElementById('cktReassignPop')?.remove();
showCircuitReassignManager();
document.getElementById('cMode').textContent='\u2705 Moved '+checked.length+' circuits to '+targetDB.tag;
}

function _craRecalcAll(){
EL_DBS.forEach(function(db){_recalcLoopTags(db.id);});
EL_CIRCUITS.forEach(function(ckt){
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk){sk._circuit=ckt.loopTag;sk._phase=ckt.phase;sk._dbTag=ckt.dbTag;}
});
});
draw();
}

// ═══ HIDE / UNHIDE SYSTEM — Select, Select Similar + Hide, Unhide All ═══
var _hiddenSets={sockets:new Set(),dbs:new Set(),lvDevices:new Set(),
ducts:new Set(),pipes:new Set(),fixtures:new Set(),fittings:new Set(),
valves:new Set(),sprinklers:new Set(),vrfItems:new Set(),annotations:new Set(),
raceways:new Set(),jboxes:new Set(),texts:new Set()};
var _hiddenByType={};

function hideSelectedElements(){
hideQuickActions();
var hidden=0;
if(multiSel.elSockets&&multiSel.elSockets.length>0){multiSel.elSockets.forEach(function(sk){_hiddenSets.sockets.add(sk.id);hidden++;});}
if(multiSel.lvDevices&&multiSel.lvDevices.length>0){multiSel.lvDevices.forEach(function(d){_hiddenSets.lvDevices.add(d.id);hidden++;});}
if(multiSel.ducts&&multiSel.ducts.length>0){multiSel.ducts.forEach(function(d){_hiddenSets.ducts.add(d.id);hidden++;});}
if(multiSel.pipes&&multiSel.pipes.length>0){multiSel.pipes.forEach(function(p){_hiddenSets.pipes.add(p.id);hidden++;});}
if(multiSel.fixtures&&multiSel.fixtures.length>0){multiSel.fixtures.forEach(function(f){_hiddenSets.fixtures.add(f.id);hidden++;});}
if(multiSel.fittings&&multiSel.fittings.length>0){multiSel.fittings.forEach(function(f){_hiddenSets.fittings.add(f.id);hidden++;});}
if(multiSel.valves&&multiSel.valves.length>0){multiSel.valves.forEach(function(v){_hiddenSets.valves.add(v.id);hidden++;});}
if(multiSel.texts&&multiSel.texts.length>0){multiSel.texts.forEach(function(t){_hiddenSets.texts.add(t.id);hidden++;});}
if(multiSel.vrfItems&&multiSel.vrfItems.length>0){multiSel.vrfItems.forEach(function(v){_hiddenSets.vrfItems.add(v.id);hidden++;});}
if(multiSel.fireValves&&multiSel.fireValves.length>0){multiSel.fireValves.forEach(function(v){_hiddenSets.sprinklers.add(v.id);hidden++;});}
if(window._clickSock&&hidden===0){_hiddenSets.sockets.add(window._clickSock.id);hidden++;}
if(window._selDB&&hidden===0){_hiddenSets.dbs.add(window._selDB.id);hidden++;}
if(hidden===0){alert('Select element(s) first, then press H to hide.');return;}
multiSel={ducts:[],fittings:[],pipes:[],valves:[],fixtures:[],texts:[],elSockets:[],lvDevices:[],vrfItems:[],fireValves:[]};
selD=null;selFit=null;selPipe=null;selValve=null;selFx=null;selTx=null;window._clickSock=null;window._selDB=null;
draw();_updateHiddenBadge();
var tot=0;Object.values(_hiddenSets).forEach(function(s){tot+=s.size;});
document.getElementById('cMode').textContent='\u{1F441} Hidden '+hidden+' element(s) | Total hidden: '+tot+' | Ctrl+H=Unhide';
}

function selectSimilarAndHide(){
hideQuickActions();
var skType=null,category=null,subType=null;
if(window._clickSock){skType=window._clickSock.skType;category='socket';}
else if(multiSel.elSockets&&multiSel.elSockets.length>0){skType=multiSel.elSockets[0].skType;category='socket';}
else if(multiSel.lvDevices&&multiSel.lvDevices.length>0){category='lv';subType=multiSel.lvDevices[0].lvType;}
else if(multiSel.ducts&&multiSel.ducts.length>0){category='duct';}
else if(multiSel.pipes&&multiSel.pipes.length>0){category='pipe';subType=multiSel.pipes[0].pipeType;}
else if(multiSel.fixtures&&multiSel.fixtures.length>0){category='fixture';subType=multiSel.fixtures[0].fxType||multiSel.fixtures[0].type;}
else if(multiSel.fittings&&multiSel.fittings.length>0){category='fitting';}
else if(multiSel.valves&&multiSel.valves.length>0){category='valve';}
if(!category){alert('Select an element first to hide all similar.');return;}
var hidden=0;
if(category==='socket'&&skType){
EL_SOCKETS.forEach(function(sk){if(sk.skType===skType){_hiddenSets.sockets.add(sk.id);hidden++;}});
var nm=(SOCKET_DB[skType]||LIGHT_DB[skType]||{name:skType}).name;
_hiddenByType[skType]={count:hidden,name:nm||skType};
}else if(category==='lv'){
EL_SOCKETS.forEach(function(sk){if(sk.isLV&&sk.lvType===subType){_hiddenSets.lvDevices.add(sk.id);hidden++;}});
}else if(category==='duct'){
ducts.forEach(function(d){_hiddenSets.ducts.add(d.id);hidden++;});
}else if(category==='pipe'){
pipes.forEach(function(p){if(!subType||p.pipeType===subType){_hiddenSets.pipes.add(p.id);hidden++;}});
}else if(category==='fixture'){
items.forEach(function(f){if(!subType||(f.fxType||f.type)===subType){_hiddenSets.fixtures.add(f.id);hidden++;}});
}else if(category==='fitting'){
fittings.forEach(function(f){_hiddenSets.fittings.add(f.id);hidden++;});
}else if(category==='valve'){
valves.forEach(function(v){_hiddenSets.valves.add(v.id);hidden++;});
}
multiSel={ducts:[],fittings:[],pipes:[],valves:[],fixtures:[],texts:[],elSockets:[],lvDevices:[],vrfItems:[],fireValves:[]};
selD=null;window._clickSock=null;window._selDB=null;draw();_updateHiddenBadge();
var tot=0;Object.values(_hiddenSets).forEach(function(s){tot+=s.size;});
document.getElementById('cMode').textContent='\u{1F441} Hid '+hidden+' similar elements | Total: '+tot+' | Ctrl+H=Unhide All';
}

function unhideAllElements(){
var tot=0;Object.values(_hiddenSets).forEach(function(s){tot+=s.size;s.clear();});
_hiddenByType={};draw();_updateHiddenBadge();
document.getElementById('cMode').textContent='\u{1F441} Unhid '+tot+' elements \u2014 all visible now';
}

function getHiddenCount(){var c=0;Object.values(_hiddenSets).forEach(function(s){c+=s.size;});return c;}

function _updateHiddenBadge(){
var c=getHiddenCount();
var btn=document.getElementById('btnHiddenInfo');
if(btn){btn.style.display=c>0?'inline-block':'none';btn.textContent='\u{1F534} Hidden: '+c;}
}

function showHiddenPanel(){
var ex=document.getElementById('hiddenInfoPop');if(ex)ex.remove();
var total=getHiddenCount();if(total===0){alert('No hidden elements.');return;}
var pop=document.createElement('div');pop.id='hiddenInfoPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1000002;background:#fff;border:2px solid #455A64;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.35);font-family:Outfit;width:380px;max-height:70vh;overflow-y:auto';
var h='<div style="background:linear-gradient(135deg,#455A64,#37474F);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:800;font-size:0.9rem">\u{1F441} Hidden Elements ('+total+')</span>';
h+='<button onclick="this.closest(\'#hiddenInfoPop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-weight:700">\u2715</button></div>';
h+='<div style="padding:12px 16px">';
var cats=[['sockets','\u26A1 Sockets'],['dbs','\u{1F4E6} DBs'],['lvDevices','\u{1F512} LV Devices'],['ducts','\u{1F300} Ducts'],['pipes','\u{1F535} Pipes'],['fixtures','\u{1F527} Fixtures'],['fittings','\u2699 Fittings'],['valves','\u{1F6B0} Valves'],['sprinklers','\u{1F525} Sprinklers'],['vrfItems','\u2744 VRF'],['annotations','\u{1F4DD} Annotations'],['texts','\u{1F524} Texts'],['raceways','\u{1F6E4} Raceways'],['jboxes','\u254B J-Boxes']];
cats.forEach(function(c){
var cnt=_hiddenSets[c[0]]?.size||0;if(cnt>0){
h+='<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 8px;border-bottom:1px solid #eee">';
h+='<span style="font-size:0.7rem">'+c[1]+': <b>'+cnt+'</b></span>';
h+='<button onclick="_hiddenSets.'+c[0]+'.clear();draw();_updateHiddenBadge();showHiddenPanel()" style="padding:3px 8px;background:#4CAF50;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.58rem;font-weight:700">\u{1F441} Show</button></div>';
}});
if(Object.keys(_hiddenByType).length>0){
h+='<div style="margin-top:8px;font-weight:700;font-size:0.66rem;color:#455A64">By Type:</div>';
Object.keys(_hiddenByType).forEach(function(t){var info=_hiddenByType[t];
h+='<div style="display:flex;justify-content:space-between;padding:3px 8px;font-size:0.6rem;color:#666">';
h+='<span>'+(info.name||t)+': <b>'+info.count+'</b></span>';
h+='<button onclick="_unhideByType(\''+t+'\')" style="padding:2px 6px;background:#E8F5E9;border:1px solid #4CAF50;border-radius:3px;cursor:pointer;font-size:0.53rem;color:#2E7D32;font-weight:700">Show</button></div>';
});}
h+='</div>';
h+='<div style="padding:10px 16px;background:#f5f5f5;border-top:1px solid #eee;display:flex;gap:6px">';
h+='<button onclick="unhideAllElements();this.closest(\'#hiddenInfoPop\').remove()" style="flex:1;padding:8px;background:#4CAF50;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:700;font-size:0.76rem">\u{1F441} Unhide All ('+total+')</button>';
h+='<button onclick="this.closest(\'#hiddenInfoPop\').remove()" style="flex:1;padding:8px;background:#eee;border:1px solid #ccc;border-radius:6px;cursor:pointer;font-size:0.7rem">Close</button></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}

function _unhideByType(skType){
var toRemove=[];
_hiddenSets.sockets.forEach(function(id){var sk=EL_SOCKETS.find(function(s){return s.id===id;});if(sk&&sk.skType===skType)toRemove.push(id);});
toRemove.forEach(function(id){_hiddenSets.sockets.delete(id);});
delete _hiddenByType[skType];draw();showHiddenPanel();
}

// ═══════════════════════════════════════════════════════════════
// ║ VISIBILITY GRAPHICS (VG) — Service Layer Toggle System     ║
// ═══════════════════════════════════════════════════════════════
var _vgLayers={
  UPS_POWER:{name:'UPS Power',icon:'\u26A1',col:'#E65100',active:true,desc:'UPS sockets, circuits, DB',
    match:function(sk){return sk.sys==='UPS'||(SOCKET_DB[sk.skType]||{}).sys==='UPS'||(SOCKET_DB[sk.skType]||{}).sys==='MULTI';}},
  RAW_POWER:{name:'Raw Power',icon:'\u{1F50C}',col:'#C62828',active:true,desc:'Raw/Normal power sockets',
    match:function(sk){return sk.sys==='RAW'||(SOCKET_DB[sk.skType]||{}).sys==='RAW';}},
  LIGHTING:{name:'Lighting',icon:'\u{1F4A1}',col:'#F9A825',active:true,desc:'All lighting fixtures',
    match:function(sk){return !!LIGHT_DB[sk.skType];}},
  RACEWAY:{name:'Raceway',icon:'\u{1F6E4}',col:'#37474F',active:true,desc:'Raceways & conduit routes'},
  CABLE_TRAY:{name:'Cable Tray',icon:'\u{1F4E6}',col:'#455A64',active:true,desc:'Cable trays'},
  HVAC:{name:'HVAC',icon:'\u{1F300}',col:'#00838F',active:true,desc:'Ducts, grilles, diffusers, dampers'},
  PLUMBING:{name:'Plumbing',icon:'\u{1F6B0}',col:'#1565C0',active:true,desc:'Pipes, valves, fittings, fixtures'},
  FIRE:{name:'Fire Protection',icon:'\u{1F525}',col:'#D50000',active:true,desc:'Sprinklers, fire pipes'},
  FAS:{name:'FAS',icon:'\u{1F6A8}',col:'#B71C1C',active:true,desc:'Fire alarm system — detectors, MCP, hooters'},
  PA:{name:'PA System',icon:'\u{1F50A}',col:'#4A148C',active:true,desc:'Public address — speakers, amplifiers'},
  CCTV:{name:'CCTV',icon:'\u{1F4F9}',col:'#283593',active:true,desc:'Surveillance cameras, NVR'},
  WIFI:{name:'WiFi / Network',icon:'\u{1F4F6}',col:'#00695C',active:true,desc:'WiFi APs, switches, SCS'},
  ACS:{name:'Access Control',icon:'\u{1F512}',col:'#795548',active:true,desc:'Card readers, EM locks, biometric'},
  BMS:{name:'BMS',icon:'\u{1F4CA}',col:'#FF6F00',active:true,desc:'Sensors, DDC, meters'},
  WLD:{name:'Water Leak',icon:'\u{1F4A7}',col:'#00838F',active:true,desc:'WLD panels, rope sensors, spot detectors'},
  RODENT:{name:'Rodent Repel',icon:'\u{1F400}',col:'#795548',active:true,desc:'Ultrasonic/EM emitters, barrier cables'},
  HSSD:{name:'VESDA / HSSD',icon:'\u{1F4A8}',col:'#C62828',active:true,desc:'Aspirating detectors, sampling pipes'},
  GAS_SUP:{name:'Gas Suppression',icon:'\u26FD',col:'#AD1457',active:true,desc:'Clean agent cylinders, nozzles, panels'},
  MOD_SUP:{name:'Modular Suppression',icon:'\u{1F9EF}',col:'#BF360C',active:true,desc:'Rack/panel/kitchen suppression'},
  HSC:{name:'Heat Sense Cable',icon:'\u{1F321}',col:'#FF6D00',active:true,desc:'Linear heat detection cables, panels'},
  FE:{name:'Fire Extinguisher',icon:'\u{1F9EF}',col:'#E65100',active:true,desc:'Portable & fixed extinguishers'},
  VRF:{name:'VRF / AC',icon:'\u2744',col:'#E91E63',active:true,desc:'VRF indoor/outdoor units, piping'},
  ARCH:{name:'Architecture',icon:'\u{1F3E0}',col:'#6D4C41',active:true,desc:'Walls, doors, windows, ceiling, floor'},
  DB_PANEL:{name:'DB & Panels',icon:'\u{1F4CB}',col:'#1A237E',active:true,desc:'Distribution boards, panels'}
};

// Presets
var _vgPresets={
  MEP_ALL:{name:'\u{1F527} MEP — All Systems',layers:['UPS_POWER','RAW_POWER','LIGHTING','RACEWAY','CABLE_TRAY','HVAC','PLUMBING','FIRE','FAS','PA','CCTV','WIFI','ACS','BMS','WLD','RODENT','HSSD','GAS_SUP','MOD_SUP','HSC','FE','VRF','DB_PANEL','ARCH']},
  ELECTRICAL:{name:'\u26A1 Electrical Only',layers:['UPS_POWER','RAW_POWER','LIGHTING','RACEWAY','CABLE_TRAY','DB_PANEL','ARCH']},
  UPS_ONLY:{name:'\u{1F50B} UPS Power Only',layers:['UPS_POWER','RACEWAY','DB_PANEL','ARCH']},
  RAW_ONLY:{name:'\u{1F50C} Raw Power Only',layers:['RAW_POWER','RACEWAY','DB_PANEL','ARCH']},
  LTG_ONLY:{name:'\u{1F4A1} Lighting Only',layers:['LIGHTING','RACEWAY','DB_PANEL','ARCH']},
  HVAC_ONLY:{name:'\u{1F300} HVAC Only',layers:['HVAC','VRF','ARCH']},
  PLUMB_ONLY:{name:'\u{1F6B0} Plumbing Only',layers:['PLUMBING','FIRE','ARCH']},
  FIRE_ALL:{name:'\u{1F525} All Fire Systems',layers:['FIRE','FAS','HSSD','GAS_SUP','MOD_SUP','HSC','FE','ARCH']},
  FAS_ONLY:{name:'\u{1F6A8} FAS Only',layers:['FAS','ARCH']},
  PA_ONLY:{name:'\u{1F50A} PA Only',layers:['PA','ARCH']},
  CCTV_ONLY:{name:'\u{1F4F9} CCTV Only',layers:['CCTV','ARCH']},
  WIFI_ONLY:{name:'\u{1F4F6} WiFi Only',layers:['WIFI','ARCH']},
  WLD_ONLY:{name:'\u{1F4A7} WLD Only',layers:['WLD','ARCH']},
  VESDA_ONLY:{name:'\u{1F4A8} VESDA/HSSD Only',layers:['HSSD','ARCH']},
  GAS_ONLY:{name:'\u26FD Gas Suppression',layers:['GAS_SUP','MOD_SUP','ARCH']},
  HSC_ONLY:{name:'\u{1F321} Heat Cable Only',layers:['HSC','ARCH']},
  LV_ALL:{name:'\u{1F512} LV Systems',layers:['FAS','PA','CCTV','WIFI','ACS','BMS','WLD','RODENT','HSSD','GAS_SUP','MOD_SUP','HSC','FE','ARCH']},
  ARCH_ONLY:{name:'\u{1F3E0} Architecture Only',layers:['ARCH']}
};

function showVisibilityGraphics(){
var ex=document.getElementById('vgPop');if(ex){ex.remove();return;} // Toggle
var pop=document.createElement('div');pop.id='vgPop';
pop.style.cssText='position:fixed;top:80px;right:10px;z-index:1000002;background:#fff;border:2px solid #1565C0;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.35);font-family:Outfit;width:300px;max-height:85vh;overflow-y:auto';
var h='<div style="background:linear-gradient(135deg,#0D47A1,#1565C0);color:#fff;padding:10px 14px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:800;font-size:0.88rem">\u{1F441} Visibility Graphics</span>';
h+='<div><button onclick="vgSelectAll(true)" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:2px 6px;cursor:pointer;font-size:0.55rem;margin-right:2px">All On</button>';
h+='<button onclick="vgSelectAll(false)" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:2px 6px;cursor:pointer;font-size:0.55rem;margin-right:4px">All Off</button>';
h+='<button onclick="this.closest(\'#vgPop\').remove()" style="background:rgba(255,255,255,0.15);color:#fff;border:none;border-radius:50%;width:22px;height:22px;cursor:pointer;font-weight:700">\u2715</button></div></div>';
// Presets
h+='<div style="padding:6px 12px;background:#E3F2FD;border-bottom:1px solid #90CAF9">';
h+='<div style="font-weight:700;font-size:0.6rem;color:#0D47A1;margin-bottom:3px">Quick Presets:</div>';
h+='<div style="display:flex;flex-wrap:wrap;gap:3px">';
Object.keys(_vgPresets).forEach(function(pk){
var p=_vgPresets[pk];
h+='<button onclick="vgApplyPreset(\''+pk+'\')" style="padding:3px 6px;border:1px solid #90CAF9;border-radius:4px;background:#fff;cursor:pointer;font-size:0.52rem;font-weight:600;color:#1565C0;white-space:nowrap">'+p.name+'</button>';
});
h+='</div></div>';
// Layer toggles
h+='<div style="padding:6px 12px">';
Object.keys(_vgLayers).forEach(function(lk){
var L=_vgLayers[lk];
h+='<div style="display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid #f0f0f0">';
h+='<label style="position:relative;display:inline-block;width:36px;height:20px;flex-shrink:0">';
h+='<input type="checkbox" id="vg_'+lk+'" '+(L.active?'checked':'')+' onchange="_vgLayers.'+lk+'.active=this.checked;vgApplyLayers()" style="opacity:0;width:0;height:0">';
h+='<span style="position:absolute;cursor:pointer;top:0;left:0;right:0;bottom:0;background:'+(L.active?L.col:'#ccc')+';transition:0.3s;border-radius:20px" id="vgSlider_'+lk+'"></span>';
h+='<span style="position:absolute;content:\'\';height:16px;width:16px;left:'+(L.active?'18':'2')+'px;bottom:2px;background:#fff;transition:0.3s;border-radius:50%" id="vgDot_'+lk+'"></span>';
h+='</label>';
h+='<div style="flex:1">';
h+='<div style="font-weight:700;font-size:0.68rem;color:'+L.col+'">'+L.icon+' '+L.name+'</div>';
h+='<div style="font-size:0.5rem;color:#999">'+L.desc+'</div>';
h+='</div></div>';
});
h+='</div>';
pop.innerHTML=h;document.body.appendChild(pop);
// Style slider checkboxes
pop.querySelectorAll('input[type=checkbox]').forEach(function(cb){
cb.addEventListener('change',function(){
var lk=this.id.replace('vg_','');var L=_vgLayers[lk];
var slider=document.getElementById('vgSlider_'+lk);
var dot=document.getElementById('vgDot_'+lk);
if(slider){slider.style.background=this.checked?L.col:'#ccc';}
if(dot){dot.style.left=this.checked?'18px':'2px';}
});
});
}

function vgSelectAll(on){
Object.keys(_vgLayers).forEach(function(lk){
_vgLayers[lk].active=on;
var cb=document.getElementById('vg_'+lk);if(cb)cb.checked=on;
var slider=document.getElementById('vgSlider_'+lk);if(slider)slider.style.background=on?_vgLayers[lk].col:'#ccc';
var dot=document.getElementById('vgDot_'+lk);if(dot)dot.style.left=on?'18px':'2px';
});
vgApplyLayers();
}

function vgApplyPreset(pk){
var preset=_vgPresets[pk];if(!preset)return;
Object.keys(_vgLayers).forEach(function(lk){
var on=preset.layers.indexOf(lk)>=0;
_vgLayers[lk].active=on;
var cb=document.getElementById('vg_'+lk);if(cb)cb.checked=on;
var slider=document.getElementById('vgSlider_'+lk);if(slider)slider.style.background=on?_vgLayers[lk].col:'#ccc';
var dot=document.getElementById('vgDot_'+lk);if(dot)dot.style.left=on?'18px':'2px';
});
vgApplyLayers();
document.getElementById('cMode').textContent='\u{1F441} VG: '+preset.name;
}

function vgApplyLayers(){
// Hide/show elements based on VG layer state
_hiddenSets.sockets.clear();_hiddenSets.dbs.clear();_hiddenSets.lvDevices.clear();
_hiddenSets.ducts.clear();_hiddenSets.pipes.clear();_hiddenSets.fixtures.clear();
_hiddenSets.fittings.clear();_hiddenSets.valves.clear();_hiddenSets.sprinklers.clear();
_hiddenSets.vrfItems.clear();_hiddenSets.raceways.clear();_hiddenSets.jboxes.clear();

// Sockets — hide by system
EL_SOCKETS.forEach(function(sk){
var skDef=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType]||{};
var isLight=!!LIGHT_DB[sk.skType];
var sys=skDef.sys||sk.sys||'RAW';
var hide=false;
if(isLight&&!_vgLayers.LIGHTING.active)hide=true;
else if((sys==='UPS'||sys==='MULTI')&&!isLight&&!_vgLayers.UPS_POWER.active)hide=true;
else if(sys==='RAW'&&!isLight&&!_vgLayers.RAW_POWER.active)hide=true;
else if(sys==='LTG'&&!isLight&&!_vgLayers.LIGHTING.active)hide=true;
if(hide)_hiddenSets.sockets.add(sk.id);
});

// DBs
if(!_vgLayers.DB_PANEL.active)EL_DBS.forEach(function(db){_hiddenSets.dbs.add(db.id);});

// LV Devices — hide by category
if(typeof LV_DEVICES!=='undefined')LV_DEVICES.forEach(function(d){
var cat=d.cat||'';var hide=false;
if(cat==='FAS'&&!_vgLayers.FAS.active)hide=true;
else if(cat==='PA'&&!_vgLayers.PA.active)hide=true;
else if(cat==='CCTV'&&!_vgLayers.CCTV.active)hide=true;
else if((cat==='SCS'||cat==='WIFI')&&!_vgLayers.WIFI.active)hide=true;
else if(cat==='ACS'&&!_vgLayers.ACS.active)hide=true;
else if(cat==='BMS'&&!_vgLayers.BMS.active)hide=true;
else if(cat==='WLD'&&_vgLayers.WLD&&!_vgLayers.WLD.active)hide=true;
else if(cat==='RODENT'&&_vgLayers.RODENT&&!_vgLayers.RODENT.active)hide=true;
else if(cat==='HSSD'&&_vgLayers.HSSD&&!_vgLayers.HSSD.active)hide=true;
else if(cat==='GAS_SUP'&&_vgLayers.GAS_SUP&&!_vgLayers.GAS_SUP.active)hide=true;
else if(cat==='MOD_SUP'&&_vgLayers.MOD_SUP&&!_vgLayers.MOD_SUP.active)hide=true;
else if(cat==='HSC'&&_vgLayers.HSC&&!_vgLayers.HSC.active)hide=true;
else if(cat==='FE'&&_vgLayers.FE&&!_vgLayers.FE.active)hide=true;
if(hide)_hiddenSets.lvDevices.add(d.id);
});

// Ducts/HVAC items
if(!_vgLayers.HVAC.active){D.forEach(function(d){_hiddenSets.ducts.add(d.id);});IT.forEach(function(it){_hiddenSets.fixtures.add(it.id);});}

// Pipes/valves/fittings/fixtures (plumbing)
if(!_vgLayers.PLUMBING.active){
PP.forEach(function(p){if(!p.sys||p.sys.indexOf('FS')!==0)_hiddenSets.pipes.add(p.id);});
PV.forEach(function(v){if(!v._fireValve)_hiddenSets.valves.add(v.id);});
PF.forEach(function(f){_hiddenSets.fittings.add(f.id);});
}

// Fire pipes/sprinklers
if(!_vgLayers.FIRE.active){
PP.forEach(function(p){if(p.sys&&p.sys.indexOf('FS')===0)_hiddenSets.pipes.add(p.id);});
PV.forEach(function(v){if(v._fireValve)_hiddenSets.sprinklers.add(v.id);});
}

// Raceways
if(!_vgLayers.RACEWAY.active&&typeof EL_RACEWAYS!=='undefined')EL_RACEWAYS.forEach(function(r){_hiddenSets.raceways.add(r.id);});

// Cable trays
if(!_vgLayers.CABLE_TRAY.active&&typeof EL_CTRAYS!=='undefined')EL_CTRAYS.forEach(function(ct){_hiddenSets.raceways.add(ct.id);});

// VRF
if(!_vgLayers.VRF.active&&typeof VRF_ITEMS!=='undefined')VRF_ITEMS.forEach(function(v){_hiddenSets.vrfItems.add(v.id);});

draw();_updateHiddenBadge();
}

// ═══════════════════════════════════════════════════════════════
// ║ M-COPY — Multi-Copy MEP Fixtures with Dotted Preview       ║
// ═══════════════════════════════════════════════════════════════
var _mcopyActive=false;
var _mcopySource=null; // Source element to copy
var _mcopyType=''; // 'socket','lv','fixture','duct_item'
var _mcopyGhost={x:0,y:0}; // Ghost position following cursor
var _mcopyCopies=[]; // Placed copies tracking

function startMCopy(){
// Get selected element to copy
var src=null;var tp='';
if(window._clickSock||window._selElecSocket){
src=window._clickSock||window._selElecSocket;tp='socket';
}else if(window._selLVDevice){
src=window._selLVDevice;tp='lv';
}else if(selIT){
src=selIT;tp='duct_item';
}
if(!src){alert('Select an element first (socket, LV device, or HVAC item), then press M to multi-copy.\n\nWorkflow:\n1. Click an element on canvas\n2. Press M or click ⊞MCopy\n3. Move mouse — dotted line shows from source\n4. Click to place copies\n5. ESC or right-click to stop');return;}
_mcopyActive=true;_mcopySource=src;_mcopyType=tp;
_mcopyGhost={x:src.x,y:src.y};_mcopyCopies=[];
document.getElementById('cMode').textContent='\u229E M-Copy: Click to place copies of '+(src.tag||src.skType||src.tp||'element')+' | Dotted preview | ESC=stop | Right-click=stop';
document.getElementById('btnMCopy').style.background='#CE93D8';document.getElementById('btnMCopy').style.color='#fff';
}

function _mcopyMouseMove(px,py){
if(!_mcopyActive)return;
_mcopyGhost={x:px,y:py};draw();
// Draw ghost and dotted line
var src=_mcopySource;if(!src)return;
cx.save();
// Dotted line from source to ghost
cx.setLineDash([4/zm,3/zm]);cx.strokeStyle='#9C27B0';cx.lineWidth=1.2/zm;
cx.beginPath();cx.moveTo(src.x,src.y);cx.lineTo(px,py);cx.stroke();
// Ghost element (semi-transparent)
cx.globalAlpha=0.5;cx.setLineDash([2/zm,2/zm]);
if(_mcopyType==='socket'){
var si=SOCKET_DB[src.skType]||LIGHT_DB[src.skType];
var hw=si?(si.plan?.w||16)/2:10;var hh=si?(si.plan?.h||16)/2:10;
cx.fillStyle='#9C27B0';cx.strokeStyle='#4A148C';cx.lineWidth=1/zm;
cx.fillRect(px-hw/zm,py-hh/zm,(hw*2)/zm,(hh*2)/zm);
cx.strokeRect(px-hw/zm,py-hh/zm,(hw*2)/zm,(hh*2)/zm);
cx.font='bold '+fsPx(5)+'px JetBrains Mono';cx.textAlign='center';cx.fillStyle='#fff';
cx.fillText(si?.sym||'\u26A1',px,py+2/zm);
}else if(_mcopyType==='lv'){
cx.fillStyle='#9C27B0';cx.beginPath();cx.arc(px,py,6/zm,0,Math.PI*2);cx.fill();
cx.strokeStyle='#4A148C';cx.stroke();
}else{
cx.fillStyle='#9C27B0';cx.fillRect(px-8/zm,py-8/zm,16/zm,16/zm);
}
// Draw lines to previously placed copies
cx.setLineDash([3/zm,2/zm]);cx.strokeStyle='rgba(156,39,176,0.4)';cx.lineWidth=0.8/zm;
_mcopyCopies.forEach(function(c){
cx.beginPath();cx.moveTo(src.x,src.y);cx.lineTo(c.x,c.y);cx.stroke();
});
cx.globalAlpha=1;cx.setLineDash([]);cx.restore();
}

function _mcopyClick(px,py){
if(!_mcopyActive||!_mcopySource)return false;
svU();
var src=_mcopySource;
if(_mcopyType==='socket'){
var newId='EL_'+Date.now()+'_'+Math.random().toString(36).substr(2,4);
var nsk={id:newId,x:px,y:py,skType:src.skType,tag:src.tag,watts:src.watts,
  sys:src.sys,elev:src.elev,rot:src.rot||0,_circuit:null,_phase:null,_dbTag:null};
EL_SOCKETS.push(nsk);_mcopyCopies.push({x:px,y:py});
if(typeof _autoAssignCopiedSocket==='function')_autoAssignCopiedSocket(nsk,src);
}else if(_mcopyType==='lv'){
var newId2='LV_'+Date.now()+'_'+Math.random().toString(36).substr(2,4);
var nlv=JSON.parse(JSON.stringify(src));nlv.id=newId2;nlv.x=px;nlv.y=py;
nlv.tag=src.tag;if(typeof lvIdCounter!=='undefined')lvIdCounter++;
LV_DEVICES.push(nlv);_mcopyCopies.push({x:px,y:py});
}else if(_mcopyType==='duct_item'){
var newIt=JSON.parse(JSON.stringify(src));
newIt.id='IT_'+Date.now();newIt.x=px;newIt.y=py;
IT.push(newIt);_mcopyCopies.push({x:px,y:py});
}
draw();
document.getElementById('cMode').textContent='\u229E M-Copy: Placed '+_mcopyCopies.length+' copies | Click to place more | ESC=stop';
return true;
}

function stopMCopy(){
_mcopyActive=false;_mcopySource=null;_mcopyType='';_mcopyCopies=[];
document.getElementById('btnMCopy').style.background='#F3E5F5';document.getElementById('btnMCopy').style.color='#4A148C';
draw();
}

// ═══════════════════════════════════════════════════════════════
// ║ FAS LOOPING — Class A (Loop) & Class B (Radial) Wiring     ║
// ═══════════════════════════════════════════════════════════════
var _fasWiringClass='B'; // A=Loop (return wire back to panel), B=Radial (daisy-chain)
var _fasLoopMode='auto'; // auto or manual

function showFASLoopPanel(){
if(typeof LV_DEVICES==='undefined'||!LV_DEVICES.length){alert('No LV devices placed. Place FAS devices first.');return;}
var fasDevices=LV_DEVICES.filter(function(d){return d.cat==='FAS';});
if(fasDevices.length===0){alert('No FAS devices found. Place smoke detectors, MCPs, hooters etc.');return;}
var ex=document.getElementById('fasLoopPop');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='fasLoopPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1000003;background:#fff;border:2px solid #B71C1C;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);font-family:Outfit;width:520px;max-height:85vh;overflow-y:auto';
var h='<div style="background:linear-gradient(135deg,#B71C1C,#D32F2F);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<div><span style="font-weight:800;font-size:1rem">\u{1F6A8} FAS Looping — IS 2189 / BS 5839</span><br>';
h+='<span style="font-size:0.6rem;opacity:0.85">'+fasDevices.length+' FAS devices | Class A=Loop | Class B=Radial</span></div>';
h+='<button onclick="this.closest(\'#fasLoopPop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 12px;cursor:pointer;font-weight:700">\u2715</button></div>';
h+='<div style="padding:14px 16px">';
// Wiring Class
h+='<div style="font-weight:800;font-size:0.78rem;color:#B71C1C;margin-bottom:6px">\u{1F50C} Wiring Class:</div>';
h+='<div style="display:flex;gap:8px;margin-bottom:12px">';
h+='<label style="flex:1;border:'+(_fasWiringClass==='A'?'3px solid #B71C1C':'2px solid #ddd')+';background:'+(_fasWiringClass==='A'?'#FFEBEE':'#fff')+';border-radius:10px;padding:10px;cursor:pointer;text-align:center" onclick="document.getElementById(\'fasClassA\').checked=true;this.style.border=\'3px solid #B71C1C\';this.style.background=\'#FFEBEE\';this.nextElementSibling.style.border=\'2px solid #ddd\';this.nextElementSibling.style.background=\'#fff\'">';
h+='<input type="radio" name="fasClass" id="fasClassA" value="A"'+(_fasWiringClass==='A'?' checked':'')+'>';
h+='<div style="font-weight:800;font-size:1.2rem;color:#B71C1C">Class A</div>';
h+='<div style="font-size:0.58rem;color:#666;margin-top:2px">Loop — Return wire back to FACP</div>';
h+='<div style="font-size:0.52rem;color:#999">Single fault tolerant | Higher reliability</div></label>';
h+='<label style="flex:1;border:'+(_fasWiringClass==='B'?'3px solid #E65100':'2px solid #ddd')+';background:'+(_fasWiringClass==='B'?'#FFF3E0':'#fff')+';border-radius:10px;padding:10px;cursor:pointer;text-align:center" onclick="document.getElementById(\'fasClassB\').checked=true;this.style.border=\'3px solid #E65100\';this.style.background=\'#FFF3E0\';this.previousElementSibling.style.border=\'2px solid #ddd\';this.previousElementSibling.style.background=\'#fff\'">';
h+='<input type="radio" name="fasClass" id="fasClassB" value="B"'+(_fasWiringClass==='B'?' checked':'')+'>';
h+='<div style="font-weight:800;font-size:1.2rem;color:#E65100">Class B</div>';
h+='<div style="font-size:0.58rem;color:#666;margin-top:2px">Radial — Daisy-chain to EOL</div>';
h+='<div style="font-size:0.52rem;color:#999">Standard | Cost-effective</div></label>';
h+='</div>';
// Loop Mode
h+='<div style="font-weight:700;font-size:0.72rem;color:#333;margin-bottom:4px">\u2699 Loop Mode:</div>';
h+='<div style="display:flex;gap:6px;margin-bottom:12px">';
h+='<button onclick="document.getElementById(\'fasMode\').value=\'auto\';this.style.border=\'2px solid #4CAF50\';this.style.background=\'#E8F5E9\';this.nextElementSibling.style.border=\'1px solid #ccc\';this.nextElementSibling.style.background=\'#f5f5f5\'" style="flex:1;padding:8px;border:'+(_fasLoopMode==='auto'?'2px solid #4CAF50':'1px solid #ccc')+';border-radius:8px;background:'+(_fasLoopMode==='auto'?'#E8F5E9':'#f5f5f5')+';cursor:pointer;font-weight:700;font-size:0.75rem">\u26A1 Auto — Proximity Route</button>';
h+='<button onclick="document.getElementById(\'fasMode\').value=\'manual\';this.style.border=\'2px solid #FF9800\';this.style.background=\'#FFF3E0\';this.previousElementSibling.style.border=\'1px solid #ccc\';this.previousElementSibling.style.background=\'#f5f5f5\'" style="flex:1;padding:8px;border:'+(_fasLoopMode==='manual'?'2px solid #FF9800':'1px solid #ccc')+';border-radius:8px;background:'+(_fasLoopMode==='manual'?'#FFF3E0':'#f5f5f5')+';cursor:pointer;font-weight:700;font-size:0.75rem">\u270F Manual — Click Order</button>';
h+='</div>';
h+='<input type="hidden" id="fasMode" value="'+_fasLoopMode+'">';
// Device summary
h+='<div style="font-weight:700;font-size:0.68rem;color:#333;margin-bottom:4px">\u{1F4CB} FAS Devices:</div>';
var subCats={};fasDevices.forEach(function(d){var sc=d.subcat||'Device';subCats[sc]=(subCats[sc]||0)+1;});
h+='<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px">';
Object.keys(subCats).forEach(function(sc){
h+='<div style="padding:4px 8px;background:#FFEBEE;border:1px solid #EF9A9A;border-radius:6px;font-size:0.6rem"><b>'+subCats[sc]+'</b> '+sc+'</div>';
});
h+='</div>';
// FACP selection
var facps=fasDevices.filter(function(d){return d.subcat==='Panel';});
h+='<div style="font-weight:700;font-size:0.68rem;color:#333;margin-bottom:4px">\u{1F4E6} Source FACP:</div>';
if(facps.length===0){
h+='<div style="padding:6px;background:#FFF9C4;border:1px solid #F9A825;border-radius:6px;font-size:0.62rem;color:#E65100">\u26A0 No FACP placed. Place a FACP panel first for proper loop routing.</div>';
}else{
h+='<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px">';
facps.forEach(function(f,i){
h+='<label style="border:'+(i===0?'2px solid #B71C1C':'1px solid #ccc')+';border-radius:6px;padding:4px 8px;cursor:pointer;font-size:0.62rem;display:flex;align-items:center;gap:4px">';
h+='<input type="radio" name="fasFacp" value="'+f.id+'"'+(i===0?' checked':'')+'> '+f.tag+' — '+f.name+'</label>';
});
h+='</div>';
}
// Execute
h+='<div style="display:flex;gap:8px;margin-top:10px">';
h+='<button onclick="executeFASLoop()" style="flex:2;padding:12px;background:linear-gradient(135deg,#B71C1C,#D32F2F);color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:800;font-size:0.88rem">\u{1F6A8} Execute FAS Loop</button>';
h+='<button onclick="this.closest(\'#fasLoopPop\').remove()" style="flex:1;padding:12px;background:#eee;border:1px solid #ccc;border-radius:8px;cursor:pointer">Cancel</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}

function executeFASLoop(){
svU();
var wClass=document.querySelector('input[name="fasClass"]:checked')?.value||'B';
var mode=document.getElementById('fasMode')?.value||'auto';
var facpId=document.querySelector('input[name="fasFacp"]:checked')?.value;
_fasWiringClass=wClass;_fasLoopMode=mode;
var facp=facpId?LV_DEVICES.find(function(d){return d.id===facpId;}):null;
var fasDevices=LV_DEVICES.filter(function(d){return d.cat==='FAS'&&d.subcat!=='Panel';});
if(fasDevices.length===0){alert('No FAS field devices found.');return;}
// Sort by proximity (auto) or keep order (manual)
if(mode==='auto'&&facp){
fasDevices.sort(function(a,b){return Math.sqrt((a.x-facp.x)**2+(a.y-facp.y)**2)-Math.sqrt((b.x-facp.x)**2+(b.y-facp.y)**2);});
// TSP-like nearest neighbor for better routing
var ordered=[fasDevices[0]];var remaining=fasDevices.slice(1);
while(remaining.length>0){
var last=ordered[ordered.length-1];
var bestI=0,bestD=Infinity;
remaining.forEach(function(d,i){var dist=Math.sqrt((d.x-last.x)**2+(d.y-last.y)**2);if(dist<bestD){bestD=dist;bestI=i;}});
ordered.push(remaining[bestI]);remaining.splice(bestI,1);
}
fasDevices=ordered;
}
// Create FAS loop wires
if(!window._fasLoopWires)window._fasLoopWires=[];
window._fasLoopWires=[];
// Wire from FACP to first device
if(facp&&fasDevices.length>0){
window._fasLoopWires.push({from:{x:facp.x,y:facp.y},to:{x:fasDevices[0].x,y:fasDevices[0].y},type:'main'});
}
// Daisy-chain between devices
for(var fi=0;fi<fasDevices.length-1;fi++){
window._fasLoopWires.push({from:{x:fasDevices[fi].x,y:fasDevices[fi].y},to:{x:fasDevices[fi+1].x,y:fasDevices[fi+1].y},type:'loop'});
}
// Class A: return wire from last device back to FACP
if(wClass==='A'&&facp&&fasDevices.length>0){
window._fasLoopWires.push({from:{x:fasDevices[fasDevices.length-1].x,y:fasDevices[fasDevices.length-1].y},to:{x:facp.x,y:facp.y},type:'return'});
}
// Assign loop numbers
fasDevices.forEach(function(d,i){d._fasLoopNo=i+1;d._fasClass=wClass;});
draw();
document.getElementById('fasLoopPop')?.remove();
document.getElementById('cMode').textContent='\u{1F6A8} FAS Loop: Class '+wClass+' | '+fasDevices.length+' devices | '+(wClass==='A'?'Loop (return wire)':'Radial (EOL)');
}

// ═══════════════════════════════════════════════════════════════
// ║ PA LOOPING — Auto/Manual Speaker/Amplifier Wiring          ║
// ═══════════════════════════════════════════════════════════════
function showPALoopPanel(){
if(typeof LV_DEVICES==='undefined')return;
var paDevices=LV_DEVICES.filter(function(d){return d.cat==='PA';});
if(paDevices.length===0){alert('No PA devices placed.');return;}
var ex=document.getElementById('paLoopPop');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='paLoopPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1000003;background:#fff;border:2px solid #4A148C;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);font-family:Outfit;width:480px;max-height:85vh;overflow-y:auto';
var speakers=paDevices.filter(function(d){return d.subcat==='Speaker';});
var amps=paDevices.filter(function(d){return d.subcat==='Amplifier'||d.subcat==='Equipment';});
var h='<div style="background:linear-gradient(135deg,#4A148C,#6A1B9A);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<div><span style="font-weight:800;font-size:1rem">\u{1F50A} PA System Looping</span><br>';
h+='<span style="font-size:0.6rem;opacity:0.85">'+speakers.length+' speakers, '+amps.length+' amplifiers</span></div>';
h+='<button onclick="this.closest(\'#paLoopPop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 12px;cursor:pointer;font-weight:700">\u2715</button></div>';
h+='<div style="padding:14px 16px">';
h+='<div style="display:flex;gap:8px;margin-bottom:12px">';
h+='<button id="paModeAuto" onclick="this.style.border=\'2px solid #4CAF50\';this.style.background=\'#E8F5E9\';document.getElementById(\'paModeManual\').style.border=\'1px solid #ccc\';document.getElementById(\'paModeManual\').style.background=\'#f5f5f5\'" style="flex:1;padding:10px;border:2px solid #4CAF50;border-radius:8px;background:#E8F5E9;cursor:pointer;font-weight:700">\u26A1 Auto — Proximity to Amp</button>';
h+='<button id="paModeManual" onclick="this.style.border=\'2px solid #FF9800\';this.style.background=\'#FFF3E0\';document.getElementById(\'paModeAuto\').style.border=\'1px solid #ccc\';document.getElementById(\'paModeAuto\').style.background=\'#f5f5f5\'" style="flex:1;padding:10px;border:1px solid #ccc;border-radius:8px;background:#f5f5f5;cursor:pointer;font-weight:700">\u270F Manual — Click Order</button>';
h+='</div>';
h+='<div style="display:flex;gap:8px">';
h+='<div style="flex:1"><label style="font-size:0.62rem;color:#666;font-weight:700">Max speakers/zone</label>';
h+='<input type="number" id="paMaxSpk" value="10" min="2" max="30" style="width:100%;padding:4px;border:1px solid #ccc;border-radius:4px;font-size:0.75rem;font-weight:700"></div>';
h+='<div style="flex:1"><label style="font-size:0.62rem;color:#666;font-weight:700">Wire type</label>';
h+='<select id="paWireType" style="width:100%;padding:4px;border:1px solid #ccc;border-radius:4px;font-size:0.72rem"><option value="100V">100V Line</option><option value="70V">70V Line</option><option value="loZ">Low-Z (8Ω)</option></select></div>';
h+='</div>';
h+='<div style="display:flex;gap:8px;margin-top:12px">';
h+='<button onclick="executePALoop()" style="flex:2;padding:12px;background:linear-gradient(135deg,#4A148C,#6A1B9A);color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:800;font-size:0.88rem">\u{1F50A} Execute PA Loop</button>';
h+='<button onclick="this.closest(\'#paLoopPop\').remove()" style="flex:1;padding:12px;background:#eee;border:1px solid #ccc;border-radius:8px;cursor:pointer">Cancel</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}

function executePALoop(){
svU();
var speakers=LV_DEVICES.filter(function(d){return d.cat==='PA'&&d.subcat==='Speaker';});
var amps=LV_DEVICES.filter(function(d){return d.cat==='PA'&&(d.subcat==='Amplifier'||d.subcat==='Equipment');});
var maxSpk=parseInt(document.getElementById('paMaxSpk')?.value)||10;
if(speakers.length===0){alert('No PA speakers found.');return;}
var srcAmp=amps.length>0?amps[0]:speakers[0];
// Sort speakers by proximity to amp (TSP nearest-neighbor)
var ordered=[];var remaining=speakers.slice();
var current={x:srcAmp.x,y:srcAmp.y};
while(remaining.length>0){
var bestI=0,bestD=Infinity;
remaining.forEach(function(s,i){var d=Math.sqrt((s.x-current.x)**2+(s.y-current.y)**2);if(d<bestD){bestD=d;bestI=i;}});
ordered.push(remaining[bestI]);current=remaining[bestI];remaining.splice(bestI,1);
}
// Create PA wires
if(!window._paLoopWires)window._paLoopWires=[];
window._paLoopWires=[];
// Wire from amp to first speaker
window._paLoopWires.push({from:{x:srcAmp.x,y:srcAmp.y},to:{x:ordered[0].x,y:ordered[0].y},type:'main'});
for(var pi=0;pi<ordered.length-1;pi++){
window._paLoopWires.push({from:{x:ordered[pi].x,y:ordered[pi].y},to:{x:ordered[pi+1].x,y:ordered[pi+1].y},type:'loop'});
}
ordered.forEach(function(s,i){s._paZone=1;s._paOrder=i+1;});
draw();
document.getElementById('paLoopPop')?.remove();
document.getElementById('cMode').textContent='\u{1F50A} PA Loop: '+ordered.length+' speakers wired from '+(srcAmp.tag||'amp');
}

// ═══════════════════════════════════════════════════════════════
// ║ CCTV/WiFi RANGE CIRCLES — Coverage Visualization           ║
// ═══════════════════════════════════════════════════════════════
var _showCCTVRange=true;
var _showWiFiRange=true;
var _cctvRangeDefaults={
CCTV_DOME_2MP:15,CCTV_DOME_4MP:20,CCTV_DOME_8MP:25,CCTV_BULLET_4MP:30,CCTV_BULLET_8MP:40,
CCTV_TURRET_4MP:20,CCTV_FISHEYE:10,CCTV_PTZ:50,CCTV_PANORAMIC:15,CCTV_MICRO:8,
CCTV_ANPR:60,CCTV_THERMAL:35
};
var _wifiRangeDefaults={
WIFI_AP_AX:25,WIFI_AP_AXE:30,WIFI_AP_BE:35,WIFI_AP_OUTDOOR:50,WIFI_AP_WALL:20,
SCS_AP:25
};

function _drawCCTVWiFiRanges(){
if(typeof LV_DEVICES==='undefined')return;
LV_DEVICES.forEach(function(d){
if(_hiddenSets.lvDevices.has(d.id))return;
// CCTV range
if(d.cat==='CCTV'&&_showCCTVRange&&d.subcat==='Camera'){
var rangeM=d._rangeM||_cctvRangeDefaults[d.key]||20;
var rangePx=rangeM*ppm/1000;if(rangePx<3)rangePx=rangeM*3; // Fallback if ppm not calibrated
cx.save();cx.globalAlpha=0.08;cx.fillStyle='#283593';
cx.beginPath();cx.arc(d.x,d.y,rangePx,0,Math.PI*2);cx.fill();
cx.globalAlpha=0.3;cx.strokeStyle='#283593';cx.lineWidth=1/zm;cx.setLineDash([3/zm,2/zm]);
cx.beginPath();cx.arc(d.x,d.y,rangePx,0,Math.PI*2);cx.stroke();
cx.setLineDash([]);
// Range label
cx.globalAlpha=0.6;cx.font=Math.max(3,4/zm)+'px JetBrains Mono';cx.textAlign='center';
cx.fillStyle='#283593';cx.fillText(rangeM+'m',d.x,d.y+rangePx+4/zm);
cx.restore();
}
// WiFi range
if((d.cat==='SCS'||d.cat==='WIFI')&&_showWiFiRange&&(d.subcat==='Device'||d.key?.indexOf('WIFI_AP')===0||d.key==='SCS_AP')){
var wRangeM=d._rangeM||_wifiRangeDefaults[d.key]||25;
var wRangePx=wRangeM*ppm/1000;if(wRangePx<3)wRangePx=wRangeM*3;
cx.save();cx.globalAlpha=0.06;cx.fillStyle='#00695C';
cx.beginPath();cx.arc(d.x,d.y,wRangePx,0,Math.PI*2);cx.fill();
cx.globalAlpha=0.25;cx.strokeStyle='#00695C';cx.lineWidth=1/zm;cx.setLineDash([4/zm,2/zm]);
cx.beginPath();cx.arc(d.x,d.y,wRangePx,0,Math.PI*2);cx.stroke();
cx.setLineDash([]);
cx.globalAlpha=0.5;cx.font=Math.max(3,4/zm)+'px JetBrains Mono';cx.textAlign='center';
cx.fillStyle='#00695C';cx.fillText(wRangeM+'m',d.x,d.y+wRangePx+4/zm);
cx.restore();
}
});
}

// ═══ Draw FAS/PA loop wires ═══
function _drawFASPAWires(){
// FAS wires
if(window._fasLoopWires){
window._fasLoopWires.forEach(function(w){
cx.save();
cx.strokeStyle=w.type==='return'?'#FF5722':'#D32F2F';
cx.lineWidth=Math.max(1.2/zm,0.5);
cx.setLineDash(w.type==='return'?[6/zm,3/zm]:[]);
cx.beginPath();cx.moveTo(w.from.x,w.from.y);cx.lineTo(w.to.x,w.to.y);cx.stroke();
cx.setLineDash([]);cx.restore();
});
}
// PA wires
if(window._paLoopWires){
window._paLoopWires.forEach(function(w){
cx.save();
cx.strokeStyle='#7B1FA2';cx.lineWidth=Math.max(1/zm,0.4);
cx.beginPath();cx.moveTo(w.from.x,w.from.y);cx.lineTo(w.to.x,w.to.y);cx.stroke();
cx.restore();
});
}
}

// Auto-apply diversity factors based on application type
function applyDiversityAuto(){
svU();
var facType='Office'; // Default
// Try to detect from zone
if(typeof currentZoneType!=='undefined'&&currentZoneType)facType=currentZoneType;
var divFacs=DIVERSITY_FACTOR[facType]||DIVERSITY_FACTOR.Office;
EL_CIRCUITS.forEach(function(c){
if(c.sys==='LTG')c._diversity=divFacs.lighting||0.9;
else if(c.sys==='UPS')c._diversity=divFacs.ups||0.8;
else if(c.sys==='RAW')c._diversity=divFacs.power||0.7;
else if(c.sys==='HVAC')c._diversity=divFacs.hvac||0.8;
else if(c.sys==='UTL')c._diversity=divFacs.power||0.6;
else if(c.sys==='KIT')c._diversity=divFacs.power||0.6;
else c._diversity=divFacs.power||0.7;
});
draw();
document.getElementById('cMode').textContent='Diversity applied: '+facType+' factors across '+EL_CIRCUITS.length+' circuits';
if(document.getElementById('cktMgrPop'))showCircuitManager();
}

// ═══ UPS EQUIPMENT PLACEMENT ═══
function placeUPSEquip(sizeKey){
var ups=UPS_EQUIP_DB[sizeKey];
if(!ups){alert('Invalid UPS size');return;}
sT('place_ups',sizeKey);
document.getElementById('cMode').textContent='Click to place '+ups.name+' ('+ups.kva+' kVA, '+ups.phase+', '+ups.topology+')';
}

// UPS Equipment Picker Popup
function showUPSPicker(){
var ex=document.getElementById('upsPickerPop');if(ex)ex.remove();
var m=document.createElement('div');m.id='upsPickerPop';
m.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.35);z-index:100001;max-height:85vh;overflow:hidden;min-width:700px;max-width:900px;width:95%;';
var h='<div style="background:linear-gradient(135deg,#1B5E20,#2E7D32);color:#fff;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;">';
h+='<div style="font-weight:700;font-size:0.95rem;">🔋 UPS Equipment — 1 kVA to 300 kVA</div>';
h+='<button onclick="document.getElementById(\'upsPickerPop\').remove()" style="background:none;border:2px solid rgba(255,255,255,0.5);color:#fff;border-radius:50%;width:28px;height:28px;cursor:pointer;font-size:1rem;">\u2715</button></div>';
h+='<div style="padding:12px;overflow-y:auto;max-height:calc(85vh - 60px);">';
h+='<table style="width:100%;border-collapse:collapse;font-size:0.63rem;">';
h+='<thead><tr style="background:#1B5E20;color:#fff;">';
h+='<th style="padding:4px;border:1px solid #666;">kVA</th>';
h+='<th style="padding:4px;border:1px solid #666;">kW</th>';
h+='<th style="padding:4px;border:1px solid #666;">Phase</th>';
h+='<th style="padding:4px;border:1px solid #666;">Input A</th>';
h+='<th style="padding:4px;border:1px solid #666;">Output A</th>';
h+='<th style="padding:4px;border:1px solid #666;">Topology</th>';
h+='<th style="padding:4px;border:1px solid #666;">Battery</th>';
h+='<th style="padding:4px;border:1px solid #666;">Backup</th>';
h+='<th style="padding:4px;border:1px solid #666;">Eff%</th>';
h+='<th style="padding:4px;border:1px solid #666;">Dim (mm)</th>';
h+='<th style="padding:4px;border:1px solid #666;">Wt kg</th>';
h+='<th style="padding:4px;border:1px solid #666;">Place</th>';
h+='</tr></thead><tbody>';
Object.keys(UPS_EQUIP_DB).forEach(function(k,i){
var u=UPS_EQUIP_DB[k];
var bg=i%2===0?'#E8F5E9':'#fff';
var isSmall=u.kva<=10;
h+='<tr style="background:'+bg+';">';
h+='<td style="padding:3px 4px;border:1px solid #ddd;font-weight:700;color:#1B5E20;">'+u.kva+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;">'+u.kw+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;">'+u.phase+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;">'+u.inputA+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;">'+u.outputA+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;font-size:0.55rem;">'+(isSmall?'Line Int.':'Online DC')+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;font-size:0.55rem;">'+u.battType+' x'+u.battQty+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;">'+u.backupMin+' bar</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;">'+u.eff+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;font-size:0.52rem;">'+u.dim+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;">'+u.wt+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;"><button onclick="document.getElementById(\'upsPickerPop\').remove();placeUPSEquip(\''+k+'\')" style="padding:2px 8px;background:#4CAF50;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.55rem;font-weight:700;">\u25C9 Place</button></td>';
h+='</tr>';
});
h+='</tbody></table>';
h+='<div style="margin-top:8px;font-size:0.6rem;color:#666;padding:6px;background:#F1F8E9;border-radius:4px;">';
h+='<strong>Standard:</strong> IS 16270 | <strong>Input:</strong> 3P+N+E (415V) or 1P+N+E (230V) | <strong>Output:</strong> Regulated sine wave | <strong>THD:</strong> <3% | <strong>Transfer:</strong> 0ms (Online DC)';
h+='</div></div>';
m.innerHTML=h;document.body.appendChild(m);
}

// ═══ CABLE TRAY SIZE MAPPING for toolbar buttons ═══
// Map simple CT_xxxxx keys to actual CTRAY_DB entries
var CTRAY_SIZE_MAP={
'CT_100x50':'CT_P_100x50', 'CT_200x50':'CT_P_200x50', 'CT_300x50':'CT_P_300x50',
'CT_400x100':'CT_P_450x100', 'CT_600x100':'CT_P_600x100',
'CT_150x50':'CT_P_150x50','CT_450x50':'CT_P_450x50','CT_600x50':'CT_P_600x50',
'CT_750x50':'CT_P_750x50','CT_900x50':'CT_P_900x50','CT_1000x50':'CT_P_1000x50',
'CT_F_100x25':'CT_P_100x25'
};


// ─── CONDUIT DATABASE (IS 9537) ───
var CONDUIT_DB={
'CD_20':{name:'20mm Conduit',dn:20,id:17.8,area:249,fillArea:100,maxWires:{1.5:4,2.5:3,4:1},material:'PVC',is:'IS 9537',col:'#795548',plan:{w:4}},
'CD_25':{name:'25mm Conduit',dn:25,id:22.5,area:398,fillArea:159,maxWires:{1.5:7,2.5:5,4:3,6:2},material:'PVC',is:'IS 9537',col:'#795548',plan:{w:5}},
'CD_32':{name:'32mm Conduit',dn:32,id:28.3,area:629,fillArea:252,maxWires:{1.5:12,2.5:8,4:5,6:3,10:2},material:'PVC',is:'IS 9537',col:'#795548',plan:{w:6}},
// GI Conduit (IS 9537 Part 2)
'CD_GI_20':{name:'20mm GI Conduit',dn:20,id:17.0,area:227,fillArea:91,maxWires:{1.5:3,2.5:2,4:1},material:'GI',is:'IS 9537-2',col:'#546E7A',plan:{w:4}},
'CD_GI_25':{name:'25mm GI Conduit',dn:25,id:21.5,area:363,fillArea:145,maxWires:{1.5:6,2.5:4,4:2,6:1},material:'GI',is:'IS 9537-2',col:'#546E7A',plan:{w:5}},
'CD_GI_32':{name:'32mm GI Conduit',dn:32,id:27.3,area:585,fillArea:234,maxWires:{1.5:10,2.5:7,4:4,6:2,10:1},material:'GI',is:'IS 9537-2',col:'#546E7A',plan:{w:6}},
// Flexible Conduit
'CD_FLEX_20':{name:'20mm Flexible Conduit',dn:20,id:17.0,area:227,fillArea:91,maxWires:{1.5:3,2.5:2},material:'PVC Flex',is:'IS 9537',col:'#8D6E63',plan:{w:4},flex:true},
'CD_FLEX_25':{name:'25mm Flexible Conduit',dn:25,id:21.0,area:346,fillArea:138,maxWires:{1.5:6,2.5:4,4:2},material:'PVC Flex',is:'IS 9537',col:'#8D6E63',plan:{w:5},flex:true}
};
// ─── CONDUIT FITTINGS DATABASE ───
var CONDUIT_FIT_DB={
// Bends (Normal & Inspection)
'CB_20_N':{name:'20mm Normal Bend',dn:20,type:'bend',angle:90,inspection:false,material:'PVC',plan:{w:8,h:8},sym:'⌐'},
'CB_25_N':{name:'25mm Normal Bend',dn:25,type:'bend',angle:90,inspection:false,material:'PVC',plan:{w:9,h:9},sym:'⌐'},
'CB_32_N':{name:'32mm Normal Bend',dn:32,type:'bend',angle:90,inspection:false,material:'PVC',plan:{w:10,h:10},sym:'⌐'},
'CB_20_I':{name:'20mm Inspection Bend',dn:20,type:'bend',angle:90,inspection:true,material:'PVC',plan:{w:8,h:8},sym:'⌐○'},
'CB_25_I':{name:'25mm Inspection Bend',dn:25,type:'bend',angle:90,inspection:true,material:'PVC',plan:{w:9,h:9},sym:'⌐○'},
// Tee (Through + Branch)
'CT_20':{name:'20mm Conduit Tee',dn:20,type:'tee',material:'PVC',plan:{w:8,h:8},sym:'⊤'},
'CT_25':{name:'25mm Conduit Tee',dn:25,type:'tee',material:'PVC',plan:{w:9,h:9},sym:'⊤'},
'CT_32':{name:'32mm Conduit Tee',dn:32,type:'tee',material:'PVC',plan:{w:10,h:10},sym:'⊤'},
// Couplers / Connectors
'CC_20':{name:'20mm Coupler',dn:20,type:'coupler',material:'PVC',plan:{w:6,h:4},sym:'═'},
'CC_25':{name:'25mm Coupler',dn:25,type:'coupler',material:'PVC',plan:{w:7,h:5},sym:'═'},
'CC_32':{name:'32mm Coupler',dn:32,type:'coupler',material:'PVC',plan:{w:8,h:5},sym:'═'},
// Saddle Clips
'CS_20':{name:'20mm Saddle Clip',dn:20,type:'saddle',material:'PVC',plan:{w:4,h:4},sym:'⌢'},
'CS_25':{name:'25mm Saddle Clip',dn:25,type:'saddle',material:'PVC',plan:{w:5,h:5},sym:'⌢'},
'CS_32':{name:'32mm Saddle Clip',dn:32,type:'saddle',material:'PVC',plan:{w:6,h:6},sym:'⌢'},
// Junction Boxes (Round & Square)
'CJ_20_R':{name:'20mm Round JB (Deep)',dn:20,type:'junction',shape:'round',depth:47,material:'PVC',plan:{w:10,h:10},sym:'○'},
'CJ_25_R':{name:'25mm Round JB (Deep)',dn:25,type:'junction',shape:'round',depth:47,material:'PVC',plan:{w:12,h:12},sym:'○'},
'CJ_32_S':{name:'32mm Square JB',dn:32,type:'junction',shape:'square',depth:50,material:'GI',plan:{w:14,h:14},sym:'□'},
// Adaptors (PVC to GI / Conduit to Box)
'CA_20':{name:'20mm Adaptor (PVC-GI)',dn:20,type:'adaptor',material:'Brass',plan:{w:5,h:4},sym:'⊳'},
'CA_25':{name:'25mm Adaptor (PVC-GI)',dn:25,type:'adaptor',material:'Brass',plan:{w:6,h:5},sym:'⊳'},
// Conduit-to-Box Connector (Male/Female)
'CBC_20_M':{name:'20mm Male Connector',dn:20,type:'connector',gender:'male',material:'PVC',plan:{w:5,h:4},sym:'⊢'},
'CBC_25_M':{name:'25mm Male Connector',dn:25,type:'connector',gender:'male',material:'PVC',plan:{w:6,h:5},sym:'⊢'},
'CBC_32_M':{name:'32mm Male Connector',dn:32,type:'connector',gender:'male',material:'PVC',plan:{w:7,h:5},sym:'⊢'},
// Bushings
'CBU_20':{name:'20mm Bush',dn:20,type:'bush',material:'PVC',plan:{w:4,h:4},sym:'⊙'},
'CBU_25':{name:'25mm Bush',dn:25,type:'bush',material:'PVC',plan:{w:5,h:5},sym:'⊙'},
// Fan Hooks / Ceiling Plate
'CFH':{name:'Ceiling Fan Hook (GI)',type:'fanhook',material:'GI 16mm',loadCapacity:100,plan:{w:8,h:8},sym:'⊛'},
// Circular Box (1-way / 2-way / 3-way / 4-way)
'CRB_1':{name:'1-Way Circular Box',type:'circularbox',ways:1,depth:35,material:'PVC',plan:{w:8,h:8},sym:'①'},
'CRB_2':{name:'2-Way Circular Box (Through)',type:'circularbox',ways:2,depth:35,material:'PVC',plan:{w:8,h:8},sym:'②'},
'CRB_3':{name:'3-Way Circular Box',type:'circularbox',ways:3,depth:47,material:'PVC',plan:{w:10,h:10},sym:'③'},
'CRB_4':{name:'4-Way Circular Box',type:'circularbox',ways:4,depth:47,material:'PVC',plan:{w:10,h:10},sym:'④'}
};

// ─── CABLE TRAY DATABASE ───
var CTRAY_DB={
// ═══════════════════════════════════════════════════════════════
// CABLE TRAY DATABASE — IEC 61537 / IS 16221
// Types: P=Perforated, L=Ladder, HD=Heavy Duty GS, BK=Basket
// Perforated: Full chart — W:100-1200 × H:25/40/50/75/100 × T:1.2-2.5mm
// Fill area = 40% gross | Standard lengths: 2500/3000mm
// Finishes: HDG, Pre-Galv, Aluminum, SS304, SS316, PC, HDG+PC
// ═══════════════════════════════════════════════════════════════

// ─── TYPE 1: PERFORATED CABLE TRAY (IEC 61537 / IS 16221) ───
// Punch pattern per international practice, straight/reverse inward flange
// Bottom coupling on wider than 600mm for alignment
// Certified for electrical continuity & impact test IEC 61537

// Width 100mm
'CT_P_100x25':{name:'Perf 100×25',type:'Perforated',w:100,h:25,t:[1.6,2.0,2.5],area:2500,fillArea:1000,material:'GI 1.6mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:150,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-100-25',Snake:'SN100-25',Hutaib:'HT-100-25'}},
'CT_P_100x40':{name:'Perf 100×40',type:'Perforated',w:100,h:40,t:[1.6,2.0,2.5],area:4000,fillArea:1600,material:'GI 1.6mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:150,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-100-40',Snake:'SN100-40'}},
'CT_P_100x50':{name:'Perf 100×50',type:'Perforated',w:100,h:50,t:[1.2,1.6,2.0,2.5],area:5000,fillArea:2000,material:'GI 1.6mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:150,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-100-50',Snake:'SN100-50'}},

// Width 150mm
'CT_P_150x25':{name:'Perf 150×25',type:'Perforated',w:150,h:25,t:[1.6,2.0,2.5],area:3750,fillArea:1500,material:'GI 1.6mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:200,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-150-25',Snake:'SN150-25'}},
'CT_P_150x40':{name:'Perf 150×40',type:'Perforated',w:150,h:40,t:[1.6,2.0,2.5],area:6000,fillArea:2400,material:'GI 1.6mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:200,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-150-40',Snake:'SN150-40'}},
'CT_P_150x50':{name:'Perf 150×50',type:'Perforated',w:150,h:50,t:[1.2,1.6,2.0,2.5],area:7500,fillArea:3000,material:'GI 1.6mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:200,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-150-50',Snake:'SN150-50'}},
'CT_P_150x75':{name:'Perf 150×75',type:'Perforated',w:150,h:75,t:[2.0,2.5],area:11250,fillArea:4500,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:200,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-150-75',Snake:'SN150-75'}},

// Width 200mm
'CT_P_200x25':{name:'Perf 200×25',type:'Perforated',w:200,h:25,t:[1.6,2.0,2.5],area:5000,fillArea:2000,material:'GI 1.6mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:250,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-200-25',Snake:'SN200-25'}},
'CT_P_200x40':{name:'Perf 200×40',type:'Perforated',w:200,h:40,t:[1.6,2.0,2.5],area:8000,fillArea:3200,material:'GI 1.6mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:250,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-200-40',Snake:'SN200-40'}},
'CT_P_200x50':{name:'Perf 200×50',type:'Perforated',w:200,h:50,t:[1.2,1.6,2.0,2.5],area:10000,fillArea:4000,material:'GI 1.6mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:250,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-200-50',Snake:'SN200-50'}},
'CT_P_200x75':{name:'Perf 200×75',type:'Perforated',w:200,h:75,t:[1.6,2.0,2.5],area:15000,fillArea:6000,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:250,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-200-75',Snake:'SN200-75'}},
'CT_P_200x100':{name:'Perf 200×100',type:'Perforated',w:200,h:100,t:[1.6,2.0,2.5],area:20000,fillArea:8000,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:250,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-200-100',Snake:'SN200-100'}},

// Width 300mm
'CT_P_300x25':{name:'Perf 300×25',type:'Perforated',w:300,h:25,t:[1.6,2.0,2.5],area:7500,fillArea:3000,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:350,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-300-25',Snake:'SN300-25'}},
'CT_P_300x40':{name:'Perf 300×40',type:'Perforated',w:300,h:40,t:[1.6,2.0,2.5],area:12000,fillArea:4800,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:350,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-300-40',Snake:'SN300-40'}},
'CT_P_300x50':{name:'Perf 300×50',type:'Perforated',w:300,h:50,t:[1.2,1.6,2.0,2.5],area:15000,fillArea:6000,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:350,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-300-50',Snake:'SN300-50'}},
'CT_P_300x75':{name:'Perf 300×75',type:'Perforated',w:300,h:75,t:[1.6,2.0,2.5],area:22500,fillArea:9000,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:350,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-300-75',Snake:'SN300-75'}},
'CT_P_300x100':{name:'Perf 300×100',type:'Perforated',w:300,h:100,t:[1.6,2.0,2.5],area:30000,fillArea:12000,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:350,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-300-100',Snake:'SN300-100'}},

// Width 450mm
'CT_P_450x25':{name:'Perf 450×25',type:'Perforated',w:450,h:25,t:[2.0,2.5],area:11250,fillArea:4500,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:500,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-450-25',Snake:'SN450-25'}},
'CT_P_450x40':{name:'Perf 450×40',type:'Perforated',w:450,h:40,t:[1.6,2.0,2.5],area:18000,fillArea:7200,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:500,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-450-40',Snake:'SN450-40'}},
'CT_P_450x50':{name:'Perf 450×50',type:'Perforated',w:450,h:50,t:[1.2,1.6,2.0,2.5],area:22500,fillArea:9000,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:500,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-450-50',Snake:'SN450-50'}},
'CT_P_450x75':{name:'Perf 450×75',type:'Perforated',w:450,h:75,t:[1.6,2.0,2.5],area:33750,fillArea:13500,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:500,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-450-75',Snake:'SN450-75'}},
'CT_P_450x100':{name:'Perf 450×100',type:'Perforated',w:450,h:100,t:[1.6,2.0,2.5],area:45000,fillArea:18000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:500,
  flange:'Straight/Reverse inward',brands:{SuperTray:'PT-450-100',Snake:'SN450-100'}},

// Width 600mm — bottom coupling for alignment
'CT_P_600x40':{name:'Perf 600×40',type:'Perforated',w:600,h:40,t:[1.6,2.0,2.5],area:24000,fillArea:9600,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:650,
  flange:'Straight/Reverse inward',bottomCoupling:true,brands:{SuperTray:'PT-600-40',Snake:'SN600-40'}},
'CT_P_600x50':{name:'Perf 600×50',type:'Perforated',w:600,h:50,t:[2.0,2.5],area:30000,fillArea:12000,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:650,
  flange:'Straight/Reverse inward',bottomCoupling:true,brands:{SuperTray:'PT-600-50',Snake:'SN600-50'}},
'CT_P_600x75':{name:'Perf 600×75',type:'Perforated',w:600,h:75,t:[1.6,2.0,2.5],area:45000,fillArea:18000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:650,
  flange:'Straight/Reverse inward',bottomCoupling:true,brands:{SuperTray:'PT-600-75',Snake:'SN600-75'}},
'CT_P_600x100':{name:'Perf 600×100',type:'Perforated',w:600,h:100,t:[1.6,2.0,2.5],area:60000,fillArea:24000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:650,
  flange:'Straight/Reverse inward',bottomCoupling:true,brands:{SuperTray:'PT-600-100',Snake:'SN600-100'}},

// Width 750mm
'CT_P_750x40':{name:'Perf 750×40',type:'Perforated',w:750,h:40,t:[2.0,2.5],area:30000,fillArea:12000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:800,
  flange:'Straight/Reverse inward',bottomCoupling:true,brands:{SuperTray:'PT-750-40',Snake:'SN750-40'}},
'CT_P_750x50':{name:'Perf 750×50',type:'Perforated',w:750,h:50,t:[2.0,2.5],area:37500,fillArea:15000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:800,
  flange:'Straight/Reverse inward',bottomCoupling:true,brands:{SuperTray:'PT-750-50',Snake:'SN750-50'}},
'CT_P_750x75':{name:'Perf 750×75',type:'Perforated',w:750,h:75,t:[2.0,2.5],area:56250,fillArea:22500,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:800,
  flange:'Straight/Reverse inward',bottomCoupling:true,brands:{SuperTray:'PT-750-75',Snake:'SN750-75'}},
'CT_P_750x100':{name:'Perf 750×100',type:'Perforated',w:750,h:100,t:[2.0,2.5],area:75000,fillArea:30000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:800,
  flange:'Straight/Reverse inward',bottomCoupling:true,brands:{SuperTray:'PT-750-100',Snake:'SN750-100'}},

// Width 900mm
'CT_P_900x50':{name:'Perf 900×50',type:'Perforated',w:900,h:50,t:[2.5],area:45000,fillArea:18000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:950,
  flange:'Straight/Reverse inward',bottomCoupling:true,brands:{SuperTray:'PT-900-50'}},
'CT_P_900x75':{name:'Perf 900×75',type:'Perforated',w:900,h:75,t:[1.6,2.0,2.5],area:67500,fillArea:27000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:950,
  flange:'Straight/Reverse inward',bottomCoupling:true,brands:{SuperTray:'PT-900-75'}},
'CT_P_900x100':{name:'Perf 900×100',type:'Perforated',w:900,h:100,t:[1.6,2.0,2.5],area:90000,fillArea:36000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:950,
  flange:'Straight/Reverse inward',bottomCoupling:true,brands:{SuperTray:'PT-900-100'}},

// Width 1000mm
'CT_P_1000x50':{name:'Perf 1000×50',type:'Perforated',w:1000,h:50,t:[2.5],area:50000,fillArea:20000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:1050,
  flange:'Straight/Reverse inward',bottomCoupling:true,brands:{SuperTray:'PT-1000-50'}},
'CT_P_1000x75':{name:'Perf 1000×75',type:'Perforated',w:1000,h:75,t:[1.6,2.0,2.5],area:75000,fillArea:30000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:1050,
  flange:'Straight/Reverse inward',bottomCoupling:true,brands:{SuperTray:'PT-1000-75'}},
'CT_P_1000x100':{name:'Perf 1000×100',type:'Perforated',w:1000,h:100,t:[2.0,2.5],area:100000,fillArea:40000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:1050,
  flange:'Straight/Reverse inward',bottomCoupling:true,brands:{SuperTray:'PT-1000-100'}},

// Width 1200mm
'CT_P_1200x75':{name:'Perf 1200×75',type:'Perforated',w:1200,h:75,t:[2.0,2.5],area:90000,fillArea:36000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:1250,
  flange:'Straight/Reverse inward',bottomCoupling:true,brands:{SuperTray:'PT-1200-75'}},
'CT_P_1200x100':{name:'Perf 1200×100',type:'Perforated',w:1200,h:100,t:[2.0,2.5],area:120000,fillArea:48000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IEC 61537 / IS 16221',stdLen:[2500,3000],jbW:1250,
  flange:'Straight/Reverse inward',bottomCoupling:true,brands:{SuperTray:'PT-1200-100'}},

// ─── TYPE 2: LADDER TYPE CABLE TRAY (GI — IS 16221/IEC 61537) ───
'CT_L_100x25':{name:'Ladder 100×25',type:'Ladder',w:100,h:25,t:[1.6],area:2500,fillArea:1000,material:'GI 1.6mm',finish:'HDG',elev:3000,is:'IS 16221',jbW:150},
'CT_L_150x25':{name:'Ladder 150×25',type:'Ladder',w:150,h:25,t:[1.6],area:3750,fillArea:1500,material:'GI 1.6mm',finish:'HDG',elev:3000,is:'IS 16221',jbW:200},
'CT_L_200x50':{name:'Ladder 200×50',type:'Ladder',w:200,h:50,t:[2.0],area:10000,fillArea:4000,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IS 16221',jbW:250},
'CT_L_300x50':{name:'Ladder 300×50',type:'Ladder',w:300,h:50,t:[2.0],area:15000,fillArea:6000,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IS 16221',jbW:350},
'CT_L_450x50':{name:'Ladder 450×50',type:'Ladder',w:450,h:50,t:[2.0],area:22500,fillArea:9000,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IS 16221',jbW:500},
'CT_L_600x50':{name:'Ladder 600×50',type:'Ladder',w:600,h:50,t:[2.5],area:30000,fillArea:12000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IS 16221',jbW:650,bottomCoupling:true},
'CT_L_750x50':{name:'Ladder 750×50',type:'Ladder',w:750,h:50,t:[2.5],area:37500,fillArea:15000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IS 16221',jbW:800,bottomCoupling:true},
'CT_L_300x75':{name:'Ladder 300×75',type:'Ladder',w:300,h:75,t:[2.0],area:22500,fillArea:9000,material:'GI 2.0mm',finish:'HDG',elev:3000,is:'IS 16221',jbW:350},
'CT_L_450x75':{name:'Ladder 450×75',type:'Ladder',w:450,h:75,t:[2.5],area:33750,fillArea:13500,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IS 16221',jbW:500},
'CT_L_600x75':{name:'Ladder 600×75',type:'Ladder',w:600,h:75,t:[2.5],area:45000,fillArea:18000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IS 16221',jbW:650,bottomCoupling:true},
'CT_L_750x75':{name:'Ladder 750×75',type:'Ladder',w:750,h:75,t:[2.5],area:56250,fillArea:22500,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IS 16221',jbW:800,bottomCoupling:true},
'CT_L_600x100':{name:'Ladder 600×100',type:'Ladder',w:600,h:100,t:[2.5],area:60000,fillArea:24000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IS 16221',jbW:650,bottomCoupling:true},
'CT_L_750x100':{name:'Ladder 750×100',type:'Ladder',w:750,h:100,t:[2.5],area:75000,fillArea:30000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IS 16221',jbW:800,bottomCoupling:true},
'CT_L_900x100':{name:'Ladder 900×100',type:'Ladder',w:900,h:100,t:[2.5],area:90000,fillArea:36000,material:'GI 2.5mm',finish:'HDG',elev:3000,is:'IS 16221',jbW:950,bottomCoupling:true},

// ─── TYPE 3: HEAVY DUTY GS CHANNEL (IS 2062) ───
'CT_HD_200x50':{name:'HD GS 200×50',type:'HD GS Channel',w:200,h:50,t:[2.5],area:10000,fillArea:4000,material:'GS Channel/Angle IS 2062',finish:'HDG',elev:3000,is:'IS 2062',jbW:250},
'CT_HD_300x50':{name:'HD GS 300×50',type:'HD GS Channel',w:300,h:50,t:[2.5],area:15000,fillArea:6000,material:'GS Channel/Angle IS 2062',finish:'HDG',elev:3000,is:'IS 2062',jbW:350},
'CT_HD_300x75':{name:'HD GS 300×75',type:'HD GS Channel',w:300,h:75,t:[3.0],area:22500,fillArea:9000,material:'GS Channel/Angle IS 2062',finish:'HDG',elev:3000,is:'IS 2062',jbW:350},
'CT_HD_450x75':{name:'HD GS 450×75',type:'HD GS Channel',w:450,h:75,t:[3.0],area:33750,fillArea:13500,material:'GS Channel/Angle IS 2062',finish:'HDG',elev:3000,is:'IS 2062',jbW:500},
'CT_HD_600x75':{name:'HD GS 600×75',type:'HD GS Channel',w:600,h:75,t:[3.0],area:45000,fillArea:18000,material:'GS Channel/Angle IS 2062',finish:'HDG',elev:3000,is:'IS 2062',jbW:650,bottomCoupling:true},
'CT_HD_750x75':{name:'HD GS 750×75',type:'HD GS Channel',w:750,h:75,t:[3.0],area:56250,fillArea:22500,material:'GS Channel/Angle IS 2062',finish:'HDG',elev:3000,is:'IS 2062',jbW:800,bottomCoupling:true},
'CT_HD_600x100':{name:'HD GS 600×100',type:'HD GS Channel',w:600,h:100,t:[3.0],area:60000,fillArea:24000,material:'GS Channel/Angle IS 2062',finish:'HDG',elev:3000,is:'IS 2062',jbW:650,bottomCoupling:true},
'CT_HD_900x100':{name:'HD GS 900×100',type:'HD GS Channel',w:900,h:100,t:[3.0],area:90000,fillArea:36000,material:'GS Channel/Angle IS 2062',finish:'HDG',elev:3000,is:'IS 2062',jbW:950,bottomCoupling:true},

// ─── TYPE 4: BASKET / CABLOFOIL (Wire Mesh — IEC 61537) ───
'CT_BK_100x25':{name:'Basket 100×25',type:'Basket/Cablofoil',w:100,h:25,t:[2.0],area:2500,fillArea:1000,material:'GI Wire Mesh',finish:'Pre-Galv',elev:3000,is:'IEC 61537',jbW:150},
'CT_BK_150x25':{name:'Basket 150×25',type:'Basket/Cablofoil',w:150,h:25,t:[2.0],area:3750,fillArea:1500,material:'GI Wire Mesh',finish:'Pre-Galv',elev:3000,is:'IEC 61537',jbW:200},
'CT_BK_200x25':{name:'Basket 200×25',type:'Basket/Cablofoil',w:200,h:25,t:[2.0],area:5000,fillArea:2000,material:'GI Wire Mesh',finish:'Pre-Galv',elev:3000,is:'IEC 61537',jbW:250},
'CT_BK_300x25':{name:'Basket 300×25',type:'Basket/Cablofoil',w:300,h:25,t:[2.0],area:7500,fillArea:3000,material:'GI Wire Mesh',finish:'Pre-Galv',elev:3000,is:'IEC 61537',jbW:350},
'CT_BK_200x50':{name:'Basket 200×50',type:'Basket/Cablofoil',w:200,h:50,t:[2.0],area:10000,fillArea:4000,material:'GI Wire Mesh',finish:'Pre-Galv',elev:3000,is:'IEC 61537',jbW:250},
'CT_BK_300x50':{name:'Basket 300×50',type:'Basket/Cablofoil',w:300,h:50,t:[2.0],area:15000,fillArea:6000,material:'GI Wire Mesh',finish:'Pre-Galv',elev:3000,is:'IEC 61537',jbW:350},
'CT_BK_450x50':{name:'Basket 450×50',type:'Basket/Cablofoil',w:450,h:50,t:[2.0],area:22500,fillArea:9000,material:'GI Wire Mesh',finish:'Pre-Galv',elev:3000,is:'IEC 61537',jbW:500},
'CT_BK_600x50':{name:'Basket 600×50',type:'Basket/Cablofoil',w:600,h:50,t:[2.0],area:30000,fillArea:12000,material:'GI Wire Mesh',finish:'Pre-Galv',elev:3000,is:'IEC 61537',jbW:650},
'CT_BK_300x75':{name:'Basket 300×75',type:'Basket/Cablofoil',w:300,h:75,t:[2.0],area:22500,fillArea:9000,material:'GI Wire Mesh',finish:'Pre-Galv',elev:3000,is:'IEC 61537',jbW:350},
'CT_BK_450x75':{name:'Basket 450×75',type:'Basket/Cablofoil',w:450,h:75,t:[2.0],area:33750,fillArea:13500,material:'GI Wire Mesh',finish:'Pre-Galv',elev:3000,is:'IEC 61537',jbW:500},
'CT_BK_600x75':{name:'Basket 600×75',type:'Basket/Cablofoil',w:600,h:75,t:[2.0],area:45000,fillArea:18000,material:'GI Wire Mesh',finish:'Pre-Galv',elev:3000,is:'IEC 61537',jbW:650}
};
// Available cable tray finishes
var CTRAY_FINISHES=['HDG (Hot Dip Galvanized)','Pre-Galvanized','Aluminum','SS304','SS316','Powder Coated (PC)','HDG + PC','Marine Grade Aluminum'];

// ═══════════════════════════════════════════════════════════════════════
// ═══ CEILING TRUNKING DATABASE — Joggled Design with Cover ═══════════
// ═══ Per JPC Spec: W:50-600, H:40/50/75/100, Base/Cover Thickness ═══
// ═══════════════════════════════════════════════════════════════════════
var EL_CEILTRUNKS=[];
var CEIL_TRUNK_DB={
// Width 50mm
'CLT_50x40':{name:'CT 50×40',w:50,h:40,baseT:1.2,coverT:1.2,area:2000,fillArea:800,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:100,thickOpts:['1.2/1.2','1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0']},
'CLT_50x50':{name:'CT 50×50',w:50,h:50,baseT:1.2,coverT:1.2,area:2500,fillArea:1000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:100,thickOpts:['1.2/1.2','1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0']},
// Width 75mm
'CLT_75x40':{name:'CT 75×40',w:75,h:40,baseT:1.2,coverT:1.2,area:3000,fillArea:1200,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:125,thickOpts:['1.2/1.2','1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0']},
'CLT_75x50':{name:'CT 75×50',w:75,h:50,baseT:1.2,coverT:1.2,area:3750,fillArea:1500,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:125,thickOpts:['1.2/1.2','1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0']},
// Width 100mm (H:75/100 available)
'CLT_100x40':{name:'CT 100×40',w:100,h:40,baseT:1.2,coverT:1.2,area:4000,fillArea:1600,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:150,thickOpts:['1.2/1.2','1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0']},
'CLT_100x50':{name:'CT 100×50',w:100,h:50,baseT:1.6,coverT:1.2,area:5000,fillArea:2000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:150,thickOpts:['1.2/1.2','1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0']},
'CLT_100x75':{name:'CT 100×75',w:100,h:75,baseT:1.6,coverT:1.6,area:7500,fillArea:3000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:150,thickOpts:['1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0','3.0/1.6']},
'CLT_100x100':{name:'CT 100×100',w:100,h:100,baseT:2.0,coverT:1.6,area:10000,fillArea:4000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:150,thickOpts:['1.6/1.6','2.0/1.6','2.0/2.0','3.0/1.6']},
// Width 150mm
'CLT_150x40':{name:'CT 150×40',w:150,h:40,baseT:1.2,coverT:1.2,area:6000,fillArea:2400,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:200,thickOpts:['1.2/1.2','1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0']},
'CLT_150x50':{name:'CT 150×50',w:150,h:50,baseT:1.6,coverT:1.2,area:7500,fillArea:3000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:200,thickOpts:['1.2/1.2','1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0']},
'CLT_150x75':{name:'CT 150×75',w:150,h:75,baseT:2.0,coverT:1.6,area:11250,fillArea:4500,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:200,thickOpts:['1.6/1.6','2.0/1.6','2.0/2.0','3.0/1.6']},
'CLT_150x100':{name:'CT 150×100',w:150,h:100,baseT:2.0,coverT:2.0,area:15000,fillArea:6000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:200,thickOpts:['2.0/1.6','2.0/2.0','3.0/1.6']},
// Width 200mm
'CLT_200x40':{name:'CT 200×40',w:200,h:40,baseT:1.2,coverT:1.2,area:8000,fillArea:3200,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:250,thickOpts:['1.2/1.2','1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0']},
'CLT_200x50':{name:'CT 200×50',w:200,h:50,baseT:1.6,coverT:1.2,area:10000,fillArea:4000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:250,thickOpts:['1.2/1.2','1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0']},
'CLT_200x75':{name:'CT 200×75',w:200,h:75,baseT:2.0,coverT:1.6,area:15000,fillArea:6000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:250,thickOpts:['1.6/1.6','2.0/1.6','2.0/2.0','3.0/1.6']},
'CLT_200x100':{name:'CT 200×100',w:200,h:100,baseT:2.0,coverT:2.0,area:20000,fillArea:8000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:250,thickOpts:['2.0/1.6','2.0/2.0','3.0/1.6']},
// Width 300mm
'CLT_300x40':{name:'CT 300×40',w:300,h:40,baseT:1.6,coverT:1.2,area:12000,fillArea:4800,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:350,thickOpts:['1.2/1.2','1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0','3.0/1.6']},
'CLT_300x50':{name:'CT 300×50',w:300,h:50,baseT:1.6,coverT:1.6,area:15000,fillArea:6000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:350,thickOpts:['1.2/1.2','1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0','3.0/1.6']},
'CLT_300x75':{name:'CT 300×75',w:300,h:75,baseT:2.0,coverT:1.6,area:22500,fillArea:9000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:350,thickOpts:['1.6/1.6','2.0/1.6','2.0/2.0','3.0/1.6']},
'CLT_300x100':{name:'CT 300×100',w:300,h:100,baseT:2.0,coverT:2.0,area:30000,fillArea:12000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:350,thickOpts:['2.0/1.6','2.0/2.0','3.0/1.6']},
// Width 400mm
'CLT_400x50':{name:'CT 400×50',w:400,h:50,baseT:1.6,coverT:1.6,area:20000,fillArea:8000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:450,thickOpts:['1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0','3.0/1.6']},
'CLT_400x75':{name:'CT 400×75',w:400,h:75,baseT:2.0,coverT:1.6,area:30000,fillArea:12000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:450,thickOpts:['1.6/1.6','2.0/1.6','2.0/2.0','3.0/1.6']},
'CLT_400x100':{name:'CT 400×100',w:400,h:100,baseT:2.0,coverT:2.0,area:40000,fillArea:16000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:450,thickOpts:['2.0/1.6','2.0/2.0','3.0/1.6']},
// Width 450mm
'CLT_450x50':{name:'CT 450×50',w:450,h:50,baseT:1.6,coverT:1.6,area:22500,fillArea:9000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:500,thickOpts:['1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0','3.0/1.6']},
'CLT_450x75':{name:'CT 450×75',w:450,h:75,baseT:2.0,coverT:1.6,area:33750,fillArea:13500,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:500,thickOpts:['1.6/1.6','2.0/1.6','2.0/2.0','3.0/1.6']},
'CLT_450x100':{name:'CT 450×100',w:450,h:100,baseT:2.0,coverT:2.0,area:45000,fillArea:18000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:500,thickOpts:['2.0/1.6','2.0/2.0','3.0/1.6']},
// Width 600mm
'CLT_600x50':{name:'CT 600×50',w:600,h:50,baseT:1.6,coverT:1.6,area:30000,fillArea:12000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:650,thickOpts:['1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0','3.0/1.6']},
'CLT_600x75':{name:'CT 600×75',w:600,h:75,baseT:2.0,coverT:1.6,area:45000,fillArea:18000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:650,thickOpts:['1.6/1.6','2.0/1.6','2.0/2.0','3.0/1.6']},
'CLT_600x100':{name:'CT 600×100',w:600,h:100,baseT:2.0,coverT:2.0,area:60000,fillArea:24000,finish:'HDG',elev:3000,stdLen:[2500,3000],is:'IS 16221',jbW:650,thickOpts:['2.0/1.6','2.0/2.0','3.0/1.6']}
};
// Ceiling Trunking LV Services — each with distinct color
var TRUNK_SERVICES={
'DATA':{name:'Data / LAN',abbr:'DATA',col:'#1565C0',fill:'rgba(21,101,192,0.2)',dash:[]},
'CCTV':{name:'CCTV / Surveillance',abbr:'CCTV',col:'#6A1B9A',fill:'rgba(106,27,154,0.2)',dash:[]},
'WIFI':{name:'WiFi / WAP',abbr:'WIFI',col:'#00838F',fill:'rgba(0,131,143,0.2)',dash:[]},
'PA':{name:'PA / Audio',abbr:'PA',col:'#AD1457',fill:'rgba(173,20,87,0.2)',dash:[]},
'BMS':{name:'BMS / Automation',abbr:'BMS',col:'#F57F17',fill:'rgba(245,127,23,0.2)',dash:[]},
'ACS':{name:'Access Control',abbr:'ACS',col:'#2E7D32',fill:'rgba(46,125,50,0.2)',dash:[]},
'TEL':{name:'Telephone / EPABX',abbr:'TEL',col:'#0277BD',fill:'rgba(2,119,189,0.2)',dash:[]},
'TV':{name:'TV / IPTV / CATV',abbr:'TV',col:'#4527A0',fill:'rgba(69,39,160,0.2)',dash:[]},
'FA':{name:'Fire Alarm',abbr:'FA',col:'#C62828',fill:'rgba(198,40,40,0.2)',dash:[8,4]},
'ICM':{name:'Intercom',abbr:'ICM',col:'#E65100',fill:'rgba(230,81,0,0.2)',dash:[]},
'GEN':{name:'General LV',abbr:'GEN',col:'#455A64',fill:'rgba(69,90,100,0.2)',dash:[]}
};
var TRUNK_FINISHES=['HDG','Pre-Galvanized','Aluminum','SS304','SS316','Powder Coated (PC)'];
// Drawing state
var trunkDrawMode=false;
// ═══ FIXTURE ALIGNMENT GUIDE SYSTEM ═══
var _showAlignGuides=true;  // Toggle alignment guides ON/OFF
var _alignTolerance=8;       // px tolerance for alignment detection
var _alignDistShow=true;     // Show distance labels between aligned fixtures
var trunkDrawStart=null;
var trunkDrawSize='CLT_150x50';
var trunkDrawService='DATA';
var trunkDrawElev=3000;
var trunkDrawThick='1.6/1.2';
var trunkDrawFinish='HDG';

// ═══ START CEILING TRUNKING DRAW (quick toolbar buttons) ═══
function startCeilTrunkDraw(sizeKey){
cancelAllModes();
var info=CEIL_TRUNK_DB[sizeKey];if(!info)sizeKey='CLT_150x50';
var ex=document.getElementById('trunkDrawPop');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='trunkDrawPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #0277BD;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:400px;';
var h='<div style="background:linear-gradient(135deg,#01579B,#0277BD);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;font-weight:700;font-size:0.85rem">\uD83D\uDD32 Ceiling Trunking \u2014 '+(info?info.name:sizeKey)+'</div>';
h+='<div style="padding:12px">';
// Service type grid
h+='<div style="margin-bottom:10px"><label style="font-size:0.7rem;font-weight:700;color:#01579B">Service Type</label>';
h+='<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin-top:4px">';
Object.keys(TRUNK_SERVICES).forEach(function(k){
var s=TRUNK_SERVICES[k];
h+='<label style="display:flex;align-items:center;gap:3px;padding:3px 5px;border:2px solid '+(k==='DATA'?s.col:'#eee')+';border-radius:4px;cursor:pointer;font-size:0.58rem;background:'+(k==='DATA'?s.fill:'#fff')+'" onclick="this.parentElement.querySelectorAll(\'label\').forEach(function(l){l.style.borderColor=\'#eee\';l.style.background=\'#fff\'});this.style.borderColor=\''+s.col+'\';this.style.background=\''+s.fill+'\'">';
h+='<input type="radio" name="trunkDrawSvc" value="'+k+'"'+(k==='DATA'?' checked':'')+' style="width:10px;height:10px">';
h+='<span style="width:8px;height:8px;border-radius:50%;background:'+s.col+';display:inline-block"></span>';
h+='<span style="font-weight:600">'+s.abbr+'</span></label>';
});
h+='</div></div>';
// Elevation + Thickness + Finish
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px">';
h+='<div><label style="font-size:0.65rem;font-weight:700">Elevation (mm)</label><br>';
h+='<input id="trunkDrawElev" type="number" value="3000" min="0" max="30000" step="50" style="width:100%;padding:5px;font-size:0.75rem;border:2px solid #0277BD;border-radius:4px"></div>';
h+='<div><label style="font-size:0.65rem;font-weight:700">Base/Cover (mm)</label><br>';
h+='<select id="trunkDrawThick" style="width:100%;padding:5px;font-size:0.72rem;border:2px solid #0277BD;border-radius:4px">';
(info&&info.thickOpts||['1.2/1.2','1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0','3.0/1.6']).forEach(function(t){
h+='<option value="'+t+'">'+t+'</option>';});
h+='</select></div>';
h+='<div><label style="font-size:0.65rem;font-weight:700">Finish</label><br>';
h+='<select id="trunkDrawFinish" style="width:100%;padding:5px;font-size:0.72rem;border:2px solid #0277BD;border-radius:4px">';
TRUNK_FINISHES.forEach(function(f){h+='<option value="'+f+'">'+f+'</option>';});
h+='</select></div>';
h+='</div>';
h+='<div style="display:flex;gap:6px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'trunkDrawPop\').remove()" style="padding:6px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.72rem">Cancel</button>';
h+='<button onclick="_confirmTrunkDraw(\''+sizeKey+'\')" style="padding:6px 14px;background:linear-gradient(135deg,#01579B,#0277BD);color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.72rem">\u2713 Start Drawing</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}
function _confirmTrunkDraw(sizeKey){
var pop=document.getElementById('trunkDrawPop');
var svc='DATA';if(pop){var chk=pop.querySelector('input[name="trunkDrawSvc"]:checked');if(chk)svc=chk.value;}
trunkDrawElev=parseInt(document.getElementById('trunkDrawElev')?.value)||3000;
trunkDrawThick=document.getElementById('trunkDrawThick')?.value||'1.6/1.2';
trunkDrawFinish=document.getElementById('trunkDrawFinish')?.value||'HDG';
pop?.remove();
trunkDrawMode=true;trunkDrawSize=sizeKey;trunkDrawService=svc;trunkDrawStart=null;
var info=CEIL_TRUNK_DB[sizeKey];var svcInfo=TRUNK_SERVICES[svc]||TRUNK_SERVICES.GEN;
document.getElementById('cMode').textContent='CEILING TRUNKING ['+svcInfo.abbr+'] '+(info?info.name:sizeKey)+' EL:'+trunkDrawElev+'mm: Click start (ORTHO '+(orthoMode?'ON':'OFF')+') | ESC finish.';
}

// ═══ CANVAS CLICK HANDLER FOR CEILING TRUNKING ═══
function handleTrunkClick(wx,wy){
if(!trunkDrawMode)return false;
if(!trunkDrawStart){
// V9.22: Snap to nearest JBox unoccupied port
var _tSnapJB=null,_tSnapPort=null,_tSnapD=45; // V9.24: wider for larger JBoxes
EL_JBOXES.forEach(function(jb){
if(jb.type!=='ceiltrunk')return;
var d=Math.sqrt((jb.x-wx)**2+(jb.y-wy)**2);
if(d<_tSnapD&&jb.ports){
jb.ports.forEach(function(p){
if(!p.occupied){_tSnapJB=jb;_tSnapPort=p;_tSnapD=d;}
});
}
});
if(_tSnapJB&&_tSnapPort){
// V9.23: Use getJBoxPortPos for exact match with visual drawing
var _tSnapPos=getJBoxPortPos(_tSnapJB,_tSnapPort.dir);
trunkDrawStart={x:_tSnapPos.x,y:_tSnapPos.y,_fromJB:_tSnapJB.id,_fromPort:_tSnapPort.dir};
_tSnapPort.occupied=true;
document.getElementById('cMode').textContent='📌 Snapped to '+_tSnapJB.tag+' port '+_tSnapPort.dir+' — Click end';
}else{
trunkDrawStart={x:wx,y:wy};
var svcInfo=TRUNK_SERVICES[trunkDrawService]||TRUNK_SERVICES.GEN;
document.getElementById('cMode').textContent='TRUNKING ['+svcInfo.abbr+']: Click end point (ORTHO '+(orthoMode?'ON':'OFF')+') | ESC cancel';
}
return true;
}
var endPt=applyOrtho(trunkDrawStart.x,trunkDrawStart.y,wx,wy);
svU();
var info=CEIL_TRUNK_DB[trunkDrawSize]||{w:150,h:50};
var dx=endPt.x-trunkDrawStart.x,dy=endPt.y-trunkDrawStart.y;
var lenPx=Math.sqrt(dx*dx+dy*dy);
var seg={
id:Date.now()+Math.random()*1000,
start:{x:trunkDrawStart.x,y:trunkDrawStart.y},
end:{x:endPt.x,y:endPt.y},
tag:'TK-'+String(elIdCounter++).padStart(2,'0'),
trunkType:trunkDrawSize,
width:info.w,height:info.h,
sizeName:info.name||trunkDrawSize,
elev:trunkDrawElev,
service:trunkDrawService,
thickness:trunkDrawThick,
finish:trunkDrawFinish,
length:Math.round(lenPx/ppm*1000),
_angle:Math.atan2(dy,dx)
};
EL_CEILTRUNKS.push(seg);
// Auto-create junction at both endpoints using unified logic
autoCreateJunction(trunkDrawStart.x,trunkDrawStart.y,'trunk',seg);
autoCreateJunction(endPt.x,endPt.y,'trunk',seg);
// V9.23: AUTO-CHAIN — After each segment, continue from endpoint JBox
var _tkChainJB=null;
EL_JBOXES.forEach(function(j){
  if(Math.sqrt((j.x-endPt.x)**2+(j.y-endPt.y)**2)<35)_tkChainJB=j;
});
if(_tkChainJB){
  var _tkChainPort=null;
  if(_tkChainJB.ports)_tkChainJB.ports.forEach(function(p){if(!p.occupied&&!_tkChainPort)_tkChainPort=p;});
  if(_tkChainPort){
    var _tpPos=getJBoxPortPos(_tkChainJB,_tkChainPort.dir);
    trunkDrawStart={x:_tpPos.x,y:_tpPos.y,_fromJB:_tkChainJB.id,_fromPort:_tkChainPort.dir};
  }else{trunkDrawStart=null;}
}else{
  trunkDrawStart={x:endPt.x,y:endPt.y};
}
draw();
document.getElementById('cMode').textContent='\u2705 '+seg.tag+' ['+seg.service+'] '+seg.sizeName+' L:'+seg.length+'mm — Click next endpoint | Right-click/ESC stop';
return true;
}
function cancelTrunkDraw(){
trunkDrawMode=false;trunkDrawStart=null;
draw();document.getElementById('cMode').textContent='Ceiling trunking drawing ended.';
}

// ═══ AUTO JUNCTION DETECTION FOR CEILING TRUNKING — V9.22 NO BENDS ═══
function _autoTrunkJunction(px,py,newSeg){
var snapDist=18;
var connected=[];
EL_CEILTRUNKS.forEach(function(seg){
if(seg.id===newSeg.id)return;
var ds=Math.sqrt((seg.start.x-px)**2+(seg.start.y-py)**2);
var de=Math.sqrt((seg.end.x-px)**2+(seg.end.y-py)**2);
if(ds<snapDist)connected.push({seg:seg,end:'start'});
else if(de<snapDist)connected.push({seg:seg,end:'end'});
});
if(connected.length===0)return null;
EL_JBOXES=EL_JBOXES.filter(function(j){return Math.sqrt((j.x-px)**2+(j.y-py)**2)>=snapDist||j.type!=='ceiltrunk';});
var allSegs=[newSeg].concat(connected.map(function(c){return c.seg;}));
var cnt=allSegs.length;
var angles=allSegs.map(function(seg){
var dS=Math.sqrt((seg.start.x-px)**2+(seg.start.y-py)**2);
var dE=Math.sqrt((seg.end.x-px)**2+(seg.end.y-py)**2);
var dx2,dy2;
if(dS<dE){dx2=seg.end.x-seg.start.x;dy2=seg.end.y-seg.start.y;}
else{dx2=seg.start.x-seg.end.x;dy2=seg.start.y-seg.end.y;}
return Math.atan2(dy2,dx2);
});
// V9.22: NO BENDS for trunking — only Straight/Tee/Cross
var juncType='2-Way Straight';
if(cnt===3){juncType='3-Way Tee';}
else if(cnt>=4){juncType='4-Way Cross';}
// REMOVED: No bend detection for 2-way (was checking angles for 45°/90° bends)
var sizes=allSegs.map(function(s){return s.width||150;});
var maxW=Math.max.apply(null,sizes);
var jbW=Math.max(100,Math.min(800,maxW+50));
if(maxW>=300)jbW=Math.max(jbW,maxW+75);
if(maxW>=600)jbW=Math.max(jbW,maxW+100);
var trayH=allSegs[0].height||50;
var elevs=[...new Set(allSegs.map(function(s){return s.elev||0;}))];
var hasElev=elevs.length>1;
var eFrom=Math.min.apply(null,elevs),eTo=Math.max.apply(null,elevs);
var jb={
id:Date.now()+Math.random()*500,
tag:'TJ-'+String(elIdCounter++).padStart(2,'0'),
x:px,y:py,width:jbW,height:jbW,trayDepth:trayH,trayHeight:trayH,trayWidth:maxW,
type:'ceiltrunk',juncType:juncType,
sizeLabel:jbW+'\u00D7'+jbW+'\u00D7'+trayH+'mm',
service:newSeg.service||'GEN',
elev:newSeg.elev||3000,finish:newSeg.finish||'HDG',
connectedSegs:allSegs.map(function(s){return s.id;}),
ports:[
{dir:'top',angle:-Math.PI/2,occupied:false,segId:null},
{dir:'right',angle:0,occupied:false,segId:null},
{dir:'bottom',angle:Math.PI/2,occupied:cnt>=3?false:true,segId:null},
{dir:'left',angle:Math.PI,occupied:cnt>=4?false:true,segId:null}
],
_segCount:cnt,_angles:angles,
_hasElevChange:hasElev,_elevFrom:eFrom,_elevTo:eTo,_elevDiff:hasElev?Math.abs(eTo-eFrom):0
};
// Assign segments to nearest port (same logic as raceway/ctray JBox)
allSegs.forEach(function(seg){
var segAngle;
var dS2=Math.sqrt((seg.start.x-px)**2+(seg.start.y-py)**2);
var dE2=Math.sqrt((seg.end.x-px)**2+(seg.end.y-py)**2);
if(dS2<dE2){segAngle=Math.atan2(seg.end.y-seg.start.y,seg.end.x-seg.start.x);}
else{segAngle=Math.atan2(seg.start.y-seg.end.y,seg.start.x-seg.end.x);}
var bestPort2=null,bestDiff2=999;
jb.ports.forEach(function(p2){
if(p2.occupied)return;
var diff2=Math.abs(segAngle-p2.angle);
if(diff2>Math.PI)diff2=2*Math.PI-diff2;
if(diff2<bestDiff2){bestDiff2=diff2;bestPort2=p2;}
});
if(bestPort2){bestPort2.occupied=true;bestPort2.segId=seg.id;}
});
EL_JBOXES.push(jb);
if(hasElev){allSegs.forEach(function(seg){
var sElev=seg.elev||0;
var oElev=allSegs.reduce(function(oe,s){if(s.id!==seg.id&&(s.elev||0)!==sElev)oe=s.elev||0;return oe;},sElev);
if(oElev!==sElev)seg._elevTransition={from:sElev,to:oElev,dir:oElev>sElev?'up':'down',diff:Math.abs(oElev-sElev)};
});}
return jb;
}

// ═══ CEILING TRUNKING PROPERTIES EDITOR (Right-Click) ═══
function ctxEditTrunkProps(){
hideCtx();
var tk=window._ctxTrunk;if(!tk)return;
var info=CEIL_TRUNK_DB[tk.trunkType]||{w:150,h:50};
var svc=TRUNK_SERVICES[tk.service]||TRUNK_SERVICES.GEN;
var ex=document.getElementById('trunkPropsPop');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='trunkPropsPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #0277BD;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:420px;max-height:85vh;overflow-y:auto;';
var h='<div style="background:linear-gradient(135deg,#01579B,#0277BD);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;font-weight:700;font-size:0.85rem">\uD83D\uDD32 Trunking: '+tk.tag+' \u2014 '+info.w+'\u00D7'+(info.h||50)+'mm</div>';
h+='<div style="padding:12px">';
h+='<div style="font-size:0.62rem;color:#546E7A;margin-bottom:6px">Service: <b style="color:'+svc.col+'">'+svc.name+'</b> | Elev: '+tk.elev+'mm | Thick: '+tk.thickness+' | Finish: '+tk.finish+'</div>';
// Service type
h+='<div style="margin-bottom:8px"><label style="font-size:0.68rem;font-weight:700;color:#01579B">Service Type</label>';
h+='<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin-top:3px">';
Object.keys(TRUNK_SERVICES).forEach(function(k){
var s=TRUNK_SERVICES[k];var isSel=(tk.service===k);
h+='<label style="display:flex;align-items:center;gap:3px;padding:3px 4px;border:2px solid '+(isSel?s.col:'#eee')+';border-radius:4px;cursor:pointer;font-size:0.56rem;background:'+(isSel?s.fill:'#fff')+'" onclick="this.parentElement.querySelectorAll(\'label\').forEach(function(l){l.style.borderColor=\'#eee\';l.style.background=\'#fff\'});this.style.borderColor=\''+s.col+'\';this.style.background=\''+s.fill+'\'">';
h+='<input type="radio" name="tkPropSvc" value="'+k+'"'+(isSel?' checked':'')+' style="width:10px;height:10px">';
h+='<span style="width:8px;height:8px;border-radius:50%;background:'+s.col+';display:inline-block"></span>';
h+='<span style="font-weight:600">'+s.abbr+'</span></label>';
});
h+='</div></div>';
// Size
h+='<div style="margin-bottom:8px"><label style="font-size:0.68rem;font-weight:700;color:#01579B">Size (Width mm)</label>';
h+='<select id="tkPropW" style="width:100%;padding:4px;font-size:0.72rem;border:2px solid #0277BD;border-radius:4px">';
[50,75,100,150,200,300,400,450,600].forEach(function(w){
h+='<option value="'+w+'"'+(info.w===w?' selected':'')+'>'+w+'mm</option>';});
h+='</select></div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:8px">';
h+='<div><label style="font-size:0.62rem;font-weight:700">Height (mm)</label><select id="tkPropH" style="width:100%;padding:4px;font-size:0.72rem;border:1px solid #0277BD;border-radius:4px">';
[40,50,75,100].forEach(function(hh){h+='<option value="'+hh+'"'+((info.h||50)===hh?' selected':'')+'>'+hh+'</option>';});
h+='</select></div>';
h+='<div><label style="font-size:0.62rem;font-weight:700">Base/Cover</label>';
h+='<select id="tkPropThick" style="width:100%;padding:4px;font-size:0.72rem;border:1px solid #0277BD;border-radius:4px">';
var thOpts=info.thickOpts||['1.2/1.2','1.6/1.2','1.6/1.6','2.0/1.6','2.0/2.0','3.0/1.6'];
thOpts.forEach(function(t){h+='<option value="'+t+'"'+(tk.thickness===t?' selected':'')+'>'+t+'</option>';});
h+='</select></div>';
h+='<div><label style="font-size:0.62rem;font-weight:700">Elevation (mm)</label>';
h+='<input id="tkPropElev" type="number" value="'+tk.elev+'" min="0" max="30000" step="50" style="width:100%;padding:4px;font-size:0.72rem;border:1px solid #0277BD;border-radius:4px"></div>';
h+='</div>';
h+='<div style="margin-bottom:8px"><label style="font-size:0.62rem;font-weight:700">Finish</label>';
h+='<select id="tkPropFinish" style="width:100%;padding:4px;font-size:0.72rem;border:1px solid #0277BD;border-radius:4px">';
TRUNK_FINISHES.forEach(function(f){h+='<option value="'+f+'"'+(tk.finish===f?' selected':'')+'>'+f+'</option>';});
h+='</select></div>';
h+='<div style="display:flex;gap:6px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'trunkPropsPop\').remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.72rem">Cancel</button>';
h+='<button onclick="_applyTrunkProps()" style="padding:5px 14px;background:linear-gradient(135deg,#01579B,#0277BD);color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.72rem">\u2713 Apply</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}
function _applyTrunkProps(){
var tk=window._ctxTrunk;if(!tk)return;
var pop=document.getElementById('trunkPropsPop');if(!pop)return;
svU();
var newSvc='DATA';var chk=pop.querySelector('input[name="tkPropSvc"]:checked');if(chk)newSvc=chk.value;
var newW=parseInt(document.getElementById('tkPropW').value)||150;
var newH=parseInt(document.getElementById('tkPropH').value)||50;
var newThick=document.getElementById('tkPropThick').value||'1.6/1.2';
var newElev=parseInt(document.getElementById('tkPropElev').value)||3000;
var newFinish=document.getElementById('tkPropFinish').value||'HDG';
// Find matching CEIL_TRUNK_DB key
var newKey='CLT_'+newW+'x'+newH;
var newInfo=CEIL_TRUNK_DB[newKey];
if(newInfo){tk.trunkType=newKey;tk.width=newW;tk.height=newH;tk.sizeName=newInfo.name;}
else{tk.width=newW;tk.height=newH;tk.sizeName='CT '+newW+'\u00D7'+newH;}
// Check elevation change
var oldElev=tk.elev;
tk.service=newSvc;tk.thickness=newThick;tk.elev=newElev;tk.finish=newFinish;
if(oldElev!==newElev){
var diff=newElev-oldElev;
tk._elevTransition={from:oldElev,to:newElev,dir:diff>0?'up':'down',diff:Math.abs(diff)};
}
pop.remove();draw();
document.getElementById('cMode').textContent='Trunking '+tk.tag+' updated: '+newW+'\u00D7'+newH+' ['+newSvc+'] EL:'+newElev+'mm';
}

// ═══ MANUAL CEILING TRUNKING JUNCTION PLACEMENT ═══
function placeTrunkJunction(){
cancelAllModes();
var ex=document.getElementById('tkJuncPop');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='tkJuncPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #0277BD;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:340px;';
var h='<div style="background:linear-gradient(135deg,#01579B,#0277BD);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;font-weight:700;font-size:0.85rem">\u254B Manual Trunk Junction</div>';
h+='<div style="padding:12px">';
h+='<div style="margin-bottom:8px"><label style="font-size:0.7rem;font-weight:700">Junction Type</label>';
h+='<select id="tkJuncType" style="width:100%;padding:5px;font-size:0.72rem;border:2px solid #0277BD;border-radius:4px">';
['4-Way Cross','3-Way Tee','2-Way Bend 90\u00B0','2-Way Bend 45\u00B0','2-Way Straight'].forEach(function(t){
h+='<option value="'+t+'">'+t+'</option>';});
h+='</select></div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px">';
h+='<div><label style="font-size:0.65rem;font-weight:700">Width (mm)</label>';
h+='<input id="tkJuncW" type="number" value="200" min="50" max="800" step="50" style="width:100%;padding:4px;font-size:0.72rem;border:1px solid #0277BD;border-radius:4px"></div>';
h+='<div><label style="font-size:0.65rem;font-weight:700">Elevation (mm)</label>';
h+='<input id="tkJuncElev" type="number" value="3000" min="0" max="30000" step="50" style="width:100%;padding:4px;font-size:0.72rem;border:1px solid #0277BD;border-radius:4px"></div>';
h+='</div>';
h+='<div style="display:flex;gap:6px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'tkJuncPop\').remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.72rem">Cancel</button>';
h+='<button onclick="_confirmTkJunc()" style="padding:5px 14px;background:linear-gradient(135deg,#01579B,#0277BD);color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.72rem">\u254B Place Junction</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}
function _confirmTkJunc(){
var juncType=document.getElementById('tkJuncType').value||'4-Way Cross';
var juncW=parseInt(document.getElementById('tkJuncW').value)||200;
var juncElev=parseInt(document.getElementById('tkJuncElev').value)||3000;
document.getElementById('tkJuncPop').remove();
tool.t='trunk_junction';
window._pendTkJunc={type:juncType,w:juncW,elev:juncElev};
document.getElementById('cMode').textContent='TRUNK JUNCTION ['+juncType+']: Click to place | ESC cancel';
}

// ═══ CEILING TRUNKING PICKER POPUP ═══
function showCeilTrunkPicker(){
cancelAllModes();
var ex=document.getElementById('trunkPickPop');if(ex)ex.remove();
var m=document.createElement('div');m.id='trunkPickPop';
m.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.35);z-index:100001;max-height:90vh;overflow:hidden;width:760px;max-width:95%;';
var h='<div style="background:linear-gradient(135deg,#01579B,#0277BD);color:#fff;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;">';
h+='<div><div style="font-weight:700;font-size:0.95rem;">\uD83D\uDD32 Ceiling Trunking Selection</div>';
h+='<div style="font-size:0.6rem;opacity:0.85;">Joggled Design | W:50\u2013600mm | H:40/50/75/100mm | Base+Cover</div></div>';
h+='<button onclick="document.getElementById(\'trunkPickPop\').remove()" style="background:none;border:2px solid rgba(255,255,255,0.5);color:#fff;border-radius:50%;width:28px;height:28px;cursor:pointer;font-size:1rem;">\u2715</button></div>';
h+='<div style="padding:12px;overflow-y:auto;max-height:calc(90vh - 60px);">';
// Filter row
h+='<div style="display:flex;gap:6px;margin-bottom:8px;align-items:end;">';
h+='<div><label style="font-size:0.62rem;font-weight:700">Min Width</label><br><select id="trunkPickW" style="padding:4px;font-size:0.72rem;border:2px solid #0277BD;border-radius:3px">';
h+='<option value="0">All</option>';
[50,75,100,150,200,300,400,450,600].forEach(function(w){h+='<option value="'+w+'">'+w+'mm</option>';});
h+='</select></div>';
h+='<div><label style="font-size:0.62rem;font-weight:700">Height</label><br><select id="trunkPickH" style="padding:4px;font-size:0.72rem;border:2px solid #0277BD;border-radius:3px">';
h+='<option value="0">All</option>';[40,50,75,100].forEach(function(hv){h+='<option value="'+hv+'">'+hv+'mm</option>';});
h+='</select></div>';
h+='<button onclick="_filterTrunkTable()" style="padding:5px 12px;background:#0277BD;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.7rem;font-weight:700">\uD83D\uDD0D Filter</button></div>';
// Table
h+='<table id="trunkPickTable" style="width:100%;border-collapse:collapse;font-size:0.62rem;">';
h+='<thead><tr style="background:#01579B;color:#fff;">';
h+='<th style="padding:4px;border:1px solid #0D47A1;">Key</th><th style="padding:4px;border:1px solid #0D47A1;">Name</th>';
h+='<th style="padding:4px;border:1px solid #0D47A1;">W(mm)</th><th style="padding:4px;border:1px solid #0D47A1;">H(mm)</th>';
h+='<th style="padding:4px;border:1px solid #0D47A1;">Base/Cover</th><th style="padding:4px;border:1px solid #0D47A1;">Area(mm\u00B2)</th>';
h+='<th style="padding:4px;border:1px solid #0D47A1;">Action</th></tr></thead>';
h+='<tbody>';
var sn=0;
Object.keys(CEIL_TRUNK_DB).forEach(function(k){
var info=CEIL_TRUNK_DB[k];sn++;
h+='<tr class="trunkPickRow" data-w="'+info.w+'" data-h="'+info.h+'" style="background:'+(sn%2===0?'#E3F2FD':'#fff')+';cursor:pointer" onclick="document.getElementById(\'trunkPickPop\').remove();startCeilTrunkDraw(\''+k+'\')">';
h+='<td style="padding:3px 4px;border:1px solid #ddd;font-size:0.55rem;color:#666">'+k+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;font-weight:700">'+info.name+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;font-weight:600">'+info.w+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center">'+info.h+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;font-size:0.55rem">'+info.baseT+'/'+info.coverT+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center">'+info.area+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center"><button style="padding:2px 8px;background:#0277BD;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.6rem;font-weight:700" onclick="event.stopPropagation();document.getElementById(\'trunkPickPop\').remove();startCeilTrunkDraw(\''+k+'\')">\u25B6 Draw</button></td></tr>';
});
h+='</tbody></table></div>';
m.innerHTML=h;document.body.appendChild(m);
}
function _filterTrunkTable(){
var fw=parseInt(document.getElementById('trunkPickW').value)||0;
var fh=parseInt(document.getElementById('trunkPickH').value)||0;
document.querySelectorAll('.trunkPickRow').forEach(function(r){
var w=parseInt(r.getAttribute('data-w'));var hv=parseInt(r.getAttribute('data-h'));
r.style.display=((!fw||w>=fw)&&(!fh||hv===fh))?'':'none';
});
}

// Cable Tray Picker Popup with type/height/width selection + custom
function showCtrayPicker(){
var ex=document.getElementById('ctPickPop');if(ex)ex.remove();
var m=document.createElement('div');m.id='ctPickPop';
m.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.35);z-index:100001;max-height:90vh;overflow:hidden;width:820px;max-width:95%;';
var h='<div style="background:linear-gradient(135deg,#37474F,#546E7A);color:#fff;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;">';
h+='<div><div style="font-weight:700;font-size:0.95rem;">Cable Tray Selection</div>';
h+='<div style="font-size:0.6rem;opacity:0.85;">4 Types: Perforated | Ladder | HD GS Channel | Basket/Cablofoil</div></div>';
h+='<button onclick="document.getElementById(\'ctPickPop\').remove()" style="background:none;border:2px solid rgba(255,255,255,0.5);color:#fff;border-radius:50%;width:28px;height:28px;cursor:pointer;font-size:1rem;">\u2715</button></div>';
h+='<div style="padding:12px;overflow-y:auto;max-height:calc(90vh - 60px);">';

// Quick select row
h+='<div style="margin-bottom:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:end;">';
h+='<div><label style="font-size:0.65rem;font-weight:700;color:#37474F;">Type</label><br>';
h+='<select id="ctPickType" style="padding:5px;font-size:0.75rem;border:2px solid #546E7A;border-radius:4px;" onchange="filterCtrayTable()">';
h+='<option value="ALL">All Types</option><option value="Perforated">Perforated</option><option value="Ladder">Ladder</option><option value="HD GS Channel">HD GS Channel</option><option value="Basket/Cablofoil">Basket/Cablofoil</option></select></div>';
h+='<div><label style="font-size:0.65rem;font-weight:700;color:#37474F;">Height (mm)</label><br>';
h+='<select id="ctPickH" style="padding:5px;font-size:0.75rem;border:2px solid #546E7A;border-radius:4px;" onchange="filterCtrayTable()">';
h+='<option value="ALL">All Heights</option><option value="25">25 mm</option><option value="40">40 mm</option><option value="50">50 mm</option><option value="75">75 mm</option><option value="100">100 mm</option></select></div>';
h+='<div><label style="font-size:0.65rem;font-weight:700;color:#37474F;">Min Width (mm)</label><br>';
h+='<input id="ctPickMinW" type="number" value="50" min="50" max="750" step="50" style="padding:5px;font-size:0.75rem;border:2px solid #546E7A;border-radius:4px;width:80px;" onchange="filterCtrayTable()"></div>';
h+='</div>';

// Custom size section
h+='<div style="background:#FFF8E1;border:2px dashed #FF9800;border-radius:8px;padding:8px 12px;margin-bottom:10px;">';
h+='<div style="font-weight:700;font-size:0.75rem;color:#E65100;margin-bottom:4px;">Custom Cable Tray</div>';
h+='<div style="display:flex;gap:6px;align-items:end;flex-wrap:wrap;">';
h+='<div><label style="font-size:0.6rem;color:#666;">Type</label><br><select id="ctCustomType" style="padding:4px;font-size:0.7rem;border:1px solid #ccc;border-radius:3px;"><option value="Perforated">Perforated</option><option value="Ladder">Ladder</option><option value="HD GS Channel">HD GS</option><option value="Basket/Cablofoil">Basket</option></select></div>';
h+='<div><label style="font-size:0.6rem;color:#666;">Width (mm)</label><br><input id="ctCustomW" type="number" value="350" min="50" max="1000" step="25" style="padding:4px;font-size:0.7rem;border:1px solid #ccc;border-radius:3px;width:70px;"></div>';
h+='<div><label style="font-size:0.6rem;color:#666;">Height (mm)</label><br><select id="ctCustomH" style="padding:4px;font-size:0.7rem;border:1px solid #ccc;border-radius:3px;"><option value="25">25</option><option value="40">40</option><option value="50" selected>50</option><option value="75">75</option><option value="100">100</option></select></div>';
h+='<div><button onclick="placeCustomCtray()" style="padding:5px 14px;background:#FF9800;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.7rem;font-weight:700;">\u25C9 Place Custom</button></div>';
h+='</div></div>';

// Table
h+='<div id="ctPickTable">';
h+=buildCtrayTable('ALL','ALL',50);
h+='</div></div>';
m.innerHTML=h;document.body.appendChild(m);
}

function buildCtrayTable(typeF,hF,minW){
var h='<table style="width:100%;border-collapse:collapse;font-size:0.6rem;">';
h+='<thead><tr style="background:#37474F;color:#fff;">';
h+='<th style="padding:4px;border:1px solid #555;">Key</th><th style="padding:4px;border:1px solid #555;">Type</th>';
h+='<th style="padding:4px;border:1px solid #555;">W×H</th><th style="padding:4px;border:1px solid #555;">Thick mm</th><th style="padding:4px;border:1px solid #555;">Area mm²</th>';
h+='<th style="padding:4px;border:1px solid #555;">Fill 40%</th><th style="padding:4px;border:1px solid #555;">Material</th>';
h+='<th style="padding:4px;border:1px solid #555;">JB Width</th><th style="padding:4px;border:1px solid #555;">Place</th>';
h+='</tr></thead><tbody>';
var typeCols={'Perforated':'#1B5E20','Ladder':'#0D47A1','HD GS Channel':'#BF360C','Basket/Cablofoil':'#4A148C'};
var i=0;
Object.keys(CTRAY_DB).forEach(function(k){
var ct=CTRAY_DB[k];
if(typeF!=='ALL'&&ct.type!==typeF)return;
if(hF!=='ALL'&&ct.h!==parseInt(hF))return;
if(ct.w<minW)return;
var bg=i%2===0?'#f9f9f9':'#fff';
var tc=typeCols[ct.type]||'#333';
h+='<tr style="background:'+bg+';">';
h+='<td style="padding:3px 4px;border:1px solid #ddd;font-size:0.55rem;color:#999;">'+k+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;font-weight:700;color:'+tc+';">'+ct.type+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;font-weight:700;">'+ct.w+'\u00D7'+ct.h+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;font-size:0.55rem;">'+(ct.t?ct.t.join('/'):'—')+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:right;">'+ct.area.toLocaleString()+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:right;">'+ct.fillArea.toLocaleString()+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;font-size:0.55rem;">'+ct.material+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;text-align:center;">'+(ct.jbW||'-')+'</td>';
h+='<td style="padding:3px 4px;border:1px solid #ddd;"><button onclick="document.getElementById(\'ctPickPop\').remove();startCtrayDraw(\''+k+'\')" style="padding:2px 8px;background:'+tc+';color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.55rem;font-weight:700;">\u25C9</button></td>';
h+='</tr>';i++;
});
h+='</tbody></table>';
if(i===0)h='<div style="text-align:center;padding:20px;color:#999;">No trays match filter</div>';
return h;
}

function filterCtrayTable(){
var t=document.getElementById('ctPickType').value;
var hf=document.getElementById('ctPickH').value;
var mw=parseInt(document.getElementById('ctPickMinW').value)||50;
document.getElementById('ctPickTable').innerHTML=buildCtrayTable(t,hf,mw);
}

function placeCustomCtray(){
var tp=document.getElementById('ctCustomType').value;
var w=parseInt(document.getElementById('ctCustomW').value)||200;
var h=parseInt(document.getElementById('ctCustomH').value)||50;
if(w<50||w>1200||![25,40,50,75,100].includes(h)){alert('Width 50-1200mm, Height 25/40/50/75/100mm');return;}
// Create temp key
var prefix=tp==='Perforated'?'CT_P_':tp==='Ladder'?'CT_L_':tp==='HD GS Channel'?'CT_HD_':'CT_BK_';
var customKey=prefix+w+'x'+h;
// Add to CTRAY_DB if not exists
if(!CTRAY_DB[customKey]){
var matMap={'Perforated':'GI','Ladder':'GI','HD GS Channel':'GS Channel/Angle','Basket/Cablofoil':'GI Wire Mesh'};
CTRAY_DB[customKey]={name:tp.split('/')[0]+' '+w+'\u00D7'+h,type:tp,w:w,h:h,area:w*h,fillArea:Math.round(w*h*0.4),material:matMap[tp]||'GI',elev:3000,is:'IS 16221',brand:'Custom',jbW:w+50};
}
document.getElementById('ctPickPop').remove();
startCtrayDraw(customKey);
}
// ─── CABLE CAPACITY GUIDE (45% fill) — uPVC Underfloor Trunking & Metal Trunking ───
// Based on cable CSA and cable factor per cable type
var CABLE_CAPACITY={
// Cable CSA (mm²) → Cable Factor (mm²/mm) for fill calculation
cableFactor:{
'PVC_1.5':8.6,'PVC_2.5':12.6,'PVC_4':16.6,'PVC_6':21.2,'PVC_10':35.3,'PVC_16':47.8,'PVC_25':73.9,
'TE_2.5':86,'TE_4':99,'TE_6':148,
'CAT5E_UTP':30.2,'CAT5E_STP':36,'CAT6_UTP':42.2,'CAT6_STP':49
},
// Raceway/Trunking capacity (mm² at 45% fill) by size
// uPVC Underfloor sizes: 50×25, 75×25, 100×25, 75×38, 100×38, 100×25×1C
upvcCapacity:{
'50x25_1C':405,'75x25_1C':630,'100x25_1C':783,'75x38_1C':975,'100x38_1C':1331,
'100x25_x1C':993,'50x38_x1C':1564,'75x38_x1C':1120
},
// Raceway capacity table: [racewaySizeKey] → number of cables per type at 45% fill
// Computed as: capacity_mm² / cableFactor
maxCables:function(rwKey,cableType){
var rwInfo=RACEWAY_DB[rwKey];
if(!rwInfo)return 0;
var fillArea=rwInfo.fillArea||Math.round(rwInfo.w*rwInfo.h*0.45);
var factor=this.cableFactor[cableType];
if(!factor)return 0;
return Math.floor(fillArea/factor);
},
// Conduit capacity
maxCablesConduit:function(cdKey,cableType){
var cdInfo=CONDUIT_DB[cdKey];
if(!cdInfo)return 0;
var fillArea=cdInfo.fillArea;
var factor=this.cableFactor[cableType];
if(!factor)return 0;
return Math.floor(fillArea/factor);
}
};

// ─── RACEWAY/CONDUIT FILL CALCULATOR POPUP ───
function showCableCapacityCalc(){
var pop=document.createElement('div');
pop.style.cssText='position:fixed;top:5%;left:5%;width:90%;height:90%;background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);z-index:10001;overflow-y:auto;padding:0;';
var h='<div style="background:linear-gradient(135deg,#795548,#5D4037);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.95rem">📐 Cable Capacity Guide — Raceway / Conduit / Cable Tray (45% Fill)</span>';
h+='<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700">✕</button></div>';
h+='<div style="padding:16px">';

// Power Cables table
var cableTypes=[
{key:'PVC_1.5',name:'PVC 1.5 mm²',csa:1.5,factor:8.6},
{key:'PVC_2.5',name:'PVC 2.5 mm²',csa:2.5,factor:12.6},
{key:'PVC_4',name:'PVC 4 mm²',csa:4,factor:16.6},
{key:'PVC_6',name:'PVC 6 mm²',csa:6,factor:21.2},
{key:'PVC_10',name:'PVC 10 mm²',csa:10,factor:35.3},
{key:'PVC_16',name:'PVC 16 mm²',csa:16,factor:47.8},
{key:'PVC_25',name:'PVC 25 mm²',csa:25,factor:73.9}
];
var dataCables=[
{key:'CAT5E_UTP',name:'CAT 5e UTP',dia:5.5,factor:30.2},
{key:'CAT5E_STP',name:'CAT 5e STP',dia:6,factor:36},
{key:'CAT6_UTP',name:'CAT 6 UTP',dia:6.5,factor:42.2},
{key:'CAT6_STP',name:'CAT 6 STP',dia:7,factor:49}
];
var rwKeys=Object.keys(RACEWAY_DB);
var cdKeys=Object.keys(CONDUIT_DB);

h+='<div style="font-weight:700;color:#795548;margin-bottom:6px;font-size:0.85rem">Power Cables — PVC Stranded (IS 694)</div>';
h+='<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:0.65rem;text-align:center">';
h+='<thead><tr style="background:#795548;color:#fff"><th style="padding:4px;text-align:left">Cable</th><th>CSA</th><th>Factor</th>';
rwKeys.forEach(function(k){h+='<th style="padding:4px">'+RACEWAY_DB[k].name.replace('Raceway ','')+'</th>';});
cdKeys.forEach(function(k){h+='<th style="padding:4px;background:#5D4037">'+CONDUIT_DB[k].name.replace(' Conduit','')+'</th>';});
h+='</tr></thead><tbody>';
cableTypes.forEach(function(ct,i){
h+='<tr style="background:'+(i%2===0?'#EFEBE9':'#fff')+'">';
h+='<td style="padding:3px 4px;text-align:left;font-weight:600">'+ct.name+'</td>';
h+='<td>'+ct.csa+'</td><td>'+ct.factor+'</td>';
rwKeys.forEach(function(k){
var n=CABLE_CAPACITY.maxCables(k,ct.key);
h+='<td style="padding:3px;font-weight:'+(n>0?'700':'400')+';color:'+(n>0?'#333':'#ccc')+'">'+n+'</td>';
});
cdKeys.forEach(function(k){
var n=CABLE_CAPACITY.maxCablesConduit(k,ct.key);
h+='<td style="padding:3px;background:'+(i%2===0?'#D7CCC8':'#EFEBE9')+';font-weight:'+(n>0?'700':'400')+';color:'+(n>0?'#333':'#ccc')+'">'+n+'</td>';
});
h+='</tr>';
});
h+='</tbody></table></div>';

// Data Cables table
h+='<div style="font-weight:700;color:#1565C0;margin:14px 0 6px;font-size:0.85rem">Data Cables</div>';
h+='<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:0.65rem;text-align:center">';
h+='<thead><tr style="background:#1565C0;color:#fff"><th style="padding:4px;text-align:left">Cable</th><th>Dia</th><th>Factor</th>';
rwKeys.forEach(function(k){h+='<th style="padding:4px">'+RACEWAY_DB[k].name.replace('Raceway ','')+'</th>';});
cdKeys.forEach(function(k){h+='<th style="padding:4px;background:#0D47A1">'+CONDUIT_DB[k].name.replace(' Conduit','')+'</th>';});
h+='</tr></thead><tbody>';
dataCables.forEach(function(ct,i){
h+='<tr style="background:'+(i%2===0?'#E3F2FD':'#fff')+'">';
h+='<td style="padding:3px 4px;text-align:left;font-weight:600">'+ct.name+'</td>';
h+='<td>'+ct.dia+'mm</td><td>'+ct.factor+'</td>';
rwKeys.forEach(function(k){var n=CABLE_CAPACITY.maxCables(k,ct.key);h+='<td style="padding:3px;font-weight:'+(n>0?'700':'400')+'">'+n+'</td>';});
cdKeys.forEach(function(k){var n=CABLE_CAPACITY.maxCablesConduit(k,ct.key);h+='<td style="padding:3px;background:'+(i%2===0?'#BBDEFB':'#E3F2FD')+'">'+n+'</td>';});
h+='</tr>';
});
h+='</tbody></table></div>';

// Cable Tray capacity
h+='<div style="font-weight:700;color:#E65100;margin:14px 0 6px;font-size:0.85rem">Cable Tray — Max Cables (45% Fill)</div>';
h+='<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:0.65rem;text-align:center">';
h+='<thead><tr style="background:#E65100;color:#fff"><th style="padding:4px;text-align:left">Tray</th><th>Area mm²</th><th>45% Fill</th>';
cableTypes.slice(2,6).forEach(function(ct){h+='<th>'+ct.name+'</th>';});
dataCables.slice(0,2).forEach(function(ct){h+='<th>'+ct.name+'</th>';});
h+='</tr></thead><tbody>';
Object.keys(CTRAY_DB).forEach(function(k,i){
var ct=CTRAY_DB[k];
h+='<tr style="background:'+(i%2===0?'#FFF3E0':'#fff')+'">';
h+='<td style="padding:3px 4px;text-align:left;font-weight:600">'+ct.name+'</td>';
h+='<td>'+ct.area+'</td><td>'+ct.fillArea+'</td>';
cableTypes.slice(2,6).forEach(function(cb){var n=Math.floor(ct.fillArea/cb.factor);h+='<td style="font-weight:700">'+n+'</td>';});
dataCables.slice(0,2).forEach(function(cb){var n=Math.floor(ct.fillArea/cb.factor);h+='<td style="font-weight:700">'+n+'</td>';});
h+='</tr>';
});
h+='</tbody></table></div>';

h+='<div style="margin-top:12px;padding:8px;background:#f5f5f5;border-radius:6px;font-size:0.6rem;color:#666">';
h+='<b>Notes:</b> Fill calculations based on 45% maximum fill as per IS 14772 / NBC 2016. ';
h+='Cable factor = effective cross-section area including insulation. ';
h+='For Twin & Earth cables, use separate factors. Data cables based on outer diameter.</div>';
h+='</div>';
pop.innerHTML=h;
document.body.appendChild(pop);
}

// ─── DIVERSITY FACTORS (IS 732 / NBC) ───
var DIVERSITY_FACTOR={
'Office':{lighting:0.8,socket:0.4,ups:0.7,hvac:0.8,kitchen:0.6,server:0.9},
'Retail':{lighting:0.9,socket:0.3,ups:0.5,hvac:0.85,kitchen:0.5,server:0.1},
'DataCenter':{lighting:0.6,socket:0.1,ups:1.0,hvac:0.95,kitchen:0.2,server:1.0},
'Hospital':{lighting:0.9,socket:0.5,ups:0.85,hvac:0.9,kitchen:0.7,server:0.8},
'Residential':{lighting:0.7,socket:0.3,ups:0.3,hvac:0.6,kitchen:0.5,server:0.1},
'Industrial':{lighting:0.7,socket:0.2,ups:0.4,hvac:0.7,kitchen:0.3,server:0.3}
};

// ─── IS 732 CIRCUIT RULES ───
var CIRCUIT_RULES={
lighting:{maxWatts:800,maxPoints:10,mcb:'SPN_6',wire:'FR_1.5',wireDesc:'1.5 sq.mm × 3C Cu FR',conduit:'CD_20',desc:'Light/Fan/5A socket circuit'},
power_5A:{maxWatts:800,maxPoints:10,mcb:'SPN_10',wire:'FR_2.5',wireDesc:'2.5 sq.mm × 3C Cu FR',conduit:'CD_20',desc:'5A socket circuit'},
power_15A:{maxWatts:3000,maxPoints:2,mcb:'SPN_16',wire:'FR_2.5',wireDesc:'2.5 sq.mm × 3C Cu FR',conduit:'CD_25',desc:'15A power circuit'},
power_16A:{maxWatts:3680,maxPoints:1,mcb:'SPN_20',wire:'FR_4.0',wireDesc:'4.0 sq.mm × 3C Cu FR',conduit:'CD_25',desc:'16A socket circuit'},
power_25A:{maxWatts:5750,maxPoints:1,mcb:'SPN_25',wire:'FR_6.0',wireDesc:'6.0 sq.mm × 3C Cu FR',conduit:'CD_25',desc:'25A AC circuit'},
ups_5A:{maxWatts:800,maxPoints:10,mcb:'SPN_10',wire:'FR_2.5',wireDesc:'2.5 sq.mm × 3C Cu FR',conduit:'CD_20',desc:'UPS 5A socket circuit'},
raw_5A:{maxWatts:800,maxPoints:10,mcb:'SPN_10',wire:'FR_2.5',wireDesc:'2.5 sq.mm × 3C Cu FR',conduit:'CD_20',desc:'Raw/Charging 5A socket circuit'},
iec_16A:{maxWatts:3680,maxPoints:1,mcb:'SPN_20',wire:'FR_4.0',wireDesc:'4.0 sq.mm × 3C Cu FR',conduit:'CD_25',desc:'IEC 60309 16A circuit'},
iec_32A:{maxWatts:22170,maxPoints:1,mcb:'TPN_32',wire:'XLPE_4C_6',wireDesc:'6.0 sq.mm × 4C Cu XLPE',conduit:'CD_32',desc:'IEC 60309 32A 3-phase circuit'}
};

// ─── ELECTRICAL PLACEMENT & DRAWING FUNCTIONS ═══

// ═══ SOCKET CATEGORY PICKER POPUP ═══
// ═══ MEGA DROPDOWN TOGGLE ═══
function toggleMegaDD(id,evt){
  evt&&evt.stopPropagation();
  var panels=document.querySelectorAll('.mega-panel');
  panels.forEach(function(p){if(p.id!==id)p.classList.remove('vis');});
  var panel=document.getElementById(id);
  if(panel)panel.classList.toggle('vis');
}
document.addEventListener('click',function(e){
  if(!e.target.closest('.mega-dd')){
    document.querySelectorAll('.mega-panel').forEach(function(p){p.classList.remove('vis');});
  }
});
function megaAction(fn,ddId){
  document.getElementById(ddId).classList.remove('vis');
  if(typeof fn==='string')eval(fn);else fn();
}

function showSocketPicker(category){
var existing=document.getElementById('socketPickerPop');
if(existing)existing.remove();
var pop=document.createElement('div');
pop.id='socketPickerPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #1A237E;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:500px;max-width:700px;max-height:80vh;overflow-y:auto;';
var catColors={Office:'#4CAF50',General:'#2196F3',Kitchen:'#BF360C',Vending:'#E65100',Utility:'#1B5E20',Outdoor:'#01579B',Industrial:'#9C27B0',ALL:'#1A237E'};
var catIcons={Office:'🏢',General:'🔌',Kitchen:'🍳',Vending:'🏭',Utility:'🔧',Outdoor:'🌧',Industrial:'⚙',ALL:'📋'};
var col=catColors[category]||'#1A237E';
var h='<div style="background:'+col+';color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.9rem">'+(catIcons[category]||'')+' '+(category==='ALL'?'All Socket Categories':category+' Sockets')+'</span>';
h+='<div style="display:flex;gap:4px">';
if(category==='ALL'){
['Office','General','Kitchen','Vending','Utility','Outdoor','Industrial'].forEach(function(c){
h+='<button onclick="document.getElementById(\'socketPickerPop\').remove();showSocketPicker(\''+c+'\')" style="padding:2px 6px;border:1px solid rgba(255,255,255,0.4);border-radius:3px;background:rgba(255,255,255,0.15);color:#fff;cursor:pointer;font-size:0.6rem;font-weight:600">'+(catIcons[c]||'')+c+'</button>';
});
}
h+='<button onclick="this.parentElement.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700">✕</button>';
h+='</div></div>';
h+='<div style="padding:10px;">';
// Filter sockets by category
var entries=Object.keys(SOCKET_DB).filter(function(k){
if(category==='ALL')return true;
if(category==='Floor Box')return SOCKET_DB[k].cat==='Floor Box'||SOCKET_DB[k].cat==='Pop-Up Box';
if(category==='Ceiling Fan')return SOCKET_DB[k].cat==='Ceiling Fan'||SOCKET_DB[k].cat==='Exhaust Fan';
if(category==='General')return SOCKET_DB[k].cat==='General'||SOCKET_DB[k].cat==='Industrial';
if(category==='Outdoor')return SOCKET_DB[k].cat==='Outdoor'||SOCKET_DB[k].cat==='ODU';
if(category==='Office')return SOCKET_DB[k].cat==='Office'||SOCKET_DB[k].cat==='IT Equipment'||SOCKET_DB[k].cat==='Office Equipment';
if(category==='Utility')return SOCKET_DB[k].cat==='Utility'||SOCKET_DB[k].cat==='Cleaning'||SOCKET_DB[k].cat==='Utilities';
return SOCKET_DB[k].cat===category;
});
if(entries.length===0){
h+='<p style="color:#999;text-align:center;padding:20px">No sockets in this category</p>';
}else{
h+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px">';
entries.forEach(function(k){
var sk=SOCKET_DB[k];
var sysCol=(ELEC_SYS[sk.sys==='MULTI'?'UPS':sk.sys]||{}).col||'#333';
h+='<div onclick="document.getElementById(\'socketPickerPop\').remove();placeElSocket(\''+k+'\')" style="cursor:pointer;padding:8px;border:2px solid #eee;border-radius:6px;background:#fafafa;transition:all 0.15s;border-left:4px solid '+sysCol+'" onmouseover="this.style.background=\'#e8f4f8\';this.style.borderColor=\''+sysCol+'\'" onmouseout="this.style.background=\'#fafafa\';this.style.borderColor=\'#eee\'">';
h+='<div style="font-weight:700;font-size:0.75rem;color:#333">'+sk.sym+' '+sk.name+'</div>';
h+='<div style="font-size:0.6rem;color:#666;margin-top:2px">'+sk.rating+' | '+sk.watts+'W | '+(sk.plate||'')+' | '+(sk.ctrl||'')+'</div>';
if(sk.equip)h+='<div style="font-size:0.55rem;color:'+sysCol+';font-weight:600;margin-top:1px">'+sk.equip+'</div>';
h+='</div>';
});
h+='</div>';
}
h+='<div style="margin-top:8px;padding:6px;background:#f5f5f5;border-radius:4px;font-size:0.6rem;color:#999;text-align:center">';
h+='Click any socket to place on canvas | '+entries.length+' items | Ref: IS 1293, IEC 60309</div>';
h+='</div>';
pop.innerHTML=h;
document.body.appendChild(pop);
}

// ═══ RAPID PLACE MODE — Place same socket multiple times ═══
var _rapidMode=false;
var _rapidType=null;
function rapidPlaceSocket(){
if(_rapidMode){
_rapidMode=false;_rapidType=null;
document.getElementById('cMode').textContent='Rapid place OFF — Select tool';
return;
}
// Show quick picker for rapid mode
var existing=document.getElementById('rapidPickerPop');
if(existing)existing.remove();
var pop=document.createElement('div');
pop.id='rapidPickerPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #E65100;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:380px;max-height:70vh;overflow-y:auto';
var h='<div style="background:#E65100;color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.85rem">⚡ Rapid Place — Select Socket Type</span>';
h+='<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700">✕</button>';
h+='</div><div style="padding:10px">';
h+='<div style="font-size:0.65rem;color:#E65100;margin-bottom:6px;font-weight:600">Click a socket → Then click canvas repeatedly to place. Press ESC to stop.</div>';
// Most common sockets for rapid placement
var quickList=['UPS_6M','UPS_8M','RAW_5A','RAW_15A','USB_C','USB_AC','CLN_5A','S5A_1','S5A_2','S16A','S25A','ODU_16A','ODU_25A'];
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">';
quickList.forEach(function(k){
var sk=SOCKET_DB[k];if(!sk)return;
h+='<button onclick="startRapidPlace(\''+k+'\');this.parentElement.parentElement.parentElement.remove()" style="padding:6px;border:1px solid #ddd;border-radius:4px;background:#fafafa;cursor:pointer;text-align:left;font-size:0.65rem;font-family:Outfit">';
h+='<strong>'+sk.sym+'</strong> '+sk.name+'<br><span style="color:#888;font-size:0.55rem">'+sk.rating+' | '+sk.watts+'W</span></button>';
});
h+='</div>';
h+='<div style="margin-top:6px"><button onclick="this.parentElement.parentElement.parentElement.remove();showSocketPicker(\'ALL\')" style="width:100%;padding:5px;background:#1A237E;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.7rem;font-weight:600">📋 Browse All Categories...</button></div>';
h+='</div>';
pop.innerHTML=h;
document.body.appendChild(pop);
}

function startRapidPlace(skType){
_rapidMode=true;
_rapidType=skType;
var info=SOCKET_DB[skType];
document.getElementById('cMode').textContent='⚡ RAPID PLACE: '+info.name+' — Click canvas to place, ESC to stop';
action='placeSocket';
}

function placeElSocket(skType){
var info=SOCKET_DB[skType];
if(!info)return;
cancelAllModes();
var pop=document.createElement('div');
pop.id='elecPlacePopup';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid '+ELEC_SYS[info.sys]?.col||'#333'+';border-radius:10px;padding:16px;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:350px;max-width:500px;';
var sysInfo=info.sys==='MULTI'?ELEC_SYS.UPS:ELEC_SYS[info.sys];
var sysCol=sysInfo?.col||'#333';
var h='<div style="font-weight:700;font-size:0.9rem;color:'+sysCol+';border-bottom:2px solid '+sysCol+';padding-bottom:6px;margin-bottom:10px;">⚡ '+info.name+'</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:10px;font-size:0.7rem">';
h+='<div style="background:'+sysInfo?.fill||'#f5f5f5'+';padding:4px 6px;border-radius:4px"><b>Rating:</b> '+info.rating+'</div>';
h+='<div style="background:'+sysInfo?.fill||'#f5f5f5'+';padding:4px 6px;border-radius:4px"><b>Watts:</b> '+info.watts+'W</div>';
h+='<div style="background:'+sysInfo?.fill||'#f5f5f5'+';padding:4px 6px;border-radius:4px"><b>System:</b> '+sysInfo?.name||info.sys+'</div></div>';
h+='<div style="font-size:0.7rem;margin-bottom:8px"><b>Standard:</b> '+info.is+' | <b>Modules:</b> '+info.modules+'</div>';
// DB assignment
h+='<div style="margin-bottom:10px"><label style="font-size:0.7rem;font-weight:600">Assign to DB:</label> ';
h+='<select id="elecAssignDB" style="padding:4px;font-size:0.7rem;border:1px solid '+sysCol+';border-radius:4px">';
h+='<option value="">Auto (nearest '+sysInfo?.dbPrefix||'DB'+')</option>';
EL_DBS.forEach(function(db){h+='<option value="'+db.id+'">'+db.tag+' ('+db.dbType+')</option>';});
h+='</select></div>';
// Workstation count (for WS sockets)
if(info.perWS){
h+='<div style="margin-bottom:10px;background:#FFF3E0;padding:8px;border-radius:6px">';
h+='<label style="font-size:0.7rem;font-weight:600;color:#E65100">Workstation Count:</label> ';
h+='<input id="elecWScount" type="number" value="1" min="1" max="500" style="padding:4px;width:60px;font-size:0.75rem;border:1px solid #E65100;border-radius:4px"> ';
h+='<span style="font-size:0.65rem;color:#888">('+info.wsLoad+'W per WS = auto-calculate total)</span></div>';
}
// Elevation input
var defElev=info.height_mm||info.mount==='ceiling'?2700:info.mount==='floor_flush'?0:info.mount==='popup'?750:300;
h+='<div style="margin-bottom:10px;display:flex;gap:8px;align-items:center">';
h+='<label style="font-size:0.7rem;font-weight:600">Elevation (mm):</label>';
h+='<input id="elecPlaceElev" type="number" value="'+defElev+'" min="0" max="30000" step="50" style="padding:4px;width:80px;font-size:0.75rem;border:1px solid #999;border-radius:4px">';
h+='<span style="font-size:0.6rem;color:#888">';
h+=info.mount==='ceiling'?'Ceiling mount':'';
h+=info.mount==='floor_flush'?'Floor level':'';
h+=info.mount==='popup'?'Desktop height':'';
h+=info.mount==='wall'?'Wall mount':'';
h+=info.mount==='flush'?(info.height_mm>1000?'Switch height':'Socket height'):'';
h+='</span></div>';
// Quantity + Spacing for multi-placement in a line
h+='<div style="margin-bottom:10px;background:#E3F2FD;padding:8px;border-radius:6px">';
h+='<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">';
h+='<div><label style="font-size:0.7rem;font-weight:600;color:#1565C0">Quantity:</label><br>';
h+='<input id="elecPlaceQty" type="number" value="1" min="1" max="50" style="padding:4px;width:55px;font-size:0.75rem;border:1px solid #1565C0;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600;color:#1565C0">Spacing (mm):</label><br>';
h+='<input id="elecPlaceSpacing" type="number" value="1200" min="100" max="10000" step="100" style="padding:4px;width:75px;font-size:0.75rem;border:1px solid #1565C0;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600;color:#1565C0">Direction:</label><br>';
h+='<select id="elecPlaceDir" style="padding:4px;font-size:0.7rem;border:1px solid #1565C0;border-radius:4px"><option value="right">\\u2192 Right</option><option value="down">\\u2193 Down</option><option value="left">\\u2190 Left</option><option value="up">\\u2191 Up</option></select></div>';
h+='</div>';
h+='<div style="font-size:0.58rem;color:#666;margin-top:4px">Qty=1: click one at a time | Qty>1: places all in a straight line at once</div></div>';
h+='<div style="display:flex;gap:8px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'elecPlacePopup\').remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
h+='<button onclick="confirmPlaceElSocket(\''+skType+'\')" style="padding:5px 14px;background:'+sysCol+';color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">⚡ Place on Drawing</button>';
h+='</div>';
pop.innerHTML=h;
document.body.appendChild(pop);
}

function confirmPlaceElSocket(skType){
var info=SOCKET_DB[skType];
if(!info)return;
var wsCount=document.getElementById('elecWScount')?.value;
var elev=parseInt(document.getElementById('elecPlaceElev')?.value)||300;
var placeQty=parseInt(document.getElementById('elecPlaceQty')?.value)||1;
var placeSpacing=parseInt(document.getElementById('elecPlaceSpacing')?.value)||1200;
var placeDir=document.getElementById('elecPlaceDir')?.value||'right';
var assignDB=document.getElementById('elecAssignDB')?.value||'';
document.getElementById('elecPlacePopup')?.remove();
tool={t:'elec_socket',s:skType,wsCount:parseInt(wsCount)||1,
assignDB:assignDB,elev:elev,
placeQty:placeQty,placeSpacing:placeSpacing,placeDir:placeDir};
var sysInfo=ELEC_SYS[info.sys==='MULTI'?'UPS':info.sys];
var qtyMsg=placeQty>1?' ×'+placeQty+' ('+placeDir+', '+placeSpacing+'mm)':'';
document.getElementById('cMode').textContent='⚡ Click to place '+info.name+qtyMsg+' EL:'+elev+'mm — ESC cancel';
}

// ═══ DB PICKER — Visual grid of all DB types ═══
function showDBPicker(){
var existing=document.getElementById('dbPickerPop');if(existing)existing.remove();
var pop=document.createElement('div');pop.id='dbPickerPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #1A237E;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:520px;max-height:85vh;overflow-y:auto;';
var h='<div style="background:linear-gradient(135deg,#1A237E,#283593);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.85rem">🔲 Distribution Boards — SPN / TPN / ETPN</span>';
h+='<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 10px;cursor:pointer;font-weight:700">✕</button></div>';
h+='<div style="padding:10px">';
// Group by type
var groups={SPN:[],TPN:[],ETPN:[]};
var _ALLOWED_DBS={SPN:['SPN_4','SPN_6','SPN_8','SPN_12'],TPN:['TPN_4','TPN_6','TPN_8','TPN_12','TPN_16'],ETPN:['ETPN_4','ETPN_6','ETPN_8','ETPN_12','ETPN_16']};
Object.keys(DB_DB).forEach(function(k){var db=DB_DB[k];if(groups[db.type]&&_ALLOWED_DBS[db.type]&&_ALLOWED_DBS[db.type].indexOf(k)>=0)groups[db.type].push(k);});
['SPN','TPN','ETPN'].forEach(function(tp){
var tpCol=tp==='SPN'?'#1565C0':tp==='TPN'?'#1A237E':'#311B92';
h+='<div style="font-weight:700;font-size:0.75rem;color:'+tpCol+';margin:8px 0 4px;border-bottom:1px solid '+tpCol+'44;padding-bottom:3px">'+tp+' ('+(tp==='SPN'?'Single Phase':'Three Phase')+')</div>';
h+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(155px,1fr));gap:4px;margin-bottom:6px">';
groups[tp].forEach(function(k){
var db=DB_DB[k];
h+='<div onclick="document.getElementById(\'dbPickerPop\').remove();placeElDB(\''+k+'\')" style="cursor:pointer;padding:6px;border:2px solid #eee;border-radius:6px;background:#fafafa;border-left:4px solid '+tpCol+'" onmouseover="this.style.background=\'#E8EAF6\';this.style.borderColor=\''+tpCol+'\'" onmouseout="this.style.background=\'#fafafa\';this.style.borderColor=\'#eee\'">';
h+='<div style="font-weight:700;font-size:0.72rem;color:#333">🔲 '+db.name+'</div>';
h+='<div style="font-size:0.55rem;color:#666;margin-top:1px">'+db.ways+'-Way | '+db.incomerRating+' | '+db.phase+'</div>';
if(db.legrand)h+='<div style="font-size:0.5rem;color:'+tpCol+'">Legrand: '+db.legrand.series+'</div>';
h+='</div>';
});
h+='</div>';
});
h+='<div style="margin-top:6px;padding:4px;background:#f5f5f5;border-radius:4px;font-size:0.58rem;color:#999;text-align:center">';
h+='Click any DB to place on drawing | Ref: IS 732, IEC 61439</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}

function placeElDB(dbType){
var info=DB_DB[dbType];
if(!info)return;
cancelAllModes();
var sysOpts=Object.keys(ELEC_SYS).map(function(k){return '<option value="'+k+'">'+ELEC_SYS[k].name+' ('+ELEC_SYS[k].dbPrefix+')</option>';}).join('');
var pop=document.createElement('div');
pop.id='elecDBpopup';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #1A237E;border-radius:10px;padding:16px;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:380px;';
var h='<div style="font-weight:700;font-size:0.9rem;color:#1A237E;border-bottom:2px solid #1A237E;padding-bottom:6px;margin-bottom:10px;">🔲 '+info.name+'</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
h+='<div><label style="font-size:0.7rem;font-weight:600">System:</label><select id="dbSysSel" style="width:100%;padding:4px;font-size:0.7rem;border:1px solid #1A237E;border-radius:4px">'+sysOpts+'</select></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600">Incomer:</label><select id="dbIncSel" style="width:100%;padding:4px;font-size:0.7rem;border:1px solid #333;border-radius:4px">';
h+='<option value="DP_MCB">DP MCB</option><option value="RCCB">RCCB</option><option value="TPN_MCB">TPN MCB</option><option value="MCCB">MCCB</option>';
h+='</select></div></div>';
h+='<div style="font-size:0.65rem;color:#666;margin-bottom:10px">'+info.type+' | '+info.ways+'-Way | Phase: '+info.phase+' | Busbars: '+info.busbars.join(',')+'</div>';
// Elevation
h+='<div style="margin-bottom:10px;display:flex;gap:8px;align-items:center">';
h+='<label style="font-size:0.7rem;font-weight:600">Elevation (mm):</label>';
h+='<input id="dbPlaceElev" type="number" value="2400" min="0" max="5000" step="50" style="padding:4px;width:80px;font-size:0.75rem;border:1px solid #999;border-radius:4px">';
h+='<span style="font-size:0.6rem;color:#888">Wall mount</span></div>';
// Qty + Spacing + Direction
h+='<div style="background:#E3F2FD;padding:8px;border-radius:6px;margin-bottom:10px">';
h+='<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">';
h+='<div><label style="font-size:0.7rem;font-weight:600;color:#1565C0">Qty:</label><br>';
h+='<input id="dbPlaceQty" type="number" value="1" min="1" max="20" style="padding:4px;width:55px;font-size:0.75rem;border:1px solid #1565C0;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600;color:#1565C0">Spacing (mm):</label><br>';
h+='<input id="dbPlaceSpacing" type="number" value="3000" min="500" max="20000" step="500" style="padding:4px;width:75px;font-size:0.75rem;border:1px solid #1565C0;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600;color:#1565C0">Dir:</label><br>';
h+='<select id="dbPlaceDir" style="padding:4px;font-size:0.7rem;border:1px solid #1565C0;border-radius:4px"><option value="right">\u2192 R</option><option value="down">\u2193 D</option><option value="left">\u2190 L</option><option value="up">\u2191 U</option></select></div>';
h+='</div>';
h+='<div style="font-size:0.58rem;color:#666;margin-top:4px">Qty=1: click one at a time | Qty>1: places all in a straight line</div></div>';
h+='<div style="display:flex;gap:8px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'elecDBpopup\').remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
h+='<button onclick="confirmPlaceElDB(\''+dbType+'\')" style="padding:5px 14px;background:#1A237E;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">🔲 Place DB</button>';
h+='</div>';
pop.innerHTML=h;
document.body.appendChild(pop);
}

function confirmPlaceElDB(dbType){
var info=DB_DB[dbType];
if(!info)return;
var sys=document.getElementById('dbSysSel')?.value||'UPS';
var inc=document.getElementById('dbIncSel')?.value||'DP_MCB';
var elev=parseInt(document.getElementById('dbPlaceElev')?.value)||1500;
var placeQty=parseInt(document.getElementById('dbPlaceQty')?.value)||1;
var placeSpacing=parseInt(document.getElementById('dbPlaceSpacing')?.value)||3000;
var placeDir=document.getElementById('dbPlaceDir')?.value||'right';
document.getElementById('elecDBpopup')?.remove();
tool={t:'elec_db',s:dbType,sys:sys,incomer:inc,
  placeQty:placeQty,placeSpacing:placeSpacing,placeDir:placeDir,placeElev:elev};
var qtyMsg=placeQty>1?' \u00D7'+placeQty+' ('+placeDir+', '+placeSpacing+'mm)':'';
document.getElementById('cMode').textContent='\uD83D\uDD32 Click to place '+info.name+' ('+ELEC_SYS[sys].name+')'+qtyMsg+' EL:'+elev+'mm \u2014 ESC cancel';
}

function placeElRaceway(rwType){
var info=RACEWAY_DB[rwType]||CTRAY_DB[rwType];
if(!info)return;
cancelAllModes();
var isCT=!!CTRAY_DB[rwType];
var defElev=isCT?(info.elev||3000):(info.elev||0);
var existing=document.getElementById('rwPlacePop');if(existing)existing.remove();
var pop=document.createElement('div');pop.id='rwPlacePop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #333;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:380px;max-height:85vh;overflow-y:auto;';
var h='<div style="background:#333;color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;font-weight:700;font-size:0.85rem">'+(isCT?'\u23A3 Cable Tray':'\u23A3 Raceway')+': '+info.name+'</div>';
h+='<div style="padding:12px">';
h+='<div style="font-size:0.65rem;color:#666;margin-bottom:8px">Size: '+info.w+'\u00D7'+info.h+'mm | '+(info.material||info.type||'\u2014')+'</div>';
h+='<div style="margin-bottom:10px"><label style="font-size:0.72rem;font-weight:700;color:#333">\u26A1 Service Type:</label>';
h+='<div id="rwSvcGrid" style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-top:4px">';
Object.keys(RW_SERVICES).forEach(function(k){
var s=RW_SERVICES[k];
h+='<label style="display:flex;align-items:center;gap:4px;padding:4px 6px;border:2px solid '+(k==='GEN'?s.col:'#eee')+';border-radius:5px;cursor:pointer;font-size:0.68rem;background:'+(k==='GEN'?s.fill:'#fff')+'" onclick="this.parentElement.querySelectorAll(\'label\').forEach(function(l){l.style.borderColor=\'#eee\';l.style.background=\'#fff\'});this.style.borderColor=\''+s.col+'\';this.style.background=\''+s.fill+'\'">';
h+='<input type="radio" name="rwSvc" value="'+k+'"'+(k==='GEN'?' checked':'')+' style="width:12px;height:12px">';
h+='<span style="width:10px;height:10px;border-radius:2px;background:'+s.col+';flex-shrink:0"></span>';
h+='<span style="font-weight:600;color:'+s.col+'">'+s.name+'</span></label>';
});
h+='</div></div>';
h+='<div style="margin-bottom:10px;display:flex;gap:8px;align-items:center">';
h+='<label style="font-size:0.7rem;font-weight:600">Elevation (mm):</label>';
h+='<input id="rwPlaceElev" type="number" value="'+defElev+'" min="0" max="30000" step="50" style="padding:4px;width:80px;font-size:0.75rem;border:1px solid #999;border-radius:4px">';
h+='<span style="font-size:0.6rem;color:#888">'+(isCT?'Ceiling level':'Surface/Wall')+'</span></div>';
h+='<div style="display:flex;gap:6px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'rwPlacePop\').remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
h+='<button onclick="confirmPlaceRW(\''+rwType+'\')" style="padding:5px 14px;background:#333;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">\u23A3 Draw</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}
function confirmPlaceRW(rwType){
var pop=document.getElementById('rwPlacePop');
var svc='GEN';
if(pop){var checked=pop.querySelector('input[name="rwSvc"]:checked');if(checked)svc=checked.value;}
var elev=parseInt(document.getElementById('rwPlaceElev')?.value)||0;
pop?.remove();
var info=RACEWAY_DB[rwType]||CTRAY_DB[rwType];if(!info)return;
var isCT=!!CTRAY_DB[rwType];
var svcInfo=RW_SERVICES[svc]||RW_SERVICES.GEN;
tool={t:'elec_raceway',s:rwType,isCtray:isCT,placeElev:elev,service:svc};
document.getElementById('cMode').textContent='\u23A3 '+svcInfo.name+' | '+info.name+' EL:'+elev+'mm (ORTHO '+(orthoMode?'ON':'OFF')+') \u2014 click start, ESC cancel';
}
// ─── DRAW ELECTRICAL ELEMENTS ───
function drawElectricalElements(){
if(!EL_RACEWAYS||!EL_CTRAYS||!EL_DBS||!EL_SOCKETS||!EL_JBOXES||!EL_PANELS||!EL_CIRCUITS)return;
// Draw raceways
EL_RACEWAYS.forEach(function(rw){
var info=RACEWAY_DB[rw.rwType]||CTRAY_DB[rw.rwType];
if(!info)return;
var rwSvc=RW_SERVICES[rw.service]||RW_SERVICES.GEN;
var dx=rw.end.x-rw.start.x,dy=rw.end.y-rw.start.y;
var rLen=Math.sqrt(dx*dx+dy*dy);if(rLen<1)return;
var nx=-dy/rLen,ny=dx/rLen; // normal
var ux=dx/rLen,uy=dy/rLen; // unit along
// 2D scaled width (like cable trays & pipes)
var rwW=Math.max(mm2px(info.w||rw.width||100)*_ctray2DScale,6);
var halfW=rwW/2;
// Side edges (solid lines for raceway/trunking)
cx.strokeStyle=rwSvc.col;cx.lineWidth=lwMed();
cx.beginPath();cx.moveTo(rw.start.x+nx*halfW,rw.start.y+ny*halfW);cx.lineTo(rw.end.x+nx*halfW,rw.end.y+ny*halfW);cx.stroke();
cx.beginPath();cx.moveTo(rw.start.x-nx*halfW,rw.start.y-ny*halfW);cx.lineTo(rw.end.x-nx*halfW,rw.end.y-ny*halfW);cx.stroke();
// Body fill — light tinted
cx.save();cx.beginPath();
cx.moveTo(rw.start.x+nx*(halfW-0.3/zm),rw.start.y+ny*(halfW-0.3/zm));
cx.lineTo(rw.end.x+nx*(halfW-0.3/zm),rw.end.y+ny*(halfW-0.3/zm));
cx.lineTo(rw.end.x-nx*(halfW-0.3/zm),rw.end.y-ny*(halfW-0.3/zm));
cx.lineTo(rw.start.x-nx*(halfW-0.3/zm),rw.start.y-ny*(halfW-0.3/zm));
cx.closePath();cx.clip();
cx.fillStyle=rwSvc.fill||'rgba(69,90,100,0.12)';cx.fill();
// Cross-hatch pattern for raceway cover
var hatchSp=Math.max(4,5/zm);
for(var _hI=0;_hI<rLen;_hI+=hatchSp){
var hx=rw.start.x+ux*_hI,hy=rw.start.y+uy*_hI;
cx.strokeStyle='rgba(100,120,140,0.15)';cx.lineWidth=0.3/zm;
cx.beginPath();cx.moveTo(hx+nx*halfW*0.8,hy+ny*halfW*0.8);cx.lineTo(hx-nx*halfW*0.8,hy-ny*halfW*0.8);cx.stroke();
}
cx.restore();
// Center dashed line (cable routing indicator)
cx.strokeStyle=rwSvc.col;cx.lineWidth=0.5/zm;cx.globalAlpha=0.4;
cx.setLineDash([3/zm,2/zm]);
cx.beginPath();cx.moveTo(rw.start.x,rw.start.y);cx.lineTo(rw.end.x,rw.end.y);cx.stroke();
cx.setLineDash([]);cx.globalAlpha=1.0;
// Aligned label
var rwFs=getMepFs('raceway');
var rwSub=getMepSub('raceway');
{ // V9.22: Always show raceway labels (size+service+elev+tag)
var mx=(rw.start.x+rw.end.x)/2,my=(rw.start.y+rw.end.y)/2;
var rLenM=(rLen/ppm).toFixed(2);
var rAng=Math.atan2(dy,dx);
if(rAng>Math.PI/2)rAng-=Math.PI;if(rAng<-Math.PI/2)rAng+=Math.PI;
cx.save();cx.translate(mx,my);cx.rotate(rAng);
cx.fillStyle=rwSvc.col;
cx.font='bold '+(rwFs*1.3/zm)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='bottom';
cx.fillText((rw.tag||'RW')+' ['+rwSvc.abbr+'] '+(info.w||'')+'\u00D7'+(info.h||'')+'mm',0,-(halfW+4/zm));
cx.font=(rwSub*1.2/zm)+'px JetBrains Mono';cx.textBaseline='top';
cx.fillText('L:'+rLenM+'m | EL:'+(rw.elev||'\u2014')+'mm | '+rwSvc.name,0,(halfW+4/zm));
cx.restore();
}
// Elevation transition arrow at endpoint
if(rw._elevTransition){
var et=rw._elevTransition;var arX=rw.end.x,arY=rw.end.y;var arSz=10/zm;
cx.fillStyle=et.dir==='up'?'#1565C0':'#C62828';cx.strokeStyle=cx.fillStyle;cx.lineWidth=2/zm;
cx.beginPath();
if(et.dir==='up'){cx.moveTo(arX,arY-arSz);cx.lineTo(arX-arSz*0.6,arY+arSz*0.3);cx.lineTo(arX+arSz*0.6,arY+arSz*0.3);}
else{cx.moveTo(arX,arY+arSz);cx.lineTo(arX-arSz*0.6,arY-arSz*0.3);cx.lineTo(arX+arSz*0.6,arY-arSz*0.3);}
cx.closePath();cx.fill();
{ // V9.22: Always show elevation transition
cx.font='bold '+Math.max(5,6/zm)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline=et.dir==='up'?'top':'bottom';
cx.fillText((et.dir==='up'?'\u2191':'\u2193')+et.diff+'mm',arX,arY+(et.dir==='up'?arSz+2/zm:-arSz-2/zm));
}
}
// Selection highlight
if(window._selRaceway===rw){cx.strokeStyle='#E91E63';cx.lineWidth=3/zm;cx.setLineDash([4/zm,2/zm]);cx.beginPath();cx.moveTo(rw.start.x,rw.start.y);cx.lineTo(rw.end.x,rw.end.y);cx.stroke();cx.setLineDash([]);
cx.fillStyle='#E91E63';cx.beginPath();cx.arc(rw.start.x,rw.start.y,3/zm,0,Math.PI*2);cx.fill();cx.beginPath();cx.arc(rw.end.x,rw.end.y,3/zm,0,Math.PI*2);cx.fill();}
});
// Draw cable trays
EL_CTRAYS.forEach(function(ct){
var info=CTRAY_DB[ct.rwType];
// Auto-migrate old rwType keys (e.g. 'CT_200x50' → 'CT_P_200x50')
if(!info&&CTRAY_SIZE_MAP&&CTRAY_SIZE_MAP[ct.rwType]){
  ct.rwType=CTRAY_SIZE_MAP[ct.rwType];info=CTRAY_DB[ct.rwType];}
// Fallback: find matching DB entry by width
if(!info&&ct.width){var _ctBest=Object.keys(CTRAY_DB).find(function(k){
  return CTRAY_DB[k].w===ct.width;});
  if(_ctBest){ct.rwType=_ctBest;info=CTRAY_DB[_ctBest];}}
if(!info)return;
var ctSvc=RW_SERVICES[ct.service]||RW_SERVICES.GEN;
var dx=ct.end.x-ct.start.x,dy=ct.end.y-ct.start.y;
var len=Math.sqrt(dx*dx+dy*dy);if(len<1)return;
// Tray scaled width — actual mm to world-coordinate conversion (same as ducts)
var trayW=Math.max(mm2px(info.w||ct.width||200)*_ctray2DScale,6); // scaled width for visibility (like pipes)
var nx=-dy/len,ny=dx/len; // normal perpendicular to tray direction
var ux=dx/len,uy=dy/len; // unit along tray
var halfW=trayW/2;
// ── SIDE FLANGES (outer edges) ──
cx.strokeStyle=ctSvc.col;cx.lineWidth=lwMed();
cx.beginPath();cx.moveTo(ct.start.x+nx*halfW,ct.start.y+ny*halfW);cx.lineTo(ct.end.x+nx*halfW,ct.end.y+ny*halfW);cx.stroke();
cx.beginPath();cx.moveTo(ct.start.x-nx*halfW,ct.start.y-ny*halfW);cx.lineTo(ct.end.x-nx*halfW,ct.end.y-ny*halfW);cx.stroke();

// ── PERFORATED PATTERN / LADDER / BASKET FILL ──
var trayType=info.type||'Perforated';
if(trayType==='Perforated'){
  // PERFORATED: Fill tray body with metallic background + punch hole pattern
  cx.save();cx.beginPath();
  cx.moveTo(ct.start.x+nx*(halfW-0.5/zm),ct.start.y+ny*(halfW-0.5/zm));
  cx.lineTo(ct.end.x+nx*(halfW-0.5/zm),ct.end.y+ny*(halfW-0.5/zm));
  cx.lineTo(ct.end.x-nx*(halfW-0.5/zm),ct.end.y-ny*(halfW-0.5/zm));
  cx.lineTo(ct.start.x-nx*(halfW-0.5/zm),ct.start.y-ny*(halfW-0.5/zm));
  cx.closePath();cx.clip();
  // Metallic body fill
  cx.fillStyle='rgba(200,210,215,0.35)';cx.fill();
  // Punch holes — staggered rows of small circles along tray length
  var holeSpacing=Math.max(3,4/zm); // spacing between hole centers
  var rowSpacing=Math.max(2.5,3.5/zm); // spacing between rows
  var holeR=Math.max(0.6,0.8/zm); // hole radius
  var numRows=Math.max(1,Math.floor(trayW/rowSpacing)-1);
  var numHoles=Math.floor(len/holeSpacing);
  cx.fillStyle='rgba(120,144,156,0.22)';
  for(var ri=0;ri<numRows;ri++){
    var rowOff=(ri-numRows/2+0.5)*rowSpacing;
    var stagger=(ri%2)*holeSpacing*0.5; // stagger alternate rows
    for(var hi=0;hi<numHoles;hi++){
      var along=holeSpacing*hi+stagger+holeSpacing*0.5;
      if(along>len-holeSpacing*0.3)continue;
      var hx=ct.start.x+ux*along+nx*rowOff;
      var hy=ct.start.y+uy*along+ny*rowOff;
      cx.beginPath();cx.arc(hx,hy,holeR,0,Math.PI*2);cx.fill();
    }
  }
  cx.restore();
  // Flange return lips (inner lines showing flange depth)
  cx.strokeStyle='rgba(120,144,156,0.3)';cx.lineWidth=lwThin();
  var lipOff=halfW*0.85;
  cx.beginPath();cx.moveTo(ct.start.x+nx*lipOff,ct.start.y+ny*lipOff);cx.lineTo(ct.end.x+nx*lipOff,ct.end.y+ny*lipOff);cx.stroke();
  cx.beginPath();cx.moveTo(ct.start.x-nx*lipOff,ct.start.y-ny*lipOff);cx.lineTo(ct.end.x-nx*lipOff,ct.end.y-ny*lipOff);cx.stroke();
}else if(trayType==='Ladder'){
  // LADDER: Side rails + rungs across
  cx.fillStyle='rgba(13,71,161,0.06)';
  cx.beginPath();
  cx.moveTo(ct.start.x+nx*halfW,ct.start.y+ny*halfW);cx.lineTo(ct.end.x+nx*halfW,ct.end.y+ny*halfW);
  cx.lineTo(ct.end.x-nx*halfW,ct.end.y-ny*halfW);cx.lineTo(ct.start.x-nx*halfW,ct.start.y-ny*halfW);
  cx.closePath();cx.fill();
  // Rungs
  var rungSpacing=Math.max(5,8/zm);
  var numRungs=Math.floor(len/rungSpacing);
  cx.strokeStyle='rgba(13,71,161,0.35)';cx.lineWidth=1/zm;
  for(var rri=1;rri<numRungs;rri++){
    var rAlong=rungSpacing*rri;
    var rx1=ct.start.x+ux*rAlong+nx*(halfW*0.9);
    var ry1=ct.start.y+uy*rAlong+ny*(halfW*0.9);
    var rx2=ct.start.x+ux*rAlong-nx*(halfW*0.9);
    var ry2=ct.start.y+uy*rAlong-ny*(halfW*0.9);
    cx.beginPath();cx.moveTo(rx1,ry1);cx.lineTo(rx2,ry2);cx.stroke();
  }
}else if(trayType==='HD GS Channel'){
  // HEAVY DUTY: thick side rails + solid base
  cx.fillStyle='rgba(191,54,12,0.08)';
  cx.beginPath();
  cx.moveTo(ct.start.x+nx*halfW,ct.start.y+ny*halfW);cx.lineTo(ct.end.x+nx*halfW,ct.end.y+ny*halfW);
  cx.lineTo(ct.end.x-nx*halfW,ct.end.y-ny*halfW);cx.lineTo(ct.start.x-nx*halfW,ct.start.y-ny*halfW);
  cx.closePath();cx.fill();
  // Thick side rails
  cx.strokeStyle='#BF360C';cx.lineWidth=lwMed();
  cx.beginPath();cx.moveTo(ct.start.x+nx*halfW,ct.start.y+ny*halfW);cx.lineTo(ct.end.x+nx*halfW,ct.end.y+ny*halfW);cx.stroke();
  cx.beginPath();cx.moveTo(ct.start.x-nx*halfW,ct.start.y-ny*halfW);cx.lineTo(ct.end.x-nx*halfW,ct.end.y-ny*halfW);cx.stroke();
  // Cross bracing diagonal pattern
  var bSpacing=Math.max(8,12/zm);
  var numBrace=Math.floor(len/bSpacing);
  cx.strokeStyle='rgba(191,54,12,0.2)';cx.lineWidth=lwMed();
  for(var bi=0;bi<numBrace;bi++){
    var ba1=bSpacing*bi,ba2=bSpacing*(bi+1);
    if(ba2>len)ba2=len;
    cx.beginPath();
    cx.moveTo(ct.start.x+ux*ba1+nx*halfW*0.8,ct.start.y+uy*ba1+ny*halfW*0.8);
    cx.lineTo(ct.start.x+ux*ba2-nx*halfW*0.8,ct.start.y+uy*ba2-ny*halfW*0.8);
    cx.stroke();
  }
}else if(trayType==='Basket/Cablofoil'){
  // BASKET: wire mesh cross-hatch pattern
  cx.save();cx.beginPath();
  cx.moveTo(ct.start.x+nx*halfW,ct.start.y+ny*halfW);cx.lineTo(ct.end.x+nx*halfW,ct.end.y+ny*halfW);
  cx.lineTo(ct.end.x-nx*halfW,ct.end.y-ny*halfW);cx.lineTo(ct.start.x-nx*halfW,ct.start.y-ny*halfW);
  cx.closePath();cx.clip();
  cx.fillStyle='rgba(74,20,140,0.04)';cx.fill();
  // Wire mesh lines (diagonal cross-hatch)
  var meshSp=Math.max(3,4/zm);
  cx.strokeStyle='rgba(74,20,140,0.18)';cx.lineWidth=lwThin();
  for(var mi=-20;mi<Math.ceil(len/meshSp)+20;mi++){
    var mAlong=meshSp*mi;
    // Diagonal 1 (+45°)
    cx.beginPath();
    cx.moveTo(ct.start.x+ux*mAlong+nx*halfW*2,ct.start.y+uy*mAlong+ny*halfW*2);
    cx.lineTo(ct.start.x+ux*(mAlong+trayW)-nx*halfW*2,ct.start.y+uy*(mAlong+trayW)-ny*halfW*2);
    cx.stroke();
    // Diagonal 2 (-45°)
    cx.beginPath();
    cx.moveTo(ct.start.x+ux*mAlong-nx*halfW*2,ct.start.y+uy*mAlong-ny*halfW*2);
    cx.lineTo(ct.start.x+ux*(mAlong+trayW)+nx*halfW*2,ct.start.y+uy*(mAlong+trayW)+ny*halfW*2);
    cx.stroke();
  }
  cx.restore();
}
// ── CENTER LINE (hidden) ──
cx.strokeStyle=ctSvc.col;cx.lineWidth=0.4/zm;cx.setLineDash([3/zm,5/zm]);
cx.beginPath();cx.moveTo(ct.start.x,ct.start.y);cx.lineTo(ct.end.x,ct.end.y);cx.stroke();
cx.setLineDash([]);

// Aligned label: type + size + length above cable tray line
var ctFs=getMepFs('ctray');
var ctSubFS=getMepSub('ctray');
{ // V9.22: Always show cable tray labels
var mx2=(ct.start.x+ct.end.x)/2,my2=(ct.start.y+ct.end.y)/2;
var ctLenM=(len/ppm).toFixed(2);
var ctAng=Math.atan2(dy,dx);
if(ctAng>Math.PI/2)ctAng-=Math.PI;if(ctAng<-Math.PI/2)ctAng+=Math.PI;
cx.save();cx.translate(mx2,my2);cx.rotate(ctAng);
cx.fillStyle=ctSvc.col;
cx.font='bold '+(ctFs*1.3/zm)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='bottom';
cx.fillText('['+ctSvc.abbr+'] '+info.type+' '+info.w+'×'+info.h+'mm T:'+(ct.thickness||'-')+'mm | L:'+ctLenM+'m',0,-(halfW+4/zm));
// Tag + service + elevation + finish below
cx.font=(ctSubFS*1.2/zm)+'px JetBrains Mono';cx.textBaseline='top';
cx.fillText((ct.tag||'CT')+' '+ctSvc.abbr+' EL:'+ct.elev+'mm'+(ct.finish?' | '+ct.finish:''),0,(halfW+4/zm));
cx.restore();
}
// Elevation transition arrow
if(ct._elevTransition){
var cet=ct._elevTransition;var cArX=ct.end.x,cArY=ct.end.y;var cArSz=12/zm;
cx.fillStyle=cet.dir==='up'?'#1565C0':'#C62828';cx.strokeStyle=cx.fillStyle;cx.lineWidth=2/zm;
cx.beginPath();
if(cet.dir==='up'){cx.moveTo(cArX,cArY-cArSz);cx.lineTo(cArX-cArSz*0.6,cArY+cArSz*0.3);cx.lineTo(cArX+cArSz*0.6,cArY+cArSz*0.3);}
else{cx.moveTo(cArX,cArY+cArSz);cx.lineTo(cArX-cArSz*0.6,cArY-cArSz*0.3);cx.lineTo(cArX+cArSz*0.6,cArY-cArSz*0.3);}
cx.closePath();cx.fill();
{ // V9.22: Always show
cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline=cet.dir==='up'?'top':'bottom';
cx.fillText((cet.dir==='up'?'\u2191':'\u2193')+cet.diff+'mm',cArX,cArY+(cet.dir==='up'?cArSz+2/zm:-cArSz-2/zm));
}
}
// Selection highlight
if(window._selCtray===ct){cx.strokeStyle='#E91E63';cx.lineWidth=3/zm;cx.setLineDash([4/zm,2/zm]);cx.beginPath();cx.moveTo(ct.start.x,ct.start.y);cx.lineTo(ct.end.x,ct.end.y);cx.stroke();cx.setLineDash([]);
cx.fillStyle='#E91E63';cx.beginPath();cx.arc(ct.start.x,ct.start.y,3/zm,0,Math.PI*2);cx.fill();cx.beginPath();cx.arc(ct.end.x,ct.end.y,3/zm,0,Math.PI*2);cx.fill();}
});
// Draw Ceiling Trunking segments
EL_CEILTRUNKS.forEach(function(tk){
var tInfo=CEIL_TRUNK_DB[tk.trunkType];
if(!tInfo)tInfo={w:150,h:50};
var tSvc=TRUNK_SERVICES[tk.service]||TRUNK_SERVICES.GEN;
var dx=tk.end.x-tk.start.x,dy=tk.end.y-tk.start.y;
var len=Math.sqrt(dx*dx+dy*dy);if(len<1)return;
var trayW=Math.max(mm2px(tInfo.w),3);
var nx=-dy/len,ny=dx/len;
var ux=dx/len,uy=dy/len;
var halfW=trayW/2;
// Trunking body fill (joggled cover + base look)
cx.save();cx.beginPath();
cx.moveTo(tk.start.x+nx*halfW,tk.start.y+ny*halfW);
cx.lineTo(tk.end.x+nx*halfW,tk.end.y+ny*halfW);
cx.lineTo(tk.end.x-nx*halfW,tk.end.y-ny*halfW);
cx.lineTo(tk.start.x-nx*halfW,tk.start.y-ny*halfW);
cx.closePath();cx.clip();
cx.fillStyle=tSvc.fill||'rgba(21,101,192,0.15)';cx.fill();
// Cover joggle lines (two inner rails along length)
cx.strokeStyle='rgba('+parseInt(tSvc.col.slice(1,3),16)+','+parseInt(tSvc.col.slice(3,5),16)+','+parseInt(tSvc.col.slice(5,7),16)+',0.25)';
cx.lineWidth=0.4/zm;
var jogOff1=halfW*0.7,jogOff2=halfW*0.3;
cx.beginPath();cx.moveTo(tk.start.x+nx*jogOff1,tk.start.y+ny*jogOff1);cx.lineTo(tk.end.x+nx*jogOff1,tk.end.y+ny*jogOff1);cx.stroke();
cx.beginPath();cx.moveTo(tk.start.x-nx*jogOff1,tk.start.y-ny*jogOff1);cx.lineTo(tk.end.x-nx*jogOff1,tk.end.y-ny*jogOff1);cx.stroke();
// Knockout holes at 500mm intervals (20mm dia knockouts on 50mm height)
if((tInfo.h||50)===50){
var koSpacing=Math.max(8,10/zm);
var numKO=Math.floor(len/koSpacing);
cx.fillStyle='rgba('+parseInt(tSvc.col.slice(1,3),16)+','+parseInt(tSvc.col.slice(3,5),16)+','+parseInt(tSvc.col.slice(5,7),16)+',0.12)';
for(var ki=1;ki<numKO;ki++){
  var kx=tk.start.x+ux*koSpacing*ki;var ky=tk.start.y+uy*koSpacing*ki;
  cx.beginPath();cx.arc(kx,ky,0.7/zm,0,Math.PI*2);cx.fill();
}
}
cx.restore();
// Side edges (outer flanges)
cx.strokeStyle=tSvc.col;cx.lineWidth=lwMed();
if(tSvc.dash&&tSvc.dash.length>0)cx.setLineDash(tSvc.dash.map(function(d){return d/zm;}));
cx.beginPath();cx.moveTo(tk.start.x+nx*halfW,tk.start.y+ny*halfW);cx.lineTo(tk.end.x+nx*halfW,tk.end.y+ny*halfW);cx.stroke();
cx.beginPath();cx.moveTo(tk.start.x-nx*halfW,tk.start.y-ny*halfW);cx.lineTo(tk.end.x-nx*halfW,tk.end.y-ny*halfW);cx.stroke();
cx.setLineDash([]);
// End caps
cx.lineWidth=lwMed();
cx.beginPath();cx.moveTo(tk.start.x+nx*halfW,tk.start.y+ny*halfW);cx.lineTo(tk.start.x-nx*halfW,tk.start.y-ny*halfW);cx.stroke();
cx.beginPath();cx.moveTo(tk.end.x+nx*halfW,tk.end.y+ny*halfW);cx.lineTo(tk.end.x-nx*halfW,tk.end.y-ny*halfW);cx.stroke();
// Label: service abbr + size
// V9.22: Always show trunking labels (size+service+tag+elev)
{
var midX=(tk.start.x+tk.end.x)/2,midY=(tk.start.y+tk.end.y)/2;
var angle=Math.atan2(dy,dx);
cx.save();cx.translate(midX,midY);cx.rotate(angle);
if(Math.abs(angle)>Math.PI/2){cx.rotate(Math.PI);}
cx.font='bold '+fsPx(6)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='bottom';
cx.fillStyle=tSvc.col;cx.fillText(tk.tag+' ['+tSvc.abbr+'] '+tInfo.w+'\u00D7'+tInfo.h+'mm',0,-halfW-2/zm);
// Tag + thickness + elev below
cx.font=fsPx(4)+'px JetBrains Mono';cx.textBaseline='top';cx.fillStyle='#546E7A';
cx.fillText('L:'+(tk.length?Math.round(tk.length/1000*100)/100:'?')+'m | '+tk.thickness+' EL:'+tk.elev+'mm',0,halfW+1.5/zm);
cx.restore();
// Length label
var lenMm=tk.length||Math.round(len/ppm*1000);
cx.save();cx.translate(midX,midY);cx.rotate(angle);
if(Math.abs(angle)>Math.PI/2){cx.rotate(Math.PI);}
cx.font=fsPx(4)+'px JetBrains Mono';cx.fillStyle='#0D47A1';cx.textAlign='center';cx.textBaseline='bottom';
cx.fillText(lenMm+'mm',0,-halfW-7/zm);
cx.restore();
}
// Elevation transition arrow
if(tk._elevTransition){
var et=tk._elevTransition;var arX=tk.end.x,arY=tk.end.y;var arSz=10/zm;
cx.fillStyle=et.dir==='up'?'#1565C0':'#C62828';cx.strokeStyle=cx.fillStyle;cx.lineWidth=1.5/zm;
cx.beginPath();
if(et.dir==='up'){cx.moveTo(arX,arY-arSz);cx.lineTo(arX-arSz*0.4,arY);cx.lineTo(arX+arSz*0.4,arY);}
else{cx.moveTo(arX,arY+arSz);cx.lineTo(arX-arSz*0.4,arY);cx.lineTo(arX+arSz*0.4,arY);}
cx.closePath();cx.fill();
cx.font='bold '+fsPx(3)+'px JetBrains Mono';cx.textAlign='center';
cx.fillText((et.dir==='up'?'\u2191':'\u2193')+et.diff+'mm',arX,arY+(et.dir==='up'?-arSz-3/zm:arSz+1/zm));
}
// Selection highlight
if(window._selTrunk===tk){
cx.strokeStyle='#00E676';cx.lineWidth=3/zm;cx.setLineDash([5/zm,3/zm]);
cx.beginPath();cx.moveTo(tk.start.x,tk.start.y);cx.lineTo(tk.end.x,tk.end.y);cx.stroke();cx.setLineDash([]);
}
});
// ═══ V9.24: DRAW JUNCTION BOXES — Realistic Proportional Scale ═══
// Rule: If raceway = W×H, JBox = (W+50)×H minimum. JBox is SQUARE in plan view.
// Visual size is guaranteed to always be clearly larger than the connected raceway.
EL_JBOXES.forEach(function(jb){
// ── Pixel conversion matching raceways ──
var jbWidthMM=jb.width||150;
var jbDepthMM=jb.trayDepth||jb.trayHeight||40;
var trayWidthMM=jb.trayWidth||Math.max(50,jbWidthMM-50);
// V9.24: Use same mm2px * _ctray2DScale as raceway for proportional rendering
// JBox MUST appear clearly wider than the raceway it connects to
var rawJSide=mm2px(jbWidthMM)*_ctray2DScale;
var rawTrayW=mm2px(trayWidthMM)*_ctray2DScale;
// V9.24: Enforce minimum pixel sizes so JBox is always visible
// At any zoom, JBox should be at least 20px and at least 1.5x wider than raceway
var jSide=Math.max(rawJSide, rawTrayW*1.5, 20/zm);
var halfS=jSide/2;
// Stub/flange width = raceway width (the opening in the JBox wall)
var stubPixW=Math.max(rawTrayW, 8/zm);
var halfStubW=stubPixW/2;
// Stub length (flanges extending outward) — proportional to box size
var stubLen=Math.max(jSide*0.22, 4/zm);
var isCTray=(jb.type==='ctray');
var isTrunk=(jb.type==='ceiltrunk');
var jbSvc=RW_SERVICES[jb.service]||RW_SERVICES.GEN;
var svcCol=jbSvc.col||'#455A64';
// Port array
var ports=jb.ports||[];
var hasArrayPorts=Array.isArray(ports)&&ports.length>0;

// ── DROP SHADOW for 3D realism ──
cx.fillStyle='rgba(0,0,0,0.12)';
cx.fillRect(jb.x-halfS+1.5/zm,jb.y-halfS+1.5/zm,jSide,jSide);

// ── BODY: Metallic gradient fill ──
var bodyGr=cx.createLinearGradient(jb.x-halfS,jb.y-halfS,jb.x+halfS,jb.y+halfS);
if(isCTray){
  bodyGr.addColorStop(0,'rgba(255,152,0,0.22)');bodyGr.addColorStop(0.5,'rgba(255,183,77,0.15)');bodyGr.addColorStop(1,'rgba(230,130,0,0.22)');
}else if(isTrunk){
  bodyGr.addColorStop(0,'rgba(2,119,189,0.22)');bodyGr.addColorStop(0.5,'rgba(66,165,245,0.15)');bodyGr.addColorStop(1,'rgba(2,100,165,0.22)');
}else{
  bodyGr.addColorStop(0,'rgba(84,110,122,0.28)');bodyGr.addColorStop(0.5,'rgba(144,164,174,0.18)');bodyGr.addColorStop(1,'rgba(69,90,100,0.28)');
}
cx.fillStyle=bodyGr;
cx.fillRect(jb.x-halfS,jb.y-halfS,jSide,jSide);
// Body border (thick outer wall)
cx.strokeStyle=svcCol;cx.lineWidth=Math.max(1.8,2.2/zm);
cx.strokeRect(jb.x-halfS,jb.y-halfS,jSide,jSide);
// Inner lip (recessed cover line — 3D realism)
var lip=Math.max(2,3/zm);
cx.strokeStyle=svcCol;cx.lineWidth=Math.max(0.5,0.7/zm);cx.globalAlpha=0.4;
cx.strokeRect(jb.x-halfS+lip,jb.y-halfS+lip,jSide-lip*2,jSide-lip*2);
cx.globalAlpha=1.0;

// ── COVER MOUNTING SCREWS (4 corners) ──
var scrR=Math.max(1.5,2/zm);
var scrOff=lip+scrR+1/zm;
cx.fillStyle=svcCol;cx.globalAlpha=0.45;
[[jb.x-halfS+scrOff,jb.y-halfS+scrOff],[jb.x+halfS-scrOff,jb.y-halfS+scrOff],
 [jb.x-halfS+scrOff,jb.y+halfS-scrOff],[jb.x+halfS-scrOff,jb.y+halfS-scrOff]].forEach(function(sc){
  cx.beginPath();cx.arc(sc[0],sc[1],scrR,0,Math.PI*2);cx.fill();
});
cx.globalAlpha=1.0;

// ── STUBS / FLANGES at each port (raceway openings in JBox wall) ──
if(hasArrayPorts){
  ports.forEach(function(p){
    var isOcc=p.occupied;
    var stubFill=isOcc?(isCTray?'rgba(255,183,77,0.25)':isTrunk?'rgba(66,165,245,0.25)':'rgba(144,164,174,0.25)'):'rgba(200,200,200,0.08)';
    cx.fillStyle=stubFill;
    cx.strokeStyle=isOcc?svcCol:'rgba(158,158,158,0.45)';
    cx.lineWidth=isOcc?Math.max(1.2,1.5/zm):Math.max(0.6,0.8/zm);
    if(!isOcc){cx.setLineDash([2/zm,2/zm]);}
    // Draw rectangular flange stub matching raceway width
    if(p.dir==='top'){
      cx.fillRect(jb.x-halfStubW,jb.y-halfS-stubLen,stubPixW,stubLen);
      cx.strokeRect(jb.x-halfStubW,jb.y-halfS-stubLen,stubPixW,stubLen);
    }else if(p.dir==='bottom'){
      cx.fillRect(jb.x-halfStubW,jb.y+halfS,stubPixW,stubLen);
      cx.strokeRect(jb.x-halfStubW,jb.y+halfS,stubPixW,stubLen);
    }else if(p.dir==='left'){
      cx.fillRect(jb.x-halfS-stubLen,jb.y-halfStubW,stubLen,stubPixW);
      cx.strokeRect(jb.x-halfS-stubLen,jb.y-halfStubW,stubLen,stubPixW);
    }else if(p.dir==='right'){
      cx.fillRect(jb.x+halfS,jb.y-halfStubW,stubLen,stubPixW);
      cx.strokeRect(jb.x+halfS,jb.y-halfStubW,stubLen,stubPixW);
    }
    if(!isOcc){cx.setLineDash([]);}
    // Knockout slot indicator at JBox wall
    var koLen=Math.max(1.5,2.5/zm);
    cx.fillStyle=isOcc?'rgba(198,40,40,0.25)':'rgba(46,125,50,0.15)';
    cx.strokeStyle=isOcc?'#C62828':'#2E7D32';cx.lineWidth=Math.max(0.5,0.7/zm);
    if(p.dir==='top'||p.dir==='bottom'){
      var koY2=p.dir==='top'?jb.y-halfS:jb.y+halfS-koLen;
      cx.fillRect(jb.x-halfStubW*0.85,koY2,stubPixW*0.85,koLen);
    }else{
      var koX2=p.dir==='left'?jb.x-halfS:jb.x+halfS-koLen;
      cx.fillRect(koX2,jb.y-halfStubW*0.85,koLen,stubPixW*0.85);
    }
  });
}

// ── CENTER PATTERN: Diagonal cross ──
cx.strokeStyle='rgba(69,90,100,0.25)';cx.lineWidth=Math.max(0.5,0.5/zm);
cx.beginPath();cx.moveTo(jb.x-halfS*0.5,jb.y-halfS*0.5);cx.lineTo(jb.x+halfS*0.5,jb.y+halfS*0.5);cx.stroke();
cx.beginPath();cx.moveTo(jb.x+halfS*0.5,jb.y-halfS*0.5);cx.lineTo(jb.x-halfS*0.5,jb.y+halfS*0.5);cx.stroke();

// ── BOLT HOLES at 4 corners ──
cx.fillStyle='rgba(55,71,79,0.5)';
var bOff=halfS*0.78;var bR=Math.max(1,1.5/zm);
[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(d){
  cx.beginPath();cx.arc(jb.x+d[0]*bOff,jb.y+d[1]*bOff,bR,0,Math.PI*2);cx.fill();
});

// ── PORT INDICATORS: Green=free, Red=occupied dots at stub ends ──
if(hasArrayPorts){
  ports.forEach(function(p){
    var px4,py4;
    if(p.dir==='top'){px4=jb.x;py4=jb.y-halfS-stubLen;}
    else if(p.dir==='bottom'){px4=jb.x;py4=jb.y+halfS+stubLen;}
    else if(p.dir==='left'){px4=jb.x-halfS-stubLen;py4=jb.y;}
    else{px4=jb.x+halfS+stubLen;py4=jb.y;}
    var pr=Math.max(2.2,3/zm);
    cx.fillStyle=p.occupied?'#C62828':'#2E7D32';
    cx.beginPath();cx.arc(px4,py4,pr,0,Math.PI*2);cx.fill();
    cx.strokeStyle='#fff';cx.lineWidth=0.6/zm;cx.stroke();
  });
}

// ── JUNCTION TYPE SYMBOL in center ──
var jtSym=(jb.juncType||'').indexOf('Cross')>=0?'\u254B':(jb.juncType||'').indexOf('Tee')>=0?'\u2524':(jb.juncType||'').indexOf('Through')>=0?'\u2550':'\u25A3';
cx.fillStyle=svcCol;cx.font='bold '+Math.max(6,8/zm)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='middle';
cx.fillText(jtSym,jb.x,jb.y);

// ── LABELS — Tag + Size above, Type + Elevation below ──
// V9.24: Label shows JBox width × depth (e.g., "JB-01 150×40")
var lblFs=Math.max(5.5,7.5/zm);
cx.font='bold '+lblFs+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='bottom';
cx.fillStyle=svcCol;
cx.fillText(jb.tag+' '+jbWidthMM+'\u00D7'+jbDepthMM,jb.x,jb.y-halfS-stubLen-3/zm);
var subFs=Math.max(4.5,6/zm);
cx.font=subFs+'px JetBrains Mono';cx.textBaseline='top';
cx.fillText((jb.juncType||'JBox')+' ['+jbSvc.abbr+'] EL:'+(jb.elev||'-')+'mm',jb.x,jb.y+halfS+stubLen+2/zm);

// ── ELEVATION CHANGE INDICATOR ──
if(jb._hasElevChange&&jb._elevDiff>0){
  var ecSz=jSide*0.35;var isUp=jb._elevTo>jb._elevFrom;
  cx.fillStyle=isUp?'#1565C0':'#C62828';cx.strokeStyle=cx.fillStyle;cx.lineWidth=1.5/zm;
  var arX=jb.x+halfS+stubLen+ecSz*0.6;
  cx.beginPath();
  if(isUp){cx.moveTo(arX,jb.y+ecSz*0.4);cx.lineTo(arX,jb.y-ecSz*0.4);cx.stroke();
    cx.beginPath();cx.moveTo(arX,jb.y-ecSz*0.5);cx.lineTo(arX-ecSz*0.2,jb.y-ecSz*0.15);cx.lineTo(arX+ecSz*0.2,jb.y-ecSz*0.15);cx.closePath();cx.fill();
  }else{cx.moveTo(arX,jb.y-ecSz*0.4);cx.lineTo(arX,jb.y+ecSz*0.4);cx.stroke();
    cx.beginPath();cx.moveTo(arX,jb.y+ecSz*0.5);cx.lineTo(arX-ecSz*0.2,jb.y+ecSz*0.15);cx.lineTo(arX+ecSz*0.2,jb.y+ecSz*0.15);cx.closePath();cx.fill();
  }
  cx.font='bold '+(Math.max(3.5,4.5/zm))+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='middle';
  cx.fillText((isUp?'\u2191':'\u2193')+jb._elevDiff+'mm',arX,jb.y+(isUp?ecSz*0.7:-ecSz*0.7));
}

// ── SELECTION HIGHLIGHT ──
if(window._selJbox===jb){
  cx.strokeStyle='#E91E63';cx.lineWidth=3/zm;cx.setLineDash([4/zm,2/zm]);
  cx.strokeRect(jb.x-halfS-stubLen-2/zm,jb.y-halfS-stubLen-2/zm,jSide+2*stubLen+4/zm,jSide+2*stubLen+4/zm);
  cx.setLineDash([]);
}
});
// Raceway/Cable Tray preview line while drawing
if(rwDrawMode&&rwDrawStart){
cx.strokeStyle=rwDrawMode==='raceway'?'rgba(69,90,100,0.6)':'rgba(255,111,0,0.6)';
cx.lineWidth=2/zm;cx.setLineDash([6/zm,3/zm]);
if(lastMouseP){
var _rwPrev=applyOrtho(rwDrawStart.x,rwDrawStart.y,lastMouseP.x,lastMouseP.y);
cx.beginPath();cx.moveTo(rwDrawStart.x,rwDrawStart.y);cx.lineTo(_rwPrev.x,_rwPrev.y);cx.stroke();
// Preview length
var pDx=_rwPrev.x-rwDrawStart.x,pDy=_rwPrev.y-rwDrawStart.y;
var pLen=Math.sqrt(pDx*pDx+pDy*pDy)/ppm*1000;
if(pLen>10){cx.font='bold '+fsPx(7)+'px JetBrains Mono';cx.fillStyle=rwDrawMode==='raceway'?'#455A64':'#FF6F00';cx.textAlign='center';
cx.fillText(Math.round(pLen)+'mm',(rwDrawStart.x+_rwPrev.x)/2,(rwDrawStart.y+_rwPrev.y)/2-8/zm);}
// Ortho indicator dot at snapped endpoint
cx.fillStyle='#00C853';cx.beginPath();cx.arc(_rwPrev.x,_rwPrev.y,3/zm,0,Math.PI*2);cx.fill();
}
cx.setLineDash([]);
}
// Ceiling Trunking preview line while drawing
if(trunkDrawMode&&trunkDrawStart){
var _tkSvc=TRUNK_SERVICES[trunkDrawService]||TRUNK_SERVICES.DATA;
cx.strokeStyle=_tkSvc.col;cx.globalAlpha=0.6;cx.lineWidth=2.5/zm;cx.setLineDash([6/zm,3/zm]);
if(lastMouseP){
var _tkPrev=applyOrtho(trunkDrawStart.x,trunkDrawStart.y,lastMouseP.x,lastMouseP.y);
cx.beginPath();cx.moveTo(trunkDrawStart.x,trunkDrawStart.y);cx.lineTo(_tkPrev.x,_tkPrev.y);cx.stroke();
var tkDx=_tkPrev.x-trunkDrawStart.x,tkDy=_tkPrev.y-trunkDrawStart.y;
var tkLen=Math.sqrt(tkDx*tkDx+tkDy*tkDy)/ppm*1000;
if(tkLen>10){cx.font='bold '+fsPx(7)+'px JetBrains Mono';cx.fillStyle=_tkSvc.col;cx.textAlign='center';
cx.fillText(Math.round(tkLen)+'mm',(trunkDrawStart.x+_tkPrev.x)/2,(trunkDrawStart.y+_tkPrev.y)/2-8/zm);}
cx.fillStyle='#00E5FF';cx.beginPath();cx.arc(_tkPrev.x,_tkPrev.y,3/zm,0,Math.PI*2);cx.fill();
}
cx.globalAlpha=1;cx.setLineDash([]);
}
// Preview line for elec_raceway tool (separate from rwDrawMode)
if(tool.t==='elec_raceway'&&tool._rw_start&&lastMouseP){
var _elRwPrev=applyOrtho(tool._rw_start.x,tool._rw_start.y,lastMouseP.x,lastMouseP.y);
cx.strokeStyle=tool.isCtray?'rgba(255,111,0,0.6)':'rgba(69,90,100,0.6)';
cx.lineWidth=2/zm;cx.setLineDash([6/zm,3/zm]);
cx.beginPath();cx.moveTo(tool._rw_start.x,tool._rw_start.y);cx.lineTo(_elRwPrev.x,_elRwPrev.y);cx.stroke();
var _elRwDx=_elRwPrev.x-tool._rw_start.x,_elRwDy=_elRwPrev.y-tool._rw_start.y;
var _elRwLen=Math.sqrt(_elRwDx*_elRwDx+_elRwDy*_elRwDy)/ppm*1000;
if(_elRwLen>10){cx.font='bold '+fsPx(7)+'px JetBrains Mono';cx.fillStyle=tool.isCtray?'#FF6F00':'#455A64';cx.textAlign='center';
cx.fillText(Math.round(_elRwLen)+'mm',(tool._rw_start.x+_elRwPrev.x)/2,(tool._rw_start.y+_elRwPrev.y)/2-8/zm);}
cx.fillStyle='#00C853';cx.beginPath();cx.arc(_elRwPrev.x,_elRwPrev.y,3/zm,0,Math.PI*2);cx.fill();
cx.setLineDash([]);
}
// ═══ MULTI-SELECT SOCKET HIGHLIGHT RINGS ═══
if(multiSel.elSockets&&multiSel.elSockets.length>0){
cx.save();cx.strokeStyle='#4CAF50';cx.lineWidth=2.5/zm;cx.setLineDash([4/zm,2/zm]);
multiSel.elSockets.forEach(function(sk){
var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType];
var r=info?Math.max((info.plan?.w||16)/zm,(info.plan?.h||16)/zm)*0.6:22;
cx.beginPath();cx.arc(sk.x,sk.y,r+3/zm,0,Math.PI*2);cx.stroke();
});
cx.setLineDash([]);cx.restore();
}
// Draw DBs — CAD Quality: thin dark lines, no text (use annotations)
EL_DBS.forEach(function(db){
if(_hiddenSets.dbs.has(db.id))return;
var dbInfo=DB_DB[db.dbType];
var lgd=dbInfo?.legrand;
var dbW=lgd?(lgd.w/10):36;var dbH=lgd?(lgd.h/10):44;
var minSz=30;dbW=Math.max(dbW,minSz);dbH=Math.max(dbH,minSz);
var hw=dbW/(2*zm);var hh=dbH/(2*zm);
cx.save();cx.translate(db.x,db.y);
// ── Enclosure outline (dark, thin) ──
cx.fillStyle='rgba(255,255,255,0.97)';cx.strokeStyle='#1A1A1A';cx.lineWidth=1.8/zm;
var cr=2/zm;
cx.beginPath();cx.moveTo(-hw+cr,-hh);cx.lineTo(hw-cr,-hh);cx.arcTo(hw,-hh,hw,-hh+cr,cr);
cx.lineTo(hw,hh-cr);cx.arcTo(hw,hh,hw-cr,hh,cr);cx.lineTo(-hw+cr,hh);cx.arcTo(-hw,hh,-hw,hh-cr,cr);
cx.lineTo(-hw,-hh+cr);cx.arcTo(-hw,-hh,-hw+cr,-hh,cr);cx.closePath();cx.fill();cx.stroke();
// ── Inner door frame ──
var frm=2.5/zm;
cx.strokeStyle='#333';cx.lineWidth=0.6/zm;
cx.strokeRect(-hw+frm,-hh+frm,hw*2-frm*2,hh*2-frm*2);
// ── Incomer block divider at top ──
var incH=hh*0.22;
cx.strokeStyle='#333';cx.lineWidth=0.6/zm;
cx.beginPath();cx.moveTo(-hw+frm,-hh+frm+incH);cx.lineTo(hw-frm,-hh+frm+incH);cx.stroke();
// ── Incomer MCCB symbol (small rectangle inside) ──
var mcbW=(hw*2-frm*4)*0.35;var mcbHt=incH*0.6;
cx.strokeStyle='#1A1A1A';cx.lineWidth=0.8/zm;
cx.strokeRect(-mcbW/2,-hh+frm+(incH-mcbHt)/2,mcbW,mcbHt);
// Cross inside MCCB
cx.beginPath();cx.moveTo(-mcbW/2,-hh+frm+(incH-mcbHt)/2);cx.lineTo(mcbW/2,-hh+frm+(incH+mcbHt)/2);cx.stroke();
cx.beginPath();cx.moveTo(mcbW/2,-hh+frm+(incH-mcbHt)/2);cx.lineTo(-mcbW/2,-hh+frm+(incH+mcbHt)/2);cx.stroke();
// ── Busbars (thin horizontal lines: R/Y/B or L/N) ──
var busY=-hh+frm+incH+2/zm;
if(dbInfo&&(dbInfo.type==='TPN'||dbInfo.type==='ETPN')){
  cx.lineWidth=1/zm;
  cx.strokeStyle='#C62828';cx.beginPath();cx.moveTo(-hw+frm*2,busY);cx.lineTo(hw-frm*2,busY);cx.stroke();
  cx.strokeStyle='#F9A825';cx.beginPath();cx.moveTo(-hw+frm*2,busY+2/zm);cx.lineTo(hw-frm*2,busY+2/zm);cx.stroke();
  cx.strokeStyle='#1565C0';cx.beginPath();cx.moveTo(-hw+frm*2,busY+4/zm);cx.lineTo(hw-frm*2,busY+4/zm);cx.stroke();
}else{
  cx.lineWidth=1/zm;
  cx.strokeStyle='#C62828';cx.beginPath();cx.moveTo(-hw+frm*2,busY);cx.lineTo(hw-frm*2,busY);cx.stroke();
  cx.strokeStyle='#1565C0';cx.beginPath();cx.moveTo(-hw+frm*2,busY+2.5/zm);cx.lineTo(hw-frm*2,busY+2.5/zm);cx.stroke();
}
// ── MCB outgoing rows (thin rectangles) ──
var ways=dbInfo?.ways||4;
var rowTop=-hh+frm+incH+8/zm;
var rowH=(hh*2-frm*2-incH-10/zm);
var mcbRows=Math.min(ways,16);
var mcbRH=Math.min(rowH/mcbRows,3/zm);
cx.strokeStyle='#444';cx.lineWidth=0.4/zm;
for(var mi=0;mi<mcbRows;mi++){
  var my=rowTop+mi*(mcbRH+0.4/zm);
  cx.strokeRect(-hw+frm*2,my,hw*2-frm*4,mcbRH);
  // MCB trip symbol (small line inside each)
  cx.beginPath();cx.moveTo(-hw+frm*2+1/zm,my+mcbRH/2);cx.lineTo(-hw+frm*2+(hw*2-frm*4)*0.3,my+mcbRH/2);cx.stroke();
}
// Legrand series label
if(lgd&&lgd.series){cx.font=(2.5/zm)+'px JetBrains Mono';cx.fillStyle='#888';cx.textAlign='center';cx.textBaseline='bottom';cx.fillText(lgd.series,0,hh-frm);}
// ── Selection highlight ──
if(window._selDB===db){cx.strokeStyle='#E91E63';cx.lineWidth=2.5/zm;cx.setLineDash([4/zm,2/zm]);
cx.strokeRect(-hw-3/zm,-hh-3/zm,hw*2+6/zm,hh*2+6/zm);cx.setLineDash([]);}
// ── NO TEXT ON PANEL — use annotations for labels ──
cx.restore();
});
// ═══ CIRCUIT INTER-SOCKET DISTANCES + TICK MARKS (no line to DB) ═══
if(getMepShow('circuit')){
EL_CIRCUITS.forEach(function(ckt){
if(!ckt||!ckt.sockets||ckt.sockets.length<2)return;
// Gather socket positions
var skPts=[];
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid||s.id+'_'+ckt.sys==sid;});
if(sk)skPts.push(sk);
});
if(skPts.length<2)return;
skPts.sort(function(a,b){return a.x-b.x||(a.y-b.y);});
var phCol=ckt.phase==='R'?'#C62828':ckt.phase==='Y'?'#F9A825':'#1565C0';
// ── TICK MARKS on arc between first two sockets ──
var s0=skPts[0],s1=skPts[1];
var seg1Mx=(s0.x+s1.x)/2,seg1My=(s0.y+s1.y)/2;
var seg1A=Math.atan2(s1.y-s0.y,s1.x-s0.x);
var perp=seg1A+Math.PI/2;var tickL=6/zm;
var numTicks=Math.min(ckt.phaseNo||ckt.cktNo||1,4);
for(var ti=0;ti<numTicks;ti++){
  var tx=seg1Mx+(ti-numTicks/2+0.5)*3.5/zm*Math.cos(seg1A);
  var ty=seg1My+(ti-numTicks/2+0.5)*3.5/zm*Math.sin(seg1A);
  cx.strokeStyle=phCol;cx.lineWidth=1.5/zm;
  cx.beginPath();cx.moveTo(tx-tickL*Math.cos(perp),ty-tickL*Math.sin(perp));
  cx.lineTo(tx+tickL*Math.cos(perp),ty+tickL*Math.sin(perp));cx.stroke();
}
cx.globalAlpha=1.0;
});
}
// Draw sockets — cleaner symbols with category-based rendering
EL_SOCKETS.forEach(function(sk){
if(_hiddenSets.sockets.has(sk.id)||_hiddenSets.lvDevices.has(sk.id))return;
var info=SOCKET_DB[sk.skType];
if(!info)return;
var sysKey=info.sys==='MULTI'?'UPS':info.sys;
var sysInfo=ELEC_SYS[sysKey];
var col=sysInfo?.col||'#333';
var catCols={Office:'#4CAF50',General:'#2196F3',Kitchen:'#BF360C',Vending:'#E65100',Utility:'#1B5E20',Outdoor:'#01579B',Industrial:'#9C27B0',Sensor:'#00796B'};
var catCol=catCols[info.cat]||col;
cx.save();cx.translate(sk.x,sk.y);
if(sk._angle)cx.rotate(sk._angle);
var pw=(info.plan?.w||16)/zm;var ph=(info.plan?.h||16)/zm;var hw=pw/2;var hh=ph/2;
// Socket body — rounded rectangle with plate color
var isIEC=!!info.iecColor;
var isOutdoor=info.cat==='Outdoor';
var isSensor=!!info._isSensor;
if(isSensor){
// ═══ SENSOR RENDERING — Professional architectural sensor symbols ═══
var st=info._sensorType||'pir_wall';
var sc='#111'; // Dark CAD color
var R=Math.max(pw,ph)*0.5; // base radius
// ── CEILING SENSORS (circular dome) ──
if(st.indexOf('ceil')>=0||st.indexOf('occ_ceil')>=0||st.indexOf('pres_ceil')>=0||st.indexOf('dl_ceil')>=0||st.indexOf('mw_ceil')>=0||st.indexOf('dt_ceil')>=0||st.indexOf('knx_ceil')>=0){
  // Outer dome body
  cx.beginPath();cx.arc(0,0,R,0,Math.PI*2);
  var domGr=cx.createRadialGradient(0,-R*0.3,R*0.1,0,0,R);
  domGr.addColorStop(0,'rgba(255,255,255,0.95)');domGr.addColorStop(0.6,'rgba(240,240,240,0.9)');domGr.addColorStop(1,'rgba(17,17,17,0.2)');
  cx.fillStyle=domGr;cx.fill();
  cx.strokeStyle=sc;cx.lineWidth=1.8/zm;cx.stroke();
  // Fresnel lens rings (concentric)
  for(var fi=1;fi<=3;fi++){
    cx.beginPath();cx.arc(0,0,R*fi*0.22,0,Math.PI*2);
    cx.strokeStyle='rgba(17,17,17,'+(0.15+fi*0.08)+')';cx.lineWidth=lwMed();cx.stroke();
  }
  // Central eye/sensor dot
  cx.beginPath();cx.arc(0,0,R*0.15,0,Math.PI*2);
  cx.fillStyle=sc;cx.fill();
  // Detection arc indicators (360° pie lines)
  cx.strokeStyle='rgba(17,17,17,0.25)';cx.lineWidth=lwMed();
  for(var ai=0;ai<8;ai++){
    var aa=ai*Math.PI/4;
    cx.beginPath();cx.moveTo(Math.cos(aa)*R*0.35,Math.sin(aa)*R*0.35);
    cx.lineTo(Math.cos(aa)*R*0.85,Math.sin(aa)*R*0.85);cx.stroke();
  }
  // DualTech indicator: MW wave arcs
  if(st.indexOf('dt_')>=0){
    cx.strokeStyle='rgba(255,152,0,0.5)';cx.lineWidth=0.7/zm;
    for(var wi=1;wi<=2;wi++){cx.beginPath();cx.arc(0,0,R*(0.55+wi*0.15),Math.PI*0.15,Math.PI*0.85);cx.stroke();}
  }
  // Highbay indicator: bold border + H label
  if(st.indexOf('_hb')>=0){
    cx.strokeStyle='#E65100';cx.lineWidth=2.2/zm;cx.beginPath();cx.arc(0,0,R*1.05,0,Math.PI*2);cx.stroke();
    cx.fillStyle='#E65100';cx.font='bold '+fsPx(5)+'px Outfit';cx.textAlign='center';cx.textBaseline='middle';

  }
  // Corridor indicator: elongated detection pattern dashes
  if(st.indexOf('_corr')>=0){
    cx.strokeStyle='rgba(17,17,17,0.4)';cx.lineWidth=lwMed();cx.setLineDash([2/zm,2/zm]);
    cx.beginPath();cx.moveTo(0,-R*1.4);cx.lineTo(0,R*1.4);cx.stroke();
    cx.setLineDash([]);
  }
  // Ultrasonic indicator: wave symbol
  if(st.indexOf('_us')>=0){
    cx.strokeStyle='#1565C0';cx.lineWidth=lwMed();
    for(var uwi=1;uwi<=3;uwi++){cx.beginPath();cx.arc(0,0,R*(0.4+uwi*0.12),-Math.PI*0.25,Math.PI*0.25);cx.stroke();}
  }
  // DALI indicator
  if(st.indexOf('dali')>=0||st.indexOf('knx')>=0){
    cx.fillStyle='#6A1B9A';cx.font='bold '+Math.max(3,(ductSubLabelSize-1)/zm)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='bottom';

  }
  // Daylight sun icon
  if(st.indexOf('dl_')>=0){
    var sx2=R*0.45,sy2=-R*0.45,sr2=R*0.18;
    cx.beginPath();cx.arc(sx2,sy2,sr2,0,Math.PI*2);cx.fillStyle='#FFA000';cx.fill();
    cx.strokeStyle='#FF8F00';cx.lineWidth=lwMed();
    for(var rai=0;rai<6;rai++){var raa=rai*Math.PI/3;
      cx.beginPath();cx.moveTo(sx2+Math.cos(raa)*sr2*1.3,sy2+Math.sin(raa)*sr2*1.3);
      cx.lineTo(sx2+Math.cos(raa)*sr2*2,sy2+Math.sin(raa)*sr2*2);cx.stroke();
    }
  }
}
// ── WALL SENSORS (rectangular body with lens window) ──
else if(st.indexOf('wall')>=0||st.indexOf('vac_wall')>=0||st.indexOf('bms_wall')>=0){
  // Body housing
  var bw=pw*0.9,bh=ph*0.85;
  var bodyGr=cx.createLinearGradient(-bw/2,-bh/2,-bw/2,bh/2);
  bodyGr.addColorStop(0,'rgba(255,255,255,0.95)');bodyGr.addColorStop(1,'rgba(200,220,218,0.85)');
  cx.fillStyle=bodyGr;
  // Rounded rect body
  var bcr=2/zm;
  cx.beginPath();cx.moveTo(-bw/2+bcr,-bh/2);cx.lineTo(bw/2-bcr,-bh/2);
  cx.arcTo(bw/2,-bh/2,bw/2,-bh/2+bcr,bcr);cx.lineTo(bw/2,bh/2-bcr);
  cx.arcTo(bw/2,bh/2,bw/2-bcr,bh/2,bcr);cx.lineTo(-bw/2+bcr,bh/2);
  cx.arcTo(-bw/2,bh/2,-bw/2,bh/2-bcr,bcr);cx.lineTo(-bw/2,-bh/2+bcr);
  cx.arcTo(-bw/2,-bh/2,-bw/2+bcr,-bh/2,bcr);cx.closePath();
  cx.fill();cx.strokeStyle=sc;cx.lineWidth=1.5/zm;cx.stroke();
  // Fresnel lens window (curved top section)
  var lh=bh*0.55; // lens height
  cx.beginPath();cx.moveTo(-bw/2+bcr,-bh/2);cx.lineTo(bw/2-bcr,-bh/2);
  cx.lineTo(bw/2-bcr,-bh/2+lh);
  // Curved bottom of lens
  cx.quadraticCurveTo(0,-bh/2+lh*1.2,-bw/2+bcr,-bh/2+lh);
  cx.closePath();
  cx.fillStyle='rgba(17,17,17,0.12)';cx.fill();
  cx.strokeStyle='rgba(17,17,17,0.3)';cx.lineWidth=lwMed();cx.stroke();
  // Lens lines (horizontal facets)
  for(var li=1;li<=3;li++){
    var ly=-bh/2+lh*(li/4);
    cx.beginPath();cx.moveTo(-bw*0.35,ly);cx.lineTo(bw*0.35,ly);
    cx.strokeStyle='rgba(17,17,17,0.2)';cx.lineWidth=lwThin();cx.stroke();
  }
  // Sensor dot (eye)
  cx.beginPath();cx.arc(0,-bh/2+lh*0.35,R*0.12,0,Math.PI*2);
  cx.fillStyle=sc;cx.fill();
  // Detection angle arc (bottom area)
  if(info.angle_deg){
    var halfA=(info.angle_deg/2)*Math.PI/180;
    cx.beginPath();cx.moveTo(0,bh/4);
    cx.arc(0,bh/4,bw*0.3,-Math.PI/2-halfA/2,-Math.PI/2+halfA/2);
    cx.closePath();cx.fillStyle='rgba(17,17,17,0.08)';cx.fill();
  }
  // Pet-immune icon
  if(st.indexOf('petimmune')>=0||st.indexOf('security')>=0){
    cx.fillStyle='#D50000';cx.font='bold '+Math.max(3,(ductSubLabelSize-1)/zm)+'px Outfit';

  }
  // Outdoor indicator (double border)
  if(st.indexOf('outdoor')>=0){
    cx.strokeStyle='rgba(17,17,17,0.4)';cx.lineWidth=1/zm;
    cx.strokeRect(-bw/2-1.5/zm,-bh/2-1.5/zm,bw+3/zm,bh+3/zm);
  }
  // DualTech MW indicator waves (right side)
  if(st.indexOf('dt_')>=0){
    cx.strokeStyle='rgba(255,152,0,0.5)';cx.lineWidth=0.7/zm;
    for(var mwi=1;mwi<=2;mwi++){cx.beginPath();cx.arc(bw/2+1/zm,0,bw*(0.15+mwi*0.1),-Math.PI*0.3,Math.PI*0.3);cx.stroke();}
  }
  // Microwave indicator
  if(st.indexOf('mw_')>=0){
    cx.strokeStyle='rgba(33,150,243,0.5)';cx.lineWidth=0.7/zm;
    for(var mwi2=1;mwi2<=3;mwi2++){cx.beginPath();cx.arc(0,-bh/2-1/zm,bw*(0.15+mwi2*0.08),-Math.PI*0.15,Math.PI*0.15);cx.stroke();}
  }
  // BMS indicator
  if(st.indexOf('bms')>=0){
    cx.fillStyle='#2E7D32';cx.font='bold '+fsPx(3)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='bottom';

  }
  // Vacancy "V" indicator
  if(st.indexOf('vac')>=0){
    cx.fillStyle='#E65100';cx.font='bold '+Math.max(3,ductSubLabelSize/zm)+'px Outfit';cx.textAlign='center';cx.textBaseline='middle';

  }
}
// ── BEAM SENSORS (TX→RX pair) ──
else if(st==='beam'){
  var bw2=pw*0.4,bh2=ph*0.7;
  // TX unit (left)
  cx.fillStyle='rgba(17,17,17,0.15)';cx.strokeStyle=sc;cx.lineWidth=1.2/zm;
  cx.fillRect(-hw,-bh2/2,bw2,bh2);cx.strokeRect(-hw,-bh2/2,bw2,bh2);
  cx.fillStyle=sc;cx.font='bold '+fsPx(3)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='middle';

  // RX unit (right)
  cx.fillStyle='rgba(17,17,17,0.15)';
  cx.fillRect(hw-bw2,-bh2/2,bw2,bh2);cx.strokeRect(hw-bw2,-bh2/2,bw2,bh2);

  // IR beam arrows
  cx.strokeStyle='#D50000';cx.lineWidth=1/zm;cx.setLineDash([2/zm,2/zm]);
  var beamY=[-bh2*0.25,bh2*0.25];
  if(info.specs?.beams==='4 anti-crawl+jump'||info.specs?.beams==='4 (anti-crawl+jump)')beamY=[-bh2*0.35,-bh2*0.12,bh2*0.12,bh2*0.35];
  beamY.forEach(function(by){
    cx.beginPath();cx.moveTo(-hw+bw2+1/zm,by);cx.lineTo(hw-bw2-1/zm,by);cx.stroke();
    // Arrow head
    cx.beginPath();cx.moveTo(hw-bw2-2/zm,by-1.5/zm);cx.lineTo(hw-bw2-1/zm,by);cx.lineTo(hw-bw2-2/zm,by+1.5/zm);cx.stroke();
  });
  cx.setLineDash([]);
}
// ── SECURITY CURTAIN (narrow detector) ──
else if(st==='pir_sec_curtain'){
  var cw=pw*0.6,ch2=ph*0.85;
  cx.fillStyle='rgba(211,47,47,0.1)';cx.strokeStyle='#D50000';cx.lineWidth=1.2/zm;
  cx.fillRect(-cw/2,-ch2/2,cw,ch2);cx.strokeRect(-cw/2,-ch2/2,cw,ch2);
  // Vertical lens slot lines
  cx.strokeStyle='rgba(211,47,47,0.3)';cx.lineWidth=lwThin();
  for(var ci=1;ci<=4;ci++){
    var cy3=-ch2/2+ch2*ci/5;
    cx.beginPath();cx.moveTo(-cw*0.3,cy3);cx.lineTo(cw*0.3,cy3);cx.stroke();
  }
  cx.fillStyle='#D50000';cx.beginPath();cx.arc(0,-ch2*0.15,R*0.1,0,Math.PI*2);cx.fill();
  // Curtain detection pattern (dashed vertical line below)
  cx.strokeStyle='rgba(211,47,47,0.25)';cx.lineWidth=lwMed();cx.setLineDash([1.5/zm,1.5/zm]);
  cx.beginPath();cx.moveTo(0,ch2/2+1/zm);cx.lineTo(0,ch2/2+R*2);cx.stroke();
  cx.setLineDash([]);
}
// Coverage radius circle (faint dotted)
if(info.coverage_m&&info.coverage_m>0){
  var covPx=info.coverage_m*2/zm; // approximate scaled coverage circle
  cx.beginPath();cx.arc(0,0,Math.min(covPx,R*3.5),0,Math.PI*2);
  cx.strokeStyle='rgba(17,17,17,0.12)';cx.lineWidth=lwThin();cx.setLineDash([2/zm,2/zm]);cx.stroke();
  cx.setLineDash([]);
}
}else if(isIEC){
// ═══ CAD IEC circular socket — thin dark lines ═══
var ir=pw*0.45;
cx.beginPath();cx.arc(0,0,ir,0,Math.PI*2);
cx.strokeStyle='#111';cx.lineWidth=1.8/zm;cx.stroke();
// Inner pin circle
cx.beginPath();cx.arc(0,0,ir*0.45,0,Math.PI*2);
cx.strokeStyle='#111';cx.lineWidth=1.2/zm;cx.stroke();
// Earth key notch (6 o'clock position)
cx.beginPath();cx.moveTo(0,ir*0.5);cx.lineTo(0,ir*0.9);cx.strokeStyle='#111';cx.lineWidth=1/zm;cx.stroke();
}else if(isOutdoor){
// ═══ CAD Outdoor IP-rated: thin dark double-border, no text ═══
cx.strokeStyle='#111';cx.lineWidth=1.5/zm;
cx.strokeRect(-hw,-hh,pw,ph);
// Double border (IP rated indicator)
cx.strokeStyle='#333';cx.lineWidth=0.8/zm;
cx.strokeRect(-hw-2/zm,-hh-2/zm,pw+4/zm,ph+4/zm);
// Diagonal weather seal mark (CAD convention)
cx.strokeStyle='#333';cx.lineWidth=0.4/zm;
cx.beginPath();cx.moveTo(-hw,-hh);cx.lineTo(-hw+4/zm,-hh+4/zm);cx.stroke();
cx.beginPath();cx.moveTo(hw,hh);cx.lineTo(hw-4/zm,hh-4/zm);cx.stroke();
}else{
// ═══ CAD QUALITY MODULAR PLATE RENDERING — IEC/IS Standard ═══
var cadCol='#111'; // Very dark, thin — CAD standard
cx.strokeStyle=cadCol;cx.lineWidth=1.5/zm;
// Plate outline (clean rectangle with chamfered corners)
var cr=1.5/zm;
cx.beginPath();cx.moveTo(-hw+cr,-hh);cx.lineTo(hw-cr,-hh);cx.arcTo(hw,-hh,hw,-hh+cr,cr);
cx.lineTo(hw,hh-cr);cx.arcTo(hw,hh,hw-cr,hh,cr);cx.lineTo(-hw+cr,hh);cx.arcTo(-hw,hh,-hw,hh-cr,cr);
cx.lineTo(-hw,-hh+cr);cx.arcTo(-hw,-hh,-hw+cr,-hh,cr);cx.closePath();
cx.fillStyle='rgba(255,255,255,0.95)';cx.fill();cx.stroke();
// Inner plate frame (thin inner border)
cx.strokeStyle='rgba(17,17,17,0.3)';cx.lineWidth=0.5/zm;
cx.strokeRect(-hw+1.8/zm,-hh+1.8/zm,pw-3.6/zm,ph-3.6/zm);
// ═══ CAD Module Rendering ═══
if(info.render&&info.render.cols){
var rcols=info.render.cols;var rn=rcols.length;
var mw=pw/(rn+0.4);var gapX=mw*0.08;
for(var ri=0;ri<rn;ri++){
var mx=-hw+mw*0.2+ri*(mw+gapX);var my=-hh*0.7;var mh=ph*0.7;var rc=rcols[ri];
if(rc.t==='sk'){
// CAD 3-pin socket (IS 1293): circle + 3 line slots
var scx2=mx+mw/2,scy2=0;var sr=Math.min(mw,mh)*0.38;
cx.beginPath();cx.arc(scx2,scy2,sr,0,Math.PI*2);cx.strokeStyle=cadCol;cx.lineWidth=1.5/zm;cx.stroke();
var pinL=sr*0.28;cx.lineWidth=1.2/zm;cx.strokeStyle=cadCol;
cx.beginPath();cx.moveTo(scx2-pinL*0.5,scy2+sr*0.4);cx.lineTo(scx2+pinL*0.5,scy2+sr*0.4);cx.stroke(); // E
cx.beginPath();cx.moveTo(scx2-sr*0.32-pinL*0.4,scy2-sr*0.25);cx.lineTo(scx2-sr*0.32+pinL*0.4,scy2-sr*0.25);cx.stroke(); // L
cx.beginPath();cx.moveTo(scx2+sr*0.32-pinL*0.4,scy2-sr*0.25);cx.lineTo(scx2+sr*0.32+pinL*0.4,scy2-sr*0.25);cx.stroke(); // N


}else if(rc.t==='sw'){
// CAD Switch (IEC 60669): rect outline, rocker divider, ON/OFF marks
var swx=mx+mw*0.12,swy=-mh*0.3,sww=mw*0.76,swh=mh*0.55;
cx.strokeStyle=cadCol;cx.lineWidth=1.2/zm;cx.strokeRect(swx,swy,sww,swh);
cx.beginPath();cx.moveTo(swx,swy+swh/2);cx.lineTo(swx+sww,swy+swh/2);cx.strokeStyle='rgba(17,17,17,0.5)';cx.lineWidth=0.8/zm;cx.stroke();
cx.fillStyle=cadCol;cx.beginPath();cx.arc(swx+sww/2,swy+swh*0.25,1.2/zm,0,Math.PI*2);cx.fill();
cx.beginPath();cx.moveTo(swx+sww*0.35,swy+swh*0.75);cx.lineTo(swx+sww*0.65,swy+swh*0.75);cx.strokeStyle=cadCol;cx.lineWidth=1/zm;cx.stroke();


}else if(rc.t==='fr'){
// CAD Fan Regulator: circle + speed marks + knob
var frx=mx+mw/2,fry=0;var frr=Math.min(mw,mh)*0.32;
cx.beginPath();cx.arc(frx,fry,frr,0,Math.PI*2);cx.strokeStyle=cadCol;cx.lineWidth=1.2/zm;cx.stroke();
for(var sp=0;sp<5;sp++){var sa=-Math.PI*0.8+sp*(Math.PI*1.6/4);
cx.beginPath();cx.moveTo(frx+Math.cos(sa)*frr*0.7,fry+Math.sin(sa)*frr*0.7);cx.lineTo(frx+Math.cos(sa)*frr*0.95,fry+Math.sin(sa)*frr*0.95);cx.strokeStyle=cadCol;cx.lineWidth=0.8/zm;cx.stroke();}
cx.beginPath();cx.moveTo(frx,fry);cx.lineTo(frx+Math.cos(-Math.PI*0.2)*frr*0.75,fry+Math.sin(-Math.PI*0.2)*frr*0.75);cx.strokeStyle=cadCol;cx.lineWidth=1.5/zm;cx.stroke();
cx.fillStyle=cadCol;cx.beginPath();cx.arc(frx,fry,1.5/zm,0,Math.PI*2);cx.fill();

}else if(rc.t==='usbc'||rc.t==='usba'){
// CAD USB Port: rectangle outline + trident symbol
var ux=mx+mw*0.18,uy=-mh*0.18,uw=mw*0.64,uh=mh*0.35;
cx.strokeStyle=cadCol;cx.lineWidth=1.2/zm;cx.strokeRect(ux,uy,uw,uh);
var ucx=ux+uw/2,ucy=uy+uh/2;cx.strokeStyle=cadCol;cx.lineWidth=1/zm;
cx.beginPath();cx.moveTo(ucx,ucy+uh*0.3);cx.lineTo(ucx,ucy-uh*0.3);cx.stroke();
cx.beginPath();cx.moveTo(ucx-uw*0.2,ucy-uh*0.1);cx.lineTo(ucx,ucy-uh*0.3);cx.lineTo(ucx+uw*0.2,ucy-uh*0.1);cx.stroke();

}else if(rc.t==='rj45'){
// CAD RJ45: rectangle + 8 pin contacts
var dx2=mx+mw*0.12,dy2=-mh*0.18,dw2=mw*0.76,dh2=mh*0.35;
cx.strokeStyle=cadCol;cx.lineWidth=1.2/zm;cx.strokeRect(dx2,dy2,dw2,dh2);
var pinGap=dw2/9;cx.lineWidth=0.5/zm;
for(var pi=1;pi<=8;pi++){cx.beginPath();cx.moveTo(dx2+pi*pinGap,dy2+dh2*0.3);cx.lineTo(dx2+pi*pinGap,dy2+dh2*0.8);cx.stroke();}

}else if(rc.t==='bell'){
// CAD Bell Push: circle + bell dome + clapper
var bx=mx+mw/2,by=0;var br2=Math.min(mw,mh)*0.28;
cx.beginPath();cx.arc(bx,by,br2,0,Math.PI*2);cx.strokeStyle=cadCol;cx.lineWidth=1.2/zm;cx.stroke();
cx.beginPath();cx.arc(bx,by-br2*0.2,br2*0.5,Math.PI*0.2,Math.PI*0.8);cx.strokeStyle=cadCol;cx.lineWidth=1/zm;cx.stroke();
cx.beginPath();cx.arc(bx,by+br2*0.3,1/zm,0,Math.PI*2);cx.fillStyle=cadCol;cx.fill();
}
}
}else{
// CAD Legacy Socket — circle + 3 pin line slots
var legR=Math.min(pw,ph)*0.4;
cx.beginPath();cx.arc(0,0,legR,0,Math.PI*2);cx.strokeStyle=cadCol;cx.lineWidth=1.5/zm;cx.stroke();
var pinSz=legR*0.22;cx.lineWidth=1.2/zm;cx.strokeStyle=cadCol;
cx.beginPath();cx.moveTo(-legR*0.3-pinSz,-legR*0.2);cx.lineTo(-legR*0.3+pinSz,-legR*0.2);cx.stroke();
cx.beginPath();cx.moveTo(legR*0.3-pinSz,-legR*0.2);cx.lineTo(legR*0.3+pinSz,-legR*0.2);cx.stroke();
cx.beginPath();cx.moveTo(-pinSz,legR*0.35);cx.lineTo(pinSz,legR*0.35);cx.stroke();
}
// Module count — CAD tick marks
if(info.modules>1){var tickW=Math.min(pw*0.8,info.modules*3/zm);
cx.strokeStyle='rgba(17,17,17,0.5)';cx.lineWidth=0.6/zm;
for(var di=0;di<Math.min(info.modules,8);di++){var dx=-tickW/2+(di*tickW/(Math.min(info.modules,8)-1||1));
cx.beginPath();cx.moveTo(dx,hh-1.5/zm);cx.lineTo(dx,hh+0.5/zm);cx.stroke();}}
// System color line at top
cx.fillStyle=cadCol;cx.fillRect(-hw,-hh,pw,1/zm);
}
// ── TAG ID — small text below socket ──
if(sk.tag){
  if(sk._angle){cx.rotate(-sk._angle);}
  var _tagFs=Math.max(2.5,3.5/zm);
  cx.font='bold '+_tagFs+'px "JetBrains Mono"';
  cx.textAlign='center';cx.textBaseline='top';
  cx.fillStyle='rgba(0,0,0,0.55)';
  cx.fillText(sk.tag,0,Math.max(hw,hh)+1/zm);
  if(sk._angle){cx.rotate(sk._angle);}
}
// ── TINY UNIQUE SOCKET NUMBER — small text below socket ──
if(sk._uNum){
  var _unFs=Math.max(2.5,3.2/zm);
  cx.font='bold '+_unFs+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='top';
  cx.fillStyle='rgba(0,0,0,0.55)';
  cx.fillText(sk._uNum,0,Math.max(hw,hh)+1/zm+(sk.tag?(_tagFs+1/zm):0));
}
// All socket text (tag, watts, circuit, system badge, elevation) disabled
// Special realistic overlays for specific categories
if(info.cat==='Ceiling Fan'){
  // ═══ CAD Ceiling Fan — Clean vector blades ═══
  cx.strokeStyle="#111";cx.lineWidth=Math.max(0.8,1.2/zm);
  var blades=info.bldc?5:info.hvls?6:3;
  var br=Math.max(hw,hh)*0.9;
  // Blade sweep arcs
  for(var bi=0;bi<blades;bi++){
    var ba=bi*(Math.PI*2/blades);
    // Blade centerline
    cx.beginPath();cx.moveTo(Math.cos(ba)*br*0.2,Math.sin(ba)*br*0.2);
    cx.lineTo(Math.cos(ba)*br,Math.sin(ba)*br);cx.stroke();
    // Blade width lines (parallel to centerline)
    var bw=br*0.12;
    var perpA=ba+Math.PI/2;
    cx.beginPath();
    cx.moveTo(Math.cos(ba)*br*0.25+Math.cos(perpA)*bw,Math.sin(ba)*br*0.25+Math.sin(perpA)*bw);
    cx.lineTo(Math.cos(ba)*br*0.9+Math.cos(perpA)*bw*0.7,Math.sin(ba)*br*0.9+Math.sin(perpA)*bw*0.7);
    cx.stroke();
    cx.beginPath();
    cx.moveTo(Math.cos(ba)*br*0.25-Math.cos(perpA)*bw,Math.sin(ba)*br*0.25-Math.sin(perpA)*bw);
    cx.lineTo(Math.cos(ba)*br*0.9-Math.cos(perpA)*bw*0.7,Math.sin(ba)*br*0.9-Math.sin(perpA)*bw*0.7);
    cx.stroke();
  }
  // Center hub circle
  cx.beginPath();cx.arc(0,0,br*0.18,0,Math.PI*2);
  cx.strokeStyle="#111";cx.lineWidth=1.5/zm;cx.stroke();
  cx.beginPath();cx.arc(0,0,br*0.06,0,Math.PI*2);cx.fillStyle="#111";cx.fill();
  // Rotation circle (outer boundary)
  cx.setLineDash([2/zm,3/zm]);cx.strokeStyle='rgba(17,17,17,0.3)';cx.lineWidth=0.8/zm;
  cx.beginPath();cx.arc(0,0,br*1.02,0,Math.PI*2);cx.stroke();cx.setLineDash([]);
  if(info.exhaust){
    // Exhaust arrow indicators
    cx.strokeStyle="#111";cx.lineWidth=1.2/zm;cx.setLineDash([2/zm,1/zm]);
    cx.beginPath();cx.arc(0,0,br*0.7,0,Math.PI*2);cx.stroke();cx.setLineDash([]);
    // Outflow arrows at 4 directions
    for(var ea=0;ea<4;ea++){var eag=ea*Math.PI/2;
      cx.beginPath();cx.moveTo(Math.cos(eag)*br*0.7,Math.sin(eag)*br*0.7);
      cx.lineTo(Math.cos(eag)*br*1.1,Math.sin(eag)*br*1.1);cx.strokeStyle="#111";cx.lineWidth=1/zm;cx.setLineDash([]);cx.stroke();
    }
  }
}
if(info.cat==='Floor Box'){
  // ═══ CAD Floor Box — Dashed outline + center cross ═══
  cx.strokeStyle='#111';cx.lineWidth=1.2/zm;cx.setLineDash([3/zm,2/zm]);
  cx.strokeRect(-hw-2.5/zm,-hh-2.5/zm,pw+5/zm,ph+5/zm);cx.setLineDash([]);
  // Center cross mark (flush mount indicator)
  cx.strokeStyle='#111';cx.lineWidth=0.8/zm;
  cx.beginPath();cx.moveTo(-hw*0.3,0);cx.lineTo(hw*0.3,0);cx.stroke();
  cx.beginPath();cx.moveTo(0,-hh*0.3);cx.lineTo(0,hh*0.3);cx.stroke();
}
if(info.cat==='Pop-Up Box'){
  // ═══ CAD Pop-Up Box — Dashed border + upward arrow ═══
  cx.strokeStyle='#111';cx.lineWidth=1.2/zm;cx.setLineDash([3/zm,2/zm]);
  cx.strokeRect(-hw-2.5/zm,-hh-2.5/zm,pw+5/zm,ph+5/zm);cx.setLineDash([]);
  // CAD up arrow (triangle + stem)
  var arrX=hw+4/zm,arrH=hh*0.6;
  cx.strokeStyle='#111';cx.lineWidth=1/zm;
  cx.beginPath();cx.moveTo(arrX,arrH);cx.lineTo(arrX,-arrH*0.5);cx.stroke(); // stem
  cx.beginPath();cx.moveTo(arrX,-arrH);cx.lineTo(arrX-2.5/zm,-arrH*0.3);cx.moveTo(arrX,-arrH);cx.lineTo(arrX+2.5/zm,-arrH*0.3);cx.stroke(); // arrowhead
}
if(info.cat==='Wall Socket'){
  // ═══ CAD Wall Mount — Thick wall line at top ═══
  cx.strokeStyle='#222';cx.lineWidth=2/zm;
  cx.beginPath();cx.moveTo(-hw-1.5/zm,-hh);cx.lineTo(hw+1.5/zm,-hh);cx.stroke();
}
// Selection highlight
if(sk===window._selElecSocket){
cx.strokeStyle='#FF6F00';cx.lineWidth=2/zm;cx.setLineDash([3/zm,2/zm]);
cx.strokeRect(-hw-3/zm,-hh-3/zm,pw+6/zm,ph+6/zm);
cx.setLineDash([]);
}
cx.restore();
});
// Draw junction boxes & conduit fittings
EL_JBOXES.forEach(function(jb){
var cfInfo=jb.fitType?CONDUIT_FIT_DB[jb.fitType]:null;
cx.save();cx.translate(jb.x,jb.y);
if(jb._angle)cx.rotate(jb._angle);
if(cfInfo){
  var fw=(cfInfo.plan?.w||8)/zm;var fh=(cfInfo.plan?.h||8)/zm;var fhw=fw/2;var fhh=fh/2;
  var fitCol='#795548';
  if(cfInfo.type==='bend'){
    cx.strokeStyle=fitCol;cx.lineWidth=2/zm;
    cx.beginPath();cx.arc(-fhw,-fhh,fw*0.8,0,Math.PI/2);cx.stroke();
    if(cfInfo.inspection){cx.beginPath();cx.arc(0,0,2/zm,0,Math.PI*2);cx.fillStyle='#FFF';cx.fill();cx.strokeStyle=fitCol;cx.lineWidth=1/zm;cx.stroke();}
  }else if(cfInfo.type==='tee'){
    cx.strokeStyle=fitCol;cx.lineWidth=2/zm;
    cx.beginPath();cx.moveTo(-fhw,0);cx.lineTo(fhw,0);cx.stroke();
    cx.beginPath();cx.moveTo(0,0);cx.lineTo(0,fhh);cx.stroke();
    cx.fillStyle=fitCol;cx.beginPath();cx.arc(0,0,2/zm,0,Math.PI*2);cx.fill();
  }else if(cfInfo.type==='junction'||cfInfo.type==='circularbox'){
    if(cfInfo.shape==='round'||cfInfo.type==='circularbox'){
      cx.beginPath();cx.arc(0,0,fhw,0,Math.PI*2);
      cx.fillStyle='rgba(121,85,72,0.08)';cx.fill();
      cx.strokeStyle=fitCol;cx.lineWidth=1.8/zm;cx.stroke();
    }else{
      cx.fillStyle='rgba(121,85,72,0.08)';cx.strokeStyle=fitCol;cx.lineWidth=1.8/zm;
      cx.fillRect(-fhw,-fhh,fw,fh);cx.strokeRect(-fhw,-fhh,fw,fh);
    }
  }else if(cfInfo.type==='fanhook'){
    cx.strokeStyle=fitCol;cx.lineWidth=2/zm;
    cx.beginPath();cx.arc(0,-fhh*0.3,fhw*0.5,0,Math.PI);cx.stroke();
    cx.beginPath();cx.moveTo(0,-fhh*0.3+fhw*0.5);cx.lineTo(0,fhh);cx.stroke();
  }else{
    cx.fillStyle='rgba(121,85,72,0.08)';cx.strokeStyle=fitCol;cx.lineWidth=1.5/zm;
    cx.fillRect(-fhw,-fhh,fw,fh);cx.strokeRect(-fhw,-fhh,fw,fh);
  }
}else{
  cx.strokeStyle='#455A64';cx.lineWidth=1.5/zm;cx.setLineDash([2/zm,2/zm]);
  var r=6/zm;cx.strokeRect(-r,-r,r*2,r*2);cx.setLineDash([]);
}
cx.restore();
});
// Draw floor panels — CAD Quality: thin dark lines, no text
EL_PANELS.forEach(function(fp){
cx.save();cx.translate(fp.x,fp.y);
var r=20/zm;var rh=12/zm;
// Dashed dark rectangle (floor box outline)
cx.strokeStyle='#1A1A1A';cx.lineWidth=1.2/zm;
cx.setLineDash([4/zm,2/zm]);
cx.strokeRect(-r,-rh,r*2,rh*2);
cx.setLineDash([]);
// Inner frame (solid thin)
cx.strokeStyle='#333';cx.lineWidth=0.5/zm;
cx.strokeRect(-r+1.5/zm,-rh+1.5/zm,r*2-3/zm,rh*2-3/zm);
// Center cross mark (floor flush indicator)
cx.strokeStyle='#333';cx.lineWidth=0.6/zm;
cx.beginPath();cx.moveTo(-r*0.25,0);cx.lineTo(r*0.25,0);cx.stroke();
cx.beginPath();cx.moveTo(0,-rh*0.25);cx.lineTo(0,rh*0.25);cx.stroke();
// Corner ticks (mounting points)
var tk=2.5/zm;
cx.strokeStyle='#1A1A1A';cx.lineWidth=0.5/zm;
cx.beginPath();cx.moveTo(-r,-rh+tk);cx.lineTo(-r,-rh);cx.lineTo(-r+tk,-rh);cx.stroke();
cx.beginPath();cx.moveTo(r,-rh+tk);cx.lineTo(r,-rh);cx.lineTo(r-tk,-rh);cx.stroke();
cx.beginPath();cx.moveTo(-r,rh-tk);cx.lineTo(-r,rh);cx.lineTo(-r+tk,rh);cx.stroke();
cx.beginPath();cx.moveTo(r,rh-tk);cx.lineTo(r,rh);cx.lineTo(r-tk,rh);cx.stroke();
cx.restore();
});
// ═══ Draw UPS Equipment — Actual Size per KVA (world coordinates), NO TEXT ═══
IT.forEach(function(it){
if(it.tp!=='UPS_EQUIP')return;
var upsInfo=UPS_EQUIP_DB[it.upsType];
cx.save();cx.translate(it.x,it.y);
if(it._angle)cx.rotate(it._angle);
// ── Actual dimensions from DB (WxDxH mm string) — world coordinates ──
var dimStr=(upsInfo?.dim)||(it.dim)||'300x500x400';
var dimParts=dimStr.split('x').map(Number);
var realW=dimParts[0]||300; // Width mm (plan X)
var realD=dimParts[1]||500; // Depth mm (plan Y)
// mm2px: mm/1000*ppm — real physical size on plan
var uw=realW/1000*ppm;
var uh=realD/1000*ppm;
// Clamp minimum visibility
if(uw<4)uw=4; if(uh<5)uh=5;
var hw2=uw/2,hh2=uh/2;
// Line widths stay thin (use /zm so they don't bloat on zoom)
var lw1=Math.max(0.5,1.8/zm); // outer border
var lw2=Math.max(0.3,0.7/zm); // inner details
var lw3=Math.max(0.3,1/zm);   // medium details
// ── Outer enclosure ──
cx.fillStyle='rgba(255,255,255,0.97)';
cx.strokeStyle='#000';cx.lineWidth=lw1;
cx.fillRect(-hw2,-hh2,uw,uh);cx.strokeRect(-hw2,-hh2,uw,uh);
// ── Inner panel frame ──
var pad=1.5/zm;
cx.strokeStyle='#222';cx.lineWidth=lw2;
cx.strokeRect(-hw2+pad,-hh2+pad,uw-pad*2,uh-pad*2);
// ── Battery compartment divider (horizontal at 55%) ──
var batY=-hh2+uh*0.55;
cx.strokeStyle='#222';cx.lineWidth=lw2;
cx.beginPath();cx.moveTo(-hw2+pad,batY);cx.lineTo(hw2-pad,batY);cx.stroke();
// ── AC Sine wave (inverter — top section) ──
var swX=0, swY=-hh2+uh*0.27;
var swW=uw*0.28, swH=uh*0.07;
cx.strokeStyle='#000';cx.lineWidth=lw3;
cx.beginPath();
cx.moveTo(swX-swW,swY);
cx.bezierCurveTo(swX-swW*0.5,swY-swH*2.5,swX-swW*0.15,swY-swH*2.5,swX,swY);
cx.bezierCurveTo(swX+swW*0.15,swY+swH*2.5,swX+swW*0.5,swY+swH*2.5,swX+swW,swY);
cx.stroke();
// ── Battery symbol (bottom section) ──
var bcW=uw*0.28, bcY2=batY+uh*0.22, bcH=uh*0.06;
cx.strokeStyle='#000';cx.lineWidth=lw3;
// Cell pair 1 (long plate + short plate)
cx.beginPath();cx.moveTo(-bcW*0.5,bcY2-bcH);cx.lineTo(-bcW*0.5,bcY2+bcH);cx.stroke();
cx.lineWidth=lw2;
cx.beginPath();cx.moveTo(-bcW*0.15,bcY2-bcH*0.6);cx.lineTo(-bcW*0.15,bcY2+bcH*0.6);cx.stroke();
// Cell pair 2
cx.lineWidth=lw3;
cx.beginPath();cx.moveTo(bcW*0.15,bcY2-bcH);cx.lineTo(bcW*0.15,bcY2+bcH);cx.stroke();
cx.lineWidth=lw2;
cx.beginPath();cx.moveTo(bcW*0.5,bcY2-bcH*0.6);cx.lineTo(bcW*0.5,bcY2+bcH*0.6);cx.stroke();
// Connecting wires
cx.lineWidth=Math.max(0.2,0.5/zm);
cx.beginPath();cx.moveTo(-bcW*0.5,bcY2);cx.lineTo(-uw*0.4,bcY2);cx.stroke();
cx.beginPath();cx.moveTo(-bcW*0.15,bcY2);cx.lineTo(bcW*0.15,bcY2);cx.stroke();
cx.beginPath();cx.moveTo(bcW*0.5,bcY2);cx.lineTo(uw*0.4,bcY2);cx.stroke();
// ── Input/Output terminal stubs ──
var stubL=2.5/zm;
cx.strokeStyle='#000';cx.lineWidth=lw3;
cx.beginPath();cx.moveTo(-hw2,-hh2+uh*0.2);cx.lineTo(-hw2-stubL,-hh2+uh*0.2);cx.stroke();
cx.beginPath();cx.moveTo(-hw2,-hh2+uh*0.35);cx.lineTo(-hw2-stubL,-hh2+uh*0.35);cx.stroke();
cx.beginPath();cx.moveTo(hw2,-hh2+uh*0.2);cx.lineTo(hw2+stubL,-hh2+uh*0.2);cx.stroke();
cx.beginPath();cx.moveTo(hw2,-hh2+uh*0.35);cx.lineTo(hw2+stubL,-hh2+uh*0.35);cx.stroke();
// ── Selection highlight ──
if(selIT===it){
cx.strokeStyle='#E91E63';cx.lineWidth=Math.max(0.5,2/zm);cx.setLineDash([3/zm,1.5/zm]);
cx.strokeRect(-hw2-2/zm,-hh2-2/zm,uw+4/zm,uh+4/zm);cx.setLineDash([]);}
cx.restore();
});
// Draw circuit loops (dashed lines connecting sockets)
// INLINE — draw home-run arcs directly here in main draw context
if(EL_CIRCUITS&&EL_CIRCUITS.length>0&&getMepShow('circuit')){
EL_CIRCUITS.forEach(function(ckt){
if(!ckt||!ckt.sockets||ckt.sockets.length===0)return;
var _phC=ckt.phase==='R'?'#C62828':ckt.phase==='Y'?'#F57F17':'#1565C0';
// Generate loopTag if missing
var _cktTag=ckt.loopTag||'';
if(!_cktTag&&ckt.dbTag){_cktTag=ckt.dbTag+'-'+(ckt.phase||'R')+(ckt.phaseNo||ckt.cktNo||1)+'-'+(ckt.totalWatts||0)+'W';ckt.loopTag=_cktTag;}
// FIND SOCKETS: Primary = by _circuit tag match, Fallback = by ID
var pts=[];
if(_cktTag){
  // Method 1: Find all sockets whose _circuit matches this circuit's loopTag
  for(var _fi=0;_fi<EL_SOCKETS.length;_fi++){
    var _fs2=EL_SOCKETS[_fi];
    if(_fs2._circuit==_cktTag)pts.push({x:_fs2.x,y:_fs2.y});
  }
}
if(pts.length===0){
  // Method 2: Fallback - match by socket ID in ckt.sockets array
  for(var _si=0;_si<ckt.sockets.length;_si++){
    var _sid=ckt.sockets[_si];
    for(var _sj=0;_sj<EL_SOCKETS.length;_sj++){
      var _s=EL_SOCKETS[_sj];
      if(_s.id==_sid||String(_s.id)==String(_sid)||_s.id+'_'+ckt.sys==_sid){pts.push({x:_s.x,y:_s.y});break;}
    }
  }
}
if(pts.length===0)return;
// Single socket — tag + home run to DB
if(pts.length===1){
  // Home run arc to DB
  var _hr1Db=null;
  for(var _d1i=0;_d1i<EL_DBS.length;_d1i++){
    if(EL_DBS[_d1i].id==ckt.dbId){_hr1Db=EL_DBS[_d1i];break;}
  }
  if(_hr1Db){
    var _hr1dx=_hr1Db.x-pts[0].x,_hr1dy=_hr1Db.y-pts[0].y;
    var _hr1Dist=Math.sqrt(_hr1dx*_hr1dx+_hr1dy*_hr1dy);
    if(_hr1Dist>5){
      cx.save();
      cx.strokeStyle=_phC;cx.lineWidth=2/zm;cx.setLineDash([4/zm,3/zm]);cx.globalAlpha=0.85;
      // Max home run stub length: 1.2m
      var _hrMaxPx=1.2*ppm; // 1200mm in pixels
      var _hrUx=_hr1dx/_hr1Dist,_hrUy=_hr1dy/_hr1Dist;
      if(ckt._homeRunWaypoints&&ckt._homeRunWaypoints.length>0){
        // Waypoint polyline: socket → waypoints (clipped to 1.2m total)
        var _hrRemain=_hrMaxPx;var _hrPrev={x:pts[0].x,y:pts[0].y};
        cx.beginPath();cx.moveTo(pts[0].x,pts[0].y);
        var _hrAllPts=[];ckt._homeRunWaypoints.forEach(function(w){_hrAllPts.push({x:w.x,y:w.y});});
        _hrAllPts.push({x:_hr1Db.x,y:_hr1Db.y});
        for(var _wi=0;_wi<_hrAllPts.length&&_hrRemain>0;_wi++){
          var _wdx=_hrAllPts[_wi].x-_hrPrev.x,_wdy=_hrAllPts[_wi].y-_hrPrev.y;
          var _wdist=Math.sqrt(_wdx*_wdx+_wdy*_wdy);
          if(_wdist<=_hrRemain){cx.lineTo(_hrAllPts[_wi].x,_hrAllPts[_wi].y);_hrRemain-=_wdist;_hrPrev=_hrAllPts[_wi];}
          else{var _wt=_hrRemain/_wdist;cx.lineTo(_hrPrev.x+_wdx*_wt,_hrPrev.y+_wdy*_wt);_hrRemain=0;}
        }
        cx.stroke();
      }else{
        // Straight stub toward DB, max 1.2m
        var _hrLen=Math.min(_hr1Dist,_hrMaxPx);
        var _hrEndX=pts[0].x+_hrUx*_hrLen,_hrEndY=pts[0].y+_hrUy*_hrLen;
        cx.beginPath();cx.moveTo(pts[0].x,pts[0].y);cx.lineTo(_hrEndX,_hrEndY);cx.stroke();
      }
      cx.setLineDash([]);
      // Arrowhead at end of stub pointing toward DB
      var _hrALen=Math.min(_hr1Dist,_hrMaxPx);
      var _hrAX=pts[0].x+_hrUx*_hrALen,_hrAY=pts[0].y+_hrUy*_hrALen;
      cx.fillStyle=_phC;cx.globalAlpha=1.0;
      var _hrAS=4/zm; // arrow size
      cx.beginPath();cx.moveTo(_hrAX,_hrAY);
      cx.lineTo(_hrAX-_hrUx*_hrAS*2+_hrUy*_hrAS,_hrAY-_hrUy*_hrAS*2-_hrUx*_hrAS);
      cx.lineTo(_hrAX-_hrUx*_hrAS*2-_hrUy*_hrAS,_hrAY-_hrUy*_hrAS*2+_hrUx*_hrAS);
      cx.closePath();cx.fill();
      cx.restore();
    }
  }
  // Tag near socket
  if(_cktTag){
  var _tOff1=ckt._tagOffset||{dx:0,dy:0};
  var _fs1=Math.max(3.5,4.5/zm);
  cx.font='bold '+_fs1+'px "JetBrains Mono"';cx.textAlign='left';cx.textBaseline='middle';
  var _tw1=cx.measureText(_cktTag).width;
  var _tx1=pts[0].x+14/zm+_tOff1.dx,_ty1=pts[0].y-12/zm+_tOff1.dy;
  cx.fillStyle=_phC;cx.beginPath();cx.arc(_tx1-5/zm,_ty1,3/zm,0,Math.PI*2);cx.fill();
  cx.fillStyle='rgba(255,255,255,0.95)';cx.fillRect(_tx1-2/zm,_ty1-_fs1/2-2/zm,_tw1+5/zm,_fs1+4/zm);
  cx.strokeStyle=_phC;cx.lineWidth=0.8/zm;cx.strokeRect(_tx1-2/zm,_ty1-_fs1/2-2/zm,_tw1+5/zm,_fs1+4/zm);
  cx.fillStyle=_phC;cx.fillText(_cktTag,_tx1,_ty1);
  ckt._tagBounds={x:_tx1-2/zm,y:_ty1-_fs1/2-2/zm,w:_tw1+5/zm,h:_fs1+4/zm};
  }
  return;
}
// Multi-socket — draw arcs
pts.sort(function(a,b){return a.x-b.x||(a.y-b.y);});
cx.save();
cx.strokeStyle=_phC;cx.lineWidth=2.5/zm;cx.setLineDash([]);cx.globalAlpha=1.0;
var _arcMids=[];
for(var _ai=0;_ai<pts.length-1;_ai++){
  var _p1=pts[_ai],_p2=pts[_ai+1];
  var _adx=_p2.x-_p1.x,_ady=_p2.y-_p1.y;
  var _adist=Math.sqrt(_adx*_adx+_ady*_ady);
  var _amx=(_p1.x+_p2.x)/2,_amy=(_p1.y+_p2.y)/2;
  var _arcH=Math.max(_adist*0.35,8/zm);if(_arcH>35/zm)_arcH=35/zm;
  var _cpx=_amx,_cpy=_amy-_arcH;
  cx.beginPath();cx.moveTo(_p1.x,_p1.y);cx.quadraticCurveTo(_cpx,_cpy,_p2.x,_p2.y);cx.stroke();
  // Dots at endpoints
  cx.fillStyle=_phC;
  cx.beginPath();cx.arc(_p1.x,_p1.y,2/zm,0,Math.PI*2);cx.fill();
  cx.beginPath();cx.arc(_p2.x,_p2.y,2/zm,0,Math.PI*2);cx.fill();
  _arcMids.push({x:0.25*_p1.x+0.5*_cpx+0.25*_p2.x,y:0.25*_p1.y+0.5*_cpy+0.25*_p2.y});
}
cx.restore();
// ── HOME RUN: Arc from nearest socket to DB panel ──
var _hrDb=null;
for(var _di=0;_di<EL_DBS.length;_di++){
  if(EL_DBS[_di].id==ckt.dbId){_hrDb=EL_DBS[_di];break;}
}
if(_hrDb){
  // Find closest socket point to DB
  var _closest=pts[0],_closeDist=1e9;
  for(var _ci=0;_ci<pts.length;_ci++){
    var _cd=Math.sqrt(Math.pow(pts[_ci].x-_hrDb.x,2)+Math.pow(pts[_ci].y-_hrDb.y,2));
    if(_cd<_closeDist){_closeDist=_cd;_closest=pts[_ci];}
  }
  // Draw home run stub: max 1.2m toward DB
  var _hrdx=_hrDb.x-_closest.x,_hrdy=_hrDb.y-_closest.y;
  var _hrDist=Math.sqrt(_hrdx*_hrdx+_hrdy*_hrdy);
  if(_hrDist>5){
    cx.save();
    cx.strokeStyle=_phC;cx.lineWidth=2/zm;cx.setLineDash([4/zm,3/zm]);cx.globalAlpha=0.85;
    var _hr2MaxPx=1.2*ppm;
    var _hr2Ux=_hrdx/_hrDist,_hr2Uy=_hrdy/_hrDist;
    if(ckt._homeRunWaypoints&&ckt._homeRunWaypoints.length>0){
      var _hr2Remain=_hr2MaxPx;var _hr2Prev={x:_closest.x,y:_closest.y};
      cx.beginPath();cx.moveTo(_closest.x,_closest.y);
      var _hr2AllPts=[];ckt._homeRunWaypoints.forEach(function(w){_hr2AllPts.push({x:w.x,y:w.y});});
      _hr2AllPts.push({x:_hrDb.x,y:_hrDb.y});
      for(var _wj=0;_wj<_hr2AllPts.length&&_hr2Remain>0;_wj++){
        var _w2dx=_hr2AllPts[_wj].x-_hr2Prev.x,_w2dy=_hr2AllPts[_wj].y-_hr2Prev.y;
        var _w2dist=Math.sqrt(_w2dx*_w2dx+_w2dy*_w2dy);
        if(_w2dist<=_hr2Remain){cx.lineTo(_hr2AllPts[_wj].x,_hr2AllPts[_wj].y);_hr2Remain-=_w2dist;_hr2Prev=_hr2AllPts[_wj];}
        else{var _w2t=_hr2Remain/_w2dist;cx.lineTo(_hr2Prev.x+_w2dx*_w2t,_hr2Prev.y+_w2dy*_w2t);_hr2Remain=0;}
      }
      cx.stroke();
      _arcMids.push({x:_closest.x+_hr2Ux*Math.min(_hrDist,_hr2MaxPx)*0.5,y:_closest.y+_hr2Uy*Math.min(_hrDist,_hr2MaxPx)*0.5});
    }else{
      var _hr2Len=Math.min(_hrDist,_hr2MaxPx);
      var _hr2EndX=_closest.x+_hr2Ux*_hr2Len,_hr2EndY=_closest.y+_hr2Uy*_hr2Len;
      cx.beginPath();cx.moveTo(_closest.x,_closest.y);cx.lineTo(_hr2EndX,_hr2EndY);cx.stroke();
      _arcMids.push({x:(_closest.x+_hr2EndX)/2,y:(_closest.y+_hr2EndY)/2-6/zm});
    }
    cx.setLineDash([]);
    // Arrowhead at end of stub pointing toward DB
    var _hr2ALen=Math.min(_hrDist,_hr2MaxPx);
    var _hr2AX=_closest.x+_hr2Ux*_hr2ALen,_hr2AY=_closest.y+_hr2Uy*_hr2ALen;
    cx.fillStyle=_phC;cx.globalAlpha=1.0;
    var _hr2AS=4/zm;
    cx.beginPath();cx.moveTo(_hr2AX,_hr2AY);
    cx.lineTo(_hr2AX-_hr2Ux*_hr2AS*2+_hr2Uy*_hr2AS,_hr2AY-_hr2Uy*_hr2AS*2-_hr2Ux*_hr2AS);
    cx.lineTo(_hr2AX-_hr2Ux*_hr2AS*2-_hr2Uy*_hr2AS,_hr2AY-_hr2Uy*_hr2AS*2+_hr2Ux*_hr2AS);
    cx.closePath();cx.fill();
    cx.restore();
  }
}
// Tag on arc peak
if(_cktTag&&_arcMids.length>0){
  var _tOff=ckt._tagOffset||{dx:0,dy:0};
  var _midArc=_arcMids[Math.floor(_arcMids.length/2)];
  var _fs=Math.max(3.5,5/zm);
  cx.font='bold '+_fs+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='bottom';
  var _tw=cx.measureText(_cktTag).width;
  var _tagX=_midArc.x+_tOff.dx,_tagY=_midArc.y+_tOff.dy;
  cx.fillStyle='rgba(255,255,255,0.96)';cx.fillRect(_tagX-_tw/2-3/zm,_tagY-_fs-4/zm,_tw+6/zm,_fs+5/zm);
  cx.strokeStyle=_phC;cx.lineWidth=0.8/zm;cx.strokeRect(_tagX-_tw/2-3/zm,_tagY-_fs-4/zm,_tw+6/zm,_fs+5/zm);
  cx.fillStyle=_phC;cx.fillText(_cktTag,_tagX,_tagY-1/zm);
  ckt._tagBounds={x:_tagX-_tw/2-3/zm,y:_tagY-_fs-4/zm,w:_tw+6/zm,h:_fs+5/zm};
}
});
// Circuit creation selection highlights
if(_circuitSelectMode&&_circuitSelectedSockets&&_circuitSelectedSockets.length>0){
_circuitSelectedSockets.forEach(function(_csid){
var _csk=EL_SOCKETS.find(function(s){return s.id==_csid;});
if(!_csk)return;
cx.strokeStyle='#E91E63';cx.lineWidth=2.5/zm;cx.setLineDash([2/zm,2/zm]);
cx.beginPath();cx.arc(_csk.x,_csk.y,12/zm,0,Math.PI*2);cx.stroke();cx.setLineDash([]);
});
}
}
// Draw lighting fixtures
drawLightFixtures();
// Draw lux distribution overlay (expanding circles) if active
if(typeof drawLuxDistribution==='function')drawLuxDistribution();
// Draw FAS SLC loop connections
drawFASLoops();
// Draw annotations (leader lines with text)
// ═══ ARCHITECTURE ELEMENTS ═══
if(typeof drawArchElements==='function')drawArchElements();
if(typeof drawVrfItems==='function')drawVrfItems();
// ═══ ELEVATION CHANGE MARKERS (Pipes/Ducts/CTrays) ═══
if(typeof drawElevMarkers==='function')drawElevMarkers();
// ═══ FIXTURE ALIGNMENT GUIDES ═══
if(_showAlignGuides)drawFixtureAlignmentGuides();
drawAnnotations();
// Draw North Arrow (on top of everything)
drawNorthArrow();
// Draw MEP Legend (on top)
if(typeof drawMEPLegend==='function')drawMEPLegend();
if(typeof drawArchLegend==='function')drawArchLegend();
// ═══ FREEHAND SKETCH STROKES ═══
if(typeof drawSketchStrokes==='function')drawSketchStrokes(cx);
// ═══ SECTION CUT LINES ON PLAN ═══
if(typeof drawSectionLinesOnPlan==='function')drawSectionLinesOnPlan();
}

// ─── AUTO LOOPING (IS 732 Compliant) ═══
function autoLoopCircuits(){
if(EL_SOCKETS.length===0){alert('No sockets placed. Place sockets first.');return;}
if(EL_DBS.length===0){alert('No DB placed. Place a distribution board first.');return;}
// ═══ AUTO-LOOP CONFIG PANEL ═══
var existing=document.getElementById('autoLoopPop');if(existing)existing.remove();
var pop=document.createElement('div');pop.id='autoLoopPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1000002;background:#fff;border:2px solid #1A237E;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);font-family:Outfit;width:560px;max-height:90vh;overflow-y:auto';
var h='<div style="background:linear-gradient(135deg,#1A237E,#283593);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<div><span style="font-weight:800;font-size:1rem">\u26A1 Auto-Loop Circuit Designer</span><br>';
h+='<span style="font-size:0.65rem;opacity:0.8">Proximity-based intelligent circuit assignment</span></div>';
h+='<button onclick="this.closest(\'#autoLoopPop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 12px;cursor:pointer;font-size:1rem;font-weight:700">\u2715</button></div>';
// Summary info
var totalSk=EL_SOCKETS.length;
var totalLt=EL_SOCKETS.filter(function(s){return !!LIGHT_DB[s.skType];}).length;
var totalPw=totalSk-totalLt;
h+='<div style="padding:12px 16px;background:#E8EAF6">';
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;text-align:center">';
h+='<div style="background:#fff;border-radius:8px;padding:8px"><div style="font-size:1.4rem;font-weight:800;color:#1A237E">'+totalSk+'</div><div style="font-size:0.6rem;color:#666">Total Fixtures</div></div>';
h+='<div style="background:#fff;border-radius:8px;padding:8px"><div style="font-size:1.4rem;font-weight:800;color:#E65100">'+totalPw+'</div><div style="font-size:0.6rem;color:#666">Power Sockets</div></div>';
h+='<div style="background:#fff;border-radius:8px;padding:8px"><div style="font-size:1.4rem;font-weight:800;color:#F57F17">'+totalLt+'</div><div style="font-size:0.6rem;color:#666">Light Points</div></div></div>';
// DB info with MCB requirement
h+='<div style="margin-top:10px;font-weight:700;font-size:0.72rem;color:#1A237E">Distribution Boards &amp; MCB Requirements:</div>';
EL_DBS.forEach(function(db){
var dbInfo=DB_DB[db.dbType]||{};
var is3P=dbInfo.type==='TPN'||dbInfo.type==='ETPN';
var maxMCBs=is3P?(dbInfo.ways||8)*3:(dbInfo.ways||8);
// Count nearby sockets (within reasonable radius)
var nearbySk=EL_SOCKETS.filter(function(s){return Math.sqrt((s.x-db.x)**2+(s.y-db.y)**2)<2000;}).length;
var nearbyLt=EL_SOCKETS.filter(function(s){return Math.sqrt((s.x-db.x)**2+(s.y-db.y)**2)<2000&&!!LIGHT_DB[s.skType];}).length;
var nearbyPw=nearbySk-nearbyLt;
var sysInfo=ELEC_SYS[db.sys]||{};
var estCkts=Math.ceil(nearbyPw/Math.min(sysInfo.maxPts||6,6))+Math.ceil(nearbyLt/Math.min(8,8));
h+='<div style="background:#fff;border:1px solid #ddd;border-radius:6px;padding:8px;margin-top:6px">';
h+='<div style="display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;color:#1A237E;font-size:0.78rem">'+db.tag+' \u2014 '+(dbInfo.name||db.dbType)+'</span>';
h+='<span style="font-size:0.6rem;color:#666">'+(dbInfo.type||'SPN')+' '+(dbInfo.ways||8)+'-Way \u2192 '+maxMCBs+' MCBs</span></div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:4px;font-size:0.6rem;text-align:center">';
h+='<div style="background:#E8EAF6;padding:3px;border-radius:4px"><b>'+nearbySk+'</b> nearby</div>';
h+='<div style="background:#FFF3E0;padding:3px;border-radius:4px"><b>~'+estCkts+'</b> circuits needed</div>';
h+='<div style="background:'+(estCkts>maxMCBs?'#FFCDD2':'#E8F5E9')+';padding:3px;border-radius:4px">'+(estCkts>maxMCBs?'\u26A0 Over capacity':'\u2705 '+maxMCBs+' slots avail')+'</div>';
h+='</div></div>';
});
h+='</div>';
// Config options
h+='<div style="padding:12px 16px">';
h+='<div style="font-weight:700;font-size:0.72rem;color:#333;margin-bottom:6px">Configuration:</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">';
h+='<label style="font-size:0.68rem;display:flex;align-items:center;gap:4px"><input type="checkbox" id="alClearExisting" checked> Clear existing circuits</label>';
h+='<label style="font-size:0.68rem;display:flex;align-items:center;gap:4px"><input type="checkbox" id="alProximity" checked> Proximity-based assignment</label>';
h+='<label style="font-size:0.68rem;display:flex;align-items:center;gap:4px"><input type="checkbox" id="alAutoBalance" checked> Auto phase balance (R/Y/B)</label>';
h+='<label style="font-size:0.68rem;display:flex;align-items:center;gap:4px"><input type="checkbox" id="alSepLtPwr" checked> Separate lighting &amp; power</label>';
h+='</div>';
h+='<div style="display:flex;gap:8px;margin-top:8px">';
h+='<div style="flex:1"><label style="font-size:0.62rem;color:#666">Max sockets/circuit (power)</label>';
h+='<input type="number" id="alMaxPts" value="'+_loopMaxPwrPts+'" min="2" max="12" style="width:100%;padding:3px;border:1px solid #ccc;border-radius:4px;font-size:0.72rem"></div>';
h+='<div style="flex:1"><label style="font-size:0.62rem;color:#666">Max sockets/circuit (lighting)</label>';
h+='<input type="number" id="alMaxLtPts" value="'+_loopMaxLtPts+'" min="2" max="16" style="width:100%;padding:3px;border:1px solid #ccc;border-radius:4px;font-size:0.72rem"></div>';
h+='<div style="flex:1"><label style="font-size:0.62rem;color:#666">Wire style</label>';
h+='<select id="alWireStyle" style="width:100%;padding:3px;border:1px solid #ccc;border-radius:4px;font-size:0.72rem"><option value="arc">\u2322 Arc</option><option value="chamfer">\u2220 Chamfer</option></select></div>';
h+='</div></div>';
// Execute button
h+='<div style="padding:12px 16px;background:#f5f5f5;border-top:1px solid #eee;display:flex;gap:8px">';
h+='<button onclick="this.closest(\'#autoLoopPop\').remove();executeAutoLoop()" style="flex:2;padding:10px;background:linear-gradient(135deg,#1A237E,#283593);color:#fff;border:none;border-radius:8px;cursor:pointer;font-size:0.85rem;font-weight:800">\u26A1 Execute Auto-Loop</button>';
h+='<button onclick="this.closest(\'#autoLoopPop\').remove()" style="flex:1;padding:10px;background:#eee;border:1px solid #ccc;border-radius:8px;cursor:pointer;font-size:0.78rem">Cancel</button></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}

// ═══ GLOBAL LOOP SETTINGS — Persistent max sockets/circuit defaults ═══
var _loopMaxPwrPts=6;  // Default max power sockets per circuit
var _loopMaxLtPts=8;   // Default max lighting points per circuit
var _loopMaxWatts=3000; // Default max watts per circuit
var _loopGroupMode='cluster'; // cluster|proximity|rowcol
var _loopSepLtPwr=true; // Separate lighting & power circuits
var _loopAutoBalance=true; // Auto phase balance R/Y/B
var _loopDrawWires=true; // Draw loop wires

function showLoopSettings(){
var ex=document.getElementById('loopSettingsPop');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='loopSettingsPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1000003;background:#fff;border:2px solid #FF6F00;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);font-family:Outfit;width:480px;max-height:85vh;overflow-y:auto';
var h='<div style="background:linear-gradient(135deg,#E65100,#FF6F00);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<div><span style="font-weight:800;font-size:1rem">\u2699 Loop Settings \u2014 Persistent Defaults</span><br>';
h+='<span style="font-size:0.62rem;opacity:0.85">These apply to Selection Loop (L), Quick Loop (Shift+L) & Auto-Loop</span></div>';
h+='<button onclick="this.closest(\'#loopSettingsPop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 12px;cursor:pointer;font-weight:700">\u2715</button></div>';
h+='<div style="padding:14px 16px">';
// ── MAX SOCKETS PER CIRCUIT ──
h+='<div style="font-weight:800;font-size:0.78rem;color:#E65100;margin-bottom:6px">\u26A1 Max Sockets per Circuit (Power)</div>';
h+='<div style="display:flex;gap:4px;margin-bottom:10px">';
[2,3,4,5,6,8,10].forEach(function(n){
h+='<button onclick="_loopMaxPwrPts='+n+';document.getElementById(\'lsMaxPwr\').value='+n+';document.querySelectorAll(\'.lsPwrBtn\').forEach(function(b){b.style.border=\'1px solid #ccc\';b.style.background=\'#f5f5f5\';b.style.color=\'#333\';b.style.fontWeight=\'500\'});this.style.border=\'2px solid #E65100\';this.style.background=\'#FFF3E0\';this.style.color=\'#E65100\';this.style.fontWeight=\'800\'" class="lsPwrBtn" style="flex:1;padding:8px 2px;border:'+(_loopMaxPwrPts===n?'2px solid #E65100':'1px solid #ccc')+';border-radius:8px;background:'+(_loopMaxPwrPts===n?'#FFF3E0':'#f5f5f5')+';cursor:pointer;font-weight:'+(_loopMaxPwrPts===n?'800':'500')+';font-size:0.9rem;color:'+(_loopMaxPwrPts===n?'#E65100':'#333')+'">'+n+'</button>';
});
h+='</div>';
h+='<div style="display:flex;gap:8px;align-items:center;margin-bottom:12px">';
h+='<span style="font-size:0.62rem;color:#666;white-space:nowrap">Custom:</span>';
h+='<input type="number" id="lsMaxPwr" value="'+_loopMaxPwrPts+'" min="2" max="12" style="width:60px;padding:4px;border:1px solid #ccc;border-radius:4px;font-size:0.8rem;font-weight:700;text-align:center">';
h+='<span style="font-size:0.6rem;color:#999;flex:1">Furniture layout: use 3-4 | General: 6 | Long runs: 8-10</span>';
h+='</div>';
// ── MAX LIGHTING POINTS ──
h+='<div style="font-weight:800;font-size:0.78rem;color:#F9A825;margin-bottom:6px">\u{1F4A1} Max Points per Circuit (Lighting)</div>';
h+='<div style="display:flex;gap:4px;margin-bottom:10px">';
[4,6,8,10,12].forEach(function(n){
h+='<button onclick="_loopMaxLtPts='+n+';document.getElementById(\'lsMaxLt\').value='+n+';document.querySelectorAll(\'.lsLtBtn\').forEach(function(b){b.style.border=\'1px solid #ccc\';b.style.background=\'#f5f5f5\';b.style.color=\'#333\';b.style.fontWeight=\'500\'});this.style.border=\'2px solid #F9A825\';this.style.background=\'#FFFDE7\';this.style.color=\'#F57F17\';this.style.fontWeight=\'800\'" class="lsLtBtn" style="flex:1;padding:8px 2px;border:'+(_loopMaxLtPts===n?'2px solid #F9A825':'1px solid #ccc')+';border-radius:8px;background:'+(_loopMaxLtPts===n?'#FFFDE7':'#f5f5f5')+';cursor:pointer;font-weight:'+(_loopMaxLtPts===n?'800':'500')+';font-size:0.9rem;color:'+(_loopMaxLtPts===n?'#F57F17':'#333')+'">'+n+'</button>';
});
h+='</div>';
h+='<div style="display:flex;gap:8px;align-items:center;margin-bottom:12px">';
h+='<span style="font-size:0.62rem;color:#666;white-space:nowrap">Custom:</span>';
h+='<input type="number" id="lsMaxLt" value="'+_loopMaxLtPts+'" min="2" max="16" style="width:60px;padding:4px;border:1px solid #ccc;border-radius:4px;font-size:0.8rem;font-weight:700;text-align:center">';
h+='<span style="font-size:0.6rem;color:#999;flex:1">LED panels: 6-8 | Downlights: 8-10 | Linear: 4-6</span>';
h+='</div>';
// ── MAX WATTS ──
h+='<div style="display:flex;gap:8px;margin-bottom:12px">';
h+='<div style="flex:1"><label style="font-size:0.62rem;color:#666;font-weight:700">Max Watts/Circuit</label>';
h+='<input type="number" id="lsMaxW" value="'+_loopMaxWatts+'" min="500" max="6000" step="100" style="width:100%;padding:4px;border:1px solid #ccc;border-radius:4px;font-size:0.75rem;font-weight:700"></div>';
h+='<div style="flex:1"><label style="font-size:0.62rem;color:#666;font-weight:700">Grouping Mode</label>';
h+='<select id="lsGroupMode" style="width:100%;padding:4px;border:1px solid #ccc;border-radius:4px;font-size:0.72rem">';
h+='<option value="cluster"'+(_loopGroupMode==='cluster'?' selected':'')+'>\u{1F3E2} Furniture Clusters</option>';
h+='<option value="proximity"'+(_loopGroupMode==='proximity'?' selected':'')+'>📍 Proximity to DB</option>';
h+='<option value="rowcol"'+(_loopGroupMode==='rowcol'?' selected':'')+'>📐 Row-by-Row (L→R)</option>';
h+='</select></div>';
h+='</div>';
// ── OPTIONS ──
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:12px">';
h+='<label style="font-size:0.65rem;display:flex;align-items:center;gap:4px"><input type="checkbox" id="lsSepLtPwr"'+(_loopSepLtPwr?' checked':'')+'> Separate light &amp; power</label>';
h+='<label style="font-size:0.65rem;display:flex;align-items:center;gap:4px"><input type="checkbox" id="lsAutoBalance"'+(_loopAutoBalance?' checked':'')+'> Auto phase balance (R/Y/B)</label>';
h+='<label style="font-size:0.65rem;display:flex;align-items:center;gap:4px"><input type="checkbox" id="lsDrawWires"'+(_loopDrawWires?' checked':'')+'> Draw loop wires on canvas</label>';
h+='</div>';
// ── WORKFLOW TIPS ──
h+='<div style="padding:8px;background:#E3F2FD;border:1px solid #90CAF9;border-radius:8px;font-size:0.6rem;color:#1565C0;margin-bottom:10px">';
h+='<div style="font-weight:800;margin-bottom:4px">\u{1F4A1} Fast Workflow:</div>';
h+='<div>\u2460 Cross-window drag to select sockets on layout</div>';
h+='<div>\u2461 Hold <b>Ctrl</b> + Click to add/remove more sockets</div>';
h+='<div>\u2462 Click a <b>DB</b> on canvas to pre-select target</div>';
h+='<div>\u2463 Press <b>L</b> \u2192 Full panel with preview | <b>Shift+L</b> \u2192 Instant loop (uses selected DB or nearest)</div>';
h+='<div style="margin-top:4px;font-weight:700">\u{1F9E9} Tip: Set max=4 for furniture clusters, max=6 for general areas, max=8 for long runs</div>';
h+='</div>';
// ── SAVE ──
h+='<div style="display:flex;gap:8px">';
h+='<button onclick="_lsSaveSettings();this.closest(\'#loopSettingsPop\').remove()" style="flex:2;padding:11px;background:linear-gradient(135deg,#E65100,#FF6F00);color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:800;font-size:0.85rem">\u2705 Save Settings</button>';
h+='<button onclick="this.closest(\'#loopSettingsPop\').remove()" style="flex:1;padding:11px;background:#eee;border:1px solid #ccc;border-radius:8px;cursor:pointer">Cancel</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}

function _lsSaveSettings(){
_loopMaxPwrPts=parseInt(document.getElementById('lsMaxPwr')?.value)||6;
_loopMaxLtPts=parseInt(document.getElementById('lsMaxLt')?.value)||8;
_loopMaxWatts=parseInt(document.getElementById('lsMaxW')?.value)||3000;
_loopGroupMode=document.getElementById('lsGroupMode')?.value||'cluster';
_loopSepLtPwr=document.getElementById('lsSepLtPwr')?.checked!==false;
_loopAutoBalance=document.getElementById('lsAutoBalance')?.checked!==false;
_loopDrawWires=document.getElementById('lsDrawWires')?.checked!==false;
document.getElementById('cMode').textContent='\u2699 Loop Settings saved: Power='+_loopMaxPwrPts+' pts | Lighting='+_loopMaxLtPts+' pts | Max '+_loopMaxWatts+'W | '+_loopGroupMode;
}

// ═══ SELECTION-BASED AUTO LOOP — Cross-select sockets → Pick DB → Auto-create circuits ═══
// Enhanced: Furniture-arrangement clustering, dynamic preview, quick presets, live load per circuit
function selectionBasedAutoLoop(){
var selSk=(multiSel.elSockets||[]).slice();
if(selSk.length===0){
alert('No sockets selected.\n\nWorkflow:\n1. Drag cross-window to select sockets on layout\n2. Hold Ctrl + Click to add more sockets\n3. Then press L or click Selection Loop\n\nTip: You can see furniture arrangements and select sockets that belong together.');
return;
}
if(EL_DBS.length===0){
alert('No DB panels placed.\n\nPlace a Distribution Board (DB) first, then select sockets and press L to create circuits.');
return;
}
var targetDB=window._selDB||null;
var ex=document.getElementById('selLoopPop');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='selLoopPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1000003;background:#fff;border:2px solid #4CAF50;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);font-family:Outfit;width:580px;max-height:90vh;overflow-y:auto';
var totalW=0;var lightCt=0;var pwrCt=0;
selSk.forEach(function(sk){
totalW+=sk.watts||100;
if(LIGHT_DB[sk.skType])lightCt++;else pwrCt++;
});
// Store selection data for dynamic preview
window._slSelSk=selSk;window._slLightCt=lightCt;window._slPwrCt=pwrCt;window._slTotalW=totalW;
var h='<div style="background:linear-gradient(135deg,#2E7D32,#43A047);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<div><span style="font-weight:800;font-size:1rem">\u26A1 Selection-Based Auto Loop</span><br>';
h+='<span style="font-size:0.62rem;opacity:0.85">Cross-select \u2192 Pick DB \u2192 Auto-create circuits from layout</span></div>';
h+='<button onclick="this.closest(\'#selLoopPop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 12px;cursor:pointer;font-weight:700">\u2715</button></div>';
h+='<div style="padding:12px 16px">';
// Selection summary cards
h+='<div style="display:flex;gap:8px;margin-bottom:10px">';
h+='<div style="flex:1;background:#E8F5E9;border:2px solid #4CAF50;border-radius:8px;padding:8px;text-align:center"><div style="font-size:2rem;font-weight:800;color:#2E7D32">'+selSk.length+'</div><div style="font-size:0.6rem;color:#666">Selected</div></div>';
h+='<div style="flex:1;background:#FFF3E0;border-radius:8px;padding:8px;text-align:center"><div style="font-size:1.4rem;font-weight:800;color:#E65100">'+(totalW/1000).toFixed(1)+'kW</div><div style="font-size:0.6rem;color:#666">Total Load</div></div>';
if(pwrCt>0)h+='<div style="flex:1;background:#E3F2FD;border-radius:8px;padding:8px;text-align:center"><div style="font-size:1.3rem;font-weight:800;color:#1565C0">'+pwrCt+'</div><div style="font-size:0.6rem;color:#666">Power</div></div>';
if(lightCt>0)h+='<div style="flex:1;background:#FFFDE7;border-radius:8px;padding:8px;text-align:center"><div style="font-size:1.3rem;font-weight:800;color:#F9A825">'+lightCt+'</div><div style="font-size:0.6rem;color:#666">Lights</div></div>';
h+='</div>';
// Target DB
h+='<div style="font-weight:700;font-size:0.72rem;color:#333;margin-bottom:4px">\u{1F4E6} Target DB:</div>';
h+='<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">';
EL_DBS.forEach(function(db,di){
var dbInfo=DB_DB[db.dbType]||{};var ld=recalcDBLoad(db);
var is3P=dbInfo.type==='TPN'||dbInfo.type==='ETPN';
var mx=is3P?(dbInfo.ways||8)*3:(dbInfo.ways||8);
var pct=mx>0?Math.round(ld.usedWays/mx*100):0;
var col=pct>=100?'#C62828':pct>=80?'#E65100':'#2E7D32';
var isSel=(targetDB&&targetDB.id===db.id)||(di===0&&!targetDB);
h+='<label style="border:'+(isSel?'3px solid #4CAF50':'2px solid #ddd')+';background:'+(isSel?'#E8F5E9':'#fff')+';border-radius:8px;padding:6px 10px;cursor:pointer;display:flex;align-items:center;gap:6px;flex:1;min-width:130px" onclick="document.querySelectorAll(\'.slDbRadio\').forEach(function(r){r.checked=false;r.parentElement.style.border=\'2px solid #ddd\';r.parentElement.style.background=\'#fff\'});this.querySelector(\'input\').checked=true;this.style.border=\'3px solid #4CAF50\';this.style.background=\'#E8F5E9\';_slUpdatePreview()">';
h+='<input type="radio" name="slTargetDB" value="'+db.id+'" class="slDbRadio"'+(isSel?' checked':'')+'>';
h+='<div><div style="font-weight:800;color:#1A237E;font-size:0.75rem">'+db.tag+'</div>';
h+='<div style="font-size:0.52rem;color:#666">'+(dbInfo.type||'SPN')+' '+(dbInfo.ways||8)+'-Way</div>';
h+='<div style="font-size:0.52rem;color:'+col+';font-weight:700">'+ld.usedWays+'/'+mx+' MCBs | '+pct+'%</div></div></label>';
});
h+='</div>';
// ── Quick Presets + Config ──
h+='<div style="font-weight:700;font-size:0.72rem;color:#333;margin-bottom:4px">\u2699 Sockets per Circuit:</div>';
h+='<div style="display:flex;gap:4px;margin-bottom:8px">';
[2,3,4,5,6,8].forEach(function(n){
var isDefault=(n===_loopMaxPwrPts);
h+='<button onclick="document.getElementById(\'slMaxPts\').value='+n+';_slUpdatePreview()" style="flex:1;padding:6px;border:'+(isDefault?'2px solid #4CAF50':'1px solid #ccc')+';border-radius:6px;background:'+(isDefault?'#E8F5E9':'#f5f5f5')+';cursor:pointer;font-weight:'+(isDefault?'800':'600')+';font-size:0.78rem;color:'+(isDefault?'#2E7D32':'#333')+'" id="slPreset'+n+'">'+n+'</button>';
});
h+='</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">';
h+='<div><label style="font-size:0.58rem;color:#666">Max pts/circuit</label>';
h+='<input type="number" id="slMaxPts" value="'+_loopMaxPwrPts+'" min="2" max="12" onchange="_slUpdatePreview()" style="width:100%;padding:4px;border:1px solid #ccc;border-radius:4px;font-size:0.72rem;font-weight:700"></div>';
h+='<div><label style="font-size:0.58rem;color:#666">Max load/circuit (W)</label>';
h+='<input type="number" id="slMaxW" value="'+_loopMaxWatts+'" min="500" max="6000" step="100" onchange="_slUpdatePreview()" style="width:100%;padding:4px;border:1px solid #ccc;border-radius:4px;font-size:0.72rem"></div>';
h+='<div><label style="font-size:0.58rem;color:#666">Max light pts/ckt</label>';
h+='<input type="number" id="slMaxLtPts" value="'+_loopMaxLtPts+'" min="2" max="16" onchange="_slUpdatePreview()" style="width:100%;padding:4px;border:1px solid #ccc;border-radius:4px;font-size:0.72rem"></div>';
h+='</div>';
// Grouping mode
h+='<div style="font-weight:700;font-size:0.68rem;color:#333;margin:8px 0 4px">\u{1F9E9} Grouping Order:</div>';
h+='<div style="display:flex;gap:4px;margin-bottom:6px">';
h+='<label style="flex:1;padding:6px;border:2px solid #4CAF50;border-radius:6px;background:#E8F5E9;cursor:pointer;font-size:0.62rem;font-weight:700;text-align:center;color:#2E7D32" onclick="_slSelectGroup(this,0)"><input type="radio" name="slGroup" value="cluster" checked style="display:none"> \u{1F3E2} Furniture Clusters</label>';
h+='<label style="flex:1;padding:6px;border:1px solid #ccc;border-radius:6px;background:#f5f5f5;cursor:pointer;font-size:0.62rem;text-align:center" onclick="_slSelectGroup(this,1)"><input type="radio" name="slGroup" value="proximity" style="display:none"> \u{1F4CD} Proximity to DB</label>';
h+='<label style="flex:1;padding:6px;border:1px solid #ccc;border-radius:6px;background:#f5f5f5;cursor:pointer;font-size:0.62rem;text-align:center" onclick="_slSelectGroup(this,2)"><input type="radio" name="slGroup" value="rowcol" style="display:none"> \u{1F4D0} Row-by-Row (L\u2192R)</label>';
h+='</div>';
// Options
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">';
h+='<label style="font-size:0.62rem;display:flex;align-items:center;gap:4px"><input type="checkbox" id="slAutoBalance" checked onchange="_slUpdatePreview()"> Auto phase balance (R/Y/B)</label>';
h+='<label style="font-size:0.62rem;display:flex;align-items:center;gap:4px"><input type="checkbox" id="slSepLtPwr"'+(lightCt>0&&pwrCt>0?' checked':'')+' '+(lightCt===0||pwrCt===0?'disabled':'')+' onchange="_slUpdatePreview()">Separate light &amp; power</label>';
h+='<label style="font-size:0.62rem;display:flex;align-items:center;gap:4px"><input type="checkbox" id="slClearExisting" checked> Clear existing from these sockets</label>';
h+='<label style="font-size:0.62rem;display:flex;align-items:center;gap:4px"><input type="checkbox" id="slDrawLoops" checked> Draw loop wires</label>';
h+='</div>';
// ── LIVE PREVIEW ──
h+='<div id="slPreviewBox" style="margin-top:10px;padding:10px;background:#E8F5E9;border:2px solid #4CAF50;border-radius:8px">';
h+=_slBuildPreview(selSk,pwrCt,lightCt,_loopMaxPwrPts,_loopMaxLtPts,_loopSepLtPwr);
h+='</div>';
// Execute buttons
h+='<div style="display:flex;gap:8px;margin-top:12px">';
h+='<button onclick="executeSelectionLoop()" style="flex:2;padding:12px;background:linear-gradient(135deg,#2E7D32,#43A047);color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:800;font-size:0.9rem">\u26A1 Create Circuits from Selection</button>';
h+='<button onclick="this.closest(\'#selLoopPop\').remove()" style="flex:1;padding:12px;background:#eee;border:1px solid #ccc;border-radius:8px;cursor:pointer;font-size:0.72rem">Cancel</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}

function _slSelectGroup(el,idx){
el.parentElement.querySelectorAll('label').forEach(function(l){l.style.border='1px solid #ccc';l.style.background='#f5f5f5';l.style.fontWeight='400';l.style.color='#333';});
el.style.border='2px solid #4CAF50';el.style.background='#E8F5E9';el.style.fontWeight='700';el.style.color='#2E7D32';
el.querySelector('input').checked=true;_slUpdatePreview();
}

function _slBuildPreview(selSk,pwrCt,lightCt,maxPts,maxLtPts,sepLtPwr){
var estPwr=pwrCt>0?Math.ceil(pwrCt/maxPts):0;
var estLt=lightCt>0?Math.ceil(lightCt/maxLtPts):0;
var total=sepLtPwr?(estPwr+estLt):Math.ceil(selSk.length/maxPts);
var avgLoad=selSk.length>0?Math.round((window._slTotalW||0)/Math.max(total,1)):0;
var h2='\u{1F4CA} <b>'+total+' circuits</b> will be created';
if(sepLtPwr&&pwrCt>0&&lightCt>0)h2+=' ('+estPwr+' power + '+estLt+' lighting)';
h2+='<br><span style="font-size:0.58rem;color:#555">\u2022 ~'+Math.ceil(selSk.length/Math.max(total,1))+' pts/circuit \u2022 ~'+avgLoad+'W avg/circuit</span>';
// Phase balance preview
if(total>0){
var phR=Math.ceil(total/3),phY=Math.floor((total+1)/3),phB=total-phR-phY;
h2+='<br><span style="font-size:0.56rem">';
h2+='<span style="color:#C62828;font-weight:700">R: '+phR+' ckts</span> \u2022 ';
h2+='<span style="color:#F9A825;font-weight:700">Y: '+phY+' ckts</span> \u2022 ';
h2+='<span style="color:#1565C0;font-weight:700">B: '+phB+' ckts</span></span>';
}
return h2;
}

function _slUpdatePreview(){
var box=document.getElementById('slPreviewBox');if(!box)return;
var maxPts=parseInt(document.getElementById('slMaxPts')?.value)||6;
var maxLtPts=parseInt(document.getElementById('slMaxLtPts')?.value)||8;
var sepLtPwr=document.getElementById('slSepLtPwr')?.checked;
box.innerHTML=_slBuildPreview(window._slSelSk||[],window._slPwrCt||0,window._slLightCt||0,maxPts,maxLtPts,sepLtPwr);
// Highlight preset buttons
[2,3,4,5,6,8].forEach(function(n){
var btn=document.getElementById('slPreset'+n);if(!btn)return;
var isSel=(n===maxPts);
btn.style.border=isSel?'2px solid #4CAF50':'1px solid #ccc';
btn.style.background=isSel?'#E8F5E9':'#f5f5f5';
btn.style.fontWeight=isSel?'800':'600';
btn.style.color=isSel?'#2E7D32':'#333';
});
}

// ── Spatial Clustering: Group sockets by furniture proximity ──
function _slClusterSockets(arr,maxPerGroup){
if(arr.length<=maxPerGroup)return [arr.slice()];
// Calculate pairwise distances and use simple grid-based clustering
// Find bounding box
var minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
arr.forEach(function(sk){
if(sk.x<minX)minX=sk.x;if(sk.x>maxX)maxX=sk.x;
if(sk.y<minY)minY=sk.y;if(sk.y>maxY)maxY=sk.y;
});
// Adaptive grid cell size based on expected clusters
var numGroups=Math.ceil(arr.length/maxPerGroup);
var rangeX=Math.max(maxX-minX,1);var rangeY=Math.max(maxY-minY,1);
// Determine grid cell size: want roughly numGroups cells
var cellSize=Math.sqrt((rangeX*rangeY)/Math.max(numGroups,1));
if(cellSize<50)cellSize=50; // Minimum cell size ~50 canvas units
// Assign each socket to a grid cell
var cells={};
arr.forEach(function(sk){
var gx=Math.floor((sk.x-minX)/cellSize);
var gy=Math.floor((sk.y-minY)/cellSize);
var key=gx+'_'+gy;
if(!cells[key])cells[key]={sockets:[],cx:0,cy:0};
cells[key].sockets.push(sk);
cells[key].cx+=sk.x;cells[key].cy+=sk.y;
});
// Build groups: merge small cells, split large cells
var groups=[];
Object.keys(cells).forEach(function(k){
var cell=cells[k];
cell.cx/=cell.sockets.length;cell.cy/=cell.sockets.length;
// If cell has too many sockets, split into subgroups
if(cell.sockets.length>maxPerGroup){
// Sort within cell by position
cell.sockets.sort(function(a,b){return (a.y-b.y)*10000+(a.x-b.x);});
for(var i=0;i<cell.sockets.length;i+=maxPerGroup){
groups.push(cell.sockets.slice(i,i+maxPerGroup));
}
}else{
groups.push(cell.sockets.slice());
}
});
// Merge tiny groups (1-2 sockets) with nearest group that has room
var merged=true;
while(merged){
merged=false;
for(var i=groups.length-1;i>=0;i--){
if(groups[i].length<2&&groups.length>1){
// Find nearest group with room
var cxi=0,cyi=0;groups[i].forEach(function(s){cxi+=s.x;cyi+=s.y;});
cxi/=groups[i].length;cyi/=groups[i].length;
var bestJ=-1,bestD=Infinity;
for(var j=0;j<groups.length;j++){
if(j===i)continue;
if(groups[j].length+groups[i].length>maxPerGroup)continue;
var cxj=0,cyj=0;groups[j].forEach(function(s){cxj+=s.x;cyj+=s.y;});
cxj/=groups[j].length;cyj/=groups[j].length;
var d=Math.sqrt((cxi-cxj)**2+(cyi-cyj)**2);
if(d<bestD){bestD=d;bestJ=j;}
}
if(bestJ>=0){
groups[bestJ]=groups[bestJ].concat(groups[i]);
groups.splice(i,1);merged=true;
}
}
}
}
// Sort groups by position (top-left first)
groups.sort(function(a,b){
var ca={x:0,y:0},cb={x:0,y:0};
a.forEach(function(s){ca.x+=s.x;ca.y+=s.y;});ca.x/=a.length;ca.y/=a.length;
b.forEach(function(s){cb.x+=s.x;cb.y+=s.y;});cb.x/=b.length;cb.y/=b.length;
return (ca.y-cb.y)*0.01+(ca.x-cb.x);
});
return groups;
}

function executeSelectionLoop(){
svU();
var selSk=(multiSel.elSockets||[]).slice();
if(selSk.length===0){alert('No sockets selected.');return;}
var dbRadio=document.querySelector('.slDbRadio:checked');
if(!dbRadio){alert('Select a target DB.');return;}
var targetDB=EL_DBS.find(function(d){return String(d.id)===String(dbRadio.value)||d.id==dbRadio.value;});
if(!targetDB&&EL_DBS.length>0){targetDB=EL_DBS[0];} // Fallback to first DB
if(!targetDB){alert('No DB panels placed. Place a DB first.');return;}
var maxPts=parseInt(document.getElementById('slMaxPts')?.value)||6;
var maxW=parseInt(document.getElementById('slMaxW')?.value)||3000;
var maxLtPts=parseInt(document.getElementById('slMaxLtPts')?.value)||8;
var autoBalance=document.getElementById('slAutoBalance')?.checked!==false;
var sepLtPwr=document.getElementById('slSepLtPwr')?.checked;
var clearExisting=document.getElementById('slClearExisting')?.checked;
var drawLoops=document.getElementById('slDrawLoops')?.checked!==false;
var groupMode=document.querySelector('input[name="slGroup"]:checked')?.value||'cluster';

// Clear existing circuit assignments from selected sockets
if(clearExisting){
selSk.forEach(function(sk){
EL_CIRCUITS.forEach(function(ckt){
var idx=ckt.sockets.indexOf(sk.id);
if(idx>=0){ckt.sockets.splice(idx,1);ckt.totalWatts-=(sk.watts||100);}
});
sk._circuit=null;sk._phase=null;sk._dbTag=null;
});
EL_CIRCUITS=EL_CIRCUITS.filter(function(c){return c.sockets.length>0;});
}
// Remove already-assigned sockets
if(!clearExisting){
selSk=selSk.filter(function(sk){return !sk._circuit;});
if(selSk.length===0){alert('All selected sockets already assigned.\nCheck "Clear existing" to reassign.');return;}
}
// Separate light vs power
var lightSk=[];var pwrSk=[];
selSk.forEach(function(sk){if(LIGHT_DB[sk.skType])lightSk.push(sk);else pwrSk.push(sk);});

// ── GROUPING/SORTING based on mode ──
function sortArr(arr){
if(groupMode==='proximity'){
arr.sort(function(a,b){
return Math.sqrt((a.x-targetDB.x)**2+(a.y-targetDB.y)**2)-Math.sqrt((b.x-targetDB.x)**2+(b.y-targetDB.y)**2);
});
}else if(groupMode==='rowcol'){
arr.sort(function(a,b){
var rowA=Math.round(a.y/80),rowB=Math.round(b.y/80); // 80px row bands
if(rowA!==rowB)return rowA-rowB;
return a.x-b.x;
});
}
// cluster mode: don't sort, use _slClusterSockets
}

// ── Create circuits from an array of sockets ──
function createCktsFromArr(arr,maxP,maxWatts,sysKey,isLight){
if(arr.length===0)return[];
var dbInfo=DB_DB[targetDB.dbType]||{};
var cktBase=EL_CIRCUITS.filter(function(c){return c.dbId===targetDB.id;}).length;
var createdCkts=[];

if(groupMode==='cluster'){
// Use spatial clustering
var clusters=_slClusterSockets(arr,maxP);
clusters.forEach(function(grp){
// Within each cluster sort by position
grp.sort(function(a,b){return (a.y-b.y)*10000+(a.x-b.x);});
// Split cluster if still over max or over watt limit
var subGrp=[];var subW=0;
grp.forEach(function(sk){
var w=sk.watts||(SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType]||{}).watts||100;
if(subGrp.length>=maxP||(subW+w>maxWatts&&subGrp.length>0)){
cktBase++;
var ckt=_slMakeCkt(cktBase,targetDB,autoBalance,sysKey,isLight,drawLoops);
subGrp.forEach(function(s){ckt.sockets.push(s.id);ckt.totalWatts+=(s.watts||100);s._phase=ckt.phase;s._dbTag=targetDB.tag;});
EL_CIRCUITS.push(ckt);createdCkts.push(ckt);
subGrp=[];subW=0;
}
subGrp.push(sk);subW+=w;
});
if(subGrp.length>0){
cktBase++;
var ckt=_slMakeCkt(cktBase,targetDB,autoBalance,sysKey,isLight,drawLoops);
subGrp.forEach(function(s){ckt.sockets.push(s.id);ckt.totalWatts+=(s.watts||100);s._phase=ckt.phase;s._dbTag=targetDB.tag;});
EL_CIRCUITS.push(ckt);createdCkts.push(ckt);
}
});
}else{
// Proximity or Row-by-row: sort then chunk
sortArr(arr);
var curCkt=null;var curW2=0;var curPts=0;
arr.forEach(function(sk){
var w=sk.watts||(SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType]||{}).watts||100;
if(!curCkt||curW2+w>maxWatts||curPts>=maxP){
cktBase++;
curCkt=_slMakeCkt(cktBase,targetDB,autoBalance,sysKey,isLight,drawLoops);
EL_CIRCUITS.push(curCkt);createdCkts.push(curCkt);
curW2=0;curPts=0;
}
curCkt.sockets.push(sk.id);curCkt.totalWatts+=w;
sk._phase=curCkt.phase;sk._dbTag=targetDB.tag;
curW2+=w;curPts++;
});
}
return createdCkts;
}

var allCreated=[];
if(sepLtPwr&&lightSk.length>0&&pwrSk.length>0){
allCreated=allCreated.concat(createCktsFromArr(pwrSk,maxPts,maxW,targetDB.sys,false));
allCreated=allCreated.concat(createCktsFromArr(lightSk,maxLtPts,maxW,'LTG',true));
}else{
allCreated=createCktsFromArr(pwrSk.concat(lightSk),maxPts,maxW,targetDB.sys,lightSk.length>pwrSk.length);
}
// Recalculate tags
_recalcLoopTags(targetDB.id);
EL_CIRCUITS.forEach(function(ckt){
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk)sk._circuit=ckt.loopTag;
});
});
draw();
document.getElementById('selLoopPop')?.remove();

// ── DETAILED POST-LOOP SUMMARY with per-circuit load ──
var ld=recalcDBLoad(targetDB);var dbInfo2=DB_DB[targetDB.dbType]||{};
var is3P2=dbInfo2.type==='TPN'||dbInfo2.type==='ETPN';
var mx2=is3P2?(dbInfo2.ways||8)*3:(dbInfo2.ways||8);
var sumPop=document.createElement('div');sumPop.id='slSummaryPop';
sumPop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1000003;background:#fff;border:2px solid #4CAF50;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);font-family:Outfit;width:520px;max-height:85vh;overflow-y:auto';
var sh='<div style="background:linear-gradient(135deg,#2E7D32,#43A047);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
sh+='<div><span style="font-weight:800;font-size:1rem">\u2705 '+allCreated.length+' Circuits Created</span><br>';
sh+='<span style="font-size:0.62rem;opacity:0.85">'+selSk.length+' sockets \u2192 '+targetDB.tag+' | Grouping: '+groupMode+'</span></div>';
sh+='<button onclick="this.closest(\'#slSummaryPop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 12px;cursor:pointer;font-weight:700">\u2715</button></div>';
sh+='<div style="padding:12px 16px">';
// DB status cards
sh+='<div style="display:flex;gap:8px;margin-bottom:10px">';
var capCol=ld.usedWays>mx2?'#C62828':'#2E7D32';
sh+='<div style="flex:1;background:#E8F5E9;border:2px solid '+capCol+';border-radius:8px;padding:6px;text-align:center"><div style="font-size:0.6rem;color:#666">MCBs Used</div><div style="font-size:1rem;font-weight:800;color:'+capCol+'">'+ld.usedWays+'/'+mx2+'</div></div>';
sh+='<div style="flex:1;background:#FFF3E0;border-radius:8px;padding:6px;text-align:center"><div style="font-size:0.6rem;color:#666">Total Load</div><div style="font-size:1rem;font-weight:800;color:#E65100">'+(ld.totalW/1000).toFixed(1)+'kW</div></div>';
sh+='<div style="flex:1;background:#E3F2FD;border-radius:8px;padding:6px;text-align:center"><div style="font-size:0.6rem;color:#666">Spare Ways</div><div style="font-size:1rem;font-weight:800;color:#1565C0">'+Math.max(0,mx2-ld.usedWays)+'</div></div>';
sh+='</div>';
if(ld.usedWays>mx2){
sh+='<div style="padding:6px;background:#FFEBEE;border:1px solid #C62828;border-radius:6px;color:#C62828;font-weight:700;font-size:0.72rem;margin-bottom:8px">\u26A0 DB OVER CAPACITY! Need '+(ld.usedWays-mx2)+' more MCB slots. Consider reassigning circuits to another DB.</div>';
}
// Circuit detail table
sh+='<div style="font-weight:700;font-size:0.72rem;color:#333;margin-bottom:4px">\u{1F4CB} Circuit Breakdown:</div>';
sh+='<table style="width:100%;border-collapse:collapse;font-size:0.62rem">';
sh+='<thead><tr style="background:#2E7D32;color:#fff">';
sh+='<th style="padding:4px;border:1px solid #1B5E20">Circuit</th>';
sh+='<th style="padding:4px;border:1px solid #1B5E20">Phase</th>';
sh+='<th style="padding:4px;border:1px solid #1B5E20">Pts</th>';
sh+='<th style="padding:4px;border:1px solid #1B5E20">Load (W)</th>';
sh+='<th style="padding:4px;border:1px solid #1B5E20">MCB</th>';
sh+='<th style="padding:4px;border:1px solid #1B5E20">Wire</th>';
sh+='</tr></thead><tbody>';
allCreated.forEach(function(ckt,i){
var phC=ckt.phase==='R'?'#C62828':ckt.phase==='Y'?'#F9A825':'#1565C0';
var overW=ckt.totalWatts>3000;
sh+='<tr style="background:'+(i%2===0?'#f9f9f9':'#fff')+'">';
sh+='<td style="padding:3px 5px;border:1px solid #eee;font-weight:700;color:#1A237E">'+ckt.loopTag+'</td>';
sh+='<td style="padding:3px;border:1px solid #eee;text-align:center;font-weight:700;color:'+phC+'">'+ckt.phase+'</td>';
sh+='<td style="padding:3px;border:1px solid #eee;text-align:center;font-weight:700">'+ckt.sockets.length+'</td>';
sh+='<td style="padding:3px;border:1px solid #eee;text-align:center;font-weight:700;color:'+(overW?'#C62828':'#333')+'">'+ckt.totalWatts+'W'+(overW?' \u26A0':'')+'</td>';
var mcbInfo=MCB_DB?.[ckt.mcb]||{};
sh+='<td style="padding:3px;border:1px solid #eee;text-align:center">'+(mcbInfo.rating||(ckt.mcb?.includes('10')?'10':'16'))+'A</td>';
var wireInfo=CABLE_DB?.[ckt.wire]||{};
sh+='<td style="padding:3px;border:1px solid #eee;font-size:0.56rem">'+(wireInfo.name||ckt.wire)+'</td>';
sh+='</tr>';
});
sh+='</tbody></table>';
// Action buttons
sh+='<div style="display:flex;gap:6px;margin-top:10px">';
sh+='<button onclick="this.closest(\'#slSummaryPop\').remove()" style="flex:2;padding:10px;background:#4CAF50;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:700;font-size:0.8rem">\u2705 Done</button>';
sh+='<button onclick="this.closest(\'#slSummaryPop\').remove();showCircuitReassignManager()" style="flex:1;padding:10px;background:#0D47A1;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:700;font-size:0.68rem">\u{1F500} Reassign</button>';
sh+='<button onclick="this.closest(\'#slSummaryPop\').remove();showCircuitManager()" style="flex:1;padding:10px;background:#FF9800;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:700;font-size:0.68rem">\u{1F4CB} Full Mgr</button>';
sh+='</div></div>';
sumPop.innerHTML=sh;document.body.appendChild(sumPop);
multiSel.elSockets=[];
document.getElementById('cMode').textContent='\u2705 '+allCreated.length+' circuits created on '+targetDB.tag+' | Each circuit has load shown';
}

function _slMakeCkt(cktBase,targetDB,autoBalance,sysKey,isLight,drawLoops){
var phase=autoBalance?(['R','Y','B'][(cktBase-1)%3]):'R';
return{
id:'CKT_'+Date.now()+'_'+cktBase+'_'+Math.random().toString(36).substr(2,4),
dbId:targetDB.id,dbTag:targetDB.tag,sys:sysKey||targetDB.sys,phase:phase,
cktNo:cktBase,phaseNo:0,
sockets:[],totalWatts:0,
mcb:'SPN_'+(isLight?'10':'16'),
wire:isLight?'FR_1.5':'FR_2.5',
conduit:'CD_20',wireStyle:'arc',
loopTag:'',_homeRunWaypoints:[]
};
}

// Quick Selection Loop — uses global settings + selected/nearest DB
function quickSelectionLoop(){
var selSk=(multiSel.elSockets||[]).slice();
if(selSk.length===0){alert('No sockets selected.\n\nWorkflow:\n1. Cross-window drag to select sockets\n2. Ctrl+Click to add/remove more\n3. (Optional) Click a DB on canvas to target it\n4. Shift+L = Instant loop with your Loop Settings');return;}
if(EL_DBS.length===0){alert('Place a DB first.');return;}
svU();
// Use selected DB if available, else find nearest
var targetDB=window._selDB||null;
if(!targetDB){
var cx2=0,cy2=0;selSk.forEach(function(s){cx2+=s.x;cy2+=s.y;});
cx2/=selSk.length;cy2/=selSk.length;
var nearDist=Infinity;
EL_DBS.forEach(function(db){
var d=Math.sqrt((cx2-db.x)**2+(cy2-db.y)**2);
if(d<nearDist){nearDist=d;targetDB=db;}
});
}
// Separate light vs power if setting enabled
var lightSk=[];var pwrSk=[];
selSk.forEach(function(sk){
if(sk._circuit)return; // skip already assigned
if(LIGHT_DB[sk.skType])lightSk.push(sk);else pwrSk.push(sk);
});
var totalUnassigned=lightSk.length+pwrSk.length;
if(totalUnassigned===0){alert('All selected sockets already assigned.\nUse Selection Loop (L) with "Clear existing" option to reassign.');return;}

// Use global loop settings
var maxPwrPts=_loopMaxPwrPts;var maxLtPts=_loopMaxLtPts;var maxW=_loopMaxWatts;
var autoBalance=_loopAutoBalance;var drawLoops=_loopDrawWires;
var groupMode=_loopGroupMode;

function makeGroups(arr,maxP){
if(groupMode==='cluster')return _slClusterSockets(arr,maxP);
if(groupMode==='rowcol'){
arr.sort(function(a,b){var rA=Math.round(a.y/80),rB=Math.round(b.y/80);if(rA!==rB)return rA-rB;return a.x-b.x;});
}else{// proximity
arr.sort(function(a,b){return Math.sqrt((a.x-targetDB.x)**2+(a.y-targetDB.y)**2)-Math.sqrt((b.x-targetDB.x)**2+(b.y-targetDB.y)**2);});
}
var grps=[];for(var i=0;i<arr.length;i+=maxP)grps.push(arr.slice(i,i+maxP));
return grps;
}

function createFromArr(arr,maxP,isLight){
if(arr.length===0)return 0;
var cktBase=EL_CIRCUITS.filter(function(c){return c.dbId===targetDB.id;}).length;
var created=0;
var groups=makeGroups(arr,maxP);
groups.forEach(function(grp){
grp.sort(function(a,b){return (a.y-b.y)*10000+(a.x-b.x);});
var subGrp=[];var subW=0;
grp.forEach(function(sk){
var w=sk.watts||(SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType]||{}).watts||100;
if(subGrp.length>=maxP||(subW+w>maxW&&subGrp.length>0)){
cktBase++;created++;
var phase=autoBalance?(['R','Y','B'][(cktBase-1)%3]):'R';
var ckt={id:'CKT_'+Date.now()+'_'+cktBase+'_'+Math.random().toString(36).substr(2,4),
dbId:targetDB.id,dbTag:targetDB.tag,sys:isLight?'LTG':targetDB.sys,phase:phase,
cktNo:cktBase,phaseNo:0,sockets:[],totalWatts:0,
mcb:'SPN_'+(isLight?'10':'16'),wire:isLight?'FR_1.5':'FR_2.5',conduit:'CD_20',
wireStyle:'arc',loopTag:'',_homeRunWaypoints:[]};
subGrp.forEach(function(s){ckt.sockets.push(s.id);ckt.totalWatts+=(s.watts||100);s._phase=ckt.phase;s._dbTag=targetDB.tag;});
EL_CIRCUITS.push(ckt);
subGrp=[];subW=0;
}
subGrp.push(sk);subW+=w;
});
if(subGrp.length>0){
cktBase++;created++;
var phase=autoBalance?(['R','Y','B'][(cktBase-1)%3]):'R';
var ckt={id:'CKT_'+Date.now()+'_'+cktBase+'_'+Math.random().toString(36).substr(2,4),
dbId:targetDB.id,dbTag:targetDB.tag,sys:isLight?'LTG':targetDB.sys,phase:phase,
cktNo:cktBase,phaseNo:0,sockets:[],totalWatts:0,
mcb:'SPN_'+(isLight?'10':'16'),wire:isLight?'FR_1.5':'FR_2.5',conduit:'CD_20',
wireStyle:'arc',loopTag:'',_homeRunWaypoints:[]};
subGrp.forEach(function(s){ckt.sockets.push(s.id);ckt.totalWatts+=(s.watts||100);s._phase=ckt.phase;s._dbTag=targetDB.tag;});
EL_CIRCUITS.push(ckt);
}
});
return created;
}

var totalCreated=0;
if(_loopSepLtPwr&&lightSk.length>0&&pwrSk.length>0){
totalCreated+=createFromArr(pwrSk,maxPwrPts,false);
totalCreated+=createFromArr(lightSk,maxLtPts,true);
}else{
var allSk=pwrSk.concat(lightSk);
var isLt=lightSk.length>pwrSk.length;
totalCreated+=createFromArr(allSk,isLt?maxLtPts:maxPwrPts,isLt);
}
_recalcLoopTags(targetDB.id);
EL_CIRCUITS.forEach(function(ckt){
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk)sk._circuit=ckt.loopTag;
});
});
draw();multiSel.elSockets=[];
var pwrInfo=pwrSk.length>0?pwrSk.length+'pwr(max'+maxPwrPts+')':'';
var ltInfo=lightSk.length>0?lightSk.length+'lt(max'+maxLtPts+')':'';
document.getElementById('cMode').textContent='\u26A1 Quick Loop: '+totalCreated+' circuits \u2192 '+targetDB.tag+' | '+totalUnassigned+' sockets ['+(pwrInfo+(pwrInfo&&ltInfo?' + ':'')+ltInfo)+'] | '+groupMode+' mode';
}

// ═══ EXECUTE AUTO-LOOP — Proximity-based intelligent circuit assignment ═══
function executeAutoLoop(){
svU();
var clearExisting=document.getElementById('alClearExisting')?.checked!==false;
var useProximity=document.getElementById('alProximity')?.checked!==false;
var autoBalance=document.getElementById('alAutoBalance')?.checked!==false;
var sepLtPwr=document.getElementById('alSepLtPwr')?.checked!==false;
var maxPts=parseInt(document.getElementById('alMaxPts')?.value)||6;
var maxLtPts=parseInt(document.getElementById('alMaxLtPts')?.value)||8;
var wireStyle=document.getElementById('alWireStyle')?.value||'arc';

if(clearExisting){
EL_CIRCUITS=[];
EL_SOCKETS.forEach(function(s){s._circuit=null;s._phase=null;s._dbTag=null;});
}

// Separate sockets by type
var lightSockets=[];var powerSockets=[];
EL_SOCKETS.forEach(function(sk){
if(sk._circuit)return; // skip already assigned
var isLight=!!LIGHT_DB[sk.skType];
if(isLight)lightSockets.push(sk);else powerSockets.push(sk);
});

// For each DB, find nearest unassigned sockets
function assignSocketsToDB(sockets,db,maxPerCkt,sysKey){
if(sockets.length===0)return;
var dbInfo=DB_DB[db.dbType]||{};
var sysInfo=ELEC_SYS[sysKey||db.sys]||{};
var maxW=sysInfo.maxPerCkt||3000;

// Sort by distance to DB (proximity)
if(useProximity){
sockets.sort(function(a,b){
var da=Math.sqrt((a.x-db.x)**2+(a.y-db.y)**2);
var db2=Math.sqrt((b.x-db.x)**2+(b.y-db.y)**2);
return da-db2;
});
}else{
sockets.sort(function(a,b){return (a.y-b.y)*1000+(a.x-b.x);});
}

// Create circuits with proximity-optimized grouping
var curCkt=null;var curW=0;var curPts=0;
var cktCount=EL_CIRCUITS.filter(function(c){return c.dbId==db.id;}).length;

sockets.forEach(function(sk){
var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType];
var w=sk.watts||(info?.watts)||100;

if(!curCkt||curW+w>maxW||curPts>=maxPerCkt){
cktCount++;
var phase=autoBalance?(['R','Y','B'][(cktCount-1)%3]):'R';
curCkt={
id:'CKT_'+Date.now()+'_'+cktCount+'_'+Math.random().toString(36).substr(2,4),
dbId:db.id,dbTag:db.tag,sys:sysKey||db.sys,phase:phase,
cktNo:cktCount,phaseNo:0,
sockets:[],totalWatts:0,
mcb:'SPN_'+(maxPerCkt<=6?'16':'20'),
wire:maxPerCkt<=6?'FR_2.5':'FR_1.5',
conduit:'CD_20',wireStyle:wireStyle,
loopTag:'',_homeRunWaypoints:[]
};
EL_CIRCUITS.push(curCkt);
curW=0;curPts=0;
}
curCkt.sockets.push(sk.id);
curCkt.totalWatts+=w;
sk._phase=curCkt.phase;sk._dbTag=db.tag;
curW+=w;curPts++;
});
}

// Assign sockets to nearest DB based on proximity
if(EL_DBS.length===1){
// Single DB — all go there
var db=EL_DBS[0];
if(sepLtPwr){
assignSocketsToDB(powerSockets,db,maxPts,db.sys);
assignSocketsToDB(lightSockets,db,maxLtPts,'LTG');
}else{
var allSk=powerSockets.concat(lightSockets);
assignSocketsToDB(allSk,db,maxPts,db.sys);
}
}else{
// Multiple DBs — assign each socket to nearest DB
var dbGroups={};EL_DBS.forEach(function(d){dbGroups[d.id]={pwr:[],lt:[]};});
powerSockets.forEach(function(sk){
var nearDB=null;var nearDist=Infinity;
EL_DBS.forEach(function(d){
var dist=Math.sqrt((sk.x-d.x)**2+(sk.y-d.y)**2);
if(dist<nearDist){nearDist=dist;nearDB=d;}
});
if(nearDB)dbGroups[nearDB.id].pwr.push(sk);
});
lightSockets.forEach(function(sk){
var nearDB=null;var nearDist=Infinity;
EL_DBS.forEach(function(d){
var dist=Math.sqrt((sk.x-d.x)**2+(sk.y-d.y)**2);
if(dist<nearDist){nearDist=dist;nearDB=d;}
});
if(nearDB)dbGroups[nearDB.id].lt.push(sk);
});
EL_DBS.forEach(function(db){
var g=dbGroups[db.id];
if(sepLtPwr){
assignSocketsToDB(g.pwr,db,maxPts,db.sys);
assignSocketsToDB(g.lt,db,maxLtPts,'LTG');
}else{
assignSocketsToDB(g.pwr.concat(g.lt),db,maxPts,db.sys);
}
});
}

// Recalculate loopTags for all DBs (R1/R2/Y1/Y2 format)
EL_DBS.forEach(function(db){_recalcLoopTags(db.id);});

// Update socket _circuit references
EL_CIRCUITS.forEach(function(ckt){
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk)sk._circuit=ckt.loopTag;
});
});

if(typeof _reNumberSockets==='function')_reNumberSockets();
draw();
// Summary
var summary='\u26A1 Auto-Loop Complete: '+EL_CIRCUITS.length+' circuits created\n\n';
EL_DBS.forEach(function(db){
var dbCkts=EL_CIRCUITS.filter(function(c){return c.dbId==db.id;});
var dbInfo=DB_DB[db.dbType]||{};
var is3P=dbInfo.type==='TPN'||dbInfo.type==='ETPN';
var maxMCBs=is3P?(dbInfo.ways||8)*3:(dbInfo.ways||8);
var totalW=dbCkts.reduce(function(s,c){return s+c.totalWatts;},0);
summary+=db.tag+': '+dbCkts.length+'/'+maxMCBs+' MCBs used | '+totalW+'W total';
if(dbCkts.length>maxMCBs)summary+=' \u26A0 OVER CAPACITY!';
summary+='\n';
});
document.getElementById('cMode').textContent='\u26A1 Auto-Loop: '+EL_CIRCUITS.length+' circuits | '+EL_SOCKETS.filter(function(s){return s._circuit;}).length+'/'+EL_SOCKETS.length+' sockets assigned';
alert(summary+'\nYou can now manually edit circuits:\n\u2022 Click socket \u2192 Quick Actions \u2192 Circuit\n\u2022 Click circuit in DB Properties to add/remove sockets');
}

// ─── AUTO-BALANCE R/Y/B ═══
function autoBalancePhases(){
if(EL_CIRCUITS.length===0){autoLoopCircuits();return;}
svU();
var dbCkts={};
EL_CIRCUITS.forEach(function(c){
if(!dbCkts[c.dbId])dbCkts[c.dbId]=[];
dbCkts[c.dbId].push(c);
});
var summaryParts=[];
Object.keys(dbCkts).forEach(function(dbId){
var ckts=dbCkts[dbId];
ckts.sort(function(a,b){return b.totalWatts-a.totalWatts;});
var phaseLoad={R:0,Y:0,B:0};
ckts.forEach(function(c){
var minPhase='R';
if(phaseLoad.Y<phaseLoad[minPhase])minPhase='Y';
if(phaseLoad.B<phaseLoad[minPhase])minPhase='B';
c.phase=minPhase;
phaseLoad[minPhase]+=c.totalWatts;
c.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid||s.id+'_'+c.sys==sid;});
if(sk){sk._phase=minPhase;}
});
});
_recalcLoopTags(dbId);
var db=EL_DBS.find(function(d){return d.id==dbId;});
var dbTag=db?db.tag:'DB';
summaryParts.push(dbTag+': R='+phaseLoad.R+'W Y='+phaseLoad.Y+'W B='+phaseLoad.B+'W ('+ckts.length+' ckts)');
});
draw();
var totalW=EL_CIRCUITS.reduce(function(s,c){return s+c.totalWatts;},0);
document.getElementById('cMode').textContent='\u2696 Balanced '+EL_CIRCUITS.length+' circuits | '+totalW+'W | '+summaryParts.join(' | ');
}

// ─── DB SCHEDULE POPUP — BRANCH PANEL FORMAT ═══
function showDBSchedule(){
var pop=document.createElement('div');
pop.style.cssText='position:fixed;top:2%;left:2%;width:96%;height:96%;background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);z-index:10001;overflow-y:auto;padding:0;';
var h='<div style="background:linear-gradient(135deg,#1A237E,#283593);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center;">';
var _dbSchRev=typeof _boqRevision!=='undefined'?_boqRevision:'R0';
h+='<span style="font-weight:700;font-size:0.95rem;">⚡ Distribution Board Schedule — Branch Panel Format <span style="font-size:0.65rem;opacity:0.8;margin-left:8px">Rev: '+_dbSchRev+'</span></span>';
h+='<div><button onclick="autoLoopCircuits();this.parentElement.parentElement.parentElement.remove();showDBSchedule();" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-size:0.7rem;margin-right:4px;">🔄 Re-Loop</button>';
h+='<button onclick="autoBalancePhases();this.parentElement.parentElement.parentElement.remove();showDBSchedule();" style="background:#FF9800;color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-size:0.7rem;font-weight:700;margin-right:4px;">⚖ Auto-Balance</button>';
h+='<button onclick="showCableCapacityCalc()" style="background:#795548;color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-size:0.7rem;margin-right:4px;">📐 Cable Guide</button>';
h+='<button onclick="exportDBSchedulePDF()" style="background:#4CAF50;color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-size:0.7rem;margin-right:4px;">📄 PDF</button>';
h+='<button onclick="this.parentElement.parentElement.parentElement.remove();showDBSLD()" style="background:#1A237E;color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-size:0.7rem;font-weight:700;margin-right:4px;">📐 SLD</button>';
h+='<button onclick="this.parentElement.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700;">✕</button></div></div>';
h+='<div style="padding:16px;">';
// Summary cards
var totalW=EL_CIRCUITS.reduce(function(s,c){return s+(c.totalWatts||0);},0);
h+='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-bottom:14px;">';
h+='<div style="background:#E8EAF6;padding:8px;border-radius:6px;text-align:center"><div style="font-size:0.6rem;color:#666">Total DBs</div><div style="font-weight:700;font-size:1.1rem;color:#1A237E">'+EL_DBS.length+'</div></div>';
h+='<div style="background:#E8F5E9;padding:8px;border-radius:6px;text-align:center"><div style="font-size:0.6rem;color:#666">Circuits</div><div style="font-weight:700;font-size:1.1rem;color:#2E7D32">'+EL_CIRCUITS.length+'</div></div>';
h+='<div style="background:#FFF3E0;padding:8px;border-radius:6px;text-align:center"><div style="font-size:0.6rem;color:#666">Total Connected</div><div style="font-weight:700;font-size:1.1rem;color:#E65100">'+totalW+'W</div></div>';
h+='<div style="background:#FCE4EC;padding:8px;border-radius:6px;text-align:center"><div style="font-size:0.6rem;color:#666">Sockets</div><div style="font-weight:700;font-size:1.1rem;color:#C62828">'+EL_SOCKETS.length+'</div></div></div>';

// Per-DB schedule in Branch Panel format
if(EL_DBS.length===0){
h+='<div style="text-align:center;padding:40px;color:#999">No Distribution Boards placed yet. Place DBs using the ⚡ELEC toolbar, then use 🔄Loop to create circuits.</div>';
}
EL_DBS.forEach(function(db){
var sysInfo=ELEC_SYS[db.sys];
var col=sysInfo?.col||'#333';
var ckts=EL_CIRCUITS.filter(function(c){return c.dbId==db.id;});
var phaseLoad={A:0,B:0,C:0};// A=R, B=Y, C=B
ckts.forEach(function(c){
var ph=c.phase==='R'?'A':c.phase==='Y'?'B':'C';
phaseLoad[ph]=(phaseLoad[ph]||0)+(c.totalWatts||0);
});
var dbInfo=DB_DB[db.dbType];
var totalWays=dbInfo?.ways||12;
var voltage=dbInfo?.voltage||415;
var usedWays=ckts.length;
var spareWays=totalWays-usedWays;

// Branch Panel header — Revit format with A.I.C. Rating, Mains Type, Notes
h+='<div style="border:2px solid '+col+';border-radius:8px;margin-bottom:16px;overflow:hidden">';
h+='<div style="background:'+col+';color:#fff;padding:8px 12px">';
h+='<div style="font-weight:700;font-size:1rem">Branch Panel: '+db.tag+'</div>';
// Row 1: Location, Volts, A.I.C. Rating
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;font-size:0.65rem;margin-top:6px">';
h+='<div><span style="opacity:0.7">Location:</span> '+(db._location||'')+'</div>';
h+='<div><span style="opacity:0.7">Volts:</span> '+(dbInfo?.phase==='3P'?'3P/4 Wire':'1P/2 Wire')+'</div>';
h+='<div><span style="opacity:0.7">A.I.C. Rating:</span> '+(db._aicRating||'')+'</div>';
h+='</div>';
// Row 2: Supply From, Phases, Mains Type
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;font-size:0.65rem;margin-top:4px">';
h+='<div><span style="opacity:0.7">Supply From:</span> '+(db._supplyFrom||'')+'</div>';
h+='<div><span style="opacity:0.7">Phases:</span> '+(dbInfo?.phase==='3P'?'3':'1')+'</div>';
h+='<div><span style="opacity:0.7">Mains Type:</span> '+(db._mainsType||'')+'</div>';
h+='</div>';
// Row 3: Mounting, Wires, Mains Rating
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;font-size:0.65rem;margin-top:4px">';
h+='<div><span style="opacity:0.7">Mounting:</span> Surface</div>';
h+='<div><span style="opacity:0.7">Wires:</span> '+(dbInfo?.phase==='3P'?'4':'2')+'</div>';
h+='<div><span style="opacity:0.7">Mains Rating:</span> '+(dbInfo?.incomerRating||db._incRating||'100 A')+'</div>';
h+='</div>';
// Row 4: Enclosure, MCB Rating
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;font-size:0.65rem;margin-top:4px">';
h+='<div><span style="opacity:0.7">Enclosure:</span> Type 1</div>';
h+='<div></div>';
h+='<div><span style="opacity:0.7">MCB Rating:</span> '+(dbInfo?.incomerRating||'100 A')+'</div>';
h+='</div>';
h+='</div>';
// Notes section
h+='<div style="background:#fafafa;padding:4px 12px;border-bottom:1px solid #eee;font-size:0.6rem;color:#666"><b>Notes:</b> '+(db._notes||'')+'</div>';

// Incomer details block
var lgdInfo=dbInfo?.legrand;
h+='<div style="padding:6px 12px;background:#ECEFF1;border-bottom:1px solid #ccc;font-size:0.6rem;display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px">';
h+='<div><b>Incomer:</b> '+(dbInfo?.incomerType||'MCCB')+' '+(dbInfo?.incomerRating||db._incRating||'100A')+'</div>';
h+='<div><b>Busbar:</b> '+(dbInfo?.phase==='3P'?'R-Y-B-N':'L-N')+' + E</div>';
h+='<div><b>Series:</b> '+(lgdInfo?.series||'Legrand')+'</div>';
h+='<div><b>Enclosure:</b> '+(lgdInfo?(lgdInfo.w+'×'+lgdInfo.h+'×'+lgdInfo.d+' mm'):'Standard')+'</div>';
h+='</div>';

// Phase balance visualization
var phTotal=phaseLoad.A+phaseLoad.B+phaseLoad.C;
var vPhase=voltage>300?voltage/1.732:voltage;
var phAmps={A:vPhase>0?phaseLoad.A/vPhase:0,B:vPhase>0?phaseLoad.B/vPhase:0,C:vPhase>0?phaseLoad.C/vPhase:0};
var avgLoad=phTotal>0?phTotal/3:0;
var maxDev=Math.max(Math.abs(phaseLoad.A-avgLoad),Math.abs(phaseLoad.B-avgLoad),Math.abs(phaseLoad.C-avgLoad));
var imbalPct=avgLoad>0?((maxDev/avgLoad)*100).toFixed(1):0;
var imbCol=imbalPct<10?'#4CAF50':imbalPct<20?'#FF9800':'#F44336';

h+='<div style="padding:6px 12px;border-bottom:1px solid #ccc">';
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:6px;font-size:0.6rem;margin-bottom:4px">';
h+='<div style="background:#FFEBEE;padding:4px 8px;border-radius:4px;text-align:center"><b style="color:#C62828">Phase A (R)</b><br>'+phaseLoad.A+' W | '+phAmps.A.toFixed(1)+' A</div>';
h+='<div style="background:#FFFDE7;padding:4px 8px;border-radius:4px;text-align:center"><b style="color:#F57F17">Phase B (Y)</b><br>'+phaseLoad.B+' W | '+phAmps.B.toFixed(1)+' A</div>';
h+='<div style="background:#E3F2FD;padding:4px 8px;border-radius:4px;text-align:center"><b style="color:#1565C0">Phase C (B)</b><br>'+phaseLoad.C+' W | '+phAmps.C.toFixed(1)+' A</div>';
h+='<div style="background:#f5f5f5;padding:4px 8px;border-radius:4px;text-align:center"><b style="color:'+imbCol+'">Imbalance</b><br><span style="font-size:1rem;font-weight:700;color:'+imbCol+'">'+imbalPct+'%</span></div>';
h+='</div>';
// Visual bar
if(phTotal>0){
h+='<div style="display:flex;height:6px;border-radius:3px;overflow:hidden">';
h+='<div style="width:'+(phaseLoad.A/phTotal*100)+'%;background:#F44336" title="A(R): '+phaseLoad.A+'W"></div>';
h+='<div style="width:'+(phaseLoad.B/phTotal*100)+'%;background:#FFC107" title="B(Y): '+phaseLoad.B+'W"></div>';
h+='<div style="width:'+(phaseLoad.C/phTotal*100)+'%;background:#2196F3" title="C(B): '+phaseLoad.C+'W"></div>';
h+='</div>';
}
h+='</div>';

// Professional single-row-per-circuit table
h+='<div style="padding:8px;font-size:0.6rem">';
h+='<table style="width:100%;border-collapse:collapse;border:2px solid #1A237E">';
h+='<tr style="background:#1A237E;color:#fff;font-weight:700;text-align:center">';
h+='<td style="padding:4px 3px;border:1px solid #283593;width:3%">Ckt</td>';
h+='<td style="padding:4px 3px;border:1px solid #283593;width:22%">Circuit Description</td>';
h+='<td style="padding:4px 3px;border:1px solid #283593;width:4%">Phase</td>';
h+='<td style="padding:4px 3px;border:1px solid #283593;width:4%">Poles</td>';
h+='<td style="padding:4px 3px;border:1px solid #283593;width:5%">MCB (A)</td>';
h+='<td style="padding:4px 3px;border:1px solid #283593;width:7%">Wire Size</td>';
h+='<td style="padding:4px 3px;border:1px solid #283593;width:7%">Conn. Load</td>';
h+='<td style="padding:4px 3px;border:1px solid #283593;width:4%">DF%</td>';
h+='<td style="padding:4px 3px;border:1px solid #283593;width:7%">After Div.</td>';
h+='<td style="padding:4px 3px;border:1px solid #283593;width:8%;background:#C62828">A(R) VA</td>';
h+='<td style="padding:4px 3px;border:1px solid #283593;width:8%;background:#F57F17">B(Y) VA</td>';
h+='<td style="padding:4px 3px;border:1px solid #283593;width:8%;background:#1565C0">C(B) VA</td>';
h+='<td style="padding:4px 3px;border:1px solid #283593;width:13%">Remarks</td>';
h+='</tr>';

// Per-circuit rows
var subPhLoad={A:0,B:0,C:0};var subConn=0;var subDiv=0;
ckts.forEach(function(c,ci){
var ph=c.phase==='R'?'A':c.phase==='Y'?'B':'C';
var phCol=c.phase==='R'?'#C62828':c.phase==='Y'?'#F57F17':'#1565C0';
var mcbInfo=MCB_DB[c.mcb];var mcbName=mcbInfo?mcbInfo.name:(c.mcb||'');
var wireInfo=CABLE_DB[c.wire];var wireName=wireInfo?wireInfo.name:(c.wire||'');
var df=c._diversity||1.0;var dfPct=Math.round(df*100);
var afterDiv=Math.round((c.totalWatts||0)*df);
// Build description from socket types
var typeCounts={};
(c.sockets||[]).forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk){var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType];var nm=info?info.desc:(sk.skType||'Socket');if(!typeCounts[nm])typeCounts[nm]=0;typeCounts[nm]++;}
});
var descParts=[];Object.keys(typeCounts).forEach(function(nm){descParts.push(typeCounts[nm]+'× '+nm);});
var desc=c.loopTag+' — '+(descParts.length>0?descParts.join(', '):(c.sockets||[]).length+' pts');

var pAV='',pBV='',pCV='';
if(ph==='A'){pAV=afterDiv;subPhLoad.A+=afterDiv;}
if(ph==='B'){pBV=afterDiv;subPhLoad.B+=afterDiv;}
if(ph==='C'){pCV=afterDiv;subPhLoad.C+=afterDiv;}
subConn+=(c.totalWatts||0);subDiv+=afterDiv;

var rowBg=ci%2===0?'#fff':'#F5F5F5';
h+='<tr style="background:'+rowBg+'">';
h+='<td style="padding:3px;border:1px solid #ccc;text-align:center;font-weight:700">'+(c.cktNo||ci+1)+'</td>';
h+='<td style="padding:3px;border:1px solid #ccc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px" title="'+desc+'">'+desc+'</td>';
h+='<td style="padding:3px;border:1px solid #ccc;text-align:center;font-weight:700;color:'+phCol+'">'+c.phase+'</td>';
h+='<td style="padding:3px;border:1px solid #ccc;text-align:center">1</td>';
h+='<td style="padding:3px;border:1px solid #ccc;text-align:center">'+mcbName+'</td>';
h+='<td style="padding:3px;border:1px solid #ccc;text-align:center;font-size:0.55rem">'+wireName+'</td>';
h+='<td style="padding:3px;border:1px solid #ccc;text-align:right">'+(c.totalWatts||0)+' W</td>';
h+='<td style="padding:3px;border:1px solid #ccc;text-align:center">'+dfPct+'%</td>';
h+='<td style="padding:3px;border:1px solid #ccc;text-align:right">'+afterDiv+' W</td>';
h+='<td style="padding:3px;border:1px solid #ccc;text-align:center;background:'+(pAV?'#FFEBEE':'#fafafa')+';font-weight:'+(pAV?'700':'400')+'">'+(pAV||'')+'</td>';
h+='<td style="padding:3px;border:1px solid #ccc;text-align:center;background:'+(pBV?'#FFFDE7':'#fafafa')+';font-weight:'+(pBV?'700':'400')+'">'+(pBV||'')+'</td>';
h+='<td style="padding:3px;border:1px solid #ccc;text-align:center;background:'+(pCV?'#E3F2FD':'#fafafa')+';font-weight:'+(pCV?'700':'400')+'">'+(pCV||'')+'</td>';
h+='<td style="padding:3px;border:1px solid #ccc;font-size:0.55rem">'+(c._remarks||'')+'</td>';
h+='</tr>';
});

// Spare ways rows
for(var sp=ckts.length;sp<totalWays;sp++){
h+='<tr style="background:#FAFAFA"><td style="padding:3px;border:1px solid #ccc;text-align:center;color:#bbb">'+(sp+1)+'</td>';
h+='<td colspan="12" style="padding:3px;border:1px solid #ccc;color:#bbb;font-style:italic;text-align:center">— Spare —</td></tr>';
}

// Subtotals row
h+='<tr style="background:#E8EAF6;font-weight:700;border-top:2px solid #1A237E">';
h+='<td colspan="6" style="padding:4px;border:1px solid #999;text-align:right">Subtotal — '+db.tag+':</td>';
h+='<td style="padding:4px;border:1px solid #999;text-align:right">'+subConn+' W</td>';
h+='<td style="padding:4px;border:1px solid #999"></td>';
h+='<td style="padding:4px;border:1px solid #999;text-align:right">'+subDiv+' W</td>';
h+='<td style="padding:4px;border:1px solid #999;text-align:center;color:#C62828">'+subPhLoad.A+'</td>';
h+='<td style="padding:4px;border:1px solid #999;text-align:center;color:#F57F17">'+subPhLoad.B+'</td>';
h+='<td style="padding:4px;border:1px solid #999;text-align:center;color:#1565C0">'+subPhLoad.C+'</td>';
h+='<td style="padding:4px;border:1px solid #999"></td></tr>';

// Total Amps row
h+='<tr style="background:#E8EAF6;font-weight:700">';
h+='<td colspan="6" style="padding:4px;border:1px solid #999;text-align:right">Total Current (A):</td>';
h+='<td colspan="2" style="padding:4px;border:1px solid #999"></td>';
h+='<td style="padding:4px;border:1px solid #999"></td>';
h+='<td style="padding:4px;border:1px solid #999;text-align:center;color:#C62828">'+(vPhase>0?(subPhLoad.A/vPhase).toFixed(1):'0')+' A</td>';
h+='<td style="padding:4px;border:1px solid #999;text-align:center;color:#F57F17">'+(vPhase>0?(subPhLoad.B/vPhase).toFixed(1):'0')+' A</td>';
h+='<td style="padding:4px;border:1px solid #999;text-align:center;color:#1565C0">'+(vPhase>0?(subPhLoad.C/vPhase).toFixed(1):'0')+' A</td>';
h+='<td style="padding:4px;border:1px solid #999"></td></tr>';
h+='</table>';

// Spare ways indicator
if(spareWays>0){
h+='<div style="margin-top:4px;font-size:0.6rem;color:#666">';
h+='<span style="color:#4CAF50;font-weight:700">'+spareWays+' spare way'+(spareWays>1?'s':'')+' available</span> out of '+totalWays+' total';
h+='</div>';
}
h+='</div>';

// Demand analysis section
h+='<div style="padding:4px 12px 8px;background:#f5f5f5;border-top:1px solid #eee;font-size:0.6rem">';
h+='<b>Load Classification &amp; Demand Analysis:</b>';
h+='<table style="width:100%;border-collapse:collapse;margin-top:4px">';
h+='<tr style="background:#e8e8e8;font-weight:700">';
h+='<td style="padding:2px 4px;border:1px solid #ccc;width:25%">Load Class</td>';
h+='<td style="padding:2px 4px;border:1px solid #ccc;width:10%">Circuits</td>';
h+='<td style="padding:2px 4px;border:1px solid #ccc;width:18%">Connected Load</td>';
h+='<td style="padding:2px 4px;border:1px solid #ccc;width:12%">Demand Factor</td>';
h+='<td style="padding:2px 4px;border:1px solid #ccc;width:18%">Estimated Demand</td>';
h+='<td style="padding:2px 4px;border:1px solid #ccc;width:17%">% of Total</td></tr>';
var loadGroups={};
ckts.forEach(function(c){
var cls=c.loadClass||'Power';
if(!loadGroups[cls])loadGroups[cls]={conn:0,demand:0,count:0};
loadGroups[cls].conn+=(c.totalWatts||0);
loadGroups[cls].demand+=Math.round((c.totalWatts||0)*(c._diversity||1.0));
loadGroups[cls].count++;
});
var totalConn=ckts.reduce(function(s,c){return s+(c.totalWatts||0);},0);
var totalDemand=Object.values(loadGroups).reduce(function(s,g){return s+g.demand;},0);
Object.keys(loadGroups).forEach(function(cls){
var g=loadGroups[cls];
var pctOfTotal=totalConn>0?((g.conn/totalConn)*100).toFixed(1):'0';
h+='<tr><td style="padding:2px 4px;border:1px solid #ccc">'+cls+'</td>';
h+='<td style="padding:2px 4px;border:1px solid #ccc;text-align:center">'+g.count+'</td>';
h+='<td style="padding:2px 4px;border:1px solid #ccc;text-align:right">'+g.conn+' VA</td>';
h+='<td style="padding:2px 4px;border:1px solid #ccc;text-align:center">'+(g.conn>0?Math.round(g.demand/g.conn*100):0)+'%</td>';
h+='<td style="padding:2px 4px;border:1px solid #ccc;text-align:right">'+g.demand+' VA</td>';
h+='<td style="padding:2px 4px;border:1px solid #ccc;text-align:center">'+pctOfTotal+'%</td></tr>';
});
h+='<tr style="background:#e8e8e8;font-weight:700">';
h+='<td style="padding:2px 4px;border:1px solid #ccc">Total</td>';
h+='<td style="padding:2px 4px;border:1px solid #ccc;text-align:center">'+ckts.length+'</td>';
h+='<td style="padding:2px 4px;border:1px solid #ccc;text-align:right">'+totalConn+' VA</td>';
h+='<td style="padding:2px 4px;border:1px solid #ccc;text-align:center">'+(totalConn>0?Math.round(totalDemand/totalConn*100):0)+'%</td>';
h+='<td style="padding:2px 4px;border:1px solid #ccc;text-align:right">'+totalDemand+' VA</td>';
h+='<td style="padding:2px 4px;border:1px solid #ccc;text-align:center">100%</td></tr>';
h+='</table></div>';

h+='</div>';// end db panel
});

h+='</div>';// end main padding

// Footer with branding and references
h+='<div style="background:#1A237E;color:#fff;padding:10px 16px;border-radius:0 0 12px 12px;display:flex;justify-content:space-between;align-items:center;font-size:0.6rem">';
h+='<div><b>Developed by MAARS TECH ENGINEERS</b> — MEP Design Studio V9.22</div>';
h+='<div style="opacity:0.8">Ref: IS 732:2019 | NBC 2016 | IEC 60309 | IS 694 | IS 9537 &nbsp;|&nbsp; Rev: '+_dbSchRev+' &nbsp;|&nbsp; '+new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})+'</div>';
h+='</div>';

pop.innerHTML=h;
document.body.appendChild(pop);
}

function exportDBSchedulePDF(){
if(typeof jspdf==='undefined'&&typeof window.jspdf==='undefined'){showToast('jsPDF not loaded','red');return;}
var jsPDF=(window.jspdf&&window.jspdf.jsPDF)||jspdf.jsPDF;
var doc=new jsPDF({orientation:'landscape',unit:'mm',format:'a3'});
var pageW=doc.internal.pageSize.getWidth();
var pageH=doc.internal.pageSize.getHeight();
var rev=typeof _boqRevision!=='undefined'?_boqRevision:'R0';
var dateStr=new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'});
var projName=typeof _projName!=='undefined'?_projName:'MEP Project';

function addHeader(pg){
doc.setFillColor(26,35,126);doc.rect(0,0,pageW,18,'F');
doc.setFont('helvetica','bold');doc.setFontSize(14);doc.setTextColor(255,255,255);
doc.text('MAARS TECH ENGINEERS',10,8);
doc.setFontSize(9);doc.setFont('helvetica','normal');
doc.text('Distribution Board Schedule',10,14);
doc.setFontSize(7);doc.text(projName+' | Rev: '+rev+' | '+dateStr,pageW-10,8,{align:'right'});
doc.text('Page '+pg,pageW-10,14,{align:'right'});
}
function addFooter(){
var y=pageH-6;
doc.setDrawColor(26,35,126);doc.setLineWidth(0.5);doc.line(10,y-2,pageW-10,y-2);
doc.setFontSize(6);doc.setTextColor(100,100,100);doc.setFont('helvetica','normal');
doc.text('Ref: IS 732:2019 | NBC 2016 | IEC 60309 | IS 694 | IS 9537',10,y);
doc.text('Developed by MAARS TECH ENGINEERS | MEP Design Studio V9.22',pageW-10,y,{align:'right'});
}

var pageNum=1;
EL_DBS.forEach(function(db,dbi){
if(dbi>0)doc.addPage('a3','landscape');
pageNum=dbi+1;addHeader(pageNum);addFooter();

var sysInfo=ELEC_SYS[db.sys];var dbInfo=DB_DB[db.dbType];
var ckts=EL_CIRCUITS.filter(function(c){return c.dbId==db.id;});
var totalWays=dbInfo?.ways||12;var voltage=dbInfo?.voltage||415;
var vPhase=voltage>300?voltage/1.732:voltage;
var phLoad={A:0,B:0,C:0};
ckts.forEach(function(c){var ph=c.phase==='R'?'A':c.phase==='Y'?'B':'C';phLoad[ph]+=(c.totalWatts||0);});
var lgd=dbInfo?.legrand;

// DB title
doc.setFontSize(11);doc.setFont('helvetica','bold');doc.setTextColor(26,35,126);
doc.text('Branch Panel: '+db.tag+' — '+(sysInfo?.name||db.sys),10,26);
// Incomer info line
doc.setFontSize(7);doc.setFont('helvetica','normal');doc.setTextColor(80,80,80);
var incLine='Incomer: '+(dbInfo?.incomerType||'MCCB')+' '+(dbInfo?.incomerRating||'100A');
incLine+='  |  Busbar: '+(dbInfo?.phase==='3P'?'R-Y-B-N':'L-N')+'+E';
incLine+='  |  Series: '+(lgd?.series||'Legrand');
incLine+='  |  Enclosure: '+(lgd?(lgd.w+'×'+lgd.h+'×'+lgd.d+'mm'):'Standard');
incLine+='  |  Ways: '+totalWays+'  |  Used: '+ckts.length+'  |  Spare: '+(totalWays-ckts.length);
doc.text(incLine,10,31);

// Phase balance summary
var avgL=(phLoad.A+phLoad.B+phLoad.C)/3;var maxD=Math.max(Math.abs(phLoad.A-avgL),Math.abs(phLoad.B-avgL),Math.abs(phLoad.C-avgL));
var imbPct=avgL>0?((maxD/avgL)*100).toFixed(1):'0';
doc.setFontSize(7);doc.setFont('helvetica','bold');
doc.text('Phase Balance:',10,36);
doc.setTextColor(198,40,40);doc.text('A(R): '+phLoad.A+'W / '+(vPhase>0?(phLoad.A/vPhase).toFixed(1):'0')+'A',45,36);
doc.setTextColor(245,127,23);doc.text('B(Y): '+phLoad.B+'W / '+(vPhase>0?(phLoad.B/vPhase).toFixed(1):'0')+'A',105,36);
doc.setTextColor(21,101,192);doc.text('C(B): '+phLoad.C+'W / '+(vPhase>0?(phLoad.C/vPhase).toFixed(1):'0')+'A',165,36);
var imbC=imbPct<10?[76,175,80]:imbPct<20?[255,152,0]:[244,67,54];
doc.setTextColor(imbC[0],imbC[1],imbC[2]);doc.text('Imbalance: '+imbPct+'%',225,36);
doc.setTextColor(0,0,0);

// Circuit table
var rows=[];
ckts.forEach(function(c,ci){
var ph=c.phase==='R'?'A':c.phase==='Y'?'B':'C';
var mcbInfo=MCB_DB[c.mcb];var wireInfo=CABLE_DB[c.wire];
var df=c._diversity||1.0;var afterDiv=Math.round((c.totalWatts||0)*df);
var typeCounts={};
(c.sockets||[]).forEach(function(sid){var sk=EL_SOCKETS.find(function(s){return s.id==sid;});if(sk){var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType];var nm=info?info.desc:(sk.skType||'Socket');if(!typeCounts[nm])typeCounts[nm]=0;typeCounts[nm]++;}});
var descParts=[];Object.keys(typeCounts).forEach(function(nm){descParts.push(typeCounts[nm]+'× '+nm);});
var desc=c.loopTag+' — '+(descParts.length>0?descParts.join(', '):(c.sockets||[]).length+' pts');
rows.push([(c.cktNo||ci+1),desc,c.phase,'1',mcbInfo?mcbInfo.name:(c.mcb||''),(wireInfo?wireInfo.name:(c.wire||'')),(c.totalWatts||0)+' W',Math.round(df*100)+'%',afterDiv+' W',ph==='A'?afterDiv:'',ph==='B'?afterDiv:'',ph==='C'?afterDiv:'',c._remarks||'']);
});
// Spare rows
for(var sp=ckts.length;sp<totalWays;sp++){rows.push([(sp+1),'— Spare —','','','','','','','','','','','']);}

doc.autoTable({
startY:39,margin:{left:10,right:10},
head:[['Ckt','Circuit Description','Ph','P','MCB','Wire','Conn.Load','DF%','After Div','A(R) VA','B(Y) VA','C(B) VA','Remarks']],
body:rows,
styles:{fontSize:6.5,cellPadding:1.5,lineColor:[200,200,200],lineWidth:0.2},
headStyles:{fillColor:[26,35,126],textColor:[255,255,255],fontStyle:'bold',fontSize:6.5,halign:'center'},
columnStyles:{
0:{halign:'center',cellWidth:8},1:{cellWidth:55},2:{halign:'center',cellWidth:8},3:{halign:'center',cellWidth:7},
4:{halign:'center',cellWidth:14},5:{halign:'center',cellWidth:20},6:{halign:'right',cellWidth:18},
7:{halign:'center',cellWidth:10},8:{halign:'right',cellWidth:18},
9:{halign:'center',cellWidth:18,fillColor:[255,235,238]},
10:{halign:'center',cellWidth:18,fillColor:[255,253,231]},
11:{halign:'center',cellWidth:18,fillColor:[227,242,253]},
12:{cellWidth:30}
},
didParseCell:function(data){
if(data.section==='body'&&data.row.raw[1]==='— Spare —'){data.cell.styles.textColor=[180,180,180];data.cell.styles.fontStyle='italic';}
}
});

// Subtotals after table
var finalY=doc.lastAutoTable.finalY+3;
doc.setFontSize(7);doc.setFont('helvetica','bold');doc.setTextColor(26,35,126);
var subConn=ckts.reduce(function(s,c){return s+(c.totalWatts||0);},0);
var subDiv=ckts.reduce(function(s,c){return s+Math.round((c.totalWatts||0)*(c._diversity||1.0));},0);
doc.text('Total Connected: '+subConn+' W  |  After Diversity: '+subDiv+' W  |  Current: '+(vPhase>0?((phLoad.A+phLoad.B+phLoad.C)/(vPhase*1.732)).toFixed(1):'0')+' A',10,finalY);
});

doc.save('DB_Schedule_'+dateStr.replace(/\s/g,'_')+'.pdf');
showToast('DB Schedule PDF exported','green');
}

// ─── CANVAS CLICK HANDLER for Electrical Tools ═══
function handleElecClick(p){
// Raceway/Cable Tray continuous drawing mode
if(rwDrawMode){
return handleRacewayClick(p.x,p.y);
}
// Ceiling Trunking continuous drawing mode
if(trunkDrawMode){
return handleTrunkClick(p.x,p.y);
}
// UPS Equipment placement
if(tool.t==='place_ups'&&tool.s){
svU();
var upsInfo=UPS_EQUIP_DB[tool.s];
if(upsInfo){
var upsItem={id:Date.now(),tp:'UPS_EQUIP',cat:'Electrical',
x:p.x,y:p.y,tag:'UPS-'+String(elIdCounter++).padStart(2,'0'),
upsType:tool.s,kva:upsInfo.kva,kw:upsInfo.kw,phase:upsInfo.phase,
voltage:upsInfo.voltage,topology:upsInfo.topology,eff:upsInfo.eff,
inputA:upsInfo.inputA,outputA:upsInfo.outputA,
battType:upsInfo.battType,battQty:upsInfo.battQty,backupMin:upsInfo.backupMin,
dim:upsInfo.dim,wt:upsInfo.wt,ip:upsInfo.ip,noise:upsInfo.noise,
standard:upsInfo.standard,connector:upsInfo.connector,
_angle:0,w:parseInt((upsInfo.dim||'300x500').split('x')[0]),h:parseInt((upsInfo.dim||'300x500').split('x')[1])};
IT.push(upsItem);
draw();
document.getElementById('cMode').textContent=upsItem.tag+' | '+upsInfo.name+' placed — Click to place another, ESC to finish';
return true;
}
}
if(tool.t==='moveLVDevice'){
svU();
var moveLV=tool.device;
if(moveLV){moveLV.x=p.x;moveLV.y=p.y;}
tool={t:'sel',s:''};draw();
document.getElementById('cMode').textContent='✥ LV device moved';
return true;
}
if(tool.t==='lv_device'){
svU();
var lvInfo=LV_DEVICE_DB[tool.s];
var lvSys=LV_SYSTEMS[lvInfo?.cat];
var lvQty=tool.qty||1;
var lvSpPx=(tool.placeSpacing||3000)/1000*ppm;
var lvDir=tool.placeDir||'right';
var lvDxOff=lvDir==='right'?lvSpPx:lvDir==='left'?-lvSpPx:0;
var lvDyOff=lvDir==='down'?lvSpPx:lvDir==='up'?-lvSpPx:0;
// Ceiling grid snap for LV device placement
var _lvBaseX=p.x,_lvBaseY=p.y;
if(typeof _ceilGrid!=='undefined'&&_ceilGrid&&typeof _ceilGridSnapEnabled!=='undefined'&&_ceilGridSnapEnabled){
  var _cgs2=ceilGridSnap(_lvBaseX,_lvBaseY);var _cgocc2=ceilGridOccupied(_cgs2.col,_cgs2.row);
  if(_cgocc2)document.getElementById('cMode').textContent='\u26A0 Cell occupied by '+(_cgocc2.tag||_cgocc2.type);
  _lvBaseX=_cgs2.x;_lvBaseY=_cgs2.y;
}
for(var li=0;li<lvQty;li++){
  var lvD={id:Date.now()+li,devType:tool.s,cat:lvInfo.cat,
    x:_lvBaseX+li*lvDxOff,y:_lvBaseY+li*lvDyOff,
    tag:(lvSys?.abbr||'LV')+'-'+String(lvIdCounter++).padStart(3,'0'),
    watts:lvInfo.watts,elev:tool.elev||'',_angle:0,
    _aboveCeiling:tool._aboveCeiling||false,
    _coverageCode:tool._coverageCode||'IS',
    _location:tool._aboveCeiling?'above_fc':''};
  LV_DEVICES.push(lvD);
  if(typeof ceilGridRegister==='function'&&typeof _ceilGrid!=='undefined'&&_ceilGrid)ceilGridRegister(lvD.x,lvD.y,lvD.id,'LV:'+lvD.devType,lvD.tag);
}
draw();
var lvPlMsg=lvQty>1?lvQty+'\u00D7 '+lvInfo.name+' in line ('+lvDir+')':lvInfo.name;
document.getElementById('cMode').textContent=(lvSys?.icon||'')+' Placed '+lvPlMsg+' \u2014 click to place more | ESC/Right-click to stop';
return true;
}
// V9.22: Move raceway/ctray/trunk click handler
if(tool.t==='moveRWCT'){
svU();
var moveEl=window._moveRWCT;
if(moveEl){
var orig=window._moveRWCTOrigin||{x:(moveEl.start.x+moveEl.end.x)/2,y:(moveEl.start.y+moveEl.end.y)/2};
var dx=p.x-orig.x,dy=p.y-orig.y;
moveEl.start.x+=dx;moveEl.start.y+=dy;
moveEl.end.x+=dx;moveEl.end.y+=dy;
}
window._moveRWCT=null;window._moveRWCTOrigin=null;
tool={t:'sel',s:''};
draw();
document.getElementById('cMode').textContent='✥ Moved to new position';
return true;
}
if(tool.t==='moveJBox'){
svU();
var moveJB=window._moveJBox;
if(moveJB){moveJB.x=p.x;moveJB.y=p.y;}
window._moveJBox=null;
tool={t:'sel',s:''};
draw();
document.getElementById('cMode').textContent='✥ JBox moved to new position';
return true;
}
if(tool.t==='moveElSocket'){
svU();
var moveSk=tool.socket;
if(moveSk){moveSk.x=p.x;moveSk.y=p.y;}
tool={t:'sel',s:''};
draw();
document.getElementById('cMode').textContent='✥ Socket moved to new position';
return true;
}
if(tool.t==='moveDB'){
svU();
var moveDb=tool.target;
if(moveDb){moveDb.x=p.x;moveDb.y=p.y;}
tool={t:'sel',s:''};window._selDB=null;
draw();
document.getElementById('cMode').textContent='✥ DB moved to new position';
return true;
}
if(tool.t==='elec_socket'){
svU();
var info=SOCKET_DB[tool.s];
if(!info){console.error('SOCKET_DB missing:',tool.s);return false;}
var sysKey=info.sys==='MULTI'?'UPS':info.sys;
if(!ELEC_SYS[sysKey]){console.error('ELEC_SYS missing:',sysKey);return false;}
var wsCount=tool.wsCount||1;
var cn=info.conn||{};
var placeQty=tool.placeQty||1;
var spacingPx=(tool.placeSpacing||1200)/1000*ppm; // mm to px
var dir=tool.placeDir||'right';
var dxOff=dir==='right'?spacingPx:dir==='left'?-spacingPx:0;
var dyOff=dir==='down'?spacingPx:dir==='up'?-spacingPx:0;
var _lastSk=null;
// Ceiling grid snap for electrical placement
var _elBaseX=p.x,_elBaseY=p.y;
if(typeof _ceilGrid!=='undefined'&&_ceilGrid&&typeof _ceilGridSnapEnabled!=='undefined'&&_ceilGridSnapEnabled){
  var _cgs=ceilGridSnap(_elBaseX,_elBaseY);var _cgocc=ceilGridOccupied(_cgs.col,_cgs.row);
  if(_cgocc)document.getElementById('cMode').textContent='\u26A0 Cell occupied by '+(_cgocc.tag||_cgocc.type);
  _elBaseX=_cgs.x;_elBaseY=_cgs.y;
}
for(var qi=0;qi<placeQty;qi++){
var baseX=_elBaseX+qi*dxOff;
var baseY=_elBaseY+qi*dyOff;
for(var wi=0;wi<wsCount;wi++){
var sk={id:Date.now()+qi*100+wi+Math.random()*10|0,skType:tool.s,x:baseX+(wi*40/zm),y:baseY,
tag:ELEC_SYS[sysKey].dbPrefix.substring(0,3)+'-'+String(elIdCounter++).padStart(3,'0'),
watts:info.perWS?info.wsLoad:(info.defaultLoad||100),
ratedWatts:info.watts,
sys:sysKey,_angle:0,_circuit:null,_phase:null,_dbTag:null,
elev_mm:tool.elev||info.height_mm||300,
_pf:cn.pf||0.85,_voltage:cn.voltage||230,_poles:cn.poles||1,
_loadType:cn.sysType||'balanced',_loadClass:cn.loadClass||info.cat||'Socket',
_apparent:cn.apparent||Math.round((info.perWS?info.wsLoad:(info.defaultLoad||100))/(cn.pf||0.85)),
_diversity:info._diversity||1.0};
EL_SOCKETS.push(sk);
if(typeof ceilGridRegister==='function'&&typeof _ceilGrid!=='undefined'&&_ceilGrid)ceilGridRegister(sk.x,sk.y,sk.id,'EL:'+sk.skType,sk.tag);
_lastSk=sk;
}}
try{draw();}catch(drawErr){console.error('draw() error after socket placement:',drawErr);}
if(typeof _reNumberSockets==='function')_reNumberSockets();
var elStr=_lastSk?_lastSk.elev_mm:(tool.elev||300);
var placedMsg=placeQty>1?placeQty+'\u00D7 '+info.name+' in line ('+dir+')':wsCount+'\u00D7 '+info.name;
document.getElementById('cMode').textContent='\u26A1 Placed '+placedMsg+' EL:'+elStr+'mm \u2014 click to place more | ESC/Right-click to stop';
return true;
}
if(tool.t==='ctray_junction'){
svU();
var jW=tool.juncW||300;
var jH=tool.juncH||50;
var jb={
id:Date.now()+Math.random()*500,
tag:'JB-'+String(elIdCounter++).padStart(2,'0'),
x:p.x,y:p.y,
width:jW,height:jW,trayDepth:tool.juncH||50,trayHeight:tool.juncH||50,trayWidth:Math.max(50,jW-50),
type:'ctray',juncType:tool.juncType||'4-Way Cross',
sizeLabel:jW+'\u00D7'+jW+'\u00D7'+(tool.juncH||50)+'mm',
service:tool.service||'GEN',
elev:tool.elev||3000,finish:tool.finish||'HDG',
connectedSegs:[],
ports:[
{dir:'top',angle:-Math.PI/2,occupied:false,segId:null},
{dir:'right',angle:0,occupied:false,segId:null},
{dir:'bottom',angle:Math.PI/2,occupied:tool.juncType==='3-Way Tee',segId:null},
{dir:'left',angle:Math.PI,occupied:false,segId:null}
]
};
EL_JBOXES.push(jb);
try{draw();}catch(e){}
document.getElementById('cMode').textContent='\u254B Placed '+jb.tag+' '+jb.juncType+' '+jW+'\u00D7'+jH+'mm EL:'+jb.elev+'mm — Click to place more | ESC stop';
return true;
}
if(tool.t==='trunk_junction'){
svU();
var _tkJ=window._pendTkJunc||{type:'4-Way Cross',w:200,elev:3000};
var tkJW=_tkJ.w||200;
var jb2={
id:Date.now()+Math.random()*500,
tag:'TJ-'+String(elIdCounter++).padStart(2,'0'),
x:p.x,y:p.y,
width:tkJW,height:tkJW,trayDepth:50,trayHeight:50,trayWidth:Math.max(50,tkJW-50),
type:'ceiltrunk',juncType:_tkJ.type||'4-Way Cross',
sizeLabel:tkJW+'\u00D7'+tkJW+'\u00D750mm',
service:'GEN',
elev:_tkJ.elev||3000,finish:'HDG',
connectedSegs:[],
ports:[
{dir:'top',angle:-Math.PI/2,occupied:false,segId:null},
{dir:'right',angle:0,occupied:false,segId:null},
{dir:'bottom',angle:Math.PI/2,occupied:_tkJ.type==='3-Way Tee',segId:null},
{dir:'left',angle:Math.PI,occupied:false,segId:null}
]
};
EL_JBOXES.push(jb2);
try{draw();}catch(e){}
document.getElementById('cMode').textContent='\u254B Placed '+jb2.tag+' '+jb2.juncType+' '+tkJW+'mm EL:'+jb2.elev+'mm \u2014 Click more | ESC stop';
return true;
}
if(tool.t==='elec_db'){
svU();
var dbInfo=DB_DB[tool.s];
var sys=tool.sys;
var sysInfo=ELEC_SYS[sys];
var dbQty=tool.placeQty||1;
var dbSpPx=(tool.placeSpacing||3000)/1000*ppm;
var dbDir=tool.placeDir||'right';
var dbDxOff=dbDir==='right'?dbSpPx:dbDir==='left'?-dbSpPx:0;
var dbDyOff=dbDir==='down'?dbSpPx:dbDir==='up'?-dbSpPx:0;
for(var dbi=0;dbi<dbQty;dbi++){
var dbCount=EL_DBS.filter(function(d){return d.sys===sys;}).length+1;
var tag=sysInfo.dbPrefix+(dbCount>1?dbCount:'');
var db={id:Date.now()+dbi*10+(Math.random()*10|0),dbType:tool.s,x:p.x+dbi*dbDxOff,y:p.y+dbi*dbDyOff,tag:tag,name:dbInfo.name,sys:sys,
incomer:tool.incomer,_angle:0,elev_mm:tool.placeElev||2400,
_designation:sysInfo.dbPrefix.replace(/-$/,''),_supplyFrom:'Floor Panel',_floorPanel:'FP-01',
_level:'GROUND FLOOR',_demandFactor:1.0,_location:'',
circuits:[],ways:dbInfo.ways};
EL_DBS.push(db);
}
try{draw();}catch(drawErr){console.error('draw() error after DB placement:',drawErr);}
var dbPlMsg=dbQty>1?dbQty+'\u00D7 '+dbInfo.name+' in line ('+dbDir+')':dbInfo.name+' '+tag;
document.getElementById('cMode').textContent='\uD83D\uDD32 Placed '+dbPlMsg+' EL:'+(tool.placeElev||1500)+'mm \u2014 click to place more | ESC/Right-click to stop';
return true;
}
if(tool.t==='elec_raceway'){
if(!tool._rw_start){
tool._rw_start={x:p.x,y:p.y};
document.getElementById('cMode').textContent='⊟ Click end point (ORTHO '+(orthoMode?'ON':'OFF')+') — ESC cancel';
}else{
svU();
var _rwEndPt=applyOrtho(tool._rw_start.x,tool._rw_start.y,p.x,p.y);
var isCtray=tool.isCtray;
var rw={id:Date.now(),rwType:tool.s,start:{...tool._rw_start},end:{x:_rwEndPt.x,y:_rwEndPt.y},
isCtray:isCtray,elev:tool.placeElev||(isCtray?(CTRAY_DB[tool.s]?.elev||3000):(RACEWAY_DB[tool.s]?.elev||0)),
service:tool.service||'GEN'};
if(isCtray){EL_CTRAYS.push(rw);}else{EL_RACEWAYS.push(rw);}
tool._rw_start={x:_rwEndPt.x,y:_rwEndPt.y};// Continue from snapped end
draw();
document.getElementById('cMode').textContent='⊟ Click next point or ESC to stop';
}
return true;
}
// ═══ NORTH ARROW MOVE TOOL ═══
if(tool.t==='moveNorth'){
return handleNorthMove(p);
}
// ═══ NORTH ARROW CLICK-TO-ROTATE (when in select mode) ═══
if(!tool.t||tool.t==='sel'){
if(checkNorthArrowClick(p.x,p.y))return;
}
// ═══ ANNOTATION TOOL ═══
if(tool.t==='annotate'){
return handleAnnotateClick(p);
}
// ═══ DELETE ANNOTATION TOOL ═══
if(tool.t==='del_annot'){
if(deleteAnnotationAt(p)){
  document.getElementById('cMode').textContent='\u{1F4DD} Annotation deleted. Click another to delete, ESC to stop';
}
return true;
}
// ═══ CONDUIT FITTING PLACEMENT ═══
if(tool.t==='elec_condfit'){
svU();
var cfInfo=CONDUIT_FIT_DB[tool.s];
if(!cfInfo)return false;
var cfQty=tool.placeQty||1;
var cfSpPx=(tool.placeSpacing||1500)/1000*ppm;
var cfDir=tool.placeDir||'right';
var cfDxOff=cfDir==='right'?cfSpPx:cfDir==='left'?-cfSpPx:0;
var cfDyOff=cfDir==='down'?cfSpPx:cfDir==='up'?-cfSpPx:0;
for(var cfi=0;cfi<cfQty;cfi++){
var fit={id:Date.now()+cfi*10,fitType:tool.s,x:p.x+cfi*cfDxOff,y:p.y+cfi*cfDyOff,_angle:0,
tag:'CF-'+String(EL_JBOXES.length+1).padStart(2,'0'),
elev_mm:tool.placeElev||3000};
EL_JBOXES.push(fit);
}
draw();
var cfPlMsg=cfQty>1?cfQty+'\u00D7 '+cfInfo.name+' in line ('+cfDir+')':cfInfo.name;
document.getElementById('cMode').textContent='\u231F Placed '+cfPlMsg+' EL:'+(tool.placeElev||3000)+'mm \u2014 click to place more, ESC cancel';
return true;
}
if(tool.t==='elec_light'){
svU();
var ltInfo=LIGHT_DB[tool.s];
if(!ltInfo)return false;
var cn=ltInfo.conn||{};
var defLtElev=tool.placeElev||ltInfo.mount==='recessed'?2700:ltInfo.mount==='suspended'?2400:
  ltInfo.mount==='surface_ceil'?2700:ltInfo.mount==='track'?2600:
  ltInfo.mount==='wall'?2100:ltInfo.mount==='pendant'?2200:
  ltInfo.mount==='high_bay'?6000:ltInfo.mount==='pole'?3500:
  ltInfo.mount==='bollard'?900:ltInfo.mount==='floor'?0:2700;
if(tool.placeElev)defLtElev=tool.placeElev;
var ltQty=tool.placeQty||1;
var ltSpPx=(tool.placeSpacing||1500)/1000*ppm;
var ltDir=tool.placeDir||'right';
var ltDxOff=ltDir==='right'?ltSpPx:ltDir==='left'?-ltSpPx:0;
var ltDyOff=ltDir==='down'?ltSpPx:ltDir==='up'?-ltSpPx:0;
// Ceiling grid snap for light placement (critical for 2x2 panel lights)
var _ltBaseX=p.x,_ltBaseY=p.y;
if(typeof _ceilGrid!=='undefined'&&_ceilGrid&&typeof _ceilGridSnapEnabled!=='undefined'&&_ceilGridSnapEnabled){
  // Check if multi-cell light (e.g. 600x1200 in 600x600 grid)
  var _ltWmm=ltInfo._w||ltInfo.width_mm||600,_ltHmm=ltInfo._h||ltInfo.height_mm||600;
  var _ltWpx=_ltWmm/1000*ppm,_ltHpx=_ltHmm/1000*ppm;
  if(_ltWpx>_ceilGrid.tileW*1.2||_ltHpx>_ceilGrid.tileH*1.2){
    var _cgsm=ceilGridSnapMulti(_ltBaseX,_ltBaseY,_ltWpx,_ltHpx);
    _ltBaseX=_cgsm.x;_ltBaseY=_cgsm.y;
  }else{
    var _cgs3=ceilGridSnap(_ltBaseX,_ltBaseY);var _cgocc3=ceilGridOccupied(_cgs3.col,_cgs3.row);
    if(_cgocc3)document.getElementById('cMode').textContent='\u26A0 Cell occupied by '+(_cgocc3.tag||_cgocc3.type);
    _ltBaseX=_cgs3.x;_ltBaseY=_cgs3.y;
  }
}
for(var lqi=0;lqi<ltQty;lqi++){
var lt={id:Date.now()+lqi*10+(Math.random()*10|0),skType:tool.s,x:_ltBaseX+lqi*ltDxOff,y:_ltBaseY+lqi*ltDyOff,
tag:'LT-'+String(elIdCounter++).padStart(3,'0'),
watts:ltInfo.watts,sys:ltInfo.sys||'LTG',_angle:0,_circuit:null,_phase:null,_isLight:true,
elev_mm:defLtElev,
_pf:cn.pf||0.9,_voltage:cn.voltage||230,_poles:cn.poles||1,
_loadType:cn.sysType||'balanced',_loadClass:cn.loadClass||'Lighting',
_apparent:cn.apparent||Math.round(ltInfo.watts/(cn.pf||0.9))};
EL_SOCKETS.push(lt);
if(typeof ceilGridRegister==='function'&&typeof _ceilGrid!=='undefined'&&_ceilGrid)ceilGridRegister(lt.x,lt.y,lt.id,'LT:'+lt.skType,lt.tag);
}
try{draw();}catch(drawErr){console.error('draw() error after light placement:',drawErr);}
var ltPlMsg=ltQty>1?ltQty+'\u00D7 '+ltInfo.name+' in line ('+ltDir+')':ltInfo.name;
document.getElementById('cMode').textContent='\uD83D\uDCA1 Placed '+ltPlMsg+' EL:'+defLtElev+'mm \u2014 click more, ESC cancel';
return true;
}
if(tool.t==='elec_floorpanel'){
svU();
var wsN=tool.wsCount||4;
var fpId=Date.now();
var fp={id:fpId,x:p.x,y:p.y,tag:'FP-'+String(EL_PANELS.length+1).padStart(2,'0'),
fpType:tool.s,wsCount:wsN,_angle:0};
EL_PANELS.push(fp);
// Auto-place WS sockets in the panel
var spacing=35/zm;
for(var wi=0;wi<wsN;wi++){
var sx=p.x-((wsN-1)*spacing/2)+(wi*spacing);
if(tool.hasUPS){
EL_SOCKETS.push({id:Date.now()+wi*10+1,skType:'WS_UPS',x:sx,y:p.y-15/zm,
tag:ELEC_SYS.UPS.dbPrefix.substring(0,3)+'-'+String(elIdCounter++).padStart(3,'0'),
watts:120,sys:'UPS',_angle:0,_circuit:null,_phase:null,_fpId:fpId});
}
if(tool.hasRAW){
EL_SOCKETS.push({id:Date.now()+wi*10+2,skType:'WS_RAW',x:sx,y:p.y,
tag:ELEC_SYS.RAW.dbPrefix.substring(0,3)+'-'+String(elIdCounter++).padStart(3,'0'),
watts:60,sys:'RAW',_angle:0,_circuit:null,_phase:null,_fpId:fpId});
}
if(tool.hasUTL){
EL_SOCKETS.push({id:Date.now()+wi*10+3,skType:'WS_UTL',x:sx,y:p.y+15/zm,
tag:ELEC_SYS.UTL.dbPrefix.substring(0,3)+'-'+String(elIdCounter++).padStart(3,'0'),
watts:100,sys:'UTL',_angle:0,_circuit:null,_phase:null,_fpId:fpId});
}
}
draw();
document.getElementById('cMode').textContent='⬚ Placed Floor Panel '+fp.tag+' with '+wsN+' WS sockets — click more or ESC';
return true;
}
return false;
}

// ─── LIGHTING FIXTURE DATABASE ───
var LIGHT_DB={
// ═══ DOWNLIGHTERS — Recessed Ceiling Mount ═══
// plan dims in px = real mm/10 for good screen visibility, min 14px
// conn: Revit-style connector (voltage,poles,pf,loadClass,apparent VA)
'LT_DL_3W':{name:'LED Downlight 3W COB',watts:3,type:'DL',sys:'LTG',lm:270,cct:'3000K',dim:true,cutout:55,

beam:90,luxAt1m:147,cri:85,ip:'IP20',ies:'DL_3W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:3},
brands:{Philips:'DN003B',Legrand:'Spot LED 3W',Wipro:'Garnet Nano',Havells:'Astro Nano'},plan:{w:14,h:14},sym:'○'},
'LT_DL_5W':{name:'LED Downlight 5W',watts:5,type:'DL',sys:'LTG',lm:450,cct:'4000K',dim:true,cutout:75,

beam:90,luxAt1m:245,cri:85,ip:'IP20',ies:'DL_5W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:6},
brands:{Philips:'DN020B 5W',Legrand:'Spot LED 5W',Wipro:'Garnet Mini',Havells:'Endura 5'},plan:{w:14,h:14},sym:'○'},
'LT_DL_7W':{name:'LED Downlight 7W',watts:7,type:'DL',sys:'LTG',lm:630,cct:'4000K',dim:true,cutout:90,

beam:90,luxAt1m:342,cri:85,ip:'IP20',ies:'DL_7W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:8},
brands:{Philips:'DN130B 7W',Legrand:'Spot 7W',Wipro:'Garnet',Havells:'Endura DL7'},plan:{w:16,h:16},sym:'○'},
'LT_DL_10W':{name:'LED Downlight 10W',watts:10,type:'DL',sys:'LTG',lm:900,cct:'4000K',dim:true,cutout:100,

beam:90,luxAt1m:489,cri:85,ip:'IP20',ies:'DL_10W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:11},
brands:{Philips:'DN020B',Legrand:'DL 10W IP44',Wipro:'Garnet',Havells:'Endura'},plan:{w:16,h:16},sym:'○'},
'LT_DL_12W':{name:'LED Downlight 12W',watts:12,type:'DL',sys:'LTG',lm:1080,cct:'4000K',dim:true,cutout:125,

beam:90,luxAt1m:587,cri:85,ip:'IP20',ies:'DL_12W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:13},
brands:{Philips:'DN130B',Legrand:'DL 12W CRI90',Wipro:'Garnet Plus',Havells:'Trim NXT'},plan:{w:18,h:18},sym:'○'},
'LT_DL_15W':{name:'LED Downlight 15W',watts:15,type:'DL',sys:'LTG',lm:1350,cct:'4000K',dim:true,cutout:150,

beam:90,luxAt1m:734,cri:85,ip:'IP20',ies:'DL_15W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:17},
brands:{Philips:'DN130B 15W',Legrand:'DL 15W Deep',Wipro:'Garnet Plus',Havells:'Trim'},plan:{w:20,h:20},sym:'○'},
'LT_DL_18W':{name:'LED Downlight 18W',watts:18,type:'DL',sys:'LTG',lm:1620,cct:'4000K',dim:true,cutout:175,

beam:90,luxAt1m:880,cri:85,ip:'IP20',ies:'DL_18W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:20},
brands:{Philips:'DN140B',Legrand:'DL 18W Pro',Wipro:'Sprint',Havells:'Trim NXT 18'},plan:{w:22,h:22},sym:'○'},
'LT_DL_20W':{name:'LED Downlight 20W',watts:20,type:'DL',sys:'LTG',lm:1800,cct:'4000K',dim:true,cutout:200,

beam:90,luxAt1m:978,cri:85,ip:'IP20',ies:'DL_20W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:22},
brands:{Philips:'DN140B 20W',Legrand:'DL 20W Deep Anti-Glare',Wipro:'Sprint'},plan:{w:24,h:24},sym:'○'},
'LT_DL_25W':{name:'LED Downlight 25W',watts:25,type:'DL',sys:'LTG',lm:2250,cct:'4000K',dim:true,cutout:225,

beam:90,luxAt1m:1223,cri:85,ip:'IP20',ies:'DL_25W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:28},
brands:{Philips:'DN391B',Legrand:'DL 25W',Wipro:'Sprint Plus'},plan:{w:26,h:26},sym:'○'},
'LT_DL_30W':{name:'LED Downlight 30W',watts:30,type:'DL',sys:'LTG',lm:2700,cct:'4000K',dim:true,cutout:250,

beam:90,luxAt1m:1467,cri:85,ip:'IP20',ies:'DL_30W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:33},
brands:{Philips:'DN570B',Legrand:'DL 30W Commercial'},plan:{w:28,h:28},sym:'○'},
// ═══ ADJUSTABLE / GIMBAL DOWNLIGHTS ═══
'LT_DL_ADJ_10W':{name:'Adjustable DL 10W Gimbal',watts:10,type:'DL',sys:'LTG',lm:900,cct:'3000K',dim:true,cutout:100,

beam:90,luxAt1m:489,cri:85,ip:'IP20',ies:'DL_ADJ_10W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:11},
brands:{Philips:'LuxSpace Accent',Legrand:'Spot Orientable',Wipro:'Sprint Adj'},plan:{w:16,h:16},sym:'◎'},
'LT_DL_ADJ_20W':{name:'Adjustable DL 20W Gimbal',watts:20,type:'DL',sys:'LTG',lm:1800,cct:'3000K',dim:true,cutout:175,

beam:90,luxAt1m:978,cri:85,ip:'IP20',ies:'DL_ADJ_20W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:22},
brands:{Philips:'LuxSpace Mini',Legrand:'Spot Orient Pro'},plan:{w:22,h:22},sym:'◎'},
// ═══ 2'×2' (600×600) RECESSED PANELS — All Types ═══
'LT_PL_20W':{name:'LED Panel 20W (2×2) Edge-Lit',watts:20,type:'PL',sys:'LTG',lm:2000,cct:'4000K',dim:false,
mount:'recessed',panelType:'edge',ugr:19,

beam:110,luxAt1m:746,cri:83,ip:'IP20',ies:'PL_20W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:22},
brands:{Philips:'RC065B 20W',Legrand:'Panel LED 600×600 20W',Wipro:'CleanLite',Surya:'LED Panel'},plan:{w:24,h:24},sym:'□'},
'LT_PL_30W':{name:'LED Panel 30W (2×2) Edge-Lit',watts:30,type:'PL',sys:'LTG',lm:3000,cct:'4000K',dim:false,
mount:'recessed',panelType:'edge',ugr:19,

beam:110,luxAt1m:1120,cri:83,ip:'IP20',ies:'PL_30W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:33},
brands:{Philips:'RC065B 30W',Legrand:'Panel 600 30W',Wipro:'CleanLite Plus'},plan:{w:24,h:24},sym:'□'},
'LT_PL_36W':{name:'LED Panel 36W (2×2) Backlit',watts:36,type:'PL',sys:'LTG',lm:3600,cct:'4000K/6500K',dim:false,
mount:'recessed',panelType:'back',ugr:19,

beam:110,luxAt1m:1344,cri:83,ip:'IP20',ies:'PL_36W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:40},
brands:{Philips:'RC065B 36W',Legrand:'Panel 600 Backlit 36W',Wipro:'CleanLite'},plan:{w:24,h:24},sym:'□'},
'LT_PL_40W':{name:'LED Panel 40W (2×2) High Output',watts:40,type:'PL',sys:'LTG',lm:4400,cct:'4000K',dim:true,
mount:'recessed',panelType:'back',ugr:19,

beam:110,luxAt1m:1642,cri:83,ip:'IP20',ies:'PL_40W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:44},
brands:{Philips:'RC065B HO',Legrand:'Panel 600 40W Pro',Wipro:'CleanLite Pro'},plan:{w:24,h:24},sym:'□'},
'LT_PL_45W':{name:'LED Panel 45W (2×2) Premium',watts:45,type:'PL',sys:'LTG',lm:4950,cct:'4000K',dim:true,
mount:'recessed',panelType:'back',ugr:16,

beam:110,luxAt1m:1847,cri:83,ip:'IP20',ies:'PL_45W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:50},
brands:{Philips:'CoreLine Panel HO',Legrand:'Panel 600 Premium'},plan:{w:24,h:24},sym:'□'},
'LT_PL_50W':{name:'LED Panel 50W (2×2) Dimmable DALI',watts:50,type:'PL',sys:'LTG',lm:5500,cct:'Tunable 3000-6500K',dim:true,dimType:'DALI',
mount:'recessed',panelType:'back',ugr:16,

beam:110,luxAt1m:2053,cri:83,ip:'IP20',ies:'PL_50W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:53},
brands:{Philips:'RC132V DALI',Legrand:'Panel 600 DALI Tunable'},plan:{w:24,h:24},sym:'□'},
// ═══ 2'×2' PANEL VARIANTS ═══
'LT_PL_LOUVRE_36W':{name:'LED Louvred Panel 36W (2×2)',watts:36,type:'PL',sys:'LTG',lm:3400,cct:'4000K',dim:false,
mount:'recessed',panelType:'louvre',ugr:16,

beam:110,luxAt1m:1269,cri:83,ip:'IP20',ies:'PL_LOUVRE_36W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:40},
brands:{Philips:'TBS461 Louvre',Legrand:'Panel Louvre 600'},plan:{w:24,h:24},sym:'▦'},
'LT_PL_MICRO_40W':{name:'LED Micro-Prism Panel 40W (2×2)',watts:40,type:'PL',sys:'LTG',lm:4000,cct:'4000K',dim:true,
mount:'recessed',panelType:'micro',ugr:16,

beam:110,luxAt1m:1493,cri:83,ip:'IP20',ies:'PL_MICRO_40W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:44},
brands:{Philips:'RC132V Micro',Legrand:'Panel Micro-Prism 600'},plan:{w:24,h:24},sym:'▤'},
'LT_PL_OPAL_40W':{name:'LED Opal Diffuser Panel 40W (2×2)',watts:40,type:'PL',sys:'LTG',lm:3800,cct:'4000K',dim:false,
mount:'recessed',panelType:'opal',ugr:22,

beam:110,luxAt1m:1418,cri:83,ip:'IP20',ies:'PL_OPAL_40W.ies',mount:'recessed',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:44},
brands:{Philips:'RC065B Opal',Legrand:'Panel Opal 600'},plan:{w:24,h:24},sym:'□'},
// ═══ 1'×4' (300×1200) RECTANGULAR PANELS ═══
'LT_PL_1x4_30W':{name:'LED Panel 30W (1×4)',watts:30,type:'PL',sys:'LTG',lm:3000,cct:'4000K',dim:false,
mount:'recessed',panelType:'edge',ugr:19,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:33},
brands:{Philips:'RC120 30W',Legrand:'Panel 300×1200 30W'},plan:{w:48,h:12},sym:'▬'},
'LT_PL_1x4_40W':{name:'LED Panel 40W (1×4)',watts:40,type:'PL',sys:'LTG',lm:4000,cct:'4000K',dim:false,
mount:'recessed',panelType:'edge',ugr:19,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:44},
brands:{Philips:'RC120 40W',Legrand:'Panel 300×1200 40W',Wipro:'Nova'},plan:{w:48,h:12},sym:'▬'},
// ═══ SUSPENDED / PENDANT PANELS ═══
'LT_SP_36W':{name:'Suspended Panel 36W (600×600)',watts:36,type:'SP',sys:'LTG',lm:3600,cct:'4000K',dim:true,
mount:'suspended',suspLen:1200,

beam:100,luxAt1m:1604,cri:85,ip:'IP20',ies:'SP_36W.ies',mount:'suspended',elev:2400,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:40},
brands:{Philips:'SM120V Pendant',Legrand:'Suspended Panel 600',Wipro:'CleanLite Pend'},plan:{w:24,h:24},sym:'◇'},
'LT_SP_40W':{name:'Suspended Panel 40W (600×600)',watts:40,type:'SP',sys:'LTG',lm:4400,cct:'4000K',dim:true,
mount:'suspended',suspLen:1500,

beam:100,luxAt1m:1960,cri:85,ip:'IP20',ies:'SP_40W.ies',mount:'suspended',elev:2400,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:42},
brands:{Philips:'CoreLine Pend',Legrand:'Susp 600 40W'},plan:{w:24,h:24},sym:'◇'},
'LT_SP_RND_25W':{name:'Suspended Round Pendant 25W',watts:25,type:'SP',sys:'LTG',lm:2500,cct:'3000K',dim:true,
mount:'suspended',suspLen:1500,

beam:100,luxAt1m:1114,cri:85,ip:'IP20',ies:'SP_RND_25W.ies',mount:'suspended',elev:2400,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:28},
brands:{Philips:'Halo Pendant',Legrand:'Round Pendant 25W'},plan:{w:20,h:20},sym:'◎'},
// ═══ LINEAR LIGHT FIXTURES — STRETCHABLE ═══
// len: default length in mm, wpm: watts per meter, stretchable:true, internalLoop at >2400mm
'LT_LN_2FT_10W':{name:'Linear LED 2ft (600mm) 10W',watts:10,type:'LN',sys:'LTG',lm:1000,cct:'4000K',dim:false,
len:600,wpm:16.7,stretchable:true,internalLoop:false,loopAt:0,

beam:120,luxAt1m:318,cri:80,ip:'IP20',ies:'LN_2FT_10W.ies',mount:'surface',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:11},
brands:{Philips:'BN021C 2ft',Legrand:'Linear LED 600',Wipro:'Line 2ft'},plan:{w:24,h:6},sym:'═'},
'LT_LN_4FT_18W':{name:'Linear LED 4ft (1200mm) 18W',watts:18,type:'LN',sys:'LTG',lm:1800,cct:'4000K',dim:false,
len:1200,wpm:15.0,stretchable:true,internalLoop:false,loopAt:0,

beam:120,luxAt1m:573,cri:80,ip:'IP20',ies:'LN_4FT_18W.ies',mount:'surface',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:20},
brands:{Philips:'BN021C 4ft',Legrand:'Linear 1200',Wipro:'Line',Surya:'Tube LED'},plan:{w:48,h:6},sym:'═'},
'LT_LN_4FT_22W':{name:'Linear LED 4ft (1200mm) 22W HO',watts:22,type:'LN',sys:'LTG',lm:2200,cct:'4000K',dim:false,
len:1200,wpm:18.3,stretchable:true,internalLoop:false,loopAt:0,

beam:120,luxAt1m:700,cri:80,ip:'IP20',ies:'LN_4FT_22W.ies',mount:'surface',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:24},
brands:{Philips:'BN022C HO',Legrand:'Linear 1200 HO'},plan:{w:48,h:6},sym:'═'},
'LT_LN_4FT_36W':{name:'Linear LED 4ft Twin (1200mm) 36W',watts:36,type:'LN',sys:'LTG',lm:3600,cct:'6500K',dim:false,
len:1200,wpm:30.0,stretchable:true,internalLoop:false,loopAt:0,

beam:120,luxAt1m:1146,cri:80,ip:'IP20',ies:'LN_4FT_36W.ies',mount:'surface',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:40},
brands:{Philips:'BN024C Twin',Legrand:'Linear 1200 Twin'},plan:{w:48,h:8},sym:'══'},
'LT_LN_5FT_24W':{name:'Linear LED 5ft (1500mm) 24W',watts:24,type:'LN',sys:'LTG',lm:2400,cct:'4000K',dim:false,
len:1500,wpm:16.0,stretchable:true,internalLoop:false,loopAt:0,

beam:120,luxAt1m:764,cri:80,ip:'IP20',ies:'LN_5FT_24W.ies',mount:'surface',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:27},
brands:{Philips:'BN021C 5ft',Legrand:'Linear 1500'},plan:{w:60,h:6},sym:'═'},
'LT_LN_8FT_48W':{name:'Linear LED 8ft (2400mm) 48W',watts:48,type:'LN',sys:'LTG',lm:4800,cct:'4000K',dim:true,
len:2400,wpm:20.0,stretchable:true,internalLoop:true,loopAt:2400,

beam:120,luxAt1m:1528,cri:80,ip:'IP20',ies:'LN_8FT_48W.ies',mount:'surface',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:53},
brands:{Philips:'BN022C 8ft',Legrand:'Linear 2400'},plan:{w:96,h:6},sym:'═══'},
'LT_LN_CONT_40W':{name:'Linear Continuous 3m 40W',watts:40,type:'LN',sys:'LTG',lm:4000,cct:'4000K',dim:true,
len:3000,wpm:13.3,stretchable:true,internalLoop:true,loopAt:2400,

beam:120,luxAt1m:1273,cri:80,ip:'IP20',ies:'LN_CONT_40W.ies',mount:'surface',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:44},
brands:{Philips:'TrueLine Cont',Legrand:'Linear Continuous 3m'},plan:{w:120,h:6},sym:'════'},
'LT_LN_CONT_60W':{name:'Linear Continuous 3m 60W HO',watts:60,type:'LN',sys:'LTG',lm:6000,cct:'4000K',dim:true,
len:3000,wpm:20.0,stretchable:true,internalLoop:true,loopAt:2400,

beam:120,luxAt1m:1910,cri:80,ip:'IP20',ies:'LN_CONT_60W.ies',mount:'surface',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:67},
brands:{Philips:'TrueLine HO',Legrand:'Linear Cont HO 3m'},plan:{w:120,h:8},sym:'════'},
// ═══ SUSPENDED LINEAR / PENDANT LINEAR ═══
'LT_SLN_4FT_30W':{name:'Suspended Linear 4ft 30W',watts:30,type:'SLN',sys:'LTG',lm:3000,cct:'4000K',dim:true,
len:1200,wpm:25.0,stretchable:true,internalLoop:false,loopAt:0,mount:'suspended',suspLen:1500,

beam:100,luxAt1m:1337,cri:85,ip:'IP20',ies:'SLN_4FT_30W.ies',mount:'suspended',elev:2400,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:33},
brands:{Philips:'CoreLine Pendant',Legrand:'Susp Linear 1200'},plan:{w:48,h:8},sym:'═'},
'LT_SLN_8FT_60W':{name:'Suspended Linear 8ft 60W',watts:60,type:'SLN',sys:'LTG',lm:6000,cct:'4000K',dim:true,
len:2400,wpm:25.0,stretchable:true,internalLoop:true,loopAt:2400,mount:'suspended',suspLen:1800,

beam:100,luxAt1m:2673,cri:85,ip:'IP20',ies:'SLN_8FT_60W.ies',mount:'suspended',elev:2400,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:67},
brands:{Philips:'TrueLine Pendant',Legrand:'Susp Linear 2400'},plan:{w:96,h:8},sym:'═══'},
'LT_SLN_RING_36W':{name:'Suspended Ring Light 36W',watts:36,type:'SLN',sys:'LTG',lm:3600,cct:'3000K',dim:true,
mount:'suspended',suspLen:2000,

beam:100,luxAt1m:1604,cri:85,ip:'IP20',ies:'SLN_RING_36W.ies',mount:'suspended',elev:2400,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:40},
brands:{Philips:'Halo Ring',Legrand:'Ring Pendant 36W'},plan:{w:24,h:24},sym:'○'},
// ═══ SURFACE MOUNT LIGHTS ═══
'LT_SF_18W':{name:'Surface LED Round 18W',watts:18,type:'SF',sys:'LTG',lm:1800,cct:'4000K',dim:false,
mount:'surface',

beam:120,luxAt1m:573,cri:80,ip:'IP20',ies:'SF_18W.ies',mount:'surface',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:20},
brands:{Philips:'SM120V',Legrand:'Surface Round 18W',Havells:'Trim NXT Surface'},plan:{w:18,h:18},sym:'○'},
'LT_SF_24W':{name:'Surface LED Square 24W',watts:24,type:'SF',sys:'LTG',lm:2400,cct:'4000K',dim:false,
mount:'surface',

beam:120,luxAt1m:764,cri:80,ip:'IP20',ies:'SF_24W.ies',mount:'surface',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:27},
brands:{Philips:'SM120V Sq',Legrand:'Surface Sq 24W'},plan:{w:20,h:20},sym:'□'},
// ═══ TRACK LIGHTS / SPOTLIGHTS ═══
'LT_TR_7W':{name:'Track Spot 7W COB',watts:7,type:'TR',sys:'LTG',lm:630,cct:'3000K',dim:true,

beam:25,luxAt1m:4230,cri:90,ip:'IP20',ies:'TR_7W.ies',mount:'track',elev:2600,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:8},
brands:{Philips:'Greenspace Mini',Legrand:'Track Spot 7W',Wipro:'Spot Mini'},plan:{w:14,h:14},sym:'●'},
'LT_TR_14W':{name:'Track Spot 14W COB',watts:14,type:'TR',sys:'LTG',lm:1200,cct:'3000K',dim:true,

beam:25,luxAt1m:8057,cri:90,ip:'IP20',ies:'TR_14W.ies',mount:'track',elev:2600,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:16},
brands:{Philips:'Greenspace',Legrand:'Track Spot 14W',Wipro:'Spot'},plan:{w:16,h:16},sym:'●'},
'LT_TR_24W':{name:'Track Spot 24W',watts:24,type:'TR',sys:'LTG',lm:2200,cct:'3000K',dim:true,

beam:25,luxAt1m:14771,cri:90,ip:'IP20',ies:'TR_24W.ies',mount:'track',elev:2600,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:27},
brands:{Philips:'Greenspace Accent',Legrand:'Track 24W Zoom'},plan:{w:18,h:18},sym:'●'},
'LT_TR_35W':{name:'Track Spot 35W Pro',watts:35,type:'TR',sys:'LTG',lm:3500,cct:'3000K/4000K',dim:true,

beam:25,luxAt1m:23500,cri:90,ip:'IP20',ies:'TR_35W.ies',mount:'track',elev:2600,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:39},
brands:{Philips:'StyliD Gen3',Legrand:'Track Pro 35W'},plan:{w:20,h:20},sym:'●'},
// ═══ WALL WASHERS / WALL LIGHTS ═══
'LT_WL_7W':{name:'Wall Light 7W LED',watts:7,type:'WL',sys:'LTG',lm:600,cct:'3000K',dim:true,

beam:90,luxAt1m:326,cri:90,ip:'IP20',ies:'WL_7W.ies',mount:'wall',elev:2100,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:8},
brands:{Philips:'BCS Wall',Legrand:'Arteor Wall Light'},plan:{w:14,h:10},sym:'◗'},
'LT_WL_10W':{name:'Wall Washer 10W LED',watts:10,type:'WL',sys:'LTG',lm:800,cct:'3000K',dim:true,

beam:90,luxAt1m:435,cri:90,ip:'IP20',ies:'WL_10W.ies',mount:'wall',elev:2100,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:11},
brands:{Philips:'BCS Washer',Legrand:'Wall Wash 10W',Wipro:'Astra'},plan:{w:16,h:10},sym:'◗'},
'LT_WL_18W':{name:'Wall Washer 18W Linear',watts:18,type:'WL',sys:'LTG',lm:1600,cct:'3000K',dim:true,

beam:90,luxAt1m:869,cri:90,ip:'IP20',ies:'WL_18W.ies',mount:'wall',elev:2100,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:20},
brands:{Philips:'LineaFlux',Legrand:'Linear Wash 18W'},plan:{w:40,h:8},sym:'◗'},
// ═══ BATTEN / INDUSTRIAL LIGHTS ═══
'LT_BT_18W':{name:'LED Batten 18W 2ft',watts:18,type:'BT',sys:'LTG',lm:1800,cct:'6500K',dim:false,

beam:120,luxAt1m:573,cri:70,ip:'IP20',ies:'BT_18W.ies',mount:'surface',elev:2700,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Lighting',sysType:'balanced',apparent:21},
brands:{Philips:'BN021C',Legrand:'Batten 2ft',Wipro:'Line',Surya:'Batten'},plan:{w:24,h:6},sym:'═'},
'LT_BT_36W':{name:'LED Batten 36W 4ft',watts:36,type:'BT',sys:'LTG',lm:3600,cct:'6500K',dim:false,

beam:120,luxAt1m:1146,cri:70,ip:'IP20',ies:'BT_36W.ies',mount:'surface',elev:2700,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Lighting',sysType:'balanced',apparent:42},
brands:{Philips:'BN024C',Legrand:'Batten 4ft Twin'},plan:{w:48,h:8},sym:'══'},
'LT_IND_80W':{name:'Industrial High Bay 80W',watts:80,type:'IND',sys:'LTG',lm:10400,cct:'5000K',dim:true,

beam:90,luxAt1m:5651,cri:80,ip:'IP65',ies:'IND_80W.ies',mount:'suspended',elev:6000,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:84},
brands:{Philips:'BY120P',Legrand:'High Bay 80W',Havells:'HB Pro'},plan:{w:28,h:28},sym:'◉'},
'LT_IND_150W':{name:'Industrial High Bay 150W',watts:150,type:'IND',sys:'LTG',lm:20250,cct:'5000K',dim:true,

beam:90,luxAt1m:11004,cri:80,ip:'IP65',ies:'IND_150W.ies',mount:'suspended',elev:6000,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:158},
brands:{Philips:'BY481P',Legrand:'High Bay 150W'},plan:{w:34,h:34},sym:'◉'},
'LT_IND_200W':{name:'Industrial High Bay 200W',watts:200,type:'IND',sys:'LTG',lm:27000,cct:'5000K',dim:true,

beam:90,luxAt1m:14672,cri:80,ip:'IP65',ies:'IND_200W.ies',mount:'suspended',elev:6000,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:211},
brands:{Philips:'BY481P 200',Legrand:'High Bay 200W'},plan:{w:38,h:38},sym:'◉'},
// ═══ OUTDOOR / BOLLARD / FLOOD ═══
'LT_FL_50W':{name:'LED Floodlight 50W IP65',watts:50,type:'FL',sys:'LTG',lm:5000,cct:'5000K',dim:false,

beam:120,luxAt1m:1592,cri:70,ip:'IP65',ies:'FL_50W.ies',mount:'surface',elev:3000,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:56},
brands:{Philips:'BVP135',Legrand:'Flood 50W IP65',Havells:'Jeta'},plan:{w:22,h:18},sym:'▣'},
'LT_FL_100W':{name:'LED Floodlight 100W IP65',watts:100,type:'FL',sys:'LTG',lm:10000,cct:'5000K',dim:false,

beam:120,luxAt1m:3183,cri:70,ip:'IP65',ies:'FL_100W.ies',mount:'surface',elev:3000,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:105},
brands:{Philips:'BVP141',Legrand:'Flood 100W'},plan:{w:26,h:20},sym:'▣'},
'LT_BL_10W':{name:'Bollard Light 10W IP54',watts:10,type:'BL',sys:'LTG',lm:800,cct:'3000K',dim:false,

beam:360,luxAt1m:64,cri:80,ip:'IP54',ies:'BL_10W.ies',mount:'bollard',elev:900,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:11},
brands:{Philips:'BGP130',Legrand:'Bollard LED 10W'},plan:{w:14,h:14},sym:'▮'},
// ═══ EMERGENCY / EXIT LIGHTS ═══
'LT_EM_3W':{name:'Emergency Light 3W LED',watts:3,type:'EM',sys:'EDB',lm:300,cct:'6500K',dim:false,battery:'3hrs',

beam:120,luxAt1m:95,cri:70,ip:'IP20',ies:'EM_3W.ies',mount:'wall',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:3},
brands:{Havells:'Reo',Crompton:'Energion',Legrand:'Emergency LED 3W'},plan:{w:14,h:14},sym:'⚡'},
'LT_EM_5W':{name:'Emergency Light 5W LED',watts:5,type:'EM',sys:'EDB',lm:500,cct:'6500K',dim:false,battery:'3hrs',

beam:120,luxAt1m:159,cri:70,ip:'IP20',ies:'EM_5W.ies',mount:'wall',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:6},
brands:{Havells:'Reo Plus',Legrand:'Emergency 5W IP65'},plan:{w:16,h:14},sym:'⚡'},
'LT_EM_TWIN_8W':{name:'Emergency Twin Spot 8W',watts:8,type:'EM',sys:'EDB',lm:800,cct:'6500K',dim:false,battery:'3hrs',

beam:120,luxAt1m:255,cri:70,ip:'IP20',ies:'EM_TWIN_8W.ies',mount:'wall',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:9},
brands:{Havells:'Twin Reo',Legrand:'Twin Spot Emergency'},plan:{w:20,h:14},sym:'⚡⚡'},
'LT_EX_8W':{name:'Exit Sign LED 8W',watts:8,type:'EX',sys:'EDB',lm:100,cct:'Green',dim:false,battery:'3hrs',

beam:120,luxAt1m:32,cri:70,ip:'IP20',ies:'EX_8W.ies',mount:'wall',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:9},
brands:{Havells:'Exit Sign',Legrand:'Exit Sign LED',Crompton:'Exit'},plan:{w:20,h:10},sym:'EXIT'},
'LT_EX_EXIT_COMBO':{name:'Exit + Emergency Combo 10W',watts:10,type:'EX',sys:'EDB',lm:400,cct:'6500K',dim:false,battery:'3hrs',

beam:120,luxAt1m:127,cri:70,ip:'IP20',ies:'EX_EXIT_COMBO.ies',mount:'wall',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:11},
brands:{Legrand:'Exit Combo LED',Havells:'Exit+EM'},plan:{w:22,h:12},sym:'EXIT'},
// ═══ DECORATIVE / COVE LIGHTS ═══
'LT_COVE_8W':{name:'LED Cove Strip 8W/m (per meter)',watts:8,type:'COVE',sys:'LTG',lm:600,cct:'3000K',dim:true,
len:1000,wpm:8.0,stretchable:true,internalLoop:false,loopAt:5000,

beam:120,luxAt1m:191,cri:90,ip:'IP20',ies:'COVE_8W.ies',mount:'recessed',elev:2700,
conn:{voltage:24,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:8},
brands:{Philips:'Fortimo LED Strip',Legrand:'LED Strip 8W/m'},plan:{w:40,h:4},sym:'─'},
'LT_COVE_14W':{name:'LED Cove Strip 14W/m HO (per meter)',watts:14,type:'COVE',sys:'LTG',lm:1100,cct:'3000K/4000K',dim:true,
len:1000,wpm:14.0,stretchable:true,internalLoop:false,loopAt:5000,
beam:120,luxAt1m:85,cri:90,ip:'IP20',ies:'COVE_14W.ies',mount:'recessed',elev:2700,
conn:{voltage:24,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:15},
brands:{Philips:'Fortimo HE Strip',Legrand:'LED Strip HO 14W/m'},plan:{w:40,h:4},sym:'─'},
// ═══════════════════════════════════════════════════════════════
// ═══ OFFICE FIXTURES — Troffer / Task / Under-Cabinet / Conference ═══
// ═══════════════════════════════════════════════════════════════
'LT_OFF_TROF_2x2_30W':{name:'Recessed Troffer 2×2 30W',watts:30,type:'OFF',sys:'LTG',lm:3300,cct:'4000K',dim:true,
beam:110,luxAt1m:260,cri:83,ip:'IP20',ies:'TROF_2x2_30.ies',mount:'recessed',elev:2700,ugr:19,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:33},
brands:{Philips:'RC132V SmartBright',Legrand:'Office Troffer 2×2',Wipro:'CleanRoom',Havells:'CleanLux'},plan:{w:24,h:24},sym:'▦'},
'LT_OFF_TROF_2x2_40W':{name:'Recessed Troffer 2×2 40W HO',watts:40,type:'OFF',sys:'LTG',lm:4400,cct:'4000K',dim:true,
beam:110,luxAt1m:350,cri:85,ip:'IP20',ies:'TROF_2x2_40.ies',mount:'recessed',elev:2700,ugr:19,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:44},
brands:{Philips:'RC132V HO',Legrand:'Office Troffer 40W Pro',Wipro:'CleanLite HO'},plan:{w:24,h:24},sym:'▦'},
'LT_OFF_TROF_2x4_50W':{name:'Recessed Troffer 2×4 50W',watts:50,type:'OFF',sys:'LTG',lm:5500,cct:'4000K',dim:true,
beam:110,luxAt1m:435,cri:85,ip:'IP20',ies:'TROF_2x4_50.ies',mount:'recessed',elev:2700,ugr:19,
conn:{voltage:230,poles:1,pf:0.92,loadClass:'Lighting',sysType:'balanced',apparent:54},
brands:{Philips:'RC134V 2×4',Legrand:'Office Troffer 2×4 50W'},plan:{w:48,h:24},sym:'▦'},
'LT_OFF_TROF_2x4_60W':{name:'Recessed Troffer 2×4 60W HO',watts:60,type:'OFF',sys:'LTG',lm:6600,cct:'4000K',dim:true,
beam:110,luxAt1m:520,cri:85,ip:'IP20',ies:'TROF_2x4_60.ies',mount:'recessed',elev:2700,ugr:19,
conn:{voltage:230,poles:1,pf:0.92,loadClass:'Lighting',sysType:'balanced',apparent:65},
brands:{Philips:'RC134V HO',Legrand:'Troffer 2×4 60W'},plan:{w:48,h:24},sym:'▦'},
'LT_OFF_TASK_6W':{name:'LED Task Light 6W USB',watts:6,type:'OFF',sys:'LTG',lm:500,cct:'4000K',dim:true,
beam:60,luxAt1m:250,cri:90,ip:'IP20',ies:'TASK_6W.ies',mount:'desk',elev:750,
conn:{voltage:5,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:6},
brands:{Philips:'Desk LED',Legrand:'Task Lamp USB'},plan:{w:10,h:10},sym:'◌'},
'LT_OFF_TASK_12W':{name:'LED Task Light 12W Clamp',watts:12,type:'OFF',sys:'LTG',lm:1000,cct:'4000K/5000K',dim:true,
beam:45,luxAt1m:500,cri:95,ip:'IP20',ies:'TASK_12W.ies',mount:'desk',elev:750,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:13},
brands:{Philips:'UltraEfficient Desk',Legrand:'Task Pro Clamp'},plan:{w:12,h:12},sym:'◌'},
'LT_OFF_UNDCAB_8W':{name:'Under-Cabinet LED 8W 600mm',watts:8,type:'OFF',sys:'LTG',lm:700,cct:'4000K',dim:false,
beam:120,luxAt1m:55,cri:80,ip:'IP20',ies:'UCAB_8W.ies',mount:'surface_under',elev:2100,len:600,stretchable:false,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Lighting',sysType:'balanced',apparent:9},
brands:{Philips:'CertaFlux Under',Legrand:'Under Cab 600'},plan:{w:24,h:4},sym:'═'},
'LT_OFF_UNDCAB_12W':{name:'Under-Cabinet LED 12W 900mm',watts:12,type:'OFF',sys:'LTG',lm:1050,cct:'4000K',dim:false,
beam:120,luxAt1m:85,cri:80,ip:'IP20',ies:'UCAB_12W.ies',mount:'surface_under',elev:2100,len:900,stretchable:false,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Lighting',sysType:'balanced',apparent:14},
brands:{Philips:'CertaFlux 900',Legrand:'Under Cab 900'},plan:{w:36,h:4},sym:'═'},
'LT_OFF_CONF_36W':{name:'Conference Pendant 36W Ring',watts:36,type:'OFF',sys:'LTG',lm:3600,cct:'3000K',dim:true,dimType:'DALI',
beam:90,luxAt1m:285,cri:90,ip:'IP20',ies:'CONF_RING_36.ies',mount:'suspended',elev:2200,suspLen:1500,
conn:{voltage:230,poles:1,pf:0.92,loadClass:'Lighting',sysType:'balanced',apparent:39},
brands:{Philips:'Halo Ring Conference',Legrand:'Ring 36W DALI'},plan:{w:24,h:24},sym:'◎'},
'LT_OFF_CONF_48W':{name:'Conference Linear 48W DALI',watts:48,type:'OFF',sys:'LTG',lm:4800,cct:'Tunable 3000-5000K',dim:true,dimType:'DALI',
beam:100,luxAt1m:380,cri:92,ip:'IP20',ies:'CONF_LIN_48.ies',mount:'suspended',elev:2200,suspLen:1500,len:1500,stretchable:true,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:51},
brands:{Philips:'PowerBalance Gen2',Legrand:'Conference Linear DALI'},plan:{w:60,h:8},sym:'═'},
// ═══════════════════════════════════════════════════════════════
// ═══ RESIDENTIAL — Chandelier / Sconce / Bath Vanity / Ceiling Fan Light / Pendant ═══
// ═══════════════════════════════════════════════════════════════
'LT_RES_CHAND_40W':{name:'Chandelier LED 40W Modern',watts:40,type:'RES',sys:'LTG',lm:3200,cct:'3000K',dim:true,
beam:360,luxAt1m:255,cri:90,ip:'IP20',ies:'CHAND_40W.ies',mount:'pendant',elev:2200,suspLen:800,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:44},
brands:{Philips:'LED Chandelier',Legrand:'Decorative Chandelier'},plan:{w:24,h:24},sym:'❋'},
'LT_RES_CHAND_60W':{name:'Chandelier LED 60W Crystal',watts:60,type:'RES',sys:'LTG',lm:4800,cct:'3000K',dim:true,
beam:360,luxAt1m:380,cri:90,ip:'IP20',ies:'CHAND_60W.ies',mount:'pendant',elev:2200,suspLen:1000,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:67},
brands:{Philips:'Crystal LED',Legrand:'Crystal Chandelier'},plan:{w:30,h:30},sym:'❋'},
'LT_RES_CHAND_80W':{name:'Chandelier LED 80W Grand',watts:80,type:'RES',sys:'LTG',lm:6400,cct:'3000K',dim:true,
beam:360,luxAt1m:510,cri:92,ip:'IP20',ies:'CHAND_80W.ies',mount:'pendant',elev:2500,suspLen:1200,
conn:{voltage:230,poles:1,pf:0.92,loadClass:'Lighting',sysType:'balanced',apparent:87},
brands:{Philips:'Grand LED'},plan:{w:36,h:36},sym:'❋'},
'LT_RES_PEND_15W':{name:'Pendant Light 15W Mini',watts:15,type:'RES',sys:'LTG',lm:1200,cct:'3000K',dim:true,
beam:180,luxAt1m:95,cri:90,ip:'IP20',ies:'PEND_15W.ies',mount:'pendant',elev:2000,suspLen:600,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:17},
brands:{Philips:'MyLiving Pend',Legrand:'Mini Pendant'},plan:{w:14,h:14},sym:'◇'},
'LT_RES_PEND_25W':{name:'Pendant Light 25W Dome',watts:25,type:'RES',sys:'LTG',lm:2000,cct:'3000K',dim:true,
beam:120,luxAt1m:160,cri:90,ip:'IP20',ies:'PEND_25W.ies',mount:'pendant',elev:2000,suspLen:800,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:28},
brands:{Philips:'MyLiving Dome',Legrand:'Dome Pendant'},plan:{w:18,h:18},sym:'◇'},
'LT_RES_SCONCE_7W':{name:'Wall Sconce 7W LED',watts:7,type:'RES',sys:'LTG',lm:600,cct:'3000K',dim:true,
beam:90,luxAt1m:190,cri:90,ip:'IP20',ies:'SCONCE_7W.ies',mount:'wall',elev:2100,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:8},
brands:{Philips:'myLiving Wall',Legrand:'Wall Sconce LED'},plan:{w:12,h:14},sym:'◗'},
'LT_RES_SCONCE_12W':{name:'Wall Sconce 12W Up/Down',watts:12,type:'RES',sys:'LTG',lm:1000,cct:'3000K',dim:true,
beam:120,luxAt1m:160,cri:90,ip:'IP44',ies:'SCONCE_12W.ies',mount:'wall',elev:2100,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:13},
brands:{Philips:'myLiving Bi',Legrand:'Sconce Up/Down'},plan:{w:14,h:16},sym:'◗'},
'LT_RES_BATH_12W':{name:'Bath Vanity LED 12W IP44',watts:12,type:'RES',sys:'LTG',lm:1000,cct:'4000K',dim:false,
beam:110,luxAt1m:80,cri:90,ip:'IP44',ies:'BATH_12W.ies',mount:'wall',elev:2100,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:13},
brands:{Philips:'Bathroom LED',Legrand:'Bath Vanity 12W'},plan:{w:24,h:8},sym:'◻'},
'LT_RES_BATH_18W':{name:'Bath Vanity LED 18W Mirror',watts:18,type:'RES',sys:'LTG',lm:1600,cct:'4000K',dim:true,
beam:120,luxAt1m:130,cri:92,ip:'IP44',ies:'BATH_18W.ies',mount:'wall',elev:2100,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:20},
brands:{Philips:'Linea Mirror',Legrand:'Mirror Light 18W'},plan:{w:30,h:6},sym:'◻'},
'LT_RES_BATH_24W':{name:'Bath LED 24W Ceiling IP44',watts:24,type:'RES',sys:'LTG',lm:2200,cct:'4000K',dim:false,
beam:120,luxAt1m:175,cri:85,ip:'IP44',ies:'BATH_CEIL_24.ies',mount:'surface',elev:2700,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:27},
brands:{Philips:'CL550 Bath',Legrand:'Bath Ceiling LED'},plan:{w:20,h:20},sym:'○'},
'LT_RES_FAN_30W':{name:'Ceiling Fan Light Kit 30W',watts:30,type:'RES',sys:'LTG',lm:2500,cct:'4000K',dim:true,
beam:120,luxAt1m:200,cri:80,ip:'IP20',ies:'FAN_LIGHT_30.ies',mount:'ceiling_fan',elev:2700,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Lighting',sysType:'balanced',apparent:35},
brands:{Havells:'Stealth LED Fan',Crompton:'Aura Fan'},plan:{w:28,h:28},sym:'⊕'},
'LT_RES_CEIL_15W':{name:'Ceiling Mount Flush 15W',watts:15,type:'RES',sys:'LTG',lm:1350,cct:'3000K',dim:false,
beam:120,luxAt1m:107,cri:80,ip:'IP20',ies:'CEIL_FLUSH_15.ies',mount:'surface',elev:2700,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Lighting',sysType:'balanced',apparent:18},
brands:{Philips:'CL550',Legrand:'Ceiling Flush 15W'},plan:{w:16,h:16},sym:'○'},
'LT_RES_CEIL_24W':{name:'Ceiling Mount Flush 24W',watts:24,type:'RES',sys:'LTG',lm:2200,cct:'4000K',dim:false,
beam:120,luxAt1m:175,cri:80,ip:'IP20',ies:'CEIL_FLUSH_24.ies',mount:'surface',elev:2700,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Lighting',sysType:'balanced',apparent:28},
brands:{Philips:'CL560',Legrand:'Ceiling Flush 24W'},plan:{w:20,h:20},sym:'○'},
'LT_RES_NIGHT_1W':{name:'Night Light 1W Sensor',watts:1,type:'RES',sys:'LTG',lm:50,cct:'2700K',dim:false,
beam:120,luxAt1m:15,cri:70,ip:'IP20',ies:'NIGHT_1W.ies',mount:'wall',elev:300,
conn:{voltage:230,poles:1,pf:0.5,loadClass:'Lighting',sysType:'balanced',apparent:2},
brands:{Legrand:'Night LED Sensor',Havells:'NiteGlow'},plan:{w:8,h:8},sym:'○'},
// ═══════════════════════════════════════════════════════════════
// ═══ EXTERNAL — Pole / Wall Pack / Parking / Landscape / Facade / Pathway ═══
// ═══════════════════════════════════════════════════════════════
'LT_EXT_POLE_50W':{name:'Pole Mount Street 50W IP66',watts:50,type:'EXT',sys:'LTG',lm:6500,cct:'5000K',dim:false,
beam:140,luxAt1m:515,cri:70,ip:'IP66',ies:'POLE_50W.ies',mount:'pole',elev:4000,poleHt:4000,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:53},
brands:{Philips:'BRP120',Legrand:'Street LED 50W',Havells:'Jeta Pole'},plan:{w:22,h:18},sym:'⚐'},
'LT_EXT_POLE_80W':{name:'Pole Mount Street 80W IP66',watts:80,type:'EXT',sys:'LTG',lm:10400,cct:'5000K',dim:true,
beam:140,luxAt1m:825,cri:70,ip:'IP66',ies:'POLE_80W.ies',mount:'pole',elev:6000,poleHt:6000,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:84},
brands:{Philips:'BRP130',Legrand:'Street LED 80W'},plan:{w:26,h:20},sym:'⚐'},
'LT_EXT_POLE_120W':{name:'Pole Mount Street 120W IP66',watts:120,type:'EXT',sys:'LTG',lm:15600,cct:'5000K',dim:true,
beam:140,luxAt1m:1238,cri:70,ip:'IP66',ies:'POLE_120W.ies',mount:'pole',elev:8000,poleHt:8000,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:126},
brands:{Philips:'BRP381',Legrand:'Street LED 120W'},plan:{w:30,h:22},sym:'⚐'},
'LT_EXT_POLE_200W':{name:'Pole Mount Area 200W IP66',watts:200,type:'EXT',sys:'LTG',lm:26000,cct:'5000K',dim:true,
beam:120,luxAt1m:2065,cri:70,ip:'IP66',ies:'POLE_200W.ies',mount:'pole',elev:10000,poleHt:10000,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:211},
brands:{Philips:'BRP392',Legrand:'Area Light 200W'},plan:{w:34,h:24},sym:'⚐'},
'LT_EXT_WALLPK_20W':{name:'Wall Pack 20W IP65',watts:20,type:'EXT',sys:'LTG',lm:2400,cct:'5000K',dim:false,
beam:120,luxAt1m:190,cri:70,ip:'IP65',ies:'WALLPK_20W.ies',mount:'wall',elev:3000,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:22},
brands:{Philips:'BWC110',Legrand:'Wall Pack 20W'},plan:{w:14,h:12},sym:'▣'},
'LT_EXT_WALLPK_40W':{name:'Wall Pack 40W IP65',watts:40,type:'EXT',sys:'LTG',lm:4800,cct:'5000K',dim:false,
beam:120,luxAt1m:381,cri:70,ip:'IP65',ies:'WALLPK_40W.ies',mount:'wall',elev:3500,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:44},
brands:{Philips:'BWC120',Legrand:'Wall Pack 40W'},plan:{w:18,h:14},sym:'▣'},
'LT_EXT_PARK_100W':{name:'Parking LED 100W IP65',watts:100,type:'EXT',sys:'LTG',lm:13000,cct:'5000K',dim:false,
beam:110,luxAt1m:1032,cri:70,ip:'IP65',ies:'PARK_100W.ies',mount:'surface_ceil',elev:3500,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:105},
brands:{Philips:'BY480P',Legrand:'Parking LED 100W'},plan:{w:28,h:28},sym:'▣'},
'LT_EXT_PARK_150W':{name:'Parking LED 150W IP65',watts:150,type:'EXT',sys:'LTG',lm:19500,cct:'5000K',dim:false,
beam:110,luxAt1m:1548,cri:70,ip:'IP65',ies:'PARK_150W.ies',mount:'surface_ceil',elev:4000,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:158},
brands:{Philips:'BY481P Parking',Legrand:'Parking 150W'},plan:{w:32,h:32},sym:'▣'},
'LT_EXT_LAND_5W':{name:'Landscape Spike 5W IP67',watts:5,type:'EXT',sys:'LTG',lm:400,cct:'3000K',dim:false,
beam:30,luxAt1m:430,cri:80,ip:'IP67',ies:'LAND_5W.ies',mount:'ground',elev:0,
conn:{voltage:24,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:6},
brands:{Philips:'Garden Spike',Legrand:'Landscape 5W'},plan:{w:8,h:8},sym:'▲'},
'LT_EXT_LAND_10W':{name:'Landscape Spotlight 10W IP67',watts:10,type:'EXT',sys:'LTG',lm:800,cct:'3000K',dim:false,
beam:25,luxAt1m:1300,cri:80,ip:'IP67',ies:'LAND_10W.ies',mount:'ground',elev:0,
conn:{voltage:24,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:11},
brands:{Philips:'Garden Spot',Legrand:'Landscape Spot 10W'},plan:{w:10,h:10},sym:'▲'},
'LT_EXT_FAC_18W':{name:'Facade Washer 18W IP65',watts:18,type:'EXT',sys:'LTG',lm:1600,cct:'3000K/RGBW',dim:true,dimType:'DMX',
beam:10,luxAt1m:5100,cri:80,ip:'IP65',ies:'FAC_18W.ies',mount:'surface',elev:1000,len:600,stretchable:true,
conn:{voltage:24,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:19},
brands:{Philips:'ColorGraze',Legrand:'Facade Wash 18W'},plan:{w:24,h:6},sym:'═'},
'LT_EXT_FAC_36W':{name:'Facade Washer 36W IP65',watts:36,type:'EXT',sys:'LTG',lm:3200,cct:'3000K/RGBW',dim:true,dimType:'DMX',
beam:10,luxAt1m:10200,cri:80,ip:'IP65',ies:'FAC_36W.ies',mount:'surface',elev:1000,len:1000,stretchable:true,
conn:{voltage:24,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:38},
brands:{Philips:'ColorGraze Pro',Legrand:'Facade Wash 36W'},plan:{w:40,h:6},sym:'═'},
'LT_EXT_PATH_7W':{name:'Pathway Light 7W IP54 Bollard',watts:7,type:'EXT',sys:'LTG',lm:500,cct:'3000K',dim:false,
beam:360,luxAt1m:40,cri:80,ip:'IP54',ies:'PATH_7W.ies',mount:'bollard',elev:800,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:8},
brands:{Philips:'Pedestal LED',Legrand:'Pathway Bollard 7W'},plan:{w:12,h:12},sym:'▮'},
'LT_EXT_STEP_3W':{name:'Step Light 3W IP65 Recessed',watts:3,type:'EXT',sys:'LTG',lm:200,cct:'3000K',dim:false,
beam:120,luxAt1m:60,cri:80,ip:'IP65',ies:'STEP_3W.ies',mount:'wall',elev:200,
conn:{voltage:230,poles:1,pf:0.85,loadClass:'Lighting',sysType:'balanced',apparent:4},
brands:{Philips:'Step Light',Legrand:'Step LED 3W Recessed'},plan:{w:10,h:6},sym:'▭'},
'LT_EXT_CANOPY_40W':{name:'Canopy Light 40W IP65',watts:40,type:'EXT',sys:'LTG',lm:4800,cct:'5000K',dim:false,
beam:120,luxAt1m:381,cri:70,ip:'IP65',ies:'CANOPY_40W.ies',mount:'surface_ceil',elev:3000,
conn:{voltage:230,poles:1,pf:0.92,loadClass:'Lighting',sysType:'balanced',apparent:43},
brands:{Philips:'BY120P Canopy',Legrand:'Canopy LED 40W'},plan:{w:20,h:20},sym:'▣'},
// ═══════════════════════════════════════════════════════════════
// ═══ INDUSTRIAL — Explosion Proof / Vapor Tight / Clean Room / Low Bay ═══
// ═══════════════════════════════════════════════════════════════
'LT_IND_EXPL_40W':{name:'Explosion Proof 40W ATEX Zone 1',watts:40,type:'IND',sys:'LTG',lm:4800,cct:'5000K',dim:false,
beam:120,luxAt1m:381,cri:70,ip:'IP66',ies:'EXPL_40W.ies',mount:'surface',elev:3500,atex:'Zone 1/21',
conn:{voltage:230,poles:1,pf:0.92,loadClass:'Lighting',sysType:'balanced',apparent:43},
brands:{Philips:'BY480X',Legrand:'Explosion 40W'},plan:{w:22,h:10},sym:'⊗'},
'LT_IND_EXPL_80W':{name:'Explosion Proof 80W ATEX Zone 1',watts:80,type:'IND',sys:'LTG',lm:9600,cct:'5000K',dim:false,
beam:110,luxAt1m:762,cri:70,ip:'IP66',ies:'EXPL_80W.ies',mount:'surface',elev:4000,atex:'Zone 1/21',
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:84},
brands:{Philips:'BY481X',Legrand:'Explosion 80W'},plan:{w:30,h:12},sym:'⊗'},
'LT_IND_EXPL_120W':{name:'Explosion Proof 120W ATEX Zone 2',watts:120,type:'IND',sys:'LTG',lm:14400,cct:'5000K',dim:false,
beam:110,luxAt1m:1143,cri:70,ip:'IP66',ies:'EXPL_120W.ies',mount:'surface',elev:5000,atex:'Zone 2/22',
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:126},
brands:{Philips:'BY482X'},plan:{w:36,h:12},sym:'⊗'},
'LT_IND_VT_20W':{name:'Vapor Tight 20W IP65',watts:20,type:'IND',sys:'LTG',lm:2400,cct:'5000K',dim:false,
beam:120,luxAt1m:190,cri:70,ip:'IP65',ies:'VT_20W.ies',mount:'surface',elev:3000,
conn:{voltage:230,poles:1,pf:0.9,loadClass:'Lighting',sysType:'balanced',apparent:22},
brands:{Philips:'Pacific LED VT',Legrand:'Vapor Tight 20W'},plan:{w:24,h:8},sym:'⊞'},
'LT_IND_VT_40W':{name:'Vapor Tight 40W IP66',watts:40,type:'IND',sys:'LTG',lm:5200,cct:'5000K',dim:false,
beam:120,luxAt1m:413,cri:70,ip:'IP66',ies:'VT_40W.ies',mount:'surface',elev:3500,
conn:{voltage:230,poles:1,pf:0.92,loadClass:'Lighting',sysType:'balanced',apparent:43},
brands:{Philips:'Pacific LED VT HO',Legrand:'Vapor Tight 40W'},plan:{w:36,h:8},sym:'⊞'},
'LT_IND_VT_60W':{name:'Vapor Tight 60W IP66',watts:60,type:'IND',sys:'LTG',lm:7800,cct:'5000K',dim:false,
beam:120,luxAt1m:619,cri:70,ip:'IP66',ies:'VT_60W.ies',mount:'surface',elev:4000,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:63},
brands:{Philips:'Pacific LED VT 60'},plan:{w:48,h:8},sym:'⊞'},
'LT_IND_CLEAN_36W':{name:'Clean Room Panel 36W IP54',watts:36,type:'IND',sys:'LTG',lm:3600,cct:'4000K',dim:true,
beam:110,luxAt1m:286,cri:90,ip:'IP54',ies:'CLEAN_36W.ies',mount:'recessed',elev:2700,ugr:16,
conn:{voltage:230,poles:1,pf:0.92,loadClass:'Lighting',sysType:'balanced',apparent:39},
brands:{Philips:'CleanFlux',Legrand:'Clean Room 36W'},plan:{w:24,h:24},sym:'□'},
'LT_IND_CLEAN_50W':{name:'Clean Room Panel 50W IP54',watts:50,type:'IND',sys:'LTG',lm:5500,cct:'4000K',dim:true,
beam:110,luxAt1m:437,cri:90,ip:'IP54',ies:'CLEAN_50W.ies',mount:'recessed',elev:2700,ugr:16,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:53},
brands:{Philips:'CleanFlux HO'},plan:{w:24,h:24},sym:'□'},
'LT_IND_LOWBAY_40W':{name:'Low Bay 40W IP50',watts:40,type:'IND',sys:'LTG',lm:5200,cct:'5000K',dim:false,
beam:90,luxAt1m:655,cri:80,ip:'IP50',ies:'LOWBAY_40W.ies',mount:'surface_ceil',elev:3500,
conn:{voltage:230,poles:1,pf:0.92,loadClass:'Lighting',sysType:'balanced',apparent:43},
brands:{Philips:'BY120P Low',Legrand:'Low Bay 40W'},plan:{w:24,h:24},sym:'◉'},
'LT_IND_LOWBAY_80W':{name:'Low Bay 80W IP50',watts:80,type:'IND',sys:'LTG',lm:10400,cct:'5000K',dim:true,
beam:90,luxAt1m:1310,cri:80,ip:'IP50',ies:'LOWBAY_80W.ies',mount:'surface_ceil',elev:4500,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:84},
brands:{Philips:'BY120P 80W'},plan:{w:28,h:28},sym:'◉'},
'LT_IND_HB_300W':{name:'High Bay LED 300W IP65',watts:300,type:'IND',sys:'LTG',lm:42000,cct:'5000K',dim:true,
beam:90,luxAt1m:5290,cri:80,ip:'IP65',ies:'HB_300W.ies',mount:'suspended',elev:10000,suspLen:500,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:316},
brands:{Philips:'BY698P'},plan:{w:40,h:40},sym:'◉'},
'LT_IND_HB_400W':{name:'High Bay LED 400W IP65',watts:400,type:'IND',sys:'LTG',lm:56000,cct:'5000K',dim:true,
beam:60,luxAt1m:11270,cri:80,ip:'IP65',ies:'HB_400W.ies',mount:'suspended',elev:12000,suspLen:500,
conn:{voltage:230,poles:1,pf:0.95,loadClass:'Lighting',sysType:'balanced',apparent:421},
brands:{Philips:'GreenPerform'},plan:{w:44,h:44},sym:'◉'}
};

// ─── SOCKET EDIT POPUP (Right-click on socket) — Revit-Style Connector Properties ───
function ctxEditSocket(sockId){
var sk=EL_SOCKETS.find(function(s){return s.id===sockId;});
if(!sk)return;
var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType];
if(!info)return;
var sysKey=(info.sys==='MULTI'?'UPS':(info.sys||sk.sys||'UTL'));
var sysInfo=ELEC_SYS[sysKey];
var col=sysInfo?.col||'#333';
hideCtx();
var prev=document.getElementById('socketEditPopup');if(prev)prev.remove();
var pop=document.createElement('div');
pop.id='socketEditPopup';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid '+col+';border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:480px;max-width:580px;max-height:90vh;overflow-y:auto;';
var isLight=!!LIGHT_DB[sk.skType];
var is3P=(sk._poles||info.poles||1)===3||(info.voltage===415);
var pf=sk._pf||info.pf||0.85;
var voltage=sk._voltage||info.voltage||230;
var loadClass=sk._loadClass||info.loadClass||'Power';
var loadType=sk._loadType||'balanced';
var watts=(sk.watts!==undefined&&sk.watts!==null)?sk.watts:(info.defaultLoad||100);
var ratedMax=sk.ratedWatts||info.watts||0;
var apparent=pf>0?Math.round(watts/pf):watts;
var current=voltage>0?parseFloat((apparent/(is3P?voltage*1.732:voltage)).toFixed(2)):0;
// Per-phase apparent loads for unbalanced
var apL1=sk._apL1||0,apL2=sk._apL2||0,apL3=sk._apL3||0;
if(loadType==='balanced'&&is3P){apL1=apL2=apL3=Math.round(apparent/3);}

var h='<div style="background:linear-gradient(135deg,'+col+','+col+'dd);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.85rem">⚡ Connector Element — '+sk.tag+'</span>';
h+='<button onclick="document.getElementById(\'socketEditPopup\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-weight:700">✕</button></div>';
h+='<div style="padding:12px 14px">';

// Revit-style properties table
h+='<table style="width:100%;border-collapse:collapse;font-size:0.72rem;margin-bottom:8px">';
h+='<tr style="background:#E8EAF6"><td colspan="2" style="padding:4px 6px;font-weight:700;color:#1A237E">Electrical — Loads</td></tr>';

// System Type row
h+='<tr><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666;width:45%">System Type</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><select id="skEditSysType" style="width:100%;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem" onchange="skEditUpdateCalc()">';
h+='<option value="balanced"'+(loadType==='balanced'?' selected':'')+'>Power — Balanced</option>';
h+='<option value="unbalanced"'+(loadType==='unbalanced'?' selected':'')+'>Power — Unbalanced</option>';
h+='</select></td></tr>';

// Number of Poles
h+='<tr><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Number of Poles</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><select id="skEditPoles" style="width:80px;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem" onchange="skEditUpdateCalc()">';
h+='<option value="1"'+(is3P?'':' selected')+'>1</option><option value="3"'+(is3P?' selected':'')+'>3</option></select></td></tr>';

// Power Factor State
h+='<tr><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Power Factor State</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><select id="skEditPFState" style="width:100px;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem">';
h+='<option value="Lagging" selected>Lagging</option><option value="Leading">Leading</option><option value="Unity">Unity</option></select></td></tr>';

// Load Classification
h+='<tr><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Load Classification</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><select id="skEditLoadClass" style="width:100%;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem">';
['Power','HVAC','Lighting','Motor','Other'].forEach(function(lc){
h+='<option value="'+lc+'"'+(loadClass===lc?' selected':'')+'>'+lc+'</option>';
});
h+='</select></td></tr>';

// Load Sub-Classification (Revit match)
h+='<tr><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Load Sub-Classification...</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><input id="skEditLoadSub" type="checkbox" '+(sk._loadSub?'checked':'')+'></td></tr>';

// Voltage
h+='<tr><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Voltage</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><select id="skEditVoltage" style="width:120px;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem" onchange="skEditUpdateCalc()">';
[208,220,230,240,380,400,415,440,460].forEach(function(v){
h+='<option value="'+v+'"'+(voltage===v?' selected':'')+'>'+v+'.00 V</option>';
});
h+='</select></td></tr>';

// Socket Rating (max capacity — read only reference)
h+='<tr style="background:#FFF3E0"><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#E65100;font-weight:600">Socket Rating (Max)</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee;color:#E65100;font-weight:700">'+ratedMax+' W ('+info.rating+')</td></tr>';

// Apparent Load (balanced or per-phase)
h+='<tr id="skEditApBalRow"><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Apparent Load</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><input id="skEditApparent" type="number" value="'+apparent+'" style="width:120px;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem" onchange="skEditUpdateCalc()"> VA</td></tr>';

// Per-phase apparent loads (shown for unbalanced)
h+='<tr id="skEditApL1Row" style="display:'+(loadType==='unbalanced'?'table-row':'none')+'"><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#888">Apparent Load Phase 1</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><input id="skEditApL1" type="number" value="'+apL1+'" style="width:120px;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem" onchange="skEditUpdateCalc()"> VA</td></tr>';
h+='<tr id="skEditApL2Row" style="display:'+(loadType==='unbalanced'?'table-row':'none')+'"><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#888">Apparent Load Phase 2</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><input id="skEditApL2" type="number" value="'+apL2+'" style="width:120px;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem" onchange="skEditUpdateCalc()"> VA</td></tr>';
h+='<tr id="skEditApL3Row" style="display:'+(loadType==='unbalanced'?'table-row':'none')+'"><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#888">Apparent Load Phase 3</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><input id="skEditApL3" type="number" value="'+apL3+'" style="width:120px;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem" onchange="skEditUpdateCalc()"> VA</td></tr>';

// Power Factor
h+='<tr><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Power Factor</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><input id="skEditPF" type="number" value="'+pf.toFixed(4)+'" min="0.1" max="1.0" step="0.01" style="width:120px;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem" onchange="skEditUpdateCalc()"></td></tr>';

// Calculated fields
h+='<tr style="background:#F3E5F5"><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Active Power</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee;font-weight:700"><span id="skCalcWatts">'+watts+'</span> W</td></tr>';
h+='<tr style="background:#F3E5F5"><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Current</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee;font-weight:700"><span id="skCalcAmps">'+current+'</span> A</td></tr>';

// Identity Data section
h+='<tr style="background:#E8EAF6"><td colspan="2" style="padding:4px 6px;font-weight:700;color:#1A237E">Identity Data</td></tr>';

// Utility checkbox (Revit match)
h+='<tr><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Utility</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><input id="skEditUtility" type="checkbox" '+(sk._utility?'checked':'')+'></td></tr>';

// Connector Description (Revit match)
h+='<tr><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Connector Description</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><input id="skEditConnDesc" type="text" value="'+(sk._connDesc||info.desc||'')+'" placeholder="Power / Power Supply Connection" style="width:100%;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem"></td></tr>';

// Socket Type
h+='<tr><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Socket Type</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><select id="skEditType" style="width:100%;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem">';
Object.keys(SOCKET_DB).forEach(function(k){h+='<option value="'+k+'"'+(k===sk.skType?' selected':'')+'>'+SOCKET_DB[k].name+'</option>';});
if(isLight){Object.keys(LIGHT_DB).forEach(function(k){h+='<option value="'+k+'"'+(k===sk.skType?' selected':'')+'>'+LIGHT_DB[k].name+'</option>';});}
h+='</select></td></tr>';

// Power System
h+='<tr><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Power System</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><select id="skEditSys" style="width:100%;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem">';
Object.keys(ELEC_SYS).forEach(function(k){h+='<option value="'+k+'"'+(k===sk.sys?' selected':'')+'>'+ELEC_SYS[k].name+'</option>';});
h+='</select></td></tr>';

// Tag
h+='<tr><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Tag</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><input id="skEditTag" type="text" value="'+sk.tag+'" style="width:100%;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem"></td></tr>';

// DB Assignment
h+='<tr><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Assigned DB</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><select id="skEditDB" style="width:100%;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem">';
h+='<option value="">Auto-assign</option>';
EL_DBS.forEach(function(db){h+='<option value="'+db.id+'"'+(sk._dbTag===db.tag?' selected':'')+'>'+db.tag+' ('+ELEC_SYS[db.sys]?.name+')</option>';});
h+='</select></td></tr>';

// Diversity
h+='<tr><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Diversity Factor</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><input id="skEditDiv" type="number" value="'+(sk._diversity||1.0)+'" min="0.1" max="1.0" step="0.05" style="width:80px;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem"></td></tr>';

// Circuit (read-only)
h+='<tr><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Circuit</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee;color:#888">'+(sk._circuit||'Auto-assign')+'</td></tr>';

// Notes
h+='<tr><td style="padding:4px 6px;border-bottom:1px solid #eee;color:#666">Description</td>';
h+='<td style="padding:4px 6px;border-bottom:1px solid #eee"><input id="skEditNote" type="text" value="'+(sk._note||'')+'" placeholder="Connector description" style="width:100%;padding:3px;border:1px solid #ccc;border-radius:3px;font-size:0.72rem"></td></tr>';

h+='</table>';

// Brand info bar
var brds=(info.brands||{});
if(Object.keys(brds).length>0){
h+='<div style="background:#f5f5f5;padding:6px;border-radius:4px;margin-bottom:8px;font-size:0.6rem"><b>Brands:</b> ';
Object.keys(brds).forEach(function(b){h+='<span style="background:#E3F2FD;padding:1px 4px;border-radius:3px;margin-right:3px">'+b+': '+brds[b]+'</span>';});
h+='</div>';
}

// Action buttons
h+='<div style="display:flex;gap:8px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'socketEditPopup\').remove()" style="padding:6px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
h+='<button onclick="applySocketEdit('+sockId+')" style="padding:6px 14px;background:'+col+';color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">Apply</button>';
h+='</div></div>';
pop.innerHTML=h;
document.body.appendChild(pop);
}

// Live recalculation in socket editor
function skEditUpdateCalc(){
var sysType=document.getElementById('skEditSysType').value;
var poles=parseInt(document.getElementById('skEditPoles').value)||1;
var pf=parseFloat(document.getElementById('skEditPF').value)||0.85;
var voltage=parseInt(document.getElementById('skEditVoltage').value)||230;
var apparent=parseInt(document.getElementById('skEditApparent').value)||0;
var is3P=poles===3;
// Show/hide per-phase rows
var showPhases=sysType==='unbalanced'&&is3P;
['skEditApL1Row','skEditApL2Row','skEditApL3Row'].forEach(function(id){
var el=document.getElementById(id);if(el)el.style.display=showPhases?'table-row':'none';
});
// Calculate
var watts=Math.round(apparent*pf);
var current=voltage>0?parseFloat((apparent/(is3P?voltage*1.732:voltage)).toFixed(2)):0;
var wEl=document.getElementById('skCalcWatts');if(wEl)wEl.textContent=watts;
var aEl=document.getElementById('skCalcAmps');if(aEl)aEl.textContent=current;
}

function applySocketEdit(sockId){
var sk=EL_SOCKETS.find(function(s){return s.id===sockId;});
if(!sk)return;
svU();
sk.skType=document.getElementById('skEditType').value;
sk.sys=document.getElementById('skEditSys').value;
var poles=parseInt(document.getElementById('skEditPoles').value)||1;
var pf=parseFloat(document.getElementById('skEditPF').value)||0.85;
var voltage=parseInt(document.getElementById('skEditVoltage').value)||230;
var apparent=parseInt(document.getElementById('skEditApparent').value)||0;
var loadType=document.getElementById('skEditSysType').value;
sk.watts=Math.round(apparent*pf);
sk._pf=pf;
sk._voltage=voltage;
sk._poles=poles;
sk._loadType=loadType;
sk._loadClass=document.getElementById('skEditLoadClass').value;
sk._apparent=apparent;
if(loadType==='unbalanced'&&poles===3){
sk._apL1=parseInt(document.getElementById('skEditApL1').value)||0;
sk._apL2=parseInt(document.getElementById('skEditApL2').value)||0;
sk._apL3=parseInt(document.getElementById('skEditApL3').value)||0;
}
var newTag=document.getElementById('skEditTag').value.trim();
if(newTag)sk.tag=newTag;
sk._note=document.getElementById('skEditNote').value.trim();
sk._diversity=parseFloat(document.getElementById('skEditDiv').value)||1.0;
sk._loadSub=document.getElementById("skEditLoadSub")?.checked||false;
sk._utility=document.getElementById("skEditUtility")?.checked||false;
sk._connDesc=document.getElementById("skEditConnDesc")?.value?.trim()||"";
sk._pfState=document.getElementById("skEditPFState")?.value||"Lagging";
sk._loadSub=document.getElementById('skEditLoadSub')?.checked||false;
sk._utility=document.getElementById('skEditUtility')?.checked||false;
sk._connDesc=document.getElementById('skEditConnDesc')?.value?.trim()||'';
document.getElementById('socketEditPopup').remove();
draw();
document.getElementById('cMode').textContent='⚡ Updated '+sk.tag+' → '+(SOCKET_DB[sk.skType]?.name||LIGHT_DB[sk.skType]?.name)+' | '+sk.watts+'W | PF:'+pf+' | '+voltage+'V';
}

// ─── CIRCUIT LOOP VISUALIZATION ───
// ═══ SOCKET COPY / MULTI-COPY / MOVE / DELETE ═══
function ctxCopyElSocket(){
hideCtx();
var sk=window._ctxElecSocket;if(!sk)return;
// Enter Revit-style continuous copy: click reference point, then each click places a copy
var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType];
tool={t:'revitCopy',source:sk,sourceType:'socket',copyCount:0};
document.getElementById('cMode').textContent='\u{1F4CB} COPY: Click to place copies of '+(info?.name||sk.skType)+' ('+sk.tag+') \u2014 keep clicking | ESC=Stop';
}

function ctxMultiCopyElSocket(){
hideCtx();
var sk=window._ctxElecSocket;if(!sk)return;
var info=SOCKET_DB[sk.skType];
var existing=document.getElementById('multiCopyPop');if(existing)existing.remove();
var pop=document.createElement('div');pop.id='multiCopyPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #E65100;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:340px;';
var h='<div style="background:#E65100;color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.85rem">📐 Multi-Copy: '+(info?.name||sk.skType)+'</span>';
h+='<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700">✕</button>';
h+='</div><div style="padding:12px">';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
h+='<div><label style="font-size:0.7rem;font-weight:600">Copies:</label><input id="mcQty" type="number" value="5" min="1" max="50" style="width:100%;padding:5px;font-size:0.8rem;border:1px solid #ccc;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600">Direction:</label><select id="mcDir" style="width:100%;padding:5px;font-size:0.8rem;border:1px solid #ccc;border-radius:4px"><option value="right">→ Right</option><option value="down">↓ Down</option><option value="left">← Left</option><option value="up">↑ Up</option><option value="grid">⊞ Grid</option></select></div>';
h+='</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
h+='<div><label style="font-size:0.7rem;font-weight:600">Spacing (mm):</label><input id="mcSpacing" type="number" value="1200" min="100" max="10000" step="100" style="width:100%;padding:5px;font-size:0.8rem;border:1px solid #ccc;border-radius:4px"></div>';
h+='<div id="mcColsDiv" style="display:none"><label style="font-size:0.7rem;font-weight:600">Columns (Grid):</label><input id="mcCols" type="number" value="3" min="1" max="20" style="width:100%;padding:5px;font-size:0.8rem;border:1px solid #ccc;border-radius:4px"></div>';
h+='</div>';
h+='<div style="font-size:0.6rem;color:#888;margin-bottom:8px">Each copy gets unique tag. Spacing is center-to-center.</div>';
h+='<div style="margin-bottom:8px;padding:6px;background:#E8EAF6;border-radius:4px;display:flex;align-items:center;gap:6px">';
h+='<input id="mcAutoCircuit" type="checkbox" checked>';
h+='<label for="mcAutoCircuit" style="font-size:0.68rem;font-weight:600;color:#1A237E">⚡ Auto-create circuit from copies → assign to DB</label></div>';
h+='<div style="display:flex;gap:6px;justify-content:flex-end">';
h+='<button onclick="this.parentElement.parentElement.parentElement.remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
h+='<button onclick="execMultiCopySocket()" style="padding:5px 14px;background:#E65100;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">📐 Create Copies</button>';
h+='</div></div>';
pop.innerHTML=h;
document.body.appendChild(pop);
// Toggle grid cols visibility
document.getElementById('mcDir').addEventListener('change',function(){
document.getElementById('mcColsDiv').style.display=this.value==='grid'?'block':'none';
});
}

function execMultiCopySocket(){
var sk=window._ctxElecSocket;if(!sk)return;
svU();
var info=SOCKET_DB[sk.skType];
var sysKey=info?.sys==='MULTI'?'UPS':(info?.sys||'UPS');
var qty=parseInt(document.getElementById('mcQty').value)||5;
var dir=document.getElementById('mcDir').value;
var spacing=(parseInt(document.getElementById('mcSpacing').value)||1200)*ppm/1000;
var cols=parseInt(document.getElementById('mcCols')?.value)||3;
for(var i=0;i<qty;i++){
var dx=0,dy=0;
if(dir==='right'){dx=spacing*(i+1);}
else if(dir==='left'){dx=-spacing*(i+1);}
else if(dir==='down'){dy=spacing*(i+1);}
else if(dir==='up'){dy=-spacing*(i+1);}
else if(dir==='grid'){
var row=Math.floor(i/cols);var col=i%cols;
dx=spacing*(col+1);dy=spacing*row;
}
var newSk={id:Date.now()+i,skType:sk.skType,x:sk.x+dx,y:sk.y+dy,
tag:ELEC_SYS[sysKey].dbPrefix.substring(0,3)+'-'+String(elIdCounter++).padStart(3,'0'),
watts:sk.watts,ratedWatts:sk.ratedWatts||info?.watts,sys:sk.sys,_angle:sk._angle||0,_circuit:null,_phase:null,_dbTag:null,
elev_mm:sk.elev_mm||300,_pf:sk._pf||0.85,_voltage:sk._voltage||230,_poles:sk._poles||1};
EL_SOCKETS.push(newSk);
if(typeof _autoAssignCopiedSocket==='function')_autoAssignCopiedSocket(newSk,sk);
}
draw();
document.getElementById('cMode').textContent='📐 Created '+qty+' copies of '+info.name;
var autoCircuit=document.getElementById('mcAutoCircuit')?.checked;
document.getElementById('multiCopyPop')?.remove();
draw();
document.getElementById('cMode').textContent='📐 Created '+qty+' copies of '+info.name;
// Auto-create circuit from original + copies if checkbox checked
if(autoCircuit){
_circuitSelectedSockets=[sk.id];
EL_SOCKETS.slice(-qty).forEach(function(s){_circuitSelectedSockets.push(s.id);});
_circuitSelectMode=true;
confirmCircuitSelection();
}
}

function ctxMoveElSocket(){
hideCtx();
var sk=window._ctxElecSocket;if(!sk)return;
var info=SOCKET_DB[sk.skType];
// Enter move mode - next click places socket at new location
tool={t:'moveElSocket',socket:sk};
document.getElementById('cMode').textContent='✥ Move '+info.name+' ('+sk.tag+') — Click new position, ESC cancel';
}

function ctxDeleteElSocket(){
hideCtx();
var sk=window._ctxElecSocket;if(!sk)return;
svU();
var idx=EL_SOCKETS.indexOf(sk);
if(idx>=0){
EL_SOCKETS.splice(idx,1);
draw();
document.getElementById('cMode').textContent='🗑 Deleted socket '+sk.tag;
}
}

function ctxEditElecSocket(){
if(window._ctxElecSocket){
hideCtx();
ctxEditSocket(window._ctxElecSocket.id);
}
}
function drawCircuitLoops(){
if(!EL_CIRCUITS||EL_CIRCUITS.length===0)return;
if(!getMepShow('circuit'))return;
EL_CIRCUITS.forEach(function(ckt){
if(!ckt||!ckt.sockets||ckt.sockets.length===0)return;
var _phC=ckt.phase==='R'?'#C62828':ckt.phase==='Y'?'#F57F17':'#1565C0';
// Get socket positions — use loose == for id match (number vs string)
var pts=[];
ckt.sockets.forEach(function(sid){
var sk=null;
for(var si=0;si<EL_SOCKETS.length;si++){
  var s=EL_SOCKETS[si];
  if(s.id==sid||String(s.id)==String(sid)||s.id+'_'+ckt.sys==sid){sk=s;break;}
}
if(sk)pts.push({x:sk.x,y:sk.y,id:sk.id});
});
if(pts.length===0)return;
// Generate loopTag on-the-fly if empty
var cktTag=ckt.loopTag||'';
if(!cktTag&&ckt.dbTag){
  var ph=ckt.phase||'R';
  var pn=ckt.phaseNo||ckt.cktNo||1;
  cktTag=ckt.dbTag+'-'+ph+pn+'-'+(ckt.totalWatts||0)+'W';
  ckt.loopTag=cktTag;
}
// Single-socket circuit: show phase-colored tag near socket
if(pts.length===1){
if(cktTag){
var fs1=Math.max(3.5,4.5/zm);
cx.font='bold '+fs1+'px "JetBrains Mono"';cx.textAlign='left';cx.textBaseline='middle';
var tw1=cx.measureText(cktTag).width;
var tx1=pts[0].x+14/zm,ty1=pts[0].y-12/zm;
cx.fillStyle=_phC;cx.beginPath();cx.arc(tx1-5/zm,ty1,3/zm,0,Math.PI*2);cx.fill();
cx.fillStyle='rgba(255,255,255,0.95)';cx.fillRect(tx1-2/zm,ty1-fs1/2-2/zm,tw1+5/zm,fs1+4/zm);
cx.strokeStyle=_phC;cx.lineWidth=0.8/zm;cx.strokeRect(tx1-2/zm,ty1-fs1/2-2/zm,tw1+5/zm,fs1+4/zm);
cx.fillStyle=_phC;cx.fillText(cktTag,tx1,ty1);
}
return;
}
// Multi-socket: sort left-to-right, draw arcs between sockets
pts.sort(function(a,b){return a.x-b.x||(a.y-b.y);});
// ── DRAW ARC LINES between consecutive sockets (thick, phase-colored) ──
cx.save();
cx.strokeStyle=_phC;cx.lineWidth=2.5/zm;cx.setLineDash([]);cx.globalAlpha=1.0;
var arcMids=[];
for(var i=0;i<pts.length-1;i++){
var p1=pts[i],p2=pts[i+1];
var ddx=p2.x-p1.x,ddy=p2.y-p1.y;
var dist=Math.sqrt(ddx*ddx+ddy*ddy);
var mx=(p1.x+p2.x)/2,my=(p1.y+p2.y)/2;
var arcH=Math.max(dist*0.35,8/zm);
if(arcH>35/zm)arcH=35/zm;
var cpx=mx,cpy=my-arcH;
cx.beginPath();cx.moveTo(p1.x,p1.y);
cx.quadraticCurveTo(cpx,cpy,p2.x,p2.y);
cx.stroke();
// Small dots at socket endpoints
cx.fillStyle=_phC;
cx.beginPath();cx.arc(p1.x,p1.y,2/zm,0,Math.PI*2);cx.fill();
cx.beginPath();cx.arc(p2.x,p2.y,2/zm,0,Math.PI*2);cx.fill();
// Arc peak at t=0.5
var arcPeakX=0.25*p1.x+0.5*cpx+0.25*p2.x;
var arcPeakY=0.25*p1.y+0.5*cpy+0.25*p2.y;
arcMids.push({x:arcPeakX,y:arcPeakY});
}
cx.restore();
// ── CIRCUIT TAG on the arc peak (bordered box) ──
if(cktTag&&arcMids.length>0){
var midArc=arcMids[Math.floor(arcMids.length/2)];
var fs=Math.max(3.5,5/zm);
cx.font='bold '+fs+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='bottom';
var tw=cx.measureText(cktTag).width;
var bx=midArc.x-tw/2-3/zm,by=midArc.y-fs-4/zm,bw=tw+6/zm,bh=fs+5/zm;
cx.fillStyle='rgba(255,255,255,0.96)';cx.fillRect(bx,by,bw,bh);
cx.strokeStyle=_phC;cx.lineWidth=0.8/zm;cx.strokeRect(bx,by,bw,bh);
cx.fillStyle=_phC;cx.fillText(cktTag,midArc.x,midArc.y-1/zm);
// ── CABLE SPEC label below circuit tag ──
var cblInf=CABLE_DB[ckt.wire];
if(cblInf){
var cblTxt=cblInf.name+' '+cblInf.material+' '+cblInf.insulation;
var cfs2=Math.max(2.2,3.2/zm);
cx.font=cfs2+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='top';
var ctw2=cx.measureText(cblTxt).width;
var cLY=midArc.y+1/zm;
cx.fillStyle='rgba(255,255,255,0.85)';cx.fillRect(midArc.x-ctw2/2-2/zm,cLY,ctw2+4/zm,cfs2+3/zm);
cx.strokeStyle=_phC;cx.lineWidth=0.4/zm;cx.strokeRect(midArc.x-ctw2/2-2/zm,cLY,ctw2+4/zm,cfs2+3/zm);
cx.fillStyle=_phC;cx.globalAlpha=0.75;cx.fillText(cblTxt,midArc.x,cLY+1/zm);cx.globalAlpha=1;
}
}
});
// ── Draw multi-select highlights for circuit creation mode ──
if(_circuitSelectMode&&_circuitSelectedSockets.length>0){
_circuitSelectedSockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(!sk)return;
cx.strokeStyle='#E91E63';cx.lineWidth=2.5/zm;cx.setLineDash([2/zm,2/zm]);
cx.beginPath();cx.arc(sk.x,sk.y,12/zm,0,Math.PI*2);cx.stroke();cx.setLineDash([]);
});
}
}

// ═══ REVIT-STYLE CIRCUIT WORKFLOW ═══
var _circuitSelectMode=false;
var _circuitSelectedSockets=[];
var _circuitWireStyle='arc'; // 'arc' or 'chamfer'
var _circuitCounter=(typeof _circuitCounter!=='undefined')?_circuitCounter:1;
var _expandingCircuit=null; // For expand-circuit mode

// ── Toggle wire style globally ──
function toggleCircuitWireStyle(style){
_circuitWireStyle=style;
// Apply to all existing circuits
EL_CIRCUITS.forEach(function(c){c.wireStyle=style;});
draw();
document.getElementById('cMode').textContent='Circuit wire style: '+(style==='arc'?'⌒ Arc Wire':'∠ Chamfered Wire');
}

// ── Step 1: Start Create Circuit — enter multi-select mode ──
function startCreateCircuit(){
cancelAllModes();
_circuitSelectMode=true;
_circuitSelectedSockets=[];
document.getElementById('cMode').textContent='⚡ CREATE CIRCUIT: Ctrl+Click sockets to select, then press Enter or click ✓ to confirm | ESC to cancel';
draw();
}

// ── Handle socket click in circuit select mode ──
function handleCircuitSocketClick(x,y){
if(!_circuitSelectMode)return false;
var hit=null;
EL_SOCKETS.forEach(function(sk){
var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType];
var hr=info?Math.max((info.plan?.w||16)/zm,(info.plan?.h||16)/zm)*0.6:18;
if(Math.sqrt((x-sk.x)**2+(y-sk.y)**2)<Math.max(hr,22))hit=sk;
});
if(!hit)return false;
// Toggle selection
var idx=_circuitSelectedSockets.indexOf(hit.id);
if(idx>=0){_circuitSelectedSockets.splice(idx,1);}
else{_circuitSelectedSockets.push(hit.id);}
draw();
document.getElementById('cMode').textContent='⚡ CREATE CIRCUIT: '+_circuitSelectedSockets.length+' sockets selected | Ctrl+Click more, Enter=Confirm, ESC=Cancel';
return true;
}

// ── Step 2: Confirm selection → show DB panel picker ──
function confirmCircuitSelection(){
if(!_circuitSelectMode||_circuitSelectedSockets.length<1){
alert('Select at least 1 socket.');return;
}
// ── EXPAND MODE: update existing circuit instead of creating new ──
if(_expandingCircuit){
svU();var exCkt=_expandingCircuit;
// Clear old socket assignments
exCkt.sockets.forEach(function(sid){var sk=EL_SOCKETS.find(function(s){return s.id==sid;});if(sk){sk._circuit=null;sk._phase=null;sk._dbTag=null;}});
exCkt.sockets=_circuitSelectedSockets.slice();
exCkt.totalWatts=0;
exCkt.sockets.forEach(function(sid){var sk=EL_SOCKETS.find(function(s){return s.id==sid;});if(sk){exCkt.totalWatts+=sk.watts||100;sk._circuit=exCkt.loopTag;sk._phase=exCkt.phase;sk._dbTag=exCkt.dbTag;}});
_circuitSelectMode=false;_circuitSelectedSockets=[];_expandingCircuit=null;
draw();document.getElementById('cMode').textContent='\u2705 Circuit '+exCkt.loopTag+' expanded \u2014 '+exCkt.sockets.length+' sockets, '+exCkt.totalWatts+'W';
return;
}
if(_circuitSelectedSockets.length<2){alert('Select at least 2 sockets to create a circuit.');return;}
// Show DB panel selection popup
var pop=document.createElement('div');pop.id='circuitDBPicker';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #1A237E;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:420px;max-height:80vh;overflow-y:auto;';
var h='<div style="background:linear-gradient(135deg,#1A237E,#283593);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.85rem">⚡ Select Panel for Circuit ('+_circuitSelectedSockets.length+' sockets)</span>';
h+='<button onclick="cancelCircuitCreation()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-weight:700">✕</button></div>';
h+='<div style="padding:12px 14px">';
// Wire style toggle
h+='<div style="display:flex;gap:6px;margin-bottom:10px">';
h+='<label style="font-size:0.72rem;font-weight:600;color:#333">Wire Style:</label>';
h+='<label style="font-size:0.72rem"><input type="radio" name="cktWire" value="arc" '+(_circuitWireStyle==='arc'?'checked':'')+' onchange="_circuitWireStyle=this.value"> ⌒ Arc</label>';
h+='<label style="font-size:0.72rem"><input type="radio" name="cktWire" value="chamfer" '+(_circuitWireStyle==='chamfer'?'checked':'')+' onchange="_circuitWireStyle=this.value"> ∠ Chamfer</label>';
h+='</div>';
// Phase selection
h+='<div style="display:flex;gap:6px;margin-bottom:10px">';
h+='<label style="font-size:0.72rem;font-weight:600;color:#333">Phase:</label>';
h+='<select id="cktPhase" style="padding:3px 8px;border:1px solid #ccc;border-radius:4px;font-size:0.72rem">';
h+='<option value="R">R (Red)</option><option value="Y">Y (Yellow)</option><option value="B">B (Blue)</option></select>';
h+='</div>';
// MCB size
h+='<div style="display:flex;gap:6px;margin-bottom:10px">';
h+='<label style="font-size:0.72rem;font-weight:600;color:#333">MCB (A):</label>';
h+='<select id="cktMCB" style="padding:3px 8px;border:1px solid #ccc;border-radius:4px;font-size:0.72rem">';
[6,10,16,20,25,32,40,63].forEach(function(a){
h+='<option value="'+a+'"'+(a===16?' selected':'')+'>'+a+'A</option>';
});
h+='</select></div>';
// DB panel list
h+='<div style="font-size:0.72rem;font-weight:700;color:#1A237E;margin-bottom:6px">Select Distribution Board:</div>';
if(EL_DBS.length===0){
h+='<div style="padding:10px;background:#FFF3E0;border-radius:4px;color:#E65100;font-size:0.72rem">⚠ No DB panels placed. Place a DB panel first.</div>';
}else{
EL_DBS.forEach(function(db){
var cktCount=EL_CIRCUITS.filter(function(c){return c.dbId==db.id;}).length;
var totalW=EL_CIRCUITS.filter(function(c){return c.dbId==db.id;}).reduce(function(s,c){return s+c.totalWatts;},0);
var di=DB_DB[db.dbType]||{};var is3P=di.type==='TPN'||di.type==='ETPN';
var maxM=is3P?(di.ways||8)*3:(di.ways||8);
var isFull=cktCount>=maxM;
var fullBadge=isFull?'<span style="background:#C62828;color:#fff;padding:1px 6px;border-radius:8px;font-size:0.55rem;font-weight:700;margin-left:6px">FULL</span>':'';
var opacStyle=isFull?'opacity:0.6;':'';
var clickFn=isFull?'alert("DB '+db.tag+' is FULL ('+cktCount+'/'+maxM+' MCBs). Place a new DB or remove circuits.")':'finishCreateCircuit(\''+db.id+'\')';
var hoverBdr=isFull?'#C62828':'#1A237E';
var hoverBg=isFull?'#FFEBEE':'#E8EAF6';
var borderCol=isFull?'#FFCDD2':'#E8EAF6';
h+='<div onclick="'+clickFn+'" style="padding:8px 10px;margin-bottom:4px;border:2px solid '+borderCol+';border-radius:6px;cursor:pointer;font-size:0.72rem;'+opacStyle+'" onmouseover="this.style.borderColor=\''+hoverBdr+'\';this.style.background=\''+hoverBg+'\'" onmouseout="this.style.borderColor=\''+borderCol+'\';this.style.background=\'#fff\'">';
h+='<div style="font-weight:700;color:'+(isFull?'#C62828':'#1A237E')+'">'+db.tag+' \u2014 '+(db.name||di.name||db.dbType)+fullBadge+'</div>';
h+='<div style="color:#666;font-size:0.65rem">'+(di.ways||8)+' Ways ('+(is3P?'TPN ':'SPN ')+maxM+' MCBs) | '+cktCount+' used | '+totalW+'W</div>';
h+='</div>';
});
}
h+='</div>';
pop.innerHTML=h;
document.body.appendChild(pop);
}

// ── Step 3: Finish — create the circuit and assign to DB ──
function finishCreateCircuit(dbId){
var db=EL_DBS.find(function(d){return d.id==dbId;});
if(!db)return;
var phase=document.getElementById('cktPhase')?.value||'R';
var mcbA=document.getElementById('cktMCB')?.value||'16';
// ── DB FULL CHECK ──
var dbInfo=DB_DB[db.dbType]||{};
var is3P=dbInfo.type==='TPN'||dbInfo.type==='ETPN';
var maxMCBs=is3P?(dbInfo.ways||8)*3:(dbInfo.ways||8);
var usedMCBs=EL_CIRCUITS.filter(function(c){return c.dbId==db.id;}).length;
if(usedMCBs>=maxMCBs){
alert('⚠ DB '+db.tag+' is FULL!\n\n'+usedMCBs+'/'+maxMCBs+' MCB slots used.\n\nOptions:\n1. Add a new DB (place from ⚡ELEC toolbar)\n2. Remove an existing circuit\n3. Upgrade DB (double-click DB → Edit → change to larger Way)');
return;
}
// For TPN, also check per-phase capacity
if(is3P){
var phCkts=EL_CIRCUITS.filter(function(c){return c.dbId==db.id&&c.phase===phase;});
if(phCkts.length>=(dbInfo.ways||8)){
var suggest=phase==='R'?'Y':phase==='Y'?'B':'R';
if(!confirm('⚠ Phase '+phase+' is full ('+phCkts.length+'/'+(dbInfo.ways||8)+' ways).\n\nSwitch to Phase '+suggest+' instead?\n\nOK = Switch to '+suggest+'\nCancel = Go back')){return;}
phase=suggest;if(document.getElementById('cktPhase'))document.getElementById('cktPhase').value=phase;
}
}
svU();
var wireStyle=_circuitWireStyle;
// Calculate total watts and weighted diversity
var totalW=0;var totalDivW=0;
_circuitSelectedSockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk){
var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType];
var w=sk.watts||(info?.defaultLoad)||100;
totalW+=w;totalDivW+=w*(sk._diversity||info?._diversity||1.0);
}
});
var cktDiversity=totalW>0?parseFloat((totalDivW/totalW).toFixed(3)):1.0;
// ── REVIT-STYLE CIRCUIT NUMBER: R1, R2, Y1, Y2, B1, B2 ──
var dbCkts=EL_CIRCUITS.filter(function(c){return c.dbId==db.id;});
var phaseCkts=dbCkts.filter(function(c){return c.phase===phase;});
var phaseNo=phaseCkts.length+1;
var cktNo=dbCkts.length+1;
var loopTag=db.tag+'/'+phase+phaseNo;
var newCkt={
id:'CKT_'+Date.now(),
dbId:db.id,dbTag:db.tag,
sys:_circuitSelectedSockets.length>0?(function(){var sk=EL_SOCKETS.find(function(s){return s.id===_circuitSelectedSockets[0];});return sk?.sys||'UTL';})():'UTL',
phase:phase,
cktNo:cktNo,
phaseNo:phaseNo,
sockets:_circuitSelectedSockets.slice(),
totalWatts:totalW,
mcb:'SPN_'+mcbA,
wire:'FR_2.5',
conduit:'CD_20',
wireStyle:wireStyle,
loopTag:loopTag,
_diversity:cktDiversity,
// Home run waypoints for stretchable routing (empty = straight line)
_homeRunWaypoints:[]
};
EL_CIRCUITS.push(newCkt);
// Update each socket with circuit assignment
_circuitSelectedSockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk){sk._circuit=newCkt.loopTag;sk._phase=phase;sk._dbTag=db.tag;}
});
// Cleanup
document.getElementById('circuitDBPicker')?.remove();
_circuitSelectMode=false;
_circuitSelectedSockets=[];
draw();
document.getElementById('cMode').textContent='✅ Circuit '+loopTag+' created ('+totalW+'W, '+mcbA+'A MCB, '+wireStyle+' wire) → '+db.tag;
// Refresh DB properties panel if open
if(document.getElementById('dbPropPanel')){document.getElementById('dbPropPanel').remove();showDBProperties(db);}
}

function cancelCircuitCreation(){
document.getElementById('circuitDBPicker')?.remove();
_circuitSelectMode=false;
_circuitSelectedSockets=[];
_expandingCircuit=null;
draw();
document.getElementById('cMode').textContent='Select';
}

// ═══ CIRCUIT SOCKET MANAGEMENT — Add/Remove/Move/Expand ═══
function ctxAddSocketToCircuit(){
hideCtx();var sk=window._ctxElecSocket;if(!sk)return;
if(sk._circuit){alert('Socket '+sk.tag+' is already in circuit '+sk._circuit);return;}
var pop=document.createElement('div');pop.id='addToCktPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #2E7D32;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:420px;max-height:70vh;overflow-y:auto;';
var h='<div style="background:linear-gradient(135deg,#2E7D32,#388E3C);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.85rem">\u2795 Add '+sk.tag+' to Circuit</span>';
h+='<button onclick="document.getElementById(\'addToCktPop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-weight:700">\u2715</button></div>';
h+='<div style="padding:12px">';
var dbGrp={};
EL_CIRCUITS.forEach(function(c){if(!dbGrp[c.dbTag])dbGrp[c.dbTag]=[];dbGrp[c.dbTag].push(c);});
Object.keys(dbGrp).forEach(function(dbTag){
var grp=dbGrp[dbTag];var sysInfo=ELEC_SYS[grp[0].sys]||{col:'#333',name:grp[0].sys};
h+='<div style="font-weight:700;font-size:0.72rem;color:'+sysInfo.col+';margin:8px 0 4px">\uD83D\uDD32 '+dbTag+' \u2014 '+sysInfo.name+'</div>';
grp.forEach(function(c){
var matchSys=c.sys===(sk.sys||'UTL');
h+='<div onclick="svU();_addSocketToCkt(\''+sk.id+'\',\''+c.id+'\');document.getElementById(\'addToCktPop\').remove();" style="cursor:pointer;padding:6px 8px;margin-bottom:3px;border:2px solid '+(matchSys?'#4CAF50':'#eee')+';border-radius:6px;background:'+(matchSys?'#E8F5E9':'#fafafa')+'" onmouseover="this.style.background=\'#C8E6C9\'" onmouseout="this.style.background=\''+(matchSys?'#E8F5E9':'#fafafa')+'\'">';
h+='<div style="font-weight:700;font-size:0.72rem;color:#333">'+c.loopTag+' <span style="color:'+({R:'#C62828',Y:'#F57F17',B:'#1565C0'}[c.phase]||'#333')+'">'+c.phase+'</span></div>';
h+='<div style="font-size:0.6rem;color:#666">'+c.sockets.length+' pts | '+c.totalWatts+'W | MCB '+(MCB_DB[c.mcb]?.name||c.mcb)+'</div>';
h+='</div>';
});
});
h+='</div>';pop.innerHTML=h;document.body.appendChild(pop);
}

function _addSocketToCkt(skId,cktId){
var sk=EL_SOCKETS.find(function(s){return s.id==skId;});
var ckt=EL_CIRCUITS.find(function(c){return c.id===cktId;});
if(!sk||!ckt)return;
ckt.sockets.push(sk.id);ckt.totalWatts+=sk.watts||100;
sk._circuit=ckt.loopTag;sk._phase=ckt.phase;sk._dbTag=ckt.dbTag;
draw();document.getElementById('cMode').textContent='\u2705 Added '+sk.tag+' to '+ckt.loopTag;
}

function ctxRemoveSocketFromCircuit(){
hideCtx();var sk=window._ctxElecSocket;if(!sk||!sk._circuit)return;
svU();
var ckt=EL_CIRCUITS.find(function(c){return c.loopTag===sk._circuit;});
if(ckt){
ckt.sockets=ckt.sockets.filter(function(sid){return String(sid)!==String(sk.id);});
ckt.totalWatts=0;ckt.sockets.forEach(function(sid){var s2=EL_SOCKETS.find(function(s){return s.id==sid;});if(s2)ckt.totalWatts+=s2.watts||100;});
if(ckt.sockets.length===0&&confirm('Circuit '+ckt.loopTag+' is now empty. Delete it?')){
EL_CIRCUITS=EL_CIRCUITS.filter(function(c){return c.id!==ckt.id;});
}
}
var oldTag=sk._circuit;sk._circuit=null;sk._phase=null;sk._dbTag=null;
draw();document.getElementById('cMode').textContent='\u2716 Removed '+sk.tag+' from '+oldTag;
}

function ctxMoveSocketToCircuit(){
hideCtx();var sk=window._ctxElecSocket;if(!sk||!sk._circuit)return;
// Remove from current circuit first
var oldCkt=EL_CIRCUITS.find(function(c){return c.loopTag===sk._circuit;});
if(oldCkt){
svU();oldCkt.sockets=oldCkt.sockets.filter(function(sid){return String(sid)!==String(sk.id);});
oldCkt.totalWatts=0;oldCkt.sockets.forEach(function(sid){var s2=EL_SOCKETS.find(function(s){return s.id==sid;});if(s2)oldCkt.totalWatts+=s2.watts||100;});
if(oldCkt.sockets.length===0){EL_CIRCUITS=EL_CIRCUITS.filter(function(c){return c.id!==oldCkt.id;});}
}
sk._circuit=null;sk._phase=null;sk._dbTag=null;
draw();
// Now show Add popup
window._ctxElecSocket=sk;
ctxAddSocketToCircuit();
}

function ctxExpandCircuit(){
hideCtx();var sk=window._ctxElecSocket;if(!sk||!sk._circuit)return;
var ckt=EL_CIRCUITS.find(function(c){return c.loopTag===sk._circuit;});
if(!ckt)return;
_expandingCircuit=ckt;
_circuitSelectMode=true;
_circuitSelectedSockets=ckt.sockets.slice();
draw();
document.getElementById('cMode').textContent='\u26A1 EXPAND CIRCUIT: '+ckt.loopTag+' ('+ckt.sockets.length+' sockets) | Ctrl+Click more sockets, Enter to confirm | ESC to cancel';
}

// ── Edit selected circuit ──
function editSelectedCircuit(){
if(EL_CIRCUITS.length===0){alert('No circuits to edit. Create circuits first.');return;}
var pop=document.createElement('div');pop.id='circuitEditPicker';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #1A237E;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:500px;max-height:80vh;overflow-y:auto;';
var h='<div style="background:linear-gradient(135deg,#1A237E,#283593);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.85rem">✏ Edit Circuit — Select Circuit</span>';
h+='<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-weight:700">✕</button></div>';
h+='<div style="padding:12px 14px">';
// Global wire style
h+='<div style="display:flex;gap:8px;margin-bottom:10px;align-items:center">';
h+='<label style="font-size:0.72rem;font-weight:700;color:#333">Global Wire Style:</label>';
h+='<button onclick="toggleCircuitWireStyle(\'arc\');this.parentElement.parentElement.parentElement.remove();editSelectedCircuit()" style="padding:4px 10px;border:1px solid #1A237E;border-radius:4px;cursor:pointer;font-size:0.72rem;background:'+(_circuitWireStyle==='arc'?'#1A237E;color:#fff':'#fff;color:#1A237E')+'">⌒ Arc</button>';
h+='<button onclick="toggleCircuitWireStyle(\'chamfer\');this.parentElement.parentElement.parentElement.remove();editSelectedCircuit()" style="padding:4px 10px;border:1px solid #1A237E;border-radius:4px;cursor:pointer;font-size:0.72rem;background:'+(_circuitWireStyle==='chamfer'?'#1A237E;color:#fff':'#fff;color:#1A237E')+'">∠ Chamfer</button>';
h+='</div><hr style="border:0;border-top:1px solid #eee;margin:8px 0">';
EL_CIRCUITS.forEach(function(ckt,i){
var phColor=ckt.phase==='R'?'#F44336':ckt.phase==='Y'?'#FFC107':'#2196F3';
h+='<div style="padding:8px 10px;margin-bottom:4px;border:2px solid #eee;border-radius:6px;display:flex;justify-content:space-between;align-items:center;font-size:0.72rem">';
h+='<div>';
h+='<span style="font-weight:700;color:#1A237E">'+ckt.loopTag+'</span>';
h+=' <span style="color:'+phColor+';font-weight:700;background:'+phColor+'22;padding:1px 6px;border-radius:3px;font-size:0.6rem">'+ckt.phase+'</span>';
h+=' <span style="color:#666">'+ckt.sockets.length+' sockets | '+ckt.totalWatts+'W</span>';
h+='</div><div style="display:flex;gap:3px">';
h+='<select onchange="EL_CIRCUITS['+i+'].wireStyle=this.value;draw()" style="padding:2px 4px;font-size:0.65rem;border:1px solid #ccc;border-radius:3px">';
h+='<option value="arc"'+(ckt.wireStyle==='arc'||!ckt.wireStyle?' selected':'')+'>⌒Arc</option>';
h+='<option value="chamfer"'+(ckt.wireStyle==='chamfer'?' selected':'')+'>∠Chamfer</option></select>';
h+='<select onchange="EL_CIRCUITS['+i+'].phase=this.value;_recalcLoopTags(EL_CIRCUITS['+i+'].dbId);draw();this.parentElement.parentElement.parentElement.parentElement.remove();editSelectedCircuit()" style="padding:2px 4px;font-size:0.65rem;border:1px solid #ccc;border-radius:3px">';
h+='<option value="R"'+(ckt.phase==='R'?' selected':'')+'>R</option>';
h+='<option value="Y"'+(ckt.phase==='Y'?' selected':'')+'>Y</option>';
h+='<option value="B"'+(ckt.phase==='B'?' selected':'')+'>B</option></select>';
h+='<button onclick="svU();EL_CIRCUITS.splice('+i+',1);draw();this.parentElement.parentElement.parentElement.parentElement.remove();editSelectedCircuit()" style="padding:2px 6px;background:#C62828;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.6rem">\u{1F5D1}</button>';
h+='<button onclick="this.closest(\'#circuitEditPicker\').remove();editCircuitSockets(\''+ckt.id+'\')" style="padding:2px 6px;background:#4A148C;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.6rem">\u270F Sockets</button>';
h+='</div></div>';
});
h+='</div>';
pop.innerHTML=h;
document.body.appendChild(pop);
}

// ── Select Panel for existing circuit ──
function selectPanelForCircuit(){
if(EL_CIRCUITS.length===0){alert('No circuits exist. Create circuits first.');return;}
if(EL_DBS.length===0){alert('No DB panels placed.');return;}
// Show circuit list, then reassign to different DB
var pop=document.createElement('div');pop.id='circuitPanelPicker';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #0D47A1;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:450px;max-height:80vh;overflow-y:auto;';
var h='<div style="background:#0D47A1;color:#fff;padding:10px 14px;border-radius:10px 10px 0 0"><span style="font-weight:700;font-size:0.85rem">📋 Reassign Circuit to Panel</span>';
h+='<button onclick="this.parentElement.parentElement.remove()" style="float:right;background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-weight:700">✕</button></div>';
h+='<div style="padding:12px 14px">';
EL_CIRCUITS.forEach(function(ckt,i){
h+='<div style="padding:6px;margin-bottom:4px;border:1px solid #eee;border-radius:4px;display:flex;justify-content:space-between;align-items:center;font-size:0.72rem">';
h+='<span style="font-weight:700">'+ckt.loopTag+' ('+ckt.totalWatts+'W)</span>';
h+='<select onchange="reassignCircuitToDB('+i+',this.value)" style="padding:3px;font-size:0.7rem;border:1px solid #ccc;border-radius:3px">';
EL_DBS.forEach(function(db){
h+='<option value="'+db.id+'"'+(ckt.dbId===db.id?' selected':'')+'>'+db.tag+' — '+db.name+'</option>';
});
h+='</select></div>';
});
h+='</div>';
pop.innerHTML=h;
document.body.appendChild(pop);
}

function reassignCircuitToDB(cktIdx,dbId){
svU();
var ckt=EL_CIRCUITS[cktIdx];if(!ckt)return;
var oldDbId=ckt.dbId;
var db=EL_DBS.find(function(d){return d.id==dbId;});if(!db)return;
ckt.dbId=db.id;ckt.dbTag=db.tag;
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk){sk._dbTag=db.tag;}
});
// Recalc tags for both old and new DB
if(oldDbId)_recalcLoopTags(oldDbId);
_recalcLoopTags(db.id);
draw();
document.getElementById('cMode').textContent='✅ Circuit reassigned → '+db.tag;
}

// ── Disconnect circuit from panel ──
function disconnectCircuitPanel(){
if(EL_CIRCUITS.length===0){alert('No circuits to disconnect.');return;}
var tags=EL_CIRCUITS.map(function(c,i){return (i+1)+'. '+c.loopTag+' ('+c.totalWatts+'W)';}).join('\n');
var idx=parseInt(prompt('Enter circuit # to disconnect:\n'+tags))-1;
if(isNaN(idx)||idx<0||idx>=EL_CIRCUITS.length)return;
svU();
var ckt=EL_CIRCUITS[idx];
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk){sk._circuit=null;sk._phase=null;sk._dbTag=null;}
});
EL_CIRCUITS.splice(idx,1);
draw();
document.getElementById('cMode').textContent='✅ Circuit disconnected and removed';
}

// ── Context menu: Create Circuit starting from this socket ──
function ctxCreateCircuitFromSocket(){
hideCtx();
var sk=window._ctxElecSocket;if(!sk)return;
_circuitSelectMode=true;
_circuitSelectedSockets=[sk.id];
draw();
document.getElementById('cMode').textContent='⚡ CREATE CIRCUIT: '+sk.tag+' selected | Click more sockets, then Enter to confirm | ESC to cancel';
}

// ── Context menu: Show circuit info for socket ──
function ctxShowSocketCircuit(){
hideCtx();
var sk=window._ctxElecSocket;if(!sk||!sk._circuit)return;
var ckt=EL_CIRCUITS.find(function(c){return c.loopTag===sk._circuit;});
if(!ckt){document.getElementById('cMode').textContent='Circuit '+sk._circuit+' not found';return;}
// Flash the circuit sockets
ckt.sockets.forEach(function(sid){
var s2=EL_SOCKETS.find(function(s){return s.id==sid;});
if(s2)s2._flashCkt=true;
});
draw();
setTimeout(function(){
ckt.sockets.forEach(function(sid){
var s2=EL_SOCKETS.find(function(s){return s.id==sid;});
if(s2)delete s2._flashCkt;
});draw();
},2000);
document.getElementById('cMode').textContent='⚡ Circuit: '+ckt.loopTag+' | Phase: '+ckt.phase+' | '+ckt.sockets.length+' sockets | '+ckt.totalWatts+'W | MCB: '+ckt.mcb+' | Wire: '+ckt.wireStyle;
}

// ─── WORKSTATION POWER SUMMARY ═══
// ═══ REVIT-STYLE DB PROPERTIES PANEL ═══
function recalcDBLoad(db){
var ckts=EL_CIRCUITS.filter(function(c){return c.dbId==db.id;});
var dbInfo=DB_DB[db.dbType]||{};
var is3P=dbInfo.type==='TPN'||dbInfo.type==='ETPN';
var voltage=is3P?415:230;
var pf=db._pf||0.85;
var totalW=0;var phLoad={R:0,Y:0,B:0};
ckts.forEach(function(c){
totalW+=c.totalWatts||0;
var ph=c.phase||'R';
phLoad[ph]=(phLoad[ph]||0)+(c.totalWatts||0);
});
// Manual phase VA overrides
if(db._manualPhaseW){
if(db._manualPhaseW.R!==undefined)phLoad.R=db._manualPhaseW.R;
if(db._manualPhaseW.Y!==undefined)phLoad.Y=db._manualPhaseW.Y;
if(db._manualPhaseW.B!==undefined)phLoad.B=db._manualPhaseW.B;
totalW=phLoad.R+phLoad.Y+phLoad.B;
}
var demandFactor=db._demandFactor||1.0;
var totalVA=pf>0?Math.round(totalW/pf):0;
var estDemandVA=Math.round(totalVA*demandFactor);
var phaseVA_A=pf>0?Math.round(phLoad.R/pf):0;
var phaseVA_B=pf>0?Math.round(phLoad.Y/pf):0;
var phaseVA_C=pf>0?Math.round(phLoad.B/pf):0;
// Current: TPN shows 0.00A always, SPN shows "Not Computed" when zero
var connCurrA,estDemCurrA,currA,currB,currC;
if(is3P){
connCurrA=parseFloat((totalVA/(voltage*1.732)).toFixed(2));
estDemCurrA=parseFloat((estDemandVA/(voltage*1.732)).toFixed(2));
currA=parseFloat((phaseVA_A/(230)).toFixed(2));
currB=parseFloat((phaseVA_B/(230)).toFixed(2));
currC=parseFloat((phaseVA_C/(230)).toFixed(2));
}else{
connCurrA=totalVA>0?parseFloat((totalVA/230).toFixed(2)):-1;
estDemCurrA=totalVA>0?parseFloat((estDemandVA/230).toFixed(2)):-1;
currA=-1;currB=-1;currC=-1;
}
// Way config: TPN 6-Way = 6 per phase, 18 MCBs max
var maxWays=dbInfo.ways||8;
var maxMCBs=is3P?maxWays*3:maxWays;
var usedWays=ckts.length;
var phaseR=ckts.filter(function(c){return c.phase==='R';});
var phaseY=ckts.filter(function(c){return c.phase==='Y';});
var phaseB=ckts.filter(function(c){return c.phase==='B';});
return {
totalW:totalW,totalVA:totalVA,estDemandVA:estDemandVA,
demandFactor:demandFactor,connCurrA:connCurrA,estDemCurrA:estDemCurrA,
phaseVA_A:phaseVA_A,phaseVA_B:phaseVA_B,phaseVA_C:phaseVA_C,
currA:currA,currB:currB,currC:currC,
phLoadW:{R:phLoad.R,Y:phLoad.Y,B:phLoad.B},
circuits:ckts,usedWays:usedWays,
totalWays:maxWays,maxMCBs:maxMCBs,
spareWays:Math.max(0,maxMCBs-usedWays),
is3P:is3P,voltage:voltage,pf:pf,
phaseR:phaseR,phaseY:phaseY,phaseB:phaseB
};
}

function showDBProperties(db){
var dbInfo=DB_DB[db.dbType]||{};
var ld=recalcDBLoad(db);
var sysInfo=ELEC_SYS[db.sys]||{};
var existing=document.getElementById('dbPropPanel');if(existing)existing.remove();
var pop=document.createElement('div');pop.id='dbPropPanel';
pop.style.cssText='position:fixed;top:50%;right:8px;transform:translateY(-50%);z-index:999999;background:#F5F5F5;border:1px solid #bbb;box-shadow:-2px 0 12px rgba(0,0,0,0.15);font-family:Segoe UI,Outfit,sans-serif;width:355px;max-height:92vh;overflow-y:auto;font-size:0.72rem;';
var h='';
// ── Title bar ──
h+='<div style="background:#e8e8e8;border-bottom:1px solid #bbb;padding:3px 8px;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.76rem;color:#333">Properties</span>';
h+='<button onclick="document.getElementById(\'dbPropPanel\').remove()" style="background:none;border:none;cursor:pointer;font-size:1.1rem;color:#888;font-weight:700;line-height:1">&times;</button></div>';
// ── DB 3D image + type header (Revit style) ──
h+='<div style="background:#fff;border-bottom:1px solid #ddd;padding:8px;display:flex;gap:10px;align-items:center">';
h+='<div style="width:60px;height:44px;position:relative">';
h+='<div style="position:absolute;left:4px;top:2px;width:50px;height:34px;background:linear-gradient(145deg,#aaa 0%,#888 50%,#666 100%);border:1px solid #555;border-radius:2px;transform:perspective(60px) rotateX(8deg) rotateY(-12deg)"></div>';
h+='<div style="position:absolute;left:8px;top:6px;width:42px;height:28px;background:linear-gradient(180deg,#999,#777);border:1px solid #666;border-radius:1px"></div></div>';
h+='<div><div style="font-weight:700;color:#333;font-size:0.85rem">'+(dbInfo.type||'SPN')+' DBs</div>';
h+='<div style="color:#555;font-size:0.72rem">'+(dbInfo.ways||8)+'-Way</div></div></div>';
// ── Category ──
h+='<div style="background:#fff;border-bottom:1px solid #ddd;padding:3px 8px;display:flex;gap:4px;align-items:center">';
h+='<select style="flex:1;padding:1px 4px;font-size:0.68rem;border:1px solid #bbb;border-radius:2px">';
h+='<option selected>Electrical Equipment (1)</option></select>';
h+='<span style="font-size:0.58rem;color:#1565C0;cursor:pointer" onclick="showDBEditType(\''+db.id+'\')">&#x1F527; Edit Type</span></div>';

// ── CONSTRAINTS ──
h+=_dbSH('Constraints');
h+=_dbPR('Schedule Level',db._level||'GROUND FLOOR');
h+=_dbPR('Elevation from Level',(db.elev_mm||2400).toFixed(1));
h+=_dbPR('Host',db._host||'Compound Ceiling : Pl...');
h+=_dbPR('Offset from Host',(db._hostOffset||0).toFixed(1));

// ── ELECTRICAL ENGINEERING ──
h+=_dbSH('Electrical Engineering');
h+=_dbPR('Schedule Header Notes',db._headerNotes||'');
h+=_dbPR('Schedule Footer Notes',db._footerNotes||'');

// ── ELECTRICAL - LOADS (key difference SPN vs TPN) ──
h+=_dbSH('Electrical - Loads');
h+=_dbPR('Total Connected',ld.totalVA.toFixed(2)+' VA');
h+=_dbPR('Total Estimated Dem...',ld.estDemandVA.toFixed(2)+' VA');
h+=_dbPR('Total Demand Factor',(ld.demandFactor*100).toFixed(4)+'%');
// SPN: "Not Computed" when zero | TPN: "0.00 A" always
if(ld.is3P){
h+=_dbPR('Total Connected Curr...',ld.connCurrA.toFixed(2)+' A');
h+=_dbPR('Total Estimated Dem...',ld.estDemCurrA.toFixed(2)+' A');
}else{
h+=_dbPR('Total Connected Curr...',ld.connCurrA>=0?ld.connCurrA.toFixed(2)+' A':'Not Computed');
h+=_dbPR('Total Estimated Dem...',ld.estDemCurrA>=0?ld.estDemCurrA.toFixed(2)+' A':'Not Computed');
}
// Phase loads — editable for manual override
h+=_dbPRE('Apparent Load Phase A',ld.phaseVA_A.toFixed(2)+' VA','_dbManualPhaseVA(\''+db.id+'\',\'R\')');
h+=_dbPRE('Apparent Load Phase B',ld.phaseVA_B.toFixed(2)+' VA','_dbManualPhaseVA(\''+db.id+'\',\'Y\')');
h+=_dbPRE('Apparent Load Phase C',ld.phaseVA_C.toFixed(2)+' VA','_dbManualPhaseVA(\''+db.id+'\',\'B\')');
// SPN: blank currents | TPN: shows 0.00 A
if(ld.is3P){
h+=_dbPR('Current Phase A',ld.currA.toFixed(2)+' A');
h+=_dbPR('Current Phase B',ld.currB.toFixed(2)+' A');
h+=_dbPR('Current Phase C',ld.currC.toFixed(2)+' A');
}else{
h+=_dbPR('Current Phase A','');
h+=_dbPR('Current Phase B','');
h+=_dbPR('Current Phase C','');
}

// ── DIMENSIONS ──
h+=_dbSH('Dimensions');
h+=_dbPR('Height',(dbInfo.legrand?.h||412).toFixed(1));

// ── IDENTITY DATA ──
h+=_dbSH('Identity Data');
h+=_dbPR('Image','');

// ── MCB WAY TABLE ──
h+=_dbSH('Circuit Ways &mdash; MCB Configuration');
// Info bar
if(ld.is3P){
h+='<div style="padding:3px 8px;background:#FFF3E0;font-size:0.6rem;color:#E65100;border-bottom:1px solid #ddd">';
h+='<b>TPN '+ld.totalWays+'-Way</b> &rarr; '+ld.maxMCBs+' MCB slots ('+ld.totalWays+' &times; R/Y/B) | Used: <b>'+ld.usedWays+'</b> | Spare: <b>'+ld.spareWays+'</b></div>';
}else{
h+='<div style="padding:3px 8px;background:#E3F2FD;font-size:0.6rem;color:#1565C0;border-bottom:1px solid #ddd">';
h+='<b>SPN '+ld.totalWays+'-Way</b> &rarr; '+ld.maxMCBs+' MCB slots | Used: <b>'+ld.usedWays+'</b> | Spare: <b>'+ld.spareWays+'</b></div>';
}
// Action buttons
h+='<div style="padding:3px 8px;background:#fff;border-bottom:1px solid #eee;display:flex;gap:3px;flex-wrap:wrap">';
h+='<button onclick="_dbAutoBalance(\''+db.id+'\')" style="padding:2px 7px;background:#FF9800;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.58rem;font-weight:700">&x2696; Auto Balance</button>';
h+='<button onclick="_dbAddSpareCircuit(\''+db.id+'\')" style="padding:2px 7px;background:#4CAF50;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.58rem;font-weight:700">+ Add Circuit</button>';
h+='<button onclick="document.getElementById(\'dbPropPanel\').remove();showDBSchedule()" style="padding:2px 7px;background:#1A237E;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.58rem;font-weight:700">&#x1F4CB; Full Schedule</button></div>';

if(ld.is3P){
// ═══ TPN: 3-column grid (R | Y | B) ═══
h+='<div style="background:#fff;border-bottom:1px solid #eee">';
h+='<div style="display:grid;grid-template-columns:32px 1fr 1fr 1fr;font-size:0.56rem;font-weight:700;border-bottom:2px solid #333">';
h+='<div style="padding:2px;background:#eee;text-align:center">Way</div>';
h+='<div style="padding:2px;background:#FFCDD2;text-align:center;color:#C62828">Phase R</div>';
h+='<div style="padding:2px;background:#FFF9C4;text-align:center;color:#F9A825">Phase Y</div>';
h+='<div style="padding:2px;background:#BBDEFB;text-align:center;color:#1565C0">Phase B</div></div>';
for(var wi=0;wi<ld.totalWays;wi++){
var cR=ld.phaseR[wi]||null,cY=ld.phaseY[wi]||null,cB=ld.phaseB[wi]||null;
h+='<div style="display:grid;grid-template-columns:32px 1fr 1fr 1fr;font-size:0.55rem;border-bottom:1px solid #f0f0f0;min-height:20px;align-items:center">';
h+='<div style="padding:1px 2px;text-align:center;font-weight:700;color:#666;background:#fafafa">'+(wi+1)+'</div>';
h+=_dbMCBCell(cR,'R',db.id);
h+=_dbMCBCell(cY,'Y',db.id);
h+=_dbMCBCell(cB,'B',db.id);
h+='</div>';
}
// Totals
h+='<div style="display:grid;grid-template-columns:32px 1fr 1fr 1fr;font-size:0.58rem;font-weight:700;border-top:2px solid #333;background:#f5f5f5">';
h+='<div style="padding:2px;text-align:center">&Sigma;</div>';
h+='<div style="padding:2px;text-align:center;color:#C62828">'+ld.phLoadW.R+'W</div>';
h+='<div style="padding:2px;text-align:center;color:#F9A825">'+ld.phLoadW.Y+'W</div>';
h+='<div style="padding:2px;text-align:center;color:#1565C0">'+ld.phLoadW.B+'W</div></div>';
// Imbalance
var mx=Math.max(ld.phLoadW.R,ld.phLoadW.Y,ld.phLoadW.B);
var mn=Math.min(ld.phLoadW.R||Infinity,ld.phLoadW.Y||Infinity,ld.phLoadW.B||Infinity);if(mn===Infinity)mn=0;
var imb=mx>0?Math.round((mx-mn)/mx*100):0;
var imbC=imb<=10?'#4CAF50':imb<=20?'#FF9800':'#C62828';
h+='<div style="padding:2px 8px;font-size:0.56rem;color:'+imbC+';font-weight:700;background:#fff;border-bottom:1px solid #eee">';
h+='Phase Imbalance: '+imb+'% '+(imb<=10?'&#x2705; Good':imb<=20?'&#x26A0; Fair':'&#x274C; Run Auto Balance')+'</div>';
h+='</div>';

}else{
// ═══ SPN: single column MCB table ═══
h+='<div style="background:#fff;border-bottom:1px solid #eee">';
h+='<table style="width:100%;border-collapse:collapse;font-size:0.58rem">';
h+='<tr style="background:#E8EAF6;font-weight:700"><td style="padding:2px 3px;width:26px">Way</td><td>Circuit Tag</td><td style="width:38px">MCB</td><td style="width:45px">Load</td><td style="width:28px">Pts</td><td style="width:42px">Phase</td></tr>';
ld.circuits.forEach(function(c,i){
var phC=c.phase==='R'?'#C62828':c.phase==='Y'?'#F9A825':'#1565C0';
h+='<tr style="border-bottom:1px solid #f0f0f0">';
h+='<td style="padding:1px 3px;font-weight:600;text-align:center">'+(i+1)+'</td>';
h+='<td style="font-weight:600;cursor:pointer;color:#1A237E" onclick="_dbEditCktTag(\''+c.id+'\',\''+db.id+'\')">'+c.loopTag+'</td>';
h+='<td><select onchange="_dbChgMCB(\''+c.id+'\',this.value)" style="width:36px;padding:0;font-size:0.55rem;border:1px solid #ccc;border-radius:2px">';
[6,10,16,20,25,32,40,63].forEach(function(a){
var cur=(c.mcb||'SPN_16').replace('SPN_','').replace('TPN_','');
h+='<option value="'+a+'"'+(cur==String(a)?' selected':'')+'>'+a+'A</option>';
});
h+='</select></td>';
h+='<td style="font-weight:600">'+c.totalWatts+'W</td>';
h+='<td style="text-align:center">'+c.sockets.length+'</td>';
h+='<td><select onchange="_dbChgPhase(\''+c.id+'\',\''+db.id+'\',this.value)" style="width:34px;padding:0;font-size:0.55rem;border:1px solid '+phC+';border-radius:2px;color:'+phC+';font-weight:700">';
['R','Y','B'].forEach(function(p){h+='<option value="'+p+'"'+(c.phase===p?' selected':'')+'>'+p+'</option>';});
h+='</select></td></tr>';
});
for(var sp=0;sp<Math.min(ld.spareWays,8);sp++){
h+='<tr style="border-bottom:1px solid #f0f0f0;color:#bbb"><td style="padding:1px 3px;text-align:center">'+(ld.usedWays+sp+1)+'</td>';
h+='<td>&mdash; Spare &mdash;</td><td></td><td></td><td></td><td></td></tr>';
}
h+='</table>';
h+='<div style="display:flex;gap:8px;padding:3px 8px;font-size:0.56rem;font-weight:700;background:#fafafa;border-top:1px solid #eee">';
h+='<span style="color:#C62828">R: '+ld.phLoadW.R+'W ('+ld.phaseR.length+')</span>';
h+='<span style="color:#F9A825">Y: '+ld.phLoadW.Y+'W ('+ld.phaseY.length+')</span>';
h+='<span style="color:#1565C0">B: '+ld.phLoadW.B+'W ('+ld.phaseB.length+')</span></div>';
h+='</div>';
}

// ── Supply / Panel ──
h+=_dbSH('Supply / Floor Panel');
h+=_dbPR('Supply From',db._supplyFrom||'Floor Panel');
h+=_dbPR('Floor Panel',db._floorPanel||'FP-01');
h+=_dbPR('Incomer',(dbInfo.incomer||'DP')+' '+(dbInfo.incomerRating||'63A'));

// ── Footer (Revit style: Properties help + Apply) ──
h+='<div style="padding:4px 8px;background:#eee;border-top:1px solid #bbb;display:flex;gap:3px;flex-wrap:wrap">';
h+='<button onclick="showDBEditType(\''+db.id+'\')" style="flex:1;padding:3px;background:#1565C0;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.6rem;font-weight:700">\u{1F527} Edit Type</button>';
h+='<button onclick="editDBDesignation(\''+db.id+'\')" style="flex:1;padding:3px;background:#E65100;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.6rem;font-weight:700">\u270F Edit Tag</button>';
h+='<button onclick="annotateDBDetails(\''+db.id+'\')" style="flex:1;padding:3px;background:#00695C;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.6rem;font-weight:700">\u{1F4DD} Annotate</button>';
h+='</div><div style="padding:3px 8px;background:#eee;display:flex;gap:3px">';
h+='<button onclick="document.getElementById(\'dbPropPanel\').remove();showDBSchedule()" style="flex:1;padding:3px;background:#1A237E;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.6rem;font-weight:700">&#x1F4CB; Schedule</button>';
h+='<button onclick="document.getElementById(\'dbPropPanel\').remove();showDBSLD()" style="flex:1;padding:3px;background:#4A148C;color:#fff;border:none;border-radius:3px;cursor:pointer;font-size:0.6rem;font-weight:700">&#x1F4D0; SLD</button></div>';
h+='<div style="padding:2px 8px;background:#F5F5F5;border-top:1px solid #ddd;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-size:0.56rem;color:#1565C0;text-decoration:underline;cursor:pointer">Properties help</span>';
h+='<button onclick="document.getElementById(\'dbPropPanel\').remove();draw()" style="padding:2px 14px;background:#eee;border:1px solid #bbb;border-radius:2px;cursor:pointer;font-size:0.62rem">Apply</button></div>';

pop.innerHTML=h;
document.body.appendChild(pop);
document.getElementById('cMode').textContent='\u26A1 '+db.tag+' | '+(dbInfo.type||'SPN')+' '+(dbInfo.ways||8)+'-Way | '+ld.usedWays+'/'+ld.maxMCBs+' MCBs | '+ld.totalW+'W';
}

// ── Section header ──
function _dbSH(t){
return '<div style="background:#D6D6D6;padding:2px 8px;font-weight:700;font-size:0.7rem;color:#333;border-bottom:1px solid #bbb;display:flex;justify-content:space-between">'+t+'<span style="font-size:0.58rem;color:#999;cursor:pointer">\u229E</span></div>';
}
// ── Property row (read-only) ──
function _dbPR(l,v,vc){
return '<div style="display:flex;border-bottom:1px solid #eee;background:#fff;min-height:18px">'+
'<div style="flex:0 0 52%;padding:1px 8px;color:#555;border-right:1px solid #eee;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="'+l+'">'+l+'</div>'+
'<div style="flex:1;padding:1px 8px;'+(vc?'color:'+vc+';font-weight:600':'')+'">'+(v!==undefined&&v!==null?v:'')+'</div></div>';
}
// ── Property row (editable — click to edit) ──
function _dbPRE(l,v,fn){
return '<div style="display:flex;border-bottom:1px solid #eee;background:#fff;min-height:18px;cursor:pointer" onclick="'+fn+'" title="Click to edit manually">'+
'<div style="flex:0 0 52%;padding:1px 8px;color:#555;border-right:1px solid #eee;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+l+'</div>'+
'<div style="flex:1;padding:1px 8px;color:#1565C0">'+v+' &#x270F;</div></div>';
}
// ── TPN MCB cell ──
function _dbMCBCell(ckt,ph,dbId){
if(!ckt)return '<div style="padding:1px 2px;color:#ddd;font-size:0.52rem;text-align:center">&mdash;</div>';
var phC=ph==='R'?'#C62828':ph==='Y'?'#F9A825':'#1565C0';
return '<div style="padding:1px 2px;font-size:0.52rem;line-height:1.15;cursor:pointer" onclick="_dbEditCktTag(\''+ckt.id+'\',\''+dbId+'\')" title="'+ckt.loopTag+' | '+ckt.totalWatts+'W | '+ckt.sockets.length+' pts">'+
'<div style="font-weight:700;color:'+phC+'">'+ckt.loopTag.split('/').pop()+'</div>'+
'<div style="color:#666">'+(ckt.mcb||'16A').replace('SPN_','').replace('TPN_','')+'A &middot; '+ckt.totalWatts+'W</div></div>';
}

// ── Inline phase change ──
function _dbChgPhase(cktId,dbId,newPh){
svU();
var ckt=EL_CIRCUITS.find(function(c){return c.id===cktId;});if(!ckt)return;
ckt.phase=newPh;
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk){sk._phase=newPh;}
});
_recalcLoopTags(dbId);
draw();var db=EL_DBS.find(function(d){return d.id==dbId;});
if(db){document.getElementById('dbPropPanel')?.remove();showDBProperties(db);}
}
// ── Inline MCB change ──
function _dbChgMCB(cktId,val){
var ckt=EL_CIRCUITS.find(function(c){return c.id===cktId;});
if(ckt)ckt.mcb='SPN_'+val;
}
// ── Edit circuit tag ──
function _dbEditCktTag(cktId,dbId){
var ckt=EL_CIRCUITS.find(function(c){return c.id===cktId;});if(!ckt)return;
// Show circuit editor panel instead of simple prompt
_showCircuitEditor(ckt,dbId);
}
// ═══ CIRCUIT EDITOR — Add/Remove sockets, edit properties ═══
function _showCircuitEditor(ckt,dbId){
var existing=document.getElementById('cktEditorPop');if(existing)existing.remove();
document.getElementById('dbPropPanel')?.remove();
var db=EL_DBS.find(function(d){return d.id==dbId;});
var pop=document.createElement('div');pop.id='cktEditorPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1000002;background:#fff;border:2px solid #1A237E;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);font-family:Outfit;width:480px;max-height:85vh;overflow-y:auto';
var phCol=ckt.phase==='R'?'#C62828':ckt.phase==='Y'?'#F9A825':'#1565C0';
var h='<div style="background:linear-gradient(135deg,'+phCol+','+phCol+'cc);color:#fff;padding:10px 14px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<div><span style="font-weight:800;font-size:0.9rem">\u26A1 Circuit Editor: '+ckt.loopTag+'</span>';
h+='<div style="font-size:0.62rem;opacity:0.9">'+ckt.totalWatts+'W | '+ckt.sockets.length+' sockets | Phase '+ckt.phase+' | '+(db?.tag||'?')+'</div></div>';
h+='<button onclick="this.closest(\'#cktEditorPop\').remove();if(window._selDB)showDBProperties(window._selDB)" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-weight:700">\u2715</button></div>';
// Circuit properties
h+='<div style="padding:10px 14px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px">';
h+='<div><label style="font-size:0.6rem;color:#666">Circuit Tag</label>';
h+='<input id="ceTag" value="'+ckt.loopTag+'" style="width:100%;padding:3px;border:1px solid #ccc;border-radius:4px;font-size:0.72rem;font-weight:700"></div>';
h+='<div><label style="font-size:0.6rem;color:#666">Phase</label>';
h+='<select id="cePhase" style="width:100%;padding:3px;border:1px solid #ccc;border-radius:4px;font-size:0.72rem">';
['R','Y','B'].forEach(function(p){h+='<option value="'+p+'"'+(ckt.phase===p?' selected':'')+'>'+p+(p==='R'?' (Red)':p==='Y'?' (Yellow)':' (Blue)')+'</option>';});
h+='</select></div>';
h+='<div><label style="font-size:0.6rem;color:#666">MCB Rating</label>';
h+='<select id="ceMCB" style="width:100%;padding:3px;border:1px solid #ccc;border-radius:4px;font-size:0.72rem">';
[6,10,16,20,25,32,40,63].forEach(function(a){
var cur=(ckt.mcb||'SPN_16').replace('SPN_','').replace('TPN_','');
h+='<option value="'+a+'"'+(cur==String(a)?' selected':'')+'>'+a+'A</option>';});
h+='</select></div></div>';
// Socket list
h+='<div style="padding:0 14px"><div style="font-weight:700;font-size:0.72rem;color:#1A237E;padding:4px 0;display:flex;justify-content:space-between">';
h+='<span>\u26A1 Sockets in Circuit ('+ckt.sockets.length+')</span>';
h+='<span style="font-size:0.6rem;color:#666">Total: '+ckt.totalWatts+'W</span></div>';
h+='<div style="max-height:200px;overflow-y:auto;border:1px solid #eee;border-radius:6px">';
ckt.sockets.forEach(function(sid,idx){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(!sk)return;
var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType]||{name:'?'};
h+='<div style="display:flex;align-items:center;padding:4px 8px;border-bottom:1px solid #f5f5f5;gap:6px" id="ceSk_'+sid+'">';
h+='<span style="font-size:0.6rem;color:#999;width:18px">'+(idx+1)+'</span>';
h+='<span style="font-weight:600;font-size:0.68rem;flex:1;color:#333">'+sk.tag+' \u2014 '+(info.name||sk.skType).substring(0,25)+'</span>';
h+='<span style="font-size:0.6rem;color:#666">'+sk.watts+'W</span>';
h+='<button onclick="_ceRemoveSocket(\''+ckt.id+'\',\''+sid+'\',\''+dbId+'\')" style="background:#FFCDD2;border:none;border-radius:3px;padding:2px 6px;cursor:pointer;font-size:0.55rem;color:#C62828;font-weight:700">\u2716 Remove</button>';
h+='</div>';
});
h+='</div></div>';
// Add sockets button
h+='<div style="padding:10px 14px;display:flex;gap:6px">';
h+='<button onclick="_ceStartAddSockets(\''+ckt.id+'\',\''+dbId+'\')" style="flex:1;padding:8px;background:#4CAF50;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:700;font-size:0.72rem">+ Add Sockets (Click on Canvas)</button>';
h+='<button onclick="_ceAnnotateCircuit(\''+ckt.id+'\')" style="padding:8px;background:#1565C0;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:700;font-size:0.72rem">\u{1F4DD} Annotate</button>';
h+='</div>';
// Save/Cancel
h+='<div style="padding:10px 14px;background:#f5f5f5;border-top:1px solid #eee;display:flex;gap:6px">';
h+='<button onclick="_ceSave(\''+ckt.id+'\',\''+dbId+'\')" style="flex:1;padding:8px;background:#1A237E;color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:700;font-size:0.78rem">\u2714 Save Changes</button>';
h+='<button onclick="this.closest(\'#cktEditorPop\').remove();if(window._selDB)showDBProperties(window._selDB)" style="flex:1;padding:8px;background:#eee;border:1px solid #ccc;border-radius:6px;cursor:pointer;font-size:0.72rem">Cancel</button></div>';
pop.innerHTML=h;document.body.appendChild(pop);
// Highlight circuit sockets on canvas
_highlightCircuitSockets(ckt);
}

function _ceRemoveSocket(cktId,skId,dbId){
svU();
var ckt=EL_CIRCUITS.find(function(c){return c.id===cktId;});if(!ckt)return;
var sk=EL_SOCKETS.find(function(s){return s.id==skId||s.id===parseInt(skId);});
ckt.sockets=ckt.sockets.filter(function(s){return s!=skId&&s!==parseInt(skId);});
if(sk){
var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType];
ckt.totalWatts=Math.max(0,ckt.totalWatts-(sk.watts||(info?.watts)||100));
sk._circuit=null;sk._phase=null;sk._dbTag=null;
}
draw();
var el=document.getElementById('ceSk_'+skId);if(el)el.remove();
document.getElementById('cMode').textContent='\u2716 Removed socket from '+ckt.loopTag+' | '+ckt.sockets.length+' remaining';
}

function _ceStartAddSockets(cktId,dbId){
document.getElementById('cktEditorPop')?.remove();
var ckt=EL_CIRCUITS.find(function(c){return c.id===cktId;});if(!ckt)return;
window._ceAddCkt=ckt;window._ceAddDbId=dbId;window._ceAddCount=0;
tool={t:'ceAddSocket',cktId:cktId,dbId:dbId};
document.getElementById('cMode').textContent='\u26A1 Click sockets to ADD to '+ckt.loopTag+' | Click=add | ESC=Done';
}

function _ceSave(cktId,dbId){
svU();
var ckt=EL_CIRCUITS.find(function(c){return c.id===cktId;});if(!ckt)return;
var newTag=document.getElementById('ceTag')?.value;
var newPh=document.getElementById('cePhase')?.value;
var newMCB=document.getElementById('ceMCB')?.value;
if(newTag)ckt.loopTag=newTag;
if(newPh)ckt.phase=newPh;
if(newMCB)ckt.mcb='SPN_'+newMCB;
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk){sk._circuit=ckt.loopTag;sk._phase=ckt.phase;sk._dbTag=ckt.dbTag;}
});
document.getElementById('cktEditorPop')?.remove();
draw();
var db=EL_DBS.find(function(d){return d.id==dbId;});
if(db)showDBProperties(db);
document.getElementById('cMode').textContent='\u2714 Circuit '+ckt.loopTag+' saved';
}

function _ceAnnotateCircuit(cktId){
var ckt=EL_CIRCUITS.find(function(c){return c.id===cktId;});if(!ckt)return;
document.getElementById('cktEditorPop')?.remove();
// Find circuit centroid for annotation placement
var cx2=0,cy2=0,cnt=0;
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk){cx2+=sk.x;cy2+=sk.y;cnt++;}
});
if(cnt>0){cx2/=cnt;cy2/=cnt;}
tool={t:'annotate',step:'leader',_annotAnchor:{x:cx2,y:cy2,targetType:'circuit',
targetId:ckt.id,targetName:ckt.loopTag+' | '+ckt.totalWatts+'W | '+ckt.sockets.length+' pts | Ph:'+ckt.phase+' | MCB:'+(ckt.mcb||'').replace('SPN_','')+'A'}};
document.getElementById('cMode').textContent='\u{1F4DD} Click where to place circuit annotation for '+ckt.loopTag;
}

function _highlightCircuitSockets(ckt){
// Flash highlight on circuit sockets
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk)sk._highlight=true;
});
draw();
setTimeout(function(){
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk)delete sk._highlight;
});draw();
},2000);
}
// ── Manual phase VA override ──
function _dbManualPhaseVA(dbId,phase){
var db=EL_DBS.find(function(d){return d.id==dbId;});if(!db)return;
var phName=phase==='R'?'A (R)':phase==='Y'?'B (Y)':'C (B)';
var ld=recalcDBLoad(db);
var curW=phase==='R'?ld.phLoadW.R:phase==='Y'?ld.phLoadW.Y:ld.phLoadW.B;
var nv=prompt('Manual override Phase '+phName+' load (Watts).\nCurrent: '+curW+'W\nLeave blank to reset to auto-calculated.',curW);
if(nv===null)return;
svU();
if(nv.trim()===''){
if(db._manualPhaseW)delete db._manualPhaseW[phase];
}else{
if(!db._manualPhaseW)db._manualPhaseW={};
db._manualPhaseW[phase]=parseInt(nv)||0;
}
draw();document.getElementById('dbPropPanel')?.remove();showDBProperties(db);
}
// ── Recalculate all loopTags in a DB to R1/R2/Y1/Y2/B1 format ──
function _recalcLoopTags(dbId){
var db=EL_DBS.find(function(d){return d.id==dbId;});if(!db)return;
var ckts=EL_CIRCUITS.filter(function(c){return c.dbId==db.id;});
var phCount={R:0,Y:0,B:0};
ckts.forEach(function(c){
var ph=c.phase||'R';
phCount[ph]=(phCount[ph]||0)+1;
c.phaseNo=phCount[ph];
c.loopTag=db.tag+'-'+ph+phCount[ph]+'-'+c.totalWatts+'W';
c.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid||s.id+'_'+c.sys==sid;});
if(sk)sk._circuit=c.loopTag;
});
});
}
// ── Auto-balance for specific DB ──
function _dbAutoBalance(dbId){
svU();
var db=EL_DBS.find(function(d){return d.id==dbId;});if(!db)return;
var ckts=EL_CIRCUITS.filter(function(c){return c.dbId==db.id;});
if(ckts.length===0){alert('No circuits in this DB to balance.');return;}
ckts.sort(function(a,b){return (b.totalWatts||0)-(a.totalWatts||0);});
var phL={R:0,Y:0,B:0};
ckts.forEach(function(c){
var mp='R';if(phL.Y<phL[mp])mp='Y';if(phL.B<phL[mp])mp='B';
c.phase=mp;phL[mp]+=c.totalWatts||0;
c.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid||s.id+'_'+c.sys===sid;});
if(sk){sk._phase=c.phase;}
});
});
// Recalc all tags to R1/R2/Y1 format
_recalcLoopTags(db.id);
// Clear manual overrides
delete db._manualPhaseW;
draw();document.getElementById('dbPropPanel')?.remove();showDBProperties(db);
document.getElementById('cMode').textContent='\u2696 Balanced '+ckts.length+' circuits: R='+phL.R+'W Y='+phL.Y+'W B='+phL.B+'W';
}
// ── Add circuit to DB ──
function _dbAddSpareCircuit(dbId){
var db=EL_DBS.find(function(d){return d.id==dbId;});if(!db)return;
var ld=recalcDBLoad(db);
var dbInfo=DB_DB[db.dbType]||{};
if(ld.spareWays<=0){
// Suggest upgrade
var is3P=dbInfo.type==='TPN'||dbInfo.type==='ETPN';
var upgrades=is3P?['TPN_8','TPN_12','TPN_16']:['SPN_8','SPN_12'];
var opts=upgrades.filter(function(k){var di=DB_DB[k];return di&&di.ways>(dbInfo.ways||0);}).map(function(k){
var di=DB_DB[k];return k+': '+di.ways+'-Way ('+(is3P?di.ways*3:di.ways)+' MCBs)';
}).join('\n');
if(opts){
var pick=prompt('DB fully populated ('+ld.maxMCBs+' MCBs used).\n\nUpgrade options:\n'+opts+'\n\nType DB code to upgrade (e.g. TPN_12):');
if(pick&&DB_DB[pick]){svU();db.dbType=pick;db.ways=DB_DB[pick].ways;db.name=DB_DB[pick].name;draw();
document.getElementById('dbPropPanel')?.remove();showDBProperties(db);
document.getElementById('cMode').textContent='\u2705 Upgraded to '+DB_DB[pick].name;return;}
}else{alert('DB fully populated. No larger DB available.');return;}
}
document.getElementById('dbPropPanel')?.remove();
startCreateCircuit();
document.getElementById('cMode').textContent='\u26A1 Adding circuit to '+db.tag+' \u2014 Click sockets, Enter=Confirm';
}
// ── _dbPropRow alias kept for backward compat ──
function _dbPropRow(l,v,vc){return _dbPR(l,v,vc);}

// ── Edit DB designation ──
function editDBDesignation(dbId){
var db=EL_DBS.find(function(d){return d.id==dbId;});if(!db)return;
var dbInfo=DB_DB[db.dbType]||{};
var ld=recalcDBLoad(db);
var is3P=dbInfo.type==='TPN'||dbInfo.type==='ETPN';
var existing=document.getElementById('dbEditPop');if(existing)existing.remove();
var pop=document.createElement('div');pop.id='dbEditPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1000000;background:#fff;border:2px solid #E65100;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Segoe UI,Outfit,sans-serif;min-width:400px;max-height:85vh;overflow-y:auto;';
var h='<div style="background:#E65100;color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center"><span style="font-weight:700;font-size:0.85rem">\u270F Edit DB: '+db.tag+'</span>';
h+='<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-weight:700">\u2715</button></div>';
h+='<div style="padding:12px">';
// ── Tag ──
h+='<div style="margin-bottom:6px"><label style="font-size:0.7rem;font-weight:600">Tag:</label>';
h+='<input id="dbEdTag" type="text" value="'+db.tag+'" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
// ── DB Type (SPN/TPN upgrade) ──
h+='<div style="margin-bottom:6px"><label style="font-size:0.7rem;font-weight:600">DB Type &amp; Ways (Current: '+(dbInfo.type||'SPN')+' '+(dbInfo.ways||8)+'-Way):</label>';
h+='<select id="dbEdType" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #1A237E;border-radius:4px;font-weight:600">';
// SPN options
['SPN_4','SPN_6','SPN_8','SPN_12'].forEach(function(k){
var di=DB_DB[k];if(!di)return;
h+='<option value="'+k+'"'+(db.dbType===k?' selected':'')+'>SPN '+di.ways+'-Way ('+di.ways+' MCBs max, 1P)</option>';
});
// TPN options
['TPN_4','TPN_6','TPN_8','TPN_12','TPN_16'].forEach(function(k){
var di=DB_DB[k];if(!di)return;
h+='<option value="'+k+'"'+(db.dbType===k?' selected':'')+'>TPN '+di.ways+'-Way ('+(di.ways*3)+' MCBs max = '+di.ways+' \u00D7 R/Y/B)</option>';
});
// ETPN options
['ETPN_4','ETPN_6','ETPN_8','ETPN_12'].forEach(function(k){
var di=DB_DB[k];if(!di)return;
h+='<option value="'+k+'"'+(db.dbType===k?' selected':'')+'>ETPN '+di.ways+'-Way ('+(di.ways*3)+' MCBs, sub-incomers)</option>';
});
h+='</select>';
h+='<div style="font-size:0.58rem;color:#888;margin-top:2px">\u26A0 Changing type will keep existing circuits. Upgrade to larger DB if you need more MCBs.</div></div>';
// ── Designation dropdown ──
h+='<div style="margin-bottom:6px"><label style="font-size:0.7rem;font-weight:600">Designation:</label>';
h+='<select id="dbEdDesig" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px">';
['LDB','UPSDB','RPDB','ELDB','HVACDB','KDB','SRVDB','EMPDB','FODB','LGDB','GENDB','ACDB','SOLARDB'].forEach(function(d){
h+='<option value="'+d+'"'+((db._designation||'LDB')===d?' selected':'')+'>'+d+'</option>';
});
h+='</select></div>';
// ── System ──
h+='<div style="margin-bottom:6px"><label style="font-size:0.7rem;font-weight:600">System:</label>';
h+='<select id="dbEdSys" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px">';
Object.keys(ELEC_SYS).forEach(function(k){
h+='<option value="'+k+'"'+(db.sys===k?' selected':'')+'>'+ELEC_SYS[k].name+' ('+ELEC_SYS[k].dbPrefix+')</option>';
});
h+='</select></div>';
// ── Supply ──
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px">';
h+='<div><label style="font-size:0.7rem;font-weight:600">Supply From:</label>';
h+='<input id="dbEdSupply" type="text" value="'+(db._supplyFrom||'Floor Panel')+'" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600">Floor Panel:</label>';
h+='<input id="dbEdPanel" type="text" value="'+(db._floorPanel||'FP-01')+'" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div></div>';
// ── Location / Level ──
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px">';
h+='<div><label style="font-size:0.7rem;font-weight:600">Schedule Level:</label>';
h+='<input id="dbEdLevel" type="text" value="'+(db._level||'GROUND FLOOR')+'" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600">Location:</label>';
h+='<input id="dbEdLoc" type="text" value="'+(db._location||'')+'" placeholder="Electrical Room" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div></div>';
// ── Elevation / Host ──
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px">';
h+='<div><label style="font-size:0.7rem;font-weight:600">Elevation (mm):</label>';
h+='<input id="dbEdElev" type="number" value="'+(db.elev_mm||2400)+'" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600">Host:</label>';
h+='<input id="dbEdHost" type="text" value="'+(db._host||'Compound Ceiling : Pl...')+'" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div></div>';
// ── Demand Factor ──
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px">';
h+='<div><label style="font-size:0.7rem;font-weight:600">Demand Factor:</label>';
h+='<input id="dbEdDF" type="number" value="'+(db._demandFactor||1.0)+'" min="0" max="1" step="0.01" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600">Power Factor:</label>';
h+='<input id="dbEdPF" type="number" value="'+(db._pf||0.85)+'" min="0.5" max="1" step="0.01" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div></div>';
// ── Current Status ──
h+='<div style="background:#F3E5F5;padding:6px 10px;border-radius:4px;margin-bottom:10px;font-size:0.65rem">';
h+='<div style="font-weight:700;color:#4A148C;margin-bottom:4px">Current Status</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px">';
h+='<div>MCBs Used: <b>'+ld.usedWays+'</b></div>';
h+='<div>Max MCBs: <b>'+ld.maxMCBs+'</b></div>';
h+='<div>Spare: <b style="color:'+(ld.spareWays<=1?'#C62828':'#2E7D32')+'">'+ld.spareWays+'</b></div>';
h+='<div>Connected: <b>'+ld.totalW+'W</b></div>';
h+='<div>VA: <b>'+ld.totalVA+'</b></div>';
h+='<div>Circuits: <b>'+ld.circuits.length+'</b></div></div></div>';
// ── Buttons ──
h+='<div style="display:flex;gap:6px;justify-content:flex-end">';
h+='<button onclick="this.parentElement.parentElement.parentElement.remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
h+='<button onclick="applyDBEdit(\''+db.id+'\')" style="padding:5px 14px;background:#E65100;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">\u2705 Apply</button>';
h+='</div></div>';
pop.innerHTML=h;
document.body.appendChild(pop);
}

function applyDBEdit(dbId){
var db=EL_DBS.find(function(d){return d.id==dbId;});if(!db)return;
svU();
db.tag=document.getElementById('dbEdTag')?.value||db.tag;
// DB Type upgrade
var newType=document.getElementById('dbEdType')?.value;
if(newType&&newType!==db.dbType){
var newInfo=DB_DB[newType];
if(newInfo){
db.dbType=newType;
db.ways=newInfo.ways;
db.name=newInfo.name;
}
}
db._designation=document.getElementById('dbEdDesig')?.value||'LDB';
db._supplyFrom=document.getElementById('dbEdSupply')?.value||'Floor Panel';
db._floorPanel=document.getElementById('dbEdPanel')?.value||'FP-01';
db._level=document.getElementById('dbEdLevel')?.value||'GROUND FLOOR';
db.elev_mm=parseInt(document.getElementById('dbEdElev')?.value)||2400;
db._host=document.getElementById('dbEdHost')?.value||'Compound Ceiling : Pl...';
db._demandFactor=parseFloat(document.getElementById('dbEdDF')?.value)||1.0;
db._pf=parseFloat(document.getElementById('dbEdPF')?.value)||0.85;
db._location=document.getElementById('dbEdLoc')?.value||'';
db.sys=document.getElementById('dbEdSys')?.value||db.sys;
document.getElementById('dbEditPop')?.remove();
document.getElementById('dbPropPanel')?.remove();
draw();showDBProperties(db);
document.getElementById('cMode').textContent='\u2705 DB '+db.tag+' updated (' + db.dbType + ')';
}


// ═══ REVIT-STYLE TYPE PROPERTIES DIALOG (matches DB_Edit screenshots) ═══
function showDBEditType(dbId){
var db=EL_DBS.find(function(d){return d.id==dbId;});if(!db)return;
var dbInfo=DB_DB[db.dbType]||{};
var is3P=dbInfo.type==='TPN'||dbInfo.type==='ETPN';
var ld=recalcDBLoad(db);
var existing=document.getElementById('dbTypePropPop');if(existing)existing.remove();
var pop=document.createElement('div');pop.id='dbTypePropPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1000001;background:#F0F0F0;border:1px solid #888;box-shadow:4px 4px 12px rgba(0,0,0,0.4);font-family:"Segoe UI",sans-serif;width:540px;max-height:88vh;overflow-y:auto;';
var h='';
h+='<div style="background:linear-gradient(180deg,#f8f8f8,#e0e0e0);padding:6px 10px;border-bottom:1px solid #aaa;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-size:0.78rem;font-weight:600;color:#333">Type Properties</span>';
h+='<button onclick="this.closest(\'#dbTypePropPop\').remove()" style="background:#ddd;border:1px solid #999;border-radius:2px;padding:1px 8px;cursor:pointer;font-size:0.7rem">X</button></div>';
h+='<div style="padding:8px 10px;background:#F0F0F0">';
h+='<div style="display:grid;grid-template-columns:60px 1fr 90px;gap:4px;align-items:center;margin-bottom:4px">';
h+='<span style="font-size:0.72rem;color:#333">Family:</span>';
h+='<select id="dbTpFamily" style="padding:3px 4px;font-size:0.72rem;border:1px solid #7f9db9;background:#fff" onchange="_dbTpFamChange(\''+db.id+'\')">';
h+='<option value="SPN"'+(dbInfo.type==='SPN'?' selected':'')+'>SPN DBs</option>';
h+='<option value="TPN"'+((dbInfo.type==='TPN'||dbInfo.type==='ETPN')?' selected':'')+'>TPN DBs</option></select>';
h+='<button style="padding:3px 10px;font-size:0.68rem;border:1px solid #888;background:#e8e8e8;cursor:default;opacity:0.5">Load...</button></div>';
h+='<div style="display:grid;grid-template-columns:60px 1fr 90px;gap:4px;align-items:center;margin-bottom:4px">';
h+='<span style="font-size:0.72rem;color:#333">Type:</span>';
h+='<select id="dbTpType" style="padding:3px 4px;font-size:0.72rem;border:1px solid #7f9db9;background:#fff">';
var fam=dbInfo.type==='SPN'?['SPN_4','SPN_6','SPN_8','SPN_12']:['TPN_4','TPN_6','TPN_8','TPN_12','TPN_16'];
fam.forEach(function(k){var di=DB_DB[k];if(!di)return;
h+='<option value="'+k+'"'+(db.dbType===k?' selected':'')+'>'+di.ways+'-Way</option>';});
h+='</select>';
h+='<button style="padding:3px 10px;font-size:0.68rem;border:1px solid #888;background:#e8e8e8;cursor:default;opacity:0.5">Duplicate...</button></div>';
h+='<div style="text-align:right"><button style="padding:3px 10px;font-size:0.68rem;border:1px solid #888;background:#e8e8e8;cursor:default;opacity:0.5">Rename...</button></div></div>';
h+='<div style="padding:4px 10px;font-size:0.72rem;font-weight:600;color:#333">Type Parameters</div>';
h+='<table style="width:calc(100% - 20px);margin:0 10px;border-collapse:collapse;font-size:0.68rem">';
h+='<tr style="background:#d6e4f0"><th style="text-align:left;padding:3px 6px;border:1px solid #aaa;font-weight:600;width:50%">Parameter</th>';
h+='<th style="text-align:left;padding:3px 6px;border:1px solid #aaa;font-weight:600">Value</th></tr>';
// Constraints
h+='<tr><td colspan="2" style="background:#c4d8e8;padding:3px 6px;font-weight:700;border:1px solid #aaa">Constraints</td></tr>';
h+=_tpR('Default Elevation','<input id="dbTpElev" type="number" value="'+(db.elev_mm||1200)+'" style="width:100%;border:1px solid #bbb;padding:2px 4px;font-size:0.68rem">');
// Electrical
h+='<tr><td colspan="2" style="background:#c4d8e8;padding:3px 6px;font-weight:700;border:1px solid #aaa">Electrical</td></tr>';
h+=_tpR('Load Classification','<select id="dbTpLC" style="width:100%;border:1px solid #bbb;padding:2px;font-size:0.68rem"><option>Other</option><option>Lighting</option><option>Power</option><option>HVAC</option><option>Motor</option></select>');
h+=_tpR('Voltage',(is3P?'415':'230'));
h+=_tpR('Wattage',String(ld.totalW));
// Dimensions
h+='<tr><td colspan="2" style="background:#c4d8e8;padding:3px 6px;font-weight:700;border:1px solid #aaa">Dimensions</td></tr>';
var lg=dbInfo.legrand||{w:492,h:412,d:112};
h+=_tpR('Width',lg.w+'.0');
h+=_tpR('Depth',lg.d+'.0');
['42','30','18','12'].forEach(function(n){h+=_tpR(n+' Circuit Height',lg.h+'.0');});
// Identity Data
h+='<tr><td colspan="2" style="background:#c4d8e8;padding:3px 6px;font-weight:700;border:1px solid #aaa">Identity Data</td></tr>';
h+=_tpR('Type Image','');
h+=_tpR('Keynote','');
h+=_tpR('Model','<input id="dbTpModel" value="'+(dbInfo.legrand?.series||'')+'" style="width:100%;border:1px solid #bbb;padding:2px 4px;font-size:0.68rem">');
h+=_tpR('Manufacturer','<input id="dbTpMfr" value="'+(db._manufacturer||'')+'" placeholder="Legrand / Schneider" style="width:100%;border:1px solid #bbb;padding:2px 4px;font-size:0.68rem">');
h+=_tpR('Type Comments','<input id="dbTpCom" value="'+(db._typeComments||'')+'" style="width:100%;border:1px solid #bbb;padding:2px 4px;font-size:0.68rem">');
h+=_tpR('URL','');h+=_tpR('Description','<input id="dbTpDsc" value="'+(db._description||dbInfo.desc||'')+'" style="width:100%;border:1px solid #bbb;padding:2px 4px;font-size:0.68rem">');
h+=_tpR('Assembly Code','');h+=_tpR('Cost','<input id="dbTpCst" value="'+(db._cost||'')+'" style="width:100%;border:1px solid #bbb;padding:2px 4px;font-size:0.68rem">');
h+=_tpR('Assembly Description','');h+=_tpR('Type Mark','<input id="dbTpMk" value="'+(db._typeMark||db.tag)+'" style="width:100%;border:1px solid #bbb;padding:2px 4px;font-size:0.68rem">');
h+=_tpR('OmniClass Number','23.80.30.11.17');
h+=_tpR('OmniClass Title','Distribution Boards and Control Panels');
h+=_tpR('Code Name','');
// Electrical - Circuiting
h+='<tr><td colspan="2" style="background:#c4d8e8;padding:3px 6px;font-weight:700;border:1px solid #aaa">Electrical - Circuiting</td></tr>';
h+=_tpR('Neutral Rating','<input id="dbTpNR" value="'+(db._neutralRating||'')+'" style="width:100%;border:1px solid #bbb;padding:2px 4px;font-size:0.68rem">');
h+=_tpR('Neutral Bus','<input id="dbTpNB" type="checkbox" '+(db._neutralBus!==false?'checked':'')+'>');
h+=_tpR('Ground Bus','<input id="dbTpGB" type="checkbox" '+(db._groundBus!==false?'checked':'')+'>');
h+=_tpR('Bussing','<select id="dbTpBus" style="width:100%;border:1px solid #bbb;padding:2px;font-size:0.68rem"><option value="">-</option><option>Single</option><option>Split</option></select>');
h+=_tpR('Mains Type','<select id="dbTpMT" style="width:100%;border:1px solid #bbb;padding:2px;font-size:0.68rem"><option value="MCB">MCB</option><option value="MCCB"'+(is3P?' selected':'')+'>MCCB</option><option value="RCCB">RCCB</option><option value="Isolator">Isolator</option></select>');
h+='</table>';
h+='<div style="padding:8px 10px;border-top:1px solid #aaa;display:flex;justify-content:flex-end;gap:6px;background:#F0F0F0">';
h+='<button onclick="_applyTpProps(\''+db.id+'\')" style="padding:4px 20px;font-size:0.72rem;border:1px solid #888;background:#e8e8e8;cursor:pointer;font-weight:600">OK</button>';
h+='<button onclick="this.closest(\'#dbTypePropPop\').remove()" style="padding:4px 20px;font-size:0.72rem;border:1px solid #888;background:#e8e8e8;cursor:pointer">Cancel</button></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}
function _tpR(l,v){return '<tr><td style="padding:3px 6px;border:1px solid #ccc;background:#e8eef4">'+l+'</td><td style="padding:3px 6px;border:1px solid #ccc;background:#fff">'+(v||'')+'</td></tr>';}
function _dbTpFamChange(dbId){
var f=document.getElementById('dbTpFamily').value;var s=document.getElementById('dbTpType');s.innerHTML='';
var ks=f==='SPN'?['SPN_4','SPN_6','SPN_8','SPN_12']:['TPN_4','TPN_6','TPN_8','TPN_12','TPN_16'];
ks.forEach(function(k){var d=DB_DB[k];if(!d)return;var o=document.createElement('option');o.value=k;o.textContent=d.ways+'-Way';s.appendChild(o);});
}
function _applyTpProps(dbId){
var db=EL_DBS.find(function(d){return d.id==dbId;});if(!db)return;svU();
var nt=document.getElementById('dbTpType')?.value;
if(nt&&nt!==db.dbType){var ni=DB_DB[nt];if(ni){db.dbType=nt;db.ways=ni.ways;db.name=ni.name;}}
db.elev_mm=parseInt(document.getElementById('dbTpElev')?.value)||db.elev_mm;
db._manufacturer=document.getElementById('dbTpMfr')?.value||'';
db._typeComments=document.getElementById('dbTpCom')?.value||'';
db._description=document.getElementById('dbTpDsc')?.value||'';
db._cost=document.getElementById('dbTpCst')?.value||'';
db._typeMark=document.getElementById('dbTpMk')?.value||db.tag;
db._neutralRating=document.getElementById('dbTpNR')?.value||'';
db._neutralBus=!!document.getElementById('dbTpNB')?.checked;
db._groundBus=!!document.getElementById('dbTpGB')?.checked;
document.getElementById('dbTypePropPop')?.remove();
document.getElementById('dbPropPanel')?.remove();showDBProperties(db);
document.getElementById('cMode').textContent='\u2705 Type Properties updated for '+db.tag;
}

// ═══ CIRCUIT SOCKET EDITOR — click circuit, add/remove sockets continuously ═══
var _cktEditMode=null;
function editCircuitSockets(cktId){
var ckt=EL_CIRCUITS.find(function(c){return c.id===cktId;});
if(!ckt){alert('Circuit not found');return;}
var db=EL_DBS.find(function(d){return d.id==ckt.dbId;});
document.getElementById('cktSockEditPop')?.remove();
var pop=document.createElement('div');pop.id='cktSockEditPop';
pop.style.cssText='position:fixed;top:10px;right:10px;z-index:1000000;background:#fff;border:2px solid #4A148C;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;width:320px;max-height:70vh;overflow-y:auto;';
var phCol=ckt.phase==='R'?'#C62828':ckt.phase==='Y'?'#F9A825':'#1565C0';
var h='<div style="background:'+phCol+';color:#fff;padding:8px 12px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.8rem">\u270F '+ckt.loopTag+' ('+ckt.totalWatts+'W)</span>';
h+='<button onclick="this.closest(\'#cktSockEditPop\').remove();_cktEditMode=null;draw()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-weight:700">\u2715</button></div>';
h+='<div style="padding:8px 10px">';
h+='<div style="font-size:0.65rem;color:#666;margin-bottom:6px">DB: '+(db?db.tag:'?')+' | Phase: '+ckt.phase+' | MCB: '+(ckt.mcb||'16A')+' | Wire: '+(ckt.wireStyle||'arc')+'</div>';
h+='<div id="cktSockList" style="max-height:40vh;overflow-y:auto;margin-bottom:8px">';
h+=_buildCktSockList(ckt);
h+='</div>';
h+='<div style="display:flex;gap:4px;flex-wrap:wrap">';
h+='<button onclick="_startAddSocketsToCkt(\''+cktId+'\')" style="flex:1;padding:5px;background:#2E7D32;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.68rem;font-weight:700">\u2795 Add Sockets (Click)</button>';
h+='<button onclick="_autoAddNearbySockets(\''+cktId+'\')" style="flex:1;padding:5px;background:#1565C0;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:0.68rem;font-weight:700">\u{1F3AF} Auto-Add Nearby</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
// Flash circuit sockets
ckt.sockets.forEach(function(sid){var s=EL_SOCKETS.find(function(sk){return sk.id===sid;});if(s)s._flashCkt=true;});draw();
setTimeout(function(){ckt.sockets.forEach(function(sid){var s=EL_SOCKETS.find(function(sk){return sk.id===sid;});if(s)delete s._flashCkt;});draw();},1500);
}
function _buildCktSockList(ckt){
var h='';
ckt.sockets.forEach(function(sid,idx){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
var info=sk?(SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType]||{name:'?'}):{name:'Missing'};
h+='<div style="display:flex;justify-content:space-between;align-items:center;padding:3px 6px;border-bottom:1px solid #eee;font-size:0.65rem">';
h+='<span>'+(idx+1)+'. '+(sk?sk.tag:'?')+' \u2014 '+(info.name||'').substring(0,20)+' ('+(sk?sk.watts:0)+'W)</span>';
h+='<button onclick="_rmSockFromCkt(\''+ckt.id+'\','+sid+')" style="background:#FFCDD2;color:#C62828;border:none;border-radius:3px;padding:2px 6px;cursor:pointer;font-size:0.6rem">\u2716</button></div>';
});
h+='<div style="padding:4px 6px;font-weight:700;font-size:0.65rem;color:#4A148C">\u03A3 '+ckt.sockets.length+' sockets | '+ckt.totalWatts+'W</div>';
return h;
}
function _rmSockFromCkt(cktId,sockId){
svU();var ckt=EL_CIRCUITS.find(function(c){return c.id===cktId;});if(!ckt)return;
ckt.sockets=ckt.sockets.filter(function(s){return s!==sockId;});
var sk=EL_SOCKETS.find(function(s){return s.id===sockId;});
if(sk){sk._circuit=null;sk._phase=null;sk._dbTag=null;}
var tw=0;ckt.sockets.forEach(function(sid){var s2=EL_SOCKETS.find(function(s){return s.id==sid;});if(s2)tw+=s2.watts||0;});
ckt.totalWatts=tw;draw();
var el=document.getElementById('cktSockList');if(el)el.innerHTML=_buildCktSockList(ckt);
}
function _startAddSocketsToCkt(cktId){
_cktEditMode={cktId:cktId,adding:true};
document.getElementById('cMode').textContent='\u2795 Click sockets to ADD to '+cktId.substring(4,12)+'... | Click multiple | ESC=Done';
}
function _autoAddNearbySockets(cktId){
var ckt=EL_CIRCUITS.find(function(c){return c.id===cktId;});if(!ckt||ckt.sockets.length===0)return;svU();
var cx2=0,cy2=0,cnt=0;
ckt.sockets.forEach(function(sid){var sk=EL_SOCKETS.find(function(s){return s.id==sid;});if(sk){cx2+=sk.x;cy2+=sk.y;cnt++;}});
if(cnt===0)return;cx2/=cnt;cy2/=cnt;
var radius=150/zm;var added=0;
EL_SOCKETS.forEach(function(sk){
if(sk._circuit)return;
if(Math.sqrt((sk.x-cx2)**2+(sk.y-cy2)**2)<radius){
ckt.sockets.push(sk.id);sk._circuit=ckt.loopTag;sk._phase=ckt.phase;sk._dbTag=ckt.dbTag;
ckt.totalWatts=(ckt.totalWatts||0)+(sk.watts||0);added++;
}
});
draw();var el=document.getElementById('cktSockList');if(el)el.innerHTML=_buildCktSockList(ckt);
document.getElementById('cMode').textContent='\u{1F3AF} Added '+added+' nearby sockets to '+ckt.loopTag;
}

// ═══ EDIT CIRCUIT OF SELECTED SOCKET — E key shortcut ═══
function _editCircuitOfSelected(){
var sk=window._clickSock||window._selElecSocket||window._ctxElecSocket;
if(!sk&&multiSel.elSockets&&multiSel.elSockets.length>0)sk=multiSel.elSockets[0];
if(!sk){
  if(EL_CIRCUITS.length>0){showCircuitManager();return;}
  alert('Select a socket first, then press E to edit its circuit.\nOr press L to loop selected sockets to a DB.');return;
}
var ckt=null;
EL_CIRCUITS.forEach(function(c){if(c.sockets.indexOf(sk.id)>=0)ckt=c;});
if(!ckt){
  var dbCount=EL_DBS.length;
  if(dbCount===0){alert('No DB panels placed. Place a DB first.');return;}
  var nearDB=null;var nearDist=Infinity;
  EL_DBS.forEach(function(d){var dist=Math.sqrt((sk.x-d.x)**2+(sk.y-d.y)**2);if(dist<nearDist){nearDist=dist;nearDB=d;}});
  if(!nearDB)return;svU();
  var dbCkts=EL_CIRCUITS.filter(function(c){return c.dbId===nearDB.id;});
  var cktCount=dbCkts.length+1;
  var phaseLoad={R:0,Y:0,B:0};
  dbCkts.forEach(function(c){phaseLoad[c.phase||'R']+=c.totalWatts||0;});
  var ph='R';if(phaseLoad.Y<phaseLoad[ph])ph='Y';if(phaseLoad.B<phaseLoad[ph])ph='B';
  var isLight=!!LIGHT_DB[sk.skType];
  var newCkt={
    id:'CKT_'+Date.now()+'_'+cktCount+'_'+Math.random().toString(36).substr(2,4),
    dbId:nearDB.id,dbTag:nearDB.tag,sys:nearDB.sys,phase:ph,
    cktNo:cktCount,phaseNo:0,sockets:[sk.id],totalWatts:sk.watts||100,
    mcb:isLight?'SPN_6':'SPN_16',wire:isLight?'FR_1.5':'FR_2.5',
    conduit:'CD_20',wireStyle:_circuitWireStyle||'arc',loopTag:'',_homeRunWaypoints:[]
  };
  EL_CIRCUITS.push(newCkt);
  sk._phase=ph;sk._dbTag=nearDB.tag;
  _recalcLoopTags(nearDB.id);_reNumberSockets();draw();
  document.getElementById('cMode').textContent='\u26A1 Created '+newCkt.loopTag+' in '+nearDB.tag+' (Phase '+ph+') — Press E again to edit';
  editCircuitSockets(newCkt.id);return;
}
editCircuitSockets(ckt.id);
}

// ═══ AUTO-LOOP SYSTEM — Bulk auto-circuit for all unassigned sockets ═══
function autoLoopSockets(){
var unassigned=EL_SOCKETS.filter(function(s){return !s._circuit;});
if(unassigned.length===0){alert('All sockets already assigned to circuits.');return;}
if(EL_DBS.length===0){alert('No DB panels placed. Place DBs first, then auto-loop.');return;}
document.getElementById('autoLoopPop')?.remove();
var pop=document.createElement('div');pop.id='autoLoopPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:1000001;background:#fff;border:2px solid #1A237E;border-radius:12px;padding:0;box-shadow:0 12px 40px rgba(0,0,0,0.4);font-family:Outfit;width:540px;max-height:90vh;overflow-y:auto;';
var h='<div style="background:linear-gradient(135deg,#1A237E,#0D47A1);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.9rem">\u26A1 Auto-Loop: '+unassigned.length+' Unassigned Sockets</span>';
h+='<button onclick="this.closest(\'#autoLoopPop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-weight:700">\u2715</button></div>';
h+='<div style="padding:14px">';
h+='<div style="font-weight:700;font-size:0.78rem;color:#1A237E;margin-bottom:6px">\u{1F4E6} DB Allocation — MCB Capacity</div>';
h+='<table style="width:100%;border-collapse:collapse;font-size:0.68rem;margin-bottom:10px">';
h+='<tr style="background:#E8EAF6"><th style="padding:4px 6px;border:1px solid #ccc;text-align:left">DB</th><th style="border:1px solid #ccc;padding:4px">Type</th><th style="border:1px solid #ccc;padding:4px">Total MCBs</th><th style="border:1px solid #ccc;padding:4px">Used</th><th style="border:1px solid #ccc;padding:4px">Spare</th><th style="border:1px solid #ccc;padding:4px">Use?</th></tr>';
var totalSpare=0;
EL_DBS.forEach(function(db,idx){
var di=DB_DB[db.dbType]||{};var is3P=di.type==='TPN'||di.type==='ETPN';
var maxM=is3P?(di.ways||8)*3:(di.ways||8);
var used=EL_CIRCUITS.filter(function(c){return c.dbId==db.id;}).length;
var spare=Math.max(0,maxM-used);totalSpare+=spare;
h+='<tr><td style="padding:4px 6px;border:1px solid #ccc;font-weight:700">'+db.tag+'</td>';
h+='<td style="border:1px solid #ccc;padding:4px;text-align:center">'+(di.type||'SPN')+' '+di.ways+'W</td>';
h+='<td style="border:1px solid #ccc;padding:4px;text-align:center">'+maxM+'</td>';
h+='<td style="border:1px solid #ccc;padding:4px;text-align:center">'+used+'</td>';
h+='<td style="border:1px solid #ccc;padding:4px;text-align:center;color:'+(spare<=0?'#C62828':'#2E7D32')+';font-weight:700">'+spare+'</td>';
h+='<td style="border:1px solid #ccc;padding:4px;text-align:center"><input class="alDbChk" type="checkbox" '+(spare>0?'checked':'')+' '+(spare<=0?'disabled':'')+' data-dbid="'+db.id+'" data-spare="'+spare+'"></td></tr>';
});
h+='</table>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
h+='<div><label style="font-size:0.7rem;font-weight:600">Max Sockets/Circuit:</label>';
h+='<input id="alMaxSock" type="number" value="8" min="2" max="20" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600">MCB Rating (A):</label>';
h+='<select id="alMcb" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px">';
[6,10,16,20,25,32,40,63].forEach(function(a){h+='<option value="'+a+'"'+(a===16?' selected':'')+'>'+a+'A</option>';});
h+='</select></div></div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
h+='<div><label style="font-size:0.7rem;font-weight:600">Wire Style:</label>';
h+='<select id="alWire" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"><option value="arc">\u2312 Arc</option><option value="chamfer">\u2220 Chamfer</option></select></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600">Phase Balance:</label>';
h+='<select id="alBal" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #ccc;border-radius:4px"><option value="auto">Auto R/Y/B</option><option value="R">All R</option><option value="Y">All Y</option><option value="B">All B</option></select></div></div>';
var neededCkts=Math.ceil(unassigned.length/8);
h+='<div style="background:#E8EAF6;padding:8px 10px;border-radius:6px;margin-bottom:10px;font-size:0.68rem">';
h+='<div style="font-weight:700;color:#1A237E;margin-bottom:4px">\u{1F4CA} Calculation Preview</div>';
h+='<div>Unassigned sockets: <b>'+unassigned.length+'</b></div>';
h+='<div>Est. circuits needed: <b>'+neededCkts+'</b> (at 8 sockets/ckt)</div>';
h+='<div>Total spare MCBs: <b style="color:'+(totalSpare>=neededCkts?'#2E7D32':'#C62828')+'">'+totalSpare+'</b></div>';
if(totalSpare<neededCkts)h+='<div style="color:#C62828;font-weight:700">\u26A0 Not enough MCB slots! Add more DBs or increase way capacity.</div>';
h+='</div>';
h+='<button onclick="_execAutoLoop()" style="width:100%;padding:8px;background:linear-gradient(135deg,#1A237E,#0D47A1);color:#fff;border:none;border-radius:6px;cursor:pointer;font-weight:700;font-size:0.82rem">\u26A1 Execute Auto-Loop</button>';
h+='<div style="font-size:0.55rem;color:#888;margin-top:4px">Sockets grouped by proximity to nearest DB. Circuits auto-numbered R1/R2/Y1/B1. Manually editable after.</div>';
h+='</div>';
pop.innerHTML=h;document.body.appendChild(pop);
}
function _execAutoLoop(){
svU();
var maxPC=parseInt(document.getElementById('alMaxSock')?.value)||8;
var mcbA=document.getElementById('alMcb')?.value||'16';
var ws=document.getElementById('alWire')?.value||'arc';
var bal=document.getElementById('alBal')?.value||'auto';
var aDBs=[];
document.querySelectorAll('.alDbChk').forEach(function(chk){
if(!chk.checked)return;
var dbId=chk.getAttribute('data-dbid');var spare=parseInt(chk.getAttribute('data-spare'))||0;
var db=EL_DBS.find(function(d){return d.id==dbId;});if(db&&spare>0)aDBs.push({db:db,spare:spare});
});
if(aDBs.length===0){alert('No DBs selected.');return;}
var unas=EL_SOCKETS.filter(function(s){return !s._circuit;});
if(unas.length===0){alert('No unassigned sockets.');return;}
// Step 1: Assign sockets to nearest DB
var bk={};aDBs.forEach(function(a){bk[a.db.id]=[];});
unas.forEach(function(sk){
var best=null,bestD=Infinity;
aDBs.forEach(function(a){
if(bk[a.db.id].length>=a.spare*maxPC)return;
var d=Math.sqrt((sk.x-a.db.x)**2+(sk.y-a.db.y)**2);
if(d<bestD){bestD=d;best=a.db;}
});
if(best)bk[best.id].push(sk);
});
// Step 2: Cluster into circuits by proximity
var tC=0,tS=0;
aDBs.forEach(function(a){
var socks=bk[a.db.id];if(!socks||socks.length===0)return;
var phL={R:0,Y:0,B:0};
// Sort by angle from DB
socks.sort(function(sa,sb){return Math.atan2(sa.y-a.db.y,sa.x-a.db.x)-Math.atan2(sb.y-a.db.y,sb.x-a.db.x);});
var used=[];var groups=[];
while(used.length<socks.length&&groups.length<a.spare){
var seed=null,seedD=-1;
for(var i=0;i<socks.length;i++){if(used.indexOf(i)>=0)continue;
var d=Math.sqrt((socks[i].x-a.db.x)**2+(socks[i].y-a.db.y)**2);
if(!seed||d>seedD){seed=i;seedD=d;}}
if(seed===null)break;
var grp=[seed];used.push(seed);
while(grp.length<maxPC){
var li=grp[grp.length-1],nr=null,nrD=Infinity;
for(var j=0;j<socks.length;j++){if(used.indexOf(j)>=0)continue;
var d2=Math.sqrt((socks[j].x-socks[li].x)**2+(socks[j].y-socks[li].y)**2);
if(d2<nrD){nrD=d2;nr=j;}}
if(nr===null)break;grp.push(nr);used.push(nr);
}
groups.push(grp);
}
// Step 3: Create circuits
groups.forEach(function(grp){
var ph;if(bal==='auto'){ph='R';if(phL.Y<phL[ph])ph='Y';if(phL.B<phL[ph])ph='B';}else{ph=bal;}
var sids=grp.map(function(gi){return socks[gi].id;});
var tw=0;sids.forEach(function(sid){var sk=EL_SOCKETS.find(function(s){return s.id==sid;});if(sk)tw+=sk.watts||0;});
var dCk=EL_CIRCUITS.filter(function(c){return c.dbId===a.db.id;});
var pCk=dCk.filter(function(c){return c.phase===ph;});
var pNo=pCk.length+1,cNo=dCk.length+1;
var lt=a.db.tag+'/'+ph+pNo;
var nc={id:'CKT_'+Date.now()+'_'+(Math.random()*9999|0),dbId:a.db.id,dbTag:a.db.tag,
sys:socks[grp[0]]?.sys||'UTL',phase:ph,cktNo:cNo,phaseNo:pNo,
sockets:sids,totalWatts:tw,mcb:'SPN_'+mcbA,wire:'FR_2.5',conduit:'CD_20',
wireStyle:ws,loopTag:lt,_homeRunWaypoints:[]};
EL_CIRCUITS.push(nc);
sids.forEach(function(sid){var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk){sk._circuit=lt;sk._phase=ph;sk._dbTag=a.db.tag;}});
phL[ph]+=tw;tC++;tS+=sids.length;
});
});
document.getElementById('autoLoopPop')?.remove();draw();
document.getElementById('cMode').textContent='\u26A1 Auto-Loop Done: '+tC+' circuits for '+tS+' sockets across '+aDBs.length+' DBs';
}

// ═══ DB ANNOTATION — annotate DB with full schedule on canvas ═══
function annotateDBDetails(dbId){
var db=EL_DBS.find(function(d){return d.id==dbId;});if(!db)return;
var dbInfo=DB_DB[db.dbType]||{};var ld=recalcDBLoad(db);
var is3P=dbInfo.type==='TPN'||dbInfo.type==='ETPN';
var lines=[db.tag+' ('+(db.name||dbInfo.name||db.dbType)+')',
(db._designation||'LDB')+' | '+(is3P?'3P+N 415V':'1P+N 230V'),
'Incomer: '+(dbInfo.incomerRating||'63A')+' '+(dbInfo.incomer||'MCB'),
'Ways: '+(dbInfo.ways||8)+' | MCBs: '+ld.usedWays+'/'+ld.maxMCBs,
'Connected: '+ld.totalW+'W ('+ld.totalVA+'VA)',
'DF: '+(db._demandFactor||1.0)+' | Demand: '+ld.estDemandVA+'VA'];
if(is3P)lines.push('R:'+ld.phLoadW.R+'W | Y:'+ld.phLoadW.Y+'W | B:'+ld.phLoadW.B+'W');
// Add circuit details
lines.push('\u2500\u2500 Circuits \u2500\u2500');
ld.circuits.forEach(function(c,i){
var mcbA=(c.mcb||'SPN_16').replace('SPN_','').replace('TPN_','');
lines.push((c.loopTag||('C'+(i+1)))+': '+c.totalWatts+'W | '+c.sockets.length+'pts | '+mcbA+'A MCB');
});
if(ld.spareWays>0)lines.push('Spare: '+ld.spareWays+' ways');
// Place as annotation near DB
if(typeof ANNOTATIONS==='undefined')window.ANNOTATIONS=[];
ANNOTATIONS.push({id:Date.now(),type:'dbAnnot',x:db.x+40/zm,y:db.y-20/zm,
text:lines.join('\n'),targetId:db.id,targetType:'db',targetName:db.tag,
_fontSize:3.5,_bgColor:'#FFFDE7',_borderColor:'#1A237E',_textColor:'#1A237E'});
draw();document.getElementById('cMode').textContent='\u{1F4DD} DB annotation placed for '+db.tag+' ('+ld.circuits.length+' circuits)';
}

function showWSPowerSummary(){
var pop=document.createElement('div');
pop.style.cssText='position:fixed;top:5%;left:5%;width:90%;height:90%;background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);z-index:10001;overflow-y:auto;padding:0;';
var h='<div style="background:linear-gradient(135deg,#E65100,#FF6F00);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center;">';
h+='<span style="font-weight:700;font-size:0.95rem;">\u{1F5A5} Workstation Power Summary</span>';
h+='<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700;">✕</button></div>';
h+='<div style="padding:16px;">';

// Count workstations
var wsSockets=EL_SOCKETS.filter(function(s){return SOCKET_DB[s.skType]?.perWS;});
var wsCount=wsSockets.length;
var sysTotals={};
wsSockets.forEach(function(s){
var info=SOCKET_DB[s.skType];
if(info.multiSys){
Object.keys(info.multiSys).forEach(function(sub){
if(!sysTotals[sub])sysTotals[sub]={count:0,watts:0};
sysTotals[sub].count++;sysTotals[sub].watts+=info.multiSys[sub];
});
}else{
var sys=info.sys;
if(!sysTotals[sys])sysTotals[sys]={count:0,watts:0};
sysTotals[sys].count++;sysTotals[sys].watts+=s.watts;
}
});

var totalConnected=Object.values(sysTotals).reduce(function(s,v){return s+v.watts;},0);
// Diversity calculation
var facType=document.getElementById('tbProj')?.value?.includes('Data')?'DataCenter':'Office';
var divFacs=DIVERSITY_FACTOR[facType]||DIVERSITY_FACTOR.Office;
var totalDiversity=0;
Object.keys(sysTotals).forEach(function(sys){
var df=divFacs[sys==='UPS'?'ups':sys==='RAW'||sys==='UTL'?'socket':'hvac']||0.5;
sysTotals[sys].divWatts=Math.round(sysTotals[sys].watts*df);
totalDiversity+=sysTotals[sys].divWatts;
});

h+='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:16px">';
h+='<div style="background:#FFF3E0;padding:10px;border-radius:6px;text-align:center;border-left:3px solid #E65100"><div style="font-size:0.6rem;color:#666">Total WS Sockets</div><div style="font-weight:700;font-size:1.2rem;color:#E65100">'+wsCount+'</div></div>';
h+='<div style="background:#E8EAF6;padding:10px;border-radius:6px;text-align:center;border-left:3px solid #1A237E"><div style="font-size:0.6rem;color:#666">Connected Load</div><div style="font-weight:700;font-size:1.2rem;color:#1A237E">'+totalConnected+'W</div><div style="font-size:0.6rem;color:#888">'+(totalConnected/1000).toFixed(1)+' kW</div></div>';
h+='<div style="background:#E8F5E9;padding:10px;border-radius:6px;text-align:center;border-left:3px solid #2E7D32"><div style="font-size:0.6rem;color:#666">After Diversity</div><div style="font-weight:700;font-size:1.2rem;color:#2E7D32">'+totalDiversity+'W</div><div style="font-size:0.6rem;color:#888">'+(totalDiversity/1000).toFixed(1)+' kW</div></div>';
h+='<div style="background:#FCE4EC;padding:10px;border-radius:6px;text-align:center;border-left:3px solid #C62828"><div style="font-size:0.6rem;color:#666">Per WS Average</div><div style="font-weight:700;font-size:1.2rem;color:#C62828">'+(wsCount>0?Math.round(totalConnected/wsCount):0)+'W</div></div></div>';

// Per-system breakdown
h+='<h3 style="font-size:0.85rem;color:#1A237E;margin-bottom:8px">System-wise Breakdown</h3>';
h+='<table style="width:100%;border-collapse:collapse;font-size:0.7rem;margin-bottom:14px">';
h+='<thead><tr style="background:#1A237E;color:#fff"><th style="padding:5px">System</th><th>Color</th><th>Sockets</th><th>Connected (W)</th><th>Diversity</th><th>After Div (W)</th><th>Current (A)</th></tr></thead><tbody>';
Object.keys(sysTotals).forEach(function(sys){
var si=ELEC_SYS[sys];var st=sysTotals[sys];
var current=(st.divWatts/(si?.voltage||230)).toFixed(1);
h+='<tr style="background:'+si?.fill+'"><td style="padding:4px;border:1px solid #ddd;font-weight:700;color:'+si?.col+'">'+si?.name+'</td>';
h+='<td style="padding:4px;border:1px solid #ddd"><div style="width:16px;height:16px;background:'+si?.col+';border-radius:3px;display:inline-block"></div></td>';
h+='<td style="padding:4px;border:1px solid #ddd;text-align:center">'+st.count+'</td>';
h+='<td style="padding:4px;border:1px solid #ddd;text-align:right;font-weight:700">'+st.watts+'</td>';
h+='<td style="padding:4px;border:1px solid #ddd;text-align:center">'+(st.divWatts/st.watts*100).toFixed(0)+'%</td>';
h+='<td style="padding:4px;border:1px solid #ddd;text-align:right;font-weight:700;color:#2E7D32">'+st.divWatts+'</td>';
h+='<td style="padding:4px;border:1px solid #ddd;text-align:right">'+current+'A</td></tr>';
});
h+='</tbody></table>';

h+='<div style="font-size:0.6rem;color:#999;text-align:center;margin-top:10px">Ref: IS 732:2019 | NBC 2016 | Diversity per '+facType+' | MAARS TECH ENGINEERS</div></div>';
pop.innerHTML=h;
document.body.appendChild(pop);
}

// ─── FLOOR PANEL PLACEMENT & SLD ═══
function placeFloorPanel(){
cancelAllModes();
var pop=document.createElement('div');
pop.id='floorPanelPopup';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #455A64;border-radius:10px;padding:16px;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:380px;';
var h='<div style="font-weight:700;font-size:0.9rem;color:#455A64;border-bottom:2px solid #455A64;padding-bottom:6px;margin-bottom:10px;">⬚ Floor Panel / Floor Box</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
h+='<div><label style="font-size:0.7rem;font-weight:600">Panel Type</label>';
h+='<select id="fpType" style="width:100%;padding:4px;font-size:0.7rem;border:1px solid #333;border-radius:4px">';
h+='<option value="FP_4M">4-Module Floor Box</option>';
h+='<option value="FP_8M" selected>8-Module Floor Box</option>';
h+='<option value="FP_12M">12-Module Floor Box</option>';
h+='<option value="FP_16M">16-Module Floor Box</option>';
h+='<option value="FP_24M">24-Module Floor Box</option>';
h+='</select></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600">Workstations Served</label>';
h+='<input id="fpWScount" type="number" value="4" min="1" max="20" style="width:100%;padding:4px;font-size:0.75rem;border:1px solid #333;border-radius:4px"></div></div>';
h+='<div style="margin-bottom:10px"><label style="font-size:0.7rem;font-weight:600">Socket Configuration</label>';
h+='<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">';
h+='<label style="font-size:0.65rem"><input type="checkbox" id="fpUPS" checked> 🟢UPS ('+120+'W/WS)</label>';
h+='<label style="font-size:0.65rem"><input type="checkbox" id="fpRAW" checked> 🟠RAW ('+60+'W/WS)</label>';
h+='<label style="font-size:0.65rem"><input type="checkbox" id="fpUTL" checked> 🔵UTL ('+100+'W/WS)</label>';
h+='<label style="font-size:0.65rem"><input type="checkbox" id="fpDATA"> 📡Data</label></div></div>';
h+='<div style="display:flex;gap:8px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'floorPanelPopup\').remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
h+='<button onclick="confirmPlaceFloorPanel()" style="padding:5px 14px;background:#455A64;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">⬚ Place</button>';
h+='</div>';
pop.innerHTML=h;
document.body.appendChild(pop);
}

function confirmPlaceFloorPanel(){
var type=document.getElementById('fpType').value;
var wsN=parseInt(document.getElementById('fpWScount').value)||4;
var hasUPS=document.getElementById('fpUPS').checked;
var hasRAW=document.getElementById('fpRAW').checked;
var hasUTL=document.getElementById('fpUTL').checked;
document.getElementById('floorPanelPopup').remove();
tool={t:'elec_floorpanel',s:type,wsCount:wsN,hasUPS:hasUPS,hasRAW:hasRAW,hasUTL:hasUTL};
document.getElementById('cMode').textContent='⬚ Click to place Floor Panel ('+wsN+' WS) — ESC cancel';
}

// ═══════════════════════════════════════════════════════════════
// ═══ DB SINGLE LINE DIAGRAM (SLD) GENERATOR ═══════════════════
// ═══════════════════════════════════════════════════════════════
// Standard templates: TPN 4/6/8/12/16-Way, SPN 4/6/8/12-Way
// MCB: 5A (Lighting), 10A (UPS/Raw Power), 16/20/32A (Sockets)
// Includes: SPD, RCCB/RCBO, R-Y-B Phase, Interlocking Sockets
// Reference: IS 732, IS 3043, NBC 2016 Part 8

var SLD_TEMPLATES={
// ─── TPN TEMPLATES (3-Phase: R, Y, B) ───
TPN_4:{name:'TPN 4-Way DB',type:'TPN',ways:4,incomer:{type:'TPN MCCB',rating:'63A',poles:4},
 busbar:'R-Y-B-N-E',defaultCircuits:[
  {name:'LIGHT POINTS',phase:'R',mcb:'SPN 10A',poles:1,spd:true,load:'Lighting'},
  {name:'POWER POINTS',phase:'Y',mcb:'SPN 16A',poles:1,spd:true,load:'Power'},
  {name:'SPARE',phase:'B',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'R',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'}
]},
TPN_6:{name:'TPN 6-Way DB',type:'TPN',ways:6,incomer:{type:'TPN MCCB',rating:'63A',poles:4},
 busbar:'R-Y-B-N-E',defaultCircuits:[
  {name:'LIGHT POINTS',phase:'R',mcb:'SPN 10A',poles:1,spd:true,load:'Lighting'},
  {name:'LIGHT POINTS',phase:'Y',mcb:'SPN 10A',poles:1,spd:true,load:'Lighting'},
  {name:'POWER POINTS',phase:'B',mcb:'SPN 16A',poles:1,spd:true,load:'Power'},
  {name:'POWER POINTS',phase:'R',mcb:'SPN 16A',poles:1,spd:false,load:'Power'},
  {name:'SPARE',phase:'Y',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'B',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'}
]},
TPN_8:{name:'TPN 8-Way DB',type:'TPN',ways:8,incomer:{type:'TPN MCCB',rating:'63A',poles:4},
 busbar:'R-Y-B-N-E',defaultCircuits:[
  {name:'LIGHT POINTS',phase:'R',mcb:'SPN 10A',poles:1,spd:true,load:'Lighting'},
  {name:'LIGHT POINTS',phase:'Y',mcb:'SPN 10A',poles:1,spd:true,load:'Lighting'},
  {name:'LIGHT POINTS',phase:'B',mcb:'SPN 10A',poles:1,spd:true,load:'Lighting'},
  {name:'POWER POINTS',phase:'R',mcb:'SPN 16A',poles:1,spd:true,load:'Power'},
  {name:'POWER POINTS',phase:'Y',mcb:'SPN 16A',poles:1,spd:false,load:'Power'},
  {name:'POWER POINTS',phase:'B',mcb:'SPN 16A',poles:1,spd:false,load:'Power'},
  {name:'SPARE',phase:'R',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'Y',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'}
]},
TPN_12:{name:'TPN 12-Way DB',type:'TPN',ways:12,incomer:{type:'TPN MCCB',rating:'100A',poles:4},
 busbar:'R-Y-B-N-E',defaultCircuits:[
  {name:'LIGHT POINTS',phase:'R',mcb:'SPN 10A',poles:1,spd:true,load:'Lighting'},
  {name:'LIGHT POINTS',phase:'Y',mcb:'SPN 10A',poles:1,spd:true,load:'Lighting'},
  {name:'LIGHT POINTS',phase:'B',mcb:'SPN 10A',poles:1,spd:true,load:'Lighting'},
  {name:'TO WORKSTATION UPS POWER POINTS',phase:'R',mcb:'SPN 10A',poles:1,spd:true,load:'UPS'},
  {name:'TO WORKSTATION UPS POWER POINTS',phase:'Y',mcb:'SPN 10A',poles:1,spd:false,load:'UPS'},
  {name:'TO WORKSTATION UPS POWER POINTS',phase:'B',mcb:'SPN 10A',poles:1,spd:false,load:'UPS'},
  {name:'POWER POINTS',phase:'R',mcb:'SPN 16A',poles:1,spd:true,load:'Power'},
  {name:'POWER POINTS',phase:'Y',mcb:'SPN 16A',poles:1,spd:false,load:'Power'},
  {name:'POWER POINTS',phase:'B',mcb:'SPN 16A',poles:1,spd:false,load:'Power'},
  {name:'SPARE',phase:'R',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'Y',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'B',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'}
]},
TPN_16:{name:'TPN 16-Way DB',type:'TPN',ways:16,incomer:{type:'TPN MCCB',rating:'100A',poles:4},
 busbar:'R-Y-B-N-E',defaultCircuits:[
  {name:'LIGHT POINTS',phase:'R',mcb:'SPN 10A',poles:1,spd:true,load:'Lighting'},
  {name:'LIGHT POINTS',phase:'Y',mcb:'SPN 10A',poles:1,spd:true,load:'Lighting'},
  {name:'LIGHT POINTS',phase:'B',mcb:'SPN 10A',poles:1,spd:true,load:'Lighting'},
  {name:'TO WORKSTATION UPS POWER POINTS',phase:'R',mcb:'SPN 10A',poles:1,spd:true,load:'UPS'},
  {name:'TO WORKSTATION UPS POWER POINTS',phase:'Y',mcb:'SPN 10A',poles:1,spd:false,load:'UPS'},
  {name:'TO WORKSTATION UPS POWER POINTS',phase:'B',mcb:'SPN 10A',poles:1,spd:false,load:'UPS'},
  {name:'TO ELV POWER POINTS',phase:'R',mcb:'SPN 10A',poles:1,spd:true,load:'ELV'},
  {name:'TO ELV POWER POINTS',phase:'Y',mcb:'SPN 10A',poles:1,spd:false,load:'ELV'},
  {name:'TO ELV POWER POINTS',phase:'B',mcb:'SPN 10A',poles:1,spd:false,load:'ELV'},
  {name:'VAV POWER POINTS',phase:'R',mcb:'SPN 10A',poles:1,spd:true,load:'VAV'},
  {name:'VAV POWER POINTS',phase:'Y',mcb:'SPN 10A',poles:1,spd:false,load:'VAV'},
  {name:'POWER POINTS',phase:'B',mcb:'SPN 16A',poles:1,spd:true,load:'Power'},
  {name:'32A INTERLOCKING SOCKET',phase:'R',mcb:'SPN 32A',poles:1,spd:false,load:'Socket32A',is32A:true},
  {name:'SPARE',phase:'Y',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'B',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'R',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'}
]},
// ─── SPN TEMPLATES (Single Phase) ───
SPN_4:{name:'SPN 4-Way DB',type:'SPN',ways:4,incomer:{type:'DP MCB',rating:'32A',poles:2},
 busbar:'P-N-E',defaultCircuits:[
  {name:'LIGHT POINTS',phase:'P',mcb:'SPN 5A',poles:1,spd:true,load:'Lighting'},
  {name:'POWER POINTS',phase:'P',mcb:'SPN 16A',poles:1,spd:true,load:'Power'},
  {name:'SPARE',phase:'P',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'P',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'}
]},
SPN_6:{name:'SPN 6-Way DB',type:'SPN',ways:6,incomer:{type:'DP MCB',rating:'40A',poles:2},
 busbar:'P-N-E',defaultCircuits:[
  {name:'LIGHT POINTS',phase:'P',mcb:'SPN 5A',poles:1,spd:true,load:'Lighting'},
  {name:'LIGHT POINTS',phase:'P',mcb:'SPN 5A',poles:1,spd:false,load:'Lighting'},
  {name:'POWER POINTS',phase:'P',mcb:'SPN 16A',poles:1,spd:true,load:'Power'},
  {name:'POWER POINTS',phase:'P',mcb:'SPN 16A',poles:1,spd:false,load:'Power'},
  {name:'SPARE',phase:'P',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'P',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'}
]},
SPN_8:{name:'SPN 8-Way DB',type:'SPN',ways:8,incomer:{type:'DP MCB',rating:'40A',poles:2},
 busbar:'P-N-E',defaultCircuits:[
  {name:'LIGHT POINTS',phase:'P',mcb:'SPN 5A',poles:1,spd:true,load:'Lighting'},
  {name:'LIGHT POINTS',phase:'P',mcb:'SPN 5A',poles:1,spd:false,load:'Lighting'},
  {name:'POWER POINTS',phase:'P',mcb:'SPN 10A',poles:1,spd:true,load:'Power'},
  {name:'POWER POINTS',phase:'P',mcb:'SPN 10A',poles:1,spd:false,load:'Power'},
  {name:'UPS POWER POINTS',phase:'P',mcb:'SPN 10A',poles:1,spd:true,load:'UPS'},
  {name:'UPS POWER POINTS',phase:'P',mcb:'SPN 10A',poles:1,spd:false,load:'UPS'},
  {name:'SPARE',phase:'P',mcb:'SPN 10A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'P',mcb:'SPN 10A',poles:1,spd:false,load:'Spare'}
]},
SPN_12:{name:'SPN 12-Way DB',type:'SPN',ways:12,incomer:{type:'DP MCB',rating:'63A',poles:2},
 busbar:'P-N-E',defaultCircuits:[
  {name:'LIGHT POINTS',phase:'P',mcb:'SPN 5A',poles:1,spd:true,load:'Lighting'},
  {name:'LIGHT POINTS',phase:'P',mcb:'SPN 5A',poles:1,spd:false,load:'Lighting'},
  {name:'POWER POINTS',phase:'P',mcb:'SPN 10A',poles:1,spd:true,load:'Power'},
  {name:'POWER POINTS',phase:'P',mcb:'SPN 10A',poles:1,spd:false,load:'Power'},
  {name:'UPS POWER POINTS',phase:'P',mcb:'SPN 10A',poles:1,spd:true,load:'UPS'},
  {name:'UPS POWER POINTS',phase:'P',mcb:'SPN 10A',poles:1,spd:false,load:'UPS'},
  {name:'32A INTERLOCKING SOCKET',phase:'P',mcb:'SPN 32A',poles:1,spd:false,load:'Socket32A',is32A:true},
  {name:'32A INTERLOCKING SOCKET',phase:'P',mcb:'SPN 32A',poles:1,spd:false,load:'Socket32A',is32A:true},
  {name:'SPARE',phase:'P',mcb:'SPN 10A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'P',mcb:'SPN 10A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'P',mcb:'SPN 10A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'P',mcb:'SPN 10A',poles:1,spd:false,load:'Spare'}
]},
// ─── SPECIAL DB TEMPLATES ───
ELDB:{name:'Emergency Lighting DB',type:'TPN',ways:8,incomer:{type:'TPN MCCB',rating:'40A',poles:4},
 busbar:'R-Y-B-N-E',defaultCircuits:[
  {name:'Emergency Lighting',phase:'R',mcb:'SPN 10A',poles:1,spd:true,load:'EmLighting'},
  {name:'Emergency Lighting',phase:'Y',mcb:'SPN 10A',poles:1,spd:true,load:'EmLighting'},
  {name:'Emergency Lighting',phase:'B',mcb:'SPN 10A',poles:1,spd:true,load:'EmLighting'},
  {name:'EXIT SIGN LIGHTS',phase:'R',mcb:'SPN 5A',poles:1,spd:false,load:'ExitSign'},
  {name:'EXIT SIGN LIGHTS',phase:'Y',mcb:'SPN 5A',poles:1,spd:false,load:'ExitSign'},
  {name:'STAIRCASE LIGHTS',phase:'B',mcb:'SPN 10A',poles:1,spd:false,load:'StairLight'},
  {name:'SPARE',phase:'R',mcb:'SPN 10A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'Y',mcb:'SPN 10A',poles:1,spd:false,load:'Spare'}
]},
UPSDB:{name:'UPS DB',type:'TPN',ways:8,incomer:{type:'TPN MCCB',rating:'63A',poles:4},
 busbar:'R-Y-B-N-E',defaultCircuits:[
  {name:'TO WORKSTATION UPS',phase:'R',mcb:'SPN 10A',poles:1,spd:true,load:'UPS'},
  {name:'TO WORKSTATION UPS',phase:'Y',mcb:'SPN 10A',poles:1,spd:true,load:'UPS'},
  {name:'TO WORKSTATION UPS',phase:'B',mcb:'SPN 10A',poles:1,spd:true,load:'UPS'},
  {name:'SERVER RACK POWER',phase:'R',mcb:'SPN 16A',poles:1,spd:true,load:'Server'},
  {name:'SERVER RACK POWER',phase:'Y',mcb:'SPN 16A',poles:1,spd:false,load:'Server'},
  {name:'SPARE',phase:'B',mcb:'SPN 10A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'R',mcb:'SPN 10A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'Y',mcb:'SPN 10A',poles:1,spd:false,load:'Spare'}
]},
RPDB:{name:'Raw Power DB',type:'TPN',ways:8,incomer:{type:'TPN MCCB',rating:'63A',poles:4},
 busbar:'R-Y-B-N-E',defaultCircuits:[
  {name:'POWER POINTS',phase:'R',mcb:'SPN 16A',poles:1,spd:true,load:'Power'},
  {name:'POWER POINTS',phase:'Y',mcb:'SPN 16A',poles:1,spd:true,load:'Power'},
  {name:'POWER POINTS',phase:'B',mcb:'SPN 16A',poles:1,spd:true,load:'Power'},
  {name:'CLEANING SOCKETS',phase:'R',mcb:'SPN 10A',poles:1,spd:false,load:'Power'},
  {name:'VENDING MACHINES',phase:'Y',mcb:'SPN 16A',poles:1,spd:false,load:'Power'},
  {name:'WATER COOLER',phase:'B',mcb:'SPN 10A',poles:1,spd:false,load:'Power'},
  {name:'SPARE',phase:'R',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'Y',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'}
]},
HVACDB:{name:'HVAC Power DB',type:'TPN',ways:12,incomer:{type:'TPN MCCB',rating:'100A',poles:4},
 busbar:'R-Y-B-N-E',defaultCircuits:[
  {name:'IDU-1 (FCU/CASSETTE)',phase:'R',mcb:'SPN 16A',poles:1,spd:true,load:'HVAC'},
  {name:'IDU-2 (FCU/CASSETTE)',phase:'Y',mcb:'SPN 16A',poles:1,spd:true,load:'HVAC'},
  {name:'IDU-3 (FCU/CASSETTE)',phase:'B',mcb:'SPN 16A',poles:1,spd:true,load:'HVAC'},
  {name:'IDU-4 (FCU/CASSETTE)',phase:'R',mcb:'SPN 16A',poles:1,spd:false,load:'HVAC'},
  {name:'IDU-5 (FCU/CASSETTE)',phase:'Y',mcb:'SPN 16A',poles:1,spd:false,load:'HVAC'},
  {name:'IDU-6 (FCU/CASSETTE)',phase:'B',mcb:'SPN 16A',poles:1,spd:false,load:'HVAC'},
  {name:'VAV POWER POINTS',phase:'R',mcb:'SPN 10A',poles:1,spd:true,load:'HVAC'},
  {name:'VAV POWER POINTS',phase:'Y',mcb:'SPN 10A',poles:1,spd:false,load:'HVAC'},
  {name:'VAV POWER POINTS',phase:'B',mcb:'SPN 10A',poles:1,spd:false,load:'HVAC'},
  {name:'EXHAUST FAN',phase:'R',mcb:'SPN 10A',poles:1,spd:false,load:'HVAC'},
  {name:'SPARE',phase:'Y',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'B',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'}
]},
KDB:{name:'Kitchen Power DB',type:'TPN',ways:8,incomer:{type:'TPN MCCB',rating:'63A',poles:4},
 busbar:'R-Y-B-N-E',defaultCircuits:[
  {name:'MICROWAVE + OTG',phase:'R',mcb:'SPN 16A',poles:1,spd:true,load:'Power'},
  {name:'REFRIGERATOR',phase:'Y',mcb:'SPN 16A',poles:1,spd:true,load:'Power'},
  {name:'DISHWASHER',phase:'B',mcb:'SPN 16A',poles:1,spd:true,load:'Power'},
  {name:'INDUCTION HOB',phase:'R',mcb:'SPN 25A',poles:1,spd:true,load:'Power'},
  {name:'WATER PURIFIER + HOT WATER',phase:'Y',mcb:'SPN 16A',poles:1,spd:false,load:'Power'},
  {name:'COFFEE/VENDING',phase:'B',mcb:'SPN 16A',poles:1,spd:false,load:'Power'},
  {name:'EXHAUST + LIGHT POINTS',phase:'R',mcb:'SPN 10A',poles:1,spd:false,load:'Lighting'},
  {name:'SPARE',phase:'Y',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'}
]},
LVDB:{name:'LV Power DB',type:'SPN',ways:6,incomer:{type:'DP MCB',rating:'40A',poles:2},
 busbar:'N-E',defaultCircuits:[
  {name:'CCTV/NVR POWER',phase:'P',mcb:'SPN 10A',poles:1,spd:true,load:'LV'},
  {name:'ACCESS CONTROL / BMS',phase:'P',mcb:'SPN 10A',poles:1,spd:true,load:'LV'},
  {name:'PA SYSTEM',phase:'P',mcb:'SPN 10A',poles:1,spd:false,load:'LV'},
  {name:'FIRE ALARM PANEL',phase:'P',mcb:'SPN 10A',poles:1,spd:false,load:'LV'},
  {name:'DISPLAY/AV SYSTEM',phase:'P',mcb:'SPN 10A',poles:1,spd:false,load:'LV'},
  {name:'SPARE',phase:'P',mcb:'SPN 10A',poles:1,spd:false,load:'Spare'}
]},
SRVDB:{name:'Server Room DB',type:'TPN',ways:8,incomer:{type:'TPN MCCB',rating:'63A',poles:4},
 busbar:'R-Y-B-N-E',defaultCircuits:[
  {name:'32A 1 PHASE INTERLOCKING SOCKET',phase:'R',mcb:'SPN 32A',poles:1,spd:true,load:'Server',interlocking:true},
  {name:'32A 1 PHASE INTERLOCKING SOCKET',phase:'Y',mcb:'SPN 32A',poles:1,spd:true,load:'Server',interlocking:true},
  {name:'32A 1 PHASE INTERLOCKING SOCKET',phase:'B',mcb:'SPN 32A',poles:1,spd:true,load:'Server',interlocking:true},
  {name:'32A 1 PHASE INTERLOCKING SOCKET',phase:'R',mcb:'SPN 32A',poles:1,spd:false,load:'Server',interlocking:true},
  {name:'TO ELV POWER POINTS',phase:'Y',mcb:'SPN 10A',poles:1,spd:true,load:'LV'},
  {name:'LIGHT POINTS',phase:'B',mcb:'SPN 10A',poles:1,spd:false,load:'Lighting'},
  {name:'SPARE',phase:'R',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'},
  {name:'SPARE',phase:'Y',mcb:'SPN 16A',poles:1,spd:false,load:'Spare'}
]}
};

function showDBSLD(){
var pop=document.createElement('div');
pop.id='dbSLDpop';
pop.style.cssText='position:fixed;top:1%;left:1%;width:98%;height:98%;background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);z-index:10001;overflow-y:auto;padding:0;font-family:Outfit,sans-serif;';
// Build template selector
var tmplOpts=Object.keys(SLD_TEMPLATES).map(function(k){
var t=SLD_TEMPLATES[k];return '<option value="'+k+'">'+t.name+' ('+t.ways+'-Way '+t.type+')</option>';
}).join('');
var h='<div style="background:linear-gradient(135deg,#1A237E,#283593);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center;">';
h+='<span style="font-weight:700;font-size:0.95rem;">📐 DB Single Line Diagram (SLD) Generator</span>';
h+='<div style="display:flex;gap:4px;align-items:center;">';
h+='<select id="sldTemplate" style="padding:4px 8px;border-radius:4px;font-size:0.7rem;border:1px solid #5C6BC0" onchange="generateSLDfromTemplate()">'+tmplOpts+'</select>';
h+='<input id="sldDBName" placeholder="DB Name (e.g. ELDB-1)" style="padding:4px 8px;border-radius:4px;font-size:0.7rem;width:120px;border:1px solid #5C6BC0" value="DB-01">';
h+='<button onclick="generateSLDfromTemplate()" style="background:#FFD600;color:#1A237E;border:none;border-radius:4px;padding:4px 12px;cursor:pointer;font-weight:700;font-size:0.7rem">🔄 Generate</button>';
h+='<button onclick="exportSLDasPDF()" style="background:#4CAF50;color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-size:0.7rem">📄 PDF</button>';
h+='<button onclick="this.parentElement.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700;">✕</button>';
h+='</div></div>';
h+='<div id="sldContent" style="padding:16px;"></div>';
pop.innerHTML=h;
document.body.appendChild(pop);
generateSLDfromTemplate();
}

function generateSLDfromTemplate(){
var tmplKey=document.getElementById('sldTemplate').value;
var dbName=document.getElementById('sldDBName').value||'DB-01';
var tmpl=SLD_TEMPLATES[tmplKey];
if(!tmpl)return;
var isTPN=tmpl.type==='TPN'||tmpl.type==='ETPN';
var circuits=tmpl.defaultCircuits;
var phColors={R:'#E53935',Y:'#FDD835',B:'#1E88E5',P:'#333',N:'#2196F3',E:'#4CAF50'};
var phBg={R:'#FFEBEE',Y:'#FFFDE7',B:'#E3F2FD',P:'#F5F5F5'};
// Count phases
var phCount={R:0,Y:0,B:0,P:0};
circuits.forEach(function(c){phCount[c.phase]++;});

var h='<div style="text-align:center;margin-bottom:12px">';
h+='<div style="font-size:1.1rem;font-weight:800;color:#1A237E;margin-bottom:2px">'+dbName+' — '+tmpl.name+'</div>';
h+='<div style="font-size:0.7rem;color:#666">'+tmpl.incomer.type+' '+tmpl.incomer.rating+' | Busbar: '+tmpl.busbar+' | '+tmpl.ways+' Ways</div>';
h+='</div>';

// ═══ SVG-BASED SLD DRAWING ═══
var W=Math.max(750, circuits.length*85+200);
var H=isTPN?520:420;
var cktW=70; // width per circuit column
var startX=100;
var busY=isTPN?180:140;
var mcbY=busY+60;
var spdY=mcbY+50;
var loadY=spdY+60;
var socketY=loadY+60;

h+='<div style="overflow-x:auto;border:2px solid #1A237E;border-radius:8px;background:#FAFAFA;padding:10px;">';
h+='<svg width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg" style="font-family:Outfit,sans-serif;min-width:'+W+'px">';

// ── INCOMER (Top) ──
var incX=W/2;
h+='<rect x="'+(incX-50)+'" y="10" width="100" height="30" rx="4" fill="#1A237E" stroke="#0D47A1" stroke-width="2"/>';
h+='<text x="'+incX+'" y="29" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">'+tmpl.incomer.type+'</text>';
h+='<text x="'+incX+'" y="52" text-anchor="middle" fill="#1A237E" font-size="9" font-weight="700">'+tmpl.incomer.rating+'</text>';
// Line from incomer down to busbar
h+='<line x1="'+incX+'" y1="40" x2="'+incX+'" y2="'+(busY-5)+'" stroke="#333" stroke-width="2"/>';

// ── MCB Symbol for incomer ──
var incMCBY=70;
h+='<rect x="'+(incX-8)+'" y="'+incMCBY+'" width="16" height="20" rx="2" fill="#fff" stroke="#333" stroke-width="1.5"/>';
h+='<text x="'+incX+'" y="'+(incMCBY+13)+'" text-anchor="middle" font-size="7" font-weight="700">MCB</text>';
h+='<text x="'+incX+'" y="'+(incMCBY+30)+'" text-anchor="middle" font-size="7" fill="#666">4P</text>';

// ── RCCB (if TPN) ──
if(isTPN){
var rccbY=110;
h+='<rect x="'+(incX-15)+'" y="'+rccbY+'" width="30" height="20" rx="3" fill="#E8EAF6" stroke="#3F51B5" stroke-width="1.5"/>';
h+='<text x="'+incX+'" y="'+(rccbY+13)+'" text-anchor="middle" font-size="7" font-weight="700" fill="#283593">RCCB</text>';
h+='<text x="'+incX+'" y="'+(rccbY+28)+'" text-anchor="middle" font-size="6" fill="#5C6BC0">100mA</text>';
}

// ── BUSBAR ──
if(isTPN){
var busbarW=circuits.length*cktW+100;
var busStartX=incX-busbarW/2;
// R busbar
h+='<line x1="'+busStartX+'" y1="'+(busY-8)+'" x2="'+(busStartX+busbarW)+'" y2="'+(busY-8)+'" stroke="'+phColors.R+'" stroke-width="3"/>';
h+='<text x="'+(busStartX-18)+'" y="'+(busY-5)+'" font-size="9" font-weight="800" fill="'+phColors.R+'">R</text>';
// Y busbar
h+='<line x1="'+busStartX+'" y1="'+busY+'" x2="'+(busStartX+busbarW)+'" y2="'+busY+'" stroke="'+phColors.Y+'" stroke-width="3"/>';
h+='<text x="'+(busStartX-18)+'" y="'+(busY+3)+'" font-size="9" font-weight="800" fill="#F9A825">Y</text>';
// B busbar
h+='<line x1="'+busStartX+'" y1="'+(busY+8)+'" x2="'+(busStartX+busbarW)+'" y2="'+(busY+8)+'" stroke="'+phColors.B+'" stroke-width="3"/>';
h+='<text x="'+(busStartX-18)+'" y="'+(busY+11)+'" font-size="9" font-weight="800" fill="'+phColors.B+'">B</text>';
}else{
// SPN single busbar
var busbarW=circuits.length*cktW+80;
var busStartX=incX-busbarW/2;
h+='<line x1="'+busStartX+'" y1="'+busY+'" x2="'+(busStartX+busbarW)+'" y2="'+busY+'" stroke="#333" stroke-width="3"/>';
h+='<text x="'+(busStartX-18)+'" y="'+(busY+4)+'" font-size="9" font-weight="800" fill="#333">P</text>';
}

// ── OUTGOING CIRCUITS ──
var cktStartX=busStartX+40;
circuits.forEach(function(ckt,idx){
var cx=cktStartX+idx*cktW;
var phBusY=busY;
if(isTPN){
if(ckt.phase==='R')phBusY=busY-8;
else if(ckt.phase==='Y')phBusY=busY;
else if(ckt.phase==='B')phBusY=busY+8;
}
var pCol=phColors[ckt.phase]||'#333';
var pBg=phBg[ckt.phase]||'#f5f5f5';

// Vertical line from busbar down
h+='<line x1="'+cx+'" y1="'+phBusY+'" x2="'+cx+'" y2="'+mcbY+'" stroke="'+pCol+'" stroke-width="1.5"/>';

// Phase indicator circle on busbar
h+='<circle cx="'+cx+'" cy="'+phBusY+'" r="4" fill="'+pCol+'" stroke="#fff" stroke-width="1"/>';
h+='<text x="'+cx+'" y="'+(phBusY-8)+'" text-anchor="middle" font-size="7" font-weight="800" fill="'+pCol+'">'+ckt.phase+'</text>';

// MCB box
h+='<rect x="'+(cx-12)+'" y="'+mcbY+'" width="24" height="22" rx="2" fill="'+pBg+'" stroke="'+pCol+'" stroke-width="1.2"/>';
h+='<text x="'+cx+'" y="'+(mcbY+10)+'" text-anchor="middle" font-size="6" font-weight="700">MCB</text>';
var mcbRating=ckt.mcb.replace('SPN ','');
h+='<text x="'+cx+'" y="'+(mcbY+19)+'" text-anchor="middle" font-size="7" font-weight="800" fill="'+pCol+'">'+mcbRating+'</text>';

// Line from MCB down
h+='<line x1="'+cx+'" y1="'+(mcbY+22)+'" x2="'+cx+'" y2="'+spdY+'" stroke="'+pCol+'" stroke-width="1"/>';

// SPD (if applicable)
if(ckt.spd){
h+='<rect x="'+(cx-10)+'" y="'+spdY+'" width="20" height="14" rx="2" fill="#E8F5E9" stroke="#4CAF50" stroke-width="1"/>';
h+='<text x="'+cx+'" y="'+(spdY+10)+'" text-anchor="middle" font-size="5.5" font-weight="700" fill="#2E7D32">SPD</text>';
h+='<line x1="'+cx+'" y1="'+(spdY+14)+'" x2="'+cx+'" y2="'+loadY+'" stroke="'+pCol+'" stroke-width="1"/>';
}else{
h+='<line x1="'+cx+'" y1="'+spdY+'" x2="'+cx+'" y2="'+loadY+'" stroke="'+pCol+'" stroke-width="1" stroke-dasharray="3,2"/>';
}

// Load description box
if(ckt.is32A){
// 32A Interlocking Socket symbol
h+='<rect x="'+(cx-25)+'" y="'+loadY+'" width="50" height="44" rx="3" fill="#FFF8E1" stroke="#F57F17" stroke-width="1.5"/>';
h+='<text x="'+cx+'" y="'+(loadY+11)+'" text-anchor="middle" font-size="5.5" font-weight="700" fill="#E65100">32 A 1 PHASE</text>';
h+='<text x="'+cx+'" y="'+(loadY+20)+'" text-anchor="middle" font-size="5" fill="#E65100">INTERLOCKING</text>';
h+='<text x="'+cx+'" y="'+(loadY+29)+'" text-anchor="middle" font-size="5.5" font-weight="700" fill="#E65100">SOCKET</text>';
// Socket symbol
h+='<circle cx="'+cx+'" cy="'+(loadY+38)+'" r="4" fill="none" stroke="#E65100" stroke-width="1.5"/>';
h+='<line x1="'+(cx-2)+'" y1="'+(loadY+36)+'" x2="'+(cx+2)+'" y2="'+(loadY+40)+'" stroke="#E65100" stroke-width="1"/>';
}else{
var loadBg=ckt.load==='Spare'?'#F5F5F5':ckt.load==='Lighting'?'#FFF9C4':ckt.load==='UPS'?'#E8EAF6':ckt.load==='ELV'?'#E0F2F1':ckt.load==='VAV'?'#FCE4EC':'#E3F2FD';
var loadBd=ckt.load==='Spare'?'#BDBDBD':ckt.load==='Lighting'?'#F9A825':ckt.load==='UPS'?'#3F51B5':ckt.load==='ELV'?'#00897B':ckt.load==='VAV'?'#C62828':'#1565C0';
h+='<rect x="'+(cx-28)+'" y="'+loadY+'" width="56" height="28" rx="3" fill="'+loadBg+'" stroke="'+loadBd+'" stroke-width="1.2"/>';
// Wrap long text
var words=ckt.name.split(' ');
if(words.length<=2){
h+='<text x="'+cx+'" y="'+(loadY+13)+'" text-anchor="middle" font-size="5.5" font-weight="700" fill="#333">'+ckt.name+'</text>';
}else{
var line1=words.slice(0,Math.ceil(words.length/2)).join(' ');
var line2=words.slice(Math.ceil(words.length/2)).join(' ');
h+='<text x="'+cx+'" y="'+(loadY+10)+'" text-anchor="middle" font-size="5" font-weight="600" fill="#333">'+line1+'</text>';
h+='<text x="'+cx+'" y="'+(loadY+19)+'" text-anchor="middle" font-size="5" font-weight="600" fill="#333">'+line2+'</text>';
}
}
// Circuit number
h+='<text x="'+cx+'" y="'+(mcbY-5)+'" text-anchor="middle" font-size="6" fill="#999">C'+(idx+1)+'</text>';
});

// ── DB Name label ──
h+='<rect x="10" y="10" width="70" height="24" rx="4" fill="#1A237E"/>';
h+='<text x="45" y="26" text-anchor="middle" fill="#FFD600" font-size="10" font-weight="800">'+dbName+'</text>';

// ── Legend ──
var legY=H-40;
h+='<rect x="10" y="'+legY+'" width="'+(W-20)+'" height="30" rx="4" fill="#F5F5F5" stroke="#ddd" stroke-width="1"/>';
if(isTPN){
h+='<circle cx="30" cy="'+(legY+15)+'" r="5" fill="'+phColors.R+'"/><text x="42" y="'+(legY+18)+'" font-size="7" fill="#333">R Phase</text>';
h+='<circle cx="100" cy="'+(legY+15)+'" r="5" fill="'+phColors.Y+'"/><text x="112" y="'+(legY+18)+'" font-size="7" fill="#333">Y Phase</text>';
h+='<circle cx="170" cy="'+(legY+15)+'" r="5" fill="'+phColors.B+'"/><text x="182" y="'+(legY+18)+'" font-size="7" fill="#333">B Phase</text>';
}
h+='<rect x="240" y="'+(legY+8)+'" width="14" height="10" rx="1" fill="#E8F5E9" stroke="#4CAF50" stroke-width="1"/><text x="258" y="'+(legY+18)+'" font-size="7" fill="#333">SPD</text>';
h+='<rect x="300" y="'+(legY+8)+'" width="14" height="10" rx="1" fill="#FFF8E1" stroke="#F57F17" stroke-width="1"/><text x="318" y="'+(legY+18)+'" font-size="7" fill="#333">32A Socket</text>';
h+='<text x="'+(W-100)+'" y="'+(legY+18)+'" font-size="7" fill="#999" font-weight="700">MAARS TECH ENGINEERS</text>';

// ── Phase Balance Summary ──
if(isTPN){
h+='<rect x="'+(W-140)+'" y="10" width="130" height="50" rx="4" fill="#F5F5F5" stroke="#ddd" stroke-width="1"/>';
h+='<text x="'+(W-75)+'" y="24" text-anchor="middle" font-size="7" font-weight="700" fill="#1A237E">Phase Balance</text>';
h+='<text x="'+(W-110)+'" y="38" font-size="8" font-weight="800" fill="'+phColors.R+'">R:'+phCount.R+'</text>';
h+='<text x="'+(W-75)+'" y="38" font-size="8" font-weight="800" fill="#F9A825">Y:'+phCount.Y+'</text>';
h+='<text x="'+(W-40)+'" y="38" font-size="8" font-weight="800" fill="'+phColors.B+'">B:'+phCount.B+'</text>';
var balanced=Math.abs(phCount.R-phCount.Y)<=1&&Math.abs(phCount.Y-phCount.B)<=1;
h+='<text x="'+(W-75)+'" y="52" text-anchor="middle" font-size="6" fill="'+(balanced?'#4CAF50':'#F44336')+'">'+(balanced?'✓ Balanced':'⚠ Unbalanced')+'</text>';
}

h+='</svg></div>';

// ── Editable Circuit Table ──
h+='<div style="margin-top:14px;"><div style="font-weight:700;font-size:0.85rem;color:#1A237E;margin-bottom:6px">📋 Circuit Schedule — Edit & Regenerate</div>';
h+='<table id="sldCktTable" style="width:100%;border-collapse:collapse;font-size:0.7rem">';
h+='<thead><tr style="background:#1A237E;color:#fff"><th style="padding:5px;border:1px solid #283593">#</th><th style="padding:5px;border:1px solid #283593">Circuit Name</th>';
if(isTPN)h+='<th style="padding:5px;border:1px solid #283593">Phase</th>';
h+='<th style="padding:5px;border:1px solid #283593">MCB</th><th style="padding:5px;border:1px solid #283593">SPD</th><th style="padding:5px;border:1px solid #283593">Load Type</th></tr></thead><tbody>';
circuits.forEach(function(ckt,idx){
var pBg=isTPN?(phBg[ckt.phase]||'#fff'):'#fff';
h+='<tr style="background:'+pBg+'">';
h+='<td style="padding:4px;border:1px solid #ddd;text-align:center;font-weight:700">C'+(idx+1)+'</td>';
h+='<td style="padding:4px;border:1px solid #ddd"><input type="text" value="'+ckt.name+'" data-idx="'+idx+'" data-field="name" style="width:100%;border:1px solid #ccc;padding:2px 4px;font-size:0.7rem;border-radius:3px" onchange="updateSLDcircuit(this)"></td>';
if(isTPN){
h+='<td style="padding:4px;border:1px solid #ddd;text-align:center"><select data-idx="'+idx+'" data-field="phase" style="padding:2px;font-size:0.7rem;border:1px solid #ccc;border-radius:3px" onchange="updateSLDcircuit(this)">';
h+='<option value="R"'+(ckt.phase==='R'?' selected':'')+' style="color:#E53935;font-weight:700">R</option>';
h+='<option value="Y"'+(ckt.phase==='Y'?' selected':'')+' style="color:#F9A825;font-weight:700">Y</option>';
h+='<option value="B"'+(ckt.phase==='B'?' selected':'')+' style="color:#1E88E5;font-weight:700">B</option>';
h+='</select></td>';
}
h+='<td style="padding:4px;border:1px solid #ddd;text-align:center"><select data-idx="'+idx+'" data-field="mcb" style="padding:2px;font-size:0.7rem;border:1px solid #ccc;border-radius:3px" onchange="updateSLDcircuit(this)">';
['SPN 5A','SPN 6A','SPN 10A','SPN 16A','SPN 20A','SPN 25A','SPN 32A'].forEach(function(m){
h+='<option value="'+m+'"'+(ckt.mcb===m?' selected':'')+'>'+m+'</option>';
});
h+='</select></td>';
h+='<td style="padding:4px;border:1px solid #ddd;text-align:center"><input type="checkbox" data-idx="'+idx+'" data-field="spd"'+(ckt.spd?' checked':'')+' onchange="updateSLDcircuit(this)"></td>';
h+='<td style="padding:4px;border:1px solid #ddd;text-align:center"><select data-idx="'+idx+'" data-field="load" style="padding:2px;font-size:0.65rem;border:1px solid #ccc;border-radius:3px" onchange="updateSLDcircuit(this)">';
['Lighting','Power','UPS','ELV','VAV','Socket32A','EmLighting','ExitSign','StairLight','Server','Spare'].forEach(function(l){
h+='<option value="'+l+'"'+(ckt.load===l?' selected':'')+'>'+l+'</option>';
});
h+='</select></td></tr>';
});
h+='</tbody></table></div>';

// ── MCB Standard Reference ──
h+='<div style="margin-top:10px;padding:8px;background:#F5F5F5;border-radius:6px;font-size:0.65rem;color:#666">';
h+='<strong>Standard MCB Ratings:</strong> Lighting: 5A min (IS 732) | UPS/Raw Power: 10A | General Power: 16A | High Power: 20/25A | Socket 32A Interlocking | ';
h+='<strong>SPD:</strong> Type 2 as per IS/IEC 62305 | <strong>RCCB:</strong> 30mA (Socket circuits), 100mA (Incomer) | ';
h+='<strong>Ref:</strong> IS 732, IS 3043, NBC 2016 Part 8, IE Rules 2003</div>';

document.getElementById('sldContent').innerHTML=h;
// Store current template reference for edits
window._sldTmplKey=tmplKey;
window._sldDBName=dbName;
}

function updateSLDcircuit(el){
var idx=parseInt(el.getAttribute('data-idx'));
var field=el.getAttribute('data-field');
var tmplKey=window._sldTmplKey;
var tmpl=SLD_TEMPLATES[tmplKey];
if(!tmpl||!tmpl.defaultCircuits[idx])return;
if(field==='name')tmpl.defaultCircuits[idx].name=el.value;
else if(field==='phase')tmpl.defaultCircuits[idx].phase=el.value;
else if(field==='mcb')tmpl.defaultCircuits[idx].mcb=el.value;
else if(field==='spd')tmpl.defaultCircuits[idx].spd=el.checked;
else if(field==='load'){
tmpl.defaultCircuits[idx].load=el.value;
tmpl.defaultCircuits[idx].is32A=(el.value==='Socket32A');
}
generateSLDfromTemplate();
}

function exportSLDasPDF(){
var content=document.getElementById('sldContent');
if(!content)return;
var w=window.open('','_blank','width=1100,height=800');
w.document.write('<html><head><title>DB SLD — '+window._sldDBName+' — MAARS TECH ENGINEERS</title>');
w.document.write('<style>body{font-family:Arial,sans-serif;padding:10px;font-size:11px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccc;padding:4px;font-size:10px}th{background:#1A237E;color:#fff}input,select{border:none;background:transparent;font-size:10px}@media print{button{display:none}input,select{appearance:none;-webkit-appearance:none}}</style>');
w.document.write('</head><body>');
w.document.write(content.innerHTML);
w.document.write('<div style="text-align:center;margin-top:10px;font-size:9px;color:#999">Generated by MAARS TECH ENGINEERS — MEP Design Studio V9.22 — '+new Date().toLocaleDateString('en-IN')+'</div>');
w.document.write('</body></html>');
w.document.close();
setTimeout(function(){w.print();},500);
}

// ─── FLOOR PANEL SLD GENERATION ═══
function showFloorPanelSLD(){
var pop=document.createElement('div');
pop.style.cssText='position:fixed;top:2%;left:2%;width:96%;height:96%;background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);z-index:10001;overflow-y:auto;padding:0;';
var h='<div style="background:linear-gradient(135deg,#455A64,#37474F);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center;">';
h+='<span style="font-weight:700;font-size:0.95rem;">⬚ Floor Panel SLD — Single Line Diagram</span>';
h+='<div><button onclick="exportFloorPanelSLD()" style="background:#4CAF50;color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-size:0.7rem;margin-right:4px">📄 PDF</button>';
h+='<button onclick="this.parentElement.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:4px 10px;cursor:pointer;font-weight:700;">✕</button></div></div>';
h+='<div style="padding:16px;">';

if(EL_PANELS.length===0){
h+='<p style="color:#999;text-align:center">No floor panels placed. Use ⬚FP button in toolbar.</p>';
}
EL_PANELS.forEach(function(fp,fi){
var totalW=0;var sysBreak={};
// Calculate socket loads in this panel
var nearSockets=EL_SOCKETS.filter(function(s){
var d=Math.sqrt((s.x-fp.x)**2+(s.y-fp.y)**2);
return d<100;// within 100px
});
nearSockets.forEach(function(s){
var w=s.watts||100;totalW+=w;
var sys=s.sys||'UPS';
if(!sysBreak[sys])sysBreak[sys]={count:0,watts:0};
sysBreak[sys].count++;sysBreak[sys].watts+=w;
});

h+='<div style="border:2px solid #455A64;border-radius:8px;margin-bottom:14px;overflow:hidden">';
h+='<div style="background:#455A64;color:#fff;padding:8px 12px;font-weight:700">⬚ '+fp.tag+' — '+(fp.wsCount||4)+' Workstations | Total: '+totalW+'W</div>';
// SLD Drawing (Canvas-like SVG)
h+='<div style="padding:10px;background:#FAFAFA">';
h+='<svg width="100%" height="180" viewBox="0 0 800 180" style="font-family:JetBrains Mono">';
// Main bus
h+='<line x1="50" y1="90" x2="750" y2="90" stroke="#333" stroke-width="2"/>';
h+='<text x="400" y="80" text-anchor="middle" font-size="10" fill="#455A64" font-weight="bold">FLOOR PANEL — '+fp.tag+'</text>';
// Per-system branches
var xPos=100;var xStep=Math.min(200,600/Math.max(Object.keys(sysBreak).length,1));
Object.keys(sysBreak).forEach(function(sys){
var si=ELEC_SYS[sys];var sb=sysBreak[sys];
h+='<line x1="'+xPos+'" y1="90" x2="'+xPos+'" y2="160" stroke="'+si?.col+'" stroke-width="2"/>';
h+='<rect x="'+(xPos-25)+'" y="100" width="50" height="16" rx="3" fill="'+si?.col+'" opacity="0.2" stroke="'+si?.col+'"/>';
h+='<text x="'+xPos+'" y="112" text-anchor="middle" font-size="8" fill="'+si?.col+'" font-weight="bold">'+si?.abbr+'</text>';
h+='<text x="'+xPos+'" y="135" text-anchor="middle" font-size="8" fill="#333">'+sb.count+'×⊠</text>';
h+='<text x="'+xPos+'" y="148" text-anchor="middle" font-size="9" fill="'+si?.col+'" font-weight="bold">'+sb.watts+'W</text>';
// MCB symbol
h+='<circle cx="'+xPos+'" cy="96" r="4" fill="#fff" stroke="'+si?.col+'" stroke-width="1.5"/>';
h+='<text x="'+xPos+'" y="170" text-anchor="middle" font-size="7" fill="#666">MCB '+Math.ceil(sb.watts/230)+'A</text>';
xPos+=xStep;
});
// Incoming
h+='<line x1="20" y1="90" x2="50" y2="90" stroke="#333" stroke-width="3"/>';
h+='<text x="35" y="82" text-anchor="middle" font-size="8" fill="#333" font-weight="bold">FROM DB</text>';
h+='</svg></div>';
h+='</div>';
});
h+='<div style="font-size:0.6rem;color:#999;text-align:center;margin-top:10px">IS 732:2019 | NBC 2016 | MAARS TECH ENGINEERS</div></div>';
pop.innerHTML=h;
document.body.appendChild(pop);
}

function exportFloorPanelSLD(){
var w=window.open('','_blank','width=900,height=700');
w.document.write('<html><head><title>Floor Panel SLD — MAARS TECH ENGINEERS</title><style>body{font-family:Arial;padding:20px;font-size:11px}h1{color:#455A64;font-size:16px}@media print{button{display:none}}</style></head><body>');
w.document.write('<h1>⬚ Floor Panel SLD</h1><p>MAARS TECH ENGINEERS | '+new Date().toLocaleDateString('en-IN')+'</p>');
w.document.write('<p>Total Panels: '+EL_PANELS.length+' | Total Sockets: '+EL_SOCKETS.length+'</p>');
w.document.write('<button onclick="window.print()">🖨 Print</button></body></html>');
w.document.close();
}

// ─── MANUAL CIRCUIT TRANSFER ═══
function transferCircuit(cktId,newDbId){
var ckt=EL_CIRCUITS.find(function(c){return c.id===cktId;});
var newDb=EL_DBS.find(function(d){return d.id==newDbId;});
if(!ckt||!newDb)return;
svU();
var oldDbId=ckt.dbId;
ckt.dbId=newDb.id;
ckt.dbTag=newDb.tag;
// Update sockets
ckt.sockets.forEach(function(sid){
var sk=EL_SOCKETS.find(function(s){return s.id==sid;});
if(sk){sk._dbTag=newDb.tag;}
});
// Recalc tags for both old and new DB
if(oldDbId)_recalcLoopTags(oldDbId);
_recalcLoopTags(newDb.id);
draw();
document.getElementById('cMode').textContent='⚡ Transferred circuit '+ckt.id+' to '+newDb.tag;
}

// ─── PLACE LIGHTING FIXTURE ═══
function placeLight(ltType){
var info=LIGHT_DB[ltType];
if(!info)return;
cancelAllModes();
var defElev=info.elev||
  (info.mount==='recessed'?2700:info.mount==='suspended'?2400:
  info.mount==='surface_ceil'?2700:info.mount==='track'?2600:
  info.mount==='wall'?2100:info.mount==='pendant'?2200:
  info.mount==='high_bay'?6000:info.mount==='pole'?3500:
  info.mount==='bollard'?900:info.mount==='floor'?0:2700);
var pop=document.createElement('div');pop.id='lightPlacePopup';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #FF8F00;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:400px;';
var h='<div style="background:#FF8F00;color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;font-weight:700;font-size:0.85rem">\uD83D\uDCA1 '+info.name+' ('+info.watts+'W | '+info.lm+'lm)</div>';
h+='<div style="padding:14px">';
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:10px;font-size:0.65rem">';
h+='<div style="background:#FFF8E1;padding:4px 6px;border-radius:4px"><b>Mount:</b> '+info.mount+'</div>';
h+='<div style="background:#FFF8E1;padding:4px 6px;border-radius:4px"><b>CCT:</b> '+(info.cct||'\u2014')+'</div>';
h+='<div style="background:#FFF8E1;padding:4px 6px;border-radius:4px"><b>Type:</b> '+info.type+'</div></div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:6px;margin-bottom:10px;font-size:0.62rem">';
h+='<div style="background:#E3F2FD;padding:3px 5px;border-radius:3px"><b>Beam:</b> '+(info.beam||'—')+'°</div>';
h+='<div style="background:#E3F2FD;padding:3px 5px;border-radius:3px"><b>CRI:</b> '+(info.cri||'—')+'</div>';
h+='<div style="background:#E3F2FD;padding:3px 5px;border-radius:3px"><b>IP:</b> '+(info.ip||'IP20')+'</div>';
h+='<div style="background:#E3F2FD;padding:3px 5px;border-radius:3px"><b>IES:</b> '+(info.ies||'—')+'</div></div>';
h+='<div style="margin-bottom:10px;display:flex;gap:8px;align-items:center">';
h+='<label style="font-size:0.7rem;font-weight:600">Elevation (mm):</label>';
h+='<input id="ltPlaceElev" type="number" value="'+defElev+'" min="0" max="30000" step="50" style="padding:4px;width:80px;font-size:0.75rem;border:1px solid #FF8F00;border-radius:4px">';
h+='<span style="font-size:0.6rem;color:#888">'+info.mount+'</span></div>';
h+='<div style="background:#E3F2FD;padding:8px;border-radius:6px;margin-bottom:10px">';
h+='<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">';
h+='<div><label style="font-size:0.7rem;font-weight:600;color:#1565C0">Qty:</label><br>';
h+='<input id="ltPlaceQty" type="number" value="1" min="1" max="50" style="padding:4px;width:55px;font-size:0.75rem;border:1px solid #1565C0;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600;color:#1565C0">Spacing (mm):</label><br>';
h+='<input id="ltPlaceSpacing" type="number" value="1500" min="100" max="10000" step="100" style="padding:4px;width:75px;font-size:0.75rem;border:1px solid #1565C0;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600;color:#1565C0">Dir:</label><br>';
h+='<select id="ltPlaceDir" style="padding:4px;font-size:0.7rem;border:1px solid #1565C0;border-radius:4px"><option value="right">\u2192 R</option><option value="down">\u2193 D</option><option value="left">\u2190 L</option><option value="up">\u2191 U</option></select></div>';
h+='</div>';
h+='<div style="font-size:0.58rem;color:#666;margin-top:4px">Qty>1: places all in a straight line</div></div>';
h+='<div style="display:flex;gap:8px;justify-content:flex-end">';
h+='<button onclick="this.parentElement.parentElement.parentElement.remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
h+='<button onclick="confirmPlaceLight(\''+ltType+'\')" style="padding:5px 14px;background:#FF8F00;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">\uD83D\uDCA1 Place</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}
function confirmPlaceLight(ltType){
var info=LIGHT_DB[ltType];if(!info)return;
var elev=parseInt(document.getElementById('ltPlaceElev')?.value)||2700;
var placeQty=parseInt(document.getElementById('ltPlaceQty')?.value)||1;
var placeSpacing=parseInt(document.getElementById('ltPlaceSpacing')?.value)||1500;
var placeDir=document.getElementById('ltPlaceDir')?.value||'right';
document.getElementById('lightPlacePopup')?.remove();
tool={t:'elec_light',s:ltType,placeQty:placeQty,placeSpacing:placeSpacing,placeDir:placeDir,placeElev:elev};
var qtyMsg=placeQty>1?' \u00D7'+placeQty+' ('+placeDir+', '+placeSpacing+'mm)':'';
document.getElementById('cMode').textContent='\uD83D\uDCA1 Click to place '+info.name+qtyMsg+' EL:'+elev+'mm \u2014 ESC cancel';
}

// Light Picker Popup — category filter
function showLightPicker(cat){
var existing=document.getElementById('lightPickerPop');if(existing)existing.remove();
var pop=document.createElement('div');pop.id='lightPickerPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #F57F17;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:520px;max-height:85vh;overflow-y:auto;';
var catNames={DL:'Downlighters',PL:'2×2 / 1×4 Panels',LN:'Linear / Batten',SP:'Suspended / Pendant',SLN:'Suspended Linear',
  TR:'Track / Spot',WL:'Wall Light / Washer',EM:'Emergency',EX:'Exit Sign',FL:'Flood / Outdoor',
  IND:'Industrial High Bay',BT:'Batten',BL:'Bollard',SF:'Surface Mount',COVE:'Cove Strip',
  OFF:'Office (Troffer/Task)',RES:'Residential (Pendant/Sconce/Bath)',EXT:'External (Pole/WallPack/Landscape)',ALL:'All Lights'};
var h='<div style="background:linear-gradient(135deg,#F57F17,#FF8F00);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.85rem">💡 '+(catNames[cat]||'Light Fixtures')+'</span>';
h+='<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 10px;cursor:pointer;font-weight:700">✕</button></div>';
h+='<div style="padding:10px">';
// Filter buttons
h+='<div style="display:flex;gap:3px;flex-wrap:wrap;margin-bottom:8px">';
['ALL','DL','PL','LN','SP','SLN','TR','WL','OFF','RES','EXT','IND','EM','EX','FL','COVE'].forEach(function(c){
  h+='<button onclick="filterLightPicker(\''+c+'\')" style="padding:2px 8px;font-size:0.6rem;border:1px solid #F57F17;border-radius:4px;cursor:pointer;'+(c===cat?'background:#F57F17;color:#fff':'background:#fff;color:#F57F17')+'">'+c+'</button>';
});
h+='</div>';
// Light entries
h+='<div id="lightPickerGrid" style="display:grid;grid-template-columns:1fr 1fr;gap:4px">';
Object.keys(LIGHT_DB).forEach(function(k){
  var lt=LIGHT_DB[k];
  if(cat!=='ALL'&&lt.type!==cat)return;
  var isStretch=lt.stretchable?'<span style="background:#E65100;color:#fff;padding:0 3px;border-radius:2px;font-size:0.45rem">STRETCH</span>':'';
  var isLoop=lt.internalLoop?'<span style="background:#9C27B0;color:#fff;padding:0 3px;border-radius:2px;font-size:0.45rem">LOOP</span>':'';
  var isDim=lt.dim?'<span style="background:#2196F3;color:#fff;padding:0 3px;border-radius:2px;font-size:0.45rem">DIM</span>':'';
  h+='<div onclick="document.getElementById(\'lightPickerPop\').remove();placeLight(\''+k+'\')" style="padding:6px;border:1px solid #eee;border-radius:4px;cursor:pointer;font-size:0.65rem;display:flex;gap:6px;align-items:center" onmouseover="this.style.background=\'#FFF8E1\'" onmouseout="this.style.background=\'#fff\'">';
  h+='<span style="font-size:1rem;width:22px;text-align:center">'+lt.sym+'</span>';
  h+='<div><strong>'+lt.name+'</strong><br><span style="color:#888">'+lt.watts+'W | '+lt.lm+'lm | '+lt.cct+' '+isStretch+isLoop+isDim+'</span>';
  if(lt.beam)h+='<br><span style="color:#555;font-size:0.52rem">Beam:'+lt.beam+'° | CRI:'+lt.cri+' | '+(lt.ip||'IP20')+' | EL:'+(lt.elev||'—')+'mm | IES:'+(lt.ies||'—')+'</span>';
  if(lt.brands?.Legrand)h+='<br><span style="color:#E65100;font-size:0.55rem">Legrand: '+lt.brands.Legrand+'</span>';
  h+='</div></div>';
});
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}
function filterLightPicker(cat){
  document.getElementById('lightPickerPop')?.remove();
  showLightPicker(cat);
}


// ═══════════════════════════════════════════════════════════════════════════
// ═══ LUX LEVEL CALCULATOR — Realistic Surface Detection + Lux Distribution ═══
// ═══ Zonal Cavity Method per IS 3646 / IES HB-10 / NBC 2016              ═══
// ═══════════════════════════════════════════════════════════════════════════

// Standard lux levels per IS 3646 / NBC 2016 / IES
var LUX_STANDARDS={
'Office General':{min:300,rec:500,max:750,ref:'IS 3646 Pt.1'},
'Office Task / Drawing':{min:500,rec:750,max:1000,ref:'IS 3646 Pt.1'},
'Conference Room':{min:300,rec:500,max:750,ref:'IS 3646'},
'Reception / Lobby':{min:200,rec:300,max:500,ref:'IS 3646'},
'Corridor / Passage':{min:50,rec:100,max:150,ref:'NBC 2016'},
'Stairway':{min:100,rec:150,max:200,ref:'NBC 2016'},
'Toilet / Washroom':{min:100,rec:200,max:300,ref:'IS 3646'},
'Kitchen Residential':{min:150,rec:300,max:500,ref:'IS 3646'},
'Kitchen Commercial':{min:300,rec:500,max:750,ref:'IS 3646'},
'Bedroom':{min:100,rec:150,max:300,ref:'IS 3646'},
'Living Room':{min:100,rec:300,max:500,ref:'IS 3646'},
'Dining Room':{min:100,rec:200,max:400,ref:'IS 3646'},
'Hospital Ward':{min:100,rec:200,max:300,ref:'IS 3646 Pt.2'},
'Hospital OT':{min:500,rec:1000,max:2000,ref:'IS 3646 Pt.2'},
'Classroom':{min:300,rec:500,max:750,ref:'IS 3646'},
'Laboratory':{min:300,rec:500,max:1000,ref:'IS 3646'},
'Retail General':{min:300,rec:500,max:750,ref:'IS 3646'},
'Retail Display':{min:500,rec:1000,max:1500,ref:'IS 3646'},
'Warehouse':{min:100,rec:200,max:300,ref:'IS 3646'},
'Workshop / Assembly':{min:300,rec:500,max:750,ref:'IS 3646'},
'Industrial Fine Work':{min:500,rec:750,max:1500,ref:'IS 3646'},
'Industrial Heavy':{min:200,rec:300,max:500,ref:'IS 3646'},
'Parking Indoor':{min:50,rec:100,max:150,ref:'NBC 2016'},
'Parking Outdoor':{min:20,rec:50,max:100,ref:'NBC 2016'},
'Exterior Pathway':{min:5,rec:20,max:50,ref:'IS 1944'},
'Exterior Road':{min:10,rec:30,max:50,ref:'IS 1944'},
'Clean Room':{min:500,rec:750,max:1000,ref:'IS 3646'},
'Server Room':{min:200,rec:300,max:500,ref:'IS 3646'},
'Auditorium':{min:100,rec:200,max:500,ref:'IS 3646'},
'Sports Indoor':{min:300,rec:500,max:750,ref:'IS 3646'}
};

// ═══ MATERIAL / COLOR → REFLECTANCE DATABASE ═══
// Realistic reflectances based on NBS/IES lighting data
var MATERIAL_REFLECTANCE={
  // --- WALL MATERIALS ---
  'Clay Brick':0.30, 'Clay Brick Half':0.30, 'AAC Block':0.45, 'Fly Ash Brick':0.35,
  'M25 RCC':0.25, 'Granite/Sandstone':0.20, 'Cold-Formed Steel':0.50,
  'Concrete Block':0.25,
  // --- PARTITION MATERIALS ---
  '12.5mm GP + 50mm Stud + 12.5mm GP':0.80, '12.5mm GP + 75mm Stud + 12.5mm GP':0.80,
  '2×12.5mm GP + 75mm Stud + 12.5mm GP':0.78, '2×12.5mm GP + 100mm Stud + 2×12.5mm GP':0.78,
  '12.5mm MR-GP + 75mm GI Stud + 12.5mm MR-GP':0.75,
  '15mm FR-GP + 75mm GI Stud + 15mm FR-GP':0.76,
  '25mm Shaft Liner + 50mm CH Stud + 12.5mm GP':0.72,
  '12.5mm GP + 50mm RW + 100mm Stud + 12.5mm GP':0.78,
  'Alum Frame 50mm + 10mm Tempered Glass':0.10, 'Alum Frame 80mm + 12mm DGU Glass':0.10,
  'Alum Frame 100mm + 6+12A+6 DGU':0.10,
  'Alum Frame + 10mm Glass + 25mm Rockwool':0.12,
  'Alum Frame + Glass + 40mm MW Insul':0.12,
  'Alum Frame + 9mm MDF + 25mm MW + 9mm MDF':0.50,
  'Alum 100mm + Lower MDF Panel + Upper 10mm Glass':0.30,
  // --- FLOOR MATERIALS ---
  '600×600 Vitrified':0.35, '300×300 Ceramic':0.30, 'Polished Granite':0.25,
  'Italian/Indian Marble':0.50, 'Kota Stone':0.20, 'Self-Levelling Epoxy':0.40,
  'Polyurethane Screed':0.25, 'Homogeneous Vinyl':0.30, 'Nylon Carpet Tile':0.10,
  'Engineered Hardwood':0.25, 'Steel Pedestal + Tile':0.30, '1:4 Cement Screed':0.20,
  // --- CEILING MATERIALS ---
  '12.5mm Plasterboard':0.80, '15mm Plasterboard':0.80, 'Moisture Resistant GP':0.78,
  '1:4 Cement Plaster':0.70, 'Mineral Fibre Tile':0.82,
  // --- GENERIC COLORS ---
  'White':0.85, 'Off-White':0.80, 'Light Grey':0.55, 'Medium Grey':0.35,
  'Dark Grey':0.20, 'Black':0.05, 'Light Cream':0.70, 'Beige':0.55,
  'Light Blue':0.50, 'Dark Blue':0.15, 'Light Green':0.45, 'Dark Green':0.10,
  'Brown':0.15, 'Light Brown':0.30, 'Wood':0.25, 'Red Brick':0.30,
  'Exposed Concrete':0.25, 'Painted White':0.85, 'Painted Light':0.70,
  'Glass':0.10, 'Mirror':0.85, 'Stainless Steel':0.55, 'Aluminium':0.60
};

// Convert hex color to perceived reflectance (luminance)
function hexToReflectance(hex){
  if(!hex||typeof hex!=='string')return 0.50;
  // Handle rgba format
  if(hex.startsWith('rgba')){
    var parts=hex.match(/[\d.]+/g);
    if(parts&&parts.length>=3){
      var r=parseInt(parts[0]),g=parseInt(parts[1]),b=parseInt(parts[2]);
      var a=parts[3]?parseFloat(parts[3]):1.0;
      // For translucent surfaces, reduce effective reflectance
      return ((0.2126*r+0.7152*g+0.0722*b)/255)*a;
    }
  }
  hex=hex.replace('#','');
  if(hex.length===3)hex=hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
  if(hex.length!==6)return 0.50;
  var r=parseInt(hex.substr(0,2),16),g=parseInt(hex.substr(2,2),16),b=parseInt(hex.substr(4,2),16);
  // ITU-R BT.709 luminance formula
  return (0.2126*r+0.7152*g+0.0722*b)/255;
}

// Maintenance factor presets
var MF_PRESETS={
'Clean Office':0.80,'General Office':0.70,'Industrial Clean':0.65,'Industrial Dirty':0.55,
'Outdoor Sheltered':0.60,'Outdoor Exposed':0.50,'Clean Room':0.85,'Hospital':0.75,'Residential':0.75
};

// ═══ BUILDING ORIENTATION — Daylight Factor Multipliers ═══
var ORIENTATION_DAYLIGHT={
'North':{mult:0.6,desc:'Least direct sunlight, most uniform diffuse light',extLux:8000},
'North-East':{mult:0.7,desc:'Morning sun, moderate daylight',extLux:12000},
'East':{mult:0.85,desc:'Strong morning sunlight, moderate afternoon',extLux:20000},
'South-East':{mult:0.9,desc:'Good morning + moderate afternoon sun',extLux:25000},
'South':{mult:1.0,desc:'Maximum direct sunlight exposure (Northern hemisphere)',extLux:35000},
'South-West':{mult:0.95,desc:'Strong afternoon sun, good total exposure',extLux:30000},
'West':{mult:0.85,desc:'Strong afternoon/evening sun',extLux:20000},
'North-West':{mult:0.7,desc:'Evening sun, moderate daylight',extLux:12000},
'No Exterior Wall':{mult:0.0,desc:'Interior room — no daylight contribution',extLux:0}
};

// ═══ VENETIAN BLIND TRANSMITTANCE ═══
var BLIND_TRANSMITTANCE={
'None':{factor:1.0,desc:'No blinds — full daylight transmittance'},
'Venetian Aluminium 25mm (Open)':{factor:0.55,desc:'25mm aluminium slats — open position'},
'Venetian Aluminium 25mm (45°)':{factor:0.30,desc:'25mm aluminium slats — 45° angle'},
'Venetian Aluminium 25mm (Closed)':{factor:0.05,desc:'25mm aluminium slats — fully closed'},
'Venetian Aluminium 50mm (Open)':{factor:0.50,desc:'50mm aluminium slats — open position'},
'Venetian Aluminium 50mm (45°)':{factor:0.25,desc:'50mm aluminium slats — 45° angle'},
'Venetian Aluminium 50mm (Closed)':{factor:0.05,desc:'50mm aluminium slats — fully closed'},
'Venetian Wood 50mm (Open)':{factor:0.45,desc:'50mm wooden slats — open position'},
'Venetian Wood 50mm (45°)':{factor:0.22,desc:'50mm wooden slats — 45° angle'},
'Venetian Wood 50mm (Closed)':{factor:0.03,desc:'50mm wooden slats — fully closed'},
'Roller Blind (Light Fabric)':{factor:0.40,desc:'Light-filtering roller blind'},
'Roller Blind (Medium Fabric)':{factor:0.20,desc:'Semi-opaque roller blind'},
'Roller Blind (Blackout)':{factor:0.02,desc:'Blackout roller blind'},
'Vertical Blind (Open)':{factor:0.50,desc:'Vertical fabric blinds — open'},
'Vertical Blind (45°)':{factor:0.25,desc:'Vertical fabric blinds — 45°'},
'Vertical Blind (Closed)':{factor:0.05,desc:'Vertical fabric blinds — closed'},
'Curtain (Sheer/Voile)':{factor:0.55,desc:'Sheer curtain — light filtering'},
'Curtain (Medium)':{factor:0.25,desc:'Medium weight curtain'},
'Curtain (Heavy/Blackout)':{factor:0.03,desc:'Heavy blackout curtain'},
'External Louver':{factor:0.35,desc:'External fixed louver/brise-soleil'}
};

// ═══ FLOOR CAVITY INDEX (as alternative to Room Index) ═══
// Floor Cavity Ratio for luminaire-to-floor calculations
function calcFloorIndex(L,W,hm){
  // Floor Cavity Index = (L × W) / (Hm × (L + W)) — same as Room Index
  // Also known as Room Ratio or Floor Index in some standards
  return (L*W)/(hm*(L+W));
}

// ═══ SELECT ALL LIGHTS IN ZONE ═══
function selectAllLightsInZone(){
  if(!selZone){
    document.getElementById('cMode').textContent='\u26A0 Select a zone first (click on a zone)';
    return;
  }
  var lightsInZone=EL_SOCKETS.filter(function(s){
    return LIGHT_DB[s.skType]&&ptInPoly(s.x,s.y,selZone.pts);
  });
  if(!lightsInZone.length){
    document.getElementById('cMode').textContent='\u26A0 No lights found in zone: '+(selZone.label||'Zone');
    return;
  }
  if(!multiSel)multiSel={ducts:[],fittings:[],pipes:[],valves:[],fixtures:[],texts:[],elSockets:[],lvDevices:[],vrfItems:[],fireValves:[]};
  if(!multiSel.elSockets)multiSel.elSockets=[];
  lightsInZone.forEach(function(lt){
    if(!multiSel.elSockets.find(function(s){return s.id===lt.id;}))
      multiSel.elSockets.push(lt);
  });
  document.getElementById('cMode').textContent='\u2611 Selected '+lightsInZone.length+' lights in '+(selZone.label||'Zone')+' | ESC to clear';
  draw();
}

function unselectAllLights(){
  if(multiSel&&multiSel.elSockets)multiSel.elSockets=[];
  window._selElecSocket=null;
  document.getElementById('cMode').textContent='\u2610 All lights unselected';
  draw();
}

// ═══ AUTO-DETECT ZONE SURFACES ═══
function detectZoneSurfaces(zn){
  if(!zn)return {walls:[],partitions:[],floors:[],ceilings:[],glazing:[],paint:[],
    avgWallRef:0.50,avgFloorRef:0.20,avgCeilRef:0.80,glazingRatio:0};

  var walls=[],partitions=[],floors=[],ceilings=[],glazing=[],paint=[];
  var wallRefSum=0,wallCount=0;
  var floorRefSum=0,floorCount=0;
  var ceilRefSum=0,ceilCount=0;
  var totalWallLen=0,glazingLen=0;

  // Check ARCH_WALLS near/inside zone
  if(ARCH_WALLS)ARCH_WALLS.forEach(function(w){
    var mx=(w.p1.x+w.p2.x)/2, my=(w.p1.y+w.p2.y)/2;
    // Check if wall midpoint is near zone (within 2m buffer)
    var buffer=2*ppm;
    var inZone=ptInPoly(mx,my,zn.pts)||ptInPoly(w.p1.x,w.p1.y,zn.pts)||ptInPoly(w.p2.x,w.p2.y,zn.pts);
    // Also check proximity to zone boundary
    if(!inZone){
      for(var k=0;k<zn.pts.length;k++){
        var dx=mx-zn.pts[k].x,dy=my-zn.pts[k].y;
        if(Math.sqrt(dx*dx+dy*dy)<buffer){inZone=true;break;}
      }
    }
    if(!inZone)return;

    var props=w.props||{};
    var ref=0.50; // default
    // Try material lookup first
    if(props.mat && MATERIAL_REFLECTANCE[props.mat]!==undefined){
      ref=MATERIAL_REFLECTANCE[props.mat];
    }
    // Then color-based reflectance
    else if(props.color){
      ref=hexToReflectance(props.color);
    }
    var len=w.lenM||0;

    if(props.type==='glazing'){
      glazing.push({tag:w.tag,name:props.name||'Glazing',mat:props.mat,color:props.color,ref:ref,
        vlt:props.vlt||0.4,shgc:props.shgc||0.5,lenM:len});
      glazingLen+=len;
    } else if(props.type==='partition'){
      partitions.push({tag:w.tag,name:props.name||'Partition',mat:props.mat,color:props.color,ref:ref,
        sri:props.sri||35,lenM:len});
      wallRefSum+=ref*len;wallCount++;totalWallLen+=len;
    } else {
      walls.push({tag:w.tag,name:props.name||'Wall',mat:props.mat,color:props.color,ref:ref,lenM:len});
      wallRefSum+=ref*len;wallCount++;totalWallLen+=len;
    }
  });

  // Check ARCH_FLOORS inside zone
  if(ARCH_FLOORS)ARCH_FLOORS.forEach(function(fl){
    var aref=fl.areaRef;
    if(!aref)return;
    var inside=false;
    if(aref.pts){
      var cx2=0,cy2=0;aref.pts.forEach(function(p){cx2+=p.x;cy2+=p.y;});
      cx2/=aref.pts.length;cy2/=aref.pts.length;
      inside=ptInPoly(cx2,cy2,zn.pts);
    }
    if(!inside)return;
    var props=fl.props||{};
    var ref=0.20;
    if(props.mat && MATERIAL_REFLECTANCE[props.mat]!==undefined) ref=MATERIAL_REFLECTANCE[props.mat];
    else if(props.color) ref=hexToReflectance(props.color);
    floors.push({tag:fl.tag,name:props.name||'Floor',mat:props.mat,color:props.color,ref:ref});
    floorRefSum+=ref;floorCount++;
  });

  // Check ARCH_CEILINGS inside zone
  if(ARCH_CEILINGS)ARCH_CEILINGS.forEach(function(cl){
    var aref=cl.areaRef;
    if(!aref)return;
    var inside=false;
    if(aref.pts){
      var cx2=0,cy2=0;aref.pts.forEach(function(p){cx2+=p.x;cy2+=p.y;});
      cx2/=aref.pts.length;cy2/=aref.pts.length;
      inside=ptInPoly(cx2,cy2,zn.pts);
    }
    if(!inside)return;
    var props=cl.props||{};
    var ref=0.80;
    if(props.mat && MATERIAL_REFLECTANCE[props.mat]!==undefined) ref=MATERIAL_REFLECTANCE[props.mat];
    else if(props.color) ref=hexToReflectance(props.color);
    ceilings.push({tag:cl.tag,name:props.name||'Ceiling',mat:props.mat,color:props.color,ref:ref});
    ceilRefSum+=ref;ceilCount++;
  });

  // Check ARCH_FALSECEILS inside zone
  if(ARCH_FALSECEILS)ARCH_FALSECEILS.forEach(function(fc){
    var aref=fc.areaRef;
    if(!aref)return;
    var inside=false;
    if(aref.pts){
      var cx2=0,cy2=0;aref.pts.forEach(function(p){cx2+=p.x;cy2+=p.y;});
      cx2/=aref.pts.length;cy2/=aref.pts.length;
      inside=ptInPoly(cx2,cy2,zn.pts);
    }
    if(!inside)return;
    var props=fc.props||{};
    var ref=0.82;
    if(props.mat && MATERIAL_REFLECTANCE[props.mat]!==undefined) ref=MATERIAL_REFLECTANCE[props.mat];
    else if(props.color) ref=hexToReflectance(props.color);
    ceilings.push({tag:fc.tag||'FC',name:props.name||'False Ceiling',mat:props.mat,color:props.color,ref:ref});
    ceilRefSum+=ref;ceilCount++;
  });

  // Check ARCH_PAINT_AREAS inside zone (these affect wall reflectance)
  if(ARCH_PAINT_AREAS)ARCH_PAINT_AREAS.forEach(function(pa){
    var aref=pa.areaRef;
    if(!aref)return;
    var inside=false;
    if(aref.pts){
      var cx2=0,cy2=0;aref.pts.forEach(function(p){cx2+=p.x;cy2+=p.y;});
      cx2/=aref.pts.length;cy2/=aref.pts.length;
      inside=ptInPoly(cx2,cy2,zn.pts);
    }
    if(!inside)return;
    var props=pa.props||{};
    var ref=0.70;
    if(props.color) ref=hexToReflectance(props.color);
    paint.push({tag:pa.tag,name:props.name||'Paint Area',color:props.color,ref:ref,surface:props.surface||'wall'});
    // Override wall reflectance if paint is on wall
    if(props.surface==='wall'||!props.surface){
      wallRefSum+=ref;wallCount++;
    }
  });

  // Calculate weighted averages
  var avgWallRef=totalWallLen>0?(wallRefSum/totalWallLen):
    (wallCount>0?wallRefSum/wallCount:0.50);
  var avgFloorRef=floorCount>0?floorRefSum/floorCount:0.20;
  var avgCeilRef=ceilCount>0?ceilRefSum/ceilCount:0.80;
  var glazingRatio=totalWallLen>0?glazingLen/(totalWallLen+glazingLen):0;

  return {
    walls:walls,partitions:partitions,floors:floors,ceilings:ceilings,
    glazing:glazing,paint:paint,
    avgWallRef:Math.round(avgWallRef*100)/100,
    avgFloorRef:Math.round(avgFloorRef*100)/100,
    avgCeilRef:Math.round(avgCeilRef*100)/100,
    glazingRatio:Math.round(glazingRatio*100)/100
  };
}

// ═══ OPEN LUX CALCULATOR POPUP ═══
function openLuxCalculator(){
  var existing=document.getElementById('luxCalcPop');if(existing)existing.remove();
  var zn=selZone;
  var defL=6,defW=4,defH=3,defWP=0.75;

  if(zn){
    var mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;
    zn.pts.forEach(function(p){if(p.x<mnx)mnx=p.x;if(p.y<mny)mny=p.y;if(p.x>mxx)mxx=p.x;if(p.y>mxy)mxy=p.y;});
    defL=Math.round((mxx-mnx)/ppm*10)/10;
    defW=Math.round((mxy-mny)/ppm*10)/10;
    defH=ARCH_FLOOR_HT?ARCH_FLOOR_HT.clearHeight/1000:3;
  }

  // Detect surfaces
  var surf=detectZoneSurfaces(zn);

  // Count lights in zone
  var zoneLights=[];
  if(zn){
    EL_SOCKETS.forEach(function(s){
      if(LIGHT_DB[s.skType]&&ptInPoly(s.x,s.y,zn.pts))zoneLights.push(s);
    });
  }

  var pop=document.createElement('div');pop.id='luxCalcPop';
  pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #2E7D32;border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,0.45);font-family:Outfit;width:740px;max-height:94vh;overflow-y:auto;';

  var h='<div style="background:linear-gradient(135deg,#2E7D32,#1B5E20);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
  h+='<span style="font-weight:700;font-size:0.95rem">\uD83D\uDCA1 Realistic Lux Calculator \u2014 Surface Detection + Distribution</span>';
  h+='<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 10px;cursor:pointer;font-weight:700">\u2715</button></div>';
  h+='<div style="padding:14px">';

  // ── ZONE INFO ──
  h+='<div style="background:#E8F5E9;border:1px solid #A5D6A7;border-radius:6px;padding:8px;margin-bottom:10px;font-size:0.7rem">';
  if(zn){
    h+='<b>\uD83D\uDCD0 Zone:</b> '+(zn.label||'Zone')+' | Area: '+(zn.m2||0).toFixed(1)+' m\u00B2 | '+zoneLights.length+' fixtures | Perimeter: '+(zn.perimM||0).toFixed(1)+'m';
    h+='<input type="hidden" id="luxZoneId" value="'+(zn.id||'')+'">';
  } else {
    h+='<b>\u26A0 No zone selected.</b> Select a zone on canvas, or enter dimensions manually.';
    h+='<input type="hidden" id="luxZoneId" value="">';
  }
  h+='</div>';

  // ═══ DETECTED SURFACES SECTION ═══
  var hasSurfaces=surf.walls.length||surf.partitions.length||surf.floors.length||surf.ceilings.length||surf.glazing.length||surf.paint.length;
  h+='<div style="font-weight:700;font-size:0.78rem;color:#5D4037;margin-bottom:6px;border-bottom:2px solid #8D6E63;padding-bottom:4px">\uD83C\uDFE0 Detected Room Surfaces '+(hasSurfaces?'\u2705':'\u26A0 (None \u2014 using defaults)')+'</div>';

  if(hasSurfaces){
    h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px;font-size:0.62rem">';

    // Walls detected
    if(surf.walls.length||surf.partitions.length){
      h+='<div style="background:#FFF3E0;border:1px solid #FFB74D;border-radius:5px;padding:6px">';
      h+='<b style="color:#E65100">\uD83E\uDDF1 Walls & Partitions ('+(surf.walls.length+surf.partitions.length)+')</b><br>';
      surf.walls.forEach(function(w){
        h+='<div style="display:flex;align-items:center;gap:4px;margin:2px 0">';
        h+='<span style="display:inline-block;width:12px;height:12px;border-radius:2px;border:1px solid #999;background:'+(w.color||'#ccc')+'"></span>';
        h+=w.name+' <b>\u03C1='+w.ref.toFixed(2)+'</b></div>';
      });
      surf.partitions.forEach(function(p){
        h+='<div style="display:flex;align-items:center;gap:4px;margin:2px 0">';
        h+='<span style="display:inline-block;width:12px;height:12px;border-radius:2px;border:1px solid #999;background:'+(p.color||'#f0f0f0')+'"></span>';
        h+=p.name+' <b>\u03C1='+p.ref.toFixed(2)+'</b> SRI:'+p.sri+'</div>';
      });
      h+='<div style="margin-top:4px;padding:3px;background:rgba(230,81,0,0.1);border-radius:3px"><b>Avg Wall \u03C1: '+surf.avgWallRef.toFixed(2)+'</b></div>';
      h+='</div>';
    }

    // Floor detected
    if(surf.floors.length){
      h+='<div style="background:#EFEBE9;border:1px solid #BCAAA4;border-radius:5px;padding:6px">';
      h+='<b style="color:#4E342E">\u2B1B Floor Materials ('+surf.floors.length+')</b><br>';
      surf.floors.forEach(function(f){
        h+='<div style="display:flex;align-items:center;gap:4px;margin:2px 0">';
        h+='<span style="display:inline-block;width:12px;height:12px;border-radius:2px;border:1px solid #999;background:'+(f.color||'#ddd')+'"></span>';
        h+=f.name+' <b>\u03C1='+f.ref.toFixed(2)+'</b></div>';
      });
      h+='<div style="margin-top:4px;padding:3px;background:rgba(78,52,46,0.1);border-radius:3px"><b>Avg Floor \u03C1: '+surf.avgFloorRef.toFixed(2)+'</b></div>';
      h+='</div>';
    }

    // Ceiling detected
    if(surf.ceilings.length){
      h+='<div style="background:#F5F5F5;border:1px solid #E0E0E0;border-radius:5px;padding:6px">';
      h+='<b style="color:#424242">\u2B1C Ceiling ('+surf.ceilings.length+')</b><br>';
      surf.ceilings.forEach(function(c){
        h+='<div style="display:flex;align-items:center;gap:4px;margin:2px 0">';
        h+='<span style="display:inline-block;width:12px;height:12px;border-radius:2px;border:1px solid #999;background:'+(c.color||'#fff')+'"></span>';
        h+=c.name+' <b>\u03C1='+c.ref.toFixed(2)+'</b></div>';
      });
      h+='<div style="margin-top:4px;padding:3px;background:rgba(66,66,66,0.08);border-radius:3px"><b>Avg Ceiling \u03C1: '+surf.avgCeilRef.toFixed(2)+'</b></div>';
      h+='</div>';
    }

    // Glazing detected
    if(surf.glazing.length){
      h+='<div style="background:#E3F2FD;border:1px solid #90CAF9;border-radius:5px;padding:6px">';
      h+='<b style="color:#1565C0">\uD83E\uDE9F Glazing ('+surf.glazing.length+')</b><br>';
      surf.glazing.forEach(function(g){
        h+=g.name+' VLT='+(g.vlt||0.4)+' SHGC='+(g.shgc||0.5)+' <b>\u03C1='+g.ref.toFixed(2)+'</b><br>';
      });
      h+='<div style="margin-top:4px"><b>Glazing Ratio: '+(surf.glazingRatio*100).toFixed(0)+'% of wall perimeter</b></div>';
      h+='</div>';
    }

    // Paint areas
    if(surf.paint.length){
      h+='<div style="background:#F3E5F5;border:1px solid #CE93D8;border-radius:5px;padding:6px">';
      h+='<b style="color:#7B1FA2">\uD83C\uDFA8 Paint Areas ('+surf.paint.length+')</b><br>';
      surf.paint.forEach(function(p){
        h+='<div style="display:flex;align-items:center;gap:4px;margin:2px 0">';
        h+='<span style="display:inline-block;width:12px;height:12px;border-radius:2px;border:1px solid #999;background:'+(p.color||'#fff')+'"></span>';
        h+=p.name+' on '+p.surface+' <b>\u03C1='+p.ref.toFixed(2)+'</b></div>';
      });
      h+='</div>';
    }
    h+='</div>';
  }

  // ── ROOM DIMENSIONS ──
  h+='<div style="font-weight:700;font-size:0.78rem;color:#1B5E20;margin-bottom:6px;border-bottom:1px solid #C8E6C9;padding-bottom:4px">\uD83D\uDCCF Room Dimensions</div>';
  h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px;margin-bottom:10px">';
  h+=luxInput('luxRoomL','Length (m)',defL,0.5,100,0.1);
  h+=luxInput('luxRoomW','Width (m)',defW,0.5,100,0.1);
  h+=luxInput('luxRoomH','Ceiling Ht (m)',defH,2,30,0.1);
  h+=luxInput('luxWorkPlane','Work Plane (m)',defWP,0,3,0.05);
  h+='</div>';

  // ── APPLICATION / RECOMMENDED LUX ──
  h+='<div style="font-weight:700;font-size:0.78rem;color:#1565C0;margin-bottom:6px;border-bottom:1px solid #90CAF9;padding-bottom:4px">\uD83D\uDCCB Application & Recommended Lux (IS 3646)</div>';
  h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px">';
  h+='<div><label style="font-size:0.68rem;font-weight:600">Application</label>';
  h+='<select id="luxApplication" onchange="luxUpdateStandard()" style="width:100%;padding:5px;border:1px solid #90CAF9;border-radius:4px;font-size:0.72rem">';
  Object.keys(LUX_STANDARDS).forEach(function(k){
    h+='<option value="'+k+'"'+(k==='Office General'?' selected':'')+'>'+k+'</option>';
  });
  h+='</select></div>';
  h+='<div id="luxRecommendedBox" style="background:#E8EAF6;border:2px solid #5C6BC0;border-radius:6px;padding:8px;text-align:center">';
  h+='<div style="font-size:0.55rem;color:#3949AB">RECOMMENDED (IS 3646)</div>';
  h+='<div style="font-size:1.1rem;font-weight:700;color:#283593" id="luxRecValue">500 lux</div>';
  h+='<div style="font-size:0.55rem;color:#5C6BC0" id="luxRecRange">Range: 300 \u2014 750 lux</div>';
  h+='<input type="hidden" id="luxRequired" value="500">';
  h+='</div></div>';

  // ── SURFACE REFLECTANCES (auto-detected or manual override) ──
  h+='<div style="font-weight:700;font-size:0.78rem;color:#5D4037;margin-bottom:6px;border-bottom:1px solid #BCAAA4;padding-bottom:4px">\uD83C\uDFA8 Surface Reflectances '+(hasSurfaces?'(Auto-Detected from Layout)':'(Manual \u2014 No surfaces detected)')+'</div>';
  h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:8px;margin-bottom:10px">';
  h+=luxInputColor('luxRefCeil','Ceiling \u03C1c',surf.avgCeilRef,(surf.ceilings.length?surf.ceilings[0].color:'#FFFFF0'));
  h+=luxInputColor('luxRefWall','Wall \u03C1w',surf.avgWallRef,(surf.walls.length?surf.walls[0].color:'#F5F5DC'));
  h+=luxInputColor('luxRefFloor','Floor \u03C1f',surf.avgFloorRef,(surf.floors.length?surf.floors[0].color:'#D2B48C'));
  h+=luxInput('luxGlazingRatio','Glazing %',Math.round(surf.glazingRatio*100),0,80,1);
  h+='</div>';

  // ── ORIENTATION & DAYLIGHT CONTROL ──
  h+='<div style="font-weight:700;font-size:0.78rem;color:#0D47A1;margin-bottom:6px;border-bottom:1px solid #90CAF9;padding-bottom:4px">\uD83E\uDDED Orientation & Daylight Control</div>';
  h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px">';
  // Orientation selector
  h+='<div><label style="font-size:0.68rem;font-weight:600">Building Orientation</label>';
  h+='<select id="luxOrientation" onchange="luxUpdateOrientation()" style="width:100%;padding:5px;border:1px solid #90CAF9;border-radius:4px;font-size:0.68rem">';
  Object.keys(ORIENTATION_DAYLIGHT).forEach(function(k){
    h+='<option value="'+k+'"'+(k==='South'?' selected':'')+'>'+k+' (\u00D7'+ORIENTATION_DAYLIGHT[k].mult+')</option>';
  });
  h+='</select>';
  h+='<div id="luxOrientDesc" style="font-size:0.55rem;color:#666;margin-top:2px">'+ORIENTATION_DAYLIGHT['South'].desc+'</div></div>';
  // Venetian blind selector
  h+='<div><label style="font-size:0.68rem;font-weight:600">Window Treatment / Blinds</label>';
  h+='<select id="luxBlindType" style="width:100%;padding:5px;border:1px solid #FFB74D;border-radius:4px;font-size:0.68rem">';
  Object.keys(BLIND_TRANSMITTANCE).forEach(function(k){
    h+='<option value="'+k+'"'+(k==='None'?' selected':'')+'>'+k+' (T='+BLIND_TRANSMITTANCE[k].factor+')</option>';
  });
  h+='</select>';
  h+='<div style="font-size:0.55rem;color:#666;margin-top:2px">Daylight transmittance factor through blinds</div></div>';
  // External illuminance
  h+=luxInput('luxExtIllum','Ext. Illuminance (lux)',35000,0,120000,1000);
  h+='</div>';

  // ── MAINTENANCE & ENVIRONMENT ──
  h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px">';
  h+='<div><label style="font-size:0.68rem;font-weight:600">Environment</label>';
  h+='<select id="luxMFPreset" onchange="luxApplyMF()" style="width:100%;padding:5px;border:1px solid #ccc;border-radius:4px;font-size:0.68rem">';
  Object.keys(MF_PRESETS).forEach(function(k){
    h+='<option value="'+k+'"'+(k==='General Office'?' selected':'')+'>'+k+' ('+MF_PRESETS[k]+')</option>';
  });
  h+='</select></div>';
  h+=luxInput('luxMF','Maint. Factor',0.70,0.3,0.95,0.05);
  h+=luxInput('luxDivFactor','Diversity',1.0,0.5,1.5,0.05);
  h+='</div>';

  // ── FIXTURES ──
  h+='<div style="font-weight:700;font-size:0.78rem;color:#E65100;margin-bottom:6px;border-bottom:1px solid #FF8A65;padding-bottom:4px">\uD83D\uDCA1 Fixture Details</div>';
  if(zoneLights.length>0){
    h+='<div style="background:#FFF8E1;border:1px solid #FFE082;border-radius:6px;padding:8px;margin-bottom:8px;font-size:0.65rem">';
    h+='<b>\u2705 Auto-detected '+zoneLights.length+' fixtures in zone:</b><br>';
    var fxS={},totalLm=0,totalW2=0;
    zoneLights.forEach(function(lt){
      var info=LIGHT_DB[lt.skType];
      if(!fxS[lt.skType])fxS[lt.skType]={info:info,count:0};
      fxS[lt.skType].count++;totalLm+=info.lm;totalW2+=info.watts;
    });
    Object.keys(fxS).forEach(function(k){
      var s=fxS[k];
      h+='\u2022 '+s.count+'\u00D7 '+s.info.name+' ('+s.info.watts+'W, '+s.info.lm+'lm, Beam:'+s.info.beam+'\u00B0, CRI:'+s.info.cri+')<br>';
    });
    h+='<b>Total: '+totalLm.toLocaleString()+' lm | '+totalW2+'W</b></div>';
    h+='<input type="hidden" id="luxTotalLumens" value="'+totalLm+'">';
    h+='<input type="hidden" id="luxFixtureCount" value="'+zoneLights.length+'">';
    h+='<input type="hidden" id="luxTotalWatts" value="'+totalW2+'">';
    h+='<input type="hidden" id="luxAutoFixtures" value="1">';
  }
  // Manual override
  h+='<div style="display:grid;grid-template-columns:2fr 1fr 1fr;gap:6px;margin-bottom:8px">';
  h+='<div><label style="font-size:0.68rem;font-weight:600">Manual Override Fixture</label>';
  h+='<select id="luxFixtureType" onchange="luxUpdateFixtureInfo()" style="width:100%;padding:5px;border:1px solid #ccc;border-radius:4px;font-size:0.68rem">';
  h+='<option value="">'+(zoneLights.length?'-- Keep auto-detected --':'-- Select --')+'</option>';
  Object.keys(LIGHT_DB).forEach(function(k){var lt=LIGHT_DB[k];
    h+='<option value="'+k+'">'+lt.name+' ('+lt.watts+'W '+lt.lm+'lm)</option>';});
  h+='</select></div>';
  h+=luxInput('luxFixQty','Qty',zoneLights.length||4,1,200,1);
  h+=luxInput('luxFixLumens','lm/fix',3600,100,60000,100);
  h+='</div>';
  h+='<div id="luxFixtureDetail" style="font-size:0.6rem;color:#666;margin-bottom:6px"></div>';

  // ── BUTTONS ──
  h+='<div style="display:flex;gap:8px;margin-bottom:10px">';
  h+='<button onclick="calculateLux()" style="flex:2;padding:10px;background:linear-gradient(135deg,#2E7D32,#1B5E20);color:#fff;border:none;border-radius:6px;font-weight:700;font-size:0.85rem;cursor:pointer;font-family:Outfit">\u26A1 Calculate Lux</button>';
  h+='<button onclick="calculateLuxAllZones()" style="flex:1;padding:10px;background:#1565C0;color:#fff;border:none;border-radius:6px;font-weight:700;font-size:0.75rem;cursor:pointer;font-family:Outfit">\uD83D\uDCCA All Zones</button>';
  h+='<button onclick="toggleLuxDistribution()" style="flex:1;padding:10px;background:#E65100;color:#fff;border:none;border-radius:6px;font-weight:700;font-size:0.75rem;cursor:pointer;font-family:Outfit">\uD83D\uDCA1 Show/Hide Lux Map</button>';
  h+='<button onclick="exportLuxPDF()" style="flex:1;padding:10px;background:#C62828;color:#fff;border:none;border-radius:6px;font-weight:700;font-size:0.75rem;cursor:pointer;font-family:Outfit">\uD83D\uDCC4 PDF</button>';
  h+='</div>';

  h+='<div id="luxResults" style="display:none"></div>';
  h+='<div id="luxAllZonesResults" style="display:none"></div>';
  h+='</div>';

  pop.innerHTML=h;document.body.appendChild(pop);
  if(zoneLights.length>0)luxUpdateFixtureInfo();
}

function luxInput(id,label,val,min,max,step){
  return '<div><label style="font-size:0.68rem;font-weight:600">'+label+'</label>'+
    '<input id="'+id+'" type="number" value="'+val+'" min="'+min+'" max="'+max+'" step="'+step+'" style="width:100%;padding:5px;border:1px solid #ccc;border-radius:4px;font-size:0.72rem"></div>';
}

function luxInputColor(id,label,val,colHex){
  return '<div><label style="font-size:0.68rem;font-weight:600;display:flex;align-items:center;gap:4px">'+
    '<span style="display:inline-block;width:14px;height:14px;border-radius:3px;border:1px solid #999;background:'+(colHex||'#ccc')+'"></span>'+label+'</label>'+
    '<input id="'+id+'" type="number" value="'+val+'" min="0.05" max="0.95" step="0.05" style="width:100%;padding:5px;border:1px solid #ccc;border-radius:4px;font-size:0.72rem"></div>';
}

function luxUpdateStandard(){
  var app=document.getElementById('luxApplication').value;
  var std=LUX_STANDARDS[app];
  if(std){
    document.getElementById('luxRequired').value=std.rec;
    document.getElementById('luxRecValue').textContent=std.rec+' lux';
    document.getElementById('luxRecRange').textContent='Range: '+std.min+' \u2014 '+std.max+' lux | '+std.ref;
  }
}

function luxApplyMF(){
  var mk=document.getElementById('luxMFPreset').value;
  var mf=MF_PRESETS[mk];
  if(mf)document.getElementById('luxMF').value=mf;
}

function luxUpdateOrientation(){
  var ori=document.getElementById('luxOrientation').value;
  var od=ORIENTATION_DAYLIGHT[ori];
  if(od){
    document.getElementById('luxOrientDesc').textContent=od.desc;
    document.getElementById('luxExtIllum').value=od.extLux;
  }
}

function luxUpdateFixtureInfo(){
  var sel=document.getElementById('luxFixtureType').value;
  var info=LIGHT_DB[sel];
  var el=document.getElementById('luxFixtureDetail');
  if(info){
    document.getElementById('luxFixLumens').value=info.lm;
    el.innerHTML='<b>'+info.name+'</b> | '+info.watts+'W | '+info.lm+'lm | Beam:'+info.beam+'\u00B0 | CRI:'+info.cri+' | IP:'+info.ip+' | Mount:'+info.mount;
  } else { el.innerHTML=''; }
}

// ═══ CORE CALCULATION — Zonal Cavity Method with Realistic Surfaces ═══
function calculateLux(){
  var L=parseFloat(document.getElementById('luxRoomL').value)||6;
  var W=parseFloat(document.getElementById('luxRoomW').value)||4;
  var H=parseFloat(document.getElementById('luxRoomH').value)||3;
  var WP=parseFloat(document.getElementById('luxWorkPlane').value)||0.75;
  var rc=parseFloat(document.getElementById('luxRefCeil').value)||0.80;
  var rw=parseFloat(document.getElementById('luxRefWall').value)||0.50;
  var rf=parseFloat(document.getElementById('luxRefFloor').value)||0.20;
  var MF=parseFloat(document.getElementById('luxMF').value)||0.70;
  var divF=parseFloat(document.getElementById('luxDivFactor').value)||1.0;
  var glazRatio=parseFloat(document.getElementById('luxGlazingRatio').value)/100||0;
  var reqLux=parseFloat(document.getElementById('luxRequired').value)||500;

  var isAuto=document.getElementById('luxAutoFixtures')?.value==='1';
  var totalLm,nFix,totalW;
  if(isAuto&&!document.getElementById('luxFixtureType').value){
    totalLm=parseFloat(document.getElementById('luxTotalLumens')?.value)||0;
    nFix=parseInt(document.getElementById('luxFixtureCount')?.value)||1;
    totalW=parseFloat(document.getElementById('luxTotalWatts')?.value)||0;
  } else {
    nFix=parseInt(document.getElementById('luxFixQty').value)||4;
    var lmPerFix=parseFloat(document.getElementById('luxFixLumens').value)||3600;
    totalLm=nFix*lmPerFix;
    var fType=document.getElementById('luxFixtureType').value;
    totalW=LIGHT_DB[fType]?LIGHT_DB[fType].watts*nFix:(totalLm/100);
  }

  var floorArea=L*W;
  var hm=H-WP;
  var RI=floorArea/(hm*(L+W));
  var RCR=5*hm*(L+W)/floorArea;

  // Effective wall reflectance — reduce by glazing ratio (glass ~0.10 reflectance)
  var effWallRef=rw*(1-glazRatio)+0.10*glazRatio;
  var CU=getCU(RI,rc,effWallRef,rf);
  var avgLux=Math.round((totalLm*CU*MF)/floorArea);

  // Floor Index (same as Room Index but explicitly named)
  var floorIndex=calcFloorIndex(L,W,hm);

  // Daylight contribution — enhanced with orientation and blinds
  var oriKey=document.getElementById('luxOrientation')?document.getElementById('luxOrientation').value:'South';
  var ori=ORIENTATION_DAYLIGHT[oriKey]||{mult:1.0,extLux:35000};
  var blindKey=document.getElementById('luxBlindType')?document.getElementById('luxBlindType').value:'None';
  var blind=BLIND_TRANSMITTANCE[blindKey]||{factor:1.0};
  var extIllum=parseFloat(document.getElementById('luxExtIllum')?.value)||ori.extLux;
  // Daylight Factor = glazingRatio × VLT × blind transmittance × 0.3 (avg DF)
  var vltAvg=0.4; // average VLT of glazing
  var dayDF=glazRatio*vltAvg*blind.factor*0.3;
  var daylightLux=glazRatio>0?Math.round(extIllum*dayDF*ori.mult):0;
  var effectiveLux=Math.round(avgLux*divF)+daylightLux;

  var spacingEst=Math.sqrt(floorArea/Math.max(nFix,1));
  var sMHRatio=spacingEst/Math.max(hm,0.5);
  var uniformity=Math.min(0.95,Math.max(0.3,1.0-sMHRatio*0.35));
  var minLux=Math.round(effectiveLux*uniformity);
  var maxLux=Math.round(effectiveLux*(2-uniformity));
  var lpd=totalW/floorArea;
  var lmPerFix2=totalLm/Math.max(nFix,1);
  var nRequired=Math.ceil((reqLux*floorArea)/(lmPerFix2*CU*MF));

  var app=document.getElementById('luxApplication').value;
  var std=LUX_STANDARDS[app]||{min:300,rec:500,max:750,ref:''};
  var pass=effectiveLux>=std.min;
  var excellent=effectiveLux>=std.rec;
  var status=excellent?'\u2705 EXCELLENT \u2014 Meets recommended level':pass?'\u26A0 ADEQUATE \u2014 Meets minimum but below recommended':'\u274C BELOW \u2014 Insufficient lighting';
  var statusCol=excellent?'#2E7D32':pass?'#E65100':'#C62828';

  // Build results
  var r='<div style="border:2px solid '+statusCol+';border-radius:8px;padding:12px;margin-bottom:10px;background:'+(excellent?'#E8F5E9':pass?'#FFF3E0':'#FFEBEE')+'">';
  r+='<div style="font-weight:700;font-size:1rem;color:'+statusCol+';margin-bottom:8px">'+status+'</div>';

  // Recommendation box
  r+='<div style="background:#E8EAF6;border:2px solid #5C6BC0;border-radius:6px;padding:8px;margin-bottom:10px;text-align:center">';
  r+='<div style="font-size:0.6rem;color:#3949AB">\uD83D\uDCCB RECOMMENDED for '+app+' ('+std.ref+')</div>';
  r+='<div style="display:flex;justify-content:center;gap:20px;margin:6px 0">';
  r+='<div><div style="font-size:0.55rem;color:#999">MINIMUM</div><div style="font-size:1rem;font-weight:700;color:#E65100">'+std.min+' lx</div></div>';
  r+='<div><div style="font-size:0.55rem;color:#999">RECOMMENDED</div><div style="font-size:1.3rem;font-weight:700;color:#283593">'+std.rec+' lx</div></div>';
  r+='<div><div style="font-size:0.55rem;color:#999">MAXIMUM</div><div style="font-size:1rem;font-weight:700;color:#666">'+std.max+' lx</div></div>';
  r+='</div>';
  // Visual bar showing where calculated value falls
  var barMin=std.min*0.5,barMax=std.max*1.5,barRange=barMax-barMin;
  var calcPos=Math.min(100,Math.max(0,(effectiveLux-barMin)/barRange*100));
  var recPos=(std.rec-barMin)/barRange*100;
  r+='<div style="position:relative;height:20px;background:linear-gradient(to right,#FFEBEE,#FFF3E0 '+(((std.min-barMin)/barRange*100))+'%,#E8F5E9 '+recPos+'%,#E8F5E9 '+(((std.max-barMin)/barRange*100))+'%,#FFF3E0);border-radius:10px;margin:6px 0">';
  r+='<div style="position:absolute;left:'+calcPos+'%;top:-2px;width:3px;height:24px;background:'+statusCol+';border-radius:2px"></div>';
  r+='<div style="position:absolute;left:'+calcPos+'%;top:-16px;font-size:0.55rem;font-weight:700;color:'+statusCol+';transform:translateX(-50%)">'+effectiveLux+' lx</div>';
  r+='</div></div>';

  r+='<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">';
  r+=luxRC('Avg Lux',effectiveLux+' lx',statusCol);
  r+=luxRC('Min Lux',minLux+' lx','#666');
  r+=luxRC('Uniformity',(uniformity*100).toFixed(0)+'%',uniformity>=0.6?'#2E7D32':'#E65100');
  r+=luxRC('LPD',lpd.toFixed(1)+' W/m\u00B2',lpd>12?'#C62828':'#2E7D32');
  r+=luxRC('Fixtures',nFix,'#F57F17');
  r+=luxRC('Need',nRequired+' fix','#9C27B0');
  r+=luxRC('Daylight','+'+daylightLux+' lx','#1565C0');
  r+=luxRC('S/MH',sMHRatio.toFixed(2),'#666');
  r+='</div></div>';

  // Surface reflectance summary used
  r+='<div style="font-weight:700;font-size:0.72rem;color:#5D4037;margin:8px 0 4px">\uD83C\uDFA8 Surface Reflectances Used in Calculation</div>';
  r+='<div style="display:flex;gap:10px;margin-bottom:8px;font-size:0.62rem">';
  r+='<div style="padding:4px 8px;background:#FFFFF0;border:1px solid #E0E0E0;border-radius:4px"><b>Ceiling \u03C1c:</b> '+rc.toFixed(2)+'</div>';
  r+='<div style="padding:4px 8px;background:#FFF3E0;border:1px solid #FFB74D;border-radius:4px"><b>Wall \u03C1w:</b> '+rw.toFixed(2)+' (eff: '+effWallRef.toFixed(2)+')</div>';
  r+='<div style="padding:4px 8px;background:#EFEBE9;border:1px solid #BCAAA4;border-radius:4px"><b>Floor \u03C1f:</b> '+rf.toFixed(2)+'</div>';
  if(glazRatio>0)r+='<div style="padding:4px 8px;background:#E3F2FD;border:1px solid #90CAF9;border-radius:4px"><b>Glazing:</b> '+Math.round(glazRatio*100)+'%</div>';
  r+='</div>';

  // Breakdown table
  r+='<details style="margin-bottom:8px"><summary style="font-weight:700;font-size:0.72rem;cursor:pointer;color:#333">\uD83D\uDCCA Full Calculation Breakdown</summary>';
  r+='<table style="width:100%;border-collapse:collapse;font-size:0.62rem;margin-top:6px">';
  [['Room',L+'m \u00D7 '+W+'m \u00D7 '+H+'m','Input'],['Floor Area',floorArea.toFixed(1)+' m\u00B2','L\u00D7W'],
   ['Mount Height (Hm)',hm.toFixed(2)+'m','H-WP'],['Room Index (K)',RI.toFixed(3),'(L\u00D7W)/(Hm\u00D7(L+W))'],
   ['Floor Index',floorIndex.toFixed(3),'Same as RI per IS 3646'],
   ['RCR',RCR.toFixed(2),'5\u00D7Hm(L+W)/(L\u00D7W)'],['CU',CU.toFixed(3),'IES lookup'],
   ['MF',MF,'Maintenance'],['Total \u03A6',totalLm.toLocaleString()+' lm',nFix+' fixtures'],
   ['Avg Lux','<b>'+avgLux+' lx</b>','(n\u00D7\u03A6\u00D7CU\u00D7MF)/A'],
   ['Orientation',oriKey,'Mult: \u00D7'+ori.mult],
   ['Blinds/Treatment',blindKey,'T='+blind.factor],
   ['Ext. Illuminance',extIllum+' lux','At facade'],
   ['Daylight','+'+daylightLux+' lx','DF='+((dayDF*100).toFixed(1))+'% \u00D7 Ext \u00D7 Orient'],
   ['Effective','<b style="color:'+statusCol+'">'+effectiveLux+' lx</b>','Final'],
   ['LPD',lpd.toFixed(1)+' W/m\u00B2','ECBC: 9-12 W/m\u00B2'],
   ['Fixtures Needed',nRequired,'For '+reqLux+' lux']
  ].forEach(function(row,i){
    r+='<tr style="background:'+(i%2?'#f8f8f8':'#fff')+'"><td style="padding:3px 5px;border:1px solid #eee">'+row[0]+'</td><td style="padding:3px 5px;border:1px solid #eee;font-weight:600">'+row[1]+'</td><td style="padding:3px 5px;border:1px solid #eee;font-size:0.55rem;color:#888">'+row[2]+'</td></tr>';
  });
  r+='</table></details>';

  r+='<div style="font-size:0.52rem;color:#888;padding:4px;background:#fafafa;border-radius:3px">';
  r+='<b>References:</b> IS 3646 | NBC 2016 Pt.8 | IES HB-10 | ECBC 2017 | Developed by <b>MAARS TECH ENGINEERS</b></div>';

  document.getElementById('luxResults').style.display='block';
  document.getElementById('luxResults').innerHTML=r;

  // Store for PDF and lux map
  window._lastLuxResult={zone:document.getElementById('luxZoneId')?.value||'',
    label:selZone?.label||'Manual',L:L,W:W,H:H,WP:WP,floorArea:floorArea,hm:hm,RI:RI,RCR:RCR,
    rc:rc,rw:rw,rf:rf,effWallRef:effWallRef,CU:CU,MF:MF,glazRatio:glazRatio,
    totalLm:totalLm,nFix:nFix,avgLux:avgLux,effectiveLux:effectiveLux,
    minLux:minLux,maxLux:maxLux,uniformity:uniformity,daylightLux:daylightLux,
    reqLux:reqLux,status:excellent?'PASS':pass?'ADEQUATE':'FAIL',
    lpd:lpd,nRequired:nRequired,totalW:totalW,app:app,std:std};
  if(!window._luxZoneResults)window._luxZoneResults={};
  if(selZone)window._luxZoneResults[selZone.id]=window._lastLuxResult;

  // Auto-show lux distribution on canvas
  window._showLuxMap=true;draw();
}

function luxRC(label,value,col){
  return '<div style="background:#fff;padding:5px;border-radius:4px;text-align:center;border-left:3px solid '+col+'"><div style="font-size:0.5rem;color:#666">'+label+'</div><div style="font-size:0.85rem;font-weight:700;color:'+col+'">'+value+'</div></div>';
}

// CU lookup — interpolated from IES table
function getCU(RI,rc,rw,rf){
  var effR=rc*0.35+rw*0.35+rf*0.3;
  var riPts=[0.6,0.8,1.0,1.25,1.5,2.0,2.5,3.0,4.0,5.0];
  var cuPts=[0.28,0.35,0.42,0.49,0.55,0.62,0.68,0.72,0.78,0.82];
  var baseCU=0.85;
  for(var i=0;i<riPts.length-1;i++){
    if(RI>=riPts[i]&&RI<=riPts[i+1]){
      var t=(RI-riPts[i])/(riPts[i+1]-riPts[i]);
      baseCU=cuPts[i]+t*(cuPts[i+1]-cuPts[i]);break;
    }
  }
  if(RI<0.6)baseCU=0.28;
  if(RI>5.0)baseCU=0.85;
  var refAdj=1.0+(effR-0.40)*0.35;
  return Math.min(0.95,Math.max(0.15,baseCU*refAdj));
}

// ═══ LUX DISTRIBUTION VISUALIZATION ON CANVAS ═══
var _showLuxMap=false;

function toggleLuxDistribution(){
  _showLuxMap=!_showLuxMap;
  draw();
}
function showLuxOnLayout(){toggleLuxDistribution();}
function clearLuxDistribution(){_showLuxMap=false;draw();}

// Draw lux distribution circles — called from main draw() loop
// ═══ CCT (Color Temperature) to RGB — CIE-based Planckian locus approximation ═══
// Returns {r,g,b} for a given Kelvin value, used for realistic light shade visualization
function cctToRGB(kelvin){
  if(!kelvin||typeof kelvin!=='number')kelvin=4000;
  var t=kelvin/100;var r2,g2,b2;
  // Red
  if(t<=66){r2=255;}
  else{r2=329.698727446*Math.pow(t-60,-0.1332047592);r2=Math.min(255,Math.max(0,r2));}
  // Green
  if(t<=66){g2=99.4708025861*Math.log(t)-161.1195681661;}
  else{g2=288.1221695283*Math.pow(t-60,-0.0755148492);}
  g2=Math.min(255,Math.max(0,g2));
  // Blue
  if(t>=66){b2=255;}
  else if(t<=19){b2=0;}
  else{b2=138.5177312231*Math.log(t-10)-305.0447927307;b2=Math.min(255,Math.max(0,b2));}
  return {r:Math.round(r2),g:Math.round(g2),b:Math.round(b2)};
}

// Parse CCT string from LIGHT_DB (e.g. '4000K', '3000K/4000K', 'Tunable 3000-6500K') → numeric Kelvin
function parseCCT(cctStr){
  if(!cctStr||typeof cctStr!=='string')return 4000;
  // Extract first numeric value
  var m=cctStr.match(/(\d{4,5})/);
  if(m)return parseInt(m[1]);
  // Special cases
  if(cctStr.toLowerCase().indexOf('warm')>=0)return 2700;
  if(cctStr.toLowerCase().indexOf('cool')>=0)return 6500;
  if(cctStr.toLowerCase().indexOf('green')>=0)return 5500; // Green exit signs — neutral daylight
  return 4000;
}

function drawLuxDistribution(){
  if(!_showLuxMap)return;
  var res=window._lastLuxResult;
  if(!res)return;
  var zn=selZone||ZONES.find(function(z){return z.id==res.zone;});

  // Get light positions in zone WITH CCT info
  var lights=[];
  EL_SOCKETS.forEach(function(s){
    var info=LIGHT_DB[s.skType];
    if(!info)return;
    if(zn&&!ptInPoly(s.x,s.y,zn.pts))return;
    var kv=parseCCT(info.cct||'4000K');
    var rgb=cctToRGB(kv);
    lights.push({x:s.x,y:s.y,lm:info.lm,beam:info.beam||90,watts:info.watts,
      cctK:kv,cctStr:info.cct||'4000K',r:rgb.r,g:rgb.g,b:rgb.b,name:info.name||s.skType});
  });
  if(!lights.length)return;

  var hm=res.hm||2.25;
  var hmPx=hm*ppm;
  var CU=res.CU||0.5;
  var MF=res.MF||0.7;

  cx.save();

  // Clip to zone boundary if available
  if(zn&&zn.pts.length>=3){
    cx.beginPath();
    cx.moveTo(zn.pts[0].x,zn.pts[0].y);
    for(var k=1;k<zn.pts.length;k++)cx.lineTo(zn.pts[k].x,zn.pts[k].y);
    cx.closePath();cx.clip();
  }

  // For each light, draw expanding lux circles using its CCT color
  lights.forEach(function(lt){
    var halfBeam=(lt.beam||90)/2*Math.PI/180;
    var spreadRadius=hmPx*Math.tan(halfBeam);
    var maxLux=lt.lm*CU*MF/(Math.PI*Math.pow(hm,2));

    // CCT-based RGBA colors — warm fixtures are amber/orange, cool fixtures are blue-white
    var R=lt.r,G=lt.g,B=lt.b;

    // Draw radial gradient from center (bright CCT color) to edge (transparent)
    var grad=cx.createRadialGradient(lt.x,lt.y,0,lt.x,lt.y,Math.max(spreadRadius,6/zm));
    grad.addColorStop(0,'rgba('+R+','+G+','+B+',0.45)');
    grad.addColorStop(0.15,'rgba('+R+','+G+','+B+',0.35)');
    grad.addColorStop(0.35,'rgba('+R+','+G+','+B+',0.22)');
    grad.addColorStop(0.60,'rgba('+R+','+G+','+B+',0.12)');
    grad.addColorStop(0.85,'rgba('+R+','+G+','+B+',0.05)');
    grad.addColorStop(1.0,'rgba('+R+','+G+','+B+',0)');

    cx.beginPath();cx.arc(lt.x,lt.y,Math.max(spreadRadius,6/zm),0,Math.PI*2);
    cx.fillStyle=grad;cx.fill();

    // Draw 5 concentric ring outlines with CCT tint
    var ringAlphas=[0.35,0.25,0.18,0.10,0.05];
    var ringRadii=[0.15,0.35,0.55,0.80,1.0];
    for(var li=ringRadii.length-1;li>=0;li--){
      var rad=spreadRadius*ringRadii[li];
      cx.beginPath();cx.arc(lt.x,lt.y,Math.max(rad,3/zm),0,Math.PI*2);
      cx.fillStyle='rgba('+R+','+G+','+B+','+ringAlphas[li]+')';cx.fill();
    }

    // Dashed circle outlines at 50% and 100% spread — use CCT-tinted stroke
    cx.setLineDash([4/zm,3/zm]);cx.lineWidth=0.7/zm;
    cx.strokeStyle='rgba('+R+','+G+','+B+',0.5)';
    [spreadRadius*0.55,spreadRadius].forEach(function(rad){
      cx.beginPath();cx.arc(lt.x,lt.y,Math.max(rad,3/zm),0,Math.PI*2);cx.stroke();
    });
    cx.setLineDash([]);

    // Lux value labels
    cx.textAlign='center';cx.textBaseline='middle';
    // Peak lux at center
    cx.fillStyle='rgba('+Math.min(R,180)+','+Math.max(G-80,0)+',0,0.9)';
    cx.font='bold '+fsPx(10)+'px JetBrains Mono';
    cx.fillText(Math.round(maxLux)+' lx',lt.x,lt.y-13/zm);
    // CCT label under peak
    cx.fillStyle='rgba(0,0,0,0.55)';cx.font=fsPx(7)+'px JetBrains Mono';
    cx.fillText(lt.cctStr,lt.x,lt.y-4/zm);

    // 50% ring lux
    if(spreadRadius*0.55>15/zm){
      cx.fillStyle='rgba(0,0,0,0.4)';cx.font=fsPx(7)+'px JetBrains Mono';
      cx.fillText(Math.round(maxLux*0.5)+' lx',lt.x+spreadRadius*0.55*0.7,lt.y-spreadRadius*0.55*0.7);
    }
    // 10% edge lux
    if(spreadRadius>30/zm){
      cx.fillStyle='rgba(0,0,0,0.3)';cx.font=fsPx(7)+'px JetBrains Mono';
      cx.fillText(Math.round(maxLux*0.1)+' lx',lt.x+spreadRadius*0.9,lt.y-spreadRadius*0.15);
    }
  });

  // ═══ CCT COLOR LEGEND (bottom-left of zone) ═══
  if(zn){
    // Collect unique CCTs in zone
    var cctMap={};
    lights.forEach(function(lt){
      if(!cctMap[lt.cctK])cctMap[lt.cctK]={k:lt.cctK,str:lt.cctStr,r:lt.r,g:lt.g,b:lt.b,count:0};
      cctMap[lt.cctK].count++;
    });
    var cctList=Object.values(cctMap).sort(function(a,b){return a.k-b.k;});

    // Draw legend box
    var legX=zn.cx-60/zm,legY=zn.cy+50/zm;
    var legW=120/zm,legH=(18+cctList.length*14)/zm;
    cx.fillStyle='rgba(255,255,255,0.88)';
    cx.strokeStyle='rgba(0,0,0,0.2)';cx.lineWidth=lwMed();
    cx.beginPath();
    var rx=3/zm;
    cx.moveTo(legX+rx,legY);cx.lineTo(legX+legW-rx,legY);cx.arcTo(legX+legW,legY,legX+legW,legY+rx,rx);
    cx.lineTo(legX+legW,legY+legH-rx);cx.arcTo(legX+legW,legY+legH,legX+legW-rx,legY+legH,rx);
    cx.lineTo(legX+rx,legY+legH);cx.arcTo(legX,legY+legH,legX,legY+legH-rx,rx);
    cx.lineTo(legX,legY+rx);cx.arcTo(legX,legY,legX+rx,legY,rx);cx.closePath();
    cx.fill();cx.stroke();

    cx.fillStyle='rgba(0,0,0,0.7)';cx.font='bold '+fsPx(8)+'px Outfit';cx.textAlign='left';
    cx.fillText('CCT Colors',legX+4/zm,legY+10/zm);

    cctList.forEach(function(c,ci){
      var ry=legY+(16+ci*14)/zm;
      // Color swatch circle
      cx.beginPath();cx.arc(legX+10/zm,ry,4.5/zm,0,Math.PI*2);
      cx.fillStyle='rgb('+c.r+','+c.g+','+c.b+')';cx.fill();
      cx.strokeStyle='rgba(0,0,0,0.3)';cx.lineWidth=lwThin();cx.stroke();
      // Text
      cx.fillStyle='rgba(0,0,0,0.65)';cx.font=fsPx(7)+'px JetBrains Mono';cx.textAlign='left';
      cx.fillText(c.str+' ('+c.count+'×)',legX+18/zm,ry+1/zm);
    });
  }

  // Draw average lux label in zone center
  if(zn){
    // Background pill for readability
    cx.fillStyle='rgba(255,255,255,0.8)';
    var txtW=120/zm,txtH=42/zm;
    cx.beginPath();
    var px=zn.cx-txtW/2,py=zn.cy-txtH/2;
    var cr=6/zm;
    cx.moveTo(px+cr,py);cx.lineTo(px+txtW-cr,py);cx.arcTo(px+txtW,py,px+txtW,py+cr,cr);
    cx.lineTo(px+txtW,py+txtH-cr);cx.arcTo(px+txtW,py+txtH,px+txtW-cr,py+txtH,cr);
    cx.lineTo(px+cr,py+txtH);cx.arcTo(px,py+txtH,px,py+txtH-cr,cr);
    cx.lineTo(px,py+cr);cx.arcTo(px,py,px+cr,py,cr);cx.closePath();cx.fill();
    cx.strokeStyle='rgba(0,0,0,0.12)';cx.lineWidth=lwMed();cx.stroke();

    cx.fillStyle='rgba(27,94,32,0.9)';cx.font='bold '+fsPx(13,7,20)+'px Outfit';
    cx.textAlign='center';cx.textBaseline='middle';
    cx.fillText('Avg: '+res.effectiveLux+' lx',zn.cx,zn.cy-8/zm);
    cx.font=fsPx(9)+'px Outfit';cx.fillStyle='rgba(0,0,0,0.5)';
    cx.fillText('Req: '+res.reqLux+' lx | '+res.app,zn.cx,zn.cy+4/zm);
    var stCol=res.status==='PASS'?'rgba(46,125,50,0.8)':res.status==='ADEQUATE'?'rgba(230,81,0,0.8)':'rgba(198,40,40,0.8)';
    cx.fillStyle=stCol;cx.font='bold '+fsPx(9)+'px Outfit';
    cx.fillText(res.status==='PASS'?'\u2705 PASS':res.status==='ADEQUATE'?'\u26A0 ADEQUATE':'\u274C FAIL',zn.cx,zn.cy+15/zm);
  }

  cx.restore();
}

// ═══ CALCULATE ALL ZONES ═══
function calculateLuxAllZones(){
  if(!ZONES.length){
    document.getElementById('luxAllZonesResults').innerHTML='<div style="color:#C62828;padding:8px">\u26A0 No zones defined on canvas.</div>';
    document.getElementById('luxAllZonesResults').style.display='block';return;
  }
  var MF=parseFloat(document.getElementById('luxMF').value)||0.70;
  var rc=parseFloat(document.getElementById('luxRefCeil').value)||0.80;
  var rw=parseFloat(document.getElementById('luxRefWall').value)||0.50;
  var rf=parseFloat(document.getElementById('luxRefFloor').value)||0.20;
  var H=parseFloat(document.getElementById('luxRoomH').value)||3;
  var WP=parseFloat(document.getElementById('luxWorkPlane').value)||0.75;
  var hm=H-WP;
  var app=document.getElementById('luxApplication').value;
  var reqLux=parseFloat(document.getElementById('luxRequired').value)||500;
  var std=LUX_STANDARDS[app]||{min:300,rec:500,max:750};
  if(!window._luxZoneResults)window._luxZoneResults={};

  var r='<div style="font-weight:700;font-size:0.8rem;color:#1565C0;margin-bottom:8px;border-bottom:2px solid #1565C0;padding-bottom:4px">\uD83D\uDCCA All Zones \u2014 Lux Summary</div>';
  r+='<table style="width:100%;border-collapse:collapse;font-size:0.62rem;margin-bottom:8px">';
  r+='<thead style="background:#1565C0;color:#fff"><tr>';
  ['Zone','Area m\u00B2','Fix','Total lm','RI','CU','\u03C1c','\u03C1w','\u03C1f','Avg Lux','Req','Status','LPD'].forEach(function(th){
    r+='<th style="padding:4px;border:1px solid rgba(255,255,255,0.2)">'+th+'</th>';});
  r+='</tr></thead><tbody>';

  ZONES.forEach(function(zn){
    var surf=detectZoneSurfaces(zn);
    var mnx=1e9,mny=1e9,mxx=-1e9,mxy=-1e9;
    zn.pts.forEach(function(p){if(p.x<mnx)mnx=p.x;if(p.y<mny)mny=p.y;if(p.x>mxx)mxx=p.x;if(p.y>mxy)mxy=p.y;});
    var zL=(mxx-mnx)/ppm,zW=(mxy-mny)/ppm;
    var fa=zn.m2||zL*zW;
    var totalLm=0,totalW=0,nFix=0;
    EL_SOCKETS.forEach(function(s){
      var info=LIGHT_DB[s.skType];
      if(info&&ptInPoly(s.x,s.y,zn.pts)){nFix++;totalLm+=info.lm;totalW+=info.watts;}
    });
    var useRc=surf.ceilings.length?surf.avgCeilRef:rc;
    var useRw=surf.walls.length?surf.avgWallRef:rw;
    var useRf=surf.floors.length?surf.avgFloorRef:rf;
    var RI=fa/(hm*(zL+zW));
    var CU=getCU(RI,useRc,useRw,useRf);
    var avgLux=fa>0?Math.round((totalLm*CU*MF)/fa):0;
    var lpd=fa>0?totalW/fa:0;
    var pass=avgLux>=std.min;var exc=avgLux>=std.rec;
    var bg=exc?'#E8F5E9':pass?'#FFF8E1':'#FFEBEE';

    window._luxZoneResults[zn.id]={zone:zn.id,label:zn.label||'Zone',L:zL,W:zW,H:H,WP:WP,
      floorArea:fa,hm:hm,RI:RI,CU:CU,MF:MF,rc:useRc,rw:useRw,rf:useRf,
      totalLm:totalLm,nFix:nFix,avgLux:avgLux,effectiveLux:avgLux,
      reqLux:reqLux,status:exc?'PASS':pass?'ADEQUATE':'FAIL',
      lpd:lpd,totalW:totalW,app:app,std:std};

    r+='<tr style="background:'+bg+'">';
    r+='<td style="padding:3px;border:1px solid #eee;font-weight:600">'+(zn.label||'Zone')+'</td>';
    r+='<td style="padding:3px;border:1px solid #eee;text-align:center">'+fa.toFixed(1)+'</td>';
    r+='<td style="padding:3px;border:1px solid #eee;text-align:center;font-weight:700">'+nFix+'</td>';
    r+='<td style="padding:3px;border:1px solid #eee;text-align:center">'+totalLm.toLocaleString()+'</td>';
    r+='<td style="padding:3px;border:1px solid #eee;text-align:center">'+RI.toFixed(2)+'</td>';
    r+='<td style="padding:3px;border:1px solid #eee;text-align:center">'+CU.toFixed(3)+'</td>';
    r+='<td style="padding:3px;border:1px solid #eee;text-align:center">'+useRc.toFixed(2)+'</td>';
    r+='<td style="padding:3px;border:1px solid #eee;text-align:center">'+useRw.toFixed(2)+'</td>';
    r+='<td style="padding:3px;border:1px solid #eee;text-align:center">'+useRf.toFixed(2)+'</td>';
    r+='<td style="padding:3px;border:1px solid #eee;text-align:center;font-weight:700;color:'+(exc?'#2E7D32':pass?'#E65100':'#C62828')+'">'+avgLux+'</td>';
    r+='<td style="padding:3px;border:1px solid #eee;text-align:center">'+reqLux+'</td>';
    r+='<td style="padding:3px;border:1px solid #eee;text-align:center;font-weight:700;color:'+(exc?'#2E7D32':pass?'#E65100':'#C62828')+'">'+(exc?'\u2705':pass?'\u26A0':'\u274C')+'</td>';
    r+='<td style="padding:3px;border:1px solid #eee;text-align:center">'+lpd.toFixed(1)+'</td></tr>';
  });
  r+='</tbody></table>';
  document.getElementById('luxAllZonesResults').innerHTML=r;
  document.getElementById('luxAllZonesResults').style.display='block';
}

// ═══ EXPORT LUX PDF ═══
function exportLuxPDF(){
  if(!window._luxZoneResults||!Object.keys(window._luxZoneResults).length)calculateLuxAllZones();
  var results=window._luxZoneResults||{};var keys=Object.keys(results);
  if(!keys.length){alert('No lux calculations to export.');return;}

  var w=window.open('','_blank','width=900,height=700');
  w.document.write('<html><head><title>Lux Calculation Report</title><style>');
  w.document.write('body{font-family:Arial,sans-serif;padding:20px;font-size:10pt;color:#333}');
  w.document.write('h1{color:#1B5E20;font-size:16pt;border-bottom:3px solid #2E7D32;padding-bottom:8px}');
  w.document.write('h2{color:#1565C0;font-size:12pt;margin-top:20px}');
  w.document.write('table{width:100%;border-collapse:collapse;font-size:8.5pt;margin-bottom:15px}');
  w.document.write('th{background:#2E7D32;color:#fff;padding:5px;border:1px solid #1B5E20;text-align:left}');
  w.document.write('td{padding:4px 5px;border:1px solid #ccc}tr:nth-child(even){background:#f5f5f5}');
  w.document.write('.pass{color:#2E7D32;font-weight:bold}.fail{color:#C62828;font-weight:bold}.adeq{color:#E65100;font-weight:bold}');
  w.document.write('.footer{margin-top:30px;border-top:2px solid #2E7D32;padding-top:10px;font-size:8pt;color:#666}');
  w.document.write('</style></head><body>');
  w.document.write('<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:15px">');
  w.document.write('<div><h1>\uD83D\uDCA1 Illumination / Lux Level Calculation Report</h1>');
  w.document.write('<p style="color:#666;font-size:9pt">Zonal Cavity Method | Surface-Detected Reflectances | IS 3646 / IES HB-10</p></div>');
  w.document.write('<div style="text-align:right;font-size:8pt"><b>MAARS TECH ENGINEERS</b><br>116, Damji Shamji Udhyog Bhavan<br>Veera Desai Road, Andheri (W), Mumbai 400 053<br>M: +91-9820414503 / +91-7977849838<br>Date: '+new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})+'</div></div>');

  w.document.write('<h2>\uD83D\uDCCA Zone Summary with Detected Surface Reflectances</h2>');
  w.document.write('<table><thead><tr>');
  ['Sr','Zone','Application','Area','Fix','Lumens','Watts','\u03C1c','\u03C1w','\u03C1f','RI','CU','MF','Avg Lux','Req','Status','LPD'].forEach(function(th){w.document.write('<th>'+th+'</th>');});
  w.document.write('</tr></thead><tbody>');
  var sr=0;
  keys.forEach(function(k){var r2=results[k];sr++;
    var cls=r2.status==='PASS'?'pass':r2.status==='ADEQUATE'?'adeq':'fail';
    w.document.write('<tr><td>'+sr+'</td><td><b>'+r2.label+'</b></td><td>'+r2.app+'</td>');
    w.document.write('<td>'+r2.floorArea.toFixed(1)+'</td><td>'+r2.nFix+'</td>');
    w.document.write('<td>'+r2.totalLm.toLocaleString()+'</td><td>'+r2.totalW.toFixed(0)+'</td>');
    w.document.write('<td>'+r2.rc.toFixed(2)+'</td><td>'+r2.rw.toFixed(2)+'</td><td>'+r2.rf.toFixed(2)+'</td>');
    w.document.write('<td>'+r2.RI.toFixed(2)+'</td><td>'+r2.CU.toFixed(3)+'</td><td>'+r2.MF+'</td>');
    w.document.write('<td class="'+cls+'">'+r2.avgLux+'</td><td>'+r2.reqLux+'</td>');
    w.document.write('<td class="'+cls+'">'+r2.status+'</td><td>'+r2.lpd.toFixed(1)+'</td></tr>');});
  w.document.write('</tbody></table>');

  w.document.write('<h2>\uD83D\uDCA1 Fixture Schedule</h2><table><thead><tr>');
  ['Sr','Tag','Type','Name','W','lm','CCT','Beam\u00B0','CRI','IP','Mount','Elev','Zone'].forEach(function(th){w.document.write('<th>'+th+'</th>');});
  w.document.write('</tr></thead><tbody>');
  var fsr2=0;
  EL_SOCKETS.forEach(function(s){var info=LIGHT_DB[s.skType];if(!info)return;fsr2++;
    var inZone='\u2014';ZONES.forEach(function(z){if(ptInPoly(s.x,s.y,z.pts))inZone=z.label||'Zone';});
    w.document.write('<tr><td>'+fsr2+'</td><td>'+s.tag+'</td><td>'+info.type+'</td><td>'+info.name+'</td>');
    w.document.write('<td>'+info.watts+'</td><td>'+info.lm+'</td><td>'+(info.cct||'\u2014')+'</td>');
    w.document.write('<td>'+(info.beam||'\u2014')+'</td><td>'+(info.cri||'\u2014')+'</td><td>'+(info.ip||'\u2014')+'</td>');
    w.document.write('<td>'+(info.mount||'\u2014')+'</td><td>'+(s.elev_mm||info.elev||'\u2014')+'mm</td>');
    w.document.write('<td>'+inZone+'</td></tr>');});
  w.document.write('</tbody></table>');

  w.document.write('<h2>\uD83D\uDCDD Method & References</h2>');
  w.document.write('<p style="font-size:8.5pt"><b>Method:</b> Zonal Cavity (E = n\u00D7\u03A6\u00D7CU\u00D7MF / A) with auto-detected surface reflectances from layout materials and colors.</p>');
  w.document.write('<p style="font-size:8.5pt"><b>Room Index:</b> K = (L\u00D7W) / [Hm\u00D7(L+W)] | <b>Reflectance Source:</b> Derived from ARCH_WALLS, ARCH_FLOORS, ARCH_CEILINGS, ARCH_PAINT material colors.</p>');
  w.document.write('<p style="font-size:8.5pt"><b>References:</b> IS 3646 (Interior Illumination) | IS 1944 (Road Lighting) | NBC 2016 Pt.8 | IES HB-10 | ECBC 2017</p>');
  w.document.write('<div class="footer"><b>MAARS TECH ENGINEERS</b> | 116, Damji Shamji Udhyog Bhavan, Veera Desai Road, Andheri (W), Mumbai 400 053 | M: +91-9820414503, +91-7977849838<br>Generated: '+new Date().toLocaleString('en-IN')+' | MEP Design Suite V9.22</div>');
  w.document.write('</body></html>');w.document.close();
  setTimeout(function(){w.print();},500);
}


// ═══ CONDUIT FITTING PICKER ═══
function showConduitFitPicker(){
var existing=document.getElementById('conduitFitPop');if(existing)existing.remove();
var m=document.createElement('div');m.id='conduitFitPop';
m.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #795548;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;width:480px;max-height:80vh;overflow-y:auto;';
var h='<div style="background:linear-gradient(135deg,#795548,#5D4037);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;z-index:1">';
h+='<span style="font-weight:700;font-size:0.85rem">⌐ Conduit Fittings & Accessories (IS 9537)</span>';
h+='<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-weight:700">✕</button></div>';
h+='<div style="padding:12px">';
// Group fittings by type
var groups={};
Object.keys(CONDUIT_FIT_DB).forEach(function(k){
var f=CONDUIT_FIT_DB[k];
var grp=f.type||'other';
if(!groups[grp])groups[grp]=[];
groups[grp].push({key:k,info:f});
});
var grpLabels={bend:'🔄 Bends',tee:'⊤ Tees',coupler:'═ Couplers/Connectors',saddle:'⌢ Saddle Clips',
junction:'□ Junction Boxes',adaptor:'⊳ Adaptors',connector:'⊢ Box Connectors',bush:'⊙ Bushings',
fanhook:'⊛ Fan Hook',circularbox:'○ Circular Boxes'};
Object.keys(groups).forEach(function(grp){
h+='<div style="margin-bottom:10px"><div style="font-weight:700;font-size:0.75rem;color:#5D4037;border-bottom:1px solid #D7CCC8;padding-bottom:3px;margin-bottom:6px">'+(grpLabels[grp]||grp)+'</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">';
groups[grp].forEach(function(item){
h+='<button onclick="placeConduitFitting(\''+item.key+'\');document.getElementById(\'conduitFitPop\').remove()" style="padding:6px 8px;text-align:left;border:1px solid #BCAAA4;border-radius:4px;background:#EFEBE9;cursor:pointer;font-size:0.65rem;font-family:Outfit">';
h+='<span style="font-weight:700;color:#5D4037">'+item.info.sym+' '+item.info.name+'</span>';
if(item.info.dn)h+='<br><span style="color:#888;font-size:0.55rem">DN'+item.info.dn+' '+item.info.material+'</span>';
h+='</button>';
});
h+='</div></div>';
});
h+='</div>';
m.innerHTML=h;document.body.appendChild(m);
}
function placeConduitFitting(fitKey){
cancelAllModes();
var info=CONDUIT_FIT_DB[fitKey];if(!info)return;
var existing=document.getElementById('cfPlacePop');if(existing)existing.remove();
var pop=document.createElement('div');pop.id='cfPlacePop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #546E7A;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:340px;';
var h='<div style="background:#546E7A;color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;font-weight:700;font-size:0.85rem">\u231F '+info.name+'</div>';
h+='<div style="padding:12px">';
h+='<div style="font-size:0.65rem;color:#666;margin-bottom:8px">Size: '+(info.size||'\u2014')+' | Material: '+(info.material||'\u2014')+'</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px">';
h+='<div><label style="font-size:0.7rem;font-weight:600">Qty:</label>';
h+='<input id="cfQty" type="number" value="1" min="1" max="50" style="width:100%;padding:4px;font-size:0.8rem;border:1px solid #546E7A;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600">Elevation (mm):</label>';
h+='<input id="cfElev" type="number" value="2700" min="0" max="30000" step="50" style="width:100%;padding:4px;font-size:0.8rem;border:1px solid #546E7A;border-radius:4px"></div>';
h+='</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px">';
h+='<div><label style="font-size:0.7rem;font-weight:600">Spacing (mm):</label>';
h+='<input id="cfSpacing" type="number" value="1500" min="100" max="10000" step="100" style="width:100%;padding:4px;font-size:0.8rem;border:1px solid #546E7A;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600">Direction:</label>';
h+='<select id="cfDir" style="width:100%;padding:4px;font-size:0.8rem;border:1px solid #546E7A;border-radius:4px"><option value="right">\u2192 Right</option><option value="down">\u2193 Down</option><option value="left">\u2190 Left</option><option value="up">\u2191 Up</option></select></div>';
h+='</div>';
h+='<div style="font-size:0.55rem;color:#888;margin-bottom:8px">Qty=1: click one at a time | Qty>1: straight line at once</div>';
h+='<div style="display:flex;gap:6px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'cfPlacePop\').remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
h+='<button onclick="confirmPlaceCondFit(\''+fitKey+'\')" style="padding:5px 14px;background:#546E7A;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">\u231F Place</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}
function confirmPlaceCondFit(fitKey){
var info=CONDUIT_FIT_DB[fitKey];if(!info)return;
var qty=parseInt(document.getElementById('cfQty')?.value)||1;
var elev=parseInt(document.getElementById('cfElev')?.value)||2700;
var spacing=parseInt(document.getElementById('cfSpacing')?.value)||1500;
var dir=document.getElementById('cfDir')?.value||'right';
document.getElementById('cfPlacePop')?.remove();
tool={t:'elec_condfit',s:fitKey,placeQty:qty,placeElev:elev,placeSpacing:spacing,placeDir:dir};
var qtyMsg=qty>1?' \u00D7'+qty+' ('+dir+', '+spacing+'mm)':'';
document.getElementById('cMode').textContent='\u231F Click to place '+info.name+qtyMsg+' EL:'+elev+'mm \u2014 ESC cancel';
}

// Stretchable linear light — adjust length on placed fixture
function stretchLinearLight(socketId,newLenMM){
var sk=EL_SOCKETS.find(function(s){return s.id===socketId;});
if(!sk)return;
var info=LIGHT_DB[sk.skType];
if(!info||!info.stretchable)return;
sk._customLen=newLenMM;
// Recalculate wattage based on W/m
var newWatts=Math.round(info.wpm*(newLenMM/1000));
sk.watts=newWatts;
// Check internal loop threshold
if(info.loopAt>0&&newLenMM>=info.loopAt){
  sk._internalLoop=true;
}
draw();
document.getElementById('cMode').textContent='📏 Linear stretched to '+newLenMM+'mm → '+newWatts+'W'+(sk._internalLoop?' (Internal Loop)':'');
}

// Context menu stretch popup
function ctxStretchLinear(){
hideCtx();
var sk=window._ctxElecSocket||window._ctxElSock;if(!sk)return;
var info=LIGHT_DB[sk.skType];if(!info||!info.stretchable)return;
var existing=document.getElementById('stretchPop');if(existing)existing.remove();
var pop=document.createElement('div');pop.id='stretchPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #FF6F00;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:360px;';
var curLen=sk._customLen||info.len||1200;
var curWatts=sk.watts;
var h='<div style="background:#FF6F00;color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.85rem">📏 Stretch: '+info.name+'</span>';
h+='<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-weight:700">✕</button></div>';
h+='<div style="padding:14px">';
h+='<div style="margin-bottom:8px"><label style="font-size:0.75rem;font-weight:600">Length (mm):</label>';
h+='<input id="stretchLen" type="number" value="'+curLen+'" min="300" max="6000" step="100" style="width:100%;padding:6px;border:2px solid #FF6F00;border-radius:4px;font-size:0.85rem;margin-top:4px" oninput="updateStretchPreview()"></div>';
h+='<div style="margin-bottom:8px"><input id="stretchSlider" type="range" min="300" max="6000" step="100" value="'+curLen+'" style="width:100%" oninput="document.getElementById(\'stretchLen\').value=this.value;updateStretchPreview()"></div>';
h+='<div id="stretchPreview" style="background:#FFF3E0;padding:8px;border-radius:4px;font-size:0.72rem;margin-bottom:10px">';
h+='Length: <strong>'+curLen+'mm</strong> | Watts: <strong>'+curWatts+'W</strong> | W/m: '+info.wpm;
if(info.loopAt>0)h+=' | Loop at: '+info.loopAt+'mm';
h+='</div>';
// Quick presets
h+='<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px">';
[600,900,1200,1500,1800,2400,3000,3600,4800,6000].forEach(function(l){
  h+='<button onclick="document.getElementById(\'stretchLen\').value='+l+';document.getElementById(\'stretchSlider\').value='+l+';updateStretchPreview()" style="padding:3px 8px;font-size:0.6rem;border:1px solid #FF6F00;border-radius:3px;cursor:pointer;'+(l===curLen?'background:#FF6F00;color:#fff':'background:#fff;color:#FF6F00')+'">'+l+'</button>';
});
h+='</div>';
h+='<div style="display:flex;gap:6px;justify-content:flex-end">';
h+='<button onclick="this.parentElement.parentElement.parentElement.remove()" style="padding:6px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
h+='<button onclick="applyStretch()" style="padding:6px 14px;background:#FF6F00;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">📏 Apply Stretch</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}
function updateStretchPreview(){
var sk=window._ctxElecSocket||window._ctxElSock;if(!sk)return;
var info=LIGHT_DB[sk.skType];if(!info)return;
var len=parseInt(document.getElementById('stretchLen').value)||1200;
var watts=Math.round(info.wpm*(len/1000));
var isLoop=info.loopAt>0&&len>=info.loopAt;
var el=document.getElementById('stretchPreview');
if(el)el.innerHTML='Length: <strong>'+len+'mm</strong> | Watts: <strong>'+watts+'W</strong> | W/m: '+info.wpm+(isLoop?' | <span style="color:#9C27B0;font-weight:700">INTERNAL LOOP</span>':'');
}
function applyStretch(){
var sk=window._ctxElecSocket||window._ctxElSock;if(!sk)return;
var len=parseInt(document.getElementById('stretchLen').value)||1200;
stretchLinearLight(sk.id,len);
document.getElementById('stretchPop')?.remove();
}

// ═══ ELEVATION EDIT for Electrical Sockets/Lights/DBs ═══
function ctxEditElecElev(){
hideCtx();
var sk=window._ctxElecSocket||window._ctxElSock;if(!sk)return;
var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType]||{};
var curElev=sk.elev_mm||300;
var existing=document.getElementById('elevEditPop');if(existing)existing.remove();
var pop=document.createElement('div');pop.id='elevEditPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #0D47A1;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:340px;';
var h='<div style="background:#0D47A1;color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.85rem">📐 Edit Elevation: '+(info.name||sk.tag)+'</span>';
h+='<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-weight:700">✕</button></div>';
h+='<div style="padding:14px">';
h+='<div style="margin-bottom:8px"><label style="font-size:0.75rem;font-weight:600">Elevation from FFL (mm):</label>';
h+='<input id="elevEditVal" type="number" value="'+curElev+'" min="0" max="30000" step="50" style="width:100%;padding:6px;border:2px solid #0D47A1;border-radius:4px;font-size:0.85rem;margin-top:4px"></div>';
// Quick presets
h+='<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px">';
var presets=[{l:'Floor',v:0},{l:'Socket 300',v:300},{l:'Desktop 750',v:750},{l:'Switch 1200',v:1200},
{l:'AC 2100',v:2100},{l:'Fan 2700',v:2700},{l:'Ceil 2700',v:2700},{l:'High 3000',v:3000},{l:'HighBay 6000',v:6000}];
presets.forEach(function(pr){
h+='<button onclick="document.getElementById(\'elevEditVal\').value='+pr.v+'" style="padding:3px 8px;font-size:0.6rem;border:1px solid #0D47A1;border-radius:3px;cursor:pointer;'+(pr.v===curElev?'background:#0D47A1;color:#fff':'background:#E3F2FD;color:#0D47A1')+'">'+pr.l+'</button>';
});
h+='</div>';
h+='<div style="display:flex;gap:6px;justify-content:flex-end">';
h+='<button onclick="this.parentElement.parentElement.parentElement.remove()" style="padding:6px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
h+='<button onclick="applyElecElev()" style="padding:6px 14px;background:#0D47A1;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">📐 Apply</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
}
function applyElecElev(){
var sk=window._ctxElecSocket||window._ctxElSock;if(!sk)return;
svU();
sk.elev_mm=parseInt(document.getElementById('elevEditVal').value)||300;
draw();
document.getElementById('cMode').textContent='📐 '+sk.tag+' elevation set to '+sk.elev_mm+'mm';
document.getElementById('elevEditPop')?.remove();
}

// ═══ POLAR ARRAY COPY for Electrical Sockets/Lights ═══
function ctxPolarArrayElSocket(){
hideCtx();
var sk=window._ctxElecSocket||window._ctxElSock;if(!sk)return;
var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType]||{name:sk.skType};
var existing=document.getElementById('polarArrayPop');if(existing)existing.remove();
var pop=document.createElement('div');pop.id='polarArrayPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #6A1B9A;border-radius:10px;padding:0;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit;min-width:380px;';
var h='<div style="background:linear-gradient(135deg,#6A1B9A,#8E24AA);color:#fff;padding:10px 14px;border-radius:10px 10px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.85rem">🔄 Polar Array: '+info.name+'</span>';
h+='<button onclick="this.parentElement.parentElement.remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:4px;padding:3px 8px;cursor:pointer;font-weight:700">✕</button></div>';
h+='<div style="padding:14px">';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
h+='<div><label style="font-size:0.7rem;font-weight:600;color:#6A1B9A">Total Items (incl. source):</label>';
h+='<input id="polCount" type="number" value="6" min="2" max="36" style="width:100%;padding:5px;font-size:0.8rem;border:2px solid #6A1B9A;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600;color:#E65100">Radius (mm):</label>';
h+='<input id="polRadius" type="number" value="2000" min="200" max="20000" step="100" style="width:100%;padding:5px;font-size:0.8rem;border:2px solid #E65100;border-radius:4px"></div></div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
h+='<div><label style="font-size:0.7rem;font-weight:600">Start Angle (°):</label>';
h+='<input id="polStartAngle" type="number" value="0" min="0" max="360" step="15" style="width:100%;padding:5px;font-size:0.8rem;border:1px solid #999;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:600">Sweep Angle (°):</label>';
h+='<select id="polSweep" style="width:100%;padding:5px;font-size:0.8rem;border:1px solid #999;border-radius:4px">';
h+='<option value="360">360° (Full Circle)</option><option value="270">270°</option><option value="180">180° (Semi)</option><option value="90">90° (Quarter)</option><option value="custom">Custom</option></select></div></div>';
h+='<div id="polCustomDiv" style="display:none;margin-bottom:10px"><label style="font-size:0.7rem;font-weight:600">Custom Sweep (°):</label>';
h+='<input id="polCustomSweep" type="number" value="120" min="10" max="360" step="5" style="width:120px;padding:5px;border:1px solid #6A1B9A;border-radius:4px"></div>';
h+='<div style="background:#F3E5F5;border-radius:6px;padding:8px;margin-bottom:10px;font-size:0.7rem" id="polPreview">6 items × R=2000mm × 360° = 60° spacing</div>';
h+='<div style="display:flex;gap:6px;justify-content:flex-end">';
h+='<button onclick="this.parentElement.parentElement.parentElement.remove()" style="padding:6px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
h+='<button onclick="previewPolarArray()" style="padding:6px 14px;background:#F3E5F5;color:#6A1B9A;border:2px solid #6A1B9A;border-radius:4px;cursor:pointer;font-weight:600;font-size:0.75rem">👁 Preview</button>';
h+='<button onclick="execPolarArraySocket()" style="padding:6px 14px;background:#6A1B9A;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">🔄 Create Array</button>';
h+='</div></div>';
pop.innerHTML=h;document.body.appendChild(pop);
document.getElementById('polSweep').addEventListener('change',function(){
document.getElementById('polCustomDiv').style.display=this.value==='custom'?'block':'none';updatePolPreview();});
['polCount','polRadius','polStartAngle','polCustomSweep'].forEach(function(id){
var el=document.getElementById(id);if(el)el.addEventListener('input',updatePolPreview);});
updatePolPreview();
}
function updatePolPreview(){
var count=parseInt(document.getElementById('polCount')?.value)||6;
var radius=parseInt(document.getElementById('polRadius')?.value)||2000;
var sweepSel=document.getElementById('polSweep')?.value||'360';
var sweep=sweepSel==='custom'?(parseInt(document.getElementById('polCustomSweep')?.value)||120):parseInt(sweepSel);
var spacing=(sweep/(sweep>=360?count:count-1)).toFixed(1);
var el=document.getElementById('polPreview');
if(el)el.innerHTML='<strong>'+count+'</strong> items × R=<strong>'+radius+'mm</strong> × <strong>'+sweep+'°</strong> = <strong>'+spacing+'° spacing</strong>';
}
function previewPolarArray(){
var sk=window._ctxElecSocket||window._ctxElSock;if(!sk)return;
var count=parseInt(document.getElementById('polCount').value)||6;
var radiusMM=parseInt(document.getElementById('polRadius').value)||2000;
var startDeg=parseInt(document.getElementById('polStartAngle').value)||0;
var sweepSel=document.getElementById('polSweep').value;
var sweepDeg=sweepSel==='custom'?(parseInt(document.getElementById('polCustomSweep').value)||120):parseInt(sweepSel);
var radiusPx=radiusMM/1000*ppm;
var pop=document.getElementById('polarArrayPop');if(pop)pop.style.opacity='0.3';
draw();cx.save();cx.translate(panX,panY);cx.scale(zm,zm);
// Draw radius circle
cx.setLineDash([4/zm,4/zm]);cx.strokeStyle='rgba(106,27,154,0.3)';cx.lineWidth=1/zm;
cx.beginPath();cx.arc(sk.x,sk.y,radiusPx,0,Math.PI*2);cx.stroke();cx.setLineDash([]);
// Draw items
for(var i=0;i<count;i++){
var angleDeg=startDeg+(sweepDeg>=360?(i*sweepDeg/count):(i*sweepDeg/(count-1)));
var angleRad=angleDeg*Math.PI/180;
var nx=sk.x+radiusPx*Math.cos(angleRad);
var ny=sk.y-radiusPx*Math.sin(angleRad);
cx.fillStyle='rgba(106,27,154,0.15)';cx.strokeStyle='rgba(106,27,154,0.6)';cx.lineWidth=1.5/zm;
cx.beginPath();cx.arc(nx,ny,8/zm,0,Math.PI*2);cx.fill();cx.stroke();
cx.fillStyle='rgba(106,27,154,0.8)';cx.font='bold '+fsPx(7)+'px Outfit';cx.textAlign='center';cx.textBaseline='middle';
cx.fillText(i===0?'S':String(i),nx,ny);
}
cx.restore();
setTimeout(function(){if(pop)pop.style.opacity='1';},100);
}
function execPolarArraySocket(){
var sk=window._ctxElecSocket||window._ctxElSock;if(!sk)return;
svU();
var info=SOCKET_DB[sk.skType]||LIGHT_DB[sk.skType];
var isLight=!!LIGHT_DB[sk.skType];
var sysKey=sk.sys||'LTG';
var count=parseInt(document.getElementById('polCount').value)||6;
var radiusMM=parseInt(document.getElementById('polRadius').value)||2000;
var startDeg=parseInt(document.getElementById('polStartAngle').value)||0;
var sweepSel=document.getElementById('polSweep').value;
var sweepDeg=sweepSel==='custom'?(parseInt(document.getElementById('polCustomSweep').value)||120):parseInt(sweepSel);
var radiusPx=radiusMM/1000*ppm;
// Start from index 1 (source is index 0)
for(var i=1;i<count;i++){
var angleDeg=startDeg+(sweepDeg>=360?(i*sweepDeg/count):(i*sweepDeg/(count-1)));
var angleRad=angleDeg*Math.PI/180;
var nx=sk.x+radiusPx*Math.cos(angleRad);
var ny=sk.y-radiusPx*Math.sin(angleRad);
var newSk={id:Date.now()+i*10,skType:sk.skType,x:nx,y:ny,
tag:(isLight?'LT':'SK')+'-'+String(elIdCounter++).padStart(3,'0'),
watts:sk.watts,sys:sysKey,_angle:sk._angle||0,_circuit:null,_phase:null,
elev_mm:sk.elev_mm||300,_isLight:isLight,
_pf:sk._pf||0.85,_voltage:sk._voltage||230,_poles:sk._poles||1,
_loadType:sk._loadType||'balanced',_loadClass:sk._loadClass||'Socket',
_apparent:sk._apparent||0};
EL_SOCKETS.push(newSk);
if(typeof _autoAssignCopiedSocket==='function')_autoAssignCopiedSocket(newSk,sk);
}
if(typeof _reNumberSockets==='function')_reNumberSockets();
draw();
document.getElementById('cMode').textContent='\u{1F504} Polar array: '+(count-1)+' copies'+(newSk._circuit?' ['+newSk._circuit+']':'')+' R='+radiusMM+'mm';
document.getElementById('polarArrayPop')?.remove();
}

// ═══ LINEAR ARRAY ALSO FOR LV DEVICES WITH POLAR ═══
function ctxPolarArrayLV(){
hideCtx();
var dev=window._ctxLVDev;if(!dev)return;
var info=LV_DEVICE_DB[dev.devType]||{name:dev.devType};
var existing=document.getElementById('polarArrayPop');if(existing)existing.remove();
// Reuse same polar array UI, just change target to LV
window._ctxElecSocket=null;window._ctxElSock=null;
window._polarLVDev=dev;
ctxPolarArrayElSocket();// Reuse UI
// Override the exec function
window._polarIsLV=true;
}

// ─── DRAW LIGHTING FIXTURES ═══
function drawLightFixtures(){
var EL_LIGHTS=EL_SOCKETS.filter(function(s){return LIGHT_DB[s.skType];});
EL_LIGHTS.forEach(function(lt){
var info=LIGHT_DB[lt.skType];
if(!info)return;
var sysInfo=ELEC_SYS[info.sys||'LTG'];
var col=sysInfo?.col||'#FFC107';
cx.save();cx.translate(lt.x,lt.y);
if(lt._angle)cx.rotate(lt._angle);
// Enforce minimum visible size (14px on screen)
var minSz=Math.max(14,ductSubLabelSize*1.2);
var pw=Math.max(info.plan.w,minSz)/zm;var ph=Math.max(info.plan.h,minSz)/zm;
var hw=pw/2;var hh=ph/2;
// Stretchable linear: override length if _customLen set
if(info.stretchable&&lt._customLen){
  var scaleW=(lt._customLen/(info.len||1200))*info.plan.w;
  pw=Math.max(scaleW,minSz)/zm;hw=pw/2;
}
var t=info.type;
// ──── DOWNLIGHT (DL) ────
if(t==='DL'){
  var dr=Math.max(hw,hh);
  // Outer ring
  cx.beginPath();cx.arc(0,0,dr,0,Math.PI*2);
  cx.fillStyle='rgba(255,248,225,0.3)';cx.fill();
  cx.strokeStyle=col;cx.lineWidth=2/zm;cx.stroke();
  // Inner COB circle
  cx.beginPath();cx.arc(0,0,dr*0.55,0,Math.PI*2);
  cx.strokeStyle=col;cx.lineWidth=1.2/zm;cx.stroke();
  // Center dot
  cx.beginPath();cx.arc(0,0,dr*0.15,0,Math.PI*2);
  cx.fillStyle=col;cx.fill();
  // Cutout cross-hair (thin)
  cx.strokeStyle='rgba(0,0,0,0.15)';cx.lineWidth=lwThin();
  cx.beginPath();cx.moveTo(-dr*0.3,0);cx.lineTo(dr*0.3,0);cx.stroke();
  cx.beginPath();cx.moveTo(0,-dr*0.3);cx.lineTo(0,dr*0.3);cx.stroke();
// ──── 2x2 / 1x4 PANEL (PL) ────
}else if(t==='PL'){
  // Outer frame
  cx.fillStyle='rgba(255,255,255,0.9)';cx.strokeStyle=col;cx.lineWidth=2/zm;
  cx.fillRect(-hw,-hh,pw,ph);cx.strokeRect(-hw,-hh,pw,ph);
  // Inner panel area (light emitting surface)
  var inset=2/zm;
  cx.fillStyle='rgba(255,248,225,0.25)';
  cx.fillRect(-hw+inset,-hh+inset,pw-inset*2,ph-inset*2);
  cx.strokeStyle='rgba(0,0,0,0.12)';cx.lineWidth=lwMed();
  cx.strokeRect(-hw+inset,-hh+inset,pw-inset*2,ph-inset*2);
  // Panel type indicator lines
  if(info.panelType==='louvre'){
    // Louvre grid pattern
    cx.strokeStyle='rgba(0,0,0,0.1)';cx.lineWidth=lwThin();
    var step=pw/6;
    for(var li=-hw+inset+step;li<hw-inset;li+=step){
      cx.beginPath();cx.moveTo(li,-hh+inset);cx.lineTo(li,hh-inset);cx.stroke();
    }
    step=ph/6;
    for(var lj=-hh+inset+step;lj<hh-inset;lj+=step){
      cx.beginPath();cx.moveTo(-hw+inset,lj);cx.lineTo(hw-inset,lj);cx.stroke();
    }
  }else if(info.panelType==='micro'){
    // Micro-prism dots
    cx.fillStyle='rgba(0,0,0,0.06)';
    for(var mx=-hw+inset+3/zm;mx<hw-inset;mx+=5/zm)
      for(var my=-hh+inset+3/zm;my<hh-inset;my+=5/zm){
        cx.beginPath();cx.arc(mx,my,0.8/zm,0,Math.PI*2);cx.fill();
      }
  }else{
    // Edge/back-lit — diagonal corner lines
    cx.strokeStyle='rgba(0,0,0,0.08)';cx.lineWidth=lwThin();
    var cl=Math.min(pw,ph)*0.15;
    [[-hw,-hh,1,1],[hw,-hh,-1,1],[hw,hh,-1,-1],[-hw,hh,1,-1]].forEach(function(c){
      cx.beginPath();cx.moveTo(c[0],c[1]);cx.lineTo(c[0]+cl*c[2],c[1]+cl*c[3]);cx.stroke();
    });
  }
// ──── SUSPENDED PANEL (SP) ────
}else if(t==='SP'){
  // Suspension wire dots
  cx.fillStyle='rgba(0,0,0,0.3)';
  [[-hw*0.6,-hh*0.6],[hw*0.6,-hh*0.6],[hw*0.6,hh*0.6],[-hw*0.6,hh*0.6]].forEach(function(p){
    cx.beginPath();cx.arc(p[0],p[1],1.5/zm,0,Math.PI*2);cx.fill();
  });
  // Panel body
  cx.fillStyle='rgba(255,255,255,0.85)';cx.strokeStyle=col;cx.lineWidth=2/zm;
  cx.fillRect(-hw,-hh,pw,ph);cx.strokeRect(-hw,-hh,pw,ph);
  // Glow effect
  cx.fillStyle='rgba(255,248,225,0.2)';cx.fillRect(-hw+2/zm,-hh+2/zm,pw-4/zm,ph-4/zm);
  // Dashed outline for suspended
  cx.setLineDash([3/zm,2/zm]);cx.strokeStyle='rgba(0,0,0,0.15)';cx.lineWidth=lwThin();
  cx.strokeRect(-hw-2/zm,-hh-2/zm,pw+4/zm,ph+4/zm);cx.setLineDash([]);
// ──── LINEAR (LN) / BATTEN (BT) ────
}else if(t==='LN'||t==='BT'){
  // Linear body
  cx.fillStyle='rgba(255,255,255,0.9)';cx.strokeStyle=col;cx.lineWidth=1.8/zm;
  cx.fillRect(-hw,-hh,pw,ph);cx.strokeRect(-hw,-hh,pw,ph);
  // LED strip inside
  cx.fillStyle='rgba(255,248,225,0.3)';
  cx.fillRect(-hw+1.5/zm,-hh+1/zm,pw-3/zm,ph-2/zm);
  // End caps
  cx.fillStyle=col+'33';
  cx.fillRect(-hw,-hh,2/zm,ph);cx.fillRect(hw-2/zm,-hh,2/zm,ph);
  // Internal loop indicator (if applicable)
  if(info.internalLoop){
    cx.strokeStyle='rgba(230,126,34,0.5)';cx.lineWidth=lwMed();
    cx.setLineDash([2/zm,1.5/zm]);
    cx.beginPath();cx.moveTo(0,-hh-2/zm);cx.lineTo(0,hh+2/zm);cx.stroke();
    cx.setLineDash([]);
  }
// ──── SUSPENDED LINEAR (SLN) ────
}else if(t==='SLN'){
  // Wire suspension dots
  cx.fillStyle='rgba(0,0,0,0.3)';
  [[-hw*0.3,0],[hw*0.3,0]].forEach(function(p){
    cx.beginPath();cx.arc(p[0],p[1]-hh-3/zm,1.2/zm,0,Math.PI*2);cx.fill();
    cx.strokeStyle='rgba(0,0,0,0.2)';cx.lineWidth=lwThin();
    cx.beginPath();cx.moveTo(p[0],p[1]-hh-3/zm);cx.lineTo(p[0],p[1]-hh);cx.stroke();
  });
  // Linear body
  cx.fillStyle='rgba(255,255,255,0.85)';cx.strokeStyle=col;cx.lineWidth=2/zm;
  cx.fillRect(-hw,-hh,pw,ph);cx.strokeRect(-hw,-hh,pw,ph);
  cx.fillStyle='rgba(255,248,225,0.25)';cx.fillRect(-hw+1.5/zm,-hh+1/zm,pw-3/zm,ph-2/zm);
  if(info.internalLoop){
    cx.strokeStyle='rgba(230,126,34,0.4)';cx.lineWidth=lwMed();cx.setLineDash([2/zm,1/zm]);
    cx.beginPath();cx.moveTo(0,-hh-1/zm);cx.lineTo(0,hh+1/zm);cx.stroke();cx.setLineDash([]);
  }
// ──── TRACK SPOT (TR) ────
}else if(t==='TR'){
  var tr=Math.max(hw,hh);
  // Track rail line
  cx.strokeStyle='rgba(0,0,0,0.2)';cx.lineWidth=2.5/zm;
  cx.beginPath();cx.moveTo(-tr*1.3,0);cx.lineTo(tr*1.3,0);cx.stroke();
  // Spot housing
  cx.beginPath();cx.arc(0,0,tr,0,Math.PI*2);
  cx.fillStyle='rgba(40,40,40,0.15)';cx.fill();
  cx.strokeStyle=col;cx.lineWidth=1.8/zm;cx.stroke();
  // Beam cone
  cx.beginPath();cx.arc(0,0,tr*0.5,0,Math.PI*2);
  cx.fillStyle=col;cx.globalAlpha=0.4;cx.fill();cx.globalAlpha=1;
  // Center LED
  cx.beginPath();cx.arc(0,0,tr*0.2,0,Math.PI*2);
  cx.fillStyle='#FFF';cx.fill();
// ──── WALL LIGHT / WASHER (WL) ────
}else if(t==='WL'){
  // Semi-circular glow
  cx.beginPath();cx.arc(0,0,hw,Math.PI,0);cx.closePath();
  cx.fillStyle='rgba(255,248,225,0.2)';cx.fill();
  // Housing
  cx.fillStyle='rgba(255,255,255,0.9)';cx.strokeStyle=col;cx.lineWidth=1.8/zm;
  cx.fillRect(-hw,-hh,pw,ph);cx.strokeRect(-hw,-hh,pw,ph);
  // Beam arrow
  cx.fillStyle=col+'88';
  cx.beginPath();cx.moveTo(-hw*0.3,hh);cx.lineTo(0,hh+hw*0.5);cx.lineTo(hw*0.3,hh);cx.fill();
// ──── EMERGENCY (EM) ────
}else if(t==='EM'){
  // Red circle
  cx.beginPath();cx.arc(0,0,Math.max(hw,hh),0,Math.PI*2);
  cx.fillStyle='rgba(244,67,54,0.1)';cx.fill();
  cx.strokeStyle='#F44336';cx.lineWidth=2/zm;cx.stroke();
  // Lightning bolt icon
  cx.fillStyle='#F44336';cx.font='bold '+(Math.max(hw,hh)*1.2)+'px sans-serif';
  cx.textAlign='center';cx.textBaseline='middle';cx.fillText('⚡',0,0);
  // Battery indicator bar
  cx.fillStyle='#4CAF50';cx.fillRect(-hw*0.6,hh*0.5,pw*0.6*0.8,2/zm);
  cx.strokeStyle='#333';cx.lineWidth=lwThin();cx.strokeRect(-hw*0.6,hh*0.5,pw*0.6,2/zm);
// ──── EXIT SIGN (EX) — Realistic LED Fire Exit Signage (ISO 7010 / IS 7210) ────
}else if(t==='EX'){
  var isCombo=sk.skType&&sk.skType.indexOf('COMBO')>=0;
  // Housing — aluminum frame
  cx.save();
  cx.shadowColor='rgba(76,175,80,0.3)';cx.shadowBlur=8/zm;
  cx.fillStyle='rgba(255,255,255,0.97)';cx.strokeStyle='#616161';cx.lineWidth=1.8/zm;
  var cr=2/zm;
  cx.beginPath();cx.moveTo(-hw+cr,-hh);cx.lineTo(hw-cr,-hh);cx.arcTo(hw,-hh,hw,-hh+cr,cr);
  cx.lineTo(hw,hh-cr);cx.arcTo(hw,hh,hw-cr,hh,cr);cx.lineTo(-hw+cr,hh);cx.arcTo(-hw,hh,-hw,hh-cr,cr);
  cx.lineTo(-hw,-hh+cr);cx.arcTo(-hw,-hh,-hw+cr,-hh,cr);cx.closePath();cx.fill();cx.stroke();
  cx.shadowBlur=0;
  // Inner green panel (LED backlit area)
  var pad=2/zm;
  cx.fillStyle='#2E7D32';
  cx.beginPath();cx.moveTo(-hw+pad+cr,-hh+pad);cx.lineTo(hw-pad-cr,-hh+pad);
  cx.arcTo(hw-pad,-hh+pad,hw-pad,-hh+pad+cr,cr*0.5);cx.lineTo(hw-pad,hh-pad-cr);
  cx.arcTo(hw-pad,hh-pad,hw-pad-cr,hh-pad,cr*0.5);cx.lineTo(-hw+pad+cr,hh-pad);
  cx.arcTo(-hw+pad,hh-pad,-hw+pad,hh-pad-cr,cr*0.5);cx.lineTo(-hw+pad,-hh+pad+cr);
  cx.arcTo(-hw+pad,-hh+pad,-hw+pad+cr,-hh+pad,cr*0.5);cx.closePath();cx.fill();
  // Running Man pictogram (ISO 7010 E001/E002)
  var mx=-hw*0.15, my=0, ms=Math.min(hw,hh)*0.55;
  cx.fillStyle='#fff';cx.strokeStyle='#fff';cx.lineWidth=1.2/zm;
  // Head
  cx.beginPath();cx.arc(mx,my-ms*0.7,ms*0.18,0,Math.PI*2);cx.fill();
  // Torso (angled running)
  cx.beginPath();cx.moveTo(mx,my-ms*0.5);cx.lineTo(mx+ms*0.15,my+ms*0.1);cx.lineWidth=ms*0.15;cx.stroke();
  cx.lineWidth=1.2/zm;
  // Left arm (back)
  cx.beginPath();cx.moveTo(mx-ms*0.1,my-ms*0.35);cx.lineTo(mx-ms*0.35,my-ms*0.15);cx.lineWidth=ms*0.12;cx.stroke();
  // Right arm (forward)
  cx.beginPath();cx.moveTo(mx+ms*0.05,my-ms*0.3);cx.lineTo(mx+ms*0.3,my-ms*0.45);cx.lineWidth=ms*0.12;cx.stroke();
  // Left leg (back)
  cx.beginPath();cx.moveTo(mx+ms*0.1,my+ms*0.05);cx.lineTo(mx-ms*0.2,my+ms*0.55);cx.lineWidth=ms*0.13;cx.stroke();
  // Right leg (forward stride)
  cx.beginPath();cx.moveTo(mx+ms*0.15,my+ms*0.1);cx.lineTo(mx+ms*0.4,my+ms*0.5);cx.lineWidth=ms*0.13;cx.stroke();
  cx.lineWidth=1.2/zm;
  // Exit door/arrow symbol
  var ax=hw*0.35,ay=0,as=ms*0.7;
  // Door frame
  cx.strokeStyle='#fff';cx.lineWidth=1.5/zm;
  cx.strokeRect(ax-as*0.35,-hh+pad*2,as*0.7,ph-pad*4);
  // Arrow pointing to door
  cx.fillStyle='#fff';cx.beginPath();
  cx.moveTo(ax+as*0.5,ay-as*0.25);cx.lineTo(ax+as*0.8,ay);cx.lineTo(ax+as*0.5,ay+as*0.25);cx.fill();
  // Arrow shaft
  cx.fillRect(ax,ay-as*0.08,as*0.5,as*0.16);
  // "EXIT" text at bottom or top
  cx.fillStyle='#C8E6C9';cx.font='bold '+(ph*0.2)+'px sans-serif';
  cx.textAlign='center';cx.textBaseline='bottom';
  cx.fillText('EXIT',0,hh-pad-1/zm);
  // LED glow effect along edges
  cx.strokeStyle='rgba(129,199,132,0.4)';cx.lineWidth=lwThin();
  cx.setLineDash([2/zm,2/zm]);
  cx.strokeRect(-hw+pad+1/zm,-hh+pad+1/zm,pw-pad*2-2/zm,ph-pad*2-2/zm);
  cx.setLineDash([]);
  // Emergency battery indicator (small)
  if(isCombo){
    cx.fillStyle='rgba(255,152,0,0.9)';cx.font='bold '+(ph*0.15)+'px sans-serif';
    cx.textAlign='right';cx.textBaseline='top';cx.fillText('🔋3hr',hw-pad-1/zm,-hh+pad+1/zm);
  }
  cx.restore();
// ──── FLOODLIGHT (FL) ────
}else if(t==='FL'){
  // Trapezoid beam pattern
  cx.fillStyle='rgba(255,248,225,0.15)';
  cx.beginPath();cx.moveTo(-hw*0.5,-hh);cx.lineTo(hw*0.5,-hh);
  cx.lineTo(hw*1.2,hh);cx.lineTo(-hw*1.2,hh);cx.closePath();cx.fill();
  // Housing rectangle
  cx.fillStyle='rgba(100,100,100,0.2)';cx.strokeStyle=col;cx.lineWidth=2/zm;
  cx.fillRect(-hw,-hh,pw,ph*0.6);cx.strokeRect(-hw,-hh,pw,ph*0.6);
  // Lens
  cx.fillStyle='rgba(255,255,255,0.6)';cx.fillRect(-hw*0.8,-hh+1/zm,pw*0.8,ph*0.3);
// ──── BOLLARD (BL) ────
}else if(t==='BL'){
  var br=Math.max(hw,hh);
  // Base circle
  cx.beginPath();cx.arc(0,0,br,0,Math.PI*2);
  cx.fillStyle='rgba(120,120,120,0.15)';cx.fill();
  cx.strokeStyle='#616161';cx.lineWidth=2/zm;cx.stroke();
  // Inner glow
  cx.beginPath();cx.arc(0,0,br*0.6,0,Math.PI*2);
  cx.fillStyle=col+'44';cx.fill();
  cx.strokeStyle=col;cx.lineWidth=1/zm;cx.stroke();
// ──── HIGH BAY INDUSTRIAL (IND) ────
}else if(t==='IND'){
  var ir=Math.max(hw,hh);
  // Outer housing
  cx.beginPath();cx.arc(0,0,ir,0,Math.PI*2);
  cx.fillStyle='rgba(120,120,120,0.12)';cx.fill();
  cx.strokeStyle='#616161';cx.lineWidth=2.5/zm;cx.stroke();
  // Lens ring
  cx.beginPath();cx.arc(0,0,ir*0.75,0,Math.PI*2);
  cx.strokeStyle=col;cx.lineWidth=2/zm;cx.stroke();
  // Inner LED array (grid of dots)
  cx.fillStyle=col+'88';
  for(var gx=-2;gx<=2;gx++)for(var gy=-2;gy<=2;gy++){
    if(gx*gx+gy*gy<=5){cx.beginPath();cx.arc(gx*ir*0.18,gy*ir*0.18,ir*0.06,0,Math.PI*2);cx.fill();}
  }
// ──── COVE STRIP (COVE) ────
}else if(t==='COVE'){
  // Thin dashed strip
  cx.setLineDash([4/zm,2/zm]);cx.strokeStyle=col;cx.lineWidth=ph;
  cx.beginPath();cx.moveTo(-hw,0);cx.lineTo(hw,0);cx.stroke();
  cx.setLineDash([]);
  // End dots
  cx.fillStyle=col;
  cx.beginPath();cx.arc(-hw,0,1.5/zm,0,Math.PI*2);cx.fill();
  cx.beginPath();cx.arc(hw,0,1.5/zm,0,Math.PI*2);cx.fill();
// ──── SURFACE MOUNT (SF) ────
}else if(t==='SF'){
  var sr2=Math.max(hw,hh);
  cx.beginPath();cx.arc(0,0,sr2,0,Math.PI*2);
  cx.fillStyle='rgba(255,255,255,0.9)';cx.fill();
  cx.strokeStyle=col;cx.lineWidth=2/zm;cx.stroke();
  // Inner glow ring
  cx.beginPath();cx.arc(0,0,sr2*0.7,0,Math.PI*2);
  cx.fillStyle='rgba(255,248,225,0.3)';cx.fill();
  cx.strokeStyle=col+'88';cx.lineWidth=1/zm;cx.stroke();
// ──── OFFICE FIXTURES (OFF) — Troffer / Task / Conference ────
}else if(t==='OFF'){
  cx.fillStyle='rgba(255,255,255,0.92)';cx.strokeStyle=col;cx.lineWidth=2/zm;
  cx.fillRect(-hw,-hh,pw,ph);cx.strokeRect(-hw,-hh,pw,ph);
  // Louvre/grid pattern for troffers
  cx.strokeStyle='rgba(0,0,0,0.08)';cx.lineWidth=lwThin();
  var nSlots=Math.max(3,Math.round(pw/(6/zm)));
  for(var ti=1;ti<nSlots;ti++){
    var tx=-hw+ti*pw/nSlots;
    cx.beginPath();cx.moveTo(tx,-hh+2/zm);cx.lineTo(tx,hh-2/zm);cx.stroke();
  }
  // Cross hatches
  for(var tj=1;tj<3;tj++){
    var ty=-hh+tj*ph/3;
    cx.beginPath();cx.moveTo(-hw+2/zm,ty);cx.lineTo(hw-2/zm,ty);cx.stroke();
  }
  // Office indicator
  cx.fillStyle=col+'55';cx.font='bold '+(Math.min(pw,ph)*0.3)+'px Outfit';
  cx.textAlign='center';cx.textBaseline='middle';cx.fillText('T',0,0);
// ──── RESIDENTIAL (RES) — Chandelier / Pendant / Sconce / Bath ────
}else if(t==='RES'){
  var rr=Math.max(hw,hh);
  if(info.mount==='pendant'||info.mount==='ceiling_fan'){
    // Chandelier/pendant - ornate circle
    cx.beginPath();cx.arc(0,0,rr,0,Math.PI*2);
    cx.fillStyle='rgba(255,248,225,0.25)';cx.fill();
    cx.strokeStyle=col;cx.lineWidth=2/zm;cx.stroke();
    // Inner decorative ring
    cx.beginPath();cx.arc(0,0,rr*0.65,0,Math.PI*2);
    cx.strokeStyle=col+'88';cx.lineWidth=1.2/zm;cx.stroke();
    // Radiating lines
    for(var ra=0;ra<8;ra++){
      var ang=ra*Math.PI/4;
      cx.beginPath();cx.moveTo(Math.cos(ang)*rr*0.4,Math.sin(ang)*rr*0.4);
      cx.lineTo(Math.cos(ang)*rr*0.85,Math.sin(ang)*rr*0.85);cx.strokeStyle=col+'44';cx.lineWidth=lwMed();cx.stroke();
    }
    // Center mount point
    cx.beginPath();cx.arc(0,0,rr*0.12,0,Math.PI*2);cx.fillStyle=col;cx.fill();
  } else {
    // Wall mount sconce / bath vanity
    cx.fillStyle='rgba(255,255,255,0.85)';cx.strokeStyle=col;cx.lineWidth=1.8/zm;
    cx.fillRect(-hw,-hh,pw,ph);cx.strokeRect(-hw,-hh,pw,ph);
    // Light emission arc
    cx.beginPath();cx.arc(0,-hh,pw*0.5,0,Math.PI);
    cx.fillStyle='rgba(255,248,225,0.2)';cx.fill();
    cx.strokeStyle=col+'66';cx.lineWidth=lwMed();cx.stroke();
  }
// ──── EXTERNAL (EXT) — Pole / Wall Pack / Landscape / Facade ────
}else if(t==='EXT'){
  if(info.mount==='pole'){
    // Pole-mounted street light - arm + head
    cx.strokeStyle='#616161';cx.lineWidth=2/zm;
    cx.beginPath();cx.moveTo(0,hh);cx.lineTo(0,-hh*0.3);cx.stroke();// pole
    cx.beginPath();cx.moveTo(0,-hh*0.3);cx.lineTo(hw,-hh);cx.stroke();// arm
    // Light head
    cx.fillStyle='rgba(255,248,225,0.3)';cx.strokeStyle=col;cx.lineWidth=lwMed();
    cx.fillRect(hw*0.2,-hh-2/zm,hw*0.8,ph*0.25);
    cx.strokeRect(hw*0.2,-hh-2/zm,hw*0.8,ph*0.25);
    // Beam cone
    cx.fillStyle='rgba(255,248,0,0.08)';
    cx.beginPath();cx.moveTo(hw*0.3,-hh);cx.lineTo(-hw*0.6,hh);cx.lineTo(hw*1.3,hh);cx.closePath();cx.fill();
  } else if(info.mount==='bollard'){
    var br2=Math.max(hw,hh);
    cx.beginPath();cx.arc(0,0,br2,0,Math.PI*2);
    cx.fillStyle='rgba(120,120,120,0.15)';cx.fill();
    cx.strokeStyle='#616161';cx.lineWidth=2/zm;cx.stroke();
    cx.beginPath();cx.arc(0,0,br2*0.6,0,Math.PI*2);
    cx.fillStyle=col+'44';cx.fill();
  } else if(info.mount==='ground'){
    // Landscape spike / in-ground
    cx.beginPath();cx.moveTo(0,-hh);cx.lineTo(hw,hh);cx.lineTo(-hw,hh);cx.closePath();
    cx.fillStyle=col+'33';cx.fill();cx.strokeStyle=col;cx.lineWidth=lwMed();cx.stroke();
    cx.beginPath();cx.arc(0,-hh*0.2,hw*0.4,0,Math.PI*2);
    cx.fillStyle=col+'66';cx.fill();
  } else {
    // Wall pack / canopy - rectangular
    cx.fillStyle='rgba(100,100,100,0.15)';cx.strokeStyle=col;cx.lineWidth=2/zm;
    cx.fillRect(-hw,-hh,pw,ph);cx.strokeRect(-hw,-hh,pw,ph);
    cx.fillStyle=col+'22';cx.fillRect(-hw+1/zm,-hh+1/zm,pw-2/zm,ph*0.6);
  }
// ──── FALLBACK ────
}else{
  cx.fillStyle='rgba(255,248,225,0.15)';cx.strokeStyle=col;cx.lineWidth=lwMed();
  cx.fillRect(-hw,-hh,pw,ph);cx.strokeRect(-hw,-hh,pw,ph);
}
// ──── NO TEXT — use annotations (clean plan view) ────
// ── MSC BADGE — Multi-color ring + icon for MSC-placed lights ──
if(lt._msc){
  var _mscR2=Math.max(pw,ph)/2+4/zm;
  cx.lineWidth=2/zm;cx.globalAlpha=0.8;
  var _mscCols=['#E91E63','#FF9800','#4CAF50','#2196F3','#9C27B0'];
  var _mscStep=Math.PI*2/5;
  for(var _mi=0;_mi<5;_mi++){cx.strokeStyle=_mscCols[_mi];cx.beginPath();cx.arc(0,0,_mscR2,_mi*_mscStep-Math.PI/2,(_mi+1)*_mscStep-Math.PI/2);cx.stroke();}
  // MSC diamond badge
  var _bdS=3.5/zm;
  cx.fillStyle='#E65100';cx.beginPath();cx.moveTo(hw+2/zm,-hh-2/zm-_bdS);cx.lineTo(hw+2/zm+_bdS,-hh-2/zm);cx.lineTo(hw+2/zm,-hh-2/zm+_bdS);cx.lineTo(hw+2/zm-_bdS,-hh-2/zm);cx.closePath();cx.fill();
  cx.fillStyle='#fff';cx.font='bold '+(3.5/zm)+'px "JetBrains Mono"';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('M',hw+2/zm,-hh-2/zm);
  cx.globalAlpha=1;
}
cx.restore();
});
}
// ═══ FIRE PIPE SCHEDULE (Auto-Sizing per IS:15105 / NFPA 13) ═══
var FIRE_PIPE_SCHEDULE={
light:{// Light Hazard — IS:15105 Cl.9 / NFPA 13 §22.5.3
  branch:[{dn:25,maxSpk:2},{dn:32,maxSpk:3},{dn:40,maxSpk:5},{dn:50,maxSpk:10},{dn:65,maxSpk:30},{dn:80,maxSpk:65},{dn:100,maxSpk:115},{dn:150,maxSpk:250}],
  main:[{dn:65,maxSpk:30},{dn:80,maxSpk:65},{dn:100,maxSpk:115},{dn:125,maxSpk:170},{dn:150,maxSpk:250},{dn:200,maxSpk:500},{dn:250,maxSpk:900},{dn:300,maxSpk:1500}],
  maxPerBranch:8,riserMin:100,standpipeMin:100,ref:'IS:15105 Table 5, NBC 2016 Part-IV Cl.5.1'},
ordinary_I:{// OH-I — IS:15105 Cl.10 / NFPA 13 §22.6
  branch:[{dn:25,maxSpk:2},{dn:32,maxSpk:3},{dn:40,maxSpk:5},{dn:50,maxSpk:10},{dn:65,maxSpk:20},{dn:80,maxSpk:40},{dn:100,maxSpk:65},{dn:125,maxSpk:100},{dn:150,maxSpk:160}],
  main:[{dn:65,maxSpk:15},{dn:80,maxSpk:40},{dn:100,maxSpk:65},{dn:125,maxSpk:100},{dn:150,maxSpk:160},{dn:200,maxSpk:350},{dn:250,maxSpk:700},{dn:300,maxSpk:1200}],
  maxPerBranch:8,riserMin:100,standpipeMin:150,ref:'IS:15105 Table 6, NBC 2016 Part-IV Cl.5.2'},
ordinary_II:{// OH-II — IS:15105 Cl.10 / NFPA 13 §22.6
  branch:[{dn:25,maxSpk:2},{dn:32,maxSpk:3},{dn:40,maxSpk:5},{dn:50,maxSpk:8},{dn:65,maxSpk:15},{dn:80,maxSpk:30},{dn:100,maxSpk:50},{dn:125,maxSpk:80},{dn:150,maxSpk:130}],
  main:[{dn:65,maxSpk:12},{dn:80,maxSpk:30},{dn:100,maxSpk:50},{dn:125,maxSpk:80},{dn:150,maxSpk:130},{dn:200,maxSpk:275},{dn:250,maxSpk:550},{dn:300,maxSpk:900}],
  maxPerBranch:8,riserMin:125,standpipeMin:150,ref:'IS:15105 Table 6, NBC 2016 Part-IV Cl.5.2'},
extra_I:{// EH-I — IS:15105 Cl.11 / NFPA 13 §22.7 — Hydraulic calc mandatory
  branch:[{dn:25,maxSpk:1},{dn:32,maxSpk:2},{dn:40,maxSpk:4},{dn:50,maxSpk:7},{dn:65,maxSpk:12},{dn:80,maxSpk:25},{dn:100,maxSpk:40},{dn:125,maxSpk:65},{dn:150,maxSpk:100}],
  main:[{dn:80,maxSpk:20},{dn:100,maxSpk:40},{dn:125,maxSpk:65},{dn:150,maxSpk:100},{dn:200,maxSpk:200},{dn:250,maxSpk:400},{dn:300,maxSpk:700}],
  maxPerBranch:6,riserMin:150,standpipeMin:200,ref:'IS:15105 Cl.11, NFPA 13 §22.7 (Hydraulic calc mandatory)'},
extra_II:{// EH-II — same structure, tighter limits
  branch:[{dn:25,maxSpk:1},{dn:32,maxSpk:2},{dn:40,maxSpk:3},{dn:50,maxSpk:6},{dn:65,maxSpk:10},{dn:80,maxSpk:20},{dn:100,maxSpk:35},{dn:125,maxSpk:55},{dn:150,maxSpk:85}],
  main:[{dn:80,maxSpk:15},{dn:100,maxSpk:35},{dn:125,maxSpk:55},{dn:150,maxSpk:85},{dn:200,maxSpk:170},{dn:250,maxSpk:350},{dn:300,maxSpk:600}],
  maxPerBranch:6,riserMin:150,standpipeMin:200,ref:'NFPA 13 §22.7, IS:15105 Cl.11'}
};

// Fitting equivalent lengths (meters) per IS:15105 Table 10 / NFPA 13 Table 23.4.3.2
var FIRE_FITTING_EQL={
// dn:   25    32    40    50    65    80    100   125   150   200   250   300
elbow90: [0.7,  0.9,  1.1,  1.4,  1.7,  2.1,  2.7,  3.4,  4.0,  5.2,  6.4,  7.6],
elbow45: [0.4,  0.5,  0.6,  0.8,  0.9,  1.1,  1.4,  1.7,  2.0,  2.7,  3.4,  4.0],
tee_flow:[0.5,  0.6,  0.8,  1.0,  1.2,  1.5,  1.8,  2.3,  2.7,  3.5,  4.3,  5.2],
tee_brn: [1.5,  1.8,  2.1,  2.7,  3.4,  4.0,  5.2,  6.4,  7.6,  10.0, 12.2, 15.2],
cross:   [1.5,  1.8,  2.1,  2.7,  3.4,  4.0,  5.2,  6.4,  7.6,  10.0, 12.2, 15.2],
reducer: [0.2,  0.2,  0.3,  0.4,  0.4,  0.5,  0.7,  0.8,  1.0,  1.3,  1.5,  1.8],
gate_v:  [0.2,  0.2,  0.3,  0.3,  0.4,  0.5,  0.6,  0.7,  0.8,  1.1,  1.4,  1.7],
check_v: [1.2,  1.5,  1.8,  2.3,  2.7,  3.4,  4.3,  5.2,  6.1,  7.9,  9.8,  11.6],
bfly_v:  [1.8,  2.1,  2.4,  3.0,  3.7,  4.3,  5.5,  6.7,  7.9,  10.4, 12.8, 15.2],
alarm_v: [2.7,  3.0,  3.7,  4.6,  5.5,  6.4,  8.2,  10.0, 12.2, 15.8, 19.5, 23.2],
fdc:     [0,    0,    0,    2.7,  3.4,  4.0,  5.2,  6.4,  7.6,  10.0, 12.2, 15.2]
};
var FIRE_PIPE_DNS=[25,32,40,50,65,80,100,125,150,200,250,300];

// Hazen-Williams friction loss: P(bar/m)= 6.06×10^5 × (Q^1.85) / (C^1.85 × d^4.87)
// Q in L/min, d in mm, result bar/m → multiply by L(m) for total loss
function hazenWilliams(Q_lpm,d_mm,C,L_m){
  if(Q_lpm<=0||d_mm<=0||C<=0||L_m<=0)return 0;
  var pPerM=6.06e5*Math.pow(Q_lpm,1.85)/(Math.pow(C,1.85)*Math.pow(d_mm,4.87));
  return pPerM*L_m; // bar
}

// Velocity in pipe: V(m/s)= Q(m³/s) / A(m²)
function pipeVelocity(Q_lpm,d_mm){
  var Qm3s=Q_lpm/60000;
  var Am2=Math.PI*Math.pow(d_mm/2000,2);
  return Am2>0?Qm3s/Am2:0;
}

// Get equivalent length for a fitting type at a given DN
function getEqLen(fitType,dn){
  var arr=FIRE_FITTING_EQL[fitType];
  if(!arr)return 0;
  var idx=FIRE_PIPE_DNS.indexOf(dn);
  if(idx<0){// nearest
    for(var i=0;i<FIRE_PIPE_DNS.length;i++){if(FIRE_PIPE_DNS[i]>=dn){idx=i;break;}}
    if(idx<0)idx=FIRE_PIPE_DNS.length-1;
  }
  return arr[Math.min(idx,arr.length-1)]||0;
}

// Size fire pipe from sprinkler count using schedule method
function sizeFirePipe(spkCount,hazard,pipeType){
  // ═══ OVERRIDDEN: Now uses CHART-ONLY sizing (NBC2016/NFPA13 schedule) ═══
  // Ignores hazard and pipeType — all fire pipes follow the same chart
  return firePipeDN(spkCount);
}

// Auto-size all fire pipes based on downstream sprinkler count
// Full hydraulic calculation for fire system
function calcFireHydraulics(){
  // NOTE: Do NOT clear _pressureAvail, _pressureLoss, _velocity - these are set by BFS!
  // Only clear old METHOD 1/2/3 calculation data
  PP.forEach(function(p){
    delete p._frictionTotal;
    delete p._frictionPerM;
    // delete p._pressureAvail;  // DO NOT DELETE - BFS sets this!
    // delete p._pressureLoss;   // DO NOT DELETE - BFS sets this!
    // delete p._velocity;       // DO NOT DELETE - BFS sets this!
    delete p._fireFlow;
    delete p._fireFlowLPM;
    delete p._fireSpkDesign;
    delete p._fireSpkTotal;
    delete p._cumLenFromSource;
    delete p._sourceP;
    delete p._hopsFromSource;
  });
  
  var result={pipes:[],totalFlow:0,totalPressure:0,pumpHead:0,fittingLoss:0,pipeLoss:0,
    flexidropLoss:0,sprinklerLoss:0,valveLoss:0,reducerLoss:0,breakdown:[]};
  var firePipes=PP.filter(function(p){return PIPE_SYS[p.sys]&&PIPE_SYS[p.sys].isFire;});
  var spks=PX.filter(function(f){return PLUMB_FIX[f.fxType]&&PLUMB_FIX[f.fxType]._isSprinkler;});
  var hz=FIRE_HAZARD[currentFireHazard]||FIRE_HAZARD.ordinary_I;

  // Design flow per sprinkler: Q = K × √P
  var minP_bar=0.5;
  var numDesignSpk=Math.min(spks.length,Math.ceil(hz.designArea/(hz.maxArea||12.1)));
  if(numDesignSpk<4)numDesignSpk=Math.min(4,spks.length);

  var kFactor=80;
  if(spks.length>0){
    var spkType=spks[0]._sprinklerType||spks[0].fxType?.replace('SPK_','')||'SSP';
    var spkDB=SPRINKLER_DB[spkType];
    if(spkDB)kFactor=spkDB.kFactor||80;
  }
  var qPerSpk=kFactor*Math.sqrt(minP_bar);
  var totalDesignFlow=qPerSpk*numDesignSpk;
  result.totalFlow=Math.round(totalDesignFlow);
  result.numSpk=numDesignSpk;
  result.qPerSpk=Math.round(qPerSpk*10)/10;

  var CFactor=120;
  if(firePipes.length>0){
    var mat=firePipes[0].material;
    if(mat==='CPVCF')CFactor=150;
    else if(mat==='SS')CFactor=140;
    else if(mat==='MSRED'||mat==='MSGALV'||mat==='MSSCH40'||mat==='MSSCH80')CFactor=120;
  }

  // 1. PIPE FRICTION LOSSES — Calculate per segment AND find critical path
  var totalPipeFriction=0, totalFitFriction=0;
  // Build adjacency graph to find critical (longest) path
  var _fg4={};var _connTol4=60;
  firePipes.forEach(function(fp){_fg4[fp.tag]={pipe:fp,parent:null,cumLoss:0,down:[]};});
  firePipes.forEach(function(p){
    firePipes.forEach(function(dp){
      if(dp===p)return;
      var d1=Math.sqrt((p.end.x-dp.start.x)**2+(p.end.y-dp.start.y)**2);
      var d2=Math.sqrt((p.end.x-dp.end.x)**2+(p.end.y-dp.end.y)**2);
      var d3=Math.sqrt((p.start.x-dp.start.x)**2+(p.start.y-dp.start.y)**2);
      var d4=Math.sqrt((p.start.x-dp.end.x)**2+(p.start.y-dp.end.y)**2);
      // Body T-branch check
      var plsq4=(dp.end.x-dp.start.x)**2+(dp.end.y-dp.start.y)**2;
      var bd4=999;
      if(plsq4>100){var t4=Math.max(0,Math.min(1,((p.start.x-dp.start.x)*(dp.end.x-dp.start.x)+(p.start.y-dp.start.y)*(dp.end.y-dp.start.y))/plsq4));
        bd4=Math.sqrt((p.start.x-(dp.start.x+t4*(dp.end.x-dp.start.x)))**2+(p.start.y-(dp.start.y+t4*(dp.end.y-dp.start.y)))**2);}
      var plsq5=(p.end.x-p.start.x)**2+(p.end.y-p.start.y)**2;
      var bd5=999;
      if(plsq5>100){var t5=Math.max(0,Math.min(1,((dp.start.x-p.start.x)*(p.end.x-p.start.x)+(dp.start.y-p.start.y)*(p.end.y-p.start.y))/plsq5));
        bd5=Math.sqrt((dp.start.x-(p.start.x+t5*(p.end.x-p.start.x)))**2+(dp.start.y-(p.start.y+t5*(p.end.y-p.start.y)))**2);}
      if(Math.min(d1,d2,d3,d4,bd4,bd5)<_connTol4){
        if(_fg4[p.tag].down.indexOf(dp.tag)<0)_fg4[p.tag].down.push(dp.tag);
      }
    });
  });
  // BFS from source to build cumulative friction
  var _srcTags4=[];
  firePipes.forEach(function(p){if(p._isSource)_srcTags4.push(p.tag);});
  if(_srcTags4.length===0){firePipes.forEach(function(p){if(p._fireSpkDown>=spks.length*0.8)_srcTags4.push(p.tag);});}
  if(_srcTags4.length===0&&firePipes.length>0)_srcTags4.push(firePipes[0].tag);
  
  var _vis4={};var _q4=[];
  _srcTags4.forEach(function(st){_vis4[st]=true;_q4.push(st);_fg4[st].cumLoss=0;});
  
  // Calculate per-pipe data first
  firePipes.forEach(function(fp){
    var dx=fp.end.x-fp.start.x,dy=fp.end.y-fp.start.y;
    var lenM=px2m(Math.sqrt(dx*dx+dy*dy));
    if(lenM<0.01)lenM=0.01;
    var sc=fp._fireSpkDown||1;
    if(fp.sys==='FSD')sc=1;
    var _hzDA=(FIRE_HAZARD[currentFireHazard]||FIRE_HAZARD.ordinary_I);
    var _daSpk=Math.ceil((_hzDA.designArea||139)/(_hzDA.maxArea||12.1));
    if(_daSpk<4)_daSpk=4;
    var effectiveSc=Math.min(sc,_daSpk);
    var qPipe=effectiveSc*qPerSpk;
    var fLoss=hazenWilliams(qPipe,fp.size,CFactor,lenM);
    var fitEqL=0;
    PF.forEach(function(pf){
      if(!PIPE_SYS[pf.sys]||!PIPE_SYS[pf.sys].isFire)return;
      var mx=(fp.start.x+fp.end.x)/2,my=(fp.start.y+fp.end.y)/2;
      if(Math.min(Math.sqrt((pf.x-mx)**2+(pf.y-my)**2),Math.sqrt((pf.x-fp.start.x)**2+(pf.y-fp.start.y)**2),Math.sqrt((pf.x-fp.end.x)**2+(pf.y-fp.end.y)**2))<50){
        var fType=pf.tp==='elbow90'?'elbow90':pf.tp==='elbow45'?'elbow45':pf.tp==='tee'?'tee_brn':'tee_flow';
        fitEqL+=getEqLen(fType,fp.size);
      }
    });
    var fitFriction=hazenWilliams(qPipe,fp.size,CFactor,fitEqL);
    var vel=pipeVelocity(qPipe,fp.size);
    fp._fireFlow=Math.round(qPipe*10)/10;
    fp._fireFriction=Math.round((fLoss+fitFriction)*1000)/1000;
    fp._fireVel=Math.round(vel*100)/100;
    fp._fireFitEqL=Math.round(fitEqL*100)/100;
    fp._fireLenM=Math.round(lenM*100)/100;
    fp._pipeLossOnly=fLoss;
    fp._fitLossOnly=fitFriction;
    result.pipes.push({tag:fp.tag,sys:fp.sys,size:fp.size,len:lenM,flow:qPipe,
      vel:vel,frictionBar:fLoss+fitFriction,fitEqL:fitEqL,spkDown:sc});
  });
  
  // BFS to find cumulative critical path loss (with safe iteration limit)
  var _bfsIter=0;var _bfsMax=firePipes.length*3;
  while(_q4.length>0&&_bfsIter<_bfsMax){
    _bfsIter++;
    var _ct4=_q4.shift();var _cn4=_fg4[_ct4];if(!_cn4)continue;
    var _pLoss4=_cn4.pipe._pipeLossOnly||0;
    var _fLoss4=_cn4.pipe._fitLossOnly||0;
    _cn4.down.forEach(function(dt){
      if(!_fg4[dt])return;
      var newCum=_cn4.cumLoss+_pLoss4+_fLoss4;
      if(newCum>_fg4[dt].cumLoss){
        _fg4[dt].cumLoss=newCum;
        _fg4[dt].parent=_ct4;
        if(!_vis4[dt]){_vis4[dt]=true;_q4.push(dt);}
      }
    });
  }
  
  // Find the pipe with highest cumulative loss = critical path end
  var _maxCumLoss4=0;var _critTag4=null;
  Object.keys(_fg4).forEach(function(tag){
    if(_fg4[tag].cumLoss>_maxCumLoss4){_maxCumLoss4=_fg4[tag].cumLoss;_critTag4=tag;}
  });
  
  // Sum ONLY critical path friction (not all pipes)
  totalPipeFriction=0;totalFitFriction=0;
  if(_critTag4){
    // Trace back from critical pipe to source
    var _tracePath4=[];
    var _cur4=_critTag4;
    var _safe4=0;
    var _seen4={}; // Prevent circular loops
    
    while(_cur4&&_safe4<50&&!_seen4[_cur4]){ // Limit to 50 pipes max (realistic critical path)
      _tracePath4.unshift(_cur4);
      _seen4[_cur4]=true;
      var parent4=_fg4[_cur4]?_fg4[_cur4].parent:null;
      if(!parent4||parent4===_cur4)break; // Stop if no parent or self-reference
      _cur4=parent4;
      _safe4++;
    }
    
    // Accumulate friction only from critical path
    _tracePath4.forEach(function(tag){
      var fp=_fg4[tag]?_fg4[tag].pipe:null;
      if(fp){
        totalPipeFriction+=(fp._pipeLossOnly||0);
        totalFitFriction+=(fp._fitLossOnly||0);
      }
    });
    
    result._criticalPath=_tracePath4;
    // Calculate total length in meters
    var totalLen=0;
    _tracePath4.forEach(function(tag){
      var fp=PP.find(function(p){return p.tag===tag;});
      if(fp&&fp._fireLenM){totalLen+=fp._fireLenM;}
    });
    result._critPathLen=totalLen;
  }
  // Fallback: if graph was disconnected, use BFS cumulative max
  if(totalPipeFriction<0.01&&_maxCumLoss4>0){
    totalPipeFriction=_maxCumLoss4*0.7;
    totalFitFriction=_maxCumLoss4*0.3;
  }

  // 2. FLEXIDROP / RIGID DROP PRESSURE LOSSES (worst-case single path)
  var maxFlexLoss=0, flexCount=0, flexDetails=[];
  var dropPipes=PP.filter(function(p){return p._isFireDrop;});
  dropPipes.forEach(function(dp){
    var fdKey=dp._flexidrop||'FD12';
    var fdInfo=FLEXIDROP_DB[fdKey];
    var loss=fdInfo?fdInfo.pressLoss:(dp._dropPressLoss||0.15);
    if(loss>maxFlexLoss)maxFlexLoss=loss;
    flexCount++;
    flexDetails.push({tag:dp.tag,type:fdKey,name:fdInfo?fdInfo.name:fdKey,
      loss:loss,len:fdInfo?fdInfo.length:1000,fixture:dp._connFixture||'-'});
  });

  // 3. REDUCER LOSSES (25→15mm typical)
  var reducerCount=0, maxReducerLoss=0;
  PF.forEach(function(pf){
    if(pf.tp==='reducer'&&pf.sys==='FSD'){reducerCount++;maxReducerLoss=0.02;}
  });

  // 4. VALVE LOSSES (all fire valves in series)
  var valveLoss=0, valveDetails=[];
  PV.forEach(function(v){
    if(typeof FIRE_VALVE_DB==='undefined')return;
    var fvd=FIRE_VALVE_DB[v.vType];
    if(!fvd)return;
    var eql=getEqLen('alarm_v',v.size||100);
    var vl=hazenWilliams(totalDesignFlow,v.size||100,CFactor,eql);
    valveLoss+=vl;
    valveDetails.push({tag:v.tag,type:v.vType,name:fvd.name,size:v.size||100,eqLen:eql,loss:Math.round(vl*1000)/1000});
  });

  // 5. ELEVATION HEAD
  var maxElev=3.5;
  firePipes.forEach(function(fp){if(fp.elev)maxElev=Math.max(maxElev,fp.elev/1000);});
  var elevHead=maxElev*0.0981;

  // ═══ TOTAL SYSTEM PRESSURE (worst-case path) ═══
  result.pipeLoss=Math.round(totalPipeFriction*1000)/1000;
  result.fittingLoss=Math.round(totalFitFriction*1000)/1000;
  result.flexidropLoss=Math.round(maxFlexLoss*1000)/1000;
  result.sprinklerLoss=Math.round(minP_bar*1000)/1000;
  result.reducerLoss=Math.round(maxReducerLoss*1000)/1000;
  result.valveLoss=Math.round(valveLoss*1000)/1000;
  result.elevHead=Math.round(elevHead*1000)/1000;
  
  var calcPressure=(totalPipeFriction+totalFitFriction+maxFlexLoss+minP_bar+maxReducerLoss+valveLoss+elevHead);
  
  // Sanity check: Fire systems typically 1-8 bar. If >10 bar, likely calculation error
  if(calcPressure>10){
    console.warn('Calculated pressure '+calcPressure.toFixed(2)+' bar seems too high. Capping at 8 bar. Check critical path.');
    calcPressure=Math.min(calcPressure,8); // Cap at reasonable maximum
  }
  
  result.totalPressure=Math.round(calcPressure*100)/100;
  result.pumpHead=Math.round(result.totalPressure*10.2*10)/10;
  result.cFactor=CFactor;
  result.hazard=currentFireHazard;
  result.hazardName=hz.name;
  result.flexCount=flexCount;
  result.flexDetails=flexDetails;
  result.reducerCount=reducerCount;
  result.valveDetails=valveDetails;

  // Pressure breakdown table
  result.breakdown=[
    {item:'Sprinkler Min. Operating Pressure',value:minP_bar,unit:'bar',note:'P_min=0.5 bar (IS:15105 Cl.10)',color:'#D50000'},
    {item:'Flexidrop / Drop Pipe Loss',value:maxFlexLoss,unit:'bar',note:flexCount+' drops, worst-case path',color:'#E65100'},
    {item:'Reducer Loss (Ø25→15)',value:maxReducerLoss,unit:'bar',note:reducerCount+' reducers @ 0.02 bar each',color:'#FF6F00'},
    {item:'Pipe Friction (Hazen-Williams)',value:Math.round(totalPipeFriction*1000)/1000,unit:'bar',note:firePipes.length+' segments, C='+CFactor,color:'#1565C0'},
    {item:'Fitting Equivalent Length Loss',value:Math.round(totalFitFriction*1000)/1000,unit:'bar',note:'Elbows, tees, crosses (IS:15105 Tbl.10)',color:'#0277BD'},
    {item:'Valve Losses',value:Math.round(valveLoss*1000)/1000,unit:'bar',note:valveDetails.length+' fire valve'+(valveDetails.length!==1?'s':''),color:'#4527A0'},
    {item:'Elevation / Static Head',value:Math.round(elevHead*1000)/1000,unit:'bar',note:'H='+maxElev.toFixed(1)+'m × 0.0981',color:'#2E7D32'}
  ];
  
  // ═══ NBC 2016 PIPE SIZING BASED ON SPRINKLER COUNT ═══
  var sched=FIRE_PIPE_SCHEDULE[currentFireHazard]||FIRE_PIPE_SCHEDULE.ordinary_I;
  console.log('📏 Starting NBC 2016 pipe sizing for hazard:',currentFireHazard);
  
  firePipes.forEach(function(p){
    // Count sprinklers served by this pipe
    var spkCount=p._fireSpkTotal||p._fireSpkDown||p._fireCalcSpk||0;
    if(spkCount===0){
      console.log('  ⊘ Pipe',p.tag,'serves 0 sprinklers, skipping');
      return;
    }
    
    // Determine if this is a branch or main pipe
    var isBranch=(p.sys==='FSB'||p.sys==='FSD');
    var table=isBranch?sched.branch:sched.main;
    var pipeType=isBranch?'BRANCH':'MAIN';
    
    // Find minimum size from NBC 2016 schedule
    var sugSize=25; // Default minimum
    for(var i=0;i<table.length;i++){
      if(spkCount<=table[i].maxSpk){
        sugSize=table[i].dn;
        break;
      }
    }
    // If more sprinklers than max in table, use largest size
    if(i>=table.length&&table.length>0){
      sugSize=table[table.length-1].dn;
    }
    
    p._suggestedSize=sugSize;
    var status=p.size>=sugSize?'✅ OK':'⚠ UNDERSIZE';
    console.log('  📏',pipeType,'pipe',p.tag,'serves',spkCount,'spk → Suggest Ø'+sugSize+'mm (current: Ø'+p.size+'mm)',status);
  });
  
  console.log('✅ NBC 2016 pipe sizing completed');
  return result;
}

// Pipe system tag generator
function gPTag(sys){return (PIPE_SYS[sys]?.abbr||sys)+'-'+String(pipeCounter++).padStart(2,'0');}

// Piping toolbar bar



// Show/hide pipe properties bar
function showPipeBar(sys){
const bar=document.getElementById('pipeBar');
bar.style.display='flex';
currentPipeSys=sys;
const sysInfo=PIPE_SYS[sys];
document.getElementById('pbSysLabel').textContent=sysInfo?(sysInfo.name+(sysInfo.runH?' @ '+sysInfo.runH+'mm':'')):sys;
document.getElementById('pbSysLabel').style.color=sysInfo?sysInfo.col:'#333';
// Set elevation from system default
var elevInput=document.getElementById('pbElev');
if(elevInput&&sysInfo&&sysInfo.runH){elevInput.value=sysInfo.runH;}
// Slope only for waste/soil/drain/rainwater systems
var slopeSystems=['WST','SOL','DRN','RWP'];
var showSlope=slopeSystems.indexOf(sys)>=0;
var slopeEls=document.querySelectorAll('#pbSlope,#pbSlopeCustom,[for=pbSlope]');
document.getElementById('pbSlope').parentElement.querySelectorAll('*');
document.getElementById('pbSlope').disabled=!showSlope;
if(!showSlope){document.getElementById('pbSlope').value='0';document.getElementById('pbIL').value='0';}
document.getElementById('pbIL').disabled=!showSlope;
// Populate materials for this system
const matSel=document.getElementById('pbMat');
matSel.innerHTML='';
Object.keys(PIPE_MAT).forEach(mk=>{
if(PIPE_MAT[mk].sys.includes(sys)){
matSel.innerHTML+=`<option value="${mk}">${PIPE_MAT[mk].name}</option>`;
}});
updatePipeSizes();
pipeDrawActive=true;
// Push page content down so pipeBar doesn't cover canvas
requestAnimationFrame(function(){
var barH=bar.offsetHeight||46;
document.body.style.paddingTop=barH+'px';
});
}

// ═══ MARK PIPE SOURCE — Quick source placement from pipe bar ═══
function markPipeSource(){
// Get current pipe system — from pipe bar if active, otherwise show system chooser
var sys=null;
var pbLabel=document.getElementById('pbSysLabel');
if(pbLabel&&document.getElementById('pipeBar')&&document.getElementById('pipeBar').style.display==='flex'){
  sys=pbLabel.textContent;
}
// If no active pipe system, show system selection first
if(!sys||!PIPE_SYS[sys]){
  // Find all pipe systems that have pipes drawn
  var sysList={};
  PP.forEach(function(p){if(p.sys&&PIPE_SYS[p.sys])sysList[p.sys]=PIPE_SYS[p.sys];});
  var sysKeys=Object.keys(sysList);
  if(sysKeys.length===0){alert('No pipes on canvas. Draw pipes first, then mark source.');return;}
  // Show system picker popup
  var old=document.getElementById('srcTypePop');if(old)old.remove();
  var pop=document.createElement('div');pop.id='srcTypePop';
  pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);z-index:100004;max-width:450px;width:90%;font-family:Outfit,sans-serif';
  var h='<div style="background:linear-gradient(135deg,#E65100,#BF360C);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
  h+='<span style="font-weight:700;font-size:0.9rem">\ud83d\udccd Mark Pipe Source — Select System</span>';
  h+='<button onclick="document.getElementById(\'srcTypePop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:3px 10px;border-radius:4px;cursor:pointer;font-weight:700">\u2715</button></div>';
  h+='<div style="padding:14px">';
  h+='<div style="background:#FFF8E1;border:1px solid #FFE082;border-radius:6px;padding:8px;margin-bottom:10px;font-size:0.7rem;color:#F57F17">';
  h+='\ud83d\udc49 Select the pipe system, then pick source type, then click on a pipe endpoint.</div>';
  // Count pipes per system
  sysKeys.forEach(function(sk){
    var cnt=PP.filter(function(p){return p.sys===sk;}).length;
    var sInfo=PIPE_SYS[sk];
    h+='<button onclick="document.getElementById(\'srcTypePop\').remove();markPipeSourceForSys(\''+sk+'\')" style="display:block;width:100%;padding:10px 14px;margin:4px 0;border:2px solid '+sInfo.col+'33;border-radius:8px;background:#fafafa;cursor:pointer;text-align:left;font-size:0.75rem;font-family:Outfit,sans-serif;transition:all 0.15s" onmouseover="this.style.borderColor=\''+sInfo.col+'\';this.style.background=\''+sInfo.col+'11\'" onmouseout="this.style.borderColor=\''+sInfo.col+'33\';this.style.background=\'#fafafa\'">';
    h+='<span style="display:inline-block;width:12px;height:12px;background:'+sInfo.col+';border-radius:50%;margin-right:6px;vertical-align:middle"></span>';
    h+='<strong>'+sInfo.name+'</strong> <span style="color:#999">('+sk+')</span>';
    h+='<span style="float:right;color:#666;font-size:0.65rem">'+cnt+' pipes</span>';
    h+='</button>';
  });
  // Existing sources summary
  if(PIPE_SOURCES.length>0){
    h+='<div style="margin-top:10px;background:#E8F5E9;border:1px solid #A5D6A7;border-radius:6px;padding:8px;font-size:0.65rem">';
    h+='<strong>\u2713 Active Sources ('+PIPE_SOURCES.length+'):</strong><br>';
    PIPE_SOURCES.forEach(function(s){h+='<span style="display:inline-block;margin:2px 4px;padding:2px 6px;background:#fff;border:1px solid #A5D6A7;border-radius:4px">'+s.srcType+' ('+s.sys+') P='+s.pressure+' bar</span>';});
    h+='<br><button onclick="PIPE_SOURCES=[];draw();document.getElementById(\'srcTypePop\').remove();markPipeSource()" style="margin-top:4px;background:#C62828;color:#fff;border:none;padding:3px 8px;border-radius:3px;cursor:pointer;font-size:0.6rem;font-family:Outfit">\u2715 Clear All Sources</button>';
    h+='</div>';
  }
  h+='</div>';
  pop.innerHTML=h;document.body.appendChild(pop);
  return;
}
markPipeSourceForSys(sys);
}

function markPipeSourceForSys(sys){
var pSys=PIPE_SYS[sys];
if(!pSys){alert('Unknown system: '+sys);return;}
var isFire=pSys&&pSys.isFire;
var col=pSys?pSys.col:'#00695C';

// Determine source types based on system
var srcTypes=[];
if(isFire){
  srcTypes=[{key:'fpump',label:'Fire Pump',defP:7.0},{key:'friser',label:'Wet Riser',defP:5.0},{key:'ftank',label:'Fire Tank',defP:1.0},{key:'jockey',label:'Jockey Pump',defP:4.5}];
}else if(['WST','SOL','VNT','RWP','DRN'].indexOf(sys)>=0){
  srcTypes=[{key:'stack',label:'Stack/Riser',defP:0},{key:'ft',label:'Floor Trap',defP:0},{key:'chamber',label:'Chamber',defP:0},{key:'manhole',label:'Manhole',defP:0}];
}else if(['CHWS','CHWR'].indexOf(sys)>=0){
  srcTypes=[{key:'chiller',label:'Chiller',defP:6.0},{key:'header',label:'Header',defP:5.0},{key:'chpump',label:'Pump',defP:5.5}];
}else if(['REF_L','REF_S','REF_D'].indexOf(sys)>=0){
  srcTypes=[{key:'odu',label:'ODU',defP:3.0},{key:'bsbox',label:'BS Box',defP:2.0}];
}else{
  srcTypes=[{key:'pump',label:'Pump',defP:4.0},{key:'oht',label:'Overhead Tank',defP:2.0},{key:'ugt',label:'Underground Tank',defP:0.5},{key:'riser',label:'Riser',defP:3.0},{key:'meter',label:'Water Meter',defP:2.5},{key:'city',label:'City Main',defP:2.0}];
}

// Show quick source type popup
var old=document.getElementById('srcTypePop');if(old)old.remove();
var pop=document.createElement('div');pop.id='srcTypePop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border-radius:12px;box-shadow:0 8px 32px rgba(0,0,0,0.4);z-index:100004;max-width:420px;width:90%;font-family:Outfit,sans-serif';

var h='<div style="background:linear-gradient(135deg,'+col+','+col+'cc);color:#fff;padding:12px 16px;border-radius:12px 12px 0 0;display:flex;justify-content:space-between;align-items:center">';
h+='<span style="font-weight:700;font-size:0.9rem">\ud83d\udccd Mark Source Point — '+sys+'</span>';
h+='<button onclick="document.getElementById(\'srcTypePop\').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;padding:3px 10px;border-radius:4px;cursor:pointer;font-weight:700">\u2715</button></div>';
h+='<div style="padding:14px">';

h+='<div style="background:#FFF8E1;border:1px solid #FFE082;border-radius:6px;padding:8px;margin-bottom:10px;font-size:0.68rem;color:#F57F17">';
h+='\ud83d\udc49 Select source type, then <strong>click on a pipe start/end point</strong> to mark it as the flow entry point.</div>';

// Pressure input
h+='<div style="display:flex;gap:8px;align-items:center;margin-bottom:10px">';
h+='<label style="font-size:0.7rem;font-weight:600">Pressure (Bar):</label>';
h+='<input id="srcQkPressure" type="number" value="3.0" min="0" max="20" step="0.1" style="width:60px;padding:4px;border:1px solid #ccc;border-radius:4px;font-size:0.8rem;font-weight:700;text-align:center">';
h+='</div>';

// Source type buttons
srcTypes.forEach(function(st){
  h+='<button onclick="startQuickSource(\''+sys+'\',\''+st.key+'\',\''+st.label+'\','+st.defP+',\''+col+'\')" style="display:block;width:100%;padding:10px 14px;margin:4px 0;border:2px solid '+col+'33;border-radius:8px;background:#fafafa;cursor:pointer;text-align:left;font-size:0.75rem;font-family:Outfit,sans-serif;transition:all 0.15s" onmouseover="this.style.borderColor=\''+col+'\';this.style.background=\''+col+'11\'" onmouseout="this.style.borderColor=\''+col+'33\';this.style.background=\'#fafafa\'">';
  h+='<strong>\ud83d\udccd '+st.label+'</strong>';
  h+='<span style="float:right;color:#999;font-size:0.6rem">Default: '+st.defP+'m</span>';
  h+='</button>';
});

// Existing sources for this system — with editable pressure
var existing=PIPE_SOURCES.filter(function(s){return s.sys===sys;});
if(existing.length>0){
  h+='<div style="margin-top:10px;background:#E8F5E9;border:1px solid #A5D6A7;border-radius:8px;padding:10px;font-size:0.65rem">';
  h+='<strong>\u2713 Active Sources ('+existing.length+'):</strong><br>';
  existing.forEach(function(s){
    var gIdx=PIPE_SOURCES.indexOf(s);
    h+='<div style="display:flex;align-items:center;gap:5px;margin:3px 0;padding:4px 6px;background:#fff;border-radius:4px;border:1px solid #C8E6C9">';
    h+='<span style="font-weight:600">'+s.srcType+'</span>';
    h+='<span style="font-size:0.55rem;color:#888">('+s.sys+')</span>';
    h+='<span style="margin-left:auto;font-size:0.58rem;color:#666">P:</span>';
    h+='<input type="number" value="'+s.pressure+'" min="0" max="20" step="0.1" style="width:45px;padding:2px;border:1px solid #81C784;border-radius:3px;font-size:0.7rem;font-weight:700;text-align:center" onchange="PIPE_SOURCES['+gIdx+'].pressure=parseFloat(this.value)||0">';
    h+='<span style="font-size:0.55rem;color:#888">m</span>';
    h+='</div>';
  });
  h+='<br><button onclick="clearSystemSources(\''+sys+'\');document.getElementById(\'srcTypePop\').remove();markPipeSource()" style="margin-top:4px;background:#C62828;color:#fff;border:none;padding:3px 8px;border-radius:3px;cursor:pointer;font-size:0.6rem;font-family:Outfit">\u2715 Clear '+sys+' Sources</button>';
  h+='</div>';
}

h+='</div>';
pop.innerHTML=h;document.body.appendChild(pop);
}

// Start quick source placement from pipe bar popup
function startQuickSource(sys,srcKey,srcLabel,defP,col){
document.getElementById('srcTypePop')?.remove();
var pressure=parseFloat(document.getElementById('srcQkPressure')?.value)||defP;

// Determine category key
var catKey='plumbSupply';
if(PIPE_SYS[sys]&&PIPE_SYS[sys].isFire)catKey='fire';
else if(['WST','SOL','VNT','RWP','DRN'].indexOf(sys)>=0)catKey='drainage';
else if(['CHWS','CHWR'].indexOf(sys)>=0)catKey='chilled';
else if(['REF_L','REF_S','REF_D'].indexOf(sys)>=0)catKey='vrf';

window._pendSource={catKey:catKey,srcType:srcKey,srcLabel:srcLabel,pressure:pressure,systems:[sys],color:col};

// Show source bar at top
var bar=document.getElementById('srcBar');
if(!bar){
  bar=document.createElement('div');bar.id='srcBar';
  bar.style.cssText='position:fixed;top:0;left:0;right:0;z-index:100004;background:linear-gradient(135deg,#1B5E20,#2E7D32);color:#fff;padding:8px 16px;display:flex;align-items:center;gap:12px;font-family:Outfit;box-shadow:0 4px 12px rgba(0,0,0,0.3)';
  document.body.appendChild(bar);
}
bar.style.display='flex';
bar.innerHTML='<strong style="font-size:0.85rem">\ud83d\udccd '+srcLabel+' ('+sys+')</strong>'+
  '<span style="font-size:0.7rem;opacity:0.9">P='+pressure+'m</span>'+
  '<span style="font-size:0.7rem;background:rgba(255,255,255,0.2);padding:3px 8px;border-radius:4px">\ud83d\udc49 Click on a pipe START/END point to mark source</span>'+
  '<button onclick="cancelSourcePlacement()" style="margin-left:auto;background:rgba(255,255,255,0.2);color:#fff;border:none;padding:4px 10px;border-radius:4px;cursor:pointer;font-weight:700;font-family:Outfit">Cancel \u2715</button>';

window._sourceClickMode=true;
// Stop pipe drawing temporarily
pipeDrawActive=false;pendPipe=null;
document.getElementById('cMode').textContent='\ud83d\udccd Click on a '+sys+' pipe START/END point to place '+srcLabel+' source | ESC cancel';
draw();
}

// Clear sources for specific system
function clearSystemSources(sys){
PIPE_SOURCES=PIPE_SOURCES.filter(function(s){return s.sys!==sys;});
draw();
}

function closePipeBar(){
const bar=document.getElementById('pipeBar');
if(bar)bar.style.display='none';
pipeDrawActive=false;
pendPipe=null;currentPipeSys=null;
tool={t:'sel',s:''};
document.body.style.paddingTop='0px';
document.querySelectorAll('.tb').forEach(b=>b.classList.remove('act'));
document.getElementById('cMode').textContent='Select';
draw();
}

// COMPREHENSIVE VALVE DATABASE (global scope)
var VALVE_DB={
// Isolation Valves
ball:{name:'Ball Valve',abbr:'BV',cat:'Isolation',sizes:[15,20,25,32,40,50,65,80,100,150],
pressure:16,temp:180,turns:0.25,flow:'Full Bore',col:'#1565C0',sym:'⊗',
Kv:320,pressLoss:0.05,Cv:370,bodyMat:'Brass/SS',seatMat:'PTFE',endConn:'Threaded/Flanged',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'inline'}},
eqLen:{15:0.3,20:0.4,25:0.5,32:0.6,40:0.8,50:1.0,65:1.3,80:1.5,100:2.0,150:3.0}},
gate:{name:'Gate Valve',abbr:'GV',cat:'Isolation',sizes:[15,20,25,32,40,50,65,80,100,150,200,250,300],
pressure:16,temp:200,turns:'multi',flow:'Full Bore',col:'#2E7D32',sym:'⊠',
Kv:280,pressLoss:0.08,Cv:325,bodyMat:'CI/DI/SS',seatMat:'Bronze/SS',endConn:'Flanged',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'inline'}},
eqLen:{15:0.2,20:0.3,25:0.4,32:0.5,40:0.6,50:0.8,65:1.0,80:1.2,100:1.5,150:2.0,200:2.5,250:3.5,300:4.0}},
butterfly:{name:'Butterfly Valve',abbr:'BFV',cat:'Isolation',sizes:[50,65,80,100,150,200,250,300,400,500,600],
pressure:16,temp:120,turns:0.25,flow:'Reduced',col:'#E65100',sym:'⊘',
Kv:500,pressLoss:0.12,Cv:580,bodyMat:'DI/SS',seatMat:'EPDM/NBR',endConn:'Wafer/Lug/Flanged',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'inline'}},
eqLen:{50:1.0,65:1.2,80:1.5,100:2.0,150:3.0,200:4.0,250:5.0,300:6.0,400:8.0,500:10,600:12}},
// Control/Regulation Valves
angle:{name:'Angle Valve',abbr:'AV',cat:'Control',sizes:[15,20,25],
pressure:10,temp:90,turns:0.5,flow:'Reduced',col:'#6A1B9A',sym:'∠',
Kv:4.5,pressLoss:15,Cv:5.2,bodyMat:'Brass/CP Brass',seatMat:'Ceramic',endConn:'Threaded',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'90deg'}},
eqLen:{15:3.5,20:4.5,25:5.5}},
globe:{name:'Globe Valve',abbr:'GLV',cat:'Control',sizes:[15,20,25,32,40,50,65,80,100],
pressure:16,temp:200,turns:'multi',flow:'Reduced',col:'#AD1457',sym:'⊙',
Kv:12,pressLoss:25,Cv:14,bodyMat:'Bronze/CI/SS',seatMat:'Bronze/SS',endConn:'Threaded/Flanged',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'inline'}},
eqLen:{15:5.0,20:6.5,25:8.0,32:10,40:13,50:16,65:20,80:25,100:32}},
needle:{name:'Needle Valve',abbr:'NV',cat:'Control',sizes:[6,10,15,20,25],
pressure:40,temp:200,turns:'multi',flow:'Fine Control',col:'#4E342E',sym:'▽',
Kv:0.8,pressLoss:40,Cv:0.93,bodyMat:'SS 316',seatMat:'SS/PTFE',endConn:'Compression/Threaded',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'inline'}},
eqLen:{6:4.0,10:5.0,15:6.5,20:8.0,25:10}},
// Pressure Valves
prv:{name:'Pressure Reducing Valve',abbr:'PRV',cat:'Pressure',sizes:[15,20,25,32,40,50,65,80,100],
pressure:25,temp:80,setRange:'1-6 bar',col:'#00838F',sym:'▼P',
Kv:16,pressLoss:0,Cv:18.5,bodyMat:'Bronze/DI',seatMat:'SS/EPDM',endConn:'Threaded/Flanged',
connector:{inlet:{type:'pipe',dir:'inline',label:'High Pressure IN'},outlet:{type:'pipe',dir:'inline',label:'Reduced Pressure OUT'}},
inletPressure:{min:1.5,max:25,unit:'bar'},
outletPressure:{min:0.5,max:6,unit:'bar',adjustable:true},
setPoints:{'1.5-6':{inlet:'1.5-25 bar',outlet:'1.0-6.0 bar',spring:'Blue'},
'2-8':{inlet:'3-25 bar',outlet:'2.0-8.0 bar',spring:'Red'},
'4-12':{inlet:'6-25 bar',outlet:'4.0-12.0 bar',spring:'Yellow'}},
accuracyClass:'IS:1703 Class 2',pilotOperated:false,
eqLen:{15:8,20:10,25:13,32:16,40:20,50:25,65:32,80:40,100:50}},
psv:{name:'Pressure Safety Valve',abbr:'PSV',cat:'Pressure',sizes:[15,20,25,32,40,50],
pressure:10,temp:99,col:'#D32F2F',sym:'▲P',
Kv:8,pressLoss:0,Cv:9.3,bodyMat:'Bronze/SS',seatMat:'SS',endConn:'Threaded/Flanged',
connector:{inlet:{type:'pipe',dir:'inline',label:'Pressure IN'},outlet:{type:'pipe',dir:'inline',label:'Relief OUT'}},
setPoints:{hot_water:{setP:7,blowdown:'6%',medium:'Hot Water',standard:'IS:2825'},
steam:{setP:10,blowdown:'4%',medium:'Steam',standard:'IBR'},
compressed:{setP:8,blowdown:'5%',medium:'Compressed Air',standard:'IS:2825'}},
eqLen:{15:5,20:6,25:8,32:10,40:13,50:16}},
prg:{name:'Pressure Relief Valve',abbr:'PRLV',cat:'Pressure',sizes:[15,20,25,32,40],
pressure:10,temp:99,col:'#C62828',sym:'△P',
Kv:6,pressLoss:0,Cv:7,bodyMat:'Bronze',seatMat:'PTFE',endConn:'Threaded',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'inline'}},
eqLen:{15:4,20:5,25:7,32:9,40:12}},
// Check/Non-Return Valves
check_swing:{name:'Swing Check Valve',abbr:'SCV',cat:'Check',sizes:[15,20,25,32,40,50,65,80,100,150,200],
pressure:16,temp:200,col:'#1B5E20',sym:'◁',
Kv:100,pressLoss:3.5,Cv:116,bodyMat:'Bronze/CI/DI',seatMat:'Bronze/SS',endConn:'Threaded/Flanged',
connector:{inlet:{type:'pipe',dir:'inline',label:'Flow IN'},outlet:{type:'pipe',dir:'inline',label:'Flow OUT'}},
crackingPressure:0.03,flowDir:'uni-directional',
eqLen:{15:2.0,20:2.5,25:3.0,32:4.0,40:5.0,50:6.0,65:8.0,80:10,100:13,150:20,200:25}},
check_spring:{name:'Spring Check Valve',abbr:'SPCV',cat:'Check',sizes:[15,20,25,32,40,50,65,80,100],
pressure:16,temp:150,col:'#33691E',sym:'◂',
Kv:80,pressLoss:5.0,Cv:93,bodyMat:'SS/Bronze',seatMat:'EPDM/NBR',endConn:'Threaded/Wafer',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'inline'}},
crackingPressure:0.05,flowDir:'uni-directional',
eqLen:{15:2.5,20:3.0,25:4.0,32:5.0,40:6.0,50:8.0,65:10,80:12,100:16}},
check_dual:{name:'Dual Check Valve',abbr:'DCV',cat:'Check',sizes:[15,20,25,32,40,50,65,80,100],
pressure:16,temp:120,col:'#388E3C',sym:'◄◄',
Kv:60,pressLoss:7.0,Cv:70,bodyMat:'Bronze/DI',seatMat:'Silicone',endConn:'Threaded/Flanged',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'inline'}},
crackingPressure:0.07,flowDir:'uni-directional',
eqLen:{15:3.0,20:4.0,25:5.0,32:6.5,40:8.0,50:10,65:13,80:16,100:20}},
nrv:{name:'Non-Return Valve (NRV)',abbr:'NRV',cat:'Check',sizes:[15,20,25,32,40,50,65,80,100,150],
pressure:16,temp:200,col:'#2E7D32',sym:'◁|',
Kv:90,pressLoss:4.0,Cv:104,bodyMat:'Bronze/CI/SS',seatMat:'Bronze/Rubber',endConn:'Threaded/Flanged',
connector:{inlet:{type:'pipe',dir:'inline',label:'Flow IN'},outlet:{type:'pipe',dir:'inline',label:'No Return OUT'}},
crackingPressure:0.04,flowDir:'uni-directional',
eqLen:{15:2.0,20:2.5,25:3.5,32:4.5,40:5.5,50:7.0,65:9.0,80:11,100:14,150:20}},
// Backflow Prevention
bfp_dc:{name:'Double Check Backflow',abbr:'DCBF',cat:'Backflow',sizes:[15,20,25,32,40,50],
pressure:10,temp:65,col:'#0277BD',sym:'◁◁',
Kv:40,pressLoss:14,Cv:46,bodyMat:'Bronze/DI',seatMat:'Silicone',endConn:'Threaded/Flanged',
connector:{inlet:{type:'pipe',dir:'inline',label:'Supply IN'},outlet:{type:'pipe',dir:'inline',label:'Protected OUT'}},
testPorts:2,standard:'IS:2692/ASSE 1015',
eqLen:{15:5,20:7,25:9,32:12,40:15,50:18}},
bfp_rpz:{name:'RPZ Backflow Preventer',abbr:'RPZ',cat:'Backflow',sizes:[15,20,25,32,40,50,80,100],
pressure:10,temp:65,col:'#01579B',sym:'◁R◁',
Kv:30,pressLoss:20,Cv:35,bodyMat:'Bronze/DI',seatMat:'Silicone',endConn:'Flanged',
connector:{inlet:{type:'pipe',dir:'inline',label:'Supply IN'},outlet:{type:'pipe',dir:'inline',label:'Protected OUT'},relief:{type:'drain',dir:'down',label:'Relief Drain'}},
testPorts:4,standard:'IS:2692/ASSE 1013',reliefDrain:true,
eqLen:{15:8,20:10,25:13,32:16,40:20,50:25,80:35,100:45}},
bfp_vb:{name:'Vacuum Breaker',abbr:'VB',cat:'Backflow',sizes:[15,20,25],
pressure:6,temp:65,col:'#0288D1',sym:'◁V',
Kv:15,pressLoss:5,Cv:17,bodyMat:'Brass',seatMat:'Silicone',endConn:'Threaded',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'inline'},vent:{type:'atm',dir:'up',label:'Atm Vent'}},
eqLen:{15:2,20:3,25:4}},
// Balancing Valves
bal_static:{name:'Static Balancing Valve',abbr:'SBV',cat:'Balancing',sizes:[15,20,25,32,40,50,65,80,100,150],
pressure:16,temp:120,col:'#FF6F00',sym:'⊕B',
Kv:25,pressLoss:8,Cv:29,bodyMat:'Brass/DI',seatMat:'EPDM',endConn:'Threaded/Flanged',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'inline'},testPort:{type:'PT',label:'P/T Test Port'}},
measPorts:2,handwheel:true,lockable:true,
eqLen:{15:3,20:4,25:5,32:7,40:9,50:11,65:14,80:17,100:22,150:30}},
bal_dynamic:{name:'Dynamic Balancing Valve (PICV)',abbr:'PICV',cat:'Balancing',sizes:[15,20,25,32,40,50,65,80,100],
pressure:16,temp:120,col:'#E65100',sym:'⊕D',
Kv:'Variable',pressLoss:10,Cv:'Variable',bodyMat:'Brass/DI',seatMat:'EPDM',endConn:'Threaded/Flanged',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'inline'},actuator:{type:'signal',label:'0-10V / 4-20mA'}},
measPorts:2,actuatorType:'Modulating',flowRange:'Auto-adjusting',
eqLen:{15:4,20:5,25:7,32:9,40:11,50:14,65:18,80:22,100:28}},
// Specialty
strainer:{name:'Y-Strainer',abbr:'STR',cat:'Specialty',sizes:[15,20,25,32,40,50,65,80,100,150,200],
pressure:16,temp:200,mesh:'0.8mm',col:'#5D4037',sym:'▽Y',
Kv:150,pressLoss:3,Cv:174,bodyMat:'CI/DI/SS',seatMat:'SS Mesh',endConn:'Threaded/Flanged',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'inline'},blowdown:{type:'drain',dir:'down',label:'Blowdown'}},
meshSizes:['0.5mm','0.8mm','1.0mm','1.5mm','2.0mm'],
eqLen:{15:1.5,20:2,25:2.5,32:3,40:4,50:5,65:6.5,80:8,100:10,150:15,200:20}},
flex:{name:'Flexible Connector/Hose',abbr:'FLEX',cat:'Specialty',sizes:[10,12,15,20,25],
pressure:10,temp:90,lengths:[300,400,450,500,600,750,900,1200],col:'#78909C',sym:'≋',
Kv:50,pressLoss:2,Cv:58,bodyMat:'SS Braided',seatMat:'EPDM Inner',endConn:'BSP/Compression',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'flex'}},
eqLen:{10:0.5,12:0.6,15:0.8,20:1.0,25:1.2}},
concealed:{name:'Concealed Stop Valve',abbr:'CSV',cat:'Isolation',sizes:[15,20,25],
pressure:10,temp:90,col:'#546E7A',sym:'⊗C',
Kv:6,pressLoss:12,Cv:7,bodyMat:'Brass/CP Brass',seatMat:'Ceramic',endConn:'Threaded',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'inline'}},
wallMounted:true,chromeFinish:true,
eqLen:{15:3,20:4,25:5}},
mixer:{name:'Mixing Valve',abbr:'MXV',cat:'Control',sizes:[15,20,25],
pressure:10,temp:90,col:'#7B1FA2',sym:'⊗M',
Kv:5,pressLoss:18,Cv:5.8,bodyMat:'Brass',seatMat:'Ceramic',endConn:'Threaded/Compression',
connector:{inlet_hot:{type:'HWS',dir:'inline',label:'Hot Water IN'},inlet_cold:{type:'CWS',dir:'inline',label:'Cold Water IN'},outlet:{type:'pipe',dir:'inline',label:'Mixed OUT'}},
tempRange:'35-65°C',
eqLen:{15:4,20:5,25:7}},
float:{name:'Float Valve',abbr:'FLV',cat:'Control',sizes:[15,20,25,32,40,50],
pressure:10,temp:80,col:'#00695C',sym:'○F',
Kv:8,pressLoss:10,Cv:9.3,bodyMat:'Brass/CI',seatMat:'Rubber',endConn:'Threaded/Flanged',
connector:{inlet:{type:'pipe',dir:'inline',label:'Supply IN'},outlet:{type:'tank',dir:'down',label:'Tank Fill'}},
eqLen:{15:3,20:4,25:5,32:7,40:9,50:11}},
solenoid:{name:'Solenoid Valve (Urinal/WC Flush)',abbr:'SOV',cat:'Control',sizes:[15,20,25,32,40,50],
pressure:10,temp:80,col:'#311B92',sym:'⊗S',
Kv:6,pressLoss:15,Cv:7,bodyMat:'Brass/SS',seatMat:'EPDM/PTFE',endConn:'Threaded',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'inline'},signal:{type:'24VAC/DC',label:'Control Signal'}},
urinal_sizes:{15:{flush:'1.0-1.5L',for:'Single Urinal'},20:{flush:'1.5-3.0L',for:'Urinal/WC'},25:{flush:'3.0-6.0L',for:'WC/Group Urinal'},32:{flush:'4.5-9.0L',for:'Trough Urinal'}},
responseTime:'<0.5s',coilPower:'8-15W',
eqLen:{15:2,20:3,25:4,32:5,40:6,50:8}},
motorized:{name:'Motorized Valve',abbr:'MOV',cat:'Control',sizes:[15,20,25,32,40,50,65,80,100],
pressure:16,temp:120,col:'#1A237E',sym:'⊗M',
Kv:25,pressLoss:8,Cv:29,bodyMat:'Brass/DI',seatMat:'EPDM',endConn:'Threaded/Flanged',
connector:{inlet:{type:'pipe',dir:'inline'},outlet:{type:'pipe',dir:'inline'},actuator:{type:'signal',label:'0-10V/On-Off/Floating'}},
actuatorTorque:'5-40Nm',closingTime:'60-120s',failPosition:'NO/NC/Spring-Return',
eqLen:{15:3,20:4,25:5,32:7,40:9,50:11,65:14,80:17,100:22}},
air_vent:{name:'Automatic Air Vent',abbr:'AAV',cat:'Specialty',sizes:[15,20],
pressure:10,temp:110,col:'#B71C1C',sym:'△A',
Kv:0.2,pressLoss:0,Cv:0.23,bodyMat:'Brass',seatMat:'Float Operated',endConn:'Threaded',
connector:{inlet:{type:'pipe',dir:'up',label:'Pipe Connection'},outlet:{type:'atm',dir:'up',label:'Air Release'}},
eqLen:{15:0,20:0}},
thermo:{name:'Thermostatic Mixing Valve',abbr:'TMV',cat:'Control',sizes:[15,20,25],
pressure:10,temp:85,setRange:'35-65°C',col:'#880E4F',sym:'⊗T',
Kv:3.5,pressLoss:22,Cv:4.1,bodyMat:'Brass/Chrome',seatMat:'Wax Element',endConn:'Compression/Threaded',
connector:{inlet_hot:{type:'HWS',dir:'inline',label:'Hot IN'},inlet_cold:{type:'CWS',dir:'inline',label:'Cold IN'},outlet:{type:'pipe',dir:'inline',label:'Mixed OUT'},testPort:{type:'PT',label:'Temp Check'}},
antiScald:true,failSafe:'Cold Shutoff',standard:'TMV2/TMV3/IS:8931',
eqLen:{15:5,20:7,25:9}}
};

// Standard fixture-valve auto-connection rules (global scope)
var AUTO_CONN={
WC:{supply:[{valve:'concealed',size:15},{valve:'nrv',size:15}],waste:[{pipe:'SOL',size:100}]},
WB:{supply:[{valve:'angle',size:15},{valve:'flex',size:12,len:450}],waste:[{trap:'bottle',size:32}]},
SK:{supply:[{valve:'angle',size:15},{valve:'flex',size:12,len:450}],waste:[{trap:'bottle',size:40}]},
SH:{supply:[{valve:'concealed',size:15}],waste:[{trap:'floor',size:50}]},
BT:{supply:[{valve:'mixer',size:15}],waste:[{trap:'p-trap',size:40}]},
GY:{supply:[{valve:'ball',size:15},{valve:'nrv',size:15},{valve:'psv',size:15}],output:[{valve:'ball',size:15}]},
WM:{supply:[{valve:'ball',size:15}]},
DW:{supply:[{valve:'ball',size:15}]},
UR:{supply:[{valve:'concealed',size:15},{valve:'nrv',size:15}],waste:[{trap:'p-trap',size:40}]},
ABL:{supply:[{valve:'angle',size:15}]},
ABLM:{supply:[{valve:'angle',size:15},{valve:'flex',size:12,len:300}]},
TAP:{supply:[{valve:'angle',size:15},{valve:'flex',size:12,len:300}]},
BDT:{supply:[{valve:'angle',size:15},{valve:'flex',size:12,len:300}],waste:[{trap:'bottle',size:32}]},
HB:{supply:[{valve:'gate',size:20}]},
DF:{supply:[{valve:'ball',size:15}],waste:[{trap:'bottle',size:32}]}
};

function updatePipeSizes(){
const matKey=document.getElementById('pbMat').value;
const mat=PIPE_MAT[matKey];
const sizeSel=document.getElementById('pbSize');
sizeSel.innerHTML='';
if(mat){mat.sizes.forEach(sz=>{sizeSel.innerHTML+=`<option value="${sz}">${sz}</option>`;});}
}

function getPipeBarSize(){
return parseInt(document.getElementById('pbSize').value)||25;
}

function getPipeBarMat(){
return document.getElementById('pbMat').value||'UPVC';
}

function applyPipeBar(){
if(pendPipe){
pendPipe.size=getPipeBarSize();
pendPipe.material=getPipeBarMat();
draw();
}
}

// ═══ PIPE SIZE CHANGE HANDLER — Called when pbSize dropdown changes ═══
function onPipeSizeChange(){
var newSz=getPipeBarSize();
var _ps=PIPE_SYS[currentPipeSys]||PIPE_SYS[tool.s]||{name:'Pipe'};
// 1. If actively drawing a pending pipe, update it live
if(pendPipe){
  pendPipe.size=newSz;
  pendPipe.material=getPipeBarMat();
  document.getElementById('cMode').textContent='➡ Ø'+newSz+' '+(_ps.abbr||_ps.name)+' — Click to place, R-click/ESC stop';
  draw();
  return;
}
// 2. If a pipe is selected, change its size
if(selPP){
  var oldSz=selPP.size;
  if(oldSz===newSz)return;
  svU();
  selPP.size=newSz;
  selPP._autoSized=false;
  document.getElementById('cMode').textContent='✏ '+selPP.tag+' Ø'+oldSz+' → Ø'+newSz+'mm';
  try{uSch();}catch(e){}
  draw();
  return;
}
// 3. No active drawing/selection — just confirm
document.getElementById('cMode').textContent='Pipe size set: Ø'+newSz+'mm — Click to draw or select a pipe to resize';
}

// Start pipe system drawing

function pDbg(msg){}


// VALVE PLACEMENT
// PV,valveCounter in global

function placeValve(vType){
var v=VALVE_DB[vType];
if(!v){alert('Unknown valve: '+vType);return;}
cancelAllModes();
tool={t:'valve',s:vType};
document.getElementById('cMode').textContent='Click to place '+v.name+' (ESC stop)';
}


// Grease Trap Selection Menu
function showGTMenu(evt){
evt.stopPropagation();
var existing=document.getElementById('gtMenuPopup');
if(existing){existing.remove();return;}
var menu=document.createElement('div');
menu.id='gtMenuPopup';
menu.style.cssText='position:fixed;z-index:999999;background:#fff;border:2px solid #E65100;border-radius:8px;padding:8px;box-shadow:0 8px 24px rgba(0,0,0,0.3);max-height:400px;overflow-y:auto;font-size:0.72rem;width:300px;';
menu.style.top=(evt.clientY+5)+'px';
menu.style.left=Math.min(evt.clientX,window.innerWidth-320)+'px';
var cats={};
Object.keys(GREASE_TRAP).forEach(function(k){
var g=GREASE_TRAP[k];
if(!cats[g.cat])cats[g.cat]=[];
cats[g.cat].push({key:k,g:g});
});
var h='<div style="font-weight:700;color:#E65100;margin-bottom:6px;border-bottom:2px solid #E65100;padding-bottom:4px">🛢 Grease Trap Selection</div>';
Object.keys(cats).forEach(function(cat){
h+='<div style="font-weight:600;color:#666;margin:6px 0 3px;font-size:0.65rem;text-transform:uppercase">'+cat+'</div>';
cats[cat].forEach(function(item){
h+='<div onclick="selectGT(\''+item.key+'\');document.getElementById(\'gtMenuPopup\').remove();" style="padding:4px 8px;cursor:pointer;border-radius:4px;display:flex;justify-content:space-between;align-items:center" onmouseover="this.style.background=\'#FFF3E0\'" onmouseout="this.style.background=\'\'">';
h+='<span>'+item.g.nm+'</span>';
h+='<span style="font-size:0.6rem;color:#E65100;font-weight:600">'+item.g.cap+'L | '+item.g.flow_rate+'L/s</span>';
h+='</div>';
});
});
h+='<div style="text-align:right;margin-top:6px;"><button onclick="document.getElementById(\'gtMenuPopup\').remove()" style="padding:3px 12px;background:#eee;border:none;border-radius:3px;cursor:pointer;font-size:0.7rem">Close</button></div>';
menu.innerHTML=h;
document.body.appendChild(menu);
document.addEventListener('click',function _closeGT(e){if(!menu.contains(e.target)){menu.remove();document.removeEventListener('click',_closeGT);}},{once:false});
}
function selectGT(gtKey){
cancelAllModes();
tool={t:'equip',s:'GT',eq:gtKey};
var gt=GREASE_TRAP[gtKey];
document.getElementById('cMode').textContent='🛢 Place '+gt.nm+' — Click on drawing';
}

// Lifting Station Selection Menu
function showLSMenu(evt){
evt.stopPropagation();
var existing=document.getElementById('lsMenuPopup');
if(existing){existing.remove();return;}
var menu=document.createElement('div');
menu.id='lsMenuPopup';
menu.style.cssText='position:fixed;z-index:999999;background:#fff;border:2px solid #0D47A1;border-radius:8px;padding:8px;box-shadow:0 8px 24px rgba(0,0,0,0.3);max-height:450px;overflow-y:auto;font-size:0.72rem;width:340px;';
menu.style.top=(evt.clientY+5)+'px';
menu.style.left=Math.min(evt.clientX,window.innerWidth-360)+'px';
var cats={};
Object.keys(LIFT_STATION).forEach(function(k){
var ls=LIFT_STATION[k];
if(!cats[ls.cat])cats[ls.cat]=[];
cats[ls.cat].push({key:k,ls:ls});
});
var h='<div style="font-weight:700;color:#0D47A1;margin-bottom:6px;border-bottom:2px solid #0D47A1;padding-bottom:4px">⬆ Lifting Station Selection</div>';
Object.keys(cats).forEach(function(cat){
h+='<div style="font-weight:600;color:#666;margin:6px 0 3px;font-size:0.65rem;text-transform:uppercase;background:#E3F2FD;padding:3px 6px;border-radius:3px">'+cat+'</div>';
cats[cat].forEach(function(item){
h+='<div onclick="selectLS(\''+item.key+'\');document.getElementById(\'lsMenuPopup\').remove();" style="padding:4px 8px;cursor:pointer;border-radius:4px;display:flex;justify-content:space-between;align-items:center" onmouseover="this.style.background=\'#E3F2FD\'" onmouseout="this.style.background=\'\'">';
h+='<span style="font-weight:500">'+item.ls.nm+'</span>';
h+='<span style="font-size:0.6rem;color:#0D47A1;font-weight:600">'+item.ls.hp+'HP | '+item.ls.flow+'L/s | H:'+item.ls.head+'m</span>';
h+='</div>';
});
});
h+='<div style="text-align:right;margin-top:6px;"><button onclick="document.getElementById(\'lsMenuPopup\').remove()" style="padding:3px 12px;background:#eee;border:none;border-radius:3px;cursor:pointer;font-size:0.7rem">Close</button></div>';
menu.innerHTML=h;
document.body.appendChild(menu);
document.addEventListener('click',function _closeLS(e){if(!menu.contains(e.target)){menu.remove();document.removeEventListener('click',_closeLS);}},{once:false});
}
function selectLS(lsKey){
cancelAllModes();
tool={t:'equip',s:'LS',eq:lsKey};
var ls=LIFT_STATION[lsKey];
document.getElementById('cMode').textContent='⬆ Place '+ls.nm+' ('+ls.hp+'HP, '+ls.flow+'L/s) — Click on drawing';
}

function showValveMenu(evt){
evt.stopPropagation();
var menu=document.getElementById('valveMenuPopup');
if(menu){menu.style.display=menu.style.display==='block'?'none':'block';return;}
// Create popup menu
menu=document.createElement('div');
menu.id='valveMenuPopup';
menu.style.cssText='position:fixed;z-index:999999;background:#fff;border:2px solid #1565C0;border-radius:8px;padding:8px;box-shadow:0 8px 24px rgba(0,0,0,0.3);max-height:400px;overflow-y:auto;font-size:0.72rem;width:280px;';
menu.style.top=(evt.clientY+5)+'px';
menu.style.left=Math.min(evt.clientX,window.innerWidth-300)+'px';
var cats={};
Object.keys(VALVE_DB).forEach(function(k){
var v=VALVE_DB[k];
if(!cats[v.cat])cats[v.cat]=[];
cats[v.cat].push({key:k,v:v});
});
var h='<div style="font-weight:700;color:#1565C0;margin-bottom:6px;border-bottom:2px solid #1565C0;padding-bottom:4px">All Valves & Accessories</div>';
Object.keys(cats).forEach(function(cat){
h+='<div style="font-weight:600;color:#666;margin:6px 0 3px;font-size:0.65rem">'+cat+'</div>';
cats[cat].forEach(function(item){
h+='<div onclick="placeValve(\''+item.key+'\');document.getElementById(\'valveMenuPopup\').style.display=\'none\'" style="padding:3px 6px;cursor:pointer;border-radius:3px;display:flex;align-items:center;gap:6px" onmouseover="this.style.background=\'#E3F2FD\'" onmouseout="this.style.background=\'\'"><span style="color:'+item.v.col+';font-weight:700;width:20px">'+item.v.sym+'</span><span>'+item.v.name+' ('+item.v.abbr+')</span><span style="font-size:0.55rem;color:#999;margin-left:auto">'+item.v.sizes.slice(0,4).join(',')+'mm</span></div>';
});
});
h+='<div style="text-align:center;margin-top:6px"><button onclick="document.getElementById(\'valveMenuPopup\').style.display=\'none\'" style="padding:3px 12px;background:#eee;border:1px solid #ccc;border-radius:3px;cursor:pointer;font-size:0.65rem">Close</button></div>';
menu.innerHTML=h;
document.body.appendChild(menu);
// Close on outside click
setTimeout(function(){document.addEventListener('click',function _cl(e){if(!menu.contains(e.target)){menu.style.display='none';document.removeEventListener('click',_cl);}},true);},100);
}

// Enhanced placeFixture with variant selector
function placeFixture(fxType){
var info=PLUMB_FIX[fxType];
if(!info)return;
cancelAllModes();
// Show variant selector popup
var existing=document.getElementById('fixVariantPopup');
if(existing)existing.remove();
var popup=document.createElement('div');
popup.id='fixVariantPopup';
popup.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #5D4037;border-radius:10px;padding:16px;box-shadow:0 8px 24px rgba(0,0,0,0.3);font-family:Outfit,sans-serif;min-width:320px;max-width:450px;';
var h='<div style="font-weight:700;font-size:0.95rem;color:#5D4037;margin-bottom:10px;border-bottom:2px solid #5D4037;padding-bottom:6px">'+info.name+'</div>';
// Info row
h+='<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:10px;font-size:0.7rem">';
h+='<div style="background:#f5f5f5;padding:4px 6px;border-radius:4px"><b>FU:</b> '+(FIX_FU[fxType]?.fu||0)+'</div>';
h+='<div style="background:#FFF8E1;padding:4px 6px;border-radius:4px;border:1px solid #FFB300"><b>Elev:</b> <input id="spkPlaceElev" type="number" value="'+info.elev_mm+'" min="500" max="25000" step="25" style="width:60px;padding:2px;border:1px solid #FFB300;border-radius:3px;font-size:0.7rem;font-weight:700;background:#FFF8E1">mm</div>';
h+='<div style="background:#f5f5f5;padding:4px 6px;border-radius:4px"><b>Rough:</b> '+info.rough_in+'mm</div></div>';
// Variant selector
h+='<div style="font-weight:600;font-size:0.75rem;margin-bottom:4px">Select Type:</div>';
h+='<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:12px">';
info.variants.forEach(function(v,i){
h+='<button onclick="selectFixVariant(\''+fxType+'\','+i+',\''+v.replace(/'/g,"\\'")+'\')" style="padding:4px 10px;border:1px solid '+(i===0?'#5D4037':'#ccc')+';background:'+(i===0?'#EFEBE9':'#fff')+';border-radius:15px;font-size:0.68rem;cursor:pointer;font-family:Outfit">'+v+'</button>';
});
h+='</div>';
// Connections info
h+='<div style="font-weight:600;font-size:0.72rem;margin-bottom:4px">Auto-Connections:</div>';
h+='<div style="font-size:0.65rem;margin-bottom:10px;background:#f9f9f9;padding:6px;border-radius:4px">';
info.connectors.forEach(function(c){
var vName=c.valve?VALVE_DB[c.valve]?.name||c.valve:'—';
h+='<div style="display:flex;justify-content:space-between;padding:2px 0"><span style="color:'+(PIPE_SYS[c.type]?.col||'#333')+'">● '+c.type+' Ø'+c.size+'</span><span>@'+c.elev+'mm</span><span>'+(c.valve?vName:'')+(c.flex?' + Flex':'')+(c.trap?' + '+c.trap:'')+'</span></div>';
});
h+='</div>';
// Place button
h+='<div style="display:flex;gap:8px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'fixVariantPopup\').remove()" style="padding:5px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer;font-size:0.75rem">Cancel</button>';
h+='<button onclick="confirmPlaceFixture(\''+fxType+'\')" style="padding:5px 14px;background:#5D4037;color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700;font-size:0.75rem">Place on Drawing</button>';
h+='</div>';
popup.innerHTML=h;
document.body.appendChild(popup);
window._selFixVariant=0;
}

function selectFixVariant(fxType,idx,name){
window._selFixVariant=idx;
// Update button styles
var popup=document.getElementById('fixVariantPopup');
if(popup){
var btns=popup.querySelectorAll('button');
btns.forEach(function(b,i){
if(i<PLUMB_FIX[fxType].variants.length){
b.style.border=i===idx?'2px solid #5D4037':'1px solid #ccc';
b.style.background=i===idx?'#EFEBE9':'#fff';
}
});
}
}

function confirmPlaceFixture(fxType){
var customElev=parseInt(document.getElementById('spkPlaceElev')?.value);
document.getElementById('fixVariantPopup')?.remove();
var info=PLUMB_FIX[fxType];
if(!info)return;
var variant=info.variants[window._selFixVariant||0]||info.variants[0];
tool={t:'fixture',s:fxType,variant:variant};
if(customElev&&customElev!==info.elev_mm){tool._customElev=customElev;}
document.getElementById('cMode').textContent='Click to place '+info.name+' ('+variant+')'+(customElev?' EL:'+customElev+'mm':'')+' — ESC stop';
}

// ZOOM COMMANDS
function zoomIn(){
var cx2=cv.width/2,cy2=cv.height/2;
var oldZm=zm;zm=Math.min(zm*1.3,200);
// Keep center point fixed
panX=cx2-(cx2-panX)*zm/oldZm;
panY=cy2-(cy2-panY)*zm/oldZm;
draw();updZmPct();
}
function zoomOut(){
var cx2=cv.width/2,cy2=cv.height/2;
var oldZm=zm;zm=Math.max(zm/1.3,0.05);
panX=cx2-(cx2-panX)*zm/oldZm;
panY=cy2-(cy2-panY)*zm/oldZm;
draw();updZmPct();
}
function panLeft(){panX+=80;draw();}
function panRight(){panX-=80;draw();}
function panUp(){panY+=80;draw();}
function panDown(){panY-=80;draw();}
function updZmPct(){var el=document.getElementById('zmPct');if(el)el.textContent=(zm*100).toFixed(0)+'%';}

function zoomToSelected(){
// Zoom into selected duct/item for detail view
var target=null;
if(selEl){target={x:(selEl.start.x+selEl.end.x)/2,y:(selEl.start.y+selEl.end.y)/2};}
else if(selIT){target={x:selIT.x,y:selIT.y};}
else{
// Zoom to last placed duct
if(D.length>0){var ld=D[D.length-1];target={x:(ld.start.x+ld.end.x)/2,y:(ld.start.y+ld.end.y)/2};}
}
if(!target){alert('Select a duct or item first, or draw a duct.');return;}
// Zoom to 300% centered on target
zm=3.0;
var cv=document.getElementById('cv');
oX=cv.width/2-target.x*zm;
oY=cv.height/2-target.y*zm;
draw();updZmPct();
document.getElementById('cMode').textContent='Zoomed to detail ('+Math.round(zm*100)+'%) — Scroll to zoom, Space+drag to pan';
}
function zoomFit(){
// Find bounding box of all elements
var minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
var hasItems=false;
D.forEach(function(d){
minX=Math.min(minX,d.start.x,d.end.x);minY=Math.min(minY,d.start.y,d.end.y);
maxX=Math.max(maxX,d.start.x,d.end.x);maxY=Math.max(maxY,d.start.y,d.end.y);hasItems=true;
});
PP.forEach(function(p){
minX=Math.min(minX,p.start.x,p.end.x);minY=Math.min(minY,p.start.y,p.end.y);
maxX=Math.max(maxX,p.start.x,p.end.x);maxY=Math.max(maxY,p.start.y,p.end.y);hasItems=true;
});
IT.forEach(function(i){minX=Math.min(minX,i.x-50);minY=Math.min(minY,i.y-50);maxX=Math.max(maxX,i.x+50);maxY=Math.max(maxY,i.y+50);hasItems=true;});
PX.forEach(function(f){minX=Math.min(minX,f.x-30);minY=Math.min(minY,f.y-30);maxX=Math.max(maxX,f.x+30);maxY=Math.max(maxY,f.y+30);hasItems=true;});
PV.forEach(function(v){minX=Math.min(minX,v.x-15);minY=Math.min(minY,v.y-15);maxX=Math.max(maxX,v.x+15);maxY=Math.max(maxY,v.y+15);hasItems=true;});
if(!hasItems){zm=1;panX=0;panY=0;draw();return;}
var pad=50;minX-=pad;minY-=pad;maxX+=pad;maxY+=pad;
var bw=maxX-minX,bh=maxY-minY;
var scX=cv.width/bw,scY=cv.height/bh;
zm=Math.min(scX,scY)*0.9;
panX=-minX*zm+(cv.width-bw*zm)/2;
panY=-minY*zm+(cv.height-bh*zm)/2;
draw();
updZmPct();
document.getElementById('cMode').textContent='Zoom to Fit | Scale: '+(zm*100).toFixed(0)+'%';
}

function toggleZoomLock(){
zoomLocked=!zoomLocked;
var btn=document.getElementById('zoomLockBtn');
if(zoomLocked){
btn.textContent='🔒Locked';
btn.style.background='#C62828';
btn.style.color='#fff';
btn.style.borderColor='#C62828';
document.getElementById('cMode').textContent='🔒 Image LOCKED — Zoom/Pan still active for detail work';
}else{
btn.textContent='🔓Lock';
btn.style.background='';
btn.style.color='#C62828';
btn.style.borderColor='transparent';
document.getElementById('cMode').textContent='🔓 Image UNLOCKED';
}
}
function zoomWindow(){
cancelAllModes();
tool={t:'sel',s:''};
document.getElementById('cMode').textContent='\uD83D\uDD0D ZOOM WINDOW: Click first corner — Click second corner | Z=repeat | Right-click/ESC cancel';
window._zoomWindowMode=true;
window._zoomPt1=null;
window._lastZoomBox=null;
}

// Handle zoom window clicks
function handleZoomWindow(p){
if(!window._zoomWindowMode)return false;
if(!window._zoomPt1){
window._zoomPt1={x:p.x,y:p.y};
document.getElementById('cMode').textContent='\uD83D\uDD0D ZOOM WINDOW: Click second corner | Right-click/ESC cancel';
return true;
}else{
var x1=Math.min(window._zoomPt1.x,p.x),y1=Math.min(window._zoomPt1.y,p.y);
var x2=Math.max(window._zoomPt1.x,p.x),y2=Math.max(window._zoomPt1.y,p.y);
var bw=x2-x1,bh=y2-y1;
if(bw>2&&bh>2){
// Calculate zoom to fit the window area — TIGHT fit with minimal padding
var cvW=cv.width,cvH=cv.height;
var scX=cvW/bw,scY=cvH/bh;
var newZm=Math.min(scX,scY)*0.95; // 95% fill — tight fit for detail viewing
// Allow very high zoom for detail inspection (up to 200x)
newZm=Math.max(0.1,Math.min(200,newZm));
// Calculate pan to center the box in viewport
var boxCX=(x1+x2)/2,boxCY=(y1+y2)/2;
panX=cvW/2-boxCX*newZm;
panY=cvH/2-boxCY*newZm;
zm=newZm;
// Store last zoom box for repeat
window._lastZoomBox={x1:x1,y1:y1,x2:x2,y2:y2};
}
window._zoomWindowMode=false;window._zoomPt1=null;
draw();updZmPct();
// Show detailed zoom info
var zoomPct=(zm*100).toFixed(0);
var areaMM_W=(bw/ppm*1000).toFixed(0);
var areaMM_H=(bh/ppm*1000).toFixed(0);
document.getElementById('cMode').textContent='\u2714 Zoom '+zoomPct+'% | Area: '+areaMM_W+'\u00D7'+areaMM_H+'mm | Z=Zoom again | F=Fit all | Scroll=Fine zoom';
return true;
}
}

function sPipe(sys){
try{
if(tool.t==='pipe'&&tool.s===sys){closePipeBar();return;}
cancelAllModes();
// Clear all selections to prevent sprinkler connect mode from intercepting pipe clicks
selPX=null;selPP=null;selPV=null;selEl=null;selIT=null;selTx=null;
if(multiSel)multiSel={items:[],fixtures:[],pipes:[],elSockets:[],lvDevices:[]};
tool={t:'pipe',s:sys};
showPipeBar(sys);
document.querySelectorAll('.tb').forEach(b=>b.classList.remove('act'));
const btn=document.getElementById('tb'+sys);
if(btn)btn.classList.add('act');
document.getElementById('cMode').textContent='Click to start '+PIPE_SYS[sys].name+' pipe';
}catch(err){
console.error('sPipe error:',err);
alert('Pipe tool error: '+err.message+'\nSystem: '+sys);
// Force recovery
tool={t:'pipe',s:sys};
var bar=document.getElementById('pipeBar');
if(bar){bar.style.display='flex';}
pipeDrawActive=true;currentPipeSys=sys;
document.getElementById('cMode').textContent='Click to start pipe (recovered)';
}
}

// Draw pipe on canvas - thin single line with system color

// ═══ V9.22: PORT MANAGEMENT HELPERS ═══
// Find nearest JBox with an unoccupied port
function findNearestFreeJBoxPort(wx,wy,type){
var best=null,bestDist=40;
EL_JBOXES.forEach(function(jb){
if(type&&jb.type!==type)return;
var d=Math.sqrt((jb.x-wx)**2+(jb.y-wy)**2);
if(d<bestDist&&jb.ports){
var freePort=jb.ports.find(function(p){return !p.occupied;});
if(freePort){best={jb:jb,port:freePort,dist:d};bestDist=d;}
}
});
return best;
}

// Get port world position on a JBox (uses same scale as drawing)
function getJBoxPortPos(jb,portDir){
// V9.24: Match draw loop dimensions exactly
var jbWmm=jb.width||150;
var trayWmm=jb.trayWidth||Math.max(50,jbWmm-50);
var rawJSide=mm2px(jbWmm)*_ctray2DScale;
var rawTrayW=mm2px(trayWmm)*_ctray2DScale;
// Same minimums as draw loop
var jSide=Math.max(rawJSide, rawTrayW*1.5, 20/zm);
var halfS=jSide/2;
var stubLen=Math.max(jSide*0.22, 4/zm);
if(portDir==='top')return{x:jb.x,y:jb.y-halfS-stubLen};
if(portDir==='bottom')return{x:jb.x,y:jb.y+halfS+stubLen};
if(portDir==='left')return{x:jb.x-halfS-stubLen,y:jb.y};
if(portDir==='right')return{x:jb.x+halfS+stubLen,y:jb.y};
return{x:jb.x,y:jb.y};
}

// Count free ports on a JBox
function countFreePorts(jb){
if(!jb.ports||!Array.isArray(jb.ports))return 0;
return jb.ports.filter(function(p){return !p.occupied;}).length;
}

// ═══ V9.24: ENHANCED JBOX RENDERING — Matches main draw loop ═══
function drawJBoxEnhanced(jb){
// V9.24: Delegated to main draw loop rendering. Kept for backward compatibility.
// This function uses same scale logic as the inline EL_JBOXES.forEach() in draw().
var jbSvc=RW_SERVICES[jb.service]||RW_SERVICES.GEN;
var jbWmm=jb.width||150;
var jbDepthMM=jb.trayDepth||jb.trayHeight||40;
var trayWmm=jb.trayWidth||Math.max(50,jbWmm-50);
var rawJSide=mm2px(jbWmm)*_ctray2DScale;
var rawTrayW=mm2px(trayWmm)*_ctray2DScale;
var jSide=Math.max(rawJSide, rawTrayW*1.5, 20/zm);
var halfS=jSide/2;
var stubPixW=Math.max(rawTrayW, 8/zm);
var halfStubW=stubPixW/2;
var stubLen=Math.max(jSide*0.22, 4/zm);
var borderCol=jbSvc.col||'#455A64';
cx.fillStyle='rgba(0,0,0,0.12)';cx.fillRect(jb.x-halfS+1.5/zm,jb.y-halfS+1.5/zm,jSide,jSide);
var bodyCol=jb.type==='ctray'?'rgba(255,152,0,0.22)':jb.type==='ceiltrunk'?'rgba(2,119,189,0.22)':'rgba(84,110,122,0.28)';
cx.fillStyle=bodyCol;cx.fillRect(jb.x-halfS,jb.y-halfS,jSide,jSide);
cx.strokeStyle=borderCol;cx.lineWidth=Math.max(1.8,2.2/zm);cx.strokeRect(jb.x-halfS,jb.y-halfS,jSide,jSide);
var lip=Math.max(2,3/zm);cx.strokeStyle=borderCol;cx.lineWidth=Math.max(0.5,0.7/zm);cx.globalAlpha=0.4;
cx.strokeRect(jb.x-halfS+lip,jb.y-halfS+lip,jSide-lip*2,jSide-lip*2);cx.globalAlpha=1.0;
var scrR=Math.max(1.5,2/zm);var scrOff=lip+scrR+1/zm;cx.fillStyle=borderCol;cx.globalAlpha=0.45;
[[jb.x-halfS+scrOff,jb.y-halfS+scrOff],[jb.x+halfS-scrOff,jb.y-halfS+scrOff],[jb.x-halfS+scrOff,jb.y+halfS-scrOff],[jb.x+halfS-scrOff,jb.y+halfS-scrOff]].forEach(function(sc){cx.beginPath();cx.arc(sc[0],sc[1],scrR,0,Math.PI*2);cx.fill();});
cx.globalAlpha=1.0;
if(jb.ports&&Array.isArray(jb.ports)){jb.ports.forEach(function(p){
  var isOcc=p.occupied;cx.fillStyle=isOcc?'rgba(144,164,174,0.25)':'rgba(200,200,200,0.08)';
  cx.strokeStyle=isOcc?borderCol:'rgba(158,158,158,0.45)';cx.lineWidth=isOcc?Math.max(1.2,1.5/zm):Math.max(0.6,0.8/zm);
  if(!isOcc)cx.setLineDash([2/zm,2/zm]);
  if(p.dir==='top'){cx.fillRect(jb.x-halfStubW,jb.y-halfS-stubLen,stubPixW,stubLen);cx.strokeRect(jb.x-halfStubW,jb.y-halfS-stubLen,stubPixW,stubLen);}
  else if(p.dir==='bottom'){cx.fillRect(jb.x-halfStubW,jb.y+halfS,stubPixW,stubLen);cx.strokeRect(jb.x-halfStubW,jb.y+halfS,stubPixW,stubLen);}
  else if(p.dir==='left'){cx.fillRect(jb.x-halfS-stubLen,jb.y-halfStubW,stubLen,stubPixW);cx.strokeRect(jb.x-halfS-stubLen,jb.y-halfStubW,stubLen,stubPixW);}
  else{cx.fillRect(jb.x+halfS,jb.y-halfStubW,stubLen,stubPixW);cx.strokeRect(jb.x+halfS,jb.y-halfStubW,stubLen,stubPixW);}
  if(!isOcc)cx.setLineDash([]);
  var px4,py4;if(p.dir==='top'){px4=jb.x;py4=jb.y-halfS-stubLen;}else if(p.dir==='bottom'){px4=jb.x;py4=jb.y+halfS+stubLen;}else if(p.dir==='left'){px4=jb.x-halfS-stubLen;py4=jb.y;}else{px4=jb.x+halfS+stubLen;py4=jb.y;}
  var pr=Math.max(2.2,3/zm);cx.fillStyle=isOcc?'#C62828':'#2E7D32';cx.beginPath();cx.arc(px4,py4,pr,0,Math.PI*2);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=0.6/zm;cx.stroke();
});}
var jtSym=(jb.juncType||'').indexOf('Cross')>=0?'\u254B':(jb.juncType||'').indexOf('Tee')>=0?'\u2524':(jb.juncType||'').indexOf('Through')>=0?'\u2550':'\u25A3';
cx.fillStyle=borderCol;cx.font='bold '+Math.max(6,8/zm)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(jtSym,jb.x,jb.y);
cx.font='bold '+Math.max(5.5,7.5/zm)+'px JetBrains Mono';cx.textAlign='center';cx.textBaseline='bottom';cx.fillStyle=borderCol;
cx.fillText(jb.tag+' '+jbWmm+'\u00D7'+jbDepthMM,jb.x,jb.y-halfS-stubLen-3/zm);
cx.font=Math.max(4.5,6/zm)+'px JetBrains Mono';cx.textBaseline='top';
cx.fillText((jb.juncType||'JBox')+' ['+jbSvc.abbr+'] EL:'+(jb.elev||'\u2014')+'mm',jb.x,jb.y+halfS+stubLen+2/zm);
if(window._selJbox===jb){cx.strokeStyle='#E91E63';cx.lineWidth=3/zm;cx.setLineDash([4/zm,2/zm]);cx.strokeRect(jb.x-halfS-stubLen-2/zm,jb.y-halfS-stubLen-2/zm,jSide+2*stubLen+4/zm,jSide+2*stubLen+4/zm);cx.setLineDash([]);}
}

// ═══ V9.22: CREATE SIMILAR — Clone element type with editable properties ═══
function createSimilarElement(){
// Determine what's selected
var selType=null,selData=null;
if(window._selRaceway){selType='raceway';selData=window._selRaceway;}
else if(window._selCtray){selType='ctray';selData=window._selCtray;}
else if(window._selTrunk){selType='trunk';selData=window._selTrunk;}
else if(selEl){selType='duct';selData=selEl;}
else if(selPP){selType='pipe';selData=selPP;}
else if(selIT){selType='item';selData=selIT;}
if(!selType){
document.getElementById('cMode').textContent='\u26A0 Select an element first (raceway, cable tray, trunking, duct, pipe) then use Create Similar';
return;
}
var ex=document.getElementById('createSimPop');if(ex)ex.remove();
var pop=document.createElement('div');pop.id='createSimPop';
pop.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:999999;background:#fff;border:2px solid #1565C0;border-radius:12px;padding:0;box-shadow:0 8px 32px rgba(0,0,0,0.35);font-family:Outfit;min-width:420px;';
var h='<div style="background:linear-gradient(135deg,#1A237E,#283593);color:#fff;padding:10px 14px;border-radius:12px 12px 0 0;font-weight:700;font-size:0.85rem">\uD83D\uDD27 Create Similar — '+selType.toUpperCase()+'</div>';
h+='<div style="padding:14px">';
if(selType==='raceway'||selType==='ctray'||selType==='trunk'){
var svc=selData.service||'GEN';
h+='<div style="margin-bottom:8px"><b>Type:</b> '+(selType==='raceway'?'Raceway':selType==='ctray'?'Cable Tray':'Trunking')+'</div>';
h+='<div style="margin-bottom:8px"><b>Current Size:</b> '+(selData.width||100)+'\u00D7'+(selData.height||40)+'mm</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
h+='<div><label style="font-size:0.7rem;font-weight:700">Width (mm)</label><br><input id="csWidth" type="number" value="'+(selData.width||100)+'" min="25" max="1000" style="width:100%;padding:5px;border:2px solid #1565C0;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:700">Height (mm)</label><br><input id="csHeight" type="number" value="'+(selData.height||40)+'" min="25" max="500" style="width:100%;padding:5px;border:2px solid #1565C0;border-radius:4px"></div>';
h+='</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
h+='<div><label style="font-size:0.7rem;font-weight:700">Elevation (mm)</label><br><input id="csElev" type="number" value="'+(selData.elev||0)+'" min="0" max="30000" step="50" style="width:100%;padding:5px;border:2px solid #1565C0;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:700">Service</label><br><select id="csSvc" style="width:100%;padding:5px;border:2px solid #1565C0;border-radius:4px">';
var svcDB=selType==='trunk'?(typeof TRUNK_SERVICES!=='undefined'?TRUNK_SERVICES:RW_SERVICES):RW_SERVICES;
if(typeof svcDB!=='undefined'){
h+='</select></div></div>';
}else{
h+='</select></div></div>';
}
h+='<div style="display:flex;gap:6px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'createSimPop\').remove()" style="padding:6px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer">Cancel</button>';
h+='<button onclick="_applyCreateSimilar(\''+selType+'\',\''+svc+'\')" style="padding:6px 14px;background:linear-gradient(135deg,#1565C0,#1976D2);color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700">\u2713 Start Drawing</button>';
h+='</div>';
}else if(selType==='duct'){
h+='<div style="margin-bottom:8px"><b>Type:</b> '+selData.type+' Duct | Size: '+(selData.w||'')+'\u00D7'+(selData.h||'')+'</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
h+='<div><label style="font-size:0.7rem;font-weight:700">Width (mm)</label><br><input id="csWidth" type="number" value="'+(selData.w||300)+'" min="100" max="3000" style="width:100%;padding:5px;border:2px solid #1565C0;border-radius:4px"></div>';
h+='<div><label style="font-size:0.7rem;font-weight:700">Height (mm)</label><br><input id="csHeight" type="number" value="'+(selData.h||200)+'" min="100" max="2000" style="width:100%;padding:5px;border:2px solid #1565C0;border-radius:4px"></div>';
h+='</div>';
h+='<div style="display:flex;gap:6px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'createSimPop\').remove()" style="padding:6px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer">Cancel</button>';
h+='<button onclick="_applyCreateSimilarDuct(\''+selData.type+'\')" style="padding:6px 14px;background:linear-gradient(135deg,#1565C0,#1976D2);color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700">\u2713 Start Drawing</button>';
h+='</div>';
}else if(selType==='pipe'){
h+='<div style="margin-bottom:8px"><b>System:</b> '+selData.sys+' | Size: '+(selData.dn||'')+'mm</div>';
h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">';
h+='<div><label style="font-size:0.7rem;font-weight:700">Diameter (mm)</label><br><input id="csDN" type="number" value="'+(selData.dn||25)+'" min="15" max="600" style="width:100%;padding:5px;border:2px solid #1565C0;border-radius:4px"></div>';
h+='</div>';
h+='<div style="display:flex;gap:6px;justify-content:flex-end">';
h+='<button onclick="document.getElementById(\'createSimPop\').remove()" style="padding:6px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer">Cancel</button>';
h+='<button onclick="_applyCreateSimilarPipe(\''+selData.sys+'\')" style="padding:6px 14px;background:linear-gradient(135deg,#1565C0,#1976D2);color:#fff;border:none;border-radius:4px;cursor:pointer;font-weight:700">\u2713 Start Drawing</button>';
h+='</div>';
}else{
h+='<div>Select a raceway, cable tray, trunking, duct or pipe to create similar.</div>';
h+='<button onclick="document.getElementById(\'createSimPop\').remove()" style="padding:6px 14px;background:#eee;border:1px solid #ccc;border-radius:4px;cursor:pointer">Close</button>';
}
h+='</div>';
pop.innerHTML=h;document.body.appendChild(pop);
// Populate service dropdown dynamically
var selSvc=document.getElementById('csSvc');
if(selSvc){
Object.keys(RW_SERVICES).forEach(function(k){
var s=RW_SERVICES[k];var o=document.createElement('option');o.value=k;o.textContent=s.abbr+' — '+s.name;
if(k===svc)o.selected=true;selSvc.appendChild(o);
});
}
}

function _applyCreateSimilar(type,svc){
var w=parseInt(document.getElementById('csWidth')?.value)||100;
var h2=parseInt(document.getElementById('csHeight')?.value)||40;
var elev=parseInt(document.getElementById('csElev')?.value)||0;
var newSvc=document.getElementById('csSvc')?.value||svc;
document.getElementById('createSimPop')?.remove();
// Start drawing with custom size
if(type==='raceway'){
rwDrawMode='raceway';rwDrawSize='RW_'+w+'x'+h2;rwDrawElev=elev;rwDrawService=newSvc;rwDrawStart=null;
// Add temporary entry to RACEWAY_DB
if(!RACEWAY_DB['RW_'+w+'x'+h2]){RACEWAY_DB['RW_'+w+'x'+h2]={name:'Raceway '+w+'\u00D7'+h2,w:w,h:h2,area:w*h2,fillArea:Math.round(w*h2*0.4),elev:elev};}
document.getElementById('cMode').textContent='\uD83D\uDD27 CREATE SIMILAR RACEWAY '+w+'\u00D7'+h2+'mm ['+newSvc+'] EL:'+elev+'mm — Click start';
}else if(type==='ctray'){
rwDrawMode='ctray';ctDrawSize='CT_CS_'+w+'x'+h2;rwDrawElev=elev;rwDrawService=newSvc;rwDrawStart=null;
if(!CTRAY_DB['CT_CS_'+w+'x'+h2]){CTRAY_DB['CT_CS_'+w+'x'+h2]={name:'Cable Tray '+w+'\u00D7'+h2,type:'Perforated',w:w,h:h2,area:w*h2,fillArea:Math.round(w*h2*0.4),material:'GI',elev:elev,is:'IS 16221',brand:'Custom',jbW:w+50};}
document.getElementById('cMode').textContent='\uD83D\uDD27 CREATE SIMILAR CABLE TRAY '+w+'\u00D7'+h2+'mm ['+newSvc+'] — Click start';
}else if(type==='trunk'){
trunkDrawMode=true;trunkDrawSize='CLT_CS_'+w+'x'+h2;trunkDrawElev=elev;trunkDrawService=newSvc;trunkDrawStart=null;
if(typeof CEIL_TRUNK_DB!=='undefined'&&!CEIL_TRUNK_DB['CLT_CS_'+w+'x'+h2]){CEIL_TRUNK_DB['CLT_CS_'+w+'x'+h2]={name:'Trunking '+w+'\u00D7'+h2,w:w,h:h2,area:w*h2,material:'GI',elev:elev};}
document.getElementById('cMode').textContent='\uD83D\uDD27 CREATE SIMILAR TRUNKING '+w+'\u00D7'+h2+'mm ['+newSvc+'] — Click start';
}
}
function _applyCreateSimilarDuct(sys){
var w=parseInt(document.getElementById('csWidth')?.value)||300;
var h2=parseInt(document.getElementById('csHeight')?.value)||200;
document.getElementById('createSimPop')?.remove();
sD(sys);
document.getElementById('cMode').textContent='\uD83D\uDD27 CREATE SIMILAR '+sys.toUpperCase()+' DUCT '+w+'\u00D7'+h2+'mm — Click start';
}
function _applyCreateSimilarPipe(sys){
var dn=parseInt(document.getElementById('csDN')?.value)||25;
document.getElementById('createSimPop')?.remove();
document.getElementById('cMode').textContent='\uD83D\uDD27 CREATE SIMILAR '+sys+' PIPE DN'+dn+'mm — Select pipe system to draw';
}

// ═══ V9.22 VERSION TAG ═══
