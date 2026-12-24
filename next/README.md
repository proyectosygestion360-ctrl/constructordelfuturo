# El Club del Constructor en Next.js

Versión en Next.js, aparte de la que está en marcha. Usa las mismas cuentas, los mismos datos y el mismo servidor.

- `app/` las páginas: portada y plataforma, `/reformas` y una por tipo de obra, `/empresa/…` y `/contrato`.
- `componentes/PaginaReformas.jsx` las páginas para clientes, ya hechas enteras con React.
- `componentes/Motor.jsx` arranca el código actual de la plataforma (`../js`) dentro de Next.js.
- `traer.mjs` copia `js`, `css`, `img`, `fonts` y `video` antes de cada compilación, para que las dos versiones no se separen.
- `servir.mjs` sirve el resultado en local con las reglas de Firebase Hosting, para pasarle las pruebas de `tests/`.

```bash
npm install
npm run dev      # verla mientras se trabaja
npm run build    # generarla en out/
```

Cada cambio en la rama de trabajo la publica en el canal de prueba `next`. La web real sigue saliendo de la raíz del repositorio.
