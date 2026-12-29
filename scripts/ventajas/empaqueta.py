# empaqueta.py [carpeta] : un solo zip con toda la serie, ordenada por carpetas, y una lista con el orden y lo que dura cada uno
import os,subprocess as sp,zipfile,sys
E=sys.argv[1] if len(sys.argv)>1 else 'entrega3'; RAIZ='El Club del Constructor - Ventajas'
C=[('Ventaja 01 - Equilibrar la carga de trabajo',[('Ventaja-1-Parte-1-Que-es-v2','Ventaja 01 - Parte 1 - Qué es'),('Ventaja-1-Parte-2-Como-funciona-v2','Ventaja 01 - Parte 2 - Cómo funciona'),('Ventaja-1-Parte-3-Que-ganas-v2','Ventaja 01 - Parte 3 - Qué ganas')]),
   ('Ventaja 02 - Multiplica tus posibilidades de negocio',[('Ventaja-2-Parte-1-Cuantos-mas-mejor-v2','Ventaja 02 - Parte 1 - Cuantos más, mejor'),('Ventaja-2-Parte-2-Nada-a-la-basura-v2','Ventaja 02 - Parte 2 - Nada a la basura'),('Ventaja-2-Parte-3-Jovenes-y-terrenos-v2','Ventaja 02 - Parte 3 - Jóvenes y terrenos')]),
   ('Ventaja 04 - Departamento jurídico y fiscal',[('Ventaja-4-Parte-1-Juridico-v2','Ventaja 04 - Parte 1 - Jurídico'),('Ventaja-4-Parte-2-Fiscal-v2','Ventaja 04 - Parte 2 - Fiscal')]),
   ('Ventaja 06 - Una gran marca',[('Ventaja-6-Parte-1-Una-gran-marca-v2','Ventaja 06 - Parte 1 - Una gran marca')]),
   ('Ventaja 08 - Clientes, redes y BASIS',[('Ventaja-8-Parte-1-Te-eligen-por-confianza-v2','Ventaja 08 - Parte 1 - Te eligen por confianza'),('Ventaja-8-Parte-2-Que-nos-conozcan-v2','Ventaja 08 - Parte 2 - Que nos conozcan muy rápido'),('Ventaja-8-BASIS-Presupuestos-hablando-v2','Ventaja 08 - Parte 3 - BASIS, presupuestos hablando')]),
   ('Ventaja 27 - Controla la rentabilidad',[('Ventaja-27-Rentabilidad-v2','Ventaja 27 - Controla la rentabilidad de tus obras')]),
   ('Ventaja 29 - Más allá de tu territorio',[('Ventaja-29-Mas-alla-de-tu-territorio-v2','Ventaja 29 - Crece mucho más allá de tu territorio')]),
   ('Otros - Invitación e historias',[('Para-nuevos-empresarios-v2','Invitación para nuevos empresarios'),('Historias-para-aprender-v2','Historias para aprender')])]
dur=lambda f:float(sp.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout); mm=lambda s:f'{int(round(s))//60}:{int(round(s))%60:02d}'
falta=[a for _,L in C for a,_ in L if not os.path.exists(f'{E}/{a}.mp4')]
if falta: sys.exit(f'faltan {len(falta)}: {falta}')
T=['EL CLUB DEL CONSTRUCTOR · VENTAJAS','Vídeos horizontales, 1920 x 1080, listos para publicar','']; n=0; tot=0
for c,L in C:
    T.append(c.upper())
    for a,b in L: s=dur(f'{E}/{a}.mp4'); tot+=s; n+=1; T.append(f'   {b}   ({mm(s)})')
    T.append('')
T+=[f'{n} vídeos · {mm(tot)} en total']; sal='zips/El-Club-del-Constructor-Ventajas-16-videos.zip'; os.makedirs('zips',exist_ok=True)
with zipfile.ZipFile(sal,'w',zipfile.ZIP_STORED,allowZip64=True) as z:
    z.writestr(f'{RAIZ}/00 - Lista y orden.txt','\r\n'.join(T).encode('utf-8-sig'))
    for c,L in C:
        for a,b in L: z.write(f'{E}/{a}.mp4',f'{RAIZ}/{c}/{b}.mp4')
print('\n'.join(T)); print(sal,round(os.path.getsize(sal)/1e6),'MB'); print('prueba:',zipfile.ZipFile(sal).testzip())
