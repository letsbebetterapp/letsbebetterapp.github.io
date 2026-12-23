/* ألمانى للممرضين — التطبيق */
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
    packStore:null, packMeta:null, packBadge:0, updateAvail:null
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
  return '<div class="scroll">'+body+'</div>'+(noNav?'':nav(active));
}
function header(title, sub, backTo){
  return '<div class="hdr">'+
    (backTo?'<div class="back tap" data-go="'+backTo+'">›</div>':'')+
    '<div class="t"><h1>'+esc(title)+'</h1>'+(sub?'<div class="sub">'+esc(sub)+'</div>':'')+'</div>'+
  '</div>';
}

/* ---------- 0. التسجيل — أول مرة بس ---------- */
function viewLogin(){
  var mode = window.__authMode || 'signup';
  var isIn = (mode === 'signin');
  return '<div class="scroll" style="display:-webkit-flex;display:flex;-webkit-flex-direction:column;flex-direction:column">'+
    '<div style="margin-top:18px">'+
      '<div class="logo">DE</div>'+
      '<div class="center" style="margin-top:12px"><div style="font-size:21px;font-weight:700;color:#FBF5E6">ألمانى للممرضين</div>'+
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
      '<div class="small center" style="margin-top:10px">الإيميل بيخلّى تقدمك يفتح على أى موبايل. لو سيبته فاضى، البرنامج هيشتغل على الموبايل بس.</div>'+
    '</div>'+
    '<div class="center" style="margin-top:auto;padding:14px 0 16px"><div class="credit">صُنع بكل فخر بواسطة أحمد عزت</div></div>'+
  '</div>';
}

/* ---------- 1. صفحة الترحيب ---------- */
function viewWelcome(){
  return '<div class="welcome">'+
    '<div class="wtop">'+
      '<div class="wlogo">DE</div>'+
      '<div class="wline"></div>'+
      '<div class="wname">ألمانى للممرضين</div>'+
      '<div class="wsub">DEUTSCH FÜR PFLEGE</div>'+
      '<div class="wtag">من التمريض فى مصر<br>لشغل فى ألمانيا</div>'+
      '<div class="wchips"><span>A1</span><span>A2</span><span>B1</span><span>B2</span></div>'+
    '</div>'+
    '<div class="wbottom">'+
      '<div class="wbtn tap" data-act="start">ابدأ<span class="warw">›</span></div>'+
      '<div class="center" style="margin-top:14px"><div class="tap" data-act="shareweb" style="display:inline-block;font-size:12px;color:#C9AE73;border:1px solid rgba(212,175,55,.4);border-radius:12px;padding:8px 14px">شارك نسخة الويب</div></div>'+
      '<div class="wcredit">صُنع بكل فخر بواسطة أحمد عزت</div>'+
    '</div>'+
  '</div>';
}

