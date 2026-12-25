#!/bin/bash
# envia.sh nombre : copia ligera para mandar
cd /tmp/claude-0/s/164619990265/scratchpad/fan
ffmpeg -y -v error -threads 2 -i listos/$1.mp4 -c:v libx264 -crf 22 -preset faster -c:a copy -movflags +faststart envio/$1.mp4 && ls -la envio/$1.mp4 | awk '{print $5,$9}'
