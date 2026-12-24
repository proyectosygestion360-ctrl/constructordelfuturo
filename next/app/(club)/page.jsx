import Lectura from '../../componentes/Lectura';
import Motor from '../../componentes/Motor';

/** La web del club y, al entrar con tu cuenta, la plataforma. Los huecos los rellena el motor del club. */
export default function Club() {
  return (
    <>
      <a className="skip" href="#view">Saltar al contenido</a>
      <div className="ambient" aria-hidden="true"><i /><i /></div>
      <header id="nav" suppressHydrationWarning />
      <main id="view" tabIndex={-1} suppressHydrationWarning><Lectura /></main>
      <nav id="tabbar" aria-label="Secciones" suppressHydrationWarning />
      <div id="modal-root" suppressHydrationWarning />
      <div id="toasts" aria-live="polite" suppressHydrationWarning />
      <noscript><p style={{ padding: '2rem', fontFamily: 'sans-serif' }}>El Club del Constructor necesita JavaScript para funcionar.</p></noscript>
      <Motor pieza="club" />
    </>
  );
}
