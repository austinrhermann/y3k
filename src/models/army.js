// Puts every unit in its army's paint. A model keeps the shape and panel layout it was drawn with (its texture seed)
// and takes colors, hull code and spare weapons from here
import './hardpoints.js';import {PAL,SC,as} from './kit.js';import {P5} from './f4kit.js';import * as F2 from './f2.js';import * as F3 from './f3.js';import * as F4 from './f4.js';import * as N5 from './n5.js';import {soldier,heron,vesper,ox} from './units.js';import {ARMIES,MECHS,SCOUTS,EXTRA,HEIGHT,HEAVY,WAVE,KINDS} from '../roster.js';
export const PAINT={
 sand:{...PAL.isotope,a:'#a08d68',a2:'#6f6246',a3:'#b5a47c',b:'#857a5c',c:'#a2532f',e:'#ffbf55',k:'#4f7278',u:'#8b7c5a',u2:'#6b6047'},
 forest:P5.cold,slate:PAL.coil,
 rust:{...P5.fly,a:'#79594a',a2:'#533d34',a3:'#8d6d5c',u:'#6b5144',u2:'#4f3c33'},
 grey:PAL.fusion};
// key: [model, texture seed, weapons to fill up with, paint changes, parts left off]
const GL=['gl','flk','rot'],MIS=['mis','rot','gl'],INC=['inc','gl','rot'],RKT=['rkt','rot','gl'],CLU=['clu','flk','can'],FW=['gl','rot','inc'],FL=['flk','las','gl'];
const M={
 teamster:[F2.tb_teamster,'TB-2 TEAMSTER',GL],howitzer:[F2.tb_howitzer,'TB-3 HOWITZER',GL],bulwark:[F3.tb_bulwark,'TB-7 BULWARK',GL],sentry:[F3.tb_sentry,'TB-9 SENTRY',GL,{camo:0,b:'#d6d2bc'}],cask:[F2.is_cask,'IS-2 CASK',INC],keep:[F2.tb_keep,'TB-X KEEP',GL],
 caliber:[F2.is_caliber,'IS-S CALIBER',INC],tandem:[F3.is_tandem,'IS-S TANDEM',INC,{camo:2,a2:'#6e4c3a',b:'#3c342c'}],
 thicket:[F4.cc_thicket,'CC-1 THICKET',RKT],hoarfrost:[F4.cc_hoarfrost,'CC-2 HOARFROST',RKT],treeline:[F4.cc_treeline,'CC-3 TREELINE',RKT],whiteout:[F4.cc_whiteout,'CC-7 WHITEOUT',RKT],trapper:[F2.fu_trapper,'FU-4 TRAPPER',GL],glacier:[F4.cc_glacier,'CC-X GLACIER',RKT],
 flurry:[F4.cc_flurry,'CC-S FLURRY',RKT],snowblind:[F4.cc_snowblind,'CC-S SNOWBLIND',RKT],windfall:[F4.cc_deadfall,'CC-S WINDFALL',RKT],
 halberd:[F2.co_halberd,'CO-2 HALBERD',MIS],breaker:[F2.co_breaker,'CO-3 BREAKER',MIS],mandate:[F3.co_mandate,'CO-7 MANDATE',MIS],redoubt:[F3.co_redoubt,'CO-8 REDOUBT',MIS,{b:'#d3d3cc'}],parity:[F4.nr_parity,'NR-4 PARITY',MIS],mainframe:[F4.nr_mainframe,'NR-X MAINFRAME',MIS,{k:'#352c2b'}],
 vector:[F2.co_vector,'CO-S VECTOR',MIS],partisan:[F2.co_halberd,'CO-S PARTISAN',MIS],ping:[F4.nr_ping,'NR-S PING',MIS,{k:'#352c2b'}],
 arbor:[F4.fw_arbor,'FW-1 ARBOR',FW],mandrel:[F4.fw_mandrel,'FW-2 MANDREL',FW],torque:[F4.fw_torque,'FW-3 TORQUE',FW],headstock:[F4.fw_headstock,'FW-9 HEADSTOCK',FW],pall:[F4.am_pall,'AM-8 PALL',FL],colossus:[F2.fu_colossus,'FU-X COLOSSUS',GL],
 spindle:[F4.fw_spindle,'FW-S SPINDLE',FW],ratchet:[F4.fw_ratchet,'FW-S RATCHET',MIS],
 torrent:[F4.hy_torrent,'HY-1 TORRENT',CLU],deluge:[F4.hy_deluge,'HY-5 DELUGE',CLU],casemate:[F3.is_casemate,'IS-8 CASEMATE',INC],prism:[F2.dl_prism,'DL-4 PRISM',MIS],hollow:[F4.am_hollow,'AM-1 HOLLOW',FL],reservoir:[F4.hy_reservoir,'HY-X RESERVOIR',CLU],
 // small versions of full mechs, each short a weapon or two
 gunner:[F2.tb_howitzer,'S GUNNER',GL,{},['siege_R']],buckler:[F3.tb_bulwark,'S BUCKLER',GL],thorn:[F4.cc_treeline,'S THORN',RKT],parry:[F4.nr_parity,'S PARRY',MIS,{},['arm_LL','fore_LL','arm_LR','fore_LR']],rivet:[F4.fw_torque,'S RIVET',FW],shroud:[F4.am_pall,'S SHROUD',FL],facet:[F2.dl_prism,'S FACET',MIS],
 // small versions of the giants
 garrison:[F2.tb_keep,'S GARRISON',GL],drift:[F4.cc_glacier,'S DRIFT',RKT,{},['gun']],monitor:[F4.nr_mainframe,'S MONITOR',MIS,{k:'#352c2b'}],brute:[F2.fu_colossus,'S BRUTE',GL,{},['siege_L','siege_R']],runoff:[F4.hy_reservoir,'S RUNOFF',CLU,{},['drum_R']],
 skiff:[F4.hy_skiff,'HY-S SKIFF',CLU],ballast:[F4.hy_ballast,'HY-S BALLAST',CLU],tick:[F2.dl_tick,'DL-S TICK',MIS]};
