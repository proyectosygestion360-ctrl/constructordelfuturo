# Carruseles de Instagram: lo que hay dentro de las portadas
Seis páginas a 1080×1350. La primera es la portada (`../portadas/finales/`); de la 2 a la 6, aquí, en `finales/`. Los textos para publicar están en la página «Anuncios del club» (`CARR` en `../verticales/pagina/datos.js`).

| Carrusel | Portada | Para quién | Idea |
|---|---|---|---|
| `senal` | 05 | Clientes | Cada pregunta abre un candado y se lleva la luz. En la quinta, los tres abiertos: «Ahora sí» |
| `pasala` | 08 | Constructores | La regla de nivel empieza torcida y la frase se inclina con ella. Cuando otro socio coge la obra, la burbuja se centra |
| `club` | 01 | Todos (para fijar arriba) | Detrás de cada arco hay una parte del club. Acaba preguntando por qué puerta entras |

## Cómo se hacen (sin gastar créditos)
1. `nivel.py salida grados burbuja ancho muestras altura`: regla de nivel en 3D (Blender como módulo de Python). La burbuja va siempre al lado alto. `penumbra.py` le da la luz de la portada.
2. `candados.py`: abre los candados de la foto (el cuerpo baja y una pata queda suelta), graba los números y mueve la luz. Saca también la cadena que pasa por delante del título.
3. `arcos.py`: pared de cal con arcos y las fotos de las otras portadas detrás.
4. `node carr.cjs senal,pasala,club` pone la letra de `plan.js`.

Fuera de aquí están las fotos (`../port/img`, `../port/fon`…, ver `../portadas/LEEME.md`) y `it.ttf`, que es Inter Tight a peso 680 sacada de `fonts/`.

## Reglas
- Una frase por página. La palabra clave, grande; el apoyo, en dos líneas como mucho.
- El título vive dentro de la foto: se apoya en la regla, se mete tras la cadena, sigue el arco.
- Sin huecos muertos entre el emblema y el título.
- Nada de botones falsos: la dirección y «El enlace está en el perfil».
- Consejos con base (OCU y Consumo): por escrito con datos de la empresa, materiales, precio y fechas; no pagar el total hasta terminar; los cambios, firmados. Sin porcentajes ni precios.
