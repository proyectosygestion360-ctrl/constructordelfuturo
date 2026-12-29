#!/bin/bash
# resto.sh : rehace los trozos que fallaron y une la pista
cd "$(dirname "$0")"; ./py.sh saca3.py p1:0:11 p2:0:10 p3:0,1:12 > s/saca3.log 2>&1
printf '%s\n' "p1 0 11" "p2 0 10" "p3 0 12" "p3 1 12" | xargs -P 4 -L1 bash -c './py.sh persona2.py $0 $1 $2 1 > per2/$0_$(printf %02d $1).log 2>&1 && echo ok > per2/$0_$(printf %02d $1).ok'
for v in p1 p2 p3; do n=$(cat per2/$v.n); if [ $(ls per2/${v}_??.ok | wc -l) = $n ]; then for i in $(seq 0 $((n-1))); do echo "file '${v}_$(printf %02d $i).mp4'"; done > per2/$v.txt; ffmpeg -v error -y -f concat -safe 0 -i per2/$v.txt -c copy per2/$v.tmp.mp4 && mv per2/$v.tmp.mp4 per2/$v.mp4 && echo "$v $(date +%T)" >> per2/listos; fi; done; rm -rf fr/v1; echo FIN >> s/saca3.log
