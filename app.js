'use strict';const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)],e=O.esc,m=O.money;let db=O.load(),lang=document.documentElement.lang,theme=document.documentElement.dataset.theme,cat=O.categories[0][0],basket=[],step=0,booking={service:'',doctor:'',date:O.dateStr(),time:'',name:''},caseIndex=0;const tr=(a,b)=>lang==='ru'?a:b, t=k=>O.pairs[k]?.[lang==='ru'?0:1]||k, name=x=>x?.[lang]||'', spec=x=>x?.spec?.[lang==='ru'?0:1]||'';function setThemeIcon(){let b=$('#theme');b.innerHTML=theme==='dark'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/></svg>';b.setAttribute('aria-label',tr('Переключить тему','Түс режимін ауыстыру'));b.setAttribute('aria-pressed',String(theme==='dark'))}function toast(s){$('#toast').textContent=s;$('#toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('show'),2500)}function apply(){document.documentElement.lang=lang;document.documentElement.dataset.theme=theme;setThemeIcon();$('#lang').textContent=lang==='ru'?'ҚАЗ':'РУС';$$('[data-t]').forEach(el=>el.innerHTML=t(el.dataset.t));localizeLabels();$('#aboutText').textContent=db.content[lang==='ru'?'aboutRu':'aboutKk'];$('#address').textContent=db.content[lang==='ru'?'addressRu':'addressKk'];$('#hours').textContent=db.content[lang==='ru'?'hoursRu':'hoursKk'];renderServices();renderCalc();renderTeam();renderCase();renderVisit();renderReviews();renderFaq();renderBooking();if(!$("#bookingSuccess").hidden)renderSuccess(lastSave)}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const running = new Set();
function play(el, frames, duration = 320, delay = 0) {
  if (!el?.animate || reducedMotion.matches) return;
  const effect = el.animate(frames, {
    duration, delay, easing: 'cubic-bezier(.2,.75,.22,1)', fill: 'backwards'
  });
  running.add(effect);
  effect.onfinish = effect.oncancel = () => running.delete(effect);
  return effect;
}

const revealTargets = [
  '.section-head', '.service-layout', '.calc-layout > *', '.about-art',
  '.about-copy', '.doctor', '.comparison', '.case-copy', '.visit-card',
  '.booking-intro', '.booking-form', '.review', '.faq > div', '.contacts > div'
].join(',');
const reveals = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
  let delay = 0;
  for (const {target, isIntersecting} of entries) {
    if (!isIntersecting) continue;
    reveals.unobserve(target);
    target.dataset.seen = "true";
    target.classList.remove('awaiting-view');
    const wait = target.matches('.doctor,.review,.visit-card') ? Math.min(delay++ * 55, 110) : 0;
    play(target, {opacity: [0, 1], translate: ['0 18px', '0 0']}, 450, wait);
    const photo = target.querySelector('.doctor-art img, .about-art img, .service-art img, .map-art img');
    play(photo, {clipPath: ['inset(35% 0 35% 0 round 12px)', 'inset(0 round 0px)'],
      transform: ['scale(1.07)', 'scale(1)']}, 590, wait);
  }
}, {rootMargin: '0px 0px 24px'});
function observeSections() {
  if (!reveals) return;
  reveals.disconnect();
  const targets = $$(revealTargets);
  const pending = new Set(targets.filter(el =>
    !reducedMotion.matches && !el.dataset.seen && el.getBoundingClientRect().top >= innerHeight));
  for (const el of targets) {
    const waiting = pending.has(el);
    el.classList.toggle('awaiting-view', waiting);
    if (waiting) reveals.observe(el);
    else el.dataset.seen = 'true';
  }
}
reducedMotion.addEventListener('change', () => {
  for (const effect of running) effect.cancel();
  observeSections();
});

function changePreference(button, update) {
  const commit = () => {
    update();
    if (button.id === 'theme') {
      play(button.querySelector('svg'), {transform: ['rotate(-75deg) scale(.6)', 'rotate(0) scale(1)']});
    } else {
      play(button, {transform: ['perspective(180px) rotateX(-60deg)', 'perspective(180px) rotateX(0)']});
    }
  };
  if (reducedMotion.matches) return commit();
  if (!document.startViewTransition) {
    commit();
    play($('main'), {opacity: [.68,1]}, 220);
    return;
  }
  const transition = document.startViewTransition(commit);
  transition.ready.catch(error => {
    if (error.name !== 'AbortError') console.warn(error);
  });
}
$('#lang').onclick = () => changePreference($('#lang'), () => {
  const anchor = $$('main section, footer').find(el => el.getBoundingClientRect().bottom > innerHeight * .35);
  const top = anchor?.getBoundingClientRect().top;
  const open = $$('#faqList details').map(el => el.open);
  const search = $('#bookingSearch')?.value;
  const offset = $('#bookingChoices')?.scrollTop;
  lang = lang === 'ru' ? 'kk' : 'ru';
  O.pref('lang', lang);
  apply();
  $$('#faqList details').forEach((el, i) => el.open = open[i]);
  if (search && $('#bookingSearch')) {
    $('#bookingSearch').value = search;
    $('#bookingSearch').dispatchEvent(new Event('input'));
  }
  if (offset && $('#bookingChoices')) $('#bookingChoices').scrollTop = offset;
  if (anchor && anchor.id !== 'hero') {
    window.scrollBy({top: anchor.getBoundingClientRect().top - top, behavior: 'instant'});
  }
  observeSections();
  scan();
});
$('#theme').onclick = () => changePreference($('#theme'), () => {
  theme = theme === 'dark' ? 'light' : 'dark';
  O.pref('theme', theme);
  document.documentElement.dataset.theme = theme;
  $('meta[name="theme-color"]').content = theme === 'dark' ? '#152b3d' : '#e0edf6';
  setThemeIcon();
});

