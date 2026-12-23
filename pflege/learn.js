/* PFLEGE — التكرار المتباعد، الحوارات، القاموس، الورديات، الشهادة، تمرين الكتابة */
'use strict';

/* ================= حزم المحتوى: دمج تراكمى لا يمسح قديم ================= */
var PACK_FS_URL = 'https://firestore.googleapis.com/v1/projects/deutsch-pflege/databases/(default)/documents/content/pack';
var PACK_STATIC_URL = 'https://letsbebetterapp.github.io/pflege/pack.json';
var PACK_KINDS = ['dict','phrases','dialogues','writing'];

function packKey(kind, item){
  if(kind === 'dict' || kind === 'phrases'){
    return String(item.de || '').toLowerCase()
      .replace(/^(der|die|das)\s+/, '')
      .replace(/[^a-zäöüß0-9 ]/g, '')
      .replace(/\s+/g, ' ')
      .replace(/^\s+|\s+$/g, '');
  }
  return String(item.id || '').replace(/^\s+|\s+$/g, '');
}
function packStore(){
  if(!S.packStore) S.packStore = {dict:{}, phrases:{}, dialogues:{}, writing:{}};
  for(var i=0;i<PACK_KINDS.length;i++){ if(!S.packStore[PACK_KINDS[i]]) S.packStore[PACK_KINDS[i]] = {}; }
  return S.packStore;
}
function seedIntoStore(){
  var st = packStore(), seed = window.SEED_PACK;
  if(seed){
    for(var i=0;i<PACK_KINDS.length;i++){
      var kind = PACK_KINDS[i], arr = seed[kind] || [];
      for(var j=0;j<arr.length;j++){
        var k = packKey(kind, arr[j]);
        if(k && !st[kind][k]) st[kind][k] = arr[j];
      }
    }
  }
  return st;
}
function mergePack(obj){
  var st = seedIntoStore(), added = 0, updated = 0, seen = 0;
  for(var i=0;i<PACK_KINDS.length;i++){
    var kind = PACK_KINDS[i], arr = (obj && obj[kind]) || [];
    for(var j=0;j<arr.length;j++){
      var it = arr[j], k = packKey(kind, it);
      if(!k) continue;
      seen++;
      var old = st[kind][k];
      if(!old){ st[kind][k] = it; added++; }
      else if(JSON.stringify(old) !== JSON.stringify(it)){ st[kind][k] = it; updated++; }
    }
  }
  S.packMeta = {version: obj.version || 0, updated: obj.updated || '',
                fetchedAt: (new Date()).getTime(), added: added, updated: updated, inPack: seen};
  S.packBadge = added + updated;
  save();
  return {added: added, updated: updated};
}
function packCounts(){
  var st = seedIntoStore(), o = {};
  for(var i=0;i<PACK_KINDS.length;i++) o[PACK_KINDS[i]] = Object.keys(st[PACK_KINDS[i]]).length;
  return o;
}
function activePackList(kind){
  var st = seedIntoStore(), out = [];
  for(var k in st[kind]) out.push(st[kind][k]);
  return out;
}
function activeDict(){ return activePackList('dict'); }
function activePhrases(){ return activePackList('phrases'); }
function activeDialogues(){
  var base = (window.DIALOGUES || []).slice();
  var extra = activePackList('dialogues');
  var seen = {};
  for(var i=0;i<base.length;i++){ seen[base[i].id] = true; }
  for(var j=0;j<extra.length;j++){ if(!seen[extra[j].id]){ base.push(extra[j]); seen[extra[j].id] = true; } }
  return base;
}
function activeWriting(){
  var base = (window.WRITING || []).slice();
  var extra = activePackList('writing');
  var seen = {};
  for(var i=0;i<base.length;i++){ seen[base[i].id] = true; }
  for(var j=0;j<extra.length;j++){ if(!seen[extra[j].id]){ base.push(extra[j]); seen[extra[j].id] = true; } }
  return base;
}

function fetchPack(showMsg){
  var finish = function(res, fromNet){
    if(showMsg && fromNet){ S.packBadge = 0; save(); }   /* المستخدم خد التحديث */
    if(showMsg){
      if(!fromNet) toast('مفيش نت — المحتوى المحفوظ شغال');
      else if(res && (res.added || res.updated)) toast('وصل '+(res.added+res.updated)+' عنصر جديد');
      else toast('المحتوى محدّث — مفيش جديد');
    }
    try{ if(route.name==='settings' || route.name==='dict' || route.name==='phrases') render(); }catch(e){}
  };
  var fromStatic = function(){
    netRequest('GET', PACK_STATIC_URL + '?t=' + (new Date()).getTime(), '', {}, function(err, code, body){
      if(err || code !== 200){ finish(null, false); return; }
      var o = null;
      try{ o = JSON.parse(body); }catch(e){}
      if(!o || (!o.dict && !o.phrases && !o.dialogues && !o.writing)){ finish(null, false); return; }
      finish(mergePack(o), true);
    });
  };
  if(cloudConfigured() && S.cloud && S.cloud.idToken){
    netRequest('GET', PACK_FS_URL, '', authHeaders(), function(err, code, body){
      if(err || code !== 200){ fromStatic(); return; }
      var o = null;
      try{ o = JSON.parse(body); }catch(e){}
      var raw = o && o.fields && o.fields.json && o.fields.json.stringValue;
      var pk = null;
      try{ pk = raw ? JSON.parse(raw) : null; }catch(e){}
      if(!pk || (!pk.dict && !pk.phrases && !pk.dialogues && !pk.writing)){ fromStatic(); return; }
      finish(mergePack(pk), true);
    });
    return;
  }
  fromStatic();
}