// built at scout size. Every other scout is a full mech brought down to it
const MINI=['garrison','drift','monitor','brute','runoff'],SMALL=['caliber','tandem','snowblind','windfall','vector','partisan','spindle','ratchet','ballast','gunner','buckler','thorn','parry','rivet','shroud','facet',...MINI];export const shrunk=new Set(SMALL);
// what fills an empty slot on the second wave
const GUNS={sand:GL,forest:RKT,slate:MIS,rust:FW,grey:CLU};
const TROOPS={sand:{helm:'visor',arm:1,pack:'big'},forest:{helm:'hood',mask:'full',lens:'k',cloak:1,pack:'small'},slate:{helm:'visor',vest:'lb',pack:'small'},rust:{helm:'steel',hband:'a2',mask:'full',lens:'k',arm:1,vest:'wb',pack:'rockets'},grey:{helm:'visor',arm:1,vest:'lb',pack:'tank'}};
export const LIB={heron,vesper},clsOf={heron:'A',vesper:'A'};
for(const a in ARMIES){const code=ARMIES[a][0],add=(k,cls,no)=>{const[fn,seed,gear,pt,drop]=M[k],name=`${code}-${no} ${k.toUpperCase()}`,f=as(fn,name,{...PAINT[a],...pt},{mil:1,cls,seed,gear,drop,mini:MINI.includes(k),heavy:cls==='M'&&HEIGHT[k]>HEAVY});clsOf[k]=cls;LIB[k]=shrunk.has(k)?()=>{SC.v=name;try{return f()}finally{SC.v=null}}:f};
 SCOUTS[a].forEach((k,i)=>add(k,'S','S'+(i+1)));MECHS[a].forEach((q,i)=>add(q.split('|')[0],'M','0'+(i+1)));add(EXTRA[a][0],'G','X');
 WAVE[a].forEach((q,i)=>{const k=q.split('|')[0],cls=KINDS[i][2];if(!N5[k])return;clsOf[k]=cls;LIB[k]=as(N5[k],`${code}-${'ECVLKA'[i]} ${k.toUpperCase()}`,PAINT[a],{mil:1,cls,seed:k,gear:cls==='T'||i===1?0:GUNS[a],heavy:cls==='M'})});
 LIB['tk_'+a]=as(ox,code+'-T TANK',PAINT[a],{cls:'T',seed:'FW-T TANK'});clsOf['tk_'+a]='T';
 LIB['inf_'+a]=()=>soldier(code+' TROOPER',PAINT[a],{gun:'fpv',boot:'tall',num:code,...TROOPS[a]});clsOf['inf_'+a]='I';for(const r of['lance','amr','scat','mini'])clsOf['inf_'+a+'+'+r]='I'}
