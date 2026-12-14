import numpy as np, wave
SR=44100; DUR=81.5; N=int(SR*DUR)
rng=np.random.default_rng(1)
def env(n,a=0.005,d=0.2):
    t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def tone(f,dur,d=0.15,h=(1,.4,.2)):
    n=int(dur*SR);t=np.arange(n)/SR;f=np.broadcast_to(f,t.shape) if np.ndim(f) else f
    ph=2*np.pi*np.cumsum(np.full(n,f) if np.ndim(f)==0 else f)/SR
    return sum(a*np.sin(ph*(i+1)) for i,a in enumerate(h))*env(n,0.003,d)
def noise(dur): return rng.standard_normal(int(dur*SR))
def lp(x,k): # one-pole lowpass, k 0..1
    y=np.zeros_like(x);a=0
    for i in range(len(x)): a+=k*(x[i]-a);y[i]=a
    return y
def lpf(x,k):  # vectorized-ish via cumulative trick not trivial; use simple FIR moving average
    w=max(1,int(1/k)); return np.convolve(x,np.ones(w)/w,mode='same')
sfx=np.zeros(N);mus=np.zeros(N)
def add(buf,t,x,g=1.0):
    i=int(t*SR);j=min(N,i+len(x));
    if i<N: buf[i:j]+=g*x[:j-i]
# sound designs
def pop():
    n=int(.12*SR);t=np.arange(n)/SR;f=500+1400*np.exp(-t*30);return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,0.002,0.05)
def softpop(): return pop()*0.5
def ding(): return tone(1320,.6,.25,(1,.3))+tone(1760,.6,.2,(.6,))
def buzz():
    n=int(.28*SR);t=np.arange(n)/SR;x=np.sign(np.sin(2*np.pi*140*t))*0.5+np.sin(2*np.pi*70*t)*.5;return x*env(n,0.005,0.12)*0.7
def whoosh(d=.45):
    x=lpf(noise(d),0.08);n=len(x);t=np.linspace(0,1,n);return x*np.sin(np.pi*t)**2*1.6
def rewind():
    n=int(.4*SR);t=np.arange(n)/SR;f=1800*np.exp(-t*4)+200;x=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.25+lpf(noise(.4),.3)*.5
    return x*np.sin(np.pi*t/.4)
def burst(): return lpf(noise(.25),.4)*env(int(.25*SR),0.001,0.06)*2
def splat(): return lpf(noise(.35),.15)*env(int(.35*SR),0.002,0.09)*2.5+tone(180,.35,.08,(1,))[:int(.35*SR)]*0.6
def whir():
    n=int(.5*SR);t=np.arange(n)/SR;f=300+900*t/.5;return np.sin(2*np.pi*np.cumsum(f)/SR)*0.35*np.sin(np.pi*t/.5)
for t in [3.94,14.38,24.8,37.26,52.06,59.78,77.62,79.5,80.4]: add(sfx,t,pop(),1.0)
for t in [6.0,7.14,12.28,15.74,19.7,26.8,42.6,46.04,54.24,63.78,66.32,68.8,72.62,10.6,39.46]: add(sfx,t,softpop(),1.0)
for t in [36.0,62.9]: add(sfx,t,ding(),.5)
for t in [2.78,25.58,30.86]: add(sfx,t,buzz(),.6)
for t in [5.0,9.16,15.7,26.8,29.86,38.44,42.0,53.24,60.96,63.78,66.3,68.8,71.46,77.62]: add(sfx,t-0.2,whoosh(),.5)
for t in [4.55,31.15]: add(sfx,t,rewind(),.6)
add(sfx,30.86,burst(),.8);add(sfx,76.5,splat(),.8)
for t in [16.4,39.5,72.62]: add(sfx,t,whir(),.6)
for i in range(14): add(sfx,9.2+i*0.045,softpop(),.35)
r=np.random.default_rng(5)
for i in range(18): add(sfx,77.62+r.random()*1.2,softpop(),.4)
# storm wind
a,b=42.0,53.3;w=lpf(noise(b-a),0.02)*3;tt=np.linspace(0,1,len(w));w*=np.minimum(1,tt*8)*np.minimum(1,(1-tt)*8)*(0.7+0.3*np.sin(tt*30));add(sfx,a,w,.5)
# music: C Am F G arpeggio, 112 bpm
bpm=112;beat=60/bpm;notes={'C':[261.6,329.6,392.0,523.3],'Am':[220.0,261.6,329.6,440.0],'F':[174.6,220.0,261.6,349.2],'G':[196.0,246.9,293.7,392.0]}
prog=['C','Am','F','G'];bass={'C':65.4,'Am':55.0,'F':87.3,'G':98.0}
t=0;bar=0
while t<DUR:
    ch=prog[bar%4]
    for k in range(8):
        f=notes[ch][[0,1,2,3,2,1,2,3][k]]*(2 if k in(3,7) else 1)
        add(mus,t+k*beat/2,tone(f,.35,.12,(1,.25,.1)),.22)
        add(mus,t+k*beat/2,lpf(noise(.05),.5)*env(int(.05*SR),.001,.015),.08) # shaker
    for k in range(4):
        n=int(.25*SR);tk=np.arange(n)/SR;kick=np.sin(2*np.pi*np.cumsum(45+90*np.exp(-tk*35))/SR)*env(n,.001,.12)
        add(mus,t+k*beat,kick,.35)
    add(mus,t,tone(bass[ch],beat*4,.9,(1,.3)),.35)
    t+=beat*4;bar+=1
mus*=np.minimum(1,np.arange(N)/SR/0.5)*np.clip((DUR-np.arange(N)/SR)/1.5,0,1)
def wr(fn,x):
    x=np.clip(x,-1,1);d=(x*32767).astype(np.int16)
    with wave.open(fn,'wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes(d.tobytes())
wr('sfx.wav',sfx/ max(1e-9,np.abs(sfx).max())*0.9); wr('music.wav',mus/np.abs(mus).max()*0.9)
