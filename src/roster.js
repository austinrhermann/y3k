// The five armies: [code, name, swatch]. MECHS are 'key|description', SCOUTS lists the scouts, EXTRA is [giant, soldier]
export const ARMIES={sand:['1','MERIDIAN','#a08d68'],forest:['2','HARROW','#515c4b'],slate:['3','CORDON','#5d6473'],rust:['4','RAMPART','#79594a'],grey:['5','VANTAGE','#b4b8b4']};
export const MECHS={
 sand:['teamster|Rotary, carries troops','howitzer|Shoulder siege guns','bulwark|Caged forearm rotaries','sentry|Twin guns on both arms','cask|Twin heavy cannons'],
 forest:['thicket|Netted long rifle','hoarfrost|Marksman','treeline|Hidden missile rack','whiteout|Smoke, twin rotaries','trapper|Twin guns, rockets, laser'],
 slate:['halberd|Long railgun','breaker|Twin rail cannons','mandate|Shoulder railgun, missiles','redoubt|Armored railguns','parity|Four laser arms'],
 rust:['arbor|Hose-fed box guns','mandrel|Rifle, bazooka, grenades','torque|Twin autocannons','headstock|Twin siege mortars','pall|Heavy shoulders, missiles'],
 grey:['torrent|Eight heavy rockets','deluge|Four rotaries','casemate|Armored cannons','prism|Six-beam arms','hollow|Drum-fed long gun']};
export const SCOUTS={sand:['caliber','tandem','gunner','buckler','garrison'],forest:['flurry','snowblind','windfall','thorn','drift'],slate:['ping','vector','partisan','parry','monitor'],rust:['spindle','ratchet','rivet','shroud','strut'],grey:['tick','skiff','ballast','facet','runoff']};
export const EXTRA={sand:['keep','inf_sand'],forest:['glacier','inf_forest'],slate:['mainframe','inf_slate'],rust:['buttress','inf_rust'],grey:['reservoir','inf_grey']};
// The second wave, in the order of KINDS: 'key|description'. Same six jobs in every army
export const KINDS=[['suit','POWER SUIT','S'],['carrier','TRANSPORT','S'],['tank','BATTLE TANK','T'],['strider','STRIDER','S'],['crawler','CRAWLER','M'],['assault','ASSAULT MECH','M']];
export const WAVE={
 sand:['docker|Belt-fed rotary suit','caravan|Wheeled legs, carries 6','oxbow|Twin guns, four track units','scarab|Crab, rocket boxes, four cannons','bastion|Six legs under a tank turret','quartet|Four long guns on its back'],
 forest:['thistle|Forearm rotary, netted rocket box','bramble|Six legs, hoops and nets, carries 6','ferret|Tank hunter with a very long gun','stoat|Low on four legs, long rifle, missiles','mire|Drum turret on four slab legs','stiltman|Cabin slung between its legs, long rifle'],
 slate:['warrant|One red eye, railgun arm, missiles','tumbrel|Walking blockhouse, carries 8','argus|Tank that fires through its eye','orrery|Ball on four blades, rotaries below','astrolabe|Domed optics, missiles on a mast','verdict|Two long guns behind slabs of armor'],
 rust:['brace|Box gun on one arm, grenades on the other','barge|Landing craft on tracks, carries 8','landship|Side guns and a rotary turret','trestle|Four clawed legs, autocannons, mortar','anvil|Old tank on four posts, mortar','sledge|A siege gun for each arm'],
 grey:['picket|Twin long guns over its back','outrigger|Pillar legs and a roof deck, carries 8','skerry|Hovercraft, rockets and a rotary','shoal|Four thick legs, rockets, four barrels','tortoise|Brick-armored shell, long low gun','breakwater|Twin cannon arms, wall of missiles']};
