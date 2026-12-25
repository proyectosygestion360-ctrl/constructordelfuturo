#!/usr/bin/env bash
# Deja el proyecto de Google listo para el club. Se puede repetir sin romper nada.
set -uo pipefail
P="$PROJECT"
REGION=europe-southwest1
ok()   { echo "::notice title=$1::$2"; }
fallo(){ echo "::error title=$1::$2"; }
mkdir -p docs
: > /tmp/estado.md

echo "Proyecto: $P"
NUM=$(gcloud projects describe "$P" --format='value(projectNumber)') || { fallo "Proyecto" "No puedo leer el proyecto $P"; exit 1; }

# 1. Servicios de Google que usa el club.
gcloud services enable firebase.googleapis.com firestore.googleapis.com cloudfunctions.googleapis.com \
  cloudbuild.googleapis.com artifactregistry.googleapis.com run.googleapis.com eventarc.googleapis.com \
  pubsub.googleapis.com secretmanager.googleapis.com identitytoolkit.googleapis.com firebasehosting.googleapis.com \
  firebasestorage.googleapis.com storage.googleapis.com cloudscheduler.googleapis.com dns.googleapis.com \
  firebaserules.googleapis.com firebaseextensions.googleapis.com aiplatform.googleapis.com cloudbilling.googleapis.com --project "$P" \
  && ok "Servicios" "Activados" || fallo "Servicios" "No se pudieron activar (¿está el plan Blaze?)"

# 2. Permisos que necesita la construcción de funciones (proyectos nuevos).
for ROLE in roles/cloudbuild.builds.builder roles/artifactregistry.writer roles/logging.logWriter; do
  gcloud projects add-iam-policy-binding "$P" --member="serviceAccount:${NUM}-compute@developer.gserviceaccount.com" \
    --role="$ROLE" --condition=None --quiet >/dev/null 2>&1 || true
done

# 2b. Permisos del servidor en marcha: las funciones leen y escriben la base de datos, gestionan cuentas
#     (roles, enlaces de contraseña) y borran archivos. En proyectos nuevos no vienen dados.
for ROLE in roles/datastore.user roles/firebaseauth.admin roles/storage.objectAdmin; do
  gcloud projects add-iam-policy-binding "$P" --member="serviceAccount:${NUM}-compute@developer.gserviceaccount.com" \
    --role="$ROLE" --condition=None --quiet >/dev/null 2>&1 && ok "Permiso del servidor" "$ROLE" || fallo "Permiso del servidor" "No se pudo dar $ROLE"
done

# 2c. La IA del club (Gemini en este mismo proyecto): permiso de uso para el servidor y para la comprobación de cada publicación.
for CUENTA in "${NUM}-compute@developer.gserviceaccount.com" "github-despliegue@$P.iam.gserviceaccount.com"; do
  gcloud projects add-iam-policy-binding "$P" --member="serviceAccount:$CUENTA" --role=roles/aiplatform.user --condition=None --quiet >/dev/null 2>/tmp/ia-permiso.log \
    && ok "Permiso de la IA" "${CUENTA%%@*}" || echo "::warning title=Permiso de la IA::$(tail -n 1 /tmp/ia-permiso.log | cut -c1-200)"
done

# 3. Base de datos en Madrid.
if ! gcloud firestore databases describe --database='(default)' --project "$P" >/dev/null 2>&1; then
  gcloud firestore databases create --location="$REGION" --type=firestore-native --project "$P" \
    && ok "Base de datos" "Creada en Madrid ($REGION)" || fallo "Base de datos" "No se pudo crear"
else
  ok "Base de datos" "Ya existía"
fi
# Copia de seguridad diaria, se guardan 14 días.
gcloud firestore backups schedules list --database='(default)' --project "$P" --format='value(name)' | grep -q . \
  || gcloud firestore backups schedules create --database='(default)' --recurrence=daily --retention=14d --project "$P" \
  && ok "Copias" "Diarias, 14 días"
# Los contadores anti-spam se borran solos.
# Borrado automático: contadores anti-abuso (2 días), charlas con el asistente (30 días), altas sin confirmar (7 días), dudas (12 meses) y solicitudes de clientes con su contacto (24 meses).
for G in limites charlas dudas altas solicitudes privado contratos aprobaciones revisiones respuestas; do
  gcloud firestore fields ttls update caduca --collection-group=$G --enable-ttl --async --project "$P" >/dev/null 2>&1 || true
done

# 4. Cuentas: entrar con correo y contraseña.
TOKEN=$(gcloud auth print-access-token)
H=(-H "Authorization: Bearer $TOKEN" -H "x-goog-user-project: $P" -H "Content-Type: application/json")
curl -s -X POST "${H[@]}" "https://identitytoolkit.googleapis.com/v2/projects/$P/identityPlatform:initializeAuth" -d '{}' >/dev/null
curl -s -X PATCH "${H[@]}" "https://identitytoolkit.googleapis.com/admin/v2/projects/$P/config?updateMask=signIn.email" \
  -d '{"signIn":{"email":{"enabled":true,"passwordRequired":true}}}' | grep -q '"enabled": true' \
  && ok "Cuentas" "Correo y contraseña activado" || fallo "Cuentas" "No se pudo activar el acceso con correo"

