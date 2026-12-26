'use strict';
// Full-session presets are independent of Discovery's chord-only favorites.
const SESSION_STORAGE='jammate.sessions.v1';
const SESSION_FORMAT='jammate-session-presets';
const SESSION_VERSION=1;
const SESSION_LIMIT=200;
const SESSION_FILE_LIMIT=1024*1024;
const sessionTracks=Object.keys(trackMeta);
const sessionDialog=$('sessionsDialog');
const sessionMessage=(message,error=false)=>{
 const el=$('sessionMessage');el.textContent=message;el.classList.toggle('error-message',error);
};
function sessionAssert(ok,message){if(!ok)throw new Error(message)}
function sessionObject(v){return v!==null&&typeof v==='object'&&!Array.isArray(v)}
function sessionRange(v,min,max){return typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max}
function sessionPercent(v){return Math.round(v*100)/100}
function normalizeSessionName(v){
 sessionAssert(typeof v==='string','Preset name is missing.');
 const name=v.trim();sessionAssert(name.length>0&&name.length<=80,'Preset names must be 1–80 characters.');return name;
}
function normalizeSessionSnapshot(s){
 sessionAssert(sessionObject(s),'Invalid session snapshot.');
 sessionAssert(Number.isInteger(s.key)&&s.key>=0&&s.key<=11,'Invalid key.');
 sessionAssert(['major','minor'].includes(s.mode),'Invalid tonality.');
 sessionAssert(Number.isInteger(s.bpm)&&sessionRange(s.bpm,40,220),'Invalid tempo (40–220 BPM).');
 sessionAssert(typeof s.meter==='string'&&Object.hasOwn(meters,s.meter),'Unsupported time signature.');
 sessionAssert(typeof s.genre==='string'&&Object.hasOwn(genres,s.genre),'Unknown genre.');
 sessionAssert(typeof s.variant==='string'&&Object.hasOwn(genres[s.genre].styles,s.variant),'Unknown genre style.');
 sessionAssert(Array.isArray(s.progression)&&s.progression.length>=1&&s.progression.length<=32,'Progressions must have 1–32 bars.');
 const progression=s.progression.map(c=>{
  sessionAssert(sessionObject(c)&&Number.isInteger(c.offset)&&c.offset>=0&&c.offset<=11&&typeof c.q==='string'&&Object.hasOwn(quality,c.q),'Invalid chord in progression.');
  if(c.degree!==undefined)sessionAssert(Number.isInteger(c.degree)&&c.degree>=0&&c.degree<7,'Invalid chord degree.');
  if(c.functionLabel!==undefined)sessionAssert(typeof c.functionLabel==='string'&&c.functionLabel.length<40&&/^[IViv♭♯°ø+0-9/ a-z]+$/i.test(c.functionLabel),'Invalid chord function.');
  return cleanChord(c);
 });
 // Only retain a built-in progression selector if its stored harmony matches.
 const p=typeof s.preset==='string'&&Object.hasOwn(presets[s.mode],s.preset)?s.preset:'custom';
 const preset=p!=='custom'&&progressionSignature(progression)===progressionSignature(presets[s.mode][p][1])?p:'custom';
 sessionAssert(sessionRange(s.master,0,1),'Invalid master volume.');
 sessionAssert(sessionObject(s.tracks),'Missing mixer settings.');
 const tracks={};
 for(const k of sessionTracks){
  const t=s.tracks[k];
  sessionAssert(sessionObject(t)&&typeof t.on==='boolean'&&sessionRange(t.vol,0,1)&&sessionRange(t.pan,-1,1),'Invalid '+k+' mixer settings.');
  sessionAssert(typeof t.playingStyle==='string'&&playModes[k].some(([name])=>name===t.playingStyle),'Unknown '+k+' playing style.');
  tracks[k]={on:t.on,vol:sessionPercent(t.vol),pan:sessionPercent(t.pan),playingStyle:t.playingStyle};
 }
 const guide=s.guide===undefined?{instrument:'guitar',voicing:'basic'}:s.guide;
 sessionAssert(sessionObject(guide)&&['guitar','piano'].includes(guide.instrument)&&['basic','smooth'].includes(guide.voicing),'Invalid chord guide preferences.');
 return {key:s.key,mode:s.mode,bpm:s.bpm,meter:s.meter,genre:s.genre,variant:s.variant,preset,progression,master:sessionPercent(s.master),tracks,guide:{instrument:guide.instrument,voicing:guide.voicing}};
}
function captureSession(){
 const tracks={};for(const k of sessionTracks){const t=state.tracks[k];tracks[k]={on:t.on,vol:t.vol,pan:t.pan||0,playingStyle:playModes[k][t.playingStyle||0][0]}}
 return normalizeSessionSnapshot({key:state.key,mode:state.mode,bpm:state.bpm,meter:state.meter,genre:state.genre,variant:state.variant,preset:state.preset,progression:state.progression,master:state.master,tracks,guide:{instrument:guideState.instrument,voicing:guideState.voicing}});
}
function parseSessionDocument(doc){
 sessionAssert(sessionObject(doc)&&doc.format===SESSION_FORMAT,'Not a JamMate session-preset JSON file.');
 sessionAssert(doc.version===SESSION_VERSION,'Unsupported session-preset format version.');
 sessionAssert(Array.isArray(doc.presets)&&doc.presets.length<=SESSION_LIMIT,'Invalid preset list (maximum '+SESSION_LIMIT+').');
 return doc.presets.map((p,i)=>{
  try{sessionAssert(sessionObject(p),'Invalid preset entry.');return {name:normalizeSessionName(p.name),snapshot:normalizeSessionSnapshot(p.snapshot)}}
  catch(e){throw new Error('Preset '+(i+1)+': '+e.message)}
 });
}
function sessionDocument(list){return {format:SESSION_FORMAT,version:SESSION_VERSION,presets:list}}
function sessionNameKey(name){return name.toLocaleLowerCase('en-US')}
function mergeSessions(existing,incoming){
 const next=existing.slice();let added=0,skipped=0,renamed=0;
 for(const p of incoming){
  const key=sessionNameKey(p.name),collision=next.find(x=>sessionNameKey(x.name)===key);
  if(collision&&JSON.stringify(collision.snapshot)===JSON.stringify(p.snapshot)){skipped++;continue}
  let name=p.name;
  if(collision){
   let n=2;const suffix=()=> ' ('+n+')';
   do{name=p.name.slice(0,80-suffix().length)+suffix();n++}while(next.some(x=>sessionNameKey(x.name)===sessionNameKey(name)));
   renamed++;
  }
  next.push({name,snapshot:p.snapshot});added++;
 }
 sessionAssert(next.length<=SESSION_LIMIT,'Import would exceed '+SESSION_LIMIT+' saved sessions.');
 return {next,added,skipped,renamed};
}
let savedSessions=[],sessionStorageError='';
try{
 const raw=localStorage.getItem(SESSION_STORAGE);
 if(raw!==null)savedSessions=parseSessionDocument(JSON.parse(raw));
 const keys=new Set();for(const p of savedSessions){const k=sessionNameKey(p.name);sessionAssert(!keys.has(k),'Duplicate saved session name.');keys.add(k)}
}catch(e){savedSessions=[];sessionStorageError='Saved session storage could not be read. It was left unchanged. ('+e.message+')'}
function persistSessions(next){
 if(sessionStorageError){sessionMessage(sessionStorageError,true);return false}
 try{localStorage.setItem(SESSION_STORAGE,JSON.stringify(sessionDocument(next)));savedSessions=next;return true}
 catch(e){sessionMessage('Could not save presets. Browser storage may be full or unavailable.',true);return false}
}
function restoreSession(snapshot){
 const s=normalizeSessionSnapshot(snapshot);
 // Stop transport and clear any paused resume position before swapping meter/harmony.
 if(state.playing||starting||mediaPaused)stop();
 if(testing)stopTest();
 state.key=s.key;state.mode=s.mode;state.meter=s.meter;state.preset=s.preset;state.progression=cloneChords(s.progression);
 $('key').value=s.key;$('mode').value=s.mode;$('meter').value=s.meter;
 tempo(s.bpm);displayGenre(s.genre);selectVariant(s.variant);
 displayPresets();renderMeter();
 for(const k of sessionTracks){
  const t=s.tracks[k],picker=$('playstyle-select-'+k);
  picker.value=playModes[k].findIndex(([name])=>name===t.playingStyle);picker.onchange();
  const vol=document.querySelector('[data-vol="'+k+'"]');vol.value=Math.round(t.vol*100);vol.oninput();
  const pan=$('pan-'+k);pan.value=Math.round(t.pan*100);pan.oninput();paintKnob(pan);
  if(state.tracks[k].on!==t.on)document.querySelector('[data-mute="'+k+'"]').click();
 }
 $('master').value=Math.round(s.master*100);$('master').oninput({target:$('master')});paintKnob($('master'));
 guideState.instrument=s.guide.instrument;guideState.voicing=s.guide.voicing;guideState.signature='';
 $('guideInstrument').value=s.guide.instrument;$('guideVoicing').value=s.guide.voicing;
 $('error').textContent='';renderProgression();refreshAutoLabels();mix();
 $('status').textContent='Session loaded · tap Play';
}
function sessionText(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=text;return e}
function sessionSnapshotSummary(s){
 return notes[s.key]+' '+s.mode+' · '+s.bpm+' BPM · '+s.meter+' · '+genres[s.genre].styles[s.variant].name+' · '+s.progression.length+' bars';
}
function sessionChordNames(s){
 // Match the app's chord name spelling without mutating the active session.
 const names=[1,3,5,8,10].includes(s.key)?flats:sharps;
 return s.progression.map(c=>{
  if(Number.isInteger(c.degree)){
   const letters=['C','D','E','F','G','A','B'],natural=[0,2,4,5,7,9,11],i=(letters.indexOf(notes[s.key][0])+c.degree)%7,diff=pc(s.key+c.offset-natural[i]);
   if(diff<=2||diff>=10)return letters[i]+(diff<=2?'♯'.repeat(diff):'♭'.repeat(12-diff))+c.q;
  }
  return names[pc(s.key+c.offset)]+c.q;
 }).join(' · ');
}
function renderSessions(){
 const summary=$('sessionSummary');summary.replaceChildren(sessionText('strong','',sessionSnapshotSummary(captureSession())));
 summary.append(sessionText('p','session-chords',sessionChordNames(captureSession())));
 $('sessionCount').textContent=savedSessions.length+' saved';
 $('exportSessions').disabled=!savedSessions.length;
 const list=$('sessionList');list.replaceChildren();
 if(!savedSessions.length){list.append(sessionText('p','session-empty','No session presets yet. Save your current setup above.'));return}
 savedSessions.forEach((preset,i)=>{
  const row=sessionText('article','session-entry',''),info=sessionText('div','session-info','');
  info.append(sessionText('strong','session-name',preset.name),sessionText('p','session-detail',sessionSnapshotSummary(preset.snapshot)),sessionText('p','session-chords',sessionChordNames(preset.snapshot)));
  const actions=sessionText('div','session-entry-actions','');
  const load=sessionText('button','tap session-load','Load');load.type='button';load.setAttribute('aria-label','Load '+preset.name);
  load.onclick=()=>{try{restoreSession(preset.snapshot);sessionDialog.close()}catch(e){sessionMessage('Could not load preset: '+e.message,true)}};
  const update=sessionText('button','tap','Update');update.type='button';update.setAttribute('aria-label','Update '+preset.name);
  update.onclick=()=>{if(!confirm('Replace “'+preset.name+'” with the current session?'))return;const next=savedSessions.slice();next[i]={name:preset.name,snapshot:captureSession()};if(persistSessions(next)){renderSessions();sessionMessage('Updated '+preset.name)}};
  const remove=sessionText('button','tap session-delete','Delete');remove.type='button';remove.setAttribute('aria-label','Delete '+preset.name);
  remove.onclick=()=>{if(!confirm('Delete “'+preset.name+'”?'))return;if(persistSessions(savedSessions.filter((_,j)=>i!==j))){renderSessions();sessionMessage('Deleted '+preset.name)}};
  actions.append(load,update,remove);row.append(info,actions);list.append(row);
 });
}
$('openSessions').onclick=()=>{renderSessions();sessionMessage(sessionStorageError,!!sessionStorageError);sessionDialog.showModal()};
$('closeSessions').onclick=()=>sessionDialog.close();
sessionDialog.addEventListener('close',()=>$('openSessions').focus({preventScroll:true}));
$('sessionForm').onsubmit=e=>{
 e.preventDefault();try{
  const name=normalizeSessionName($('sessionName').value);
  sessionAssert(!savedSessions.some(p=>sessionNameKey(p.name)===sessionNameKey(name)),'That preset name already exists. Use Update to replace it.');
  sessionAssert(savedSessions.length<SESSION_LIMIT,'Maximum '+SESSION_LIMIT+' saved sessions reached.');
  if(persistSessions([...savedSessions,{name,snapshot:captureSession()}])){$('sessionName').value='';renderSessions();sessionMessage('Saved '+name)}
 }catch(e){sessionMessage(e.message,true)}
};
$('exportSessions').onclick=()=>{
 if(!savedSessions.length)return;
 const blob=new Blob([JSON.stringify(sessionDocument(savedSessions),null,2)+'\n'],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='jammate-session-presets-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),30000);sessionMessage('Session presets exported.');
};
$('importSessions').onclick=()=>$('sessionFile').click();
$('sessionFile').onchange=async e=>{
 const input=e.target,file=input.files?.[0];if(!file)return;
 try{
  sessionAssert(file.size<=SESSION_FILE_LIMIT,'JSON file is too large (maximum 1 MB).');
  const incoming=parseSessionDocument(JSON.parse(await file.text()));
  const merged=mergeSessions(savedSessions,incoming);
  if(merged.added&&!persistSessions(merged.next))return;
  renderSessions();sessionMessage('Imported '+merged.added+' preset'+(merged.added===1?'':'s')+(merged.renamed?' · '+merged.renamed+' renamed':'')+(merged.skipped?' · '+merged.skipped+' identical skipped':'')+'.');
 }catch(e){sessionMessage('Import rejected: '+e.message+' No session presets changed.',true)}
 finally{input.value=''}
};
