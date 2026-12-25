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

## «Las manos» (`manos/`)
Cine real, 30 s, 1920×1080. Cinco oficios escriben una frase, una palabra cada uno y en su material: NADIE (yeso), HACE (pintura), UNA (madera lijada), CASA (cemento cola), SOLO (acero). Ninguno puede escribirla entero.
**La idea:** cada herramienta trabaja encima de lo que dejó la anterior. Las cinco paredes se vuelven bloques, los bloques hacen una casa que se lee, y la casa se abre en un apretón de manos: «Y un negocio, tampoco».
1. `oficios.py` escribe cada palabra dentro de su material: la letra es lo que la herramienta no toca (la superficie vieja, con su relieve). `limpia` quita sombras raras del acero y una mota que parecía una tilde («SOLÓ»).
2. `relevo.py` sigue el filo de cada herramienta (`F`), destapa la palabra por detrás de la mano y tapa la pared anterior hasta ese filo. La sombra, el polvo y las chispas caen sobre la pared vieja. `EX` y `GU` son los sitios por donde se retira la mano: ahí nunca se pinta letra.
3. `casa5.py` encoge la última pared, deja caer los bloques (cada uno en su medio pulso) y abre la casa. `manos_fin.py` lleva el apretón: palmada en 18,75.
4. `mezcla.py`: 96 pulsos por minuto. El ruido real de cada oficio, y una nota por oficio (la, si, do#, mi, fa#); la palmada resuelve en la. Sin música comprada. Mientras habla el narrador, lo demás se aparta solo en la zona de las palabras (`hueco`).
5. `node texto.cjs 0 720` → `python manos.py 0 720` → `monta.sh`.

Planos: H1 `9a4d1331-e0e4-476c-84c7-eb45b81ad6bd`, H2 `a65a8423-ffec-47e1-952e-b153af7dc6c3`, H3 `7d71745c-8bac-435a-ab9c-7103e40db64e`, H4 `2209fa2d-cc9a-495b-8438-eee26784ce42`, H5 `60dd56b4-829d-4c0d-8a8d-a8ab6f3df087`, H6 `d8a2a6bb-5c34-46d1-8a6a-ff573af3efb1`. Voz `EfYOC7APphhoZMg7Cg6M`.
Espectador de prueba: entiende la frase, quién firma y qué pide, y oye toda la voz. Pidió saber qué gana: por eso el cierre dice «Te paso una obra», «Te busco un fontanero» y «Te resuelvo una duda» (las tres cosas están en la web: trabajos que se pasan, lista de socios y foro).

## «Cómo empezó todo» (`casco/`)
Cine real, 40,4 s, 1920×1080. Un casco con «ALEX» a rotulador no se mueve del sitio y el mundo cambia a su alrededor: de peón, los bañitos, Son Vida, dos caídas, la mesa a solas y la mesa llena. Al final la cámara se aparta y deja el cierre en grande.
**La voz (tercera versión, la buena):** la primera llevaba la voz de su vídeo, recortada frase a frase, y sonaba cortada; la segunda, la voz v4 que hace de Alex en «Es para ti». Ger pidió la de Alex: ahora habla su voz clonada, que está en la cuenta de ElevenLabs, en v4 y en una sola toma, con las palabras de su vídeo. La clonada sale más aguda que él (124 Hz frente a 98): `baja_tono.py` la baja 2,5 semitonos sin tocar el timbre. `../quien.py` mide el parecido con su voz real: 0,88, y otras grabaciones suyas dan 0,89 y 0,90.
1. `plan.py` parte la toma **solo en los silencios** (`TOMA`: de silencio a silencio y segundo de la película). La imagen se ajusta a la voz, nunca al revés. La generación ya trae el tiempo de cada palabra: no hace falta transcribir.
2. `casco.py f0 f1`: tiempos de cada plano (`R1`…`R8`), el mundo que nace del casco (`onda`), las luces de los demás que se apagan mientras habla de ir separados y vuelven con la idea (`LUZ`), y la cámara que se aparta en el 32,7.
3. `mezcla.py`: cada acorde del piano cae donde cae la historia; al final entra la banda (se repite medio compás en 6,15 s, donde no se nota). `pinta.sh` pinta y `monta.sh` cierra a −14 LUFS.
4. El cierre se dice y se ve: «¿Eres del oficio? Te invito. Entra gratis: elclubdelconstructor.org».

Planos: C1 `8a81fcb1-e9c0-4a5c-9c5d-dfa6fc8f9e16`, C2 `0086e00d-3f76-4e40-8ef2-248291878905`, C3 `e88ecddc-8922-4d82-8031-44e760c1febc`, C4 `d4caff5c-25dc-4770-a9db-189edb32cb35`, C6 `4cfad996-9ce7-4149-92c3-a30d506136ac`, C7 `d03d6334-28ae-49cb-882f-cb66bdd2e13b`, C8 `ca63037f-2eeb-4334-82d4-bfcf483074af`. Piano `MiBpIabIi62zxl0qQscC`, final `LQ6wMpeuFm4IdArJU4jL`.
**Antes de publicarla:** visto bueno de Alex al texto y a usar su voz clonada, y marcarla como hecha con IA al subirla.

## Antes de dar por buena una voz
`python mide_voz.py carpeta 1.15 1 1` mide, frase a frase, cuánto sobresale la voz de la música y los ruidos entre 300 y 4000 Hz (los tres números son los volúmenes de voz, rodaje y música que usa su `mezcla.py`). Tiene que quedar en 8 dB o más; por debajo de 6, en un móvil se pierde. Para los anuncios, `verticales/mide_ads.py`.
El volumen general engaña: «Las manos» sonaba a su nivel y la frase clave estaba a 3,7 dB. Se arregla abriendo hueco en la zona de las palabras, no subiendo la voz sin más.
