/* PFLEGE — الإضافات: تحديد المستوى، الخطة اليومية، امتحان المستوى، كلمة اليوم، الإحصائيات */
'use strict';

/* ============ أدوات ============ */
function fPad2(n){ return n<10?'0'+n:''+n; }
function dkey(d){
  d = d || new Date();
  return d.getFullYear()+'-'+fPad2(d.getMonth()+1)+'-'+fPad2(d.getDate());
}
function parseDay(s){
  var p = String(s||'').split('-');
  if(p.length!==3) return null;
  return new Date(parseInt(p[0],10), parseInt(p[1],10)-1, parseInt(p[2],10));
}
function daysBetween(a, b){
  var d1 = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
  var d2 = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime();
  return Math.round((d2-d1)/86400000);
}
function arDate(d){
  var M = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  return d.getDate()+' '+M[d.getMonth()];
}
function shuffle(a){
  for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; }
  return a;
}

/* ============ تتبّع الوقت والإجابات ============ */
function trackTime(sec){
  try{
    if(!S.time) S.time = {};
    var k = dkey();
    S.time[k] = (S.time[k]||0) + (sec||10);
    save();
  }catch(e){}
}
function noteAnswer(ok){
  try{
    if(!S.ans) S.ans = {r:0,w:0};
    if(ok) S.ans.r = (S.ans.r||0)+1; else S.ans.w = (S.ans.w||0)+1;
    save();
  }catch(e){}
}
function minutesOn(k){
  var t = (S.time && S.time[k]) || 0;
  return Math.round(t/60);
}
function weekKeys(){
  var out = [], now = new Date();
  for(var i=6;i>=0;i--){
    var d = new Date(now.getFullYear(), now.getMonth(), now.getDate()-i);
    out.push({k:dkey(d), d:d});
  }
  return out;
}
function accuracyPct(){
  var a = S.ans || {r:0,w:0};
  var tot = (a.r||0)+(a.w||0);
  if(!tot) return null;
  return Math.round((a.r||0)*100/tot);
}
function worstCards(n){
  var arr = [];
  for(var k in (S.flash||{})) arr.push(S.flash[k]);
  arr.sort(function(a,b){ return (b.miss||0)-(a.miss||0) || (b.right||0)-(a.right||0); });
  return arr.slice(0, n||5);
}

/* ============ كلمة اليوم ============ */
function wordPool(){
  if(window.__wpool) return window.__wpool;
  var out = [], L = window.DATA.levels;
  for(var i=0;i<L.length;i++){
    for(var j=0;j<L[i].lessons.length;j++){
      var les = L[i].lessons[j], ws = les.w || [];
      for(var k=0;k<ws.length;k++){
        out.push({de:ws[k].de, ar:ws[k].ar, pr:ws[k].pr, lv:L[i].level, n:les.n});
      }
    }
  }
  window.__wpool = out;
  return out;
}
function wordOfDay(){
  var pool = wordPool();
  if(!pool.length) return null;
  var now = new Date();
  var day = Math.floor((now.getTime() - now.getHours()*3600000 - now.getMinutes()*60000)/86400000);
  return pool[Math.abs(day) % pool.length];
}

/* ============ تحديد المستوى ============ */
var PLACE_LEVELS = ['A1','A2','B1','B2'];

function questionsOfLevel(lv){
  var d = levelData(lv), out = [];
  if(!d) return out;
  for(var i=0;i<d.lessons.length;i++){
    var L = d.lessons[i], qs = L.q || [];
    for(var j=0;j<qs.length;j++){
      out.push({lv:lv, n:L.n, qi:j, q:qs[j]});
    }
  }
  return out;
}

function placeStart(){
  window.__place = {li:0, asked:0, ok:0, pool: shuffle(questionsOfLevel('A1')).slice(0,3), i:0, sel:-1, done:false, level:'A1', history:[]};
  go('#/placement');
  render();
}
function placeState(){
  if(!window.__place) placeStart();
  return window.__place;
}
function placeAnswer(k){
  var p = placeState();
  if(p.sel>=0) return;
  var cur = p.pool[p.i];
  if(!cur) return;
  p.sel = k;
  p.asked++;
  var right = (k === cur.q.a);
  if(right){ p.ok++; sfx('correct'); buzz('light'); } else { sfx('wrong'); buzz('heavy'); }
  noteAnswer(right);
  p.history.push({lv:cur.lv, right:right});
  render();
}
function placeNext(){
  var p = placeState();
  if(p.sel<0) return;
  if(p.i+1 < p.pool.length){
    p.i++; p.sel=-1; render(); return;
  }
  /* خلص مجموعة المستوى ده */
  var need = Math.ceil(p.pool.length/2);
  var passed = (p.ok >= need);
  if(passed && p.li < PLACE_LEVELS.length-1){
    p.level = PLACE_LEVELS[p.li+1];
    p.li++;
    p.ok = 0; p.asked = 0;
    p.pool = shuffle(questionsOfLevel(PLACE_LEVELS[p.li])).slice(0,3);
    p.i = 0; p.sel = -1;
    render(); return;
  }
  /* النتيجة */
  p.done = true;
  if(!passed && p.li===0) p.level = 'A1';
  if(!passed) p.level = PLACE_LEVELS[p.li];
  S.place = {lv:p.level, date:dkey(), asked:p.asked, ok:p.ok};
  touch('progress');
  save();
  render();
}

function viewPlacement(){
  var p = placeState();
  var h = header('تحديد المستوى', '١٢ سؤال بيحددوا تبدأ منين', '#/me');

  if(p.done){
    h += '<div class="card gold"><div class="label">مستواك</div>'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:baseline;align-items:baseline;margin-top:4px">'+
        '<div class="big">'+esc(p.level)+'</div>'+
        '<div style="color:#C9AE73;font-size:12px;margin-right:8px">هتبدأ من هنا</div></div>'+
      '<div class="small" style="margin-top:8px">جاوبت صح '+p.ok+' من '+p.asked+' فى آخر مستوى</div>'+
      '<div style="margin-top:12px"><div class="btn tap" data-go="#/level/'+esc(p.level)+'">افتح دروس '+esc(p.level)+'</div></div>'+
    '</div>'+
    '<div class="card" style="margin-top:12px"><div class="small" style="line-height:1.9">تقدر تعيد الاختبار فى أى وقت من الإعدادات. النتيجة مش بتلغى أى تقدم انت عملته.</div>'+
    '<div style="margin-top:10px"><div class="btn ghost tap" data-act="placerestart">أعد الاختبار</div></div></div>';
    return shell(h,'me');
  }

  var cur = p.pool[p.i];
  if(!cur) return shell(header('تحديد المستوى','','#/me'),'me');
  h += '<div class="card"><div class="small">'+esc(cur.lv)+' · سؤال '+(p.asked+1)+'</div>'+
    '<div style="font-size:13.5px;color:#FBF5E6;margin-top:8px;line-height:1.85">'+esc(cur.q.q)+'</div>'+
    '<div class="bar" style="margin-top:12px"><i style="width:'+Math.round((p.asked)*100/Math.max(1,p.asked+3))+'%"></i></div></div>';
  for(var k=0;k<cur.q.o.length;k++){
    var cls = 'opt tap';
    if(p.sel===k) cls += (k===cur.q.a?' ok':' no');
    else if(p.sel>=0 && k===cur.q.a) cls += ' ok';
    h += '<div class="'+cls+'" data-act="placeans" data-i="'+k+'">'+
      '<div class="n">'+(k+1)+'</div><div class="grow" style="font-size:12.5px;color:#EDE4CE">'+esc(cur.q.o[k])+'</div></div>';
  }
  if(p.sel>=0){
    h += '<div style="margin-top:12px"><div class="btn tap" data-act="placenext">'+
      (p.i+1<p.pool.length?'السؤال اللى بعده':'شوف نتيجتك')+'</div></div>';
  }
  return shell(h,'me');
}

