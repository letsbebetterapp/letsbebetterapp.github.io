/* PFLEGE — الجزء الأونلاين والإضافات: Streak، سؤال اليوم، الكروت، البحث، المزامنة */
'use strict';

/* ---------- إعدادات فايربيز — بتتقرا من config.js بس ---------- */
function cfg(){ return window.APP_CONFIG || {}; }
function cloudConfigured(){ var c = cfg(); return !!(c && c.apiKey && c.projectId); }
function nowMs(){ return (new Date()).getTime(); }

/* ---------- حالة المزامنة ---------- */
function setSync(state){
  if(!S.cloud) S.cloud = {};
  S.cloud.status = state;
  save();
  paintSyncChip();
}
function syncLabel(){
  var st = (S.cloud && S.cloud.status) || 'local';
  if(!cloudConfigured()) return 'حساب محلى';
  if(!S.cloud || !S.cloud.uid) return (S.cloud && S.cloud.status === 'offline') ? 'غير متزامن' : 'حساب محلى';
  if(st === 'syncing') return 'جارى المزامنة…';
  if(st === 'offline') return 'غير متزامن';
  if(st === 'synced'){
    var t = S.cloud.lastSync ? new Date(S.cloud.lastSync) : null;
    return t ? ('متزامن · ' + pad(t.getHours()) + ':' + pad(t.getMinutes())) : 'متزامن';
  }
  return 'غير متزامن';
}
function paintSyncChip(){
  try{
    var el = document.getElementById('syncChip');
    if(el){
      el.textContent = syncLabel();
      el.className = 'chip sync ' + ((S.cloud && S.cloud.status) || 'local');
    }
  }catch(e){}
}

/* ---------- HTTP ---------- */
function authErrArabic(msg){
  var m = String(msg || '').toUpperCase();
  if(m.indexOf('EMAIL_EXISTS') >= 0) return 'الإيميل ده متسجل قبل كده — جرّب تسجيل الدخول';
  if(m.indexOf('EMAIL_NOT_FOUND') >= 0) return 'مفيش حساب بالإيميل ده';
  if(m.indexOf('INVALID_PASSWORD') >= 0) return 'الباسورد غلط';
  if(m.indexOf('INVALID_LOGIN_CREDENTIALS') >= 0) return 'الإيميل أو الباسورد غلط';
  if(m.indexOf('INVALID_EMAIL') >= 0) return 'الإيميل مش مكتوب صح';
  if(m.indexOf('WEAK_PASSWORD') >= 0) return 'الباسورد ضعيف — 6 حروف أو أرقام على الأقل';
  if(m.indexOf('TOO_MANY_ATTEMPTS') >= 0) return 'محاولات كتير — استنى دقيقة وجرّب تانى';
  if(m.indexOf('MISSING_PASSWORD') >= 0) return 'اكتب الباسورد';
  if(m.indexOf('PERMISSION_DENIED') >= 0) return 'مفيش صلاحية للقراءة من قاعدة البيانات — راجع قواعد Firestore';
  if(m.indexOf('NOT_FOUND') >= 0) return 'مفيش ملف للمستخدم ده لسه';
  return 'حصلت مشكلة: ' + (msg || 'مش معروف');
}
function apiErrMsg(code, body){
  try{ var o = JSON.parse(body); if(o && o.error && o.error.message) return o.error.message; }catch(e){}
  return 'HTTP ' + code;
}

function authCall(path, payload, cb){
  if(!cloudConfigured()){ cb('الإعدادات الأونلاين مش متظبطة'); return; }
  var url = 'https://identitytoolkit.googleapis.com/v1/accounts:' + path + '?key=' + encodeURIComponent(cfg().apiKey);
  netRequest('POST', url, JSON.stringify(payload), {'Content-Type':'application/json'}, function(err, code, body){
    if(err){ cb('مفيش نت — البيانات محفوظة على الموبايل'); return; }
    var o = null;
    try{ o = JSON.parse(body); }catch(e){}
    if(code === 200 && o && o.idToken){ cb(null, o); }
    else { cb(authErrArabic(apiErrMsg(code, body))); }
  });
}
function cloudSignUp(email, pass, cb){ authCall('signUp', {email:email, password:pass, returnSecureToken:true}, cb); }
function cloudSignIn(email, pass, cb){ authCall('signInWithPassword', {email:email, password:pass, returnSecureToken:true}, cb); }

