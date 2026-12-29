#!/bin/bash
# pinta.sh vídeo trozos [crf] : pinta un vídeo por trozos (4 a la vez) y los une con su sonido masterizado
cd "$(dirname "$0")"; v=$1; n=$2; crf=${3:-16}; D=$(python3 -c "import json;print(json.load(open('m/$v.json'))['dur'])"); F=$([ $v = n ] && echo 60 || echo 50); mkdir -p r/$v; rm -f r/$v/*
export v crf; T(){ ./py.sh e_$v.py corre $2 $3 r/$v/$1.mp4 $crf > r/$v/$1.log 2>&1 && grep -q cuadros r/$v/$1.log && echo ok > r/$v/$1.ok; }; export -f T
python3 -c "
D,n,F=$D,$n,$F; N=int(D*F)
for k in range(n): a,b=N*k//n,N*(k+1)//n; print(f'{k:02d} {a/F:.6f} {b/F:.6f}')" | xargs -P 4 -I{} bash -c 'T {}'
[ $(ls r/$v/*.ok | wc -l) = $n ] || { echo "faltan trozos"; exit 1; }
for f in $(ls r/$v/??.mp4 | sort); do echo "file '$(basename $f)'"; done > r/$v/l.txt
(cd ../cine && true); ./py.sh ../cine/maestro.py s/${v}_mix.wav s/${v}_fin.wav > r/$v/maestro.log 2>&1
ffmpeg -v error -y -f concat -safe 0 -i r/$v/l.txt -i s/${v}_fin.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart r/$v.mp4 && echo "hecho $(date +%T)" > r/$v/fin