/* ============ الخطة اليومية ============ */
function planInfo(){
  var pl = S.plan;
  if(!pl || !pl.date) return null;
  var lv = pl.lv || currentLevel();
  var d = levelData(lv);
  if(!d) return null;
  var target = parseDay(pl.date);
  if(!target) return null;
  var today = new Date();
  var days = Math.max(1, daysBetween(today, target));
  var studyDays = (typeof studyDaysLeft === 'function') ? studyDaysLeft(target) : days;
  var remaining = [];
  for(var i=0;i<d.lessons.length;i++){ if(!isDone(lv, d.lessons[i].n)) remaining.push(d.lessons[i]); }
  var perDay = Math.max(1, Math.ceil(remaining.length/studyDays));
  var todays = remaining.slice(0, perDay);
  return {lv:lv, target:target, days:days, studyDays:studyDays, remaining:remaining, perDay:perDay, todays:todays,
          doneInLevel:doneCount(lv), total:levelTotal(lv), left:remaining.length};
}
function planSet(dateStr){
  if(!dateStr) return;
  var d = parseDay(dateStr);
  if(!d) return;
  if(daysBetween(new Date(), d) < 1){ toast('اختار تاريخ بعد النهارده'); return; }
  S.plan = {lv: currentLevel(), date: dateStr};
  touch('progress'); save(); render();
  toast('الخطة اتظبطت — كل يوم '+planInfo().perDay+' درس');
}
function viewPlan(){
  var h = header('الخطة اليومية', 'حدد تخلص المستوى إمتى', '#/home');
  var pi = planInfo();
  var lv = currentLevel();
  if(pi){
    h += '<div class="card gold"><div class="label">هدفك</div>'+
      '<div style="font-size:15px;font-weight:700;color:#FBF5E6;margin-top:4px">تخلّص '+esc(pi.lv)+' قبل '+arDate(pi.target)+'</div>'+
      '<div class="small" style="margin-top:6px">فاضل '+pi.left+' درس على '+pi.studyDays+' يوم متاح (من '+pi.days+') — يعنى '+pi.perDay+' درس فى اليوم</div>'+
      '<div class="bar" style="margin-top:10px"><i style="width:'+Math.round(pi.doneInLevel*100/Math.max(1,pi.total))+'%"></i></div>'+
      '<div class="small" style="margin-top:6px">'+pi.doneInLevel+' من '+pi.total+' دروس خلصت</div></div>';
    h += '<div class="sec"><h2>مهام النهارده</h2><span>'+pi.todays.length+' درس</span></div>';
    if(!pi.todays.length){
      h += '<div class="card"><div class="small">خلصت المستوى ده كله — اختار مستوى جديد من الدروس</div></div>';
    }
    for(var i=0;i<pi.todays.length;i++){
      var L = pi.todays[i];
      h += '<div class="card tap" data-go="#/lesson/'+esc(pi.lv)+'/'+L.n+'">'+
        '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
          '<div class="tick">'+(i+1)+'</div>'+
          '<div class="grow"><div style="font-size:12.5px;color:#F4EDDD;font-weight:700">'+esc(L.t_ar)+'</div>'+
          '<div class="small de" style="margin-top:2px">'+esc(L.t_de)+'</div></div></div></div>';
    }
    h += '<div class="card" style="margin-top:12px"><div class="small">+ مراجعة الكروت اللى غلطت فيها ('+flashCount()+')</div>'+
      '<div style="margin-top:10px"><div class="btn ghost tap" data-go="#/review">افتح المراجعة</div></div></div>';
  } else {
    h += '<div class="card"><div class="small" style="line-height:1.9">اختار التاريخ اللى عايز تخلّص فيه '+esc(lv)+'، والبرنامج هيقسم الدروس عليك يوم بيوم.</div></div>';
  }
  h += '<div class="sec"><h2>التاريخ</h2><span>لسه '+esc(lv)+'</span></div>'+
    '<div class="card"><input class="inp" id="planDate" type="date" dir="ltr" style="text-align:right" value="'+esc((S.plan&&S.plan.date)||'')+'">'+
    '<div style="margin-top:12px"><div class="btn tap" data-act="plansave">احفظ الخطة</div></div>'+
    (S.plan?'<div style="margin-top:9px"><div class="btn ghost tap" data-act="planclear">شيل الخطة</div></div>':'')+
    '</div>';
  return shell(h,'home');
}

/* ============ امتحان المستوى ============ */
function examStart(lv){
  lv = lv || currentLevel();
  var pool = shuffle(questionsOfLevel(lv).slice(0));
  var qs = pool.slice(0, Math.min(20, pool.length));
  if(!qs.length){ toast('مفيش أسئلة فى المستوى ده'); return; }
  window.__exam = {lv:lv, qs:qs, i:0, sel:-1, ok:0, done:false};
  go('#/exam');
  render();
}
function examState(){ return window.__exam || null; }
function examAnswer(k){
  var e = examState(); if(!e || e.sel>=0) return;
  var cur = e.qs[e.i]; if(!cur) return;
  e.sel = k;
  var right = (k === cur.q.a);
  if(right){ e.ok++; sfx('correct'); buzz('light'); } else { sfx('wrong'); buzz('heavy'); }
  noteAnswer(right);
  render();
}
function examNext(){
  var e = examState(); if(!e || e.sel<0) return;
  if(e.i+1 < e.qs.length){ e.i++; e.sel=-1; render(); return; }
  e.done = true;
  var pct = Math.round(e.ok*100/Math.max(1,e.qs.length));
  var passed = pct >= 70;
  if(!S.exams) S.exams = {};
  S.exams[e.lv] = {ok:e.ok, total:e.qs.length, pct:pct, passed:passed, date:dkey()};
  touch('progress'); bumpStreak(); save();
  if(passed){ sfx('done'); buzz('light'); }
  render();
}
function viewExam(){
  var e = examState();
  if(!e){ return shell(header('امتحان المستوى','','#/levels'),'levels'); }
  if(e.done) return viewExamRes();
  var h = header('امتحان '+e.lv, 'سؤال '+(e.i+1)+' من '+e.qs.length, '#/levels');
  var cur = e.qs[e.i];
  h += '<div class="card"><div class="small">'+esc(cur.lv)+' · الدرس '+esc(String(cur.n))+'</div>'+
    '<div style="font-size:13.5px;color:#FBF5E6;margin-top:8px;line-height:1.85">'+esc(cur.q.q)+'</div>'+
    '<div class="bar" style="margin-top:12px"><i style="width:'+Math.round(e.i*100/Math.max(1,e.qs.length))+'%"></i></div></div>';
  for(var k=0;k<cur.q.o.length;k++){
    var cls='opt tap';
    if(e.sel===k) cls += (k===cur.q.a?' ok':' no');
    else if(e.sel>=0 && k===cur.q.a) cls += ' ok';
    h += '<div class="'+cls+'" data-act="examans" data-i="'+k+'">'+
      '<div class="n">'+(k+1)+'</div><div class="grow" style="font-size:12.5px;color:#EDE4CE">'+esc(cur.q.o[k])+'</div></div>';
  }
  if(e.sel>=0){
    h += '<div style="margin-top:12px"><div class="btn tap" data-act="examnext">'+
      (e.i+1<e.qs.length?'السؤال اللى بعده':'سلّم الامتحان')+'</div></div>';
  }
  return shell(h,'levels');
}
function viewExamRes(){
  var e = examState();
  if(!e || !e.done) return shell(header('النتيجة','','#/levels'),'levels');
  var pct = Math.round(e.ok*100/Math.max(1,e.qs.length));
  var passed = pct>=70;
  var h = header('نتيجة الامتحان', e.lv+' · '+e.qs.length+' سؤال', '#/levels');
  h += '<div class="card '+(passed?'gold':'')+'"><div class="label">'+(passed?'نجحت':'لسه محتاج مراجعة')+'</div>'+
    '<div style="display:-webkit-flex;display:flex;-webkit-align-items:baseline;align-items:baseline;margin-top:4px">'+
      '<div class="big">'+pct+'%</div><div style="color:#C9AE73;font-size:12px;margin-right:8px">'+e.ok+' من '+e.qs.length+'</div></div>'+
    '<div class="bar" style="margin-top:10px"><i style="width:'+pct+'%"></i></div>'+
    '<div class="small" style="margin-top:8px">'+(passed?'عدّيت الـ70% — المستوى ده اتقفل باسمك':'النجاح من 70% — راجع الغلط وجرب تانى')+'</div></div>';
  h += '<div id="examCard" style="margin-top:12px"></div>';
  h += '<div style="margin-top:12px"><div class="btn tap" data-act="examshare">شارك النتيجة كصورة</div></div>'+
    '<div style="margin-top:9px"><div class="btn ghost tap" data-act="examretry">امتحان تانى</div></div>'+
    '<div style="margin-top:9px"><div class="btn ghost tap" data-go="#/levels">ارجع للدروس</div></div>';
  setTimeout(drawExamCard, 60);
  return shell(h,'levels');
}