/* إعادة تعيين كلمة المرور — Firebase بيبعت لينك على الإيميل نفسه */
function cloudReset(email, cb){
  if(!cloudConfigured()){ cb('الإعدادات الأونلاين مش متظبطة'); return; }
  var url = 'https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=' + encodeURIComponent(cfg().apiKey);
  netRequest('POST', url, JSON.stringify({requestType:'PASSWORD_RESET', email:email}), {'Content-Type':'application/json'}, function(err, code, body){
    if(err){ cb('مفيش نت — جرّب لما النت يرجع'); return; }
    if(code === 200){ cb(null); return; }
    cb(authErrArabic(apiErrMsg(code, body)));
  });
}

function cloudRefresh(cb){
  if(!cloudConfigured() || !S.cloud || !S.cloud.refreshToken){ cb('no-token'); return; }
  var url = 'https://securetoken.googleapis.com/v1/token?key=' + encodeURIComponent(cfg().apiKey);
  var body = 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(S.cloud.refreshToken);
  netRequest('POST', url, body, {'Content-Type':'application/x-www-form-urlencoded'}, function(err, code, b){
    if(err){ cb('net'); return; }
    var o = null;
    try{ o = JSON.parse(b); }catch(e){}
    if(code === 200 && o && o.id_token){
      S.cloud.idToken = o.id_token;
      if(o.refresh_token) S.cloud.refreshToken = o.refresh_token;
      S.cloud.expiresAt = nowMs() + (parseInt(o.expires_in || '3600', 10) - 60) * 1000;
      save();
      cb(null);
    } else cb('refresh');
  });
}

function fsUrl(){
  var c = cfg();
  return 'https://firestore.googleapis.com/v1/projects/' + c.projectId +
         '/databases/(default)/documents/users/' + encodeURIComponent(S.cloud.uid);
}
function authHeaders(){
  return {'Content-Type':'application/json', 'Authorization':'Bearer ' + (S.cloud.idToken || '')};
}

/* ---------- مجموعات التقدم (كل مجموعة ليها وقتها) ---------- */
function groupSnapshot(){
  var g = S.gts || {};
  return {
    progress:{ts:g.progress||0, data:{done:S.done, quiz:S.quiz, travel:S.travel,
      time:S.time, ans:S.ans, exams:S.exams, plan:S.plan, place:S.place}},
    money:{ts:g.money||0, data:{savings:S.savings, debt:S.debt}},
    streak:{ts:g.streak||0, data:S.streak},
    flash:{ts:g.flash||0, data:S.flash},
    srs:{ts:g.srs||0, data:{srs:S.srs, dlg:S.dlg, shifts:S.shifts}},
    daily:{ts:g.daily||0, data:S.daily}
  };
}
function applyRemote(groups){
  if(!groups) return false;
  var changed = false, local = groupSnapshot();
  for(var k in groups){
    var r = groups[k];
    if(!r || !r.data) continue;
    var lt = (local[k] && local[k].ts) || 0;
    if((r.ts || 0) > lt){
      if(k === 'progress'){
        S.done = r.data.done || S.done;
        S.quiz = r.data.quiz || S.quiz;
        S.travel = r.data.travel || S.travel;
        if(r.data.time) S.time = r.data.time;
        if(r.data.ans) S.ans = r.data.ans;
        if(r.data.exams) S.exams = r.data.exams;
        if(r.data.plan) S.plan = r.data.plan;
        if(r.data.place) S.place = r.data.place;
      } else if(k === 'money'){
        if(typeof r.data.savings === 'number') S.savings = r.data.savings;
        if(typeof r.data.debt === 'number') S.debt = r.data.debt;
      } else if(k === 'streak'){
        if(r.data && typeof r.data.cur === 'number') S.streak = r.data;
      } else if(k === 'flash'){
        S.flash = r.data || {};
      } else if(k === 'srs'){
        if(r.data && r.data.srs) S.srs = r.data.srs;
        if(r.data && r.data.dlg) S.dlg = r.data.dlg;
        if(r.data && r.data.shifts) S.shifts = r.data.shifts;
      } else if(k === 'daily'){
        S.daily = r.data || {};
      }
      if(!S.gts) S.gts = {};
      S.gts[k] = r.ts || 0;
      changed = true;
    }
  }
  return changed;
}

