const $=id=>document.getElementById(id);
const S={ratio:'16:9',res:1080,frame:'phone',bgType:'gradient',bgBlur:0,bgDim:0,bg1:'#6d5dfc',bg2:'#ff6ca8',angle:135,pad:6,radius:12,shadow:40,start:0,end:0,origVol:100,origMute:false,musicVol:80,musicOff:0,fadeIn:0,fadeOut:0,musicMute:false,loopM:false,fit:'cover',duck:true,duckAmt:60};
const cv=$('cv'),g=cv.getContext('2d'),v=document.createElement('video');v.playsInline=true;v.preload='auto';
const say=(t,e)=>{$('msg').textContent=t;$('msg').className=e?'err':''};
const sec=t=>t.toFixed(2)+' s';
let ctx,vSrc,origGain,mFade,mDuck,master,limiter,anOut,anOrig,recDest,mBuf,mSrc,vUrl,exporting=false,cancelled=false,rec;
const ctl={};
function field(host,label,k,o){
 const w=document.createElement('label');w.className='f';const s=document.createElement('span');s.textContent=label;w.append(s);let i;
 if(o.sel){i=document.createElement('select');o.sel.forEach(([a,b])=>i.add(new Option(b,a)));i.value=S[k]}
 else{i=document.createElement('input');i.type=o.t||'range';if(i.type==='checkbox')i.checked=S[k];else{i.value=S[k];if(i.type==='range'){i.min=o.min;i.max=o.max;i.step=o.step||1}}}
 const out=document.createElement('output');const show=()=>out.textContent=o.fmt?o.fmt(S[k]):'';
 i.addEventListener('input',()=>{S[k]=i.type==='checkbox'?i.checked:(o.n||i.type==='range')?+i.value:i.value;show();o.on&&o.on(S[k])});
 show();w.append(i,out);host.append(w);ctl[k]=i;return i}
function setCanvas(){const [a,b]=S.ratio.split(':').map(Number);let W,H;if(a>=b){H=S.res;W=Math.round(S.res*a/b)}else{W=S.res;H=Math.round(S.res*b/a)}cv.width=W&~1;cv.height=H&~1}
const L=$('left'),R=$('right'),px=t=>t+' %';
field(L,'Proporción / plataforma','ratio',{sel:[['9:16','TikTok · Reels · Shorts · Stories (9:16)'],['4:5','Instagram feed (4:5)'],['1:1','Cuadrado · Instagram/LinkedIn (1:1)'],['16:9','YouTube · horizontal (16:9)'],['4:3','4:3'],['3:4','3:4'],['2:3','Pinterest (2:3)']],on:setCanvas});
field(L,'Resolución (lado corto)','res',{sel:[[720,'720p'],[1080,'1080p']],n:1,on:setCanvas});
field(L,'Marco','frame',{sel:[['none','Sin marco'],['browser','Navegador'],['phone','iPhone'],['laptop','Portátil']]});
field(L,'Ajuste del vídeo al marco','fit',{sel:[['cover','Rellenar (recorta)'],['contain','Ajustar (con barras)']]});
field(L,'Tipo de fondo','bgType',{sel:[['gradient','Degradado'],['solid','Color sólido'],['image','Imagen']]});
L.insertAdjacentHTML('beforeend','<div id="sw" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:9px"></div><label class="btn" for="bf" tabindex="0" style="display:block;text-align:center;margin-bottom:9px">Subir imagen de fondo</label><input id="bf" type="file" accept="image/*" hidden>');
field(L,'Color 1','bg1',{t:'color'});field(L,'Color 2','bg2',{t:'color'});
field(L,'Desenfoque del fondo','bgBlur',{min:0,max:40});field(L,'Oscurecer fondo','bgDim',{min:0,max:80,fmt:px});
[['#6d5dfc','#ff6ca8'],['#0f172a','#334155'],['#f97316','#facc15'],['#10b981','#06b6d4'],['#111111','#111111'],['#ffffff','#e5e7eb'],['#ec4899','#8b5cf6'],['#2563eb','#22d3ee']].forEach(([a,b])=>{const e=document.createElement('button');e.style.cssText='width:26px;height:26px;padding:0;border-radius:50%;background:linear-gradient(135deg,'+a+','+b+')';e.title='Preset de fondo';e.setAttribute('aria-label','Preset de fondo');e.onclick=()=>{S.bg1=a;S.bg2=b;ctl.bg1.value=a;ctl.bg2.value=b;S.bgType=a===b?'solid':'gradient';ctl.bgType.value=S.bgType};$('sw').append(e)});
let bgImg=null;
const GR=[['#6d5dfc','#ff6ca8'],['#0f172a','#334155'],['#f97316','#facc15'],['#10b981','#06b6d4'],['#ec4899','#8b5cf6'],['#2563eb','#22d3ee'],['#f43f5e','#fb923c'],['#1e1b4b','#7c3aed'],['#0ea5e9','#6366f1'],['#fde047','#f97316'],['#84cc16','#14b8a6'],['#f472b6','#fb7185'],['#111827','#6b7280'],['#a78bfa','#f0abfc'],['#0b132b','#1c7ed6']],SO=['#ffffff','#f4f4f5','#d4d4d8','#71717a','#111111','#0f172a','#1e3a8a','#2563eb','#0ea5e9','#06b6d4','#10b981','#84cc16','#facc15','#f59e0b','#f97316','#ef4444','#ec4899','#d946ef','#8b5cf6','#6d5dfc','#7f1d1d','#14532d','#fef3c7','#fce7f3'],bfl=document.querySelector('label[for=bf]');
const syncC=()=>{ctl.bg1.value=S.bg1;ctl.bg2.value=S.bg2};
function bgUI(){const m=S.bgType,sw=$('sw');sw.innerHTML='';
 const mk=(css,fn,t)=>{const e=document.createElement('button');e.style.cssText='width:28px;height:28px;padding:0;border-radius:50%;border:2px solid var(--ln);background:'+css;e.title=t;e.setAttribute('aria-label',t);e.onclick=()=>{fn();syncC()};sw.append(e)};
 if(m==='gradient')GR.forEach(([a,b])=>mk('linear-gradient(135deg,'+a+','+b+')',()=>{S.bg1=a;S.bg2=b},'Degradado'));
 if(m==='solid')SO.forEach(c=>mk(c,()=>{S.bg1=c},'Color sólido'));
 const h=(k,x)=>{ctl[k].parentElement.hidden=!x};
 h('bg1',m!=='image');h('bg2',m==='gradient');h('angle',m==='gradient');h('bgBlur',m==='image');h('bgDim',m==='image');sw.hidden=m==='image';bfl.hidden=m!=='image'}
