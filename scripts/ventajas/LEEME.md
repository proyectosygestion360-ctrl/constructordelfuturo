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

## Reglas de la serie

- Nada de recortar a Alex: se queda en su despacho y pasa de pantalla completa a tarjeta redondeada.
- Los gráficos van en su zona, nunca encima de él.
- Cada vídeo tiene su propio cambio de capítulo: nivel, barrido, tres columnas, vuelta, dos mitades, rueda, iris, tablas, onda…
- La cara de Alex no se corta nunca.
- Las pantallas de la plataforma llevan datos de ejemplo y la marca «Ejemplo». Sin importes ni valoraciones.
- Las fotos y planos creados llevan «Imagen recreada» o «Escena recreada».

Los vídeos originales, la transcripción, la música y los efectos no están aquí (el repositorio es público).
