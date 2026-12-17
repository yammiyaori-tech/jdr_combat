dsLoad();bootStore();

let LSOK=true;try{localStorage.setItem('_t','1');localStorage.removeItem('_t')}catch(e){LSOK=false}
if(!LSOK||location.protocol=='content:')$('#warn').innerHTML='<div class="alr">⚠ Ce mode d’ouverture risque de ne pas conserver tes fiches. Ouvre le fichier depuis Chrome (adresse file:///…) et exporte souvent (Menu → Exporter les fiches).</div>';
save();render();profileUI();showView('f');scheduleTanuki();partieBoot();ghBoot();
