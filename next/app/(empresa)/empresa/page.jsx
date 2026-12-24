import Motor from '../../../componentes/Motor';

/** La página web de cada empresa: /empresa/su-nombre. Se rellena con su ficha. */
export default function Empresa() {
  return (
    <>
      <div id="e" aria-live="polite" suppressHydrationWarning><p className="espera"><i /><span className="sr">Abriendo la página</span></p></div>
      <noscript><p style={{ padding: '2rem' }}>Para ver esta página hace falta JavaScript. <a href="/">Ir a El Club del Constructor</a></p></noscript>
      <Motor pieza="empresa" />
    </>
  );
}
