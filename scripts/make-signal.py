"""Generates the radio's tuning and station-switch sounds.

Run with Python and NumPy from any directory: python3 scripts/make-signal.py
"""
from pathlib import Path
import wave

import numpy as np

out=Path(__file__).resolve().parent.parent/'public'/'audio'
rate=32000
for name,length in [('tuning',1.85),('switch',.19)]:
 t=np.arange(int(rate*length))/rate
 rng=np.random.default_rng(268)
 noise=rng.normal(0,1,t.size)
 def smooth(x,window):
  return np.convolve(x,np.ones(window)/window,mode='same')
 n=smooth(noise,4)-smooth(noise,45)
 u=t/length
 f=np.interp(u,[0,.12,.38,.55,.69,.86,1],[1410,1270,355,320,1110,530,390])
 whine=np.sin(2*np.pi*np.cumsum(f)/rate)
 env=np.interp(u,[0,.025,.21,.33,.38,.5,.67,.77,.80,.89,.97,1],[0,.78,.7,.24,.08,.9,.45,.68,.45,.1,0,0])
 sound=env*(.36*n+.034*whine)
 if name=='tuning':
  for tm,hz in [(1.46,660),(1.59,990)]:
   a=np.maximum(0,t-tm)
   sound+=.105*np.sin(2*np.pi*hz*a)*np.exp(-16*a)*np.minimum(1,240*a)
 sound*=np.clip((length-t)*80,0,1)
 print(name, 'rms', np.mean(sound**2)**.5, 'peak',max(abs(sound)))
 with wave.open(str(out/(name+'.wav')),'wb') as w:
  w.setparams((1,2,rate,0,'NONE','NONE'))
  w.writeframes((np.clip(sound,-.95,.95)*32767).astype('<i2').tobytes())
