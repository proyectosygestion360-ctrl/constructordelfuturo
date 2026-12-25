#!/bin/bash
# monta.sh : sonido + cuadros = película
cd "$(dirname "$0")"; P=../b3d/bin/python
$P mezcla.py > niv.txt && $P ../cine/maestro.py mix_viga.wav maestro_viga.wav
ffmpeg -nostdin -v error -y -framerate 24 -i b_viga/%05d.jpg -i maestro_viga.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset faster -crf 20 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest _n.mp4 && mv _n.mp4 Nos-faltas-tu_v3.mp4
ls -la Nos-faltas-tu_v3.mp4; ffprobe -v error -show_entries format=duration,bit_rate -of csv=p=0 Nos-faltas-tu_v3.mp4
