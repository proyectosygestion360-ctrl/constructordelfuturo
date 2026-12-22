#!/usr/bin/env bash
# Despliega reglas, índices, funciones y web. La rama main va a producción;
# cualquier otra, al canal de pruebas de la web.
set -uo pipefail
export NO_COLOR=1 FORCE_COLOR=0 CI=1
# Si algo falla, deja las últimas líneas como aviso visible en GitHub.
correr() {
  "$@" > /tmp/salida.log 2>&1; local r=$?
  if [ $r -ne 0 ]; then
    sed 's/\x1b\[[0-9;]*m//g' /tmp/salida.log | grep -iE 'error|denied|fail|permission|must|invalid|not found|unable' | grep -v '^\s*$' | tail -n 9 | sed 's/%/%25/g' | while IFS= read -r l; do echo "::error title=Despliegue::$l"; done
    exit $r
  fi
  cat /tmp/salida.log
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
correr $FB deploy --only firestore,storage,functions --project "$P" --force --non-interactive
echo "::notice title=Servidor::Reglas, índices y funciones desplegados"

if [ "$RAMA" = "main" ]; then
  correr $FB deploy --only hosting --project "$P" --non-interactive
  URL="$WEB"
else
  correr $FB hosting:channel:deploy pruebas --expires 30d --project "$P" --json
  cp /tmp/salida.log /tmp/canal.json
  URL=$(node -e "const r=require('/tmp/canal.json').result;console.log(Object.values(r)[0].url)")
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
- Web: $URL
- Región de datos: Madrid (europe-southwest1)
- Prueba del servidor tras publicar: $([ "$SERVIDOR_OK" = "200" ] && echo "responde bien" || echo "falla ($SERVIDOR_OK)")
MD