// How tall everything stands, in meters. Height decides armor, shield, speed, jump jets and how hard the guns hit
export const HEIGHT={
 // scouts, 12 to 18
 gunner:12,tandem:13.5,caliber:15,buckler:16.5,garrison:18, windfall:12,flurry:13.5,snowblind:15,thorn:16.5,drift:18, ping:12,vector:13.5,partisan:15,parry:16.5,monitor:18,
 spindle:12,ratchet:13.5,rivet:15,shroud:16.5,strut:18, tick:12,skiff:13.5,ballast:15,facet:16.5,runoff:18,
 // mechs, 20 to 35
 cask:20,sentry:23.5,howitzer:27.5,bulwark:31,teamster:35, trapper:20.5,whiteout:24,hoarfrost:27,thicket:31,treeline:34.5, parity:20,halberd:24,redoubt:27,mandate:31,breaker:34.5,
 pall:20,mandrel:23.5,torque:27.5,arbor:31,headstock:35, prism:20,hollow:23.5,casemate:27.5,deluge:31,torrent:35,
 // second wave
 docker:6.6,caravan:11,oxbow:9,scarab:12.5,bastion:18,quartet:33, thistle:7.2,bramble:11,ferret:7.2,stoat:13.5,mire:18,stiltman:33, warrant:7,tumbrel:16,argus:9.4,orrery:14.5,astrolabe:19,verdict:29,
 brace:6.6,barge:9.5,landship:10.5,trestle:15,anvil:20,sledge:30, picket:7,outrigger:17,skerry:7.6,shoal:14,tortoise:14.5,breakwater:32,
 // giants, around 60
 keep:59,glacier:60,mainframe:62,buttress:60,reservoir:61,tank:9};
// what kind of machine each of the second wave is, and the height its armor, speed and guns are worked out from. Every army's six
// weigh the same, however tall or wide they are drawn
export const KIND={},WEIGH={};{const N=[7,15,9,14.5,30,31];for(const a in WAVE)WAVE[a].forEach((q,i)=>{const k=q.split('|')[0];KIND[k]=KINDS[i][0];WEIGH[k]=N[i]})}
export const wave=a=>WAVE[a].map(q=>q.split('|')[0]);
// these are too heavy to jump
export const HEAVY=29;
// What came out of test battles between all five armies: some machines land more of their fire than others of their size, because
// of where their guns sit and which ones they have to take turns with. This evens it out by making every shot count more or less
export const FIT={
 teamster:0.96, howitzer:0.69, bulwark:1.02, sentry:0.94, cask:0.77, thicket:1.13, hoarfrost:1.04, treeline:0.86, whiteout:0.99, trapper:1.11, halberd:1.45, breaker:1.37, mandate:1.08, redoubt:1.29,
 parity:1.3, arbor:1.21, mandrel:1.2, torque:1.45, headstock:0.92, pall:0.97, torrent:0.98, casemate:0.87, prism:1.05, hollow:1.07, caliber:0.8, tandem:1.02, gunner:1.05, buckler:1.28,
 garrison:1.09, flurry:0.79, snowblind:1.16, windfall:0.73, thorn:0.88, drift:1.03, ping:0.88, vector:1.07, partisan:1.08, parry:0.95, monitor:1.11, spindle:0.97, ratchet:1.23, rivet:1.09,
 shroud:1.16, strut:1.68, tick:0.94, ballast:1.09, facet:1.02, runoff:1.13, glacier:0.87, reservoir:0.96,
 // second wave, from wars between bots
 caravan:0.92, oxbow:1.27, scarab:1.06, quartet:0.75, thistle:0.93, bramble:0.93, ferret:0.69, stoat:0.85, mire:0.93, stiltman:0.7, warrant:1.04, argus:1.21, orrery:1.48, astrolabe:1.04,
 verdict:1.19, brace:1.14, barge:1.32, landship:1.49, trestle:1.08, anvil:0.99, sledge:1.3, picket:1.12, outrigger:1.02, skerry:1.06, shoal:0.97, tortoise:1.05, breakwater:1.17};
// Some get shot down sooner than others because they have to come closer or make a bigger target. Their hull makes up for it
export const HULL={docker:1.21, caravan:1.1, oxbow:1.39, scarab:1.07, bastion:1.16, quartet:0.94, bramble:1.03, ferret:0.67, stoat:0.91, mire:0.9, stiltman:0.72, tumbrel:0.76, orrery:1.26, astrolabe:0.89,
 verdict:0.97, brace:1.06, barge:1.09, landship:1.35, anvil:1.14, sledge:1.18, picket:0.92, outrigger:1.2, skerry:1.15, shoal:0.95, tortoise:1.07, breakwater:1.15};
// the giants again, standing guard instead of marching: the ones with long arcs do better at that
export const GUARD={keep:1.4,glacier:1.4,mainframe:0.95,buttress:1.15,reservoir:1.05};
