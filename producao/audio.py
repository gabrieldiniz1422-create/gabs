import json, wave, numpy as np
SR=44100
T=json.load(open('web/timeline.json')); S={s['id']:s for s in T['s']}; IDS=[s['id'] for s in T['s']]
st=lambda i:S[i]['start']; en=lambda i:S[i]['end']
def wt(i,f,n=0):
    c=0
    for w in S[i]['words']:
        if f in w[0].lower():
            if c==n: return w[1]
            c+=1
    return S[i]['start']
dur=T['total']; N=int(dur*SR); t=np.arange(N)/SR
rng=np.random.default_rng(3)
# ---------- music bed: 104 bpm, I-V-vi-IV in D ----------
bpm=104; beat=60/bpm; bar=4*beat
def mtof(m): return 440*2**((m-69)/12)
chords=[[62,66,69],[57,61,64],[59,62,66],[55,59,62]]  # D A Bm G
mus=np.zeros(N)
def env(n,a=.005,d=.25):
    x=np.arange(n)/SR; return np.minimum(x/a,1)*np.exp(-x/d)
def add(buf,t0,sig):
    i=int(t0*SR); 
    if i>=len(buf): return
    sig=sig[:len(buf)-i]; buf[i:i+len(sig)]+=sig
nb=int(dur/bar)+1
for b in range(nb):
    ch=chords[b%4]; t0=b*bar
    # pad
    n=int(bar*SR); x=np.arange(n)/SR
    pad=sum(np.sin(2*np.pi*mtof(m-12)*x)+.3*np.sin(2*np.pi*mtof(m)*x*1.003) for m in ch)
    add(mus,t0,.035*pad*np.minimum(x/.3,1)*np.minimum((bar-x)/.3,1))
    # pluck arpeggio 8ths
    for k in range(8):
        m=ch[[0,1,2,1,0,2,1,2][k]]+12; n=int(.4*SR); x=np.arange(n)/SR
        s=(np.sin(2*np.pi*mtof(m)*x)+.4*np.sin(4*np.pi*mtof(m)*x))*env(n,.003,.12)
        add(mus,t0+k*beat/2,.06*s)
    # bass
    for k in range(4):
        n=int(beat*.9*SR); x=np.arange(n)/SR
        add(mus,t0+k*beat,.09*np.sin(2*np.pi*mtof(ch[0]-24)*x)*env(n,.01,.35))
    # soft kick + hat
    for k in range(4):
        n=int(.25*SR); x=np.arange(n)/SR; f=50+90*np.exp(-x*30)
        add(mus,t0+k*beat,.10*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*14))
        add(mus,t0+k*beat+beat/2,.015*rng.standard_normal(int(.05*SR))*env(int(.05*SR),.001,.015))
fadeout=np.clip((dur-t)/2.0,0,1); mus*=fadeout*np.clip(t/1.0,0,1)
# ---------- SFX ----------
fx=np.zeros(N)
def pop(t0,f=900,a=.25):
    n=int(.12*SR); x=np.arange(n)/SR; fr=f*(1+2*np.exp(-x*40)); add(fx,t0,a*np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-x*30))
def whoosh_rewind(t0,d=.75):
    n=int(d*SR); x=np.arange(n)/SR; fr=1400*np.exp(-x*2.2)+200
    s=.12*np.sign(np.sin(2*np.pi*np.cumsum(fr*(1+.3*np.sin(2*np.pi*14*x)))/SR))*np.minimum(x/.05,1)*np.minimum((d-x)/.1,1)
    nz=rng.standard_normal(n)*.06*np.minimum((d-x)/.1,1); add(fx,t0,s*.6+nz)
def splash(t0,a=.5):
    n=int(.9*SR); x=np.arange(n)/SR; nz=rng.standard_normal(n)
    from numpy.fft import rfft,irfft
    nz=np.convolve(nz,np.ones(6)/6,'same'); add(fx,t0,a*nz*np.exp(-x*5)*np.minimum(x/.01,1))
