/* PFLEGE — التطبيق */
'use strict';

var S = null;            /* الحالة */
var KEY = 'alb_state_v1';
var route = {name:'login', a:null, b:null};
var hist = [];

var I = {
  home:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 10.5V20h11v-9.5"/></svg>',
  book:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 5.5A2 2 0 0 1 6 4h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 18.5h15"/></svg>',
  plane:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 13.5 21 5l-4 9-3.5 1.2L11 20l-1.6-4.4z"/></svg>',
  mail:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
  user:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.8 20.3c1.5-3.3 4-4.9 7.2-4.9s5.7 1.6 7.2 4.9"/></svg>',
  play:'<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.2v13.6L19 12z"/></svg>',
  sound:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 10v4h3l4 3V7L8 10z"/><path d="M16 9.5a3.5 3.5 0 0 1 0 5"/></svg>',
  check:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="m5 13 4 4L19 7"/></svg>',
  eye:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.6"/></svg>'
};

function $(id){ return document.getElementById(id); }
function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
function load(){
  var raw = null;
  try{ raw = localStorage.getItem(KEY); }catch(e){}
  var def = {
    logged:false, name:'', phone:'', city:'', jobline:'',
    grad:'', state:'بافاريا — مقترحة', done:{}, quiz:{}, travel:{}, savings:0, debt:0,
    rate:null, contentVersion:null, tts:true, notify:true, sounds:true, lang:'ar', theme:'navy',
    email:'', cloud:null, gts:{}, streak:{last:null,cur:0,best:0}, flash:{}, daily:{}, notifState:null,
    time:{}, ans:{r:0,w:0}, plan:null, place:null, exams:{}, srs:{}, dlg:{}, shifts:{},
    packStore:null, packMeta:null, packBadge:0, updateAvail:null,
    reminders:{review:{on:false,hour:20,minute:0}, daily:{on:false,hour:8,minute:0}, shift:{on:false,hour:21,minute:0}}
  };
  if(raw){ try{ var o = JSON.parse(raw); for(var k in def){ if(o[k]===undefined) o[k]=def[k]; } return o; }catch(e){} }
  return def;
}

/* ---------- الصوت ---------- */
/* نفس أصوات برنامج اللغات التانى، بتشتغل جوه الويب فيو — بتتقفل من زرار «الأصوات» */
var SFX_FILES = {
  tap:'sfx/tap.mp3', ok:'sfx/ok.mp3', correct:'sfx/ok.mp3',
  no:'sfx/no.mp3', wrong:'sfx/no.mp3',
  unlock:'sfx/unlock.mp3', done:'sfx/unlock.mp3', tick:'sfx/unlock.mp3'
};
var __sfxAudio = {};
function preloadSfx(){
  for(var k in SFX_FILES){
    var f=SFX_FILES[k];
    if(__sfxAudio[f]) continue;
    try{ var a=new Audio(f); a.preload='auto'; a.volume=0.9; __sfxAudio[f]=a; }catch(e){}
  }
}
function sfx(name){
  if(!S || S.sounds===false) return;
  var f=SFX_FILES[name];
  if(!f) return;
  try{
    var a=__sfxAudio[f];
    if(!a){ a=new Audio(f); a.preload='auto'; a.volume=0.9; __sfxAudio[f]=a; }
    try{ a.currentTime=0; }catch(e){}
    var pr=a.play();
    if(pr && pr['catch']) pr['catch'](function(){});
  }catch(e){}
}
function buzz(kind){
  if(!S || S.sounds===false) return;
  try{ if(window.Android && window.Android.buzz){ window.Android.buzz(String(kind||'light')); } }catch(e){}
}

/* نطق ألمانى — لو الصوت الألمانى مش متثبت على الموبايل بنقول له، مش بنسكت */
function speak(text){
  if(!S.tts) return;
  if(window.Android && window.Android.speakChecked){
    var r='';
    try{ r = String(window.Android.speakChecked(String(text))); }catch(e){ r=''; }
    if(r==='missing'){
      toast('صوت الألمانى مش متثبت على الموبايل. ثبّته من إعدادات الموبايل ← اللغة والإدخال ← تحويل النص لكلام ← ألمانى');
    } else if(r==='pending'){
      setTimeout(function(){ try{ window.Android.speakChecked(String(text)); }catch(e){} }, 900);
    }
    return;
  }
  if(window.Android && window.Android.speak){ try{ window.Android.speak(String(text)); return; }catch(e){} }
  if(window.speechSynthesis){ try{ var u=new SpeechSynthesisUtterance(text); u.lang='de-DE'; speechSynthesis.speak(u); }catch(e){} }
}

