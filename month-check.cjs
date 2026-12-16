// node month-check.cjs [daily hours] [mixed|door] [days] [baseline|storage] [seed]
const simulate=require('./day-check.cjs');
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
const hours=Number(process.argv[2]||3),route=process.argv[3]||'mixed',days=Number(process.argv[4]||30);
const storage=process.argv[5]!=='baseline',seed=Number(process.argv[6]||42);
assert.ok(Number.isInteger(days)&&days>0&&hours>0&&hours<=24&&['mixed','door'].includes(route));
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const page=await browser.newPage();await page.context().setOffline(true);
 await page.goto(require('node:url').pathToFileURL(path.join(__dirname,'Kush County.html')).href);
 await page.waitForSelector('#loading',{state:'hidden'});
 const sessions=Array.from({length:days},(_,d)=>[d*24,d*24+hours]);
 const result=await page.evaluate(simulate,{plan:route==='door'?'marathon':'wholesale',month:true,storage,sessions,seed});
 assert.equal(result.activeHours,days*hours);
 assert.equal(result.timeline.length,days);
 const file=[route,hours,days,storage?'storage':'baseline',seed].join('-')+'.json';
 require('node:fs').writeFileSync(path.join(__dirname,'balance',file),JSON.stringify(result,null,2)+'\n');
 console.log(file,result.end,result.milestones)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
