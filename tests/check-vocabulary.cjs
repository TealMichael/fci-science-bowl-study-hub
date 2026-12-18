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


// Source-verified workout regression checks (IASP 2026–27 documents).
function jsonConstant(name) {
  const match=html.match(new RegExp('^const '+name+'=([^\\n]+);$','m'));
  assert(match, 'Missing bank: '+name);
  return JSON.parse(match[1]);
}
const authored=jsonConstant('authored'), decemberFocus=jsonConstant('decemberFocus');
const wordsForAudit=jsonConstant('words'), distractors=jsonConstant('vocabularyDistractors');
assert.equal(authored.length,56);
assert.equal(decemberFocus.length,28);
assert.equal(wordsForAudit.length,34);
assert.equal(distractors.length,wordsForAudit.length);
const allWorkoutQuestions=[...authored,...decemberFocus,...wordsForAudit.map((w,i)=>({
  id:'vocabulary-'+i, answer:w[0], choices:[w[0],...distractors[i].map(j=>wordsForAudit[j][0])]
}))];
assert.equal(new Set(allWorkoutQuestions.map(q=>q.id)).size,118);
for(const q of allWorkoutQuestions) {
  assert.equal(q.choices.length,4,q.id);
  assert.equal(new Set(q.choices).size,4,q.id);
  assert.equal(q.choices.filter(c=>c===q.answer).length,1,q.id);
}
function item(prefix) {
  const q=allWorkoutQuestions.find(q=>q.id===prefix||q.id.startsWith(prefix+'-'));
  assert(q,'Missing '+prefix);
  return q;
}
// Values transcribed independently from Supply List, Experiment and Handbook.
const expected={
 'dec18-focus-1':'2',
 'dec18-focus-2':'No. It needs 2 more inches of string.',
 'dec18-focus-3':'1 yard of each',
 'dec18-focus-4':'10',
 'dec18-focus-5':'5',
 'dec18-focus-6':'8 letter-size sheets',
 'dec18-focus-7':'Two empty plastic 16-ounce bottles',
 'dec18-focus-8':'1',
 'dec18-focus-9':'2 cups, 4 rubber bands, 7 sheets of cardstock',
 'dec18-focus-10':'Ping-pong ball',
 'dec18-focus-11':'Attach it to the tabletop without touching the wall.',
 'dec18-focus-12':'Above the top of the wall',
 'dec18-focus-13':'12 inches',
 'dec18-focus-14':'They remain on the build side while their device reaches the ball.',
 'dec18-focus-15':'When the device crosses the fence line',
 'r2-4-1':"12 inches high, across the table's length",
 'r2-4-2':'2 inches wide × 1 inch high',
 'r2-4-3':'3 inches from the wall, aligned with the opening and beneath the branch',
 'r2-4-4':'45° from the wall, extending 4–6 inches onto the test side',
 'r2-4-5':'A 1-inch-thick rod',
 'r2-4-6':'A fresh full set of the listed materials',
 'r2-4-7':'Design drawing, supply list and simple machines used',
 'r2-4-10':'Team and Experiment',
 'r2-4-11':'90 minutes',
 'r2-4-12':'12 points'
};
for(const [id,answer] of Object.entries(expected)) assert.equal(item(id).answer,answer,id);
const stringPlan=item('dec18-focus-2');
const material=item('dec18-focus-9');
assert.deepEqual(decemberFocus.filter(q=>q.checkKit).map(q=>q.id),[stringPlan.id,material.id]);
assert.match(stringPlan.prompt,/two 19-inch pieces of string, 9 sticks and 2 empty 16-ounce plastic water bottles/);
assert.equal(stringPlan.answer,'No. It needs '+(2*19-36)+' more inches of string.');
assert.match(stringPlan.explanation,/10 sticks and 2 bottles/);
const withinKit=material.choices.filter(c=>{
  const n=c.match(/\d+/g).map(Number);
  return n.length===3&&n[0]<=2&&n[1]<=5&&n[2]<=8;
});
assert.deepEqual(withinKit,[material.answer]);
assert.match(item('r2-2-9').prompt,/correct order/i);
assert.equal(item('r2-2-9').answer,'Define → Ask → Imagine → Plan → Prototype → Test → Improve');
assert.match(item('dec18-focus-20').prompt,/correct order/i);
assert.equal(item('dec18-focus-20').answer,'Plan → Prototype → Test → Improve');
assert.equal(item('r2-3-2').answer,((25+26+30)/3)+' cm');
assert.equal(item('r2-3-9').answer,'A, because its range is '+(41-38)+' seconds.');
assert.equal(item('r2-1-14').answer,'Two');
assert(html.includes("day>='2026-12-15'&&day<='2026-12-18'"));
console.log('Passed 118 workout question structure checks, 25 source-fact checks, material combinations, EDP order and selected calculation regressions.');

