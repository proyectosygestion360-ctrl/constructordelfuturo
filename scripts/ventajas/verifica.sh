#!/bin/bash
# verifica.sh v archivo.mp4 : sobre el vídeo final: hoja, saltos, ratos vacíos y sincronía boca-voz en dos tramos → s/ver_{v}.log
cd "$(dirname "$0")"; v=$1; f=$2; L=s/ver_$v.log; echo "== $v $f $(ffprobe -v error -show_entries format=duration -of csv=p=0 $f) s" > $L
../b3d/bin/python cuadros.py $f t/n_$v.jpg ${3:-36} 2>/dev/null; ../b3d/bin/python huecos.py $f $v >> $L 2>/dev/null; ../b3d/bin/python salta.py $f 2>/dev/null | cut -c1-700 >> $L; ffmpeg -v error -y -i $f -vn -ac 1 -ar 16000 t/au_$v.wav
k=0; ./py.sh donde_alex.py $v 2>/dev/null | while read -r x y w h a b; do k=$((k+1)); ./bo.sh cara_f.py $f t/cf_$v$k.pkl $x $y $w $h $a $b < /dev/null > /dev/null 2>&1; ./py.sh mide_v.py "$v $a-$b" t/cf_$v$k.pkl t/au_$v.wav m/$v.json 120 < /dev/null 2>/dev/null >> $L; done; echo FIN >> $L
