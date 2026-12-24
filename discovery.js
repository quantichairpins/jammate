'use strict';
// Chord reference and user-directed progression editor. The palette contains
// isolated harmonic choices, never an automatically composed progression.
const discoveryDialog=$('discoveryDialog');
const D=(offset,q,functionLabel,degree,description)=>({offset,q,functionLabel,degree,description});
const common={
 major:[D(0,'','I',0,'Tonic'),D(2,'m','ii',1,'Predominant'),D(4,'m','iii',2,'Mediant'),D(5,'','IV',3,'Subdominant'),D(7,'','V',4,'Dominant'),D(9,'m','vi',5,'Relative minor'),D(11,'dim','vii°',6,'Leading-tone chord')],
 minor:[D(0,'m','i',0,'Minor tonic'),D(2,'dim','ii°',1,'Predominant'),D(3,'','♭III',2,'Relative major'),D(5,'m','iv',3,'Minor subdominant'),D(7,'m','v',4,'Natural minor dominant'),D(8,'','♭VI',5,'Submediant'),D(10,'','♭VII',6,'Subtonic')]
};
function paletteGroups(mode,level){
 const main=common[mode],minor=mode==='minor';
 const seventh=minor?['m7','m7b5','maj7','m7','m7','maj7','7']:['maj7','m7','m7','maj7','7','m7','m7b5'];
 const colors=main.map((c,i)=>D(c.offset,seventh[i],c.functionLabel,c.degree,c.description+' with a seventh'));
 const suspended=[D(0,'sus2','I sus2',0,'Suspended second, without a third'),D(0,'sus4','I sus4',0,'Suspended fourth, without a third'),D(7,'sus4','V sus4',4,'Suspended dominant'),D(minor?3:0,'add9',minor?'♭III add9':'I add9',minor?2:0,'Major triad with added ninth'),D(0,minor?'m6':'6',minor?'i6':'I6',0,'Added sixth color')];
 const targets=minor?[main[0],main[2],main[3],main[5],main[6]]:main.slice(0,6);
 const dominant=targets.map(c=>D(pc(c.offset+7),'7',c.offset===0?'V7':'V/'+c.functionLabel,(c.degree+4)%7,(c.offset===0?'Primary dominant of ':'Applied dominant of ')+chordName(c)+'; tends to resolve to that chord.'));
 const borrowed=minor?[D(0,'','I',0,'Parallel-major tonic'),D(5,'','IV',3,'Borrowed major subdominant'),D(9,'m','vi',5,'Borrowed from parallel major')]:[D(3,'','♭III',2,'Borrowed from parallel minor'),D(5,'m','iv',3,'Borrowed minor subdominant'),D(8,'','♭VI',5,'Borrowed from parallel minor'),D(10,'','♭VII',6,'Borrowed from parallel minor')];
 const dark=[D(7,'7','V7',4,'Major dominant; creates strong pull toward the tonic'),D(11,'dim7','vii°7',6,'Raised leading-tone diminished seventh'),D(1,'','♭II',1,'Neapolitan harmony; traditionally voiced in first inversion, with the third in the bass. This app adds the root chord.'),D(3,'aug','♭III+',2,'Augmented mediant in harmonic minor'),D(2,'m7b5','iiø7',1,'Half-diminished predominant'),...targets.filter(c=>c.offset!==0).map(c=>D(pc(c.offset-1),'dim7','vii°7/'+c.functionLabel,(c.degree+6)%7,'Applied leading-tone chord of '+chordName(c)))];
 const jazz=[D(0,minor?'m9':'maj9',minor?'i9':'Imaj9',0,'Extended tonic'),D(2,'m9','ii9',1,'Minor ninth color (chromatic in minor)'),D(7,'9','V9',4,'Dominant with ninth'),D(7,'7b9','V7♭9',4,'Altered dominant, lowered ninth'),D(7,'7#9','V7♯9',4,'Altered dominant, raised ninth'),D(7,'7b5','V7♭5',4,'Altered dominant, lowered fifth'),D(7,'7#5','V7♯5',4,'Altered dominant, raised fifth'),D(1,'7','subV7',1,'Tritone substitute for the dominant; tends to resolve down by a semitone to tonic')];
 const extras={simple:[],colorful:[['Seventh chords',colors],['Suspensions & added tones',suspended]],adventurous:[['Applied dominants',dominant],['Modal interchange',borrowed]],dark:[['Minor-key tension',dark],['Modal interchange',borrowed]],sophisticated:[['Jazz extensions & alterations',jazz],['Applied dominants',dominant]]};
 return [['Diatonic chords',main],...(extras[level]||[])];
}
let draft=[],draftIndex=0,selected=null,discoveryTrigger=null,groups=[],draftMode=state.mode,selectedSuggestion=null,lastSuggestion=null,lastVariant=null;
function cleanChord(c){const out={offset:pc(c.offset),q:c.q};if(Number.isInteger(c.degree)&&c.degree>=0&&c.degree<7)out.degree=c.degree;if(typeof c.functionLabel==='string'&&c.functionLabel.length<40&&/^[IViv♭♯°ø+0-9/ a-z]+$/i.test(c.functionLabel))out.functionLabel=c.functionLabel;return out}
function cloneChords(cs){return cs.map(cleanChord)}
function textNode(tag,cls,value){const e=document.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=value;return e}
function renderPalette(){
 groups=paletteGroups(draftMode,$('complexity').value);
 const el=$('discoveryPalette');el.replaceChildren();selected=null;
 for(const [name,items] of groups){
  const group=textNode('section','palette-group');
  group.append(textNode('h3','',name));const grid=textNode('div','palette-grid');
  for(const c of items){
   const b=textNode('button','palette-chord');b.type='button';b.setAttribute('aria-pressed','false');b.append(textNode('strong','',chordName(c)),textNode('small','',c.functionLabel));
   b.harmonyChoice=c;b.onclick=()=>{selected=c;el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderDetail();if($('variationHint'))$('variationHint').textContent=chordName(c)+' selected. Replace the highlighted bar to use it.'};
   grid.append(b);
  }
  group.append(grid);el.append(group);
 }
 el.querySelector('button')?.click();
}
function renderDetail(){
 const box=$('discoveryDetail');box.replaceChildren();if(!selected)return;
 const header=textNode('div','discovery-detail-head');header.append(textNode('strong','',chordName(selected)),textNode('span','',selected.functionLabel));box.append(header,textNode('p','',selected.description),textNode('p','discovery-tones',chordPitchClasses(selected).map(noteName).join(' · ')));
 const details=textNode('details','discovery-shapes');details.append(textNode('summary','','Show guitar / piano shapes'));const inner=textNode('div','discovery-shape-grid');details.append(inner);details.addEventListener('toggle',()=>{if(details.open&&!inner.hasChildNodes()){for(const [name,html] of [['Guitar',guitarDiagram(guitarCandidates(selected).basic,selected)],['Piano',pianoDiagram(pianoCandidates(selected).basic,selected)]]){const d=textNode('section','');d.append(textNode('h4','',name));const diagram=textNode('div','');diagram.innerHTML=html;d.append(diagram);inner.append(d)}}});box.append(details);
}
function renderDraft(){
 const box=$('discoveryDraft');box.replaceChildren();
 draft.forEach((c,i)=>{const b=textNode('button','draft-chord');b.type='button';b.setAttribute('aria-pressed',String(i===draftIndex));b.append(textNode('small','','Bar '+(i+1)),textNode('strong','',chordName(c)));b.onclick=()=>{draftIndex=i;lastVariant=null;renderDraft();$('variationHint').textContent='Bar '+(i+1)+' selected. Suggest a harmonic alternative or choose a chord above.'};box.append(b)});
 $('replaceBar').disabled=!selected;$('appendBar').disabled=!selected||draft.length>=32;$('removeBar').disabled=draft.length<=1;$('discoveryStatus').textContent=draft.length+' bars · Select a bar to replace.';renderSuggestion();
}
function resetDraft(){
 const changed=draftMode!==state.mode;draftMode=state.mode;selectedSuggestion=null;$('suggestProgression').textContent='Suggest progression';draft=cloneChords(state.progression);draftIndex=0;
 $('discoveryKey').textContent=notes[state.key]+' '+draftMode;if(changed)renderPalette();renderDraft();
}
function applyChords(cs,mode){
 if(state.playing||starting)stop();
 state.mode=mode;$('mode').value=mode;state.progression=cloneChords(cs);state.preset='custom';displayPresets();renderProgression();$('error').textContent='';discoveryDialog.close();
}
$('complexity').onchange=()=>{renderPalette();renderDraft()};
// Suggest one chord as an educational harmony choice relative to the
// following bar. The user must explicitly accept each replacement.
function variationScore(c,old,next){
 const minor=draftMode==='minor',level=$('complexity').value,delta=pc(c.offset-next.offset);
 if(c.offset===old.offset&&c.q===old.q)return null;
 const dominant=['7','9','7b9','7#9','7b5','7#5'].includes(c.q);
 if(delta===7&&dominant)return [12,'Applied dominant: resolves by fifth movement toward '+chordName(next)+'.'];
 if(delta===11&&['dim','dim7'].includes(c.q))return [12,'Leading-tone harmony: resolves up a semitone toward '+chordName(next)+'.'];
 if(delta===1&&dominant&&level==='sophisticated')return [11,'Tritone substitution: the root can descend a semitone into '+chordName(next)+'.'];
 if(c.offset===1&&c.q===''&&next.offset===7&&level==='dark')return [11,'Neapolitan harmony: traditionally leads toward the dominant (root chord shown).'];
 if(next.offset===0&&['iv','♭VI','♭VII','♭III'].includes(c.functionLabel)&&level!=='simple')return [9,'Modal color leading back toward the tonic.'];
 if(c.offset===old.offset&&c.q!==old.q)return [8,'Keep the root while changing the chord color.'];
 if(next.offset===0&&[7,11].includes(c.offset))return [7,'Dominant or leading-tone function preparing the tonic.'];
 if(next.offset===7&&[2,5].includes(c.offset))return [7,'Predominant function preparing the dominant.'];
 if([2,5].includes(next.offset)&&[0,minor?3:9].includes(c.offset))return [6,'Tonic-family harmony before a predominant.'];
 if(c.offset===next.offset)return [0,'Shares the following chord root.'];
 return [2,'Explore a different chord from this harmonic palette.'];
}
$('suggestChord').onclick=()=>{
 if(!draft.length)return;
 const old=draft[draftIndex],next=draft[(draftIndex+1)%draft.length],buttons=[...$('discoveryPalette').querySelectorAll('.palette-chord')];
 const candidates=buttons.map(b=>({b,c:b.harmonyChoice,r:variationScore(b.harmonyChoice,old,next)})).filter(x=>x.r).sort((a,b)=>b.r[0]-a.r[0]);
 if(!candidates.length)return;
 const strongest=candidates.filter(x=>x.r[0]>=candidates[0].r[0]-2);
 const different=strongest.filter(x=>x.b!==lastVariant),pool=different.length?different:strongest;
 const pick=pool[Math.floor(Math.random()*pool.length)];lastVariant=pick.b;pick.b.click();
 $('variationHint').textContent='Bar '+(draftIndex+1)+': '+chordName(pick.c)+' — '+pick.r[1]+' Tap Replace bar to accept.';
};
$('replaceBar').onclick=()=>{if(selected){draft[draftIndex]=cleanChord(selected);lastVariant=null;renderDraft();$('variationHint').textContent='Bar '+(draftIndex+1)+' updated to '+chordName(selected)+'.'}};
$('appendBar').onclick=()=>{if(selected&&draft.length<32){draft.push(cleanChord(selected));draftIndex=draft.length-1;renderDraft()}};
$('removeBar').onclick=()=>{if(draft.length>1){draft.splice(draftIndex,1);draftIndex=Math.min(draftIndex,draft.length-1);renderDraft()}};
$('resetDraft').onclick=resetDraft;
$('applyDiscovery').onclick=()=>applyChords(draft,draftMode);
let favorites=[];
try{const saved=JSON.parse(localStorage.getItem('jammate.favorites')||'[]');if(Array.isArray(saved))favorites=saved.filter(f=>f&&typeof f.name==='string'&&['major','minor'].includes(f.mode)&&Array.isArray(f.chords)&&f.chords.length>0&&f.chords.length<=32&&f.chords.every(c=>c&&Number.isInteger(c.offset)&&Object.hasOwn(quality,c.q))).map(f=>({name:f.name.slice(0,60),mode:f.mode,chords:cloneChords(f.chords)}))}catch{}
// Whole-loop suggestions reference only pre-existing JamMate presets,
// the user's photographed exercise examples, and their saved favorites.
const sheetExamples=[
 {name:'Main chords',mode:'major',level:'simple',chords:[D(9,'m','vi',5),D(5,'','IV',3),D(7,'','V',4),D(0,'','I',0)]},
 {name:'Secondary dominant',mode:'major',level:'adventurous',chords:[D(0,'','I',0),D(0,'7','V/IV',0),D(5,'','IV',3),D(7,'','V',4)]},
 {name:'Modal interchange',mode:'major',level:'adventurous',chords:[D(5,'','IV',3),D(7,'','V',4),D(10,'','♭VII',6),D(0,'','I',0)]},
 {name:'Applied dominant + modal interchange',mode:'major',level:'adventurous',chords:[D(0,'','I',0),D(0,'7','V/IV',0),D(5,'','IV',3),D(8,'','♭VI',5)]},
 {name:'Dark harmony · Main chords',mode:'minor',level:'dark',chords:[D(0,'m','i',0),D(11,'dim','vii°',6),D(8,'','♭VI',5),D(7,'7','V7',4)]},
 {name:'Dark harmony · Applied diminished',mode:'minor',level:'dark',chords:[D(5,'m','iv',3),D(7,'7','V7',4),D(0,'m','i',0),D(4,'dim','vii°/iv',2)]}
];
const presetLevels={pop:'simple',classic:'simple',folk:'simple',blues:'colorful',funk:'colorful',jazz:'sophisticated'};
function favoriteLevel(f){
 const chords=f.chords;
 if(chords.some(c=>['9','maj9','m9','7b9','7#9','7b5','7#5'].includes(c.q)||c.functionLabel?.startsWith('subV')))return 'sophisticated';
 if(chords.some(c=>c.q==='dim7'||c.q==='aug'||c.offset===1||f.mode==='minor'&&c.offset===7&&c.q==='7'||c.q==='dim'&&!common[f.mode].some(d=>d.offset===c.offset&&d.q===c.q)))return 'dark';
 if(chords.some(c=>c.functionLabel?.includes('/')||(['','m','dim'].includes(c.q)&&!common[f.mode].some(d=>d.offset===c.offset&&d.q===c.q))||f.mode==='major'&&[3,8,10].includes(c.offset)))return 'adventurous';
 if(chords.some(c=>!['','m','dim'].includes(c.q)))return 'colorful';
 return 'simple';
}
function suggestionPool(level){
 const bank=[
  ...Object.entries(presets).flatMap(([mode,items])=>Object.entries(items).map(([id,[name,chords]])=>({id:'preset:'+mode+':'+id,name,mode,level:presetLevels[id],chords,source:'JamMate preset'}))),
  ...sheetExamples.map((f,i)=>({...f,id:'sheet:'+i,source:'Your chord sheet'})),
  ...favorites.map((f,i)=>({...f,id:'favorite:'+i,source:'Your favorites',level:favoriteLevel(f)}))
 ];
 const matching=bank.filter(f=>f.level===level),sameMode=matching.filter(f=>f.mode===state.mode);
 // Keep the requested complexity; explicitly signal when the example uses
 // the other tonality instead of silently changing the session.
 return sameMode.length? sameMode:matching;
}
function progressionSignature(chords){return chords.map(c=>c.offset+':'+c.q).join('|')}
function renderSuggestion(){
 const card=$('fullSuggestion');card.hidden=!selectedSuggestion;if(!selectedSuggestion)return;
 const s=selectedSuggestion,edited=progressionSignature(draft)!==progressionSignature(s.arrangedChords||s.chords)||draftMode!==s.mode;
 $('suggestName').textContent=s.name+(edited?' · edited':'');
 $('suggestSource').textContent=s.source+' · '+draftMode+' · '+draft.length+' bars'+(s.startIndex?' · starts at source bar '+(s.startIndex+1):'');
 const row=$('suggestPreview');row.replaceChildren();for(const c of draft)row.append(textNode('span','suggest-chip',chordName(c)));
 $('suggestNotice').textContent=draftMode!==state.mode?'This example uses '+draftMode+' tonality. Applying it will keep your key and switch the tonality.':'Ready to play in your current key.';if(s.repeats>1)$('suggestNotice').textContent+=' Repeats the original '+s.chords.length+'-bar loop '+s.repeats+' times.';
}
function suggestProgression(){
 const level=$('complexity').value,requested=$('suggestBars').value,barCount=requested==='original'?null:Number(requested);
 let pool=suggestionPool(level);
 if(barCount)pool=pool.filter(f=>barCount%f.chords.length===0);
 if(!pool.length){
  selectedSuggestion=null;renderSuggestion();
  $('fullSuggestion').hidden=false;$('suggestName').textContent='No matching loop';$('suggestSource').textContent='';$('suggestPreview').replaceChildren();
  $('suggestNotice').textContent='Try Original length or a different bar count. Whole-loop examples are kept intact.';
  $('playSuggestion').disabled=true;$('editSuggestion').disabled=true;return;
 }
 // Randomize the selection and, optionally, its cyclic starting point.
 // Do not rearrange the source chord order or compose new progressions.
 const variations=pool.flatMap(f=>{
  const length=f.chords.length,starts=$('varyStart').checked&&length<=8?Array.from({length},(_,i)=>i):[0];
  return starts.map(startIndex=>({f,startIndex,id:f.id+':'+startIndex}));
 });
 const different=variations.filter(v=>v.id!==lastSuggestion),choices=different.length?different:variations;
 const {f,startIndex,id}=choices[Math.floor(Math.random()*choices.length)];
 const cycle=f.chords.slice(startIndex).concat(f.chords.slice(0,startIndex)),repeats=barCount?barCount/cycle.length:1;
 const arrangedChords=Array.from({length:repeats},()=>cycle).flat();
 lastSuggestion=id;selectedSuggestion={...f,startIndex,repeats,arrangedChords};
 draft=cloneChords(arrangedChords);draftIndex=0;draftMode=f.mode;
 $('playSuggestion').disabled=false;$('editSuggestion').disabled=false;
 $('discoveryKey').textContent=notes[state.key]+' '+draftMode;renderPalette();renderDraft();
 $('suggestProgression').textContent=variations.length>1?'Another suggestion':'Suggest progression';
 $('variationHint').textContent='Select a bar, then suggest a harmonic alternative.';
}
$('suggestProgression').onclick=suggestProgression;
$('editSuggestion').onclick=()=>$('discoveryDraft').scrollIntoView({block:'center',behavior:'smooth'});
$('playSuggestion').onclick=()=>{if(selectedSuggestion){applyChords(draft,draftMode);void toggle()}};
$('complexity').addEventListener('change',()=>{$('suggestProgression').textContent='Suggest progression';lastVariant=null});
$('suggestBars').onchange=()=>{if(selectedSuggestion||!$('fullSuggestion').hidden)suggestProgression()};
$('varyStart').onchange=()=>{if(selectedSuggestion)suggestProgression()};
function persistFavorites(next){
 try{localStorage.setItem('jammate.favorites',JSON.stringify(next));favorites=next;return true}catch{$('favoriteStatus').textContent='Unable to save on this device. Check browser storage permissions.';return false}
}
function renderFavorites(){
 $('favoriteCurrent').textContent=state.progression.map(chordName).join(' · ');
 const list=$('favoriteList');list.replaceChildren();
 if(!favorites.length){list.append(textNode('p','favorite-note','No saved progressions yet.'));return}
 favorites.forEach((f,i)=>{
  const row=textNode('article','favorite-row'),info=textNode('div','favorite-info');info.append(textNode('strong','',f.name),textNode('small','',f.mode+' · '+f.chords.length+' bars'),textNode('p','',f.chords.map(chordName).join(' · ')));row.append(info);
  const load=textNode('button','tap','Load');load.type='button';load.setAttribute('aria-label','Load '+f.name);load.onclick=()=>applyChords(f.chords,f.mode);
  const remove=textNode('button','tap favorite-delete','Delete');remove.type='button';remove.setAttribute('aria-label','Delete '+f.name);remove.onclick=()=>{if(persistFavorites(favorites.filter((_,j)=>i!==j))){renderFavorites();$('favoriteStatus').textContent='Deleted '+f.name}};
  const actions=textNode('div','favorite-actions');actions.append(load,remove);row.append(actions);list.append(row)
 });
}
$('favoriteForm').onsubmit=e=>{e.preventDefault();const name=$('favoriteName').value.trim();if(!name)return;if(favorites.some(f=>f.name.toLowerCase()===name.toLowerCase())){$('favoriteStatus').textContent='That name is already saved. Choose a different name.';return}if(persistFavorites([...favorites,{name,mode:state.mode,chords:cloneChords(state.progression)}])){$('favoriteName').value='';renderFavorites();$('favoriteStatus').textContent='Saved '+name}};
function openDiscovery(e,favoriteMode){
 discoveryTrigger=e.currentTarget;$('discoveryTitle').textContent=favoriteMode?'Favorites':'Discovery';$('discoveryKey').textContent=notes[state.key]+' '+state.mode;$('discoveryEditor').hidden=favoriteMode;$('favoritesEditor').hidden=!favoriteMode;
 if(favoriteMode){$('favoriteStatus').textContent='';renderFavorites()}else{draftMode=state.mode;renderPalette();resetDraft()}
 discoveryDialog.showModal();
}
$('openDiscovery').onclick=e=>openDiscovery(e,false);$('openFavorites').onclick=e=>openDiscovery(e,true);$('closeDiscovery').onclick=()=>discoveryDialog.close();
discoveryDialog.addEventListener('close',()=>discoveryTrigger?.focus({preventScroll:true}));
