# Vídeos «Ventajas» (horizontal, 1080p)

Cinco vídeos de Alex hablando a cámara, con animación al estilo del vídeo de bienvenida de la web.

| Archivo | Vídeo |
|---|---|
| `e_p1.py` | Ventaja 1 · Parte 1 · Qué es |
| `e_p2.py` | Ventaja 1 · Parte 2 · Cómo funciona |
| `e_p3.py` | Ventaja 1 · Parte 3 · Qué ganas |
| `e_h.py` | Historias para aprender |
| `e_n.py` | Para nuevos empresarios de la construcción |

## Cómo se hace

1. `cortes.py` monta la voz a partir del guion (qué palabras se quedan) y apunta en qué segundo cae cada palabra.
2. `persona.py` + `flu.py` montan la imagen de Alex: crean los cuadros que faltaban, funden los cortes y difuminan lo privado del fondo.
3. `e_*.py` son las escenas. Usan `mot.py` (dibujo), `vid.py` (Alex, subtítulos, cabecera, capítulos y cierre) y `pie.py` (piezas que se repiten).
4. `voz_l.py` limpia e iguala la voz. `pal.py`, `s_ev.py` y `son_v.py` ponen la música por secciones y los efectos.
5. `clipx.py` crea los cuadros intermedios de los planos de vídeo, para que no vayan a tirones.
6. `pinta.sh vídeo trozos` pinta por trozos y une todo. `salta.py` busca saltos y cuadros congelados.

## Reglas de la serie

- Nada de recortar a Alex: se queda en su despacho y pasa de pantalla completa a tarjeta redondeada.
- Los gráficos van en su zona, nunca encima de él.
- Cada vídeo tiene su propio cambio de capítulo: nivel, barrido, tres columnas, vuelta y dos mitades.
- Las pantallas de la plataforma llevan datos de ejemplo y la marca «Ejemplo». Sin importes ni valoraciones.
- Las fotos y planos creados llevan «Imagen recreada» o «Escena recreada».

Los vídeos originales, la transcripción, la música y los efectos no están aquí (el repositorio es público).
