#!/bin/bash
# repinta.sh vídeo trozos k… : repinta trozos sueltos
cd "$(dirname "$0")"; v=$1; n=$2; shift 2; D=$(python3 -c "import json;print(json.load(open('m/$v.json'))['dur'])")
for k in "$@"; do kk=$(printf %02d $k); mkdir r/turno/${v}_$kk 2>/dev/null || continue; r=$(python3 -c "N=int($D*50);print(f'{N*$k//$n/50:.6f} {N*($k+1)//$n/50:.6f}')"); set -- $r; ./py.sh e_$v.py corre $1 $2 r/$v/$kk.mp4 18 > r/$v/$kk.log 2>&1; grep -q cuadros r/$v/$kk.log && echo ok > r/$v/$kk.ok; done
[ $(ls r/$v/??.ok | wc -l) = $n ] && echo "imagen $(date +%T)" > r/$v/imagen.ok
