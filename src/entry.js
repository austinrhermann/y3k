// One script, two lives: the game on the page, and a painter when it is started again as a background worker
if(typeof document==='undefined')import('./worker.js');
else{globalThis.SCRIPT=document.currentScript?.textContent;import('./main.js')}
