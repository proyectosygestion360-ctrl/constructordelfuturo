#!/usr/bin/env python3
"""Conecta el dominio del club con la web (Firebase Hosting) y con el correo (Resend).

Escribe en la zona de Google Cloud DNS los registros que piden los dos servicios.
Se puede repetir sin romper nada: solo añade o corrige lo que falta.

Variables: PROJECT, DOM, ZONA, TOKEN (de gcloud) y RESEND_API_KEY (opcional).
Deja /tmp/correo-verificado si Resend ya da el dominio por bueno.
"""
import json
import os
import sys
import urllib.error
import urllib.request

P = os.environ["PROJECT"]
DOM = os.environ["DOM"].strip().rstrip(".")
ZONA = os.environ.get("ZONA", "club-dominio")
TOKEN = os.environ["TOKEN"]
RESEND = os.environ.get("RESEND_API_KEY", "").strip()
SITIO = os.environ.get("SITIO", P)


def aviso(titulo, texto, nivel="notice"):
    print(f"::{nivel} title={titulo}::{texto}", flush=True)


def pedir(metodo, url, cuerpo=None, cabeceras=None):
    datos = json.dumps(cuerpo).encode() if cuerpo is not None else None
    req = urllib.request.Request(url, data=datos, method=metodo)
    req.add_header("Content-Type", "application/json")
    req.add_header("User-Agent", "club-despliegue/1.0")
    for k, v in (cabeceras or {}).items():
        req.add_header(k, v)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            texto = r.read().decode() or "{}"
            return r.status, json.loads(texto)
    except urllib.error.HTTPError as e:
        texto = e.read().decode(errors="replace")
        try:
            return e.code, json.loads(texto)
        except ValueError:
            return e.code, {"error": texto[:300]}


def google(metodo, url, cuerpo=None):
    return pedir(metodo, url, cuerpo, {"Authorization": f"Bearer {TOKEN}", "x-goog-user-project": P})


def fqdn(nombre):
    n = nombre.strip().rstrip(".")
    if n == DOM or n.endswith("." + DOM):
        return n + "."
    if n in ("", "@"):
        return DOM + "."
    return f"{n}.{DOM}."


def txt(valor):
    """Cloud DNS quiere los TXT entre comillas y en trozos de 255 como mucho."""
    v = valor.strip()
    if v.startswith('"'):
        return v
    trozos = [v[i:i + 250] for i in range(0, len(v), 250)] or [""]
    return " ".join(f'"{t}"' for t in trozos)


# ---------- 1. Qué registros hacen falta ----------
deseados = {}  # (nombre, tipo) -> set(rdata)


def querer(nombre, tipo, rdata):
    tipo = tipo.upper()
    if tipo == "TXT":
        rdata = txt(rdata)
    elif tipo in ("CNAME", "MX") and not rdata.endswith("."):
        rdata += "."
    deseados.setdefault((fqdn(nombre), tipo), set()).add(rdata)


# Web: el dominio principal y www (que lleva al principal).
BASE = f"https://firebasehosting.googleapis.com/v1beta1/projects/{P}/sites/{SITIO}/customDomains"
web_ok = True
for nombre, cuerpo in ((DOM, {}), (f"www.{DOM}", {"redirectTarget": DOM})):
    st, d = google("GET", f"{BASE}/{nombre}")
    if st == 404:
        st, d = google("POST", f"{BASE}?customDomainId={nombre}", cuerpo)
        if st >= 300:
            web_ok = False
            aviso("Web en el dominio", f"No pude conectar {nombre}: {json.dumps(d)[:300]}", "warning")
            continue
        st, d = google("GET", f"{BASE}/{nombre}")
    if st >= 300:
        web_ok = False
        aviso("Web en el dominio", f"No pude leer {nombre}: {json.dumps(d)[:300]}", "warning")
        continue
    for grupo in (d.get("requiredDnsUpdates") or {}).get("desired") or []:
        for r in grupo.get("records") or []:
            if r.get("requiredAction", "ADD") in ("ADD", "NONE") and r.get("type") in ("A", "AAAA", "TXT", "CNAME"):
                querer(r.get("domainName") or grupo.get("domainName"), r["type"], r["rdata"])
    estado = d.get("hostState") or "?"
    cert = (d.get("cert") or {}).get("state") or "?"
    aviso("Web en el dominio", f"{nombre}: conexión {estado}, certificado {cert}")

