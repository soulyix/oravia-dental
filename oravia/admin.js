'use strict';const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],e=O.esc,m=O.money;let db=O.load(),page='overview',month=new Date(),theme=O.pref('admin-theme')||'dark',filter='all',query='';month.setDate(1);const titles={overview:'Обзор',calendar:'Календарь',appointments:'Записи и заявки',doctors:'Специалисты',schedule:'Расписание врачей',services:'Услуги и цены',content:'Тексты сайта'},statuses={new:'Новая',confirmed:'Подтверждена',done:'Завершена',cancelled:'Отменена'},days=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'];function toast(s){if($('#editor').open)$('#editorMessage').textContent=s;$('#toast').textContent=s;$('#toast').classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('show'),2500)}let revision=JSON.stringify(db);
async function save(){const main=$('.admin-main'),sidebar=$('.sidebar');main.inert=true;sidebar.inert=true;const next=JSON.parse(JSON.stringify(db)),base=revision;try{await O.locked(()=>{const latest=O.load();if(JSON.stringify(latest)!==base){db=latest;toast('Данные изменились. Повторите действие.');return}if(!O.save(next))throw new Error('Storage unavailable');db=next;toast('Изменения сохранены')})}catch{db=O.load();toast('Не удалось сохранить изменения')}revision=JSON.stringify(db);main.inert=false;sidebar.inert=false;render()}function doctor(id){return db.doctors.find(d=>d.id===id)?.ru||'Удалённый врач'}function service(id){return db.services.find(s=>s.id===id)?.ru||'Удалённая услуга'}function status(s){return statuses[s]||s}function setTheme(){document.documentElement.dataset.theme=theme;$('#adminTheme').textContent=theme==='dark'?'☀':'☾';$('#adminTheme').setAttribute('aria-label',theme==='dark'?'Включить светлую тему':'Включить тёмную тему')}$('#adminTheme').onclick=()=>{theme=theme==='dark'?'light':'dark';O.pref('admin-theme',theme);setTheme()};setTheme();$('#today').textContent=new Intl.DateTimeFormat('ru-KZ',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date());function toggleMenu(open){$('.sidebar').classList.toggle('open',open);$('#sideBackdrop').hidden=!open;$('#sideToggle').setAttribute('aria-expanded',String(open))}
$('#sideToggle').onclick=()=>toggleMenu(!$('.sidebar').classList.contains('open'));
$('#sideBackdrop').onclick=()=>toggleMenu(false);
addEventListener('keydown',ev=>{if(ev.key==='Escape')toggleMenu(false)});
function navigate(next,statusFilter='all'){page=next;query='';filter=statusFilter;doctorFilter='all';dateFilter='';categoryFilter='all';toggleMenu(false);render()}
$$('[data-page]').forEach(b=>b.onclick=()=>navigate(b.dataset.page));$('#newAppt').onclick=()=>editAppt();$('#closeEditor').onclick=()=>$('#editor').close();$('#reset').onclick=()=>{if(confirm('Удалить локальные изменения и восстановить исходные демо-данные?')){db=JSON.parse(JSON.stringify(O.initial));save()}};
const descriptions = {
  overview:'Записи на приём и загрузка специалистов',
  calendar:'Планируйте приёмы и свободное время специалистов',
  appointments:'Обрабатывайте заявки с сайта и управляйте приёмами',
  doctors:'Профили специалистов и направления работы',
  schedule:'Рабочие часы и доступность для онлайн-записи',
  services:'Прайс-лист и каталог процедур на сайте',
  content:'Редактирование информации на русском и казахском языках'
};
const icons = {
  overview:'▦', calendar:'▤', appointments:'☷', schedule:'◷', doctors:'♙', services:'₸', content:'▧'
};
$$('[data-page]').forEach(b=>b.insertAdjacentHTML('afterbegin', '<span class="nav-icon" aria-hidden="true">'+icons[b.dataset.page]+'</span>'));
let doctorFilter='all', dateFilter='', selectedDate=O.dateStr(), categoryFilter='all';
const dateLabel = (date,options={day:'numeric',month:'short'})=>new Date(date+'T12:00:00').toLocaleDateString('ru-RU',options);
const ordered = rows=>[...rows].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
const active = a=>a.status!=='cancelled';
const category = id=>O.categories.find(c=>c[0]===id)?.[1]||'Без категории';
const portrait = d=>['doctor-1.svg','doctor-2.svg','doctor-3.svg'].includes(d.art)?d.art.replace('.svg','.webp'):'doctor-1.webp';
const empty = (title,desc)=>'<div class="empty-state"><span aria-hidden="true">○</span><b>'+e(title)+'</b><p>'+e(desc)+'</p></div>';
const table = (head,rows)=>rows.length?'<div class="admin-table-wrap"><table class="admin-table"><thead><tr>'+head.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>':empty('Ничего не найдено','Попробуйте изменить фильтры или добавьте данные.');
function doctorOptions(value){
  return '<option value="all">Все специалисты</option>'+db.doctors.map(d=>'<option value="'+e(d.id)+'" '+(value===d.id?'selected':'')+'>'+e(d.ru)+'</option>').join('');
}
function statusBadge(a){return '<span class="status '+e(a.status)+'">'+e(status(a.status))+'</span>'}
function apptTable(rows){
  return table(['Тестовый пациент','Услуга / врач','Дата и время','Статус','Действие'],rows.map(a=>`<tr><td><b>${e(a.name)}</b><small>${e(a.phone||'')} ${e(({call:'Звонок',whatsapp:'WhatsApp',sms:'SMS'})[a.contact]||'')}</small></td><td>${e(service(a.service))}<small>${e(doctor(a.doctor))}</small>${a.estimate?.length?'<small>Есть предварительный расчёт</small>':''}</td><td><b>${e(a.time)}</b><small>${e(dateLabel(a.date,{day:'numeric',month:'short',year:'numeric'}))}</small></td><td>${statusBadge(a)}</td><td><button data-appt="${e(a.id)}">Открыть</button> ${a.status==='new'?'<button class="confirm-btn" data-confirm="'+e(a.id)+'">Подтвердить</button>':''}</td></tr>`));
}
function bindAppts(){
  $$('[data-appt]').forEach(b=>b.onclick=()=>{const a=db.appointments.find(a=>a.id===b.dataset.appt);if(a)editAppt(a)});
  $$('[data-confirm]').forEach(b=>b.onclick=()=>{const a=db.appointments.find(a=>a.id===b.dataset.confirm);if(a?.status==='new'){a.status='confirmed';save()}});
}
function overview(){
  const a=db.appointments,today=O.dateStr(),todayRows=ordered(a.filter(x=>x.date===today&&active(x)));
  const dates=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return O.dateStr(d)});
  const counts=dates.map(d=>a.filter(x=>x.date===d&&active(x)).length),max=Math.max(...counts,1);
  const capacity=db.doctors.reduce((total,d)=>total+dates.reduce((n,date)=>n+(d.days.includes(new Date(date+'T12:00:00').getDay())?Math.max(0,Math.floor((O.minutes(d.end)-O.minutes(d.start))/30)):0),0),0);
  const booked=counts.reduce((n,v)=>n+v,0);
  const occupancy=capacity?Math.round(booked/capacity*100):0;
  const pending=a.filter(x=>x.status==='new').length, completed=a.filter(x=>x.status==='done').length;
  const free=db.doctors.reduce((n,d)=>n+O.slots(d,today,a).length,0);
  const cards=[['Приёмы сегодня',todayRows.length,'По расписанию','calendar'],['Новые заявки',pending,'Ожидают обработки','appointments'],['Свободные слоты',free,'До конца дня','schedule'],['Завершённые',completed,'За всё время','appointments']];
  $('#view').innerHTML=`<div class="stats">${cards.map(([label,n,hint,target],i)=>`<button class="stat" data-stat="${i}" data-target="${target}"><span>${label}</span><strong>${n}</strong><small>${hint}</small><span class="stat-arrow" aria-hidden="true">↗</span></button>`).join('')}</div>
    <div class="dashboard-grid"><section class="admin-panel"><div class="panel-heading"><div><h2>Ближайшие 7 дней</h2><p>${booked} из ${capacity} слотов · загрузка ${occupancy}%</p></div><button class="action-btn" id="openCalendar">Календарь</button></div><div class="chart">${counts.map((n,i)=>`<button class="bar-col" data-chart-date="${dates[i]}" aria-label="${e(dateLabel(dates[i]))}, записей: ${n}"><b>${n}</b><div class="bar-track"><div class="bar" style="height:${n/max*100}%"></div></div><span>${e(dateLabel(dates[i]))}</span></button>`).join('')}</div></section>
    <section class="admin-panel"><div class="panel-heading"><div><h2>Статусы записей</h2><p>Всего: ${a.length}</p></div></div><div class="status-breakdown">${Object.entries(statuses).map(([k,v])=>{const n=a.filter(x=>x.status===k).length;return `<button class="status-row" data-status="${k}"><span>${statusBadge({status:k})}</span><b>${n}</b><span class="progress"><i class="${k}" style="width:${a.length?n/a.length*100:0}%"></i></span></button>`}).join('')}</div></section></div>
    <section class="admin-panel"><div class="panel-heading"><div><h2>Приёмы сегодня</h2><p>${e(dateLabel(today,{weekday:'long',day:'numeric',month:'long'}))}</p></div><button class="action-btn" id="allToday">Все записи</button></div>${todayRows.length?apptTable(todayRows):empty('Сегодня пока нет приёмов','Создайте запись или откройте календарь, чтобы выбрать время.')}</section>
    <section class="admin-panel"><div class="panel-heading"><div><h2>Новые заявки</h2><p>Записи, ожидающие подтверждения</p></div><button class="action-btn" id="allPending">Все заявки</button></div>${pending?apptTable([...a].filter(x=>x.status==='new').sort((a,b)=>(b.created||'').localeCompare(a.created||'')).slice(0,5)):empty('Все заявки обработаны','Новые записи с сайта появятся здесь автоматически.')}</section>`;
  $$('[data-stat]').forEach(b=>b.onclick=()=>{const i=+b.dataset.stat;navigate(b.dataset.target,i===1?'new':i===3?'done':'all');if(i===0){selectedDate=today;month=new Date(today+'T12:00:00');month.setDate(1);calendar()}});
  $$('[data-status]').forEach(b=>b.onclick=()=>navigate('appointments',b.dataset.status));
  $$('[data-chart-date]').forEach(b=>b.onclick=()=>{selectedDate=b.dataset.chartDate;month=new Date(selectedDate+'T12:00:00');month.setDate(1);navigate('calendar')});
  $('#openCalendar').onclick=()=>navigate('calendar');
  $('#allToday').onclick=()=>{navigate('appointments');dateFilter=today;appointments()};
  $('#allPending').onclick=()=>navigate('appointments','new');
  bindAppts();
}
function appointments(){
  const matching=()=>ordered(db.appointments.filter(a=>(filter==='all'||a.status===filter)&&(doctorFilter==='all'||a.doctor===doctorFilter)&&(!dateFilter||a.date===dateFilter)&&[a.name,a.phone,doctor(a.doctor),service(a.service),a.date].join(' ').toLowerCase().includes(query.trim().toLowerCase())));
  $('#view').innerHTML=`<section class="admin-panel"><div class="tabs" aria-label="Статус записи">${[['all','Все записи'],...Object.entries(statuses)].map(([k,v])=>`<button data-filter="${k}" aria-pressed="${filter===k}">${v} <span>${db.appointments.filter(a=>k==='all'||a.status===k).length}</span></button>`).join('')}</div><div class="admin-toolbar filters"><label>Поиск<input id="search" type="search" placeholder="Имя, телефон или услуга" value="${e(query)}"></label><label>Специалист<select id="doctorFilter">${doctorOptions(doctorFilter)}</select></label><label>Дата<input id="dateFilter" type="date" value="${e(dateFilter)}"></label><button class="action-btn" id="clearFilters">Сбросить</button></div><div class="panel-heading"><p id="resultCount"></p><button class="action-btn" id="downloadCsv">Скачать CSV</button></div><div id="apptRows"></div></section>`;
  function update(){const rows=matching();$('#resultCount').textContent='Найдено: '+rows.length;$('#apptRows').innerHTML=apptTable(rows);$('#downloadCsv').disabled=!rows.length;bindAppts()}
  $('#search').oninput=ev=>{query=ev.target.value;update()};
  $('#doctorFilter').onchange=ev=>{doctorFilter=ev.target.value;update()};
  $('#dateFilter').onchange=ev=>{dateFilter=ev.target.value;update()};
  $$('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;appointments()});
  $('#clearFilters').onclick=()=>{query='';filter='all';doctorFilter='all';dateFilter='';appointments()};
  $('#downloadCsv').onclick=()=>{const quote=v=>'"'+String(v??'').replace(/^[=+@\-\t\r]/,"'$&").replace(/"/g,'""')+'"';const data=[['Имя','Телефон','Услуга','Врач','Дата','Время','Статус'],...matching().map(a=>[a.name,a.phone,service(a.service),doctor(a.doctor),a.date,a.time,status(a.status)])].map(r=>r.map(quote).join(';')).join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='oravia-appointments-'+O.dateStr()+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
  update();
}
function calendar(){
  const y=month.getFullYear(),mo=month.getMonth(),start=(month.getDay()+6)%7,count=new Date(y,mo+1,0).getDate();
  const rows=db.appointments.filter(a=>doctorFilter==='all'||a.doctor===doctorFilter);
  const selected=ordered(rows.filter(a=>a.date===selectedDate));
  const docs=db.doctors.filter(d=>doctorFilter==='all'||d.id===doctorFilter);
  $('#view').innerHTML=`<div class="calendar-layout"><section class="admin-panel"><div class="calendar-head"><div><button class="action-btn" id="prevMonth" aria-label="Предыдущий месяц">‹</button><button class="action-btn" id="nextMonth" aria-label="Следующий месяц">›</button></div><h2>${e(month.toLocaleDateString('ru-RU',{month:'long',year:'numeric'}))}</h2><button class="action-btn" id="calendarToday">Сегодня</button></div><label class="calendar-filter">Специалист<select id="calendarDoctor">${doctorOptions(doctorFilter)}</select></label><div class="calendar-scroll"><div class="calendar-grid">${['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=>'<div class="day-name">'+d+'</div>').join('')}${Array.from({length:Math.ceil((start+count)/7)*7},(_,i)=>{const d=i-start+1;if(d<1||d>count)return '<div class="day empty"></div>';const dt=O.dateStr(new Date(y,mo,d)),events=ordered(rows.filter(a=>a.date===dt));return `<div class="day ${dt===O.dateStr()?'today':''} ${dt===selectedDate?'selected':''}"><button class="day-select" data-date="${dt}" aria-pressed="${dt===selectedDate}" aria-label="${e(dateLabel(dt))}, записей: ${events.length}">${d}<small>${events.length||''}</small></button>${events.slice(0,2).map(a=>`<button class="event ${e(a.status)}" data-appt="${e(a.id)}" title="${e(a.name)}">${e(a.time)} ${e(a.name)}</button>`).join('')}${events.length>2?'<button class="more-events" data-date="'+dt+'">+'+(events.length-2)+'</button>':''}</div>`}).join('')}</div></div></section><section class="admin-panel calendar-detail"><div class="panel-heading"><div><h2>${e(dateLabel(selectedDate,{day:'numeric',month:'long'}))}</h2><p>${e(dateLabel(selectedDate,{weekday:'long'}))} · ${selected.length} записей</p></div><button class="action-btn" id="addDay" aria-label="Создать запись на выбранную дату">+</button></div>${selected.map(a=>`<button class="agenda-item" data-appt="${e(a.id)}"><strong>${e(a.time)}</strong><span><b>${e(a.name)}</b><small>${e(service(a.service))}</small><small>${e(doctor(a.doctor))}</small>${statusBadge(a)}</span></button>`).join('')||'<p class="muted">На эту дату записей нет.</p>'}<h3 class="slot-title">Свободное время</h3>${docs.map(d=>{const slots=O.slots(d,selectedDate,db.appointments);return `<div class="availability"><b>${e(d.ru)}</b><div class="available-slots">${slots.map(t=>`<button class="action-btn" data-slot="${t}" data-doctor="${e(d.id)}">${t}</button>`).join('')||'<small>Нет свободного времени</small>'}</div></div>`}).join('')}</section></div>`;
  function move(n){month=new Date(y,mo+n,1);selectedDate=O.dateStr(month);calendar()}
  $('#prevMonth').onclick=()=>move(-1);$('#nextMonth').onclick=()=>move(1);
  $('#calendarToday').onclick=()=>{selectedDate=O.dateStr();month=new Date();month.setDate(1);calendar()};
  $('#calendarDoctor').onchange=ev=>{doctorFilter=ev.target.value;calendar()};
  $$('[data-date]').forEach(b=>b.onclick=()=>{selectedDate=b.dataset.date;calendar()});
  $('#addDay').onclick=()=>editAppt(null,{date:selectedDate,...(doctorFilter!=='all'?{doctor:doctorFilter}:{})});
  $$('[data-slot]').forEach(b=>b.onclick=()=>editAppt(null,{date:selectedDate,time:b.dataset.slot,doctor:b.dataset.doctor}));
  bindAppts();
}
function doctors(){
  $('#view').innerHTML=`<section class="admin-panel"><div class="panel-heading"><div><h2>Команда</h2><p>${db.doctors.length} специалистов на сайте</p></div><button class="btn" id="addDoctor">+ Добавить врача</button></div><div class="doctor-list">${db.doctors.map(d=>`<article class="doctor-card"><img src="assets/${portrait(d)}" alt=""><div><h3>${e(d.ru)}</h3><p>${e(d.spec[0])} · стаж ${e(d.exp)} лет</p><div class="tags">${d.cats.map(c=>'<span>'+e(category(c))+'</span>').join('')}</div><button class="action-btn" data-doc="${e(d.id)}">Редактировать профиль</button></div></article>`).join('')||empty('Нет специалистов','Добавьте первый профиль.')}</div></section>`;
  $('#addDoctor').onclick=()=>editDoctor();bindDoctors();
}
function bindDoctors(){$$('[data-doc]').forEach(b=>b.onclick=()=>editDoctor(db.doctors.find(d=>d.id===b.dataset.doc)))}
function schedule(){
  const week=[1,2,3,4,5,6,0];
  $('#view').innerHTML=`<section class="admin-panel"><div class="panel-heading"><div><h2>Еженедельный график</h2><p>Интервал записи — 30 минут. График действует на сайте.</p></div></div><div class="admin-table-wrap"><table class="admin-table schedule-table"><thead><tr><th>Специалист</th>${week.map(i=>'<th>'+days[i]+'</th>').join('')}<th></th></tr></thead><tbody>${db.doctors.map(d=>`<tr><td><b>${e(d.ru)}</b><small>${e(d.spec[0])}</small></td>${week.map(i=>'<td>'+ (d.days.includes(i)?'<span class="shift">'+e(d.start)+'–'+e(d.end)+'</span>':'<span class="off-shift">Выходной</span>')+'</td>').join('')}<td><button data-doc="${e(d.id)}">Изменить</button></td></tr>`).join('')}</tbody></table></div></section><section class="admin-panel"><div class="panel-heading"><div><h2>Доступность сегодня</h2><p>Учитывает рабочие часы и текущие записи</p></div></div>${db.doctors.map(d=>{const slots=O.slots(d,O.dateStr(),db.appointments);return `<div class="schedule-card"><div><b>${e(d.ru)}</b><p>${slots.length} свободных слотов</p><div class="available-slots">${slots.map(t=>`<button class="action-btn" data-slot="${t}" data-doctor="${e(d.id)}">${t}</button>`).join('')||'<small>Нет доступного времени</small>'}</div></div></div>`}).join('')||empty('Нет специалистов','Добавьте врача в разделе специалистов.')}</section>`;
  $$('[data-doc]').forEach(b=>b.onclick=()=>editSchedule(db.doctors.find(d=>d.id===b.dataset.doc)));$$('[data-slot]').forEach(b=>b.onclick=()=>editAppt(null,{date:O.dateStr(),time:b.dataset.slot,doctor:b.dataset.doctor}));
}
function services(){
  $('#view').innerHTML=`<section class="admin-panel"><div class="panel-heading"><div><h2>Прайс-лист</h2><p>${db.services.length} услуг в каталоге</p></div><button class="btn" id="addService">+ Добавить услугу</button></div><div class="admin-toolbar filters"><label>Поиск<input type="search" id="serviceSearch" placeholder="Название услуги" value="${e(query)}"></label><label>Направление<select id="categoryFilter"><option value="all">Все категории</option>${O.categories.map(c=>`<option value="${e(c[0])}" ${categoryFilter===c[0]?'selected':''}>${e(c[1])}</option>`).join('')}</select></label></div><div id="serviceRows"></div></section>`;
  function update(){
    const rows=db.services.filter(s=>(categoryFilter==='all'||s.cat===categoryFilter)&&(s.ru+' '+s.kk).toLowerCase().includes(query.trim().toLowerCase()));
    $('#serviceRows').innerHTML=table(['Услуга','Направление','Базовая цена','Альтернативная цена',''],rows.map(s=>`<tr><td><b>${e(s.ru)}</b><small>${e(s.kk)}</small></td><td>${e(category(s.cat))}</td><td><b>${m(s.price)}</b></td><td>${s.variant?m(Math.round(Number(s.price)*135/100)):'—'}</td><td><button data-service="${e(s.id)}">Редактировать</button></td></tr>`));
    $$('[data-service]').forEach(b=>b.onclick=()=>editService(db.services.find(s=>s.id===b.dataset.service)));
  }
  $('#addService').onclick=()=>editService();
  $('#serviceSearch').oninput=ev=>{query=ev.target.value;update()};
  $('#categoryFilter').onchange=ev=>{categoryFilter=ev.target.value;update()};update();
}
function content(){
  const fields=[['about','О клинике',5],['address','Город',2],['hours','График работы',2]];
  $('#view').innerHTML=`<form id="contentForm" class="content-form"><section class="admin-panel"><div class="panel-heading"><div><h2>Информация на сайте</h2><p>После сохранения изменения появятся на обеих языковых версиях.</p></div><a class="action-btn" href="index.html" target="_blank" rel="noopener">Открыть сайт ↗</a></div>${fields.map(([key,label,rows])=>`<div class="content-section"><h3>${label}</h3><div class="form-grid">${[['Ru','Русский'],['Kk','Қазақша']].map(([lang,title])=>`<label>${title}<textarea name="${key+lang}" rows="${rows}" maxlength="500" required>${e(db.content[key+lang])}</textarea></label>`).join('')}</div></div>`).join('')}<div class="editor-actions"><span id="contentDirty" role="status">Изменений нет</span><button class="btn" id="saveContent" disabled>Сохранить изменения</button></div></section></form>`;
  $('#contentForm').oninput=()=>{const changed=Object.entries(Object.fromEntries(new FormData($('#contentForm')))).some(([k,v])=>v!==db.content[k]);$('#saveContent').disabled=!changed;$('#contentDirty').textContent=changed?'Есть несохранённые изменения':'Изменений нет'};
  const originalContent=JSON.stringify(db.content);$('#contentForm').onsubmit=ev=>{ev.preventDefault();if(JSON.stringify(db.content)!==originalContent){toast('Текст изменился в другой вкладке. Обновите раздел перед сохранением.');return}Object.assign(db.content,Object.fromEntries(new FormData(ev.target)));save()};
}
function render(){
  $('#pageTitle').textContent=titles[page];$('#crumb').textContent=titles[page];$('#pageDescription').textContent=descriptions[page];
  const count=db.appointments.filter(a=>a.status==='new').length;
  $('#newCount').textContent=count||'';$('#newCount').hidden=!count;
  $$('[data-page]').forEach(b=>{b.classList.toggle('active',b.dataset.page===page);if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  ({overview,calendar,appointments,doctors,schedule,services,content})[page]();
}

const input=(l,n,v='',type='text',extra='')=>`<label>${l}<input name="${n}" type="${type}" value="${e(v)}" required ${extra}></label>`,select=(l,n,items,v)=>`<label>${l}<select name="${n}" required>${items.map(([k,l])=>`<option value="${e(k)}" ${k===v?'selected':''}>${e(l)}</option>`).join('')}</select></label>`;function enhanceEditorSearch(){
  $$('#editorForm select[name="service"],#editorForm select[name="doctor"]').forEach(select=>{
    select.hidden=true;
    const picker=document.createElement('details');
    picker.className='admin-picker';
    picker.innerHTML=`<summary>${e(select.selectedOptions[0]?.textContent)}</summary><div class="admin-picker-menu"><input type="search" placeholder="Поиск…" aria-label="Поиск"><div>${[...select.options].map(o=>`<button type="button" data-value="${e(o.value)}" aria-pressed="${o.selected}">${e(o.textContent)}</button>`).join('')}</div><p hidden>Ничего не найдено</p></div>`;
    select.after(picker);
    const search=picker.querySelector('input'),buttons=[...picker.querySelectorAll('button')];
    search.oninput=()=>{buttons.forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(search.value.trim().toLowerCase()));picker.querySelector('p').hidden=buttons.some(b=>!b.hidden)};
    picker.ontoggle=()=>{if(picker.open)search.focus()};
    picker.onkeydown=ev=>{if(ev.key==='Escape'){ev.stopPropagation();picker.open=false;picker.querySelector('summary').focus()}if(ev.key==='Enter'&&ev.target===search)ev.preventDefault()};
    buttons.forEach(b=>b.onclick=()=>{select.value=b.dataset.value;select.dispatchEvent(new Event('change',{bubbles:true}));picker.querySelector('summary').textContent=b.textContent;buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));picker.open=false;picker.querySelector('summary').focus()});
  });
}
function editor(title,html,submit,remove){const openedRevision=revision;$('#editorMessage').textContent='';$('#editorTitle').textContent=title;$('#editorForm').innerHTML=`<div class="form-grid">${html}</div><div class="editor-actions">${remove?'<button class="btn secondary" id="deleteRecord" type="button">Удалить</button>':'<span></span>'}<button class="btn" type="submit">Сохранить</button></div>`;$('#editorForm').onsubmit=ev=>{ev.preventDefault();if(openedRevision!==revision){toast('Данные изменились. Откройте запись заново.');return}let ok=submit(new FormData(ev.target));if(ok!==false){$('#editor').close();save()}};if(remove)$('#deleteRecord').onclick=()=>{if(confirm('Удалить эту запись?')){if(openedRevision!==revision){toast('Данные изменились. Откройте запись заново.');return}if(remove()!==false){$('#editor').close();save()}}};enhanceEditorSearch();$('#editor').showModal()}
function editAppt(a,preset={}){if(!db.doctors.length||!db.services.length){toast('Добавьте врача и услугу перед созданием записи');return}let x=a||{name:'',service:db.services.find(s=>db.doctors.find(d=>d.id===(preset.doctor||db.doctors[0]?.id))?.cats.includes(s.cat))?.id||db.services[0]?.id,doctor:db.doctors[0]?.id,date:O.dateStr(),time:'09:00',status:'new',...preset};editor(a?'Редактировать запись':'Новая тестовая запись',input('Тестовое имя','name',x.name,'text','maxlength="50"')+input('Тестовый телефон','phone',x.phone||'+7 000 000 00 00','tel','maxlength="22"')+select('Способ связи','contact',[['call','Звонок'],['whatsapp','WhatsApp'],['sms','SMS']],x.contact||'call')+select('Статус','status',Object.entries(statuses),x.status)+select('Услуга','service',db.services.map(s=>[s.id,s.ru]),x.service)+select('Врач','doctor',db.doctors.map(d=>[d.id,d.ru]),x.doctor)+input('Дата','date',x.date,'date')+input('Время','time',x.time,'time','step="1800"')+(x.estimate?.length?'<p class="full">Расчёт: '+x.estimate.map(i=>e(service(i.id))+' × '+e(i.q)+(i.v==='plus'?' (+35%)':'')).join('; ')+'</p>':'')+'<div class="full" id="editorAvailability"></div><p class="full muted">Не вводите реальные персональные данные.</p>',f=>{let v=Object.fromEntries(f),d=db.doctors.find(d=>d.id===v.doctor),s=db.services.find(s=>s.id===v.service);if(!O.validContact(v.name,v.phone)){toast('Проверьте тестовые контакты');return false}v.name=v.name.trim();const unchanged=a&&a.doctor===v.doctor&&a.service===v.service&&a.date===v.date&&a.time===v.time&&a.status!=='cancelled';if(!d||!s||(!unchanged&&!d.cats.includes(s.cat))){toast('Врач не оказывает эту услугу');return false}if(v.status!=='cancelled'&&db.appointments.some(b=>b.id!==a?.id&&b.doctor===v.doctor&&b.date===v.date&&Math.abs(O.minutes(b.time)-O.minutes(v.time))<30&&b.status!=='cancelled')){toast('Это время уже занято');return false}if(v.status!=='cancelled'&&!unchanged&&(!d.days.includes(new Date(v.date+'T12:00:00').getDay())||O.minutes(v.time)<O.minutes(d.start)||O.minutes(v.time)+30>O.minutes(d.end)||(O.minutes(v.time)-O.minutes(d.start))%30!==0)){toast('Время вне расписания врача');return false}if(a)Object.assign(a,v);else db.appointments.push({...v,id:'a'+crypto.randomUUID(),created:new Date().toISOString()})},a?()=>{db.appointments=db.appointments.filter(b=>b.id!==a.id)}:null);
  function updateAvailability(){
    const form=$('#editorForm'), doc=db.doctors.find(d=>d.id===form.elements.doctor.value);
    const procedure=db.services.find(s=>s.id===form.elements.service.value);
    const date=form.elements.date.value;
    const container=$('#editorAvailability');
    if(!doc?.cats.includes(procedure?.cat)){
      container.innerHTML='<p class="availability-warning">Врач не оказывает выбранную услугу. Выберите подходящего специалиста.</p>';
      return;
    }
    const slots=O.slots(doc,date,db.appointments.filter(b=>b.id!==a?.id));
    container.innerHTML='<p>Свободное время онлайн-записи</p><div class="available-slots">'+(slots.map(t=>'<button class="action-btn" type="button" data-editor-slot="'+t+'">'+t+'</button>').join('')||'<small>На эту дату больше нет свободного времени.</small>')+'</div>';
    $$('[data-editor-slot]').forEach(b=>b.onclick=()=>{form.elements.time.value=b.dataset.editorSlot;form.elements.time.focus()});
  }
  ['doctor','service','date'].forEach(name=>$('#editorForm').elements[name].addEventListener('change',updateAvailability));
  updateAvailability();
}
function scheduleFields(d) {
  return input('Начало','start',d.start,'time','step="1800"')+
    input('Конец','end',d.end,'time','step="1800"')+
    '<div class="full"><p>Рабочие дни</p><div class="check-grid">'+
    [1,2,3,4,5,6,0].map(i=>`<label><input type="checkbox" name="days" value="${i}" ${d.days.includes(i)?'checked':''}>${days[i]}</label>`).join('')+
    '</div></div>';
}
function readSchedule(f) {
  return {start:f.get('start'),end:f.get('end'),days:f.getAll('days').map(Number)};
}
function validSchedule(d,v) {
  if(O.minutes(v.end)-O.minutes(v.start)<30||!v.days.length||!v.cats.length){
    toast('Проверьте часы, дни и направления');
    return false;
  }
  const conflict=d&&db.appointments.some(a=>
    a.doctor===d.id&&a.status!=='cancelled'&&a.status!=='done'&&a.date>=O.dateStr()&&
    (!v.days.includes(new Date(a.date+'T12:00:00').getDay())||
    O.minutes(a.time)<O.minutes(v.start)||
    O.minutes(a.time)+30>O.minutes(v.end)||
    (O.minutes(a.time)-O.minutes(v.start))%30!==0||
    !v.cats.includes(db.services.find(s=>s.id===a.service)?.cat)));
  if(conflict){
    toast('Новое расписание конфликтует с существующими записями');
    return false;
  }
  return true;
}
function editSchedule(d) {
  editor('Расписание — '+d.ru,scheduleFields(d)+
    '<p class="full muted">График повторяется каждую неделю и определяет доступное время записи на сайте.</p>',f=>{
      const v=readSchedule(f);
      if(!validSchedule(d,{...d,...v}))return false;
      Object.assign(d,v);
    });
}
function editDoctor(d) {
  const x=d||{ru:'',kk:'',spec:['',''],exp:0,days:[1,2,3,4,5],start:'09:00',end:'17:00',cats:['diagnostic'],art:'doctor-1.svg'};
  editor(d?'Профиль врача':'Добавить врача',
    input('Имя (русский)','ru',x.ru)+input('Имя (казахский)','kk',x.kk)+
    input('Специализация (русский)','specRu',x.spec[0])+input('Специализация (казахский)','specKk',x.spec[1])+
    input('Стаж, лет','exp',x.exp,'number','min="0" max="60"')+
    select('Иллюстрация','art',[['doctor-1.svg','Портрет 01'],['doctor-2.svg','Портрет 02'],['doctor-3.svg','Портрет 03']],x.art)+
    scheduleFields(x)+
    '<div class="full"><p>Направления</p><div class="check-grid">'+
    O.categories.map(c=>`<label><input type="checkbox" name="cats" value="${c[0]}" ${x.cats.includes(c[0])?'checked':''}>${e(c[1])}</label>`).join('')+'</div></div>',
    f=>{
      const v={ru:f.get('ru').trim(),kk:f.get('kk').trim(),spec:[f.get('specRu').trim(),f.get('specKk').trim()],exp:+f.get('exp'),art:f.get('art'),cats:f.getAll('cats'),...readSchedule(f)};
      if(!v.ru||!v.kk||v.spec.some(spec=>!spec)){toast('Заполните имя и специализацию на обоих языках');return false}
      if(!validSchedule(d,v))return false;
      if(d)Object.assign(d,v);else db.doctors.push({...v,id:'d'+crypto.randomUUID()});
    },d?()=>{
      if(db.appointments.some(a=>a.doctor===d.id)){
        toast('Сначала удалите или переназначьте записи врача');
        return false;
      }
      db.doctors=db.doctors.filter(a=>a.id!==d.id);
    }:null);
}
function editService(s){let x=s||{ru:'',kk:'',cat:'diagnostic',price:0,variant:false};editor(s?'Редактировать услугу':'Новая услуга',input('Название (русский)','ru',x.ru)+input('Название (казахский)','kk',x.kk)+select('Категория','cat',O.categories.map(c=>[c[0],c[1]]),x.cat)+input('Цена, ₸','price',x.price,'number','min="0" max="10000000"')+`<div class="full check-grid"><label><input type="checkbox" name="variant" ${x.variant?'checked':''}>Альтернативный материал (+35%)</label></div>`,f=>{let v={ru:f.get('ru'),kk:f.get('kk'),cat:f.get('cat'),price:+f.get('price'),variant:f.has('variant')};if(s&&db.appointments.some(a=>a.service===s.id&&a.status!=='cancelled'&&a.status!=='done'&&a.date>=O.dateStr()&&!db.doctors.find(d=>d.id===a.doctor)?.cats.includes(v.cat))){toast('Категория конфликтует с будущими записями');return false}if(s)Object.assign(s,v);else db.services.push({...v,id:'s'+Date.now()})},s?()=>{if(db.appointments.some(a=>a.service===s.id||a.estimate?.some(i=>i.id===s.id))){toast('Сначала удалите или измените связанные записи');return false}db.services=db.services.filter(a=>a.id!==s.id)}:null)}addEventListener('storage',ev=>{if(ev.key==='oravia-demo-v1'){db=O.load();revision=JSON.stringify(db);if(page==='content'&&$('#saveContent')&&!$('#saveContent').disabled){const count=db.appointments.filter(a=>a.status==='new').length;$('#newCount').textContent=count||'';$('#newCount').hidden=!count;return}render()}});render();
