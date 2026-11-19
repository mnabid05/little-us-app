import assert from "node:assert/strict";
import {chromium} from "playwright";
const browser=await chromium.launch({args:["--no-sandbox"]});
const url="https://mnabid05.github.io/little-us-app/";
const a=await browser.newContext({viewport:{width:390,height:844}}),b=await browser.newContext({viewport:{width:1152,height:850}});
const first=await a.newPage(),second=await b.newPage();
const button=(p,n)=>p.getByRole("button",{name:n,exact:true});
const device=async(p,name)=>{
  await p.getByRole("textbox",{name:"Name for this device account"}).fill(name);
  await button(p,"Continue on this device").click();
};
try{
  await first.goto(url);
  await first.getByRole("heading",{name:"Small plans. Big happy feelings."}).waitFor();
  await first.screenshot({path:"/tmp/little-us-guest.png"});
  await button(first,"Map").click();await first.getByRole("heading",{name:"Your shared memory map"}).waitFor();
  await button(first,"Invite my partner").click();await device(first,"Mobile release check");
  await button(first,"Create invite link").waitFor();
  await button(first,"Create invite link").click();
  const invite=await first.getByLabel("Partner invite link").inputValue();
  assert.match(invite,/^https:\/\/mnabid05\.github\.io\/little-us-app\/#\/invite\/[a-f0-9]{64}$/);
  await second.goto(invite);
  await device(second,"Desktop release check");
  await button(second,"Join my partner").click();
  await second.getByRole("dialog").waitFor({state:"hidden"});
  await button(second,"Map").click();
  await second.getByLabel("Search mapped memories").waitFor();
  await first.reload();
  await button(first,"Map").click();
  await first.getByLabel("Search mapped memories").waitFor();
  for (const page of [first,second]) {
    await page.reload();
    await button(page,"Account and partner invite").click();
    await button(page,"Delete my account…").click();
    await button(page,"Permanently delete my account").click();
    await page.getByRole("dialog").waitFor({state:"hidden"});
    await button(page,"Map").click();
    await page.getByRole("heading",{name:"Your shared memory map"}).waitFor();
  }
  console.log("Passed mobile and desktop pairing, invite acceptance, reload and shared map access.");
}finally{await browser.close();}
