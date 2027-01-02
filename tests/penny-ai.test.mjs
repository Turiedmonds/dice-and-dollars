import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reserveRequest,buildPrompt,requestPenny,DAILY_LIMIT,PENNY_MODEL,dailyUsage,setDailyLimit,QUESTION_LIMIT,HISTORY_LIMIT,ANSWER_LIMIT,PENNY_INSTRUCTIONS,pennyHistoryForCloud,createPennyConnection,pennyError,unverifiedPennyAmounts,pennyVerifiedReply,pennyPurchaseCandidates} from '../penny-ai.mjs';
import config from '../penny-cloud-config.mjs';
const mem=new Map(),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
const start=Date.parse('2026-12-28T00:00:00Z');
for(let i=0;i<DAILY_LIMIT;i++)assert.equal(reserveRequest(storage,start+i*5000),'');
assert.match(reserveRequest(storage,start+DAILY_LIMIT*5000),/Daily/);
assert.equal(reserveRequest(storage,start+86400000),'');
assert.match(reserveRequest(storage,start+86400001),/wait/);
assert.match(reserveRequest({getItem(){throw Error('no storage')}},start),/could not/);
assert.equal(DAILY_LIMIT,50);
mem.clear();
assert.equal(dailyUsage(storage,start).remaining,50);
assert.equal(setDailyLimit(storage,100),true);
for(let i=0;i<25;i++)assert.equal(reserveRequest(storage,start+i*5000),'');
assert.equal(dailyUsage(storage,start).remaining,75);
assert.equal(setDailyLimit(storage,20),true);
assert.equal(dailyUsage(storage,start).remaining,0);
assert.match(reserveRequest(storage,start+200000),/Daily/);
assert.equal(setDailyLimit(storage,999),false);
assert.equal(dailyUsage(storage,start+86400000).remaining,20);
assert.equal(setDailyLimit(storage,50),true);
assert.equal(dailyUsage(storage,start).remaining,25);
let calls=0,received;
const model=async()=>({generateContent:async text=>{calls++;received=JSON.parse(text);return {response:{text:()=> 'Keep a cash buffer.'}}}});
assert.equal(config.enabled,false);
await assert.rejects(requestPenny({config,question:'test',facts:{},storage,makeModel:model}),/not configured/);
assert.equal(calls,0);
mem.clear();
const enabled={enabled:true,sparkConfirmed:true,developerTestConfirmed:true,siteKey:'test_public_site_key_123456789'};
let clock=start;const timing={now:()=>clock,sleep:async ms=>{clock+=ms}};
assert.equal(await requestPenny({...timing,config:enabled,question:'Should I borrow?',facts:{cash:10000},history:[{role:'human',text:'My last question'}],storage,makeModel:model}),'Keep a cash buffer.');
assert.equal(calls,1);assert.equal(received.gameFacts.cash,10000);assert.equal(received.conversation.length,1);
const statuses=[];
assert.equal(await requestPenny({...timing,config:enabled,question:'Why?',facts:()=>({cash:9000}),history:[{role:'human',text:'Should I borrow?'},{role:'assistant',text:'Keep a cash buffer.',source:'AI guidance'}],storage,makeModel:model,onStatus:s=>{statuses.push(s);if(s.startsWith('Sending'))assert.equal(dailyUsage(storage,clock).count,1)}}),'Keep a cash buffer.');
assert.equal(calls,2);assert.equal(clock,start+5000);assert.equal(received.gameFacts.cash,9000);assert.equal(received.conversation[1].source,'AI');assert(statuses.some(s=>s.startsWith('Sending')));
let allowed=true;
await assert.rejects(requestPenny({...timing,config:enabled,question:'cancel',facts:{},storage,makeModel:model,canSend:()=>allowed,sleep:async ms=>{clock+=ms;allowed=false}}),e=>e.code==='cancelled'&&!e.dispatched);
assert.equal(dailyUsage(storage,clock).count,2);
await assert.rejects(requestPenny({...timing,config:enabled,question:'security',facts:{},storage,makeModel:async()=>({prepare:async()=>{throw Error('App Check 403')},generateContent(){assert.fail('sent')}})}),e=>e.code==='access'&&!e.dispatched);
assert.equal(dailyUsage(storage,clock).count,2);
await assert.rejects(requestPenny({...timing,config:enabled,question:'bad facts',facts:()=>{throw Error('broken')},storage,makeModel:model}),e=>e.code==='context'&&!e.dispatched);
assert.equal(dailyUsage(storage,clock).count,2);
await assert.rejects(requestPenny({...timing,config:enabled,question:'quota',facts:{},storage,makeModel:async()=>({generateContent(){throw Error('429 quota')}})}),e=>e.code==='provider-limit'&&e.dispatched);
assert.equal(dailyUsage(storage,clock).count,3);
assert.deepEqual(pennyHistoryForCloud([{text:'old'},{text:'local',shareable:true},{text:'error',notice:true,shareable:true},{text:'ai',cloudShared:true},{text:'auction',shareable:false}]).map(m=>m.text),['local','ai']);