/* ================= التكرار المتباعد (SM-2 مبسّط) ================= */
function addDaysKey(key, days){
  var p = String(key).split('-');
  var d = new Date(parseInt(p[0],10), parseInt(p[1],10)-1, parseInt(p[2],10));
  d.setDate(d.getDate() + days);
  return dkey(d);
}
function srsKeyOf(de){
  return String(de||'').toLowerCase()
    .replace(/^(der|die|das)\s+/, '')
    .replace(/[^a-zäöüß]/g, '');
}
function srsAdd(w){
  try{
    if(!S.srs) S.srs = {};
    var k = srsKeyOf(w.de);
    if(!k) return;
    if(!S.srs[k]){
      S.srs[k] = {de:w.de, ar:w.ar, pr:w.pr||'', lv:w.lv||'', n:w.n||0,
                  ease:2.5, int:0, reps:0, lapses:0, due:dkey()};
    }
  }catch(e){}
}
function srsSeedLesson(lv, n){
  var L = lessonOf(lv, n);
  if(!L || !L.w) return 0;
  var c = 0;
  for(var i=0;i<L.w.length;i++){
    var before = Object.keys(S.srs||{}).length;
    srsAdd({de:L.w[i].de, ar:L.w[i].ar, pr:L.w[i].pr, lv:lv, n:L.n});
    if(Object.keys(S.srs||{}).length > before) c++;
  }
  save();
  return c;
}
function srsCount(){ var n=0; for(var k in (S.srs||{})) n++; return n; }
function srsDue(){
  var out = [], t = dkey();
  for(var k in (S.srs||{})){
    var it = S.srs[k];
    if(!it.due || it.due <= t) out.push(it);
  }
  out.sort(function(a,b){ return String(a.due||'').localeCompare(String(b.due||'')); });
  return out;
}
function srsGrade(it, good){
  if(!it) return;
  if(good){
    it.reps = (it.reps||0)+1;
    if(it.reps <= 1) it.int = 1;
    else if(it.reps === 2) it.int = 3;
    else it.int = Math.max(1, Math.round((it.int||1) * (it.ease||2.5)));
    it.ease = Math.min(3.0, (it.ease||2.5) + 0.05);
  } else {
    it.lapses = (it.lapses||0)+1;
    it.reps = 0;
    it.int = 1;
    it.ease = Math.max(1.3, (it.ease||2.5) - 0.2);
  }
  it.due = addDaysKey(dkey(), it.int);
  save();
  touch('srs');
}
/* تحويل كروت الغلط القديمة لعناصر مراجعة */
function srsMigrate(){
  try{
    if(!S.srs) S.srs = {};
    var had = Object.keys(S.srs).length;
    var old = S.flash || {};
    for(var k in old){
      var c = old[k];
      if(c && c.lv && c.n) srsSeedLesson(c.lv, c.n);
    }
    if(had === 0 && Object.keys(S.srs).length) save();
  }catch(e){}
}

/* ================= شاشة المراجعة ================= */
var srsOpen = null;
function viewReview(){
  var due = srsDue();
  var h = header('المراجعة', 'الكلمات بترجع لك قبل ما تنساها', '#/home');
  h += '<div class="card"><div style="display:-webkit-flex;display:flex;-webkit-align-items:baseline;align-items:baseline">'+
    '<div class="big">'+due.length+'</div>'+
    '<div style="color:#C9AE73;font-size:12px;margin-right:8px">كلمة مستحقة النهارده</div>'+
    '<div class="grow"></div><div class="small">'+srsCount()+' فى القائمة</div></div>'+
    '<div class="small" style="margin-top:6px">كل كلمة بتشوفها بتدخل المراجعة، واللى تعرفها بتبعد واللى تغلط فيها بترجع بكرة</div></div>';

  if(!due.length){
    h += '<div class="card" style="margin-top:12px"><div class="small">مفيش حاجة مستحقة دلوقتى — ارجع بكرة أو افتح درس جديد</div>'+
      '<div style="margin-top:10px"><div class="btn ghost tap" data-go="#/levels">افتح الدروس</div></div></div>';
    return shell(h,'home');
  }
  for(var i=0;i<Math.min(due.length, 30);i++){
    var it = due[i], k = srsKeyOf(it.de), open = (srsOpen === k);
    h += '<div class="card" style="margin-top:10px">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
        '<div class="grow"><div class="de" style="font-size:15px;font-weight:700;color:#FBF5E6">'+esc(it.de)+'</div>'+
        (open?'<div style="font-size:12.5px;color:#C3CEDF;margin-top:5px">'+esc(it.ar)+'</div>'+
              '<div class="small" style="margin-top:3px">'+esc(it.pr||'')+'</div>':
              '<div class="small" style="margin-top:4px">دوس «شوف المعنى» لو محتاج</div>')+'</div>'+
        '<div class="tap" data-act="say" data-t="'+esc(it.de)+'" style="color:#C9AE73;padding:8px">'+I.sound+'</div>'+
      '</div>'+
      '<div style="display:-webkit-flex;display:flex;gap:8px;margin-top:10px">'+
        (open?'':'<div class="btn ghost tap" style="height:38px;font-size:12px" data-act="srsopen" data-k="'+esc(k)+'">شوف المعنى</div>')+
        '<div class="btn tap" style="height:38px;font-size:12px" data-act="srsok" data-k="'+esc(k)+'">عرفتها</div>'+
        '<div class="btn ghost tap" style="height:38px;font-size:12px" data-act="srsbad" data-k="'+esc(k)+'">صعبة</div>'+
      '</div></div>';
  }
  if(due.length > 30){
    h += '<div class="small center" style="margin-top:10px">وفيه '+(due.length-30)+' كلمة كمان — خلّص دول الأول</div>';
  }
  return shell(h,'home');
}

