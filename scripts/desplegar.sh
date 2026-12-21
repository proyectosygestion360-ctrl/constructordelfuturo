#!/usr/bin/env bash
# Despliega reglas, índices, funciones y web. La rama main va a producción;
# cualquier otra, al canal de pruebas de la web.
set -euo pipefail
P="$PROJECT"
FB="npx -y firebase-tools@15"
WEB="https://$P.web.app"
DOMINIO_FILE=config/dominio.txt
[ -f "$DOMINIO_FILE" ] && DOM=$(tr -d '[:space:]' < "$DOMINIO_FILE") || DOM=""
[ -n "$DOM" ] && [ "$RAMA" = "main" ] && WEB="https://$DOM"

{
  echo "ADMINS=${ADMIN_EMAILS:-}"
  echo "WEB_URL=$WEB"
  [ -n "$DOM" ] && echo "REMITENTE=El Club del Constructor <hola@$DOM>"
} > functions/.env

npm ci --prefix functions || npm i --prefix functions
$FB deploy --only firestore,storage,functions --project "$P" --force --non-interactive
echo "::notice title=Servidor::Reglas, índices y funciones desplegados"

if [ "$RAMA" = "main" ]; then
  $FB deploy --only hosting --project "$P" --non-interactive
  URL="$WEB"
else
  $FB hosting:channel:deploy pruebas --expires 30d --project "$P" --json > /tmp/canal.json
  URL=$(node -e "const r=require('/tmp/canal.json').result;console.log(Object.values(r)[0].url)")
fi
echo "::notice title=Web::$URL"

mkdir -p docs
cat > docs/estado-despliegue.md <<MD
# Estado del despliegue

- Fecha: $(date -u +"%Y-%m-%d %H:%M UTC")
- Rama: $RAMA
- Proyecto de Google: $P
- Web: $URL
- Región de datos: Madrid (europe-southwest1)
MD
