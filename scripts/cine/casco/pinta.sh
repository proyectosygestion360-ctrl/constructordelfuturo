#!/bin/bash
# pinta.sh : letra y cuadros, en cuatro partes
cd "$(dirname "$0")"; P=../b3d/bin/python; $P plan.py >/dev/null; rm -rf l_casco; (node texto.cjs 0 485 & node texto.cjs 485 970 & wait); echo letra $(ls l_casco | wc -l)
for a in 0 243 486 729; do b=$((a+243)); [ $b -gt 970 ] && b=970; $P casco.py $a $b & done; wait; echo cuadros $(ls b_casco | wc -l)