/* ---------- التوجيه ---------- */
function go(path, noPush){
  if(!noPush) hist.push(location.hash || '#/home');
  location.hash = path;
}
function back(){
  if(hist.length){ var p = hist.pop(); location.hash = p; }
  else location.hash = '#/home';
  return true;
}
window.APP_BACK = back;

function parseHash(){
  var h = (location.hash||'').replace(/^#\/?/,'');
  var p = h.split('/');
  if(!p[0]) return {name:'welcome'};
  return {name:p[0], a:p[1]||null, b:p[2]||null};
}

/* ---------- أدوات المحتوى ---------- */
function levelData(lv){
  var L = window.DATA.levels;
  for(var i=0;i<L.length;i++){ if(L[i].level===lv) return L[i]; }
  return null;
}
function lessonOf(lv, n){
  var d = levelData(lv); if(!d) return null;
  for(var i=0;i<d.lessons.length;i++){ if(String(d.lessons[i].n)===String(n)) return d.lessons[i]; }
  return null;
}
function doneCount(lv){ var a = S.done[lv]; return a?a.length:0; }
function levelTotal(lv){ var d=levelData(lv); return d?d.lessons.length:0; }
function totalDone(){ var t=0; for(var i=0;i<window.DATA.levels.length;i++){ t+=doneCount(window.DATA.levels[i].level); } return t; }
function totalLessons(){ var t=0; for(var i=0;i<window.DATA.levels.length;i++){ t+=levelTotal(window.DATA.levels[i].level); } return t; }
function markDone(lv, n){
  if(!S.done[lv]) S.done[lv]=[];
  if(S.done[lv].indexOf(n)<0) S.done[lv].push(n);
  save();
}
function isDone(lv,n){ return S.done[lv] && S.done[lv].indexOf(n)>=0; }
function nextLesson(lv){
  var d = levelData(lv); if(!d) return null;
  for(var i=0;i<d.lessons.length;i++){ if(!isDone(lv, d.lessons[i].n)) return d.lessons[i]; }
  return d.lessons[0];
}
function currentLevel(){
  var order=['A1','A2','B1','B2'];
  /* لو عمل اختبار تحديد المستوى ولسه مبدأش أى درس، نبدأ من مستواه */
  if(S.place && S.place.lv && totalDone()===0 && order.indexOf(S.place.lv) >= 0) return S.place.lv;
  for(var i=0;i<order.length;i++){ if(doneCount(order[i])<levelTotal(order[i])) return order[i]; }
  return 'B2';
}
function rateInfo(){
  var r = S.rate || window.DATA.meta.rate;
  return r;
}
function egp(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }


/* ---------- الهيكل ---------- */
function nav(active){
  var items = [['home','الرئيسية',I.home],['levels','الدروس',I.book],['travel','السفر',I.plane],['messages','الرسائل',I.mail],['me','أنا',I.user]];
  var h = '<div class="nav">';
  for(var i=0;i<items.length;i++){
    var it=items[i];
    h += '<div class="t'+(it[0]===active?' on':'')+'" data-go="#/'+it[0]+'">'+it[2]+'<div>'+it[1]+'</div></div>';
  }
  return h+'</div>';
}
function shell(body, active, noNav){
  return '<div class="scroll">'+body+'</div>'+(noNav?'':nav(active))+drawerHtml();
}
function header(title, sub, backTo){
  return '<div class="hdr">'+
    (backTo?'<div class="back tap" data-go="'+backTo+'">›</div>':'')+
    '<div class="t"><h1>'+esc(title)+'</h1>'+(sub?'<div class="sub">'+esc(sub)+'</div>':'')+'</div>'+
    (backTo?'':'<div class="menu-btn tap" data-act="drawer"><i></i><i></i><i></i></div>')+
  '</div>';
}

/* ---------- صورة الحساب ---------- */
function avatarData(){
  var a = S.avatar || '';
  return /^data:image\//.test(a) ? a : '';
}
function avatarHtml(size){
  var a = avatarData();
  var nm = (S.name || '').replace(/^\s+|\s+$/g, '');
  var st = 'width:'+size+'px;height:'+size+'px;border-radius:50%;line-height:'+size+'px;font-size:'+Math.round(size*0.38)+'px;';
  if(a) return '<img src="'+a+'" style="'+st+'object-fit:cover;display:block;border:1px solid rgba(212,175,55,.5)" alt="">';
  return '<div style="'+st+'background:linear-gradient(150deg,#F3DA95,#CFA648);color:#0A1526;font-weight:700;text-align:center;border:1px solid rgba(212,175,55,.5)">'+(nm?esc(nm.charAt(0)):'؟')+'</div>';
}
function pickAvatar(){
  try{
    if(window.Android && window.Android.pickAvatar){ window.Android.pickAvatar(); return; }
    toast('تغيير الصورة على الموبايل بس');
  }catch(e){}
}
window.__avatarResult = function(d){
  try{
    if(!d || String(d).indexOf('data:image/') !== 0) return;
    S.avatar = d;
    save();
    render();
    toast('اتغيرت الصورة');
  }catch(e){}
};

/* ---------- القائمة الجانبية ---------- */
var DRAWER_IC = {
  gear:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z"/></svg>',
  user:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="9" r="3.5"/><path d="M5.5 19.5a6.5 6.5 0 0 1 13 0"/></svg>',
  home:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 10.5V20h11v-9.5"/></svg>',
  layers:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m12 3.5 8 4-8 4-8-4z"/><path d="m4 11.5 8 4 8-4"/><path d="m4 15.5 8 4 8-4"/></svg>',
  sun:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/></svg>',
  cal:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>',
  repeat:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4.5V10h-5.5"/></svg>',
  target:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3"/></svg>',
  clipboard:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="6" y="5" width="12" height="15" rx="2.5"/><path d="M9.5 5V4h5v1"/><path d="m9.5 13 2 2 3.5-3.5"/></svg>',
  chart:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M5 19V9M12 19V5M19 19v-7"/></svg>',
  book:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 5.5A2 2 0 0 1 6 4h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 18.5h15"/></svg>',
  quote:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9l-5 4z"/></svg>',
  headphones:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4.5 15v-3a7.5 7.5 0 0 1 15 0v3"/><rect x="3" y="14" width="4" height="6" rx="2"/><rect x="17" y="14" width="4" height="6" rx="2"/></svg>',
  pen:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20h4L20 8l-4-4L4 16z"/></svg>',
  briefcase:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="8" width="17" height="11" rx="2.5"/><path d="M9 8V6.5A1.5 1.5 0 0 1 10.5 5h3A1.5 1.5 0 0 1 15 6.5V8"/><path d="M3.5 12.5h17"/></svg>',
  clock:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/></svg>',
  medal:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="9" r="5"/><path d="m8.5 13.5-2 6 5.5-2.5 5.5 2.5-2-6"/></svg>',
  plane:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 13.5 20 6l-4.5 12-3-5-5-1z"/><path d="m9.5 13 3-2.5"/></svg>',
  wallet:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="6.5" width="17" height="12" rx="3"/><path d="M3.5 10.5h17"/><circle cx="16.5" cy="14.5" r="1.1"/></svg>',
  mail:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="m4.5 8 7.5 5.5L19.5 8"/></svg>',
  timer:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.5"/><path d="M9.5 3.5h5"/></svg>',
  search:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/></svg>'
};

/* ---------- مجموعات القائمة: نفس العناصر، صفحة لكل مجموعة ---------- */
function groupDefs(){
  var lv = currentLevel();
  return {
    learn: {name:'التعلّم', ic:'layers', items:[
      {go:'#/home', ic:'home', label:'الرئيسية'},
      {go:'#/levels', ic:'layers', label:'الدروس والمستويات'},
      {go:'#/today', ic:'sun', label:'النهارده'},
      {go:'#/plan', ic:'cal', label:'الخطة اليومية'},
      {go:'#/review', ic:'repeat', label:'المراجعة', badge:function(){ return srsDue().length; }},
      {go:'#/quiz', ic:'timer', label:'كويز ٥ دقايق'},
      {go:'#/mistakes', ic:'repeat', label:'مراجعة الأخطاء', badge:function(){ return (S.quizMist||[]).length; }},
      {go:'#/placement', ic:'target', label:'تحديد المستوى'},
      {act:'examstart', lv:lv, ic:'clipboard', label:'امتحان '+lv},
      {go:'#/stats', ic:'chart', label:'إحصائياتى'}
    ]},
    content: {name:'المحتوى', ic:'book', items:[
      {go:'#/listen', ic:'headphones', label:'تدريب السمع', badge:function(){ return (window.LISTEN||[]).length; }},
      {go:'#/stories', ic:'book', label:'حكايات بالألمانى', badge:function(){ return (window.STORIES||[]).length; }},
      {go:'#/med', ic:'briefcase', label:'مفردات المستشفى', badge:function(){ return medCount(); }},
      {go:'#/grammar', ic:'layers', label:'القواعد', badge:function(){ return (window.GRAMMAR||[]).length; }},
      {go:'#/dict', ic:'book', label:'القاموس الطبى', badge:function(){ return dictAll().length; }},
      {go:'#/phrases', ic:'quote', label:'جمل جاهزة'},
      {go:'#/dialogues', ic:'headphones', label:'حوارات الوردية'},
      {go:'#/writing', ic:'pen', label:'اكتب بالألمانى'},
      {go:'#/say', ic:'headphones', label:'انطق وصحّح'},
      {go:'#/report', ic:'clipboard', label:'تقرير المريض'},
      {go:'#/interview', ic:'quote', label:'مقابلة الشغل', badge:function(){ return (window.INTERVIEW||[]).length; }},
      {go:'#/situations', ic:'briefcase', label:'مواقف الشغل'}
    ]},
    mine: {name:'حاجاتى', ic:'medal', items:[
      {go:'#/shifts', ic:'clock', label:'وردياتى'},
      {go:'#/cert', ic:'medal', label:'شهاداتى'},
      {go:'#/travel', ic:'plane', label:'السفر لألمانيا'},
      {go:'#/money', ic:'wallet', label:'الفلوس'},
      {go:'#/messages', ic:'mail', label:'الرسائل'},
      {go:'#/search', ic:'search', label:'بحث'}
    ]}
  };
}
function groupCounts(){
  var g = groupDefs();
  return {learn: g.learn.items.length, content: g.content.items.length, mine: g.mine.items.length};
}
function viewGroup(id){
  var g = groupDefs()[id];
  if(!g) return shell(header('مش موجود', '', '#/home'), 'home');
  var h = header(t(g.name), t('كل حاجة فى القسم ده'), '#/home');
  h += '<div class="drw-card" style="margin-top:4px">';
  for(var i=0;i<g.items.length;i++){
    var it = g.items[i];
    var badge = it.badge ? it.badge() : '';
    h += '<div class="drw-item tap" '+(it.act ? ('data-act="'+it.act+'" data-lv="'+esc(it.lv||'')+'"') : ('data-go="'+it.go+'"'))+'>'+
      '<span class="drw-ic">'+(DRAWER_IC[it.ic]||DRAWER_IC.grid)+'</span> '+t(it.label)+
      (badge ? '<span class="badge">'+badge+'</span>' : '')+'</div>';
  }
  h += '</div>';
  return shell(h, 'home');
}
function groupCards(){
  var g = groupDefs();
  var order = [['learn', g.learn], ['content', g.content], ['mine', g.mine]];
  var h = '<div class="grid3">';
  for(var i=0;i<order.length;i++){
    var id = order[i][0], gr = order[i][1];
    h += '<div class="card gcard tap" data-go="#/group/'+id+'">'+
      '<div class="gic">'+(DRAWER_IC[gr.ic]||DRAWER_IC.grid)+'</div>'+
      '<div class="gnm">'+t(gr.name)+'</div>'+
      '<div class="gct">'+gr.items.length+' '+t('أقسام')+'</div>'+
    '</div>';
  }
  return h + '</div>';
}

function drawerHtml(){
  var lv = currentLevel();
  var nm = (S.name || '').replace(/^\s+|\s+$/g, '');
  var h = '<div class="drw-ov" id="drwOv" data-act="drawerclose"></div>'+
    '<div class="drw" id="drw">'+
    '<div class="drw-head"><div class="tap" data-act="avatar" style="margin-left:11px">'+avatarHtml(46)+'</div>'+
      '<div class="grow"><div class="drw-name">'+esc(nm || t('من غير اسم لسه'))+'</div>'+
      '<div class="drw-sub">'+t('مستوى')+' '+esc(lv)+' · '+esc(t(syncLabel()))+'</div></div></div>'+
    '<div class="drw-item tap" data-go="#/settings" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.gear+'</span> '+t('الإعدادات')+'</div>'+
    '<div class="drw-item tap" data-go="#/me" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.user+'</span> '+t('بياناتى')+'</div>';

  h += '<div class="drw-card"><div class="drw-grp">'+t('التعلّم')+'</div>'+
    '<div class="drw-item tap" data-go="#/home" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.home+'</span> '+t('الرئيسية')+'</div>'+
    '<div class="drw-item tap" data-go="#/levels" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.layers+'</span> '+t('الدروس والمستويات')+'</div>'+
    '<div class="drw-item tap" data-go="#/today" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.sun+'</span> '+t('النهارده')+'</div>'+
    '<div class="drw-item tap" data-go="#/plan" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.cal+'</span> '+t('الخطة اليومية')+'</div>'+
    '<div class="drw-item tap" data-go="#/review" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.repeat+'</span> '+t('المراجعة')+'<span class="badge">'+srsDue().length+'</span></div>'+
    '<div class="drw-item tap" data-go="#/placement" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.target+'</span> '+t('تحديد المستوى')+'</div>'+
    '<div class="drw-item tap" data-act="examstart" data-lv="'+esc(lv)+'" data-close="1"><span class="drw-ic">'+DRAWER_IC.clipboard+'</span> '+t('امتحان')+' '+esc(lv)+'</div>'+
    '<div class="drw-item tap" data-go="#/stats" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.chart+'</span> '+t('إحصائياتى')+'</div>'+
    '<div class="drw-item tap" data-go="#/quiz" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.timer+'</span> '+t('كويز ٥ دقايق')+'</div>'+
    '<div class="drw-item tap" data-go="#/mistakes" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.repeat+'</span> '+t('مراجعة الأخطاء')+'<span class="badge">'+((S.quizMist||[]).length)+'</span></div></div>';

  h += '<div class="drw-card"><div class="drw-grp">'+t('المحتوى')+'</div>'+
    '<div class="drw-item tap" data-go="#/listen" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.headphones+'</span> '+t('تدريب السمع')+'<span class="badge">'+((window.LISTEN||[]).length)+'</span></div>'+
    '<div class="drw-item tap" data-go="#/stories" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.book+'</span> '+t('حكايات بالألمانى')+'<span class="badge">'+((window.STORIES||[]).length)+'</span></div>'+
    '<div class="drw-item tap" data-go="#/med" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.briefcase+'</span> '+t('مفردات المستشفى')+'<span class="badge">'+medCount()+'</span></div>'+
    '<div class="drw-item tap" data-go="#/grammar" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.layers+'</span> '+t('القواعد')+'<span class="badge">'+((window.GRAMMAR||[]).length)+'</span></div>'+
    '<div class="drw-item tap" data-go="#/dict" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.book+'</span> '+t('القاموس الطبى')+'<span class="badge">'+dictAll().length+'</span></div>'+
    '<div class="drw-item tap" data-go="#/phrases" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.quote+'</span> '+t('جمل جاهزة')+'</div>'+
    '<div class="drw-item tap" data-go="#/dialogues" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.headphones+'</span> '+t('حوارات الوردية')+'</div>'+
    '<div class="drw-item tap" data-go="#/say" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.headphones+'</span> '+t('انطق وصحّح')+'</div>'+
    '<div class="drw-item tap" data-go="#/report" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.clipboard+'</span> '+t('تقرير المريض')+'</div>'+
    '<div class="drw-item tap" data-go="#/interview" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.quote+'</span> '+t('مقابلة الشغل')+'<span class="badge">'+((window.INTERVIEW||[]).length)+'</span></div>'+
    '<div class="drw-item tap" data-go="#/writing" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.pen+'</span> '+t('اكتب بالألمانى')+'</div>'+
    '<div class="drw-item tap" data-go="#/situations" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.briefcase+'</span> '+t('مواقف الشغل')+'</div></div>';

  h += '<div class="drw-card"><div class="drw-grp">'+t('حاجاتى')+'</div>'+
    '<div class="drw-item tap" data-go="#/shifts" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.clock+'</span> '+t('وردياتى')+'</div>'+
    '<div class="drw-item tap" data-go="#/cert" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.medal+'</span> '+t('شهاداتى')+'</div>'+
    '<div class="drw-item tap" data-go="#/travel" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.plane+'</span> '+t('السفر لألمانيا')+'</div>'+
    '<div class="drw-item tap" data-go="#/money" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.wallet+'</span> '+t('الفلوس')+'</div>'+
    '<div class="drw-item tap" data-go="#/messages" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.mail+'</span> '+t('الرسائل')+'</div>'+
    '<div class="drw-item tap" data-go="#/search" data-act="drawerclose"><span class="drw-ic">'+DRAWER_IC.search+'</span> '+t('بحث')+'</div></div>';
  return h+'</div>';
}

/* ---------- 0. التسجيل — أول مرة بس ---------- */
function viewLogin(){
  var mode = window.__authMode || 'signup';
  var isIn = (mode === 'signin');
  return '<div class="scroll" style="display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column">'+
    '<div style="margin-top:18px">'+
      '<div class="logo">PF</div>'+
      '<div class="center" style="margin-top:12px"><div style="font-size:21px;font-weight:700;color:#FBF5E6" style="letter-spacing:3px">PFLEGE</div>'+
      '<div style="font-size:10.5px;letter-spacing:2px;color:#C9AE73;margin-top:6px">DEUTSCH FÜR PFLEGE</div></div>'+
    '</div>'+
    '<div class="card" style="margin-top:18px">'+
      '<div class="seg">'+
        '<div class="seg-i tap'+(isIn?'':' on')+'" data-act="authmode" data-m="signup">حساب جديد</div>'+
        '<div class="seg-i tap'+(isIn?' on':'')+'" data-act="authmode" data-m="signin">عندى حساب</div>'+
      '</div>'+
      '<div class="label" style="margin:12px 0 6px">الاسم</div>'+
      '<input class="inp" id="inName" value="'+esc(S.name)+'" placeholder="اسمك">'+
      '<div class="label" style="margin:10px 0 6px">الموبايل</div>'+
      '<input class="inp" id="inPhone" dir="ltr" style="text-align:right" value="'+esc(S.phone)+'" placeholder="01xxxxxxxxx">'+
      '<div class="label" style="margin:10px 0 6px">الإيميل</div>'+
      '<input class="inp" id="inEmail" dir="ltr" inputmode="email" style="text-align:right" value="'+esc(S.email||'')+'" placeholder="name@mail.com">'+
      '<div class="label" style="margin:10px 0 6px">الباسورد</div>'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
        '<input class="inp" id="inPass" type="password" dir="ltr" style="text-align:right;margin-top:0" placeholder="6 حروف على الأقل">'+
        '<div class="tap" data-act="showpass" style="margin-right:8px;color:#C9AE73;padding:6px">'+I.eye+'</div>'+
      '</div>'+
      '<div id="autherr" class="small" style="display:none;color:#F0A8A8;margin-top:9px;line-height:1.7"></div>'+
      '<div style="margin-top:14px"><div class="btn tap" data-act="login">'+(isIn?'دخول':'سجّل وابدأ')+'</div></div>'+
      (isIn ? '<div class="center" style="margin-top:9px"><div class="tap" data-act="forgot" style="color:#C9AE73;font-size:11.5px;text-decoration:underline">نسيت كلمة المرور؟</div></div>' : '')+
      '<div class="small center" style="margin-top:10px">الإيميل بيخلّى تقدمك يفتح على أى موبايل. لو سيبته فاضى، البرنامج هيشتغل على الموبايل بس.</div>'+
    '</div>'+
    '<div class="center" style="margin-top:auto;padding:14px 0 16px"><div class="credit">صُنع بكل فخر بواسطة أحمد عزت</div></div>'+
  '</div>';
}

/* ---------- 1. صفحة الترحيب ---------- */
function viewWelcome(){
  return '<div class="welcome2 tap" data-act="start">'+
    '<div class="w2-top">'+
      '<div class="w2-mark">PF</div>'+
      '<div class="w2-name">PFLEGE</div>'+
      '<div class="w2-sub">DEUTSCH FÜR PFLEGE</div>'+
      '<div class="w2-tag">من التمريض فى مصر<br>لشغل فى ألمانيا</div>'+
      '<div class="w2-chips"><span>A1</span><span>A2</span><span>B1</span><span>B2</span></div>'+
      '<div class="w2-cap">'+t('المستويات من A1 لـ B2 · كل حاجة على الموبايل من غير نت')+'</div>'+
      '<div class="w2-hint"><span class="w2-dot"></span>'+t('دوس فى أى مكان عشان تبدأ')+'</div>'+
      '<div class="w2-share tap" data-act="shareweb">'+t('شارك نسخة الويب')+'</div>'+
    '</div>'+
    '<div class="w2-foot">صُنع بكل فخر بواسطة أحمد عزت</div>'+
  '</div>';
}


/* ---------- 2. الرئيسية ---------- */
function viewHome(){
  var lv = currentLevel();
  var nl = nextLesson(lv);
  var st = S.streak || {cur:0, best:0};
  var nm = (S.name || '').replace(/^\s+|\s+$/g, '');
  var h = header(nm ? ('أهلاً '+nm.split(' ')[0]) : 'أهلاً بيك', 'PFLEGE · '+t('مستوى')+' '+lv);
  h += '<div style="margin:-2px 0 2px">'+syncChipHtml()+'</div>';

  /* كارتين كبار: المستوى + السلسلة */
  var done = doneCount(lv), tot = levelTotal(lv);
  h += '<div class="grid2">'+
    '<div class="card big tap" data-go="#/levels">'+
      '<div class="lbl">'+t('مستواك')+'</div>'+
      '<div><div class="vbig">'+esc(lv)+'</div>'+
      '<div class="cap">'+t('خلصت')+' '+done+' '+t('من')+' '+tot+' '+t('درس')+'</div></div>'+
      '<div class="bar" style="margin-top:8px"><i style="width:'+Math.round(done*100/Math.max(1,tot))+'%"></i></div>'+
    '</div>'+
    '<div class="card big tap" data-go="#/stats">'+
      '<div class="lbl">'+t('السلسلة')+'</div>'+
      '<div><div class="vbig">'+st.cur+'</div>'+
      '<div class="cap">'+t('يوم ورا بعض')+'</div></div>'+
      '<div class="cap" style="color:'+(st.last===dayKey()?'#8FE3C0':'#C9AE73')+'">'+(st.last===dayKey()?t('النهارده اتحسب ✓'):t('لسه النهارده'))+'</div>'+
    '</div>'+
  '</div>';

  /* الدرس الجاى — كارت كبير */
  h += '<div class="card gold" style="margin-top:10px;padding:16px 15px">'+
    '<div class="label">'+t('الدرس الجاى')+'</div>'+
    '<div style="font-size:16px;font-weight:700;color:#FBF5E6;margin-top:6px">'+esc(lv)+' · '+t('الدرس')+' '+nl.n+' — '+esc(nl.t_ar)+'</div>'+
    '<div class="de" style="font-size:13px;color:#C3CEDF;margin-top:7px;text-align:right">'+esc(nl.s_de)+'</div>'+
    '<div style="margin-top:13px"><div class="btn tap" data-go="#/lesson/'+lv+'/'+nl.n+'">'+t('كمّل الدرس')+'</div></div>'+
  '</div>';

  /* المجموعات التلاتة — كروت مربعة تحت الدرس */
  h += groupCards();

  /* كارتين: كلمة النهارده + المراجعة */
  var wd = wordOfDay(), due = 0;
  try{ due = srsDue().length; }catch(e){}
  h += '<div class="grid2">'+
    '<div class="card big tap" data-go="#/today">'+
      '<div class="lbl">'+t('كلمة النهارده')+'</div>'+
      '<div><div dir="ltr" style="text-align:right;font-size:17px;font-weight:800;color:#FBF5E6;line-height:1.2">'+esc(wd?wd.de:'')+'</div>'+
      '<div class="cap">'+esc(wd?wd.ar:'')+'</div></div>'+
      '<div class="cap" style="color:#C9AE73">'+t('شوف النهارده')+'</div>'+
    '</div>'+
    '<div class="card big tap" data-go="#/review">'+
      '<div class="lbl">'+t('المراجعة')+'</div>'+
      '<div><div class="vbig">'+due+'</div>'+
      '<div class="cap">'+t('كلمة مستنية تراجعها')+'</div></div>'+
      '<div class="cap" style="color:#C9AE73">'+t('ابدأ المراجعة')+'</div>'+
    '</div>'+
  '</div>';

  /* الخطة اليومية — كارت كبير */
  var pi = planInfo();
  if(pi){
    h += '<div class="card tap" data-go="#/plan" style="margin-top:10px;padding:15px">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
        '<div class="grow"><div class="lbl">'+t('الخطة اليومية')+'</div>'+
        '<div style="font-size:14px;font-weight:700;color:#F4EDDD;margin-top:5px">'+t('النهارده')+': '+pi.perDay+' '+t('درس')+'</div>'+
        '<div class="cap">'+t('فاضل')+' '+pi.left+' '+t('درس')+' · '+pi.studyDays+' '+t('يوم')+'</div></div>'+
        '<div style="color:#C9AE73;font-size:17px">›</div></div></div>';
  } else {
    h += '<div class="card tap" data-go="#/plan" style="margin-top:10px;padding:15px">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
        '<div class="grow"><div class="lbl">'+t('الخطة اليومية')+'</div>'+
        '<div class="cap" style="margin-top:5px">'+t('حدد هدفك واعرف كل يوم تذاكر كام')+'</div></div>'+
        '<div style="color:#C9AE73;font-size:17px">›</div></div></div>';
  }

  return shell(h, 'home');
}

/* ---------- النهارده: كلمة اليوم + سؤال اليوم + موقف ---------- */
function viewToday(){
  var h = header('النهارده', 'حاجات صغيرة كل يوم', '#/home');
  var wd = wordOfDay();
  if(wd){
    h += '<div class="sec"><h2>كلمة النهارده</h2><span>بتتغير كل يوم</span></div>'+
      '<div class="card"><div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
        '<div class="grow"><div class="de" style="font-size:15px;font-weight:700;color:#FBF5E6">'+esc(wd.de)+'</div>'+
        '<div style="font-size:12.5px;color:#C3CEDF;margin-top:4px">'+esc(wd.ar)+'</div>'+
        '<div class="small" style="margin-top:3px">'+esc(wd.pr||'')+'</div></div>'+
        '<div class="tap" data-act="say" data-t="'+esc(wd.de)+'" style="color:#C9AE73;padding:8px">'+I.sound+'</div>'+
      '</div></div>';
  }
  var dq = todayQuestion(), ds = dailyState();
  if(dq){
    h += '<div class="sec"><h2>سؤال النهارده</h2><span>سؤال واحد كل يوم</span></div>'+
      '<div class="card'+(ds?'':' gold')+'"><div class="small">'+esc(dq.lv)+' · الدرس '+esc(String(dq.n))+'</div>'+
      '<div style="font-size:13px;color:#FBF5E6;margin-top:6px;line-height:1.8">'+esc(dq.q.q)+'</div>';
    if(!ds){
      for(var di=0; di<dq.q.o.length; di++){
        h += '<div class="opt tap" data-act="dailyans" data-i="'+di+'">'+
          '<div class="n">'+(di+1)+'</div><div class="grow" style="font-size:12.5px;color:#EDE4CE">'+esc(dq.q.o[di])+'</div></div>';
      }
    } else {
      h += '<div class="small" style="margin-top:9px;color:'+(ds.ok?'#8FE3C0':'#F0B4B4')+'">'+
        (ds.ok ? 'إجابة صح ✓ — تعالى تانى بكرة' : 'الإجابة الصح: '+esc(dq.q.o[dq.q.a]))+'</div>';
    }
    h += '</div>';
  }
  var s2 = window.DATA.sit.situations[(new Date().getDate()-1) % window.DATA.sit.situations.length];
  h += '<div class="sec"><h2>موقف النهارده</h2><span>من مواقف الشغل</span></div>'+
    '<div class="card tap" data-go="#/situation/'+s2.n+'">'+
    '<div style="font-size:13px;color:#F4EDDD;font-weight:700">'+esc(s2.t_ar)+'</div>'+
    '<div class="de" style="font-size:12px;color:#C3CEDF;margin-top:5px">'+esc(s2.s_de)+'</div>'+
    '<div class="small" style="margin-top:5px">اضغط تجاوب وتشوف الصح</div></div>';
  return shell(h,'home');
}

/* ---------- 3. المستويات ---------- */
var LEVEL_SKIN = {
  A1:'background:-webkit-linear-gradient(160deg,rgba(91,141,239,.30),rgba(10,27,61,.92));background:linear-gradient(160deg,rgba(91,141,239,.30),rgba(10,27,61,.92));border-color:rgba(91,141,239,.42)',
  A2:'background:-webkit-linear-gradient(160deg,rgba(61,214,140,.28),rgba(8,40,34,.92));background:linear-gradient(160deg,rgba(61,214,140,.28),rgba(8,40,34,.92));border-color:rgba(61,214,140,.40)',
  B1:'background:-webkit-linear-gradient(160deg,rgba(150,110,240,.30),rgba(26,18,54,.92));background:linear-gradient(160deg,rgba(150,110,240,.30),rgba(26,18,54,.92));border-color:rgba(150,110,240,.42)',
  B2:'background:-webkit-linear-gradient(160deg,rgba(232,178,74,.30),rgba(46,35,18,.92));background:linear-gradient(160deg,rgba(232,178,74,.30),rgba(46,35,18,.92));border-color:rgba(232,178,74,.46)'
};
function viewLevels(){
  var h = header('الدروس','80 درس من A1 لحد B2، وامتحان فى آخر كل مستوى');
  var L = window.DATA.levels;
  for(var i=0;i<L.length;i++){
    var lv=L[i].level, dn=doneCount(lv), tt=levelTotal(lv);
    var open = (i===0) || doneCount(L[i-1].level)>=(levelTotal(L[i-1].level)*0.6);
    var pct = Math.round(dn*100/Math.max(1,tt));
    h += '<div class="card'+(lv===currentLevel()?' gold':'')+'" style="'+((S.theme && S.theme!=='navy')?'':(LEVEL_SKIN[lv]||''))+'">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
        '<div class="grow"><div style="font-size:15px;font-weight:700;color:#FBF5E6">'+lv+'</div>'+
        '<div class="small">'+dn+' من '+tt+' دروس</div></div>'+
        '<div class="chip">'+pct+'%</div></div>'+
      '<div class="bar" style="margin-top:9px"><i style="width:'+pct+'%"></i></div>'+
      (open?'<div style="margin-top:10px"><div class="btn ghost tap" data-go="#/level/'+lv+'">افتح '+lv+'</div></div>':
            '<div class="small" style="margin-top:9px">بيتفتح لما تخلص 60% من اللى قبله</div>')+
    '</div>';
  }
  h += '<div class="sec"><h2>مواقف الشغل</h2><span>'+window.DATA.sit.situations.length+' موقف</span></div>'+
    '<div class="card tap" data-go="#/situations"><div style="font-size:13px;color:#F4EDDD">مواقف من الوردية بالألمانى</div>'+
    '<div class="small" style="margin-top:4px">كل موقف: الجملة، النطق، و4 إجابات</div></div>';
  return shell(h,'levels');
}

function viewLevel(lv){
  var d = levelData(lv);
  if(!d) return shell(header('مش موجود','',  '#/levels'),'levels');
  var h = header('مستوى '+lv, d.lessons.length+' درس', '#/levels');
  for(var i=0;i<d.lessons.length;i++){
    var L=d.lessons[i], dn=isDone(lv,L.n);
    h += '<div class="card tap" data-go="#/lesson/'+lv+'/'+L.n+'">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
        '<div class="tick'+(dn?' on':'')+'">'+(dn?I.check:'')+'</div>'+
        '<div class="grow"><div style="font-size:12.5px;color:#F4EDDD;font-weight:700">'+L.n+'. '+esc(L.t_ar)+'</div>'+
        '<div class="small de" style="margin-top:2px">'+esc(L.t_de)+'</div></div>'+
      '</div></div>';
  }
  return shell(h,'levels');
}