ctl.bgType.addEventListener('input',bgUI);queueMicrotask(bgUI);
$('bf').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(!f.type.startsWith('image/'))return say('Archivo no compatible: no es una imagen.',1);const im=new Image();im.onload=()=>{bgImg=im;S.bgType='image';ctl.bgType.value='image';say('Imagen de fondo aplicada.')};im.onerror=()=>say('No se pudo leer la imagen.',1);im.src=URL.createObjectURL(f)};
field(L,'Ángulo del degradado','angle',{min:0,max:360,fmt:t=>t+'°'});
field(L,'Margen','pad',{min:0,max:30,fmt:px});field(L,'Radio de esquinas','radius',{min:0,max:40});
field(L,'Sombra','shadow',{min:0,max:100});
$('left').insertAdjacentHTML('beforeend','<button id="rs">Restablecer composición</button>');
$('rs').onclick=()=>{Object.assign(S,{ratio:'16:9',res:1080,frame:'phone',bgType:'gradient',bgBlur:0,bgDim:0,bg1:'#6d5dfc',bg2:'#ff6ca8',angle:135,pad:6,radius:12,shadow:40});['ratio','res','frame','bgType','bgBlur','bgDim','bg1','bg2','angle','pad','radius','shadow'].forEach(k=>{ctl[k].value=S[k];ctl[k].dispatchEvent(new Event('input'))})};

/* ---------- Audio ---------- */
function initAudio(){if(ctx)return;ctx=new AudioContext();vSrc=ctx.createMediaElementSource(v);origGain=ctx.createGain();mFade=ctx.createGain();mDuck=ctx.createGain();master=ctx.createGain();limiter=ctx.createDynamicsCompressor();anOut=ctx.createAnalyser();anOrig=ctx.createAnalyser();recDest=ctx.createMediaStreamDestination();
 vSrc.connect(origGain);origGain.connect(master);origGain.connect(anOrig);mFade.connect(mDuck);mDuck.connect(master);master.connect(limiter);limiter.connect(anOut);limiter.connect(ctx.destination);limiter.connect(recDest);applyGains()}
function applyGains(){if(ctx)origGain.gain.value=S.origMute?0:S.origVol/100}
const rms=a=>{const d=new Float32Array(a.fftSize);a.getFloatTimeDomainData(d);let s=0;for(const x of d)s+=x*x;return Math.sqrt(s/d.length)};
field(R,'Volumen original (0–200 %)','origVol',{min:0,max:200,fmt:px,on:applyGains});
field(R,'Silenciar original','origMute',{t:'checkbox',on:applyGains});
R.insertAdjacentHTML('beforeend','<label class="btn" for="af" tabindex="0" style="display:block;text-align:center;margin:6px 0">Importar música (MP3, WAV, M4A, OGG…)</label><input id="af" type="file" accept="audio/*" hidden><div id="an" class="note">Sin música.</div><button id="rm" hidden style="margin-top:6px">Quitar música</button><div style="height:10px"></div>');
const rs=()=>{if(!v.paused)startMusic()};
field(R,'Volumen música','musicVol',{min:0,max:150,fmt:px,on:rs});
field(R,'Inicio de la música (s desde el inicio del clip)','musicOff',{min:0,max:60,step:.1,fmt:sec,on:()=>{rs();tlUpdate()}});
field(R,'Fundido de entrada','fadeIn',{min:0,max:10,step:.1,fmt:sec,on:rs});
field(R,'Fundido de salida','fadeOut',{min:0,max:10,step:.1,fmt:sec,on:rs});
field(R,'Silenciar música','musicMute',{t:'checkbox',on:()=>{S.musicMute?stopMusic():rs()}});
field(R,'Repetir música hasta el final','loopM',{t:'checkbox',on:rs});field(R,'Bajar música si hay audio original','duck',{t:'checkbox'});
field(R,'Intensidad de la reducción','duckAmt',{min:0,max:90,fmt:px});
R.insertAdjacentHTML('beforeend','<h2 style="margin-top:12px">Nivel de salida</h2><div class="meter"><div id="mt"></div></div><p class="note">Limitador activo en la mezcla. Los fundidos se aplican a la música; el audio original admite volumen y silencio.</p>');
$('af').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 if(!f.type.startsWith('audio/')&&!/\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(f.name))return say('Archivo no compatible: no parece un audio.',1);
 try{initAudio();mBuf=await ctx.decodeAudioData(await f.arrayBuffer());$('an').textContent=f.name+' · '+sec(mBuf.duration);$('rm').hidden=false;$('mb').style.display='block';$('mb').textContent='♪ '+f.name;ctl.musicOff.max=Math.max(0,S.end-S.start);say('Música importada.');tlUpdate();rs()}
 catch(err){mBuf=null;say('No se pudo decodificar el audio (archivo dañado o códec no compatible en este navegador).',1)}};
