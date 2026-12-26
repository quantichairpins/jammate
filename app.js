'use strict';
const $=id=>document.getElementById(id);
const notes=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const flats=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const sharps=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const pc=n=>((n%12)+12)%12;
const state={key:0,mode:'major',bpm:100,meter:'4/4',genre:'rock',style:'rock',variant:'classic',preset:'pop',progression:[],playing:false,master:.78,tracks:{piano:{on:true,vol:.60},guitar:{on:true,vol:.48},bass:{on:true,vol:.74},drums:{on:true,vol:.68}}};
const quality={ '':[0,4,7],m:[0,3,7],7:[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10],dim:[0,3,6],dim7:[0,3,6,9],m7b5:[0,3,6,10],sus2:[0,2,7],sus4:[0,5,7],aug:[0,4,8],6:[0,4,7,9],m6:[0,3,7,9],9:[0,4,7,10,14],m9:[0,3,7,10,14],add9:[0,4,7,14],maj9:[0,4,7,11,14],'7b9':[0,4,7,10,13],'7#9':[0,4,7,10,15],'7b5':[0,4,6,10],'7#5':[0,4,8,10],5:[0,7]};
const qualityNames={'':'major',m:'minor',7:'dominant 7',maj7:'major 7',m7:'minor 7',dim:'diminished',dim7:'diminished 7',m7b5:'half diminished',sus2:'sus2',sus4:'sus4',aug:'augmented',6:'major 6',m6:'minor 6',9:'dominant 9',m9:'minor 9',add9:'add9',maj9:'major 9','7b9':'dominant flat 9','7#9':'dominant sharp 9','7b5':'dominant flat 5','7#5':'dominant sharp 5',5:'power chord'};
const P=(...pairs)=>pairs.map(([offset,q])=>({offset,q}));
const presets={
major:{pop:['Pop · I–V–vi–IV',P([0,''],[7,''],[9,'m'],[5,''])],classic:['Classic · I–vi–IV–V',P([0,''],[9,'m'],[5,''],[7,''])],jazz:['Jazz · ii–V–I',P([2,'m7'],[7,'7'],[0,'maj7'],[0,'maj7'])],blues:['12-bar blues',P([0,'7'],[0,'7'],[0,'7'],[0,'7'],[5,'7'],[5,'7'],[0,'7'],[0,'7'],[7,'7'],[5,'7'],[0,'7'],[7,'7'])],funk:['Funk vamp · I7–IV7',P([0,'7'],[0,'7'],[5,'7'],[5,'7'])],folk:['Folk · I–IV–I–V',P([0,''],[5,''],[0,''],[7,''])]},
minor:{pop:['Minor pop · i–VI–III–VII',P([0,'m'],[8,''],[3,''],[10,''])],classic:['Minor · i–iv–VII–i',P([0,'m'],[5,'m'],[10,''],[0,'m'])],jazz:['Minor jazz · iiø–V–i',P([2,'m7b5'],[7,'7'],[0,'m7'],[0,'m7'])],blues:['12-bar minor blues',P([0,'m7'],[0,'m7'],[0,'m7'],[0,'m7'],[5,'m7'],[5,'m7'],[0,'m7'],[0,'m7'],[7,'7'],[5,'m7'],[0,'m7'],[7,'7'])],funk:['Minor funk · i7–iv7',P([0,'m7'],[0,'m7'],[5,'m7'],[5,'m7'])],folk:['Minor folk · i–VII–VI–VII',P([0,'m'],[10,''],[8,''],[10,''])]}
};
// Genre recommendations share stable preset IDs across tonalities.
// Ordinary harmonic exercises, not song-specific arrangements. Each array entry is one bar.
const extraPresets={
 rockAnthem:[['Anthem · I–IV–vi–V',P([0,''],[5,''],[9,'m'],[7,''])],['Minor anthem · i–VI–iv–V',P([0,'m'],[8,''],[5,'m'],[7,''])]],
 rockModal:[['Modal rock · I–♭VII–IV–I',P([0,''],[10,''],[5,''],[0,''])],['Minor modal · i–♭VII–iv–i',P([0,'m'],[10,''],[5,'m'],[0,'m'])]],
 rockPower:[['Power chords · I5–♭III5–IV5–♭VII5',P([0,'5'],[3,'5'],[5,'5'],[10,'5'])],['Minor power chords · i5–♭VI5–♭VII5–iv5',P([0,'5'],[8,'5'],[10,'5'],[5,'5'])]],
 rockDark:[['Borrowed minor · I–IV–iv–I',P([0,''],[5,''],[5,'m'],[0,''])],['Dark descent · i–♭VII–♭VI–V',P([0,'m'],[10,''],[8,''],[7,''])]],
 bluesQuick:[['Quick-change 12-bar blues',P([0,'7'],[5,'7'],[0,'7'],[0,'7'],[5,'7'],[5,'7'],[0,'7'],[0,'7'],[7,'7'],[5,'7'],[0,'7'],[7,'7'])],['Quick-change minor blues',P([0,'m7'],[5,'m7'],[0,'m7'],[0,'m7'],[5,'m7'],[5,'m7'],[0,'m7'],[0,'m7'],[7,'7'],[5,'m7'],[0,'m7'],[7,'7'])]],
 bluesEight:[['8-bar blues',P([0,'7'],[7,'7'],[5,'7'],[5,'7'],[0,'7'],[7,'7'],[0,'7'],[7,'7'])],['8-bar minor blues',P([0,'m7'],[7,'7'],[5,'m7'],[5,'m7'],[0,'m7'],[7,'7'],[0,'m7'],[7,'7'])]],
 bluesJazz:[['Jazz-blues · 12 bars',P([0,'7'],[5,'7'],[0,'7'],[0,'7'],[5,'7'],[6,'dim7'],[0,'7'],[9,'7'],[2,'m7'],[7,'7'],[0,'7'],[7,'7'])],['Minor jazz-blues · 12 bars',P([0,'m7'],[5,'m7'],[0,'m7'],[0,'m7'],[5,'m7'],[6,'dim7'],[0,'m7'],[8,'7'],[2,'m7b5'],[7,'7b9'],[0,'m7'],[7,'7'])]],
 jazzTurn:[['Turnaround · Imaj7–vi7–ii7–V7',P([0,'maj7'],[9,'m7'],[2,'m7'],[7,'7'])],['Minor turnaround · im7–♭VImaj7–iiø7–V7',P([0,'m7'],[8,'maj7'],[2,'m7b5'],[7,'7'])]],
 jazzCircle:[['Circle of fifths · 8 bars',P([4,'m7'],[9,'7'],[2,'m7'],[7,'7'],[0,'maj7'],[5,'maj7'],[2,'m7'],[7,'7'])],['Minor circle · 8 bars',P([3,'maj7'],[8,'maj7'],[2,'m7b5'],[7,'7'],[0,'m7'],[5,'m7'],[2,'m7b5'],[7,'7'])]],
 jazzAltered:[['Altered turnaround · Imaj7–VI7–ii7–V7♭9',P([0,'maj7'],[9,'7'],[2,'m7'],[7,'7b9'])],['Altered minor cadence · im9–ivm7–iiø7–V7♭9',P([0,'m9'],[5,'m7'],[2,'m7b5'],[7,'7b9'])]],
 jazzModal:[['Modal color · Imaj9–IIIm7–IVmaj9–iisus4',P([0,'maj9'],[4,'m7'],[5,'maj9'],[2,'sus4'])],['Dorian color · im7–IV7–im7–♭VIImaj7',P([0,'m7'],[5,'7'],[0,'m7'],[10,'maj7'])]],
 popLift:[['Lift · IV–I–V–vi',P([5,''],[0,''],[7,''],[9,'m'])],['Minor lift · ♭VI–i–♭VII–iv',P([8,''],[0,'m'],[10,''],[5,'m'])]],
 popCycle:[['Open chorus · vi–IV–I–V',P([9,'m'],[5,''],[0,''],[7,''])],['Minor chorus · i–iv–♭VI–♭VII',P([0,'m'],[5,'m'],[8,''],[10,''])]],
 popBallad:[['Ballad · I–iii–IV–V',P([0,''],[4,'m'],[5,''],[7,''])],['Minor ballad · i–♭III–iv–V',P([0,'m'],[3,''],[5,'m'],[7,''])]],
 funkOne:[['One-chord pocket · I9',P([0,'9'],[0,'9'],[0,'9'],[0,'9'])],['One-chord pocket · im9',P([0,'m9'],[0,'m9'],[0,'m9'],[0,'m9'])]],
 funkDorian:[['Groove · I7–♭VII7',P([0,'7'],[0,'7'],[10,'7'],[10,'7'])],['Dorian vamp · im7–IV9',P([0,'m7'],[0,'m7'],[5,'9'],[5,'9'])]],
 funkSync:[['Dominant groove · I9–IV9–I9–V9',P([0,'9'],[5,'9'],[0,'9'],[7,'9'])],['Minor groove · im7–♭VII7–ivm7–V7',P([0,'m7'],[10,'7'],[5,'m7'],[7,'7'])]],
 soulWarm:[['Warm sevenths · Imaj7–iii7–vi7–IVmaj7',P([0,'maj7'],[4,'m7'],[9,'m7'],[5,'maj7'])],['Warm minor · im7–♭IIImaj7–♭VImaj7–ivm7',P([0,'m7'],[3,'maj7'],[8,'maj7'],[5,'m7'])]],
 soulGospel:[['Gospel color · I–IV–iv–Imaj7',P([0,''],[5,''],[5,'m'],[0,'maj7'])],['Minor soul cadence · im7–ivm7–♭VImaj7–V7',P([0,'m7'],[5,'m7'],[8,'maj7'],[7,'7'])]],
 soulNeo:[['Neo-soul · Imaj9–vi9–ii9–V9',P([0,'maj9'],[9,'m9'],[2,'m9'],[7,'9'])],['Minor neo-soul · im9–♭VImaj9–ivm9–V7♯9',P([0,'m9'],[8,'maj9'],[5,'m9'],[7,'7#9'])]],
 reggaeTwo:[['Two-chord skank · I–IV',P([0,''],[0,''],[5,''],[5,''])],['Minor skank · i–♭VII',P([0,'m'],[0,'m'],[10,''],[10,''])]],
 reggaeRoots:[['Roots · I–♭VII–IV–I',P([0,''],[10,''],[5,''],[0,''])],['Minor roots · i–iv–♭VII–i',P([0,'m'],[5,'m'],[10,''],[0,'m'])]],
 reggaeDub:[['Dub · I–vi–IV–V',P([0,''],[9,'m'],[5,''],[7,''])],['Minor dub · i–♭VI–♭VII–i',P([0,'m'],[8,''],[10,''],[0,'m'])]],
 latinBossa:[['Bossa · Imaj7–VI7–ii7–V7',P([0,'maj7'],[9,'7'],[2,'m7'],[7,'7'])],['Bossa minor · im6–♭VImaj7–iiø7–V7',P([0,'m6'],[8,'maj7'],[2,'m7b5'],[7,'7'])]],
 latinMontuno:[['Montuno · I–IV–V–IV',P([0,''],[5,''],[7,''],[5,''])],['Minor montuno · i–iv–V–iv',P([0,'m'],[5,'m'],[7,''],[5,'m'])]],
 latinBolero:[['Bolero · Imaj7–iii7–ii7–V7',P([0,'maj7'],[4,'m7'],[2,'m7'],[7,'7'])],['Minor bolero · im–♭VI–iiø7–V7',P([0,'m'],[8,''],[2,'m7b5'],[7,'7'])]],
 folkWaltz:[['Waltz harmony · I–I–IV–V',P([0,''],[0,''],[5,''],[7,''])],['Minor waltz harmony · i–i–iv–V',P([0,'m'],[0,'m'],[5,'m'],[7,''])]],
 folkModal:[['Modal folk · I–♭VII–IV–I',P([0,''],[10,''],[5,''],[0,''])],['Modal minor · i–♭III–♭VII–i',P([0,'m'],[3,''],[10,''],[0,'m'])]],
 folkLong:[['Storyteller · 8 bars',P([0,''],[5,''],[0,''],[7,''],[9,'m'],[5,''],[7,''],[0,''])],['Minor storyteller · 8 bars',P([0,'m'],[3,''],[5,'m'],[7,''],[8,''],[5,'m'],[7,''],[0,'m'])]],
 ambientFloat:[['Floating · Iadd9–IVmaj7–vi7–Vsus4',P([0,'add9'],[5,'maj7'],[9,'m7'],[7,'sus4'])],['Minor floating · im9–♭VImaj7–ivm7–♭VIIsus4',P([0,'m9'],[8,'maj7'],[5,'m7'],[10,'sus4'])]],
 ambientDrone:[['Drone · Isus2–Iadd9–IVsus2–I',P([0,'sus2'],[0,'add9'],[5,'sus2'],[0,''])],['Minor drone · isus2–im9–♭VIsus2–im',P([0,'sus2'],[0,'m9'],[8,'sus2'],[0,'m'])]],
 ambientSlow:[['Slow drift · 8 bars',P([0,'maj9'],[0,'maj9'],[5,'maj7'],[5,'maj7'],[9,'m9'],[9,'m9'],[2,'m7'],[2,'m7'])],['Minor drift · 8 bars',P([0,'m9'],[0,'m9'],[8,'maj9'],[8,'maj9'],[3,'maj7'],[3,'maj7'],[5,'m7'],[5,'m7'])]]
};
for(const [id,[major,minor]] of Object.entries(extraPresets)){presets.major[id]=major;presets.minor[id]=minor}
const genrePresets={
 rock:['rockAnthem','rockModal','rockPower','rockDark','pop','classic'],
 blues:['blues','bluesQuick','bluesEight','bluesJazz','funk'],
 jazz:['jazz','jazzTurn','jazzCircle','jazzAltered','jazzModal','bluesJazz'],
 pop:['pop','classic','popLift','popCycle','popBallad','rockAnthem'],
 funk:['funk','funkOne','funkDorian','funkSync','jazzModal'],
 soul:['soulWarm','soulGospel','soulNeo','jazzTurn','classic'],
 reggae:['reggaeTwo','reggaeRoots','reggaeDub','folk','popLift'],
 bossa:['latinBossa','latinMontuno','latinBolero','jazz','jazzTurn'],
 folk:['folk','folkWaltz','folkModal','folkLong','classic'],
 ambient:['ambientFloat','ambientDrone','ambientSlow','jazzModal','popBallad']
};
// patterns in sixteenth notes; swing delays odd eighth subdivisions
const styles={
rock:{name:'Rock',kick:[0,6,8,10],snare:[4,12],hat:[0,2,4,6,8,10,12,14],bass:[0,2,4,6,8,10,12,14],piano:[0,8],guitar:[0,2,4,6,8,10,12,14],swing:0,bassType:'root',guitarType:'strum'},
pop:{name:'Pop',kick:[0,6,8,11],snare:[4,12],hat:[0,2,4,6,8,10,12,14],bass:[0,6,8,12,14],piano:[0,4,8,12],guitar:[0,3,6,8,11,14],swing:0,bassType:'root',guitarType:'strum'},
jazz:{name:'Jazz swing',kick:[0,8],snare:[4,12,15],hat:[0,4,6,8,12,14],bass:[0,4,8,12],piano:[2,6,11,14],guitar:[0,4,8,12],swing:.33,bassType:'walk',guitarType:'soft'},
blues:{name:'Blues shuffle',kick:[0,8,10],snare:[4,12],hat:[0,2,4,6,8,10,12,14],bass:[0,2,4,6,8,10,12,14],piano:[0,4,8,12],guitar:[0,2,4,6,8,10,12,14],swing:.33,bassType:'blues',guitarType:'shuffle'},
funk:{name:'Funk',kick:[0,3,6,8,10,15],snare:[4,12],hat:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],bass:[0,3,6,8,10,14,15],piano:[2,7,10,15],guitar:[1,3,5,7,9,11,13,15],swing:.04,bassType:'funk',guitarType:'chop'},
soul:{name:'Soul / R&B',kick:[0,5,8,11],snare:[4,12],hat:[0,2,4,6,8,10,12,14,15],bass:[0,3,6,8,11,14],piano:[0,6,10,14],guitar:[2,6,10,14],swing:.10,bassType:'funk',guitarType:'soft'},
reggae:{name:'Reggae',kick:[8],snare:[8],hat:[0,2,4,6,8,10,12,14],bass:[0,3,6,9,12,14],piano:[2,6,10,14],guitar:[2,6,10,14],swing:0,bassType:'funk',guitarType:'chop'},
bossa:{name:'Bossa nova',kick:[0,6,8,14],snare:[0,5,8,12],hat:[0,2,4,6,8,10,12,14],bass:[0,6,8,14],piano:[0,3,6,10,13],guitar:[0,3,6,10,13],swing:0,bassType:'bossa',guitarType:'soft'},
folk:{name:'Acoustic folk',kick:[0,8],snare:[4,12],hat:[0,4,8,12],bass:[0,8],piano:[0,8],guitar:[0,2,4,6,8,10,12,14],swing:0,bassType:'bossa',guitarType:'arp'},
ambient:{name:'Ambient ballad',kick:[0,8],snare:[12],hat:[4,12],bass:[0,8],piano:[0,4,8,12],guitar:[0,4,8,12],swing:0,bassType:'root',guitarType:'arp'}
};
// Session style presets reuse the existing arrangements and instrument play modes.
 // A manual mixer choice always overrides the session's Auto setting.
