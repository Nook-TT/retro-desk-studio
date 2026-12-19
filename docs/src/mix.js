// Offline mixer used for both timeline previews and final rendering.
(()=>{
const library=new Map();
const unpack=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function decoded(k){
 if(!library.has(k)){
 const data=unpack(k.startsWith('data:')?k.substring(k.indexOf(',')+1):SAMPLES[k]);
 const ctx=new OfflineAudioContext(2,1,48000);
 library.set(k,ctx.decodeAudioData(data.buffer));
 }
 return await library.get(k)
}
XP.spectra=new Map();XP.musicLen=new Map();
XP.mixSound=async()=>{
 const s=XP.project, keys=XP.cues.filter(a=>a[1]==='key').map(([t,k,key])=>[t,key]);
 const rate=48000,length=Math.round(XP.duration*rate);
 const media=s.scenes.map(v=>v.media).filter(Boolean);
 for(const map of [library,XP.spectra,XP.musicLen])for(const key of map.keys())if(key.startsWith('data:')&&!media.includes(key))map.delete(key);
   const L=new Float32Array(length),R=new Float32Array(length);
  let seed=145622;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const noise=()=>2*rand()-1, tau=2*Math.PI, tone=(freq,t)=>Math.sin(tau*freq*t);
  const ramp=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
  const dec=(t,d)=>Math.exp(-t/d);
  function lay(a,data,gain=1,pan=0,shift=0) {
    const first=Math.round(rate*a),gL=gain*Math.sqrt(1-pan),gR=gain*Math.sqrt(1+pan);
    for(let i=0;i<data.length&&i+first<length;i++) {
      const idx=first+i;
      L[idx]+=data[i]*gL;
      if(idx+shift<length)R[idx+shift]+=data[i]*gR;
    }
  }
  function sound(n,fn){
    const data=new Float32Array(Math.round(n*rate));
    for(let i=0;i<data.length;i++)data[i]=fn(i/rate,i);
    return data;
  }

 const sample=async k=>(await decoded(k)).getChannelData(0);
 const ping=await sample('receive'),done=await sample('done'),warning=await sample('error');
 function ambience(start,duration,level){
   let n=0;
   lay(start,sound(duration,t=>{
     n+=.035*(noise()-n);
     return Math.min(1,t/.14,(duration-t)/.15)*(.0025*tone(100.7,t)+.025*n+level*(.014*tone(55.1,t)+.013*tone(56.7,t)+.006*tone(109.6,t)));
   }),1,0,7)
 }
 const bell=sound(1.87,t=>ramp(t,0,.012)*(.071*tone(858,t)*dec(t,.5)+.049*tone(1715,t)*dec(t,.124)+.025*tone(1285,t)*dec(t,.36)));
 const hit=sound(1.3,t=>ramp(t,0,.006)*(.085*tone(54+13*dec(t,.32),t)+.033*tone(110,t))*dec(t,.36));
 const snap=sound(.13,t=>noise()*.07*dec(t,.018));
 let room=null;
 for(const [i,v] of s.scenes.entries()){
  const a=XP.starts[i],d=v.sec,at=u=>a+u*d;
  if(v.type!=='blue'&&v.type!=='boot'){
    if(room===null)room=a;
    if(!s.scenes[i+1]||['blue','boot'].includes(s.scenes[i+1].type)){ambience(room,a+d-room,.09);room=null}
  }
  if(v.type==='boot'&&v.volume>0){
    const {chime}=XP.bootTiming(d),src=await decoded('startup');
    const left=src.getChannelData(0),right=src.getChannelData(Math.min(1,src.numberOfChannels-1));
    const start=Math.round((a+chime)*rate);
    const n=Math.min(src.length,Math.round((a+d)*rate)-start,length-start);
    const level=.76*Math.min(1,v.volume/100);
    for(let j=0;j<n;j++){
      // Short shots fade at their own boundary, so a following shot stays clean.
      const gain=level*Math.min(1,(n-j)/(rate*.075));
      L[start+j]+=left[j]*gain;R[start+j]+=right[j]*gain;
    }
  }
  if(v.type==='transfer'){lay(a+.06,ping,.78,.1,4);lay(at(.81),done,.69,.08,5)}
  if(v.type==='chat')lay(a+.04,ping,.78,.1,4);
  if(v.type==='error'&&v.sound!=='无')lay(at(.055),v.sound==='消息'?ping:warning,.72,.12,4);
  if(v.type==='blue'){lay(a,snap,.68);lay(a,hit,.9)}
  if(v.type==='freeze'){
   const n=Math.round(rate*.076),cycle=sound(.076,t=>.045*tone(78.947,t)+.019*tone(157.894,t)+.013*noise()*dec(t,.007));
   lay(at(.155),sound(d*.845,(t,i)=>cycle[i%n]*Math.min(1,t/.02)),.86,.05,6);
  }
  if(v.type==='blog')ambience(at(.51),d*.49,.58);
  if(v.type==='video'||v.type==='music'){
    const vol=Math.max(0,Math.min(1,v.volume/100));
    if(v.type==='video'&&!v.media){
      const f=x=>at(.11+.875*x);
      lay(f(.26),bell,vol);lay(f(.356),hit,vol*.66);lay(f(.734),hit,vol*.9);
      let m=0;const lift=sound(d*.875,t=>{
        const u=t/(d*.875),gate=ramp(u,.336,.413)*(1-ramp(u,.66,.75));m+=.21*(noise()-m);
        return Math.min(1,t/.09,(d*.875-t)/.11)*(.015*tone(72,t)+.012*tone(73.27,t)+.004*noise()+gate*(.062*m+.025*tone(142,t)+.017*tone(436,t)));
      });
      lay(at(.11),lift,vol,0,9);
      const doorbell=sound(1.33,t=>.069*(tone(694,t)+tone(867,t)*.62)*dec(t,.31)+.085*tone(552,t)*ramp(t,.41,.43)*dec(Math.max(0,t-.41),.31));
      lay(f(.806),doorbell,vol,.34,10);
    }else{
      let src;
      try{src=await decoded(v.media||'song')}catch(e){if(v.type==='music')throw Error('音频不能解码，请改用 MP3 或 WAV');continue}
      const left=src.getChannelData(0),right=src.getChannelData(Math.min(src.numberOfChannels-1,1));
      const offset=Math.round(rate*Math.max(0,v.offset||0)),n=Math.round(rate*d*(v.type==='music'?.89:.875)),first=Math.round(rate*at(.11));
      for(let j=0;j<n;j++){
        const k=v.type==='music'?(offset+j)%left.length:offset+j;if(k>=left.length)break;
        const gain=vol*(v.media ? .51 : 1.25)*Math.min(1,j/300,(n-j)/3600);
        L[first+j]+=left[k]*gain;R[first+j]+=right[k]*gain;
      }
      if(v.type==='music'&&v.media&&!XP.spectra.has(v.media)){
        const bands=[];
        for(let j=0;j<left.length;j+=3200){
         const row=[];
         for(let k=0;k<37;k++){
           let b=0,c=0,f=2*Math.cos(2*Math.PI*68*2**(k/6)/rate);
           for(let z=0;z<1536;z++){const p=(left[j+z]||0)+f*b-c;c=b;b=p}
           row.push(Math.min(29,Math.max(1,Math.round(4*Math.log10(1+140*Math.sqrt(Math.max(0,b*b+c*c-f*b*c)))))))
         }
         bands.push(row)
        }
        XP.spectra.set(v.media,bands);XP.musicLen.set(v.media,src.duration);
      }
    }
  }
 }
  function plastic(at,kind){
    const scale=(kind==='mouse'?1.8:kind==='enter'?.73:1)*(.92+rand()*.18);
    const level=({mouse:.8,letter:.72,enter:1.32,key:1.0}[kind])*(1.12+.29*rand());
    const pan=kind==='mouse'?.38:noise()*.17;
    for(const [delay,vol,pitch] of [[0,1,1],[kind==='mouse'?.052:.043+rand()*.025,.47,1.46]]){
      let f=0;
      const click=sound(.115,t=>{
        f+=.44*(noise()-f);const x=t*scale*pitch;
        return ramp(t,0,.0006)*(.22*f*dec(x,.004)+.035*noise()*dec(x,.0024)
          +(.053*tone(771,x)+.038*tone(1334,x)+.029*tone(2317,x))*dec(x,.0068)
          +.059*tone(292,x)*dec(x,.014)+.045*tone(176,x)*dec(x,.012));
      });
      lay(at+delay,click,vol*level,pan);
      lay(at+delay+.017,click,vol*level*.11,-pan,15);
    }
  }
  // Keyboard sounds from Mechvibes (https://mechvibes.com), CC BY 4.0.
  // Read both halves of each recorded Cherry MX Blue switch separately.

  const config=SAMPLES.keymap,bank=await sample('cherry');
  for(const [t,code] of keys){
    
    const group=(config[code]||config.KeyE).timing, heavy=['Space','Enter','Backspace'].includes(code);
    const pan=code==='Enter'||code==='Backspace'?.29:code==='Space'?0:
      ('QWERTASDFGZXCVB'.includes(code.slice(-1))?-.17:.17);
    const hit=(heavy?.277:.205)*(.9+.26*rand());
    const hold=(heavy?.081:.049)+rand()*.033;
    for(let part=0;part<2;part++){
      const [start,end]=group[part], from=Math.round(start*48), count=Math.round(end*48)-from;
      const seg=bank.slice(from,from+count);
      let peak=.025;
      for(let i=0;i<seg.length;i++){
        seg[i]*=Math.min(1,i/22,(seg.length-1-i)/78);
        peak=Math.max(peak,Math.abs(seg[i]));
      }
      const gain=hit*(part===0?1:.56)/peak;
      lay(t+part*hold,seg,gain,pan,3);
      lay(t+part*hold+.019,seg,gain*.054,-pan,13);
    }
  }

 for(const [t,k] of XP.cues)if(k==='mouse')plastic(t,'mouse');
 const data=new Int16Array(length*2);
 for(let i=0;i<length;i++){data[i*2]=Math.round(30146*Math.tanh(L[i]*1.82));data[i*2+1]=Math.round(30146*Math.tanh(R[i]*1.82))}
 const header=new ArrayBuffer(44),v=new DataView(header),tag=(at,s)=>[...s].forEach((c,i)=>v.setUint8(at+i,c.charCodeAt(0)));
 tag(0,'RIFF');v.setUint32(4,36+data.byteLength,true);tag(8,'WAVEfmt ');v.setUint32(16,16,true);
 v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,rate,true);v.setUint32(28,rate*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);
 tag(36,'data');v.setUint32(40,data.byteLength,true);
 return new Blob([header,data],{type:'audio/wav'})
};
})();
