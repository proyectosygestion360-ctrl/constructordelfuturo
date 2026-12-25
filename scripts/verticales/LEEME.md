# Anuncios verticales del club (segunda tanda)

15 anuncios para pedir presupuesto (5 maneras × 3 obras). Cada uno prueba una idea distinta.

| | Integral | Baño | Bañera por ducha |
|---|---|---|---|
| Cine real | Pagas dos casas | «¿El baño?» | **El toallero** ✔ |
| El fantasma | **La señal** ✔ | Dos días | Por una bañera no me muevo |
| La lupa | El piso recién comprado | **Vuelve a estar negro** ✔ | El muro que saltas cada mañana |
| El móvil | Te llama una, no cinco | **Visto, visto, visto** ✔ | «Mamá: no ha sido nada» |
| La maqueta | Tu casa, pieza a pieza | **Despega tu baño viejo** ✔ | Fuera bañera, clic, ducha |

## Cómo se hace uno
1. `plan.py` es la única fuente: textos, cortes, voces, efectos y música salen de ahí (el segundo de cada palabra viene de `palabras.json`).
2. `base9.py anuncio.json` corta los clips a 1080×1920; `foto.py anuncio.json` da vida a las imágenes fijas (cámara, vapor, agua, luz).
3. Pegatina: `tonos.py` prepara el baño y sus colores, `pega_plan.py` marca los tiempos y `node pega.cjs b_despega 0 569` la pinta.
   Agua: `node onda.cjs visto.json b_visto 0 559` pinta el fondo con cambio de foco y la onda.
4. `node lupa.cjs lupa_negro.json b_negro` pinta la lente de cristal.
5. `node ad.cjs anuncio f_anuncio 0 N` pone el texto, las filas de cristal, el deslizador y el cierre.
6. `mezcla.py anuncio` y `acaba.sh anuncio nombre` dejan el vídeo a −14 LUFS.

`materiales.json` guarda la referencia de cada imagen, clip, voz, efecto y música en las cuentas de Higgsfield y ElevenLabs (allí siguen guardados).

## Reglas que ya nos han costado un disgusto
- Mirar cada mano, cara y objeto a tamaño real **antes** de animar. Dorso de la mano y uñas no se ven a la vez.
- La historia tiene que ser lógica: nadie se ducha con el albornoz puesto.
- El texto nunca encima de una persona. Todo lo importante entre el 15 % y el 65 % de la altura.
- La boca manda: se mide cuándo habla el personaje y la voz se coloca ahí.
- El contrabajo no se oye en un móvil: hay que darle armónicos (`brillo` en `plan.py`).
- Nada de bucles adelante-atrás en el cierre: se nota. Mejor cámara lenta y un acercamiento suave.
- Las gotas y salpicaduras, dentro del lavabo: mirar dónde caen antes de darlo por bueno.
- Decir **Mallorca** en el cierre: sin eso la gente duda de si trabajamos en su zona.
- Los planos que parecen reales llevan «Escena recreada» o «Imagen recreada». Nunca se presentan como obras del club.
- Sin botones falsos (norma de Meta), sin precios, plazos ni garantías que no estén confirmados.