$('rm').onclick=()=>{stopMusic();mBuf=null;$('an').textContent='Sin música.';$('rm').hidden=true;$('mb').style.display='none'};
function stopMusic(){if(mSrc){try{mSrc.stop()}catch(e){}mSrc.disconnect();mSrc=null}}
function startMusic(){stopMusic();if(!ctx||!mBuf||S.musicMute)return;
 const now=ctx.currentTime,len=S.end-S.start,rel=v.currentTime-S.start,cs=now+(S.musicOff-rel),end=S.loopM?now+(len-rel):Math.min(cs+mBuf.duration,now+(len-rel));if(end<=now)return;
 const off=S.loopM?Math.max(0,rel-S.musicOff)%mBuf.duration:Math.max(0,rel-S.musicOff),when=Math.max(now,cs),vol=S.musicVol/100,fi=S.fadeIn,fo=S.fadeOut;
 const val=T=>{let x=vol;if(fi>0&&T<cs+fi)x*=Math.max(0,(T-cs)/fi);if(fo>0&&T>end-fo)x*=Math.max(0,(end-T)/fo);return x};
 const p=mFade.gain;p.cancelScheduledValues(0);p.setValueAtTime(val(now),now);[cs,cs+fi,end-fo,end].filter(t=>t>now).sort((a,b)=>a-b).forEach(t=>p.linearRampToValueAtTime(val(t),t));
 mSrc=ctx.createBufferSource();mSrc.buffer=mBuf;mSrc.loop=S.loopM;mSrc.connect(mFade);mSrc.start(when,off);mSrc.stop(end)}

/* ---------- Vídeo ---------- */
const tS=field($('trim'),'Recorte: inicio','start',{min:0,max:1,step:.01,fmt:sec,on:trimChg});
const tE=field($('trim'),'Recorte: final','end',{min:0,max:1,step:.01,fmt:sec,on:trimChg});
function trimChg(){if(S.end-S.start<.1){S.end=Math.min(v.duration,S.start+.1);tE.value=S.end}
 if(v.currentTime<S.start||v.currentTime>S.end)v.currentTime=S.start;$('sk').max=S.end-S.start;ctl.musicOff.max=S.end-S.start;tlUpdate()}
$('vf').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 if(!f.type.startsWith('video/')){return say('Archivo no compatible: “'+f.name+'” no es un vídeo.',1)}
 pause();if(vUrl)URL.revokeObjectURL(vUrl);vUrl=URL.createObjectURL(f);v.src=vUrl;say('Cargando '+f.name+'…')};
v.onerror=()=>say('El navegador no puede decodificar este vídeo (archivo dañado o códec no compatible).',1);
v.onloadedmetadata=()=>{S.start=0;S.end=v.duration;[tS,tE].forEach(i=>{i.max=v.duration});tS.value=0;tE.value=v.duration;tS.dispatchEvent(new Event('input'));tE.dispatchEvent(new Event('input'));
 $('sk').max=v.duration;$('pp').disabled=$('ex').disabled=false;$('vb').textContent='Vídeo · '+v.videoWidth+'×'+v.videoHeight;say('Vídeo cargado: '+v.videoWidth+'×'+v.videoHeight+', '+sec(v.duration)+'.');v.currentTime=0}
async function play(){if(!v.src)return;initAudio();await ctx.resume();if(v.currentTime>=S.end-.05||v.currentTime<S.start)v.currentTime=S.start;await v.play();startMusic();$('pp').textContent='⏸ Pausa'}
function pause(){v.pause();stopMusic();$('pp').textContent='▶ Reproducir'}
$('pp').onclick=()=>v.paused?play():pause();
$('sk').oninput=e=>{v.currentTime=S.start+ +e.target.value;if(!v.paused)startMusic()};
$('tl').onclick=e=>{if(!v.src)return;const r=$('tl').getBoundingClientRect(),x=Math.min(1,Math.max(0,(e.clientX-r.left-6)/(r.width-12)));v.currentTime=S.start+x*(S.end-S.start);if(!v.paused)startMusic()};
function tlUpdate(){const len=Math.max(.01,S.end-S.start),m=$('mb');m.style.left=Math.min(100,S.musicOff/len*100)+'%';m.style.width=mBuf?Math.max(0,Math.min(mBuf.duration,len-S.musicOff)/len*100)+'%':'0'}


