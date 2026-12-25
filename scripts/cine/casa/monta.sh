#!/bin/bash
# monta.sh : sonido + cuadros = película (copia buena y copia ligera)
cd "$(dirname "$0")"; P=../b3d/bin/python
$P mezcla.py > niv.txt && $P ../cine/maestro.py mix_casa.wav maestro_casa.wav
ffmpeg -nostdin -v error -y -framerate 24 -i f_casa/%05d.jpg -i maestro_casa.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset faster -crf 17 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 256k -movflags +faststart -shortest Es-para-ti_v2.mp4
ls -la Es-para-ti_v2.mp4; ffprobe -v error -show_entries format=duration,bit_rate -of csv=p=0 Es-para-ti_v2.mp4
