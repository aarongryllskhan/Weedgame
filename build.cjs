// Run with Node to pack the offline edition, including all fonts and licences.
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const css = read('game.css')
  .replace('assets/county-cards.png',()=> 'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'assets/county-cards.png')).toString('base64'))
  .replace(/url\((assets\/.*?\.woff2)\)/g, (_,file) =>
  'url(data:font/woff2;base64,'+fs.readFileSync(path.join(__dirname,file)).toString('base64')+')');
const licences = ['three','bangers','barlow-condensed'].map(name=>read('assets/'+name+'-LICENSE.txt')).join('\n');
const html = read('index.html')
  .replace('<link rel="stylesheet" href="game.css">',()=>'<style>'+css+'</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>'+read(file).replace(/<\/script/gi,'<\\/script')+'</script>')
  .replace('</body>',()=>'<script type="text/plain" id="licences">'+licences+'</script></body>');
fs.writeFileSync(path.join(__dirname,'Kush County.html'),html);
