const { chromium } = require("playwright");
(async()=>{const b=await chromium.launch({channel:"msedge"});
for (const loc of ["ar","en"]) { const p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2});
 await p.goto(`http://localhost:3000/${loc}/contact`,{waitUntil:"networkidle"});
 const btns=p.locator('a:has(img[src*="icons/arrow.svg"]), button:has(img[src*="icons/arrow.svg"])');
 const n=await btns.count(); for(let i=0;i<n;i++){ await btns.nth(i).scrollIntoViewIfNeeded(); await btns.nth(i).screenshot({path:`tmp/store-verify/contact-${loc}-${i}.png`}); }
 console.log(loc,n); await p.close(); }
await b.close();})();
