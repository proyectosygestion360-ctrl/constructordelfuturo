import Motor from '../../../componentes/Motor';

export default function Contrato() {
  return (
    <>
      <div className="wrap">
        <header><a className="cc-h" href="/"><img src="/img/emblema-128.png" alt="" width="36" height="36" />El Club del Constructor</a></header>
        <main id="cc" aria-live="polite" suppressHydrationWarning><h1>Abriendo tu contrato…</h1></main>
        <footer className="cc-p"><a href="/#privacidad">Privacidad</a> · <a href="/#aviso-legal">Aviso legal</a></footer>
      </div>
      <noscript><p style={{ padding: '2rem' }}>Para leer y firmar el contrato hace falta JavaScript.</p></noscript>
      <Motor pieza="contrato" />
    </>
  );
}
