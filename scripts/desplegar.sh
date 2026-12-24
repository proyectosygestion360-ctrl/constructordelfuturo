#!/usr/bin/env bash
# Despliega reglas, índices, funciones y web. La rama main va a producción;
# cualquier otra, al canal de pruebas de la web.
set -uo pipefail
export NO_COLOR=1 FORCE_COLOR=0 CI=1
# Si algo falla, deja las últimas líneas como aviso visible en GitHub.
correr() {
  # Con límite de tiempo y a la vista: si se cuelga, se corta y se sabe en qué paso.
  timeout -k 20 "${LIMITE:-600}" "$@" 2>&1 | tee /tmp/salida.log; local r=${PIPESTATUS[0]}
  [ $r -eq 124 ] && echo "::error title=Despliegue::Sin respuesta tras ${LIMITE:-600} s. Último: $(tail -n 1 /tmp/salida.log | cut -c1-200)"
  if [ $r -ne 0 ]; then
    sed 's/\x1b\[[0-9;]*m//g' /tmp/salida.log | grep -iE 'error|denied|fail|permission|must|invalid|not found|unable' | grep -v '^\s*$' | tail -n 9 | sed 's/%/%25/g' | while IFS= read -r l; do echo "::error title=Despliegue::$l"; done
    return $r
  fi
}
P="$PROJECT"
# firebase-tools desde el lockfile de tests/: versiones fijas, sin depender de lo que se publique hoy en npm
npm ci --prefix tests --no-audit --no-fund >/dev/null 2>&1 || npm i --prefix tests --no-audit --no-fund >/dev/null
FB="npx --prefix tests firebase"
WEB="https://$P.web.app"
DOMINIO_FILE=config/dominio.txt
[ -f "$DOMINIO_FILE" ] && DOM=$(tr -d '[:space:]' < "$DOMINIO_FILE") || DOM=""
[ -n "$DOM" ] && [ "$RAMA" = "main" ] && WEB="https://$DOM"

{
  # Los correos de administración se normalizan: separados por comas, sin espacios ni comillas.
  ADM=$(printf '%s' "${ADMIN_EMAILS:-}" | tr 'A-Z' 'a-z' | tr -s ' ,;\t\r\n' '\n' | sed -E "s/^[<\"'(]+//; s/[>\"')]+$//; s/^mailto://" | grep -E '^[^@ ]+@[^@ ]+\.[a-z]{2,}$' | sort -u | paste -sd, -)
  echo "ADMINS=$ADM"
  echo "WEB_URL=$WEB"
  echo "RESPONDER_A=$(echo "$ADM" | cut -d, -f1)"
  # Mientras el dominio del club no esté verificado en Resend, sale desde el dominio ya verificado.
  if [ -n "$DOM" ] && [ -f /tmp/correo-verificado ]; then echo "REMITENTE=El Club del Constructor <hola@$DOM>"; else echo "REMITENTE=El Club del Constructor <club@proyectosygestion360.com>"; fi
} > functions/.env

npm ci --prefix functions || npm i --prefix functions
# La IA solo se enciende con modelos que contestan de verdad ahora mismo. Si no hay ninguno, el chat ofrece el formulario y todo lo demás sigue igual.
rm -f /tmp/ia-modelos
PROJECT="$P" LIMITE=280 timeout 280 node scripts/probar-ia.mjs || true
IA=$(cat /tmp/ia-modelos 2>/dev/null || true)
echo "IA_MODELOS=$IA" >> functions/.env
[ -n "$IA" ] && echo "::notice title=IA::Encendida con $IA" || echo "::warning title=IA::Ningún modelo contesta: el chat queda apagado"
# El servidor es uno solo: lo publica main. Dos despliegues a la vez se bloquean entre sí.
if [ "$RAMA" = "main" ]; then
  LIMITE=240 correr $FB deploy --only firestore,storage --project "$P" --force --non-interactive || exit 1
  LIMITE=540 correr $FB deploy --only functions --project "$P" --force --non-interactive \
    || { echo "Segundo intento de las funciones"; sleep 30; LIMITE=540 correr $FB deploy --only functions --project "$P" --force --non-interactive; } || exit 1
  echo "::notice title=Servidor::Reglas, índices y funciones desplegados"
