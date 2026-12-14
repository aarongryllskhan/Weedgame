// Reproduce a pre-change legal start in a disposable Playwright browser.
module.exports=async function loadLegalSave(page){
 await page.evaluate(()=>{
 state.path='legal';state.legal.license=true;state.legal.licensed.fill(true);
 openStore(0);delete state.supply.press;
 state.cards.guest={name:'Old offer',i:29};state.cards.deals={0:1};
 save()
 });
 await page.reload();await page.waitForSelector('#loading',{state:'hidden'})
}
