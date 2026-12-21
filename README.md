# Club del Constructor · MVP

Demostración navegable del Club del Constructor: una web de presentación y una plataforma donde empresas y autónomos de la construcción se pasan trabajos, se contratan entre ellos y se valoran con estrellas.

## Qué incluye

- **Web de presentación**: qué es el club, cómo funciona, las dos formas de pasar un trabajo (comisión o socio estratégico), los tres pilares y los planes.
- **Alta gratuita** con compromiso con los tres pilares, y una cuenta de ejemplo para enseñar la plataforma llena.
- **Directorio de socios** con buscador y filtros por gremio, provincia, tipo y disponibilidad.
- **Ficha de empresa** con portada, logo, fotos de obras, servicios, web y valoraciones de 1 a 5 estrellas.
- **Tablón de trabajos**: publicar, apuntarse, asignar, cerrar la obra y valorar.
- **Mensajes** entre socios y **panel** con el estado de cada trabajo.
- **Planes** Gratis, Premium y VIP.

## Qué es de ejemplo

- Las empresas, los trabajos y las valoraciones son ficticios (`js/data.js`).
- No hay base de datos ni cuentas reales: lo que hace cada persona se guarda solo en su navegador.
- Al publicar un trabajo llegan dos solicitudes simuladas para poder enseñar el recorrido completo.
- Los beneficios de Premium y VIP son una propuesta, y los precios están por definir.

## Cómo está hecho

Web estática, sin instalación ni compilación. Se puede subir tal cual a cualquier alojamiento.

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | Página única |
| `css/styles.css` | Todo el diseño |
| `js/data.js` | Gremios, provincias, planes y datos de ejemplo |
| `js/store.js` | Dónde se guardan los datos (el archivo que cambia al conectar una base de datos real) |
| `js/views.js` | Las pantallas |
| `js/app.js` | Navegación y acciones |
| `fonts/` | Tipografía Geist (licencia abierta OFL) |

Para verlo en local hay que servir la carpeta, por ejemplo con `python3 -m http.server`.