def crack(t0,a=.5):
    for k in range(5):
        n=int(.06*SR); x=np.arange(n)/SR; add(fx,t0+k*.035+rng.random()*.02,a*rng.standard_normal(n)*np.exp(-x*80))
def thud(t0,a=.6):
    n=int(.3*SR); x=np.arange(n)/SR; f=40+120*np.exp(-x*25); add(fx,t0,a*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*12))
def boing(t0,a=.25):
    n=int(.6*SR); x=np.arange(n)/SR; f=220+180*np.sin(2*np.pi*9*x)*np.exp(-x*3)+x*300; add(fx,t0,a*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-x*4))
def rise(t0,a=.12):
    n=int(.5*SR); x=np.arange(n)/SR; f=200+900*x; add(fx,t0,a*np.sin(2*np.pi*np.cumsum(f)/SR)*np.minimum(x/.05,1)*np.exp(-np.maximum(x-.4,0)*30))
def tada(t0):
    for k,m in enumerate([74,78,81,86]):
        n=int(1.2*SR); x=np.arange(n)/SR; add(fx,t0+k*.09,.12*(np.sin(2*np.pi*mtof(m)*x)+.3*np.sin(4*np.pi*mtof(m)*x))*env(n,.005,.5))
def rain(t0,t1):
    i0,i1=int(t0*SR),int(t1*SR); n=i1-i0; nz=rng.standard_normal(n); nz=nz-np.convolve(nz,np.ones(30)/30,'same')
    e=np.minimum(np.arange(n)/SR/.6,1)*np.minimum((n-np.arange(n))/SR/.6,1); fx[i0:i1]+=.05*nz*e
# labels: pop at first term word
for i in IDS:
    s=S[i]
    if s.get('label'):
        ci=[k for k,w in enumerate(s['words']) if 'chama' in w[0]]
        t0=s['words'][ci[0]+1][1] if ci else s['start']; pop(t0,700,.3); pop(t0+.06,1100,.2)
for r in ['why','vig1','fun2','dil2','dre1','gab1','bar1']: whoosh_rewind(st(r))
L0=st('hook2')+.35; boing(L0-.05); splash(L0+1.03,.45)
thud(st('vig0')+2.0,.4); crack(st('vig0')+2.45)
crack(st('fun1')+.4,.4); thud(st('fun1')+.9,.6); splash(st('fun1')+.95,.5)
crack(st('dil1')+.5,.6)
for k in (0,1): thud(wt('dil4','tuc',k),.7)
rain(st('dre0')-.4, en('dre3')+.6)
thud(st('gab0')+2.1,.7); pop(st('gab0')+2.1,300,.2)
splash(st('bar0')+.965*2.6,.45)
thud(st('bar2')-.2+2.9*.47,.45)
for k in range(3): rise(st('pil1')+.4+.35*k,.08)
for f in ['borracha','guarda','postes']: pop(wt('fin0',f),900,.22)
tada(st('fin2')); pop(st('fin3')+.1,800,.3)
for x in [st('vig1')+1.0, st('dre1')+1.0, st('gab1')+1.0, st('bar1')+.9]: rise(x,.07)
# ---------- mix ----------
w=wave.open('narr.wav'); v=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; vsr=w.getframerate()
v=np.interp(np.arange(0,len(v),vsr/SR),np.arange(len(v)),v); voice=np.zeros(N); voice[:min(N,len(v))]=v[:N]
voice*=1.6
# duck music under voice
envv=np.convolve(np.abs(voice),np.ones(4410)/4410,'same'); duck=1-.45*np.clip(envv/.05,0,1)
mix=voice+1.25*mus*duck+fx
mix=mix/np.max(np.abs(mix))*.92
st2=np.stack([mix,mix],1)
o=wave.open('mix.wav','wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((st2*32767).astype(np.int16).tobytes())
print('ok',dur)