const genres={
 rock:{name:'Rock',styles:{classic:{name:'Classic rock'},riff:{name:'Riff rock',auto:{guitar:'Riff',bass:'Octaves',drums:'Fills'}},half:{name:'Half-time rock',auto:{drums:'Half',bass:'Roots'}}}},
 blues:{name:'Blues',styles:{shuffle:{name:'Shuffle'},piano:{name:'Piano blues',auto:{piano:'Comp',bass:'Walk'}},laidback:{name:'Laid-back blues',auto:{piano:'Ballad',drums:'Sparse'}}}},
 jazz:{name:'Jazz',styles:{swing:{name:'Swing'},combo:{name:'Jazz combo',auto:{piano:'Comp',guitar:'Chops'}},ballad:{name:'Jazz ballad',auto:{piano:'Ballad',guitar:'Picking',drums:'Sparse'}}}},
 pop:{name:'Pop',styles:{radio:{name:'Radio pop'},acoustic:{name:'Acoustic pop',auto:{guitar:'Picking',piano:'Arp',drums:'Sparse'}},groove:{name:'Pop groove',auto:{bass:'Groove',drums:'Busy'}}}},
 funk:{name:'Funk',styles:{classic:{name:'Classic funk'},tight:{name:'Tight funk',auto:{guitar:'Chops',piano:'Comp',bass:'Groove'}},pocket:{name:'Pocket funk',auto:{drums:'Basic',bass:'Octaves'}}}},
 soul:{name:'Soul / R&B',styles:{classic:{name:'Classic soul'},slow:{name:'Soul ballad',auto:{piano:'Ballad',drums:'Sparse'}},neo:{name:'Neo-soul feel',auto:{piano:'Comp',guitar:'Picking',bass:'Melodic'}}}},
 reggae:{name:'Reggae',styles:{roots:{name:'Roots reggae'},sparse:{name:'Sparse reggae',auto:{bass:'Roots',drums:'Sparse'}},chops:{name:'Offbeat chops',auto:{guitar:'Chops',piano:'Comp'}}}},
 bossa:{name:'Latin',styles:{bossa:{name:'Bossa nova'},acoustic:{name:'Acoustic bossa',auto:{guitar:'Picking',piano:'Arp'}},lounge:{name:'Bossa lounge',auto:{piano:'Ballad',drums:'Sparse'}}}},
 folk:{name:'Folk',styles:{acoustic:{name:'Acoustic folk'},finger:{name:'Fingerstyle',auto:{guitar:'Picking',piano:'Arp'}},strum:{name:'Folk strum',auto:{guitar:'Strum',bass:'Roots'}}}},
 ambient:{name:'Ambient',styles:{ballad:{name:'Ambient ballad'},piano:{name:'Piano-led',auto:{piano:'Ballad',guitar:'Picking'}},minimal:{name:'Minimal',auto:{piano:'Arp',bass:'Roots',drums:'Sparse'}}}}
};
const rememberedStyles={};
function currentVariant(){return genres[state.genre].styles[state.variant]}
function autoMode(k){const name=currentVariant().auto?.[k];return Math.max(0,playModes[k].findIndex(([short])=>short===name))}
function effectiveMode(k){return state.tracks[k].playingStyle||autoMode(k)}
function refreshAutoLabels(){
 for(const k of Object.keys(state.tracks)){
  const picker=$('playstyle-select-'+k),knob=$('playstyle-'+k);
  if(!picker||!knob)continue;
  const auto=autoMode(k),desc=auto?'Auto: '+playModes[k][auto][1]:'Auto: Follow session arrangement';
  picker.options[0].title=desc;
  if(!state.tracks[k].playingStyle){picker.title=desc;knob.setAttribute('aria-valuetext',desc)}
 }
}
function selectVariant(id){
 if(!Object.hasOwn(genres[state.genre].styles,id))return;
 state.variant=id;rememberedStyles[state.genre]=id;state.style=state.genre;
 $('style').value=id;refreshAutoLabels();
}
function displayGenre(id){
 if(!Object.hasOwn(genres,id))return;
 state.genre=id;$('genre').value=id;
 const choices=genres[id].styles;
 $('style').innerHTML=Object.entries(choices).map(([key,v])=>'<option value="'+key+'">'+v.name+'</option>').join('');
 selectVariant(rememberedStyles[id]||Object.keys(choices)[0]);
 displayPresets();
}
function initGenreControls(){
 $('genre').innerHTML=Object.entries(genres).map(([key,g])=>'<option value="'+key+'">'+g.name+'</option>').join('');
 $('genre').onchange=e=>displayGenre(e.target.value);$('style').onchange=e=>selectVariant(e.target.value);
 displayGenre(state.genre);
}
function noteName(n){let names=[1,3,5,8,10].includes(state.key)?flats:sharps;return names[pc(n)]}
function chordName(c){
 if(Number.isInteger(c.degree)){
  const letters=['C','D','E','F','G','A','B'],natural=[0,2,4,5,7,9,11],tonic=letters.indexOf(notes[state.key][0]);
  const i=(tonic+c.degree)%7,diff=pc(state.key+c.offset-natural[i]);
  const accidental=diff<=2?'♯'.repeat(diff):diff>=10?'♭'.repeat(12-diff):null;
  if(accidental!==null)return letters[i]+accidental+c.q;
 }
 return noteName(state.key+c.offset)+c.q
}
function roman(c){if(c.functionLabel)return c.functionLabel;let name=['I','♭II','II','♭III','III','IV','♯IV','V','♭VI','VI','♭VII','VII'][pc(c.offset)];return c.q.startsWith('m')&&!c.q.startsWith('maj')||c.q.startsWith('dim')?name.toLowerCase()+(c.q.startsWith('dim')?'°':''):name}
function displayPresets(){
 const library=presets[state.mode],ids=genrePresets[state.genre],option=id=>'<option value="'+id+'">'+library[id][0]+'</option>';
 // Keep an already loaded cross-genre preset visible, without recommending it.
 const current=state.preset!=='custom'&&Object.hasOwn(library,state.preset)&&!ids.includes(state.preset)
  ?'<optgroup label="Current progression (other genre)">'+option(state.preset)+'</optgroup>':'';
 $('preset').innerHTML=current+'<optgroup label="'+genres[state.genre].name+' progressions">'+ids.map(option).join('')+'</optgroup><option value="custom">Custom progression</option>';
 $('preset').value=state.preset;
}
function loadPreset(){if(state.preset!=='custom')state.progression=presets[state.mode][state.preset][1].map(x=>({...x}));renderProgression();}
function renderProgression(){ $('loopInfo').textContent=state.progression.length+' bars · '+state.meter+' · loop'; $('chords').innerHTML=state.progression.map((c,i)=>'<div class="chord" data-index="'+i+'"><div class="bar">Bar '+(i+1)+'</div><strong>'+chordName(c)+'</strong><div class="roman">'+roman(c)+'</div></div>').join('');$('custom').value=state.progression.map(chordName).join(' ');renderGuide(state.playing?currentBar%state.progression.length:0);}
function renderGuide(i){const c=state.progression[i]||state.progression[0];if(!c)return;let scale=state.mode==='major'?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10];$('scaleName').textContent=noteName(state.key)+' '+(state.mode==='minor'?'natural minor':'major');$('scaleNotes').innerHTML=scale.map((n,i)=>'<span class="note '+(!i?'root':'')+'">'+noteName(state.key+n)+'</span>').join('');$('chordName').textContent=chordName(c)+' · '+qualityNames[c.q];$('tones').innerHTML=quality[c.q].map((n,i)=>'<span class="note '+(!i?'root':'')+'">'+noteName(state.key+c.offset+n)+'</span>').join('');$('now').textContent=chordName(c);updateChordPopup(i);}
function parseProgression(s){let tokens=s.trim().split(/[\s,|–]+/).filter(Boolean);if(!tokens.length||tokens.length>32)throw Error('Enter 1–32 chord symbols.');return tokens.map(t=>{let m=t.match(/^([A-Ga-g])([#♯b♭]{0,2})(.*)$/);if(!m)throw Error('Unrecognized chord: '+t);let base={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1].toUpperCase()]+Array.from(m[2]).reduce((n,a)=>n+(['#','♯'].includes(a)?1:-1),0);let q=m[3];q=({min:'m',minor:'m',M:'',maj:'',M7:'maj7','Δ7':'maj7',min7:'m7','-7':'m7','ø':'m7b5','°':'dim'})[q]??q;if(!Object.hasOwn(quality,q))throw Error('Unsupported chord: '+t);return {offset:pc(base-state.key),q};});}
$('key').innerHTML=notes.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('');
$('key').onchange=e=>{state.key=+e.target.value;renderProgression()};$('mode').onchange=e=>{state.mode=e.target.value;displayPresets();loadPreset()};$('preset').onchange=e=>{state.preset=e.target.value;displayPresets();loadPreset()};$('chordForm').onsubmit=e=>{e.preventDefault();try{state.progression=parseProgression($('custom').value);state.preset='custom';displayPresets();renderProgression();$('error').textContent='';}catch(e){$('error').textContent=e.message}};
function tempo(n){state.bpm=Math.min(220,Math.max(40,Math.round(n)));$('bpm').value=state.bpm;$('bpmSelect').value=state.bpm;paintKnob($('bpm'))}
$('bpmSelect').innerHTML=Array.from({length:181},(_,i)=>'<option value="'+(i+40)+'">'+(i+40)+' BPM</option>').join('');$('bpmSelect').onchange=e=>tempo(+e.target.value);$('bpm').oninput=e=>tempo(+e.target.value);tempo(state.bpm);
let taps=[];$('tap').onclick=()=>{let t=performance.now();if(t-(taps.at(-1)||0)>2000)taps=[];taps.push(t);taps=taps.slice(-5);if(taps.length>1)tempo(60000*(taps.length-1)/(t-taps[0]));};
const playModes={
 piano:[['Auto','Follow session style'],['Chords','Block chords'],['Arp','Arpeggiated chords'],['Melody','Chord-aware improvised melody'],['Comp','Syncopated chord comping'],['Ballad','Left-hand bass and gentle broken chords']],
 guitar:[['Auto','Follow session style'],['Strum','Rhythmic strumming'],['Picking','Fingerpicked chord tones'],['Chops','Short offbeat chord chops'],['Riff','Low chord-tone riffs'],['Lead','Chord-aware lead melody']],
 bass:[['Auto','Follow session style'],['Roots','Root notes'],['Walk','Walking bass with approach notes'],['Groove','Syncopated groove'],['Octaves','Root and octave pattern'],['Melodic','Melodic chord-tone bass']],
 drums:[['Auto','Follow session style'],['Basic','Straight backbeat'],['Busy','Sixteenth-note groove'],['Half','Half-time groove'],['Sparse','Sparse mellow beat'],['Fills','Genre rhythm with turnaround fills']]
};
const trackMeta={piano:['♫','Piano','Keys'],guitar:['♬','Guitar','Rhythm'],bass:['♩','Bass','Low end'],drums:['◉','Drums','Beat']};
function paintKnob(input){const k=input.closest('.knob'); if(!k)return; const v=(Number(input.value)-Number(input.min))/(Number(input.max)-Number(input.min));k.style.setProperty('--angle',(v*270-135)+'deg');k.style.setProperty('--sweep',(v*270)+'deg')}
function wireKnob(knob){const input=knob.querySelector('input');paintKnob(input);let drag=null;const change=value=>{input.value=Math.round(Math.min(+input.max,Math.max(+input.min,value)));input.dispatchEvent(new Event('input',{bubbles:true}));paintKnob(input)};knob.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();input.focus({preventScroll:true});knob.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,value:+input.value}});knob.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;change(drag.value+((drag.y-e.clientY)+(e.clientX-drag.x)*.55)*(+input.max-+input.min)/150)});const end=()=>{drag=null};knob.addEventListener('pointerup',end);knob.addEventListener('pointercancel',end);knob.addEventListener('lostpointercapture',end);knob.addEventListener('dblclick',()=>change(input.id==='bpm'?100:input.id==='master'?78:0));input.addEventListener('input',()=>paintKnob(input))}
function panText(v){return v===0?'C':v<0?'L '+Math.abs(v):'R '+v}
function tracks(){
 $('tracks').innerHTML=Object.entries(trackMeta).map(([k,[icon,name]])=>'<div class="track" id="track-'+k+'" data-kind="'+k+'"><div class="track-name"><strong>'+name+'</strong></div><div class="play-area"><label for="playstyle-'+k+'">Play style</label><div class="knob style-knob" data-knob><div class="knob-dial"><span></span></div><input type="range" min="0" max="'+(playModes[k].length-1)+'" value="0" id="playstyle-'+k+'" aria-label="'+name+' playing style dial" aria-valuetext="'+playModes[k][0][1]+'" data-playing-style="'+k+'"></div><select class="style-select" id="playstyle-select-'+k+'" aria-label="'+name+' playing style" data-style-select="'+k+'">'+playModes[k].map(([short,desc],i)=>'<option value="'+i+'" title="'+desc+'">'+short+'</option>').join('')+'</select></div><div class="pan-area"><label for="pan-'+k+'">Pan</label><div class="knob" data-knob><div class="knob-dial"><span></span></div><input type="range" min="-100" max="100" value="0" id="pan-'+k+'" aria-label="'+name+' stereo pan" data-pan="'+k+'"></div><output id="panValue-'+k+'">C</output></div><div class="fader-area"><div class="scale" aria-hidden="true"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div><div class="fader"><input aria-label="'+name+' volume" type="range" min="0" max="100" value="'+Math.round(state.tracks[k].vol*100)+'" data-vol="'+k+'"></div><div class="meter" data-meter="'+k+'" aria-hidden="true"><i></i></div></div><output class="level" id="vol-'+k+'">'+Math.round(state.tracks[k].vol*100)+'%</output><button class="mute" aria-label="Mute '+name+'" aria-pressed="false" data-mute="'+k+'">MUTE</button></div>').join('');
 function changeStyle(k,i){
  i=Math.max(0,Math.min(playModes[k].length-1,Math.round(i)));
  state.tracks[k].playingStyle=i;
  const knob=$('playstyle-'+k),picker=$('playstyle-select-'+k);
  knob.value=i;knob.setAttribute('aria-valuetext',playModes[k][i][1]);picker.value=i;picker.title=playModes[k][i][1];paintKnob(knob);refreshAutoLabels()
 }
 document.querySelectorAll('[data-playing-style]').forEach(el=>el.oninput=()=>changeStyle(el.dataset.playingStyle,+el.value));
 document.querySelectorAll('[data-style-select]').forEach(el=>el.onchange=()=>changeStyle(el.dataset.styleSelect,+el.value));
 document.querySelectorAll('[data-vol]').forEach(el=>el.oninput=()=>{let k=el.dataset.vol;state.tracks[k].vol=+el.value/100;$('vol-'+k).textContent=el.value+'%';mix()});
 document.querySelectorAll('[data-pan]').forEach(el=>el.oninput=()=>{let k=el.dataset.pan;state.tracks[k].pan=+el.value/100;$('panValue-'+k).textContent=panText(+el.value);el.setAttribute('aria-valuetext',+el.value===0?'Center':(+el.value<0?'Left ':'Right ')+Math.abs(+el.value));mix()});
 document.querySelectorAll('[data-mute]').forEach(el=>el.onclick=()=>{let k=el.dataset.mute;state.tracks[k].on=!state.tracks[k].on;$('track-'+k).classList.toggle('off',!state.tracks[k].on);el.setAttribute('aria-pressed',String(!state.tracks[k].on));el.setAttribute('aria-label',(state.tracks[k].on?'Mute ':'Unmute ')+trackMeta[k][1]);mix()});
 document.querySelectorAll('[data-knob]').forEach(wireKnob)
}
$('master').oninput=e=>{state.master=+e.target.value/100;$('masterValue').textContent=e.target.value+'%';mix()};
let pans={},analysers={},meterPeaks={},meterBuffers={};
function makeAnalyser(){const a=ctx.createAnalyser();a.fftSize=256;return a}
function meterLevel(a,k){if(!a)return 0;const d=meterBuffers[k]||(meterBuffers[k]=new Float32Array(a.fftSize));a.getFloatTimeDomainData(d);let rms=Math.sqrt(d.reduce((n,v)=>n+v*v,0)/d.length);let db=20*Math.log10(Math.max(.000001,rms));return Math.max(0,Math.min(1,(db+48)/48))*100}
function drawMeters(){document.querySelectorAll('[data-meter]').forEach(el=>{let k=el.dataset.meter,v=state.playing?Math.max(meterLevel(analysers[k],k),(meterPeaks[k]||0)-1.8):0;meterPeaks[k]=v;el.style.setProperty('--level',v+'%')})}
let ctx,master,buses={},noise,timer,nextTime,step=0,currentBar=0,visuals=[],animation,generation=0,activeNodes=new Set();
function audioInit(){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();let compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-12;compressor.ratio.value=4;master.connect(compressor).connect(ctx.destination);let split=ctx.createChannelSplitter(2);compressor.connect(split);analysers.master=makeAnalyser();analysers['master-right']=makeAnalyser();split.connect(analysers.master,0);split.connect(analysers['master-right'],1);for(let k of Object.keys(state.tracks)){buses[k]=ctx.createGain();analysers[k]=makeAnalyser();buses[k].connect(analysers[k]);if(ctx.createStereoPanner){pans[k]=ctx.createStereoPanner();analysers[k].connect(pans[k]).connect(master)}else analysers[k].connect(master)}noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);let d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;mix();}
function mix(){if(!ctx)return;master.gain.setTargetAtTime(state.master,ctx.currentTime,.025);for(let k in buses){buses[k].gain.setTargetAtTime(state.tracks[k].on?state.tracks[k].vol:0,ctx.currentTime,.015);if(pans[k])pans[k].pan.setTargetAtTime(state.tracks[k].pan||0,ctx.currentTime,.025)}}
const freq=m=>440*Math.pow(2,(m-69)/12);
// Sample banks are prefetched while the user configures the session.
// AudioContext is still created/resumed only after the user taps Play (iOS friendly).
const instrumentDefs=typeof SAMPLE_BANKS!=='undefined'?SAMPLE_BANKS:{};
const sampleBuffers={};
const sampleDownloads=Object.fromEntries(Object.entries(instrumentDefs).map(([name,meta])=>[name,fetch(meta.file).then(r=>{if(!r.ok)throw Error('Sample '+r.status);return r.arrayBuffer()}).catch(e=>{console.warn('Sample download:',name,e);return null})]));
let sampleLoading=null,sampleFallback=false;
function loadSamples(){
 if(sampleLoading)return sampleLoading;
 sampleLoading=Promise.all(Object.entries(instrumentDefs).map(async ([name])=>{
  if(sampleBuffers[name])return true;
  try {
   const raw=await sampleDownloads[name];if(!raw)return false;
   sampleBuffers[name]=await ctx.decodeAudioData(raw.slice(0));return true
  }catch(e){console.warn('Sample decode:',name,e);return false}
 })).then(results=>{sampleFallback=results.some(r=>!r)||!results.length;return results});
 return sampleLoading
}
function chooseBank(k){
 if(k==='guitar'){
  if(state.style==='bossa')return 'nylon';
  if(['folk','ambient','pop'].includes(state.style))return 'acoustic';
  return 'electric'
 }
 return k
}
function sampleVoice(k,bank,m,t,d,vol){
 const buf=sampleBuffers[bank],meta=instrumentDefs[bank];
 if(!buf||!meta)return false;
 let idx=0;for(let i=1;i<meta.notes.length;i++)if(Math.abs(meta.notes[i]-m)<Math.abs(meta.notes[idx]-m))idx=i;
 const pitch=Math.pow(2,(m-meta.notes[idx])/12),offset=idx*meta.slot+meta.offset;
 if(offset>=buf.duration)return false;
 const release=k==='piano'?.15:k==='guitar'?.11:k==='bass'?.08:.09;
 const length=Math.min(d+release,(meta.duration-.03)/pitch,(buf.duration-offset)/pitch);
 if(length<=.012)return false;
 const source=ctx.createBufferSource(),gain=ctx.createGain();
 source.buffer=buf;source.playbackRate.value=pitch;
 const amp=vol*(k==='piano'?1.85:k==='guitar'?1.65:k==='bass'?1.15:1);
 gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(amp,t+.003);
 const fade=Math.min(release,length*.65);
 gain.gain.setValueAtTime(amp,t+Math.max(.004,length-fade));gain.gain.linearRampToValueAtTime(.0001,t+length);
 source.connect(gain).connect(buses[k]);source.start(t,offset);source.stop(t+length);
 activeNodes.add(source);source.onended=()=>{activeNodes.delete(source);source.disconnect();gain.disconnect()};
 return true
}
function voice(k,m,t,d,vol,type='triangle',harmonics=[]){if(k==='drums'&&sampleBuffers.drums)return;if(k!=='drums'&&sampleVoice(k,chooseBank(k),m,t,d,vol))return;let f=freq(m);let g=ctx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.001,vol),t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(buses[k]);let nodes=[];for(let [ratio,amp,wave] of [[1,1,type],...harmonics]){let o=ctx.createOscillator();o.type=wave||type;o.frequency.value=f*ratio;let h=ctx.createGain();h.gain.value=amp;o.connect(h).connect(g);o.start(t);o.stop(t+d+.02);activeNodes.add(o);o.onended=()=>{activeNodes.delete(o);o.disconnect();h.disconnect();if(o===nodes[nodes.length-1])g.disconnect()};nodes.push(o)}}
function noiseHit(t,d,vol,cut,type='highpass'){if(sampleVoice('drums','drums',cut>5000?(d>=.10?46:42):38,t,d,vol))return;let n=ctx.createBufferSource();n.buffer=noise;let f=ctx.createBiquadFilter();f.type=type;f.frequency.value=cut;let g=ctx.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(f).connect(g).connect(buses.drums);n.start(t);n.stop(t+d+.01);activeNodes.add(n);n.onended=()=>{activeNodes.delete(n);n.disconnect();f.disconnect();g.disconnect()}}
function kick(t,v){if(sampleVoice('drums','drums',36,t,.25,v))return;let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(43,t+.11);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.25);o.connect(g).connect(buses.drums);o.start(t);o.stop(t+.26);activeNodes.add(o);o.onended=()=>{activeNodes.delete(o);o.disconnect();g.disconnect()}}
function voicing(root,intervals,base){return intervals.map(i=>base+pc(root)+i).map(n=>n>base+19?n-12:n).sort((a,b)=>a-b)}
// Each manual mode has its own rhythm/voicing; Auto keeps the original genre arrangement.
const patternHas=(pattern,s)=>pattern.includes(s);
function chordPitches(root,ints,lo,hi){const pcs=new Set(ints.map(i=>pc(root+i)));return Array.from({length:hi-lo+1},(_,i)=>i+lo).filter(n=>pcs.has(pc(n)))}
function melodyPitch(root,ints,bar,s,lo,hi,seed=0){
 const notes=chordPitches(root,ints,lo,hi);
 const contours=[[0,1,2,1,3,2,1,0],[1,0,2,3,2,1,3,1],[2,3,1,2,0,1,2,0],[0,2,1,3,2,0,1,2]];
 let index=contours[(bar+seed)%4][Math.floor(s/2)%8]%notes.length;
 const target=notes[index];
 // Use chord tones on accented beats, scale tones between them.
 if(s%4===0||s===14)return target;
 const scale=state.mode==='major'?[0,2,4,5,7,9,11]:[0,2,3,5,7,8,10];
 const passing=[target-2,target-1,target+1,target+2].filter(n=>n>=lo&&n<=hi&&scale.includes(pc(n-state.key)));
 return passing.length?passing[(bar+s+seed)%passing.length]:target
}
function pianoNote(n,t,d,v){voice('piano',n,t,Math.max(.03,d),v,'triangle',[[2,.23,'sine'],[3,.08,'sine']])}
function guitarNote(n,t,d,v){voice('guitar',n,t,Math.max(.03,d),v,'triangle',[[2,.35,'sine'],[3,.13,'triangle'],[4,.08,'sine']])}
function bassNote(n,t,d,v){voice('bass',n,t,Math.max(.03,d),v,'sine',[[2,.43,'triangle'],[3,.10,'sine']])}
function playPiano(mode,s,t,bar,root,ints,b,sub,v,st){
 const vs=voicing(root,ints,48).map(n=>n+12);
 if(mode===1&&patternHas([0,8],s))vs.forEach((n,i)=>pianoNote(n,t+i*.007,b*1.7,.085*v));
 if(mode===2&&s%2===0){const arp=[...vs,vs[0]+12,...vs.slice(1).reverse()];pianoNote(arp[(s/2+bar%2)%arp.length],t,b*.67,.14*v)}
 if(mode===3){const phrases=[[0,2,6,8,11,14],[0,4,6,9,12,14],[0,3,6,8,12,15],[0,2,4,8,10,14]];if(patternHas(phrases[bar%4],s))pianoNote(melodyPitch(root,ints,bar,s,67,84),t,s%4===0?b*.73:sub*1.8,.15*v)}
 if(mode===4&&patternHas([2,5,8,11,14],s)){const upper=vs.slice(1);if(upper.length===1)upper.push(vs[0]+12);upper.forEach((n,i)=>pianoNote(n,t+i*.005,sub*1.35,.09*v))}
 if(mode===5){if(s===0||s===8)pianoNote(36+pc(root)+(s===8?ints[Math.min(2,ints.length-1)]:0),t,b*1.9,.15*v);if(patternHas([2,4,6,10,12,14],s))pianoNote(vs[Math.floor(s/2)%vs.length],t,b*1.1,.12*v)}
}
function playGuitar(mode,s,t,bar,root,ints,b,sub,v,st){
 let vs=voicing(root,ints,48);
 if(mode===1&&s%2===0){let chord=s%4===0?vs:[...vs].reverse();chord.forEach((n,i)=>guitarNote(n,t+i*.012,b*.43,.073*v))}
 if(mode===2&&s%2===0){let pick=[...vs,vs[0]+12,...vs.slice(1).reverse()];guitarNote(pick[(s/2)%pick.length],t,b*.88,.14*v)}
 if(mode===3&&patternHas([2,6,10,14],s))vs.slice(-3).forEach((n,i)=>guitarNote(n,t+i*.009,sub*.75,.075*v));
 if(mode===4&&patternHas([0,2,3,6,8,10,12,14],s)){const tones=[0,ints[ints.length>2?2:1],12,ints[1],0,ints[1],ints[ints.length>2?2:1],12];guitarNote(43+pc(root-7)+tones[[0,2,3,6,8,10,12,14].indexOf(s)],t,sub*1.45,.15*v)}
 if(mode===5&&patternHas(bar%2?[0,3,6,10,12,15]:[0,4,6,8,12,14],s))guitarNote(melodyPitch(root,ints,bar,s,64,79,1),t,b*.62,.15*v);
}
function playBass(mode,s,t,bar,root,ints,b,sub,v,st){
 let r=36+pc(root);if(r>43)r-=12;
 const third=ints[1],fifth=ints[Math.min(2,ints.length-1)];
 if(mode===1&&s%4===0)bassNote(r,t,b*.88,.31*v);
 if(mode===2&&s%4===0){const next=state.key+state.progression[(bar+1)%state.progression.length].offset;const n=[r,r+third,r+fifth,r+pc(next-root-1)][s/4];bassNote(n,t,b*.88,.29*v)}
 if(mode===3&&patternHas([0,3,6,8,11,14],s)){const n=[0,0,fifth,12,third,fifth][[0,3,6,8,11,14].indexOf(s)];bassNote(r+n,t,sub*2.2,.3*v)}
 if(mode===4&&s%2===0)bassNote(r+(s%4===2?12:0),t,sub*1.8,.29*v);
 if(mode===5&&patternHas([0,2,6,8,12,14],s)){const n=[0,third,fifth,12,third,fifth][[0,2,6,8,12,14].indexOf(s)];bassNote(r+n,t,sub*2.5,.28*v)}
}
function playDrums(mode,s,t,bar,b,sub,v,st){
 let ks,ss,hs;
 if(mode===1){ks=[0,8];ss=[4,12];hs=[0,2,4,6,8,10,12,14]}
 if(mode===2){ks=[0,3,6,8,10,15];ss=[4,12];hs=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]}
 if(mode===3){ks=[0,6,12];ss=[8];hs=[0,2,4,6,8,10,12,14]}
 if(mode===4){ks=[0,8];ss=[12];hs=[4,12]}
 if(mode===5){ks=st.kick;ss=st.snare;hs=st.hat;if(bar%4===3||bar%state.progression.length===state.progression.length-1){ss=[...new Set([...ss,11,13,14,15])];ks=[...new Set([...ks,14])]}}
 if(patternHas(ks,s))kick(t,(mode===4?.28:.49)*v);
 if(patternHas(ss,s)){noiseHit(t,.15,(mode===4?.14:s%4===0?.27:.17)*v,1200,'bandpass');voice('drums',43,t,.09,.085*v,'triangle')}
 if(patternHas(hs,s))noiseHit(t,s===14?.11:.06,(s%4===0?.10:s%2===0?.075:.042)*v,7500);
}
function schedule(s,t,bar,b=60/state.bpm){const st=styles[state.style],p=state.progression, c=p[bar%p.length],root=state.key+c.offset,ints=quality[c.q],sub=b/4;const vel=(s%4===0?1:.8)*(0.93+Math.random()*.13);const has=(a)=>a.includes(s);
 const pm=effectiveMode('piano'),gm=effectiveMode('guitar'),bm=effectiveMode('bass'),dm=effectiveMode('drums');
 if(pm)playPiano(pm,s,t,bar,root,ints,b,sub,vel,st);
 if(gm)playGuitar(gm,s,t,bar,root,ints,b,sub,vel,st);
 if(bm)playBass(bm,s,t,bar,root,ints,b,sub,vel,st);
 if(dm)playDrums(dm,s,t,bar,b,sub,vel,st);
 if(dm===0&&has(st.kick))kick(t,(state.style==='jazz'||state.style==='bossa'?.21:.52)*vel);
 if(dm===0&&has(st.snare)){noiseHit(t,.16,state.style==='bossa'?.15:.27,1200,'bandpass');voice('drums',43,t,.09,.10,'triangle')}
 if(dm===0&&has(st.hat))noiseHit(t,s===14?.13:.065,(s%4===0?.105:.075)*vel,7500);
 if(bm===0&&has(st.bass)){let rootMidi=36+pc(root);if(rootMidi>43)rootMidi-=12;let n=rootMidi;let third=ints.includes(3)?3:4;let beat=Math.floor(s/4);
 switch(st.bassType){case'walk':n+=[0,third,7,pc(state.key+p[(bar+1)%p.length].offset-root-1)][beat];break;case'blues':n+=[0,7,9,10,0,7,9,10][s/2];break;case'funk':n+=[0,0,7,0,12,7,0,10][Math.floor(s/2)];break;case'bossa':n+=s>=8?7:0;break;default:n+=s===14?7:0}
 voice('bass',n,t,Math.min(b*.8,st.bassType==='walk'?b*.9:sub*2.5),.30*vel,'sine',[[2,.43,'triangle'],[3,.10,'sine']]);}
 if(pm===0&&has(st.piano)){let vs=voicing(root,ints,48);if(['ambient','folk'].includes(state.style)){let n=vs[ Math.floor(s/4)%vs.length];voice('piano',n+12,t,b*1.6,.12*vel,'triangle',[[2,.23,'sine'],[3,.08,'sine']]);if(s===0)voice('piano',vs[0],t,b*2.8,.10,'triangle');}else vs.forEach((n,i)=>voice('piano',n+12,t+i*.006,Math.min(b*1.6,state.style==='funk'?b*.33:b*1.2),.065*vel,'triangle',[[2,.22,'sine'],[3,.08,'sine']]));}
 if(gm===0&&has(st.guitar)){let vs=voicing(root,ints,48);let gt=st.guitarType;if(gt==='arp'){voice('guitar',vs[Math.floor(s/2)%vs.length]+12,t,b*.8,.13*vel,'triangle',[[2,.35,'sine'],[3,.12,'sine']])}else {if(gt==='shuffle')vs=[48+pc(root),48+pc(root)+(s%4===0?7:9)];let ordered=s%4===0?vs:[...vs].reverse();ordered.forEach((n,i)=>voice('guitar',n,t+i*.011,gt==='chop'?sub*.65:gt==='soft'?b*.55:b*.60,.065*vel,'triangle',[[2,.35,'sine'],[3,.13,'triangle'],[4,.08,'sine']]));}}
}
// Reuse the existing four-beat material. Short meters select its beat cells,
 // long meters repeat them, and compound meters retime them into dotted pulses.
