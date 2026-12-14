import json,wave,numpy as np,re
from faster_whisper import WhisperModel
S=json.load(open("script.json"))
m=WhisperModel("small",device="cpu",compute_type="int8")
SR=22050; out=[]; t=0.35; track=[np.zeros(int(SR*0.35),np.float32)]
for i,s in enumerate(S):
    w=wave.open(f"aud/{i:02d}.wav"); SR=w.getframerate()
    a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
    nz=np.where(np.abs(a)>0.01)[0]; a=a[max(0,nz[0]-200):nz[-1]+800]
    d=len(a)/SR
    a16=np.interp(np.arange(0,len(a),SR/16000),np.arange(len(a)),a).astype(np.float32)
    segs,_=m.transcribe(a16,language="pt",word_timestamps=True,initial_prompt=s.get("tts",s["t"]))
    ww=[x for sg in segs for x in sg.words]
    cap=s["t"].split()
    if len(ww)==len(cap):
        wt=[(t+x.start,t+x.end) for x in ww]; mode="w"
    else:
        L=[len(re.sub(r'\W','',c))+1 for c in cap]; c=np.cumsum([0]+L)/sum(L)*d
        wt=[(t+c[k],t+c[k+1]) for k in range(len(cap))]; mode="p"
    out.append({**s,"start":t,"end":t+d,"words":[[cap[k],wt[k][0],wt[k][1]] for k in range(len(cap))]})
    print(i,mode,len(ww),len(cap),round(d,2))
    track.append(a); g=s.get("gap",0.14); track.append(np.zeros(int(SR*g),np.float32)); t+=d+g
track.append(np.zeros(int(SR*1.5),np.float32))
A=np.concatenate(track); out_total=len(A)/SR
wv=wave.open("narr.wav","wb"); wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR); wv.writeframes((np.clip(A,-1,1)*32767).astype(np.int16).tobytes())
json.dump({"total":out_total,"s":out},open("web/timeline.json","w"),ensure_ascii=False)
print("total",out_total)
