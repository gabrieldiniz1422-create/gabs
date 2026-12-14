const {chromium}=require('playwright');
const [,,start,end,outdir,step]=process.argv;
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage({viewport:{width:1080,height:1920}});
  p.on('console',m=>{if(m.type()==='error')console.log('ERR',m.text())});p.on('pageerror',e=>console.log('PAGEERR',e.message));
  await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>window.READY===true,{timeout:60000});
  await p.evaluate(()=>document.fonts.ready);
  const fs=require('fs');fs.mkdirSync(outdir,{recursive:true});
  const st=parseFloat(step||'1');let n=0;const t0=Date.now();
  for(let f=parseInt(start);f<parseInt(end);f+=st){
    const t=f/30;await p.evaluate(t=>window.renderAt(t),t);
    await p.screenshot({path:`${outdir}/${String(f).padStart(5,'0')}.jpg`,type:'jpeg',quality:92});n++;
  }
  console.log('frames',n,'ms/frame',(Date.now()-t0)/n);await b.close();
})();
