// Cuántos correos deja mandar el plan de Resend y cuántos van hoy. Los registros son públicos: aquí solo salen números.
const K = (process.env.RESEND_API_KEY || '').trim(), W = process.env.WEB || '';
const pide = (u, o = {}) => fetch(`https://api.resend.com/${u}`, { ...o, headers: { Authorization: `Bearer ${K}`, 'Content-Type': 'application/json' } });
const cab = (r) => [...r.headers].filter(([k]) => /quota|ratelimit/i.test(k)).map(([k, v]) => `${k}=${v}`).join(' ');
try {
  // El buzón de pruebas de Resend: no le llega a nadie. Las cuentas del plan solo vienen al enviar.
  const e = await pide('emails', { method: 'POST', body: JSON.stringify({ from: process.env.REMITENTE_PRUEBA, to: ['delivered@resend.dev'], subject: 'Prueba interna', html: '<p>Prueba</p>' }) });
  const hoy = new Date().toISOString().slice(0, 10);
  let n = 0, tras = '', mal = {};
  for (let i = 0; i < 8; i++) {
    await new Promise((ok) => setTimeout(ok, 700));
    const l = await (await pide(`emails?limit=100${tras ? `&after=${tras}` : ''}`)).json(), d = l.data || [], h = d.filter((x) => String(x.created_at).startsWith(hoy));
    n += h.length; h.forEach((x) => { mal[x.last_event] = (mal[x.last_event] || 0) + 1; });
    if (h.length < d.length || !l.has_more || !d.length) break;
    tras = d.at(-1).id;
  }
  console.log(`::notice title=Correos::Envío ${e.status}. ${cab(e) || 'sin datos del plan'}. Hoy: ${n} (${Object.entries(mal).map(([k, v]) => `${k} ${v}`).join(', ')})`);
} catch (err) { console.log(`::warning title=Correos::No se ha podido mirar el cupo: ${String(err.message).slice(0, 120)}`); }
