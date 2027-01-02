// The five armies: [code, name, swatch]. MECHS are 'key|description', SCOUTS lists the scouts, EXTRA is [giant, soldier]
export const ARMIES={sand:['1','MERIDIAN','#a08d68'],forest:['2','HARROW','#515c4b'],slate:['3','CORDON','#5d6473'],rust:['4','RAMPART','#79594a'],grey:['5','VANTAGE','#b4b8b4']};
export const MECHS={
 sand:['teamster|Rotary, carries troops','howitzer|Shoulder siege guns','bulwark|Caged forearm rotaries','sentry|Twin guns on both arms','cask|Twin heavy cannons'],
 forest:['thicket|Netted long rifle','hoarfrost|Marksman','treeline|Hidden missile rack','whiteout|Smoke, twin rotaries','trapper|Twin guns, rockets, laser'],
 slate:['halberd|Long railgun','breaker|Twin rail cannons','mandate|Shoulder railgun, missiles','redoubt|Armored railguns','parity|Four laser arms'],
 rust:['arbor|Hose-fed box guns','mandrel|Rifle, bazooka, grenades','torque|Twin autocannons','headstock|Twin siege mortars','pall|Heavy shoulders, missiles'],
 grey:['torrent|Eight heavy rockets','deluge|Four rotaries','casemate|Armored cannons','prism|Six-beam arms','hollow|Drum-fed long gun']};
export const SCOUTS={sand:['caliber','tandem','gunner','buckler','garrison'],forest:['flurry','snowblind','windfall','thorn','drift'],slate:['ping','vector','partisan','parry','monitor'],rust:['spindle','ratchet','rivet','shroud','brute'],grey:['tick','skiff','ballast','facet','runoff']};
export const EXTRA={sand:['keep','inf_sand'],forest:['glacier','inf_forest'],slate:['mainframe','inf_slate'],rust:['colossus','inf_rust'],grey:['reservoir','inf_grey']};
// The second wave, in the order of KINDS: 'key|description'. Same six jobs in every army
export const KINDS=[['suit','POWER SUIT','S'],['carrier','TRANSPORT','S'],['tank','BATTLE TANK','T'],['strider','STRIDER','S'],['crawler','CRAWLER','M'],['assault','ASSAULT MECH','M']];
export const WAVE={
 sand:['docker|Belt-fed rotary suit','caravan|Wheeled legs, carries 6','oxbow|Twin guns, four track units','scarab|Crab, rocket boxes, four cannons','bastion|Six legs under a tank turret','quartet|Four long guns on its back'],
 forest:['poacher|Shoulder launcher, wrist gun','bramble|Six legs, hoops and nets, carries 6','ferret|Tank hunter with a very long gun','harvestman|Pod on six stilts, belly rotary','mire|Drum turret on four slab legs','stiltman|Cabin slung between its legs, long rifle'],
 slate:['lictor|Cloaked suit with a beam gun','tumbrel|Walking blockhouse, carries 8','argus|Tank that fires through its eye','orrery|Ball on four blades, rotaries below','astrolabe|Domed optics, missiles on a mast','verdict|Two long guns behind slabs of armor'],
 rust:['stoker|Scattergun and triple launcher','barge|Landing craft on tracks, carries 8','landship|Side guns and a rotary turret','trivet|Three legs under a howitzer','anvil|Old tank on four posts, mortar','ironside|Walking locomotive, siege gun'],
 grey:['picket|Twin long guns over its back','outrigger|Pillar legs and a roof deck, carries 8','skerry|Hovercraft, rockets and a rotary','skater|Glides on four skids, twin cannons','tortoise|Brick-armored shell, long low gun','frigate|Ship hull, two great gun pods']};
