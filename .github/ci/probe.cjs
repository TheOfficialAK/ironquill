// temporary: the same fight before and after the healers' new place
const { chromium } = require('playwright'),{execSync,spawn}=require('child_process');const SEEDS=[8913,8952,9001,9013];
async function look(OUT,PORT){const b=await chromium.launch(),c=await b.newContext({viewport:{width:402,height:874},deviceScaleFactor:2,hasTouch:true,isMobile:true}),p=await c.newPage();
 p.on('pageerror',e=>console.log('ERR',String(e).slice(0,200)));
 await p.goto(`http://localhost:${PORT}/?dev=1&fps=free&gl=0`);await p.waitForFunction(()=>window.__iq,null,{timeout:120000});await p.waitForTimeout(1500);
 await p.evaluate(()=>{const q=window.__iq;localStorage.setItem('ironquill.tips',JSON.stringify({hall:1,town:1,tips:1}));q.setSpeed(0);let k=0;while(!q.run&&k++<300)q.advance(300);q.hud.modal=null;q.guild.realm.welcomed=true;
  for(const h of Object.values(q.guild.heroes)){h.lv=20;h.acumen=.8;h.injuredUntil=0;} const y=q.guild.heroes.Brynja;y.cls='cleric';y.sub='oracle';y.gear={};y.loadout=null;});
 for(const s of SEEDS){const r=await p.evaluate(seed=>{const q=window.__iq;q.hud.modal=null;q.guild.realm.trip=null;q.testRun({seed,site:'orra',weather:null,pzAvoid:[]});q.zoom(1.7,'run');
   const D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);let since=0;
   for(let n=0;n<60*20*8;n++){q.step(1);const run=q.run;if(run.result)return'end';const fs=run.foes.filter(f=>f.alive&&f.aware&&D(f,run.heroes[0])<7);since=run.inFight&&fs.length>=3?since+1:0;
     if(since>=20){const H=run.heroes;const x=H.reduce((a,h)=>a+h.x,0)/4,y=H.reduce((a,h)=>a+h.y,0)/4;if(q.view)q.view.cam=[x,y];return JSON.stringify({t:run.t.toFixed(1),h:H.map(h=>[h.name,h.cls,+h.x.toFixed(1),+h.y.toFixed(1),'foe',Math.min(...fs.map(f=>D(f,h))).toFixed(1),'tank',D(h,H[0]).toFixed(1)])});}}return'none';},s);
  console.log(s,r);await p.evaluate(async()=>{const W=await import('/src/view/world.js');if(W.DUN_NAME)W.DUN_NAME.fight=1;window.__iq.setSpeed(1);});
  for(let k=0;k<3;k++){await p.waitForTimeout(3500);const w=await p.evaluate(()=>{const q=window.__iq,run=q.run,D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);q.setSpeed(0);const H=run.heroes,fs=run.foes.filter(f=>f.alive&&f.aware);return JSON.stringify([run.inFight,H.map(h=>[h.name,'foe',fs.length?Math.min(...fs.map(f=>D(f,h))).toFixed(1):'-','tank',D(h,H[0]).toFixed(1)].join(' '))]);});
   await p.waitForTimeout(400);console.log(s+'.'+k,OUT,w);console.log(`IMG ${OUT}-${s}-${k} `+(await p.screenshot({type:'jpeg',quality:72})).toString('base64'));await p.evaluate(()=>window.__iq.setSpeed(1));}}
 await b.close();}
(async()=>{execSync('git fetch -q --depth 1 origin 7b23c1d44569364228430e0e91e8ce2fb918c4f1 && git worktree add -f /tmp/before FETCH_HEAD',{stdio:'inherit'});spawn('python3',['-m','http.server','8799','-d','/tmp/before'],{stdio:'ignore'});await new Promise(r=>setTimeout(r,1500));
 await Promise.all([look('before',8799),look('after',process.argv[2])].map(q=>q.catch(e=>console.log('ERR',String(e).slice(0,400)))));process.exit(0);})();