/* كارت النتيجة — بيتشيّك كصورة ويتبعت share */
function drawExamCard(){
  try{
    var e = examState(); if(!e) return;
    var pct = Math.round(e.ok*100/Math.max(1,e.qs.length));
    var passed = pct>=70;
    var W=1080, H=1350;
    var cv = document.createElement('canvas');
    cv.width=W; cv.height=H;
    var x = cv.getContext('2d');
    var g = x.createLinearGradient(0,0,W,H);
    g.addColorStop(0,'#0B1C36'); g.addColorStop(1,'#050B16');
    x.fillStyle=g; x.fillRect(0,0,W,H);
    x.strokeStyle='rgba(212,175,55,.55)'; x.lineWidth=6;
    x.strokeRect(46,46,W-92,H-92);
    x.fillStyle='#E8B24A'; x.font='bold 46px sans-serif'; x.textAlign='center';
    x.fillText('PFLEGE', W/2, 190);
    x.fillStyle='#C9AE73'; x.font='26px sans-serif';
    x.fillText('DEUTSCH FÜR PFLEGE', W/2, 240);
    x.fillStyle='#FBF5E6'; x.font='bold 150px sans-serif';
    x.fillText(pct+'%', W/2, 520);
    x.fillStyle='#C3CEDF'; x.font='38px sans-serif';
    x.fillText('امتحان مستوى '+e.lv, W/2, 610);
    x.fillStyle=passed?'#8FE3C0':'#F0B4B4'; x.font='bold 44px sans-serif';
    x.fillText(passed?'ناجح':'محتاج مراجعة', W/2, 700);
    x.fillStyle='#8FA0BC'; x.font='32px sans-serif';
    x.fillText(e.ok+' من '+e.qs.length+' إجابة صح', W/2, 770);
    x.fillStyle='#C9AE73'; x.font='28px sans-serif';
    x.fillText(arDate(new Date()), W/2, 860);
    x.fillStyle='rgba(212,175,55,.25)'; x.fillRect(300,930,480,2);
    x.fillStyle='#C9AE73'; x.font='30px sans-serif';
    x.fillText('صُنع بكل فخر بواسطة أحمد عزت', W/2, 1010);
    var url = cv.toDataURL('image/png');
    var box = document.getElementById('examCard');
    if(box){ box.innerHTML = '<div class="card" style="padding:8px"><img src="'+url+'" style="width:100%;border-radius:12px" alt="نتيجة الامتحان"></div>'; }
    window.__examImg = url;
  }catch(err){}
}
function shareExam(){
  var url = window.__examImg;
  if(!url){ drawExamCard(); url = window.__examImg; }
  if(!url){ toast('مش قادر أعمل الصورة'); return; }
  var b64 = String(url).split(',')[1] || '';
  try{
    if(window.Android && window.Android.shareImage){
      var r = String(window.Android.shareImage(b64, 'deutsch-ergebnis.png'));
      if(r === 'ok'){ toast('الصورة جاهزة — اختار فين تبعتها'); return; }
    }
  }catch(e){}
  /* لو مش على الموبايل: تنزيل عادى */
  try{
    var a = document.createElement('a');
    a.href = url; a.download = 'deutsch-ergebnis.png';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    toast('الصورة اتنزلت');
  }catch(e){ toast('مش قادر أشارك الصورة هنا'); }
}

/* ============ الإحصائيات ============ */
function viewStats(){
  var h = header('إحصائيات الأسبوع', 'آخر ٧ أيام', '#/me');
  var wk = weekKeys(), max = 1, total = 0;
  for(var i=0;i<wk.length;i++){ var m = minutesOn(wk[i].k); if(m>max) max=m; total += m; }
  var D = ['حد','اتنين','تلات','أربع','خميس','جمعة','سبت'];
  h += '<div class="card"><div class="label">دقايق المذاكرة</div>'+
    '<div style="display:-webkit-flex;display:flex;align-items:flex-end;height:118px;margin-top:26px;gap:6px">';
  for(var j=0;j<wk.length;j++){
    var mm = minutesOn(wk[j].k);
    var hh = Math.max(4, Math.round(mm*90/Math.max(1,max)));
    h += '<div style="flex:1;text-align:center">'+
      '<div style="font-size:10px;color:#8FA0BC;margin-bottom:4px">'+(mm?mm:'')+'</div>'+
      '<div style="height:'+hh+'px;border-radius:6px;background:'+(mm?'linear-gradient(180deg,#E8B24A,#8a6a22)':'rgba(255,255,255,.08)')+'"></div>'+
      '<div style="font-size:9.5px;color:#8FA0BC;margin-top:5px">'+D[wk[j].d.getDay()]+'</div></div>';
  }
  h += '</div><div class="small" style="margin-top:10px">إجمالى '+total+' دقيقة الأسبوع ده</div></div>';

  var acc = accuracyPct();
  h += '<div class="sec"><h2>الدقة</h2><span>'+(acc===null?'لسه مفيش إجابات':'من كل إجاباتك')+'</span></div>'+
    '<div class="card">'+(acc===null?'<div class="small">جاوب أول سؤال عشان يبدأ الحساب</div>':
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:baseline;align-items:baseline">'+
      '<div class="big">'+acc+'%</div><div style="color:#C9AE73;font-size:12px;margin-right:8px">إجابات صح</div></div>'+
      '<div class="bar" style="margin-top:10px"><i style="width:'+acc+'%"></i></div>'+
      '<div class="small" style="margin-top:8px">صح '+((S.ans||{}).r||0)+' · غلط '+((S.ans||{}).w||0)+'</div>')+
    '</div>';

  var worst = worstCards(5);
  h += '<div class="sec"><h2>أكتر كلمات بتغلط فيها</h2><span>'+flashCount()+' كارت</span></div>';
  if(!worst.length){
    h += '<div class="card"><div class="small">لسه مفيش كلمات غلط — كمّل دروس وامتحانات</div></div>';
  }
  for(var z=0;z<worst.length;z++){
    var c = worst[z];
    h += '<div class="card tap" data-go="#/lesson/'+esc(c.lv)+'/'+esc(String(c.n))+'">'+
      '<div style="font-size:12.5px;color:#F4EDDD;font-weight:700">'+esc(c.q)+'</div>'+
      '<div class="small" style="margin-top:4px">'+esc(c.a)+' · غلط '+(c.miss||1)+' مرة</div></div>';
  }

  h += '<div class="sec"><h2>الامتحانات</h2><span>النتايج المحفوظة</span></div>';
  var ex = S.exams || {}, any = false;
  for(var lv in ex){
    any = true;
    var r = ex[lv];
    h += '<div class="card"><div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
      '<div class="grow"><div style="font-size:13px;color:#F4EDDD;font-weight:700">امتحان '+esc(lv)+'</div>'+
      '<div class="small">'+r.ok+' من '+r.total+' · '+(r.passed?'ناجح':'محتاج مراجعة')+'</div></div>'+
      '<div class="chip'+(r.passed?' ok':'')+'">'+r.pct+'%</div></div></div>';
  }
  if(!any) h += '<div class="card"><div class="small">لسه مفيش امتحان — جرّب امتحان '+esc(currentLevel())+'</div>'+
    '<div style="margin-top:10px"><div class="btn ghost tap" data-act="examstart" data-lv="'+esc(currentLevel())+'">ابدأ امتحان '+esc(currentLevel())+'</div></div></div>';

  return shell(h,'me');
}