fi

if [ "$RAMA" = "main" ]; then
  # La ficha del fundador (solo la primera vez) y la portada de cada página de empresa, antes de publicar la web.
  PROJECT="$P" ADMINS="$(grep '^ADMINS=' functions/.env | cut -d= -f2-)" node scripts/ficha-fundador.mjs || echo "::warning title=Fundador::No se pudieron preparar las páginas de empresa"
  PROJECT="$P" timeout 60 node scripts/limpiar-pruebas.mjs || echo "::warning title=Preguntas de prueba::No se pudieron quitar"
  correr $FB deploy --only hosting --project "$P" --non-interactive || exit 1
  URL="$WEB"
else
  correr $FB hosting:channel:deploy pruebas --expires 30d --project "$P" --json || exit 1
  cp /tmp/salida.log /tmp/canal.json
  URL=$(node -e "const r=require('/tmp/canal.json').result;console.log(Object.values(r)[0].url)")
  # La versión en Next.js, en su propio enlace de prueba. Si falla, avisa y no frena lo demás.
  if [ -f next/package.json ]; then
    if (cd next && npm ci --no-audit --no-fund >/dev/null 2>&1 && NEXT_TELEMETRY_DISABLED=1 timeout 240 npm run build > /tmp/next.log 2>&1) \
      && LIMITE=300 correr $FB hosting:channel:deploy next --config next/firebase.json --expires 30d --project "$P" --json; then
      cp /tmp/salida.log /tmp/canal-next.json
      URL_NEXT=$(node -e "const r=require('/tmp/canal-next.json').result;console.log(Object.values(r)[0].url)")
      MAL=""; for r in / /reformas/ /reformas/banos/ /contrato/ /empresa/una-empresa /sitemap.xml; do
        [ "$(curl -s -L -m 20 -o /tmp/pag -w '%{http_code}' "$URL_NEXT$r")" = "200" ] && [ -s /tmp/pag ] || MAL="$MAL $r"; done
      [ -z "$MAL" ] && echo "::notice title=Next.js::$URL_NEXT · todas las páginas abren" || echo "::warning title=Next.js::$URL_NEXT · no abren:$MAL"
    else echo "::warning title=Next.js::No se pudo publicar la versión de prueba: $(tail -n 1 /tmp/next.log 2>/dev/null | cut -c1-200)"; fi
  fi
fi
echo "::notice title=Web::$URL"

# Prueba real del servidor: una llamada que lee y escribe en la base de datos (no envía ningún correo).
sleep 45
PRUEBA=$(curl -s -m 40 -o /tmp/prueba.json -w '%{http_code}' -X POST -H 'Content-Type: application/json' \
  -d '{"data":{"email":"prueba-interna@elclubdelconstructor.org"}}' \
  "https://europe-southwest1-${PROJECT}.cloudfunctions.net/recuperarClave" || echo 000)
if [ "$PRUEBA" = "200" ]; then echo "::notice title=Prueba del servidor::Responde bien (lee y escribe en la base de datos)"
else echo "::warning title=Prueba del servidor::Falla ($PRUEBA): $(head -c 200 /tmp/prueba.json 2>/dev/null)"; fi
SERVIDOR_OK=$PRUEBA

