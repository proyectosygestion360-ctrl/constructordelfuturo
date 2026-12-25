#!/bin/bash
# pinta.sh : la letra y después la toma entera, por tramos
cd "$(dirname "$0")"; (node letra.cjs 5 128 & node letra.cjs 244 300 & node letra.cjs 564 674 & node letra.cjs 724 960 & wait) && for r in "0 240" "240 480" "480 720" "720 960"; do ../b3d/bin/python viga.py $r; done; echo hecho