/* ============ قلاب الأحداث ============ */
function featureAct(act, node){
  if(act==='placerestart'){ placeStart(); return true; }
  if(act==='placeans'){ placeAnswer(parseInt(node.getAttribute('data-i'),10)); return true; }
  if(act==='placenext'){ placeNext(); return true; }
  if(act==='plansave'){
    var el = document.getElementById('planDate');
    planSet(el ? el.value : '');
    return true;
  }
  if(act==='planclear'){ S.plan=null; touch('progress'); save(); render(); return true; }
  if(act==='examstart'){ examStart(node.getAttribute('data-lv')||null); return true; }
  if(act==='examans'){ examAnswer(parseInt(node.getAttribute('data-i'),10)); return true; }
  if(act==='examnext'){ examNext(); return true; }
  if(act==='examshare'){ shareExam(); return true; }
  if(act==='examretry'){ var e=examState(); examStart(e?e.lv:currentLevel()); return true; }
  return false;
}

/* كل ١٠ ثوانى وأنت فى درس أو امتحان بتتحسب دقيقة مذاكرة */
try{
  setInterval(function(){
    try{
      if(!S || !S.logged) return;
      if(route.name==='lesson' || route.name==='exam' || route.name==='situation' || route.name==='placement') trackTime(10);
    }catch(e){}
  }, 10000);
}catch(e){}


/* ================= كويز ٥ دقايق ================= */
function lessonDone(lv, n){
  try{
    if(typeof isDone === 'function' && isDone(lv, n)) return true;
    var arr = (S.done && S.done[lv]) || [];
    for(var i=0;i<arr.length;i++){ if(String(arr[i]) === String(n)) return true; }
  }catch(e){}
  return false;
}
/* الأسئلة بتيجى من الدروس اللى خلّصها بس — وبتتحدّث لوحدها أول ما يخلص درس جديد */
function quizAll(){
  var out = [];
  var L = window.DATA.levels;
  for(var i=0;i<L.length;i++){
    var lv = L[i].level, ls = L[i].lessons;
    for(var j=0;j<ls.length;j++){
      if(!lessonDone(lv, ls[j].n)) continue;
      var qs = ls[j].q || [];
      for(var k=0;k<qs.length;k++){
        out.push({lv:lv, n:ls[j].n, t:ls[j].t_ar, q:qs[k]});
      }
    }
  }
  return out;
}
function quizDoneLessons(){
  var c = 0, L = window.DATA.levels;
  for(var i=0;i<L.length;i++){
    var ls = L[i].lessons;
    for(var j=0;j<ls.length;j++){ if(lessonDone(L[i].level, ls[j].n)) c++; }
  }
  return c;
}
function quizState(){ return window.__quiz || null; }
function mistList(){
  try{ return (S.quizMist || []).slice(0); }catch(e){ return []; }
}
function mistRemove(qText){
  try{
    if(!S.quizMist) return;
    for(var i=S.quizMist.length-1;i>=0;i--){
      if(String(S.quizMist[i].q) === String(qText)) S.quizMist.splice(i,1);
    }
    save();
  }catch(e){}
}
function quizStart(){
  quizStartMode('all');
}
function quizStartMode(mode){
  var pool = (mode === 'mist')
    ? mistList().map(function(m){ return {lv:m.lv, n:m.n, q:{q:m.q, o:m.o, a:m.a}}; })
    : quizAll();
  if(mode === 'mist' && !pool.length){ toast('مفيش أخطاء محفوظة'); return; }
  if(!pool.length){ toast('خلّص درس الأول عشان الكويز يشتغل'); return; }
  window.__quiz = {mode: mode, qs: shuffle(pool.slice(0)).slice(0, 12), i: 0, sel: -1, ok: 0, wrong: [], left: 300, done: false, started: nowMs()};
  quizTick(true);
  go('#/quiz');
  render();
}
function quizStartOld(){
  var pool = quizAll();
  if(!pool.length){ toast('خلّص درس الأول عشان الكويز يشتغل'); return; }
  pool = shuffle(pool.slice(0));
  var n = Math.min(12, pool.length);
  window.__quiz = {qs: pool.slice(0, n), i: 0, sel: -1, ok: 0, wrong: [], left: 300, done: false, started: nowMs()};
  quizTick(true);
  go('#/quiz');
  render();
}
function quizTick(force){
  try{
    if(window.__quizTimer){ clearInterval(window.__quizTimer); window.__quizTimer = null; }
  }catch(e){}
  var st = quizState();
  if(!st || st.done) return;
  window.__quizTimer = setInterval(function(){
    var q = quizState();
    if(!q || q.done){ try{ clearInterval(window.__quizTimer); }catch(e){} return; }
    q.left = Math.max(0, q.left - 1);
    var el = document.getElementById('qtime');
    if(el) el.textContent = quizClock(q.left);
    if(q.left <= 0){ quizFinish(true); }
  }, 1000);
}
function quizClock(sec){
  var m = Math.floor(sec/60), s = sec % 60;
  return (m<10?'0':'')+m+':'+(s<10?'0':'')+s;
}
function quizAnswer(idx){
  var st = quizState();
  if(!st || st.done || st.sel >= 0) return;
  var cur = st.qs[st.i];
  if(!cur) return;
  st.sel = idx;
  if(idx === cur.q.a){
    st.ok++;
    try{ sfx('correct'); }catch(e){}
    if(st.mode === 'mist') mistRemove(cur.q.q);
  }
  else { st.wrong.push({lv:cur.lv, n:cur.n, q:cur.q.q, o:cur.q.o, a:cur.q.a}); try{ sfx('wrong'); }catch(e){} }
  render();
  setTimeout(function(){
    var s2 = quizState();
    if(!s2 || s2.done) return;
    s2.i++;
    s2.sel = -1;
    if(s2.i >= s2.qs.length){ quizFinish(false); return; }
    render();
  }, 850);
}
function quizFinish(byTime){
  var st = quizState();
  if(!st || st.done) return;
  st.done = true;
  st.byTime = !!byTime;
  try{ if(window.__quizTimer){ clearInterval(window.__quizTimer); window.__quizTimer = null; } }catch(e){}
  var total = st.qs.length, pct = Math.round(st.ok * 100 / Math.max(1, total));
  st.pct = pct;
  try{
    S.quizLast = {ok: st.ok, total: total, pct: pct, at: nowMs(), secs: 300 - st.left};
    if(!S.quizMist) S.quizMist = [];
    for(var i=0;i<st.wrong.length;i++){
      var w = st.wrong[i];
      S.quizMist.unshift({lv:w.lv, n:w.n, q:w.q, o:w.o, a:w.a, at: nowMs()});
    }
    if(S.quizMist.length > 200) S.quizMist = S.quizMist.slice(0, 200);
    if(typeof touch === 'function') touch('progress');
    save();
  }catch(e){}
  render();
}
function viewQuiz(){
  var st = quizState();
  if(!st){
    var last = S.quizLast;
    var h = header('كويز ٥ دقايق', 'أسئلة من كل المستويات · الوقت ٥ دقايق', '#/home');
    var poolN = quizAll().length, dl = quizDoneLessons(), take = Math.min(12, poolN);
    h += '<div class="card gold" style="padding:16px 15px">'+
      '<div class="label">'+t('كويز سريع')+'</div>'+
      '<div style="font-size:13px;color:#F4EDDD;margin-top:7px;line-height:1.9">'+
        (poolN
          ? (take + ' ' + t('سؤال') + ' ' + t('من') + ' ' + dl + ' ' + t('درس خلصته'))
          : t('لسه مفيش دروس خلصانة — خلّص درس الأول والكويز هيشتغل لوحده'))+
        '<br>'+t('٥ دقايق بس — والنتيجة فى الآخر')+'</div>'+
      (poolN && poolN < 12 ? '<div class="small" style="margin-top:6px">'+t('مفيش أسئلة من دروس لسه مأخدتهاش — الكويز بيكبر لوحده مع كل درس')+'</div>' : '')+
      '<div style="margin-top:13px">'+(poolN
        ? '<div class="btn tap" data-act="quizstart">'+t('ابدأ الكويز')+'</div>'
        : '<div class="btn tap" data-go="#/levels">'+t('افتح الدروس')+'</div>')+'</div></div>';
    if(last){
      h += '<div class="grid2">'+
        '<div class="card big"><div class="lbl">'+t('آخر نتيجة')+'</div>'+
          '<div><div class="vbig">'+last.pct+'%</div><div class="cap">'+last.ok+' '+t('من')+' '+last.total+'</div></div></div>'+
        '<div class="card big"><div class="lbl">'+t('أخطاء محفوظة')+'</div>'+
          '<div><div class="vbig">'+(S.quizMist?S.quizMist.length:0)+'</div><div class="cap">'+t('هتراجعها بعدين')+'</div></div></div>'+
      '</div>';
    }
    return shell(h, 'home');
  }
  if(st.done){
    var pct = st.pct || 0;
    var h2 = header('نتيجة الكويز', st.byTime ? 'خلص الوقت' : 'خلصت الأسئلة', '#/home');
    h2 += '<div class="card gold" style="padding:18px 15px;text-align:center">'+
      '<div style="font-size:44px;font-weight:800;color:'+(pct>=70?'#8FE3C0':'#F3DA95')+'">'+pct+'%</div>'+
      '<div class="small" style="margin-top:4px">'+st.ok+' '+t('صح')+' '+t('من')+' '+st.qs.length+'</div>'+
      '<div class="small" style="margin-top:6px">'+t('الوقت')+': '+quizClock(300 - st.left)+'</div></div>';
    if(st.wrong.length){
      h2 += '<div class="sec"><h2>'+t('الأخطاء')+'</h2><span>'+st.wrong.length+'</span></div>';
      for(var i=0;i<st.wrong.length && i<6;i++){
        var w = st.wrong[i];
        h2 += '<div class="card" style="padding:12px 14px">'+
          '<div class="small">'+esc(w.lv)+' · '+t('الدرس')+' '+esc(String(w.n))+'</div>'+
          '<div style="font-size:12.5px;color:#FBF5E6;margin-top:5px;line-height:1.8">'+esc(w.q)+'</div>'+
          '<div style="font-size:12px;color:#8FE3C0;margin-top:5px">'+t('الصح')+': '+esc(w.o[w.a])+'</div></div>';
      }
    } else {
      h2 += '<div class="card" style="margin-top:10px"><div class="small">'+t('مفيش ولا غلطة — تمام')+'</div></div>';
    }
    h2 += '<div class="grid2" style="margin-top:10px">'+
      '<div class="btn ghost tap" data-act="quizstart">'+t('كويز تانى')+'</div>'+
      '<div class="btn tap" data-go="#/home">'+t('ارجع للرئيسية')+'</div></div>';
    return shell(h2, 'home');
  }
  var cur = st.qs[st.i];
  var h3 = header('كويز ٥ دقايق', t('سؤال')+' '+(st.i+1)+' '+t('من')+' '+st.qs.length, '#/home');
  h3 += '<div class="card"><div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
    '<div class="grow"><div class="small">'+esc(cur.lv)+' · '+t('الدرس')+' '+esc(String(cur.n))+'</div></div>'+
    '<div id="qtime" style="font-size:15px;font-weight:800;color:#F3DA95">'+quizClock(st.left)+'</div></div>'+
    '<div class="bar" style="margin-top:10px"><i style="width:'+Math.round((300-st.left)*100/300)+'%"></i></div></div>';
  h3 += '<div class="card" style="margin-top:10px"><div style="font-size:13.5px;color:#FBF5E6;line-height:1.9">'+esc(cur.q.q)+'</div></div>';
  for(var j=0;j<cur.q.o.length;j++){
    var cls = 'opt tap';
    if(st.sel >= 0){
      if(j === cur.q.a) cls += ' ok';
      else if(j === st.sel) cls += ' no';
    }
    h3 += '<div class="'+cls+'" data-act="quizans" data-i="'+j+'"><div class="n">'+(j+1)+'</div>'+
      '<div class="grow" style="font-size:12.5px;color:#EDE4CE">'+esc(cur.q.o[j])+'</div></div>';
  }
  return shell(h3, 'home');
}

