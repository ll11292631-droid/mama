import fs from 'node:fs';
const read=f=>fs.readFileSync('src/'+f,'utf8').replaceAll('\r\n','\n');
const game=read('_game_shell.js')
  .replace('/* ROUTES */',()=>read('_routes.js'))
  .replace('/* CORE_04A */',()=>read('_talismans.js')+'\n'+read('_v04_core_data.js'))
  .replace('/* UI_04A */',()=>read('_v04_ui_and_router.js'));
new Function(game);
fs.writeFileSync('index_new.js',game);