# Correo: Resend en Europa (Irlanda).
resend_id, resend_estado = None, None
if RESEND:
    cab = {"Authorization": f"Bearer {RESEND}"}
    st, d = pedir("GET", "https://api.resend.com/domains", cabeceras=cab)
    if st < 300:
        for x in d.get("data") or []:
            if x.get("name") == DOM:
                resend_id = x["id"]
        if not resend_id:
            st, d = pedir("POST", "https://api.resend.com/domains", {"name": DOM, "region": "eu-west-1"}, cab)
            if st < 300:
                resend_id = d.get("id")
            else:
                aviso("Correo del dominio", f"Resend no dejó añadir {DOM}: {json.dumps(d)[:300]}", "warning")
        if resend_id:
            st, d = pedir("GET", f"https://api.resend.com/domains/{resend_id}", cabeceras=cab)
            resend_estado = d.get("status")
            for r in d.get("records") or []:
                tipo = r.get("type", "TXT")
                valor = r.get("value", "")
                if tipo == "MX":
                    valor = f"{r.get('priority', 10)} {valor}"
                querer(r.get("name", ""), tipo, valor)
            querer("_dmarc", "TXT", "v=DMARC1; p=none;")
            if resend_estado != "verified":
                pedir("POST", f"https://api.resend.com/domains/{resend_id}/verify", {}, cab)
    else:
        aviso("Correo del dominio", "La llave de Resend no puede gestionar dominios (¿es solo de envío?). "
              "Hace falta una de acceso completo.", "warning")
else:
    aviso("Correo del dominio", "Sin llave de Resend: no preparo el correo.", "warning")

# Google Search Console: el registro que demuestra que el dominio es nuestro (un valor por línea).
try:
    for linea in open("config/verificaciones-dns.txt", encoding="utf-8"):
        linea = linea.strip()
        if linea and not linea.startswith("#"):
            querer("", "TXT", linea)
except FileNotFoundError:
    pass

# ---------- 2. Escribirlos en Google Cloud DNS ----------
DNS = f"https://dns.googleapis.com/dns/v1/projects/{P}/managedZones/{ZONA}"
st, d = google("GET", f"{DNS}/rrsets?maxResults=1000")
if st >= 300:
    aviso("Dominio", f"No puedo leer la zona {ZONA}: {json.dumps(d)[:300]}", "error")
    sys.exit(0)
actuales = {(r["name"], r["type"]): r for r in d.get("rrsets") or []}

cambios_add, cambios_del = [], []
for (nombre, tipo), datos in sorted(deseados.items()):
    viejo = actuales.get((nombre, tipo))
    juntos = set(datos)
    if viejo:
        if tipo in ("TXT", "MX"):
            juntos |= set(viejo["rrdatas"])  # no pisar otros TXT o MX que ya hubiera
        if set(viejo["rrdatas"]) == juntos:
            continue
        cambios_del.append(viejo)
    cambios_add.append({"name": nombre, "type": tipo, "ttl": 300, "rrdatas": sorted(juntos)})

if cambios_add:
    st, d = google("POST", f"{DNS}/changes", {"additions": cambios_add, "deletions": cambios_del})
    if st >= 300:
        aviso("Dominio", f"No pude escribir los registros: {json.dumps(d)[:400]}", "error")
    else:
        aviso("Dominio", f"{len(cambios_add)} registros escritos en la zona")
else:
    aviso("Dominio", "Registros al día")

# ---------- 3. Contarlo ----------
with open("docs/dominio.md", "a") as f:
    f.write("\n## Registros que gestiona Google Cloud\n\n")
    f.write("| Nombre | Tipo | Valor |\n|---|---|---|\n")
    for (nombre, tipo), datos in sorted(deseados.items()):
        for v in sorted(datos):
            corto = v if len(v) < 70 else v[:67] + "…"
            f.write(f"| `{nombre}` | {tipo} | `{corto}` |\n")
    f.write(f"\n- Web en el dominio: {'pedida a Firebase' if web_ok else 'pendiente'}\n")
    f.write(f"- Correo en Resend: {resend_estado or 'sin preparar'}\n")

if resend_estado == "verified":
    open("/tmp/correo-verificado", "w").close()
    aviso("Correo del dominio", f"Verificado: los correos salen de hola@{DOM}")
elif resend_id:
    aviso("Correo del dominio", f"Resend aún no lo ve ({resend_estado}). Se verifica solo cuando GoDaddy apunte a Google.")
