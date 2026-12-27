import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync('index.html','utf8'),online=readFileSync('online.js','utf8');
for(const source of [html,online,readFileSync('firebase-online.js','utf8'),readFileSync('sw.js','utf8')]){
 assert(!/\b(?:alert|confirm|prompt|showPicker)\s*\(/.test(source),'No browser-generated game prompts');
}
assert.match(html,/select\{display:none!important\}/);
assert.match(html,/wrap\.addEventListener\('click',e=>\{e\.preventDefault\(\);e\.stopPropagation\(\)\}/);
assert.match(html,/sel\.dispatchEvent\(new Event\('change',\{bubbles:true\}\)\)/);
class Element {
 constructor(tag,text='',cls=''){this.tag=tag;this.textContent=text;this.className=cls;this.children=[];this.events={};this.attrs={}}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,f){this.events[k]=f}
 close(){this.open=false}
 showModal(){this.open=true}
 remove(){this.removed=true}
}
const el=(...a)=>new Element(...a),body=el('body'),document={body};
const plain=(label,fn)=>Object.assign(el('button',label),{onclick:fn});
const api=Function('el','plain','document',html.slice(html.indexOf('let activeGamePrompt;'),html.indexOf('const setupHelpText='))+';return {gameConfirm,gameMessage}')(el,plain,document);
let result=api.gameConfirm('VPN compatibility','Try another connection','Turn on and reload');
let dialog=body.children.at(-1);
assert(dialog.open&&dialog.className==='game-prompt');
assert.equal(dialog.children[0].textContent,'VPN compatibility');
dialog.children.at(-1).children[0].onclick();
assert.equal(await result,false);
result=api.gameConfirm('Replace save?','Existing save will be replaced','Replace');
dialog=body.children.at(-1);
dialog.children.at(-1).children[1].onclick();
assert.equal(await result,true);
result=api.gameConfirm('Leave lobby?','Give up your place','Leave');
dialog=body.children.at(-1);
let prevented=false;dialog.events.cancel({preventDefault(){prevented=true}});
assert(prevented);assert.equal(await result,false);
result=api.gameMessage('Player transferred','Continue on your new device');
dialog=body.children.at(-1);assert.equal(dialog.children.at(-1).children.length,1);
dialog.children.at(-1).children[0].onclick();assert(await result);
const breakdown=Function(html.slice(html.indexOf('function paydayBreakdown('),html.indexOf('function paydaySections('))+';return paydayBreakdown')();
let b=breakdown({before:14852,after:179862,gross:198000,side:0,tax:99010,living:40000,professional:3500,ordinaryLoss:8000,burnoutLoss:0,bonus:0,income:215148,cost:97628,repay:0});
assert.equal(b.totalIncome,413148);assert.equal(b.totalExpenses,248138);assert.equal(b.net,165010);
assert(!b.income.some(([name])=>name.includes('adjustment')));
b=breakdown({before:10000,after:8500,gross:10000,tax:2000,living:5000,professional:1000,bonus:-500,income:1000,cost:2000,damage:1000,repay:1000});
assert.equal(b.totalIncome-b.totalExpenses,-1500);
assert(b.expenses.some(([label,value])=>label==='Career bonus / business result'&&value===500));
b=breakdown({before:1000,after:2500,salary:1000,income:1000,cost:500,repay:0});
assert.equal(b.net,1500);assert.equal(b.totalIncome-b.totalExpenses,1500);
assert.match(html,/Compare all 20 careers/);
assert.match(html,/Estimated annual salary:/);
assert.match(html,/Normal profitable year:/);
console.log('Styled prompt cancellation and acceptance, no native popup calls, career help, and Payday reconciliation passed.');

// CSS contract: small layouts default to labelled cards; only a sufficiently
// wide actual comparison container opts into the horizontal table.
assert.match(html,/#onlineRoom:has\(\.setup-help-content:not\(\[hidden\]\) \.career-comparison\)\{width:min\(94vw,1040px\)\}/);
assert.match(html,/\.career-comparison\{container-type:inline-size;min-width:0\}/);
assert.match(html,/\.career-comparison tbody tr\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
assert.match(html,/@container \(min-width:720px\)\{\s*\.career-comparison table\{display:table\}/);
assert.match(html,/dialog small,dialog \.field-label[^{}]+\{font-size:1rem;color:var\(--ink\)/);
assert(!html.includes('min-width:390px'),'No fixed minimum width on career comparison');


// Career cards must retain real horizontal padding, even on narrow screens.
// The old padding:10px 0 overrode the generic section's side padding.
assert.match(html,/\.career-section\{[^{}]*padding:clamp\(12px,2vw,20px\)[^{}]*min-width:0;max-width:100%/);
assert.match(html,/\.career-overview\{display:grid;grid-template-columns:minmax\(0,1fr\);gap:clamp\(10px,1.5vw,16px\)/);
assert.match(html,/#setup:has\(#playersetup:not\(\[hidden\]\)\)\{width:100%;max-width:1040px\}/);
assert.match(html,/@container \(max-width:360px\)\{\.career-comparison tbody tr\{grid-template-columns:1fr\}/);
assert.match(html,/\.career-overview \.info-details summary,\.career-comparison \.info-details summary\{min-height:44px/);
console.log('Career card padding, flexible setup width and narrow-container layout contracts passed.');