const long=JSON.parse(buildPrompt('a'.repeat(2500),{},Array.from({length:20},(_,i)=>({role:i%2?'assistant':'human',text:'x'.repeat(3000),lap:i,turn:i+1}))));
assert.equal(long.question.length,QUESTION_LIMIT);assert.equal(long.conversation.length,HISTORY_LIMIT);assert.equal(long.conversation[0].lap,8);assert.equal(long.conversation[0].text.length,2000);
assert(ANSWER_LIMIT>=5000);assert.match(PENNY_INSTRUCTIONS,/Current gameFacts override older figures/);assert.match(PENNY_INSTRUCTIONS,/named options/);assert.doesNotMatch(PENNY_INSTRUCTIONS,/180 words|2–5 short sentences/);
assert.equal(PENNY_MODEL,'gemini-3.5-flash-lite');
// Production connection flow: verify normal session token before loading AI;
// no forced refresh, debug provider, model dispatch, or allowance on rejection.
const sequence=[],app={},appCheck={},fakeToken='secret-test-token';
let rejectSecurity=true;
const connection=createPennyConnection({app,appCheck,getToken:async(instance,force)=>{
 assert.equal(instance,appCheck);assert.equal(force,false);sequence.push('security');
 if(rejectSecurity)throw Object.assign(Error('AppCheck: HTTP 403 secret-test-token'),{code:'appCheck/fetch-status-error',customData:{httpStatus:403,token:fakeToken}});
 return {token:fakeToken};
},loadAI:async()=>{
 sequence.push('load AI');
 return {GoogleAIBackend:class{},getAI:(instance)=>{assert.equal(instance,app);sequence.push('AI');return {}},getGenerativeModel:(_,options)=>{assert.equal(options.model,PENNY_MODEL);sequence.push('model');return {generateContent:()=>{sequence.push('generate');return {response:{text:()=> 'Connected'}}}}}};
}});
mem.clear();clock=start;
const requestConnection=()=>requestPenny({...timing,config:enabled,question:'test',facts:{},storage,makeModel:async()=>connection});
await assert.rejects(requestConnection(),e=>e.code==='access'&&!e.dispatched&&/security · appCheck\/fetch-status-error · HTTP 403/.test(e.message)&&!e.message.includes(fakeToken));
assert.deepEqual(sequence,['security']);assert.equal(dailyUsage(storage,clock).count,0);
rejectSecurity=false;
assert.equal(await requestConnection(),'Connected');
assert.deepEqual(sequence,['security','security','load AI','AI','model','generate']);
assert.equal(await requestConnection(),'Connected');
assert.deepEqual(sequence.slice(-2),['security','generate']);assert.equal(dailyUsage(storage,clock).count,2);
const diagnostic=(code,status,stage='security')=>pennyError({code,customData:{httpStatus:status}},stage==='generation',stage);
assert.match(diagnostic('appCheck/recaptcha-error').message,/reCAPTCHA security script/);
assert.match(diagnostic('appCheck/throttled',403).message,/temporarily paused/);
assert.match(diagnostic('appCheck/fetch-status-error',429).message,/security-check quota/);
assert.match(diagnostic('ai/error',403,'generation').message,/after the security check/);
assert.equal(diagnostic('ai/error',429,'generation').code,'provider-limit');
assert(!pennyError({code:'bad secret-test-token',message:fakeToken},false,'security').message.includes(fakeToken));
await assert.rejects(createPennyConnection({app,appCheck,getToken:async()=>({}),loadAI:()=>assert.fail('loaded AI')}).prepare(),/no security token/);
await assert.rejects(requestPenny({...timing,config:enabled,question:'sdk error',facts:{},storage,makeModel:async()=>({prepare:async()=>{},initialise:async()=>{throw Error('network')},generateContent(){assert.fail('sent')}})}),e=>e.code==='connection'&&!e.dispatched&&/model-setup/.test(e.message));
assert.equal(dailyUsage(storage,clock).count,2);