// How tall everything stands, in meters. Height decides armor, shield, speed, jump jets and how hard the guns hit
export const HEIGHT={
 // scouts, 12 to 18
 gunner:12,tandem:13.5,caliber:15,buckler:16.5,garrison:18, windfall:12,flurry:13.5,snowblind:15,thorn:16.5,drift:18, ping:12,vector:13.5,partisan:15,parry:16.5,monitor:18,
 spindle:12,ratchet:13.5,rivet:15,shroud:16.5,brute:18, tick:12,skiff:13.5,ballast:15,facet:16.5,runoff:18,
 // mechs, 20 to 35
 cask:20,sentry:23.5,howitzer:27.5,bulwark:31,teamster:35, trapper:20.5,whiteout:24,hoarfrost:27,thicket:31,treeline:34.5, parity:20,halberd:24,redoubt:27,mandate:31,breaker:34.5,
 pall:20,mandrel:23.5,torque:27.5,arbor:31,headstock:35, prism:20,hollow:23.5,casemate:27.5,deluge:31,torrent:35,
 // second wave
 docker:6.6,caravan:11,oxbow:9,scarab:12.5,bastion:18,quartet:33, poacher:7.4,bramble:11,ferret:7.2,harvestman:18,mire:18,stiltman:33, lictor:7,tumbrel:16,argus:9.4,orrery:14.5,astrolabe:19,verdict:29,
 stoker:6.4,barge:9.5,landship:10.5,trivet:17,anvil:20,ironside:31, picket:7,outrigger:17,skerry:7.6,skater:11,tortoise:14.5,frigate:31,
 // giants, around 60
 keep:59,glacier:60,mainframe:62,colossus:60,reservoir:61,tank:9};
// what kind of machine each of the second wave is, and the height its armor, speed and guns are worked out from. Every army's six
// weigh the same, however tall or wide they are drawn
export const KIND={},WEIGH={};{const N=[7,15,9,14.5,30,31];for(const a in WAVE)WAVE[a].forEach((q,i)=>{const k=q.split('|')[0];KIND[k]=KINDS[i][0];WEIGH[k]=N[i]})}
export const wave=a=>WAVE[a].map(q=>q.split('|')[0]);
// these are too heavy to jump
export const HEAVY=29;
// What came out of test battles between all five armies: some machines land more of their fire than others of their size, because
// of where their guns sit and which ones they have to take turns with. This evens it out by making every shot count more or less
export const FIT={
 gunner:0.94, caliber:0.96, buckler:1.13, windfall:0.92, snowblind:1.45, thorn:1.07, drift:1.14, ping:0.87, vector:0.95, parry:0.89, ratchet:1.1, brute:1.42,
 tick:0.94, skiff:0.91, ballast:1.05, runoff:0.93, cask:0.88, sentry:0.91, howitzer:0.78, teamster:0.89, trapper:1.31, hoarfrost:1.08, thicket:1.05, treeline:0.92,
 parity:1.21, halberd:1.23, redoubt:1.27, mandate:0.78, pall:0.91, mandrel:1.27, torque:1.45, headstock:0.82, prism:1.24, hollow:1.12, casemate:0.83, deluge:0.87,
 torrent:0.89, glacier:0.87, colossus:1.28, reservoir:0.96,
 // second wave, from wars between bots
 poacher:0.85, lictor:0.95, stoker:1.1, picket:1.15, caravan:0.95, tumbrel:0.9, barge:1.35, outrigger:0.95, oxbow:1.25, ferret:0.78, argus:1.2, landship:1.35,
 scarab:1.05, harvestman:1.05, orrery:1.25, skater:0.8, anvil:0.97, tortoise:0.97, quartet:0.82, stiltman:0.86, verdict:1.15, ironside:1.15, frigate:1.25};
// Some get shot down sooner than others because they have to come closer or make a bigger target. Their hull makes up for it
export const HULL={docker:1.2,poacher:0.94,lictor:0.88,stoker:1.32,picket:0.96, caravan:1.14,bramble:1.02,tumbrel:0.7,barge:1.2,outrigger:1.12, oxbow:1.36,ferret:0.7,argus:1.04,landship:1.32,skerry:1.1,
 scarab:1.06,harvestman:0.98,orrery:1.12,trivet:1.08,skater:0.98, bastion:1.18,mire:0.9,astrolabe:0.88,anvil:1.22, quartet:1.02,stiltman:0.82,verdict:0.98,ironside:1.2,frigate:1.12};
// the giants again, standing guard instead of marching: the ones with long arcs do better at that
export const GUARD={keep:1.3,glacier:1.5,mainframe:0.85,colossus:0.8,reservoir:1.1};
