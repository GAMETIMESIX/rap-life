(() => {
'use strict';
const STORE = 'life-sim-worlds-v1';
const $ = selector => document.querySelector(selector);
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.random().toString(16).slice(2));
const pick = list => list[Math.floor(Math.random() * list.length)];
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const db = load();
let tab = 'life';
let modalOpen = false;
const CITIES = ['Minneapolis','Detroit','Chicago','New York','Los Angeles','Atlanta','London','Paris','Tokyo','Mexico City','Lagos','Mumbai'];
const FIRST_NAMES = ['Avery','Jordan','Marcus','Elena','Andre','Simone','Isaiah','Nadia','Rafael','Maya','Leon','Camille','Theo','Naomi','Darius'];
const MOTHER_NAMES=['Angela','Maria','Patricia','Monique','Denise','Elena','Simone','Nadia','Camille','Naomi','Renee','Aisha'];
const FATHER_NAMES=['James','Michael','David','Andre','Marcus','Isaiah','Rafael','Leon','Darius','Anthony','Terrence','Robert'];
const LAST_NAMES = ['Brooks','Carter','Bennett','Hayes','Russell','Morgan','Reed','Jackson','Cole','Turner','Price','Rivera'];
const OCCUPATIONS = {
  limited: ['Factory worker','Cleaner','Domestic worker','Farm laborer','Day laborer'],
  working: ['Bus driver','Nurse aide','Mechanic','Shop clerk','Postal worker','Construction worker'],
  middle: ['Teacher','Accountant','Small-business owner','Nurse','Engineer','Office manager'],
  wealthy: ['Business owner','Attorney','Investor','Executive','Property developer']
};
function load(){try{const saved=JSON.parse(localStorage.getItem(STORE));return saved && Array.isArray(saved.worlds)?saved:{worlds:[],activeWorldId:null}}catch(e){return {worlds:[],activeWorldId:null}}}
function save(){localStorage.setItem(STORE,JSON.stringify(db));}
function world(){return db.worlds.find(w=>w.id===db.activeWorldId)||null}
function character(){const w=world();return w?w.characters.find(c=>c.id===w.activeCharacterId)||null:null}
function dateObj(value){return new Date(value + 'T12:00:00')}
function dateString(date){return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0')}
function niceDate(value, opts){return dateObj(value).toLocaleDateString('en-US',opts||{month:'long',day:'numeric',year:'numeric'})}
function ageAt(birth, now){const b=dateObj(birth),n=dateObj(now);let age=n.getFullYear()-b.getFullYear();const leap=b.getMonth()===1&&b.getDate()===29,year=n.getFullYear(),leapYear=year%4===0&&(year%100!==0||year%400===0),birthdayDay=leap&&!leapYear?28:b.getDate();if(n.getMonth()<b.getMonth()||(n.getMonth()===b.getMonth()&&n.getDate()<birthdayDay))age--;return Math.max(0,age)}
function lifeStage(age){if(age<1)return 'Infancy';if(age<3)return 'Toddlerhood';if(age<6)return 'Early childhood';if(age<13)return 'Childhood';if(age<18)return 'Adolescence';if(age<26)return 'Young adulthood';if(age<60)return 'Adulthood';return 'Older adulthood'}
function era(year){
  if(year<1900)return 'Late 19th century';
  if(year<1920)return 'Early 20th century';
  if(year<1930)return 'The 1920s';
  if(year<1940)return 'The 1930s';
  if(year<1950)return 'The 1940s';
  if(year<1960)return 'The 1950s';
  if(year<1970)return 'The 1960s';
  if(year<1980)return 'The 1970s';
  if(year<1990)return 'The 1980s';
  if(year<2000)return 'The 1990s';
  if(year<2010)return 'The 2000s';
  if(year<2020)return 'The 2010s';
  if(year<2030)return 'The 2020s';
  if(year<2050)return 'Near future';
  if(year<2100)return 'Future era';
  return 'Far future';
}
function eraDetail(year){
  if(year<1900)return 'Industrial expansion, rail travel, print culture, and rapidly changing cities.';
  if(year<1930)return 'Radio, cinema, automobiles, changing urban life, and new popular culture.';
  if(year<1940)return 'Newspapers, radio, cinema, streetcars, early aviation, and the pressures of the Depression era.';
  if(year<1950)return 'Radio, wartime industry, rationing in many places, and the transition toward postwar life.';
  if(year<1960)return 'Television, automobiles, postwar suburbs, recorded music, and expanding consumer culture.';
  if(year<1980)return 'Television, changing music scenes, commercial aviation, home electronics, and evolving fashion.';
  if(year<2000)return 'Personal computers, cable television, global pop culture, gaming, and early internet life.';
  if(year<2020)return 'Connected phones, social platforms, streaming media, online commerce, and global networks.';
  if(year<2030)return 'Contemporary connected life, electric mobility, automation, and rapidly advancing digital tools.';
  if(year<2050)return 'A developing near future. New products and industries emerge through research, investment, and competition.';
  if(year<2100)return 'An evolving future shaped by technology, institutions, culture, and unpredictable breakthroughs.';
  return 'A far-future society whose technologies, customs, and institutions continue to evolve.';
}
function esc(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function moodFromScore(score){if(score>=82)return 'Thriving';if(score>=68)return 'Content';if(score>=53)return 'Steady';if(score>=38)return 'Uneasy';if(score>=22)return 'Low';return 'Distressed'}
function emotionText(emotion){return emotion||'Calm'}
function addMemory(person, date, title, detail, emotion, importance){
  if(!person.memories)person.memories=[];
  person.memories.unshift({id:uid(),date,title,detail,emotion:emotion||'Neutral',importance:importance||1});
  person.memories=person.memories.slice(0,120);
}
function addHistory(w,date,title,detail,kind){
  w.history.unshift({id:uid(),date,title,detail,kind:kind||'life'});
  w.history=w.history.slice(0,500);
}
function setFeeling(person, emotion, shift){
  person.emotionalState=person.emotionalState||{moodScore:65,mood:'Content',currentEmotion:'Calm'};
  person.emotionalState.moodScore=clamp(person.emotionalState.moodScore+(shift||0),0,100);
  person.emotionalState.mood=moodFromScore(person.emotionalState.moodScore);
  person.emotionalState.currentEmotion=emotion;
}
function rollLifeExpectancy(){const n=Math.random();if(n<0.006)return 105;if(n<0.02)return 100;if(n<0.12)return pick([92,94,96,98]);return pick([68,72,76,80,84,88,90])}
function createPerson(first,last,birthDate,personality,wealth,role){
  return {id:uid(),firstName:first,lastName:last,birthDate,personality,role,wealth,emotionalState:{moodScore:60+Math.floor(Math.random()*26),mood:'Content',currentEmotion:'Calm'},memories:[],relationships:{},traits:[personality],stats:{knowledge:0,creativity:0,social:0,practical:0,health:75},education:'Not yet school age',lifeExpectancy:rollLifeExpectancy(),lifeStatus:'Alive'};
}
function ensurePerson(p){ensureEconomy(p);p.stats=p.stats||{knowledge:0,creativity:0,social:0,practical:0,health:75};p.education=p.education||'Not yet school age';p.lifeExpectancy=p.lifeExpectancy||rollLifeExpectancy();p.lifeStatus=p.lifeStatus||'Alive';return p}
function applyActionStats(p,kind,age){ensurePerson(p);if(kind==='learn'){p.stats.knowledge=clamp(p.stats.knowledge+(age<6?1:age<18?3:2),0,100);p.stats.creativity=clamp(p.stats.creativity+1,0,100)}if(kind==='family'){p.stats.social=clamp(p.stats.social+2,0,100);p.stats.health=clamp(p.stats.health+1,0,100)}if(kind==='community'){p.stats.social=clamp(p.stats.social+3,0,100);p.stats.practical=clamp(p.stats.practical+1,0,100)}}
function annualProgress(w,year){w.people.forEach(p=>{ensurePerson(p);if(p.lifeStatus==='Deceased')return;const age=ageAt(p.birthDate,w.currentDate);if(age>=p.lifeExpectancy){p.lifeStatus='Deceased';const born=dateObj(p.birthDate);born.setFullYear(born.getFullYear()+p.lifeExpectancy);p.deathDate=dateString(born)>w.currentDate?w.currentDate:dateString(born);addHistory(w,p.deathDate,p.firstName+' '+p.lastName+' died','Their life ended at age '+p.lifeExpectancy+'. Their memories remain part of this world.','death');return}if(age>=5&&age<=17){const old=p.education;p.education=age<11?'Primary school':age<14?'Middle school':'Secondary school';if(old!==p.education)addMemory(p,w.currentDate,'A new school stage','They began attending '+p.education.toLowerCase()+'.','Curious',2)}if(age>=18&&!p.occupation){p.occupation=occupationFor(p.wealth,year);p.education=p.stats.knowledge>30?'Further education':'Completed basic education';addMemory(p,w.currentDate,'A new adult chapter','They began working as a '+p.occupation+'.','Focused',2)}})}
function occupationFor(wealth,year){
  const pool=OCCUPATIONS[wealth]||OCCUPATIONS.working;
  if(year<1900)return pick(['Farm worker','Craftsperson','Shopkeeper','Railway worker','Domestic worker']);
  if(year<1950)return pick(['Factory worker','Clerk','Teacher','Merchant','Railway worker','Farm worker']);
  return pick(pool);
}
function familyFor(w, child, familyType, wealth){
  const year=dateObj(child.birthDate).getFullYear();
  const guardians=[];
  function guardian(role, relation, age){
    const first=relation==='Mother'?pick(MOTHER_NAMES):relation==='Father'?pick(FATHER_NAMES):pick(FIRST_NAMES), last=child.lastName;
    const born=String(year-age).padStart(4,'0')+'-06-15';
    const p=createPerson(first,last,born,pick(['Patient','Driven','Warm','Reserved','Practical','Curious']),wealth,role);
    p.relationshipLabel=relation;
    p.occupation=occupationFor(wealth,year);
    p.relationshipScore=relation==='Parent'?72:relation==='Guardian'?65:58;
    p.familyNotes=['Has their own responsibilities, relationships, and ambitions.'];
    guardians.push(p);
    w.people.push(p);
  }
  if(familyType==='two'){guardian('Parent','Mother',pick([25,27,30,33,36]));guardian('Parent','Father',pick([26,29,32,35,38]));}
  else if(familyType==='single'){guardian('Parent','Mother',pick([23,27,31,35,39]));}
  else if(familyType==='extended'){guardian('Parent','Mother',pick([24,28,32,36]));guardian('Grandparent','Grandmother',pick([48,53,58,63]));guardian('Relative','Aunt or uncle',pick([25,31,37,43]));}
  else {guardian('Guardian','Guardian',pick([30,36,42,48]));}
  if(familyType!=='care'&&Math.random()<0.45){
    const sib=createPerson(pick(FIRST_NAMES),child.lastName,String(year-3)+'-04-10',pick(['Playful','Competitive','Quiet','Protective']),wealth,'Sibling');
    sib.relationshipLabel='Older sibling';sib.relationshipScore=62;w.people.push(sib);child.familyIds.push(sib.id);
  }
  guardians.forEach(p=>{p.relationshipToPlayer=p.relationshipLabel;p.relationshipScore=p.relationshipScore||65;child.familyIds.push(p.id)});
  child.relationships={};
  child.familyIds.forEach(id=>{const p=w.people.find(x=>x.id===id);child.relationships[id]=p.relationshipScore||60});
}
function createCharacter(w, first, last, birthDate, personality, familyType, wealth){
  const person=createPerson(first,last,birthDate,personality,wealth,'Playable character');
  person.finances={cash:startingCash(wealth,0),bank:0,debt:0,lifetimeEarnings:0};
  person.age=ageAt(birthDate,w.currentDate);
  person.city=w.city;
  person.familyIds=[];
  person.relationships={};
  person.emotionalState={moodScore:74,mood:'Content',currentEmotion:'Safe'};
  familyFor(w,person,familyType,wealth);
  return person;
}
function openWorld(w){
  db.activeWorldId=w.id;
  if(!w.activeCharacterId&&w.characters.length)w.activeCharacterId=w.characters[0].id;
  tab='life';save();render();
}
function createWorld(form){
  const d=new FormData(form),birth=d.get('birthDate');
  if(!birth){toast('Choose a real birth date first.');return}
  const year=dateObj(birth).getFullYear();
  const householdWealth=pick(['limited','working','working','middle','wealthy']);
  const w={id:uid(),name:d.get('worldName').trim()||'My World',startDate:birth,currentDate:birth,clockDay:dateObj(birth).getDate(),city:d.get('city'),cities:[d.get('city')],createdAt:new Date().toISOString(),wealth:householdWealth,history:[],people:[],characters:[],activeCharacterId:null,developments:[],institutions:[],landmarks:[],products:[],culture:{artists:[],brands:[],teams:[]},technologyProgress:Math.max(0,year-1850)};
  const person=createCharacter(w,d.get('first').trim(),d.get('last').trim(),birth,d.get('personality'),d.get('family'),householdWealth);
  w.characters.push(person);w.activeCharacterId=person.id;
  w.people.push(person);
  addHistory(w,birth,'A world begins','A new world takes shape in '+w.city+'. Its first playable life begins on this date.','origin');
  addHistory(w,birth,'A new life is born',person.firstName+' '+person.lastName+' is born into a '+householdWealth+'-resource household.','birth');
  w.people.filter(p=>p.id!==person.id).forEach(p=>addMemory(p,birth,'A child joins the family','The family welcomes '+person.firstName+' into their lives.','Love',3));
  db.worlds.unshift(w);db.activeWorldId=w.id;tab='life';save();render();toast('Your world has been created.');
}
function addAnotherLife(form){
  const w=world();if(!w)return;
  const d=new FormData(form),birth=d.get('birthDate');
  if(!birth||birth>w.currentDate||birth<w.startDate){toast('Choose a birth date within this world’s timeline.');return}
  const generatedWealth=pick(['limited','working','working','middle','wealthy']);
  const person=createCharacter(w,d.get('first').trim(),d.get('last').trim(),birth,d.get('personality'),d.get('family'),generatedWealth);
  person.city=d.get('city')||w.city;
  w.cities=Array.from(new Set(w.cities.concat([person.city])));
  w.characters.push(person);w.people.push(person);w.activeCharacterId=person.id;
  addHistory(w,w.currentDate,'A new playable life begins',person.firstName+' '+person.lastName+' is now being played. Born '+niceDate(birth)+'.','life');
  save();closeModal();tab='life';render();toast('New life added to this world.');
}
function nextMonth(value,anchorDay){
  const d=dateObj(value),year=d.getFullYear(),month=d.getMonth();
  const targetYear=year+(month===11?1:0),targetMonth=(month+1)%12;
  const last=new Date(targetYear,targetMonth+1,0,12).getDate();
  return new Date(targetYear,targetMonth,Math.min(anchorDay||d.getDate(),last),12);
}
function birthdayFor(w,c,previous,next){
  const birth=dateObj(c.birthDate),p=dateObj(previous),n=dateObj(next);
  if(n.getFullYear()<=birth.getFullYear()||n.getMonth()!==birth.getMonth())return false;
  if(p.getFullYear()===n.getFullYear()&&p.getMonth()===n.getMonth())return false;
  return true;
}
function birthdayEvent(w,c,eventDate){
  eventDate=eventDate||w.currentDate;
  const age=ageAt(c.birthDate,eventDate);c.age=age;
  let title='Birthday: '+age+' years old';
  let detail='Another year has passed. Your experiences, relationships, and circumstances continue to shape your life.';
  let emotion='Reflective',change=1;
  const longevityMilestones={100:['A centenarian is celebrated','At 100, this person has lived through a full century. Family, neighbors, local institutions, and the wider community take notice. Their story becomes part of the public memory of '+w.city+'.','Honored',8],110:['An extraordinary 110th birthday','Reaching 110 is exceptionally rare. News outlets and historians take interest in a person whose life connects generations and eras.','Astonished',10],120:['A once-in-a-generation life','At 120, this person is an extraordinary figure in the world. Their life story is documented, studied, and widely discussed.','Astonished',12],130:['A living link to another century','At 130, the person has become a remarkable historical presence. Their survival across eras is a subject of public fascination.','Revered',14],150:['A near-mythic longevity milestone','At 150, this person is an unprecedented figure in recorded public life. Their existence reshapes how society thinks about aging and history.','Revered',18]};
  if(longevityMilestones[age]){const milestone=longevityMilestones[age];title=milestone[0];detail=milestone[1];emotion=milestone[2];change=milestone[3];w.longevityRecords=w.longevityRecords||[];w.longevityRecords.unshift({id:uid(),personId:c.id,personName:c.firstName+' '+c.lastName,age,date:eventDate,city:c.city||w.city,title,detail});addHistory(w,eventDate,title,detail,'longevity');w.people.filter(p=>p.id!==c.id&&p.lifeStatus!=='Deceased').slice(0,12).forEach(p=>addMemory(p,eventDate,'A remarkable life in the community',c.firstName+' '+c.lastName has reached age '+age+'. People across generations are talking about their extraordinary longevity.','Astonished',3));}
  if(age===1){title='First birthday';detail='Your family marks your first birthday. Your earliest years are shaped by the people caring for you.';emotion='Loved';change=5}
  else if(age===5){title='A new stage of childhood';detail='Your caregivers begin making bigger decisions about learning, friendships, and activities.';emotion='Curious';change=3}
  else if(age===13){title='The teenage years begin';detail='Your world starts to widen. Identity, friendships, independence, and expectations become more important.';emotion='Uncertain';change=-1}
  else if(age===16){title='Growing independence';detail='You begin to have more say in how you spend your time and what you want for your future.';emotion='Hopeful';change=3}
  else if(age===18){title='A new chapter of adulthood';detail='More responsibilities and choices become available. The exact rights and obligations depend on the world’s laws and era.';emotion='Anticipation';change=2}
  else if(age===21){title='Early adulthood';detail='Your opportunities and responsibilities continue to change as you establish your own direction.';emotion='Confident';change=2}
  else if(age===65){title='A later-life milestone';detail='Retirement, work, family, health, and personal purpose may take on new meaning.';emotion='Reflective';change=0}
  addHistory(w,eventDate,title,detail,longevityMilestones[age]?'longevity':'birthday');
  if(c.id===w.activeCharacterId){setFeeling(c,emotion,change);addMemory(c,eventDate,title,detail,emotion,age===1||age===18?3:2)}
  else{setFeeling(c,'Reflective',0);addMemory(c,eventDate,title,'A birthday passes in this person’s life. Their story continues alongside the world.', 'Reflective',1)}
}
function yearPulse(w,year){
  w.people.forEach(p=>{
    if(p.role==='Playable character')return;
    const shift=Math.floor(Math.random()*9)-4;
    setFeeling(p,pick(['Focused','Tired','Hopeful','Irritated','Calm']),shift);
    if(Math.random()<0.18){
      const note=pick(['A work opportunity changed their plans.','They spent time strengthening a friendship.','A family responsibility took more of their attention.','They began considering a change in their routine.','A personal goal became more important to them.']);
      addMemory(p,w.currentDate,'A year in their life',note,p.emotionalState.currentEmotion,1);
    }
  });
  annualProgress(w,year);
  const newYear=Math.floor(year/10)*10;
  if(year%10===0&&!w.developments.some(x=>x.year===year)){
    const description=year<2030?'A new decade brings gradual shifts in everyday technology, music, fashion, business, and social life.':'A new decade opens possibilities in research, transport, medicine, communication, and culture. Which advances emerge will depend on people, institutions, investment, and events.';
    const development={id:uid(),year,title:'A new decade: '+newYear+'s',detail:description};
    w.developments.unshift(development);
    addHistory(w,w.currentDate,development.title,description,'development');
  }
}
function advanceMonths(count){
  const w=world(),c=character();if(!w||!c)return;
  const starting=w.currentDate;
  for(let i=0;i<count;i++){
    const previous=w.currentDate,nextDate=nextMonth(previous,w.clockDay),next=dateString(nextDate);
    w.currentDate=next;
    const prevYear=dateObj(previous).getFullYear(),nextYear=dateObj(next).getFullYear();
    if(nextYear!==prevYear)yearPulse(w,nextYear);
    monthlyWorldEconomy(w);
    w.characters.forEach(person=>{ensurePerson(person);if(person.lifeStatus!=='Deceased'&&birthdayFor(w,person,previous,next)){const bd=dateObj(person.birthDate),last=new Date(nextYear,bd.getMonth()+1,0,12).getDate(),eventDate=dateString(new Date(nextYear,bd.getMonth(),Math.min(bd.getDate(),last),12));birthdayEvent(w,person,eventDate)}});
  }
  const label=count===1?'one month':count===6?'six months':count===12?'one year':count+' months';
  addHistory(w,w.currentDate,'Time moved forward','The world advanced '+label+' from '+niceDate(starting)+'.','time');
  save();render();toast('The calendar has advanced.');
}
function familyActivity(kind){
  const w=world(),c=character();if(!w||!c)return;
  const age=ageAt(c.birthDate,w.currentDate);
  if(c.lifeStatus==='Deceased'){toast('This life has ended. Begin another life from the World tab.');return}
  let title='',detail='',emotion='Content',shift=3;
  if(kind==='family'){title='Time with family';detail='You shared time with the people who are part of your life. Small moments can become important memories.';emotion='Connected';shift=7}
  if(kind==='learn'){title='Learning and discovery';detail='You explored an idea or activity and gained a little more confidence in what interests you.';emotion='Curious';shift=5}
  if(kind==='community'){title='A day in the community';detail='You experienced more of the neighborhood and the people who make it feel like home.';emotion='Included';shift=5}
  if(age<3){detail='Your caregiver made time for a calm, reassuring moment. Even before you can make many choices, relationships are developing around you.';emotion='Safe';shift=6}
  if(age<6){detail='Your family chose an age-appropriate activity and helped you explore the world around you.';emotion='Curious';shift=5}
  applyActionStats(c,kind,age);setFeeling(c,emotion,shift);addMemory(c,w.currentDate,title,detail,emotion,2);addHistory(w,w.currentDate,title,detail,kind==='learn'?'learning':'memory');
  save();render();toast('A new memory was recorded.');
}

function startingCash(wealth,age){const base={limited:40,working:120,middle:450,wealthy:1800}[wealth]||100;return Math.round(age<18?base*.15:base)}
function ensureEconomy(p){p.finances=p.finances||{cash:startingCash(p.wealth||'working',ageAt(p.birthDate,world()?.currentDate||p.birthDate)),bank:0,debt:0,lifetimeEarnings:0};p.finances.cash=Number(p.finances.cash)||0;p.finances.bank=Number(p.finances.bank)||0;p.finances.debt=Number(p.finances.debt)||0;p.finances.lifetimeEarnings=Number(p.finances.lifetimeEarnings)||0;return p.finances}
function monthlyWorldEconomy(w){
  w.people.forEach(p=>{ensurePerson(p);const f=ensureEconomy(p);if(p.lifeStatus==='Deceased')return;const age=ageAt(p.birthDate,w.currentDate);if(age<18)return;
    if(p.occupation){const annual={limited:21000,working:34000,middle:57000,wealthy:105000}[p.wealth]||32000;const salary=Math.round(annual/12);const living=Math.round(salary*(p.wealth==='wealthy' ? 0.48 : 0.68));f.cash+=salary-living;f.lifetimeEarnings+=salary;}
    if(f.debt>0){const interest=Math.max(1,Math.round(f.debt*.012));f.debt+=interest;const payment=Math.min(f.cash,Math.round(f.debt*.04));f.cash-=payment;f.debt-=payment;}
    f.cash=Math.max(0,Math.min(f.cash,999999999));
  });
  w.projects=w.projects||[];
  w.projects.forEach(project=>{if(project.status==='Operating'&&project.ownerId){const owner=w.people.find(p=>p.id===project.ownerId);if(owner&&owner.lifeStatus!=='Deceased'){const f=ensureEconomy(owner);const revenue=project.monthlyRevenue||0;f.cash+=revenue;f.lifetimeEarnings+=revenue;project.totalRevenue=(project.totalRevenue||0)+revenue;}}});
}
function money(value){return '
  const screen=$('#screen');
  screen.innerHTML='<div class="eyebrow">A PERSISTENT LIFE SIMULATION</div><h1 class="title">A whole world.<br>More than one lifetime.</h1><p class="subtitle">Choose when a life begins. The world, its people, and the things they create keep moving long after one character’s story ends.</p><div class="hero" style="margin-top:20px"><div class="eyebrow">THE WORLD IS YOURS TO ENTER</div><h2>Start anywhere in time.</h2><p>Build a life in a historical era, the present day, or a speculative future. Your birth date determines the world you grow up in.</p><div class="world-art"></div><div class="button-row"><button class="btn" id="new-world">Create a world</button></div></div><div class="section-head"><h2>Your worlds</h2><span>'+db.worlds.length+' SAVED</span></div><div class="stack">'+(db.worlds.length?db.worlds.map(w=>'<button class="choice-card" data-open-world="'+w.id+'"><span class="symbol">◈</span><span><strong>'+esc(w.name)+'</strong><small>'+esc(w.city)+' · '+esc(era(dateObj(w.currentDate).getFullYear()))+' · '+niceDate(w.currentDate)+'</small></span></button>').join(''):'<div class="card empty">No worlds yet. Create your first world to begin.</div>')+'</div><div class="notice" style="margin-top:16px">Your worlds save in this browser. Use “Export save” to make a backup you can keep separately.</div>';
  $('#main-nav').style.display='none';
  bindLobby();
}
function createWorldScreen(){
  const screen=$('#screen');
  screen.innerHTML='<button class="quiet-button" id="back-lobby">← All worlds</button><div class="eyebrow" style="margin-top:18px">WORLD CREATION</div><h1 class="title">Where does your story begin?</h1><p class="subtitle">The character’s birth year sets the starting era. Their exact birthday will be tracked throughout the simulation.</p><form id="world-form" class="card" style="margin-top:18px"><div class="field"><label>World name</label><input name="worldName" maxlength="48" placeholder="e.g. The Russell Family World"></div><div class="form-grid"><div class="field"><label>Character first name</label><input name="first" required maxlength="24" placeholder="First name"></div><div class="field"><label>Last name</label><input name="last" required maxlength="24" placeholder="Last name"></div></div><div class="field"><label>Exact birth date</label><input name="birthDate" type="date" min="1850-01-01" max="2199-12-31" value="1935-06-19" required><small class="small-note" id="era-preview">1930s · historical starting point</small></div><div class="field"><label>Birth city</label><select name="city">'+CITIES.map(c=>'<option>'+c+'</option>').join('')+'</select></div><div class="form-grid"><div class="field"><label>Family structure</label><select name="family"><option value="two">Two parents / guardians</option><option value="single">Single parent household</option><option value="extended">Extended family household</option><option value="care">Guardian / care system</option></select></div><div class="field"><label>Household circumstances</label><p class="small-note">Generated by the world. Your family’s circumstances are determined at birth.</p></div></div><div class="field"><label>Early personality tendency</label><select name="personality"><option>Curious</option><option>Outgoing</option><option>Thoughtful</option><option>Determined</option><option>Calm</option><option>Strong-willed</option></select></div><div class="notice">You begin at birth. During infancy and early childhood, caregivers make most major decisions. Your character gradually gains agency as they grow.</div><button class="btn" style="width:100%;margin-top:15px" type="submit">Create world and begin life</button></form>';
  $('#main-nav').style.display='none';
  $('#back-lobby').onclick=lobby;
  const dateInput=$('#world-form [name="birthDate"]');
  dateInput.addEventListener('change',()=>{$('#era-preview').textContent=era(dateObj(dateInput.value).getFullYear())+' · '+eraDetail(dateObj(dateInput.value).getFullYear())});
  $('#world-form').onsubmit=e=>{e.preventDefault();createWorld(e.currentTarget)};
}
function render(){
  const w=world(),c=character();
  if(!w){lobby();return}
  if(!c){w.activeCharacterId=w.characters[0]?.id||null;if(!w.activeCharacterId){lobby();return}}
  $('#main-nav').style.display='flex';
  document.querySelectorAll('#main-nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  if(tab==='life')renderLife(w,c);
  if(tab==='family')renderFamily(w,c);
  if(tab==='history')renderHistory(w,c);
  if(tab==='world')renderWorld(w,c);
  bindWorld();
}
function headerLine(w,c){const dead=c.lifeStatus==='Deceased',date=dead?(c.deathDate||w.currentDate):w.currentDate;return '<div class="eyebrow">'+esc(w.city)+' · '+niceDate(w.currentDate)+'</div><div class="row" style="align-items:flex-end"><div><h1 class="title">'+esc(c.firstName)+' '+esc(c.lastName)+'</h1><p class="subtitle" style="margin:0">'+ageAt(c.birthDate,date)+' years old · '+(dead?'Deceased':lifeStage(ageAt(c.birthDate,w.currentDate)))+'</p></div><span class="pill mint">'+esc(era(dateObj(w.currentDate).getFullYear()))+'</span></div>'}
function renderLife(w,c){
  ensurePerson(c);
  const age=ageAt(c.birthDate,w.currentDate),em=c.emotionalState||{mood:'Content',currentEmotion:'Calm',moodScore:65};
  if(c.lifeStatus==='Deceased'){$('#screen').innerHTML=headerLine(w,c)+'<div class="hero" style="margin-top:18px"><div class="eyebrow">A LIFE REMEMBERED</div><h2>This life has ended.</h2><p>'+esc(c.firstName)+' lived to age '+ageAt(c.birthDate,c.deathDate||w.currentDate)+'. Their memories remain in this world.</p><button class="btn" id="afterlife-new" style="margin-top:12px">Begin another life</button></div>'+(c.memories||[]).slice(0,8).map(m=>'<div class="card" style="margin-top:8px"><strong>'+esc(m.title)+'</strong><p>'+esc(m.detail)+'</p></div>').join('');$('#afterlife-new').onclick=openAddLife;return}
  $('#screen').innerHTML=headerLine(w,c)+'<div class="hero" style="margin-top:17px"><div class="eyebrow">YOUR LIFE RIGHT NOW</div><div class="row"><div><h2>'+esc(em.currentEmotion||'Calm')+'</h2><p>Your overall mood is <strong>'+esc(em.mood||moodFromScore(em.moodScore||65))+'</strong>. Feelings respond to experiences, relationships, and circumstances.</p></div><span class="pill mint">'+Math.round(em.moodScore||65)+'/100</span></div><div class="progress"><i style="width:'+clamp(em.moodScore||65,0,100)+'%"></i></div></div><div class="grid three" style="margin-top:12px"><div class="card"><div class="metric-label">Birthday</div><div class="metric">'+niceDate(c.birthDate,{month:'short',day:'numeric'})+'</div></div><div class="card"><div class="metric-label">Household</div><div class="metric" style="font-size:17px;text-transform:capitalize">'+esc(w.wealth)+'</div></div><div class="card"><div class="metric-label">Memories</div><div class="metric">'+(c.memories||[]).length+'</div></div></div><div class="section-head"><h2>Personal development</h2><span>GROWS THROUGH EXPERIENCE</span></div><div class="grid three"><div class="card"><div class="metric-label">Knowledge</div><div class="metric">'+((c.stats||{}).knowledge||0)+'</div></div><div class="card"><div class="metric-label">Creativity</div><div class="metric">'+((c.stats||{}).creativity||0)+'</div></div><div class="card"><div class="metric-label">Social</div><div class="metric">'+((c.stats||{}).social||0)+'</div></div></div><div class="card" style="margin-top:10px"><div class="metric-label">Education and work</div><p style="margin-top:8px">'+esc(c.education||'Not yet school age')+' · '+esc(c.occupation|| (age<5?'Caregiver-led early years':age<18?'School years':'Career not yet established'))+'</p></div><div class="section-head"><h2>Time and choices</h2><span>YOU SET THE PACE</span></div><div class="card"><p>The calendar moves forward in real dates. Birthdays, family lives, memories, and world developments are processed as time passes.</p><div class="button-row"><button class="btn secondary" data-advance="1">1 month</button><button class="btn secondary" data-advance="6">6 months</button><button class="btn" data-advance="12">1 year</button><button class="btn secondary" data-advance="60">5 years</button></div></div><div class="section-head"><h2>Life experiences</h2><span>'+(age<6?'CAREGIVER-LED YEARS':age<18?'GROWING INDEPENDENCE':'PERSONAL CHOICES')+'</span></div><div class="stack"><button class="choice-card" data-choice="family"><span class="symbol">♡</span><span><strong>Spend time with family</strong><small>'+(age<6?'Caregivers create reassuring early memories.':'Build relationships and shared memories.')+'</small></span></button><button class="choice-card" data-choice="learn"><span class="symbol">✦</span><span><strong>Learning and discovery</strong><small>Explore interests and develop confidence in age-appropriate ways.</small></span></button><button class="choice-card" data-choice="community"><span class="symbol">⌂</span><span><strong>Experience the community</strong><small>Connect with the neighborhood and the people around you.</small></span></button></div><div class="section-head"><h2>Recent memories</h2><button class="quiet-button" data-tab="history">View history</button></div><div class="card">'+((c.memories||[]).slice(0,3).map(m=>'<div class="list-item"><span class="avatar">✧</span><div><strong>'+esc(m.title)+'</strong><small>'+niceDate(m.date)+' · '+esc(m.emotion)+'</small></div></div>').join('')||'<div class="empty">Your personal memories will form as you experience life.</div>')+'</div>';
}
function renderFamily(w,c){
  (c.familyIds||[]).forEach(id=>{const p=w.people.find(x=>x.id===id);if(p&&p.relationshipLabel==='Father'&&['Denise','Elena','Simone','Nadia','Camille','Naomi','Maya'].includes(p.firstName)){p.firstName=pick(FATHER_NAMES);}});
  const members=(c.familyIds||[]).map(id=>w.people.find(p=>p.id===id)).filter(Boolean);
  $('#screen').innerHTML=headerLine(w,c)+'<div class="section-head"><h2>Your family</h2><span>'+members.length+' CLOSE RELATIONS</span></div><div class="card">'+(members.length?members.map(p=>{const rel=c.relationships[p.id]||p.relationshipScore||50,feel=p.emotionalState||{};return '<div class="list-item"><div class="avatar">'+esc(p.firstName.slice(0,1))+'</div><div><strong>'+esc(p.firstName)+' '+esc(p.lastName)+'</strong><small>'+esc(p.relationshipToPlayer||p.relationshipLabel||p.role)+' · '+ageAt(p.birthDate,w.currentDate)+' years old</small><small>'+esc(p.lifeStatus==='Deceased'?'Deceased · '+(p.deathDate||''):p.occupation||p.education||'Family member')+'</small></div><div class="right"><span class="emotion">'+esc(feel.currentEmotion||'Calm')+'</span><small>'+esc(feel.mood||'Steady')+'</small><div class="progress" style="width:74px"><i style="width:'+rel+'%"></i></div></div></div>'}).join(''):'<div class="empty">Family connections will appear here.</div>')+'</div><div class="section-head"><h2>People have lives of their own</h2></div><div class="card"><p>Your family members have their own personalities, moods, responsibilities, and memories. Their lives keep progressing even when you are focused elsewhere.</p></div><div class="section-head"><h2>Family timeline</h2></div><div class="card">'+w.history.filter(e=>e.kind==='birth'||e.kind==='memory'||e.kind==='learning'||e.kind==='death').slice(0,8).map(e=>'<div class="list-item"><div><strong>'+esc(e.title)+'</strong><small>'+niceDate(e.date)+' · '+esc(e.detail)+'</small></div></div>').join('')+'</div>';
}
function renderHistory(w,c){
  const memories=c.memories||[];
  $('#screen').innerHTML=headerLine(w,c)+'<div class="section-head"><h2>Your memories</h2><span>'+memories.length+' RECORDED</span></div><div class="card">'+(memories.length?'<div class="timeline">'+memories.map(m=>'<div class="event"><time>'+niceDate(m.date)+'</time><strong>'+esc(m.title)+' <span class="pill">'+esc(m.emotion)+'</span></strong><p>'+esc(m.detail)+'</p></div>').join('')+'</div>':'<div class="empty">Important moments will be recorded here and can influence how your character feels and relates to people.</div>')+'</div><div class="section-head"><h2>World history</h2><span>'+w.history.length+' EVENTS</span></div><div class="card"><div class="timeline">'+w.history.slice(0,20).map(e=>'<div class="event"><time>'+niceDate(e.date)+'</time><strong>'+esc(e.title)+'</strong><p>'+esc(e.detail)+'</p></div>').join('')+'</div></div>';
}
function renderWorld(w,c){
  const year=dateObj(w.currentDate).getFullYear();
  $('#screen').innerHTML=headerLine(w,c)+'<div class="world-art"></div><div class="hero"><div class="eyebrow">WORLD PROFILE</div><h2>'+esc(w.name)+'</h2><p>'+esc(eraDetail(year))+'</p></div><div class="grid" style="margin-top:12px"><div class="card"><div class="metric-label">World began</div><div class="metric" style="font-size:19px">'+niceDate(w.startDate)+'</div></div><div class="card"><div class="metric-label">Current era</div><div class="metric" style="font-size:19px">'+esc(era(year))+'</div></div><div class="card"><div class="metric-label">Playable lives</div><div class="metric">'+w.characters.length+'</div></div><div class="card"><div class="metric-label">Cities discovered</div><div class="metric">'+w.cities.length+'</div></div></div><div class="section-head"><h2>World progression</h2><span>NOT JUST YOUR LIFE</span></div><div class="card"><p>Technology, culture, businesses, fashion, products, and institutions are designed to evolve with the world timeline. This foundation currently tracks the calendar, era context, and decade transitions; deeper industry and technology simulations are planned next.</p><div class="list-item"><div><strong>Current society</strong><small>'+esc(eraDetail(year))+'</small></div></div><div class="list-item"><div><strong>World developments</strong><small>'+w.developments.length+' decade transitions recorded</small></div></div><div class="list-item"><div><strong>Persistent institutions</strong><small>'+w.institutions.length+' organizations · '+w.landmarks.length+' landmarks</small></div></div></div><div class="section-head"><h2>Lives in this world</h2><span>GENERATIONS</span></div><div class="card">'+w.characters.map(ch=>'<div class="list-item"><div class="avatar">'+esc(ch.firstName.slice(0,1))+'</div><div><strong>'+esc(ch.firstName)+' '+esc(ch.lastName)+'</strong><small>Born '+niceDate(ch.birthDate)+' · '+ageAt(ch.birthDate,w.currentDate)+' years old</small></div>'+(ch.id===w.activeCharacterId?'<span class="pill mint">PLAYING</span>':'<button class="quiet-button" data-switch-life="'+ch.id+'">Play</button>')+'</div>').join('')+'<button class="btn secondary" id="add-life" style="width:100%;margin-top:12px">Create another life in this world</button></div>';
}
function bindLobby(){
  $('#new-world').onclick=createWorldScreen;
  document.querySelectorAll('[data-open-world]').forEach(b=>b.onclick=()=>{const w=db.worlds.find(x=>x.id===b.dataset.openWorld);if(w)openWorld(w)});
}
function bindWorld(){
  document.querySelectorAll('#main-nav [data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});
  document.querySelectorAll('[data-advance]').forEach(b=>b.onclick=()=>advanceMonths(Number(b.dataset.advance)));
  document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>familyActivity(b.dataset.choice));
  document.querySelectorAll('[data-life-action]').forEach(b=>b.onclick=()=>b.dataset.lifeAction==='work'?workShift():studySession());
  const create=$('#create-project');if(create)create.onclick=openCreateProject;
  document.querySelectorAll('[data-switch-life]').forEach(b=>b.onclick=()=>{const w=world();w.activeCharacterId=b.dataset.switchLife;tab='life';save();render()});
  const add=$('#add-life');if(add)add.onclick=openAddLife;
}
function openAddLife(){
  const w=world();if(!w)return;
  showModal('Create another life','<p class="subtitle">This character will be born into the same world and inherit its current history. Choose a birthday between the world’s beginning and today.</p><form id="add-life-form"><div class="form-grid"><div class="field"><label>First name</label><input name="first" required maxlength="24"></div><div class="field"><label>Last name</label><input name="last" required maxlength="24"></div></div><div class="field"><label>Birth date</label><input name="birthDate" type="date" min="'+w.startDate+'" max="'+w.currentDate+'" value="'+w.currentDate+'" required></div><div class="field"><label>Birth city</label><select name="city">'+CITIES.map(city=>'<option '+(city===w.city?'selected':'')+'>'+city+'</option>').join('')+'</select></div><div class="field"><label>Family structure</label><select name="family"><option value="two">Two parents / guardians</option><option value="single">Single parent</option><option value="extended">Extended family</option><option value="care">Guardian / care system</option></select></div><div class="field"><label>Personality tendency</label><select name="personality"><option>Curious</option><option>Outgoing</option><option>Thoughtful</option><option>Determined</option><option>Calm</option><option>Strong-willed</option></select></div><button class="btn" style="width:100%">Create life</button></form>');
  $('#add-life-form').onsubmit=e=>{e.preventDefault();addAnotherLife(e.currentTarget)};
}
function showModal(title,body){
  modalOpen=true;
  $('#modal-root').innerHTML='<div class="modal-backdrop" id="modal-backdrop"><div class="modal"><button class="modal-close" id="close-modal">×</button><div class="eyebrow">LIFE SIMULATION</div><h2>'+title+'</h2>'+body+'</div></div>';
  $('#close-modal').onclick=closeModal;
  $('#modal-backdrop').onclick=e=>{if(e.target.id==='modal-backdrop')closeModal()};
}
function closeModal(){modalOpen=false;$('#modal-root').innerHTML=''}
function toast(message){const node=document.createElement('div');node.className='toast';node.textContent=message;document.body.append(node);setTimeout(()=>node.remove(),1900)}
function exportSave(){
  const blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='life-simulation-save-'+new Date().toISOString().slice(0,10)+'.json';a.click();URL.revokeObjectURL(url);toast('Save backup downloaded.');
}
$('#export-save').addEventListener('click',exportSave);
$('#worlds-button').addEventListener('click',()=>{db.activeWorldId=null;save();render()});
render();
})();+Math.round(value||0).toLocaleString('en-US')}
function workShift(){
  const w=world(),c=character();if(!w||!c||c.lifeStatus==='Deceased')return;
  const age=ageAt(c.birthDate,w.currentDate);if(age<14){toast('You are too young to take a job.');return}
  if(age<18){toast('Look for age-appropriate part-time work when local laws allow it.');return}
  if(!c.occupation){c.occupation=occupationFor(c.wealth,dateObj(w.currentDate).getFullYear());c.education=c.education||'Completed basic education';addHistory(w,w.currentDate,'First job','You began working as a '+c.occupation+'.','career');}
  const f=ensureEconomy(c),pay=Math.round(({limited:21000,working:34000,middle:57000,wealthy:105000}[c.wealth]||32000)/12);
  f.cash+=pay;f.lifetimeEarnings+=pay;c.stats.practical=clamp(c.stats.practical+2,0,100);c.stats.knowledge=clamp(c.stats.knowledge+1,0,100);
  addMemory(c,w.currentDate,'A month of work','You worked as a '+c.occupation+' and earned '+money(pay)+'. Your practical experience increased.','Focused',2);
  addHistory(w,w.currentDate,'Work and wages',''+c.firstName+' earned '+money(pay)+' working as a '+c.occupation+'.','economy');save();render();toast('You earned '+money(pay)+'.');
}
function studySession(){
  const w=world(),c=character();if(!w||!c||c.lifeStatus==='Deceased')return;
  const age=ageAt(c.birthDate,w.currentDate),f=ensureEconomy(c);if(age<3){toast('A caregiver guides your early learning.');return}
  const cost=age>=18?25:0;if(f.cash<cost){toast('You need '+money(cost)+' available to pay for learning materials.');return}
  f.cash-=cost;c.stats.knowledge=clamp(c.stats.knowledge+3,0,100);c.stats.creativity=clamp(c.stats.creativity+1,0,100);
  if(age>=5&&age<=17)c.education=age<11?'Primary school · progressing':age<14?'Middle school · progressing':'Secondary school · progressing';
  else if(age>=18)c.education=c.stats.knowledge>=35?'Continuing education':'Independent study';
  addMemory(c,w.currentDate,'Study and learning','You spent focused time studying. Knowledge and creativity increased.','Curious',2);addHistory(w,w.currentDate,'Learning progress',''+c.firstName+' completed a study session.','education');save();render();toast('Your knowledge increased.');
}
function createProject(form){
  const w=world(),c=character();if(!w||!c)return;
  const d=new FormData(form),type=d.get('type'),name=String(d.get('name')||'').trim(),description=String(d.get('description')||'').trim();
  const costs={music:50,brand:200,business:300,product:500,invention:1000,building:5000};
  const cost=costs[type]||200,f=ensureEconomy(c);
  if(!name){toast('Give your creation a name.');return}
  if(ageAt(c.birthDate,w.currentDate)<13){toast('You need to be older to formally launch a project. You can develop ideas while young.');return}
  if(f.cash<cost){toast('This creation needs '+money(cost)+'. Earn or save more money first.');return}
  f.cash-=cost;w.projects=w.projects||[];
  const revenue=type==='business'?120:type==='brand'?45:type==='product'?70: type==='building'?180: type==='music'?15:0;
  const project={id:uid(),ownerId:c.id,ownerName:c.firstName+' '+c.lastName,type,name,description,createdDate:w.currentDate,status:type==='music'||type==='invention'?'In development':'Operating',startupCost:cost,monthlyRevenue:revenue,totalRevenue:0,city:c.city||w.city};
  w.projects.unshift(project);c.stats.creativity=clamp(c.stats.creativity+5,0,100);c.stats.practical=clamp(c.stats.practical+2,0,100);
  addMemory(c,w.currentDate,'A new project begins','You created '+name+'. The project is now part of your story.','Inspired',3);addHistory(w,w.currentDate,'A new creation: '+name,c.firstName+' started a '+type+' project. '+(description||'Its future is still unfolding.'),'creation');
  save();closeModal();render();toast(name+' has been created.');
}
function openCreateProject(){
  const c=character();if(!c)return;const age=ageAt(c.birthDate,world().currentDate);
  showModal('Create something','<p class="subtitle">Turn an idea into something the world can discover. Creations require money, and some take time to become successful.</p><form id="project-form"><div class="field"><label>What are you creating?</label><select name="type"><option value="music">Music project — $50</option><option value="brand">Brand — $200</option><option value="business">Business — $300</option><option value="product">Product — $500</option><option value="invention">Invention — $1,000</option><option value="building">Building / property project — $5,000</option></select></div><div class="field"><label>Name</label><input name="name" maxlength="48" required placeholder="Give your idea a name"></div><div class="field"><label>What is it?</label><textarea name="description" maxlength="240" placeholder="Describe your idea..."></textarea></div><button class="btn" style="width:100%">Create project</button></form>');
  $('#project-form').onsubmit=e=>{e.preventDefault();createProject(e.currentTarget)};
}
function renderLifeSystems(w,c,age){
  const f=ensureEconomy(c),projects=(w.projects||[]).filter(p=>p.ownerId===c.id);
  return '<div class="section-head"><h2>Money and resources</h2><span>YOUR FINANCIAL LIFE</span></div><div class="grid three"><div class="card"><div class="metric-label">Available cash</div><div class="metric">'+money(f.cash)+'</div></div><div class="card"><div class="metric-label">Bank savings</div><div class="metric">'+money(f.bank)+'</div></div><div class="card"><div class="metric-label">Debt</div><div class="metric">'+money(f.debt)+'</div></div></div><div class="card" style="margin-top:10px"><div class="metric-label">Financial background</div><p>'+esc(c.wealth||w.wealth||'working')+' household · Lifetime earnings '+money(f.lifetimeEarnings)+'</p><div class="button-row"><button class="btn secondary" data-life-action="work">Work / earn wages</button><button class="btn secondary" data-life-action="study">Study / develop skills</button></div></div><div class="section-head"><h2>Make something</h2><span>IDEAS CAN BECOME REAL</span></div><div class="card"><p>Start a music project, brand, business, product, invention, or building project. Your creations cost money and can become part of the world economy.</p><button class="btn" id="create-project" '+(age<13?'disabled':'')+'>Create something</button></div><div class="section-head"><h2>Your creations</h2><span>'+projects.length+' PROJECTS</span></div><div class="card">'+(projects.length?projects.map(p=>'<div class="list-item"><div><strong>'+esc(p.name)+'</strong><small>'+esc(p.type)+' · '+esc(p.status)+' · Started '+niceDate(p.createdDate)+'</small><small>'+esc(p.description||'No description added')+'</small></div><strong>'+money(p.totalRevenue||0)+'</strong></div>').join(''):'<div class="empty">You have not created anything yet. Ideas can become projects as you grow.</div>')+'</div>';
}

function lobby(){
  const screen=$('#screen');
  screen.innerHTML='<div class="eyebrow">A PERSISTENT LIFE SIMULATION</div><h1 class="title">A whole world.<br>More than one lifetime.</h1><p class="subtitle">Choose when a life begins. The world, its people, and the things they create keep moving long after one character’s story ends.</p><div class="hero" style="margin-top:20px"><div class="eyebrow">THE WORLD IS YOURS TO ENTER</div><h2>Start anywhere in time.</h2><p>Build a life in a historical era, the present day, or a speculative future. Your birth date determines the world you grow up in.</p><div class="world-art"></div><div class="button-row"><button class="btn" id="new-world">Create a world</button></div></div><div class="section-head"><h2>Your worlds</h2><span>'+db.worlds.length+' SAVED</span></div><div class="stack">'+(db.worlds.length?db.worlds.map(w=>'<button class="choice-card" data-open-world="'+w.id+'"><span class="symbol">◈</span><span><strong>'+esc(w.name)+'</strong><small>'+esc(w.city)+' · '+esc(era(dateObj(w.currentDate).getFullYear()))+' · '+niceDate(w.currentDate)+'</small></span></button>').join(''):'<div class="card empty">No worlds yet. Create your first world to begin.</div>')+'</div><div class="notice" style="margin-top:16px">Your worlds save in this browser. Use “Export save” to make a backup you can keep separately.</div>';
  $('#main-nav').style.display='none';
  bindLobby();
}
function createWorldScreen(){
  const screen=$('#screen');
  screen.innerHTML='<button class="quiet-button" id="back-lobby">← All worlds</button><div class="eyebrow" style="margin-top:18px">WORLD CREATION</div><h1 class="title">Where does your story begin?</h1><p class="subtitle">The character’s birth year sets the starting era. Their exact birthday will be tracked throughout the simulation.</p><form id="world-form" class="card" style="margin-top:18px"><div class="field"><label>World name</label><input name="worldName" maxlength="48" placeholder="e.g. The Russell Family World"></div><div class="form-grid"><div class="field"><label>Character first name</label><input name="first" required maxlength="24" placeholder="First name"></div><div class="field"><label>Last name</label><input name="last" required maxlength="24" placeholder="Last name"></div></div><div class="field"><label>Exact birth date</label><input name="birthDate" type="date" min="1850-01-01" max="2199-12-31" value="1935-06-19" required><small class="small-note" id="era-preview">1930s · historical starting point</small></div><div class="field"><label>Birth city</label><select name="city">'+CITIES.map(c=>'<option>'+c+'</option>').join('')+'</select></div><div class="form-grid"><div class="field"><label>Family structure</label><select name="family"><option value="two">Two parents / guardians</option><option value="single">Single parent household</option><option value="extended">Extended family household</option><option value="care">Guardian / care system</option></select></div><div class="field"><label>Household circumstances</label><p class="small-note">Generated by the world. Your family’s circumstances are determined at birth.</p></div></div><div class="field"><label>Early personality tendency</label><select name="personality"><option>Curious</option><option>Outgoing</option><option>Thoughtful</option><option>Determined</option><option>Calm</option><option>Strong-willed</option></select></div><div class="notice">You begin at birth. During infancy and early childhood, caregivers make most major decisions. Your character gradually gains agency as they grow.</div><button class="btn" style="width:100%;margin-top:15px" type="submit">Create world and begin life</button></form>';
  $('#main-nav').style.display='none';
  $('#back-lobby').onclick=lobby;
  const dateInput=$('#world-form [name="birthDate"]');
  dateInput.addEventListener('change',()=>{$('#era-preview').textContent=era(dateObj(dateInput.value).getFullYear())+' · '+eraDetail(dateObj(dateInput.value).getFullYear())});
  $('#world-form').onsubmit=e=>{e.preventDefault();createWorld(e.currentTarget)};
}
function render(){
  const w=world(),c=character();
  if(!w){lobby();return}
  if(!c){w.activeCharacterId=w.characters[0]?.id||null;if(!w.activeCharacterId){lobby();return}}
  $('#main-nav').style.display='flex';
  document.querySelectorAll('#main-nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  if(tab==='life')renderLife(w,c);
  if(tab==='family')renderFamily(w,c);
  if(tab==='history')renderHistory(w,c);
  if(tab==='world')renderWorld(w,c);
  bindWorld();
}
function headerLine(w,c){const dead=c.lifeStatus==='Deceased',date=dead?(c.deathDate||w.currentDate):w.currentDate;return '<div class="eyebrow">'+esc(w.city)+' · '+niceDate(w.currentDate)+'</div><div class="row" style="align-items:flex-end"><div><h1 class="title">'+esc(c.firstName)+' '+esc(c.lastName)+'</h1><p class="subtitle" style="margin:0">'+ageAt(c.birthDate,date)+' years old · '+(dead?'Deceased':lifeStage(ageAt(c.birthDate,w.currentDate)))+'</p></div><span class="pill mint">'+esc(era(dateObj(w.currentDate).getFullYear()))+'</span></div>'}
function renderLife(w,c){
  ensurePerson(c);
  const age=ageAt(c.birthDate,w.currentDate),em=c.emotionalState||{mood:'Content',currentEmotion:'Calm',moodScore:65};
  if(c.lifeStatus==='Deceased'){$('#screen').innerHTML=headerLine(w,c)+'<div class="hero" style="margin-top:18px"><div class="eyebrow">A LIFE REMEMBERED</div><h2>This life has ended.</h2><p>'+esc(c.firstName)+' lived to age '+ageAt(c.birthDate,c.deathDate||w.currentDate)+'. Their memories remain in this world.</p><button class="btn" id="afterlife-new" style="margin-top:12px">Begin another life</button></div>'+(c.memories||[]).slice(0,8).map(m=>'<div class="card" style="margin-top:8px"><strong>'+esc(m.title)+'</strong><p>'+esc(m.detail)+'</p></div>').join('');$('#afterlife-new').onclick=openAddLife;return}
  $('#screen').innerHTML=headerLine(w,c)+'<div class="hero" style="margin-top:17px"><div class="eyebrow">YOUR LIFE RIGHT NOW</div><div class="row"><div><h2>'+esc(em.currentEmotion||'Calm')+'</h2><p>Your overall mood is <strong>'+esc(em.mood||moodFromScore(em.moodScore||65))+'</strong>. Feelings respond to experiences, relationships, and circumstances.</p></div><span class="pill mint">'+Math.round(em.moodScore||65)+'/100</span></div><div class="progress"><i style="width:'+clamp(em.moodScore||65,0,100)+'%"></i></div></div><div class="grid three" style="margin-top:12px"><div class="card"><div class="metric-label">Birthday</div><div class="metric">'+niceDate(c.birthDate,{month:'short',day:'numeric'})+'</div></div><div class="card"><div class="metric-label">Household</div><div class="metric" style="font-size:17px;text-transform:capitalize">'+esc(w.wealth)+'</div></div><div class="card"><div class="metric-label">Memories</div><div class="metric">'+(c.memories||[]).length+'</div></div></div><div class="section-head"><h2>Personal development</h2><span>GROWS THROUGH EXPERIENCE</span></div><div class="grid three"><div class="card"><div class="metric-label">Knowledge</div><div class="metric">'+((c.stats||{}).knowledge||0)+'</div></div><div class="card"><div class="metric-label">Creativity</div><div class="metric">'+((c.stats||{}).creativity||0)+'</div></div><div class="card"><div class="metric-label">Social</div><div class="metric">'+((c.stats||{}).social||0)+'</div></div></div><div class="card" style="margin-top:10px"><div class="metric-label">Education and work</div><p style="margin-top:8px">'+esc(c.education||'Not yet school age')+' · '+esc(c.occupation|| (age<5?'Caregiver-led early years':age<18?'School years':'Career not yet established'))+'</p></div><div class="section-head"><h2>Time and choices</h2><span>YOU SET THE PACE</span></div><div class="card"><p>The calendar moves forward in real dates. Birthdays, family lives, memories, and world developments are processed as time passes.</p><div class="button-row"><button class="btn secondary" data-advance="1">1 month</button><button class="btn secondary" data-advance="6">6 months</button><button class="btn" data-advance="12">1 year</button><button class="btn secondary" data-advance="60">5 years</button></div></div><div class="section-head"><h2>Life experiences</h2><span>'+(age<6?'CAREGIVER-LED YEARS':age<18?'GROWING INDEPENDENCE':'PERSONAL CHOICES')+'</span></div><div class="stack"><button class="choice-card" data-choice="family"><span class="symbol">♡</span><span><strong>Spend time with family</strong><small>'+(age<6?'Caregivers create reassuring early memories.':'Build relationships and shared memories.')+'</small></span></button><button class="choice-card" data-choice="learn"><span class="symbol">✦</span><span><strong>Learning and discovery</strong><small>Explore interests and develop confidence in age-appropriate ways.</small></span></button><button class="choice-card" data-choice="community"><span class="symbol">⌂</span><span><strong>Experience the community</strong><small>Connect with the neighborhood and the people around you.</small></span></button></div><div class="section-head"><h2>Recent memories</h2><button class="quiet-button" data-tab="history">View history</button></div><div class="card">'+((c.memories||[]).slice(0,3).map(m=>'<div class="list-item"><span class="avatar">✧</span><div><strong>'+esc(m.title)+'</strong><small>'+niceDate(m.date)+' · '+esc(m.emotion)+'</small></div></div>').join('')||'<div class="empty">Your personal memories will form as you experience life.</div>')+'</div>';
}
function renderFamily(w,c){
  (c.familyIds||[]).forEach(id=>{const p=w.people.find(x=>x.id===id);if(p&&p.relationshipLabel==='Father'&&['Denise','Elena','Simone','Nadia','Camille','Naomi','Maya'].includes(p.firstName)){p.firstName=pick(FATHER_NAMES);}});
  const members=(c.familyIds||[]).map(id=>w.people.find(p=>p.id===id)).filter(Boolean);
  $('#screen').innerHTML=headerLine(w,c)+'<div class="section-head"><h2>Your family</h2><span>'+members.length+' CLOSE RELATIONS</span></div><div class="card">'+(members.length?members.map(p=>{const rel=c.relationships[p.id]||p.relationshipScore||50,feel=p.emotionalState||{};return '<div class="list-item"><div class="avatar">'+esc(p.firstName.slice(0,1))+'</div><div><strong>'+esc(p.firstName)+' '+esc(p.lastName)+'</strong><small>'+esc(p.relationshipToPlayer||p.relationshipLabel||p.role)+' · '+ageAt(p.birthDate,w.currentDate)+' years old</small><small>'+esc(p.lifeStatus==='Deceased'?'Deceased · '+(p.deathDate||''):p.occupation||p.education||'Family member')+'</small></div><div class="right"><span class="emotion">'+esc(feel.currentEmotion||'Calm')+'</span><small>'+esc(feel.mood||'Steady')+'</small><div class="progress" style="width:74px"><i style="width:'+rel+'%"></i></div></div></div>'}).join(''):'<div class="empty">Family connections will appear here.</div>')+'</div><div class="section-head"><h2>People have lives of their own</h2></div><div class="card"><p>Your family members have their own personalities, moods, responsibilities, and memories. Their lives keep progressing even when you are focused elsewhere.</p></div><div class="section-head"><h2>Family timeline</h2></div><div class="card">'+w.history.filter(e=>e.kind==='birth'||e.kind==='memory'||e.kind==='learning'||e.kind==='death').slice(0,8).map(e=>'<div class="list-item"><div><strong>'+esc(e.title)+'</strong><small>'+niceDate(e.date)+' · '+esc(e.detail)+'</small></div></div>').join('')+'</div>';
}
function renderHistory(w,c){
  const memories=c.memories||[];
  $('#screen').innerHTML=headerLine(w,c)+'<div class="section-head"><h2>Your memories</h2><span>'+memories.length+' RECORDED</span></div><div class="card">'+(memories.length?'<div class="timeline">'+memories.map(m=>'<div class="event"><time>'+niceDate(m.date)+'</time><strong>'+esc(m.title)+' <span class="pill">'+esc(m.emotion)+'</span></strong><p>'+esc(m.detail)+'</p></div>').join('')+'</div>':'<div class="empty">Important moments will be recorded here and can influence how your character feels and relates to people.</div>')+'</div><div class="section-head"><h2>World history</h2><span>'+w.history.length+' EVENTS</span></div><div class="card"><div class="timeline">'+w.history.slice(0,20).map(e=>'<div class="event"><time>'+niceDate(e.date)+'</time><strong>'+esc(e.title)+'</strong><p>'+esc(e.detail)+'</p></div>').join('')+'</div></div>';
}
function renderWorld(w,c){
  const year=dateObj(w.currentDate).getFullYear();
  $('#screen').innerHTML=headerLine(w,c)+'<div class="world-art"></div><div class="hero"><div class="eyebrow">WORLD PROFILE</div><h2>'+esc(w.name)+'</h2><p>'+esc(eraDetail(year))+'</p></div><div class="grid" style="margin-top:12px"><div class="card"><div class="metric-label">World began</div><div class="metric" style="font-size:19px">'+niceDate(w.startDate)+'</div></div><div class="card"><div class="metric-label">Current era</div><div class="metric" style="font-size:19px">'+esc(era(year))+'</div></div><div class="card"><div class="metric-label">Playable lives</div><div class="metric">'+w.characters.length+'</div></div><div class="card"><div class="metric-label">Cities discovered</div><div class="metric">'+w.cities.length+'</div></div></div><div class="section-head"><h2>World progression</h2><span>NOT JUST YOUR LIFE</span></div><div class="card"><p>Technology, culture, businesses, fashion, products, and institutions are designed to evolve with the world timeline. This foundation currently tracks the calendar, era context, and decade transitions; deeper industry and technology simulations are planned next.</p><div class="list-item"><div><strong>Current society</strong><small>'+esc(eraDetail(year))+'</small></div></div><div class="list-item"><div><strong>World developments</strong><small>'+w.developments.length+' decade transitions recorded</small></div></div><div class="list-item"><div><strong>Persistent institutions</strong><small>'+w.institutions.length+' organizations · '+w.landmarks.length+' landmarks</small></div></div></div><div class="section-head"><h2>Lives in this world</h2><span>GENERATIONS</span></div><div class="card">'+w.characters.map(ch=>'<div class="list-item"><div class="avatar">'+esc(ch.firstName.slice(0,1))+'</div><div><strong>'+esc(ch.firstName)+' '+esc(ch.lastName)+'</strong><small>Born '+niceDate(ch.birthDate)+' · '+ageAt(ch.birthDate,w.currentDate)+' years old</small></div>'+(ch.id===w.activeCharacterId?'<span class="pill mint">PLAYING</span>':'<button class="quiet-button" data-switch-life="'+ch.id+'">Play</button>')+'</div>').join('')+'<button class="btn secondary" id="add-life" style="width:100%;margin-top:12px">Create another life in this world</button></div>';
}
function bindLobby(){
  $('#new-world').onclick=createWorldScreen;
  document.querySelectorAll('[data-open-world]').forEach(b=>b.onclick=()=>{const w=db.worlds.find(x=>x.id===b.dataset.openWorld);if(w)openWorld(w)});
}
function bindWorld(){
  document.querySelectorAll('#main-nav [data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});
  document.querySelectorAll('[data-advance]').forEach(b=>b.onclick=()=>advanceMonths(Number(b.dataset.advance)));
  document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>familyActivity(b.dataset.choice));
  document.querySelectorAll('[data-switch-life]').forEach(b=>b.onclick=()=>{const w=world();w.activeCharacterId=b.dataset.switchLife;tab='life';save();render()});
  const add=$('#add-life');if(add)add.onclick=openAddLife;
}
function openAddLife(){
  const w=world();if(!w)return;
  showModal('Create another life','<p class="subtitle">This character will be born into the same world and inherit its current history. Choose a birthday between the world’s beginning and today.</p><form id="add-life-form"><div class="form-grid"><div class="field"><label>First name</label><input name="first" required maxlength="24"></div><div class="field"><label>Last name</label><input name="last" required maxlength="24"></div></div><div class="field"><label>Birth date</label><input name="birthDate" type="date" min="'+w.startDate+'" max="'+w.currentDate+'" value="'+w.currentDate+'" required></div><div class="field"><label>Birth city</label><select name="city">'+CITIES.map(city=>'<option '+(city===w.city?'selected':'')+'>'+city+'</option>').join('')+'</select></div><div class="field"><label>Family structure</label><select name="family"><option value="two">Two parents / guardians</option><option value="single">Single parent</option><option value="extended">Extended family</option><option value="care">Guardian / care system</option></select></div><div class="field"><label>Personality tendency</label><select name="personality"><option>Curious</option><option>Outgoing</option><option>Thoughtful</option><option>Determined</option><option>Calm</option><option>Strong-willed</option></select></div><button class="btn" style="width:100%">Create life</button></form>');
  $('#add-life-form').onsubmit=e=>{e.preventDefault();addAnotherLife(e.currentTarget)};
}
function showModal(title,body){
  modalOpen=true;
  $('#modal-root').innerHTML='<div class="modal-backdrop" id="modal-backdrop"><div class="modal"><button class="modal-close" id="close-modal">×</button><div class="eyebrow">LIFE SIMULATION</div><h2>'+title+'</h2>'+body+'</div></div>';
  $('#close-modal').onclick=closeModal;
  $('#modal-backdrop').onclick=e=>{if(e.target.id==='modal-backdrop')closeModal()};
}
function closeModal(){modalOpen=false;$('#modal-root').innerHTML=''}
function toast(message){const node=document.createElement('div');node.className='toast';node.textContent=message;document.body.append(node);setTimeout(()=>node.remove(),1900)}
function exportSave(){
  const blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='life-simulation-save-'+new Date().toISOString().slice(0,10)+'.json';a.click();URL.revokeObjectURL(url);toast('Save backup downloaded.');
}
$('#export-save').addEventListener('click',exportSave);
$('#worlds-button').addEventListener('click',()=>{db.activeWorldId=null;save();render()});
render();
})();