/* ================= الحوارات ================= */
function dialogueById(id){
  var a = activeDialogues();
  for(var i=0;i<a.length;i++){ if(a[i].id===id) return a[i]; }
  return null;
}
function viewDialogues(){
  var h = header('حوارات الوردية', 'اسمع الجملة، شوف معناها، وبعدين جاوب', '#/home');
  var a = activeDialogues();
  for(var i=0;i<a.length;i++){
    var d = a[i];
    h += '<div class="card tap" data-go="#/dialogue/'+d.id+'">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
        '<div class="tick">'+(i+1)+'</div>'+
        '<div class="grow"><div style="font-size:13px;color:#F4EDDD;font-weight:700">'+esc(d.t_ar)+'</div>'+
        '<div class="small de" style="margin-top:2px">'+esc(d.t_de)+' · '+d.lines.length+' جملة</div></div></div></div>';
  }
  return shell(h,'home');
}
function viewDialogue(id){
  var d = dialogueById(id);
  if(!d) return shell(header('مش موجود','','#/dialogues'),'home');
  var h = header(d.t_ar, d.t_de+' · '+d.lines.length+' جملة', '#/dialogues');
  for(var i=0;i<d.lines.length;i++){
    var ln = d.lines[i];
    h += '<div class="card" style="margin-top:9px">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:flex-start">'+
        '<div class="grow"><div class="de" style="font-size:13.5px;color:#FBF5E6;font-weight:700;line-height:1.7">'+esc(ln.de)+'</div>'+
        '<div style="font-size:12px;color:#C3CEDF;margin-top:5px">'+esc(ln.ar)+'</div></div>'+
        '<div class="tap" data-act="say" data-t="'+esc(ln.de)+'" style="color:#C9AE73;padding:6px">'+I.sound+'</div>'+
      '</div></div>';
  }
  h += '<div class="sec"><h2>سؤال على الحوار</h2><span>اتأكد إنك فهمت</span></div>'+
    '<div class="card"><div style="font-size:13px;color:#FBF5E6">'+esc(d.q.q)+'</div>';
  var st = (S.dlg || {})[d.id];
  for(var k=0;k<d.q.o.length;k++){
    var cls = 'opt tap';
    if(st && st.sel>=0) cls += (k===d.q.a?' ok':(k===st.sel?' no':''));
    h += '<div class="'+cls+'" data-act="dlgans" data-id="'+d.id+'" data-i="'+k+'">'+
      '<div class="n">'+(k+1)+'</div><div class="grow" style="font-size:12.5px;color:#EDE4CE">'+esc(d.q.o[k])+'</div></div>';
  }
  if(st && st.sel>=0){
    h += '<div class="small" style="margin-top:8px;color:'+(st.sel===d.q.a?'#8FE3C0':'#F0B4B4')+'">'+
      (st.sel===d.q.a?'صح ✓':'الإجابة الصح: '+esc(d.q.o[d.q.a]))+'</div>';
  }
  h += '</div>';
  h += '<div style="margin-top:12px"><div class="btn tap" data-act="dlgsay" data-id="'+d.id+'">اسمع الحوار كله</div></div>';
  return shell(h,'home');
}

/* ================= القاموس الطبى ================= */
function dictAll(){
  var list = activeDict();
  if(list && list.length){
    return list.map(function(t){
      return {de:t.de, ar:t.ar, pr:t.pr||'', cat:t.cat||'', catId:t.catId||''};
    });
  }
  if(window.__dictAll) return window.__dictAll;
  var out = [];
  for(var i=0;i<(window.DICT||[]).length;i++){
    var c = window.DICT[i];
    for(var j=0;j<c.terms.length;j++){
      var t2 = c.terms[j];
      out.push({de:t2.de, ar:t2.ar, pr:t2.pr, cat:c.t_ar, catId:c.id});
    }
  }
  window.__dictAll = out;
  return out;
}

function dictSearch(q){
  var all = dictAll(), out = [];
  var s = String(q||'').replace(/^\s+|\s+$/g,'').toLowerCase();
  var sa = normAr ? normAr(q) : String(q||'');
  if(!s){ for(var i=0;i<all.length;i++) out.push(all[i]); return out; }
  for(var j=0;j<all.length;j++){
    var t = all[j];
    var inDe = t.de.toLowerCase().indexOf(s) >= 0;
    var inPr = String(t.pr||'').toLowerCase().indexOf(s) >= 0;
    var inAr = normAr ? normAr(t.ar).indexOf(sa) >= 0 : t.ar.indexOf(q) >= 0;
    if(inDe || inPr || inAr) out.push(t);
  }
  return out;
}
function dictListHtml(q){
  var res = dictSearch(q), h = '';
  h += '<div class="small" style="margin-top:8px">'+res.length+' كلمة</div>';
  for(var i=0;i<res.length;i++){
    var t = res[i];
    h += '<div class="card" style="margin-top:8px">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center">'+
        '<div class="grow"><div class="de" style="font-size:14px;font-weight:700;color:#FBF5E6">'+esc(t.de)+'</div>'+
        '<div style="font-size:12.5px;color:#C3CEDF;margin-top:4px">'+esc(t.ar)+'</div>'+
        '<div class="small" style="margin-top:2px">'+esc(t.pr||'')+' · '+esc(t.cat)+'</div></div>'+
        '<div class="tap" data-act="say" data-t="'+esc(t.de)+'" style="color:#C9AE73;padding:8px">'+I.sound+'</div>'+
      '</div></div>';
  }
  if(!res.length) h += '<div class="card" style="margin-top:10px"><div class="small">مفيش كلمة بالبحث ده — جرّب كلمة تانية</div></div>';
  return h;
}
function viewDict(){
  var q = window.__dictQ || '';
  var h = header('القاموس الطبى', 'الكلمات اللى هتقابلك فى الشفت', '#/home');
  h += '<input class="inp" id="dq" value="'+esc(q)+'" placeholder="اكتب بالألمانى أو بالعربى">';
  h += '<div id="dictList">'+dictListHtml(q)+'</div>';
  return shell(h,'home');
}

/* ================= جمل جاهزة ================= */
function viewPhrases(){
  var all = activePhrases();
  var q = window.__phrQ || '';
  var list = all;
  if(q){
    var s2 = q.toLowerCase(), sa = normAr ? normAr(q) : q;
    list = all.filter(function(p){
      var inDe = String(p.de||'').toLowerCase().indexOf(s2) >= 0;
      var inAr = normAr ? normAr(p.ar||'').indexOf(sa) >= 0 : String(p.ar||'').indexOf(q) >= 0;
      var inTag = String(p.tag||'').indexOf(q) >= 0;
      return inDe || inAr || inTag;
    });
  }
  var h = header('جمل جاهزة', all.length+' جملة من الوردية', '#/home');
  h += '<input class="inp" id="pq" value="'+esc(q)+'" placeholder="دوّر على جملة أو موقف">';
  h += '<div id="phrList">'+phrListHtml(list)+'</div>';
  return shell(h,'home');
}
function phrListHtml(list){
  var h = '<div class="small" style="margin-top:8px">'+list.length+' جملة</div>';
  for(var i=0;i<list.length;i++){
    var p = list[i];
    h += '<div class="card" style="margin-top:8px"><div style="display:-webkit-flex;display:flex;-webkit-align-items:center">'+
      '<div class="grow"><div class="de" style="font-size:13.5px;color:#FBF5E6;font-weight:700;line-height:1.7">'+esc(p.de)+'</div>'+
      '<div style="font-size:12px;color:#C3CEDF;margin-top:5px">'+esc(p.ar)+'</div>'+
      (p.tag?'<div class="small" style="margin-top:3px">'+esc(p.tag)+'</div>':'')+'</div>'+
      '<div class="tap" data-act="say" data-t="'+esc(p.de)+'" style="color:#C9AE73;padding:8px">'+I.sound+'</div>'+
    '</div></div>';
  }
  if(!list.length) h += '<div class="card" style="margin-top:10px"><div class="small">مفيش جملة بالبحث ده</div></div>';
  return h;
}

