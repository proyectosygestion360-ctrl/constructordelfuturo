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

Planos: A `abb98218-544b-434c-964b-4b3cfaa05628`, B `64f380ae-366f-4ce7-bb0c-3c85212eb54a`, C `a179ea36-ae5d-4ec5-b655-21efef288b24`, D `28a896ac-4ed7-4238-87d1-a177e2a0f618`, E `d5c23454-01b3-44d5-b798-b791b8ae2805`, F `df310112-f814-404b-9209-9a1d5723bfa0`, G `c86e3003-2a25-4747-9cb2-c4745d67a156`. Casa entera `ae01d166-9c4b-4d26-9f01-4c5659db66f2`. Música `AAoH91ZqPSUYkR0Mk1Sh`, sierra `ky9DoYKjWO9LcsFhY3gF`, martillo `jw3qJkjreM0ae0Z8eqYW`.

Cambios de la segunda vuelta: la paleta se queda clavada en el mortero y el móvil va siempre en la misma mano (antes parecía que una se convertía en el otro), y Toni dice «¡No me cabe ni un tablón!» para no repetir la frase de Alex. `dtw.py` casa la voz limpia con la boca cuando el plano habla a otro ritmo.
**Norma:** antes de dar por bueno un plano, mirar qué lleva cada mano desde el primer cuadro hasta el último. Y ninguna frase se repite entre personajes, salvo la que da nombre a la película.

## «Nos faltas tú» v3 (`viga/`)
Cine real en una sola toma, 40 s, 1920×1080. Una viga que no puede con uno: se suma gente, la suben al tejado y al final hay otra viga con un sitio vacío (casco y guantes).
**La idea:** las palabras son la carga. «Solo, pesa.» cae al barro con la viga, «Entre dos, menos.» viaja sobre los hombros, «Entre todos, sube.» sube al tejado y el «tú» ocupa el sitio vacío.
1. `viga.py f0 f1` monta los seis planos. `K` dice qué segundo de cada plano cae en qué segundo de la película; los tramos a velocidad real van a cuadros enteros. Las uniones las tapa algo que cruza por delante: un tronco de olivo (tres veces), un muro y el cielo.
2. `pista.py` sigue la viga cuadro a cuadro y guarda su giro, tamaño y sitio (`pista.json`).
3. `letra.py` escribe qué se lee y cuándo, heredando el movimiento de la viga → `node letra.cjs f0 f1` pinta la letra sobre transparente → `viga.py` la mete dentro de la imagen, por debajo de lo que cruza.
4. `mezcla.py`: el sonido real de cada plano estirado con la imagen, el canto de trabajo (un golpe por segundo, en n + 0,3) y la voz. Los golpes caen en algo que se ve: 4,3 la viga al barro, 8,3 llega ella, 10,3 la viga en los hombros y entra el coro, 14,3 el salto al charco, 25,3 la viga encaja.
5. `pinta.sh` pinta todo y `monta.sh` cierra a −14 LUFS.

Planos: V1 `ffcfb584-737c-4ac2-93a5-bfca09d25fca`, V2 `a8d920eb-d2b0-4e9b-b065-02c8b7a44e7b`, V3 `15fe9782-766f-446f-88ed-a0cb22cb1d7c`, V4 `9d1b2461-8a4c-4ef8-b78f-761510c993af`, V5 `1a332c55-716e-4235-b85c-0117f15477ae`, V6 `310cb83d-972d-4e5e-9a9c-9c3aefeddb45`. Reparto `d2417539-40d8-49be-92f0-e8b3cd9130a7`. Voz `Gqz13l38ME84zx9NRDba`. Música `Wp1yOJy5qwIaiOGXJkJc`.
Ojo con V3: hay una carretilla que se evapora en el segundo 1,9 del plano; por eso se entra en el 2,06.
Espectador de prueba: entiende la historia, quién lo hace y qué le pide. Le baja nota que se note hecho por ordenador: la versión definitiva sería rodarla con socios de verdad.
Las personas están creadas por ordenador: el vídeo lleva «Escena recreada» y no se presentan como socios ni como obras del club.
