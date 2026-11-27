const subjects = [
  { name:'Mathematics', icon:'∑', color:'#657de6', bg:'#eef1ff', tests:240, progress:68 },
  { name:'English Language', icon:'Aa', color:'#ef765f', bg:'#fff0ed', tests:180, progress:42 },
  { name:'Biology', icon:'⚕', color:'#55bda2', bg:'#edf8f4', tests:210, progress:55 },
  { name:'Chemistry', icon:'⚗', color:'#f2bd62', bg:'#fff7e8', tests:195, progress:35 },
  { name:'Physics', icon:'⚛', color:'#9b79ce', bg:'#f4effa', tests:220, progress:61 }
];

const questionBanks = {
  'Mathematics':[
    {q:'If 3x − 7 = 20, find x.', o:['9','8','7','6'], a:0, e:'Adding 7 gives 3x = 27, then divide by 3.'},
    {q:'Find the value of 4² + 3³.', o:['43','33','27','21'], a:0, e:'4² = 16 and 3³ = 27; 16 + 27 = 43.'},
    {q:'The angles of a triangle are 50° and 60°. Find the third angle.', o:['70°','80°','90°','60°'], a:0, e:'Angles in a triangle add up to 180°, so 180 − 110 = 70°.'},
    {q:'Simplify 2(x + 3) − x.', o:['x + 6','x + 3','3x + 6','2x + 3'], a:0, e:'Expand: 2x + 6 − x = x + 6.'},
    {q:'What is the mean of 4, 6, 8 and 10?', o:['7','6','8','9'], a:0, e:'The sum is 28, divided by 4 gives 7.'}
  ],
  'English Language':[
    {q:'Choose the word nearest in meaning to “abundant”.', o:['Scarce','Plentiful','Hidden','Weak'], a:1, e:'Abundant means existing in large quantities.'},
    {q:'Choose the correctly punctuated sentence.', o:['The teacher said come here.','The teacher said, “Come here.”','The teacher said; come here','The teacher, said come here'], a:1, e:'Direct speech requires quotation marks and an appropriate comma.'},
    {q:'Which is the synonym of “brief”?', o:['Long','Short','Loud','Heavy'], a:1, e:'Brief means lasting only a short time.'},
    {q:'Identify the plural of “criterion”.', o:['Criterions','Criterion','Criteria','Criterea'], a:2, e:'The standard plural form of criterion is criteria.'},
    {q:'In “She seems happy”, which word is the verb?', o:['She','Seems','Happy','None'], a:1, e:'“Seems” is the linking verb.'}
  ],
  'Biology':[
    {q:'Which organelle is responsible for aerobic respiration?', o:['Chloroplast','Mitochondrion','Nucleus','Vacuole'], a:1, e:'Mitochondria release usable energy during aerobic respiration.'},
    {q:'Which blood cells defend the body against disease?', o:['Red blood cells','Platelets','White blood cells','Plasma'], a:2, e:'White blood cells are part of the immune system.'},
    {q:'Where does photosynthesis mainly occur in a plant?', o:['Roots','Flowers','Leaves','Bark'], a:2, e:'Leaves contain chloroplasts and provide a large surface area.'},
    {q:'The basic unit of life is the ________.', o:['Tissue','Cell','Organ','System'], a:1, e:'The cell is the structural and functional unit of life.'},
    {q:'Which process produces genetically identical offspring?', o:['Asexual reproduction','Sexual reproduction','Fertilisation','Meiosis'], a:0, e:'Asexual reproduction does not involve gamete fusion.'}
  ],
  'Chemistry':[
    {q:'The pH of a neutral solution at 25°C is:', o:['0','7','14','1'], a:1, e:'Neutral water has a pH of approximately 7.'},
    {q:'Which particle has a negative charge?', o:['Proton','Neutron','Electron','Nucleus'], a:2, e:'Electrons carry negative electric charge.'},
    {q:'The formula for water is:', o:['H₂O','CO₂','NaCl','NH₃'], a:0, e:'A water molecule has two hydrogen atoms and one oxygen atom.'},
    {q:'Which method separates insoluble solids from liquids?', o:['Distillation','Filtration','Crystallisation','Chromatography'], a:1, e:'Filtration traps insoluble solid particles in filter paper.'},
    {q:'A solution with pH 3 is:', o:['Neutral','Acidic','Alkaline','Saturated'], a:1, e:'Solutions with pH below 7 are acidic.'}
  ],
  'Physics':[
    {q:'The SI unit of force is the:', o:['Pascal','Newton','Joule','Watt'], a:1, e:'Force is measured in newtons (N).'},
    {q:'Which quantity is a vector?', o:['Speed','Time','Velocity','Mass'], a:2, e:'Velocity has both magnitude and direction.'},
    {q:'Speed is defined as:', o:['Distance ÷ time','Time ÷ distance','Mass × acceleration','Force ÷ area'], a:0, e:'Average speed equals total distance divided by total time.'},
    {q:'The unit of electrical resistance is:', o:['Volt','Ampere','Ohm','Watt'], a:2, e:'Electrical resistance is measured in ohms.'},
    {q:'Sound travels fastest in:', o:['A vacuum','Gas','Liquid','Solid'], a:3, e:'Particles are closest together in solids, allowing rapid vibration transfer.'}
  ]
};

