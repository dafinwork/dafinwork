import fs from 'node:fs';
const cal=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const days=cal.weeks.flatMap(w=>w.contributionDays);
if(days.length<360 || !days.every(d=>Number.isInteger(d.contributionCount)&&/^\d{4}-\d\d-\d\d$/.test(d.date))) throw Error('Incomplete calendar');
const colors=['#381b34','#653673','#a04799','#d83476','#ff5577'];
const levels=days.map(d=>d.contributionCount).filter(Boolean).sort((a,b)=>a-b);
const scale=[.25,.5,.75].map(q=>levels[Math.floor(q*levels.length)]);
let s='<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="250" viewBox="0 0 1000 250" font-family="Arial,sans-serif" fill="#f4b1cc"><style>@keyframes walk{0%{transform:translateX(0)}100%{transform:translateX(882px)}}.walk{animation:walk 28s ease-in-out infinite alternate}@media(prefers-reduced-motion:reduce){.walk{animation:none}}</style><rect width="1000" height="250" rx="15" fill="#1c0b18"/>';
const text=(x,y,v,style='')=>'<text x="'+x+'" y="'+y+'" '+style+'>'+v+'</text>';
s+=text(34,38,'CONTRIBUTIONS','font-size="17" letter-spacing="3" font-weight="bold"')+text(965,39,cal.totalContributions.toLocaleString('en-US'),'font-size="26" text-anchor="end" fill="#fff0f3"');
s+='<path d="M34 66H966" stroke="#9a365d"/><g class="walk"><g transform="translate(57 66) scale(.065)">'+fs.readFileSync('assets/emblem.svg','utf8').split('>').slice(1,-2).join('>')+'></g></g>';
let prev='';
for(const [i,w] of cal.weeks.entries()){
 const x=34+i*930/cal.weeks.length;
 for(const d of w.contributionDays){
 const date=new Date(d.date+'T00:00:00Z'),month=date.toLocaleString('en-US',{month:'short',timeZone:'UTC'});
 if(month!==prev && i>0 && i<cal.weeks.length-2 && date.getUTCDate()===1)s+=text(x,103,month,'font-size="15"');
 prev=month;
 const n=d.contributionCount;
 s+='<rect x="'+x.toFixed(1)+'" y="'+(114+date.getUTCDay()*17)+'" width="14.5" height="14" rx="3" fill="'+colors[n?1+scale.filter(t=>n>t).length:0]+'"><title>'+d.date+' · '+n+'</title></rect>';
 }}
fs.writeFileSync('assets/calendar.svg',s+'</svg>');