# 4b. El dominio del club, autorizado en las cuentas. Sin él, Google rechaza los enlaces que vuelven a la web.
DOM=$(tr -d '[:space:]' < config/dominio.txt 2>/dev/null || true)
CONF="https://identitytoolkit.googleapis.com/admin/v2/projects/$P/config"
if [ -n "$DOM" ]; then
  curl -s "${H[@]}" "$CONF" > /tmp/cuentas.json
  LISTA=$(DOM="$DOM" node -e "const c=require('/tmp/cuentas.json');if(!Array.isArray(c.authorizedDomains))process.exit(1);console.log(JSON.stringify({authorizedDomains:[...new Set([...c.authorizedDomains,process.env.DOM,'www.'+process.env.DOM])]}))") \
    && curl -s -X PATCH "${H[@]}" "$CONF?updateMask=authorizedDomains" -d "$LISTA" | grep -q "\"$DOM\"" \
    && ok "Dominio de las cuentas" "$DOM autorizado" || fallo "Dominio de las cuentas" "No se pudo autorizar $DOM"
fi

# 5. Almacén de fotos en Madrid.
curl -s -X POST "${H[@]}" "https://firebasestorage.googleapis.com/v1alpha/projects/$P/defaultBucket" \
  -d "{\"location\":\"$REGION\"}" >/dev/null || true

# 6. Llave de Resend guardada en el almacén de secretos de Google.
if [ -n "${RESEND_API_KEY:-}" ]; then
  gcloud secrets describe RESEND_API_KEY --project "$P" >/dev/null 2>&1 \
    || gcloud secrets create RESEND_API_KEY --replication-policy=user-managed --locations="$REGION" --project "$P" >/dev/null
  ULT=$(gcloud secrets versions access latest --secret=RESEND_API_KEY --project "$P" 2>/dev/null || true)
  if [ "$ULT" != "$RESEND_API_KEY" ]; then
    printf '%s' "$RESEND_API_KEY" | gcloud secrets versions add RESEND_API_KEY --data-file=- --project "$P" >/dev/null && ok "Resend" "Llave guardada"
  fi
else
  echo "::warning title=Resend::Falta el secreto RESEND_API_KEY: los correos no saldrán."
  gcloud secrets describe RESEND_API_KEY --project "$P" >/dev/null 2>&1 \
    || printf 'pendiente' | gcloud secrets create RESEND_API_KEY --replication-policy=user-managed --locations="$REGION" --data-file=- --project "$P" >/dev/null
fi

# 7. App web (configuración pública que usa el navegador).
npx -y firebase-tools@15 apps:list WEB --project "$P" --json > /tmp/apps.json 2>/dev/null || echo '{}' > /tmp/apps.json
APP=$(node -e "const r=require('/tmp/apps.json').result||[];const a=r.find(x=>x.displayName==='Club del Constructor');console.log(a?a.appId:'')")
if [ -z "$APP" ]; then
  npx -y firebase-tools@15 apps:create WEB "Club del Constructor" --project "$P" >/dev/null && ok "App web" "Creada"
  npx -y firebase-tools@15 apps:list WEB --project "$P" --json > /tmp/apps.json
  APP=$(node -e "const r=require('/tmp/apps.json').result||[];const a=r.find(x=>x.displayName==='Club del Constructor');console.log(a?a.appId:'')")
fi
npx -y firebase-tools@15 apps:sdkconfig WEB "$APP" --project "$P" --json > /tmp/sdk.json
node -e "
const c=require('/tmp/sdk.json').result.sdkConfig;
require('fs').writeFileSync('js/firebase-config.js','// Configuración pública de Firebase (no es secreta: la protegen las reglas).\n// La escribe la automatización de despliegue.\nexport const FIREBASE = '+JSON.stringify({apiKey:c.apiKey,authDomain:c.authDomain,projectId:c.projectId,storageBucket:c.storageBucket,appId:c.appId,messagingSenderId:c.messagingSenderId},null,2)+';\nexport const REGION = \"$REGION\";\n');
" && ok "App web" "Configuración escrita en js/firebase-config.js"
# 8. Dominio del club: zona de nombres en Google Cloud (la gestiona la automatización).
DOM=$(tr -d '[:space:]' < config/dominio.txt 2>/dev/null || true)
if [ -n "$DOM" ]; then
  ZONA=club-dominio
  gcloud dns managed-zones describe $ZONA --project "$P" >/dev/null 2>&1 \
    || gcloud dns managed-zones create $ZONA --dns-name="$DOM." --description="El Club del Constructor" \
         --visibility=public --dnssec-state=off --project "$P" >/dev/null \
    && ok "Dominio" "Zona de $DOM lista en Google Cloud"
  NS=$(gcloud dns managed-zones describe $ZONA --project "$P" --format='value(nameServers)' | tr ';' ' ')
  {
    echo "# Dominio del club"
    echo
    echo "Dominio: **$DOM**"
    echo
    echo "Servidores de nombres que hay que poner en GoDaddy:"
    echo
    for n in $NS; do echo "- \`${n%.}\`"; done
  } > docs/dominio.md
  ok "Servidores de nombres" "$(echo $NS | sed 's/\. / /g; s/\.$//')"
  # Registros de la web (Firebase) y del correo (Resend) dentro de la zona.
  PROJECT="$P" DOM="$DOM" ZONA=$ZONA TOKEN="$(gcloud auth print-access-token)" RESEND_API_KEY="${RESEND_API_KEY:-}" \
    python3 scripts/dns-dominio.py || fallo "Dominio" "Falló la preparación de registros"
fi
exit 0
