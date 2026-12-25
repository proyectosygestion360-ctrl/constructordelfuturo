# todo.sh anuncio… : pinta entero, de tres en tres
cd "$(dirname "$0")"; for a in "$@"; do N=$(python3 -c "import json;print(round(json.load(open('$a.json'))['dur']*24))"); node ad.cjs $a f_$a 0 $N > lg_$a.txt 2>&1; echo "$a $(ls f_$a | wc -l)/$N $(tail -1 lg_$a.txt)"; done
