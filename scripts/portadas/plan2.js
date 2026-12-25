// portadas v3: cada título vive dentro de su foto. Líneas: [clase, línea de base, tamaño, texto, estilo]
const T='#17171a',B='#ffffff',A='#FFC42E';
module.exports=[
{n:1,c:T,k:'#C24A2B',p:'El club',t:[`<svg class="a" viewBox="0 0 1080 1350" style="filter:drop-shadow(3px 5px 3px rgba(60,40,25,.30)) drop-shadow(10px 16px 16px rgba(60,40,25,.20))"><path id="ar" d="M132 866 A408 408 0 0 1 948 866" fill="none"/><text font-family="IT" font-size="126" letter-spacing="-2.5" text-anchor="middle"><textPath href="#ar" startOffset="50%"><tspan font-weight="540" fill="${T}">¿Qué es </tspan><tspan font-weight="660" fill="#C24A2B">el club?</tspan></textPath></text></svg>`]},
{n:2,c:'#141414',p:'Del oficio',ef:'brightness(0)',t:[['p',262,94,'Nos echamos','left:20px'],['g',455,232,'una mano','left:20px']]},
{n:3,c:T,k:'#A93419',p:'Tu reforma',t:[{h:534,t:[['p',346,94,'Lo que'],['g',554,268,'no se ve']],s:'<div style="position:absolute;left:0;right:0;bottom:0;height:20px;background:linear-gradient(0deg,rgba(20,50,52,.40),rgba(20,50,52,0))"></div>'}]},
{n:4,c:B,k:B,fg:1,p:'Del oficio',t:[['p',458,94,'¿Quién echa'],['g',634,200,'una mano?']]},
{n:5,c:B,k:A,fg:1,p:'Tu reforma',t:[['p',372,80,'Antes de dar la señal,'],['g',560,184,'3 preguntas']]},
{n:6,c:T,k:'#1F6B36',fg:1,p:'Del oficio',t:[['p',372,94,'Me pasó'],['g',806,500,'a mí','mix-blend-mode:multiply']]},
{n:7,c:T,k:'#D98F00',p:'Tu reforma',t:[{h:486,t:[['p',290,90,'¿Por dónde empiezo'],['g',504,192,'la reforma?']],s:''}]},
{n:8,c:B,k:A,p:'Del oficio',t:[`<div style="position:absolute;left:120px;top:868px;transform-origin:0 0;transform:rotate(-22.3deg)"><div class="p" style="left:108px;right:auto;text-align:left;top:-318px;font-size:84px">¿Te sobra una obra?</div><div class="g" style="left:0;right:auto;text-align:left;top:-236px;font-size:240px">Pásala.</div></div>`]},
{n:9,c:T,k:'#B23D22',fg:1,p:'Tu reforma',t:[['p',352,94,'¿Saltas para'],['g',562,212,'ducharte?']]},
{n:10,c:'#141414',p:'Del oficio',ef:'brightness(0)',t:[['p',322,94,'El'],['p',1196,94,'del oficio','left:668px;right:auto;text-align:left'],
 ...[['T',276,596,-27.9,'rgba(18,18,22,.90)','none'],['R',428,524,-17.9,'rgba(43,18,4,.92)','0 1.5px 0 rgba(255,205,150,.45)'],['U',566,506,-2,'#fff1e6','0 2px 3px rgba(70,20,5,.45)'],['C',714,532,15.7,'#f3f3f0','0 2px 4px rgba(0,0,0,.6)'],['O',857,588,29.2,'rgba(50,33,6,.92)','0 1.5px 0 rgba(255,240,200,.65)']].map(([l,x,y,g,c,o])=>`<div class="lz" style="left:${x}px;top:${y}px;--r:${g}deg;font-size:158px;color:${c};text-shadow:${o}">${l}</div>`)]},
{n:11,c:B,k:A,p:'Tu reforma',t:[['p',338,94,'Así elegimos'],['g',520,194,'tu empresa','background:radial-gradient(520px 300px at 50% 50%,#fff3cf 0,#FFCB45 34%,#c98f1c 72%,#8a6212 100%);-webkit-background-clip:text;color:transparent']]},
{n:12,c:T,k:'#17803F',fg:1,p:'Del oficio',t:[['p',406,94,'Enseña a quien'],['g',628,258,'empieza']]}];