function fsPull(cb){
  netRequest('GET', fsUrl(), '', authHeaders(), function(err, code, body){
    if(err){ cb('net'); return; }
    if(code === 404){ cb(null, null); return; }          /* مفيش ملف لسه */
    if(code === 401 || code === 403){ cb('auth'); return; }
    if(code !== 200){ cb(apiErrMsg(code, body)); return; }
    var o = null;
    try{ o = JSON.parse(body); }catch(e){}
    var raw = o && o.fields && o.fields.g && o.fields.g.stringValue;
    var groups = null;
    if(raw){ try{ groups = (JSON.parse(raw) || {}).groups || null; }catch(e){} }
    cb(null, groups);
  });
}
function fsPush(cb){
  var payload = {
    fields:{
      g:{stringValue: JSON.stringify({v:1, groups: groupSnapshot()})},
      updatedAt:{integerValue: String(nowMs())}
    }
  };
  netRequest('PATCH', fsUrl(), JSON.stringify(payload), authHeaders(), function(err, code, body){
    if(err){ cb('net'); return; }
    if(code === 200){ cb(null); return; }
    cb(apiErrMsg(code, body));
  });
}

/* ---------- المزامنة ---------- */
var __syncing = false;
function syncNow(cb){
  if(!cloudConfigured()){ setSync('local'); if(cb) cb('no-config'); return; }
  if(!S.cloud || !S.cloud.uid){ setSync('local'); if(cb) cb('no-account'); return; }
  if(__syncing){ if(cb) cb('busy'); return; }
  __syncing = true;
  setSync('syncing');
  var run = function(){
    fsPull(function(err, groups){
      if(err){ __syncing = false; setSync('offline'); if(cb) cb(err); return; }
      var changed = applyRemote(groups);       /* ملف فاضى أو مفيش مجموعات = مش بنمسح حاجة */
      fsPush(function(err2){
        __syncing = false;
        if(err2){ setSync('offline'); if(cb) cb(err2); return; }
        S.cloud.lastSync = nowMs();
        setSync('synced');
        save();
        if(changed) render();
        if(cb) cb(null);
      });
    });
  };
  if(S.cloud.expiresAt && S.cloud.expiresAt < nowMs()){
    cloudRefresh(function(e){ if(e){ __syncing = false; setSync('offline'); if(cb) cb(e); return; } run(); });
  } else run();
}

/* ---------- تتبّع تغييرات المجموعات ---------- */
function touch(group){
  if(!S.gts) S.gts = {};
  S.gts[group] = nowMs();
  save();
  setTimeout(function(){ syncNow(); }, 900);   /* بيحاول يزامن بهدوء بعد كل تغيير */
}

