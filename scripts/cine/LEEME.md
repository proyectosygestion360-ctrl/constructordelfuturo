# Películas del club

Tres vídeos horizontales de marca, pensados para constructores. Norma de la casa: **sin narrador**. La imagen lo cuenta todo y solo hay voz en la frase final (hombre, unos 50 años, cercano).

## «Nos faltas tú» (40 s)
Una sola viga lleva la historia.
1. Tormenta. Nico intenta cargar solo una viga enorme y acaba de rodillas.
2. Alex coge la otra punta. Sale el sol y se levantan a la vez.
3. Nico ayuda a Marga con la carretilla atascada.
4. Una pareja le da su obra a Alex. Alex ve a Toni sin trabajo, se la pasa y se la presenta.
5. Marga sube a otro de la mano, y ese tiende la suya al siguiente.
6. Ocho cargan la misma viga. Entre todos la levantan.
7. Cena delante de la casa: una silla vacía y un casco esperando. «Nos faltas tú. Entra. Es gratis.»

## «Es para ti» (38 s)
Un decorado limpio de un color por escena y un teléfono amarillo que pasa de mano en mano.
1. Clienta con goteras, llamando bajo un paraguas.
2. Suena un teléfono gigante y Alex lo descuelga.
3. Está hasta arriba de obra: se lo lanza a un compañero.
4. Nico lo caza. La clienta, sin gotera.
5. A Marga le baja uno colgado de una grúa. A Toni le despierta otro en la carretilla.
6. Alex se queda sin trabajo y son ellos los que le traen teléfonos a él.
7. El cable dibuja una casa sobre todos. «Es para ti.»

## «Con las mismas piedras» (40 s, 3D propio, en `../corporativo`)
Con las mismas piedras se hace un muro o una casa. Alex está detrás del muro COMPETENCIA, sale la piedra del emblema, el muro cae y las letras pasan a COMPAÑEROS con una tilde de oro.

## Cómo se monta
- `REPO` es la carpeta del proyecto y `TRABAJO` la de los clips, voces y música (no están aquí: pesan mucho).
- `base.py plan.json` corta cada plano, lo limpia, lo sube a 1080p y numera los fotogramas.
- `node film.cjs <nft|tel> carpeta f0 f1` pone el rótulo final. `mix_*.py` mezcla y `maestro.py` lo deja a -14 LUFS.
- Los cortes caen en el pulso de la música (`ritmo.py` lo mide).

## Normas aprendidas
- Un objeto claro por plano, pocos personajes y todos distintos. Nada de multitudes ni de copias.
- Antes de animar, el fotograma se revisa en grande. Después, el plano entero también.
- Ni risas ni voces de fondo: suenan a lata. Mejor lluvia, madera, piedra y música.
- La cara de Alex no se corta nunca. En obra, siempre con equipo de seguridad.
- Probar cada montaje con alguien que no sepa nada: si no entiende la historia, falta un plano.