function toggleMenu(open) {
  $('#nav').classList.toggle('open', open);
  $('#menu').setAttribute('aria-expanded', String(open));
  if (open) $$('#nav a').forEach((link, i) =>
    play(link, {opacity: [0,1], translate: ['10px 0','0 0']}, 240, 30 * i));
}
$('#menu').onclick = () => toggleMenu(!$('#nav').classList.contains('open'));
$$('#nav a').forEach(a => a.onclick = () => toggleMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#nav').classList.contains('open')) {
    toggleMenu(false);
    $('#menu').focus();
  }
});

const resizing = new WeakMap();
function resizePanel(panel, update) {
  if (reducedMotion.matches || !panel.animate) return update();
  const before = panel.getBoundingClientRect().height;
  resizing.get(panel)?.cancel();
  update();
  const after = panel.getBoundingClientRect().height;
  if (Math.abs(after - before) < 1) return;
  resizing.set(panel, play(panel, {
    height: [before + 'px', after + 'px'], overflow: ['clip', 'clip']
  }, 340));
}

function changeCategory(button) {
  if (cat === button.dataset.cat) return;
  cat = button.dataset.cat;
  resizePanel($('#serviceList'), () => renderServices(true));
  $$('.service-row').forEach((row, i) =>
    play(row, {opacity: [0,1], translate: ['12px 0','0 0']}, 320, Math.min(i,5)*35));
  play($('#categoryName'), {opacity: [0,1], translate: ['0 10px','0 0']});
}

async function showServicePhoto(category, title) {
  const current = $('.service-art img');
  const next = new Image();
  next.src = 'assets/' + category + '.webp';
  next.alt = title;
  try { await next.decode(); } catch { return; }
  if (cat !== category || !current.isConnected) return;
  $('.previous-photo')?.remove();
  current.replaceWith(next);
  if (reducedMotion.matches || !next.animate) return;
  current.alt = '';
  current.className = 'previous-photo';
  next.after(current);
  const wipe = play(current, {
    clipPath: ['inset(0 0 0 0)', 'inset(0 0 0 100%)']
  }, 440);
  wipe.finished.then(() => current.remove(), () => current.remove());
  play(next, {transform: ['scale(1.06)', 'scale(1)']}, 500);
}

function moveStep(direction) {
  const body = $('#bookingBody');
  step += direction;
  resizePanel(body, renderBooking);
  play($$('#steps i')[step], {scale: [.7,1]}, 260);
  $$('#bookingBody > *').forEach((el,i) =>
    play(el, {opacity: [0,1], translate: [direction*18+'px 0','0 0']}, 300, i*25));
  if (body.getBoundingClientRect().top < 86) {
    $('#steps').scrollIntoView({block:'start', behavior: reducedMotion.matches ? 'instant' : 'smooth'});
  }
}
let ticking=false;