/* ---------- السلسلة (streak) ---------- */
function dayKey(d){
  d = d || new Date();
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
function bumpStreak(){
  var t = dayKey();
  var y = dayKey(new Date(nowMs() - 86400000));
  if(!S.streak) S.streak = {last:null, cur:0, best:0};
  if(S.streak.last === t) return;
  S.streak.cur = (S.streak.last === y) ? (S.streak.cur || 0) + 1 : 1;
  S.streak.last = t;
  if(S.streak.cur > (S.streak.best || 0)) S.streak.best = S.streak.cur;
  touch('streak');
}

/* ---------- الكروت (flashcards) من الغلط ---------- */
function addFlash(lv, n, qi, qObj){
  try{
    if(!S.flash) S.flash = {};
    var key = lv + '-' + n + '-' + qi;
    var card = S.flash[key];
    if(!card){
      card = {k:key, lv:lv, n:n, qi:qi, q:qObj.q, a:qObj.o[qObj.a], right:0, miss:1};
      S.flash[key] = card;
    } else {
      card.miss = (card.miss || 0) + 1;
      if(card.right > 0){ card.right = 0; }
    }
    touch('flash');
  }catch(e){}
}
function flashCount(){ var n = 0; for(var k in (S.flash || {})) n++; return n; }
function flashList(){ var a = []; for(var k in (S.flash || {})) a.push(S.flash[k]); return a; }

/* ---------- سؤال اليوم ---------- */
function allQuestions(){
  if(window.__qall) return window.__qall;
  var out = [], L = window.DATA.levels;
  for(var i=0;i<L.length;i++){
    var lv = L[i].level, ls = L[i].lessons;
    for(var j=0;j<ls.length;j++){
      var q = ls[j].q || [];
      for(var k=0;k<q.length;k++) out.push({lv:lv, n:ls[j].n, t:ls[j].t_ar, qi:k, q:q[k]});
    }
  }
  window.__qall = out;
  return out;
}
function todayQuestion(){
  var all = allQuestions();
  if(!all.length) return null;
  /* من مستوى المستخدم الحالى، عشان السؤال يبقى فى متناوله */
  var lv = (typeof currentLevel === 'function') ? currentLevel() : null;
  var pool = [];
  for(var i=0;i<all.length;i++){ if(!lv || all[i].lv === lv) pool.push(all[i]); }
  if(!pool.length) pool = all;
  var d = new Date();
  var day = Math.floor((d.getTime() - d.getHours()*3600000 - d.getMinutes()*60000) / 86400000);
  return pool[day % pool.length];
}
function dailyState(){ return (S.daily || {})[dayKey()] || null; }

/* ---------- شاشة المراجعة ---------- */
function viewReview(){
  var cards = flashList();
  var h = header('مراجعة الغلط', cards.length ? (cards.length + ' كارت محتاج مراجعة') : 'مفيش غلط محفوظ', '#/home');
  if(!cards.length){
    h += '<div class="card gold"><div class="label">تمام</div>'+
      '<div style="font-size:13px;color:#FBF5E6;margin-top:6px">مفيش كروت للمراجعة دلوقتى. أى سؤال تغلط فيه فى الاختبار هيتحفظ هنا لوحده.</div></div>';
    return shell(h, 'home');
  }
  for(var i=0;i<cards.length;i++){
    var c = cards[i];
    var open = window.__flashOpen === c.k;
    h += '<div class="card'+(open?' gold':'')+'">'+
      '<div class="small">'+esc(c.lv)+' · الدرس '+esc(String(c.n))+' · عرفت '+ (c.right||0) +' من 2</div>'+
      '<div style="font-size:13px;color:#FBF5E6;margin-top:6px;line-height:1.8">'+esc(c.q)+'</div>'+
      (open ? '<div class="de" style="font-size:13.5px;color:#F3DA95;font-weight:700;margin-top:8px">'+esc(c.a)+'</div>' : '')+
      '<div style="display:-webkit-flex;display:flex;gap:8px;margin-top:10px">'+
        '<div class="btn ghost tap" style="height:38px;font-size:12px" data-act="flashshow" data-k="'+esc(c.k)+'">'+(open?'اقفل':'شوف الحل')+'</div>'+
        '<div class="btn tap" style="height:38px;font-size:12px" data-act="flashok" data-k="'+esc(c.k)+'">عرفتها</div>'+
      '</div></div>';
  }
  return shell(h, 'home');
}

/* ---------- شاشة البحث ---------- */
function searchIndex(){
  if(window.__sidx) return window.__sidx;
  var idx = [], L = window.DATA.levels;
  for(var i=0;i<L.length;i++){
    var lv = L[i].level, ls = L[i].lessons;
    for(var j=0;j<ls.length;j++){
      var Ls = ls[j], ws = Ls.w || [];
      for(var k=0;k<ws.length;k++){
        idx.push({de:ws[k].de, ar:ws[k].ar, pr:ws[k].pr, lv:lv, n:Ls.n, t:Ls.t_ar});
      }
    }
  }
  window.__sidx = idx;
  return idx;
}
/* تنظيف العربى: من غير تشكيل ولا تطويل، والألف والياء والهاء بأشكالها */
function normAr(s){
  return String(s || '')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[\u0623\u0625\u0622]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .replace(/\s+/g, ' ')
    .replace(/^\s+|\s+$/g, '');
}
function searchRun(q){
  q = String(q || '').replace(/^\s+|\s+$/g, '');
  if(q.length < 2) return [];
  var low = q.toLowerCase(), ar = normAr(q), idx = searchIndex(), out = [];
  for(var i=0;i<idx.length && out.length<50;i++){
    var it = idx[i];
    if(String(it.de).toLowerCase().indexOf(low) >= 0 ||
       normAr(it.ar).indexOf(ar) >= 0 ||
       normAr(it.pr).indexOf(ar) >= 0) out.push(it);
  }
  return out;
}
function searchResultsHtml(q){
  var res = searchRun(q);
  if(String(q||'').replace(/\s/g,'').length < 2) return '<div class="small" style="padding:14px 4px">اكتب حرفين على الأقل — ألمانى أو عربى أو النطق بالعربى.</div>';
  if(!res.length) return '<div class="small" style="padding:14px 4px">مفيش نتيجة.</div>';
  var h = '<div class="small" style="padding:6px 4px">'+res.length+' نتيجة</div>';
  for(var i=0;i<res.length;i++){
    var it = res[i];
    h += '<div class="card tap" style="padding:10px 13px" data-go="#/lesson/'+it.lv+'/'+it.n+'">'+
      '<div class="de" style="font-size:13.5px;color:#FBF5E6;font-weight:700">'+esc(it.de)+'</div>'+
      '<div class="small" style="margin-top:3px">'+esc(it.ar)+' · '+esc(it.pr)+'</div>'+
      '<div class="small" style="margin-top:2px;color:#C9AE73">'+esc(it.lv)+' · الدرس '+esc(String(it.n))+' — '+esc(it.t)+'</div>'+
    '</div>';
  }
  return h;
}
function viewSearch(){
  var h = header('بحث', 'ألمانى · عربى · النطق', '#/home');
  h += '<div class="card"><input class="inp" id="q" placeholder="اكتب كلمة… مثال: Fieber أو حرارة" style="margin-top:0"></div>'+
       '<div id="searchres">'+searchResultsHtml('')+'</div>';
  return shell(h, 'home');
}

/* ---------- أزرار الشاشات الجديدة ---------- */
function extraAct(act, node){
  if(act === 'flashshow'){
    var k = node.getAttribute('data-k');
    window.__flashOpen = (window.__flashOpen === k) ? null : k;
    render(); return true;
  }
  if(act === 'flashok'){
    var k2 = node.getAttribute('data-k');
    var c = (S.flash || {})[k2];
    if(c){
      c.right = (c.right || 0) + 1;
      sfx('correct'); buzz('light');
      if(c.right >= 2){ delete S.flash[k2]; toast('تمام — الكارت خرج من المراجعة'); }
      touch('flash'); render();
    }
    return true;
  }
  if(act === 'syncnow'){ syncNow(function(e){ toast(e ? 'المزامنة هتشتغل لما النت يرجع' : 'اتزامنت'); render(); }); return true; }
  if(act === 'signout'){ signOut(); return true; }
  if(act === 'notif'){ askNotifications(); return true; }
  if(act === 'notiftest'){
    try{ if(window.Android && window.Android.showNotification) window.Android.showNotification('PFLEGE', 'سؤال النهارده مستنيك — دقيقة واحدة وخلاص.'); toast('بعتنالك إشعار'); }
    catch(e){ toast('الإشعارات مش متاحة'); }
    return true;
  }
  if(act === 'account'){ go('#/settings'); return true; }
  if(typeof learnAct === 'function' && learnAct(act, node)) return true;
  if(typeof featureAct === 'function' && featureAct(act, node)) return true;
  return false;
}

/* ---------- الحساب ---------- */
function signOut(){
  S.cloud = null;
  save();
  toast('اتقفل الحساب — كل تقدمك على الموبايل زى ما هو');
  render();
}
function askNotifications(){
  try{
    if(window.Android && window.Android.requestNotifications){ window.Android.requestNotifications(); }
    else { toast('الإشعارات مش متاحة هنا'); }
  }catch(e){}
}
window.__notifResult = function(state){
  if(!S.notifState) S.notifState = {};
  S.notifState.state = state;
  save();
  toast(state === 'granted' ? 'الإشعارات اتفعّلت' : 'الإشعارات مرفوضة من إعدادات الموبايل');
  render();
};

/* ---------- شريط حالة المزامنة (صغير) ---------- */
function syncChipHtml(){
  return '<span id="syncChip" class="chip sync '+((S.cloud && S.cloud.status)||'local')+'">'+esc(syncLabel())+'</span>';
}
