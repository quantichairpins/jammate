"""Render individual General MIDI instrument notes from the bundled TimGM6mb soundfont.
Requires Python, numpy, ffmpeg and libfluidsynth, on Linux.
Generated audio banks are distributed separately from the JamMate application.
"""
import ctypes as C, numpy as np, wave, subprocess, pathlib, json, tempfile
root=pathlib.Path(__file__).resolve().parent
out=root.parent
lib=C.CDLL('libfluidsynth.so.3')
def bind(name,ret,args):
    f=getattr(lib,name);f.restype=ret;f.argtypes=args;return f
P=C.c_void_p; I=C.c_int; S=C.c_char_p
new=bind('new_fluid_settings',P,[])
num=bind('fluid_settings_setnum',I,[P,S,C.c_double])
integer=bind('fluid_settings_setint',I,[P,S,I])
new_synth=bind('new_fluid_synth',P,[P])
load=bind('fluid_synth_sfload',I,[P,S,I])
program=bind('fluid_synth_program_select',I,[P,I,I,I,I])
on=bind('fluid_synth_noteon',I,[P,I,I,I])
off=bind('fluid_synth_all_sounds_off',I,[P,I])
write=bind('fluid_synth_write_s16',I,[P,I,P,I,I,P,I,I])
sr=24000
settings=new();num(settings,b'synth.sample-rate',sr);num(settings,b'synth.gain',.7)
integer(settings,b'synth.reverb.active',0);integer(settings,b'synth.chorus.active',0)
synth=new_synth(settings);sf=load(synth,str(root/'TimGM6mb.sf2').encode(),1)
assert sf>=0
banks={
 'piano':(0,0,list(range(36,88,4)),3.3,84),
 'acoustic':(0,25,list(range(40,85,4)),2.,87),
 'nylon':(0,24,list(range(40,85,4)),2.,87),
 'electric':(0,27,list(range(40,85,4)),2.,87),
 'bass':(0,33,list(range(24,61,4)),2.,90),
 'drums':(128,0,[36,38,42,46],.85,92)
}
manifest={}
for name,(bank,preset,notes,duration,vel) in banks.items():
    ch=9 if bank==128 else 0
    assert program(synth,ch,sf,bank,preset)==0
    n=int(duration*sr); pre=int(.04*sr); gap=int(.10*sr)
    slot=(pre+n+gap)/sr
    parts=[]
    for note in notes:
        off(synth,ch)
        # Discard any residual from the previous voice.
        tmp=np.zeros(1024*2,np.int16);write(synth,1024,tmp.ctypes.data,0,2,tmp.ctypes.data,1,2)
        assert on(synth,ch,note,vel)==0
        audio=np.zeros(n*2,np.int16);assert write(synth,n,audio.ctypes.data,0,2,audio.ctypes.data,1,2)==0
        mono=audio.reshape(-1,2).astype(np.float32).mean(axis=1)
        mx=max(np.max(np.abs(mono)),1)
        assert mx>20,(name,note,mx)
        # Normalize peaks consistently, not the musical envelope.
        mono*=.83*32767/mx
        fade=int(.055*sr);mono[-fade:]*=np.linspace(1,0,fade)
        parts.append(np.concatenate([np.zeros(pre,np.int16),np.round(mono).astype(np.int16),np.zeros(gap,np.int16)]))
    data=np.concatenate(parts)
    with tempfile.TemporaryDirectory() as tmp:
        path=pathlib.Path(tmp)/'bank.wav'
        with wave.open(str(path),'wb') as f:
            f.setparams((1,2,sr,0,'NONE','not compressed'));f.writeframes(data.tobytes())
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(path),'-codec:a','libmp3lame','-b:a','96k',str(out/(name+'.mp3'))],check=True)
    manifest[name]={'notes':notes,'slot':slot,'duration':duration,'offset':.028,'file':f'samples/{name}.mp3'}
    print(name, len(notes),len(data)/sr,round((out/(name+'.mp3')).stat().st_size/1024),'KiB',flush=True)
(out/'banks.js').write_text('const SAMPLE_BANKS = '+json.dumps(manifest,separators=(',',':'))+';\n')