function scan(){
  const track=$('#hero').getBoundingClientRect();
  const stickyDistance=track.height-$('.hero').getBoundingClientRect().height;
  const visual=$('.hero-visual');
  const stage=$('.hero-stage');
  const stickyTop=parseFloat(getComputedStyle(visual).top)||0;
  const mobileDistance=stage.getBoundingClientRect().bottom-track.top-visual.getBoundingClientRect().height-stickyTop;
  const distance=stickyDistance>1?stickyDistance:mobileDistance>1?mobileDistance:track.height*.55;
  const progress=Math.max(0,Math.min(1,-track.top/Math.max(1,distance)));
  visual.style.setProperty('--progress',progress);
  $('#scanPct').textContent=Math.round(progress*100)+'%';
  ticking=false;
}
function requestScan(){
  if(!ticking){ticking=true;requestAnimationFrame(scan)}
}
addEventListener('scroll',requestScan,{passive:true});
addEventListener('resize',requestScan);
addEventListener('pageshow',requestScan);
function renderServices(changed=false){let idx=O.categories.findIndex(x=>x[0]===cat);if(changed){
    $$('[data-cat]').forEach(button => {
      const active = button.dataset.cat === cat;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  } else $('#categories').innerHTML=O.categories.map(c=>`<button class="${c[0]===cat?'active':''}" data-cat="${c[0]}" aria-pressed="${c[0]===cat}">${e(c[lang==='ru'?1:2])}</button>`).join('');$('#categoryNumber').textContent=String(idx+1).padStart(2,'0');$('#categoryName').textContent=O.categories[idx][lang==='ru'?1:2];if(changed) showServicePhoto(cat, $('#categoryName').textContent);
  else $('.service-art img').src=`assets/${cat}.webp`;$('.service-art img').alt=O.categories[idx][lang==='ru'?1:2];let list=db.services.filter(s=>s.cat===cat);$('#serviceList').innerHTML=list.length?list.map(s=>`<div class="service-row"><div><b>${e(name(s))}</b><p>${tr('Ориентировочная цена','Болжамды баға')}</p></div><div class="price">${tr('от','бастап')} ${m(s.price)}<button aria-label="${e(tr('Добавить в расчёт','Есепке қосу')+': '+name(s))}" data-add="${e(s.id)}">+</button></div></div>`).join(''):`<p>${tr('Нет услуг','Қызмет жоқ')}</p>`;$$('[data-cat]').forEach(b=>b.onclick=()=>changeCategory(b));$$('[data-add]').forEach(b=>b.onclick=()=>{if(addItem(b.dataset.add,1,'base'))toast(tr('Добавлено в расчёт','Есепке қосылды'))})}
function materialLabel(value){
  return value==='plus'?tr('Альтернативный вариант (+35%)','Балама нұсқа (+35%)'):tr('Стандартный вариант','Стандартты нұсқа');
}
function materials(){
  const service=db.services.find(s=>s.id===$('#calcService').value);
  const select=$('#calcMaterial'), previous=select.value, available=Boolean(service?.variant);
  select.innerHTML=['base',...(available?['plus']:[])].map(value=>`<option value="${value}">${e(materialLabel(value))}</option>`).join('');
  select.value=available&&previous==='plus'?'plus':'base';
  select.disabled=!available;
  $('#calcMaterialField').inert=!available;
  $('#calcForm').classList.toggle('has-material',available);
  calcPicker(select,'calcMaterialPicker',false);
}
function unit(s,v){return Math.round(Number(s.price)*(v==='plus'&&s.variant?135:100)/100)}
function addItem(id,q,v){let s=db.services.find(s=>s.id===id);if(!s||!Number.isInteger(q)||q<1||q>10||!Number.isFinite(Number(s.price))){toast(tr('Проверьте услугу и количество','Қызметті және санын тексеріңіз'));return false}v=s.variant&&v==='plus'?'plus':'base';let x=basket.find(x=>x.id===id&&x.v===v);if(x){if(x.q+q>10){toast(tr('Не более 10 единиц одной позиции','Бір процедураны 10 ретке дейін қосуға болады'));return false}x.q+=q}else basket.push({id,q,v});renderCalc();return true}
function calcPicker(select=$('#calcService'),id='calcPicker',searchable=true){
  document.getElementById(id)?.remove();
  select.hidden=true;
  const picker=document.createElement('details');
  picker.id=id;
  picker.className='calc-picker';
  const label=select.selectedOptions[0]?.textContent||tr('Выберите процедуру','Процедураны таңдаңыз');
  picker.innerHTML=`<summary><span>${e(label)}</span></summary><div class="picker-menu">${searchable?`<input type="search" aria-label="${tr('Поиск процедуры','Процедураны іздеу')}" placeholder="${tr('Поиск процедуры…','Процедураны іздеу…')}">`:''}<div class="picker-options">${[...select.options].map(o=>`<button type="button" data-value="${e(o.value)}" aria-pressed="${o.selected}"><span>${e(o.textContent)}</span></button>`).join('')}</div>${searchable?`<p hidden>${tr('Ничего не найдено','Ештеңе табылмады')}</p>`:''}</div>`;
  select.after(picker);
  const search=picker.querySelector('input');
  const buttons=[...picker.querySelectorAll('button')];
  if(search)search.oninput=()=>{buttons.forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(search.value.trim().toLowerCase()));picker.querySelector('p').hidden=buttons.some(b=>!b.hidden)};
  picker.ontoggle=()=>{if(picker.open){$$('#calcForm .calc-picker[open]').forEach(other=>{if(other!==picker)other.open=false});search?.focus()}};
  picker.onkeydown=ev=>{if(ev.key==='Escape'){picker.open=false;picker.querySelector('summary').focus()}if(ev.key==='Enter'&&ev.target===search)ev.preventDefault()};
  buttons.forEach(b=>b.onclick=()=>{
    const changed=select.value!==b.dataset.value;
    select.value=b.dataset.value;
    if(changed&&searchable){$('#calcMaterial').value='base';materials()}
    picker.querySelector('summary span').textContent=b.textContent;
    buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    picker.open=false;
    picker.querySelector('summary').focus();
  });
}
document.addEventListener('click',event=>{
  $$('#calcForm .calc-picker[open]').forEach(picker=>{if(!picker.contains(event.target))picker.open=false});
});
function updateCalcQuantity(){
  const quantity=Number($('#calcQty').value);
  $('#calcMinus').disabled=quantity<=1;
  $('#calcPlus').disabled=quantity>=10;
  $('#calcMinus').setAttribute('aria-label',tr('Уменьшить количество','Санын азайту'));
  $('#calcPlus').setAttribute('aria-label',tr('Увеличить количество','Санын көбейту'));
}
$('#calcMinus').onclick=()=>{if(Number($('#calcQty').value)>1)$('#calcQty').stepDown();updateCalcQuantity()};
$('#calcPlus').onclick=()=>{if(Number($('#calcQty').value)<10)$('#calcQty').stepUp();updateCalcQuantity()};
function renderCalc(){let prev=$('#calcService').value;$('#calcService').innerHTML=O.categories.map(c=>`<optgroup label="${e(c[lang==='ru'?1:2])}">${db.services.filter(s=>s.cat===c[0]).map(s=>`<option value="${e(s.id)}">${e(name(s))} · ${m(Number(s.price))}</option>`).join('')}</optgroup>`).join('');if(db.services.some(s=>s.id===prev))$('#calcService').value=prev;materials();calcPicker();updateCalcQuantity();basket=basket.filter(x=>db.services.some(y=>y.id===x.id));let total=0;$('#calcItems').innerHTML=basket.map((x,i)=>{let s=db.services.find(y=>y.id===x.id);let price=unit(s,x.v)*x.q;total+=price;return `<div class="calc-item"><div><b>${e(name(s))}</b><p>${m(unit(s,x.v))} · ${materialLabel(x.v==='plus'&&s.variant?'plus':'base')}</p></div><div class="qty-control"><button type="button" data-delta="-1" data-index="${i}" aria-label="${tr('Уменьшить','Азайту')}" ${x.q===1?'disabled':''}>−</button><span>${x.q}</span><button type="button" data-delta="1" data-index="${i}" aria-label="${tr('Увеличить','Арттыру')}" ${x.q===10?'disabled':''}>+</button></div><b class="item-price">${m(price)}</b><button type="button" aria-label="${tr('Удалить','Жою')}" data-remove="${i}">×</button></div>`}).join('')||`<div class="calc-empty"><b>${tr('Пока ничего не добавлено','Әзірге ештеңе қосылмады')}</b><p>${tr('Выберите процедуру выше, чтобы увидеть расчёт.','Есепті көру үшін жоғарыдан процедураны таңдаңыз.')}</p></div>`;$('#total').textContent=m(total);$('#clearCalc').disabled=!basket.length;$$('[data-remove]').forEach(b=>b.onclick=()=>{basket.splice(+b.dataset.remove,1);renderCalc()});$$('[data-delta]').forEach(b=>b.onclick=()=>{let x=basket[+b.dataset.index];x.q=Math.max(1,Math.min(10,x.q+Number(b.dataset.delta)));renderCalc()})}$('#clearCalc').onclick=()=>{basket=[];renderCalc()};$('#calcService').onchange=()=>{$('#calcMaterial').value='base';materials()};$('#calcForm').onsubmit=ev=>{ev.preventDefault();addItem($('#calcService').value,Number($('#calcQty').value),$('#calcMaterial').value)};
function renderTeam(){$('#teamGrid').innerHTML=db.doctors.map(d=>`<article class="doctor"><div class="doctor-art"><img loading="lazy" src="assets/${['doctor-1.svg','doctor-2.svg','doctor-3.svg'].includes(d.art)?d.art.replace('.svg','.webp'):'doctor-1.webp'}" alt="${tr('Вымышленный портрет','Ойдан шығарылған портрет')}"></div><div class="doctor-copy"><span class="muted">${e(spec(d))}</span><h3>${e(name(d))}</h3><p>${tr('Стаж','Еңбек өтілі')}: ${e(d.exp)} ${tr('лет','жыл')}</p><div class="doctor-actions"><button class="btn secondary" data-profile="${e(d.id)}">${tr('Подробнее','Толығырақ')}</button><button class="btn" data-doctor="${e(d.id)}">${t('book')}</button></div></div></article>`).join('');$$('[data-profile]').forEach(b=>b.onclick=()=>{let d=db.doctors.find(d=>d.id===b.dataset.profile);$('#profileContent').innerHTML=`<img class="profile-photo" src="assets/${['doctor-1.svg','doctor-2.svg','doctor-3.svg'].includes(d.art)?d.art.replace('.svg','.webp'):'doctor-1.webp'}" alt=""><h3>${e(name(d))}</h3><p style="margin:12px 0">${e(spec(d))} · ${e(d.exp)} ${tr('лет','жыл')}</p><p>${tr('Сведения о специалисте вымышлены.','Маман туралы мәліметтер ойдан шығарылған.')}</p><button class="btn" style="margin-top:20px" id="profileBook">${t('book')}</button>`;$('#profile').showModal();$('#profileBook').onclick=()=>{$('#profile').close();chooseDoctor(d.id)}});$$('[data-doctor]').forEach(b=>b.onclick=()=>chooseDoctor(b.dataset.doctor))}$('.close').onclick=()=>$('#profile').close();function chooseDoctor(id){delete booking.estimate;let d=db.doctors.find(d=>d.id===id);booking.doctor=id;booking.service=db.services.find(s=>d.cats.includes(s.cat))?.id||'';booking.time='';step=0;$('#bookingSuccess').hidden=true;$('#bookingForm').hidden=false;renderBooking();location.hash='booking'}
$('#calculator .total-panel a').onclick=()=>{
  booking={service:basket[0]?.id||'',doctor:'',date:O.dateStr(),time:'',name:'',phone:'',contact:'call',estimate:basket.map(x=>({...x}))};
  step=0;calendarMonth=null;
  $('#bookingSuccess').hidden=true;$('#bookingForm').hidden=false;renderBooking();
};
function estimateSummary(){
  if(!booking.estimate?.length)return '';
  return `<div class="summary"><b>${tr('Процедуры из расчёта','Есептегі процедуралар')}</b><p>${booking.estimate.map(x=>{const s=db.services.find(y=>y.id===x.id);return s?e(name(s))+' × '+x.q+' · '+m(unit(s,x.v)*x.q):''}).join('<br>')}</p><small>${tr('Расчёт для обсуждения с врачом. Выберите одну услугу для записи.','Дәрігермен талқылауға арналған есеп. Жазылу үшін бір қызметті таңдаңыз.')}</small></div>`;
}
const cases=[{title:['Восстановление формы зубов','Тіс пішінін қалпына келтіру'],desc:['На учебной модели показано изменение контура двух передних зубов.','Оқу моделінде екі алдыңғы тістің пішінінің өзгеруі көрсетілген.']},{title:['Ортодонтия','Ортодонтия'],desc:['На модели показано изменение положения зубов.','Модельде тістердің орналасуындағы өзгеріс көрсетілген.']},{title:['Гигиена','Гигиена'],desc:['Сравнение оттенков зубов на учебной модели.','Оқу моделіндегі тіс реңктерін салыстыру.']},{title:['Восстановление зубного ряда','Тіс қатарын қалпына келтіру'],desc:['На модели показано восстановление отсутствующего зуба.','Модельде жоқ тістің орнын қалпына келтіру көрсетілген.']}];function renderCase(){$('#caseTabs').innerHTML=cases.map((c,i)=>`<button class="case-option ${i===caseIndex?'active':''}" data-case="${i}" aria-pressed="${i===caseIndex}"><img src="assets/case-${i+1}-after.svg" alt=""><span>${e(c.title[lang==='ru'?0:1])}</span></button>`).join('');let c=cases[caseIndex];$('#caseTitle').textContent=c.title[lang==='ru'?0:1];$('#caseText').textContent=c.desc[lang==='ru'?0:1];$('#caseBefore').src=`assets/case-${caseIndex+1}-before.svg`;$('#caseAfter').src=`assets/case-${caseIndex+1}-after.svg`;$$('[data-case]').forEach(b=>b.onclick=()=>{if(caseIndex===+b.dataset.case)return;
  caseIndex=+b.dataset.case;
  renderCase();
  play($('#comparison'), {clipPath:['inset(0 12% round 32px)','inset(0 round 0px)']},400);
  play($('#caseTitle'), {translate:['0 8px','0 0'],opacity:[0,1]})})}$('#compareRange').oninput=ev=>{let v=ev.target.value;$('#afterLayer').style.clipPath=`inset(0 0 0 ${v}%)`;$('#compareLine').style.left=v+'%'};
function renderVisit(){let data=[[['Знакомство','Танысу'],['Расскажите, чего ожидаете от визита.','Қабылдаудан не күтетіндігіңізді айтыңыз.']],[['Осмотр','Тексеру'],['Врач изучает состояние полости рта.','Дәрігер ауыз қуысының жағдайын тексереді.']],[['Обсуждение','Талқылау'],['Обсуждаем варианты лечения и отвечаем на вопросы.','Емдеу тәсілдерін талқылап, сұрақтарға жауап береміз.']],[['План','Жоспар'],['Согласуем следующие шаги и стоимость.','Келесі қадамдар мен бағаны келісеміз.']]];$('#visitGrid').innerHTML=data.map((x,i)=>`<article class="visit-card"><strong>0${i+1}</strong><h3>${e(x[0][lang==='ru'?0:1])}</h3><p>${e(x[1][lang==='ru'?0:1])}</p></article>`).join('')}
function renderReviews(){let data=[['Понятно объяснили, что будет происходить на первом приёме.','Алғашқы қабылдаудың қалай өтетінін анық түсіндірді.'],['Удобно посмотреть пример цен заранее и выбрать время.','Бағаларды алдын ала қарап, ыңғайлы уақытты таңдауға болады.'],['Спокойная атмосфера и возможность задать вопросы.','Жайлы орта және сұрақ қою мүмкіндігі.']];$('#reviewGrid').innerHTML=data.map((x,i)=>`<article class="review"><div class="quote">“</div><p>${e(x[lang==='ru'?0:1])}</p><span>${tr('Вымышленный отзыв','Ойдан шығарылған пікір')} 0${i+1}</span></article>`).join('')}
function renderFaq(){let data=[[['Как записаться?','Қалай жазылуға болады?'],['Выберите услугу, врача и свободное время в форме. Запись тестовая.','Формада қызметті, дәрігерді және бос уақытты таңдаңыз. Бұл сынақ жазбасы.']],[['Цены окончательные?','Бағалар түпкілікті ме?'],['Нет. На сайте представлены условные цены. Реальную стоимость определяют после консультации.','Жоқ. Сайттағы бағалар шартты. Нақты баға кеңестен кейін анықталады.']],[['Можно ли изменить запись?','Жазбаны өзгертуге бола ма?'],['В панели управления можно изменить статус тестовой записи или удалить её.','Басқару тақтасында сынақ жазбасының мәртебесін өзгертуге немесе оны жоюға болады.']],[['Куда отправляются данные?','Деректер қайда жіберіледі?'],['Данные сохраняются только в вашем браузере. Не вводите настоящие персональные данные.','Деректер тек браузеріңізде сақталады. Нақты жеке деректерді енгізбеңіз.']]];$('#faqList').innerHTML=data.map(x=>`<details><summary>${e(x[0][lang==='ru'?0:1])}</summary><p>${e(x[1][lang==='ru'?0:1])}</p></details>`).join('')}
let calendarMonth=null;const localDate=(v)=>new Date(v+'T12:00:00');const dateLabel=v=>localDate(v).toLocaleDateString(lang==='ru'?'ru-KZ':'kk-KZ',{day:'numeric',month:'long'});function bookingLimit(){let d=new Date();d.setDate(d.getDate()+60);return O.dateStr(d)}
function searchList(items,selected,kind){return `<label class="search-label"><span>${tr('Поиск','Іздеу')}</span><input type="search" id="bookingSearch" autocomplete="off" placeholder="${kind==='service'?tr('Название процедуры…','Процедура атауы…'):tr('Имя или специализация…','Аты немесе мамандығы…')}"></label><div id="bookingChoices" class="booking-choices" role="group">${items.map(x=>`<button type="button" class="choice ${x.id===selected?'active':''}" data-choice="${e(x.id)}" data-search="${e((name(x)+' '+(kind==='service'?O.categories.find(c=>c[0]===x.cat)?.[lang==='ru'?1:2]:spec(x))).toLocaleLowerCase())}" aria-pressed="${x.id===selected}">${kind==='doctor'?`<img src="assets/${['doctor-1.svg','doctor-2.svg','doctor-3.svg'].includes(x.art)?x.art.replace('.svg','.webp'):'doctor-1.webp'}" alt="">`:''}<span><b>${e(name(x))}</b><small>${e(kind==='service'?(O.categories.find(c=>c[0]===x.cat)?.[lang==='ru'?1:2]||''):spec(x))}</small></span>${kind==='service'?`<strong>${m(Number(x.price))}</strong>`:''}<i aria-hidden="true">${x.id===selected?'✓':''}</i></button>`).join('')}<p id="noChoices" hidden>${tr('Ничего не найдено','Ештеңе табылмады')}</p></div>`}
function bindSearch(kind){$('#bookingSearch').oninput=ev=>{let q=ev.target.value.trim().toLocaleLowerCase(),n=0;$$('[data-choice]').forEach(b=>{b.hidden=!b.dataset.search.includes(q);if(!b.hidden)n++});$('#noChoices').hidden=n>0};$$('[data-choice]').forEach(b=>b.onclick=()=>{let id=b.dataset.choice;if(kind==='service'){if(booking.service!==id){booking.service=id;booking.doctor='';booking.time='';calendarMonth=null}}else if(booking.doctor!==id){booking.doctor=id;booking.time='';calendarMonth=null}$$('[data-choice]').forEach(x=>{let on=x===b;x.classList.toggle('active',on);x.setAttribute('aria-pressed',String(on));x.querySelector('i').textContent=on?'✓':''})})}
function renderBooking(){let labels=[tr('Услуга','Қызмет'),tr('Врач','Дәрігер'),tr('Дата и время','Күн мен уақыт'),tr('Контакты','Байланыс')];$('#steps').innerHTML=labels.map((l,i)=>`<span class="${i<=step?'active':''}"><i>${i<step?'✓':i+1}</i>${l}</span>`).join('');$('#prevStep').disabled=step===0;$('#nextStep').textContent=step===3?tr('Создать тестовую запись','Сынақ жазбасын жасау'):t('next');let selected=db.services.find(s=>s.id===booking.service),doc=db.doctors.find(d=>d.id===booking.doctor);if(step===0){$('#bookingBody').innerHTML=`<h3>${tr('Выберите процедуру','Процедураны таңдаңыз')}</h3>${estimateSummary()}${searchList(db.services,booking.service,'service')}`;bindSearch('service');if(!db.services.length)$('#noChoices').hidden=false}else if(step===1){let docs=db.doctors.filter(d=>d.cats.includes(selected?.cat));$('#bookingBody').innerHTML=`<h3>${tr('Выберите специалиста','Маманды таңдаңыз')}</h3><p class="booking-selection">${e(name(selected))}</p>${searchList(docs,booking.doctor,'doctor')}`;bindSearch('doctor');if(!docs.length)$('#noChoices').hidden=false}else if(step===2){let min=O.dateStr(),max=bookingLimit();if(!booking.date||booking.date<min||booking.date>max){booking.date=min;booking.time=''}if(!calendarMonth)calendarMonth=new Date(localDate(booking.date).getFullYear(),localDate(booking.date).getMonth(),1);let y=calendarMonth.getFullYear(),mo=calendarMonth.getMonth(),first=(calendarMonth.getDay()+6)%7,n=new Date(y,mo+1,0).getDate(),cells=Array(first).fill('<span></span>');for(let day=1;day<=n;day++){let d=O.dateStr(new Date(y,mo,day)),available=d>=min&&d<=max&&O.slots(doc,d,db.appointments).length>0;cells.push(`<button type="button" data-day="${d}" class="${booking.date===d?'active':''} ${d===min?'today':''}" ${available?'':'disabled'} aria-label="${e(dateLabel(d))}" aria-pressed="${booking.date===d}">${day}</button>`)}let slots=O.slots(doc,booking.date,db.appointments);if(!slots.includes(booking.time))booking.time='';let week=lang==='ru'?['Пн','Вт','Ср','Чт','Пт','Сб','Вс']:['Дс','Сс','Ср','Бс','Жм','Сб','Жс'];$('#bookingBody').innerHTML=`<h3>${tr('Выберите день и время','Күн мен уақытты таңдаңыз')}</h3><div class="calendar"><div class="calendar-head"><button type="button" id="monthPrev" aria-label="${tr('Предыдущий месяц','Алдыңғы ай')}" ${O.dateStr(new Date(y,mo,0))<min?'disabled':''}>‹</button><b>${e(calendarMonth.toLocaleDateString(lang==='ru'?'ru-KZ':'kk-KZ',{month:'long'}))} <small>${y}</small></b><button type="button" id="monthNext" aria-label="${tr('Следующий месяц','Келесі ай')}" ${O.dateStr(new Date(y,mo+1,1))>max?'disabled':''}>›</button></div><div class="calendar-grid">${week.map(x=>`<span class="weekday">${x}</span>`).join('')}${cells.join('')}</div></div><div class="slot-head"><b>${e(dateLabel(booking.date))}</b><span>${tr('Свободное время','Бос уақыт')}</span></div><div class="slot-grid">${slots.map(x=>`<button type="button" class="${x===booking.time?'active':''}" data-slot="${x}" aria-pressed="${x===booking.time}">${x}</button>`).join('')||`<p class="no-slots">${tr('Нет свободного времени. Выберите другой день.','Бос уақыт жоқ. Басқа күнді таңдаңыз.')}</p>`}</div>`;$('#monthPrev').onclick=()=>{calendarMonth=new Date(y,mo-1,1);renderBooking()};$('#monthNext').onclick=()=>{calendarMonth=new Date(y,mo+1,1);renderBooking()};$$('[data-day]').forEach(b=>b.onclick=()=>{booking.date=b.dataset.day;booking.time='';renderBooking();play($('.slot-grid'),{translate:['0 6px','0 0'],opacity:[.3,1]},220)});$$('[data-slot]').forEach(b=>b.onclick=()=>{booking.time=b.dataset.slot;renderBooking();play($('.slot-grid .active'),{scale:[.9,1]},200)})}else{$('#bookingBody').innerHTML=`<h3>${tr('Подтвердите данные','Деректерді растаңыз')}</h3><div class="summary"><b>${e(name(selected))}</b><p>${e(name(doc))} · ${e(dateLabel(booking.date))} · ${e(booking.time)}</p></div>${estimateSummary()}<label>${tr('Тестовое имя','Сынақ аты-жөні')}<input id="bName" required maxlength="50" placeholder="${tr('Тестовый пациент','Сынақ пациенті')}" value="${e(booking.name)}" autocomplete="off"></label><label>${tr('Тестовый телефон','Сынақ телефон нөмірі')}<input id="bPhone" type="tel" required maxlength="22" placeholder="+7 000 000 00 00" value="${e(booking.phone||'')}" autocomplete="off"></label><label>${tr('Предпочтительный способ связи','Қалаған байланыс тәсілі')}<select id="bContact"><option value="call">${tr('Звонок','Қоңырау')}</option><option value="whatsapp">WhatsApp</option><option value="sms">SMS</option></select></label><p class="muted">${tr('Только вымышленные данные. Никаких звонков или сообщений не отправляется.','Тек ойдан шығарылған деректер. Қоңырау мен хабарламалар жіберілмейді.')}</p>`;$('#bContact').value=booking.contact||'call';$('#bName').oninput=ev=>booking.name=ev.target.value;$('#bPhone').oninput=ev=>booking.phone=ev.target.value;$('#bContact').onchange=ev=>booking.contact=ev.target.value}}
$('#prevStep').onclick=()=>{if(step){moveStep(-1)}};$('#bookingForm').onsubmit=async ev=>{ev.preventDefault();if(step===0&&!db.services.some(s=>s.id===booking.service)){toast(tr('Выберите процедуру','Процедураны таңдаңыз'));return}if(step===1&&!db.doctors.some(d=>d.id===booking.doctor&&d.cats.includes(db.services.find(s=>s.id===booking.service)?.cat))){toast(tr('Выберите врача','Дәрігерді таңдаңыз'));return}if(step===2&&!booking.time){toast(tr('Выберите время','Уақытты таңдаңыз'));return}if(step<3){moveStep(1);return}if(!O.validContact(booking.name,booking.phone)){toast(tr('Проверьте тестовые контакты','Сынақ үшін енгізілген аты-жөні мен телефон нөмірін тексеріңіз'));return}if($('#nextStep').disabled)return;$('#nextStep').disabled=true;try{await O.locked(()=>{db=O.load();let doc=db.doctors.find(d=>d.id===booking.doctor),service=db.services.find(s=>s.id===booking.service);if(!service||!doc?.cats.includes(service.cat)||!O.slots(doc,booking.date,db.appointments).includes(booking.time)||booking.date>bookingLimit()){step=0;renderBooking();toast(tr('Расписание изменилось. Выберите время заново.','Кесте өзгерді. Уақытты қайта таңдаңыз.'));return}db.appointments.push({...booking,name:booking.name.trim(),contact:booking.contact||'call',id:'a'+crypto.randomUUID(),status:'new',created:new Date().toISOString()});lastSave = O.save(db);if(!lastSave){db.appointments.pop();throw new Error('Storage unavailable')}
  resizePanel($('.booking-form'), () => {
    $('#bookingForm').hidden = true;
    $('#bookingSuccess').hidden = false;
    renderSuccess(lastSave);
  });
  if ($('#bookingSuccess').getBoundingClientRect().top < 86) {
    $('#bookingSuccess').scrollIntoView({block:'start'});
  }
  play($('#bookingSuccess'), {opacity:[0,1],translate:['0 14px','0 0']});
  });}catch{toast(tr('Не удалось сохранить запись. Попробуйте снова.','Жазылуды сақтау мүмкін болмады. Қайталап көріңіз.'))}finally{$('#nextStep').disabled=false}
};
let lastSave;
function renderSuccess(ok) {
  $('#bookingSuccess').innerHTML=`<h3>${tr('Тестовая запись создана','Сынақ жазбасы жасалды')}</h3><p style="margin:16px 0">${e(dateLabel(booking.date))} · ${e(booking.time)}. ${ok?tr('Запись доступна в админ-панели этого браузера.','Жазба осы браузердің басқару тақтасында қолжетімді.'):tr('Хранилище недоступно, запись только на текущей странице.','Жад қолжетімсіз, жазба тек осы бетте.')}</p><button id="again" class="btn">${tr('Новая запись','Жаңа жазба')}</button>`;$('#again').onclick=()=>{step=0;calendarMonth=null;booking={service:'',doctor:'',date:O.dateStr(),time:'',name:'',phone:'',contact:'call'};resizePanel($('.booking-form'), () => {
    $('#bookingForm').hidden = false;
    $('#bookingSuccess').hidden = true;
    renderBooking();
  })}};addEventListener('storage',ev=>{if(ev.key==='oravia-demo-v1'){db=O.load();apply();observeSections()}});async function initialize(){
  const root=document.documentElement;
  try{
    apply();
    // Resolve layout before waiting for the fonts used by the translated page.
    scan();
    await Promise.allSettled([document.fonts.ready,...$$('.hero-visual img').map(img=>img.decode())]);
    scan();
  }finally{
    root.classList.remove('initializing');
    observeSections();
  }
}
initialize();

function localizeLabels() {
  document.title = tr('ORAVIA — современная стоматология', 'ORAVIA — заманауи стоматология');
  const labels = [
    ['.skip', 'textContent', 'К содержимому', 'Мазмұнға өту'],
    ['.header .brand small', 'textContent', 'СТОМАТОЛОГИЯ', 'СТОМАТОЛОГИЯ'],
    ['.visual-index', 'textContent', '01 / ЦИФРОВАЯ МОДЕЛЬ', '01 / ЦИФРЛЫҚ МОДЕЛЬ'],
    ['.about-art span', 'textContent', 'ORAVIA / ИНТЕРЬЕР', 'ORAVIA / ІШКІ КӨРІНІС'],
    ['#lang', 'aria-label', 'Қазақ тілі', 'Русский язык'],
    ['#menu', 'aria-label', 'Меню', 'Мәзір'],
    ['#categories', 'aria-label', 'Направления лечения', 'Емдеу бағыттары'],
    ['#compareRange', 'aria-label', 'Сравнение до и после', 'Емге дейінгі және кейінгі көріністерді салыстыру'],
    ['#profile .close', 'aria-label', 'Закрыть', 'Жабу'],
    ['.tooth', 'alt', 'Объёмная модель зуба', 'Тістің үш өлшемді моделі'],
    ['.about-art img', 'alt', 'Иллюстрация интерьера клиники', 'Клиниканың ішкі көрінісі'],
    ['#caseBefore', 'alt', 'Учебная модель до лечения', 'Емге дейінгі оқу моделі'],
    ['#caseAfter', 'alt', 'Учебная модель после лечения', 'Емнен кейінгі оқу моделі'],
    ['.map-art img', 'alt', 'Схематическая карта Алматы', 'Алматының сызба картасы'],
    ['meta[name="description"]', 'content', 'ORAVIA — концепция стоматологической клиники в Алматы.', 'ORAVIA — Алматыдағы стоматологиялық клиника тұжырымдамасы.']
  ];
  for (const [selector, attribute, ru, kk] of labels) {
    const element = $(selector);
    if (attribute === 'textContent') element.textContent = tr(ru, kk);
    else element.setAttribute(attribute, tr(ru, kk));
  }
}
