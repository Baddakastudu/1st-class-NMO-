/* NMO Champions — original practice question generator and learner progress engine.
   Demo mode stores progress in this browser. Add Supabase settings in config.js and apply
   supabase/schema.sql to enable cross-device accounts and server-side attempt history. */
(() => {
const cfg = window.NMO_CONFIG || {};
const hasSupabase = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
const db = hasSupabase ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
const $ = id => document.getElementById(id);
const STORAGE = 'nmo_champions_v1';
let state = loadState(), studentId = state.activeStudent, selectedSubject = 'Mixed';
let session = [], current = 0, answers = [], busy = false;

function loadState(){try{return JSON.parse(localStorage.getItem(STORAGE))||{students:[],activeStudent:null,attempts:[],mistakes:[]}}catch{return {students:[],activeStudent:null,attempts:[],mistakes:[]}}}
function saveState(){localStorage.setItem(STORAGE,JSON.stringify(state))}
function id(prefix){return prefix+'_'+Math.random().toString(36).slice(2,10)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){$('toast').textContent=msg;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),2600)}
function addStudent(name){const s={id:id('learner'),name:name.trim(),createdAt:new Date().toISOString()};state.students.push(s);state.activeStudent=s.id;studentId=s.id;saveState();renderProfiles();renderDashboard()}
function activeStudent(){return state.students.find(s=>s.id===studentId)}
function renderProfiles(){const sel=$('student-select');sel.innerHTML=state.students.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('');if(!state.students.length){addStudent('Learner 1');return}sel.value=studentId||state.students[0].id;studentId=sel.value;state.activeStudent=studentId;saveState()}
function question(id,subject,topic,difficulty,text,options,answer,explanation,tip,visual=''){return {id,subject,topic,difficulty,text,options,answer,explanation,tip,visual}}
function buildBank(){
 const q=[];
 const add=(...a)=>q.push(question(...a));
 // Mathematics: generated, checked arithmetic practice with varied values.
 for(let i=1;i<=60;i++){
  const a=12+i*3,b=5+(i*7)%19,op=i%4;
  if(op===0){let x=a+b;add(`M${i}`,'Mathematics','Addition','EASY',`What is ${a} + ${b}?`,[String(x),String(x+2),String(x-2),String(x+10)],0,`Add the ones first: ${a} + ${b} = ${x}.`,`You can split a number into tens and ones to add more easily.`,'🧮')}
  else if(op===1){let x=a-b;add(`M${i}`,'Mathematics','Subtraction','EASY',`What is ${a} − ${b}?`,[String(x+2),String(x),String(x-2),String(a+b)],1,`Subtract ${b} from ${a}: the difference is ${x}.`,`Check subtraction by adding your answer back to ${b}.`,'➖')}
  else if(op===2){let x=(i%9+2)*(i%5+2),u=i%9+2,v=i%5+2;add(`M${i}`,'Mathematics','Multiplication','MEDIUM',`There are ${u} bags with ${v} marbles in each. How many marbles are there altogether?`,[String(x+u),String(x),String(x-v),String(u+v)],1,`${u} groups of ${v} means ${u} × ${v} = ${x}.`,`Equal groups can be solved using multiplication.`,'🔵')}
  else {let d=i%8+2,n=d*(i%7+3);add(`M${i}`,'Mathematics','Division','MEDIUM',`${n} stickers are shared equally among ${d} children. How many does each child get?`,[String(d),String(n/d),String(n-d),String(n/d+1)],1,`${n} ÷ ${d} = ${n/d}. Each child receives ${n/d}.`,`Division is equal sharing.`,'🎟️')}
 }
 // Logical reasoning: number sequences and simple classification.
 for(let i=1;i<=40;i++){
  const start=2+i,step=2+(i%6),last=start+step*3;
  if(i%2){add(`R${i}`,'Logical Reasoning','Number patterns','MEDIUM',`Find the next number: ${start}, ${start+step}, ${start+2*step}, ${last}, ___`,[String(last+step+1),String(last+step),String(last+2),String(last-step)],1,`Each number increases by ${step}. So ${last} + ${step} = ${last+step}.`,`Look at the difference between neighbouring numbers.`,'🔢')}
  else {const odd=['triangle','square','circle','rectangle'][i%4],opts=['triangle','square','circle','rectangle'];let ans=opts.indexOf(odd);add(`R${i}`,'Logical Reasoning','Odd one out','EASY',`Which shape has no corners?`,['Triangle','Square','Circle','Rectangle'],2,`A circle has no corners or straight sides. The other shapes have corners.`,`Check each object's properties, not just its appearance.`,'🔺')}
 }
 const science=[
 ['S1','Which part of a plant usually absorbs water from the soil?',['Leaves','Roots','Flowers','Fruit'],1,'Roots absorb water and minerals from the soil.','Roots also help anchor the plant.','🌱'],
 ['S2','Which state of water is water vapour?',['Solid','Liquid','Gas','Ice'],2,'Water vapour is water in its gaseous state.','Heating liquid water can make it evaporate.','💨'],
 ['S3','Which organ helps humans breathe?',['Stomach','Lungs','Kidneys','Brain'],1,'The lungs take oxygen from the air and release carbon dioxide.','Your lungs work with the breathing muscles.','🫁'],
 ['S4','Which force pulls objects towards Earth?',['Friction','Magnetism','Gravity','Sound'],2,'Gravity attracts objects towards Earth.','Gravity also keeps the Moon in orbit around Earth.','🌍'],
 ['S5','Which of these is a source of light?',['Mirror','The Sun','The Moon','A book'],1,'The Sun produces its own light. A mirror reflects light.','A luminous object makes its own light.','☀️'],
 ['S6','What do bees collect from flowers to help make honey?',['Sand','Nectar','Pebbles','Leaves'],1,'Bees collect nectar from flowers and use it to make honey.','Pollination is another important job bees help with.','🐝'],
 ['S7','Which material is attracted to a magnet?',['Wood','Plastic','Iron','Paper'],2,'Iron is a magnetic material.','Many objects contain iron even when they are coated.','🧲'],
 ['S8','Which planet is known as the Red Planet?',['Venus','Mars','Jupiter','Saturn'],1,'Mars looks reddish because of iron-rich dust on its surface.','Mars is the fourth planet from the Sun.','🪐'],
 ['S9','What do humans need to breathe in to release energy from food?',['Oxygen','Helium','Steam','Smoke'],0,'The body uses oxygen during cellular respiration to release energy from food.','Air contains several gases, including oxygen.','🫧'],
 ['S10','Which animal is a mammal?',['Frog','Shark','Dolphin','Crocodile'],2,'Dolphins are mammals: they breathe air and feed milk to their young.','Not all mammals live on land.','🐬'],
 ['S11','What is the main natural source of energy for Earth?',['The Sun','The Moon','Clouds','The ocean floor'],0,'Sunlight powers weather, helps plants grow and warms Earth.','Plants capture sunlight during photosynthesis.','🌞'],
 ['S12','Which object is transparent?',['Clear glass','Brick','Wooden board','Cardboard'],0,'Clear glass lets most light pass through, so you can see through it.','Transparent materials allow light to pass through.','🔍']
 ];
 science.push(
 ['S13','Which part of the body pumps blood around the body?',['Lungs','Heart','Stomach','Liver'],1,'The heart is a muscular organ that pumps blood around the body.','Blood carries oxygen and nutrients to body cells.','❤️'],
 ['S14','What is the process by which green plants make food using sunlight?',['Digestion','Evaporation','Photosynthesis','Condensation'],2,'Photosynthesis uses light energy to help plants make food.','The word photo relates to light.','🌿'],
 ['S15','Which of these animals is an insect?',['Spider','Earthworm','Butterfly','Snail'],2,'A butterfly is an insect. Insects have six legs.','Spiders are arachnids and have eight legs.','🦋']
 );
 science.forEach((x,i)=>add(x[0],'Science',['Plants','Matter','Human body','Forces','Light','Animals'][i%6],i<5?'EASY':'MEDIUM',x[1],x[2],x[3],x[4],x[5],x[6]));
 const english=[
 ['E1','Choose the correctly spelled word.',['Beautifull','Beautiful','Beutiful','Beautifal'],1,'“Beautiful” is spelled B-E-A-U-T-I-F-U-L.','Say the word slowly and notice its letter groups.','🔤'],
 ['E2','Which word is a noun in this sentence: “The rabbit hops quickly”?',['quickly','hops','rabbit','the'],2,'“Rabbit” is a noun because it names an animal.','A noun names a person, place, animal or thing.','🐇'],
 ['E3','Choose the opposite of “ancient”.',['Old','Modern','Historic','Past'],1,'“Modern” means recent or current, the opposite of ancient.','Antonyms are words with opposite meanings.','⏳'],
 ['E4','Choose the correct plural of “child”.',['Childs','Childes','Children','Childrens'],2,'The plural of child is children. It is an irregular plural.','Some English plurals do not simply add -s.','👧'],
 ['E5','Which punctuation mark ends a question?',['Full stop','Comma','Question mark','Apostrophe'],2,'A question mark (?) is used at the end of a direct question.','Read the sentence aloud to hear whether it asks something.','❓'],
 ['E6','Choose the verb: “Mira paints a picture.”',['Mira','paints','picture','a'],1,'“Paints” is the verb because it tells what Mira does.','A verb often expresses an action or state.','🎨'],
 ['E7','What is a synonym for “happy”?',['Joyful','Angry','Tired','Afraid'],0,'Joyful has a similar meaning to happy.','Synonyms have similar meanings.','😊'],
 ['E8','Choose the correct article: “___ apple a day”.',['A','An','Thee','No article'],1,'Use “an” before a vowel sound: “an apple”.','Choose a or an based on the sound that follows.','🍎']
 ];
 english.push(
 ['E9','Choose the past tense of “go”.',['Goed','Gone','Went','Going'],2,'The past tense of go is went.','Some common verbs have irregular past-tense forms.','🚶'],
 ['E10','Which word is an adjective in “The bright star twinkled”?',['star','twinkled','bright','the'],2,'“Bright” describes the star, so it is an adjective.','Adjectives describe nouns.','⭐'],
 ['E11','Choose the correct word: “They ___ playing outside.”',['is','am','are','be'],2,'“They are playing” is the correct subject-verb agreement.','Use are with they, we and you.','⚽'],
 ['E12','What is the meaning of “enormous”?',['Tiny','Very large','Quiet','Colourful'],1,'Enormous means very large.','Use nearby words to help infer meaning.','🐘'],
 ['E13','Which is a complete sentence?',['Because it rained','Under the table','The birds are singing.','After lunch'],2,'“The birds are singing.” expresses a complete thought.','A sentence needs a complete idea.','🐦'],
 ['E14','Choose the correctly punctuated sentence.',['where are you.','Where are you?','where are you?','Where are you,'],1,'A question begins with a capital letter and ends with a question mark.','Check capitals and end punctuation.','✍️'],
 ['E15','Which word is a pronoun?',['Ravi','They','Garden','Jump'],1,'“They” is a pronoun that can stand in place of a noun.','Pronouns include I, you, he, she, it, we and they.','👥']
 );
 english.forEach(x=>add(x[0],'English','Vocabulary & grammar','EASY',x[1],x[2],x[3],x[4],x[5],x[6]));
 const gk=[
 ['G1','Which is the largest ocean on Earth?',['Atlantic Ocean','Indian Ocean','Pacific Ocean','Arctic Ocean'],2,'The Pacific Ocean is the largest ocean on Earth.','The Pacific lies between Asia/Australia and the Americas.','🌊'],
 ['G2','How many days are there in a leap year?',['365','366','364','360'],1,'A leap year has 366 days, including 29 February.','Leap years help keep the calendar aligned with Earth’s orbit.','📅'],
 ['G3','Which instrument is used to measure temperature?',['Barometer','Thermometer','Compass','Ruler'],1,'A thermometer measures temperature.','A barometer measures air pressure.','🌡️'],
 ['G4','Which direction does the Sun appear to rise from?',['North','South','East','West'],2,'The Sun appears to rise in the east because Earth rotates from west to east.','It appears to move across the sky during the day.','🌅'],
 ['G5','What is the capital city of Japan?',['Seoul','Beijing','Tokyo','Bangkok'],2,'Tokyo is the capital of Japan.','Japan is an island country in East Asia.','🗾'],
 ['G6','Which bird is famous for its ability to mimic sounds?',['Penguin','Parrot','Ostrich','Swan'],1,'Many parrot species can imitate sounds they hear.','Parrots are known for intelligence and strong curved beaks.','🦜'],
 ['G7','How many sides does a hexagon have?',['Five','Six','Seven','Eight'],1,'A hexagon has six sides.','The prefix “hexa-” means six.','⬡'],
 ['G8','Which is the national animal of India?',['Lion','Bengal tiger','Elephant','Peacock'],1,'The Bengal tiger is the national animal of India.','The peacock is India’s national bird.','🐅']
 ];
 gk.push(
 ['G9','Which shape has three sides?',['Square','Triangle','Pentagon','Circle'],1,'A triangle has three sides.','The prefix tri- means three.','🔺'],
 ['G10','Which gas do plants take in from the air during photosynthesis?',['Oxygen','Carbon dioxide','Helium','Hydrogen'],1,'Plants take in carbon dioxide during photosynthesis.','Plants also release oxygen during photosynthesis.','🍃']
 );
 gk.forEach(x=>add(x[0],'General Knowledge','Everyday knowledge','EASY',x[1],x[2],x[3],x[4],x[5],x[6]));
 return q;
}
const BANK=buildBank();
function getAttempts(){return state.attempts.filter(a=>a.studentId===studentId).sort((a,b)=>new Date(b.completedAt)-new Date(a.completedAt))}
function recentQuestionIds(){return new Set(getAttempts().slice(0,5).flatMap(a=>a.questionIds||[]))}
function selectQuestions(subject){
 const eligible=BANK.filter(q=>subject==='Mixed'||q.subject===subject);
 const excluded=recentQuestionIds();
 let pool=eligible.filter(q=>!excluded.has(q.id));
 if(subject==='Mixed'){
  const quotas={'Mathematics':10,'Logical Reasoning':7,'Science':3,'English':3,'General Knowledge':2};
  let chosen=[];
  for(const [s,n] of Object.entries(quotas)){
   const p=pool.filter(q=>q.subject===s).sort(()=>Math.random()-.5);
   chosen.push(...p.slice(0,n));
  }
  if(chosen.length<25){const used=new Set(chosen.map(q=>q.id));chosen.push(...pool.filter(q=>!used.has(q.id)).sort(()=>Math.random()-.5).slice(0,25-chosen.length))}
  if(chosen.length<25)throw new Error('Not enough unused questions for a 25-question session. Complete more original question content before practising again.');
  return chosen.sort(()=>Math.random()-.5).slice(0,25);
 }
 if(pool.length<25)throw new Error(`There are only ${pool.length} unused ${subject} questions available after applying the five-session repeat rule. More questions need to be added before another full session can start.`);
 return pool.sort(()=>Math.random()-.5).slice(0,25);
}
function show(view){['welcome-view','quiz-view','result-view','parent-view'].forEach(v=>$(v).classList.toggle('hidden',v!==view));window.scrollTo({top:0,behavior:'smooth'})}
function startSession(){
 if(!activeStudent()){toast('Please add a learner first.');return}
 try{session=selectQuestions(selectedSubject)}catch(e){toast(e.message);return}
 current=0;answers=[];busy=false;$('quiz-subject').textContent=selectedSubject==='Mixed'?'Mixed practice':selectedSubject;
 show('quiz-view');renderQuestion();
}
function renderQuestion(){
 const q=session[current];$('question-counter').textContent=`Question ${current+1} of 25`;$('question-number').textContent=String(current+1).padStart(2,'0');$('progress-bar').style.width=((current)/25*100)+'%';
 $('question-topic').textContent=q.topic.toUpperCase();$('question-text').textContent=q.text;$('difficulty').textContent=q.difficulty;
 $('question-visual').textContent=q.visual;$('question-visual').classList.toggle('hidden',!q.visual);
 $('feedback').classList.add('hidden');$('feedback').classList.remove('incorrect');$('next-btn').textContent=current===24?'See my results →':'Next question →';
 $('options').innerHTML=q.options.map((o,i)=>`<button class="option" data-index="${i}"><span class="letter">${'ABCD'[i]}</span><span>${esc(o)}</span></button>`).join('');
 $('options').querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>choose(Number(btn.dataset.index))));
}
function choose(index){
 if(busy)return;busy=true;const q=session[current],correct=index===q.answer;answers.push({questionId:q.id,selected:index,correct});
 $('options').querySelectorAll('button').forEach((b,i)=>{b.disabled=true;if(i===q.answer)b.classList.add('correct');else if(i===index)b.classList.add('wrong')});
 $('feedback').classList.remove('hidden');$('feedback').classList.toggle('incorrect',!correct);
 $('feedback-icon').textContent=correct?'✓':'↻';$('feedback-heading').textContent=correct?'That’s correct!':'Good try — let’s learn it.';
 $('explanation').textContent=q.explanation;$('learning-tip').textContent='Remember: '+q.tip;
}
function nextQuestion(){if(!busy)return;if(current<24){current++;busy=false;renderQuestion()}else finishSession()}
async function finishSession(){
 const correct=answers.filter(a=>a.correct).length;
 const attempt={id:id('attempt'),studentId,subject:selectedSubject,completedAt:new Date().toISOString(),score:correct,total:25,questionIds:session.map(q=>q.id),answers:answers.map((a,i)=>({...a,questionText:session[i].text,subject:session[i].subject,explanation:session[i].explanation}))};
 state.attempts.push(attempt);
 answers.forEach((a,i)=>{if(!a.correct){const q=session[i];if(!state.mistakes.some(m=>m.studentId===studentId&&m.questionId===q.id))state.mistakes.push({studentId,questionId:q.id,question:q.text,subject:q.subject,explanation:q.explanation,tip:q.tip})}});
 saveState();
 if(db){try{await syncAttempt(attempt)}catch(e){console.error(e);toast('Saved on this device. Cloud sync needs attention.')}} 
 $('progress-bar').style.width='100%';$('final-score').textContent=`${correct}/25`;$('correct-stat').textContent=correct;$('review-stat').textContent=25-correct;
 $('result-subtitle').textContent=`${activeStudent().name}, you completed ${selectedSubject.toLowerCase()} practice.`;
 $('encouragement').textContent=correct>=22?'Excellent work! Your careful thinking is paying off.':correct>=17?'Great effort. Review the explanations and keep practising.':'You completed all 25 questions — that is progress. Revisit the tricky ideas and try again.';
 show('result-view');
}
async function syncAttempt(a){
 // Profiles and attempts are saved with row-level security; user identity comes from Supabase Auth.
 const {data:{user}}=await db.auth.getUser();if(!user)throw new Error('Sign in is required for cloud sync.');
 const {data:profile,error:pErr}=await db.from('learners').upsert({id:a.studentId,user_id:user.id,nickname:activeStudent().name}).select().single();if(pErr)throw pErr;
 const {error}=await db.from('attempts').insert({id:a.id,learner_id:profile.id,subject:a.subject,score:a.score,total:a.total,question_ids:a.questionIds,answers:a.answers,completed_at:a.completedAt});if(error)throw error;
}
function renderDashboard(){
 const attempts=getAttempts(),mistakes=state.mistakes.filter(m=>m.studentId===studentId);
 $('session-count').textContent=`${attempts.length} sessions completed`;$('recent-score').textContent=attempts.length?`${attempts[0].score}/25 correct`:'Ready when you are';$('mistake-count').textContent=`${mistakes.length} questions to revisit`;
 $('parent-sessions').textContent=attempts.length;$('parent-average').textContent=attempts.length?Math.round(attempts.reduce((s,a)=>s+a.score,0)/attempts.length*100/25)+'%':'—';$('parent-mistakes').textContent=mistakes.length;
 $('history-list').innerHTML=attempts.length?attempts.slice(0,12).map(a=>`<div class="history-item"><span><b>${esc(a.subject)}</b><small>${new Date(a.completedAt).toLocaleString()}</small></span><b>${a.score}/25</b></div>`).join(''):'<p class="muted">No completed sessions yet.</p>';
 $('mistake-list').innerHTML=mistakes.length?mistakes.map(m=>`<div class="mistake-item"><span><b>${esc(m.question)}</b><small>${esc(m.subject)} · ${esc(m.explanation)}</small></span></div>`).join(''):'<p class="muted">Your notebook is empty. Incorrect answers will appear here after a session.</p>';
}
function init(){
 $('connection-status').textContent=hasSupabase?'Cloud configured':'Demo mode';
 if(!state.students.length)addStudent('Learner 1');else renderProfiles();
 $('student-select').addEventListener('change',e=>{studentId=e.target.value;state.activeStudent=studentId;saveState();renderDashboard()});
 $('add-student-btn').onclick=()=>$('new-student').classList.toggle('hidden');
 $('save-student-btn').onclick=()=>{const n=$('student-name').value.trim();if(!n){toast('Enter a nickname.');return}addStudent(n);$('student-name').value='';$('new-student').classList.add('hidden')};
 $('subject-grid').querySelectorAll('button').forEach(b=>b.onclick=()=>{selectedSubject=b.dataset.subject;$('subject-grid').querySelectorAll('button').forEach(x=>x.classList.toggle('selected',x===b))});
 $('start-btn').onclick=startSession;$('next-btn').onclick=nextQuestion;$('home-btn').onclick=()=>{show('welcome-view');renderDashboard()};
 $('exit-quiz').onclick=()=>{if(confirm('Exit this session? Your incomplete session will not count as a completed attempt.')){show('welcome-view');renderDashboard()}};
 $('parent-btn').onclick=()=>{renderDashboard();show('parent-view')};$('parent-back').onclick=()=>show('welcome-view');
 renderDashboard();
}
init();
})();