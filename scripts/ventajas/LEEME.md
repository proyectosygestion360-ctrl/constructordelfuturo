# Vídeos «Ventajas» (horizontal, 1080p)

Vídeos de Alex hablando a cámara, con animación al estilo del vídeo de bienvenida de la web. Dos tandas: cinco y once.

| Archivo | Vídeo |
|---|---|
| `e_p1.py` | Ventaja 1 · Parte 1 · Qué es |
| `e_p2.py` | Ventaja 1 · Parte 2 · Cómo funciona |
| `e_p3.py` | Ventaja 1 · Parte 3 · Qué ganas |
| `e_h.py` | Historias para aprender |
| `e_n.py` | Para nuevos empresarios de la construcción |
| `e_a1.py` | Ventaja 2 · Parte 1 · Cuantos más, mejor |
| `e_a2.py` | Ventaja 2 · Parte 2 · Nada a la basura |
| `e_a3.py` | Ventaja 2 · Parte 3 · Jóvenes y terrenos |
| `e_b1.py` | Ventaja 4 · Parte 1 · Jurídico |
| `e_b2.py` | Ventaja 4 · Parte 2 · Fiscal |
| `e_c1.py` | Ventaja 6 · Parte 1 · Una gran marca |
| `e_d1.py` | Ventaja 8 · Parte 1 · Te eligen por confianza |
| `e_d2.py` | Ventaja 8 · Parte 2 · Que nos conozcan muy rápido |
| `e_d3.py` | Ventaja 8 · BASIS · Presupuestos hablando |
| `e_e1.py` | Ventaja 27 · Rentabilidad |
| `e_f1.py` | Ventaja 29 · Más allá de tu territorio |

## Cómo se hace

1. `cortes.py` monta la voz a partir del guion (qué palabras se quedan) y apunta en qué segundo cae cada palabra.
2. `persona.py` + `flu.py` montan la imagen de Alex: crean los cuadros que faltaban, funden los cortes y difuminan lo privado del fondo.
3. `e_*.py` son las escenas. Usan `mot.py` (dibujo), `vid.py` (Alex, subtítulos, cabecera, capítulos y cierre) y `pie.py` (piezas que se repiten).
4. `voz_l.py` limpia e iguala la voz. `pal.py`, `s_ev.py` y `son_v.py` ponen la música por secciones y los efectos.
5. `clipx.py` crea los cuadros intermedios de los planos de vídeo, para que no vayan a tirones.
6. `pinta.sh vídeo trozos` pinta por trozos y une todo. `salta.py` busca saltos y cuadros congelados.

### Lo nuevo de la segunda tanda

- `pie2.py`: más piezas (mapas de puntos, red, grifo que gotea, casas en isométrico, buscador, letrero de estación, onda de voz, chispas, móvil…). `bano.py`: el baño que se dibuja solo, a medida real (4 m² de suelo y 20 m² de pared).
- `sigue.py`: mide dónde está la cabeza de Alex y el encuadre de la tarjeta la sigue, para no cortarle nunca la cara.
- `autoev.py`: recorre el vídeo sin pintarlo y apunta el instante exacto en que nace cada pieza. `son2.py` les pone sonido desde ahí y `s_ev2.py` añade los efectos grandes, atados a las palabras.
- `sint.py`: efectos hechos aquí (aire, chispas, metal, madera, papel, golpe, foco, letrero). Cada uno sale con otra semilla: no se repiten.
- `separa.py`: parte cada música en armonía y ritmo, para arreglarla distinto en cada capítulo.
- `obrero.sh` pinta trozos en cola (se lanzan varios a la vez) y `une.sh` los junta con el sonido masterizado.

### Repaso final (retoques sin volver a pintarlo todo)

- `parche.py vídeo [auto] [inicio,fin …]`: vuelve a pintar solo unos segundos de un vídeo ya montado y los cambia sin tocar el resto. `iguales.py` comprueba después que lo demás no ha cambiado ni un punto.
- `cambios.py`: busca los fundidos de claro a oscuro con un subtítulo a la vista (el color del subtítulo cambia a mitad del fundido, no antes).
- `uniones.py`: mide cuánto se mueve Alex entre un corte y el siguiente. Si se mueve mucho, el corte va con fundido limpio (`s/vídeo_fund.json`) en vez de deformar la imagen.
- `choques.py`: avisa si la primera escena empieza antes de que acabe la cabecera.
- `repinta.sh`: repinta trozos sueltos. `fuertes.py`: efectos que suenan más que la voz. `oyefin.py`: transcribe la mezcla final y la compara con lo que dice Alex.

## Boca y voz (se mide SIEMPRE antes de entregar)

Las grabaciones de Alex llegan con unas 11 imágenes por segundo y, en muchas, la imagen va por detrás del sonido (de 0 a 290 milésimas según el archivo). Por encima de 45 ya se nota.

