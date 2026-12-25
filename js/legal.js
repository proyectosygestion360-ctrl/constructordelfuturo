// Textos legales: aviso legal (LSSI), privacidad (RGPD y LOPDGDD), cookies y condiciones de uso.
//
// Los datos del titular están solo aquí. Lo que falta se ve marcado en la página
// hasta que se rellene; no se inventa ningún dato.
import { icon, esc } from './ui.js';

export const TITULAR = {
  nombre: 'PROYECTOS Y GESTIÓN 360, S.L.',
  nif: 'B24813073',
  domicilio: 'Polígono 3, Parcela 324, 07144 Costitx (Illes Balears)',
  registro: '',     // Registro Mercantil: tomo, folio, hoja e inscripción
  correo: 'proyectosygestion360@gmail.com', // correo para avisos legales y protección de datos
  marca: 'El Club del Constructor',
  web: 'elclubdelconstructor.org',
};

export const ACTUALIZADO = '25 de diciembre de 2026';

const dato = (v, que) => (v ? esc(v) : `<mark class="falta">${que} pendiente</mark>`);
const correo = () => (TITULAR.correo ? `<a class="textlink" href="mailto:${esc(TITULAR.correo)}">${esc(TITULAR.correo)}</a>` : dato('', 'Correo'));

const T = {
  'aviso-legal': {
    titulo: 'Aviso legal',
    intro: 'Quién está detrás de esta web y en qué condiciones puedes usarla.',
    secciones: () => [
      ['Titular de la web', `<p>En cumplimiento del artículo 10 de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI), te informamos de que esta web, <b>${esc(TITULAR.web)}</b>, y la marca <b>${esc(TITULAR.marca)}</b> son de:</p>
        <ul class="datos">
          <li><span>Razón social</span><b>${esc(TITULAR.nombre)}</b></li>
          <li><span>CIF</span><b>${dato(TITULAR.nif, 'CIF')}</b></li>
          <li><span>Domicilio</span><b>${dato(TITULAR.domicilio, 'Domicilio')}</b></li>
          <li><span>Registro</span><b>${dato(TITULAR.registro, 'Datos registrales')}</b></li>
          <li><span>Correo</span><b>${correo()}</b></li>
        </ul>`],
      ['Qué es el club', '<p>El Club del Constructor es una comunidad de empresas y autónomos de la construcción de Mallorca que firman un decálogo de buenas prácticas. La web informa sobre el club, permite darse de alta como socio y permite a los clientes pedir presupuesto a empresas socias.</p><p>El club pone en contacto a clientes y empresas, pero <b>no ejecuta obras ni es parte de los contratos</b> que firmen entre ellos.</p>'],
      ['Uso de la web', '<p>Al usar la web te comprometes a hacerlo de buena fe, sin dañarla, sin intentar entrar en zonas a las que no tienes acceso y sin publicar contenidos ilegales, falsos u ofensivos. Dentro de la plataforma de socios rigen además las <a class="textlink" href="#condiciones">condiciones de uso</a>.</p>'],
      ['Propiedad intelectual', '<p>La marca, el logotipo, el diseño, los textos y el código de la web son del titular o se usan con permiso. No se pueden copiar ni reutilizar sin autorización por escrito. Los socios conservan los derechos de las fotos y los textos que suben a su ficha.</p>'],
      ['Responsabilidad', '<p>Cuidamos que la información sea correcta y esté al día, pero no podemos garantizar que la web funcione sin interrupciones ni errores. Las fichas, valoraciones y publicaciones de los socios son responsabilidad de quien las publica. Si ves algo que no debería estar, escríbenos y lo revisamos.</p>'],
      ['Enlaces', '<p>Algunas fichas enlazan a webs de los socios. No controlamos esas webs ni respondemos de su contenido.</p>'],
      ['Ley y tribunales', '<p>Este aviso se rige por la ley española. Para cualquier conflicto, y salvo que la ley diga otra cosa (por ejemplo, si eres consumidor), son competentes los juzgados y tribunales de Palma.</p>'],
    ],
  },

  privacidad: {
    titulo: 'Política de privacidad',
    intro: 'Qué datos tratamos, para qué, durante cuánto tiempo y cómo ejercer tus derechos. Sin letra pequeña.',
    secciones: () => [
      ['Responsable', `<p>El responsable del tratamiento es <b>${esc(TITULAR.nombre)}</b> (CIF ${dato(TITULAR.nif, 'CIF')}), con domicilio en ${dato(TITULAR.domicilio, 'Domicilio')}. Puedes escribirnos a ${correo()} para cualquier cuestión sobre tus datos.</p>`],
      ['Si eres socio', `<p><b>Qué datos:</b> tu correo y contraseña (la contraseña no la vemos: la guarda cifrada el sistema de cuentas). Si entras con Google, Google nos da tu nombre, tu correo y tu foto de perfil, y no hay contraseña nuestra. También el nombre de tu empresa, tus oficios, municipio, zonas donde trabajas, tamaño y años de experiencia, el nombre y apellidos de quien firma el decálogo, y lo que tú añadas a tu ficha: teléfono, web, descripción, servicios, logo y fotos. También lo que publicas en la plataforma: trabajos, ofertas, mensajes, publicaciones, comentarios y valoraciones, y lo que apuntas en tu calendario: reuniones, invitados y si vas o no.</p>
        <p><b>Para qué:</b> darte de alta, mostrar tu ficha, permitirte usar los trabajos entre socios, la comunidad, el calendario, las reuniones, los mensajes y las solicitudes de clientes según tu plan, y avisarte por correo de lo que pasa en tu cuenta. En tus dos primeras semanas te mandamos hasta cuatro cartas para que le saques partido al club; las paras desde cualquiera de ellas o en Mis datos.</p>
        <p><b>Por qué podemos:</b> porque es necesario para darte el servicio que pides al hacerte socio (artículo 6.1.b del RGPD). Las novedades y eventos del club solo te las enviamos si lo marcas (consentimiento, artículo 6.1.a), y puedes quitarlo cuando quieras.</p>
        <p><b>Quién lo ve:</b> en cuanto te das de alta, tu ficha (nombre, oficios, municipio, zonas donde trabajas, descripción, servicios, web, fotos y valoraciones) es <b>pública</b> en el directorio de la web. Tu correo no se publica, y tu teléfono solo sale en tu página web si la enciendes. Las publicaciones de la comunidad, los trabajos y las ofertas solo los ven los socios. Los mensajes con el club, tú y quien lo administra (Alex Castells). Las conversaciones entre dos socios las abre el club, y <b>su administrador, Alex Castells, también está dentro y las lee</b>: te lo decimos en la propia conversación. Las que tuvieras con otro socio de antes del 24 de diciembre de 2026 solo las seguís viendo vosotros dos. Las reuniones abiertas las ven todos los socios, con el nombre de quien va; las que son con invitación, solo el club y sus invitados; y lo que apuntas «solo para mí», nadie más que tú.</p>`],
      ['Si eres cliente y pides presupuesto', `<p><b>Qué datos:</b> tu nombre, tu correo, tu teléfono si lo das, y la descripción, el tipo, el municipio, el presupuesto y el plazo de tu obra. También guardamos desde qué página o anuncio nos escribes, para saber qué anuncios sirven.</p>
        <p><b>Para qué:</b> revisar tu solicitud y elegir <b>una empresa socia</b> para tu obra, que te contactará y te hará su presupuesto. Si no te encaja, podemos pasar tus datos a otra en su lugar.</p>
        <p><b>Por qué podemos:</b> porque nos lo pides y das tu consentimiento al enviar el formulario (artículo 6.1.a del RGPD). Puedes retirarlo cuando quieras escribiéndonos; no afecta a lo ya hecho.</p>
        <p><b>Quién lo ve:</b> los socios con plan de pago ven la descripción de la obra sin tus datos de contacto. Tu nombre, correo y teléfono solo los recibe la empresa que el club elige para ti. Si la cambiamos por otra, la anterior deja de verlos en la plataforma.</p>`],
      ['Si hablas con el asistente de la web', `<p><b>Qué es:</b> un chat con inteligencia artificial. Contesta dudas sobre el club, te ayuda a contar tu obra y, si eres del oficio, te prepara el alta. Se puede equivocar: no cierra precios ni decide nada.</p>
        <p><b>Qué datos:</b> lo que escribes en el chat. Al empezar te preguntamos cómo te llamas, para saber con quién hablamos; puedes no decirlo. Si lo dices, se guarda con la charla y se borra con ella. Tu nombre, tu teléfono y tu correo van aparte y <b>la IA no los recibe</b>. Si los escribes en el chat, tapamos los correos, los teléfonos y los DNI antes de que lleguen a ella.</p>
        <p><b>Para qué:</b> contestarte y, si quieres, preparar tu petición de presupuesto o tu alta en el club. Cuando pides presupuesto, la IA lee la descripción de la obra y le dice al equipo si está lista para llamar, si falta algún dato o si solo quieres saber un precio. <b>La empresa la elige siempre una persona</b>, y ningún cliente se descarta de forma automática.</p>
        <p><b>Por qué podemos:</b> porque nos lo pides al escribir (artículo 6.1.b del RGPD) y por nuestro interés legítimo en atender antes a quien lo necesita (artículo 6.1.f). Puedes oponerte y pedir que lo revise solo una persona.</p>
        <p><b>Quién lo lee:</b> el equipo del club puede leer las charlas para atenderte mejor. Los socios, no.</p>
        <p><b>Si te prepara el alta:</b> guardamos los datos de tu empresa, quién firma las normas y tu correo, y te mandamos un enlace. La cuenta se crea solo cuando lo abres y eliges tu contraseña. El alta entra sola; si algo no encaja, la mira una persona. <b>Ningún alta se rechaza de forma automática.</b></p>
        <p><b>Si dejas una pregunta para que te conteste una persona:</b> usamos tu correo solo para contestarte.</p>`],
      ['Si eres socio y publicas algo en la plataforma', `<p><b>Cómo funciona:</b> lo que quieres que vean los demás (publicaciones, comentarios, trabajos, reuniones con otros, valoraciones, tu ficha, tus fotos y tu página web), y lo que escribes para pedir un trabajo o hablar con otro socio, pasa antes por el asistente del club. Es una inteligencia artificial que lee el texto, mira las fotos y le aconseja al administrador si aprobarlo. No le decimos quién lo manda, y antes tapamos los teléfonos, los correos y los DNI que haya en el texto. Al darte de alta o cambiar tu ficha sí ve el nombre de tu empresa.</p>
        <p><b>Quién decide:</b> el administrador del club. Algunas cosas las puede dejar en automático, como el alta o los cambios de tu ficha: entonces salen solas si están bien. Los trabajos, y qué socios se ponen en contacto, los decide siempre él. <b>La IA nunca rechaza nada por su cuenta</b>: lo que no ve claro lo decide una persona. Si no estás de acuerdo con una decisión, escríbenos y lo volvemos a mirar.</p>
        <p><b>El Asistente de Alex:</b> en la comunidad puede contestarte una inteligencia artificial. La reconoces por la marca «IA» junto a su nombre. Lee la publicación y sus respuestas, con tu oficio y tu municipio pero sin tu nombre. Se puede equivocar: para una decisión importante, consulta a un técnico. El administrador puede parar o borrar lo que escribe.</p>
        <p><b>Cuando el administrador pregunta por el club:</b> tiene un asistente con inteligencia artificial que le resume cómo va: qué espera su decisión, qué clientes hay, qué socios necesitan ayuda. La IA recibe esos datos <b>sin nombres de empresas ni datos de contacto</b>: cada una va con un número. No decide nada y no guardamos esas conversaciones.</p>
        <p><b>Tus trofeos:</b> guardamos qué has hecho en el club para sumarlos. Cuántos llevas y tu puesto en el ranking los ven los demás socios, dentro del club. El detalle lo ves tú y el equipo del club.</p>
        <p><b>Por qué podemos:</b> por nuestro interés legítimo en que la comunidad sea segura y seria (artículo 6.1.f del RGPD). Puedes oponerte y pedir que lo lea solo una persona.</p>
        <p><b>Lo que no pasa por ahí:</b> lo que escribes en una conversación ya abierta, tus contratos y lo que apuntas en tu calendario solo para ti.</p>
        <p><b>Cuánto se guarda:</b> lo que mandaste y la decisión, 90 días. Lo que se publica sigue publicado hasta que lo borres.</p>`],
      ['Para saber si el club funciona', '<p>Si tienes cuenta, guardamos cuándo entraste por última vez, cuántas veces has vuelto y desde dónde llegaste (un buscador, una red social o un enlace del club). El administrador ve si te has presentado, si tienes foto, si vas a reuniones y si pasas o pides trabajos, para saber a quién echar una mano. Si empiezas el alta y no la terminas, te mandamos un recordatorio. Nos basamos en nuestro interés legítimo en que el club sirva para algo (artículo 6.1.f del RGPD). Puedes oponerte escribiéndonos.</p>'],
      ['Si escribes a una empresa desde su página web', `<p>Cada empresa del club puede tener su página dentro de esta web. Si pides presupuesto ahí, <b>tus datos los recibe esa empresa y el equipo del club</b>, nadie más. Sirven para que te llame por tu obra (artículo 6.1.b del RGPD). Se borran solos a los 24 meses.</p>`],
      ['Si firmas un contrato en la plataforma', `<p><b>Qué datos:</b> los que la ley pide para un contrato: nombre o razón social, NIF, domicilio, correo y quién firma. También las condiciones de la obra, los pagos y la prueba de la firma: día, hora, dirección IP y navegador.</p>
        <p><b>Para qué:</b> escribir el contrato, que lo firméis las dos partes, mandaros la copia y poder demostrar quién firmó y qué firmó.</p>
        <p><b>Por qué podemos:</b> porque es necesario para el contrato que nos pedís preparar (artículo 6.1.b del RGPD) y por nuestro interés legítimo en guardar la prueba de la firma (artículo 6.1.f).</p>
        <p><b>Quién lo ve:</b> las dos partes y el equipo del club. Los demás socios, no. Si eres cliente, entras con un enlace que solo llega a tu correo.</p>`],
      ['Seguridad y abuso', '<p>Para evitar envíos automáticos guardamos, durante dos días, un código cifrado que no permite saber tu dirección IP. Nos basamos en nuestro interés legítimo en proteger el servicio (artículo 6.1.f del RGPD).</p>'],
      ['Cuánto tiempo', `<ul>
          <li><b>Cuenta y ficha de socio:</b> mientras sigas en el club. Si borras tu cuenta, se borran al momento tu cuenta, tu ficha, tus fotos, tus trabajos abiertos y tu calendario; tus publicaciones y comentarios en la comunidad quedan sin tu nombre, y los mensajes que enviaste siguen en la conversación de la otra persona.</li>
          <li><b>Solicitudes de clientes:</b> se borran solas a los <b>24 meses</b>, o antes si nos lo pides.</li>
          <li><b>Charlas con el asistente:</b> se borran solas a los <b>30 días</b>.</li>
          <li><b>Altas que no confirmas desde tu correo:</b> se borran solas a los <b>7 días</b>.</li>
          <li><b>Preguntas que dejas para una persona:</b> se borran solas a los <b>12 meses</b>.</li>
          <li><b>Contratos:</b> los que no se firman se borran a los <b>12 meses</b>. Los firmados se guardan <b>6 años</b>, aunque borres tu cuenta, porque la otra parte los necesita y es el plazo que marca el Código de Comercio.</li>
          <li><b>Copias de seguridad:</b> se guardan 14 días y después se borran solas.</li>
          <li>Podemos conservar bloqueado lo que exija la ley (por ejemplo, datos de facturación) durante los plazos legales.</li>
        </ul>`],
      ['Con quién trabajamos', `<p>Para que el club funcione usamos proveedores que tratan datos por cuenta nuestra, con contrato y solo para darnos el servicio:</p>
        <ul>
          <li><b>Google Cloud y Firebase</b> (Google Ireland Ltd. y Google LLC): base de datos, cuentas, archivos y alojamiento. La base de datos está en <b>Madrid</b>. El asistente usa <b>Gemini</b>, la inteligencia artificial de Google Cloud, con tratamiento en la <b>Unión Europea</b>.</li>
          <li><b>Resend</b> (Resend, Inc.): envío de los correos del club desde servidores en <b>Irlanda</b>.</li>
        </ul>
        <p>Algunos de estos proveedores son de Estados Unidos o pueden acceder a datos desde allí. En ese caso la transferencia se ampara en el Marco de Privacidad de Datos UE-EE. UU. o en las cláusulas contractuales tipo de la Comisión Europea (artículos 45 y 46 del RGPD).</p>
        <p>No vendemos tus datos ni los usamos para publicidad.</p>`],
      ['Tus derechos', `<p>Puedes pedir <b>acceso</b> a tus datos, <b>corregirlos</b>, <b>borrarlos</b>, <b>oponerte</b> o <b>limitar</b> su uso, y <b>llevártelos</b> (portabilidad). Si eres socio, desde <a class="textlink" href="#mis-datos">Mis datos</a> puedes descargarlos o borrar tu cuenta en un momento. Para lo demás, escríbenos a ${correo()}.</p>
        <p>Si crees que no hemos tratado bien tus datos, puedes reclamar ante la <b>Agencia Española de Protección de Datos</b> (<a class="textlink" href="https://www.aepd.es" target="_blank" rel="noopener">aepd.es</a>).</p>`],
      ['Edad', '<p>La plataforma es para profesionales. Para darte de alta tienes que ser mayor de edad.</p>'],
      ['Cambios', '<p>Si cambiamos esta política de forma importante, te lo diremos por correo o al entrar en la plataforma.</p>'],
    ],
  },

  cookies: {
    titulo: 'Política de cookies',
    intro: 'Esta web no usa cookies de publicidad ni de analítica. Por eso no te sale ningún aviso para aceptarlas.',
    secciones: () => [
      ['Qué guardamos en tu navegador', `<p>Solo lo imprescindible para que la web funcione, que la ley permite sin pedir consentimiento (artículo 22.2 de la LSSI):</p>
        <ul class="datos">
          <li><span>Sesión de tu cuenta</span><b>Recuerda que has entrado para no pedirte la contraseña cada vez. La guarda el sistema de cuentas de Firebase (Google) en el almacenamiento del navegador hasta que sales.</b></li>
        </ul>`],
      ['Lo que no usamos', '<p>Ni Google Analytics, ni píxeles de redes sociales, ni cookies de publicidad. Las tipografías están alojadas en la propia web, sin llamar a servidores externos.</p>'],
      ['Cómo contamos las visitas', '<p>Sumamos uno cada vez que alguien abre la web, una página, un formulario o un apartado de la plataforma. Apuntamos también si llegó desde un buscador, una red social o un enlace nuestro, si usa móvil u ordenador, a qué hora, si se queda a mirar, si la página tarda y si algo falla. <b>Solo guardamos el total de cada día.</b> No guardamos nada en tu navegador, ni tu dirección IP, ni nada que diga quién eres. Solo los aparatos de quien administra el club llevan una marca, para no contar sus propias visitas.</p>'],
      ['Cómo borrarlo', '<p>Al pulsar <b>Salir</b> se borra la sesión. También puedes borrar los datos de esta web desde la configuración de tu navegador.</p>'],
      ['Si esto cambia', '<p>Si algún día añadimos cualquier cookie que no sea imprescindible, te pediremos permiso antes con un aviso claro, con la opción de rechazarla igual de fácil que de aceptarla.</p>'],
    ],
  },

  condiciones: {
    titulo: 'Condiciones de uso',
    intro: 'Las reglas de la plataforma de socios. Cortas y claras, como el decálogo.',
    secciones: () => [
      ['Quién puede ser socio', `<p>Empresas y autónomos del sector de la construcción que trabajan en Mallorca, mayores de edad y con capacidad para contratar. Al darte de alta firmas el <a class="textlink" href="#decalogo">Decálogo del Constructor</a>. El alta es automática. El club puede dejarla en espera para mirarla, y puede retirar a quien no cumpla estas condiciones o el decálogo.</p>`],
      ['Tu cuenta', '<p>Eres responsable de lo que se haga con tu cuenta. Usa una contraseña que no uses en otro sitio y no la compartas. Los datos de tu ficha tienen que ser ciertos y estar al día.</p>'],
      ['Tu página web', '<p>Es opcional y la enciendes o la apagas tú. Sale con los datos de tu ficha, así que respondes de que sean ciertos y de que las fotos sean tuyas o tengas permiso para usarlas. Los clientes que te escriban desde ella te llegan a ti directamente. El club puede apagarla si incumple estas condiciones o el decálogo.</p>'],
      ['Planes', `<p>Hay un plan <b>Gratis</b> y planes de pago (<b>Premium</b>, <b>VIP</b> y <b>Empresa</b>) con las ventajas que se explican en <a class="textlink" href="#planes">Planes</a>. Mientras el pago no esté automatizado, el plan se activa cuando el equipo del club confirma el cobro. Los precios incluyen o no impuestos según se indique en cada caso. Puedes dejar un plan de pago cuando quieras; seguirás con sus ventajas hasta el final del periodo pagado.</p>`],
      ['Solicitudes de clientes', '<p>El club elige <b>una sola empresa</b> para cada cliente. Puedes apuntarte a los que te interesen, y el club decide. Si te elige, te comprometes a contactar con el cliente con rapidez y a darle un presupuesto serio. Las solicitudes las ven a la vez los socios Premium, VIP y Empresa y quien se haya ganado un cliente con trofeos: ningún plan va antes que otro. Para elegir, el club mira el oficio, la zona, si tienes hueco, las opiniones y cuánto hace que no recibes un cliente. Poder apuntarte no garantiza que te llegue uno. La comisión del club, si la hay, se indica en la propia solicitud y solo se aplica si firmas la obra.</p>'],
      ['Trofeos por ayudar', '<p>Presentarte, contestar a otros, enseñar obras, pasar trabajos, que se firmen y recibir buenas opiniones da trofeos. Con 100, aunque tu plan sea Gratis, ves los clientes que piden presupuesto y te apuntas a los que quieras hasta que el club te da uno. Para otro, hacen falta otros 100. Quien se ganó 30 días antes de este cambio los conserva. Los trofeos no son dinero, no se venden ni se pasan a otro. Lo que se borra deja de sumar, y el club puede quitar los que se consigan con mensajes vacíos o cuentas falsas.</p>'],
      ['Obras que os pasáis entre socios', '<p>El trabajo que quieres pasar se lo mandas al administrador del club, y él decide <b>qué socio lo hace</b>. Antes puede enseñarlo en la comunidad para saber quién lo quiere.</p><p><b>Los porcentajes:</b> quien pasa el trabajo dice qué porcentaje pide. Aparte, el club se puede llevar otro por poneros en contacto. Los dos los <b>acordáis el administrador y tú</b> antes de pasar el trabajo a nadie. Se calculan sobre lo que vale el trabajo sin IVA y los paga quien lo hace, solo si la obra se hace. Salen en la ficha del trabajo y en el contrato, así que los sabes antes de firmar. Si no te convencen, puedes decir que no. A quien busca empleo no se le cobra nada.</p><p>Lo demás (precio, plazos y pagos) lo acordáis vosotros. Antes de cerrar y valorar una obra que se pasa, los dos tenéis que firmar el contrato en la plataforma. El club no es parte de esos acuerdos ni responde de su cumplimiento, pero sí puede actuar si alguien incumple el decálogo.</p>'],
      ['Contratos y firma', '<p>La plataforma escribe el contrato con los datos que ponéis y lo firmáis por internet las dos partes. Es una <b>firma electrónica simple</b>: vale como prueba y guarda quién firma, cuándo y qué texto (Reglamento europeo 910/2014, eIDAS). El modelo es general: léelo entero y, si la obra es grande o tiene algo especial, pide que lo mire un abogado antes de firmar.</p><p>Quien pone los datos responde de que sean ciertos. Los pagos se hacen fuera de la plataforma, entre vosotros: aquí solo se apuntan.</p>'],
      ['Valoraciones', '<p>Solo puede valorar quien ha trabajado con otro socio, y una vez por trabajo. Las valoraciones tienen que ser honestas y basadas en hechos. Un socio con tres o más valoraciones y una media por debajo de 3 pasa a revisión.</p>'],
      ['Lo que no se permite', '<ul><li>Publicar datos falsos, contenido ilegal, ofensivo o que no sea tuyo.</li><li>Usar los datos de otros socios o de clientes para algo distinto de lo que se compartieron.</li><li>Enviar publicidad no pedida por mensajes.</li><li>Intentar saltarse las limitaciones de los planes o la seguridad de la plataforma.</li></ul>'],
      ['Suspensión y baja', '<p>Si se incumplen estas condiciones o el decálogo, el equipo puede retirar contenidos o suspender la cuenta, y te lo explicará por correo. Tú puedes darte de baja cuando quieras desde <a class="textlink" href="#mis-datos">Mis datos</a>.</p>'],
      ['Responsabilidad', '<p>El club pone los medios para que la plataforma funcione bien, pero no garantiza que no haya interrupciones. No responde de las obras ni de los acuerdos entre socios y clientes, que son de quienes los firman. Con los clientes que piden presupuesto, el club se compromete a elegir la empresa, a hablar con ella si hay un problema y a proponer otra si no encaja.</p>'],
      ['Cambios y ley aplicable', '<p>Si cambiamos estas condiciones te avisaremos con antelación. Se rigen por la ley española y, para cualquier conflicto, son competentes los juzgados y tribunales de Palma.</p>'],
    ],
  },
};

export function legal(nombre) {
  const t = T[nombre] || T['aviso-legal'];
  const otros = Object.entries(T).filter(([k]) => k !== nombre);
  return `<section class="page narrow legal">
    <div class="wrap">
      <header class="page-h"><div><p class="kicker">Información legal</p><h1>${t.titulo}</h1><p class="sub">${t.intro}</p>
        <p class="hint">Actualizada el ${ACTUALIZADO}.</p></div></header>
      <div class="neo block prosa">
        ${t.secciones().map(([h, body]) => `<section><h2>${h}</h2>${body}</section>`).join('')}
      </div>
      <nav class="legal-nav" aria-label="Otros textos legales">${otros.map(([k, x]) => `<a class="btn line sm" href="#${k}"><span>${x.titulo}</span><i class="chip">${icon('arrow', 14)}</i></a>`).join('')}</nav>
    </div>
  </section>`;
}