function viewMistakes(){
  var list = mistList();
  var h = header('مراجعة الأخطاء', 'الأسئلة اللى غلطت فيها فى الكويز', '#/home');
  if(!list.length){
    h += '<div class="card" style="padding:16px 15px"><div style="font-size:13px;color:#F4EDDD;line-height:1.9">'+
      t('مفيش أخطاء محفوظة — تمام')+'<br>'+t('أى غلطة فى الكويز بتيجى هنا لوحدها')+'</div>'+
      '<div style="margin-top:12px"><div class="btn tap" data-act="quizstart">'+t('ابدأ الكويز')+'</div></div></div>';
    return shell(h, 'home');
  }
  h += '<div class="card gold" style="padding:15px"><div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
    '<div class="grow"><div class="label">'+t('عندك')+' '+list.length+' '+t('سؤال غلط فيهم')+'</div>'+
    '<div class="small" style="margin-top:4px">'+t('جاوبهم صح وهيتشالوا من هنا')+'</div></div></div>'+
    '<div style="margin-top:12px"><div class="btn tap" data-act="miststart">'+t('اسألنى فيهم')+'</div></div></div>';
  for(var i=0;i<list.length && i<20;i++){
    var m = list[i];
    h += '<div class="card" style="padding:12px 14px">'+
      '<div class="small">'+esc(m.lv)+' · '+t('الدرس')+' '+esc(String(m.n))+'</div>'+
      '<div style="font-size:12.5px;color:#FBF5E6;margin-top:5px;line-height:1.8">'+esc(m.q)+'</div>'+
      '<div style="font-size:12px;color:#8FE3C0;margin-top:5px">'+t('الصح')+': '+esc(m.o[m.a])+'</div>'+
      '<div class="small tap" data-act="mistdel" data-i="'+i+'" style="margin-top:7px;color:#C9AE73">'+t('شيلها — عرفتها')+'</div></div>';
  }
  return shell(h, 'home');
}

/* ================= مفردات المستشفى ================= */
function medGroup(id){
  var G = window.MED_GROUPS || [];
  for(var i=0;i<G.length;i++){ if(G[i].id === id) return G[i]; }
  return null;
}
function medLearned(){ if(!S.med) S.med = {}; return S.med; }
function medCount(){
  var G = window.MED_GROUPS || [], n = 0;
  for(var i=0;i<G.length;i++) n += G[i].terms.length;
  return n;
}
function viewMed(){
  var G = window.MED_GROUPS || [];
  var h = header('مفردات المستشفى', medCount()+' مصطلح · من غير نت', '#/home');
  var L = medLearned(), got = 0;
  for(var k in L){ if(L[k]) got++; }
  h += '<div class="card gold" style="padding:15px"><div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
    '<div class="grow"><div class="label">'+t('حفظت')+'</div>'+
    '<div style="font-size:22px;font-weight:800;color:#F3DA95;margin-top:3px">'+got+' / '+medCount()+'</div></div>'+
    '<div class="small">'+t('دوس على الكلمة تسمعها')+'</div></div></div>';
  for(var i=0;i<G.length;i++){
    var g = G[i], done = 0;
    for(var j=0;j<g.terms.length;j++){ if(L[g.id+'|'+j]) done++; }
    h += '<div class="card tap" data-go="#/med/'+g.id+'" style="margin-top:10px;padding:14px 15px">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
      '<div class="grow"><div style="font-size:13.5px;font-weight:700;color:#FBF5E6">'+esc(g.ar)+'</div>'+
      '<div class="de" style="font-size:11.5px;color:#C3CEDF;margin-top:3px;text-align:right">'+esc(g.de)+'</div></div>'+
      '<div class="small">'+done+' / '+g.terms.length+'</div>'+
      '<div style="color:#C9AE73;margin-right:8px">›</div></div></div>';
  }
  return shell(h, 'home');
}
function viewMedGroup(id){
  var g = medGroup(id);
  if(!g) return shell(header('مش موجود', '', '#/med'), 'home');
  var L = medLearned();
  var h = header(g.ar, g.de + ' · ' + g.terms.length + ' ' + t('مصطلح'), '#/med');
  h += '<div class="drw-card" style="margin-top:4px">';
  for(var i=0;i<g.terms.length;i++){
    var w = g.terms[i], key = g.id+'|'+i, on = !!L[key];
    h += '<div class="drw-item">'+
      '<span class="drw-ic tap" data-act="say" data-t="'+esc(w.de)+'">'+I.sound+'</span>'+
      '<div class="grow" style="margin-right:8px">'+
        '<div dir="ltr" style="text-align:right;font-size:13px;font-weight:700;color:#FBF5E6">'+esc(w.de)+'</div>'+
        '<div style="font-size:11.5px;color:#C3CEDF;margin-top:2px">'+esc(w.ar)+'</div>'+
        (w.pr ? '<div class="small" style="margin-top:2px">'+esc(w.pr)+'</div>' : '')+
      '</div>'+
      '<div class="tap" data-act="meddone" data-k="'+esc(key)+'" style="font-size:11px;padding:6px 8px;border-radius:9px;'+(on?'background:rgba(143,227,192,.16);color:#8FE3C0':'background:rgba(255,255,255,.06);color:#8FA0BC')+'">'+(on?'✓':t('حفظتها'))+'</div>'+
    '</div>';
  }
  h += '</div>';
  return shell(h, 'home');
}

