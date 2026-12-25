# Anuncios verticales del club (segunda tanda)

15 anuncios para pedir presupuesto (5 maneras × 3 obras). Cada uno prueba una idea distinta.

| | Integral | Baño | Bañera por ducha |
|---|---|---|---|
| Cine real | Pagas dos casas (`casas`) | El del bar de abajo (`cena`) | El toallero (`toallero`) |
| El fantasma | La señal (`senal`) | Dos días (`dias`) | Por eso no me muevo (`bah`) |
| La lupa | Te enseñaron la luz (`luz`) | Vuelve a estar negro (`negro`) | El muro de cada mañana (`muro`) |
| El móvil | Te llama una, no cinco (`una`) | Visto, visto, visto (`visto`) | «No ha sido nada» (`audio`) |
| La maqueta | Tu casa, pieza a pieza (`maqueta`) | Despega tu baño viejo (`despega`) | Fuera bañera. Dentro ducha (`clic`) |

Los quince están hechos.

## Cómo se hace uno
1. `plan.py` (los cinco primeros) y `plan2.py` (los diez siguientes) son la única fuente: textos, cortes, voces, efectos y música salen de ahí (el segundo de cada palabra viene de `palabras.json`).
2. `base9.py anuncio.json` corta los clips a 1080×1920; `foto.py anuncio.json` da vida a las imágenes fijas (cámara, vapor, agua, luz).
3. Pegatina: `tonos.py` prepara el baño y sus colores, `pega_plan.py` marca los tiempos y `node pega.cjs b_despega 0 569` la pinta.
   Agua: `node onda.cjs visto.json b_visto 0 559` pinta el fondo con cambio de foco y la onda.
4. `node lupa.cjs lupa_negro.json b_negro` pinta la lente de cristal.
5. `node ad.cjs anuncio f_anuncio 0 N` pone el texto, las filas de cristal, el deslizador y el cierre.
6. `trans.py anuncio.json` cambia los cortes secos por cambios con motivo: atravesar el forjado, amanecer, una sábana que cae, la puerta de una nevera, polvo, un fundido.
7. `panel.cjs` pinta la hoja de cristal de «Te enseñaron la luz» (`PARTE=gancho` para los dos primeros segundos).
8. `trozos.py` da la lista de fotogramas de unos segundos sueltos, para repintar solo lo que cambia.
9. `mezcla.py anuncio` y `acaba.sh anuncio nombre` dejan el vídeo a −14 LUFS.
10. `mide_ads.py anuncio…` dice si alguna frase queda tapada por la música (marca con * las que están por debajo de 6 dB). Se arregla con `"hueco": 0.6` en el plan del anuncio.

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
- Quien lo ve no nos conoce: en cada anuncio se dice «El Club del Constructor te busca una empresa…» en cuanto aparece la solución. Nada de «diez normas» ni «decálogo».
- Un mismo anuncio, un mismo mundo: no mezclar planos de aspecto real con dibujos.
- Nadie se queda quieto en el cierre: mejor alargar el plano y que siga viviendo.
- «Escena recreada» va pequeño y abajo a la izquierda. En el centro distrae.
- Antes de darlos por buenos, enseñarlos a alguien que no sepa nada y que cuente qué ha entendido.
- La letra nunca va toda en negro: blanco con la palabra clave en amarillo y, si el fondo es claro, una sombra que nazca de la escena (en «El muro», la del borde de la bañera). Solo sobre el amarillo de marca va en negro.
- Pies de perfil, con el talón a la vista y el tobillo recto. Si algo parece raro parado, moviéndose se nota más.
