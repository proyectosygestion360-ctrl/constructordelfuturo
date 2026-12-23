// Revisión de los correos del club, solo lectura: qué ha salido, a qué hora y si ha llegado.
// Los registros de GitHub son públicos: nunca se escribe una dirección, un nombre ni un asunto con datos.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const P = process.env.PROJECT, K = (process.env.RESEND_API_KEY || '').trim();
const tapa = (s) => String(s ?? '').replace(/[^\s"'<>:,]+@[^\s"'<>,]+/g, '[correo]');
const casa = (e) => { const d = String(e).split('@')[1]?.replace(/>$/, '').toLowerCase() || '?'; return /gmail|googlemail/.test(d) ? 'gmail' : /hotmail|outlook|live|msn/.test(d) ? 'microsoft' : /yahoo|icloud|me\.com/.test(d) ? 'yahoo/icloud' : 'otro'; };
const TIPOS = ['Confirma tu correo', 'Confirma tu alta', 'Bienvenido', 'Socio nuevo', 'Mira esta alta', 'Tu cuenta de administraci', 'Una duda', 'Cliente nuevo', 'Listo para llamar', 'Le falta algo', 'Solo mira', 'Cambia', 'Tu ficha', 'Ya tienes cuenta', 'Tu decálogo'];
const tipo = (s) => TIPOS.find((t) => String(s).startsWith(t)) || 'otro';
const pide = async (u) => { const r = await fetch(`https://api.resend.com/${u}`, { headers: { Authorization: `Bearer ${K}` } }); return { s: r.status, d: await r.json().catch(() => ({})) }; };

console.log('── Dominios en Resend ──');
const dom = await pide('domains');
if (dom.s !== 200) console.log('estado', dom.s, tapa(dom.d.message));
for (const x of dom.d.data || []) { console.log(x.name.includes('elclub') ? x.name : 'otro dominio', x.status, x.region); if (x.name.includes('elclub')) { const y = (await pide(`domains/${x.id}`)).d; for (const r of y.records || []) console.log('  ', r.record, r.type, r.status); } }

await new Promise((r) => setTimeout(r, 1100));
console.log('── Últimos 100 correos (hora, qué, buzón, cómo acabó) ──');
const l = await pide('emails?limit=100');
if (l.s !== 200) console.log('estado', l.s, tapa(l.d.message));
const club = (l.d.data || []).filter((x) => /club del constructor/i.test(x.from) || /elclub/.test(x.from));
console.log(`${(l.d.data || []).length} en total, ${club.length} del club`);
for (const x of club) console.log(x.created_at?.slice(0, 19), '|', tipo(x.subject), '|', [x.to].flat().map(casa).join('+'), '|', x.last_event, '|', /elclub/.test(x.from) ? 'desde el dominio del club' : 'desde otro dominio');

console.log('── Cuentas creadas (hora, buzón, si confirmó) ──');
initializeApp({ projectId: P });
const { users } = await getAuth().listUsers(1000);
for (const u of users.sort((a, b) => Date.parse(a.metadata.creationTime) - Date.parse(b.metadata.creationTime))) console.log(new Date(u.metadata.creationTime).toISOString().slice(0, 19), '|', casa(u.email), '|', u.emailVerified ? 'confirmada' : 'SIN CONFIRMAR', '|', u.customClaims?.rol || 'sin ficha');

const log = (f, formato, n = 60) => { try { return tapa(execFileSync('gcloud', ['logging', 'read', f, '--project', P, '--freshness=48h', `--limit=${n}`, `--format=${formato}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })).split('\n').map((x) => x.slice(0, 420)).join('\n'); } catch (e) { return `no se puede leer: ${tapa(e.stderr).slice(0, 300)}`; } };
console.log('── Llamadas a los servicios que mandan correos (48 h) ──');
console.log(log('resource.type="cloud_run_revision" AND httpRequest.requestMethod="POST" AND resource.labels.service_name=~"^(enviarverificacion|pediralta|completaralta|recuperarclave)$"', 'value(timestamp,resource.labels.service_name,httpRequest.status,httpRequest.latency)'));
console.log('── Avisos y errores (48 h) ──');
console.log(log('resource.type="cloud_run_revision" AND severity>=WARNING', 'value(timestamp,severity,resource.labels.service_name,textPayload,jsonPayload.message,jsonPayload.status,jsonPayload.body)'));
