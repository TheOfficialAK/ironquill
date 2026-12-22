const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CH||undefined,channel:process.env.CH?undefined:'chromium'}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://localhost:'+process.argv[2]+'/manifest.webmanifest');
const r=await p.evaluate(async()=>{
 const E=await import('/src/audio/engine.js'),C=await import('/src/audio/composer.js'),SC=await import('/src/audio/scores.js'),V=await import('/src/audio/voices.js'),SM=await import('/src/audio/samples.js');
 const f0=fetch;globalThis.fetch=(u,o)=>f0(String(u).startsWith('assets')?'/'+u:u,o);
 const PK=new Proxy({}, {get:()=>({region:'vellmarch',kind:'town'})}),out=[];
 SM.loadKit();await new Promise(r=>setTimeout(r,800));
 for(const key of ['town:town:day','dun:crypt:fight','lair:giant']){const sp=SC.specFor(key,PK),need=C.kitOf(sp,key);
  for(let i=0;i<60&&!SM.kitReady(need);i++){SM.wantKit(need);await new Promise(r=>setTimeout(r,200));}
  for(const rec of [true,false]) for(const [nm,lift,mu,fx] of [['old music',1,1,0],['new music',1.41,1,0],['fx only',1.41,0,1],['old all',1,1,1],['new all',1.41,1,1]]){
   E.SOUND.lift=lift;const S=20,ctx=new OfflineAudioContext(2,44100*S,44100),G=E.buildGraph(ctx);G.lfo&&0;
   if(!mu){G.musicSend.gain.value=0;G.recSend.gain.value=0;}
   const keep=E.A.rec.kit;if(!rec)E.A.rec.kit=null;
   E.A.offline=true;const fight=/fight|lair/.test(key);try{const pl=new C.Player(G,key,sp);pl.start(0,.5);pl.setDanger(fight?1:0);pl.dz=fight?1:0;pl.rec=rec;for(let i=0;i<400&&pl.at<S;i++)pl.schedule(S);
    if(fx){let s=7;const R=()=>(s=(s*16807)%2147483647)/2147483647;const styles=['slash','smash','stab'],els=V.ELEMENTS;for(let t=.5;t<S;t+=.12){const q=R();if(q<.5)V.sound(G,'blow',t,1,{style:styles[R()*3|0],hit:true},{pan:R()-.5});else if(q<.75)V.sound(G,'spell',t,1,{el:els[R()*els.length|0]},{pan:R()-.5});else if(q<.9)V.sound(G,'arrow',t,1,{},{pan:R()-.5});else V.sound(G,'thunder',t,.9,{},null);}}
   }finally{E.A.offline=false;E.A.rec.kit=keep;}
   const buf=await ctx.startRendering();let pk=0,sq=0,over=0;const N=buf.length;for(let c=0;c<2;c++){const d=buf.getChannelData(c);for(let i=0;i<N;i++){const a=Math.abs(d[i]);if(a>pk)pk=a;if(a>1)over++;sq+=d[i]*d[i];}}
   out.push(`${key} ${rec?'rec':'syn'} ${nm}: peak ${pk.toFixed(3)} rms ${(10*Math.log10(sq/N/2)).toFixed(1)} dB over1 ${over}`);}
 }return out;});console.log(r.join('\n'));await b.close();})();
