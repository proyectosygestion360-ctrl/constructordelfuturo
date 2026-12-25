#!/bin/bash
cd /tmp/claude-0/s/164619990265/scratchpad/fan; a=$1; shift; node ad.cjs $a f_$a 0 0 $(python3 trozos.py $a "$@") > lgx/r_$a.txt 2>&1; echo "$a $(tail -1 lgx/r_$a.txt)"
