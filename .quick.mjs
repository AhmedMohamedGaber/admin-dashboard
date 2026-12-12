import puppeteer from 'puppeteer-core';
import { setTimeout as sleep } from 'node:timers/promises';
const BASE='http://127.0.0.1:8125/admin-dashboard/';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox']});
const p=await b.newPage();
await p.setViewport({width:1440,height:1000});
await p.goto(BASE,{waitUntil:'networkidle2'});
await sleep(900);
await p.evaluate(()=>{document.querySelector('input[type=password]').focus();});
await p.keyboard.type('lufo1234');
await p.evaluate(()=>{[...document.querySelectorAll('button')].find(x=>/sign in/i.test(x.innerText))?.click();});
await sleep(1800);
await p.screenshot({path:'/downloads/ad4-overview.png'});
// dark mode wipe
await p.evaluate(()=>{[...document.querySelectorAll('button')].find(x=>/switch to dark/i.test(x.getAttribute('aria-label')||''))?.click();});
await sleep(300);
await p.screenshot({path:'/downloads/ad4-wipe.png'});
await sleep(1400);
await p.screenshot({path:'/downloads/ad4-dark.png'});
// phone analytics + customers
await p.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
for (const r of ['analytics','customers','settings']) {
  await p.goto(BASE+'#/'+r,{waitUntil:'networkidle2'});
  await sleep(1500);
  await p.screenshot({path:`/downloads/ad4-m390-${r}.png`});
}
console.log('ok');
await b.close();