# Toda función que llama la web tiene que contestar (aunque sea «entra primero»). Si Google la bloquea en la puerta,
# es que una publicación cortada dejó a medias su permiso: se repara. La seguridad de verdad está dentro de cada función.
if [ "$RAMA" = "main" ]; then
  puerta() { curl -s -m 40 -X POST -H 'Content-Type: application/json' -d '{"data":{}}' "https://europe-southwest1-${PROJECT}.cloudfunctions.net/$1" | head -c 300; }
  BIEN=0; MAL=""
  for F in $(grep -hoE '^export const [A-Za-z]+ = onCall' functions/*.js | awk '{print $3}'); do
    if ! puerta "$F" | grep -q '"error"\|"result"'; then
      echo "Reparo el acceso a $F"
      gcloud run services add-iam-policy-binding "$(echo "$F" | tr 'A-Z' 'a-z')" --region europe-southwest1 --project "$P" --member=allUsers --role=roles/run.invoker --quiet >/dev/null 2>/tmp/puerta.log || tail -n 2 /tmp/puerta.log
      sleep 30
      if ! puerta "$F" | grep -q '"error"\|"result"'; then MAL="$MAL $F"; continue; fi
    fi
    BIEN=$((BIEN + 1))
  done
  if [ -z "$MAL" ]; then echo "::notice title=Funciones::Las $BIEN contestan"; else echo "::error title=Funciones::No contestan:$MAL"; fi
  # Una pregunta de verdad al asistente ya publicado: así se ve si el servidor tiene permiso para usar Gemini.
  CHAT=$(curl -s -m 60 -X POST -H 'Content-Type: application/json' -d '{"data":{"mensaje":"¿Cuánto cuesta pedir presupuesto?","pagina":"reformas","prueba":true}}' \
    "https://europe-southwest1-${PROJECT}.cloudfunctions.net/hablar" | head -c 600)
  case "$CHAT" in
    *'"respuesta"'*) echo "::notice title=Asistente::Contesta en la web: $(echo "$CHAT" | grep -oE '"respuesta":"[^"]*"' | cut -c1-300)" ;;
    *) echo "::warning title=Asistente::No contesta en la web: $(echo "$CHAT" | cut -c1-200)" ;;
  esac
fi

# Un alta de verdad, de principio a fin, con el buzón de pruebas de Resend. Si falla, nadie puede entrar en el club.
ALTA_OK=0
if [ "$RAMA" = "main" ]; then PROJECT="$P" WEB="$WEB" timeout 150 node scripts/probar-alta.mjs || ALTA_OK=1; fi

# Un vídeo de Alex, de principio a fin. Avisa si falla, pero no frena lo demás.
if [ "$RAMA" = "main" ]; then PROJECT="$P" timeout 240 node scripts/probar-video.mjs || true; fi

# Diagnóstico: últimos fallos del servidor (sin correos), para ver enseguida si falta un permiso.
echo "── Últimos errores de las funciones (12 h) ──"
gcloud logging read 'resource.type="cloud_run_revision" AND severity>=ERROR' --project "$P" --freshness=12h --limit 15 \
  --format='value(timestamp,resource.labels.service_name,textPayload,jsonPayload.message)' 2>/dev/null \
  | sed -E 's/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+/[correo]/g' | cut -c1-420 || true
echo "── fin ──"

# Cuenta de administración: se crea la primera vez y su dueño recibe un enlace para poner la contraseña.
PROJECT="$P" node scripts/crear-admin.mjs || echo "::warning title=Administración::No se pudo preparar la cuenta de administración"

mkdir -p docs
cat > docs/estado-despliegue.md <<MD
# Estado del despliegue

- Fecha: $(date -u +"%Y-%m-%d %H:%M UTC")
- Rama: $RAMA
- Proyecto de Google: $P
- Web: $URL${URL_NEXT:+
- Versión en Next.js (prueba): $URL_NEXT}
- Región de datos: Madrid (europe-southwest1)
- Prueba del servidor tras publicar: $([ "$SERVIDOR_OK" = "200" ] && echo "responde bien" || echo "falla ($SERVIDOR_OK)")
MD
exit $ALTA_OK # con el estado ya apuntado, un alta que no funciona deja el despliegue en rojo
