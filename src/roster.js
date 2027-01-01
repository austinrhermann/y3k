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
// How tall everything stands, in meters. Height decides armor, shield, speed, jump jets and how hard the guns hit
export const HEIGHT={
 // scouts, 12 to 18
 gunner:12,tandem:13.5,caliber:15,buckler:16.5,garrison:18, windfall:12,flurry:13.5,snowblind:15,thorn:16.5,drift:18, ping:12,vector:13.5,partisan:15,parry:16.5,monitor:18,
 spindle:12,ratchet:13.5,rivet:15,shroud:16.5,brute:18, tick:12,skiff:13.5,ballast:15,facet:16.5,runoff:18,
 // mechs, 20 to 35
 cask:20,sentry:23.5,howitzer:27.5,bulwark:31,teamster:35, trapper:20.5,whiteout:24,hoarfrost:27,thicket:31,treeline:34.5, parity:20,halberd:24,redoubt:27,mandate:31,breaker:34.5,
 pall:20,mandrel:23.5,torque:27.5,arbor:31,headstock:35, prism:20,hollow:23.5,casemate:27.5,deluge:31,torrent:35,
 // giants, around 60
 keep:59,glacier:60,mainframe:62,colossus:60,reservoir:61,tank:9};
// these are too heavy to jump
export const HEAVY=29;