/* ================= القواعد ================= */
function viewGrammar(){
  var G = window.GRAMMAR || [];
  var h = header('القواعد', G.length+' قاعدة بالألمانى البسيط', '#/home');
  for(var i=0;i<G.length;i++){
    var g = G[i];
    h += '<div class="card tap" data-go="#/grammar/'+g.id+'" style="margin-top:10px;padding:14px 15px">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
      '<div class="grow"><div style="font-size:13.5px;font-weight:700;color:#FBF5E6">'+esc(g.t)+'</div>'+
      '<div class="small" style="margin-top:3px">'+esc(g.sub)+'</div></div>'+
      '<div style="color:#C9AE73;margin-right:8px">›</div></div></div>';
  }
  return shell(h, 'home');
}
function viewGrammarOne(id){
  var G = window.GRAMMAR || [], g = null;
  for(var i=0;i<G.length;i++){ if(G[i].id === id) g = G[i]; }
  if(!g) return shell(header('مش موجود', '', '#/grammar'), 'home');
  var h = header(g.t, g.sub, '#/grammar');
  h += '<div class="card" style="padding:15px">';
  for(var b=0;b<g.body.length;b++){
    h += '<div style="font-size:12.5px;color:#EDE4CE;line-height:1.95;margin-bottom:8px">'+esc(g.body[b])+'</div>';
  }
  h += '</div>';
  h += '<div class="sec"><h2>'+t('أمثلة')+'</h2><span>'+g.ex.length+'</span></div>';
  for(var e=0;e<g.ex.length;e++){
    h += '<div class="card" style="padding:12px 14px;margin-top:8px">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
      '<div class="grow"><div dir="ltr" style="text-align:right;font-size:12.5px;color:#FBF5E6;font-weight:700">'+esc(g.ex[e].de)+'</div>'+
      '<div style="font-size:11.5px;color:#C3CEDF;margin-top:4px">'+esc(g.ex[e].ar)+'</div></div>'+
      '<div class="tap" data-act="say" data-t="'+esc(g.ex[e].de)+'" style="color:#C9AE73;padding:8px">'+I.sound+'</div></div></div>';
  }
  h += '<div class="sec"><h2>'+t('جرّب نفسك')+'</h2><span>'+t('سؤال واحد')+'</span></div>';
  h += '<div class="card"><div style="font-size:12.5px;color:#FBF5E6;line-height:1.9">'+esc(g.q.q)+'</div>';
  for(var o=0;o<g.q.o.length;o++){
    h += '<div class="opt tap" data-act="gramans" data-g="'+g.id+'" data-i="'+o+'"><div class="n">'+(o+1)+'</div>'+
      '<div class="grow" style="font-size:12.5px;color:#EDE4CE">'+esc(g.q.o[o])+'</div></div>';
  }
  var st = (S.gram || {})[g.id];
  if(st) h += '<div class="small" style="margin-top:8px;color:'+(st.ok?'#8FE3C0':'#F0B4B4')+'">'+(st.ok ? t('صح ✓') : (t('الصح')+': '+esc(g.q.o[g.q.a])))+'</div>';
  h += '</div>';
  return shell(h, 'home');
}

/* ================= تدريب السمع ================= */
function viewListen(){
  var L = window.LISTEN || [];
  var h = header('تدريب السمع', L.length+' مقطع · بسرعة طبيعية', '#/home');
  for(var i=0;i<L.length;i++){
    var it = L[i], done = (S.listen || {})[it.id];
    h += '<div class="card tap" data-go="#/listen/'+it.id+'" style="margin-top:10px;padding:14px 15px">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
      '<div class="grow"><div class="small">'+esc(it.lv)+'</div>'+
      '<div style="font-size:13.5px;font-weight:700;color:#FBF5E6;margin-top:3px">'+esc(it.t)+'</div></div>'+
      (done ? '<div style="color:#8FE3C0;font-size:12px;margin-left:8px">✓</div>' : '')+
      '<div style="color:#C9AE73;margin-right:8px">›</div></div></div>';
  }
  h += '<div class="card" style="margin-top:12px"><div class="small" style="line-height:1.9">'+t('اسمع الأول من غير ما تشوف النص، وبعدين شوفه')+'</div></div>';
  return shell(h, 'home');
}
function viewListenOne(id){
  var L = window.LISTEN || [], it = null;
  for(var i=0;i<L.length;i++){ if(L[i].id === id) it = L[i]; }
  if(!it) return shell(header('مش موجود', '', '#/listen'), 'home');
  var st = (S.listen || {})[id];
  var h = header(it.t, it.lv + ' · ' + t('اسمع وجاوب'), '#/listen');
  h += '<div class="card gold" style="padding:16px">'+
    '<div style="font-size:12.5px;color:#F4EDDD;line-height:1.9">'+t('دوس اسمع. الأول بسرعة طبيعية، ولو صعب خفّف السرعة.')+'</div>'+
    '<div style="display:-webkit-flex;display:flex;gap:8px;margin-top:12px">'+
      '<div class="btn tap" style="-webkit-flex:1;flex:1" data-act="say" data-t="'+esc(it.de)+'">'+t('اسمع')+'</div>'+
      '<div class="btn ghost tap" style="-webkit-flex:0 0 84px;flex:0 0 84px" data-act="say" data-t="'+esc(it.de)+'" data-slow="1">'+t('بالراحة')+'</div>'+
    '</div></div>';
  h += '<div class="card" style="margin-top:10px"><div style="font-size:13px;color:#FBF5E6;line-height:1.9">'+esc(it.q.q)+'</div>';
  for(var o=0;o<it.q.o.length;o++){
    var cls = 'opt tap';
    if(st){ if(o === it.q.a) cls += ' ok'; else if(o === st.sel) cls += ' no'; }
    h += '<div class="'+cls+'" data-act="listenans" data-id="'+it.id+'" data-i="'+o+'"><div class="n">'+(o+1)+'</div>'+
      '<div class="grow" style="font-size:12.5px;color:#EDE4CE">'+esc(it.q.o[o])+'</div></div>';
  }
  h += '</div>';
  h += '<div class="card tap" data-act="listentext" data-id="'+it.id+'" style="margin-top:10px;padding:13px 15px">'+
    '<div class="small">'+t('شوف النص والترجمة')+'</div></div>';
  if(window.__listenText){
    h += '<div class="card" style="margin-top:10px;padding:14px">'+
      '<div dir="ltr" style="text-align:right;font-size:12.5px;color:#FBF5E6;line-height:1.95">'+esc(it.de)+'</div>'+
      '<div style="font-size:12px;color:#C3CEDF;margin-top:9px;line-height:1.9">'+esc(it.ar)+'</div></div>';
  }
  return shell(h, 'home');
}

