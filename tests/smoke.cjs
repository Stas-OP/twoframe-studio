const {JSDOM}=require('jsdom'),fs=require('fs'),path=require('path'),assert=require('assert');
const read=f=>fs.readFileSync(f,'utf8');
(async()=>{
for(const file of ['index.html','portfolio.html','agencies/index.html','events/index.html',...['coffee-brand','festival-catalog','product-promo','festival-programme'].map(d=>'demos/'+d+'/index.html')]){
 const base=path.dirname(file);
 const dom=new JSDOM(read(file),{url:'https://test.invalid/'+file+(file.includes('programme')?'?plan=fri-lawn-1,xxx,fri-lawn-1':''),runScripts:'outside-only'});
 const w=dom.window,d=w.document,$=q=>d.querySelector(q),click=q=>$(q).click();
 const files=[],errors=[];
 w.addEventListener('error',e=>errors.push(e.message));
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.HTMLDialogElement.prototype.close=function(){this.open=false};
 w.HTMLCanvasElement.prototype.getContext=()=>new Proxy({},{get:()=>()=>({addColorStop(){}})});
 w.HTMLAnchorElement.prototype.click=function(){};
 w.HTMLElement.prototype.scrollIntoView=()=>{};
 w.scrollTo=()=>{};w.requestAnimationFrame=()=>1;w.cancelAnimationFrame=()=>{};
 w.matchMedia=()=>({matches:false,addEventListener(){}});
 w.TextEncoder=TextEncoder;w.Blob=Blob;w.URL.createObjectURL=b=>{files.push(b);return 'blob:test'};w.URL.revokeObjectURL=()=>{};
 w.fetch=async f=>({ok:true,json:async()=>JSON.parse(read(path.join(base,f)))});
 w.ResizeObserver=w.IntersectionObserver=class{observe(){} disconnect(){}};
 try{
 for(const sc of d.querySelectorAll('script[src]')) w.eval(read(path.join(base,sc.getAttribute('src').split('?')[0])));
 await new Promise(r=>setTimeout(r,25));
 if($('#brief-form')){
  if($('[data-select-scope]'))click('[data-select-scope]');
  $('#client-notes').value='Please build one page';click('#brief-submit-btn');assert($('#draft').value.includes('Please build'));click('#download-draft');assert(files.length===1);
 }
 if(file==='index.html')assert.equal(d.querySelectorAll('.featured-work-card').length,4);
 if(file==='portfolio.html')assert.equal(d.querySelectorAll('.portfolio-showcase-item').length,4);
 if(file.includes('coffee')){
  click('#timer-toggle');click('#timer-reset');assert.equal($('#timer-clock').textContent,'2:45');click('#save-recipe');assert((await files[0].text()).includes('SUNROOM'));click('[data-quick-add]');click('#demo-checkout-btn');
 }
 if(file.includes('product')){
  click('#save-sound');click('[data-patch="arp"]');click('#load-sound');assert.equal($('#bpm-slider').value,116);click('#seq-play-btn');click('#seq-play-btn');
 }
 if(file.includes('catalog')){
  click('#specimen-grid [data-toggle-route]');click('#download-route');assert((await files[0].text()).includes('A01'));click('#clear-route-btn');assert.equal($('#route-count').textContent,'0');
 }
 if(file.includes('programme')){
  click('#export-ics-btn');let ics=await files[0].text();assert(ics.includes('DTSTART:20270618T123000Z'));assert.equal(ics.match(/BEGIN:VEVENT/g).length,1);assert(ics.split('\r\n').every(l=>Buffer.byteLength(l)<=75));click('#clear-plan-btn');assert(!w.location.search);
 }
 assert.deepEqual(errors,[]);console.log('PASS',file)
 }catch(e){console.error('FAIL',file,e.stack.slice(0,350),errors);process.exitCode=1}
 w.close()
}
})()

for (const host of ['twoframe.tech','www.twoframe.tech','preview.invalid']) {
  const dom = new JSDOM(read('index.html'), {url:'https://' + host + '/?scope=test#contact',runScripts:'outside-only'});
  const doc = dom.window.document;
  dom.window.eval(read('domain.js'));
  assert.equal(doc.querySelector('link[rel=canonical]')?.href,host==='preview.invalid'?undefined:'https://twoframe.tech/');
  assert(!doc.querySelector('a[href^="mailto:"]'));
  dom.window.close();
}