/* ---------- Composición ---------- */
function rr(x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));g.beginPath();g.roundRect(x,y,w,h,r)}
function draw(){const W=cv.width,H=cv.height,m=Math.min(W,H);g.clearRect(0,0,W,H);
 const a=S.angle*Math.PI/180,cx=W/2,cy=H/2,r=Math.hypot(W,H)/2,gr=g.createLinearGradient(cx-Math.cos(a)*r,cy-Math.sin(a)*r,cx+Math.cos(a)*r,cy+Math.sin(a)*r);gr.addColorStop(0,S.bg1);gr.addColorStop(1,S.bg2);g.fillStyle=S.bgType==='image'?'#15171d':S.bgType==='solid'?S.bg1:gr;g.fillRect(0,0,W,H);
 if(S.bgType==='image'&&bgImg){const k=Math.max(W/bgImg.width,H/bgImg.height),bw=bgImg.width*k,bh=bgImg.height*k,bl=S.bgBlur*W/1280;g.save();g.filter='blur('+bl+'px)';g.drawImage(bgImg,(W-bw)/2-bl*2,(H-bh)/2-bl*2,bw+bl*4,bh+bl*4);g.restore()}
 if(S.bgDim){g.fillStyle='rgba(0,0,0,'+S.bgDim/100+')';g.fillRect(0,0,W,H)}

 const p=S.pad/100*m,F=S.frame,top=F==='browser'?m*.06:0,bz=F==='phone'?m*.022:F==='laptop'?m*.022:F==='browser'?m*.008:0,base=F==='laptop'?m*.035:0,rad1=S.radius*W/1280;
 const aw=W-2*p-2*bz,ah=H-2*p-top-2*bz-base,has=!!v.videoWidth,vr=F==='phone'?393/852:F==='none'?(has?v.videoWidth/v.videoHeight:16/9):16/10,sw=Math.min(aw,ah*vr),sh=sw/vr,dw=sw+2*bz,dh=sh+top+2*bz+base,dx=(W-dw)/2,dy=(H-dh)/2,rad=F==='phone'?Math.min(sw,sh)*S.radius/100:rad1;
 g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=S.shadow*W/1280*1.2;g.shadowOffsetY=S.shadow*W/1280*.3;g.fillStyle=F==='browser'?'#1e2128':'#0b0b0d';rr(dx,dy,dw,dh-base,F==='none'?rad:rad+bz);g.fill();g.restore();
 if(F==='browser'){['#ff5f57','#febc2e','#28c840'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(dx+top*.6+i*top*.5,dy+top/2,top*.14,0,7);g.fill()})}
 if(F==='laptop'){g.fillStyle='#c9ccd3';rr(dx-dw*.04,dy+dh-base,dw*1.08,base*.7,base*.35);g.fill()}
 g.save();rr(dx+bz,dy+top+bz,sw,sh,rad);g.clip();if(has){const vw=v.videoWidth,vh=v.videoHeight,ra=sw/sh,x0=dx+bz,y0=dy+top+bz;if(S.fit==='cover'){let cw=vw,ch=vh;if(vw/vh>ra)cw=vh*ra;else ch=vw/ra;g.drawImage(v,(vw-cw)/2,(vh-ch)/2,cw,ch,x0,y0,sw,sh)}else{g.fillStyle='#000';g.fillRect(x0,y0,sw,sh);const k=Math.min(sw/vw,sh/vh);g.drawImage(v,x0+(sw-vw*k)/2,y0+(sh-vh*k)/2,vw*k,vh*k)}}else{g.fillStyle='#14161c';g.fillRect(dx+bz,dy+top+bz,sw,sh);g.fillStyle='#8b93a5';g.font=Math.round(sw*.06)+'px system-ui,sans-serif';g.textAlign='center';g.fillText('Tu vídeo aquí',dx+dw/2,dy+top+bz+sh/2)}g.restore();
 if(F==='phone'){g.strokeStyle='#5a5a62';g.lineWidth=Math.max(2,m*.004);rr(dx,dy,dw,dh,rad+bz);g.stroke();g.fillStyle='#2b2b30';[[.16,.05],[.23,.08],[.33,.08]].forEach(([y,h])=>{rr(dx-bz*.4,dy+dh*y,bz*.4,dh*h,3);g.fill()});rr(dx+dw,dy+dh*.27,bz*.4,dh*.12,3);g.fill()}
 if(F==='phone'&&sh>sw){g.fillStyle='#000';rr(dx+dw/2-sw*.16,dy+bz+sh*.014,sw*.32,sh*.04,99);g.fill()}}
