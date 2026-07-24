'use strict';
/* ============================================================
   LifeOS — логика. Vanilla JS, без зависимостей.
   Данные: localStorage 'lifeos.v1' (перенос из 'ember.v1').
   ============================================================ */

/* ---------- ХРАНИЛИЩЕ ---------- */
const KEY='lifeos.v1', OLD=['ember.v1','rezhim.v1'];
const BLANK={
  lang:'ru', theme:'dark',
  checks:{}, songs:[], shorts:[], ideas:[], prompts:[], books:[], channels:[], pushups:[], notes:'',
  modeId:'vacation', modes:{},
  city:null,
  fin:{ currency:'TJS', rates:{TJS:1,USD:10.9,RUB:0.116}, ratesDate:null, ratesTs:0,
        limits:{day:20,week:140,month:600}, tx:[], startDate:null },
  reports:{ day:[], week:[], month:[], year:[] }
};
let DB;
(function load(){
  let raw=null;
  try{ raw=localStorage.getItem(KEY); if(raw===null){ for(const k of OLD){ const o=localStorage.getItem(k); if(o){ raw=o; break; } } } }catch(e){ raw=null; }
  try{ DB=deepMerge(structuredClone(BLANK), JSON.parse(raw||'{}')); }
  catch(e){ DB=structuredClone(BLANK); }
})();
function deepMerge(base,ext){ for(const k in ext){ if(ext[k]&&typeof ext[k]==='object'&&!Array.isArray(ext[k])&&base[k]) deepMerge(base[k],ext[k]); else base[k]=ext[k]; } return base; }
let saveTimer;
function save(){ clearTimeout(saveTimer); saveTimer=setTimeout(()=>{ try{localStorage.setItem(KEY,JSON.stringify(DB));}catch(e){} },160); }
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

