#!/bin/bash
# obrero2.sh n : pinta por trozos lo que haya en cola_q.txt en cuanto está lista la pista nueva de Alex (per2/) → r/{v}/KK.mp4
cd "$(dirname "$0")"; mkdir -p r/turno; N=$1; exec 6>r/turno/obreroq$N.lock; flock -n 6 || exit 1
until [ $(ls r/d3/*.ok 2>/dev/null | grep -v imagen | wc -l) -ge $((10+N)) ]; do sleep 3; done
pasada(){ local falta=0; while read -r v n; do
  [ -z "$v" ] && continue; [ -s r/$v/imagen.ok ] && continue; [ -s per2/$v.mp4 ] || { falta=1; continue; }
  mkdir -p r/$v; D=$(python3 -c "import json;print(json.load(open('m/$v.json'))['dur'])")
  for k in $(seq 0 $((n-1))); do kk=$(printf %02d $k); [ -s r/$v/$kk.ok ] && continue; mkdir r/turno/${v}_$kk 2>/dev/null || { falta=1; continue; }
    r=$(python3 -c "N=int($D*50);print(f'{N*$k//$n/50:.6f} {N*($k+1)//$n/50:.6f}')"); set -- $r
    nice -n 2 ./py.sh e_$v.py corre $1 $2 r/$v/$kk.mp4 18 > r/$v/$kk.log 2>&1 6>&-
    if grep -q cuadros r/$v/$kk.log; then echo ok > r/$v/$kk.ok; else rmdir r/turno/${v}_$kk; echo "$v $kk" >> r/turno/fallos; falta=1; fi
    [ $(ls r/$v/??.ok 2>/dev/null | wc -l) = $n ] && echo "imagen $(date +%T)" > r/$v/imagen.ok; done
done < cola_q.txt; return $falta; }
for i in $(seq 1 3000); do pasada && break; [ -f r/turno/para ] && break; sleep 5; done; echo "obrero $N acaba $(date +%T)" >> r/turno/acaba
