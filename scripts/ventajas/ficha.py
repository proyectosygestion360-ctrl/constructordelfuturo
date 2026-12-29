# ficha.py : repaso técnico de todo lo que se entrega: medidas, imágenes por segundo, imagen y sonido igual de largos, volumen y pico
import glob,subprocess as sp,json,re,os
from concurrent.futures import ThreadPoolExecutor
def f(p):
    j=json.loads(sp.run(['ffprobe','-v','error','-show_entries','stream=codec_type,codec_name,width,height,avg_frame_rate,duration,pix_fmt,sample_rate,channels','-show_entries','format=duration,bit_rate','-of','json',p],capture_output=True,text=True).stdout)
    V=[s for s in j['streams'] if s['codec_type']=='video'][0]; A=[s for s in j['streams'] if s['codec_type']=='audio'][0]
    e=sp.run(['ffmpeg','-hide_banner','-nostats','-i',p,'-vn','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    L=re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1]; P=re.findall(r'Peak:\s+(-?[\d.]+) dBFS',e)[-1]
    return f"{os.path.basename(p)[:52]:52s} {V['width']}x{V['height']} {eval(V['avg_frame_rate']):.0f}/s {V['codec_name']} {V['pix_fmt']} · imagen {float(V['duration']):7.2f} sonido {float(A['duration']):7.2f} · {L} LUFS pico {P} · {int(j['format']['bit_rate'])/1e6:.1f} Mb/s"
with ThreadPoolExecutor(4) as x:
    for l in x.map(f,sorted(glob.glob('entrega3/*.mp4'))): print(l)
