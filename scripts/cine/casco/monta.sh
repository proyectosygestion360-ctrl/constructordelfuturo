#!/bin/bash
# monta.sh : sonido + cuadros = película
cd "$(dirname "$0")"; P=../b3d/bin/python
$P mezcla.py > niv.txt && $P ../cine/maestro.py mix_casco.wav maestro_casco.wav
ffmpeg -nostdin -v error -y -framerate 24 -i b_casco/%05d.jpg -i maestro_casco.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset faster -crf 20 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest _n.mp4 && mv _n.mp4 Como-empezo-todo.mp4
ls -la Como-empezo-todo.mp4; ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames:format=duration,bit_rate -of csv=p=0 Como-empezo-todo.mp4; ffmpeg -v error -i Como-empezo-todo.mp4 -f null - 2>&1 | wc -l
