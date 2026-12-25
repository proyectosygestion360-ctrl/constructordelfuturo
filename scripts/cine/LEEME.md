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

## «Es para ti» v2 (`casa/`)
Una sola toma por dentro de una casa abierta como una maqueta: la cámara sigue el móvil de cuarto en cuarto. 43,6 s, 1920×1080.
1. `guias.py` coloca cada frase para que la boca se genere con su voz; `alinea2.py` y `boca.py` miden dónde habla cada personaje y si va con la voz limpia.
2. `casa.py f0 f1` pinta la casa: tiempos (`K`), pases por el muro (`PAN`), alejamiento (`ZOOM`) y ático (`ATICO`).
3. `plan.py` es la fuente de voces, textos y globos → `node casa.cjs f_casa 0 1046`.
4. `mezcla.py` monta el sonido (el tono del móvil es el tema de la música; al dar la luz entra la banda; en la casa entera, la sierra y el martillo marcan el pulso) y `monta.sh` cierra a −14 LUFS.

Planos: A `1a0d9d20-d7c7-40b7-9873-4e5316e9443a`, B `64f380ae-366f-4ce7-bb0c-3c85212eb54a`, C `a179ea36-ae5d-4ec5-b655-21efef288b24`, D `3af31709-53a1-4bb2-a0b1-05e87a900837`, E `d5c23454-01b3-44d5-b798-b791b8ae2805`, F `df310112-f814-404b-9209-9a1d5723bfa0`, G `c86e3003-2a25-4747-9cb2-c4745d67a156`. Casa entera `ae01d166-9c4b-4d26-9f01-4c5659db66f2`. Música `AAoH91ZqPSUYkR0Mk1Sh`, sierra `ky9DoYKjWO9LcsFhY3gF`, martillo `jw3qJkjreM0ae0Z8eqYW`.
