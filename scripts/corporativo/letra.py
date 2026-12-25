# letra.py: saca de Inter Tight una versión sin contornos solapados, para que la talla en piedra salga limpia
import sys
from fontTools.ttLib import TTFont
from fontTools.ttLib.removeOverlaps import removeOverlaps
f=TTFont(sys.argv[1]); cm=f.getBestCmap(); removeOverlaps(f,[cm[ord(c)] for c in 'COMPETENCIAÑRSU']); f.save(sys.argv[2])