const html=readFileSync('index.html','utf8');
assert.match(html,/if\(!explicit\|\|mode!==\x27full\x27\|\|latest.auction/);
assert.match(html,/pennyHistoryForCloud\(priorMessages\)/);
assert.match(html,/return pennyCloudFacts\(latest,own,value,prior,screen\)/);
assert.match(html,/No AI request used/);
assert.match(html,/Retry question/);
assert.match(html,/ask\(prompt,false\)/);
assert.match(html,/pennyVisibleContext\(sourceDialog,latest,own\)/);
assert.doesNotMatch(html,/localCalculatedAdvice/);
assert.match(html,/gameConfirm\('Enable AI conversation\?'/);
console.log('Penny default off, opt-in, quota and cooldown, prompt bound, local fallback and auction guard passed.');

assert.deepEqual(unverifiedPennyAmounts('Cash $100,000 and estimated return $1,876.',{cash:100000,quote:{return:1876}}),[]);
assert.deepEqual(unverifiedPennyAmounts('Your future balance is $177,480 or NZD 262k.',{cash:100000}),[177480,262000]);

// Regression for the live screenshot: do not discard an otherwise useful
// answer or consume another request because Gemini invented a cash buffer.
mem.clear();clock=start;
const gameFacts={currency:'fictional NZ game dollars',cash:100000,board:[
 {name:'Harbour House',unit:'share bundle',available:true,canBuyNow:false,yourPurchaseQuote:40000,cashAfter:60000,netGainAfterTaxAndRepayments:1876},
 {name:'Waikato Pastures',unit:'share bundle',available:true,canBuyNow:true,yourPurchaseQuote:30000,cashAfter:70000,netGainAfterTaxAndRepayments:1234},
 {name:'Unavailable offer',unit:'share bundle',available:false,canBuyNow:false,yourPurchaseQuote:10000,cashAfter:90000,netGainAfterTaxAndRepayments:10000},
 {name:'Unaffordable offer',unit:'whole property',available:true,canBuyNow:false,yourPurchaseQuote:320000,cashAfter:-220000,netGainAfterTaxAndRepayments:13936}
]};
let requests=0,parsed;
const reply=await requestPenny({...timing,config:enabled,question:'What should I look to buy first?',facts:gameFacts,storage,makeModel:async()=>({generateContent:async prompt=>{requests++;parsed=JSON.parse(prompt);return {response:{text:()=> 'Look for Harbour House. Retain a $25,000 cash buffer. Its price is $40,000. Consider the next eligible landing.'}}}})});
assert.equal(requests,1);assert.equal(dailyUsage(storage,clock).count,1);
assert.match(reply,/Look for Harbour House/);assert.match(reply,/Its price is \$40,000/);assert(!reply.includes('$25,000'));
assert.match(reply,/Current game quotes/);assert.match(reply,/\$60,000 cash remaining/);assert.match(reply,/\$1,876 estimated net recurring cash/);
assert.match(reply,/Conditional on an eligible purchase; not available now/);assert.match(reply,/Available now/);
assert(!reply.includes('Unavailable offer'));assert(!reply.includes('Unaffordable offer'));
assert.deepEqual(parsed.gameFacts.firstPurchaseCandidates.map(r=>r.name),pennyPurchaseCandidates(gameFacts).map(r=>r.name));
assert.equal(gameFacts.firstPurchaseCandidates,undefined);
assert.match(pennyVerifiedReply('Your future balance is $177,480. You can consider your career.',gameFacts,'Balance?'),/You can consider your career/);
assert(!pennyVerifiedReply('Your future balance is $177,480.',gameFacts,'Balance?').includes('$177,480'));
assert.equal(pennyVerifiedReply('Your cash is $100,000.',gameFacts,'Cash?'),'Your cash is $100,000.');
assert(pennyVerifiedReply('x'.repeat(7000)+' $177,480',gameFacts,'What should I buy first?').length<=ANSWER_LIMIT);
console.log('First-purchase advice preserves useful prose, includes engine quotes, and dispatches once.');