function loop(){draw();const len=S.end-S.start,rel=v.currentTime-S.start;
 $('tm').textContent=sec(Math.max(0,rel))+' / '+sec(len||0);if(!v.paused||document.activeElement!==$('sk'))$('sk').value=Math.max(0,rel);
 const tl=$('tl').clientWidth-12;$('ph').style.left=(6+Math.min(1,Math.max(0,rel/(len||1)))*tl)+'px';
 if(ctx){const o=rms(anOrig);if(!v.paused||exporting)mDuck.gain.setTargetAtTime(S.duck&&!S.origMute&&o>.02?1-S.duckAmt/100:1,ctx.currentTime,.25);$('mt').style.width=Math.min(100,rms(anOut)*220)+'%'}
 if(!v.paused&&v.currentTime>=S.end-.02){exporting?finish():pause()}
 if(exporting)$('ex').textContent='Grabando '+Math.round(Math.min(1,rel/len)*100)+' %';
 requestAnimationFrame(loop)}
setCanvas();loop();

/* ---------- Exportación ---------- */
function pickMime(){return['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t))}
let chunks=[],mime='';
$('ex').onclick=async()=>{
 if(!window.MediaRecorder||!cv.captureStream)return say('Este navegador no admite MediaRecorder; no se puede exportar.',1);
 const fv=$('fm').value;if(fv==='png'){try{saveH=await askSave('screenframe.png','image/png')}catch(e){return say('Exportación cancelada: no elegiste dónde guardar.')}cv.toBlob(b=>{showResult(b,'screenframe.png')});return}
 mime=fv;if(!mime)return say('Ningún formato de salida compatible en este navegador.',1);try{saveH=await askSave('screenframe.'+(mime.startsWith('video/mp4')?'mp4':'webm'),mime.split(';')[0])}catch(e){return say('Exportación cancelada: no elegiste dónde guardar.')}
 try{pause();initAudio();await ctx.resume();v.currentTime=S.start;await new Promise(r=>{v.onseeked=r;setTimeout(r,500)});v.onseeked=null;
  const st=cv.captureStream(30),hasAudio=!S.origMute||tracks.some(t=>!t.musicMute);
  if(hasAudio)recDest.stream.getAudioTracks().forEach(t=>st.addTrack(t));
  $('res')&&$('res').remove();chunks=[];cancelled=false;rec=new MediaRecorder(st,{mimeType:mime,videoBitsPerSecond:8e6});
  rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);rec.onerror=()=>{exporting=false;say('Error durante la grabación.',1)};
  rec.onstop=()=>{exporting=false;$('ex').textContent='Exportar';$('cx').hidden=true;$('ex').disabled=false;
   if(cancelled){saveH=null;return say('Exportación cancelada.')}
   const ext=mime.startsWith('video/mp4')?'mp4':'webm';showResult(new Blob(chunks,{type:mime.split(';')[0]}),'screenframe.'+ext);
   say('Exportado como '+ext.toUpperCase()+(hasAudio?' con audio.':' sin pista de audio.')+(ext==='webm'?' (este navegador no genera MP4).':''))};
  exporting=true;$('ex').disabled=true;$('cx').hidden=false;say('Exportando en tiempo real: no cambies de pestaña hasta terminar.');rec.start(250);await play()}
 catch(err){exporting=false;$('ex').disabled=false;$('cx').hidden=true;say('No se pudo exportar: '+err.message,1)}};
function finish(){pause();if(rec&&rec.state!=='inactive')rec.stop()}
$('cx').onclick=()=>{cancelled=true;finish()};
/* ---- Tema, gotero, formatos y biblioteca ---- */
const TH={Oscuro:['#0f1115','#171a21','#262b36','#e8eaf0','#8b93a5','#222735','dark'],Claro:['#f3f4f8','#ffffff','#dde0ea','#161922','#5d6578','#eceef5','light'],Medianoche:['#080b1a','#0e1330','#1f2a5a','#e6eaff','#8a96d6','#18204a','dark'],Bosque:['#0d1a14','#12261d','#1f4033','#e3f4ea','#85b59b','#1a3328','dark'],Rosa:['#fff1f5','#ffffff','#f6d3de','#3a1424','#8a5468','#fde4ec','light'],Grafito:['#1c1c1e','#2c2c2e','#3a3a3c','#f2f2f7','#98989f','#3a3a3c','dark']};
function theme(n,ac){const t=TH[n];if(!t)return;const s=document.documentElement.style;['--bg','--pn','--ln','--tx','--mu','--bt'].forEach((k,i)=>s.setProperty(k,t[i]));s.setProperty('color-scheme',t[6]);s.setProperty('--ac',ac);try{localStorage.setItem('sf-th',JSON.stringify([n,ac]))}catch(e){}}
Object.keys(TH).forEach(n=>$('tn').add(new Option('Tema: '+n,n)));
let sv=null;try{sv=JSON.parse(localStorage.getItem('sf-th'))}catch(e){}
if(sv&&TH[sv[0]]){$('tn').value=sv[0];if(sv[1])$('ac').value=sv[1]}else $('tn').value=matchMedia('(prefers-color-scheme: light)').matches?'Claro':'Oscuro';
const ap=()=>theme($('tn').value,$('ac').value);$('tn').onchange=$('ac').oninput=ap;ap();
[['video/mp4;codecs=avc1.42E01E,mp4a.40.2','MP4 · H.264'],['video/mp4','MP4'],['video/webm;codecs=vp9,opus','WebM · VP9'],['video/webm;codecs=vp8,opus','WebM · VP8'],['video/webm;codecs=av1,opus','WebM · AV1']].filter(([m])=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m)).forEach(([m,t])=>$('fm').add(new Option('Exportar: '+t,m)));$('fm').add(new Option('Exportar: PNG (fotograma)','png'));
$('sw').insertAdjacentHTML('afterend','<div id="ey" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:9px"><button id="e1">Gotero: color 1</button><button id="e2">Gotero: color 2</button></div>');
const eye=k=>async()=>{try{const r=await new EyeDropper().open();S[k]=r.sRGBHex;syncC()}catch(e){}};$('e1').onclick=eye('bg1');$('e2').onclick=eye('bg2');
const eyeUI=()=>{$('ey').hidden=!window.EyeDropper||S.bgType==='image';$('e2').hidden=S.bgType!=='gradient'};ctl.bgType.addEventListener('input',eyeUI);queueMicrotask(eyeUI);
function setMusic(buf,name){initAudio();mBuf=buf;$('an').textContent=name+' · '+sec(buf.duration);$('rm').hidden=false;$('mb').style.display='block';$('mb').textContent='♪ '+name;ctl.musicOff.max=Math.max(0,S.end-S.start);tlUpdate();rs()}
const LIB=[{n:'Lo-fi Tarde',c:'Lo-fi',bpm:78,w:'triangle',r:220,sc:[0,2,3,5,7,8,10],k:1,h:1},{n:'Neon Drive',c:'Electrónica',bpm:124,w:'sawtooth',r:110,sc:[0,2,3,5,7,8,10],k:1,h:1,f:1},{n:'Aurora',c:'Ambiental',bpm:60,w:'sine',r:196,sc:[0,2,4,7,9],pad:1},{n:'Horizonte',c:'Cinematográfica',bpm:84,w:'sawtooth',r:98,sc:[0,2,3,5,7,8,10],k:1,pad:1,f:1},{n:'Sunny Day',c:'Pop',bpm:110,w:'square',r:262,sc:[0,2,4,5,7,9,11],k:1,h:1,f:1},{n:'Boost',c:'Energética',bpm:142,w:'sawtooth',r:130,sc:[0,3,5,7,10],k:1,h:1,f:1},{n:'Whoosh',c:'Efecto',fx:'whoosh',d:1},{n:'Pop',c:'Efecto',fx:'pop',d:.3},{n:'Ding',c:'Efecto',fx:'ding',d:1.8},{n:'Boom',c:'Efecto',fx:'boom',d:1.5}];
async function build(p){const sr=44100,spb=60/(p.bpm||60),dur=p.fx?p.d:32*spb,o=new OfflineAudioContext(2,Math.ceil(sr*dur),sr),mg=o.createGain();mg.gain.value=.5;mg.connect(o.destination);
 const nz=()=>{const b=o.createBuffer(1,sr,sr),d=b.getChannelData(0);for(let i=0;i<sr;i++)d[i]=Math.random()*2-1;const s=o.createBufferSource();s.buffer=b;return s};
 const tone=(t,f,d,w,v,to)=>{const s=o.createOscillator(),e=o.createGain();s.type=w;s.frequency.setValueAtTime(f,t);if(to)s.frequency.exponentialRampToValueAtTime(to,t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+Math.min(.02,d/4));e.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(e);e.connect(mg);s.start(t);s.stop(t+d)};
 if(p.fx==='pop')tone(0,600,.25,'sine',.9,150);
 else if(p.fx==='boom')tone(0,120,1.5,'sine',1,30);
 else if(p.fx==='ding'){tone(0,880,1.8,'sine',.6);tone(0,1760,1.2,'sine',.25);tone(0,2640,.8,'sine',.1)}
 else if(p.fx==='whoosh'){const s=nz(),f=o.createBiquadFilter(),e=o.createGain();f.type='bandpass';f.frequency.setValueAtTime(300,0);f.frequency.exponentialRampToValueAtTime(4000,.9);e.gain.setValueAtTime(.001,0);e.gain.linearRampToValueAtTime(1,.4);e.gain.linearRampToValueAtTime(.001,.98);s.connect(f);f.connect(e);e.connect(mg);s.start(0)}
 else{const n=p.sc.length,f=(i,x=0)=>p.r*2**((p.sc[i%n]+12*x)/12);for(let b=0;b<8;b++){const d=[0,5,3,4][b%4],t0=b*4*spb;if(p.pad)[0,2,4].forEach(k=>tone(t0,f(d+k),4*spb,'sine',.12));for(let s=0;s<8;s++){const t=t0+s*spb/2;tone(t,f(d+(s%4)*2,s%2),spb*.45,p.w,p.f?.1:.14);if(s%4===0)tone(t,f(d)/2,spb*1.8,'sine',.45);if(p.k&&s%2===0)tone(t,140,.22,'sine',.8,45);if(p.h&&s%2===1){const h=nz(),hp=o.createBiquadFilter(),e=o.createGain();hp.type='highpass';hp.frequency.value=7000;e.gain.value=.12;h.connect(hp);hp.connect(e);e.connect(mg);h.start(t);h.stop(t+.04)}}}}
 return o.startRendering()}