/* ================= الحكايات المتدرجة ================= */
function viewStories(){
  var S2 = window.STORIES || [];
  var h = header('حكايات بالألمانى', S2.length+' حكاية من A1 لـ B2', '#/home');
  for(var i=0;i<S2.length;i++){
    var st = S2[i], done = (S.story || {})[st.id];
    h += '<div class="card tap" data-go="#/story/'+st.id+'" style="margin-top:10px;padding:14px 15px">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
      '<div class="grow"><div class="small">'+esc(st.lv)+'</div>'+
      '<div style="font-size:13.5px;font-weight:700;color:#FBF5E6;margin-top:3px">'+esc(st.t)+'</div></div>'+
      (done ? '<div style="color:#8FE3C0;font-size:12px;margin-left:8px">✓</div>' : '')+
      '<div style="color:#C9AE73;margin-right:8px">›</div></div></div>';
  }
  return shell(h, 'home');
}
function viewStoryOne(id){
  var A = window.STORIES || [], st = null;
  for(var i=0;i<A.length;i++){ if(A[i].id === id) st = A[i]; }
  if(!st) return shell(header('مش موجود', '', '#/stories'), 'home');
  var h = header(st.t, st.lv + ' · ' + t('اقرا واسمع'), '#/stories');
  h += '<div class="card" style="padding:15px">';
  for(var s1=0;s1<st.de.length;s1++){
    h += '<div dir="ltr" style="text-align:right;font-size:12.5px;color:#FBF5E6;line-height:2.05">'+esc(st.de[s1])+'</div>'+
         '<div style="font-size:11.5px;color:#C3CEDF;line-height:1.9;margin:3px 0 9px">'+esc(st.ar[s1])+'</div>';
  }
  h += '<div class="tap" data-act="say" data-t="'+esc(st.de.join(' '))+'" style="color:#C9AE73;font-size:12px;margin-top:6px">'+t('اسمع الحكاية كلها')+'</div></div>';
  h += '<div class="sec"><h2>'+t('كلمات مهمة')+'</h2><span>'+st.gl.length+'</span></div>';
  h += '<div class="drw-card">';
  for(var g=0;g<st.gl.length;g++){
    h += '<div class="drw-item"><div class="grow" style="margin-right:8px">'+
      '<div dir="ltr" style="text-align:right;font-size:12.5px;font-weight:700;color:#FBF5E6">'+esc(st.gl[g].de)+'</div>'+
      '<div style="font-size:11.5px;color:#C3CEDF;margin-top:2px">'+esc(st.gl[g].ar)+'</div></div>'+
      '<div class="tap" data-act="say" data-t="'+esc(st.gl[g].de)+'" style="color:#C9AE73;padding:6px">'+I.sound+'</div></div>';
  }
  h += '</div>';
  var got = (S.story || {})[st.id] || {};
  h += '<div class="sec"><h2>'+t('أسئلة')+'</h2><span>'+st.q.length+'</span></div>';
  for(var q2=0;q2<st.q.length;q2++){
    h += '<div class="card" style="margin-top:8px;padding:13px 14px"><div style="font-size:12.5px;color:#FBF5E6;line-height:1.9">'+esc(st.q[q2].q)+'</div>';
    for(var o2=0;o2<st.q[q2].o.length;o2++){
      var cls2 = 'opt tap';
      if(got[q2] !== undefined){ if(o2 === st.q[q2].a) cls2 += ' ok'; else if(o2 === got[q2]) cls2 += ' no'; }
      h += '<div class="'+cls2+'" data-act="storyans" data-id="'+st.id+'" data-q="'+q2+'" data-i="'+o2+'"><div class="n">'+(o2+1)+'</div>'+
        '<div class="grow" style="font-size:12.5px;color:#EDE4CE">'+esc(st.q[q2].o[o2])+'</div></div>';
    }
    h += '</div>';
  }
  return shell(h, 'home');
}

/* ================= تقرير المريض ================= */
function reportData(){ if(!S.report) S.report = {}; return S.report; }
function viewReport(){
  var F = window.REPORT_FIELDS || [], D = reportData();
  var filled = 0, words = 0;
  for(var i=0;i<F.length;i++){
    var v = (D[F[i].id] || '').replace(/^\s+|\s+$/g, '');
    if(v) filled++;
    words += v ? v.split(/\s+/).length : 0;
  }
  var h = header('تقرير المريض', 'Pflegebericht · '+filled+' / '+F.length+' ' + t('خانة'), '#/home');
  h += '<div class="card gold" style="padding:14px 15px"><div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
    '<div class="grow"><div class="label">'+t('التقرير')+'</div>'+
    '<div class="small" style="margin-top:4px">'+words+' '+t('كلمة')+' · '+t('بيتحفظ على الموبايل')+'</div></div>'+
    '<div class="btn ghost tap" style="width:74px;height:32px;font-size:11px;-webkit-flex-shrink:0;flex-shrink:0" data-act="reportcheck">'+t('راجع')+'</div></div>'+
    (window.__reportMsg ? '<div class="small" style="margin-top:8px;color:#F3DA95;line-height:1.9">'+esc(window.__reportMsg)+'</div>' : '')+'</div>';

  for(var f=0;f<F.length;f++){
    var fd = F[f], val = D[fd.id] || '';
    h += '<div class="card" style="margin-top:10px;padding:13px 14px">'+
      '<div style="font-size:12.5px;font-weight:700;color:#FBF5E6">'+esc(fd.t)+'</div>'+
      '<div class="small" style="margin-top:3px">'+esc(fd.hint)+'</div>'+
      '<textarea class="inp" data-rep="'+fd.id+'" rows="2" style="margin-top:8px;height:auto;min-height:56px;font-size:12px;line-height:1.7;padding:9px 11px;resize:vertical">'+esc(val)+'</textarea>'+
      '<div style="display:-webkit-flex;display:flex;gap:6px;margin-top:7px;-webkit-flex-wrap:wrap;flex-wrap:wrap">';
    for(var tm=0;tm<fd.tmpl.length;tm++){
      h += '<div class="tap" data-act="reptmpl" data-f="'+fd.id+'" data-t="'+esc(fd.tmpl[tm])+'" style="font-size:10.5px;color:#C9AE73;border:1px solid rgba(212,175,55,.28);border-radius:9px;padding:4px 8px">'+esc(fd.tmpl[tm].slice(0,26))+'…</div>';
    }
    h += '</div></div>';
  }
  h += '<div style="margin-top:12px"><div class="btn tap" data-act="reportshare">'+t('انسخ التقرير')+'</div></div>';
  h += '<div class="card" style="margin-top:10px"><div class="small" style="line-height:1.9">'+t('الترتيب الصح: التاريخ، الموقف، الملاحظة بالأرقام، الإجراء، النتيجة.')+'</div></div>';
  return shell(h, 'home');
}
function reportCheck(){
  var F = window.REPORT_FIELDS || [], D = reportData(), miss = [], words = 0, hasNum = false;
  for(var i=0;i<F.length;i++){
    var v = (D[F[i].id] || '').replace(/^\s+|\s+$/g, '');
    if(!v) miss.push(F[i].t);
    words += v ? v.split(/\s+/).length : 0;
    if(/\d/.test(v)) hasNum = true;
  }
  var msg = [];
  if(miss.length) msg.push(t('ناقص') + ': ' + miss.join('، '));
  if(!hasNum) msg.push(t('حط أرقام (ضغط، حرارة، وقت) — التقرير من غير أرقام مش مقنع'));
  if(words && words < 25) msg.push(t('قليل — التقرير محتاج ٣٠ كلمة على الأقل'));
  if(!msg.length) msg.push(t('شكل التقرير تمام — راجع الألمانى مرة وبعته'));
  window.__reportMsg = msg.join(' · ');
  render();
}
function reportText(){
  var F = window.REPORT_FIELDS || [], D = reportData(), out = [];
  for(var i=0;i<F.length;i++){
    var v = (D[F[i].id] || '').replace(/^\s+|\s+$/g, '');
    if(v) out.push(v);
  }
  return out.join(' ');
}

