'use strict';
// Each visitor has a preferred strain, a small order in pouches, and returning-customer dialogue.
const people=[
 ['Ziggy','Record collector',0,1,'Roxy says you’re open. Just one pouch for vinyl night, please.','Back again. I found that first pressing at last!','That’s my cue. Catch you on the flip side!'],
 ['Nova','Night DJ',1,2,'Sound check in ten. Can you sort me out?','Same set, new crowd. What’s good?','You’re on the guest list. Front row!'],
 ['Otis','Retired mechanic',0,1,'Just got the old van running. Thought I’d swing by.','Still running sweet, that van. How’s business?','Right on. See you down the road.'],
 ['Juno','Roller derby captain',2,2,'Big win tonight! What have you got for the after-party?','Still undefeated. Don’t tell the other team.','I owe you a lap of honour!'],
 ['Sal','Diner owner',1,1,'The pie’s cooling on the windowsill. I’ve got a minute.','Saved you a slice this time.','Beautiful. Coffee’s on me.'],
 ['Ace','Pool shark',2,2,'Heard there’s a new player in town. Let’s see the goods.','I’m on a streak. Fancy a rematch?','Pleasure doing business, champ.'],
 ['Mika','Mural artist',0,1,'That blank wall out front could use some colour.','Did you see the piece by the bridge?','I’ll paint you a crown someday.'],
 ['Duke','Local radio host',1,2,'You’re the talk of the county. Got a bag for me?','My listeners keep asking about this place.','Stay tuned, superstar.'],
 ['Lux','VIP • Film producer',3,2,'I’m putting together a wrap party. What looks special?','Word travels fast on set. I’m back.','You just made the credits.'],
 ['Rio','VIP • Touring singer',4,3,'Last night in town. I hear you have the good stuff.','One more encore. Show me your best.','I’ll put you on the poster!'],
 ['Faye','Set designer',3,2,'What’s new today?','Back for something fresh.','Cheers!'],
 ['Pip','Bike courier',0,1,'Quick stop before my next delivery.','Just passing through!','On my way!'],
 ['Mo','Barber',2,2,'Show me the good stuff.','Fresh cut today?','See you next week!'],
 ['Kit','Florist',1,1,'Got any fresh flowers?','Any new colours?','Beautiful!']
];
function portrait(i,sad=false){
 const [skin,hair,coat,style]=[
 ['#b76640','#322030','#eaaa21','beanie'],['#e79f7f','#3ce8d5','#b565f8','buns'],
 ['#cd774a','#ebe2d1','#218798','cap'],['#9f503c','#ff5373','#3477ca','hawk'],
 ['#ffbf79','#b03129','#e7554d','bun'],['#9d5d37','#252130','#8e64dd','hat'],
 ['#ffce99','#9254e7','#37b7a5','cap'],['#7c4337','#303344','#f38431','phones'],
 ['#f6a36b','#ff5825','#28c6ac','roxy'],['#cd895a','#ece8df','#b95ee6','hat'],['#bd6d43','#fcbd2c','#37cca4','buns'],
 ['#d78953','#69e6fa','#e77580','bun'],['#8f4830','#fbe444','#6e50cf','cap'],
 ['#ffac71','#772447','#31b5ac','hawk'],['#c27a46','#fc83c9','#71bb32','hat']][i];
 const beard=[0,2,5,7].includes(i),glasses=[0,1,5,7,9,10].includes(i);
 const hairdo={
 roxy:'<path d="M51 115L18 135 30 96 12 100 28 72 15 71 39 42Q62 5 114 26L106 9Q166 2 171 46L188 69 166 70 181 104 158 92 163 140 131 120Z"/><path fill="#ffcd2e" d="M36 70L32 42 61 49 75 22 84 46 111 25 128 50 156 48 158 67Z"/>',
 buns:'<circle cx="43" cy="54" r="36"/><circle cx="154" cy="54" r="36"/><path d="M41 126Q7 22 99 27Q192 21 155 137L130 91 58 93Z"/>',
 bun:'<circle cx="100" cy="36" r="33"/><path d="M33 134Q11 32 101 34Q178 38 163 141Z"/>',
 hawk:'<path d="M73 57L48 17 86 28 85 4 111 23 129 6 125 41 153 31 135 66Z"/>'
 }[style]||'<path d="M43 120Q17 17 98 24Q181 21 156 125Z"/>';
 const hat={
 beanie:'<path d="M40 67Q32 10 96 8Q161 6 157 69Z"/><rect x="33" y="47" width="132" height="29" rx="10"/><path fill="#fff2ce" d="M102 48h28v26h-28z"/>',
 cap:'<path d="M40 64Q33 18 88 14Q149 6 158 63Z"/><path d="M60 62Q137 40 191 62L174 75 76 72Z"/><path fill="#ffeeaa" d="M97 22l12 10-10 13-11-12Z"/>',
 hat:'<path d="M53 59L63 8 101 18 139 11 151 65Z"/><path fill="#191323" d="M52 45h96v17H52Z"/><path d="M13 50Q79 74 185 48L155 78 46 76Z"/>',
 phones:'<path d="M39 103Q11 14 100 12Q185 19 159 103" fill="none" stroke-width="12"/><rect x="23" y="74" width="26" height="51" rx="10"/><rect x="150" y="74" width="26" height="51" rx="10"/>',
 roxy:'<path d="M39 82Q40 42 103 44L141 29 139 46 164 53 135 68 138 56 71 65 56 94Z" fill="#ff6829"/><path d="M39 70L154 48 158 64 44 87Z" fill="#ffcc26"/>'
 }[style]||'';
 return `<svg viewBox="0 0 200 200" class="face" aria-hidden="true"><g stroke="#17121e" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
 <path fill="${coat}" d="M6 211L18 169 67 144 131 145 182 166 198 210Z"/>
 <path fill="${skin}" d="M75 121H124L133 158 105 193 66 159Z"/>
 <path fill="#342537" d="M32 160L67 140 101 192 135 142 164 161 140 167 148 179 117 201H82L52 178 62 169Z"/>
 <g class="portraitHead"><g fill="${hair}">${hairdo}</g>
 <g fill="${skin}"><ellipse cx="48" cy="104" rx="14" ry="18"/><ellipse cx="152" cy="104" rx="14" ry="18"/>
 <path d="M44 72Q49 37 102 39Q150 43 155 78L143 131 114 156 90 157 58 134Z"/></g>
 <path fill="#673038" opacity=".31" stroke="none" d="M47 73L138 52 64 85 75 125 105 155 92 154 60 132Z"/>
 ${beard?`<path fill="${hair}" d="M52 98L74 123 97 113 122 121 150 99 142 138 113 166 82 162 59 138Z"/>`:''}
 <path fill="white" d="M63 89L93 95Q80 116 63 89ZM112 94L141 86Q130 115 112 94Z"/>
 <path d="M81 95v4M125 94v4M62 79L92 85M113 84L141 75M101 92L96 110 109 108" fill="none"/>
 ${glasses?'<path fill="#262239" d="M49 81L99 86 146 79 139 104 116 107 101 93 88 108 61 105Z"/><path stroke="#76eff5" stroke-width="4" d="M64 98l10-10m3 12l10-10m31 10l12-12"/>':''}
 ${sad?'<path fill="none" stroke-width="6" d="M80 134Q98 112 123 131"/><path fill="#83ddff" stroke-width="3" d="M134 104q-16 21 0 20 13 0 0-20Z"/>':'<path fill="#ffedba" class="mouth" d="M81 125L124 120Q112 144 81 125Z"/>'}
 <g fill="${coat}">${hat}</g>
 <path d="M52 113q-12 18 5 20" stroke="#ffc32f" fill="none"/>
 </g></g></svg>`
}