/* ================= الورديات ================= */
var SHIFT_DAYS = ['الحد','الاتنين','التلات','الأربع','الخميس','الجمعة','السبت'];
var SHIFT_KINDS = [['off','راحة'],['day','نهار'],['night','ليل']];
function shiftOf(dow){
  if(!S.shifts) return 'off';
  return S.shifts[String(dow)] || 'off';
}
function studyDaysLeft(target){
  var today = new Date();
  var left = Math.max(0, daysBetween(today, target));
  var n = 0;
  for(var i=0;i<left;i++){
    var d = new Date(today.getFullYear(), today.getMonth(), today.getDate()+i);
    if(shiftOf(d.getDay()) !== 'night') n++;
  }
  return Math.max(1, n);
}
function viewShifts(){
  var h = header('وردياتى', 'البرنامج بيحسب الخطة على وردياتك', '#/home');
  h += '<div class="card"><div class="small">اختار كل يوم بتشتغل فيه إيه. أيام الليل مش بنحسبها فى الخطة.</div></div>';
  for(var i=0;i<7;i++){
    var cur = shiftOf(i);
    h += '<div class="card" style="margin-top:8px"><div style="display:-webkit-flex;display:flex;-webkit-align-items:center">'+
      '<div class="grow"><div style="font-size:13px;color:#F4EDDD">'+SHIFT_DAYS[i]+'</div></div>'+
      '<div class="seg" style="width:210px">';
    for(var k=0;k<SHIFT_KINDS.length;k++){
      h += '<div class="seg-i tap'+(cur===SHIFT_KINDS[k][0]?' on':'')+'" data-act="shift" data-d="'+i+'" data-s="'+SHIFT_KINDS[k][0]+'">'+SHIFT_KINDS[k][1]+'</div>';
    }
    h += '</div></div></div>';
  }
  var pi = planInfo();
  h += '<div class="card" style="margin-top:12px"><div class="small">'+
    (pi?('الخطة الحالية: '+pi.left+' درس على '+pi.studyDays+' يوم متاح — يعنى '+pi.perDay+' درس فى اليوم')
       :'مفيش خطة لسه — افتح الخطة اليومية بعد ما تحدد وردياتك')+'</div>'+
    '<div style="margin-top:10px"><div class="btn ghost tap" data-go="#/plan">افتح الخطة</div></div></div>';
  return shell(h,'home');
}

/* ================= الشهادة ================= */
function certShare(lv){
  lv = lv || currentLevel();
  var ex = (S.exams||{})[lv];
  var nm = (S.name||'').replace(/^\s+|\s+$/g,'') || 'طالب';
  var score = ex ? (ex.pct+'%') : '';
  var dateStr = arDate(new Date());
  try{
    if(window.Android && window.Android.makeCertificate){
      var r = String(window.Android.makeCertificate(nm, lv, dateStr, score));
      if(r === 'ok'){ toast('الشهادة جاهزة — اختار فين تبعتها'); return; }
      toast('مش قادر أعمل الشهادة على الجهاز ده');
      return;
    }
  }catch(e){}
  toast('الشهادة بتتولد على الموبايل');
}
function viewCertView(lv){
  lv = lv || currentLevel();
  var ex = (S.exams||{})[lv];
  var nm = (S.name||'').replace(/^\s+|\s+$/g,'') || 'اسمك هنا';
  var h = header('شهادة '+lv, 'معاينة قبل ما تبعتها', '#/cert');
  h += '<div class="card gold" style="padding:22px 16px;text-align:center;background:linear-gradient(160deg,#0d2145,#050b16);border:2px solid rgba(212,175,55,.55)">'+
    '<div style="font-size:17px;font-weight:700;color:#E8B24A;letter-spacing:3px">PFLEGE</div>'+
    '<div style="font-size:9px;letter-spacing:2px;color:#C9AE73;margin-top:5px">DEUTSCH FÜR PFLEGE</div>'+
    '<div style="font-size:12px;color:#FBF5E6;margin-top:18px">شهادة إتمام مستوى</div>'+
    '<div style="font-size:44px;font-weight:700;color:#E8B24A;line-height:1.1;margin-top:4px">'+esc(lv)+'</div>'+
    '<div style="font-size:15px;color:#FBF5E6;margin-top:12px">'+esc(nm)+'</div>'+
    '<div class="small" style="margin-top:8px">'+esc(arDate(new Date()))+(ex?(' · امتحان <span class="num">'+ex.pct+'%</span>'):'')+'</div>'+
    '<div style="height:1px;background:rgba(212,175,55,.3);margin:18px 40px 0"></div>'+
    '<div style="font-size:10px;color:#C9AE73;margin-top:12px">صُنع بكل فخر بواسطة أحمد عزت</div>'+
  '</div>';
  h += '<div style="margin-top:14px"><div class="btn tap" data-act="cert" data-lv="'+esc(lv)+'">شارك الشهادة PDF</div></div>'+
       '<div class="card" style="margin-top:12px"><div class="small" style="line-height:1.9">الملف بيتولد على الموبايل نفسه بصيغة PDF وبيتبعت زى أى ملف — مفيش سيرفر ولا نت مطلوب.</div></div>';
  return shell(h,'me');
}
function viewCert(){
  var h = header('شهاداتى', 'شهادة PDF لكل مستوى خلّصته', '#/me');
  var order = ['A1','A2','B1','B2'];
  for(var i=0;i<order.length;i++){
    var lv = order[i], ex = (S.exams||{})[lv], done = doneCount(lv) >= levelTotal(lv);
    h += '<div class="card" style="margin-top:10px">'+
      '<div style="display:-webkit-flex;display:flex;-webkit-align-items:center;align-items:center">'+
        '<div class="grow"><div style="font-size:13px;color:#F4EDDD;font-weight:700">شهادة '+lv+'</div>'+
        '<div class="small" style="margin-top:3px">'+(done?'المستوى خلص ✓':(ex?('امتحان '+ex.pct+'%'):'لسه محتاج تخلص المستوى وتنجح فى الامتحان'))+'</div></div>'+
        '<div class="chip'+(done?' ok':'')+'">'+doneCount(lv)+'/'+levelTotal(lv)+'</div></div>'+
      (done?'<div style="margin-top:10px"><div class="btn tap" data-go="#/certview/'+lv+'">معاينة الشهادة</div></div>':'')+
    '</div>';
  }
  return shell(h,'me');
}