/* ---------- ДАТЫ ---------- */
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=()=>iso(new Date());
const hhmm=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
const DAYS={ru:['Вс','Пн','Вт','Ср','Чт','Пт','Сб'],en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],tj:['Яш','Дш','Сш','Чш','Пш','Ҷм','Шб']};
const MON={ru:['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],
  en:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
  tj:['январ','феврал','март','апрел','май','июн','июл','август','сентябр','октябр','ноябр','декабр']};

/* ---------- I18N ---------- */
const L={
ru:{
 'nav.today':'Сегодня','nav.week':'Неделя','nav.finance':'Финансы','nav.reports':'Отчёты','nav.training':'Тренировки',
 'nav.guitar':'Гитара','nav.books':'Книги','nav.content':'Контент','nav.playbook':'Плейбук','nav.settings':'Настройки',
 'grp.money':'Деньги','grp.body':'Тело','grp.skills':'Навыки','grp.content':'Контент','grp.sys':'Система',
 'c.add':'Добавить','c.save':'Сохранить','c.cancel':'Отмена','c.del':'Удалить','c.open':'Открыть','c.income':'Доход','c.expense':'Расход',
 'c.amount':'Сумма','c.category':'Категория','c.note':'Заметка','c.day':'День','c.week':'Неделя','c.month':'Месяц','c.year':'Год','c.of':'из',
 't.progress':'Прогресс дня','t.streakTrain':'Стрик тренировок','t.streakGuitar':'Стрик гитары','t.balance':'Счёт','t.spentToday':'Потрачено сегодня',
 't.feed':'Лента дня','t.evening':'Вечер','t.days':'дн.','t.mode':'Режим',
 'w.title':'Неделя','w.hint':'Вся неделя целиком. Клик по блоку — переход в раздел. Вечерняя тренировка каждый день, но группа мышц меняется.',
 'w.cats':'Категории',
 'f.balance':'Счёт (накопления)','f.spentToday':'Потрачено сегодня','f.leftToday':'Осталось на сегодня','f.savedLimit':'Сэкономлено по лимиту',
 'f.limitDay':'Лимит / день','f.limitWeek':'Лимит / неделя','f.limitMonth':'Лимит / месяц','f.byCat':'Расходы по категориям','f.recent':'Последние операции',
 'f.over':'Превышен лимит!','f.noTx':'Пока пусто. Жми «+», чтобы записать доход или расход.','f.income':'Доход','f.expense':'Расход','f.month':'За месяц',
 'r.gen':'Сформировать отчёт','r.history':'История отчётов','r.empty':'Отчётов пока нет. Выбери период и нажми «Сформировать».','r.for':'Отчёт за',
 's.appearance':'Внешний вид','s.theme':'Тема','s.dark':'Тёмная','s.light':'Светлая','s.lang':'Язык','s.currency':'Валюта','s.rates':'Курсы валют (за 1 TJS)',
 's.ratesHint':'Обновляются при интернете. Офлайн — считаем по последним.','s.updRates':'Обновить курсы','s.limits':'Лимиты трат (в TJS)','s.modes':'Режимы дня',
 's.data':'Данные','s.export':'Скачать всё','s.import':'Загрузить из файла','s.weather':'Погода','s.city':'Город','s.dataNote':'Всё хранится только на этом устройстве. Раз в неделю жми «Скачать» — файл ляжет в загрузки.',
 's.editMode':'Редактировать','s.addSlot':'+ блок','s.modeActive':'Активен',
 'bot.greet':'Привет! 👋 Я помощник LifeOS. Спроси про финансы, лимит, тренировки, контент, плейбук или отчёты — подскажу и открою нужный раздел.',
 'bot.ph':'Спроси что угодно…','bot.nores':'Не нашёл точного ответа 🤔 Попробуй: «баланс», «сколько потратил», «тренировка», «хэштеги», «отчёт».',
 'wx.load':'погода…'
},
en:{
 'nav.today':'Today','nav.week':'Week','nav.finance':'Finance','nav.reports':'Reports','nav.training':'Training',
 'nav.guitar':'Guitar','nav.books':'Books','nav.content':'Content','nav.playbook':'Playbook','nav.settings':'Settings',
 'grp.money':'Money','grp.body':'Body','grp.skills':'Skills','grp.content':'Content','grp.sys':'System',
 'c.add':'Add','c.save':'Save','c.cancel':'Cancel','c.del':'Delete','c.open':'Open','c.income':'Income','c.expense':'Expense',
 'c.amount':'Amount','c.category':'Category','c.note':'Note','c.day':'Day','c.week':'Week','c.month':'Month','c.year':'Year','c.of':'of',
 't.progress':'Day progress','t.streakTrain':'Training streak','t.streakGuitar':'Guitar streak','t.balance':'Account','t.spentToday':'Spent today',
 't.feed':'Day timeline','t.evening':'Evening','t.days':'d','t.mode':'Mode',
 'w.title':'Week','w.hint':'The whole week at a glance. Tap a block to open its section. Heavy workout every day, but the muscle group rotates.',
 'w.cats':'Categories',
 'f.balance':'Account (savings)','f.spentToday':'Spent today','f.leftToday':'Left for today','f.savedLimit':'Saved via limit',
 'f.limitDay':'Limit / day','f.limitWeek':'Limit / week','f.limitMonth':'Limit / month','f.byCat':'Expenses by category','f.recent':'Recent',
 'f.over':'Limit exceeded!','f.noTx':'Empty for now. Tap “+” to log income or an expense.','f.income':'Income','f.expense':'Expense','f.month':'This month',
 'r.gen':'Generate report','r.history':'Report history','r.empty':'No reports yet. Pick a period and tap “Generate”.','r.for':'Report for',
 's.appearance':'Appearance','s.theme':'Theme','s.dark':'Dark','s.light':'Light','s.lang':'Language','s.currency':'Currency','s.rates':'Exchange rates (per 1 TJS)',
 's.ratesHint':'Updated when online. Offline — we use the last known.','s.updRates':'Update rates','s.limits':'Spending limits (TJS)','s.modes':'Day modes',
 's.data':'Data','s.export':'Download all','s.import':'Load from file','s.weather':'Weather','s.city':'City','s.dataNote':'Everything is stored on this device only. Download a backup weekly.',
 's.editMode':'Edit','s.addSlot':'+ block','s.modeActive':'Active',
 'bot.greet':'Hi! 👋 I’m the LifeOS assistant. Ask about finance, limit, training, content, playbook or reports — I’ll answer and open the right section.',
 'bot.ph':'Ask anything…','bot.nores':'No exact match 🤔 Try: “balance”, “spent today”, “training”, “hashtags”, “report”.',
 'wx.load':'weather…'
},
tj:{
 'nav.today':'Имрӯз','nav.week':'Ҳафта','nav.finance':'Молия','nav.reports':'Ҳисоботҳо','nav.training':'Машқ',
 'nav.guitar':'Гитара','nav.books':'Китобҳо','nav.content':'Контент','nav.playbook':'Плейбук','nav.settings':'Танзимот',
 'grp.money':'Пул','grp.body':'Бадан','grp.skills':'Малакаҳо','grp.content':'Контент','grp.sys':'Система',
 'c.add':'Илова','c.save':'Захира','c.cancel':'Бекор','c.del':'Нест кардан','c.open':'Кушодан','c.income':'Даромад','c.expense':'Хароҷот',
 'c.amount':'Маблағ','c.category':'Категория','c.note':'Қайд','c.day':'Рӯз','c.week':'Ҳафта','c.month':'Моҳ','c.year':'Сол','c.of':'аз',
 't.progress':'Пешрафти рӯз','t.streakTrain':'Пайдарпаии машқ','t.streakGuitar':'Пайдарпаии гитара','t.balance':'Ҳисоб','t.spentToday':'Имрӯз харҷ шуд',
 't.feed':'Ҷадвали рӯз','t.evening':'Бегоҳӣ','t.days':'рӯз','t.mode':'Реҷа',
 'w.title':'Ҳафта','w.hint':'Тамоми ҳафта якҷоя. Ба блок клик кун — ба бахш мегузарӣ. Ҳар рӯз машқи вазнин, вале гурӯҳи мушакҳо иваз мешавад.',
 'w.cats':'Категорияҳо',
 'f.balance':'Ҳисоб (пасандоз)','f.spentToday':'Имрӯз харҷ шуд','f.leftToday':'Барои имрӯз мондааст','f.savedLimit':'Аз лимит сарфа шуд',
 'f.limitDay':'Лимит / рӯз','f.limitWeek':'Лимит / ҳафта','f.limitMonth':'Лимит / моҳ','f.byCat':'Хароҷот аз рӯи категория','f.recent':'Амалиётҳои охирин',
 'f.over':'Лимит гузаштааст!','f.noTx':'Ҳоло холӣ. «+»-ро пахш кун, то даромад ё хароҷотро сабт кунӣ.','f.income':'Даромад','f.expense':'Хароҷот','f.month':'Дар ин моҳ',
 'r.gen':'Ҳисобот сохтан','r.history':'Таърихи ҳисоботҳо','r.empty':'Ҳанӯз ҳисобот нест. Давраро интихоб кун ва «Сохтан»-ро пахш кун.','r.for':'Ҳисобот барои',
 's.appearance':'Намуд','s.theme':'Мавзӯъ','s.dark':'Торик','s.light':'Равшан','s.lang':'Забон','s.currency':'Асъор','s.rates':'Қурби асъор (барои 1 TJS)',
 's.ratesHint':'Ҳангоми интернет нав мешавад. Офлайн — аз рӯи охирин.','s.updRates':'Навсозии қурб','s.limits':'Лимити хароҷот (TJS)','s.modes':'Реҷаҳои рӯз',
 's.data':'Маълумот','s.export':'Ҳамаро зеркашӣ','s.import':'Аз файл боркунӣ','s.weather':'Обу ҳаво','s.city':'Шаҳр','s.dataNote':'Ҳама чиз танҳо дар ҳамин дастгоҳ нигоҳ дошта мешавад. Ҳар ҳафта нусхаро зеркашӣ кун.',
 's.editMode':'Таҳрир','s.addSlot':'+ блок','s.modeActive':'Фаъол',
 'bot.greet':'Салом! 👋 Ман ёрдамчии LifeOS. Дар бораи молия, лимит, машқ, контент, плейбук ё ҳисобот бипурс — ҷавоб медиҳам ва бахши даркориро мекушоям.',
 'bot.ph':'Ҳар чӣ бипурс…','bot.nores':'Ҷавоби дақиқ наёфтам 🤔 Кӯшиш кун: «ҳисоб», «имрӯз харҷ», «машқ», «хэштег», «ҳисобот».',
 'wx.load':'обу ҳаво…'
}};
const lang=()=>DB.lang||'ru';
const t=k=> (L[lang()]&&L[lang()][k]) || L.ru[k] || k;
const nm=o=> (o&&(o[lang()]||o.ru)) || '';

/* ---------- ХЕЛПЕРЫ ---------- */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic=(id,sw=1.8)=>`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"><use href="#${id}"/></svg>`;

/* ---------- ЧЕКБОКСЫ ---------- */
function chkKey(raw){ const [sc,...r]=raw.split(':'); const n=r.join(':'); return sc==='d'?`d|${today()}|${n}`:`p|${n}`; }
const isChecked=raw=>!!DB.checks[chkKey(raw)];
function setChecked(raw,v){ const k=chkKey(raw); if(v)DB.checks[k]=1; else delete DB.checks[k]; save(); }
function wireChecks(root){ $$('input[type=checkbox][data-check]',root).forEach(inp=>{ inp.checked=isChecked(inp.dataset.check);
  inp.addEventListener('change',()=>{ setChecked(inp.dataset.check,inp.checked); const sl=inp.closest('.slot'); if(sl)sl.classList.toggle('done',inp.checked); refreshTop(); }); }); }
const chkHTML=(key,title,desc)=>`<label class="chk"><input type="checkbox" data-check="${key}"><span class="box">${ic('i-check',3)}</span><span class="txt"><span class="t">${title}</span>${desc?`<span class="d">${desc}</span>`:''}</span></label>`;
function streak(name){ let n=0; const d=new Date();
  for(let i=0;i<400;i++){ const k=`d|${iso(d)}|${name}`; if(DB.checks[k])n++; else if(i>0){break;} d.setDate(d.getDate()-1); } return n; }
const dayDone=date=>Object.keys(DB.checks).filter(k=>k.startsWith(`d|${date}|slot-`)).length;
const stockCount=()=>DB.shorts.filter(s=>s.stage==='ready').length;
const pubCount=()=>DB.shorts.filter(s=>s.stage==='pub').length;

/* ---------- КАТЕГОРИИ РАСПИСАНИЯ ---------- */
const CAT={rest:'#7c8194',train:'var(--violet)',guitar:'var(--orange)',book:'var(--green)',video:'var(--blue)',ai:'var(--cyan)',school:'#4F8CFF',work:'#FF9F43',study:'#3DD9FF'};
const SPLIT={1:'Грудь + трицепс',2:'Ноги',3:'Спина + бицепс',4:'Плечи + пресс',5:'Грудь + трицепс, тяжелее',6:'Ноги + кор',0:'Спина + всё тело'};
const SPLIT_ID={1:'mon',2:'tue',3:'wed',4:'thu',5:'fri',6:'sat',0:'sun'};

/* ---------- РЕЖИМЫ ДНЯ ---------- */
function S(m,dur,cat,tt,n,go){return{m,dur,cat,t:tt,n:n||'',go:go||''};}
const MODE_DEFS={
 vacation:{emoji:'🏖️',name:{ru:'Каникулы',en:'Vacation',tj:'Таътил'},build:dow=>[
   S(360,10,'rest','Подъём','Сразу вода и шторы, не залипай в телефон'),
   S(370,50,'train','Лёгкая тренировка + растяжка','Аудиокнига в наушниках','#/training'),
   S(420,45,'rest','Душ, завтрак'),
   S(465,60,'guitar','Гитара','10 разминка · 20 ступень · 20 песня · 10 для себя','#/guitar'),
   S(525,60,'book','Книга глазами','Тихий слот, телефон в другой комнате','#/books'),
   S(585,15,'rest','Перерыв'),
   S(600,180,'video','Контент','Съёмка / монтаж / сценарии','#/content'),
   S(780,60,'rest','Обед'),
   S(840,90,'ai','ИИ','Учись на сегодняшнем ролике','#/content'),
   S(930,60,'video','Соцсети','Выложить, ответить, глянуть удержание','#/content'),
   S(990,90,'rest','Свободно / прогулка','Аудиокнига в наушниках'),
   S(1080,90,'train','Тяжёлая — '+SPLIT[dow],'Отдых 90 сек между подходами','#/training'),
   S(1170,60,'rest','Ужин'),
   S(1230,30,'rest','Отбой: подготовка ко сну','Экраны убрать'),
   S(1260,0,'rest','Сон','9 часов')]},
 school:{emoji:'🎒',name:{ru:'Школа',en:'School',tj:'Мактаб'},build:dow=>[
   S(390,10,'rest','Подъём','Вода, умыться'),
   S(400,30,'train','Лёгкая зарядка','Разбудить тело','#/training'),
   S(430,40,'rest','Душ, завтрак'),
   S(480,330,'school','Школа','Занятия. Наушники на перемене — аудиокнига'),
   S(810,45,'rest','Обед'),
   S(855,45,'rest','Отдых'),
   S(900,60,'guitar','Гитара','#/guitar'),
   S(960,90,'study','Уроки / домашка','Сначала сложное','#/books'),
   S(1050,90,'video','Контент','Один шортс за вечер','#/content'),
   S(1140,60,'train','Тяжёлая — '+SPLIT[dow],'Короткая версия','#/training'),
   S(1200,45,'rest','Ужин'),
   S(1245,45,'book','Книга','#/books'),
   S(1290,30,'rest','Отбой'),
   S(1320,0,'rest','Сон','8 часов')]},
 study:{emoji:'📚',name:{ru:'Учёба',en:'Study',tj:'Таҳсил'},build:dow=>[
   S(420,10,'rest','Подъём'),
   S(430,40,'train','Тренировка + растяжка','#/training'),
   S(470,40,'rest','Душ, завтрак'),
   S(510,120,'study','Блок учёбы 1','Самое сложное с утра'),
   S(630,15,'rest','Перерыв'),
   S(645,60,'guitar','Гитара','#/guitar'),
   S(705,120,'study','Блок учёбы 2'),
   S(825,60,'rest','Обед'),
   S(885,120,'video','Контент','#/content'),
   S(1005,60,'rest','Свободно / прогулка'),
   S(1065,75,'train','Тяжёлая — '+SPLIT[dow],'#/training'),
   S(1140,90,'ai','ИИ','#/content'),
   S(1230,45,'rest','Ужин'),
   S(1275,45,'book','Книга','#/books'),
   S(1320,0,'rest','Сон')]},
 work:{emoji:'💼',name:{ru:'Работа',en:'Work',tj:'Кор'},build:dow=>[
   S(420,10,'rest','Подъём'),
   S(430,30,'train','Лёгкая зарядка','#/training'),
   S(460,45,'rest','Душ, завтрак'),
   S(540,180,'work','Работа — блок 1'),
   S(720,60,'rest','Обед'),
   S(780,240,'work','Работа — блок 2'),
   S(1020,60,'rest','Свободно'),
   S(1080,60,'train','Тяжёлая — '+SPLIT[dow],'#/training'),
   S(1140,90,'video','Контент','#/content'),
   S(1230,45,'rest','Ужин'),
   S(1275,45,'book','Книга','#/books'),
   S(1320,0,'rest','Сон')]}
};
const modeList=()=>Object.keys(MODE_DEFS);
function daySlots(dow, modeId){ modeId=modeId||DB.modeId; const over=DB.modes[modeId];
  if(over&&over.length) return over.map((s,i)=>({...s,k:s.k||('c'+i)}));
  const def=MODE_DEFS[modeId]||MODE_DEFS.vacation; return def.build(dow).map((s,i)=>({...s,k:'s'+i})); }
const modeName=id=>{ if(DB.modes[id]&&DB.modes[id].__name) return nm(DB.modes[id].__name); return nm((MODE_DEFS[id]||MODE_DEFS.vacation).name); };
const modeEmoji=id=>(MODE_DEFS[id]||MODE_DEFS.vacation).emoji;

/* ---------- ВАЛЮТА ---------- */
const SYM={TJS:'с',RUB:'₽',USD:'$'};
const rTJSper=c=>DB.fin.rates[c]||1;                 // сколько TJS в 1 единице c
const toBase=(v,c)=>Number(v)*rTJSper(c||DB.fin.currency);
const toCur=(base,c)=>Number(base)/rTJSper(c||DB.fin.currency);
function money(base,c){ c=c||DB.fin.currency; const v=toCur(base,c); const dec=(c==='USD'&&Math.abs(v)<1000)?(v%1?2:0):0;
  return v.toLocaleString(lang()==='en'?'en-US':'ru-RU',{minimumFractionDigits:0,maximumFractionDigits:dec})+' '+SYM[c]; }

/* ---------- ФИНАНСЫ: расчёты ---------- */
function ensureStart(){ if(!DB.fin.startDate) DB.fin.startDate=today(); }
const inRange=(ts,from)=> ts>=from;
function spentOn(date){ return DB.fin.tx.filter(x=>x.type==='out'&&x.date===date).reduce((a,x)=>a+x.amt,0); }
function sumType(type,from){ return DB.fin.tx.filter(x=>x.type===type&&(!from||x.date>=from)).reduce((a,x)=>a+x.amt,0); }
const realBalance=()=>sumType('in')-sumType('out');
function savedByLimit(){ ensureStart(); let d=new Date(DB.fin.startDate), end=new Date(today()), s=0;
  while(d<=end){ const ds=iso(d); s+=Math.max(0, DB.fin.limits.day - spentOn(ds)); d.setDate(d.getDate()+1); if(s>1e9)break; } return s; }
function monthFrom(){ const d=new Date(); d.setDate(1); return iso(d); }
function weekFrom(){ const d=new Date(); const wd=(d.getDay()+6)%7; d.setDate(d.getDate()-wd); return iso(d); }
const FCAT={ expense:[
  {id:'food',em:'🍔',name:{ru:'Еда',en:'Food',tj:'Хӯрок'}},{id:'transport',em:'🚌',name:{ru:'Транспорт',en:'Transport',tj:'Нақлиёт'}},
  {id:'subs',em:'💳',name:{ru:'Подписки',en:'Subs',tj:'Обунаҳо'}},{id:'fun',em:'🎮',name:{ru:'Развлечения',en:'Fun',tj:'Фароғат'}},
  {id:'gear',em:'🎬',name:{ru:'Оборудование',en:'Gear',tj:'Таҷҳизот'}},{id:'edu',em:'📚',name:{ru:'Учёба',en:'Study',tj:'Таҳсил'}},
  {id:'health',em:'💊',name:{ru:'Здоровье',en:'Health',tj:'Саломатӣ'}},{id:'home',em:'🏠',name:{ru:'Дом',en:'Home',tj:'Хона'}},
  {id:'other',em:'•',name:{ru:'Другое',en:'Other',tj:'Дигар'}} ],
 income:[
  {id:'channel',em:'▶️',name:{ru:'С каналов',en:'Channels',tj:'Аз каналҳо'}},{id:'pocket',em:'💰',name:{ru:'Карманные',en:'Pocket',tj:'Кисагӣ'}},
  {id:'gift',em:'🎁',name:{ru:'Подарок',en:'Gift',tj:'Тӯҳфа'}},{id:'job',em:'💼',name:{ru:'Подработка',en:'Side job',tj:'Кор'}},
  {id:'other',em:'•',name:{ru:'Другое',en:'Other',tj:'Дигар'}} ]};
const fcat=(type,id)=>{ const key=type==='in'?'income':type==='out'?'expense':type; const list=FCAT[key]||FCAT.expense; return list.find(c=>c.id===id)||list[list.length-1]; };
const CATCOLOR={food:'#FF9F43',transport:'#4F8CFF',subs:'#7C3AED',fun:'#FF5D73',gear:'#3DD9FF',edu:'#2EE59D',health:'#FF5D73',home:'#B8BCC8',other:'#7c8194'};

/* ============================================================
   ВИДЫ (страницы)
   ============================================================ */
const view=()=>$('#view');
function h(html){ const t=document.createElement('template'); t.innerHTML=html.trim(); return t.content; }

/* ---------- СЕГОДНЯ ---------- */
function renderToday(){
  const now=new Date(), dow=now.getDay(), nowM=now.getHours()*60+now.getMinutes();
  const slots=daySlots(dow); const done=slots.filter(s=>isChecked('d:slot-'+s.k)).length;
  const pct=Math.round(done/slots.length*100);
  const spent=spentOn(today()), limit=DB.fin.limits.day, left=Math.max(0,limit-spent), over=spent>limit;
  view().appendChild(h(`
   <div class="bento" style="margin-bottom:18px">
     <div class="col-3"><div class="stat lift" style="display:flex;align-items:center;gap:16px"><div class="ring" style="--p:${pct}"><b>${pct}%</b></div><div><div class="stat-label">${t('t.progress')}</div><div class="stat-sub" style="margin-top:6px">${done}/${slots.length}</div></div></div></div>
     <div class="col-3"><div class="stat lift"><div class="stat-label">${t('t.spentToday')}</div><div class="stat-value" style="color:${over?'var(--red)':'var(--text)'}">${money(spent)}</div><div class="bar limit-bar${over?' over':''}" style="margin-top:12px"><i style="width:${Math.min(100,limit?spent/limit*100:0)}%"></i></div><div class="stat-sub">${over?t('f.over'):t('f.leftToday')+': '+money(left)}</div></div></div>
     <div class="col-3"><div class="stat lift"><div class="stat-label">${t('t.balance')}</div><div class="stat-value" style="color:var(--green)">${money(realBalance())}</div><div class="stat-sub">${t('f.savedLimit')}: ${money(savedByLimit())}</div></div></div>
     <div class="col-3"><div class="stat lift"><div class="stat-label">${t('t.streakTrain')} · ${t('t.streakGuitar')}</div><div class="stat-value">${streak('slot-'+trainSlotKey(dow))||0} · ${streak('slot-'+guitarSlotKey(dow))||0}</div><div class="stat-sub">${t('t.days')}</div></div></div>
   </div>
   <div class="card lift">
     <div class="card-head"><h2>${t('t.feed')}</h2><span class="tag">${modeEmoji(DB.modeId)} ${esc(modeName(DB.modeId))}</span><span class="tag" style="margin-left:8px">${t('t.evening')}: ${esc(SPLIT[dow])}</span></div>
     <div id="feed"></div>
   </div>`));
  const box=$('#feed');
  box.innerHTML=slots.map((s,i)=>{ const next=slots[i+1]; const isNow=nowM>=s.m&&(!next||nowM<next.m);
    return `<div class="slot${isNow?' now':''}${isChecked('d:slot-'+s.k)?' done':''}">
      <div class="slot-time">${hhmm(s.m)}</div>
      <label class="chk"><input type="checkbox" data-check="d:slot-${s.k}"><span class="box">${ic('i-check',3)}</span><span class="sr">${esc(s.t)}</span></label>
      <div class="slot-body"><div class="slot-title"><span class="slot-cat" style="background:${CAT[s.cat]}"></span><span class="lbl">${esc(s.t)}</span></div>${s.n?`<div class="slot-note">${esc(s.n)}</div>`:''}</div>
      ${s.go?`<a class="slot-go" href="${s.go}">${ic('i-arrow',2)}</a>`:''}
    </div>`; }).join('');
  wireChecks(box);
  const cur=box.querySelector('.slot.now'); if(cur) setTimeout(()=>cur.scrollIntoView({block:'center',behavior:'smooth'}),250);
}
function trainSlotKey(dow){ const slots=daySlots(dow); const i=slots.findIndex(s=>s.cat==='train'&&s.m>=1000); return i>=0?slots[i].k:'x'; }
function guitarSlotKey(dow){ const slots=daySlots(dow); const i=slots.findIndex(s=>s.cat==='guitar'); return i>=0?slots[i].k:'x'; }

/* ---------- НЕДЕЛЯ ---------- */
function renderWeek(){
  view().appendChild(h(`<div class="page-head"><p>${t('w.hint')}</p></div>
   <div class="card" style="overflow:auto"><div id="wgrid"></div></div>
   <div class="card"><div class="card-head"><h3>${t('w.cats')}</h3></div><div class="btn-row" id="wcats"></div></div>`));
  const START=360,END=1290,STEP=30, rows=(END-START)/STEP, tdow=new Date().getDay(), order=[1,2,3,4,5,6,0];
  let html='<div style="display:grid;grid-template-columns:56px repeat(7,minmax(104px,1fr));min-width:820px;grid-template-rows:auto repeat('+rows+',26px)">';
  html+='<div></div>';
  order.forEach(d=>html+=`<div style="text-align:center;padding:8px 4px;font-weight:700;font-size:12px;border-bottom:1px solid var(--line);${d===tdow?'color:var(--cyan)':''}">${DAYS[lang()][d]}<div style="font-size:9px;color:var(--faint);font-weight:400">${d===tdow?'●':SPLIT[d].split(' ')[0]}</div></div>`);
  for(let r=0;r<rows;r++){ const m=START+r*STEP; if(m%60===0) html+=`<div style="grid-column:1;grid-row:${r+2}/span 2;font-size:10px;color:var(--faint);text-align:right;padding:2px 6px 0 0">${hhmm(m)}</div>`; }
  order.forEach((d,ci)=>{ for(let r=0;r<rows;r++) html+=`<div style="grid-column:${ci+2};grid-row:${r+2};border-left:1px solid var(--line);border-bottom:1px solid var(--line)"></div>`; });
  order.forEach((d,ci)=>{ daySlots(d).forEach(s=>{ if(!s.dur)return; const r0=Math.round((s.m-START)/STEP); const span=Math.max(1,Math.round(s.dur/STEP)); if(r0<0||r0>=rows)return; const c=CAT[s.cat];
    html+=`<a href="${s.go||'#/week'}" style="grid-column:${ci+2};grid-row:${r0+2}/span ${Math.min(span,rows-r0)};margin:2px;border-radius:8px;padding:3px 6px;font-size:10px;line-height:1.15;overflow:hidden;color:${c};background:color-mix(in srgb,${c} 16%,transparent);border-left:2px solid ${c};z-index:1"><b style="display:block;color:var(--text);font-size:10px">${esc(s.t)}</b></a>`; }); });
  html+='</div>'; $('#wgrid').innerHTML=html;
  const cats=[['train','Тренировка'],['video','Видео'],['ai','ИИ'],['guitar','Гитара'],['book','Книга'],['school','Школа'],['work','Работа'],['rest','Быт и отдых']];
  $('#wcats').innerHTML=cats.map(([k,n])=>`<span class="tag"><span class="dot" style="color:${CAT[k]}"></span>${n}</span>`).join('');
}

/* ---------- ФИНАНСЫ ---------- */
function renderFinance(){
  const spent=spentOn(today()), limit=DB.fin.limits.day, over=spent>limit;
  const wSpent=sumType('out',weekFrom()), mSpent=sumType('out',monthFrom());
  const mIn=sumType('in',monthFrom());
  // расходы по категориям за месяц
  const byCat={}; DB.fin.tx.filter(x=>x.type==='out'&&x.date>=monthFrom()).forEach(x=>byCat[x.cat]=(byCat[x.cat]||0)+x.amt);
  const cats=Object.entries(byCat).sort((a,b)=>b[1]-a[1]); const totalCat=cats.reduce((a,[,v])=>a+v,0)||1;
  const stale=DB.fin.ratesDate&&DB.fin.ratesDate!==today();
  view().appendChild(h(`
   <div class="btn-row" style="margin-bottom:16px;align-items:center">
     <div class="seg" id="curSeg">${['TJS','RUB','USD'].map(c=>`<button data-cur="${c}" class="${DB.fin.currency===c?'on':''}">${SYM[c]} ${c}</button>`).join('')}</div>
     <button class="btn btn-pri btn-sm" id="finAdd">${ic('i-plus',2.2)} ${t('c.add')}</button>
   </div>
   <div class="bento" style="margin-bottom:16px">
     <div class="col-3"><div class="stat lift"><div class="stat-label">${t('f.balance')}</div><div class="stat-value" style="color:var(--green)">${money(realBalance())}</div><div class="stat-sub">${t('f.savedLimit')}: ${money(savedByLimit())}</div></div></div>
     <div class="col-3"><div class="stat lift"><div class="stat-label">${t('f.spentToday')}</div><div class="stat-value" style="color:${over?'var(--red)':'var(--text)'}">${money(spent)}</div><div class="bar limit-bar${over?' over':''}" style="margin-top:10px"><i style="width:${Math.min(100,limit?spent/limit*100:0)}%"></i></div><div class="stat-sub">${t('f.limitDay')}: ${money(limit)}</div></div></div>
     <div class="col-3"><div class="stat lift"><div class="stat-label">${t('f.limitWeek')}</div><div class="stat-value">${money(wSpent)}</div><div class="bar" style="margin-top:10px"><i style="width:${Math.min(100,DB.fin.limits.week?wSpent/DB.fin.limits.week*100:0)}%"></i></div><div class="stat-sub">${t('c.of')} ${money(DB.fin.limits.week)}</div></div></div>
     <div class="col-3"><div class="stat lift"><div class="stat-label">${t('f.limitMonth')}</div><div class="stat-value">${money(mSpent)}</div><div class="bar" style="margin-top:10px"><i style="width:${Math.min(100,DB.fin.limits.month?mSpent/DB.fin.limits.month*100:0)}%"></i></div><div class="stat-sub">${t('f.month')} · ${t('f.income')} ${money(mIn)}</div></div></div>
   </div>
   ${stale?`<div class="card" style="margin-bottom:16px;border-color:var(--orange)"><div style="display:flex;gap:10px;align-items:center;font-size:13px;color:var(--dim)">${ic('i-globe',1.8)}<span>Курс от ${DB.fin.ratesDate}. Подключи интернет — обновится автоматически.</span></div></div>`:''}
   <div class="card lift"><div class="card-head"><h3>${t('f.byCat')}</h3><span class="tag">${t('f.month')}</span></div>
     ${cats.length?`<div class="stat-row" style="flex-wrap:wrap"><svg class="donut" viewBox="0 0 42 42" id="donut"></svg><div class="legend" id="legend"></div></div>`:`<div class="empty">${t('f.noTx')}</div>`}
   </div>
   <div class="card lift"><div class="card-head"><h3>${t('f.recent')}</h3></div><div id="txList"></div></div>`));
  $('#curSeg').addEventListener('click',e=>{ const b=e.target.closest('[data-cur]'); if(!b)return; DB.fin.currency=b.dataset.cur; save(); route(); refreshTop(); });
  $('#finAdd').addEventListener('click',()=>openTx());
  // донат
  if(cats.length){ let off=0; const seg=cats.map(([id,v])=>{ const len=v/totalCat*100; const col=CATCOLOR[id]||'#7c8194'; const c=`<circle r="15.915" cx="21" cy="21" fill="none" stroke="${col}" stroke-width="6" stroke-dasharray="${len} ${100-len}" stroke-dashoffset="${25-off}"/>`; off+=len; return c; }).join('');
    $('#donut').innerHTML=`<circle r="15.915" cx="21" cy="21" fill="none" stroke="var(--glass2)" stroke-width="6"/>${seg}`;
    $('#legend').innerHTML=cats.map(([id,v])=>`<div class="legend-row"><span class="sw" style="background:${CATCOLOR[id]||'#7c8194'}"></span>${fcat('expense',id).em} ${esc(nm(fcat('expense',id).name))}<b>${money(v)}</b></div>`).join(''); }
  // список
  const tx=[...DB.fin.tx].sort((a,b)=>b.ts-a.ts).slice(0,40);
  $('#txList').innerHTML= tx.length? tx.map(x=>{ const cd=fcat(x.type,x.cat); return `<div class="tx"><div class="tx-ic">${cd.em}</div><div class="tx-b"><b>${esc(x.note||nm(cd.name))}</b><span>${nm(cd.name)} · ${x.date}</span></div><div class="tx-amt ${x.type}">${x.type==='in'?'+':'−'}${money(x.amt)}</div><button class="tx-x" data-del="${x.id}">${ic('i-x',2)}</button></div>`; }).join('') : `<div class="empty">${t('f.noTx')}</div>`;
  $('#txList').addEventListener('click',e=>{ const b=e.target.closest('[data-del]'); if(!b)return; DB.fin.tx=DB.fin.tx.filter(x=>x.id!==b.dataset.del); save(); route(); refreshTop(); });
}

/* модалка транзакции */
let txState={type:'out',cat:'food'};
function openTx(type){ txState={type:type||'out'}; txState.cat=FCAT[txState.type==='in'?'income':'expense'][0].id;
  const m=$('#txModal'); $('#txModalTitle').textContent=txState.type==='in'?t('c.income'):t('c.expense');
  $('#lblAmount').textContent=`${t('c.amount')} (${SYM[DB.fin.currency]})`; $('#lblCat').textContent=t('c.category'); $('#lblNote').textContent=t('c.note'); $('#txSaveTxt').textContent=t('c.save');
  $('#txType').innerHTML=`<button data-tt="out" class="${txState.type==='out'?'on':''}">${t('c.expense')}</button><button data-tt="in" class="${txState.type==='in'?'on':''}">${t('c.income')}</button>`;
  $('#txAmount').value=''; $('#txNote').value='';
  renderTxCats(); m.classList.add('on'); setTimeout(()=>$('#txAmount').focus(),80);
}
function renderTxCats(){ const list=FCAT[txState.type==='in'?'income':'expense']; if(!list.find(c=>c.id===txState.cat)) txState.cat=list[0].id;
  $('#txCats').innerHTML=list.map(c=>`<button class="cat-opt${txState.cat===c.id?' on':''}" data-cat="${c.id}"><span class="em">${c.em}</span>${esc(nm(c.name))}</button>`).join(''); }
$('#txType').addEventListener('click',e=>{ const b=e.target.closest('[data-tt]'); if(!b)return; txState.type=b.dataset.tt; $('#txModalTitle').textContent=txState.type==='in'?t('c.income'):t('c.expense'); $$('#txType button').forEach(x=>x.classList.toggle('on',x===b)); renderTxCats(); });
$('#txCats').addEventListener('click',e=>{ const b=e.target.closest('[data-cat]'); if(!b)return; txState.cat=b.dataset.cat; $$('#txCats .cat-opt').forEach(x=>x.classList.toggle('on',x.dataset.cat===txState.cat)); });
$('#txSave').addEventListener('click',()=>{ const v=parseFloat($('#txAmount').value); if(!(v>0)){ $('#txAmount').focus(); return; }
  ensureStart(); DB.fin.tx.push({id:uid(),ts:Date.now(),date:today(),type:txState.type,cat:txState.cat,amt:toBase(v,DB.fin.currency),note:$('#txNote').value.trim()}); save();
  $('#txModal').classList.remove('on'); if((location.hash.slice(2)||'today')==='finance')route(); refreshTop(); toast(txState.type==='in'?'+ '+money(toBase(v,DB.fin.currency)):'− '+money(toBase(v,DB.fin.currency))); });
$$('#txModal [data-close]').forEach(el=>el.addEventListener('click',()=>$('#txModal').classList.remove('on')));

/* ---------- ТРЕНИРОВКИ ---------- */
const MORNING=[['Суставная разминка','Шея, плечи, локти, кисти, таз, колени, стопы — по 8–10 круговых'],
 ['Прыжки «звёздочка» — 40','Дыши ровно'],['Приседания без веса — 20','Полная амплитуда'],['Отжимания с колен — 10','Лёгкие, это разогрев'],
 ['Планка — 30 сек',''],['Растяжка 15 мин','Каждую позу 30 сек, до лёгкого дискомфорта']];
const TRAIN={ mon:{name:'Грудь + трицепс',ex:[['Отжимания классические — 4×8–10','Тело прямой линией'],['Отжимания с колен до отказа — 2',''],['Алмазные с колен — 3×6–8','Трицепс'],['Обратные от стула — 3×10–12',''],['Планка — 3×40 сек',''],['Растяжка груди и трицепса — 5 мин','']]},
 tue:{name:'Ноги',ex:[['Приседания — 4×15–20','Пятки на полу'],['Выпады назад — 3×10','На ногу'],['Болгарские — 3×8','Самое тяжёлое'],['Ягодичный мостик — 3×15–20',''],['Подъёмы на носки — 3×20–25',''],['Стульчик у стены — 3×40 сек',''],['Растяжка ног — 5 мин','']]},
 wed:{name:'Спина + бицепс',ex:[['Австралийские под столом — 4×8–10','Тело прямое'],['Тяга рюкзака в наклоне — 4×12',''],['Тяга одной рукой — 3×10',''],['Супермен — 3×15',''],['Обратные разведения — 3×12',''],['Сгибания на бицепс — 3×12',''],['Растяжка спины — 5 мин','']]},
 thu:{name:'Плечи + пресс',ex:[['Отжимания щучкой — 4×6–8','Плечи'],['Жим рюкзака над головой — 3×12',''],['Разведения в стороны — 3×15',''],['Планка — 3×45 сек',''],['Скручивания — 3×20',''],['Подъём ног лёжа — 3×12',''],['Боковая планка — 2×30 сек','']]},
 fri:{name:'Грудь + трицепс, тяжелее',ex:[['Отжимания ноги на возвышении — 4×8',''],['Широким хватом — 3×10',''],['Алмазные с пола — 3×6',''],['С паузой 2 сек — 3×5',''],['Обратные от стула — 3×12',''],['Планка с переходом — 3×10',''],['Растяжка — 5 мин','']]},
 sat:{name:'Ноги + кор',ex:[['Прыжковые приседания — 4×12',''],['Выпады в прыжке — 3×10',''],['Сумо — 3×15',''],['Скалолаз — 3×30 сек',''],['Велосипед — 3×20',''],['Планка — 3×45 сек',''],['Растяжка ног — 7 мин','']]},
 sun:{name:'Спина + всё тело',ex:[['ТЕСТ: максимум отжиманий','Раз в неделю, до отказа — запиши в «Прогресс»'],['Австралийские — 4×10',''],['Тяга рюкзака — 3×15',''],['Приседания — 3×20',''],['Отжимания — 3×10',''],['Планка — 2×60 сек',''],['Длинная растяжка — 15 мин','']]}};
function renderTraining(){
  view().appendChild(h(`<div class="tabs" id="trTabs">
     <button class="tab on" data-pane="ev">Тяжёлая (вечер)</button><button class="tab" data-pane="mo">Утро — лёгкая</button><button class="tab" data-pane="pr">Прогресс</button></div>
   <div data-pane="ev"><div class="btn-row" id="dayPick" style="margin-bottom:16px"></div><div id="dayBox"></div></div>
   <div data-pane="mo" hidden><div class="card"><div class="card-head"><h3>Утренняя лёгкая</h3><span class="tag">каждый день</span></div>${MORNING.map((e,i)=>chkHTML('d:mo-'+i,esc(e[0]),esc(e[1]))).join('')}</div></div>
   <div data-pane="pr" hidden><div class="bento" style="margin-bottom:16px">
     <div class="col-4"><div class="stat"><div class="stat-label">Старт</div><div class="stat-value">15</div><div class="stat-sub">июль 2026</div></div></div>
     <div class="col-4"><div class="stat"><div class="stat-label">Сейчас</div><div class="stat-value" id="puNow">—</div></div></div>
     <div class="col-4"><div class="stat"><div class="stat-label">Рост</div><div class="stat-value" id="puDelta">—</div></div></div></div>
     <div class="card"><div class="card-head"><h3>Новый замер</h3></div><div class="inline-form"><div class="field"><label class="fl">Дата</label><input type="date" id="puDate"></div><div class="field"><label class="fl">Отжиманий</label><input type="number" id="puReps" min="0" placeholder="18"></div><button class="btn btn-pri" id="puAdd">${ic('i-plus',2.2)} ${t('c.add')}</button></div><svg id="puSpark" style="width:100%;height:80px;margin-top:16px"></svg><div id="puList" style="margin-top:12px"></div></div></div>`));
  wireTabs('#trTabs');
  const pick=$('#dayPick'),box=$('#dayBox'),order=[1,2,3,4,5,6,0],tdow=new Date().getDay();
  pick.innerHTML=order.map(d=>`<button class="btn btn-sm${d===tdow?' btn-pri':''}" data-day="${SPLIT_ID[d]}">${DAYS[lang()][d]}</button>`).join('');
  function showDay(id){ const day=TRAIN[id]; $$('#dayPick [data-day]').forEach(b=>b.classList.toggle('btn-pri',b.dataset.day===id));
    box.innerHTML=`<div class="card"><div class="card-head"><h3>${esc(day.name)}</h3><span class="tag"><span class="dot" style="color:var(--violet)"></span>${day.ex.length} упр.</span></div>${day.ex.map((e,i)=>chkHTML('d:tr-'+id+'-'+i,esc(e[0]),e[1]?esc(e[1]):'')).join('')}</div>`; wireChecks(box); }
  pick.addEventListener('click',e=>{ const b=e.target.closest('[data-day]'); if(b)showDay(b.dataset.day); });
  showDay(SPLIT_ID[tdow]); wireChecks(view());
  // прогресс отжиманий
  $('#puDate').value=today();
  const drawPu=()=>{ const rows=[...DB.pushups].sort((a,b)=>a.date.localeCompare(b.date)); const last=rows[rows.length-1];
    $('#puNow').textContent=last?last.reps:'—'; $('#puDelta').textContent=last?('+'+(last.reps-15)):'—';
    $('#puList').innerHTML=rows.slice(-8).reverse().map(r=>`<div class="li"><div class="li-b"><b>${r.reps} отжиманий</b><p>${r.date}</p></div><button class="li-x" data-pu="${r.date}">${ic('i-x')}</button></div>`).join('');
    $$('#puList [data-pu]').forEach(b=>b.addEventListener('click',()=>{ DB.pushups=DB.pushups.filter(x=>x.date!==b.dataset.pu); save(); drawPu(); }));
    // спарклайн
    const sp=$('#puSpark'); if(rows.length>1){ const w=600,hh=80,max=Math.max(...rows.map(r=>r.reps),20),min=Math.min(...rows.map(r=>r.reps),0);
      const pts=rows.map((r,i)=>`${(i/(rows.length-1))*w},${hh-((r.reps-min)/(max-min||1))*(hh-10)-5}`).join(' ');
      sp.setAttribute('viewBox',`0 0 ${w} ${hh}`); sp.innerHTML=`<polyline points="${pts}" fill="none" stroke="var(--cyan)" stroke-width="2.5" stroke-linejoin="round"/>`; } else sp.innerHTML=''; };
  $('#puAdd').addEventListener('click',()=>{ const reps=parseInt($('#puReps').value); const d=$('#puDate').value||today(); if(!(reps>=0))return; DB.pushups=DB.pushups.filter(x=>x.date!==d); DB.pushups.push({date:d,reps}); save(); $('#puReps').value=''; drawPu(); });
  drawPu();
}

/* ---------- ГИТАРА ---------- */
const GSTEPS=[['Постановка и посадка','Как держать гитару, правая/левая рука, настройка. Признак сдал: держишь без напряжения, гитара настроена по тюнеру.'],
 ['Первые аккорды Am, E, Dm','Чистое звучание каждой струны. Сдал: переключаешься между ними без пауз-провалов.'],
 ['Бой «шестёрка» и восьмёрка','Ровный ритм под метроном 60–80. Сдал: играешь песню в 3 аккорда целиком.'],
 ['Аккорды с баррэ F, Bm','Самый тяжёлый барьер. Сдал: F звучит чисто 5 раз подряд.'],
 ['Перебор и арпеджио','Пальцы p-i-m-a. Сдал: перебор под спокойную песню без сбоев.'],
 ['Своя песня целиком','Разученная песня от начала до конца под запись. Сдал: сыграл и не стыдно переслушать.']];
function renderGuitar(){
  const done=GSTEPS.filter((_,i)=>isChecked('p:gt-'+i)).length; const pct=Math.round(done/GSTEPS.length*100);
  view().appendChild(h(`<div class="page-head"><p>Путь ступенями. Не переходи дальше, пока не выполнил «сдал». Час в день бьёт три часа в воскресенье.</p></div>
   <div class="card" style="margin-bottom:16px"><div class="card-head"><h3>${t('t.progress')}</h3><span class="tag">${done}/${GSTEPS.length}</span></div><div class="bar"><i style="width:${pct}%"></i></div></div>
   <div id="gsteps"></div>
   <div class="card"><div class="card-head"><h3>Мои песни</h3></div><div class="inline-form" style="margin-bottom:12px"><div class="field"><label class="fl">Песня</label><input type="text" id="sgName" placeholder="Исполнитель — Название"></div><button class="btn btn-pri" id="sgAdd">${ic('i-plus',2.2)}</button></div><div id="sgList"></div></div>`));
  renderSteps('#gsteps',GSTEPS,'gt');
  const drawS=()=>{ $('#sgList').innerHTML=DB.songs.length?DB.songs.map(s=>`<div class="li"><div class="li-b"><b>${esc(s.name)}</b></div><button class="li-x" data-s="${s.id}">${ic('i-x')}</button></div>`).join(''):`<div class="empty">Пока нет песен</div>`;
    $$('#sgList [data-s]').forEach(b=>b.addEventListener('click',()=>{ DB.songs=DB.songs.filter(x=>x.id!==b.dataset.s); save(); drawS(); })); };
  $('#sgAdd').addEventListener('click',()=>{ const v=$('#sgName').value.trim(); if(!v)return; DB.songs.push({id:uid(),name:v}); save(); $('#sgName').value=''; drawS(); });
  drawS();
}
function renderSteps(sel,data,prefix){ const box=$(sel);
  box.innerHTML=data.map((s,i)=>`<div class="step${isChecked('p:'+prefix+'-'+i)?' done':''}" data-i="${i}">
    <button class="step-top"><div class="step-n">${isChecked('p:'+prefix+'-'+i)?ic('i-check',3):(i+1)}</div><div class="step-t"><b>${esc(s[0])}</b></div><svg class="step-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#i-chev"/></svg></button>
    <div class="step-body"><p class="dim" style="font-size:14px">${esc(s[1])}</p><label class="chk"><input type="checkbox" data-check="p:${prefix}-${i}"><span class="box">${ic('i-check',3)}</span><span class="txt"><span class="t">Ступень сдана</span></span></label></div></div>`).join('');
  box.querySelectorAll('.step-top').forEach(b=>b.addEventListener('click',()=>b.parentElement.classList.toggle('open')));
  wireChecks(box);
  box.querySelectorAll('input[data-check]').forEach(inp=>inp.addEventListener('change',()=>route()));
}

/* ---------- КНИГИ ---------- */
function renderBooks(){
  view().appendChild(h(`<div class="page-head"><p>Аудиокнига — фоном на тренировке и прогулке (бесплатный час). Чтение глазами — отдельный тихий слот.</p></div>
   <div class="card" style="margin-bottom:16px"><div class="card-head"><h3>${t('c.add')}</h3></div><div class="inline-form"><div class="field"><label class="fl">Название</label><input type="text" id="bkName" placeholder="Автор — Название"></div><div class="field" style="flex:0 0 140px"><label class="fl">Формат</label><select id="bkType"><option value="text">Глазами</option><option value="audio">Аудио</option></select></div><button class="btn btn-pri" id="bkAdd">${ic('i-plus',2.2)}</button></div></div>
   <div class="card" style="margin-bottom:16px"><div class="card-head"><h3>Список</h3><span class="tag">клик меняет статус</span></div><div id="bkList"></div></div>
   <div class="card"><div class="card-head"><h3>Заметки</h3></div><textarea id="bkNotes" style="min-height:180px" placeholder="Что зацепило, цитаты…">${esc(DB.notes)}</textarea></div>`));
  const ST={queue:'В очереди',reading:'Читаю',done:'Прочитано'};
  const drawB=()=>{ $('#bkList').innerHTML=DB.books.length?DB.books.map(b=>`<div class="li"><div class="li-b" data-b="${b.id}" style="cursor:pointer"><b>${esc(b.name)}</b><p>${b.type==='audio'?'🎧 Аудио':'📖 Глазами'} · ${ST[b.status||'queue']}</p></div><button class="li-x" data-del="${b.id}">${ic('i-x')}</button></div>`).join(''):`<div class="empty">Пока пусто</div>`;
    $$('#bkList [data-b]').forEach(el=>el.addEventListener('click',()=>{ const b=DB.books.find(x=>x.id===el.dataset.b); const o=['queue','reading','done']; b.status=o[(o.indexOf(b.status||'queue')+1)%3]; save(); drawB(); }));
    $$('#bkList [data-del]').forEach(el=>el.addEventListener('click',()=>{ DB.books=DB.books.filter(x=>x.id!==el.dataset.del); save(); drawB(); })); };
  $('#bkAdd').addEventListener('click',()=>{ const v=$('#bkName').value.trim(); if(!v)return; DB.books.push({id:uid(),name:v,type:$('#bkType').value,status:'queue'}); save(); $('#bkName').value=''; drawB(); });
  $('#bkNotes').addEventListener('input',e=>{ DB.notes=e.target.value; save(); });
  drawB();
}

/* ---------- КОНТЕНТ ---------- */
const STAGES=[['idea','Идея'],['script','Сценарий'],['shot','Снято'],['edit','Монтаж'],['ready','Готово'],['pub','Выложено']];
const AISTEPS=[['Основы промтинга','Роль, контекст, формат, пример. Сдал: пишешь промт, который с первого раза даёт нужное.'],
 ['Генерация обложек','Ideogram/Nano Banana. Сдал: обложка с читаемым текстом и героем.'],
 ['Видео через Veo/Flow','Референс героя + промт по сценам. Сдал: сцена 8 сек в стиле cinematic 9:16.'],
 ['Озвучка ElevenLabs','Эпик-рассказчик, теги эмоций. Сдал: WAV, который не стыдно.'],
 ['Автоматизация рутины','Пачкой: 7 сценариев за раз. Сдал: батч на неделю за один присест.']];
function renderContent(){
  const ready=stockCount(),pub=pubCount(),wip=DB.shorts.filter(s=>!['ready','pub'].includes(s.stage)).length;
  view().appendChild(h(`<div class="tabs" id="ctTabs"><button class="tab on" data-pane="pipe">Конвейер</button><button class="tab" data-pane="ai">ИИ</button><button class="tab" data-pane="social">Соцсети</button><button class="tab" data-pane="ideas">Идеи</button></div>
   <div data-pane="pipe"><div class="bento" style="margin-bottom:16px">
     <div class="col-4"><div class="stat lift"><div class="stat-label">Готово к выкладке</div><div class="stat-value">${ready}</div><div class="stat-sub">запас на дни</div></div></div>
     <div class="col-4"><div class="stat lift"><div class="stat-label">Выложено</div><div class="stat-value">${pub}</div></div></div>
     <div class="col-4"><div class="stat lift"><div class="stat-label">В работе</div><div class="stat-value">${wip}</div></div></div></div>
     <div class="card" style="margin-bottom:16px"><div class="inline-form"><div class="field"><label class="fl">О чём ролик</label><input type="text" id="vdName" placeholder="Идея / название"></div><button class="btn btn-pri" id="vdAdd">${ic('i-plus',2.2)} В конвейер</button></div></div>
     <div class="card lift"><div class="card-head"><h3>Доска</h3><span class="tag">перетаскивай карточки</span></div><div class="kb" id="kb"></div></div></div>
   <div data-pane="ai" hidden><div class="page-head"><p>Не учи ИИ абстрактно — бери реальную задачу сегодняшнего ролика и решай через ИИ.</p></div><div id="aiSteps"></div>
     <div class="card"><div class="card-head"><h3>Библиотека промтов</h3></div><div class="field"><input type="text" id="prName" placeholder="Название промта"></div><div class="field"><textarea id="prText" placeholder="Текст промта"></textarea></div><button class="btn btn-pri" id="prAdd">${ic('i-plus',2.2)} ${t('c.save')}</button><div id="prList" style="margin-top:14px"></div></div></div>
   <div data-pane="social" hidden><div class="page-head"><p>Выкладка — 5 минут. Остальное — комментарии и разбор того, что зашло.</p></div>
     <div class="card">${['Выложить шортс дня','Выложить и на YouTube, и на TikTok','Ответить на все комментарии','Посмотреть удержание вчерашнего','Записать вывод в банк идей'].map((x,i)=>chkHTML('d:so-'+i,esc(x),'')).join('')}</div></div>
   <div data-pane="ideas" hidden><div class="card"><div class="inline-form" style="margin-bottom:14px"><div class="field"><label class="fl">Идея</label><input type="text" id="idText" placeholder="Одной строкой"></div><button class="btn btn-pri" id="idAdd">${ic('i-plus',2.2)}</button></div><div id="idList"></div></div></div>`));
  wireTabs('#ctTabs'); wireChecks(view());
  renderSteps('#aiSteps',AISTEPS,'ai');
  // канбан
  const drawKb=()=>{ const kb=$('#kb'); kb.innerHTML=STAGES.map(([id,nn])=>{ const cards=DB.shorts.filter(s=>s.stage===id);
    return `<div class="kb-col" data-stage="${id}"><div class="kb-h">${esc(nn)}<span class="n">${cards.length}</span></div>${cards.map(c=>`<div class="kb-card" draggable="true" data-id="${c.id}"><button class="kb-x" data-del="${c.id}">×</button>${esc(c.name)}</div>`).join('')}</div>`; }).join('');
    kb.querySelectorAll('.kb-card').forEach(card=>{ card.addEventListener('dragstart',()=>{ card.classList.add('drag'); dragId=card.dataset.id; }); card.addEventListener('dragend',()=>card.classList.remove('drag')); });
    kb.querySelectorAll('.kb-col').forEach(col=>{ col.addEventListener('dragover',e=>{ e.preventDefault(); col.classList.add('over'); }); col.addEventListener('dragleave',()=>col.classList.remove('over'));
      col.addEventListener('drop',()=>{ col.classList.remove('over'); const s=DB.shorts.find(x=>x.id===dragId); if(s){ s.stage=col.dataset.stage; save(); drawKb(); refreshTop(); } }); });
    kb.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',()=>{ DB.shorts=DB.shorts.filter(x=>x.id!==b.dataset.del); save(); drawKb(); refreshTop(); })); };
  let dragId=null;
  $('#vdAdd').addEventListener('click',()=>{ const v=$('#vdName').value.trim(); if(!v)return; DB.shorts.push({id:uid(),name:v,stage:'idea'}); save(); $('#vdName').value=''; drawKb(); });
  drawKb();
  // промты
  const drawP=()=>{ $('#prList').innerHTML=DB.prompts.length?DB.prompts.map(p=>`<div class="li"><div class="li-b"><b>${esc(p.name)}</b><p>${esc(p.text)}</p></div><button class="li-x" data-p="${p.id}">${ic('i-x')}</button></div>`).join(''):`<div class="empty">Пока пусто</div>`;
    $$('#prList [data-p]').forEach(b=>b.addEventListener('click',()=>{ DB.prompts=DB.prompts.filter(x=>x.id!==b.dataset.p); save(); drawP(); })); };
  $('#prAdd').addEventListener('click',()=>{ const n=$('#prName').value.trim(),tx=$('#prText').value.trim(); if(!n&&!tx)return; DB.prompts.push({id:uid(),name:n||'Без названия',text:tx}); save(); $('#prName').value='';$('#prText').value=''; drawP(); });
  drawP();
  // идеи
  const drawI=()=>{ $('#idList').innerHTML=DB.ideas.length?DB.ideas.map(x=>`<div class="li"><div class="li-b"><b>${esc(x.text)}</b></div><button class="li-x" data-i="${x.id}">${ic('i-x')}</button></div>`).join(''):`<div class="empty">Пока пусто</div>`;
    $$('#idList [data-i]').forEach(b=>b.addEventListener('click',()=>{ DB.ideas=DB.ideas.filter(x=>x.id!==b.dataset.i); save(); drawI(); })); };
  $('#idAdd').addEventListener('click',()=>{ const v=$('#idText').value.trim(); if(!v)return; DB.ideas.push({id:uid(),text:v}); save(); $('#idText').value=''; drawI(); });
  drawI();
}

/* ---------- ПЛЕЙБУК ---------- */
function renderPlaybook(){
  view().appendChild(h(`<div class="page-head"><h2 class="grad-text">SKELETON AI — Playbook «What If?»</h2><p>Полный план запуска канала: YouTube Shorts + TikTok. От идеи до попадания в рекомендации.</p></div>
   <div class="seg" id="platSeg" style="margin-bottom:16px"><button data-p="all" class="on">Всё</button><button data-p="youtube">▶ YouTube</button><button data-p="tiktok">♪ TikTok</button></div>
   <div class="field" style="margin-bottom:16px"><input type="text" id="pbSearch" placeholder="Поиск по плану: хэштеги, время, озвучка…"></div>
   <div id="pbBody"></div>`));
  $('#pbBody').innerHTML=PB_HTML();
  $$('#pbBody .step-top').forEach(b=>b.addEventListener('click',()=>b.parentElement.classList.toggle('open')));
  $('#platSeg').addEventListener('click',e=>{ const b=e.target.closest('[data-p]'); if(!b)return; $$('#platSeg button').forEach(x=>x.classList.toggle('on',x===b)); const p=b.dataset.p; $$('#pbBody [data-plat]').forEach(el=>{ el.style.display=(p==='all'||el.dataset.plat==='all'||el.dataset.plat===p)?'':'none'; }); });
  // поиск
  const secs=$$('#pbBody .pb-sec');
  $('#pbSearch').addEventListener('input',e=>{ const q=e.target.value.trim().toLowerCase(); secs.forEach(s=>{ s.style.display=(!q||s.textContent.toLowerCase().includes(q))?'':'none'; }); });
}
function PB_HTML(){ return `
 <div class="card pb-sec" style="margin-bottom:16px"><div class="card-head"><h3>🎯 Профиль</h3></div>
  <div class="tw"><table><tbody>
   <tr><td>Язык</td><td><b>Английский</b>, аудитория США</td></tr>
   <tr><td>Формат</td><td>9:16, 15–34 сек</td></tr>
   <tr><td>Голос</td><td>Эпичный рассказчик</td></tr>
   <tr><td>Герой</td><td>Скелет №1: шапка-бини, худи с крестами, «стеклянный» череп. Штаны/обувь фиксированы, верх — под тему</td></tr>
   <tr><td>Бюджет</td><td>$26–34 / мес</td></tr></tbody></table></div></div>
 <div class="card pb-sec" style="margin-bottom:16px"><div class="card-head"><h3>💳 Бюджет и инструменты</h3></div>
  <div class="tw"><table><thead><tr><th>Инструмент</th><th>Цена</th><th>Зачем</th></tr></thead><tbody>
   <tr><td>Google AI Pro (Veo 3.1)</td><td>~$20</td><td>Видео 1080p без ватермарка</td></tr>
   <tr><td>ElevenLabs Starter</td><td>~$6</td><td>Озвучка epic narrator</td></tr>
   <tr><td>CapCut</td><td>$0–8</td><td>Монтаж, авто-субтитры</td></tr></tbody></table></div></div>
 <div class="card pb-sec" style="margin-bottom:16px"><div class="card-head"><h3>🎬 Процесс (12 шагов)</h3></div>
  <ol style="color:var(--dim);font-size:14px;line-height:1.9">
   <li>Сценарий EN: хук 0–2 сек → развитие → финал-вопрос</li><li>Референс героя во Flow</li><li>Промты по сценам (3–5 × 8 сек)</li><li>Генерация Veo 3.1, 9:16</li><li>Озвучка ElevenLabs v3</li><li>Музыка + SFX</li><li>Обложка (YouTube)</li><li>Монтаж + авто-субтитры</li><li>Экспорт 1080×1920</li><li>Описания + теги</li><li>Публикация по расписанию</li><li>Кросс-пост в Telegram</li></ol></div>
 <div class="card pb-sec" data-plat="youtube" style="margin-bottom:16px"><div class="card-head"><h3>▶ Время — YouTube</h3></div><p class="dim" style="font-size:14px">Пт 16:00/18:00/19:00 EDT (твоё Сб 01:00/03:00/04:00). Простой график: Пт 18:00 + Вт 16:00 EDT. Ставь через планировщик, учти индексацию 30–90 мин.</p></div>
 <div class="card pb-sec" data-plat="tiktok" style="margin-bottom:16px"><div class="card-head"><h3>♪ Время — TikTok</h3></div><p class="dim" style="font-size:14px">14:00–18:00 и 19:00–21:00 EDT (твоё 23:00–03:00 и 04:00–06:00). Дни Вт·Ср·Чт. Простой: Вт/Чт 15:00 + Ср 21:00 EDT.</p></div>
 <div class="card pb-sec" style="margin-bottom:16px"><div class="card-head"><h3>#️⃣ Хэштеги</h3></div><p class="dim" style="font-size:14px">3–5 целевых: 1 нишевый (#skeleton), 1 форматный (#whatif), 1 трендовый (#fyp). НЕ делай стаффинг 20–30 тегов — спам-флаг.</p></div>
 <div class="step pb-sec open" style="margin-bottom:16px"><button class="step-top"><div class="step-n">🔥</div><div class="step-t"><b>Ядро (уровень 5) — без этого не сработает</b></div><svg class="step-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#i-chev"/></svg></button><div class="step-body"><ul style="color:var(--dim);font-size:14px"><li>Хук в первые 1–3 сек</li><li>Досмотр 70%+ и петля (loop)</li><li>Стабильность 5–7 роликов/неделю</li><li>Узкая ниша, без размытия</li><li>Финал под репост/сохранение</li><li>Серийность (What If #1, #2…)</li></ul></div></div>
 <div class="step pb-sec" style="margin-bottom:16px"><button class="step-top"><div class="step-n">🔴</div><div class="step-t"><b>Не делай никогда (уровень 1)</b></div><svg class="step-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><use href="#i-chev"/></svg></button><div class="step-body"><ul style="color:var(--dim);font-size:14px"><li>Покупка подписчиков/лайков (охват −31%)</li><li>Боты, SMM-панели, накрутки</li><li>Follow/unfollow, sub4sub</li><li>Хэштег-стаффинг, забаненные теги</li><li>Кликбейт без оплаты обещания</li><li>Удалить-перезалить «для сброса»</li></ul></div></div>
 <div class="card pb-sec"><div class="card-head"><h3>💰 Монетизация</h3></div><div class="tw"><table><tbody>
   <tr><td>▶ YouTube</td><td>1000 подп. + 10 млн просмотров Shorts/90 дней</td></tr>
   <tr><td>♪ TikTok</td><td>~10 000 подп. + 100 000 просмотров/30 дней</td></tr>
   <tr><td>✈ Telegram</td><td>Реклама / донаты без порогов</td></tr></tbody></table></div></div>`; }

/* ---------- ОТЧЁТЫ ---------- */
function renderReports(){
  view().appendChild(h(`<div class="page-head"><p>Бот-аналитик смотрит на все твои данные и делает вывод. Выбери период и сформируй отчёт — он сохранится в историю.</p></div>
   <div class="card" style="margin-bottom:16px"><div class="seg" id="repSeg" style="margin-bottom:14px">${[['day','c.day'],['week','c.week'],['month','c.month'],['year','c.year']].map(([p,k],i)=>`<button data-p="${p}" class="${i===1?'on':''}">${t(k)}</button>`).join('')}</div>
     <button class="btn btn-pri" id="repGen">${ic('i-report',2)} ${t('r.gen')}</button></div>
   <div class="card"><div class="card-head"><h3>${t('r.history')}</h3></div><div id="repList"></div></div>`));
  let per='week'; $('#repSeg').addEventListener('click',e=>{ const b=e.target.closest('[data-p]'); if(!b)return; per=b.dataset.p; $$('#repSeg button').forEach(x=>x.classList.toggle('on',x===b)); });
  $('#repGen').addEventListener('click',()=>{ const txt=buildReport(per); DB.reports[per].unshift({ts:Date.now(),date:today(),text:txt}); DB.reports[per]=DB.reports[per].slice(0,20); save(); drawRep(); toast('Отчёт готов'); });
  const drawRep=()=>{ const all=[]; ['day','week','month','year'].forEach(p=>DB.reports[p].forEach(r=>all.push({p,...r}))); all.sort((a,b)=>b.ts-a.ts);
    $('#repList').innerHTML=all.length?all.map(r=>`<div class="card" style="background:var(--glass);box-shadow:none;margin-bottom:12px"><div class="card-head"><span class="tag">${t('c.'+r.p)}</span><span class="faint" style="margin-left:auto;font-size:12px">${r.date}</span></div><div style="white-space:pre-wrap;font-size:14px;line-height:1.65">${esc(r.text)}</div></div>`).join(''):`<div class="empty">${t('r.empty')}</div>`; };
  drawRep();
}
function periodFrom(per){ const d=new Date(); if(per==='day')return today(); if(per==='week')return weekFrom(); if(per==='month')return monthFrom(); const y=new Date(); y.setMonth(0,1); return iso(y); }
function buildReport(per){
  const from=periodFrom(per), pl=t('c.'+per).toLowerCase();
  const income=sumType('in',per==='day'?null:from), expense=sumType('out',per==='day'?null:from);
  const txP=DB.fin.tx.filter(x=>per==='day'?x.date===today():x.date>=from);
  const outByCat={}; txP.filter(x=>x.type==='out').forEach(x=>outByCat[x.cat]=(outByCat[x.cat]||0)+x.amt);
  const topCat=Object.entries(outByCat).sort((a,b)=>b[1]-a[1])[0];
  const dow=new Date().getDay(), slots=daySlots(dow), doneToday=slots.filter(s=>isChecked('d:slot-'+s.k)).length, pctDay=Math.round(doneToday/slots.length*100);
  const trStreak=streak('slot-'+trainSlotKey(dow)), gtStreak=streak('slot-'+guitarSlotKey(dow));
  const lastPu=[...DB.pushups].sort((a,b)=>a.date.localeCompare(b.date)).pop();
  const lim=per==='day'?DB.fin.limits.day:per==='week'?DB.fin.limits.week:per==='month'?DB.fin.limits.month:DB.fin.limits.month*12;
  let L=[]; const D=new Date();
  L.push(`📅 ${t('r.for')} — ${pl} (${D.getDate()} ${MON[lang()][D.getMonth()]})`);
  L.push('');
  L.push(`💰 ФИНАНСЫ`);
  L.push(`Доход: ${money(income)} · Расход: ${money(expense)} · Итог: ${money(income-expense)}`);
  L.push(`Счёт сейчас: ${money(realBalance())}. Сэкономлено по лимиту: ${money(savedByLimit())}.`);
  if(topCat) L.push(`Больше всего ушло на «${nm(fcat('expense',topCat[0]).name)}»: ${money(topCat[1])}.`);
  if(expense>lim) L.push(`⚠️ Расход превысил лимит ${money(lim)} — стоит притормозить.`);
  else L.push(`✅ Уложился в лимит ${money(lim)}.`);
  L.push('');
  L.push(`🎯 РЕЖИМ И ПРИВЫЧКИ`);
  L.push(`Сегодняшний день выполнен на ${pctDay}%.`);
  L.push(`Стрик тренировок: ${trStreak} ${t('t.days')}, гитары: ${gtStreak} ${t('t.days')}.`);
  L.push('');
  L.push(`🎬 КОНТЕНТ`);
  L.push(`В запасе готовых шортсов: ${stockCount()}, выложено всего: ${pubCount()}.`);
  if(lastPu) L.push(`Отжимания — последний замер: ${lastPu.reps} (рост от старта ${lastPu.reps-15>=0?'+':''}${lastPu.reps-15}).`);
  L.push('');
  // вывод
  const advice=[];
  if(stockCount()<2) advice.push('Запас шортсов тает — сними пачку в ближайший съёмочный день.');
  if(pctDay<50) advice.push('День проседает: закрой хотя бы тренировку и один контент-блок.');
  if(expense>lim) advice.push('Финансы выходят за рамки — на пару дней режим строгой экономии.');
  if(trStreak===0) advice.push('Тренировочный стрик сброшен — верни его сегодня, это база.');
  if(!advice.length) advice.push('Система в балансе. Держи темп — постоянство важнее рывков.');
  L.push(`🧠 ВЫВОД`); L.push(advice.map(a=>'• '+a).join('\n'));
  return L.join('\n');
}

/* ---------- НАСТРОЙКИ ---------- */
function renderSettings(){
  view().appendChild(h(`
   <div class="card" style="margin-bottom:16px"><div class="card-head"><h3>${t('s.appearance')}</h3></div>
     <div class="field"><label class="fl">${t('s.theme')}</label><div class="seg" id="setTheme"><button data-th="dark" class="${DB.theme==='dark'?'on':''}">${t('s.dark')}</button><button data-th="light" class="${DB.theme==='light'?'on':''}">${t('s.light')}</button></div></div>
     <div class="field"><label class="fl">${t('s.lang')}</label><div class="seg" id="setLang">${[['ru','Русский'],['en','English'],['tj','Тоҷикӣ']].map(([c,n])=>`<button data-lg="${c}" class="${lang()===c?'on':''}">${n}</button>`).join('')}</div></div></div>

   <div class="card" style="margin-bottom:16px"><div class="card-head"><h3>${t('s.currency')} · ${t('s.limits')}</h3></div>
     <div class="field"><label class="fl">${t('s.currency')}</label><div class="seg" id="setCur">${['TJS','RUB','USD'].map(c=>`<button data-cur="${c}" class="${DB.fin.currency===c?'on':''}">${SYM[c]} ${c}</button>`).join('')}</div></div>
     <div class="inline-form" style="margin-bottom:14px"><div class="field"><label class="fl">${t('f.limitDay')}</label><input type="number" id="limDay" value="${DB.fin.limits.day}"></div><div class="field"><label class="fl">${t('f.limitWeek')}</label><input type="number" id="limWeek" value="${DB.fin.limits.week}"></div><div class="field"><label class="fl">${t('f.limitMonth')}</label><input type="number" id="limMonth" value="${DB.fin.limits.month}"></div></div>
     <label class="fl">${t('s.rates')}</label><p class="faint" style="font-size:12px;margin-top:0">${t('s.ratesHint')}${DB.fin.ratesDate?' · '+DB.fin.ratesDate:''}</p>
     <div class="inline-form"><div class="field"><label class="fl">1 USD = TJS</label><input type="number" id="rUSD" step="0.01" value="${DB.fin.rates.USD}"></div><div class="field"><label class="fl">1 RUB = TJS</label><input type="number" id="rRUB" step="0.001" value="${DB.fin.rates.RUB}"></div><button class="btn" id="ratesUpd">${ic('i-globe',1.8)} ${t('s.updRates')}</button></div></div>

   <div class="card" style="margin-bottom:16px"><div class="card-head"><h3>${t('s.modes')}</h3></div>
     <div class="seg" id="setMode" style="flex-wrap:wrap">${modeList().map(id=>`<button data-mode="${id}" class="${DB.modeId===id?'on':''}">${modeEmoji(id)} ${esc(modeName(id))}</button>`).join('')}</div>
     <p class="faint" style="font-size:12px">${t('s.modeActive')}: ${modeEmoji(DB.modeId)} ${esc(modeName(DB.modeId))}. Расписание каждого режима можно править ниже.</p>
     <div id="modeEditor"></div></div>

   <div class="card" style="margin-bottom:16px"><div class="card-head"><h3>${t('s.weather')}</h3></div>
     <div class="inline-form"><div class="field"><label class="fl">${t('s.city')}</label><input type="text" id="cityName" placeholder="Душанбе" value="${DB.city?esc(DB.city.name):''}"></div><button class="btn" id="cityGeo">📍 GPS</button></div>
     <p class="faint" style="font-size:12px">Погода тянется из open-meteo при интернете. Офлайн — прячется.</p></div>

   <div class="card"><div class="card-head"><h3>${t('s.data')}</h3></div><p class="faint" style="font-size:13px">${t('s.dataNote')}</p>
     <div class="btn-row"><button class="btn" id="exp">${ic('i-down',1.8)} ${t('s.export')}</button><button class="btn" id="imp">${ic('i-up',1.8)} ${t('s.import')}</button><input type="file" id="impFile" accept="application/json" hidden></div></div>`));
  $('#setTheme').addEventListener('click',e=>{ const b=e.target.closest('[data-th]'); if(b){ setTheme(b.dataset.th); $$('#setTheme button').forEach(x=>x.classList.toggle('on',x===b)); } });
  $('#setLang').addEventListener('click',e=>{ const b=e.target.closest('[data-lg]'); if(b){ DB.lang=b.dataset.lg; save(); applyStatic(); route(); } });
  $('#setCur').addEventListener('click',e=>{ const b=e.target.closest('[data-cur]'); if(b){ DB.fin.currency=b.dataset.cur; save(); $$('#setCur button').forEach(x=>x.classList.toggle('on',x===b)); refreshTop(); } });
  ['limDay:day','limWeek:week','limMonth:month'].forEach(p=>{ const [id,k]=p.split(':'); $('#'+id).addEventListener('change',e=>{ DB.fin.limits[k]=parseFloat(e.target.value)||0; save(); refreshTop(); }); });
  $('#rUSD').addEventListener('change',e=>{ DB.fin.rates.USD=parseFloat(e.target.value)||1; save(); refreshTop(); });
  $('#rRUB').addEventListener('change',e=>{ DB.fin.rates.RUB=parseFloat(e.target.value)||1; save(); refreshTop(); });
  $('#ratesUpd').addEventListener('click',()=>fetchRates(true));
  $('#setMode').addEventListener('click',e=>{ const b=e.target.closest('[data-mode]'); if(b){ DB.modeId=b.dataset.mode; save(); $$('#setMode button').forEach(x=>x.classList.toggle('on',x===b)); drawModeEditor(); refreshTop(); } });
  $('#cityName').addEventListener('change',e=>{ const v=e.target.value.trim(); if(v){ geocode(v); } });
  $('#cityGeo').addEventListener('click',()=>askGeo());
  $('#exp').addEventListener('click',exportData);
  $('#imp').addEventListener('click',()=>$('#impFile').click());
  $('#impFile').addEventListener('change',importData);
  drawModeEditor();
}
function drawModeEditor(){ const box=$('#modeEditor'); if(!box)return; const id=DB.modeId; const slots=daySlots(new Date().getDay(),id);
  box.innerHTML=`<div style="margin-top:12px">${slots.map((s,i)=>`<div class="inline-form" style="margin-bottom:8px" data-row="${i}"><div class="field" style="flex:0 0 84px"><input type="time" value="${hhmm(s.m)}" data-f="time"></div><div class="field"><input type="text" value="${esc(s.t)}" data-f="title"></div><button class="li-x" data-rm="${i}">${ic('i-x')}</button></div>`).join('')}</div>
    <button class="btn btn-sm" id="addSlot" style="margin-top:6px">${t('s.addSlot')}</button>`;
  const commit=()=>{ const rows=$$('#modeEditor [data-row]'); const arr=rows.map(r=>{ const tm=r.querySelector('[data-f=time]').value||'0:0'; const [hh,mm]=tm.split(':').map(Number); const old=slots[+r.dataset.row]||{}; return {m:hh*60+mm,dur:old.dur||30,cat:old.cat||'rest',t:r.querySelector('[data-f=title]').value,n:old.n||'',go:old.go||''}; }).sort((a,b)=>a.m-b.m); DB.modes[id]=arr; save(); };
  box.querySelectorAll('input').forEach(inp=>inp.addEventListener('change',()=>{ commit(); refreshTop(); }));
  box.querySelectorAll('[data-rm]').forEach(b=>b.addEventListener('click',()=>{ commit(); DB.modes[id].splice(+b.dataset.rm,1); save(); drawModeEditor(); }));
  $('#addSlot').addEventListener('click',()=>{ commit(); (DB.modes[id]=DB.modes[id]||[]).push({m:720,dur:30,cat:'rest',t:'Новый блок',n:'',go:''}); save(); drawModeEditor(); });
}
function exportData(){ const blob=new Blob([JSON.stringify(DB,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='lifeos-'+today()+'.json'; a.click(); }
function importData(e){ const f=e.target.files[0]; if(!f)return; const r=new FileReader(); r.onload=()=>{ try{ DB=deepMerge(structuredClone(BLANK),JSON.parse(r.result)); save(); applyStatic(); setTheme(DB.theme); route(); toast('Загружено'); }catch(err){ toast('Ошибка файла'); } }; r.readAsText(f); }

/* ============================================================
   МАРШРУТИЗАЦИЯ / ОБОЛОЧКА
   ============================================================ */
const ROUTES=[
 {id:'today',ic:'i-today'},{id:'week',ic:'i-week'},
 {grp:'grp.money'},{id:'finance',ic:'i-money'},{id:'reports',ic:'i-report'},
 {grp:'grp.body'},{id:'training',ic:'i-train'},
 {grp:'grp.skills'},{id:'guitar',ic:'i-guitar'},{id:'books',ic:'i-book'},
 {grp:'grp.content'},{id:'content',ic:'i-video'},{id:'playbook',ic:'i-book2'},
 {grp:'grp.sys'},{id:'settings',ic:'i-set'}
];
const VIEWS={today:renderToday,week:renderWeek,finance:renderFinance,reports:renderReports,training:renderTraining,guitar:renderGuitar,books:renderBooks,content:renderContent,playbook:renderPlaybook,settings:renderSettings};
const MOBNAV=['today','finance','training','content','reports'];
function buildNav(){
  $('#navlinks').innerHTML=ROUTES.map(r=> r.grp?`<div class="nav-group">${t(r.grp)}</div>`
    :`<a class="nav-item" href="#/${r.id}" data-id="${r.id}">${ic(r.ic)}<span>${t('nav.'+r.id)}</span>${r.id==='content'?`<span class="nav-badge" data-badge="stock"></span>`:''}</a>`).join('');
  $('#mobnav').innerHTML=MOBNAV.map(id=>`<a href="#/${id}" data-id="${id}">${ic(ROUTES.find(r=>r.id===id).ic)}<span>${t('nav.'+id)}</span></a>`).join('');
}
function route(){
  const id=(location.hash.slice(2)||'today'); const r=ROUTES.find(x=>x.id===id)?id:'today';
  view().innerHTML=''; $('#pageTitle').textContent=t('nav.'+r);
  $$('#navlinks .nav-item').forEach(a=>a.classList.toggle('on',a.dataset.id===r));
  $$('#mobnav a').forEach(a=>a.classList.toggle('on',a.dataset.id===r));
  (VIEWS[r]||renderToday)();
  $('#rail').classList.remove('open'); $('#scrim').classList.remove('on');
  window.scrollTo(0,0);
  refreshTop();
  revealInit();
}
function wireTabs(sel){ const root=$(sel).parentElement; $$(sel+' .tab').forEach(tab=>tab.addEventListener('click',()=>{ $$(sel+' .tab').forEach(x=>x.classList.remove('on')); tab.classList.add('on'); const p=tab.dataset.pane; $$('[data-pane]',root).forEach(pane=>{ if(pane.classList.contains('tab'))return; pane.hidden=pane.dataset.pane!==p; }); })); }

/* ---------- верхняя панель ---------- */
function refreshTop(){
  $('#balanceTxt').textContent=money(realBalance());
  const b=$('[data-badge="stock"]'); if(b)b.textContent=stockCount()||'';
}
let clockT;
function tickClock(){ const d=new Date(); $('#clockChip').textContent=hhmm(d.getHours()*60+d.getMinutes()); }

/* ---------- тема / язык ---------- */
function setTheme(th){ DB.theme=th; document.documentElement.setAttribute('data-theme',th); $('#themeBtn').innerHTML=ic(th==='dark'?'i-moon':'i-sun',1.9); document.querySelector('meta[name=theme-color]').setAttribute('content',th==='dark'?'#08090D':'#F4F6FB'); save(); }
$('#themeBtn').addEventListener('click',()=>setTheme(DB.theme==='dark'?'light':'dark'));
$('#langBtn').addEventListener('click',()=>{ const o=['ru','en','tj']; DB.lang=o[(o.indexOf(lang())+1)%3]; save(); applyStatic(); route(); });
function applyStatic(){ document.documentElement.lang=lang(); buildNav(); $('#botInput').placeholder=t('bot.ph'); buildBotQuick(); }

/* ---------- меню (моб) ---------- */
$('#burger').addEventListener('click',()=>{ $('#rail').classList.add('open'); $('#scrim').classList.add('on'); });
$('#scrim').addEventListener('click',()=>{ $('#rail').classList.remove('open'); $('#scrim').classList.remove('on'); });
$('#navlinks').addEventListener('click',e=>{ if(e.target.closest('.nav-item')){ $('#rail').classList.remove('open'); $('#scrim').classList.remove('on'); } });
$('#fabAdd').addEventListener('click',()=>openTx('out'));
$('#searchBtn').addEventListener('click',()=>{ toggleBot(true); $('#botInput').focus(); });

/* ---------- reveal ---------- */
function revealInit(){ const els=$$('.card,.stat'); if(matchMedia('(prefers-reduced-motion:reduce)').matches){ els.forEach(e=>e.classList.add('in')); return; }
  els.forEach((e,i)=>{ e.classList.add('reveal'); e.style.transitionDelay=Math.min(i*40,240)+'ms'; });
  const io=new IntersectionObserver((ents,ob)=>ents.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); ob.unobserve(en.target); } }),{rootMargin:'0px 0px -6% 0px',threshold:.06});
  els.forEach(e=>io.observe(e)); setTimeout(()=>els.forEach(e=>e.classList.add('in')),1500); }

/* ---------- ripple на кнопках ---------- */
document.addEventListener('click',e=>{ const b=e.target.closest('.btn'); if(!b||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const r=document.createElement('span'); r.className='ripple'; const rc=b.getBoundingClientRect(); const d=Math.max(rc.width,rc.height);
  r.style.width=r.style.height=d+'px'; r.style.left=(e.clientX-rc.left-d/2)+'px'; r.style.top=(e.clientY-rc.top-d/2)+'px'; b.appendChild(r); setTimeout(()=>r.remove(),550); });

/* ---------- тост ---------- */
let toastT; function toast(msg){ let el=$('#toast'); if(!el){ el=document.createElement('div'); el.id='toast'; el.style.cssText='position:fixed;left:50%;bottom:calc(110px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:200;background:var(--bg2);border:1px solid var(--line2);color:var(--text);padding:11px 18px;border-radius:14px;font-weight:600;box-shadow:var(--shadow);opacity:0;transition:opacity .25s,transform .25s;pointer-events:none'; document.body.appendChild(el); }
  el.textContent=msg; el.style.opacity='1'; el.style.transform='translateX(-50%) translateY(-6px)'; clearTimeout(toastT); toastT=setTimeout(()=>{ el.style.opacity='0'; el.style.transform='translateX(-50%)'; },1600); }

/* ============================================================
   AI-ПОМОЩНИК (офлайн, «всезнающий»)
   ============================================================ */
const KB=[
 {k:['баланс','счёт','счет','сколько денег','balance','ҳисоб'],route:'finance',a:()=>`💰 Счёт: ${money(realBalance())}. Сэкономлено по лимиту: ${money(savedByLimit())}. Потрачено сегодня: ${money(spentOn(today()))} из ${money(DB.fin.limits.day)}.`},
 {k:['потратил','расход','сколько сегодня','spent','харҷ'],route:'finance',a:()=>{ const s=spentOn(today()),l=DB.fin.limits.day; return `Сегодня потрачено ${money(s)} из лимита ${money(l)}. ${s>l?'⚠️ Лимит превышен.':'Осталось '+money(l-s)+'.'}`; }},
 {k:['лимит','limit','сколько можно','лимити'],route:'finance',a:()=>`Лимиты: день ${money(DB.fin.limits.day)}, неделя ${money(DB.fin.limits.week)}, месяц ${money(DB.fin.limits.month)}. Что не потратил за день — идёт на счёт.`},
 {k:['доход','заработал','income','даромад'],route:'finance',a:()=>`Доход за месяц: ${money(sumType('in',monthFrom()))}. Расход: ${money(sumType('out',monthFrom()))}.`},
 {k:['валют','курс','currency','rate','асъор','қурб'],route:'settings',a:()=>`Валюта: ${DB.fin.currency}. Курсы (за 1 ед. в TJS): USD ${DB.fin.rates.USD}, RUB ${DB.fin.rates.RUB}. ${DB.fin.ratesDate?'Обновлён '+DB.fin.ratesDate+'.':'Подключи интернет для обновления.'}`},
 {k:['тренир','отжим','training','машқ','workout'],route:'training',a:()=>`Сегодня вечером: ${SPLIT[new Date().getDay()]}. Стрик тренировок ${streak('slot-'+trainSlotKey(new Date().getDay()))} дн. Утром — лёгкая зарядка и растяжка каждый день.`},
 {k:['гитар','аккорд','guitar','гитара'],route:'guitar',a:()=>`Гитара: час в день, ступенями. Прогресс ${GSTEPS.filter((_,i)=>isChecked('p:gt-'+i)).length}/${GSTEPS.length}. Не переходи дальше, пока не «сдал» ступень.`},
 {k:['книг','читаю','book','китоб'],route:'books',a:()=>{ const cur=DB.books.find(b=>b.status==='reading'); return `Книги: ${cur?'сейчас — «'+cur.name+'»':'ничего не читаешь, добавь книгу'}. Аудио — фоном на тренировке.`; }},
 {k:['шортс','видео','контент','ролик','content','video','канбан'],route:'content',a:()=>`Контент: готово к выкладке ${stockCount()}, выложено ${pubCount()}. Ритм — 1 ролик/день, батч раз в 2–3 дня.`},
 {k:['хэштег','хештег','hashtag','теги'],route:'playbook',a:()=>`#️⃣ 3–5 целевых: 1 нишевый (#skeleton), 1 форматный (#whatif), 1 трендовый (#fyp). Не делай стаффинг 20–30 тегов — спам-флаг.`},
 {k:['время','когда постить','тайминг','time','вақт'],route:'playbook',a:()=>`⏰ По времени США. TikTok: Вт/Чт 15:00 + Ср 21:00 EDT. YouTube: Пт 18:00 + Вт 16:00 EDT. Ставь через планировщик.`},
 {k:['озвучк','голос','voice','narrator','elevenlabs'],route:'playbook',a:()=>`🎙️ Озвучка — ElevenLabs v3, голос epic narrator. Запас бесплатно — Gemini TTS.`},
 {k:['монетиз','заработать на канале','money','деньги канал'],route:'playbook',a:()=>`💰 YouTube: 1000 подп. + 10 млн просмотров Shorts/90 дней. TikTok: ~10 000 подп. + 100 000/30 дней.`},
 {k:['ядро','что работает','рекомендац','виральн','алгоритм'],route:'playbook',a:()=>`🔥 Ядро: хук 1–3 сек, досмотр 70%+ и петля, 5–7 роликов/нед, узкая ниша, финал под репост, серийность.`},
 {k:['отчёт','отчет','report','ҳисобот','аналит'],route:'reports',a:()=>`📊 Отчёты во вкладке «Отчёты»: день/неделя/месяц/год. Я собираю финансы, режим, стрики и контент в один вывод.`},
 {k:['режим','расписан','каникул','школа','работа','mode','реҷа'],route:'today',a:()=>`Активный режим: ${modeEmoji(DB.modeId)} ${modeName(DB.modeId)}. Сменить и отредактировать расписание — в Настройках.`},
 {k:['тема','светл','тёмн','темн','theme','dark','light'],route:'settings',a:()=>`Тема сейчас ${DB.theme==='dark'?'тёмная':'светлая'}. Переключить — кнопка луны/солнца вверху или в Настройках.`},
 {k:['язык','language','забон','english','русск','тоҷик'],route:'settings',a:()=>`Языки: русский, English, тоҷикӣ. Кнопка глобуса вверху или в Настройках.`}
];
function botFind(text){ const q=text.toLowerCase().replace(/ё/g,'е'); let best=null,bs=0;
  KB.forEach(e=>{ let s=0; e.k.forEach(kw=>{ if(q.includes(kw.replace(/ё/g,'е'))) s+=kw.length; }); if(s>bs){ bs=s; best=e; } }); return bs>0?best:null; }
const botWin=$('#botwin'),botBody=$('#botBody'),botInput=$('#botInput'); let botOpened=false;
function botAdd(html,cls){ const el=document.createElement('div'); el.className='msg '+cls; el.innerHTML=html; botBody.appendChild(el); botBody.scrollTop=botBody.scrollHeight; return el; }
function botAsk(text){ text=text.trim(); if(!text)return; botAdd(esc(text),'user'); botInput.value='';
  const tp=document.createElement('div'); tp.className='typing'; tp.innerHTML='<i></i><i></i><i></i>'; botBody.appendChild(tp); botBody.scrollTop=botBody.scrollHeight;
  setTimeout(()=>{ tp.remove(); const e=botFind(text);
    if(!e){ botAdd(t('bot.nores'),'bot'); return; }
    let html=esc(typeof e.a==='function'?e.a():e.a).replace(/\n/g,'<br>');
    if(e.route) html+=`<br><button class="goto" data-go="${e.route}">${ic('i-arrow',2)} ${t('c.open')}</button>`;
    const el=botAdd(html,'bot'); el.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{ location.hash='#/'+b.dataset.go; toggleBot(false); }));
  },500+Math.random()*350); }
