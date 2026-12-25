// plan.js : qué dice cada página. t = tipo · f = fondo · p = línea pequeña · g = palabra clave · s = apoyo de abajo
const O='#17171a',B='#ffffff',A='#FFC42E',BA='#C24A2B';
module.exports={
senal:{e:[90,88],c:B,k:A,pag:[
 {f:'a2',fg:'r/fa2.png',p:'¿Me lo das',g:'por escrito?',gs:172,s:'Con el nombre de la empresa, los materiales, el precio y las fechas.'},
 {f:'a3',fg:'r/fa3.png',p:'¿Cuánto ahora y',g:'cuánto al final?',s:'Una parte para empezar, con recibo. Y lo último, con la obra terminada.'},
 {f:'a4',fg:'r/fa4.png',p:'Y si algo cambia,',g:'¿me avisas antes?',s:'El precio nuevo, por escrito y con tu sí. Antes de tocar nada.'},
 {f:'a5',fg:'r/fa5.png',p:'¿Las tres claras?',g:'Ahora sí.',gs:172,s:'Quien trabaja bien te contesta sin molestarse.',sy:1262},
 {f:'a6',t:'fin',p:'¿Una obra en Mallorca?',g:'Te elegimos la empresa.',s:'Una sola. Te decimos cuál es y te llama ella. Pedirlo es gratis.'}]},
pasala:{e:[96,96],c:B,k:A,pag:[
 {f:'p2',t:'nivel',r:-14,p:['Te llaman para'],g:'una cocina.',s:'Y ya tienes tres obras encima.'},
 {f:'p3',t:'nivel',r:11,p:['Le dices'],g:'«no».',gs:330,s:'Y ese cliente se va con otro.'},
 {f:'p4',t:'nivel',r:-3,p:['En el club la hace'],g:'otro socio.',s:'Tú quedas bien y el cliente tiene su cocina.'},
 {f:'p5',t:'nivel',r:0,by:816,p:['Y cuando a él no le quepa una,','te la puede pasar'],g:'a ti.',gs:320,ps:84,s:'Así nadie pierde una obra por no dar abasto.'},
 {f:'p6',t:'nivel',r:0,p:['Solos no damos abasto.'],g:'Juntos, sí.',fin:'Entrar es gratis',s:''}]},
club:{e:[120,104],c:O,k:BA,pag:[
 {f:'c2',t:'arco',a:['Gente ','del oficio'],k:'#1F5FA8',s:'Empresas, oficios y autónomos de la construcción de Mallorca.'},
 {f:'c3',t:'arco',a:['Se pasan ','trabajo'],k:'#1F6B36',s:'La obra que a uno no le cabe, la hace un compañero.'},
 {f:'c4',t:'arco',a:['Se echan ','una mano'],k:'#B87400',s:'Preguntas una duda y te contesta alguien del oficio.'},
 {f:'c5',t:'arco',a:['¿Quieres ','una obra?'],k:BA,s:'Cuéntanosla. Te elegimos una sola empresa y damos la cara por ella.'},
 {f:'c6',t:'puertas',p:'¿Por qué puerta',g:'entras?',l:[['Soy del oficio','Entrar es gratis'],['Quiero una obra','Pedir presupuesto es gratis']]}]}};