/* ================= تمرين الكتابة ================= */
/* محرّك تصحيح محلى: قواعد ثابتة + قاموس الكلمات. مفيش أى API مدفوع. */
window.WRITING_REMOTE = null;   /* لو حبيت بعدين تحط سيرفر تصحيح: {url:'...'} */

var DE_VERBS = ['bin','bist','ist','sind','seid','hat','habe','haben','gebe','gibt','geben','nehme','nimmt','nehmen',
  'muss','müssen','musst','kann','können','kannst','wird','werden','war','waren','komme','kommt','kommen','gehe','geht','gehen',
  'hilft','helfen','brauche','braucht','brauchen','trinke','trinkt','esse','isst','arbeite','arbeitet','arbeite',
  'kümmere','kümmert','kümmern','wasche','wäscht','waschen','berühre','berührt','berühren','wechselt','wechseln',
  'sieht','aus','bekommt','bekommen','macht','machen','liegt','liegen','bleibt','bleiben','soll','sollen','darf','dürfen',
  'möchte','möchten','gibt','hilft','fühlt','fühlen','messen','misst','gebe','nehme','zeige','zeigt','frage','fragt',
  'sage','sagt','muss','hatte','hatten','kommt','gab','gab','lege','legt','desinfiziere','desinfiziert','hole','holt'];

var TIME_ADV = ['heute','morgen','gestern','jetzt','danach','dann','morgens','abends','nachts','später','zuerst','dann'];

function deNouns(){
  if(window.__deNouns) return window.__deNouns;
  var set = {};
  var all = dictAll();
  for(var i=0;i<all.length;i++){
    var w = all[i].de.replace(/^(der|die|das)\s+/,'');
    set[w.toLowerCase()] = w;
  }
  /* كلمات شائعة من الدروس */
  var extra = ['patient','patientin','fieber','schmerz','schmerzen','tablette','arzt','ärztin','wunde','verband','handschuhe','hände','pflegekraft','station','zimmer','blutdruck','temperatur','infusion','spritze','schmerzmittel','wasser','essen','morgen','dienst','übergabe','kollege','kollegin','chef','schwester','pfleger'];
  for(var j=0;j<extra.length;j++){ set[extra[j]] = extra[j].charAt(0).toUpperCase()+extra[j].slice(1); }
  /* كلمات بتتقري ظرف زمان مش اسم — متتكبرش */
  for(var t=0;t<TIME_ADV.length;t++){ delete set[TIME_ADV[t]]; }
  delete set['morgen']; delete set['abend']; delete set['nacht'];
  window.__deNouns = set;
  return set;
}

