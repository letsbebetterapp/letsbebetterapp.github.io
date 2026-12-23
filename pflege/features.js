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
function quizAll(){
  var out = [];
  var L = window.DATA.levels;
  for(var i=0;i<L.length;i++){
    var lv = L[i].level, ls = L[i].lessons;
    for(var j=0;j<ls.length;j++){
      var qs = ls[j].q || [];
      for(var k=0;k<qs.length;k++){
        out.push({lv:lv, n:ls[j].n, t:ls[j].t_ar, q:qs[k]});
      }
    }
  }
  return out;
}
function quizState(){ return window.__quiz || null; }
function quizStart(){
  var pool = quizAll();
  if(!pool.length){ toast('مفيش أسئلة لسه'); return; }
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
  if(idx === cur.q.a){ st.ok++; try{ sfx('correct'); }catch(e){} }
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
    h += '<div class="card gold" style="padding:16px 15px">'+
      '<div class="label">'+t('كويز سريع')+'</div>'+
      '<div style="font-size:13px;color:#F4EDDD;margin-top:7px;line-height:1.9">'+
        t('١٢ سؤال من كل اللى خدته')+'<br>'+t('٥ دقايق بس — والنتيجة فى الآخر')+'</div>'+
      '<div style="margin-top:13px"><div class="btn tap" data-act="quizstart">'+t('ابدأ الكويز')+'</div></div></div>';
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
  var h3 = header('كويز ٥ دقايق', 'سؤال '+(st.i+1)+' من '+st.qs.length, '#/home');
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