/* ---------- 2. الرئيسية ---------- */
function viewHome(){
  var lv = currentLevel();
  var d = levelData(lv);
  var nl = nextLesson(lv);
  var pct = Math.round(totalDone()*100/Math.max(1,totalLessons()));
  var m = window.DATA.meta.money;
  var nm = (S.name || '').replace(/^\s+|\s+$/g, '');
  var h = header(nm ? ('أهلاً '+nm.split(' ')[0]) : 'أهلاً بيك', 'ألمانى للممرضين · مستوى '+lv);
  h += '<div style="margin:-2px 0 4px">'+syncChipHtml()+'</div>';
  h += '<div class="card gold">'+
    '<div class="label">الدرس الجاى</div>'+
    '<div style="font-size:15px;font-weight:700;color:#FBF5E6;margin-top:4px">'+esc(lv)+' · الدرس '+nl.n+' — '+esc(nl.t_ar)+'</div>'+
    '<div class="de" style="font-size:13px;color:#C3CEDF;margin-top:6px">'+esc(nl.s_de)+'</div>'+
    '<div style="margin-top:10px"><div class="btn tap" data-go="#/lesson/'+lv+'/'+nl.n+'">كمّل الدرس</div></div>'+
  '</div>';
  h += '<div class="sec"><h2>الطريق</h2><span>'+totalDone()+' من '+totalLessons()+'</span></div>'+
    '<div class="card"><div class="bar"><i style="width:'+pct+'%"></i></div>'+
    '<div style="display:-webkit-flex;display:flex;margin-top:10px">'+
      '<div class="grow"><div class="small">المستوى الحالى</div><div style="font-size:13px;color:#F3DA95">'+lv+'</div></div>'+
      '<div class="grow"><div class="small">مواقف الشغل</div><div style="font-size:13px;color:#F3DA95">'+window.DATA.sit.situations.length+'</div></div>'+
      '<div class="grow"><div class="small">أوراق السفر</div><div style="font-size:13px;color:#F3DA95">'+window.DATA.meta.travel.docs.length+'</div></div>'+
    '</div></div>';
  /* خطة النهارده */
  var pi = planInfo();
  h += '<div class="sec"><h2>خطة النهارده</h2><span>'+(pi?('فاضل '+pi.days+' يوم'):'حدد هدفك')+'</span></div>';
  if(pi){
    h += '<div class="card"><div style="font-size:13px;color:#F4EDDD">النهارده: '+pi.perDay+' درس من '+esc(pi.lv)+'</div>'+
      '<div class="small" style="margin-top:6px">هدفك تخلّص قبل '+arDate(pi.target)+' · فاضل '+pi.left+' درس</div>';
    for(var ti=0; ti<pi.todays.length; ti++){
      var TL = pi.todays[ti];
      h += '<div class="row tap" data-go="#/lesson/'+esc(pi.lv)+'/'+TL.n+'" style="margin-top:8px">'+
        '<div class="tick">'+(ti+1)+'</div>'+
        '<div class="grow"><div style="font-size:12px;color:#F4EDDD">'+esc(TL.t_ar)+'</div>'+
        '<div class="small de">'+esc(TL.t_de)+'</div></div></div>';
    }
    h += '<div style="margin-top:10px"><div class="btn ghost tap" data-go="#/plan">افتح الخطة</div></div></div>';
  } else {
    h += '<div class="card tap" data-go="#/plan"><div style="font-size:13px;color:#F4EDDD">اختار تخلّص '+esc(lv)+' إمتى</div>'+
      '<div class="small" style="margin-top:4px">والبرنامج هيقسم الدروس عليك يوم بيوم</div></div>';
  }

  /* السلسلة */
  var st = S.streak || {cur:0, best:0};
  h += '<div class="sec"><h2>سلسلة الأيام</h2><span>أحسن سلسلة: '+st.best+'</span></div>'+
    '<div class="card"><div style="display:-webkit-flex;display:flex;-webkit-align-items:baseline;align-items:baseline">'+
      '<div class="big">'+st.cur+'</div><div style="color:#C9AE73;font-size:12px;margin-right:6px">يوم ورا بعض</div>'+
      '<div class="grow"></div><div class="small">'+(st.last===dayKey()?'النهارده اتحسب ✓':'لسه النهارده')+'</div></div>'+
      '<div class="small" style="margin-top:6px">كل يوم تخلّص فيه درس أو تجاوب سؤال بيتحسب</div></div>';

  /* سؤال النهارده */
  var dq = todayQuestion(), ds = dailyState();
  if(dq){
    h += '<div class="sec"><h2>سؤال النهارده</h2><span>سؤال واحد كل يوم</span></div>'+
      '<div class="card'+(ds?'':' gold')+'">'+
      '<div class="small">'+esc(dq.lv)+' · الدرس '+esc(String(dq.n))+'</div>'+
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

  /* كلمة النهارده */
  var wd = wordOfDay();
  if(wd){
    h += '<div class="sec"><h2>كلمة النهارده</h2><span>بتتغير كل يوم</span></div>'+
      '<div class="card"><div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
        '<div class="grow"><div class="de" style="font-size:15px;font-weight:700;color:#FBF5E6">'+esc(wd.de)+'</div>'+
        '<div style="font-size:12.5px;color:#C3CEDF;margin-top:4px">'+esc(wd.ar)+'</div>'+
        '<div class="small" style="margin-top:3px">'+esc(wd.pr||'')+'</div></div>'+
        '<div class="tap" data-act="say" data-t="'+esc(wd.de)+'" style="color:#C9AE73;padding:8px">'+I.sound+'</div>'+
      '</div><div class="small" style="margin-top:6px">من '+esc(wd.lv)+' · الدرس '+esc(String(wd.n))+'</div></div>';
  }

  /* اختصارات */
  h += '<div style="display:-webkit-flex;display:flex;gap:10px;margin-top:12px">'+
    '<div class="btn ghost tap" style="height:42px;font-size:12px" data-go="#/review">مراجعة الغلط ('+flashCount()+')</div>'+
    '<div class="btn ghost tap" style="height:42px;font-size:12px" data-go="#/search">بحث</div>'+
  '</div>'+
  '<div style="display:-webkit-flex;display:flex;gap:10px;margin-top:10px">'+
    '<div class="btn ghost tap" style="height:42px;font-size:12px" data-go="#/stats">إحصائياتى</div>'+
    '<div class="btn ghost tap" style="height:42px;font-size:12px" data-act="examstart" data-lv="'+esc(lv)+'">امتحان '+esc(lv)+'</div>'+
  '</div>'+
  '<div style="display:-webkit-flex;display:flex;gap:10px;margin-top:10px">'+
    '<div class="btn ghost tap" style="height:42px;font-size:12px" data-go="#/dialogues">حوارات الوردية</div>'+
    '<div class="btn ghost tap" style="height:42px;font-size:12px" data-go="#/phrases">جمل جاهزة</div>'+
  '</div>'+
  '<div style="display:-webkit-flex;display:flex;gap:10px;margin-top:10px">'+
    '<div class="btn ghost tap" style="height:42px;font-size:12px" data-go="#/writing">اكتب بالألمانى</div>'+
    '<div class="btn ghost tap" style="height:42px;font-size:12px" data-go="#/shifts">وردياتى</div>'+
  '</div>';

  h += '<div class="sec"><h2>موقف النهارده</h2><span>من مواقف الشغل</span></div>';
  var s = window.DATA.sit.situations[(new Date().getDate()-1) % window.DATA.sit.situations.length];
  h += '<div class="card tap" data-go="#/situation/'+s.n+'">'+
    '<div style="font-size:13px;color:#F4EDDD;font-weight:700">'+esc(s.t_ar)+'</div>'+
    '<div class="de" style="font-size:12px;color:#C3CEDF;margin-top:5px">'+esc(s.s_de)+'</div>'+
    '<div class="small" style="margin-top:5px">اضغط تجاوب وتشوف الصح</div></div>';
  h += '<div class="sec"><h2>الفلوس</h2><span>تقديرى</span></div>'+
    '<div class="card"><div style="display:-webkit-flex;display:flex;-webkit-align-items:baseline;align-items:baseline">'+
      '<div style="font-size:19px;font-weight:700;color:#F3DA95">'+egp(m.total_egp)+' ج.م</div>'+
      '<div style="font-size:11px;color:#8FA0BC;margin-right:8px">≈ '+egp(m.total_eur)+' يورو</div></div>'+
      '<div class="small" style="margin-top:6px">الحساب المقفول لوحده '+egp(m.items[0].egp)+' ج.م</div>'+
      '<div style="margin-top:8px"><div class="btn ghost tap" data-go="#/money">افتح الفلوس</div></div></div>';
  return shell(h, 'home');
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