let currentQuestions=[];
let currentIndex=0;
let answered=new Set();
let selectedAnswers=[];
let quizTimer=null;
let quizSubmitted=false;
let stats=JSON.parse(localStorage.getItem('prephubStats')||'{"answered":0,"correct":0}');
let saved=JSON.parse(localStorage.getItem('prephubSaved')||'[]');

function escapeHtml(text){const el=document.createElement('div');el.textContent=text;return el.innerHTML}

function startTimer(){
  clearInterval(quizTimer);
  const minutes=Number(document.getElementById('timeSelect').value);
  let remaining=minutes*60;
  quizSubmitted=false;
  document.getElementById('submitQuiz').disabled=false;
  document.getElementById('quizResult').hidden=true;
  document.getElementById('questionArea').hidden=false;

  const updateTimer=()=>{
    const mins=Math.floor(remaining/60);
    const secs=remaining%60;
    document.getElementById('timerDisplay').textContent=`${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;
    document.getElementById('timerDisplay').style.color=remaining<=60?'#ef765f':'var(--coral)';
    if(remaining<=0){
      clearInterval(quizTimer);
      submitQuiz(true);
    }
    remaining--;
  };
  updateTimer();
  quizTimer=setInterval(updateTimer,1000);
}

function submitQuiz(auto=false){
  if(quizSubmitted||!currentQuestions.length)return;
  quizSubmitted=true;
  clearInterval(quizTimer);
  document.getElementById('submitQuiz').disabled=true;

  let correctCount=0;
  let answeredCount=0;
  currentQuestions.forEach((q,index)=>{
    if(selectedAnswers[index]!==undefined){
      answeredCount++;
      if(selectedAnswers[index]===q.a)correctCount++;
    }
  });

  stats.answered+=answeredCount;
  stats.correct+=correctCount;
  localStorage.setItem('prephubStats',JSON.stringify(stats));
  renderStats();

  document.getElementById('questionArea').hidden=true;
  document.getElementById('quizResult').hidden=false;
  document.getElementById('resultReason').textContent=auto?'TIME IS OVER — QUIZ AUTO-SUBMITTED':'QUIZ SUBMITTED';
  document.getElementById('resultScore').textContent=`${correctCount} / ${currentQuestions.length}`;
  const percent=Math.round(correctCount/currentQuestions.length*100);
  document.getElementById('resultMessage').textContent=`${percent}% score · ${answeredCount} answered · ${currentQuestions.length-answeredCount} unanswered`;
  showToast(auto?'Time is over. Quiz submitted and marked.':'Quiz submitted and marked.');
}

function reviewQuiz(){
  document.getElementById('quizResult').hidden=true;
  document.getElementById('questionArea').hidden=false;
  currentIndex=0;
  renderQuestion(true);
}

function renderSubjects(targetId){
  const target=document.getElementById(targetId);
  target.innerHTML=subjects.map(s=>`<article class="subject-card" data-subject="${s.name}"><div class="subject-icon" style="color:${s.color};background:${s.bg}">${s.icon}</div><h3>${s.name}</h3><p>${s.tests} practice questions</p></article>`).join('');
  target.querySelectorAll('.subject-card').forEach(card=>card.addEventListener('click',()=>openSubject(card.dataset.subject)));
}

function renderContinue(){
  document.getElementById('continueGrid').innerHTML=subjects.slice(0,3).map(s=>`<article class="continue-card"><div class="subject-icon" style="color:${s.color};background:${s.bg}">${s.icon}</div><div><h3>${s.name}</h3><div class="progress-track"><i style="width:${s.progress}%;background:${s.color}"></i></div><small>${s.progress}% complete</small></div></article>`).join('');
}

function openSubject(name){
  document.getElementById('subjectSelect').value=name;
  switchView('practice');
}

function switchView(view){
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
  document.getElementById(view+'View').classList.add('active');
  document.querySelectorAll('.nav-item[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
  const names={dashboard:'Dashboard',practice:'Practice',subjects:'Subjects',saved:'Saved Questions',progress:'My Progress'};
  document.getElementById('pageTitle').textContent=names[view];
  document.getElementById('sidebar').classList.remove('open');
  if(view==='saved') renderSaved();
  if(view==='progress') renderStats();
}

function populateYears(){
  const select=document.getElementById('yearSelect');
  select.innerHTML=Array.from({length:27},(_,i)=>2026-i).map(y=>`<option>${y}</option>`).join('')+'<option>Mixed</option>';
}

function loadQuestions(){
  const subject=document.getElementById('subjectSelect').value;
  const exam=document.getElementById('examSelect').value;
  const year=document.getElementById('yearSelect').value;
  currentQuestions=questionBanks[subject].map((q,i)=>({...q,subject,exam,year,id:`${subject}-${i}-${year`}));
  currentIndex=0;answered=new Set();selectedAnswers=[];
  document.getElementById('practiceEmpty').hidden=true;
  document.getElementById('quizCard').hidden=false;
  renderQuestion();
  startTimer();
}

function renderQuestion(review=false){
  const q=currentQuestions[currentIndex];
  document.getElementById('quizExam').textContent=`${q.exam} · ${q.subject} · ${q.year}`;
  document.getElementById('quizCount').textContent=`${currentIndex+1} / ${currentQuestions.length}`;
  document.getElementById('quizProgressBar').style.width=`${((currentIndex+1)/currentQuestions.length)*100}%`;
  document.getElementById('questionText').textContent=q.q;
  document.getElementById('answerPanel').hidden=true;
  document.getElementById('saveQuestion').classList.toggle('saved',saved.some(s=>s.id===q.id));
  document.getElementById('options').innerHTML=q.o.map((option,i)=>`<button class="option" data-index="${i}"><b>${String.fromCharCode(65+i)}</b><span>${escapeHtml(option)}</span></button>`).join('');

  document.querySelectorAll('.option').forEach(button=>{
    const choice=Number(button.dataset.index);
    if(selectedAnswers[currentIndex]===choice)button.classList.add('selected');
    if(review||quizSubmitted){
      button.disabled=true;
      if(choice===q.a)button.classList.add('correct');
      if(choice===selectedAnswers[currentIndex]&&choice!==q.a)button.classList.add('wrong');
    } else {
      button.addEventListener('click',()=>answerQuestion(choice));
    }
  });

  if(review||quizSubmitted){
    const choice=selectedAnswers[currentIndex];
    document.getElementById('answerStatus').textContent=choice===q.a?'Correct answer':choice===undefined?'Not answered':'Not quite';
    document.getElementById('answerExplanation').textContent=q.e;
    document.getElementById('answerPanel').hidden=false;
  }
}

function answerQuestion(choice){
  if(quizSubmitted)return;
  selectedAnswers[currentIndex]=choice;
  answered.add(currentIndex);
  document.querySelectorAll('.option').forEach((button,i)=>{
    button.classList.toggle('selected',i===choice);
  });
  showToast('Answer selected');
}

function renderSaved(){
  const target=document.getElementById('savedList');
  if(!saved.length){target.innerHTML='<div class="empty-state"><div class="empty-icon">♡</div><h2>No saved questions yet</h2><p>Tap the heart while practicing to keep questions here.</p></div>';return}
  target.innerHTML=saved.map(q=>`<article class="saved-card"><h3>${escapeHtml(q.q)}</h3><p>${q.subject} · ${q.exam} · ${q.year}</p></article>`).join('');
}

function renderStats(){
  document.getElementById('answeredStat').textContent=stats.answered;
  document.getElementById('correctStat').textContent=stats.correct;
  document.getElementById('scoreStat').textContent=stats.answered?Math.round(stats.correct/stats.answered*100)+'%':'0%';
}

function showToast(message){
  const toast=document.getElementById('toast');toast.textContent=message;toast.classList.add('show');
  setTimeout(()=>toast.classList.remove('show'),1800);
}

renderSubjects('subjectGrid');renderSubjects('allSubjectsGrid');renderContinue();populateYears();renderStats();

document.querySelectorAll('.nav-item[data-view],.text-button[data-view-link]').forEach(button=>button.addEventListener('click',()=>switchView(button.dataset.view||button.dataset.viewLink)));
document.getElementById('menuButton').addEventListener('click',()=>document.getElementById('sidebar').classList.toggle('open'));
document.getElementById('loadQuestions').addEventListener('click',loadQuestions);
document.getElementById('startChallenge').addEventListener('click',()=>{document.getElementById('subjectSelect').value='Mathematics';switchView('practice');loadQuestions();});
document.getElementById('previousQuestion').addEventListener('click',()=>{if(currentIndex>0){currentIndex--;renderQuestion()}});
document.getElementById('nextQuestion').addEventListener('click',()=>{if(currentIndex<currentQuestions.length-1){currentIndex++;renderQuestion()}else showToast('Practice session completed!')});
document.getElementById('saveQuestion').addEventListener('click',()=>{
  if(!currentQuestions.length)return;
  const q=currentQuestions[currentIndex];
  const index=saved.findIndex(s=>s.id===q.id);
  if(index>=0){saved.splice(index,1);showToast('Removed from saved questions')}else{saved.push(q);showToast('Question saved')}
  localStorage.setItem('prephubSaved',JSON.stringify(saved));
  document.getElementById('saveQuestion').classList.toggle('saved',index<0);
});
document.getElementById('themeButton').addEventListener('click',()=>{document.body.classList.toggle('dark');localStorage.setItem('prephubTheme',document.body.classList.contains('dark')?'dark':'light')});
document.getElementById('searchInput').addEventListener('input',e=>{
  const term=e.target.value.toLowerCase();
  document.querySelectorAll('.subject-card').forEach(card=>card.style.display=card.textContent.toLowerCase().includes(term)?'block':'none');
});
document.getElementById('submitQuiz').addEventListener('click',()=>submitQuiz(false));
document.getElementById('reviewQuiz').addEventListener('click',reviewQuiz);
if(localStorage.getItem('prephubTheme')==='dark')document.body.classList.add('dark');