const cache={};let pv=null;const getB=async p=>cache[p.n]||(cache[p.n]=await build(p)),stopPv=()=>{try{pv&&pv.stop()}catch(e){}pv=null},dd=p=>p.fx?p.d:32*60/p.bpm;
const lib=document.createElement('div');lib.innerHTML='<h2 style="margin-top:14px">Biblioteca de sonidos</h2><select id="lc" aria-label="Categoría" style="width:100%;margin-bottom:6px"></select><div id="ll"></div><p class="note">Pistas y efectos originales generados por la propia app, sin copyright. Spotify, TikTok o Instagram no permiten usar sus canciones en vídeos exportados, por eso no se incluyen.</p>';R.append(lib);
['Todos',...new Set(LIB.map(p=>p.c))].forEach(c=>$('lc').add(new Option(c,c)));
function renderLib(){const c=$('lc').value,box=$('ll');box.innerHTML='';LIB.filter(p=>c==='Todos'||p.c===c).forEach(p=>{const r=document.createElement('div');r.style.cssText='display:flex;gap:6px;align-items:center;margin:6px 0';r.innerHTML='<div style="flex:1;min-width:0"><b>'+p.n+'</b><div class="note" style="margin:0">'+p.c+' · '+dd(p).toFixed(1)+' s</div></div>';
 const a=document.createElement('button');a.textContent='▶';a.title='Escuchar';a.setAttribute('aria-label','Escuchar '+p.n);a.onclick=async()=>{try{stopPv();initAudio();await ctx.resume();const b=await getB(p);pv=ctx.createBufferSource();pv.buffer=b;pv.connect(ctx.destination);pv.start()}catch(e){say('No se pudo reproducir la muestra.',1)}};
 const u=document.createElement('button');u.textContent='Usar';u.onclick=async()=>{try{const b=await getB(p);stopPv();setMusic(b,p.n);say('“'+p.n+'” añadida como música del proyecto.')}catch(e){say('No se pudo generar el sonido.',1)}};r.append(a,u);box.append(r)})}
