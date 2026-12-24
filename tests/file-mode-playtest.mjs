import { chromium } from "playwright";
import path from "node:path";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch({headless:true,args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--allow-file-access-from-files"]});
const page = await browser.newPage({viewport:{width:1365,height:768}});
const errors=[];
page.on("pageerror",e=>errors.push(e.message));
page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
try {
 await page.goto(pathToFileURL(path.resolve("index.html")).href,{waitUntil:"domcontentloaded",timeout:60000});
 await page.locator("#load").waitFor({state:"visible",timeout:60000});
 await page.waitForFunction(()=>document.querySelector("#load")?.textContent?.includes("World ready"),{timeout:120000});
 const status=await page.locator("#load").textContent();
 console.log("DIRECT FILE STATUS:",status);
 if(!/12 creature models/.test(status||"")) throw new Error("Expected all 12 uploaded zombie models, got: "+status);
 if(!/49 world assets/.test(status||"")) throw new Error("Expected the supplied OBJ props/environment models to be placed, got: "+status);
 const meaningfulErrors=errors.filter(e=>!e.includes("ERR_FILE_NOT_FOUND"));
 if(meaningfulErrors.length) throw new Error("Browser errors: "+meaningfulErrors.join(" | "));
 console.log("PASS: direct-file build loaded all zombie and OBJ assets.");
 await page.waitForFunction(()=>typeof document.querySelector("#start")?.onclick==="function",{timeout:30000});
 await page.locator("#start").evaluate(el=>el.click());
 await page.waitForFunction(()=>getComputedStyle(document.querySelector("#overlay")).display==="none",{timeout:10000});
 await page.waitForTimeout(4500);
 const debug=await page.evaluate(()=>window.__DEADZONE_DEBUG?.());
 console.log("IN-GAME MODEL COUNTS:",JSON.stringify(debug));
 if(!debug || debug.loadedModels!==12 || debug.modelBackedZombies<1 || debug.worldProps!==49) throw new Error("No uploaded zombie model was spawned: "+JSON.stringify(debug));
 await page.screenshot({path:"deadzone-file-mode.png",fullPage:true});
} finally { await browser.close(); }
