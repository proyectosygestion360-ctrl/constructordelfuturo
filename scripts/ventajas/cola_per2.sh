#!/bin/bash
# cola_per2.sh "v partes" … : pista de Alex en trozos, 4 a la vez → per2/{v}.mp4
cd "$(dirname "$0")"; mkdir -p per2; for q in "$@"; do set -- $q; v=$1; n=$2; rm -f per2/${v}_*; echo $n > per2/$v.n; for k in $(seq 0 $((n-1))); do echo "$v $k $n"; done | xargs -P 4 -L1 bash -c './py.sh persona2.py $0 $1 $2 1 > per2/$0_$(printf %02d $1).log 2>&1 && echo ok > per2/$0_$(printf %02d $1).ok'
if [ $(ls per2/${v}_??.ok | wc -l) = $n ]; then for i in $(seq 0 $((n-1))); do echo "file '${v}_$(printf %02d $i).mp4'"; done > per2/$v.txt; ffmpeg -v error -y -f concat -safe 0 -i per2/$v.txt -c copy per2/$v.tmp.mp4 && mv per2/$v.tmp.mp4 per2/$v.mp4 && echo "$v $(date +%T)" >> per2/listos; fi; done
