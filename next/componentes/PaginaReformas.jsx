import Icono from './Icono';
import Motor from './Motor';
import { TIPOS, OTROS, FAQ } from '../datos/obras';
import { WEB, CLUB } from '../datos/web';
import { ZONAS } from '../club/data.js';
import { SABER, F } from '../club/saber.js';

const GUIAS = [['precio-reforma-mallorca', 'Cuánto cuesta una reforma'], ['permiso-obra-mallorca', 'Qué permiso necesitas'], ['iva-reforma-vivienda', 'IVA del 10 % o del 21 %'], ['elegir-empresa-reformas', 'Cómo elegir la empresa']];

/** Lo que cambia de una obra a otra: precio que se publica (con su fuente), qué lo encarece y el permiso. */
function Saber({ t }) {
  const s = SABER[t.slug], [n, u] = F[s.fuente];
  return (
    <section className="s saber"><div className="w">
      <h2>Lo que tienes que <b>saber</b></h2>
      <div className="sb"><div className="sb-p"><h3>Cuánto cuesta</h3><b>{s.precio.replace(/ €/g, '\u00a0€')}</b><p>{s.nota}</p><small>Precio orientativo publicado por <a href={u} target="_blank" rel="noopener">{n}</a>. No es un presupuesto del club.</small></div>
        <div><h3>Qué sube el precio</h3><ul>{s.sube.map((x) => <li key={x}>{x}</li>)}</ul><a className="lk" href="/guias/precio-reforma-mallorca/">Ver todos los precios <Icono n="flecha" t={17} /></a></div>
        <div><h3>El permiso</h3><p>{s.permiso}</p><a className="lk" href="/guias/permiso-obra-mallorca/">Qué permiso necesitas <Icono n="flecha" t={17} /></a></div></div>
    </div></section>
  );
}

const foto = (f) => `/img/web/reformas/${f}.webp`;
const direccion = (t) => `${WEB}/reformas/${t ? `${t.slug}/` : ''}`;
const textos = (t) => ({
  h1: t ? t.h1 : 'Reformas y obras en Mallorca',
  titulo: t ? `${t.h1} · Presupuesto gratis` : 'Reformas en Mallorca con empresas de confianza · Presupuesto gratis',
  desc: t ? `${t.h1}. Cuéntanos ${t.de} y te elegimos una empresa de la isla que ha firmado 10 normas. Presupuesto gratis.`
    : 'Cuéntanos tu obra en dos minutos y te elegimos una empresa de Mallorca que ha firmado 10 normas. Presupuesto gratis y sin compromiso.',
});

export function metadatos(t) {
  const { titulo, desc } = textos(t), url = direccion(t), imagen = `${WEB}/img/web/reformas/${t ? `${t.foto}.webp` : 'compartir.jpg'}`;
  return { title: titulo, description: desc, alternates: { canonical: url }, robots: { index: true, follow: true, 'max-image-preview': 'large' },
    openGraph: { type: 'website', locale: 'es_ES', siteName: CLUB, url, title: titulo, description: desc, images: [imagen] }, twitter: { card: 'summary_large_image' } };
}

function datosBuscadores(t, faq) {
  const { h1, desc } = textos(t), url = direccion(t);
  const migas = [[CLUB, `${WEB}/`], ['Reformas', `${WEB}/reformas/`], ...(t ? [[t.corto, url]] : [])];
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Service', name: h1, serviceType: t ? t.corto : 'Reformas y construcción', url, description: desc, image: WEB + foto((t || TIPOS[0]).foto), areaServed: { '@type': 'AdministrativeArea', name: 'Mallorca' },
      provider: { '@id': `${WEB}/#club`, '@type': 'Organization', name: CLUB, url: `${WEB}/` } },
    { '@type': 'BreadcrumbList', itemListElement: migas.map(([name, item], n) => ({ '@type': 'ListItem', position: n + 1, name, item })) },
    { '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };
}
const json = (x) => ({ __html: JSON.stringify(x).replace(/</g, '\\u003c') });

function Campo({ id, icono, rotulo, valor, aria, children }) {
  return (
    <div className="bc" data-campo={id}>
      <button type="button" className="bf" aria-expanded="false"><i><Icono n={icono} /></i><span><small>{rotulo}</small><b data-v={id}>{valor}</b></span></button>
      <div className={`pv pv-${id}`} hidden role="dialog" aria-label={aria}>{children}</div>
    </div>
  );
}

