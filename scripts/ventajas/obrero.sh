#!/bin/bash
# obrero.sh n : coge trozos por pintar, uno detrás de otro (se pueden lanzar varios a la vez). Lista en cola_p.txt: "vídeo trozos"
cd "$(dirname "$0")"; mkdir -p r/turno; N=$1
exec 6>r/turno/obrero$N.lock; flock -n 6 || exit 1
pasada(){ local falta=0; while read -r v n; do
  [ -z "$v" ] && continue; [ -s r/$v/imagen.ok ] && continue
  [ -f s/$v.cara.ok ] || { falta=1; continue; }
  if [ ! -f per/$v.mp4 ]; then # unir la imagen de Alex si ya está toda
    np=$(cat per/$v.n 2>/dev/null); if [ -n "$np" ] && [ $(ls per/${v}_??.ok 2>/dev/null | wc -l) = $np ] && mkdir r/turno/une_$v 2>/dev/null; then rm -f per/$v.txt; for i in $(seq 0 $((np-1))); do echo "file '${v}_$(printf %02d $i).mp4'" >> per/$v.txt; done; ffmpeg -v error -y -f concat -safe 0 -i per/$v.txt -c copy per/$v.tmp.mp4 && mv per/$v.tmp.mp4 per/$v.mp4; else falta=1; continue; fi; fi
  mkdir -p r/$v; D=$(python3 -c "import json;print(json.load(open('m/$v.json'))['dur'])")
  for k in $(seq 0 $((n-1))); do kk=$(printf %02d $k); [ -s r/$v/$kk.ok ] && continue; mkdir r/turno/${v}_$kk 2>/dev/null || { falta=1; continue; }
    r=$(python3 -c "N=int($D*50);print(f'{N*$k//$n/50:.6f} {N*($k+1)//$n/50:.6f}')"); set -- $r
    nice -n 5 ./py.sh e_$v.py corre $1 $2 r/$v/$kk.mp4 18 > r/$v/$kk.log 2>&1 6>&-
    if grep -q cuadros r/$v/$kk.log; then echo ok > r/$v/$kk.ok; else rmdir r/turno/${v}_$kk; echo "$v $kk" >> r/turno/fallos; falta=1; fi
    [ $(ls r/$v/??.ok 2>/dev/null | wc -l) = $n ] && echo "imagen $(date +%T)" > r/$v/imagen.ok; done
done < cola_p.txt; return $falta; }
for i in $(seq 1 400); do pasada && break; [ -f r/turno/para ] && break; sleep 6; done; echo "obrero $N acaba $(date +%T)" >> r/turno/acaba
