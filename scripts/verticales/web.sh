#!/bin/bash
# web.sh nombre id segundo : vídeo y portada para la página
cd /tmp/claude-0/s/164619990265/scratchpad/fan; O=../pag2/v; f=listos/$1.mp4
ffmpeg -y -v error -threads 2 -i $f -c:v libx264 -crf 27 -preset faster -vf scale=900:-2 -c:a aac -b:a 160k -movflags +faststart $O/n-$2.mp4
ffmpeg -y -v error -ss $3 -i $f -frames:v 1 -vf scale=540:-2 -q:v 4 $O/n-$2.jpg; ls -la $O/n-$2.mp4 $O/n-$2.jpg | awk '{printf "%s %s  ",$5,$9}'; echo
