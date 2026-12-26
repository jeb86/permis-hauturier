import {chromium} from "playwright";
import assert from "node:assert/strict";
export async function browserScenario(origin,control,notify,event){
 const browser=await chromium.launch({channel:"chrome"});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const button=name=>page.getByRole("button",{name,exact:true});
 const click=name=>button(name).click({timeout:8000});
 const credentials=async()=>{
  await page.locator('[name=email]').fill("charlie@example.test");
  await page.locator('[name=password]').fill("Test-Only-fictif-389");
 };
 await page.goto(origin+"/connexion/");
 await click("Créer mon compte");await credentials();await click("Confirmer mon inscription");
 await page.getByText(/Consultez votre messagerie/).waitFor({timeout:8000});
 const link=await control("mail",{email:"charlie@example.test"});
 await page.goto(link.url);await button("Me connecter").waitFor({timeout:8000});
 await credentials();await click("Me connecter");
 await page.route("https://checkout.stripe.com/**",route=>route.fulfill({contentType:"text/html",body:"<p>Checkout fictif</p>"}));
 await click("Payer en mode test");
 await page.waitForURL("https://checkout.stripe.com/**",{timeout:8000});
 const order=await control("order",{id:"cs_test_browser"});
 await page.goto(origin+"/espace-candidat/?retour=1");
 await page.getByText(/Confirmation du paiement en attente/).waitFor({timeout:8000});
 const signed=await notify({...event,id:"evt_browser",data:{object:{...event.data.object,id:order.checkout_id,client_reference_id:order.learner_id}}});
 assert.equal(signed.status,200);
 await click("Vérifier mon accès");
 await page.getByText(/six milles/).waitFor({timeout:8000});
 await click("Marquer comme terminée");await button("Leçon terminée").waitFor({timeout:8000});
 await page.reload();await button("Leçon terminée").waitFor({timeout:8000});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await click("Me déconnecter");await button("Me connecter").waitFor({timeout:8000});
 }finally{await browser.close()}
}