function Buscador({ t }) {
  return (
    <form className="busca" id="pedir" autoComplete="off">
      <Campo id="que" icono="casa" rotulo="¿Qué obra?" valor={t ? t.corto : 'Elige una'} aria="¿Qué obra quieres hacer?">
        <p className="pv-t">¿Qué quieres hacer?</p>
        <div className="qg">{TIPOS.map((x) => <button key={x.slug} type="button" data-que={x.slug}><img src={foto(`${x.foto}-mini`)} alt="" loading="lazy" width="120" height="120" /><span>{x.corto}</span></button>)}</div>
        <div className="qo">{OTROS.map(([g, n]) => <button key={g} type="button" data-otro={g}>{n}</button>)}</div>
      </Campo>
      <Campo id="donde" icono="pin" rotulo="¿Dónde?" valor="Tu municipio" aria="¿Dónde es la obra?">
        <label className="pv-b"><span className="sr">Busca tu municipio</span><input type="search" placeholder="Escribe tu municipio" data-zq="" /></label>
        <ul>{ZONAS.map((z) => <li key={z}><button type="button" data-zona={z}>{z}</button></li>)}</ul>
      </Campo>
      <Campo id="cuando" icono="cal" rotulo="¿Cuándo?" valor="Elige" aria="¿Cuándo quieres empezar?">
        <div className="cr">{['Lo antes posible', 'En 1 a 3 meses', 'Más adelante', 'Solo quiero saber el precio'].map((x) => <button key={x} type="button" data-cuando={x}>{x}</button>)}</div>
        <p className="pv-s">O elige desde qué día te viene bien</p><div className="cal" data-cal="" />
      </Campo>
      <button className="bs" type="submit"><span>Pedir presupuesto</span><Icono n="flecha" t={22} /></button>
    </form>
  );
}

const Marca = ({ aria }) => <a className="rn-l" href="/" aria-label={aria}><img src="/img/emblema-128.png" alt="" width="34" height="34" /><span>{CLUB}</span></a>;