$('lc').onchange=renderLib;renderLib();
/* ---- Varias pistas de audio ---- */
const TK=['musicVol','musicOff','fadeIn','fadeOut','musicMute','loopM'];
let tracks=[],selId=null,loading=false,nid=1,curVideo=null,curBg=null,curId=null,curName='';
const selT=()=>tracks.find(t=>t.id===selId);
$('an').hidden=true;$('rm').hidden=true;$('an').insertAdjacentHTML('afterend','<h2 style="margin-top:6px">Pistas (toca una para editarla)</h2><div id="trk"></div>');
function stopMusic(){tracks.forEach(t=>{if(t.src){try{t.src.stop()}catch(e){}t.src.disconnect();t.src=null}})}
function startMusic(){stopMusic();if(!ctx||loading)return;const s0=selT();if(s0)TK.forEach(k=>s0[k]=S[k]);
 const now=ctx.currentTime,len=S.end-S.start,rel=v.currentTime-S.start;
 tracks.forEach(t=>{if(t.musicMute)return;const dur=t.buf.duration,cs=now+(t.musicOff-rel),end=t.loopM?now+(len-rel):Math.min(cs+dur,now+(len-rel));if(end<=now)return;
  const o=Math.max(0,rel-t.musicOff),off=t.loopM?o%dur:o,when=Math.max(now,cs),vol=t.musicVol/100,fi=t.fadeIn,fo=t.fadeOut;
  const val=T=>{let x=vol;if(fi>0&&T<cs+fi)x*=Math.max(0,(T-cs)/fi);if(fo>0&&T>end-fo)x*=Math.max(0,(end-T)/fo);return x};
  const p=t.gain.gain;p.cancelScheduledValues(0);p.setValueAtTime(val(now),now);[cs,cs+fi,end-fo,end].filter(x=>x>now).sort((a,b)=>a-b).forEach(x=>p.linearRampToValueAtTime(val(x),x));
  t.src=ctx.createBufferSource();t.src.buffer=t.buf;t.src.loop=t.loopM;t.src.connect(t.gain);t.src.start(when,off);t.src.stop(end)})}