// Exercise the real picker across calendar modes without a database or network.
const workout = html.slice(html.indexOf('const authored='),html.indexOf('function render(){byId(\'workout-progress\')'));
const simulate=vm.runInNewContext(data+'\n'+workout+`
function screen(){}
function render(){}
(day)=>{
  schoolDate=()=>day;
  Date=class extends RealDate {constructor(){super(day+'T12:00:00Z')}};
  begin();
  return session.map(q=>({id:q.id,topic:q.topic,kit:!!q.checkKit,
    ok:choices(q).filter(c=>c===q.answer).length===1}));
}`,{document:{getElementById:()=>({})},localStorage:{getItem:()=>null},window:{addEventListener(){}},mastery:new Map(),RealDate:Date,Intl,CONFIG:{timeZone:'America/Indiana/Indianapolis'},schoolDate:()=> '2026-12-16'});
for (const day of ['2026-12-14','2026-12-15','2026-12-18','2027-01-06']) {
  for(let i=0;i<40;i++){
    const set=simulate(day);
    const focused=day>='2026-12-15'&&day<='2026-12-18';
    assert.equal(set.length,8);
    assert.equal(new Set(set.map(q=>q.id)).size,8);
    assert(set.every(q=>q.ok&&q.id.startsWith('dec18-focus-')===focused));
    assert.equal(set.filter(q=>q.kit).length,focused?1:0);
  }
}
assert.match(item('r2-2-14').explanation,/sugar/i);
assert.doesNotMatch(item('r2-2-14').explanation,/first question/i);
assert.match(item('r2-1-5').prompt,/vertical/);
assert.match(item('dec18-focus-14').choices[2],/onto the test side/);
assert.match(item('dec18-focus-28').answer,/4 attempts, time N\/A/);
assert.match(item('r2-3-2').prompt,/25 cm, 26 cm and 30 cm/);
assert.equal(item('r2-3-2').answer,'27 cm');
assert.match(wordsForAudit[15][1],/grooved wheel/);
assert.match(wordsForAudit[24][2],/60.*54.*48/);
assert.match(wordsForAudit[30][2],/drawing.*supplies.*simple machines/);
assert.match(item('dec18-focus-18').answer,/labeled drawing/);
assert.match(html,/two vertical sections/i);
assert.match(html,/10-tooth gear.*20-tooth gear/);
assert.match(html,/maximum load/i);
assert.doesNotMatch(html,/The first question investigates/);

const clockCode=html.slice(html.indexOf("const localDateFormat="),html.indexOf("function displayDate("));
const winterContext=vm.createContext({document:{getElementById:()=>({})},localStorage:{getItem:()=>null},window:{addEventListener(){}},mastery:new Map(),CONFIG:{timeZone:'America/Indiana/Indianapolis'}});
vm.runInContext(data+'\n'+clockCode+'\n'+workout,winterContext);
const inspect=code=>vm.runInContext(code,winterContext);
for (const [utc,active] of [['2026-12-18T13:59:59Z',false],['2026-12-18T14:00:00Z',true],['2026-12-25T00:00:00Z',true],['2027-01-05T13:14:59Z',true],['2027-01-05T13:15:00Z',false],['2027-01-06T00:00:00Z',false]]) {
  assert.equal(inspect('winterActive(new Date("'+utc+'"))'),active,utc);
}
const winter=inspect('winterBank');
assert.equal(winter.length,inspect("winterGroups.flatMap(g=>g[1]).length"));
assert.equal(inspect('ids.size===bank.length'),true);
assert.equal(new Set(winter.map(q=>q.id)).size,winter.length);
for(const q of winter){
  assert(q.id && q.prompt && q.explanation,q.topic);
  assert.equal(q.choices.length,4);
  assert.equal(new Set(q.choices).size,4);
  assert.equal(q.choices.filter(c=>c===q.answer).length,1,q.id);
}
for(const [id,correct] of [[5,'2:45'],[6,'2 attempts and 1:14'],[7,'3:35'],[8,'4:15'],[4,'10 newtons'],[2,'60 cm']]){
  assert.equal(winter.find(q=>q.id==='winter27-'+id).answer,correct);
}
for(const day of ['2026-12-19','2026-12-31','2027-01-04','2027-01-05']){
 for(let i=0;i<100;i++){
  const set=simulate(day);
  assert.equal(set.length,8);
  assert.equal(new Set(set.map(q=>q.id)).size,8);
  assert.deepEqual([...set.map(q=>q.topic)].sort(),['Design limits','Evidence','Materials','Other machines','Prototypes','Pulleys','Rules','Test records']);
  assert(set.every(q=>q.ok));
 }
}
assert(inspect("history['winter27-5']={correct:false,last:100,count:1};winterSession().some(q=>q.id==='winter27-5')"));
console.log('Passed winter boundaries, '+winter.length+' prompts, missed-item priority and 400 winter workouts.');
