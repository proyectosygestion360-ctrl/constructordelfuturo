#!/bin/bash
# cola.sh plano… : pinta los planos en orden, uno detrás de otro
S=TRABAJO; cd $S/3d
for p in "$@"; do echo "== $p $(date +%T)"; $S/b3d/bin/python planos.py $p 2>&1 | grep -E "hechos|Error|error|Traceback|line " ; done; echo "== fin $(date +%T)"
