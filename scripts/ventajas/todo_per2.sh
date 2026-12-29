#!/bin/bash
# todo_per2.sh : saca los cuadros de cada grabación, monta la pista de Alex y los borra (para no llenar el disco)
cd "$(dirname "$0")"; until [ -s per2/d3.mp4 ]; do sleep 3; done; rm -rf fr/v8c
L=("hi h:18" "v4a b1:6" "v4b b2:6" "v8a d1:9" "v8b d2:6" "ne n:8" "v6 c1:12" "v2 a1:8,a2:8,a3:8" "v1 p1:11,p2:10,p3:12" "v27 e1:8" "v29 f1:7")
saca(){ [ -f fr/$1.ok ] || nice -n 6 ../b3d/bin/python saca2.py $1 > fr/saca_$1.log 2>&1; }
rm -f fr/*.ok; saca hi; for i in "${!L[@]}"; do set -- ${L[$i]}; n=$1; V=$2; s2=${L[$((i+1))]}; [ -n "$s2" ] && { set -- $s2; saca $1 & P=$!; }; IFS=',' read -ra Q <<< "$V"; for q in "${Q[@]}"; do ./cola_per2.sh "${q/:/ }"; done; wait $P 2>/dev/null; rm -rf fr/$n; done; echo FIN >> per2/listos