/* ================= مقابلة الشغل ================= */
function viewInterview(){
  var Q = window.INTERVIEW || [];
  var done = 0;
  for(var i=0;i<Q.length;i++){ if((S.interview || {})[Q[i].id]) done++; }
  var h = header('مقابلة الشغل', done+' / '+Q.length+' ' + t('سؤال جاهز'), '#/home');
  h += '<div class="card gold" style="padding:14px 15px"><div class="label">'+t('أسئلة المقابلة الألمانى')+'</div>'+
    '<div class="small" style="margin-top:5px;line-height:1.9">'+t('كل سؤال معاه إجابة نموذجية وكلمات لازم تقولها')+'</div></div>';
  for(var q=0;q<Q.length;q++){
    var it = Q[q], ok = (S.interview || {})[it.id];
    h += '<div class="card tap" data-go="#/interview/'+it.id+'" style="margin-top:9px;padding:13px 14px">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
      '<div class="grow"><div dir="ltr" style="text-align:right;font-size:12.5px;font-weight:700;color:#FBF5E6">'+esc(it.q)+'</div>'+
      '<div class="small" style="margin-top:3px">'+esc(it.ar)+'</div></div>'+
      (ok ? '<div style="color:#8FE3C0;font-size:12px;margin-left:8px">✓</div>' : '')+
      '<div style="color:#C9AE73;margin-right:8px">›</div></div></div>';
  }
  return shell(h, 'home');
}
function viewInterviewOne(id){
  var Q = window.INTERVIEW || [], it = null;
  for(var i=0;i<Q.length;i++){ if(Q[i].id === id) it = Q[i]; }
  if(!it) return shell(header('مش موجود', '', '#/interview'), 'home');
  var st = (S.interview || {})[id];
  var h = header(t('سؤال مقابلة'), it.ar, '#/interview');
  h += '<div class="card gold" style="padding:16px">'+
    '<div dir="ltr" style="text-align:right;font-size:14px;font-weight:700;color:#FBF5E6;line-height:1.7">'+esc(it.q)+'</div>'+
    '<div class="tap" data-act="say" data-t="'+esc(it.q)+'" style="color:#C9AE73;font-size:12px;margin-top:9px">'+t('اسمع السؤال')+'</div></div>';
  h += '<div class="sec"><h2>'+t('إجابة نموذجية')+'</h2><span>'+t('اتعلمها بمعناك')+'</span></div>';
  h += '<div class="card" style="padding:14px">'+
    '<div dir="ltr" style="text-align:right;font-size:12.5px;color:#FBF5E6;line-height:2">'+esc(it.model)+'</div>'+
    '<div class="tap" data-act="say" data-t="'+esc(it.model)+'" style="color:#C9AE73;font-size:12px;margin-top:9px">'+t('اسمع الإجابة')+'</div></div>';
  h += '<div class="sec"><h2>'+t('لازم تقول')+'</h2><span>'+it.keys.length+'</span></div>';
  h += '<div class="card" style="padding:13px 14px"><div style="display:-webkit-flex;display:flex;gap:6px;-webkit-flex-wrap:wrap;flex-wrap:wrap">';
  for(var k=0;k<it.keys.length;k++){
    h += '<span dir="ltr" style="font-size:11px;color:#F3DA95;background:rgba(212,175,55,.14);border-radius:9px;padding:4px 9px">'+esc(it.keys[k])+'</span>';
  }
  h += '</div></div>';
  h += '<div class="card" style="margin-top:10px;padding:13px 14px"><div class="small" style="line-height:1.9">'+t('نصيحة')+': '+esc(it.tip)+'</div></div>';
  h += '<div style="margin-top:12px"><div class="btn tap" data-act="intsay" data-id="'+it.id+'">'+(st ? t('قلتها قبل كده ✓') : t('قلتها بصوتى — تمام'))+'</div></div>';
  return shell(h, 'home');
}

/* ================= انطق وصحّح ================= */
function micState(){
  try{
    if(window.Android && window.Android.micState) return String(window.Android.micState());
    return 'web';
  }catch(e){ return 'web'; }
}
window.__micState = function(v){ window.__mic = v; try{ render(); }catch(e){} };
function micStart(){
  try{
    if(!(window.Android && window.Android.startRec)){ toast('التسجيل على الموبايل بس'); return; }
    var r = String(window.Android.startRec());
    if(r === 'ok'){ window.__rec = true; render(); }
    else toast('مش قادر أسجّل');
  }catch(e){}
}
function micStop(){
  try{
    if(!(window.Android && window.Android.stopRec)) return;
    var r = String(window.Android.stopRec());
    window.__rec = false;
    if(r === 'ok'){ window.__hasRec = true; toast('اتسجل — اسمع نفسك'); }
    render();
  }catch(e){}
}
function micPlay(){
  try{
    if(window.Android && window.Android.playRec){
      var r = String(window.Android.playRec());
      if(r !== 'ok') toast('مفيش تسجيل لسه');
      return;
    }
    toast('التسجيل على الموبايل بس');
  }catch(e){}
}
function viewSay(){
  var P = window.SAY || [];
  var h = header('انطق وصحّح', 'اسمع الألمانى، سجّل صوتك، وقارن', '#/home');
  var ms = (window.__mic || micState());
  if(ms !== 'granted' && ms !== 'web'){
    h += '<div class="card gold" style="padding:14px 15px"><div class="label">'+t('محتاج إذن المايك')+'</div>'+
      '<div class="small" style="margin-top:5px">'+t('عشان تسجل صوتك وتقارنه')+'</div>'+
      '<div style="margin-top:11px"><div class="btn tap" data-act="micask">'+t('اسمح بالمايك')+'</div></div></div>';
  }
  for(var i=0;i<P.length;i++){
    var it = P[i], st = (S.say || {})[it.id];
    h += '<div class="card" style="margin-top:10px;padding:14px">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
      '<div class="grow"><div dir="ltr" style="text-align:right;font-size:13.5px;font-weight:700;color:#FBF5E6;line-height:1.7">'+esc(it.de)+'</div>'+
      '<div style="font-size:11.5px;color:#C3CEDF;margin-top:4px">'+esc(it.ar)+'</div>'+
      (it.pr ? '<div class="small" style="margin-top:3px">'+esc(it.pr)+'</div>' : '')+'</div>'+
      (st ? '<div style="color:'+(st.ok?'#8FE3C0':'#C9AE73')+';font-size:12px;margin-left:8px">'+(st.ok?'✓':'…')+'</div>' : '')+'</div>'+
      '<div style="display:-webkit-flex;display:flex;gap:7px;margin-top:11px">'+
        '<div class="btn ghost tap" style="-webkit-flex:1;flex:1;height:34px;font-size:11.5px" data-act="say" data-t="'+esc(it.de)+'">'+t('اسمع')+'</div>'+
        (window.__rec && window.__recId === it.id
          ? '<div class="btn tap" style="-webkit-flex:1;flex:1;height:34px;font-size:11.5px" data-act="micstop">'+t('وقّف')+'</div>'
          : '<div class="btn ghost tap" style="-webkit-flex:1;flex:1;height:34px;font-size:11.5px" data-act="micstart" data-id="'+it.id+'">'+t('سجّل')+'</div>')+
        '<div class="btn ghost tap" style="-webkit-flex:1;flex:1;height:34px;font-size:11.5px" data-act="micplay">'+t('اسمعه')+'</div>'+
      '</div>'+
      '<div style="display:-webkit-flex;display:flex;gap:7px;margin-top:7px">'+
        '<div class="tap" data-act="sayok" data-id="'+it.id+'" data-v="1" style="font-size:11px;padding:6px 10px;border-radius:9px;'+(st&&st.ok?'background:rgba(143,227,192,.16);color:#8FE3C0':'background:rgba(255,255,255,.06);color:#8FA0BC')+'">'+t('قلتها صح')+'</div>'+
        '<div class="tap" data-act="sayok" data-id="'+it.id+'" data-v="0" style="font-size:11px;padding:6px 10px;border-radius:9px;'+(st&&st.ok===false?'background:rgba(240,180,180,.14);color:#F0B4B4':'background:rgba(255,255,255,.06);color:#8FA0BC')+'">'+t('محتاج تدريب')+'</div>'+
      '</div></div>';
  }
  return shell(h, 'home');
}
