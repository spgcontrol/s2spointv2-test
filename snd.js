/* ═══════════ Aspery · Sonidos (identidad Marimba) ═══════════
   Sintetizado con Web Audio (sin archivos, ~0 KB). Respeta silencio
   del usuario (localStorage s2s_snd) y el modo silencio del equipo.   */
var _AC=null,_SMASTER=null,_SREV=null;
function _sndOn(){ try{ return localStorage.getItem('s2s_snd')!=='0'; }catch(e){ return true; } }
function _sndSet(on){ try{ localStorage.setItem('s2s_snd', on?'1':'0'); }catch(e){} }
function _sndInit(){
  if(_AC) return _AC;
  try{
    _AC=new (window.AudioContext||window.webkitAudioContext)();
    _SMASTER=_AC.createGain(); _SMASTER.gain.value=0.7;
    var comp=_AC.createDynamicsCompressor(); _SMASTER.connect(comp); comp.connect(_AC.destination);
    var len=Math.floor(_AC.sampleRate*1.1), buf=_AC.createBuffer(2,len,_AC.sampleRate);
    for(var ch=0;ch<2;ch++){ var d=buf.getChannelData(ch); for(var i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6); }
    _SREV=_AC.createConvolver(); _SREV.buffer=buf;
    var rg=_AC.createGain(); rg.gain.value=0.33; _SREV.connect(rg); rg.connect(_SMASTER);
  }catch(e){ _AC=null; }
  return _AC;
}
function _sTone(freq,t0,dur,gain,wet){
  var o=_AC.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(freq,t0);
  var g=_AC.createGain();
  g.gain.setValueAtTime(0.0001,t0);
  g.gain.exponentialRampToValueAtTime(gain,t0+0.004);
  g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  o.connect(g); g.connect(_SMASTER);
  if(wet){ var w=_AC.createGain(); w.gain.value=wet; g.connect(w); w.connect(_SREV); }
  o.start(t0); o.stop(t0+dur+0.05);
}
function _sNoise(t0,dur,gain,freq){
  var len=Math.max(1,Math.floor(_AC.sampleRate*dur)), buf=_AC.createBuffer(1,len,_AC.sampleRate);
  var d=buf.getChannelData(0); for(var i=0;i<len;i++) d[i]=Math.random()*2-1;
  var s=_AC.createBufferSource(); s.buffer=buf;
  var f=_AC.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq; f.Q.value=0.8;
  var g=_AC.createGain(); g.gain.setValueAtTime(gain,t0); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  s.connect(f); f.connect(g); g.connect(_SMASTER);
  s.start(t0); s.stop(t0+dur+0.02);
}
/* marimba = fundamental + armónico de octava corto */
function _sMar(freq,t0,dur,gain,wet){ _sTone(freq,t0,dur,gain,wet); _sTone(freq*2,t0,dur*0.4,gain*0.26,0); }
var _SN={C5:523.25,E5:659.25,G5:783.99,A5:880,C6:1046.5,G6:1567.98,G4:392,E4:329.63};
function snd(ev){
  if(!_sndOn()) return;
  if(!_sndInit()) return;
  if(_AC.state==='suspended'){ try{_AC.resume();}catch(e){} }
  var t=_AC.currentTime;
  try{
    if(ev==='start'){ [_SN.C5,_SN.G5,_SN.E5,_SN.C6,_SN.G6].forEach(function(f,i){ _sMar(f,t+i*0.12,0.6,0.3,0.25); }); }
    else if(ev==='success'){ [_SN.E5,_SN.A5].forEach(function(f,i){ _sMar(f,t+i*0.1,0.5,0.32,0.2); }); }
    else if(ev==='neutral'){ [_SN.G4,_SN.E4].forEach(function(f,i){ _sMar(f,t+i*0.12,0.5,0.3,0.15); }); }
    else if(ev==='photo'){ _sNoise(t,0.05,0.28,3000); _sTone(_SN.C6,t,0.2,0.14,0); }
    else if(ev==='error'){ [233,185].forEach(function(f,i){ _sTone(f,t+i*0.16,0.4,0.3,0); }); }
    else if(ev==='tap'){ _sTone(_SN.G5,t,0.1,0.16,0); }
  }catch(e){}
}
/* interruptor de silencio (en el header) */
function _sndRefreshBtns(){ var on=_sndOn(); try{ document.querySelectorAll('.snd-btn').forEach(function(b){ b.textContent=on?'🔊':'🔇'; }); }catch(e){} }
function toggleSnd(){ var on=!_sndOn(); _sndSet(on); _sndRefreshBtns(); if(on){ _sndInit(); if(_AC&&_AC.state==='suspended'){try{_AC.resume();}catch(e){}} snd('tap'); } }
/* tap sutil en CADA boton (promotor + mercaderista) + desbloqueo de autoplay */
document.addEventListener('pointerdown', function(e){
  try{
    _sndInit(); if(_AC&&_AC.state==='suspended'){ try{_AC.resume();}catch(_e){} }
    var b = e.target && e.target.closest ? e.target.closest('button,[onclick],[role=button]') : null;
    if(b && !b.hasAttribute('data-nosnd')) snd('tap');
  }catch(_e){}
}, {passive:true});
try{ _sndRefreshBtns(); }catch(e){}
