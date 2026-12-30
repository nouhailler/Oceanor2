# Mesure le décalage entre chaque clic enregistré (capture.json) et son apparition à l'image (screen.mp4),
# en cherchant l'onde de clic bleue (#38bdf8) autour du point cliqué. Usage :
#   python3 video/outils/mesure-decalage.py video/recordings/tutoriel-fr/capture.json video/recordings/tutoriel-fr/screen.mp4
# Sortie : étape, instant (s), décalage (s, None = onde non détectée), cible.
import json, subprocess, numpy as np, sys
cap=sys.argv[1]; src=sys.argv[2]
d=json.load(open(cap))
def frames(t0,t1):
    out=subprocess.run(['ffmpeg','-v','error','-ss',f'{t0:.3f}','-t',f'{t1-t0:.3f}','-i',src,'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    n=len(out)//(900*1440*3); return np.frombuffer(out[:n*900*1440*3],np.uint8).reshape(n,900,1440,3)
res=[]
for e in [x for x in d['events'] if x['type']=='action:click']:
    t=e['videoT']; x=int(e['data']['x']); y=int(e['data']['y'])
    t0=max(0,t-0.4); fs=frames(t0,t+4.5)
    box=fs[:,max(0,y-32):y+32,max(0,x-32):x+32].astype(int)
    acc=(np.abs(box-np.array([56,189,248])).sum(-1)<90).sum((1,2))
    base=np.median(acc[:6]); idx=np.where(acc>base+60)[0]
    lag=round(t0+idx[0]/30-t,2) if len(idx) else None
    res.append((e['step'],round(t,1),lag)); print(e['step'],round(t,1),lag, e['data']['target'])