function addTrack(buf,name,blob,lib){initAudio();const t={id:nid++,name,buf,blob,lib,musicVol:80,musicOff:0,fadeIn:0,fadeOut:0,musicMute:false,loopM:false,gain:ctx.createGain()};t.gain.connect(mDuck);tracks.push(t);selTrack(t.id);return t}
function setMusic(buf,name){addTrack(buf,name,null,name)}
function selTrack(id){selId=id;const t=selT();if(t){loading=true;TK.forEach(k=>{S[k]=t[k];const i=ctl[k];if(i.type==='checkbox')i.checked=t[k];else i.value=t[k];i.dispatchEvent(new Event('input'))});loading=false}renderTracks();tlUpdate();rs()}
function rmTrack(id){stopMusic();tracks=tracks.filter(t=>t.id!==id);selId=tracks.length?tracks[0].id:null;if(selId)selTrack(selId);else{renderTracks();tlUpdate()}rs()}
function renderTracks(){const b=$('trk');b.innerHTML='';tracks.forEach(t=>{const r=document.createElement('div');r.style.cssText='display:flex;gap:6px;margin:4px 0';const n=document.createElement('button');n.style.cssText='flex:1;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;'+(t.id===selId?'border-color:var(--ac);':'');n.textContent=(t.musicMute?'🔇 ':'♪ ')+t.name+' · '+sec(t.buf.duration);n.onclick=()=>selTrack(t.id);const x=document.createElement('button');x.textContent='✕';x.title='Quitar pista';x.setAttribute('aria-label','Quitar '+t.name);x.onclick=()=>rmTrack(t.id);r.append(n,x);b.append(r)})}
function tlUpdate(){const len=Math.max(.01,S.end-S.start);$('mb').parentElement.style.display='none';$('tl').querySelectorAll('.tr').forEach(e=>e.remove());tracks.forEach(t=>{const r=document.createElement('div');r.className='row tr';const b=document.createElement('i');const w=t.loopM?len-t.musicOff:Math.min(t.buf.duration,len-t.musicOff);b.style.cssText='background:'+(t.id===selId?'#e0508c':'#8a3a63')+';opacity:'+(t.musicMute?.4:1)+';left:'+Math.min(100,t.musicOff/len*100)+'%;width:'+Math.max(0,w/len*100)+'%';b.textContent='♪ '+t.name;r.append(b);$('tl').insertBefore(r,$('ph'))})}
TK.forEach(k=>ctl[k].addEventListener('input',()=>{if(loading)return;const t=selT();if(t)t[k]=S[k];if(k==='musicMute'){renderTracks();rs()}tlUpdate()}));
$('af').multiple=true;$('af').onchange=async e=>{const fs=[...e.target.files];e.target.value='';for(const f of fs){if(!f.type.startsWith('audio/')&&!/\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(f.name)){say('Archivo no compatible: “'+f.name+'” no es un audio.',1);continue}try{initAudio();const b=await ctx.decodeAudioData(await f.arrayBuffer());addTrack(b,f.name,f,null);say('Pista añadida: '+f.name)}catch(err){say('No se pudo decodificar “'+f.name+'” (dañado o códec no compatible).',1)}}};
let saveH=null;
async function askSave(name,type){if(!window.showSaveFilePicker)return null;try{return await showSaveFilePicker({suggestedName:name,types:[{description:'Archivo',accept:{[type]:['.'+name.split('.').pop()]}}]})}catch(e){if(e.name==='AbortError')throw e;return null}}
function showResult(b,name){if(saveH){const h=saveH;saveH=null;(async()=>{try{const w=await h.createWritable();await w.write(b);await w.close();say('Guardado en «'+h.name+'».')}catch(e){say('No se pudo escribir el archivo; usa los botones.',1);showResult(b,name)}})();return}let r=$('res');if(!r){r=document.createElement('div');r.id='res';r.style.cssText='margin-top:10px;padding:10px;border:1px solid var(--ln);border-radius:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center';$('msg').after(r)}
 r.innerHTML='';const info=document.createElement('span');info.style.flex='1 1 100%';info.textContent=name+' · '+(b.size/1048576).toFixed(1)+' MB'+(name.endsWith('.webm')?' · WebM puede no entrar en la galería del iPhone; elige MP4 si tu navegador lo ofrece':'');r.append(info);
 const f=new File([b],name,{type:b.type}),can=!!(navigator.canShare&&navigator.canShare({files:[f]}));
 const mk=(t,fn,pri)=>{const e=document.createElement('button');e.textContent=t;if(pri)e.className='pri';e.onclick=fn;r.append(e)};
 const dl=()=>{const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)};
 if(can)mk('Guardar en galería / compartir',async()=>{try{await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')say('No se pudo abrir el menú de compartir; usa Descargar.',1)}},1);
 mk('Descargar',dl,!can);
 if(window.showSaveFilePicker)mk('Elegir carpeta…',async()=>{try{const h=await showSaveFilePicker({suggestedName:name,types:[{description:'Archivo',accept:{[b.type]:['.'+name.split('.').pop()]}}]});const w=await h.createWritable();await w.write(b);await w.close();say('Guardado en la ubicación elegida.')}catch(e){if(e.name!=='AbortError')say('No se pudo guardar ahí.',1)}});
 say('Exportación terminada. Elige cómo guardarla.');r.scrollIntoView({behavior:'smooth',block:'nearest'})}
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer.files[0];if(!f)return;const t=f.type.split('/')[0],i={video:'vf',audio:'af',image:'bf'}[t];if(!i)return say('Formato no compatible.',1);const dt=new DataTransfer();dt.items.add(f);$(i).files=dt.files;$(i).dispatchEvent(new Event('change'))});
window.addEventListener('beforeunload',e=>{if(v.src){e.preventDefault();e.returnValue=''}});