function buildBotQuick(){ const q=[['💰','баланс'],['🍔','сколько потратил'],['💪','тренировка'],['#️⃣','хэштеги'],['📊','отчёт']]; $('#botQuick').innerHTML=q.map(([e,v])=>`<button data-q="${v}">${e} ${v}</button>`).join('');
  $$('#botQuick button').forEach(b=>b.addEventListener('click',()=>botAsk(b.dataset.q))); }
function toggleBot(open){ botWin.classList.toggle('open',open); if(open&&!botOpened){ botOpened=true; setTimeout(()=>botAdd(t('bot.greet'),'bot'),250); } if(open)setTimeout(()=>botInput.focus(),300); }
$('#botfab').addEventListener('click',()=>toggleBot(!botWin.classList.contains('open')));
$('#botClose').addEventListener('click',()=>toggleBot(false));
$('#botSend').addEventListener('click',()=>botAsk(botInput.value));
botInput.addEventListener('keydown',e=>{ if(e.key==='Enter')botAsk(botInput.value); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape')toggleBot(false); });

/* ============================================================
   ПОГОДА / КУРСЫ (онлайн, с офлайн-запасом)
   ============================================================ */
const WCODE={0:'☀️',1:'🌤️',2:'⛅',3:'☁️',45:'🌫️',48:'🌫️',51:'🌦️',53:'🌦️',61:'🌧️',63:'🌧️',65:'🌧️',71:'🌨️',73:'🌨️',75:'❄️',80:'🌦️',81:'🌧️',95:'⛈️'};
function showWeather(){ if(!DB.city){ return; } const {lat,lon}=DB.city;
  fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`)
    .then(r=>r.json()).then(d=>{ const c=d.current; const em=WCODE[c.weather_code]||'🌡️'; $('#weatherChip').style.display=''; $('#weatherTxt').textContent=`${em} ${Math.round(c.temperature_2m)}°`;
      DB.city.temp=Math.round(c.temperature_2m); DB.city.em=em; save(); }).catch(()=>{ if(DB.city.temp!=null){ $('#weatherChip').style.display=''; $('#weatherTxt').textContent=`${DB.city.em||'🌡️'} ${DB.city.temp}°`; } }); }
function geocode(name){ fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1`)
    .then(r=>r.json()).then(d=>{ if(d.results&&d.results[0]){ const g=d.results[0]; DB.city={name:g.name,lat:g.latitude,lon:g.longitude}; save(); showWeather(); toast('Город: '+g.name); } else toast('Город не найден'); }).catch(()=>toast('Нет интернета')); }
function askGeo(){ if(!navigator.geolocation){ toast('GPS недоступен'); return; } navigator.geolocation.getCurrentPosition(p=>{ DB.city={name:'Моё место',lat:p.coords.latitude,lon:p.coords.longitude}; save(); showWeather(); toast('Местоположение получено'); },()=>toast('Доступ к GPS запрещён')); }
function fetchRates(force){ if(!navigator.onLine&&!force){ return; }
  fetch('https://open.er-api.com/v6/latest/USD').then(r=>r.json()).then(d=>{ if(d&&d.rates&&d.rates.TJS){ const tjsPerUsd=d.rates.TJS, tjsPerRub=d.rates.RUB?d.rates.TJS/d.rates.RUB:DB.fin.rates.RUB;
    DB.fin.rates.USD=+tjsPerUsd.toFixed(3); DB.fin.rates.RUB=+tjsPerRub.toFixed(4); DB.fin.rates.TJS=1; DB.fin.ratesDate=today(); DB.fin.ratesTs=Date.now(); save(); refreshTop();
    if(force){ toast('Курсы обновлены'); if((location.hash.slice(2))==='settings'||location.hash.slice(2)==='finance')route(); } } }).catch(()=>{ if(force)toast('Нет интернета — курс от '+(DB.fin.ratesDate||'—')); }); }

/* ============================================================
   СТАРТ
   ============================================================ */
function boot(){
  document.documentElement.setAttribute('data-theme',DB.theme);
  $('#themeBtn').innerHTML=ic(DB.theme==='dark'?'i-moon':'i-sun',1.9);
  applyStatic();
  window.addEventListener('hashchange',route);
  route();
  tickClock(); clockT=setInterval(tickClock,15000);
  if(!DB.city) DB.city={name:'Душанбе',lat:38.5598,lon:68.787};
  showWeather();
  fetchRates(false);
  window.addEventListener('online',()=>{ fetchRates(false); showWeather(); });
  if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
boot();