export default function PaginaReformas({ t }) {
  const ini = t || TIPOS[0], faq = t ? [...FAQ.slice(0, 4), t.q, FAQ[4]] : FAQ, tuObra = t ? t.de : 'tu obra';
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: `document.body.dataset.tipo=${JSON.stringify(t ? t.slug : '')}` }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={json(datosBuscadores(t, faq))} />
      <header className="rn"><Marca aria={`${CLUB}, inicio`} /><a className="rn-c" href="/constructores/">Soy constructor</a><button className="rn-b" type="button" data-pedir="">Pedir presupuesto</button></header>
      <main>
        <section className="hero" aria-label="Pide presupuesto">
          <div className="diapos">{TIPOS.map((x) => (
            <div key={x.slug} className={`dp${x === ini ? ' on' : ''}`} data-dp={x.slug}>
              <img {...(x === ini ? { src: foto(x.foto), fetchPriority: 'high' } : { 'data-src': foto(x.foto) })} alt="" width="1360" height="768" />
              <p className="gr" aria-hidden="true">{x.grande.map((l) => <span key={l}><b>{l}</b></span>)}</p>
            </div>))}
          </div>
          <div className="niebla" aria-hidden="true" />
          <div className="hc"><h1>{textos(t).h1}</h1><p className="hp">Cuéntanos <span data-de="">{tuObra}</span>. Te elegimos <b>una empresa de confianza</b> y damos la cara por ella.</p></div>
          <div className="aros" aria-hidden="true"><i /><i /><i /></div>
          <nav className="minis" aria-label="Tipo de obra">{TIPOS.map((x) => <button key={x.slug} type="button" data-mini={x.slug} aria-pressed={x === ini}><img src={foto(`${x.foto}-mini`)} alt="" width="120" height="120" /><span>{x.corto}</span></button>)}</nav>
          <Buscador t={t} />
        </section>

        <section className="s pasos"><div className="w">
          <h2>Tú lo cuentas. <b>Nosotros elegimos.</b></h2>
          <ol>
            <li><i>1</i><h3>Cuéntanos la obra</h3><p>Qué quieres hacer, dónde y cuándo. Son dos minutos.</p></li>
            <li><i>2</i><h3>Elegimos la empresa</h3><p>Una sola: la que encaja con tu obra. Te decimos cuál es y te llama.</p></li>
            <li><i>3</i><h3>Damos la cara</h3><p>Si algo no va bien, nos escribes. Hablamos con ella y, si hace falta, te buscamos otra.</p></li>
          </ol>
        </div></section>

        <section className="s suena"><div className="w">
          <h2>¿Te <b>suena</b>?</h2>
          <ul><li>Llamas a tres y no te contesta ninguno.</li><li>Te dan un precio y acabas pagando otro.</li><li>Te dicen dos semanas y son dos meses.</li></ul>
          <div className="filtro"><img src="/img/web/club-cuadrilla-2.webp" alt="Una cuadrilla de constructores en una obra de Mallorca" loading="lazy" width="1360" height="768" />
            <div><h3>Aquí no entra <b>cualquiera</b>.</h3>
              <ol>{[['Firma 10 normas', 'Con nombre y apellidos: precio claro, cumplir lo pactado y dar la cara al terminar.'], ['La elige una persona', 'Alguien del club mira su ficha, sus obras y sus valoraciones antes de darle tu teléfono.'], ['La elegimos para ti', 'Por el tipo de obra y por la zona. No por quién llega primero.']]
                .map(([a, b]) => <li key={a}><i><Icono n="ok" t={18} /></i><span><b>{a}</b>{b}</span></li>)}</ol>
              <a className="lk" href="/#decalogo">Leer las 10 normas <Icono n="flecha" t={17} /></a></div></div>
        </div></section>

        {t && <Saber t={t} />}

        <section className="s tipos"><div className="w">
          <h2>{t ? <>Otras <b>obras</b></> : <>¿Qué quieres <b>hacer</b>?</>}</h2>
          <div className="tg">{TIPOS.filter((x) => x !== t).map((x) => (
            <a key={x.slug} className="tc" href={`/reformas/${x.slug}/`} data-ir=""><img src={foto(x.foto)} alt={x.corto} loading="lazy" width="1360" height="768" /><span className="tp">Presupuesto gratis</span><span className="tt"><b>{x.corto}</b><small>{x.sub}</small></span><i><Icono n="flecha" t={18} /></i></a>))}
          </div>
        </div></section>

        <section className="s faq"><div className="w">
          <h2>Lo que <b>más preguntan</b></h2>
          <div>{faq.map(([q, a]) => <details key={q}><summary>{q}<i><Icono n="mas" t={18} /></i></summary><p>{a}</p></details>)}</div>
        </div></section>

        <section className="s guias"><div className="w"><h2>Antes de <b>empezar</b></h2>
          <div className="gx">{GUIAS.map(([s, n]) => <a key={s} href={`/guias/${s}/`}><b>{n}</b><i><Icono n="flecha" t={18} /></i></a>)}</div></div></section>

        <section className="fin"><img src={foto(t ? t.foto : 'nueva')} alt="" loading="lazy" width="1360" height="768" /><div><h2>Cuéntanos {tuObra}.</h2><p>Dos minutos. Gratis. Sin compromiso.</p><button className="bt" type="button" data-pedir="">Pedir presupuesto <Icono n="flecha" /></button></div></section>
      </main>
      <footer className="pie"><div className="w"><Marca />
        <nav aria-label="Pie">{TIPOS.map((x) => <a key={x.slug} href={`/reformas/${x.slug}/`} data-ir="">{x.corto}</a>)}</nav>
        <nav className="lg" aria-label="Legal"><a href="/#aviso-legal">Aviso legal</a><a href="/#privacidad">Privacidad</a><a href="/#cookies">Cookies</a><a href="/guias/">Guías</a><a href="/constructores/">¿Eres constructor?</a></nav>
        <small>Las fotos son de ejemplo, para enseñar cada tipo de obra.</small></div></footer>
      <button className="fijo" type="button" data-pedir="">Pedir presupuesto gratis <Icono n="flecha" t={19} /></button>
      <dialog className="ficha" aria-label="Pide tu presupuesto" />
      <script type="application/json" id="tipos" dangerouslySetInnerHTML={json({ tipos: TIPOS.map(({ slug, foto: f, gremio, corto, h1, de, chips, ej }) => ({ slug, foto: f, gremio, corto, h1, de, chips, ej })), otros: OTROS })} />
      <Motor pieza="reformas" />
    </>
  );
}
