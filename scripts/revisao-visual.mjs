import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {chromium} from "playwright";
import AxeBuilder from "@axe-core/playwright";
const base=process.env.REVIEW_URL||"http://127.0.0.1:4173";
const output=process.env.REVIEW_OUTPUT||"/tmp/face-web-review";
await mkdir(output,{recursive:true});
const browser=await chromium.launch();
try{
 for(const colorScheme of ["light","dark"])for(const [width,height] of [[1366,768],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},colorScheme,reducedMotion:"reduce"});
  await page.route("**/v1/demo-requests",route=>route.fulfill({status:202,contentType:"application/json",headers:{"Access-Control-Allow-Origin":"*"},body:'{"status":"received"}'}));
  await page.goto(base,{waitUntil:"networkidle"});
  await page.locator("h1").waitFor();
  assert.equal(await page.locator(".brand-mark").evaluate(i=>i.complete&&i.naturalWidth>0),true);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:output+"/"+colorScheme+"-"+width+".png",fullPage:true,animations:"disabled"});
  const result=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
  assert.deepEqual(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[]);
  await page.locator("a.button").first().focus();assert.equal(await page.locator("a.button").first().evaluate(a=>a===document.activeElement),true);
  await page.close();
 }
}finally{await browser.close();}