1. `labios.py` saca los puntos de la cara en cada cuadro de la grabación y `ctc.py` la letra que suena cada 20 ms.
2. `retraso.py` aprende con las grabaciones que vienen bien cómo mueve Alex los labios según lo que dice, y mide segundo a segundo cuánto llega tarde la imagen en las demás.
3. `cortes2.py` monta la voz con el ritmo de Alex: una pausa de menos de 0,64 s no se toca, las largas se acortan dejando su aire, y `sucias.py` busca las muletillas escondidas dentro de las pausas.
4. `persona2.py` monta la imagen adelantada a su sitio. En cada corte Alex se sigue moviendo de verdad por los dos lados y el paso cae en el silencio; si cambia mucho de postura, fundido limpio. `cara2.py` calcula el encuadre.
5. `cola_per2.sh`, `todo_per2.sh` y `obrero2.sh` encadenan todo. Si falta algún cuadro, `resto.sh` rehace solo esos trozos (`saca3.py` saca únicamente los cuadros que necesitan).
6. Sobre el vídeo final: `cara_f.py` + `mide_v.py` (con el modelo de `sinc.py`) dan el desfase que queda. Tiene que estar entre −45 y +20 ms. `tira_boca.py` lo enseña cuadro a cuadro, con la letra debajo.
7. `vigila.sh` une cada vídeo en cuanto está pintado y `verifica.sh` le pasa todo de una vez: hoja, saltos (`salta.py`), ratos con la pantalla vacía (`huecos.py`) y sincronía en dos tramos (`donde_alex.py` dice dónde mirar).
8. Antes de entregar una tanda: `donde_todo.py` lista TODOS los ratos en que se ve a Alex, `mide_todo.sh` los mide uno a uno y `lee_todo.py` resume y señala los que se salen. Si un vídeo da lecturas dudosas, `junta_curvas.py` suma todos sus tramos y `hi_ancho.py` busca el retraso hasta 1,6 s.
9. Ojo con las imágenes por segundo de la grabación. Con 11 o más, la boca queda bien. «Historias» trae solo unas 6: va a su hora (4 ms de desfase), pero le faltan gestos entre medias y eso no se arregla editando. Ahí, menos pantalla completa y más imágenes al lado.

### Entrega

- `ficha.py`: tamaño, imágenes por segundo, imagen y sonido igual de largos, volumen y pico de cada vídeo.
- `ligera.sh`: copia ligera de cada vídeo (sonido intacto) para que quepan todos en un solo zip. El envío por el chat admite 500 MB por archivo: si no caben, mejor los vídeos sueltos, en orden y a máxima calidad.
- `portadas_yt.py [1 2 3]`: portadas de YouTube de la Ventaja 1, en 1920×1080 (en JPG, menos de 2 MB). Estilo pedido por Ger el 30 de diciembre:
  - Alex de verdad, recortado, grande y en el centro. En los vídeos sigue sin haber recortes: esto es solo para portadas.
  - Titular de dos o tres palabras que no repite el título, en blanco, con la palabra clave en negro sobre amarillo. La cabeza puede rozar la caja, pero nunca tapa una letra.
  - A los lados, lo que cuenta el vídeo: tarjetas de cristal, iconos de obra o flechas a mano. Nada de adorno que no signifique algo.
  - Cada una con su fondo: despacho, oscuro y casa al atardecer.
  - Abajo a la derecha no va nada importante: ahí pone YouTube la duración.
  - Se comprueban a 168 píxeles de ancho.
- Preparar el recorte: se elige un gesto suyo real del vídeo (no se generan caras), se quita el fondo con un recorte profesional (1 crédito por foto) y se pasa `afina.py gesto foto` y luego `camisa.py gesto`. El primero limpia pelo y gafas y pone luz de estudio; el segundo quita el micro y rehace los hombros. La línea del hombro y la esquina de las gafas se marcan a mano para cada foto.
- `empaqueta.py [carpeta]`: junta los 16 en un solo zip, una carpeta por ventaja, con nombres limpios y una lista con el orden y la duración. No deja cerrar el zip si falta alguno.

## Reglas de la serie

- Nada de recortar a Alex: se queda en su despacho y pasa de pantalla completa a tarjeta redondeada.
- Los gráficos van en su zona, nunca encima de él.
- Cada vídeo tiene su propio cambio de capítulo: nivel, barrido, tres columnas, vuelta, dos mitades, rueda, iris, tablas, onda…
- La cara de Alex no se corta nunca.
- Palabras: «la obra que no te cabe» o «conseguir obra», nunca «coger obra» (en España suena raro).
- Las pantallas de la plataforma llevan datos de ejemplo y la marca «Ejemplo». Sin importes ni valoraciones.
- Las fotos y planos creados llevan «Imagen recreada» o «Escena recreada».

Los vídeos originales, la transcripción, la música y los efectos no están aquí (el repositorio es público).