function tokenize(s){
  return String(s||'').split(/\s+/).filter(function(x){ return x.length>0; });
}
function stripPunct(w){ return String(w||'').replace(/[.,!?;:«»"()]/g,''); }

function writingCheck(text){
  var notes = [], fixed = String(text||'').replace(/^\s+|\s+$/g,'');
  var original = fixed;
  if(!fixed) return {ok:false, fixed:'', notes:['اكتب جملة الأول']};
  if(!/[a-zA-ZäöüßÄÖÜ]/.test(fixed)) return {ok:false, fixed:fixed, notes:['اكتب الجملة بالحروف الألمانية']};

  var toks = tokenize(fixed);
  var nouns = deNouns();

  /* 1) أول حرف كبير */
  if(toks.length && toks[0].charAt(0) !== toks[0].charAt(0).toUpperCase()){
    toks[0] = toks[0].charAt(0).toUpperCase() + toks[0].slice(1);
    notes.push('أول حرف فى الجملة لازم يكون كبير');
  }

  /* 2) الأسماء بحرف كبير */
  for(var i=1;i<toks.length;i++){
    var raw = toks[i], w = stripPunct(raw), low = w.toLowerCase();
    if(TIME_ADV.indexOf(low) >= 0) continue;
    if(nouns[low] && w.charAt(0) === w.charAt(0).toLowerCase()){
      var suffix = raw.slice(w.length);
      toks[i] = w.charAt(0).toUpperCase()+w.slice(1)+suffix;
      notes.push('«'+w+'» اسم، فبيتكتب بحرف كبير');
    }
  }

  /* 3) الفعل تانى بعد ظرف الزمان */
  var low0 = stripPunct(toks[0]).toLowerCase();
  if(TIME_ADV.indexOf(low0) >= 0 && toks.length >= 3){
    var v2 = stripPunct(toks[1]).toLowerCase(), v3 = stripPunct(toks[2]).toLowerCase();
    if(DE_VERBS.indexOf(v2) < 0 && DE_VERBS.indexOf(v3) >= 0){
      var tmp = toks[1]; toks[1] = toks[2]; toks[2] = tmp;
      notes.push('بعد «'+stripPunct(toks[0])+'» الفعل لازم ييجى تانى كلمة');
    }
  }

  /* 4) حروف الجر الشائعة */
  var joined = toks.join(' ');
  var lowAll = joined.toLowerCase();
  var prepFixes = [
    {test:/kümmere?r?\s+(mich\s+)?für/i, from:/für/i, to:'um', note:'بنقول sich kümmern um — مش für'},
    {test:/warten\s+für/i, from:/für/i, to:'auf', note:'بنقول warten auf — مش für'},
    {test:/interessiert\s+für/i, from:/für/i, to:'an', note:'بنقول interessiert an — مش für'},
    {test:/mit\s+den\s+patienten/i, from:/mit\s+den\s+patienten/i, to:'mit dem Patienten', note:'mit بياخد den Fall (Dativ): mit dem Patienten'}
  ];
  for(var p=0;p<prepFixes.length;p++){
    var f = prepFixes[p];
    if(f.test.test(joined)){
      joined = joined.replace(f.from, f.to);
      notes.push(f.note);
    }
  }

  /* 5) weil / dass: الفعل فى الآخر */
  if(/\b(weil|dass)\b/i.test(joined)){
    var parts = joined.split(/\s+/);
    var vIdx = -1;
    for(var q=1;q<parts.length-1;q++){
      if(DE_VERBS.indexOf(stripPunct(parts[q]).toLowerCase()) >= 0){ vIdx = q; break; }
    }
    var lastLow = stripPunct(parts[parts.length-1]).toLowerCase();
    if(vIdx > 0 && DE_VERBS.indexOf(lastLow) < 0){
      var verb = parts[vIdx];
      parts.splice(vIdx,1);
      parts.push(verb.replace(/[.,!?]$/,''));
      joined = parts.join(' ');
      notes.push('بعد «weil/dass» الفعل بيتحرك لآخر الجملة');
    }
  }

  fixed = joined;
  /* إعادة دمج التعديلات البسيطة */
  if(notes.length === 0){
    fixed = toks.join(' ');
  }

  return {ok: notes.length === 0, fixed: fixed, notes: notes, original: original};
}

function writingState(){
  if(!window.__write) window.__write = {i:0, step:'ask', text:'', result:null, reply:'', replyNotes:[]};
  return window.__write;
}
function writingPrompt(){
  var list = activeWriting();
  var w = writingState();
  return list[w.i % list.length];
}
function viewWriting(){
  var w = writingState();
  var p = writingPrompt();
  var h = header('اكتب بالألمانى', 'أنا هصحح لك وأقول السبب', '#/home');

  h += '<div class="card"><div class="small">التمرين '+(w.i+1)+' من '+(activeWriting().length)+'</div>'+
    '<div style="font-size:13.5px;color:#FBF5E6;margin-top:8px;line-height:1.85">'+esc(p.ask)+'</div></div>';

  h += '<div class="card" style="margin-top:10px"><div class="label">جملتك</div>'+
    '<textarea class="inp" id="wtxt" dir="ltr" style="height:78px;text-align:left;line-height:1.7" placeholder="Schreib hier auf Deutsch…">'+esc(w.text||'')+'</textarea>'+
    '<div style="margin-top:10px"><div class="btn tap" data-act="wcheck">صحّح لى</div></div></div>';

  if(w.result){
    var r = w.result;
    h += '<div class="card '+(r.ok?'gold':'')+'" style="margin-top:10px">'+
      '<div class="label">'+(r.ok?'الجملة صح':'التصحيح')+'</div>'+
      '<div class="de" dir="ltr" style="font-size:14px;color:#FBF5E6;margin-top:6px;line-height:1.8">'+esc(r.fixed)+'</div>';
    if(r.notes && r.notes.length){
      h += '<div class="small" style="margin-top:8px;line-height:1.9">';
      for(var i=0;i<r.notes.length;i++){ h += '• '+esc(r.notes[i])+'<br>'; }
      h += '</div>';
    }
    h += '<div class="small" style="margin-top:8px;color:#C9AE73">نموذج للإجابة: <span class="de" dir="ltr">'+esc(p.hint)+'</span></div>';
    h += '</div>';

    h += '<div class="sec"><h2>رد عليّا</h2><span class="de" dir="ltr">'+esc(p.follow)+'</span></div>'+
      '<div class="card"><textarea class="inp" id="wreply" dir="ltr" style="height:64px;text-align:left;line-height:1.7" placeholder="Antwort…">'+esc(w.reply||'')+'</textarea>'+
      '<div style="margin-top:10px"><div class="btn ghost tap" data-act="wreply">ابعت الرد</div></div>';
    if(w.replyResult){
      h += '<div style="margin-top:10px" class="small de" dir="ltr">'+esc(w.replyResult.fixed)+
        (w.replyResult.notes && w.replyResult.notes.length?(' — '+esc(w.replyResult.notes.join(' · '))):' — تمام ✓')+'</div>';
    }
    h += '</div>';

    h += '<div style="margin-top:12px"><div class="btn tap" data-act="wnext">التمرين اللى بعده</div></div>';
  }
  return shell(h,'home');
}

/* ================= مشاركة لينك نسخة الويب ================= */
var WEB_URL = 'https://letsbebetterapp.github.io/pflege/';
var WEB_SHARE_MSG = 'PFLEGE — جرّبه من أى موبايل من غير تحميل:\n';

function copyWebLink(){
  try{
    if(window.Android && window.Android.copyText){
      var r = String(window.Android.copyText(WEB_URL));
      if(r === 'ok'){ toast('اللينك اتنسخ — ابعته لأى حد'); return true; }
    }
  }catch(e){}
  try{
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(WEB_URL).then(function(){ toast('اللينك اتنسخ — ابعته لأى حد'); },
        function(){ toast('انسخ اللينك من هنا: '+WEB_URL); });
      return true;
    }
  }catch(e){}
  toast('انسخ اللينك من هنا: '+WEB_URL);
  return true;
}
function shareWeb(){
  try{
    if(window.Android && window.Android.shareText){
      var r = String(window.Android.shareText(WEB_SHARE_MSG + WEB_URL, 'شارك نسخة الويب'));
      if(r === 'ok') return true;
    }
  }catch(e){}
  try{
    if(navigator.share){
      navigator.share({title:'PFLEGE', text:WEB_SHARE_MSG, url:WEB_URL})['catch'](function(){ copyWebLink(); });
      return true;
    }
  }catch(e){}
  return copyWebLink();
}

/* ================= التذكيرات المحلية ================= */
function notifGranted(){
  try{
    if(S.notifState && typeof S.notifState.state === 'string' && S.notifState.state !== '')
      return S.notifState.state === 'granted';
  }catch(e){}
  return false;
}
function reminderDef(){
  if(!S.reminders){
    S.reminders = {review:{on:false,hour:20,minute:0}, daily:{on:false,hour:8,minute:0}, shift:{on:false,hour:21,minute:0}};
  }
  var r = S.reminders;
  if(!r.review) r.review = {on:false,hour:20,minute:0};
  if(!r.daily) r.daily = {on:false,hour:8,minute:0};
  if(!r.shift) r.shift = {on:false,hour:21,minute:0};
  return r;
}
function hhmm(v){ return (v<10?'0':'')+v; }
function timeLabel(h, m){
  var h12 = h % 12; if(h12 === 0) h12 = 12;
  return h12 + ':' + hhmm(m) + ' ' + (h < 12 ? 'ص' : 'م');
}
function reminderPayload(){
  var r = reminderDef(), out = [];
  var due = 0;
  try{ due = srsDue().length; }catch(e){}
  out.push({id:'review', on:!!r.review.on, hour:r.review.hour|0, minute:r.review.minute|0,
            title:'PFLEGE',
            text: due > 0 ? ('فاضلك '+due+' كلمة تراجعها — ٥ دقايق وخلاص.') : 'افتح المراجعة، ٥ دقايق وخلاص.'});
  out.push({id:'daily', on:!!r.daily.on, hour:r.daily.hour|0, minute:r.daily.minute|0,
            title:'سؤال اليوم مستنيك', text:'دقيقة واحدة وجاوب سؤال النهارده.'});
  out.push({id:'shift', on:!!r.shift.on, hour:r.shift.hour|0, minute:r.shift.minute|0,
            title:'ورديتك بكرة', text:'خد ١٠ دقايق مذاكرة النهارده قبل الشفت.'});
  return out;
}
function syncReminders(){
  try{
    save();
    if(window.Android && window.Android.scheduleReminders){
      window.Android.scheduleReminders(JSON.stringify(reminderPayload()));
    }
  }catch(e){}
}
function setReminderTime(id, val){
  var r = reminderDef();
  var m = String(val||'').match(/^(\d{1,2}):(\d{2})$/);
  if(!m) return;
  r[id].hour = parseInt(m[1],10) % 24;
  r[id].minute = parseInt(m[2],10) % 60;
  syncReminders();
}
function reminderStateText(id){
  var r = reminderDef()[id];
  if(!r || !r.on) return {on:false, text:'مقفول'};
  if(!notifGranted()) return {on:false, text:'مقفول — إذن الإشعارات مرفوض'};
  return {on:true, text:'مفعّل · كل يوم '+timeLabel(r.hour, r.minute)};
}

/* ================= إشعار التحديث: بيظهر بس لو فيه جديد حقيقى ================= */
function pendingUpdate(){
  try{
    if(S.packBadge > 0){
      var c = packCounts();
      return {kind:'pack', badge:'+'+S.packBadge, title:'حزمة محتوى جديدة', when:'لسه واصلة',
              lines:['القاموس بقى '+c.dict+' مصطلح','الجمل '+c.phrases+' جملة','الحوارات '+c.dialogues+' حوار',
                     'المحتوى القديم كله زى ما هو'],
              cta:'نزّل المحتوى الجديد'};
    }
    var av = S.updateAvail;
    var cur = (window.DATA.meta && window.DATA.meta.app) ? window.DATA.meta.app.version : '';
    if(av && av.version && String(av.version) !== String(cur)){
      return {kind:'app', badge:'تحديث '+av.version, title:'نسخة جديدة من البرنامج', when:'',
              lines:av.lines || [], cta:'نزّل التحديث'};
    }
  }catch(e){}
  return null;
}

/* ================= قلاب الأحداث ================= */
function learnAct(act, node){
  if(act==='srsopen'){ srsOpen = node.getAttribute('data-k'); render(); return true; }
  if(act==='srsok' || act==='srsbad'){
    var k = node.getAttribute('data-k');
    var it = (S.srs||{})[k];
    if(it){
      srsGrade(it, act==='srsok');
      if(act==='srsok'){ sfx('correct'); buzz('light'); } else { sfx('wrong'); buzz('heavy'); }
      srsOpen = null;
      toast(act==='srsok' ? ('هترجع بعد '+it.int+' يوم') : 'هترجع بكرة');
      touch('flash');
    }
    render(); return true;
  }
  if(act==='dlgans'){
    var id = node.getAttribute('data-id'), i = parseInt(node.getAttribute('data-i'),10);
    var d = dialogueById(id);
    if(!d) return true;
    if(!S.dlg) S.dlg = {};
    S.dlg[id] = {sel:i, date:dkey()};
    var right = (i===d.q.a);
    if(right){ sfx('correct'); buzz('light'); } else { sfx('wrong'); buzz('heavy'); }
    noteAnswer(right);
    if(!right) srsSeedLesson('A1', 1);
    save(); touch('srs'); render(); return true;
  }
  if(act==='dlgsay'){
    var d2 = dialogueById(node.getAttribute('data-id'));
    if(d2){ var txt = ''; for(var q=0;q<d2.lines.length;q++){ txt += d2.lines[q].de + ' '; } speak(txt); }
    return true;
  }
  if(act==='shift'){
    if(!S.shifts) S.shifts = {};
    S.shifts[node.getAttribute('data-d')] = node.getAttribute('data-s');
    save(); touch('srs'); render(); return true;
  }
  if(act==='cert'){ certShare(node.getAttribute('data-lv')); return true; }
  if(act==='shareweb'){ shareWeb(); return true; }
  if(act==='packrefresh'){ fetchPack(true); return true; }
  if(act==='remtoggle'){
    var rid = node.getAttribute('data-id');
    var rr = reminderDef();
    if(rr[rid]){
      rr[rid].on = !rr[rid].on;
      if(rr[rid].on && !notifGranted()) askNotifications();
      syncReminders();
      render();
    }
    return true;
  }
  if(act==='remall'){
    var rr2 = reminderDef();
    rr2.review.on = true; rr2.daily.on = true; rr2.shift.on = true;
    if(!notifGranted()) askNotifications();
    syncReminders(); render(); return true;
  }
  if(act==='remnone'){
    var rr3 = reminderDef();
    rr3.review.on = false; rr3.daily.on = false; rr3.shift.on = false;
    syncReminders(); render(); return true;
  }
  if(act==='takeupdate'){
    var u = pendingUpdate();
    if(!u) { render(); return true; }
    if(u.kind === 'pack') fetchPack(true);
    else syncContent(true);
    return true;
  }
  if(act==='packclear'){ S.packStore=null; S.packMeta=null; S.packBadge=0; save(); seedIntoStore(); save(); toast('رجع للمحتوى المدمج'); render(); return true; }
  if(act==='copyweb'){ copyWebLink(); return true; }
  if(act==='wcheck'){
    var el = document.getElementById('wtxt');
    var w = writingState();
    w.text = el ? el.value : '';
    w.result = writingCheck(w.text);
    w.replyResult = null;
    if(w.result.ok){ sfx('correct'); buzz('light'); } else { sfx('wrong'); buzz('heavy'); }
    noteAnswer(w.result.ok);
    render(); return true;
  }
  if(act==='wreply'){
    var el2 = document.getElementById('wreply');
    var w2 = writingState();
    w2.reply = el2 ? el2.value : '';
    w2.replyResult = writingCheck(w2.reply);
    noteAnswer(w2.replyResult.ok);
    save(); render(); return true;
  }
  if(act==='wnext'){
    var w3 = writingState();
    w3.i = (w3.i+1) % Math.max(1, activeWriting().length);
    w3.text = ''; w3.result = null; w3.reply = ''; w3.replyResult = null;
    render(); return true;
  }
  return false;
}

/* بحث القاموس وهو بيكتب */
document.addEventListener('input', function(e){
  try{
    if(e.target && e.target.getAttribute && e.target.getAttribute('data-rem')){
      setReminderTime(e.target.getAttribute('data-rem'), e.target.value);
      return;
    }
    if(e.target && e.target.id === 'pq'){
      window.__phrQ = e.target.value;
      var pl = document.getElementById('phrList');
      if(pl){
        var all = activePhrases(), q = window.__phrQ;
        var s2 = q.toLowerCase(), sa = normAr ? normAr(q) : q;
        var out = q ? all.filter(function(p){
          return String(p.de||'').toLowerCase().indexOf(s2) >= 0 ||
                 (normAr ? normAr(p.ar||'').indexOf(sa) >= 0 : String(p.ar||'').indexOf(q) >= 0) ||
                 String(p.tag||'').indexOf(q) >= 0;
        }) : all;
        pl.innerHTML = phrListHtml(out);
      }
      return;
    }
    if(e.target && e.target.id === 'dq'){
      window.__dictQ = e.target.value;
      var box = document.getElementById('dictList');
      if(box){ box.innerHTML = dictListHtml(window.__dictQ); }
    }
  }catch(err){}
}, false);


/* ================= الإشعارات عن بعد (Firebase) ================= */
function pushInfo(){
  return window.__push || {state:'new'};
}
function pushRefresh(){
  try{
    if(window.Android && window.Android.pushState){
      var raw = String(window.Android.pushState());
      try{ window.__push = JSON.parse(raw); }catch(e){ window.__push = {state:'new'}; }
      render();
      return;
    }
    window.__push = {state:'web'};
  }catch(e){ window.__push = {state:'off', err:'bridge'}; }
  render();
}
window.__pushState = function(o){ window.__push = o || {state:'new'}; try{ render(); }catch(e){} };
window.__pushMessage = function(t, b){ try{ toast((t || 'PFLEGE') + (b ? (': ' + b) : '')); }catch(e){} };
function pushText(){
  var p = pushInfo();
  if(p.state === 'ready') return {on:true, t:'جاهز', k:'التوكن محفوظ على الموبايل'};
  if(p.state === 'web') return {on:false, t:'مش متاح', k:'الإشعارات عن بعد على الموبايل بس'};
  if(p.state === 'off'){
    if(p.err === 'no-config') return {on:false, t:'مش متاح', k:'محتاج تسجيل تطبيق أندرويد فى مشروع Firebase'};
    return {on:false, t:'مش متاح', k:'التذكيرات المحلية شغالة عادى'};
  }
  return {on:false, t:'بيتجهز…', k:'دوس «حدّث» بعد شوية'};
}

/* ================= التحديث من جوه البرنامج ================= */
function updUrl(){
  try{ return (window.APP_CONFIG && window.APP_CONFIG.updateUrl) || 'https://letsbebetterapp.github.io/pflege/update.json'; }catch(e){ return ''; }
}
function myCode(){
  try{ return parseInt(window.DATA.meta.app.code || 0, 10) || 0; }catch(e){ return 0; }
}
function updCheck(cb){
  try{
    if(!updUrl()){ if(cb) cb(null); return; }
    xhr(updUrl() + '?t=' + nowMs(), function(err, txt){
      if(err){ if(cb) cb(null); return; }
      try{
        var o = JSON.parse(txt);
        var code = parseInt(o.versionCode, 10) || 0;
        if(code > myCode()){
          window.__upd = {versionCode: code, versionName: String(o.versionName || ''), apk: String(o.apk || ''), notes: String(o.notes || '')};
        } else {
          window.__upd = null;
        }
      }catch(e){ window.__upd = null; }
      if(cb) cb(window.__upd);
    });
  }catch(e){ if(cb) cb(null); }
}
function updInfo(){ return window.__upd || null; }
function updInstall(){
  var u = updInfo();
  if(!u || !u.apk){ toast('مفيش تحديث'); return; }
  try{
    if(window.Android && window.Android.installUpdate){
      var r = String(window.Android.installUpdate(u.apk));
      if(r === 'ok'){ toast('بينزّل التحديث… هيفتح المُثبِّت لوحده'); return; }
      toast('مش قادر أنزّل التحديث');
      return;
    }
    toast('التحديث من جوه البرنامج على الموبايل بس');
  }catch(e){}
}
window.__updState = function(o){
  try{ window.__upd = (o && o.versionCode) ? o : null; render(); }catch(e){}
};

/* ================= حالة أذونات التذكير الحقيقية ================= */
function exactState(){
  try{ if(window.Android && window.Android.exactAlarmState) return String(window.Android.exactAlarmState()); }catch(e){}
  return 'granted';
}
function battState(){
  try{ if(window.Android && window.Android.batteryState) return String(window.Android.batteryState()); }catch(e){}
  return 'granted';
}
function askExact(){
  try{ if(window.Android && window.Android.askExactAlarm) window.Android.askExactAlarm(); }catch(e){}
}
function askBattery(){
  try{ if(window.Android && window.Android.askBattery) window.Android.askBattery(); }catch(e){}
}