const meters={
 '2/4':{cells:[0,1]},'3/4':{cells:[0,1,3]},'4/4':{cells:[0,1,2,3]},
 '5/4':{cells:[0,1,2,3,1]},'7/4':{cells:[0,1,2,3,0,1,3]},
 '5/8':{cells:[0,1],groups:[2,3]},'6/8':{cells:[0,1],compound:true},
 '7/8':{cells:[0,1,3],groups:[2,2,3]},'9/8':{cells:[0,1,3],compound:true},
 '12/8':{cells:[0,1,2,3],compound:true}
};
function meterSteps(id,bpm,swing){
 const m=meters[id],pulse=60/bpm;
 return m.cells.flatMap((cell,group)=>{
  const compound=m.compound||m.groups?.[group]===3;
  const b=m.groups?pulse*m.groups[group]/2:pulse;
  const offsets=compound?[0,1/3,2/3,5/6,1]:[0,1/4,1/2,3/4,1];
  return [0,1,2,3].map(i=>({source:cell*4+i,group,b,span:(offsets[i+1]-offsets[i])*b,delay:!compound&&i===2?b/2*swing:0}));
 });
}
function renderMeter(){
 const m=meters[state.meter];
 $('beats').innerHTML=m.cells.map((_,i)=>'<div class="beat'+(i===0?' downbeat':'')+'" title="Beat group '+(i+1)+'"></div>').join('');
 $('beats').setAttribute('aria-label',state.meter+' · '+m.cells.length+' beat groups'+(m.groups?' ('+m.groups.join('+')+')':''));
 $('tempoLabel').textContent=m.compound?'Tempo · dotted ♩':'Tempo · ♩';
 $('bpmSelect').setAttribute('title',m.compound?'Dotted-quarter beats per minute':'Quarter-note beats per minute');
 $('loopInfo').textContent=state.progression.length+' bars · '+state.meter+' · loop';
}
function initMeterControls(){
 $('meter').innerHTML=Object.keys(meters).map(id=>'<option value="'+id+'">'+id+'</option>').join('');
 $('meter').value=state.meter;
 $('meter').onchange=e=>{
  if(!meters[e.target.value])return;
  const wasPlaying=state.playing||starting;if(wasPlaying)stop();
  state.meter=e.target.value;renderMeter();updateChordPopup(guideState.index);
  if(wasPlaying)$('status').textContent='Meter changed · tap Play';
 };
 renderMeter();
}
function tick(){
 if(!state.playing||ctx.state!=='running')return;
 // Keep a short reserve of already scheduled audio while the browser throttles
 // background timers. Never replay an overdue burst after an interruption.
 if(nextTime<ctx.currentTime-.1)nextTime=ctx.currentTime+.06;
 if(document.hidden){
  while(visuals.length&&visuals[0].t<=ctx.currentTime)currentBar=visuals.shift().bar;
 }
 const horizon=document.hidden?12:.14;
 while(nextTime<ctx.currentTime+horizon){
  const plan=meterSteps(state.meter,state.bpm,styles[state.style].swing),position=step%plan.length,bar=Math.floor(step/plan.length),event=plan[position],t=nextTime+event.delay;
  schedule(event.source,t,bar,event.b);
  const elapsed=plan.slice(0,position+1).reduce((a,e)=>a+e.span,0),duration=plan.reduce((a,e)=>a+e.span,0);
  visuals.push({t,position,group:event.group,progress:elapsed/duration,bar});
  nextTime+=event.span;step++;
 }
}
function updateVisual(){
 if(!state.playing)return;
 if(ctx.state!=='running'){animation=requestAnimationFrame(updateVisual);return;}
 while(visuals.length&&visuals[0].t<=ctx.currentTime){
  const v=visuals.shift();currentBar=v.bar;let idx=v.bar%state.progression.length;
  document.querySelectorAll('.chord').forEach((el,i)=>{el.classList.toggle('active',i===idx);el.style.setProperty('--progress',i===idx?(v.progress*100)+'%':'0%')});
  document.querySelectorAll('.beat').forEach((e,i)=>e.classList.toggle('on',i===v.group));
  if(v.position===0||!$('now').textContent)renderGuide(idx);
  $('status').textContent='Playing · bar '+(idx+1)+' of '+state.progression.length+(sampleFallback?' · basic audio fallback':'');
 }
 drawMeters();animation=requestAnimationFrame(updateVisual)
}
// Prefer the media playback audio category (instead of ambient) on iOS.
const audioTest=new Audio('sound-test.wav');audioTest.preload='auto';
let unlockAudio=null, starting=false, testing=false, resumeBar=0, mediaPaused=false;
let keepAwake=false,backgroundPlayback=true,wakeLock=null,wakePending=false;
try{
 keepAwake=localStorage.getItem('jammate.keepAwake')==='true';
 backgroundPlayback=localStorage.getItem('jammate.backgroundPlayback')!=='false';
}catch{}
function showAwake(){
 $('keepAwake').checked=keepAwake;
 $('awakeDescription').textContent=!navigator.wakeLock?'Screen wake lock is unavailable in this browser.':wakeLock&&!wakeLock.released?'Screen wake lock is active.':'Prevent auto-lock while playing.';
}
async function syncWakeLock(){
 const wanted=()=>keepAwake&&state.playing&&!document.hidden;
 if(!wanted()){
  const old=wakeLock;wakeLock=null;
  if(old&&!old.released)try{await old.release()}catch{}
  showAwake();return;
 }
 if(!navigator.wakeLock||wakePending||(wakeLock&&!wakeLock.released)){showAwake();return}
 wakePending=true;
 try{
  const lock=await navigator.wakeLock.request('screen');
  if(!wanted()){await lock.release();return}
  wakeLock=lock;
  lock.addEventListener('release',()=>{if(wakeLock===lock)wakeLock=null;showAwake()});
 }catch(e){console.debug('Screen wake lock unavailable:',e)}
 finally{wakePending=false;showAwake()}
}
$('keepAwake').onchange=e=>{
 keepAwake=e.target.checked;
 try{localStorage.setItem('jammate.keepAwake',String(keepAwake))}catch{}
 showAwake();void syncWakeLock();
};
$('backgroundPlayback').checked=backgroundPlayback;
$('backgroundPlayback').onchange=e=>{
 backgroundPlayback=e.target.checked;
 try{localStorage.setItem('jammate.backgroundPlayback',String(backgroundPlayback))}catch{}
 if(!backgroundPlayback&&document.hidden&&(state.playing||starting))stop();
};
showAwake();
const settingsDialog=$('settingsDialog');
let settingsTrigger=null;
function openSettings(e){
 settingsTrigger=e.currentTarget;
 showAwake();
 settingsDialog.showModal();
}
$('openSettings').onclick=$('guideSettings').onclick=openSettings;
$('closeSettings').onclick=()=>settingsDialog.close();
settingsDialog.addEventListener('click',e=>{
 if(e.target!==settingsDialog)return;
 const bounds=settingsDialog.getBoundingClientRect();
 if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom)settingsDialog.close();
});
settingsDialog.addEventListener('close',()=>{if(testing){stopTest();$('status').textContent='Ready to jam'}settingsTrigger?.focus({preventScroll:true})});
$('mediaControlsStatus').textContent=navigator.mediaSession?'Available':'Unavailable';
$('mediaControlsInfo').textContent=navigator.mediaSession?'Play and pause from system media controls.':'Not supported by this browser.';
function syncMediaSession(){
 if(!navigator.mediaSession)return;
 try{
  navigator.mediaSession.playbackState=state.playing?(ctx&&ctx.state==='running'?'playing':'paused'):mediaPaused?'paused':'none';
  if(state.playing&&typeof MediaMetadata!=='undefined'){
   navigator.mediaSession.metadata=new MediaMetadata({title:'JamMate',artist:'Backing track',album:'Practice session'});
  }
 }catch(e){console.debug('Media session:',e)}
}
function mediaPause(){
 if(state.playing||starting){
  const bar=visuals.filter(v=>ctx&&v.t<=ctx.currentTime).at(-1)?.bar??currentBar;
  stop(true);resumeBar=bar;$('status').textContent='Paused · tap Play to resume';renderGuide(bar%state.progression.length);
 }
}
function mediaPlay(){
 if(document.hidden&&!backgroundPlayback)return;
 if(state.playing){
  if(ctx&&ctx.state!=='running')void ctx.resume().catch(()=>{});
 }else if(!starting)void toggle();
}
function installMediaControls(){
 if(!navigator.mediaSession)return;
 for(const [action,handler] of Object.entries({play:mediaPlay,pause:mediaPause,stop:()=>stop()})){
  try{navigator.mediaSession.setActionHandler(action,handler)}catch{}
 }
}
function contextStateChanged(){
 if(!state.playing)return;
 syncMediaSession();
 if(ctx.state==='running'){
  tick();
  if(!document.hidden)$('status').textContent='Playing';
 }else{
  $('status').textContent='Audio interrupted · waiting to resume';
 }
}
installMediaControls();
function setPlaybackSession(){
 try{if(navigator.audioSession){navigator.audioSession.type='playback';return true}}catch(e){console.warn('Audio session:',e)}
 return false
}
function isIOS(){return /iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function unlockLegacyIOS(){
 if(!isIOS())return;
 if(!unlockAudio){unlockAudio=new Audio('audio-unlock.wav');unlockAudio.loop=true;unlockAudio.preload='auto';unlockAudio.playsInline=true;}
 unlockAudio.play().catch(()=>{});
}
function pauseUnlock(){if(unlockAudio){unlockAudio.pause()}}
function stopTest(){testing=false;audioTest.pause();audioTest.currentTime=0;$('soundTest').textContent='Test sound';$('settingsSoundStatus').textContent='Check that audio output is working.'}
$('soundTest').onclick=async()=>{
 if(testing){stopTest();$('status').textContent='Ready to jam';return}
 if(state.playing||starting)stop();
 setPlaybackSession();testing=true;$('soundTest').textContent='Stop test';$('settingsSoundStatus').textContent='Playing test tone…';$('status').textContent='Playing test tone…';
 try{audioTest.currentTime=0;await audioTest.play()}catch(e){stopTest();$('settingsSoundStatus').textContent='Audio blocked — try Safari.';$('status').textContent='Test blocked — open in Safari';console.warn(e)}
};
audioTest.onended=()=>{stopTest();$('settingsSoundStatus').textContent='Test complete.';$('status').textContent='Test complete · tap Play'};
audioTest.onerror=()=>{stopTest();$('settingsSoundStatus').textContent='Sound test unavailable.';$('status').textContent='Sound test unavailable'};
async function toggle(){
 if(state.playing||starting){stop();return}
 if(testing)stopTest();
 let g=++generation;starting=true;$('status').textContent='Starting audio…';$('play').textContent='■';$('play').setAttribute('aria-label','Cancel starting audio');
 try{
  if(!setPlaybackSession())unlockLegacyIOS();
  if(!ctx){audioInit();ctx.onstatechange=contextStateChanged}
  // Resume directly in the play click, before yielding to any other async work.
  let timeout;try{await Promise.race([ctx.resume(),new Promise((_,rej)=>{timeout=setTimeout(()=>rej(Error('Audio activation timed out')),2500)})])}finally{clearTimeout(timeout)}
  if(g!==generation)return;
  if(ctx.state!=='running')throw Error('Audio context is '+ctx.state);
  if(!sampleLoading||Object.keys(sampleBuffers).length<Object.keys(instrumentDefs).length){
   $('status').textContent='Loading instruments…';
   let timerId;try{await Promise.race([loadSamples(),new Promise(resolve=>{timerId=setTimeout(()=>{sampleFallback=true;resolve()},5000)})])}finally{clearTimeout(timerId)}
   if(g!==generation)return
  }
  if(ctx.state!=='running')throw Error('Audio context is '+ctx.state);
  starting=false;mediaPaused=false;mix();state.playing=true;currentBar=resumeBar;step=resumeBar*meterSteps(state.meter,state.bpm,styles[state.style].swing).length;resumeBar=0;visuals=[];nextTime=ctx.currentTime+.06;
  $('play').textContent='■';$('play').setAttribute('aria-label','Stop backing track');$('status').textContent='Starting…';tick();timer=setInterval(tick,25);updateVisual();syncMediaSession();void syncWakeLock()
 }catch(e){if(g===generation){stop();$('status').textContent='Audio blocked · tap Play or use Safari';console.error(e)}}
}
function stop(paused=false){generation++;resumeBar=0;mediaPaused=paused;starting=false;state.playing=false;pauseUnlock();clearInterval(timer);cancelAnimationFrame(animation);for(let n of activeNodes){try{n.stop()}catch{}}activeNodes.clear();visuals=[];currentBar=0;$('play').textContent='▶';$('play').setAttribute('aria-label','Play backing track');$('status').textContent='Ready to jam';document.querySelectorAll('.beat,.chord').forEach(el=>el.classList.remove('on','active'));renderGuide(0);drawMeters();syncMediaSession();void syncWakeLock()}
$('play').onclick=toggle;
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  if(!backgroundPlayback&&(state.playing||starting))stop();
  else if(state.playing)tick();
  if(testing)stopTest();
 }else if(state.playing){
  if(ctx.state==='running')tick();
  else void ctx.resume().catch(()=>{$('status').textContent='Audio interrupted · use Stop then Play'});
 }
 void syncWakeLock();
});
displayPresets();loadPreset();tracks();initGenreControls();initMeterControls();initChordGuide();
