// Exercise the actual Study Hub vocabulary code in a lightweight DOM fixture.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html','utf8');
const data = html.match(/const words=.*?;\nconst requiredVocabularyCount=27;/s)[0];
const start = html.indexOf("const masteryKey=");
const end = html.indexOf("function renderGlossary()",start);
assert(start>=0 && end>start);
const script = data + '\n' + html.slice(start,end);
const storage = new Map();
function launch(blocked=false) {
  const elements = new Map();
  const document = {getElementById(id) {
    if (!elements.has(id)) elements.set(id,{value:id==='vocab-set'?'required':id==='vocab-direction'?'word':'',setAttribute(name,value){this[name]=value}});
    return elements.get(id);
  }};
  const localStorage = {
    getItem(k){if(blocked)throw Error('disabled');return storage.get(k)||null},
    setItem(k,v){if(blocked)throw Error('disabled');storage.set(k,v)},
    removeItem(k){if(blocked)throw Error('disabled');storage.delete(k)}
  };
  const ctx=vm.createContext({document,localStorage,confirm:()=>true});
  vm.runInContext(script,ctx);
  return {el:id=>document.getElementById(id),ctx};
}
let {el,ctx}=launch();
assert.equal(el('flash-count').textContent,'Card 1 of 27');
assert.equal(el('got-it').disabled,true);
assert.equal(vm.runInContext('words.length',ctx),34);
const official=['Engineering Design Process (EDP)','Prototype','Sketch','Research','Solution','Evaluation','STEM','STEAM','Model','Communication','Collaboration','Simple machines','Wheel and axle','Inclined plane','Lever','Pulley','Wedge','Screw','Gears','Engineering','Optimize','Criteria','Constraints','Brainstorm','Analyze','Weight distribution','Weight capacity'];
assert.equal(JSON.stringify(vm.runInContext('words.slice(0,27).map(w=>w[0])',ctx)),JSON.stringify(official));
el('flip').onclick(); assert.equal(el('got-it').disabled,false);
el('need-practice').onclick();assert.match(el('mastery-summary').textContent,/1 need practice/);
el('flip').onclick();el('got-it').onclick();assert.match(el('mastery-summary').textContent,/1 of 27 required terms marked Got it/);
el('vocab-set').value='focus';el('vocab-set').onchange();
assert.equal(el('flash-word').textContent,official[0]);assert.match(el('flash-count').textContent,/of 26/);
el('vocab-direction').value='meaning';el('vocab-direction').onchange();el('flip').onclick();assert.equal(el('flash-definition').textContent,official[0]);
el('got-it').onclick();assert.match(el('flash-count').textContent,/of 25/);
({el,ctx}=launch());assert.match(el('mastery-summary').textContent,/2 of 27/);
el('vocab-set').value='focus';el('vocab-set').onchange();
for(let i=0;i<25;i++){el('flip').onclick();el('got-it').onclick();}
assert.equal(el('flash-count').textContent,'Review complete');
assert.equal(el('next').disabled,true);
el('clear-mastery').onclick();assert.match(el('mastery-summary').textContent,/0 of 27/);
assert.equal(el('flash-count').textContent,'Card 1 of 27');
el('vocab-set').value='Engineering steps';el('vocab-set').onchange();assert.equal(el('flash-count').textContent,'Card 1 of 7');
({el,ctx}=launch(true));el('flip').onclick();el('got-it').onclick();assert.match(el('mastery-notice').textContent,/only for this visit/);
assert(html.includes('if(!isOpen(i))'),'Practice date gate retained');
console.log('Passed official vocabulary coverage, mastery, focus, persistence, reverse review, clear progress and storage fallback.');
