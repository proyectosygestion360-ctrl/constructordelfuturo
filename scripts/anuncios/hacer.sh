#!/bin/bash
# hacer.sh carpeta_trabajo carpeta_final [ids] → los 15 vídeos con sonido y su portada
set -e; T=$1; F=$2; cd "$(dirname "$0")"; SOLO="${@:3}"; node captura.cjs video $T $SOLO
IDS="integral1 integral2 integral3 integral4 integral5 bano1 bano2 bano3 bano4 bano5 ducha1 ducha2 ducha3 ducha4 ducha5"
declare -A P=([integral1]=3.2 [integral2]=2.6 [integral3]=2.4 [integral4]=5.8 [integral5]=4.3 [bano1]=2.9 [bano2]=3.3 [bano3]=5.4 [bano4]=3.3 [bano5]=2.9 [ducha1]=2.45 [ducha2]=5.8 [ducha3]=3.8 [ducha4]=3 [ducha5]=3.5)
python3 sonido.py $T $IDS
for i in ${SOLO:-$IDS}; do ffmpeg -y -loglevel error -i $T/$i-mudo.mp4 -i $T/$i.wav -af "highpass=f=45,bass=g=-3:f=110,equalizer=f=320:t=q:w=1:g=-2,treble=g=4:f=3200,acompressor=threshold=-18dB:ratio=2.5:attack=12:release=160,loudnorm=I=-14:TP=-1.2:LRA=9" -ar 48000 -c:v copy -c:a aac -b:a 160k -movflags +faststart $F/$i.mp4
ffmpeg -y -loglevel error -ss ${P[$i]} -i $F/$i.mp4 -frames:v 1 -vf scale=540:-1 -q:v 4 $F/$i.jpg; done; echo listo
